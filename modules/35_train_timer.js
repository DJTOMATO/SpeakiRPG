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

const spkExpressTimer = (() => {
	const DEP_SEC = 16; // train leaves at :16 of every local minute (cadence 60 s)
	const BILLBOARD_POS = [70, 3.9, 17.1], MAX_DIST = 1.5;
	const OFFSET_Y = 0.55, SPR_W = 1.2, SPR_H = 0.5, TEX_W = 307, TEX_H = 128;
	let started = false, orig = null, spr = null, tex = null, mat = null, lastN = -1, bg = "rgba(10,20,40,0.55)", border = null;
	const canvas = document.createElement("canvas"); canvas.width = TEX_W; canvas.height = TEX_H;
	const g = canvas.getContext("2d");

	function sceneRoot() {
		const gs = window.gameState; if (!gs) return null;
		let sc = gs.playerContainer || gs.localAvatar?.root;
		while (sc && sc.parent) sc = sc.parent;
		return sc;
	}
	function findBillboard() {
		const sc = sceneRoot(); if (!sc) return null;
		const wp = new sc.position.constructor(); let best = MAX_DIST, found = null;
		sc.traverse(o => {
			if (!o.isSprite || !o.material?.map?.image) return;
			o.getWorldPosition(wp);
			const d = Math.hypot(wp.x - BILLBOARD_POS[0], wp.y - BILLBOARD_POS[1], wp.z - BILLBOARD_POS[2]);
			if (d < best) { best = d; found = o; }
		});
		return found;
	}
	function sampleStyle(img) { // copy the billboard's own background / border colour
		try {
			const t = document.createElement("canvas"); t.width = img.width; t.height = img.height;
			const c = t.getContext("2d"); c.drawImage(img, 0, 0);
			const top = c.getImageData(img.width >> 1, 3, 1, 1).data;
			let v = c.getImageData(Math.floor(img.width * 0.03), img.height >> 1, 1, 1).data;
			if (!v[3]) v = c.getImageData(6, img.height >> 1, 1, 1).data;
			bg = `rgba(${v[0]},${v[1]},${v[2]},${(v[3] / 255).toFixed(2)})`;
			border = top[3] > 0 && (top[0] !== v[0] || top[1] !== v[1] || top[2] !== v[2])
				? `rgba(${top[0]},${top[1]},${top[2]},${(top[3] / 255).toFixed(2)})` : null;
		} catch (e) { /* keep defaults */ }
	}
	function attach(o) {
		orig = o; sampleStyle(o.material.map.image);
		const Tex = o.material.map.constructor;
		tex = new Tex(canvas); tex.flipY = o.material.map.flipY;
		if (o.material.map.colorSpace !== undefined) tex.colorSpace = o.material.map.colorSpace;
		mat = o.material.clone(); mat.map = tex; mat.needsUpdate = true;
		spr = new o.constructor(mat); spr.renderOrder = o.renderOrder; spr.frustumCulled = false;
		spr.position.copy(o.position); spr.position.y -= OFFSET_Y; spr.scale.set(SPR_W, SPR_H, 1);
		(o.parent || sceneRoot()).add(spr); lastN = -1;
	}
	function detach() {
		if (spr?.parent) spr.parent.remove(spr);
		mat?.dispose?.(); tex?.dispose?.(); spr = mat = tex = orig = null;
	}
	function tick() {
		if (document.hidden) return;
		if (orig && !orig.parent) detach(); // billboard unloaded (zone change)
		if (!orig) { const o = findBillboard(); if (!o) return; attach(o); }
		const s = (Date.now() / 1000) % 60;
		const n = Math.floor(((DEP_SEC - s) % 60 + 60) % 60); // 0:00 at departure, then 0:59 ...
		if (n === lastN) return; lastN = n; // redraw only when the shown second changes
		g.clearRect(0, 0, TEX_W, TEX_H); g.fillStyle = bg; g.fillRect(0, 0, TEX_W, TEX_H);
		if (border) { g.strokeStyle = border; g.lineWidth = 4; g.strokeRect(0, 0, TEX_W, TEX_H); }
		g.fillStyle = "#fff"; g.font = "bold 64px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
		g.fillText(Math.floor(n / 60) + ":" + String(n % 60).padStart(2, "0"), TEX_W / 2, TEX_H / 2 + 2);
		tex.needsUpdate = true;
	}
	function start() { // idempotent; tick() waits by itself for gameState and the billboard
		if (started) return; started = true; setInterval(tick, 200);
	}
	return { start };
})();
spkExpressTimer.start();
