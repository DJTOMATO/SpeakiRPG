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
// ============================================================================
// IN-GAME 3D PET COMPANION SYSTEM & PET MANAGER (100 LEVELS PROGRESSION)
// ============================================================================

const SPKMOD_PET_STORAGE_KEYS = {
	enabled: "spkmod-pet-enabled",
	equipped: "spkmod-pet-equipped",
	mySfx: "spkmod-pet-my-sfx",
	otherSfx: "spkmod-pet-other-sfx",
	bubbles: "spkmod-pet-speech-bubbles",
	showRemote: "spkmod-pet-show-remote",
	shareInChat: "spkmod-pet-share-chat",
	favorites: "spkmod-pet-favorites",
	unlockAll: "spkmod-pet-unlock-all-test"
};

function spkmodLoadPetFavorites() {
	const set = new Set();
	try {
		if (typeof window !== "undefined" && window.localStorage) {
			const raw = localStorage.getItem(SPKMOD_PET_STORAGE_KEYS.favorites);
			if (raw) {
				const arr = JSON.parse(raw);
				if (Array.isArray(arr)) {
					for (const id of arr) {
						if (typeof id === "string" && id.trim()) set.add(id.trim());
					}
				}
			}
		}
	} catch (_) {}
	return set;
}

function spkmodSavePetFavorites(favSet) {
	try {
		if (typeof window !== "undefined" && window.localStorage) {
			localStorage.setItem(SPKMOD_PET_STORAGE_KEYS.favorites, JSON.stringify([...favSet]));
		}
	} catch (_) {}
}

window.spkmodPetSettings = {
	enabled: (typeof window !== "undefined" && window.localStorage)
		? localStorage.getItem(SPKMOD_PET_STORAGE_KEYS.enabled) !== "false"
		: (window.spkmodPetsSystemEnabled !== false),
	equippedId: (typeof window !== "undefined" && window.localStorage && localStorage.getItem(SPKMOD_PET_STORAGE_KEYS.equipped)) || null,
	mySfx: (typeof window !== "undefined" && window.localStorage) ? localStorage.getItem(SPKMOD_PET_STORAGE_KEYS.mySfx) !== "false" : true,
	otherSfx: (typeof window !== "undefined" && window.localStorage) ? localStorage.getItem(SPKMOD_PET_STORAGE_KEYS.otherSfx) !== "false" : true,
	speechBubbles: (typeof window !== "undefined" && window.localStorage) ? localStorage.getItem(SPKMOD_PET_STORAGE_KEYS.bubbles) !== "false" : true,
	showRemotePets: (typeof window !== "undefined" && window.localStorage) ? localStorage.getItem(SPKMOD_PET_STORAGE_KEYS.showRemote) !== "false" : true,
	shareInChat: (typeof window !== "undefined" && window.localStorage) ? localStorage.getItem(SPKMOD_PET_STORAGE_KEYS.shareInChat) !== "false" : true,
	favorites: spkmodLoadPetFavorites(),
	unlockAllTest: (typeof window !== "undefined" && window.localStorage) ? localStorage.getItem(SPKMOD_PET_STORAGE_KEYS.unlockAll) === "true" : false
};

function spkmodIsPetFavorite(petId) {
	const favs = window.spkmodPetSettings?.favorites;
	return !!(favs && typeof favs.has === "function" && favs.has(petId));
}

function spkmodTogglePetFavorite(petId) {
	if (!petId || !SPKMOD_PETS_BY_ID.has(petId)) return false;
	if (!(window.spkmodPetSettings.favorites instanceof Set)) {
		window.spkmodPetSettings.favorites = spkmodLoadPetFavorites();
	}
	const favs = window.spkmodPetSettings.favorites;
	const nowFav = !favs.has(petId);
	if (nowFav) favs.add(petId);
	else favs.delete(petId);
	spkmodSavePetFavorites(favs);
	return nowFav;
}
window.spkmodPetsSystemEnabled = window.spkmodPetSettings.enabled !== false;

function spkmodIsPetsSystemEnabled() {
	return window.spkmodPetSettings.enabled !== false && window.spkmodPetsSystemEnabled !== false;
}

function spkmodIsPetChatSharingEnabled() {
	return spkmodIsPetsSystemEnabled() && window.spkmodPetSettings.shareInChat !== false;
}

function spkmodGetPetsDisabledToastText() {
	if (typeof t === "function") {
		const msg = t("petsSystemDisabledToast");
		if (msg && msg !== "petsSystemDisabledToast") return msg;
	}
	return "🐾 Pets System is disabled. Enable it in Settings (under Cinema).";
}

function spkmodGetPetsEnabledToastText() {
	if (typeof t === "function") {
		const msg = t("petsSystemEnabledToast");
		if (msg && msg !== "petsSystemEnabledToast") return msg;
	}
	return "🐾 Pets System enabled.";
}

// ============================================================================
// 1. MULTI-LANGUAGE UI STRINGS (translations.json) & PET SPEECH (assets/pet_speech.json)
//    - Pet UI labels & names live in translations.json under petUi, petNames
//    - Pet speech phrases & combinations live in assets/pet_speech.json
//    - Compact English-only fallbacks are used only until remote JSON loads
// ============================================================================
const SPKMOD_PET_UI_FALLBACK_EN = {
	petsBtnTooltip: "Pet Manager (Alt+P)",
	petsModalTitle: "🐾 SpeakiMod+ Pet Companion Manager (100 Levels)",
	myLevelLabel: "Your Level",
	unlockedLabel: "Unlocked",
	equippedLabel: "Active Pet",
	noneEquipped: "None Equipped",
	btnEquip: "Equip",
	btnEquipped: "Equipped ✓",
	btnUnequip: "Unequip",
	btnLocked: "Locked (Lv.{0})",
	btnTalk: "💬 Talk",
	btnDance: "💃 Dance",
	btnResync: "📡 Sync Map",
	btnTestUnlock: "🔓 Test Unlock All",
	searchPlaceholder: "Search 100 pets by name, level, or minigame...",
	toggleMySfx: "🔊 My Pet Noises",
	toggleOtherSfx: "🔉 Others' Pet Noises",
	toggleBubbles: "💬 Pet Speech Bubbles",
	toggleRemotePets: "👁️ Show Others' Pets",
	toggleShareInChat: "📡 Share My Pet with Other Players",
	shareInChatDisabledToast: "📡 Pet sharing is OFF. Enable 'Share My Pet with Other Players' in Pet Manager to sync with others.",
	tabAll: "All",
	tabUnlocked: "Unlocked",
	tabTier1: "Lv 1-20 Snacks & Toys",
	tabTier2: "Lv 21-40 Minigames",
	tabTier3: "Lv 41-60 Fairies & Ghosts",
	tabTier4: "Lv 61-80 Beasts & Vehicles",
	tabTier5: "Lv 81-100 Bosses & Legends",
	modeBounce: "🟢 Bouncer",
	modeFly: "🕊️ Flyer",
	reqLevel: "Req. Lv.{0}",
	bonusRewardBadge: "★ LV.90 BONUS",
	nextUnlockBadge: "🔥 UPCOMING",
	hypeTitle: "Keep leveling up to unlock more!",
	hypeDesc: "{0} more mystery companions await you up to Lv.100! Reach Lv.{1} to reveal the next pet!",
	equippedToast: "🐾 Equipped Pet: {0} (Lv.{1})!",
	unequippedToast: "🐾 Pet unequipped.",
	lockedToast: "🔒 Requires Level {0} to equip {1}!",
	previewSoundTooltip: "Preview Pet Sound",
	broadcastToast: "📡 Broadcasted active pet to nearby mod players!",
	unknownPetToast: "❌ Unknown pet: {0}",
	equipFirstToast: "🐾 Equip a pet first!",
	testUnlockEnabledToast: "🔓 [Pet Test] All 100 pets UNLOCKED for testing!",
	testUnlockDisabledToast: "🔒 [Pet Test] Normal level requirements restored.",
	randomPetsSpawnedToast: "🐾 Spawned random test pets on {0} nearby player(s)!",
	showcaseSpawnedToast: "🐾 Spawned {0} showcase pets around you! Call spkmodPets.clearShowcase() to remove.",
	tabFavorites: "⭐ Favorites",
	favAddTooltip: "Add to Favorites",
	favRemoveTooltip: "Remove from Favorites",
	favEmptyHint: "No favorite pets yet! Click ☆ on any pet card to pin it to the top and show it here."
};

const SPKMOD_PET_SPEECH_URL = "https://raw.githubusercontent.com/DJTOMATO/SpeakiRPG/main/assets/pet_speech.json";
const SPKMOD_PET_SPEECH_CACHE_KEY = "spkmod-pet-speech-cache";

const SPKMOD_PET_SPEECH_FALLBACK_EN = {
	fixed: [
		"Boing boing! Where are we going next?",
		"Joayo~! You're the best partner ever!",
		"Spea~ Spea~! Joayo~!"
	],
	prefixes: ["Boing~!", "Joayo!", "Spea~!"],
	cores: ["let's go explore the next map", "I'm having the best time following you"],
	suffixes: ["~ ♪", "!", "!! ✨"]
};

function spkmodNormalizePetSpeechData(raw) {
	if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
	const cleanList = (arr) => Array.isArray(arr)
		? arr.filter(item => typeof item === "string" && item.trim().length > 0)
		: [];
	const out = {};
	for (const [langKey, entry] of Object.entries(raw)) {
		if (!entry || typeof entry !== "object" || Array.isArray(entry)) continue;
		const fixed = cleanList(entry.fixed);
		const prefixes = cleanList(entry.prefixes);
		const cores = cleanList(entry.cores);
		const suffixes = cleanList(entry.suffixes);
		const byVoiceType = {};
		if (entry.byVoiceType && typeof entry.byVoiceType === "object" && !Array.isArray(entry.byVoiceType)) {
			for (const [vt, lines] of Object.entries(entry.byVoiceType)) {
				const cleaned = cleanList(lines);
				if (cleaned.length > 0) byVoiceType[vt] = cleaned;
			}
		}
		if (fixed.length > 0 || (prefixes.length > 0 && cores.length > 0)) {
			out[langKey] = {
				fixed,
				prefixes,
				cores,
				suffixes,
				...(Object.keys(byVoiceType).length > 0 ? { byVoiceType } : {})
			};
		}
	}
	return Object.keys(out).length > 0 ? out : null;
}

var spkmodPetSpeechData = (function() {
	try {
		if (typeof window !== "undefined" && window.localStorage) {
			const cached = localStorage.getItem(SPKMOD_PET_SPEECH_CACHE_KEY);
			if (cached) {
				const normalized = spkmodNormalizePetSpeechData(JSON.parse(cached));
				if (normalized) return normalized;
			}
		}
	} catch (_) {}
	return {};
})();

async function fetchRemotePetSpeech() {
	if (!spkmodIsPetsSystemEnabled()) return null;
	try {
		if (typeof fetch !== "function") return null;
		const res = await fetch(SPKMOD_PET_SPEECH_URL + "?t=" + Date.now(), { cache: "no-store" });
		if (res && res.ok) {
			const data = await res.json();
			const normalized = spkmodNormalizePetSpeechData(data);
			if (normalized) {
				spkmodPetSpeechData = normalized;
				if (typeof window !== "undefined") {
					window.spkmodPetSpeechData = spkmodPetSpeechData;
				}
				if (typeof window !== "undefined" && window.localStorage) {
					try {
						localStorage.setItem(SPKMOD_PET_SPEECH_CACHE_KEY, JSON.stringify(normalized));
					} catch (_) {}
				}
				console.log("[SpeakiMod+ Pets] Pet speech texts synchronized with GitHub (assets/pet_speech.json).");
				return normalized;
			}
		}
	} catch (e) {
		console.warn("[SpeakiMod+ Pets] Failed to load assets/pet_speech.json from GitHub:", e);
	}
	return null;
}
if (typeof window !== "undefined") {
	window.spkmodPetSpeechData = spkmodPetSpeechData;
	window.fetchRemotePetSpeech = fetchRemotePetSpeech;
}
let _spkmodPetSpeechRequested = false;

function spkmodGetActiveLang() {
	const raw = (typeof spkmodLang !== "undefined" && spkmodLang) ? spkmodLang : "en";
	if (typeof spkmodTranslations !== "undefined" && spkmodTranslations[raw]) return raw;
	if (raw === "zh") return "zh-CN";
	if (raw === "es") return "es-419";
	return raw || "en";
}

function spkmodGetPetUiText(key, ...args) {
	const lang = spkmodGetActiveLang();
	const tr = typeof spkmodTranslations !== "undefined" ? spkmodTranslations : null;
	let str = (tr && tr[lang] && tr[lang].petUi && tr[lang].petUi[key])
		|| (tr && tr.en && tr.en.petUi && tr.en.petUi[key])
		|| SPKMOD_PET_UI_FALLBACK_EN[key]
		|| key;
	args.forEach((a, i) => {
		str = str.split(`{${i}}`).join(a);
	});
	return str;
}
window.spkmodGetPetUiText = spkmodGetPetUiText;

function spkmodPickRandom(arr, avoid) {
	if (!Array.isArray(arr) || arr.length === 0) return "";
	if (avoid !== undefined && arr.length > 1) {
		for (let i = 0; i < 4; i++) {
			const candidate = arr[Math.floor(Math.random() * arr.length)];
			if (candidate !== avoid) return candidate;
		}
	}
	return arr[Math.floor(Math.random() * arr.length)];
}

function spkmodResolvePetSpeechDict(lang) {
	const aliases = lang === "zh" ? ["zh", "zh-CN", "zh-TW"]
		: lang === "es" ? ["es", "es-419"]
		: [lang];
	const primary = (typeof window !== "undefined" && window.spkmodPetSpeechData) || spkmodPetSpeechData;
	if (primary && typeof primary === "object") {
		for (const key of aliases) {
			if (primary[key]) return primary[key];
		}
		if (primary.en) return primary.en;
	}
	// Backwards-compatible fallback if an older cached translations.json still contains petSpeech
	const tr = typeof spkmodTranslations !== "undefined" ? spkmodTranslations : null;
	if (tr) {
		for (const key of aliases) {
			if (tr[key] && tr[key].petSpeech) return tr[key].petSpeech;
		}
		if (tr.en && tr.en.petSpeech) return tr.en.petSpeech;
	}
	return SPKMOD_PET_SPEECH_FALLBACK_EN;
}

let _spkmodLastPetSpeechText = "";

function spkmodGeneratePetSpeech(pet) {
	const lang = spkmodGetActiveLang();
	const dict = spkmodResolvePetSpeechDict(lang);
	const voiceType = pet && typeof pet.voiceType === "string" ? pet.voiceType : "";
	const voiceLines = (voiceType && dict.byVoiceType && Array.isArray(dict.byVoiceType[voiceType]))
		? dict.byVoiceType[voiceType]
		: null;
	const hasFixed = Array.isArray(dict.fixed) && dict.fixed.length > 0;
	const hasCombo = Array.isArray(dict.prefixes) && dict.prefixes.length > 0
		&& Array.isArray(dict.cores) && dict.cores.length > 0;

	const roll = Math.random();
	let result = "";
	// ~18% pet voiceType-specific line (when available),
	// ~42% hand-crafted fixed phrase,
	// ~40% dynamic Prefix + Core + Suffix combination
	if (voiceLines && voiceLines.length > 0 && roll < 0.18) {
		result = spkmodPickRandom(voiceLines, _spkmodLastPetSpeechText);
	} else if (hasFixed && (roll < 0.60 || !hasCombo)) {
		result = spkmodPickRandom(dict.fixed, _spkmodLastPetSpeechText);
	} else if (hasCombo) {
		const sep = (lang === "ja" || lang === "zh-CN" || lang === "zh-TW" || lang === "zh") ? "" : " ";
		for (let attempt = 0; attempt < 3; attempt++) {
			const prefix = spkmodPickRandom(dict.prefixes);
			const core = spkmodPickRandom(dict.cores);
			const suffix = (Array.isArray(dict.suffixes) && dict.suffixes.length > 0)
				? spkmodPickRandom(dict.suffixes)
				: "";
			result = `${prefix}${sep}${core}${suffix}`;
			if (result !== _spkmodLastPetSpeechText) break;
		}
	} else if (hasFixed) {
		result = spkmodPickRandom(dict.fixed, _spkmodLastPetSpeechText);
	} else if (voiceLines && voiceLines.length > 0) {
		result = spkmodPickRandom(voiceLines, _spkmodLastPetSpeechText);
	}
	if (result) _spkmodLastPetSpeechText = result;
	return result;
}
window.spkmodGeneratePetSpeech = spkmodGeneratePetSpeech;

// ============================================================================
// 3. SOUND EFFECTS CATALOG BY PET VOICE TYPE & PURE-JS SYNTH VOICES
// ============================================================================
// All Speaki voice clips and generic UI/system SFX (mountEnter, reward, levelup,
// boost, portal, questClaim) are replaced by lightweight per-pet Web Audio
// synthesized tones ("synth:voice*"), while thematic game SFX are preserved.
const SPKMOD_PET_SFX_POOLS = {
	food: [
		"synth:voice",
		"synth:voice2",
		"synth:voice3",
		"/audio/sfx/burger_shop/trayPlace.mp3",
		"/audio/sfx/burger_shop/counterBell.mp3"
	],
	slime: [
		"synth:voice",
		"synth:voice2",
		"/audio/sfx/jumpTakeoff.mp3",
		"/audio/sfx/snowball_run/hitPoof.mp3"
	],
	fairy: [
		"synth:voice",
		"synth:voice2",
		"synth:voice3",
		"synth:voice4"
	],
	ghost: [
		"synth:voice",
		"synth:voice2",
		"synth:voice3"
	],
	beast: [
		"synth:voice",
		"/audio/sfx/raid6/r6_piglet.mp3",
		"/audio/sfx/raid6/r6_sniff.mp3",
		"/audio/sfx/jumpTakeoff.mp3"
	],
	piglet: [
		"synth:voice",
		"/audio/sfx/raid6/r6_piglet.mp3",
		"/audio/sfx/raid6/r6_snort.mp3",
		"/audio/sfx/raid6/r6_sniff.mp3"
	],
	vehicle: [
		"synth:voice",
		"synth:voice2",
		"synth:voice3",
		"/audio/sfx/burger_shop/carHorn.mp3",
		"/audio/sfx/burger_shop/carHornDouble.mp3"
	],
	drone: [
		"synth:voice",
		"/audio/sfx/droneFire1.mp3",
		"/audio/sfx/droneFire2.mp3",
		"/audio/sfx/mining/switchToggle.mp3"
	],
	boss: [
		"synth:voice",
		"synth:voice2",
		"/audio/sfx/raid7/r7_core_pulse.mp3",
		"/audio/sfx/raid6/r6_roar.mp3",
		"/audio/sfx/raid8/r8_rune_bolt.mp3"
	],
	npc: [
		"synth:voice",
		"synth:voice2",
		"synth:voice3"
	]
};

// ============================================================================
// 4. MASTER 100-PET PROGRESSION CATALOG (LEVELS 1 TO 100)
// ============================================================================
const SPKMOD_PET_CATALOG = [
	// --- TIER 1: LV 1-20 (KITCHEN SNACKS, BURGER SHOP & TOWN TOYS) ---
	{ level: 1, id: "onigiri", icon: "🍙", moveMode: "bounce", voiceType: "food", targetHeight: 0.48, defaultName: "Rice Ball (Onigiri)", source: "Lunch Kitchen", spec: { kind: "glb", url: "/models/lunch_kitchen/lunch-kitchen-food.glb", nodeName: "Rice_Prepped" } },
	{ level: 2, id: "fries", icon: "🍟", moveMode: "bounce", voiceType: "food", targetHeight: 0.50, defaultName: "Crispy French Fries", source: "Burger Shop", spec: { kind: "glb", url: "/models/burger_shop/burger-shop-food.glb", nodeName: "Potato_Cooked" } },
	{ level: 3, id: "soda_cup", icon: "🥤", moveMode: "bounce", voiceType: "food", targetHeight: 0.52, defaultName: "Fizzy Soda Cup", source: "Burger Shop", spec: { kind: "glb", url: "/models/burger_shop/burger-shop-food.glb", nodeName: "Drink_Prepped" } },
	{ level: 4, id: "takeout_bag", icon: "🛍️", moveMode: "bounce", voiceType: "food", targetHeight: 0.54, defaultName: "Happy Takeout Bag", source: "Burger Shop", spec: { kind: "glb", url: "/models/burger_shop/burger-shop-speaking-kit.glb", nodeName: "Item_Bag" } },
	{ level: 5, id: "burger_basic", icon: "🍔", moveMode: "bounce", voiceType: "food", targetHeight: 0.55, defaultName: "Classic Cheeseburger", source: "Burger Shop", spec: { kind: "glb", url: "/models/burger_shop/burger-shop-food.glb", nodeName: "Burger_Basic" } },
	{ level: 6, id: "grilled_meat", icon: "🍖", moveMode: "bounce", voiceType: "food", targetHeight: 0.50, defaultName: "Sizzling Grilled Meat", source: "Lunch Kitchen", spec: { kind: "glb", url: "/models/lunch_kitchen/lunch-kitchen-food.glb", nodeName: "Meat_Cooked" } },
	{ level: 7, id: "hot_soup", icon: "🍲", moveMode: "bounce", voiceType: "food", targetHeight: 0.52, defaultName: "Steaming Soup Bowl", source: "Lunch Kitchen", spec: { kind: "glb", url: "/models/lunch_kitchen/lunch-kitchen-food.glb", nodeName: "Soup_Cooked" } },
	{ level: 8, id: "sweet_dessert", icon: "🍮", moveMode: "bounce", voiceType: "food", targetHeight: 0.50, defaultName: "Kitchen Pudding Dessert", source: "Lunch Kitchen", spec: { kind: "glb", url: "/models/lunch_kitchen/lunch-kitchen-food.glb", nodeName: "Dessert_Prepped" } },
	{ level: 9, id: "burnt_dish", icon: "炭", moveMode: "bounce", voiceType: "food", targetHeight: 0.50, defaultName: "Mystery Burnt Dish", source: "Lunch Kitchen", spec: { kind: "glb", url: "/models/lunch_kitchen/lunch-kitchen-food.glb", nodeName: "Burnt" } },
	{ level: 10, id: "burger_deluxe", icon: "👑", moveMode: "bounce", voiceType: "food", targetHeight: 0.62, defaultName: "Double Deluxe Burger", source: "Burger Shop", spec: { kind: "glb", url: "/models/burger_shop/burger-shop-food.glb", nodeName: "Burger_Deluxe" } },
	{ level: 11, id: "chef_ladle", icon: "🥄", moveMode: "fly", voiceType: "food", targetHeight: 0.55, defaultName: "Enchanted Soup Ladle", source: "Lunch Kitchen", spec: { kind: "procedural", builder: "ladle" } },
	{ level: 12, id: "chef_knife", icon: "🔪", moveMode: "fly", voiceType: "food", targetHeight: 0.55, defaultName: "Flying Chef Cleaver", source: "Lunch Kitchen", spec: { kind: "procedural", builder: "knife" } },
	{ level: 13, id: "chef_pan", icon: "🍳", moveMode: "fly", voiceType: "food", targetHeight: 0.55, defaultName: "Sizzling Skillet", source: "Lunch Kitchen", spec: { kind: "procedural", builder: "pan" } },
	{ level: 14, id: "chef_tray", icon: "🍱", moveMode: "fly", voiceType: "food", targetHeight: 0.55, defaultName: "Floating Feast Tray", source: "Lunch Kitchen", spec: { kind: "procedural", builder: "tray" } },
	{ level: 15, id: "soccer_ball", icon: "⚽", moveMode: "bounce", voiceType: "slime", targetHeight: 0.55, defaultName: "Town Soccer Ball", source: "Town Soccer", spec: { kind: "procedural", builder: "soccerBall" } },
	{ level: 16, id: "snowball_pet", icon: "⚪", moveMode: "bounce", voiceType: "slime", targetHeight: 0.52, defaultName: "Rolling Snowball", source: "Snowball Run", spec: { kind: "glb", url: "/models/snowball_run/snowball.glb" } },
	{ level: 17, id: "mandarin_pet", icon: "🍊", moveMode: "bounce", voiceType: "food", targetHeight: 0.46, defaultName: "Winter Mandarin Orange", source: "Snowman", spec: { kind: "glb", url: "/models/snowman/prop-mandarin.glb" } },
	{ level: 18, id: "pinecone_pet", icon: "🌰", moveMode: "bounce", voiceType: "slime", targetHeight: 0.48, defaultName: "Forest Pinecone", source: "Snowman", spec: { kind: "glb", url: "/models/snowman/prop-pinecone.glb" } },
	{ level: 19, id: "hand_lantern", icon: "🏮", moveMode: "fly", voiceType: "fairy", targetHeight: 0.56, defaultName: "Floating Hand Lantern", source: "Snowman", spec: { kind: "glb", url: "/models/snowman/prop-hand-lantern.glb", pitchOffset: Math.PI / 2, keepUpright: true } },
	{ level: 20, id: "spring_rider", icon: "🎠", moveMode: "bounce", voiceType: "slime", targetHeight: 0.68, defaultName: "Playground Spring Rider", source: "Town Playground", spec: { kind: "glb", url: "/models/playground/playground-spring-rider.glb" } },

	// --- TIER 2: LV 21-40 (MINIGAME CRATES, WINTER/HALLOWEEN & NURULING BUSTERS) ---
	{ level: 21, id: "gift_box", icon: "🎁", moveMode: "bounce", voiceType: "fairy", targetHeight: 0.56, defaultName: "Festive Gift Box", source: "Winter Town", spec: { kind: "procedural", builder: "giftBox" } },
	{ level: 22, id: "holiday_bell", icon: "🔔", moveMode: "fly", voiceType: "fairy", targetHeight: 0.55, defaultName: "Jingle Golden Bell", source: "Winter Town", spec: { kind: "glb", url: "/models/winter-town/bell.glb" } },
	{ level: 23, id: "winter_star", icon: "⭐", moveMode: "fly", voiceType: "fairy", targetHeight: 0.58, defaultName: "Shining Tree Star", source: "Winter Town", spec: { kind: "glb", url: "/models/winter-town/star.glb" } },
	{ level: 24, id: "snow_buff_box", icon: "🟩", moveMode: "fly", voiceType: "drone", targetHeight: 0.58, defaultName: "Emerald Buff Crate", source: "Snowball Run", spec: { kind: "glb", url: "/models/snowball_run/buff_box.glb" } },
	{ level: 25, id: "custom_snowman", icon: "⛄", moveMode: "bounce", voiceType: "slime", targetHeight: 0.75, defaultName: "Chibi Holiday Snowman", source: "Winter Snowman", spec: { kind: "procedural", builder: "snowman" } },
	{ level: 26, id: "snow_weapon_box", icon: "🟧", moveMode: "fly", voiceType: "drone", targetHeight: 0.58, defaultName: "Tactical Supply Box", source: "Snowball Run", spec: { kind: "glb", url: "/models/snowball_run/weapon_box.glb" } },
	{ level: 27, id: "core_ore_rock", icon: "💎", moveMode: "bounce", voiceType: "drone", targetHeight: 0.62, defaultName: "Pulsing Golden Core Ore", source: "Snowball Run", spec: { kind: "glb", url: "/models/snowball_run/hard_rock.glb", tintHex: 0xffd54a } },
	{ level: 28, id: "pumpkin_classic", icon: "🎃", moveMode: "bounce", voiceType: "slime", targetHeight: 0.56, defaultName: "Bouncing Patch Pumpkin", source: "Pumpkin Patch", spec: { kind: "procedural", builder: "pumpkin", variant: 0 } },
	{ level: 29, id: "pumpkin_neon", icon: "🟢", moveMode: "bounce", voiceType: "slime", targetHeight: 0.58, defaultName: "Neon Dodge Pumpkin", source: "Fake Pumpkin Dodge", spec: { kind: "procedural", builder: "pumpkin", variant: 1 } },
	{ level: 30, id: "pumpkin_copter", icon: "🚁", moveMode: "fly", voiceType: "drone", targetHeight: 0.58, defaultName: "Propeller Pumpkin Copter", source: "Revive Copter", spec: { kind: "glb", url: "/models/accessories/revive_pumpkin_copter.glb" } },
	{ level: 31, id: "nuruling_1", icon: "🌱", moveMode: "bounce", voiceType: "slime", targetHeight: 0.55, defaultName: "Sprout NuruLing (Tier 1)", source: "NuruLing Busters", spec: { kind: "procedural", builder: "nuruling", tier: 1 } },
	{ level: 32, id: "nuruling_2", icon: "🟠", moveMode: "bounce", voiceType: "slime", targetHeight: 0.58, defaultName: "Amber NuruLing (Tier 2)", source: "NuruLing Busters", spec: { kind: "procedural", builder: "nuruling", tier: 2 } },
	{ level: 33, id: "nuruling_3", icon: "🟣", moveMode: "bounce", voiceType: "slime", targetHeight: 0.64, defaultName: "Horned NuruLing (Tier 3)", source: "NuruLing Busters", spec: { kind: "procedural", builder: "nuruling", tier: 3 } },
	{ level: 34, id: "nuruling_4", icon: "🔵", moveMode: "bounce", voiceType: "slime", targetHeight: 0.70, defaultName: "Royal Boss NuruLing (Tier 4)", source: "NuruLing Sweep", spec: { kind: "procedural", builder: "nuruling", tier: 4 } },
	{ level: 35, id: "nuruling_drone", icon: "🚀", moveMode: "fly", voiceType: "drone", targetHeight: 0.50, defaultName: "Homing NuruLing Torpedo", source: "Pumpkin Racing", spec: { kind: "procedural", builder: "nurulingDrone" } },
	{ level: 36, id: "hw_bat", icon: "🦇", moveMode: "fly", voiceType: "ghost", targetHeight: 0.52, defaultName: "Halloween Vampire Bat", source: "Halloween Town", spec: { kind: "glb", url: "/models/halloween-town/bat.glb" } },
	{ level: 37, id: "hw_coffin", icon: "⚰️", moveMode: "bounce", voiceType: "ghost", targetHeight: 0.66, defaultName: "Hopping Spooky Coffin", source: "Halloween Town", spec: { kind: "glb", url: "/models/halloween-town/coffin.glb" } },
	{ level: 38, id: "hw_pumpkin_tree", icon: "🌳", moveMode: "bounce", voiceType: "ghost", targetHeight: 0.75, defaultName: "Haunted Pumpkin Tree", source: "Halloween Town", spec: { kind: "glb", url: "/models/halloween-town/tree-pumpkin.glb" } },
	{ level: 39, id: "hw_zombie", icon: "🧟", moveMode: "bounce", voiceType: "ghost", targetHeight: 0.72, defaultName: "Chibi Halloween Zombie", source: "Halloween Town", spec: { kind: "glb", url: "/models/halloween-town/zombie.glb" } },
	{ level: 40, id: "hw_dracula", icon: "🧛", moveMode: "fly", voiceType: "ghost", targetHeight: 0.76, defaultName: "Count Chibi Dracula", source: "Halloween Town", spec: { kind: "glb", url: "/models/halloween-town/dracula.glb" } },

	// --- TIER 3: LV 41-60 (ELEMENTAL FAIRIES, FROGS, WISPS & GHOST VILLAGE ODDITIES) ---
	{ level: 41, id: "mon_1001", icon: "🧚", moveMode: "fly", voiceType: "fairy", targetHeight: 0.55, monsterId: 1001, defaultName: "Forest Fairy", source: "Sunbreeze Forest", spec: { kind: "monster", monsterId: 1001 } },
	{ level: 42, id: "mon_1002", icon: "🌿", moveMode: "fly", voiceType: "fairy", targetHeight: 0.60, monsterId: 1002, defaultName: "Sprout Fairy", source: "Sunbreeze Forest", spec: { kind: "monster", monsterId: 1002 } },
	{ level: 43, id: "mon_1012", icon: "💧", moveMode: "fly", voiceType: "fairy", targetHeight: 0.55, monsterId: 1012, defaultName: "Dew Fairy", source: "Sunbreeze Forest", spec: { kind: "monster", monsterId: 1012 } },
	{ level: 44, id: "mon_1013", icon: "🌻", moveMode: "fly", voiceType: "fairy", targetHeight: 0.60, monsterId: 1013, defaultName: "Sunbloom Fairy", source: "Sunbreeze Forest", spec: { kind: "monster", monsterId: 1013 } },
	{ level: 45, id: "mon_1006", icon: "🐸", moveMode: "bounce", voiceType: "slime", targetHeight: 0.58, monsterId: 1006, defaultName: "Marsh Toad Familiar", source: "Witch Marsh", spec: { kind: "monster", monsterId: 1006 } },
	{ level: 46, id: "mon_1017", icon: "🍀", moveMode: "bounce", voiceType: "slime", targetHeight: 0.58, monsterId: 1017, defaultName: "Mossback Toad", source: "Witch Marsh", spec: { kind: "monster", monsterId: 1017 } },
	{ level: 47, id: "mon_1008", icon: "✨", moveMode: "fly", voiceType: "ghost", targetHeight: 0.55, monsterId: 1008, defaultName: "Moonlight Will-o'-the-Wisp", source: "Witch Marsh", spec: { kind: "monster", monsterId: 1008 } },
	{ level: 48, id: "mon_1024", icon: "🔥", moveMode: "fly", voiceType: "ghost", targetHeight: 0.55, monsterId: 1024, defaultName: "Ember Will-o'-the-Wisp", source: "Ember Ridge", spec: { kind: "monster", monsterId: 1024 } },
	{ level: 49, id: "mon_1031", icon: "❄️", moveMode: "fly", voiceType: "ghost", targetHeight: 0.55, monsterId: 1031, defaultName: "Frost Will-o'-the-Wisp", source: "Frostfield", spec: { kind: "monster", monsterId: 1031 } },
	{ level: 50, id: "mon_1029", icon: "❄️", moveMode: "fly", voiceType: "fairy", targetHeight: 0.62, monsterId: 1029, defaultName: "Snowflower Fairy", source: "Frostfield", spec: { kind: "monster", monsterId: 1029 } },
	{ level: 51, id: "mon_1301", icon: "🏮", moveMode: "fly", voiceType: "ghost", targetHeight: 0.64, monsterId: 1301, defaultName: "Prank Lantern", source: "Ghost Village", spec: { kind: "monster", monsterId: 1301 } },
	{ level: 52, id: "mon_1302", icon: "✉️", moveMode: "fly", voiceType: "ghost", targetHeight: 0.66, monsterId: 1302, defaultName: "Mail Ghost", source: "Ghost Village", spec: { kind: "monster", monsterId: 1302 } },
	{ level: 53, id: "mon_1303", icon: "💧", moveMode: "bounce", voiceType: "slime", targetHeight: 0.60, monsterId: 1303, defaultName: "Puddle Jelly", source: "Ghost Village", spec: { kind: "monster", monsterId: 1303 } },
	{ level: 54, id: "mon_1305", icon: "🦇", moveMode: "fly", voiceType: "ghost", targetHeight: 0.64, monsterId: 1305, defaultName: "Paper Lantern Bat", source: "Ghost Village", spec: { kind: "monster", monsterId: 1305 } },
	{ level: 55, id: "mon_1306", icon: "🦅", moveMode: "fly", voiceType: "ghost", targetHeight: 0.65, monsterId: 1306, defaultName: "Straw Hat Crow", source: "Ghost Village", spec: { kind: "monster", monsterId: 1306 } },
	{ level: 56, id: "mon_1309", icon: "☂️", moveMode: "fly", voiceType: "ghost", targetHeight: 0.70, monsterId: 1309, defaultName: "Umbrella Ghost", source: "Ghost Village", spec: { kind: "monster", monsterId: 1309 } },
	{ level: 57, id: "mon_1310", icon: "🐸", moveMode: "bounce", voiceType: "slime", targetHeight: 0.62, monsterId: 1310, defaultName: "Crybaby Toad", source: "Ghost Village", spec: { kind: "monster", monsterId: 1310 } },
	{ level: 58, id: "mon_1316", icon: "📷", moveMode: "fly", voiceType: "drone", targetHeight: 0.64, monsterId: 1316, defaultName: "Prank Camera", source: "Ghost Village", spec: { kind: "monster", monsterId: 1316 } },
	{ level: 59, id: "mon_1322", icon: "🎭", moveMode: "fly", voiceType: "ghost", targetHeight: 0.66, monsterId: 1322, defaultName: "Mask Ghost", source: "Ghost Village", spec: { kind: "monster", monsterId: 1322 } },
	{ level: 60, id: "mon_1329", icon: "🐱", moveMode: "bounce", voiceType: "beast", targetHeight: 0.64, monsterId: 1329, defaultName: "Rooftop Cat", source: "Ghost Village", spec: { kind: "monster", monsterId: 1329 } },

	// --- TIER 4: LV 61-80 (CRITTERS, BEASTS, RAID 6 PIGLET, RC VEHICLES & DRONES) ---
	{ level: 61, id: "mon_1334", icon: "🐦", moveMode: "fly", voiceType: "fairy", targetHeight: 0.60, monsterId: 1334, defaultName: "Rooftop Pigeon", source: "Ghost Village", spec: { kind: "monster", monsterId: 1334 } },
	{ level: 62, id: "mon_1336", icon: "🌕", moveMode: "bounce", voiceType: "slime", targetHeight: 0.62, monsterId: 1336, defaultName: "Full-Moon Jelly", source: "Ghost Village", spec: { kind: "monster", monsterId: 1336 } },
	{ level: 63, id: "mon_1337", icon: "🌟", moveMode: "bounce", voiceType: "ghost", targetHeight: 0.66, monsterId: 1337, defaultName: "Starlight Goblin", source: "Ghost Village", spec: { kind: "monster", monsterId: 1337 } },
	{ level: 64, id: "mon_1338", icon: "🐑", moveMode: "bounce", voiceType: "beast", targetHeight: 0.66, monsterId: 1338, defaultName: "Fluffy Mist Sheep", source: "Ghost Village", spec: { kind: "monster", monsterId: 1338 } },
	{ level: 65, id: "mon_1340", icon: "🕊️", moveMode: "fly", voiceType: "fairy", targetHeight: 0.68, monsterId: 1340, defaultName: "Lantern Bird", source: "Ghost Village", spec: { kind: "monster", monsterId: 1340 } },
	{ level: 66, id: "mon_1207", icon: "🐈", moveMode: "bounce", voiceType: "beast", targetHeight: 0.64, monsterId: 1207, defaultName: "Grass Lynx", source: "Beastfolk Plains", spec: { kind: "monster", monsterId: 1207 } },
	{ level: 67, id: "mon_1212", icon: "🦡", moveMode: "bounce", voiceType: "beast", targetHeight: 0.62, monsterId: 1212, defaultName: "Bristlefur Badger", source: "Beastfolk Plains", spec: { kind: "monster", monsterId: 1212 } },
	{ level: 68, id: "mon_1215", icon: "🐆", moveMode: "bounce", voiceType: "beast", targetHeight: 0.66, monsterId: 1215, defaultName: "Shadow Panther", source: "Beastfolk Plains", spec: { kind: "monster", monsterId: 1215 } },
	{ level: 69, id: "mon_1105", icon: "🐺", moveMode: "bounce", voiceType: "beast", targetHeight: 0.68, monsterId: 1105, defaultName: "Twilight Wolfkin", source: "Monatium Outskirts", spec: { kind: "monster", monsterId: 1105 } },
	{ level: 70, id: "raid6_piglet", icon: "🐷", moveMode: "bounce", voiceType: "piglet", targetHeight: 0.62, defaultName: "Baby Tusk Piglet", source: "Raid 6 (Old Forest)", spec: { kind: "monster", monsterId: 1245, scale: 0.85, fallbackGlbUrl: "/models/raids/raid6/boar-calf-1245-v01.glb" } },
	{ level: 71, id: "burger_sedan", icon: "🚗", moveMode: "bounce", voiceType: "vehicle", targetHeight: 0.56, defaultName: "Mini Burger Sedan RC", source: "Burger Shop", spec: { kind: "glb", url: "/models/burger_shop/burger-shop-vehicles.glb", nodeName: "Vehicle_Sedan", tintHex: 0x38bdf8 } },
	{ level: 72, id: "burger_van", icon: "🚐", moveMode: "bounce", voiceType: "vehicle", targetHeight: 0.64, defaultName: "Mini Delivery Van RC", source: "Burger Shop", spec: { kind: "glb", url: "/models/burger_shop/burger-shop-vehicles.glb", nodeName: "Vehicle_Van", tintHex: 0xfbbf24 } },
	{ level: 73, id: "mini_pumpkin_cart", icon: "🎃", moveMode: "bounce", voiceType: "vehicle", targetHeight: 0.60, defaultName: "Mini Pumpkin Carriage", source: "Mount Pet", spec: { kind: "procedural", builder: "pumpkinCart" } },
	{ level: 74, id: "mini_police_car", icon: "🚓", moveMode: "bounce", voiceType: "vehicle", targetHeight: 0.60, defaultName: "Chibi Police Cruiser", source: "Mount Pet", spec: { kind: "procedural", builder: "policeCar" } },
	{ level: 75, id: "racer_rocket_kart", icon: "🏎️", moveMode: "bounce", voiceType: "vehicle", targetHeight: 0.64, defaultName: "Mini Rocket Kart", source: "Pumpkin Racing", spec: { kind: "glb", url: "/models/racing/racer_rocket.glb" } },
	{ level: 76, id: "mon_1107", icon: "🛸", moveMode: "fly", voiceType: "drone", targetHeight: 0.58, monsterId: 1107, defaultName: "Monatium Scout Drone", source: "Monatium Field", spec: { kind: "monster", monsterId: 1107 } },
	{ level: 77, id: "mon_1113", icon: "🤖", moveMode: "bounce", voiceType: "drone", targetHeight: 0.62, monsterId: 1113, defaultName: "Welding Spark Impbot", source: "Monatium Factory", spec: { kind: "monster", monsterId: 1113 } },
	{ level: 78, id: "mon_1128", icon: "🕷️", moveMode: "bounce", voiceType: "drone", targetHeight: 0.58, monsterId: 1128, defaultName: "Coil Spiderbot", source: "Monatium Factory", spec: { kind: "monster", monsterId: 1128 } },
	{ level: 79, id: "mon_1133", icon: "🌋", moveMode: "bounce", voiceType: "slime", targetHeight: 0.62, monsterId: 1133, defaultName: "Molten Slimecore", source: "Monatium Core", spec: { kind: "monster", monsterId: 1133 } },
	{ level: 80, id: "mon_1134", icon: "👁️", moveMode: "fly", voiceType: "drone", targetHeight: 0.62, monsterId: 1134, defaultName: "Watcher Eye Lens", source: "Monatium Core", spec: { kind: "monster", monsterId: 1134 } },

	// --- TIER 5: LV 81-100 (SPEAKOV, TRAINS, DRAGONS, RAID BOSSES, CHIBI NPCS & BATTLECRUISER) ---
	{ level: 81, id: "speakov_rifle", icon: "🔫", moveMode: "fly", voiceType: "drone", targetHeight: 0.55, defaultName: "Floating Tactical Rifle", source: "Speakov", spec: { kind: "glb", url: "/models/speakov/weapon-rifle.glb", yawOffset: Math.PI } },
	{ level: 82, id: "speakov_raider", icon: "🎖️", moveMode: "bounce", voiceType: "drone", targetHeight: 0.72, defaultName: "Mini Speakov Raider", source: "Speakov", spec: { kind: "glb", url: "/models/speakov/raider-assault.glb", yawOffset: Math.PI } },
	{ level: 83, id: "speakov_commander", icon: "🎖️", moveMode: "bounce", voiceType: "drone", targetHeight: 0.75, defaultName: "Mini Raider Commander", source: "Speakov", spec: { kind: "glb", url: "/models/speakov/raider-commander.glb", yawOffset: Math.PI } },
	{ level: 84, id: "mini_town_train", icon: "🚂", moveMode: "bounce", voiceType: "vehicle", targetHeight: 0.68, defaultName: "Mini Worldtree Train", source: "Town Train", spec: { kind: "glb", url: "/models/town-train/worldtree-town-train.glb" } },
	{ level: 85, id: "mini_santa_sleigh", icon: "🛷", moveMode: "fly", voiceType: "fairy", targetHeight: 0.68, defaultName: "Flying Santa Sleigh", source: "Winter Town", spec: { kind: "glb", url: "/models/winter-town/santa-sleigh-set.glb" } },
	{ level: 86, id: "mini_transport_drone", icon: "🚁", moveMode: "fly", voiceType: "drone", targetHeight: 0.72, defaultName: "Monatium Quadcopter Drone", source: "Mount Pet", spec: { kind: "procedural", builder: "transportDrone" } },
	{ level: 87, id: "raid8_crystal", icon: "🔮", moveMode: "fly", voiceType: "boss", targetHeight: 0.76, defaultName: "Floating Seal Crystal", source: "Raid 8 (Seal Dome)", spec: { kind: "glb", url: "/models/raids/raid8/seal-crystal-1341-v01.glb" } },
	{ level: 88, id: "mon_1091", icon: "🐲", moveMode: "fly", voiceType: "boss", targetHeight: 0.72, monsterId: 1091, defaultName: "Young Dragon", source: "Dragon Ridge", spec: { kind: "monster", monsterId: 1091 } },
	{ level: 89, id: "mon_1038", icon: "🔥", moveMode: "fly", voiceType: "boss", targetHeight: 0.74, monsterId: 1038, defaultName: "Ember Hatchling Dragon", source: "Ember Ridge", spec: { kind: "monster", monsterId: 1038 } },
	{ level: 90, id: "mecha_pumpkin", icon: "🎃", moveMode: "fly", voiceType: "drone", targetHeight: 0.72, defaultName: "Mecha Pumpkin Attack Drone", source: "Raid Companion", spec: { kind: "procedural", builder: "mechaPumpkin" } },
	{ level: 90, id: "chibi_kommy", isExtraReward: true, icon: "💤", moveMode: "bounce", voiceType: "npc", targetHeight: 0.78, defaultName: "Mini Sleepy Kommy", source: "Lv.90 Bonus NPC", spec: { kind: "character", charType: "kommy" } },
	{ level: 91, id: "mon_1130", icon: "⚡", moveMode: "fly", voiceType: "boss", targetHeight: 0.78, monsterId: 1130, defaultName: "Thundercloud Wyvern", source: "Thunder Pylon", spec: { kind: "monster", monsterId: 1130 } },
	{ level: 92, id: "mon_1093", icon: "🐉", moveMode: "fly", voiceType: "boss", targetHeight: 0.82, monsterId: 1093, defaultName: "Dragonscale Guardian", source: "Raid Boss", spec: { kind: "monster", monsterId: 1093 } },
	{ level: 93, id: "mon_1099", icon: "🌋", moveMode: "fly", voiceType: "boss", targetHeight: 0.85, monsterId: 1099, defaultName: "Ember Dragonscale Tyrant", source: "Raid Boss", spec: { kind: "monster", monsterId: 1099 } },
	{ level: 94, id: "mon_1100", icon: "👼", moveMode: "fly", voiceType: "boss", targetHeight: 0.86, monsterId: 1100, defaultName: "Dawnlight Seraph Guardian", source: "Dawn Sanctum", spec: { kind: "monster", monsterId: 1100 } },
	{ level: 95, id: "raid6_tusklord", icon: "🐗", moveMode: "bounce", voiceType: "boss", targetHeight: 0.82, defaultName: "Mini Tusk Lord Overlord", source: "Raid 6 Boss", spec: { kind: "glb", url: "/models/raids/raid6/tusklord-1299-v01.glb" } },
	{ level: 96, id: "raid8_sealmage", icon: "🧙", moveMode: "fly", voiceType: "boss", targetHeight: 0.85, defaultName: "Mini Arch-Seal Mage", source: "Raid 8 Boss", spec: { kind: "glb", url: "/models/raids/raid8/sealmage-1399-v01.glb" } },
	{ level: 97, id: "raid7_colossus", icon: "🗿", moveMode: "bounce", voiceType: "boss", targetHeight: 0.88, defaultName: "Mini Earthshaker Colossus", source: "Raid 7 Boss", spec: { kind: "glb", url: "/models/raids/raid7/earthshaker-strata-rigged-v02.glb" } },
	{ level: 98, id: "chibi_master", icon: "🕶️", moveMode: "bounce", voiceType: "npc", targetHeight: 0.78, defaultName: "Mini ??? (Master NPC)", source: "Special NPC", spec: { kind: "character", charType: "masternpc" } },
	{ level: 99, id: "chibi_ner", icon: "🔨", moveMode: "bounce", voiceType: "npc", targetHeight: 0.78, defaultName: "Mini Priestess Ner", source: "Special NPC", spec: { kind: "character", charType: "ner" } },
	{ level: 100, id: "battlecruiser", icon: "🚀", moveMode: "fly", voiceType: "boss", targetHeight: 0.95, defaultName: "Galactic Battlecruiser Flagship", source: "Lv.100 Mythic Flagship", spec: { kind: "glb", url: "/models/battlecruiser/battlecruiser.opt.glb", isHorizontalShip: true } },

	// --- EXPANSION PETS (APPENDED TO PRESERVE CODES 1..101 FOR MULTIPLAYER SYNC) ---
	{ level: 15, id: "snowman_round_glasses", icon: "👓", moveMode: "fly", voiceType: "fairy", targetHeight: 0.48, defaultName: "Round Snowman Glasses", source: "Winter Snowman", spec: { kind: "glb", url: "/models/snowman/prop-round-glasses.glb" } },
	{ level: 16, id: "snowman_earmuffs", icon: "🎧", moveMode: "fly", voiceType: "fairy", targetHeight: 0.50, defaultName: "Cozy Winter Earmuffs", source: "Winter Snowman", spec: { kind: "glb", url: "/models/snowman/prop-earmuffs.glb" } },
	{ level: 17, id: "snowman_ski_goggles", icon: "🥽", moveMode: "fly", voiceType: "fairy", targetHeight: 0.48, defaultName: "Alpine Ski Goggles", source: "Winter Snowman", spec: { kind: "glb", url: "/models/snowman/prop-ski-goggles.glb" } },
	{ level: 18, id: "snowman_bucket_hat", icon: "👒", moveMode: "bounce", voiceType: "slime", targetHeight: 0.50, defaultName: "Cozy Bucket Hat", source: "Winter Snowman", spec: { kind: "glb", url: "/models/snowman/prop-bucket-hat.glb" } },
	{ level: 19, id: "snowman_pom_beanie", icon: "🧶", moveMode: "bounce", voiceType: "slime", targetHeight: 0.52, defaultName: "Pom-Pom Knit Beanie", source: "Winter Snowman", spec: { kind: "glb", url: "/models/snowman/prop-pom-beanie.glb" } },
	{ level: 20, id: "snowman_shovel", icon: "⛏️", moveMode: "fly", voiceType: "drone", targetHeight: 0.62, defaultName: "Winter Snow Shovel", source: "Winter Snowman", spec: { kind: "glb", url: "/models/snowman/prop-snow-shovel.glb" } },
	{ level: 21, id: "snowman_gift_box", icon: "🎁", moveMode: "bounce", voiceType: "fairy", targetHeight: 0.54, defaultName: "Snowman Gift Box", source: "Winter Snowman", spec: { kind: "glb", url: "/models/snowman/prop-gift-box.glb" } },
	{ level: 22, id: "snowman_candy_cane", icon: "🍬", moveMode: "fly", voiceType: "food", targetHeight: 0.60, defaultName: "Giant Candy Cane", source: "Winter Snowman", spec: { kind: "glb", url: "/models/snowman/prop-candy-cane.glb" } },
	{ level: 23, id: "snowman_cocoa_mug", icon: "☕", moveMode: "bounce", voiceType: "food", targetHeight: 0.52, defaultName: "Steaming Hot Cocoa Mug", source: "Winter Snowman", spec: { kind: "glb", url: "/models/snowman/prop-cocoa-mug.glb", pitchOffset: Math.PI / 2, keepUpright: true } },
	{ level: 24, id: "snowman_antler_band", icon: "🦌", moveMode: "fly", voiceType: "beast", targetHeight: 0.54, defaultName: "Reindeer Antler Headband", source: "Winter Snowman", spec: { kind: "glb", url: "/models/snowman/prop-antler-headband.glb" } },
	{ level: 25, id: "snowman_santa_hat", icon: "🎅", moveMode: "bounce", voiceType: "fairy", targetHeight: 0.54, defaultName: "Plush Santa Hat", source: "Winter Snowman", spec: { kind: "glb", url: "/models/snowman/prop-santa-hat.glb" } },
	{ level: 26, id: "snowman_silk_hat", icon: "🎩", moveMode: "bounce", voiceType: "fairy", targetHeight: 0.54, defaultName: "Gentleman Silk Top Hat", source: "Winter Snowman", spec: { kind: "glb", url: "/models/snowman/prop-silk-hat.glb" } },
	{ level: 27, id: "snowman_top_star", icon: "🌟", moveMode: "fly", voiceType: "fairy", targetHeight: 0.56, defaultName: "Golden Tree Topper Star", source: "Winter Snowman", spec: { kind: "glb", url: "/models/snowman/prop-top-star.glb" } },
	{ level: 28, id: "winter_feed_bucket", icon: "🧺", moveMode: "bounce", voiceType: "food", targetHeight: 0.54, defaultName: "Reindeer Feed Bucket", source: "Winter Town", spec: { kind: "glb", url: "/models/winter-town/feed-bucket.glb" } },
	{ level: 29, id: "maid_cleaning_rag", icon: "🧽", moveMode: "fly", voiceType: "fairy", targetHeight: 0.28, defaultName: "Floating Maid Rag", source: "Maid Speaki", spec: { kind: "glb", url: "/models/speaki_Maid/emote/rag_maid.glb", sizeByLongestSide: true } },
	{ level: 32, id: "snowman_chickadee", icon: "🐦", moveMode: "fly", voiceType: "fairy", targetHeight: 0.52, defaultName: "Winter Chickadee Bird", source: "Winter Snowman", spec: { kind: "glb", url: "/models/snowman/prop-chickadee.glb" } },
	{ level: 35, id: "winter_fire_bowl", icon: "🔥", moveMode: "fly", voiceType: "fairy", targetHeight: 0.58, defaultName: "Glowing Winter Fire Bowl", source: "Winter Town", spec: { kind: "glb", url: "/models/winter-town/fire-bowl.glb" } },
	{ level: 38, id: "winter_fir_tree", icon: "🎄", moveMode: "bounce", voiceType: "fairy", targetHeight: 0.78, defaultName: "Decorated Holiday Fir", source: "Winter Town", spec: { kind: "glb", url: "/models/winter-town/fir-decorated.glb" } },
	{ level: 40, id: "snowman_ice_crown", icon: "👑", moveMode: "fly", voiceType: "fairy", targetHeight: 0.54, defaultName: "Crystalline Ice Crown", source: "Winter Snowman", spec: { kind: "glb", url: "/models/snowman/prop-ice-crown.glb" } },
	{ level: 42, id: "obstacle_bumper", icon: "🔴", moveMode: "bounce", voiceType: "slime", targetHeight: 0.58, defaultName: "Bouncy Obstacle Bumper", source: "Obstacle Race", spec: { kind: "glb", url: "/models/obstacle-race/props-v6/v6_bumper.glb" } },
	{ level: 45, id: "obstacle_mine", icon: "💣", moveMode: "fly", voiceType: "drone", targetHeight: 0.56, defaultName: "Spiky Obstacle Mine", source: "Obstacle Race", spec: { kind: "glb", url: "/models/obstacle-race/props-v6/v6_mine.glb" } },
	{ level: 48, id: "obstacle_oven", icon: "🔥", moveMode: "bounce", voiceType: "drone", targetHeight: 0.64, defaultName: "Mini Obstacle Oven", source: "Obstacle Race", spec: { kind: "glb", url: "/models/obstacle-race/props-v6/v6_oven.glb" } },
	{ level: 50, id: "winter_roast_cart", icon: "🌰", moveMode: "bounce", voiceType: "vehicle", targetHeight: 0.68, defaultName: "Roast Chestnut Cart", source: "Winter Town", spec: { kind: "glb", url: "/models/winter-town/roast-cart.glb" } },
	{ level: 52, id: "winter_cocoa_stall", icon: "🏪", moveMode: "bounce", voiceType: "food", targetHeight: 0.72, defaultName: "Hot Cocoa Stall", source: "Winter Town", spec: { kind: "glb", url: "/models/winter-town/cocoa-stall.glb" } },
	{ level: 54, id: "winter_frozen_fountain", icon: "⛲", moveMode: "bounce", voiceType: "fairy", targetHeight: 0.72, defaultName: "Frozen Winter Fountain", source: "Winter Town", spec: { kind: "glb", url: "/models/winter-town/frozen-fountain.glb" } },
	{ level: 55, id: "combat_helmet", icon: "🛡️", moveMode: "fly", voiceType: "drone", targetHeight: 0.56, defaultName: "Master Combat Helmet", source: "Master NPC", spec: { kind: "glb", url: "/models/masterNpc/combatHelmet.glb" } },
	{ level: 58, id: "snowman_pumpkin_hat", icon: "⛄", moveMode: "bounce", voiceType: "slime", targetHeight: 0.74, defaultName: "Pumpkin-Hat Snowman", source: "Winter Town", spec: { kind: "glb", url: "/models/winter-town/snowman-pumpkin-hat.glb" } },
	{ level: 60, id: "snowman_pumpkin_head", icon: "🎃", moveMode: "bounce", voiceType: "ghost", targetHeight: 0.76, defaultName: "Pumpkin-Head Snowman", source: "Winter Town", spec: { kind: "glb", url: "/models/winter-town/snowman-pumpkin-head.glb" } },
	{ level: 62, id: "snowman_priest", icon: "⛪", moveMode: "bounce", voiceType: "fairy", targetHeight: 0.78, defaultName: "Snowman Priest", source: "Winter Town", spec: { kind: "glb", url: "/models/winter-town/snowman-priest.glb" } },
	{ level: 64, id: "speakov_supply_ammo", icon: "📦", moveMode: "fly", voiceType: "drone", targetHeight: 0.56, defaultName: "Tactical Ammo Supply Box", source: "Speakov", spec: { kind: "glb", url: "/models/speakov/candidate-d/models/supply-ammo-d.glb", insetSupplyFrame: true } },
	{ level: 66, id: "speakov_supply_medkit", icon: "🩺", moveMode: "fly", voiceType: "drone", targetHeight: 0.56, defaultName: "Tactical Medical Kit", source: "Speakov", spec: { kind: "glb", url: "/models/speakov/candidate-d/models/supply-medical-d.glb", insetSupplyFrame: true } },
	{ level: 68, id: "speakov_supply_rescue", icon: "🚑", moveMode: "fly", voiceType: "drone", targetHeight: 0.58, defaultName: "Tactical Rescue Kit", source: "Speakov", spec: { kind: "glb", url: "/models/speakov/candidate-d/models/supply-rescue-d.glb", insetSupplyFrame: true } },
	{ level: 70, id: "classfx_stun_stars", icon: "💫", moveMode: "fly", voiceType: "fairy", targetHeight: 0.54, defaultName: "Spinning Stun Stars", source: "Class FX", spec: { kind: "glb", url: "/models/class-fx/stun-v01.glb" } },
	{ level: 71, id: "classfx_konpeito", icon: "🍬", moveMode: "fly", voiceType: "fairy", targetHeight: 0.56, defaultName: "Floating Konpeito Star", source: "Class FX", spec: { kind: "glb", url: "/models/class-fx/sc-konpeito-v01.glb" } },
	{ level: 72, id: "classfx_sprout_plant", icon: "🌿", moveMode: "bounce", voiceType: "fairy", targetHeight: 0.62, defaultName: "Magic Sprout Plant", source: "Class FX", spec: { kind: "glb", url: "/models/class-fx/cb-plant-v01.glb" } },
	{ level: 73, id: "classfx_magic_orb", icon: "🔮", moveMode: "fly", voiceType: "fairy", targetHeight: 0.58, defaultName: "Arcane Floating Orb", source: "Class FX", spec: { kind: "glb", url: "/models/class-fx/ff-orb-a-v01.glb" } },
	{ level: 74, id: "classfx_drill", icon: "🌀", moveMode: "fly", voiceType: "drone", targetHeight: 0.62, defaultName: "Turbo Spinning Drill", source: "Class FX", spec: { kind: "glb", url: "/models/class-fx/tc-drill-v01.glb" } },
	{ level: 75, id: "classfx_summon", icon: "✨", moveMode: "fly", voiceType: "fairy", targetHeight: 0.66, defaultName: "Arcane Summon Spirit", source: "Class FX", spec: { kind: "glb", url: "/models/class-fx/ff-summon-v01.glb" } },
	{ level: 76, id: "weapon_lollipop_staff", icon: "🍭", moveMode: "fly", voiceType: "fairy", targetHeight: 0.68, defaultName: "Floating Lollipop Staff", source: "Weapons", spec: { kind: "glb", url: "/models/weapons/lollipop_staff.glb" } },
	{ level: 78, id: "weapon_magic_staff", icon: "🪄", moveMode: "fly", voiceType: "fairy", targetHeight: 0.70, defaultName: "Floating Magic Staff", source: "Weapons", spec: { kind: "glb", url: "/models/weapons/magic_staff.glb" } },
	{ level: 80, id: "ranker_torch", icon: "🔥", moveMode: "fly", voiceType: "boss", targetHeight: 0.72, defaultName: "Champion Ranker Torch", source: "Ranker Podium", spec: { kind: "glb", url: "/models/ranker_podium_lite/ranker_torch.glb" } },
	{ level: 82, id: "raid6_big_boar", icon: "🐗", moveMode: "bounce", voiceType: "piglet", targetHeight: 0.72, defaultName: "Big Tusk Boar Calf", source: "Raid 6 (Old Forest)", spec: { kind: "glb", url: "/models/raids/raid6/boar-calf-big-1246-v01.glb" } },
	{ level: 84, id: "mini_winter_train", icon: "🚂", moveMode: "bounce", voiceType: "vehicle", targetHeight: 0.70, defaultName: "Mini Winter Worldtree Train", source: "Winter Town", spec: { kind: "glb", url: "/models/town-train/worldtree-town-train-winter.glb" } },
	{ level: 86, id: "mini_winter_carousel", icon: "🎠", moveMode: "bounce", voiceType: "fairy", targetHeight: 0.76, defaultName: "Mini Winter Carousel", source: "Winter Town", spec: { kind: "glb", url: "/models/carousel/worldtree-carousel-winter.glb" } },
	{ level: 88, id: "mini_winter_ferris", icon: "🎡", moveMode: "fly", voiceType: "fairy", targetHeight: 0.80, defaultName: "Mini Winter Ferris Wheel", source: "Winter Town", spec: { kind: "glb", url: "/models/ferris-wheel/worldtree-ferris-wheel-winter.glb" } },
	{ level: 89, id: "mini_santa_sleigh_flying", icon: "🛷", moveMode: "fly", voiceType: "fairy", targetHeight: 0.72, defaultName: "Soaring Santa Sleigh", source: "Winter Town", spec: { kind: "glb", url: "/models/winter-town/santa-sleigh-flying.glb" } },
	{ level: 90, id: "chibi_speaki_burger_a", icon: "🍔", moveMode: "bounce", voiceType: "npc", targetHeight: 0.76, defaultName: "Mini Burger Staff Speaki A", source: "Chibi Speaki", spec: { kind: "character", charType: "speaki_skin", fbxUrl: "/models/speaki_BurgerStaff_A/Speaki_BurgerStaff_A.fbx", bodyTexUrl: "/models/speaki_BurgerStaff_A/textures/Map_BurgerStaffBody_A.png", faceTexUrl: "/models/speaki/Map_Face.png", animUrl: "/models/speaki/animations/idle.fbx" } },
	{ level: 91, id: "chibi_speaki_burger_b", icon: "🍟", moveMode: "bounce", voiceType: "npc", targetHeight: 0.76, defaultName: "Mini Burger Staff Speaki B", source: "Chibi Speaki", spec: { kind: "character", charType: "speaki_skin", fbxUrl: "/models/speaki_BurgerStaff_B/Speaki_BurgerStaff_B.fbx", bodyTexUrl: "/models/speaki_BurgerStaff_B/textures/Map_BurgerStaffBody_B.png", faceTexUrl: "/models/speaki/Map_Face.png", animUrl: "/models/speaki/animations/idle.fbx" } },
	{ level: 92, id: "chibi_speaki_pumpkin", icon: "🎃", moveMode: "bounce", voiceType: "npc", targetHeight: 0.76, defaultName: "Mini Pumpkin Speaki", source: "Chibi Speaki", spec: { kind: "character", charType: "speaki_skin", fbxUrl: "/models/speaki_Pumpkin/Speaki_Pumpkin.fbx", bodyTexUrl: "/models/speaki_Pumpkin/textures/Map_Pumpkin.png", faceTexUrl: "/models/speaki/Map_Face.png", animUrl: "/models/speaki/animations/idle.fbx" } },
	{ level: 93, id: "chibi_speaki_witch", icon: "🧙", moveMode: "bounce", voiceType: "npc", targetHeight: 0.76, defaultName: "Mini Witch Speaki", source: "Chibi Speaki", spec: { kind: "character", charType: "speaki_skin", fbxUrl: "/models/speaki_Witch/Speaki_Witch.fbx", bodyTexUrl: "/models/speaki_Witch/textures/Map_WitchBody.png", faceTexUrl: "/models/speaki/Map_Face.png", animUrl: "/models/speaki/animations/idle.fbx" } },
	{ level: 94, id: "chibi_speaki_sheep", icon: "🐑", moveMode: "bounce", voiceType: "npc", targetHeight: 0.76, defaultName: "Mini Sheep Speaki", source: "Chibi Speaki", spec: { kind: "character", charType: "speaki_skin", fbxUrl: "/models/speaki_Sheep/Speaki_Sheep.fbx", bodyTexUrl: "/models/speaki_Sheep/textures/Map_SheepWool.png", faceTexUrl: "/models/speaki/Map_Face.png", animUrl: "/models/speaki/animations/idle.fbx" } },
	{ level: 95, id: "chibi_speaki_maid", icon: "🧹", moveMode: "bounce", voiceType: "npc", targetHeight: 0.76, defaultName: "Mini Maid Speaki", source: "Chibi Speaki", spec: { kind: "character", charType: "speaki_skin", fbxUrl: "/models/speaki_Maid/Speaki_Maid.fbx", bodyTexUrl: "/models/speaki_Maid/textures/Map_MaidBody.png", faceTexUrl: "/models/speaki/Map_Face.png", animUrl: "/models/speaki/animations/idle.fbx" } },
	{ level: 97, id: "chibi_speaki_purepumpkin", icon: "🌟", moveMode: "bounce", voiceType: "npc", targetHeight: 0.78, defaultName: "Mini Pure Pumpkin Cuayo", source: "Chibi Speaki", spec: { kind: "character", charType: "speaki_skin", fbxUrl: "/models/speaki_Purepumpkin/character/cuayo_character__COPYRIGHT_KIRBY__EXCLUSIVE_LICENSE_DANTEUK__NO_UNAUTHORIZED_USE_OR_REDISTRIBUTION.fbx", bodyTexUrl: "/models/speaki_Purepumpkin/textures/Map_PurePK.png", faceTexUrl: "/models/speaki/Map_Face.png", animUrl: "/models/speaki/animations/idle.fbx" } },
	{ level: 100, id: "raid9_taecho_root", icon: "🌳", moveMode: "bounce", voiceType: "boss", targetHeight: 0.90, defaultName: "Mini Taecho Witherroot", source: "Raid 9 Boss", spec: { kind: "glb", url: "/models/raids/raid9/taecho-root-1400-v01.glb" } },
	// Append new pets to keep the existing cosmetic sync codes stable.
	...(typeof SPKMOD_SPEAKOV_CHARACTERS === "undefined" ? [] : SPKMOD_SPEAKOV_CHARACTERS.map(character => ({
		id: character.id,
		level: character.level,
		icon: character.icon,
		moveMode: "bounce",
		targetHeight: 0.72,
		defaultName: `Mini ${character.name}`,
		source: "Speakov",
		spec: { kind: "glb", url: character.url, yawOffset: character.yawOffset, centerHorizontally: character.centerHorizontally }
	}))),
	{ level: 1, id: "melun", icon: "🍈", moveMode: "bounce", voiceType: "food", targetHeight: 0.67,
		defaultName: "Melun", source: "Original Pet", spec: { kind: "procedural", builder: "melun" } },
	{ level: 20, id: "uni", icon: "🌹", moveMode: "bounce", voiceType: "fairy", targetHeight: 0.62,
		defaultName: "Uni", source: "Original Pet", spec: { kind: "procedural", builder: "uni" } },
	{ level: 30, id: "kidian", icon: "🐉", moveMode: "bounce", voiceType: "npc", targetHeight: 0.63,
		defaultName: "Kidian?", source: "Original Pet", spec: { kind: "procedural", builder: "kidian" } },
	{ level: 10, id: "xion", icon: "🍞", moveMode: "bounce", voiceType: "npc", targetHeight: 0.64,
		defaultName: "Xion?", source: "Original Pet", spec: { kind: "procedural", builder: "xion" } },
	{ level: 40, id: "epicon", icon: "🦄", moveMode: "bounce", voiceType: "fairy", targetHeight: 0.68,
		defaultName: "Epicon", source: "Original Pet", spec: { kind: "procedural", builder: "epicon" } },
	{ level: 50, id: "urorong", icon: "🐍", moveMode: "bounce", voiceType: "npc", targetHeight: 0.64,
		defaultName: "우로롱 (Urorong)", source: "Trickcal", spec: { kind: "procedural", builder: "urorong" } },
	// Append the new Speakov roster after all existing pets to preserve sync codes.
	...(typeof SPKMOD_SPEAKOV_NEW_CHARACTERS === "undefined" ? [] : [...SPKMOD_SPEAKOV_NEW_CHARACTERS, ...SPKMOD_SPEAKOV_ADDITIONAL_CHARACTERS].map(character => ({
		id: character.id,
		level: character.level,
		icon: character.icon,
		moveMode: "bounce",
		targetHeight: 0.72,
		defaultName: `Mini ${character.name}`,
		source: "Speakov",
		spec: { kind: "glb", url: character.url, yawOffset: character.yawOffset, centerHorizontally: character.centerHorizontally }
	})))
];

const SPKMOD_PETS_BY_ID = new Map(SPKMOD_PET_CATALOG.map(p => [p.id, p]));
const SPKMOD_PETS_BY_LEVEL = new Map();
const SPKMOD_PET_ID_TO_CODE = new Map();
const SPKMOD_PET_CODE_TO_ID = new Map();
SPKMOD_PET_CATALOG.forEach((p, idx) => {
	const code = idx + 1;
	SPKMOD_PET_ID_TO_CODE.set(p.id, code);
	SPKMOD_PET_CODE_TO_ID.set(code, p.id);
	if (!SPKMOD_PETS_BY_LEVEL.has(p.level)) {
		SPKMOD_PETS_BY_LEVEL.set(p.level, p);
	}
});
function spkmodPetIdToCode(petId) {
	if (!petId || petId === "none" || petId === "off") return 0;
	const key = String(petId).trim().toLowerCase();
	if (SPKMOD_PET_ID_TO_CODE.has(key)) return SPKMOD_PET_ID_TO_CODE.get(key);
	if (/^\d+$/.test(key)) {
		const n = Number(key);
		if (SPKMOD_PET_CODE_TO_ID.has(n)) return n;
	}
	return 0;
}
function spkmodPetCodeToId(code) {
	const n = Number(code);
	if (!Number.isInteger(n) || n <= 0) return "none";
	return SPKMOD_PET_CODE_TO_ID.get(n) || null;
}
if (typeof window !== "undefined") {
	window.spkmodPetIdToCode = spkmodPetIdToCode;
	window.spkmodPetCodeToId = spkmodPetCodeToId;
}

function spkmodGetPetDisplayName(pet) {
	if (!pet) return "";
	const lang = spkmodGetActiveLang();
	if (pet.monsterId && typeof window.i18n === "function") {
		try {
			const nativeName = window.i18n(`content.monster.${pet.monsterId}.name`);
			if (nativeName && !nativeName.startsWith("content.monster.")) {
				return nativeName;
			}
		} catch (_) {}
	}
	const tr = typeof spkmodTranslations !== "undefined" ? spkmodTranslations : null;
	return (tr && tr[lang] && tr[lang].petNames && tr[lang].petNames[pet.id])
		|| (tr && tr.en && tr.en.petNames && tr.en.petNames[pet.id])
		|| pet.defaultName
		|| pet.id;
}

function spkmodGetPlayerLevel() {
	if (typeof gameState !== "undefined" && gameState?.myStat?.level) {
		return Number(gameState.myStat.level) || 1;
	}
	return 1;
}

function spkmodIsPetLegitimatelyUnlocked(pet) {
	if (!pet) return false;
	return spkmodGetPlayerLevel() >= pet.level;
}

function spkmodIsPetUnlocked(pet) {
	if (!pet) return false;
	if (window.spkmodPetSettings.unlockAllTest) return true;
	return spkmodGetPlayerLevel() >= pet.level;
}

// ============================================================================
// 5. 3D MODEL BUILDERS (GLB, ISOLATED NATIVE MONSTER, PROCEDURAL & FBX CHAR)
// ============================================================================
const _spkmodPetGlbCache = new Map();
const _spkmodDetachedMonsterEntries = new Map();
let _spkmodMonsterPetSeq = 0;

function spkmodInstallMonsterIsolationHook() {
	if (typeof gameState === "undefined" || !gameState?.monsters?.monsters) return false;
	const map = gameState.monsters.monsters;
	if (map.__spkmodPetIsolationHooked) return true;
	map.__spkmodPetIsolationHooked = true;

	const origGet = map.get.bind(map);
	map.get = function(key) {
		const res = origGet(key);
		if (res !== undefined) return res;
		return _spkmodDetachedMonsterEntries.get(key);
	};
	return true;
}

const SPKMOD_NOOP_RAYCAST = () => {};

function spkmodDisableRaycastAndSanitize(root, hideSpritesAndRings = false) {
	if (!root || typeof root.traverse !== "function") return;
	root.traverse(obj => {
		if (!obj) return;
		if (obj.isMesh) {
			obj.raycast = SPKMOD_NOOP_RAYCAST;
			obj.frustumCulled = false;
			obj.castShadow = false;
			obj.receiveShadow = false;
			if (!obj.userData) obj.userData = {};
			obj.userData.spkmodNoShadow = true;
		}
		if (hideSpritesAndRings) {
			if (obj.isSprite || obj.type === "Sprite") {
				obj.visible = false;
			}
			// Hide ground danger/target ring added by f1/u1 (RingGeometry/CircleGeometry rotated -PI/2 on X)
			if (obj.isMesh && obj.geometry && (obj.geometry.type === "RingGeometry" || obj.geometry.type === "CircleGeometry") && Math.abs(obj.rotation.x + Math.PI / 2) < 0.05) {
				obj.visible = false;
			}
		}
	});
}

function spkmodCloneSceneWithSkins(source) {
	if (!source) return null;
	const cloneToOrig = new Map();
	const origToClone = new Map();
	const cloned = source.clone(true);

	function mapHierarchy(origNode, cloneNode) {
		cloneToOrig.set(cloneNode, origNode);
		origToClone.set(origNode, cloneNode);
		const count = origNode.children ? origNode.children.length : 0;
		for (let i = 0; i < count; i++) {
			if (origNode.children[i] && cloneNode.children[i]) {
				mapHierarchy(origNode.children[i], cloneNode.children[i]);
			}
		}
	}
	mapHierarchy(source, cloned);

	cloned.traverse(node => {
		if (!node || !node.isSkinnedMesh) return;
		const origMesh = cloneToOrig.get(node);
		if (!origMesh || !origMesh.skeleton) return;
		const origBones = origMesh.skeleton.bones || [];
		node.skeleton = origMesh.skeleton.clone();
		if (Array.isArray(origMesh.skeleton.boneInverses)) {
			node.skeleton.boneInverses = origMesh.skeleton.boneInverses.map(m => (m && typeof m.clone === "function") ? m.clone() : m);
		}
		if (origMesh.bindMatrix) node.bindMatrix.copy(origMesh.bindMatrix);
		node.skeleton.bones = origBones.map(b => origToClone.get(b) || b);
		node.bind(node.skeleton, node.bindMatrix);
		node.skeleton.update();
	});
	return cloned;
}

function spkmodComputeAnimatedMinY(root) {
	const THREE = window.THREE;
	if (!THREE || !root) return Infinity;
	root.updateMatrixWorld(true);
	let minY = Infinity;
	const v = new THREE.Vector3();
	root.traverse(obj => {
		if (!obj || !obj.isMesh || !obj.geometry || !obj.geometry.attributes?.position) return;
		if (obj.isSkinnedMesh && obj.skeleton) {
			try { obj.skeleton.update(); } catch (_) {}
		}
		const pos = obj.geometry.attributes.position;
		for (let i = 0; i < pos.count; i++) {
			if (obj.isSkinnedMesh && typeof obj.getVertexPosition === "function") {
				obj.getVertexPosition(i, v);
			} else {
				v.fromBufferAttribute(pos, i);
			}
			v.applyMatrix4(obj.matrixWorld);
			if (isFinite(v.y) && v.y < minY) minY = v.y;
		}
	});
	return minY;
}

function spkmodNormalizeObjectSize(obj, targetSize = 0.6, useMaxDim = false, { centerHorizontally = true } = {}) {
	const THREE = window.THREE;
	if (!THREE || !obj) return;
	obj.traverse(n => {
		if (n && n.isSkinnedMesh) {
			n.boundingBox = null;
			if (n.skeleton) {
				try { n.skeleton.update(); } catch (_) {}
			}
		}
	});
	obj.updateMatrixWorld(true);
	const box = new THREE.Box3().setFromObject(obj);
	const size = box.getSize(new THREE.Vector3());
	const refDim = useMaxDim ? Math.max(size.x, size.y, size.z) : (size.y > 0.01 ? size.y : Math.max(size.x, size.z));
	if (refDim > 0.001 && isFinite(refDim)) {
		const scale = Math.min(50, Math.max(0.001, targetSize / refDim));
		obj.scale.multiplyScalar(scale);
		obj.traverse(n => {
			if (n && n.isSkinnedMesh) {
				n.boundingBox = null;
				if (n.skeleton) {
					try { n.skeleton.update(); } catch (_) {}
				}
			}
		});
		obj.updateMatrixWorld(true);
		const box2 = new THREE.Box3().setFromObject(obj);
		if (centerHorizontally) {
			const center = box2.getCenter(new THREE.Vector3());
			if (isFinite(center.x)) obj.position.x -= center.x;
			if (isFinite(center.z)) obj.position.z -= center.z;
		}
		if (isFinite(box2.min.y)) obj.position.y -= box2.min.y;
		obj.updateMatrixWorld(true);
	}
}

async function spkmodLoadGlbScene(url) {
	if (_spkmodPetGlbCache.has(url)) return _spkmodPetGlbCache.get(url);
	const promise = (async () => {
		if (typeof spkmodEnsureGLTFLoader !== "function") return null;
		const GLTFLoader = await spkmodEnsureGLTFLoader();
		if (!GLTFLoader) return null;
		const loader = new GLTFLoader();
		const meshopt = (typeof _spkmodMeshoptDecoder !== "undefined" && _spkmodMeshoptDecoder) || window.THREE?.MeshoptDecoder;
		if (meshopt) {
			if (meshopt.ready) await meshopt.ready;
			loader.setMeshoptDecoder(meshopt);
		}
		const gltf = await loader.loadAsync(url);
		return gltf || null;
	})().catch(err => {
		console.warn("[SpeakiMod+ Pets] Failed to load GLB:", url, err);
		_spkmodPetGlbCache.delete(url);
		return null;
	});
	_spkmodPetGlbCache.set(url, promise);
	return promise;
}

function spkmodDrawMelunFace(ctx) {
	const ink = "#3c3f32";
	ctx.lineCap = "round";
	ctx.lineJoin = "round";
	ctx.strokeStyle = "#eaf4c7";
	ctx.lineWidth = 9;
	const rindLines = [
		[91, 69, 166, 161, 197, 305, 298, 461],
		[213, 41, 245, 139, 292, 321, 416, 423],
		[328, 55, 319, 143, 383, 220, 469, 252],
		[94, 374, 168, 320, 159, 202, 234, 71],
		[157, 438, 244, 342, 267, 183, 387, 59],
		[268, 467, 346, 385, 382, 291, 457, 179]
	];
	for (const [x, y, cx1, cy1, cx2, cy2, endX, endY] of rindLines) {
		ctx.beginPath();
		ctx.moveTo(x, y);
		ctx.bezierCurveTo(cx1, cy1, cx2, cy2, endX, endY);
		ctx.stroke();
	}

	ctx.strokeStyle = ink;
	ctx.lineWidth = 9;
	ctx.fillStyle = "#fff0e9";
	ctx.beginPath();
	ctx.moveTo(117, 264);
	ctx.bezierCurveTo(110, 207, 141, 141, 202, 123);
	ctx.bezierCurveTo(275, 101, 358, 129, 375, 194);
	ctx.bezierCurveTo(395, 275, 356, 347, 294, 357);
	ctx.bezierCurveTo(255, 363, 176, 361, 148, 337);
	ctx.quadraticCurveTo(110, 312, 117, 264);
	ctx.fill();
	ctx.stroke();

	// The melon hood and its irregular little fringe share the face's curved surface.
	ctx.fillStyle = "#e0ebd4";
	ctx.beginPath();
	ctx.moveTo(120, 232);
	ctx.bezierCurveTo(130, 181, 159, 138, 202, 123);
	ctx.bezierCurveTo(278, 101, 357, 128, 375, 194);
	ctx.quadraticCurveTo(381, 216, 380, 238);
	ctx.quadraticCurveTo(341, 235, 313, 185);
	ctx.quadraticCurveTo(297, 202, 291, 235);
	ctx.quadraticCurveTo(275, 234, 259, 213);
	ctx.quadraticCurveTo(246, 235, 228, 238);
	ctx.quadraticCurveTo(208, 237, 190, 181);
	ctx.quadraticCurveTo(144, 195, 120, 232);
	ctx.fill();
	ctx.stroke();

	ctx.lineWidth = 8;
	ctx.fillStyle = "#839478";
	for (const [x, y, angle] of [[178, 262, -0.27], [309, 264, 0.20]]) {
		ctx.beginPath();
		ctx.ellipse(x, y, 24, 12, angle, 0, Math.PI * 2);
		ctx.fill();
		ctx.stroke();
	}
	ctx.fillStyle = "#f1c9c0";
	for (const x of [155, 336]) {
		ctx.beginPath();
		ctx.ellipse(x, 287, 15, 6, 0, 0, Math.PI * 2);
		ctx.fill();
	}
	ctx.strokeStyle = "#90b9d1";
	ctx.lineWidth = 8;
	ctx.beginPath();
	ctx.moveTo(267, 298);
	ctx.quadraticCurveTo(274, 306, 270, 326);
	ctx.stroke();
	ctx.fillStyle = "#bc827e";
	ctx.strokeStyle = ink;
	ctx.beginPath();
	ctx.moveTo(217, 295);
	ctx.quadraticCurveTo(214, 313, 234, 302);
	ctx.quadraticCurveTo(248, 291, 260, 306);
	ctx.quadraticCurveTo(266, 310, 272, 300);
	ctx.quadraticCurveTo(258, 284, 241, 289);
	ctx.quadraticCurveTo(231, 297, 217, 295);
	ctx.fill();
	ctx.stroke();
}

function spkmodBuildMelun(THREE, group, targetHeight, animate = true) {
	const outline = new THREE.MeshBasicMaterial({ color: 0x383c30, side: THREE.BackSide });
	const rind = new THREE.MeshStandardMaterial({ color: 0xd0e3aa, roughness: 0.9 });
	const skin = new THREE.MeshStandardMaterial({ color: 0xffe9df, roughness: 0.88 });
	const stem = new THREE.MeshStandardMaterial({ color: 0x8e9a77, roughness: 0.9 });
	const outlinedMesh = (parent, geometry, material, x, y, z, sx = 1, sy = 1, sz = 1, outlineScale = 1.06, centerY = 0) => {
		const mesh = new THREE.Mesh(geometry, material);
		mesh.position.set(x, y, z);
		mesh.scale.set(sx, sy, sz);
		const edge = new THREE.Mesh(geometry, outline);
		edge.scale.setScalar(outlineScale);
		edge.position.y = centerY * (1 - outlineScale);
		mesh.add(edge);
		parent.add(mesh);
		return mesh;
	};

	// A shallow, rounded base and a full dome keep the costume's squat silhouette.
	const profile = new THREE.SplineCurve([
		[0, 0.12], [0.44, 0.12], [0.70, 0.16], [0.88, 0.26], [0.99, 0.47], [1.01, 0.69],
		[0.96, 0.95], [0.82, 1.22], [0.61, 1.44], [0.34, 1.59], [0.16, 1.636], [0, 1.64]
	].map(([radius, y]) => new THREE.Vector2(radius, y))).getPoints(84);
	// Preserve a monotonic profile for looking up the rind surface beneath the face.
	profile.forEach((point, index) => {
		if (index > 0) point.y = Math.max(point.y, profile[index - 1].y);
	});
	const depth = 0.76;
	const costume = new THREE.Group();
	costume.name = "melunCostume";
	group.add(costume);
	outlinedMesh(costume, new THREE.LatheGeometry(profile, 64), rind, 0, 0, 0, 1, 1, depth, 1.019, 0.82);

	const art = document.createElement("canvas");
	art.width = art.height = 512;
	const ctx = art.getContext("2d");
	if (ctx) {
		spkmodDrawMelunFace(ctx);
		const texture = new THREE.CanvasTexture(art);
		if (THREE.SRGBColorSpace) texture.colorSpace = THREE.SRGBColorSpace;
		const face = new THREE.PlaneGeometry(1.49, 1.03, 48, 36);
		const vertices = face.attributes.position;
		for (let i = 0; i < vertices.count; i++) {
			const x = vertices.getX(i) - 0.045;
			const y = vertices.getY(i) + 0.965;
			const upper = profile.findIndex(point => point.y >= y);
			const a = profile[upper - 1];
			const b = profile[upper];
			const radius = a.x + (b.x - a.x) * (y - a.y) / (b.y - a.y);
			const dome = depth * Math.sqrt(Math.max(0, radius * radius - x * x));
			vertices.setXYZ(i, x, y, dome + 0.009);
		}
		face.computeVertexNormals();
		costume.add(new THREE.Mesh(face, new THREE.MeshStandardMaterial({ map: texture, alphaTest: 0.38, roughness: 0.9, polygonOffset: true, polygonOffsetFactor: -1 })));
	}

	const stemGroup = new THREE.Group();
	stemGroup.name = "melunStem";
	stemGroup.position.set(0.19, 1.57, -0.03);
	costume.add(stemGroup);
	const round = new THREE.SphereGeometry(1, 24, 16);
	const leftTip = [-0.25, 0.33, 0.01];
	const rightTip = [0.30, 0.34, -0.04];
	const branch = new THREE.CatmullRomCurve3([leftTip, [-0.14, 0.26, 0.02], [0, 0.23, 0], [0.18, 0.27, -0.02], rightTip]
		.map(point => new THREE.Vector3(...point)));
	outlinedMesh(stemGroup, new THREE.CylinderGeometry(0.055, 0.06, 0.25, 16), stem, 0, 0.12, 0);
	outlinedMesh(stemGroup, new THREE.TubeGeometry(branch, 28, 0.055, 12), stem, 0, 0, 0, 1, 1, 1, 1.05, 0.25);
	outlinedMesh(stemGroup, round, stem, ...leftTip, 0.056, 0.055, 0.055);
	outlinedMesh(stemGroup, round, stem, ...rightTip, 0.056, 0.055, 0.055);

	for (const side of [-1, 1]) {
		const suffix = side < 0 ? "Left" : "Right";
		const arm = new THREE.Group();
		arm.name = "melunArm" + suffix;
		arm.position.set(side * 0.87, 0.87, 0.35);
		arm.rotation.z = side * 0.30;
		costume.add(arm);
		outlinedMesh(arm, round, skin, side * 0.035, -0.10, 0.038, 0.105, 0.202, 0.099);
		const foot = new THREE.Group();
		foot.name = "melunFoot" + suffix;
		foot.position.set(side * 0.49, 0.16, 0.37);
		foot.rotation.z = side * 0.15;
		costume.add(foot);
		outlinedMesh(foot, round, skin, side * 0.03, -0.043, 0.09, 0.147, 0.108, 0.206);
	}
	spkmodNormalizeObjectSize(group, targetHeight);
	if (!animate) return;

	// Opposing steps and a lagging stem echo the reference's shuffle.
	const track = (property, frames) => new THREE.NumberKeyframeTrack(property, [0, 0.20, 0.40, 0.60, 0.80], frames, THREE.InterpolateSmooth);
	const walk = new THREE.AnimationClip("Melun Shuffle", 0.8, [
		track("melunCostume.rotation[z]", [0, 0.10, 0, -0.10, 0]),
		track("melunStem.rotation[z]", [0.09, 0, -0.09, 0, 0.09]),
		track("melunArmLeft.rotation[x]", [0, -0.75, 0, 0.55, 0]),
		track("melunArmRight.rotation[x]", [0, 0.55, 0, -0.75, 0]),
		track("melunFootLeft.rotation[x]", [0, -0.52, 0, 0.30, 0]),
		track("melunFootRight.rotation[x]", [0, 0.30, 0, -0.52, 0]),
		track("melunFootLeft.position[y]", [0.16, 0.25, 0.16, 0.16, 0.16]),
		track("melunFootRight.position[y]", [0.16, 0.16, 0.16, 0.25, 0.16])
	]);
	const idle = new THREE.AnimationClip("Melun Idle", 2.8, [
		new THREE.NumberKeyframeTrack("melunCostume.scale[y]", [0, 1.4, 2.8], [1, 1.016, 1], THREE.InterpolateSmooth),
		new THREE.NumberKeyframeTrack("melunStem.rotation[z]", [0, 1.4, 2.8], [0, 0.055, 0], THREE.InterpolateSmooth)
	]);
	return { idle, walk };
}

function spkmodDrawUniFace(ctx) {
	ctx.fillStyle = "#9291aa";
	ctx.fillRect(0, 0, 512, 512);
	ctx.save();
	ctx.transform(0.96, 0, 0, 1.24, 20, -52);
	ctx.lineCap = "round";
	ctx.lineJoin = "round";
	const ink = "#252333";
	const eyes = [
		{
			outline: "M116 259 Q146 249 183 252 C181 274 178 290 169 298 Q151 304 128 301 Q119 298 116 259Z",
			iris: "M123 253 L178 251 Q178 287 152 289 Q127 289 123 253Z",
			lid: "M91 257 Q99 264 114 260 C147 250 179 241 196 256",
			lash: "M103 262 Q100 274 104 281",
			highlight: [150, 264, 9, 5]
		},
		{
			outline: "M267 257 Q298 252 331 271 Q327 293 314 308 Q292 309 269 301 Q263 289 267 257Z",
			iris: "M274 252 L327 263 Q323 295 298 296 Q272 295 274 252Z",
			lid: "M253 262 C276 242 309 250 334 266 Q346 275 358 273",
			lash: "M349 275 Q351 284 346 291",
			highlight: [294, 270, 10, 5]
		}
	];
	for (const { outline, iris, lid, lash, highlight } of eyes) {
		const eye = new Path2D(outline);
		ctx.fillStyle = "#e9e8fa";
		ctx.fill(eye);
		ctx.save();
		ctx.clip(eye);
		const blue = ctx.createLinearGradient(0, 253, 0, 294);
		blue.addColorStop(0, "#44498b");
		blue.addColorStop(0.57, "#727ed8");
		blue.addColorStop(1, "#a1aaf0");
		ctx.fillStyle = blue;
		ctx.fill(new Path2D(iris));
		ctx.fillStyle = "#fcfaff";
		ctx.beginPath();
		ctx.ellipse(...highlight, 0, 0, Math.PI * 2);
		ctx.fill();
		ctx.restore();
		ctx.strokeStyle = ink;
		ctx.lineWidth = 6.5;
		ctx.stroke(eye);
		ctx.lineWidth = 8;
		ctx.stroke(new Path2D(lid));
		ctx.lineWidth = 5.5;
		ctx.stroke(new Path2D(lash));
	}

	// The inner ends sit higher to give Uni the hesitant expression in the reference.
	ctx.fillStyle = ink;
	ctx.fill(new Path2D("M143 195 Q160 192 175 182 Q171 199 146 203 Q140 203 143 195Z"));
	ctx.fill(new Path2D("M280 185 Q290 193 311 197 Q315 201 310 205 Q288 203 281 193 Q278 189 280 185Z"));
	ctx.lineWidth = 4;
	ctx.stroke(new Path2D("M126 241 Q154 227 184 233 M274 237 Q297 230 328 247"));
	ctx.fill(new Path2D("M208 316 Q217 322 229 316 Q237 314 234 322 Q230 330 220 330 Q209 328 206 322 Q204 318 208 316Z"));

	ctx.strokeStyle = "#eba2b0";
	ctx.lineWidth = 4.5;
	ctx.stroke(new Path2D("M80 303 L86 300 M92 303 L98 300 M104 303 L110 300 M349 311 L355 308 M362 312 L368 309 M375 313 L381 310"));
	ctx.restore();
}

function spkmodBuildUni(THREE, group, targetHeight) {
	const outline = new THREE.MeshBasicMaterial({ color: 0x272534, side: THREE.BackSide });
	const bodyColor = 0x9291aa;
	const bodyMaterial = new THREE.MeshStandardMaterial({ color: bodyColor, roughness: 0.89 });
	const art = document.createElement("canvas");
	art.width = art.height = 512;
	const ctx = art.getContext("2d");
	let faceMaterial = bodyMaterial;
	if (ctx) {
		spkmodDrawUniFace(ctx);
		const texture = new THREE.CanvasTexture(art);
		if (THREE.SRGBColorSpace) texture.colorSpace = THREE.SRGBColorSpace;
		faceMaterial = new THREE.MeshStandardMaterial({ map: texture, roughness: 0.89 });
	}

	// Sculpt the uneven urchin outline as a rounded solid with a fuller front than back.
	const centerY = 0.77;
	const outlinePoints = [[0.03, 1.66], [0.27, 1.32], [0.47, 1.24], [0.69, 1.32], [0.75, 1.05],
		[0.99, 0.79], [0.79, 0.59], [0.74, 0.25], [0.43, 0.29], [0.23, 0.13], [-0.04, 0.22],
		[-0.31, 0.15], [-0.48, 0.28], [-0.79, 0.32], [-0.77, 0.58], [-0.97, 0.75],
		[-0.74, 0.98], [-0.76, 1.31], [-0.38, 1.34]];
	const contour = new THREE.CatmullRomCurve3(outlinePoints.map(([x, y]) => new THREE.Vector3(x, y - centerY, 0)), true, "catmullrom", 0.22);
	const samples = 114;
	const perimeter = Array.from({ length: samples }, (_, i) => contour.getPoint(i / samples));
	const profile = [[0, 0.35], [0.46, 0.35], [0.72, 0.343], [0.90, 0.26], [0.98, 0.12],
		[1, 0], [0.98, -0.09], [0.88, -0.19], [0.65, -0.27], [0.33, -0.30], [0, -0.31]];
	const vertices = [], uv = [], indices = [];
	for (const [radius, z] of profile) {
		for (const point of perimeter) {
			const x = radius * point.x;
			const y = centerY + radius * point.y;
			const dome = z > 0 ? 0.12 * (x * x + (y - centerY) ** 2) * (1 - radius ** 3) : 0;
			vertices.push(x, y, z - dome);
			uv.push((x + 1) * 0.5, y / 1.69);
		}
	}
	for (let ring = 0; ring < profile.length - 1; ring++) {
		for (let i = 0; i < samples; i++) {
			const a = ring * samples + i;
			const b = ring * samples + (i + 1) % samples;
			indices.push(a, b, a + samples, b, b + samples, a + samples);
		}
	}
	const geometry = new THREE.BufferGeometry();
	geometry.setAttribute("position", new THREE.Float32BufferAttribute(vertices, 3));
	geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
	geometry.setIndex(indices);
	geometry.addGroup(0, 5 * samples * 6, 0);
	geometry.addGroup(5 * samples * 6, 5 * samples * 6, 1);
	geometry.computeVertexNormals();
	// Keep the center of the face softly lit while preserving the ridges on the tips.
	const normals = geometry.attributes.normal;
	const surfaceNormal = new THREE.Vector3();
	const smoothNormal = new THREE.Vector3();
	for (let ring = 0; ring < 4; ring++) {
		const weight = [1, 1, 0.86, 0.28][ring];
		for (let i = ring * samples; i < (ring + 1) * samples; i++) {
			const x = vertices[i * 3];
			const y = vertices[i * 3 + 1] - centerY;
			smoothNormal.set(0.21 * x, 0.21 * y, 1).normalize();
			surfaceNormal.fromBufferAttribute(normals, i).lerp(smoothNormal, weight).normalize();
			normals.setXYZ(i, surfaceNormal.x, surfaceNormal.y, surfaceNormal.z);
		}
	}
	group.add(new THREE.Mesh(geometry, [faceMaterial, bodyMaterial]));
	const bodyEdge = new THREE.Mesh(geometry, [outline, outline]);
	bodyEdge.scale.set(1.024, 1.024, 1.018);
	bodyEdge.position.y = centerY * (1 - bodyEdge.scale.y);
	group.add(bodyEdge);

	const rose = new THREE.Group();
	rose.position.set(0.55, 1.29, 0.28);
	rose.rotation.set(-0.08, 0.17, -0.16);
	rose.scale.setScalar(0.90);
	group.add(rose);
	const bevelShape = (points, depth, bevel) => {
		const shape = new THREE.Shape();
		shape.moveTo(...points[0]);
		for (const point of points.slice(1)) shape.lineTo(...point);
		shape.closePath();
		return new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 2, steps: 1 });
	};
	const ribbon = new THREE.MeshStandardMaterial({ color: 0x252532, roughness: 0.83 });
	for (const points of [[[-0.04, -0.04], [0.06, -0.12], [-0.09, -0.50], [-0.15, -0.39], [-0.24, -0.40]],
		[[0.024, -0.07], [0.12, -0.08], [0.24, -0.44], [0.14, -0.40], [0.07, -0.48]]]) {
		const tail = new THREE.Mesh(bevelShape(points, 0.025, 0.008), ribbon);
		tail.position.z = -0.02;
		rose.add(tail);
	}
	const petalGeometry = bevelShape([[-0.089, -0.082], [0.070, -0.085], [0.119, -0.004],
		[0.101, 0.087], [0.035, 0.129], [-0.052, 0.109], [-0.112, 0.042]], 0.030, 0.017);
	const cobalt = new THREE.MeshStandardMaterial({ color: 0x4e60bf, roughness: 0.84 });
	const periwinkle = new THREE.MeshStandardMaterial({ color: 0x8290d8, roughness: 0.81 });
	const lilac = new THREE.MeshStandardMaterial({ color: 0xa8a4d2, roughness: 0.8 });
	const whorls = [
		{ count: 6, radius: 0.181, z: 0.018, scale: 1.11, twist: 0.35, material: cobalt },
		{ count: 5, radius: 0.115, z: 0.078, scale: 0.90, twist: 0.8, material: periwinkle },
		{ count: 3, radius: 0.052, z: 0.138, scale: 0.62, twist: 1.08, material: lilac }
	];
	for (const { count, radius, z, scale, twist, material } of whorls) {
		for (let i = 0; i < count; i++) {
			const angle = i * Math.PI * 2 / count + twist;
			const petal = new THREE.Mesh(petalGeometry, material);
			petal.position.set(-Math.sin(angle) * radius, Math.cos(angle) * radius, z);
			petal.rotation.set(-0.26, 0, angle, "ZXY");
			petal.scale.setScalar(scale);
			const rim = new THREE.Mesh(petalGeometry, outline);
			rim.scale.set(1.07, 1.07, 1.12);
			petal.add(rim);
			rose.add(petal);
		}
	}
	spkmodNormalizeObjectSize(group, targetHeight);
}

// Keep the eye artwork and the eyebrows on the fringe in the same reference coordinates.
const SPKMOD_KIDIAN_FACE_TRACE = { scaleX: 1.53, scaleY: 2.60, offsetX: 22, offsetY: -20 };

function spkmodDrawKidianFace(ctx) {
	ctx.fillStyle = "#f8e3dd";
	ctx.fillRect(0, 0, 512, 512);
	ctx.lineCap = "round";
	ctx.lineJoin = "round";

	for (const [x, y] of [[98, 298], [401, 307]]) {
		ctx.fillStyle = "#f1aaa2";
		ctx.beginPath();
		ctx.ellipse(x, y, 53, 61, -0.32, 0, Math.PI * 2);
		ctx.fill();
		ctx.strokeStyle = "#e89289";
		ctx.lineWidth = 5;
		ctx.beginPath();
		for (const shift of [-16, 0, 16]) {
			ctx.moveTo(x + shift + 5, y - 11);
			ctx.lineTo(x + shift - 4, y + 4);
		}
		ctx.stroke();
	}

	const { scaleX, scaleY, offsetX, offsetY } = SPKMOD_KIDIAN_FACE_TRACE;
	ctx.save();
	ctx.transform(scaleX, 0, 0, scaleY, offsetX, offsetY);
	const iris = new Path2D("M80 81 C74 91 75 104 81 115 C88 126 97 128 106 121 C116 115 120 102 119 92 Q119 85 115 81Z");
	const lid = new Path2D("M49 83 C63 75 75 72 87 71 C101 68 113 72 122 79 Q127 84 122 85 C99 81 75 80 49 83Z");
	const centerX = (256 - offsetX) / scaleX;
	for (const side of [1, -1]) {
		ctx.save();
		ctx.translate(centerX, 5);
		ctx.scale(side, 1);
		ctx.translate(-centerX, 0);
		const color = ctx.createLinearGradient(0, 81, 0, 126);
		color.addColorStop(0, "#4c4358");
		color.addColorStop(0.54, "#646579");
		color.addColorStop(0.81, "#6a7f94");
		color.addColorStop(1, "#728fad");
		ctx.fillStyle = color;
		ctx.fill(iris);
		ctx.save();
		ctx.clip(iris);
		ctx.fillStyle = "#86a8bc";
		ctx.beginPath();
		ctx.ellipse(97, 118, 11, 5, 0.14, 0, Math.PI * 2);
		ctx.fill();
		ctx.fillStyle = "#fff8f4";
		ctx.beginPath();
		ctx.ellipse(87, 97, 4.5, 6.5, 0.40, 0, Math.PI * 2);
		ctx.moveTo(82.6, 103);
		ctx.ellipse(81, 103, 1.6, 1.8, 0, 0, Math.PI * 2);
		ctx.fill();
		ctx.restore();
		ctx.strokeStyle = "#443441";
		ctx.lineWidth = 2.6;
		ctx.stroke(iris);
		ctx.fillStyle = "#483847";
		ctx.fill(lid);
		ctx.restore();
	}
	ctx.strokeStyle = "#695052";
	ctx.lineWidth = 1.8;
	ctx.stroke(new Path2D("M134 137 Q137 136 140 138"));
	ctx.restore();
}

function spkmodBuildKidian(THREE, group, targetHeight) {
	const matte = color => new THREE.MeshStandardMaterial({ color, roughness: 0.87 });
	const mane = matte(0x64586f);
	const fringe = matte(0x766a80);
	const shadowHair = matte(0x574c64);
	const horn = matte(0x453c50);
	const braid = matte(0x615365);
	const clasp = matte(0xa38365);
	const wingBone = matte(0x655058);
	const membrane = matte(0xc3a477);
	const skin = matte(0xf8e3dd);

	const mesh = (geometry, material, x = 0, y = 0, z = 0, parent = group) => {
		const model = new THREE.Mesh(geometry, material);
		model.position.set(x, y, z);
		parent.add(model);
		return model;
	};
	const round = new THREE.SphereGeometry(1, 32, 20);
	const oval = (material, x, y, z, sx, sy, sz) => {
		const model = mesh(round, material, x, y, z);
		model.scale.set(sx, sy, sz);
		return model;
	};
	oval(mane, 0, 0.76, -0.03, 1.045, 0.65, 0.83);
	oval(shadowHair, 0, 0.40, -0.12, 0.87, 0.33, 0.73);

	const art = document.createElement("canvas");
	art.width = art.height = 512;
	const ctx = art.getContext("2d");
	const faceGeometry = round.clone();
	let faceMaterial = skin;
	if (ctx) {
		spkmodDrawKidianFace(ctx);
		const texture = new THREE.CanvasTexture(art);
		if (THREE.SRGBColorSpace) texture.colorSpace = THREE.SRGBColorSpace;
		const { position, uv } = faceGeometry.attributes;
		for (let i = 0; i < position.count; i++) {
			const u = position.getZ(i) >= 0 ? (position.getX(i) + 1) * 0.5 : 0.02;
			uv.setXY(i, u, (position.getY(i) + 1) * 0.5);
		}
		faceMaterial = new THREE.MeshStandardMaterial({ map: texture, roughness: 0.87 });
	}
	const face = mesh(faceGeometry, faceMaterial, -0.012, 0.67, 0.30);
	face.scale.set(0.94, 0.535, 0.61);

	// The locks sit on the rounded forehead. Each has a beveled edge and a full back.
	const shellZ = (x, y, cx, cy, cz, sx, sy, sz) => {
		const r = 1 - ((x - cx) / sx) ** 2 - ((y - cy) / sy) ** 2;
		return cz + sz * Math.sqrt(Math.max(0, r));
	};
	const foreheadZ = (x, y) => Math.max(shellZ(x, y, -0.012, 0.67, 0.30, 0.94, 0.535, 0.61),
		shellZ(x, y, 0, 0.76, -0.03, 1.045, 0.65, 0.83));
	const locks = [];
	const lock = (material, start, curves, relief) => {
		const shape = new THREE.Shape();
		shape.moveTo(...start);
		for (const curve of curves) shape.bezierCurveTo(...curve);
		shape.closePath();
		const cut = new THREE.ExtrudeGeometry(shape, { depth: 0.028, bevelSize: 0.017, bevelThickness: 0.018, bevelSegments: 3, curveSegments: 12 });
		const source = cut.attributes.position;
		const vertices = [];
		const faceVertices = [];
		const addTriangle = (a, b, c, steps) => {
			if (steps > 0) {
				const ab = a.clone().lerp(b, 0.5);
				const bc = b.clone().lerp(c, 0.5);
				const ca = c.clone().lerp(a, 0.5);
				addTriangle(a, ab, ca, steps - 1);
				addTriangle(ab, b, bc, steps - 1);
				addTriangle(ca, bc, c, steps - 1);
				addTriangle(ab, bc, ca, steps - 1);
				return;
			}
			const isFront = a.z > 0.04 && a.z === b.z && b.z === c.z;
			for (const { x, y, z } of [a, b, c]) {
				vertices.push(x, y, foreheadZ(x, y) + relief + z);
				faceVertices.push(isFront);
			}
		};
		// Subdivide before wrapping the locks so their broad surfaces follow the forehead.
		for (let i = 0; i < source.count; i += 3) {
			addTriangle(new THREE.Vector3().fromBufferAttribute(source, i), new THREE.Vector3().fromBufferAttribute(source, i + 1),
				new THREE.Vector3().fromBufferAttribute(source, i + 2), 2);
		}
		cut.dispose();
		const geometry = new THREE.BufferGeometry();
		geometry.setAttribute("position", new THREE.Float32BufferAttribute(vertices, 3));
		geometry.computeVertexNormals();
		const normal = new THREE.Vector3();
		for (let i = 0; i < faceVertices.length; i++) {
			if (!faceVertices[i]) continue;
			const x = vertices[i * 3];
			const y = vertices[i * 3 + 1];
			normal.set(foreheadZ(x - 0.007, y) - foreheadZ(x + 0.007, y),
				foreheadZ(x, y - 0.007) - foreheadZ(x, y + 0.007), 0.014).normalize();
			geometry.attributes.normal.setXYZ(i, normal.x, normal.y, normal.z);
		}
		locks.push(mesh(geometry, material));
	};
	lock(mane, [-0.44, 1.31], [[-0.77, 1.33, -0.99, 1.13, -0.96, 0.87], [-1.02, 0.69, -0.89, 0.52, -0.82, 0.53],
		[-0.91, 0.76, -0.65, 0.83, -0.55, 0.99], [-0.46, 1.13, -0.40, 1.22, -0.44, 1.31]], 0.006);
	lock(fringe, [-0.27, 1.34], [[-0.44, 1.40, -0.68, 1.24, -0.65, 1.03], [-0.64, 0.97, -0.61, 0.92, -0.56, 0.92],
		[-0.57, 1.05, -0.38, 1.08, -0.27, 1.34]], 0.018);
	lock(fringe, [0.14, 1.36], [[-0.07, 1.45, -0.33, 1.40, -0.33, 1.12], [-0.33, 0.94, -0.24, 0.85, -0.08, 0.88],
		[-0.21, 0.99, -0.04, 1.08, 0.14, 1.36]], 0.036);
	lock(mane, [0.59, 1.29], [[0.43, 1.45, 0.11, 1.43, 0.08, 1.18], [0.06, 1.03, 0.15, 0.92, 0.31, 0.91],
		[0.23, 0.97, 0.24, 1.00, 0.24, 1.04], [0.33, 0.95, 0.44, 0.94, 0.53, 0.94], [0.47, 1.08, 0.67, 1.12, 0.59, 1.29]], 0.028);

	// Project the traced brow contours onto the modeled locks that cross the forehead.
	group.updateMatrixWorld(true);
	const { scaleX, scaleY, offsetX, offsetY } = SPKMOD_KIDIAN_FACE_TRACE;
	const ray = new THREE.Raycaster(new THREE.Vector3(), new THREE.Vector3(0, 0, -1));
	const browPoint = (u, v, lift) => {
		const x = face.position.x + face.scale.x * ((u * scaleX + offsetX) / 256 - 1);
		const y = face.position.y + face.scale.y * (1 - (v * scaleY + offsetY) / 256);
		ray.ray.origin.set(x, y, 2);
		const hits = ray.intersectObjects(locks, false);
		const z = hits[0]?.point.z ?? foreheadZ(x, y);
		return new THREE.Vector3(x, y, z + lift);
	};
	const browInk = matte(0x4b3843);
	const browFill = matte(0x716073);
	for (const [start, curves] of [
		[[99, 40], [[104, 34, 117, 32, 122, 36], [125, 40, 120, 44, 111, 44], [104, 45, 99, 44, 99, 40]]],
		[[179, 43], [[182, 38, 193, 40, 200, 46], [207, 52, 205, 56, 196, 54], [188, 53, 179, 49, 179, 43]]]
	]) {
		const shape = new THREE.Shape();
		shape.moveTo(...start);
		for (const curve of curves) shape.bezierCurveTo(...curve);
		const surface = new THREE.ShapeGeometry(shape, 7);
		const { position } = surface.attributes;
		for (let i = 0; i < position.count; i++) {
			const point = browPoint(position.getX(i), position.getY(i), 0.013);
			position.setXYZ(i, point.x, point.y, point.z);
		}
		// The reference image's Y axis points down, which reverses the face winding.
		const triangles = surface.index;
		for (let i = 0; i < triangles.count; i += 3) {
			const second = triangles.getX(i + 1);
			triangles.setX(i + 1, triangles.getX(i + 2));
			triangles.setX(i + 2, second);
		}
		surface.computeVertexNormals();
		mesh(surface, browFill);
		const loop = new THREE.CatmullRomCurve3(shape.getSpacedPoints(26).slice(0, -1).map(point => browPoint(point.x, point.y, 0.018)), true);
		mesh(new THREE.TubeGeometry(loop, 36, 0.0055, 7, true), browInk);
	}
	oval(fringe, 0.72, 0.77, 0.53, 0.25, 0.45, 0.33).rotation.z = 0.28;
	oval(mane, 0.83, 0.66, 0.23, 0.23, 0.38, 0.30).rotation.z = 0.18;

	const taper = (material, points, startRadius, endRadius) => {
		const path = new THREE.CatmullRomCurve3(points.map(point => new THREE.Vector3(...point)));
		const segments = 24;
		const sides = 12;
		const geometry = new THREE.TubeGeometry(path, segments, startRadius, sides);
		const { position } = geometry.attributes;
		const vertex = new THREE.Vector3();
		for (let ring = 0; ring <= segments; ring++) {
			const fraction = ring / segments;
			const center = path.getPointAt(fraction);
			const scale = (endRadius + (startRadius - endRadius) * (1 - fraction ** 1.48)) / startRadius;
			for (let side = 0; side <= sides; side++) {
				const i = ring * (sides + 1) + side;
				vertex.fromBufferAttribute(position, i).sub(center).multiplyScalar(scale).add(center);
				position.setXYZ(i, vertex.x, vertex.y, vertex.z);
			}
		}
		geometry.computeVertexNormals();
		mesh(geometry, material);
	};
	taper(horn, [[-0.57, 1.23, 0.20], [-0.68, 1.47, 0.18], [-0.57, 1.61, 0.15], [-0.36, 1.59, 0.18]], 0.145, 0.004);
	taper(horn, [[0.45, 1.22, 0.20], [0.64, 1.49, 0.16], [0.86, 1.56, 0.15], [1.00, 1.45, 0.19]], 0.172, 0.004);
	taper(mane, [[0.02, 1.34, 0.18], [0.065, 1.53, 0.19], [0.21, 1.54, 0.20]], 0.051, 0.003);

	for (const [x, y, z, size] of [[-0.69, 1.34, 0.29, 0.061], [-0.57, 1.31, 0.34, 0.069], [-0.44, 1.32, 0.32, 0.061],
		[0.47, 1.36, 0.34, 0.06], [0.59, 1.32, 0.36, 0.071], [0.72, 1.29, 0.32, 0.06],
		[-0.65, 1.17, 0.63, 0.046], [0.06, 1.30, 0.63, 0.035], [0.20, 1.26, 0.68, 0.059], [0.36, 1.22, 0.68, 0.037]]) {
		oval(braid, x, y, z, size, size * 0.83, size * 0.65);
	}

	for (const side of [-1, 1]) {
		oval(skin, side * 0.34, 0.18, 0.57, 0.102, 0.177, 0.133).rotation.z = side * 0.18;
		oval(skin, side * 0.62, 0.19, -0.04, 0.101, 0.148, 0.14);
		oval(clasp, side * 0.74, 0.28, 0.00, 0.13, 0.109, 0.124).rotation.z = side * 0.4;
		taper(shadowHair, [[side * 0.73, 0.23, 0.03], [side * 0.91, 0.15, -0.14],
			[side * 1.17, 0.14, -0.32], [side * 1.32, 0.18, -0.52]], 0.127, 0.003);

		const wing = new THREE.Group();
		wing.position.set(side * 0.70, 0.94, side === 1 ? -0.27 : -0.61);
		wing.rotation.y = side * 0.31;
		wing.scale.x = side;
		group.add(wing);
		const profile = new THREE.Shape();
		profile.moveTo(0, 0);
		profile.quadraticCurveTo(0.25, 0.13, 0.35, 0.36);
		profile.quadraticCurveTo(0.64, 0.36, 0.79, 0.12);
		profile.quadraticCurveTo(0.60, 0.24, 0.59, 0.005);
		profile.quadraticCurveTo(0.43, 0.13, 0.35, -0.045);
		profile.quadraticCurveTo(0.18, 0.05, 0, 0);
		mesh(new THREE.ExtrudeGeometry(profile, { depth: 0.055, bevelSize: 0.023, bevelThickness: 0.016, bevelSegments: 2 }), wingBone, 0, 0, 0, wing);
		const panels = new THREE.Shape();
		panels.moveTo(0.16, 0.035);
		panels.quadraticCurveTo(0.31, 0.15, 0.363, 0.309);
		panels.quadraticCurveTo(0.51, 0.16, 0.543, 0.058);
		panels.quadraticCurveTo(0.44, 0.109, 0.343, -0.005);
		panels.quadraticCurveTo(0.26, 0.044, 0.16, 0.035);
		const outer = new THREE.Shape();
		outer.moveTo(0.409, 0.308);
		outer.quadraticCurveTo(0.57, 0.29, 0.712, 0.174);
		outer.quadraticCurveTo(0.593, 0.199, 0.572, 0.072);
		outer.quadraticCurveTo(0.526, 0.198, 0.409, 0.308);
		mesh(new THREE.ShapeGeometry([panels, outer]), membrane, 0, 0, 0.075, wing);
	}
	taper(mane, [[0.32, 0.31, -0.50], [0.70, 0.23, -0.79], [1.01, 0.27, -0.99], [1.18, 0.42, -1.02]], 0.119, 0.052);
	taper(skin, [[1.09, 0.35, -1.00], [1.21, 0.43, -1.02], [1.38, 0.55, -0.99]], 0.082, 0.003);
	spkmodNormalizeObjectSize(group, targetHeight);
}

function spkmodBuildXion(THREE, group, targetHeight) {
	// Keep the illustration in its original 944px coordinate space so the tilt and spacing survive the transfer.
	const size = 944;
	const unitsPerPixel = 0.003;
	const ink = "#33384f";
	const bun = [
		[7, 535], [8, 459, 34, 416, 77, 393], [114, 334, 163, 311, 221, 302],
		[271, 257, 336, 242, 394, 244], [536, 253, 709, 300, 810, 390],
		[900, 454, 932, 530, 934, 608], [939, 721, 889, 818, 794, 877],
		[712, 935, 618, 943, 490, 943], [381, 945, 280, 937, 208, 915],
		[112, 888, 45, 847, 16, 781], [-7, 712, -3, 609, 7, 535]
	];
	const head = [
		[300, 448], [344, 376, 376, 283, 420, 198], [442, 154, 477, 117, 497, 110],
		[508, 106, 518, 118, 527, 123], [536, 102, 539, 78, 554, 91],
		[562, 95, 569, 98, 575, 96], [594, 82, 607, 53, 621, 63],
		[642, 74, 647, 118, 642, 137], [669, 132, 675, 108, 706, 104],
		[735, 104, 739, 87, 758, 86], [780, 86, 791, 66, 799, 74],
		[804, 83, 800, 103, 791, 111], [808, 108, 822, 93, 830, 97],
		[839, 109, 825, 142, 803, 153], [791, 163, 788, 167, 783, 183],
		[839, 226, 888, 301, 871, 363], [863, 391, 844, 409, 827, 422],
		[822, 453, 782, 489, 754, 484], [735, 519, 710, 548, 682, 568],
		[684, 556, 687, 545, 691, 533], [669, 556, 650, 566, 638, 576],
		[656, 548, 663, 525, 671, 508], [590, 515, 486, 490, 433, 432],
		[425, 446, 409, 470, 397, 482], [390, 476, 390, 462, 388, 455],
		[379, 467, 375, 458, 376, 445], [346, 455, 322, 472, 302, 483],
		[297, 523, 315, 545, 339, 561], [355, 573, 338, 576, 311, 586],
		[296, 606, 278, 599, 267, 587], [257, 574, 275, 561, 271, 546],
		[256, 519, 268, 500, 282, 480], [282, 460, 293, 456, 300, 448]
	];

	const cutout = (contour, depth, bevel, z, sideColor, paint) => {
		const canvas = document.createElement("canvas");
		canvas.width = canvas.height = size;
		const ctx = canvas.getContext("2d");
		const material = new THREE.MeshStandardMaterial({ color: sideColor, roughness: 0.91 });
		const shape = new THREE.Shape();
		const path = new Path2D();
		const [[x, y], ...curves] = contour;
		shape.moveTo(x, size - y);
		path.moveTo(x, y);
		for (const [ax, ay, bx, by, cx, cy] of curves) {
			shape.bezierCurveTo(ax, size - ay, bx, size - by, cx, size - cy);
			path.bezierCurveTo(ax, ay, bx, by, cx, cy);
		}
		shape.closePath();
		path.closePath();
		const geometry = new THREE.ExtrudeGeometry(shape, { depth, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 3, curveSegments: 10 });
		let front = material;
		if (ctx) {
			ctx.lineCap = "round";
			ctx.lineJoin = "round";
			paint(ctx, path);
			const map = new THREE.CanvasTexture(canvas);
			if (THREE.SRGBColorSpace) map.colorSpace = THREE.SRGBColorSpace;
			front = new THREE.MeshStandardMaterial({ map, emissiveMap: map, emissive: 0xffffff, emissiveIntensity: 0.21, roughness: 0.89 });
		}
		const { position, uv, normal } = geometry.attributes;
		geometry.clearGroups();
		let start = 0;
		let slot = normal.getZ(0) > 0.99 ? 0 : 1;
		for (let i = 0; i < position.count; i += 3) {
			const nextSlot = normal.getZ(i) > 0.99 ? 0 : 1;
			if (nextSlot !== slot) {
				geometry.addGroup(start, i - start, slot);
				start = i;
				slot = nextSlot;
			}
			for (let j = i; j < i + 3; j++) uv.setXY(j, position.getX(j) / size, position.getY(j) / size);
		}
		geometry.addGroup(start, position.count - start, slot);
		geometry.translate(-size / 2, 0, 0);
		geometry.scale(unitsPerPixel, unitsPerPixel, unitsPerPixel);
		const mesh = new THREE.Mesh(geometry, [front, material]);
		mesh.position.z = z * unitsPerPixel;
		group.add(mesh);
	};

	cutout(bun, 104, 14, 0, 0xdbad50, (ctx, path) => {
		const crumb = ctx.createRadialGradient(487, 552, 85, 490, 548, 572);
		crumb.addColorStop(0, "#ffe58b");
		crumb.addColorStop(0.75, "#f4d472");
		crumb.addColorStop(1, "#eac05d");
		ctx.fillStyle = crumb;
		ctx.fillRect(0, 0, size, size);
		ctx.save();
		ctx.clip(path);
		ctx.strokeStyle = "#dfb556";
		ctx.lineWidth = 35;
		ctx.stroke(new Path2D("M116 435 C254 522 410 650 525 824 M254 314 C436 422 639 540 751 775 M448 259 C655 352 831 475 871 669 M23 568 C137 448 292 349 446 293 M133 731 C248 560 477 418 669 383 M360 814 C457 679 630 583 845 488"));
		ctx.fillStyle = "#fff0a3";
		for (const [x, y, r] of [[234, 484, 9], [335, 622, 10], [411, 613, 14], [557, 693, 12], [658, 705, 9], [467, 799, 8], [237, 754, 10], [780, 604, 8]]) {
			ctx.beginPath();
			ctx.arc(x, y, r, 0, Math.PI * 2);
			ctx.fill();
		}
		ctx.restore();
	});

	cutout(head, 69, 8, 92, 0x4d4d70, (ctx, outline) => {
		const draw = (data, fill, line = ink, width = 6) => {
			const path = new Path2D(data);
			if (fill) { ctx.fillStyle = fill; ctx.fill(path); }
			ctx.strokeStyle = line;
			ctx.lineWidth = width;
			ctx.stroke(path);
			return path;
		};
		ctx.fillStyle = "#626285";
		ctx.fillRect(0, 0, size, size);
		draw("M302 482 C298 526 316 548 342 564 Q354 574 310 586 Q294 607 272 592 Q257 581 269 563 Q276 548 268 536 Q259 513 282 480Z", "#7185bb");
		const face = draw("M476 315 Q485 294 503 280 Q546 272 580 258 Q575 279 570 307 Q618 331 672 350 Q683 325 695 306 C720 356 738 387 776 394 C798 393 813 399 820 416 C828 452 792 485 755 487 Q724 507 672 508 C574 516 469 474 433 433 Q398 395 413 352 Q429 320 476 315Z", "#fbf7f6");
		ctx.save();
		ctx.clip(face);
		ctx.fillStyle = "#ecc7cf";
		for (const [x, y, rx, ry] of [[448, 377, 57, 58], [665, 468, 43, 58]]) {
			ctx.beginPath();
			ctx.ellipse(x, y, rx, ry, 0.27, 0, Math.PI * 2);
			ctx.fill();
		}
		draw("M435 371 L431 381 M448 378 L444 389 M462 384 L458 395 M659 466 L657 478 M672 468 L670 481", null, "#dcaebc", 4);
		ctx.restore();
		draw("M491 304 C516 286 548 294 575 325 M636 352 C661 336 689 345 708 365", null, "#343247", 7);
		draw("M477 352 C479 331 497 315 515 313 C539 310 556 332 558 354 C560 371 548 393 532 389 C521 387 516 400 501 399 C486 399 494 381 485 375 Q475 366 477 352Z", "#ce87a6", "#4a354d", 7);
		draw("M619 405 C623 383 645 360 665 363 C685 365 701 382 704 403 C709 421 690 435 667 433 Q663 451 651 447 Q643 445 643 433 C631 426 619 420 619 405Z", "#abddec", "#38445a", 7);
		ctx.fillStyle = "#fff9fc";
		ctx.fill(new Path2D("M527 329 Q529 348 541 360 Q522 360 507 379 Q510 359 495 346 Q516 347 527 329Z"));
		draw("M580 414 Q590 410 601 416 Q594 437 582 447 Q567 449 580 414Z", "#d498a4", "#ac7989", 4);
		// Long pointed side locks, wedge-shaped bangs, bow and dark folded crown.
		draw("M303 479 Q331 435 357 369 C382 304 400 259 440 224 Q471 201 500 205 Q478 229 455 252 Q508 216 555 208 L586 223 Q596 238 581 258 Q549 270 504 279 Q492 294 476 315 Q429 316 414 350 Q399 388 433 432 Q412 465 398 481 Q391 476 388 454 Q381 464 377 460 L377 446Q330 475 303 479Z", "#626285");
		draw("M579 313 Q577 289 603 256 Q582 302 587 320 Q627 343 671 350 Q693 319 717 268 Q694 318 705 336 Q712 361 724 376 Q754 336 767 274 Q751 351 724 421 Q682 514 639 575 Q670 558 691 534 Q687 553 684 568 Q729 530 754 483 Q778 437 799 400 Q824 358 826 315", "#626285");
		draw("M433 260 Q454 229 494 212 M517 254 Q535 230 555 212 M672 302 Q693 302 711 319 M751 382 Q773 329 793 286", null, "#4d4e70", 5);
		draw("M516 175 Q507 158 525 121 Q535 101 547 89 Q562 87 565 100 Q593 81 608 64 Q620 54 632 78 Q647 104 642 139 Q606 147 577 162Z", "#7386bd");
		draw("M554 92 Q574 106 590 123 Q604 140 601 151", null, "#566b9d", 5);
		draw("M586 199 Q575 185 592 157 Q615 132 642 139 Q662 130 675 115 Q690 105 714 103 Q739 97 752 87 Q776 86 793 72 Q807 74 799 99 L788 114 Q813 106 829 96 Q842 104 825 133 Q819 145 797 157 Q785 169 781 183 Q763 215 725 216 Q696 215 691 225 Q680 235 672 229 Q666 219 649 219 L619 221 Q610 204 600 199Z", "#535573");
		draw("M637 146 Q660 126 681 121 Q728 121 790 156 L784 178 Q734 149 695 147 Q651 161 637 146Z", "#464863");
		draw("M687 176 Q695 157 708 158 Q724 166 733 181 Q719 195 703 194 Q686 193 687 176Z", "#434661", ink, 5);
		ctx.strokeStyle = ink;
		ctx.lineWidth = 7;
		ctx.stroke(outline);
	});
	spkmodNormalizeObjectSize(group, targetHeight);
}

// Shared by the Garage transformation and mini pet. Reference artwork is drawn locally.
function spkmodDrawUrorongFace(ctx) {
	ctx.clearRect(0, 0, 512, 512);
	const ink = "#641e2b";
	ctx.lineCap = ctx.lineJoin = "round";
	const path = (d, fill, stroke = null, width = 5) => {
		const p = new Path2D(d);
		if (fill) { ctx.fillStyle = fill; ctx.fill(p); }
		if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = width; ctx.stroke(p); }
	};
	for (const x of [92, 420]) {
		ctx.fillStyle = "#f3b7b8";
		ctx.beginPath(); ctx.ellipse(x, 281, 48, 43, 0, 0, Math.PI * 2); ctx.fill();
		ctx.strokeStyle = "#e99a9f"; ctx.lineWidth = 3.2;
		for (const dx of [-16, 0, 16]) {
			ctx.beginPath(); ctx.moveTo(x + dx - 5, 289); ctx.lineTo(x + dx + 4, 273); ctx.stroke();
		}
	}
	// Broad sleepy ovals and narrow ivory corners, traced in the reference's burgundy ink.
	for (const [x, angle] of [[145, 0.07], [367, -0.07]]) {
		ctx.save(); ctx.translate(x, 217); ctx.rotate(angle);
		path("M-69 1 C-59 -25 -29 -35 3 -33 C36 -32 60 -18 68 2 C40 24 -38 29 -69 1Z", "#fff8f2", ink, 5);
		path("M-43 -25 C-20 -38 24 -35 42 -20 C51 -6 49 12 39 20 C16 28 -21 26 -43 16 C-49 4 -49 -14 -43 -25Z", ink);
		path("M-56 -10 Q-62 0 -53 10", null, "#fff9f3", 4);
		ctx.restore();
	}
	path("M222 270 Q224 283 239 278 Q250 291 265 277 Q279 284 280 270", null, ink, 7);
	path("M231 283 Q249 298 272 281 Q297 289 293 309 Q286 335 260 332 Q238 326 231 283Z", "#b85b71", ink, 6);
	path("M241 300 Q260 290 281 302 Q294 311 278 322 Q257 329 241 300Z", "#efa0ad");
}

function spkmodBuildUrorong(THREE, group, targetHeight, animate = true) {
	const mat = color => new THREE.MeshStandardMaterial({ color, roughness: 0.88 });
	const ivory = mat(0xfff6f0), hair = mat(0xf2f8f6), red = mat(0xb9192c);
	const gold = mat(0xd8b873), pink = mat(0xee9cab), burgundy = mat(0x702333);
	const mint = mat(0xc4e9de), seam = mat(0xbec9c8);
	const sphere = new THREE.SphereGeometry(1, 48, 32);
	const mesh = (parent, geometry, material, position, scale) => {
		const node = new THREE.Mesh(geometry, material);
		if (position) node.position.set(...position);
		if (scale) node.scale.set(...scale);
		parent.add(node); return node;
	};
	const tube = (parent, points, material, radius = 0.012, closed = false) => mesh(parent,
		new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p)), closed), Math.max(24, points.length * 2), radius, 6, closed), material);
	const surface = (columns, rows, point) => {
		const vertices = [], uv = [], indices = [];
		for (let j = 0; j <= rows; j++) for (let i = 0; i <= columns; i++) {
			vertices.push(...point(i / columns, j / rows)); uv.push(i / columns, j / rows);
			if (i < columns && j < rows) {
				const a = j * (columns + 1) + i, b = a + columns + 1;
				indices.push(a, a + 1, b, a + 1, b + 1, b);
			}
		}
		const geo = new THREE.BufferGeometry();
		geo.setAttribute("position", new THREE.Float32BufferAttribute(vertices, 3));
		geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
		geo.setIndex(indices); geo.computeVertexNormals(); return geo;
	};
	const artMaterial = draw => {
		const canvas = document.createElement("canvas"); canvas.width = canvas.height = 512;
		const ctx = canvas.getContext("2d");
		if (!ctx) return ivory;
		draw(ctx);
		const texture = new THREE.CanvasTexture(canvas);
		if (THREE.SRGBColorSpace) texture.colorSpace = THREE.SRGBColorSpace;
		return new THREE.MeshStandardMaterial({ map: texture, transparent: true, depthWrite: false,
			roughness: 0.9, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
	};
	const body = new THREE.Group(); body.name = "urorongBody"; group.add(body);
	mesh(body, sphere, hair, [0, 0.69, -0.67], [0.72, 0.68, 1.32]);
	mesh(body, sphere, red, [0, 0.14, -0.73], [0.62, 0.12, 1.24]);
	// A broad, softly flattened face and round cheeks, with a short neck above the robe.
	const head = sphere.clone(), hp = head.attributes.position;
	for (let i = 0; i < hp.count; i++) {
		const z = hp.getZ(i);
		hp.setXYZ(i, hp.getX(i) * 0.71, 1.19 + hp.getY(i) * 0.73, 0.40 + (z > 0 ? Math.pow(z, 0.55) : z) * 0.53);
	}
	head.computeVertexNormals(); mesh(body, head, ivory);
	const frontZ = (x, y) => 0.40 + 0.53 * Math.pow(Math.max(0.005, 1 - (x / 0.71) ** 2 - ((y - 1.19) / 0.73) ** 2), 0.275);
	mesh(body, surface(48, 40, (u, v) => {
		const x = (u - 0.5) * 1.30, y = 0.68 + v * 1.30;
		return [x, y, frontZ(x, y) + 0.004];
	}), artMaterial(spkmodDrawUrorongFace));

	// A single curved bob shell: the uneven hem forms the fringe and the long side locks.
	// Angle zero is the face. The sides fall vertically instead of shrinking like a sphere.
	const fringe = [[0, 1.60], [0.09, 1.53], [0.26, 1.53], [0.30, 1.61], [0.37, 1.54],
		[0.53, 1.51], [0.59, 1.63], [0.69, 1.40], [0.76, 1.04], [1.15, 0.99], [Math.PI, 0.96]];
	const hemY = angle => {
		const a = Math.abs(angle);
		for (let i = 1; i < fringe.length; i++) if (a <= fringe[i][0]) {
			const [a0, y0] = fringe[i - 1], [a1, y1] = fringe[i];
			return y0 + (y1 - y0) * (a - a0) / (a1 - a0) + (angle < -0.2 && a < 0.7 ? 0.035 : 0);
		}
		return 0.96;
	};
	const hairPoint = (angle, t, inset = 0) => {
		const theta = t * Math.acos((hemY(angle) - 1.30) / 0.75);
		const r = Math.sin(Math.min(theta, Math.PI / 2));
		return [Math.sin(angle) * (0.81 - inset) * r, 1.30 + 0.75 * Math.cos(theta),
			0.28 + Math.cos(angle) * (0.76 - inset) * r];
	};
	const hairShell = surface(160, 40, (u, v) => hairPoint((u - 0.5) * Math.PI * 2, 1 - v));
	hair.side = THREE.DoubleSide;
	mesh(body, hairShell, hair);
	// Close and softly round the cut edge of the bob.
	const hem = Array.from({ length: 161 }, (_, i) => hairPoint((i / 160 - 0.5) * Math.PI * 2, 1));
	tube(body, hem, hair, 0.024);
	for (const side of [-1, 1]) {
		const edge = [];
		for (let i = 0; i <= 15; i++) edge.push(hairPoint(side * (0.77 + i / 15 * 0.25), 1));
		tube(body, edge, seam, 0.007);
	}
	// Subtle pearly mint markings lie directly on the crown.
	for (const [angle, t, width] of [[-0.42, 0.43, 0.13], [0.18, 0.32, 0.10], [0.65, 0.50, 0.11]]) {
		const points = [[angle, t - 0.06], [angle - width, t], [angle, t + 0.06], [angle + width, t], [angle, t - 0.06]]
			.map(([a, v]) => hairPoint(a, v, -0.008));
		tube(body, points, mint, 0.012);
	}

	// Rounded open mouth with a little curled tongue; its root sits inside the drawn smile.
	const tongue = new THREE.Group(); tongue.name = "urorongTongue";
	tongue.position.set(0.036, 1.235, frontZ(0.036, 1.235) + 0.008); body.add(tongue);
	const tongueShape = new THREE.Shape();
	tongueShape.moveTo(-0.085, 0.026); tongueShape.quadraticCurveTo(-0.01, 0.002, 0.073, 0.043);
	tongueShape.bezierCurveTo(0.126, 0.036, 0.125, -0.035, 0.064, -0.065);
	tongueShape.bezierCurveTo(-0.002, -0.095, -0.065, -0.05, -0.085, 0.026);
	const tongueGeo = new THREE.ExtrudeGeometry(tongueShape, { depth: 0.023, bevelEnabled: true, bevelSize: 0.009, bevelThickness: 0.008, bevelSegments: 3, curveSegments: 16 });
	const tp = tongueGeo.attributes.position;
	for (let i = 0; i < tp.count; i++) tp.setZ(i, tp.getZ(i) + Math.max(0, -tp.getY(i)) * 0.65);
	tongueGeo.computeVertexNormals(); mesh(tongue, tongueGeo, pink);
	const tongueRim = tongueShape.getPoints(40).map(p => [p.x, p.y, 0.023 + Math.max(0, -p.y) * 0.65]);
	tube(tongue, tongueRim, burgundy, 0.006);
	tube(tongue, [[-0.048, 0.008, 0.035], [0.005, -0.021, 0.053], [0.047, -0.024, 0.057]], mat(0xd3788e), 0.005);

	// A flared collar wraps all the way around the neck, with a dipped front and red lining.
	mesh(body, sphere, red, [0, 0.38, 0.43], [0.61, 0.36, 0.48]);
	const collarPoint = (a, t, inset = 0) => {
		const top = 0.55 + 0.51 * Math.pow(Math.abs(Math.sin(a / 2)), 0.55);
		const radius = 0.62 + 0.20 * t * t - inset;
		return [Math.sin(a) * radius, 0.14 + t * (top - 0.14), 0.36 + Math.cos(a) * (radius * 0.84)];
	};
	mesh(body, surface(96, 14, (u, v) => collarPoint((u - 0.5) * Math.PI * 2, v)), hair);
	const lining = red.clone(); lining.side = THREE.DoubleSide;
	mesh(body, surface(96, 8, (u, v) => collarPoint((u - 0.5) * Math.PI * 2, 0.64 + v * 0.36, -0.007)), lining);
	tube(body, Array.from({ length: 97 }, (_, i) => collarPoint((i / 96 - 0.5) * Math.PI * 2, 1, -0.012)), hair, 0.026);
	for (const side of [-1, 1]) {
		// Curved front lapel edges and crossed red chest folds.
		tube(body, [[side * 0.53, 0.84, 0.90], [side * 0.33, 0.66, 0.99], [side * 0.06, 0.55, 1.06], [side * 0.025, 0.17, 0.89]], hair, 0.032);
		const clasp = mesh(body, new THREE.OctahedronGeometry(0.09), gold, [side * 0.47, 0.49, 0.86], [1, 1.3, 0.38]);
		mesh(clasp, sphere, red, [0, 0, 0.075], [0.043, 0.046, 0.07]);
		const tassel = new THREE.Group(); tassel.name = side < 0 ? "urorongTasselLeft" : "urorongTasselRight";
		tassel.position.set(side * 0.47, 0.40, 0.88); body.add(tassel);
		tube(tassel, [[0, 0, 0], [0, -0.07, 0.025]], red, 0.018);
		mesh(tassel, new THREE.CylinderGeometry(0.025, 0.084, 0.24, 20), red, [0, -0.18, 0.025]);
		for (let i = 0; i < 12; i++) {
			const a = i / 12 * Math.PI * 2;
			tube(tassel, [[Math.cos(a) * 0.026, -0.06, 0.025 + Math.sin(a) * 0.026],
				[Math.cos(a) * 0.084, -0.30, 0.025 + Math.sin(a) * 0.084]], mat(0xd54b50), 0.003);
		}
	}

	const tail = new THREE.Group(); tail.name = "urorongTail"; tail.position.set(0, 0.28, -1.55); body.add(tail);
	const curve = new THREE.CatmullRomCurve3([[0, 0, 0], [0.10, 0.02, -0.40], [0.24, 0.18, -0.79],
		[0.23, 0.51, -1.04], [0.10, 0.86, -1.06]].map(p => new THREE.Vector3(...p)));
	const frames = curve.computeFrenetFrames(48, false);
	mesh(tail, surface(24, 48, (u, t) => {
		const i = Math.round(t * 48), p = curve.getPointAt(t), r = 0.35 * Math.pow(1 - t, 0.72) + 0.002;
		p.addScaledVector(frames.normals[i], Math.cos(u * Math.PI * 2) * r)
			.addScaledVector(frames.binormals[i], Math.sin(u * Math.PI * 2) * r);
		return [p.x, p.y, p.z];
	}), hair);
	const ornament = artMaterial(ctx => {
		ctx.lineCap = ctx.lineJoin = "round";
		ctx.strokeStyle = "#ddc78f"; ctx.lineWidth = 9;
		for (const r of [77, 112, 148]) {
			ctx.beginPath(); ctx.moveTo(256 - r, 410); ctx.lineTo(256 - r, 246);
			ctx.bezierCurveTo(256 - r, 246 - r * 1.45, 256 + r, 246 - r * 1.45, 256 + r, 246);
			ctx.lineTo(256 + r, 410); ctx.stroke();
		}
		ctx.fillStyle = "#bc1b29";
		for (const [x, y, r] of [[161, 365, 25], [255, 287, 22], [312, 398, 27]]) {
			ctx.beginPath(); ctx.ellipse(x, y, r * 1.7, r * 0.65, 0, 0, Math.PI * 2); ctx.fill();
			ctx.beginPath(); ctx.ellipse(x + 5, y - r * 0.64, r, r * 0.84, 0, 0, Math.PI * 2); ctx.fill();
			ctx.beginPath(); ctx.ellipse(x - r, y - r * 0.3, r * 0.8, r * 0.7, 0, 0, Math.PI * 2); ctx.fill();
		}
		ctx.strokeStyle = "#bc1b29"; ctx.lineWidth = 13;
		for (const [x, y] of [[150, 131], [238, 88], [333, 125]]) {
			ctx.beginPath(); ctx.moveTo(x + 13, y - 14); ctx.lineTo(x, y); ctx.lineTo(x + 19, y + 6); ctx.stroke();
		}
	});
	for (const side of [-1, 1]) mesh(body, surface(40, 36, (u, v) => {
		const lon = -1.12 + u * 1.60, lat = -1.04 + v * 1.94;
		return [side * (0.724 * Math.cos(lon) * Math.cos(lat)), 0.69 + 0.684 * Math.sin(lat), -0.67 + 1.324 * Math.sin(lon) * Math.cos(lat)];
	}), ornament);
	spkmodNormalizeObjectSize(group, targetHeight);
	if (!animate) return;
	const clip = (name, duration, amplitude) => new THREE.AnimationClip(name, duration, [
		new THREE.NumberKeyframeTrack("urorongTail.rotation[y]", [0, duration / 4, duration / 2, duration * 3 / 4, duration], [0, amplitude, 0, -amplitude, 0], THREE.InterpolateSmooth),
		new THREE.NumberKeyframeTrack("urorongTongue.rotation[x]", [0, duration / 2, duration], [-0.08, 0.09, -0.08], THREE.InterpolateSmooth)
	]);
	return { idle: clip("Urorong Idle", 2.4, 0.08), walk: clip("Urorong Slither", 0.85, 0.24) };
}


function spkmodBuildEpiconPet(THREE, group, targetHeight) {
	const parts = [];
	// Pet instances dispose their own materials, so give them copies of the vehicle palette.
	spkmodBuildEpicon(THREE, group, parts, color => spkmodVehMat(THREE, color).clone());
	spkmodNormalizeObjectSize(group, targetHeight);
	const cycle = [0, 0.24, 0.48, 0.72, 0.96];
	const idleTracks = [];
	const walkTracks = [];
	for (const part of parts) {
		if (part.type === "wingFlap") {
			const { node, baseZ, amp, side } = part;
			const target = `${node.uuid}.rotation[z]`;
			const swing = amount => [baseZ, baseZ + side * amount, baseZ, baseZ - side * amount, baseZ];
			idleTracks.push(new THREE.NumberKeyframeTrack(target, [0, 0.45, 0.90, 1.35, 1.80], swing(amp * 0.45), THREE.InterpolateSmooth));
			walkTracks.push(new THREE.NumberKeyframeTrack(target, cycle, swing(amp), THREE.InterpolateSmooth));
		} else if (part.type === "legWalk") {
			walkTracks.push(new THREE.NumberKeyframeTrack(`${part.node.uuid}.rotation[x]`, cycle, [0, part.side * 0.4, 0, -part.side * 0.4, 0], THREE.InterpolateSmooth));
		}
	}
	return {
		idle: new THREE.AnimationClip("Epicon Idle", 1.80, idleTracks),
		walk: new THREE.AnimationClip("Epicon Walk", 0.96, walkTracks)
	};
}

function spkmodBuildProceduralPet(pet) {
	const THREE = window.THREE;
	if (!THREE) return null;
	const group = new THREE.Group();
	const bType = pet.spec?.builder || "nuruling";
	const spinningParts = [];
	const wheels = [];

	let animations;
	if (bType === "melun") {
		animations = spkmodBuildMelun(THREE, group, pet.targetHeight);
	} else if (bType === "uni") {
		spkmodBuildUni(THREE, group, pet.targetHeight);
	} else if (bType === "kidian") {
		spkmodBuildKidian(THREE, group, pet.targetHeight);
	} else if (bType === "xion") {
		spkmodBuildXion(THREE, group, pet.targetHeight);
	} else if (bType === "epicon") {
		animations = spkmodBuildEpiconPet(THREE, group, pet.targetHeight);
	} else if (bType === "urorong") {
		animations = spkmodBuildUrorong(THREE, group, pet.targetHeight);
	} else if (bType === "knife" && typeof spkmodCreateKnifeProp === "function") {
		const k = spkmodCreateKnifeProp();
		if (k) { k.position.set(0, 0.25, 0); k.scale.setScalar(2.2); group.add(k); }
	} else if (bType === "pan" && typeof spkmodCreatePanProp === "function") {
		const p = spkmodCreatePanProp();
		if (p) { p.position.set(0, 0.25, 0); p.scale.setScalar(2.0); group.add(p); }
	} else if (bType === "ladle" && typeof spkmodCreateLadleProp === "function") {
		const l = spkmodCreateLadleProp();
		if (l) { l.position.set(0, 0.25, 0); l.scale.setScalar(2.2); group.add(l); }
	} else if (bType === "tray" && typeof spkmodCreateTrayProp === "function") {
		const tr = spkmodCreateTrayProp();
		if (tr) { tr.position.set(0, 0.2, 0); tr.scale.setScalar(1.7); group.add(tr); }
	} else if (bType === "giftBox") {
		const wrap = new THREE.MeshToonMaterial({ color: 0xc62d49, emissive: 0x470d19, emissiveIntensity: 0.25 });
		const ribbon = new THREE.MeshToonMaterial({ color: 0xffd266, emissive: 0x664100, emissiveIntensity: 0.25 });
		const body = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.36, 0.44), wrap);
		body.position.y = 0.18;
		const lid = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.10, 0.48), wrap);
		lid.position.y = 0.37;
		group.add(body, lid);
		for (const yaw of [0, Math.PI / 2]) {
			const band = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.36, 0.445), ribbon);
			band.position.y = 0.18;
			band.rotation.y = yaw;
			const lidBand = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.105, 0.485), ribbon);
			lidBand.position.y = 0.37;
			lidBand.rotation.y = yaw;
			group.add(band, lidBand);
		}
		for (const side of [-1, 1]) {
			const loop = new THREE.Mesh(new THREE.TorusGeometry(0.066, 0.017, 8, 18), ribbon);
			loop.scale.y = 0.68;
			loop.rotation.z = side * 0.45;
			loop.position.set(side * 0.065, 0.464, 0);
			group.add(loop);
		}
		const knot = new THREE.Mesh(new THREE.SphereGeometry(0.031, 10, 8), ribbon);
		knot.position.y = 0.443;
		group.add(knot);
		spkmodNormalizeObjectSize(group, pet.targetHeight, true);
	} else if (bType === "soccerBall") {
		const canvas = document.createElement("canvas");
		canvas.width = 128;
		canvas.height = 64;
		const ctx = canvas.getContext("2d");
		if (ctx) {
			ctx.fillStyle = "#ffffff";
			ctx.fillRect(0, 0, 128, 64);
			ctx.fillStyle = "#27272a";
			for (let r = 0; r < 3; r++) {
				for (let c = 0; c < 6; c++) {
					const shift = r % 2 === 0 ? 0 : 0.5;
					const cx = ((c + shift + 0.5) / 6) * 128;
					const cy = ((r + 0.5) / 3) * 64;
					ctx.beginPath();
					ctx.arc(cx, cy, 7.5, 0, Math.PI * 2);
					ctx.fill();
				}
			}
		}
		const tex = new THREE.CanvasTexture(canvas);
		const rad = 0.27;
		const ball = new THREE.Mesh(new THREE.SphereGeometry(rad, 20, 14), new THREE.MeshToonMaterial({ color: 0xffffff, map: tex }));
		ball.position.y = rad;
		group.add(ball);
		wheels.push(ball);
	} else if (bType === "pumpkin") {
		const isNeon = pet.spec?.variant === 1;
		const r = 0.28;
		const geom = new THREE.SphereGeometry(r, 20, 12);
		const pos = geom.attributes.position;
		for (let i = 0; i < pos.count; i++) {
			const vx = pos.getX(i), vz = pos.getZ(i);
			const wave = 1 + 0.14 * Math.cos(Math.atan2(vz, vx) * 8);
			pos.setX(i, vx * wave);
			pos.setZ(i, vz * wave);
		}
		pos.needsUpdate = true;
		geom.computeVertexNormals();
		const bodyCol = isNeon ? 0x38ff9c : 0xff7b22;
		const bodyMat = new THREE.MeshToonMaterial({
			color: bodyCol,
			emissive: isNeon ? 0x10b981 : 0x551a00,
			emissiveIntensity: isNeon ? 0.55 : 0.15
		});
		const body = new THREE.Mesh(geom, bodyMat);
		body.scale.set(1, 0.75, 1);
		body.position.y = r * 0.75;
		group.add(body);
		const stem = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.12, r * 0.18, r * 0.38, 6), new THREE.MeshToonMaterial({ color: 0x6a8f3a }));
		stem.position.y = r * 1.45;
		stem.rotation.z = 0.2;
		group.add(stem);
		// Cute glowing eyes
		const eyeMat = new THREE.MeshBasicMaterial({ color: isNeon ? 0xfffbeb : 0x1e1b18 });
		for (const side of [-1, 1]) {
			const eye = new THREE.Mesh(new THREE.SphereGeometry(r * 0.11, 8, 6), eyeMat);
			eye.position.set(side * r * 0.34, r * 0.82, r * 0.88);
			group.add(eye);
		}
	} else if (bType === "nuruling") {
		const tier = pet.spec?.tier || 1;
		const colors = { 1: 0xceea80, 2: 0xbfeb50, 3: 0x8fe07a, 4: 0x5ac0d8 };
		const r = 0.27 + (tier - 1) * 0.03;
		const bodyMat = new THREE.MeshToonMaterial({
			color: colors[tier] || 0xceea80,
			emissive: tier >= 2 ? (colors[tier] || 0xceea80) : 0x000000,
			emissiveIntensity: (tier - 1) * 0.18
		});
		const body = new THREE.Mesh(new THREE.SphereGeometry(r, 18, 14), bodyMat);
		body.position.y = r;
		group.add(body);
		// Eyes
		const eyeMat = new THREE.MeshBasicMaterial({ color: 0x2b1f26 });
		for (const side of [-1, 1]) {
			const eye = new THREE.Mesh(new THREE.SphereGeometry(r * 0.12, 8, 6), eyeMat);
			eye.position.set(side * r * 0.35, r * 1.05, r * 0.9);
			group.add(eye);
		}
		// Rosy cheeks
		const cheekMat = new THREE.MeshBasicMaterial({ color: 0xffb3c6, transparent: true, opacity: 0.7, side: THREE.DoubleSide });
		for (const side of [-1, 1]) {
			const cheek = new THREE.Mesh(new THREE.CircleGeometry(r * 0.17, 10), cheekMat);
			cheek.position.set(side * r * 0.62, r * 0.86, r * 0.76);
			cheek.rotation.y = -side * (Math.PI / 6);
			group.add(cheek);
		}
		// Top sprout / horn
		if (tier === 1 || tier === 2) {
			const stem = new THREE.Mesh(new THREE.ConeGeometry(r * 0.22, r * 0.35, 6), new THREE.MeshToonMaterial({ color: 0xffd1e6 }));
			stem.position.set(r * 0.35, r * 1.92, 0);
			stem.rotation.z = -Math.PI / 2.5;
			group.add(stem);
			const bud = new THREE.Mesh(new THREE.SphereGeometry(r * 0.13, 8, 6), new THREE.MeshToonMaterial({ color: 0xffe992 }));
			bud.position.set(r * 0.55, r * 2.02, 0);
			group.add(bud);
		} else {
			const horn = new THREE.Mesh(new THREE.ConeGeometry(r * 0.18, r * 0.55, 6), new THREE.MeshToonMaterial({ color: tier === 4 ? 0xfacc15 : 0x4fade2 }));
			horn.position.set(0, r * 2.05, 0);
			group.add(horn);
		}
	} else if (bType === "nurulingDrone") {
		const hull = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 0.42, 12), new THREE.MeshToonMaterial({ color: 0xf8fafc }));
		hull.rotation.x = Math.PI / 2;
		hull.position.y = 0.25;
		group.add(hull);
		const nose = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.22, 12), new THREE.MeshToonMaterial({ color: 0xf43f5e, emissive: 0xe11d48, emissiveIntensity: 0.4 }));
		nose.rotation.x = Math.PI / 2;
		nose.position.set(0, 0.25, 0.32);
		group.add(nose);
		const finMat = new THREE.MeshToonMaterial({ color: 0x38bdf8 });
		for (const side of [-1, 1]) {
			const fin = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.03, 0.14), finMat);
			fin.position.set(0, 0.25, -0.1);
			if (side === 1) fin.rotation.z = Math.PI / 2;
			group.add(fin);
		}
	} else if (bType === "mechaPumpkin") {
		const orangeMat = new THREE.MeshToonMaterial({ color: 0xeb7f21 });
		const darkMat = new THREE.MeshToonMaterial({ color: 0x201812 });
		const glowMat = new THREE.MeshToonMaterial({ color: 0xffdf60, emissive: 0xffaf20, emissiveIntensity: 1.0 });
		const hull = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.24, 0.50), orangeMat);
		hull.position.y = 0.32;
		group.add(hull);
		const nose = new THREE.Mesh(new THREE.ConeGeometry(0.21, 0.22, 10), orangeMat);
		nose.rotation.x = Math.PI / 2;
		nose.position.set(0, 0.32, 0.36);
		group.add(nose);
		const faceTex = new THREE.TextureLoader().load("/textures/pets/mecha-pumpkin-face.png");
		const facePlane = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.22), new THREE.MeshBasicMaterial({ map: faceTex, transparent: true, side: THREE.DoubleSide }));
		facePlane.rotation.x = -Math.PI / 2;
		facePlane.position.set(0, 0.45, 0.08);
		group.add(facePlane);
		for (const side of [-1, 1]) {
			const pod = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.18, 12), darkMat);
			pod.rotation.x = Math.PI / 2;
			pod.position.set(side * 0.38, 0.42, -0.15);
			group.add(pod);
			const rotor = new THREE.Group();
			rotor.position.set(side * 0.38, 0.53, -0.15);
			for (let b = 0; b < 2; b++) {
				const blade = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.018, 0.045), glowMat);
				blade.rotation.y = (Math.PI / 2) * b;
				rotor.add(blade);
			}
			group.add(rotor);
			spinningParts.push(rotor);
		}
	} else if (bType === "pumpkinCart" || bType === "policeCar") {
		const isPolice = bType === "policeCar";
		const bodyMat = new THREE.MeshToonMaterial({ color: isPolice ? 0xf1f5f9 : 0xff8524 });
		const trimMat = new THREE.MeshToonMaterial({ color: isPolice ? 0x1e293b : 0x5c3a21 });
		const body = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.28, 0.68), bodyMat);
		body.position.y = 0.24;
		group.add(body);
		const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.10, 0.70), trimMat);
		stripe.position.y = 0.22;
		group.add(stripe);
		if (isPolice) {
			const redBar = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.06, 0.06), new THREE.MeshToonMaterial({ color: 0xff2a4b, emissive: 0xff2a4b, emissiveIntensity: 0.9 }));
			redBar.position.set(-0.09, 0.41, 0.1);
			const blueBar = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.06, 0.06), new THREE.MeshToonMaterial({ color: 0x2563eb, emissive: 0x2563eb, emissiveIntensity: 0.9 }));
			blueBar.position.set(0.09, 0.41, 0.1);
			group.add(redBar, blueBar);
		}
		const wheelGeom = new THREE.CylinderGeometry(0.11, 0.11, 0.06, 14);
		wheelGeom.rotateZ(Math.PI / 2);
		const wheelMat = new THREE.MeshToonMaterial({ color: 0x18181b });
		for (const sx of [-1, 1]) {
			for (const sz of [-1, 1]) {
				const w = new THREE.Mesh(wheelGeom, wheelMat);
				w.position.set(sx * 0.28, 0.11, sz * 0.22);
				group.add(w);
				wheels.push(w);
			}
		}
	} else if (bType === "transportDrone") {
		const frameMat = new THREE.MeshToonMaterial({ color: 0xd8dce8 });
		const darkMat = new THREE.MeshToonMaterial({ color: 0x2b303c });
		const orangeMat = new THREE.MeshToonMaterial({ color: 0xff8c1a, emissive: 0xff6a00, emissiveIntensity: 0.4 });
		const core = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.16, 0.42), frameMat);
		core.position.y = 0.35;
		group.add(core);
		const angles = [Math.PI / 4, (3 * Math.PI) / 4, -Math.PI / 4, (-3 * Math.PI) / 4];
		for (const ang of angles) {
			const arm = new THREE.Group();
			arm.rotation.y = ang;
			arm.position.y = 0.35;
			const strut = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.04, 0.36), darkMat);
			strut.position.z = 0.18;
			arm.add(strut);
			const rotor = new THREE.Group();
			rotor.position.set(0, 0.05, 0.36);
			for (let b = 0; b < 3; b++) {
				const blade = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.012, 0.03), orangeMat);
				blade.rotation.y = (Math.PI * 2 * b) / 3;
				rotor.add(blade);
			}
			arm.add(rotor);
			spinningParts.push(rotor);
			group.add(arm);
		}
	} else if (bType === "snowman") {
		const snowMat = new THREE.MeshToonMaterial({ color: 0xf8fafc });
		const bot = new THREE.Mesh(new THREE.SphereGeometry(0.26, 16, 12), snowMat);
		bot.position.y = 0.24;
		const top = new THREE.Mesh(new THREE.SphereGeometry(0.19, 16, 12), snowMat);
		top.position.y = 0.58;
		const nose = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.16, 8), new THREE.MeshToonMaterial({ color: 0xf97316 }));
		nose.rotation.x = Math.PI / 2;
		nose.position.set(0, 0.58, 0.22);
		const scarf = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.04, 8, 18), new THREE.MeshToonMaterial({ color: 0xef4444 }));
		scarf.rotation.x = Math.PI / 2;
		scarf.position.y = 0.44;
		const hatCone = new THREE.Mesh(new THREE.ConeGeometry(0.17, 0.28, 12), new THREE.MeshToonMaterial({ color: 0xdc2626 }));
		hatCone.position.y = 0.84;
		const pom = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), snowMat);
		pom.position.y = 0.99;
		const eyeMat = new THREE.MeshBasicMaterial({ color: 0x18181b });
		for (const side of [-1, 1]) {
			const eye = new THREE.Mesh(new THREE.SphereGeometry(0.028, 8, 6), eyeMat);
			eye.position.set(side * 0.07, 0.63, 0.17);
			group.add(eye);
		}
		group.add(bot, top, nose, scarf, hatCone, pom);
	}

	spkmodDisableRaycastAndSanitize(group, false);
	return { root: group, spinningParts, wheels, animations };
}

async function spkmodInstantiatePetVisual(pet, instance) {
	const isAborted = instance.isBuildAborted || (() => instance.disposed || !spkmodIsPetsSystemEnabled());
	if (isAborted()) return;
	const THREE = (window.THREE && window.THREE.Group && window.THREE.Mesh && window.THREE.BoxGeometry)
		? window.THREE
		: ((typeof spkmodEnsureThree === "function") ? await spkmodEnsureThree() : window.THREE);
	if (!THREE || !THREE.Group || instance.disposed) return;
	if (!await spkmodWaitForCosmeticBuildTurn("pets", isAborted)) return;

	const spec = pet.spec || {};

	// 1. PROCEDURAL PETS
	if (spec.kind === "procedural") {
		const built = spkmodBuildProceduralPet(pet);
		if (built && !instance.disposed) {
			instance.modelHolder.clear();
			instance.modelHolder.add(built.root);
			instance.spinningParts = built.spinningParts || [];
			instance.wheels = built.wheels || [];
			if (built.animations) {
				instance.mixer = new THREE.AnimationMixer(built.root);
				instance.idleAction = instance.mixer.clipAction(built.animations.idle);
				instance.walkAction = instance.mixer.clipAction(built.animations.walk);
				instance.activeGlbAction = instance.idleAction.play();
			}
			instance._ownsVisualResources = true;
			instance._peakVisualTopY = 0;
			instance._cachedVisualTopY = 0;
			spkmodRepositionPetBubbleIfActive(instance);
		}
		return;
	}

	// 2. NATIVE MONSTER PETS (via isolated gameState.monsters.spawn hook)
	if (spec.kind === "monster" && spec.monsterId) {
		if (typeof gameState !== "undefined" && gameState?.monsters && typeof gameState.monsters.spawn === "function") {
			try {
				spkmodInstallMonsterIsolationHook();
				const tempId = -910000 - (++_spkmodMonsterPetSeq);
				gameState.monsters.spawn({
					monsterInfos: [{
						monsterInstanceId: tempId,
						monsterMasterId: spec.monsterId,
						name: "",
						positionX: 0,
						positionY: 0,
						positionZ: 0,
						currentHp: 0,
						maxHp: 0,
						yaw: 0,
						level: 0
					}]
				});
				const entry = gameState.monsters.monsters.get(tempId);
				if (entry) {
					gameState.monsters.monsters.delete(tempId);
					_spkmodDetachedMonsterEntries.set(tempId, entry);
					if (entry.container && entry.container.parent) {
						entry.container.parent.remove(entry.container);
					}
					entry.container.position.set(0, 0, 0);
					entry.container.rotation.set(0, 0, 0);
					entry.container.scale.setScalar(spec.scale || 0.52);
					spkmodDisableRaycastAndSanitize(entry.container, true);
					// Sanitize immediately when async upgradeToSkinned/upgradeToTusklordGlb adds upgraded visuals (prevents nameplate flashes!)
					if (!entry.container.__spkmodPetAddHooked && typeof entry.container.add === "function") {
						const origAdd = entry.container.add.bind(entry.container);
						entry.container.add = function(...args) {
							const res = origAdd(...args);
							for (const child of args) {
								if (child) spkmodDisableRaycastAndSanitize(child, true);
							}
							return res;
						};
						entry.container.__spkmodPetAddHooked = true;
					}
					instance.modelHolder.clear();
					instance.modelHolder.add(entry.container);
					instance.monsterEntry = entry;
					instance.monsterTempId = tempId;
					instance._sanitizedMonsterVisual = entry.visual || null;
					instance._lastMeasuredMonsterVisual = entry.visual || null;
					instance._lastMonsterLoco = null;
					instance._peakVisualTopY = 0;
					instance._cachedVisualTopY = 0;
					spkmodRepositionPetBubbleIfActive(instance);
					return;
				}
			} catch (err) {
				console.warn("[SpeakiMod+ Pets] Monster spawn hook fallback:", err);
			}
		}
		if (!spec.fallbackGlbUrl) {
			// Fallback to cute procedural slime if gameState.monsters is unavailable
			const fallback = spkmodBuildProceduralPet({ spec: { builder: "nuruling", tier: (spec.monsterId % 4) + 1 } });
			if (fallback && !instance.disposed) {
				instance.modelHolder.clear();
				instance.modelHolder.add(fallback.root);
			}
			return;
		}
	}

	// 3. CHIBI CHARACTER FBX PETS (Kommy / ??? MasterNpc / Ner)
	if (spec.kind === "character") {
		const FBXLoader = (typeof spkmodEnsureFBXLoader === "function") ? await spkmodEnsureFBXLoader() : window.THREE?.FBXLoader;
		if (FBXLoader && !isAborted()) {
			try {
				const charType = spec.charType || "masternpc";
				let fbxUrl, bodyTexUrl, faceTexUrl = null, faceAsleepUrl = null, pillowTexUrl = null, animUrl;

				if (charType === "ner") {
					fbxUrl = "/models/ner/Ner__COPYRIGHT_JEREMY_POWEE__NO_UNAUTHORIZED_USE_OR_REDISTRIBUTION.fbx";
					bodyTexUrl = "/models/ner/Map_Body.png";
					faceTexUrl = "/models/ner/Map_Face.png";
					animUrl = "/models/ner/animations/idle.fbx";
				} else if (charType === "kommy") {
					fbxUrl = "/models/komi/Kommy__COPYRIGHT_JEREMY_POWEE__NO_UNAUTHORIZED_USE_OR_REDISTRIBUTION.fbx";
					bodyTexUrl = "/models/komi/Map_Body.png";
					faceTexUrl = "/models/komi/Map_Face.png";
					faceAsleepUrl = "/models/komi/Map_Face_Asleep.png";
					pillowTexUrl = "/models/komi/Kommy_Pillow.png";
					animUrl = "/models/komi/animations/sleepy_idle__COPYRIGHT_JEREMY_POWEE__NO_UNAUTHORIZED_USE_OR_REDISTRIBUTION.fbx";
				} else if (charType === "speaki_skin" && spec.fbxUrl) {
					fbxUrl = spec.fbxUrl;
					bodyTexUrl = spec.bodyTexUrl || "/models/speaki/Map_Body.png";
					faceTexUrl = spec.faceTexUrl || "/models/speaki/Map_Face.png";
					animUrl = spec.animUrl || "/models/speaki/animations/idle.fbx";
				} else {
					fbxUrl = "/models/masterNpc/MasterNpc.fbx";
					bodyTexUrl = "/models/masterNpc/texture_pbr_20250901.png";
					animUrl = "/models/masterNpc/animations/idle.fbx";
				}

				const fbxLoader = new FBXLoader();
				const texLoader = new THREE.TextureLoader();
				const loadTex = (u) => u ? texLoader.loadAsync(u).then(t => {
					if (t && THREE.SRGBColorSpace) t.colorSpace = THREE.SRGBColorSpace;
					return t;
				}).catch(() => null) : Promise.resolve(null);

				const [fbx, bodyTex, faceTex, faceAsleepTex, pillowTex, animFbx] = await Promise.all([
					fbxLoader.loadAsync(fbxUrl),
					loadTex(bodyTexUrl),
					loadTex(faceTexUrl),
					loadTex(faceAsleepUrl),
					loadTex(pillowTexUrl),
					fbxLoader.loadAsync(animUrl).catch(() => null)
				]);
				if (!await spkmodWaitForCosmeticBuildTurn("pets", isAborted)) return;

				const lightsToRemove = [];
				let kommyFaceMat = null;

				fbx.traverse(child => {
					if (!child) return;
					if (child.isLight) {
						child.visible = false;
						lightsToRemove.push(child);
					}
					if (child.isMesh) {
						child.raycast = () => {};
						child.frustumCulled = false;
						const origMats = Array.isArray(child.material) ? child.material : [child.material];
						const mappedMats = origMats.map(m => {
							const mName = (m?.name || "").toLowerCase();
							let nextMat;
							if (mName.includes("face") && (faceTex || bodyTex)) {
								nextMat = new THREE.MeshToonMaterial({ color: 0xffffff, map: faceTex || bodyTex });
								kommyFaceMat = nextMat;
							} else if (mName.includes("pillow")) {
								nextMat = new THREE.MeshToonMaterial({ color: 0xffffff, map: pillowTex || m?.map || bodyTex });
							} else if (mName.includes("body") || (charType === "masternpc" && mName.includes("material")) || (charType === "speaki_skin" && bodyTex)) {
								nextMat = new THREE.MeshToonMaterial({
									color: 0xffffff,
									map: bodyTex || null,
									alphaTest: 0.5,
									side: THREE.DoubleSide
								});
							} else {
								nextMat = new THREE.MeshToonMaterial({
									color: (m && m.color && typeof m.color.getHex === "function") ? m.color.getHex() : 0xffffff,
									map: m?.map || null
								});
							}
							if (m?.name) nextMat.name = m.name;
							return nextMat;
						});
						child.material = Array.isArray(child.material) ? mappedMats : mappedMats[0];
					}
				});

				for (const l of lightsToRemove) {
					if (l.parent) l.parent.remove(l);
				}

				spkmodNormalizeObjectSize(fbx, pet.targetHeight || 0.78, false);
				fbx.updateMatrixWorld(true);
				fbx.traverse(child => {
					if (child && child.isSkinnedMesh && child.skeleton) {
						try { child.bind(child.skeleton); } catch (_) {}
					}
				});

				const charWrapper = new THREE.Group();
				charWrapper.add(fbx);

				if (animFbx && animFbx.animations && animFbx.animations[0]) {
					const clip = animFbx.animations[0];
					const mixer = new THREE.AnimationMixer(fbx);
					mixer.clipAction(clip).play();
					mixer.update(0);

					// Re-ground character after idle animation transforms hips/feet (e.g. Mini Ner dips ~0.18m in idle)
					let lowestY = Infinity;
					const dur = clip.duration || 1;
					for (let s = 0; s < 4; s++) {
						mixer.setTime((dur * s) / 4);
						const sampleMinY = spkmodComputeAnimatedMinY(fbx);
						if (sampleMinY < lowestY) lowestY = sampleMinY;
					}
					mixer.setTime(0);
					if (isFinite(lowestY)) {
						charWrapper.position.y = -lowestY + 0.02;
					}
					instance.mixer = mixer;
				}

				instance.modelHolder.clear();
				instance.modelHolder.add(charWrapper);
				instance._ownsVisualResources = true;
				instance._peakVisualTopY = 0;
				instance._cachedVisualTopY = 0;
				spkmodDisableRaycastAndSanitize(charWrapper, false);
				spkmodRepositionPetBubbleIfActive(instance);

				if (kommyFaceMat && faceTex && faceAsleepTex) {
					instance.kommyBlink = {
						mat: kommyFaceMat,
						awakeTex: faceTex,
						asleepTex: faceAsleepTex,
						nextToggleMs: performance.now() + 8000 + Math.random() * 4000
					};
				}
				return;
			} catch (err) {
				console.warn("[SpeakiMod+ Pets] Character FBX load error:", err);
			}
		}
	}

	// 4. GLB PETS (Minigame Food, Vehicles, Props, Raid Bosses, Battlecruiser)
	const glbUrl = (spec.kind === "glb" ? spec.url : spec.fallbackGlbUrl) || null;
	if (glbUrl) {
		const gltf = await spkmodLoadGlbScene(glbUrl);
		if (!gltf || !gltf.scene || instance.disposed) return;
		if (!await spkmodWaitForCosmeticBuildTurn("pets", isAborted)) return;

		let targetNode = gltf.scene;
		if (spec.nodeName) {
			const found = gltf.scene.getObjectByName(spec.nodeName);
			if (found) targetNode = found;
		}

		const cloned = spkmodCloneSceneWithSkins(targetNode);
		if (!cloned) return;
		cloned.visible = true;
		cloned.position.set(0, 0, 0);
		cloned.rotation.set(0, 0, 0);
		cloned.scale.set(1, 1, 1);

		const spinningParts = [];
		const wheels = [];
		const spinningSet = new Set();
		const wheelSet = new Set();
		const hasAncestorIn = (obj, set) => {
			let p = obj.parent;
			while (p) {
				if (set.has(p)) return true;
				p = p.parent;
			}
			return false;
		};

		cloned.traverse(node => {
			if (!node) return;
			const nName = (node.name || "").toLowerCase();
			if (
				(nName.includes("rotor") || nName.includes("turret_ventral") || nName.includes("radar")) &&
				!nName.includes("_barrel") &&
				!nName.includes("_mesh") &&
				!hasAncestorIn(node, spinningSet)
			) {
				spinningSet.add(node);
				spinningParts.push(node);
			}
			if (
				(
					nName.includes("wheel_fl") || nName.includes("wheel_fr") || nName.includes("wheel_rl") || nName.includes("wheel_rr") ||
					(nName.startsWith("wheel_") && !nName.includes("steering"))
				) &&
				!nName.includes("_mesh") &&
				!hasAncestorIn(node, wheelSet)
			) {
				wheelSet.add(node);
				wheels.push(node);
			}
			if (node.isMesh) {
				// The solid impact frame covers the colored body, lid and markings at its exported size.
				if (spec.insetSupplyFrame && /^보급함[ _]충격[ _]프레임/.test(node.userData?.name || node.name)) {
					node.scale.multiplyScalar(0.9);
				}
				node.visible = true;
				node.raycast = SPKMOD_NOOP_RAYCAST;
				node.frustumCulled = false;
				node.castShadow = false;
				node.receiveShadow = false;
				if (!node.userData) node.userData = {};
				node.userData.spkmodNoShadow = true;
				if (spec.tintHex && node.material) {
					const mats = Array.isArray(node.material) ? node.material : [node.material];
					const tinted = mats.map(m => {
						if (!m) return m;
						const cm = m.clone();
						if (cm.color) cm.color.setHex(spec.tintHex);
						return cm;
					});
					node.material = Array.isArray(node.material) ? tinted : tinted[0];
				}
			}
		});

		if (gltf.animations && gltf.animations.length > 0 && !spec.nodeName) {
			try {
				const mixer = new THREE.AnimationMixer(cloned);
				const idleClip = gltf.animations.find(a => /idle/i.test(a.name))
					|| gltf.animations.find(a => /walk/i.test(a.name))
					|| gltf.animations[0];
				const walkClip = gltf.animations.find(a => /walk|run/i.test(a.name)) || null;
				const fallClip = gltf.animations.find(a => /death|slump|fall|die/i.test(a.name)) || null;
				if (idleClip) {
					const idleAct = mixer.clipAction(idleClip);
					idleAct.play();
					instance.idleAction = idleAct;
					instance.activeGlbAction = idleAct;
				}
				if (walkClip && walkClip !== idleClip) {
					instance.walkAction = mixer.clipAction(walkClip);
				}
				if (fallClip && fallClip !== idleClip) {
					const fallAct = mixer.clipAction(fallClip);
					if (THREE.LoopOnce !== undefined) fallAct.setLoop(THREE.LoopOnce, 1);
					fallAct.clampWhenFinished = true;
					instance.fallAction = fallAct;
				}
				mixer.update(0);
				instance.mixer = mixer;
			} catch (_) {}
		}

		const wrapper = new THREE.Group();
		let model = cloned;
		if (spec.pitchOffset) {
			// Correct the asset's up axis before measuring and grounding it.
			model = new THREE.Group();
			model.rotation.x = spec.pitchOffset;
			model.add(cloned);
		}
		wrapper.add(model);
		spkmodNormalizeObjectSize(model, pet.targetHeight || 0.62, !!(spec.isHorizontalShip || spec.sizeByLongestSide), { centerHorizontally: spec.centerHorizontally ?? true });
		// Align the model with the holder's +Z forward direction outside the animated scene.
		wrapper.rotation.y = spec.yawOffset ?? 0;

		instance.modelHolder.clear();
		instance.modelHolder.add(wrapper);
		instance.spinningParts = spinningParts;
		instance.wheels = wheels;
		instance._peakVisualTopY = 0;
		instance._cachedVisualTopY = 0;
		spkmodRepositionPetBubbleIfActive(instance);
	}
}

// ============================================================================
// 6. PET INSTANCE LIFECYCLE, SOUND, SPEECH BUBBLES & DANCE DETECTION
// ============================================================================
let spkmodLocalPetInstance = null;
const spkmodRemotePetInstances = new Map(); // ownerKey -> instance
const spkmodPendingRemotePetsByName = new Map(); // lowerName -> petId
const spkmodPendingRemotePetsById = new Map(); // String(id) -> petId
const spkmodShowcaseInstances = [];

function spkmodGetOwnerVisualScale(inst) {
	if (!inst) return 1.0;
	const gs = typeof gameState !== "undefined" ? gameState : window.gameState;
	let avatar = null;
	let permille = 1000;
	if (inst.isLocal) {
		avatar = gs?.localAvatar || null;
		if (typeof gs?.myVisualScalePermille === "number" && Number.isFinite(gs.myVisualScalePermille)) {
			permille = gs.myVisualScalePermille;
		}
	} else {
		const rp = inst.resolveRemotePlayer?.();
		avatar = rp?.avatar || null;
		if (typeof rp?.visualScalePermille === "number" && Number.isFinite(rp.visualScalePermille)) {
			permille = rp.visualScalePermille;
		}
	}
	// Prefer live avatar visualRoot scale (children[0] created by game's visual-scale wrapper),
	// which automatically respects both resizer potions and minigame scale suppression.
	const visualChild = avatar?.root?.children?.[0];
	if (visualChild && visualChild.isObject3D && !visualChild.isSprite && !visualChild.isMesh && visualChild.scale) {
		const sx = visualChild.scale.x;
		const sy = visualChild.scale.y;
		const sz = visualChild.scale.z;
		if (
			Number.isFinite(sx) && sx >= 0.1 && sx <= 10.0 &&
			Math.abs(sx - sy) < 0.002 && Math.abs(sx - sz) < 0.002
		) {
			return sx;
		}
	}
	const clamped = (permille >= 100 && permille <= 10000) ? Math.trunc(permille) : 1000;
	return clamped / 1000;
}

let _spkmodPetAudioCtx = null;
const _spkmodPetSynthProfileCache = new Map();
const SPKMOD_PENTATONIC_SEMITONES = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21];

function spkmodGetPetAudioContext() {
	try {
		if (!_spkmodPetAudioCtx) {
			const AudioCtx = window.AudioContext || window.webkitAudioContext;
			if (!AudioCtx) return null;
			_spkmodPetAudioCtx = new AudioCtx();
		}
		if (_spkmodPetAudioCtx.state === "suspended") {
			_spkmodPetAudioCtx.resume().catch(() => {});
		}
		return _spkmodPetAudioCtx;
	} catch (_) {
		return null;
	}
}

function spkmodGetPetSynthProfile(pet) {
	const key = `${pet?.id || "slime"}#${pet?.level || 0}`;
	const cached = _spkmodPetSynthProfileCache.get(key);
	if (cached) return cached;

	// Deterministic FNV-1a + xorshift32 hash unique to each pet
	let h = 2166136261 >>> 0;
	for (let i = 0; i < key.length; i++) {
		h ^= key.charCodeAt(i);
		h = Math.imul(h, 16777619) >>> 0;
	}
	const nextRand = () => {
		h ^= (h << 13) >>> 0;
		h ^= (h >>> 17) >>> 0;
		h ^= (h << 5) >>> 0;
		return (h >>> 0) / 4294967296;
	};

	const r0 = nextRand();
	const r1 = nextRand();
	const r2 = nextRand();
	const r3 = nextRand();
	const r4 = nextRand();

	const motifs = [
		[0, 2],
		[0, 3],
		[2, 0],
		[0, 2, 4],
		[0, 4, 2],
		[3, 1, 2],
		[0, 1, 3],
		[2, 4, 3]
	];

	const profile = {
		semitoneIdx: Math.floor(r0 * 6),
		detuneCents: (r1 - 0.5) * 32,
		motif: motifs[Math.floor(r2 * motifs.length)],
		brightness: 0.78 + r3 * 0.52,
		tempo: 0.84 + r4 * 0.36,
		altWave: r1 > 0.5
	};

	// Bespoke personality tweaks for special chibi NPC pets
	if (pet?.id === "chibi_kommy") {
		profile.semitoneIdx = 1;
		profile.motif = [2, 1, 0];
		profile.brightness = 0.72;
		profile.tempo = 0.76;
	} else if (pet?.id === "chibi_master") {
		profile.semitoneIdx = 0;
		profile.motif = [0, 3];
		profile.brightness = 0.85;
		profile.tempo = 0.88;
	} else if (pet?.id === "chibi_ner") {
		profile.semitoneIdx = 4;
		profile.motif = [0, 2, 4];
		profile.brightness = 1.25;
		profile.tempo = 1.15;
	}

	_spkmodPetSynthProfileCache.set(key, profile);
	return profile;
}

function spkmodPlayPetSynthVoice(pet, token, volume, pitchMul) {
	const ctx = spkmodGetPetAudioContext();
	if (!ctx || volume <= 0.001) return;

	const now = ctx.currentTime + 0.006;
	const profile = spkmodGetPetSynthProfile(pet);
	const vType = (pet && pet.voiceType) || "slime";
	const variant = token === "synth:voice4" ? 3 : (token === "synth:voice3" ? 2 : (token === "synth:voice2" ? 1 : 0));

	// Base register per voice type (Hz)
	const baseHzMap = {
		food: 480,
		slime: 340,
		fairy: 760,
		ghost: 410,
		beast: 310,
		piglet: 230,
		vehicle: 290,
		drone: 620,
		boss: 145,
		npc: 440
	};
	const baseHz = (baseHzMap[vType] || 380) * Math.pow(2, SPKMOD_PENTATONIC_SEMITONES[profile.semitoneIdx] / 12);
	const pScale = (typeof pitchMul === "number" && isFinite(pitchMul) && pitchMul > 0) ? pitchMul : 1;

	const master = ctx.createGain();
	const filter = ctx.createBiquadFilter();
	filter.type = "lowpass";
	const baseCutoffMap = {
		food: 2400,
		slime: 1700,
		fairy: 4200,
		ghost: 1450,
		beast: 1550,
		piglet: 1200,
		vehicle: 1850,
		drone: 3400,
		boss: 950,
		npc: 2500
	};
	filter.frequency.setValueAtTime(
		Math.max(450, Math.min(7500, (baseCutoffMap[vType] || 2200) * profile.brightness)),
		now
	);
	filter.Q.setValueAtTime(vType === "slime" || vType === "ghost" ? 3.2 : 1.1, now);

	// Calibrate oscillator loudness to match recorded game SFX volume cleanly
	const masterGain = Math.max(0.004, Math.min(0.45, volume * 0.62));
	master.gain.setValueAtTime(masterGain, now);
	filter.connect(master);
	master.connect(ctx.destination);

	const noteHz = (stepOffset) => {
		const idx = Math.max(0, Math.min(SPKMOD_PENTATONIC_SEMITONES.length - 1, profile.semitoneIdx + stepOffset));
		const semiDelta = SPKMOD_PENTATONIC_SEMITONES[idx] - SPKMOD_PENTATONIC_SEMITONES[profile.semitoneIdx];
		return Math.max(65, Math.min(3600, baseHz * Math.pow(2, semiDelta / 12) * pScale));
	};

	const spawnTone = (opts) => {
		const t0 = now + (opts.delay || 0);
		const dur = Math.max(0.04, opts.dur || 0.12);
		const osc = ctx.createOscillator();
		const env = ctx.createGain();
		osc.type = opts.wave || "sine";
		osc.detune.setValueAtTime(profile.detuneCents + (opts.detune || 0), t0);

		const fStart = Math.max(55, Math.min(4200, opts.f0));
		const fEnd = Math.max(55, Math.min(4200, opts.f1 ?? opts.f0));
		osc.frequency.setValueAtTime(fStart, t0);
		if (opts.fMid != null) {
			osc.frequency.exponentialRampToValueAtTime(Math.max(55, Math.min(4200, opts.fMid)), t0 + dur * 0.45);
			osc.frequency.exponentialRampToValueAtTime(fEnd, t0 + dur);
		} else if (Math.abs(fEnd - fStart) > 0.5) {
			osc.frequency.exponentialRampToValueAtTime(fEnd, t0 + dur);
		}

		let lfo = null;
		let lfoGain = null;
		if (opts.vibHz && opts.vibDepth) {
			lfo = ctx.createOscillator();
			lfoGain = ctx.createGain();
			lfo.frequency.setValueAtTime(opts.vibHz, t0);
			lfoGain.gain.setValueAtTime(opts.vibDepth, t0);
			lfo.connect(lfoGain);
			lfoGain.connect(osc.frequency);
			lfo.start(t0);
			lfo.stop(t0 + dur + 0.03);
		}

		const peak = Math.max(0.01, opts.gain ?? 0.85);
		const atk = Math.min(dur * 0.35, opts.atk ?? 0.012);
		env.gain.setValueAtTime(0.0001, t0);
		env.gain.linearRampToValueAtTime(peak, t0 + atk);
		env.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);

		osc.connect(env);
		env.connect(filter);
		osc.start(t0);
		osc.stop(t0 + dur + 0.025);
		osc.onended = () => {
			try { osc.disconnect(); env.disconnect(); } catch (_) {}
			if (lfo) { try { lfo.disconnect(); lfoGain.disconnect(); } catch (_) {} }
		};
		return t0 + dur + 0.05;
	};

	const sp = 1 / profile.tempo;
	let endAt = now + 0.35;

	if (vType === "food") {
		// Cute crisp pop / kitchen sparkle-plop / playful double-ding
		const fA = noteHz(variant === 2 ? 3 : (variant === 1 ? 2 : 0));
		const fB = noteHz(profile.motif[1] || 3);
		if (variant === 2) {
			endAt = Math.max(endAt, spawnTone({ wave: "triangle", f0: fA, f1: fA * 1.03, dur: 0.08 * sp, gain: 0.72 }));
			endAt = Math.max(endAt, spawnTone({ wave: "sine", f0: fB * 1.25, f1: fB * 1.28, delay: 0.08 * sp, dur: 0.14 * sp, gain: 0.62 }));
		} else {
			endAt = Math.max(endAt, spawnTone({ wave: "sine", f0: fA * 0.72, f1: fA * 1.18, dur: 0.085 * sp, gain: 0.85 }));
			endAt = Math.max(endAt, spawnTone({ wave: "triangle", f0: fB, f1: fB * 1.04, delay: 0.075 * sp, dur: 0.13 * sp, gain: 0.55 }));
		}
	} else if (vType === "slime") {
		// Squishy bubbly boing-bloop
		const fA = noteHz(variant === 1 ? 1 : 0);
		const fB = noteHz((profile.motif[1] || 2) + variant);
		endAt = Math.max(endAt, spawnTone({ wave: "sine", f0: fA * 0.62, fMid: fA * 1.32, f1: fA * 0.94, dur: 0.14 * sp, gain: 0.9 }));
		if (variant === 1 || profile.motif.length >= 3) {
			endAt = Math.max(endAt, spawnTone({ wave: "triangle", f0: fB * 0.78, f1: fB * 1.24, delay: 0.11 * sp, dur: 0.10 * sp, gain: 0.55 }));
		}
	} else if (vType === "fairy") {
		// Sparkling crystal chime arpeggios & fluttering twinkles
		const steps = variant === 3
			? [4, 2, 5]
			: (variant === 2 ? [5, 3, 1, 4] : (variant === 1 ? [0, 3, 5] : profile.motif));
		const stepGap = variant === 2 ? 0.05 : 0.062;
		steps.forEach((st, idx) => {
			const f = noteHz(st);
			endAt = Math.max(endAt, spawnTone({
				wave: idx % 2 === 0 ? "sine" : "triangle",
				f0: f,
				f1: f * (variant === 3 ? 1.04 : 1.015),
				delay: idx * stepGap * sp,
				dur: (variant === 3 ? 0.15 : 0.19) * sp,
				atk: 0.008,
				gain: Math.max(0.28, 0.62 - idx * 0.09)
			}));
		});
	} else if (vType === "ghost") {
		// Cute spooky wisp warble / floating spectral shimmer
		const fA = noteHz(variant === 1 ? 2 : 0);
		const fB = noteHz(variant === 1 ? 0 : 2);
		if (variant === 2) {
			endAt = Math.max(endAt, spawnTone({
				wave: "sine",
				f0: fA * 0.85,
				fMid: fB * 1.22,
				f1: fA * 1.05,
				dur: 0.24 * sp,
				atk: 0.03,
				vibHz: 14 + profile.semitoneIdx,
				vibDepth: 18,
				gain: 0.68
			}));
			endAt = Math.max(endAt, spawnTone({
				wave: "triangle",
				f0: fB * 1.48,
				f1: fA * 1.32,
				delay: 0.07 * sp,
				dur: 0.20 * sp,
				atk: 0.025,
				gain: 0.36
			}));
		} else {
			endAt = Math.max(endAt, spawnTone({
				wave: "sine",
				f0: fA,
				fMid: fB * 1.08,
				f1: fA * 0.92,
				dur: 0.28 * sp,
				atk: 0.035,
				vibHz: 11 + profile.semitoneIdx,
				vibDepth: 14,
				gain: 0.8
			}));
		}
	} else if (vType === "npc") {
		// Animal-Crossing-style melodic voice chirp unique to each chibi NPC
		const seq = variant === 2
			? [profile.motif[0], (profile.motif[1] || 2) + 1]
			: (variant === 1 ? [...profile.motif].reverse() : profile.motif);
		const wave = pet?.id === "chibi_kommy" ? "sine" : (profile.altWave ? "triangle" : "sine");
		seq.forEach((st, idx) => {
			const f = noteHz(st);
			const bend = pet?.id === "chibi_kommy" ? 0.90 : (idx === seq.length - 1 ? 1.12 : 1.04);
			endAt = Math.max(endAt, spawnTone({
				wave,
				f0: f,
				f1: f * bend,
				delay: idx * 0.088 * sp,
				dur: 0.11 * sp,
				atk: 0.014,
				gain: 0.78
			}));
		});
	} else if (vType === "beast") {
		// Playful critter yip / purr-chirp
		const fA = noteHz(0);
		endAt = Math.max(endAt, spawnTone({ wave: "triangle", f0: fA * 0.88, fMid: fA * 1.38, f1: fA * 0.82, dur: 0.13 * sp, gain: 0.85 }));
		endAt = Math.max(endAt, spawnTone({ wave: "sine", f0: fA * 1.1, f1: fA * 1.45, delay: 0.10 * sp, dur: 0.08 * sp, gain: 0.48 }));
	} else if (vType === "piglet") {
		// Bouncy mini double-oink
		const fA = noteHz(0);
		endAt = Math.max(endAt, spawnTone({ wave: "sawtooth", f0: fA * 0.85, f1: fA * 1.25, dur: 0.095 * sp, gain: 0.55 }));
		endAt = Math.max(endAt, spawnTone({ wave: "sawtooth", f0: fA * 0.92, f1: fA * 1.34, delay: 0.11 * sp, dur: 0.095 * sp, gain: 0.52 }));
	} else if (vType === "vehicle") {
		// Cute miniature car toot / engine rev-chirp / playful double-beep
		const fA = noteHz(0);
		if (variant === 1) {
			// Mini rev-up purr
			endAt = Math.max(endAt, spawnTone({ wave: "sawtooth", f0: fA * 0.55, fMid: fA * 1.08, f1: fA * 0.78, dur: 0.22 * sp, atk: 0.015, gain: 0.52 }));
			endAt = Math.max(endAt, spawnTone({ wave: "triangle", f0: fA * 1.1, f1: fA * 1.45, delay: 0.06 * sp, dur: 0.14 * sp, gain: 0.36 }));
		} else if (variant === 2) {
			// Quick double mini-beep
			endAt = Math.max(endAt, spawnTone({ wave: "triangle", f0: fA * 1.12, f1: fA * 1.14, dur: 0.075 * sp, gain: 0.62 }));
			endAt = Math.max(endAt, spawnTone({ wave: "triangle", f0: fA * 1.4, f1: fA * 1.42, delay: 0.095 * sp, dur: 0.09 * sp, gain: 0.62 }));
		} else {
			endAt = Math.max(endAt, spawnTone({ wave: "triangle", f0: fA, f1: fA * 1.01, dur: 0.11 * sp, gain: 0.65 }));
			endAt = Math.max(endAt, spawnTone({ wave: "triangle", f0: fA * 1.25, f1: fA * 1.26, dur: 0.11 * sp, gain: 0.5 }));
		}
	} else if (vType === "drone") {
		// Sci-fi R2-style bleep-boop
		const fA = noteHz(profile.motif[0] || 0);
		const fB = noteHz((profile.motif[1] || 3) + 2);
		endAt = Math.max(endAt, spawnTone({ wave: "square", f0: fA, f1: fB, dur: 0.07 * sp, atk: 0.005, gain: 0.42 }));
		endAt = Math.max(endAt, spawnTone({ wave: "sine", f0: fB * 1.15, f1: fA * 0.95, delay: 0.075 * sp, dur: 0.085 * sp, atk: 0.005, gain: 0.55 }));
	} else {
		// Boss: deep resonant mini-boss pulse / rising harmonic surge
		const fA = noteHz(0);
		if (variant === 1) {
			endAt = Math.max(endAt, spawnTone({ wave: "triangle", f0: fA * 0.85, fMid: fA * 1.25, f1: fA * 1.5, dur: 0.24 * sp, atk: 0.02, gain: 0.56 }));
			endAt = Math.max(endAt, spawnTone({ wave: "sawtooth", f0: fA * 0.5, f1: fA * 0.75, delay: 0.03 * sp, dur: 0.22 * sp, atk: 0.02, gain: 0.44 }));
		} else {
			endAt = Math.max(endAt, spawnTone({ wave: "sawtooth", f0: fA * 1.06, f1: fA * 0.78, dur: 0.24 * sp, atk: 0.02, gain: 0.55 }));
			endAt = Math.max(endAt, spawnTone({ wave: "triangle", f0: fA * 1.5, f1: fA * 1.18, dur: 0.22 * sp, atk: 0.02, gain: 0.42 }));
		}
	}

	const cleanupDelayMs = Math.max(120, Math.ceil((endAt - ctx.currentTime) * 1000) + 60);
	setTimeout(() => {
		try { filter.disconnect(); master.disconnect(); } catch (_) {}
	}, cleanupDelayMs);
}

function spkmodPlayPetSfx(pet, isLocalOwner, worldPos, scaleMul) {
	if (!spkmodIsPetsSystemEnabled() || !pet) return;
	if (typeof isGameMuted === "function" && isGameMuted()) return;
	if (isLocalOwner && !window.spkmodPetSettings.mySfx) return;
	if (!isLocalOwner && !window.spkmodPetSettings.otherSfx) return;

	// Respect the game's Sound Effects (SFX) volume slider (0..1)
	const sfxVol = typeof window.spkmodGetEffectiveSfxVolume === "function"
		? window.spkmodGetEffectiveSfxVolume()
		: 0.5;
	if (sfxVol <= 0.001) return;

	let volume = sfxVol * 0.45;
	if (!isLocalOwner && worldPos && gameState?.playerContainer?.position) {
		const myPos = gameState.playerContainer.position;
		const dist = Math.hypot(worldPos.x - myPos.x, worldPos.z - myPos.z);
		if (dist > 18) return;
		volume = sfxVol * Math.max(0.04, 0.35 * (1 - dist / 18));
	}
	volume = Math.max(0, Math.min(1, volume));
	if (volume <= 0.001) return;

	const pool = SPKMOD_PET_SFX_POOLS[pet.voiceType] || SPKMOD_PET_SFX_POOLS.slime;
	const sfxUrl = spkmodPickRandom(pool);
	if (!sfxUrl) return;

	const effScale = (typeof scaleMul === "number" && isFinite(scaleMul) && scaleMul > 0)
		? scaleMul
		: (isLocalOwner ? spkmodGetOwnerVisualScale({ isLocal: true }) : 1);
	const pitchMul = Math.abs(effScale - 1) > 0.03
		? Math.max(0.65, Math.min(1.6, 1 / Math.pow(effScale, 0.45)))
		: 1;

	if (sfxUrl.startsWith("synth:")) {
		try {
			spkmodPlayPetSynthVoice(pet, sfxUrl, volume, pitchMul);
		} catch (_) {}
		return;
	}

	try {
		const audio = new Audio(sfxUrl);
		audio.volume = volume;
		if (pitchMul !== 1) {
			if ("preservesPitch" in audio) audio.preservesPitch = false;
			if ("mozPreservesPitch" in audio) audio.mozPreservesPitch = false;
			if ("webkitPreservesPitch" in audio) audio.webkitPreservesPitch = false;
			audio.playbackRate = pitchMul;
		}
		audio.play().catch(() => {});
	} catch (_) {}
}

function spkmodSyncPetSpeechAnchor(instance) {
	if (!instance || !instance.speechAnchor || !instance.modelHolder) return;
	const curY = instance.modelHolder.position ? instance.modelHolder.position.y : 0;
	const fallbackY = (instance.pet && instance.pet.moveMode === "fly" && curY === 0) ? 1.25 : curY;
	instance.speechAnchor.position.y = fallbackY;
}

let _spkmodScratchVec3 = null;
let _spkmodScratchBox3 = null;

function spkmodComputePetVisualTopOffsetY(instance) {
	const baseTarget = (instance && instance.pet && instance.pet.targetHeight) || 0.65;
	if (!instance || !instance.modelHolder) return baseTarget;
	if (instance._cachedVisualTopY && instance._cachedVisualTopY > 0) {
		return instance._cachedVisualTopY;
	}
	const THREE = window.THREE;
	if (!THREE) return baseTarget;

	let measuredTop = 0;
	let nativeMonsterTop = 0;

	try {
		// Fast path for native monsters: inspect hidden native nameplate sprite (placed at heightM + 0.4 inside visual root)
		// Avoids expensive 25,000+ vertex CPU SkinnedMesh bounding-box loops!
		if (instance.monsterEntry && instance.monsterEntry.container) {
			const containerScaleY = Math.abs(instance.monsterEntry.container.scale?.y || 1);
			const visualScaleY = Math.abs(instance.monsterEntry.visual?.root?.scale?.y || 1);
			const combinedScaleY = containerScaleY * visualScaleY;
			instance.monsterEntry.container.traverse(obj => {
				if (obj && (obj.isSprite || obj.type === "Sprite") && obj.position && obj.position.y > 0.4) {
					const h = (obj.position.y - 0.4) * combinedScaleY;
					if (isFinite(h) && h > nativeMonsterTop && h <= 8.0) {
						nativeMonsterTop = h;
					}
				}
			});
		}

		// Only measure 3D mesh bounds if we don't already have an authoritative native monster heightM
		if (nativeMonsterTop <= 0) {
			if (!_spkmodScratchVec3) _spkmodScratchVec3 = new THREE.Vector3();
			if (!_spkmodScratchBox3) _spkmodScratchBox3 = new THREE.Box3();
			if (instance.root) instance.root.updateMatrixWorld(true);
			const holderWorldY = _spkmodScratchVec3.setFromMatrixPosition(instance.modelHolder.matrixWorld).y;
			let maxWorldY = -Infinity;

			const scanVisible = (node) => {
				if (!node || node.visible === false) return;
				if (node.isSprite || node.type === "Sprite") return;
				if (node.isMesh && node.geometry) {
					if (node.isSkinnedMesh && node.geometry.attributes?.position && typeof node.getVertexPosition === "function") {
						try {
							if (node.skeleton) node.skeleton.update();
							const pos = node.geometry.attributes.position;
							const stride = Math.max(1, Math.floor(pos.count / 240));
							for (let idx = 0; idx < pos.count; idx += stride) {
								node.getVertexPosition(idx, _spkmodScratchVec3);
								_spkmodScratchVec3.applyMatrix4(node.matrixWorld);
								if (isFinite(_spkmodScratchVec3.y) && _spkmodScratchVec3.y > maxWorldY) {
									maxWorldY = _spkmodScratchVec3.y;
								}
							}
						} catch (_) {}
					} else {
						if (!node.geometry.boundingBox) {
							try { node.geometry.computeBoundingBox(); } catch (_) {}
						}
						const localBox = node.geometry.boundingBox;
						if (localBox && !localBox.isEmpty()) {
							_spkmodScratchBox3.copy(localBox).applyMatrix4(node.matrixWorld);
							if (isFinite(_spkmodScratchBox3.max.y) && _spkmodScratchBox3.max.y > maxWorldY) {
								maxWorldY = _spkmodScratchBox3.max.y;
							}
						}
					}
				}
				const children = node.children;
				if (children && children.length > 0) {
					for (let i = 0; i < children.length; i++) {
						scanVisible(children[i]);
					}
				}
			};
			scanVisible(instance.modelHolder);

			if (isFinite(maxWorldY) && isFinite(holderWorldY)) {
				const holderScaleY = Math.max(0.05, Math.abs(instance.modelHolder.scale?.y || 1));
				const relTop = (maxWorldY - holderWorldY) / holderScaleY;
				if (relTop > 0 && relTop <= 8.0) {
					measuredTop = relTop;
				}
			}
		}
	} catch (_) {}

	const topY = Math.max(baseTarget, measuredTop, nativeMonsterTop, instance._peakVisualTopY || 0);
	if (isFinite(topY) && topY > 0) {
		instance._peakVisualTopY = Math.max(instance._peakVisualTopY || 0, topY);
		if (nativeMonsterTop > 0 || measuredTop > 0) {
			instance._cachedVisualTopY = instance._peakVisualTopY;
		}
	}
	return topY;
}

function spkmodPositionActivePetBubble(instance, entry) {
	if (!instance || !entry || !entry.sprite) return;
	const scaleMul = (isFinite(instance.ownerScaleCurrent) && instance.ownerScaleCurrent > 0) ? instance.ownerScaleCurrent : 1;
	const topY = spkmodComputePetVisualTopOffsetY(instance) * scaleMul;
	const clearance = 0.35 + Math.min(0.45, topY * 0.12);
	const spriteHalfH = (entry.sprite.scale && isFinite(entry.sprite.scale.y)) ? entry.sprite.scale.y * 0.5 : 0;
	entry.sprite.position.set(0, topY + clearance + spriteHalfH, 0);
}

function spkmodRepositionPetBubbleIfActive(instance) {
	if (!instance || instance.disposed || typeof gameState === "undefined" || !gameState?.chatBubbles?.bubbles?.get) return;
	const entry = gameState.chatBubbles.bubbles.get("spkmod_pet_bubble_" + instance.ownerKey);
	if (entry && entry.sprite) {
		spkmodSyncPetSpeechAnchor(instance);
		spkmodPositionActivePetBubble(instance, entry);
	}
}

function spkmodShowPetSpeechBubble(instance, customText) {
	if (!spkmodIsPetsSystemEnabled()) return;
	if (!instance || instance.disposed || !instance.root) return;
	if (!customText && !window.spkmodPetSettings.speechBubbles) return;
	if (typeof gameState === "undefined" || !gameState?.chatBubbles) return;

	const text = customText || spkmodGeneratePetSpeech(instance.pet);
	if (!text) return;

	spkmodSyncPetSpeechAnchor(instance);

	const bubbleKey = "spkmod_pet_bubble_" + instance.ownerKey;
	const showFn = window.__spkmodOrigChatBubblesShow || gameState.chatBubbles.show.bind(gameState.chatBubbles);
	try {
		showFn(bubbleKey, instance.speechAnchor, text);
		const entry = gameState.chatBubbles.bubbles?.get?.(bubbleKey);
		if (entry && entry.sprite) {
			spkmodPositionActivePetBubble(instance, entry);
		}
	} catch (err) {
		console.warn("[SpeakiMod+ Pets] Failed to show pet speech bubble:", err);
	}
}

function spkmodGetOwnerAnimController(instance) {
	if (!instance) return null;
	if (instance.isLocal) {
		return (typeof gameState !== "undefined")
			? (gameState?.localAnimationController || gameState?.localAvatar?.animationController || null)
			: null;
	}
	const rp = instance.resolveRemotePlayer?.();
	return rp?.avatar?.animationController || null;
}

function spkmodIsOwnerDancing(instance, cachedCtrl, nowMs) {
	const now = nowMs !== undefined ? nowMs : performance.now();
	if (instance.forceDanceUntil > now) return true;

	if (instance.isLocal) {
		if (
			window.PetDanceActive ||
			(window.RitualState && window.RitualState > 0) ||
			(window.PartnerDanceState && window.PartnerDanceState > 0) ||
			window.BeyBladeActive ||
			window.ReverseBeyBladeActive ||
			window.spkmodSpellDanceActive
		) {
			return true;
		}
	}
	const ctrl = cachedCtrl !== undefined ? cachedCtrl : spkmodGetOwnerAnimController(instance);
	if (ctrl) {
		if (ctrl.freeDancePlaying) return true;
		const clipName = ctrl.activeAction?.getClip?.()?.name || "";
		if (clipName && /^dance/i.test(clipName)) return true;
	}
	return false;
}

const SPKMOD_PET_DANCES = [
	{ id: "orbit_spin", color: "#ffd700" },
	{ id: "figure_eight", color: "#4de8ff" },
	{ id: "front_shimmy", color: "#ff72c6" },
	{ id: "backflip_bounce", color: "#ff9f43" },
	{ id: "flower_petal", color: "#c084fc" },
	{ id: "tornado_whirl", color: "#60a5fa" },
	{ id: "zig_zag_hop", color: "#4ade80" },
	{ id: "moonwalk_groove", color: "#facc15" }
];

function spkmodPickRandomPetDance(inst) {
	if (!inst) return SPKMOD_PET_DANCES[0];
	const prevId = inst.danceStyleId;
	let pool = SPKMOD_PET_DANCES;
	if (prevId && pool.length > 1) {
		pool = pool.filter(d => d.id !== prevId);
	}
	const picked = pool[Math.floor(Math.random() * pool.length)] || SPKMOD_PET_DANCES[0];
	inst.danceStyleId = picked.id;
	inst.danceElapsed = 0;
	inst.danceDir = Math.random() < 0.5 ? 1 : -1;
	return picked;
}

function spkmodIsOwnerFallenDown(instance, cachedCtrl, nowMs) {
	const now = nowMs !== undefined ? nowMs : performance.now();
	if (instance.forceFallDownUntil > now) return true;
	if (instance.isLocal && typeof gameState !== "undefined" && gameState?.isDead) return true;
	const ctrl = cachedCtrl !== undefined ? cachedCtrl : spkmodGetOwnerAnimController(instance);
	if (!ctrl) return false;
	if (ctrl.fallDownPlaying || ctrl.isDead) return true;
	const deathAct = ctrl.actions?.get?.("death");
	if (deathAct && ctrl.activeAction === deathAct) return true;
	const clipName = ctrl.activeAction?.getClip?.()?.name || "";
	if (clipName && /^(death|falldown|faint)/i.test(clipName)) return true;
	return false;
}

function spkmodCheckOwnerJumpTrigger(instance, ctrl) {
	if (!ctrl) {
		instance._wasOwnerJumping = false;
		instance._lastOwnerJumpTime = 0;
		return false;
	}
	const jumpAct = ctrl.actions?.get?.("jump") || null;
	const isJumpingNow = !!(
		(ctrl.oneShotPlaying && ctrl.oneShotClip === "jump")
		|| (jumpAct && ctrl.activeAction === jumpAct)
	);
	const jumpTime = (jumpAct && isFinite(jumpAct.time))
		? jumpAct.time
		: (isJumpingNow && isFinite(ctrl.activeAction?.time) ? ctrl.activeAction.time : 0);

	let triggered = false;
	if (isJumpingNow && !instance._wasOwnerJumping) {
		triggered = true;
	} else if (isJumpingNow && instance._wasOwnerJumping && jumpTime < (instance._lastOwnerJumpTime || 0) - 0.12) {
		// Detect rapid back-to-back jump restarts (e.g. bunny-hop / Auto-Jump)
		triggered = true;
	}
	instance._wasOwnerJumping = isJumpingNow;
	instance._lastOwnerJumpTime = isJumpingNow ? jumpTime : 0;
	return triggered;
}

function spkmodDisposePetInstance(instance) {
	if (!instance || instance.disposed) return;
	instance.disposed = true;
	if (instance.monsterTempId) {
		_spkmodDetachedMonsterEntries.delete(instance.monsterTempId);
	}
	if (instance.monsterEntry?.visual?.dispose) {
		try { instance.monsterEntry.visual.dispose(); } catch (_) {}
	}
	if (instance.mixer) {
		try {
			instance.mixer.stopAllAction();
			if (typeof instance.mixer.uncacheRoot === "function" && typeof instance.mixer.getRoot === "function") {
				instance.mixer.uncacheRoot(instance.mixer.getRoot());
			}
		} catch (_) {}
		instance.mixer = null;
	}
	if (instance._ownsVisualResources && instance.modelHolder) {
		const disposedGeoms = new Set();
		const disposedMats = new Set();
		const disposedTex = new Set();
		try {
			instance.modelHolder.traverse(obj => {
				if (!obj || !obj.isMesh) return;
				if (obj.geometry && !disposedGeoms.has(obj.geometry)) {
					disposedGeoms.add(obj.geometry);
					obj.geometry.dispose?.();
				}
				const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
				for (const m of mats) {
					if (!m || disposedMats.has(m)) continue;
					disposedMats.add(m);
					if (m.map && !disposedTex.has(m.map)) {
						disposedTex.add(m.map);
						m.map.dispose?.();
					}
					m.dispose?.();
				}
			});
		} catch (_) {}
	}
	if (instance.kommyBlink) {
		try {
			instance.kommyBlink.awakeTex?.dispose?.();
			instance.kommyBlink.asleepTex?.dispose?.();
		} catch (_) {}
		instance.kommyBlink = null;
	}
	if (typeof gameState !== "undefined" && gameState?.chatBubbles?.remove) {
		try {
			gameState.chatBubbles.remove(["spkmod_pet_bubble_" + instance.ownerKey]);
		} catch (_) {}
	}
	if (instance.modelHolder && typeof instance.modelHolder.clear === "function") {
		try { instance.modelHolder.clear(); } catch (_) {}
	}
	if (instance.speechAnchor && typeof instance.speechAnchor.clear === "function") {
		try { instance.speechAnchor.clear(); } catch (_) {}
	}
	if (instance.root) {
		if (instance.root.parent) {
			instance.root.parent.remove(instance.root);
		}
		if (typeof gameState !== "undefined" && gameState?.scene && typeof gameState.scene.remove === "function") {
			gameState.scene.remove(instance.root);
		}
	}
}

function spkmodSweepScenePetRoots(exactNameOrPrefix, keepRoot = null, matchPrefix = false) {
	if (typeof gameState === "undefined" || !gameState?.scene?.children) return;
	const children = gameState.scene.children;
	for (let i = children.length - 1; i >= 0; i--) {
		const child = children[i];
		if (!child || child === keepRoot || typeof child.name !== "string") continue;
		const hit = matchPrefix ? child.name.startsWith(exactNameOrPrefix) : (child.name === exactNameOrPrefix);
		if (hit) {
			gameState.scene.remove(child);
		}
	}
}

async function spkmodCreatePetInstance(ownerKey, pet, isLocal, resolveContainerFn, resolveRemotePlayerFn) {
	const isAborted = spkmodCosmeticBuildGuard("pets", spkmodIsPetsSystemEnabled);
	if (isAborted()) return null;
	const THREE = (window.THREE && window.THREE.Group && window.THREE.Mesh && window.THREE.BoxGeometry)
		? window.THREE
		: ((typeof spkmodEnsureThree === "function") ? await spkmodEnsureThree() : window.THREE);
	if (!THREE || !THREE.Group || typeof gameState === "undefined" || !gameState?.scene) return null;
	if (!await spkmodWaitForCosmeticBuildTurn("pets", isAborted)) return null;
	if (!_spkmodPetSpeechRequested) {
		_spkmodPetSpeechRequested = true;
		void fetchRemotePetSpeech();
	}

	const root = new THREE.Group();
	root.name = "spkmod_pet_root_" + ownerKey;
	const modelHolder = new THREE.Group();
	modelHolder.name = "spkmod_pet_model_holder";
	const speechAnchor = new THREE.Group();
	speechAnchor.name = "spkmod_pet_speech_anchor";
	root.add(modelHolder, speechAnchor);

	const ownerContainer = resolveContainerFn?.();
	const initOwnerScale = spkmodGetOwnerVisualScale({ isLocal, resolveRemotePlayer: resolveRemotePlayerFn });
	modelHolder.scale.setScalar(initOwnerScale);
	const initOwnerYaw = ownerContainer?.rotation ? (ownerContainer.rotation.y || 0) : 0;
	const initSide = Math.random() < 0.5 ? -1 : 1;
	const initSpawnAng = initOwnerYaw + initSide * (1.25 + Math.random() * 1.15);
	const initScaleBias = initOwnerScale >= 1 ? Math.min(1.8, (initOwnerScale - 1) * 0.85) : Math.max(-0.55, (initOwnerScale - 1) * 0.75);
	const initDist = Math.max(1.5, (pet?.moveMode === "fly" ? 2.85 : 2.55) + initScaleBias) + Math.random() * 1.1;
	if (ownerContainer?.position) {
		root.position.set(
			ownerContainer.position.x + Math.sin(initSpawnAng) * initDist,
			ownerContainer.position.y,
			ownerContainer.position.z + Math.cos(initSpawnAng) * initDist
		);
	}
	gameState.scene.add(root);

	const now = performance.now();
	const instance = {
		ownerKey,
		pet,
		isLocal,
		resolveContainer: resolveContainerFn,
		resolveRemotePlayer: resolveRemotePlayerFn,
		root,
		modelHolder,
		speechAnchor,
		mixer: null,
		monsterEntry: null,
		monsterTempId: null,
		spinningParts: [],
		wheels: [],
		walkPhase: Math.random() * Math.PI * 2,
		idlePhase: Math.random() * Math.PI * 2,
		orbitAngle: Math.random() * Math.PI * 2,
		lastX: root.position.x,
		lastZ: root.position.z,
		lastOwnerX: ownerContainer?.position ? ownerContainer.position.x : root.position.x,
		lastOwnerZ: ownerContainer?.position ? ownerContainer.position.z : root.position.z,
		ownerMovingUntilMs: 0,
		ownerMoveYaw: initOwnerYaw,
		wanderTargetX: root.position.x,
		wanderTargetZ: root.position.z,
		hasWanderTarget: false,
		nextWanderAtMs: now + 2200 + Math.random() * 3200,
		wanderSpeedMps: 1.9,
		walkSide: initSide,
		followDistTarget: initDist,
		followDistCurrent: initDist,
		sideOffsetTarget: initSide * (0.5 + Math.random() * 0.8),
		sideOffsetCurrent: initSide * 0.65,
		nextWalkShiftAtMs: now + 4200 + Math.random() * 4800,
		hoverHeightTarget: 1.25 + Math.random() * 0.35,
		hoverHeightCurrent: 1.32,
		idleLookYaw: initOwnerYaw,
		nextIdleLookAtMs: now + 1800 + Math.random() * 3200,
		velX: 0,
		velZ: 0,
		nextTalkAtMs: now + 14000 + Math.random() * 22000,
		nextDanceFxAtMs: 0,
		forceDanceUntil: 0,
		danceStyleId: null,
		danceElapsed: 0,
		danceDir: 1,
		_wasDancing: false,
		forceFallDownUntil: 0,
		petJumpActive: false,
		petJumpElapsed: 0,
		petJumpDuration: 0.60,
		pendingJumpAtMs: 0,
		_wasOwnerJumping: false,
		_lastOwnerJumpTime: 0,
		_petFallDownActive: false,
		_petFallDownUsingNativeClip: false,
		fallDownBlend: 0,
		fallDownSide: Math.random() < 0.5 ? -1 : 1,
		ownerScaleCurrent: initOwnerScale,
		ownerScaleTarget: initOwnerScale,
		_lastBubbleScale: initOwnerScale,
		disposed: false
	};

	instance.isBuildAborted = () => instance.disposed || isAborted();
	spkmodInstantiatePetVisual(pet, instance).catch(err => {
		if (!instance.isBuildAborted()) console.warn("[SpeakiMod+] Pet visual failed:", err);
	});
	return instance;
}

// ============================================================================
// 7. 60 FPS PET FOLLOW, PORING BOUNCE, FLY, IDLE & DANCE ANIMATION LOOP
// ============================================================================
let _spkmodPetLoopLastMs = performance.now();

function spkmodNormalizeAngleDiff(targetYaw, currentYaw) {
	return ((targetYaw - currentYaw + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI;
}

function spkmodGetPetComfortRange(inst) {
	const isFlyer = inst?.pet?.moveMode === "fly";
	const scaleMul = (isFinite(inst?.ownerScaleCurrent) && inst.ownerScaleCurrent > 0) ? inst.ownerScaleCurrent : 1;
	const visualH = Math.max(inst?.pet?.targetHeight || 0.65, inst?._peakVisualTopY || 0) * scaleMul;
	const sizeExtra = visualH > 1.0 ? Math.min(1.65, (visualH - 1.0) * 0.55) : 0;
	const scaleBias = scaleMul >= 1
		? Math.min(1.6, (scaleMul - 1) * 0.75)
		: Math.max(-0.55, (scaleMul - 1) * 0.70);
	const minR = Math.max(1.35, (isFlyer ? 2.40 : 2.15) + sizeExtra + scaleBias);
	const maxR = Math.max(2.75, (isFlyer ? 4.55 : 4.20) + sizeExtra + scaleBias * 1.2);
	return { minR, maxR };
}

function spkmodPickIdleWanderPoint(inst, ownerPos, ownerYaw) {
	const { minR, maxR } = spkmodGetPetComfortRange(inst);
	const isFlyer = inst?.pet?.moveMode === "fly";
	const curX = inst.root.position.x;
	const curZ = inst.root.position.z;

	let bestX = ownerPos.x + minR;
	let bestZ = ownerPos.z;
	let bestScore = -1;

	for (let attempt = 0; attempt < 8; attempt++) {
		// Pick a relaxed spot anywhere around the owner, preferring direct straight-line strolls that don't cut through the owner
		const ang = Math.random() < 0.65
			? (ownerYaw + (Math.random() < 0.5 ? 1 : -1) * (0.75 + Math.random() * 1.95))
			: (Math.random() * Math.PI * 2);
		const r = minR + Math.random() * (maxR - minR);
		const cx = ownerPos.x + Math.sin(ang) * r;
		const cz = ownerPos.z + Math.cos(ang) * r;
		const moveDist = Math.hypot(cx - curX, cz - curZ);

		// Check closest distance from the straight path (cur -> candidate) to the owner's position
		const segX = cx - curX;
		const segZ = cz - curZ;
		const segLenSq = segX * segX + segZ * segZ || 1;
		const tProj = Math.max(0, Math.min(1, ((ownerPos.x - curX) * segX + (ownerPos.z - curZ) * segZ) / segLenSq));
		const closestX = curX + segX * tProj;
		const closestZ = curZ + segZ * tProj;
		const pathClearance = Math.hypot(closestX - ownerPos.x, closestZ - ownerPos.z);

		let score = (moveDist >= 1.1 && moveDist <= 3.6) ? 10 : Math.min(moveDist, 6);
		if (pathClearance >= 1.35) score += 8;
		else if (pathClearance < 0.9) score -= 6;
		score += Math.random() * 1.5;

		if (score > bestScore) {
			bestScore = score;
			bestX = cx;
			bestZ = cz;
		}
	}

	inst.wanderTargetX = bestX;
	inst.wanderTargetZ = bestZ;
	inst.hasWanderTarget = true;
	inst.wanderSpeedMps = isFlyer
		? (1.75 + Math.random() * 0.95)
		: (1.55 + Math.random() * 0.85);
	if (isFlyer) {
		inst.hoverHeightTarget = 1.18 + Math.random() * 0.58;
	}
}

function spkmodUpdateSinglePetInstance(inst, dt, nowMs, preResolvedContainer) {
	if (!inst || inst.disposed || !inst.root) return;
	if (typeof gameState === "undefined" || !gameState?.scene) return;

	if (inst.root.parent !== gameState.scene) {
		gameState.scene.add(inst.root);
	}

	const ownerContainer = preResolvedContainer !== undefined ? preResolvedContainer : inst.resolveContainer?.();
	if (!ownerContainer || !ownerContainer.position) {
		inst.root.visible = false;
		return;
	}

	// Hide remote pets if setting is off, owner is hidden, or owner is > 28m away (distance culling)
	let remoteAnimThrottleSec = 0;
	if (!inst.isLocal) {
		if (!window.spkmodPetSettings.showRemotePets || ownerContainer.visible === false) {
			inst.root.visible = false;
			return;
		}
		const myPos = gameState?.playerContainer?.position;
		if (myPos) {
			const dxMe = ownerContainer.position.x - myPos.x;
			const dzMe = ownerContainer.position.z - myPos.z;
			const distSq = dxMe * dxMe + dzMe * dzMe;
			if (distSq > 784) { // 28 * 28
				inst.root.visible = false;
				return;
			}
			if (distSq > 144) { // 12 * 12
				remoteAnimThrottleSec = 0.05; // ~20 FPS skeletal animation LOD for distant remote pets
			}
		}
	}
	inst.root.visible = true;

	const ownerPos = ownerContainer.position;
	const ownerYaw = ownerContainer.rotation ? (ownerContainer.rotation.y || 0) : 0;
	const ownerCtrl = spkmodGetOwnerAnimController(inst);
	const isFallenDown = spkmodIsOwnerFallenDown(inst, ownerCtrl, nowMs);
	const isDancing = !isFallenDown && spkmodIsOwnerDancing(inst, ownerCtrl, nowMs);
	if (isDancing && !inst._wasDancing) {
		spkmodPickRandomPetDance(inst);
	}
	inst._wasDancing = isDancing;
	if (isDancing) {
		inst.danceElapsed = (inst.danceElapsed || 0) + dt;
	}
	const isFlyer = inst.pet.moveMode === "fly";

	// Sync pet size with owner's active Resizer Potion scale (smoothly eases on drink/expire, preserves across pet swaps)
	const targetOwnerScale = spkmodGetOwnerVisualScale(inst);
	inst.ownerScaleTarget = targetOwnerScale;
	const curOwnerScale = (isFinite(inst.ownerScaleCurrent) && inst.ownerScaleCurrent > 0) ? inst.ownerScaleCurrent : 1;
	const scaleDiff = targetOwnerScale - curOwnerScale;
	inst.ownerScaleCurrent = Math.abs(scaleDiff) < 0.002
		? targetOwnerScale
		: curOwnerScale + scaleDiff * Math.min(1, dt * 10);
	const ownerScale = (isFinite(inst.ownerScaleCurrent) && inst.ownerScaleCurrent > 0) ? inst.ownerScaleCurrent : 1;
	if (Math.abs(ownerScale - (inst._lastBubbleScale || 1)) > 0.02) {
		inst._lastBubbleScale = ownerScale;
		spkmodRepositionPetBubbleIfActive(inst);
	}

	const { minR, maxR } = spkmodGetPetComfortRange(inst);

	// Detect owner jump (Spacebar, Jump emote, Auto-Jump, or remote player jump)
	if (!isFallenDown && spkmodCheckOwnerJumpTrigger(inst, ownerCtrl)) {
		inst.pendingJumpAtMs = nowMs + 55 + Math.random() * 55;
	}
	if (isFallenDown) {
		inst.pendingJumpAtMs = 0;
		inst.petJumpActive = false;
	} else if (inst.pendingJumpAtMs > 0 && nowMs >= inst.pendingJumpAtMs) {
		inst.pendingJumpAtMs = 0;
		inst.petJumpActive = true;
		inst.petJumpElapsed = 0;
		inst.petJumpDuration = isFlyer ? 0.58 : 0.62;
		inst.fallDownBlend = 0;
	}

	// Sync pet lie-down / play-dead transition with owner fallDown / death state
	if (isFallenDown !== !!inst._petFallDownActive) {
		inst._petFallDownActive = isFallenDown;
		const monsterCtrl = inst.monsterEntry?.visual?.animationController;
		if (isFallenDown) {
			inst.fallDownSide = Math.random() < 0.5 ? -1 : 1;
			let usedNativeClip = false;
			if (monsterCtrl && typeof monsterCtrl.playFallDownEmote === "function") {
				try {
					usedNativeClip = !!monsterCtrl.playFallDownEmote();
				} catch (_) {}
			} else if (inst.fallAction) {
				usedNativeClip = true;
			}
			inst._petFallDownUsingNativeClip = usedNativeClip;
		} else {
			if (inst._petFallDownUsingNativeClip && monsterCtrl && typeof monsterCtrl.exitFallDown === "function") {
				try { monsterCtrl.exitFallDown(); } catch (_) {}
			}
			inst._petFallDownUsingNativeClip = false;
		}
	}

	inst.fallDownBlend = isFallenDown
		? Math.min(1, (inst.fallDownBlend || 0) + dt * 3.4)
		: Math.max(0, (inst.fallDownBlend || 0) - dt * 4.2);

	inst.idlePhase += dt * 3.4;
	inst.orbitAngle += dt * (isDancing ? 3.8 : 0.72);

	// Track whether the owner is walking/running vs standing idle
	const ownerDx = ownerPos.x - (inst.lastOwnerX ?? ownerPos.x);
	const ownerDz = ownerPos.z - (inst.lastOwnerZ ?? ownerPos.z);
	const ownerFrameMove = Math.hypot(ownerDx, ownerDz);
	const ownerSpeedMps = dt > 0 ? ownerFrameMove / dt : 0;
	if (ownerFrameMove > 0.008 && ownerSpeedMps > 0.35 && ownerFrameMove < 12) {
		inst.ownerMovingUntilMs = nowMs + 480;
		const travelYaw = Math.atan2(ownerDx, ownerDz);
		inst.ownerMoveYaw += spkmodNormalizeAngleDiff(travelYaw, inst.ownerMoveYaw) * Math.min(1, dt * 8);
	}
	inst.lastOwnerX = ownerPos.x;
	inst.lastOwnerZ = ownerPos.z;
	const ownerIsMoving = nowMs < (inst.ownerMovingUntilMs || 0);

	// Compute organic target world X/Z & desired travel speed
	let targetX = inst.root.position.x;
	let targetZ = inst.root.position.z;
	let desiredMaxSpeed = 3.6;
	let stopThreshold = 0.12;

	const distPetToOwner = Math.hypot(inst.root.position.x - ownerPos.x, inst.root.position.z - ownerPos.z);

	if (distPetToOwner > 22) {
		// Owner warped/teleported far away -> snap to a natural side spot near owner
		const snapAng = ownerYaw + (inst.walkSide || 1) * 1.65;
		const snapDist = minR + (maxR - minR) * 0.4;
		targetX = ownerPos.x + Math.sin(snapAng) * snapDist;
		targetZ = ownerPos.z + Math.cos(snapAng) * snapDist;
		inst.root.position.set(targetX, ownerPos.y, targetZ);
		inst.lastX = targetX;
		inst.lastZ = targetZ;
		inst.velX = 0;
		inst.velZ = 0;
		inst.hasWanderTarget = false;
		inst.nextWanderAtMs = nowMs + 2200 + Math.random() * 2800;
	} else if (isFallenDown) {
		// Lie still peacefully right where the pet is while owner is fallen down
		inst.hasWanderTarget = false;
		targetX = inst.root.position.x;
		targetZ = inst.root.position.z;
		stopThreshold = 0.05;
	} else if (isDancing) {
		inst.hasWanderTarget = false;
		const dStyle = inst.danceStyleId || "orbit_spin";
		const dT = inst.danceElapsed || 0;
		const dDir = inst.danceDir || 1;
		const baseR = Math.max(1.85, minR - 0.15);
		const fwdX = Math.sin(ownerYaw);
		const fwdZ = Math.cos(ownerYaw);
		const rightX = Math.cos(ownerYaw);
		const rightZ = -Math.sin(ownerYaw);

		if (dStyle === "figure_eight") {
			const t = dT * 2.1 * dDir;
			const localSide = Math.sin(t) * (baseR * 1.18);
			const localFwd = Math.sin(t * 2) * (baseR * 0.62) + baseR * 0.35;
			targetX = ownerPos.x + rightX * localSide + fwdX * localFwd;
			targetZ = ownerPos.z + rightZ * localSide + fwdZ * localFwd;
			desiredMaxSpeed = 9.5;
		} else if (dStyle === "front_shimmy") {
			const shimmy = Math.sin(dT * 5.2 * dDir) * Math.max(0.85, baseR * 0.58);
			const depth = baseR * 0.92 + Math.cos(dT * 10.4) * 0.22;
			targetX = ownerPos.x + fwdX * depth + rightX * shimmy;
			targetZ = ownerPos.z + fwdZ * depth + rightZ * shimmy;
			desiredMaxSpeed = 9.0;
		} else if (dStyle === "backflip_bounce") {
			const ang = inst.orbitAngle * 0.45 * dDir;
			const r = baseR * 0.95;
			targetX = ownerPos.x + Math.cos(ang) * r;
			targetZ = ownerPos.z + Math.sin(ang) * r;
			desiredMaxSpeed = 7.5;
		} else if (dStyle === "flower_petal") {
			const theta = dT * 1.65 * dDir;
			const r = baseR * (0.82 + 0.44 * Math.cos(theta * 4));
			targetX = ownerPos.x + Math.cos(theta) * r;
			targetZ = ownerPos.z + Math.sin(theta) * r;
			desiredMaxSpeed = 9.5;
		} else if (dStyle === "tornado_whirl") {
			const ang = dT * 5.6 * dDir;
			const r = baseR * (0.62 + 0.48 * (0.5 + 0.5 * Math.sin(dT * 2.4)));
			targetX = ownerPos.x + Math.cos(ang) * r;
			targetZ = ownerPos.z + Math.sin(ang) * r;
			desiredMaxSpeed = 12.0;
		} else if (dStyle === "zig_zag_hop") {
			const stepBeat = dT * 3.2;
			const ang = Math.floor(stepBeat) * 0.85 * dDir + (stepBeat % 1) * 0.85 * dDir;
			const zig = (Math.floor(stepBeat) % 2 === 0 ? 1.25 : 0.72);
			const r = baseR * zig;
			targetX = ownerPos.x + Math.cos(ang) * r;
			targetZ = ownerPos.z + Math.sin(ang) * r;
			desiredMaxSpeed = 10.5;
		} else if (dStyle === "moonwalk_groove") {
			const ang = dT * 2.15 * dDir;
			const r = baseR * 1.05;
			targetX = ownerPos.x + Math.cos(ang) * r;
			targetZ = ownerPos.z + Math.sin(ang) * r;
			desiredMaxSpeed = 7.5;
		} else {
			// orbit_spin (classic)
			const danceRadius = baseR + Math.sin(inst.idlePhase * 0.7) * 0.18;
			targetX = ownerPos.x + Math.cos(inst.orbitAngle * dDir) * danceRadius;
			targetZ = ownerPos.z + Math.sin(inst.orbitAngle * dDir) * danceRadius;
			desiredMaxSpeed = 8.5;
		}
		stopThreshold = 0.08;
	} else if (ownerIsMoving) {
		// Owner is walking/running -> natural world-space leash pursuit (straight chords, no circular boom-arm)
		if (inst.hasWanderTarget) {
			inst.hasWanderTarget = false;
		}
		inst.nextWanderAtMs = nowMs + 1800 + Math.random() * 2600;

		if (nowMs >= (inst.nextWalkShiftAtMs || 0)) {
			inst.nextWalkShiftAtMs = nowMs + 4200 + Math.random() * 4800;
			if (Math.random() < 0.35) {
				inst.walkSide = -(inst.walkSide || 1);
			}
			inst.followDistTarget = minR + 0.15 + Math.random() * Math.max(0.5, maxR - minR - 0.3);
			inst.sideOffsetTarget = (inst.walkSide || 1) * (0.45 + Math.random() * 0.95);
			if (isFlyer) {
				inst.hoverHeightTarget = 1.20 + Math.random() * 0.55;
			}
		}

		const blendRate = Math.min(1, dt * 1.4);
		inst.followDistCurrent = (isFinite(inst.followDistCurrent) ? inst.followDistCurrent : (minR + 0.6))
			+ ((isFinite(inst.followDistTarget) ? inst.followDistTarget : (minR + 0.6)) - (isFinite(inst.followDistCurrent) ? inst.followDistCurrent : (minR + 0.6))) * blendRate;
		inst.sideOffsetCurrent = (isFinite(inst.sideOffsetCurrent) ? inst.sideOffsetCurrent : 0.6)
			+ ((isFinite(inst.sideOffsetTarget) ? inst.sideOffsetTarget : 0.6) - (isFinite(inst.sideOffsetCurrent) ? inst.sideOffsetCurrent : 0.6)) * blendRate;

		const desiredDist = Math.max(minR, Math.min(maxR, inst.followDistCurrent));
		const heading = isFinite(inst.ownerMoveYaw) ? inst.ownerMoveYaw : ownerYaw;
		const moveDirX = Math.sin(heading);
		const moveDirZ = Math.cos(heading);
		const rightX = moveDirZ;
		const rightZ = -moveDirX;

		const stopR = Math.max(minR, desiredDist * 0.84);
		const fullPaceR = desiredDist * 1.06;

		if (distPetToOwner < minR * 0.72) {
			// Owner walked right into pet's personal space -> calmly step aside to comfort range
			const awayX = distPetToOwner > 0.05 ? (inst.root.position.x - ownerPos.x) / distPetToOwner : rightX * (inst.walkSide || 1);
			const awayZ = distPetToOwner > 0.05 ? (inst.root.position.z - ownerPos.z) / distPetToOwner : rightZ * (inst.walkSide || 1);
			targetX = ownerPos.x + awayX * (minR + 0.35) + rightX * (inst.sideOffsetCurrent * 0.35);
			targetZ = ownerPos.z + awayZ * (minR + 0.35) + rightZ * (inst.sideOffsetCurrent * 0.35);
			desiredMaxSpeed = Math.max(2.6, ownerSpeedMps * 0.95);
			stopThreshold = 0.2;
		} else if (distPetToOwner > stopR) {
			// Smooth continuous world-space leash pursuit (no binary stop/start chatter, no circular arc)
			const awayX = (inst.root.position.x - ownerPos.x) / distPetToOwner;
			const awayZ = (inst.root.position.z - ownerPos.z) / distPetToOwner;
			// Small lateral lane bias only when trailing roughly behind owner so it glides gently to a side
			const trailingDot = -(awayX * moveDirX + awayZ * moveDirZ);
			const lateralFactor = Math.max(0, trailingDot) * 0.35;
			let goalX = ownerPos.x + awayX * stopR + rightX * (inst.sideOffsetCurrent * lateralFactor);
			let goalZ = ownerPos.z + awayZ * stopR + rightZ * (inst.sideOffsetCurrent * lateralFactor);
			const gx = goalX - ownerPos.x;
			const gz = goalZ - ownerPos.z;
			const gDist = Math.hypot(gx, gz);
			if (gDist > 0.01 && gDist < minR) {
				goalX = ownerPos.x + (gx / gDist) * minR;
				goalZ = ownerPos.z + (gz / gDist) * minR;
			}
			targetX = goalX;
			targetZ = goalZ;
			const ramp = Math.min(1, (distPetToOwner - stopR) / Math.max(0.35, fullPaceR - stopR));
			const excess = Math.max(0, distPetToOwner - fullPaceR);
			desiredMaxSpeed = Math.min(12.0, ownerSpeedMps * (0.2 + 0.85 * ramp) + excess * 1.6);
			stopThreshold = 0.15;
		} else {
			// Already comfortably within range -> hold/coast naturally instead of orbiting when owner turns
			targetX = inst.root.position.x;
			targetZ = inst.root.position.z;
			stopThreshold = 0.2;
		}
	} else {
		// Owner is standing idle -> pet stays nearby, pauses, looks around, and autonomously wanders in [minR, maxR]
		if (inst.hasWanderTarget) {
			const targetDistFromOwner = Math.hypot(inst.wanderTargetX - ownerPos.x, inst.wanderTargetZ - ownerPos.z);
			if (targetDistFromOwner > maxR + 0.65 || targetDistFromOwner < minR * 0.72) {
				spkmodPickIdleWanderPoint(inst, ownerPos, ownerYaw);
			}
		} else {
			if (distPetToOwner < minR * 0.82 || distPetToOwner > maxR + 0.45) {
				// Step out of personal space or trot back if somehow out of range
				spkmodPickIdleWanderPoint(inst, ownerPos, ownerYaw);
				if (distPetToOwner > maxR + 1.2) {
					inst.wanderSpeedMps = Math.min(6.5, 2.6 + (distPetToOwner - maxR) * 1.2);
				}
			} else if (nowMs >= (inst.nextWanderAtMs || 0)) {
				spkmodPickIdleWanderPoint(inst, ownerPos, ownerYaw);
			}
		}

		if (inst.hasWanderTarget) {
			targetX = inst.wanderTargetX;
			targetZ = inst.wanderTargetZ;
			const remain = Math.hypot(targetX - inst.root.position.x, targetZ - inst.root.position.z);
			if (remain <= 0.14) {
				inst.hasWanderTarget = false;
				inst.nextWanderAtMs = nowMs + 2800 + Math.random() * 4400;
				inst.nextIdleLookAtMs = nowMs + 600 + Math.random() * 1400;
				targetX = inst.root.position.x;
				targetZ = inst.root.position.z;
			} else {
				// Gentle ease-out as pet approaches its idle wander spot
				const ease = remain < 0.85 ? Math.max(0.35, remain / 0.85) : 1.0;
				desiredMaxSpeed = (inst.wanderSpeedMps || 1.9) * ease;
				stopThreshold = 0.12;
			}
		} else {
			// Resting in place -> occasionally pick a curious gaze direction
			if (nowMs >= (inst.nextIdleLookAtMs || 0)) {
				inst.nextIdleLookAtMs = nowMs + 2200 + Math.random() * 3200;
				const roll = Math.random();
				if (roll < 0.42) {
					// Glance fondly at owner
					inst.idleLookYaw = Math.atan2(ownerPos.x - inst.root.position.x, ownerPos.z - inst.root.position.z);
				} else if (roll < 0.72) {
					// Look roughly the same way as owner
					inst.idleLookYaw = ownerYaw + (Math.random() - 0.5) * 0.9;
				} else {
					// Curious glance around the environment
					inst.idleLookYaw = inst.modelHolder.rotation.y + (Math.random() - 0.5) * 2.4;
				}
			}
		}
	}

	// Compute desired velocity with gentle personal-space skirting around the owner
	const dx = targetX - inst.root.position.x;
	const dz = targetZ - inst.root.position.z;
	const distToTarget = Math.hypot(dx, dz);

	let desVelX = 0;
	let desVelZ = 0;
	if (distToTarget > stopThreshold) {
		let dirX = dx / distToTarget;
		let dirZ = dz / distToTarget;

		// Only gently nudge outward if path gets right up against the owner's body
		const avoidR = Math.max(0.75, Math.min(2.8, 1.15 * ownerScale));
		if (!isDancing && distPetToOwner > 0.05 && distPetToOwner < avoidR) {
			const toOwnerX = (ownerPos.x - inst.root.position.x) / distPetToOwner;
			const toOwnerZ = (ownerPos.z - inst.root.position.z) / distPetToOwner;
			const approachDot = dirX * toOwnerX + dirZ * toOwnerZ;
			if (approachDot > 0.25) {
				const cross = toOwnerX * dirZ - toOwnerZ * dirX;
				const sideSign = cross >= 0 ? 1 : -1;
				const tangX = -toOwnerZ * sideSign;
				const tangZ = toOwnerX * sideSign;
				const pushOut = (avoidR - distPetToOwner) / avoidR;
				dirX = dirX * 0.45 + tangX * 0.35 - toOwnerX * (0.75 * pushOut);
				dirZ = dirZ * 0.45 + tangZ * 0.35 - toOwnerZ * (0.75 * pushOut);
				const dLen = Math.hypot(dirX, dirZ) || 1;
				dirX /= dLen;
				dirZ /= dLen;
			}
		}

		const spd = Math.min(desiredMaxSpeed, distToTarget / Math.max(dt, 0.016));
		desVelX = dirX * spd;
		desVelZ = dirZ * spd;
	}

	// Smooth velocity damping for natural starts, stops, and turns
	const damp = 1 - Math.exp(-dt * (isDancing ? 14.0 : 8.5));
	inst.velX = (inst.velX || 0) + (desVelX - (inst.velX || 0)) * damp;
	inst.velZ = (inst.velZ || 0) + (desVelZ - (inst.velZ || 0)) * damp;
	if (Math.hypot(inst.velX, inst.velZ) < 0.02 && distToTarget <= stopThreshold) {
		inst.velX = 0;
		inst.velZ = 0;
	}
	inst.root.position.x += inst.velX * dt;
	inst.root.position.z += inst.velZ * dt;

	const frameMoved = Math.hypot(inst.root.position.x - inst.lastX, inst.root.position.z - inst.lastZ);
	const moveSpeedMps = dt > 0 ? frameMoved / dt : 0;
	const isMoving = moveSpeedMps > 0.22;

	// Spin wheels if vehicle pet (scale angular velocity by wheel radius when resized)
	if (inst.wheels && inst.wheels.length > 0 && frameMoved > 0.0005) {
		const wheelAngle = frameMoved / Math.max(0.05, 0.14 * ownerScale);
		for (const w of inst.wheels) {
			w.rotation.x += wheelAngle;
		}
	}

	// Spin propellers / rotors / turrets (power down gently while lying down)
	if (inst.spinningParts && inst.spinningParts.length > 0) {
		const spinFactor = 1 - (inst.fallDownBlend || 0) * 0.92;
		for (const sp of inst.spinningParts) {
			sp.rotation.y += dt * 14.0 * spinFactor;
		}
	}

	// Smooth yaw facing
	if ((inst.fallDownBlend || 0) > 0.25) {
		// Keep fallen pet lying steadily without spinning on the floor
	} else if (isDancing) {
		const dStyle = inst.danceStyleId || "orbit_spin";
		const dT = inst.danceElapsed || 0;
		const dDir = inst.danceDir || 1;
		if (dStyle === "front_shimmy") {
			const toOwnerYaw = Math.atan2(ownerPos.x - inst.root.position.x, ownerPos.z - inst.root.position.z);
			const desiredYaw = toOwnerYaw + Math.sin(dT * 5.2 * dDir) * 0.45;
			inst.modelHolder.rotation.y += spkmodNormalizeAngleDiff(desiredYaw, inst.modelHolder.rotation.y) * Math.min(1, dt * 12);
		} else if (dStyle === "figure_eight" || dStyle === "flower_petal") {
			if (frameMoved > 0.002) {
				const desiredYaw = Math.atan2(inst.root.position.x - inst.lastX, inst.root.position.z - inst.lastZ);
				inst.modelHolder.rotation.y += spkmodNormalizeAngleDiff(desiredYaw, inst.modelHolder.rotation.y) * Math.min(1, dt * 10);
			}
		} else if (dStyle === "moonwalk_groove") {
			// Face opposite to travel direction for classic moonwalk, with periodic flourish spins
			const spinWindow = dT % 3.2;
			if (spinWindow > 2.65) {
				inst.modelHolder.rotation.y += dt * 14.0 * dDir;
			} else if (frameMoved > 0.002) {
				const backwardYaw = Math.atan2(inst.lastX - inst.root.position.x, inst.lastZ - inst.root.position.z);
				inst.modelHolder.rotation.y += spkmodNormalizeAngleDiff(backwardYaw, inst.modelHolder.rotation.y) * Math.min(1, dt * 10);
			}
		} else if (dStyle === "tornado_whirl") {
			inst.modelHolder.rotation.y += dt * 16.5 * dDir;
		} else if (dStyle === "backflip_bounce") {
			const toOwnerYaw = Math.atan2(ownerPos.x - inst.root.position.x, ownerPos.z - inst.root.position.z);
			inst.modelHolder.rotation.y += spkmodNormalizeAngleDiff(toOwnerYaw, inst.modelHolder.rotation.y) * Math.min(1, dt * 8);
		} else if (dStyle === "zig_zag_hop") {
			inst.modelHolder.rotation.y += dt * 5.5 * dDir;
		} else {
			inst.modelHolder.rotation.y += dt * 7.2 * dDir;
		}
	} else if (isMoving && frameMoved > 0.002) {
		const desiredYaw = Math.atan2(inst.root.position.x - inst.lastX, inst.root.position.z - inst.lastZ);
		const diff = spkmodNormalizeAngleDiff(desiredYaw, inst.modelHolder.rotation.y);
		inst.modelHolder.rotation.y += diff * Math.min(1, dt * 8.5);
	} else {
		// Curiously look toward idle gaze target (owner, ahead, or surroundings)
		const targetLookYaw = isFinite(inst.idleLookYaw) ? inst.idleLookYaw : ownerYaw;
		const diff = spkmodNormalizeAngleDiff(targetLookYaw, inst.modelHolder.rotation.y);
		inst.modelHolder.rotation.y += diff * Math.min(1, dt * 3.6);
	}

	// Ground height + Vertical Bounce / Hover / Jump / FallDown / Idle Bop / Dance Jump
	const baseY = ownerPos.y;
	if (Math.abs(inst.root.position.y - baseY) > 4) {
		inst.root.position.y = baseY;
	} else {
		inst.root.position.y += (baseY - inst.root.position.y) * Math.min(1, dt * 12);
	}

	let poseY = 0;
	let poseSX = 1, poseSY = 1, poseSZ = 1;
	let poseRotX = inst.modelHolder.rotation.x;
	let poseRotZ = inst.modelHolder.rotation.z;

	const flyerHoverScale = Math.max(0.55, Math.min(2.2, 0.35 + 0.65 * ownerScale));
	const hopScale = Math.max(0.45, Math.min(2.2, ownerScale));

	if (isDancing) {
		const dStyle = inst.danceStyleId || "orbit_spin";
		const dT = inst.danceElapsed || 0;
		const dDir = inst.danceDir || 1;
		const baseHover = isFlyer ? (1.15 * flyerHoverScale) : 0;
		inst.walkPhase += dt * 11.0;

		if (dStyle === "figure_eight") {
			const hop = Math.abs(Math.sin(dT * 7.5));
			poseY = baseHover + hop * 0.36 * hopScale;
			const squash = Math.cos(dT * 15.0) * 0.12;
			poseSX = 1 + squash;
			poseSY = 1 - squash * 1.15;
			poseSZ = 1 + squash;
			poseRotZ = Math.cos(dT * 2.1 * dDir) * 0.36;
			poseRotX = Math.sin(dT * 7.5) * 0.12;
		} else if (dStyle === "front_shimmy") {
			const bounce = Math.abs(Math.sin(dT * 10.4));
			poseY = baseHover + bounce * 0.32 * hopScale;
			const squash = Math.sin(dT * 10.4) * 0.14;
			poseSX = 1 + squash;
			poseSY = 1 - squash * 1.1;
			poseSZ = 1 + squash;
			poseRotZ = Math.sin(dT * 10.4 * dDir) * 0.34;
			poseRotX = Math.sin(dT * 5.2) * 0.18;
		} else if (dStyle === "backflip_bounce") {
			const cycle = (dT * 1.35) % 1;
			if (cycle < 0.72) {
				const p = cycle / 0.72;
				const arc = 4 * p * (1 - p);
				poseY = baseHover + arc * 1.15 * hopScale;
				poseRotX = -p * Math.PI * 2;
				poseRotZ = Math.sin(p * Math.PI) * 0.12 * dDir;
				poseSX = 1 - arc * 0.1;
				poseSY = 1 + arc * 0.16;
				poseSZ = 1 - arc * 0.1;
			} else {
				const lp = (cycle - 0.72) / 0.28;
				const landSquash = Math.sin(lp * Math.PI) * 0.24;
				poseY = baseHover;
				poseRotX = 0;
				poseRotZ = 0;
				poseSX = 1 + landSquash;
				poseSY = 1 - landSquash * 1.15;
				poseSZ = 1 + landSquash;
			}
		} else if (dStyle === "flower_petal") {
			const floatWave = 0.5 + 0.5 * Math.sin(dT * 4.2);
			poseY = baseHover + (0.14 + floatWave * 0.42) * hopScale;
			const sway = Math.sin(dT * 3.3);
			poseSX = 1 + sway * 0.08;
			poseSY = 1 - sway * 0.08;
			poseSZ = 1 + sway * 0.08;
			poseRotZ = Math.sin(dT * 3.3 * dDir) * 0.28;
			poseRotX = Math.cos(dT * 3.3) * 0.16;
		} else if (dStyle === "tornado_whirl") {
			const lift = 0.5 + 0.5 * Math.sin(dT * 2.4 + Math.PI);
			poseY = baseHover + (0.18 + lift * 0.58) * hopScale;
			poseSX = 0.92 + Math.sin(dT * 14) * 0.08;
			poseSY = 1.12 - Math.sin(dT * 14) * 0.08;
			poseSZ = 0.92 + Math.sin(dT * 14) * 0.08;
			poseRotX = Math.sin(dT * 7.5) * 0.28;
			poseRotZ = Math.cos(dT * 7.5) * 0.28;
		} else if (dStyle === "zig_zag_hop") {
			const beat = (dT * 3.2) % 1;
			const arc = 4 * beat * (1 - beat);
			poseY = baseHover + arc * 0.68 * hopScale;
			const squash = (beat < 0.16 || beat > 0.84) ? 0.18 : -0.10 * arc;
			poseSX = 1 + squash;
			poseSY = 1 - squash * 1.15;
			poseSZ = 1 + squash;
			poseRotZ = (Math.floor(dT * 3.2) % 2 === 0 ? 1 : -1) * arc * 0.32;
			poseRotX = (0.5 - beat) * 0.26 * arc;
		} else if (dStyle === "moonwalk_groove") {
			const slideBob = Math.abs(Math.sin(dT * 6.4)) * 0.14;
			poseY = baseHover + slideBob * hopScale;
			const groove = Math.sin(dT * 6.4) * 0.08;
			poseSX = 1 + groove;
			poseSY = 1 - groove;
			poseSZ = 1 + groove;
			poseRotX = -0.22 + Math.sin(dT * 6.4) * 0.08;
			poseRotZ = Math.sin(dT * 3.2 * dDir) * 0.18;
		} else {
			// orbit_spin (classic)
			const jumpWave = Math.abs(Math.sin(inst.walkPhase));
			poseY = baseHover + jumpWave * 0.46 * hopScale;
			const squash = Math.cos(inst.walkPhase * 2) * 0.15;
			poseSX = 1 + squash;
			poseSY = 1 - squash * 1.2;
			poseSZ = 1 + squash;
			poseRotZ = Math.sin(inst.walkPhase) * 0.24;
			poseRotX = Math.cos(inst.walkPhase * 0.5) * 0.14;
		}

		if (nowMs >= inst.nextDanceFxAtMs && gameState?.skillParticles) {
			inst.nextDanceFxAtMs = nowMs + 750;
			const danceDef = SPKMOD_PET_DANCES.find(d => d.id === dStyle);
			try {
				gameState.skillParticles.emit({
					count: 6,
					texture: "star4",
					color: danceDef?.color || "#ffd700",
					axis: "up",
					coneAngleDeg: 55,
					speedMinMps: 0.8,
					speedMaxMps: 2.0,
					gravityMps2: 2.2,
					sizeM: 0.22,
					lifeSecMin: 0.35,
					lifeSecMax: 0.7,
					spawnJitterSec: 0.02
				}, inst.root.position);
			} catch (_) {}
		}
	} else if (isFlyer) {
		const targetHover = isFinite(inst.hoverHeightTarget) ? inst.hoverHeightTarget : 1.32;
		inst.hoverHeightCurrent = (isFinite(inst.hoverHeightCurrent) ? inst.hoverHeightCurrent : 1.32)
			+ (targetHover - (isFinite(inst.hoverHeightCurrent) ? inst.hoverHeightCurrent : 1.32)) * Math.min(1, dt * 1.6);
		const hoverBob = Math.sin(inst.idlePhase * 1.15) * 0.13 * hopScale;
		poseY = inst.hoverHeightCurrent * flyerHoverScale + hoverBob;
		const breathe = 1 + Math.sin(inst.idlePhase) * 0.03;
		poseSX = breathe;
		poseSY = breathe;
		poseSZ = breathe;
		const targetPitch = isMoving ? Math.min(0.24, moveSpeedMps * 0.04) : Math.sin(inst.idlePhase * 0.7) * 0.04;
		poseRotX = inst.modelHolder.rotation.x + (targetPitch - inst.modelHolder.rotation.x) * Math.min(1, dt * 8);
		poseRotZ = Math.cos(inst.idlePhase * 0.8) * 0.06;
	} else if (inst.pet.id === "urorong") {
		// A snake glides close to the ground; the clip supplies the tail movement.
		inst.walkPhase += dt * (isMoving ? 7 : 2.6);
		poseY = Math.abs(Math.sin(inst.walkPhase)) * 0.008 * hopScale;
		poseRotX = 0;
		poseRotZ = Math.sin(inst.walkPhase) * (isMoving ? 0.018 : 0.006);
	} else if (isMoving) {
		// Poring-style walking bounce!
		inst.walkPhase += dt * Math.min(13.5, Math.max(7.2, moveSpeedMps * 2.15));
		const hop = Math.abs(Math.sin(inst.walkPhase));
		poseY = hop * Math.min(0.34, 0.18 + moveSpeedMps * 0.045) * hopScale;
		const squash = Math.cos(inst.walkPhase * 2) * 0.13;
		poseSX = 1 + squash;
		poseSY = 1 - squash * 1.25;
		poseSZ = 1 + squash;
		poseRotX = Math.sin(inst.walkPhase) * 0.12;
		poseRotZ = 0;
	} else {
		// Gentle Poring idle bounce / bop
		const bop = Math.max(0, Math.sin(inst.idlePhase)) * 0.075 * hopScale;
		const squash = Math.sin(inst.idlePhase) * 0.045;
		poseY = bop;
		poseSX = 1 - squash * 0.6;
		poseSY = 1 + squash;
		poseSZ = 1 - squash * 0.6;
		poseRotX = inst.modelHolder.rotation.x * 0.85;
		poseRotZ = Math.sin(inst.idlePhase * 0.5) * 0.03;
	}

	// Overlay joyful parabolic Jump arc (mimicking owner jump!)
	if (inst.petJumpActive) {
		inst.petJumpElapsed = (inst.petJumpElapsed || 0) + dt;
		const dur = inst.petJumpDuration || 0.60;
		if (inst.petJumpElapsed >= dur) {
			inst.petJumpActive = false;
		} else {
			const p = inst.petJumpElapsed / dur;
			const arc = 4 * p * (1 - p); // Smooth 0 -> 1 -> 0 parabola
			if (isFlyer) {
				const baseH = (isFinite(inst.hoverHeightCurrent) ? inst.hoverHeightCurrent : 1.32) * flyerHoverScale;
				poseY = baseH + arc * 0.68 * hopScale;
				const stretch = arc * 0.08;
				poseSX = 1 - stretch * 0.5;
				poseSY = 1 + stretch;
				poseSZ = 1 - stretch * 0.5;
				poseRotX = -arc * 0.26;
				poseRotZ = Math.sin(p * Math.PI * 2) * 0.24;
			} else {
				poseY = arc * 0.92 * hopScale;
				let stretchY = 0;
				if (p < 0.15) {
					stretchY = -0.18 * Math.sin((p / 0.15) * Math.PI);
				} else if (p > 0.84) {
					stretchY = -0.20 * Math.sin(((p - 0.84) / 0.16) * Math.PI);
				} else {
					stretchY = 0.16 * arc;
				}
				poseSX = 1 - stretchY * 0.55;
				poseSY = 1 + stretchY;
				poseSZ = 1 - stretchY * 0.55;
				poseRotX = (0.5 - p) * 0.34 * arc;
				poseRotZ = 0;
			}
		}
	}

	// Overlay Lie Down / Play Dead pose (smoothly eases down and back up)
	const keepUpright = inst.pet.spec?.keepUpright;
	if ((inst.fallDownBlend || 0) > 0.001) {
		const b = inst.fallDownBlend;
		const ease = 1 - Math.pow(1 - b, 3);
		const sleepyBreathe = Math.sin(inst.idlePhase * 0.45) * 0.025 * ease;
		if (inst._petFallDownUsingNativeClip || keepUpright) {
			// Settle onto the floor without adding the procedural side-flop.
			poseY = poseY * (1 - ease) + 0.02 * ownerScale * ease;
			poseRotX = poseRotX * (1 - ease);
			poseRotZ = poseRotZ * (1 - ease);
			poseSX = poseSX * (1 - ease) + (1 + sleepyBreathe) * ease;
			poseSY = poseSY * (1 - ease) + (1 - sleepyBreathe) * ease;
			poseSZ = poseSZ * (1 - ease) + (1 + sleepyBreathe) * ease;
		} else {
			// Procedural dramatic side-flop resting flush on the ground
			const fallFloorY = Math.max(0.14, Math.min(0.32, (inst.pet?.targetHeight || 0.65) * 0.34)) * ownerScale;
			const settleBounce = b > 0.78 ? Math.sin(((b - 0.78) / 0.22) * Math.PI) * 0.05 * hopScale : 0;
			const targetRoll = (inst.fallDownSide || 1) * (Math.PI * 0.47);
			poseY = poseY * (1 - ease) + (fallFloorY + settleBounce) * ease;
			poseRotX = poseRotX * (1 - ease);
			poseRotZ = poseRotZ * (1 - ease) + targetRoll * ease;
			poseSX = poseSX * (1 - ease) + (1 + sleepyBreathe) * ease;
			poseSY = poseSY * (1 - ease) + (1 - sleepyBreathe) * ease;
			poseSZ = poseSZ * (1 - ease) + (1 + sleepyBreathe) * ease;
		}
	}

	inst.modelHolder.position.y = poseY;
	inst.modelHolder.scale.set(poseSX * ownerScale, poseSY * ownerScale, poseSZ * ownerScale);
	inst.modelHolder.rotation.x = keepUpright ? 0 : poseRotX;
	inst.modelHolder.rotation.z = keepUpright ? 0 : poseRotZ;

	// Keep speech bubble anchor synced with pet vertical hover/bounce height
	if (inst.speechAnchor) {
		inst.speechAnchor.position.y = inst.modelHolder.position.y;
	}

	// Update native monster visual or GLTF/FBX AnimationMixer (with LOD throttling for distant remote pets)
	let animStepDt = dt;
	let shouldStepAnim = true;
	if (remoteAnimThrottleSec > 0) {
		inst._animAccumDt = (inst._animAccumDt || 0) + dt;
		if (inst._animAccumDt >= remoteAnimThrottleSec) {
			animStepDt = inst._animAccumDt;
			inst._animAccumDt = 0;
		} else {
			shouldStepAnim = false;
		}
	}

	if (inst.monsterEntry && inst.monsterEntry.visual) {
		try {
			const curVisual = inst.monsterEntry.visual;
			const mCtrl = curVisual.animationController;
			// Only sanitize & measure ONCE per visual (and on async upgradeToSkinned swap) instead of traversing every frame!
			if (inst._sanitizedMonsterVisual !== curVisual) {
				inst._sanitizedMonsterVisual = curVisual;
				inst._lastMeasuredMonsterVisual = curVisual;
				inst._lastMonsterLoco = null;
				inst._peakVisualTopY = 0;
				inst._cachedVisualTopY = 0;
				spkmodDisableRaycastAndSanitize(inst.monsterEntry.container, true);
				if (isFallenDown && mCtrl && typeof mCtrl.playFallDownEmote === "function") {
					inst._petFallDownUsingNativeClip = !!mCtrl.playFallDownEmote();
				}
				spkmodRepositionPetBubbleIfActive(inst);
			}
			if (!isFallenDown && mCtrl && typeof mCtrl.setLocomotion === "function") {
				const wantLoco = !!(isMoving || isDancing);
				if (inst._lastMonsterLoco !== wantLoco) {
					inst._lastMonsterLoco = wantLoco;
					mCtrl.setLocomotion(wantLoco);
				}
			}
			if (shouldStepAnim) {
				curVisual.update?.(animStepDt);
			}
		} catch (_) {}
	}
	if (inst.mixer) {
		try {
			let desiredAction = null;
			if (isFallenDown && inst.fallAction) {
				desiredAction = inst.fallAction;
			} else if (inst.idleAction && inst.walkAction) {
				desiredAction = (isMoving || isDancing) ? inst.walkAction : inst.idleAction;
			} else if (inst.idleAction) {
				desiredAction = inst.idleAction;
			}
			if (desiredAction && inst.activeGlbAction !== desiredAction) {
				desiredAction.reset().play();
				if (inst.activeGlbAction) {
					inst.activeGlbAction.crossFadeTo(desiredAction, 0.18, false);
				}
				inst.activeGlbAction = desiredAction;
			}
			if (shouldStepAnim) {
				inst.mixer.update(animStepDt);
			}
		} catch (_) {}
	}
	if (inst.kommyBlink && nowMs >= inst.kommyBlink.nextToggleMs) {
		const kb = inst.kommyBlink;
		kb.mat.map = (kb.mat.map === kb.asleepTex) ? kb.awakeTex : kb.asleepTex;
		kb.mat.needsUpdate = true;
		kb.nextToggleMs = nowMs + 8000 + Math.random() * 4000;
	}

	inst.lastX = inst.root.position.x;
	inst.lastZ = inst.root.position.z;

	// Periodic random speech bubbles & noises
	if (nowMs >= inst.nextTalkAtMs) {
		inst.nextTalkAtMs = nowMs + 26000 + Math.random() * 34000;
		if (window.spkmodPetSettings.speechBubbles) {
			spkmodShowPetSpeechBubble(inst);
		}
		spkmodPlayPetSfx(inst.pet, inst.isLocal, inst.root.position, ownerScale);
	}
}

// ============================================================================
// 8. UNIFIED COMPACT HIDDEN CHAT SYNC (:m_p<N>_s<N>_f<N>_c<N>_v<MC>_t<N>_a<TIER>:)
//    & LEGACY (:pet_...: / :car_...:) COMPATIBILITY + CHAT-SAFE QUEUED BROADCAST
// ============================================================================
const SPKMOD_PET_CHAT_MIN_GAP_MS = 2500;           // Leave room between hidden sync packets and player chat
const SPKMOD_COSMETIC_PASSIVE_DELAY_MS = 3500;
const SPKMOD_COSMETIC_PASSIVE_JITTER_MS = 1500;    // Spread clients' portal/join announcements instead of sending together
const SPKMOD_PET_CHAT_EQUIP_DEBOUNCE_MS = 1100;    // Coalesce rapid equip/unequip clicks into 1 broadcast
const SPKMOD_PET_CHAT_AFTER_USER_MSG_MS = 2200;    // Quiet window after player sends a message (clears 1s server CD + buffer)
const SPKMOD_PET_CHAT_AFTER_BURST_MSG_MS = 4500;   // Extended quiet window during active multi-message chat bursts
const SPKMOD_PET_CHAT_BURST_WINDOW_MS = 10000;     // Sliding window for detecting active conversation bursts
const SPKMOD_PET_CHAT_AFTER_TYPING_MS = 2000;      // Quiet window after typing in chat input
const SPKMOD_PET_CHAT_PASSIVE_INTERVAL_MS = 20000; // Minimum gap for passive remote-player-join resyncs
const SPKMOD_PET_CHAT_RECHECK_MS = 600;            // Poll interval while user is actively typing or loading zone

let _spkmodLastBroadcastAtMs = 0;
let _spkmodLastBroadcastPetId = null;
let _spkmodLastBroadcastCode = null;
let _spkmodLastBroadcastZoneId = null;
let _spkmodLastObservedZoneId = null;
let _spkmodLastObservedRemoteCount = 0;
let _spkmodAutoRestoringPet = false;
let _spkmodNeedsZoneSync = false;
let _spkmodPetHadBroadcast = false;

function spkmodGetSkinBroadcastSnapshot() {
	if (typeof window !== "undefined" && typeof window.spkmodGetActiveSkinBroadcastState === "function") {
		try {
			const st = window.spkmodGetActiveSkinBroadcastState();
			if (st && typeof st === "object") return st;
		} catch (_) {}
	}
	return { enabled: false, shareInChat: false, skinId: null, widthId: null, hadBroadcastSkinOrWidth: false };
}

function spkmodGetCartSkinBroadcastSnapshot() {
	if (typeof window !== "undefined" && typeof window.spkmodGetActiveCartSkinBroadcastState === "function") {
		try {
			const st = window.spkmodGetActiveCartSkinBroadcastState();
			if (st && typeof st === "object") return st;
		} catch (_) {}
	}
	return { enabled: false, shareInChat: false, cartId: null, hadBroadcastCart: false };
}

function spkmodGetCarBroadcastSnapshot() {
	if (typeof window !== "undefined" && typeof window.spkmodGetActiveCarBroadcastState === "function") {
		try {
			const st = window.spkmodGetActiveCarBroadcastState();
			if (st && typeof st === "object") return st;
		} catch (_) {}
	}
	return { enabled: false, shareInChat: false, modeIdx: 0, colorIdx: 0, hadBroadcastCar: false };
}

function spkmodGetSparkBroadcastSnapshot() {
	if (typeof window !== "undefined" && typeof window.spkmodGetActiveSparkBroadcastState === "function") {
		try {
			const st = window.spkmodGetActiveSparkBroadcastState();
			if (st && typeof st === "object") return st;
		} catch (_) {}
	}
	return { enabled: false, shareInChat: false, sparkId: null, hadBroadcastSpark: false };
}

function spkmodGetAuraBroadcastSnapshot() {
	return typeof window.spkmodGetActiveAuraBroadcastState === "function"
		? window.spkmodGetActiveAuraBroadcastState()
		: { enabled: false, shareInChat: false, tier: 0, hadBroadcastAura: false };
}

function spkmodIsAnyPetOrSkinChatSharingEnabled() {
	const petCanShare = spkmodIsPetChatSharingEnabled() && !window.spkmodPetSettings.unlockAllTest;
	const skinSnap = spkmodGetSkinBroadcastSnapshot();
	const cartSnap = spkmodGetCartSkinBroadcastSnapshot();
	const carSnap = spkmodGetCarBroadcastSnapshot();
	const sparkSnap = spkmodGetSparkBroadcastSnapshot();
	const auraSnap = spkmodGetAuraBroadcastSnapshot();
	return petCanShare
		|| !!(skinSnap.enabled && skinSnap.shareInChat)
		|| !!(cartSnap.enabled && cartSnap.shareInChat)
		|| !!(carSnap.enabled && carSnap.shareInChat)
		|| !!(sparkSnap.enabled && sparkSnap.shareInChat)
		|| !!(auraSnap.enabled && auraSnap.shareInChat);
}

function spkmodResolveCodeFromWindow(fnName, val) {
	if (!val || val === "none" || val === "off" || val === "normal") return 0;
	if (typeof window !== "undefined" && typeof window[fnName] === "function") {
		try {
			const code = Number(window[fnName](val));
			if (Number.isInteger(code) && code > 0) return code;
		} catch (_) {}
	}
	const s = String(val).trim().toLowerCase();
	if (/^\d+$/.test(s)) return Number(s);
	return 0;
}

function spkmodResolveWidthCode(widthId) {
	if (!widthId || widthId === "none" || widthId === "off" || widthId === "normal") return 0;
	if (typeof window !== "undefined" && typeof window.spkmodWidthIdToCode === "function") {
		try {
			const c = Number(window.spkmodWidthIdToCode(widthId));
			if (Number.isInteger(c) && c > 0) return c;
		} catch (_) {}
	}
	const m = String(widthId).trim().toLowerCase().match(/^w?(\d+)$/);
	return m ? Number(m[1]) : 0;
}

function spkmodBuildUnifiedSyncCode(state = {}) {
	const inc = state.include || {};
	const prev = state.hadBroadcast || {};
	const tokens = [];

	const petCode = state.petCanShare !== false
		? (typeof spkmodPetIdToCode === "function" ? spkmodPetIdToCode(state.petId) : spkmodResolveCodeFromWindow("spkmodPetIdToCode", state.petId))
		: 0;
	const skinCode = state.skinCanShare
		? spkmodResolveCodeFromWindow("spkmodSkinIdToCode", state.skinId)
		: 0;
	const widthCode = state.skinCanShare
		? spkmodResolveWidthCode(state.widthId)
		: 0;
	const cartCode = state.cartCanShare
		? spkmodResolveCodeFromWindow("spkmodCartSkinIdToCode", state.cartId)
		: 0;
	const carMode = (state.carCanShare && Number(state.carMode) > 0) ? Number(state.carMode) : 0;
	const carColor = Math.max(0, Math.min(9, Number(state.carColorIdx) || 0));
	const sparkCode = state.sparkCanShare
		? spkmodResolveCodeFromWindow("spkmodSparkIdToCode", state.sparkId)
		: 0;

	const auraTier = state.auraCanShare && Number.isInteger(state.auraTier) && state.auraTier >= 1 && state.auraTier <= 100 ? state.auraTier : 0;
	const hasActiveAny = (auraTier > 0) || (petCode > 0) || (skinCode > 0) || (widthCode > 0) || (cartCode > 0) || (carMode > 0) || (sparkCode > 0);
	const hadAny = !!(prev.pet || prev.skin || prev.width || prev.cart || prev.car || prev.spark || prev.aura);
	const forceClearAny = !!(inc.pet || inc.skin || inc.width || inc.cart || inc.car || inc.spark || inc.aura);

	if (!hasActiveAny) {
		if (hadAny || forceClearAny) {
			return {
				code: ":m_0:",
				hasPet: false,
				hasSkinOrWidth: false,
				hasCart: false,
				hasCar: false,
				hasSpark: false,
				hasAura: false,
				isClearAll: true
			};
		}
		return {
			code: null,
			hasPet: false,
			hasSkinOrWidth: false,
			hasCart: false,
			hasCar: false,
			hasSpark: false,
			hasAura: false,
			isClearAll: false
		};
	}

	if (petCode > 0) tokens.push(`p${petCode}`);
	else if (prev.pet || inc.pet) tokens.push("p0");

	if (skinCode > 0) tokens.push(`s${skinCode}`);
	else if (prev.skin || inc.skin) tokens.push("s0");

	if (widthCode > 0) tokens.push(`f${widthCode}`);
	else if (prev.width || inc.width) tokens.push("f0");

	if (cartCode > 0) tokens.push(`c${cartCode}`);
	else if (prev.cart || inc.cart) tokens.push("c0");

	if (carMode > 0) tokens.push(`v${carMode}c${carColor}`);
	else if (prev.car || inc.car) tokens.push("v0");

	if (sparkCode > 0) tokens.push(`t${sparkCode}`);
	else if (prev.spark || inc.spark) tokens.push("t0");

	if (auraTier > 0) tokens.push(`a${auraTier}`);
	else if (prev.aura || inc.aura) tokens.push("a0");

	return {
		code: `:m_${tokens.join("_")}:`,
		hasPet: petCode > 0,
		hasSkinOrWidth: (skinCode > 0) || (widthCode > 0),
		hasCart: cartCode > 0,
		hasCar: carMode > 0,
		hasSpark: sparkCode > 0,
		hasAura: auraTier > 0,
		isClearAll: false
	};
}

function spkmodBuildCombinedPetSyncCode(petId, skinSnap, includeSkinState = false, extra = {}) {
	const canShareSkin = !!(skinSnap && skinSnap.enabled && skinSnap.shareInChat);
	const cartSnap = extra.cartSnap || null;
	const carSnap = extra.carSnap || null;
	const sparkSnap = extra.sparkSnap || null;
	const auraSnap = extra.auraSnap || null;
	const canShareCart = !!(cartSnap && cartSnap.enabled && cartSnap.shareInChat);
	const canShareCar = !!(carSnap && carSnap.enabled && carSnap.shareInChat);
	const canShareSpark = !!(sparkSnap && sparkSnap.enabled && sparkSnap.shareInChat);
	const canShareAura = !!(auraSnap && auraSnap.enabled && auraSnap.shareInChat);
	const normPet = (!petId || petId === "none" || petId === "off") ? null : String(petId).trim().toLowerCase();
	const hadSkin = !!(skinSnap && skinSnap.hadBroadcastSkinOrWidth);

	return spkmodBuildUnifiedSyncCode({
		petCanShare: extra.petCanShare !== undefined ? !!extra.petCanShare : true,
		petId: normPet,
		skinCanShare: canShareSkin,
		skinId: canShareSkin ? (skinSnap.skinId || null) : null,
		widthId: canShareSkin ? (skinSnap.widthId || null) : null,
		cartCanShare: canShareCart,
		cartId: canShareCart ? (cartSnap.cartId || null) : null,
		carCanShare: canShareCar,
		carMode: canShareCar ? (Number(carSnap.modeIdx) || 0) : 0,
		carColorIdx: canShareCar ? (Number(carSnap.colorIdx) || 0) : 0,
		sparkCanShare: canShareSpark,
		sparkId: canShareSpark ? (sparkSnap.sparkId || null) : null,
		auraCanShare: canShareAura,
		auraTier: canShareAura ? auraSnap.tier : 0,
		hadBroadcast: {
			pet: !!extra.hadBroadcastPet,
			skin: hadSkin,
			width: hadSkin,
			cart: !!(cartSnap && cartSnap.hadBroadcastCart),
			car: !!(carSnap && carSnap.hadBroadcastCar),
			spark: !!(sparkSnap && sparkSnap.hadBroadcastSpark),
			aura: !!(auraSnap && auraSnap.hadBroadcastAura)
		},
		include: {
			pet: !!(extra.include?.pet || normPet === null),
			skin: !!(includeSkinState || extra.include?.skin),
			width: !!(includeSkinState || extra.include?.width),
			cart: !!extra.include?.cart,
			car: !!extra.include?.car,
			spark: !!extra.include?.spark,
			aura: !!extra.include?.aura
		}
	});
}

function spkmodParseUnifiedSyncMessage(rawMsg) {
	if (typeof rawMsg !== "string") return null;
	const trimmed = rawMsg.trim();

	// 1. Compact unified protocol (:m_...:)
	const mMatch = trimmed.match(/^:m_([a-zA-Z0-9_-]+):$/i);
	if (mMatch) {
		const body = mMatch[1].toLowerCase();
		if (body === "0") {
			return {
				format: "m",
				clearAll: true,
				hasPet: true,
				petId: "none",
				hasSkin: true,
				skinId: "none",
				hasWidth: true,
				widthId: "none",
				hasCart: true,
				cartId: "none",
				hasCar: true,
				carMode: 0,
				carColorIdx: 0,
				hasSpark: true,
				sparkId: "none",
				hasAura: true,
				auraTier: 0
			};
		}
		const res = {
			format: "m",
			clearAll: false,
			hasPet: false,
			petId: null,
			hasSkin: false,
			skinId: null,
			hasWidth: false,
			widthId: null,
			hasCart: false,
			cartId: null,
			hasCar: false,
			carMode: 0,
			carColorIdx: 0,
			hasSpark: false,
			hasAura: false,
			sparkId: null
		};
		let recognized = 0;
		const parts = body.split("_").filter(Boolean);
		for (const part of parts) {
			let tok;
			if ((tok = part.match(/^p(\d+)$/))) {
				recognized++;
				const num = Number(tok[1]);
				res.hasPet = true;
				if (num === 0) {
					res.petId = "none";
				} else {
					const resolved = (typeof spkmodPetCodeToId === "function")
						? spkmodPetCodeToId(num)
						: (typeof window !== "undefined" && typeof window.spkmodPetCodeToId === "function" ? window.spkmodPetCodeToId(num) : null);
					if (!resolved) res.hasUnknownToken = true;
					res.petId = resolved || "none";
				}
			} else if ((tok = part.match(/^s(\d+)$/))) {
				recognized++;
				const num = Number(tok[1]);
				res.hasSkin = true;
				if (num === 0) {
					res.skinId = "none";
				} else {
					const resolved = (typeof window !== "undefined" && typeof window.spkmodSkinCodeToId === "function")
						? window.spkmodSkinCodeToId(num)
						: null;
					if (!resolved) res.hasUnknownToken = true;
					res.skinId = resolved || "none";
				}
			} else if ((tok = part.match(/^f(\d+)$/))) {
				recognized++;
				const num = Number(tok[1]);
				res.hasWidth = true;
				res.widthId = num === 0 ? "none" : `w${num}`;
			} else if ((tok = part.match(/^c(\d+)$/))) {
				recognized++;
				const num = Number(tok[1]);
				res.hasCart = true;
				if (num === 0) {
					res.cartId = "none";
				} else {
					const resolved = (typeof window !== "undefined" && typeof window.spkmodCartSkinCodeToId === "function")
						? window.spkmodCartSkinCodeToId(num)
						: null;
					if (!resolved) res.hasUnknownToken = true;
					res.cartId = resolved || "none";
				}
			} else if (part === "v0") {
				recognized++;
				res.hasCar = true;
				res.carMode = 0;
				res.carColorIdx = 0;
			} else if ((tok = part.match(/^v(\d+)c(\d+)$/))) {
				recognized++;
				res.hasCar = true;
				res.carMode = Number(tok[1]);
				res.carColorIdx = Number(tok[2]);
				if (res.carMode > 0 && typeof window !== "undefined" && typeof window.spkmodVehicleCodeToId === "function" && !window.spkmodVehicleCodeToId(res.carMode)) {
					res.hasUnknownToken = true;
				}
			} else if ((tok = part.match(/^v([12])(\d)$/))) {
				// Backward compatibility with legacy 2-digit v1X / v2X sedan/van tokens
				recognized++;
				res.hasCar = true;
				res.carMode = Number(tok[1]);
				res.carColorIdx = Number(tok[2]);
			} else if ((tok = part.match(/^t(\d+)$/))) {
				recognized++;
				const num = Number(tok[1]);
				res.hasSpark = true;
				if (num === 0) {
					res.sparkId = "none";
				} else {
					const resolved = (typeof window !== "undefined" && typeof window.spkmodSparkCodeToId === "function")
						? window.spkmodSparkCodeToId(num)
						: null;
					if (!resolved) res.hasUnknownToken = true;
					res.sparkId = resolved || "none";
				}
			} else if ((tok = part.match(/^a(\d+)$/))) {
				const tier = Number(tok[1]);
				recognized++;
				if (Number.isInteger(tier) && tier >= 0 && tier <= 100) {
					res.hasAura = true;
					res.auraTier = tier;
				} else res.hasUnknownToken = true;
			} else if (/^[a-z]\d+(?:[a-z]\d+)*$/.test(part)) {
				// Forward-compatible unknown compact field from a newer mod version
				recognized++;
				res.hasUnknownToken = true;
			}
		}
		return recognized > 0 ? res : null;
	}

	// 2. Legacy :pet_...: format (full backward compatibility)
	const match = trimmed.match(/^:pet_([a-zA-Z0-9_-]+):$/i);
	if (!match) return null;
	const body = match[1];
	const baseLegacy = {
		format: "pet",
		clearAll: false,
		hasPet: true,
		hasCart: false,
		cartId: null,
		hasCar: false,
		carMode: 0,
		carColorIdx: 0,
		hasSpark: false,
		hasAura: false,
		sparkId: null
	};
	if (body.includes("__") || body.includes("--")) {
		const parts = body.split(/__|--/);
		const petId = (parts[0] || "none").toLowerCase();
		let skinId = null;
		let widthId = null;
		let hasSkin = false;
		let hasWidth = false;
		for (let i = 1; i < parts.length; i++) {
			const seg = parts[i];
			if (/^s_/i.test(seg)) {
				hasSkin = true;
				skinId = seg.slice(2).toLowerCase() || "none";
			} else if (/^f_/i.test(seg)) {
				hasWidth = true;
				widthId = seg.slice(2).toLowerCase() || "none";
			}
		}
		return Object.assign(baseLegacy, { petId, skinId, widthId, hasSkin, hasWidth });
	}
	const bothMatch = body.match(/^([a-z0-9_]+?)_s_([a-z0-9_]+?)_f_([a-z0-9_]+)$/i);
	if (bothMatch) {
		return Object.assign(baseLegacy, {
			petId: (bothMatch[1] || "none").toLowerCase(),
			skinId: (bothMatch[2] || "none").toLowerCase(),
			widthId: (bothMatch[3] || "none").toLowerCase(),
			hasSkin: true,
			hasWidth: true
		});
	}
	const skinOnlyMatch = body.match(/^([a-z0-9_]+?)_s_([a-z0-9_]+)$/i);
	if (skinOnlyMatch) {
		return Object.assign(baseLegacy, {
			petId: (skinOnlyMatch[1] || "none").toLowerCase(),
			skinId: (skinOnlyMatch[2] || "none").toLowerCase(),
			widthId: null,
			hasSkin: true,
			hasWidth: false
		});
	}
	const widthOnlyMatch = body.match(/^([a-z0-9_]+?)_f_([a-z0-9_]+)$/i);
	if (widthOnlyMatch) {
		return Object.assign(baseLegacy, {
			petId: (widthOnlyMatch[1] || "none").toLowerCase(),
			skinId: null,
			widthId: (widthOnlyMatch[2] || "none").toLowerCase(),
			hasSkin: false,
			hasWidth: true
		});
	}
	return Object.assign(baseLegacy, {
		petId: (body || "none").toLowerCase(),
		skinId: null,
		widthId: null,
		hasSkin: false,
		hasWidth: false
	});
}

function spkmodParseCombinedPetSyncMessage(rawMsg) {
	return spkmodParseUnifiedSyncMessage(rawMsg);
}
window.spkmodBuildUnifiedSyncCode = spkmodBuildUnifiedSyncCode;
window.spkmodParseUnifiedSyncMessage = spkmodParseUnifiedSyncMessage;
window.spkmodBuildCombinedPetSyncCode = spkmodBuildCombinedPetSyncCode;
window.spkmodParseCombinedPetSyncMessage = spkmodParseCombinedPetSyncMessage;

function spkmodIsInIsolatedMinigame() {
	if (typeof gameState === "undefined" || !gameState) return false;
	try {
		if (gameState.miningHost?.isActive?.()) return true;
		if (gameState.speakovHost?.isActive?.()) return true;
	} catch (_) {}
	return false;
}

function spkmodGetRemotePlayerCount() {
	return (typeof gameState !== "undefined" && gameState?.remotePlayers?.remotePlayers?.size) || 0;
}

let _spkmodQueuedPetBroadcast = null; // { petId, priority, earliestAtMs, forceResend, reason }
let _spkmodPendingBroadcastTimer = null;

let _spkmodLastUserChatSentMs = window.__spkmodLastPlayerChatSentMs || 0;
let _spkmodRecentUserChatSentTimes = [];
let _spkmodLastUserChatTypingMs = 0;
let _spkmodChatRejectBackoffUntilMs = 0;
let _spkmodChatRejectStrikeCount = 0;
let _spkmodChatMinLevelGate = 0;

function spkmodGetChatInputElement() {
	if (typeof gameState !== "undefined" && gameState?.chatBox?.inputEl) {
		return gameState.chatBox.inputEl;
	}
	return document.querySelector(".sr-chatbox__input, .sr-chatbox input, input[placeholder*='chat']");
}

function spkmodIsUserTypingInChat() {
	try {
		if (typeof gameState !== "undefined" && gameState?.chatBox?.isTouchExpanded === true) {
			return true;
		}
		const inputEl = spkmodGetChatInputElement();
		if (inputEl) {
			if (document.activeElement === inputEl) return true;
			if (typeof inputEl.value === "string" && inputEl.value.trim().length > 0) return true;
		}
		const active = document.activeElement;
		if (active && active.closest && active.closest(".sr-chatbox")) {
			return true;
		}
	} catch (_) {}
	return false;
}

function spkmodPruneRecentUserChatTimes(now) {
	if (_spkmodRecentUserChatSentTimes.length === 0) return;
	const cutoff = now - SPKMOD_PET_CHAT_BURST_WINDOW_MS;
	while (_spkmodRecentUserChatSentTimes.length > 0 && _spkmodRecentUserChatSentTimes[0] < cutoff) {
		_spkmodRecentUserChatSentTimes.shift();
	}
}

function spkmodComputePetBroadcastWaitMs(now, entry) {
	if (!spkmodIsAnyPetOrSkinChatSharingEnabled()) {
		return Infinity;
	}
	return spkmodComputeHiddenChatWaitMs(now, entry);
}

function spkmodComputeHiddenChatWaitMs(now, entry) {
	if (typeof gameState === "undefined" || !gameState || typeof gameState.trySendChat !== "function" || gameState.zoneId == null) {
		return SPKMOD_PET_CHAT_RECHECK_MS;
	}
	const effectiveLevelGate = Math.max(_spkmodChatMinLevelGate, window.__spkmodChatMinLevelGate || 0);
	if (effectiveLevelGate > 0 && spkmodGetPlayerLevel() < effectiveLevelGate) {
		return Infinity;
	}
	// Never send hidden :pet_...: chat packets inside Mining/Speakov minigames or when alone in a zone
	if (spkmodIsInIsolatedMinigame() || spkmodGetRemotePlayerCount() === 0) {
		if (window.spkmodPetSettings.equippedId) _spkmodNeedsZoneSync = true;
		return Infinity;
	}

	let waitMs = 0;

	if (entry && entry.earliestAtMs > now) {
		waitMs = Math.max(waitMs, entry.earliestAtMs - now);
	}
	const effectiveBackoff = Math.max(_spkmodChatRejectBackoffUntilMs, window.__spkmodChatRejectBackoffUntilMs || 0);
	if (effectiveBackoff > now) {
		waitMs = Math.max(waitMs, effectiveBackoff - now);
	}
	if (spkmodIsUserTypingInChat()) {
		waitMs = Math.max(waitMs, SPKMOD_PET_CHAT_RECHECK_MS);
	}
	const lastTyping = Math.max(_spkmodLastUserChatTypingMs, window.__spkmodLastUserChatTypingMs || 0);
	if (lastTyping > 0) {
		const typingClearAt = lastTyping + SPKMOD_PET_CHAT_AFTER_TYPING_MS;
		if (typingClearAt > now) {
			waitMs = Math.max(waitMs, typingClearAt - now);
		}
	}

	spkmodPruneRecentUserChatTimes(now);
	const lastSent = Math.max(_spkmodLastUserChatSentMs, window.__spkmodLastPlayerChatSentMs || 0);
	if (lastSent > 0) {
		const quietWindow = _spkmodRecentUserChatSentTimes.length >= 2
			? SPKMOD_PET_CHAT_AFTER_BURST_MSG_MS
			: SPKMOD_PET_CHAT_AFTER_USER_MSG_MS;
		const sendClearAt = lastSent + quietWindow;
		if (sendClearAt > now) {
			waitMs = Math.max(waitMs, sendClearAt - now);
		}
	}

	const lastGlobalHidden = window.__spkmodLastHiddenSyncBroadcastMs || 0;
	if (lastGlobalHidden > 0) {
		const globalGapClearAt = lastGlobalHidden + SPKMOD_PET_CHAT_MIN_GAP_MS;
		if (globalGapClearAt > now) {
			waitMs = Math.max(waitMs, globalGapClearAt - now);
		}
	}
	if (_spkmodLastBroadcastAtMs > 0) {
		const isRemoteJoinPassive = entry && entry.reason === "remote_join";
		const minGap = isRemoteJoinPassive ? SPKMOD_PET_CHAT_PASSIVE_INTERVAL_MS : SPKMOD_PET_CHAT_MIN_GAP_MS;
		const gapClearAt = _spkmodLastBroadcastAtMs + minGap;
		if (gapClearAt > now) {
			waitMs = Math.max(waitMs, gapClearAt - now);
		}
	}

	return waitMs;
}

function spkmodScheduleQueuedBroadcastFlush() {
	if (_spkmodPendingBroadcastTimer) {
		clearTimeout(_spkmodPendingBroadcastTimer);
		_spkmodPendingBroadcastTimer = null;
	}
	if (!_spkmodQueuedPetBroadcast) return;

	const now = Date.now();
	const waitMs = spkmodComputePetBroadcastWaitMs(now, _spkmodQueuedPetBroadcast);
	if (!isFinite(waitMs)) {
		// Blocked by server level gate -> drop pending broadcast until user levels up
		_spkmodQueuedPetBroadcast = null;
		return;
	}

	_spkmodPendingBroadcastTimer = setTimeout(() => {
		_spkmodPendingBroadcastTimer = null;
		spkmodFlushQueuedPetBroadcast();
	}, Math.max(0, Math.ceil(waitMs)));
}

function spkmodFlushQueuedPetBroadcast() {
	if (!spkmodIsAnyPetOrSkinChatSharingEnabled()) {
		_spkmodQueuedPetBroadcast = null;
		return;
	}
	const entry = _spkmodQueuedPetBroadcast;
	if (!entry) return;

	const now = Date.now();
	const waitMs = spkmodComputePetBroadcastWaitMs(now, entry);
	if (!isFinite(waitMs)) {
		_spkmodQueuedPetBroadcast = null;
		return;
	}
	if (waitMs > 25) {
		spkmodScheduleQueuedBroadcastFlush();
		return;
	}

	const petCanShare = spkmodIsPetChatSharingEnabled() && !window.spkmodPetSettings.unlockAllTest;
	const skinSnap = spkmodGetSkinBroadcastSnapshot();
	const cartSnap = spkmodGetCartSkinBroadcastSnapshot();
	const carSnap = spkmodGetCarBroadcastSnapshot();
	const sparkSnap = spkmodGetSparkBroadcastSnapshot();
	const auraSnap = spkmodGetAuraBroadcastSnapshot();
	const skinCanShare = !!(skinSnap.enabled && skinSnap.shareInChat);
	const cartCanShare = !!(cartSnap.enabled && cartSnap.shareInChat);
	const carCanShare = !!(carSnap.enabled && carSnap.shareInChat);
	const sparkCanShare = !!(sparkSnap.enabled && sparkSnap.shareInChat);
	const auraCanShare = !!(auraSnap.enabled && auraSnap.shareInChat);

	// Re-resolve passive broadcasts against the latest equipped cosmetics so we never send stale state
	const rawPetId = petCanShare
		? (entry.priority === "passive"
			? (window.spkmodPetSettings.equippedId || null)
			: (entry.petId !== undefined ? entry.petId : (window.spkmodPetSettings.equippedId || null)))
		: null;
	const rawPetObj = (rawPetId && rawPetId !== "none" && rawPetId !== "off") ? SPKMOD_PETS_BY_ID.get(String(rawPetId).trim().toLowerCase()) : null;
	const effectivePetId = (rawPetObj && spkmodIsPetLegitimatelyUnlocked(rawPetObj)) ? rawPetObj.id : null;

	_spkmodQueuedPetBroadcast = null;

	const hasAnySkinOrWidth = skinCanShare && !!(skinSnap.skinId || skinSnap.widthId);
	const hasAnyCart = cartCanShare && !!cartSnap.cartId;
	const hasAnyCar = carCanShare && (Number(carSnap.modeIdx) > 0);
	const hasAnySpark = sparkCanShare && !!sparkSnap.sparkId;
	const hasAnyActive = !!(effectivePetId || hasAnySkinOrWidth || hasAnyCart || hasAnyCar || hasAnySpark || (auraCanShare && auraSnap.tier > 0));
	if (entry.priority === "passive" && !hasAnyActive) return;

	const normalizedId = (effectivePetId && effectivePetId !== "none" && effectivePetId !== "off") ? effectivePetId : null;
	const includeFlags = Object.assign({
		pet: !!entry.includePetState,
		skin: !!entry.includeSkinState,
		width: !!entry.includeSkinState,
		cart: !!entry.includeCartState,
		car: !!entry.includeCarState,
		spark: !!entry.includeSparkState,
		aura: !!entry.includeAuraState
	}, entry.include || {});

	const built = spkmodBuildUnifiedSyncCode({
		petCanShare,
		petId: normalizedId,
		skinCanShare,
		skinId: skinCanShare ? (skinSnap.skinId || null) : null,
		widthId: skinCanShare ? (skinSnap.widthId || null) : null,
		cartCanShare,
		cartId: cartCanShare ? (cartSnap.cartId || null) : null,
		carCanShare,
		carMode: carCanShare ? (Number(carSnap.modeIdx) || 0) : 0,
		carColorIdx: carCanShare ? (Number(carSnap.colorIdx) || 0) : 0,
		sparkCanShare,
		sparkId: sparkCanShare ? (sparkSnap.sparkId || null) : null,
		auraCanShare,
		auraTier: auraCanShare ? auraSnap.tier : 0,
		hadBroadcast: {
			pet: _spkmodPetHadBroadcast,
			skin: !!skinSnap.hadBroadcastSkinOrWidth,
			width: !!skinSnap.hadBroadcastSkinOrWidth,
			cart: !!cartSnap.hadBroadcastCart,
			car: !!carSnap.hadBroadcastCar,
			spark: !!sparkSnap.hadBroadcastSpark,
			aura: !!auraSnap.hadBroadcastAura
		},
		include: includeFlags
	});
	if (!built || !built.code) return;

	const curZoneId = gameState?.zoneId ?? null;
	if (!entry.forceResend && _spkmodLastBroadcastAtMs > 0 && _spkmodLastBroadcastCode === built.code && _spkmodLastBroadcastZoneId === curZoneId) {
		return;
	}

	_spkmodLastBroadcastAtMs = now;
	window.__spkmodLastHiddenSyncBroadcastMs = now;
	_spkmodLastBroadcastPetId = normalizedId || "none";
	_spkmodLastBroadcastCode = built.code;
	_spkmodLastBroadcastZoneId = curZoneId;
	_spkmodPetHadBroadcast = !!built.hasPet;
	_spkmodChatRejectStrikeCount = 0;
	_spkmodNeedsZoneSync = false;
	if (typeof window.spkmodMarkSkinBroadcastSent === "function") {
		window.spkmodMarkSkinBroadcastSent(built.hasSkinOrWidth);
	}
	if (typeof window.spkmodMarkCartSkinBroadcastSent === "function") {
		window.spkmodMarkCartSkinBroadcastSent(built.hasCart);
	}
	if (typeof window.spkmodMarkCarBroadcastSent === "function") {
		window.spkmodMarkCarBroadcastSent(built.hasCar);
	}
	if (typeof window.spkmodMarkSparkBroadcastSent === "function") {
		window.spkmodMarkSparkBroadcastSent(built.hasSpark);
	}

	window.spkmodMarkAuraBroadcastSent?.(built.hasAura);

	try {
		gameState.trySendChat(built.code);
	} catch (err) {
		console.warn("[SpeakiMod+] Failed to broadcast unified hidden sync trigger:", err);
	}
}

window.spkmodNotifyUserChatActivity = function(kind = "send") {
	const now = Date.now();
	if (kind === "send") {
		_spkmodLastUserChatSentMs = now;
		window.__spkmodLastPlayerChatSentMs = now;
		spkmodPruneRecentUserChatTimes(now);
		_spkmodRecentUserChatSentTimes.push(now);
	} else if (kind === "echo") {
		if (now - _spkmodLastUserChatSentMs > 1500) {
			_spkmodLastUserChatSentMs = now;
			window.__spkmodLastPlayerChatSentMs = now;
			spkmodPruneRecentUserChatTimes(now);
			_spkmodRecentUserChatSentTimes.push(now);
		}
	} else {
		_spkmodLastUserChatTypingMs = now;
		window.__spkmodLastUserChatTypingMs = now;
	}

	// Immediately defer any queued pet/skin or car broadcast so it yields to the player's chat
	if (spkmodIsAnyPetOrSkinChatSharingEnabled() && _spkmodQueuedPetBroadcast) {
		spkmodScheduleQueuedBroadcastFlush();
	}
	if (typeof window.spkmodNotifyCarUserChatActivity === "function") {
		window.spkmodNotifyCarUserChatActivity(kind);
	}
};

window.spkmodOnChatRejected = function(event) {
	const now = Date.now();
	const rawCode = event?.reasonCode;
	const isNewbieGate = rawCode === 1 || rawCode === "CHAT_REJECT_NEWBIE_GATE";
	const isDisabled = rawCode === 2 || rawCode === "CHAT_REJECT_DISABLED";
	const isUnlinked = rawCode === 3 || rawCode === "CHAT_REJECT_UNLINKED";
	const isMuted = rawCode === 4 || rawCode === "CHAT_REJECT_MUTED";

	if (isNewbieGate) {
		_spkmodChatMinLevelGate = Math.max(_spkmodChatMinLevelGate, Number(event?.minLevel) || 999);
		window.__spkmodChatMinLevelGate = Math.max(window.__spkmodChatMinLevelGate || 0, _spkmodChatMinLevelGate);
		_spkmodQueuedPetBroadcast = null;
		if (_spkmodPendingBroadcastTimer) {
			clearTimeout(_spkmodPendingBroadcastTimer);
			_spkmodPendingBroadcastTimer = null;
		}
	} else if (isMuted || isDisabled || isUnlinked) {
		_spkmodChatRejectBackoffUntilMs = Math.max(_spkmodChatRejectBackoffUntilMs, now + 60000);
		window.__spkmodChatRejectBackoffUntilMs = Math.max(window.__spkmodChatRejectBackoffUntilMs || 0, _spkmodChatRejectBackoffUntilMs);
		if (_spkmodQueuedPetBroadcast && _spkmodQueuedPetBroadcast.priority === "passive") {
			_spkmodQueuedPetBroadcast = null;
		}
		if (spkmodIsAnyPetOrSkinChatSharingEnabled()) spkmodScheduleQueuedBroadcastFlush();
	} else {
		_spkmodChatRejectStrikeCount = Math.min(3, _spkmodChatRejectStrikeCount + 1);
		const backoffMs = Math.min(30000, 10000 * _spkmodChatRejectStrikeCount);
		_spkmodChatRejectBackoffUntilMs = Math.max(_spkmodChatRejectBackoffUntilMs, now + backoffMs);
		window.__spkmodChatRejectBackoffUntilMs = Math.max(window.__spkmodChatRejectBackoffUntilMs || 0, _spkmodChatRejectBackoffUntilMs);
		if (spkmodIsAnyPetOrSkinChatSharingEnabled()) spkmodScheduleQueuedBroadcastFlush();
	}

	if (typeof window.spkmodOnCarChatRejected === "function") {
		window.spkmodOnCarChatRejected(event);
	}

	// Suppress confusing system chat error ONLY if caused solely by a background pet/car sync packet
	const lastUserSent = Math.max(_spkmodLastUserChatSentMs, window.__spkmodLastPlayerChatSentMs || 0);
	const lastHiddenSync = Math.max(_spkmodLastBroadcastAtMs, window.__spkmodLastHiddenSyncBroadcastMs || 0);
	const causedByHiddenPacket = (lastHiddenSync > 0 && now - lastHiddenSync <= 2500)
		&& (now - lastUserSent > 4000);
	return causedByHiddenPacket;
};

if (!window.__spkmodPetChatInputTrackersInstalled) {
	window.__spkmodPetChatInputTrackersInstalled = true;
	const isChatInputTarget = (target) => !!(target && target.closest && target.closest(".sr-chatbox"));
	document.addEventListener("focusin", (e) => {
		if (isChatInputTarget(e.target)) window.spkmodNotifyUserChatActivity("typing");
	}, true);
	document.addEventListener("input", (e) => {
		if (isChatInputTarget(e.target)) window.spkmodNotifyUserChatActivity("typing");
	}, true);
	document.addEventListener("keydown", (e) => {
		if (e.key !== "Escape" && isChatInputTarget(e.target)) {
			window.spkmodNotifyUserChatActivity("typing");
		}
	}, true);
	document.addEventListener("focusout", (e) => {
		if (isChatInputTarget(e.target)) {
			if (_spkmodQueuedPetBroadcast) spkmodScheduleQueuedBroadcastFlush();
			if (typeof window.spkmodNotifyCarUserChatActivity === "function") {
				window.spkmodNotifyCarUserChatActivity("focusout");
			}
		}
	}, true);
}

function spkmodSendPetChatTrigger(petId, optionsOrForce = false) {
	if (!spkmodIsAnyPetOrSkinChatSharingEnabled()) return;
	const opts = (optionsOrForce && typeof optionsOrForce === "object")
		? optionsOrForce
		: {
			priority: optionsOrForce ? "explicit" : "passive",
			delayMs: optionsOrForce ? SPKMOD_PET_CHAT_EQUIP_DEBOUNCE_MS : 0,
			forceResend: !!optionsOrForce,
			reason: optionsOrForce ? "explicit" : "passive"
		};

	const priority = opts.priority || "explicit";
	const delayMs = Math.max(0, Number(opts.delayMs) || 0);
	const forceResend = opts.forceResend !== undefined ? !!opts.forceResend : (priority === "explicit");
	const reason = opts.reason || priority;
	const includeSkinState = !!opts.includeSkinState;
	const includePetState = opts.includePetState !== undefined ? !!opts.includePetState : (opts.reason === "unequip" || opts.reason === "disable");
	const includeCartState = !!opts.includeCartState;
	const includeCarState = !!opts.includeCarState;
	const includeSparkState = !!opts.includeSparkState;
	const includeAuraState = !!opts.includeAuraState;
	const normalizedId = (!petId || petId === "none" || petId === "off") ? "none" : String(petId);

	// Never let a passive background resync clobber a pending explicit equip/unequip
	if (priority === "passive" && _spkmodQueuedPetBroadcast && _spkmodQueuedPetBroadcast.priority === "explicit") {
		return;
	}

	const now = Date.now();
	const prev = _spkmodQueuedPetBroadcast || {};
	const zoneId = typeof gameState !== "undefined" ? gameState?.zoneId : null;
	const passive = priority === "passive";
	const samePassiveBatch = passive && prev.priority === "passive" && prev.zoneId === zoneId;
	// Choose jitter once per batch. Repeated join notifications must not keep
	// pushing the deadline back, nor let another cosmetic shorten the delay.
	const earliestAtMs = samePassiveBatch ? prev.earliestAtMs : now + (passive
		? Math.max(delayMs, SPKMOD_COSMETIC_PASSIVE_DELAY_MS) + Math.floor(Math.random() * SPKMOD_COSMETIC_PASSIVE_JITTER_MS)
		: delayMs);
	const mergedInclude = {
		pet: !!(prev.include?.pet || prev.includePetState || includePetState || opts.include?.pet),
		skin: !!(prev.include?.skin || prev.includeSkinState || includeSkinState || opts.include?.skin),
		width: !!(prev.include?.width || prev.includeSkinState || includeSkinState || opts.include?.width),
		cart: !!(prev.include?.cart || prev.includeCartState || includeCartState || opts.include?.cart),
		car: !!(prev.include?.car || prev.includeCarState || includeCarState || opts.include?.car),
		spark: !!(prev.include?.spark || prev.includeSparkState || includeSparkState || opts.include?.spark),
		aura: !!(prev.include?.aura || prev.includeAuraState || includeAuraState || opts.include?.aura)
	};

	_spkmodQueuedPetBroadcast = {
		petId: normalizedId,
		priority,
		zoneId,
		earliestAtMs,
		forceResend: forceResend || !!prev.forceResend,
		includePetState: mergedInclude.pet,
		includeSkinState: mergedInclude.skin || mergedInclude.width,
		includeCartState: mergedInclude.cart,
		includeCarState: mergedInclude.car,
		includeSparkState: mergedInclude.spark,
		includeAuraState: mergedInclude.aura,
		include: mergedInclude,
		reason: samePassiveBatch && prev.reason === "zone" ? "zone" : reason
	};

	spkmodScheduleQueuedBroadcastFlush();
}

window.spkmodQueueUnifiedModSyncBroadcast = function(opts = {}) {
	if (!spkmodIsAnyPetOrSkinChatSharingEnabled()) return;
	const activePet = spkmodIsPetChatSharingEnabled() ? (window.spkmodPetSettings.equippedId || "none") : "none";
	spkmodSendPetChatTrigger(activePet, Object.assign({
		priority: "explicit",
		delayMs: SPKMOD_PET_CHAT_EQUIP_DEBOUNCE_MS,
		forceResend: true
	}, opts));
};

window.spkmodQueueUnifiedPetSkinBroadcast = function(opts = {}) {
	return window.spkmodQueueUnifiedModSyncBroadcast(Object.assign({
		includeSkinState: true
	}, opts));
};

function spkmodScheduleZonePetBroadcast(delayMs = 1800, reason = "zone") {
	if (!spkmodIsPetChatSharingEnabled() || window.spkmodPetSettings.unlockAllTest) return;
	const eqId = window.spkmodPetSettings.equippedId;
	const eqPet = eqId ? SPKMOD_PETS_BY_ID.get(eqId) : null;
	if (!eqPet || !spkmodIsPetLegitimatelyUnlocked(eqPet)) return;
	if (reason === "remote_join" && _spkmodQueuedPetBroadcast) return;
	spkmodSendPetChatTrigger(eqId, {
		priority: "passive",
		delayMs,
		forceResend: true,
		reason
	});
}

const _spkmodRemoteEquipSeq = new Map();
const _spkmodRemoteInFlightPetId = new Map();
let _spkmodLocalEquipSeq = 0;
let _spkmodLocalEquipInFlight = false;
let _spkmodDidInitialAutoRestore = false;

function spkmodCanonicalizeRemotePetIdentity(playerId, playerName) {
	let cleanId = (playerId != null && typeof playerId !== "object" && String(playerId).trim() !== "") ? playerId : null;
	let cleanName = typeof playerName === "string" ? playerName.trim() : "";
	const rMap = (typeof gameState !== "undefined" && gameState?.remotePlayers?.remotePlayers) || null;
	if (rMap) {
		if (cleanId != null) {
			const rawStr = String(cleanId).trim();
			const stripped = rawStr.replace(/^(?:remote|player|user|bubble)[_:-]+/i, "");
			for (const k of [cleanId, Number(cleanId), rawStr, stripped, Number(stripped)]) {
				if (k === "" || (typeof k === "number" && Number.isNaN(k))) continue;
				const rp = rMap.get(k);
				if (rp) {
					cleanId = k;
					if (!cleanName) cleanName = (rp.info?.__spkmodOrigName || rp.info?.name || "").trim();
					break;
				}
			}
		}
		if (cleanName) {
			const lower = cleanName.toLowerCase();
			for (const [k, rp] of rMap) {
				const rName = (rp?.info?.__spkmodOrigName || rp?.info?.name || "").trim().toLowerCase();
				if (rName && rName === lower) {
					cleanId = k;
					break;
				}
			}
		}
	}
	const ownerKey = (cleanId != null && String(cleanId).trim() !== "")
		? String(cleanId).trim()
		: (cleanName ? `name:${cleanName.toLowerCase()}` : "");
	return { playerId: cleanId, playerName: cleanName, ownerKey };
}

async function spkmodSpawnOrUpdateRemotePet(playerId, playerName, petId) {
	if (!spkmodIsPetsSystemEnabled()) return;
	const cleanId = (petId || "").trim().toLowerCase();
	const ident = spkmodCanonicalizeRemotePetIdentity(playerId, playerName);
	if (!ident.ownerKey) return;
	playerId = ident.playerId;
	playerName = ident.playerName;
	const ownerKey = ident.ownerKey;
	// Evict any stale alias key (e.g. "name:alice" when canonical ID "42" resolves)
	if (playerName) {
		const nameAlias = `name:${playerName.toLowerCase()}`;
		if (nameAlias !== ownerKey) {
			const aliasInst = spkmodRemotePetInstances.get(nameAlias);
			if (aliasInst) {
				spkmodDisposePetInstance(aliasInst);
				spkmodRemotePetInstances.delete(nameAlias);
				spkmodSweepScenePetRoots("spkmod_pet_root_" + nameAlias, null, false);
			}
		}
	}

	if (!cleanId || cleanId === "none" || cleanId === "off") {
		_spkmodRemoteEquipSeq.set(ownerKey, (_spkmodRemoteEquipSeq.get(ownerKey) || 0) + 1);
		_spkmodRemoteInFlightPetId.delete(ownerKey);
		const existing = spkmodRemotePetInstances.get(ownerKey);
		if (existing) {
			spkmodDisposePetInstance(existing);
			spkmodRemotePetInstances.delete(ownerKey);
		}
		spkmodSweepScenePetRoots("spkmod_pet_root_" + ownerKey, null, false);
		if (playerName) spkmodPendingRemotePetsByName.delete(playerName.trim().toLowerCase());
		if (playerId != null) spkmodPendingRemotePetsById.delete(String(playerId));
		return;
	}

	const pet = SPKMOD_PETS_BY_ID.get(cleanId);
	if (!pet) return;

	if (playerName) spkmodPendingRemotePetsByName.set(playerName.trim().toLowerCase(), cleanId);
	if (playerId != null) spkmodPendingRemotePetsById.set(String(playerId), cleanId);

	const existing = spkmodRemotePetInstances.get(ownerKey);
	if ((existing && existing.pet.id === pet.id && !existing.disposed) || _spkmodRemoteInFlightPetId.get(ownerKey) === pet.id) {
		return;
	}

	const mySeq = (_spkmodRemoteEquipSeq.get(ownerKey) || 0) + 1;
	_spkmodRemoteEquipSeq.set(ownerKey, mySeq);
	_spkmodRemoteInFlightPetId.set(ownerKey, pet.id);

	if (existing) {
		spkmodDisposePetInstance(existing);
		spkmodRemotePetInstances.delete(ownerKey);
	}
	spkmodSweepScenePetRoots("spkmod_pet_root_" + ownerKey, null, false);

	let cachedRpKey = null;
	let cachedRpRef = null;
	const lowerTargetName = playerName ? playerName.trim().toLowerCase() : "";
	const resolveRp = () => {
		if (typeof gameState === "undefined" || !gameState?.remotePlayers?.remotePlayers) return null;
		const rMap = gameState.remotePlayers.remotePlayers;
		if (cachedRpRef && cachedRpKey !== null && rMap.get(cachedRpKey) === cachedRpRef) {
			return cachedRpRef;
		}
		cachedRpRef = null;
		cachedRpKey = null;
		if (playerId != null) {
			const keys = [playerId, Number(playerId), String(playerId)];
			for (const k of keys) {
				const byId = rMap.get(k);
				if (byId) {
					cachedRpKey = k;
					cachedRpRef = byId;
					return byId;
				}
			}
		}
		if (lowerTargetName) {
			for (const [k, rp] of rMap) {
				const rName = (rp?.info?.__spkmodOrigName || rp?.info?.name || "").trim().toLowerCase();
				if (rName && rName === lowerTargetName) {
					cachedRpKey = k;
					cachedRpRef = rp;
					return rp;
				}
			}
		}
		return null;
	};

	const inst = await spkmodCreatePetInstance(
		ownerKey,
		pet,
		false,
		() => resolveRp()?.container || null,
		resolveRp
	);
	if (_spkmodRemoteInFlightPetId.get(ownerKey) === pet.id) {
		_spkmodRemoteInFlightPetId.delete(ownerKey);
	}
	if (inst) {
		if (!spkmodIsPetsSystemEnabled() || _spkmodRemoteEquipSeq.get(ownerKey) !== mySeq) {
			spkmodDisposePetInstance(inst);
			return;
		}
		const prev = spkmodRemotePetInstances.get(ownerKey);
		if (prev && prev !== inst) {
			spkmodDisposePetInstance(prev);
		}
		spkmodSweepScenePetRoots("spkmod_pet_root_" + ownerKey, inst.root, false);
		spkmodRemotePetInstances.set(ownerKey, inst);
	}
}

const _spkmodIncomingCosmetics = new Map();
let _spkmodIncomingCosmeticTimer = null;
let _spkmodIncomingCosmeticFrame = null;
const SPKMOD_INCOMING_COSMETIC_FIELDS = [
	["hasPet", ["petId"], "pets", () => spkmodIsPetsSystemEnabled()],
	["hasSkin", ["skinId"], "skins", () => spkmodIsSkinsSystemEnabled()],
	["hasWidth", ["widthId"], "skins", () => spkmodIsSkinsSystemEnabled()],
	["hasCart", ["cartId"], "carts", () => spkmodIsCartSkinsSystemEnabled()],
	["hasCar", ["carMode", "carColorIdx"], "vehicles", () => spkmodIsVehiclesSystemEnabled()],
	["hasSpark", ["sparkId"], "sparks", () => spkmodIsSparksSystemEnabled()],
	["hasAura", ["auraTier"], "auras", () => spkmodAuraSettings.enabled]
];

function spkmodScheduleIncomingCosmetics() {
	if (_spkmodIncomingCosmeticTimer !== null || _spkmodIncomingCosmeticFrame !== null || !_spkmodIncomingCosmetics.size) return;
	_spkmodIncomingCosmeticTimer = setTimeout(() => {
		_spkmodIncomingCosmeticTimer = null;
		_spkmodIncomingCosmeticFrame = requestAnimationFrame(() => {
			_spkmodIncomingCosmeticFrame = null;
			// Consume at most one player's state per turn, regardless of how many
			// chat/bubble callbacks arrived together. Construction has its own queue.
			const first = _spkmodIncomingCosmetics.entries().next().value;
			if (first) {
				const [key, job] = first;
				_spkmodIncomingCosmetics.delete(key);
				try {
					for (const [flag, guard] of job.guards) if (guard()) job.parsed[flag] = false;
					spkmodApplyIncomingCosmeticState(job.playerId, job.playerName, job.parsed);
				} finally { spkmodScheduleIncomingCosmetics(); }
			}
		});
	}, 120);
}

function spkmodQueueIncomingCosmeticState(playerId, playerName, parsed) {
	if (playerId != null && typeof playerId === "object") {
		playerName ||= playerId.info?.__spkmodOrigName || playerId.info?.name || playerId.name;
		playerId = playerId.info?.playerId ?? playerId.info?.id ?? playerId.playerId ?? playerId.id ?? null;
	}
	const name = typeof playerName === "string" ? playerName.trim().toLowerCase() : "";
	let key = playerId != null ? `id:${String(playerId)}` : (name ? `name:${name}` : "");
	if (!key) return;
	const scene = typeof gameState !== "undefined" ? gameState?.scene : null;
	const zone = typeof gameState !== "undefined" ? gameState?.zoneId : null;
	// The chat log may supply an ID while the bubble callback supplies only a name.
	for (const [otherKey, other] of _spkmodIncomingCosmetics) {
		if (other.scene !== scene || other.zone !== zone) { _spkmodIncomingCosmetics.delete(otherKey); continue; }
		if (name && other.name === name && (playerId == null || other.playerId == null || String(playerId) === String(other.playerId))) {
			key = otherKey;
			break;
		}
	}
	const job = _spkmodIncomingCosmetics.get(key) || { scene, zone, name, playerId, playerName, parsed: {}, guards: new Map() };
	if (playerId != null) job.playerId = playerId;
	if (playerName) { job.playerName = playerName; job.name = name; }
	// Merge partial messages field by field: a width-only update must not erase
	// a queued skin, and an unequip must replace an earlier equip.
	for (const [flag, values, feature, enabled] of SPKMOD_INCOMING_COSMETIC_FIELDS) {
		if (!parsed[flag] || !enabled()) continue;
		job.parsed[flag] = true;
		for (const value of values) job.parsed[value] = parsed[value];
		job.guards.set(flag, spkmodCosmeticBuildGuard(feature, enabled));
	}
	if (!job.guards.size) return;
	if (!_spkmodIncomingCosmetics.has(key) && _spkmodIncomingCosmetics.size >= 128) {
		_spkmodIncomingCosmetics.delete(_spkmodIncomingCosmetics.keys().next().value);
	}
	_spkmodIncomingCosmetics.set(key, job);
	spkmodScheduleIncomingCosmetics();
}

window.spkmodDropIncomingCosmeticState = function(feature) {
	for (const [key, job] of _spkmodIncomingCosmetics) {
		for (const [flag, , fieldFeature] of SPKMOD_INCOMING_COSMETIC_FIELDS) {
			if (fieldFeature !== feature) continue;
			job.guards.delete(flag);
			job.parsed[flag] = false;
		}
		if (!job.guards.size) _spkmodIncomingCosmetics.delete(key);
	}
	if (!_spkmodIncomingCosmetics.size) {
		if (_spkmodIncomingCosmeticTimer !== null) clearTimeout(_spkmodIncomingCosmeticTimer);
		if (_spkmodIncomingCosmeticFrame !== null) cancelAnimationFrame(_spkmodIncomingCosmeticFrame);
		_spkmodIncomingCosmeticTimer = _spkmodIncomingCosmeticFrame = null;
	}
};

window.spkmodHandleIncomingPetTrigger = function(playerId, playerName, rawMsg) {
	const winterEmote = typeof rawMsg === "string" && /^:m_emote_(snow|cocoa|stop):$/i.exec(rawMsg.trim());
	if (winterEmote) {
		window.spkmodHandleWinterEmote?.(playerId, playerName, winterEmote[1].toLowerCase());
		return;
	}
	const parsed = spkmodParseUnifiedSyncMessage(rawMsg);
	if (!parsed) return;

	// Never allow raw Object3D / non-primitive values to become "[object Object]" owner keys
	if (playerId != null && typeof playerId === "object") {
		if (!playerName) playerName = playerId.info?.__spkmodOrigName || playerId.info?.name || playerId.name || null;
		playerId = playerId.info?.playerId ?? playerId.info?.id ?? playerId.playerId ?? playerId.id ?? null;
	}

	const myId = typeof gameState !== "undefined" ? gameState?.myPlayerId : null;
	const myName = (typeof gameState !== "undefined" && (gameState?.myPlayerName || gameState?.myStat?.name)) || "";

	const isSelf = (myId != null && playerId != null && String(playerId) === String(myId)) ||
		(myName && playerName && myName.trim().toLowerCase() === playerName.trim().toLowerCase());

	if (isSelf) return;

	spkmodQueueIncomingCosmeticState(playerId, playerName, parsed);
	if (parsed.hasUnknownToken && typeof window.spkmodNotifyUnknownSyncToken === "function") {
		window.spkmodNotifyUnknownSyncToken();
	}
};

function spkmodApplyIncomingCosmeticState(playerId, playerName, parsed) {
	if (parsed.hasPet && spkmodIsPetsSystemEnabled()) {
		spkmodSpawnOrUpdateRemotePet(playerId, playerName, parsed.petId);
	}
	if ((parsed.hasSkin || parsed.hasWidth) && typeof window.spkmodHandleIncomingSkinState === "function") {
		window.spkmodHandleIncomingSkinState(playerId, playerName, parsed.skinId, parsed.widthId, parsed.hasSkin, parsed.hasWidth);
	}
	if (parsed.hasCart && typeof window.spkmodHandleIncomingCartSkinState === "function") {
		window.spkmodHandleIncomingCartSkinState(playerId, playerName, parsed.cartId);
	}
	if (parsed.hasCar && typeof window.spkmodHandleIncomingCarState === "function") {
		window.spkmodHandleIncomingCarState(playerId, playerName, parsed.carMode, parsed.carColorIdx);
	}
	if (parsed.hasSpark && typeof window.spkmodHandleIncomingSparkState === "function") {
		window.spkmodHandleIncomingSparkState(playerId, playerName, parsed.sparkId);
	}
	if (parsed.hasAura) window.spkmodHandleIncomingAuraState?.(playerId, playerName, parsed.auraTier);
}
window.spkmodHandleIncomingModSync = window.spkmodHandleIncomingPetTrigger;

// ============================================================================
// 9. EQUIP / UNEQUIP LOCAL PET & MASTER ANIMATION FRAME LOOP
// ============================================================================
async function spkmodEquipLocalPet(idOrLevel, broadcast = true, silentToast = false) {
	if (!spkmodIsPetsSystemEnabled()) {
		if (!silentToast && typeof chatLog === "function") {
			chatLog(spkmodGetPetsDisabledToastText());
		}
		return false;
	}
	if (idOrLevel === null || idOrLevel === undefined || idOrLevel === "none" || idOrLevel === "off") {
		_spkmodLocalEquipSeq++;
		_spkmodLocalEquipInFlight = false;
		_spkmodDidInitialAutoRestore = true;
		if (spkmodLocalPetInstance) {
			spkmodDisposePetInstance(spkmodLocalPetInstance);
			spkmodLocalPetInstance = null;
		}
		spkmodSweepScenePetRoots("spkmod_pet_root_local_self", null, false);
		window.spkmodPetSettings.equippedId = null;
		if (window.localStorage) localStorage.removeItem(SPKMOD_PET_STORAGE_KEYS.equipped);
		if (broadcast) {
			spkmodSendPetChatTrigger("none", {
				priority: "explicit",
				delayMs: SPKMOD_PET_CHAT_EQUIP_DEBOUNCE_MS,
				forceResend: false,
				reason: "unequip"
			});
		}
		if (!silentToast && typeof chatLog === "function") {
			chatLog(spkmodGetPetUiText("unequippedToast"));
		}
		spkmodRefreshPetsModalUI();
		return true;
	}

	const pet = typeof idOrLevel === "number" || /^\d+$/.test(String(idOrLevel))
		? SPKMOD_PETS_BY_LEVEL.get(Number(idOrLevel))
		: SPKMOD_PETS_BY_ID.get(String(idOrLevel).trim().toLowerCase());

	if (!pet) {
		if (typeof chatLog === "function") chatLog(spkmodGetPetUiText("unknownPetToast", idOrLevel));
		return false;
	}

	const petName = spkmodGetPetDisplayName(pet);
	if (!spkmodIsPetUnlocked(pet)) {
		if (!silentToast && typeof chatLog === "function") {
			chatLog(spkmodGetPetUiText("lockedToast", pet.level, petName));
		}
		return false;
	}

	const mySeq = ++_spkmodLocalEquipSeq;
	_spkmodLocalEquipInFlight = true;

	if (spkmodLocalPetInstance) {
		spkmodDisposePetInstance(spkmodLocalPetInstance);
		spkmodLocalPetInstance = null;
	}
	spkmodSweepScenePetRoots("spkmod_pet_root_local_self", null, false);

	window.spkmodPetSettings.equippedId = pet.id;
	if (window.localStorage) localStorage.setItem(SPKMOD_PET_STORAGE_KEYS.equipped, pet.id);

	let createdInst = null;
	try {
		createdInst = await spkmodCreatePetInstance(
			"local_self",
			pet,
			true,
			() => (typeof gameState !== "undefined" ? gameState?.playerContainer : null),
			() => null
		);
	} finally {
		if (mySeq === _spkmodLocalEquipSeq) {
			_spkmodLocalEquipInFlight = false;
		}
	}

	if (!spkmodIsPetsSystemEnabled() || mySeq !== _spkmodLocalEquipSeq) {
		if (createdInst) spkmodDisposePetInstance(createdInst);
		return false;
	}
	if (!createdInst) {
		return false;
	}
	_spkmodDidInitialAutoRestore = true;
	if (spkmodLocalPetInstance && spkmodLocalPetInstance !== createdInst) {
		spkmodDisposePetInstance(spkmodLocalPetInstance);
	}
	spkmodLocalPetInstance = createdInst;
	if (createdInst) {
		spkmodSweepScenePetRoots("spkmod_pet_root_local_self", createdInst.root, false);
	}

	if (spkmodLocalPetInstance) {
		const targetInst = spkmodLocalPetInstance;
		spkmodPlayPetSfx(pet, true);
		setTimeout(() => {
			if (spkmodLocalPetInstance === targetInst && !targetInst.disposed) {
				spkmodShowPetSpeechBubble(targetInst);
			}
		}, 600);
	}

	if (broadcast && !window.spkmodPetSettings.unlockAllTest && spkmodIsPetLegitimatelyUnlocked(pet)) {
		spkmodSendPetChatTrigger(pet.id, {
			priority: "explicit",
			delayMs: SPKMOD_PET_CHAT_EQUIP_DEBOUNCE_MS,
			forceResend: false,
			reason: "equip"
		});
	}

	if (!silentToast && typeof chatLog === "function") {
		chatLog(spkmodGetPetUiText("equippedToast", `${pet.icon} ${petName}`, pet.level));
	}
	spkmodRefreshPetsModalUI();
	return true;
}

let _spkmodPetLoopRafId = null;

function spkmodStartPetsLoopIfEnabled() {
	if (!spkmodIsPetsSystemEnabled()) return;
	if (_spkmodPetLoopRafId !== null) return;
	_spkmodPetLoopLastMs = performance.now();
	_spkmodPetLoopRafId = requestAnimationFrame(spkmodPetsMasterLoop);
}

function spkmodStopPetsLoop() {
	if (_spkmodPetLoopRafId !== null) {
		cancelAnimationFrame(_spkmodPetLoopRafId);
		_spkmodPetLoopRafId = null;
	}
}

function spkmodSyncPetsSystemUIState() {
	const enabled = spkmodIsPetsSystemEnabled();
	if (typeof lunPanelElements !== "undefined" && lunPanelElements) {
		if (lunPanelElements.petsSystemToggleInput) {
			lunPanelElements.petsSystemToggleInput.checked = enabled;
		}
		if (lunPanelElements.petsBtn) {
			lunPanelElements.petsBtn.classList.toggle("hidden", !enabled);
		}
	}
	const btnById = document.getElementById("spkmod-pets-btn");
	if (btnById) btnById.classList.toggle("hidden", !enabled);
}

window.spkmodSetPetsSystemEnabled = function(nextEnabled, silentToast = false) {
	const enabled = !!nextEnabled;
	window.spkmodPetSettings.enabled = enabled;
	window.spkmodPetsSystemEnabled = enabled;
	if (typeof window !== "undefined" && window.localStorage) {
		try {
			localStorage.setItem(SPKMOD_PET_STORAGE_KEYS.enabled, enabled ? "true" : "false");
		} catch (_) {}
	}

	spkmodSyncPetsSystemUIState();

	if (!enabled) {
		spkmodStopPetsLoop();
		spkmodCancelCosmeticBuildTurns("pets");
		_spkmodLocalEquipSeq++;
		_spkmodLocalEquipInFlight = false;
		_spkmodDidInitialAutoRestore = false;
		_spkmodRemoteEquipSeq.clear();
		_spkmodRemoteInFlightPetId.clear();
		_spkmodNeedsZoneSync = false;
		if (!spkmodIsAnyPetOrSkinChatSharingEnabled()) {
			_spkmodQueuedPetBroadcast = null;
			if (_spkmodPendingBroadcastTimer) {
				clearTimeout(_spkmodPendingBroadcastTimer);
				_spkmodPendingBroadcastTimer = null;
			}
		} else if (_spkmodPetHadBroadcast) {
			spkmodSendPetChatTrigger("none", {
				priority: "explicit",
				delayMs: 500,
				forceResend: true,
				includePetState: true,
				reason: "disable"
			});
		}
		if (spkmodLocalPetInstance) {
			spkmodDisposePetInstance(spkmodLocalPetInstance);
			spkmodLocalPetInstance = null;
		}
		for (const [, rInst] of spkmodRemotePetInstances) {
			spkmodDisposePetInstance(rInst);
		}
		spkmodRemotePetInstances.clear();
		spkmodPendingRemotePetsByName.clear();
		spkmodPendingRemotePetsById.clear();
		while (spkmodShowcaseInstances.length > 0) {
			const sInst = spkmodShowcaseInstances.pop();
			spkmodDisposePetInstance(sInst);
		}
		spkmodSweepScenePetRoots("spkmod_pet_root_", null, true);
		const modal = document.getElementById("spkmod-pets-modal");
		if (modal) modal.classList.add("hidden");
	} else {
		_spkmodDidInitialAutoRestore = false;
		_spkmodLastObservedZoneId = null;
		_spkmodLastObservedRemoteCount = 0;
		spkmodStartPetsLoopIfEnabled();
	}

	if (!silentToast && typeof chatLog === "function") {
		chatLog(enabled ? spkmodGetPetsEnabledToastText() : spkmodGetPetsDisabledToastText());
	}
	return enabled;
};

function spkmodPetsMasterLoop(nowMs) {
	_spkmodPetLoopRafId = null;
	if (!spkmodIsPetsSystemEnabled()) return;

	const dt = Math.min(0.1, Math.max(0.001, (nowMs - _spkmodPetLoopLastMs) / 1000));
	_spkmodPetLoopLastMs = nowMs;

	if (!document.hidden && typeof gameState !== "undefined" && gameState && gameState.scene && gameState.playerContainer) {
		// Auto-restore saved local pet ONCE when gameState & Three.js are ready (never race with manual pet switching!)
		if (!_spkmodDidInitialAutoRestore && !spkmodLocalPetInstance && !_spkmodAutoRestoringPet && !_spkmodLocalEquipInFlight && window.spkmodPetSettings.equippedId) {
			const savedPet = SPKMOD_PETS_BY_ID.get(window.spkmodPetSettings.equippedId);
			if (savedPet && spkmodIsPetUnlocked(savedPet)) {
				_spkmodAutoRestoringPet = true;
				Promise.resolve(spkmodEquipLocalPet(savedPet.id, true, true)).then(ok => {
					if (ok && spkmodLocalPetInstance) {
						_spkmodDidInitialAutoRestore = true;
					}
				}).catch(() => {}).finally(() => {
					_spkmodAutoRestoringPet = false;
				});
			}
		}

		// Detect map/zone change -> broadcast active pet & clean stale remote pets
		if (gameState.zoneId != null && gameState.zoneId !== _spkmodLastObservedZoneId) {
			_spkmodLastObservedZoneId = gameState.zoneId;
			for (const [key, rInst] of spkmodRemotePetInstances) {
				spkmodDisposePetInstance(rInst);
			}
			spkmodRemotePetInstances.clear();
			if (window.spkmodPetSettings.equippedId && spkmodIsPetChatSharingEnabled()) {
				_spkmodNeedsZoneSync = true;
				spkmodScheduleZonePetBroadcast(1800, "zone");
			}
		}

		// Sync deferred pet once other players are present outside isolated minigames, or on new remote player join
		const rCount = spkmodGetRemotePlayerCount();
		if (rCount > 0 && !spkmodIsInIsolatedMinigame() && window.spkmodPetSettings.equippedId && spkmodIsPetChatSharingEnabled()) {
			if (_spkmodNeedsZoneSync && !_spkmodQueuedPetBroadcast) {
				_spkmodNeedsZoneSync = false;
				spkmodScheduleZonePetBroadcast(1800, "zone");
			} else if (rCount > _spkmodLastObservedRemoteCount) {
				if (!_spkmodQueuedPetBroadcast && Date.now() - _spkmodLastBroadcastAtMs > SPKMOD_PET_CHAT_PASSIVE_INTERVAL_MS) {
					spkmodScheduleZonePetBroadcast(2500, "remote_join");
				}
			}
		}
		_spkmodLastObservedRemoteCount = rCount;

		// Update local pet
		if (spkmodLocalPetInstance) {
			spkmodUpdateSinglePetInstance(spkmodLocalPetInstance, dt, nowMs);
		}

		// Prune despawned remote pets (even when other players remain in zone!) & update active ones
		const rMap = gameState.remotePlayers?.remotePlayers;
		for (const [key, rInst] of spkmodRemotePetInstances) {
			const container = rInst.resolveContainer?.();
			if (!container) {
				if (rMap && rMap.size === 0) {
					spkmodDisposePetInstance(rInst);
					spkmodRemotePetInstances.delete(key);
					continue;
				}
				if (!rInst._missingOwnerSinceMs) {
					rInst._missingOwnerSinceMs = nowMs;
				} else if (nowMs - rInst._missingOwnerSinceMs > 4000) {
					spkmodDisposePetInstance(rInst);
					spkmodRemotePetInstances.delete(key);
					continue;
				}
				if (rInst.root) rInst.root.visible = false;
				continue;
			}
			rInst._missingOwnerSinceMs = 0;
			spkmodUpdateSinglePetInstance(rInst, dt, nowMs, container);
		}

		// Update showcase ring pets if any
		for (const sInst of spkmodShowcaseInstances) {
			if (!sInst.disposed && sInst.root) {
				sInst.idlePhase += dt * 3.5;
				const isShowcaseFlyer = sInst.pet && sInst.pet.moveMode === "fly";
				sInst.modelHolder.position.y = isShowcaseFlyer
					? (1.25 + Math.sin(sInst.idlePhase * 1.15) * 0.12)
					: (Math.abs(Math.sin(sInst.idlePhase)) * 0.18);
				if (sInst.speechAnchor) sInst.speechAnchor.position.y = sInst.modelHolder.position.y;
				sInst.modelHolder.rotation.y += dt * 1.2;
				if (sInst.monsterEntry?.visual?.update) {
					if (sInst._sanitizedMonsterVisual !== sInst.monsterEntry.visual) {
						sInst._sanitizedMonsterVisual = sInst.monsterEntry.visual;
						sInst._lastMeasuredMonsterVisual = sInst.monsterEntry.visual;
						sInst._peakVisualTopY = 0;
						sInst._cachedVisualTopY = 0;
						spkmodDisableRaycastAndSanitize(sInst.monsterEntry.container, true);
						spkmodRepositionPetBubbleIfActive(sInst);
					}
					sInst.monsterEntry.visual.update(dt);
				}
				if (sInst.mixer) sInst.mixer.update(dt);
			}
		}
	}

	if (spkmodIsPetsSystemEnabled()) {
		_spkmodPetLoopRafId = requestAnimationFrame(spkmodPetsMasterLoop);
	}
}
spkmodSyncPetsSystemUIState();
spkmodStartPetsLoopIfEnabled();

// ============================================================================
// 10. HUGE PET MANAGER UI WINDOW (#spkmod-pets-modal)
// ============================================================================
let _spkmodPetsActiveTab = "all";
let _spkmodPetsSearchQuery = "";
let _spkmodPetsLastObservedLevel = -1;

const SPKMOD_TIER_COLORS = {
	1: { border: "#38bdf8", bg: "rgba(56, 189, 248, 0.12)", badge: "#0284c7", label: "Tier 1" },
	2: { border: "#4ade80", bg: "rgba(74, 222, 128, 0.12)", badge: "#16a34a", label: "Tier 2" },
	3: { border: "#a78bfa", bg: "rgba(167, 139, 250, 0.14)", badge: "#7c3aed", label: "Tier 3" },
	4: { border: "#f472b6", bg: "rgba(244, 114, 182, 0.14)", badge: "#db2777", label: "Tier 4" },
	5: { border: "#fb923c", bg: "rgba(251, 146, 60, 0.16)", badge: "#ea580c", label: "Tier 5" },
	6: { border: "#ffd700", bg: "rgba(255, 215, 0, 0.18)", badge: "#ca8a04", label: "Mythic" }
};

function spkmodGetPetTier(level) {
	if (level <= 20) return 1;
	if (level <= 40) return 2;
	if (level <= 60) return 3;
	if (level <= 80) return 4;
	if (level <= 94) return 5;
	return 6;
}

function spkmodEnsurePetsModal() {
	if (typeof lunHudElements !== "undefined" && lunHudElements.petsModal) {
		return lunHudElements.petsModal;
	}

	if (!document.getElementById("spkmod-pets-styles")) {
		const styleEl = document.createElement("style");
		styleEl.id = "spkmod-pets-styles";
		styleEl.textContent = `
			#spkmod-pets-modal {
				position: fixed;
				width: min(920px, calc(100vw - 24px));
				height: min(650px, calc(100vh - 36px));
				min-width: 340px;
				min-height: 320px;
				background: rgba(11, 15, 27, 0.98);
				border: 1.5px solid var(--spkmod-accent, #ffd54a);
				border-radius: 14px;
				box-shadow: 0 24px 60px rgba(0, 0, 0, 0.88);
				display: flex;
				flex-direction: column;
				overflow: hidden;
				color: #f8fafc;
				z-index: 2147483610;
			}
			#spkmod-pets-modal.hidden {
				display: none !important;
			}
			.spkmod-pets-grid-scroll {
				flex: 1;
				min-height: 0;
				overflow-y: auto;
				overflow-x: hidden;
				overscroll-behavior: contain;
				padding: 10px;
			}
			.spkmod-pets-grid {
				display: grid;
				grid-template-columns: repeat(auto-fill, minmax(215px, 1fr));
				grid-auto-rows: max-content;
				align-content: start;
				gap: 8px;
				height: auto;
			}
			.spkmod-pet-card {
				display: flex;
				flex-direction: column;
				justify-content: space-between;
				background: rgba(30, 41, 59, 0.72);
				border: 1.5px solid rgba(148, 163, 184, 0.25);
				border-radius: 9px;
				padding: 7px 8px;
				box-sizing: border-box;
				transition: transform 0.14s ease, border-color 0.14s ease, box-shadow 0.14s ease;
				position: relative;
			}
			.spkmod-pet-card:hover {
				transform: translateY(-2px);
				box-shadow: 0 8px 20px rgba(0, 0, 0, 0.55);
			}
			.spkmod-pet-card.equipped {
				border-color: #4ade80 !important;
				box-shadow: 0 0 16px rgba(74, 222, 128, 0.35) !important;
				background: linear-gradient(145deg, rgba(20, 83, 45, 0.45), rgba(15, 23, 42, 0.85)) !important;
			}
			.spkmod-pet-card.locked {
				opacity: 0.62;
				filter: grayscale(0.35);
			}
			.spkmod-pet-fav-btn {
				width: 24px;
				height: 24px;
				border-radius: 6px;
				border: 1px solid rgba(148, 163, 184, 0.25);
				background: rgba(15, 23, 42, 0.65);
				color: #94a3b8;
				font-size: 13px;
				line-height: 1;
				cursor: pointer;
				flex-shrink: 0;
				display: flex;
				align-items: center;
				justify-content: center;
				padding: 0;
				transition: transform 0.12s ease, color 0.12s ease, border-color 0.12s ease, background 0.12s ease;
			}
			.spkmod-pet-fav-btn:hover {
				transform: scale(1.1);
				color: #fde047;
				border-color: rgba(250, 204, 21, 0.55);
			}
			.spkmod-pet-fav-btn.is-fav {
				color: #facc15;
				border-color: rgba(250, 204, 21, 0.65);
				background: rgba(250, 204, 21, 0.14);
				text-shadow: 0 0 8px rgba(250, 204, 21, 0.5);
			}
			.spkmod-pets-tab-btn {
				background: rgba(30, 41, 59, 0.85);
				border: 1px solid rgba(148, 163, 184, 0.3);
				color: #cbd5e1;
				border-radius: 6px;
				padding: 5px 10px;
				font-size: 11px;
				font-weight: 700;
				cursor: pointer;
				white-space: nowrap;
				transition: all 0.15s ease;
			}
			.spkmod-pets-tab-btn.active {
				background: var(--spkmod-accent, #ffd54a);
				color: #0f172a;
				border-color: var(--spkmod-accent, #ffd54a);
			}
		`;
		document.head.appendChild(styleEl);
	}

	const modal = document.createElement("div");
	modal.id = "spkmod-pets-modal";
	modal.className = "spkmod-modal hidden";

	// 1. Header
	const header = document.createElement("div");
	header.id = "spkmod-pets-header";
	header.style.cssText = "display: flex; align-items: center; justify-content: space-between; padding: 10px 14px; background: rgba(15, 23, 42, 0.95); border-bottom: 1px solid rgba(255, 255, 255, 0.12); cursor: move; user-select: none;";

	const titleEl = document.createElement("div");
	titleEl.id = "spkmod-pets-title";
	titleEl.style.cssText = "font-size: 14px; font-weight: 800; color: var(--spkmod-accent, #ffd54a); display: flex; align-items: center; gap: 8px;";
	titleEl.innerText = spkmodGetPetUiText("petsModalTitle");

	const closeBtn = document.createElement("button");
	closeBtn.type = "button";
	closeBtn.innerText = "✕";
	closeBtn.style.cssText = "background: rgba(239, 68, 68, 0.2); border: 1px solid rgba(239, 68, 68, 0.5); color: #fca5a5; border-radius: 6px; width: 26px; height: 26px; font-weight: bold; cursor: pointer; display: flex; align-items: center; justify-content: center;";
	closeBtn.onclick = () => modal.classList.add("hidden");

	header.appendChild(titleEl);
	header.appendChild(closeBtn);

	// 2. Top Status & Quick Action Bar
	const statusBar = document.createElement("div");
	statusBar.id = "spkmod-pets-status-bar";
	statusBar.style.cssText = "display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px; padding: 8px 14px; background: rgba(30, 41, 59, 0.65); border-bottom: 1px solid rgba(255, 255, 255, 0.08); font-size: 12px;";

	// 3. Settings Toggles & Search Row
	const controlsBar = document.createElement("div");
	controlsBar.id = "spkmod-pets-controls-bar";
	controlsBar.style.cssText = "display: flex; flex-direction: column; gap: 8px; padding: 8px 14px; background: rgba(15, 23, 42, 0.75); border-bottom: 1px solid rgba(255, 255, 255, 0.08);";

	// 4. Scrollable Grid Container
	const gridScroll = document.createElement("div");
	gridScroll.className = "spkmod-pets-grid-scroll";

	const grid = document.createElement("div");
	grid.id = "spkmod-pets-grid";
	grid.className = "spkmod-pets-grid";
	gridScroll.appendChild(grid);

	// 5. Resize Handle
	const resizeHandle = document.createElement("div");
	resizeHandle.id = "spkmod-pets-resize";
	resizeHandle.style.cssText = "position: absolute; right: 2px; bottom: 2px; width: 16px; height: 16px; cursor: nwse-resize; display: flex; align-items: center; justify-content: center; color: #94a3b8; font-size: 11px; user-select: none;";
	resizeHandle.innerText = "◢";

	modal.appendChild(header);
	modal.appendChild(statusBar);
	modal.appendChild(controlsBar);
	modal.appendChild(gridScroll);
	modal.appendChild(resizeHandle);
	document.body.appendChild(modal);

	if (typeof lunHudElements !== "undefined") {
		lunHudElements.petsModal = modal;
	}
	if (typeof makeDraggable === "function") {
		makeDraggable(modal, [header]);
	}
	if (typeof makeResizable === "function") {
		makeResizable(modal, resizeHandle, 360, 320);
	}

	// Prevent wheel/touch inside the Pet Manager from zooming the game camera and ensure smooth grid scrolling
	const scrollDelta = (e) => (e.deltaMode === 1 ? e.deltaY * 33 : (e.deltaMode === 2 ? e.deltaY * window.innerHeight : e.deltaY));
	gridScroll.addEventListener("wheel", (e) => {
		e.stopPropagation();
	}, { passive: true });
	gridScroll.addEventListener("touchmove", (e) => {
		e.stopPropagation();
	}, { passive: true });
	modal.addEventListener("wheel", (e) => {
		e.stopPropagation();
		if (gridScroll && e.target !== gridScroll && !gridScroll.contains(e.target)) {
			gridScroll.scrollTop += scrollDelta(e);
		}
	}, { passive: true });
	modal.addEventListener("touchmove", (e) => {
		e.stopPropagation();
	}, { passive: true });
	modal.addEventListener("mouseenter", () => {
		if (document.pointerLockElement) {
			try { document.exitPointerLock(); } catch (_) {}
		}
	});
	for (const nonDragEl of [statusBar, controlsBar, gridScroll]) {
		nonDragEl.addEventListener("pointerdown", (e) => e.stopPropagation());
		nonDragEl.addEventListener("mousedown", (e) => e.stopPropagation());
	}

	spkmodBuildPetsModalControls(controlsBar);
	spkmodRefreshPetsModalUI();
	return modal;
}

function spkmodBuildPetsModalControls(controlsBar) {
	if (!controlsBar) return;
	controlsBar.innerHTML = "";

	// Row A: Search Input + Settings Checkboxes
	const topRow = document.createElement("div");
	topRow.style.cssText = "display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px;";

	const searchInput = document.createElement("input");
	searchInput.type = "text";
	searchInput.id = "spkmod-pets-search-input";
	searchInput.placeholder = spkmodGetPetUiText("searchPlaceholder");
	searchInput.value = _spkmodPetsSearchQuery;
	searchInput.style.cssText = "flex: 1; min-width: 200px; background: rgba(2, 6, 23, 0.85); border: 1px solid #475569; border-radius: 6px; padding: 6px 10px; color: #f8fafc; font-size: 12px; outline: none;";
	searchInput.addEventListener("input", () => {
		_spkmodPetsSearchQuery = searchInput.value.trim().toLowerCase();
		spkmodRenderPetsGrid();
	});
	searchInput.addEventListener("keydown", (e) => e.stopPropagation());
	searchInput.addEventListener("keyup", (e) => e.stopPropagation());
	topRow.appendChild(searchInput);

	const togglesWrap = document.createElement("div");
	togglesWrap.style.cssText = "display: flex; flex-wrap: wrap; align-items: center; gap: 10px; font-size: 11px; color: #e2e8f0;";

	const makeToggle = (labelKey, prop, storageKey) => {
		const lbl = document.createElement("label");
		lbl.style.cssText = "display: inline-flex; align-items: center; gap: 4px; cursor: pointer; user-select: none; white-space: nowrap;";
		const cb = document.createElement("input");
		cb.type = "checkbox";
		cb.checked = !!window.spkmodPetSettings[prop];
		cb.onchange = () => {
			window.spkmodPetSettings[prop] = cb.checked;
			if (window.localStorage) localStorage.setItem(storageKey, cb.checked ? "true" : "false");
		};
		const span = document.createElement("span");
		span.innerText = spkmodGetPetUiText(labelKey);
		lbl.appendChild(cb);
		lbl.appendChild(span);
		return lbl;
	};

	togglesWrap.appendChild(makeToggle("toggleMySfx", "mySfx", SPKMOD_PET_STORAGE_KEYS.mySfx));
	togglesWrap.appendChild(makeToggle("toggleOtherSfx", "otherSfx", SPKMOD_PET_STORAGE_KEYS.otherSfx));
	togglesWrap.appendChild(makeToggle("toggleBubbles", "speechBubbles", SPKMOD_PET_STORAGE_KEYS.bubbles));
	togglesWrap.appendChild(makeToggle("toggleRemotePets", "showRemotePets", SPKMOD_PET_STORAGE_KEYS.showRemote));

	const shareLbl = makeToggle("toggleShareInChat", "shareInChat", SPKMOD_PET_STORAGE_KEYS.shareInChat);
	const shareCb = shareLbl.querySelector("input");
	if (shareCb) {
		shareCb.onchange = () => {
			window.spkmodPetSettings.shareInChat = shareCb.checked;
			if (window.localStorage) localStorage.setItem(SPKMOD_PET_STORAGE_KEYS.shareInChat, shareCb.checked ? "true" : "false");
			if (!shareCb.checked) {
				_spkmodQueuedPetBroadcast = null;
				_spkmodNeedsZoneSync = false;
				if (_spkmodPendingBroadcastTimer) {
					clearTimeout(_spkmodPendingBroadcastTimer);
					_spkmodPendingBroadcastTimer = null;
				}
			} else if (window.spkmodPetSettings.equippedId) {
				_spkmodNeedsZoneSync = true;
				spkmodScheduleZonePetBroadcast(800, "zone");
			}
		};
	}
	togglesWrap.appendChild(shareLbl);

	topRow.appendChild(togglesWrap);
	controlsBar.appendChild(topRow);

	// Row B: Tier / Category Filter Tabs
	const tabsRow = document.createElement("div");
	tabsRow.style.cssText = "display: flex; flex-wrap: wrap; gap: 6px; align-items: center;";
	const favUnlockedCount = SPKMOD_PET_CATALOG.filter(p => spkmodIsPetUnlocked(p) && spkmodIsPetFavorite(p.id)).length;
	const tabs = [
		{ id: "all", key: "tabAll" },
		{ id: "favorites", key: "tabFavorites" },
		{ id: "unlocked", key: "tabUnlocked" },
		{ id: "t1", key: "tabTier1" },
		{ id: "t2", key: "tabTier2" },
		{ id: "t3", key: "tabTier3" },
		{ id: "t4", key: "tabTier4" },
		{ id: "t5", key: "tabTier5" }
	];
	for (const tab of tabs) {
		const btn = document.createElement("button");
		btn.type = "button";
		if (tab.id === "favorites") btn.id = "spkmod-pets-fav-tab-btn";
		btn.className = "spkmod-pets-tab-btn" + (_spkmodPetsActiveTab === tab.id ? " active" : "");
		btn.innerText = (tab.id === "favorites" && favUnlockedCount > 0)
			? `${spkmodGetPetUiText(tab.key)} (${favUnlockedCount})`
			: spkmodGetPetUiText(tab.key);
		btn.onclick = () => {
			_spkmodPetsActiveTab = tab.id;
			tabsRow.querySelectorAll(".spkmod-pets-tab-btn").forEach(b => b.classList.remove("active"));
			btn.classList.add("active");
			spkmodRenderPetsGrid();
		};
		tabsRow.appendChild(btn);
	}
	controlsBar.appendChild(tabsRow);
}

function spkmodRenderPetsStatusBar() {
	const statusBar = document.getElementById("spkmod-pets-status-bar");
	if (!statusBar) return;
	statusBar.innerHTML = "";

	const myLvl = spkmodGetPlayerLevel();
	const unlockedCount = SPKMOD_PET_CATALOG.filter(p => spkmodIsPetUnlocked(p)).length;
	const totalCount = SPKMOD_PET_CATALOG.length;
	const eqPet = window.spkmodPetSettings.equippedId ? SPKMOD_PETS_BY_ID.get(window.spkmodPetSettings.equippedId) : null;
	const eqName = eqPet ? `${eqPet.icon} ${spkmodGetPetDisplayName(eqPet)} (Lv.${eqPet.level})` : spkmodGetPetUiText("noneEquipped");

	const infoWrap = document.createElement("div");
	infoWrap.style.cssText = "display: flex; flex-wrap: wrap; align-items: center; gap: 14px;";
	infoWrap.innerHTML = `
		<span>⭐ <b>${spkmodGetPetUiText("myLevelLabel")}:</b> <span style="color:#ffd54a;font-weight:800;">Lv.${myLvl}</span></span>
		<span>🔓 <b>${spkmodGetPetUiText("unlockedLabel")}:</b> <span style="color:#4ade80;font-weight:800;">${unlockedCount} / ${totalCount}</span></span>
		<span>🐾 <b>${spkmodGetPetUiText("equippedLabel")}:</b> <span style="color:#38bdf8;font-weight:800;">${eqName}</span></span>
	`;

	const actionsWrap = document.createElement("div");
	actionsWrap.style.cssText = "display: flex; flex-wrap: wrap; align-items: center; gap: 6px;";

	const makeActionBtn = (label, bg, onClick) => {
		const b = document.createElement("button");
		b.type = "button";
		b.innerText = label;
		b.style.cssText = `background: ${bg}; border: 1px solid rgba(255,255,255,0.2); color: #fff; border-radius: 6px; padding: 4px 9px; font-size: 11px; font-weight: 700; cursor: pointer;`;
		b.onclick = onClick;
		return b;
	};

	actionsWrap.appendChild(makeActionBtn(spkmodGetPetUiText("btnTalk"), "rgba(59, 130, 246, 0.45)", () => {
		window.spkmodPets.talk();
	}));
	actionsWrap.appendChild(makeActionBtn(spkmodGetPetUiText("btnDance"), "rgba(168, 85, 247, 0.45)", () => {
		window.spkmodPets.dance(8);
	}));
	actionsWrap.appendChild(makeActionBtn(spkmodGetPetUiText("btnResync"), "rgba(16, 185, 129, 0.4)", () => {
		if (!spkmodIsPetChatSharingEnabled()) {
			if (typeof chatLog === "function") chatLog(spkmodGetPetUiText("shareInChatDisabledToast"));
			return;
		}
		if (window.spkmodPetSettings.equippedId) {
			spkmodSendPetChatTrigger(window.spkmodPetSettings.equippedId, {
				priority: "explicit",
				delayMs: 0,
				forceResend: true,
				reason: "resync"
			});
			if (typeof chatLog === "function") chatLog(spkmodGetPetUiText("broadcastToast"));
		}
	}));
	if (eqPet) {
		actionsWrap.appendChild(makeActionBtn(spkmodGetPetUiText("btnUnequip"), "rgba(239, 68, 68, 0.45)", () => {
			spkmodEquipLocalPet(null, true);
		}));
	}

	statusBar.appendChild(infoWrap);
	statusBar.appendChild(actionsWrap);
}

function spkmodUpdatePetsFavTabLabel() {
	const favTabBtn = document.getElementById("spkmod-pets-fav-tab-btn");
	if (!favTabBtn) return;
	const cnt = SPKMOD_PET_CATALOG.filter(p => spkmodIsPetUnlocked(p) && spkmodIsPetFavorite(p.id)).length;
	const base = spkmodGetPetUiText("tabFavorites");
	favTabBtn.innerText = cnt > 0 ? `${base} (${cnt})` : base;
}

function spkmodRenderPetsGrid() {
	const grid = document.getElementById("spkmod-pets-grid");
	if (!grid) return;
	grid.innerHTML = "";

	const eqId = window.spkmodPetSettings.equippedId;
	const sortedCatalog = [...SPKMOD_PET_CATALOG].sort((a, b) => a.level - b.level);
	const allLockedPets = sortedCatalog.filter(p => !spkmodIsPetUnlocked(p));
	const teaserLockedPets = allLockedPets.slice(0, 2);
	const teaserIds = new Set(teaserLockedPets.map(p => p.id));

	let hiddenFutureCount = 0;

	const filtered = sortedCatalog.filter(pet => {
		const unlocked = spkmodIsPetUnlocked(pet);
		if (_spkmodPetsActiveTab === "favorites") {
			if (!unlocked || !spkmodIsPetFavorite(pet.id)) return false;
		} else {
			if (_spkmodPetsActiveTab === "unlocked" && !unlocked) return false;
			if (_spkmodPetsActiveTab === "t1" && (pet.level < 1 || pet.level > 20)) return false;
			if (_spkmodPetsActiveTab === "t2" && (pet.level < 21 || pet.level > 40)) return false;
			if (_spkmodPetsActiveTab === "t3" && (pet.level < 41 || pet.level > 60)) return false;
			if (_spkmodPetsActiveTab === "t4" && (pet.level < 61 || pet.level > 80)) return false;
			if (_spkmodPetsActiveTab === "t5" && (pet.level < 81 || pet.level > 100)) return false;

			if (!unlocked && !teaserIds.has(pet.id)) {
				hiddenFutureCount++;
				return false;
			}
		}

		if (_spkmodPetsSearchQuery) {
			const dispName = spkmodGetPetDisplayName(pet).toLowerCase();
			const enName = ((typeof spkmodTranslations !== "undefined" && spkmodTranslations.en?.petNames?.[pet.id]) || pet.defaultName || "").toLowerCase();
			const src = (pet.source || "").toLowerCase();
			const lvlStr = `lv${pet.level} lv.${pet.level} ${pet.level}`;
			if (!dispName.includes(_spkmodPetsSearchQuery) && !enName.includes(_spkmodPetsSearchQuery) && !src.includes(_spkmodPetsSearchQuery) && !lvlStr.includes(_spkmodPetsSearchQuery)) {
				return false;
			}
		}
		return true;
	});

	// Pin unlocked favorited pets to the top while keeping level order within favorites and non-favorites
	if (filtered.length > 1) {
		const favs = [];
		const rest = [];
		for (const p of filtered) {
			if (spkmodIsPetUnlocked(p) && spkmodIsPetFavorite(p.id)) favs.push(p);
			else rest.push(p);
		}
		filtered.length = 0;
		filtered.push(...favs, ...rest);
	}

	const frag = document.createDocumentFragment();
	if (_spkmodPetsActiveTab === "favorites" && filtered.length === 0) {
		const emptyCard = document.createElement("div");
		emptyCard.style.cssText = `
			grid-column: 1 / -1;
			display: flex;
			flex-direction: column;
			align-items: center;
			justify-content: center;
			text-align: center;
			gap: 6px;
			padding: 22px 16px;
			border-radius: 12px;
			border: 1.5px dashed rgba(250, 204, 21, 0.45);
			background: rgba(15, 23, 42, 0.78);
			color: #cbd5e1;
			font-size: 12px;
		`;
		emptyCard.innerHTML = `<div style="font-size: 22px; line-height: 1;">⭐</div><div>${spkmodGetPetUiText("favEmptyHint")}</div>`;
		frag.appendChild(emptyCard);
	}

	for (const pet of filtered) {
		const unlocked = spkmodIsPetUnlocked(pet);
		const isEquipped = eqId === pet.id;
		const isFav = unlocked && spkmodIsPetFavorite(pet.id);
		const tierIdx = spkmodGetPetTier(pet.level);
		const tierStyle = SPKMOD_TIER_COLORS[tierIdx] || SPKMOD_TIER_COLORS[1];
		const isMilestone = pet.level % 5 === 0;
		const dispName = spkmodGetPetDisplayName(pet);

		// Extra special badge only when distinct from pet.source (never duplicate source text!)
		let extraTagText = "";
		let extraTagColor = "#ffd54a";
		if (!unlocked && teaserIds.has(pet.id)) {
			extraTagText = spkmodGetPetUiText("nextUnlockBadge");
			extraTagColor = "#fb923c";
		} else if (pet.isExtraReward) {
			extraTagText = spkmodGetPetUiText("bonusRewardBadge");
			extraTagColor = "#f472b6";
		} else if (isMilestone) {
			extraTagText = "★";
		}
		const extraTagHtml = (extraTagText && extraTagText.trim().toLowerCase() !== String(pet.source || "").trim().toLowerCase())
			? `<span style="font-size: 9px; font-weight: 800; color: ${extraTagColor}; white-space: nowrap; flex-shrink: 0;">${extraTagText}</span>`
			: "";

		const card = document.createElement("div");
		card.className = "spkmod-pet-card" + (isEquipped ? " equipped" : "") + (!unlocked ? " locked" : "");
		card.style.borderColor = isEquipped ? "#4ade80" : (isFav ? "#facc15" : tierStyle.border);
		card.style.background = isEquipped
			? "linear-gradient(145deg, rgba(20, 83, 45, 0.45), rgba(15, 23, 42, 0.88))"
			: `linear-gradient(155deg, ${tierStyle.bg}, rgba(15, 23, 42, 0.88))`;

		// Compact single-header body: icon + (name / inline Lv + mode + source + optional special badge) + Favorite Star
		const bodyEl = document.createElement("div");
		bodyEl.style.cssText = "display: flex; align-items: center; gap: 8px; margin-bottom: 6px;";

		const iconBox = document.createElement("div");
		iconBox.style.cssText = "width: 36px; height: 36px; border-radius: 8px; background: rgba(2, 6, 23, 0.65); border: 1px solid rgba(255,255,255,0.12); display: flex; align-items: center; justify-content: center; font-size: 20px; flex-shrink: 0;";
		iconBox.textContent = pet.icon;

		const infoCol = document.createElement("div");
		infoCol.style.cssText = "display: flex; flex-direction: column; gap: 3px; flex: 1; min-width: 0;";
		const modeLabel = pet.moveMode === "fly" ? spkmodGetPetUiText("modeFly") : spkmodGetPetUiText("modeBounce");
		const srcHtml = pet.source ? `<span style="opacity:0.7; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">• ${pet.source}</span>` : "";
		infoCol.innerHTML = `
			<div style="font-size: 12px; font-weight: 800; color: #f8fafc; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;" title="${dispName}">
				${dispName}
			</div>
			<div style="display: flex; align-items: center; gap: 4px; font-size: 9.5px; color: #cbd5e1; min-width: 0;">
				<span style="background: ${tierStyle.badge}; color: #fff; font-size: 9.5px; font-weight: 800; padding: 1px 6px; border-radius: 999px; flex-shrink: 0;">Lv.${pet.level}</span>
				<span style="white-space: nowrap; flex-shrink: 0;">${modeLabel}</span>
				${srcHtml}
				${extraTagHtml}
			</div>
		`;

		bodyEl.appendChild(iconBox);
		bodyEl.appendChild(infoCol);

		if (unlocked) {
			const favBtn = document.createElement("button");
			favBtn.type = "button";
			favBtn.className = "spkmod-pet-fav-btn" + (isFav ? " is-fav" : "");
			favBtn.innerText = isFav ? "★" : "☆";
			favBtn.title = spkmodGetPetUiText(isFav ? "favRemoveTooltip" : "favAddTooltip");
			favBtn.onclick = (e) => {
				e.stopPropagation();
				spkmodTogglePetFavorite(pet.id);
				spkmodUpdatePetsFavTabLabel();
				spkmodRenderPetsGrid();
			};
			bodyEl.appendChild(favBtn);
		}

		// Bottom Row: Sound Preview Button + Equip / Locked Button
		const footerEl = document.createElement("div");
		footerEl.style.cssText = "display: flex; align-items: center; gap: 5px;";

		const sfxBtn = document.createElement("button");
		sfxBtn.type = "button";
		sfxBtn.innerText = "🔊";
		sfxBtn.title = spkmodGetPetUiText("previewSoundTooltip");
		sfxBtn.style.cssText = "background: rgba(15, 23, 42, 0.75); border: 1px solid rgba(148, 163, 184, 0.35); color: #e2e8f0; border-radius: 6px; width: 28px; height: 24px; cursor: pointer; font-size: 11px; flex-shrink: 0; padding: 0;";
		sfxBtn.onclick = (e) => {
			e.stopPropagation();
			spkmodPlayPetSfx(pet, true);
		};

		const equipBtn = document.createElement("button");
		equipBtn.type = "button";
		equipBtn.style.cssText = `
			flex: 1; height: 24px; border-radius: 6px; font-size: 11px; font-weight: 800; cursor: ${unlocked ? "pointer" : "not-allowed"};
			border: 1px solid ${isEquipped ? "#4ade80" : (unlocked ? tierStyle.border : "#475569")};
			background: ${isEquipped ? "rgba(22, 163, 74, 0.55)" : (unlocked ? "rgba(30, 41, 59, 0.9)" : "rgba(15, 23, 42, 0.6)")};
			color: ${isEquipped ? "#bbf7d0" : (unlocked ? "#f8fafc" : "#94a3b8")};
		`;
		equipBtn.innerText = isEquipped
			? spkmodGetPetUiText("btnEquipped")
			: (unlocked ? spkmodGetPetUiText("btnEquip") : spkmodGetPetUiText("btnLocked", pet.level));

		equipBtn.onclick = () => {
			if (isEquipped) {
				spkmodEquipLocalPet(null, true);
			} else {
				spkmodEquipLocalPet(pet.id, true);
			}
		};

		footerEl.appendChild(sfxBtn);
		footerEl.appendChild(equipBtn);

		card.appendChild(bodyEl);
		card.appendChild(footerEl);
		frag.appendChild(card);
	}

	// Render the "Keep leveling up to unlock more!" Hype Teaser Banner when future pets are hidden
	if (hiddenFutureCount > 0 && _spkmodPetsActiveTab !== "unlocked" && _spkmodPetsActiveTab !== "favorites") {
		const nextUnlockLvl = teaserLockedPets.length > 0 ? teaserLockedPets[0].level : Math.min(100, spkmodGetPlayerLevel() + 1);
		const totalMysteryRemaining = Math.max(hiddenFutureCount, allLockedPets.length - teaserLockedPets.length);
		const hypeCard = document.createElement("div");
		hypeCard.style.cssText = `
			grid-column: 1 / -1;
			display: flex;
			flex-direction: column;
			align-items: center;
			justify-content: center;
			text-align: center;
			gap: 6px;
			padding: 18px 16px;
			margin-top: 4px;
			border-radius: 12px;
			border: 1.5px dashed rgba(255, 213, 74, 0.55);
			background: linear-gradient(135deg, rgba(255, 213, 74, 0.10), rgba(168, 85, 247, 0.12), rgba(15, 23, 42, 0.92));
			box-shadow: inset 0 0 24px rgba(255, 213, 74, 0.08);
		`;
		hypeCard.innerHTML = `
			<div style="font-size: 22px; line-height: 1;">✨🔒🐾✨</div>
			<div style="font-size: 14px; font-weight: 800; color: #ffd54a; letter-spacing: 0.2px;">
				${spkmodGetPetUiText("hypeTitle")}
			</div>
			<div style="font-size: 11.5px; color: #cbd5e1; max-width: 580px;">
				${spkmodGetPetUiText("hypeDesc", totalMysteryRemaining, nextUnlockLvl)}
			</div>
		`;
		frag.appendChild(hypeCard);
	}
	grid.appendChild(frag);
}

function spkmodRefreshPetsModalUI() {
	const modal = document.getElementById("spkmod-pets-modal");
	if (!modal || modal.classList.contains("hidden")) return;
	const titleEl = document.getElementById("spkmod-pets-title");
	if (titleEl) titleEl.innerText = spkmodGetPetUiText("petsModalTitle");
	const controlsBar = document.getElementById("spkmod-pets-controls-bar");
	if (controlsBar) spkmodBuildPetsModalControls(controlsBar);
	spkmodRenderPetsStatusBar();
	spkmodRenderPetsGrid();
}

window.spkmodOpenPetsModal = function() {
	if (!spkmodIsPetsSystemEnabled()) {
		const existingModal = document.getElementById("spkmod-pets-modal");
		if (existingModal) existingModal.classList.add("hidden");
		if (typeof chatLog === "function") chatLog(spkmodGetPetsDisabledToastText());
		return;
	}
	const modal = spkmodEnsurePetsModal();
	modal.classList.remove("hidden");
	spkmodRefreshPetsModalUI();
	if (typeof positionModalNicely === "function") {
		positionModalNicely(modal);
	}
};

window.spkmodTogglePetsModal = function() {
	if (!spkmodIsPetsSystemEnabled()) {
		const existingModal = document.getElementById("spkmod-pets-modal");
		if (existingModal) existingModal.classList.add("hidden");
		if (typeof chatLog === "function") chatLog(spkmodGetPetsDisabledToastText());
		return;
	}
	const modal = spkmodEnsurePetsModal();
	if (modal.classList.contains("hidden")) {
		window.spkmodOpenPetsModal();
	} else {
		modal.classList.add("hidden");
	}
};

// Hotkey Alt+P to toggle Pet Manager
window.addEventListener("keydown", e => {
	if (!spkmodIsPetsSystemEnabled()) return;
	if (e.altKey && (e.key === "p" || e.key === "P" || e.code === "KeyP")) {
		const active = document.activeElement;
		if (active) {
			const tag = active.tagName ? active.tagName.toLowerCase() : "";
			if (tag === "input" || tag === "textarea" || active.isContentEditable) return;
		}
		e.preventDefault();
		window.spkmodTogglePetsModal();
	}
});

if (typeof spkmodI18nRenderers !== "undefined" && Array.isArray(spkmodI18nRenderers)) {
	spkmodI18nRenderers.push(() => {
		spkmodSyncPetsSystemUIState();
		spkmodRefreshPetsModalUI();
	});
}

// ============================================================================
// 11. DEVELOPER & USER CONSOLE COMMANDS API (window.spkmodPets)
// ============================================================================
window.spkmodPets = {
	catalog: SPKMOD_PET_CATALOG,
	isEnabled: () => spkmodIsPetsSystemEnabled(),
	setEnabled: (enable, silentToast = false) => window.spkmodSetPetsSystemEnabled(!!enable, silentToast),
	open: () => window.spkmodOpenPetsModal(),
	toggle: () => window.spkmodTogglePetsModal(),
	equip: (idOrLevel) => spkmodEquipLocalPet(idOrLevel, true),
	unequip: () => spkmodEquipLocalPet(null, true),
	unlockAll: (enable, silentToast = false) => {
		if (!spkmodIsPetsSystemEnabled()) {
			if (!silentToast && typeof chatLog === "function") chatLog(spkmodGetPetsDisabledToastText());
			return false;
		}
		const next = enable !== undefined ? !!enable : !window.spkmodPetSettings.unlockAllTest;
		window.spkmodPetSettings.unlockAllTest = next;
		if (window.localStorage) localStorage.setItem(SPKMOD_PET_STORAGE_KEYS.unlockAll, next ? "true" : "false");
		if (!next) {
			const eqPet = window.spkmodPetSettings.equippedId ? SPKMOD_PETS_BY_ID.get(window.spkmodPetSettings.equippedId) : null;
			if (eqPet && !spkmodIsPetLegitimatelyUnlocked(eqPet)) {
				spkmodEquipLocalPet(null, false, true);
			}
		}
		spkmodRefreshPetsModalUI();
		if (!silentToast && typeof chatLog === "function") {
			chatLog(spkmodGetPetUiText(next ? "testUnlockEnabledToast" : "testUnlockDisabledToast"));
		}
		return next;
	},
	talk: (customText) => {
		if (!spkmodIsPetsSystemEnabled()) {
			if (typeof chatLog === "function") chatLog(spkmodGetPetsDisabledToastText());
			return;
		}
		if (!spkmodLocalPetInstance) {
			if (typeof chatLog === "function") chatLog(spkmodGetPetUiText("equipFirstToast"));
			return;
		}
		spkmodShowPetSpeechBubble(spkmodLocalPetInstance, customText);
		spkmodPlayPetSfx(spkmodLocalPetInstance.pet, true);
	},
	dance: (seconds = 8) => {
		if (!spkmodIsPetsSystemEnabled()) {
			if (typeof chatLog === "function") chatLog(spkmodGetPetsDisabledToastText());
			return;
		}
		if (!spkmodLocalPetInstance) {
			if (typeof chatLog === "function") chatLog(spkmodGetPetUiText("equipFirstToast"));
			return;
		}
		spkmodPickRandomPetDance(spkmodLocalPetInstance);
		spkmodLocalPetInstance.forceDanceUntil = performance.now() + (Number(seconds) || 8) * 1000;
		spkmodShowPetSpeechBubble(spkmodLocalPetInstance);
		spkmodPlayPetSfx(spkmodLocalPetInstance.pet, true);
	},
	jump: () => {
		if (!spkmodIsPetsSystemEnabled()) {
			if (typeof chatLog === "function") chatLog(spkmodGetPetsDisabledToastText());
			return;
		}
		if (!spkmodLocalPetInstance) {
			if (typeof chatLog === "function") chatLog(spkmodGetPetUiText("equipFirstToast"));
			return;
		}
		spkmodLocalPetInstance.forceFallDownUntil = 0;
		spkmodLocalPetInstance.pendingJumpAtMs = performance.now();
	},
	fallDown: (seconds = 6) => {
		if (!spkmodIsPetsSystemEnabled()) {
			if (typeof chatLog === "function") chatLog(spkmodGetPetsDisabledToastText());
			return;
		}
		if (!spkmodLocalPetInstance) {
			if (typeof chatLog === "function") chatLog(spkmodGetPetUiText("equipFirstToast"));
			return;
		}
		spkmodLocalPetInstance.forceDanceUntil = 0;
		spkmodLocalPetInstance.forceFallDownUntil = performance.now() + (Number(seconds) || 6) * 1000;
	},
	simulateIncomingChat: (playerName, petIdOrLevel) => {
		if (!spkmodIsPetsSystemEnabled()) {
			if (typeof chatLog === "function") chatLog(spkmodGetPetsDisabledToastText());
			return;
		}
		const pet = typeof petIdOrLevel === "number" || /^\d+$/.test(String(petIdOrLevel))
			? SPKMOD_PETS_BY_LEVEL.get(Number(petIdOrLevel))
			: SPKMOD_PETS_BY_ID.get(String(petIdOrLevel || "nuruling_1").toLowerCase());
		const code = pet ? `:pet_${pet.id}:` : `:pet_none:`;
		window.spkmodHandleIncomingPetTrigger(null, playerName, code);
	},
	giveRandomPetsToEveryone: () => {
		if (!spkmodIsPetsSystemEnabled()) {
			if (typeof chatLog === "function") chatLog(spkmodGetPetsDisabledToastText());
			return 0;
		}
		if (typeof gameState === "undefined" || !gameState?.remotePlayers?.remotePlayers) return 0;
		let count = 0;
		for (const [id, rp] of gameState.remotePlayers.remotePlayers) {
			const randomPet = spkmodPickRandom(SPKMOD_PET_CATALOG);
			spkmodSpawnOrUpdateRemotePet(id, rp?.info?.name, randomPet.id);
			count++;
		}
		if (typeof chatLog === "function") chatLog(spkmodGetPetUiText("randomPetsSpawnedToast", count));
		return count;
	},
	showcaseAroundMe: async (startLevel = 1, count = 10) => {
		if (!spkmodIsPetsSystemEnabled()) {
			if (typeof chatLog === "function") chatLog(spkmodGetPetsDisabledToastText());
			return;
		}
		window.spkmodPets.clearShowcase();
		if (typeof gameState === "undefined" || !gameState?.playerContainer?.position) return;
		const center = gameState.playerContainer.position.clone();
		const radius = Math.max(2.5, count * 0.32);
		let startIdx = SPKMOD_PET_CATALOG.findIndex(p => p.level >= startLevel);
		if (startIdx < 0) startIdx = 0;
		for (let i = 0; i < count; i++) {
			const pet = SPKMOD_PET_CATALOG[(startIdx + i) % SPKMOD_PET_CATALOG.length];
			if (!pet) continue;
			const angle = (Math.PI * 2 * i) / count;
			const px = center.x + Math.cos(angle) * radius;
			const pz = center.z + Math.sin(angle) * radius;
			const inst = await spkmodCreatePetInstance(`showcase_${pet.id}`, pet, true, () => ({ position: { x: px, y: center.y, z: pz }, rotation: { y: 0 } }), () => null);
			if (inst) {
				inst.root.position.set(px, center.y, pz);
				spkmodShowcaseInstances.push(inst);
				spkmodShowPetSpeechBubble(inst, `Lv.${pet.level} ${spkmodGetPetDisplayName(pet)}`);
			}
		}
		if (typeof chatLog === "function") chatLog(spkmodGetPetUiText("showcaseSpawnedToast", spkmodShowcaseInstances.length));
	},
	clearShowcase: () => {
		while (spkmodShowcaseInstances.length > 0) {
			const inst = spkmodShowcaseInstances.pop();
			spkmodDisposePetInstance(inst);
		}
	},
	getBroadcastQueueState: () => ({
		enabled: spkmodIsPetsSystemEnabled(),
		shareInChat: spkmodIsPetChatSharingEnabled(),
		inIsolatedMinigame: spkmodIsInIsolatedMinigame(),
		remotePlayerCount: spkmodGetRemotePlayerCount(),
		needsZoneSync: _spkmodNeedsZoneSync,
		queued: _spkmodQueuedPetBroadcast ? { ..._spkmodQueuedPetBroadcast } : null,
		isUserTyping: spkmodIsUserTypingInChat(),
		waitMs: _spkmodQueuedPetBroadcast ? spkmodComputePetBroadcastWaitMs(Date.now(), _spkmodQueuedPetBroadcast) : 0,
		lastBroadcastAtMs: _spkmodLastBroadcastAtMs,
		lastBroadcastPetId: _spkmodLastBroadcastPetId,
		lastUserChatSentMs: _spkmodLastUserChatSentMs,
		recentUserChatCount: _spkmodRecentUserChatSentTimes.length,
		rejectBackoffRemainingMs: Math.max(0, _spkmodChatRejectBackoffUntilMs - Date.now()),
		chatMinLevelGate: _spkmodChatMinLevelGate
	}),
	reloadSpeech: () => fetchRemotePetSpeech(),
	generateSpeech: (pet) => spkmodGeneratePetSpeech(pet || spkmodLocalPetInstance?.pet),
	toggleFavorite: (petId) => {
		const next = spkmodTogglePetFavorite(petId);
		spkmodUpdatePetsFavTabLabel();
		spkmodRenderPetsGrid();
		return next;
	},
	getFavorites: () => [...(window.spkmodPetSettings.favorites || [])],
	list: () => {
		console.table(SPKMOD_PET_CATALOG.map(p => ({
			Level: p.level,
			ID: p.id,
			Icon: p.icon,
			Name: spkmodGetPetDisplayName(p),
			Source: p.source,
			Mode: p.moveMode,
			Trigger: `:pet_${p.id}:`
		})));
	}
};
window.pkmodPets = window.spkmodPets;
