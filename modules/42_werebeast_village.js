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
	const BELL_COOLDOWN_MS = 5000;
	const WISH_STORAGE_KEY = "spkmod-wb-daily-wish";

	// Exact building bounds (in Zone 204 coordinates)
	// Onsen north rest alcove shifted slightly east from X:769.5 -> X:770.3 to clear vanilla west rocks
	const AREA_BOUNDS = {
		onsen: [
			{ minX: 765, maxX: 775, minZ: -60, maxZ: -52 },
			{ minX: 770.3, maxX: 775, minZ: -69, maxZ: -60 }
		],
		tavern: [
			{ minX: 761, maxX: 775, minZ: -48, maxZ: -39 }
		],
		market: [
			{ minX: 725, maxX: 738, minZ: -48, maxZ: -39 }
		],
		shrine: [
			{ minX: 725, maxX: 741, minZ: -61, maxZ: -52 }
		],
		alley: [
			{ minX: 726, maxX: 732, minZ: -73, maxZ: -61 }
		],
		plaza: [
			{ minX: 743, maxX: 754, minZ: -54, maxZ: -45 }
		]
	};

	// Per-area scenic camera views (same onBeforeRender preset pattern as Concert Hall)
	const AREA_CAMERAS = {
		onsen: {
			labelKey: "wbCamAreaOnsen",
			presets: [
				{ id: "onsen_pool", labelKey: "wbCamOnsenPool", pos: [763.6, 3.3, -52.2], lookAt: [770.8, 0.8, -56.5] },
				{ id: "onsen_alcove", labelKey: "wbCamOnsenAlcove", pos: [772.25, 2.55, -60.6], lookAt: [772.25, 0.85, -65.2] }
			]
		},
		tavern: {
			labelKey: "wbCamAreaTavern",
			presets: [
				{ id: "tavern_bar", labelKey: "wbCamTavernBar", pos: [761.8, 2.65, -43.5], lookAt: [771.2, 1.15, -43.5] },
				{ id: "tavern_chef", labelKey: "wbCamTavernChef", pos: [773.1, 2.4, -46.4], lookAt: [768.6, 1.0, -42.1] }
			]
		},
		market: {
			labelKey: "wbCamAreaMarket",
			presets: [
				{ id: "market_wide", labelKey: "wbCamMarketWide", pos: [738.6, 3.8, -38.4], lookAt: [730.8, 0.9, -44.0] },
				{ id: "market_street", labelKey: "wbCamMarketStreet", pos: [735.6, 1.95, -43.6], lookAt: [728.8, 1.0, -43.6] }
			]
		},
		shrine: {
			labelKey: "wbCamAreaShrine",
			presets: [
				{ id: "shrine_bell", labelKey: "wbCamShrineBell", pos: [729.5, 2.35, -50.4], lookAt: [729.5, 1.65, -56.8] },
				{ id: "shrine_scenic", labelKey: "wbCamShrineScenic", pos: [742.2, 3.6, -50.8], lookAt: [732.0, 1.5, -56.5] }
			]
		},
		alley: {
			labelKey: "wbCamAreaAlley",
			presets: [
				{ id: "alley_tunnel", labelKey: "wbCamAlleyTunnel", pos: [729.5, 1.95, -61.8], lookAt: [729.5, 1.45, -70.2] },
				{ id: "alley_portrait", labelKey: "wbCamAlleyPortrait", pos: [727.6, 1.55, -67.6], lookAt: [730.8, 1.4, -70.0] }
			]
		},
		plaza: {
			labelKey: "wbCamAreaPlaza",
			presets: [
				{ id: "plaza_wide", labelKey: "wbCamPlazaWide", pos: [748.5, 6.2, -39.2], lookAt: [748.5, 1.0, -50.5] }
			]
		}
	};

	// Expanded hot spring pool inner water bounds (lowered water + gentle soak drop so full face stays visible)
	const ONSEN_POOL_RECT = { minX: 767.2, maxX: 773.8, minZ: -59.8, maxZ: -53.2 };
	const ONSEN_WATER_Y = 0.44;
	const ONSEN_SOAK_DROP_Y = 0.18;

	// Solid AABB colliders matching every physical wall, fence, counter, stall, table, chair, bench, sign, and prop
	const SOLID_WALLS = [
		// Area 1 (Onsen): outer bamboo fences, alcove props, and pool rock rim (leaving ONLY west ladder Z:-57.0..-55.6 open!)
		{ minX: 774.65, maxX: 775.15, minZ: -69.0, maxZ: -52.0 }, // East fence
		{ minX: 770.3, maxX: 775.15, minZ: -69.1, maxZ: -68.6 },  // North alcove back fence
		{ minX: 770.2, maxX: 770.7, minZ: -69.0, maxZ: -60.2 },   // North alcove west fence (shifted east!)
		{ minX: 770.85, maxX: 772.25, minZ: -68.65, maxZ: -67.65 }, // Blanket chest against north fence
		{ minX: 772.55, maxX: 773.95, minZ: -68.65, maxZ: -67.65 }, // Winter planter against north fence
		{ minX: 771.65, maxX: 772.85, minZ: -65.1, maxZ: -63.9 }, // Alcove tea table
		// Onsen pool rock rim walls (west ladder Z:-57.0..-55.6 AND north ladder X:771.1..772.7 are passable)
		{ minX: 766.75, maxX: 771.1, minZ: -60.25, maxZ: -59.55 },  // Pool north-west rock rim
		{ minX: 772.7, maxX: 774.25, minZ: -60.25, maxZ: -59.55 },  // Pool north-east rock rim
		{ minX: 766.75, maxX: 774.25, minZ: -53.45, maxZ: -52.75 }, // Pool south rock rim
		{ minX: 773.55, maxX: 774.25, minZ: -60.25, maxZ: -52.75 }, // Pool east rock rim
		{ minX: 766.75, maxX: 767.35, minZ: -60.25, maxZ: -57.0 },  // Pool west-north rock rim
		{ minX: 766.75, maxX: 767.35, minZ: -55.6, maxZ: -52.75 },  // Pool west-south rock rim
		{ minX: 772.35, maxX: 773.45, minZ: -54.65, maxZ: -53.55 }, // Onsen SE corner Urorong prop

		// Area 2 (Tavern / Izakaya): back wall, perimeter fences, L-counter, 6 stools, hearth, sign, east kitchen line, grill
		{ minX: 774.15, maxX: 774.65, minZ: -47.7, maxZ: -39.3 }, // East timber back wall
		{ minX: 765.5, maxX: 774.5, minZ: -48.05, maxZ: -47.65 }, // North perimeter fence
		{ minX: 765.5, maxX: 774.5, minZ: -39.35, maxZ: -38.95 }, // South perimeter fence
		{ minX: 770.2, maxX: 771.32, minZ: -46.69, maxZ: -40.31 }, // Serving counter main N-S leg
		{ minX: 766.81, maxX: 770.39, minZ: -41.42, maxZ: -40.3 }, // Serving counter south E-W wing
		{ minX: 771.35, maxX: 772.1, minZ: -44.2, maxZ: -42.8 },  // Charcoal yakitori grill
		{ minX: 765.45, maxX: 766.95, minZ: -46.15, maxZ: -44.65 }, // Hearth firepit (west front edge)
		{ minX: 765.25, maxX: 765.95, minZ: -40.75, maxZ: -39.85 }, // Izakaya sign board
		{ minX: 773.05, maxX: 774.25, minZ: -47.2, maxZ: -39.5 }, // Tight east back-wall kitchen line (incl. tucked barrels)
		{ minX: 762.4, maxX: 763.6, minZ: -44.2, maxZ: -42.8 },   // Izakaya outdoor porch table

		// Area 3 (Winter Market Corner — redesigned spacious layout, EVERYTHING solid!)
		{ minX: 726.1, maxX: 728.3, minZ: -46.9, maxZ: -44.1 },   // Hotteok stall (top-right / north-east)
		{ minX: 728.25, maxX: 729.75, minZ: -42.35, maxZ: -40.85 }, // Parasol cafe table
		{ minX: 732.0, maxX: 734.6, minZ: -41.2, maxZ: -39.2 },   // Cake stall (south-west / left edge)
		{ minX: 731.7, maxX: 732.7, minZ: -44.3, maxZ: -43.3 },   // Sparkler bucket (center)
		{ minX: 736.3, maxX: 737.7, minZ: -40.6, maxZ: -39.2 },   // Gift box stack (bottom-left corner)
		{ minX: 729.6, maxX: 730.8, minZ: -47.85, maxZ: -46.75 }, // Apple crate (east edge)
		{ minX: 735.1, maxX: 736.1, minZ: -41.0, maxZ: -40.0 },   // Market sign board
		{ minX: 726.85, maxX: 727.95, minZ: -47.85, maxZ: -46.85 }, // Log-snow (east edge)
		{ minX: 736.3, maxX: 737.3, minZ: -47.3, maxZ: -46.3 },   // Crate-winter (NE edge)

		// Area 4 (Totem Shrine / Wishing Bell — wishing board moved clear of SW belfry pillar!)
		{ minX: 725.3, maxX: 727.4, minZ: -53.35, maxZ: -52.15 }, // Wishing board (ema rack)
		{ minX: 725.8, maxX: 726.8, minZ: -60.0, maxZ: -59.0 },   // Left totem pole
		{ minX: 732.2, maxX: 733.2, minZ: -60.0, maxZ: -59.0 },   // Right totem pole
		{ minX: 728.85, maxX: 730.15, minZ: -57.15, maxZ: -55.85 }, // Bell stone pedestal
		{ minX: 727.0, maxX: 727.6, minZ: -59.0, maxZ: -58.4 },   // Spread belfry post NW
		{ minX: 731.4, maxX: 732.0, minZ: -59.0, maxZ: -58.4 },   // Spread belfry post NE
		{ minX: 727.0, maxX: 727.6, minZ: -54.6, maxZ: -54.0 },   // Spread belfry post SW
		{ minX: 731.4, maxX: 732.0, minZ: -54.6, maxZ: -54.0 },   // Spread belfry post SE
		{ minX: 738.1, maxX: 738.9, minZ: -58.7, maxZ: -57.9 },  // East torii pillar N
		{ minX: 738.1, maxX: 738.9, minZ: -55.1, maxZ: -54.3 },  // East torii pillar S

		// Area 6 (Secret Lantern Alley — outer arch pillar edges only, central walkway X:727.9..731.1 stays wide open!)
		{ minX: 727.3, maxX: 727.9, minZ: -62.75, maxZ: -62.25 },
		{ minX: 731.1, maxX: 731.7, minZ: -62.75, maxZ: -62.25 },
		{ minX: 727.3, maxX: 727.9, minZ: -65.25, maxZ: -64.75 },
		{ minX: 731.1, maxX: 731.7, minZ: -65.25, maxZ: -64.75 },
		{ minX: 727.3, maxX: 727.9, minZ: -67.75, maxZ: -67.25 },
		{ minX: 731.1, maxX: 731.7, minZ: -67.75, maxZ: -67.25 },
		{ minX: 727.3, maxX: 727.9, minZ: -70.25, maxZ: -69.75 },
		{ minX: 731.1, maxX: 731.7, minZ: -70.25, maxZ: -69.75 }
	];


	const FORTUNE_TIERS = [
		{ tier: "great", weight: 2, keys: ["wbFortuneGreat1", "wbFortuneGreat2", "wbFortuneGreat3"] },
		{ tier: "good", weight: 4, keys: ["wbFortuneGood1", "wbFortuneGood2", "wbFortuneGood3"] },
		{ tier: "small", weight: 4, keys: ["wbFortuneSmall1", "wbFortuneSmall2", "wbFortuneSmall3"] },
		{ tier: "chilly", weight: 2, keys: ["wbFortuneChilly1", "wbFortuneChilly2", "wbFortuneChilly3"] }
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

	function tWb(key, vars = null) {
		let str = key;
		try {
			if (typeof tCustom === "function") str = tCustom(key, key);
		} catch (_) {}
		if (vars) {
			for (const [k, v] of Object.entries(vars)) str = str.replace(new RegExp(`\\{${k}\\}`, "g"), String(v));
		}
		return str;
	}

	// Tight interaction radii so players must stand RIGHT NEXT to each object!
	const INTERACTABLES = [
		// Area 1: Onsen
		{
			id: "onsen_pool",
			areaId: "onsen",
			x: 770.5, y: 0, z: -56.5, radius: 2.35,
			promptKey: "wbPromptOnsenPool",
			toastKey: "wbToastOnsenPool",
			toy: "", tones: [392, 494, 587], soak: true
		},
		{
			id: "onsen_tea",
			areaId: "onsen",
			x: 772.25, y: 0, z: -64.5, radius: 1.55,
			promptKey: "wbPromptOnsenTea",
			toastKey: "wbToastOnsenTea",
			toy: "tea_cup", tones: [523, 659, 784]
		},
		{
			id: "onsen_chair_l",
			areaId: "onsen",
			x: 771.45, y: 0, z: -64.5, radius: 1.25,
			promptKey: "wbPromptSitChair",
			toastKey: "wbToastSitChair",
			toy: "", tones: [440, 554], emote: "sit",
			snapPos: { x: 771.45, z: -64.5, yaw: Math.PI / 2, seatY: 0.44 }
		},
		{
			id: "onsen_chair_r",
			areaId: "onsen",
			x: 773.05, y: 0, z: -64.5, radius: 1.25,
			promptKey: "wbPromptSitChair",
			toastKey: "wbToastSitChair",
			toy: "", tones: [440, 554], emote: "sit",
			snapPos: { x: 773.05, z: -64.5, yaw: -Math.PI / 2, seatY: 0.44 }
		},
		// Area 2: Tavern / Izakaya (L-shaped bar with 6 sittable stools)
		{
			id: "tavern_counter",
			areaId: "tavern",
			x: 769.95, y: 0, z: -41.5, radius: 1.4,
			promptKey: "wbPromptTavernCounter",
			toastKey: "wbToastTavernCounter",
			toy: "boba", tones: [587, 740, 880]
		},
		{
			id: "tavern_stool_1",
			areaId: "tavern",
			x: 769.45, y: 0, z: -46.1, radius: 1.15,
			promptKey: "wbPromptTavernStools",
			toastKey: "wbToastTavernStools",
			toy: "", tones: [440, 554], emote: "sit",
			snapPos: { x: 769.45, z: -46.1, yaw: Math.PI / 2, seatY: 0.44 }
		},
		{
			id: "tavern_stool_2",
			areaId: "tavern",
			x: 769.45, y: 0, z: -44.95, radius: 1.15,
			promptKey: "wbPromptTavernStools",
			toastKey: "wbToastTavernStools",
			toy: "", tones: [440, 554], emote: "sit",
			snapPos: { x: 769.45, z: -44.95, yaw: Math.PI / 2, seatY: 0.44 }
		},
		{
			id: "tavern_stool_3",
			areaId: "tavern",
			x: 769.45, y: 0, z: -43.8, radius: 1.15,
			promptKey: "wbPromptTavernStools",
			toastKey: "wbToastTavernStools",
			toy: "", tones: [440, 554], emote: "sit",
			snapPos: { x: 769.45, z: -43.8, yaw: Math.PI / 2, seatY: 0.44 }
		},
		{
			id: "tavern_stool_4",
			areaId: "tavern",
			x: 769.45, y: 0, z: -42.65, radius: 1.15,
			promptKey: "wbPromptTavernStools",
			toastKey: "wbToastTavernStools",
			toy: "", tones: [440, 554], emote: "sit",
			snapPos: { x: 769.45, z: -42.65, yaw: Math.PI / 2, seatY: 0.44 }
		},
		{
			id: "tavern_stool_5",
			areaId: "tavern",
			x: 768.25, y: 0, z: -41.95, radius: 1.15,
			promptKey: "wbPromptTavernStools",
			toastKey: "wbToastTavernStools",
			toy: "", tones: [440, 554], emote: "sit",
			snapPos: { x: 768.25, z: -41.95, yaw: 0, seatY: 0.44 }
		},
		{
			id: "tavern_stool_6",
			areaId: "tavern",
			x: 767.05, y: 0, z: -41.95, radius: 1.15,
			promptKey: "wbPromptTavernStools",
			toastKey: "wbToastTavernStools",
			toy: "", tones: [440, 554], emote: "sit",
			snapPos: { x: 767.05, z: -41.95, yaw: 0, seatY: 0.44 }
		},
		{
			id: "tavern_hearth",
			areaId: "tavern",
			x: 766.2, y: 0, z: -45.4, radius: 1.55,
			promptKey: "wbPromptTavernHearth",
			toastKey: "wbToastTavernHearth",
			toy: "", tones: [330, 440, 523]
		},
		{
			id: "tavern_porch_w",
			areaId: "tavern",
			x: 762.05, y: 0, z: -43.5, radius: 1.25,
			promptKey: "wbPromptSitChair",
			toastKey: "wbToastSitChair",
			toy: "", tones: [440, 554], emote: "sit",
			snapPos: { x: 762.05, z: -43.5, yaw: Math.PI / 2, seatY: 0.40 }
		},
		{
			id: "tavern_porch_e",
			areaId: "tavern",
			x: 763.95, y: 0, z: -43.5, radius: 1.25,
			promptKey: "wbPromptSitChair",
			toastKey: "wbToastSitChair",
			toy: "", tones: [440, 554], emote: "sit",
			snapPos: { x: 763.95, z: -43.5, yaw: -Math.PI / 2, seatY: 0.40 }
		},
		// Area 3: Winter Market Corner (redesigned spacious layout!)
		{
			id: "market_hotteok",
			areaId: "market",
			x: 728.65, y: 0, z: -45.5, radius: 1.45,
			promptKey: "wbPromptMarketHotteok",
			toastKey: "wbToastMarketHotteok",
			toy: "hotteok", tones: [523, 659]
		},
		{
			id: "market_chair_l",
			areaId: "market",
			x: 727.7, y: 0, z: -41.6, radius: 1.25,
			promptKey: "wbPromptSitChair",
			toastKey: "wbToastSitChair",
			toy: "", tones: [440, 554], emote: "sit",
			snapPos: { x: 727.7, z: -41.6, yaw: Math.PI / 2, seatY: 0.36 }
		},
		{
			id: "market_chair_r",
			areaId: "market",
			x: 730.3, y: 0, z: -41.6, radius: 1.25,
			promptKey: "wbPromptSitChair",
			toastKey: "wbToastSitChair",
			toy: "", tones: [440, 554], emote: "sit",
			snapPos: { x: 730.3, z: -41.6, yaw: -Math.PI / 2, seatY: 0.36 }
		},
		{
			id: "market_cake",
			areaId: "market",
			x: 733.3, y: 0, z: -41.65, radius: 1.45,
			promptKey: "wbPromptMarketCake",
			toastKey: "wbToastMarketCake",
			toy: "winter_cake", tones: [659, 784, 988]
		},
		{
			id: "market_gifts",
			areaId: "market",
			x: 736.0, y: 0, z: -40.6, radius: 1.45,
			promptKey: "wbPromptMarketGifts",
			toastKey: "wbToastMarketGifts",
			toy: "glowstick", tones: [587, 784, 1046]
		},
		{
			id: "market_sparkler",
			areaId: "market",
			x: 732.2, y: 0, z: -43.8, radius: 1.55,
			promptKey: "wbPromptMarketSparkler",
			toastKey: "wbToastMarketSparkler",
			toy: "sparkler", tones: [784, 988, 1318]
		},
		// Area 4: Werebeast Totem Shrine / Wishing Bell
		{
			id: "shrine_bell",
			areaId: "shrine",
			x: 729.5, y: 0, z: -56.5, radius: 1.85,
			promptKey: "wbPromptShrineBell",
			toastKey: "wbToastShrineBell",
			toy: "", ringBurst: true, bellGong: true
		},
		{
			id: "shrine_wishing_board",
			areaId: "shrine",
			x: 726.6, y: 0, z: -52.5, radius: 1.55,
			promptKey: "wbPromptShrineWish",
			toastKey: "", toy: "", dailyWish: true
		},
		{
			id: "shrine_bench",
			areaId: "shrine",
			x: 736.5, y: 0, z: -59.4, radius: 1.5,
			promptKey: "wbPromptOnsenBench",
			toastKey: "wbToastOnsenBench",
			toy: "", tones: [440, 554], emote: "sit",
			snapPos: { x: 736.5, z: -59.4, yaw: 0, seatY: 0.36 }
		},
		{
			id: "alley_photo",
			areaId: "alley",
			x: 729.6, y: 0, z: -69.5, radius: 1.65,
			promptKey: "wbPromptAlleyPhoto",
			toastKey: "wbToastAlleyPhoto",
			toy: "", tones: [523, 659, 784, 1046], emote: "wave"
		}
	];

	let villageGroup = null;
	let villageScene = null;
	let animRaf = 0;
	let promptEl = null;
	let activeInteractable = null;
	let activeBuildingBuff = null; // { areaId, heldToy }

	let isSoakingInOnsen = false;
	const soakedVisualBaseY = new WeakMap();
	let activeSeat = null; // { x, z, seatY, yaw }
	const seatedVisualBaseY = new WeakMap();

	let shrineBellHolder = null;
	let shrineBellSwingAge = -1;
	let lastBellRingAt = 0;

	let onsenWaterMat = null;
	let steamPuffs = [];
	let smokePuffs = [];
	let plazaSparkles = [];
	let hearthFlames = [];
	let bellRingBursts = [];
	let sharedPuffGeo = null;
	let lastAmbientSpawn = 0;
	let lastLangSeen = "";

	// Per-area scenic camera state
	let camActiveArea = null;
	let camPresetIdx = 0;
	let camHookedScene = null;
	let camCurrPos = null;
	let camCurrLook = null;
	let camBarEl = null;
	let camMainBtn = null;
	let camExitBtn = null;
	let lastCamUiSig = "";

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

	function isInAnyBuilding(x, z) {
		return isPointInArea(x, z, "onsen", 0.3)
			|| isPointInArea(x, z, "tavern", 0.3)
			|| isPointInArea(x, z, "market", 0.3)
			|| isPointInArea(x, z, "shrine", 0.3)
			|| isPointInArea(x, z, "alley", 0.3);
	}

	function getPlayerAreaId(x, z, margin = 0.6) {
		for (const areaId of ["onsen", "tavern", "market", "shrine", "alley", "plaza"]) {
			if (isPointInArea(x, z, areaId, margin)) return areaId;
		}
		return null;
	}

	function ensureVillageCamHook() {
		const gs = getGs();
		const sc = gs?.scene;
		if (!sc || camHookedScene === sc) return;
		camHookedScene = sc;
		const prev = sc.onBeforeRender;
		sc.onBeforeRender = function (...args) {
			if (typeof prev === "function") prev.apply(this, args);
			if (!camActiveArea || !gs.camera || window.spkmodFreecamActive) return;
			const cfg = AREA_CAMERAS[camActiveArea];
			const preset = cfg?.presets?.[camPresetIdx];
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
		ensureVillageCamHook();
		lastCamUiSig = "";
		return { areaId: camActiveArea, presetIdx: camPresetIdx };
	}

	function ensureCamBarEl() {
		if (camBarEl && camBarEl.isConnected) return camBarEl;
		if (!document.body) return null;
		camBarEl = document.createElement("div");
		camBarEl.id = "spkmod-wb-cam-bar";
		camBarEl.style.cssText = "display:none;position:fixed;bottom:124px;right:14px;z-index:2147483635;align-items:center;gap:6px;";

		camMainBtn = document.createElement("button");
		camMainBtn.type = "button";
		camMainBtn.style.cssText = "padding:5px 11px;border-radius:999px;background:rgba(18,22,34,0.92);border:1.5px solid #fbbf24;color:#fef3c7;font-size:11px;font-weight:800;cursor:pointer;box-shadow:0 4px 14px rgba(0,0,0,0.6);white-space:nowrap;";
		camMainBtn.onclick = (e) => {
			e.stopPropagation();
			const gs = getGs();
			const p = gs?.playerContainer?.position;
			if (!p) return;
			if (!camActiveArea) {
				const area = getPlayerAreaId(p.x, p.z, 0.8);
				if (area) setVillageCam(area, 0);
				return;
			}
			const cfg = AREA_CAMERAS[camActiveArea];
			if (!cfg || cfg.presets.length <= 1) {
				setVillageCam(null);
			} else {
				setVillageCam(camActiveArea, (camPresetIdx + 1) % cfg.presets.length);
			}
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
		if (camActiveArea && p && !isPointInArea(p.x, p.z, camActiveArea, GRACE_MARGIN_M + 2.5)) {
			setVillageCam(null);
		}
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
			const countTxt = cfg.presets.length > 1 ? ` (${camPresetIdx + 1}/${cfg.presets.length})` : "";
			camMainBtn.textContent = `🎥 ${tWb(preset.labelKey)}${countTxt}`;
			camMainBtn.title = tWb("wbCamSwitchHint");
			camMainBtn.style.background = "rgba(146,64,14,0.95)";
			camExitBtn.textContent = tWb("wbCamExit");
			camExitBtn.style.display = "inline-flex";
		} else {
			camMainBtn.textContent = `🎥 ${tWb(cfg.labelKey)}`;
			camMainBtn.title = tWb(cfg.labelKey);
			camMainBtn.style.background = "rgba(18,22,34,0.92)";
			camExitBtn.style.display = "none";
		}
	}

	function isInsideOnsenPool(x, z) {
		return x >= ONSEN_POOL_RECT.minX && x <= ONSEN_POOL_RECT.maxX
			&& z >= ONSEN_POOL_RECT.minZ && z <= ONSEN_POOL_RECT.maxZ;
	}

	function resolveWallCollisions(pos, playerRadius = 0.42) {
		if (!pos) return;
		const seatedNearby = activeSeat && Math.hypot(pos.x - activeSeat.x, pos.z - activeSeat.z) <= 0.35;
		for (const w of SOLID_WALLS) {
			if (seatedNearby
				&& activeSeat.x >= w.minX - 0.15 && activeSeat.x <= w.maxX + 0.15
				&& activeSeat.z >= w.minZ - 0.15 && activeSeat.z <= w.maxZ + 0.15) {
				continue;
			}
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

	function updateSeatVisual(gs, pos) {
		const visual = getLocalVisual(gs);
		if (!visual) return;
		if (activeSeat && pos) {
			if (Math.hypot(pos.x - activeSeat.x, pos.z - activeSeat.z) > 0.28 || isInsideOnsenPool(pos.x, pos.z)) {
				activeSeat = null;
			}
		}
		if (activeSeat) {
			if (!seatedVisualBaseY.has(visual)) seatedVisualBaseY.set(visual, visual.position.y);
			const baseY = seatedVisualBaseY.get(visual);
			const targetY = baseY + activeSeat.seatY;
			visual.position.y += (targetY - visual.position.y) * 0.3;
		} else if (seatedVisualBaseY.has(visual)) {
			const baseY = seatedVisualBaseY.get(visual);
			visual.position.y += (baseY - visual.position.y) * 0.3;
			if (Math.abs(visual.position.y - baseY) < 0.01) {
				visual.position.y = baseY;
				seatedVisualBaseY.delete(visual);
			}
		}
	}

	function getLocalVisual(gs) {
		const c = gs?.playerContainer;
		if (!c || !c.children) return null;
		return c.children.find(ch => ch && ch.visible !== false && !ch.userData?.__spkmodFx) || null;
	}

	function updateOnsenSoakVisual(gs, soaking) {
		const visual = getLocalVisual(gs);
		if (!visual) return;
		if (soaking) {
			if (!soakedVisualBaseY.has(visual)) soakedVisualBaseY.set(visual, visual.position.y);
			const baseY = soakedVisualBaseY.get(visual);
			const targetY = baseY - ONSEN_SOAK_DROP_Y;
			visual.position.y += (targetY - visual.position.y) * 0.22;
			try {
				if (typeof window.spkmodGetActiveSyncedEmote === "function" && window.spkmodGetActiveSyncedEmote()) {
					window.spkmodStopSyncedEmote?.();
				} else if (typeof window.spkmodStopSyncedEmote === "function" && !isSoakingInOnsen) {
					window.spkmodStopSyncedEmote();
				}
			} catch (_) {}
			isSoakingInOnsen = true;
		} else if (soakedVisualBaseY.has(visual)) {
			const baseY = soakedVisualBaseY.get(visual);
			visual.position.y += (baseY - visual.position.y) * 0.3;
			if (Math.abs(visual.position.y - baseY) < 0.01) {
				visual.position.y = baseY;
				soakedVisualBaseY.delete(visual);
			}
			isSoakingInOnsen = false;
		}
	}

	function getAudioCtx() {
		const AudioCtx = window.AudioContext || window.webkitAudioContext;
		if (!AudioCtx) return null;
		const ctx = getAudioCtx._ctx || (getAudioCtx._ctx = new AudioCtx());
		if (ctx.state === "suspended") ctx.resume().catch(() => {});
		return ctx;
	}

	function playBellGongSound() {
		try {
			const ctx = getAudioCtx();
			if (!ctx) return;
			const now = ctx.currentTime;
			const master = ctx.createGain();
			master.gain.setValueAtTime(0.001, now);
			master.gain.exponentialRampToValueAtTime(0.32, now + 0.015);
			master.gain.exponentialRampToValueAtTime(0.0008, now + 2.8);
			master.connect(ctx.destination);
			for (const h of [
				{ f: 174.6, amp: 0.55, type: "sine", dur: 2.8 },
				{ f: 349.2, amp: 0.28, type: "triangle", dur: 2.2 },
				{ f: 523.8, amp: 0.16, type: "sine", dur: 1.6 },
				{ f: 698.4, amp: 0.10, type: "sine", dur: 1.2 },
				{ f: 261.0, amp: 0.18, type: "sine", dur: 2.4 }
			]) {
				const osc = ctx.createOscillator();
				const g = ctx.createGain();
				osc.type = h.type;
				osc.frequency.setValueAtTime(h.f, now);
				g.gain.setValueAtTime(h.amp, now);
				g.gain.exponentialRampToValueAtTime(0.0005, now + h.dur);
				osc.connect(g);
				g.connect(master);
				osc.start(now);
				osc.stop(now + h.dur + 0.05);
			}
		} catch (_) {}
	}

	function playFortuneSound(tier) {
		try {
			const ctx = getAudioCtx();
			if (!ctx) return;
			const seqs = {
				great: [{ f: 523.25, t: 0, d: 0.18 }, { f: 659.25, t: 0.11, d: 0.18 }, { f: 783.99, t: 0.22, d: 0.22 }, { f: 1046.5, t: 0.34, d: 0.5 }],
				good:  [{ f: 440, t: 0, d: 0.18 }, { f: 554.37, t: 0.12, d: 0.2 }, { f: 659.25, t: 0.24, d: 0.36 }],
				small: [{ f: 523.25, t: 0, d: 0.14 }, { f: 659.25, t: 0.14, d: 0.26 }],
				chilly:[{ f: 349.23, t: 0, d: 0.18 }, { f: 261.63, t: 0.18, d: 0.3 }],
				done:  [{ f: 290, t: 0, d: 0.08 }]
			};
			const notes = seqs[tier] || seqs.small;
			const base = ctx.currentTime;
			for (const n of notes) {
				const osc = ctx.createOscillator();
				const g = ctx.createGain();
				osc.type = tier === "chilly" ? "triangle" : "sine";
				osc.frequency.setValueAtTime(n.f, base + n.t);
				g.gain.setValueAtTime(0.001, base + n.t);
				g.gain.exponentialRampToValueAtTime(0.18, base + n.t + 0.02);
				g.gain.exponentialRampToValueAtTime(0.0005, base + n.t + n.d);
				osc.connect(g);
				g.connect(ctx.destination);
				osc.start(base + n.t);
				osc.stop(base + n.t + n.d + 0.04);
			}
		} catch (_) {}
	}

	function todayStr() {
		const d = new Date();
		const m = String(d.getMonth() + 1).padStart(2, "0");
		const day = String(d.getDate()).padStart(2, "0");
		return `${d.getFullYear()}-${m}-${day}`;
	}

	function rollDailyWish() {
		const today = todayStr();
		try {
			const raw = localStorage.getItem(WISH_STORAGE_KEY);
			if (raw) {
				const saved = JSON.parse(raw);
				if (saved && saved.date === today) {
					playFortuneSound("done");
					showToast(tWb("wbToastWishAlready"));
					return;
				}
			}
		} catch (_) {}
		const total = FORTUNE_TIERS.reduce((s, x) => s + x.weight, 0);
		let r = Math.random() * total;
		let picked = FORTUNE_TIERS[0];
		for (const ft of FORTUNE_TIERS) {
			r -= ft.weight;
			if (r <= 0) { picked = ft; break; }
		}
		const fortuneKey = picked.keys[Math.floor(Math.random() * picked.keys.length)];
		try {
			localStorage.setItem(WISH_STORAGE_KEY, JSON.stringify({ date: today, tier: picked.tier, fortuneKey }));
		} catch (_) {}
		playFortuneSound(picked.tier);
		showToast(tWb(fortuneKey));
		return true;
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
		setTimeout(() => el.remove(), 2900);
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

	function attachGlb(THREE, parent, url, x, y, z, yaw = 0, scale = 1, onReady = null) {
		loadGlb(url).then(scene => {
			if (!scene || !villageGroup || (!parent.parent && parent !== villageGroup)) return;
			const cloned = scene.clone(true);
			cloned.traverse(node => {
				if (!node) return;
				node.visible = true;
				if (node.isMesh || node.isSkinnedMesh) {
					node.userData = Object.assign(node.userData || {}, { spkmodSharedGlb: true });
					node.raycast = NOOP_RAYCAST;
					if (node.isSkinnedMesh) node.frustumCulled = false;
				}
			});
			if (typeof scale === "object" && scale) {
				cloned.scale.set(scale.x ?? 1, scale.y ?? 1, scale.z ?? 1);
			} else if (scale !== 1) {
				cloned.scale.multiplyScalar(scale);
			}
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
			if (parent !== shrineBellHolder) {
				holder.matrixAutoUpdate = false;
				holder.updateMatrix();
			}
			parent.add(holder);
			if (typeof onReady === "function") onReady(holder, cloned, box);
		});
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
				if (!c || excludeSet.has(c)) continue;
				if (c.isMesh) {
					const m = c.material;
					const canMerge = !c.isSkinnedMesh && !c.isInstancedMesh
						&& !c.userData?.spkmodSharedGlb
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
			mergedMesh.name = "wb_static_merged";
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

	// Tribal torch/lamp matching Pic 4 (timber post + glowing warm flame orb on top!)
	function addTribalLamp(THREE, parent, x, z, h = 2.4, bulbColor = 0xfef08a) {
		const woodMat = new THREE.MeshStandardMaterial({ color: 0x6b4226, roughness: 0.9 });
		const collarMat = new THREE.MeshStandardMaterial({ color: 0x9a3412, roughness: 0.8 });
		const glowMat = new THREE.MeshBasicMaterial({ color: bulbColor });
		addMesh(THREE, parent, new THREE.CylinderGeometry(0.065, 0.09, h, 8), woodMat, x, h * 0.5, z);
		addMesh(THREE, parent, new THREE.CylinderGeometry(0.11, 0.09, 0.14, 8), collarMat, x, h - 0.06, z);
		addMesh(THREE, parent, new THREE.SphereGeometry(0.17, 10, 10), glowMat, x, h + 0.11, z);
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
		if (THREE.SRGBColorSpace && "colorSpace" in tex) {
			tex.colorSpace = THREE.SRGBColorSpace;
		}
		const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, side: THREE.DoubleSide });
		return new THREE.Mesh(new THREE.PlaneGeometry(width, height), mat);
	}

	function buildOnsenArea(THREE, root) {
		const g = new THREE.Group();
		g.name = "wb_area_onsen";
		root.add(g);

		const deckMat = new THREE.MeshStandardMaterial({ color: 0x8b5a2b, roughness: 0.85 });
		const bambooMat = new THREE.MeshStandardMaterial({ color: 0x8ea85a, roughness: 0.8 });
		const bambooDark = new THREE.MeshStandardMaterial({ color: 0x5c7337, roughness: 0.82 });
		const rockMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.92 });
		const basinMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.9 });
		const snowMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.85 });

		// Wooden deck walkways (north rest alcove shifted east to X: 770.3..775.0)
		addMesh(THREE, g, new THREE.BoxGeometry(10.0, 0.14, 8.0), deckMat, 770.0, 0.07, -56.0);
		addMesh(THREE, g, new THREE.BoxGeometry(4.7, 0.14, 9.2), deckMat, 772.65, 0.07, -64.4);

		// Enclosed rustic stone basin on ALL 4 sides (so water never looks floating!)
		addMesh(THREE, g, new THREE.BoxGeometry(7.0, 0.42, 0.36), basinMat, 770.5, 0.25, -59.95);
		addMesh(THREE, g, new THREE.BoxGeometry(7.0, 0.42, 0.36), basinMat, 770.5, 0.25, -53.05);
		addMesh(THREE, g, new THREE.BoxGeometry(0.36, 0.42, 7.0), basinMat, 773.95, 0.25, -56.5);
		addMesh(THREE, g, new THREE.BoxGeometry(0.36, 0.42, 7.0), basinMat, 767.05, 0.25, -56.5);

		// Expanded glowing turquoise hot spring water (lowered to ONSEN_WATER_Y = 0.44)
		onsenWaterMat = new THREE.MeshStandardMaterial({
			color: 0x38bdf8,
			emissive: 0x0ea5e9,
			emissiveIntensity: 0.5,
			roughness: 0.16,
			metalness: 0.08,
			transparent: true,
			opacity: 0.86
		});
		const waterMesh = addMesh(THREE, g, new THREE.BoxGeometry(6.6, ONSEN_WATER_Y, 6.6), onsenWaterMat, 770.5, ONSEN_WATER_Y * 0.5, -56.5);
		waterMesh.renderOrder = 2;

		// Snow-capped rim rocks wrapping around all 4 sides (gaps on west AND north edges for entry ladders!)
		const rimCoords = [
			[767.1, -59.7, 0.55], [768.4, -59.9, 0.56], [769.7, -59.9, 0.54], [773.8, -59.7, 0.56],
			[773.9, -58.3, 0.56], [774.0, -56.9, 0.58], [774.0, -55.5, 0.56], [773.9, -54.1, 0.56],
			[773.7, -53.2, 0.55], [772.3, -53.1, 0.58], [770.9, -53.1, 0.54], [769.5, -53.1, 0.58], [768.2, -53.1, 0.54], [767.1, -53.3, 0.54],
			[767.05, -54.5, 0.48], [767.05, -58.2, 0.48]
		];
		for (const [rx, rz, rs] of rimCoords) {
			addMesh(THREE, g, new THREE.DodecahedronGeometry(rs, 0), rockMat, rx, 0.34, rz);
			addMesh(THREE, g, new THREE.SphereGeometry(rs * 0.62, 8, 6), snowMat, rx, 0.34 + rs * 0.5, rz);
		}

		// Wooden entry steps/ladder on west pool edge
		const stepWood = new THREE.MeshStandardMaterial({ color: 0xa16207, roughness: 0.8 });
		for (let i = 0; i < 3; i++) {
			addMesh(THREE, g, new THREE.BoxGeometry(0.42, 0.12, 1.35), stepWood, 766.9 + i * 0.28, 0.48 - i * 0.13, -56.3);
		}
		for (const rz of [-56.98, -55.62]) {
			addMesh(THREE, g, new THREE.CylinderGeometry(0.05, 0.05, 0.85, 6), deckMat, 766.95, 0.52, rz);
		}

		// Wooden entry steps/ladder on NORTH pool edge (access to the north tea/rest alcove!)
		for (let i = 0; i < 3; i++) {
			addMesh(THREE, g, new THREE.BoxGeometry(1.55, 0.12, 0.42), stepWood, 771.9, 0.48 - i * 0.13, -59.9 + i * 0.28);
		}
		for (const rx of [771.1, 772.7]) {
			addMesh(THREE, g, new THREE.CylinderGeometry(0.05, 0.05, 0.88, 6), deckMat, rx, 0.52, -59.85);
		}

		// Rustic bamboo water spout on EAST pool rim
		addMesh(THREE, g, new THREE.CylinderGeometry(0.08, 0.09, 1.35, 8), bambooDark, 774.35, 0.68, -56.2);
		addMesh(THREE, g, new THREE.CylinderGeometry(0.07, 0.07, 1.05, 8), bambooMat, 773.85, 1.12, -56.2, 0, 0, Math.PI / 2 + 0.14);
		const spoutStream = addMesh(THREE, g, new THREE.CylinderGeometry(0.045, 0.06, 0.64, 8), new THREE.MeshBasicMaterial({ color: 0xbae6fd, transparent: true, opacity: 0.72, depthWrite: false }), 773.32, 0.76, -56.2);
		spoutStream.renderOrder = 4;
		const spoutRipple = addMesh(THREE, g, new THREE.RingGeometry(0.12, 0.28, 16), new THREE.MeshBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.75, side: THREE.DoubleSide, depthWrite: false }), 773.32, ONSEN_WATER_Y + 0.015, -56.2, -Math.PI / 2, 0, 0);
		spoutRipple.renderOrder = 4;

		// Bamboo privacy fences along outer edges (north alcove west wall shifted east to X: 770.45)
		for (let z = -68.5; z <= -52.2; z += 0.48) {
			addMesh(THREE, g, new THREE.CylinderGeometry(0.11, 0.12, 2.2, 6), bambooMat, 774.85, 1.1, z);
		}
		for (let x = 770.45; x <= 774.8; x += 0.48) {
			addMesh(THREE, g, new THREE.CylinderGeometry(0.11, 0.12, 2.2, 6), bambooMat, x, 1.1, -68.85);
		}
		for (let z = -68.5; z <= -60.4; z += 0.48) {
			addMesh(THREE, g, new THREE.CylinderGeometry(0.11, 0.12, 2.0, 6), bambooMat, 770.45, 1.0, z);
		}

		// Tribal lamps
		addTribalLamp(THREE, g, 765.6, -52.6, 2.2, 0xfde047);
		addTribalLamp(THREE, g, 765.6, -59.4, 2.2, 0xfde047);
		addTribalLamp(THREE, g, 770.95, -62.0, 2.1, 0xfef08a);
		addTribalLamp(THREE, g, 774.2, -67.8, 2.1, 0xfef08a);
		addStringLights(THREE, g, 765.6, 2.35, -52.6, 765.6, 2.35, -59.4, 6, 0xfde68a);

		// Expanded alcove tea station (both stools sittable!)
		attachGlb(THREE, g, "/models/hide-seek/cafe-table-round.glb", 772.25, 0.14, -64.5, 0, 1.05);
		attachGlb(THREE, g, "/models/hide-seek/stool.glb", 771.45, 0.14, -64.5, 0.4, 1.25);
		attachGlb(THREE, g, "/models/hide-seek/stool.glb", 773.05, 0.14, -64.5, -0.4, 1.25);
		attachGlb(THREE, g, "/models/hide-seek/blanket-chest.glb", 771.55, 0.14, -68.15, 0, 1.0);
		attachGlb(THREE, g, "/models/hide-seek/planter-winter.glb", 773.25, 0.14, -68.15, 0, 0.95);
		attachGlb(THREE, g, "/models/hide-seek/holly-bush-small.glb", 766.0, 0.14, -59.2, 0.5, 0.9);
		attachGlb(THREE, g, "/models/hide-seek/ice-swan.glb", 771.0, ONSEN_WATER_Y - 0.04, -55.8, -0.6, 0.72);

		// Solid Urorong decoration in the SE corner of the onsen pool
		if (typeof spkmodBuildProceduralVehicle === "function") {
			const urorongBuilt = spkmodBuildProceduralVehicle(THREE, "urorong", 0xb90e26);
			if (urorongBuilt && urorongBuilt.root) {
				urorongBuilt.root.position.set(772.9, ONSEN_WATER_Y - 0.22, -54.1);
				urorongBuilt.root.rotation.y = -2.35;
				urorongBuilt.root.scale.setScalar(0.95);
				g.add(urorongBuilt.root);
			}
		}

		// Big :t_342: easter egg on the gray wall near X:768, Y:0, Z:-69
		const t342Art = createEmoteArtworkPlane(THREE, "t_342", "https://i.imgur.com/mWn98Wr.png", 1.75, 1.75);
		t342Art.position.set(768.2, 1.45, -67.35);
		t342Art.rotation.y = Math.PI;
		g.add(t342Art);

		// Hidden :t_339: easter egg tucked behind the bamboo water spout
		const t339Art = createEmoteArtworkPlane(THREE, "t_339", "https://i.imgur.com/xcNcPMy.jpeg", 0.42, 0.42);
		t339Art.position.set(774.68, 0.58, -56.2);
		t339Art.rotation.y = -Math.PI / 2;
		g.add(t339Art);
	}

	function decorateIzakayaBar(THREE, parent) {
		const topY = 0.88;
		const bowlMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5 });
		const brothMat = new THREE.MeshBasicMaterial({ color: 0xf59e0b });
		const noodleMat = new THREE.MeshBasicMaterial({ color: 0xfde68a });
		const narutoMat = new THREE.MeshBasicMaterial({ color: 0xfda4af });
		const chopMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.8 });
		const ceramicMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35 });
		const trayMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.85 });

		for (const rz of [-44.6, -42.3]) {
			addMesh(THREE, parent, new THREE.CylinderGeometry(0.18, 0.11, 0.13, 12), bowlMat, 770.72, topY + 0.065, rz);
			addMesh(THREE, parent, new THREE.CylinderGeometry(0.16, 0.16, 0.02, 12), brothMat, 770.72, topY + 0.125, rz);
			addMesh(THREE, parent, new THREE.TorusGeometry(0.08, 0.022, 6, 12), noodleMat, 770.72, topY + 0.135, rz, Math.PI / 2, 0, 0);
			addMesh(THREE, parent, new THREE.CylinderGeometry(0.036, 0.036, 0.015, 8), narutoMat, 770.79, topY + 0.145, rz + 0.04);
			addMesh(THREE, parent, new THREE.CylinderGeometry(0.008, 0.008, 0.28, 5), chopMat, 770.64, topY + 0.15, rz + 0.08, 0, 0, Math.PI / 2 - 0.18);
		}
		addMesh(THREE, parent, new THREE.CylinderGeometry(0.035, 0.065, 0.19, 10), ceramicMat, 770.76, topY + 0.095, -43.5);
		addMesh(THREE, parent, new THREE.CylinderGeometry(0.04, 0.026, 0.055, 8), ceramicMat, 770.65, topY + 0.028, -43.32);
		addMesh(THREE, parent, new THREE.CylinderGeometry(0.04, 0.026, 0.055, 8), ceramicMat, 770.65, topY + 0.028, -43.68);
		addMesh(THREE, parent, new THREE.BoxGeometry(0.32, 0.03, 0.46), trayMat, 770.76, topY + 0.015, -41.45);
		const foodColors = [0xf97316, 0xfbbf24, 0xf43f5e];
		for (let i = 0; i < 3; i++) {
			addMesh(THREE, parent, new THREE.BoxGeometry(0.16, 0.055, 0.08), new THREE.MeshBasicMaterial({ color: foodColors[i] }), 770.76, topY + 0.055, -41.6 + i * 0.15);
		}
		addMesh(THREE, parent, new THREE.CylinderGeometry(0.09, 0.09, 0.22, 10), new THREE.MeshBasicMaterial({ color: 0xfef08a }), 770.82, topY + 0.12, -45.55);
		addMesh(THREE, parent, new THREE.CylinderGeometry(0.105, 0.105, 0.03, 10), trayMat, 770.82, topY + 0.24, -45.55);
		addMesh(THREE, parent, new THREE.BoxGeometry(0.06, 0.26, 0.22), trayMat, 770.92, topY + 0.13, -44.0, 0, -0.2, 0.15);

		// Extra ramen bowl & sake cup on the south L-wing
		addMesh(THREE, parent, new THREE.CylinderGeometry(0.18, 0.11, 0.13, 12), bowlMat, 768.4, topY + 0.065, -40.86);
		addMesh(THREE, parent, new THREE.CylinderGeometry(0.16, 0.16, 0.02, 12), brothMat, 768.4, topY + 0.125, -40.86);
		addMesh(THREE, parent, new THREE.TorusGeometry(0.08, 0.022, 6, 12), noodleMat, 768.4, topY + 0.135, -40.86, Math.PI / 2, 0, 0);
		addMesh(THREE, parent, new THREE.CylinderGeometry(0.036, 0.036, 0.015, 8), narutoMat, 768.47, topY + 0.145, -40.82);
		addMesh(THREE, parent, new THREE.CylinderGeometry(0.008, 0.008, 0.28, 5), chopMat, 768.32, topY + 0.15, -40.78, 0, 0, Math.PI / 2 - 0.18);
		addMesh(THREE, parent, new THREE.CylinderGeometry(0.035, 0.065, 0.19, 10), ceramicMat, 767.3, topY + 0.095, -40.86);
		addMesh(THREE, parent, new THREE.CylinderGeometry(0.04, 0.026, 0.055, 8), ceramicMat, 767.12, topY + 0.028, -40.82);
	}

	function buildIzakayaGrill(THREE, parent, x, y, z) {
		const bodyMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.72, metalness: 0.35 });
		const grateMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.6, metalness: 0.5 });
		const emberMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
		const glowMat = new THREE.MeshBasicMaterial({ color: 0xf97316 });
		const meatMat = new THREE.MeshBasicMaterial({ color: 0xb45309 });
		const veggieMat = new THREE.MeshBasicMaterial({ color: 0x22c55e });
		const stickMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.85 });

		// Grill body & legs
		addMesh(THREE, parent, new THREE.BoxGeometry(0.68, 0.22, 1.32), bodyMat, x, y + 0.72, z);
		for (const lx of [-0.28, 0.28]) {
			for (const lz of [-0.56, 0.56]) {
				addMesh(THREE, parent, new THREE.BoxGeometry(0.08, 0.64, 0.08), grateMat, x + lx, y + 0.32, z + lz);
			}
		}
		// Glowing charcoal bed
		addMesh(THREE, parent, new THREE.BoxGeometry(0.56, 0.06, 1.16), emberMat, x, y + 0.84, z);
		for (let i = -2; i <= 2; i++) {
			addMesh(THREE, parent, new THREE.SphereGeometry(0.07, 6, 6), glowMat, x + (i % 2) * 0.1, y + 0.86, z + i * 0.2);
		}
		// Metal grate bars
		for (let i = -4; i <= 4; i++) {
			addMesh(THREE, parent, new THREE.BoxGeometry(0.6, 0.018, 0.02), grateMat, x, y + 0.89, z + i * 0.13);
		}
		// Sizzling yakitori skewers on the grill
		for (let i = -2; i <= 2; i++) {
			const sz = z + i * 0.22;
			addMesh(THREE, parent, new THREE.CylinderGeometry(0.01, 0.01, 0.54, 5), stickMat, x, y + 0.92, sz, 0, 0, Math.PI / 2);
			addMesh(THREE, parent, new THREE.BoxGeometry(0.11, 0.06, 0.07), meatMat, x - 0.11, y + 0.92, sz);
			addMesh(THREE, parent, new THREE.BoxGeometry(0.08, 0.055, 0.065), veggieMat, x + 0.01, y + 0.92, sz);
			addMesh(THREE, parent, new THREE.BoxGeometry(0.11, 0.06, 0.07), meatMat, x + 0.12, y + 0.92, sz);
		}
	}

	function buildTavernArea(THREE, root) {
		const g = new THREE.Group();
		g.name = "wb_area_tavern";
		root.add(g);

		const floorMat = new THREE.MeshStandardMaterial({ color: 0x6b4423, roughness: 0.9 });
		const beamMat = new THREE.MeshStandardMaterial({ color: 0x452815, roughness: 0.9 });
		const roofMat = new THREE.MeshStandardMaterial({ color: 0x6c321c, roughness: 0.85 });
		const snowMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.85 });
		const counterMat = new THREE.MeshStandardMaterial({ color: 0x9a6432, roughness: 0.78 });
		const lanternRed = new THREE.MeshBasicMaterial({ color: 0xef4444 });

		addMesh(THREE, g, new THREE.BoxGeometry(14.0, 0.14, 9.0), floorMat, 768.0, 0.07, -43.5);
		const posts = [[765.8, -47.4], [774.2, -47.4], [765.8, -39.6], [774.2, -39.6]];
		for (const [px, pz] of posts) {
			addMesh(THREE, g, new THREE.BoxGeometry(0.28, 5.0, 0.28), beamMat, px, 2.5, pz);
		}
		// Horizontal top wall-plate beams + center ridge beam supporting the peaked gable roof
		addMesh(THREE, g, new THREE.BoxGeometry(0.24, 0.24, 8.1), beamMat, 765.8, 4.78, -43.5);
		addMesh(THREE, g, new THREE.BoxGeometry(0.24, 0.24, 8.1), beamMat, 774.2, 4.78, -43.5);
		addMesh(THREE, g, new THREE.BoxGeometry(8.6, 0.24, 0.24), beamMat, 770.0, 4.78, -47.4);
		addMesh(THREE, g, new THREE.BoxGeometry(8.6, 0.24, 0.24), beamMat, 770.0, 4.78, -39.6);
		addMesh(THREE, g, new THREE.BoxGeometry(9.6, 0.24, 0.24), beamMat, 770.0, 5.62, -43.5);
		// Proper peaked gable roof (north slopes down -Z, south slopes down +Z)
		addMesh(THREE, g, new THREE.BoxGeometry(9.6, 0.22, 5.2), roofMat, 770.0, 5.25, -45.5, -0.22, 0, 0);
		addMesh(THREE, g, new THREE.BoxGeometry(9.6, 0.22, 5.2), roofMat, 770.0, 5.25, -41.5, 0.22, 0, 0);
		addMesh(THREE, g, new THREE.BoxGeometry(9.4, 0.14, 4.9), snowMat, 770.0, 5.42, -45.5, -0.22, 0, 0);
		addMesh(THREE, g, new THREE.BoxGeometry(9.4, 0.14, 4.9), snowMat, 770.0, 5.42, -41.5, 0.22, 0, 0);
		// Extended east back wall + upper gable ridge filler strip
		addMesh(THREE, g, new THREE.BoxGeometry(0.25, 4.85, 8.2), beamMat, 774.35, 2.425, -43.5);
		addMesh(THREE, g, new THREE.BoxGeometry(0.25, 0.65, 5.4), beamMat, 774.35, 5.05, -43.5);
		addMesh(THREE, g, new THREE.BoxGeometry(0.25, 0.42, 2.8), beamMat, 774.35, 5.42, -43.5);

		// Outside perimeter wooden fences on North & South so entry is West front only
		const fenceMat = new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.9 });
		for (const fz of [-47.85, -39.15]) {
			for (let fx = 765.6; fx <= 774.4; fx += 0.9) {
				addMesh(THREE, g, new THREE.BoxGeometry(0.14, 1.25, 0.14), fenceMat, fx, 0.625, fz);
			}
			addMesh(THREE, g, new THREE.BoxGeometry(9.0, 0.11, 0.1), fenceMat, 770.0, 0.48, fz);
			addMesh(THREE, g, new THREE.BoxGeometry(9.0, 0.11, 0.1), fenceMat, 770.0, 0.96, fz);
		}

		// L-shaped serving counter (main N-S leg + south E-W wing)
		const counterTopMat = new THREE.MeshStandardMaterial({ color: 0xb47942, roughness: 0.7 });
		addMesh(THREE, g, new THREE.BoxGeometry(0.92, 0.70, 6.2), counterMat, 770.76, 0.49, -43.5);
		addMesh(THREE, g, new THREE.BoxGeometry(1.12, 0.08, 6.38), counterTopMat, 770.76, 0.85, -43.5);
		addMesh(THREE, g, new THREE.BoxGeometry(3.4, 0.70, 0.92), counterMat, 768.6, 0.49, -40.86);
		addMesh(THREE, g, new THREE.BoxGeometry(3.58, 0.08, 1.12), counterTopMat, 768.6, 0.85, -40.86);
		decorateIzakayaBar(THREE, g);

		for (let z = -46.8; z <= -40.2; z += 1.65) {
			addMesh(THREE, g, new THREE.SphereGeometry(0.22, 10, 8), lanternRed, 765.8, 3.85, z);
		}
		addStringLights(THREE, g, 765.8, 4.05, -47.4, 765.8, 4.05, -39.6, 8, 0xfde047);

		// Hanging crimson Noren entrance curtains over the west doorway
		const norenMat = new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.85, side: THREE.DoubleSide });
		const norenTrim = new THREE.MeshBasicMaterial({ color: 0xfbbf24 });
		for (let i = 0; i < 4; i++) {
			const nz = -45.9 + i * 1.6;
			addMesh(THREE, g, new THREE.BoxGeometry(0.06, 0.85, 1.45), norenMat, 765.8, 3.25, nz);
			addMesh(THREE, g, new THREE.BoxGeometry(0.07, 0.08, 1.46), norenTrim, 765.8, 2.86, nz);
		}

		// Expanded West Front Porch Patio (outdoor table, 2 sittable stools, tribal lamps & string lights)
		addMesh(THREE, g, new THREE.BoxGeometry(0.95, 0.56, 1.15), counterMat, 763.0, 0.42, -43.5);
		addMesh(THREE, g, new THREE.BoxGeometry(1.05, 0.08, 1.25), counterTopMat, 763.0, 0.72, -43.5);
		addMesh(THREE, g, new THREE.CylinderGeometry(0.04, 0.07, 0.19, 10), new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35 }), 763.0, 0.855, -43.75);
		addMesh(THREE, g, new THREE.CylinderGeometry(0.04, 0.026, 0.055, 8), new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35 }), 762.82, 0.785, -43.25);
		addMesh(THREE, g, new THREE.CylinderGeometry(0.04, 0.026, 0.055, 8), new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35 }), 763.18, 0.785, -43.25);
		addMesh(THREE, g, new THREE.CylinderGeometry(0.08, 0.08, 0.2, 8), new THREE.MeshBasicMaterial({ color: 0xfef08a }), 763.0, 0.86, -43.0);
		attachGlb(THREE, g, "/models/hide-seek/stool.glb", 762.05, 0.14, -43.5, 0, 1.25);
		attachGlb(THREE, g, "/models/hide-seek/stool.glb", 763.95, 0.14, -43.5, 0, 1.25);
		addTribalLamp(THREE, g, 761.4, -47.4, 2.5, 0xfde047);
		addTribalLamp(THREE, g, 761.4, -39.6, 2.5, 0xfde047);
		addStringLights(THREE, g, 761.4, 2.6, -47.4, 765.8, 3.85, -47.4, 5, 0xfde047);
		addStringLights(THREE, g, 761.4, 2.6, -39.6, 765.8, 3.85, -39.6, 5, 0xfde047);

		// Hearth firepit moved slightly outside toward the open west front edge
		addMesh(THREE, g, new THREE.CylinderGeometry(0.68, 0.78, 0.34, 8), new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.9 }), 766.2, 0.31, -45.4);
		const f1 = addMesh(THREE, g, new THREE.ConeGeometry(0.32, 0.75, 7), new THREE.MeshBasicMaterial({ color: 0xf97316 }), 766.2, 0.78, -45.4);
		const f2 = addMesh(THREE, g, new THREE.ConeGeometry(0.18, 0.48, 7), new THREE.MeshBasicMaterial({ color: 0xfef08a }), 766.2, 0.72, -45.4);
		hearthFlames.push(f1, f2);

		// Sizzling charcoal yakitori grill behind the serving counter
		buildIzakayaGrill(THREE, g, 771.7, 0.14, -43.5);

		// Small hidden :t_95: easter egg on the east side of the bar counter behind/under the grill
		const t95Art = createEmoteArtworkPlane(THREE, "t_95", "https://i.imgur.com/WHCFShC.jpeg", 0.34, 0.34);
		t95Art.position.set(771.24, 0.44, -43.5);
		t95Art.rotation.y = Math.PI / 2;
		g.add(t95Art);

		// Kitchen appliances lined tightly flush against the east back wall with tucked barrels!
		attachGlb(THREE, g, "/models/hide-seek/city/chimney.glb", 773.85, 0.14, -46.75, 0, 0.95);
		attachGlb(THREE, g, "/models/hide-seek/kettle-stove.glb", 773.75, 0.14, -45.55, -Math.PI / 2, 1.05);
		attachGlb(THREE, g, "/models/hide-seek/kitchen-stove.glb", 773.72, 0.14, -44.30, -Math.PI / 2, 1.0);
		attachGlb(THREE, g, "/models/hide-seek/kitchen-sink.glb", 773.72, 0.14, -43.00, -Math.PI / 2, 0.95);
		attachGlb(THREE, g, "/models/hide-seek/barrel-winter.glb", 773.55, 0.14, -41.85, 0, 0.98);
		attachGlb(THREE, g, "/models/hide-seek/barrel-winter.glb", 773.55, 0.14, -41.05, 0.6, 0.92);
		attachGlb(THREE, g, "/models/hide-seek/drink-cooler.glb", 773.60, 0.14, -40.00, -Math.PI / 2, 0.95);
		attachGlb(THREE, g, "/models/hide-seek/city/wall-shelf.glb", 774.05, 1.85, -43.0, -Math.PI / 2, 1.0);

		// Framed :t_286: wall decoration on east kitchen back wall facing west
		addMesh(THREE, g, new THREE.BoxGeometry(0.06, 1.32, 1.32), beamMat, 774.20, 2.55, -45.2);
		const kitchenArt = createEmoteArtworkPlane(THREE, "t_286", "https://i.imgur.com/JTSQQ22.jpeg", 1.18, 1.18);
		kitchenArt.position.set(774.15, 2.55, -45.2);
		kitchenArt.rotation.y = -Math.PI / 2;
		g.add(kitchenArt);

		// 6 sittable bar stools around the L-shaped counter (extra corner spacing)
		attachGlb(THREE, g, "/models/hide-seek/stool.glb", 769.45, 0.14, -46.1, 0, 1.30);
		attachGlb(THREE, g, "/models/hide-seek/stool.glb", 769.45, 0.14, -44.95, 0, 1.30);
		attachGlb(THREE, g, "/models/hide-seek/stool.glb", 769.45, 0.14, -43.8, 0, 1.30);
		attachGlb(THREE, g, "/models/hide-seek/stool.glb", 769.45, 0.14, -42.65, 0, 1.30);
		attachGlb(THREE, g, "/models/hide-seek/stool.glb", 768.25, 0.14, -41.95, 0, 1.30);
		attachGlb(THREE, g, "/models/hide-seek/stool.glb", 767.05, 0.14, -41.95, 0, 1.30);

		// Izakaya signpost + :t_50: front decal plaque (tilted flush to match A-frame slope!)
		attachGlb(THREE, g, "/models/hide-seek/sign-board.glb", 765.6, 0.14, -40.3, -Math.PI / 2, 1.05);
		const signPlaqueGrp = new THREE.Group();
		signPlaqueGrp.position.set(765.38, 0.68, -40.3);
		signPlaqueGrp.rotation.z = -0.24;
		addMesh(THREE, signPlaqueGrp, new THREE.BoxGeometry(0.03, 0.58, 0.58), beamMat, 0, 0, 0);
		const signArt = createEmoteArtworkPlane(THREE, "t_50", "https://i.imgur.com/FZUwRoq.png", 0.52, 0.52);
		signArt.position.set(-0.022, 0, 0);
		signArt.rotation.y = -Math.PI / 2;
		signPlaqueGrp.add(signArt);
		g.add(signPlaqueGrp);

		const signPlaqueBackGrp = new THREE.Group();
		signPlaqueBackGrp.position.set(765.82, 0.68, -40.3);
		signPlaqueBackGrp.rotation.z = 0.24;
		addMesh(THREE, signPlaqueBackGrp, new THREE.BoxGeometry(0.03, 0.58, 0.58), beamMat, 0, 0, 0);
		const signArtBack = createEmoteArtworkPlane(THREE, "t_50", "https://i.imgur.com/FZUwRoq.png", 0.52, 0.52);
		signArtBack.position.set(0.022, 0, 0);
		signArtBack.rotation.y = Math.PI / 2;
		signPlaqueBackGrp.add(signArtBack);
		g.add(signPlaqueBackGrp);

		// Hidden :t_325: easter egg low on the outer east back wall of the Izakaya
		const t325Art = createEmoteArtworkPlane(THREE, "t_325", "https://i.imgur.com/2VSb0Y3.png", 0.48, 0.48);
		t325Art.position.set(774.52, 0.72, -43.5);
		t325Art.rotation.y = Math.PI / 2;
		g.add(t325Art);
	}

	function buildSparklerBucket(THREE, parent, x, y, z) {
		const bucketMat = new THREE.MeshStandardMaterial({ color: 0x6b4423, roughness: 0.88 });
		const bandMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.65 });
		const stickMat = new THREE.MeshBasicMaterial({ color: 0xdc2626 });
		const tipMat = new THREE.MeshBasicMaterial({ color: 0x94a3b8 });
		addMesh(THREE, parent, new THREE.CylinderGeometry(0.28, 0.22, 0.44, 10), bucketMat, x, y + 0.22, z);
		addMesh(THREE, parent, new THREE.TorusGeometry(0.26, 0.02, 6, 14), bandMat, x, y + 0.34, z, Math.PI / 2, 0, 0);
		addMesh(THREE, parent, new THREE.TorusGeometry(0.23, 0.02, 6, 14), bandMat, x, y + 0.12, z, Math.PI / 2, 0, 0);
		for (let i = 0; i < 8; i++) {
			const ang = (i / 8) * Math.PI * 2;
			const rx = Math.cos(ang) * 0.09;
			const rz = Math.sin(ang) * 0.09;
			const st = addMesh(THREE, parent, new THREE.CylinderGeometry(0.012, 0.014, 0.56, 6), stickMat, x + rx, y + 0.52, z + rz, Math.sin(ang) * 0.18, 0, -Math.cos(ang) * 0.18);
			addMesh(THREE, parent, new THREE.SphereGeometry(0.024, 6, 6), tipMat, st.position.x + Math.cos(ang) * 0.05, y + 0.80, st.position.z + Math.sin(ang) * 0.05);
		}
		addMesh(THREE, parent, new THREE.SphereGeometry(0.05, 8, 8), new THREE.MeshBasicMaterial({ color: 0xfef08a }), x, y + 0.86, z);
	}

	function buildMarketArea(THREE, root) {
		const g = new THREE.Group();
		g.name = "wb_area_market";
		root.add(g);

		const deckMat = new THREE.MeshStandardMaterial({ color: 0x7c4f2b, roughness: 0.9 });
		const trimMat = new THREE.MeshStandardMaterial({ color: 0x452815, roughness: 0.9 });
		addMesh(THREE, g, new THREE.BoxGeometry(13.0, 0.08, 9.0), deckMat, 731.5, 0.04, -43.5);
		addMesh(THREE, g, new THREE.BoxGeometry(13.3, 0.1, 0.28), trimMat, 731.5, 0.05, -48.05);
		addMesh(THREE, g, new THREE.BoxGeometry(13.3, 0.1, 0.28), trimMat, 731.5, 0.05, -38.95);
		addMesh(THREE, g, new THREE.BoxGeometry(0.28, 0.1, 9.3), trimMat, 724.95, 0.05, -43.5);
		addMesh(THREE, g, new THREE.BoxGeometry(0.28, 0.1, 9.3), trimMat, 738.05, 0.05, -43.5);

		// Tribal lamps at corners (matching Pic 4!)
		const corners = [[725.5, -47.5], [737.5, -47.5], [725.5, -39.5], [737.5, -39.5]];
		for (const [cx, cz] of corners) {
			addTribalLamp(THREE, g, cx, cz, 3.3, 0xfef08a);
		}
		addStringLights(THREE, g, 725.5, 3.35, -47.5, 737.5, 3.35, -39.5, 11, 0xfef08a);
		addStringLights(THREE, g, 725.5, 3.35, -39.5, 737.5, 3.35, -47.5, 11, 0xfef08a);
		addStringLights(THREE, g, 725.5, 3.35, -47.5, 737.5, 3.35, -47.5, 10, 0xfdba74);
		addStringLights(THREE, g, 725.5, 3.35, -39.5, 737.5, 3.35, -39.5, 10, 0xfef08a);

		// Redesigned spacious layout matching Pic 13 arrows
		attachGlb(THREE, g, "/models/hide-seek/hotteok-stall.glb", 727.2, 0.08, -45.5, Math.PI / 2, 1.0);
		attachGlb(THREE, g, "/models/hide-seek/city/parasol-table.glb", 729.0, 0.08, -41.6, 0, { x: 1.25, y: 1.48, z: 1.25 });
		attachGlb(THREE, g, "/models/hide-seek/cafe-chair.glb", 727.7, 0.08, -41.6, Math.PI / 2, 1.15);
		attachGlb(THREE, g, "/models/hide-seek/cafe-chair.glb", 730.3, 0.08, -41.6, -Math.PI / 2, 1.15);
		attachGlb(THREE, g, "/models/hide-seek/cake-stall.glb", 733.3, 0.08, -40.2, Math.PI, 1.0);

		// Sparkler bucket centered in the open plaza circle
		buildSparklerBucket(THREE, g, 732.2, 0.08, -43.8);

		attachGlb(THREE, g, "/models/hide-seek/gift-box-stack.glb", 737.0, 0.08, -39.9, -0.3, 1.0);
		attachGlb(THREE, g, "/models/hide-seek/apple-crate.glb", 730.2, 0.08, -47.3, 0.15, 1.0);
		attachGlb(THREE, g, "/models/hide-seek/log-snow.glb", 727.4, 0.08, -47.35, 0.25, 0.9);
		attachGlb(THREE, g, "/models/hide-seek/crate-winter.glb", 736.8, 0.08, -46.8, 0.2, 1.0);
		attachGlb(THREE, g, "/models/hide-seek/sign-board.glb", 735.6, 0.08, -40.5, Math.PI / 4, 0.95);

		// Hidden :t_282: easter egg tucked under the parasol café table
		const t282Art = createEmoteArtworkPlane(THREE, "t_282", "https://i.imgur.com/G0XCHl3.png", 0.36, 0.36);
		t282Art.position.set(729.0, 0.36, -41.22);
		t282Art.rotation.y = 0;
		g.add(t282Art);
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

		const deckMat = new THREE.MeshStandardMaterial({ color: 0x6b4423, roughness: 0.9 });
		const darkWood = new THREE.MeshStandardMaterial({ color: 0x452815, roughness: 0.88 });
		const midWood = new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.85 });
		const snowMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.85 });
		const goldMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.55, roughness: 0.35 });

		addMesh(THREE, g, new THREE.BoxGeometry(16.0, 0.08, 9.0), deckMat, 733.0, 0.04, -56.5);
		addMesh(THREE, g, new THREE.BoxGeometry(16.3, 0.1, 0.26), darkWood, 733.0, 0.05, -61.05);
		addMesh(THREE, g, new THREE.BoxGeometry(16.3, 0.1, 0.26), darkWood, 733.0, 0.05, -51.95);
		addMesh(THREE, g, new THREE.BoxGeometry(0.26, 0.1, 9.3), darkWood, 724.95, 0.05, -56.5);
		addMesh(THREE, g, new THREE.BoxGeometry(0.26, 0.1, 9.3), darkWood, 741.05, 0.05, -56.5);

		addMesh(THREE, g, new THREE.CylinderGeometry(0.65, 0.78, 0.28, 8), new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.9 }), 729.5, 0.18, -56.5);

		// WIDER spread belfry roof pillars (4.4m span so players have plenty of room!)
		for (const [px, pz] of [[727.3, -58.7], [731.7, -58.7], [727.3, -54.3], [731.7, -54.3]]) {
			addMesh(THREE, g, new THREE.BoxGeometry(0.28, 3.8, 0.28), darkWood, px, 1.9, pz);
		}
		addMesh(THREE, g, new THREE.BoxGeometry(5.0, 0.3, 5.0), midWood, 729.5, 3.85, -56.5);
		addMesh(THREE, g, new THREE.ConeGeometry(3.85, 1.45, 4), midWood, 729.5, 4.65, -56.5, 0, Math.PI / 4, 0);
		addMesh(THREE, g, new THREE.ConeGeometry(3.45, 0.45, 4), snowMat, 729.5, 5.2, -56.5, 0, Math.PI / 4, 0);
		addMesh(THREE, g, new THREE.SphereGeometry(0.24, 10, 10), goldMat, 729.5, 5.5, -56.5);

		shrineBellHolder = new THREE.Group();
		shrineBellHolder.position.set(729.5, 3.6, -56.5);
		g.add(shrineBellHolder);
		attachGlb(THREE, shrineBellHolder, "/models/hide-seek/great-bell.glb", 0, -3.15, 0, 0, 1.05);

		buildTotemPole(THREE, g, 726.3, -59.5, 0xfbbf24);
		buildTotemPole(THREE, g, 732.7, -59.5, 0x38bdf8);

		addMesh(THREE, g, new THREE.BoxGeometry(2.2, 1.6, 0.16), darkWood, 726.35, 1.25, -52.75, 0, 0.35, 0);
		const emaColors = [0xfef08a, 0xfda4af, 0x7dd3fc, 0x86efac, 0xfdba74];
		for (let i = 0; i < 10; i++) {
			const row = Math.floor(i / 5);
			const col = i % 5;
			const lx = (col - 2) * 0.36;
			const ly = 1.5 - row * 0.45;
			const ema = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.3, 0.04), new THREE.MeshBasicMaterial({ color: emaColors[i % emaColors.length] }));
			ema.position.set(726.35 + Math.cos(0.35) * lx, ly, -52.75 - Math.sin(0.35) * lx + 0.1);
			ema.rotation.y = 0.35;
			g.add(ema);
		}

		// Tribal lamps & repositioned flowerpot / wreath stand per Pic 3 & 5!
		addTribalLamp(THREE, g, 728.1, -52.5, 2.2, 0xfde68a);
		addTribalLamp(THREE, g, 733.3, -52.6, 2.2, 0xfde68a);
		addTribalLamp(THREE, g, 733.3, -59.8, 2.2, 0xfde68a);
		attachGlb(THREE, g, "/models/hide-seek/poinsettia-pot.glb", 726.0, 0.08, -54.8, 0, 1.0);
		attachGlb(THREE, g, "/models/hide-seek/poinsettia-pot.glb", 732.0, 0.08, -52.8, 0, 1.0);
		attachGlb(THREE, g, "/models/hide-seek/wreath-stand.glb", 733.1, 0.08, -56.0, 0, 0.95);

		// Expanded East Courtyard: Tribal Torii Gate (walk-through center Z:-57.9..-55.1 open!) + Meditation Bench
		const toriiMat = new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.72 });
		addMesh(THREE, g, new THREE.CylinderGeometry(0.22, 0.26, 4.1, 10), toriiMat, 738.5, 2.09, -58.3);
		addMesh(THREE, g, new THREE.CylinderGeometry(0.22, 0.26, 4.1, 10), toriiMat, 738.5, 2.09, -54.7);
		addMesh(THREE, g, new THREE.BoxGeometry(0.32, 0.26, 4.9), toriiMat, 738.5, 3.7, -56.5);
		addMesh(THREE, g, new THREE.BoxGeometry(0.46, 0.26, 5.5), darkWood, 738.5, 4.15, -56.5);
		addMesh(THREE, g, new THREE.BoxGeometry(0.38, 0.12, 5.2), snowMat, 738.5, 4.32, -56.5);
		addMesh(THREE, g, new THREE.BoxGeometry(0.14, 0.56, 0.44), goldMat, 738.5, 3.85, -56.5);

		// Meditation bench along north edge (zero collider!)
		addMesh(THREE, g, new THREE.BoxGeometry(2.6, 0.42, 0.65), darkWood, 736.5, 0.29, -59.4);
		addTribalLamp(THREE, g, 740.2, -52.6, 2.2, 0xfde68a);
		addTribalLamp(THREE, g, 740.2, -59.8, 2.2, 0xfde68a);
		addStringLights(THREE, g, 733.3, 2.35, -52.6, 740.2, 2.35, -52.6, 6, 0xfde68a);
		addStringLights(THREE, g, 733.3, 2.35, -59.8, 740.2, 2.35, -59.8, 6, 0xfde68a);

		// :spk_153: easter egg on the gray wall at ZoneID: 204 | Pos: X:731, Y:0, Z:-71
		const spk153Art = createEmoteArtworkPlane(THREE, "spk_153", "https://i.imgur.com/rsZNyRj.jpeg", 1.85, 1.85);
		spk153Art.position.set(731.0, 1.55, -70.05);
		spk153Art.rotation.y = Math.PI;
		g.add(spk153Art);

		// Hidden :t_329: easter egg on the back (north) side of the wishing board
		const t329Art = createEmoteArtworkPlane(THREE, "t_329", "https://i.imgur.com/wW4QSsx.jpeg", 0.42, 0.42);
		t329Art.position.set(726.31, 0.92, -52.86);
		t329Art.rotation.y = 0.35 + Math.PI;
		g.add(t329Art);
	}

	function buildAlleyArea(THREE, root) {
		const g = new THREE.Group();
		g.name = "wb_area_alley_lantern";
		root.add(g);

		const deckMat = new THREE.MeshStandardMaterial({ color: 0x6b4423, roughness: 0.9 });
		const darkWood = new THREE.MeshStandardMaterial({ color: 0x452815, roughness: 0.88 });
		const crimsonWood = new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.72 });
		const bambooMat = new THREE.MeshStandardMaterial({ color: 0x7c8f4a, roughness: 0.8 });
		const snowMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.85 });
		const lanternRedMat = new THREE.MeshStandardMaterial({
			color: 0xdc2626,
			emissive: 0xef4444,
			emissiveIntensity: 0.75,
			roughness: 0.45
		});
		const lanternWarmMat = new THREE.MeshBasicMaterial({ color: 0xfde68a });
		const goldMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.55, roughness: 0.35 });

		// Timber boardwalk connecting Shrine north edge (Z:-61.0) straight to the :spk_153: backdrop (Z:-71.5)
		addMesh(THREE, g, new THREE.BoxGeometry(3.8, 0.08, 10.5), deckMat, 729.5, 0.04, -66.25);
		addMesh(THREE, g, new THREE.BoxGeometry(0.18, 0.1, 10.5), darkWood, 727.55, 0.05, -66.25);
		addMesh(THREE, g, new THREE.BoxGeometry(0.18, 0.1, 10.5), darkWood, 731.45, 0.05, -66.25);

		// 4 arched bamboo/crimson-wood lantern frames with snow caps, corner braces & hanging red paper lanterns
		const archZs = [-62.5, -65.0, -67.5, -70.0];
		for (const az of archZs) {
			// Vertical posts (outer edges matching SOLID_WALLS)
			addMesh(THREE, g, new THREE.CylinderGeometry(0.11, 0.13, 3.3, 8), crimsonWood, 727.6, 1.65, az);
			addMesh(THREE, g, new THREE.CylinderGeometry(0.11, 0.13, 3.3, 8), crimsonWood, 731.4, 1.65, az);
			// Stone/dark-wood bases
			addMesh(THREE, g, new THREE.BoxGeometry(0.32, 0.18, 0.32), darkWood, 727.6, 0.13, az);
			addMesh(THREE, g, new THREE.BoxGeometry(0.32, 0.18, 0.32), darkWood, 731.4, 0.13, az);
			// Top lintel beam + snow cap
			addMesh(THREE, g, new THREE.BoxGeometry(4.2, 0.18, 0.22), crimsonWood, 729.5, 3.35, az);
			addMesh(THREE, g, new THREE.BoxGeometry(4.0, 0.08, 0.2), snowMat, 729.5, 3.47, az);
			// Diagonal bamboo corner braces
			addMesh(THREE, g, new THREE.CylinderGeometry(0.045, 0.045, 0.9, 6), bambooMat, 727.95, 2.95, az, 0, 0, -Math.PI / 4);
			addMesh(THREE, g, new THREE.CylinderGeometry(0.045, 0.045, 0.9, 6), bambooMat, 731.05, 2.95, az, 0, 0, Math.PI / 4);
			// 2 hanging glowing red paper lanterns per arch
			for (const lx of [728.35, 730.65]) {
				addMesh(THREE, g, new THREE.CylinderGeometry(0.015, 0.015, 0.28, 6), darkWood, lx, 3.16, az);
				addMesh(THREE, g, new THREE.CylinderGeometry(0.16, 0.16, 0.36, 10), lanternRedMat, lx, 2.85, az);
				addMesh(THREE, g, new THREE.CylinderGeometry(0.12, 0.12, 0.05, 10), darkWood, lx, 3.04, az);
				addMesh(THREE, g, new THREE.CylinderGeometry(0.12, 0.12, 0.05, 10), darkWood, lx, 2.66, az);
				addMesh(THREE, g, new THREE.CylinderGeometry(0.025, 0.015, 0.14, 6), goldMat, lx, 2.57, az);
			}
		}

		// Overhead warm string lights linking the 4 arches along both sides
		for (let i = 0; i < archZs.length - 1; i++) {
			addStringLights(THREE, g, 727.8, 3.25, archZs[i], 727.8, 3.25, archZs[i + 1], 4, 0xfde68a);
			addStringLights(THREE, g, 731.2, 3.25, archZs[i], 731.2, 3.25, archZs[i + 1], 4, 0xfde68a);
		}

		// Cozy photo backdrop marker right by :spk_153: (729.6, -69.5)
		addMesh(THREE, g, new THREE.CylinderGeometry(0.92, 0.96, 0.025, 20), darkWood, 729.6, 0.085, -69.5);
		addMesh(THREE, g, new THREE.TorusGeometry(0.86, 0.035, 8, 28), goldMat, 729.6, 0.105, -69.5, Math.PI / 2, 0, 0);

		// 2 low glowing bamboo/stone floor lanterns flanking the :spk_153: portrait spot
		for (const fx of [728.1, 731.1]) {
			addMesh(THREE, g, new THREE.CylinderGeometry(0.14, 0.18, 0.16, 8), darkWood, fx, 0.14, -70.3);
			addMesh(THREE, g, new THREE.CylinderGeometry(0.1, 0.1, 0.34, 8), lanternWarmMat, fx, 0.39, -70.3);
			addMesh(THREE, g, new THREE.ConeGeometry(0.19, 0.14, 6), bambooMat, fx, 0.62, -70.3);
		}

		// Subtle warm backdrop glow accent bar framing :spk_153: (731.0, 1.55, -70.05)
		addMesh(THREE, g, new THREE.BoxGeometry(2.15, 0.08, 0.08), goldMat, 731.0, 2.55, -70.08);
		addMesh(THREE, g, new THREE.BoxGeometry(2.05, 0.05, 0.06), lanternWarmMat, 731.0, 2.48, -70.09);
	}

	function buildPlazaArea(THREE, root) {
		const g = new THREE.Group();
		g.name = "wb_area_plaza_open";
		root.add(g);

		const cx = 748.5;
		const cz = -49.5;

		// Widened flush rustic Werebeast tribal timber & hide medallion (ZERO walls / ZERO colliders!)
		addMesh(THREE, g, new THREE.CylinderGeometry(4.2, 4.2, 0.025, 12), new THREE.MeshStandardMaterial({ color: 0x452815, roughness: 0.92 }), cx, 0.012, cz, 0, Math.PI / 12, 0);
		addMesh(THREE, g, new THREE.CylinderGeometry(3.7, 3.7, 0.03, 12), new THREE.MeshStandardMaterial({ color: 0x7c4f2b, roughness: 0.9 }), cx, 0.016, cz, 0, Math.PI / 12, 0);
		addMesh(THREE, g, new THREE.CylinderGeometry(2.6, 2.6, 0.034, 16), new THREE.MeshStandardMaterial({ color: 0xd6b88c, roughness: 0.95 }), cx, 0.019, cz);

		// 12 radiating carved tribal spokes
		const spokeMat = new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.9 });
		for (let i = 0; i < 12; i++) {
			const ang = (i / 12) * Math.PI * 2;
			addMesh(THREE, g, new THREE.BoxGeometry(0.2, 0.01, 1.05), spokeMat, cx + Math.sin(ang) * 2.95, 0.038, cz + Math.cos(ang) * 2.95, 0, ang, 0);
		}
		// Scaled-up cute tribal paw-print emblem in center
		const pawMat = new THREE.MeshBasicMaterial({ color: 0x6b4226 });
		addMesh(THREE, g, new THREE.CylinderGeometry(0.62, 0.62, 0.01, 14), pawMat, cx, 0.04, cz + 0.22);
		for (const [px, pz, pr] of [[-0.65, -0.48, 0.25], [-0.22, -0.74, 0.25], [0.22, -0.74, 0.25], [0.65, -0.48, 0.25]]) {
			addMesh(THREE, g, new THREE.CylinderGeometry(pr, pr, 0.01, 12), pawMat, cx + px, 0.04, cz + pz);
		}

		// 4 outer corner wooden poles + wider high overhead warm string lights (zero obstacles!)
		const corners = [[743.2, -53.8], [753.8, -53.8], [743.2, -45.2], [753.8, -45.2]];
		const postMat = new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.9 });
		for (const [px, pz] of corners) {
			addMesh(THREE, g, new THREE.CylinderGeometry(0.08, 0.1, 4.7, 8), postMat, px, 2.35, pz);
			addMesh(THREE, g, new THREE.SphereGeometry(0.18, 8, 8), new THREE.MeshBasicMaterial({ color: 0xfef08a }), px, 4.78, pz);
		}
		addStringLights(THREE, g, 743.2, 4.65, -53.8, 753.8, 4.65, -45.2, 12, 0xfef08a);
		addStringLights(THREE, g, 743.2, 4.65, -45.2, 753.8, 4.65, -53.8, 12, 0xfef08a);

		for (let i = 0; i < 20; i++) {
			const sp = new THREE.Mesh(
				new THREE.SphereGeometry(0.065, 6, 6),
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
		if (!silent) {
			showToast(tWb("wbToastLeaveArea"));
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
			const r = auraType === "onsen" ? 0.13 : 0.038;
			const m = new THREE.Mesh(
				new THREE.SphereGeometry(r, 7, 7),
				new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: auraType === "onsen" ? 0.42 : 0.72, depthWrite: false })
			);
			m.renderOrder = 10;
			const ang = (i / count) * Math.PI * 2;
			grp.add(m);
			particles.push({ mesh: m, ang, phase: Math.random() * Math.PI * 2, speed: 0.9 + Math.random() * 0.8 });
		}
		if (auraType === "shrine") {
			const halo = new THREE.Mesh(
				new THREE.TorusGeometry(0.55, 0.04, 8, 24),
				new THREE.MeshBasicMaterial({ color: 0xfde047, transparent: true, opacity: 0.82 })
			);
			halo.rotation.x = Math.PI / 2;
			halo.position.y = 0.12;
			grp.add(halo);
		}
		return { group: grp, particles };
	}

	function attachBuildingAura(gs, THREE, areaId, heldToy) {
		const p = gs?.playerContainer?.position;
		if (!gs?.scene || !THREE || !p) {
			activeBuildingBuff = { areaId, heldToy: heldToy || "", auraGroup: null, auraParticles: [], auraType: areaId };
			return;
		}
		const aura = createAuraGroup(THREE, areaId);
		aura.group.position.set(p.x, p.y, p.z);
		gs.scene.add(aura.group);
		activeBuildingBuff = {
			areaId,
			heldToy: heldToy || "",
			auraGroup: aura.group,
			auraParticles: aura.particles,
			auraType: areaId
		};
	}

	function pickRandomOnsenSpot(gs) {
		const occupied = [];
		const sources = [gs?.remotePlayers, gs?.otherPlayers, gs?.players];
		for (const src of sources) {
			if (!src) continue;
			const iter = typeof src.values === "function" ? src.values() : (Array.isArray(src) ? src : Object.values(src));
			for (const rp of iter) {
				if (!rp || rp === gs?.localAvatar || rp.isLocal) continue;
				const pos = rp.container?.position || rp.position;
				if (pos && Number.isFinite(pos.x) && Number.isFinite(pos.z)) {
					occupied.push({ x: pos.x, z: pos.z });
				}
			}
		}
		const minX = 767.9, maxX = 773.1, minZ = -59.1, maxZ = -53.9;
		const swanX = 771.0, swanZ = -55.8;
		const urorongX = 772.9, urorongZ = -54.1;
		let best = { x: 769.2, z: -56.5 };
		let bestMinD = -1;
		for (let i = 0; i < 24; i++) {
			const cx = minX + Math.random() * (maxX - minX);
			const cz = minZ + Math.random() * (maxZ - minZ);
			if (Math.hypot(cx - swanX, cz - swanZ) < 1.0) continue;
			if (Math.hypot(cx - urorongX, cz - urorongZ) < 1.1) continue;
			let minD = Infinity;
			for (const o of occupied) {
				const d = Math.hypot(cx - o.x, cz - o.z);
				if (d < minD) minD = d;
			}
			if (minD >= 1.25) return { x: cx, z: cz };
			if (minD > bestMinD) {
				bestMinD = minD;
				best = { x: cx, z: cz };
			}
		}
		return best;
	}

	function triggerInteractable(def) {
		const gs = getGs();
		const THREE = getThree();
		if (!gs?.scene || !gs?.playerContainer || !THREE) return;

		// Bell cooldown check (anti-spam!)
		if (def.bellGong) {
			const now = Date.now();
			const rem = BELL_COOLDOWN_MS - (now - lastBellRingAt);
			if (rem > 0) {
				showToast(tWb("wbToastBellCooldown", { s: Math.ceil(rem / 1000) }));
				return;
			}
			lastBellRingAt = now;
		}

		// Daily Wishing Board (once per day, persisted locally!)
		if (def.dailyWish) {
			const rolled = rollDailyWish();
			if (rolled) {
				clearBuildingBuff(true);
				attachBuildingAura(gs, THREE, "shrine", "");
			}
			return;
		}

		clearBuildingBuff(true, !!def.toy);

		if (def.benchMultiSit) {
			const pz = gs.playerContainer.position.z;
			gs.playerContainer.position.x = def.benchMultiSit.x;
			gs.playerContainer.position.z = Math.max(def.benchMultiSit.minZ, Math.min(def.benchMultiSit.maxZ, pz));
			if (gs.playerContainer.rotation) gs.playerContainer.rotation.y = def.benchMultiSit.yaw;
		} else if (def.benchMultiSitX) {
			const px = gs.playerContainer.position.x;
			gs.playerContainer.position.x = Math.max(def.benchMultiSitX.minX, Math.min(def.benchMultiSitX.maxX, px));
			gs.playerContainer.position.z = def.benchMultiSitX.z;
			if (gs.playerContainer.rotation) gs.playerContainer.rotation.y = def.benchMultiSitX.yaw;
		} else if (def.snapPos) {
			activeSeat = {
				x: def.snapPos.x,
				z: def.snapPos.z,
				seatY: def.snapPos.seatY || 0.40,
				yaw: def.snapPos.yaw
			};
			gs.playerContainer.position.x = def.snapPos.x;
			gs.playerContainer.position.z = def.snapPos.z;
			if (def.snapPos.yaw !== undefined && gs.playerContainer.rotation) {
				gs.playerContainer.rotation.y = def.snapPos.yaw;
			}
		}
		if (def.soak) {
			activeSeat = null;
			const spot = pickRandomOnsenSpot(gs);
			gs.playerContainer.position.x = spot.x;
			gs.playerContainer.position.z = spot.z;
			try { window.spkmodStopSyncedEmote?.(); } catch (_) {}
		}
		if (def.toy) {
			try { window.spkmodSetHeldToy?.(def.toy); } catch (_) {}
		}
		if (def.emote && !def.soak) {
			try { window.spkmodPlaySyncedEmote?.(def.emote); } catch (_) {}
		}
		if (def.tones) {
			try { window.spkmodPlayUiTone?.(def.tones, 0.1, 0.06); } catch (_) {}
		}
		if (def.bellGong) {
			playBellGongSound();
			shrineBellSwingAge = 0;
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

		attachBuildingAura(gs, THREE, def.areaId, def.toy || "");
		if (def.toastKey) showToast(tWb(def.toastKey));
	}

	function disposeVillage() {
		clearBuildingBuff(true);
		setVillageCam(null);
		if (camBarEl) camBarEl.style.display = "none";
		window.spkmodSuppressLocalAura = false;
		const gs = getGs();
		activeSeat = null;
		if (gs) {
			const visual = getLocalVisual(gs);
			if (visual && seatedVisualBaseY.has(visual)) {
				visual.position.y = seatedVisualBaseY.get(visual);
				seatedVisualBaseY.delete(visual);
			}
			updateOnsenSoakVisual(gs, false);
		}
		isSoakingInOnsen = false;
		hidePrompt();
		shrineBellHolder = null;
		shrineBellSwingAge = -1;
		steamPuffs = [];
		smokePuffs = [];
		plazaSparkles = [];
		hearthFlames = [];
		bellRingBursts = [];
		onsenWaterMat = null;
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
		buildAlleyArea(THREE, villageGroup);
		buildPlazaArea(THREE, villageGroup);

		// Batch static procedural geometry per area to slash draw calls
		const exclude = new Set();
		if (shrineBellHolder) exclude.add(shrineBellHolder);
		if (onsenWaterMat) exclude.add(onsenWaterMat);
		for (const f of hearthFlames) exclude.add(f);
		for (const sp of plazaSparkles) exclude.add(sp.mesh);
		for (const child of villageGroup.children) {
			optimizeStaticArea(THREE, child, exclude);
		}
		return true;
	}

	function spawnAmbientPuff(THREE, list, x, y, z, colorHex, size, maxLife, maxCount = 18, spreadX = 1.4, spreadZ = 1.4, opacity = 0.42) {
		if (!villageGroup || list.length >= maxCount) return;
		if (!sharedPuffGeo) {
			sharedPuffGeo = new THREE.SphereGeometry(1, 6, 6);
			sharedPuffGeo.userData = { __spkmodPooled: true };
		}
		const m = new THREE.Mesh(
			sharedPuffGeo,
			new THREE.MeshBasicMaterial({ color: colorHex, transparent: true, opacity, depthWrite: false })
		);
		m.scale.setScalar(size);
		m.renderOrder = 10;
		m.position.set(x + (Math.random() - 0.5) * spreadX, y, z + (Math.random() - 0.5) * spreadZ);
		villageGroup.add(m);
		list.push({ mesh: m, age: 0, maxLife, baseOpacity: opacity });
	}

	function tick(ts) {
		animRaf = requestAnimationFrame(tick);
		if (!isInWerebeastVillage()) {
			if (villageGroup || activeBuildingBuff || window.spkmodSuppressLocalAura) disposeVillage();
			return;
		}
		if (!ensureBuilt()) return;
		const gs = getGs();
		const THREE = getThree();
		const t = ts * 0.001;

		if (onsenWaterMat) {
			onsenWaterMat.emissiveIntensity = 0.45 + Math.sin(t * 2.2) * 0.14;
		}
		hearthFlames.forEach((f, idx) => {
			f.scale.y = 0.9 + Math.sin(t * 11 + idx * 1.7) * 0.18;
			f.scale.x = 0.94 + Math.cos(t * 9 + idx) * 0.08;
		});
		for (const sp of plazaSparkles) {
			sp.mesh.position.y = sp.y + Math.sin(t * 1.4 + sp.phase) * 0.35;
		}
		if (shrineBellHolder && shrineBellSwingAge >= 0) {
			shrineBellSwingAge += 0.016;
			const damp = Math.exp(-shrineBellSwingAge * 1.15);
			shrineBellHolder.rotation.z = Math.sin(shrineBellSwingAge * 9.5) * 0.38 * damp;
			if (shrineBellSwingAge > 4.2) {
				shrineBellHolder.rotation.z = 0;
				shrineBellSwingAge = -1;
			}
		}
		const perfThrottled = !!window.spkmodIsPerfThrottled?.();
		if (ts - lastAmbientSpawn > (perfThrottled ? 560 : 260)) {
			lastAmbientSpawn = ts;
			// Rich warm vapor blanketing the whole expanded onsen pool
			const puffCount = perfThrottled ? 1 : (Math.random() < 0.5 ? 2 : 3);
			const steamCap = perfThrottled ? 18 : 42;
			for (let pi = 0; pi < puffCount; pi++) {
				const sz = 0.32 + Math.random() * 0.26;
				const col = pi % 2 === 0 ? 0xe0f2fe : 0xffffff;
				spawnAmbientPuff(THREE, steamPuffs, 770.5, ONSEN_WATER_Y + 0.08, -56.5, col, sz, 3.6, steamCap, 6.0, 6.0, 0.42);
			}
			if (Math.random() < (perfThrottled ? 0.3 : 0.55)) {
				spawnAmbientPuff(THREE, smokePuffs, 773.8, 5.7, -46.6, 0xcbd5e1, 0.28, 3.2, perfThrottled ? 10 : 18, 0.7, 0.7, 0.35);
				spawnAmbientPuff(THREE, smokePuffs, 771.7, 1.2, -43.5, 0xe2e8f0, 0.16, 1.9, perfThrottled ? 10 : 18, 0.5, 0.9, 0.34);
			}
		}
		for (let i = steamPuffs.length - 1; i >= 0; i--) {
			const pf = steamPuffs[i];
			pf.age += 0.016;
			pf.mesh.position.y += 0.009;
			pf.mesh.scale.addScalar(0.0045);
			pf.mesh.material.opacity = Math.max(0, (pf.baseOpacity || 0.42) * (1 - pf.age / pf.maxLife));
			if (pf.age >= pf.maxLife) {
				pf.mesh.removeFromParent();
				if (pf.mesh.geometry && !pf.mesh.geometry.userData?.__spkmodPooled) pf.mesh.geometry.dispose();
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
				if (pf.mesh.geometry && !pf.mesh.geometry.userData?.__spkmodPooled) pf.mesh.geometry.dispose();
				pf.mesh.material.dispose();
				smokePuffs.splice(i, 1);
			}
		}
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

		const p = gs.playerContainer?.position;
		if (p) {
			resolveWallCollisions(p);
			updateSeatVisual(gs, p);
			window.spkmodSuppressLocalAura = isInAnyBuilding(p.x, p.z);
			if (!activeSeat) {
				updateOnsenSoakVisual(gs, isInsideOnsenPool(p.x, p.z));
			}

			if (activeBuildingBuff) {
				if (!isPointInArea(p.x, p.z, activeBuildingBuff.areaId, GRACE_MARGIN_M)) {
					clearBuildingBuff(false);
				} else if (activeBuildingBuff.auraGroup && activeBuildingBuff.auraParticles) {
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

			const curLang = getActiveLang();
			updateCamUi(p, curLang);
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
				const changed = activeInteractable !== best || lastLangSeen !== curLang;
				activeInteractable = best;
				lastLangSeen = curLang;
				const el = ensurePromptEl();
				if (el) {
					if (changed) el.textContent = tWb(best.promptKey);
					el.style.display = "inline-flex";
				}
			} else {
				hidePrompt();
			}
		}
	}

	window.addEventListener("keydown", (e) => {
		if (e.code === "Escape" && camActiveArea && isInWerebeastVillage()) {
			setVillageCam(null);
			return;
		}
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
		setVillageCam,
		getActiveCam: () => camActiveArea ? { areaId: camActiveArea, presetIdx: camPresetIdx } : null,
		getActiveBuff: () => activeBuildingBuff ? { areaId: activeBuildingBuff.areaId, heldToy: activeBuildingBuff.heldToy } : null
	};
})();
