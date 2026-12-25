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
const spkmodConcertStage = (() => {
	"use strict";

	const CONCERT_ZONE_ID = 104;
	const STAGE_X = 728;
	const STAGE_Y = 0;
	const STAGE_Z = 271.2;
	const STAGE_W = 9.0;
	const STAGE_D = 4.0;
	const STAGE_H = 1.35;

	// Deck bounds (centered at STAGE_X, STAGE_Z)
	const DECK_MIN_X = STAGE_X - STAGE_W * 0.5; // 723.5
	const DECK_MAX_X = STAGE_X + STAGE_W * 0.5; // 732.5
	const DECK_MIN_Z = STAGE_Z - STAGE_D * 0.5; // 269.2
	const DECK_MAX_Z = STAGE_Z + STAGE_D * 0.5; // 273.2

	// Climbable side stairs/ladders
	const STAIR_LEN = 1.8;
	const STAIR_MIN_Z = 269.8;
	const STAIR_MAX_Z = 272.2;

	let stageGroup = null;
	let stageScene = null;
	let animRaf = 0;
	let bandActiveUntil = 0;

	let idleBulbs = [];
	let spotCones = [];
	let eqBars = [];
	let balloons = [];
	let activeNotes = [];
	let lastNoteSpawn = 0;
	let stageNoteMatCache = new Map();

	function getGS() {
		return typeof gameState !== "undefined" ? gameState : window.gameState;
	}

	function getThree() {
		return (typeof spkmodGetThreeIfReady === "function" ? spkmodGetThreeIfReady() : null) || window.THREE;
	}

	function isInConcertZone() {
		if (window.spkmodPropsSystemEnabled === false) return false;
		const gs = getGS();
		return !!(gs && Number(gs.zoneId) === CONCERT_ZONE_ID);
	}

	function isOnConcertStage(pos) {
		if (!pos || !isInConcertZone()) return false;
		const x = Number(pos.x);
		const z = Number(pos.z);
		if (!Number.isFinite(x) || !Number.isFinite(z)) return false;
		return x >= 721.2 && x <= 734.8 && z >= 268.6 && z <= 273.8;
	}

	function getConcertStageLift(pos) {
		if (!pos || !isInConcertZone()) return 0;
		const x = Number(pos.x);
		const z = Number(pos.z);
		if (!Number.isFinite(x) || !Number.isFinite(z)) return 0;
		if (x >= DECK_MIN_X && x <= DECK_MAX_X && z >= DECK_MIN_Z && z <= DECK_MAX_Z) {
			return STAGE_H;
		}
		if (z >= STAIR_MIN_Z && z <= STAIR_MAX_Z) {
			// Left stairs: 721.7 -> 723.5 rises 0 -> 1.35
			if (x >= DECK_MIN_X - STAIR_LEN && x < DECK_MIN_X) {
				const t = (x - (DECK_MIN_X - STAIR_LEN)) / STAIR_LEN;
				return STAGE_H * Math.max(0, Math.min(1, t));
			}
			// Right stairs: 732.5 -> 734.3 descends 1.35 -> 0
			if (x > DECK_MAX_X && x <= DECK_MAX_X + STAIR_LEN) {
				const t = ((DECK_MAX_X + STAIR_LEN) - x) / STAIR_LEN;
				return STAGE_H * Math.max(0, Math.min(1, t));
			}
		}
		return 0;
	}

	function notifyBandActivity(pos) {
		if (pos && isOnConcertStage(pos)) {
			bandActiveUntil = performance.now() + 6500;
		}
	}

	function isConcertActive() {
		return performance.now() < bandActiveUntil;
	}

	function makeBannerTexture(THREE) {
		const c = document.createElement("canvas");
		c.width = 512;
		c.height = 128;
		const ctx = c.getContext("2d");
		ctx.fillStyle = "#090b18";
		ctx.fillRect(0, 0, 512, 128);
		const grad = ctx.createLinearGradient(0, 0, 512, 0);
		grad.addColorStop(0, "#f472b6");
		grad.addColorStop(0.5, "#fde047");
		grad.addColorStop(1, "#38bdf8");
		ctx.strokeStyle = grad;
		ctx.lineWidth = 8;
		ctx.strokeRect(8, 8, 496, 112);
		ctx.fillStyle = grad;
		ctx.font = "900 44px sans-serif";
		ctx.textAlign = "center";
		ctx.textBaseline = "middle";
		ctx.fillText("★ MONATIUM LIVE ★", 256, 66);
		const tex = new THREE.CanvasTexture(c);
		if (THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
		return tex;
	}

	function makeNoteSpriteMat(THREE, glyph, color) {
		const key = `${glyph}_${color}`;
		if (stageNoteMatCache.has(key)) return stageNoteMatCache.get(key);
		const c = document.createElement("canvas");
		c.width = 64; c.height = 64;
		const ctx = c.getContext("2d");
		ctx.font = "bold 46px sans-serif";
		ctx.textAlign = "center";
		ctx.textBaseline = "middle";
		ctx.fillStyle = color;
		ctx.fillText(glyph, 32, 34);
		const tex = new THREE.CanvasTexture(c);
		const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, opacity: 0.95, depthWrite: false });
		stageNoteMatCache.set(key, mat);
		return mat;
	}

	function buildConcertStage(THREE) {
		const g = new THREE.Group();
		g.name = "spkmod-monatium-concert-stage";
		g.position.set(STAGE_X, STAGE_Y, STAGE_Z);

		idleBulbs = [];
		spotCones = [];
		eqBars = [];
		balloons = [];
		activeNotes = [];

		// Shared materials
		const deckMat = new THREE.MeshStandardMaterial({ color: 0x161822, roughness: 0.72, metalness: 0.15 });
		const darkMat = new THREE.MeshStandardMaterial({ color: 0x0f1118, roughness: 0.8 });
		const trussMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.75, roughness: 0.3 });
		const spkMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.55, metalness: 0.25 });
		const grilleMat = new THREE.MeshBasicMaterial({ color: 0x334155 });
		const trimPinkMat = new THREE.MeshBasicMaterial({ color: 0xf472b6 });
		const trimGoldMat = new THREE.MeshBasicMaterial({ color: 0xfbbf24 });
		const woodMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.82 });
		const stairMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.5, metalness: 0.5 });

		// --- 1. Elevated Solid Stage Deck ---
		const deck = new THREE.Mesh(new THREE.BoxGeometry(STAGE_W, STAGE_H, STAGE_D), deckMat);
		deck.position.set(0, STAGE_H * 0.5, 0);
		g.add(deck);

		// Neon trim along top edges (front facing -Z)
		const frontTrim = new THREE.Mesh(new THREE.BoxGeometry(STAGE_W + 0.08, 0.09, 0.08), trimPinkMat);
		frontTrim.position.set(0, STAGE_H + 0.02, -STAGE_D * 0.5 - 0.01);
		g.add(frontTrim);
		const goldStrip = new THREE.Mesh(new THREE.BoxGeometry(STAGE_W + 0.08, 0.07, 0.08), trimGoldMat);
		goldStrip.position.set(0, 0.14, -STAGE_D * 0.5 - 0.01);
		g.add(goldStrip);

		// 4 front wedge monitors along front edge (-Z)
		for (const mx of [-3.0, -1.2, 1.2, 3.0]) {
			const wedge = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.24, 0.38), spkMat);
			wedge.position.set(mx, STAGE_H + 0.12, -1.72);
			wedge.rotation.x = -0.35;
			g.add(wedge);
		}

		// --- 2. Climbable Side Stairs / Ladders ---
		const buildStairs = (side) => {
			const stairGrp = new THREE.Group();
			const steps = 6;
			const stepW = STAIR_LEN / steps;
			const stepD = STAIR_MAX_Z - STAIR_MIN_Z; // 2.4
			const stairCenterZ = (STAIR_MIN_Z + STAIR_MAX_Z) * 0.5 - STAGE_Z; // -0.2
			for (let i = 0; i < steps; i++) {
				const h = STAGE_H * ((i + 1) / steps);
				const step = new THREE.Mesh(new THREE.BoxGeometry(stepW + 0.02, h, stepD), stairMat);
				const localX = side < 0
					? (-STAGE_W * 0.5 - STAIR_LEN + stepW * (i + 0.5))
					: (STAGE_W * 0.5 + STAIR_LEN - stepW * (i + 0.5));
				step.position.set(localX, h * 0.5, stairCenterZ);
				stairGrp.add(step);
				// Subtle glowing tread edge
				const tread = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.04, stepD + 0.02), trimGoldMat);
				tread.position.set(localX + (side < 0 ? -stepW * 0.45 : stepW * 0.45), h + 0.01, stairCenterZ);
				stairGrp.add(tread);
			}
			// Side handrails
			for (const rz of [stairCenterZ - stepD * 0.48, stairCenterZ + stepD * 0.48]) {
				const rail = new THREE.Mesh(new THREE.BoxGeometry(STAIR_LEN + 0.2, 0.06, 0.06), trussMat);
				const railX = side < 0 ? (-STAGE_W * 0.5 - STAIR_LEN * 0.5) : (STAGE_W * 0.5 + STAIR_LEN * 0.5);
				rail.position.set(railX, STAGE_H * 0.5 + 0.55, rz);
				rail.rotation.z = side < 0 ? Math.atan2(STAGE_H, STAIR_LEN) : -Math.atan2(STAGE_H, STAIR_LEN);
				stairGrp.add(rail);
			}
			g.add(stairGrp);
		};
		buildStairs(-1);
		buildStairs(1);

		// --- 3. Truss Rig, Towers & Roof Canopy ---
		const makeTrussTower = (tx, tz, height = 5.8) => {
			const tower = new THREE.Group();
			const off = 0.16;
			for (const ox of [-off, off]) {
				for (const oz of [-off, off]) {
					const post = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, height, 6), trussMat);
					post.position.set(ox, height * 0.5, oz);
					tower.add(post);
				}
			}
			const rungs = Math.floor(height / 0.85);
			for (let i = 1; i <= rungs; i++) {
				const barX = new THREE.Mesh(new THREE.BoxGeometry(off * 2.2, 0.04, 0.04), trussMat);
				barX.position.set(0, i * 0.82, 0);
				tower.add(barX);
				const barZ = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.04, off * 2.2), trussMat);
				barZ.position.set(0, i * 0.82, 0);
				tower.add(barZ);
			}
			tower.position.set(tx, 0, tz);
			g.add(tower);
		};
		// 4 main canopy towers + 2 outer speaker wing towers
		makeTrussTower(-4.4, -1.9, 5.8);
		makeTrussTower(4.4, -1.9, 5.8);
		makeTrussTower(-4.4, 1.9, 5.8);
		makeTrussTower(4.4, 1.9, 5.8);
		makeTrussTower(-6.2, -1.5, 5.4);
		makeTrussTower(6.2, -1.5, 5.4);

		// Overhead roof canopy
		const roof = new THREE.Mesh(new THREE.BoxGeometry(9.5, 0.28, 4.4), darkMat);
		roof.position.set(0, 5.45, 0);
		g.add(roof);
		const roofRim = new THREE.Mesh(new THREE.BoxGeometry(9.6, 0.12, 0.1), trimPinkMat);
		roofRim.position.set(0, 5.38, -2.22);
		g.add(roofRim);

		// Cross beams linking inner & outer wing towers
		for (const side of [-1, 1]) {
			const beam = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.22, 0.22), trussMat);
			beam.position.set(side * 5.3, 5.15, -1.65);
			g.add(beam);
		}

		// --- 4. Curved Hanging Line-Array Speakers & Floor Subwoofers ---
		const makeLineArray = (lx, ly, lz, rotY) => {
			const arr = new THREE.Group();
			for (let i = 0; i < 6; i++) {
				const cab = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.34, 0.56), spkMat);
				cab.position.set(0, -i * 0.37, Math.pow(i * 0.12, 1.8));
				cab.rotation.x = i * 0.09;
				const gr = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.24, 0.03), grilleMat);
				gr.position.set(0, 0, -0.285);
				cab.add(gr);
				arr.add(cab);
			}
			arr.position.set(lx, ly, lz);
			arr.rotation.y = rotY;
			g.add(arr);
		};
		makeLineArray(-5.15, 4.7, -1.65, 0.18);
		makeLineArray(-6.05, 4.5, -1.45, 0.32);
		makeLineArray(5.15, 4.7, -1.65, -0.18);
		makeLineArray(6.05, 4.5, -1.45, -0.32);

		// Floor subwoofer stacks flanking the stage
		for (const side of [-1, 1]) {
			const subBase = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.45, 0.95), spkMat);
			subBase.position.set(side * 5.1, 0.725, -1.6);
			g.add(subBase);
			const subGr = new THREE.Mesh(new THREE.BoxGeometry(0.96, 1.22, 0.04), grilleMat);
			subGr.position.set(side * 5.1, 0.725, -2.09);
			g.add(subGr);
		}

		// --- 5. Backdrop, Banner & Equalizer Bars ---
		const backdrop = new THREE.Mesh(new THREE.BoxGeometry(8.7, 3.85, 0.16), darkMat);
		backdrop.position.set(0, STAGE_H + 1.92, 1.85);
		g.add(backdrop);

		const bannerTex = makeBannerTexture(THREE);
		const banner = new THREE.Mesh(
			new THREE.PlaneGeometry(5.6, 1.2),
			new THREE.MeshBasicMaterial({ map: bannerTex })
		);
		banner.position.set(0, STAGE_H + 2.95, 1.74);
		banner.rotation.y = Math.PI;
		g.add(banner);

		const eqColors = [0xf472b6, 0xfbbf24, 0x38bdf8, 0x4ade80, 0xc084fc, 0xfb7185];
		for (let i = 0; i < 12; i++) {
			const barMat = new THREE.MeshBasicMaterial({ color: eqColors[i % eqColors.length], transparent: true, opacity: 0.85 });
			const bar = new THREE.Mesh(new THREE.BoxGeometry(0.42, 1.0, 0.08), barMat);
			bar.position.set(-3.3 + i * 0.6, STAGE_H + 0.55, 1.72);
			bar.scale.y = 0.16;
			eqBars.push({ mesh: bar, phase: i * 0.65, baseY: STAGE_H + 0.12 });
			g.add(bar);
		}

		// --- 6. On-stage Band Gear (kept clear of center!) ---
		// Front-edge mic stand
		const micPole = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.03, 1.15, 8), trussMat);
		micPole.position.set(0, STAGE_H + 0.575, -1.55);
		g.add(micPole);
		const micHead = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8), spkMat);
		micHead.position.set(0, STAGE_H + 1.18, -1.55);
		g.add(micHead);

		// Rear drum kit silhouette
		const drumMat = new THREE.MeshStandardMaterial({ color: 0xbe123c, roughness: 0.4, metalness: 0.35 });
		const kick = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.46, 14), drumMat);
		kick.rotation.x = Math.PI / 2;
		kick.position.set(0, STAGE_H + 0.42, 1.25);
		g.add(kick);
		for (const dx of [-0.45, 0.45]) {
			const tom = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.28, 10), drumMat);
			tom.position.set(dx, STAGE_H + 0.68, 1.08);
			g.add(tom);
			const cym = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.02, 12), trimGoldMat);
			cym.position.set(dx * 1.45, STAGE_H + 1.15, 1.15);
			g.add(cym);
		}

		// Guitar amp cabinets at rear corners
		for (const side of [-1, 1]) {
			const amp = new THREE.Mesh(new THREE.BoxGeometry(0.85, 1.15, 0.48), spkMat);
			amp.position.set(side * 3.4, STAGE_H + 0.575, 1.32);
			g.add(amp);
			const ampFace = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.95, 0.04), grilleMat);
			ampFace.position.set(side * 3.4, STAGE_H + 0.575, 1.07);
			g.add(ampFace);
		}

		// --- 7. Two-State Lighting (Simple Idle Bulbs + Active Spotlights) ---
		for (let i = 0; i < 10; i++) {
			const bulbMat = new THREE.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0.78 });
			const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), bulbMat);
			bulb.position.set(-3.8 + i * 0.84, 5.24, -1.9);
			idleBulbs.push(bulb);
			g.add(bulb);
		}

		const spotCols = [0xfde047, 0xf472b6, 0x38bdf8, 0xfbbf24, 0xc084fc, 0x38bdf8];
		for (let i = 0; i < 6; i++) {
			const sx = -3.4 + i * 1.36;
			const pivot = new THREE.Group();
			pivot.position.set(sx, 5.28, -1.65);
			const coneMat = new THREE.MeshBasicMaterial({
				color: spotCols[i % spotCols.length],
				transparent: true,
				opacity: 0.16,
				side: THREE.DoubleSide,
				depthWrite: false,
				blending: THREE.AdditiveBlending
			});
			const cone = new THREE.Mesh(new THREE.ConeGeometry(1.35, 5.0, 20, 1, true), coneMat);
			cone.position.y = -2.5;
			pivot.add(cone);
			pivot.visible = false;
			spotCones.push({ pivot, mat: coneMat, phase: i * 1.1 });
			g.add(pivot);
		}

		// --- 8. Lively Festival & Audience Area (facing -Z: Z = -2.6 to -8.0 local) ---
		// 2 rows of wooden benches with center aisle
		for (const rz of [-4.4, -6.5]) {
			for (const rx of [-3.3, -1.7, 1.7, 3.3]) {
				const seat = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.08, 0.42), woodMat);
				seat.position.set(rx, 0.38, rz);
				const back = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.38, 0.07), woodMat);
				back.position.set(rx, 0.58, rz - 0.18);
				g.add(seat, back);
				for (const lx of [-0.52, 0.52]) {
					const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.38, 0.36), darkMat);
					leg.position.set(rx + lx, 0.19, rz);
					g.add(leg);
				}
			}
		}

		// 2 Festival carts flanking the audience
		const makeCart = (cx, cz, awningColor) => {
			const cart = new THREE.Group();
			const base = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.9, 0.85), woodMat);
			base.position.y = 0.55;
			cart.add(base);
			const awning = new THREE.Mesh(
				new THREE.BoxGeometry(1.65, 0.14, 1.1),
				new THREE.MeshBasicMaterial({ color: awningColor })
			);
			awning.position.y = 1.78;
			cart.add(awning);
			for (const px of [-0.66, 0.66]) {
				for (const pz of [-0.36, 0.36]) {
					const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.86, 6), trussMat);
					pole.position.set(px, 1.35, pz);
					cart.add(pole);
				}
			}
			for (const wx of [-0.5, 0.5]) {
				const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.08, 10), darkMat);
				wheel.rotation.x = Math.PI / 2;
				wheel.position.set(wx, 0.18, 0.44);
				cart.add(wheel);
			}
			cart.position.set(cx, 0, cz);
			g.add(cart);
		};
		makeCart(-6.0, -5.2, 0xec4899);
		makeCart(6.0, -5.2, 0x38bdf8);

		// Cozy side tables with glowing lanterns
		for (const [tx, tz] of [[-4.8, -3.5], [4.8, -3.5], [-4.8, -7.2], [4.8, -7.2]]) {
			const tbl = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.08, 12), woodMat);
			tbl.position.set(tx, 0.62, tz);
			const tLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.18, 0.62, 8), darkMat);
			tLeg.position.set(tx, 0.31, tz);
			const lant = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), trimGoldMat);
			lant.position.set(tx, 0.77, tz);
			g.add(tbl, tLeg, lant);
		}

		// Front festival light poles & string-light garlands
		const bColors = [0xf472b6, 0xfde047, 0x38bdf8, 0x4ade80, 0xc084fc];
		for (const side of [-1, 1]) {
			const px = side * 5.5;
			const pz = -7.6;
			const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 3.6, 8), darkMat);
			pole.position.set(px, 1.8, pz);
			g.add(pole);
			const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), trimGoldMat);
			lamp.position.set(px, 3.65, pz);
			g.add(lamp);

			// Garland lights from stage corner tower to pole
			const steps = 6;
			for (let i = 1; i < steps; i++) {
				const f = i / steps;
				const gx = side * (4.4 + (5.5 - 4.4) * f);
				const gz = -1.9 + (pz - (-1.9)) * f;
				const sag = Math.sin(f * Math.PI) * 0.65;
				const gy = 4.6 + (3.65 - 4.6) * f - sag;
				const lb = new THREE.Mesh(new THREE.SphereGeometry(0.09, 6, 6), new THREE.MeshBasicMaterial({ color: bColors[i % bColors.length] }));
				lb.position.set(gx, gy, gz);
				g.add(lb);
			}
		}

		// 4 colorful floating balloon clusters
		for (const [bx, bz] of [[-6.2, -2.5], [6.2, -2.5], [-6.2, -6.2], [6.2, -6.2]]) {
			const cluster = new THREE.Group();
			for (let i = 0; i < 3; i++) {
				const ox = (i - 1) * 0.28;
				const oz = (i % 2) * 0.22;
				const oy = 2.6 + (i === 1 ? 0.35 : 0);
				const bal = new THREE.Mesh(
					new THREE.SphereGeometry(0.24, 10, 8),
					new THREE.MeshBasicMaterial({ color: bColors[(i + (bx > 0 ? 2 : 0)) % bColors.length] })
				);
				bal.position.set(ox, oy, oz);
				cluster.add(bal);
				const str = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, oy, 4), trussMat);
				str.position.set(ox, oy * 0.5, oz);
				cluster.add(str);
			}
			cluster.position.set(bx, 0, bz);
			balloons.push({ group: cluster, phase: bx * 0.5 + bz * 0.3 });
			g.add(cluster);
		}

		return g;
	}

	function disposeConcertStage() {
		if (animRaf) {
			cancelAnimationFrame(animRaf);
			animRaf = 0;
		}
		if (stageGroup) {
			if (stageGroup.parent) stageGroup.parent.remove(stageGroup);
			stageGroup.traverse(obj => {
				if (obj.geometry && typeof obj.geometry.dispose === "function") obj.geometry.dispose();
				if (obj.material && !obj.isSprite) {
					const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
					for (const m of mats) {
						if (m) {
							if (m.map && typeof m.map.dispose === "function") m.map.dispose();
							if (typeof m.dispose === "function") m.dispose();
						}
					}
				}
			});
		}
		stageGroup = null;
		stageScene = null;
		idleBulbs = [];
		spotCones = [];
		eqBars = [];
		balloons = [];
		activeNotes = [];
	}

	function tickConcertStage() {
		if (!stageGroup || !isInConcertZone()) {
			disposeConcertStage();
			return;
		}
		const now = performance.now();
		const t = now * 0.001;
		const active = now < bandActiveUntil;

		// Bob floating balloons gently at all times
		for (const b of balloons) {
			b.group.position.y = Math.sin(t * 1.4 + b.phase) * 0.12;
			b.group.rotation.y = Math.sin(t * 0.7 + b.phase) * 0.12;
		}

		// Simple warm bulbs when idle; brighter pulsing when band plays
		for (let i = 0; i < idleBulbs.length; i++) {
			const m = idleBulbs[i].material;
			m.opacity = active ? (0.75 + Math.sin(t * 8 + i * 0.7) * 0.25) : (0.62 + Math.sin(t * 1.5 + i * 0.4) * 0.12);
		}

		// Active spotlights & sweeping motion
		for (const sc of spotCones) {
			sc.pivot.visible = active;
			if (active) {
				sc.pivot.rotation.z = Math.sin(t * 2.1 + sc.phase) * 0.34;
				sc.pivot.rotation.x = Math.cos(t * 1.6 + sc.phase) * 0.22;
				sc.mat.opacity = 0.13 + Math.sin(t * 5 + sc.phase) * 0.06;
			}
		}

		// Equalizer bars bounce strongly when active, rest low when idle
		for (const eq of eqBars) {
			const h = active ? (0.35 + Math.abs(Math.sin(t * 5.2 + eq.phase) * Math.cos(t * 2.7 + eq.phase * 0.5)) * 1.85) : 0.16;
			eq.mesh.scale.y = h;
			eq.mesh.position.y = eq.baseY + h * 0.5;
		}

		// Looping floating music notes & sparkles while band plays
		if (active && now - lastNoteSpawn > 320) {
			lastNoteSpawn = now;
			const THREE = getThree();
			if (THREE && stageGroup) {
				const glyphs = ["♪", "♫", "✦"];
				const cols = ["#fde047", "#f472b6", "#38bdf8", "#4ade80"];
				const mat = makeNoteSpriteMat(THREE, glyphs[Math.floor(Math.random() * glyphs.length)], cols[Math.floor(Math.random() * cols.length)]);
				const sp = new THREE.Sprite(mat);
				sp.scale.set(0.65, 0.65, 1);
				sp.position.set((Math.random() - 0.5) * 7.2, STAGE_H + 1.4, -0.5 + (Math.random() - 0.5) * 2.2);
				stageGroup.add(sp);
				activeNotes.push({ sprite: sp, born: now, life: 2200, vx: (Math.random() - 0.5) * 0.45, vy: 1.15 + Math.random() * 0.5 });
			}
		}
		for (let i = activeNotes.length - 1; i >= 0; i--) {
			const an = activeNotes[i];
			const age = now - an.born;
			if (age >= an.life) {
				if (an.sprite.parent) an.sprite.parent.remove(an.sprite);
				activeNotes.splice(i, 1);
				continue;
			}
			const dt = 0.016;
			an.sprite.position.x += an.vx * dt;
			an.sprite.position.y += an.vy * dt;
			const s = 0.65 * (1 - (age / an.life) * 0.35);
			an.sprite.scale.set(s, s, 1);
		}

		animRaf = requestAnimationFrame(tickConcertStage);
	}

	function ensureConcertStage() {
		const gs = getGS();
		const THREE = getThree();
		if (!gs?.scene || !THREE || !isInConcertZone()) {
			if (stageGroup) disposeConcertStage();
			return;
		}
		if (stageGroup && stageScene === gs.scene && stageGroup.parent === gs.scene) {
			if (!animRaf) animRaf = requestAnimationFrame(tickConcertStage);
			return;
		}
		disposeConcertStage();
		stageGroup = buildConcertStage(THREE);
		stageScene = gs.scene;
		gs.scene.add(stageGroup);
		animRaf = requestAnimationFrame(tickConcertStage);
	}

	// Automatically react to any local or remote music jam activity on the stage
	window.addEventListener("spkmod-jam-activity", (e) => {
		const pos = e?.detail?.worldPos;
		if (pos) notifyBandActivity(pos);
	});

	setInterval(ensureConcertStage, 1000);
	ensureConcertStage();

	return {
		isInConcertZone,
		isOnConcertStage,
		getConcertStageLift,
		notifyBandActivity,
		isConcertActive,
		syncVisibility: ensureConcertStage
	};
})();
window.spkmodConcertStage = spkmodConcertStage;
