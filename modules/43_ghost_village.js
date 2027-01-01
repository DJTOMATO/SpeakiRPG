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
const spkmodGhostVillage = (() => {
	"use strict";

	const GHOST_ZONE_ID = 304;
	const GRACE_MARGIN_M = 1.3;
	const LANTERN_COOLDOWN_MS = 6000;

	// Zone 304 (Ghost Swamp / Ghost Village) bounds across the 4 approved plots:
	// #2 Ghost Disco Dance Club (beside Great Marsh Tree)
	// #3 Riverside Ghost Pier & Bonfire (along deep river)
	// #4 Spectral Teahouse / Ghost Café (SW open pad)
	// #5 Lively Center Plaza (open-air walk-through boulevard, zero walls)
	const AREA_BOUNDS = {
		disco: [{ minX: 671, maxX: 685, minZ: -815, maxZ: -805 }],
		pier: [{ minX: 674, maxX: 688, minZ: -834, maxZ: -825 }],
		cafe: [{ minX: 622, maxX: 635, minZ: -815, maxZ: -806 }],
		plaza: [{ minX: 645, maxX: 665, minZ: -825, maxZ: -815 }]
	};

	// Per-area scenic camera views (same onBeforeRender preset pattern as Concert Hall & Werebeast Village)
	const AREA_CAMERAS = {
		disco: {
			labelKey: "gvCamAreaDisco",
			presets: [
				{ id: "disco_overview", labelKey: "gvCamDiscoOverview", pos: [667.4, 5.4, -818.6], lookAt: [678.0, 1.3, -809.6] },
				{ id: "disco_dj", labelKey: "gvCamDiscoDj", pos: [678.0, 2.35, -814.1], lookAt: [678.0, 1.45, -806.1] },
				{ id: "disco_floor", labelKey: "gvCamDiscoFloor", pos: [671.8, 2.1, -810.2], lookAt: [678.2, 1.0, -809.6] },
				{ id: "disco_vip", labelKey: "gvCamDiscoVip", pos: [679.2, 2.35, -813.8], lookAt: [673.4, 0.9, -810.5] }
			]
		},
		pier: {
			labelKey: "gvCamAreaPier",
			presets: [
				{ id: "pier_bonfire", labelKey: "gvCamPierBonfire", pos: [674.8, 2.8, -824.2], lookAt: [681.0, 0.9, -830.2] },
				{ id: "pier_river", labelKey: "gvCamPierRiver", pos: [681.0, 2.4, -826.2], lookAt: [681.0, 0.7, -838.5] }
			]
		},
		cafe: {
			labelKey: "gvCamAreaCafe",
			presets: [
				{ id: "cafe_front", labelKey: "gvCamCafeFront", pos: [635.6, 2.8, -810.5], lookAt: [625.8, 1.15, -810.5] },
				{ id: "cafe_bar", labelKey: "gvCamCafeBar", pos: [629.5, 2.15, -814.1], lookAt: [624.8, 1.05, -809.8] }
			]
		},
		plaza: {
			labelKey: "gvCamAreaPlaza",
			presets: [
				{ id: "plaza_wide", labelKey: "gvCamPlazaWide", pos: [655.0, 7.6, -808.0], lookAt: [655.0, 0.8, -822.0] }
			]
		}
	};

	// Solid AABB colliders (zero colliders on sittable sofas/benches/stools so nobody gets pinched!)
	const SOLID_WALLS = [
		// Plot #2: Ghost Disco Dance Club
		{ minX: 675.0, maxX: 681.0, minZ: -807.2, maxZ: -805.2 }, // Elevated DJ booth & back arch
		{ minX: 673.4, maxX: 675.0, minZ: -807.0, maxZ: -805.4 }, // West speaker tower
		{ minX: 681.0, maxX: 682.6, minZ: -807.0, maxZ: -805.4 }, // East speaker tower
		{ minX: 671.6, maxX: 672.4, minZ: -814.6, maxZ: -813.8 }, // Corner truss SW
		{ minX: 683.6, maxX: 684.4, minZ: -814.6, maxZ: -813.8 }, // Corner truss SE
		{ minX: 671.6, maxX: 672.4, minZ: -806.2, maxZ: -805.4 }, // Corner truss NW
		{ minX: 683.6, maxX: 684.4, minZ: -806.2, maxZ: -805.4 }, // Corner truss NE
		{ minX: 673.3, maxX: 674.2, minZ: -811.4, maxZ: -809.6 }, // West VIP cocktail table
		{ minX: 681.8, maxX: 682.7, minZ: -811.4, maxZ: -809.6 }, // East VIP cocktail table

		// Plot #3: Riverside Ghost Pier & Bonfire (north launch gap X:679.6..682.4 stays open)
		{ minX: 674.2, maxX: 679.6, minZ: -834.0, maxZ: -833.4 }, // North river railing west
		{ minX: 682.4, maxX: 687.8, minZ: -834.0, maxZ: -833.4 }, // North river railing east
		{ minX: 680.1, maxX: 681.9, minZ: -830.4, maxZ: -828.6 }, // Spectral bonfire pit

		// Plot #4: Spectral Teahouse / Ghost Café
		{ minX: 622.4, maxX: 622.9, minZ: -814.8, maxZ: -806.2 }, // West back wall
		{ minX: 622.5, maxX: 634.5, minZ: -814.9, maxZ: -814.5 }, // North perimeter railing
		{ minX: 622.5, maxX: 634.5, minZ: -806.5, maxZ: -806.1 }, // South perimeter railing
		{ minX: 624.85, maxX: 626.05, minZ: -812.88, maxZ: -808.12 }, // Potion/Boba bar counter (open ends for access behind bar)
		{ minX: 628.8, maxX: 630.2, minZ: -813.2, maxZ: -811.8 }, // North cafe table
		{ minX: 628.8, maxX: 630.2, minZ: -809.2, maxZ: -807.8 }, // South cafe table
		{ minX: 642.4, maxX: 644.6, minZ: -822.1, maxZ: -820.9 }  // Shoreline plaza wishing board
	];

	const VIBES = {
		neon: {
			labelKey: "gvVibeNeon",
			deck: 0x1f1933,
			trim: 0xec4899,
			trimAlt: 0x38bdf8,
			truss: 0x2d2a4a,
			sofa: 0x6d28d9,
			sofaBack: 0x4c1d95,
			rope: 0xf43f5e,
			tiles: [0xec4899, 0xa855f7, 0x38bdf8, 0xfacc15, 0x22d3ee],
			eq: [0x22d3ee, 0xa855f7, 0xec4899, 0xfde047],
			beams: [0xec4899, 0x38bdf8, 0xa855f7, 0xfacc15],
			spark: 0xfef08a
		},
		ghost: {
			labelKey: "gvVibeGhost",
			deck: 0x13222e,
			trim: 0x2dd4bf,
			trimAlt: 0xa78bfa,
			truss: 0x1e3a4c,
			sofa: 0x0f766e,
			sofaBack: 0x115e59,
			rope: 0x5eead4,
			tiles: [0x2dd4bf, 0x34d399, 0x818cf8, 0x38bdf8, 0xc084fc],
			eq: [0x5eead4, 0x34d399, 0x38bdf8, 0xa78bfa],
			beams: [0x2dd4bf, 0x818cf8, 0x34d399, 0xc084fc],
			spark: 0x99f6e4
		},
		sunset: {
			labelKey: "gvVibeSunset",
			deck: 0x2d182b,
			trim: 0xfb923c,
			trimAlt: 0xf472b6,
			truss: 0x4a253c,
			sofa: 0xbe123c,
			sofaBack: 0x881337,
			rope: 0xfbbf24,
			tiles: [0xfb7185, 0xfb923c, 0xfacc15, 0xf472b6, 0xc084fc],
			eq: [0xfde047, 0xfb923c, 0xfb7185, 0xe879f9],
			beams: [0xfb923c, 0xf472b6, 0xfacc15, 0xc084fc],
			spark: 0xfde68a
		}
	};
	const VIBE_ORDER = ["neon", "ghost", "sunset"];


	const DISCO_DANCES = ["vanilla_dance", "wota"];
	const INTERACTABLES = [
		// Plot #2: Ghost Disco Dance Club
		{
			id: "disco_dj", areaId: "disco", x: 678.0, z: -807.5, radius: 1.85,
			promptKey: "gvPromptDiscoDj", toastKey: "", toy: "", cycleVibe: true, tones: [523, 659, 784, 1046]
		},
		{
			id: "disco_floor", areaId: "disco", x: 678.0, z: -810.6, radius: 2.15,
			promptKey: "gvPromptDiscoFloor", toastKey: "gvToastDiscoFloor", toy: "", cycleDance: true, tones: [440, 554, 659]
		},
		{
			id: "disco_glowstick", areaId: "disco", x: 675.4, z: -807.6, radius: 1.55,
			promptKey: "gvPromptDiscoGlowstick", toastKey: "gvToastDiscoGlowstick", toy: "glowstick", tones: [587, 784, 1046]
		},
		{
			id: "disco_vip_w1", areaId: "disco", x: 672.65, z: -811.6, radius: 0.95,
			promptKey: "gvPromptDiscoVip", toastKey: "gvToastDiscoVip", toy: "", emote: "sit",
			snapPos: { x: 672.65, z: -811.6, yaw: Math.PI / 2, seatY: 0.22 }
		},
		{
			id: "disco_vip_w2", areaId: "disco", x: 672.65, z: -810.5, radius: 0.95,
			promptKey: "gvPromptDiscoVip", toastKey: "gvToastDiscoVip", toy: "", emote: "sit",
			snapPos: { x: 672.65, z: -810.5, yaw: Math.PI / 2, seatY: 0.22 }
		},
		{
			id: "disco_vip_w3", areaId: "disco", x: 672.65, z: -809.4, radius: 0.95,
			promptKey: "gvPromptDiscoVip", toastKey: "gvToastDiscoVip", toy: "", emote: "sit",
			snapPos: { x: 672.65, z: -809.4, yaw: Math.PI / 2, seatY: 0.22 }
		},
		{
			id: "disco_vip_e1", areaId: "disco", x: 683.35, z: -811.6, radius: 0.95,
			promptKey: "gvPromptDiscoVip", toastKey: "gvToastDiscoVip", toy: "", emote: "sit",
			snapPos: { x: 683.35, z: -811.6, yaw: -Math.PI / 2, seatY: 0.22 }
		},
		{
			id: "disco_vip_e2", areaId: "disco", x: 683.35, z: -810.5, radius: 0.95,
			promptKey: "gvPromptDiscoVip", toastKey: "gvToastDiscoVip", toy: "", emote: "sit",
			snapPos: { x: 683.35, z: -810.5, yaw: -Math.PI / 2, seatY: 0.22 }
		},
		{
			id: "disco_vip_e3", areaId: "disco", x: 683.35, z: -809.4, radius: 0.95,
			promptKey: "gvPromptDiscoVip", toastKey: "gvToastDiscoVip", toy: "", emote: "sit",
			snapPos: { x: 683.35, z: -809.4, yaw: -Math.PI / 2, seatY: 0.22 }
		},

		// Plot #3: Riverside Ghost Pier & Bonfire
		{
			id: "pier_bonfire", areaId: "pier", x: 681.0, z: -829.5, radius: 1.85,
			promptKey: "gvPromptPierBonfire", toastKey: "gvToastPierBonfire", toy: "", tones: [330, 440, 587]
		},
		{
			id: "pier_lantern", areaId: "pier", x: 681.0, z: -833.7, radius: 1.15,
			promptKey: "gvPromptPierLantern", toastKey: "gvToastPierLantern", toy: "ghost_lantern", launchLantern: true, tones: [494, 659, 784]
		},
		{
			id: "pier_bench_w1", areaId: "pier", x: 677.6, z: -830.15, radius: 0.9,
			promptKey: "gvPromptPierBench", toastKey: "gvToastPierBench", toy: "", emote: "sit",
			snapPos: { x: 677.6, z: -830.15, yaw: Math.PI / 2, seatY: 0.20 }
		},
		{
			id: "pier_bench_w2", areaId: "pier", x: 677.6, z: -828.85, radius: 0.9,
			promptKey: "gvPromptPierBench", toastKey: "gvToastPierBench", toy: "", emote: "sit",
			snapPos: { x: 677.6, z: -828.85, yaw: Math.PI / 2, seatY: 0.20 }
		},
		{
			id: "pier_bench_s1", areaId: "pier", x: 680.3, z: -826.6, radius: 0.9,
			promptKey: "gvPromptPierBench", toastKey: "gvToastPierBench", toy: "", emote: "sit",
			snapPos: { x: 680.3, z: -826.6, yaw: Math.PI, seatY: 0.20 }
		},
		{
			id: "pier_bench_s2", areaId: "pier", x: 681.7, z: -826.6, radius: 0.9,
			promptKey: "gvPromptPierBench", toastKey: "gvToastPierBench", toy: "", emote: "sit",
			snapPos: { x: 681.7, z: -826.6, yaw: Math.PI, seatY: 0.20 }
		},
		{
			id: "pier_bench_e1", areaId: "pier", x: 684.4, z: -830.15, radius: 0.9,
			promptKey: "gvPromptPierBench", toastKey: "gvToastPierBench", toy: "", emote: "sit",
			snapPos: { x: 684.4, z: -830.15, yaw: -Math.PI / 2, seatY: 0.20 }
		},
		{
			id: "pier_bench_e2", areaId: "pier", x: 684.4, z: -828.85, radius: 0.9,
			promptKey: "gvPromptPierBench", toastKey: "gvToastPierBench", toy: "", emote: "sit",
			snapPos: { x: 684.4, z: -828.85, yaw: -Math.PI / 2, seatY: 0.20 }
		},

		// Plot #4: Spectral Teahouse / Ghost Café
		{
			id: "cafe_boba", areaId: "cafe", x: 626.5, z: -809.6, radius: 1.55,
			promptKey: "gvPromptCafeBoba", toastKey: "gvToastCafeBoba", toy: "ectoplasm_boba", tones: [523, 659, 880]
		},
		{
			id: "cafe_lantern", areaId: "cafe", x: 626.5, z: -811.8, radius: 1.55,
			promptKey: "gvPromptCafeLantern", toastKey: "gvToastCafeLantern", toy: "ghost_lantern", tones: [494, 659, 784]
		},
		{
			id: "cafe_stool_1", areaId: "cafe", x: 628.25, z: -812.5, radius: 1.2,
			promptKey: "gvPromptCafeStool", toastKey: "gvToastCafeStool", toy: "", emote: "sit",
			snapPos: { x: 628.25, z: -812.5, yaw: Math.PI / 2, seatY: 0.16 }
		},
		{
			id: "cafe_stool_2", areaId: "cafe", x: 630.75, z: -812.5, radius: 1.2,
			promptKey: "gvPromptCafeStool", toastKey: "gvToastCafeStool", toy: "", emote: "sit",
			snapPos: { x: 630.75, z: -812.5, yaw: -Math.PI / 2, seatY: 0.16 }
		},
		{
			id: "cafe_stool_3", areaId: "cafe", x: 628.25, z: -808.5, radius: 1.2,
			promptKey: "gvPromptCafeStool", toastKey: "gvToastCafeStool", toy: "", emote: "sit",
			snapPos: { x: 628.25, z: -808.5, yaw: Math.PI / 2, seatY: 0.16 }
		},
		{
			id: "cafe_stool_4", areaId: "cafe", x: 630.75, z: -808.5, radius: 1.2,
			promptKey: "gvPromptCafeStool", toastKey: "gvToastCafeStool", toy: "", emote: "sit",
			snapPos: { x: 630.75, z: -808.5, yaw: -Math.PI / 2, seatY: 0.16 }
		},
		{
			id: "cafe_wishing_board", areaId: "cafe", x: 643.5, z: -820.5, radius: 1.65,
			promptKey: "wbPromptShrineWish", toastKey: "", toy: "", wishBoard: true
		}
	];

	function getActiveLang() {
		try {
			return (typeof spkmodLang !== "undefined" && spkmodLang)
				|| (typeof currentLanguage !== "undefined" && currentLanguage)
				|| localStorage.getItem("spkmod-lang")
				|| "en";
		} catch (_) {
			return "en";
		}
	}

	function tGv(key, vars = null) {
		let str = key;
		try {
			if (typeof tCustom === "function") str = tCustom(key, key);
		} catch (_) {}
		if (vars) {
			for (const [k, v] of Object.entries(vars)) str = str.replace(new RegExp(`\\{${k}\\}`, "g"), String(v));
		}
		return str;
	}

	let gvGroup = null;
	let gvScene = null;
	let animRaf = 0;
	let promptEl = null;
	let activeInteractable = null;
	let activeBuildingBuff = null;
	let activeSeat = null;
	const seatedVisualBaseY = new WeakMap();
	let didSuppressAura = false;

	// Live Disco refs
	let discoVibeIdx = 0;
	let discoDanceIdx = 0;
	let discoTiles = []; // { mesh, mat, ix, iz }
	let eqBars = [];     // { mesh, mat, idx }
	let discoBallGrp = null;
	let discoBallRayMat = null;
	let discoBallHaloMat = null;
	let discoTurntables = [];
	let discoWoofers = []; // { mesh, mat, baseScale, isAlt }
	let discoBeams = [];   // { pivot, mat, idx }
	let discoTrimMats = []; // { mat, isAlt }
	let discoSofaMats = []; // { mat, isBack }
	let discoRopeMats = [];
	let discoSparkles = [];

	// Pier & Plaza refs
	let bonfireFlames = [];
	let wispPuffs = [];
	let riverLanterns = []; // { grp, x, z, age, maxLife, phase }
	let lastLanternLaunchAt = 0;
	let plazaWisps = [];
	let sharedWispGeo = null;
	let ledFrameParity = 0;
	let lastAmbientSpawn = 0;
	let lastLangSeen = "";
	let gvNameplates = [];
	let lastGvNameplateLang = "";
	let gvWishScroll = null;

	function drawGvNameplate(entry) {
		const { canvas, labelKey, tex } = entry;
		const ctx = canvas.getContext("2d");
		if (!ctx) return;
		ctx.clearRect(0, 0, canvas.width, canvas.height);
		const text = tGv(labelKey);
		ctx.font = "800 34px Pretendard, system-ui, sans-serif";
		const metrics = ctx.measureText(text);
		const pillW = Math.min(492, Math.max(180, Math.ceil(metrics.width) + 56));
		const pillH = 66;
		const px = Math.round((canvas.width - pillW) / 2);
		const py = Math.round((canvas.height - pillH) / 2);
		const r = 33;

		ctx.beginPath();
		ctx.moveTo(px + r, py);
		ctx.lineTo(px + pillW - r, py);
		ctx.quadraticCurveTo(px + pillW, py, px + pillW, py + r);
		ctx.lineTo(px + pillW, py + pillH - r);
		ctx.quadraticCurveTo(px + pillW, py + pillH, px + pillW - r, py + pillH);
		ctx.lineTo(px + r, py + pillH);
		ctx.quadraticCurveTo(px, py + pillH, px, py + pillH - r);
		ctx.lineTo(px, py + r);
		ctx.quadraticCurveTo(px, py, px + r, py);
		ctx.closePath();

		ctx.fillStyle = "rgba(18, 12, 34, 0.88)";
		ctx.fill();
		ctx.lineWidth = 4;
		ctx.strokeStyle = "#a78bfa";
		ctx.stroke();

		ctx.textAlign = "center";
		ctx.textBaseline = "middle";
		ctx.shadowColor = "rgba(0,0,0,0.85)";
		ctx.shadowBlur = 6;
		ctx.fillStyle = "#f5f3ff";
		ctx.fillText(text, canvas.width / 2, canvas.height / 2 + 1, pillW - 36);
		if (tex) tex.needsUpdate = true;
	}

	function createGvNameplate(THREE, parent, x, y, z, labelKey, phase = 0) {
		const canvas = document.createElement("canvas");
		canvas.width = 512;
		canvas.height = 96;
		const tex = new THREE.CanvasTexture(canvas);
		const entry = { canvas, tex, labelKey, baseY: y, phase, sprite: null };
		drawGvNameplate(entry);
		const mat = new THREE.SpriteMaterial({
			map: tex,
			transparent: true,
			depthTest: false,
			depthWrite: false
		});
		const sprite = new THREE.Sprite(mat);
		sprite.name = `spkmod_gv_nameplate_${labelKey}`;
		sprite.userData = { spkmodSkipNametagClear: true };
		sprite.scale.set(2.25, 0.42, 1);
		sprite.position.set(x, y, z);
		sprite.renderOrder = 12;
		sprite.raycast = NOOP_RAYCAST;
		parent.add(sprite);
		entry.sprite = sprite;
		gvNameplates.push(entry);
		return sprite;
	}

	function refreshGvNameplates() {
		lastGvNameplateLang = getActiveLang();
		for (const entry of gvNameplates) drawGvNameplate(entry);
	}

	if (typeof spkmodI18nRenderers !== "undefined" && Array.isArray(spkmodI18nRenderers)) {
		spkmodI18nRenderers.push(() => {
			lastLangSeen = "";
			lastCamUiSig = "";
			refreshGvNameplates();
			if (activeInteractable && promptEl && promptEl.style.display !== "none") {
				promptEl.textContent = tGv(activeInteractable.promptKey);
			}
		});
	}

	// Camera state
	let camActiveArea = null;
	let camPresetIdx = 0;
	let camHookedScene = null;
	let camCurrPos = null;
	let camCurrLook = null;
	let camBarEl = null;
	let camMainBtn = null;
	let camExitBtn = null;
	let lastCamUiSig = "";

	function getGs() {
		return typeof gameState !== "undefined" ? gameState : window.gameState;
	}

	function getThree() {
		return (typeof spkmodGetThreeIfReady === "function" ? spkmodGetThreeIfReady() : null) || window.THREE || null;
	}

	function isInGhostVillage() {
		const gs = getGs();
		return !!(gs && Number(gs.zoneId) === GHOST_ZONE_ID && gs.scene);
	}

	function isPointInArea(x, z, areaId, margin = 0) {
		const rects = AREA_BOUNDS[areaId];
		if (!rects) return false;
		for (const r of rects) {
			if (x >= r.minX - margin && x <= r.maxX + margin && z >= r.minZ - margin && z <= r.maxZ + margin) return true;
		}
		return false;
	}

	function isInAnyBuilding(x, z) {
		return isPointInArea(x, z, "disco", 0.3)
			|| isPointInArea(x, z, "pier", 0.3)
			|| isPointInArea(x, z, "cafe", 0.3);
	}

	function getPlayerAreaId(x, z, margin = 0.6) {
		for (const areaId of ["disco", "pier", "cafe", "plaza"]) {
			if (isPointInArea(x, z, areaId, margin)) return areaId;
		}
		return null;
	}

	const NOOP_RAYCAST = () => {};

	function optimizeStaticArea(THREE, areaRoot, excludeSet) {
		if (!THREE || !areaRoot || !THREE.BufferGeometry || !THREE.BufferAttribute || !THREE.Matrix3 || !THREE.Matrix4) return;
		const buckets = new Map();
		const singles = [];
		const collect = (node) => {
			if (!node || !node.children) return;
			for (let i = 0; i < node.children.length; i++) {
				const c = node.children[i];
				if (!c || excludeSet.has(c) || c.userData?.spkmodEasterEggId) continue;
				if (c.isMesh) {
					const m = c.material;
					const canMerge = !c.isSkinnedMesh && !c.isInstancedMesh
						&& !c.userData?.spkmodSharedGlb
						&& !c.userData?.spkmodEasterEggId
						&& c.geometry?.attributes?.position && c.geometry?.attributes?.normal
						&& m && !Array.isArray(m) && !m.map
						&& !excludeSet.has(m);
					if (canMerge) {
						const sig = `${m.type}|${m.color?.getHex?.() ?? 0}|${m.roughness ?? -1}|${m.metalness ?? -1}|${m.emissive?.getHex?.() ?? 0}|${m.emissiveIntensity ?? 0}|${m.opacity ?? 1}|${!!m.transparent}|${m.side ?? 0}|${m.depthWrite !== false}|${c.renderOrder || 0}`;
						let entry = buckets.get(sig);
						if (!entry) { entry = { mat: m, meshes: [], renderOrder: c.renderOrder || 0 }; buckets.set(sig, entry); }
						entry.meshes.push(c);
					} else {
						singles.push(c);
					}
				}
				if (c.children && c.children.length > 0) collect(c);
			}
		};
		collect(areaRoot);
		areaRoot.updateMatrixWorld(true);
		const invRoot = areaRoot.matrixWorld.clone().invert();
		const relMat = new THREE.Matrix4();
		const normMat = new THREE.Matrix3();
		const vPos = new THREE.Vector3();
		const vNorm = new THREE.Vector3();

		for (const entry of buckets.values()) {
			if (entry.meshes.length < 2) {
				const only = entry.meshes[0];
				only.raycast = NOOP_RAYCAST;
				only.matrixAutoUpdate = false;
				only.updateMatrix();
				continue;
			}
			let totalVerts = 0;
			const valid = [];
			for (const ms of entry.meshes) {
				const g = ms.geometry;
				const cnt = g.index ? g.index.count : g.attributes.position.count;
				if (cnt >= 3 && cnt % 3 === 0) { totalVerts += cnt; valid.push(ms); }
			}
			if (valid.length < 2 || totalVerts < 3) continue;

			const positions = new Float32Array(totalVerts * 3);
			const normals = new Float32Array(totalVerts * 3);
			let off = 0;
			const mergedFrom = [];
			for (const ms of valid) {
				relMat.multiplyMatrices(invRoot, ms.matrixWorld);
				const det = relMat.determinant();
				if (!Number.isFinite(det) || Math.abs(det) < 1e-10) continue;
				const flip = det < 0;
				normMat.getNormalMatrix(relMat);
				const g = ms.geometry;
				const posAttr = g.attributes.position;
				const normAttr = g.attributes.normal;
				const idx = g.index;
				const cnt = idx ? idx.count : posAttr.count;
				for (let t = 0; t < cnt; t += 3) {
					const i0 = idx ? idx.getX(t) : t;
					const i1 = idx ? idx.getX(flip ? t + 2 : t + 1) : (flip ? t + 2 : t + 1);
					const i2 = idx ? idx.getX(flip ? t + 1 : t + 2) : (flip ? t + 1 : t + 2);
					for (let k = 0; k < 3; k++) {
						const vi = k === 0 ? i0 : (k === 1 ? i1 : i2);
						vPos.set(posAttr.getX(vi), posAttr.getY(vi), posAttr.getZ(vi)).applyMatrix4(relMat);
						vNorm.set(normAttr.getX(vi), normAttr.getY(vi), normAttr.getZ(vi)).applyMatrix3(normMat).normalize();
						positions[off] = vPos.x; positions[off + 1] = vPos.y; positions[off + 2] = vPos.z;
						normals[off] = vNorm.x; normals[off + 1] = vNorm.y; normals[off + 2] = vNorm.z;
						off += 3;
					}
				}
				mergedFrom.push(ms);
			}
			if (mergedFrom.length < 2 || off < 9) continue;
			const mergedGeo = new THREE.BufferGeometry();
			mergedGeo.setAttribute("position", new THREE.BufferAttribute(off === positions.length ? positions : positions.subarray(0, off), 3));
			mergedGeo.setAttribute("normal", new THREE.BufferAttribute(off === normals.length ? normals : normals.subarray(0, off), 3));
			mergedGeo.computeBoundingSphere();

			const mergedMesh = new THREE.Mesh(mergedGeo, entry.mat);
			mergedMesh.name = "gv_static_merged";
			mergedMesh.renderOrder = entry.renderOrder;
			mergedMesh.raycast = NOOP_RAYCAST;
			mergedMesh.frustumCulled = true;
			mergedMesh.matrixAutoUpdate = false;
			mergedMesh.updateMatrix();
			areaRoot.add(mergedMesh);

			for (const ms of mergedFrom) {
				if (ms.parent) ms.parent.remove(ms);
				try { ms.geometry?.dispose?.(); } catch (_) {}
				if (ms.material && ms.material !== entry.mat) {
					try { ms.material.dispose?.(); } catch (_) {}
				}
			}
		}

		for (const s of singles) {
			if (!s.userData?.spkmodSharedGlb) {
				s.raycast = NOOP_RAYCAST;
				s.matrixAutoUpdate = false;
				s.updateMatrix();
			}
		}
	}

	function addMesh(THREE, parent, geo, mat, x, y, z, rx = 0, ry = 0, rz = 0) {
		const m = new THREE.Mesh(geo, mat);
		m.position.set(x, y, z);
		if (rx || ry || rz) m.rotation.set(rx, ry, rz);
		parent.add(m);
		return m;
	}

	function addStringLights(THREE, parent, x1, y1, z1, x2, y2, z2, count = 8, colors = [0x2dd4bf, 0xa855f7, 0xfef08a]) {
		const ropeMat = new THREE.MeshBasicMaterial({ color: 0x2e2442 });
		const sag = 0.38;
		for (let i = 0; i <= count; i++) {
			const t = i / count;
			const x = x1 + (x2 - x1) * t;
			const z = z1 + (z2 - z1) * t;
			const y = y1 + (y2 - y1) * t - Math.sin(t * Math.PI) * sag;
			if (i > 0 && i < count) {
				const bMat = new THREE.MeshBasicMaterial({ color: colors[i % colors.length] });
				addMesh(THREE, parent, new THREE.SphereGeometry(0.085, 8, 8), bMat, x, y, z);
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

	function createEmoteArtworkPlane(THREE, emoteName, fallbackUrl, width, height) {
		let url = fallbackUrl;
		try {
			const catalogs = [
				window.lunCustomEmojis,
				window.lunTrickcalEmojis,
				window.lunTrickcal2Emojis,
				window.lunTrickcal3Emojis,
				window.lunTrickcal4Emojis,
				window.lunTrickcal5Emojis
			];
			for (const cat of catalogs) {
				if (cat && typeof cat[emoteName] === "string" && cat[emoteName]) {
					url = cat[emoteName];
					break;
				}
			}
		} catch (_) {}
		const loader = new THREE.TextureLoader();
		if (typeof loader.setCrossOrigin === "function") loader.setCrossOrigin("anonymous");
		const tex = loader.load(url);
		if (THREE.SRGBColorSpace && "colorSpace" in tex) tex.colorSpace = THREE.SRGBColorSpace;
		const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, side: THREE.DoubleSide });
		return new THREE.Mesh(new THREE.PlaneGeometry(width, height), mat);
	}

	function applyVibeColors() {
		const v = VIBES[VIBE_ORDER[discoVibeIdx]] || VIBES.neon;
		for (const item of discoTrimMats) item.mat.color.setHex(item.isAlt ? v.trimAlt : v.trim);
		for (const item of discoSofaMats) item.mat.color.setHex(item.isBack ? v.sofaBack : v.sofa);
		for (const m of discoRopeMats) m.color.setHex(v.rope);
		for (const w of discoWoofers) w.mat.color.setHex(w.isAlt ? v.trimAlt : v.trim);
		for (const b of discoBeams) b.mat.color.setHex(v.beams[b.idx % v.beams.length]);
		for (const eq of eqBars) eq.mat.color.setHex(v.eq[eq.idx % v.eq.length]);
	}

	function buildDiscoArea(THREE, root) {
		const g = new THREE.Group();
		g.name = "gv_area_disco";
		root.add(g);

		const v = VIBES[VIBE_ORDER[discoVibeIdx]];
		const cx = 678.0, cz = -810.0;

		// Raised club deck (14 x 10m centered inside Plot #2)
		const deckMat = new THREE.MeshStandardMaterial({ color: v.deck, roughness: 0.72, metalness: 0.2 });
		addMesh(THREE, g, new THREE.BoxGeometry(13.8, 0.18, 9.8), deckMat, cx, 0.09, cz);

		// Neon perimeter trim strips
		const trimMat = new THREE.MeshBasicMaterial({ color: v.trim });
		const trimAltMat = new THREE.MeshBasicMaterial({ color: v.trimAlt });
		discoTrimMats.push({ mat: trimMat, isAlt: false }, { mat: trimAltMat, isAlt: true });
		addMesh(THREE, g, new THREE.BoxGeometry(13.9, 0.08, 0.1), trimMat, cx, 0.16, cz - 4.92);
		addMesh(THREE, g, new THREE.BoxGeometry(13.9, 0.08, 0.1), trimAltMat, cx, 0.16, cz + 4.92);
		addMesh(THREE, g, new THREE.BoxGeometry(0.1, 0.08, 9.9), trimAltMat, cx - 6.92, 0.16, cz);
		addMesh(THREE, g, new THREE.BoxGeometry(0.1, 0.08, 9.9), trimMat, cx + 6.92, 0.16, cz);

		// 8x8 Animated LED Dance Floor (centered at X:678.0, Z:-810.6)
		const N = 8, tile = 0.76, gap = 0.04, step = tile + gap;
		const floorCx = 678.0, floorCz = -810.6;
		const tileGeo = new THREE.BoxGeometry(tile, 0.04, tile);
		for (let ix = 0; ix < N; ix++) {
			for (let iz = 0; iz < N; iz++) {
				const mat = new THREE.MeshBasicMaterial({ color: v.tiles[(ix + iz) % v.tiles.length] });
				const tx = floorCx + (ix - 3.5) * step;
				const tz = floorCz + (iz - 3.5) * step;
				const m = addMesh(THREE, g, tileGeo, mat, tx, 0.20, tz);
				discoTiles.push({ mesh: m, mat, ix, iz });
			}
		}

		// Elevated North-ish DJ Booth (+Z side so camera from south-ish looks right at DJ!)
		const djZ = -806.2;
		const boothMat = new THREE.MeshStandardMaterial({ color: 0x161224, roughness: 0.75, metalness: 0.25 });
		const trussMat = new THREE.MeshStandardMaterial({ color: v.truss, roughness: 0.5, metalness: 0.5 });
		addMesh(THREE, g, new THREE.BoxGeometry(5.8, 0.44, 1.85), boothMat, cx, 0.40, djZ);
		addMesh(THREE, g, new THREE.BoxGeometry(5.85, 0.08, 0.08), trimMat, cx, 0.60, djZ - 0.94);

		// DJ Desk & spinning dual turntables
		addMesh(THREE, g, new THREE.BoxGeometry(2.7, 0.86, 0.76), new THREE.MeshStandardMaterial({ color: 0x0f0b1d, roughness: 0.65 }), cx, 1.05, djZ - 0.35);
		for (const side of [-0.72, 0.72]) {
			const tt = new THREE.Group();
			tt.position.set(cx + side, 1.50, djZ - 0.35);
			addMesh(THREE, tt, new THREE.CylinderGeometry(0.24, 0.24, 0.05, 16), new THREE.MeshStandardMaterial({ color: 0x1e293b }), 0, 0, 0);
			addMesh(THREE, tt, new THREE.BoxGeometry(0.22, 0.06, 0.04), side < 0 ? trimMat : trimAltMat, 0.08, 0.02, 0);
			g.add(tt);
			discoTurntables.push(tt);
		}

		// 12-Bar Animated LED Equalizer Backdrop + Neon Arch
		const eqBaseGeo = new THREE.BoxGeometry(0.28, 1.0, 0.14);
		for (let i = 0; i < 12; i++) {
			const ex = cx - 2.38 + i * 0.43;
			const mat = new THREE.MeshBasicMaterial({ color: v.eq[i % v.eq.length] });
			const m = addMesh(THREE, g, eqBaseGeo, mat, ex, 1.12, djZ + 0.78);
			eqBars.push({ mesh: m, mat, idx: i });
		}
		addMesh(THREE, g, new THREE.BoxGeometry(0.22, 3.0, 0.22), trussMat, cx - 2.85, 2.12, djZ + 0.8);
		addMesh(THREE, g, new THREE.BoxGeometry(0.22, 3.0, 0.22), trussMat, cx + 2.85, 2.12, djZ + 0.8);
		addMesh(THREE, g, new THREE.BoxGeometry(6.0, 0.20, 0.22), trimMat, cx, 3.55, djZ + 0.8);

		// Twin Speaker Towers with pulsing woofers
		const cabMat = new THREE.MeshStandardMaterial({ color: 0x11131f, roughness: 0.7, metalness: 0.35 });
		for (const sx of [cx - 3.8, cx + 3.8]) {
			addMesh(THREE, g, new THREE.BoxGeometry(1.4, 3.0, 1.25), cabMat, sx, 1.68, djZ);
			for (let wi = 0; wi < 2; wi++) {
				const isAlt = wi === 1;
				const wm = new THREE.MeshBasicMaterial({ color: isAlt ? v.trimAlt : v.trim });
				const ring = addMesh(THREE, g, new THREE.TorusGeometry(wi === 0 ? 0.34 : 0.27, 0.055, 8, 18), wm, sx, wi === 0 ? 1.05 : 2.15, djZ - 0.64);
				discoWoofers.push({ mesh: ring, mat: wm, baseScale: 1, isAlt });
			}
		}

		// 4 Corner Truss Pillars + Overhead X-Rig
		const pillarH = 5.0;
		const corners = [[672.0, -814.2], [684.0, -814.2], [672.0, -805.8], [684.0, -805.8]];
		for (const [px, pz] of corners) {
			addMesh(THREE, g, new THREE.BoxGeometry(0.32, pillarH, 0.32), trussMat, px, 0.18 + pillarH * 0.5, pz);
			addMesh(THREE, g, new THREE.BoxGeometry(0.54, 0.22, 0.54), trimAltMat, px, 0.29, pz);
			addMesh(THREE, g, new THREE.SphereGeometry(0.18, 10, 10), trimMat, px, 0.26 + pillarH, pz);
		}
		// Overhead perimeter beams
		addMesh(THREE, g, new THREE.BoxGeometry(12.2, 0.18, 0.18), trussMat, cx, pillarH + 0.18, -814.2);
		addMesh(THREE, g, new THREE.BoxGeometry(12.2, 0.18, 0.18), trussMat, cx, pillarH + 0.18, -805.8);
		addMesh(THREE, g, new THREE.BoxGeometry(0.18, 0.18, 8.6), trussMat, 672.0, pillarH + 0.18, cz);
		addMesh(THREE, g, new THREE.BoxGeometry(0.18, 0.18, 8.6), trussMat, 684.0, pillarH + 0.18, cz);

		// Sweeping Volumetric Laser Beams (depthWrite: false, renderOrder = 10)
		for (let i = 0; i < 4; i++) {
			const [px, pz] = corners[i];
			const pivot = new THREE.Group();
			pivot.position.set(px, pillarH + 0.05, pz);
			const bMat = new THREE.MeshBasicMaterial({
				color: v.beams[i],
				transparent: true,
				opacity: 0.18,
				depthWrite: false,
				blending: THREE.AdditiveBlending,
				side: THREE.DoubleSide
			});
			const cone = new THREE.Mesh(new THREE.ConeGeometry(1.1, 6.2, 12, 1, true), bMat);
			cone.position.y = -3.1;
			cone.renderOrder = 10;
			pivot.add(cone);
			g.add(pivot);
			discoBeams.push({ pivot, mat: bMat, idx: i });
		}

		// Spinning Volumetric Faceted Mirror Disco Ball center-stage
		const makeMirrorBallTexture = () => {
			const c = document.createElement("canvas");
			c.width = 256; c.height = 128;
			const ctx = c.getContext("2d");
			ctx.fillStyle = "#1e293b";
			ctx.fillRect(0, 0, c.width, c.height);
			const cols = 16, rows = 8;
			const tw = c.width / cols, th = c.height / rows;
			const shades = ["#f8fafc", "#e0f2fe", "#cbd5e1", "#bae6fd", "#f1f5f9", "#c7d2fe", "#fef9c3"];
			for (let r = 0; r < rows; r++) {
				for (let col = 0; col < cols; col++) {
					ctx.fillStyle = shades[(r * 7 + col * 5) % shades.length];
					ctx.fillRect(col * tw + 1.5, r * th + 1.5, tw - 3, th - 3);
				}
			}
			const tex = new THREE.CanvasTexture(c);
			tex.wrapS = THREE.RepeatWrapping;
			tex.wrapT = THREE.ClampToEdgeWrapping;
			tex.needsUpdate = true;
			return tex;
		};
		const makeVolumetricRayTexture = () => {
			const c = document.createElement("canvas");
			c.width = 64; c.height = 256;
			const ctx = c.getContext("2d");
			const gradY = ctx.createLinearGradient(0, 0, 0, 256);
			gradY.addColorStop(0.0, "rgba(255,255,255,0.95)");
			gradY.addColorStop(0.18, "rgba(255,255,255,0.58)");
			gradY.addColorStop(0.55, "rgba(255,255,255,0.22)");
			gradY.addColorStop(1.0, "rgba(255,255,255,0.0)");
			ctx.fillStyle = gradY;
			ctx.fillRect(0, 0, 64, 256);
			ctx.globalCompositeOperation = "destination-in";
			const gradX = ctx.createLinearGradient(0, 0, 64, 0);
			gradX.addColorStop(0.0, "rgba(255,255,255,0.0)");
			gradX.addColorStop(0.5, "rgba(255,255,255,1.0)");
			gradX.addColorStop(1.0, "rgba(255,255,255,0.0)");
			ctx.fillStyle = gradX;
			ctx.fillRect(0, 0, 64, 256);
			const tex = new THREE.CanvasTexture(c);
			tex.needsUpdate = true;
			return tex;
		};
		const makeSoftGlowTexture = () => {
			const c = document.createElement("canvas");
			c.width = 128; c.height = 128;
			const ctx = c.getContext("2d");
			const grad = ctx.createRadialGradient(64, 64, 4, 64, 64, 62);
			grad.addColorStop(0.0, "rgba(255,255,255,0.95)");
			grad.addColorStop(0.35, "rgba(255,255,255,0.42)");
			grad.addColorStop(1.0, "rgba(255,255,255,0.0)");
			ctx.fillStyle = grad;
			ctx.fillRect(0, 0, 128, 128);
			const tex = new THREE.CanvasTexture(c);
			tex.needsUpdate = true;
			return tex;
		};

		addMesh(THREE, g, new THREE.CylinderGeometry(0.03, 0.03, 1.0, 6), new THREE.MeshBasicMaterial({ color: 0x94a3b8 }), cx, 4.75, floorCz);
		discoBallGrp = new THREE.Group();
		discoBallGrp.position.set(cx, 4.05, floorCz);

		const mirrorTex = makeMirrorBallTexture();
		const rayTex = makeVolumetricRayTexture();
		const glowTex = makeSoftGlowTexture();

		const ballCore = new THREE.Mesh(
			new THREE.SphereGeometry(0.76, 20, 14),
			new THREE.MeshBasicMaterial({ map: mirrorTex })
		);
		discoBallGrp.add(ballCore);

		discoBallHaloMat = new THREE.SpriteMaterial({
			map: glowTex,
			color: v.beams[0],
			transparent: true,
			opacity: 0.72,
			depthWrite: false,
			blending: THREE.AdditiveBlending
		});
		const haloSprite = new THREE.Sprite(discoBallHaloMat);
		haloSprite.scale.set(3.2, 3.2, 1);
		haloSprite.renderOrder = 9;
		discoBallGrp.add(haloSprite);

		const rayGeo = new THREE.ConeGeometry(0.46, 11.5, 6, 1, true);
		rayGeo.translate(0, -5.75, 0);
		discoBallRayMat = new THREE.MeshBasicMaterial({
			map: rayTex,
			color: v.beams[0],
			transparent: true,
			opacity: 0.22,
			depthWrite: false,
			blending: THREE.AdditiveBlending,
			side: THREE.DoubleSide
		});
		const downVec = new THREE.Vector3(0, -1, 0);
		const rayBands = [0.32 * Math.PI, 0.56 * Math.PI, 0.78 * Math.PI];
		rayBands.forEach((phi, bi) => {
			for (let ri = 0; ri < 8; ri++) {
				const theta = (ri / 8) * Math.PI * 2 + bi * (Math.PI / 8);
				const dir = new THREE.Vector3(
					Math.sin(phi) * Math.cos(theta),
					-Math.cos(phi),
					Math.sin(phi) * Math.sin(theta)
				).normalize();
				const rayMesh = new THREE.Mesh(rayGeo, discoBallRayMat);
				rayMesh.quaternion.setFromUnitVectors(downVec, dir);
				rayMesh.renderOrder = 10;
				discoBallGrp.add(rayMesh);
			}
		});
		g.add(discoBallGrp);

		// Two Side VIP Lounge Booths (sittable sofas with ZERO colliders!)
		const sofaMat = new THREE.MeshStandardMaterial({ color: v.sofa, roughness: 0.78 });
		const sofaBackMat = new THREE.MeshStandardMaterial({ color: v.sofaBack, roughness: 0.82 });
		const ropeMat = new THREE.MeshBasicMaterial({ color: v.rope });
		discoSofaMats.push({ mat: sofaMat, isBack: false }, { mat: sofaBackMat, isBack: true });
		discoRopeMats.push(ropeMat);
		for (const side of [-1, 1]) {
			const sx = cx + side * 5.35;
			addMesh(THREE, g, new THREE.BoxGeometry(1.1, 0.42, 3.6), sofaMat, sx, 0.39, -810.5);
			addMesh(THREE, g, new THREE.BoxGeometry(0.28, 0.68, 3.6), sofaBackMat, sx + side * 0.42, 0.74, -810.5);
			const tx = cx + side * 4.25;
			addMesh(THREE, g, new THREE.CylinderGeometry(0.12, 0.14, 0.52, 8), new THREE.MeshStandardMaterial({ color: 0x334155 }), tx, 0.44, -810.5);
			addMesh(THREE, g, new THREE.BoxGeometry(0.75, 0.08, 1.55), side < 0 ? trimAltMat : trimMat, tx, 0.72, -810.5);
			// Velvet rope stanchions
			for (const rz of [-812.4, -810.5, -808.6]) {
				addMesh(THREE, g, new THREE.CylinderGeometry(0.05, 0.06, 0.82, 8), new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.6, roughness: 0.3 }), cx + side * 3.65, 0.59, rz);
				addMesh(THREE, g, new THREE.SphereGeometry(0.075, 8, 8), new THREE.MeshBasicMaterial({ color: 0xfde047 }), cx + side * 3.65, 1.03, rz);
			}
			addMesh(THREE, g, new THREE.CylinderGeometry(0.03, 0.03, 3.8, 6), ropeMat, cx + side * 3.65, 0.86, -810.5, Math.PI / 2, 0, 0);
		}

		// Ambient orbiting sparkles under the disco ball
		for (let i = 0; i < 16; i++) {
			const sm = new THREE.Mesh(
				new THREE.SphereGeometry(0.065, 6, 6),
				new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? 0xfef08a : 0x7dd3fc, transparent: true, opacity: 0.85, depthWrite: false })
			);
			sm.renderOrder = 10;
			const base = { ang: (i / 16) * Math.PI * 2, rad: 1.5 + (i % 4) * 1.1, y: 1.2 + (i % 5) * 0.6, spd: 0.4 + (i % 3) * 0.2, phase: i * 0.7 };
			g.add(sm);
			discoSparkles.push({ mesh: sm, ...base });
		}

		// Hidden Easter Eggs in Ghost Disco
		const t143 = createEmoteArtworkPlane(THREE, "t_143", "https://i.imgur.com/QyLdd68.png", 0.52, 0.52);
		t143.position.set(673.32, 0.72, -806.2);
		t143.rotation.y = -Math.PI / 2;
		g.add(t143);
		t143.userData.spkmodEasterEggId = "gv_01";
		t143.userData.spkmodEasterEggZone = GHOST_ZONE_ID;
		window.spkmodEasterEggs?.registerMesh?.("gv_01", t143, GHOST_ZONE_ID);

		const t141 = createEmoteArtworkPlane(THREE, "t_141", "https://i.imgur.com/oQBeDQk.png", 0.52, 0.52);
		t141.position.set(682.68, 0.72, -806.2);
		t141.rotation.y = Math.PI / 2;
		g.add(t141);
		t141.userData.spkmodEasterEggId = "gv_02";
		t141.userData.spkmodEasterEggZone = GHOST_ZONE_ID;
		window.spkmodEasterEggs?.registerMesh?.("gv_02", t141, GHOST_ZONE_ID);

		const t296 = createEmoteArtworkPlane(THREE, "t_296", "https://i.imgur.com/2dAe64S.jpeg", 0.55, 0.55);
		t296.position.set(678.0, 0.92, -805.55);
		g.add(t296);
		t296.userData.spkmodEasterEggId = "gv_03";
		t296.userData.spkmodEasterEggZone = GHOST_ZONE_ID;
		window.spkmodEasterEggs?.registerMesh?.("gv_03", t296, GHOST_ZONE_ID);

		const t191 = createEmoteArtworkPlane(THREE, "t_191", "https://i.imgur.com/1otLSCf.gif", 0.42, 0.42);
		t191.position.set(673.65, 0.42, -810.5);
		t191.rotation.y = Math.PI / 2;
		g.add(t191);
		t191.userData.spkmodEasterEggId = "gv_04";
		t191.userData.spkmodEasterEggZone = GHOST_ZONE_ID;
		window.spkmodEasterEggs?.registerMesh?.("gv_04", t191, GHOST_ZONE_ID);

		const t224 = createEmoteArtworkPlane(THREE, "t_224", "https://i.imgur.com/Ld2NPXM.png", 0.42, 0.42);
		t224.position.set(682.35, 0.42, -810.5);
		t224.rotation.y = -Math.PI / 2;
		g.add(t224);
		t224.userData.spkmodEasterEggId = "gv_05";
		t224.userData.spkmodEasterEggZone = GHOST_ZONE_ID;
		window.spkmodEasterEggs?.registerMesh?.("gv_05", t224, GHOST_ZONE_ID);

		const t449 = createEmoteArtworkPlane(THREE, "t_449", "https://i.imgur.com/J9kOIqa.jpeg", 0.52, 0.52);
		t449.position.set(684.22, 0.72, -805.8);
		t449.rotation.y = Math.PI / 2;
		g.add(t449);
		t449.userData.spkmodEasterEggId = "gv_06";
		t449.userData.spkmodEasterEggZone = GHOST_ZONE_ID;
		window.spkmodEasterEggs?.registerMesh?.("gv_06", t449, GHOST_ZONE_ID);
	}

	function buildPierArea(THREE, root) {
		const g = new THREE.Group();
		g.name = "gv_area_pier";
		root.add(g);

		const deckMat = new THREE.MeshStandardMaterial({ color: 0x3f334a, roughness: 0.9 });
		const darkTimber = new THREE.MeshStandardMaterial({ color: 0x241a2c, roughness: 0.92 });
		const railMat = new THREE.MeshStandardMaterial({ color: 0x2a2033, roughness: 0.88 });
		const benchMat = new THREE.MeshStandardMaterial({ color: 0x564365, roughness: 0.85 });
		const cushionMat = new THREE.MeshStandardMaterial({ color: 0x6d28d9, roughness: 0.78 });
		const stoneMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.92 });
		const mossyStone = new THREE.MeshStandardMaterial({ color: 0x3b4d4f, roughness: 0.95 });
		const ropeMat = new THREE.MeshStandardMaterial({ color: 0xa89270, roughness: 0.95 });
		const glowMat = new THREE.MeshBasicMaterial({ color: 0x5eead4 });
		const glowViolet = new THREE.MeshBasicMaterial({ color: 0xc084fc });
		const goldTrim = new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.55, roughness: 0.35 });
		const lanternBodyTeal = new THREE.MeshBasicMaterial({ color: 0x5eead4, transparent: true, opacity: 0.88, depthWrite: false });
		const lanternBodyViolet = new THREE.MeshBasicMaterial({ color: 0xc084fc, transparent: true, opacity: 0.88, depthWrite: false });

		// Elevated marsh timber boardwalk (14 x 9m) + dark fascia trim + subtle teal edge glow strips
		addMesh(THREE, g, new THREE.BoxGeometry(14.0, 0.14, 9.0), deckMat, 681.0, 0.07, -829.5);
		addMesh(THREE, g, new THREE.BoxGeometry(14.18, 0.18, 0.16), darkTimber, 681.0, 0.07, -834.04);
		addMesh(THREE, g, new THREE.BoxGeometry(14.18, 0.18, 0.16), darkTimber, 681.0, 0.07, -824.96);
		addMesh(THREE, g, new THREE.BoxGeometry(0.16, 0.18, 9.16), darkTimber, 673.96, 0.07, -829.5);
		addMesh(THREE, g, new THREE.BoxGeometry(0.16, 0.18, 9.16), darkTimber, 688.04, 0.07, -829.5);
		addMesh(THREE, g, new THREE.BoxGeometry(13.9, 0.035, 0.07), glowMat, 681.0, 0.155, -833.92);
		addMesh(THREE, g, new THREE.BoxGeometry(13.9, 0.035, 0.07), glowViolet, 681.0, 0.155, -825.08);
		addMesh(THREE, g, new THREE.BoxGeometry(0.07, 0.035, 8.9), glowMat, 674.08, 0.155, -829.5);
		addMesh(THREE, g, new THREE.BoxGeometry(0.07, 0.035, 8.9), glowViolet, 687.92, 0.155, -829.5);

		// 6 Wooden dock pilings extending down along the river edge
		for (const px of [674.45, 677.0, 679.35, 682.65, 685.0, 687.45]) {
			addMesh(THREE, g, new THREE.CylinderGeometry(0.19, 0.21, 1.35, 8), darkTimber, px, -0.22, -834.05);
			addMesh(THREE, g, new THREE.CylinderGeometry(0.22, 0.22, 0.08, 8), ropeMat, px, 0.36, -834.05);
		}

		// Timber river launch steps at the central opening (X: 679.6..682.4)
		addMesh(THREE, g, new THREE.BoxGeometry(2.6, 0.08, 0.42), darkTimber, 681.0, 0.06, -834.2);
		addMesh(THREE, g, new THREE.BoxGeometry(2.4, 0.08, 0.4), deckMat, 681.0, -0.04, -834.55);

		// 2 Coiled-rope dock bollards flanking the launch opening
		for (const bx of [679.35, 682.65]) {
			addMesh(THREE, g, new THREE.CylinderGeometry(0.16, 0.2, 0.56, 8), darkTimber, bx, 0.42, -833.4);
			addMesh(THREE, g, new THREE.CylinderGeometry(0.2, 0.2, 0.08, 8), goldTrim, bx, 0.72, -833.4);
			addMesh(THREE, g, new THREE.TorusGeometry(0.18, 0.045, 6, 12), ropeMat, bx, 0.32, -833.4, Math.PI / 2, 0, 0);
			addMesh(THREE, g, new THREE.TorusGeometry(0.18, 0.045, 6, 12), ropeMat, bx, 0.41, -833.4, Math.PI / 2, 0, 0);
		}

		// North river railing with central launch opening (X: 679.6..682.4 open!) + spirit-jar post caps
		for (const [rx1, rx2] of [[674.4, 679.6], [682.4, 687.6]]) {
			const mid = (rx1 + rx2) * 0.5;
			const len = rx2 - rx1;
			addMesh(THREE, g, new THREE.BoxGeometry(len, 0.1, 0.12), railMat, mid, 0.95, -833.7);
			addMesh(THREE, g, new THREE.BoxGeometry(len, 0.09, 0.1), railMat, mid, 0.5, -833.7);
			for (let px = rx1; px <= rx2 + 0.01; px += 1.3) {
				addMesh(THREE, g, new THREE.BoxGeometry(0.14, 1.05, 0.14), railMat, px, 0.56, -833.7);
				const jar = addMesh(THREE, g, new THREE.SphereGeometry(0.085, 7, 7), (Math.round(px * 10) % 2 === 0) ? glowMat : glowViolet, px, 1.15, -833.7);
				jar.renderOrder = 4;
			}
		}

		// Spectral Lantern Launch Arch framing the central river gap
		for (const ax of [679.4, 682.6]) {
			addMesh(THREE, g, new THREE.CylinderGeometry(0.11, 0.13, 3.05, 8), darkTimber, ax, 1.66, -833.7);
			addMesh(THREE, g, new THREE.CylinderGeometry(0.15, 0.17, 0.14, 8), goldTrim, ax, 0.22, -833.7);
		}
		addMesh(THREE, g, new THREE.BoxGeometry(3.9, 0.18, 0.22), darkTimber, 681.0, 3.12, -833.7);
		addMesh(THREE, g, new THREE.BoxGeometry(4.3, 0.14, 0.34), benchMat, 681.0, 3.28, -833.7);
		addMesh(THREE, g, new THREE.OctahedronGeometry(0.2, 0), glowMat, 681.0, 3.55, -833.7);
		for (const lx of [680.1, 681.9]) {
			addMesh(THREE, g, new THREE.CylinderGeometry(0.015, 0.015, 0.32, 6), goldTrim, lx, 2.94, -833.7);
			const lb = addMesh(THREE, g, new THREE.CylinderGeometry(0.16, 0.16, 0.34, 10), lx < 681 ? lanternBodyTeal : lanternBodyViolet, lx, 2.65, -833.7);
			lb.renderOrder = 10;
			addMesh(THREE, g, new THREE.CylinderGeometry(0.12, 0.12, 0.05, 10), darkTimber, lx, 2.83, -833.7);
			addMesh(THREE, g, new THREE.CylinderGeometry(0.12, 0.12, 0.05, 10), darkTimber, lx, 2.47, -833.7);
			addMesh(THREE, g, new THREE.CylinderGeometry(0.025, 0.015, 0.14, 6), goldTrim, lx, 2.38, -833.7);
		}

		// Lantern Basket Stand beside the launch opening (X: 683.15, Z: -833.0) with 3 stacked river lanterns
		addMesh(THREE, g, new THREE.BoxGeometry(0.95, 0.28, 0.72), darkTimber, 683.35, 0.28, -832.95);
		addMesh(THREE, g, new THREE.BoxGeometry(0.85, 0.06, 0.62), ropeMat, 683.35, 0.43, -832.95);
		for (const [ox, oz, col] of [[-0.22, -0.1, lanternBodyTeal], [0.2, -0.06, lanternBodyViolet], [0.0, 0.14, lanternBodyTeal]]) {
			addMesh(THREE, g, new THREE.BoxGeometry(0.24, 0.05, 0.24), darkTimber, 683.35 + ox, 0.47, -832.95 + oz);
			const miniL = addMesh(THREE, g, new THREE.BoxGeometry(0.18, 0.2, 0.18), col, 683.35 + ox, 0.59, -832.95 + oz);
			miniL.renderOrder = 10;
		}

		// Corner ghost-lantern posts + overhead string lights with hanging paper lanterns
		for (const [lx, lz] of [[674.6, -833.4], [687.4, -833.4], [674.6, -825.6], [687.4, -825.6]]) {
			addMesh(THREE, g, new THREE.CylinderGeometry(0.07, 0.09, 2.75, 8), railMat, lx, 1.44, lz);
			addMesh(THREE, g, new THREE.SphereGeometry(0.18, 10, 10), glowMat, lx, 2.9, lz);
		}
		addStringLights(THREE, g, 674.6, 2.8, -833.4, 687.4, 2.8, -833.4, 9, [0x5eead4, 0xc084fc, 0x38bdf8]);
		addStringLights(THREE, g, 674.6, 2.8, -825.6, 687.4, 2.8, -825.6, 9, [0xc084fc, 0x5eead4, 0xfef08a]);
		for (const [hx, hz, col] of [[676.6, -833.4, lanternBodyTeal], [685.4, -833.4, lanternBodyViolet], [677.6, -825.6, lanternBodyViolet], [684.4, -825.6, lanternBodyTeal]]) {
			addMesh(THREE, g, new THREE.CylinderGeometry(0.012, 0.012, 0.24, 6), goldTrim, hx, 2.55, hz);
			const hl = addMesh(THREE, g, new THREE.CylinderGeometry(0.12, 0.12, 0.26, 8), col, hx, 2.34, hz);
			hl.renderOrder = 10;
			addMesh(THREE, g, new THREE.CylinderGeometry(0.09, 0.09, 0.04, 8), darkTimber, hx, 2.48, hz);
			addMesh(THREE, g, new THREE.CylinderGeometry(0.09, 0.09, 0.04, 8), darkTimber, hx, 2.2, hz);
		}

		// Upgraded Spectral Bonfire pit in center: rune ring + 8 mossy river stones + crossed logs + 4 layered flames
		const runeRing = addMesh(THREE, g, new THREE.RingGeometry(1.12, 1.38, 24), new THREE.MeshBasicMaterial({ color: 0x2dd4bf, transparent: true, opacity: 0.48, side: THREE.DoubleSide, depthWrite: false }), 681.0, 0.155, -829.5, -Math.PI / 2, 0, 0);
		runeRing.renderOrder = 2;
		addMesh(THREE, g, new THREE.CylinderGeometry(0.76, 0.9, 0.18, 10), stoneMat, 681.0, 0.23, -829.5);
		for (let i = 0; i < 8; i++) {
			const ang = (i / 8) * Math.PI * 2;
			addMesh(THREE, g, new THREE.DodecahedronGeometry(0.24, 0), i % 2 === 0 ? mossyStone : stoneMat, 681.0 + Math.cos(ang) * 0.86, 0.28, -829.5 + Math.sin(ang) * 0.86, ang * 0.5, ang, 0);
		}
		for (const rotY of [0.3, -0.85, 1.55]) {
			addMesh(THREE, g, new THREE.CylinderGeometry(0.075, 0.085, 0.92, 6), darkTimber, 681.0, 0.37, -829.5, Math.PI / 2 - 0.18, rotY, 0);
		}
		const f1 = addMesh(THREE, g, new THREE.ConeGeometry(0.46, 1.15, 7), new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.88, depthWrite: false }), 681.0, 0.95, -829.5);
		const f2 = addMesh(THREE, g, new THREE.ConeGeometry(0.28, 0.84, 7), new THREE.MeshBasicMaterial({ color: 0xa78bfa, transparent: true, opacity: 0.9, depthWrite: false }), 681.0, 0.86, -829.5);
		const f3 = addMesh(THREE, g, new THREE.ConeGeometry(0.16, 0.56, 7), new THREE.MeshBasicMaterial({ color: 0x5eead4, transparent: true, opacity: 0.92, depthWrite: false }), 681.0, 0.78, -829.5);
		const f4 = addMesh(THREE, g, new THREE.ConeGeometry(0.1, 0.34, 6), new THREE.MeshBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.95, depthWrite: false }), 681.0, 0.72, -829.5);
		f1.renderOrder = f2.renderOrder = f3.renderOrder = f4.renderOrder = 10;
		bonfireFlames.push(f1, f2, f3, f4);

		// Upgraded 3 Sittable Benches (NO colliders!) with legs, plush cushions, slatted backrests & armrests
		const buildFancyBench = (bx, bz, isNS, backDir) => {
			if (isNS) {
				addMesh(THREE, g, new THREE.BoxGeometry(0.66, 0.1, 2.6), benchMat, bx, 0.44, bz);
				addMesh(THREE, g, new THREE.BoxGeometry(0.54, 0.07, 2.42), cushionMat, bx, 0.51, bz);
				for (const oz of [-1.05, 1.05]) {
					addMesh(THREE, g, new THREE.BoxGeometry(0.56, 0.28, 0.1), darkTimber, bx, 0.26, bz + oz);
					addMesh(THREE, g, new THREE.BoxGeometry(0.62, 0.08, 0.12), benchMat, bx, 0.66, bz + oz);
				}
				const backX = bx + backDir * 0.28;
				for (const oz of [-1.05, 0, 1.05]) {
					addMesh(THREE, g, new THREE.BoxGeometry(0.08, 0.52, 0.08), darkTimber, backX, 0.68, bz + oz);
				}
				addMesh(THREE, g, new THREE.BoxGeometry(0.07, 0.14, 2.58), benchMat, backX, 0.86, bz);
				addMesh(THREE, g, new THREE.BoxGeometry(0.07, 0.1, 2.58), benchMat, backX, 0.68, bz);
			} else {
				addMesh(THREE, g, new THREE.BoxGeometry(2.8, 0.1, 0.66), benchMat, bx, 0.44, bz);
				addMesh(THREE, g, new THREE.BoxGeometry(2.62, 0.07, 0.54), cushionMat, bx, 0.51, bz);
				for (const ox of [-1.15, 1.15]) {
					addMesh(THREE, g, new THREE.BoxGeometry(0.1, 0.28, 0.56), darkTimber, bx + ox, 0.26, bz);
					addMesh(THREE, g, new THREE.BoxGeometry(0.12, 0.08, 0.62), benchMat, bx + ox, 0.66, bz);
				}
				const backZ = bz + backDir * 0.28;
				for (const ox of [-1.15, 0, 1.15]) {
					addMesh(THREE, g, new THREE.BoxGeometry(0.08, 0.52, 0.08), darkTimber, bx + ox, 0.68, backZ);
				}
				addMesh(THREE, g, new THREE.BoxGeometry(2.78, 0.14, 0.07), benchMat, bx, 0.86, backZ);
				addMesh(THREE, g, new THREE.BoxGeometry(2.78, 0.1, 0.07), benchMat, bx, 0.68, backZ);
			}
		};
		buildFancyBench(677.6, -829.5, true, -1);
		buildFancyBench(684.4, -829.5, true, 1);
		buildFancyBench(681.0, -826.6, false, 1);

		// Hidden Easter Eggs (well concealed! tucked underneath west bench & low on outer river piling)
		const t230 = createEmoteArtworkPlane(THREE, "t_230", "https://i.imgur.com/7vqnjKT.png", 0.34, 0.34);
		t230.position.set(677.6, 0.22, -829.5);
		t230.rotation.y = -Math.PI / 2;
		g.add(t230);
		t230.userData.spkmodEasterEggId = "gv_07";
		t230.userData.spkmodEasterEggZone = GHOST_ZONE_ID;
		window.spkmodEasterEggs?.registerMesh?.("gv_07", t230, GHOST_ZONE_ID);

		const t332 = createEmoteArtworkPlane(THREE, "t_332", "https://i.imgur.com/QHDPDwe.png", 0.34, 0.34);
		t332.position.set(687.45, 0.30, -834.02);
		t332.rotation.y = Math.PI;
		g.add(t332);
		t332.userData.spkmodEasterEggId = "gv_08";
		t332.userData.spkmodEasterEggZone = GHOST_ZONE_ID;
		window.spkmodEasterEggs?.registerMesh?.("gv_08", t332, GHOST_ZONE_ID);
	}

	function buildCafeArea(THREE, root) {
		const g = new THREE.Group();
		g.name = "gv_area_cafe";
		root.add(g);

		const floorMat = new THREE.MeshStandardMaterial({ color: 0x3b2c47, roughness: 0.9 });
		const beamMat = new THREE.MeshStandardMaterial({ color: 0x261a30, roughness: 0.9 });
		const roofMat = new THREE.MeshStandardMaterial({ color: 0x4c1d63, roughness: 0.85 });
		const counterMat = new THREE.MeshStandardMaterial({ color: 0x5b3d70, roughness: 0.78 });
		const topMat = new THREE.MeshStandardMaterial({ color: 0x2dd4bf, roughness: 0.55 });
		const stoolMat = new THREE.MeshStandardMaterial({ color: 0x8b5cf6, roughness: 0.7 });
		const goldMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.55, roughness: 0.35 });
		const tealGlow = new THREE.MeshBasicMaterial({ color: 0x2dd4bf });
		const violetGlow = new THREE.MeshBasicMaterial({ color: 0xc084fc });
		const norenMat = new THREE.MeshStandardMaterial({ color: 0x5b21b6, roughness: 0.85, side: THREE.DoubleSide });
		const runnerMat = new THREE.MeshStandardMaterial({ color: 0x6d28d9, roughness: 0.8 });
		const glassDomeMat = new THREE.MeshBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.45, depthWrite: false });
		const strawMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
		const pearlMat = new THREE.MeshStandardMaterial({ color: 0x1e1b2e, roughness: 0.6 });
		const lanternTeal = new THREE.MeshBasicMaterial({ color: 0x5eead4, transparent: true, opacity: 0.9, depthWrite: false });
		const lanternViolet = new THREE.MeshBasicMaterial({ color: 0xc084fc, transparent: true, opacity: 0.9, depthWrite: false });

		// Floor + glowing deck perimeter edge trim + teal welcome mat at East entrance
		addMesh(THREE, g, new THREE.BoxGeometry(13.0, 0.14, 9.0), floorMat, 628.5, 0.07, -810.5);
		addMesh(THREE, g, new THREE.BoxGeometry(13.1, 0.04, 0.08), tealGlow, 628.5, 0.15, -814.95);
		addMesh(THREE, g, new THREE.BoxGeometry(13.1, 0.04, 0.08), violetGlow, 628.5, 0.15, -806.05);
		addMesh(THREE, g, new THREE.BoxGeometry(0.08, 0.04, 9.0), tealGlow, 622.05, 0.15, -810.5);
		addMesh(THREE, g, new THREE.BoxGeometry(0.08, 0.04, 9.0), violetGlow, 634.95, 0.15, -810.5);
		addMesh(THREE, g, new THREE.BoxGeometry(1.15, 0.03, 2.8), topMat, 634.3, 0.155, -810.5);
		addMesh(THREE, g, new THREE.BoxGeometry(1.3, 0.025, 2.95), runnerMat, 634.3, 0.15, -810.5);

		// 4 Corner pillars + high peaked gable roof + teal eaves trim + purple ridge finials + corner lanterns
		for (const [px, pz] of [[622.6, -814.6], [634.4, -814.6], [622.6, -806.4], [634.4, -806.4]]) {
			addMesh(THREE, g, new THREE.BoxGeometry(0.28, 4.9, 0.28), beamMat, px, 2.52, pz);
			addMesh(THREE, g, new THREE.BoxGeometry(0.36, 0.18, 0.36), goldMat, px, 0.22, pz);
			addMesh(THREE, g, new THREE.CylinderGeometry(0.015, 0.015, 0.34, 6), goldMat, px, 4.74, pz);
			const el = addMesh(THREE, g, new THREE.CylinderGeometry(0.14, 0.14, 0.3, 8), pz < -810 ? lanternTeal : lanternViolet, px, 4.45, pz);
			el.renderOrder = 10;
			addMesh(THREE, g, new THREE.CylinderGeometry(0.11, 0.11, 0.04, 8), beamMat, px, 4.61, pz);
			addMesh(THREE, g, new THREE.CylinderGeometry(0.11, 0.11, 0.04, 8), beamMat, px, 4.29, pz);
		}
		addMesh(THREE, g, new THREE.BoxGeometry(12.2, 0.22, 5.2), roofMat, 628.5, 5.15, -812.6, -0.2, 0, 0);
		addMesh(THREE, g, new THREE.BoxGeometry(12.2, 0.22, 5.2), roofMat, 628.5, 5.15, -808.4, 0.2, 0, 0);
		addMesh(THREE, g, new THREE.BoxGeometry(12.2, 0.22, 0.22), beamMat, 628.5, 5.55, -810.5);
		addMesh(THREE, g, new THREE.BoxGeometry(12.35, 0.09, 0.12), tealGlow, 628.5, 4.74, -815.1);
		addMesh(THREE, g, new THREE.BoxGeometry(12.35, 0.09, 0.12), tealGlow, 628.5, 4.74, -805.9);
		for (const fx of [622.3, 634.7]) {
			addMesh(THREE, g, new THREE.ConeGeometry(0.24, 0.65, 6), violetGlow, fx, 5.88, -810.5);
			addMesh(THREE, g, new THREE.SphereGeometry(0.12, 8, 8), goldMat, fx, 6.24, -810.5);
		}

		// 4 Spectral Noren Entrance Curtains framing the East entrance (high enough to walk cleanly under!)
		for (const nz of [-813.3, -812.0, -809.0, -807.7]) {
			addMesh(THREE, g, new THREE.BoxGeometry(0.05, 0.92, 1.02), norenMat, 634.4, 4.05, nz);
			addMesh(THREE, g, new THREE.BoxGeometry(0.06, 0.06, 1.02), goldMat, 634.4, 3.6, nz);
			addMesh(THREE, g, new THREE.BoxGeometry(0.07, 0.06, 0.34), tealGlow, 634.4, 4.05, nz);
		}

		// West back wall + North/South railings
		addMesh(THREE, g, new THREE.BoxGeometry(0.26, 4.8, 8.6), beamMat, 622.65, 2.47, -810.5);
		for (const fz of [-814.7, -806.3]) {
			addMesh(THREE, g, new THREE.BoxGeometry(11.8, 0.12, 0.12), beamMat, 628.5, 0.96, fz);
			addMesh(THREE, g, new THREE.BoxGeometry(11.8, 0.10, 0.10), beamMat, 628.5, 0.48, fz);
		}

		// Potion / Ectoplasm Boba Bar Counter (shortened so both N/S ends are wide open to walk behind!)
		addMesh(THREE, g, new THREE.BoxGeometry(1.05, 0.78, 4.6), counterMat, 625.45, 0.53, -810.5);
		addMesh(THREE, g, new THREE.BoxGeometry(1.22, 0.08, 4.76), topMat, 625.45, 0.94, -810.5);
		addMesh(THREE, g, new THREE.BoxGeometry(0.05, 0.05, 4.64), goldMat, 626.06, 0.88, -810.5);

		// --- NORTH HALF (Z:-811.8, cafe_lantern spot): Clearly drawn Ghost Paper Lantern Display Rack! ---
		for (const pz of [-812.55, -811.05]) {
			addMesh(THREE, g, new THREE.CylinderGeometry(0.04, 0.045, 0.76, 6), goldMat, 625.45, 1.36, pz);
		}
		addMesh(THREE, g, new THREE.BoxGeometry(0.08, 0.08, 1.72), beamMat, 625.45, 1.72, -811.8);
		const drawHangingLantern = (lx, ly, lz, bodyMat) => {
			addMesh(THREE, g, new THREE.CylinderGeometry(0.014, 0.014, 0.16, 6), goldMat, lx, ly + 0.24, lz);
			addMesh(THREE, g, new THREE.TorusGeometry(0.06, 0.014, 6, 12), goldMat, lx, ly + 0.18, lz);
			const body = addMesh(THREE, g, new THREE.CylinderGeometry(0.14, 0.14, 0.3, 10), bodyMat, lx, ly, lz);
			body.renderOrder = 10;
			addMesh(THREE, g, new THREE.CylinderGeometry(0.11, 0.11, 0.045, 10), beamMat, lx, ly + 0.16, lz);
			addMesh(THREE, g, new THREE.CylinderGeometry(0.11, 0.11, 0.045, 10), beamMat, lx, ly - 0.16, lz);
			addMesh(THREE, g, new THREE.CylinderGeometry(0.024, 0.012, 0.12, 6), goldMat, lx, ly - 0.24, lz);
		};
		drawHangingLantern(625.45, 1.38, -812.18, lanternTeal);
		drawHangingLantern(625.45, 1.38, -811.42, lanternViolet);
		// Standing tabletop ghost lantern right on the counter at cafe_lantern
		const deskBody = addMesh(THREE, g, new THREE.CylinderGeometry(0.12, 0.13, 0.26, 10), lanternTeal, 625.50, 1.15, -811.8);
		deskBody.renderOrder = 10;
		addMesh(THREE, g, new THREE.CylinderGeometry(0.14, 0.15, 0.05, 10), beamMat, 625.50, 1.005, -811.8);
		addMesh(THREE, g, new THREE.CylinderGeometry(0.1, 0.1, 0.04, 10), beamMat, 625.50, 1.29, -811.8);
		addMesh(THREE, g, new THREE.TorusGeometry(0.09, 0.014, 6, 12), goldMat, 625.50, 1.35, -811.8);

		// --- SOUTH HALF (Z:-809.6, cafe_boba spot): Bubbling Ectoplasm Cauldron + 4 Detailed Boba Cups! ---
		addMesh(THREE, g, new THREE.CylinderGeometry(0.28, 0.34, 0.32, 12), beamMat, 625.40, 1.14, -808.55);
		addMesh(THREE, g, new THREE.CylinderGeometry(0.26, 0.26, 0.04, 12), new THREE.MeshBasicMaterial({ color: 0x34d399 }), 625.40, 1.29, -808.55);
		addMesh(THREE, g, new THREE.SphereGeometry(0.07, 7, 7), lanternTeal, 625.33, 1.37, -808.60);
		addMesh(THREE, g, new THREE.SphereGeometry(0.05, 7, 7), lanternTeal, 625.47, 1.42, -808.48);
		const bobaCols = [0x34d399, 0xa78bfa, 0x38bdf8, 0xf472b6];
		const bobaZs = [-810.45, -809.95, -809.45, -808.98];
		for (let i = 0; i < bobaZs.length; i++) {
			const bz = bobaZs[i];
			addMesh(THREE, g, new THREE.CylinderGeometry(0.068, 0.055, 0.05, 10), pearlMat, 625.43, 1.005, bz);
			addMesh(THREE, g, new THREE.CylinderGeometry(0.082, 0.066, 0.19, 10), new THREE.MeshBasicMaterial({ color: bobaCols[i] }), 625.43, 1.12, bz);
			const lid = addMesh(THREE, g, new THREE.SphereGeometry(0.082, 10, 8, 0, Math.PI * 2, 0, Math.PI / 2), glassDomeMat, 625.43, 1.215, bz);
			lid.renderOrder = 8;
			addMesh(THREE, g, new THREE.CylinderGeometry(0.012, 0.012, 0.22, 6), strawMat, 625.45, 1.3, bz + 0.015, 0, 0, -0.2);
		}

		// Double-tiered back-wall apothecary shelves + glowing bottles + spectral teapot + framed menu board
		const flaskCols = [0x34d399, 0xa78bfa, 0x38bdf8, 0xf472b6, 0xfde047];
		addMesh(THREE, g, new THREE.BoxGeometry(0.38, 0.08, 5.4), beamMat, 623.0, 1.85, -810.5);
		addMesh(THREE, g, new THREE.BoxGeometry(0.38, 0.08, 5.4), beamMat, 623.0, 2.65, -810.5);
		for (let i = 0; i < 6; i++) {
			addMesh(THREE, g, new THREE.SphereGeometry(0.11, 8, 8), new THREE.MeshBasicMaterial({ color: flaskCols[i % flaskCols.length] }), 623.05, 2.0, -812.6 + i * 1.04);
			addMesh(THREE, g, new THREE.CylinderGeometry(0.08, 0.09, 0.22, 8), new THREE.MeshBasicMaterial({ color: flaskCols[(i + 2) % flaskCols.length] }), 623.05, 2.8, -812.6 + i * 1.04);
		}
		// Spectral teapot on lower shelf center
		addMesh(THREE, g, new THREE.SphereGeometry(0.14, 10, 10), tealGlow, 623.06, 2.03, -810.5);
		addMesh(THREE, g, new THREE.CylinderGeometry(0.03, 0.04, 0.16, 6), goldMat, 623.16, 2.08, -810.5, 0, 0, -0.9);
		// Framed glowing menu board above shelves
		addMesh(THREE, g, new THREE.BoxGeometry(0.09, 0.92, 2.3), goldMat, 622.84, 3.35, -810.5);
		addMesh(THREE, g, new THREE.BoxGeometry(0.11, 0.8, 2.15), beamMat, 622.85, 3.35, -810.5);
		addMesh(THREE, g, new THREE.BoxGeometry(0.12, 0.09, 1.5), tealGlow, 622.86, 3.56, -810.5);
		addMesh(THREE, g, new THREE.BoxGeometry(0.12, 0.07, 1.25), violetGlow, 622.86, 3.36, -810.5);
		addMesh(THREE, g, new THREE.BoxGeometry(0.12, 0.07, 1.35), strawMat, 622.86, 3.16, -810.5);

		// Upgraded 2 Round Café Tables + 4 Stools (NO colliders on stools!)
		for (const tz of [-812.5, -808.5]) {
			addMesh(THREE, g, new THREE.CylinderGeometry(0.12, 0.18, 0.64, 8), beamMat, 629.5, 0.46, tz);
			addMesh(THREE, g, new THREE.CylinderGeometry(0.68, 0.68, 0.08, 16), topMat, 629.5, 0.80, tz);
			addMesh(THREE, g, new THREE.BoxGeometry(0.42, 0.02, 1.28), runnerMat, 629.5, 0.848, tz);
			// Tabletop glowing candle-lantern + mini boba cup
			const cLamp = addMesh(THREE, g, new THREE.CylinderGeometry(0.075, 0.08, 0.16, 8), lanternTeal, 629.38, 0.94, tz - 0.14);
			cLamp.renderOrder = 10;
			addMesh(THREE, g, new THREE.CylinderGeometry(0.06, 0.048, 0.15, 8), new THREE.MeshBasicMaterial({ color: 0xf472b6 }), 629.62, 0.93, tz + 0.16);
			addMesh(THREE, g, new THREE.CylinderGeometry(0.01, 0.01, 0.14, 6), strawMat, 629.63, 1.05, tz + 0.16, 0, 0, -0.2);
			for (const sx of [628.25, 630.75]) {
				addMesh(THREE, g, new THREE.CylinderGeometry(0.24, 0.22, 0.09, 10), stoolMat, sx, 0.47, tz);
				addMesh(THREE, g, new THREE.TorusGeometry(0.18, 0.02, 6, 12), goldMat, sx, 0.25, tz, Math.PI / 2, 0, 0);
				for (const [lx, lz] of [[-0.12, -0.12], [0.12, -0.12], [-0.12, 0.12], [0.12, 0.12]]) {
					addMesh(THREE, g, new THREE.CylinderGeometry(0.03, 0.026, 0.32, 6), beamMat, sx + lx, 0.30, tz + lz);
				}
			}
		}

		addStringLights(THREE, g, 634.4, 3.6, -814.4, 634.4, 3.6, -806.6, 8, [0x2dd4bf, 0xc084fc, 0xfef08a]);
		addStringLights(THREE, g, 623.0, 3.6, -814.4, 634.4, 3.6, -814.4, 9, [0xc084fc, 0x38bdf8, 0x2dd4bf]);

		// Double-sided hanging :t_444: Potion Bar / Ghost Café shop logo sign over the East entrance
		addMesh(THREE, g, new THREE.BoxGeometry(0.14, 0.14, 8.2), beamMat, 634.4, 5.05, -810.5);
		for (const rz of [-811.0, -810.0]) {
			addMesh(THREE, g, new THREE.CylinderGeometry(0.025, 0.025, 0.42, 6), beamMat, 634.4, 4.92, rz);
		}
		addMesh(THREE, g, new THREE.BoxGeometry(0.08, 1.42, 1.42), tealGlow, 634.4, 4.15, -810.5);
		addMesh(THREE, g, new THREE.BoxGeometry(0.12, 1.30, 1.30), beamMat, 634.4, 4.15, -810.5);
		const shopLogoFront = createEmoteArtworkPlane(THREE, "t_444", "https://i.imgur.com/cR9ehTN.png", 1.18, 1.18);
		shopLogoFront.position.set(634.475, 4.15, -810.5);
		shopLogoFront.rotation.y = Math.PI / 2;
		g.add(shopLogoFront);
		const shopLogoBack = createEmoteArtworkPlane(THREE, "t_444", "https://i.imgur.com/cR9ehTN.png", 1.18, 1.18);
		shopLogoBack.position.set(634.325, 4.15, -810.5);
		shopLogoBack.rotation.y = -Math.PI / 2;
		g.add(shopLogoBack);

		// Hidden Easter Eggs in Ghost Café
		const t388 = createEmoteArtworkPlane(THREE, "t_388", "https://i.imgur.com/8XNkG5A.png", 0.92, 0.92);
		t388.position.set(622.84, 1.45, -812.8);
		t388.rotation.y = Math.PI / 2;
		g.add(t388);
		t388.userData.spkmodEasterEggId = "gv_09";
		t388.userData.spkmodEasterEggZone = GHOST_ZONE_ID;
		window.spkmodEasterEggs?.registerMesh?.("gv_09", t388, GHOST_ZONE_ID);

		const t387 = createEmoteArtworkPlane(THREE, "t_387", "https://i.imgur.com/hfwvrbf.png", 0.92, 0.92);
		t387.position.set(622.84, 1.45, -808.2);
		t387.rotation.y = Math.PI / 2;
		g.add(t387);
		t387.userData.spkmodEasterEggId = "gv_10";
		t387.userData.spkmodEasterEggZone = GHOST_ZONE_ID;
		window.spkmodEasterEggs?.registerMesh?.("gv_10", t387, GHOST_ZONE_ID);

		const t389 = createEmoteArtworkPlane(THREE, "t_389", "https://i.imgur.com/pEayUXm.png", 0.38, 0.38);
		t389.position.set(624.87, 0.44, -810.5);
		t389.rotation.y = -Math.PI / 2;
		g.add(t389);
		t389.userData.spkmodEasterEggId = "gv_11";
		t389.userData.spkmodEasterEggZone = GHOST_ZONE_ID;
		window.spkmodEasterEggs?.registerMesh?.("gv_11", t389, GHOST_ZONE_ID);

		const t386 = createEmoteArtworkPlane(THREE, "t_386", "https://i.imgur.com/JLHaGEg.png", 0.78, 0.78);
		t386.position.set(622.46, 0.85, -810.5);
		t386.rotation.y = -Math.PI / 2;
		g.add(t386);
		t386.userData.spkmodEasterEggId = "gv_12";
		t386.userData.spkmodEasterEggZone = GHOST_ZONE_ID;
		window.spkmodEasterEggs?.registerMesh?.("gv_12", t386, GHOST_ZONE_ID);
	}

	function buildPlazaArea(THREE, root) {
		const g = new THREE.Group();
		g.name = "gv_area_plaza_open";
		root.add(g);

		const cx = 655.0, cz = -820.0;

		// Flush spectral stone medallion & glow rings (ZERO obstacles / ZERO walls!)
		const outerRing = addMesh(THREE, g, new THREE.RingGeometry(4.2, 4.75, 24), new THREE.MeshBasicMaterial({ color: 0x2dd4bf, transparent: true, opacity: 0.42, side: THREE.DoubleSide, depthWrite: false }), cx, 0.03, cz, -Math.PI / 2, 0, 0);
		const innerRing = addMesh(THREE, g, new THREE.RingGeometry(2.1, 2.55, 24), new THREE.MeshBasicMaterial({ color: 0xa78bfa, transparent: true, opacity: 0.48, side: THREE.DoubleSide, depthWrite: false }), cx, 0.035, cz, -Math.PI / 2, 0, 0);
		outerRing.renderOrder = innerRing.renderOrder = 2;

		// Subtle glowing stepping markers pointing E/W along the boulevard
		const markerMat = new THREE.MeshBasicMaterial({ color: 0x5eead4, transparent: true, opacity: 0.55, depthWrite: false });
		for (const dx of [-8.5, -6.5, 6.5, 8.5]) {
			const m = addMesh(THREE, g, new THREE.CircleGeometry(0.45, 10), markerMat, cx + dx, 0.03, cz, -Math.PI / 2, 0, 0);
			m.renderOrder = 2;
		}

		// 4 Outer corner lantern poles + high overhead string lights (completely walk-through)
		const postMat = new THREE.MeshStandardMaterial({ color: 0x2a2033, roughness: 0.9 });
		const corners = [[645.2, -824.8], [664.8, -824.8], [645.2, -815.2], [664.8, -815.2]];
		for (const [px, pz] of corners) {
			addMesh(THREE, g, new THREE.CylinderGeometry(0.08, 0.1, 4.7, 8), postMat, px, 2.35, pz);
			addMesh(THREE, g, new THREE.SphereGeometry(0.18, 8, 8), new THREE.MeshBasicMaterial({ color: 0x5eead4 }), px, 4.78, pz);
		}
		addStringLights(THREE, g, 645.2, 4.65, -824.8, 664.8, 4.65, -815.2, 12, [0x5eead4, 0xc084fc, 0xfef08a]);
		addStringLights(THREE, g, 645.2, 4.65, -815.2, 664.8, 4.65, -824.8, 12, [0xc084fc, 0x38bdf8, 0x5eead4]);

		// Floating spectral wisps / fireflies drifting around the plaza
		for (let i = 0; i < 18; i++) {
			const m = new THREE.Mesh(
				new THREE.SphereGeometry(0.075, 6, 6),
				new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? 0x5eead4 : 0xc084fc, transparent: true, opacity: 0.82, depthWrite: false })
			);
			m.renderOrder = 10;
			const base = { x: cx + (Math.random() - 0.5) * 18.0, y: 1.5 + Math.random() * 2.8, z: cz + (Math.random() - 0.5) * 8.5, phase: Math.random() * Math.PI * 2 };
			m.position.set(base.x, base.y, base.z);
			g.add(m);
			plazaWisps.push({ mesh: m, ...base });
		}
	}

	function spawnRiverLantern(THREE, fixedX = null) {
		if (!gvGroup || riverLanterns.length >= 12) return;
		const grp = new THREE.Group();
		const base = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.08, 0.42), new THREE.MeshStandardMaterial({ color: 0x452815 }));
		const glow = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.34, 0.28), new THREE.MeshBasicMaterial({ color: 0x5eead4, transparent: true, opacity: 0.88, depthWrite: false }));
		glow.position.y = 0.2;
		glow.renderOrder = 10;
		const top = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.14, 4), new THREE.MeshStandardMaterial({ color: 0x6d28d9 }));
		top.position.y = 0.42;
		top.rotation.y = Math.PI / 4;
		grp.add(base, glow, top);
		const x = Number.isFinite(fixedX) ? fixedX : (681.0 + (Math.random() - 0.5) * 1.4);
		const z = -835.6;
		grp.position.set(x, 0.18, z);
		gvGroup.add(grp);
		riverLanterns.push({ grp, x, z, age: 0, maxLife: 14, phase: Math.random() * Math.PI * 2 });
	}

	function resolveWallCollisions(pos, playerRadius = 0.42) {
		if (!pos) return;
		for (const w of SOLID_WALLS) {
			const minX = w.minX - playerRadius;
			const maxX = w.maxX + playerRadius;
			const minZ = w.minZ - playerRadius;
			const maxZ = w.maxZ + playerRadius;
			if (pos.x > minX && pos.x < maxX && pos.z > minZ && pos.z < maxZ) {
				const dxL = pos.x - minX, dxR = maxX - pos.x, dzT = pos.z - minZ, dzB = maxZ - pos.z;
				const m = Math.min(dxL, dxR, dzT, dzB);
				if (m === dxL) pos.x = minX;
				else if (m === dxR) pos.x = maxX;
				else if (m === dzT) pos.z = minZ;
				else pos.z = maxZ;
			}
		}
	}

	function getLocalVisual(gs) {
		const c = gs?.playerContainer;
		if (!c || !c.children) return null;
		return c.children.find(ch => ch && ch.visible !== false && !ch.userData?.__spkmodFx) || null;
	}

	function updateSeatVisual(gs, pos) {
		const visual = getLocalVisual(gs);
		if (!visual) return;
		if (activeSeat && pos && Math.hypot(pos.x - activeSeat.x, pos.z - activeSeat.z) > 0.28) {
			activeSeat = null;
		}
		const sitEmoteActive = window.spkmodGetActiveSyncedEmote?.() === "sit";
		if (activeSeat) {
			if (!seatedVisualBaseY.has(visual)) seatedVisualBaseY.set(visual, visual.position.y);
			if (!sitEmoteActive) {
				const baseY = seatedVisualBaseY.get(visual);
				visual.position.y += (baseY + activeSeat.seatY - visual.position.y) * 0.3;
			}
		} else if (seatedVisualBaseY.has(visual)) {
			const baseY = seatedVisualBaseY.get(visual);
			if (sitEmoteActive) {
				seatedVisualBaseY.delete(visual);
			} else {
				visual.position.y += (baseY - visual.position.y) * 0.3;
				if (Math.abs(visual.position.y - baseY) < 0.01) {
					visual.position.y = baseY;
					seatedVisualBaseY.delete(visual);
				}
			}
		}
	}

	function showToast(msg) {
		if (!msg || !document.body) return;
		const old = document.getElementById("spkmod-gv-toast");
		if (old) old.remove();
		const el = document.createElement("div");
		el.id = "spkmod-gv-toast";
		el.textContent = msg;
		el.style.cssText = "position:fixed;bottom:192px;left:50%;transform:translateX(-50%);z-index:2147483640;background:rgba(15,23,42,0.94);color:#a5f3fc;border:1px solid #2dd4bf;border-radius:10px;padding:7px 14px;font-size:12px;font-weight:700;box-shadow:0 6px 20px rgba(0,0,0,0.5);pointer-events:none;white-space:nowrap;";
		document.body.appendChild(el);
		setTimeout(() => el.remove(), 2900);
	}

	function ensurePromptEl() {
		if (promptEl && promptEl.isConnected) return promptEl;
		if (!document.body) return null;
		promptEl = document.createElement("button");
		promptEl.id = "spkmod-gv-prompt";
		promptEl.type = "button";
		promptEl.style.cssText = "position:fixed;bottom:152px;left:50%;transform:translateX(-50%);z-index:2147483635;display:none;align-items:center;gap:6px;background:rgba(15,23,42,0.94);color:#99f6e4;border:1.5px solid #2dd4bf;border-radius:999px;padding:6px 14px;font-size:12px;font-weight:800;box-shadow:0 6px 18px rgba(0,0,0,0.5);cursor:pointer;white-space:nowrap;";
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

	function clearBuildingBuff(silent = false, keepHeldToy = false) {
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
		if (prev.heldToy && !keepHeldToy) {
			try { window.spkmodSetHeldToy?.(""); } catch (_) {}
		}
		if (!silent) showToast(tGv("gvToastLeaveArea"));
	}

	function attachBuildingAura(gs, THREE, areaId, heldToy) {
		const grp = new THREE.Group();
		grp.name = "spkmod_gv_player_aura";
		const cols = areaId === "disco" ? [0xec4899, 0x38bdf8, 0xfacc15] : (areaId === "pier" ? [0x5eead4, 0x38bdf8, 0xa78bfa] : [0x34d399, 0xc084fc, 0x5eead4]);
		const parts = [];
		for (let i = 0; i < 10; i++) {
			const m = new THREE.Mesh(
				new THREE.SphereGeometry(0.065, 7, 7),
				new THREE.MeshBasicMaterial({ color: cols[i % cols.length], transparent: true, opacity: 0.85, depthWrite: false })
			);
			m.renderOrder = 10;
			grp.add(m);
			parts.push({ mesh: m, ang: (i / 10) * Math.PI * 2, phase: Math.random() * Math.PI * 2, speed: 1.0 + Math.random() * 0.8 });
		}
		gs.scene.add(grp);
		activeBuildingBuff = { areaId, heldToy, auraGroup: grp, auraParticles: parts };
	}

	function triggerInteractable(def) {
		const gs = getGs();
		const THREE = getThree();
		if (!gs?.scene || !gs?.playerContainer || !THREE) return;

		if (def.wishBoard) {
			window.spkmodWishBoard?.openAt?.({ x: 643.5, z: -820.5, zoneId: GHOST_ZONE_ID });
			return;
		}

		if (def.cycleVibe) {
			discoVibeIdx = (discoVibeIdx + 1) % VIBE_ORDER.length;
			applyVibeColors();
			const vName = tGv(VIBES[VIBE_ORDER[discoVibeIdx]].labelKey);
			showToast(tGv("gvToastDiscoVibe", { v: vName }));
			if (def.tones) try { window.spkmodPlayUiTone?.(def.tones, 0.1, 0.06); } catch (_) {}
			return;
		}

		if (def.launchLantern) {
			const now = Date.now();
			const rem = LANTERN_COOLDOWN_MS - (now - lastLanternLaunchAt);
			if (rem > 0) {
				showToast(tGv("gvToastLanternCooldown", { s: Math.ceil(rem / 1000) }));
				return;
			}
			lastLanternLaunchAt = now;
			const lx = +(681.0 + (Math.random() - 0.5) * 1.4).toFixed(2);
			spawnRiverLantern(THREE, lx);
			try { window.spkmodSocialHub?.broadcastVillageFx?.("ghost_lantern", { x: lx }); } catch (_) {}
		}
		clearBuildingBuff(true, !!def.toy);

		if (def.snapPos) {
			activeSeat = { x: def.snapPos.x, z: def.snapPos.z, seatY: def.snapPos.seatY || 0.20, yaw: def.snapPos.yaw };
			gs.playerContainer.position.x = def.snapPos.x;
			gs.playerContainer.position.z = def.snapPos.z;
			if (def.snapPos.yaw !== undefined && gs.playerContainer.rotation) gs.playerContainer.rotation.y = def.snapPos.yaw;
		}
		if (def.toy) try { window.spkmodSetHeldToy?.(def.toy); } catch (_) {}
		let toastMsg = def.toastKey ? tGv(def.toastKey) : "";
		if (def.cycleDance) {
			const danceId = DISCO_DANCES[discoDanceIdx];
			discoDanceIdx = (discoDanceIdx + 1) % DISCO_DANCES.length;
			if (danceId === "vanilla_dance") {
				try { window.spkmodStopSyncedEmote?.(); } catch (_) {}
				try {
					const emId = (typeof Emotes !== "undefined" && Emotes.Dance !== undefined) ? Emotes.Dance : 16;
					gs.sendEmoteNow?.(emId);
				} catch (_) {}
				toastMsg = `${toastMsg} (💃)`;
			} else {
				try { window.spkmodPlaySyncedEmote?.(danceId); } catch (_) {}
				const danceName = window.spkmodGetSyncedEmoteLabel?.(danceId) || danceId;
				toastMsg = `${toastMsg} (${danceName})`;
			}
		} else if (def.emote) {
			if (def.emote === "sit" && window.spkmodGetActiveSyncedEmote?.() === "sit") {
				try { window.spkmodStopSyncedEmote?.(); } catch (_) {}
			}
			try { window.spkmodPlaySyncedEmote?.(def.emote); } catch (_) {}
		}
		if (def.tones) try { window.spkmodPlayUiTone?.(def.tones, 0.1, 0.06); } catch (_) {}

		attachBuildingAura(gs, THREE, def.areaId, def.toy || "");
		if (toastMsg) showToast(toastMsg);
	}

	// Sync initial river lantern launches across nearby players in Zone 304
	if (typeof window !== "undefined") {
		window.addEventListener("spkmod-social-event", (e) => {
			const d = e?.detail;
			if (!d || d.social?.kind !== "villagefx" || d.social?.value !== "ghost_lantern") return;
			const gs = getGs();
			const myName = String(gs?.myPlayerName || "").trim().toLowerCase();
			const sender = String(d.username || "").trim().toLowerCase();
			if (myName && sender && sender === myName) return;
			if (!isInGhostVillage() || !ensureBuilt()) return;
			const THREE = getThree();
			if (!THREE) return;
			spawnRiverLantern(THREE, Number(d.social.x));
		});
	}

	// --- Per-Area Scenic Camera System ---
	function ensureCamHook() {
		const gs = getGs();
		const sc = gs?.scene;
		if (!sc || camHookedScene === sc) return;
		camHookedScene = sc;
		const prev = sc.onBeforeRender;
		sc.onBeforeRender = function (...args) {
			if (typeof prev === "function") prev.apply(this, args);
			if (!camActiveArea || !gs.camera || window.spkmodFreecamActive) return;
			const preset = AREA_CAMERAS[camActiveArea]?.presets?.[camPresetIdx];
			if (!preset) return;
			try {
				const THREE = getThree();
				if (THREE && typeof THREE.Vector3 === "function") {
					if (!camCurrPos) camCurrPos = new THREE.Vector3(preset.pos[0], preset.pos[1], preset.pos[2]);
					if (!camCurrLook) camCurrLook = new THREE.Vector3(preset.lookAt[0], preset.lookAt[1], preset.lookAt[2]);
					camCurrPos.x += (preset.pos[0] - camCurrPos.x) * 0.16;
					camCurrPos.y += (preset.pos[1] - camCurrPos.y) * 0.16;
					camCurrPos.z += (preset.pos[2] - camCurrPos.z) * 0.16;
					camCurrLook.x += (preset.lookAt[0] - camCurrLook.x) * 0.16;
					camCurrLook.y += (preset.lookAt[1] - camCurrLook.y) * 0.16;
					camCurrLook.z += (preset.lookAt[2] - camCurrLook.z) * 0.16;
					gs.camera.position.copy(camCurrPos);
					gs.camera.lookAt(camCurrLook);
				} else {
					gs.camera.position.set(preset.pos[0], preset.pos[1], preset.pos[2]);
					gs.camera.lookAt(preset.lookAt[0], preset.lookAt[1], preset.lookAt[2]);
				}
				gs.camera.updateMatrixWorld(true);
			} catch (_) {}
		};
	}

	function setVillageCam(areaId, presetIdx = 0) {
		if (!areaId || !AREA_CAMERAS[areaId]) {
			camActiveArea = null;
			camPresetIdx = 0;
			camCurrPos = null;
			camCurrLook = null;
			lastCamUiSig = "";
			return null;
		}
		const presets = AREA_CAMERAS[areaId].presets;
		const safeIdx = ((Number(presetIdx) || 0) % presets.length + presets.length) % presets.length;
		const wasOff = !camActiveArea;
		camActiveArea = areaId;
		camPresetIdx = safeIdx;
		const preset = presets[safeIdx];
		const THREE = getThree();
		if (wasOff && THREE && typeof THREE.Vector3 === "function") {
			camCurrPos = new THREE.Vector3(preset.pos[0], preset.pos[1], preset.pos[2]);
			camCurrLook = new THREE.Vector3(preset.lookAt[0], preset.lookAt[1], preset.lookAt[2]);
		}
		ensureCamHook();
		lastCamUiSig = "";
		return { areaId: camActiveArea, presetIdx: camPresetIdx };
	}

	function ensureCamBarEl() {
		if (camBarEl && camBarEl.isConnected) return camBarEl;
		if (!document.body) return null;
		camBarEl = document.createElement("div");
		camBarEl.id = "spkmod-gv-cam-bar";
		camBarEl.style.cssText = "display:none;position:fixed;bottom:124px;right:14px;z-index:2147483635;align-items:center;gap:6px;";

		camMainBtn = document.createElement("button");
		camMainBtn.type = "button";
		camMainBtn.style.cssText = "padding:5px 11px;border-radius:999px;background:rgba(15,23,42,0.92);border:1.5px solid #2dd4bf;color:#ccfbf1;font-size:11px;font-weight:800;cursor:pointer;box-shadow:0 4px 14px rgba(0,0,0,0.6);white-space:nowrap;";
		camMainBtn.onclick = (e) => {
			e.stopPropagation();
			const p = getGs()?.playerContainer?.position;
			if (!p) return;
			if (!camActiveArea) {
				const area = getPlayerAreaId(p.x, p.z, 0.8);
				if (area) setVillageCam(area, 0);
				return;
			}
			const cfg = AREA_CAMERAS[camActiveArea];
			if (!cfg || cfg.presets.length <= 1) setVillageCam(null);
			else setVillageCam(camActiveArea, (camPresetIdx + 1) % cfg.presets.length);
		};

		camExitBtn = document.createElement("button");
		camExitBtn.type = "button";
		camExitBtn.style.cssText = "display:none;padding:5px 10px;border-radius:999px;background:rgba(127,29,29,0.94);border:1.5px solid #f87171;color:#fee2e2;font-size:11px;font-weight:800;cursor:pointer;box-shadow:0 4px 14px rgba(0,0,0,0.6);white-space:nowrap;";
		camExitBtn.onclick = (e) => {
			e.stopPropagation();
			setVillageCam(null);
		};

		camBarEl.appendChild(camMainBtn);
		camBarEl.appendChild(camExitBtn);
		document.body.appendChild(camBarEl);
		return camBarEl;
	}

	function updateCamUi(p, curLang) {
		if (camActiveArea && p && !isPointInArea(p.x, p.z, camActiveArea, GRACE_MARGIN_M + 2.5)) setVillageCam(null);
		if (!p || document.body?.classList?.contains("spkmod-ui-hidden")) {
			if (camBarEl) camBarEl.style.display = "none";
			return;
		}
		const curArea = camActiveArea || getPlayerAreaId(p.x, p.z, 0.8);
		if (!curArea || !AREA_CAMERAS[curArea]) {
			if (camBarEl) camBarEl.style.display = "none";
			return;
		}
		const bar = ensureCamBarEl();
		if (!bar) return;
		bar.style.display = "inline-flex";
		const sig = `${curArea}|${camActiveArea || ""}|${camPresetIdx}|${curLang}`;
		if (sig === lastCamUiSig) return;
		lastCamUiSig = sig;
		const cfg = AREA_CAMERAS[curArea];
		if (camActiveArea) {
			const preset = cfg.presets[camPresetIdx];
			const cnt = cfg.presets.length > 1 ? ` (${camPresetIdx + 1}/${cfg.presets.length})` : "";
			camMainBtn.textContent = `🎥 ${tGv(preset.labelKey)}${cnt}`;
			camMainBtn.title = tGv("gvCamSwitchHint");
			camMainBtn.style.background = "rgba(17,94,89,0.95)";
			camExitBtn.textContent = tGv("gvCamExit");
			camExitBtn.style.display = "inline-flex";
		} else {
			camMainBtn.textContent = `🎥 ${tGv(cfg.labelKey)}`;
			camMainBtn.title = tGv(cfg.labelKey);
			camMainBtn.style.background = "rgba(15,23,42,0.92)";
			camExitBtn.style.display = "none";
		}
	}

	function disposeVillage() {
		window.spkmodEasterEggs?.unregisterZone?.(GHOST_ZONE_ID);
		clearBuildingBuff(true);
		setVillageCam(null);
		if (camBarEl) camBarEl.style.display = "none";
		if (didSuppressAura) {
			window.spkmodSuppressLocalAura = false;
			didSuppressAura = false;
		}
		const gs = getGs();
		activeSeat = null;
		if (gs) {
			const visual = getLocalVisual(gs);
			if (visual && seatedVisualBaseY.has(visual)) {
				visual.position.y = seatedVisualBaseY.get(visual);
				seatedVisualBaseY.delete(visual);
			}
		}
		hidePrompt();
		discoTiles = [];
		eqBars = [];
		discoBallGrp = null;
		discoBallRayMat = null;
		discoBallHaloMat = null;
		discoTurntables = [];
		discoWoofers = [];
		discoBeams = [];
		discoTrimMats = [];
		discoSofaMats = [];
		discoRopeMats = [];
		discoSparkles = [];
		bonfireFlames = [];
		wispPuffs = [];
		riverLanterns = [];
		plazaWisps = [];
		gvNameplates = [];
		lastGvNameplateLang = "";
		if (gvWishScroll) {
			try { gvWishScroll.dispose(); } catch (_) {}
			gvWishScroll = null;
		}
		if (gvGroup) {
			try {
				gvGroup.removeFromParent();
				const disposed = new Set();
				gvGroup.traverse(o => {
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
			gvGroup = null;
			gvScene = null;
		}
	}

	function ensureBuilt() {
		const gs = getGs();
		const THREE = getThree();
		if (!gs?.scene || !THREE) return false;
		if (gvGroup && gvScene === gs.scene) return true;
		disposeVillage();
		gvGroup = new THREE.Group();
		gvGroup.name = "spkmod_ghost_village";
		gvScene = gs.scene;
		gs.scene.add(gvGroup);
		buildDiscoArea(THREE, gvGroup);
		buildPierArea(THREE, gvGroup);
		buildCafeArea(THREE, gvGroup);
		buildPlazaArea(THREE, gvGroup);

		// Floating live-mutating spectral nameplates for all 7 main Ghost Village interactables
		createGvNameplate(THREE, gvGroup, 678.0, 2.15, -807.5, "gvPromptDiscoDj", 0.0);
		createGvNameplate(THREE, gvGroup, 678.0, 1.65, -810.6, "gvPromptDiscoFloor", 0.6);
		createGvNameplate(THREE, gvGroup, 675.4, 1.85, -807.6, "gvPromptDiscoGlowstick", 1.2);
		createGvNameplate(THREE, gvGroup, 681.0, 1.85, -829.5, "gvPromptPierBonfire", 1.8);
		createGvNameplate(THREE, gvGroup, 681.0, 1.85, -833.7, "gvPromptPierLantern", 2.4);
		createGvNameplate(THREE, gvGroup, 626.5, 1.95, -809.6, "gvPromptCafeBoba", 3.0);
		createGvNameplate(THREE, gvGroup, 626.5, 1.95, -811.8, "gvPromptCafeLantern", 3.6);

		// Wishing Board & Floating Wish Scroll (Shoreline plaza, clear of Café entrance)
		if (window.spkmodWishBoard) {
			window.spkmodWishBoard.buildBoardProp(THREE, gvGroup, { x: 643.5, z: -821.5, yaw: 0.25, woodHex: 0x2a1b3d });
			createGvNameplate(THREE, gvGroup, 643.5, 2.38, -821.5, "wbPromptShrineWish", 4.1);
			gvWishScroll = window.spkmodWishBoard.createScrollBoard(THREE, gvGroup, {
				x: 643.5, y: 3.80, z: -823.2, rotY: 0.25, rotX: 0.08, theme: "ghost"
			});
		}
		lastGvNameplateLang = getActiveLang();

		// Batch static procedural geometry per area while preserving all animated / vibe-recolored objects
		const exclude = new Set();
		for (const tl of discoTiles) exclude.add(tl.mesh);
		for (const eq of eqBars) exclude.add(eq.mesh);
		if (discoBallGrp) exclude.add(discoBallGrp);
		for (const tt of discoTurntables) exclude.add(tt);
		for (const wf of discoWoofers) exclude.add(wf.mesh);
		for (const bm of discoBeams) exclude.add(bm.pivot);
		for (const sp of discoSparkles) exclude.add(sp.mesh);
		for (const f of bonfireFlames) exclude.add(f);
		for (const sp of plazaWisps) exclude.add(sp.mesh);
		for (const item of discoTrimMats) exclude.add(item.mat);
		for (const item of discoSofaMats) exclude.add(item.mat);
		for (const m of discoRopeMats) exclude.add(m);
		for (const np of gvNameplates) exclude.add(np.sprite);
		if (gvWishScroll?.group) exclude.add(gvWishScroll.group);
		for (const child of gvGroup.children) {
			optimizeStaticArea(THREE, child, exclude);
		}
		return true;
	}

	function tick(ts) {
		animRaf = requestAnimationFrame(tick);
		if (!isInGhostVillage()) {
			if (gvGroup || activeBuildingBuff || didSuppressAura) disposeVillage();
			return;
		}
		if (!ensureBuilt()) return;
		const gs = getGs();
		const THREE = getThree();
		const t = ts * 0.001;
		const v = VIBES[VIBE_ORDER[discoVibeIdx]] || VIBES.neon;
		const beat = Math.pow(Math.max(0, Math.sin(t * 6.7)), 2);
		const pattern = Math.floor(t / 5.5) % 3;

		// Animate 8x8 LED Dance Floor (every other frame when Crowd/FPS Boost is active)
		const perfThrottled = !!window.spkmodIsPerfThrottled?.();
		ledFrameParity = (ledFrameParity + 1) & 1;
		if (!perfThrottled || ledFrameParity === 0) {
			for (let i = 0; i < discoTiles.length; i++) {
				const tl = discoTiles[i];
				let cIdx = 0, bright = 0.65;
				if (pattern === 0) {
					const d = Math.hypot(tl.ix - 3.5, tl.iz - 3.5);
					cIdx = Math.floor(d + t * 3.2) % v.tiles.length;
					bright = 0.42 + 0.58 * (0.5 + 0.5 * Math.sin(d * 1.4 - t * 6.8));
				} else if (pattern === 1) {
					cIdx = Math.floor(tl.ix + tl.iz + t * 4.0) % v.tiles.length;
					bright = 0.5 + 0.5 * (0.5 + 0.5 * Math.sin((tl.ix - tl.iz) * 0.9 + t * 5.2));
				} else {
					const alt = (tl.ix + tl.iz + Math.floor(t * 2.2)) % 2;
					cIdx = (alt ? 0 : 2) + (Math.floor(t * 0.8) % 2);
					bright = alt ? (0.72 + beat * 0.28) : 0.22;
				}
				tl.mat.color.setHex(v.tiles[cIdx % v.tiles.length]).multiplyScalar(bright);
			}
		}

		// Equalizer, disco ball, turntables, woofers, sweeping lasers
		for (const eq of eqBars) {
			const h = 0.4 + (0.5 + 0.5 * Math.sin(t * 9.5 + eq.idx * 0.85)) * (1.45 + beat * 0.6);
			eq.mesh.scale.y = h;
			eq.mesh.position.y = 0.62 + h * 0.5;
		}
		if (discoBallGrp) {
			discoBallGrp.rotation.y = t * 0.55;
			discoBallGrp.rotation.z = Math.sin(t * 0.45) * 0.14;
		}
		for (const np of gvNameplates) {
			if (np.sprite) np.sprite.position.y = np.baseY + Math.sin(t * 2.0 + np.phase) * 0.045;
		}
		if (gvWishScroll) {
			gvWishScroll.update(ts, t, perfThrottled);
			window.spkmodWishBoard?.fetchWishes?.(false);
		}
		if (discoBallRayMat && discoBallHaloMat && v.beams.length > 0) {
			const cPos = (t * 0.22) % v.beams.length;
			const cIdxA = Math.floor(cPos);
			const cIdxB = (cIdxA + 1) % v.beams.length;
			const cFrac = cPos - cIdxA;
			const colA = new THREE.Color(v.beams[cIdxA]);
			const colB = new THREE.Color(v.beams[cIdxB]);
			discoBallRayMat.color.copy(colA).lerp(colB, cFrac);
			discoBallHaloMat.color.copy(discoBallRayMat.color);
			discoBallRayMat.opacity = (perfThrottled ? 0.14 : 0.18) + beat * 0.09;
		}
		for (const tt of discoTurntables) tt.rotation.y = t * 3.2;
		for (const wf of discoWoofers) wf.mesh.scale.setScalar(1 + beat * 0.2);
		for (const bm of discoBeams) {
			bm.pivot.rotation.z = Math.sin(t * (1.1 + bm.idx * 0.22) + bm.idx * 1.57) * 0.52;
			bm.pivot.rotation.x = Math.cos(t * (0.9 + bm.idx * 0.18) + bm.idx * 1.57) * 0.45;
		}
		for (const sp of discoSparkles) {
			const a = sp.ang + t * sp.spd;
			sp.mesh.position.set(678.0 + Math.cos(a) * sp.rad, sp.y + Math.sin(t * 2.2 + sp.phase) * 0.28, -810.6 + Math.sin(a) * sp.rad);
		}

		// Spectral bonfire flicker & rising wisps
		bonfireFlames.forEach((f, idx) => {
			f.scale.y = 0.88 + Math.sin(t * 10 + idx * 1.9) * 0.2;
			f.scale.x = 0.92 + Math.cos(t * 8 + idx) * 0.1;
		});
		if (ts - lastAmbientSpawn > (perfThrottled ? 700 : 340) && wispPuffs.length < (perfThrottled ? 8 : 18) && gvGroup && THREE) {
			lastAmbientSpawn = ts;
			if (!sharedWispGeo) {
				sharedWispGeo = new THREE.SphereGeometry(1, 6, 6);
				sharedWispGeo.userData = { __spkmodPooled: true };
			}
			const m = new THREE.Mesh(
				sharedWispGeo,
				new THREE.MeshBasicMaterial({ color: Math.random() < 0.5 ? 0x5eead4 : 0xa78bfa, transparent: true, opacity: 0.48, depthWrite: false })
			);
			m.scale.setScalar(0.11 + Math.random() * 0.08);
			m.renderOrder = 10;
			m.position.set(681.0 + (Math.random() - 0.5) * 0.7, 0.95, -829.5 + (Math.random() - 0.5) * 0.7);
			gvGroup.add(m);
			wispPuffs.push({ mesh: m, age: 0, maxLife: 2.8 });
		}
		for (let i = wispPuffs.length - 1; i >= 0; i--) {
			const wp = wispPuffs[i];
			wp.age += 0.016;
			wp.mesh.position.y += 0.016;
			wp.mesh.scale.addScalar(0.004);
			wp.mesh.material.opacity = Math.max(0, 0.48 * (1 - wp.age / wp.maxLife));
			if (wp.age >= wp.maxLife) {
				wp.mesh.removeFromParent();
				if (wp.mesh.geometry && !wp.mesh.geometry.userData?.__spkmodPooled) wp.mesh.geometry.dispose();
				wp.mesh.material.dispose();
				wispPuffs.splice(i, 1);
			}
		}

		// Floating River Lanterns drifting north across deep river
		for (let i = riverLanterns.length - 1; i >= 0; i--) {
			const rl = riverLanterns[i];
			rl.age += 0.016;
			rl.grp.position.z = rl.z - rl.age * 0.36;
			rl.grp.position.x = rl.x + Math.sin(t * 1.1 + rl.phase) * 0.4;
			rl.grp.position.y = 0.18 + Math.sin(t * 2.4 + rl.phase) * 0.04;
			if (rl.age >= rl.maxLife) {
				rl.grp.removeFromParent();
				rl.grp.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); });
				riverLanterns.splice(i, 1);
			}
		}

		for (const sp of plazaWisps) {
			sp.mesh.position.y = sp.y + Math.sin(t * 1.5 + sp.phase) * 0.35;
		}

		// Player collision, seat, aura suppression, interaction prompt & camera
		const p = gs.playerContainer?.position;
		if (p) {
			resolveWallCollisions(p);
			updateSeatVisual(gs, p);
			const inside = isInAnyBuilding(p.x, p.z);
			if (inside) {
				window.spkmodSuppressLocalAura = true;
				didSuppressAura = true;
			} else if (didSuppressAura) {
				window.spkmodSuppressLocalAura = false;
				didSuppressAura = false;
			}

			if (activeBuildingBuff) {
				if (!isPointInArea(p.x, p.z, activeBuildingBuff.areaId, GRACE_MARGIN_M)) {
					clearBuildingBuff(false);
				} else if (activeBuildingBuff.auraGroup && activeBuildingBuff.auraParticles) {
					activeBuildingBuff.auraGroup.position.set(p.x, p.y, p.z);
					for (const pt of activeBuildingBuff.auraParticles) {
						const ang = pt.ang + t * pt.speed;
						pt.mesh.position.set(Math.cos(ang) * 0.62, 0.55 + Math.sin(t * 2.3 + pt.phase) * 0.32, Math.sin(ang) * 0.62);
					}
				}
			}

			const curLang = getActiveLang();
			if (gvNameplates.length && curLang !== lastGvNameplateLang) {
				refreshGvNameplates();
			}
			updateCamUi(p, curLang);
			let best = null, bestD = Infinity;
			for (const def of INTERACTABLES) {
				const d = Math.hypot(p.x - def.x, p.z - def.z);
				if (d <= def.radius && d < bestD) { bestD = d; best = def; }
			}
			if (best) {
				const changed = activeInteractable !== best || lastLangSeen !== curLang;
				activeInteractable = best;
				lastLangSeen = curLang;
				const el = ensurePromptEl();
				if (el) {
					if (changed) el.textContent = tGv(best.promptKey);
					el.style.display = "inline-flex";
				}
			} else {
				hidePrompt();
			}
		}
	}

	window.addEventListener("keydown", (e) => {
		if (e.code === "Escape" && camActiveArea && isInGhostVillage()) {
			setVillageCam(null);
			return;
		}
		if (e.code !== "KeyF" || e.repeat || e.ctrlKey || e.altKey || e.metaKey) return;
		const tag = document.activeElement?.tagName;
		if (tag === "INPUT" || tag === "TEXTAREA" || document.activeElement?.isContentEditable) return;
		if (!isInGhostVillage() || !activeInteractable) return;
		e.preventDefault();
		triggerInteractable(activeInteractable);
	});

	if (!animRaf) animRaf = requestAnimationFrame(tick);

	function getSeatLiftForPos(pos) {
		if (!pos || !isInGhostVillage()) return 0;
		for (const it of INTERACTABLES) {
			if (!it.snapPos) continue;
			if (Math.hypot(pos.x - it.snapPos.x, pos.z - it.snapPos.z) <= 0.55) {
				return it.snapPos.seatY || 0.36;
			}
		}
		return 0;
	}

	return {
		isInGhostVillage,
		clearBuildingBuff,
		disposeVillage,
		setVillageCam,
		getSeatLiftForPos,
		getSolidWalls: () => isInGhostVillage() ? SOLID_WALLS : [],
		getActiveCam: () => camActiveArea ? { areaId: camActiveArea, presetIdx: camPresetIdx } : null,
		getActiveBuff: () => activeBuildingBuff ? { areaId: activeBuildingBuff.areaId, heldToy: activeBuildingBuff.heldToy } : null
	};
})();
window.spkmodGhostVillage = spkmodGhostVillage;
