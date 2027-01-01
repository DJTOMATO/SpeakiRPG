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
				{ id: "shrine_bell", labelKey: "wbCamShrineBell", pos: [729.5, 2.05, -52.6], lookAt: [729.5, 1.6, -56.8] },
				{ id: "shrine_scenic", labelKey: "wbCamShrineScenic", pos: [742.2, 3.6, -50.8], lookAt: [732.0, 1.5, -56.5] }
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

	// Raised wooden chef duckboard/step-platform behind the Izakaya yakitori grill (walkable, no wall collider)
	const IZAKAYA_CHEF_PLATFORM = {
		minX: 771.95,
		maxX: 773.20,
		minZ: -44.75,
		maxZ: -42.25,
		stepPadZ: 0.42,
		liftY: 0.50
	};

	// Solid AABB colliders matching every physical wall, fence, counter, stall, table, chair, bench, sign, and prop
	const SOLID_WALLS = [
		// Area 1 (Onsen): outer bamboo fences, alcove props, and pool rock rim (leaving ONLY west ladder Z:-57.0..-55.6 open!)
		{ minX: 774.65, maxX: 775.15, minZ: -69.0, maxZ: -52.0 }, // East fence
		{ minX: 770.3, maxX: 775.15, minZ: -69.1, maxZ: -68.6 },  // North alcove back fence
		{ minX: 770.2, maxX: 770.7, minZ: -69.0, maxZ: -60.2 },   // North alcove west fence (shifted east!)
		{ minX: 770.85, maxX: 772.25, minZ: -68.65, maxZ: -67.65 }, // Blanket chest against north fence
		{ minX: 772.55, maxX: 773.95, minZ: -68.65, maxZ: -67.65 }, // Winter planter against north fence
		{ minX: 771.92, maxX: 772.58, minZ: -64.85, maxZ: -64.15 }, // Alcove tea table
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
		{ minX: 762.55, maxX: 763.45, minZ: -44.0, maxZ: -43.0 },   // Izakaya outdoor porch table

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
		{ minX: 734.95, maxX: 736.65, minZ: -53.35, maxZ: -52.15 }, // Omikuji drawer stand
		{ minX: 725.8, maxX: 726.8, minZ: -60.0, maxZ: -59.0 },   // Left totem pole
		{ minX: 732.2, maxX: 733.2, minZ: -60.0, maxZ: -59.0 },   // Right totem pole
		{ minX: 728.85, maxX: 730.15, minZ: -57.15, maxZ: -55.85 }, // Bell stone pedestal
		{ minX: 727.0, maxX: 727.6, minZ: -59.0, maxZ: -58.4 },   // Spread belfry post NW
		{ minX: 731.4, maxX: 732.0, minZ: -59.0, maxZ: -58.4 },   // Spread belfry post NE
		{ minX: 727.0, maxX: 727.6, minZ: -54.6, maxZ: -54.0 },   // Spread belfry post SW
		{ minX: 731.4, maxX: 732.0, minZ: -54.6, maxZ: -54.0 },   // Spread belfry post SE
		{ minX: 739.6, maxX: 740.4, minZ: -58.7, maxZ: -57.9 },  // East torii pillar N
		{ minX: 739.6, maxX: 740.4, minZ: -55.1, maxZ: -54.3 }   // East torii pillar S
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

	const WB_WISH_FALLBACK = {
		wbWishTitle: "Wishing Board",
		wbWishWriteHeader: "Write your wish",
		wbWishEditHeader: "Edit your wish",
		wbWishPlaceholder: "Write a wish for the village shrine...",
		wbWishSubmit: "Make Wish",
		wbWishUpdate: "Update Wish",
		wbWishSaving: "Saving...",
		wbWishDelete: "Delete",
		wbWishDeleteConfirm: "Remove your wish from the board?",
		wbWishEmojiPick: "Emoji",
		wbWishEmojiClear: "Clear emoji",
		wbWishEmojiSearch: "Search emojis...",
		wbWishEmojiTabStd: "Standard",
		wbWishEmojiTabCustom: "Custom",
		wbWishTranslateTo: "Translate to",
		wbWishTranslateAll: "Translate",
		wbWishShowOriginal: "Original",
		wbWishEmpty: "No wishes yet — be the first to hang a wish!",
		wbWishLoading: "Loading wishes...",
		wbWishErrorLoad: "Couldn't reach the wishing board right now.",
		wbWishErrorSave: "Couldn't save your wish. Please try again.",
		wbWishErrorEmpty: "Please write a wish first.",
		wbWishErrorAnon: "Unable to detect your character name.",
		wbWishSavedNew: "Your wish has been hung on the board!",
		wbWishSavedEdit: "Your wish has been updated!",
		wbWishDeleted: "Your wish was removed.",
		wbWishYou: "You",
		wbWishEdited: "edited",
		wbWishFortuneBtn: "Daily Fortune",
		wbWishRefresh: "Refresh",
		wbWishClose: "Close",
		wbWishTranslating: "...",
		wbWishCooldown: "Please wait {sec}s...",
		wbOmiTitle: "Omikuji Shrine",
		wbOmiTabDraw: "Daily Draw",
		wbOmiTabCollection: "Collection",
		wbOmiShakeHint: "Shake the wooden cylinder to draw today's fortune!",
		wbOmiDrawBtn: "Shake & Draw",
		wbOmiShaking: "Shaking...",
		wbOmiAlreadyDrawn: "Today's fortune is drawn. Come back tomorrow!",
		wbOmiNewBadge: "NEW!",
		wbOmiLuckyTip: "Lucky Tip",
		wbOmiFilterAll: "All",
		wbOmiLocked: "Undiscovered",
		wbOmiTotalDraws: "Total draws: {n}",
		wbOmiBackToDraw: "Back",
		wbOmiTier_daikichi: "Great Blessing",
		wbOmiTier_chukichi: "Middle Blessing",
		wbOmiTier_shokichi: "Small Blessing",
		wbOmiTier_kichi: "Good Luck",
		wbOmiTier_hankichi: "Half Blessing",
		wbOmiTier_suekichi: "Future Blessing",
		wbOmiTier_kyo: "Bad Luck",
		wbOmiTier_daikyo: "Great Curse"
	};

	const OMIKUJI_STORAGE_KEY = "spkmod-wb-omikuji";
	const OMIKUJI_POS = { x: 735.8, z: -52.75 };
	const OMIKUJI_MAX_DIST = 3.8;

	const OMIKUJI_TIERS = [
		{ id: "daikichi", kanji: "大吉", color: "#fbbf24", bg: "#fef3c7", ink: "#78350f", weight: 12 },
		{ id: "chukichi", kanji: "中吉", color: "#f59e0b", bg: "#ffedd5", ink: "#7c2d12", weight: 16 },
		{ id: "shokichi", kanji: "小吉", color: "#4ade80", bg: "#dcfce7", ink: "#14532d", weight: 18 },
		{ id: "kichi",    kanji: "吉",   color: "#38bdf8", bg: "#e0f2fe", ink: "#0c4a6e", weight: 20 },
		{ id: "hankichi", kanji: "半吉", color: "#a78bfa", bg: "#ede9fe", ink: "#4c1d95", weight: 14 },
		{ id: "suekichi", kanji: "末吉", color: "#f472b6", bg: "#fce7f3", ink: "#831843", weight: 11 },
		{ id: "kyo",      kanji: "凶",   color: "#94a3b8", bg: "#f1f5f9", ink: "#334155", weight: 6 },
		{ id: "daikyo",   kanji: "大凶", color: "#ef4444", bg: "#fee2e2", ink: "#7f1d1d", weight: 3 }
	];

	const OMIKUJI_FORTUNES_EN = [
		// 1-7: Daikichi
		{ id: 1, tier: "daikichi", title: "Radiant Dawn", msg: "Every path ahead shines with golden light. Bold steps bring joyful rewards today.", lucky: "Golden bell chime" },
		{ id: 2, tier: "daikichi", title: "Howling Prosperity", msg: "The Beastfolk spirits cheer behind you. Unexpected treasure waits around the corner.", lucky: "Warm tea at dusk" },
		{ id: 3, tier: "daikichi", title: "Blossom Miracle", msg: "A long-held wish begins to bloom faster than you dreamed.", lucky: "Pink petal ribbon" },
		{ id: 4, tier: "daikichi", title: "Starlit Triumph", msg: "Your timing is spotless today. Battles, crafts, and music all strike gold.", lucky: "Lantern light" },
		{ id: 5, tier: "daikichi", title: "Twin Moon Blessing", msg: "Friendship doubles your luck. Share a smile with someone nearby.", lucky: "Sitting by the hearth" },
		{ id: 6, tier: "daikichi", title: "Supreme Harvest", msg: "Generous fortune fills your satchel. Kindness you gave returns tenfold.", lucky: "Hotteok snack" },
		{ id: 7, tier: "daikichi", title: "Crown of Fortune", msg: "Even the shrine bell rings clearer for you. Trust your instincts completely.", lucky: "North breeze" },
		// 8-15: Chukichi
		{ id: 8, tier: "chukichi", title: "Steady Tailwind", msg: "Progress flows smoothly if you stay patient and keep your pace.", lucky: "Wooden comb" },
		{ id: 9, tier: "chukichi", title: "Cozy Hearth Luck", msg: "Comfort and good news find you when you pause to breathe.", lucky: "Onsen steam" },
		{ id: 10, tier: "chukichi", title: "Silver Pawprint", msg: "A helpful friend or clue appears right when you need it most.", lucky: "Paw emblem" },
		{ id: 11, tier: "chukichi", title: "Clear Melody", msg: "Harmony surrounds your efforts. Try something creative today.", lucky: "Soft piano chord" },
		{ id: 12, tier: "chukichi", title: "Lantern Glow", msg: "What felt uncertain yesterday becomes easy to see tonight.", lucky: "Paper lantern" },
		{ id: 13, tier: "chukichi", title: "Sweet Reward", msg: "Small acts of effort add up to a surprisingly nice prize.", lucky: "Strawberry cake" },
		{ id: 14, tier: "chukichi", title: "Rising Tide", msg: "Your momentum is building—don't rush the best part.", lucky: "Blue scarf" },
		{ id: 15, tier: "chukichi", title: "Forest Guide", msg: "Trust the quieter trail; it holds the better view.", lucky: "Pine cone" },
		// 16-23: Shokichi
		{ id: 16, tier: "shokichi", title: "Pocket Sunshine", msg: "A modest spark brightens the whole afternoon.", lucky: "Hand sparkler" },
		{ id: 17, tier: "shokichi", title: "Warm Cup", msg: "Simple joys beat grand plans today. Enjoy the moment.", lucky: "Roasted barley tea" },
		{ id: 18, tier: "shokichi", title: "Gentle Breeze", msg: "Worries drift away slowly as you focus on one step at a time.", lucky: "Wind chime" },
		{ id: 19, tier: "shokichi", title: "Neat Knot", msg: "Tying up a tiny loose end brings big peace of mind.", lucky: "Red twine" },
		{ id: 20, tier: "shokichi", title: "Quiet Smile", msg: "Someone remembers a kind word you shared earlier.", lucky: "Small bell" },
		{ id: 21, tier: "shokichi", title: "Fresh Snow", msg: "A clean slate lets you restart a habit with ease.", lucky: "Snowball" },
		{ id: 22, tier: "shokichi", title: "Tiny Coin", msg: "Save a little energy now and spend it on what you love.", lucky: "Copper charm" },
		{ id: 23, tier: "shokichi", title: "Pebble Path", msg: "Steady footing keeps you smiling all the way home.", lucky: "Smooth river stone" },
		// 24-32: Kichi
		{ id: 24, tier: "kichi", title: "Balanced Scales", msg: "Neither too loud nor too quiet—today rewards calm balance.", lucky: "Wooden spoon" },
		{ id: 25, tier: "kichi", title: "Open Window", msg: "Fresh ideas drift in when you look at things from a new angle.", lucky: "Morning sky" },
		{ id: 26, tier: "kichi", title: "Kind Echo", msg: "Speak warmly and the village echoes it right back.", lucky: "Wave emote" },
		{ id: 27, tier: "kichi", title: "Good Timing", msg: "Arriving just in time turns an ordinary walk into a treat.", lucky: "Station clock" },
		{ id: 28, tier: "kichi", title: "Drifting Cloud", msg: "Plans may bend slightly, yet still land somewhere pleasant.", lucky: "White ribbon" },
		{ id: 29, tier: "kichi", title: "Shared Song", msg: "Humming along with friends brings effortless cheer.", lucky: "Music box" },
		{ id: 30, tier: "kichi", title: "Bright Trail", msg: "Keep your eyes up; you'll spot a neat secret nearby.", lucky: "Torchlight" },
		{ id: 31, tier: "kichi", title: "Cozy Blanket", msg: "Rest counts as progress too. Recharge without guilt.", lucky: "Fluffy pillow" },
		{ id: 32, tier: "kichi", title: "Friendly Nod", msg: "A short chat leads to a helpful tip.", lucky: "Warm mittens" },
		// 33-38: Hankichi
		{ id: 33, tier: "hankichi", title: "Half Moon", msg: "Only half the picture is lit—wait before making big promises.", lucky: "Silver coin" },
		{ id: 34, tier: "hankichi", title: "Split Road", msg: "Both routes work, so pick the one that feels calmer.", lucky: "Compass" },
		{ id: 35, tier: "hankichi", title: "Delayed Letter", msg: "Good news is traveling slowly but hasn't gotten lost.", lucky: "Envelope" },
		{ id: 36, tier: "hankichi", title: "Quiet Ember", msg: "Momentum naps right now; feed it slowly and it warms up.", lucky: "Matchstick" },
		{ id: 37, tier: "hankichi", title: "Cloudy Peak", msg: "Keep your step light and the fog will lift by evening.", lucky: "Wool cap" },
		{ id: 38, tier: "hankichi", title: "Half-Filled Bowl", msg: "Leave room for a surprise instead of packing every minute.", lucky: "Ceramic bowl" },
		// 39-44: Suekichi
		{ id: 39, tier: "suekichi", title: "Late Bloomer", msg: "Patience pays off later—what starts slow finishes sweet.", lucky: "Seed pouch" },
		{ id: 40, tier: "suekichi", title: "Distant Star", msg: "Keep walking; the best glow arrives toward the end of the day.", lucky: "Telescope" },
		{ id: 41, tier: "suekichi", title: "Slow Simmer", msg: "Don't rush the stew. Good luck needs a little more time.", lucky: "Bamboo ladle" },
		{ id: 42, tier: "suekichi", title: "Hidden Bud", msg: "Tomorrow holds a brighter surprise than today's morning.", lucky: "Green leaf" },
		{ id: 43, tier: "suekichi", title: "Winding Stream", msg: "Detours aren't wasted—they gather better luck downstream.", lucky: "Origami boat" },
		{ id: 44, tier: "suekichi", title: "Evening Spark", msg: "What feels quiet early picks up cheerfully after sunset.", lucky: "Warm lantern" },
		// 45-48: Kyo
		{ id: 45, tier: "kyo", title: "Slippery Step", msg: "Watch your footing today and double-check small details.", lucky: "Tie this slip" },
		{ id: 46, tier: "kyo", title: "Chilly Gust", msg: "Keep your coat close and avoid impatient shortcuts.", lucky: "Hot soup" },
		{ id: 47, tier: "kyo", title: "Tangled String", msg: "Step back before pulling harder—calm hands undo knots.", lucky: "Deep breath" },
		{ id: 48, tier: "kyo", title: "Spilled Tea", msg: "Tiny hiccups happen. Laugh them off and pour a fresh cup.", lucky: "Clean cloth" },
		// 49-50: Daikyo
		{ id: 49, tier: "daikyo", title: "Midnight Crow", msg: "Bold gambles backfire today—stay cozy at the shrine and let the storm pass!", lucky: "Ring the bell" },
		{ id: 50, tier: "daikyo", title: "Reversed Charm", msg: "Bottom of the barrel means luck can only climb upward from here!", lucky: "Soak in onsen" }
	];

	const WISH_BOARD_POS = { x: 726.6, z: -52.5 };
	const WISH_BOARD_MAX_DIST = 3.5;
	const WISH_MAX_LEN = 160;
	const WISH_COLORS = [
		{ id: "yellow", bg: "#fef08a", border: "#eab308", ink: "#3f2c0b" },
		{ id: "pink",   bg: "#fbcfe8", border: "#ec4899", ink: "#4a1932" },
		{ id: "blue",   bg: "#bae6fd", border: "#38bdf8", ink: "#0c3547" },
		{ id: "green",  bg: "#bbf7d0", border: "#4ade80", ink: "#123c24" },
		{ id: "orange", bg: "#fed7aa", border: "#fb923c", ink: "#4a220b" }
	];
	const WISH_UNICODE_EMOJIS = [
		"⭐", "✨", "🌸", "🍀", "💖", "🌙", "🐺", "🐾",
		"🎯", "🔥", "🎉", "🙏", "💎", "🍜", "🎵", "🌈"
	];
	const WISH_LANG_OPTIONS = [
		{ code: "en", label: "English" },
		{ code: "ko", label: "한국어" },
		{ code: "ja", label: "日本語" },
		{ code: "zh-TW", label: "繁體中文" },
		{ code: "zh-CN", label: "简体中文" },
		{ code: "es-419", label: "Español" }
	];

	function tWb(key, vars = null) {
		const fallback = Object.prototype.hasOwnProperty.call(WB_WISH_FALLBACK, key) ? WB_WISH_FALLBACK[key] : key;
		let str = fallback;
		try {
			if (typeof tCustom === "function") str = tCustom(key, fallback);
		} catch (_) {}
		if (vars) {
			for (const [k, v] of Object.entries(vars)) str = str.replace(new RegExp(`\\{${k}\\}`, "g"), String(v));
		}
		return str;
	}

	// Tight interaction radii so players must stand RIGHT NEXT to each object!
	const INTERACTABLES = [
		// Area 1: Onsen (walk in via west or north wooden ladder to soak freely & use emotes!)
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
			x: 771.42, y: 0, z: -64.5, radius: 1.25,
			promptKey: "wbPromptSitChair",
			toastKey: "wbToastSitChair",
			toy: "", tones: [440, 554], emote: "sit",
			snapPos: { x: 771.42, z: -64.5, yaw: Math.PI / 2, seatY: 0.44 }
		},
		{
			id: "onsen_chair_r",
			areaId: "onsen",
			x: 773.08, y: 0, z: -64.5, radius: 1.25,
			promptKey: "wbPromptSitChair",
			toastKey: "wbToastSitChair",
			toy: "", tones: [440, 554], emote: "sit",
			snapPos: { x: 773.08, z: -64.5, yaw: -Math.PI / 2, seatY: 0.44 }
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
			id: "shrine_omikuji",
			areaId: "shrine",
			x: 735.8, y: 0, z: -52.75, radius: 1.95,
			promptKey: "wbPromptShrineOmikuji",
			toastKey: "", toy: "", omikuji: true
		},
		{
			id: "shrine_bench",
			areaId: "shrine",
			x: 736.5, y: 0, z: -59.4, radius: 1.5,
			promptKey: "wbPromptOnsenBench",
			toastKey: "wbToastOnsenBench",
			toy: "", tones: [440, 554], emote: "sit",
			snapPos: { x: 736.5, z: -59.4, yaw: 0, seatY: 0.36 }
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
	let shrineNameplates = [];
	let lastNameplateLang = "";
	let wishBoard3d = null;
	let wishModalAnchor = null; // { x, z, zoneId }
	const activeWishScrollBoards = new Set();
	let wishesLastFetchTs = 0;
	let wishesFetchingBg = false;

	// Monatium (Zone 104, Option M1 — West Portal Entrance) Wishing Board state
	const MONATIUM_ZONE_ID = 104;
	const MONATIUM_WISH_POS = { x: 718.2, z: 246.3 };
	let monatiumWishGroup = null;
	let monatiumWishScene = null;
	let monatiumWishScroll = null;
	let monatiumWishNameplate = null;
	let monatiumWishActive = false;

	const WISH_SCROLL_THEMES = {
		beastfolk: {
			bg: "#24150d",
			glow: "rgba(251, 191, 36, 0.14)",
			border: "rgba(251, 191, 36, 0.45)",
			hdrA: "#4a1d1f", hdrB: "#7c2d12",
			accent: "#fbbf24",
			frameHex: 0x3f2314,
			trimHex: 0xfbbf24,
			orbHex: 0xfde68a
		},
		monatium: {
			bg: "#161b33",
			glow: "rgba(56, 189, 248, 0.16)",
			border: "rgba(56, 189, 248, 0.55)",
			hdrA: "#1e3a5f", hdrB: "#1e40af",
			accent: "#38bdf8",
			frameHex: 0x1e293b,
			trimHex: 0x38bdf8,
			orbHex: 0xbae6fd
		},
		ghost: {
			bg: "#181028",
			glow: "rgba(167, 139, 250, 0.16)",
			border: "rgba(167, 139, 250, 0.55)",
			hdrA: "#2e1065", hdrB: "#4c1d95",
			accent: "#a78bfa",
			frameHex: 0x2a1b3d,
			trimHex: 0xa78bfa,
			orbHex: 0xe9d5ff
		}
	};

	function roundRectPath(ctx, x, y, w, h, r) {
		ctx.beginPath();
		ctx.moveTo(x + r, y);
		ctx.lineTo(x + w - r, y);
		ctx.quadraticCurveTo(x + w, y, x + w, y + r);
		ctx.lineTo(x + w, y + h - r);
		ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
		ctx.lineTo(x + r, y + h);
		ctx.quadraticCurveTo(x, y + h, x, y + h - r);
		ctx.lineTo(x, y + r);
		ctx.quadraticCurveTo(x, y, x + r, y);
		ctx.closePath();
	}

	function wrapCanvasText(ctx, text, maxWidth, maxLines) {
		const raw = String(text || "").replace(/\r\n|\r/g, "\n").trim();
		if (!raw) return [""];
		const lines = [];
		for (const para of raw.split("\n")) {
			const chars = Array.from(para);
			let cur = "";
			for (let i = 0; i < chars.length; i++) {
				const test = cur + chars[i];
				if (ctx.measureText(test).width > maxWidth && cur.length > 0) {
					const lastSpace = cur.lastIndexOf(" ");
					if (lastSpace > Math.floor(cur.length * 0.45)) {
						lines.push(cur.slice(0, lastSpace));
						cur = cur.slice(lastSpace + 1) + chars[i];
					} else {
						lines.push(cur);
						cur = chars[i];
					}
					if (lines.length >= maxLines) {
						lines[maxLines - 1] = lines[maxLines - 1].slice(0, -1) + "…";
						return lines;
					}
				} else {
					cur = test;
				}
			}
			if (cur) lines.push(cur);
			if (lines.length >= maxLines) return lines.slice(0, maxLines);
		}
		return lines.length ? lines : [""];
	}

	function drawWishScrollCanvas(dtSec = 0, target = null) {
		const board = target || wishBoard3d;
		if (!board || !board.ctx) return;
		const { canvas, ctx, tex } = board;
		const theme = WISH_SCROLL_THEMES[board.theme] || WISH_SCROLL_THEMES.beastfolk;
		const W = canvas.width;
		const H = canvas.height;

		// Rich themed background with subtle warm/spectral glow
		ctx.fillStyle = theme.bg;
		ctx.fillRect(0, 0, W, H);
		const bgGlow = ctx.createRadialGradient(W / 2, H * 0.45, 40, W / 2, H * 0.45, W * 0.62);
		bgGlow.addColorStop(0, theme.glow);
		bgGlow.addColorStop(1, "rgba(0, 0, 0, 0)");
		ctx.fillStyle = bgGlow;
		ctx.fillRect(0, 0, W, H);

		// Subtle inner border
		ctx.strokeStyle = theme.border;
		ctx.lineWidth = 3;
		ctx.strokeRect(8, 8, W - 16, H - 16);

		// Scrollable viewport (y = 66..H-14)
		const vpTop = 66;
		const vpBottom = H - 14;
		const vpH = vpBottom - vpTop;

		ctx.save();
		ctx.beginPath();
		ctx.rect(12, vpTop, W - 24, vpH);
		ctx.clip();

		if (!wishItems || wishItems.length === 0) {
			ctx.textAlign = "center";
			ctx.textBaseline = "middle";
			ctx.font = "700 24px Pretendard, system-ui, sans-serif";
			ctx.fillStyle = "#fde68a";
			ctx.fillText(`✨ ${tWb("wbWishEmpty")}`, W / 2, vpTop + vpH / 2, W - 80);
		} else {
			const padX = 28;
			const cardW = W - padX * 2;
			const gap = 14;

			// Measure card heights once per frame
			ctx.font = "600 21px Pretendard, system-ui, sans-serif";
			const layouts = wishItems.map((w) => {
				const lines = wrapCanvasText(ctx, w.message || "", cardW - 44, 3);
				const cardH = 44 + lines.length * 26 + 14;
				return { w, lines, cardH };
			});
			const totalH = layouts.reduce((s, it) => s + it.cardH + gap, 0);

			if (dtSec > 0 && totalH > 0) {
				board.scrollY = (board.scrollY + dtSec * 30) % totalH;
			}
			const offset = totalH > 0 ? board.scrollY : 0;

			// Draw each card scrolling smoothly DOWNWARD (wrapped seamlessly)
			const drawPass = (startY) => {
				let y = startY;
				for (const item of layouts) {
					const { w, lines, cardH } = item;
					if (y + cardH >= vpTop - 8 && y <= vpBottom + 8) {
						const col = getWishColorMeta(w.color);
						// Soft drop shadow
						ctx.fillStyle = "rgba(0,0,0,0.32)";
						roundRectPath(ctx, padX + 3, y + 4, cardW, cardH, 12);
						ctx.fill();

						// Pastel sticky-note card
						ctx.fillStyle = col.bg;
						roundRectPath(ctx, padX, y, cardW, cardH, 12);
						ctx.fill();
						ctx.lineWidth = 2.5;
						ctx.strokeStyle = col.border;
						ctx.stroke();

						// Left accent stripe
						ctx.fillStyle = col.border;
						roundRectPath(ctx, padX, y, 10, cardH, 5);
						ctx.fill();

						// Author + optional Unicode emoji
						ctx.textAlign = "left";
						ctx.textBaseline = "middle";
						ctx.font = "800 18px Pretendard, system-ui, sans-serif";
						ctx.fillStyle = col.ink;
						const authorName = String(w.username || "Player").slice(0, 26);
						ctx.fillText(authorName, padX + 22, y + 24);

						if (w.emoji && !/^:[a-zA-Z0-9_+-]{1,32}:$/.test(String(w.emoji).trim())) {
							ctx.textAlign = "right";
							ctx.font = "22px Pretendard, system-ui, sans-serif";
							ctx.fillText(String(w.emoji).trim(), padX + cardW - 18, y + 24);
						}

						// Wish body lines
						ctx.textAlign = "left";
						ctx.font = "600 21px Pretendard, system-ui, sans-serif";
						ctx.fillStyle = col.ink;
						lines.forEach((ln, idx) => {
							ctx.fillText(ln, padX + 22, y + 52 + idx * 26, cardW - 44);
						});
					}
					y += cardH + gap;
				}
			};

			// Scrolling DOWN: as offset increases, cards move downward (+Y)
			if (totalH > 0) {
				let startY = vpTop + offset - totalH;
				while (startY < vpBottom) {
					drawPass(startY);
					startY += totalH;
				}
			}
		}

		// Soft top & bottom fade masks so cards glide in/out smoothly
		const topFade = ctx.createLinearGradient(0, vpTop, 0, vpTop + 26);
		topFade.addColorStop(0, theme.bg);
		topFade.addColorStop(1, "rgba(0, 0, 0, 0)");
		ctx.fillStyle = topFade;
		ctx.fillRect(0, vpTop, W, 26);

		const botFade = ctx.createLinearGradient(0, vpBottom - 30, 0, vpBottom);
		botFade.addColorStop(0, "rgba(0, 0, 0, 0)");
		botFade.addColorStop(1, theme.bg);
		ctx.fillStyle = botFade;
		ctx.fillRect(0, vpBottom - 30, W, 30);

		ctx.restore();

		// Fixed Header Bar
		const hdrGrad = ctx.createLinearGradient(0, 0, W, 0);
		hdrGrad.addColorStop(0, theme.hdrA);
		hdrGrad.addColorStop(0.5, theme.hdrB);
		hdrGrad.addColorStop(1, theme.hdrA);
		ctx.fillStyle = hdrGrad;
		ctx.fillRect(10, 10, W - 20, 52);
		ctx.fillStyle = theme.accent;
		ctx.fillRect(10, 62, W - 20, 3);

		ctx.textAlign = "center";
		ctx.textBaseline = "middle";
		ctx.shadowColor = "rgba(0,0,0,0.7)";
		ctx.shadowBlur = 5;
		ctx.font = "800 26px Pretendard, system-ui, sans-serif";
		ctx.fillStyle = "#fef3c7";
		ctx.fillText(`🙏 ${tWb("wbWishTitle")} ✨  (${wishItems.length})`, W / 2, 37, W - 48);
		ctx.shadowBlur = 0;

		if (tex) tex.needsUpdate = true;
	}

	function redrawAllWishScrollBoards(resetScroll = false) {
		for (const b of activeWishScrollBoards) {
			if (resetScroll) b.scrollY = 0;
			drawWishScrollCanvas(0, b);
		}
	}

	function buildWishBoardProp(THREE, parent, { x = 0, z = 0, yaw = 0, woodHex = 0x452815 } = {}) {
		const grp = new THREE.Group();
		grp.position.set(x, 0, z);
		grp.rotation.y = yaw;
		parent.add(grp);
		const darkWood = new THREE.MeshStandardMaterial({ color: woodHex, roughness: 0.88 });
		const boardMesh = addMesh(THREE, grp, new THREE.BoxGeometry(2.2, 1.6, 0.16), darkWood, 0, 1.25, 0);
		boardMesh.raycast = NOOP_RAYCAST;
		const emaColors = [0xfef08a, 0xfda4af, 0x7dd3fc, 0x86efac, 0xfdba74];
		for (let i = 0; i < 10; i++) {
			const row = Math.floor(i / 5);
			const col = i % 5;
			const lx = (col - 2) * 0.36;
			const ly = 1.5 - row * 0.45;
			const ema = new THREE.Mesh(
				new THREE.BoxGeometry(0.24, 0.3, 0.04),
				new THREE.MeshBasicMaterial({ color: emaColors[i % emaColors.length] })
			);
			ema.position.set(lx, ly, 0.1);
			ema.raycast = NOOP_RAYCAST;
			grp.add(ema);
		}
		return grp;
	}

	function createWishScrollBoard(THREE, parent, opts = {}) {
		const {
			x = 721.8, y = 3.85, z = -50.2,
			rotY = Math.PI / 2, rotX = 0.08,
			theme = "beastfolk"
		} = opts;
		const tCfg = WISH_SCROLL_THEMES[theme] || WISH_SCROLL_THEMES.beastfolk;
		const group = new THREE.Group();
		group.name = `spkmod_wb_wish_scroll_${theme}`;
		group.position.set(x, y, z);
		group.rotation.order = "YXZ";
		group.rotation.y = rotY;
		group.rotation.x = rotX;
		parent.add(group);

		const frameMat = new THREE.MeshStandardMaterial({ color: tCfg.frameHex, roughness: 0.85 });
		const trimMat = new THREE.MeshStandardMaterial({ color: tCfg.trimHex, metalness: 0.65, roughness: 0.3 });
		const orbMat = new THREE.MeshBasicMaterial({ color: tCfg.orbHex });

		const back = addMesh(THREE, group, new THREE.BoxGeometry(4.78, 2.86, 0.10), frameMat, 0, 0, 0);
		back.raycast = NOOP_RAYCAST;
		const trim = addMesh(THREE, group, new THREE.BoxGeometry(4.62, 2.70, 0.11), trimMat, 0, 0, 0);
		trim.raycast = NOOP_RAYCAST;

		for (const ry of [1.43, -1.43]) {
			const roller = addMesh(THREE, group, new THREE.CylinderGeometry(0.11, 0.11, 5.15, 12), frameMat, 0, ry, 0.04, 0, 0, Math.PI / 2);
			roller.raycast = NOOP_RAYCAST;
			for (const rx of [-2.62, 2.62]) {
				const cap = addMesh(THREE, group, new THREE.CylinderGeometry(0.13, 0.13, 0.14, 12), trimMat, rx, ry, 0.04, 0, 0, Math.PI / 2);
				cap.raycast = NOOP_RAYCAST;
			}
		}

		for (const [ox, oy] of [[-2.38, 1.38], [2.38, 1.38], [-2.38, -1.38], [2.38, -1.38]]) {
			const orb = addMesh(THREE, group, new THREE.SphereGeometry(0.08, 8, 8), orbMat, ox, oy, 0.12);
			orb.raycast = NOOP_RAYCAST;
		}

		const canvas = document.createElement("canvas");
		canvas.width = 768;
		canvas.height = 436;
		const ctx = canvas.getContext("2d");
		const tex = new THREE.CanvasTexture(canvas);
		const plane = new THREE.Mesh(
			new THREE.PlaneGeometry(4.52, 2.58),
			new THREE.MeshBasicMaterial({ map: tex })
		);
		plane.position.set(0, 0, 0.07);
		plane.raycast = NOOP_RAYCAST;
		group.add(plane);

		const handle = {
			group, canvas, ctx, tex, theme, baseY: y, scrollY: 0, lastDrawTs: 0,
			update(ts, tSec, perfThrottled) {
				group.position.y = handle.baseY + Math.sin(tSec * 1.1) * 0.08;
				const drawInterval = perfThrottled ? 90 : 50;
				if (!handle.lastDrawTs || ts - handle.lastDrawTs >= drawInterval) {
					const dtSec = handle.lastDrawTs ? Math.min(0.25, (ts - handle.lastDrawTs) * 0.001) : 0;
					handle.lastDrawTs = ts;
					drawWishScrollCanvas(dtSec, handle);
				}
			},
			redraw(resetScroll = false) {
				if (resetScroll) handle.scrollY = 0;
				drawWishScrollCanvas(0, handle);
			},
			dispose() {
				activeWishScrollBoards.delete(handle);
				try { tex.dispose(); } catch (_) {}
				try { group.removeFromParent(); } catch (_) {}
			}
		};
		activeWishScrollBoards.add(handle);
		drawWishScrollCanvas(0, handle);
		return handle;
	}

	function buildWishScrollPanel(THREE, parent) {
		wishBoard3d = createWishScrollBoard(THREE, parent, {
			x: 721.8, y: 3.85, z: -50.2,
			rotY: Math.PI / 2, rotX: 0.08,
			theme: "beastfolk"
		});
		return wishBoard3d.group;
	}

	async function fetchWishesForBoard3d(force = false) {
		if (wishesFetchingBg) return;
		const now = Date.now();
		if (!force && wishesLastFetchTs && now - wishesLastFetchTs < 60000) return;
		wishesFetchingBg = true;
		wishesLastFetchTs = now;
		try {
			const safeFetch = window.spkmodSafeFetch || window.fetch;
			const res = await safeFetch(`${getWishServerUrl()}/api/wishes`, { cache: "no-cache" }, 6000);
			if (res && res.ok) {
				const data = await res.json();
				if (data && data.success && Array.isArray(data.wishes)) {
					wishItems = data.wishes;
					redrawAllWishScrollBoards(false);
				}
			}
		} catch (_) {
		} finally {
			wishesFetchingBg = false;
		}
	}

	function drawShrineNameplate(entry) {
		const { canvas, icon, labelKey, tex } = entry;
		const ctx = canvas.getContext("2d");
		if (!ctx) return;
		ctx.clearRect(0, 0, canvas.width, canvas.height);
		const text = icon ? `${icon} ${tWb(labelKey)} [F]` : tWb(labelKey);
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

		ctx.fillStyle = "rgba(26, 16, 10, 0.88)";
		ctx.fill();
		ctx.lineWidth = 4;
		ctx.strokeStyle = "#fbbf24";
		ctx.stroke();

		ctx.textAlign = "center";
		ctx.textBaseline = "middle";
		ctx.shadowColor = "rgba(0,0,0,0.85)";
		ctx.shadowBlur = 6;
		ctx.fillStyle = "#fef3c7";
		ctx.fillText(text, canvas.width / 2, canvas.height / 2 + 1, pillW - 36);
		if (tex) tex.needsUpdate = true;
	}

	function createShrineNameplate(THREE, parent, x, y, z, icon, labelKey, phase = 0) {
		const canvas = document.createElement("canvas");
		canvas.width = 512;
		canvas.height = 96;
		const tex = new THREE.CanvasTexture(canvas);
		const entry = { canvas, tex, icon, labelKey, baseY: y, phase, sprite: null };
		drawShrineNameplate(entry);
		const mat = new THREE.SpriteMaterial({
			map: tex,
			transparent: true,
			depthTest: false,
			depthWrite: false
		});
		const sprite = new THREE.Sprite(mat);
		sprite.name = `spkmod_wb_nameplate_${labelKey}`;
		sprite.userData = { spkmodSkipNametagClear: true };
		sprite.scale.set(2.25, 0.42, 1);
		sprite.position.set(x, y, z);
		sprite.renderOrder = 12;
		sprite.raycast = NOOP_RAYCAST;
		parent.add(sprite);
		entry.sprite = sprite;
		shrineNameplates.push(entry);
		return sprite;
	}

	function refreshShrineNameplates() {
		lastNameplateLang = getActiveLang();
		for (const entry of shrineNameplates) {
			drawShrineNameplate(entry);
		}
	}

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

	// Wishing Board modal state
	let wishModalEl = null;
	let wishModalOpen = false;
	let wishItems = [];
	let wishLoading = false;
	let wishError = "";
	let wishSelectedEmoji = "";
	let wishSelectedColor = "yellow";
	let wishDraftDirty = false;
	let wishDraftLoaded = false;
	let wishEmojiPopOpen = false;
	let wishEmojiTab = "std";
	let wishEmojiFilter = "";
	let wishTranslateTarget = "";
	let wishTranslatedMap = {}; // wishId -> { text, lang }
	let wishAllTranslatedLang = "";
	let wishStatusTimer = 0;
	let wishUiRefs = null;
	let wishLastLang = "";
	let wishCooldownUntil = 0;

	function escapeWishHtml(text) {
		if (!text) return "";
		return String(text)
			.replace(/&/g, "&amp;")
			.replace(/</g, "&lt;")
			.replace(/>/g, "&gt;")
			.replace(/"/g, "&quot;")
			.replace(/'/g, "&#39;");
	}

	function getWishColorMeta(colorId) {
		return WISH_COLORS.find(c => c.id === colorId) || WISH_COLORS[0];
	}

	function getWishUserInfo() {
		try {
			if (typeof getMyBbsInfo === "function") {
				const info = getMyBbsInfo();
				if (info && info.username) return info;
			}
		} catch (_) {}
		const gs = getGs();
		let username = "";
		let playerId = "";
		try {
			username = String(gs?.myPlayerName || gs?.playerName || localStorage.getItem("spkmod-last-player-name") || "").trim();
			playerId = String(gs?.myPlayerId || localStorage.getItem("spkmod-last-player-id") || "").trim();
		} catch (_) {}
		const n = username.toLowerCase();
		const isStaff = n === "glas" || n === "sp1cky" || n === "spk41i" || n === "gmdt" || n === "peiyu" || n === "obagi" || playerId === "17086812" || playerId === "17125820";
		return { username, playerId, isStaff };
	}

	function isMyWish(w, me) {
		if (!w || !me) return false;
		if (me.playerId && w.playerId && String(w.playerId) === String(me.playerId)) return true;
		if (!me.playerId && !w.playerId && me.username && w.username && String(w.username).toLowerCase() === String(me.username).toLowerCase()) return true;
		if (me.username && w.username && String(w.username).toLowerCase() === String(me.username).toLowerCase() && (!me.playerId || !w.playerId)) return true;
		return false;
	}

	function getWishServerUrl() {
		return (typeof SPKMOD_SERVER_URL === "string" && SPKMOD_SERVER_URL) ? SPKMOD_SERVER_URL : "https://spk.lena.moe";
	}

	function getDefaultWishTranslateLang() {
		if (typeof lunTranslateTarget === "string" && lunTranslateTarget) return lunTranslateTarget;
		const active = getActiveLang();
		return WISH_LANG_OPTIONS.some(l => l.code === active) ? active : "en";
	}

	function renderWishEmojiHtml(emoji, sizePx = 20) {
		if (!emoji) return "";
		const trimmed = String(emoji).trim();
		if (/^:[a-zA-Z0-9_+-]{1,32}:$/.test(trimmed)) {
			const safe = escapeWishHtml(trimmed);
			if (typeof parseCustomEmojisToHtml === "function") {
				const rendered = parseCustomEmojisToHtml(safe);
				if (rendered !== safe) {
					return `<span style="display:inline-flex;align-items:center;justify-content:center;width:${sizePx + 4}px;height:${sizePx + 4}px;vertical-align:middle;">${rendered}</span>`;
				}
			}
			return `<span style="font-size:11px;font-weight:700;">${safe}</span>`;
		}
		return `<span style="font-size:${sizePx}px;line-height:1;">${escapeWishHtml(trimmed)}</span>`;
	}

	function collectCustomWishEmojis(filterText) {
		const sources = [
			typeof lunCustomEmojis !== "undefined" ? lunCustomEmojis : null,
			typeof lunTrickcalEmojis !== "undefined" ? lunTrickcalEmojis : null,
			typeof lunTrickcal2Emojis !== "undefined" ? lunTrickcal2Emojis : null,
			typeof lunTrickcal3Emojis !== "undefined" ? lunTrickcal3Emojis : null
		];
		const q = String(filterText || "").trim().toLowerCase();
		const out = [];
		const seen = new Set();
		for (const src of sources) {
			if (!src || typeof src !== "object") continue;
			for (const [name, url] of Object.entries(src)) {
				if (typeof url !== "string" || !url || seen.has(name)) continue;
				if (q && !name.toLowerCase().includes(q)) continue;
				seen.add(name);
				out.push({ name, url });
				if (out.length >= 60) return out;
			}
		}
		return out;
	}

	function setWishStatus(msg, isError = false) {
		if (!wishUiRefs?.statusEl) return;
		if (wishStatusTimer) {
			clearTimeout(wishStatusTimer);
			wishStatusTimer = 0;
		}
		wishUiRefs.statusEl.textContent = msg || "";
		wishUiRefs.statusEl.style.color = isError ? "#fca5a5" : "#fde68a";
		wishUiRefs.statusEl.style.display = msg ? "block" : "none";
		if (msg) {
			wishStatusTimer = setTimeout(() => {
				if (wishUiRefs?.statusEl) {
					wishUiRefs.statusEl.textContent = "";
					wishUiRefs.statusEl.style.display = "none";
				}
			}, 3200);
		}
	}

	function updateWishCharCount() {
		if (!wishUiRefs?.textarea || !wishUiRefs?.charCount) return;
		const len = wishUiRefs.textarea.value.length;
		wishUiRefs.charCount.textContent = `${len}/${WISH_MAX_LEN}`;
	}

	function updateWishEmojiButton() {
		if (!wishUiRefs?.emojiBtn || !wishUiRefs?.emojiClearBtn) return;
		if (wishSelectedEmoji) {
			wishUiRefs.emojiBtn.innerHTML = renderWishEmojiHtml(wishSelectedEmoji, 16);
			wishUiRefs.emojiClearBtn.style.display = "inline-flex";
		} else {
			wishUiRefs.emojiBtn.textContent = `😊 ${tWb("wbWishEmojiPick")}`;
			wishUiRefs.emojiClearBtn.style.display = "none";
		}
	}

	function updateWishColorDots() {
		if (!wishUiRefs?.colorDots) return;
		for (const c of WISH_COLORS) {
			const dot = wishUiRefs.colorDots[c.id];
			if (!dot) continue;
			const active = wishSelectedColor === c.id;
			dot.style.outline = active ? "2px solid #fef3c7" : "1px solid rgba(0,0,0,0.35)";
			dot.style.outlineOffset = active ? "1px" : "0px";
			dot.style.transform = active ? "scale(1.16)" : "scale(1)";
		}
	}

	function renderWishEmojiPopover() {
		if (!wishUiRefs?.emojiPop) return;
		if (!wishEmojiPopOpen) {
			wishUiRefs.emojiPop.style.display = "none";
			return;
		}
		wishUiRefs.emojiPop.style.display = "flex";
		const grid = wishUiRefs.emojiGrid;
		const search = wishUiRefs.emojiSearch;
		const tabStd = wishUiRefs.emojiTabStd;
		const tabCustom = wishUiRefs.emojiTabCustom;
		const hasCustom = collectCustomWishEmojis("").length > 0;
		tabCustom.style.display = hasCustom ? "inline-flex" : "none";
		if (!hasCustom && wishEmojiTab === "custom") wishEmojiTab = "std";
		tabStd.style.background = wishEmojiTab === "std" ? "rgba(251,191,36,0.28)" : "rgba(255,255,255,0.08)";
		tabCustom.style.background = wishEmojiTab === "custom" ? "rgba(251,191,36,0.28)" : "rgba(255,255,255,0.08)";
		search.style.display = wishEmojiTab === "custom" ? "block" : "none";
		grid.innerHTML = "";
		if (wishEmojiTab === "std") {
			for (const em of WISH_UNICODE_EMOJIS) {
				const btn = document.createElement("button");
				btn.type = "button";
				btn.textContent = em;
				btn.style.cssText = "width:32px;height:32px;border-radius:7px;border:1px solid rgba(255,255,255,0.12);background:rgba(255,255,255,0.06);font-size:17px;cursor:pointer;display:flex;align-items:center;justify-content:center;padding:0;";
				btn.onclick = (e) => {
					e.stopPropagation();
					wishSelectedEmoji = em;
					wishDraftDirty = true;
					wishEmojiPopOpen = false;
					updateWishEmojiButton();
					renderWishEmojiPopover();
				};
				grid.appendChild(btn);
			}
		} else {
			const list = collectCustomWishEmojis(wishEmojiFilter);
			for (const item of list) {
				const btn = document.createElement("button");
				btn.type = "button";
				btn.title = `:${item.name}:`;
				btn.style.cssText = "width:32px;height:32px;border-radius:7px;border:1px solid rgba(255,255,255,0.12);background:rgba(255,255,255,0.06);cursor:pointer;display:flex;align-items:center;justify-content:center;padding:2px;";
				const img = document.createElement("img");
				img.src = item.url;
				img.alt = `:${item.name}:`;
				img.loading = "lazy";
				img.style.cssText = "width:24px;height:24px;object-fit:contain;pointer-events:none;";
				btn.appendChild(img);
				btn.onclick = (e) => {
					e.stopPropagation();
					wishSelectedEmoji = `:${item.name}:`;
					wishDraftDirty = true;
					wishEmojiPopOpen = false;
					updateWishEmojiButton();
					renderWishEmojiPopover();
				};
				grid.appendChild(btn);
			}
		}
	}

	function formatWishDate(ts) {
		if (!ts) return "";
		try {
			const d = new Date(ts);
			if (isNaN(d.getTime())) return "";
			return d.toLocaleDateString(undefined, { month: "short", day: "numeric" });
		} catch (_) {
			return "";
		}
	}

	function refreshWishComposerHeader() {
		if (!wishUiRefs) return;
		const me = getWishUserInfo();
		const mine = wishItems.find(w => isMyWish(w, me)) || null;
		wishUiRefs.composerTitle.textContent = mine ? tWb("wbWishEditHeader") : tWb("wbWishWriteHeader");
		wishUiRefs.submitBtn.textContent = mine ? tWb("wbWishUpdate") : tWb("wbWishSubmit");
		wishUiRefs.deleteBtn.style.display = mine ? "inline-flex" : "none";
		if (mine && !wishDraftLoaded && !wishDraftDirty) {
			wishUiRefs.textarea.value = mine.message || "";
			wishSelectedEmoji = mine.emoji || "";
			wishSelectedColor = mine.color || "yellow";
			wishDraftLoaded = true;
			updateWishCharCount();
			updateWishEmojiButton();
			updateWishColorDots();
		}
	}

	function refreshWishModalTexts() {
		if (!wishUiRefs) return;
		wishUiRefs.titleEl.textContent = `🙏 ${tWb("wbWishTitle")}`;
		wishUiRefs.fortuneBtn.title = tWb("wbWishFortuneBtn");
		wishUiRefs.refreshBtn.title = tWb("wbWishRefresh");
		wishUiRefs.closeBtn.title = tWb("wbWishClose");
		wishUiRefs.translateLabel.textContent = `🌐 ${tWb("wbWishTranslateTo")}`;
		const allActive = wishAllTranslatedLang && wishAllTranslatedLang === wishTranslateTarget;
		wishUiRefs.translateAllBtn.textContent = allActive ? tWb("wbWishShowOriginal") : tWb("wbWishTranslateAll");
		wishUiRefs.textarea.placeholder = tWb("wbWishPlaceholder");
		wishUiRefs.deleteBtn.title = tWb("wbWishDelete");
		wishUiRefs.emojiClearBtn.title = tWb("wbWishEmojiClear");
		wishUiRefs.emojiSearch.placeholder = tWb("wbWishEmojiSearch");
		wishUiRefs.emojiTabStd.textContent = tWb("wbWishEmojiTabStd");
		wishUiRefs.emojiTabCustom.textContent = tWb("wbWishEmojiTabCustom");
		updateWishEmojiButton();
		refreshWishComposerHeader();
	}

	async function translateSingleWish(w, targetLang) {
		if (!w || !w.id || !w.message) return;
		const existing = wishTranslatedMap[w.id];
		if (existing && existing.lang === targetLang) {
			delete wishTranslatedMap[w.id];
			wishAllTranslatedLang = "";
			refreshWishModalTexts();
			renderWishList();
			return;
		}
		if (typeof translateTextToLang !== "function") return;
		try {
			const res = await translateTextToLang(w.message, targetLang);
			if (res) {
				wishTranslatedMap[w.id] = { text: res, lang: targetLang };
			}
		} catch (_) {}
		renderWishList();
	}

	async function toggleTranslateAllWishes() {
		if (!wishItems.length) return;
		const target = wishTranslateTarget || getDefaultWishTranslateLang();
		wishTranslateTarget = target;
		if (wishAllTranslatedLang === target) {
			wishTranslatedMap = {};
			wishAllTranslatedLang = "";
			refreshWishModalTexts();
			renderWishList();
			return;
		}
		if (typeof translateTextToLang !== "function") return;
		wishUiRefs.translateAllBtn.disabled = true;
		wishUiRefs.translateAllBtn.textContent = tWb("wbWishTranslating");
		try {
			await Promise.all(wishItems.map(async (w) => {
				if (!w || !w.id || !w.message) return;
				const cached = wishTranslatedMap[w.id];
				if (cached && cached.lang === target) return;
				try {
					const translated = await translateTextToLang(w.message, target);
					if (translated) wishTranslatedMap[w.id] = { text: translated, lang: target };
				} catch (_) {}
			}));
			wishAllTranslatedLang = target;
		} finally {
			if (wishUiRefs?.translateAllBtn) {
				wishUiRefs.translateAllBtn.disabled = false;
			}
			refreshWishModalTexts();
			renderWishList();
		}
	}

	function renderWishList() {
		if (!wishUiRefs?.gridEl || !wishUiRefs?.countEl) return;
		wishUiRefs.countEl.textContent = String(wishItems.length);
		const grid = wishUiRefs.gridEl;
		grid.innerHTML = "";
		if (wishLoading && !wishItems.length) {
			const el = document.createElement("div");
			el.style.cssText = "grid-column:1/-1;text-align:center;color:#e7d3bc;padding:24px 8px;font-size:12px;";
			el.textContent = tWb("wbWishLoading");
			grid.appendChild(el);
			return;
		}
		if (wishError && !wishItems.length) {
			const el = document.createElement("div");
			el.style.cssText = "grid-column:1/-1;text-align:center;color:#fca5a5;padding:24px 8px;font-size:12px;";
			el.textContent = wishError;
			grid.appendChild(el);
			return;
		}
		if (!wishItems.length) {
			const el = document.createElement("div");
			el.style.cssText = "grid-column:1/-1;text-align:center;color:#e7d3bc;padding:24px 8px;font-size:12px;";
			el.textContent = tWb("wbWishEmpty");
			grid.appendChild(el);
			return;
		}

		const me = getWishUserInfo();
		for (const w of wishItems) {
			const col = getWishColorMeta(w.color);
			const mine = isMyWish(w, me);
			const tr = wishTranslatedMap[w.id];
			const showTr = Boolean(tr && tr.lang === wishTranslateTarget && tr.text);
			const displayMsg = showTr ? tr.text : (w.message || "");
			const edited = w.updatedAt && w.createdAt && (w.updatedAt > w.createdAt + 1000);

			const card = document.createElement("div");
			card.style.cssText = `background:${col.bg};color:${col.ink};border:${mine ? "2.5px solid #92400e" : "1.5px solid " + col.border};border-radius:6px;padding:8px 10px;box-shadow:0 3px 8px rgba(0,0,0,0.28);display:flex;flex-direction:column;gap:5px;min-height:74px;box-sizing:border-box;`;

			const top = document.createElement("div");
			top.style.cssText = "display:flex;align-items:center;justify-content:space-between;gap:6px;font-size:11px;font-weight:700;";

			const authorWrap = document.createElement("div");
			authorWrap.style.cssText = "display:flex;align-items:center;gap:4px;min-width:0;overflow:hidden;";
			const nameSpan = document.createElement("span");
			nameSpan.style.cssText = "white-space:nowrap;overflow:hidden;text-overflow:ellipsis;";
			nameSpan.textContent = w.username || "Player";
			authorWrap.appendChild(nameSpan);
			if (mine) {
				const youTag = document.createElement("span");
				youTag.textContent = tWb("wbWishYou");
				youTag.style.cssText = "font-size:9px;padding:1px 4px;border-radius:4px;background:rgba(120,53,15,0.2);color:#78350f;flex-shrink:0;";
				authorWrap.appendChild(youTag);
			}
			top.appendChild(authorWrap);

			const actionsWrap = document.createElement("div");
			actionsWrap.style.cssText = "display:flex;align-items:center;gap:3px;flex-shrink:0;";
			if (w.emoji) {
				const emBox = document.createElement("span");
				emBox.style.cssText = "display:inline-flex;align-items:center;margin-right:2px;";
				emBox.innerHTML = renderWishEmojiHtml(w.emoji, 16);
				actionsWrap.appendChild(emBox);
			}
			const trBtn = document.createElement("button");
			trBtn.type = "button";
			trBtn.textContent = showTr ? "↺" : "🌐";
			trBtn.title = showTr ? tWb("wbWishShowOriginal") : `${tWb("wbWishTranslateTo")} ${wishTranslateTarget}`;
			trBtn.style.cssText = "border:1px solid rgba(0,0,0,0.18);background:rgba(255,255,255,0.55);color:#2b1d12;border-radius:4px;padding:0 4px;font-size:10px;line-height:16px;cursor:pointer;";
			trBtn.onclick = async (e) => {
				e.stopPropagation();
				trBtn.disabled = true;
				await translateSingleWish(w, wishTranslateTarget || getDefaultWishTranslateLang());
			};
			actionsWrap.appendChild(trBtn);
			if (me.isStaff && !mine) {
				const staffDel = document.createElement("button");
				staffDel.type = "button";
				staffDel.textContent = "×";
				staffDel.title = tWb("wbWishDelete");
				staffDel.style.cssText = "border:1px solid rgba(153,27,27,0.35);background:rgba(239,68,68,0.2);color:#7f1d1d;border-radius:4px;padding:0 4px;font-size:11px;font-weight:800;line-height:16px;cursor:pointer;";
				staffDel.onclick = (e) => {
					e.stopPropagation();
					deleteWish(w.id);
				};
				actionsWrap.appendChild(staffDel);
			}
			top.appendChild(actionsWrap);
			card.appendChild(top);

			const body = document.createElement("div");
			body.style.cssText = "font-size:12px;line-height:1.38;white-space:pre-wrap;word-break:break-word;flex:1;";
			body.textContent = displayMsg;
			card.appendChild(body);

			const meta = document.createElement("div");
			meta.style.cssText = "display:flex;align-items:center;justify-content:space-between;font-size:9.5px;opacity:0.72;";
			const dateStr = formatWishDate(w.updatedAt || w.createdAt);
			meta.textContent = edited ? `${dateStr} · ${tWb("wbWishEdited")}` : dateStr;
			if (showTr) {
				const langBadge = document.createElement("span");
				langBadge.textContent = `🌐 ${tr.lang}`;
				meta.appendChild(langBadge);
			}
			card.appendChild(meta);

			grid.appendChild(card);
		}
	}

	async function fetchWishes() {
		wishLoading = true;
		wishError = "";
		renderWishList();
		try {
			const safeFetch = window.spkmodSafeFetch || window.fetch;
			const res = await safeFetch(`${getWishServerUrl()}/api/wishes`, { cache: "no-cache" }, 6000);
			if (!res || !res.ok) throw new Error(`HTTP ${res?.status || 0}`);
			const data = await res.json();
			if (data && data.success && Array.isArray(data.wishes)) {
				wishItems = data.wishes;
			} else {
				throw new Error("Invalid response");
			}
		} catch (_) {
			wishError = tWb("wbWishErrorLoad");
		} finally {
			wishLoading = false;
			refreshWishComposerHeader();
			renderWishList();
		}
	}

	async function submitWish() {
		if (!wishUiRefs?.textarea || !wishUiRefs?.submitBtn) return;
		const me = getWishUserInfo();
		if (!me.username || me.username.toLowerCase() === "anonymous") {
			setWishStatus(tWb("wbWishErrorAnon"), true);
			return;
		}
		const msg = wishUiRefs.textarea.value.trim();
		if (!msg) {
			setWishStatus(tWb("wbWishErrorEmpty"), true);
			return;
		}
		if (Date.now() < wishCooldownUntil && !me.isStaff) {
			const sec = Math.ceil((wishCooldownUntil - Date.now()) / 1000);
			setWishStatus(tWb("wbWishCooldown", { sec }), true);
			return;
		}
		wishUiRefs.submitBtn.disabled = true;
		wishUiRefs.submitBtn.textContent = tWb("wbWishSaving");
		try {
			const headers = { "Content-Type": "application/json" };
			let adminSecret = "";
			try {
				adminSecret = (me.isStaff && localStorage.getItem("spkmod-admin-secret")) || "";
			} catch (_) {}
			if (adminSecret) headers["Authorization"] = `Bearer ${adminSecret}`;
			const payload = {
				username: me.username,
				playerId: me.playerId,
				message: msg.slice(0, WISH_MAX_LEN),
				emoji: wishSelectedEmoji || "",
				color: wishSelectedColor || "yellow"
			};
			if (adminSecret) payload.adminSecret = adminSecret;
			const safeFetch = window.spkmodSafeFetch || window.fetch;
			const res = await safeFetch(`${getWishServerUrl()}/api/wishes`, {
				method: "POST",
				headers,
				body: JSON.stringify(payload)
			}, 7000);
			const data = await res.json();
			if (!res.ok || !data?.success) {
				setWishStatus(data?.error || tWb("wbWishErrorSave"), true);
				return;
			}
			const saved = data.wish;
			if (saved && saved.id) {
				delete wishTranslatedMap[saved.id];
				wishAllTranslatedLang = "";
				const idx = wishItems.findIndex(w => w.id === saved.id || isMyWish(w, me));
				if (idx >= 0) wishItems.splice(idx, 1);
				wishItems.unshift(saved);
			}
			wishDraftDirty = false;
			wishDraftLoaded = true;
			wishCooldownUntil = Date.now() + 5000;
			setWishStatus(data.updated ? tWb("wbWishSavedEdit") : tWb("wbWishSavedNew"), false);
			refreshWishComposerHeader();
			renderWishList();
			redrawAllWishScrollBoards(true);
			try { window.spkmodUnlockAchievement?.("shrine_wish"); } catch (_) {}
			try { window.spkmodSocialHub?.broadcastWishEvent?.(!!data.updated, wishSelectedEmoji || ""); } catch (_) {}
			if (!data.updated) {
				const gs = getGs();
				const THREE = getThree();
				if (gs && THREE) {
					clearBuildingBuff(true);
					attachBuildingAura(gs, THREE, "shrine", "");
				}
			}
		} catch (_) {
			setWishStatus(tWb("wbWishErrorSave"), true);
		} finally {
			if (wishUiRefs?.submitBtn) {
				wishUiRefs.submitBtn.disabled = false;
				refreshWishComposerHeader();
			}
		}
	}

	async function deleteWish(targetWishId = "") {
		const me = getWishUserInfo();
		const mine = wishItems.find(w => isMyWish(w, me));
		const idToDelete = targetWishId || mine?.id || "";
		if (!idToDelete) return;
		if (!targetWishId && typeof window.confirm === "function" && !window.confirm(tWb("wbWishDeleteConfirm"))) return;
		try {
			const headers = { "Content-Type": "application/json" };
			let adminSecret = "";
			try {
				adminSecret = (me.isStaff && localStorage.getItem("spkmod-admin-secret")) || "";
			} catch (_) {}
			if (adminSecret) headers["Authorization"] = `Bearer ${adminSecret}`;
			const payload = { username: me.username, playerId: me.playerId, wishId: idToDelete };
			if (adminSecret) payload.adminSecret = adminSecret;
			const safeFetch = window.spkmodSafeFetch || window.fetch;
			const res = await safeFetch(`${getWishServerUrl()}/api/wishes/delete`, {
				method: "POST",
				headers,
				body: JSON.stringify(payload)
			}, 7000);
			const data = await res.json();
			if (!res.ok || !data?.success) {
				setWishStatus(data?.error || tWb("wbWishErrorSave"), true);
				return;
			}
			wishItems = wishItems.filter(w => w.id !== idToDelete);
			delete wishTranslatedMap[idToDelete];
			if (!targetWishId || (mine && mine.id === idToDelete)) {
				wishDraftDirty = false;
				wishDraftLoaded = false;
				wishSelectedEmoji = "";
				wishSelectedColor = "yellow";
				if (wishUiRefs?.textarea) wishUiRefs.textarea.value = "";
				updateWishCharCount();
				updateWishEmojiButton();
				updateWishColorDots();
			}
			setWishStatus(tWb("wbWishDeleted"), false);
			refreshWishComposerHeader();
			renderWishList();
			redrawAllWishScrollBoards(true);
		} catch (_) {
			setWishStatus(tWb("wbWishErrorSave"), true);
		}
	}

	function ensureWishBoardModal() {
		if (wishModalEl && wishModalEl.isConnected) return wishModalEl;
		if (!document.body) return null;

		const modal = document.createElement("div");
		modal.id = "spkmod-wb-wish-modal";
		modal.style.cssText = "position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);z-index:2147483641;width:min(560px,94vw);max-height:82vh;display:none;flex-direction:column;background:#2c1b12;color:#fef3c7;border:2.5px solid #8b5a2b;border-radius:12px;box-shadow:0 16px 40px rgba(0,0,0,0.68);font-family:Pretendard,system-ui,sans-serif;overflow:hidden;box-sizing:border-box;";

		// Header
		const header = document.createElement("div");
		header.style.cssText = "display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;padding:10px 12px;background:#3d2517;border-bottom:1.5px solid #6b4226;";

		const titleGroup = document.createElement("div");
		titleGroup.style.cssText = "display:flex;align-items:center;gap:6px;";
		const titleEl = document.createElement("span");
		titleEl.style.cssText = "font-size:14px;font-weight:800;color:#fde68a;";
		const countEl = document.createElement("span");
		countEl.textContent = "0";
		countEl.style.cssText = "font-size:10.5px;font-weight:700;background:rgba(251,191,36,0.2);color:#fde68a;border:1px solid rgba(251,191,36,0.4);border-radius:999px;padding:1px 7px;";
		titleGroup.append(titleEl, countEl);

		const ctrlGroup = document.createElement("div");
		ctrlGroup.style.cssText = "display:flex;align-items:center;gap:5px;flex-wrap:wrap;";

		const translateLabel = document.createElement("span");
		translateLabel.style.cssText = "font-size:11px;color:#e7d3bc;white-space:nowrap;";
		const translateSelect = document.createElement("select");
		translateSelect.style.cssText = "background:#1e120b;color:#fef3c7;border:1px solid #8b5a2b;border-radius:6px;padding:2px 5px;font-size:11px;cursor:pointer;";
		for (const opt of WISH_LANG_OPTIONS) {
			const o = document.createElement("option");
			o.value = opt.code;
			o.textContent = opt.label;
			translateSelect.appendChild(o);
		}
		translateSelect.onchange = () => {
			wishTranslateTarget = translateSelect.value;
			wishAllTranslatedLang = "";
			refreshWishModalTexts();
			renderWishList();
		};
		const translateAllBtn = document.createElement("button");
		translateAllBtn.type = "button";
		translateAllBtn.style.cssText = "background:rgba(251,191,36,0.2);color:#fde68a;border:1px solid rgba(251,191,36,0.45);border-radius:6px;padding:3px 8px;font-size:11px;font-weight:700;cursor:pointer;white-space:nowrap;";
		translateAllBtn.onclick = (e) => {
			e.stopPropagation();
			toggleTranslateAllWishes();
		};

		const iconBtnCss = "background:rgba(255,255,255,0.08);color:#fef3c7;border:1px solid rgba(255,255,255,0.18);border-radius:6px;width:26px;height:26px;font-size:13px;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;padding:0;";
		const fortuneBtn = document.createElement("button");
		fortuneBtn.type = "button";
		fortuneBtn.textContent = "🎋";
		fortuneBtn.style.cssText = iconBtnCss;
		fortuneBtn.onclick = (e) => {
			e.stopPropagation();
			const rolled = rollDailyWish();
			if (rolled) {
				const gs = getGs();
				const THREE = getThree();
				if (gs && THREE) {
					clearBuildingBuff(true);
					attachBuildingAura(gs, THREE, "shrine", "");
				}
			}
		};
		const refreshBtn = document.createElement("button");
		refreshBtn.type = "button";
		refreshBtn.textContent = "↻";
		refreshBtn.style.cssText = iconBtnCss;
		refreshBtn.onclick = (e) => {
			e.stopPropagation();
			fetchWishes();
		};
		const closeBtn = document.createElement("button");
		closeBtn.type = "button";
		closeBtn.textContent = "×";
		closeBtn.style.cssText = iconBtnCss + "font-size:16px;font-weight:700;";
		closeBtn.onclick = (e) => {
			e.stopPropagation();
			closeWishBoardModal();
		};

		ctrlGroup.append(translateLabel, translateSelect, translateAllBtn, fortuneBtn, refreshBtn, closeBtn);
		header.append(titleGroup, ctrlGroup);

		// Composer
		const composer = document.createElement("div");
		composer.style.cssText = "padding:10px 12px;background:#24160e;border-bottom:1.5px solid #5c3a21;display:flex;flex-direction:column;gap:6px;";

		const composerTop = document.createElement("div");
		composerTop.style.cssText = "display:flex;align-items:center;justify-content:space-between;font-size:11.5px;font-weight:700;color:#fde68a;";
		const composerTitle = document.createElement("span");
		const charCount = document.createElement("span");
		charCount.textContent = `0/${WISH_MAX_LEN}`;
		charCount.style.cssText = "font-size:10.5px;color:#d6b88c;font-weight:600;";
		composerTop.append(composerTitle, charCount);

		const textarea = document.createElement("textarea");
		textarea.rows = 2;
		textarea.maxLength = WISH_MAX_LEN;
		textarea.style.cssText = "width:100%;box-sizing:border-box;resize:none;border-radius:7px;border:1px solid #6b4226;background:#1a0f0a;color:#fef3c7;padding:7px 9px;font-size:12px;line-height:1.35;font-family:inherit;outline:none;";
		textarea.addEventListener("input", () => {
			wishDraftDirty = true;
			updateWishCharCount();
		});
		textarea.addEventListener("keydown", (e) => {
			e.stopPropagation();
		});

		const bar = document.createElement("div");
		bar.style.cssText = "display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;";

		const leftBar = document.createElement("div");
		leftBar.style.cssText = "display:flex;align-items:center;gap:6px;flex-wrap:wrap;";

		const emojiBtn = document.createElement("button");
		emojiBtn.type = "button";
		emojiBtn.style.cssText = "display:inline-flex;align-items:center;gap:4px;background:rgba(255,255,255,0.08);color:#fef3c7;border:1px solid #6b4226;border-radius:6px;padding:3px 8px;font-size:11.5px;cursor:pointer;min-height:26px;";
		emojiBtn.onclick = (e) => {
			e.stopPropagation();
			wishEmojiPopOpen = !wishEmojiPopOpen;
			renderWishEmojiPopover();
		};
		const emojiClearBtn = document.createElement("button");
		emojiClearBtn.type = "button";
		emojiClearBtn.textContent = "×";
		emojiClearBtn.style.cssText = "display:none;align-items:center;justify-content:center;width:20px;height:20px;border-radius:5px;border:1px solid rgba(255,255,255,0.18);background:rgba(255,255,255,0.08);color:#fde68a;font-size:12px;cursor:pointer;padding:0;";
		emojiClearBtn.onclick = (e) => {
			e.stopPropagation();
			wishSelectedEmoji = "";
			wishDraftDirty = true;
			updateWishEmojiButton();
		};

		const colorDots = {};
		const colorWrap = document.createElement("div");
		colorWrap.style.cssText = "display:flex;align-items:center;gap:5px;margin-left:4px;";
		for (const c of WISH_COLORS) {
			const dot = document.createElement("button");
			dot.type = "button";
			dot.style.cssText = `width:18px;height:18px;border-radius:50%;border:none;background:${c.bg};cursor:pointer;padding:0;transition:transform 0.12s;`;
			dot.onclick = (e) => {
				e.stopPropagation();
				wishSelectedColor = c.id;
				wishDraftDirty = true;
				updateWishColorDots();
			};
			colorDots[c.id] = dot;
			colorWrap.appendChild(dot);
		}
		leftBar.append(emojiBtn, emojiClearBtn, colorWrap);

		const rightBar = document.createElement("div");
		rightBar.style.cssText = "display:flex;align-items:center;gap:6px;";
		const deleteBtn = document.createElement("button");
		deleteBtn.type = "button";
		deleteBtn.textContent = "🗑️";
		deleteBtn.style.cssText = "display:none;align-items:center;justify-content:center;background:rgba(239,68,68,0.16);color:#fecaca;border:1px solid rgba(239,68,68,0.45);border-radius:6px;padding:4px 8px;font-size:12px;cursor:pointer;";
		deleteBtn.onclick = (e) => {
			e.stopPropagation();
			deleteWish("");
		};
		const submitBtn = document.createElement("button");
		submitBtn.type = "button";
		submitBtn.style.cssText = "background:#d97706;color:#fffbeb;border:1px solid #fbbf24;border-radius:6px;padding:4px 12px;font-size:11.5px;font-weight:800;cursor:pointer;";
		submitBtn.onclick = (e) => {
			e.stopPropagation();
			submitWish();
		};
		rightBar.append(deleteBtn, submitBtn);
		bar.append(leftBar, rightBar);

		// Inline 1-emoji picker popover
		const emojiPop = document.createElement("div");
		emojiPop.style.cssText = "display:none;flex-direction:column;gap:6px;background:#1a0f0a;border:1px solid #6b4226;border-radius:8px;padding:7px;";
		const emojiTabRow = document.createElement("div");
		emojiTabRow.style.cssText = "display:flex;align-items:center;gap:6px;";
		const emojiTabStd = document.createElement("button");
		emojiTabStd.type = "button";
		emojiTabStd.style.cssText = "border:1px solid rgba(255,255,255,0.16);color:#fef3c7;border-radius:5px;padding:2px 8px;font-size:11px;cursor:pointer;display:inline-flex;";
		emojiTabStd.onclick = (e) => { e.stopPropagation(); wishEmojiTab = "std"; renderWishEmojiPopover(); };
		const emojiTabCustom = document.createElement("button");
		emojiTabCustom.type = "button";
		emojiTabCustom.style.cssText = "border:1px solid rgba(255,255,255,0.16);color:#fef3c7;border-radius:5px;padding:2px 8px;font-size:11px;cursor:pointer;display:inline-flex;";
		emojiTabCustom.onclick = (e) => { e.stopPropagation(); wishEmojiTab = "custom"; renderWishEmojiPopover(); };
		emojiTabRow.append(emojiTabStd, emojiTabCustom);
		const emojiSearch = document.createElement("input");
		emojiSearch.type = "text";
		emojiSearch.style.cssText = "display:none;width:100%;box-sizing:border-box;background:#2c1b12;color:#fef3c7;border:1px solid #6b4226;border-radius:5px;padding:3px 7px;font-size:11px;outline:none;";
		emojiSearch.addEventListener("input", () => {
			wishEmojiFilter = emojiSearch.value;
			renderWishEmojiPopover();
		});
		emojiSearch.addEventListener("keydown", (e) => e.stopPropagation());
		const emojiGrid = document.createElement("div");
		emojiGrid.style.cssText = "display:flex;flex-wrap:wrap;gap:5px;max-height:110px;overflow-y:auto;";
		emojiPop.append(emojiTabRow, emojiSearch, emojiGrid);

		const statusEl = document.createElement("div");
		statusEl.style.cssText = "display:none;font-size:11px;font-weight:700;";

		composer.append(composerTop, textarea, bar, emojiPop, statusEl);

		// Wishes sticky-note grid
		const bodyWrap = document.createElement("div");
		bodyWrap.style.cssText = "padding:10px 12px;overflow-y:auto;flex:1;min-height:120px;background:#362115;";
		const gridEl = document.createElement("div");
		gridEl.style.cssText = "display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:9px;";
		bodyWrap.appendChild(gridEl);

		modal.append(header, composer, bodyWrap);
		modal.addEventListener("mousedown", (e) => e.stopPropagation());
		modal.addEventListener("wheel", (e) => e.stopPropagation(), { passive: true });
		document.body.appendChild(modal);

		wishModalEl = modal;
		wishUiRefs = {
			titleEl, countEl, translateLabel, translateSelect, translateAllBtn,
			fortuneBtn, refreshBtn, closeBtn, composerTitle, charCount,
			textarea, emojiBtn, emojiClearBtn, colorDots, deleteBtn, submitBtn,
			emojiPop, emojiTabStd, emojiTabCustom, emojiSearch, emojiGrid,
			statusEl, gridEl
		};
		return modal;
	}

	function openWishBoardModal(anchor = null) {
		closeOmikujiModal();
		const modal = ensureWishBoardModal();
		if (!modal) return;
		wishModalAnchor = anchor && typeof anchor.x === "number" && typeof anchor.z === "number"
			? { x: anchor.x, z: anchor.z, zoneId: Number(anchor.zoneId) || WEREBEAST_ZONE_ID }
			: { x: WISH_BOARD_POS.x, z: WISH_BOARD_POS.z, zoneId: WEREBEAST_ZONE_ID };
		wishModalOpen = true;
		wishEmojiPopOpen = false;
		wishTranslateTarget = wishTranslateTarget || getDefaultWishTranslateLang();
		wishUiRefs.translateSelect.value = wishTranslateTarget;
		wishLastLang = getActiveLang();
		modal.style.display = "flex";
		updateWishColorDots();
		updateWishCharCount();
		renderWishEmojiPopover();
		refreshWishModalTexts();
		fetchWishes();
	}

	function closeWishBoardModal() {
		wishModalOpen = false;
		wishModalAnchor = null;
		wishEmojiPopOpen = false;
		if (wishUiRefs?.emojiPop) wishUiRefs.emojiPop.style.display = "none";
		if (wishModalEl) wishModalEl.style.display = "none";
	}

	// --- OMIKUJI SHRINE (Daily Draw + 50 Collectible Fortunes + Achievements) ---
	let omikujiModalEl = null;
	let omikujiModalOpen = false;
	let omikujiActiveTab = "draw"; // "draw" | "collection"
	let omikujiFilterTier = "all";
	let omikujiViewId = 0;
	let omikujiIsNewDraw = false;
	let omikujiShaking = false;
	let omikujiUiRefs = null;

	function getOmikujiTierMeta(tierId) {
		return OMIKUJI_TIERS.find(t => t.id === tierId) || OMIKUJI_TIERS[3];
	}

	function getOmikujiFortuneBase(id) {
		return OMIKUJI_FORTUNES_EN.find(f => f.id === id) || OMIKUJI_FORTUNES_EN[0];
	}

	function getOmikujiFortuneText(id) {
		const base = getOmikujiFortuneBase(id);
		const lang = getActiveLang();
		const tr = (typeof spkmodTranslations !== "undefined" && spkmodTranslations) ? spkmodTranslations : {};
		const fromLang = tr[lang]?.wbOmikujiFortunes?.[String(id)];
		const fromEn = tr.en?.wbOmikujiFortunes?.[String(id)];
		const arr = Array.isArray(fromLang) && fromLang.length >= 3
			? fromLang
			: (Array.isArray(fromEn) && fromEn.length >= 3 ? fromEn : null);
		if (arr) return { id: base.id, tier: base.tier, title: arr[0], msg: arr[1], lucky: arr[2] };
		return base;
	}

	function loadOmikujiState() {
		try {
			const raw = localStorage.getItem(OMIKUJI_STORAGE_KEY);
			if (raw) {
				const parsed = JSON.parse(raw);
				const colSet = new Set();
				if (Array.isArray(parsed.collected)) {
					for (const n of parsed.collected) {
						const id = parseInt(n, 10);
						if (Number.isFinite(id) && id >= 1 && id <= 50) colSet.add(id);
					}
				}
				const lastDrawId = parseInt(parsed.lastDrawId, 10);
				return {
					collected: [...colSet].sort((a, b) => a - b),
					lastDrawDate: typeof parsed.lastDrawDate === "string" ? parsed.lastDrawDate : "",
					lastDrawId: (Number.isFinite(lastDrawId) && lastDrawId >= 1 && lastDrawId <= 50) ? lastDrawId : 0,
					totalDraws: Math.max(0, parseInt(parsed.totalDraws, 10) || 0)
				};
			}
		} catch (_) {}
		return { collected: [], lastDrawDate: "", lastDrawId: 0, totalDraws: 0 };
	}

	function saveOmikujiState(st) {
		try {
			localStorage.setItem(OMIKUJI_STORAGE_KEY, JSON.stringify(st));
		} catch (_) {}
		try { window.spkmodScheduleProfileSync?.(); } catch (_) {}
	}

	function checkOmikujiAchievements(st, drawnTier) {
		const unlock = (id) => { try { window.spkmodUnlockAchievement?.(id); } catch (_) {} };
		if (st.collected.length >= 1) unlock("omikuji_first");
		if (st.collected.length >= 10) unlock("omikuji_10");
		if (st.collected.length >= 25) unlock("omikuji_25");
		if (st.collected.length >= 50) unlock("omikuji_50");
		if (drawnTier === "daikichi") unlock("omikuji_daikichi");
		if (drawnTier === "daikyo") unlock("omikuji_daikyo");
	}

	function playOmikujiRattleSound() {
		try {
			const ctx = getAudioCtx();
			if (!ctx) return;
			const base = ctx.currentTime;
			for (let i = 0; i < 6; i++) {
				const osc = ctx.createOscillator();
				const g = ctx.createGain();
				osc.type = "triangle";
				osc.frequency.setValueAtTime(220 + Math.random() * 140, base + i * 0.085);
				g.gain.setValueAtTime(0.001, base + i * 0.085);
				g.gain.exponentialRampToValueAtTime(0.11, base + i * 0.085 + 0.01);
				g.gain.exponentialRampToValueAtTime(0.001, base + i * 0.085 + 0.06);
				osc.connect(g);
				g.connect(ctx.destination);
				osc.start(base + i * 0.085);
				osc.stop(base + i * 0.085 + 0.07);
			}
		} catch (_) {}
	}

	function pickWeightedOmikuji(collectedIds) {
		const colSet = new Set(collectedIds);
		const missing = OMIKUJI_FORTUNES_EN.filter(f => !colSet.has(f.id));
		const pool = (missing.length > 0 && Math.random() < 0.7) ? missing : OMIKUJI_FORTUNES_EN;
		const weights = pool.map(f => getOmikujiTierMeta(f.tier).weight);
		const total = weights.reduce((a, b) => a + b, 0);
		let r = Math.random() * total;
		for (let i = 0; i < pool.length; i++) {
			r -= weights[i];
			if (r <= 0) return pool[i];
		}
		return pool[0];
	}

	function ensureOmikujiStyles() {
		if (document.getElementById("spkmod-wb-omikuji-style")) return;
		const st = document.createElement("style");
		st.id = "spkmod-wb-omikuji-style";
		st.textContent = `@keyframes spkmodOmiShake{0%,100%{transform:rotate(0deg) translateY(0);}15%{transform:rotate(-14deg) translateY(-3px);}35%{transform:rotate(13deg) translateY(2px);}55%{transform:rotate(-11deg) translateY(-2px);}75%{transform:rotate(9deg) translateY(1px);}}`;
		document.head.appendChild(st);
	}

	function renderOmikujiSlipInto(container, id, isNew, showAlreadyNote) {
		container.innerHTML = "";
		const f = getOmikujiFortuneText(id);
		const tier = getOmikujiTierMeta(f.tier);

		const slip = document.createElement("div");
		slip.style.cssText = `background:#fffbeb;color:#2b1d12;border:2.5px solid #b91c1c;outline:1px solid ${tier.color};outline-offset:-6px;border-radius:10px;padding:16px 18px;box-shadow:0 8px 22px rgba(0,0,0,0.35);display:flex;flex-direction:column;align-items:center;gap:8px;text-align:center;position:relative;`;

		const topRow = document.createElement("div");
		topRow.style.cssText = "width:100%;display:flex;align-items:center;justify-content:space-between;font-size:11px;font-weight:800;color:#7c2d12;";
		const numEl = document.createElement("span");
		numEl.textContent = `#${String(f.id).padStart(2, "0")} / 50`;
		topRow.appendChild(numEl);
		if (isNew) {
			const newBadge = document.createElement("span");
			newBadge.textContent = `✨ ${tWb("wbOmiNewBadge")}`;
			newBadge.style.cssText = "background:#dc2626;color:#fef3c7;padding:1px 7px;border-radius:999px;font-size:10px;font-weight:800;";
			topRow.appendChild(newBadge);
		}
		slip.appendChild(topRow);

		const tierWrap = document.createElement("div");
		tierWrap.style.cssText = `display:inline-flex;flex-direction:column;align-items:center;gap:2px;background:${tier.bg};color:${tier.ink};border:2px solid ${tier.color};border-radius:8px;padding:6px 18px;`;
		const kanjiEl = document.createElement("span");
		kanjiEl.textContent = tier.kanji;
		kanjiEl.style.cssText = "font-size:24px;font-weight:900;letter-spacing:3px;line-height:1.1;";
		const tierNameEl = document.createElement("span");
		tierNameEl.textContent = tWb(`wbOmiTier_${tier.id}`);
		tierNameEl.style.cssText = "font-size:11px;font-weight:800;";
		tierWrap.append(kanjiEl, tierNameEl);
		slip.appendChild(tierWrap);

		const titleEl = document.createElement("div");
		titleEl.textContent = f.title;
		titleEl.style.cssText = "font-size:15px;font-weight:800;color:#451a03;margin-top:2px;";
		slip.appendChild(titleEl);

		const msgEl = document.createElement("div");
		msgEl.textContent = f.msg;
		msgEl.style.cssText = "font-size:12.5px;line-height:1.5;color:#3f2c0b;max-width:340px;";
		slip.appendChild(msgEl);

		const luckyEl = document.createElement("div");
		luckyEl.textContent = `🍀 ${tWb("wbOmiLuckyTip")}: ${f.lucky}`;
		luckyEl.style.cssText = "font-size:11.5px;font-weight:700;color:#14532d;background:#dcfce7;border:1px solid #86efac;border-radius:999px;padding:3px 12px;margin-top:2px;";
		slip.appendChild(luckyEl);

		container.appendChild(slip);

		if (showAlreadyNote) {
			const note = document.createElement("div");
			note.textContent = tWb("wbOmiAlreadyDrawn");
			note.style.cssText = "margin-top:8px;font-size:11px;color:#fde68a;text-align:center;opacity:0.9;";
			container.appendChild(note);
		}
	}

	function renderOmikujiContent() {
		if (!omikujiUiRefs) return;
		const st = loadOmikujiState();
		const today = todayStr();
		const drawnToday = st.lastDrawDate === today && st.lastDrawId >= 1 && st.lastDrawId <= 50;

		omikujiUiRefs.titleEl.textContent = `🎋 ${tWb("wbOmiTitle")}`;
		omikujiUiRefs.countEl.textContent = `${st.collected.length}/50`;
		omikujiUiRefs.closeBtn.title = tWb("wbWishClose");
		omikujiUiRefs.tabDrawBtn.textContent = `🎋 ${tWb("wbOmiTabDraw")}`;
		omikujiUiRefs.tabColBtn.textContent = `📜 ${tWb("wbOmiTabCollection")} (${st.collected.length}/50)`;
		omikujiUiRefs.tabDrawBtn.style.background = omikujiActiveTab === "draw" ? "#92400e" : "rgba(255,255,255,0.08)";
		omikujiUiRefs.tabDrawBtn.style.borderColor = omikujiActiveTab === "draw" ? "#fbbf24" : "rgba(255,255,255,0.18)";
		omikujiUiRefs.tabColBtn.style.background = omikujiActiveTab === "collection" ? "#92400e" : "rgba(255,255,255,0.08)";
		omikujiUiRefs.tabColBtn.style.borderColor = omikujiActiveTab === "collection" ? "#fbbf24" : "rgba(255,255,255,0.18)";

		const body = omikujiUiRefs.bodyEl;
		body.innerHTML = "";

		if (omikujiActiveTab === "draw") {
			const wrap = document.createElement("div");
			wrap.style.cssText = "display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:10px 4px;";
			if (omikujiViewId && omikujiViewId !== (drawnToday ? st.lastDrawId : 0)) {
				renderOmikujiSlipInto(wrap, omikujiViewId, false, false);
				const backBtn = document.createElement("button");
				backBtn.type = "button";
				backBtn.textContent = `← ${tWb("wbOmiBackToDraw")}`;
				backBtn.style.cssText = "margin-top:6px;background:rgba(255,255,255,0.1);color:#fef3c7;border:1px solid #8b5a2b;border-radius:7px;padding:5px 14px;font-size:11.5px;font-weight:700;cursor:pointer;";
				backBtn.onclick = (e) => {
					e.stopPropagation();
					omikujiViewId = 0;
					omikujiActiveTab = "collection";
					renderOmikujiContent();
				};
				wrap.appendChild(backBtn);
			} else if (drawnToday && !omikujiShaking) {
				renderOmikujiSlipInto(wrap, st.lastDrawId, omikujiIsNewDraw, true);
			} else {
				const hint = document.createElement("div");
				hint.textContent = tWb("wbOmiShakeHint");
				hint.style.cssText = "font-size:12px;color:#e7d3bc;text-align:center;";
				wrap.appendChild(hint);

				const shaker = document.createElement("div");
				shaker.textContent = "🎋";
				shaker.style.cssText = `width:88px;height:112px;border-radius:14px;background:linear-gradient(135deg,#92400e 0%,#b45309 50%,#78350f 100%);border:2.5px solid #fbbf24;box-shadow:0 10px 24px rgba(0,0,0,0.45);display:flex;align-items:center;justify-content:center;font-size:44px;cursor:pointer;${omikujiShaking ? "animation:spkmodOmiShake 0.55s ease-in-out infinite;" : ""}`;
				shaker.onclick = (e) => { e.stopPropagation(); performDailyOmikujiDraw(); };
				wrap.appendChild(shaker);

				const drawBtn = document.createElement("button");
				drawBtn.type = "button";
				drawBtn.disabled = omikujiShaking;
				drawBtn.textContent = omikujiShaking ? tWb("wbOmiShaking") : `🙏 ${tWb("wbOmiDrawBtn")}`;
				drawBtn.style.cssText = "background:#d97706;color:#fffbeb;border:1.5px solid #fbbf24;border-radius:8px;padding:7px 20px;font-size:13px;font-weight:800;cursor:pointer;box-shadow:0 4px 12px rgba(0,0,0,0.35);";
				drawBtn.onclick = (e) => { e.stopPropagation(); performDailyOmikujiDraw(); };
				wrap.appendChild(drawBtn);
			}
			const statsLine = document.createElement("div");
			statsLine.textContent = tWb("wbOmiTotalDraws", { n: st.totalDraws });
			statsLine.style.cssText = "font-size:10.5px;color:#d6b88c;opacity:0.85;margin-top:4px;";
			wrap.appendChild(statsLine);
			body.appendChild(wrap);
			return;
		}

		// Collection tab (50 numbered drawers)
		const pct = Math.round((st.collected.length / 50) * 100);
		const prog = document.createElement("div");
		prog.style.cssText = "display:flex;flex-direction:column;gap:4px;margin-bottom:8px;";
		const pTop = document.createElement("div");
		pTop.style.cssText = "display:flex;justify-content:space-between;font-size:11px;font-weight:700;color:#fde68a;";
		const pLeft = document.createElement("span");
		pLeft.textContent = `${st.collected.length} / 50`;
		const pRight = document.createElement("span");
		pRight.textContent = `${pct}%`;
		pTop.append(pLeft, pRight);
		const pBar = document.createElement("div");
		pBar.style.cssText = "height:7px;border-radius:999px;background:#1a0f0a;border:1px solid #6b4226;overflow:hidden;";
		const pFill = document.createElement("div");
		pFill.style.cssText = `height:100%;width:${pct}%;background:linear-gradient(90deg,#f59e0b,#fde047);transition:width 0.25s;`;
		pBar.appendChild(pFill);
		prog.append(pTop, pBar);
		body.appendChild(prog);

		const filterRow = document.createElement("div");
		filterRow.style.cssText = "display:flex;flex-wrap:wrap;gap:4px;margin-bottom:8px;";
		const makeFilterBtn = (fid, label, borderCol) => {
			const act = omikujiFilterTier === fid;
			const b = document.createElement("button");
			b.type = "button";
			b.textContent = label;
			b.style.cssText = `font-size:10px;font-weight:700;padding:2px 7px;border-radius:999px;cursor:pointer;color:${act ? "#fffbeb" : "#e7d3bc"};background:${act ? "#92400e" : "rgba(255,255,255,0.06)"};border:1px solid ${act ? borderCol : "rgba(255,255,255,0.16)"};`;
			b.onclick = (e) => {
				e.stopPropagation();
				omikujiFilterTier = fid;
				renderOmikujiContent();
			};
			return b;
		};
		filterRow.appendChild(makeFilterBtn("all", tWb("wbOmiFilterAll"), "#fbbf24"));
		for (const tier of OMIKUJI_TIERS) {
			filterRow.appendChild(makeFilterBtn(tier.id, `${tier.kanji} ${tWb(`wbOmiTier_${tier.id}`)}`, tier.color));
		}
		body.appendChild(filterRow);

		const colSet = new Set(st.collected);
		const grid = document.createElement("div");
		grid.style.cssText = "display:grid;grid-template-columns:repeat(auto-fill,minmax(92px,1fr));gap:6px;";
		for (const base of OMIKUJI_FORTUNES_EN) {
			if (omikujiFilterTier !== "all" && base.tier !== omikujiFilterTier) continue;
			const unlocked = colSet.has(base.id);
			const tier = getOmikujiTierMeta(base.tier);
			const tile = document.createElement("button");
			tile.type = "button";
			tile.style.cssText = unlocked
				? `background:${tier.bg};color:${tier.ink};border:1.5px solid ${tier.color};border-radius:7px;padding:6px 5px;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:2px;box-shadow:0 2px 5px rgba(0,0,0,0.25);min-height:56px;`
				: "background:#22140c;color:#a89078;border:1px solid #4a2e1d;border-radius:7px;padding:6px 5px;cursor:default;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;min-height:56px;opacity:0.72;";
			const nEl = document.createElement("span");
			nEl.textContent = unlocked ? `#${String(base.id).padStart(2, "0")} ${tier.kanji}` : `🔒 #${String(base.id).padStart(2, "0")}`;
			nEl.style.cssText = "font-size:10px;font-weight:800;";
			tile.appendChild(nEl);
			if (unlocked) {
				const f = getOmikujiFortuneText(base.id);
				const tEl = document.createElement("span");
				tEl.textContent = f.title;
				tEl.style.cssText = "font-size:9.5px;font-weight:700;line-height:1.15;text-align:center;word-break:break-word;";
				tile.appendChild(tEl);
				tile.onclick = (e) => {
					e.stopPropagation();
					omikujiViewId = base.id;
					omikujiActiveTab = "draw";
					renderOmikujiContent();
				};
			} else {
				const lEl = document.createElement("span");
				lEl.textContent = tWb("wbOmiLocked");
				lEl.style.cssText = "font-size:9px;opacity:0.7;";
				tile.appendChild(lEl);
			}
			grid.appendChild(tile);
		}
		body.appendChild(grid);
	}

	function performDailyOmikujiDraw() {
		if (omikujiShaking) return;
		const st = loadOmikujiState();
		const today = todayStr();
		if (st.lastDrawDate === today && st.lastDrawId >= 1 && st.lastDrawId <= 50) {
			renderOmikujiContent();
			return;
		}
		ensureOmikujiStyles();
		omikujiShaking = true;
		playOmikujiRattleSound();
		renderOmikujiContent();
		setTimeout(() => {
			const picked = pickWeightedOmikuji(st.collected);
			const isNew = !st.collected.includes(picked.id);
			if (isNew) st.collected.push(picked.id);
			st.collected.sort((a, b) => a - b);
			st.lastDrawDate = today;
			st.lastDrawId = picked.id;
			st.totalDraws = (st.totalDraws || 0) + 1;
			saveOmikujiState(st);
			omikujiShaking = false;
			omikujiIsNewDraw = isNew;
			omikujiViewId = 0;

			if (picked.tier === "daikichi" || picked.tier === "chukichi") {
				playFortuneSound("great");
				const gs = getGs();
				const THREE = getThree();
				if (gs && THREE) {
					clearBuildingBuff(true);
					attachBuildingAura(gs, THREE, "shrine", "");
				}
			} else if (picked.tier === "shokichi" || picked.tier === "kichi") {
				playFortuneSound("good");
			} else if (picked.tier === "hankichi" || picked.tier === "suekichi") {
				playFortuneSound("small");
			} else {
				playFortuneSound("chilly");
			}

			checkOmikujiAchievements(st, picked.tier);
			try { window.spkmodSocialHub?.broadcastOmikujiEvent?.(picked.id, picked.tier, st.collected.length); } catch (_) {}
			renderOmikujiContent();
		}, 600);
	}

	function ensureOmikujiModal() {
		if (omikujiModalEl && omikujiModalEl.isConnected) return omikujiModalEl;
		if (!document.body) return null;
		ensureOmikujiStyles();

		const modal = document.createElement("div");
		modal.id = "spkmod-wb-omikuji-modal";
		modal.style.cssText = "position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);z-index:2147483641;width:min(560px,94vw);max-height:84vh;display:none;flex-direction:column;background:#2c1b12;color:#fef3c7;border:2.5px solid #8b5a2b;border-radius:12px;box-shadow:0 16px 40px rgba(0,0,0,0.68);font-family:Pretendard,system-ui,sans-serif;overflow:hidden;box-sizing:border-box;";

		const header = document.createElement("div");
		header.style.cssText = "display:flex;align-items:center;justify-content:space-between;gap:8px;padding:10px 12px;background:#3d2517;border-bottom:1.5px solid #6b4226;";
		const titleGroup = document.createElement("div");
		titleGroup.style.cssText = "display:flex;align-items:center;gap:6px;";
		const titleEl = document.createElement("span");
		titleEl.style.cssText = "font-size:14px;font-weight:800;color:#fde68a;";
		const countEl = document.createElement("span");
		countEl.style.cssText = "font-size:10.5px;font-weight:700;background:rgba(251,191,36,0.2);color:#fde68a;border:1px solid rgba(251,191,36,0.4);border-radius:999px;padding:1px 7px;";
		titleGroup.append(titleEl, countEl);
		const closeBtn = document.createElement("button");
		closeBtn.type = "button";
		closeBtn.textContent = "×";
		closeBtn.style.cssText = "background:rgba(255,255,255,0.08);color:#fef3c7;border:1px solid rgba(255,255,255,0.18);border-radius:6px;width:26px;height:26px;font-size:16px;font-weight:700;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;padding:0;";
		closeBtn.onclick = (e) => { e.stopPropagation(); closeOmikujiModal(); };
		header.append(titleGroup, closeBtn);

		const tabs = document.createElement("div");
		tabs.style.cssText = "display:flex;gap:6px;padding:8px 12px;background:#24160e;border-bottom:1.5px solid #5c3a21;";
		const tabDrawBtn = document.createElement("button");
		tabDrawBtn.type = "button";
		tabDrawBtn.style.cssText = "flex:1;color:#fef3c7;border:1px solid rgba(255,255,255,0.18);border-radius:7px;padding:5px 10px;font-size:12px;font-weight:700;cursor:pointer;";
		tabDrawBtn.onclick = (e) => { e.stopPropagation(); omikujiActiveTab = "draw"; omikujiViewId = 0; renderOmikujiContent(); };
		const tabColBtn = document.createElement("button");
		tabColBtn.type = "button";
		tabColBtn.style.cssText = "flex:1;color:#fef3c7;border:1px solid rgba(255,255,255,0.18);border-radius:7px;padding:5px 10px;font-size:12px;font-weight:700;cursor:pointer;";
		tabColBtn.onclick = (e) => { e.stopPropagation(); omikujiActiveTab = "collection"; omikujiViewId = 0; renderOmikujiContent(); };
		tabs.append(tabDrawBtn, tabColBtn);

		const bodyEl = document.createElement("div");
		bodyEl.style.cssText = "padding:12px;overflow-y:auto;flex:1;min-height:180px;background:#362115;";

		modal.append(header, tabs, bodyEl);
		modal.addEventListener("mousedown", (e) => e.stopPropagation());
		modal.addEventListener("wheel", (e) => e.stopPropagation(), { passive: true });
		document.body.appendChild(modal);

		omikujiModalEl = modal;
		omikujiUiRefs = { titleEl, countEl, closeBtn, tabDrawBtn, tabColBtn, bodyEl };
		return modal;
	}

	function openOmikujiModal() {
		closeWishBoardModal();
		const modal = ensureOmikujiModal();
		if (!modal) return;
		omikujiModalOpen = true;
		omikujiActiveTab = "draw";
		omikujiViewId = 0;
		omikujiIsNewDraw = false;
		modal.style.display = "flex";
		renderOmikujiContent();
	}

	function closeOmikujiModal() {
		omikujiModalOpen = false;
		omikujiShaking = false;
		if (omikujiModalEl) omikujiModalEl.style.display = "none";
	}

	window.addEventListener("spkmod-cloud-profile-hydrated", () => {
		const st = loadOmikujiState();
		checkOmikujiAchievements(st, "");
		if (omikujiModalOpen) renderOmikujiContent();
	});

	if (typeof spkmodI18nRenderers !== "undefined" && Array.isArray(spkmodI18nRenderers)) {
		spkmodI18nRenderers.push(() => {
			lastLangSeen = "";
			lastCamUiSig = "";
			refreshShrineNameplates();
			if (monatiumWishNameplate) drawShrineNameplate(monatiumWishNameplate);
			redrawAllWishScrollBoards(false);
			if (activeInteractable && promptEl && promptEl.style.display !== "none") {
				promptEl.textContent = tWb(activeInteractable.promptKey);
			}
			if (wishModalOpen) {
				refreshWishModalTexts();
				renderWishList();
			}
			if (omikujiModalOpen) {
				renderOmikujiContent();
			}
		});
	}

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
			|| isPointInArea(x, z, "shrine", 0.3);
	}

	function getPlayerAreaId(x, z, margin = 0.6) {
		for (const areaId of ["onsen", "tavern", "market", "shrine", "plaza"]) {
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
				&& activeSeat.x >= w.minX - playerRadius - 0.05 && activeSeat.x <= w.maxX + playerRadius + 0.05
				&& activeSeat.z >= w.minZ - playerRadius - 0.05 && activeSeat.z <= w.maxZ + playerRadius + 0.05) {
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
		const sitEmoteActive = window.spkmodGetActiveSyncedEmote?.() === "sit";
		if (activeSeat) {
			if (!seatedVisualBaseY.has(visual)) seatedVisualBaseY.set(visual, visual.position.y);
			if (!sitEmoteActive) {
				const baseY = seatedVisualBaseY.get(visual);
				const targetY = baseY + activeSeat.seatY;
				visual.position.y += (targetY - visual.position.y) * 0.3;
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

	function getLocalVisual(gs) {
		const c = gs?.playerContainer;
		if (!c || !c.children) return null;
		return c.children.find(ch => ch && ch.visible !== false && !ch.userData?.__spkmodFx) || null;
	}

	function updateOnsenSoakVisual(gs, soaking) {
		const visual = getLocalVisual(gs);
		if (!visual) return;
		const emoteActive = !!(typeof window.spkmodGetActiveSyncedEmote === "function" && window.spkmodGetActiveSyncedEmote());
		if (soaking) {
			if (!soakedVisualBaseY.has(visual)) soakedVisualBaseY.set(visual, visual.position.y);
			const baseY = soakedVisualBaseY.get(visual);
			if (!emoteActive) {
				const targetY = baseY - ONSEN_SOAK_DROP_Y;
				visual.position.y += (targetY - visual.position.y) * 0.22;
			}
			if (!isSoakingInOnsen) {
				isSoakingInOnsen = true;
				try { window.spkmodPlayUiTone?.([392, 494, 587], 0.1, 0.06); } catch (_) {}
				if (!activeBuildingBuff || activeBuildingBuff.areaId !== "onsen") {
					const keepToy = activeBuildingBuff?.heldToy || "";
					clearBuildingBuff(true, !!keepToy);
					attachBuildingAura(gs, getThree(), "onsen", keepToy);
					showToast(tWb("wbToastOnsenPool"));
				}
			}
		} else if (soakedVisualBaseY.has(visual)) {
			if (!emoteActive) {
				const baseY = soakedVisualBaseY.get(visual);
				visual.position.y += (baseY - visual.position.y) * 0.3;
				if (Math.abs(visual.position.y - baseY) < 0.01) {
					visual.position.y = baseY;
					soakedVisualBaseY.delete(visual);
				}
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
		const kstOffsetMs = 9 * 60 * 60 * 1000;
		const d = new Date(Date.now() + kstOffsetMs);
		const m = String(d.getUTCMonth() + 1).padStart(2, "0");
		const day = String(d.getUTCDate()).padStart(2, "0");
		return `${d.getUTCFullYear()}-${m}-${day}`;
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
		el.style.cssText = "position:fixed;bottom:192px;left:50%;transform:translateX(-50%);z-index:2147483640;background:rgba(15,23,42,0.92);color:#fef3c7;border:1px solid #fbbf24;border-radius:10px;padding:7px 14px;font-size:12px;font-weight:700;box-shadow:0 6px 20px rgba(0,0,0,0.45);pointer-events:none;white-space:nowrap;";
		document.body.appendChild(el);
		setTimeout(() => el.remove(), 2900);
	}

	function ensurePromptEl() {
		if (promptEl && promptEl.isConnected) return promptEl;
		if (!document.body) return null;
		promptEl = document.createElement("button");
		promptEl.id = "spkmod-wb-prompt";
		promptEl.type = "button";
		promptEl.style.cssText = "position:fixed;bottom:152px;left:50%;transform:translateX(-50%);z-index:2147483635;display:none;align-items:center;gap:6px;background:rgba(15,23,42,0.92);color:#fde68a;border:1.5px solid #fbbf24;border-radius:999px;padding:6px 14px;font-size:12px;font-weight:800;box-shadow:0 6px 18px rgba(0,0,0,0.5);cursor:pointer;white-space:nowrap;";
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
		t342Art.userData.spkmodEasterEggId = "wb_01";
		t342Art.userData.spkmodEasterEggZone = WEREBEAST_ZONE_ID;
		window.spkmodEasterEggs?.registerMesh?.("wb_01", t342Art, WEREBEAST_ZONE_ID);

		// Hidden :t_339: easter egg tucked behind the bamboo water spout
		const t339Art = createEmoteArtworkPlane(THREE, "t_339", "https://i.imgur.com/xcNcPMy.jpeg", 0.42, 0.42);
		t339Art.position.set(774.68, 0.58, -56.2);
		t339Art.rotation.y = -Math.PI / 2;
		g.add(t339Art);
		t339Art.userData.spkmodEasterEggId = "wb_02";
		t339Art.userData.spkmodEasterEggZone = WEREBEAST_ZONE_ID;
		window.spkmodEasterEggs?.registerMesh?.("wb_02", t339Art, WEREBEAST_ZONE_ID);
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

		// Raised wooden chef step-platform (sunoko duckboard) behind the grill so chefs peek clearly over the bar
		const chefFrameMat = new THREE.MeshStandardMaterial({ color: 0x543118, roughness: 0.9 });
		const chefSlatMat = new THREE.MeshStandardMaterial({ color: 0x9a6432, roughness: 0.78 });
		const chefTrimMat = new THREE.MeshStandardMaterial({ color: 0xc28546, roughness: 0.72 });
		addMesh(THREE, g, new THREE.BoxGeometry(0.96, 0.34, 2.50), chefFrameMat, 772.56, 0.31, -43.5);
		for (let i = 0; i < 9; i++) {
			const sz = -44.60 + i * 0.275;
			addMesh(THREE, g, new THREE.BoxGeometry(0.94, 0.03, 0.22), chefSlatMat, 772.56, 0.495, sz);
		}
		// Side fascia trim strips along west & east edges
		addMesh(THREE, g, new THREE.BoxGeometry(0.04, 0.05, 2.52), chefTrimMat, 772.07, 0.485, -43.5);
		addMesh(THREE, g, new THREE.BoxGeometry(0.04, 0.05, 2.52), chefTrimMat, 773.05, 0.485, -43.5);
		// North & South half-height entry steps
		addMesh(THREE, g, new THREE.BoxGeometry(0.92, 0.18, 0.40), chefFrameMat, 772.56, 0.23, -44.95);
		addMesh(THREE, g, new THREE.BoxGeometry(0.94, 0.025, 0.42), chefSlatMat, 772.56, 0.325, -44.95);
		addMesh(THREE, g, new THREE.BoxGeometry(0.92, 0.18, 0.40), chefFrameMat, 772.56, 0.23, -42.05);
		addMesh(THREE, g, new THREE.BoxGeometry(0.94, 0.025, 0.42), chefSlatMat, 772.56, 0.325, -42.05);

		// Small hidden :t_95: easter egg on the east side of the bar counter behind/under the grill
		const t95Art = createEmoteArtworkPlane(THREE, "t_95", "https://i.imgur.com/WHCFShC.jpeg", 0.34, 0.34);
		t95Art.position.set(771.24, 0.44, -43.5);
		t95Art.rotation.y = Math.PI / 2;
		g.add(t95Art);
		t95Art.userData.spkmodEasterEggId = "wb_03";
		t95Art.userData.spkmodEasterEggZone = WEREBEAST_ZONE_ID;
		window.spkmodEasterEggs?.registerMesh?.("wb_03", t95Art, WEREBEAST_ZONE_ID);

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
		t325Art.userData.spkmodEasterEggId = "wb_04";
		t325Art.userData.spkmodEasterEggZone = WEREBEAST_ZONE_ID;
		window.spkmodEasterEggs?.registerMesh?.("wb_04", t325Art, WEREBEAST_ZONE_ID);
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
			addTribalLamp(THREE, g, cx, cz, 4.7, 0xfef08a);
		}
		addStringLights(THREE, g, 725.5, 4.75, -47.5, 737.5, 4.75, -39.5, 11, 0xfef08a);
		addStringLights(THREE, g, 725.5, 4.75, -39.5, 737.5, 4.75, -47.5, 11, 0xfef08a);
		addStringLights(THREE, g, 725.5, 4.75, -47.5, 737.5, 4.75, -47.5, 10, 0xfdba74);
		addStringLights(THREE, g, 725.5, 4.75, -39.5, 737.5, 4.75, -39.5, 10, 0xfef08a);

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
		t282Art.userData.spkmodEasterEggId = "wb_05";
		t282Art.userData.spkmodEasterEggZone = WEREBEAST_ZONE_ID;
		window.spkmodEasterEggs?.registerMesh?.("wb_05", t282Art, WEREBEAST_ZONE_ID);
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
		shrineBellHolder.position.set(729.5, 3.70, -56.5);
		g.add(shrineBellHolder);

		// Frameless oversized golden shrine bell suspended by an iron chain from the belfry roof
		const ironMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.72, roughness: 0.42 });
		const bellGoldMat = new THREE.MeshStandardMaterial({ color: 0xeab308, metalness: 0.65, roughness: 0.28, side: THREE.DoubleSide });
		const bellTrimMat = new THREE.MeshStandardMaterial({ color: 0xb45309, metalness: 0.6, roughness: 0.35 });
		const bellRedMat = new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.5 });

		// Ceiling mount plate + 8 alternating interlocking chain links
		const mount = addMesh(THREE, shrineBellHolder, new THREE.CylinderGeometry(0.18, 0.22, 0.08, 12), ironMat, 0, -0.02, 0);
		mount.raycast = NOOP_RAYCAST;
		for (let i = 0; i < 8; i++) {
			const link = addMesh(
				THREE,
				shrineBellHolder,
				new THREE.TorusGeometry(0.085, 0.024, 6, 12),
				ironMat,
				0,
				-0.10 - i * 0.145,
				0,
				0,
				i % 2 === 0 ? 0 : Math.PI / 2,
				0
			);
			link.raycast = NOOP_RAYCAST;
		}
		// Top golden hanging loop
		const bellLoop = addMesh(THREE, shrineBellHolder, new THREE.TorusGeometry(0.15, 0.045, 8, 16), bellTrimMat, 0, -1.26, 0);
		bellLoop.raycast = NOOP_RAYCAST;

		// Large flared golden bell profile (LatheGeometry from crown at y=-1.30 down to mouth at y=-2.74)
		const bellPts = [
			new THREE.Vector2(0.0, -1.30),
			new THREE.Vector2(0.24, -1.32),
			new THREE.Vector2(0.42, -1.42),
			new THREE.Vector2(0.50, -1.62),
			new THREE.Vector2(0.56, -2.02),
			new THREE.Vector2(0.68, -2.38),
			new THREE.Vector2(0.86, -2.62),
			new THREE.Vector2(0.92, -2.74)
		];
		const bellGeo = new THREE.LatheGeometry(bellPts, 18);
		const bellBody = new THREE.Mesh(bellGeo, bellGoldMat);
		bellBody.raycast = NOOP_RAYCAST;
		shrineBellHolder.add(bellBody);

		// Decorative relief bands (shoulder, waist, crimson rim)
		const bandTop = addMesh(THREE, shrineBellHolder, new THREE.TorusGeometry(0.51, 0.032, 8, 22), bellTrimMat, 0, -1.62, 0, Math.PI / 2, 0, 0);
		bandTop.raycast = NOOP_RAYCAST;
		const bandMid = addMesh(THREE, shrineBellHolder, new THREE.TorusGeometry(0.61, 0.028, 8, 22), bellRedMat, 0, -2.18, 0, Math.PI / 2, 0, 0);
		bandMid.raycast = NOOP_RAYCAST;
		const bandRim = addMesh(THREE, shrineBellHolder, new THREE.TorusGeometry(0.90, 0.042, 8, 24), bellTrimMat, 0, -2.72, 0, Math.PI / 2, 0, 0);
		bandRim.raycast = NOOP_RAYCAST;

		// Golden clapper hanging inside & peeking out beneath the mouth
		const clapperRod = addMesh(THREE, shrineBellHolder, new THREE.CylinderGeometry(0.03, 0.03, 0.52, 8), bellTrimMat, 0, -2.52, 0);
		clapperRod.raycast = NOOP_RAYCAST;
		const clapperBall = addMesh(THREE, shrineBellHolder, new THREE.SphereGeometry(0.14, 10, 10), bellTrimMat, 0, -2.82, 0);
		clapperBall.raycast = NOOP_RAYCAST;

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
		addMesh(THREE, g, new THREE.CylinderGeometry(0.22, 0.26, 4.1, 10), toriiMat, 740.0, 2.09, -58.3);
		addMesh(THREE, g, new THREE.CylinderGeometry(0.22, 0.26, 4.1, 10), toriiMat, 740.0, 2.09, -54.7);
		addMesh(THREE, g, new THREE.BoxGeometry(0.32, 0.26, 4.9), toriiMat, 740.0, 3.7, -56.5);
		addMesh(THREE, g, new THREE.BoxGeometry(0.46, 0.26, 5.5), darkWood, 740.0, 4.15, -56.5);
		addMesh(THREE, g, new THREE.BoxGeometry(0.38, 0.12, 5.2), snowMat, 740.0, 4.32, -56.5);
		addMesh(THREE, g, new THREE.BoxGeometry(0.14, 0.56, 0.44), goldMat, 740.0, 3.85, -56.5);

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
		spk153Art.userData.spkmodEasterEggId = "wb_06";
		spk153Art.userData.spkmodEasterEggZone = WEREBEAST_ZONE_ID;
		window.spkmodEasterEggs?.registerMesh?.("wb_06", spk153Art, WEREBEAST_ZONE_ID);

		// Hidden :t_329: easter egg on the back (north) side of the wishing board
		const t329Art = createEmoteArtworkPlane(THREE, "t_329", "https://i.imgur.com/wW4QSsx.jpeg", 0.42, 0.42);
		t329Art.position.set(726.31, 0.92, -52.86);
		t329Art.rotation.y = 0.35 + Math.PI;
		g.add(t329Art);
		t329Art.userData.spkmodEasterEggId = "wb_07";
		t329Art.userData.spkmodEasterEggZone = WEREBEAST_ZONE_ID;
		window.spkmodEasterEggs?.registerMesh?.("wb_07", t329Art, WEREBEAST_ZONE_ID);

		// Double-sided Omikuji Stand (back-to-back wooden fortune drawer cabinets, cleared below string lights) at X:735.8, Z:-52.75
		const hinokiMat = new THREE.MeshStandardMaterial({ color: 0xebd3a7, roughness: 0.78 });
		const drawerLineMat = new THREE.MeshStandardMaterial({ color: 0xc9a875, roughness: 0.85 });
		const shakerMat = new THREE.MeshStandardMaterial({ color: 0x8b4a1f, roughness: 0.55 });
		const paperMat = new THREE.MeshBasicMaterial({ color: 0xfffbeb });
		const redPaperMat = new THREE.MeshBasicMaterial({ color: 0xb91c1c });
		const ox = 735.8, oz = -52.75;
		// Base counter & top ledge (height lowered so roof sits cleanly beneath sagging string lights)
		addMesh(THREE, g, new THREE.BoxGeometry(1.55, 0.70, 1.06), darkWood, ox, 0.43, oz);
		addMesh(THREE, g, new THREE.BoxGeometry(1.62, 0.07, 1.14), midWood, ox, 0.81, oz);
		// Four corner posts + low pitched awning roof + snow cap
		for (const [px, pz] of [[-0.70, -0.42], [0.70, -0.42], [-0.70, 0.42], [0.70, 0.42]]) {
			addMesh(THREE, g, new THREE.BoxGeometry(0.08, 0.78, 0.08), darkWood, ox + px, 1.22, oz + pz);
		}
		addMesh(THREE, g, new THREE.BoxGeometry(1.76, 0.10, 1.22), midWood, ox, 1.60, oz);
		addMesh(THREE, g, new THREE.BoxGeometry(1.68, 0.05, 1.14), snowMat, ox, 1.665, oz);
		// Centered hinoki fortune drawer cabinet (5x3 drawers + knobs on BOTH -Z and +Z faces)
		addMesh(THREE, g, new THREE.BoxGeometry(1.38, 0.62, 0.34), hinokiMat, ox, 1.16, oz);
		for (const side of [-1, 1]) {
			for (let r = 0; r < 3; r++) {
				for (let c = 0; c < 5; c++) {
					const dx = ox + (c - 2) * 0.26;
					const dy = 1.35 - r * 0.19;
					addMesh(THREE, g, new THREE.BoxGeometry(0.22, 0.155, 0.025), drawerLineMat, dx, dy, oz + side * 0.175);
					addMesh(THREE, g, new THREE.CylinderGeometry(0.02, 0.02, 0.045, 8), hinokiMat, dx, dy, oz + side * 0.20, Math.PI / 2, 0, 0);
				}
			}
			// Hexagonal wooden Omikuji shaker box with white label & bamboo stick on each ledge
			const shakerBox = new THREE.Group();
			shakerBox.position.set(ox + side * 0.28, 1.005, oz + side * 0.38);
			shakerBox.rotation.y = side === 1 ? Math.PI : 0;
			shakerBox.rotation.z = -0.14;
			shakerBox.rotation.x = -0.08;
			g.add(shakerBox);
			addMesh(THREE, shakerBox, new THREE.CylinderGeometry(0.10, 0.10, 0.31, 6), shakerMat, 0, 0, 0);
			addMesh(THREE, shakerBox, new THREE.BoxGeometry(0.048, 0.20, 0.015), paperMat, 0, 0.015, -0.092);
			addMesh(THREE, shakerBox, new THREE.CylinderGeometry(0.011, 0.011, 0.14, 6), hinokiMat, 0.02, 0.18, 0, 0, 0, -0.1);
			// Folded fortune paper slip resting beside each shaker
			addMesh(THREE, g, new THREE.BoxGeometry(0.17, 0.014, 0.23), paperMat, ox - side * 0.18, 0.855, oz + side * 0.38, 0, side * 0.22, 0);
			addMesh(THREE, g, new THREE.BoxGeometry(0.15, 0.017, 0.036), redPaperMat, ox - side * 0.18, 0.857, oz + side * 0.38, 0, side * 0.22, 0);
		}

		// Floating live-mutating nameplates above Wishing Board & Omikuji Stand
		createShrineNameplate(THREE, g, 726.35, 2.38, -52.75, "🙏", "wbWishTitle", 0);
		createShrineNameplate(THREE, g, 735.8, 2.08, -52.75, "🎋", "wbOmiTitle", 1.7);
		lastNameplateLang = getActiveLang();

		// Floating 3D scrolling wish scroll panel above the shrine
		buildWishScrollPanel(THREE, g);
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

		// Wishing Board: open interactive modal (Daily Fortune stays inside header button)
		if (def.dailyWish) {
			openWishBoardModal();
			return;
		}
		// Omikuji Stand: open daily fortune & 50-fortune collection modal
		if (def.omikuji) {
			openOmikujiModal();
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
		if (def.toy) {
			try { window.spkmodSetHeldToy?.(def.toy); } catch (_) {}
		}
		if (def.emote) {
			if (def.emote === "sit" && window.spkmodGetActiveSyncedEmote?.() === "sit") {
				try { window.spkmodStopSyncedEmote?.(); } catch (_) {}
			}
			try { window.spkmodPlaySyncedEmote?.(def.emote); } catch (_) {}
		}
		if (def.tones) {
			try { window.spkmodPlayUiTone?.(def.tones, 0.1, 0.06); } catch (_) {}
		}
		if (def.bellGong) {
			triggerShrineBellRingFx(THREE, def.x, def.z);
			try { window.spkmodSocialHub?.broadcastVillageFx?.("shrine_bell", { x: def.x, z: def.z }); } catch (_) {}
		}

		attachBuildingAura(gs, THREE, def.areaId, def.toy || "");
		if (def.toastKey) showToast(tWb(def.toastKey));
	}

	function triggerShrineBellRingFx(THREE, x = 729.5, z = -56.5) {
		playBellGongSound();
		shrineBellSwingAge = 0;
		if (villageGroup && THREE) {
			for (const ry of [1.1, 1.65]) {
				const ring = new THREE.Mesh(
					new THREE.TorusGeometry(0.5, 0.08, 8, 28),
					new THREE.MeshBasicMaterial({ color: 0xfde047, transparent: true, opacity: 0.9 })
				);
				ring.rotation.x = Math.PI / 2;
				ring.position.set(x, ry, z);
				villageGroup.add(ring);
				bellRingBursts.push({ mesh: ring, age: 0 });
			}
		}
	}

	window.addEventListener("spkmod-social-event", (e) => {
		const d = e?.detail;
		if (!d || d.social?.kind !== "villagefx" || d.social?.value !== "shrine_bell") return;
		const gs = getGs();
		const myName = String(gs?.myPlayerName || "").trim().toLowerCase();
		const sender = String(d.username || "").trim().toLowerCase();
		if (myName && sender && sender === myName) return;
		if (!isInWerebeastVillage() || !ensureBuilt()) return;
		const THREE = getThree();
		if (!THREE) return;
		triggerShrineBellRingFx(THREE, Number(d.social.x) || 729.5, Number(d.social.z) || -56.5);
	});

	function disposeVillage() {
		window.spkmodEasterEggs?.unregisterZone?.(WEREBEAST_ZONE_ID);
		if (!wishModalAnchor || wishModalAnchor.zoneId === WEREBEAST_ZONE_ID) closeWishBoardModal();
		closeOmikujiModal();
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
		shrineNameplates = [];
		lastNameplateLang = "";
		if (wishBoard3d) {
			try { wishBoard3d.dispose(); } catch (_) {}
			wishBoard3d = null;
		}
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
		buildPlazaArea(THREE, villageGroup);

		// Floating live-mutating nameplates for the remaining main interactables across Beastfolk Village
		createShrineNameplate(THREE, villageGroup, 772.25, 1.65, -64.5, "", "wbPromptOnsenTea", 0.4);
		createShrineNameplate(THREE, villageGroup, 769.95, 1.95, -41.5, "", "wbPromptTavernCounter", 0.9);
		createShrineNameplate(THREE, villageGroup, 766.2, 1.65, -45.4, "", "wbPromptTavernHearth", 1.3);
		createShrineNameplate(THREE, villageGroup, 727.2, 2.15, -45.5, "", "wbPromptMarketHotteok", 1.9);
		createShrineNameplate(THREE, villageGroup, 733.3, 2.15, -40.2, "", "wbPromptMarketCake", 2.4);
		createShrineNameplate(THREE, villageGroup, 737.0, 1.75, -39.9, "", "wbPromptMarketGifts", 2.9);
		createShrineNameplate(THREE, villageGroup, 732.2, 1.65, -43.8, "", "wbPromptMarketSparkler", 3.4);
		createShrineNameplate(THREE, villageGroup, 729.5, 2.85, -56.5, "", "wbPromptShrineBell", 3.9);
		lastNameplateLang = getActiveLang();

		// Batch static procedural geometry per area to slash draw calls
		const exclude = new Set();
		if (shrineBellHolder) exclude.add(shrineBellHolder);
		if (onsenWaterMat) exclude.add(onsenWaterMat);
		for (const f of hearthFlames) exclude.add(f);
		for (const sp of plazaSparkles) exclude.add(sp.mesh);
		for (const np of shrineNameplates) exclude.add(np.sprite);
		if (wishBoard3d?.group) exclude.add(wishBoard3d.group);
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

	function disposeMonatiumWish() {
		if (wishModalAnchor && wishModalAnchor.zoneId === MONATIUM_ZONE_ID) closeWishBoardModal();
		if (monatiumWishActive) {
			monatiumWishActive = false;
			if (promptEl) promptEl.style.display = "none";
		}
		if (monatiumWishScroll) {
			try { monatiumWishScroll.dispose(); } catch (_) {}
			monatiumWishScroll = null;
		}
		if (monatiumWishNameplate) {
			const idx = shrineNameplates.indexOf(monatiumWishNameplate);
			if (idx >= 0) shrineNameplates.splice(idx, 1);
			try { monatiumWishNameplate.tex?.dispose?.(); } catch (_) {}
			monatiumWishNameplate = null;
		}
		if (monatiumWishGroup) {
			try { monatiumWishGroup.removeFromParent(); } catch (_) {}
			monatiumWishGroup = null;
			monatiumWishScene = null;
		}
	}

	function tickMonatiumWish(gs, ts, t, perfThrottled) {
		const THREE = getThree();
		if (!gs?.scene || !THREE) return;
		if (!monatiumWishGroup || monatiumWishScene !== gs.scene) {
			disposeMonatiumWish();
			monatiumWishGroup = new THREE.Group();
			monatiumWishGroup.name = "spkmod_monatium_wish_area";
			monatiumWishScene = gs.scene;
			gs.scene.add(monatiumWishGroup);

			buildWishBoardProp(THREE, monatiumWishGroup, { x: 718.2, z: 245.5, yaw: -0.35, woodHex: 0x1e293b });
			monatiumWishNameplate = {
				canvas: null, tex: null, icon: "🙏", labelKey: "wbWishTitle", baseY: 2.38, phase: 0.7, sprite: null
			};
			const prevLen = shrineNameplates.length;
			createShrineNameplate(THREE, monatiumWishGroup, 718.2, 2.38, 245.5, "🙏", "wbWishTitle", 0.7);
			monatiumWishNameplate = shrineNameplates[prevLen] || null;
			monatiumWishScroll = createWishScrollBoard(THREE, monatiumWishGroup, {
				x: 714.5, y: 3.85, z: 250.0, rotY: Math.PI / 2, rotX: 0.08, theme: "monatium"
			});
		}
		if (monatiumWishNameplate?.sprite) {
			monatiumWishNameplate.sprite.position.y = monatiumWishNameplate.baseY + Math.sin(t * 2.0 + monatiumWishNameplate.phase) * 0.045;
		}
		if (monatiumWishScroll) monatiumWishScroll.update(ts, t, perfThrottled);
		fetchWishesForBoard3d(false);

		const curLang = getActiveLang();
		if (monatiumWishNameplate && curLang !== lastNameplateLang) refreshShrineNameplates();

		const p = gs.playerContainer?.position;
		if (p) {
			const playerRadius = 0.48;
			const minX = 717.05 - playerRadius;
			const maxX = 719.35 + playerRadius;
			const minZ = 244.95 - playerRadius;
			const maxZ = 246.05 + playerRadius;
			if (p.x > minX && p.x < maxX && p.z > minZ && p.z < maxZ) {
				const dxLeft = p.x - minX;
				const dxRight = maxX - p.x;
				const dzTop = p.z - minZ;
				const dzBottom = maxZ - p.z;
				const m = Math.min(dxLeft, dxRight, dzTop, dzBottom);
				if (m === dxLeft) p.x = minX;
				else if (m === dxRight) p.x = maxX;
				else if (m === dzTop) p.z = minZ;
				else p.z = maxZ;
			}
		}
		if (p && Math.hypot(p.x - MONATIUM_WISH_POS.x, p.z - MONATIUM_WISH_POS.z) <= 1.65) {
			monatiumWishActive = true;
			const el = ensurePromptEl();
			if (el) {
				el.textContent = tWb("wbPromptShrineWish");
				el.style.display = "inline-flex";
				el.onclick = (e) => {
					e.stopPropagation();
					openWishBoardModal({ x: MONATIUM_WISH_POS.x, z: MONATIUM_WISH_POS.z, zoneId: MONATIUM_ZONE_ID });
				};
			}
		} else if (monatiumWishActive) {
			monatiumWishActive = false;
			if (promptEl) {
				promptEl.style.display = "none";
				promptEl.onclick = (e) => {
					e.stopPropagation();
					if (activeInteractable) triggerInteractable(activeInteractable);
				};
			}
		}
	}

	window.spkmodWishBoard = {
		openAt: openWishBoardModal,
		close: closeWishBoardModal,
		buildBoardProp: buildWishBoardProp,
		createScrollBoard: createWishScrollBoard,
		fetchWishes: fetchWishesForBoard3d,
		redrawAll: redrawAllWishScrollBoards
	};

	function tick(ts) {
		animRaf = requestAnimationFrame(tick);
		const gsCur = getGs();
		const zidMod = gsCur && gsCur.zoneId != null ? (Number(gsCur.zoneId) % 10000) : NaN;
		if (wishModalOpen && wishModalAnchor) {
			const pCheck = gsCur?.playerContainer?.position;
			if (zidMod !== wishModalAnchor.zoneId || !pCheck || Math.hypot(pCheck.x - wishModalAnchor.x, pCheck.z - wishModalAnchor.z) > WISH_BOARD_MAX_DIST) {
				closeWishBoardModal();
			} else if (wishLastLang !== getActiveLang()) {
				wishLastLang = getActiveLang();
				refreshWishModalTexts();
				renderWishList();
			}
		}
		if (zidMod === MONATIUM_ZONE_ID) {
			if (villageGroup || activeBuildingBuff || window.spkmodSuppressLocalAura) disposeVillage();
			tickMonatiumWish(gsCur, ts, ts * 0.001, !!window.spkmodIsPerfThrottled?.());
			return;
		} else if (monatiumWishGroup) {
			disposeMonatiumWish();
		}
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
		for (const np of shrineNameplates) {
			if (np.sprite) np.sprite.position.y = np.baseY + Math.sin(t * 2.0 + np.phase) * 0.045;
		}
		for (const np of shrineNameplates) {
			if (np.sprite) np.sprite.position.y = np.baseY + Math.sin(t * 2.0 + np.phase) * 0.045;
		}
		const perfThrottled = !!window.spkmodIsPerfThrottled?.();
		if (wishBoard3d) {
			wishBoard3d.update(ts, t, perfThrottled);
			fetchWishesForBoard3d(false);
		}
		if (shrineBellHolder && shrineBellSwingAge >= 0) {
			shrineBellSwingAge += 0.016;
			const damp = Math.exp(-shrineBellSwingAge * 1.4);
			const swing = Math.sin(shrineBellSwingAge * 9.5) * 0.22 * damp;
			shrineBellHolder.rotation.set(0, 0, swing);
			shrineBellHolder.scale.set(1, 1, 1);
			if (shrineBellSwingAge > 3.2) {
				shrineBellHolder.rotation.z = 0;
				shrineBellHolder.scale.set(1, 1, 1);
				shrineBellSwingAge = -1;
			}
		}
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
			if (shrineNameplates.length && curLang !== lastNameplateLang) {
				refreshShrineNameplates();
			}
			updateCamUi(p, curLang);
			if (wishModalOpen) {
				const distBoard = Math.hypot(p.x - WISH_BOARD_POS.x, p.z - WISH_BOARD_POS.z);
				if (distBoard > WISH_BOARD_MAX_DIST) {
					closeWishBoardModal();
				} else if (wishLastLang !== curLang) {
					wishLastLang = curLang;
					refreshWishModalTexts();
					renderWishList();
				}
			}
			if (omikujiModalOpen) {
				const distOmi = Math.hypot(p.x - OMIKUJI_POS.x, p.z - OMIKUJI_POS.z);
				if (distOmi > OMIKUJI_MAX_DIST) {
					closeOmikujiModal();
				}
			}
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
		if (e.code === "Escape" && omikujiModalOpen) {
			closeOmikujiModal();
			return;
		}
		if (e.code === "Escape" && wishModalOpen) {
			closeWishBoardModal();
			return;
		}
		if (e.code === "Escape" && camActiveArea && isInWerebeastVillage()) {
			setVillageCam(null);
			return;
		}
		if (e.code !== "KeyF" || e.repeat || e.ctrlKey || e.altKey || e.metaKey) return;
		const tag = document.activeElement?.tagName;
		if (tag === "INPUT" || tag === "TEXTAREA" || document.activeElement?.isContentEditable) return;
		if (monatiumWishActive) {
			e.preventDefault();
			openWishBoardModal({ x: MONATIUM_WISH_POS.x, z: MONATIUM_WISH_POS.z, zoneId: MONATIUM_ZONE_ID });
			return;
		}
		if (!isInWerebeastVillage() || !activeInteractable) return;
		e.preventDefault();
		triggerInteractable(activeInteractable);
	});

	if (!animRaf) animRaf = requestAnimationFrame(tick);

	function getSeatLiftForPos(pos) {
		if (!pos || !isInWerebeastVillage()) return 0;
		for (const it of INTERACTABLES) {
			if (!it.snapPos) continue;
			if (Math.hypot(pos.x - it.snapPos.x, pos.z - it.snapPos.z) <= 0.55) {
				return it.snapPos.seatY || 0.4;
			}
		}
		return 0;
	}

	function getPlatformLiftForPos(pos) {
		if (!pos || !isInWerebeastVillage()) return 0;
		const p = IZAKAYA_CHEF_PLATFORM;
		if (pos.x < p.minX || pos.x > p.maxX) return 0;
		if (pos.z >= p.minZ && pos.z <= p.maxZ) return p.liftY;
		if (pos.z >= p.minZ - p.stepPadZ && pos.z < p.minZ) {
			const ratio = (pos.z - (p.minZ - p.stepPadZ)) / p.stepPadZ;
			return p.liftY * Math.max(0, Math.min(1, ratio));
		}
		if (pos.z > p.maxZ && pos.z <= p.maxZ + p.stepPadZ) {
			const ratio = ((p.maxZ + p.stepPadZ) - pos.z) / p.stepPadZ;
			return p.liftY * Math.max(0, Math.min(1, ratio));
		}
		return 0;
	}

	return {
		isInWerebeastVillage,
		clearBuildingBuff,
		disposeVillage,
		setVillageCam,
		getSeatLiftForPos,
		getPlatformLiftForPos,
		getSolidWalls: () => isInWerebeastVillage() ? SOLID_WALLS : [],
		getActiveCam: () => camActiveArea ? { areaId: camActiveArea, presetIdx: camPresetIdx } : null,
		getActiveBuff: () => activeBuildingBuff ? { areaId: activeBuildingBuff.areaId, heldToy: activeBuildingBuff.heldToy } : null
	};
})();
window.spkmodWerebeastVillage = spkmodWerebeastVillage;
