// ======================================================================================================================
// chunkkeep.js v2.7 - voxel / mining mode: keep chunks in memory when the game wants to unload them - with a MEMORY + FPS budget so that it does not lag.
// The world (gameState.miningHost.world) loads a chunk with applyChunk(cx, cz, ...) and drops it with unloadChunk(cx, cz). This script swallows unloadChunk: the chunk stays
// (data + mesh), the kept chunks farthest from the player are really unloaded when there are more than `max`. A chunk that the server sends again simply replaces the old data.
// BUDGET (always automatic):
//   - memory: performance.memory (JS heap used / limit; Chromium / Electron) + navigator.deviceMemory (RAM class, max 8) -> a byte budget for the kept chunks
//   - cost of ONE chunk: measured from real chunks (typed arrays of the store data + the vertex buffers of its meshes) -> max = budget / cost
//   - FPS governor: if the frame rate stays below 85 % of the baseline (fully relative, no fixed fps limit) for 2 s, max is reduced by 15 %; if it is fine and the memory allows it, max grows by 10 % per 2 s
//   - no fixed upper limit: only the memory budget and the frame rate decide; the first measurement starts max at 50 % of the memory budget
//   - unloading is spread over frames with a TIME budget (1.5 ms per frame, 3 ms while switching off), the number per frame follows from the measured cost of one unload
// Only entry point: spkmodChunkKeep(true / false) - used by the "Keep Chunks Loaded" toggle in the settings menu.
// Caveat: changes by other players inside a kept chunk are not sent while the server thinks it is unloaded: the view can be out of date until the chunk is sent again.
// v2.7: the coordinates box (bottom right: X Y Z + chunk) is its own switch now: spkmodShowCoords(true / false), independent of the chunk keeping; in the normal world it shows X Y Z of the player.
// v2.6: small UI rectangle bottom right with the player's X Y Z + chunk.
// v2.5: time budget instead of a fixed count per frame, no hard max, first max = 50 % of the memory budget, fully relative fps limit. (v2.4.1: menu toggle only.)
// ======================================================================================================================
(function () {
	if (typeof window.spkmodShowCoords === "function") { try { window.spkmodShowCoords(false); } catch (e) {} }
	if (typeof window.spkmodChunkKeep === "function") { try { window.spkmodChunkKeep(false, { now: true }); } catch (e) {} }   // reload: switch the old instance off at once (no drain running in the background)
	const MB = 1048576, EVICT_MS = 1.5, DRAIN_MS = 3, MEASURE_EVERY = 5, MIN_KEPT_FOR_FPS_CUT = 20, START_MAX = 200;   // START_MAX: only until the first measurement (then 50 % of the memory budget)
	let on = false, stopping = false, max = START_MAX, world = null, orig = null, origApply = null, wrapU = null, wrapA = null, kept = new Map(), queue = [], timer = 0, raf = 0;
	let ticks = 0, base = 0, peakFps = 0, frames = 0, fps = 0, lowSince = 0, okSince = 0, lastTick = 0, perChunk = 0, perChunkHeap = 0, renderSep = null;
	let cutFps = 0, cutMax = 0, noEffect = 0;
	let csize = 0, csizeTry = 0, unloadMs = 0.3, needStart = true;                                // unloadMs: measured cost of one real unload (ms, smoothed)
	const CHUNK_SIZES = [8, 16, 32, 64];
	const key = (cx, cz) => cx + "," + cz;

	// ---- coordinates box (bottom right) ----
	let hud = null, hudTimer = 0, hudText = "";
	function hudOn() {
		if (hud) return;
		hud = document.createElement("div"); hud.id = "spkmod-chunkkeep-xyz";
		hud.style.cssText = "position:fixed;z-index:2147483000;pointer-events:none;bottom:8px;right:8px;display:none;font:12px/1.35 ui-monospace,Menlo,Consolas,monospace;color:#fff;background:rgba(0,0,0,.55);padding:5px 8px;border-radius:6px;white-space:pre;text-align:right;text-shadow:0 1px 2px #000;";
		document.body.appendChild(hud); hudTimer = setInterval(hudTick, 100);
	}
	function normalPos() {
		const gs = window.gameState, pc = gs && gs.playerContainer; if (!pc) return null;
		const e = pc.matrixWorld && pc.matrixWorld.elements, p = (e && (e[12] || e[14])) ? { x: e[12], y: e[13], z: e[14] } : pc.position;
		return p && isFinite(p.x) && isFinite(p.z) ? p : null;
	}
	function hudOff() { clearInterval(hudTimer); hudTimer = 0; if (hud && hud.parentNode) hud.parentNode.removeChild(hud); hud = null; hudText = ""; }
	function hudTick() {                                                                            // hidden outside the voxel mode (no world / no position)
		if (!hud) return;
		const voxel = voxelActive(), p = voxel ? playerPos() : normalPos();                                // voxel world: body position + chunk; normal world: the player's position
		if (!p) { if (hud.style.display !== "none") hud.style.display = "none"; return; }
		let t = "X " + p.x.toFixed(1) + "\nY " + (typeof p.y === "number" && isFinite(p.y) ? p.y.toFixed(1) : "-") + "\nZ " + p.z.toFixed(1);
		if (voxel) { const s = chunkSize(); t += "\nchunk " + Math.floor(p.x / s) + ", " + Math.floor(p.z / s); }
		if (hud.style.display === "none") hud.style.display = "";
		if (t !== hudText) { hudText = t; hud.textContent = t; }
	}

	// ---- measuring ----
	function bytes(o, depth, seen) {                                                                // size of typed arrays inside an object (what really costs memory), limited walk, no temporary arrays
		if (!o || typeof o !== "object" || depth > 4) return 0; seen = seen || new Set(); if (seen.has(o) || seen.size > 4000) return 0; seen.add(o);
		if (ArrayBuffer.isView(o) || o instanceof ArrayBuffer) return o.byteLength;
		let n = 0;
		if (o.isBufferGeometry || (o.attributes && o.geometry === undefined && typeof o.attributes === "object" && o.attributes.position)) {
			for (const k in o.attributes) { const at = o.attributes[k]; if (at && at.array) n += at.array.byteLength; }
			if (o.index && o.index.array) n += o.index.array.byteLength; return n;
		}
		if (o.geometry) n += bytes(o.geometry, depth + 1, seen);
		if (o.isInstancedMesh && o.instanceMatrix) n += o.instanceMatrix.array.byteLength;
		if (o instanceof Map || o instanceof Set) { for (const v of o.values()) n += bytes(v, depth + 1, seen); }
		else if (Array.isArray(o)) { for (let i = 0; i < o.length; i++) n += bytes(o[i], depth + 1, seen); }
		else if (o.isObject3D) { const c = o.children; for (let i = 0; i < c.length; i++) n += bytes(c[i], depth + 1, seen); }
		else { for (const k in o) if (Object.prototype.hasOwnProperty.call(o, k)) n += bytes(o[k], depth + 1, seen); }
		return n;
	}
	function sampleBytes(map, k) {                                                                  // average bytes of k values spread over the whole map (rotating offset, not always the first k)
		const size = typeof map.size === "number" ? map.size : k; if (!size) return 0;
		const step = Math.max(1, Math.floor(size / k)), off = ticks % step; let i = 0, n = 0, sum = 0;
		for (const v of map.values()) { if (i++ % step === off) { sum += bytes(v, 0); if (++n >= k) break; } }
		return n ? sum / n : 0;
	}
	function measureChunk() {                                                                       // { heap: JS side bytes, total: + GPU copy of the vertex buffers } of one chunk, or null
		if (!world) return null;
		let data = 0, mesh = 0;
		try { if (world.store && world.store.values) data = sampleBytes(world.store, 12); } catch (e) {}
		try { if (world.renders instanceof Map && world.renders.size) mesh = sampleBytes(world.renders, 12); } catch (e) {}
		const total = data + mesh * 2;                                                               // x2: the GPU copy of the vertex buffers
		return total > 1024 ? { heap: data + mesh, total } : null;
	}
	function computeBudget() {                                                                      // bytes the kept chunks may use
		const pm = performance.memory || null, used = pm ? pm.usedJSHeapSize : 0, limit = pm ? pm.jsHeapSizeLimit : 0, dm = navigator.deviceMemory || 0;
		const frac = dm && dm <= 4 ? 0.12 : 0.2;                                                    // small devices: be careful
		let b = limit ? limit * frac : 256 * MB;
		if (limit) {                                                                                 // never push the heap above 75 % of its limit; the kept chunks are already part of "used", so they are added back
			const free = limit * 0.75 - used + kept.size * perChunkHeap;
			if (free < b) b = Math.max(64 * MB, free);
		}
		return Math.max(32 * MB, b);
	}

	// ---- patch ----
	function patch(w) {
		world = w; kept = new Map(); queue = []; renderSep = null; csize = 0; csizeTry = 0; base = peakFps = 0;   // new world = new scene: new baseline
		cutFps = cutMax = noEffect = 0; max = START_MAX; needStart = true;                              // FPS cuts of the old world do not apply here
		const o0 = orig = w.unloadChunk.__ckOrig || w.unloadChunk, a0 = origApply = w.applyChunk.__ckOrig || w.applyChunk;   // same world again: never wrap our own wrapper (would loop on evict)
		const unload = function (cx, cz) {
			if (stopping) return o0.apply(w, arguments);                                             // switching off: nothing new is kept
			const k = key(cx, cz); if (kept.has(k)) return;
			kept.set(k, [cx, cz]);
			evict(1);                                                                                // normal play: one in, one out; bigger cuts are spread over frames in frame()
		};
		const apply = function (cx, cz) {
			const wasKept = kept.delete(key(cx, cz));
			const old = wasKept ? getRender(cx, cz) : undefined;                                     // the game thinks this chunk was unloaded: it may build a new mesh next to the old one
			const res = a0.apply(w, arguments);
			if (old) { const now = getRender(cx, cz); if (now !== old) leakFix(old, now); }
			return res;
		};
		unload.__ckOrig = o0; apply.__ckOrig = a0;
		w.unloadChunk = wrapU = unload; w.applyChunk = wrapA = apply;
	}
	function voxelActive() {                                                                        // true ONLY while the voxel sub-game is really running and visible (world exists, its canvas is attached + shown)
		const h = window.gameState && window.gameState.miningHost; if (!h || !h.world) return false;
		const el = h.canvas || h.host;
		if (el && el.nodeType === 1) {
			if (!el.isConnected || !el.getClientRects().length) return false;                           // detached or display:none (itself or an ancestor)
			const r = el.getBoundingClientRect(); if (r.width < 2 || r.height < 2) return false;
			const cs = getComputedStyle(el); if (cs.visibility === "hidden" || cs.display === "none") return false;
		}
		return true;
	}
	function playerPos() {                                                                          // world position of the player: physics body first, camera as fallback
		const h = window.gameState && window.gameState.miningHost; if (!h) return null;
		const c = [h.body && h.body.position, h.body, h.camera && h.camera.position];
		for (const p of c) if (p && typeof p.x === "number" && typeof p.z === "number" && isFinite(p.x) && isFinite(p.z)) return p;
		return null;
	}
	function chunkSize() {                                                                          // blocks per chunk side; detected once, the default 16 is not cached (detection retried every 5 s)
		if (csize) return csize;
		const now = performance.now(); if (now - csizeTry < 5000) return 16; csizeTry = now;
		const h = window.gameState && window.gameState.miningHost;
		for (const o of [world || current(), h]) if (o) for (const n of ["chunkSize", "CHUNK_SIZE", "chunkW", "CHUNK"]) { const v = o[n]; if (typeof v === "number" && v >= 4 && v <= 512) return csize = v; }
		try {                                                                                     // measure: mesh x position (or geometry min x) / cx, snapped to a usual size, majority of samples
			const w0 = world || current(), r = w0 && w0.renders, votes = new Map(); let i = 0;
			if (r instanceof Map) for (const [rk, ent] of r) {
				if (i++ > 40) break;
				const m = /^(-?\d+)[,_:|](-?\d+)$/.exec(String(rk)); if (!m) continue;
				const cx = +m[1]; if (Math.abs(cx) < 2) continue;                                     // small cx: the offset inside the chunk distorts the ratio too much
				each3D(ent, o => {
					let x = o.position ? o.position.x : 0;
					if (!x && o.geometry) { const g = o.geometry; if (!g.boundingBox && g.computeBoundingBox) g.computeBoundingBox(); if (g.boundingBox && isFinite(g.boundingBox.min.x)) x = g.boundingBox.min.x; }
					if (!x) return; const q = x / cx; if (q <= 0) return;
					const s = CHUNK_SIZES.reduce((a, b) => Math.abs(q - b) < Math.abs(q - a) ? b : a); votes.set(s, (votes.get(s) || 0) + 1);
				});
			}
			let best = 0, bn = 0; for (const [s, n] of votes) if (n > bn) { best = s; bn = n; }
			if (bn >= 3) return csize = best;
		} catch (e) {}
		return 16;
	}
	function playerChunk() {                                                                        // player position in chunk units (fractional), or null
		const p = playerPos(); if (!p) return null; const s = chunkSize();
		return { x: p.x / s, z: p.z / s };
	}
	function unloadKept(k, v) {                                                                     // a kept chunk is unloaded for real
		kept.delete(k);
		const t0 = performance.now();
		try { orig.call(world, v[0], v[1]); } catch (e) {}
		const d = performance.now() - t0; if (d >= 0 && d < 100) unloadMs = unloadMs * 0.8 + d * 0.2;     // cost of one unload, used to see how many fit into a frame
	}
	const fit = ms => Math.max(1, Math.floor(ms / Math.max(0.01, unloadMs)));                    // how many unloads fit into ms milliseconds (measured cost)
	function evict(n, ms) {                                                                         // too many: the kept chunks farthest from the player (else the oldest) are unloaded for real, at most n now and (if ms) within ms milliseconds (always at least one)
		if (kept.size <= max) { queue.length = 0; return; }
		const t0 = ms ? performance.now() : 0, late = () => ms && performance.now() - t0 >= ms, p = playerChunk();
		if (p && n > 1 && kept.size - max > n) {                                                     // big cut: sort by distance once, then take from that list over the next frames
			if (!queue.length) {
				const a = [];
				for (const [kk, vv] of kept) { const dx = vv[0] + 0.5 - p.x, dz = vv[1] + 0.5 - p.z; a.push([dx * dx + dz * dz, kk]); }
				a.sort((x, y) => y[0] - x[0]);                                                       // stable sort: oldest first on ties (Map order)
				queue = a.slice(0, kept.size - max).map(e => e[1]).reverse();                        // reversed: pop() gives the farthest
			}
			while (kept.size > max && n > 0 && queue.length) { const k = queue.pop(), v = kept.get(k); if (v) { unloadKept(k, v); n--; if (late()) return; } }   // entries re-sent or evicted meanwhile are skipped
			if (n <= 0 || kept.size <= max) return;
		}
		while (kept.size > max && n-- > 0) {
			let k, v;
			if (p) { let best = -1; for (const [kk, vv] of kept) { const dx = vv[0] + 0.5 - p.x, dz = vv[1] + 0.5 - p.z, d = dx * dx + dz * dz; if (d > best) { best = d; k = kk; v = vv; } } }   // ">" keeps the oldest on ties (Map order)
			else [k, v] = kept.entries().next().value;
			unloadKept(k, v);
			if (late()) return;
		}
	}
	function renderEntry(r, cx, cz) {                                                               // the render key format is the game's own: detected once from the existing keys, then O(1); false = not recognized (remembered, no rescans)
		if (renderSep === null) {
			if (!r.size) return undefined;                                                           // nothing to detect from yet: try again later
			renderSep = false;
			for (const rk of r.keys()) { const m = /^-?\d+([,_:|])-?\d+$/.exec(String(rk)); if (m) { renderSep = m[1]; break; } }
		}
		return renderSep ? r.get(cx + renderSep + cz) : undefined;
	}
	function getRender(cx, cz) { try { const r = world && world.renders; return r instanceof Map ? renderEntry(r, cx, cz) : undefined; } catch (e) { return undefined; } }
	function each3D(v, fn) { if (!v) return; if (v.isObject3D) { fn(v); return; } if (Array.isArray(v)) { v.forEach(x => each3D(x, fn)); return; } if (v instanceof Map) { for (const x of v.values()) each3D(x, fn); return; } if (typeof v === "object") for (const k of Object.keys(v)) { const x = v[k]; if (x && (x.isObject3D || Array.isArray(x))) each3D(x, fn); } }
	function leakFix(old, now) {                                                                    // old mesh still in the scene after a rebuild: remove it, dispose only geometries the new entry does not use (materials are shared, they stay)
		try {
			const keep = new Set(); each3D(now, o => o.traverse(x => { keep.add(x); if (x.geometry) keep.add(x.geometry); }));
			each3D(old, o => {
				if (keep.has(o) || !o.parent) return;                                                 // reused by the game or already removed by the game: nothing to do
				o.parent.remove(o);
				o.traverse(x => { if (x.geometry && !keep.has(x.geometry) && x.geometry.dispose) x.geometry.dispose(); });
			});
		} catch (e) {}
	}
	function unpatch(stopOnError) {                                                                 // wrappers removed (only if they are still ours), kept chunks unloaded; stopOnError: old world, stop at the first failure
		if (!world) return;
		try { if (world.unloadChunk === wrapU) world.unloadChunk = orig; if (world.applyChunk === wrapA) world.applyChunk = origApply; } catch (e) {}
		const rest = [...kept]; kept.clear(); queue = [];
		for (const [, v] of rest) { try { orig.call(world, v[0], v[1]); } catch (e) { if (stopOnError) break; } }
		world = null; orig = origApply = wrapU = wrapA = null; renderSep = null;
	}
	const current = () => { const gs = window.gameState; return gs && gs.miningHost && gs.miningHost.world || null; };

	// ---- governor (every second) ----
	function frame() {
		frames++;
		if (stopping) {                                                                              // switching off: unload the kept chunks a few per frame
			if (world && current() === world && kept.size) { max = 0; evict(fit(DRAIN_MS), DRAIN_MS); }
			if (!world || current() !== world || !kept.size) { stopping = false; unpatch(true); raf = 0; return; }
			raf = requestAnimationFrame(frame); return;
		}
		if (!world) { raf = 0; return; }                                                            // no world: loop paused, governor() starts it again
		if (kept.size > max) evict(fit(EVICT_MS), EVICT_MS);
		raf = requestAnimationFrame(frame);
	}
	function grow(now, ok, memCap) {                                                                // max + 10 % (at least 5) per 2 s while ok
		if (!ok) { okSince = 0; return; }
		if (!okSince) okSince = now;
		else if (now - okSince > 2000) { okSince = now; max = Math.min(max + Math.max(5, Math.ceil(max * 0.1)), memCap); }
	}
	function governor() {
		const c = current();
		if (c !== world) { if (world) unpatch(true); if (c) patch(c); }
		if (world && !raf) raf = requestAnimationFrame(frame);
		const now = performance.now(), dt = (now - lastTick) / 1000; lastTick = now;
		if (document.hidden || frames === 0) { frames = 0; lowSince = okSince = 0; return; }       // window hidden / minimized / frozen: rAF is paused, the frame rate means nothing -> no decisions
		if (dt > 0.2) { fps = fps ? fps * 0.5 + (frames / dt) * 0.5 : frames / dt; frames = 0; ticks++; }
		if (ticks > 2 && fps > 5) peakFps = Math.max(peakFps * 0.98, fps);                          // decays slowly: a short spike (loading screen) does not stay the best value
		if (kept.size <= 5 && fps > 5 && ticks > 2) base = base ? base * 0.8 + fps * 0.2 : fps;  // baseline: frame rate while (almost) nothing is kept
		else if (!base && ticks > 8) base = peakFps;                                             // the player moved before a baseline existed: best frame rate seen so far
		if (!world) return;
		if (!perChunk || ticks % MEASURE_EVERY === 0) { const pc = measureChunk(); if (pc) { perChunk = perChunk ? perChunk * 0.7 + pc.total * 0.3 : pc.total; perChunkHeap = perChunkHeap ? perChunkHeap * 0.7 + pc.heap * 0.3 : pc.heap; } }
		const memCap = Math.max(20, perChunk ? Math.floor(computeBudget() / perChunk) : max);   // budget = kept chunks only; the 75 % heap rule protects the rest
		if (needStart && perChunk) { needStart = false; max = Math.max(20, Math.floor(memCap * 0.5)); }   // first measurement: start at half of the memory budget (grows / shrinks from there)
		if (max > memCap) max = memCap;                                                          // the memory budget always wins, also without a baseline (evictions happen in frame(), a few per frame)
		if (!base) return;                                                                       // no baseline yet: no FPS decisions
		const minFps = Math.max(15, base * 0.85);                                                // fully relative: 85 % of the frame rate WITHOUT kept chunks (15 = lowest limit)
		if (fps < minFps) {
			okSince = 0;
			if (!lowSince) lowSince = now;
			else if (now - lowSince > 2000) {
				lowSince = now;
				if (cutFps && fps <= cutFps * 1.03) {                                                // the last cut did not raise the frame rate
					if (++noEffect >= 2) {                                                           // twice: the kept chunks are not the cause (heavier area) -> new baseline, cuts undone
						base = Math.max(5, fps); max = Math.min(Math.max(max, cutMax), memCap);
						cutFps = cutMax = noEffect = 0; return;
					}
				} else noEffect = 0;
				if (kept.size >= MIN_KEPT_FOR_FPS_CUT) {                                             // cut from what is really kept; with only a few kept chunks they are not the cause
					if (!cutMax) cutMax = max;
					max = Math.max(20, Math.floor(Math.min(max, kept.size) * 0.85)); cutFps = fps;
				}
			}
		}
		else { lowSince = 0; cutFps = cutMax = noEffect = 0; grow(now, fps > Math.max(minFps + 3, base * 0.95) && kept.size >= max * 0.9, memCap); }
	}

	window.__spkmodVoxel = { chunkSize: chunkSize, playerPos: playerPos, active: voxelActive };                          // shared helpers (used by chunkborder.js)
	window.spkmodShowCoords = function (v) {                                                         // true / false / (nothing = toggle): the coordinates box, bottom right
		const next = v === undefined ? !hud : !!v;
		if (next) hudOn(); else hudOff();
		return next;
	};
	window.spkmodChunkKeep = function (v, o) {                                                      // true = on, false = off (used by the settings toggle)
		on = v === undefined ? !on : !!v;
		clearInterval(timer); cancelAnimationFrame(raf); raf = 0;
		if (!on) {
			if (!(o && o.now) && world && kept.size * unloadMs > DRAIN_MS) { stopping = true; raf = requestAnimationFrame(frame); return false; }   // many kept chunks: unload them over several frames (no hitch)
			stopping = false; unpatch(); return false;
		}
		stopping = false;
		const w = current();
		if (w && w === world && w.unloadChunk === wrapU) max = Math.max(max, kept.size);   // still patched (toggled back on while switching off): keep the kept chunks
		else { unpatch(); max = START_MAX; if (w) patch(w); }
		ticks = 0; frames = 0; lastTick = performance.now(); fps = 0; lowSince = okSince = 0; cutFps = cutMax = noEffect = 0; raf = requestAnimationFrame(frame); timer = setInterval(governor, 1000);
		return true;
	};
})();


