/*
 * SpeakiRPG Desktop / SpeakiMod+
 * Copyright (C) 2026 DJTOMATO (and contributors, where applicable)
 * Repository: https://github.com/DJTOMATO/SpeakiRPG
 *
 * Licensed under the GNU General Public License v3.0 (GPL-3.0).
 * See the LICENSE file in the repository root for full terms.
 *
 * Attribution & Distribution Notice:
 * - Retain this copyright and origin header and credit SpeakiRPG Desktop /
 *   SpeakiMod+ (DJTOMATO) in copies or derivative works.
 * - Under GPL-3.0, distributed modifications must remain licensed under
 *   GPL-3.0 with corresponding source availability.
 * - Provided "AS IS", without warranty of any kind, express or implied.
 */

const spkDepartureLight = (() => {
	const ZONE = 1, TICK_MS = 100, WARN_S = 10, GREEN = 0x8fd9a8, ORANGE = 0xffc08a, BODY = 0x333333;
	const POS = [62.901, 2, 13.762], DIAMETER = 0.3, THICKNESS = 0.05, RIM = 0.04, FACE_T = 0.004, SEG = 48;
	const STATION_S = 2883.27, CYCLE = 3600, SPEED = 12, DWELL_KEY = "spkmod-express-dwell";
	let started = false, K = null, B = null, warned = false, dwell = 58.55, stationS = STATION_S, lastTick = 0, best = null;
	const wasMoving = new WeakMap(), mod = (a, m) => ((a % m) + m) % m;

	function classes(scene) {
		let Mesh = null, BG = null, Attr = null, Basic = null;
		scene.traverse(o => {
			if (!o.isMesh || !o.geometry) return;
			if (!Mesh) {
				Mesh = o.constructor; let p = Object.getPrototypeOf(o.geometry);
				while (Object.getPrototypeOf(p) && Object.getPrototypeOf(p).setAttribute) p = Object.getPrototypeOf(p);
				BG = p.constructor; const a = o.geometry.attributes && o.geometry.attributes.position; if (a) Attr = a.constructor;
			}
			if (!Basic) for (const m of [].concat(o.material)) if (m && m.isMeshBasicMaterial) { Basic = m.constructor; break; }
		});
		return Mesh && BG && Attr && Basic ? { Mesh, BG, Attr, Basic } : null;
	}
	function disc(color, d, t) {
		const r = d / 2, h = t / 2, pos = [0, 0, h, 0, 0, -h], idx = [];
		for (let i = 0; i < SEG; i++) { const a = i / SEG * Math.PI * 2, x = Math.cos(a) * r, y = Math.sin(a) * r; pos.push(x, y, h, x, y, -h); }
		for (let i = 0; i < SEG; i++) {
			const f = 2 + 2 * i, b = f + 1, nf = 2 + 2 * ((i + 1) % SEG), nb = nf + 1;
			idx.push(0, f, nf, 1, nb, b, f, b, nb, f, nb, nf);
		}
		const g = new K.BG(); g.setAttribute("position", new K.Attr(new Float32Array(pos), 3)); g.setIndex(idx);
		const m = new K.Basic({ color, side: 2 }); m.userData = { outlineParameters: { visible: false } };
		return new K.Mesh(g, m);
	}
	function build(scene, Group) {
		if (!K && !(K = classes(scene))) return;
		const grp = new Group(), body = disc(BODY, DIAMETER, THICKNESS), face = disc(GREEN, Math.max(0.001, DIAMETER - 2 * RIM), FACE_T);
		face.position.z = THICKNESS / 2 + FACE_T / 2; body.frustumCulled = face.frustumCulled = false;
		grp.add(body); grp.add(face); grp.position.set(POS[0], POS[1], POS[2]); grp.updateMatrixWorld(true);
		B = { scene, grp, body, face, orange: false }; scene.add(grp);
	}
	function teardown() {
		const b = B; B = null; if (!b) return;
		if (b.grp.parent) b.grp.parent.remove(b.grp);
		for (const m of [b.body, b.face]) { m.geometry.dispose(); m.material.dispose(); }
	}


	const until = ph => mod(dwell - mod(ph - stationS, CYCLE) / SPEED, 60);
	function fromTrains(g, fresh) {
		const list = g.expressTrains || (g.parts && g.parts.rides && g.parts.rides.expressTrains); let res = NaN;
		if (!Array.isArray(list)) return res;
		for (let i = 0; i < list.length; i++) {
			const t = list[i], ph = t && t.phase && t.phase.renderedPhaseRadians, r = t && (t.locomotiveRoot || t.root || t.group);
			if (!r || r.visible === false || t.zoneActive === false || !Number.isFinite(ph) || !t.sfx) continue;
			const moving = t.sfx.moving !== false, was = wasMoving.get(t);
			if (!moving && Number.isFinite(t.lastWheelTrackS)) stationS = t.lastWheelTrackS;
			if (fresh && was === false && moving) {
				const d = mod(ph - stationS, CYCLE) / SPEED - TICK_MS / 2000;
				if (Math.abs(d - dwell) < 1.5) { dwell = (dwell + d) / 2; try { localStorage.setItem(DWELL_KEY, String(dwell)); } catch (e) {} }
			}
			wasMoving.set(t, moving);
			if (res !== res) res = until(ph);
		}
		return res;
	}
	const pick = r => { const m = r && r.motion; if (m && Number.isFinite(m.scheduleProgressM) && Number.isFinite(r.serverTimeMs) && r.rideId >= 10 && r.rideId <= 14 && (!best || r.serverTimeMs > best.serverTimeMs)) best = r; };
	function fromSnapshots(g) {
		const store = g.rideStateStore || (g.parts && g.parts.rides && g.parts.rides.rideStateStore);
		const rides = store && store.rides, ck = g.rideServerClock;
		if (!rides || !ck || !ck.hasOffset) return NaN;
		best = null; rides.forEach(pick); const r = best; best = null;
		return r ? until(r.motion.scheduleProgressM + SPEED * (performance.now() - ck.offsetMs - r.serverTimeMs) / 1000) : NaN;
	}

	function tick() {
		if (document.hidden) return;
		try {
			const g = window.gameState, pc = g && g.playerContainer, sc = g && g.scene, now = performance.now();
			if (!pc || !sc || g.zoneId == null || Number(g.zoneId) % 10000 !== ZONE) { teardown(); return; }
			if (B && B.scene !== sc) teardown();
			if (!B) build(sc, pc.constructor);
			else if (B.grp.parent !== sc) sc.add(B.grp);
			const fresh = now - lastTick < 1000; lastTick = now;
			let u = fromTrains(g, fresh); if (u !== u) u = fromSnapshots(g);
			if (!B) return;

			const on = Number.isFinite(u) && u > 0 && u <= (B.orange ? WARN_S + 0.5 : WARN_S);
			if (on !== B.orange) { B.orange = on; B.face.material.color.set(on ? ORANGE : GREEN); }
		} catch (e) { if (!warned) { warned = true; console.warn("[SpeakiMod+] departure light:", e); } }
	}
	function start() {
		if (started) return; started = true;
		try { const d = parseFloat(localStorage.getItem(DWELL_KEY)); if (d > 57 && d < 60) dwell = d; } catch (e) {}
		setInterval(tick, TICK_MS);
	}
	return { start };
})();
spkDepartureLight.start();
