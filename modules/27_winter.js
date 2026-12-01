// Winter features for zone 1, combined: snow trail (deformable snow plane), winter lights (orbs), snow-angel emote.
// Shared: zone check, snow-plane search, vehicle check, player mixer lookup, one maintenance timer.
// Every feature is on by default and can be toggled on its own (persisted in localStorage):
//   window.spkmodSetSnowTrailEnabled(on, silentToast) / spkmodSnowPlane(on)
//   window.spkmodSetOrbsEnabled(on, silentToast)      / spkmodOrbs(on)
//   window.spkmodSetEmoteEnabled(on, silentToast)     / spkmodEmoteTest(on)
const spkmodWinter = (function () {
	const KEY = Symbol.for("spkmod.winter.instance");
	for (const k of [KEY, Symbol.for("spkmod.snowplane.instance")]) if (typeof window[k] === "function") { try { window[k](); } catch (e) {} }   // stop older instances

	// =====================================================================================
	// shared
	// =====================================================================================
	const ZONE_ID = 1;
	const PLANE = { x: 69.8, z: 82.8, w: 16.5, h: 10.5 }, PLANE_TOL = 0.3, PLANE_POS_TOL = 2;
	const CHECK_MS = 500, TICK_MS = 2000;

	const gs = () => window.gameState;
	const inZone = () => { const g = gs(); return !!g && g.zoneId != null && Number(g.zoneId) % 10000 === ZONE_ID; };
	const rootOf = o => { while (o && o.parent) o = o.parent; return o; };
	const isUnder = (o, c) => { for (let q = o; q; q = q.parent) if (q === c) return true; return false; };

	// one scene scan for the snow rectangle and the MeshBasicMaterial class (used by snow trail and orbs)
	let planeCache = null;                                                                          // { scene, plane, Basic }
	function scanScene(scene) {
		let plane = null, bd = PLANE_POS_TOL + 1e-9, Basic = null;
		const wl = Math.max(PLANE.w, PLANE.h), ws = Math.min(PLANE.w, PLANE.h);
		scene.traverse(o => {
			if (!o.isMesh || (o.name || "").indexOf("spkmod_") === 0) return;
			if (!Basic) for (const m of [].concat(o.material)) if (m && m.isMeshBasicMaterial) { Basic = m.constructor; break; }
			if (!o.geometry || o.geometry.type !== "PlaneGeometry") return;
			const pr = o.geometry.parameters || {}, e = o.matrixWorld.elements;
			const a = (pr.width || 0) * Math.hypot(e[0], e[1], e[2]), b = (pr.height || 0) * Math.hypot(e[4], e[5], e[6]);
			if (Math.abs(Math.max(a, b) - wl) > PLANE_TOL || Math.abs(Math.min(a, b) - ws) > PLANE_TOL) return;
			const d = Math.hypot(e[12] - PLANE.x, e[14] - PLANE.z);
			if (d >= bd) return;
			for (let p = o.parent; p; p = p.parent) if (p.visible === false) return;
			bd = d; plane = o;
		});
		return { scene: scene, plane: plane, Basic: Basic };
	}
	function sharedPlane(scene, needBasic) {
		const c = planeCache;
		if (c && c.scene === scene && c.plane && rootOf(c.plane) === scene && (!needBasic || c.Basic)) return c;
		return (planeCache = scanScene(scene));
	}

	// persisted on/off switch: window flag + localStorage (default on), panel checkbox and chat toast
	function startState(flag, storageKey) {
		if (window[flag] === false) return false;
		try { if (localStorage.getItem(storageKey) === "false") return false; } catch (_) {}
		return true;
	}
	function persistToggle(t, on, persist, silentToast) {
		if (persist) {
			window[t.flag] = on;
			try { localStorage.setItem(t.storage, on ? "true" : "false"); } catch (_) {}
		}
		if (typeof lunPanelElements !== "undefined" && lunPanelElements && lunPanelElements[t.panel]) lunPanelElements[t.panel].checked = on;
		if (!silentToast && typeof chatLog === "function") {
			const key = t.toast + (on ? "EnabledToast" : "DisabledToast"), text = t.label + (on ? " enabled." : " disabled.");
			chatLog(typeof tCustom === "function" ? tCustom(key, text) : text);
		}
	}

	function localCtrl() {
		const g = gs();
		return (g && g.localAnimationController) || (typeof spkmodGetLocalAnimController === "function" ? spkmodGetLocalAnimController() : null) || (g && g.localAvatar && g.localAvatar.animationController) || null;
	}

	// character in a vehicle / cart (cached per character for CHECK_MS)
	const mounts = new WeakMap();
	function mounted(c, id, pl, isLocal, now) {
		let M = mounts.get(c);
		if (!M) mounts.set(c, M = { v: false, at: -1e9 });
		if (now - M.at <= CHECK_MS) return M.v;
		M.at = now;
		let v = false;
		try {
			const en = gs().mountVisuals && gs().mountVisuals.entries;
			if (en) {
				if (id != null && (en.has(id) || en.has(Number(id)) || en.has(String(id)))) v = true;
				else for (const e of en.values()) if (e && e.cartGroup && e.cartGroup.parent === c) { v = true; break; }
			}
			if (!v) {
				const ctrl = isLocal ? localCtrl() : ((pl && pl.avatar && pl.avatar.animationController) || c.controller || null);
				if (ctrl && ctrl.mountSitPlaying) v = true;
			}
			if (!v && typeof spkmodRemoteCarInstances !== "undefined" && spkmodRemoteCarInstances) for (const e of spkmodRemoteCarInstances.values()) if (e && e.root && e.root.parent === c) { v = true; break; }
			if (!v && typeof _lunBurgerCarState !== "undefined" && _lunBurgerCarState && _lunBurgerCarState.root && _lunBurgerCarState.root.parent === c) v = true;
		} catch (e) {}
		return M.v = v;
	}

	// animation mixer of a character (cached per character; dropped when its model left the container)
	const mixers = new WeakMap();
	function searchMixer(c, pl, isLocal) {
		const ok = m => { try { return !!m && typeof m.clipAction === "function" && isUnder(m.getRoot(), c); } catch (e) { return false; } };
		const cands = isLocal ? [localCtrl()] : [pl && pl.avatar && pl.avatar.animationController, pl && pl.animationController, c.controller];
		for (const k of cands) if (k && ok(k.mixer)) return k.mixer;
		const seen = new WeakSet(), maxD = isLocal ? 7 : 3;
		let found = null;
		const walk = (o, d) => {
			try { if (found || !o || typeof o !== "object" || seen.has(o) || d > maxD || ArrayBuffer.isView(o) || o instanceof Node || o instanceof Window) return; } catch (e) { return; }
			seen.add(o);
			try { if (typeof o.clipAction === "function" && typeof o.getRoot === "function") { if (ok(o)) found = o; return; } } catch (e) { return; }
			let keys; try { keys = Object.keys(o); } catch (e) { return; }
			if (keys.length > 500) return;
			for (const k of keys) { if (k === "parent") continue; let v; try { v = o[k]; } catch (e) { continue; } walk(v, d + 1); }
		};
		walk(isLocal ? gs() : pl, 0);
		return found;
	}
	function mixerFor(c, pl, isLocal, now, force) {
		let M = mixers.get(c);
		if (!M) mixers.set(c, M = { m: null, at: -1e9, act: null, t: 0, tAt: 0 });
		if (M.m) { let r = null; try { r = M.m.getRoot(); } catch (e) {} if (!isUnder(r, c)) { M.m = null; M.act = null; M.at = -1e9; } }
		if (!M.m && (force || now - M.at > CHECK_MS * 4)) { M.at = now; try { M.m = searchMixer(c, pl, isLocal); } catch (e) { M.m = null; } }
		return M;
	}

	// =====================================================================================
	// snow trail
	// =====================================================================================
	const SNOW_H = 0.5, EDGE_W = 0.5, CELL = 0.15, BIAS = 0.003, TEXEL = 0.2, FADE = 8, TRAIL_COLOR = "#cfd8e8";
	const RANGE = 15, HEIGHT_TOL = 2, CART_DIAMETER = 2.6, CHAR_R_MAX = 2.0, TRAIL_R = 0.8, BALL_NAME = "snow-ball-hull";
	const MEASURE_MS = 5000, MEASURE_RETRY_MS = 1000, BALL_SCAN_MS = 1500, STEP_MS = 16;
	// pill imprint while a player plays the emote clip (arms, legs and one body pill along pelvis -> head)
	const PILL_CLIP = "spkmod_test";
	const LIMB_D = 0.35, BODY_D = 1.0;     // pill diameters in character units (scaled like the trail radius)
	const BODY_LEN = 0.1;                  // length factor of the body pill (1 = pelvis -> head, scaled around its center)
	const PILL_MIN_W = 0.05;               // minimal effective weight of the clip to count as "playing"
	const PILL_STALL_MS = 500;             // clip time unchanged this long = not playing (stale mixer)
	const PILL_CHAINS = [                  // bone chains (names without "Bip001", spaces/underscores ignored); last entry may list alternatives
		["lupperarm", "lforearm", "lhand", ["lfinger0nub", "lfinger0"]],
		["rupperarm", "rforearm", "rhand", ["rfinger0nub", "rfinger0"]],
		["lthigh", "lcalf", "lfoot", ["ltoe0nub", "ltoe0"]],
		["rthigh", "rcalf", "rfoot", ["rtoe0nub", "rtoe0"]],
	];
	const PILL_BODY = ["pelvis", ["headnub", "head"]];
	const SNOW_TOGGLE = { flag: "spkmodSnowTrailEnabled", storage: "spkmod-snow-trail-enabled", panel: "snowTrailToggleInput", toast: "snowTrail", label: "❄️ Snow Trails" };

	let S = null, snowEnabled = startState(SNOW_TOGGLE.flag, SNOW_TOGGLE.storage), building = false, DTClass = null, warned = false;
	const radii = new WeakMap(), pillBoneCache = new WeakMap();
	const scratchInv = new Float32Array(16), scratchMul = new Float32Array(16);
	const entOut = [], entPool = [], capA = [0, 0, 0], capB = [0, 0, 0];
	let vec = null;

	const f4 = n => n.toFixed(4);
	const TRAIL_GLSL = [
		"uniform sampler2D uTrailMap;",
		"uniform vec2 uTrailSize;",
		"vec4 snowCubic(float v) { vec4 n = vec4(1.0, 2.0, 3.0, 4.0) - v; vec4 s = n * n * n; float x = s.x, y = s.y - 4.0 * s.x, z = s.z - 4.0 * s.y + 6.0 * s.x; return vec4(x, y, z, 6.0 - x - y - z) * (1.0 / 6.0); }",
		"float snowTrailUV(vec2 uv) {",
		"	vec2 tc = uv * uTrailSize - 0.5, fr = fract(tc);",
		"	tc -= fr;",
		"	vec4 xc = snowCubic(fr.x), yc = snowCubic(fr.y);",
		"	vec4 c = tc.xxyy + vec2(-0.5, 1.5).xyxy;",
		"	vec4 s = vec4(xc.xz + xc.yw, yc.xz + yc.yw);",
		"	vec4 o = (c + vec4(xc.yw, yc.yw) / s) / uTrailSize.xxyy;",
		"	float sx = s.x / (s.x + s.y), sy = s.z / (s.z + s.w);",
		"	return mix(mix(texture2D(uTrailMap, o.yw).r, texture2D(uTrailMap, o.xw).r, sx), mix(texture2D(uTrailMap, o.yz).r, texture2D(uTrailMap, o.xz).r, sx), sy);",
		"}"
	].join("\n");
	const VS_DECL = [TRAIL_GLSL, "uniform vec2 uMin, uMax, uScale;", "uniform float uZ;", "varying float vTrail;"].join("\n");
	const VS_NORMAL = "vec3 objectNormal = vec3(0.0, 0.0, 1.0);";
	const VS_BODY = [
		"vec2 snUV = (position.xy - uMin) / (uMax - uMin);",
		"float snD = min(min(position.x - uMin.x, uMax.x - position.x) * uScale.x, min(position.y - uMin.y, uMax.y - position.y) * uScale.y);",
		"float snT = snowTrailUV(snUV);",
		"float snH = smoothstep(0.0, " + f4(EDGE_W) + ", snD) * " + f4(SNOW_H) + " * (1.0 - snT);",
		"vec3 transformed = vec3(position.xy, uZ * (snH + " + f4(BIAS) + "));",
		"vTrail = snT;"
	].join("\n");
	const FS_DECL = ["uniform vec3 uTrailColor;", "varying float vTrail;"].join("\n");
	const FS_BODY = ["#include <color_fragment>", "diffuseColor.rgb = mix(diffuseColor.rgb, uTrailColor, clamp(vTrail, 0.0, 1.0));"].join("\n");

	function inv4(m, out) {
		const a00 = m[0], a01 = m[1], a02 = m[2], a03 = m[3], a10 = m[4], a11 = m[5], a12 = m[6], a13 = m[7], a20 = m[8], a21 = m[9], a22 = m[10], a23 = m[11], a30 = m[12], a31 = m[13], a32 = m[14], a33 = m[15];
		const b00 = a00 * a11 - a01 * a10, b01 = a00 * a12 - a02 * a10, b02 = a00 * a13 - a03 * a10, b03 = a01 * a12 - a02 * a11, b04 = a01 * a13 - a03 * a11, b05 = a02 * a13 - a03 * a12;
		const b06 = a20 * a31 - a21 * a30, b07 = a20 * a32 - a22 * a30, b08 = a20 * a33 - a23 * a30, b09 = a21 * a32 - a22 * a31, b10 = a21 * a33 - a23 * a31, b11 = a22 * a33 - a23 * a32;
		let det = b00 * b11 - b01 * b10 + b02 * b09 + b03 * b08 - b04 * b07 + b05 * b06;
		if (!det) return null;
		det = 1 / det;
		const r = out || new Float32Array(16);
		r[0] = (a11 * b11 - a12 * b10 + a13 * b09) * det; r[1] = (a02 * b10 - a01 * b11 - a03 * b09) * det; r[2] = (a31 * b05 - a32 * b04 + a33 * b03) * det; r[3] = (a22 * b04 - a21 * b05 - a23 * b03) * det;
		r[4] = (a12 * b08 - a10 * b11 - a13 * b07) * det; r[5] = (a00 * b11 - a02 * b08 + a03 * b07) * det; r[6] = (a32 * b02 - a30 * b05 - a33 * b01) * det; r[7] = (a20 * b05 - a22 * b02 + a23 * b01) * det;
		r[8] = (a10 * b10 - a11 * b08 + a13 * b06) * det; r[9] = (a01 * b08 - a00 * b10 - a03 * b06) * det; r[10] = (a30 * b04 - a31 * b02 + a33 * b00) * det; r[11] = (a21 * b02 - a20 * b04 - a23 * b00) * det;
		r[12] = (a11 * b07 - a10 * b09 - a12 * b06) * det; r[13] = (a00 * b09 - a01 * b07 + a02 * b06) * det; r[14] = (a31 * b01 - a30 * b03 - a32 * b00) * det; r[15] = (a20 * b03 - a21 * b01 + a22 * b00) * det;
		return r;
	}
	function mul4(a, b, out) {
		const r = out || new Float32Array(16);
		for (let c = 0; c < 4; c++) {
			const c4 = c * 4, b0 = b[c4], b1 = b[c4 + 1], b2 = b[c4 + 2], b3 = b[c4 + 3];
			r[c4] = a[0] * b0 + a[4] * b1 + a[8] * b2 + a[12] * b3;
			r[c4 + 1] = a[1] * b0 + a[5] * b1 + a[9] * b2 + a[13] * b3;
			r[c4 + 2] = a[2] * b0 + a[6] * b1 + a[10] * b2 + a[14] * b3;
			r[c4 + 3] = a[3] * b0 + a[7] * b1 + a[11] * b2 + a[15] * b3;
		}
		return r;
	}
	function planeInfo(orig) {
		orig.updateWorldMatrix(true, false);
		const g = orig.geometry;
		if (!g.boundingBox) g.computeBoundingBox();
		const b = g.boundingBox, e = new Float32Array(orig.matrixWorld.elements), inv = inv4(e);
		if (!inv) return null;
		const sx = Math.hypot(e[0], e[1], e[2]), sy = Math.hypot(e[4], e[5], e[6]), sz = Math.hypot(e[8], e[9], e[10]) || 1;
		return { e: e, inv: inv, min: [b.min.x, b.min.y], max: [b.max.x, b.max.y], sx: sx, sy: sy, sz: sz, sign: e[9] >= 0 ? 1 : -1,
			W: (b.max.x - b.min.x) * sx, H: (b.max.y - b.min.y) * sy };
	}
	function grid(info) {
		let nx = Math.max(2, Math.round(info.W / CELL)), ny = Math.max(2, Math.round(info.H / CELL));
		while ((nx + 1) * (ny + 1) > 160000) { nx = Math.ceil(nx / 2); ny = Math.ceil(ny / 2); }
		const vx = nx + 1, pos = new Float32Array(vx * (ny + 1) * 3), uv = new Float32Array(vx * (ny + 1) * 2), idx = new Array(nx * ny * 6);
		const dx = (info.max[0] - info.min[0]) / nx, dy = (info.max[1] - info.min[1]) / ny;
		for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) {
			const n = j * vx + i; pos[n * 3] = info.min[0] + i * dx; pos[n * 3 + 1] = info.min[1] + j * dy;
			uv[n * 2] = i / nx; uv[n * 2 + 1] = j / ny;
		}
		let k = 0;
		for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
			const a = j * vx + i, b = a + 1, c = a + vx, d = c + 1;
			idx[k++] = a; idx[k++] = b; idx[k++] = c; idx[k++] = b; idx[k++] = d; idx[k++] = c;
		}
		return { pos: pos, uv: uv, idx: idx, nx: nx, ny: ny };
	}
	function rgb(s, ColorClass) {
		if (ColorClass) { const c = new ColorClass(); c.set(s); return [c.r, c.g, c.b]; }
		const n = parseInt(s.replace("#", ""), 16), g = v => { v /= 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
		return [g((n >> 16) & 255), g((n >> 8) & 255), g(n & 255)];
	}

	function trailCreate(DT, info) {
		const W = Math.max(4, Math.ceil(info.W / TEXEL)), H = Math.max(4, Math.ceil(info.H / TEXEL));
		const bytes = new Uint8Array(W * H * 4);
		for (let j = 3; j < bytes.length; j += 4) bytes[j] = 255;
		const tex = new DT(bytes, W, H, 1023, 1009, 300, 1001, 1001, 1006, 1006);
		tex.needsUpdate = true;
		return { W: W, H: H, cx: info.W / W, cy: info.H / H, dep: new Float32Array(W * H), bytes: bytes, tex: tex, last: performance.now(), live: false };
	}
	function ballDepth(d, R, H) {
		if (d >= R) return 0;
		const hs = Math.min(H, R - Math.sqrt(R * R - d * d));
		return hs >= H ? 0 : Math.min(1, (H - Math.max(0, hs)) / H);
	}
	// capsule (pill) from a to b with radius r, projected onto the plane: its height is ignored,
	// every pill is treated as lying on the ground (rounded cross-section, full depth along its axis)
	function stampCap(T, info, p) {
		const dep = T.dep, W = T.W, H = T.H, inv = info.inv;
		const loc = (x, y, z, o) => {
			o[0] = (inv[0] * x + inv[4] * y + inv[8] * z + inv[12] - info.min[0]) * info.sx;
			o[1] = (inv[1] * x + inv[5] * y + inv[9] * z + inv[13] - info.min[1]) * info.sy;
		};
		const A = capA, B = capB;
		loc(p.x, p.y, p.z, A); loc(p.bx, p.by, p.bz, B);
		const r = p.r, r2 = r * r;
		const u0 = Math.min(A[0], B[0]) - r, u1 = Math.max(A[0], B[0]) + r, v0 = Math.min(A[1], B[1]) - r, v1 = Math.max(A[1], B[1]) + r;
		if (u1 < 0 || v1 < 0 || u0 > info.W || v0 > info.H) return false;
		const i0 = Math.max(0, Math.floor(u0 / T.cx)), i1 = Math.min(W - 1, Math.floor(u1 / T.cx)), j0 = Math.max(0, Math.floor(v0 / T.cy)), j1 = Math.min(H - 1, Math.floor(v1 / T.cy));
		const du = B[0] - A[0], dv = B[1] - A[1], l2 = du * du + dv * dv, il2 = l2 > 1e-9 ? 1 / l2 : 0;
		let hit = false;
		for (let j = j0; j <= j1; j++) {
			const tv = (j + 0.5) * T.cy, row = j * W;
			for (let i = i0; i <= i1; i++) {
				const tu = (i + 0.5) * T.cx;
				let t = ((tu - A[0]) * du + (tv - A[1]) * dv) * il2;
				t = t < 0 ? 0 : t > 1 ? 1 : t;
				const ex = tu - (A[0] + du * t), ey = tv - (A[1] + dv * t), d2 = ex * ex + ey * ey;
				if (d2 >= r2) continue;
				const bottom = r - Math.sqrt(r2 - d2);                                                  // pill axis at height r above the plane
				if (bottom >= SNOW_H) continue;
				const val = Math.min(1, (SNOW_H - Math.max(0, bottom)) / SNOW_H), idx = row + i;
				if (val > dep[idx]) { dep[idx] = val; hit = true; }
			}
		}
		return hit;
	}

	function trailStep(T, info, ents, dt) {
		const dep = T.dep, W = T.W, H = T.H, inv = info.inv;
		let live = false;
		if (T.live) { const k = dt / FADE; for (let i = 0; i < dep.length; i++) { let d = dep[i]; if (d > 0) { d -= k; if (d > 0) { dep[i] = d; live = true; } else dep[i] = 0; } } }
		for (let n = 0; n < ents.length; n++) {
			const p = ents[n];
			if (p.cap) { if (stampCap(T, info, p)) live = true; continue; }
			const lx = inv[0] * p.x + inv[4] * p.y + inv[8] * p.z + inv[12], ly = inv[1] * p.x + inv[5] * p.y + inv[9] * p.z + inv[13], lz = inv[2] * p.x + inv[6] * p.y + inv[10] * p.z + inv[14];
			const ball = p.ball, rr = p.r, h = lz * info.sz;
			if (Math.abs(ball ? h - rr : h) > HEIGHT_TOL) continue;
			const u = (lx - info.min[0]) * info.sx, v = (ly - info.min[1]) * info.sy;
			if (u < -rr || v < -rr || u > info.W + rr || v > info.H + rr) continue;
			const ci = Math.floor(u / T.cx), cj = Math.floor(v / T.cy), rx = Math.ceil(rr / T.cx), ry = Math.ceil(rr / T.cy);
			const j0 = Math.max(0, cj - ry), j1 = Math.min(H - 1, cj + ry), i0 = Math.max(0, ci - rx), i1 = Math.min(W - 1, ci + rx);
			const rr2 = rr * rr, invR = 1 / rr;
			for (let j = j0; j <= j1; j++) {
				const ez = (j + 0.5) * T.cy - v, ez2 = ez * ez, row = j * W;
				for (let i = i0; i <= i1; i++) {
					const ex = (i + 0.5) * T.cx - u, d2 = ex * ex + ez2;
					if (d2 >= rr2) continue;
					const d = Math.sqrt(d2);
					let val;
					if (ball) val = ballDepth(d, rr, SNOW_H);
					else { const t = 1 - d * invR; val = t * t * (3 - 2 * t); }
					const idx = row + i;
					if (val > dep[idx]) { dep[idx] = val; live = true; }
				}
			}
		}
		if (live || T.live) {
			const b = T.bytes;
			let changed = false;
			for (let i = 0, j = 0; i < dep.length; i++, j += 4) {
				const nv = (dep[i] * 255 + 0.5) | 0;
				if (b[j] !== nv) { b[j] = nv; changed = true; }
			}
			if (changed) T.tex.needsUpdate = true;
		}
		T.live = live;
	}

	function measure(c, R) {
		const ci = inv4(c.matrixWorld.elements, scratchInv);
		if (!ci) return;
		let best = 0, any = false, all = 0;
		R.pels.length = 0;
		const attached = o => { for (let p = o; p && p !== c.parent; p = p.parent) if (p.userData && (p.userData.spkmodSkinAttachment || p.userData.spkmodSkinHandProp)) return true; return false; };
		c.traverse(o => {
			if (o.isBone && /pelvis/i.test(o.name || "")) R.pels.push(o);
			if (!o.isMesh || !o.geometry || attached(o)) return;
			const g = o.geometry; if (!g.boundingBox && g.computeBoundingBox) g.computeBoundingBox();
			const b = g.boundingBox; if (!b) return;
			const rel = mul4(ci, o.matrixWorld.elements, scratchMul);
			let m = 0;
			for (let i = 0; i < 8; i++) {
				const x = i & 1 ? b.max.x : b.min.x, y = i & 2 ? b.max.y : b.min.y, z = i & 4 ? b.max.z : b.min.z;
				const ax = Math.abs(rel[0] * x + rel[4] * y + rel[8] * z + rel[12]);
				const az = Math.abs(rel[2] * x + rel[6] * y + rel[10] * z + rel[14]);
				if (ax > m) m = ax;
				if (az > m) m = az;
			}
			if (m > all) all = m;
			if (/^mesh_(body|head|face)/i.test(o.name || "")) { if (m > best) best = m; any = true; }
		});
		R.base = any ? best : all;
	}
	function charRadius(c, now) {
		let R = radii.get(c);
		if (!R) radii.set(c, R = { base: 0, pels: [], at: -1e9 });
		const interval = R.base > 0 ? MEASURE_MS : MEASURE_RETRY_MS;
		if (now - R.at > interval) {
			R.at = now;
			const keep = R.base;
			try { measure(c, R); } catch (e) { R.base = keep; }
			if (!(R.base > 0)) R.base = keep;
		}
		if (!(R.base > 0)) return TRAIL_R;
		return Math.min(CHAR_R_MAX, Math.max(0.1, R.base * charScale(c)));
	}
	// container scale * pelvis scale (same factors as the trail radius)
	function charScale(c) {
		const R = radii.get(c);
		let pf = 1, dev = 0;
		if (R) for (let i = 0; i < R.pels.length; i++) { const b = R.pels[i], w = Math.max(b.scale.x, b.scale.z), d = Math.abs(w - 1); if (d > dev) { dev = d; pf = w; } }
		const e = c.matrixWorld.elements, sc = Math.max(Math.hypot(e[0], e[1], e[2]), Math.hypot(e[8], e[9], e[10]));
		return sc * pf;
	}

	// ---- pill imprint while PILL_CLIP plays ----
	function pillActive(c, pl, isLocal, now) {
		const M = mixerFor(c, pl, isLocal, now, false), m = M.m;
		if (!m || !m._actions) return false;
		const acts = m._actions;
		for (let i = 0; i < acts.length; i++) {
			const a = acts[i];
			try {
				if (a.getClip().name !== PILL_CLIP || !a.isRunning() || a.getEffectiveWeight() <= PILL_MIN_W) continue;
				// the clip must actually advance; a frozen action (mixer no longer updated) does not count
				if (M.act !== a || a.time !== M.t) { M.act = a; M.t = a.time; M.tAt = now; }
				if (now - M.tAt < PILL_STALL_MS) return true;
			} catch (e) {}
		}
		return false;
	}
	function pillBones(c, now) {
		let P = pillBoneCache.get(c);
		if (P && (!P.segs.length || isUnder(P.segs[0].a, c)) && now - P.at < MEASURE_MS) return P;
		const byKey = {};
		c.traverse(o => { if (o.isBone && o.name) { const k = o.name.replace(/[\s_]/g, "").toLowerCase().replace(/^bip\d+/, ""); if (!byKey[k]) byKey[k] = o; } });
		const get = k => (Array.isArray(k) ? k.map(x => byKey[x]).find(Boolean) : byKey[k]);
		const segs = [];
		const chain = (keys, body) => { const bs = keys.map(get); for (let i = 0; i + 1 < bs.length; i++) if (bs[i] && bs[i + 1]) segs.push({ a: bs[i], b: bs[i + 1], body: body }); };
		for (const ch of PILL_CHAINS) chain(ch, false);
		chain(PILL_BODY, true);
		pillBoneCache.set(c, P = { segs: segs, at: now });
		return P;
	}
	function pushPills(c, pl, isLocal, now) {
		if (!pillActive(c, pl, isLocal, now)) return false;
		const P = pillBones(c, now);
		if (!P.segs.length) return false;
		charRadius(c, now);                                                                           // keeps the pelvis list for charScale up to date
		const k = charScale(c), rl = LIMB_D * k / 2, rb = BODY_D * k / 2, h = BODY_LEN / 2;
		for (let i = 0; i < P.segs.length; i++) {
			const s = P.segs[i], a = s.a.matrixWorld.elements, b = s.b.matrixWorld.elements;
			if (s.body && BODY_LEN !== 1) {
				const cx = (a[12] + b[12]) / 2, cy = (a[13] + b[13]) / 2, cz = (a[14] + b[14]) / 2, dx = (b[12] - a[12]) * h, dy = (b[13] - a[13]) * h, dz = (b[14] - a[14]) * h;
				pushCap(cx - dx, cy - dy, cz - dz, cx + dx, cy + dy, cz + dz, rb);
			} else pushCap(a[12], a[13], a[14], b[12], b[13], b[14], s.body ? rb : rl);
		}
		return true;
	}

	function balls(now) {
		if (!S.balls || now - S.ballsAt > BALL_SCAN_MS) {
			if (!S.balls) S.balls = []; else S.balls.length = 0;
			S.ballsAt = now;
			gs().scene.traverse(o => { if (o.name && o.name.indexOf(BALL_NAME) >= 0 && o.geometry) S.balls.push(o); });
		}
		return S.balls;
	}

	function pushEnt(x, y, z, r, ball) {
		const idx = entOut.length;
		let item = entPool[idx];
		if (!item) entPool[idx] = item = { x: 0, y: 0, z: 0, r: 0, ball: false, cap: false, bx: 0, by: 0, bz: 0 };
		item.x = x; item.y = y; item.z = z; item.r = r; item.ball = ball; item.cap = false;
		entOut.push(item);
	}
	function pushCap(ax, ay, az, bx, by, bz, r) {
		pushEnt(ax, ay, az, r, false);
		const item = entOut[entOut.length - 1];
		item.cap = true; item.bx = bx; item.by = by; item.bz = bz;
	}

	function entities(now) {
		entOut.length = 0;
		const g = gs(), pc = g && g.playerContainer;
		if (!pc) return entOut;
		if (!vec) vec = new pc.position.constructor();
		const pp = pc.getWorldPosition(vec), px = pp.x, py = pp.y, pz = pp.z, info = S.info, inv = info.inv;
		const u = (inv[0] * px + inv[4] * py + inv[8] * pz + inv[12] - info.min[0]) * info.sx, v = (inv[1] * px + inv[5] * py + inv[9] * pz + inv[13] - info.min[1]) * info.sy;
		const du = Math.max(-u, 0, u - info.W), dv = Math.max(-v, 0, v - info.H);
		if (du * du + dv * dv > (RANGE + CHAR_R_MAX) * (RANGE + CHAR_R_MAX)) return entOut;
		const r2 = RANGE * RANGE;
		const lm = mounted(pc, g.myPlayerId, null, true, now);
		if (lm || !pushPills(pc, null, true, now)) pushEnt(px, py, pz, lm ? CART_DIAMETER / 2 : charRadius(pc, now), false);
		const reg = g.remotePlayers && g.remotePlayers.remotePlayers;
		if (reg instanceof Map) for (const [pid, pl] of reg) {
			const c = pl && pl.container; if (!c) continue;
			const p = c.position, dx = p.x - px, dz = p.z - pz;
			if (dx * dx + dz * dz > r2) continue;
			const rm = mounted(c, pid, pl, false, now);
			if (rm || !pushPills(c, pl, false, now)) pushEnt(p.x, p.y, p.z, rm ? CART_DIAMETER / 2 : charRadius(c, now), false);
		}
		const bList = balls(now);
		for (let i = 0; i < bList.length; i++) {
			const o = bList[i];
			if (rootOf(o) !== g.scene) continue;
			const e = o.matrixWorld.elements, dx = e[12] - px, dz = e[14] - pz;
			if (dx * dx + dz * dz > r2) continue;
			const geo = o.geometry, sc = Math.max(Math.hypot(e[0], e[1], e[2]), Math.hypot(e[4], e[5], e[6]), Math.hypot(e[8], e[9], e[10]));
			let R0 = geo.parameters && geo.parameters.radius;
			if (!R0) { if (!geo.boundingSphere) geo.computeBoundingSphere(); R0 = geo.boundingSphere ? geo.boundingSphere.radius : 0; }
			const R = R0 * sc;
			if (R > 0) pushEnt(e[12], e[13], e[14], R, true);
		}
		return entOut;
	}

	async function dtClass(scene) {
		if (DTClass) return DTClass;
		scene.traverse(o => {
			if (!o.isMesh || DTClass) return;
			for (const m of Array.isArray(o.material) ? o.material : [o.material]) {
				if (!m) continue;
				for (const t of [m.map, m.gradientMap, m.emissiveMap, m.alphaMap]) if (t && t.isDataTexture && !DTClass) DTClass = t.constructor;
			}
		});
		if (!DTClass && typeof spkmodGetDataTextureClass === "function") { try { DTClass = await spkmodGetDataTextureClass(); } catch (_) {} }
		if (!DTClass) {
			const re = /\bisDataTexture\s*=\s*(!0|true)/, seen = new Set();
			for (let i = 0; i < 30 && !DTClass; i++) {
				const urls = performance.getEntriesByType("resource").map(r => r.name).filter(u => /\.m?js(\?|$)/.test(u) && !seen.has(u)).sort((x, y) => (/three/.test(y) ? 1 : 0) - (/three/.test(x) ? 1 : 0));
				for (const url of urls) {
					seen.add(url);
					let mod; try { mod = await import(url); } catch (e) { continue; }
					for (const fn of Object.values(mod)) {
						if (typeof fn !== "function") continue;
						let src; try { src = Function.prototype.toString.call(fn); } catch (_) { continue; }
						if (re.test(src)) { DTClass = fn; break; }
					}
					if (DTClass) break;
				}
				if (i > 3 && !urls.length) break;
				if (!DTClass) await new Promise(r => setTimeout(r, 100));
			}
		}
		return DTClass;
	}

	function snowTeardown() {
		const s = S; S = null;
		if (!s) return;
		if (s.mesh.parent) s.mesh.parent.remove(s.mesh);
		s.geo.dispose(); s.mat.dispose(); s.trail.tex.dispose();
		if (s.orig) s.orig.visible = s.hid;
	}
	async function snowBuild() {
		const g = gs(), scene = g && g.scene;
		if (!scene || building || S || !inZone()) return;
		building = true;
		try {
			const orig = sharedPlane(scene, false).plane;
			if (!orig) { if (!warned) { warned = true; console.log("[snowplane] waiting for the rectangle at " + PLANE.x + " / " + PLANE.z); } return; }
			const info = planeInfo(orig);
			if (!info) return;
			const DT = await dtClass(scene);
			if (!DT) { if (!warned) { warned = true; console.warn("[snowplane] no DataTexture class found"); } return; }
			if (!snowEnabled || S) return;
			const srcMat = Array.isArray(orig.material) ? orig.material[0] : orig.material;
			if (!srcMat || srcMat.isShaderMaterial || typeof srcMat.clone !== "function") { if (!warned) { warned = true; console.warn("[snowplane] the material of the plane cannot be copied"); } return; }
			const trail = trailCreate(DT, info), gr = grid(info), geo = orig.geometry.clone();
			geo.setIndex(null); geo.clearGroups(); geo.morphAttributes = {};
			for (const n of Object.keys(geo.attributes)) geo.deleteAttribute(n);
			const AttrClass = orig.geometry.attributes.position.constructor;
			geo.setAttribute("position", new AttrClass(gr.pos, 3));
			geo.setAttribute("uv", new AttrClass(gr.uv, 2));
			geo.setIndex(gr.idx);
			geo.computeBoundingBox();
			geo.computeBoundingSphere();
			const zPad = (SNOW_H + BIAS) / info.sz;
			if (geo.boundingBox) { geo.boundingBox.min.z -= zPad; geo.boundingBox.max.z += zPad; }
			if (geo.boundingSphere) geo.boundingSphere.radius += zPad;
			const U = { uTrailMap: { value: trail.tex }, uTrailSize: { value: [trail.W, trail.H] }, uMin: { value: info.min }, uMax: { value: info.max }, uScale: { value: [info.sx, info.sy] },
				uZ: { value: info.sign / info.sz }, uTrailColor: { value: rgb(TRAIL_COLOR, srcMat.color ? srcMat.color.constructor : null) } };
			const mat = srcMat.clone();
			mat.side = 2;
			mat.polygonOffset = true; mat.polygonOffsetFactor = -1; mat.polygonOffsetUnits = -1;
			mat.userData = mat.userData || {};
			mat.userData.outlineParameters = { visible: false };
			mat.customProgramCacheKey = () => "spkmod-snowplane-v2-" + mat.type;
			mat.onBeforeCompile = sh => {
				Object.assign(sh.uniforms, U);
				sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\n" + VS_DECL).replace("#include <beginnormal_vertex>", VS_NORMAL).replace("#include <begin_vertex>", VS_BODY);
				sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\n" + FS_DECL).replace("#include <color_fragment>", FS_BODY);
			};
			const mesh = new orig.constructor(geo, mat);
			mesh.name = "spkmod_snowplane";
			mesh.matrixAutoUpdate = false;
			mesh.matrix.copy(orig.matrixWorld); mesh.matrixWorld.copy(mesh.matrix);
			mesh.frustumCulled = true;
			Object.defineProperty(mesh, "castShadow", { get: () => false, set: () => {} });
			Object.defineProperty(mesh, "receiveShadow", { get: () => false, set: () => {} });
			mesh.onBeforeRender = () => {
				const s = S; if (!s || s.mesh !== mesh) return;
				const now = performance.now();
				if (now - trail.last < STEP_MS) return;
				const dt = Math.min(30, (now - trail.last) / 1000);
				trail.last = now;
				try { trailStep(trail, info, entities(now), dt); } catch (e) { if (!trail.err) { trail.err = true; console.error("[snowplane]", e); } }
			};
			scene.add(mesh);
			S = { mesh: mesh, orig: orig, info: info, trail: trail, geo: geo, mat: mat, hid: orig.visible, balls: null, ballsAt: -1e9 };
			orig.visible = false;
			warned = false;
			console.log("[snowplane] on: " + info.W.toFixed(1) + " x " + info.H.toFixed(1) + " units, " + gr.nx + " x " + gr.ny + " cells, trail map " + trail.W + " x " + trail.H);
		} catch (e) { console.error("[snowplane]", e); }
		finally { building = false; }
	}
	function snowTick(scene) {
		if (!snowEnabled) return;
		if (!S) { if (scene && inZone()) snowBuild(); return; }
		if (!scene || rootOf(S.orig) !== scene || !inZone()) { S.orig = null; snowTeardown(); }
	}

	function applySnowEnabled(on, persist, silentToast) {
		snowEnabled = on === undefined ? !snowEnabled : !!on;
		if (snowEnabled) snowBuild(); else { snowTeardown(); warned = false; }
		persistToggle(SNOW_TOGGLE, snowEnabled, persist, silentToast);
		return snowEnabled;
	}

	// =====================================================================================
	// winter lights (orbs along the path around the snow rectangle)
	// =====================================================================================
	const ORB_PATH_W = 27, ORB_BASE_Y = 3.0, ORB_AMP = 0.7, ORB_WAVELENGTH = 10, ORB_GAP = 1.5, ORB_SIZE = 0.3, ORB_FALLOFF = 4, ORB_CORE = 0.2;
	const ORB_COLORS = [[1, 0, 0], [0, 0.25, 1], [0, 1, 0], [1, 1, 0]];
	const ORB_SEG = 20, ORB_RINGS = [0.07, 0.15, 0.24, 0.34, 0.46, 0.6, 0.76, 1];
	const LIGHT_R = 1, LIGHT_I = 0.05, LIGHT_FALLOFF = 2, LIGHT_CELL = 0.25, LIGHT_Z = 0.02;   // baked ground glow: radius, intensity, falloff, grid cell, height above the plane
	const ORBS_TOGGLE = { flag: "spkmodOrbsEnabled", storage: "spkmod-orbs-enabled", panel: "orbsToggleInput", toast: "orbs", label: "✨ Winter Lights" };
	let orbs = null, orbsOn = startState(ORBS_TOGGLE.flag, ORBS_TOGGLE.storage);

	function orbLayout(plane) {
		plane.updateWorldMatrix(true, false);
		const g = plane.geometry; if (!g.boundingBox) g.computeBoundingBox();
		const bb = g.boundingBox, e = plane.matrixWorld.elements;
		const sx = Math.hypot(e[0], e[1], e[2]), sy = Math.hypot(e[4], e[5], e[6]), sz = Math.hypot(e[8], e[9], e[10]) || 1, zs = (e[9] >= 0 ? 1 : -1) / sz;
		const W = ORB_PATH_W, H = (bb.max.y - bb.min.y) * sy, PER = 2 * (W + H), N = Math.max(1, Math.round(PER / ORB_GAP));
		const L = { e: e, sx: sx, sy: sy, zs: zs, x0: bb.min.x, x1: bb.min.x + W / sx, y0: bb.min.y, y1: bb.max.y, pts: [] };
		for (let i = 0; i < N; i++) {
			const d = i * PER / N;
			let s = d, lx, ly;
			if (s < W) { lx = L.x0 + s / sx; ly = L.y0; }
			else if ((s -= W) < H) { lx = L.x1; ly = L.y0 + s / sy; }
			else if ((s -= H) < W) { lx = L.x1 - s / sx; ly = L.y1; }
			else { s -= W; lx = L.x0; ly = L.y1 - s / sy; }
			L.pts.push({ lx: lx, ly: ly, lz: zs * (ORB_BASE_Y + ORB_AMP * Math.sin(d / ORB_WAVELENGTH * Math.PI * 2)) });
		}
		return L;
	}
	function orbMakeGeo(BG, Attr, pos, cl, idx) {
		const g = new BG();
		g.setAttribute("position", new Attr(pos instanceof Float32Array ? pos : new Float32Array(pos), 3));
		g.setAttribute("color", new Attr(cl instanceof Float32Array ? cl : new Float32Array(cl), 3));
		g.setIndex(idx);
		return g;
	}
	function orbGeo(BG, Attr, col) {
		const pos = [0, 0, 0], cl = [1, 1, 1], idx = [];
		for (const u of ORB_RINGS) {
			const I = Math.pow(1 - u, ORB_FALLOFF), wh = Math.pow(Math.max(0, 1 - u / ORB_CORE), 2), r = u * ORB_SIZE;
			const c = col.map(v => (v * (1 - wh) + wh) * I);
			for (let k = 0; k < ORB_SEG; k++) { const a = k / ORB_SEG * Math.PI * 2; pos.push(Math.cos(a) * r, Math.sin(a) * r, 0); cl.push(c[0], c[1], c[2]); }
		}
		for (let k = 0; k < ORB_SEG; k++) idx.push(0, 1 + k, 1 + (k + 1) % ORB_SEG);
		for (let r = 0; r < ORB_RINGS.length - 1; r++) for (let k = 0; k < ORB_SEG; k++) {
			const a = 1 + r * ORB_SEG + k, b = 1 + r * ORB_SEG + (k + 1) % ORB_SEG;
			idx.push(a, a + ORB_SEG, b, b, a + ORB_SEG, b + ORB_SEG);
		}
		return orbMakeGeo(BG, Attr, pos, cl, idx);
	}
	// baked ground glow below the orbs (plane-local grid, additive vertex colors)
	// each light only touches the grid vertices inside its radius; only lit cells get triangles
	function glowGeo(BG, Attr, L) {
		const rx = LIGHT_R / L.sx, ry = LIGHT_R / L.sy;
		const gx0 = L.x0 - rx, gx1 = L.x1 + rx, gy0 = L.y0 - ry, gy1 = L.y1 + ry;
		const nx = Math.max(2, Math.round((gx1 - gx0) * L.sx / LIGHT_CELL)), ny = Math.max(2, Math.round((gy1 - gy0) * L.sy / LIGHT_CELL));
		const vx = nx + 1, nv = vx * (ny + 1), dx = (gx1 - gx0) / nx, dy = (gy1 - gy0) / ny, R2 = LIGHT_R * LIGHT_R;
		const col = new Float32Array(nv * 3);
		for (let k = 0; k < L.pts.length; k++) {
			const p = L.pts[k], c = ORB_COLORS[k % ORB_COLORS.length];
			const i0 = Math.max(0, Math.floor((p.lx - rx - gx0) / dx)), i1 = Math.min(nx, Math.ceil((p.lx + rx - gx0) / dx));
			const j0 = Math.max(0, Math.floor((p.ly - ry - gy0) / dy)), j1 = Math.min(ny, Math.ceil((p.ly + ry - gy0) / dy));
			for (let j = j0; j <= j1; j++) {
				const dv = (gy0 + j * dy - p.ly) * L.sy, dv2 = dv * dv;
				for (let i = i0; i <= i1; i++) {
					const du = (gx0 + i * dx - p.lx) * L.sx, d2 = du * du + dv2;
					if (d2 >= R2) continue;
					const I = Math.pow(1 - Math.sqrt(d2) / LIGHT_R, LIGHT_FALLOFF) * LIGHT_I, n = (j * vx + i) * 3;
					col[n] += c[0] * I; col[n + 1] += c[1] * I; col[n + 2] += c[2] * I;
				}
			}
		}
		const pos = new Float32Array(nv * 3), lz = L.zs * LIGHT_Z, lit = new Uint8Array(nv);
		for (let j = 0, v = 0; j <= ny; j++) for (let i = 0; i <= nx; i++, v++) {
			const n = v * 3;
			pos[n] = gx0 + i * dx; pos[n + 1] = gy0 + j * dy; pos[n + 2] = lz;
			col[n] = Math.min(1, col[n]); col[n + 1] = Math.min(1, col[n + 1]); col[n + 2] = Math.min(1, col[n + 2]);
			lit[v] = col[n] + col[n + 1] + col[n + 2] > 0 ? 1 : 0;
		}
		const idx = [];
		for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
			const a = j * vx + i, c = a + vx;
			if (lit[a] | lit[a + 1] | lit[c] | lit[c + 1]) idx.push(a, a + 1, c, a + 1, c + 1, c);
		}
		return orbMakeGeo(BG, Attr, pos, col, idx);
	}
	function orbsBuild() {
		const g = gs(), scene = g && g.scene;
		if (!orbsOn || !scene || orbs || !inZone()) return;
		const C = sharedPlane(scene, true);
		if (!C.Basic || !C.plane) return;
		const Mesh = C.plane.constructor;
		const BG = Object.getPrototypeOf(C.plane.geometry.constructor.prototype).constructor;
		const Attr = C.plane.geometry.attributes.position.constructor;
		const L = orbLayout(C.plane), e = L.e;
		const geos = ORB_COLORS.map(col => orbGeo(BG, Attr, col));
		const mat = new C.Basic({ vertexColors: true, transparent: true, blending: 2, depthWrite: false, side: 2 });
		const gmat = new C.Basic({ vertexColors: true, transparent: true, blending: 2, depthWrite: false, side: 2, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
		mat.userData.outlineParameters = { visible: false };
		gmat.userData.outlineParameters = { visible: false };
		orbs = { plane: C.plane, meshes: [], ground: null, geos: geos, mats: [mat, gmat], frame: -1, cam: null };
		// billboard: all orbs face the camera; the camera quaternion is read once per render (first orb drawn)
		const face = (r, sc, cam) => {
			const O = orbs; if (!O) return;
			const fr = r.info && r.info.render ? r.info.render.frame : -2;
			if (fr === O.frame && O.cam === cam) return;
			O.frame = fr; O.cam = cam;
			for (const m of O.meshes) { m.quaternion.copy(cam.quaternion); m.updateMatrix(); m.matrixWorld.copy(m.matrix); }
		};
		for (let i = 0; i < L.pts.length; i++) {
			const p = L.pts[i], m = new Mesh(geos[i % ORB_COLORS.length], mat);
			m.name = "spkmod_orb";
			m.frustumCulled = false; m.matrixAutoUpdate = false;
			m.position.set(e[0] * p.lx + e[4] * p.ly + e[8] * p.lz + e[12], e[1] * p.lx + e[5] * p.ly + e[9] * p.lz + e[13], e[2] * p.lx + e[6] * p.ly + e[10] * p.lz + e[14]);
			m.onBeforeRender = face;
			scene.add(m);
			orbs.meshes.push(m);
		}
		const ggeo = glowGeo(BG, Attr, L), ground = new Mesh(ggeo, gmat);
		ground.name = "spkmod_orbglow";
		ground.frustumCulled = false; ground.matrixAutoUpdate = false;
		ground.matrix.copy(C.plane.matrixWorld); ground.matrixWorld.copy(ground.matrix);
		scene.add(ground);
		orbs.ground = ground;
		geos.push(ggeo);
	}
	function orbsRemove() {
		if (!orbs) return;
		for (const m of orbs.meshes) if (m.parent) m.parent.remove(m);
		if (orbs.ground && orbs.ground.parent) orbs.ground.parent.remove(orbs.ground);
		for (const g of orbs.geos) g.dispose();
		for (const m of orbs.mats) m.dispose();
		orbs = null;
	}
	function applyOrbsEnabled(on, persist, silentToast) {
		orbsOn = on === undefined ? !orbsOn : !!on;
		if (orbsOn) orbsBuild(); else orbsRemove();
		persistToggle(ORBS_TOGGLE, orbsOn, persist, silentToast);
		return orbsOn;
	}
	function orbsTick(scene) {
		if (!orbsOn) return;
		if (!orbs) { orbsBuild(); return; }
		if (!scene || !inZone() || orbs.meshes[0].parent !== scene || rootOf(orbs.plane) !== scene) orbsRemove();
	}

	// =====================================================================================
	// snow-angel emote (extra slot in the T radial; zone 1 only, not in a vehicle)
	// =====================================================================================
	const EMOTE_LABEL = "Snow Angel";      // label in the T radial (translatable via tCustom("snowEmoteLabel", ...))
	const emoteLabel = () => (typeof tCustom === "function" ? tCustom("snowEmoteLabel", EMOTE_LABEL) : EMOTE_LABEL);
	const EMOTE_LOOP = true;               // true = repeat until the test button is pressed again
	const STOP_ON_MOVE = true;             // stop the loop as soon as the player moves
	const MOVE_EPS = 0.05;                 // movement threshold (world units) for STOP_ON_MOVE
	const EMOTE_FADE = 0.2;                // cross fade in seconds
	const VR = 200;                        // virtual cursor radius (movement units) while the pointer is locked
	const IDLE_POLL = 250;                 // ms between cheap "is the radial open?" checks while it is closed
	const LOOP_CHECK_MS = 100;             // movement / model / zone / vehicle checks while the loop runs
	const DEBUG = false;
	const WEDGE = "sr-emote-radial__wedge", LBL = "sr-emote-radial__label", HL = WEDGE + "--highlighted";
	const EMOTE_TOGGLE = { flag: "spkmodEmoteEnabled", storage: "spkmod-emote-enabled", panel: "emoteToggleInput", toast: "snowEmote", label: "☃️ Snow Emote" };

	let emoteOn = false, allowed = false, modded = false, tHeld = false, raf = 0, poll = 0, mo = null, moTarget = null;
	let L = null, idx = -1, wasOpen = false, vx = 0, vy = 0, mx = 0, my = 0;
	const log = (...a) => { if (DEBUG) console.log("[emote-test]", ...a); };

	let wrapCache = null, ringCache = null;
	const wrapEl = () => (wrapCache && wrapCache.isConnected ? wrapCache : (wrapCache = document.querySelector(".sr-emote-radial")));
	const ringEl = () => (ringCache && ringCache.isConnected ? ringCache : (ringCache = document.querySelector(".sr-emote-radial__ring")));
	const isOpen = () => { const w = wrapEl(); return !!w && getComputedStyle(w).display !== "none"; };
	const f2 = v => v.toFixed(2);
	const norm = a => { a %= Math.PI * 2; return a < 0 ? a + Math.PI * 2 : a; };

	// emote allowed: player in the zone and not in a vehicle
	function emoteAllowed() {
		const g = gs(), pc = g && g.playerContainer;
		return !!pc && inZone() && !mounted(pc, g.myPlayerId, null, true, performance.now());
	}

	function parse(cp) {
		const m = /polygon\((.*)\)/.exec(cp || "");
		if (!m) return null;
		const pts = m[1].split(",").map(s => s.trim().split(/\s+/).map(parseFloat));
		let ro = 0, ri = 1e9, sx = 0, sy = 0;
		for (const [x, y] of pts) { const r = Math.hypot(x - 50, y - 50); ro = Math.max(ro, r); ri = Math.min(ri, r); }
		for (const [x, y] of pts) { const r = Math.hypot(x - 50, y - 50); if (r > (ro + ri) / 2) { sx += (x - 50) / r; sy += (y - 50) / r; } }
		return { c: Math.atan2(sy, sx), ro: ro, ri: ri };
	}
	function poly(a0, a1, ro, ri) {
		const n = 10, p = [];
		for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; p.push(f2(50 + ro * Math.cos(a)) + "% " + f2(50 + ro * Math.sin(a)) + "%"); }
		for (let i = n; i >= 0; i--) { const a = a0 + (a1 - a0) * i / n; p.push(f2(50 + ri * Math.cos(a)) + "% " + f2(50 + ri * Math.sin(a)) + "%"); }
		return "polygon(" + p.join(", ") + ")";
	}
	// remember the game's value once, then overwrite it (again whenever the game resets it)
	function setKeep(el, prop, val) {
		const P = prop[0].toUpperCase() + prop.slice(1), key = "spkmodOrig" + P, nk = "spkmodNew" + P;
		if (!(key in el.dataset) || el.style[prop] !== el.dataset[nk]) el.dataset[key] = el.style[prop];
		el.style[prop] = val;
		el.dataset[nk] = el.style[prop];
	}

	// game wedges (placeholder included) + 1 test wedge, equal angles; the test wedge goes right after the placeholder
	function buildRadial(ring) {
		const wedges = [...ring.querySelectorAll("." + WEDGE)].filter(w => !w.dataset.spkmod);
		if (!wedges.length) return null;
		const info = wedges.map(w => {
			const cp = w.style.clipPath !== w.dataset.spkmodNewClipPath ? w.style.clipPath : w.dataset.spkmodOrigClipPath;
			const lb = w.nextElementSibling && w.nextElementSibling.classList.contains(LBL) ? w.nextElementSibling : null;
			return { w: w, lb: lb, p: parse(cp) };
		});
		if (info.some(i => !i.p)) return null;
		info.sort((a, b) => a.p.c - b.p.c);
		let at = info.findIndex(i => i.w.classList.contains(WEDGE + "--reserved"));
		if (at < 0) at = info.length - 1;
		const order = info.slice(0, at + 1).concat([null], info.slice(at + 1));
		const n = info.length, N = n + 1, step = Math.PI * 2 / N, ro = info[0].p.ro, ri = info[0].p.ri;
		let start = info[0].p.c - Math.PI / n;
		let shift = 0; order.forEach((o, k) => { if (o) shift += Math.atan2(Math.sin(o.p.c - (start + (k + 0.5) * step)), Math.cos(o.p.c - (start + (k + 0.5) * step))); });
		start += shift / n;

		const box = wedges[0].parentElement;
		let test = box.querySelector("." + WEDGE + '[data-spkmod="emote-test"]'), tl = box.querySelector('[data-spkmod="emote-test-label"]');
		if (!test) {
			const src = info.find(i => !i.w.classList.contains(WEDGE + "--reserved")) || info[0];
			test = src.w.cloneNode(false);
			for (const k of Object.keys(test.dataset)) delete test.dataset[k];
			test.dataset.spkmod = "emote-test";
			test.classList.remove(HL);
			test.setAttribute("aria-disabled", "false");
			test.addEventListener("click", play);
			tl = (src.lb || document.createElement("span")).cloneNode(false);
			for (const k of Object.keys(tl.dataset)) delete tl.dataset[k];
			tl.className = LBL;
			tl.dataset.spkmod = "emote-test-label";
			tl.textContent = emoteLabel();
			box.appendChild(test); box.appendChild(tl);
		}
		const labR = info.filter(i => i.lb).map(i => { const l = parseFloat(i.lb.dataset.spkmodOrigLeft || i.lb.style.left), t = parseFloat(i.lb.dataset.spkmodOrigTop || i.lb.style.top); return Math.hypot(l - 50, t - 50); });
		const lr = labR.length ? labR.reduce((a, b) => a + b) / labR.length : (ro + ri) / 2;

		const slots = [];
		order.forEach((o, k) => {
			const a0 = start + k * step, a1 = a0 + step, c = a0 + step / 2;
			const w = o ? o.w : test, lb = o ? o.lb : tl;
			if (o) setKeep(w, "clipPath", poly(a0, a1, ro, ri)); else w.style.clipPath = poly(a0, a1, ro, ri);
			if (lb) { const left = f2(50 + lr * Math.cos(c)) + "%", top = f2(50 + lr * Math.sin(c)) + "%"; if (o) { setKeep(lb, "left", left); setKeep(lb, "top", top); } else { lb.style.left = left; lb.style.top = top; } }
			slots.push({ w: w, test: !o, orig: o ? o.p.c : null, name: o ? (o.lb ? o.lb.textContent : "?") : tl.textContent });
		});
		return { ring: ring, slots: slots, step: step, start: start, dead: ri / 50 };
	}

	function restoreRadial() {
		for (const el of document.querySelectorAll("[data-spkmod-orig-clip-path], [data-spkmod-orig-left], [data-spkmod-orig-top]")) {
			for (const p of ["clipPath", "left", "top"]) {
				const P = p[0].toUpperCase() + p.slice(1), k = "spkmodOrig" + P;
				if (k in el.dataset) { el.style[p] = el.dataset[k]; delete el.dataset[k]; delete el.dataset["spkmodNew" + P]; }
			}
		}
		for (const el of document.querySelectorAll('[data-spkmod="emote-test"], [data-spkmod="emote-test-label"]')) el.remove();
		L = null; idx = -1; modded = false;
	}

	function pick() {
		const rc = L.ring.getBoundingClientRect(), R = rc.width / 2, lock = !!document.pointerLockElement;
		const dx = lock ? vx / VR * R : mx - (rc.left + R), dy = lock ? vy / VR * R : my - (rc.top + R);
		if (Math.hypot(dx, dy) < L.dead * R) return -1;
		return Math.min(L.slots.length - 1, Math.floor(norm(Math.atan2(dy, dx) - L.start) / L.step));
	}
	function applyHL() {
		if (L) L.slots.forEach((s, k) => s.w.classList.toggle(HL, k === idx));
	}
	// the game may toggle the highlight class itself: watch only the ring while the radial is open
	function watchRing(ring) {
		if (moTarget === ring) return;
		if (mo) mo.disconnect();
		moTarget = ring;
		if (!ring) return;
		mo = mo || new MutationObserver(() => { if (L) applyHL(); });
		mo.observe(ring, { subtree: true, attributes: true, attributeFilter: ["class"] });
	}
	function unwatchRing() {
		if (mo) mo.disconnect();
		moTarget = null;
	}

	// per-frame work only while the radial is open; a cheap poll / the T key wakes it up
	function startFrames() {
		if (!raf && emoteOn) raf = requestAnimationFrame(frame);
	}
	function frame() {
		raf = 0;
		const open = isOpen();
		if (open && !wasOpen) { allowed = emoteAllowed(); log("open, allowed = " + allowed); }
		if (open && !allowed) {                 // outside the zone or in a vehicle: leave the game's radial untouched
			if (modded) { restoreRadial(); unwatchRing(); }
			wasOpen = true; idx = -1;
			raf = requestAnimationFrame(frame);
			return;
		}
		if (open && (!wasOpen || !L || !L.slots.every(s => s.w.isConnected))) {
			if (!wasOpen) vx = vy = 0;
			const ring = ringEl();
			L = ring ? buildRadial(ring) : null;
			if (L) modded = true; else log("build failed");
			watchRing(L ? L.ring : null);
		}
		wasOpen = open;
		if (!open || !L) {
			idx = -1;
			if (!open && !tHeld) { unwatchRing(); return; }   // closed: stop the frame loop until the next wake-up
			raf = requestAnimationFrame(frame);
			return;
		}
		const k = pick();
		if (k !== idx) { idx = k; log("hover " + (k < 0 ? "-" : L.slots[k].name)); }
		applyHL();
		raf = requestAnimationFrame(frame);
	}

	function onMove(e) {
		mx = e.clientX; my = e.clientY;
		vx += e.movementX || 0; vy += e.movementY || 0;
		const len = Math.hypot(vx, vy); if (len > VR) { vx *= VR / len; vy *= VR / len; }
	}
	function fire(target, init) {
		const base = { bubbles: true, cancelable: true, composed: true, pointerId: 1, pointerType: "mouse", isPrimary: true };
		target.dispatchEvent(new PointerEvent("pointermove", Object.assign({}, base, init)));
		target.dispatchEvent(new MouseEvent("mousemove", Object.assign({}, base, init)));
	}
	function steer(a) {
		const rc = L.ring.getBoundingClientRect(), R = rc.width / 2, cx = rc.left + R, cy = rc.top + R;
		if (document.pointerLockElement) {
			fire(document.pointerLockElement, { clientX: mx, clientY: my, movementX: a == null ? -vx : Math.cos(a) * 10000, movementY: a == null ? -vy : Math.sin(a) * 10000 });
		} else {
			const x = a == null ? cx : cx + Math.cos(a) * R * 0.75, y = a == null ? cy : cy + Math.sin(a) * R * 0.75;
			fire(document.elementFromPoint(x, y) || document.body, { clientX: x, clientY: y, movementX: x - mx, movementY: y - my });
		}
	}
	function onKeyDown(e) {
		if (e.code === "KeyT") { tHeld = true; startFrames(); }
	}
	function onKeyUp(e) {
		if (e.code !== "KeyT") return;
		tHeld = false;
		if (!L || !isOpen()) return;
		const s = idx >= 0 ? L.slots[idx] : null;
		log("release on " + (s ? s.name : "-"));
		if (s && s.test) { steer(null); setTimeout(play, 50); }
		else steer(s ? s.orig : null);
	}

	// build the embedded clip once per mixer, using the game's own AnimationClip class (no THREE version mismatch)
	let myAct = null;
	function customAction(mixer) {
		if (myAct && myAct.getMixer() === mixer) return myAct;
		const any = mixer._actions && mixer._actions[0];
		const Clip = (any && any.getClip().constructor) || (window.THREE && window.THREE.AnimationClip);
		if (!Clip || typeof Clip.parse !== "function") { console.warn("[emote-test] no AnimationClip class found"); return null; }
		const clip = Clip.parse(ANIM);
		clip.name = PILL_CLIP;
		myAct = mixer.clipAction(clip);
		log("custom clip ready: " + clip.tracks.length + " tracks, " + clip.duration + " s");
		return myAct;
	}

	let looping = null;                    // { act, prev, timer } while the loop runs
	function stopLoop() {
		if (!looping) return;
		const { act, prev, timer } = looping;
		looping = null;
		clearInterval(timer);
		log("stop loop");
		act.fadeOut(EMOTE_FADE);
		for (const a of prev) { a.stopFading(); a.enabled = true; a.fadeIn(EMOTE_FADE).play(); }
	}
	// one timer while looping: player moved / model replaced (re-scale) / left the zone / entered a vehicle
	function watchLoop(pc) {
		const x0 = pc.position.x, z0 = pc.position.z;
		return setInterval(() => {
			const lp = looping; if (!lp) return;
			let root = null; try { root = lp.act.getMixer().getRoot(); } catch (e) {}
			if (!isUnder(root, pc)) { log("player model replaced"); lp.act.stop(); stopLoop(); myAct = null; return; }
			if ((STOP_ON_MOVE && Math.hypot(pc.position.x - x0, pc.position.z - z0) > MOVE_EPS) || !emoteAllowed()) stopLoop();
		}, LOOP_CHECK_MS);
	}

	function play() {
		if (looping) { stopLoop(); return; }  // second press stops the loop
		if (!emoteAllowed()) { log("not allowed (zone / vehicle)"); return; }
		const g = gs(), pc = g.playerContainer;
		const mixer = mixerFor(pc, null, true, performance.now(), true).m;
		if (!mixer) { console.warn("[emote-test] no player mixer"); return; }
		const act = customAction(mixer);
		if (!act) return;
		const prev = mixer._actions.filter(a => a !== act && a.isRunning() && a.getEffectiveWeight() > 0);
		log("play '" + act.getClip().name + "'" + (EMOTE_LOOP ? " (loop)" : ""));
		for (const a of prev) a.fadeOut(EMOTE_FADE);
		act.reset();
		if (EMOTE_LOOP) {
			act.setLoop(2201, Infinity);       // THREE.LoopRepeat
			act.clampWhenFinished = false;
			act.fadeIn(EMOTE_FADE).play();
			looping = { act: act, prev: prev, timer: 0 };
			looping.timer = watchLoop(pc);
			return;
		}
		act.setLoop(2200, 1);                  // THREE.LoopOnce
		act.clampWhenFinished = true;
		act.fadeIn(EMOTE_FADE).play();
		const done = e => {
			if (e.action !== act) return;
			mixer.removeEventListener("finished", done);
			act.fadeOut(EMOTE_FADE);
			for (const a of prev) { a.stopFading(); a.enabled = true; a.fadeIn(EMOTE_FADE).play(); }
		};
		mixer.addEventListener("finished", done);
	}

	function setEmote(v) {
		if (v === undefined) v = !emoteOn;
		v = !!v;
		if (v === emoteOn) return emoteOn;
		emoteOn = v;
		if (emoteOn) {
			window.addEventListener("pointermove", onMove, true);
			window.addEventListener("keydown", onKeyDown, true);
			window.addEventListener("keyup", onKeyUp, true);
			poll = setInterval(() => { if (!raf && isOpen()) startFrames(); }, IDLE_POLL);
			startFrames();
		} else {
			stopLoop();
			cancelAnimationFrame(raf); raf = 0;
			clearInterval(poll); poll = 0;
			unwatchRing(); mo = null;
			window.removeEventListener("pointermove", onMove, true);
			window.removeEventListener("keydown", onKeyDown, true);
			window.removeEventListener("keyup", onKeyUp, true);
			restoreRadial();
			wasOpen = false; tHeld = false;
		}
		return emoteOn;
	}
	function applyEmoteEnabled(on, persist, silentToast) {
		setEmote(on);
		persistToggle(EMOTE_TOGGLE, emoteOn, persist, silentToast);
		return emoteOn;
	}

	// custom animation (THREE.AnimationClip.toJSON format): snowang1el.fbx, corrected to the original Bip001 bone axes
	// (Spine / feet were re-oriented by Blender's "Automatic Bone Orientation"); root and scale tracks removed
	const ANIM = {"name":"spkmod_test","duration":3.0,"tracks":[{"name":"Bip001_L_Hand.position","times":[0,3.0],"values":[6.76223,-0.0,0.0,6.76223,-0.0,0.0],"type":"vector"},{"name":"Bip001_L_Hand.quaternion","times":[0.0,0.0333,0.0667,0.1,0.1333,0.1667,0.2,0.2333,0.2667,0.3,0.3333,0.3667,0.4,0.4333,0.4667,0.5,0.5333,0.5667,0.6,0.6333,0.6667,0.7,0.7333,0.7667,0.8,0.8333,0.8667,0.9,0.9333,0.9667,1.0,1.0333,1.0667,1.1,1.1333,1.1667,1.2,1.2333,1.2667,1.3,1.3333,1.3667,1.4,1.4333,1.4667,1.5,1.5333,1.5667,1.6,1.6333,1.6667,1.7,1.7333,1.7667,1.8,1.8333,1.8667,1.9,1.9333,1.9667,2.0,2.0333,2.0667,2.1,2.1333,2.1667,2.2,2.2333,2.2667,2.3,2.3333,2.3667,2.4,2.4333,2.4667,2.5,2.5333,2.5667,2.6,2.6333,2.6667,2.7,2.7333,2.7667,2.8,2.8333,2.8667,2.9,2.9333,2.9667,3.0],"values":[-0.797,0.0663,-0.03402,0.59937,-0.79692,0.06628,-0.034,0.59948,-0.79684,0.06625,-0.03398,0.59959,-0.79676,0.06623,-0.03396,0.5997,-0.79667,0.06622,-0.03392,0.59981,-0.79659,0.06623,-0.03385,0.59992,-0.79651,0.06626,-0.03377,0.60004,-0.79642,0.06625,-0.0336,0.60016,-0.79634,0.06622,-0.03338,0.60028,-0.79626,0.0662,-0.03311,0.60041,-0.79618,0.06616,-0.03276,0.60054,-0.7961,0.06611,-0.03233,0.60067,-0.79602,0.06606,-0.03182,0.60081,-0.79594,0.066,-0.03121,0.60096,-0.79586,0.06592,-0.03051,0.60111,-0.79594,0.06584,-0.02968,0.60105,-0.79602,0.06575,-0.02874,0.601,-0.79611,0.06564,-0.02767,0.60095,-0.79619,0.06551,-0.02647,0.60091,-0.79627,0.06537,-0.02514,0.60087,-0.79636,0.06521,-0.02366,0.60083,-0.79644,0.06502,-0.02202,0.6008,-0.79653,0.06482,-0.02023,0.60078,-0.79661,0.0646,-0.01826,0.60075,-0.7967,0.06436,-0.01612,0.60073,-0.79678,0.06409,-0.0138,0.6007,-0.79686,0.06379,-0.01127,0.60067,-0.79695,0.06348,-0.00856,0.60064,-0.79705,0.06276,-0.00479,0.60062,-0.7972,0.06132,0.00074,0.60059,-0.79737,0.05925,0.00776,0.60052,-0.79756,0.05666,0.01606,0.60036,-0.79775,0.05363,0.02542,0.60006,-0.79793,0.05026,0.03557,0.5996,-0.79834,0.04661,0.0463,0.59861,-0.79873,0.04278,0.05737,0.59742,-0.79908,0.03888,0.06849,0.59604,-0.7994,0.03499,0.07944,0.59449,-0.79931,0.03124,0.08998,0.59332,-0.79919,0.0277,0.09985,0.59208,-0.79906,0.02445,0.10883,0.59082,-0.79892,0.02157,0.11671,0.58962,-0.79878,0.01918,0.12322,0.58856,-0.79865,0.01736,0.12815,0.58774,-0.79855,0.0162,0.13128,0.58722,-0.79847,0.0158,0.13237,0.58708,-0.79843,0.01609,0.13164,0.5873,-0.79841,0.01688,0.12952,0.58777,-0.79841,0.01812,0.12614,0.58847,-0.79843,0.01977,0.12163,0.58935,-0.79844,0.02177,0.1161,0.59037,-0.79846,0.02407,0.10969,0.59148,-0.79848,0.02663,0.10252,0.59263,-0.79849,0.02938,0.09469,0.59379,-0.79848,0.03229,0.08638,0.59492,-0.79846,0.03529,0.07768,0.59598,-0.79841,0.03835,0.06872,0.59695,-0.79835,0.04141,0.05966,0.5978,-0.79827,0.04442,0.05062,0.59853,-0.79816,0.04735,0.04171,0.59913,-0.79805,0.05013,0.03311,0.59959,-0.79792,0.05272,0.02492,0.59993,-0.79779,0.05508,0.01726,0.60017,-0.7977,0.05714,0.0103,0.60025,-0.79762,0.05887,0.00414,0.60026,-0.79755,0.06021,-0.0011,0.60023,-0.79751,0.06111,-0.00526,0.60018,-0.79748,0.06175,-0.00871,0.60012,-0.79744,0.06233,-0.01187,0.60005,-0.79741,0.06286,-0.01475,0.59998,-0.79738,0.06334,-0.01736,0.5999,-0.79734,0.06378,-0.01974,0.59982,-0.79731,0.06417,-0.02187,0.59975,-0.79728,0.06451,-0.02377,0.59967,-0.79726,0.06482,-0.02547,0.59961,-0.79723,0.06509,-0.02697,0.59955,-0.79721,0.06533,-0.02828,0.59949,-0.79718,0.06553,-0.02942,0.59945,-0.79716,0.0657,-0.03039,0.59941,-0.79714,0.06585,-0.03122,0.59938,-0.79713,0.06597,-0.03191,0.59935,-0.79711,0.06606,-0.03247,0.59933,-0.79709,0.06614,-0.03293,0.59932,-0.79708,0.0662,-0.03328,0.59931,-0.79707,0.06624,-0.03355,0.59931,-0.79706,0.06625,-0.03373,0.59931,-0.79704,0.06629,-0.03387,0.59932,-0.79703,0.06627,-0.03394,0.59933,-0.79702,0.06627,-0.03398,0.59934,-0.79701,0.06628,-0.034,0.59935,-0.797,0.0663,-0.03402,0.59937],"type":"quaternion"},{"name":"Bip001_Spine1.position","times":[0,3.0],"values":[6.15067,-0.00514,-0.0,6.15067,-0.00514,-0.0],"type":"vector"},{"name":"Bip001_Spine1.quaternion","times":[0,3.0],"values":[-0.00047,-0.02141,-0.12956,-0.99134,-0.00047,-0.02141,-0.12956,-0.99134],"type":"quaternion"},{"name":"Bip001_L_Foot.position","times":[0,3.0],"values":[6.87612,-0.0,0.0,6.87612,-0.0,0.0],"type":"vector"},{"name":"Bip001_L_Foot.quaternion","times":[0,3.0],"values":[0.11022,-0.03786,-0.01236,0.99311,0.11022,-0.03786,-0.01236,0.99311],"type":"quaternion"},{"name":"Bip001_R_Toe0.position","times":[0,3.0],"values":[2.68983,5.1788,-1e-05,2.68983,5.1788,-1e-05],"type":"vector"},{"name":"Bip001_R_Toe0.quaternion","times":[0,3.0],"values":[0.15083,0.19969,-0.73604,-0.62899,0.15083,0.19969,-0.73604,-0.62899],"type":"quaternion"},{"name":"Bip001_R_Thigh.position","times":[0,3.0],"values":[-3.54626,0.00492,-5.60983,-3.54626,0.00492,-5.60983],"type":"vector"},{"name":"Bip001_R_Thigh.quaternion","times":[0.0,0.0333,0.0667,0.1,0.1333,0.1667,0.2,0.2333,0.2667,0.3,0.3333,0.3667,0.4,0.4333,0.4667,0.5,0.5333,0.5667,0.6,0.6333,0.6667,0.7,0.7333,0.7667,0.8,0.8333,0.8667,0.9,0.9333,0.9667,1.0,1.0333,1.0667,1.1,1.1333,1.1667,1.2,1.2333,1.2667,1.3,1.3333,1.3667,1.4,1.4333,1.4667,1.5,1.5333,1.5667,1.6,1.6333,1.6667,1.7,1.7333,1.7667,1.8,1.8333,1.8667,1.9,1.9333,1.9667,2.0,2.0333,2.0667,2.1,2.1333,2.1667,2.2,2.2333,2.2667,2.3,2.3333,2.3667,2.4,2.4333,2.4667,2.5,2.5333,2.5667,2.6,2.6333,2.6667,2.7,2.7333,2.7667,2.8,2.8333,2.8667,2.9,2.9333,2.9667,3.0],"values":[0.12196,0.83576,-0.50882,0.16654,0.12173,0.83596,-0.50868,0.16615,0.12112,0.83631,-0.50864,0.16492,0.12016,0.83682,-0.50868,0.16292,0.11885,0.83746,-0.50881,0.16016,0.11721,0.83823,-0.50901,0.15668,0.11522,0.83926,-0.50901,0.15256,0.11293,0.84039,-0.50907,0.1478,0.11034,0.84161,-0.50916,0.14241,0.10748,0.84295,-0.50917,0.13648,0.10436,0.84436,-0.50919,0.13001,0.10098,0.84584,-0.50914,0.12302,0.09738,0.84734,-0.50909,0.11558,0.09358,0.84887,-0.50897,0.10772,0.08957,0.85041,-0.50882,0.09944,0.0854,0.85192,-0.50861,0.09083,0.08107,0.85341,-0.50834,0.0819,0.07659,0.85485,-0.50801,0.07268,0.07201,0.85624,-0.50762,0.06325,0.06732,0.85754,-0.50716,0.05362,0.06255,0.85878,-0.50662,0.04382,0.05773,0.85991,-0.50604,0.03393,0.05287,0.86095,-0.50537,0.02398,0.04799,0.86188,-0.50465,0.01398,0.04312,0.86271,-0.50385,0.00402,0.03827,0.86341,-0.50301,-0.00587,0.03346,0.86402,-0.50211,-0.01568,0.02874,0.8645,-0.50118,-0.02532,0.0241,0.86489,-0.50018,-0.03476,0.01955,0.86516,-0.49918,-0.044,0.01516,0.86535,-0.49814,-0.05294,0.01091,0.86543,-0.49711,-0.06157,0.00682,0.86545,-0.49604,-0.06987,0.00292,0.86538,-0.49504,-0.07775,-0.00076,0.86527,-0.49402,-0.08521,-0.00422,0.86512,-0.493,-0.09222,-0.00744,0.86489,-0.4921,-0.09872,-0.01039,0.86466,-0.49123,-0.10467,-0.01306,0.86443,-0.49039,-0.11007,-0.01542,0.86422,-0.48959,-0.11485,-0.01751,0.86384,-0.4892,-0.11899,-0.01927,0.8635,-0.48887,-0.12246,-0.02067,0.86322,-0.48862,-0.12521,-0.02169,0.863,-0.48845,-0.12722,-0.02235,0.86284,-0.48837,-0.12844,-0.02255,0.86276,-0.48839,-0.12887,-0.02232,0.86277,-0.48851,-0.12839,-0.02161,0.86287,-0.48875,-0.12697,-0.02046,0.86304,-0.48908,-0.12467,-0.01888,0.86328,-0.48951,-0.12153,-0.0169,0.86358,-0.49003,-0.11757,-0.01454,0.86392,-0.49061,-0.11287,-0.01182,0.86428,-0.49125,-0.10745,-0.00876,0.86467,-0.49194,-0.10133,-0.0054,0.86505,-0.49266,-0.0946,-0.00178,0.86522,-0.49374,-0.08727,0.00212,0.86536,-0.49482,-0.07938,0.00625,0.86545,-0.4959,-0.07101,0.0106,0.86544,-0.49703,-0.06219,0.01516,0.86535,-0.49814,-0.05293,0.01988,0.86514,-0.49926,-0.04334,0.02475,0.86484,-0.50032,-0.03344,0.02975,0.8644,-0.50138,-0.02325,0.03483,0.86386,-0.50237,-0.01288,0.03999,0.86317,-0.50332,-0.00236,0.04521,0.86237,-0.5042,0.0083,0.05043,0.86142,-0.50502,0.01898,0.05564,0.86037,-0.50575,0.02966,0.06084,0.85919,-0.50643,0.04031,0.06597,0.85791,-0.50701,0.05083,0.07101,0.85652,-0.50753,0.06119,0.07595,0.85505,-0.50796,0.07136,0.08075,0.85352,-0.50832,0.08125,0.0854,0.85192,-0.50861,0.09082,0.08987,0.8503,-0.50883,0.10006,0.09413,0.84865,-0.509,0.10886,0.09817,0.84702,-0.5091,0.1172,0.10197,0.8454,-0.50917,0.12507,0.10549,0.84386,-0.50917,0.13237,0.10874,0.84236,-0.50918,0.13908,0.11167,0.84098,-0.50912,0.14518,0.11428,0.8397,-0.50909,0.15059,0.11653,0.83861,-0.50896,0.15529,0.11842,0.83764,-0.50889,0.15923,0.11995,0.83682,-0.50891,0.16236,0.12102,0.83634,-0.50871,0.16467,0.12168,0.83602,-0.5086,0.16609,0.12192,0.83588,-0.50862,0.16657,0.12193,0.83584,-0.50868,0.16656,0.12195,0.8358,-0.50875,0.16655,0.12196,0.83576,-0.50882,0.16654],"type":"quaternion"},{"name":"Bip001_Neck.position","times":[0,3.0],"values":[6.43165,-0.00146,0.0,6.43165,-0.00146,0.0],"type":"vector"},{"name":"Bip001_Neck.quaternion","times":[0,3.0],"values":[-0.05174,0.13765,-0.40323,0.90321,-0.05174,0.13765,-0.40323,0.90321],"type":"quaternion"},{"name":"Bip001_L_UpperArm.position","times":[0,3.0],"values":[4.50134,-0.0,0.0,4.50134,-0.0,0.0],"type":"vector"},{"name":"Bip001_L_UpperArm.quaternion","times":[0.0,0.0333,0.0667,0.1,0.1333,0.1667,0.2,0.2333,0.2667,0.3,0.3333,0.3667,0.4,0.4333,0.4667,0.5,0.5333,0.5667,0.6,0.6333,0.6667,0.7,0.7333,0.7667,0.8,0.8333,0.8667,0.9,0.9333,0.9667,1.0,1.0333,1.0667,1.1,1.1333,1.1667,1.2,1.2333,1.2667,1.3,1.3333,1.3667,1.4,1.4333,1.4667,1.5,1.5333,1.5667,1.6,1.6333,1.6667,1.7,1.7333,1.7667,1.8,1.8333,1.8667,1.9,1.9333,1.9667,2.0,2.0333,2.0667,2.1,2.1333,2.1667,2.2,2.2333,2.2667,2.3,2.3333,2.3667,2.4,2.4333,2.4667,2.5,2.5333,2.5667,2.6,2.6333,2.6667,2.7,2.7333,2.7667,2.8,2.8333,2.8667,2.9,2.9333,2.9667,3.0],"values":[-0.64733,0.05748,-0.20703,0.73129,-0.64706,0.05789,-0.207,0.73152,-0.64671,0.0589,-0.20647,0.73189,-0.64627,0.0607,-0.20576,0.73233,-0.64575,0.0632,-0.20479,0.73286,-0.64513,0.06635,-0.20355,0.73347,-0.64414,0.07003,-0.20209,0.7344,-0.64304,0.0743,-0.2004,0.7354,-0.64184,0.07912,-0.19849,0.73647,-0.64042,0.08441,-0.19638,0.73768,-0.63888,0.09018,-0.19407,0.73894,-0.63716,0.09639,-0.19157,0.74029,-0.63532,0.10299,-0.1889,0.74167,-0.63333,0.10994,-0.18608,0.74309,-0.6312,0.11725,-0.18309,0.74453,-0.62893,0.12482,-0.17998,0.74597,-0.62654,0.13266,-0.17675,0.7474,-0.62402,0.14074,-0.17339,0.74881,-0.62138,0.14898,-0.16995,0.75021,-0.61866,0.15737,-0.16642,0.75154,-0.61579,0.16589,-0.16282,0.75284,-0.61288,0.17446,-0.15917,0.75406,-0.60986,0.18307,-0.15549,0.75524,-0.60681,0.19171,-0.15176,0.7563,-0.60369,0.20028,-0.14804,0.75732,-0.60048,0.20877,-0.14434,0.75829,-0.59732,0.21719,-0.14064,0.75911,-0.59412,0.22544,-0.137,0.75989,-0.59089,0.2335,-0.13343,0.76061,-0.58781,0.24139,-0.12988,0.76115,-0.58474,0.24901,-0.12644,0.76163,-0.5817,0.25634,-0.12312,0.76207,-0.57869,0.26338,-0.11993,0.76247,-0.57575,0.27005,-0.1169,0.76283,-0.57291,0.27635,-0.11403,0.76315,-0.5704,0.2823,-0.11126,0.76327,-0.56803,0.28779,-0.10869,0.76335,-0.56582,0.29283,-0.10632,0.76341,-0.56378,0.29739,-0.10418,0.76345,-0.56196,0.30142,-0.10228,0.76347,-0.56037,0.30491,-0.10063,0.76347,-0.55902,0.30784,-0.09924,0.76347,-0.55795,0.31016,-0.09814,0.76345,-0.55717,0.31186,-0.09733,0.76343,-0.55682,0.3127,-0.09654,0.76344,-0.55673,0.31299,-0.09627,0.76343,-0.5569,0.31271,-0.09651,0.76338,-0.55734,0.31188,-0.09726,0.76331,-0.55819,0.31019,-0.09804,0.76328,-0.55934,0.30788,-0.09911,0.76323,-0.56077,0.30496,-0.10047,0.76318,-0.56245,0.30149,-0.10209,0.76311,-0.56435,0.29747,-0.10396,0.76303,-0.56647,0.29292,-0.10608,0.76293,-0.56876,0.2879,-0.10841,0.76281,-0.57121,0.28242,-0.11096,0.76266,-0.5738,0.27649,-0.11371,0.76248,-0.5765,0.27017,-0.11663,0.76227,-0.57928,0.26347,-0.11972,0.76202,-0.58214,0.25641,-0.12297,0.76173,-0.58504,0.24906,-0.12634,0.7614,-0.58796,0.24142,-0.12983,0.76103,-0.59089,0.2335,-0.13343,0.76061,-0.59412,0.22544,-0.137,0.75989,-0.59732,0.21719,-0.14064,0.75911,-0.60048,0.20877,-0.14434,0.75829,-0.60369,0.20028,-0.14804,0.75732,-0.60681,0.19171,-0.15176,0.7563,-0.60986,0.18307,-0.15549,0.75524,-0.61288,0.17446,-0.15917,0.75406,-0.61579,0.16589,-0.16282,0.75284,-0.61866,0.15737,-0.16642,0.75154,-0.62138,0.14898,-0.16995,0.75021,-0.62402,0.14074,-0.17339,0.74881,-0.62654,0.13266,-0.17675,0.7474,-0.62893,0.12482,-0.17998,0.74597,-0.6312,0.11725,-0.18309,0.74453,-0.63333,0.10994,-0.18608,0.74309,-0.63532,0.10299,-0.1889,0.74167,-0.63716,0.09639,-0.19157,0.74029,-0.63888,0.09018,-0.19407,0.73894,-0.64042,0.08441,-0.19638,0.73768,-0.64184,0.07912,-0.19849,0.73647,-0.64307,0.07431,-0.2004,0.73538,-0.64419,0.07005,-0.20209,0.73435,-0.64506,0.06633,-0.20355,0.73353,-0.64584,0.06322,-0.20478,0.73278,-0.64652,0.06077,-0.20574,0.73211,-0.64688,0.05894,-0.20646,0.73174,-0.64714,0.05792,-0.20699,0.73144,-0.64733,0.05748,-0.20703,0.73129],"type":"quaternion"},{"name":"Bip001_L_Forearm.position","times":[0,3.0],"values":[7.47728,0.0,0.0,7.47728,0.0,0.0],"type":"vector"},{"name":"Bip001_L_Forearm.quaternion","times":[0.0,0.0333,0.0667,0.1,0.1333,0.1667,0.2,0.2333,0.2667,0.3,0.3333,0.3667,0.4,0.4333,0.4667,0.5,0.5333,0.5667,0.6,0.6333,0.6667,0.7,0.7333,0.7667,0.8,0.8333,0.8667,0.9,0.9333,0.9667,1.0,1.0333,1.0667,1.1,1.1333,1.1667,1.2,1.2333,1.2667,1.3,1.3333,1.3667,1.4,1.4333,1.4667,1.5,1.5333,1.5667,1.6,1.6333,1.6667,1.7,1.7333,1.7667,1.8,1.8333,1.8667,1.9,1.9333,1.9667,2.0,2.0333,2.0667,2.1,2.1333,2.1667,2.2,2.2333,2.2667,2.3,2.3333,2.3667,2.4,2.4333,2.4667,2.5,2.5333,2.5667,2.6,2.6333,2.6667,2.7,2.7333,2.7667,2.8,2.8333,2.8667,2.9,2.9333,2.9667,3.0],"values":[0.07306,0.03594,-0.07755,0.99366,0.0731,0.03604,-0.07739,0.99366,0.07313,0.03633,-0.07692,0.99369,0.07317,0.03681,-0.07614,0.99373,0.0732,0.03747,-0.07508,0.99378,0.07323,0.0383,-0.07374,0.99385,0.07326,0.03928,-0.07215,0.99392,0.07333,0.04041,-0.07031,0.99401,0.07339,0.04168,-0.06825,0.99409,0.07348,0.04308,-0.06597,0.99418,0.07355,0.04461,-0.0635,0.99427,0.07364,0.04625,-0.06083,0.99435,0.07374,0.04799,-0.058,0.99443,0.07384,0.04983,-0.05502,0.9945,0.07394,0.05175,-0.05188,0.99457,0.07405,0.05375,-0.04863,0.99462,0.07416,0.05582,-0.04526,0.99465,0.07427,0.05795,-0.04179,0.99468,0.07438,0.06012,-0.03825,0.99468,0.07449,0.06233,-0.03463,0.99467,0.0746,0.06458,-0.03096,0.99464,0.07472,0.06685,-0.02726,0.99459,0.07483,0.06912,-0.02353,0.99452,0.07494,0.07141,-0.01979,0.99443,0.07505,0.07369,-0.01606,0.99432,0.07516,0.07594,-0.01236,0.9942,0.07526,0.07819,-0.00868,0.99406,0.07536,0.08039,-0.00506,0.9939,0.07546,0.08255,-0.00152,0.99372,0.07556,0.08466,0.00196,0.99354,0.07565,0.08671,0.00533,0.99334,0.07573,0.08869,0.00859,0.99314,0.07582,0.0906,0.01173,0.99293,0.07589,0.09242,0.01472,0.99271,0.07597,0.09414,0.01756,0.9925,0.07603,0.09576,0.02023,0.99229,0.0761,0.09726,0.02271,0.99209,0.07615,0.09864,0.02499,0.99189,0.07621,0.0999,0.02707,0.99171,0.07625,0.10101,0.0289,0.99154,0.07629,0.10197,0.0305,0.99139,0.07632,0.10278,0.03184,0.99126,0.07635,0.10343,0.03291,0.99116,0.07634,0.1039,0.03369,0.99108,0.07638,0.10419,0.03417,0.99103,0.07631,0.1042,0.03435,0.99103,0.07628,0.10419,0.03418,0.99104,0.07629,0.1039,0.0337,0.99109,0.07635,0.10343,0.03291,0.99116,0.07632,0.10278,0.03184,0.99126,0.07629,0.10197,0.0305,0.99139,0.07625,0.10101,0.0289,0.99154,0.07621,0.0999,0.02707,0.99171,0.07615,0.09864,0.02499,0.99189,0.0761,0.09726,0.02271,0.99209,0.07603,0.09576,0.02023,0.99229,0.07597,0.09414,0.01756,0.9925,0.07589,0.09242,0.01472,0.99271,0.07582,0.0906,0.01173,0.99293,0.07573,0.08869,0.00859,0.99314,0.07565,0.08671,0.00533,0.99334,0.07556,0.08466,0.00196,0.99354,0.07546,0.08255,-0.00151,0.99372,0.07536,0.08039,-0.00506,0.9939,0.07526,0.07819,-0.00868,0.99406,0.07516,0.07594,-0.01236,0.9942,0.07505,0.07369,-0.01606,0.99432,0.07494,0.07141,-0.01979,0.99443,0.07483,0.06912,-0.02353,0.99452,0.07472,0.06685,-0.02726,0.99459,0.0746,0.06458,-0.03096,0.99464,0.07449,0.06233,-0.03463,0.99467,0.07438,0.06012,-0.03825,0.99468,0.07427,0.05795,-0.04179,0.99468,0.07416,0.05582,-0.04526,0.99465,0.07405,0.05375,-0.04863,0.99462,0.07394,0.05175,-0.05188,0.99457,0.07384,0.04983,-0.05502,0.9945,0.07374,0.04799,-0.058,0.99443,0.07364,0.04625,-0.06083,0.99435,0.07356,0.04461,-0.0635,0.99427,0.07347,0.04309,-0.06597,0.99418,0.0734,0.04168,-0.06825,0.99409,0.07332,0.04041,-0.07031,0.99401,0.07327,0.03928,-0.07215,0.99392,0.07321,0.0383,-0.07374,0.99385,0.07315,0.03747,-0.07507,0.99378,0.07313,0.03682,-0.07614,0.99373,0.07311,0.03634,-0.07691,0.99369,0.07309,0.03604,-0.07739,0.99366,0.07306,0.03594,-0.07755,0.99366],"type":"quaternion"},{"name":"Bip001_R_Foot.position","times":[0,3.0],"values":[6.87613,-0.0,0.0,6.87613,-0.0,0.0],"type":"vector"},{"name":"Bip001_R_Foot.quaternion","times":[0,3.0],"values":[0.35727,0.04815,-0.02193,0.9325,0.35727,0.04815,-0.02193,0.9325],"type":"quaternion"},{"name":"Bip001_R_UpperArm.position","times":[0,3.0],"values":[4.50134,0.0,-0.0,4.50134,0.0,-0.0],"type":"vector"},{"name":"Bip001_R_UpperArm.quaternion","times":[0.0,0.0333,0.0667,0.1,0.1333,0.1667,0.2,0.2333,0.2667,0.3,0.3333,0.3667,0.4,0.4333,0.4667,0.5,0.5333,0.5667,0.6,0.6333,0.6667,0.7,0.7333,0.7667,0.8,0.8333,0.8667,0.9,0.9333,0.9667,1.0,1.0333,1.0667,1.1,1.1333,1.1667,1.2,1.2333,1.2667,1.3,1.3333,1.3667,1.4,1.4333,1.4667,1.5,1.5333,1.5667,1.6,1.6333,1.6667,1.7,1.7333,1.7667,1.8,1.8333,1.8667,1.9,1.9333,1.9667,2.0,2.0333,2.0667,2.1,2.1333,2.1667,2.2,2.2333,2.2667,2.3,2.3333,2.3667,2.4,2.4333,2.4667,2.5,2.5333,2.5667,2.6,2.6333,2.6667,2.7,2.7333,2.7667,2.8,2.8333,2.8667,2.9,2.9333,2.9667,3.0],"values":[0.57971,0.02726,-0.22536,0.78256,0.57928,0.02654,-0.22525,0.78294,0.57878,0.02412,-0.22495,0.78347,0.57765,0.02014,-0.22446,0.78456,0.57608,0.0145,-0.22377,0.78603,0.57408,0.00717,-0.2229,0.78784,0.57164,-0.00181,-0.22184,0.78994,0.56876,-0.01243,-0.22059,0.79227,0.56542,-0.02469,-0.21915,0.79478,0.56161,-0.03843,-0.21751,0.79737,0.55733,-0.05356,-0.21566,0.8,0.55254,-0.06999,-0.21361,0.8026,0.54727,-0.08745,-0.21137,0.80509,0.54151,-0.10576,-0.20892,0.80742,0.53526,-0.12476,-0.20626,0.80956,0.52857,-0.1441,-0.20344,0.81146,0.52147,-0.16359,-0.20044,0.8131,0.51397,-0.18306,-0.19729,0.8145,0.50617,-0.20218,-0.19401,0.81564,0.49811,-0.22081,-0.19063,0.81657,0.48983,-0.23884,-0.18717,0.8173,0.48144,-0.25604,-0.18366,0.81788,0.47297,-0.27235,-0.18012,0.81834,0.46447,-0.28775,-0.17657,0.81871,0.45603,-0.3021,-0.17305,0.81904,0.44769,-0.3154,-0.16957,0.81936,0.43946,-0.32769,-0.16613,0.81969,0.43145,-0.3389,-0.16279,0.82006,0.42366,-0.34909,-0.15954,0.82049,0.41611,-0.3583,-0.15638,0.82099,0.40888,-0.3665,-0.15336,0.82157,0.40197,-0.37376,-0.15047,0.82224,0.39539,-0.38014,-0.14771,0.82301,0.38938,-0.38545,-0.14475,0.82393,0.38359,-0.3901,-0.14233,0.82487,0.37805,-0.39413,-0.14044,0.82584,0.37314,-0.39722,-0.13837,0.82695,0.3687,-0.39957,-0.1365,0.82812,0.36474,-0.40122,-0.13483,0.82935,0.36131,-0.40218,-0.13338,0.83061,0.35841,-0.4025,-0.13215,0.83191,0.35607,-0.40219,-0.13115,0.83322,0.35449,-0.40097,-0.13061,0.83457,0.35318,-0.39977,-0.12989,0.83581,0.35266,-0.39769,-0.12966,0.83706,0.35281,-0.39506,-0.12969,0.83824,0.35364,-0.39174,-0.13002,0.83939,0.35518,-0.38762,-0.13064,0.84055,0.3575,-0.38276,-0.13147,0.84167,0.36019,-0.37712,-0.13268,0.84287,0.36411,-0.37084,-0.13387,0.84379,0.36833,-0.36383,-0.1354,0.84476,0.37283,-0.35612,-0.13727,0.84577,0.3776,-0.34769,-0.13945,0.84681,0.38256,-0.33863,-0.1419,0.84784,0.38843,-0.32905,-0.14433,0.84854,0.3947,-0.31887,-0.14693,0.84908,0.40129,-0.30819,-0.14967,0.84946,0.40818,-0.29701,-0.15253,0.84965,0.41535,-0.28533,-0.15552,0.84964,0.42272,-0.27326,-0.1586,0.8494,0.43027,-0.26081,-0.16175,0.84893,0.43798,-0.24797,-0.16497,0.84822,0.44575,-0.23489,-0.16823,0.84725,0.45358,-0.22157,-0.17152,0.84602,0.46144,-0.20801,-0.17482,0.84454,0.46925,-0.19437,-0.17811,0.84279,0.477,-0.18064,-0.18138,0.8408,0.48466,-0.16686,-0.18462,0.83856,0.49216,-0.15317,-0.18779,0.83609,0.49949,-0.13957,-0.1909,0.83342,0.50664,-0.12609,-0.19394,0.83055,0.51354,-0.11288,-0.19687,0.82751,0.52018,-0.09994,-0.1997,0.82434,0.52657,-0.08731,-0.20243,0.82105,0.53263,-0.0751,-0.20503,0.81769,0.53839,-0.06335,-0.20749,0.81429,0.54382,-0.05207,-0.20983,0.81087,0.5489,-0.04137,-0.21201,0.80749,0.55362,-0.03127,-0.21405,0.80418,0.558,-0.0218,-0.21594,0.80096,0.56198,-0.01306,-0.21766,0.79789,0.56558,-0.00505,-0.21922,0.79501,0.5688,0.00219,-0.22061,0.79233,0.57162,0.00858,-0.22184,0.78991,0.57403,0.01411,-0.22289,0.78779,0.57604,0.01873,-0.22376,0.78597,0.57762,0.0224,-0.22445,0.78452,0.57877,0.02507,-0.22495,0.78345,0.57927,0.02677,-0.22525,0.78294,0.57971,0.02726,-0.22536,0.78256],"type":"quaternion"},{"name":"Bip001_Head.position","times":[0,3.0],"values":[2.93517,0.0,-0.0,2.93517,0.0,-0.0],"type":"vector"},{"name":"Bip001_Head.quaternion","times":[0,3.0],"values":[0.07605,-0.14727,0.22947,0.9591,0.07605,-0.14727,0.22947,0.9591],"type":"quaternion"},{"name":"Bip001_R_Hand.position","times":[0,3.0],"values":[6.76224,0.0,-0.0,6.76224,0.0,-0.0],"type":"vector"},{"name":"Bip001_R_Hand.quaternion","times":[0.0,0.0333,0.0667,0.1,0.1333,0.1667,0.2,0.2333,0.2667,0.3,0.3333,0.3667,0.4,0.4333,0.4667,0.5,0.5333,0.5667,0.6,0.6333,0.6667,0.7,0.7333,0.7667,0.8,0.8333,0.8667,0.9,0.9333,0.9667,1.0,1.0333,1.0667,1.1,1.1333,1.1667,1.2,1.2333,1.2667,1.3,1.3333,1.3667,1.4,1.4333,1.4667,1.5,1.5333,1.5667,1.6,1.6333,1.6667,1.7,1.7333,1.7667,1.8,1.8333,1.8667,1.9,1.9333,1.9667,2.0,2.0333,2.0667,2.1,2.1333,2.1667,2.2,2.2333,2.2667,2.3,2.3333,2.3667,2.4,2.4333,2.4667,2.5,2.5333,2.5667,2.6,2.6333,2.6667,2.7,2.7333,2.7667,2.8,2.8333,2.8667,2.9,2.9333,2.9667,3.0],"values":[0.769,0.03005,-0.1346,0.62419,0.7694,0.03004,-0.13367,0.6239,0.76983,0.03017,-0.13095,0.62394,0.77029,0.03041,-0.12658,0.62427,0.77127,0.03066,-0.12073,0.6242,0.77228,0.03099,-0.11349,0.6243,0.77348,0.03136,-0.10507,0.62426,0.77477,0.03178,-0.09556,0.62417,0.77611,0.03223,-0.0851,0.624,0.77744,0.03271,-0.07388,0.62374,0.77875,0.03322,-0.06203,0.62338,0.77995,0.03374,-0.04966,0.62295,0.78113,0.03426,-0.037,0.62233,0.78211,0.03479,-0.02417,0.6217,0.78306,0.03532,-0.01129,0.62084,0.78377,0.03583,0.00141,0.62002,0.78444,0.03632,0.0138,0.61898,0.78482,0.03679,0.02577,0.61809,0.78518,0.03723,0.03708,0.61704,0.78552,0.03764,0.04761,0.61586,0.78541,0.03798,0.05727,0.61515,0.78529,0.03828,0.06582,0.61442,0.78518,0.03854,0.07314,0.61373,0.78507,0.03874,0.0791,0.61312,0.78497,0.03889,0.08353,0.61265,0.78488,0.03899,0.0863,0.61236,0.78482,0.03901,0.08726,0.61231,0.78477,0.03899,0.08723,0.61238,0.78472,0.03897,0.08719,0.61245,0.78467,0.03894,0.08716,0.61252,0.78462,0.03892,0.08712,0.61259,0.78457,0.03889,0.08709,0.61266,0.78453,0.03883,0.08698,0.61274,0.78448,0.03876,0.08687,0.61282,0.78443,0.03866,0.08671,0.6129,0.78439,0.03854,0.08653,0.61299,0.78435,0.03839,0.08631,0.61309,0.78431,0.03821,0.08605,0.61319,0.78427,0.03801,0.08575,0.61329,0.78423,0.03777,0.08541,0.6134,0.78419,0.03749,0.08502,0.61352,0.78416,0.03718,0.08458,0.61364,0.78413,0.03682,0.08409,0.61377,0.78404,0.03641,0.08355,0.61398,0.78396,0.03596,0.08295,0.61419,0.78388,0.03545,0.08228,0.61441,0.78382,0.03489,0.08052,0.61476,0.78377,0.03426,0.07673,0.61534,0.78374,0.03358,0.07114,0.61609,0.78371,0.03288,0.06392,0.61695,0.78368,0.03215,0.05524,0.61786,0.78365,0.03141,0.04534,0.61875,0.7836,0.03068,0.0344,0.61955,0.78353,0.02996,0.02258,0.62021,0.78344,0.02926,0.01015,0.6207,0.78303,0.02859,-0.0027,0.62133,0.78258,0.02795,-0.01581,0.62172,0.78211,0.02736,-0.02889,0.62187,0.78135,0.02684,-0.04177,0.62211,0.78057,0.02638,-0.05426,0.62215,0.77964,0.02602,-0.0661,0.62219,0.77869,0.02575,-0.0771,0.62212,0.77771,0.02559,-0.08709,0.62204,0.77673,0.02555,-0.09581,0.62197,0.77587,0.02564,-0.10309,0.62188,0.77503,0.02589,-0.10874,0.62196,0.77445,0.02628,-0.11255,0.62199,0.77388,0.02675,-0.11525,0.62218,0.77332,0.02718,-0.11773,0.62239,0.77287,0.02756,-0.11998,0.62251,0.77242,0.02791,-0.12202,0.62265,0.77198,0.02823,-0.12387,0.62282,0.77164,0.0285,-0.12552,0.6229,0.7713,0.02875,-0.12699,0.62301,0.77097,0.02898,-0.1283,0.62314,0.77064,0.02918,-0.12944,0.6233,0.77045,0.02934,-0.13044,0.62332,0.77026,0.02947,-0.1313,0.62337,0.77007,0.02959,-0.13204,0.62344,0.76989,0.0297,-0.13265,0.62353,0.76971,0.02979,-0.13316,0.62364,0.76953,0.02987,-0.13357,0.62377,0.76936,0.02993,-0.13389,0.62391,0.76931,0.02995,-0.13412,0.62392,0.76926,0.03,-0.13432,0.62394,0.76922,0.02996,-0.1344,0.62397,0.76918,0.02998,-0.13444,0.62401,0.76913,0.03,-0.13448,0.62406,0.76909,0.03001,-0.13452,0.6241,0.76905,0.03003,-0.13456,0.62415,0.769,0.03005,-0.1346,0.62419],"type":"quaternion"},{"name":"Bip001_L_Toe0.position","times":[0,3.0],"values":[2.69013,5.17864,0.0,2.69013,5.17864,0.0],"type":"vector"},{"name":"Bip001_L_Toe0.quaternion","times":[0,3.0],"values":[0.13823,0.07341,-0.81836,-0.55299,0.13823,0.07341,-0.81836,-0.55299],"type":"quaternion"},{"name":"Bip001_R_Calf.position","times":[0,3.0],"values":[7.34344,0.0,-0.0,7.34344,0.0,-0.0],"type":"vector"},{"name":"Bip001_R_Calf.quaternion","times":[0,3.0],"values":[0.03512,0.00013,0.06568,0.99722,0.03512,0.00013,0.06568,0.99722],"type":"quaternion"},{"name":"Bip001_L_Clavicle.position","times":[0,3.0],"values":[5.39143,0.00134,4.54294,5.39143,0.00134,4.54294],"type":"vector"},{"name":"Bip001_L_Clavicle.quaternion","times":[0.0,0.0333,0.0667,0.1,0.1333,0.1667,0.2,0.2333,0.2667,0.3,0.3333,0.3667,0.4,0.4333,0.4667,0.5,0.5333,0.5667,0.6,0.6333,0.6667,0.7,0.7333,0.7667,0.8,0.8333,0.8667,0.9,0.9333,0.9667,1.0,1.0333,1.0667,1.1,1.1333,1.1667,1.2,1.2333,1.2667,1.3,1.3333,1.3667,1.4,1.4333,1.4667,1.5,1.5333,1.5667,1.6,1.6333,1.6667,1.7,1.7333,1.7667,1.8,1.8333,1.8667,1.9,1.9333,1.9667,2.0,2.0333,2.0667,2.1,2.1333,2.1667,2.2,2.2333,2.2667,2.3,2.3333,2.3667,2.4,2.4333,2.4667,2.5,2.5333,2.5667,2.6,2.6333,2.6667,2.7,2.7333,2.7667,2.8,2.8333,2.8667,2.9,2.9333,2.9667,3.0],"values":[0.72195,-0.2511,0.62859,-0.14356,0.72171,-0.25077,0.62905,-0.14334,0.72096,-0.25046,0.63003,-0.14334,0.71976,-0.24969,0.63177,-0.14308,0.7181,-0.24863,0.63415,-0.14272,0.71601,-0.2473,0.63714,-0.14226,0.7135,-0.2457,0.64068,-0.14171,0.71059,-0.24385,0.64475,-0.14107,0.70727,-0.24176,0.64932,-0.14035,0.70359,-0.23944,0.65434,-0.13954,0.69955,-0.23691,0.65976,-0.13866,0.69514,-0.23415,0.66558,-0.1377,0.69041,-0.23122,0.67171,-0.13666,0.68536,-0.22809,0.67814,-0.13556,0.68,-0.22479,0.68484,-0.1344,0.67436,-0.22134,0.69175,-0.13317,0.66846,-0.21774,0.69883,-0.13189,0.66229,-0.21401,0.70607,-0.13055,0.65592,-0.21017,0.71339,-0.12917,0.64934,-0.20622,0.72077,-0.12775,0.64257,-0.20219,0.7282,-0.12628,0.63558,-0.19825,0.73561,-0.12495,0.62865,-0.19395,0.74296,-0.12328,0.62131,-0.19007,0.75031,-0.12205,0.61412,-0.18587,0.75749,-0.1205,0.60713,-0.18139,0.76447,-0.11864,0.59991,-0.17721,0.77136,-0.11709,0.59274,-0.17309,0.77804,-0.11555,0.58565,-0.16903,0.7845,-0.11403,0.57865,-0.16503,0.79074,-0.11253,0.57181,-0.16115,0.7967,-0.11106,0.56515,-0.15739,0.80238,-0.10963,0.55869,-0.15375,0.80778,-0.10825,0.5525,-0.15027,0.81285,-0.10693,0.54661,-0.14698,0.81759,-0.10567,0.54102,-0.14386,0.822,-0.10448,0.53582,-0.14097,0.82604,-0.10337,0.53102,-0.13831,0.82971,-0.10234,0.52664,-0.13589,0.83301,-0.10141,0.52274,-0.13374,0.83591,-0.10058,0.51935,-0.13188,0.8384,-0.09986,0.5165,-0.13031,0.84048,-0.09925,0.51422,-0.12906,0.84212,-0.09876,0.51256,-0.12815,0.84331,-0.09841,0.51197,-0.12652,0.84377,-0.09971,0.51151,-0.12609,0.84404,-0.10027,0.51197,-0.12652,0.84377,-0.09971,0.51256,-0.12815,0.84331,-0.09841,0.51422,-0.12906,0.84212,-0.09876,0.5165,-0.13031,0.84048,-0.09925,0.51935,-0.13188,0.8384,-0.09986,0.52274,-0.13374,0.83591,-0.10058,0.52664,-0.13589,0.83301,-0.10141,0.53102,-0.13831,0.82971,-0.10234,0.53582,-0.14097,0.82604,-0.10337,0.54102,-0.14386,0.822,-0.10448,0.54661,-0.14698,0.81759,-0.10567,0.5525,-0.15027,0.81285,-0.10693,0.55869,-0.15375,0.80778,-0.10825,0.56515,-0.15739,0.80238,-0.10963,0.57181,-0.16115,0.7967,-0.11106,0.57865,-0.16503,0.79074,-0.11253,0.58565,-0.16903,0.7845,-0.11403,0.59274,-0.17309,0.77804,-0.11555,0.59991,-0.17721,0.77136,-0.11709,0.60713,-0.18139,0.76447,-0.11864,0.61423,-0.18572,0.75746,-0.12034,0.62151,-0.18976,0.75026,-0.12174,0.62846,-0.19426,0.74299,-0.12359,0.63549,-0.1984,0.73562,-0.12511,0.64257,-0.20219,0.7282,-0.12628,0.64934,-0.20622,0.72077,-0.12775,0.65592,-0.21017,0.71339,-0.12917,0.66229,-0.21401,0.70607,-0.13055,0.66846,-0.21774,0.69883,-0.13189,0.67436,-0.22134,0.69175,-0.13317,0.68,-0.22479,0.68484,-0.1344,0.68536,-0.22809,0.67814,-0.13556,0.69041,-0.23122,0.67171,-0.13666,0.69514,-0.23416,0.66558,-0.1377,0.69955,-0.23691,0.65976,-0.13866,0.70359,-0.23944,0.65434,-0.13954,0.70727,-0.24176,0.64932,-0.14035,0.71059,-0.24385,0.64475,-0.14107,0.7135,-0.2457,0.64068,-0.14171,0.71601,-0.2473,0.63714,-0.14226,0.7181,-0.24863,0.63415,-0.14272,0.71976,-0.24969,0.63177,-0.14308,0.72096,-0.25046,0.63003,-0.14334,0.72171,-0.25077,0.62905,-0.14334,0.72195,-0.2511,0.62859,-0.14356],"type":"quaternion"},{"name":"Bip001_R_Finger0.position","times":[0,3.0],"values":[3.81989,0.0,0.0,3.81989,0.0,0.0],"type":"vector"},{"name":"Bip001_R_Finger0.quaternion","times":[0,3.0],"values":[-0.05533,0.01991,0.20676,0.97662,-0.05533,0.01991,0.20676,0.97662],"type":"quaternion"},{"name":"Bip001_L_Thigh.position","times":[0,3.0],"values":[-3.54625,0.00488,5.60984,-3.54625,0.00488,5.60984],"type":"vector"},{"name":"Bip001_L_Thigh.quaternion","times":[0.0,0.0333,0.0667,0.1,0.1333,0.1667,0.2,0.2333,0.2667,0.3,0.3333,0.3667,0.4,0.4333,0.4667,0.5,0.5333,0.5667,0.6,0.6333,0.6667,0.7,0.7333,0.7667,0.8,0.8333,0.8667,0.9,0.9333,0.9667,1.0,1.0333,1.0667,1.1,1.1333,1.1667,1.2,1.2333,1.2667,1.3,1.3333,1.3667,1.4,1.4333,1.4667,1.5,1.5333,1.5667,1.6,1.6333,1.6667,1.7,1.7333,1.7667,1.8,1.8333,1.8667,1.9,1.9333,1.9667,2.0,2.0333,2.0667,2.1,2.1333,2.1667,2.2,2.2333,2.2667,2.3,2.3333,2.3667,2.4,2.4333,2.4667,2.5,2.5333,2.5667,2.6,2.6333,2.6667,2.7,2.7333,2.7667,2.8,2.8333,2.8667,2.9,2.9333,2.9667,3.0],"values":[0.143,0.89872,0.36366,-0.19901,0.14287,0.89882,0.36372,-0.19855,0.14242,0.89914,0.36381,-0.19722,0.14166,0.89969,0.36393,-0.19508,0.1406,0.90043,0.36407,-0.19215,0.13926,0.90135,0.36422,-0.18845,0.13768,0.90244,0.36439,-0.18404,0.13585,0.90367,0.36457,-0.17895,0.13378,0.90502,0.36475,-0.17319,0.13148,0.90648,0.36493,-0.16683,0.12898,0.90802,0.36511,-0.1599,0.12626,0.90962,0.36526,-0.1524,0.12336,0.91127,0.3654,-0.14442,0.12029,0.91293,0.36551,-0.13597,0.11705,0.9146,0.36559,-0.12706,0.11366,0.91625,0.36563,-0.1178,0.11014,0.91787,0.36563,-0.10818,0.10649,0.91943,0.36559,-0.09823,0.10276,0.9209,0.36555,-0.08803,0.09893,0.92229,0.36547,-0.07762,0.09502,0.92359,0.36533,-0.067,0.09106,0.92478,0.36514,-0.05629,0.08706,0.92585,0.36489,-0.04549,0.08303,0.92681,0.36459,-0.03462,0.079,0.92764,0.36424,-0.0238,0.07499,0.92834,0.36386,-0.01303,0.07099,0.92891,0.36343,-0.00234,0.06706,0.92935,0.36296,0.00817,0.06319,0.92967,0.36245,0.01847,0.05939,0.92988,0.36191,0.02857,0.05571,0.92998,0.36135,0.03834,0.05214,0.92997,0.36076,0.04777,0.0487,0.92988,0.36016,0.05686,0.04543,0.92971,0.35955,0.06549,0.04233,0.92948,0.35896,0.07366,0.0394,0.92919,0.35838,0.08135,0.03669,0.92886,0.35782,0.08847,0.03419,0.92851,0.3573,0.09501,0.03193,0.92821,0.35668,0.10093,0.02994,0.92791,0.35611,0.10618,0.02821,0.92763,0.3556,0.11072,0.02676,0.92738,0.35516,0.11454,0.0256,0.92717,0.3548,0.11756,0.02476,0.92701,0.35452,0.11977,0.02426,0.92692,0.35434,0.12113,0.02405,0.9269,0.35426,0.12158,0.02424,0.92696,0.35429,0.12102,0.02487,0.92709,0.35444,0.11938,0.02591,0.92731,0.35469,0.11674,0.02733,0.92758,0.35504,0.11313,0.02906,0.9279,0.35549,0.10858,0.03113,0.92824,0.35602,0.10317,0.0335,0.92861,0.35661,0.09695,0.03616,0.92896,0.35726,0.08994,0.03909,0.92929,0.35796,0.08223,0.04227,0.92957,0.35868,0.07386,0.04568,0.9298,0.35943,0.06486,0.04929,0.92994,0.36018,0.05533,0.05308,0.92998,0.36092,0.0453,0.05705,0.92995,0.36156,0.03479,0.06114,0.9298,0.36217,0.02392,0.06534,0.92951,0.36274,0.01274,0.06965,0.92907,0.36327,0.00125,0.07401,0.92849,0.36376,-0.01041,0.07841,0.92775,0.36419,-0.0222,0.08284,0.92685,0.36458,-0.03411,0.08725,0.9258,0.36491,-0.046,0.09164,0.92461,0.36517,-0.05785,0.09598,0.92328,0.36538,-0.06962,0.10024,0.92182,0.36551,-0.08119,0.10441,0.92026,0.36558,-0.09253,0.10847,0.91861,0.3656,-0.10362,0.11238,0.91686,0.36561,-0.11432,0.11615,0.91506,0.36558,-0.12461,0.11974,0.91323,0.3655,-0.13449,0.12314,0.9114,0.36538,-0.14382,0.12632,0.9096,0.36523,-0.15259,0.12929,0.90784,0.36505,-0.16078,0.132,0.90616,0.36486,-0.16829,0.13445,0.90459,0.36466,-0.17509,0.13663,0.90315,0.36446,-0.18115,0.13851,0.90188,0.36426,-0.1864,0.1401,0.90078,0.36408,-0.1908,0.14135,0.8999,0.36392,-0.19431,0.14225,0.89925,0.36379,-0.19689,0.14282,0.89886,0.36369,-0.19847,0.14302,0.89872,0.36367,-0.199,0.14301,0.89872,0.36367,-0.199,0.14301,0.89872,0.36366,-0.19901,0.143,0.89872,0.36366,-0.19901,0.143,0.89872,0.36366,-0.19901],"type":"quaternion"},{"name":"Bip001_Pelvis.position","times":[0,3.0],"values":[4.45247,1.20285,-10.83182,4.45247,1.20285,-10.83182],"type":"vector"},{"name":"Bip001_Pelvis.quaternion","times":[0,3.0],"values":[0.0384,0.77839,0.62224,-0.0738,0.0384,0.77839,0.62224,-0.0738],"type":"quaternion"},{"name":"Bip001_R_Forearm.position","times":[0,3.0],"values":[7.47728,-0.0,-0.0,7.47728,-0.0,-0.0],"type":"vector"},{"name":"Bip001_R_Forearm.quaternion","times":[0.0,0.0333,0.0667,0.1,0.1333,0.1667,0.2,0.2333,0.2667,0.3,0.3333,0.3667,0.4,0.4333,0.4667,0.5,0.5333,0.5667,0.6,0.6333,0.6667,0.7,0.7333,0.7667,0.8,0.8333,0.8667,0.9,0.9333,0.9667,1.0,1.0333,1.0667,1.1,1.1333,1.1667,1.2,1.2333,1.2667,1.3,1.3333,1.3667,1.4,1.4333,1.4667,1.5,1.5333,1.5667,1.6,1.6333,1.6667,1.7,1.7333,1.7667,1.8,1.8333,1.8667,1.9,1.9333,1.9667,2.0,2.0333,2.0667,2.1,2.1333,2.1667,2.2,2.2333,2.2667,2.3,2.3333,2.3667,2.4,2.4333,2.4667,2.5,2.5333,2.5667,2.6,2.6333,2.6667,2.7,2.7333,2.7667,2.8,2.8333,2.8667,2.9,2.9333,2.9667,3.0],"values":[-0.0563,-0.03875,-0.08491,0.99404,-0.05635,-0.03873,-0.08463,0.99406,-0.05652,-0.03874,-0.08379,0.99412,-0.05679,-0.03876,-0.08243,0.99422,-0.05717,-0.0388,-0.08056,0.99435,-0.05763,-0.03883,-0.07822,0.99451,-0.05819,-0.03887,-0.07543,0.99469,-0.05883,-0.03891,-0.07221,0.99489,-0.05955,-0.03896,-0.06858,0.9951,-0.06035,-0.03901,-0.06458,0.99532,-0.06121,-0.03906,-0.06023,0.99554,-0.06213,-0.03912,-0.05554,0.99575,-0.06312,-0.03918,-0.05056,0.99595,-0.06415,-0.03924,-0.0453,0.99614,-0.06524,-0.0393,-0.03978,0.9963,-0.06636,-0.03937,-0.03405,0.99644,-0.06752,-0.03944,-0.02812,0.99654,-0.06872,-0.0395,-0.022,0.99661,-0.06993,-0.03957,-0.01575,0.99664,-0.07117,-0.03963,-0.00938,0.99663,-0.07243,-0.0397,-0.00289,0.99658,-0.07369,-0.03976,0.00364,0.99648,-0.07496,-0.03982,0.01021,0.99634,-0.07623,-0.03989,0.01681,0.99615,-0.07749,-0.03994,0.02338,0.99592,-0.07873,-0.04,0.0299,0.99564,-0.07997,-0.04006,0.03638,0.99533,-0.08118,-0.04011,0.04275,0.99497,-0.08237,-0.04016,0.04899,0.99459,-0.08353,-0.0402,0.05511,0.99417,-0.08464,-0.04025,0.06103,0.99373,-0.08572,-0.04029,0.06675,0.99326,-0.08676,-0.04033,0.07227,0.99279,-0.08774,-0.04036,0.07751,0.9923,-0.08867,-0.04039,0.08248,0.99182,-0.08955,-0.04042,0.08717,0.99134,-0.09036,-0.04045,0.09151,0.99087,-0.0911,-0.04047,0.09549,0.99043,-0.09178,-0.04049,0.09912,0.99001,-0.09237,-0.04051,0.10233,0.98962,-0.09289,-0.04053,0.10511,0.98928,-0.09332,-0.04054,0.10745,0.98899,-0.09367,-0.04055,0.10931,0.98875,-0.09392,-0.04056,0.11067,0.98858,-0.09401,-0.04055,0.11151,0.98847,-0.09412,-0.04059,0.11179,0.98843,-0.09401,-0.04055,0.11151,0.98847,-0.09392,-0.04056,0.11067,0.98858,-0.09367,-0.04055,0.10931,0.98875,-0.09332,-0.04054,0.10745,0.98899,-0.09289,-0.04053,0.10511,0.98928,-0.09237,-0.04051,0.10233,0.98962,-0.09178,-0.04049,0.09912,0.99001,-0.0911,-0.04047,0.09549,0.99043,-0.09036,-0.04045,0.09151,0.99087,-0.08955,-0.04042,0.08717,0.99134,-0.08867,-0.04039,0.08248,0.99182,-0.08774,-0.04036,0.07751,0.9923,-0.08676,-0.04033,0.07227,0.99279,-0.08572,-0.04029,0.06675,0.99326,-0.08464,-0.04025,0.06103,0.99373,-0.08353,-0.0402,0.05511,0.99417,-0.08237,-0.04016,0.04899,0.99459,-0.08118,-0.04011,0.04275,0.99497,-0.07997,-0.04006,0.03638,0.99533,-0.07873,-0.04,0.0299,0.99564,-0.07749,-0.03994,0.02338,0.99592,-0.07623,-0.03989,0.01681,0.99615,-0.07496,-0.03982,0.01021,0.99634,-0.07369,-0.03976,0.00364,0.99648,-0.07243,-0.0397,-0.00289,0.99658,-0.07117,-0.03963,-0.00938,0.99663,-0.06993,-0.03957,-0.01575,0.99664,-0.06872,-0.0395,-0.022,0.99661,-0.06752,-0.03944,-0.02812,0.99654,-0.06636,-0.03937,-0.03405,0.99644,-0.06524,-0.0393,-0.03978,0.9963,-0.06415,-0.03924,-0.0453,0.99614,-0.06312,-0.03918,-0.05056,0.99595,-0.06213,-0.03912,-0.05554,0.99575,-0.06121,-0.03906,-0.06023,0.99554,-0.06035,-0.03901,-0.06458,0.99532,-0.05955,-0.03896,-0.06858,0.9951,-0.05883,-0.03891,-0.07221,0.99489,-0.05819,-0.03887,-0.07543,0.99469,-0.05763,-0.03883,-0.07822,0.99451,-0.05717,-0.0388,-0.08057,0.99435,-0.05679,-0.03877,-0.08243,0.99422,-0.05652,-0.03875,-0.08379,0.99412,-0.05636,-0.03875,-0.08463,0.99406,-0.0563,-0.03875,-0.08491,0.99404],"type":"quaternion"},{"name":"Bip001_L_Finger0.position","times":[0,3.0],"values":[3.81989,-0.0,0.0,3.81989,-0.0,0.0],"type":"vector"},{"name":"Bip001_L_Finger0.quaternion","times":[0,3.0],"values":[0.054,-0.02201,0.20677,0.97665,0.054,-0.02201,0.20677,0.97665],"type":"quaternion"},{"name":"Bip001_R_Clavicle.position","times":[0,3.0],"values":[5.39143,0.00013,-4.54294,5.39143,0.00013,-4.54294],"type":"vector"},{"name":"Bip001_R_Clavicle.quaternion","times":[0.0,0.0333,0.0667,0.1,0.1333,0.1667,0.2,0.2333,0.2667,0.3,0.3333,0.3667,0.4,0.4333,0.4667,0.5,0.5333,0.5667,0.6,0.6333,0.6667,0.7,0.7333,0.7667,0.8,0.8333,0.8667,0.9,0.9333,0.9667,1.0,1.0333,1.0667,1.1,1.1333,1.1667,1.2,1.2333,1.2667,1.3,1.3333,1.3667,1.4,1.4333,1.4667,1.5,1.5333,1.5667,1.6,1.6333,1.6667,1.7,1.7333,1.7667,1.8,1.8333,1.8667,1.9,1.9333,1.9667,2.0,2.0333,2.0667,2.1,2.1333,2.1667,2.2,2.2333,2.2667,2.3,2.3333,2.3667,2.4,2.4333,2.4667,2.5,2.5333,2.5667,2.6,2.6333,2.6667,2.7,2.7333,2.7667,2.8,2.8333,2.8667,2.9,2.9333,2.9667,3.0],"values":[0.72171,-0.23336,-0.64338,0.10362,0.72148,-0.23295,-0.64376,0.10377,0.72099,-0.23334,-0.64426,0.1032,0.72011,-0.23358,-0.6452,0.10296,0.7189,-0.23396,-0.64645,0.1027,0.71738,-0.23425,-0.64812,0.10218,0.71556,-0.23467,-0.65006,0.10162,0.71346,-0.23509,-0.65233,0.10091,0.71108,-0.23559,-0.65485,0.10016,0.70845,-0.23612,-0.65763,0.09931,0.70558,-0.23671,-0.66064,0.09839,0.70247,-0.23734,-0.66387,0.0974,0.69915,-0.23798,-0.66729,0.09632,0.69563,-0.23868,-0.67087,0.09522,0.69192,-0.23936,-0.67462,0.09401,0.68802,-0.24017,-0.67847,0.09286,0.68399,-0.24091,-0.68245,0.09158,0.67982,-0.24159,-0.68655,0.09018,0.67542,-0.24267,-0.69062,0.08916,0.67094,-0.24366,-0.69479,0.088,0.66637,-0.24454,-0.69902,0.08671,0.66178,-0.24531,-0.70328,0.08529,0.65717,-0.24597,-0.70754,0.08374,0.65257,-0.24651,-0.71179,0.08206,0.64802,-0.24694,-0.71599,0.08028,0.64332,-0.24772,-0.72011,0.0789,0.63866,-0.24838,-0.72417,0.07741,0.63404,-0.24908,-0.72813,0.07601,0.62948,-0.24975,-0.73199,0.07462,0.625,-0.25039,-0.73574,0.07326,0.62062,-0.25101,-0.73935,0.07194,0.61638,-0.2516,-0.74282,0.07066,0.61227,-0.25216,-0.74614,0.06943,0.60834,-0.25268,-0.74928,0.06825,0.6046,-0.25317,-0.75224,0.06713,0.60106,-0.25363,-0.75501,0.06608,0.59776,-0.25405,-0.75756,0.0651,0.59473,-0.25443,-0.7599,0.0642,0.59196,-0.25478,-0.76201,0.06338,0.5895,-0.25508,-0.76387,0.06265,0.58736,-0.25534,-0.76548,0.06202,0.5856,-0.25551,-0.76682,0.06143,0.58412,-0.25573,-0.7679,0.06106,0.58348,-0.25542,-0.76856,0.06028,0.58351,-0.25431,-0.76885,0.0609,0.58362,-0.25419,-0.76882,0.06077,0.58373,-0.25407,-0.76878,0.06064,0.58392,-0.25494,-0.76842,0.05976,0.58478,-0.25501,-0.7677,0.06028,0.58593,-0.25515,-0.76672,0.06104,0.58736,-0.25534,-0.76548,0.06202,0.5895,-0.25508,-0.76387,0.06265,0.59196,-0.25478,-0.76201,0.06338,0.59473,-0.25443,-0.7599,0.0642,0.59776,-0.25405,-0.75756,0.0651,0.60106,-0.25363,-0.75501,0.06608,0.6046,-0.25317,-0.75224,0.06713,0.60834,-0.25268,-0.74928,0.06825,0.61227,-0.25216,-0.74614,0.06943,0.61638,-0.2516,-0.74282,0.07066,0.62062,-0.25101,-0.73935,0.07194,0.625,-0.25039,-0.73574,0.07326,0.62948,-0.24975,-0.73199,0.07462,0.63404,-0.24908,-0.72813,0.07601,0.63866,-0.24838,-0.72417,0.07741,0.64332,-0.24772,-0.72011,0.0789,0.64802,-0.24694,-0.71599,0.08028,0.65269,-0.24625,-0.71181,0.08178,0.65739,-0.24544,-0.70759,0.08317,0.66187,-0.24507,-0.70331,0.08503,0.66636,-0.24459,-0.69901,0.08675,0.67083,-0.24399,-0.69473,0.08836,0.67524,-0.2433,-0.6905,0.08982,0.67957,-0.24251,-0.68634,0.09115,0.68381,-0.24164,-0.68227,0.09235,0.68791,-0.24069,-0.67832,0.09341,0.69185,-0.2397,-0.67452,0.09436,0.69563,-0.23866,-0.67088,0.0952,0.69915,-0.23799,-0.66729,0.09634,0.70247,-0.23733,-0.66388,0.09738,0.70558,-0.23671,-0.66064,0.09839,0.70845,-0.23613,-0.65763,0.09931,0.71108,-0.23558,-0.65486,0.10015,0.71346,-0.2351,-0.65232,0.10093,0.71556,-0.23464,-0.65008,0.10159,0.71737,-0.23428,-0.6481,0.10221,0.7189,-0.23393,-0.64647,0.10267,0.72011,-0.23371,-0.64514,0.1031,0.72099,-0.23343,-0.64422,0.10329,0.72148,-0.23299,-0.64374,0.10381,0.72171,-0.23336,-0.64338,0.10362],"type":"quaternion"},{"name":"Bip001_L_Calf.position","times":[0,3.0],"values":[7.34344,-0.0,0.0,7.34344,-0.0,0.0],"type":"vector"},{"name":"Bip001_L_Calf.quaternion","times":[0,3.0],"values":[-0.1006,0.06596,0.08006,0.9895,-0.1006,0.06596,0.08006,0.9895],"type":"quaternion"},{"name":"Bip001_Spine.position","times":[0,3.0],"values":[3.54626,0.0,0.0,3.54626,0.0,0.0],"type":"vector"},{"name":"Bip001_Spine.quaternion","times":[0,3.0],"values":[-0.10605,-0.00608,-0.01396,0.99424,-0.10605,-0.00608,-0.01396,0.99424],"type":"quaternion"}],"blendMode":2500};

	// =====================================================================================
	// lifecycle
	// =====================================================================================
	const timer = setInterval(() => {
		const scene = gs() && gs().scene;
		snowTick(scene);
		orbsTick(scene);
	}, TICK_MS);

	window.spkmodSetSnowTrailEnabled = (on, silentToast = false) => applySnowEnabled(!!on, true, silentToast);
	window.spkmodSetOrbsEnabled = (on, silentToast = false) => applyOrbsEnabled(!!on, true, silentToast);
	window.spkmodSetEmoteEnabled = (on, silentToast = false) => applyEmoteEnabled(!!on, true, silentToast);
	window[KEY] = function () {
		snowEnabled = false; orbsOn = false;
		clearInterval(timer);
		snowTeardown(); orbsRemove(); setEmote(false);
	};

	// start: everything on unless switched off before (localStorage / window flag)
	if (snowEnabled) snowBuild();
	if (orbsOn) orbsBuild();
	if (startState(EMOTE_TOGGLE.flag, EMOTE_TOGGLE.storage)) setEmote(true);

	// silent, persisted setters (no argument = toggle)
	return {
		snow: on => applySnowEnabled(on, true, true),
		orbs: on => applyOrbsEnabled(on, true, true),
		emote: on => applyEmoteEnabled(on, true, true),
	};
})();

