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
const spkmodWerebeastVillage = (() => {
	"use strict";

	const WEREBEAST_ZONE_ID = 204;
	const GRACE_MARGIN_M = 1.2;

	// Exact building bounds (in Zone 204 coordinates)
	// Area 1: Outdoor Hot Spring / Onsen Bathhouse (L-shape: main + north alcove)
	const AREA_BOUNDS = {
		onsen: [
			{ minX: 765, maxX: 775, minZ: -60, maxZ: -52 },
			{ minX: 771, maxX: 775, minZ: -69, maxZ: -60 }
		],
		// Area 2: Werebeast Tavern / Winter Izakaya Stall
		tavern: [
			{ minX: 765, maxX: 775, minZ: -48, maxZ: -39 }
		],
		// Area 3: Winter Market Corner
		market: [
			{ minX: 725, maxX: 738, minZ: -48, maxZ: -39 }
		],
		// Area 4: Werebeast Totem Shrine / Wishing Bell
		shrine: [
			{ minX: 725, maxX: 734, minZ: -61, maxZ: -52 }
		],
		// Area 5: Open Welcome Plaza (no walls!)
		plaza: [
			{ minX: 745, maxX: 752, minZ: -52, maxZ: -45 }
		]
	};

	// Solid AABB colliders matching every physical wall, fence, and solid counter
	// (Area 5 center spawn plaza stays 100% open with zero colliders)
	const SOLID_WALLS = [
		// Area 1 (Onsen) bamboo privacy fences & waterfall rockery
		{ minX: 774.65, maxX: 775.15, minZ: -69.0, maxZ: -52.0 }, // East fence
		{ minX: 771.0, maxX: 775.15, minZ: -69.1, maxZ: -68.6 },  // North alcove back fence
		{ minX: 770.9, maxX: 771.4, minZ: -69.0, maxZ: -60.2 },   // North alcove west fence
		{ minX: 771.8, maxX: 774.2, minZ: -60.8, maxZ: -59.0 },   // Waterfall rockery
		// Area 2 (Tavern) east back wall & serving counter
		{ minX: 774.15, maxX: 774.65, minZ: -47.7, maxZ: -39.3 }, // East timber back wall
		{ minX: 770.25, maxX: 771.35, minZ: -46.2, maxZ: -40.8 }, // Serving counter
		// Area 4 (Shrine) wishing board (ema rack)
		{ minX: 725.8, maxX: 727.8, minZ: -54.7, maxZ: -53.3 }    // Wishing board
	];

	function resolveWallCollisions(pos, playerRadius = 0.42) {
		if (!pos) return;
		for (const w of SOLID_WALLS) {
			const minX = w.minX - playerRadius;
			const maxX = w.maxX + playerRadius;
			const minZ = w.minZ - playerRadius;
			const maxZ = w.maxZ + playerRadius;
			if (pos.x > minX && pos.x < maxX && pos.z > minZ && pos.z < maxZ) {
				const dxLeft = pos.x - minX;
				const dxRight = maxX - pos.x;
				const dzTop = pos.z - minZ;
				const dzBottom = maxZ - pos.z;
				const m = Math.min(dxLeft, dxRight, dzTop, dzBottom);
				if (m === dxLeft) pos.x = minX;
				else if (m === dxRight) pos.x = maxX;
				else if (m === dzTop) pos.z = minZ;
				else pos.z = maxZ;
			}
		}
	}

	const FORTUNES = [
		"A cozy surprise awaits you in the snow! ✨",
		"Great luck follows your next raid drop! 🍀",
		"Warm tea and good friends are in your stars! 🍵",
		"The Werebeast spirits bless your steps today! 🐺",
		"A glowing lantern lights your path ahead! 🏮",
		"Double joy, half the trouble today! ⭐",
		"Look up at the winter sky — magic is near! 🌠"
	];

	const INTERACTABLES = [
		// Area 1: Onsen
		{
			id: "onsen_pool",
			areaId: "onsen",
			x: 770.0, y: 0, z: -56.0, radius: 3.2,
			prompt: "♨️ Soak & Relax [F]",
			toy: "",
			sticker: "♨️",
			tones: [392, 494, 587],
			emote: "sit",
			auraType: "onsen",
			toast: "Warm hot-spring steam wraps around you!"
		},
		{
			id: "onsen_tea",
			areaId: "onsen",
			x: 773.0, y: 0, z: -64.5, radius: 2.3,
			prompt: "🍵 Grab Hot Onsen Tea [F]",
			toy: "boba",
			sticker: "🍵",
			tones: [523, 659, 784],
			emote: "",
			auraType: "onsen",
			toast: "Fresh hot onsen tea! Enjoy while soaking."
		},
		// Area 2: Tavern / Izakaya
		{
			id: "tavern_counter",
			areaId: "tavern",
			x: 771.0, y: 0, z: -43.5, radius: 2.5,
			prompt: "🍜 Order Warm Feast [F]",
			toy: "boba",
			sticker: "🍜",
			tones: [587, 740, 880],
			emote: "",
			auraType: "tavern",
			toast: "Steaming izakaya feast served! Stay cozy."
		},
		{
			id: "tavern_stools",
			areaId: "tavern",
			x: 768.2, y: 0, z: -43.5, radius: 2.2,
			prompt: "🪑 Sit at Tavern [F]",
			toy: "",
			sticker: "🍺",
			tones: [440, 554],
			emote: "sit",
			auraType: "tavern",
			toast: "Take a breather at the Werebeast Tavern!"
		},
		{
			id: "tavern_hearth",
			areaId: "tavern",
			x: 767.5, y: 0, z: -46.5, radius: 2.2,
			prompt: "🔥 Warm Up by Hearth [F]",
			toy: "",
			sticker: "🔥",
			tones: [330, 440, 523],
			emote: "",
			auraType: "tavern",
			toast: "Glowing hearth embers chase away the chill!"
		},
		// Area 3: Winter Market Corner
		{
			id: "market_hotteok",
			areaId: "market",
			x: 727.5, y: 0, z: -43.5, radius: 2.4,
			prompt: "🥞 Grab Hotteok [F]",
			toy: "lollipop",
			sticker: "🥞",
			tones: [523, 659],
			emote: "",
			auraType: "market",
			toast: "Warm sweet hotteok straight off the griddle!"
		},
		{
			id: "market_cake",
			areaId: "market",
			x: 731.5, y: 0, z: -46.2, radius: 2.4,
			prompt: "🍰 Grab Winter Cake [F]",
			toy: "lollipop",
			sticker: "🍰",
			tones: [659, 784, 988],
			emote: "",
			auraType: "market",
			toast: "Frosted winter cake — sweet & sparkly!"
		},
		{
			id: "market_gifts",
			areaId: "market",
			x: 735.5, y: 0, z: -46.2, radius: 2.4,
			prompt: "🎁 Grab Festive Toy [F]",
			toy: "glowstick",
			sticker: "🎁",
			tones: [587, 784, 1046],
			emote: "",
			auraType: "market",
			toast: "Picked up a glowing festive market toy!"
		},
		{
			id: "market_sparkler",
			areaId: "market",
			x: 733.8, y: 0, z: -44.2, radius: 2.3,
			prompt: "🎇 Grab Hand Sparkler [F]",
			toy: "sparkler",
			sticker: "",
			tones: [784, 988, 1318],
			emote: "",
			auraType: "market",
			toast: "Lit a crackling hand sparkler!"
		},
		// Area 4: Werebeast Totem Shrine / Wishing Bell
		{
			id: "shrine_bell",
			areaId: "shrine",
			x: 729.5, y: 0, z: -56.5, radius: 2.6,
			prompt: "🔔 Ring Wishing Bell [F]",
			toy: "",
			sticker: "🔔",
			tones: [262, 392, 523, 784],
			emote: "",
			auraType: "shrine",
			ringBurst: true,
			toast: "DONG~! Golden blessings echo across the village!"
		},
		{
			id: "shrine_wishing_board",
			areaId: "shrine",
			x: 726.8, y: 0, z: -54.0, radius: 2.3,
			prompt: "🙏 Make a Wish [F]",
			toy: "wand",
			sticker: "⭐",
			tones: [523, 659, 784, 1046],
			emote: "",
			auraType: "shrine",
			fortune: true,
			toast: ""
		}
	];

	let villageGroup = null;
	let villageScene = null;
	let animRaf = 0;
	let promptEl = null;
	let activeInteractable = null;

	// Temporary per-building buff state
	// { areaId, heldToy, auraGroup, auraParticles, auraType }
	let activeBuildingBuff = null;

	// Ambient animated elements
	let onsenWaterMat = null;
	let onsenWaterMesh = null;
	let steamPuffs = [];
	let smokePuffs = [];
	let plazaSparkles = [];
	let hearthFlames = [];
	let bellRingBursts = [];
	let lastAmbientSpawn = 0;

	const _glbCache = new Map();

	function getGs() {
		return typeof gameState !== "undefined" ? gameState : window.gameState;
	}

	function getThree() {
		return (typeof spkmodGetThreeIfReady === "function" ? spkmodGetThreeIfReady() : null) || window.THREE || null;
	}

	function isInWerebeastVillage() {
		const gs = getGs();
		return !!(gs && Number(gs.zoneId) === WEREBEAST_ZONE_ID && gs.scene);
	}

	function isPointInArea(x, z, areaId, margin = 0) {
		const rects = AREA_BOUNDS[areaId];
		if (!rects) return false;
		for (const r of rects) {
			if (x >= r.minX - margin && x <= r.maxX + margin && z >= r.minZ - margin && z <= r.maxZ + margin) {
				return true;
			}
		}
		return false;
	}

	function showToast(msg) {
		if (!msg || !document.body) return;
		const old = document.getElementById("spkmod-wb-toast");
		if (old) old.remove();
		const el = document.createElement("div");
		el.id = "spkmod-wb-toast";
		el.textContent = msg;
		el.style.cssText = "position:fixed;bottom:146px;left:50%;transform:translateX(-50%);z-index:2147483640;background:rgba(15,23,42,0.92);color:#fef3c7;border:1px solid #fbbf24;border-radius:10px;padding:7px 14px;font-size:12px;font-weight:700;box-shadow:0 6px 20px rgba(0,0,0,0.45);pointer-events:none;white-space:nowrap;";
		document.body.appendChild(el);
		setTimeout(() => el.remove(), 2600);
	}

	function ensurePromptEl() {
		if (promptEl && promptEl.isConnected) return promptEl;
		if (!document.body) return null;
		promptEl = document.createElement("button");
		promptEl.id = "spkmod-wb-prompt";
		promptEl.type = "button";
		promptEl.style.cssText = "position:fixed;bottom:108px;left:50%;transform:translateX(-50%);z-index:2147483635;display:none;align-items:center;gap:6px;background:rgba(15,23,42,0.92);color:#fde68a;border:1.5px solid #fbbf24;border-radius:999px;padding:6px 14px;font-size:12px;font-weight:800;box-shadow:0 6px 18px rgba(0,0,0,0.5);cursor:pointer;white-space:nowrap;";
		promptEl.onclick = (e) => {
			e.stopPropagation();
			if (activeInteractable) triggerInteractable(activeInteractable);
		};
		document.body.appendChild(promptEl);
		return promptEl;
	}

	function hidePrompt() {
		if (promptEl) promptEl.style.display = "none";
		activeInteractable = null;
	}

	async function loadGlb(url) {
		if (_glbCache.has(url)) return _glbCache.get(url);
		if (typeof spkmodLoadGlbScene !== "function") return null;
		const p = spkmodLoadGlbScene(url).then(gltf => gltf?.scene || null).catch(() => {
			_glbCache.delete(url);
			return null;
		});
		_glbCache.set(url, p);
		return p;
	}

	function attachGlb(THREE, parent, url, x, y, z, yaw = 0, scale = 1) {
		loadGlb(url).then(scene => {
			if (!scene || !villageGroup || !parent.parent && parent !== villageGroup) return;
			const cloned = scene.clone(true);
			cloned.traverse(node => {
				if (!node) return;
				node.visible = true;
				if (node.isMesh || node.isSkinnedMesh) {
					node.userData = Object.assign(node.userData || {}, { spkmodSharedGlb: true });
					if (node.isSkinnedMesh) node.frustumCulled = false;
				}
			});
			if (scale !== 1) cloned.scale.multiplyScalar(scale);
			if (typeof cloned.updateMatrixWorld === "function") cloned.updateMatrixWorld(true);
			const box = new THREE.Box3().setFromObject(cloned);
			if (!box.isEmpty()) {
				const c = new THREE.Vector3();
				box.getCenter(c);
				cloned.position.x -= c.x;
				cloned.position.z -= c.z;
				cloned.position.y -= box.min.y;
			}
			const holder = new THREE.Group();
			holder.position.set(x, y, z);
			holder.rotation.y = yaw;
			holder.add(cloned);
			parent.add(holder);
		});
	}

	function addMesh(THREE, parent, geo, mat, x, y, z, rx = 0, ry = 0, rz = 0) {
		const m = new THREE.Mesh(geo, mat);
		m.position.set(x, y, z);
		if (rx || ry || rz) m.rotation.set(rx, ry, rz);
		parent.add(m);
		return m;
	}

	function addLanternPost(THREE, parent, x, z, h = 2.6, bulbColor = 0xffb74d) {
		const woodMat = new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.9 });
		const capMat = new THREE.MeshStandardMaterial({ color: 0x2f1e12, roughness: 0.85 });
		const glowMat = new THREE.MeshBasicMaterial({ color: bulbColor });
		addMesh(THREE, parent, new THREE.CylinderGeometry(0.06, 0.08, h, 8), woodMat, x, h * 0.5, z);
		addMesh(THREE, parent, new THREE.BoxGeometry(0.32, 0.08, 0.32), capMat, x, h + 0.04, z);
		addMesh(THREE, parent, new THREE.BoxGeometry(0.24, 0.34, 0.24), glowMat, x, h - 0.16, z);
		addMesh(THREE, parent, new THREE.ConeGeometry(0.28, 0.2, 4), capMat, x, h + 0.18, z, 0, Math.PI / 4, 0);
	}

	function addStringLights(THREE, parent, x1, y1, z1, x2, y2, z2, count = 7, colorHex = 0xfef08a) {
		const bulbMat = new THREE.MeshBasicMaterial({ color: colorHex });
		const ropeMat = new THREE.MeshBasicMaterial({ color: 0x3f2e21 });
		const sag = 0.42;
		for (let i = 0; i <= count; i++) {
			const t = i / count;
			const x = x1 + (x2 - x1) * t;
			const z = z1 + (z2 - z1) * t;
			const y = y1 + (y2 - y1) * t - Math.sin(t * Math.PI) * sag;
			if (i > 0 && i < count) {
				const c = i % 2 === 0 ? colorHex : (colorHex === 0xfef08a ? 0xfda4af : 0x7dd3fc);
				const bMat = i % 2 === 0 ? bulbMat : new THREE.MeshBasicMaterial({ color: c });
				addMesh(THREE, parent, new THREE.SphereGeometry(0.08, 8, 8), bMat, x, y, z);
			}
			if (i < count) {
				const tn = (i + 1) / count;
				const nx = x1 + (x2 - x1) * tn;
				const nz = z1 + (z2 - z1) * tn;
				const ny = y1 + (y2 - y1) * tn - Math.sin(tn * Math.PI) * sag;
				const seg = new THREE.Vector3(nx - x, ny - y, nz - z);
				const len = seg.length();
				const wire = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, len, 4), ropeMat);
				wire.position.set((x + nx) * 0.5, (y + ny) * 0.5, (z + nz) * 0.5);
				wire.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), seg.normalize());
				parent.add(wire);
			}
		}
	}

	function buildOnsenArea(THREE, root) {
		const g = new THREE.Group();
		g.name = "wb_area_onsen";
		root.add(g);

		const deckMat = new THREE.MeshStandardMaterial({ color: 0x8b5a2b, roughness: 0.85 });
		const bambooMat = new THREE.MeshStandardMaterial({ color: 0x9ab366, roughness: 0.8 });
		const rockMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.92 });
		const snowMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.85 });

		// Wooden deck walkways (main west/south edge + north alcove)
		addMesh(THREE, g, new THREE.BoxGeometry(10.0, 0.14, 8.0), deckMat, 770.0, 0.07, -56.0);
		addMesh(THREE, g, new THREE.BoxGeometry(4.0, 0.14, 8.6), deckMat, 773.0, 0.07, -64.7);

		// Glowing turquoise hot spring pool
		onsenWaterMat = new THREE.MeshStandardMaterial({
			color: 0x38bdf8,
			emissive: 0x0ea5e9,
			emissiveIntensity: 0.55,
			roughness: 0.18,
			metalness: 0.1,
			transparent: true,
			opacity: 0.86
		});
		onsenWaterMesh = addMesh(THREE, g, new THREE.BoxGeometry(6.8, 0.12, 5.4), onsenWaterMat, 770.4, 0.16, -56.0);

		// Raised rock rim around the pool
		const rimCoords = [
			[766.8, -58.8, 0.65], [768.1, -59.0, 0.55], [769.4, -58.9, 0.7], [770.8, -59.0, 0.6],
			[772.2, -58.9, 0.65], [773.7, -58.6, 0.7], [774.0, -57.2, 0.6], [774.1, -55.8, 0.7],
			[774.0, -54.3, 0.65], [773.6, -53.1, 0.6], [772.2, -52.9, 0.7], [770.8, -53.0, 0.58],
			[769.4, -52.9, 0.62], [768.0, -53.0, 0.55], [766.8, -53.2, 0.65]
		];
		for (const [rx, rz, rs] of rimCoords) {
			addMesh(THREE, g, new THREE.DodecahedronGeometry(rs, 0), rockMat, rx, 0.25, rz);
			addMesh(THREE, g, new THREE.SphereGeometry(rs * 0.65, 8, 6), snowMat, rx, 0.25 + rs * 0.55, rz);
		}

		// Rock waterfall feeding north edge of pool
		addMesh(THREE, g, new THREE.DodecahedronGeometry(1.05, 0), rockMat, 772.6, 0.85, -59.8);
		addMesh(THREE, g, new THREE.DodecahedronGeometry(0.85, 0), rockMat, 773.4, 1.35, -60.2);
		addMesh(THREE, g, new THREE.BoxGeometry(0.8, 1.45, 0.14), new THREE.MeshBasicMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.78 }), 772.7, 0.85, -59.1);

		// Bamboo privacy fence along east outer edge & north alcove outer edge (west side open to town!)
		for (let z = -68.5; z <= -52.2; z += 0.48) {
			addMesh(THREE, g, new THREE.CylinderGeometry(0.11, 0.12, 2.2, 6), bambooMat, 774.85, 1.1, z);
		}
		for (let x = 771.2; x <= 774.8; x += 0.48) {
			addMesh(THREE, g, new THREE.CylinderGeometry(0.11, 0.12, 2.2, 6), bambooMat, x, 1.1, -68.85);
		}
		for (let z = -68.5; z <= -60.4; z += 0.48) {
			addMesh(THREE, g, new THREE.CylinderGeometry(0.11, 0.12, 2.0, 6), bambooMat, 771.15, 1.0, z);
		}

		// Warm lanterns + alcove lounge GLB props
		addLanternPost(THREE, g, 765.6, -52.6, 2.4, 0xfdba74);
		addLanternPost(THREE, g, 765.6, -59.4, 2.4, 0xfdba74);
		addLanternPost(THREE, g, 771.8, -62.0, 2.2, 0xfef08a);
		addLanternPost(THREE, g, 774.2, -67.8, 2.2, 0xfef08a);
		addStringLights(THREE, g, 765.6, 2.4, -52.6, 765.6, 2.4, -59.4, 6, 0xfde68a);

		// Towel rack / tea station props in north alcove
		attachGlb(THREE, g, "/models/hide-seek/cafe-table-round.glb", 773.0, 0.14, -64.5, 0, 0.9);
		attachGlb(THREE, g, "/models/hide-seek/stool.glb", 772.3, 0.14, -64.5, 0.4, 0.9);
		attachGlb(THREE, g, "/models/hide-seek/stool.glb", 773.7, 0.14, -64.5, -0.4, 0.9);
		attachGlb(THREE, g, "/models/hide-seek/planter-winter.glb", 773.8, 0.14, -67.4, 0, 0.95);
		attachGlb(THREE, g, "/models/hide-seek/blanket-chest.glb", 772.8, 0.14, -67.2, 0, 0.9);
		attachGlb(THREE, g, "/models/hide-seek/bench-winter.glb", 767.4, 0.14, -52.5, 0, 0.9);
		attachGlb(THREE, g, "/models/hide-seek/holly-bush-small.glb", 766.0, 0.14, -59.0, 0.5, 0.9);
		attachGlb(THREE, g, "/models/hide-seek/ice-swan.glb", 770.8, 0.18, -55.8, -0.6, 0.72);
	}

	function buildTavernArea(THREE, root) {
		const g = new THREE.Group();
		g.name = "wb_area_tavern";
		root.add(g);

		const floorMat = new THREE.MeshStandardMaterial({ color: 0x6b4423, roughness: 0.9 });
		const beamMat = new THREE.MeshStandardMaterial({ color: 0x452815, roughness: 0.9 });
		const roofMat = new THREE.MeshStandardMaterial({ color: 0x7c2d12, roughness: 0.85 });
		const snowMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.85 });
		const counterMat = new THREE.MeshStandardMaterial({ color: 0x9a6432, roughness: 0.78 });
		const lanternRed = new THREE.MeshBasicMaterial({ color: 0xef4444 });

		// Timber platform
		addMesh(THREE, g, new THREE.BoxGeometry(10.0, 0.14, 9.0), floorMat, 770.0, 0.07, -43.5);

		// 4 corner timber posts + open-air sloped snow-capped roof
		const posts = [[765.8, -47.4], [774.2, -47.4], [765.8, -39.6], [774.2, -39.6]];
		for (const [px, pz] of posts) {
			addMesh(THREE, g, new THREE.BoxGeometry(0.28, 3.4, 0.28), beamMat, px, 1.7, pz);
		}
		// Sloped roof panels + snow cap
		addMesh(THREE, g, new THREE.BoxGeometry(9.6, 0.22, 5.2), roofMat, 770.0, 3.85, -45.5, 0.22, 0, 0);
		addMesh(THREE, g, new THREE.BoxGeometry(9.6, 0.22, 5.2), roofMat, 770.0, 3.85, -41.5, -0.22, 0, 0);
		addMesh(THREE, g, new THREE.BoxGeometry(9.4, 0.14, 4.9), snowMat, 770.0, 4.02, -45.5, 0.22, 0, 0);
		addMesh(THREE, g, new THREE.BoxGeometry(9.4, 0.14, 4.9), snowMat, 770.0, 4.02, -41.5, -0.22, 0, 0);

		// Back timber wall (east edge only — west/north/south stay open & inviting!)
		addMesh(THREE, g, new THREE.BoxGeometry(0.25, 3.1, 8.2), beamMat, 774.35, 1.62, -43.5);

		// Serving counter facing West
		addMesh(THREE, g, new THREE.BoxGeometry(0.95, 1.0, 5.2), counterMat, 770.8, 0.64, -43.5);
		addMesh(THREE, g, new THREE.BoxGeometry(1.18, 0.12, 5.4), snowMat, 770.8, 1.15, -43.5);

		// Hanging red izakaya lanterns along front eave
		for (let z = -46.8; z <= -40.2; z += 1.65) {
			addMesh(THREE, g, new THREE.SphereGeometry(0.22, 10, 8), lanternRed, 765.8, 2.95, z);
		}
		addStringLights(THREE, g, 765.8, 3.1, -47.4, 765.8, 3.1, -39.6, 8, 0xfde047);

		// Glowing hearth firepit on north-west side
		addMesh(THREE, g, new THREE.CylinderGeometry(0.68, 0.78, 0.34, 8), new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.9 }), 767.5, 0.31, -46.5);
		const f1 = addMesh(THREE, g, new THREE.ConeGeometry(0.32, 0.75, 7), new THREE.MeshBasicMaterial({ color: 0xf97316 }), 767.5, 0.78, -46.5);
		const f2 = addMesh(THREE, g, new THREE.ConeGeometry(0.18, 0.48, 7), new THREE.MeshBasicMaterial({ color: 0xfef08a }), 767.5, 0.72, -46.5);
		hearthFlames.push(f1, f2);

		// GLB Tavern props & chimney
		attachGlb(THREE, g, "/models/hide-seek/city/chimney.glb", 773.8, 0.14, -46.6, 0, 0.8);
		attachGlb(THREE, g, "/models/hide-seek/kettle-stove.glb", 772.6, 0.14, -45.4, -Math.PI / 2, 1.0);
		attachGlb(THREE, g, "/models/hide-seek/firewood-rack.glb", 773.6, 0.14, -40.8, -Math.PI / 2, 0.95);
		attachGlb(THREE, g, "/models/hide-seek/barrel-winter.glb", 772.4, 0.14, -40.5, 0, 1.0);
		attachGlb(THREE, g, "/models/hide-seek/barrel-winter.glb", 772.9, 0.14, -41.4, 0.7, 0.9);
		attachGlb(THREE, g, "/models/hide-seek/dining-table-long.glb", 767.9, 0.14, -40.9, 0, 0.9);
		attachGlb(THREE, g, "/models/hide-seek/bench-winter.glb", 767.9, 0.14, -39.9, 0, 0.88);
		attachGlb(THREE, g, "/models/hide-seek/stool.glb", 769.4, 0.14, -42.2, 0, 1.0);
		attachGlb(THREE, g, "/models/hide-seek/stool.glb", 769.4, 0.14, -43.5, 0, 1.0);
		attachGlb(THREE, g, "/models/hide-seek/stool.glb", 769.4, 0.14, -44.8, 0, 1.0);
		attachGlb(THREE, g, "/models/hide-seek/sign-board.glb", 765.6, 0.14, -40.3, -Math.PI / 2, 0.95);
	}

	function buildMarketArea(THREE, root) {
		const g = new THREE.Group();
		g.name = "wb_area_market";
		root.add(g);

		const padMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.92 });
		addMesh(THREE, g, new THREE.BoxGeometry(13.0, 0.08, 9.0), padMat, 731.5, 0.04, -43.5);

		// 4 corner lamp posts + crisscrossing overhead warm string lights
		const corners = [[725.5, -47.5], [737.5, -47.5], [725.5, -39.5], [737.5, -39.5]];
		for (const [cx, cz] of corners) {
			addLanternPost(THREE, g, cx, cz, 3.6, 0xfef08a);
		}
		addStringLights(THREE, g, 725.5, 3.55, -47.5, 737.5, 3.55, -39.5, 11, 0xfef08a);
		addStringLights(THREE, g, 725.5, 3.55, -39.5, 737.5, 3.55, -47.5, 11, 0xfef08a);
		addStringLights(THREE, g, 725.5, 3.55, -47.5, 737.5, 3.55, -47.5, 10, 0xfda4af);
		addStringLights(THREE, g, 725.5, 3.55, -39.5, 737.5, 3.55, -39.5, 10, 0x7dd3fc);

		// 3 festive stalls in U-shape
		attachGlb(THREE, g, "/models/hide-seek/hotteok-stall.glb", 727.4, 0.08, -43.5, Math.PI / 2, 1.0);
		attachGlb(THREE, g, "/models/hide-seek/cake-stall.glb", 731.5, 0.08, -46.4, 0, 1.0);
		attachGlb(THREE, g, "/models/hide-seek/produce-stand.glb", 735.6, 0.08, -46.2, 0, 1.0);

		// Center café seating + festive decor
		attachGlb(THREE, g, "/models/hide-seek/city/parasol-table.glb", 732.2, 0.08, -42.2, 0, 0.95);
		attachGlb(THREE, g, "/models/hide-seek/cafe-chair.glb", 731.0, 0.08, -42.2, Math.PI / 2, 0.95);
		attachGlb(THREE, g, "/models/hide-seek/cafe-chair.glb", 733.4, 0.08, -42.2, -Math.PI / 2, 0.95);
		attachGlb(THREE, g, "/models/hide-seek/gift-box-stack.glb", 736.8, 0.08, -42.2, -0.3, 1.0);
		attachGlb(THREE, g, "/models/hide-seek/apple-crate.glb", 728.6, 0.08, -46.4, 0.2, 1.0);
		attachGlb(THREE, g, "/models/hide-seek/candy-pillar.glb", 726.0, 0.08, -40.3, 0, 0.9);
		attachGlb(THREE, g, "/models/hide-seek/candy-pillar.glb", 737.0, 0.08, -40.3, 0, 0.9);
		attachGlb(THREE, g, "/models/hide-seek/snowman-priest-lite.glb", 736.2, 0.08, -40.6, -Math.PI / 3, 0.95);
		attachGlb(THREE, g, "/models/hide-seek/sign-board.glb", 734.5, 0.08, -39.9, Math.PI / 4, 0.95);
	}

	function buildTotemPole(THREE, parent, x, z, eyeColor = 0xfbbf24) {
		const woodMat = new THREE.MeshStandardMaterial({ color: 0x6b4226, roughness: 0.88 });
		const darkMat = new THREE.MeshStandardMaterial({ color: 0x3b2314, roughness: 0.9 });
		const snowMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.85 });
		const eyeMat = new THREE.MeshBasicMaterial({ color: eyeColor });

		addMesh(THREE, parent, new THREE.CylinderGeometry(0.32, 0.38, 3.1, 8), woodMat, x, 1.55, z);
		addMesh(THREE, parent, new THREE.BoxGeometry(1.45, 0.16, 0.28), darkMat, x, 2.35, z);
		addMesh(THREE, parent, new THREE.SphereGeometry(0.08, 8, 8), eyeMat, x - 0.16, 2.6, z + 0.3);
		addMesh(THREE, parent, new THREE.SphereGeometry(0.08, 8, 8), eyeMat, x + 0.16, 2.6, z + 0.3);
		addMesh(THREE, parent, new THREE.ConeGeometry(0.45, 0.38, 8), snowMat, x, 3.25, z);
	}

	function buildShrineArea(THREE, root) {
		const g = new THREE.Group();
		g.name = "wb_area_shrine";
		root.add(g);

		const stoneMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.9 });
		const darkWood = new THREE.MeshStandardMaterial({ color: 0x7f1d1d, roughness: 0.82 });
		const snowMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.85 });
		const goldMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.55, roughness: 0.35 });

		// Flush stone shrine plaza
		addMesh(THREE, g, new THREE.BoxGeometry(9.0, 0.08, 9.0), stoneMat, 729.5, 0.04, -56.5);

		// Central timber belfry frame for the Great Wishing Bell
		for (const [px, pz] of [[728.0, -58.0], [731.0, -58.0], [728.0, -55.0], [731.0, -55.0]]) {
			addMesh(THREE, g, new THREE.BoxGeometry(0.26, 3.4, 0.26), darkWood, px, 1.7, pz);
		}
		addMesh(THREE, g, new THREE.BoxGeometry(3.8, 0.28, 3.8), darkWood, 729.5, 3.5, -56.5);
		addMesh(THREE, g, new THREE.ConeGeometry(3.0, 1.35, 4), darkWood, 729.5, 4.25, -56.5, 0, Math.PI / 4, 0);
		addMesh(THREE, g, new THREE.ConeGeometry(2.65, 0.45, 4), snowMat, 729.5, 4.78, -56.5, 0, Math.PI / 4, 0);
		addMesh(THREE, g, new THREE.SphereGeometry(0.22, 10, 10), goldMat, 729.5, 5.05, -56.5);

		// Great Bell suspended in center
		attachGlb(THREE, g, "/models/hide-seek/great-bell.glb", 729.5, 0.12, -56.5, 0, 1.05);

		// Flanking Werebeast Totem Pillars
		buildTotemPole(THREE, g, 726.3, -59.5, 0xfbbf24);
		buildTotemPole(THREE, g, 732.7, -59.5, 0x38bdf8);

		// Wishing Board (Ema Rack) with colorful hanging plaques
		addMesh(THREE, g, new THREE.BoxGeometry(2.2, 1.6, 0.16), darkWood, 726.8, 1.25, -54.0, 0, 0.5, 0);
		const emaColors = [0xfef08a, 0xfda4af, 0x7dd3fc, 0x86efac, 0xfdba74];
		for (let i = 0; i < 10; i++) {
			const row = Math.floor(i / 5);
			const col = i % 5;
			const lx = (col - 2) * 0.36;
			const ly = 1.5 - row * 0.45;
			const ema = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.3, 0.04), new THREE.MeshBasicMaterial({ color: emaColors[i % emaColors.length] }));
			ema.position.set(726.8 + Math.cos(0.5) * lx, ly, -54.0 - Math.sin(0.5) * lx + 0.1);
			ema.rotation.y = 0.5;
			g.add(ema);
		}

		// Lanterns & festive shrine props
		addLanternPost(THREE, g, 733.0, -53.2, 2.3, 0xfde68a);
		addLanternPost(THREE, g, 726.2, -53.0, 2.3, 0xfde68a);
		addLanternPost(THREE, g, 733.0, -59.8, 2.3, 0xfde68a);
		attachGlb(THREE, g, "/models/hide-seek/wreath-stand.glb", 732.4, 0.08, -54.6, -Math.PI / 2, 0.95);
		attachGlb(THREE, g, "/models/hide-seek/poinsettia-pot.glb", 727.8, 0.08, -53.0, 0, 1.0);
		attachGlb(THREE, g, "/models/hide-seek/poinsettia-pot.glb", 731.2, 0.08, -53.0, 0, 1.0);
	}

	function buildPlazaArea(THREE, root) {
		const g = new THREE.Group();
		g.name = "wb_area_plaza_open";
		root.add(g);

		const cx = 748.5;
		const cz = -48.5;

		// Flush compass medallion (NO walls, NO collision obstacles!)
		addMesh(THREE, g, new THREE.CylinderGeometry(2.9, 2.9, 0.03, 24), new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.9 }), cx, 0.015, cz);
		addMesh(THREE, g, new THREE.CylinderGeometry(2.1, 2.1, 0.035, 24), new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.85 }), cx, 0.018, cz);
		addMesh(THREE, g, new THREE.RingGeometry(1.1, 1.35, 24), new THREE.MeshBasicMaterial({ color: 0xfbbf24, side: THREE.DoubleSide }), cx, 0.04, cz, -Math.PI / 2, 0, 0);

		// 4 slim corner timber posts at the very outer corners holding high overhead string lights (y = 4.6m)
		const corners = [[745.1, -51.9], [751.9, -51.9], [745.1, -45.1], [751.9, -45.1]];
		const postMat = new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.9 });
		for (const [px, pz] of corners) {
			addMesh(THREE, g, new THREE.CylinderGeometry(0.08, 0.1, 4.6, 8), postMat, px, 2.3, pz);
			addMesh(THREE, g, new THREE.SphereGeometry(0.16, 8, 8), new THREE.MeshBasicMaterial({ color: 0xfef08a }), px, 4.68, pz);
		}
		addStringLights(THREE, g, 745.1, 4.55, -51.9, 751.9, 4.55, -45.1, 10, 0xfef08a);
		addStringLights(THREE, g, 745.1, 4.55, -45.1, 751.9, 4.55, -51.9, 10, 0xfef08a);

		// Gentle floating warm snow sparkles overhead
		for (let i = 0; i < 16; i++) {
			const sp = new THREE.Mesh(
				new THREE.SphereGeometry(0.07, 6, 6),
				new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? 0xfef08a : 0xe0f2fe, transparent: true, opacity: 0.78 })
			);
			const base = {
				x: cx + (Math.random() - 0.5) * 6.0,
				y: 2.6 + Math.random() * 2.1,
				z: cz + (Math.random() - 0.5) * 6.0,
				phase: Math.random() * Math.PI * 2
			};
			sp.position.set(base.x, base.y, base.z);
			g.add(sp);
			plazaSparkles.push({ mesh: sp, ...base });
		}
	}

	function clearBuildingBuff(silent = false) {
		if (!activeBuildingBuff) return;
		const prev = activeBuildingBuff;
		activeBuildingBuff = null;
		if (prev.auraGroup) {
			try {
				prev.auraGroup.removeFromParent();
				prev.auraGroup.traverse(o => {
					if (o.geometry) o.geometry.dispose();
					if (o.material) o.material.dispose();
				});
			} catch (_) {}
		}
		if (prev.heldToy) {
			try { window.spkmodSetHeldToy?.(""); } catch (_) {}
		}
		if (!silent) {
			showToast("Left the area — temporary item/effect faded.");
		}
	}

	function createAuraGroup(THREE, auraType) {
		const grp = new THREE.Group();
		grp.name = "spkmod_wb_player_aura";
		const particles = [];
		const colors = auraType === "onsen"
			? [0xe0f2fe, 0xffffff, 0x7dd3fc]
			: auraType === "tavern"
				? [0xf97316, 0xfbbf24, 0xfef08a]
				: auraType === "market"
					? [0xf472b6, 0xfde047, 0x4ade80, 0x38bdf8]
					: [0xfde047, 0xfbbf24, 0xffffff];
		const count = auraType === "onsen" ? 10 : 12;
		for (let i = 0; i < count; i++) {
			const c = colors[i % colors.length];
			const r = auraType === "onsen" ? 0.14 : 0.065;
			const m = new THREE.Mesh(
				new THREE.SphereGeometry(r, 7, 7),
				new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: auraType === "onsen" ? 0.45 : 0.85 })
			);
			const ang = (i / count) * Math.PI * 2;
			grp.add(m);
			particles.push({ mesh: m, ang, phase: Math.random() * Math.PI * 2, speed: 0.9 + Math.random() * 0.8 });
		}
		if (auraType === "shrine") {
			const halo = new THREE.Mesh(
				new THREE.TorusGeometry(0.55, 0.04, 8, 24),
				new THREE.MeshBasicMaterial({ color: 0xfde047, transparent: true, opacity: 0.8 })
			);
			halo.rotation.x = Math.PI / 2;
			halo.position.y = 0.12;
			grp.add(halo);
		}
		return { group: grp, particles };
	}

	function triggerInteractable(def) {
		const gs = getGs();
		const THREE = getThree();
		if (!gs?.scene || !gs?.playerContainer || !THREE) return;

		clearBuildingBuff(true);

		if (def.toy) {
			try { window.spkmodSetHeldToy?.(def.toy); } catch (_) {}
		}
		if (def.emote) {
			try { window.spkmodPlaySyncedEmote?.(def.emote); } catch (_) {}
		}
		if (def.sticker) {
			try { window.spkmodSendSticker?.(def.sticker); } catch (_) {}
		}
		if (def.tones) {
			try { window.spkmodPlayUiTone?.(def.tones, 0.1, 0.06); } catch (_) {}
		}
		if (def.ringBurst && villageGroup) {
			const ring = new THREE.Mesh(
				new THREE.TorusGeometry(0.5, 0.08, 8, 28),
				new THREE.MeshBasicMaterial({ color: 0xfde047, transparent: true, opacity: 0.9 })
			);
			ring.rotation.x = Math.PI / 2;
			ring.position.set(def.x, 1.1, def.z);
			villageGroup.add(ring);
			bellRingBursts.push({ mesh: ring, age: 0 });
		}

		const aura = createAuraGroup(THREE, def.auraType);
		const p = gs.playerContainer.position;
		aura.group.position.set(p.x, p.y, p.z);
		gs.scene.add(aura.group);

		activeBuildingBuff = {
			areaId: def.areaId,
			heldToy: def.toy || "",
			auraGroup: aura.group,
			auraParticles: aura.particles,
			auraType: def.auraType
		};

		const msg = def.fortune
			? FORTUNES[Math.floor(Math.random() * FORTUNES.length)]
			: def.toast;
		showToast(msg);
	}

	function disposeVillage() {
		clearBuildingBuff(true);
		hidePrompt();
		steamPuffs = [];
		smokePuffs = [];
		plazaSparkles = [];
		hearthFlames = [];
		bellRingBursts = [];
		onsenWaterMat = null;
		onsenWaterMesh = null;
		if (villageGroup) {
			try {
				villageGroup.removeFromParent();
				const disposed = new Set();
				villageGroup.traverse(o => {
					if (o.userData?.spkmodSharedGlb) return;
					if (o.geometry && !o.geometry.userData?.__spkmodPooled && !disposed.has(o.geometry)) {
						disposed.add(o.geometry);
						o.geometry.dispose();
					}
					if (o.material) {
						const mats = Array.isArray(o.material) ? o.material : [o.material];
						for (const m of mats) {
							if (!m || m.userData?.__spkmodPooled || disposed.has(m)) continue;
							disposed.add(m);
							if (m.map && !m.map.userData?.__spkmodPooled) m.map.dispose();
							m.dispose();
						}
					}
				});
			} catch (_) {}
			villageGroup = null;
			villageScene = null;
		}
	}

	function ensureBuilt() {
		const gs = getGs();
		const THREE = getThree();
		if (!gs?.scene || !THREE) return false;
		if (villageGroup && villageScene === gs.scene) return true;
		disposeVillage();
		villageGroup = new THREE.Group();
		villageGroup.name = "spkmod_werebeast_village";
		villageScene = gs.scene;
		gs.scene.add(villageGroup);

		buildOnsenArea(THREE, villageGroup);
		buildTavernArea(THREE, villageGroup);
		buildMarketArea(THREE, villageGroup);
		buildShrineArea(THREE, villageGroup);
		buildPlazaArea(THREE, villageGroup);
		return true;
	}

	function spawnAmbientPuff(THREE, list, x, y, z, colorHex, size, maxLife) {
		if (!villageGroup || list.length > 18) return;
		const m = new THREE.Mesh(
			new THREE.SphereGeometry(size, 6, 6),
			new THREE.MeshBasicMaterial({ color: colorHex, transparent: true, opacity: 0.42 })
		);
		m.position.set(x + (Math.random() - 0.5) * 1.4, y, z + (Math.random() - 0.5) * 1.4);
		villageGroup.add(m);
		list.push({ mesh: m, age: 0, maxLife });
	}

	function tick(ts) {
		animRaf = requestAnimationFrame(tick);
		if (!isInWerebeastVillage()) {
			if (villageGroup || activeBuildingBuff) disposeVillage();
			return;
		}
		if (!ensureBuilt()) return;
		const gs = getGs();
		const THREE = getThree();
		const t = ts * 0.001;

		// Animate hot spring water shimmer
		if (onsenWaterMat) {
			onsenWaterMat.emissiveIntensity = 0.48 + Math.sin(t * 2.2) * 0.14;
		}
		// Animate tavern hearth flames
		hearthFlames.forEach((f, idx) => {
			f.scale.y = 0.9 + Math.sin(t * 11 + idx * 1.7) * 0.18;
			f.scale.x = 0.94 + Math.cos(t * 9 + idx) * 0.08;
		});
		// Animate plaza sparkles
		for (const sp of plazaSparkles) {
			sp.mesh.position.y = sp.y + Math.sin(t * 1.4 + sp.phase) * 0.35;
		}
		// Spawn periodic onsen steam & tavern chimney smoke
		if (ts - lastAmbientSpawn > 520) {
			lastAmbientSpawn = ts;
			spawnAmbientPuff(THREE, steamPuffs, 770.4, 0.35, -56.0, 0xe0f2fe, 0.35, 3.0);
			spawnAmbientPuff(THREE, smokePuffs, 773.8, 4.3, -46.6, 0xcbd5e1, 0.28, 3.2);
		}
		for (let i = steamPuffs.length - 1; i >= 0; i--) {
			const pf = steamPuffs[i];
			pf.age += 0.016;
			pf.mesh.position.y += 0.014;
			pf.mesh.scale.addScalar(0.006);
			pf.mesh.material.opacity = Math.max(0, 0.38 * (1 - pf.age / pf.maxLife));
			if (pf.age >= pf.maxLife) {
				pf.mesh.removeFromParent();
				pf.mesh.geometry.dispose();
				pf.mesh.material.dispose();
				steamPuffs.splice(i, 1);
			}
		}
		for (let i = smokePuffs.length - 1; i >= 0; i--) {
			const pf = smokePuffs[i];
			pf.age += 0.016;
			pf.mesh.position.y += 0.018;
			pf.mesh.position.x += 0.004;
			pf.mesh.scale.addScalar(0.008);
			pf.mesh.material.opacity = Math.max(0, 0.35 * (1 - pf.age / pf.maxLife));
			if (pf.age >= pf.maxLife) {
				pf.mesh.removeFromParent();
				pf.mesh.geometry.dispose();
				pf.mesh.material.dispose();
				smokePuffs.splice(i, 1);
			}
		}
		// Animate wishing bell golden ring burst
		for (let i = bellRingBursts.length - 1; i >= 0; i--) {
			const b = bellRingBursts[i];
			b.age += 0.016;
			const s = 1 + b.age * 7.5;
			b.mesh.scale.set(s, s, 1);
			b.mesh.material.opacity = Math.max(0, 0.9 * (1 - b.age / 1.1));
			if (b.age >= 1.1) {
				b.mesh.removeFromParent();
				b.mesh.geometry.dispose();
				b.mesh.material.dispose();
				bellRingBursts.splice(i, 1);
			}
		}

		// Update player buff & auto-clear when leaving that building
		const p = gs.playerContainer?.position;
		if (p) {
			resolveWallCollisions(p);
			if (activeBuildingBuff) {
				if (!isPointInArea(p.x, p.z, activeBuildingBuff.areaId, GRACE_MARGIN_M)) {
					clearBuildingBuff(false);
				} else {
					activeBuildingBuff.auraGroup.position.set(p.x, p.y, p.z);
					const isOnsen = activeBuildingBuff.auraType === "onsen";
					for (const pt of activeBuildingBuff.auraParticles) {
						const ang = pt.ang + t * pt.speed;
						const rad = isOnsen ? 0.52 + Math.sin(t + pt.phase) * 0.14 : 0.65;
						pt.mesh.position.set(
							Math.cos(ang) * rad,
							isOnsen ? 0.3 + ((t * 0.6 + pt.phase) % 1.2) : 0.55 + Math.sin(t * 2.4 + pt.phase) * 0.35,
							Math.sin(ang) * rad
						);
					}
				}
			}

			// Find nearest interactable in range
			let best = null;
			let bestD = Infinity;
			for (const def of INTERACTABLES) {
				const d = Math.hypot(p.x - def.x, p.z - def.z);
				if (d <= def.radius && d < bestD) {
					bestD = d;
					best = def;
				}
			}
			if (best) {
				activeInteractable = best;
				const el = ensurePromptEl();
				if (el) {
					el.textContent = best.prompt;
					el.style.display = "inline-flex";
				}
			} else {
				hidePrompt();
			}
		}
	}

	window.addEventListener("keydown", (e) => {
		if (e.code !== "KeyF" || e.repeat || e.ctrlKey || e.altKey || e.metaKey) return;
		const tag = document.activeElement?.tagName;
		if (tag === "INPUT" || tag === "TEXTAREA" || document.activeElement?.isContentEditable) return;
		if (!isInWerebeastVillage() || !activeInteractable) return;
		e.preventDefault();
		triggerInteractable(activeInteractable);
	});

	if (!animRaf) animRaf = requestAnimationFrame(tick);

	return {
		isInWerebeastVillage,
		clearBuildingBuff,
		disposeVillage,
		getActiveBuff: () => activeBuildingBuff ? { areaId: activeBuildingBuff.areaId, heldToy: activeBuildingBuff.heldToy } : null
	};
})();