// ======================================================================================================================
// Entry point: spkmodChunkBorder(true / false / nothing = toggle) - used by the "Show Chunk Border" toggle.
// ======================================================================================================================
(function () {
	const KEY = "__spkmodChunkBorderStop";
	if (typeof window[KEY] === "function") { try { window[KEY](); } catch (e) {} }
	const RADIUS = 4;                                                                                // chunks around the player that get walls
	const HEIGHT = 4096;                                                                             // half height of the walls: "infinite" for every practical purpose
	const CELLS = 4;                                                                                 // grid cells per chunk side
	const COLOR = [1., 1., 0];
	let enabled = false, mesh = null, scene = null, lastKey = "", timer = 0, raf = 0, mat = null;

	function host() { return window.gameState && window.gameState.miningHost; }
	function active() {                                                                              // only while the voxel sub-game is running (same check as the coordinates box)
		const f = window.__spkmodVoxel && window.__spkmodVoxel.active;
		try { return !!(f && f()); } catch (e) { return false; }
	}
	function playerPos() {
		const h = host(); if (!h) return null;
		for (const p of [h.body && h.body.position, h.body, h.camera && h.camera.position])
			if (p && typeof p.x === "number" && typeof p.z === "number" && isFinite(p.x) && isFinite(p.z)) return p;
		return null;
	}
	function chunkSize() {
		const f = window.__spkmodVoxel && window.__spkmodVoxel.chunkSize;
		try { const v = f && f(); if (v >= 4) return v; } catch (e) {}
		return 16;
	}
	function rootOf(o) { while (o && o.parent) o = o.parent; return o; }
	function findScene() {                                                                           // scene of the voxel world: root of a chunk mesh, else gameState.scene
		const h = host(), r = h && h.world && h.world.renders;
		try {
			if (r && r.values) for (const ent of r.values()) {
				const c = ent && ent.isObject3D ? ent : ent && Object.values(ent).find(v => v && v.isObject3D);
				const s = c && rootOf(c); if (s && s.isScene) return s;
			}
		} catch (e) {}
		return null;                                                                                 // no fallback to the main scene: without voxel chunks there is nothing to draw
	}
	function material() {
		const T = window.THREE;
		return new T.ShaderMaterial({
			transparent: true, depthWrite: false, depthTest: true, side: T.DoubleSide,
			uniforms: { uStep: { value: 4 }, uChunk: { value: 16 }, uCol: { value: new T.Vector3(COLOR[0], COLOR[1], COLOR[2]) }, uFade: { value: 60 } },
			vertexShader: "attribute float aU; varying vec3 vW; varying float vU; void main(){ vec4 w = modelMatrix * vec4(position,1.0); vW = w.xyz; vU = aU; gl_Position = projectionMatrix * viewMatrix * w; }",
			fragmentShader: [
				"uniform float uStep, uChunk, uFade; uniform vec3 uCol; varying vec3 vW; varying float vU;",
				"float line(float v, float step, float w){ float d = abs(v - step * floor(v / step + 0.5)); return 1.0 - smoothstep(w * 0.5, w, d); }",
				"void main(){",
				"  float dist = distance(vW, cameraPosition);",
				"  float w = max(0.04, dist * 0.002);",                                                 // line width grows with the distance so that it stays visible
				"  float a = max(line(vU, uStep, w), line(vW.y, uStep, w));",
				"  float border = line(vU, uChunk, w * 1.8);",                                          // vertical chunk edge: stronger
				"  a = max(a * 0.55, border);",
				"  a *= 1.0 - smoothstep(uFade * 0.5, uFade, dist);",
				"  if (a < 0.02) discard;",
				"  gl_FragColor = vec4(uCol, a);",
				"}"
			].join("\n")
		});
	}
	function build(cs, pcx, pcz) {                                                                   // quads along x = k*cs (u = z) and z = k*cs (u = x), only inside the radius
		const T = window.THREE, pos = [], au = [], idx = [];
		const x0 = (pcx - RADIUS) * cs, x1 = (pcx + RADIUS + 1) * cs, z0 = (pcz - RADIUS) * cs, z1 = (pcz + RADIUS + 1) * cs;
		const quad = (ax, az, bx, bz, ua, ub) => {
			const i = pos.length / 3;
			pos.push(ax, -HEIGHT, az, bx, -HEIGHT, bz, bx, HEIGHT, bz, ax, HEIGHT, az); au.push(ua, ub, ub, ua); idx.push(i, i + 1, i + 2, i, i + 2, i + 3);
		};
		for (let k = pcx - RADIUS; k <= pcx + RADIUS + 1; k++) quad(k * cs, z0, k * cs, z1, z0, z1);
		for (let k = pcz - RADIUS; k <= pcz + RADIUS + 1; k++) quad(x0, k * cs, x1, k * cs, x0, x1);
		const g = new T.BufferGeometry();
		g.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); g.setAttribute("aU", new T.Float32BufferAttribute(au, 1)); g.setIndex(idx);
		return g;
	}
	function remove() {
		if (mesh) { if (mesh.parent) mesh.parent.remove(mesh); if (mesh.geometry) mesh.geometry.dispose(); }
		mesh = null; lastKey = "";
	}
	function update() {
		if (!enabled) return;
		if (!active()) { if (mesh) remove(); scene = null; return; }                                  // outside the voxel mode: nothing is drawn (comes back by itself)
		const T = spkmodGetThreeIfReady(), p = playerPos(); if (!T || !p) return;
		const sc = findScene(); if (!sc) return;
		if (sc !== scene) { remove(); scene = sc; }
		const cs = chunkSize(), pcx = Math.floor(p.x / cs), pcz = Math.floor(p.z / cs), key = cs + "," + pcx + "," + pcz;
		if (!mat) mat = material();
		mat.uniforms.uStep.value = cs / CELLS; mat.uniforms.uChunk.value = cs; mat.uniforms.uFade.value = (RADIUS + 0.5) * cs;
		if (!mesh || key !== lastKey) {
			if (mesh) { if (mesh.geometry) mesh.geometry.dispose(); mesh.geometry = build(cs, pcx, pcz); }
			else { mesh = new T.Mesh(build(cs, pcx, pcz), mat); mesh.frustumCulled = false; mesh.renderOrder = 998; mesh.name = "spkmod-chunk-border"; }
			lastKey = key;
		}
		if (mesh.parent !== scene) scene.add(mesh);
		mesh.position.y = p.y || 0;                                                                // the walls follow the player's height; the horizontal lines use world y, so they stay in place
	}
	function stop() { enabled = false; clearInterval(timer); cancelAnimationFrame(raf); remove(); scene = null; if (mat) { mat.dispose(); mat = null; } }
	window[KEY] = stop;
	function loop() { if (!enabled) return; try { update(); } catch (e) {} raf = requestAnimationFrame(loop); }
	window.spkmodChunkBorder = function (v) {
		const on = v === undefined ? !enabled : !!v;
		if (on === enabled) return enabled;
		if (!on) { stop(); return false; }
		enabled = true; cancelAnimationFrame(raf); raf = requestAnimationFrame(loop);
		return true;
	};
})();
