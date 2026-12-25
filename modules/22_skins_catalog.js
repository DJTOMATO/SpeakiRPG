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
// IN-GAME 3D SKIN, COSTUME & BODY WIDTH SYSTEM (LEVELS 1-100 PROGRESSION)
// ============================================================================

const SPKMOD_SKIN_STORAGE_KEYS = {
	enabled: "spkmod-skin-enabled",
	equipped: "spkmod-skin-equipped",
	width: "spkmod-skin-width",
	showRemote: "spkmod-skin-show-remote",
	shareInChat: "spkmod-skin-share-chat",
	favorites: "spkmod-skin-favorites",
	unlockAll: "spkmod-skin-unlock-all-test"
};

function spkmodLoadSkinFavorites() {
	const set = new Set();
	try {
		if (typeof window !== "undefined" && window.localStorage) {
			const raw = localStorage.getItem(SPKMOD_SKIN_STORAGE_KEYS.favorites);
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

function spkmodSaveSkinFavorites(favSet) {
	try {
		if (typeof window !== "undefined" && window.localStorage) {
			localStorage.setItem(SPKMOD_SKIN_STORAGE_KEYS.favorites, JSON.stringify([...favSet]));
		}
	} catch (_) {}
}

window.spkmodSkinSettings = {
	enabled: (typeof window !== "undefined" && window.localStorage)
		? localStorage.getItem(SPKMOD_SKIN_STORAGE_KEYS.enabled) !== "false"
		: (window.spkmodSkinsSystemEnabled !== false),
	equippedId: (typeof window !== "undefined" && window.localStorage && localStorage.getItem(SPKMOD_SKIN_STORAGE_KEYS.equipped)) || null,
	widthId: (typeof window !== "undefined" && window.localStorage && localStorage.getItem(SPKMOD_SKIN_STORAGE_KEYS.width)) || "normal",
	showRemoteSkins: (typeof window !== "undefined" && window.localStorage) ? localStorage.getItem(SPKMOD_SKIN_STORAGE_KEYS.showRemote) !== "false" : true,
	shareInChat: (typeof window !== "undefined" && window.localStorage) ? localStorage.getItem(SPKMOD_SKIN_STORAGE_KEYS.shareInChat) !== "false" : true,
	favorites: spkmodLoadSkinFavorites(),
	unlockAllTest: (typeof window !== "undefined" && window.localStorage) ? localStorage.getItem(SPKMOD_SKIN_STORAGE_KEYS.unlockAll) === "true" : false
};

function spkmodIsSkinFavorite(skinId) {
	const favs = window.spkmodSkinSettings?.favorites;
	return !!(favs && typeof favs.has === "function" && favs.has(skinId));
}

function spkmodToggleSkinFavorite(skinId) {
	if (!skinId || !SPKMOD_SKINS_BY_ID.has(skinId)) return false;
	if (!(window.spkmodSkinSettings.favorites instanceof Set)) {
		window.spkmodSkinSettings.favorites = spkmodLoadSkinFavorites();
	}
	const favs = window.spkmodSkinSettings.favorites;
	const nowFav = !favs.has(skinId);
	if (nowFav) favs.add(skinId);
	else favs.delete(skinId);
	spkmodSaveSkinFavorites(favs);
	return nowFav;
}
window.spkmodSkinsSystemEnabled = window.spkmodSkinSettings.enabled !== false;

function spkmodIsSkinsSystemEnabled() {
	return window.spkmodSkinSettings.enabled !== false && window.spkmodSkinsSystemEnabled !== false;
}

function spkmodIsSkinChatSharingEnabled() {
	return spkmodIsSkinsSystemEnabled() && window.spkmodSkinSettings.shareInChat !== false;
}

function spkmodGetSkinsDisabledToastText() {
	if (typeof t === "function") {
		const msg = t("skinsSystemDisabledToast");
		if (msg && msg !== "skinsSystemDisabledToast") return msg;
	}
	return "👕 Skins System is disabled. Enable it in Settings (under Pets).";
}

function spkmodGetSkinsEnabledToastText() {
	if (typeof t === "function") {
		const msg = t("skinsSystemEnabledToast");
		if (msg && msg !== "skinsSystemEnabledToast") return msg;
	}
	return "👕 Skins System enabled.";
}

// ============================================================================
// 1. MULTI-LANGUAGE UI STRINGS (translations.json)
//    - Skin UI labels, skin names & width names live in translations.json
//    - Compact English-only fallbacks are used only until remote JSON loads
// ============================================================================
const SPKMOD_SKIN_UI_FALLBACK_EN = {
	skinsBtnTooltip: "Skin & Costume Wardrobe (Alt+S)",
	skinsModalTitle: "👕 SpeakiMod+ Skin & Body Wardrobe",
	myLevelLabel: "Your Level",
	unlockedLabel: "Unlocked",
	equippedLabel: "Active Skin",
	bodyWidthLabel: "Body Width",
	bodyWidthHint: "Combines with ANY skin (Burger Shop wide-body engine)",
	noneEquipped: "Default Speaki",
	btnEquip: "Equip",
	btnEquipped: "Equipped ✓",
	btnUnequip: "Unequip",
	btnLocked: "Locked (Lv.{0})",
	btnResync: "📡 Sync Map",
	searchPlaceholder: "Search skins by name, category, or level...",
	toggleRemoteSkins: "👁️ Show Others' Skins",
	toggleShareInChat: "📡 Share My Skin with Other Players",
	shareInChatDisabledToast: "📡 Skin sharing is OFF. Enable 'Share My Skin with Other Players' in Wardrobe to sync with others.",
	tabAll: "All",
	tabUnlocked: "Unlocked",
	tabColors: "🎨 Colors",
	tabOutfits: "👒 3D Outfits",
	tabSpeakov: "🎖️ Speakov",
	tabFx: "✨ Special FX",
	catColor: "Outfit Color",
	catOutfit: "3D Costume",
	catFx: "Special FX",
	reqLevel: "Req. Lv.{0}",
	milestoneBadge: "★ LV.100",
	equippedToast: "👕 Equipped Skin: {0} (Lv.{1})!",
	unequippedToast: "👕 Skin unequipped (Default Speaki restored).",
	widthSetToast: "🍔 Body Width set to: {0} ({1}x)!",
	widthLockedToast: "🔒 Requires Level {0} to use {1} body width!",
	lockedToast: "🔒 Requires Level {0} to equip {1}!",
	broadcastToast: "📡 Broadcasted active skin & body to nearby mod players!",
	unknownSkinToast: "❌ Unknown skin: {0}",
	unknownWidthToast: "❌ Unknown body width: {0}",
	testUnlockEnabledToast: "🔓 [Skin Test] All skins & body widths UNLOCKED for testing!",
	testUnlockDisabledToast: "🔒 [Skin Test] Normal level requirements restored.",
	nativeSkinAutoUnequippedToast: "👕 Auto-unequipped your in-game costume and restored Default Speaki!",
	nativeSkinBlockedToast: "🔒 Cannot wear SpeakiMod skins while an in-game costume (Pure Pumpkin / Witch / Ner) is equipped. Unequip it in your Inventory first.",
	nativeSkinClearedModToast: "👕 Unequipped SpeakiMod skin & body width because an in-game costume is active.",
	nativeSkinBannerText: "⚠️ In-game costume equipped (Pure Pumpkin / Witch / Ner) — selecting a SpeakiMod skin or width will automatically switch back to Default Speaki.",
	btnUnequipNativeSkin: "🔄 Switch to Default Speaki",
	hypeTitle: "Keep leveling up to unlock more!",
	hypeDesc: "{0} more mystery skins & 3D costumes await you up to Lv.100! Reach Lv.{1} to unlock your next style!",
	nextWidthHint: "✨ Next Body Width at Lv.{0} ({1} locked)",
	tabFavorites: "⭐ Favorites",
	favAddTooltip: "Add to Favorites",
	favRemoveTooltip: "Remove from Favorites",
	favEmptyHint: "No favorite skins yet! Click ☆ on any skin card to pin it to the top and show it here."
};

function spkmodGetSkinActiveLang() {
	if (typeof spkmodGetActiveLang === "function") return spkmodGetActiveLang();
	const raw = (typeof spkmodLang !== "undefined" && spkmodLang) ? spkmodLang : "en";
	if (typeof spkmodTranslations !== "undefined" && spkmodTranslations[raw]) return raw;
	if (raw === "zh") return "zh-CN";
	if (raw === "es") return "es-419";
	return raw || "en";
}

function spkmodGetSkinUiText(key, ...args) {
	const lang = spkmodGetSkinActiveLang();
	const tr = typeof spkmodTranslations !== "undefined" ? spkmodTranslations : null;
	let str = (tr && tr[lang] && tr[lang].skinUi && tr[lang].skinUi[key])
		|| (tr && tr.en && tr.en.skinUi && tr.en.skinUi[key])
		|| SPKMOD_SKIN_UI_FALLBACK_EN[key]
		|| key;
	args.forEach((a, i) => {
		str = str.split(`{${i}}`).join(a);
	});
	return str;
}
window.spkmodGetSkinUiText = spkmodGetSkinUiText;

// ============================================================================
// 2. BODY WIDTH MODIFIER TIERS (TOGGLEABLE + COMBINES WITH ANY SKIN)
// ============================================================================
const SPKMOD_BODY_WIDTH_TIERS = [
	{ id: "normal", level: 1,   scale: 1.0,  icon: "📏", defaultName: "Normal" },
	{ id: "w1",     level: 10,  scale: 1.10, icon: "🍡", defaultName: "Snug" },
	{ id: "w2",     level: 20,  scale: 1.20, icon: "🍙", defaultName: "Plump" },
	{ id: "w3",     level: 30,  scale: 1.30, icon: "🥐", defaultName: "Fluffy" },
	{ id: "w4",     level: 40,  scale: 1.45, icon: "🥟", defaultName: "Chubby" },
	{ id: "w5",     level: 50,  scale: 1.65, icon: "🍕", defaultName: "Thick" },
	{ id: "w6",     level: 60,  scale: 1.90, icon: "🍔", defaultName: "Burger Wide" },
	{ id: "w7",     level: 70,  scale: 2.15, icon: "🎂", defaultName: "Jumbo" },
	{ id: "w8",     level: 80,  scale: 2.40, icon: "🐳", defaultName: "Mega Wide" },
	{ id: "w9",     level: 90,  scale: 2.60, icon: "🛸", defaultName: "Ultra Wide" },
	{ id: "w10",    level: 100, scale: 2.80, icon: "👑", defaultName: "Absolute Unit" }
];
const SPKMOD_BODY_WIDTHS_BY_ID = new Map(SPKMOD_BODY_WIDTH_TIERS.map(w => [w.id, w]));

// ============================================================================
// 3. MASTER SKIN & COSTUME CATALOG
//    - 10 Clean Outfit Colors: Lv. 10, 20, 30, ..., 100
//    - 10 3D Costume Outfits:  Lv. 10, 20, 30, ..., 100
//    - 5 Special Visual FX:    Lv. 60, 70, 80, 90, 100
// ============================================================================
const SPKMOD_SKIN_CATALOG = [
	// --- CLEAN OUTFIT COLORS (EVERY 10 LEVELS: LV 10 -> 100) ---
	{
		id: "color_crimson", level: 10, category: "color", icon: "🔴", accent: "#ef4444",
		defaultName: "Crimson Outfit",
		recolor: { hue: 0, satMul: 3.0, satAdd: 0.20, satMax: 0.85, lightMul: 1.15, lightAdd: 0.07, lightMax: 0.80 }
	},
	{
		id: "color_cobalt", level: 20, category: "color", icon: "🔵", accent: "#3b82f6",
		defaultName: "Cobalt Outfit",
		recolor: { hue: 215, satMul: 3.0, satAdd: 0.20, satMax: 0.85, lightMul: 1.15, lightAdd: 0.07, lightMax: 0.80 }
	},
	{
		id: "color_emerald", level: 30, category: "color", icon: "🟢", accent: "#10b981",
		defaultName: "Emerald Forest Outfit",
		recolor: { hue: 142, satMul: 2.6, satAdd: 0.18, satMax: 0.82, lightMul: 1.10, lightAdd: 0.06, lightMax: 0.78 }
	},
	{
		id: "color_sakura", level: 40, category: "color", icon: "🌸", accent: "#f472b6",
		defaultName: "Sakura Pink Outfit",
		recolor: { hue: 332, satMul: 2.4, satAdd: 0.22, satMax: 0.86, lightMul: 1.32, lightAdd: 0.18, lightMax: 0.86 }
	},
	{
		id: "color_orange", level: 50, category: "color", icon: "🍊", accent: "#f97316",
		defaultName: "Pumpkin Orange Outfit",
		recolor: { hue: 26, satMul: 3.0, satAdd: 0.24, satMax: 0.90, lightMul: 1.18, lightAdd: 0.08, lightMax: 0.80 }
	},
	{
		id: "color_cyan", level: 60, category: "color", icon: "❄️", accent: "#06b6d4",
		defaultName: "Frost Cyan Outfit",
		recolor: { hue: 192, satMul: 2.5, satAdd: 0.20, satMax: 0.86, lightMul: 1.24, lightAdd: 0.12, lightMax: 0.84 }
	},
	{
		id: "color_gold", level: 70, category: "color", icon: "🟡", accent: "#eab308",
		defaultName: "Golden Sunbeam Outfit",
		recolor: { hue: 46, satMul: 3.0, satAdd: 0.25, satMax: 0.92, lightMul: 1.26, lightAdd: 0.12, lightMax: 0.82 }
	},
	{
		id: "color_amethyst", level: 80, category: "color", icon: "💜", accent: "#a855f7",
		defaultName: "Royal Amethyst Outfit",
		recolor: { hue: 274, satMul: 2.8, satAdd: 0.22, satMax: 0.88, lightMul: 1.12, lightAdd: 0.05, lightMax: 0.78 }
	},
	{
		id: "color_obsidian", level: 90, category: "color", icon: "🖤", accent: "#64748b",
		defaultName: "Midnight Obsidian Outfit",
		recolor: { hue: 235, satMul: 0.22, satAdd: 0.02, satMax: 0.16, lightMul: 0.36, lightAdd: -0.02, lightMax: 0.28 }
	},
	{
		id: "color_pearl", level: 100, category: "color", icon: "🤍", accent: "#f8fafc",
		defaultName: "Snow Pearl Outfit",
		recolor: { hue: 210, satMul: 0.14, satAdd: 0.0, satMax: 0.10, lightMul: 0.95, lightAdd: 0.54, lightMax: 0.96 }
	},

	// --- 3D COSTUME OUTFITS (LV 10 -> 100, 66 COSTUMES & ITEM SETS) ---
	{
		id: "costume_copter", level: 10, category: "outfit", icon: "🚁", accent: "#fb923c",
		defaultName: "Pumpkin Copter Speaki",
		useNativeReviveHat: true
	},
	{
		id: "costume_panda", level: 10, category: "outfit", icon: "🐼", accent: "#e2e8f0",
		defaultName: "Bamboo Panda Speaki",
		recolor: { hue: 210, satMul: 0.14, satAdd: 0.0, satMax: 0.10, lightMul: 0.92, lightAdd: 0.50, lightMax: 0.94 },
		costumeBuilder: "panda",
		hideMagicStaff: true
	},
	{
		id: "costume_graduate", level: 10, category: "outfit", icon: "🎓", accent: "#6366f1",
		defaultName: "Scholar Graduate Speaki",
		recolor: { hue: 232, satMul: 0.85, satAdd: 0.08, satMax: 0.36, lightMul: 0.42, lightAdd: -0.02, lightMax: 0.32 },
		costumeBuilder: "graduate",
		hideMagicStaff: true
	},
	{
		id: "costume_burger", level: 15, category: "outfit", icon: "🍔", accent: "#f59e0b",
		defaultName: "Burger Mascot Speaki",
		recolor: { hue: 10, satMul: 3.0, satAdd: 0.22, satMax: 0.88, lightMul: 1.15, lightAdd: 0.06, lightMax: 0.78 },
		costumeBuilder: "burger"
	},
	{
		id: "costume_angler", level: 15, category: "outfit", icon: "🎣", accent: "#06b6d4",
		defaultName: "Angler Fisher Speaki",
		recolor: { hue: 196, satMul: 2.6, satAdd: 0.20, satMax: 0.84, lightMul: 1.16, lightAdd: 0.08, lightMax: 0.78 },
		costumeBuilder: "angler",
		hideMagicStaff: true
	},
	{
		id: "costume_bee", level: 15, category: "outfit", icon: "🐝", accent: "#facc15",
		defaultName: "Honey Bee Speaki",
		recolor: { hue: 46, satMul: 3.1, satAdd: 0.25, satMax: 0.92, lightMul: 1.24, lightAdd: 0.12, lightMax: 0.82 },
		costumeBuilder: "bee",
		hideMagicStaff: true
	},
	{
		id: "costume_painter", level: 15, category: "outfit", icon: "🎨", accent: "#f43f5e",
		defaultName: "Painter Artist Speaki",
		recolor: { hue: 344, satMul: 2.5, satAdd: 0.20, satMax: 0.82, lightMul: 1.18, lightAdd: 0.10, lightMax: 0.80 },
		costumeBuilder: "painter",
		hideMagicStaff: true
	},
	{
		id: "costume_miner", level: 20, category: "outfit", icon: "⛑️", accent: "#facc15",
		defaultName: "Miner Speaki",
		recolor: { hue: 42, satMul: 2.4, satAdd: 0.18, satMax: 0.82, lightMul: 1.12, lightAdd: 0.06, lightMax: 0.78 },
		costumeBuilder: "miner"
	},
	{
		id: "costume_teddy", level: 20, category: "outfit", icon: "🐻", accent: "#b45309",
		defaultName: "Cozy Teddy Bear Speaki",
		recolor: { hue: 28, satMul: 2.4, satAdd: 0.18, satMax: 0.78, lightMul: 1.02, lightAdd: 0.04, lightMax: 0.68 },
		costumeBuilder: "teddy",
		hideMagicStaff: true
	},
	{
		id: "costume_nurse", level: 20, category: "outfit", icon: "🩺", accent: "#fb7185",
		defaultName: "Nurse Medic Speaki",
		recolor: { hue: 342, satMul: 0.90, satAdd: 0.08, satMax: 0.36, lightMul: 1.15, lightAdd: 0.42, lightMax: 0.94 },
		costumeBuilder: "nurse",
		hideMagicStaff: true
	},
	{
		id: "costume_beach", level: 20, category: "outfit", icon: "🏖️", accent: "#38bdf8",
		defaultName: "Summer Beach Speaki",
		recolor: { hue: 192, satMul: 2.8, satAdd: 0.24, satMax: 0.88, lightMul: 1.32, lightAdd: 0.16, lightMax: 0.86 },
		costumeBuilder: "beach",
		hideMagicStaff: true
	},
	{
		id: "costume_bunny", level: 25, category: "outfit", icon: "🐰", accent: "#e879f9",
		defaultName: "Fluffy Bunny Speaki",
		recolor: { hue: 300, satMul: 1.6, satAdd: 0.16, satMax: 0.68, lightMul: 1.32, lightAdd: 0.22, lightMax: 0.88 },
		costumeBuilder: "bunny"
	},
	{
		id: "costume_idol", level: 25, category: "outfit", icon: "🎤", accent: "#ec4899",
		defaultName: "Pop Idol Speaki",
		recolor: { hue: 325, satMul: 2.9, satAdd: 0.24, satMax: 0.90, lightMul: 1.24, lightAdd: 0.14, lightMax: 0.84 },
		costumeBuilder: "idol",
		hideMagicStaff: true
	},
	{
		id: "costume_shiba", level: 25, category: "outfit", icon: "🐶", accent: "#f59e0b",
		defaultName: "Shiba Inu Speaki",
		recolor: { hue: 34, satMul: 2.9, satAdd: 0.22, satMax: 0.86, lightMul: 1.24, lightAdd: 0.12, lightMax: 0.82 },
		costumeBuilder: "shiba",
		hideMagicStaff: true
	},
	{
		id: "costume_miko", level: 25, category: "outfit", icon: "🌸", accent: "#f472b6",
		defaultName: "Sakura Miko Speaki",
		recolor: { hue: 346, satMul: 2.8, satAdd: 0.22, satMax: 0.88, lightMul: 1.24, lightAdd: 0.14, lightMax: 0.84 },
		costumeBuilder: "miko",
		hideMagicStaff: true
	},
	{
		id: "costume_chef", level: 30, category: "outfit", icon: "👨‍🍳", accent: "#f8fafc",
		defaultName: "Head Chef Speaki",
		recolor: { hue: 210, satMul: 0.14, satAdd: 0.0, satMax: 0.10, lightMul: 0.95, lightAdd: 0.54, lightMax: 0.96 },
		costumeBuilder: "chef"
	},
	{
		id: "costume_soldier", level: 30, category: "outfit", icon: "🎖️", accent: "#65a30d",
		defaultName: "Combat Soldier Speaki",
		recolor: { hue: 96, satMul: 1.8, satAdd: 0.14, satMax: 0.58, lightMul: 0.78, lightAdd: 0.02, lightMax: 0.52 },
		costumeBuilder: "soldier",
		hideMagicStaff: true
	},
	{
		id: "costume_police", level: 30, category: "outfit", icon: "👮", accent: "#2563eb",
		defaultName: "Patrol Officer Speaki",
		recolor: { hue: 220, satMul: 2.6, satAdd: 0.20, satMax: 0.82, lightMul: 0.72, lightAdd: 0.0, lightMax: 0.50 },
		costumeBuilder: "police",
		hideMagicStaff: true
	},
	{
		id: "costume_dj", level: 30, category: "outfit", icon: "🎧", accent: "#06b6d4",
		defaultName: "Neon DJ Speaki",
		recolor: { hue: 268, satMul: 2.6, satAdd: 0.20, satMax: 0.84, lightMul: 0.62, lightAdd: 0.0, lightMax: 0.44 },
		costumeBuilder: "dj",
		hideMagicStaff: true
	},
	{
		id: "costume_pirate", level: 35, category: "outfit", icon: "🏴‍☠️", accent: "#ef4444",
		defaultName: "Pirate Captain Speaki",
		recolor: { hue: 355, satMul: 2.6, satAdd: 0.20, satMax: 0.84, lightMul: 0.84, lightAdd: 0.02, lightMax: 0.56 },
		costumeBuilder: "pirate"
	},
	{
		id: "costume_vampire", level: 35, category: "outfit", icon: "🧛", accent: "#be123c",
		defaultName: "Vampire Count Speaki",
		recolor: { hue: 350, satMul: 2.4, satAdd: 0.18, satMax: 0.78, lightMul: 0.44, lightAdd: -0.02, lightMax: 0.34 },
		costumeBuilder: "vampire",
		hideMagicStaff: true
	},
	{
		id: "costume_barista", level: 35, category: "outfit", icon: "☕", accent: "#a16207",
		defaultName: "Barista Cafe Speaki",
		recolor: { hue: 24, satMul: 2.0, satAdd: 0.14, satMax: 0.64, lightMul: 0.74, lightAdd: 0.0, lightMax: 0.50 },
		costumeBuilder: "barista",
		hideMagicStaff: true
	},
	{
		id: "costume_archer", level: 35, category: "outfit", icon: "🏹", accent: "#16a34a",
		defaultName: "Forest Archer Speaki",
		recolor: { hue: 138, satMul: 2.6, satAdd: 0.20, satMax: 0.82, lightMul: 0.84, lightAdd: 0.02, lightMax: 0.58 },
		costumeBuilder: "archer",
		hideMagicStaff: true
	},
	{
		id: "costume_neko", level: 40, category: "outfit", icon: "🐱", accent: "#f472b6",
		defaultName: "Neko (Cat) Speaki",
		recolor: { hue: 332, satMul: 2.2, satAdd: 0.20, satMax: 0.82, lightMul: 1.28, lightAdd: 0.16, lightMax: 0.85 },
		costumeBuilder: "neko"
	},
	{
		id: "costume_shark", level: 40, category: "outfit", icon: "🦈", accent: "#0ea5e9",
		defaultName: "Ocean Shark Speaki",
		recolor: { hue: 204, satMul: 2.2, satAdd: 0.18, satMax: 0.76, lightMul: 1.06, lightAdd: 0.06, lightMax: 0.74 },
		costumeBuilder: "shark",
		hideMagicStaff: true
	},
	{
		id: "costume_firefighter", level: 40, category: "outfit", icon: "🚒", accent: "#dc2626",
		defaultName: "Firefighter Speaki",
		recolor: { hue: 4, satMul: 3.1, satAdd: 0.24, satMax: 0.90, lightMul: 1.02, lightAdd: 0.04, lightMax: 0.68 },
		costumeBuilder: "firefighter",
		hideMagicStaff: true
	},
	{
		id: "costume_maid", level: 40, category: "outfit", icon: "🎀", accent: "#f472b6",
		defaultName: "Japanese Maid Speaki",
		recolor: { hue: 235, satMul: 0.20, satAdd: 0.02, satMax: 0.14, lightMul: 0.34, lightAdd: -0.02, lightMax: 0.26 },
		costumeBuilder: "maid",
		hideMagicStaff: true
	},
	{
		id: "costume_kitsune", level: 45, category: "outfit", icon: "🦊", accent: "#f97316",
		defaultName: "Kitsune (Foxgirl) Speaki",
		recolor: { hue: 18, satMul: 3.1, satAdd: 0.24, satMax: 0.90, lightMul: 1.18, lightAdd: 0.08, lightMax: 0.80 },
		costumeBuilder: "kitsune",
		hideMagicStaff: true
	},
	{
		id: "costume_gentleman", level: 45, category: "outfit", icon: "🎩", accent: "#94a3b8",
		defaultName: "Gentleman Top Hat Speaki",
		recolor: { hue: 230, satMul: 0.20, satAdd: 0.02, satMax: 0.14, lightMul: 0.34, lightAdd: -0.02, lightMax: 0.26 },
		costumeBuilder: "gentleman"
	},
	{
		id: "costume_rockstar", level: 45, category: "outfit", icon: "🎸", accent: "#c026d3",
		defaultName: "Rockstar Guitar Speaki",
		recolor: { hue: 280, satMul: 2.2, satAdd: 0.16, satMax: 0.72, lightMul: 0.46, lightAdd: -0.02, lightMax: 0.36 },
		costumeBuilder: "rockstar",
		hideMagicStaff: true
	},
	{
		id: "costume_alchemist", level: 45, category: "outfit", icon: "🧪", accent: "#22c55e",
		defaultName: "Mad Alchemist Speaki",
		recolor: { hue: 158, satMul: 2.4, satAdd: 0.18, satMax: 0.78, lightMul: 0.84, lightAdd: 0.02, lightMax: 0.58 },
		costumeBuilder: "alchemist",
		hideMagicStaff: true
	},
	{
		id: "costume_jester", level: 45, category: "outfit", icon: "🤡", accent: "#a855f7",
		defaultName: "Circus Jester Speaki",
		recolor: { hue: 292, satMul: 3.0, satAdd: 0.24, satMax: 0.90, lightMul: 1.14, lightAdd: 0.08, lightMax: 0.78 },
		costumeBuilder: "jester",
		hideMagicStaff: true
	},
	{
		id: "costume_santa", level: 50, category: "outfit", icon: "🎅", accent: "#ef4444",
		defaultName: "Santa Winter Speaki",
		recolor: { hue: 356, satMul: 3.1, satAdd: 0.24, satMax: 0.88, lightMul: 1.12, lightAdd: 0.06, lightMax: 0.76 },
		costumeBuilder: "santa"
	},
	{
		id: "costume_swat", level: 50, category: "outfit", icon: "🚓", accent: "#3b82f6",
		defaultName: "SWAT Breacher Speaki",
		recolor: { hue: 222, satMul: 1.4, satAdd: 0.10, satMax: 0.44, lightMul: 0.42, lightAdd: -0.02, lightMax: 0.34 },
		costumeBuilder: "swat",
		hideMagicStaff: true
	},
	{
		id: "costume_reindeer", level: 50, category: "outfit", icon: "🦌", accent: "#d97706",
		defaultName: "Forest Reindeer Speaki",
		recolor: { hue: 25, satMul: 2.5, satAdd: 0.18, satMax: 0.78, lightMul: 0.94, lightAdd: 0.04, lightMax: 0.64 },
		costumeBuilder: "reindeer",
		hideMagicStaff: true
	},
	{
		id: "costume_racer", level: 50, category: "outfit", icon: "🏎️", accent: "#ef4444",
		defaultName: "Turbo Racer Speaki",
		recolor: { hue: 358, satMul: 3.2, satAdd: 0.25, satMax: 0.92, lightMul: 1.10, lightAdd: 0.06, lightMax: 0.74 },
		costumeBuilder: "racer",
		hideMagicStaff: true
	},
	{
		id: "costume_pumpkin", level: 55, category: "outfit", icon: "🎃", accent: "#fb923c",
		defaultName: "Jack-o'-Lantern Speaki",
		recolor: { hue: 26, satMul: 3.0, satAdd: 0.24, satMax: 0.90, lightMul: 1.16, lightAdd: 0.07, lightMax: 0.78 },
		costumeBuilder: "pumpkin"
	},
	{
		id: "costume_mage", level: 55, category: "outfit", icon: "📖", accent: "#6366f1",
		defaultName: "Archmage Grimoire Speaki",
		recolor: { hue: 255, satMul: 2.8, satAdd: 0.22, satMax: 0.88, lightMul: 0.94, lightAdd: 0.04, lightMax: 0.68 },
		costumeBuilder: "mage"
	},
	{
		id: "costume_ninja", level: 55, category: "outfit", icon: "🥋", accent: "#64748b",
		defaultName: "Shadow Ninja Speaki",
		recolor: { hue: 235, satMul: 0.35, satAdd: 0.04, satMax: 0.22, lightMul: 0.34, lightAdd: -0.02, lightMax: 0.26 },
		costumeBuilder: "ninja",
		hideMagicStaff: true
	},
	{
		id: "costume_wizard", level: 60, category: "outfit", icon: "🧙", accent: "#818cf8",
		defaultName: "Starry Wizard Speaki",
		recolor: { hue: 248, satMul: 2.6, satAdd: 0.22, satMax: 0.86, lightMul: 0.86, lightAdd: 0.02, lightMax: 0.62 },
		costumeBuilder: "wizard"
	},
	{
		id: "costume_agent", level: 60, category: "outfit", icon: "🕶️", accent: "#94a3b8",
		defaultName: "Secret Agent Speaki",
		recolor: { hue: 225, satMul: 0.22, satAdd: 0.02, satMax: 0.16, lightMul: 0.34, lightAdd: -0.02, lightMax: 0.26 },
		costumeBuilder: "agent",
		hideMagicStaff: true
	},
	{
		id: "costume_viking", level: 60, category: "outfit", icon: "🪓", accent: "#b45309",
		defaultName: "Viking Berserker Speaki",
		recolor: { hue: 20, satMul: 2.2, satAdd: 0.16, satMax: 0.72, lightMul: 0.70, lightAdd: 0.0, lightMax: 0.48 },
		costumeBuilder: "viking",
		hideMagicStaff: true
	},
	{
		id: "costume_mystic", level: 60, category: "outfit", icon: "🔮", accent: "#a855f7",
		defaultName: "Fortune Mystic Speaki",
		recolor: { hue: 278, satMul: 2.8, satAdd: 0.22, satMax: 0.88, lightMul: 0.88, lightAdd: 0.02, lightMax: 0.64 },
		costumeBuilder: "mystic"
	},
	{
		id: "costume_vip", level: 65, category: "outfit", icon: "😎", accent: "#fbbf24",
		defaultName: "VIP Shades Speaki",
		recolor: { hue: 235, satMul: 0.25, satAdd: 0.02, satMax: 0.18, lightMul: 0.38, lightAdd: -0.02, lightMax: 0.30 },
		costumeBuilder: "vip"
	},
	{
		id: "costume_cowboy", level: 65, category: "outfit", icon: "🤠", accent: "#d97706",
		defaultName: "Cowboy Outlaw Speaki",
		recolor: { hue: 28, satMul: 2.2, satAdd: 0.16, satMax: 0.72, lightMul: 0.86, lightAdd: 0.02, lightMax: 0.58 },
		costumeBuilder: "cowboy",
		hideMagicStaff: true
	},
	{
		id: "costume_mecha", level: 65, category: "outfit", icon: "🤖", accent: "#38bdf8",
		defaultName: "Mecha Cyber Speaki",
		recolor: { hue: 205, satMul: 1.1, satAdd: 0.08, satMax: 0.44, lightMul: 1.12, lightAdd: 0.16, lightMax: 0.82 },
		costumeBuilder: "mecha",
		hideMagicStaff: true
	},
	{
		id: "costume_tactical", level: 70, category: "outfit", icon: "🔫", accent: "#84cc16",
		defaultName: "Tactical Speakov Speaki",
		recolor: { hue: 88, satMul: 1.4, satAdd: 0.10, satMax: 0.45, lightMul: 0.72, lightAdd: 0.0, lightMax: 0.48 },
		costumeBuilder: "tactical",
		hideMagicStaff: true
	},
	{
		id: "costume_pharaoh", level: 70, category: "outfit", icon: "🏺", accent: "#eab308",
		defaultName: "Pharaoh Empress Speaki",
		recolor: { hue: 46, satMul: 3.1, satAdd: 0.25, satMax: 0.92, lightMul: 1.24, lightAdd: 0.12, lightMax: 0.82 },
		costumeBuilder: "pharaoh",
		hideMagicStaff: true
	},
	{
		id: "costume_alien", level: 70, category: "outfit", icon: "👽", accent: "#4ade80",
		defaultName: "Alien Invader Speaki",
		recolor: { hue: 136, satMul: 3.0, satAdd: 0.24, satMax: 0.90, lightMul: 1.12, lightAdd: 0.06, lightMax: 0.76 },
		costumeBuilder: "alien",
		hideMagicStaff: true
	},
	{
		id: "costume_knight", level: 75, category: "outfit", icon: "🛡️", accent: "#60a5fa",
		defaultName: "Paladin Knight Speaki",
		recolor: { hue: 215, satMul: 2.2, satAdd: 0.16, satMax: 0.76, lightMul: 1.08, lightAdd: 0.08, lightMax: 0.78 },
		costumeBuilder: "knight"
	},
	{
		id: "costume_blacksmith", level: 75, category: "outfit", icon: "🔨", accent: "#fb7185",
		defaultName: "Forge Hammer Speaki",
		recolor: { hue: 12, satMul: 1.8, satAdd: 0.12, satMax: 0.56, lightMul: 0.56, lightAdd: 0.0, lightMax: 0.40 },
		costumeBuilder: "blacksmith",
		hideMagicStaff: true
	},
	{
		id: "costume_frost", level: 75, category: "outfit", icon: "❄️", accent: "#67e8f9",
		defaultName: "Frost Queen Speaki",
		recolor: { hue: 196, satMul: 2.2, satAdd: 0.20, satMax: 0.82, lightMul: 1.38, lightAdd: 0.24, lightMax: 0.90 },
		costumeBuilder: "frost",
		hideMagicStaff: true
	},
	{
		id: "costume_devil", level: 80, category: "outfit", icon: "😈", accent: "#dc2626",
		defaultName: "Devil Speaki",
		recolor: { hue: 352, satMul: 2.0, satAdd: 0.15, satMax: 0.70, lightMul: 0.48, lightAdd: -0.02, lightMax: 0.36 },
		costumeBuilder: "devil"
	},
	{
		id: "costume_rainy", level: 80, category: "outfit", icon: "☂️", accent: "#facc15",
		defaultName: "Rainy Frog Speaki",
		recolor: { hue: 48, satMul: 3.0, satAdd: 0.25, satMax: 0.92, lightMul: 1.28, lightAdd: 0.14, lightMax: 0.84 },
		costumeBuilder: "rainy",
		hideMagicStaff: true
	},
	{
		id: "costume_poseidon", level: 80, category: "outfit", icon: "🔱", accent: "#06b6d4",
		defaultName: "Sea Poseidon Speaki",
		recolor: { hue: 188, satMul: 3.0, satAdd: 0.24, satMax: 0.90, lightMul: 1.12, lightAdd: 0.06, lightMax: 0.76 },
		costumeBuilder: "poseidon",
		hideMagicStaff: true
	},
	{
		id: "costume_fairy", level: 85, category: "outfit", icon: "🦋", accent: "#22d3ee",
		defaultName: "Fairy Butterfly Speaki",
		recolor: { hue: 185, satMul: 2.4, satAdd: 0.22, satMax: 0.86, lightMul: 1.32, lightAdd: 0.18, lightMax: 0.88 },
		costumeBuilder: "fairy"
	},
	{
		id: "costume_sniper", level: 85, category: "outfit", icon: "🎯", accent: "#22c55e",
		defaultName: "Ghost Sniper Speaki",
		recolor: { hue: 128, satMul: 1.7, satAdd: 0.12, satMax: 0.52, lightMul: 0.62, lightAdd: 0.0, lightMax: 0.44 },
		costumeBuilder: "sniper",
		hideMagicStaff: true
	},
	{
		id: "costume_netrunner", level: 85, category: "outfit", icon: "⚡", accent: "#e879f9",
		defaultName: "Cyber Netrunner Speaki",
		recolor: { hue: 296, satMul: 2.8, satAdd: 0.22, satMax: 0.88, lightMul: 0.54, lightAdd: 0.0, lightMax: 0.40 },
		costumeBuilder: "netrunner",
		hideMagicStaff: true
	},
	{
		id: "costume_angel", level: 90, category: "outfit", icon: "👼", accent: "#fde047",
		defaultName: "Angel Speaki",
		recolor: { hue: 50, satMul: 0.25, satAdd: 0.04, satMax: 0.20, lightMul: 0.98, lightAdd: 0.52, lightMax: 0.95 },
		costumeBuilder: "angel"
	},
	{
		id: "costume_reaper", level: 90, category: "outfit", icon: "💀", accent: "#22d3ee",
		defaultName: "Grim Reaper Speaki",
		recolor: { hue: 265, satMul: 0.60, satAdd: 0.06, satMax: 0.32, lightMul: 0.32, lightAdd: -0.02, lightMax: 0.24 },
		costumeBuilder: "reaper",
		hideMagicStaff: true
	},
	{
		id: "costume_samurai", level: 95, category: "outfit", icon: "⚔️", accent: "#f43f5e",
		defaultName: "Samurai Shogun Speaki",
		recolor: { hue: 350, satMul: 2.8, satAdd: 0.22, satMax: 0.86, lightMul: 0.70, lightAdd: 0.0, lightMax: 0.48 },
		costumeBuilder: "samurai",
		hideMagicStaff: true
	},
	{
		id: "costume_commando", level: 95, category: "outfit", icon: "🔥", accent: "#ef4444",
		defaultName: "Heavy Commando Speaki",
		recolor: { hue: 358, satMul: 1.6, satAdd: 0.12, satMax: 0.50, lightMul: 0.48, lightAdd: -0.01, lightMax: 0.36 },
		costumeBuilder: "commando",
		hideMagicStaff: true
	},
	{
		id: "costume_valkyrie", level: 95, category: "outfit", icon: "🌌", accent: "#818cf8",
		defaultName: "Starlight Valkyrie Speaki",
		recolor: { hue: 238, satMul: 2.6, satAdd: 0.20, satMax: 0.84, lightMul: 1.18, lightAdd: 0.16, lightMax: 0.84 },
		costumeBuilder: "valkyrie",
		hideMagicStaff: true
	},
	{
		id: "costume_royal", level: 100, category: "outfit", icon: "👑", accent: "#ffd700",
		defaultName: "Royal Monarch Speaki",
		recolor: { hue: 274, satMul: 2.9, satAdd: 0.24, satMax: 0.90, lightMul: 1.04, lightAdd: 0.04, lightMax: 0.72 },
		costumeBuilder: "royal"
	},
	{
		id: "costume_astronaut", level: 100, category: "outfit", icon: "🚀", accent: "#38bdf8",
		defaultName: "Galactic Commander Speaki",
		recolor: { hue: 210, satMul: 0.14, satAdd: 0.0, satMax: 0.10, lightMul: 0.95, lightAdd: 0.54, lightMax: 0.96 },
		costumeBuilder: "astronaut"
	},
	{
		id: "costume_dragon", level: 100, category: "outfit", icon: "🐉", accent: "#ef4444",
		defaultName: "Dragon Slayer Speaki",
		recolor: { hue: 356, satMul: 3.1, satAdd: 0.24, satMax: 0.90, lightMul: 0.88, lightAdd: 0.02, lightMax: 0.60 },
		costumeBuilder: "dragon",
		hideMagicStaff: true
	},
	{
		id: "costume_phoenix", level: 100, category: "outfit", icon: "☀️", accent: "#fb923c",
		defaultName: "Solar Phoenix Speaki",
		recolor: { hue: 22, satMul: 3.2, satAdd: 0.26, satMax: 0.94, lightMul: 1.24, lightAdd: 0.10, lightMax: 0.82 },
		costumeBuilder: "phoenix",
		hideMagicStaff: true
	},

	// --- SPECIAL VISUAL FX SKINS (LV 60 -> 100) ---
	{
		id: "fx_ghost", level: 60, category: "fx", icon: "👻", accent: "#67e8f9",
		defaultName: "Spectral Ghost Speaki",
		fxMode: "ghost"
	},
	{
		id: "fx_ice", level: 70, category: "fx", icon: "🧊", accent: "#38bdf8",
		defaultName: "Crystal Ice Speaki",
		fxMode: "ice"
	},
	{
		id: "fx_shadow", level: 80, category: "fx", icon: "👤", accent: "#7c3aed",
		defaultName: "Void Shadow Speaki",
		fxMode: "shadow"
	},
	{
		id: "fx_gold", level: 90, category: "fx", icon: "🏆", accent: "#f59e0b",
		defaultName: "Golden Statue Speaki",
		fxMode: "gold"
	},
	{
		id: "fx_rainbow", level: 100, category: "fx", icon: "🌈", accent: "#ec4899",
		defaultName: "Rainbow Prism Speaki",
		fxMode: "rainbow"
	},
	{
		id: "costume_burger_staff_a", level: 50, category: "outfit", icon: "🍔", accent: "#ef4444",
		defaultName: "Burger Staff A Uniform",
		nativeSkinCode: "SKIN_SPEAKI_BURGER_STAFF_A"
	},
	{
		id: "costume_burger_staff_b", level: 50, category: "outfit", icon: "🍟", accent: "#f59e0b",
		defaultName: "Burger Staff B Uniform",
		nativeSkinCode: "SKIN_SPEAKI_BURGER_STAFF_B"
	},
	{
		id: "costume_mouse", level: 15, category: "outfit", icon: "🐭", accent: "#94a3b8",
		defaultName: "Squeaky Mouse Speaki",
		recolor: { hue: 220, satMul: 0.28, satAdd: 0.04, satMax: 0.18, lightMul: 1.05, lightAdd: 0.22, lightMax: 0.78 },
		costumeBuilder: "mouse",
		hideMagicStaff: true
	},
	// --- FUNNY, FOOD, ANIMAL & MYTHIC COSTUMES (BALANCED SPREAD LV 12 -> 100) ---
	{
		id: "costume_plunger_knight", level: 14, category: "outfit", icon: "🚽", accent: "#ef4444",
		defaultName: "Plunger Knight Speaki",
		recolor: { hue: 205, satMul: 1.6, satAdd: 0.12, satMax: 0.65, lightMul: 1.18, lightAdd: 0.18, lightMax: 0.88 },
		costumeBuilder: "plungerKnight", hideMagicStaff: true
	},
	{
		id: "costume_traffic_cone", level: 12, category: "outfit", icon: "🚧", accent: "#f97316",
		defaultName: "Traffic Cone Head Speaki",
		recolor: { hue: 28, satMul: 3.2, satAdd: 0.25, satMax: 0.94, lightMul: 1.22, lightAdd: 0.10, lightMax: 0.82 },
		costumeBuilder: "trafficCone", hideMagicStaff: true
	},
	{
		id: "costume_trash_goblin", level: 18, category: "outfit", icon: "🗑️", accent: "#64748b",
		defaultName: "Trash Goblin Speaki",
		recolor: { hue: 145, satMul: 1.3, satAdd: 0.10, satMax: 0.45, lightMul: 0.90, lightAdd: 0.04, lightMax: 0.66 },
		costumeBuilder: "trashGoblin", hideMagicStaff: true
	},
	{
		id: "costume_spa_towel", level: 19, category: "outfit", icon: "🛁", accent: "#7dd3fc",
		defaultName: "Spa Day Towel Speaki",
		recolor: { hue: 195, satMul: 1.2, satAdd: 0.12, satMax: 0.50, lightMul: 1.32, lightAdd: 0.30, lightMax: 0.94 },
		costumeBuilder: "spaTowel", hideMagicStaff: true
	},
	{
		id: "costume_salaryman", level: 31, category: "outfit", icon: "💼", accent: "#334155",
		defaultName: "Overworked Salaryman Speaki",
		recolor: { hue: 222, satMul: 0.55, satAdd: 0.06, satMax: 0.30, lightMul: 0.55, lightAdd: 0.02, lightMax: 0.42 },
		costumeBuilder: "salaryman", hideMagicStaff: true
	},
	{
		id: "costume_tinfoil_hat", level: 34, category: "outfit", icon: "📡", accent: "#cbd5e1",
		defaultName: "Tin-Foil Conspiracy Speaki",
		recolor: { hue: 215, satMul: 0.35, satAdd: 0.04, satMax: 0.22, lightMul: 1.15, lightAdd: 0.26, lightMax: 0.86 },
		costumeBuilder: "tinfoilHat", hideMagicStaff: true
	},
	{
		id: "costume_tp_mummy", level: 24, category: "outfit", icon: "🧻", accent: "#f8fafc",
		defaultName: "Toilet Paper Mummy Speaki",
		recolor: { hue: 42, satMul: 0.25, satAdd: 0.03, satMax: 0.18, lightMul: 1.10, lightAdd: 0.44, lightMax: 0.94 },
		costumeBuilder: "tpMummy", hideMagicStaff: true
	},
	{
		id: "costume_frying_pan", level: 28, category: "outfit", icon: "🍳", accent: "#fbbf24",
		defaultName: "Frying Pan Bonk Speaki",
		recolor: { hue: 48, satMul: 2.4, satAdd: 0.18, satMax: 0.82, lightMul: 1.25, lightAdd: 0.14, lightMax: 0.86 },
		costumeBuilder: "fryingPan", hideMagicStaff: true
	},
	{
		id: "costume_cactus_pot", level: 29, category: "outfit", icon: "🌵", accent: "#22c55e",
		defaultName: "Potted Cactus Speaki",
		recolor: { hue: 132, satMul: 2.5, satAdd: 0.18, satMax: 0.78, lightMul: 1.05, lightAdd: 0.06, lightMax: 0.72 },
		costumeBuilder: "cactusPot", hideMagicStaff: true
	},
	{
		id: "costume_toast_head", level: 16, category: "outfit", icon: "🍞", accent: "#d97706",
		defaultName: "Toast-Head Meme Speaki",
		recolor: { hue: 36, satMul: 2.0, satAdd: 0.18, satMax: 0.75, lightMul: 1.26, lightAdd: 0.18, lightMax: 0.86 },
		costumeBuilder: "toastHead", hideMagicStaff: true
	},
	{
		id: "costume_banana_suit", level: 22, category: "outfit", icon: "🍌", accent: "#facc15",
		defaultName: "Banana Suit Speaki",
		recolor: { hue: 52, satMul: 3.1, satAdd: 0.24, satMax: 0.92, lightMul: 1.28, lightAdd: 0.16, lightMax: 0.86 },
		costumeBuilder: "bananaSuit", hideMagicStaff: true
	},
	{
		id: "costume_ice_cream", level: 36, category: "outfit", icon: "🍦", accent: "#f472b6",
		defaultName: "Upside-Down Ice Cream Speaki",
		recolor: { hue: 336, satMul: 2.0, satAdd: 0.18, satMax: 0.78, lightMul: 1.32, lightAdd: 0.24, lightMax: 0.90 },
		costumeBuilder: "iceCream", hideMagicStaff: true
	},
	{
		id: "costume_taco_fiesta", level: 39, category: "outfit", icon: "🌮", accent: "#eab308",
		defaultName: "Taco Fiesta Speaki",
		recolor: { hue: 40, satMul: 2.8, satAdd: 0.22, satMax: 0.88, lightMul: 1.22, lightAdd: 0.12, lightMax: 0.84 },
		costumeBuilder: "tacoFiesta", hideMagicStaff: true
	},
	{
		id: "costume_pizza_boy", level: 41, category: "outfit", icon: "🍕", accent: "#dc2626",
		defaultName: "Pizza Delivery Speaki",
		recolor: { hue: 4, satMul: 2.9, satAdd: 0.22, satMax: 0.86, lightMul: 1.14, lightAdd: 0.08, lightMax: 0.78 },
		costumeBuilder: "pizzaBoy", hideMagicStaff: true
	},
	{
		id: "costume_duckling", level: 21, category: "outfit", icon: "🦆", accent: "#fde047",
		defaultName: "Duckling Hood Speaki",
		recolor: { hue: 50, satMul: 3.0, satAdd: 0.24, satMax: 0.92, lightMul: 1.30, lightAdd: 0.16, lightMax: 0.88 },
		costumeBuilder: "duckling", hideMagicStaff: true
	},
	{
		id: "costume_moo_cow", level: 26, category: "outfit", icon: "🐮", accent: "#f8fafc",
		defaultName: "Moo Cow Speaki",
		recolor: { hue: 210, satMul: 0.15, satAdd: 0.0, satMax: 0.12, lightMul: 0.96, lightAdd: 0.48, lightMax: 0.95 },
		costumeBuilder: "mooCow", hideMagicStaff: true
	},
	{
		id: "costume_cloud_lamb", level: 33, category: "outfit", icon: "🐑", accent: "#fef3c7",
		defaultName: "Cloud Lamb Speaki",
		recolor: { hue: 45, satMul: 0.28, satAdd: 0.04, satMax: 0.22, lightMul: 1.08, lightAdd: 0.46, lightMax: 0.95 },
		costumeBuilder: "cloudLamb", hideMagicStaff: true
	},
	{
		id: "costume_raccoon", level: 38, category: "outfit", icon: "🦝", accent: "#64748b",
		defaultName: "Trash Panda Raccoon Speaki",
		recolor: { hue: 215, satMul: 0.30, satAdd: 0.04, satMax: 0.20, lightMul: 0.78, lightAdd: 0.08, lightMax: 0.62 },
		costumeBuilder: "raccoon", hideMagicStaff: true
	},
	{
		id: "costume_penguin", level: 43, category: "outfit", icon: "🐧", accent: "#38bdf8",
		defaultName: "Chubby Penguin Speaki",
		recolor: { hue: 220, satMul: 0.45, satAdd: 0.06, satMax: 0.28, lightMul: 0.52, lightAdd: 0.02, lightMax: 0.44 },
		costumeBuilder: "penguin", hideMagicStaff: true
	},
	{
		id: "costume_rooster", level: 44, category: "outfit", icon: "🐔", accent: "#ef4444",
		defaultName: "Cluck Rooster Speaki",
		recolor: { hue: 38, satMul: 0.35, satAdd: 0.05, satMax: 0.25, lightMul: 1.05, lightAdd: 0.44, lightMax: 0.94 },
		costumeBuilder: "rooster", hideMagicStaff: true
	},
	{
		id: "costume_pajamas", level: 46, category: "outfit", icon: "🌙", accent: "#818cf8",
		defaultName: "Sleepy Pajamas Speaki",
		recolor: { hue: 235, satMul: 1.8, satAdd: 0.16, satMax: 0.72, lightMul: 1.24, lightAdd: 0.20, lightMax: 0.88 },
		costumeBuilder: "pajamas", hideMagicStaff: true
	},
	{
		id: "costume_honk_clown", level: 48, category: "outfit", icon: "🤡", accent: "#f43f5e",
		defaultName: "Honk Clown Speaki",
		recolor: { hue: 350, satMul: 2.9, satAdd: 0.24, satMax: 0.90, lightMul: 1.20, lightAdd: 0.12, lightMax: 0.84 },
		costumeBuilder: "honkClown", hideMagicStaff: true
	},
	{
		id: "costume_sushi_hat", level: 51, category: "outfit", icon: "🍣", accent: "#fb7185",
		defaultName: "Salmon Nigiri Speaki",
		recolor: { hue: 14, satMul: 2.8, satAdd: 0.22, satMax: 0.88, lightMul: 1.24, lightAdd: 0.14, lightMax: 0.84 },
		costumeBuilder: "sushiHat", hideMagicStaff: true
	},
	{
		id: "costume_boba_tea", level: 53, category: "outfit", icon: "🥤", accent: "#d6a77a",
		defaultName: "Boba Milk Tea Speaki",
		recolor: { hue: 30, satMul: 1.4, satAdd: 0.14, satMax: 0.56, lightMul: 1.24, lightAdd: 0.22, lightMax: 0.86 },
		costumeBuilder: "bobaTea", hideMagicStaff: true
	},
	{
		id: "costume_toadstool", level: 56, category: "outfit", icon: "🍄", accent: "#ef4444",
		defaultName: "Giant Toadstool Speaki",
		recolor: { hue: 0, satMul: 2.8, satAdd: 0.22, satMax: 0.86, lightMul: 1.15, lightAdd: 0.08, lightMax: 0.80 },
		costumeBuilder: "toadstool", hideMagicStaff: true
	},
	{
		id: "costume_detective", level: 58, category: "outfit", icon: "🕵️", accent: "#b45309",
		defaultName: "Noir Detective Speaki",
		recolor: { hue: 32, satMul: 1.2, satAdd: 0.10, satMax: 0.48, lightMul: 0.86, lightAdd: 0.06, lightMax: 0.64 },
		costumeBuilder: "detective", hideMagicStaff: true
	},
	{
		id: "costume_mariachi", level: 61, category: "outfit", icon: "🎸", accent: "#e11d48",
		defaultName: "Mariachi Sombrero Speaki",
		recolor: { hue: 348, satMul: 2.8, satAdd: 0.22, satMax: 0.88, lightMul: 1.05, lightAdd: 0.05, lightMax: 0.72 },
		costumeBuilder: "mariachi", hideMagicStaff: true
	},
	{
		id: "costume_ramen_bowl", level: 63, category: "outfit", icon: "🍜", accent: "#f59e0b",
		defaultName: "Ramen Bowl Head Speaki",
		recolor: { hue: 6, satMul: 2.6, satAdd: 0.20, satMax: 0.84, lightMul: 1.12, lightAdd: 0.08, lightMax: 0.78 },
		costumeBuilder: "ramenBowl", hideMagicStaff: true
	},
	{
		id: "costume_cardboard_bot", level: 66, category: "outfit", icon: "🤖", accent: "#b4834e",
		defaultName: "DIY Cardboard Robot Speaki",
		recolor: { hue: 32, satMul: 1.3, satAdd: 0.12, satMax: 0.50, lightMul: 1.06, lightAdd: 0.14, lightMax: 0.76 },
		costumeBuilder: "cardboardBot", hideMagicStaff: true
	},
	{
		id: "costume_crt_tv", level: 69, category: "outfit", icon: "📺", accent: "#38bdf8",
		defaultName: "CRT TV Head Speaki",
		recolor: { hue: 40, satMul: 0.42, satAdd: 0.05, satMax: 0.28, lightMul: 1.12, lightAdd: 0.26, lightMax: 0.86 },
		costumeBuilder: "crtTv", hideMagicStaff: true
	},
	{
		id: "costume_snail", level: 68, category: "outfit", icon: "🐌", accent: "#a855f7",
		defaultName: "Giant Snail Speaki",
		recolor: { hue: 280, satMul: 1.8, satAdd: 0.16, satMax: 0.72, lightMul: 1.24, lightAdd: 0.18, lightMax: 0.86 },
		costumeBuilder: "snail"
	},
	{
		id: "costume_octopus", level: 72, category: "outfit", icon: "🐙", accent: "#c084fc",
		defaultName: "Octopus Crown Speaki",
		recolor: { hue: 276, satMul: 2.4, satAdd: 0.20, satMax: 0.84, lightMul: 1.16, lightAdd: 0.10, lightMax: 0.82 },
		costumeBuilder: "octopus"
	},
	{
		id: "costume_trex", level: 76, category: "outfit", icon: "🦖", accent: "#22c55e",
		defaultName: "Inflatable T-Rex Speaki",
		recolor: { hue: 122, satMul: 2.8, satAdd: 0.22, satMax: 0.86, lightMul: 1.12, lightAdd: 0.08, lightMax: 0.76 },
		costumeBuilder: "trex"
	},
	{
		id: "costume_capybara", level: 81, category: "outfit", icon: "🍊", accent: "#d97706",
		defaultName: "Zen Capybara Speaki",
		recolor: { hue: 28, satMul: 1.5, satAdd: 0.12, satMax: 0.56, lightMul: 0.92, lightAdd: 0.06, lightMax: 0.68 },
		costumeBuilder: "capybara", hideMagicStaff: true
	},
	{
		id: "costume_plague_doc", level: 84, category: "outfit", icon: "🦅", accent: "#10b981",
		defaultName: "Plague Doctor Speaki",
		recolor: { hue: 230, satMul: 0.25, satAdd: 0.02, satMax: 0.18, lightMul: 0.38, lightAdd: -0.02, lightMax: 0.30 },
		costumeBuilder: "plagueDoc", hideMagicStaff: true
	},
	{
		id: "costume_masquerade", level: 88, category: "outfit", icon: "🎭", accent: "#eab308",
		defaultName: "Phantom Masquerade Speaki",
		recolor: { hue: 266, satMul: 2.5, satAdd: 0.20, satMax: 0.84, lightMul: 0.84, lightAdd: 0.04, lightMax: 0.66 },
		costumeBuilder: "masquerade", hideMagicStaff: true
	},
	{
		id: "costume_voxel_hero", level: 92, category: "outfit", icon: "👾", accent: "#06b6d4",
		defaultName: "8-Bit Voxel Hero Speaki",
		recolor: { hue: 194, satMul: 2.8, satAdd: 0.22, satMax: 0.88, lightMul: 1.22, lightAdd: 0.12, lightMax: 0.84 },
		costumeBuilder: "voxelHero", hideMagicStaff: true
	},
	{
		id: "costume_saturn", level: 96, category: "outfit", icon: "🪐", accent: "#f59e0b",
		defaultName: "Saturn Rings Speaki",
		recolor: { hue: 252, satMul: 2.6, satAdd: 0.20, satMax: 0.84, lightMul: 0.90, lightAdd: 0.05, lightMax: 0.70 },
		costumeBuilder: "saturn"
	},
	{
		id: "costume_ufo_abduct", level: 98, category: "outfit", icon: "🛸", accent: "#4ade80",
		defaultName: "Mini UFO Abduction Speaki",
		recolor: { hue: 148, satMul: 2.6, satAdd: 0.22, satMax: 0.88, lightMul: 1.18, lightAdd: 0.10, lightMax: 0.82 },
		costumeBuilder: "ufoAbduct"
	},
	{
		id: "costume_biblical", level: 100, category: "outfit", icon: "👁️", accent: "#fde047",
		defaultName: "Biblically Accurate Speaki",
		recolor: { hue: 46, satMul: 2.6, satAdd: 0.22, satMax: 0.90, lightMul: 1.32, lightAdd: 0.22, lightMax: 0.92 },
		costumeBuilder: "biblical"
	},
	// Append new skins to keep the existing cosmetic sync codes stable.
	...(typeof SPKMOD_SPEAKOV_CHARACTERS === "undefined" ? [] : [...SPKMOD_SPEAKOV_CHARACTERS, ...SPKMOD_SPEAKOV_NEW_CHARACTERS, ...SPKMOD_SPEAKOV_ADDITIONAL_CHARACTERS].map(character => ({
		id: `costume_${character.id}`,
		level: character.level,
		category: "outfit",
		icon: character.icon,
		accent: character.accent,
		defaultName: character.name,
		characterModel: character
	}))),
	// Append DarkNet collection skins at the end to preserve existing wire codes.
	{
		id: "costume_darknet_hacker", level: 30, category: "outfit", icon: "💻", accent: "#f494d4",
		defaultName: "DarkNet Hacker Speaki",
		recolor: { hue: 318, satMul: 2.2, satAdd: 0.16, satMax: 0.85, lightMul: 0.88, lightAdd: 0.04, lightMax: 0.72 },
		costumeBuilder: "darknetHacker"
	},
	{
		id: "costume_xion_clerk", level: 45, category: "outfit", icon: "🏪", accent: "#c084fc",
		defaultName: "Dark Bullet Clerk Speaki",
		recolor: { hue: 278, satMul: 2.0, satAdd: 0.15, satMax: 0.82, lightMul: 0.90, lightAdd: 0.05, lightMax: 0.74 },
		costumeBuilder: "xionClerk"
	}
];

// Reserve the original wire codes before removing models moved to Vehicles.
SPKMOD_SKIN_CATALOG.forEach((skin, index) => { skin.code = index + 1; });
for (let index = SPKMOD_SKIN_CATALOG.length - 1; index >= 0; index--) {
	if (SPKMOD_SKIN_CATALOG[index].characterModel?.vehicleCode) SPKMOD_SKIN_CATALOG.splice(index, 1);
}

function spkmodDistributeSkinUnlocks(catalog) {
	// Spread the roster across all 100 XP levels without changing catalog/sync order.
	const slots = Array.from({ length: catalog.length }, (_, index) => Math.ceil((index + 1) * 100 / catalog.length));
	const fixed = new Map([["costume_speakov_medic", 30], ["costume_speakov_armorer", 90]]);
	for (const skin of catalog) {
		if (!fixed.has(skin.id)) continue;
		skin.level = fixed.get(skin.id);
		const slot = slots.indexOf(skin.level);
		if (slot >= 0) slots.splice(slot, 1);
	}
	const ordered = catalog.filter(skin => !fixed.has(skin.id)).sort((a, b) => a.level - b.level || a.code - b.code);
	ordered.forEach((skin, index) => { skin.level = slots[index]; });
}
spkmodDistributeSkinUnlocks(SPKMOD_SKIN_CATALOG);

const SPKMOD_SKINS_BY_ID = new Map(SPKMOD_SKIN_CATALOG.map(s => [s.id, s]));
const SPKMOD_SKIN_ID_TO_CODE = new Map();
const SPKMOD_SKIN_CODE_TO_ID = new Map();
SPKMOD_SKIN_CATALOG.forEach(s => {
	const code = s.code;
	SPKMOD_SKIN_ID_TO_CODE.set(s.id, code);
	SPKMOD_SKIN_CODE_TO_ID.set(code, s.id);
});
function spkmodSkinIdToCode(skinId) {
	if (!skinId || skinId === "none" || skinId === "off") return 0;
	const key = String(skinId).trim().toLowerCase();
	if (SPKMOD_SKIN_ID_TO_CODE.has(key)) return SPKMOD_SKIN_ID_TO_CODE.get(key);
	if (/^\d+$/.test(key)) {
		const n = Number(key);
		if (SPKMOD_SKIN_CODE_TO_ID.has(n)) return n;
	}
	return 0;
}
function spkmodSkinCodeToId(code) {
	const n = Number(code);
	if (!Number.isInteger(n) || n <= 0) return "none";
	return SPKMOD_SKIN_CODE_TO_ID.get(n) || null;
}
function spkmodWidthIdToCode(widthId) {
	if (!widthId || widthId === "normal" || widthId === "none" || widthId === "off") return 0;
	const m = String(widthId).trim().toLowerCase().match(/^w?(\d+)$/);
	if (!m) return 0;
	const n = Number(m[1]);
	return SPKMOD_BODY_WIDTHS_BY_ID.has(`w${n}`) ? n : 0;
}
function spkmodWidthCodeToId(code) {
	const n = Number(code);
	if (!Number.isInteger(n) || n <= 0) return "normal";
	return SPKMOD_BODY_WIDTHS_BY_ID.has(`w${n}`) ? `w${n}` : "normal";
}
if (typeof window !== "undefined") {
	window.spkmodSkinIdToCode = spkmodSkinIdToCode;
	window.spkmodSkinCodeToId = spkmodSkinCodeToId;
	window.spkmodWidthIdToCode = spkmodWidthIdToCode;
	window.spkmodWidthCodeToId = spkmodWidthCodeToId;
}

function spkmodGetSkinDisplayName(skin) {
	if (!skin) return "";
	const lang = spkmodGetSkinActiveLang();
	const tr = typeof spkmodTranslations !== "undefined" ? spkmodTranslations : null;
	return (tr && tr[lang] && tr[lang].skinNames && tr[lang].skinNames[skin.id])
		|| (tr && tr.en && tr.en.skinNames && tr.en.skinNames[skin.id])
		|| skin.defaultName
		|| skin.id;
}

function spkmodGetWidthDisplayName(widthTier) {
	if (!widthTier) return "";
	const lang = spkmodGetSkinActiveLang();
	const tr = typeof spkmodTranslations !== "undefined" ? spkmodTranslations : null;
	return (tr && tr[lang] && tr[lang].skinWidths && tr[lang].skinWidths[widthTier.id])
		|| (tr && tr.en && tr.en.skinWidths && tr.en.skinWidths[widthTier.id])
		|| widthTier.defaultName
		|| widthTier.id;
}

function spkmodGetSkinPlayerLevel() {
	if (typeof gameState !== "undefined" && gameState?.myStat?.level) {
		return Number(gameState.myStat.level) || 1;
	}
	return 1;
}

function spkmodIsSkinLegitimatelyUnlocked(skin) {
	if (!skin) return false;
	return spkmodGetSkinPlayerLevel() >= skin.level;
}

function spkmodIsSkinUnlocked(skin) {
	if (!skin) return false;
	if (window.spkmodSkinSettings.unlockAllTest) return true;
	return spkmodGetSkinPlayerLevel() >= skin.level;
}

function spkmodIsWidthLegitimatelyUnlocked(widthTier) {
	if (!widthTier) return false;
	if (widthTier.level <= 1) return true;
	return spkmodGetSkinPlayerLevel() >= widthTier.level;
}

function spkmodIsWidthUnlocked(widthTier) {
	if (!widthTier) return false;
	if (widthTier.level <= 1) return true;
	if (window.spkmodSkinSettings.unlockAllTest) return true;
	return spkmodGetSkinPlayerLevel() >= widthTier.level;
}

function spkmodCheckRemoteLevelAllowed(requiredLevel, remoteLevel, senderName) {
	if (!requiredLevel || requiredLevel <= 1) return true;
	if (senderName && typeof spkmodIsVipUser === "function" && spkmodIsVipUser(senderName)) {
		return true;
	}
	const lvl = Number(remoteLevel);
	if (!isFinite(lvl) || lvl <= 0) {
		// Remote player level not loaded yet; deny until verified or allow only once known
		return false;
	}
	return lvl >= requiredLevel;
}

// ============================================================================
// 4. OUTFIT TEXTURE RECOLOR ENGINE (EXACT NATIVE Map_Body.png HSL MASK)
// ============================================================================
const SPKMOD_SKIN_BODY_TEX_URL = "/models/speaki/Map_Body.png";
let _spkmodSkinBaseBodyDataPromise = null;
const _spkmodSkinRecolorTexCache = new Map();

function spkmodSkinRgbToHsl(r, g, b) {
	const max = Math.max(r, g, b), min = Math.min(r, g, b);
	const l = (max + min) / 2;
	if (max === min) return [0, 0, l];
	const d = max - min;
	const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
	let h;
	if (max === r) h = (g - b) / d + (g < b ? 6 : 0);
	else if (max === g) h = (b - r) / d + 2;
	else h = (r - g) / d + 4;
	return [h * 60, s, l];
}

function spkmodSkinHslToRgb(h, s, l) {
	const c = (1 - Math.abs(2 * l - 1)) * s;
	const hp = (((h % 360) + 360) % 360) / 60;
	const x = c * (1 - Math.abs((hp % 2) - 1));
	let r = 0, g = 0, b = 0;
	if (hp < 1) { r = c; g = x; }
	else if (hp < 2) { r = x; g = c; }
	else if (hp < 3) { g = c; b = x; }
	else if (hp < 4) { g = x; b = c; }
	else if (hp < 5) { r = x; b = c; }
	else { r = c; b = x; }
	const m = l - c / 2;
	return [r + m, g + m, b + m];
}

// Decode Map_Body.png ONCE and pre-extract dress-mask pixel indices + HSL so every recolor runs ~15x faster with zero GPU readback stalls
function spkmodLoadBaseBodyMaskData() {
	if (_spkmodSkinBaseBodyDataPromise) return _spkmodSkinBaseBodyDataPromise;
	_spkmodSkinBaseBodyDataPromise = new Promise((resolve, reject) => {
		const img = new Image();
		img.crossOrigin = "anonymous";
		img.onload = () => {
			try {
				const w = img.naturalWidth || img.width;
				const h = img.naturalHeight || img.height;
				const canvas = document.createElement("canvas");
				canvas.width = w;
				canvas.height = h;
				const ctx = canvas.getContext("2d", { willReadFrequently: true }) || canvas.getContext("2d");
				if (!ctx) { resolve(null); return; }
				ctx.drawImage(img, 0, 0);
				const data = ctx.getImageData(0, 0, w, h).data;
				// Map_Body.png dress pixel mask:
				// - Right half (x >= 0.5w): outer veil, sleeves, bodice, skirt, shoes
				// - Lower-left UV island (x >= 0.22w, y >= 0.76h): veil/gown interior lining
				const rightHalfX = Math.floor(w * 0.5);
				const innerMinX = Math.floor(w * 0.22);
				const innerMinY = Math.floor(h * 0.76);
				const hueMin = 250, hueMax = 350, maxLight = 0.55, minSat = 0.04;
				const idxList = [];
				const satList = [];
				const lightList = [];
				for (let y = 0; y < h; y++) {
					const rowStartX = (y >= innerMinY) ? innerMinX : rightHalfX;
					for (let x = rowStartX; x < w; x++) {
						const idx = (y * w + x) * 4;
						if (data[idx + 3] === 0) continue;
						const [hh, s, l] = spkmodSkinRgbToHsl(data[idx] / 255, data[idx + 1] / 255, data[idx + 2] / 255);
						if (s < minSat || l > maxLight || hh < hueMin || hh > hueMax) continue;
						idxList.push(idx);
						satList.push(s);
						lightList.push(l);
					}
				}
				resolve({
					width: w,
					height: h,
					baseData: new Uint8ClampedArray(data),
					maskIdx: new Uint32Array(idxList),
					maskS: new Float32Array(satList),
					maskL: new Float32Array(lightList)
				});
			} catch (err) {
				_spkmodSkinBaseBodyDataPromise = null;
				reject(err);
			}
		};
		img.onerror = (err) => {
			_spkmodSkinBaseBodyDataPromise = null;
			reject(err);
		};
		img.src = SPKMOD_SKIN_BODY_TEX_URL;
	});
	return _spkmodSkinBaseBodyDataPromise;
}

async function spkmodGetRecoloredBodyTexture(skinId, spec) {
	if (!spec || !spkmodIsSkinsSystemEnabled()) return null;
	if (_spkmodSkinRecolorTexCache.has(skinId)) {
		return _spkmodSkinRecolorTexCache.get(skinId);
	}
	const isAborted = spkmodCosmeticBuildGuard("skins", spkmodIsSkinsSystemEnabled);
	const promise = (async () => {
		const THREE = (window.THREE && window.THREE.CanvasTexture)
			? window.THREE
			: ((typeof spkmodEnsureThree === "function") ? await spkmodEnsureThree() : window.THREE);
		if (!THREE || !THREE.CanvasTexture) return null;
		if (isAborted()) return null;
		const base = await spkmodLoadBaseBodyMaskData();
		if (!base) return null;
		if (!await spkmodWaitForSkinBuildTurn(isAborted)) return null;
		const canvas = document.createElement("canvas");
		canvas.width = base.width;
		canvas.height = base.height;
		const ctx = canvas.getContext("2d");
		if (!ctx) return null;
		const imgData = ctx.createImageData(base.width, base.height);
		const data = imgData.data;
		data.set(base.baseData);

		const targetHue = spec.hue ?? 0;
		const satMul = spec.satMul ?? 3.0;
		const satAdd = spec.satAdd ?? 0.20;
		const satMax = spec.satMax ?? 0.85;
		const lightMul = spec.lightMul ?? 1.15;
		const lightAdd = spec.lightAdd ?? 0.07;
		const lightMax = spec.lightMax ?? 0.80;

		const maskIdx = base.maskIdx;
		const maskS = base.maskS;
		const maskL = base.maskL;
		for (let i = 0, len = maskIdx.length; i < len; i++) {
			const idx = maskIdx[i];
			const ns = Math.max(0, Math.min(satMax, maskS[i] * satMul + satAdd));
			const nl = Math.max(0.03, Math.min(lightMax, maskL[i] * lightMul + lightAdd));
			const [nr, ng, nb] = spkmodSkinHslToRgb(targetHue, ns, nl);
			data[idx] = (nr * 255 + 0.5) | 0;
			data[idx + 1] = (ng * 255 + 0.5) | 0;
			data[idx + 2] = (nb * 255 + 0.5) | 0;
		}
		ctx.putImageData(imgData, 0, 0);
		const tex = new THREE.CanvasTexture(canvas);
		if (THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
		tex.userData = Object.assign(tex.userData || {}, { spkmodSkinSharedTex: true });
		tex.needsUpdate = true;
		return tex;
	})().catch(err => {
		console.warn("[SpeakiMod+ Skins] Failed to generate recolored body texture:", skinId, err);
		_spkmodSkinRecolorTexCache.delete(skinId);
		return null;
	});
	_spkmodSkinRecolorTexCache.set(skinId, promise);
	promise.then(tex => {
		if (!tex && _spkmodSkinRecolorTexCache.get(skinId) === promise) _spkmodSkinRecolorTexCache.delete(skinId);
	});
	return promise;
}
