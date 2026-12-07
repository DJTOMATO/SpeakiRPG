
const spkmodWinter = (function () {
	const KEY = Symbol.for("spkmod.winter.instance");
	for (const k of [KEY, Symbol.for("spkmod.snowplane.instance")]) if (typeof window[k] === "function") { try { window[k](); } catch (e) {} }   // stop older instances


	const ZONE_ID = 1;
	const PLANE = { x: 69.8, z: 82.8, w: 16.5, h: 10.5 }, PLANE_TOL = 0.3, PLANE_POS_TOL = 2;
	const CHECK_MS = 500, TICK_MS = 2000;

	const gs = () => window.gameState;
	const inZone = () => { const g = gs(); return !!g && g.zoneId != null && Number(g.zoneId) % 10000 === ZONE_ID; };
	const rootOf = o => { while (o && o.parent) o = o.parent; return o; };
	const isUnder = (o, c) => { for (let q = o; q; q = q.parent) if (q === c) return true; return false; };

	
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

	let S = null, snowEnabled = startState(SNOW_TOGGLE.flag, SNOW_TOGGLE.storage), building = false, DTClass = null;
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
		const attached = o => { for (let p = o; p && p !== c.parent; p = p.parent) if (p.userData && (p.userData.spkmodSkinAttachment || p.userData.spkmodSkinHandProp || p.userData.spkmodWinterProp)) return true; return false; };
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
			if (!orig) return;
			const info = planeInfo(orig);
			if (!info) return;
			const DT = await dtClass(scene);
			if (!DT) return;
			if (!snowEnabled || S) return;
			const srcMat = Array.isArray(orig.material) ? orig.material[0] : orig.material;
			if (!srcMat || srcMat.isShaderMaterial || typeof srcMat.clone !== "function") return;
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
				try { trailStep(trail, info, entities(now), dt); } catch (e) {}
			};
			scene.add(mesh);
			S = { mesh: mesh, orig: orig, info: info, trail: trail, geo: geo, mat: mat, hid: orig.visible, balls: null, ballsAt: -1e9 };
			orig.visible = false;
		} catch (e) {}
		finally { building = false; }
	}
	function snowTick(scene) {
		if (!snowEnabled) return;
		if (!S) { if (scene && inZone()) snowBuild(); return; }
		if (!scene || rootOf(S.orig) !== scene || !inZone()) { S.orig = null; snowTeardown(); }
	}

	function applySnowEnabled(on, persist, silentToast) {
		snowEnabled = on === undefined ? !snowEnabled : !!on;
		if (snowEnabled) snowBuild(); else snowTeardown();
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
	// custom emotes (extra slots in the T radial; zone 1 only, not in a vehicle)
	// =====================================================================================
	const STOP_ON_MOVE = true;             // stop a looping emote as soon as the player moves
	const MOVE_EPS = 0.05;                 // movement threshold (world units) for STOP_ON_MOVE
	const EMOTE_FADE = 0.2;                // cross fade in seconds
	const VR = 200;                        // virtual cursor radius (movement units) while the pointer is locked
	const IDLE_POLL = 250;                 // ms between cheap "is the radial open?" checks while it is closed
	const LOOP_CHECK_MS = 100;             // movement / model / zone / vehicle checks while an emote loops
	const WEDGE = "sr-emote-radial__wedge", LBL = "sr-emote-radial__label", HL = WEDGE + "--highlighted";
	const EMOTE_TOGGLE = { flag: "spkmodEmoteEnabled", storage: "spkmod-emote-enabled", panel: "emoteToggleInput", toast: "snowEmote", label: "☃️ Snow Emote" };

	// one entry per extra radial slot (in this order, right after the game's placeholder slot)
	// prop: GLB attached to a bone while the emote runs; pos = bone-local offset, rot = XYZ degrees, scale = uniform
	// steam: vertical noise billboard rising from the prop (world up), see makeSteam()
	// face: facial expression key while the emote runs (restored afterwards)
	const EMOTES = [
		{ id: "snow", label: "Snow Angel", labelKey: "snowEmoteLabel", clip: PILL_CLIP, loop: true, anim: null },
		{ id: "cocoa", label: "Hot Cocoa", labelKey: "cocoaEmoteLabel", clip: "spkmod_cocoa", loop: true, anim: null,
			face: "closed_lash_smile",
			prop: { url: "https://speakirpg.overture.io.kr/models/snowman/prop-cocoa-mug.glb", bone: "lhand",
				pos: [7.647, 6.938, -6.08], rot: [153.85, 162.12, 56.67], scale: 100 },
			// steam billboard above the prop: at = emitter point in prop-mesh space (cup rim), w / h relative to the prop height
			steam: { at: [-0.004, 0.043, 0], propH: 0.122, w: 2, h: 2, alpha: 0.5, speed: 0.6, color: [1, 1, 1] } },
	];
	const emoteById = id => EMOTES.find(e => e.id === id);
	const emoteLabel = e => (typeof tCustom === "function" ? tCustom(e.labelKey, e.label) : e.label);

	let emoteOn = false, allowed = false, modded = false, tHeld = false, raf = 0, poll = 0, mo = null, moTarget = null;
	let L = null, idx = -1, wasOpen = false, vx = 0, vy = 0, mx = 0, my = 0;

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

	// game wedges (placeholder included) + one wedge per custom emote, equal angles; the custom wedges follow the placeholder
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
		const order = info.slice(0, at + 1).concat(EMOTES.map(e => ({ emote: e })), info.slice(at + 1));
		const n = info.length, N = order.length, step = Math.PI * 2 / N, ro = info[0].p.ro, ri = info[0].p.ri;
		let start = info[0].p.c - Math.PI / n;
		let shift = 0; order.forEach((o, k) => { if (o.p) shift += Math.atan2(Math.sin(o.p.c - (start + (k + 0.5) * step)), Math.cos(o.p.c - (start + (k + 0.5) * step))); });
		start += shift / n;

		const box = wedges[0].parentElement, src = info.find(i => !i.w.classList.contains(WEDGE + "--reserved")) || info[0];
		for (const o of order) {
			if (!o.emote) continue;
			const id = o.emote.id;
			let w = box.querySelector("." + WEDGE + '[data-spkmod="emote-' + id + '"]'), lb = box.querySelector('[data-spkmod="emote-' + id + '-label"]');
			if (!w) {
				w = src.w.cloneNode(false);
				for (const k of Object.keys(w.dataset)) delete w.dataset[k];
				w.dataset.spkmod = "emote-" + id;
				w.classList.remove(HL);
				w.setAttribute("aria-disabled", "false");
				w.addEventListener("click", () => play(id));
				lb = (src.lb || document.createElement("span")).cloneNode(false);
				for (const k of Object.keys(lb.dataset)) delete lb.dataset[k];
				lb.className = LBL;
				lb.dataset.spkmod = "emote-" + id + "-label";
				lb.textContent = emoteLabel(o.emote);
				box.appendChild(w); box.appendChild(lb);
			}
			o.w = w; o.lb = lb;
		}
		const labR = info.filter(i => i.lb).map(i => { const l = parseFloat(i.lb.dataset.spkmodOrigLeft || i.lb.style.left), t = parseFloat(i.lb.dataset.spkmodOrigTop || i.lb.style.top); return Math.hypot(l - 50, t - 50); });
		const lr = labR.length ? labR.reduce((a, b) => a + b) / labR.length : (ro + ri) / 2;

		const slots = [];
		order.forEach((o, k) => {
			const a0 = start + k * step, a1 = a0 + step, c = a0 + step / 2, own = !!o.emote;
			if (!own) setKeep(o.w, "clipPath", poly(a0, a1, ro, ri)); else o.w.style.clipPath = poly(a0, a1, ro, ri);
			if (o.lb) { const left = f2(50 + lr * Math.cos(c)) + "%", top = f2(50 + lr * Math.sin(c)) + "%"; if (!own) { setKeep(o.lb, "left", left); setKeep(o.lb, "top", top); } else { o.lb.style.left = left; o.lb.style.top = top; } }
			slots.push({ w: o.w, emote: own ? o.emote.id : null, orig: own ? null : o.p.c, name: o.lb ? o.lb.textContent : "?" });
		});
		return { ring: ring, slots: slots, step: step, start: start, dead: ri / 50, fresh: true };
	}

	function restoreRadial() {
		for (const el of document.querySelectorAll("[data-spkmod-orig-clip-path], [data-spkmod-orig-left], [data-spkmod-orig-top]")) {
			for (const p of ["clipPath", "left", "top"]) {
				const P = p[0].toUpperCase() + p.slice(1), k = "spkmodOrig" + P;
				if (k in el.dataset) { el.style[p] = el.dataset[k]; delete el.dataset[k]; delete el.dataset["spkmodNew" + P]; }
			}
		}
		for (const el of document.querySelectorAll('[data-spkmod^="emote-"]')) el.remove();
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
		if (open && !wasOpen) {
			allowed = emoteAllowed();
			if (allowed) for (const e of EMOTES) if (e.prop) loadProp(e.prop.url);   // preload props while the radial is open
		}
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
			if (L) modded = true;
			watchRing(L ? L.ring : null);
		}
		wasOpen = open;
		if (!open) clickDone = false;
		if (!open || !L) {
			idx = -1;
			if (!open && !tHeld) { unwatchRing(); return; }   // closed: stop the frame loop until the next wake-up
			raf = requestAnimationFrame(frame);
			return;
		}
		const k = pick();
		if (k !== idx || L.fresh) { idx = k; L.fresh = false; applyHL(); }   // DOM writes only on change; the observer re-applies if the game resets classes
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
	// The emote key is read live from the game's own settings (localStorage "sr1_settings" -> keybindOverrides.emote, an e.key value);
	// empty = the game default "t". Re-read at most every 500 ms, so rebinding in the game takes effect without a reload.
	// Important: I tested in the game (without mod), and rebinding the mouse middle button to "Emote" is not intended for more than the "falling down" animation. 
	// Hence mouse rebindings are not included in this fix, as I see no way in the base game to rebind mouse keys to the emote wheel. 
	let ekVal = "t", mbVal = -1, ekAt = 0, mbLogged = false;
	function readBinds() {
		const now = performance.now();
		if (now - ekAt < 500) return;
		ekAt = now;
		try {
			const gs = typeof window.getGameSettings === "function" ? window.getGameSettings() : JSON.parse(localStorage.getItem("sr1_settings") || "{}");
			const v = gs && gs.keybindOverrides && gs.keybindOverrides.emote, mb = (gs && gs.mouseButtonBindings) || {}, mk = Object.keys(mb).find(k => mb[k] === "emote"), m = mk === undefined ? null : mk;
			ekVal = (typeof v === "string" && v ? v : "t").toLowerCase();
			mbVal = m === null || !/^\d+$/.test(m) ? -1 : +m;
			if (mbVal >= 0 && !mbLogged) { mbLogged = true; console.log("[winter] emote is bound to mouse button", mbVal); }
		} catch (_) { ekVal = "t"; mbVal = -1; }
	}
	function emoteKey() { readBinds(); return ekVal; }
	// keyboard key (keydown / keyup) or the bound mouse button (mousedown / mouseup)
	const isEmoteKey = e => {
		readBinds();
		if (e.type === "mousedown" || e.type === "mouseup") return mbVal >= 0 && e.button === mbVal;
		return (e.key || "").toLowerCase() === ekVal;
	};
	function onKeyDown(e) {
		if (isEmoteKey(e)) { tHeld = true; clickDone = false; startFrames(); }
	}
	// left click on the radial: the game picks by ITS OWN wedge geometry, so the custom wedges never get the click -> decide here with our own pick (idx)
	let clickDone = false;
	// the game closes its radial (state, not only the look) when T is released: after a click on a custom emote we send that release ourselves
	function keyUpT() {
		readBinds();
		if (mbVal >= 0 && !(ekVal !== "t" && mbVal < 0)) {                 // radial bound to a mouse button: release that button
			(document.activeElement || document.body).dispatchEvent(new MouseEvent("mouseup", { button: mbVal, buttons: 0, bubbles: true, cancelable: true, composed: true }));
			return;
		}
		const k = emoteKey(), up = k.toUpperCase();
		const code = /^[a-z]$/.test(k) ? "Key" + up : /^[0-9]$/.test(k) ? "Digit" + k : "", kc = k.length === 1 ? up.charCodeAt(0) : 0;     // the game compares e.key (like the HUD toggle); code / keyCode are best effort
		const init = { key: k, code, keyCode: kc, which: kc, bubbles: true, cancelable: true, composed: true };
		(document.activeElement || document.body).dispatchEvent(new KeyboardEvent("keyup", init));
	}
	function onClickSel(e) {
		if (e.button !== 0 || !L || !(isOpen() || wasOpen)) return;
		if ((e.type === "mousedown" || e.type === "pointerdown") && !clickDone) {
			const s = idx >= 0 ? L.slots[idx] : null;
			if (s && s.emote) { clickDone = true; steer(null); keyUpT(); }   // custom emote: cursor to the centre (selects nothing) + a T release, exactly like letting go of T: the game closes the radial itself, onKeyUp plays the emote
			else if (s) steer(s.orig);                                                                          // game slot: point the game's own cursor at its original wedge
		}
		if (clickDone) { e.preventDefault(); e.stopImmediatePropagation(); }                                      // the game must not act on this click
	}
	const CLICK_EVS = ["pointerdown", "mousedown", "pointerup", "mouseup", "click"];
	function onKeyUp(e) {
		if (!isEmoteKey(e)) return;
		tHeld = false;
		if (!L || !(isOpen() || wasOpen)) return;   // the game may already have closed the radial when this handler runs
		const s = idx >= 0 ? L.slots[idx] : null;
		if (s && s.emote) { const id = s.emote; steer(null); setTimeout(() => play(id), 50); }
		else {
			if (s && looping) stopLoop();     // a game emote was picked: free the game's state machine first (a running cast loop blocks it)
			steer(s ? s.orig : null);
		}
	}

	// ---- facial expression (game's faceExpression override; the mod's locked expression is restored afterwards) ----
	function setFace(key) {
		const av = gs() && gs().localAvatar;
		if (!av) return;
		try {
			if (typeof setAvatarFacialExpression === "function") {
				setAvatarFacialExpression(av, key || (typeof lunLockedFacialExpression !== "undefined" ? lunLockedFacialExpression : "none"));
				return;
			}
			const fe = av.faceExpression;
			if (!fe) return;
			if (key) { if (fe.beginOverride) fe.beginOverride(); if (fe.setOverrideExpression) fe.setOverrideExpression(key); }
			else if (fe.endOverride) fe.endOverride();
		} catch (e) {}
	}

	// face override left by a game emote: end it unless the mod keeps a locked expression
	function clearGameFace() {
		const av = gs() && gs().localAvatar, fe = av && av.faceExpression;
		if (!fe) return;
		const locked = typeof lunLockedFacialExpression !== "undefined" ? lunLockedFacialExpression : "none";
		if (locked && locked !== "none") return;
		try { if (typeof fe.endOverride === "function") fe.endOverride(); } catch (e) {}
	}

	// ---- props (GLB loaded once per URL, cloned per attach) ----
	const propCache = new Map();                                                                       // url -> Promise<template>
	async function loadProp(url) {
		if (!propCache.has(url)) propCache.set(url, (async () => {
			let Loader = null, meshopt = null;
			if (typeof spkmodEnsureGLTFLoader === "function") {
				Loader = await spkmodEnsureGLTFLoader();
				meshopt = (typeof _spkmodMeshoptDecoder !== "undefined" && _spkmodMeshoptDecoder) || (window.THREE && window.THREE.MeshoptDecoder) || null;
			} else {
				Loader = (await import("https://esm.sh/v135/three@0.185.0/examples/jsm/loaders/GLTFLoader.js")).GLTFLoader;
			}
			const loader = new Loader();
			if (meshopt) { if (meshopt.ready) await meshopt.ready; loader.setMeshoptDecoder(meshopt); }
			const gltf = await loader.loadAsync(url);
			// use the mesh itself (geometry in its own local frame), like the prop in the source FBX
			let mesh = null;
			gltf.scene.traverse(o => { if (!mesh && o.isMesh) mesh = o; });
			return mesh || gltf.scene;
		})().catch(() => { propCache.delete(url); return null; }));
		return propCache.get(url);
	}
	const DEG = Math.PI / 180;
	function applyPropTransform(obj, p) {
		obj.position.set(p.pos[0], p.pos[1], p.pos[2]);
		obj.rotation.set(p.rot[0] * DEG, p.rot[1] * DEG, p.rot[2] * DEG, "XYZ");
		obj.scale.setScalar(p.scale);
	}
	function findBone(root, key) {
		let hit = null;
		root.traverse(o => { if (!hit && o.isBone && o.name && o.name.replace(/[\s_]/g, "").toLowerCase().replace(/^bip\d+/, "") === key) hit = o; });
		return hit;
	}
	async function attachProp(state, e) {
		const tpl = await loadProp(e.prop.url);
		if (!tpl || looping !== state) return;                                                        // emote stopped while loading
		let root = null; try { root = state.act.getMixer().getRoot(); } catch (err) {}
		const bone = root && findBone(root, e.prop.bone);
		if (!bone) return;
		const obj = tpl.clone(true);
		obj.name = "spkmod_emote_prop_" + e.id;
		obj.frustumCulled = false;
		obj.userData = Object.assign({}, obj.userData, { spkmodWinterProp: true, outlineParameters: { visible: false } });
		applyPropTransform(obj, e.prop);
		bone.add(obj);
		state.prop = obj;
		if (e.steam) makeSteam(state, obj, e.steam);
	}

	// ---- steam: one vertical billboard quad above the prop, noise drawn in the fragment shader ----
	const STEAM_GLSL = [
		"float stH(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }",
		"float stN(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);",
		"	return mix(mix(stH(i), stH(i + vec2(1.0, 0.0)), f.x), mix(stH(i + vec2(0.0, 1.0)), stH(i + vec2(1.0, 1.0)), f.x), f.y); }",
		"float stF(vec2 p) { float v = 0.0, a = 0.5; for (int i = 0; i < 4; i++) { v += a * stN(p); p *= 2.03; a *= 0.5; } return v; }",
	].join("\n");
	const STEAM_FS = [
		"#include <color_fragment>",
		"{",
		"	float y = vStUv.y, t = uStTime * uStSpeed;",
		"	float x = vStUv.x - 0.5 + sin(y * 6.0 - t * 2.5) * 0.08 * y;",                          // sideways wobble, stronger at the top
		"	float wdt = mix(0.10, 0.42, y);",                                                        // narrow at the cup, wider above
		"	float side = 1.0 - smoothstep(wdt * 0.45, wdt, abs(x));",
		"	float n = stF(vec2(x * 3.0 + 7.3, y * 2.6 - t));",                                         // noise rising upwards
		"	float a = side * smoothstep(0.0, 0.12, y) * (1.0 - smoothstep(0.5, 1.0, y)) * smoothstep(0.32, 0.72, n);",
		"	diffuseColor = vec4(uStColor, a * uStAlpha);",
		"}",
	].join("\n");
	function makeSteam(state, prop, cfg) {
		const scene = gs() && gs().scene, C = scene && sharedPlane(scene, true);
		if (!C || !C.plane || !C.Basic) return;
		const BG = Object.getPrototypeOf(C.plane.geometry.constructor.prototype).constructor;
		const Attr = C.plane.geometry.attributes.position.constructor;
		const geo = new BG();                                                                           // unit quad, bottom edge at the origin
		geo.setAttribute("position", new Attr(new Float32Array([-0.5, 0, 0, 0.5, 0, 0, -0.5, 1, 0, 0.5, 1, 0]), 3));
		geo.setIndex([0, 1, 2, 1, 3, 2]);
		const U = { uStTime: { value: 0 }, uStSpeed: { value: cfg.speed }, uStAlpha: { value: cfg.alpha }, uStColor: { value: cfg.color.slice(0, 3) } };
		const mat = new C.Basic({ transparent: true, depthWrite: false, side: 2 });
		mat.userData.outlineParameters = { visible: false };
		mat.customProgramCacheKey = () => "spkmod-steam-v1";
		mat.onBeforeCompile = sh => {
			Object.assign(sh.uniforms, U);
			sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying vec2 vStUv;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvStUv = vec2(position.x + 0.5, position.y);");
			sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nuniform float uStTime, uStSpeed, uStAlpha;\nuniform vec3 uStColor;\nvarying vec2 vStUv;\n" + STEAM_GLSL).replace("#include <color_fragment>", STEAM_FS);
		};
		const mesh = new C.plane.constructor(geo, mat);
		mesh.name = "spkmod_emote_steam";
		mesh.frustumCulled = false; mesh.matrixAutoUpdate = false; mesh.renderOrder = 2;
		const t0 = performance.now();
		// follow the cup rim, stay vertical, turn around world Y towards the camera
		mesh.onBeforeRender = (r, sc, cam) => {
			const e = prop.matrixWorld.elements, a = cfg.at;
			const px = e[0] * a[0] + e[4] * a[1] + e[8] * a[2] + e[12], py = e[1] * a[0] + e[5] * a[1] + e[9] * a[2] + e[13], pz = e[2] * a[0] + e[6] * a[1] + e[10] * a[2] + e[14];
			const hgt = cfg.propH * Math.hypot(e[4], e[5], e[6]);                                       // prop height in world units
			const ce = cam.matrixWorld.elements;
			mesh.position.set(px, py, pz);
			mesh.rotation.set(0, Math.atan2(ce[12] - px, ce[14] - pz), 0);
			mesh.scale.set(hgt * cfg.w, hgt * cfg.h, 1);
			mesh.updateMatrix(); mesh.matrixWorld.copy(mesh.matrix);
			U.uStTime.value = (performance.now() - t0) / 1000;
		};
		scene.add(mesh);
		state.steam = { mesh: mesh, geo: geo, mat: mat };
	}
	function removeSteam(st) {
		if (!st) return;
		if (st.mesh.parent) st.mesh.parent.remove(st.mesh);
		st.geo.dispose(); st.mat.dispose();
	}

	// ---- playback ----
	const actions = new WeakMap();                                                                     // mixer -> { emoteId: action }
	function customAction(mixer, e) {
		let A = actions.get(mixer);
		if (!A) actions.set(mixer, A = {});
		if (A[e.id]) return A[e.id];
		const any = mixer._actions && mixer._actions[0];
		const Clip = (any && any.getClip().constructor) || (window.THREE && window.THREE.AnimationClip);
		if (!Clip || typeof Clip.parse !== "function") return null;
		const clip = Clip.parse(e.anim);
		clip.name = e.clip;
		clip.uuid = "spkmod-emote-" + e.id;   // the JSON has no uuid: without a unique one the mixer would reuse the first clip's action for every emote
		A[e.id] = mixer.clipAction(clip);
		return A[e.id];
	}

	let looping = null;                    // { id, act, ctrl, prev, timer, t0, prop, steam, face } while an emote runs
	const INTERRUPT_GRACE = 600;           // ms after the start before a vanished clip counts as "taken over by the game"

	// remove everything the emote added (prop, steam, face); handBack = return the character to the game's idle / walk
	function stopLoop(handBack = true) {
		if (!looping) return;
		const { act, ctrl, prev, timer, prop, face, steam } = looping;
		looping = null;
		clearInterval(timer);
		if (prop && prop.parent) prop.parent.remove(prop);
		removeSteam(steam);
		if (face) setFace(null);
		if (!handBack) return;                // the game already plays something else (e.g. dance chosen from the radial)
		if (ctrl) {
			try {
				if (typeof ctrl.stopCastLoop === "function") ctrl.stopCastLoop();
				if (typeof ctrl.crossFadeToLocomotion === "function") ctrl.crossFadeToLocomotion();
				return;
			} catch (e) {}
		}
		act.fadeOut(EMOTE_FADE);
		for (const a of prev) { a.stopFading(); a.enabled = true; a.fadeIn(EMOTE_FADE).play(); }
	}
	// one timer while running: model replaced (re-scale) / game took over (other emote, dance, ...) / moved / zone / vehicle
	function watchLoop(pc) {
		const x0 = pc.position.x, z0 = pc.position.z;
		return setInterval(() => {
			const lp = looping; if (!lp) return;
			let root = null; try { root = lp.act.getMixer().getRoot(); } catch (e) {}
			if (!isUnder(root, pc)) { lp.act.stop(); stopLoop(false); return; }
			if (performance.now() - lp.t0 > INTERRUPT_GRACE && (!lp.act.isRunning() || lp.act.getEffectiveWeight() < 0.05)) { stopLoop(false); return; }
			if ((STOP_ON_MOVE && Math.hypot(pc.position.x - x0, pc.position.z - z0) > MOVE_EPS) || !emoteAllowed()) stopLoop();
		}, LOOP_CHECK_MS);
	}

	// any game emote (radial click, panel button, ...) goes through gameState.sendEmoteNow: stop our emote right before it
	function hookSendEmote() {
		const g = gs();
		if (!g || typeof g.sendEmoteNow !== "function" || g.sendEmoteNow.spkmodWinter) return;
		const orig = g.sendEmoteNow;
		const wrapped = function () { if (looping) stopLoop(); return orig.apply(this, arguments); };
		wrapped.spkmodWinter = orig;
		g.sendEmoteNow = wrapped;
	}
	function unhookSendEmote() {
		const g = gs();
		if (g && g.sendEmoteNow && g.sendEmoteNow.spkmodWinter) g.sendEmoteNow = g.sendEmoteNow.spkmodWinter;
	}

	// register the action in the game's controller so its state machine plays it like its own cast loop
	function registerAction(ctrl, name, act) {
		if (!ctrl || !ctrl.actions) return false;
		if (ctrl.actions instanceof Map) ctrl.actions.set(name, act);
		ctrl.actions[name] = act;
		return true;
	}

	function play(id) {
		const same = looping && looping.id === id;
		if (looping) stopLoop(same);           // switching emotes: no hand-back in between
		if (same) return;                      // pressing the running emote again stops it
		const e = emoteById(id);
		if (!e || !emoteAllowed()) return;
		const pc = gs().playerContainer;
		const mixer = mixerFor(pc, null, true, performance.now(), true).m;
		if (!mixer) return;
		hookSendEmote();
		const act = customAction(mixer, e);
		if (!act) return;
		act.setLoop(e.loop ? 2201 : 2200, e.loop ? Infinity : 1);   // THREE.LoopRepeat / LoopOnce
		act.clampWhenFinished = !e.loop;
		let ctrl = localCtrl(), prev = [];
		if (ctrl && ctrl.mixer === mixer && registerAction(ctrl, e.clip, act) && typeof (e.loop ? ctrl.playCastLoop : ctrl.playOneShot) === "function") {
			// the game ends its current state (dance, emote, ...) and blends to our clip itself
			try {
				if (typeof ctrl.exitEmoteIdle === "function") ctrl.exitEmoteIdle();
				if (e.loop) ctrl.playCastLoop(e.clip); else ctrl.playOneShot(e.clip, "emote");
			} catch (err) { ctrl = null; }
		} else ctrl = null;
		if (!ctrl) {                          // fallback without the controller API: blend by hand
			prev = mixer._actions.filter(a => a !== act && a.isRunning() && a.getEffectiveWeight() > 0);
			for (const a of prev) a.fadeOut(EMOTE_FADE);
			act.reset();
			act.fadeIn(EMOTE_FADE).play();
		}
		const state = looping = { id: id, act: act, ctrl: ctrl, prev: prev, timer: 0, t0: performance.now(), prop: null, steam: null, face: !!e.face };
		state.timer = watchLoop(pc);
		if (e.face) setFace(e.face);
		else clearGameFace();                 // no own expression: drop a face left over from a game emote (e.g. dance)
		if (e.prop) attachProp(state, e);
		if (!e.loop) {
			const done = ev => {
				if (ev.action !== act) return;
				mixer.removeEventListener("finished", done);
				if (looping === state) stopLoop();
			};
			mixer.addEventListener("finished", done);
		}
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
			window.addEventListener("mousedown", onKeyDown, true);
			window.addEventListener("mouseup", onKeyUp, true);
			for (const t of CLICK_EVS) window.addEventListener(t, onClickSel, true);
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
			window.removeEventListener("mousedown", onKeyDown, true);
			window.removeEventListener("mouseup", onKeyUp, true);
			for (const t of CLICK_EVS) window.removeEventListener(t, onClickSel, true);
			restoreRadial();
			unhookSendEmote();
			wasOpen = false; tHeld = false;
		}
		return emoteOn;
	}
	function applyEmoteEnabled(on, persist, silentToast) {
		setEmote(on);
		persistToggle(EMOTE_TOGGLE, emoteOn, persist, silentToast);
		return emoteOn;
	}

	// custom animations (THREE.AnimationClip.toJSON format), corrected to the original Bip001 bone axes; root and scale tracks removed
	// snowang1el.fbx (Spine / feet were re-oriented by Blender's "Automatic Bone Orientation")
	emoteById("snow").anim = {"name":"spkmod_test","duration":3.0,"tracks":[{"name":"Bip001_L_Hand.position","times":[0,3.0],"values":[6.76223,-0.0,0.0,6.76223,-0.0,0.0],"type":"vector"},{"name":"Bip001_L_Hand.quaternion","times":[0.0,0.0333,0.0667,0.1,0.1333,0.1667,0.2,0.2333,0.2667,0.3,0.3333,0.3667,0.4,0.4333,0.4667,0.5,0.5333,0.5667,0.6,0.6333,0.6667,0.7,0.7333,0.7667,0.8,0.8333,0.8667,0.9,0.9333,0.9667,1.0,1.0333,1.0667,1.1,1.1333,1.1667,1.2,1.2333,1.2667,1.3,1.3333,1.3667,1.4,1.4333,1.4667,1.5,1.5333,1.5667,1.6,1.6333,1.6667,1.7,1.7333,1.7667,1.8,1.8333,1.8667,1.9,1.9333,1.9667,2.0,2.0333,2.0667,2.1,2.1333,2.1667,2.2,2.2333,2.2667,2.3,2.3333,2.3667,2.4,2.4333,2.4667,2.5,2.5333,2.5667,2.6,2.6333,2.6667,2.7,2.7333,2.7667,2.8,2.8333,2.8667,2.9,2.9333,2.9667,3.0],"values":[-0.797,0.0663,-0.03402,0.59937,-0.79692,0.06628,-0.034,0.59948,-0.79684,0.06625,-0.03398,0.59959,-0.79676,0.06623,-0.03396,0.5997,-0.79667,0.06622,-0.03392,0.59981,-0.79659,0.06623,-0.03385,0.59992,-0.79651,0.06626,-0.03377,0.60004,-0.79642,0.06625,-0.0336,0.60016,-0.79634,0.06622,-0.03338,0.60028,-0.79626,0.0662,-0.03311,0.60041,-0.79618,0.06616,-0.03276,0.60054,-0.7961,0.06611,-0.03233,0.60067,-0.79602,0.06606,-0.03182,0.60081,-0.79594,0.066,-0.03121,0.60096,-0.79586,0.06592,-0.03051,0.60111,-0.79594,0.06584,-0.02968,0.60105,-0.79602,0.06575,-0.02874,0.601,-0.79611,0.06564,-0.02767,0.60095,-0.79619,0.06551,-0.02647,0.60091,-0.79627,0.06537,-0.02514,0.60087,-0.79636,0.06521,-0.02366,0.60083,-0.79644,0.06502,-0.02202,0.6008,-0.79653,0.06482,-0.02023,0.60078,-0.79661,0.0646,-0.01826,0.60075,-0.7967,0.06436,-0.01612,0.60073,-0.79678,0.06409,-0.0138,0.6007,-0.79686,0.06379,-0.01127,0.60067,-0.79695,0.06348,-0.00856,0.60064,-0.79705,0.06276,-0.00479,0.60062,-0.7972,0.06132,0.00074,0.60059,-0.79737,0.05925,0.00776,0.60052,-0.79756,0.05666,0.01606,0.60036,-0.79775,0.05363,0.02542,0.60006,-0.79793,0.05026,0.03557,0.5996,-0.79834,0.04661,0.0463,0.59861,-0.79873,0.04278,0.05737,0.59742,-0.79908,0.03888,0.06849,0.59604,-0.7994,0.03499,0.07944,0.59449,-0.79931,0.03124,0.08998,0.59332,-0.79919,0.0277,0.09985,0.59208,-0.79906,0.02445,0.10883,0.59082,-0.79892,0.02157,0.11671,0.58962,-0.79878,0.01918,0.12322,0.58856,-0.79865,0.01736,0.12815,0.58774,-0.79855,0.0162,0.13128,0.58722,-0.79847,0.0158,0.13237,0.58708,-0.79843,0.01609,0.13164,0.5873,-0.79841,0.01688,0.12952,0.58777,-0.79841,0.01812,0.12614,0.58847,-0.79843,0.01977,0.12163,0.58935,-0.79844,0.02177,0.1161,0.59037,-0.79846,0.02407,0.10969,0.59148,-0.79848,0.02663,0.10252,0.59263,-0.79849,0.02938,0.09469,0.59379,-0.79848,0.03229,0.08638,0.59492,-0.79846,0.03529,0.07768,0.59598,-0.79841,0.03835,0.06872,0.59695,-0.79835,0.04141,0.05966,0.5978,-0.79827,0.04442,0.05062,0.59853,-0.79816,0.04735,0.04171,0.59913,-0.79805,0.05013,0.03311,0.59959,-0.79792,0.05272,0.02492,0.59993,-0.79779,0.05508,0.01726,0.60017,-0.7977,0.05714,0.0103,0.60025,-0.79762,0.05887,0.00414,0.60026,-0.79755,0.06021,-0.0011,0.60023,-0.79751,0.06111,-0.00526,0.60018,-0.79748,0.06175,-0.00871,0.60012,-0.79744,0.06233,-0.01187,0.60005,-0.79741,0.06286,-0.01475,0.59998,-0.79738,0.06334,-0.01736,0.5999,-0.79734,0.06378,-0.01974,0.59982,-0.79731,0.06417,-0.02187,0.59975,-0.79728,0.06451,-0.02377,0.59967,-0.79726,0.06482,-0.02547,0.59961,-0.79723,0.06509,-0.02697,0.59955,-0.79721,0.06533,-0.02828,0.59949,-0.79718,0.06553,-0.02942,0.59945,-0.79716,0.0657,-0.03039,0.59941,-0.79714,0.06585,-0.03122,0.59938,-0.79713,0.06597,-0.03191,0.59935,-0.79711,0.06606,-0.03247,0.59933,-0.79709,0.06614,-0.03293,0.59932,-0.79708,0.0662,-0.03328,0.59931,-0.79707,0.06624,-0.03355,0.59931,-0.79706,0.06625,-0.03373,0.59931,-0.79704,0.06629,-0.03387,0.59932,-0.79703,0.06627,-0.03394,0.59933,-0.79702,0.06627,-0.03398,0.59934,-0.79701,0.06628,-0.034,0.59935,-0.797,0.0663,-0.03402,0.59937],"type":"quaternion"},{"name":"Bip001_Spine1.position","times":[0,3.0],"values":[6.15067,-0.00514,-0.0,6.15067,-0.00514,-0.0],"type":"vector"},{"name":"Bip001_Spine1.quaternion","times":[0,3.0],"values":[-0.00047,-0.02141,-0.12956,-0.99134,-0.00047,-0.02141,-0.12956,-0.99134],"type":"quaternion"},{"name":"Bip001_L_Foot.position","times":[0,3.0],"values":[6.87612,-0.0,0.0,6.87612,-0.0,0.0],"type":"vector"},{"name":"Bip001_L_Foot.quaternion","times":[0,3.0],"values":[0.11022,-0.03786,-0.01236,0.99311,0.11022,-0.03786,-0.01236,0.99311],"type":"quaternion"},{"name":"Bip001_R_Toe0.position","times":[0,3.0],"values":[2.68983,5.1788,-1e-05,2.68983,5.1788,-1e-05],"type":"vector"},{"name":"Bip001_R_Toe0.quaternion","times":[0,3.0],"values":[0.15083,0.19969,-0.73604,-0.62899,0.15083,0.19969,-0.73604,-0.62899],"type":"quaternion"},{"name":"Bip001_R_Thigh.position","times":[0,3.0],"values":[-3.54626,0.00492,-5.60983,-3.54626,0.00492,-5.60983],"type":"vector"},{"name":"Bip001_R_Thigh.quaternion","times":[0.0,0.0333,0.0667,0.1,0.1333,0.1667,0.2,0.2333,0.2667,0.3,0.3333,0.3667,0.4,0.4333,0.4667,0.5,0.5333,0.5667,0.6,0.6333,0.6667,0.7,0.7333,0.7667,0.8,0.8333,0.8667,0.9,0.9333,0.9667,1.0,1.0333,1.0667,1.1,1.1333,1.1667,1.2,1.2333,1.2667,1.3,1.3333,1.3667,1.4,1.4333,1.4667,1.5,1.5333,1.5667,1.6,1.6333,1.6667,1.7,1.7333,1.7667,1.8,1.8333,1.8667,1.9,1.9333,1.9667,2.0,2.0333,2.0667,2.1,2.1333,2.1667,2.2,2.2333,2.2667,2.3,2.3333,2.3667,2.4,2.4333,2.4667,2.5,2.5333,2.5667,2.6,2.6333,2.6667,2.7,2.7333,2.7667,2.8,2.8333,2.8667,2.9,2.9333,2.9667,3.0],"values":[0.12196,0.83576,-0.50882,0.16654,0.12173,0.83596,-0.50868,0.16615,0.12112,0.83631,-0.50864,0.16492,0.12016,0.83682,-0.50868,0.16292,0.11885,0.83746,-0.50881,0.16016,0.11721,0.83823,-0.50901,0.15668,0.11522,0.83926,-0.50901,0.15256,0.11293,0.84039,-0.50907,0.1478,0.11034,0.84161,-0.50916,0.14241,0.10748,0.84295,-0.50917,0.13648,0.10436,0.84436,-0.50919,0.13001,0.10098,0.84584,-0.50914,0.12302,0.09738,0.84734,-0.50909,0.11558,0.09358,0.84887,-0.50897,0.10772,0.08957,0.85041,-0.50882,0.09944,0.0854,0.85192,-0.50861,0.09083,0.08107,0.85341,-0.50834,0.0819,0.07659,0.85485,-0.50801,0.07268,0.07201,0.85624,-0.50762,0.06325,0.06732,0.85754,-0.50716,0.05362,0.06255,0.85878,-0.50662,0.04382,0.05773,0.85991,-0.50604,0.03393,0.05287,0.86095,-0.50537,0.02398,0.04799,0.86188,-0.50465,0.01398,0.04312,0.86271,-0.50385,0.00402,0.03827,0.86341,-0.50301,-0.00587,0.03346,0.86402,-0.50211,-0.01568,0.02874,0.8645,-0.50118,-0.02532,0.0241,0.86489,-0.50018,-0.03476,0.01955,0.86516,-0.49918,-0.044,0.01516,0.86535,-0.49814,-0.05294,0.01091,0.86543,-0.49711,-0.06157,0.00682,0.86545,-0.49604,-0.06987,0.00292,0.86538,-0.49504,-0.07775,-0.00076,0.86527,-0.49402,-0.08521,-0.00422,0.86512,-0.493,-0.09222,-0.00744,0.86489,-0.4921,-0.09872,-0.01039,0.86466,-0.49123,-0.10467,-0.01306,0.86443,-0.49039,-0.11007,-0.01542,0.86422,-0.48959,-0.11485,-0.01751,0.86384,-0.4892,-0.11899,-0.01927,0.8635,-0.48887,-0.12246,-0.02067,0.86322,-0.48862,-0.12521,-0.02169,0.863,-0.48845,-0.12722,-0.02235,0.86284,-0.48837,-0.12844,-0.02255,0.86276,-0.48839,-0.12887,-0.02232,0.86277,-0.48851,-0.12839,-0.02161,0.86287,-0.48875,-0.12697,-0.02046,0.86304,-0.48908,-0.12467,-0.01888,0.86328,-0.48951,-0.12153,-0.0169,0.86358,-0.49003,-0.11757,-0.01454,0.86392,-0.49061,-0.11287,-0.01182,0.86428,-0.49125,-0.10745,-0.00876,0.86467,-0.49194,-0.10133,-0.0054,0.86505,-0.49266,-0.0946,-0.00178,0.86522,-0.49374,-0.08727,0.00212,0.86536,-0.49482,-0.07938,0.00625,0.86545,-0.4959,-0.07101,0.0106,0.86544,-0.49703,-0.06219,0.01516,0.86535,-0.49814,-0.05293,0.01988,0.86514,-0.49926,-0.04334,0.02475,0.86484,-0.50032,-0.03344,0.02975,0.8644,-0.50138,-0.02325,0.03483,0.86386,-0.50237,-0.01288,0.03999,0.86317,-0.50332,-0.00236,0.04521,0.86237,-0.5042,0.0083,0.05043,0.86142,-0.50502,0.01898,0.05564,0.86037,-0.50575,0.02966,0.06084,0.85919,-0.50643,0.04031,0.06597,0.85791,-0.50701,0.05083,0.07101,0.85652,-0.50753,0.06119,0.07595,0.85505,-0.50796,0.07136,0.08075,0.85352,-0.50832,0.08125,0.0854,0.85192,-0.50861,0.09082,0.08987,0.8503,-0.50883,0.10006,0.09413,0.84865,-0.509,0.10886,0.09817,0.84702,-0.5091,0.1172,0.10197,0.8454,-0.50917,0.12507,0.10549,0.84386,-0.50917,0.13237,0.10874,0.84236,-0.50918,0.13908,0.11167,0.84098,-0.50912,0.14518,0.11428,0.8397,-0.50909,0.15059,0.11653,0.83861,-0.50896,0.15529,0.11842,0.83764,-0.50889,0.15923,0.11995,0.83682,-0.50891,0.16236,0.12102,0.83634,-0.50871,0.16467,0.12168,0.83602,-0.5086,0.16609,0.12192,0.83588,-0.50862,0.16657,0.12193,0.83584,-0.50868,0.16656,0.12195,0.8358,-0.50875,0.16655,0.12196,0.83576,-0.50882,0.16654],"type":"quaternion"},{"name":"Bip001_Neck.position","times":[0,3.0],"values":[6.43165,-0.00146,0.0,6.43165,-0.00146,0.0],"type":"vector"},{"name":"Bip001_Neck.quaternion","times":[0,3.0],"values":[-0.05174,0.13765,-0.40323,0.90321,-0.05174,0.13765,-0.40323,0.90321],"type":"quaternion"},{"name":"Bip001_L_UpperArm.position","times":[0,3.0],"values":[4.50134,-0.0,0.0,4.50134,-0.0,0.0],"type":"vector"},{"name":"Bip001_L_UpperArm.quaternion","times":[0.0,0.0333,0.0667,0.1,0.1333,0.1667,0.2,0.2333,0.2667,0.3,0.3333,0.3667,0.4,0.4333,0.4667,0.5,0.5333,0.5667,0.6,0.6333,0.6667,0.7,0.7333,0.7667,0.8,0.8333,0.8667,0.9,0.9333,0.9667,1.0,1.0333,1.0667,1.1,1.1333,1.1667,1.2,1.2333,1.2667,1.3,1.3333,1.3667,1.4,1.4333,1.4667,1.5,1.5333,1.5667,1.6,1.6333,1.6667,1.7,1.7333,1.7667,1.8,1.8333,1.8667,1.9,1.9333,1.9667,2.0,2.0333,2.0667,2.1,2.1333,2.1667,2.2,2.2333,2.2667,2.3,2.3333,2.3667,2.4,2.4333,2.4667,2.5,2.5333,2.5667,2.6,2.6333,2.6667,2.7,2.7333,2.7667,2.8,2.8333,2.8667,2.9,2.9333,2.9667,3.0],"values":[-0.64733,0.05748,-0.20703,0.73129,-0.64706,0.05789,-0.207,0.73152,-0.64671,0.0589,-0.20647,0.73189,-0.64627,0.0607,-0.20576,0.73233,-0.64575,0.0632,-0.20479,0.73286,-0.64513,0.06635,-0.20355,0.73347,-0.64414,0.07003,-0.20209,0.7344,-0.64304,0.0743,-0.2004,0.7354,-0.64184,0.07912,-0.19849,0.73647,-0.64042,0.08441,-0.19638,0.73768,-0.63888,0.09018,-0.19407,0.73894,-0.63716,0.09639,-0.19157,0.74029,-0.63532,0.10299,-0.1889,0.74167,-0.63333,0.10994,-0.18608,0.74309,-0.6312,0.11725,-0.18309,0.74453,-0.62893,0.12482,-0.17998,0.74597,-0.62654,0.13266,-0.17675,0.7474,-0.62402,0.14074,-0.17339,0.74881,-0.62138,0.14898,-0.16995,0.75021,-0.61866,0.15737,-0.16642,0.75154,-0.61579,0.16589,-0.16282,0.75284,-0.61288,0.17446,-0.15917,0.75406,-0.60986,0.18307,-0.15549,0.75524,-0.60681,0.19171,-0.15176,0.7563,-0.60369,0.20028,-0.14804,0.75732,-0.60048,0.20877,-0.14434,0.75829,-0.59732,0.21719,-0.14064,0.75911,-0.59412,0.22544,-0.137,0.75989,-0.59089,0.2335,-0.13343,0.76061,-0.58781,0.24139,-0.12988,0.76115,-0.58474,0.24901,-0.12644,0.76163,-0.5817,0.25634,-0.12312,0.76207,-0.57869,0.26338,-0.11993,0.76247,-0.57575,0.27005,-0.1169,0.76283,-0.57291,0.27635,-0.11403,0.76315,-0.5704,0.2823,-0.11126,0.76327,-0.56803,0.28779,-0.10869,0.76335,-0.56582,0.29283,-0.10632,0.76341,-0.56378,0.29739,-0.10418,0.76345,-0.56196,0.30142,-0.10228,0.76347,-0.56037,0.30491,-0.10063,0.76347,-0.55902,0.30784,-0.09924,0.76347,-0.55795,0.31016,-0.09814,0.76345,-0.55717,0.31186,-0.09733,0.76343,-0.55682,0.3127,-0.09654,0.76344,-0.55673,0.31299,-0.09627,0.76343,-0.5569,0.31271,-0.09651,0.76338,-0.55734,0.31188,-0.09726,0.76331,-0.55819,0.31019,-0.09804,0.76328,-0.55934,0.30788,-0.09911,0.76323,-0.56077,0.30496,-0.10047,0.76318,-0.56245,0.30149,-0.10209,0.76311,-0.56435,0.29747,-0.10396,0.76303,-0.56647,0.29292,-0.10608,0.76293,-0.56876,0.2879,-0.10841,0.76281,-0.57121,0.28242,-0.11096,0.76266,-0.5738,0.27649,-0.11371,0.76248,-0.5765,0.27017,-0.11663,0.76227,-0.57928,0.26347,-0.11972,0.76202,-0.58214,0.25641,-0.12297,0.76173,-0.58504,0.24906,-0.12634,0.7614,-0.58796,0.24142,-0.12983,0.76103,-0.59089,0.2335,-0.13343,0.76061,-0.59412,0.22544,-0.137,0.75989,-0.59732,0.21719,-0.14064,0.75911,-0.60048,0.20877,-0.14434,0.75829,-0.60369,0.20028,-0.14804,0.75732,-0.60681,0.19171,-0.15176,0.7563,-0.60986,0.18307,-0.15549,0.75524,-0.61288,0.17446,-0.15917,0.75406,-0.61579,0.16589,-0.16282,0.75284,-0.61866,0.15737,-0.16642,0.75154,-0.62138,0.14898,-0.16995,0.75021,-0.62402,0.14074,-0.17339,0.74881,-0.62654,0.13266,-0.17675,0.7474,-0.62893,0.12482,-0.17998,0.74597,-0.6312,0.11725,-0.18309,0.74453,-0.63333,0.10994,-0.18608,0.74309,-0.63532,0.10299,-0.1889,0.74167,-0.63716,0.09639,-0.19157,0.74029,-0.63888,0.09018,-0.19407,0.73894,-0.64042,0.08441,-0.19638,0.73768,-0.64184,0.07912,-0.19849,0.73647,-0.64307,0.07431,-0.2004,0.73538,-0.64419,0.07005,-0.20209,0.73435,-0.64506,0.06633,-0.20355,0.73353,-0.64584,0.06322,-0.20478,0.73278,-0.64652,0.06077,-0.20574,0.73211,-0.64688,0.05894,-0.20646,0.73174,-0.64714,0.05792,-0.20699,0.73144,-0.64733,0.05748,-0.20703,0.73129],"type":"quaternion"},{"name":"Bip001_L_Forearm.position","times":[0,3.0],"values":[7.47728,0.0,0.0,7.47728,0.0,0.0],"type":"vector"},{"name":"Bip001_L_Forearm.quaternion","times":[0.0,0.0333,0.0667,0.1,0.1333,0.1667,0.2,0.2333,0.2667,0.3,0.3333,0.3667,0.4,0.4333,0.4667,0.5,0.5333,0.5667,0.6,0.6333,0.6667,0.7,0.7333,0.7667,0.8,0.8333,0.8667,0.9,0.9333,0.9667,1.0,1.0333,1.0667,1.1,1.1333,1.1667,1.2,1.2333,1.2667,1.3,1.3333,1.3667,1.4,1.4333,1.4667,1.5,1.5333,1.5667,1.6,1.6333,1.6667,1.7,1.7333,1.7667,1.8,1.8333,1.8667,1.9,1.9333,1.9667,2.0,2.0333,2.0667,2.1,2.1333,2.1667,2.2,2.2333,2.2667,2.3,2.3333,2.3667,2.4,2.4333,2.4667,2.5,2.5333,2.5667,2.6,2.6333,2.6667,2.7,2.7333,2.7667,2.8,2.8333,2.8667,2.9,2.9333,2.9667,3.0],"values":[0.07306,0.03594,-0.07755,0.99366,0.0731,0.03604,-0.07739,0.99366,0.07313,0.03633,-0.07692,0.99369,0.07317,0.03681,-0.07614,0.99373,0.0732,0.03747,-0.07508,0.99378,0.07323,0.0383,-0.07374,0.99385,0.07326,0.03928,-0.07215,0.99392,0.07333,0.04041,-0.07031,0.99401,0.07339,0.04168,-0.06825,0.99409,0.07348,0.04308,-0.06597,0.99418,0.07355,0.04461,-0.0635,0.99427,0.07364,0.04625,-0.06083,0.99435,0.07374,0.04799,-0.058,0.99443,0.07384,0.04983,-0.05502,0.9945,0.07394,0.05175,-0.05188,0.99457,0.07405,0.05375,-0.04863,0.99462,0.07416,0.05582,-0.04526,0.99465,0.07427,0.05795,-0.04179,0.99468,0.07438,0.06012,-0.03825,0.99468,0.07449,0.06233,-0.03463,0.99467,0.0746,0.06458,-0.03096,0.99464,0.07472,0.06685,-0.02726,0.99459,0.07483,0.06912,-0.02353,0.99452,0.07494,0.07141,-0.01979,0.99443,0.07505,0.07369,-0.01606,0.99432,0.07516,0.07594,-0.01236,0.9942,0.07526,0.07819,-0.00868,0.99406,0.07536,0.08039,-0.00506,0.9939,0.07546,0.08255,-0.00152,0.99372,0.07556,0.08466,0.00196,0.99354,0.07565,0.08671,0.00533,0.99334,0.07573,0.08869,0.00859,0.99314,0.07582,0.0906,0.01173,0.99293,0.07589,0.09242,0.01472,0.99271,0.07597,0.09414,0.01756,0.9925,0.07603,0.09576,0.02023,0.99229,0.0761,0.09726,0.02271,0.99209,0.07615,0.09864,0.02499,0.99189,0.07621,0.0999,0.02707,0.99171,0.07625,0.10101,0.0289,0.99154,0.07629,0.10197,0.0305,0.99139,0.07632,0.10278,0.03184,0.99126,0.07635,0.10343,0.03291,0.99116,0.07634,0.1039,0.03369,0.99108,0.07638,0.10419,0.03417,0.99103,0.07631,0.1042,0.03435,0.99103,0.07628,0.10419,0.03418,0.99104,0.07629,0.1039,0.0337,0.99109,0.07635,0.10343,0.03291,0.99116,0.07632,0.10278,0.03184,0.99126,0.07629,0.10197,0.0305,0.99139,0.07625,0.10101,0.0289,0.99154,0.07621,0.0999,0.02707,0.99171,0.07615,0.09864,0.02499,0.99189,0.0761,0.09726,0.02271,0.99209,0.07603,0.09576,0.02023,0.99229,0.07597,0.09414,0.01756,0.9925,0.07589,0.09242,0.01472,0.99271,0.07582,0.0906,0.01173,0.99293,0.07573,0.08869,0.00859,0.99314,0.07565,0.08671,0.00533,0.99334,0.07556,0.08466,0.00196,0.99354,0.07546,0.08255,-0.00151,0.99372,0.07536,0.08039,-0.00506,0.9939,0.07526,0.07819,-0.00868,0.99406,0.07516,0.07594,-0.01236,0.9942,0.07505,0.07369,-0.01606,0.99432,0.07494,0.07141,-0.01979,0.99443,0.07483,0.06912,-0.02353,0.99452,0.07472,0.06685,-0.02726,0.99459,0.0746,0.06458,-0.03096,0.99464,0.07449,0.06233,-0.03463,0.99467,0.07438,0.06012,-0.03825,0.99468,0.07427,0.05795,-0.04179,0.99468,0.07416,0.05582,-0.04526,0.99465,0.07405,0.05375,-0.04863,0.99462,0.07394,0.05175,-0.05188,0.99457,0.07384,0.04983,-0.05502,0.9945,0.07374,0.04799,-0.058,0.99443,0.07364,0.04625,-0.06083,0.99435,0.07356,0.04461,-0.0635,0.99427,0.07347,0.04309,-0.06597,0.99418,0.0734,0.04168,-0.06825,0.99409,0.07332,0.04041,-0.07031,0.99401,0.07327,0.03928,-0.07215,0.99392,0.07321,0.0383,-0.07374,0.99385,0.07315,0.03747,-0.07507,0.99378,0.07313,0.03682,-0.07614,0.99373,0.07311,0.03634,-0.07691,0.99369,0.07309,0.03604,-0.07739,0.99366,0.07306,0.03594,-0.07755,0.99366],"type":"quaternion"},{"name":"Bip001_R_Foot.position","times":[0,3.0],"values":[6.87613,-0.0,0.0,6.87613,-0.0,0.0],"type":"vector"},{"name":"Bip001_R_Foot.quaternion","times":[0,3.0],"values":[0.35727,0.04815,-0.02193,0.9325,0.35727,0.04815,-0.02193,0.9325],"type":"quaternion"},{"name":"Bip001_R_UpperArm.position","times":[0,3.0],"values":[4.50134,0.0,-0.0,4.50134,0.0,-0.0],"type":"vector"},{"name":"Bip001_R_UpperArm.quaternion","times":[0.0,0.0333,0.0667,0.1,0.1333,0.1667,0.2,0.2333,0.2667,0.3,0.3333,0.3667,0.4,0.4333,0.4667,0.5,0.5333,0.5667,0.6,0.6333,0.6667,0.7,0.7333,0.7667,0.8,0.8333,0.8667,0.9,0.9333,0.9667,1.0,1.0333,1.0667,1.1,1.1333,1.1667,1.2,1.2333,1.2667,1.3,1.3333,1.3667,1.4,1.4333,1.4667,1.5,1.5333,1.5667,1.6,1.6333,1.6667,1.7,1.7333,1.7667,1.8,1.8333,1.8667,1.9,1.9333,1.9667,2.0,2.0333,2.0667,2.1,2.1333,2.1667,2.2,2.2333,2.2667,2.3,2.3333,2.3667,2.4,2.4333,2.4667,2.5,2.5333,2.5667,2.6,2.6333,2.6667,2.7,2.7333,2.7667,2.8,2.8333,2.8667,2.9,2.9333,2.9667,3.0],"values":[0.57971,0.02726,-0.22536,0.78256,0.57928,0.02654,-0.22525,0.78294,0.57878,0.02412,-0.22495,0.78347,0.57765,0.02014,-0.22446,0.78456,0.57608,0.0145,-0.22377,0.78603,0.57408,0.00717,-0.2229,0.78784,0.57164,-0.00181,-0.22184,0.78994,0.56876,-0.01243,-0.22059,0.79227,0.56542,-0.02469,-0.21915,0.79478,0.56161,-0.03843,-0.21751,0.79737,0.55733,-0.05356,-0.21566,0.8,0.55254,-0.06999,-0.21361,0.8026,0.54727,-0.08745,-0.21137,0.80509,0.54151,-0.10576,-0.20892,0.80742,0.53526,-0.12476,-0.20626,0.80956,0.52857,-0.1441,-0.20344,0.81146,0.52147,-0.16359,-0.20044,0.8131,0.51397,-0.18306,-0.19729,0.8145,0.50617,-0.20218,-0.19401,0.81564,0.49811,-0.22081,-0.19063,0.81657,0.48983,-0.23884,-0.18717,0.8173,0.48144,-0.25604,-0.18366,0.81788,0.47297,-0.27235,-0.18012,0.81834,0.46447,-0.28775,-0.17657,0.81871,0.45603,-0.3021,-0.17305,0.81904,0.44769,-0.3154,-0.16957,0.81936,0.43946,-0.32769,-0.16613,0.81969,0.43145,-0.3389,-0.16279,0.82006,0.42366,-0.34909,-0.15954,0.82049,0.41611,-0.3583,-0.15638,0.82099,0.40888,-0.3665,-0.15336,0.82157,0.40197,-0.37376,-0.15047,0.82224,0.39539,-0.38014,-0.14771,0.82301,0.38938,-0.38545,-0.14475,0.82393,0.38359,-0.3901,-0.14233,0.82487,0.37805,-0.39413,-0.14044,0.82584,0.37314,-0.39722,-0.13837,0.82695,0.3687,-0.39957,-0.1365,0.82812,0.36474,-0.40122,-0.13483,0.82935,0.36131,-0.40218,-0.13338,0.83061,0.35841,-0.4025,-0.13215,0.83191,0.35607,-0.40219,-0.13115,0.83322,0.35449,-0.40097,-0.13061,0.83457,0.35318,-0.39977,-0.12989,0.83581,0.35266,-0.39769,-0.12966,0.83706,0.35281,-0.39506,-0.12969,0.83824,0.35364,-0.39174,-0.13002,0.83939,0.35518,-0.38762,-0.13064,0.84055,0.3575,-0.38276,-0.13147,0.84167,0.36019,-0.37712,-0.13268,0.84287,0.36411,-0.37084,-0.13387,0.84379,0.36833,-0.36383,-0.1354,0.84476,0.37283,-0.35612,-0.13727,0.84577,0.3776,-0.34769,-0.13945,0.84681,0.38256,-0.33863,-0.1419,0.84784,0.38843,-0.32905,-0.14433,0.84854,0.3947,-0.31887,-0.14693,0.84908,0.40129,-0.30819,-0.14967,0.84946,0.40818,-0.29701,-0.15253,0.84965,0.41535,-0.28533,-0.15552,0.84964,0.42272,-0.27326,-0.1586,0.8494,0.43027,-0.26081,-0.16175,0.84893,0.43798,-0.24797,-0.16497,0.84822,0.44575,-0.23489,-0.16823,0.84725,0.45358,-0.22157,-0.17152,0.84602,0.46144,-0.20801,-0.17482,0.84454,0.46925,-0.19437,-0.17811,0.84279,0.477,-0.18064,-0.18138,0.8408,0.48466,-0.16686,-0.18462,0.83856,0.49216,-0.15317,-0.18779,0.83609,0.49949,-0.13957,-0.1909,0.83342,0.50664,-0.12609,-0.19394,0.83055,0.51354,-0.11288,-0.19687,0.82751,0.52018,-0.09994,-0.1997,0.82434,0.52657,-0.08731,-0.20243,0.82105,0.53263,-0.0751,-0.20503,0.81769,0.53839,-0.06335,-0.20749,0.81429,0.54382,-0.05207,-0.20983,0.81087,0.5489,-0.04137,-0.21201,0.80749,0.55362,-0.03127,-0.21405,0.80418,0.558,-0.0218,-0.21594,0.80096,0.56198,-0.01306,-0.21766,0.79789,0.56558,-0.00505,-0.21922,0.79501,0.5688,0.00219,-0.22061,0.79233,0.57162,0.00858,-0.22184,0.78991,0.57403,0.01411,-0.22289,0.78779,0.57604,0.01873,-0.22376,0.78597,0.57762,0.0224,-0.22445,0.78452,0.57877,0.02507,-0.22495,0.78345,0.57927,0.02677,-0.22525,0.78294,0.57971,0.02726,-0.22536,0.78256],"type":"quaternion"},{"name":"Bip001_Head.position","times":[0,3.0],"values":[2.93517,0.0,-0.0,2.93517,0.0,-0.0],"type":"vector"},{"name":"Bip001_Head.quaternion","times":[0,3.0],"values":[0.07605,-0.14727,0.22947,0.9591,0.07605,-0.14727,0.22947,0.9591],"type":"quaternion"},{"name":"Bip001_R_Hand.position","times":[0,3.0],"values":[6.76224,0.0,-0.0,6.76224,0.0,-0.0],"type":"vector"},{"name":"Bip001_R_Hand.quaternion","times":[0.0,0.0333,0.0667,0.1,0.1333,0.1667,0.2,0.2333,0.2667,0.3,0.3333,0.3667,0.4,0.4333,0.4667,0.5,0.5333,0.5667,0.6,0.6333,0.6667,0.7,0.7333,0.7667,0.8,0.8333,0.8667,0.9,0.9333,0.9667,1.0,1.0333,1.0667,1.1,1.1333,1.1667,1.2,1.2333,1.2667,1.3,1.3333,1.3667,1.4,1.4333,1.4667,1.5,1.5333,1.5667,1.6,1.6333,1.6667,1.7,1.7333,1.7667,1.8,1.8333,1.8667,1.9,1.9333,1.9667,2.0,2.0333,2.0667,2.1,2.1333,2.1667,2.2,2.2333,2.2667,2.3,2.3333,2.3667,2.4,2.4333,2.4667,2.5,2.5333,2.5667,2.6,2.6333,2.6667,2.7,2.7333,2.7667,2.8,2.8333,2.8667,2.9,2.9333,2.9667,3.0],"values":[0.769,0.03005,-0.1346,0.62419,0.7694,0.03004,-0.13367,0.6239,0.76983,0.03017,-0.13095,0.62394,0.77029,0.03041,-0.12658,0.62427,0.77127,0.03066,-0.12073,0.6242,0.77228,0.03099,-0.11349,0.6243,0.77348,0.03136,-0.10507,0.62426,0.77477,0.03178,-0.09556,0.62417,0.77611,0.03223,-0.0851,0.624,0.77744,0.03271,-0.07388,0.62374,0.77875,0.03322,-0.06203,0.62338,0.77995,0.03374,-0.04966,0.62295,0.78113,0.03426,-0.037,0.62233,0.78211,0.03479,-0.02417,0.6217,0.78306,0.03532,-0.01129,0.62084,0.78377,0.03583,0.00141,0.62002,0.78444,0.03632,0.0138,0.61898,0.78482,0.03679,0.02577,0.61809,0.78518,0.03723,0.03708,0.61704,0.78552,0.03764,0.04761,0.61586,0.78541,0.03798,0.05727,0.61515,0.78529,0.03828,0.06582,0.61442,0.78518,0.03854,0.07314,0.61373,0.78507,0.03874,0.0791,0.61312,0.78497,0.03889,0.08353,0.61265,0.78488,0.03899,0.0863,0.61236,0.78482,0.03901,0.08726,0.61231,0.78477,0.03899,0.08723,0.61238,0.78472,0.03897,0.08719,0.61245,0.78467,0.03894,0.08716,0.61252,0.78462,0.03892,0.08712,0.61259,0.78457,0.03889,0.08709,0.61266,0.78453,0.03883,0.08698,0.61274,0.78448,0.03876,0.08687,0.61282,0.78443,0.03866,0.08671,0.6129,0.78439,0.03854,0.08653,0.61299,0.78435,0.03839,0.08631,0.61309,0.78431,0.03821,0.08605,0.61319,0.78427,0.03801,0.08575,0.61329,0.78423,0.03777,0.08541,0.6134,0.78419,0.03749,0.08502,0.61352,0.78416,0.03718,0.08458,0.61364,0.78413,0.03682,0.08409,0.61377,0.78404,0.03641,0.08355,0.61398,0.78396,0.03596,0.08295,0.61419,0.78388,0.03545,0.08228,0.61441,0.78382,0.03489,0.08052,0.61476,0.78377,0.03426,0.07673,0.61534,0.78374,0.03358,0.07114,0.61609,0.78371,0.03288,0.06392,0.61695,0.78368,0.03215,0.05524,0.61786,0.78365,0.03141,0.04534,0.61875,0.7836,0.03068,0.0344,0.61955,0.78353,0.02996,0.02258,0.62021,0.78344,0.02926,0.01015,0.6207,0.78303,0.02859,-0.0027,0.62133,0.78258,0.02795,-0.01581,0.62172,0.78211,0.02736,-0.02889,0.62187,0.78135,0.02684,-0.04177,0.62211,0.78057,0.02638,-0.05426,0.62215,0.77964,0.02602,-0.0661,0.62219,0.77869,0.02575,-0.0771,0.62212,0.77771,0.02559,-0.08709,0.62204,0.77673,0.02555,-0.09581,0.62197,0.77587,0.02564,-0.10309,0.62188,0.77503,0.02589,-0.10874,0.62196,0.77445,0.02628,-0.11255,0.62199,0.77388,0.02675,-0.11525,0.62218,0.77332,0.02718,-0.11773,0.62239,0.77287,0.02756,-0.11998,0.62251,0.77242,0.02791,-0.12202,0.62265,0.77198,0.02823,-0.12387,0.62282,0.77164,0.0285,-0.12552,0.6229,0.7713,0.02875,-0.12699,0.62301,0.77097,0.02898,-0.1283,0.62314,0.77064,0.02918,-0.12944,0.6233,0.77045,0.02934,-0.13044,0.62332,0.77026,0.02947,-0.1313,0.62337,0.77007,0.02959,-0.13204,0.62344,0.76989,0.0297,-0.13265,0.62353,0.76971,0.02979,-0.13316,0.62364,0.76953,0.02987,-0.13357,0.62377,0.76936,0.02993,-0.13389,0.62391,0.76931,0.02995,-0.13412,0.62392,0.76926,0.03,-0.13432,0.62394,0.76922,0.02996,-0.1344,0.62397,0.76918,0.02998,-0.13444,0.62401,0.76913,0.03,-0.13448,0.62406,0.76909,0.03001,-0.13452,0.6241,0.76905,0.03003,-0.13456,0.62415,0.769,0.03005,-0.1346,0.62419],"type":"quaternion"},{"name":"Bip001_L_Toe0.position","times":[0,3.0],"values":[2.69013,5.17864,0.0,2.69013,5.17864,0.0],"type":"vector"},{"name":"Bip001_L_Toe0.quaternion","times":[0,3.0],"values":[0.13823,0.07341,-0.81836,-0.55299,0.13823,0.07341,-0.81836,-0.55299],"type":"quaternion"},{"name":"Bip001_R_Calf.position","times":[0,3.0],"values":[7.34344,0.0,-0.0,7.34344,0.0,-0.0],"type":"vector"},{"name":"Bip001_R_Calf.quaternion","times":[0,3.0],"values":[0.03512,0.00013,0.06568,0.99722,0.03512,0.00013,0.06568,0.99722],"type":"quaternion"},{"name":"Bip001_L_Clavicle.position","times":[0,3.0],"values":[5.39143,0.00134,4.54294,5.39143,0.00134,4.54294],"type":"vector"},{"name":"Bip001_L_Clavicle.quaternion","times":[0.0,0.0333,0.0667,0.1,0.1333,0.1667,0.2,0.2333,0.2667,0.3,0.3333,0.3667,0.4,0.4333,0.4667,0.5,0.5333,0.5667,0.6,0.6333,0.6667,0.7,0.7333,0.7667,0.8,0.8333,0.8667,0.9,0.9333,0.9667,1.0,1.0333,1.0667,1.1,1.1333,1.1667,1.2,1.2333,1.2667,1.3,1.3333,1.3667,1.4,1.4333,1.4667,1.5,1.5333,1.5667,1.6,1.6333,1.6667,1.7,1.7333,1.7667,1.8,1.8333,1.8667,1.9,1.9333,1.9667,2.0,2.0333,2.0667,2.1,2.1333,2.1667,2.2,2.2333,2.2667,2.3,2.3333,2.3667,2.4,2.4333,2.4667,2.5,2.5333,2.5667,2.6,2.6333,2.6667,2.7,2.7333,2.7667,2.8,2.8333,2.8667,2.9,2.9333,2.9667,3.0],"values":[0.72195,-0.2511,0.62859,-0.14356,0.72171,-0.25077,0.62905,-0.14334,0.72096,-0.25046,0.63003,-0.14334,0.71976,-0.24969,0.63177,-0.14308,0.7181,-0.24863,0.63415,-0.14272,0.71601,-0.2473,0.63714,-0.14226,0.7135,-0.2457,0.64068,-0.14171,0.71059,-0.24385,0.64475,-0.14107,0.70727,-0.24176,0.64932,-0.14035,0.70359,-0.23944,0.65434,-0.13954,0.69955,-0.23691,0.65976,-0.13866,0.69514,-0.23415,0.66558,-0.1377,0.69041,-0.23122,0.67171,-0.13666,0.68536,-0.22809,0.67814,-0.13556,0.68,-0.22479,0.68484,-0.1344,0.67436,-0.22134,0.69175,-0.13317,0.66846,-0.21774,0.69883,-0.13189,0.66229,-0.21401,0.70607,-0.13055,0.65592,-0.21017,0.71339,-0.12917,0.64934,-0.20622,0.72077,-0.12775,0.64257,-0.20219,0.7282,-0.12628,0.63558,-0.19825,0.73561,-0.12495,0.62865,-0.19395,0.74296,-0.12328,0.62131,-0.19007,0.75031,-0.12205,0.61412,-0.18587,0.75749,-0.1205,0.60713,-0.18139,0.76447,-0.11864,0.59991,-0.17721,0.77136,-0.11709,0.59274,-0.17309,0.77804,-0.11555,0.58565,-0.16903,0.7845,-0.11403,0.57865,-0.16503,0.79074,-0.11253,0.57181,-0.16115,0.7967,-0.11106,0.56515,-0.15739,0.80238,-0.10963,0.55869,-0.15375,0.80778,-0.10825,0.5525,-0.15027,0.81285,-0.10693,0.54661,-0.14698,0.81759,-0.10567,0.54102,-0.14386,0.822,-0.10448,0.53582,-0.14097,0.82604,-0.10337,0.53102,-0.13831,0.82971,-0.10234,0.52664,-0.13589,0.83301,-0.10141,0.52274,-0.13374,0.83591,-0.10058,0.51935,-0.13188,0.8384,-0.09986,0.5165,-0.13031,0.84048,-0.09925,0.51422,-0.12906,0.84212,-0.09876,0.51256,-0.12815,0.84331,-0.09841,0.51197,-0.12652,0.84377,-0.09971,0.51151,-0.12609,0.84404,-0.10027,0.51197,-0.12652,0.84377,-0.09971,0.51256,-0.12815,0.84331,-0.09841,0.51422,-0.12906,0.84212,-0.09876,0.5165,-0.13031,0.84048,-0.09925,0.51935,-0.13188,0.8384,-0.09986,0.52274,-0.13374,0.83591,-0.10058,0.52664,-0.13589,0.83301,-0.10141,0.53102,-0.13831,0.82971,-0.10234,0.53582,-0.14097,0.82604,-0.10337,0.54102,-0.14386,0.822,-0.10448,0.54661,-0.14698,0.81759,-0.10567,0.5525,-0.15027,0.81285,-0.10693,0.55869,-0.15375,0.80778,-0.10825,0.56515,-0.15739,0.80238,-0.10963,0.57181,-0.16115,0.7967,-0.11106,0.57865,-0.16503,0.79074,-0.11253,0.58565,-0.16903,0.7845,-0.11403,0.59274,-0.17309,0.77804,-0.11555,0.59991,-0.17721,0.77136,-0.11709,0.60713,-0.18139,0.76447,-0.11864,0.61423,-0.18572,0.75746,-0.12034,0.62151,-0.18976,0.75026,-0.12174,0.62846,-0.19426,0.74299,-0.12359,0.63549,-0.1984,0.73562,-0.12511,0.64257,-0.20219,0.7282,-0.12628,0.64934,-0.20622,0.72077,-0.12775,0.65592,-0.21017,0.71339,-0.12917,0.66229,-0.21401,0.70607,-0.13055,0.66846,-0.21774,0.69883,-0.13189,0.67436,-0.22134,0.69175,-0.13317,0.68,-0.22479,0.68484,-0.1344,0.68536,-0.22809,0.67814,-0.13556,0.69041,-0.23122,0.67171,-0.13666,0.69514,-0.23416,0.66558,-0.1377,0.69955,-0.23691,0.65976,-0.13866,0.70359,-0.23944,0.65434,-0.13954,0.70727,-0.24176,0.64932,-0.14035,0.71059,-0.24385,0.64475,-0.14107,0.7135,-0.2457,0.64068,-0.14171,0.71601,-0.2473,0.63714,-0.14226,0.7181,-0.24863,0.63415,-0.14272,0.71976,-0.24969,0.63177,-0.14308,0.72096,-0.25046,0.63003,-0.14334,0.72171,-0.25077,0.62905,-0.14334,0.72195,-0.2511,0.62859,-0.14356],"type":"quaternion"},{"name":"Bip001_R_Finger0.position","times":[0,3.0],"values":[3.81989,0.0,0.0,3.81989,0.0,0.0],"type":"vector"},{"name":"Bip001_R_Finger0.quaternion","times":[0,3.0],"values":[-0.05533,0.01991,0.20676,0.97662,-0.05533,0.01991,0.20676,0.97662],"type":"quaternion"},{"name":"Bip001_L_Thigh.position","times":[0,3.0],"values":[-3.54625,0.00488,5.60984,-3.54625,0.00488,5.60984],"type":"vector"},{"name":"Bip001_L_Thigh.quaternion","times":[0.0,0.0333,0.0667,0.1,0.1333,0.1667,0.2,0.2333,0.2667,0.3,0.3333,0.3667,0.4,0.4333,0.4667,0.5,0.5333,0.5667,0.6,0.6333,0.6667,0.7,0.7333,0.7667,0.8,0.8333,0.8667,0.9,0.9333,0.9667,1.0,1.0333,1.0667,1.1,1.1333,1.1667,1.2,1.2333,1.2667,1.3,1.3333,1.3667,1.4,1.4333,1.4667,1.5,1.5333,1.5667,1.6,1.6333,1.6667,1.7,1.7333,1.7667,1.8,1.8333,1.8667,1.9,1.9333,1.9667,2.0,2.0333,2.0667,2.1,2.1333,2.1667,2.2,2.2333,2.2667,2.3,2.3333,2.3667,2.4,2.4333,2.4667,2.5,2.5333,2.5667,2.6,2.6333,2.6667,2.7,2.7333,2.7667,2.8,2.8333,2.8667,2.9,2.9333,2.9667,3.0],"values":[0.143,0.89872,0.36366,-0.19901,0.14287,0.89882,0.36372,-0.19855,0.14242,0.89914,0.36381,-0.19722,0.14166,0.89969,0.36393,-0.19508,0.1406,0.90043,0.36407,-0.19215,0.13926,0.90135,0.36422,-0.18845,0.13768,0.90244,0.36439,-0.18404,0.13585,0.90367,0.36457,-0.17895,0.13378,0.90502,0.36475,-0.17319,0.13148,0.90648,0.36493,-0.16683,0.12898,0.90802,0.36511,-0.1599,0.12626,0.90962,0.36526,-0.1524,0.12336,0.91127,0.3654,-0.14442,0.12029,0.91293,0.36551,-0.13597,0.11705,0.9146,0.36559,-0.12706,0.11366,0.91625,0.36563,-0.1178,0.11014,0.91787,0.36563,-0.10818,0.10649,0.91943,0.36559,-0.09823,0.10276,0.9209,0.36555,-0.08803,0.09893,0.92229,0.36547,-0.07762,0.09502,0.92359,0.36533,-0.067,0.09106,0.92478,0.36514,-0.05629,0.08706,0.92585,0.36489,-0.04549,0.08303,0.92681,0.36459,-0.03462,0.079,0.92764,0.36424,-0.0238,0.07499,0.92834,0.36386,-0.01303,0.07099,0.92891,0.36343,-0.00234,0.06706,0.92935,0.36296,0.00817,0.06319,0.92967,0.36245,0.01847,0.05939,0.92988,0.36191,0.02857,0.05571,0.92998,0.36135,0.03834,0.05214,0.92997,0.36076,0.04777,0.0487,0.92988,0.36016,0.05686,0.04543,0.92971,0.35955,0.06549,0.04233,0.92948,0.35896,0.07366,0.0394,0.92919,0.35838,0.08135,0.03669,0.92886,0.35782,0.08847,0.03419,0.92851,0.3573,0.09501,0.03193,0.92821,0.35668,0.10093,0.02994,0.92791,0.35611,0.10618,0.02821,0.92763,0.3556,0.11072,0.02676,0.92738,0.35516,0.11454,0.0256,0.92717,0.3548,0.11756,0.02476,0.92701,0.35452,0.11977,0.02426,0.92692,0.35434,0.12113,0.02405,0.9269,0.35426,0.12158,0.02424,0.92696,0.35429,0.12102,0.02487,0.92709,0.35444,0.11938,0.02591,0.92731,0.35469,0.11674,0.02733,0.92758,0.35504,0.11313,0.02906,0.9279,0.35549,0.10858,0.03113,0.92824,0.35602,0.10317,0.0335,0.92861,0.35661,0.09695,0.03616,0.92896,0.35726,0.08994,0.03909,0.92929,0.35796,0.08223,0.04227,0.92957,0.35868,0.07386,0.04568,0.9298,0.35943,0.06486,0.04929,0.92994,0.36018,0.05533,0.05308,0.92998,0.36092,0.0453,0.05705,0.92995,0.36156,0.03479,0.06114,0.9298,0.36217,0.02392,0.06534,0.92951,0.36274,0.01274,0.06965,0.92907,0.36327,0.00125,0.07401,0.92849,0.36376,-0.01041,0.07841,0.92775,0.36419,-0.0222,0.08284,0.92685,0.36458,-0.03411,0.08725,0.9258,0.36491,-0.046,0.09164,0.92461,0.36517,-0.05785,0.09598,0.92328,0.36538,-0.06962,0.10024,0.92182,0.36551,-0.08119,0.10441,0.92026,0.36558,-0.09253,0.10847,0.91861,0.3656,-0.10362,0.11238,0.91686,0.36561,-0.11432,0.11615,0.91506,0.36558,-0.12461,0.11974,0.91323,0.3655,-0.13449,0.12314,0.9114,0.36538,-0.14382,0.12632,0.9096,0.36523,-0.15259,0.12929,0.90784,0.36505,-0.16078,0.132,0.90616,0.36486,-0.16829,0.13445,0.90459,0.36466,-0.17509,0.13663,0.90315,0.36446,-0.18115,0.13851,0.90188,0.36426,-0.1864,0.1401,0.90078,0.36408,-0.1908,0.14135,0.8999,0.36392,-0.19431,0.14225,0.89925,0.36379,-0.19689,0.14282,0.89886,0.36369,-0.19847,0.14302,0.89872,0.36367,-0.199,0.14301,0.89872,0.36367,-0.199,0.14301,0.89872,0.36366,-0.19901,0.143,0.89872,0.36366,-0.19901,0.143,0.89872,0.36366,-0.19901],"type":"quaternion"},{"name":"Bip001_Pelvis.position","times":[0,3.0],"values":[4.45247,1.20285,-10.83182,4.45247,1.20285,-10.83182],"type":"vector"},{"name":"Bip001_Pelvis.quaternion","times":[0,3.0],"values":[0.0384,0.77839,0.62224,-0.0738,0.0384,0.77839,0.62224,-0.0738],"type":"quaternion"},{"name":"Bip001_R_Forearm.position","times":[0,3.0],"values":[7.47728,-0.0,-0.0,7.47728,-0.0,-0.0],"type":"vector"},{"name":"Bip001_R_Forearm.quaternion","times":[0.0,0.0333,0.0667,0.1,0.1333,0.1667,0.2,0.2333,0.2667,0.3,0.3333,0.3667,0.4,0.4333,0.4667,0.5,0.5333,0.5667,0.6,0.6333,0.6667,0.7,0.7333,0.7667,0.8,0.8333,0.8667,0.9,0.9333,0.9667,1.0,1.0333,1.0667,1.1,1.1333,1.1667,1.2,1.2333,1.2667,1.3,1.3333,1.3667,1.4,1.4333,1.4667,1.5,1.5333,1.5667,1.6,1.6333,1.6667,1.7,1.7333,1.7667,1.8,1.8333,1.8667,1.9,1.9333,1.9667,2.0,2.0333,2.0667,2.1,2.1333,2.1667,2.2,2.2333,2.2667,2.3,2.3333,2.3667,2.4,2.4333,2.4667,2.5,2.5333,2.5667,2.6,2.6333,2.6667,2.7,2.7333,2.7667,2.8,2.8333,2.8667,2.9,2.9333,2.9667,3.0],"values":[-0.0563,-0.03875,-0.08491,0.99404,-0.05635,-0.03873,-0.08463,0.99406,-0.05652,-0.03874,-0.08379,0.99412,-0.05679,-0.03876,-0.08243,0.99422,-0.05717,-0.0388,-0.08056,0.99435,-0.05763,-0.03883,-0.07822,0.99451,-0.05819,-0.03887,-0.07543,0.99469,-0.05883,-0.03891,-0.07221,0.99489,-0.05955,-0.03896,-0.06858,0.9951,-0.06035,-0.03901,-0.06458,0.99532,-0.06121,-0.03906,-0.06023,0.99554,-0.06213,-0.03912,-0.05554,0.99575,-0.06312,-0.03918,-0.05056,0.99595,-0.06415,-0.03924,-0.0453,0.99614,-0.06524,-0.0393,-0.03978,0.9963,-0.06636,-0.03937,-0.03405,0.99644,-0.06752,-0.03944,-0.02812,0.99654,-0.06872,-0.0395,-0.022,0.99661,-0.06993,-0.03957,-0.01575,0.99664,-0.07117,-0.03963,-0.00938,0.99663,-0.07243,-0.0397,-0.00289,0.99658,-0.07369,-0.03976,0.00364,0.99648,-0.07496,-0.03982,0.01021,0.99634,-0.07623,-0.03989,0.01681,0.99615,-0.07749,-0.03994,0.02338,0.99592,-0.07873,-0.04,0.0299,0.99564,-0.07997,-0.04006,0.03638,0.99533,-0.08118,-0.04011,0.04275,0.99497,-0.08237,-0.04016,0.04899,0.99459,-0.08353,-0.0402,0.05511,0.99417,-0.08464,-0.04025,0.06103,0.99373,-0.08572,-0.04029,0.06675,0.99326,-0.08676,-0.04033,0.07227,0.99279,-0.08774,-0.04036,0.07751,0.9923,-0.08867,-0.04039,0.08248,0.99182,-0.08955,-0.04042,0.08717,0.99134,-0.09036,-0.04045,0.09151,0.99087,-0.0911,-0.04047,0.09549,0.99043,-0.09178,-0.04049,0.09912,0.99001,-0.09237,-0.04051,0.10233,0.98962,-0.09289,-0.04053,0.10511,0.98928,-0.09332,-0.04054,0.10745,0.98899,-0.09367,-0.04055,0.10931,0.98875,-0.09392,-0.04056,0.11067,0.98858,-0.09401,-0.04055,0.11151,0.98847,-0.09412,-0.04059,0.11179,0.98843,-0.09401,-0.04055,0.11151,0.98847,-0.09392,-0.04056,0.11067,0.98858,-0.09367,-0.04055,0.10931,0.98875,-0.09332,-0.04054,0.10745,0.98899,-0.09289,-0.04053,0.10511,0.98928,-0.09237,-0.04051,0.10233,0.98962,-0.09178,-0.04049,0.09912,0.99001,-0.0911,-0.04047,0.09549,0.99043,-0.09036,-0.04045,0.09151,0.99087,-0.08955,-0.04042,0.08717,0.99134,-0.08867,-0.04039,0.08248,0.99182,-0.08774,-0.04036,0.07751,0.9923,-0.08676,-0.04033,0.07227,0.99279,-0.08572,-0.04029,0.06675,0.99326,-0.08464,-0.04025,0.06103,0.99373,-0.08353,-0.0402,0.05511,0.99417,-0.08237,-0.04016,0.04899,0.99459,-0.08118,-0.04011,0.04275,0.99497,-0.07997,-0.04006,0.03638,0.99533,-0.07873,-0.04,0.0299,0.99564,-0.07749,-0.03994,0.02338,0.99592,-0.07623,-0.03989,0.01681,0.99615,-0.07496,-0.03982,0.01021,0.99634,-0.07369,-0.03976,0.00364,0.99648,-0.07243,-0.0397,-0.00289,0.99658,-0.07117,-0.03963,-0.00938,0.99663,-0.06993,-0.03957,-0.01575,0.99664,-0.06872,-0.0395,-0.022,0.99661,-0.06752,-0.03944,-0.02812,0.99654,-0.06636,-0.03937,-0.03405,0.99644,-0.06524,-0.0393,-0.03978,0.9963,-0.06415,-0.03924,-0.0453,0.99614,-0.06312,-0.03918,-0.05056,0.99595,-0.06213,-0.03912,-0.05554,0.99575,-0.06121,-0.03906,-0.06023,0.99554,-0.06035,-0.03901,-0.06458,0.99532,-0.05955,-0.03896,-0.06858,0.9951,-0.05883,-0.03891,-0.07221,0.99489,-0.05819,-0.03887,-0.07543,0.99469,-0.05763,-0.03883,-0.07822,0.99451,-0.05717,-0.0388,-0.08057,0.99435,-0.05679,-0.03877,-0.08243,0.99422,-0.05652,-0.03875,-0.08379,0.99412,-0.05636,-0.03875,-0.08463,0.99406,-0.0563,-0.03875,-0.08491,0.99404],"type":"quaternion"},{"name":"Bip001_L_Finger0.position","times":[0,3.0],"values":[3.81989,-0.0,0.0,3.81989,-0.0,0.0],"type":"vector"},{"name":"Bip001_L_Finger0.quaternion","times":[0,3.0],"values":[0.054,-0.02201,0.20677,0.97665,0.054,-0.02201,0.20677,0.97665],"type":"quaternion"},{"name":"Bip001_R_Clavicle.position","times":[0,3.0],"values":[5.39143,0.00013,-4.54294,5.39143,0.00013,-4.54294],"type":"vector"},{"name":"Bip001_R_Clavicle.quaternion","times":[0.0,0.0333,0.0667,0.1,0.1333,0.1667,0.2,0.2333,0.2667,0.3,0.3333,0.3667,0.4,0.4333,0.4667,0.5,0.5333,0.5667,0.6,0.6333,0.6667,0.7,0.7333,0.7667,0.8,0.8333,0.8667,0.9,0.9333,0.9667,1.0,1.0333,1.0667,1.1,1.1333,1.1667,1.2,1.2333,1.2667,1.3,1.3333,1.3667,1.4,1.4333,1.4667,1.5,1.5333,1.5667,1.6,1.6333,1.6667,1.7,1.7333,1.7667,1.8,1.8333,1.8667,1.9,1.9333,1.9667,2.0,2.0333,2.0667,2.1,2.1333,2.1667,2.2,2.2333,2.2667,2.3,2.3333,2.3667,2.4,2.4333,2.4667,2.5,2.5333,2.5667,2.6,2.6333,2.6667,2.7,2.7333,2.7667,2.8,2.8333,2.8667,2.9,2.9333,2.9667,3.0],"values":[0.72171,-0.23336,-0.64338,0.10362,0.72148,-0.23295,-0.64376,0.10377,0.72099,-0.23334,-0.64426,0.1032,0.72011,-0.23358,-0.6452,0.10296,0.7189,-0.23396,-0.64645,0.1027,0.71738,-0.23425,-0.64812,0.10218,0.71556,-0.23467,-0.65006,0.10162,0.71346,-0.23509,-0.65233,0.10091,0.71108,-0.23559,-0.65485,0.10016,0.70845,-0.23612,-0.65763,0.09931,0.70558,-0.23671,-0.66064,0.09839,0.70247,-0.23734,-0.66387,0.0974,0.69915,-0.23798,-0.66729,0.09632,0.69563,-0.23868,-0.67087,0.09522,0.69192,-0.23936,-0.67462,0.09401,0.68802,-0.24017,-0.67847,0.09286,0.68399,-0.24091,-0.68245,0.09158,0.67982,-0.24159,-0.68655,0.09018,0.67542,-0.24267,-0.69062,0.08916,0.67094,-0.24366,-0.69479,0.088,0.66637,-0.24454,-0.69902,0.08671,0.66178,-0.24531,-0.70328,0.08529,0.65717,-0.24597,-0.70754,0.08374,0.65257,-0.24651,-0.71179,0.08206,0.64802,-0.24694,-0.71599,0.08028,0.64332,-0.24772,-0.72011,0.0789,0.63866,-0.24838,-0.72417,0.07741,0.63404,-0.24908,-0.72813,0.07601,0.62948,-0.24975,-0.73199,0.07462,0.625,-0.25039,-0.73574,0.07326,0.62062,-0.25101,-0.73935,0.07194,0.61638,-0.2516,-0.74282,0.07066,0.61227,-0.25216,-0.74614,0.06943,0.60834,-0.25268,-0.74928,0.06825,0.6046,-0.25317,-0.75224,0.06713,0.60106,-0.25363,-0.75501,0.06608,0.59776,-0.25405,-0.75756,0.0651,0.59473,-0.25443,-0.7599,0.0642,0.59196,-0.25478,-0.76201,0.06338,0.5895,-0.25508,-0.76387,0.06265,0.58736,-0.25534,-0.76548,0.06202,0.5856,-0.25551,-0.76682,0.06143,0.58412,-0.25573,-0.7679,0.06106,0.58348,-0.25542,-0.76856,0.06028,0.58351,-0.25431,-0.76885,0.0609,0.58362,-0.25419,-0.76882,0.06077,0.58373,-0.25407,-0.76878,0.06064,0.58392,-0.25494,-0.76842,0.05976,0.58478,-0.25501,-0.7677,0.06028,0.58593,-0.25515,-0.76672,0.06104,0.58736,-0.25534,-0.76548,0.06202,0.5895,-0.25508,-0.76387,0.06265,0.59196,-0.25478,-0.76201,0.06338,0.59473,-0.25443,-0.7599,0.0642,0.59776,-0.25405,-0.75756,0.0651,0.60106,-0.25363,-0.75501,0.06608,0.6046,-0.25317,-0.75224,0.06713,0.60834,-0.25268,-0.74928,0.06825,0.61227,-0.25216,-0.74614,0.06943,0.61638,-0.2516,-0.74282,0.07066,0.62062,-0.25101,-0.73935,0.07194,0.625,-0.25039,-0.73574,0.07326,0.62948,-0.24975,-0.73199,0.07462,0.63404,-0.24908,-0.72813,0.07601,0.63866,-0.24838,-0.72417,0.07741,0.64332,-0.24772,-0.72011,0.0789,0.64802,-0.24694,-0.71599,0.08028,0.65269,-0.24625,-0.71181,0.08178,0.65739,-0.24544,-0.70759,0.08317,0.66187,-0.24507,-0.70331,0.08503,0.66636,-0.24459,-0.69901,0.08675,0.67083,-0.24399,-0.69473,0.08836,0.67524,-0.2433,-0.6905,0.08982,0.67957,-0.24251,-0.68634,0.09115,0.68381,-0.24164,-0.68227,0.09235,0.68791,-0.24069,-0.67832,0.09341,0.69185,-0.2397,-0.67452,0.09436,0.69563,-0.23866,-0.67088,0.0952,0.69915,-0.23799,-0.66729,0.09634,0.70247,-0.23733,-0.66388,0.09738,0.70558,-0.23671,-0.66064,0.09839,0.70845,-0.23613,-0.65763,0.09931,0.71108,-0.23558,-0.65486,0.10015,0.71346,-0.2351,-0.65232,0.10093,0.71556,-0.23464,-0.65008,0.10159,0.71737,-0.23428,-0.6481,0.10221,0.7189,-0.23393,-0.64647,0.10267,0.72011,-0.23371,-0.64514,0.1031,0.72099,-0.23343,-0.64422,0.10329,0.72148,-0.23299,-0.64374,0.10381,0.72171,-0.23336,-0.64338,0.10362],"type":"quaternion"},{"name":"Bip001_L_Calf.position","times":[0,3.0],"values":[7.34344,-0.0,0.0,7.34344,-0.0,0.0],"type":"vector"},{"name":"Bip001_L_Calf.quaternion","times":[0,3.0],"values":[-0.1006,0.06596,0.08006,0.9895,-0.1006,0.06596,0.08006,0.9895],"type":"quaternion"},{"name":"Bip001_Spine.position","times":[0,3.0],"values":[3.54626,0.0,0.0,3.54626,0.0,0.0],"type":"vector"},{"name":"Bip001_Spine.quaternion","times":[0,3.0],"values":[-0.10605,-0.00608,-0.01396,0.99424,-0.10605,-0.00608,-0.01396,0.99424],"type":"quaternion"}],"blendMode":2500};
	// cacao_idle.fbx (action "Scene.001"; exported with Blender's default bone axes)
	emoteById("cocoa").anim = {"name":"spkmod_cocoa","duration":2.2333,"tracks":[{"name":"Bip001_Pelvis.quaternion","times":[0.0,0.0333,0.0667,0.1,0.1333,0.1667,0.2,0.2333,0.2667,0.3,0.3333,0.3667,0.4,0.4333,0.4667,0.5,0.5333,0.5667,0.6,0.6333,0.6667,0.7,0.7333,0.7667,0.8,0.8333,0.8667,0.9,0.9333,0.9667,1.0,1.0333,1.0667,1.1,1.1333,1.1667,1.2,1.2333,1.2667,1.3,1.3333,1.3667,1.4,1.4333,1.4667,1.5,1.5333,1.5667,1.6,1.6333,1.6667,1.7,1.7333,1.7667,1.8,1.8333,1.8667,1.9,1.9333,1.9667,2.0,2.0333,2.0667,2.1,2.1333,2.1667,2.2,2.2333],"values":[-0.5028,-0.50462,-0.48393,0.50829,-0.5028,-0.50462,-0.48393,0.50829,-0.50282,-0.5046,-0.48384,0.50838,-0.50284,-0.50458,-0.48376,0.50846,-0.50283,-0.50458,-0.48367,0.50855,-0.5028,-0.50461,-0.48354,0.50867,-0.50279,-0.50461,-0.48343,0.50879,-0.50282,-0.50458,-0.48334,0.50887,-0.50318,-0.50422,-0.48364,0.5086,-0.5029,-0.5045,-0.48328,0.50893,-0.50304,-0.50435,-0.48334,0.50889,-0.50316,-0.50423,-0.48336,0.50887,-0.50353,-0.50385,-0.48367,0.50858,-0.50337,-0.50401,-0.48345,0.50879,-0.50367,-0.50371,-0.48369,0.50856,-0.50357,-0.5038,-0.48353,0.50872,-0.5036,-0.50377,-0.48357,0.50868,-0.50357,-0.5038,-0.48359,0.50867,-0.50363,-0.50373,-0.48364,0.50862,-0.50355,-0.50381,-0.48351,0.50875,-0.50383,-0.50352,-0.48375,0.50853,-0.50394,-0.50341,-0.48375,0.50853,-0.50406,-0.50329,-0.48373,0.50855,-0.50419,-0.50315,-0.48373,0.50855,-0.50434,-0.50301,-0.48379,0.50851,-0.50451,-0.50283,-0.48387,0.50843,-0.50457,-0.50276,-0.48412,0.50819,-0.50461,-0.50272,-0.48435,0.50798,-0.50495,-0.50238,-0.48492,0.50744,-0.50439,-0.50294,-0.48458,0.50777,-0.5043,-0.50303,-0.48475,0.50761,-0.5039,-0.50343,-0.48458,0.50777,-0.50404,-0.50328,-0.48497,0.50741,-0.50374,-0.50357,-0.48495,0.50743,-0.50329,-0.50402,-0.48505,0.50733,-0.50283,-0.50448,-0.48511,0.50728,-0.50228,-0.50502,-0.48506,0.50733,-0.50211,-0.50519,-0.48479,0.50759,-0.50203,-0.50527,-0.48461,0.50777,-0.50215,-0.50514,-0.48465,0.50773,-0.50247,-0.50482,-0.4849,0.5075,-0.50292,-0.50437,-0.48527,0.50715,-0.50331,-0.50397,-0.48558,0.50685,-0.50385,-0.50343,-0.48602,0.50643,-0.50382,-0.50346,-0.48589,0.50657,-0.50392,-0.50335,-0.48596,0.5065,-0.50395,-0.50333,-0.48596,0.5065,-0.50389,-0.50338,-0.48588,0.50658,-0.50373,-0.50353,-0.48593,0.50654,-0.50361,-0.50365,-0.48606,0.50642,-0.50353,-0.50373,-0.48617,0.50632,-0.5035,-0.50376,-0.48626,0.50623,-0.50345,-0.5038,-0.48632,0.50618,-0.50334,-0.50391,-0.48634,0.50616,-0.50264,-0.5046,-0.4857,0.50677,-0.50322,-0.50402,-0.48635,0.50616,-0.50301,-0.50423,-0.4862,0.50631,-0.50279,-0.50444,-0.48605,0.50646,-0.50309,-0.50414,-0.48642,0.5061,-0.50293,-0.5043,-0.48632,0.5062,-0.5019,-0.50532,-0.48535,0.50713,-0.5018,-0.50541,-0.48532,0.50716,-0.50171,-0.5055,-0.4853,0.50719,-0.50234,-0.50487,-0.486,0.50652,-0.50233,-0.50488,-0.48601,0.50651,-0.50231,-0.50489,-0.48609,0.50644,-0.50229,-0.50491,-0.48621,0.50632,-0.50128,-0.50592,-0.4852,0.5073],"type":"quaternion"},{"name":"Bip001_Spine.quaternion","times":[0.0,0.0333,0.0667,0.1,0.1333,0.1667,0.2,0.2333,0.2667,0.3,0.3333,0.3667,0.4,0.4333,0.4667,0.5,0.5333,0.5667,0.6,0.6333,0.6667,0.7,0.7333,0.7667,0.8,0.8333,0.8667,0.9,0.9333,0.9667,1.0,1.0333,1.0667,1.1,1.1333,1.1667,1.2,1.2333,1.2667,1.3,1.3333,1.3667,1.4,1.4333,1.4667,1.5,1.5333,1.5667,1.6,1.6333,1.6667,1.7,1.7333,1.7667,1.8,1.8333,1.8667,1.9,1.9333,1.9667,2.0,2.0333,2.0667,2.1,2.1333,2.1667,2.2,2.2333],"values":[-0.02412,-0.02322,-0.00802,0.99941,-0.02414,-0.02322,-0.00802,0.99941,-0.02415,-0.0233,-0.0082,0.9994,-0.02417,-0.0233,-0.00837,0.9994,-0.02411,-0.0233,-0.00843,0.9994,-0.02411,-0.02331,-0.0085,0.9994,-0.02412,-0.02331,-0.00865,0.9994,-0.02413,-0.02331,-0.0088,0.9994,-0.02414,-0.02331,-0.00893,0.9994,-0.02409,-0.02331,-0.00909,0.9994,-0.02397,-0.02331,-0.00919,0.9994,-0.02389,-0.02332,-0.00926,0.9994,-0.02389,-0.02332,-0.0094,0.9994,-0.0239,-0.02332,-0.00963,0.9994,-0.0239,-0.02332,-0.00974,0.99939,-0.0239,-0.02332,-0.00964,0.9994,-0.0239,-0.02327,-0.00959,0.9994,-0.0239,-0.02319,-0.00958,0.9994,-0.0239,-0.02314,-0.00949,0.9994,-0.0239,-0.02309,-0.00942,0.9994,-0.0239,-0.0231,-0.00945,0.9994,-0.02377,-0.02317,-0.00957,0.9994,-0.02357,-0.02319,-0.00972,0.99941,-0.02335,-0.02322,-0.0099,0.99941,-0.02307,-0.02326,-0.0101,0.99941,-0.02264,-0.02332,-0.0104,0.99942,-0.02208,-0.02333,-0.0108,0.99943,-0.02147,-0.02333,-0.01109,0.99944,-0.02083,-0.02322,-0.01115,0.99945,-0.02014,-0.02307,-0.01126,0.99947,-0.01938,-0.02301,-0.01143,0.99948,-0.01859,-0.02297,-0.01153,0.9995,-0.01781,-0.02285,-0.01168,0.99951,-0.01704,-0.02271,-0.01203,0.99952,-0.01625,-0.02261,-0.01237,0.99954,-0.01548,-0.02252,-0.01242,0.99955,-0.01483,-0.02246,-0.0124,0.99956,-0.01436,-0.02245,-0.01254,0.99957,-0.01401,-0.02243,-0.01267,0.99957,-0.01379,-0.02239,-0.01248,0.99958,-0.01375,-0.02241,-0.0121,0.99958,-0.01392,-0.02253,-0.01175,0.99958,-0.01419,-0.02265,-0.01151,0.99958,-0.01451,-0.02274,-0.01146,0.99957,-0.01488,-0.02287,-0.01142,0.99956,-0.01537,-0.02305,-0.01131,0.99955,-0.01616,-0.02334,-0.01128,0.99953,-0.01721,-0.02378,-0.01118,0.99951,-0.01841,-0.02434,-0.01076,0.99948,-0.01955,-0.02487,-0.01006,0.99945,-0.02046,-0.02523,-0.00953,0.99943,-0.02108,-0.02548,-0.00924,0.99941,-0.02148,-0.02565,-0.00891,0.9994,-0.02168,-0.02577,-0.00843,0.9994,-0.02176,-0.02585,-0.00792,0.9994,-0.02181,-0.02588,-0.00757,0.9994,-0.02185,-0.02591,-0.00722,0.9994,-0.02183,-0.02594,-0.00689,0.9994,-0.02177,-0.02593,-0.00668,0.9994,-0.02174,-0.02592,-0.0065,0.99941,-0.02179,-0.02586,-0.00638,0.99941,-0.02185,-0.02582,-0.00622,0.99941,-0.0219,-0.02578,-0.00598,0.99941,-0.02198,-0.02577,-0.00615,0.99941,-0.02209,-0.02575,-0.00648,0.9994,-0.02223,-0.02573,-0.00645,0.9994,-0.02232,-0.02567,-0.0064,0.9994,-0.02239,-0.02561,-0.00665,0.9994],"type":"quaternion"},{"name":"Bip001_Spine1.quaternion","times":[0.0,0.0333,0.0667,0.1,0.1333,0.1667,0.2,0.2333,0.2667,0.3,0.3333,0.3667,0.4,0.4333,0.4667,0.5,0.5333,0.5667,0.6,0.6333,0.6667,0.7,0.7333,0.7667,0.8,0.8333,0.8667,0.9,0.9333,0.9667,1.0,1.0333,1.0667,1.1,1.1333,1.1667,1.2,1.2333,1.2667,1.3,1.3333,1.3667,1.4,1.4333,1.4667,1.5,1.5333,1.5667,1.6,1.6333,1.6667,1.7,1.7333,1.7667,1.8,1.8333,1.8667,1.9,1.9333,1.9667,2.0,2.0333,2.0667,2.1,2.1333,2.1667,2.2,2.2333],"values":[0.01515,0.03711,-0.03837,0.99846,0.01515,0.03708,-0.03838,0.99846,0.01528,0.03705,-0.03839,0.99846,0.0154,0.03701,-0.03848,0.99845,0.01549,0.03698,-0.03861,0.99845,0.01556,0.03692,-0.03872,0.99845,0.01561,0.03686,-0.03878,0.99845,0.01562,0.03681,-0.03887,0.99844,0.01557,0.03676,-0.03903,0.99844,0.01553,0.03673,-0.03921,0.99843,0.0155,0.0367,-0.03941,0.99843,0.01544,0.03667,-0.03958,0.99842,0.01536,0.03658,-0.03966,0.99843,0.01528,0.0365,-0.03976,0.99843,0.0152,0.03641,-0.03995,0.99842,0.01509,0.03631,-0.04018,0.99842,0.01496,0.03633,-0.04044,0.99841,0.01478,0.03634,-0.04077,0.9984,0.01462,0.03635,-0.04117,0.99838,0.01451,0.03636,-0.04155,0.99837,0.01443,0.03637,-0.04195,0.99835,0.01435,0.03638,-0.04229,0.99834,0.01433,0.03639,-0.04251,0.99833,0.01441,0.0364,-0.04264,0.99832,0.01452,0.03649,-0.04266,0.99832,0.01464,0.03661,-0.04269,0.99831,0.01478,0.03673,-0.04272,0.9983,0.01487,0.03682,-0.04294,0.99829,0.01483,0.03679,-0.04347,0.99827,0.01474,0.03675,-0.04407,0.99824,0.01471,0.03672,-0.04458,0.99822,0.01468,0.03661,-0.04507,0.9982,0.01464,0.03644,-0.04563,0.99819,0.0146,0.03626,-0.04625,0.99817,0.01451,0.03606,-0.04695,0.99814,0.01438,0.03583,-0.04783,0.99811,0.0143,0.03564,-0.04866,0.99808,0.01428,0.03553,-0.04933,0.99805,0.01434,0.03543,-0.04989,0.99802,0.01448,0.03534,-0.0503,0.998,0.01465,0.03534,-0.05048,0.99799,0.01475,0.03534,-0.05035,0.998,0.01477,0.03535,-0.04993,0.99802,0.0148,0.03536,-0.0494,0.99804,0.01483,0.03546,-0.04875,0.99807,0.01483,0.03562,-0.04787,0.99811,0.01481,0.03576,-0.04653,0.99817,0.01476,0.03589,-0.04461,0.99825,0.01471,0.03603,-0.04228,0.99835,0.01469,0.03612,-0.03999,0.99844,0.01469,0.03621,-0.03826,0.9985,0.01464,0.03621,-0.03718,0.99855,0.0146,0.03621,-0.0365,0.99857,0.01456,0.03621,-0.03607,0.99859,0.01455,0.0362,-0.03582,0.9986,0.01455,0.03619,-0.03567,0.9986,0.01458,0.03618,-0.0355,0.99861,0.01463,0.03617,-0.03535,0.99861,0.01473,0.03619,-0.03527,0.99861,0.01485,0.0362,-0.03527,0.99861,0.01489,0.03622,-0.03539,0.99861,0.01486,0.03624,-0.03561,0.9986,0.01479,0.03627,-0.03591,0.99859,0.01474,0.03629,-0.03613,0.99858,0.01469,0.03633,-0.03632,0.99857,0.01457,0.03637,-0.03661,0.99856,0.01439,0.03639,-0.03701,0.99855,0.01416,0.03641,-0.03743,0.99854],"type":"quaternion"},{"name":"Bip001_Neck.quaternion","times":[0.0,0.0333,0.0667,0.1,0.1333,0.1667,0.2,0.2333,0.2667,0.3,0.3333,0.3667,0.4,0.4333,0.4667,0.5,0.5333,0.5667,0.6,0.6333,0.6667,0.7,0.7333,0.7667,0.8,0.8333,0.8667,0.9,0.9333,0.9667,1.0,1.0333,1.0667,1.1,1.1333,1.1667,1.2,1.2333,1.2667,1.3,1.3333,1.3667,1.4,1.4333,1.4667,1.5,1.5333,1.5667,1.6,1.6333,1.6667,1.7,1.7333,1.7667,1.8,1.8333,1.8667,1.9,1.9333,1.9667,2.0,2.0333,2.0667,2.1,2.1333,2.1667,2.2,2.2333],"values":[0.04965,0.02024,0.07971,0.99538,0.04962,0.02023,0.07965,0.99538,0.0496,0.02012,0.07958,0.99539,0.04944,0.01999,0.07934,0.99542,0.04918,0.01983,0.07911,0.99545,0.04902,0.0197,0.07894,0.99548,0.04905,0.01964,0.07879,0.99549,0.04909,0.01953,0.07857,0.99551,0.04886,0.0193,0.07845,0.99553,0.04857,0.01909,0.07832,0.99556,0.04838,0.01894,0.07815,0.99559,0.04822,0.01873,0.07794,0.99562,0.04803,0.0184,0.07776,0.99564,0.0479,0.01812,0.07752,0.99567,0.04784,0.01787,0.0773,0.9957,0.04772,0.01753,0.07729,0.99571,0.04759,0.01722,0.07729,0.99572,0.04763,0.01703,0.07729,0.99572,0.04767,0.01681,0.07729,0.99573,0.04772,0.01654,0.07729,0.99573,0.04776,0.01634,0.07729,0.99573,0.04766,0.01624,0.07699,0.99576,0.04752,0.0161,0.07658,0.9958,0.04734,0.01598,0.07625,0.99584,0.04709,0.01601,0.0759,0.99587,0.04664,0.01622,0.07528,0.99594,0.04607,0.01662,0.07447,0.99602,0.0457,0.01711,0.07365,0.99609,0.04565,0.01767,0.07269,0.99615,0.04561,0.01815,0.07155,0.99623,0.04558,0.01861,0.07033,0.99631,0.04568,0.01917,0.06918,0.99637,0.04591,0.01974,0.06811,0.99643,0.04611,0.02028,0.06707,0.99648,0.04649,0.02069,0.06603,0.99652,0.04717,0.02091,0.06494,0.99655,0.04772,0.02104,0.06374,0.9966,0.04796,0.02113,0.06241,0.99667,0.04806,0.02099,0.06102,0.99676,0.04817,0.02062,0.05974,0.99684,0.04809,0.02023,0.05875,0.99691,0.04785,0.02003,0.05816,0.99696,0.04769,0.01998,0.05792,0.99698,0.04774,0.02009,0.05783,0.99698,0.04794,0.02043,0.05773,0.99697,0.04816,0.02087,0.05782,0.99695,0.04817,0.02123,0.05898,0.99687,0.04796,0.02142,0.0614,0.99673,0.04777,0.0214,0.06466,0.99653,0.04775,0.0212,0.06797,0.99632,0.04774,0.02101,0.07055,0.99614,0.04775,0.02087,0.07227,0.99602,0.04776,0.02071,0.07344,0.99594,0.04775,0.02059,0.07428,0.99588,0.04775,0.02047,0.07488,0.99584,0.04765,0.02028,0.07537,0.99581,0.04743,0.02001,0.07578,0.9958,0.04714,0.01973,0.07576,0.99582,0.04685,0.01953,0.07574,0.99584,0.04655,0.01937,0.07572,0.99585,0.04633,0.0192,0.07571,0.99587,0.04619,0.01898,0.07569,0.99588,0.0461,0.01874,0.07568,0.99589,0.04614,0.01862,0.07567,0.99589,0.04619,0.01851,0.07549,0.9959,0.04625,0.01831,0.07524,0.99592,0.0464,0.01816,0.07488,0.99595,0.0466,0.01818,0.0744,0.99597],"type":"quaternion"},{"name":"Bip001_Head.quaternion","times":[0.0,0.0333,0.0667,0.1,0.1333,0.1667,0.2,0.2333,0.2667,0.3,0.3333,0.3667,0.4,0.4333,0.4667,0.5,0.5333,0.5667,0.6,0.6333,0.6667,0.7,0.7333,0.7667,0.8,0.8333,0.8667,0.9,0.9333,0.9667,1.0,1.0333,1.0667,1.1,1.1333,1.1667,1.2,1.2333,1.2667,1.3,1.3333,1.3667,1.4,1.4333,1.4667,1.5,1.5333,1.5667,1.6,1.6333,1.6667,1.7,1.7333,1.7667,1.8,1.8333,1.8667,1.9,1.9333,1.9667,2.0,2.0333,2.0667,2.1,2.1333,2.1667,2.2,2.2333],"values":[-0.07464,-0.01743,-0.0375,0.99635,-0.0747,-0.01742,-0.0375,0.99635,-0.07475,-0.01723,-0.03782,0.99634,-0.0748,-0.01698,-0.03812,0.99632,-0.07478,-0.01666,-0.03835,0.99632,-0.07476,-0.01635,-0.03853,0.99632,-0.07474,-0.01614,-0.03866,0.99632,-0.07473,-0.01601,-0.03871,0.99632,-0.07471,-0.01583,-0.03877,0.99633,-0.0745,-0.01565,-0.03868,0.99635,-0.07427,-0.01551,-0.03839,0.99638,-0.07405,-0.01532,-0.03808,0.99641,-0.07384,-0.01501,-0.03783,0.99644,-0.07359,-0.01473,-0.03753,0.99647,-0.07329,-0.01451,-0.03711,0.99651,-0.07283,-0.01423,-0.03661,0.99657,-0.07231,-0.01393,-0.03599,0.99664,-0.07185,-0.01372,-0.0353,0.9967,-0.07134,-0.01356,-0.03467,0.99676,-0.07079,-0.01342,-0.03409,0.99682,-0.0702,-0.01324,-0.03351,0.99688,-0.06971,-0.01302,-0.03312,0.99693,-0.06951,-0.01287,-0.033,0.99695,-0.06969,-0.01293,-0.03311,0.99694,-0.07018,-0.01315,-0.03343,0.99689,-0.0708,-0.01354,-0.03405,0.99682,-0.07137,-0.01405,-0.03486,0.99674,-0.07179,-0.01468,-0.03562,0.99668,-0.07204,-0.01551,-0.03628,0.99662,-0.07201,-0.01655,-0.03697,0.99658,-0.07164,-0.01788,-0.03775,0.99656,-0.07088,-0.01972,-0.03856,0.99654,-0.06974,-0.02205,-0.03934,0.99655,-0.06834,-0.02466,-0.04013,0.99655,-0.06691,-0.02685,-0.0409,0.99656,-0.0659,-0.02771,-0.04144,0.99658,-0.06539,-0.02752,-0.04193,0.9966,-0.06521,-0.02692,-0.04259,0.9966,-0.06531,-0.02587,-0.04332,0.99659,-0.06565,-0.02435,-0.04398,0.99658,-0.06619,-0.02266,-0.04454,0.99656,-0.06689,-0.02121,-0.04488,0.99652,-0.0676,-0.02004,-0.0449,0.9965,-0.06813,-0.01905,-0.04474,0.99649,-0.0685,-0.01821,-0.04466,0.99648,-0.06902,-0.01758,-0.04438,0.99647,-0.07002,-0.0172,-0.0433,0.99646,-0.07145,-0.01705,-0.0412,0.99645,-0.07302,-0.01706,-0.03836,0.99645,-0.07438,-0.01709,-0.03541,0.99645,-0.0753,-0.01696,-0.0331,0.99647,-0.0758,-0.01667,-0.0317,0.99648,-0.07607,-0.01644,-0.03092,0.99649,-0.07622,-0.01639,-0.03045,0.99649,-0.07632,-0.01639,-0.03015,0.99649,-0.07641,-0.01626,-0.02995,0.99649,-0.0765,-0.01604,-0.02987,0.99649,-0.07659,-0.01589,-0.02994,0.99649,-0.0767,-0.01581,-0.03009,0.99647,-0.07681,-0.01571,-0.03022,0.99646,-0.07679,-0.01556,-0.03035,0.99646,-0.07677,-0.01548,-0.03051,0.99646,-0.07659,-0.01543,-0.03058,0.99647,-0.07627,-0.01535,-0.03066,0.9965,-0.07588,-0.01522,-0.03081,0.99652,-0.07549,-0.01509,-0.03096,0.99655,-0.07505,-0.01501,-0.03106,0.99658,-0.07442,-0.01502,-0.03125,0.99662],"type":"quaternion"},{"name":"Bip001_HeadNub.quaternion","times":[0,2.2333],"values":[0.0,-0.0,0.0,1.0,0.0,-0.0,0.0,1.0],"type":"quaternion"},{"name":"Bip001_L_Clavicle.quaternion","times":[0,2.2333],"values":[0.54797,0.24826,0.78257,-0.16025,0.54797,0.24826,0.78257,-0.16025],"type":"quaternion"},{"name":"Bip001_L_UpperArm.quaternion","times":[0,2.2333],"values":[-0.47622,0.14152,-0.27081,0.82453,-0.47622,0.14152,-0.27081,0.82453],"type":"quaternion"},{"name":"Bip001_L_Forearm.quaternion","times":[0,2.2333],"values":[-0.01723,0.32415,-0.2417,0.91445,-0.01723,0.32415,-0.2417,0.91445],"type":"quaternion"},{"name":"Bip001_L_Hand.quaternion","times":[0,2.2333],"values":[-0.59585,0.0167,0.00694,0.80289,-0.59585,0.0167,0.00694,0.80289],"type":"quaternion"},{"name":"Bip001_L_Finger0.quaternion","times":[0,2.2333],"values":[0.054,-0.02201,0.20677,0.97665,0.054,-0.02201,0.20677,0.97665],"type":"quaternion"},{"name":"Bip001_L_Finger0Nub.quaternion","times":[0,2.2333],"values":[-0.16382,0.0318,0.40141,0.90057,-0.16382,0.0318,0.40141,0.90057],"type":"quaternion"},{"name":"Bip001_R_Clavicle.quaternion","times":[0.0,0.0333,0.0667,0.1,0.1333,0.1667,0.2,0.2333,0.2667,0.3,0.3333,0.3667,0.4,0.4333,0.4667,0.5,0.5333,0.5667,0.6,0.6333,0.6667,0.7,0.7333,0.7667,0.8,0.8333,0.8667,0.9,0.9333,0.9667,1.0,1.0333,1.0667,1.1,1.1333,1.1667,1.2,1.2333,1.2667,1.3,1.3333,1.3667,1.4,1.4333,1.4667,1.5,1.5333,1.5667,1.6,1.6333,1.6667,1.7,1.7333,1.7667,1.8,1.8333,1.8667,1.9,1.9333,1.9667,2.0,2.0333,2.0667,2.1,2.1333,2.1667,2.2,2.2333],"values":[-0.59273,0.02072,0.77034,-0.23414,-0.5925,0.02076,0.77042,-0.23444,-0.59227,0.0208,0.77051,-0.23473,-0.59204,0.02084,0.77059,-0.23503,-0.59182,0.02095,0.77066,-0.23537,-0.5916,0.02107,0.77072,-0.23571,-0.59112,0.0212,0.77099,-0.23601,-0.59065,0.02133,0.77126,-0.23631,-0.59017,0.02147,0.77153,-0.23661,-0.58953,0.02148,0.77196,-0.23679,-0.58889,0.02149,0.77239,-0.23697,-0.58818,0.02153,0.77288,-0.23715,-0.58747,0.02144,0.77332,-0.23749,-0.58643,0.02122,0.77406,-0.23766,-0.58531,0.02092,0.77488,-0.23778,-0.58413,0.0208,0.77571,-0.23799,-0.5829,0.02069,0.77657,-0.2382,-0.58147,0.02033,0.77765,-0.23821,-0.58,0.01993,0.77876,-0.23818,-0.5787,0.02015,0.77993,-0.2375,-0.57751,0.02045,0.78099,-0.2369,-0.5778,0.01999,0.78101,-0.23615,-0.57814,0.02013,0.78087,-0.23578,-0.57853,0.02097,0.78053,-0.23586,-0.58018,0.0222,0.77908,-0.23649,-0.58314,0.02321,0.77661,-0.23727,-0.58641,0.02453,0.77377,-0.23835,-0.58933,0.0265,0.77129,-0.23896,-0.59203,0.02824,0.76902,-0.23939,-0.59446,0.02989,0.76698,-0.23972,-0.59667,0.03142,0.76518,-0.23979,-0.59877,0.03284,0.76349,-0.23977,-0.60086,0.0341,0.76182,-0.23965,-0.60278,0.03502,0.76026,-0.23966,-0.60404,0.03615,0.7592,-0.23965,-0.60484,0.03707,0.75862,-0.23937,-0.60567,0.03712,0.75775,-0.23999,-0.60653,0.03724,0.75685,-0.24067,-0.60738,0.03731,0.75595,-0.24131,-0.60794,0.03733,0.75533,-0.24184,-0.60849,0.03699,0.75482,-0.24211,-0.60825,0.03689,0.75494,-0.24234,-0.60801,0.03679,0.75507,-0.24257,-0.60775,0.03611,0.75537,-0.24239,-0.60746,0.03474,0.75588,-0.24173,-0.60716,0.03323,0.75643,-0.24096,-0.60631,0.03119,0.75761,-0.23969,-0.60545,0.02788,0.75867,-0.23889,-0.6043,0.0244,0.76002,-0.23791,-0.60312,0.02107,0.76139,-0.23684,-0.60201,0.01831,0.76254,-0.2362,-0.60075,0.01687,0.76349,-0.23643,-0.60009,0.01608,0.76403,-0.2364,-0.59945,0.01561,0.76449,-0.2366,-0.59905,0.01519,0.76472,-0.23689,-0.59865,0.01471,0.76497,-0.23713,-0.59824,0.01418,0.76523,-0.23734,-0.59785,0.01413,0.76561,-0.23711,-0.59747,0.01408,0.76598,-0.23687,-0.59707,0.01396,0.76638,-0.2366,-0.59651,0.01388,0.76691,-0.2363,-0.59597,0.01404,0.76736,-0.23618,-0.59514,0.0143,0.76804,-0.23605,-0.59432,0.01455,0.76871,-0.23592,-0.59329,0.01486,0.76954,-0.23579,-0.59213,0.01522,0.77047,-0.23565,-0.59096,0.01554,0.77141,-0.23549,-0.58958,0.01592,0.77251,-0.23533],"type":"quaternion"},{"name":"Bip001_R_UpperArm.quaternion","times":[0.0,0.0333,0.0667,0.1,0.1333,0.1667,0.2,0.2333,0.2667,0.3,0.3333,0.3667,0.4,0.4333,0.4667,0.5,0.5333,0.5667,0.6,0.6333,0.6667,0.7,0.7333,0.7667,0.8,0.8333,0.8667,0.9,0.9333,0.9667,1.0,1.0333,1.0667,1.1,1.1333,1.1667,1.2,1.2333,1.2667,1.3,1.3333,1.3667,1.4,1.4333,1.4667,1.5,1.5333,1.5667,1.6,1.6333,1.6667,1.7,1.7333,1.7667,1.8,1.8333,1.8667,1.9,1.9333,1.9667,2.0,2.0333,2.0667,2.1,2.1333,2.1667,2.2,2.2333],"values":[-0.15202,-0.42593,-0.2012,0.8689,-0.1519,-0.42586,-0.20101,0.869,-0.15254,-0.42557,-0.20042,0.86917,-0.15292,-0.42537,-0.19957,0.8694,-0.15312,-0.42521,-0.19914,0.86954,-0.15317,-0.42509,-0.19879,0.86967,-0.15314,-0.42501,-0.19826,0.86984,-0.15312,-0.42492,-0.19759,0.87003,-0.15322,-0.42479,-0.19704,0.8702,-0.15328,-0.42468,-0.19651,0.87037,-0.15306,-0.42426,-0.19598,0.87073,-0.15263,-0.42391,-0.19551,0.87108,-0.15195,-0.42361,-0.19531,0.87139,-0.15108,-0.42291,-0.19548,0.87184,-0.15006,-0.42208,-0.19573,0.87236,-0.14887,-0.42122,-0.19604,0.87291,-0.14777,-0.42043,-0.1963,0.87343,-0.14663,-0.41962,-0.19634,0.874,-0.14542,-0.41871,-0.1965,0.8746,-0.14424,-0.41776,-0.19661,0.87523,-0.14327,-0.41696,-0.19621,0.87585,-0.14302,-0.41652,-0.19606,0.87614,-0.14305,-0.416,-0.19577,0.87644,-0.14385,-0.41632,-0.19562,0.8762,-0.14557,-0.41731,-0.19497,0.87558,-0.14833,-0.41879,-0.19374,0.87469,-0.15171,-0.42052,-0.1919,0.87368,-0.15518,-0.42236,-0.18998,0.87261,-0.15829,-0.42435,-0.18821,0.87146,-0.16123,-0.42629,-0.18651,0.87034,-0.1642,-0.42809,-0.18478,0.86927,-0.1673,-0.42979,-0.18349,0.86812,-0.17046,-0.43142,-0.18248,0.8669,-0.17348,-0.43297,-0.18172,0.86569,-0.17589,-0.43423,-0.18113,0.8647,-0.17746,-0.43514,-0.18052,0.86404,-0.17872,-0.43591,-0.18009,0.86348,-0.17964,-0.43663,-0.17963,0.86303,-0.18028,-0.43737,-0.17932,0.86259,-0.18042,-0.43711,-0.17939,0.86267,-0.18003,-0.43701,-0.17976,0.86273,-0.17909,-0.43707,-0.18043,0.86276,-0.17794,-0.43719,-0.18121,0.86277,-0.17715,-0.43718,-0.18226,0.86271,-0.17645,-0.43714,-0.18348,0.86262,-0.17538,-0.4372,-0.18516,0.86245,-0.17357,-0.43745,-0.18765,0.86214,-0.17046,-0.43638,-0.19122,0.86253,-0.16638,-0.43514,-0.19551,0.86299,-0.16218,-0.43384,-0.1998,0.86346,-0.15897,-0.43281,-0.20313,0.86379,-0.15713,-0.43227,-0.20516,0.86392,-0.15594,-0.43173,-0.20574,0.86427,-0.15542,-0.43157,-0.20593,0.8644,-0.15532,-0.43129,-0.2059,0.86456,-0.15543,-0.43096,-0.20576,0.86474,-0.15559,-0.43059,-0.20559,0.86494,-0.15592,-0.43018,-0.20533,0.86515,-0.1562,-0.42978,-0.20489,0.86539,-0.15627,-0.42933,-0.20457,0.86568,-0.15623,-0.42892,-0.20431,0.86596,-0.15604,-0.42855,-0.20404,0.86624,-0.15583,-0.42787,-0.20382,0.86666,-0.15573,-0.42716,-0.20342,0.86712,-0.1557,-0.4264,-0.203,0.8676,-0.15559,-0.42567,-0.20269,0.86805,-0.15524,-0.42493,-0.20251,0.86852,-0.15462,-0.42418,-0.20222,0.86906],"type":"quaternion"},{"name":"Bip001_R_Forearm.quaternion","times":[0.0,0.0333,0.0667,0.1,0.1333,0.1667,0.2,0.2333,0.2667,0.3,0.3333,0.3667,0.4,0.4333,0.4667,0.5,0.5333,0.5667,0.6,0.6333,0.6667,0.7,0.7333,0.7667,0.8,0.8333,0.8667,0.9,0.9333,0.9667,1.0,1.0333,1.0667,1.1,1.1333,1.1667,1.2,1.2333,1.2667,1.3,1.3333,1.3667,1.4,1.4333,1.4667,1.5,1.5333,1.5667,1.6,1.6333,1.6667,1.7,1.7333,1.7667,1.8,1.8333,1.8667,1.9,1.9333,1.9667,2.0,2.0333,2.0667,2.1,2.1333,2.1667,2.2,2.2333],"values":[-0.01433,0.01186,-0.16667,0.98584,-0.01433,0.01186,-0.16676,0.98582,-0.01441,0.01168,-0.16684,0.98581,-0.01447,0.0116,-0.16692,0.9858,-0.01455,0.01159,-0.16701,0.98578,-0.01468,0.01148,-0.16689,0.9858,-0.01479,0.01136,-0.16677,0.98582,-0.01475,0.01131,-0.16665,0.98584,-0.01465,0.0113,-0.16645,0.98588,-0.01462,0.0113,-0.16625,0.98591,-0.01466,0.01127,-0.16604,0.98595,-0.0147,0.01113,-0.16584,0.98598,-0.01463,0.01089,-0.16563,0.98602,-0.01446,0.01066,-0.16526,0.98609,-0.01433,0.01054,-0.16498,0.98614,-0.01431,0.01031,-0.1647,0.98619,-0.01432,0.00997,-0.16443,0.98624,-0.01422,0.00971,-0.16415,0.98629,-0.01404,0.00962,-0.16392,0.98633,-0.01393,0.00969,-0.1637,0.98636,-0.01382,0.00972,-0.1637,0.98636,-0.01363,0.0097,-0.16439,0.98625,-0.01334,0.00981,-0.16588,0.98601,-0.01282,0.0099,-0.16771,0.9857,-0.01202,0.00984,-0.16982,0.98535,-0.01112,0.00981,-0.17248,0.9849,-0.01029,0.00988,-0.17539,0.9844,-0.00967,0.01002,-0.17786,0.98396,-0.00926,0.01006,-0.17959,0.98365,-0.00899,0.01006,-0.18077,0.98343,-0.00884,0.01018,-0.18158,0.98328,-0.00863,0.01031,-0.182,0.98321,-0.00832,0.01036,-0.18173,0.98326,-0.00821,0.01034,-0.18082,0.98343,-0.00842,0.0104,-0.17984,0.98361,-0.00883,0.01051,-0.17928,0.9837,-0.00906,0.01048,-0.17942,0.98368,-0.00909,0.01027,-0.17955,0.98365,-0.00916,0.01002,-0.18001,0.98357,-0.00914,0.0098,-0.18078,0.98343,-0.00887,0.00946,-0.18169,0.98327,-0.00885,0.00908,-0.18237,0.98315,-0.00923,0.00873,-0.18243,0.98314,-0.00979,0.00854,-0.18167,0.98327,-0.01032,0.0085,-0.18031,0.98352,-0.01082,0.00849,-0.17878,0.98379,-0.01156,0.0085,-0.17732,0.98405,-0.01256,0.00843,-0.17597,0.98428,-0.01376,0.00815,-0.17466,0.9845,-0.01503,0.00792,-0.17338,0.98471,-0.01593,0.0078,-0.17213,0.98492,-0.01642,0.00775,-0.17096,0.98511,-0.01683,0.00785,-0.17008,0.98526,-0.01717,0.00803,-0.16952,0.98534,-0.01739,0.00819,-0.16891,0.98544,-0.0176,0.00832,-0.16821,0.98556,-0.0178,0.00839,-0.16769,0.98564,-0.01785,0.00834,-0.16733,0.9857,-0.01772,0.00822,-0.16704,0.98576,-0.01776,0.00822,-0.16674,0.98581,-0.01797,0.00843,-0.16624,0.98589,-0.01809,0.00863,-0.16555,0.986,-0.0182,0.00869,-0.16492,0.9861,-0.01837,0.00881,-0.16433,0.98619,-0.01836,0.00898,-0.16364,0.98631,-0.01824,0.009,-0.16305,0.98641,-0.01836,0.00897,-0.16254,0.98649,-0.01849,0.00909,-0.16184,0.9866],"type":"quaternion"},{"name":"Bip001_R_Hand.quaternion","times":[0.0,0.0333,0.0667,0.1,0.1333,0.1667,0.2,0.2333,0.2667,0.3,0.3333,0.3667,0.4,0.4333,0.4667,0.5,0.5333,0.5667,0.6,0.6333,0.6667,0.7,0.7333,0.7667,0.8,0.8333,0.8667,0.9,0.9333,0.9667,1.0,1.0333,1.0667,1.1,1.1333,1.1667,1.2,1.2333,1.2667,1.3,1.3333,1.3667,1.4,1.4333,1.4667,1.5,1.5333,1.5667,1.6,1.6333,1.6667,1.7,1.7333,1.7667,1.8,1.8333,1.8667,1.9,1.9333,1.9667,2.0,2.0333,2.0667,2.1,2.1333,2.1667,2.2,2.2333],"values":[0.73702,-0.05576,0.04808,0.67185,0.73694,-0.0558,0.04785,0.67195,0.73685,-0.05584,0.04762,0.67206,0.73677,-0.05588,0.04739,0.67216,0.73669,-0.05592,0.04716,0.67227,0.7366,-0.05593,0.04695,0.67237,0.73652,-0.05594,0.04675,0.67247,0.73644,-0.05596,0.04654,0.67258,0.73636,-0.05597,0.04633,0.67268,0.7363,-0.05609,0.046,0.67276,0.73624,-0.0562,0.04566,0.67284,0.73606,-0.05611,0.04512,0.67307,0.73589,-0.05602,0.04458,0.6733,0.73587,-0.05581,0.04395,0.67338,0.7359,-0.05578,0.04309,0.67341,0.73576,-0.05567,0.04199,0.67365,0.73523,-0.05579,0.04113,0.67427,0.73472,-0.05591,0.04024,0.67486,0.73416,-0.05601,0.03931,0.67552,0.73337,-0.05628,0.0385,0.6764,0.73279,-0.05711,0.03822,0.67698,0.73259,-0.05763,0.03778,0.67717,0.73217,-0.05817,0.03759,0.67759,0.7332,-0.05934,0.03874,0.67631,0.73521,-0.06078,0.04069,0.67389,0.73776,-0.06268,0.04327,0.67075,0.7401,-0.06482,0.0461,0.66778,0.74179,-0.0667,0.04864,0.66553,0.7429,-0.06802,0.0506,0.66401,0.74357,-0.06899,0.05213,0.66305,0.74419,-0.06988,0.05358,0.66214,0.74421,-0.07054,0.05483,0.66194,0.74437,-0.07101,0.0561,0.66161,0.74438,-0.07049,0.05707,0.66157,0.74447,-0.07084,0.05706,0.66143,0.74464,-0.07029,0.05784,0.66123,0.74497,-0.0702,0.05795,0.66086,0.74537,-0.0701,0.05796,0.66041,0.74619,-0.06976,0.05766,0.65956,0.74678,-0.06966,0.0574,0.65892,0.74683,-0.06939,0.05683,0.65894,0.74704,-0.06897,0.05618,0.6588,0.74706,-0.06865,0.0557,0.65885,0.74723,-0.06806,0.05528,0.65876,0.74751,-0.0673,0.05486,0.65855,0.74791,-0.06644,0.05434,0.65822,0.74801,-0.06469,0.05302,0.6584,0.74811,-0.06286,0.05158,0.65857,0.74819,-0.06114,0.05003,0.65876,0.74826,-0.05954,0.04847,0.65894,0.74839,-0.0584,0.0474,0.65898,0.74829,-0.05745,0.04651,0.65924,0.74827,-0.05704,0.04617,0.65932,0.74816,-0.05665,0.04596,0.6595,0.74805,-0.05627,0.04576,0.65967,0.74762,-0.05623,0.04575,0.66016,0.74709,-0.05613,0.0457,0.66076,0.7466,-0.05597,0.04566,0.66134,0.74617,-0.05579,0.04554,0.66185,0.7457,-0.05573,0.04546,0.66238,0.74524,-0.05572,0.04534,0.66292,0.74458,-0.05587,0.04536,0.66364,0.74392,-0.05604,0.04535,0.66437,0.74322,-0.05615,0.0453,0.66514,0.74253,-0.05622,0.04527,0.66592,0.7418,-0.0564,0.04518,0.66672,0.74105,-0.05657,0.04501,0.66754,0.74027,-0.05675,0.04488,0.66841],"type":"quaternion"},{"name":"Bip001_R_Finger0.quaternion","times":[0,2.2333],"values":[-0.05486,0.01981,0.20677,0.97665,-0.05486,0.01981,0.20677,0.97665],"type":"quaternion"},{"name":"Bip001_R_Finger0Nub.quaternion","times":[0,2.2333],"values":[0.35266,0.25816,-0.09786,0.64005,0.35266,0.25816,-0.09786,0.64005],"type":"quaternion"},{"name":"Bip001_L_Thigh.quaternion","times":[0.0,0.0333,0.0667,0.1,0.1333,0.1667,0.2,0.2333,0.2667,0.3,0.3333,0.3667,0.4,0.4333,0.4667,0.5,0.5333,0.5667,0.6,0.6333,0.6667,0.7,0.7333,0.7667,0.8,0.8333,0.8667,0.9,0.9333,0.9667,1.0,1.0333,1.0667,1.1,1.1333,1.1667,1.2,1.2333,1.2667,1.3,1.3333,1.3667,1.4,1.4333,1.4667,1.5,1.5333,1.5667,1.6,1.6333,1.6667,1.7,1.7333,1.7667,1.8,1.8333,1.8667,1.9,1.9333,1.9667,2.0,2.0333,2.0667,2.1,2.1333,2.1667,2.2,2.2333],"values":[0.04894,0.96761,0.22112,-0.11153,0.04892,0.96761,0.22109,-0.11161,0.04856,0.96762,0.22103,-0.11177,0.04829,0.96763,0.22097,-0.1119,0.0484,0.96763,0.22096,-0.11195,0.0486,0.96761,0.22096,-0.11198,0.04853,0.96761,0.22093,-0.11207,0.04846,0.96761,0.2209,-0.11216,0.0484,0.96761,0.22087,-0.11225,0.04837,0.96761,0.22084,-0.11233,0.04835,0.96761,0.22082,-0.11241,0.04852,0.9676,0.22081,-0.11245,0.0486,0.96759,0.2208,-0.11251,0.04869,0.96758,0.22078,-0.11256,0.04895,0.96757,0.22079,-0.11258,0.04939,0.96754,0.22082,-0.11255,0.04973,0.96753,0.2208,-0.11255,0.05,0.96752,0.22077,-0.11257,0.05027,0.96751,0.22074,-0.11259,0.05036,0.96751,0.22069,-0.11265,0.05044,0.96751,0.22064,-0.11271,0.05069,0.9675,0.22061,-0.11273,0.05097,0.96749,0.22058,-0.11275,0.05117,0.96752,0.22038,-0.11281,0.05115,0.96756,0.22015,-0.11292,0.05109,0.96755,0.22017,-0.113,0.05078,0.96755,0.22016,-0.11313,0.05028,0.96756,0.22013,-0.11331,0.04963,0.96758,0.22009,-0.11353,0.04877,0.96761,0.22002,-0.11379,0.04766,0.96765,0.21992,-0.11411,0.04632,0.9677,0.21979,-0.11448,0.04456,0.96777,0.21961,-0.11495,0.04234,0.96785,0.21937,-0.11552,0.04006,0.96793,0.21913,-0.11611,0.03825,0.96799,0.21894,-0.11658,0.03688,0.96803,0.21881,-0.11696,0.0358,0.96806,0.2187,-0.11727,0.03522,0.96806,0.21866,-0.11747,0.0354,0.96804,0.21871,-0.11751,0.03614,0.968,0.21883,-0.11742,0.03708,0.96794,0.21898,-0.1173,0.03786,0.9679,0.2191,-0.1172,0.03817,0.96787,0.21917,-0.11721,0.0383,0.96785,0.21922,-0.11727,0.03872,0.96781,0.2193,-0.11725,0.03936,0.96777,0.2194,-0.11719,0.04015,0.96772,0.21953,-0.11709,0.04129,0.96765,0.21972,-0.11691,0.04267,0.96757,0.21993,-0.11668,0.04379,0.9675,0.22012,-0.1165,0.04451,0.96745,0.22025,-0.11642,0.04517,0.9674,0.22038,-0.11635,0.04578,0.96735,0.2205,-0.11629,0.04631,0.9673,0.22062,-0.11624,0.04669,0.96726,0.22071,-0.11624,0.04705,0.96722,0.22081,-0.11623,0.04741,0.96719,0.2209,-0.11623,0.04759,0.96716,0.22093,-0.11627,0.04763,0.96715,0.22094,-0.11635,0.04768,0.96714,0.22096,-0.11642,0.04782,0.96712,0.22098,-0.11648,0.04802,0.96709,0.22101,-0.11652,0.04773,0.9671,0.22099,-0.11667,0.04715,0.96711,0.22093,-0.11688,0.04716,0.9671,0.22093,-0.11697,0.04716,0.96709,0.22094,-0.11705,0.04698,0.96708,0.22093,-0.11718],"type":"quaternion"},{"name":"Bip001_L_Calf.quaternion","times":[0.0,0.0333,0.0667,0.1,0.1333,0.1667,0.2,0.2333,0.2667,0.3,0.3333,0.3667,0.4,0.4333,0.4667,0.5,0.5333,0.5667,0.6,0.6333,0.6667,0.7,0.7333,0.7667,0.8,0.8333,0.8667,0.9,0.9333,0.9667,1.0,1.0333,1.0667,1.1,1.1333,1.1667,1.2,1.2333,1.2667,1.3,1.3333,1.3667,1.4,1.4333,1.4667,1.5,1.5333,1.5667,1.6,1.6333,1.6667,1.7,1.7333,1.7667,1.8,1.8333,1.8667,1.9,1.9333,1.9667,2.0,2.0333,2.0667,2.1,2.1333,2.1667,2.2,2.2333],"values":[0.03629,-0.01709,-0.10845,0.99329,0.03626,-0.01709,-0.10832,0.99331,0.03623,-0.01705,-0.1082,0.99332,0.03621,-0.01695,-0.10807,0.99334,0.0362,-0.01688,-0.10801,0.99335,0.03619,-0.01686,-0.10795,0.99335,0.03617,-0.01685,-0.10789,0.99336,0.03615,-0.01683,-0.10783,0.99337,0.03614,-0.01683,-0.10771,0.99338,0.03609,-0.01685,-0.10746,0.99341,0.03605,-0.01686,-0.10742,0.99342,0.03598,-0.01679,-0.10737,0.99343,0.03592,-0.01668,-0.10772,0.99339,0.03587,-0.01655,-0.10816,0.99335,0.03586,-0.01645,-0.10864,0.9933,0.03597,-0.01639,-0.10907,0.99325,0.03612,-0.01634,-0.10945,0.9932,0.0362,-0.01624,-0.10987,0.99315,0.03619,-0.01615,-0.11014,0.99313,0.0361,-0.01616,-0.11036,0.9931,0.03609,-0.01622,-0.11072,0.99306,0.03609,-0.0162,-0.11129,0.993,0.03609,-0.01608,-0.1119,0.99293,0.03622,-0.01601,-0.1123,0.99289,0.03635,-0.01603,-0.11241,0.99287,0.03638,-0.01615,-0.11253,0.99285,0.03642,-0.01626,-0.11238,0.99286,0.03655,-0.01631,-0.11189,0.99291,0.03677,-0.01639,-0.11106,0.993,0.0369,-0.01653,-0.11025,0.99308,0.03689,-0.01672,-0.10938,0.99317,0.03687,-0.01698,-0.10818,0.9933,0.03685,-0.0173,-0.10654,0.99347,0.03684,-0.01769,-0.10449,0.99369,0.03682,-0.01811,-0.10204,0.99393,0.03697,-0.01844,-0.0994,0.99419,0.03724,-0.0186,-0.09714,0.9944,0.03754,-0.01863,-0.0957,0.99453,0.03777,-0.01853,-0.09517,0.99457,0.03799,-0.01832,-0.09532,0.99455,0.03825,-0.01808,-0.09598,0.99448,0.03848,-0.01789,-0.09706,0.99437,0.03858,-0.01775,-0.0982,0.99426,0.03856,-0.01761,-0.09886,0.9942,0.03854,-0.01752,-0.09901,0.99419,0.03852,-0.01747,-0.09928,0.99416,0.0385,-0.01738,-0.10005,0.99409,0.03837,-0.01727,-0.1011,0.99399,0.03824,-0.01718,-0.10235,0.99386,0.03809,-0.01711,-0.10366,0.99374,0.03799,-0.01708,-0.10464,0.99364,0.03799,-0.01706,-0.10521,0.99358,0.038,-0.01704,-0.10573,0.99352,0.038,-0.01705,-0.10625,0.99347,0.038,-0.0171,-0.10661,0.99343,0.03801,-0.01715,-0.10682,0.9934,0.03802,-0.01716,-0.10675,0.99341,0.03803,-0.01717,-0.10669,0.99342,0.03814,-0.01719,-0.10662,0.99342,0.03826,-0.0172,-0.10656,0.99342,0.03839,-0.01717,-0.10653,0.99342,0.03853,-0.01713,-0.1065,0.99342,0.03857,-0.01713,-0.10676,0.99339,0.03862,-0.01716,-0.10682,0.99338,0.03866,-0.01718,-0.10688,0.99337,0.03871,-0.01714,-0.10694,0.99336,0.03882,-0.01707,-0.10729,0.99332,0.03892,-0.01701,-0.10771,0.99327],"type":"quaternion"},{"name":"Bip001_L_Foot.quaternion","times":[0.0,0.0333,0.0667,0.1,0.1333,0.1667,0.2,0.2333,0.2667,0.3,0.3333,0.3667,0.4,0.4333,0.4667,0.5,0.5333,0.5667,0.6,0.6333,0.6667,0.7,0.7333,0.7667,0.8,0.8333,0.8667,0.9,0.9333,0.9667,1.0,1.0333,1.0667,1.1,1.1333,1.1667,1.2,1.2333,1.2667,1.3,1.3333,1.3667,1.4,1.4333,1.4667,1.5,1.5333,1.5667,1.6,1.6333,1.6667,1.7,1.7333,1.7667,1.8,1.8333,1.8667,1.9,1.9333,1.9667,2.0,2.0333,2.0667,2.1,2.1333,2.1667,2.2,2.2333],"values":[-0.02858,-0.07131,0.04302,0.99612,-0.02858,-0.07128,0.04304,0.99612,-0.0285,-0.07125,0.04305,0.99612,-0.0284,-0.07122,0.04306,0.99613,-0.02824,-0.07119,0.04306,0.99613,-0.02805,-0.07115,0.04307,0.99614,-0.02798,-0.07112,0.04308,0.99614,-0.02791,-0.07107,0.04309,0.99615,-0.0278,-0.07102,0.04309,0.99616,-0.02767,-0.07097,0.0432,0.99616,-0.02767,-0.07101,0.04334,0.99615,-0.02774,-0.07106,0.04349,0.99614,-0.02781,-0.07111,0.04357,0.99613,-0.02782,-0.07115,0.04364,0.99612,-0.02782,-0.07121,0.04394,0.99611,-0.02796,-0.07127,0.04429,0.99608,-0.02813,-0.07133,0.04457,0.99606,-0.02832,-0.07139,0.04487,0.99604,-0.0285,-0.07151,0.04518,0.99601,-0.02861,-0.07162,0.04538,0.99599,-0.02871,-0.07162,0.04546,0.99598,-0.0288,-0.07161,0.04554,0.99598,-0.02885,-0.0716,0.04557,0.99597,-0.02877,-0.07145,0.04559,0.99599,-0.02855,-0.07125,0.04559,0.99601,-0.02826,-0.07098,0.04559,0.99603,-0.02791,-0.07074,0.04535,0.99607,-0.02754,-0.07066,0.04486,0.99611,-0.02719,-0.07057,0.04432,0.99615,-0.02677,-0.0705,0.0439,0.99619,-0.02628,-0.07056,0.04347,0.99621,-0.0256,-0.07076,0.04298,0.99624,-0.02457,-0.07097,0.04246,0.99627,-0.02316,-0.07129,0.04169,0.99631,-0.0216,-0.07194,0.04072,0.99634,-0.02008,-0.07289,0.03984,0.99634,-0.01882,-0.07373,0.0391,0.99633,-0.01796,-0.0742,0.03852,0.99634,-0.01756,-0.07432,0.03827,0.99635,-0.01781,-0.07405,0.03834,0.99636,-0.01868,-0.07329,0.03879,0.99638,-0.01975,-0.07237,0.03951,0.9964,-0.02061,-0.07165,0.04019,0.99641,-0.02108,-0.07123,0.04079,0.9964,-0.02126,-0.07093,0.04118,0.9964,-0.02138,-0.07068,0.04136,0.99641,-0.02161,-0.07044,0.04157,0.99641,-0.02202,-0.07021,0.04194,0.99641,-0.02254,-0.0701,0.04241,0.99638,-0.02301,-0.07006,0.04285,0.99636,-0.02344,-0.07002,0.0433,0.99633,-0.02389,-0.06998,0.04368,0.99631,-0.02423,-0.06997,0.04388,0.99629,-0.02444,-0.06996,0.04398,0.99628,-0.02464,-0.06994,0.04401,0.99628,-0.02484,-0.06992,0.04405,0.99627,-0.02502,-0.0699,0.04408,0.99627,-0.02516,-0.06989,0.04411,0.99626,-0.0252,-0.06989,0.04416,0.99626,-0.02512,-0.06989,0.0442,0.99626,-0.02508,-0.06989,0.0442,0.99626,-0.02515,-0.0699,0.0442,0.99626,-0.02535,-0.07008,0.04421,0.99624,-0.02564,-0.07006,0.04422,0.99623,-0.02584,-0.07004,0.04423,0.99623,-0.02598,-0.07002,0.04437,0.99622,-0.02617,-0.07001,0.0445,0.99621,-0.02647,-0.07,0.04465,0.9962],"type":"quaternion"},{"name":"Bip001_L_Toe0.quaternion","times":[0.0,0.0333,0.0667,0.1,0.1333,0.1667,0.2,0.2333,0.2667,0.3,0.3333,0.3667,0.4,0.4333,0.4667,0.5,0.5333,0.5667,0.6,0.6333,0.6667,0.7,0.7333,0.7667,0.8,0.8333,0.8667,0.9,0.9333,0.9667,1.0,1.0333,1.0667,1.1,1.1333,1.1667,1.2,1.2333,1.2667,1.3,1.3333,1.3667,1.4,1.4333,1.4667,1.5,1.5333,1.5667,1.6,1.6333,1.6667,1.7,1.7333,1.7667,1.8,1.8333,1.8667,1.9,1.9333,1.9667,2.0,2.0333,2.0667,2.1,2.1333,2.1667,2.2,2.2333],"values":[0.03395,0.03956,0.71374,0.69847,0.03394,0.03956,0.71378,0.69843,0.03411,0.03957,0.7138,0.6984,0.03423,0.03962,0.71383,0.69836,0.03424,0.0396,0.71386,0.69833,0.03424,0.0396,0.71389,0.6983,0.03423,0.03961,0.71392,0.69826,0.03423,0.03961,0.71396,0.69823,0.03421,0.03962,0.71399,0.6982,0.03417,0.03966,0.71402,0.69816,0.03412,0.03971,0.71406,0.69813,0.03424,0.03975,0.71408,0.69809,0.03431,0.03967,0.71411,0.69806,0.03434,0.03964,0.71414,0.69803,0.03434,0.03964,0.71418,0.698,0.03443,0.0397,0.71421,0.69796,0.03451,0.03975,0.71423,0.69793,0.03459,0.03979,0.71426,0.69789,0.0347,0.03983,0.71429,0.69785,0.03469,0.03978,0.71432,0.69782,0.03468,0.03973,0.71435,0.69779,0.03467,0.03969,0.71439,0.69776,0.03464,0.03964,0.71442,0.69773,0.03461,0.03958,0.71446,0.6977,0.03451,0.03949,0.71449,0.69767,0.0343,0.03945,0.71454,0.69764,0.03415,0.03953,0.71458,0.6976,0.03404,0.03957,0.71461,0.69757,0.03389,0.03951,0.71465,0.69754,0.03365,0.03939,0.7147,0.69751,0.03344,0.03939,0.71474,0.69748,0.03322,0.03947,0.71478,0.69744,0.033,0.03952,0.71483,0.6974,0.03276,0.03957,0.71487,0.69737,0.03253,0.03966,0.71491,0.69733,0.03237,0.03969,0.71495,0.69729,0.03225,0.03965,0.71484,0.69742,0.0321,0.03961,0.71472,0.69755,0.03195,0.03958,0.71461,0.69767,0.03191,0.03952,0.71449,0.6978,0.03192,0.03941,0.71437,0.69793,0.03187,0.03925,0.71425,0.69806,0.03186,0.03917,0.71413,0.69819,0.03182,0.03912,0.71401,0.69832,0.03185,0.03913,0.71389,0.69844,0.03191,0.03909,0.71377,0.69856,0.03197,0.03906,0.71347,0.69887,0.03205,0.03901,0.71317,0.69917,0.0323,0.03897,0.71287,0.69947,0.03263,0.03893,0.71256,0.69977,0.03288,0.03892,0.71249,0.69983,0.03307,0.03896,0.71242,0.69989,0.03321,0.039,0.71235,0.69995,0.03337,0.03905,0.71228,0.70001,0.03356,0.03905,0.71221,0.70007,0.03377,0.03901,0.71214,0.70014,0.03387,0.03892,0.71208,0.7002,0.03395,0.03885,0.71201,0.70027,0.03402,0.0388,0.71195,0.70033,0.03409,0.03874,0.71188,0.7004,0.03413,0.03871,0.71182,0.70046,0.03415,0.0387,0.71176,0.70053,0.0342,0.03866,0.7117,0.70059,0.03429,0.03859,0.71163,0.70065,0.03433,0.03856,0.71157,0.70072,0.03434,0.03856,0.71151,0.70078,0.03437,0.03854,0.71144,0.70084,0.03439,0.03854,0.71138,0.7009],"type":"quaternion"},{"name":"Bip001_L_Toe0Nub.quaternion","times":[0,2.2333],"values":[-0.0,-0.0,-0.0,0.70711,-0.0,-0.0,-0.0,0.70711],"type":"quaternion"},{"name":"Bip001_R_Thigh.quaternion","times":[0.0,0.0333,0.0667,0.1,0.1333,0.1667,0.2,0.2333,0.2667,0.3,0.3333,0.3667,0.4,0.4333,0.4667,0.5,0.5333,0.5667,0.6,0.6333,0.6667,0.7,0.7333,0.7667,0.8,0.8333,0.8667,0.9,0.9333,0.9667,1.0,1.0333,1.0667,1.1,1.1333,1.1667,1.2,1.2333,1.2667,1.3,1.3333,1.3667,1.4,1.4333,1.4667,1.5,1.5333,1.5667,1.6,1.6333,1.6667,1.7,1.7333,1.7667,1.8,1.8333,1.8667,1.9,1.9333,1.9667,2.0,2.0333,2.0667,2.1,2.1333,2.1667,2.2,2.2333],"values":[0.07022,0.9902,-0.11125,0.04697,0.07022,0.99019,-0.11134,0.04695,0.07005,0.99019,-0.11142,0.04695,0.06979,0.9902,-0.1115,0.04696,0.06981,0.9902,-0.11147,0.04695,0.06982,0.9902,-0.11143,0.04694,0.06984,0.99021,-0.1114,0.04693,0.06985,0.99021,-0.11136,0.04692,0.06987,0.99021,-0.11133,0.04692,0.07003,0.99021,-0.1113,0.04689,0.0703,0.99019,-0.11128,0.04685,0.0705,0.99018,-0.11123,0.04682,0.07067,0.99018,-0.11118,0.0468,0.07091,0.99017,-0.11113,0.04677,0.07128,0.99015,-0.11109,0.04672,0.07183,0.99012,-0.11105,0.04666,0.0723,0.9901,-0.11093,0.04661,0.07269,0.99009,-0.1108,0.04657,0.07322,0.99006,-0.1107,0.04651,0.07362,0.99006,-0.11047,0.04648,0.07381,0.99004,-0.11051,0.04644,0.074,0.99002,-0.11056,0.04641,0.07421,0.99,-0.11061,0.04637,0.07419,0.99,-0.11064,0.04636,0.07415,0.98998,-0.11091,0.04633,0.07409,0.98993,-0.11137,0.04628,0.07365,0.9899,-0.11194,0.04626,0.07302,0.98988,-0.11253,0.04627,0.07247,0.98985,-0.11313,0.04626,0.07184,0.98982,-0.1138,0.04626,0.07103,0.98979,-0.11462,0.04627,0.07012,0.98975,-0.11552,0.04628,0.06905,0.98973,-0.11626,0.04632,0.06779,0.98975,-0.11686,0.0464,0.06645,0.98975,-0.11757,0.04648,0.06517,0.98973,-0.11845,0.04654,0.06403,0.9897,-0.11925,0.0466,0.06298,0.98969,-0.11985,0.04666,0.06233,0.98969,-0.12023,0.04669,0.06237,0.98965,-0.12051,0.04665,0.06287,0.98962,-0.12057,0.04658,0.06365,0.9896,-0.12029,0.0465,0.0644,0.9896,-0.11991,0.04644,0.06488,0.98962,-0.11954,0.0464,0.06527,0.98964,-0.11914,0.04638,0.06573,0.98967,-0.1187,0.04635,0.06632,0.9897,-0.11807,0.04633,0.06714,0.98975,-0.11726,0.04629,0.06846,0.98976,-0.1164,0.04621,0.07005,0.98975,-0.11559,0.04609,0.07125,0.98974,-0.115,0.046,0.07204,0.98972,-0.11467,0.04593,0.07271,0.98969,-0.11459,0.04585,0.07337,0.98965,-0.1145,0.04578,0.07395,0.98961,-0.11448,0.0457,0.0743,0.98959,-0.11446,0.04566,0.07466,0.98957,-0.11443,0.04561,0.07493,0.98956,-0.1144,0.04557,0.07495,0.98956,-0.11436,0.04556,0.07497,0.98956,-0.11432,0.04555,0.075,0.98958,-0.11415,0.04556,0.07503,0.9896,-0.11399,0.04556,0.07505,0.98961,-0.11389,0.04556,0.07479,0.98964,-0.11378,0.04558,0.07428,0.9897,-0.1135,0.04566,0.07423,0.98973,-0.11333,0.04567,0.07417,0.98975,-0.11316,0.04568,0.07381,0.9898,-0.11295,0.04573],"type":"quaternion"},{"name":"Bip001_R_Calf.quaternion","times":[0.0,0.0333,0.0667,0.1,0.1333,0.1667,0.2,0.2333,0.2667,0.3,0.3333,0.3667,0.4,0.4333,0.4667,0.5,0.5333,0.5667,0.6,0.6333,0.6667,0.7,0.7333,0.7667,0.8,0.8333,0.8667,0.9,0.9333,0.9667,1.0,1.0333,1.0667,1.1,1.1333,1.1667,1.2,1.2333,1.2667,1.3,1.3333,1.3667,1.4,1.4333,1.4667,1.5,1.5333,1.5667,1.6,1.6333,1.6667,1.7,1.7333,1.7667,1.8,1.8333,1.8667,1.9,1.9333,1.9667,2.0,2.0333,2.0667,2.1,2.1333,2.1667,2.2,2.2333],"values":[-0.03359,0.02877,-0.10093,0.99391,-0.03358,0.0288,-0.10093,0.99391,-0.03357,0.02885,-0.10122,0.99388,-0.03356,0.02888,-0.10122,0.99388,-0.03355,0.02891,-0.10121,0.99388,-0.03354,0.02895,-0.10121,0.99388,-0.03346,0.02894,-0.10121,0.99388,-0.03346,0.02893,-0.1012,0.99388,-0.03344,0.02894,-0.10143,0.99386,-0.03343,0.02895,-0.1019,0.99381,-0.03341,0.02895,-0.10227,0.99377,-0.0334,0.02895,-0.10245,0.99376,-0.03339,0.02896,-0.10273,0.99373,-0.03337,0.02897,-0.10325,0.99367,-0.03336,0.02898,-0.10363,0.99363,-0.03335,0.02893,-0.1039,0.99361,-0.03334,0.0289,-0.10438,0.99356,-0.03321,0.02885,-0.10499,0.9935,-0.03312,0.02884,-0.10563,0.99344,-0.033,0.02891,-0.10624,0.99337,-0.03291,0.02893,-0.10659,0.99334,-0.03297,0.02896,-0.10668,0.99332,-0.03304,0.02899,-0.10676,0.99331,-0.03306,0.029,-0.10702,0.99328,-0.03314,0.02891,-0.10707,0.99328,-0.0333,0.0288,-0.10712,0.99327,-0.03352,0.0287,-0.10683,0.9933,-0.03374,0.02861,-0.10644,0.99334,-0.03388,0.02848,-0.106,0.99338,-0.03398,0.02838,-0.10564,0.99342,-0.0342,0.0283,-0.10532,0.99345,-0.03458,0.02816,-0.10511,0.99346,-0.03491,0.02798,-0.10514,0.99345,-0.03513,0.02782,-0.10543,0.99342,-0.03535,0.02766,-0.1055,0.99341,-0.03558,0.02751,-0.10492,0.99346,-0.03573,0.0274,-0.10421,0.99354,-0.03587,0.02737,-0.10368,0.99359,-0.03604,0.02743,-0.10332,0.99362,-0.03615,0.02754,-0.10332,0.99361,-0.03619,0.02769,-0.10332,0.9936,-0.03621,0.02787,-0.10382,0.99355,-0.03616,0.02802,-0.1042,0.9935,-0.03613,0.02813,-0.10425,0.9935,-0.03611,0.02819,-0.10429,0.99349,-0.03607,0.02828,-0.1047,0.99345,-0.03602,0.02843,-0.10542,0.99337,-0.0359,0.02864,-0.10624,0.99328,-0.03566,0.02893,-0.10729,0.99317,-0.03537,0.02923,-0.10845,0.99304,-0.03529,0.02943,-0.10926,0.99295,-0.03539,0.02952,-0.1097,0.9929,-0.03551,0.02957,-0.11017,0.99284,-0.03555,0.02961,-0.11068,0.99278,-0.0356,0.02957,-0.11098,0.99274,-0.03558,0.02947,-0.11099,0.99275,-0.03556,0.02939,-0.11101,0.99275,-0.03554,0.02931,-0.11102,0.99275,-0.03558,0.02924,-0.11068,0.99279,-0.03563,0.02917,-0.11033,0.99283,-0.03566,0.02913,-0.11021,0.99284,-0.03564,0.02907,-0.11008,0.99286,-0.03556,0.029,-0.11006,0.99286,-0.03549,0.02891,-0.11005,0.99287,-0.03548,0.0289,-0.11003,0.99287,-0.03548,0.02889,-0.11001,0.99288,-0.03547,0.02888,-0.11,0.99288,-0.03555,0.02887,-0.10999,0.99288],"type":"quaternion"},{"name":"Bip001_R_Foot.quaternion","times":[0.0,0.0333,0.0667,0.1,0.1333,0.1667,0.2,0.2333,0.2667,0.3,0.3333,0.3667,0.4,0.4333,0.4667,0.5,0.5333,0.5667,0.6,0.6333,0.6667,0.7,0.7333,0.7667,0.8,0.8333,0.8667,0.9,0.9333,0.9667,1.0,1.0333,1.0667,1.1,1.1333,1.1667,1.2,1.2333,1.2667,1.3,1.3333,1.3667,1.4,1.4333,1.4667,1.5,1.5333,1.5667,1.6,1.6333,1.6667,1.7,1.7333,1.7667,1.8,1.8333,1.8667,1.9,1.9333,1.9667,2.0,2.0333,2.0667,2.1,2.1333,2.1667,2.2,2.2333],"values":[0.05142,0.04723,-0.00696,0.99754,0.05139,0.04721,-0.00696,0.99754,0.05137,0.0472,-0.00706,0.99754,0.05135,0.04718,-0.00715,0.99754,0.05134,0.04716,-0.00727,0.99754,0.05132,0.04714,-0.00737,0.99754,0.05128,0.04713,-0.0074,0.99754,0.05125,0.04712,-0.00736,0.99755,0.05121,0.04711,-0.0073,0.99755,0.05115,0.04706,-0.00723,0.99756,0.05109,0.04701,-0.00725,0.99756,0.05104,0.04696,-0.00738,0.99756,0.05095,0.04688,-0.0074,0.99757,0.05086,0.04674,-0.00724,0.99759,0.05073,0.04661,-0.00703,0.9976,0.05058,0.04658,-0.0069,0.99761,0.05036,0.04654,-0.00687,0.99762,0.05012,0.0465,-0.00683,0.99764,0.0499,0.04641,-0.00669,0.99765,0.04968,0.04621,-0.0066,0.99767,0.04955,0.04599,-0.00659,0.99769,0.04959,0.04598,-0.00663,0.99769,0.04963,0.04597,-0.00678,0.99769,0.04967,0.04612,-0.00697,0.99768,0.04987,0.0463,-0.0071,0.99766,0.05009,0.0465,-0.00715,0.99764,0.05033,0.04674,-0.00713,0.99761,0.05062,0.04699,-0.0071,0.99759,0.05097,0.04731,-0.00716,0.99755,0.05126,0.04768,-0.00736,0.99752,0.05155,0.04805,-0.00752,0.99749,0.052,0.04846,-0.00757,0.99744,0.05267,0.04883,-0.00763,0.99739,0.05346,0.04916,-0.00771,0.99733,0.0543,0.04941,-0.00777,0.99727,0.05508,0.04958,-0.00781,0.99722,0.05566,0.0497,-0.00783,0.99718,0.05597,0.04973,-0.00784,0.99716,0.05608,0.04977,-0.00772,0.99716,0.05596,0.04982,-0.00742,0.99716,0.05559,0.04981,-0.00695,0.99719,0.0551,0.04981,-0.00639,0.99722,0.05462,0.0498,-0.00591,0.99725,0.05418,0.04977,-0.00557,0.99727,0.05382,0.04974,-0.00526,0.9973,0.0536,0.0497,-0.00498,0.99731,0.05342,0.04957,-0.00473,0.99733,0.05308,0.04932,-0.00447,0.99736,0.05268,0.04906,-0.00423,0.9974,0.05233,0.04876,-0.00396,0.99743,0.05202,0.04841,-0.00361,0.99747,0.05182,0.0482,-0.00326,0.99749,0.05174,0.04809,-0.00297,0.9975,0.05166,0.04803,-0.00275,0.99751,0.05169,0.04797,-0.00264,0.99751,0.05171,0.04788,-0.00262,0.99751,0.05175,0.04777,-0.00264,0.99751,0.05178,0.04767,-0.00269,0.99752,0.05184,0.04756,-0.00276,0.99752,0.0519,0.04738,-0.00286,0.99752,0.05196,0.04723,-0.00288,0.99753,0.05199,0.04719,-0.00282,0.99753,0.05203,0.04715,-0.0028,0.99753,0.05206,0.0471,-0.00278,0.99753,0.05204,0.04702,-0.00279,0.99753,0.05201,0.04694,-0.0028,0.99754,0.05187,0.04683,-0.00281,0.99755,0.05186,0.04672,-0.00289,0.99756],"type":"quaternion"},{"name":"Bip001_R_Toe0.quaternion","times":[0.0,0.0333,0.0667,0.1,0.1333,0.1667,0.2,0.2333,0.2667,0.3,0.3333,0.3667,0.4,0.4333,0.4667,0.5,0.5333,0.5667,0.6,0.6333,0.6667,0.7,0.7333,0.7667,0.8,0.8333,0.8667,0.9,0.9333,0.9667,1.0,1.0333,1.0667,1.1,1.1333,1.1667,1.2,1.2333,1.2667,1.3,1.3333,1.3667,1.4,1.4333,1.4667,1.5,1.5333,1.5667,1.6,1.6333,1.6667,1.7,1.7333,1.7667,1.8,1.8333,1.8667,1.9,1.9333,1.9667,2.0,2.0333,2.0667,2.1,2.1333,2.1667,2.2,2.2333],"values":[-0.02159,-0.01997,0.71323,0.70031,-0.02159,-0.01997,0.71323,0.70031,-0.02172,-0.01995,0.71323,0.70031,-0.02186,-0.01999,0.71322,0.70031,-0.02195,-0.02006,0.71322,0.70031,-0.02194,-0.02009,0.71322,0.70031,-0.02183,-0.02008,0.71322,0.70031,-0.0217,-0.02004,0.71323,0.70031,-0.02159,-0.02005,0.71323,0.70031,-0.02144,-0.02006,0.71324,0.70031,-0.02128,-0.01996,0.71324,0.70031,-0.02116,-0.01981,0.71325,0.70031,-0.02111,-0.01973,0.71325,0.70032,-0.02098,-0.01965,0.71325,0.70032,-0.02074,-0.0195,0.71326,0.70032,-0.02054,-0.01931,0.71327,0.70033,-0.02047,-0.01915,0.71327,0.70033,-0.02049,-0.01909,0.71327,0.70033,-0.02043,-0.01911,0.71327,0.70033,-0.02027,-0.01906,0.71328,0.70033,-0.02009,-0.01888,0.71328,0.70033,-0.02002,-0.01874,0.71328,0.70034,-0.02004,-0.01875,0.71328,0.70034,-0.02002,-0.01878,0.71329,0.70034,-0.02015,-0.01882,0.71328,0.70033,-0.02051,-0.01887,0.71327,0.70033,-0.02094,-0.01895,0.71326,0.70033,-0.02128,-0.01903,0.71325,0.70033,-0.02147,-0.01912,0.71324,0.70033,-0.02165,-0.01926,0.71324,0.70032,-0.02193,-0.01942,0.71323,0.70032,-0.02231,-0.01962,0.71322,0.70031,-0.02264,-0.01978,0.71321,0.70031,-0.02296,-0.0199,0.7132,0.7003,-0.02326,-0.02002,0.71319,0.7003,-0.02343,-0.02012,0.71318,0.7003,-0.02342,-0.02015,0.71319,0.70029,-0.02341,-0.02017,0.71319,0.70029,-0.02341,-0.02019,0.71319,0.70029,-0.0234,-0.02022,0.71319,0.70029,-0.0234,-0.02024,0.71319,0.70029,-0.02336,-0.02024,0.71319,0.70029,-0.02325,-0.02018,0.71319,0.70029,-0.02307,-0.01996,0.7132,0.7003,-0.02293,-0.01974,0.71321,0.7003,-0.02282,-0.01954,0.71321,0.70031,-0.02258,-0.01923,0.71322,0.70031,-0.02225,-0.01876,0.71323,0.70033,-0.02193,-0.01821,0.71324,0.70034,-0.02158,-0.01766,0.71325,0.70035,-0.02121,-0.01718,0.71326,0.70036,-0.02102,-0.01685,0.71327,0.70037,-0.02094,-0.01666,0.71327,0.70038,-0.02084,-0.01656,0.71328,0.70038,-0.02072,-0.01647,0.71328,0.70038,-0.02068,-0.01648,0.71328,0.70038,-0.02063,-0.0165,0.71328,0.70038,-0.02059,-0.01652,0.71329,0.70038,-0.0205,-0.01656,0.71329,0.70037,-0.02036,-0.01661,0.71329,0.70037,-0.02028,-0.01666,0.7133,0.70037,-0.02023,-0.01668,0.7133,0.70037,-0.02017,-0.01672,0.7133,0.70037,-0.02009,-0.01676,0.7133,0.70037,-0.01998,-0.01683,0.71331,0.70037,-0.01986,-0.0169,0.71331,0.70036,-0.0197,-0.01694,0.71332,0.70036,-0.01953,-0.01697,0.71332,0.70036],"type":"quaternion"},{"name":"Bip001_R_Toe0Nub.quaternion","times":[0,2.2333],"values":[-0.0,0.0,0.0,1.0,-0.0,0.0,0.0,1.0],"type":"quaternion"},{"name":"Bip001_Pelvis.position","times":[0.0,0.0333,0.0667,0.1,0.1333,0.1667,0.2,0.2333,0.2667,0.3,0.3333,0.3667,0.4,0.4333,0.4667,0.5,0.5333,0.5667,0.6,0.6333,0.6667,0.7,0.7333,0.7667,0.8,0.8333,0.8667,0.9,0.9333,0.9667,1.0,1.0333,1.0667,1.1,1.1333,1.1667,1.2,1.2333,1.2667,1.3,1.3333,1.3667,1.4,1.4333,1.4667,1.5,1.5333,1.5667,1.6,1.6333,1.6667,1.7,1.7333,1.7667,1.8,1.8333,1.8667,1.9,1.9333,1.9667,2.0,2.0333,2.0667,2.1,2.1333,2.1667,2.2,2.2333],"values":[-0.0,-0.0,0.0,-0.0,0.0,-0.0,-0.00381,-0.0,-0.0,-0.00511,-0.0,-0.0,-0.00586,-0.0,-0.0,-0.00697,-0.0,-0.0,-0.00856,-0.0,-0.0,-0.01003,-0.0,-0.0,-0.01182,-0.0,-0.0,-0.01262,-0.0,-0.0,-0.01222,-0.0,-0.0,-0.01219,-0.0,-0.0,-0.01207,-0.0,-0.0,-0.013,-0.0,-0.0,-0.01283,-0.0,-0.0,-0.01353,-0.0,-0.0,-0.0133,-0.0,-0.0,-0.01239,-0.0,-0.0,-0.01147,0.0,-0.0,-0.01096,0.0,-0.0,-0.01046,0.0,-0.0,-0.0109,0.0,-0.0,-0.0111,0.0,-0.0,-0.01272,0.0,-0.0,-0.01434,0.0,-0.0,-0.01608,-0.0,-0.0,-0.01683,-0.0,-0.0,-0.01799,-0.0,-0.0,-0.0187,-0.0,-0.0,-0.01998,-0.0,-0.0,-0.02071,-0.0,-0.0,-0.02291,-0.0,-0.0,-0.02406,-0.0,-0.0,-0.02543,-0.0,-0.0,-0.02683,-0.0,-0.0,-0.02806,-0.0,-0.0,-0.02849,-0.0,-0.0,-0.02907,-0.0,-0.0,-0.02915,-0.0,-0.0,-0.02961,-0.0,-0.0,-0.02951,-0.0,-0.0,-0.02878,-0.0,-0.0,-0.02824,-0.0,-0.0,-0.02835,-0.0,-0.0,-0.02786,0.0,-0.0,-0.02767,0.0,-0.0,-0.02667,0.0,-0.0,-0.02542,0.0,-0.0,-0.02401,0.0,-0.0,-0.02212,0.0,-0.0,-0.02217,0.0,-0.0,-0.02239,0.0,-0.0,-0.02323,0.0,-0.0,-0.02395,0.0,-0.0,-0.02365,0.0,-0.0,-0.02219,0.0,-0.0,-0.02057,0.0,-0.0,-0.02025,0.0,-0.0,-0.02161,0.0,-0.0,-0.02234,0.0,-0.0,-0.02236,0.0,-0.0,-0.02092,0.0,-0.0,-0.01899,0.0,-0.0,-0.01717,0.0,-0.0,-0.01733,0.0,-0.0,-0.01794,0.0,-0.0,-0.01842,0.0,-0.0,-0.01807,0.0,-0.0],"type":"vector"}],"blendMode":2500};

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

// original entry points
const spkmodSnowPlane = spkmodWinter.snow;
const spkmodOrbs = spkmodWinter.orbs;
const spkmodEmoteTest = spkmodWinter.emote;

const spkmodWinter = (function () {
	const KEY = Symbol.for("spkmod.winter.instance");
	for (const k of [KEY, Symbol.for("spkmod.snowplane.instance")]) if (typeof window[k] === "function") { try { window[k](); } catch (e) {} }   // stop older instances


	const ZONE_ID = 1;
	const PLANE = { x: 69.8, z: 82.8, w: 16.5, h: 10.5 }, PLANE_TOL = 0.3, PLANE_POS_TOL = 2;
	const CHECK_MS = 500, TICK_MS = 2000;

	const gs = () => window.gameState;
	const inZone = () => { const g = gs(); return !!g && g.zoneId != null && Number(g.zoneId) % 10000 === ZONE_ID; };
	const rootOf = o => { while (o && o.parent) o = o.parent; return o; };
	const isUnder = (o, c) => { for (let q = o; q; q = q.parent) if (q === c) return true; return false; };

	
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

	let S = null, snowEnabled = startState(SNOW_TOGGLE.flag, SNOW_TOGGLE.storage), building = false, DTClass = null;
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
		const attached = o => { for (let p = o; p && p !== c.parent; p = p.parent) if (p.userData && (p.userData.spkmodSkinAttachment || p.userData.spkmodSkinHandProp || p.userData.spkmodWinterProp)) return true; return false; };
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
			if (!orig) return;
			const info = planeInfo(orig);
			if (!info) return;
			const DT = await dtClass(scene);
			if (!DT) return;
			if (!snowEnabled || S) return;
			const srcMat = Array.isArray(orig.material) ? orig.material[0] : orig.material;
			if (!srcMat || srcMat.isShaderMaterial || typeof srcMat.clone !== "function") return;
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
				try { trailStep(trail, info, entities(now), dt); } catch (e) {}
			};
			scene.add(mesh);
			S = { mesh: mesh, orig: orig, info: info, trail: trail, geo: geo, mat: mat, hid: orig.visible, balls: null, ballsAt: -1e9 };
			orig.visible = false;
		} catch (e) {}
		finally { building = false; }
	}
	function snowTick(scene) {
		if (!snowEnabled) return;
		if (!S) { if (scene && inZone()) snowBuild(); return; }
		if (!scene || rootOf(S.orig) !== scene || !inZone()) { S.orig = null; snowTeardown(); }
	}

	function applySnowEnabled(on, persist, silentToast) {
		snowEnabled = on === undefined ? !snowEnabled : !!on;
		if (snowEnabled) snowBuild(); else snowTeardown();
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
	// custom emotes (extra slots in the T radial; zone 1 only, not in a vehicle)
	// =====================================================================================
	const STOP_ON_MOVE = true;             // stop a looping emote as soon as the player moves
	const MOVE_EPS = 0.05;                 // movement threshold (world units) for STOP_ON_MOVE
	const EMOTE_FADE = 0.2;                // cross fade in seconds
	const VR = 200;                        // virtual cursor radius (movement units) while the pointer is locked
	const IDLE_POLL = 250;                 // ms between cheap "is the radial open?" checks while it is closed
	const LOOP_CHECK_MS = 100;             // movement / model / zone / vehicle checks while an emote loops
	const WEDGE = "sr-emote-radial__wedge", LBL = "sr-emote-radial__label", HL = WEDGE + "--highlighted";
	const EMOTE_TOGGLE = { flag: "spkmodEmoteEnabled", storage: "spkmod-emote-enabled", panel: "emoteToggleInput", toast: "snowEmote", label: "☃️ Snow Emote" };

	// one entry per extra radial slot (in this order, right after the game's placeholder slot)
	// prop: GLB attached to a bone while the emote runs; pos = bone-local offset, rot = XYZ degrees, scale = uniform
	// steam: vertical noise billboard rising from the prop (world up), see makeSteam()
	// face: facial expression key while the emote runs (restored afterwards)
	const EMOTES = [
		{ id: "snow", label: "Snow Angel", labelKey: "snowEmoteLabel", clip: PILL_CLIP, loop: true, anim: null },
		{ id: "cocoa", label: "Hot Cocoa", labelKey: "cocoaEmoteLabel", clip: "spkmod_cocoa", loop: true, anim: null,
			face: "closed_lash_smile",
			prop: { url: "https://speakirpg.overture.io.kr/models/snowman/prop-cocoa-mug.glb", bone: "lhand",
				pos: [7.647, 6.938, -6.08], rot: [153.85, 162.12, 56.67], scale: 100 },
			// steam billboard above the prop: at = emitter point in prop-mesh space (cup rim), w / h relative to the prop height
			steam: { at: [-0.004, 0.043, 0], propH: 0.122, w: 2, h: 2, alpha: 0.5, speed: 0.6, color: [1, 1, 1] } },
	];
	const emoteById = id => EMOTES.find(e => e.id === id);
	const emoteLabel = e => (typeof tCustom === "function" ? tCustom(e.labelKey, e.label) : e.label);

	let emoteOn = false, allowed = false, modded = false, tHeld = false, raf = 0, poll = 0, mo = null, moTarget = null;
	let L = null, idx = -1, wasOpen = false, vx = 0, vy = 0, mx = 0, my = 0;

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

	// game wedges (placeholder included) + one wedge per custom emote, equal angles; the custom wedges follow the placeholder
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
		const order = info.slice(0, at + 1).concat(EMOTES.map(e => ({ emote: e })), info.slice(at + 1));
		const n = info.length, N = order.length, step = Math.PI * 2 / N, ro = info[0].p.ro, ri = info[0].p.ri;
		let start = info[0].p.c - Math.PI / n;
		let shift = 0; order.forEach((o, k) => { if (o.p) shift += Math.atan2(Math.sin(o.p.c - (start + (k + 0.5) * step)), Math.cos(o.p.c - (start + (k + 0.5) * step))); });
		start += shift / n;

		const box = wedges[0].parentElement, src = info.find(i => !i.w.classList.contains(WEDGE + "--reserved")) || info[0];
		for (const o of order) {
			if (!o.emote) continue;
			const id = o.emote.id;
			let w = box.querySelector("." + WEDGE + '[data-spkmod="emote-' + id + '"]'), lb = box.querySelector('[data-spkmod="emote-' + id + '-label"]');
			if (!w) {
				w = src.w.cloneNode(false);
				for (const k of Object.keys(w.dataset)) delete w.dataset[k];
				w.dataset.spkmod = "emote-" + id;
				w.classList.remove(HL);
				w.setAttribute("aria-disabled", "false");
				w.addEventListener("click", () => play(id));
				lb = (src.lb || document.createElement("span")).cloneNode(false);
				for (const k of Object.keys(lb.dataset)) delete lb.dataset[k];
				lb.className = LBL;
				lb.dataset.spkmod = "emote-" + id + "-label";
				lb.textContent = emoteLabel(o.emote);
				box.appendChild(w); box.appendChild(lb);
			}
			o.w = w; o.lb = lb;
		}
		const labR = info.filter(i => i.lb).map(i => { const l = parseFloat(i.lb.dataset.spkmodOrigLeft || i.lb.style.left), t = parseFloat(i.lb.dataset.spkmodOrigTop || i.lb.style.top); return Math.hypot(l - 50, t - 50); });
		const lr = labR.length ? labR.reduce((a, b) => a + b) / labR.length : (ro + ri) / 2;

		const slots = [];
		order.forEach((o, k) => {
			const a0 = start + k * step, a1 = a0 + step, c = a0 + step / 2, own = !!o.emote;
			if (!own) setKeep(o.w, "clipPath", poly(a0, a1, ro, ri)); else o.w.style.clipPath = poly(a0, a1, ro, ri);
			if (o.lb) { const left = f2(50 + lr * Math.cos(c)) + "%", top = f2(50 + lr * Math.sin(c)) + "%"; if (!own) { setKeep(o.lb, "left", left); setKeep(o.lb, "top", top); } else { o.lb.style.left = left; o.lb.style.top = top; } }
			slots.push({ w: o.w, emote: own ? o.emote.id : null, orig: own ? null : o.p.c, name: o.lb ? o.lb.textContent : "?" });
		});
		return { ring: ring, slots: slots, step: step, start: start, dead: ri / 50, fresh: true };
	}

	function restoreRadial() {
		for (const el of document.querySelectorAll("[data-spkmod-orig-clip-path], [data-spkmod-orig-left], [data-spkmod-orig-top]")) {
			for (const p of ["clipPath", "left", "top"]) {
				const P = p[0].toUpperCase() + p.slice(1), k = "spkmodOrig" + P;
				if (k in el.dataset) { el.style[p] = el.dataset[k]; delete el.dataset[k]; delete el.dataset["spkmodNew" + P]; }
			}
		}
		for (const el of document.querySelectorAll('[data-spkmod^="emote-"]')) el.remove();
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
		if (open && !wasOpen) {
			allowed = emoteAllowed();
			if (allowed) for (const e of EMOTES) if (e.prop) loadProp(e.prop.url);   // preload props while the radial is open
		}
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
			if (L) modded = true;
			watchRing(L ? L.ring : null);
		}
		wasOpen = open;
		if (!open) clickDone = false;
		if (!open || !L) {
			idx = -1;
			if (!open && !tHeld) { unwatchRing(); return; }   // closed: stop the frame loop until the next wake-up
			raf = requestAnimationFrame(frame);
			return;
		}
		const k = pick();
		if (k !== idx || L.fresh) { idx = k; L.fresh = false; applyHL(); }   // DOM writes only on change; the observer re-applies if the game resets classes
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
		if (e.code === "KeyT") { tHeld = true; clickDone = false; startFrames(); }
	}
	// left click on the radial: the game picks by ITS OWN wedge geometry, so the custom wedges never get the click -> decide here with our own pick (idx)
	let clickDone = false;
	// the game closes its radial (state, not only the look) when T is released: after a click on a custom emote we send that release ourselves
	function keyUpT() {
		const init = { key: "t", code: "KeyT", keyCode: 84, which: 84, bubbles: true, cancelable: true, composed: true };
		(document.activeElement || document.body).dispatchEvent(new KeyboardEvent("keyup", init));
	}
	function onClickSel(e) {
		if (e.button !== 0 || !L || !(isOpen() || wasOpen)) return;
		if ((e.type === "mousedown" || e.type === "pointerdown") && !clickDone) {
			const s = idx >= 0 ? L.slots[idx] : null;
			if (s && s.emote) { clickDone = true; steer(null); keyUpT(); }   // custom emote: cursor to the centre (selects nothing) + a T release, exactly like letting go of T: the game closes the radial itself, onKeyUp plays the emote
			else if (s) steer(s.orig);                                                                          // game slot: point the game's own cursor at its original wedge
		}
		if (clickDone) { e.preventDefault(); e.stopImmediatePropagation(); }                                      // the game must not act on this click
	}
	const CLICK_EVS = ["pointerdown", "mousedown", "pointerup", "mouseup", "click"];
	function onKeyUp(e) {
		if (e.code !== "KeyT") return;
		tHeld = false;
		if (!L || !(isOpen() || wasOpen)) return;   // the game may already have closed the radial when this handler runs
		const s = idx >= 0 ? L.slots[idx] : null;
		if (s && s.emote) { const id = s.emote; steer(null); setTimeout(() => play(id), 50); }
		else {
			if (s && looping) stopLoop();     // a game emote was picked: free the game's state machine first (a running cast loop blocks it)
			steer(s ? s.orig : null);
		}
	}

	// ---- facial expression (game's faceExpression override; the mod's locked expression is restored afterwards) ----
	function setFace(key) {
		const av = gs() && gs().localAvatar;
		if (!av) return;
		try {
			if (typeof setAvatarFacialExpression === "function") {
				setAvatarFacialExpression(av, key || (typeof lunLockedFacialExpression !== "undefined" ? lunLockedFacialExpression : "none"));
				return;
			}
			const fe = av.faceExpression;
			if (!fe) return;
			if (key) { if (fe.beginOverride) fe.beginOverride(); if (fe.setOverrideExpression) fe.setOverrideExpression(key); }
			else if (fe.endOverride) fe.endOverride();
		} catch (e) {}
	}

	// face override left by a game emote: end it unless the mod keeps a locked expression
	function clearGameFace() {
		const av = gs() && gs().localAvatar, fe = av && av.faceExpression;
		if (!fe) return;
		const locked = typeof lunLockedFacialExpression !== "undefined" ? lunLockedFacialExpression : "none";
		if (locked && locked !== "none") return;
		try { if (typeof fe.endOverride === "function") fe.endOverride(); } catch (e) {}
	}

	// ---- props (GLB loaded once per URL, cloned per attach) ----
	const propCache = new Map();                                                                       // url -> Promise<template>
	async function loadProp(url) {
		if (!propCache.has(url)) propCache.set(url, (async () => {
			let Loader = null, meshopt = null;
			if (typeof spkmodEnsureGLTFLoader === "function") {
				Loader = await spkmodEnsureGLTFLoader();
				meshopt = (typeof _spkmodMeshoptDecoder !== "undefined" && _spkmodMeshoptDecoder) || (window.THREE && window.THREE.MeshoptDecoder) || null;
			} else {
				Loader = (await import("https://esm.sh/v135/three@0.185.0/examples/jsm/loaders/GLTFLoader.js")).GLTFLoader;
			}
			const loader = new Loader();
			if (meshopt) { if (meshopt.ready) await meshopt.ready; loader.setMeshoptDecoder(meshopt); }
			const gltf = await loader.loadAsync(url);
			// use the mesh itself (geometry in its own local frame), like the prop in the source FBX
			let mesh = null;
			gltf.scene.traverse(o => { if (!mesh && o.isMesh) mesh = o; });
			return mesh || gltf.scene;
		})().catch(() => { propCache.delete(url); return null; }));
		return propCache.get(url);
	}
	const DEG = Math.PI / 180;
	function applyPropTransform(obj, p) {
		obj.position.set(p.pos[0], p.pos[1], p.pos[2]);
		obj.rotation.set(p.rot[0] * DEG, p.rot[1] * DEG, p.rot[2] * DEG, "XYZ");
		obj.scale.setScalar(p.scale);
	}
	function findBone(root, key) {
		let hit = null;
		root.traverse(o => { if (!hit && o.isBone && o.name && o.name.replace(/[\s_]/g, "").toLowerCase().replace(/^bip\d+/, "") === key) hit = o; });
		return hit;
	}
	async function attachProp(state, e) {
		const tpl = await loadProp(e.prop.url);
		if (!tpl || looping !== state) return;                                                        // emote stopped while loading
		let root = null; try { root = state.act.getMixer().getRoot(); } catch (err) {}
		const bone = root && findBone(root, e.prop.bone);
		if (!bone) return;
		const obj = tpl.clone(true);
		obj.name = "spkmod_emote_prop_" + e.id;
		obj.frustumCulled = false;
		obj.userData = Object.assign({}, obj.userData, { spkmodWinterProp: true, outlineParameters: { visible: false } });
		applyPropTransform(obj, e.prop);
		bone.add(obj);
		state.prop = obj;
		if (e.steam) makeSteam(state, obj, e.steam);
	}

	// ---- steam: one vertical billboard quad above the prop, noise drawn in the fragment shader ----
	const STEAM_GLSL = [
		"float stH(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }",
		"float stN(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);",
		"	return mix(mix(stH(i), stH(i + vec2(1.0, 0.0)), f.x), mix(stH(i + vec2(0.0, 1.0)), stH(i + vec2(1.0, 1.0)), f.x), f.y); }",
		"float stF(vec2 p) { float v = 0.0, a = 0.5; for (int i = 0; i < 4; i++) { v += a * stN(p); p *= 2.03; a *= 0.5; } return v; }",
	].join("\n");
	const STEAM_FS = [
		"#include <color_fragment>",
		"{",
		"	float y = vStUv.y, t = uStTime * uStSpeed;",
		"	float x = vStUv.x - 0.5 + sin(y * 6.0 - t * 2.5) * 0.08 * y;",                          // sideways wobble, stronger at the top
		"	float wdt = mix(0.10, 0.42, y);",                                                        // narrow at the cup, wider above
		"	float side = 1.0 - smoothstep(wdt * 0.45, wdt, abs(x));",
		"	float n = stF(vec2(x * 3.0 + 7.3, y * 2.6 - t));",                                         // noise rising upwards
		"	float a = side * smoothstep(0.0, 0.12, y) * (1.0 - smoothstep(0.5, 1.0, y)) * smoothstep(0.32, 0.72, n);",
		"	diffuseColor = vec4(uStColor, a * uStAlpha);",
		"}",
	].join("\n");
	function makeSteam(state, prop, cfg) {
		const scene = gs() && gs().scene, C = scene && sharedPlane(scene, true);
		if (!C || !C.plane || !C.Basic) return;
		const BG = Object.getPrototypeOf(C.plane.geometry.constructor.prototype).constructor;
		const Attr = C.plane.geometry.attributes.position.constructor;
		const geo = new BG();                                                                           // unit quad, bottom edge at the origin
		geo.setAttribute("position", new Attr(new Float32Array([-0.5, 0, 0, 0.5, 0, 0, -0.5, 1, 0, 0.5, 1, 0]), 3));
		geo.setIndex([0, 1, 2, 1, 3, 2]);
		const U = { uStTime: { value: 0 }, uStSpeed: { value: cfg.speed }, uStAlpha: { value: cfg.alpha }, uStColor: { value: cfg.color.slice(0, 3) } };
		const mat = new C.Basic({ transparent: true, depthWrite: false, side: 2 });
		mat.userData.outlineParameters = { visible: false };
		mat.customProgramCacheKey = () => "spkmod-steam-v1";
		mat.onBeforeCompile = sh => {
			Object.assign(sh.uniforms, U);
			sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying vec2 vStUv;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvStUv = vec2(position.x + 0.5, position.y);");
			sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nuniform float uStTime, uStSpeed, uStAlpha;\nuniform vec3 uStColor;\nvarying vec2 vStUv;\n" + STEAM_GLSL).replace("#include <color_fragment>", STEAM_FS);
		};
		const mesh = new C.plane.constructor(geo, mat);
		mesh.name = "spkmod_emote_steam";
		mesh.frustumCulled = false; mesh.matrixAutoUpdate = false; mesh.renderOrder = 2;
		const t0 = performance.now();
		// follow the cup rim, stay vertical, turn around world Y towards the camera
		mesh.onBeforeRender = (r, sc, cam) => {
			const e = prop.matrixWorld.elements, a = cfg.at;
			const px = e[0] * a[0] + e[4] * a[1] + e[8] * a[2] + e[12], py = e[1] * a[0] + e[5] * a[1] + e[9] * a[2] + e[13], pz = e[2] * a[0] + e[6] * a[1] + e[10] * a[2] + e[14];
			const hgt = cfg.propH * Math.hypot(e[4], e[5], e[6]);                                       // prop height in world units
			const ce = cam.matrixWorld.elements;
			mesh.position.set(px, py, pz);
			mesh.rotation.set(0, Math.atan2(ce[12] - px, ce[14] - pz), 0);
			mesh.scale.set(hgt * cfg.w, hgt * cfg.h, 1);
			mesh.updateMatrix(); mesh.matrixWorld.copy(mesh.matrix);
			U.uStTime.value = (performance.now() - t0) / 1000;
		};
		scene.add(mesh);
		state.steam = { mesh: mesh, geo: geo, mat: mat };
	}
	function removeSteam(st) {
		if (!st) return;
		if (st.mesh.parent) st.mesh.parent.remove(st.mesh);
		st.geo.dispose(); st.mat.dispose();
	}

	// ---- playback ----
	const actions = new WeakMap();                                                                     // mixer -> { emoteId: action }
	function customAction(mixer, e) {
		let A = actions.get(mixer);
		if (!A) actions.set(mixer, A = {});
		if (A[e.id]) return A[e.id];
		const any = mixer._actions && mixer._actions[0];
		const Clip = (any && any.getClip().constructor) || (window.THREE && window.THREE.AnimationClip);
		if (!Clip || typeof Clip.parse !== "function") return null;
		const clip = Clip.parse(e.anim);
		clip.name = e.clip;
		clip.uuid = "spkmod-emote-" + e.id;   // the JSON has no uuid: without a unique one the mixer would reuse the first clip's action for every emote
		A[e.id] = mixer.clipAction(clip);
		return A[e.id];
	}

	let looping = null;                    // { id, act, ctrl, prev, timer, t0, prop, steam, face } while an emote runs
	const INTERRUPT_GRACE = 600;           // ms after the start before a vanished clip counts as "taken over by the game"

	// remove everything the emote added (prop, steam, face); handBack = return the character to the game's idle / walk
	function stopLoop(handBack = true) {
		if (!looping) return;
		const { act, ctrl, prev, timer, prop, face, steam } = looping;
		looping = null;
		clearInterval(timer);
		if (prop && prop.parent) prop.parent.remove(prop);
		removeSteam(steam);
		if (face) setFace(null);
		if (!handBack) return;                // the game already plays something else (e.g. dance chosen from the radial)
		if (ctrl) {
			try {
				if (typeof ctrl.stopCastLoop === "function") ctrl.stopCastLoop();
				if (typeof ctrl.crossFadeToLocomotion === "function") ctrl.crossFadeToLocomotion();
				return;
			} catch (e) {}
		}
		act.fadeOut(EMOTE_FADE);
		for (const a of prev) { a.stopFading(); a.enabled = true; a.fadeIn(EMOTE_FADE).play(); }
	}
	// one timer while running: model replaced (re-scale) / game took over (other emote, dance, ...) / moved / zone / vehicle
	function watchLoop(pc) {
		const x0 = pc.position.x, z0 = pc.position.z;
		return setInterval(() => {
			const lp = looping; if (!lp) return;
			let root = null; try { root = lp.act.getMixer().getRoot(); } catch (e) {}
			if (!isUnder(root, pc)) { lp.act.stop(); stopLoop(false); return; }
			if (performance.now() - lp.t0 > INTERRUPT_GRACE && (!lp.act.isRunning() || lp.act.getEffectiveWeight() < 0.05)) { stopLoop(false); return; }
			if ((STOP_ON_MOVE && Math.hypot(pc.position.x - x0, pc.position.z - z0) > MOVE_EPS) || !emoteAllowed()) stopLoop();
		}, LOOP_CHECK_MS);
	}

	// any game emote (radial click, panel button, ...) goes through gameState.sendEmoteNow: stop our emote right before it
	function hookSendEmote() {
		const g = gs();
		if (!g || typeof g.sendEmoteNow !== "function" || g.sendEmoteNow.spkmodWinter) return;
		const orig = g.sendEmoteNow;
		const wrapped = function () { if (looping) stopLoop(); return orig.apply(this, arguments); };
		wrapped.spkmodWinter = orig;
		g.sendEmoteNow = wrapped;
	}
	function unhookSendEmote() {
		const g = gs();
		if (g && g.sendEmoteNow && g.sendEmoteNow.spkmodWinter) g.sendEmoteNow = g.sendEmoteNow.spkmodWinter;
	}

	// register the action in the game's controller so its state machine plays it like its own cast loop
	function registerAction(ctrl, name, act) {
		if (!ctrl || !ctrl.actions) return false;
		if (ctrl.actions instanceof Map) ctrl.actions.set(name, act);
		ctrl.actions[name] = act;
		return true;
	}

	function play(id) {
		const same = looping && looping.id === id;
		if (looping) stopLoop(same);           // switching emotes: no hand-back in between
		if (same) return;                      // pressing the running emote again stops it
		const e = emoteById(id);
		if (!e || !emoteAllowed()) return;
		const pc = gs().playerContainer;
		const mixer = mixerFor(pc, null, true, performance.now(), true).m;
		if (!mixer) return;
		hookSendEmote();
		const act = customAction(mixer, e);
		if (!act) return;
		act.setLoop(e.loop ? 2201 : 2200, e.loop ? Infinity : 1);   // THREE.LoopRepeat / LoopOnce
		act.clampWhenFinished = !e.loop;
		let ctrl = localCtrl(), prev = [];
		if (ctrl && ctrl.mixer === mixer && registerAction(ctrl, e.clip, act) && typeof (e.loop ? ctrl.playCastLoop : ctrl.playOneShot) === "function") {
			// the game ends its current state (dance, emote, ...) and blends to our clip itself
			try {
				if (typeof ctrl.exitEmoteIdle === "function") ctrl.exitEmoteIdle();
				if (e.loop) ctrl.playCastLoop(e.clip); else ctrl.playOneShot(e.clip, "emote");
			} catch (err) { ctrl = null; }
		} else ctrl = null;
		if (!ctrl) {                          // fallback without the controller API: blend by hand
			prev = mixer._actions.filter(a => a !== act && a.isRunning() && a.getEffectiveWeight() > 0);
			for (const a of prev) a.fadeOut(EMOTE_FADE);
			act.reset();
			act.fadeIn(EMOTE_FADE).play();
		}
		const state = looping = { id: id, act: act, ctrl: ctrl, prev: prev, timer: 0, t0: performance.now(), prop: null, steam: null, face: !!e.face };
		state.timer = watchLoop(pc);
		if (e.face) setFace(e.face);
		else clearGameFace();                 // no own expression: drop a face left over from a game emote (e.g. dance)
		if (e.prop) attachProp(state, e);
		if (!e.loop) {
			const done = ev => {
				if (ev.action !== act) return;
				mixer.removeEventListener("finished", done);
				if (looping === state) stopLoop();
			};
			mixer.addEventListener("finished", done);
		}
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
			for (const t of CLICK_EVS) window.addEventListener(t, onClickSel, true);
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
			for (const t of CLICK_EVS) window.removeEventListener(t, onClickSel, true);
			restoreRadial();
			unhookSendEmote();
			wasOpen = false; tHeld = false;
		}
		return emoteOn;
	}
	function applyEmoteEnabled(on, persist, silentToast) {
		setEmote(on);
		persistToggle(EMOTE_TOGGLE, emoteOn, persist, silentToast);
		return emoteOn;
	}

	// custom animations (THREE.AnimationClip.toJSON format), corrected to the original Bip001 bone axes; root and scale tracks removed
	// snowang1el.fbx (Spine / feet were re-oriented by Blender's "Automatic Bone Orientation")
	emoteById("snow").anim = {"name":"spkmod_test","duration":3.0,"tracks":[{"name":"Bip001_L_Hand.position","times":[0,3.0],"values":[6.76223,-0.0,0.0,6.76223,-0.0,0.0],"type":"vector"},{"name":"Bip001_L_Hand.quaternion","times":[0.0,0.0333,0.0667,0.1,0.1333,0.1667,0.2,0.2333,0.2667,0.3,0.3333,0.3667,0.4,0.4333,0.4667,0.5,0.5333,0.5667,0.6,0.6333,0.6667,0.7,0.7333,0.7667,0.8,0.8333,0.8667,0.9,0.9333,0.9667,1.0,1.0333,1.0667,1.1,1.1333,1.1667,1.2,1.2333,1.2667,1.3,1.3333,1.3667,1.4,1.4333,1.4667,1.5,1.5333,1.5667,1.6,1.6333,1.6667,1.7,1.7333,1.7667,1.8,1.8333,1.8667,1.9,1.9333,1.9667,2.0,2.0333,2.0667,2.1,2.1333,2.1667,2.2,2.2333,2.2667,2.3,2.3333,2.3667,2.4,2.4333,2.4667,2.5,2.5333,2.5667,2.6,2.6333,2.6667,2.7,2.7333,2.7667,2.8,2.8333,2.8667,2.9,2.9333,2.9667,3.0],"values":[-0.797,0.0663,-0.03402,0.59937,-0.79692,0.06628,-0.034,0.59948,-0.79684,0.06625,-0.03398,0.59959,-0.79676,0.06623,-0.03396,0.5997,-0.79667,0.06622,-0.03392,0.59981,-0.79659,0.06623,-0.03385,0.59992,-0.79651,0.06626,-0.03377,0.60004,-0.79642,0.06625,-0.0336,0.60016,-0.79634,0.06622,-0.03338,0.60028,-0.79626,0.0662,-0.03311,0.60041,-0.79618,0.06616,-0.03276,0.60054,-0.7961,0.06611,-0.03233,0.60067,-0.79602,0.06606,-0.03182,0.60081,-0.79594,0.066,-0.03121,0.60096,-0.79586,0.06592,-0.03051,0.60111,-0.79594,0.06584,-0.02968,0.60105,-0.79602,0.06575,-0.02874,0.601,-0.79611,0.06564,-0.02767,0.60095,-0.79619,0.06551,-0.02647,0.60091,-0.79627,0.06537,-0.02514,0.60087,-0.79636,0.06521,-0.02366,0.60083,-0.79644,0.06502,-0.02202,0.6008,-0.79653,0.06482,-0.02023,0.60078,-0.79661,0.0646,-0.01826,0.60075,-0.7967,0.06436,-0.01612,0.60073,-0.79678,0.06409,-0.0138,0.6007,-0.79686,0.06379,-0.01127,0.60067,-0.79695,0.06348,-0.00856,0.60064,-0.79705,0.06276,-0.00479,0.60062,-0.7972,0.06132,0.00074,0.60059,-0.79737,0.05925,0.00776,0.60052,-0.79756,0.05666,0.01606,0.60036,-0.79775,0.05363,0.02542,0.60006,-0.79793,0.05026,0.03557,0.5996,-0.79834,0.04661,0.0463,0.59861,-0.79873,0.04278,0.05737,0.59742,-0.79908,0.03888,0.06849,0.59604,-0.7994,0.03499,0.07944,0.59449,-0.79931,0.03124,0.08998,0.59332,-0.79919,0.0277,0.09985,0.59208,-0.79906,0.02445,0.10883,0.59082,-0.79892,0.02157,0.11671,0.58962,-0.79878,0.01918,0.12322,0.58856,-0.79865,0.01736,0.12815,0.58774,-0.79855,0.0162,0.13128,0.58722,-0.79847,0.0158,0.13237,0.58708,-0.79843,0.01609,0.13164,0.5873,-0.79841,0.01688,0.12952,0.58777,-0.79841,0.01812,0.12614,0.58847,-0.79843,0.01977,0.12163,0.58935,-0.79844,0.02177,0.1161,0.59037,-0.79846,0.02407,0.10969,0.59148,-0.79848,0.02663,0.10252,0.59263,-0.79849,0.02938,0.09469,0.59379,-0.79848,0.03229,0.08638,0.59492,-0.79846,0.03529,0.07768,0.59598,-0.79841,0.03835,0.06872,0.59695,-0.79835,0.04141,0.05966,0.5978,-0.79827,0.04442,0.05062,0.59853,-0.79816,0.04735,0.04171,0.59913,-0.79805,0.05013,0.03311,0.59959,-0.79792,0.05272,0.02492,0.59993,-0.79779,0.05508,0.01726,0.60017,-0.7977,0.05714,0.0103,0.60025,-0.79762,0.05887,0.00414,0.60026,-0.79755,0.06021,-0.0011,0.60023,-0.79751,0.06111,-0.00526,0.60018,-0.79748,0.06175,-0.00871,0.60012,-0.79744,0.06233,-0.01187,0.60005,-0.79741,0.06286,-0.01475,0.59998,-0.79738,0.06334,-0.01736,0.5999,-0.79734,0.06378,-0.01974,0.59982,-0.79731,0.06417,-0.02187,0.59975,-0.79728,0.06451,-0.02377,0.59967,-0.79726,0.06482,-0.02547,0.59961,-0.79723,0.06509,-0.02697,0.59955,-0.79721,0.06533,-0.02828,0.59949,-0.79718,0.06553,-0.02942,0.59945,-0.79716,0.0657,-0.03039,0.59941,-0.79714,0.06585,-0.03122,0.59938,-0.79713,0.06597,-0.03191,0.59935,-0.79711,0.06606,-0.03247,0.59933,-0.79709,0.06614,-0.03293,0.59932,-0.79708,0.0662,-0.03328,0.59931,-0.79707,0.06624,-0.03355,0.59931,-0.79706,0.06625,-0.03373,0.59931,-0.79704,0.06629,-0.03387,0.59932,-0.79703,0.06627,-0.03394,0.59933,-0.79702,0.06627,-0.03398,0.59934,-0.79701,0.06628,-0.034,0.59935,-0.797,0.0663,-0.03402,0.59937],"type":"quaternion"},{"name":"Bip001_Spine1.position","times":[0,3.0],"values":[6.15067,-0.00514,-0.0,6.15067,-0.00514,-0.0],"type":"vector"},{"name":"Bip001_Spine1.quaternion","times":[0,3.0],"values":[-0.00047,-0.02141,-0.12956,-0.99134,-0.00047,-0.02141,-0.12956,-0.99134],"type":"quaternion"},{"name":"Bip001_L_Foot.position","times":[0,3.0],"values":[6.87612,-0.0,0.0,6.87612,-0.0,0.0],"type":"vector"},{"name":"Bip001_L_Foot.quaternion","times":[0,3.0],"values":[0.11022,-0.03786,-0.01236,0.99311,0.11022,-0.03786,-0.01236,0.99311],"type":"quaternion"},{"name":"Bip001_R_Toe0.position","times":[0,3.0],"values":[2.68983,5.1788,-1e-05,2.68983,5.1788,-1e-05],"type":"vector"},{"name":"Bip001_R_Toe0.quaternion","times":[0,3.0],"values":[0.15083,0.19969,-0.73604,-0.62899,0.15083,0.19969,-0.73604,-0.62899],"type":"quaternion"},{"name":"Bip001_R_Thigh.position","times":[0,3.0],"values":[-3.54626,0.00492,-5.60983,-3.54626,0.00492,-5.60983],"type":"vector"},{"name":"Bip001_R_Thigh.quaternion","times":[0.0,0.0333,0.0667,0.1,0.1333,0.1667,0.2,0.2333,0.2667,0.3,0.3333,0.3667,0.4,0.4333,0.4667,0.5,0.5333,0.5667,0.6,0.6333,0.6667,0.7,0.7333,0.7667,0.8,0.8333,0.8667,0.9,0.9333,0.9667,1.0,1.0333,1.0667,1.1,1.1333,1.1667,1.2,1.2333,1.2667,1.3,1.3333,1.3667,1.4,1.4333,1.4667,1.5,1.5333,1.5667,1.6,1.6333,1.6667,1.7,1.7333,1.7667,1.8,1.8333,1.8667,1.9,1.9333,1.9667,2.0,2.0333,2.0667,2.1,2.1333,2.1667,2.2,2.2333,2.2667,2.3,2.3333,2.3667,2.4,2.4333,2.4667,2.5,2.5333,2.5667,2.6,2.6333,2.6667,2.7,2.7333,2.7667,2.8,2.8333,2.8667,2.9,2.9333,2.9667,3.0],"values":[0.12196,0.83576,-0.50882,0.16654,0.12173,0.83596,-0.50868,0.16615,0.12112,0.83631,-0.50864,0.16492,0.12016,0.83682,-0.50868,0.16292,0.11885,0.83746,-0.50881,0.16016,0.11721,0.83823,-0.50901,0.15668,0.11522,0.83926,-0.50901,0.15256,0.11293,0.84039,-0.50907,0.1478,0.11034,0.84161,-0.50916,0.14241,0.10748,0.84295,-0.50917,0.13648,0.10436,0.84436,-0.50919,0.13001,0.10098,0.84584,-0.50914,0.12302,0.09738,0.84734,-0.50909,0.11558,0.09358,0.84887,-0.50897,0.10772,0.08957,0.85041,-0.50882,0.09944,0.0854,0.85192,-0.50861,0.09083,0.08107,0.85341,-0.50834,0.0819,0.07659,0.85485,-0.50801,0.07268,0.07201,0.85624,-0.50762,0.06325,0.06732,0.85754,-0.50716,0.05362,0.06255,0.85878,-0.50662,0.04382,0.05773,0.85991,-0.50604,0.03393,0.05287,0.86095,-0.50537,0.02398,0.04799,0.86188,-0.50465,0.01398,0.04312,0.86271,-0.50385,0.00402,0.03827,0.86341,-0.50301,-0.00587,0.03346,0.86402,-0.50211,-0.01568,0.02874,0.8645,-0.50118,-0.02532,0.0241,0.86489,-0.50018,-0.03476,0.01955,0.86516,-0.49918,-0.044,0.01516,0.86535,-0.49814,-0.05294,0.01091,0.86543,-0.49711,-0.06157,0.00682,0.86545,-0.49604,-0.06987,0.00292,0.86538,-0.49504,-0.07775,-0.00076,0.86527,-0.49402,-0.08521,-0.00422,0.86512,-0.493,-0.09222,-0.00744,0.86489,-0.4921,-0.09872,-0.01039,0.86466,-0.49123,-0.10467,-0.01306,0.86443,-0.49039,-0.11007,-0.01542,0.86422,-0.48959,-0.11485,-0.01751,0.86384,-0.4892,-0.11899,-0.01927,0.8635,-0.48887,-0.12246,-0.02067,0.86322,-0.48862,-0.12521,-0.02169,0.863,-0.48845,-0.12722,-0.02235,0.86284,-0.48837,-0.12844,-0.02255,0.86276,-0.48839,-0.12887,-0.02232,0.86277,-0.48851,-0.12839,-0.02161,0.86287,-0.48875,-0.12697,-0.02046,0.86304,-0.48908,-0.12467,-0.01888,0.86328,-0.48951,-0.12153,-0.0169,0.86358,-0.49003,-0.11757,-0.01454,0.86392,-0.49061,-0.11287,-0.01182,0.86428,-0.49125,-0.10745,-0.00876,0.86467,-0.49194,-0.10133,-0.0054,0.86505,-0.49266,-0.0946,-0.00178,0.86522,-0.49374,-0.08727,0.00212,0.86536,-0.49482,-0.07938,0.00625,0.86545,-0.4959,-0.07101,0.0106,0.86544,-0.49703,-0.06219,0.01516,0.86535,-0.49814,-0.05293,0.01988,0.86514,-0.49926,-0.04334,0.02475,0.86484,-0.50032,-0.03344,0.02975,0.8644,-0.50138,-0.02325,0.03483,0.86386,-0.50237,-0.01288,0.03999,0.86317,-0.50332,-0.00236,0.04521,0.86237,-0.5042,0.0083,0.05043,0.86142,-0.50502,0.01898,0.05564,0.86037,-0.50575,0.02966,0.06084,0.85919,-0.50643,0.04031,0.06597,0.85791,-0.50701,0.05083,0.07101,0.85652,-0.50753,0.06119,0.07595,0.85505,-0.50796,0.07136,0.08075,0.85352,-0.50832,0.08125,0.0854,0.85192,-0.50861,0.09082,0.08987,0.8503,-0.50883,0.10006,0.09413,0.84865,-0.509,0.10886,0.09817,0.84702,-0.5091,0.1172,0.10197,0.8454,-0.50917,0.12507,0.10549,0.84386,-0.50917,0.13237,0.10874,0.84236,-0.50918,0.13908,0.11167,0.84098,-0.50912,0.14518,0.11428,0.8397,-0.50909,0.15059,0.11653,0.83861,-0.50896,0.15529,0.11842,0.83764,-0.50889,0.15923,0.11995,0.83682,-0.50891,0.16236,0.12102,0.83634,-0.50871,0.16467,0.12168,0.83602,-0.5086,0.16609,0.12192,0.83588,-0.50862,0.16657,0.12193,0.83584,-0.50868,0.16656,0.12195,0.8358,-0.50875,0.16655,0.12196,0.83576,-0.50882,0.16654],"type":"quaternion"},{"name":"Bip001_Neck.position","times":[0,3.0],"values":[6.43165,-0.00146,0.0,6.43165,-0.00146,0.0],"type":"vector"},{"name":"Bip001_Neck.quaternion","times":[0,3.0],"values":[-0.05174,0.13765,-0.40323,0.90321,-0.05174,0.13765,-0.40323,0.90321],"type":"quaternion"},{"name":"Bip001_L_UpperArm.position","times":[0,3.0],"values":[4.50134,-0.0,0.0,4.50134,-0.0,0.0],"type":"vector"},{"name":"Bip001_L_UpperArm.quaternion","times":[0.0,0.0333,0.0667,0.1,0.1333,0.1667,0.2,0.2333,0.2667,0.3,0.3333,0.3667,0.4,0.4333,0.4667,0.5,0.5333,0.5667,0.6,0.6333,0.6667,0.7,0.7333,0.7667,0.8,0.8333,0.8667,0.9,0.9333,0.9667,1.0,1.0333,1.0667,1.1,1.1333,1.1667,1.2,1.2333,1.2667,1.3,1.3333,1.3667,1.4,1.4333,1.4667,1.5,1.5333,1.5667,1.6,1.6333,1.6667,1.7,1.7333,1.7667,1.8,1.8333,1.8667,1.9,1.9333,1.9667,2.0,2.0333,2.0667,2.1,2.1333,2.1667,2.2,2.2333,2.2667,2.3,2.3333,2.3667,2.4,2.4333,2.4667,2.5,2.5333,2.5667,2.6,2.6333,2.6667,2.7,2.7333,2.7667,2.8,2.8333,2.8667,2.9,2.9333,2.9667,3.0],"values":[-0.64733,0.05748,-0.20703,0.73129,-0.64706,0.05789,-0.207,0.73152,-0.64671,0.0589,-0.20647,0.73189,-0.64627,0.0607,-0.20576,0.73233,-0.64575,0.0632,-0.20479,0.73286,-0.64513,0.06635,-0.20355,0.73347,-0.64414,0.07003,-0.20209,0.7344,-0.64304,0.0743,-0.2004,0.7354,-0.64184,0.07912,-0.19849,0.73647,-0.64042,0.08441,-0.19638,0.73768,-0.63888,0.09018,-0.19407,0.73894,-0.63716,0.09639,-0.19157,0.74029,-0.63532,0.10299,-0.1889,0.74167,-0.63333,0.10994,-0.18608,0.74309,-0.6312,0.11725,-0.18309,0.74453,-0.62893,0.12482,-0.17998,0.74597,-0.62654,0.13266,-0.17675,0.7474,-0.62402,0.14074,-0.17339,0.74881,-0.62138,0.14898,-0.16995,0.75021,-0.61866,0.15737,-0.16642,0.75154,-0.61579,0.16589,-0.16282,0.75284,-0.61288,0.17446,-0.15917,0.75406,-0.60986,0.18307,-0.15549,0.75524,-0.60681,0.19171,-0.15176,0.7563,-0.60369,0.20028,-0.14804,0.75732,-0.60048,0.20877,-0.14434,0.75829,-0.59732,0.21719,-0.14064,0.75911,-0.59412,0.22544,-0.137,0.75989,-0.59089,0.2335,-0.13343,0.76061,-0.58781,0.24139,-0.12988,0.76115,-0.58474,0.24901,-0.12644,0.76163,-0.5817,0.25634,-0.12312,0.76207,-0.57869,0.26338,-0.11993,0.76247,-0.57575,0.27005,-0.1169,0.76283,-0.57291,0.27635,-0.11403,0.76315,-0.5704,0.2823,-0.11126,0.76327,-0.56803,0.28779,-0.10869,0.76335,-0.56582,0.29283,-0.10632,0.76341,-0.56378,0.29739,-0.10418,0.76345,-0.56196,0.30142,-0.10228,0.76347,-0.56037,0.30491,-0.10063,0.76347,-0.55902,0.30784,-0.09924,0.76347,-0.55795,0.31016,-0.09814,0.76345,-0.55717,0.31186,-0.09733,0.76343,-0.55682,0.3127,-0.09654,0.76344,-0.55673,0.31299,-0.09627,0.76343,-0.5569,0.31271,-0.09651,0.76338,-0.55734,0.31188,-0.09726,0.76331,-0.55819,0.31019,-0.09804,0.76328,-0.55934,0.30788,-0.09911,0.76323,-0.56077,0.30496,-0.10047,0.76318,-0.56245,0.30149,-0.10209,0.76311,-0.56435,0.29747,-0.10396,0.76303,-0.56647,0.29292,-0.10608,0.76293,-0.56876,0.2879,-0.10841,0.76281,-0.57121,0.28242,-0.11096,0.76266,-0.5738,0.27649,-0.11371,0.76248,-0.5765,0.27017,-0.11663,0.76227,-0.57928,0.26347,-0.11972,0.76202,-0.58214,0.25641,-0.12297,0.76173,-0.58504,0.24906,-0.12634,0.7614,-0.58796,0.24142,-0.12983,0.76103,-0.59089,0.2335,-0.13343,0.76061,-0.59412,0.22544,-0.137,0.75989,-0.59732,0.21719,-0.14064,0.75911,-0.60048,0.20877,-0.14434,0.75829,-0.60369,0.20028,-0.14804,0.75732,-0.60681,0.19171,-0.15176,0.7563,-0.60986,0.18307,-0.15549,0.75524,-0.61288,0.17446,-0.15917,0.75406,-0.61579,0.16589,-0.16282,0.75284,-0.61866,0.15737,-0.16642,0.75154,-0.62138,0.14898,-0.16995,0.75021,-0.62402,0.14074,-0.17339,0.74881,-0.62654,0.13266,-0.17675,0.7474,-0.62893,0.12482,-0.17998,0.74597,-0.6312,0.11725,-0.18309,0.74453,-0.63333,0.10994,-0.18608,0.74309,-0.63532,0.10299,-0.1889,0.74167,-0.63716,0.09639,-0.19157,0.74029,-0.63888,0.09018,-0.19407,0.73894,-0.64042,0.08441,-0.19638,0.73768,-0.64184,0.07912,-0.19849,0.73647,-0.64307,0.07431,-0.2004,0.73538,-0.64419,0.07005,-0.20209,0.73435,-0.64506,0.06633,-0.20355,0.73353,-0.64584,0.06322,-0.20478,0.73278,-0.64652,0.06077,-0.20574,0.73211,-0.64688,0.05894,-0.20646,0.73174,-0.64714,0.05792,-0.20699,0.73144,-0.64733,0.05748,-0.20703,0.73129],"type":"quaternion"},{"name":"Bip001_L_Forearm.position","times":[0,3.0],"values":[7.47728,0.0,0.0,7.47728,0.0,0.0],"type":"vector"},{"name":"Bip001_L_Forearm.quaternion","times":[0.0,0.0333,0.0667,0.1,0.1333,0.1667,0.2,0.2333,0.2667,0.3,0.3333,0.3667,0.4,0.4333,0.4667,0.5,0.5333,0.5667,0.6,0.6333,0.6667,0.7,0.7333,0.7667,0.8,0.8333,0.8667,0.9,0.9333,0.9667,1.0,1.0333,1.0667,1.1,1.1333,1.1667,1.2,1.2333,1.2667,1.3,1.3333,1.3667,1.4,1.4333,1.4667,1.5,1.5333,1.5667,1.6,1.6333,1.6667,1.7,1.7333,1.7667,1.8,1.8333,1.8667,1.9,1.9333,1.9667,2.0,2.0333,2.0667,2.1,2.1333,2.1667,2.2,2.2333,2.2667,2.3,2.3333,2.3667,2.4,2.4333,2.4667,2.5,2.5333,2.5667,2.6,2.6333,2.6667,2.7,2.7333,2.7667,2.8,2.8333,2.8667,2.9,2.9333,2.9667,3.0],"values":[0.07306,0.03594,-0.07755,0.99366,0.0731,0.03604,-0.07739,0.99366,0.07313,0.03633,-0.07692,0.99369,0.07317,0.03681,-0.07614,0.99373,0.0732,0.03747,-0.07508,0.99378,0.07323,0.0383,-0.07374,0.99385,0.07326,0.03928,-0.07215,0.99392,0.07333,0.04041,-0.07031,0.99401,0.07339,0.04168,-0.06825,0.99409,0.07348,0.04308,-0.06597,0.99418,0.07355,0.04461,-0.0635,0.99427,0.07364,0.04625,-0.06083,0.99435,0.07374,0.04799,-0.058,0.99443,0.07384,0.04983,-0.05502,0.9945,0.07394,0.05175,-0.05188,0.99457,0.07405,0.05375,-0.04863,0.99462,0.07416,0.05582,-0.04526,0.99465,0.07427,0.05795,-0.04179,0.99468,0.07438,0.06012,-0.03825,0.99468,0.07449,0.06233,-0.03463,0.99467,0.0746,0.06458,-0.03096,0.99464,0.07472,0.06685,-0.02726,0.99459,0.07483,0.06912,-0.02353,0.99452,0.07494,0.07141,-0.01979,0.99443,0.07505,0.07369,-0.01606,0.99432,0.07516,0.07594,-0.01236,0.9942,0.07526,0.07819,-0.00868,0.99406,0.07536,0.08039,-0.00506,0.9939,0.07546,0.08255,-0.00152,0.99372,0.07556,0.08466,0.00196,0.99354,0.07565,0.08671,0.00533,0.99334,0.07573,0.08869,0.00859,0.99314,0.07582,0.0906,0.01173,0.99293,0.07589,0.09242,0.01472,0.99271,0.07597,0.09414,0.01756,0.9925,0.07603,0.09576,0.02023,0.99229,0.0761,0.09726,0.02271,0.99209,0.07615,0.09864,0.02499,0.99189,0.07621,0.0999,0.02707,0.99171,0.07625,0.10101,0.0289,0.99154,0.07629,0.10197,0.0305,0.99139,0.07632,0.10278,0.03184,0.99126,0.07635,0.10343,0.03291,0.99116,0.07634,0.1039,0.03369,0.99108,0.07638,0.10419,0.03417,0.99103,0.07631,0.1042,0.03435,0.99103,0.07628,0.10419,0.03418,0.99104,0.07629,0.1039,0.0337,0.99109,0.07635,0.10343,0.03291,0.99116,0.07632,0.10278,0.03184,0.99126,0.07629,0.10197,0.0305,0.99139,0.07625,0.10101,0.0289,0.99154,0.07621,0.0999,0.02707,0.99171,0.07615,0.09864,0.02499,0.99189,0.0761,0.09726,0.02271,0.99209,0.07603,0.09576,0.02023,0.99229,0.07597,0.09414,0.01756,0.9925,0.07589,0.09242,0.01472,0.99271,0.07582,0.0906,0.01173,0.99293,0.07573,0.08869,0.00859,0.99314,0.07565,0.08671,0.00533,0.99334,0.07556,0.08466,0.00196,0.99354,0.07546,0.08255,-0.00151,0.99372,0.07536,0.08039,-0.00506,0.9939,0.07526,0.07819,-0.00868,0.99406,0.07516,0.07594,-0.01236,0.9942,0.07505,0.07369,-0.01606,0.99432,0.07494,0.07141,-0.01979,0.99443,0.07483,0.06912,-0.02353,0.99452,0.07472,0.06685,-0.02726,0.99459,0.0746,0.06458,-0.03096,0.99464,0.07449,0.06233,-0.03463,0.99467,0.07438,0.06012,-0.03825,0.99468,0.07427,0.05795,-0.04179,0.99468,0.07416,0.05582,-0.04526,0.99465,0.07405,0.05375,-0.04863,0.99462,0.07394,0.05175,-0.05188,0.99457,0.07384,0.04983,-0.05502,0.9945,0.07374,0.04799,-0.058,0.99443,0.07364,0.04625,-0.06083,0.99435,0.07356,0.04461,-0.0635,0.99427,0.07347,0.04309,-0.06597,0.99418,0.0734,0.04168,-0.06825,0.99409,0.07332,0.04041,-0.07031,0.99401,0.07327,0.03928,-0.07215,0.99392,0.07321,0.0383,-0.07374,0.99385,0.07315,0.03747,-0.07507,0.99378,0.07313,0.03682,-0.07614,0.99373,0.07311,0.03634,-0.07691,0.99369,0.07309,0.03604,-0.07739,0.99366,0.07306,0.03594,-0.07755,0.99366],"type":"quaternion"},{"name":"Bip001_R_Foot.position","times":[0,3.0],"values":[6.87613,-0.0,0.0,6.87613,-0.0,0.0],"type":"vector"},{"name":"Bip001_R_Foot.quaternion","times":[0,3.0],"values":[0.35727,0.04815,-0.02193,0.9325,0.35727,0.04815,-0.02193,0.9325],"type":"quaternion"},{"name":"Bip001_R_UpperArm.position","times":[0,3.0],"values":[4.50134,0.0,-0.0,4.50134,0.0,-0.0],"type":"vector"},{"name":"Bip001_R_UpperArm.quaternion","times":[0.0,0.0333,0.0667,0.1,0.1333,0.1667,0.2,0.2333,0.2667,0.3,0.3333,0.3667,0.4,0.4333,0.4667,0.5,0.5333,0.5667,0.6,0.6333,0.6667,0.7,0.7333,0.7667,0.8,0.8333,0.8667,0.9,0.9333,0.9667,1.0,1.0333,1.0667,1.1,1.1333,1.1667,1.2,1.2333,1.2667,1.3,1.3333,1.3667,1.4,1.4333,1.4667,1.5,1.5333,1.5667,1.6,1.6333,1.6667,1.7,1.7333,1.7667,1.8,1.8333,1.8667,1.9,1.9333,1.9667,2.0,2.0333,2.0667,2.1,2.1333,2.1667,2.2,2.2333,2.2667,2.3,2.3333,2.3667,2.4,2.4333,2.4667,2.5,2.5333,2.5667,2.6,2.6333,2.6667,2.7,2.7333,2.7667,2.8,2.8333,2.8667,2.9,2.9333,2.9667,3.0],"values":[0.57971,0.02726,-0.22536,0.78256,0.57928,0.02654,-0.22525,0.78294,0.57878,0.02412,-0.22495,0.78347,0.57765,0.02014,-0.22446,0.78456,0.57608,0.0145,-0.22377,0.78603,0.57408,0.00717,-0.2229,0.78784,0.57164,-0.00181,-0.22184,0.78994,0.56876,-0.01243,-0.22059,0.79227,0.56542,-0.02469,-0.21915,0.79478,0.56161,-0.03843,-0.21751,0.79737,0.55733,-0.05356,-0.21566,0.8,0.55254,-0.06999,-0.21361,0.8026,0.54727,-0.08745,-0.21137,0.80509,0.54151,-0.10576,-0.20892,0.80742,0.53526,-0.12476,-0.20626,0.80956,0.52857,-0.1441,-0.20344,0.81146,0.52147,-0.16359,-0.20044,0.8131,0.51397,-0.18306,-0.19729,0.8145,0.50617,-0.20218,-0.19401,0.81564,0.49811,-0.22081,-0.19063,0.81657,0.48983,-0.23884,-0.18717,0.8173,0.48144,-0.25604,-0.18366,0.81788,0.47297,-0.27235,-0.18012,0.81834,0.46447,-0.28775,-0.17657,0.81871,0.45603,-0.3021,-0.17305,0.81904,0.44769,-0.3154,-0.16957,0.81936,0.43946,-0.32769,-0.16613,0.81969,0.43145,-0.3389,-0.16279,0.82006,0.42366,-0.34909,-0.15954,0.82049,0.41611,-0.3583,-0.15638,0.82099,0.40888,-0.3665,-0.15336,0.82157,0.40197,-0.37376,-0.15047,0.82224,0.39539,-0.38014,-0.14771,0.82301,0.38938,-0.38545,-0.14475,0.82393,0.38359,-0.3901,-0.14233,0.82487,0.37805,-0.39413,-0.14044,0.82584,0.37314,-0.39722,-0.13837,0.82695,0.3687,-0.39957,-0.1365,0.82812,0.36474,-0.40122,-0.13483,0.82935,0.36131,-0.40218,-0.13338,0.83061,0.35841,-0.4025,-0.13215,0.83191,0.35607,-0.40219,-0.13115,0.83322,0.35449,-0.40097,-0.13061,0.83457,0.35318,-0.39977,-0.12989,0.83581,0.35266,-0.39769,-0.12966,0.83706,0.35281,-0.39506,-0.12969,0.83824,0.35364,-0.39174,-0.13002,0.83939,0.35518,-0.38762,-0.13064,0.84055,0.3575,-0.38276,-0.13147,0.84167,0.36019,-0.37712,-0.13268,0.84287,0.36411,-0.37084,-0.13387,0.84379,0.36833,-0.36383,-0.1354,0.84476,0.37283,-0.35612,-0.13727,0.84577,0.3776,-0.34769,-0.13945,0.84681,0.38256,-0.33863,-0.1419,0.84784,0.38843,-0.32905,-0.14433,0.84854,0.3947,-0.31887,-0.14693,0.84908,0.40129,-0.30819,-0.14967,0.84946,0.40818,-0.29701,-0.15253,0.84965,0.41535,-0.28533,-0.15552,0.84964,0.42272,-0.27326,-0.1586,0.8494,0.43027,-0.26081,-0.16175,0.84893,0.43798,-0.24797,-0.16497,0.84822,0.44575,-0.23489,-0.16823,0.84725,0.45358,-0.22157,-0.17152,0.84602,0.46144,-0.20801,-0.17482,0.84454,0.46925,-0.19437,-0.17811,0.84279,0.477,-0.18064,-0.18138,0.8408,0.48466,-0.16686,-0.18462,0.83856,0.49216,-0.15317,-0.18779,0.83609,0.49949,-0.13957,-0.1909,0.83342,0.50664,-0.12609,-0.19394,0.83055,0.51354,-0.11288,-0.19687,0.82751,0.52018,-0.09994,-0.1997,0.82434,0.52657,-0.08731,-0.20243,0.82105,0.53263,-0.0751,-0.20503,0.81769,0.53839,-0.06335,-0.20749,0.81429,0.54382,-0.05207,-0.20983,0.81087,0.5489,-0.04137,-0.21201,0.80749,0.55362,-0.03127,-0.21405,0.80418,0.558,-0.0218,-0.21594,0.80096,0.56198,-0.01306,-0.21766,0.79789,0.56558,-0.00505,-0.21922,0.79501,0.5688,0.00219,-0.22061,0.79233,0.57162,0.00858,-0.22184,0.78991,0.57403,0.01411,-0.22289,0.78779,0.57604,0.01873,-0.22376,0.78597,0.57762,0.0224,-0.22445,0.78452,0.57877,0.02507,-0.22495,0.78345,0.57927,0.02677,-0.22525,0.78294,0.57971,0.02726,-0.22536,0.78256],"type":"quaternion"},{"name":"Bip001_Head.position","times":[0,3.0],"values":[2.93517,0.0,-0.0,2.93517,0.0,-0.0],"type":"vector"},{"name":"Bip001_Head.quaternion","times":[0,3.0],"values":[0.07605,-0.14727,0.22947,0.9591,0.07605,-0.14727,0.22947,0.9591],"type":"quaternion"},{"name":"Bip001_R_Hand.position","times":[0,3.0],"values":[6.76224,0.0,-0.0,6.76224,0.0,-0.0],"type":"vector"},{"name":"Bip001_R_Hand.quaternion","times":[0.0,0.0333,0.0667,0.1,0.1333,0.1667,0.2,0.2333,0.2667,0.3,0.3333,0.3667,0.4,0.4333,0.4667,0.5,0.5333,0.5667,0.6,0.6333,0.6667,0.7,0.7333,0.7667,0.8,0.8333,0.8667,0.9,0.9333,0.9667,1.0,1.0333,1.0667,1.1,1.1333,1.1667,1.2,1.2333,1.2667,1.3,1.3333,1.3667,1.4,1.4333,1.4667,1.5,1.5333,1.5667,1.6,1.6333,1.6667,1.7,1.7333,1.7667,1.8,1.8333,1.8667,1.9,1.9333,1.9667,2.0,2.0333,2.0667,2.1,2.1333,2.1667,2.2,2.2333,2.2667,2.3,2.3333,2.3667,2.4,2.4333,2.4667,2.5,2.5333,2.5667,2.6,2.6333,2.6667,2.7,2.7333,2.7667,2.8,2.8333,2.8667,2.9,2.9333,2.9667,3.0],"values":[0.769,0.03005,-0.1346,0.62419,0.7694,0.03004,-0.13367,0.6239,0.76983,0.03017,-0.13095,0.62394,0.77029,0.03041,-0.12658,0.62427,0.77127,0.03066,-0.12073,0.6242,0.77228,0.03099,-0.11349,0.6243,0.77348,0.03136,-0.10507,0.62426,0.77477,0.03178,-0.09556,0.62417,0.77611,0.03223,-0.0851,0.624,0.77744,0.03271,-0.07388,0.62374,0.77875,0.03322,-0.06203,0.62338,0.77995,0.03374,-0.04966,0.62295,0.78113,0.03426,-0.037,0.62233,0.78211,0.03479,-0.02417,0.6217,0.78306,0.03532,-0.01129,0.62084,0.78377,0.03583,0.00141,0.62002,0.78444,0.03632,0.0138,0.61898,0.78482,0.03679,0.02577,0.61809,0.78518,0.03723,0.03708,0.61704,0.78552,0.03764,0.04761,0.61586,0.78541,0.03798,0.05727,0.61515,0.78529,0.03828,0.06582,0.61442,0.78518,0.03854,0.07314,0.61373,0.78507,0.03874,0.0791,0.61312,0.78497,0.03889,0.08353,0.61265,0.78488,0.03899,0.0863,0.61236,0.78482,0.03901,0.08726,0.61231,0.78477,0.03899,0.08723,0.61238,0.78472,0.03897,0.08719,0.61245,0.78467,0.03894,0.08716,0.61252,0.78462,0.03892,0.08712,0.61259,0.78457,0.03889,0.08709,0.61266,0.78453,0.03883,0.08698,0.61274,0.78448,0.03876,0.08687,0.61282,0.78443,0.03866,0.08671,0.6129,0.78439,0.03854,0.08653,0.61299,0.78435,0.03839,0.08631,0.61309,0.78431,0.03821,0.08605,0.61319,0.78427,0.03801,0.08575,0.61329,0.78423,0.03777,0.08541,0.6134,0.78419,0.03749,0.08502,0.61352,0.78416,0.03718,0.08458,0.61364,0.78413,0.03682,0.08409,0.61377,0.78404,0.03641,0.08355,0.61398,0.78396,0.03596,0.08295,0.61419,0.78388,0.03545,0.08228,0.61441,0.78382,0.03489,0.08052,0.61476,0.78377,0.03426,0.07673,0.61534,0.78374,0.03358,0.07114,0.61609,0.78371,0.03288,0.06392,0.61695,0.78368,0.03215,0.05524,0.61786,0.78365,0.03141,0.04534,0.61875,0.7836,0.03068,0.0344,0.61955,0.78353,0.02996,0.02258,0.62021,0.78344,0.02926,0.01015,0.6207,0.78303,0.02859,-0.0027,0.62133,0.78258,0.02795,-0.01581,0.62172,0.78211,0.02736,-0.02889,0.62187,0.78135,0.02684,-0.04177,0.62211,0.78057,0.02638,-0.05426,0.62215,0.77964,0.02602,-0.0661,0.62219,0.77869,0.02575,-0.0771,0.62212,0.77771,0.02559,-0.08709,0.62204,0.77673,0.02555,-0.09581,0.62197,0.77587,0.02564,-0.10309,0.62188,0.77503,0.02589,-0.10874,0.62196,0.77445,0.02628,-0.11255,0.62199,0.77388,0.02675,-0.11525,0.62218,0.77332,0.02718,-0.11773,0.62239,0.77287,0.02756,-0.11998,0.62251,0.77242,0.02791,-0.12202,0.62265,0.77198,0.02823,-0.12387,0.62282,0.77164,0.0285,-0.12552,0.6229,0.7713,0.02875,-0.12699,0.62301,0.77097,0.02898,-0.1283,0.62314,0.77064,0.02918,-0.12944,0.6233,0.77045,0.02934,-0.13044,0.62332,0.77026,0.02947,-0.1313,0.62337,0.77007,0.02959,-0.13204,0.62344,0.76989,0.0297,-0.13265,0.62353,0.76971,0.02979,-0.13316,0.62364,0.76953,0.02987,-0.13357,0.62377,0.76936,0.02993,-0.13389,0.62391,0.76931,0.02995,-0.13412,0.62392,0.76926,0.03,-0.13432,0.62394,0.76922,0.02996,-0.1344,0.62397,0.76918,0.02998,-0.13444,0.62401,0.76913,0.03,-0.13448,0.62406,0.76909,0.03001,-0.13452,0.6241,0.76905,0.03003,-0.13456,0.62415,0.769,0.03005,-0.1346,0.62419],"type":"quaternion"},{"name":"Bip001_L_Toe0.position","times":[0,3.0],"values":[2.69013,5.17864,0.0,2.69013,5.17864,0.0],"type":"vector"},{"name":"Bip001_L_Toe0.quaternion","times":[0,3.0],"values":[0.13823,0.07341,-0.81836,-0.55299,0.13823,0.07341,-0.81836,-0.55299],"type":"quaternion"},{"name":"Bip001_R_Calf.position","times":[0,3.0],"values":[7.34344,0.0,-0.0,7.34344,0.0,-0.0],"type":"vector"},{"name":"Bip001_R_Calf.quaternion","times":[0,3.0],"values":[0.03512,0.00013,0.06568,0.99722,0.03512,0.00013,0.06568,0.99722],"type":"quaternion"},{"name":"Bip001_L_Clavicle.position","times":[0,3.0],"values":[5.39143,0.00134,4.54294,5.39143,0.00134,4.54294],"type":"vector"},{"name":"Bip001_L_Clavicle.quaternion","times":[0.0,0.0333,0.0667,0.1,0.1333,0.1667,0.2,0.2333,0.2667,0.3,0.3333,0.3667,0.4,0.4333,0.4667,0.5,0.5333,0.5667,0.6,0.6333,0.6667,0.7,0.7333,0.7667,0.8,0.8333,0.8667,0.9,0.9333,0.9667,1.0,1.0333,1.0667,1.1,1.1333,1.1667,1.2,1.2333,1.2667,1.3,1.3333,1.3667,1.4,1.4333,1.4667,1.5,1.5333,1.5667,1.6,1.6333,1.6667,1.7,1.7333,1.7667,1.8,1.8333,1.8667,1.9,1.9333,1.9667,2.0,2.0333,2.0667,2.1,2.1333,2.1667,2.2,2.2333,2.2667,2.3,2.3333,2.3667,2.4,2.4333,2.4667,2.5,2.5333,2.5667,2.6,2.6333,2.6667,2.7,2.7333,2.7667,2.8,2.8333,2.8667,2.9,2.9333,2.9667,3.0],"values":[0.72195,-0.2511,0.62859,-0.14356,0.72171,-0.25077,0.62905,-0.14334,0.72096,-0.25046,0.63003,-0.14334,0.71976,-0.24969,0.63177,-0.14308,0.7181,-0.24863,0.63415,-0.14272,0.71601,-0.2473,0.63714,-0.14226,0.7135,-0.2457,0.64068,-0.14171,0.71059,-0.24385,0.64475,-0.14107,0.70727,-0.24176,0.64932,-0.14035,0.70359,-0.23944,0.65434,-0.13954,0.69955,-0.23691,0.65976,-0.13866,0.69514,-0.23415,0.66558,-0.1377,0.69041,-0.23122,0.67171,-0.13666,0.68536,-0.22809,0.67814,-0.13556,0.68,-0.22479,0.68484,-0.1344,0.67436,-0.22134,0.69175,-0.13317,0.66846,-0.21774,0.69883,-0.13189,0.66229,-0.21401,0.70607,-0.13055,0.65592,-0.21017,0.71339,-0.12917,0.64934,-0.20622,0.72077,-0.12775,0.64257,-0.20219,0.7282,-0.12628,0.63558,-0.19825,0.73561,-0.12495,0.62865,-0.19395,0.74296,-0.12328,0.62131,-0.19007,0.75031,-0.12205,0.61412,-0.18587,0.75749,-0.1205,0.60713,-0.18139,0.76447,-0.11864,0.59991,-0.17721,0.77136,-0.11709,0.59274,-0.17309,0.77804,-0.11555,0.58565,-0.16903,0.7845,-0.11403,0.57865,-0.16503,0.79074,-0.11253,0.57181,-0.16115,0.7967,-0.11106,0.56515,-0.15739,0.80238,-0.10963,0.55869,-0.15375,0.80778,-0.10825,0.5525,-0.15027,0.81285,-0.10693,0.54661,-0.14698,0.81759,-0.10567,0.54102,-0.14386,0.822,-0.10448,0.53582,-0.14097,0.82604,-0.10337,0.53102,-0.13831,0.82971,-0.10234,0.52664,-0.13589,0.83301,-0.10141,0.52274,-0.13374,0.83591,-0.10058,0.51935,-0.13188,0.8384,-0.09986,0.5165,-0.13031,0.84048,-0.09925,0.51422,-0.12906,0.84212,-0.09876,0.51256,-0.12815,0.84331,-0.09841,0.51197,-0.12652,0.84377,-0.09971,0.51151,-0.12609,0.84404,-0.10027,0.51197,-0.12652,0.84377,-0.09971,0.51256,-0.12815,0.84331,-0.09841,0.51422,-0.12906,0.84212,-0.09876,0.5165,-0.13031,0.84048,-0.09925,0.51935,-0.13188,0.8384,-0.09986,0.52274,-0.13374,0.83591,-0.10058,0.52664,-0.13589,0.83301,-0.10141,0.53102,-0.13831,0.82971,-0.10234,0.53582,-0.14097,0.82604,-0.10337,0.54102,-0.14386,0.822,-0.10448,0.54661,-0.14698,0.81759,-0.10567,0.5525,-0.15027,0.81285,-0.10693,0.55869,-0.15375,0.80778,-0.10825,0.56515,-0.15739,0.80238,-0.10963,0.57181,-0.16115,0.7967,-0.11106,0.57865,-0.16503,0.79074,-0.11253,0.58565,-0.16903,0.7845,-0.11403,0.59274,-0.17309,0.77804,-0.11555,0.59991,-0.17721,0.77136,-0.11709,0.60713,-0.18139,0.76447,-0.11864,0.61423,-0.18572,0.75746,-0.12034,0.62151,-0.18976,0.75026,-0.12174,0.62846,-0.19426,0.74299,-0.12359,0.63549,-0.1984,0.73562,-0.12511,0.64257,-0.20219,0.7282,-0.12628,0.64934,-0.20622,0.72077,-0.12775,0.65592,-0.21017,0.71339,-0.12917,0.66229,-0.21401,0.70607,-0.13055,0.66846,-0.21774,0.69883,-0.13189,0.67436,-0.22134,0.69175,-0.13317,0.68,-0.22479,0.68484,-0.1344,0.68536,-0.22809,0.67814,-0.13556,0.69041,-0.23122,0.67171,-0.13666,0.69514,-0.23416,0.66558,-0.1377,0.69955,-0.23691,0.65976,-0.13866,0.70359,-0.23944,0.65434,-0.13954,0.70727,-0.24176,0.64932,-0.14035,0.71059,-0.24385,0.64475,-0.14107,0.7135,-0.2457,0.64068,-0.14171,0.71601,-0.2473,0.63714,-0.14226,0.7181,-0.24863,0.63415,-0.14272,0.71976,-0.24969,0.63177,-0.14308,0.72096,-0.25046,0.63003,-0.14334,0.72171,-0.25077,0.62905,-0.14334,0.72195,-0.2511,0.62859,-0.14356],"type":"quaternion"},{"name":"Bip001_R_Finger0.position","times":[0,3.0],"values":[3.81989,0.0,0.0,3.81989,0.0,0.0],"type":"vector"},{"name":"Bip001_R_Finger0.quaternion","times":[0,3.0],"values":[-0.05533,0.01991,0.20676,0.97662,-0.05533,0.01991,0.20676,0.97662],"type":"quaternion"},{"name":"Bip001_L_Thigh.position","times":[0,3.0],"values":[-3.54625,0.00488,5.60984,-3.54625,0.00488,5.60984],"type":"vector"},{"name":"Bip001_L_Thigh.quaternion","times":[0.0,0.0333,0.0667,0.1,0.1333,0.1667,0.2,0.2333,0.2667,0.3,0.3333,0.3667,0.4,0.4333,0.4667,0.5,0.5333,0.5667,0.6,0.6333,0.6667,0.7,0.7333,0.7667,0.8,0.8333,0.8667,0.9,0.9333,0.9667,1.0,1.0333,1.0667,1.1,1.1333,1.1667,1.2,1.2333,1.2667,1.3,1.3333,1.3667,1.4,1.4333,1.4667,1.5,1.5333,1.5667,1.6,1.6333,1.6667,1.7,1.7333,1.7667,1.8,1.8333,1.8667,1.9,1.9333,1.9667,2.0,2.0333,2.0667,2.1,2.1333,2.1667,2.2,2.2333,2.2667,2.3,2.3333,2.3667,2.4,2.4333,2.4667,2.5,2.5333,2.5667,2.6,2.6333,2.6667,2.7,2.7333,2.7667,2.8,2.8333,2.8667,2.9,2.9333,2.9667,3.0],"values":[0.143,0.89872,0.36366,-0.19901,0.14287,0.89882,0.36372,-0.19855,0.14242,0.89914,0.36381,-0.19722,0.14166,0.89969,0.36393,-0.19508,0.1406,0.90043,0.36407,-0.19215,0.13926,0.90135,0.36422,-0.18845,0.13768,0.90244,0.36439,-0.18404,0.13585,0.90367,0.36457,-0.17895,0.13378,0.90502,0.36475,-0.17319,0.13148,0.90648,0.36493,-0.16683,0.12898,0.90802,0.36511,-0.1599,0.12626,0.90962,0.36526,-0.1524,0.12336,0.91127,0.3654,-0.14442,0.12029,0.91293,0.36551,-0.13597,0.11705,0.9146,0.36559,-0.12706,0.11366,0.91625,0.36563,-0.1178,0.11014,0.91787,0.36563,-0.10818,0.10649,0.91943,0.36559,-0.09823,0.10276,0.9209,0.36555,-0.08803,0.09893,0.92229,0.36547,-0.07762,0.09502,0.92359,0.36533,-0.067,0.09106,0.92478,0.36514,-0.05629,0.08706,0.92585,0.36489,-0.04549,0.08303,0.92681,0.36459,-0.03462,0.079,0.92764,0.36424,-0.0238,0.07499,0.92834,0.36386,-0.01303,0.07099,0.92891,0.36343,-0.00234,0.06706,0.92935,0.36296,0.00817,0.06319,0.92967,0.36245,0.01847,0.05939,0.92988,0.36191,0.02857,0.05571,0.92998,0.36135,0.03834,0.05214,0.92997,0.36076,0.04777,0.0487,0.92988,0.36016,0.05686,0.04543,0.92971,0.35955,0.06549,0.04233,0.92948,0.35896,0.07366,0.0394,0.92919,0.35838,0.08135,0.03669,0.92886,0.35782,0.08847,0.03419,0.92851,0.3573,0.09501,0.03193,0.92821,0.35668,0.10093,0.02994,0.92791,0.35611,0.10618,0.02821,0.92763,0.3556,0.11072,0.02676,0.92738,0.35516,0.11454,0.0256,0.92717,0.3548,0.11756,0.02476,0.92701,0.35452,0.11977,0.02426,0.92692,0.35434,0.12113,0.02405,0.9269,0.35426,0.12158,0.02424,0.92696,0.35429,0.12102,0.02487,0.92709,0.35444,0.11938,0.02591,0.92731,0.35469,0.11674,0.02733,0.92758,0.35504,0.11313,0.02906,0.9279,0.35549,0.10858,0.03113,0.92824,0.35602,0.10317,0.0335,0.92861,0.35661,0.09695,0.03616,0.92896,0.35726,0.08994,0.03909,0.92929,0.35796,0.08223,0.04227,0.92957,0.35868,0.07386,0.04568,0.9298,0.35943,0.06486,0.04929,0.92994,0.36018,0.05533,0.05308,0.92998,0.36092,0.0453,0.05705,0.92995,0.36156,0.03479,0.06114,0.9298,0.36217,0.02392,0.06534,0.92951,0.36274,0.01274,0.06965,0.92907,0.36327,0.00125,0.07401,0.92849,0.36376,-0.01041,0.07841,0.92775,0.36419,-0.0222,0.08284,0.92685,0.36458,-0.03411,0.08725,0.9258,0.36491,-0.046,0.09164,0.92461,0.36517,-0.05785,0.09598,0.92328,0.36538,-0.06962,0.10024,0.92182,0.36551,-0.08119,0.10441,0.92026,0.36558,-0.09253,0.10847,0.91861,0.3656,-0.10362,0.11238,0.91686,0.36561,-0.11432,0.11615,0.91506,0.36558,-0.12461,0.11974,0.91323,0.3655,-0.13449,0.12314,0.9114,0.36538,-0.14382,0.12632,0.9096,0.36523,-0.15259,0.12929,0.90784,0.36505,-0.16078,0.132,0.90616,0.36486,-0.16829,0.13445,0.90459,0.36466,-0.17509,0.13663,0.90315,0.36446,-0.18115,0.13851,0.90188,0.36426,-0.1864,0.1401,0.90078,0.36408,-0.1908,0.14135,0.8999,0.36392,-0.19431,0.14225,0.89925,0.36379,-0.19689,0.14282,0.89886,0.36369,-0.19847,0.14302,0.89872,0.36367,-0.199,0.14301,0.89872,0.36367,-0.199,0.14301,0.89872,0.36366,-0.19901,0.143,0.89872,0.36366,-0.19901,0.143,0.89872,0.36366,-0.19901],"type":"quaternion"},{"name":"Bip001_Pelvis.position","times":[0,3.0],"values":[4.45247,1.20285,-10.83182,4.45247,1.20285,-10.83182],"type":"vector"},{"name":"Bip001_Pelvis.quaternion","times":[0,3.0],"values":[0.0384,0.77839,0.62224,-0.0738,0.0384,0.77839,0.62224,-0.0738],"type":"quaternion"},{"name":"Bip001_R_Forearm.position","times":[0,3.0],"values":[7.47728,-0.0,-0.0,7.47728,-0.0,-0.0],"type":"vector"},{"name":"Bip001_R_Forearm.quaternion","times":[0.0,0.0333,0.0667,0.1,0.1333,0.1667,0.2,0.2333,0.2667,0.3,0.3333,0.3667,0.4,0.4333,0.4667,0.5,0.5333,0.5667,0.6,0.6333,0.6667,0.7,0.7333,0.7667,0.8,0.8333,0.8667,0.9,0.9333,0.9667,1.0,1.0333,1.0667,1.1,1.1333,1.1667,1.2,1.2333,1.2667,1.3,1.3333,1.3667,1.4,1.4333,1.4667,1.5,1.5333,1.5667,1.6,1.6333,1.6667,1.7,1.7333,1.7667,1.8,1.8333,1.8667,1.9,1.9333,1.9667,2.0,2.0333,2.0667,2.1,2.1333,2.1667,2.2,2.2333,2.2667,2.3,2.3333,2.3667,2.4,2.4333,2.4667,2.5,2.5333,2.5667,2.6,2.6333,2.6667,2.7,2.7333,2.7667,2.8,2.8333,2.8667,2.9,2.9333,2.9667,3.0],"values":[-0.0563,-0.03875,-0.08491,0.99404,-0.05635,-0.03873,-0.08463,0.99406,-0.05652,-0.03874,-0.08379,0.99412,-0.05679,-0.03876,-0.08243,0.99422,-0.05717,-0.0388,-0.08056,0.99435,-0.05763,-0.03883,-0.07822,0.99451,-0.05819,-0.03887,-0.07543,0.99469,-0.05883,-0.03891,-0.07221,0.99489,-0.05955,-0.03896,-0.06858,0.9951,-0.06035,-0.03901,-0.06458,0.99532,-0.06121,-0.03906,-0.06023,0.99554,-0.06213,-0.03912,-0.05554,0.99575,-0.06312,-0.03918,-0.05056,0.99595,-0.06415,-0.03924,-0.0453,0.99614,-0.06524,-0.0393,-0.03978,0.9963,-0.06636,-0.03937,-0.03405,0.99644,-0.06752,-0.03944,-0.02812,0.99654,-0.06872,-0.0395,-0.022,0.99661,-0.06993,-0.03957,-0.01575,0.99664,-0.07117,-0.03963,-0.00938,0.99663,-0.07243,-0.0397,-0.00289,0.99658,-0.07369,-0.03976,0.00364,0.99648,-0.07496,-0.03982,0.01021,0.99634,-0.07623,-0.03989,0.01681,0.99615,-0.07749,-0.03994,0.02338,0.99592,-0.07873,-0.04,0.0299,0.99564,-0.07997,-0.04006,0.03638,0.99533,-0.08118,-0.04011,0.04275,0.99497,-0.08237,-0.04016,0.04899,0.99459,-0.08353,-0.0402,0.05511,0.99417,-0.08464,-0.04025,0.06103,0.99373,-0.08572,-0.04029,0.06675,0.99326,-0.08676,-0.04033,0.07227,0.99279,-0.08774,-0.04036,0.07751,0.9923,-0.08867,-0.04039,0.08248,0.99182,-0.08955,-0.04042,0.08717,0.99134,-0.09036,-0.04045,0.09151,0.99087,-0.0911,-0.04047,0.09549,0.99043,-0.09178,-0.04049,0.09912,0.99001,-0.09237,-0.04051,0.10233,0.98962,-0.09289,-0.04053,0.10511,0.98928,-0.09332,-0.04054,0.10745,0.98899,-0.09367,-0.04055,0.10931,0.98875,-0.09392,-0.04056,0.11067,0.98858,-0.09401,-0.04055,0.11151,0.98847,-0.09412,-0.04059,0.11179,0.98843,-0.09401,-0.04055,0.11151,0.98847,-0.09392,-0.04056,0.11067,0.98858,-0.09367,-0.04055,0.10931,0.98875,-0.09332,-0.04054,0.10745,0.98899,-0.09289,-0.04053,0.10511,0.98928,-0.09237,-0.04051,0.10233,0.98962,-0.09178,-0.04049,0.09912,0.99001,-0.0911,-0.04047,0.09549,0.99043,-0.09036,-0.04045,0.09151,0.99087,-0.08955,-0.04042,0.08717,0.99134,-0.08867,-0.04039,0.08248,0.99182,-0.08774,-0.04036,0.07751,0.9923,-0.08676,-0.04033,0.07227,0.99279,-0.08572,-0.04029,0.06675,0.99326,-0.08464,-0.04025,0.06103,0.99373,-0.08353,-0.0402,0.05511,0.99417,-0.08237,-0.04016,0.04899,0.99459,-0.08118,-0.04011,0.04275,0.99497,-0.07997,-0.04006,0.03638,0.99533,-0.07873,-0.04,0.0299,0.99564,-0.07749,-0.03994,0.02338,0.99592,-0.07623,-0.03989,0.01681,0.99615,-0.07496,-0.03982,0.01021,0.99634,-0.07369,-0.03976,0.00364,0.99648,-0.07243,-0.0397,-0.00289,0.99658,-0.07117,-0.03963,-0.00938,0.99663,-0.06993,-0.03957,-0.01575,0.99664,-0.06872,-0.0395,-0.022,0.99661,-0.06752,-0.03944,-0.02812,0.99654,-0.06636,-0.03937,-0.03405,0.99644,-0.06524,-0.0393,-0.03978,0.9963,-0.06415,-0.03924,-0.0453,0.99614,-0.06312,-0.03918,-0.05056,0.99595,-0.06213,-0.03912,-0.05554,0.99575,-0.06121,-0.03906,-0.06023,0.99554,-0.06035,-0.03901,-0.06458,0.99532,-0.05955,-0.03896,-0.06858,0.9951,-0.05883,-0.03891,-0.07221,0.99489,-0.05819,-0.03887,-0.07543,0.99469,-0.05763,-0.03883,-0.07822,0.99451,-0.05717,-0.0388,-0.08057,0.99435,-0.05679,-0.03877,-0.08243,0.99422,-0.05652,-0.03875,-0.08379,0.99412,-0.05636,-0.03875,-0.08463,0.99406,-0.0563,-0.03875,-0.08491,0.99404],"type":"quaternion"},{"name":"Bip001_L_Finger0.position","times":[0,3.0],"values":[3.81989,-0.0,0.0,3.81989,-0.0,0.0],"type":"vector"},{"name":"Bip001_L_Finger0.quaternion","times":[0,3.0],"values":[0.054,-0.02201,0.20677,0.97665,0.054,-0.02201,0.20677,0.97665],"type":"quaternion"},{"name":"Bip001_R_Clavicle.position","times":[0,3.0],"values":[5.39143,0.00013,-4.54294,5.39143,0.00013,-4.54294],"type":"vector"},{"name":"Bip001_R_Clavicle.quaternion","times":[0.0,0.0333,0.0667,0.1,0.1333,0.1667,0.2,0.2333,0.2667,0.3,0.3333,0.3667,0.4,0.4333,0.4667,0.5,0.5333,0.5667,0.6,0.6333,0.6667,0.7,0.7333,0.7667,0.8,0.8333,0.8667,0.9,0.9333,0.9667,1.0,1.0333,1.0667,1.1,1.1333,1.1667,1.2,1.2333,1.2667,1.3,1.3333,1.3667,1.4,1.4333,1.4667,1.5,1.5333,1.5667,1.6,1.6333,1.6667,1.7,1.7333,1.7667,1.8,1.8333,1.8667,1.9,1.9333,1.9667,2.0,2.0333,2.0667,2.1,2.1333,2.1667,2.2,2.2333,2.2667,2.3,2.3333,2.3667,2.4,2.4333,2.4667,2.5,2.5333,2.5667,2.6,2.6333,2.6667,2.7,2.7333,2.7667,2.8,2.8333,2.8667,2.9,2.9333,2.9667,3.0],"values":[0.72171,-0.23336,-0.64338,0.10362,0.72148,-0.23295,-0.64376,0.10377,0.72099,-0.23334,-0.64426,0.1032,0.72011,-0.23358,-0.6452,0.10296,0.7189,-0.23396,-0.64645,0.1027,0.71738,-0.23425,-0.64812,0.10218,0.71556,-0.23467,-0.65006,0.10162,0.71346,-0.23509,-0.65233,0.10091,0.71108,-0.23559,-0.65485,0.10016,0.70845,-0.23612,-0.65763,0.09931,0.70558,-0.23671,-0.66064,0.09839,0.70247,-0.23734,-0.66387,0.0974,0.69915,-0.23798,-0.66729,0.09632,0.69563,-0.23868,-0.67087,0.09522,0.69192,-0.23936,-0.67462,0.09401,0.68802,-0.24017,-0.67847,0.09286,0.68399,-0.24091,-0.68245,0.09158,0.67982,-0.24159,-0.68655,0.09018,0.67542,-0.24267,-0.69062,0.08916,0.67094,-0.24366,-0.69479,0.088,0.66637,-0.24454,-0.69902,0.08671,0.66178,-0.24531,-0.70328,0.08529,0.65717,-0.24597,-0.70754,0.08374,0.65257,-0.24651,-0.71179,0.08206,0.64802,-0.24694,-0.71599,0.08028,0.64332,-0.24772,-0.72011,0.0789,0.63866,-0.24838,-0.72417,0.07741,0.63404,-0.24908,-0.72813,0.07601,0.62948,-0.24975,-0.73199,0.07462,0.625,-0.25039,-0.73574,0.07326,0.62062,-0.25101,-0.73935,0.07194,0.61638,-0.2516,-0.74282,0.07066,0.61227,-0.25216,-0.74614,0.06943,0.60834,-0.25268,-0.74928,0.06825,0.6046,-0.25317,-0.75224,0.06713,0.60106,-0.25363,-0.75501,0.06608,0.59776,-0.25405,-0.75756,0.0651,0.59473,-0.25443,-0.7599,0.0642,0.59196,-0.25478,-0.76201,0.06338,0.5895,-0.25508,-0.76387,0.06265,0.58736,-0.25534,-0.76548,0.06202,0.5856,-0.25551,-0.76682,0.06143,0.58412,-0.25573,-0.7679,0.06106,0.58348,-0.25542,-0.76856,0.06028,0.58351,-0.25431,-0.76885,0.0609,0.58362,-0.25419,-0.76882,0.06077,0.58373,-0.25407,-0.76878,0.06064,0.58392,-0.25494,-0.76842,0.05976,0.58478,-0.25501,-0.7677,0.06028,0.58593,-0.25515,-0.76672,0.06104,0.58736,-0.25534,-0.76548,0.06202,0.5895,-0.25508,-0.76387,0.06265,0.59196,-0.25478,-0.76201,0.06338,0.59473,-0.25443,-0.7599,0.0642,0.59776,-0.25405,-0.75756,0.0651,0.60106,-0.25363,-0.75501,0.06608,0.6046,-0.25317,-0.75224,0.06713,0.60834,-0.25268,-0.74928,0.06825,0.61227,-0.25216,-0.74614,0.06943,0.61638,-0.2516,-0.74282,0.07066,0.62062,-0.25101,-0.73935,0.07194,0.625,-0.25039,-0.73574,0.07326,0.62948,-0.24975,-0.73199,0.07462,0.63404,-0.24908,-0.72813,0.07601,0.63866,-0.24838,-0.72417,0.07741,0.64332,-0.24772,-0.72011,0.0789,0.64802,-0.24694,-0.71599,0.08028,0.65269,-0.24625,-0.71181,0.08178,0.65739,-0.24544,-0.70759,0.08317,0.66187,-0.24507,-0.70331,0.08503,0.66636,-0.24459,-0.69901,0.08675,0.67083,-0.24399,-0.69473,0.08836,0.67524,-0.2433,-0.6905,0.08982,0.67957,-0.24251,-0.68634,0.09115,0.68381,-0.24164,-0.68227,0.09235,0.68791,-0.24069,-0.67832,0.09341,0.69185,-0.2397,-0.67452,0.09436,0.69563,-0.23866,-0.67088,0.0952,0.69915,-0.23799,-0.66729,0.09634,0.70247,-0.23733,-0.66388,0.09738,0.70558,-0.23671,-0.66064,0.09839,0.70845,-0.23613,-0.65763,0.09931,0.71108,-0.23558,-0.65486,0.10015,0.71346,-0.2351,-0.65232,0.10093,0.71556,-0.23464,-0.65008,0.10159,0.71737,-0.23428,-0.6481,0.10221,0.7189,-0.23393,-0.64647,0.10267,0.72011,-0.23371,-0.64514,0.1031,0.72099,-0.23343,-0.64422,0.10329,0.72148,-0.23299,-0.64374,0.10381,0.72171,-0.23336,-0.64338,0.10362],"type":"quaternion"},{"name":"Bip001_L_Calf.position","times":[0,3.0],"values":[7.34344,-0.0,0.0,7.34344,-0.0,0.0],"type":"vector"},{"name":"Bip001_L_Calf.quaternion","times":[0,3.0],"values":[-0.1006,0.06596,0.08006,0.9895,-0.1006,0.06596,0.08006,0.9895],"type":"quaternion"},{"name":"Bip001_Spine.position","times":[0,3.0],"values":[3.54626,0.0,0.0,3.54626,0.0,0.0],"type":"vector"},{"name":"Bip001_Spine.quaternion","times":[0,3.0],"values":[-0.10605,-0.00608,-0.01396,0.99424,-0.10605,-0.00608,-0.01396,0.99424],"type":"quaternion"}],"blendMode":2500};
	// cacao_idle.fbx (action "Scene.001"; exported with Blender's default bone axes)
	emoteById("cocoa").anim = {"name":"spkmod_cocoa","duration":2.2333,"tracks":[{"name":"Bip001_Pelvis.quaternion","times":[0.0,0.0333,0.0667,0.1,0.1333,0.1667,0.2,0.2333,0.2667,0.3,0.3333,0.3667,0.4,0.4333,0.4667,0.5,0.5333,0.5667,0.6,0.6333,0.6667,0.7,0.7333,0.7667,0.8,0.8333,0.8667,0.9,0.9333,0.9667,1.0,1.0333,1.0667,1.1,1.1333,1.1667,1.2,1.2333,1.2667,1.3,1.3333,1.3667,1.4,1.4333,1.4667,1.5,1.5333,1.5667,1.6,1.6333,1.6667,1.7,1.7333,1.7667,1.8,1.8333,1.8667,1.9,1.9333,1.9667,2.0,2.0333,2.0667,2.1,2.1333,2.1667,2.2,2.2333],"values":[-0.5028,-0.50462,-0.48393,0.50829,-0.5028,-0.50462,-0.48393,0.50829,-0.50282,-0.5046,-0.48384,0.50838,-0.50284,-0.50458,-0.48376,0.50846,-0.50283,-0.50458,-0.48367,0.50855,-0.5028,-0.50461,-0.48354,0.50867,-0.50279,-0.50461,-0.48343,0.50879,-0.50282,-0.50458,-0.48334,0.50887,-0.50318,-0.50422,-0.48364,0.5086,-0.5029,-0.5045,-0.48328,0.50893,-0.50304,-0.50435,-0.48334,0.50889,-0.50316,-0.50423,-0.48336,0.50887,-0.50353,-0.50385,-0.48367,0.50858,-0.50337,-0.50401,-0.48345,0.50879,-0.50367,-0.50371,-0.48369,0.50856,-0.50357,-0.5038,-0.48353,0.50872,-0.5036,-0.50377,-0.48357,0.50868,-0.50357,-0.5038,-0.48359,0.50867,-0.50363,-0.50373,-0.48364,0.50862,-0.50355,-0.50381,-0.48351,0.50875,-0.50383,-0.50352,-0.48375,0.50853,-0.50394,-0.50341,-0.48375,0.50853,-0.50406,-0.50329,-0.48373,0.50855,-0.50419,-0.50315,-0.48373,0.50855,-0.50434,-0.50301,-0.48379,0.50851,-0.50451,-0.50283,-0.48387,0.50843,-0.50457,-0.50276,-0.48412,0.50819,-0.50461,-0.50272,-0.48435,0.50798,-0.50495,-0.50238,-0.48492,0.50744,-0.50439,-0.50294,-0.48458,0.50777,-0.5043,-0.50303,-0.48475,0.50761,-0.5039,-0.50343,-0.48458,0.50777,-0.50404,-0.50328,-0.48497,0.50741,-0.50374,-0.50357,-0.48495,0.50743,-0.50329,-0.50402,-0.48505,0.50733,-0.50283,-0.50448,-0.48511,0.50728,-0.50228,-0.50502,-0.48506,0.50733,-0.50211,-0.50519,-0.48479,0.50759,-0.50203,-0.50527,-0.48461,0.50777,-0.50215,-0.50514,-0.48465,0.50773,-0.50247,-0.50482,-0.4849,0.5075,-0.50292,-0.50437,-0.48527,0.50715,-0.50331,-0.50397,-0.48558,0.50685,-0.50385,-0.50343,-0.48602,0.50643,-0.50382,-0.50346,-0.48589,0.50657,-0.50392,-0.50335,-0.48596,0.5065,-0.50395,-0.50333,-0.48596,0.5065,-0.50389,-0.50338,-0.48588,0.50658,-0.50373,-0.50353,-0.48593,0.50654,-0.50361,-0.50365,-0.48606,0.50642,-0.50353,-0.50373,-0.48617,0.50632,-0.5035,-0.50376,-0.48626,0.50623,-0.50345,-0.5038,-0.48632,0.50618,-0.50334,-0.50391,-0.48634,0.50616,-0.50264,-0.5046,-0.4857,0.50677,-0.50322,-0.50402,-0.48635,0.50616,-0.50301,-0.50423,-0.4862,0.50631,-0.50279,-0.50444,-0.48605,0.50646,-0.50309,-0.50414,-0.48642,0.5061,-0.50293,-0.5043,-0.48632,0.5062,-0.5019,-0.50532,-0.48535,0.50713,-0.5018,-0.50541,-0.48532,0.50716,-0.50171,-0.5055,-0.4853,0.50719,-0.50234,-0.50487,-0.486,0.50652,-0.50233,-0.50488,-0.48601,0.50651,-0.50231,-0.50489,-0.48609,0.50644,-0.50229,-0.50491,-0.48621,0.50632,-0.50128,-0.50592,-0.4852,0.5073],"type":"quaternion"},{"name":"Bip001_Spine.quaternion","times":[0.0,0.0333,0.0667,0.1,0.1333,0.1667,0.2,0.2333,0.2667,0.3,0.3333,0.3667,0.4,0.4333,0.4667,0.5,0.5333,0.5667,0.6,0.6333,0.6667,0.7,0.7333,0.7667,0.8,0.8333,0.8667,0.9,0.9333,0.9667,1.0,1.0333,1.0667,1.1,1.1333,1.1667,1.2,1.2333,1.2667,1.3,1.3333,1.3667,1.4,1.4333,1.4667,1.5,1.5333,1.5667,1.6,1.6333,1.6667,1.7,1.7333,1.7667,1.8,1.8333,1.8667,1.9,1.9333,1.9667,2.0,2.0333,2.0667,2.1,2.1333,2.1667,2.2,2.2333],"values":[-0.02412,-0.02322,-0.00802,0.99941,-0.02414,-0.02322,-0.00802,0.99941,-0.02415,-0.0233,-0.0082,0.9994,-0.02417,-0.0233,-0.00837,0.9994,-0.02411,-0.0233,-0.00843,0.9994,-0.02411,-0.02331,-0.0085,0.9994,-0.02412,-0.02331,-0.00865,0.9994,-0.02413,-0.02331,-0.0088,0.9994,-0.02414,-0.02331,-0.00893,0.9994,-0.02409,-0.02331,-0.00909,0.9994,-0.02397,-0.02331,-0.00919,0.9994,-0.02389,-0.02332,-0.00926,0.9994,-0.02389,-0.02332,-0.0094,0.9994,-0.0239,-0.02332,-0.00963,0.9994,-0.0239,-0.02332,-0.00974,0.99939,-0.0239,-0.02332,-0.00964,0.9994,-0.0239,-0.02327,-0.00959,0.9994,-0.0239,-0.02319,-0.00958,0.9994,-0.0239,-0.02314,-0.00949,0.9994,-0.0239,-0.02309,-0.00942,0.9994,-0.0239,-0.0231,-0.00945,0.9994,-0.02377,-0.02317,-0.00957,0.9994,-0.02357,-0.02319,-0.00972,0.99941,-0.02335,-0.02322,-0.0099,0.99941,-0.02307,-0.02326,-0.0101,0.99941,-0.02264,-0.02332,-0.0104,0.99942,-0.02208,-0.02333,-0.0108,0.99943,-0.02147,-0.02333,-0.01109,0.99944,-0.02083,-0.02322,-0.01115,0.99945,-0.02014,-0.02307,-0.01126,0.99947,-0.01938,-0.02301,-0.01143,0.99948,-0.01859,-0.02297,-0.01153,0.9995,-0.01781,-0.02285,-0.01168,0.99951,-0.01704,-0.02271,-0.01203,0.99952,-0.01625,-0.02261,-0.01237,0.99954,-0.01548,-0.02252,-0.01242,0.99955,-0.01483,-0.02246,-0.0124,0.99956,-0.01436,-0.02245,-0.01254,0.99957,-0.01401,-0.02243,-0.01267,0.99957,-0.01379,-0.02239,-0.01248,0.99958,-0.01375,-0.02241,-0.0121,0.99958,-0.01392,-0.02253,-0.01175,0.99958,-0.01419,-0.02265,-0.01151,0.99958,-0.01451,-0.02274,-0.01146,0.99957,-0.01488,-0.02287,-0.01142,0.99956,-0.01537,-0.02305,-0.01131,0.99955,-0.01616,-0.02334,-0.01128,0.99953,-0.01721,-0.02378,-0.01118,0.99951,-0.01841,-0.02434,-0.01076,0.99948,-0.01955,-0.02487,-0.01006,0.99945,-0.02046,-0.02523,-0.00953,0.99943,-0.02108,-0.02548,-0.00924,0.99941,-0.02148,-0.02565,-0.00891,0.9994,-0.02168,-0.02577,-0.00843,0.9994,-0.02176,-0.02585,-0.00792,0.9994,-0.02181,-0.02588,-0.00757,0.9994,-0.02185,-0.02591,-0.00722,0.9994,-0.02183,-0.02594,-0.00689,0.9994,-0.02177,-0.02593,-0.00668,0.9994,-0.02174,-0.02592,-0.0065,0.99941,-0.02179,-0.02586,-0.00638,0.99941,-0.02185,-0.02582,-0.00622,0.99941,-0.0219,-0.02578,-0.00598,0.99941,-0.02198,-0.02577,-0.00615,0.99941,-0.02209,-0.02575,-0.00648,0.9994,-0.02223,-0.02573,-0.00645,0.9994,-0.02232,-0.02567,-0.0064,0.9994,-0.02239,-0.02561,-0.00665,0.9994],"type":"quaternion"},{"name":"Bip001_Spine1.quaternion","times":[0.0,0.0333,0.0667,0.1,0.1333,0.1667,0.2,0.2333,0.2667,0.3,0.3333,0.3667,0.4,0.4333,0.4667,0.5,0.5333,0.5667,0.6,0.6333,0.6667,0.7,0.7333,0.7667,0.8,0.8333,0.8667,0.9,0.9333,0.9667,1.0,1.0333,1.0667,1.1,1.1333,1.1667,1.2,1.2333,1.2667,1.3,1.3333,1.3667,1.4,1.4333,1.4667,1.5,1.5333,1.5667,1.6,1.6333,1.6667,1.7,1.7333,1.7667,1.8,1.8333,1.8667,1.9,1.9333,1.9667,2.0,2.0333,2.0667,2.1,2.1333,2.1667,2.2,2.2333],"values":[0.01515,0.03711,-0.03837,0.99846,0.01515,0.03708,-0.03838,0.99846,0.01528,0.03705,-0.03839,0.99846,0.0154,0.03701,-0.03848,0.99845,0.01549,0.03698,-0.03861,0.99845,0.01556,0.03692,-0.03872,0.99845,0.01561,0.03686,-0.03878,0.99845,0.01562,0.03681,-0.03887,0.99844,0.01557,0.03676,-0.03903,0.99844,0.01553,0.03673,-0.03921,0.99843,0.0155,0.0367,-0.03941,0.99843,0.01544,0.03667,-0.03958,0.99842,0.01536,0.03658,-0.03966,0.99843,0.01528,0.0365,-0.03976,0.99843,0.0152,0.03641,-0.03995,0.99842,0.01509,0.03631,-0.04018,0.99842,0.01496,0.03633,-0.04044,0.99841,0.01478,0.03634,-0.04077,0.9984,0.01462,0.03635,-0.04117,0.99838,0.01451,0.03636,-0.04155,0.99837,0.01443,0.03637,-0.04195,0.99835,0.01435,0.03638,-0.04229,0.99834,0.01433,0.03639,-0.04251,0.99833,0.01441,0.0364,-0.04264,0.99832,0.01452,0.03649,-0.04266,0.99832,0.01464,0.03661,-0.04269,0.99831,0.01478,0.03673,-0.04272,0.9983,0.01487,0.03682,-0.04294,0.99829,0.01483,0.03679,-0.04347,0.99827,0.01474,0.03675,-0.04407,0.99824,0.01471,0.03672,-0.04458,0.99822,0.01468,0.03661,-0.04507,0.9982,0.01464,0.03644,-0.04563,0.99819,0.0146,0.03626,-0.04625,0.99817,0.01451,0.03606,-0.04695,0.99814,0.01438,0.03583,-0.04783,0.99811,0.0143,0.03564,-0.04866,0.99808,0.01428,0.03553,-0.04933,0.99805,0.01434,0.03543,-0.04989,0.99802,0.01448,0.03534,-0.0503,0.998,0.01465,0.03534,-0.05048,0.99799,0.01475,0.03534,-0.05035,0.998,0.01477,0.03535,-0.04993,0.99802,0.0148,0.03536,-0.0494,0.99804,0.01483,0.03546,-0.04875,0.99807,0.01483,0.03562,-0.04787,0.99811,0.01481,0.03576,-0.04653,0.99817,0.01476,0.03589,-0.04461,0.99825,0.01471,0.03603,-0.04228,0.99835,0.01469,0.03612,-0.03999,0.99844,0.01469,0.03621,-0.03826,0.9985,0.01464,0.03621,-0.03718,0.99855,0.0146,0.03621,-0.0365,0.99857,0.01456,0.03621,-0.03607,0.99859,0.01455,0.0362,-0.03582,0.9986,0.01455,0.03619,-0.03567,0.9986,0.01458,0.03618,-0.0355,0.99861,0.01463,0.03617,-0.03535,0.99861,0.01473,0.03619,-0.03527,0.99861,0.01485,0.0362,-0.03527,0.99861,0.01489,0.03622,-0.03539,0.99861,0.01486,0.03624,-0.03561,0.9986,0.01479,0.03627,-0.03591,0.99859,0.01474,0.03629,-0.03613,0.99858,0.01469,0.03633,-0.03632,0.99857,0.01457,0.03637,-0.03661,0.99856,0.01439,0.03639,-0.03701,0.99855,0.01416,0.03641,-0.03743,0.99854],"type":"quaternion"},{"name":"Bip001_Neck.quaternion","times":[0.0,0.0333,0.0667,0.1,0.1333,0.1667,0.2,0.2333,0.2667,0.3,0.3333,0.3667,0.4,0.4333,0.4667,0.5,0.5333,0.5667,0.6,0.6333,0.6667,0.7,0.7333,0.7667,0.8,0.8333,0.8667,0.9,0.9333,0.9667,1.0,1.0333,1.0667,1.1,1.1333,1.1667,1.2,1.2333,1.2667,1.3,1.3333,1.3667,1.4,1.4333,1.4667,1.5,1.5333,1.5667,1.6,1.6333,1.6667,1.7,1.7333,1.7667,1.8,1.8333,1.8667,1.9,1.9333,1.9667,2.0,2.0333,2.0667,2.1,2.1333,2.1667,2.2,2.2333],"values":[0.04965,0.02024,0.07971,0.99538,0.04962,0.02023,0.07965,0.99538,0.0496,0.02012,0.07958,0.99539,0.04944,0.01999,0.07934,0.99542,0.04918,0.01983,0.07911,0.99545,0.04902,0.0197,0.07894,0.99548,0.04905,0.01964,0.07879,0.99549,0.04909,0.01953,0.07857,0.99551,0.04886,0.0193,0.07845,0.99553,0.04857,0.01909,0.07832,0.99556,0.04838,0.01894,0.07815,0.99559,0.04822,0.01873,0.07794,0.99562,0.04803,0.0184,0.07776,0.99564,0.0479,0.01812,0.07752,0.99567,0.04784,0.01787,0.0773,0.9957,0.04772,0.01753,0.07729,0.99571,0.04759,0.01722,0.07729,0.99572,0.04763,0.01703,0.07729,0.99572,0.04767,0.01681,0.07729,0.99573,0.04772,0.01654,0.07729,0.99573,0.04776,0.01634,0.07729,0.99573,0.04766,0.01624,0.07699,0.99576,0.04752,0.0161,0.07658,0.9958,0.04734,0.01598,0.07625,0.99584,0.04709,0.01601,0.0759,0.99587,0.04664,0.01622,0.07528,0.99594,0.04607,0.01662,0.07447,0.99602,0.0457,0.01711,0.07365,0.99609,0.04565,0.01767,0.07269,0.99615,0.04561,0.01815,0.07155,0.99623,0.04558,0.01861,0.07033,0.99631,0.04568,0.01917,0.06918,0.99637,0.04591,0.01974,0.06811,0.99643,0.04611,0.02028,0.06707,0.99648,0.04649,0.02069,0.06603,0.99652,0.04717,0.02091,0.06494,0.99655,0.04772,0.02104,0.06374,0.9966,0.04796,0.02113,0.06241,0.99667,0.04806,0.02099,0.06102,0.99676,0.04817,0.02062,0.05974,0.99684,0.04809,0.02023,0.05875,0.99691,0.04785,0.02003,0.05816,0.99696,0.04769,0.01998,0.05792,0.99698,0.04774,0.02009,0.05783,0.99698,0.04794,0.02043,0.05773,0.99697,0.04816,0.02087,0.05782,0.99695,0.04817,0.02123,0.05898,0.99687,0.04796,0.02142,0.0614,0.99673,0.04777,0.0214,0.06466,0.99653,0.04775,0.0212,0.06797,0.99632,0.04774,0.02101,0.07055,0.99614,0.04775,0.02087,0.07227,0.99602,0.04776,0.02071,0.07344,0.99594,0.04775,0.02059,0.07428,0.99588,0.04775,0.02047,0.07488,0.99584,0.04765,0.02028,0.07537,0.99581,0.04743,0.02001,0.07578,0.9958,0.04714,0.01973,0.07576,0.99582,0.04685,0.01953,0.07574,0.99584,0.04655,0.01937,0.07572,0.99585,0.04633,0.0192,0.07571,0.99587,0.04619,0.01898,0.07569,0.99588,0.0461,0.01874,0.07568,0.99589,0.04614,0.01862,0.07567,0.99589,0.04619,0.01851,0.07549,0.9959,0.04625,0.01831,0.07524,0.99592,0.0464,0.01816,0.07488,0.99595,0.0466,0.01818,0.0744,0.99597],"type":"quaternion"},{"name":"Bip001_Head.quaternion","times":[0.0,0.0333,0.0667,0.1,0.1333,0.1667,0.2,0.2333,0.2667,0.3,0.3333,0.3667,0.4,0.4333,0.4667,0.5,0.5333,0.5667,0.6,0.6333,0.6667,0.7,0.7333,0.7667,0.8,0.8333,0.8667,0.9,0.9333,0.9667,1.0,1.0333,1.0667,1.1,1.1333,1.1667,1.2,1.2333,1.2667,1.3,1.3333,1.3667,1.4,1.4333,1.4667,1.5,1.5333,1.5667,1.6,1.6333,1.6667,1.7,1.7333,1.7667,1.8,1.8333,1.8667,1.9,1.9333,1.9667,2.0,2.0333,2.0667,2.1,2.1333,2.1667,2.2,2.2333],"values":[-0.07464,-0.01743,-0.0375,0.99635,-0.0747,-0.01742,-0.0375,0.99635,-0.07475,-0.01723,-0.03782,0.99634,-0.0748,-0.01698,-0.03812,0.99632,-0.07478,-0.01666,-0.03835,0.99632,-0.07476,-0.01635,-0.03853,0.99632,-0.07474,-0.01614,-0.03866,0.99632,-0.07473,-0.01601,-0.03871,0.99632,-0.07471,-0.01583,-0.03877,0.99633,-0.0745,-0.01565,-0.03868,0.99635,-0.07427,-0.01551,-0.03839,0.99638,-0.07405,-0.01532,-0.03808,0.99641,-0.07384,-0.01501,-0.03783,0.99644,-0.07359,-0.01473,-0.03753,0.99647,-0.07329,-0.01451,-0.03711,0.99651,-0.07283,-0.01423,-0.03661,0.99657,-0.07231,-0.01393,-0.03599,0.99664,-0.07185,-0.01372,-0.0353,0.9967,-0.07134,-0.01356,-0.03467,0.99676,-0.07079,-0.01342,-0.03409,0.99682,-0.0702,-0.01324,-0.03351,0.99688,-0.06971,-0.01302,-0.03312,0.99693,-0.06951,-0.01287,-0.033,0.99695,-0.06969,-0.01293,-0.03311,0.99694,-0.07018,-0.01315,-0.03343,0.99689,-0.0708,-0.01354,-0.03405,0.99682,-0.07137,-0.01405,-0.03486,0.99674,-0.07179,-0.01468,-0.03562,0.99668,-0.07204,-0.01551,-0.03628,0.99662,-0.07201,-0.01655,-0.03697,0.99658,-0.07164,-0.01788,-0.03775,0.99656,-0.07088,-0.01972,-0.03856,0.99654,-0.06974,-0.02205,-0.03934,0.99655,-0.06834,-0.02466,-0.04013,0.99655,-0.06691,-0.02685,-0.0409,0.99656,-0.0659,-0.02771,-0.04144,0.99658,-0.06539,-0.02752,-0.04193,0.9966,-0.06521,-0.02692,-0.04259,0.9966,-0.06531,-0.02587,-0.04332,0.99659,-0.06565,-0.02435,-0.04398,0.99658,-0.06619,-0.02266,-0.04454,0.99656,-0.06689,-0.02121,-0.04488,0.99652,-0.0676,-0.02004,-0.0449,0.9965,-0.06813,-0.01905,-0.04474,0.99649,-0.0685,-0.01821,-0.04466,0.99648,-0.06902,-0.01758,-0.04438,0.99647,-0.07002,-0.0172,-0.0433,0.99646,-0.07145,-0.01705,-0.0412,0.99645,-0.07302,-0.01706,-0.03836,0.99645,-0.07438,-0.01709,-0.03541,0.99645,-0.0753,-0.01696,-0.0331,0.99647,-0.0758,-0.01667,-0.0317,0.99648,-0.07607,-0.01644,-0.03092,0.99649,-0.07622,-0.01639,-0.03045,0.99649,-0.07632,-0.01639,-0.03015,0.99649,-0.07641,-0.01626,-0.02995,0.99649,-0.0765,-0.01604,-0.02987,0.99649,-0.07659,-0.01589,-0.02994,0.99649,-0.0767,-0.01581,-0.03009,0.99647,-0.07681,-0.01571,-0.03022,0.99646,-0.07679,-0.01556,-0.03035,0.99646,-0.07677,-0.01548,-0.03051,0.99646,-0.07659,-0.01543,-0.03058,0.99647,-0.07627,-0.01535,-0.03066,0.9965,-0.07588,-0.01522,-0.03081,0.99652,-0.07549,-0.01509,-0.03096,0.99655,-0.07505,-0.01501,-0.03106,0.99658,-0.07442,-0.01502,-0.03125,0.99662],"type":"quaternion"},{"name":"Bip001_HeadNub.quaternion","times":[0,2.2333],"values":[0.0,-0.0,0.0,1.0,0.0,-0.0,0.0,1.0],"type":"quaternion"},{"name":"Bip001_L_Clavicle.quaternion","times":[0,2.2333],"values":[0.54797,0.24826,0.78257,-0.16025,0.54797,0.24826,0.78257,-0.16025],"type":"quaternion"},{"name":"Bip001_L_UpperArm.quaternion","times":[0,2.2333],"values":[-0.47622,0.14152,-0.27081,0.82453,-0.47622,0.14152,-0.27081,0.82453],"type":"quaternion"},{"name":"Bip001_L_Forearm.quaternion","times":[0,2.2333],"values":[-0.01723,0.32415,-0.2417,0.91445,-0.01723,0.32415,-0.2417,0.91445],"type":"quaternion"},{"name":"Bip001_L_Hand.quaternion","times":[0,2.2333],"values":[-0.59585,0.0167,0.00694,0.80289,-0.59585,0.0167,0.00694,0.80289],"type":"quaternion"},{"name":"Bip001_L_Finger0.quaternion","times":[0,2.2333],"values":[0.054,-0.02201,0.20677,0.97665,0.054,-0.02201,0.20677,0.97665],"type":"quaternion"},{"name":"Bip001_L_Finger0Nub.quaternion","times":[0,2.2333],"values":[-0.16382,0.0318,0.40141,0.90057,-0.16382,0.0318,0.40141,0.90057],"type":"quaternion"},{"name":"Bip001_R_Clavicle.quaternion","times":[0.0,0.0333,0.0667,0.1,0.1333,0.1667,0.2,0.2333,0.2667,0.3,0.3333,0.3667,0.4,0.4333,0.4667,0.5,0.5333,0.5667,0.6,0.6333,0.6667,0.7,0.7333,0.7667,0.8,0.8333,0.8667,0.9,0.9333,0.9667,1.0,1.0333,1.0667,1.1,1.1333,1.1667,1.2,1.2333,1.2667,1.3,1.3333,1.3667,1.4,1.4333,1.4667,1.5,1.5333,1.5667,1.6,1.6333,1.6667,1.7,1.7333,1.7667,1.8,1.8333,1.8667,1.9,1.9333,1.9667,2.0,2.0333,2.0667,2.1,2.1333,2.1667,2.2,2.2333],"values":[-0.59273,0.02072,0.77034,-0.23414,-0.5925,0.02076,0.77042,-0.23444,-0.59227,0.0208,0.77051,-0.23473,-0.59204,0.02084,0.77059,-0.23503,-0.59182,0.02095,0.77066,-0.23537,-0.5916,0.02107,0.77072,-0.23571,-0.59112,0.0212,0.77099,-0.23601,-0.59065,0.02133,0.77126,-0.23631,-0.59017,0.02147,0.77153,-0.23661,-0.58953,0.02148,0.77196,-0.23679,-0.58889,0.02149,0.77239,-0.23697,-0.58818,0.02153,0.77288,-0.23715,-0.58747,0.02144,0.77332,-0.23749,-0.58643,0.02122,0.77406,-0.23766,-0.58531,0.02092,0.77488,-0.23778,-0.58413,0.0208,0.77571,-0.23799,-0.5829,0.02069,0.77657,-0.2382,-0.58147,0.02033,0.77765,-0.23821,-0.58,0.01993,0.77876,-0.23818,-0.5787,0.02015,0.77993,-0.2375,-0.57751,0.02045,0.78099,-0.2369,-0.5778,0.01999,0.78101,-0.23615,-0.57814,0.02013,0.78087,-0.23578,-0.57853,0.02097,0.78053,-0.23586,-0.58018,0.0222,0.77908,-0.23649,-0.58314,0.02321,0.77661,-0.23727,-0.58641,0.02453,0.77377,-0.23835,-0.58933,0.0265,0.77129,-0.23896,-0.59203,0.02824,0.76902,-0.23939,-0.59446,0.02989,0.76698,-0.23972,-0.59667,0.03142,0.76518,-0.23979,-0.59877,0.03284,0.76349,-0.23977,-0.60086,0.0341,0.76182,-0.23965,-0.60278,0.03502,0.76026,-0.23966,-0.60404,0.03615,0.7592,-0.23965,-0.60484,0.03707,0.75862,-0.23937,-0.60567,0.03712,0.75775,-0.23999,-0.60653,0.03724,0.75685,-0.24067,-0.60738,0.03731,0.75595,-0.24131,-0.60794,0.03733,0.75533,-0.24184,-0.60849,0.03699,0.75482,-0.24211,-0.60825,0.03689,0.75494,-0.24234,-0.60801,0.03679,0.75507,-0.24257,-0.60775,0.03611,0.75537,-0.24239,-0.60746,0.03474,0.75588,-0.24173,-0.60716,0.03323,0.75643,-0.24096,-0.60631,0.03119,0.75761,-0.23969,-0.60545,0.02788,0.75867,-0.23889,-0.6043,0.0244,0.76002,-0.23791,-0.60312,0.02107,0.76139,-0.23684,-0.60201,0.01831,0.76254,-0.2362,-0.60075,0.01687,0.76349,-0.23643,-0.60009,0.01608,0.76403,-0.2364,-0.59945,0.01561,0.76449,-0.2366,-0.59905,0.01519,0.76472,-0.23689,-0.59865,0.01471,0.76497,-0.23713,-0.59824,0.01418,0.76523,-0.23734,-0.59785,0.01413,0.76561,-0.23711,-0.59747,0.01408,0.76598,-0.23687,-0.59707,0.01396,0.76638,-0.2366,-0.59651,0.01388,0.76691,-0.2363,-0.59597,0.01404,0.76736,-0.23618,-0.59514,0.0143,0.76804,-0.23605,-0.59432,0.01455,0.76871,-0.23592,-0.59329,0.01486,0.76954,-0.23579,-0.59213,0.01522,0.77047,-0.23565,-0.59096,0.01554,0.77141,-0.23549,-0.58958,0.01592,0.77251,-0.23533],"type":"quaternion"},{"name":"Bip001_R_UpperArm.quaternion","times":[0.0,0.0333,0.0667,0.1,0.1333,0.1667,0.2,0.2333,0.2667,0.3,0.3333,0.3667,0.4,0.4333,0.4667,0.5,0.5333,0.5667,0.6,0.6333,0.6667,0.7,0.7333,0.7667,0.8,0.8333,0.8667,0.9,0.9333,0.9667,1.0,1.0333,1.0667,1.1,1.1333,1.1667,1.2,1.2333,1.2667,1.3,1.3333,1.3667,1.4,1.4333,1.4667,1.5,1.5333,1.5667,1.6,1.6333,1.6667,1.7,1.7333,1.7667,1.8,1.8333,1.8667,1.9,1.9333,1.9667,2.0,2.0333,2.0667,2.1,2.1333,2.1667,2.2,2.2333],"values":[-0.15202,-0.42593,-0.2012,0.8689,-0.1519,-0.42586,-0.20101,0.869,-0.15254,-0.42557,-0.20042,0.86917,-0.15292,-0.42537,-0.19957,0.8694,-0.15312,-0.42521,-0.19914,0.86954,-0.15317,-0.42509,-0.19879,0.86967,-0.15314,-0.42501,-0.19826,0.86984,-0.15312,-0.42492,-0.19759,0.87003,-0.15322,-0.42479,-0.19704,0.8702,-0.15328,-0.42468,-0.19651,0.87037,-0.15306,-0.42426,-0.19598,0.87073,-0.15263,-0.42391,-0.19551,0.87108,-0.15195,-0.42361,-0.19531,0.87139,-0.15108,-0.42291,-0.19548,0.87184,-0.15006,-0.42208,-0.19573,0.87236,-0.14887,-0.42122,-0.19604,0.87291,-0.14777,-0.42043,-0.1963,0.87343,-0.14663,-0.41962,-0.19634,0.874,-0.14542,-0.41871,-0.1965,0.8746,-0.14424,-0.41776,-0.19661,0.87523,-0.14327,-0.41696,-0.19621,0.87585,-0.14302,-0.41652,-0.19606,0.87614,-0.14305,-0.416,-0.19577,0.87644,-0.14385,-0.41632,-0.19562,0.8762,-0.14557,-0.41731,-0.19497,0.87558,-0.14833,-0.41879,-0.19374,0.87469,-0.15171,-0.42052,-0.1919,0.87368,-0.15518,-0.42236,-0.18998,0.87261,-0.15829,-0.42435,-0.18821,0.87146,-0.16123,-0.42629,-0.18651,0.87034,-0.1642,-0.42809,-0.18478,0.86927,-0.1673,-0.42979,-0.18349,0.86812,-0.17046,-0.43142,-0.18248,0.8669,-0.17348,-0.43297,-0.18172,0.86569,-0.17589,-0.43423,-0.18113,0.8647,-0.17746,-0.43514,-0.18052,0.86404,-0.17872,-0.43591,-0.18009,0.86348,-0.17964,-0.43663,-0.17963,0.86303,-0.18028,-0.43737,-0.17932,0.86259,-0.18042,-0.43711,-0.17939,0.86267,-0.18003,-0.43701,-0.17976,0.86273,-0.17909,-0.43707,-0.18043,0.86276,-0.17794,-0.43719,-0.18121,0.86277,-0.17715,-0.43718,-0.18226,0.86271,-0.17645,-0.43714,-0.18348,0.86262,-0.17538,-0.4372,-0.18516,0.86245,-0.17357,-0.43745,-0.18765,0.86214,-0.17046,-0.43638,-0.19122,0.86253,-0.16638,-0.43514,-0.19551,0.86299,-0.16218,-0.43384,-0.1998,0.86346,-0.15897,-0.43281,-0.20313,0.86379,-0.15713,-0.43227,-0.20516,0.86392,-0.15594,-0.43173,-0.20574,0.86427,-0.15542,-0.43157,-0.20593,0.8644,-0.15532,-0.43129,-0.2059,0.86456,-0.15543,-0.43096,-0.20576,0.86474,-0.15559,-0.43059,-0.20559,0.86494,-0.15592,-0.43018,-0.20533,0.86515,-0.1562,-0.42978,-0.20489,0.86539,-0.15627,-0.42933,-0.20457,0.86568,-0.15623,-0.42892,-0.20431,0.86596,-0.15604,-0.42855,-0.20404,0.86624,-0.15583,-0.42787,-0.20382,0.86666,-0.15573,-0.42716,-0.20342,0.86712,-0.1557,-0.4264,-0.203,0.8676,-0.15559,-0.42567,-0.20269,0.86805,-0.15524,-0.42493,-0.20251,0.86852,-0.15462,-0.42418,-0.20222,0.86906],"type":"quaternion"},{"name":"Bip001_R_Forearm.quaternion","times":[0.0,0.0333,0.0667,0.1,0.1333,0.1667,0.2,0.2333,0.2667,0.3,0.3333,0.3667,0.4,0.4333,0.4667,0.5,0.5333,0.5667,0.6,0.6333,0.6667,0.7,0.7333,0.7667,0.8,0.8333,0.8667,0.9,0.9333,0.9667,1.0,1.0333,1.0667,1.1,1.1333,1.1667,1.2,1.2333,1.2667,1.3,1.3333,1.3667,1.4,1.4333,1.4667,1.5,1.5333,1.5667,1.6,1.6333,1.6667,1.7,1.7333,1.7667,1.8,1.8333,1.8667,1.9,1.9333,1.9667,2.0,2.0333,2.0667,2.1,2.1333,2.1667,2.2,2.2333],"values":[-0.01433,0.01186,-0.16667,0.98584,-0.01433,0.01186,-0.16676,0.98582,-0.01441,0.01168,-0.16684,0.98581,-0.01447,0.0116,-0.16692,0.9858,-0.01455,0.01159,-0.16701,0.98578,-0.01468,0.01148,-0.16689,0.9858,-0.01479,0.01136,-0.16677,0.98582,-0.01475,0.01131,-0.16665,0.98584,-0.01465,0.0113,-0.16645,0.98588,-0.01462,0.0113,-0.16625,0.98591,-0.01466,0.01127,-0.16604,0.98595,-0.0147,0.01113,-0.16584,0.98598,-0.01463,0.01089,-0.16563,0.98602,-0.01446,0.01066,-0.16526,0.98609,-0.01433,0.01054,-0.16498,0.98614,-0.01431,0.01031,-0.1647,0.98619,-0.01432,0.00997,-0.16443,0.98624,-0.01422,0.00971,-0.16415,0.98629,-0.01404,0.00962,-0.16392,0.98633,-0.01393,0.00969,-0.1637,0.98636,-0.01382,0.00972,-0.1637,0.98636,-0.01363,0.0097,-0.16439,0.98625,-0.01334,0.00981,-0.16588,0.98601,-0.01282,0.0099,-0.16771,0.9857,-0.01202,0.00984,-0.16982,0.98535,-0.01112,0.00981,-0.17248,0.9849,-0.01029,0.00988,-0.17539,0.9844,-0.00967,0.01002,-0.17786,0.98396,-0.00926,0.01006,-0.17959,0.98365,-0.00899,0.01006,-0.18077,0.98343,-0.00884,0.01018,-0.18158,0.98328,-0.00863,0.01031,-0.182,0.98321,-0.00832,0.01036,-0.18173,0.98326,-0.00821,0.01034,-0.18082,0.98343,-0.00842,0.0104,-0.17984,0.98361,-0.00883,0.01051,-0.17928,0.9837,-0.00906,0.01048,-0.17942,0.98368,-0.00909,0.01027,-0.17955,0.98365,-0.00916,0.01002,-0.18001,0.98357,-0.00914,0.0098,-0.18078,0.98343,-0.00887,0.00946,-0.18169,0.98327,-0.00885,0.00908,-0.18237,0.98315,-0.00923,0.00873,-0.18243,0.98314,-0.00979,0.00854,-0.18167,0.98327,-0.01032,0.0085,-0.18031,0.98352,-0.01082,0.00849,-0.17878,0.98379,-0.01156,0.0085,-0.17732,0.98405,-0.01256,0.00843,-0.17597,0.98428,-0.01376,0.00815,-0.17466,0.9845,-0.01503,0.00792,-0.17338,0.98471,-0.01593,0.0078,-0.17213,0.98492,-0.01642,0.00775,-0.17096,0.98511,-0.01683,0.00785,-0.17008,0.98526,-0.01717,0.00803,-0.16952,0.98534,-0.01739,0.00819,-0.16891,0.98544,-0.0176,0.00832,-0.16821,0.98556,-0.0178,0.00839,-0.16769,0.98564,-0.01785,0.00834,-0.16733,0.9857,-0.01772,0.00822,-0.16704,0.98576,-0.01776,0.00822,-0.16674,0.98581,-0.01797,0.00843,-0.16624,0.98589,-0.01809,0.00863,-0.16555,0.986,-0.0182,0.00869,-0.16492,0.9861,-0.01837,0.00881,-0.16433,0.98619,-0.01836,0.00898,-0.16364,0.98631,-0.01824,0.009,-0.16305,0.98641,-0.01836,0.00897,-0.16254,0.98649,-0.01849,0.00909,-0.16184,0.9866],"type":"quaternion"},{"name":"Bip001_R_Hand.quaternion","times":[0.0,0.0333,0.0667,0.1,0.1333,0.1667,0.2,0.2333,0.2667,0.3,0.3333,0.3667,0.4,0.4333,0.4667,0.5,0.5333,0.5667,0.6,0.6333,0.6667,0.7,0.7333,0.7667,0.8,0.8333,0.8667,0.9,0.9333,0.9667,1.0,1.0333,1.0667,1.1,1.1333,1.1667,1.2,1.2333,1.2667,1.3,1.3333,1.3667,1.4,1.4333,1.4667,1.5,1.5333,1.5667,1.6,1.6333,1.6667,1.7,1.7333,1.7667,1.8,1.8333,1.8667,1.9,1.9333,1.9667,2.0,2.0333,2.0667,2.1,2.1333,2.1667,2.2,2.2333],"values":[0.73702,-0.05576,0.04808,0.67185,0.73694,-0.0558,0.04785,0.67195,0.73685,-0.05584,0.04762,0.67206,0.73677,-0.05588,0.04739,0.67216,0.73669,-0.05592,0.04716,0.67227,0.7366,-0.05593,0.04695,0.67237,0.73652,-0.05594,0.04675,0.67247,0.73644,-0.05596,0.04654,0.67258,0.73636,-0.05597,0.04633,0.67268,0.7363,-0.05609,0.046,0.67276,0.73624,-0.0562,0.04566,0.67284,0.73606,-0.05611,0.04512,0.67307,0.73589,-0.05602,0.04458,0.6733,0.73587,-0.05581,0.04395,0.67338,0.7359,-0.05578,0.04309,0.67341,0.73576,-0.05567,0.04199,0.67365,0.73523,-0.05579,0.04113,0.67427,0.73472,-0.05591,0.04024,0.67486,0.73416,-0.05601,0.03931,0.67552,0.73337,-0.05628,0.0385,0.6764,0.73279,-0.05711,0.03822,0.67698,0.73259,-0.05763,0.03778,0.67717,0.73217,-0.05817,0.03759,0.67759,0.7332,-0.05934,0.03874,0.67631,0.73521,-0.06078,0.04069,0.67389,0.73776,-0.06268,0.04327,0.67075,0.7401,-0.06482,0.0461,0.66778,0.74179,-0.0667,0.04864,0.66553,0.7429,-0.06802,0.0506,0.66401,0.74357,-0.06899,0.05213,0.66305,0.74419,-0.06988,0.05358,0.66214,0.74421,-0.07054,0.05483,0.66194,0.74437,-0.07101,0.0561,0.66161,0.74438,-0.07049,0.05707,0.66157,0.74447,-0.07084,0.05706,0.66143,0.74464,-0.07029,0.05784,0.66123,0.74497,-0.0702,0.05795,0.66086,0.74537,-0.0701,0.05796,0.66041,0.74619,-0.06976,0.05766,0.65956,0.74678,-0.06966,0.0574,0.65892,0.74683,-0.06939,0.05683,0.65894,0.74704,-0.06897,0.05618,0.6588,0.74706,-0.06865,0.0557,0.65885,0.74723,-0.06806,0.05528,0.65876,0.74751,-0.0673,0.05486,0.65855,0.74791,-0.06644,0.05434,0.65822,0.74801,-0.06469,0.05302,0.6584,0.74811,-0.06286,0.05158,0.65857,0.74819,-0.06114,0.05003,0.65876,0.74826,-0.05954,0.04847,0.65894,0.74839,-0.0584,0.0474,0.65898,0.74829,-0.05745,0.04651,0.65924,0.74827,-0.05704,0.04617,0.65932,0.74816,-0.05665,0.04596,0.6595,0.74805,-0.05627,0.04576,0.65967,0.74762,-0.05623,0.04575,0.66016,0.74709,-0.05613,0.0457,0.66076,0.7466,-0.05597,0.04566,0.66134,0.74617,-0.05579,0.04554,0.66185,0.7457,-0.05573,0.04546,0.66238,0.74524,-0.05572,0.04534,0.66292,0.74458,-0.05587,0.04536,0.66364,0.74392,-0.05604,0.04535,0.66437,0.74322,-0.05615,0.0453,0.66514,0.74253,-0.05622,0.04527,0.66592,0.7418,-0.0564,0.04518,0.66672,0.74105,-0.05657,0.04501,0.66754,0.74027,-0.05675,0.04488,0.66841],"type":"quaternion"},{"name":"Bip001_R_Finger0.quaternion","times":[0,2.2333],"values":[-0.05486,0.01981,0.20677,0.97665,-0.05486,0.01981,0.20677,0.97665],"type":"quaternion"},{"name":"Bip001_R_Finger0Nub.quaternion","times":[0,2.2333],"values":[0.35266,0.25816,-0.09786,0.64005,0.35266,0.25816,-0.09786,0.64005],"type":"quaternion"},{"name":"Bip001_L_Thigh.quaternion","times":[0.0,0.0333,0.0667,0.1,0.1333,0.1667,0.2,0.2333,0.2667,0.3,0.3333,0.3667,0.4,0.4333,0.4667,0.5,0.5333,0.5667,0.6,0.6333,0.6667,0.7,0.7333,0.7667,0.8,0.8333,0.8667,0.9,0.9333,0.9667,1.0,1.0333,1.0667,1.1,1.1333,1.1667,1.2,1.2333,1.2667,1.3,1.3333,1.3667,1.4,1.4333,1.4667,1.5,1.5333,1.5667,1.6,1.6333,1.6667,1.7,1.7333,1.7667,1.8,1.8333,1.8667,1.9,1.9333,1.9667,2.0,2.0333,2.0667,2.1,2.1333,2.1667,2.2,2.2333],"values":[0.04894,0.96761,0.22112,-0.11153,0.04892,0.96761,0.22109,-0.11161,0.04856,0.96762,0.22103,-0.11177,0.04829,0.96763,0.22097,-0.1119,0.0484,0.96763,0.22096,-0.11195,0.0486,0.96761,0.22096,-0.11198,0.04853,0.96761,0.22093,-0.11207,0.04846,0.96761,0.2209,-0.11216,0.0484,0.96761,0.22087,-0.11225,0.04837,0.96761,0.22084,-0.11233,0.04835,0.96761,0.22082,-0.11241,0.04852,0.9676,0.22081,-0.11245,0.0486,0.96759,0.2208,-0.11251,0.04869,0.96758,0.22078,-0.11256,0.04895,0.96757,0.22079,-0.11258,0.04939,0.96754,0.22082,-0.11255,0.04973,0.96753,0.2208,-0.11255,0.05,0.96752,0.22077,-0.11257,0.05027,0.96751,0.22074,-0.11259,0.05036,0.96751,0.22069,-0.11265,0.05044,0.96751,0.22064,-0.11271,0.05069,0.9675,0.22061,-0.11273,0.05097,0.96749,0.22058,-0.11275,0.05117,0.96752,0.22038,-0.11281,0.05115,0.96756,0.22015,-0.11292,0.05109,0.96755,0.22017,-0.113,0.05078,0.96755,0.22016,-0.11313,0.05028,0.96756,0.22013,-0.11331,0.04963,0.96758,0.22009,-0.11353,0.04877,0.96761,0.22002,-0.11379,0.04766,0.96765,0.21992,-0.11411,0.04632,0.9677,0.21979,-0.11448,0.04456,0.96777,0.21961,-0.11495,0.04234,0.96785,0.21937,-0.11552,0.04006,0.96793,0.21913,-0.11611,0.03825,0.96799,0.21894,-0.11658,0.03688,0.96803,0.21881,-0.11696,0.0358,0.96806,0.2187,-0.11727,0.03522,0.96806,0.21866,-0.11747,0.0354,0.96804,0.21871,-0.11751,0.03614,0.968,0.21883,-0.11742,0.03708,0.96794,0.21898,-0.1173,0.03786,0.9679,0.2191,-0.1172,0.03817,0.96787,0.21917,-0.11721,0.0383,0.96785,0.21922,-0.11727,0.03872,0.96781,0.2193,-0.11725,0.03936,0.96777,0.2194,-0.11719,0.04015,0.96772,0.21953,-0.11709,0.04129,0.96765,0.21972,-0.11691,0.04267,0.96757,0.21993,-0.11668,0.04379,0.9675,0.22012,-0.1165,0.04451,0.96745,0.22025,-0.11642,0.04517,0.9674,0.22038,-0.11635,0.04578,0.96735,0.2205,-0.11629,0.04631,0.9673,0.22062,-0.11624,0.04669,0.96726,0.22071,-0.11624,0.04705,0.96722,0.22081,-0.11623,0.04741,0.96719,0.2209,-0.11623,0.04759,0.96716,0.22093,-0.11627,0.04763,0.96715,0.22094,-0.11635,0.04768,0.96714,0.22096,-0.11642,0.04782,0.96712,0.22098,-0.11648,0.04802,0.96709,0.22101,-0.11652,0.04773,0.9671,0.22099,-0.11667,0.04715,0.96711,0.22093,-0.11688,0.04716,0.9671,0.22093,-0.11697,0.04716,0.96709,0.22094,-0.11705,0.04698,0.96708,0.22093,-0.11718],"type":"quaternion"},{"name":"Bip001_L_Calf.quaternion","times":[0.0,0.0333,0.0667,0.1,0.1333,0.1667,0.2,0.2333,0.2667,0.3,0.3333,0.3667,0.4,0.4333,0.4667,0.5,0.5333,0.5667,0.6,0.6333,0.6667,0.7,0.7333,0.7667,0.8,0.8333,0.8667,0.9,0.9333,0.9667,1.0,1.0333,1.0667,1.1,1.1333,1.1667,1.2,1.2333,1.2667,1.3,1.3333,1.3667,1.4,1.4333,1.4667,1.5,1.5333,1.5667,1.6,1.6333,1.6667,1.7,1.7333,1.7667,1.8,1.8333,1.8667,1.9,1.9333,1.9667,2.0,2.0333,2.0667,2.1,2.1333,2.1667,2.2,2.2333],"values":[0.03629,-0.01709,-0.10845,0.99329,0.03626,-0.01709,-0.10832,0.99331,0.03623,-0.01705,-0.1082,0.99332,0.03621,-0.01695,-0.10807,0.99334,0.0362,-0.01688,-0.10801,0.99335,0.03619,-0.01686,-0.10795,0.99335,0.03617,-0.01685,-0.10789,0.99336,0.03615,-0.01683,-0.10783,0.99337,0.03614,-0.01683,-0.10771,0.99338,0.03609,-0.01685,-0.10746,0.99341,0.03605,-0.01686,-0.10742,0.99342,0.03598,-0.01679,-0.10737,0.99343,0.03592,-0.01668,-0.10772,0.99339,0.03587,-0.01655,-0.10816,0.99335,0.03586,-0.01645,-0.10864,0.9933,0.03597,-0.01639,-0.10907,0.99325,0.03612,-0.01634,-0.10945,0.9932,0.0362,-0.01624,-0.10987,0.99315,0.03619,-0.01615,-0.11014,0.99313,0.0361,-0.01616,-0.11036,0.9931,0.03609,-0.01622,-0.11072,0.99306,0.03609,-0.0162,-0.11129,0.993,0.03609,-0.01608,-0.1119,0.99293,0.03622,-0.01601,-0.1123,0.99289,0.03635,-0.01603,-0.11241,0.99287,0.03638,-0.01615,-0.11253,0.99285,0.03642,-0.01626,-0.11238,0.99286,0.03655,-0.01631,-0.11189,0.99291,0.03677,-0.01639,-0.11106,0.993,0.0369,-0.01653,-0.11025,0.99308,0.03689,-0.01672,-0.10938,0.99317,0.03687,-0.01698,-0.10818,0.9933,0.03685,-0.0173,-0.10654,0.99347,0.03684,-0.01769,-0.10449,0.99369,0.03682,-0.01811,-0.10204,0.99393,0.03697,-0.01844,-0.0994,0.99419,0.03724,-0.0186,-0.09714,0.9944,0.03754,-0.01863,-0.0957,0.99453,0.03777,-0.01853,-0.09517,0.99457,0.03799,-0.01832,-0.09532,0.99455,0.03825,-0.01808,-0.09598,0.99448,0.03848,-0.01789,-0.09706,0.99437,0.03858,-0.01775,-0.0982,0.99426,0.03856,-0.01761,-0.09886,0.9942,0.03854,-0.01752,-0.09901,0.99419,0.03852,-0.01747,-0.09928,0.99416,0.0385,-0.01738,-0.10005,0.99409,0.03837,-0.01727,-0.1011,0.99399,0.03824,-0.01718,-0.10235,0.99386,0.03809,-0.01711,-0.10366,0.99374,0.03799,-0.01708,-0.10464,0.99364,0.03799,-0.01706,-0.10521,0.99358,0.038,-0.01704,-0.10573,0.99352,0.038,-0.01705,-0.10625,0.99347,0.038,-0.0171,-0.10661,0.99343,0.03801,-0.01715,-0.10682,0.9934,0.03802,-0.01716,-0.10675,0.99341,0.03803,-0.01717,-0.10669,0.99342,0.03814,-0.01719,-0.10662,0.99342,0.03826,-0.0172,-0.10656,0.99342,0.03839,-0.01717,-0.10653,0.99342,0.03853,-0.01713,-0.1065,0.99342,0.03857,-0.01713,-0.10676,0.99339,0.03862,-0.01716,-0.10682,0.99338,0.03866,-0.01718,-0.10688,0.99337,0.03871,-0.01714,-0.10694,0.99336,0.03882,-0.01707,-0.10729,0.99332,0.03892,-0.01701,-0.10771,0.99327],"type":"quaternion"},{"name":"Bip001_L_Foot.quaternion","times":[0.0,0.0333,0.0667,0.1,0.1333,0.1667,0.2,0.2333,0.2667,0.3,0.3333,0.3667,0.4,0.4333,0.4667,0.5,0.5333,0.5667,0.6,0.6333,0.6667,0.7,0.7333,0.7667,0.8,0.8333,0.8667,0.9,0.9333,0.9667,1.0,1.0333,1.0667,1.1,1.1333,1.1667,1.2,1.2333,1.2667,1.3,1.3333,1.3667,1.4,1.4333,1.4667,1.5,1.5333,1.5667,1.6,1.6333,1.6667,1.7,1.7333,1.7667,1.8,1.8333,1.8667,1.9,1.9333,1.9667,2.0,2.0333,2.0667,2.1,2.1333,2.1667,2.2,2.2333],"values":[-0.02858,-0.07131,0.04302,0.99612,-0.02858,-0.07128,0.04304,0.99612,-0.0285,-0.07125,0.04305,0.99612,-0.0284,-0.07122,0.04306,0.99613,-0.02824,-0.07119,0.04306,0.99613,-0.02805,-0.07115,0.04307,0.99614,-0.02798,-0.07112,0.04308,0.99614,-0.02791,-0.07107,0.04309,0.99615,-0.0278,-0.07102,0.04309,0.99616,-0.02767,-0.07097,0.0432,0.99616,-0.02767,-0.07101,0.04334,0.99615,-0.02774,-0.07106,0.04349,0.99614,-0.02781,-0.07111,0.04357,0.99613,-0.02782,-0.07115,0.04364,0.99612,-0.02782,-0.07121,0.04394,0.99611,-0.02796,-0.07127,0.04429,0.99608,-0.02813,-0.07133,0.04457,0.99606,-0.02832,-0.07139,0.04487,0.99604,-0.0285,-0.07151,0.04518,0.99601,-0.02861,-0.07162,0.04538,0.99599,-0.02871,-0.07162,0.04546,0.99598,-0.0288,-0.07161,0.04554,0.99598,-0.02885,-0.0716,0.04557,0.99597,-0.02877,-0.07145,0.04559,0.99599,-0.02855,-0.07125,0.04559,0.99601,-0.02826,-0.07098,0.04559,0.99603,-0.02791,-0.07074,0.04535,0.99607,-0.02754,-0.07066,0.04486,0.99611,-0.02719,-0.07057,0.04432,0.99615,-0.02677,-0.0705,0.0439,0.99619,-0.02628,-0.07056,0.04347,0.99621,-0.0256,-0.07076,0.04298,0.99624,-0.02457,-0.07097,0.04246,0.99627,-0.02316,-0.07129,0.04169,0.99631,-0.0216,-0.07194,0.04072,0.99634,-0.02008,-0.07289,0.03984,0.99634,-0.01882,-0.07373,0.0391,0.99633,-0.01796,-0.0742,0.03852,0.99634,-0.01756,-0.07432,0.03827,0.99635,-0.01781,-0.07405,0.03834,0.99636,-0.01868,-0.07329,0.03879,0.99638,-0.01975,-0.07237,0.03951,0.9964,-0.02061,-0.07165,0.04019,0.99641,-0.02108,-0.07123,0.04079,0.9964,-0.02126,-0.07093,0.04118,0.9964,-0.02138,-0.07068,0.04136,0.99641,-0.02161,-0.07044,0.04157,0.99641,-0.02202,-0.07021,0.04194,0.99641,-0.02254,-0.0701,0.04241,0.99638,-0.02301,-0.07006,0.04285,0.99636,-0.02344,-0.07002,0.0433,0.99633,-0.02389,-0.06998,0.04368,0.99631,-0.02423,-0.06997,0.04388,0.99629,-0.02444,-0.06996,0.04398,0.99628,-0.02464,-0.06994,0.04401,0.99628,-0.02484,-0.06992,0.04405,0.99627,-0.02502,-0.0699,0.04408,0.99627,-0.02516,-0.06989,0.04411,0.99626,-0.0252,-0.06989,0.04416,0.99626,-0.02512,-0.06989,0.0442,0.99626,-0.02508,-0.06989,0.0442,0.99626,-0.02515,-0.0699,0.0442,0.99626,-0.02535,-0.07008,0.04421,0.99624,-0.02564,-0.07006,0.04422,0.99623,-0.02584,-0.07004,0.04423,0.99623,-0.02598,-0.07002,0.04437,0.99622,-0.02617,-0.07001,0.0445,0.99621,-0.02647,-0.07,0.04465,0.9962],"type":"quaternion"},{"name":"Bip001_L_Toe0.quaternion","times":[0.0,0.0333,0.0667,0.1,0.1333,0.1667,0.2,0.2333,0.2667,0.3,0.3333,0.3667,0.4,0.4333,0.4667,0.5,0.5333,0.5667,0.6,0.6333,0.6667,0.7,0.7333,0.7667,0.8,0.8333,0.8667,0.9,0.9333,0.9667,1.0,1.0333,1.0667,1.1,1.1333,1.1667,1.2,1.2333,1.2667,1.3,1.3333,1.3667,1.4,1.4333,1.4667,1.5,1.5333,1.5667,1.6,1.6333,1.6667,1.7,1.7333,1.7667,1.8,1.8333,1.8667,1.9,1.9333,1.9667,2.0,2.0333,2.0667,2.1,2.1333,2.1667,2.2,2.2333],"values":[0.03395,0.03956,0.71374,0.69847,0.03394,0.03956,0.71378,0.69843,0.03411,0.03957,0.7138,0.6984,0.03423,0.03962,0.71383,0.69836,0.03424,0.0396,0.71386,0.69833,0.03424,0.0396,0.71389,0.6983,0.03423,0.03961,0.71392,0.69826,0.03423,0.03961,0.71396,0.69823,0.03421,0.03962,0.71399,0.6982,0.03417,0.03966,0.71402,0.69816,0.03412,0.03971,0.71406,0.69813,0.03424,0.03975,0.71408,0.69809,0.03431,0.03967,0.71411,0.69806,0.03434,0.03964,0.71414,0.69803,0.03434,0.03964,0.71418,0.698,0.03443,0.0397,0.71421,0.69796,0.03451,0.03975,0.71423,0.69793,0.03459,0.03979,0.71426,0.69789,0.0347,0.03983,0.71429,0.69785,0.03469,0.03978,0.71432,0.69782,0.03468,0.03973,0.71435,0.69779,0.03467,0.03969,0.71439,0.69776,0.03464,0.03964,0.71442,0.69773,0.03461,0.03958,0.71446,0.6977,0.03451,0.03949,0.71449,0.69767,0.0343,0.03945,0.71454,0.69764,0.03415,0.03953,0.71458,0.6976,0.03404,0.03957,0.71461,0.69757,0.03389,0.03951,0.71465,0.69754,0.03365,0.03939,0.7147,0.69751,0.03344,0.03939,0.71474,0.69748,0.03322,0.03947,0.71478,0.69744,0.033,0.03952,0.71483,0.6974,0.03276,0.03957,0.71487,0.69737,0.03253,0.03966,0.71491,0.69733,0.03237,0.03969,0.71495,0.69729,0.03225,0.03965,0.71484,0.69742,0.0321,0.03961,0.71472,0.69755,0.03195,0.03958,0.71461,0.69767,0.03191,0.03952,0.71449,0.6978,0.03192,0.03941,0.71437,0.69793,0.03187,0.03925,0.71425,0.69806,0.03186,0.03917,0.71413,0.69819,0.03182,0.03912,0.71401,0.69832,0.03185,0.03913,0.71389,0.69844,0.03191,0.03909,0.71377,0.69856,0.03197,0.03906,0.71347,0.69887,0.03205,0.03901,0.71317,0.69917,0.0323,0.03897,0.71287,0.69947,0.03263,0.03893,0.71256,0.69977,0.03288,0.03892,0.71249,0.69983,0.03307,0.03896,0.71242,0.69989,0.03321,0.039,0.71235,0.69995,0.03337,0.03905,0.71228,0.70001,0.03356,0.03905,0.71221,0.70007,0.03377,0.03901,0.71214,0.70014,0.03387,0.03892,0.71208,0.7002,0.03395,0.03885,0.71201,0.70027,0.03402,0.0388,0.71195,0.70033,0.03409,0.03874,0.71188,0.7004,0.03413,0.03871,0.71182,0.70046,0.03415,0.0387,0.71176,0.70053,0.0342,0.03866,0.7117,0.70059,0.03429,0.03859,0.71163,0.70065,0.03433,0.03856,0.71157,0.70072,0.03434,0.03856,0.71151,0.70078,0.03437,0.03854,0.71144,0.70084,0.03439,0.03854,0.71138,0.7009],"type":"quaternion"},{"name":"Bip001_L_Toe0Nub.quaternion","times":[0,2.2333],"values":[-0.0,-0.0,-0.0,0.70711,-0.0,-0.0,-0.0,0.70711],"type":"quaternion"},{"name":"Bip001_R_Thigh.quaternion","times":[0.0,0.0333,0.0667,0.1,0.1333,0.1667,0.2,0.2333,0.2667,0.3,0.3333,0.3667,0.4,0.4333,0.4667,0.5,0.5333,0.5667,0.6,0.6333,0.6667,0.7,0.7333,0.7667,0.8,0.8333,0.8667,0.9,0.9333,0.9667,1.0,1.0333,1.0667,1.1,1.1333,1.1667,1.2,1.2333,1.2667,1.3,1.3333,1.3667,1.4,1.4333,1.4667,1.5,1.5333,1.5667,1.6,1.6333,1.6667,1.7,1.7333,1.7667,1.8,1.8333,1.8667,1.9,1.9333,1.9667,2.0,2.0333,2.0667,2.1,2.1333,2.1667,2.2,2.2333],"values":[0.07022,0.9902,-0.11125,0.04697,0.07022,0.99019,-0.11134,0.04695,0.07005,0.99019,-0.11142,0.04695,0.06979,0.9902,-0.1115,0.04696,0.06981,0.9902,-0.11147,0.04695,0.06982,0.9902,-0.11143,0.04694,0.06984,0.99021,-0.1114,0.04693,0.06985,0.99021,-0.11136,0.04692,0.06987,0.99021,-0.11133,0.04692,0.07003,0.99021,-0.1113,0.04689,0.0703,0.99019,-0.11128,0.04685,0.0705,0.99018,-0.11123,0.04682,0.07067,0.99018,-0.11118,0.0468,0.07091,0.99017,-0.11113,0.04677,0.07128,0.99015,-0.11109,0.04672,0.07183,0.99012,-0.11105,0.04666,0.0723,0.9901,-0.11093,0.04661,0.07269,0.99009,-0.1108,0.04657,0.07322,0.99006,-0.1107,0.04651,0.07362,0.99006,-0.11047,0.04648,0.07381,0.99004,-0.11051,0.04644,0.074,0.99002,-0.11056,0.04641,0.07421,0.99,-0.11061,0.04637,0.07419,0.99,-0.11064,0.04636,0.07415,0.98998,-0.11091,0.04633,0.07409,0.98993,-0.11137,0.04628,0.07365,0.9899,-0.11194,0.04626,0.07302,0.98988,-0.11253,0.04627,0.07247,0.98985,-0.11313,0.04626,0.07184,0.98982,-0.1138,0.04626,0.07103,0.98979,-0.11462,0.04627,0.07012,0.98975,-0.11552,0.04628,0.06905,0.98973,-0.11626,0.04632,0.06779,0.98975,-0.11686,0.0464,0.06645,0.98975,-0.11757,0.04648,0.06517,0.98973,-0.11845,0.04654,0.06403,0.9897,-0.11925,0.0466,0.06298,0.98969,-0.11985,0.04666,0.06233,0.98969,-0.12023,0.04669,0.06237,0.98965,-0.12051,0.04665,0.06287,0.98962,-0.12057,0.04658,0.06365,0.9896,-0.12029,0.0465,0.0644,0.9896,-0.11991,0.04644,0.06488,0.98962,-0.11954,0.0464,0.06527,0.98964,-0.11914,0.04638,0.06573,0.98967,-0.1187,0.04635,0.06632,0.9897,-0.11807,0.04633,0.06714,0.98975,-0.11726,0.04629,0.06846,0.98976,-0.1164,0.04621,0.07005,0.98975,-0.11559,0.04609,0.07125,0.98974,-0.115,0.046,0.07204,0.98972,-0.11467,0.04593,0.07271,0.98969,-0.11459,0.04585,0.07337,0.98965,-0.1145,0.04578,0.07395,0.98961,-0.11448,0.0457,0.0743,0.98959,-0.11446,0.04566,0.07466,0.98957,-0.11443,0.04561,0.07493,0.98956,-0.1144,0.04557,0.07495,0.98956,-0.11436,0.04556,0.07497,0.98956,-0.11432,0.04555,0.075,0.98958,-0.11415,0.04556,0.07503,0.9896,-0.11399,0.04556,0.07505,0.98961,-0.11389,0.04556,0.07479,0.98964,-0.11378,0.04558,0.07428,0.9897,-0.1135,0.04566,0.07423,0.98973,-0.11333,0.04567,0.07417,0.98975,-0.11316,0.04568,0.07381,0.9898,-0.11295,0.04573],"type":"quaternion"},{"name":"Bip001_R_Calf.quaternion","times":[0.0,0.0333,0.0667,0.1,0.1333,0.1667,0.2,0.2333,0.2667,0.3,0.3333,0.3667,0.4,0.4333,0.4667,0.5,0.5333,0.5667,0.6,0.6333,0.6667,0.7,0.7333,0.7667,0.8,0.8333,0.8667,0.9,0.9333,0.9667,1.0,1.0333,1.0667,1.1,1.1333,1.1667,1.2,1.2333,1.2667,1.3,1.3333,1.3667,1.4,1.4333,1.4667,1.5,1.5333,1.5667,1.6,1.6333,1.6667,1.7,1.7333,1.7667,1.8,1.8333,1.8667,1.9,1.9333,1.9667,2.0,2.0333,2.0667,2.1,2.1333,2.1667,2.2,2.2333],"values":[-0.03359,0.02877,-0.10093,0.99391,-0.03358,0.0288,-0.10093,0.99391,-0.03357,0.02885,-0.10122,0.99388,-0.03356,0.02888,-0.10122,0.99388,-0.03355,0.02891,-0.10121,0.99388,-0.03354,0.02895,-0.10121,0.99388,-0.03346,0.02894,-0.10121,0.99388,-0.03346,0.02893,-0.1012,0.99388,-0.03344,0.02894,-0.10143,0.99386,-0.03343,0.02895,-0.1019,0.99381,-0.03341,0.02895,-0.10227,0.99377,-0.0334,0.02895,-0.10245,0.99376,-0.03339,0.02896,-0.10273,0.99373,-0.03337,0.02897,-0.10325,0.99367,-0.03336,0.02898,-0.10363,0.99363,-0.03335,0.02893,-0.1039,0.99361,-0.03334,0.0289,-0.10438,0.99356,-0.03321,0.02885,-0.10499,0.9935,-0.03312,0.02884,-0.10563,0.99344,-0.033,0.02891,-0.10624,0.99337,-0.03291,0.02893,-0.10659,0.99334,-0.03297,0.02896,-0.10668,0.99332,-0.03304,0.02899,-0.10676,0.99331,-0.03306,0.029,-0.10702,0.99328,-0.03314,0.02891,-0.10707,0.99328,-0.0333,0.0288,-0.10712,0.99327,-0.03352,0.0287,-0.10683,0.9933,-0.03374,0.02861,-0.10644,0.99334,-0.03388,0.02848,-0.106,0.99338,-0.03398,0.02838,-0.10564,0.99342,-0.0342,0.0283,-0.10532,0.99345,-0.03458,0.02816,-0.10511,0.99346,-0.03491,0.02798,-0.10514,0.99345,-0.03513,0.02782,-0.10543,0.99342,-0.03535,0.02766,-0.1055,0.99341,-0.03558,0.02751,-0.10492,0.99346,-0.03573,0.0274,-0.10421,0.99354,-0.03587,0.02737,-0.10368,0.99359,-0.03604,0.02743,-0.10332,0.99362,-0.03615,0.02754,-0.10332,0.99361,-0.03619,0.02769,-0.10332,0.9936,-0.03621,0.02787,-0.10382,0.99355,-0.03616,0.02802,-0.1042,0.9935,-0.03613,0.02813,-0.10425,0.9935,-0.03611,0.02819,-0.10429,0.99349,-0.03607,0.02828,-0.1047,0.99345,-0.03602,0.02843,-0.10542,0.99337,-0.0359,0.02864,-0.10624,0.99328,-0.03566,0.02893,-0.10729,0.99317,-0.03537,0.02923,-0.10845,0.99304,-0.03529,0.02943,-0.10926,0.99295,-0.03539,0.02952,-0.1097,0.9929,-0.03551,0.02957,-0.11017,0.99284,-0.03555,0.02961,-0.11068,0.99278,-0.0356,0.02957,-0.11098,0.99274,-0.03558,0.02947,-0.11099,0.99275,-0.03556,0.02939,-0.11101,0.99275,-0.03554,0.02931,-0.11102,0.99275,-0.03558,0.02924,-0.11068,0.99279,-0.03563,0.02917,-0.11033,0.99283,-0.03566,0.02913,-0.11021,0.99284,-0.03564,0.02907,-0.11008,0.99286,-0.03556,0.029,-0.11006,0.99286,-0.03549,0.02891,-0.11005,0.99287,-0.03548,0.0289,-0.11003,0.99287,-0.03548,0.02889,-0.11001,0.99288,-0.03547,0.02888,-0.11,0.99288,-0.03555,0.02887,-0.10999,0.99288],"type":"quaternion"},{"name":"Bip001_R_Foot.quaternion","times":[0.0,0.0333,0.0667,0.1,0.1333,0.1667,0.2,0.2333,0.2667,0.3,0.3333,0.3667,0.4,0.4333,0.4667,0.5,0.5333,0.5667,0.6,0.6333,0.6667,0.7,0.7333,0.7667,0.8,0.8333,0.8667,0.9,0.9333,0.9667,1.0,1.0333,1.0667,1.1,1.1333,1.1667,1.2,1.2333,1.2667,1.3,1.3333,1.3667,1.4,1.4333,1.4667,1.5,1.5333,1.5667,1.6,1.6333,1.6667,1.7,1.7333,1.7667,1.8,1.8333,1.8667,1.9,1.9333,1.9667,2.0,2.0333,2.0667,2.1,2.1333,2.1667,2.2,2.2333],"values":[0.05142,0.04723,-0.00696,0.99754,0.05139,0.04721,-0.00696,0.99754,0.05137,0.0472,-0.00706,0.99754,0.05135,0.04718,-0.00715,0.99754,0.05134,0.04716,-0.00727,0.99754,0.05132,0.04714,-0.00737,0.99754,0.05128,0.04713,-0.0074,0.99754,0.05125,0.04712,-0.00736,0.99755,0.05121,0.04711,-0.0073,0.99755,0.05115,0.04706,-0.00723,0.99756,0.05109,0.04701,-0.00725,0.99756,0.05104,0.04696,-0.00738,0.99756,0.05095,0.04688,-0.0074,0.99757,0.05086,0.04674,-0.00724,0.99759,0.05073,0.04661,-0.00703,0.9976,0.05058,0.04658,-0.0069,0.99761,0.05036,0.04654,-0.00687,0.99762,0.05012,0.0465,-0.00683,0.99764,0.0499,0.04641,-0.00669,0.99765,0.04968,0.04621,-0.0066,0.99767,0.04955,0.04599,-0.00659,0.99769,0.04959,0.04598,-0.00663,0.99769,0.04963,0.04597,-0.00678,0.99769,0.04967,0.04612,-0.00697,0.99768,0.04987,0.0463,-0.0071,0.99766,0.05009,0.0465,-0.00715,0.99764,0.05033,0.04674,-0.00713,0.99761,0.05062,0.04699,-0.0071,0.99759,0.05097,0.04731,-0.00716,0.99755,0.05126,0.04768,-0.00736,0.99752,0.05155,0.04805,-0.00752,0.99749,0.052,0.04846,-0.00757,0.99744,0.05267,0.04883,-0.00763,0.99739,0.05346,0.04916,-0.00771,0.99733,0.0543,0.04941,-0.00777,0.99727,0.05508,0.04958,-0.00781,0.99722,0.05566,0.0497,-0.00783,0.99718,0.05597,0.04973,-0.00784,0.99716,0.05608,0.04977,-0.00772,0.99716,0.05596,0.04982,-0.00742,0.99716,0.05559,0.04981,-0.00695,0.99719,0.0551,0.04981,-0.00639,0.99722,0.05462,0.0498,-0.00591,0.99725,0.05418,0.04977,-0.00557,0.99727,0.05382,0.04974,-0.00526,0.9973,0.0536,0.0497,-0.00498,0.99731,0.05342,0.04957,-0.00473,0.99733,0.05308,0.04932,-0.00447,0.99736,0.05268,0.04906,-0.00423,0.9974,0.05233,0.04876,-0.00396,0.99743,0.05202,0.04841,-0.00361,0.99747,0.05182,0.0482,-0.00326,0.99749,0.05174,0.04809,-0.00297,0.9975,0.05166,0.04803,-0.00275,0.99751,0.05169,0.04797,-0.00264,0.99751,0.05171,0.04788,-0.00262,0.99751,0.05175,0.04777,-0.00264,0.99751,0.05178,0.04767,-0.00269,0.99752,0.05184,0.04756,-0.00276,0.99752,0.0519,0.04738,-0.00286,0.99752,0.05196,0.04723,-0.00288,0.99753,0.05199,0.04719,-0.00282,0.99753,0.05203,0.04715,-0.0028,0.99753,0.05206,0.0471,-0.00278,0.99753,0.05204,0.04702,-0.00279,0.99753,0.05201,0.04694,-0.0028,0.99754,0.05187,0.04683,-0.00281,0.99755,0.05186,0.04672,-0.00289,0.99756],"type":"quaternion"},{"name":"Bip001_R_Toe0.quaternion","times":[0.0,0.0333,0.0667,0.1,0.1333,0.1667,0.2,0.2333,0.2667,0.3,0.3333,0.3667,0.4,0.4333,0.4667,0.5,0.5333,0.5667,0.6,0.6333,0.6667,0.7,0.7333,0.7667,0.8,0.8333,0.8667,0.9,0.9333,0.9667,1.0,1.0333,1.0667,1.1,1.1333,1.1667,1.2,1.2333,1.2667,1.3,1.3333,1.3667,1.4,1.4333,1.4667,1.5,1.5333,1.5667,1.6,1.6333,1.6667,1.7,1.7333,1.7667,1.8,1.8333,1.8667,1.9,1.9333,1.9667,2.0,2.0333,2.0667,2.1,2.1333,2.1667,2.2,2.2333],"values":[-0.02159,-0.01997,0.71323,0.70031,-0.02159,-0.01997,0.71323,0.70031,-0.02172,-0.01995,0.71323,0.70031,-0.02186,-0.01999,0.71322,0.70031,-0.02195,-0.02006,0.71322,0.70031,-0.02194,-0.02009,0.71322,0.70031,-0.02183,-0.02008,0.71322,0.70031,-0.0217,-0.02004,0.71323,0.70031,-0.02159,-0.02005,0.71323,0.70031,-0.02144,-0.02006,0.71324,0.70031,-0.02128,-0.01996,0.71324,0.70031,-0.02116,-0.01981,0.71325,0.70031,-0.02111,-0.01973,0.71325,0.70032,-0.02098,-0.01965,0.71325,0.70032,-0.02074,-0.0195,0.71326,0.70032,-0.02054,-0.01931,0.71327,0.70033,-0.02047,-0.01915,0.71327,0.70033,-0.02049,-0.01909,0.71327,0.70033,-0.02043,-0.01911,0.71327,0.70033,-0.02027,-0.01906,0.71328,0.70033,-0.02009,-0.01888,0.71328,0.70033,-0.02002,-0.01874,0.71328,0.70034,-0.02004,-0.01875,0.71328,0.70034,-0.02002,-0.01878,0.71329,0.70034,-0.02015,-0.01882,0.71328,0.70033,-0.02051,-0.01887,0.71327,0.70033,-0.02094,-0.01895,0.71326,0.70033,-0.02128,-0.01903,0.71325,0.70033,-0.02147,-0.01912,0.71324,0.70033,-0.02165,-0.01926,0.71324,0.70032,-0.02193,-0.01942,0.71323,0.70032,-0.02231,-0.01962,0.71322,0.70031,-0.02264,-0.01978,0.71321,0.70031,-0.02296,-0.0199,0.7132,0.7003,-0.02326,-0.02002,0.71319,0.7003,-0.02343,-0.02012,0.71318,0.7003,-0.02342,-0.02015,0.71319,0.70029,-0.02341,-0.02017,0.71319,0.70029,-0.02341,-0.02019,0.71319,0.70029,-0.0234,-0.02022,0.71319,0.70029,-0.0234,-0.02024,0.71319,0.70029,-0.02336,-0.02024,0.71319,0.70029,-0.02325,-0.02018,0.71319,0.70029,-0.02307,-0.01996,0.7132,0.7003,-0.02293,-0.01974,0.71321,0.7003,-0.02282,-0.01954,0.71321,0.70031,-0.02258,-0.01923,0.71322,0.70031,-0.02225,-0.01876,0.71323,0.70033,-0.02193,-0.01821,0.71324,0.70034,-0.02158,-0.01766,0.71325,0.70035,-0.02121,-0.01718,0.71326,0.70036,-0.02102,-0.01685,0.71327,0.70037,-0.02094,-0.01666,0.71327,0.70038,-0.02084,-0.01656,0.71328,0.70038,-0.02072,-0.01647,0.71328,0.70038,-0.02068,-0.01648,0.71328,0.70038,-0.02063,-0.0165,0.71328,0.70038,-0.02059,-0.01652,0.71329,0.70038,-0.0205,-0.01656,0.71329,0.70037,-0.02036,-0.01661,0.71329,0.70037,-0.02028,-0.01666,0.7133,0.70037,-0.02023,-0.01668,0.7133,0.70037,-0.02017,-0.01672,0.7133,0.70037,-0.02009,-0.01676,0.7133,0.70037,-0.01998,-0.01683,0.71331,0.70037,-0.01986,-0.0169,0.71331,0.70036,-0.0197,-0.01694,0.71332,0.70036,-0.01953,-0.01697,0.71332,0.70036],"type":"quaternion"},{"name":"Bip001_R_Toe0Nub.quaternion","times":[0,2.2333],"values":[-0.0,0.0,0.0,1.0,-0.0,0.0,0.0,1.0],"type":"quaternion"},{"name":"Bip001_Pelvis.position","times":[0.0,0.0333,0.0667,0.1,0.1333,0.1667,0.2,0.2333,0.2667,0.3,0.3333,0.3667,0.4,0.4333,0.4667,0.5,0.5333,0.5667,0.6,0.6333,0.6667,0.7,0.7333,0.7667,0.8,0.8333,0.8667,0.9,0.9333,0.9667,1.0,1.0333,1.0667,1.1,1.1333,1.1667,1.2,1.2333,1.2667,1.3,1.3333,1.3667,1.4,1.4333,1.4667,1.5,1.5333,1.5667,1.6,1.6333,1.6667,1.7,1.7333,1.7667,1.8,1.8333,1.8667,1.9,1.9333,1.9667,2.0,2.0333,2.0667,2.1,2.1333,2.1667,2.2,2.2333],"values":[-0.0,-0.0,0.0,-0.0,0.0,-0.0,-0.00381,-0.0,-0.0,-0.00511,-0.0,-0.0,-0.00586,-0.0,-0.0,-0.00697,-0.0,-0.0,-0.00856,-0.0,-0.0,-0.01003,-0.0,-0.0,-0.01182,-0.0,-0.0,-0.01262,-0.0,-0.0,-0.01222,-0.0,-0.0,-0.01219,-0.0,-0.0,-0.01207,-0.0,-0.0,-0.013,-0.0,-0.0,-0.01283,-0.0,-0.0,-0.01353,-0.0,-0.0,-0.0133,-0.0,-0.0,-0.01239,-0.0,-0.0,-0.01147,0.0,-0.0,-0.01096,0.0,-0.0,-0.01046,0.0,-0.0,-0.0109,0.0,-0.0,-0.0111,0.0,-0.0,-0.01272,0.0,-0.0,-0.01434,0.0,-0.0,-0.01608,-0.0,-0.0,-0.01683,-0.0,-0.0,-0.01799,-0.0,-0.0,-0.0187,-0.0,-0.0,-0.01998,-0.0,-0.0,-0.02071,-0.0,-0.0,-0.02291,-0.0,-0.0,-0.02406,-0.0,-0.0,-0.02543,-0.0,-0.0,-0.02683,-0.0,-0.0,-0.02806,-0.0,-0.0,-0.02849,-0.0,-0.0,-0.02907,-0.0,-0.0,-0.02915,-0.0,-0.0,-0.02961,-0.0,-0.0,-0.02951,-0.0,-0.0,-0.02878,-0.0,-0.0,-0.02824,-0.0,-0.0,-0.02835,-0.0,-0.0,-0.02786,0.0,-0.0,-0.02767,0.0,-0.0,-0.02667,0.0,-0.0,-0.02542,0.0,-0.0,-0.02401,0.0,-0.0,-0.02212,0.0,-0.0,-0.02217,0.0,-0.0,-0.02239,0.0,-0.0,-0.02323,0.0,-0.0,-0.02395,0.0,-0.0,-0.02365,0.0,-0.0,-0.02219,0.0,-0.0,-0.02057,0.0,-0.0,-0.02025,0.0,-0.0,-0.02161,0.0,-0.0,-0.02234,0.0,-0.0,-0.02236,0.0,-0.0,-0.02092,0.0,-0.0,-0.01899,0.0,-0.0,-0.01717,0.0,-0.0,-0.01733,0.0,-0.0,-0.01794,0.0,-0.0,-0.01842,0.0,-0.0,-0.01807,0.0,-0.0],"type":"vector"}],"blendMode":2500};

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

// original entry points
const spkmodSnowPlane = spkmodWinter.snow;
const spkmodOrbs = spkmodWinter.orbs;
const spkmodEmoteTest = spkmodWinter.emote;
