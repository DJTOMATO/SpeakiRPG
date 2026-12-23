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
