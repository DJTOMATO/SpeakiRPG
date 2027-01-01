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
function buildElement(tag, characteristics, inner, callback) {
	var elem = document.createElement(tag);
	elem.replaceChildren(...(inner?.filter(t => t) || []));
	for (const _ in (characteristics || {})) {
		if (_ === "dataset" && typeof characteristics[_] === "object") {
			try {
				Object.assign(elem.dataset, characteristics[_]);
			} catch (_) {}
		} else {
			try {
				elem[_] = characteristics[_];
			} catch (_) {}
		}
	}
	if (callback) callback(elem);
	return elem;
}


function setText(elem, text) {
	if (elem && elem.innerText !== text) {
		elem.innerText = text;
	}
}

var lunBadWords = {
	en: [].concat(window.SpeakiModBadWordsEN || [], [
		"spkmodtestword"
	]),
	ja: [].concat(window.SpeakiModBadWordsJA || []),
	ko: [].concat(window.SpeakiModBadWordsKO || [])
};

var lunBadWordSources = {
	en: "https://raw.githubusercontent.com/LDNOOBW/List-of-Dirty-Naughty-Obscene-and-Otherwise-Bad-Words/master/en",
	ja: "https://raw.githubusercontent.com/LDNOOBW/List-of-Dirty-Naughty-Obscene-and-Otherwise-Bad-Words/master/ja",
	ko: "https://raw.githubusercontent.com/LDNOOBW/List-of-Dirty-Naughty-Obscene-and-Otherwise-Bad-Words/master/ko"
};
const lunBadWordCacheKey = "spkmod-badword-cache";
const lunBadWordCacheMaxAgeMs = 14 * 24 * 60 * 60 * 1000; // 14 days (2 weeks)

async function loadBadWordList(lang, url) {
	try {
		const res = await fetch(url);
		if (!res.ok) {
			console.warn(`[SpeakiMod+] Failed to fetch ${lang} word list: HTTP ${res.status}`);
			return [];
		}
		const text = await res.text();
		return text.split("\n").map(w => w.trim()).filter(Boolean);
	} catch (err) {
		console.warn(`[SpeakiMod+] Failed to fetch ${lang} word list (network/CSP blocked?):`, err);
		return [];
	}
}

async function loadAllBadWordLists() {
	try {
		const cached = window.localStorage && JSON.parse(localStorage.getItem(lunBadWordCacheKey) || "null");
		if (cached && (Date.now() - cached.fetchedAt) < lunBadWordCacheMaxAgeMs) {
			lunBadWords.en = lunBadWords.en.concat(cached.en || []);
			lunBadWords.ja = lunBadWords.ja.concat(cached.ja || []);
			lunBadWords.ko = lunBadWords.ko.concat(cached.ko || []);
			rebuildBadWordRegex();
			console.log("[SpeakiMod+] Loaded profanity filter word lists from cache.");
			return;
		}
	} catch (err) {}

	const [en, ja, ko] = await Promise.all([
		loadBadWordList("en", lunBadWordSources.en),
		loadBadWordList("ja", lunBadWordSources.ja),
		loadBadWordList("ko", lunBadWordSources.ko)
	]);

	lunBadWords.en = lunBadWords.en.concat(en);
	lunBadWords.ja = lunBadWords.ja.concat(ja);
	lunBadWords.ko = lunBadWords.ko.concat(ko);
	rebuildBadWordRegex();

	if (window.localStorage && (en.length || ja.length || ko.length)) {
		localStorage.setItem(lunBadWordCacheKey, JSON.stringify({ en, ja, ko, fetchedAt: Date.now() }));
	}

	console.log(`[SpeakiMod+] Loaded profanity filter: ${en.length} en, ${ja.length} ja, ${ko.length} ko words fetched.`);
}

var lunFilterEnabled = (window.localStorage && localStorage.getItem("spkmod-filter-enabled")) !== "false";

function setFilterEnabled(enabled) {
	lunFilterEnabled = enabled;
	if (window.localStorage) localStorage.setItem("spkmod-filter-enabled", String(enabled));
}

var lunHideVerboseChat = (window.localStorage && localStorage.getItem("spkmod-hide-verbose-chat")) === "true";

function setHideVerboseChat(enabled) {
	lunHideVerboseChat = !!enabled;
	if (window.localStorage) localStorage.setItem("spkmod-hide-verbose-chat", String(lunHideVerboseChat));
}

// "Show Coordinates": the small box bottom right with X Y Z (+ chunk in the voxel world); the work is done by spkmodShowCoords in chunkkeep.js (end of this file)
var lunShowCoords = (window.localStorage && localStorage.getItem("spkmod-show-coords")) === "true";

function setShowCoords(enabled) {
	lunShowCoords = !!enabled;
	if (window.localStorage) localStorage.setItem("spkmod-show-coords", String(lunShowCoords));
	if (typeof lunPanelElements !== "undefined" && lunPanelElements.showCoordsToggleInput) lunPanelElements.showCoordsToggleInput.checked = lunShowCoords;
	if (typeof window.spkmodShowCoords === "function") window.spkmodShowCoords(lunShowCoords);
}

if (lunShowCoords) {                                                                               // saved as on: switch it on as soon as the script is there (waits up to 60 s)
	let coordTries = 0;
	const coordIv = setInterval(() => {
		if (typeof window.spkmodShowCoords === "function") { clearInterval(coordIv); window.spkmodShowCoords(true); }
		else if (++coordTries > 60) clearInterval(coordIv);
	}, 1000);
}

// "Show Chunk Border": vertical 4x4 grid walls on the borders between chunks (voxel world); the work is done by spkmodChunkBorder at the end of this file
var lunShowChunkBorder = (window.localStorage && localStorage.getItem("spkmod-show-chunk-border")) === "true";

function setShowChunkBorder(enabled) {
	lunShowChunkBorder = !!enabled;
	if (window.localStorage) localStorage.setItem("spkmod-show-chunk-border", String(lunShowChunkBorder));
	if (typeof lunPanelElements !== "undefined" && lunPanelElements.showChunkBorderToggleInput) lunPanelElements.showChunkBorderToggleInput.checked = lunShowChunkBorder;
	if (typeof window.spkmodChunkBorder === "function") window.spkmodChunkBorder(lunShowChunkBorder);
}

if (lunShowChunkBorder) {                                                                          // saved as on: switch it on as soon as the script is there (waits up to 60 s)
	let borderTries = 0;
	const borderIv = setInterval(() => {
		if (typeof window.spkmodChunkBorder === "function") { clearInterval(borderIv); window.spkmodChunkBorder(true); }
		else if (++borderTries > 60) clearInterval(borderIv);
	}, 1000);
}

// "Keep Chunks Loaded" (voxel / mining mode): the work is done by chunkkeep.js (window.spkmodChunkKeep, at the end of this file); this is only the saved setting + the switch
var lunKeepChunks = (window.localStorage && localStorage.getItem("spkmod-keep-chunks")) === "true";

function setKeepChunks(enabled) {
	lunKeepChunks = !!enabled;
	if (window.localStorage) localStorage.setItem("spkmod-keep-chunks", String(lunKeepChunks));
	if (typeof lunPanelElements !== "undefined" && lunPanelElements.keepChunksToggleInput) lunPanelElements.keepChunksToggleInput.checked = lunKeepChunks;   // keep the mod panel checkbox in sync
	if (typeof window.spkmodChunkKeep === "function") window.spkmodChunkKeep(lunKeepChunks);
	else if (lunKeepChunks && typeof chatLog === "function") chatLog("Keep Chunks Loaded: chunkkeep.js is not loaded");
}

if (lunKeepChunks) {                                                                               // saved as on: switch it on as soon as chunkkeep.js is there (waits up to 60 s)
	let keepTries = 0;
	const keepIv = setInterval(() => {
		if (typeof window.spkmodChunkKeep === "function") { clearInterval(keepIv); window.spkmodChunkKeep(true); }
		else if (++keepTries > 60) clearInterval(keepIv);
	}, 1000);
}

var lunTranslateEnabled = (window.localStorage && localStorage.getItem("spkmod-translate-enabled")) === "true";
var lunTranslateTarget = (window.localStorage && localStorage.getItem("spkmod-translate-target")) || "en";

function setTranslateEnabled(enabled) {
	lunTranslateEnabled = enabled;
	if (window.localStorage) localStorage.setItem("spkmod-translate-enabled", String(enabled));
	if (lunPanelElements.translateToggleInput) lunPanelElements.translateToggleInput.checked = enabled;
}

function setTranslateTarget(target) {
	lunTranslateTarget = target;
	if (window.localStorage) localStorage.setItem("spkmod-translate-target", target);
	if (typeof renderBbsPosts === "function") renderBbsPosts();
}
var lunTranslateEmail = (window.localStorage && localStorage.getItem("spkmod-translate-email")) || "";
var lunTranslateEngine = (window.localStorage && localStorage.getItem("spkmod-translate-engine")) || "google";
var lunMyMemoryQuotaHit = window.localStorage && localStorage.getItem("spkmod-mymemory-quota") === new Date().toDateString();
var lunGoogleQuotaHit = window.localStorage && localStorage.getItem("spkmod-google-quota") === new Date().toDateString();
function setTranslateEmail(email) {
	lunTranslateEmail = (email || "").trim();
	if (window.localStorage) localStorage.setItem("spkmod-translate-email", lunTranslateEmail);
}
function setTranslateEngine(engine) {
	lunTranslateEngine = (engine === "mymemory") ? "mymemory" : "google";
	if (window.localStorage) localStorage.setItem("spkmod-translate-engine", lunTranslateEngine);
	if (typeof lunPanelElements !== "undefined" && lunPanelElements.translateEngineSelect) {
		lunPanelElements.translateEngineSelect.value = lunTranslateEngine;
	}
}

var lunOutgoingSourceLang = (window.localStorage && localStorage.getItem("spkmod-outgoing-source-lang")) || "auto";
function setOutgoingSourceLang(lang) {
	lunOutgoingSourceLang = lang;
	if (window.localStorage) localStorage.setItem("spkmod-outgoing-source-lang", lang);
	if (lunPanelElements && lunPanelElements.outgoingTranslateSelect) lunPanelElements.outgoingTranslateSelect.value = lang;
}

const lunOutgoingLangPrefixes = {
	k: "ko", ko: "ko", kr: "ko", kor: "ko", korean: "ko",
	j: "ja", ja: "ja", jp: "ja", jpn: "ja", japanese: "ja",
	zh: "zh-CN", cn: "zh-CN", tw: "zh-TW", z: "zh-CN", "zh-cn": "zh-CN", "zh-tw": "zh-TW", chi: "zh-CN", chinese: "zh-CN",
	en: "en", e: "en", eng: "en", english: "en",
	es: "es", s: "es", spa: "es", spanish: "es",
	fr: "fr", f: "fr", fre: "fr", french: "fr",
	de: "de", g: "de", ger: "de", german: "de",
	pt: "pt", p: "pt", por: "pt", portuguese: "pt",
	ru: "ru", r: "ru", rus: "ru", russian: "ru"
};

function getEffectiveSourceLang(text) {
	if (lunOutgoingSourceLang && lunOutgoingSourceLang !== "auto") {
		return lunOutgoingSourceLang;
	}
	if (/[\uAC00-\uD7A3]/.test(text)) return "ko"; // Hangul
	if (/[\u3040-\u30FF]/.test(text)) return "ja"; // Hiragana/Katakana
	if (/[\u4E00-\u9FFF]/.test(text)) {
		return (spkmodLang === "zh-TW") ? "zh-TW" : "zh-CN"; // Hanzi
	}
	if (spkmodLang === "ja") return "ja";
	if (spkmodLang === "ko") return "ko";
	if (spkmodLang === "zh-TW") return "zh-TW";
	if (spkmodLang === "zh-CN") return "zh-CN";
	if (spkmodLang === "es-419") return "es";
	return "en-US";
}

var lunBadWordRegex = null;
function rebuildBadWordRegex() {
    for (const lang of Object.keys(lunBadWords)) {
        lunBadWords[lang] = [...new Set(lunBadWords[lang].filter(Boolean))];
    }

    var allWords = Object.values(lunBadWords).flat().filter(Boolean);
    if (!allWords.length) {
		lunBadWordRegex = null;
		return;
	}

	var escaped = allWords.map(w => {
		let clean = w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
		if (/^[a-zA-Z0-9_]+$/.test(w)) {
			return "\\b" + clean + "\\b";
		}
		return clean;
	});

	lunBadWordRegex = new RegExp(escaped.join("|"), "giu");
}

function filterName(name) {
	if (!lunFilterEnabled || !lunBadWordRegex || typeof name !== "string") return name;
	return name.replace(lunBadWordRegex, m => "*".repeat(m.length));
}

loadAllBadWordLists();

const SPKMOD_VERSION_CACHE_KEY = "spkmod-version-cache";

function spkmodFormatVersionLabel(raw) {
	const clean = typeof raw === "string" ? raw.trim() : "";
	if (!clean) return "";
	return /^\d/.test(clean) ? ("v" + clean) : clean;
}

var spkmodModVersion = (function() {
	try {
		if (typeof window !== "undefined" && window.localStorage) {
			const cached = spkmodFormatVersionLabel(localStorage.getItem(SPKMOD_VERSION_CACHE_KEY));
			if (cached) return cached;
		}
	} catch (_) {}
	return "v3.1.0";
})();
window.spkmodModVersion = spkmodModVersion;
window.spkmodFormatVersionLabel = spkmodFormatVersionLabel;

function spkmodSetModVersion(rawVersion, shouldRefresh = true) {
	const formatted = spkmodFormatVersionLabel(rawVersion);
	if (!formatted) return spkmodModVersion;
	const changed = formatted !== spkmodModVersion;
	spkmodModVersion = formatted;
	window.spkmodModVersion = formatted;
	if (typeof window !== "undefined" && window.localStorage) {
		try {
			localStorage.setItem(SPKMOD_VERSION_CACHE_KEY, formatted);
		} catch (_) {}
	}
	if (shouldRefresh && changed && typeof refreshI18n === "function") {
		refreshI18n();
	}
	return formatted;
}
window.spkmodSetModVersion = spkmodSetModVersion;

var spkmodTranslations = (function() {
	try {
		if (typeof window !== "undefined" && window.localStorage) {
			const cached = localStorage.getItem("spkmod-translations-cache");
			if (cached) return JSON.parse(cached);
		}
	} catch (_) {}
	return {};
})();

var spkmodLang = (window.localStorage && localStorage.getItem("spkmod-lang")) || "en";
const spkmodI18nAssets = typeof SPKMOD_REPO_ASSETS === 'string' ? SPKMOD_REPO_ASSETS : 'https://raw.githubusercontent.com/DJTOMATO/SpeakiRPG/main/';

(async function() {
	try {
		const res = await fetch(spkmodI18nAssets + "version.json?t=" + Date.now(), { cache: "no-store" });
		if (res && res.ok) {
			const data = await res.json();
			if (data && typeof data.version === "string" && data.version.trim()) {
				spkmodSetModVersion(data.version);
			}
		}
	} catch (e) {
		console.warn("[SpeakiMod+] Failed to load version.json from GitHub:", e);
	}
})();

(async function() {
	try {
		const res = await fetch(spkmodI18nAssets + "translations.json?t=" + Date.now(), { cache: "no-store" });
		if (res && res.ok) {
			const data = await res.json();
			if (data && data.en) {
				spkmodTranslations = data;
				if (typeof window !== "undefined" && window.localStorage) {
					try {
						localStorage.setItem("spkmod-translations-cache", JSON.stringify(data));
					} catch (_) {}
				}
				if (!spkmodTranslations[spkmodLang]) spkmodLang = "en";
				if (typeof refreshI18n === "function") refreshI18n();
			}
		}
	} catch (e) {
		console.warn("[SpeakiMod+] Failed to load translations.json from GitHub:", e);
	}
})();

function spkmodApplyBuiltInPlaceholders(str) {
	if (typeof str !== "string" || !str.includes("{version}")) return str;
	const ver = spkmodModVersion || "";
	return ver ? str.split("{version}").join(ver) : str.split("{version}").join("").replace(/\s{2,}/g, " ").trim();
}

function t(key, ...args) {
	var str = (spkmodTranslations[spkmodLang] && spkmodTranslations[spkmodLang][key])
		|| (spkmodTranslations.en && spkmodTranslations.en[key])
		|| key;
	args.forEach((a, i) => { str = str.split(`{${i}}`).join(a); });
	return spkmodApplyBuiltInPlaceholders(str);
}

function tCustom(key, fallback, ...args) {
	var str = (typeof spkmodTranslations !== "undefined" && spkmodTranslations[spkmodLang] && spkmodTranslations[spkmodLang][key])
		|| (typeof spkmodTranslations !== "undefined" && spkmodTranslations.en && spkmodTranslations.en[key]);
	if (!str) return spkmodApplyBuiltInPlaceholders(fallback || key);
	args.forEach((a, i) => { str = str.split(`{${i}}`).join(a); });
	return spkmodApplyBuiltInPlaceholders(str);
}
window.tCustom = tCustom;

function getZoneName(zoneId) {
	const zid = String(zoneId);
	const localName = spkmodTranslations[spkmodLang]?.mapLocations?.[zid]
		|| spkmodTranslations.en?.mapLocations?.[zid];
	if (localName) return localName;
	try {
		const gameName = typeof window.i18n === "function" ? window.i18n(`content.zone.${zoneId}.name`) : null;
		if (gameName && !gameName.startsWith("content.zone")) return gameName;
	} catch (e) {}
	return `Zone ${zoneId}`;
}

let _zoneNameToIdMap = null;
function getZoneIdFromName(zoneName) {
	const fromFallback = zoneName.match(/^(?:Zone|존|ゾーン|區域|区域) (\d+)$/)?.[1];
	if (fromFallback != null) return fromFallback;

	if (_zoneNameToIdMap == null) {
		_zoneNameToIdMap = new Map();

		if (typeof window.i18nMap === "object" && window.i18nMap != null) {
			for (const langTranslation of Object.values(window.i18nMap)) {
				if (typeof langTranslation === "object") {
					for (const key of Object.keys(langTranslation)) {
						const zoneId = key.match(/^content.zone.(\d+).name$/)?.[1];
						if (zoneId != null && !_zoneNameToIdMap.has(langTranslation[key])) {
							_zoneNameToIdMap.set(langTranslation[key], Number(zoneId));
						}
					}
				}
			}
		}

		if (typeof window.i18n === "function") {
			const zonesToCheck = (typeof WorldZones !== "undefined" && Array.isArray(WorldZones))
				? WorldZones.map(z => z.zoneId)
				: [1,2,3,4,5,6,7,8,9,10,11,12,13,101,102,103,104,105,106,107,108,181,182,201,202,203,204,205,206,207,208,209,281,282,283,301,302,303,304,305,306,307,308,309,900,901,902,903,905,909,910,911,950];
			for (const zid of zonesToCheck) {
				try {
					const zname = window.i18n(`content.zone.${zid}.name`);
					if (zname && typeof zname === "string" && !zname.startsWith("content.zone") && !_zoneNameToIdMap.has(zname)) {
						_zoneNameToIdMap.set(zname, Number(zid));
					}
				} catch (_) {}
			}
		}

		for (const langTranslation of Object.values(spkmodTranslations)) {
			if (langTranslation != null && langTranslation.mapLocations != null && typeof langTranslation.mapLocations === "object") {
				for (const zoneId of Object.keys(langTranslation.mapLocations)) {
					if (!_zoneNameToIdMap.has(langTranslation.mapLocations[zoneId])) {
						_zoneNameToIdMap.set(langTranslation.mapLocations[zoneId], Number(zoneId));
					}
				}
			}
		}
	}
	return _zoneNameToIdMap.get(zoneName);
}

var spkmodI18nRenderers = [];
function refreshI18n() {
	spkmodI18nRenderers.forEach(fn => fn());
	if (typeof lunPanelElements !== 'undefined' && lunPanelElements.langSelect) {
		lunPanelElements.langSelect.innerHTML = "";
		Object.keys(spkmodTranslations).forEach(code => {
			let opt = document.createElement("option");
			opt.value = code;
			opt.innerText = spkmodTranslations[code].langName;
			opt.selected = code === spkmodLang;
			lunPanelElements.langSelect.appendChild(opt);
		});
	}
}

function setLanguage(lang) {
	if (!spkmodTranslations[lang] || lang === spkmodLang) return;
	const prevLang = spkmodLang;
	spkmodLang = lang;
	if (window.localStorage) localStorage.setItem("spkmod-lang", lang);

	const savedTarget = window.localStorage ? localStorage.getItem("spkmod-translate-target") : null;
	const prevMapped = (prevLang === "es-419" ? "es" : prevLang);
	if (!savedTarget || savedTarget === prevMapped) {
		const newMapped = (lang === "es-419" ? "es" : lang);
		lunTranslateTarget = newMapped;
		if (window.localStorage) localStorage.setItem("spkmod-translate-target", newMapped);
		if (typeof lunPanelElements !== 'undefined' && lunPanelElements.translateTargetSelect) {
			lunPanelElements.translateTargetSelect.value = newMapped;
		}
	}
	refreshI18n();
	if (typeof applySpkmodFont === "function" && typeof lunFontPreset !== "undefined" && lunFontPreset !== "default") {
		applySpkmodFont(lunFontPreset, undefined, false);
	}
}

window.getZoneName = getZoneName;
window.refreshI18n = refreshI18n;
window.setLanguage = setLanguage;

var lunHudElements = {
	playersNearby: null,
	expTrackerL1: null,
	expTrackerL2: null,
	channelTracker: null,
	footerMsg: null,
	zoneId: null,
	pinnedQuest: {
		panel: null,
		content: null,
		pbar: null
	},
	currencyTracker: null,
	minigameTracker: null,
	settingsModal: null,
	eventModal: null,
	patchNotesModal: null,
	statsModal: null,
	hotkeysModal: null,
	effectsModal: null,
	editsModal: null,
	jukeboxModal: null,
	customCssModal: null,
	resourcePackModal: null,
	cartSkinsModal: null,
	vehiclesModal: null,
	aurasModal: null,
	sparksModal: null
};
var customCssModalElements = {
	headerRow: null,
	headerTitle: null,
	statusBadge: null,
	profileLabel: null,
	profileSelect: null,
	newBtn: null,
	renameBtn: null,
	deleteBtn: null,
	enableLabel: null,
	enableToggle: null,
	saveBtn: null,
	livePreviewLabel: null,
	livePreviewToggle: null,
	snippetsSelect: null,
	exportSelect: null,
	exportBtn: null,
	importBtn: null,
	resetBtn: null,
	textarea: null,
	resizeHandle: null,
	tipLabel: null
};
var resourcePackModalElements = {
	headerRow: null,
	headerTitle: null,
	statusBadge: null,
	enableLabel: null,
	enableToggle: null,
	presetLabel: null,
	presetSelect: null,
	saveBtn: null,
	restoreBtn: null,
	exportPackBtn: null,
	importPackBtn: null,
	searchInput: null,
	catSelect: null,
	blocksContainer: null,
	resizeHandle: null,
	tipLabel: null
};
var eventModalElements = {
	headerTitle: null,
	titleText: null,
	statusBadge: null,
	periodText: null,
	bestScoreText: null,
	playsRemainingText: null,
	refreshBtn: null
};
var patchNotesModalElements = {
	headerTitle: null,
	contentContainer: null
};
var hotkeysModalElements = {
	headerTitle: null,
	contentContainer: null
};
var statsModalElements = {
	headerTitle: null,
	sessionTimeLabel: null,
	sessionTimeVal: null,
	pingLabel: null,
	pingVal: null,
	fpsVal: null,
	dailyResetLabel: null,
	dailyResetVal: null,
	minigameLabel: null,
	minigameVal: null,
	levelProgressVal: null,
	levelExpNumbers: null,
	levelProgressBar: null,
	expGainedLabel: null,
	expGainedVal: null,
	expRateLabel: null,
	expRateVal: null,
	timeToLevelLabel: null,
	timeToLevelVal: null,
	currencyLabel: null,
	currencyBalancesVal: null,
	goldGainedLabel: null,
	goldGainedVal: null,
	elifGainedLabel: null,
	elifGainedVal: null,
	spkCoinGainedLabel: null,
	spkCoinGainedVal: null,
	resetBtn: null
};
var lunPanelElements = {
	targetZone: null,
	resetCameraBtn: null,
	walkToPortalBtn: null,
	headerBtn: null,
	settingsBtn: null,
	jukeboxBtn: null,
	jamBtn: null,
	socialBtn: null,
	photoBtn: null,
	profileBtn: null,
	danceBtn: null,
	autoJumpBtn: null,
	autoMopBtn: null,
	vehicleToggleBtn: null,
	randomCarEveryoneBtn: null,
	resetCarsEveryoneBtn: null,
	chowayoBtn: null,
	heartsBtn: null,
	autoHeartsBtn: null,
	petBtn: null,
	ritualBtn: null,
	partnerDanceBtn: null,
	turntableBtn: null,
	speedLabel: null,
	turnToCameraBtn: null,
	watchBtn: null,
	followBtn: null,
	stareBtn: null,
	panelFollowBtn: null,
	shakeBtn: null,
	superShakeBtn: null,
	hyperShakeBtn: null,
	pumpkinCartTexBtn: null,
	pumpkinCartTexBtn1: null,
	pumpkinCartTexBtn2: null,
	pumpkinCartTexBtn3: null,
	pumpkinCartTexBtn4: null,
	pumpkinCartTexBtn5: null,
	pinnedQuestHeader: null,
	langSelect: null,
	settingsHeader: null,
	settingsResizeHandle: null,
	customCssSettingsBtn: null,
	customCssSectionBtn: null,
	resourcePackSettingsBtn: null,
	resourcePackSectionBtn: null,
	filterToggleLabel: null,
	filterToggleInput: null,
	gmChatToggleLabel: null,
	gmChatToggleInput: null,
	friendChatToggleLabel: null,
	friendChatToggleInput: null,
	partyChatToggleLabel: null,
	partyChatToggleInput: null,
	chatRandomColorsLabel: null,
	chatRandomColorsToggleInput: null,
	mentionAlertToggleLabel: null,
	mentionAlertToggleInput: null,
	translateToggleLabel: null,
	translateToggleInput: null,
	translateTargetSelect: null,
	translateEngineLabel: null,
	translateEngineSelect: null,
	outgoingTranslateLabel: null,
	outgoingTranslateSelect: null,
	translateEmailInput: null,
	creditsLabel: null,
	translateEmailInfo: null,
	currencyTrackerLabel: null,
	currencyTrackerToggleInput: null,
	expRateUnitLabel: null,
	expRateIntervalLabel: null,
	expRateIntervalSelect: null,
	discordBtn: null,
	gamepadSettingsBtn: null,
	patchNotesBtn: null,
	eventBtn: null,
	minigameBtn: null,
	statsBtn: null,
	minigameTrackerLabel: null,
	minigameTrackerToggleInput: null,
	hideKnownBotsLabel: null,
	hideKnownBotsToggleInput: null,
	disableRightClickPinningLabel: null,
	disableRightClickPinningToggleInput: null,
	resolutionOverrideRow: null,
	resolutionOverrideLabel: null,
	resolutionOverrideInput: null,
	discordRpcLabel: null,
	discordRpcToggleInput: null,
	muteMinimizedLabel: null,
	muteMinimizedToggleInput: null,
	petsSystemToggleLabel: null,
	petsSystemToggleInput: null,
	skinsSystemToggleLabel: null,
	skinsSystemToggleInput: null,
	cartSkinsSystemToggleLabel: null,
	cartSkinsSystemToggleInput: null,
	sparksSystemToggleLabel: null,
	sparksSystemToggleInput: null,
	cartSkinsBtn: null,
	vehiclesBtn: null,
	sparksBtn: null,
	aurasBtn: null,
	carSystemToggleLabel: null,
	carSystemToggleInput: null,
	burgerFatCustomersToggleLabel: null,
	burgerFatCustomersToggleInput: null,
	snowTrailToggleLabel: null,
	snowTrailToggleInput: null,
	propsSystemToggleLabel: null,
	propsSystemToggleInput: null,
	musicJamToggleLabel: null,
	musicJamToggleInput: null,
	socialFxToggleLabel: null,
	socialFxToggleInput: null,
	socialHubToggleLabel: null,
	socialHubToggleInput: null,
	liveEventsToggleLabel: null,
	liveEventsToggleInput: null,
	rightClickCardToggleLabel: null,
	rightClickCardToggleInput: null,
	separatePanelLabel: null,
	separatePanelToggleInput: null,
	hidePlayerLevelsLabel: null,
	hidePlayerLevelsToggleInput: null,
	channelTrackerToggleLabel: null,
	channelTrackerToggleInput: null,
	telemetryToggleLabel: null,
	telemetryToggleInput: null,
	settingsCatGeneral: null,
	settingsCatHUD: null,
	localEffectsBtn: null,
	gmBossBtn: null,
	localEditsBtn: null,
	editsModalTitle: null,
	exportSettingsBtn: null,
	importSettingsBtn: null,
	resetPositionsBtn: null,
	fontPresetLabel: null,
	fontPresetSelect: null,
	customFontContainer: null,
	customFontInputLabel: null,
	customFontInput: null,
	wheelZoomToggleLabel: null,
	wheelZoomToggleInput: null,
	maxZoomLabel: null,
	maxZoomInput: null
};
var lunMenuFoldingLevel = 0;

var lunTickCount = 0;
var lunSleep = 0;
const lunTPS = 20;

var lunExpTrackerStartExp = 0;
var lunExpTrackerSpeed = 0;
var lunExpTrackerInitialized = false;
var lunExpTrackerSamples = [];
var lunExpTrackerLastSampleTick = 0;
var lunExpTrackerLastCalculationTime = 0;
var lunExpTrackerDisplayL1 = null;
var lunExpTrackerDisplayL2 = null;

var lunChannelTrackerWindow = 60 * lunTPS; // [SpeakiMod+] Reduced from 25s to 60s
var lunChannelTrackerNextTicks = 0;

try {
	if (typeof window.spkmodPropsSystemEnabled === "undefined") window.spkmodPropsSystemEnabled = localStorage.getItem("spkmod-props-system-enabled") !== "false";
	if (typeof window.spkmodMusicJamEnabled === "undefined") window.spkmodMusicJamEnabled = localStorage.getItem("spkmod-music-jam-enabled") !== "false";
	if (typeof window.spkmodSocialFxEnabled === "undefined") window.spkmodSocialFxEnabled = localStorage.getItem("spkmod-social-fx-enabled") !== "false";
	if (typeof window.spkmodSocialHubEnabled === "undefined") window.spkmodSocialHubEnabled = localStorage.getItem("spkmod-social-hub-enabled") !== "false";
	if (typeof window.spkmodLiveEventsEnabled === "undefined") window.spkmodLiveEventsEnabled = localStorage.getItem("spkmod-live-events-enabled") !== "false";
	if (typeof window.spkmodRightClickCardEnabled === "undefined") window.spkmodRightClickCardEnabled = localStorage.getItem("spkmod-right-click-card-enabled") !== "false";
	if (typeof window.spkmodConcertNpcCrowdEnabled === "undefined") window.spkmodConcertNpcCrowdEnabled = localStorage.getItem("spkmod-concert-npc-crowd") !== "false";
} catch (_) {}


var lunCurrencyTrackerWindow = 60 * lunTPS; // [SpeakiMod+] Reduced from 25s to 60s
var lunCurrencyTrackerNextTicks = 0;
var lunLastGold = null;
var lunLastElif = null;
var lunLastSpkCoin = null;
var lunSessionStartGold = null;
var lunSessionStartElif = null;
var lunSessionStartSpkCoin = null;
var lunWalkToPortal = -1;
var lunAutoTravelTarget = null;
var lunCameraLocked = false;
var lunNametagMode = 0; 
if (window.localStorage) {
	try {
		const savedNametagMode = localStorage.getItem("spkmod-nametag-mode");
		if (savedNametagMode !== null) {
			const parsedMode = parseInt(savedNametagMode, 10);
			if (!isNaN(parsedMode) && parsedMode >= 0 && parsedMode <= 3) lunNametagMode = parsedMode;
		}
	} catch (_) {}
}
window.lunNametagMode = lunNametagMode;
const NAMETAG_MODES = ["showAllNametags", "keepPartyNametags", "keepFriendsNametags", "hideAllNametags"];

function getPartyNametagNames() {
    return new Set(Array.from(gameState?.partyMemberNamesBySlot?.values?.() ?? [])
			.map(name => String(name ?? "").trim().toLowerCase()).filter(Boolean));
}

// Find and cache the nametag sprite.
function getPlayerNametagSprite(player) {
    const root = player?.avatar?.root;

    if (!root) return null;

    const cached = player.__spkmodNametagSprite;

    // Reuse the cached sprite if it still belongs to the current avatar.
    if (cached && cached.parent === root) return cached;

    // In the current game source, the nametag is a direct child of avatar.root.
    const sprite = root.children?.find(obj => obj?.isSprite && !obj.userData?.spkmodSkipNametagClear && !obj.userData?.spkmodVehicleAlert && obj.position && obj.position.y > 0.5) ?? null;

    if (sprite) {
        player.__spkmodNametagSprite = sprite;
    } else {
        delete player.__spkmodNametagSprite;
    }

    return sprite;
}

// Apply visibility to one player's nametag.
function applyPlayerNametagVisibility(player, partyNames = null) {
    if (!player?.avatar?.root) return;

    const pName = String(player.info?.name ?? "").trim().toLowerCase();
    const origName = String(player.info?.__spkmodOrigName ?? "").trim().toLowerCase();

    let shouldBeVisible = true;

    if (lunNametagMode === 3) {
        shouldBeVisible = false;
    } else if (lunNametagMode === 1) {
        const names = partyNames ?? getPartyNametagNames();
		shouldBeVisible = names.has(pName) || (Boolean(origName) && names.has(origName));
    } else if (lunNametagMode === 2) {
        shouldBeVisible = lunFriendNicknames.has(pName) || (Boolean(origName) && lunFriendNicknames.has(origName));
    }

    const sprite = getPlayerNametagSprite(player);

    if (sprite && sprite.visible !== shouldBeVisible) sprite.visible = shouldBeVisible;
}

// Refresh all nametags only when necessary.
function refreshAllNametags() {
    const players = gameState?.remotePlayers?.remotePlayers;

    if (players) {
        const partyNames = lunNametagMode === 1 ? getPartyNametagNames() : null;

        players.forEach(player => {
            applyPlayerNametagVisibility(player, partyNames);
        });
    }

    if (typeof window.spkmodSyncOverheadTitles === "function") {
        window.spkmodSyncOverheadTitles();
    }
}

function hookAvatarLabel(entity, explicitContainer) {
	if (!entity || !entity.avatar) return;
	const avatar = entity.avatar;
	if (typeof avatar.setLabel !== 'function' || avatar.__spkmodLabelPatched) return;

	const resolveContainer = () => explicitContainer || entity.container || entity.root || avatar.root || (typeof entity.traverse === 'function' ? entity : null);

	const origSetLabel = avatar.setLabel;
	avatar.setLabel = function(text, ...args) {
		if (typeof text === 'string' && text.length > 0 && (!lunHidePlayerLevels || text.startsWith("LV"))) {
			avatar.__spkmodLastRawLabel = text;
		}
		if (lunHidePlayerLevels && typeof text === 'string' && text.startsWith("LV")) {
			const spaceIdx = text.indexOf(" ");
			if (spaceIdx !== -1) {
				text = text.substring(spaceIdx + 1); // remove "LVxxx "
			}
		}

		try {
			const targetContainer = resolveContainer();
			if (targetContainer && typeof targetContainer.traverse === 'function') {
				targetContainer.traverse(obj => {
					// Position check ensures we only hit the floating nametag sprite above the player (never mod sprites like vehicle !/? alerts)
					if (obj && obj.isSprite && !obj.userData?.spkmodSkipNametagClear && !obj.userData?.__spkmodFx && !obj.userData?.spkmodVehicleAlert && obj.name !== "spkmod_vehicle_alert_sprite" && obj.material && obj.material.map && !obj.material.map.userData?.spkmodSharedTex && obj.position && obj.position.y > 1.0) {
						obj.material.map.dispose();

						if (obj.material.map.image && typeof obj.material.map.image.getContext === 'function') {
							const ctx = obj.material.map.image.getContext('2d');
							ctx.clearRect(0, 0, obj.material.map.image.width, obj.material.map.image.height);
						}
					}
				});
			}
		} catch(e) {}

		return origSetLabel.call(this, text, ...args);
	};
	avatar.__spkmodLabelPatched = true;

	// Force redraw with current text if level-hiding or a custom font is active
	if (lunHidePlayerLevels || (typeof lunFontPreset !== "undefined" && lunFontPreset !== "default")) {
		if (entity.info && entity.info.name) {
			const lvl = entity.info.__spkmodOrigLevel || entity.info.level || 1;
			avatar.setLabel("LV" + lvl + " " + entity.info.name);
		} else if (entity === gameState.playerContainer || entity.isLocalPlayer) {
			const lvl = (gameState.myStat && gameState.myStat.level) ? gameState.myStat.level : 1;
			const name = (gameState.myPlayerName || (gameState.myStat && gameState.myStat.name)) || "";
			if (name) avatar.setLabel("LV" + lvl + " " + name);
		}
	}
}

function hookNametagAvatarReplacement(player) {
    if (!player || player.__spkmodAvatarNametagHooked) return;

    const descriptor = Object.getOwnPropertyDescriptor(player, "avatar");

    if (descriptor && descriptor.configurable === false) return;

    let currentAvatar = player.avatar;

    try {
        Object.defineProperty(player, "avatar", {
            configurable: true,
            enumerable: descriptor?.enumerable ?? true,

            get() {
                return currentAvatar;
            },

            set(nextAvatar) {
                currentAvatar = nextAvatar;

                // Previous nametag belongs to the old avatar.
                delete player.__spkmodNametagSprite;

                if (!nextAvatar) return;
				
				// Hook the new avatar's setLabel method.
				hookAvatarLabel(player);
				
				// Apply current nametag visibility.
				applyPlayerNametagVisibility(player);
            }
        });

        player.__spkmodAvatarNametagHooked = true;

    } catch (err) {
        console.warn("[SpeakiMod+] Failed to hook avatar replacement:", err);
    }
}

var lunFriendNicknames = new Set();
if (window.localStorage) {
	try {
		const cached = localStorage.getItem("spkmod-friend-cache");
		if (cached) {
			const arr = JSON.parse(cached);
			if (Array.isArray(arr)) arr.forEach(n => lunFriendNicknames.add(n.toLowerCase()));
		}
	} catch (e) { }
}

var lunFriendshipNicknamesById = new Map();

function replaceFriendNicknames(data) {
    const friends = data?.friends;

    if (!Array.isArray(friends)) return;

    const nextNames = new Set();
    const nextIds = new Map();

    for (const f of friends) {
        if (typeof f?.nickname !== "string") continue;
        const nick = f.nickname.trim().toLowerCase();
        if (!nick) continue;
        nextNames.add(nick);
        if (f.friendshipId != null) nextIds.set(String(f.friendshipId), nick);
    }

	// Check whether the friend nickname set actually changed.
    // This MUST be before lunFriendNicknames.clear().
    const namesChanged = nextNames.size !== lunFriendNicknames.size || [...nextNames].some(name => !lunFriendNicknames.has(name));

    lunFriendNicknames.clear();

    for (const nick of nextNames) lunFriendNicknames.add(nick);

    lunFriendshipNicknamesById = nextIds;
	
	if (namesChanged) {
		try {
			localStorage.setItem("spkmod-friend-cache", JSON.stringify([...lunFriendNicknames]));
		} catch (_) {}
		if (lunNametagMode === 2) refreshAllNametags();
	}
}

var lunFriendChatHighlightEnabled = (window.localStorage && localStorage.getItem("spkmod-friend-highlight-enabled")) === "true";

function setFriendChatHighlightEnabled(enabled) {
	lunFriendChatHighlightEnabled = !!enabled;
	if (window.localStorage) localStorage.setItem("spkmod-friend-highlight-enabled", lunFriendChatHighlightEnabled ? "true" : "false");
}

var lunPartyChatHighlightEnabled = (window.localStorage && localStorage.getItem("spkmod-party-highlight-enabled")) === "true";

function setPartyChatHighlightEnabled(enabled) {
	lunPartyChatHighlightEnabled = !!enabled;
	if (window.localStorage) localStorage.setItem("spkmod-party-highlight-enabled", lunPartyChatHighlightEnabled ? "true" : "false");
}

var lunLastFriendFetchTime = 0;
var lunFriendFetchInProgress = false;
var lunFriendFetchQueued = false;

function fetchFriendsList(force = false) {
	const now = Date.now();
	if (!force && now - lunLastFriendFetchTime < 60000) return;
	if (lunFriendFetchInProgress) {
		if (force) lunFriendFetchQueued = true;
		return;
	}
	let token = (typeof window.getNativeAuthToken === "function" ? window.getNativeAuthToken() : "") ||
	            (typeof getAuthToken === "function" ? getAuthToken() : "") || 
	            (typeof lunSpkAuthToken === "string" ? lunSpkAuthToken : "");
	if (token.toLowerCase().startsWith("bearer ")) {
		token = token.substring(7).trim();
	}
	lunFriendFetchInProgress = true;
	const endpoint = (typeof lunActivePingEndpoint !== 'undefined' && lunActivePingEndpoint) || 
	                 (typeof window.lunActiveApiEndpoint !== 'undefined' && window.lunActiveApiEndpoint) || 
	                 "https://sr1.overture.io.kr";
	const targetUrl = endpoint + "/api/friend/list";
	const headers = {};
	if (token) headers["authorization"] = `Bearer ${token}`;

	(async () => {
		try {
			let res = await fetch(targetUrl, {
				method: "GET",
				headers: headers,
				mode: "cors"
			});

			if (res && res.status === 401) {
				// Token expired. Invalidate cached token
				window.speakiAuthToken = "";
				lunSpkAuthToken = "";
				if (typeof window.refreshAuthToken === "function") {
					try {
						const refreshed = await window.refreshAuthToken();
						if (refreshed) {
							let newToken = (typeof window.getNativeAuthToken === "function" ? window.getNativeAuthToken() : "") ||
							               (typeof getAuthToken === "function" ? getAuthToken() : "") || 
							               (typeof lunSpkAuthToken === "string" ? lunSpkAuthToken : "");
							if (newToken.toLowerCase().startsWith("bearer ")) {
								newToken = newToken.substring(7).trim();
							}
							if (newToken) {
								headers["authorization"] = `Bearer ${newToken}`;
								res = await fetch(targetUrl, {
									method: "GET",
									headers: headers,
									mode: "cors"
								});
							}
						}
					} catch (_) {}
				}
			}
			
		} catch (err) {
			console.warn("[SpeakiMod+] Failed to fetch friend list:", err);
		} finally {
			// Ensure cooldown is ALWAYS recorded to prevent per-frame request flood
			lunLastFriendFetchTime = Date.now();
			lunFriendFetchInProgress = false;
			if (lunFriendFetchQueued) {
				lunFriendFetchQueued = false;
				fetchFriendsList(true);
			}
		}
	})();
}

const lunKnownBotNames = [
	"GniloeAlo3", "Gniloe41o3", "Gniloe41oe", "GniloeA1oe", "GniloeA1o3", "GniloeA103", "uhu", "clay79",
	"key7catace", "6air9dog5", "53lake", "1sealace", "2wave0bay1", "19owlfern", "red17wave", "nekomaru2", "king9SPK5", "ash6mist7", "takutaku8",
	"스핔이3984", "SPKtree21", "SPKleaf37", "3clayowl5", "3bayhero9", "99duckdog", "cow6SPK2", "fire8SPK7", "Takutaku3", "Takutaku4", "kutakuta",
	"0birdice2", "wind2SPK8", "SPKbay23", "3sky8king", "star2bat04", "map3kite4", "sun9SPK0", "5SPKsnow2", "SPKclay15", "frogfox40",
	"5air7moon", "SPKair00", "SPKblue88", "moss4ant36", "9gem4wind", "SPKjade05", "SPKfin06", "SPKdeer69", "OO0OOOOO72", "llIlIIll62", "lIllIIIl39",
	"IIlIIIlI45", "00OO0OO099", "rainant78", "SPKlake78", "takutaku7", "rnmrrnvrm2", "SPKfern89", "llIIllll38", "SPKtree03",
	"OO0O00OO30", "SPKecho92", "OOOOO0O081", "takutaku6", "takutaku10", "kutakuta2", "GOODSPIKI", "BADSPIKI", "NEXThobagi", "QAZWSXEDC", "SPKsun83",
	"CHOWAYOHOBAG", "AdmiralSPK", "xHunterSPKx", "HOBAGIRENGOU", "TOKAlhobagi", "chowayooo5", "NELSPK", "TOKAIhobagi", "hobagihouse", "NORDSPEAKI",
	"SPKtree51", "snowfin05", "fernhat76", "SPKhero04", "jadenet92", "000OO00O82", "00O000O081", "frogbee79", "OOOOOO0030", "OOOOOO0081",
	"IIIIIII06", "lllllll06", "IIIIIII47", "lllllll47", "SPKstar65", "blueash78", "SPKfrog11", "OOOOOOO030", "OOOOOOO081",
	"IIIIIIII06", "IIIIIIII47", "IIlIIIll47", "llIIlIll06", "SPKblue93", "SPKrain63", "SPKecho98", "duckjay85", "echosun86",
	"Gniloe4103", "GniloeAl03", "ace7cow6", "2calmace", "airpen5sea", "deer8dog", "03ashhero", "7seal0bay6", "fern60", "gem4rain", "lake35ink"
];

const lunKnownBotNameSet = new Set(lunKnownBotNames.map(name => name.trim().toLocaleLowerCase()).filter(Boolean));
const lunKnownBotPrefixSet = new Set(lunKnownBotNames.map(name => name.toLowerCase().replace(/[^a-z]/g, "").slice(0, 5)).filter(prefix => prefix.length >= 5));

var lunHideKnownBotsEnabled = !(window.localStorage && localStorage.getItem("spkmod-hide-known-bots") === "false");
var lunViewClip = false;
var lunFirstPersonPitch = parseFloat((window.localStorage && localStorage.getItem("spkmod-fp-pitch")) || "0.5");
const LUN_DEFAULT_MAX_ZOOM = 90;
const LUN_MAX_ZOOM_LIMIT = 90;
const LUN_VANILLA_MAX_ZOOM = 12;
function isHideSeekMinigameActive() {
	try {
		const gs = typeof gameState !== "undefined" ? gameState : window.gameState;
		if (gs?.currentMinigame?.gameKey === "hide_seek") return true;
		if (typeof gs?.parts?.minigameHideSeek?.isHideSeekActive === "function" && gs.parts.minigameHideSeek.isHideSeekActive()) return true;
		if (gs?.visualZoneId === 915) return true;
		if (typeof gs?.zoneId === "number" && (gs.zoneId === 915 || (gs.zoneId % 10000) === 915)) return true;
		if (typeof document !== "undefined" && document.body?.classList?.contains("sr-minigame-hideseek")) return true;
	} catch (_) {}
	return false;
}
window.spkmodIsHideSeekActive = isHideSeekMinigameActive;
function isFakePumpkinMinigameActive() {
	try {
		const gs = typeof gameState !== "undefined" ? gameState : window.gameState;
		if (gs?.currentMinigame?.gameKey === "pumpkin") return true;
		if (gs?.visualZoneId === 2723 || gs?.visualZoneId === 900) return true;
		if (typeof gs?.zoneId === "number") {
			const modZone = gs.zoneId % 10000;
			if (gs.zoneId === 2723 || modZone === 2723 || gs.zoneId === 900 || modZone === 900) return true;
		}
	} catch (_) {}
	return false;
}
window.spkmodIsFakePumpkinActive = isFakePumpkinMinigameActive;
function isAnyMinigameZoneActive() {
	try {
		if (isHideSeekMinigameActive() || isFakePumpkinMinigameActive()) return true;
		const gs = typeof gameState !== "undefined" ? gameState : window.gameState;
		if (gs) {
			if (typeof gs.isInMinigame === "function" && gs.isInMinigame()) return true;
			if (gs.currentMinigame || gs.minigame || gs.inMinigame) return true;
			if (gs.selfMinigameRing && gs.selfMinigameRing.visible === true) return true;
			if (typeof gs.miningHost?.isActive === "function" && gs.miningHost.isActive()) return true;
			if (typeof gs.speakovHost?.isActive === "function" && gs.speakovHost.isActive()) return true;
			if (typeof gs.racingHost?.isActive === "function" && gs.racingHost.isActive()) return true;
			if (typeof gs.obstacleHost?.isActive === "function" && gs.obstacleHost.isActive()) return true;
			if (typeof gs.visualZoneId === "number" && ((gs.visualZoneId >= 900 && gs.visualZoneId <= 999) || gs.visualZoneId === 2723)) return true;
			if (typeof gs.zoneId === "number") {
				const modZone = gs.zoneId % 10000;
				if ((gs.zoneId >= 900 && gs.zoneId <= 999) || (modZone >= 900 && modZone <= 999) || gs.zoneId === 2723 || modZone === 2723) return true;
			}
		}
		if (typeof document !== "undefined" && document.body?.classList?.contains("sr-minigame-active")) return true;
	} catch (_) {}
	return false;
}
window.spkmodIsAnyMinigameZoneActive = isAnyMinigameZoneActive;
function isPvpSiegeMinigameActive() {
	try {
		const gs = typeof gameState !== "undefined" ? gameState : window.gameState;
		if (typeof gs?.parts?.pvp?.isArenaZone === "function" && gs.parts.pvp.isArenaZone()) return true;
		if (gs?.visualZoneId === 916) return true;
	} catch (_) {}
	return false;
}
window.spkmodIsPvpSiegeActive = isPvpSiegeMinigameActive;
var lunWheelZoomEnabled = (window.localStorage && localStorage.getItem("spkmod-wheel-zoom-enabled")) !== "false";
function parseLunMaxZoom(raw, fallback = LUN_DEFAULT_MAX_ZOOM) {
	const n = parseFloat(raw);
	if (!Number.isFinite(n)) return fallback;
	const minZoom = typeof window.LUN_MIN_ZOOM === "number" ? window.LUN_MIN_ZOOM : 3;
	return Math.round(Math.min(LUN_MAX_ZOOM_LIMIT, Math.max(minZoom, n)) * 100) / 100;
}
var lunMaxZoom = parseLunMaxZoom(window.localStorage && localStorage.getItem("spkmod-max-zoom"), LUN_DEFAULT_MAX_ZOOM);
window.LUN_MAX_ZOOM = lunMaxZoom;

function setWheelZoomEnabled(enabled) {
	lunWheelZoomEnabled = !!enabled;
	if (window.localStorage) localStorage.setItem("spkmod-wheel-zoom-enabled", lunWheelZoomEnabled ? "true" : "false");
	if (lunPanelElements.wheelZoomToggleInput) lunPanelElements.wheelZoomToggleInput.checked = lunWheelZoomEnabled;
}

function setMaxZoom(value) {
	lunMaxZoom = parseLunMaxZoom(value, LUN_DEFAULT_MAX_ZOOM);
	window.LUN_MAX_ZOOM = lunMaxZoom;
	if (window.localStorage) localStorage.setItem("spkmod-max-zoom", String(lunMaxZoom));
	if (lunPanelElements.maxZoomInput) lunPanelElements.maxZoomInput.value = String(lunMaxZoom);
	return lunMaxZoom;
}
var lunFollowTargetName = null;

var lunGmChatHighlightEnabled = (window.localStorage && localStorage.getItem("spkmod-gmchat-enabled")) === "true";
var lunMentionAlertEnabled = (window.localStorage && localStorage.getItem("spkmod-mention-enabled")) !== "false";

function setGmChatHighlightEnabled(enabled) {
	lunGmChatHighlightEnabled = !!enabled;
	if (window.localStorage) localStorage.setItem("spkmod-gmchat-enabled", lunGmChatHighlightEnabled ? "true" : "false");
}

function setMentionAlertEnabled(enabled) {
	lunMentionAlertEnabled = !!enabled;
	if (window.localStorage) localStorage.setItem("spkmod-mention-enabled", lunMentionAlertEnabled ? "true" : "false");
}

var lunMentionPingEnabled = (window.localStorage && localStorage.getItem("spkmod-mention-ping")) !== "false";
function setMentionPingEnabled(enabled) {
	lunMentionPingEnabled = !!enabled;
	if (window.localStorage) localStorage.setItem("spkmod-mention-ping", lunMentionPingEnabled ? "true" : "false");
}

let _activePingAudio = null;
function playPingSound() {
    if (!lunMentionPingEnabled) return;
    try {
        _activePingAudio = new window.Audio("https://speakirpg.overture.io.kr/audio/voice/speaki/No.mp3");
        _activePingAudio.dataset.spkmodNotificationAudio = "";
        _activePingAudio.volume = 0.6;
        _activePingAudio.play().catch(e => {
            console.warn("[SpeakiMod+] Failed to play ping sound", e);
        });
    } catch (e) {}
}

function setHideKnownBotsEnabled(enabled) {
	lunHideKnownBotsEnabled = !!enabled;
	if (window.localStorage) localStorage.setItem("spkmod-hide-known-bots", lunHideKnownBotsEnabled ? "true" : "false");
	if (lunPanelElements.hideKnownBotsToggleInput) lunPanelElements.hideKnownBotsToggleInput.checked = lunHideKnownBotsEnabled;
	updateKnownBotVisibility();
}

const SPKMOD_AUTO_BANNED_BOTS_KEY = "spkmod-auto-banned-bots";
var lunAutoBannedLevel1s = new Set();
var lunLocalPendingBots = new Set();
var lunActiveBotWaveMinId = Infinity;
let lunBotSyncInFlight = false;
let lunPendingBotReportQueue = null;

function enqueuePendingBotReport(newBotNames, removeNames, allowPromoteCheck) {
	if (!lunPendingBotReportQueue) {
		lunPendingBotReportQueue = {
			bots: [],
			removeNames: new Set(),
			allowPromoteCheck: Boolean(allowPromoteCheck)
		};
	} else if (allowPromoteCheck) {
		lunPendingBotReportQueue.allowPromoteCheck = true;
	}
	if (Array.isArray(newBotNames)) {
		for (const item of newBotNames) lunPendingBotReportQueue.bots.push(item);
	}
	if (Array.isArray(removeNames)) {
		for (const name of removeNames) {
			if (typeof name === "string" && name.trim()) {
				lunPendingBotReportQueue.removeNames.add(name.trim().toLocaleLowerCase());
			}
		}
	}
}


function loadAutoBannedBotsFromStorage() {
	if (!window.localStorage) return;
	try {
		const raw = localStorage.getItem(SPKMOD_AUTO_BANNED_BOTS_KEY);
		if (!raw) return;
		const parsed = JSON.parse(raw);
		if (!Array.isArray(parsed)) return;
		for (const item of parsed) {
			if (typeof item !== "string") continue;
			const lower = item.trim().toLocaleLowerCase();
			if (lower && !lunKnownBotNameSet.has(lower)) {
				lunAutoBannedLevel1s.add(lower);
			}
		}
	} catch (_) {}
}

function saveAutoBannedBotsToStorage() {
	if (!window.localStorage) return;
	try {
		localStorage.setItem(SPKMOD_AUTO_BANNED_BOTS_KEY, JSON.stringify([...lunAutoBannedLevel1s]));
	} catch (_) {}
}

loadAutoBannedBotsFromStorage();

function getBotReporterAuth() {
	const username = (typeof gameState !== "undefined" && gameState)
		? String(gameState.myPlayerName || gameState.myStat?.name || "").trim()
		: "";
	const playerId = (typeof gameState !== "undefined" && gameState && gameState.myPlayerId != null)
		? String(gameState.myPlayerId).trim()
		: "";
	const level = (typeof gameState !== "undefined" && gameState && gameState.myStat && typeof gameState.myStat.level === "number")
		? gameState.myStat.level
		: Number(gameState?.myStat?.level || 0);
	const authorized = Boolean(username && username !== "Anonymous" && playerId && Number.isFinite(level) && level >= 5);
	return { authorized, username, playerId, level };
}

function applyServerBotList(serverBots, allowPromoteCheck = true) {
	if (!Array.isArray(serverBots)) return;
	const nextSet = new Set();
	for (const name of serverBots) {
		if (typeof name !== "string") continue;
		const lower = name.trim().toLocaleLowerCase();
		if (lower && !lunKnownBotNameSet.has(lower)) {
			nextSet.add(lower);
		}
	}
	for (const pending of lunLocalPendingBots) {
		if (!lunKnownBotNameSet.has(pending)) {
			nextSet.add(pending);
		}
	}
	lunAutoBannedLevel1s = nextSet;
	saveAutoBannedBotsToStorage();

	if (allowPromoteCheck && typeof gameState !== "undefined" && gameState?.remotePlayers?.remotePlayers instanceof Map) {
		const promoted = [];
		for (const player of gameState.remotePlayers.remotePlayers.values()) {
			const lower = (player?.info?.name || "").trim().toLocaleLowerCase();
			const lvl = Number(player?.info?.level || 0);
			if (lower && lvl >= 2 && !lunKnownBotNameSet.has(lower) && lunAutoBannedLevel1s.has(lower)) {
				lunAutoBannedLevel1s.delete(lower);
				lunLocalPendingBots.delete(lower);
				promoted.push(lower);
			}
		}
		if (promoted.length > 0) {
			saveAutoBannedBotsToStorage();
			reportBotsToServer([], promoted, false);
		}
	}

	if (typeof updateKnownBotVisibility === "function") {
		updateKnownBotVisibility();
	}
}

let _spkmodBotsListEtag = "";

async function fetchRemoteBotList() {
	if (lunBotSyncInFlight) return;
	if (window.spkmodServerHealth && !window.spkmodServerHealth.isAvailable()) return;
	lunBotSyncInFlight = true;
	try {
		const safeFetch = window.spkmodSafeFetch || window.fetch;
		const headers = _spkmodBotsListEtag ? { "If-None-Match": _spkmodBotsListEtag } : {};
		const res = await safeFetch(`${SPKMOD_SERVER_URL}/api/bots/list`, { headers }, 5000);
		if (res.status === 304) {
			if (window.spkmodServerHealth) window.spkmodServerHealth.recordSuccess();
			return;
		}
		if (!res.ok) throw new Error(`HTTP ${res.status}`);
		const et = res.headers && typeof res.headers.get === "function" ? res.headers.get("etag") : "";
		if (et) _spkmodBotsListEtag = et;
		const data = await res.json();
		if (window.spkmodServerHealth) window.spkmodServerHealth.recordSuccess();
		if (data && data.success && Array.isArray(data.bots)) {
			applyServerBotList(data.bots, true);
		}
	} catch (_) {
		if (window.spkmodServerHealth) window.spkmodServerHealth.recordFailure();
	} finally {
		lunBotSyncInFlight = false;
	}
}

async function reportBotsToServer(newBotNames = [], removeNames = [], allowPromoteCheck = true) {
	const auth = getBotReporterAuth();
	if (!auth.authorized) {
		fetchRemoteBotList();
		return;
	}
	if (window.spkmodServerHealth && !window.spkmodServerHealth.isAvailable()) return;
	if (lunBotSyncInFlight) {
		enqueuePendingBotReport(newBotNames, removeNames, allowPromoteCheck);
		return;
	}

	lunBotSyncInFlight = true;
	try {
		const safeFetch = window.spkmodSafeFetch || window.fetch;
		const res = await safeFetch(`${SPKMOD_SERVER_URL}/api/bots/report`, {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({
				username: auth.username,
				playerId: auth.playerId,
				level: auth.level,
				bots: newBotNames,
				removeNames
			})
		}, 5000);
		if (!res.ok) throw new Error(`HTTP ${res.status}`);
		const data = await res.json();
		if (window.spkmodServerHealth) window.spkmodServerHealth.recordSuccess();
		if (data && data.success) {
			if (Array.isArray(newBotNames)) {
				for (const item of newBotNames) {
					const rawName = (item && typeof item === "object") ? item.name : item;
					if (typeof rawName === "string") {
						lunLocalPendingBots.delete(rawName.trim().toLocaleLowerCase());
					}
				}
			}
			if (Array.isArray(data.bots)) {
				applyServerBotList(data.bots, allowPromoteCheck);
			}
		}
	} catch (_) {
		if (window.spkmodServerHealth) window.spkmodServerHealth.recordFailure();
	} finally {
		lunBotSyncInFlight = false;
		if (lunPendingBotReportQueue) {
			const queued = lunPendingBotReportQueue;
			lunPendingBotReportQueue = null;
			setTimeout(() => {
				reportBotsToServer(queued.bots, [...queued.removeNames], queued.allowPromoteCheck);
			}, 3100);
		}
	}
}

setTimeout(() => {
	if (typeof fetchRemoteBotList === "function") {
		fetchRemoteBotList();
	}
}, 3000);

function isKnownBotName(name, level, accountId) {
	if (typeof name !== "string") return false;
	const normalizedName = name.trim();
	const lowerName = normalizedName.toLocaleLowerCase();
	
	let isBot = false;
	const parsedLevel = typeof level === "number" ? level : parseInt(level);
	
	if (lunKnownBotNameSet.has(lowerName)) {
		isBot = true;
	} else if (!isNaN(parsedLevel)) {
		if (parsedLevel === 1 && lunAutoBannedLevel1s.has(lowerName)) {
			isBot = true;
		}
		if (!isBot && parsedLevel <= 2) {
			if (/^[Il]{6,10}[0-9]{2}$/.test(normalizedName)) isBot = true;
			if (/^[O0]{6,10}[0-9]{2}$/.test(normalizedName)) isBot = true;
		}
		if (!isBot && parsedLevel === 1) {
			if (lowerName.includes("spk") || lowerName.includes("스핔이")) isBot = true;
			else if (/^[a-z]+\d+[a-z]+\d+$/i.test(normalizedName)) isBot = true;
			else if (/^\d+[a-z]+\d+$/i.test(normalizedName)) isBot = true;
			else if (/^\d+[a-z]+\d+[a-z]+$/i.test(normalizedName)) isBot = true;
			else if (/^\d{1,2}[a-z]+$/i.test(normalizedName)) isBot = true;
			else if (/^[a-z]+\d{1,2}[a-z]+$/i.test(normalizedName)) isBot = true;
			else if (/^\d+[a-z]+\d+[a-z]+\d+$/i.test(normalizedName)) isBot = true;
		}
	}
	
	const accountIdNum = parseInt(accountId) || 0;
	
	if (isBot) {
		if (accountIdNum > 0) {
			lunActiveBotWaveMinId = Math.min(lunActiveBotWaveMinId, accountIdNum);
		}
		return true;
	}
	
	// Dynamic Strict Net with Prefix Matching
	if (accountIdNum > 0 && accountIdNum >= lunActiveBotWaveMinId && parsedLevel === 1) {
		const letters = lowerName.replace(/[^a-z]/g, '');
		let isLooseMatch = false;
		for (const prefix of lunKnownBotPrefixSet) {
			if (letters.startsWith(prefix)) {
				isLooseMatch = true;
				break;
			}
		}
		if (isLooseMatch) {
			return true;
		}
	}
	
	return false;
}

var lunSpkAuthToken = "";
var cachedBlockedNames = new Set();
var cachedBlockIds = new Map();

let legacyBlockedNamesCache = null;
let spkmodBlockNameCounts = new Map();
let spkmodBlockOrphanNames = new Set();
let spkmodBlocklistSnapshotSignature = null;
let spkmodBlocklistInFlight = null;
let spkmodBlocklistInFlightToken = "";
let spkmodBlocklistRequestVersion = 0;
let spkmodBlocklistFetchTimer = null;

function getLegacyBlockedNamesCache() {
    if (legacyBlockedNamesCache instanceof Set) {
        return legacyBlockedNamesCache;
    }

    const names = new Set();

    try {
        const stored = JSON.parse(localStorage.getItem("sr1_blocked_players") || "[]");

        if (Array.isArray(stored)) {
            for (const name of stored) {
                if (typeof name !== "string") continue;

                const clean = name.trim().toLocaleLowerCase();

                if (clean) names.add(clean);
            }
        }
    } catch (_) {}

    legacyBlockedNamesCache = names;

    return legacyBlockedNamesCache;
}

function normalizeBlockedNickname(name) {
    if (typeof name !== "string") return "";

    return name.trim().toLocaleLowerCase();
}

function spkmodAdjustBlockedNameCount(name, delta) {
    const next = (spkmodBlockNameCounts.get(name) || 0) + delta;

    if (next <= 0) {
        spkmodBlockNameCounts.delete(name);
        cachedBlockedNames.delete(name);
    } else {
        spkmodBlockNameCounts.set(name, next);
        cachedBlockedNames.add(name);
    }
}

function spkmodApplyBlocklistSnapshot(blocks) {
    const nextIds = new Map();
    const nextOrphans = new Set();

    for (const block of blocks) {
        const nickname = normalizeBlockedNickname(block?.nickname);

        if (!nickname) continue;

        if (block.blockId == null) {
            nextOrphans.add(nickname);
        } else {
            nextIds.set(String(block.blockId), nickname);
        }
    }

    const nextCounts = new Map();

    for (const nickname of nextIds.values()) {
        nextCounts.set(nickname, (nextCounts.get(nickname) || 0) + 1);
    }

    for (const nickname of nextOrphans) {
        nextCounts.set(nickname, (nextCounts.get(nickname) || 0) + 1);
    }

    const signature = JSON.stringify({
        ids: [...nextIds.entries()].sort((a, b) => a[0].localeCompare(b[0])),
        orphans: [...nextOrphans].sort()
    });

    if (signature === spkmodBlocklistSnapshotSignature) {
        return false;
    }

    cachedBlockIds.clear();
    cachedBlockedNames.clear();

    for (const [id, nickname] of nextIds) {
        cachedBlockIds.set(id, nickname);
    }

    for (const nickname of nextCounts.keys()) {
        cachedBlockedNames.add(nickname);
    }

    spkmodBlockNameCounts = nextCounts;
    spkmodBlockOrphanNames = nextOrphans;
    spkmodBlocklistSnapshotSignature = signature;

    updateKnownBotVisibility();

    return true;
}

function spkmodApplyBlocklistEntry(entry) {
    const nickname = normalizeBlockedNickname(entry?.nickname);

    if (!nickname) return false;

    if (entry.blockId == null) {
        if (spkmodBlockOrphanNames.has(nickname)) return false;

        spkmodBlockOrphanNames.add(nickname);
        spkmodAdjustBlockedNameCount(nickname, 1);
    } else {
        const id = String(entry.blockId);
        const oldName = cachedBlockIds.get(id);

        if (oldName === nickname) return false;

        if (oldName) {
            spkmodAdjustBlockedNameCount(oldName, -1);
        }

        cachedBlockIds.set(id, nickname);
        spkmodAdjustBlockedNameCount(nickname, 1);
    }

    spkmodBlocklistSnapshotSignature = null;
    updateKnownBotVisibility();

    return true;
}

function spkmodApplyBlocklistPayload(data) {
    if (Array.isArray(data?.blocks)) {
        return spkmodApplyBlocklistSnapshot(data.blocks);
    }

    if (typeof data?.nickname === "string") {
        return spkmodApplyBlocklistEntry(data);
    }

    return false;
}

function spkmodDeleteBlocklistEntry(blockId) {
    const id = String(blockId);
    const nickname = cachedBlockIds.get(id);

    if (!nickname) {
        scheduleSpkmodBlocklistFetch();
        return;
    }

    cachedBlockIds.delete(id);
    spkmodAdjustBlockedNameCount(nickname, -1);

    spkmodBlocklistSnapshotSignature = null;
    updateKnownBotVisibility();
}

function scheduleSpkmodBlocklistFetch(delay = 100) {
    if (spkmodBlocklistFetchTimer !== null) return;

    spkmodBlocklistFetchTimer = setTimeout(() => {
        spkmodBlocklistFetchTimer = null;
        spkmodFetchBlocklist();
    }, delay);
}

async function spkmodFetchBlocklist() {
    const token = lunSpkAuthToken;

    if (!token) {
        scheduleSpkmodBlocklistFetch(1000);
        return;
    }

    if (spkmodBlocklistInFlight && spkmodBlocklistInFlightToken === token) {
        return spkmodBlocklistInFlight;
    }

    const version = ++spkmodBlocklistRequestVersion;

    const request = (async () => {
        try {
            const apiUrl = (typeof window.lunActiveApiEndpoint !== "undefined" ? window.lunActiveApiEndpoint : "https://sr1.overture.io.kr") + "/api/block";

            const res = await lunBlocklistFetchOrig.call(window, apiUrl, {
                method: "GET",
                cache: "no-store",
                headers: {
                    Authorization: token
                }
            });

            if (!res.ok) return;

            const data = await res.json();

            if (version !== spkmodBlocklistRequestVersion || token !== lunSpkAuthToken) {
                return;
            }

            spkmodApplyBlocklistPayload(data);
        } catch (e) {
            console.warn("[SpeakiMod+] Failed to fetch native blocklist:", e);
        }
    })();

    spkmodBlocklistInFlight = request;
    spkmodBlocklistInFlightToken = token;

    try {
        return await request;
    } finally {
        if (spkmodBlocklistInFlight === request) {
            spkmodBlocklistInFlight = null;
            spkmodBlocklistInFlightToken = "";
        }
    }
}

// Run it once on load
// Intercept window.fetch
const lunBlocklistFetchOrig = window.fetch;

window.fetch = async function(...args) {
    try {
        let auth = "";
        if (args[1] && args[1].headers && args[1].headers.Authorization) auth = args[1].headers.Authorization;
        else if (args[1] && args[1].headers && typeof args[1].headers.get === 'function') auth = args[1].headers.get('Authorization') || "";
        else if (args[0] && args[0].headers && typeof args[0].headers.get === 'function') auth = args[0].headers.get('Authorization') || "";
		
		if (auth && auth.startsWith("Bearer ") && lunSpkAuthToken !== auth) {
			lunSpkAuthToken = auth;
			spkmodBlocklistRequestVersion++;
			scheduleSpkmodBlocklistFetch(100);
		}
    } catch(e) {}

    const response = await lunBlocklistFetchOrig.apply(this, args);

    try {
		if (response.ok) {
			const url = typeof args[0] === 'string' ? args[0] : (args[0]?.url || '');
			let method = 'GET';
			if (args[1] && args[1].method) method = args[1].method;
			else if (args[0] && args[0].method) method = args[0].method;
			method = method.toUpperCase();
			const blockDeleteMatch = url.match(/\/api\/block\/([^/?#]+)\/?(?:[?#]|$)/);
			const friendDeleteMatch = url.match(/\/api\/friend\/([^/?#]+)\/?$/);
			
			if (method === "DELETE" && blockDeleteMatch) {
				const blockId = decodeURIComponent(blockDeleteMatch[1]);
				spkmodDeleteBlocklistEntry(blockId);
			}
			else if (url.includes("/api/block") && !blockDeleteMatch) {
				response.clone().json().then(spkmodApplyBlocklistPayload).catch(() => {});
			}
		    else if (url.includes('/api/friend/list')) {
			    try {
				    const data = await response.clone().json();
				    replaceFriendNicknames(data);
			    } catch (_) {}
		    }
		    else if (method === "DELETE" && friendDeleteMatch) {
			    const friendshipId = decodeURIComponent(friendDeleteMatch[1]);
			    const deletedNickname = lunFriendshipNicknamesById.get(friendshipId);
			    if (deletedNickname) {
				    lunFriendNicknames.delete(deletedNickname);
				    lunFriendshipNicknamesById.delete(friendshipId);
				    try {
					    localStorage.setItem("spkmod-friend-cache", JSON.stringify([...lunFriendNicknames]));
				    } catch (_) {}
				    if (lunNametagMode === 2) refreshAllNametags();
			    }
		    }
	    }
    } catch (e) {}

    return response;
};

// Intercept XMLHttpRequest
const origOpen = XMLHttpRequest.prototype.open;
XMLHttpRequest.prototype.open = function(method, url) {
    this._spkUrl = url;
	this._spkMethod = String(method || 'GET').toUpperCase();
    return origOpen.apply(this, arguments);
};
const origSetReqHeader = XMLHttpRequest.prototype.setRequestHeader;
XMLHttpRequest.prototype.setRequestHeader = function(header, value) {
    if (header.toLowerCase() === "authorization" && value && value.startsWith("Bearer ") && lunSpkAuthToken !== value) {
		lunSpkAuthToken = value;
        spkmodBlocklistRequestVersion++;
        scheduleSpkmodBlocklistFetch(100);
    }
    return origSetReqHeader.apply(this, arguments);
};
const origSend = XMLHttpRequest.prototype.send;
XMLHttpRequest.prototype.send = function() {
    this.addEventListener('load', function() {
        if (this.status >= 200 && this.status < 300 && this._spkUrl && typeof this._spkUrl === 'string' && this._spkUrl.includes('/api/block')) {
			try {
				const blockDeleteMatch = this._spkUrl.match(/\/api\/block\/([^/?#]+)\/?(?:[?#]|$)/);
				if (this._spkMethod === "DELETE" && blockDeleteMatch) {
					const blockId = decodeURIComponent(blockDeleteMatch[1]);
					spkmodDeleteBlocklistEntry(blockId);
				}
				else if (!blockDeleteMatch) {
					const data = JSON.parse(this.responseText);
					spkmodApplyBlocklistPayload(data);
				}
            } catch (_) {}
        }
    });
    return origSend.apply(this, arguments);
};

function isBlockedUser(name) {
    if (typeof name !== "string") return false;

    const clean = name.trim().toLocaleLowerCase();

    if (!clean) return false;

    return cachedBlockedNames.has(clean) || getLegacyBlockedNamesCache().has(clean);
}

window.addEventListener("storage", e => {
    if (e.key !== "sr1_blocked_players") return;

    legacyBlockedNamesCache = null;
    updateKnownBotVisibility();
});

let spkmodVisibilityFlushQueued = false;

function updateKnownBotVisibility() {
    if (spkmodVisibilityFlushQueued) return;

    spkmodVisibilityFlushQueued = true;

    const flush = () => {
        spkmodVisibilityFlushQueued = false;
        spkmodApplyKnownBotVisibility();
    };

    if (typeof queueMicrotask === "function") {
        queueMicrotask(flush);
    } else {
        Promise.resolve().then(flush);
    }
}

var spkmodFpsPlayerLimit = (typeof window !== "undefined" && window.localStorage && localStorage.getItem("spkmod-fps-player-limit")) || "all";
var spkmodFpsSnowmanMode = (typeof window !== "undefined" && window.localStorage && localStorage.getItem("spkmod-fps-snowman-mode")) || "normal";
var spkmodFpsDprCap = (typeof window !== "undefined" && window.localStorage && localStorage.getItem("spkmod-fps-dpr-cap")) || "auto";
var spkmodFpsExtremeFx = (typeof window !== "undefined" && window.localStorage && localStorage.getItem("spkmod-fps-extreme-fx")) === "true";
const SPKMOD_FPS_PLAYER_LIMIT_CFG = {
    "35": { maxCount: 35, maxDistSq: 35 * 35 },
    "20": { maxCount: 20, maxDistSq: 25 * 25 },
    "10": { maxCount: 10, maxDistSq: 15 * 15 },
    "5":  { maxCount: 5,  maxDistSq: 12 * 12 },
    "0":  { maxCount: 0,  maxDistSq: 0 }
};
let _spkmodFpsBoostTimer = null;
let _spkmodDprProbeTimer = null;
let _spkmodDprWasCustom = false;

function spkmodApplySnowmanFpsMode() {
    const gs = typeof gameState !== "undefined" ? gameState : (typeof window !== "undefined" ? window.gameState : null);
    const sp = gs?.snowPiles || gs?.parts?.snow?.snowPiles;
    if (!sp || !sp.pilesRoot) return;
    if (spkmodFpsSnowmanMode === "hidden") {
        if (sp.pilesRoot.visible !== false) sp.pilesRoot.visible = false;
        sp.__spkmodFpsHidden = true;
        return;
    }
    if (sp.__spkmodFpsHidden) {
        sp.pilesRoot.visible = true;
        sp.__spkmodFpsHidden = false;
    }
    if (!(sp.piles instanceof Map)) return;
    if (spkmodFpsSnowmanMode === "near") {
        const pc = gs?.playerContainer?.position;
        for (const pile of sp.piles.values()) {
            const far = pc ? ((pile.x - pc.x) * (pile.x - pc.x) + (pile.z - pc.z) * (pile.z - pc.z) > 20 * 20) : false;
            if (far) {
                if (pile.fineGroup && pile.fineGroup.visible !== false) pile.fineGroup.visible = false;
                if (pile.coarseGroup && pile.coarseGroup.visible !== false) pile.coarseGroup.visible = false;
                pile.__spkmodFpsCulled = true;
            } else if (pile.__spkmodFpsCulled) {
                if (pile.fineGroup) pile.fineGroup.visible = true;
                else if (pile.coarseGroup) pile.coarseGroup.visible = true;
                pile.__spkmodFpsCulled = false;
            }
        }
    } else {
        for (const pile of sp.piles.values()) {
            if (pile.__spkmodFpsCulled) {
                if (pile.fineGroup) pile.fineGroup.visible = true;
                else if (pile.coarseGroup) pile.coarseGroup.visible = true;
                pile.__spkmodFpsCulled = false;
            }
        }
    }
}

function spkmodCaptureAndApplyDpr(renderer) {
    if (!renderer || typeof renderer.setPixelRatio !== "function") return;
    window.__spkmodCapturedRenderer = renderer;
    const isAuto = spkmodFpsDprCap === "auto";
    if (isAuto && !_spkmodDprWasCustom) return;
    const target = isAuto ? Math.min(window.devicePixelRatio || 1, 2) : Math.max(0.5, Math.min(2, Number(spkmodFpsDprCap) || 1));
    _spkmodDprWasCustom = !isAuto;
    try {
        const cur = typeof renderer.getPixelRatio === "function" ? renderer.getPixelRatio() : NaN;
        if (!Number.isFinite(cur) || Math.abs(cur - target) > 0.01) {
            renderer.setPixelRatio(target);
            const el = renderer.domElement;
            const w = (el && el.clientWidth) || window.innerWidth;
            const h = (el && el.clientHeight) || window.innerHeight;
            if (typeof renderer.setSize === "function" && w > 0 && h > 0) {
                renderer.setSize(w, h, false);
            }
        }
    } catch (_) {}
}

function spkmodApplyDprCap() {
    if (typeof window === "undefined") return;
    let shaderRenderer = null;
    try { shaderRenderer = (typeof spkmodShaderRuntime !== "undefined" && spkmodShaderRuntime && spkmodShaderRuntime.renderer) || null; } catch (_) {}
    const known = window.__spkmodCapturedRenderer || shaderRenderer;
    if (known) {
        spkmodCaptureAndApplyDpr(known);
        return;
    }
    if (spkmodFpsDprCap === "auto" || _spkmodDprProbeTimer) return;
    let tries = 0;
    _spkmodDprProbeTimer = setInterval(() => {
        tries++;
        const gs = typeof gameState !== "undefined" ? gameState : window.gameState;
        const sc = gs && gs.scene;
        if (sc) {
            clearInterval(_spkmodDprProbeTimer);
            _spkmodDprProbeTimer = null;
            const prevAfter = sc.onAfterRender;
            const probe = function(r) {
                if (typeof prevAfter === "function") {
                    try { prevAfter.apply(this, arguments); } catch (_) {}
                }
                if (sc.onAfterRender === probe) sc.onAfterRender = prevAfter;
                if (r && typeof r.setPixelRatio === "function") spkmodCaptureAndApplyDpr(r);
            };
            probe.__spkmodPrevAfter = prevAfter;
            sc.onAfterRender = probe;
        } else if (tries > 120) {
            clearInterval(_spkmodDprProbeTimer);
            _spkmodDprProbeTimer = null;
        }
    }, 250);
}

function spkmodApplyExtremeFx() {
    const gs = typeof gameState !== "undefined" ? gameState : (typeof window !== "undefined" ? window.gameState : null);
    let shaderRenderer = null;
    try { shaderRenderer = (typeof spkmodShaderRuntime !== "undefined" && spkmodShaderRuntime && spkmodShaderRuntime.renderer) || null; } catch (_) {}
    const r = (typeof window !== "undefined" && window.__spkmodCapturedRenderer) || shaderRenderer;
    if (r && r.shadowMap) {
        if (spkmodFpsExtremeFx) {
            if (r.__spkmodOrigShadowEnabled === undefined) r.__spkmodOrigShadowEnabled = r.shadowMap.enabled;
            if (r.shadowMap.enabled !== false) r.shadowMap.enabled = false;
        } else if (r.__spkmodOrigShadowEnabled !== undefined) {
            r.shadowMap.enabled = r.__spkmodOrigShadowEnabled;
            delete r.__spkmodOrigShadowEnabled;
        }
    }
    const sc = gs && gs.scene;
    if (!sc || typeof sc.traverse !== "function") return;
    if (spkmodFpsExtremeFx) {
        sc.traverse(obj => {
            if (!obj || !obj.visible) return;
            const n = obj.name || "";
            if (obj.isPoints || n === "spkmod_snowplane" || n === "spkmod_orb" || n === "spkmod_orbglow") {
                obj.visible = false;
                obj.__spkmodExtremeHidden = true;
            }
        });
    } else {
        sc.traverse(obj => {
            if (obj && obj.__spkmodExtremeHidden) {
                obj.visible = true;
                delete obj.__spkmodExtremeHidden;
            }
        });
    }
}

function spkmodSyncFpsBoostTimer() {
    const needTimer = spkmodFpsPlayerLimit !== "all" || spkmodFpsSnowmanMode !== "normal" || spkmodFpsExtremeFx;
    if (needTimer && !_spkmodFpsBoostTimer) {
        _spkmodFpsBoostTimer = setInterval(() => {
            if (document.hidden) return;
            try {
                if (spkmodFpsPlayerLimit !== "all") spkmodApplyKnownBotVisibility();
                if (spkmodFpsSnowmanMode !== "normal") spkmodApplySnowmanFpsMode();
                if (spkmodFpsExtremeFx) spkmodApplyExtremeFx();
            } catch (_) {}
        }, 450);
    } else if (!needTimer && _spkmodFpsBoostTimer) {
        clearInterval(_spkmodFpsBoostTimer);
        _spkmodFpsBoostTimer = null;
    }
}

const SPKMOD_FPS_PRESETS = {
    off:     { playerLimit: "all", snowmanMode: "normal", dprCap: "auto", extremeFx: false },
    low:     { playerLimit: "35",  snowmanMode: "near",   dprCap: "1.0",  extremeFx: false },
    mid:     { playerLimit: "20",  snowmanMode: "near",   dprCap: "0.85", extremeFx: false },
    high:    { playerLimit: "10",  snowmanMode: "hidden", dprCap: "0.75", extremeFx: false },
    extreme: { playerLimit: "5",   snowmanMode: "hidden", dprCap: "0.65", extremeFx: true  }
};
const SPKMOD_FPS_PRESET_ORDER = ["off", "low", "mid", "high", "extreme"];
const SPKMOD_FPS_PRESET_META = {
    off:     ["fpsPresetOff",     "Off"],
    low:     ["fpsPresetLow",     "Low"],
    mid:     ["fpsPresetMid",     "Mid"],
    high:    ["fpsPresetHigh",    "High"],
    extreme: ["fpsPresetExtreme", "Extreme"],
    custom:  ["fpsPresetCustom",  "Custom"]
};

function spkmodDetectFpsPreset() {
    for (const name of SPKMOD_FPS_PRESET_ORDER) {
        const p = SPKMOD_FPS_PRESETS[name];
        if (spkmodFpsPlayerLimit === p.playerLimit && spkmodFpsSnowmanMode === p.snowmanMode && spkmodFpsDprCap === p.dprCap && !!spkmodFpsExtremeFx === !!p.extremeFx) {
            return name;
        }
    }
    return "custom";
}

function spkmodSyncFpsBoostUI() {
    const preset = spkmodDetectFpsPreset();
    const els = (typeof lunPanelElements !== "undefined" && lunPanelElements) ? lunPanelElements : null;
    if (els) {
        if (els.fpsPresetSelect && els.fpsPresetSelect.value !== preset) els.fpsPresetSelect.value = preset;
        if (els.fpsPlayerLimitSelect && els.fpsPlayerLimitSelect.value !== spkmodFpsPlayerLimit) els.fpsPlayerLimitSelect.value = spkmodFpsPlayerLimit;
        if (els.fpsSnowmanModeSelect && els.fpsSnowmanModeSelect.value !== spkmodFpsSnowmanMode) els.fpsSnowmanModeSelect.value = spkmodFpsSnowmanMode;
        if (els.fpsDprCapSelect && els.fpsDprCapSelect.value !== spkmodFpsDprCap) els.fpsDprCapSelect.value = spkmodFpsDprCap;
        if (els.fpsBoostHudBtn) {
            const meta = SPKMOD_FPS_PRESET_META[preset] || SPKMOD_FPS_PRESET_META.off;
            const prefix = typeof tCustom === "function" ? tCustom("fpsBoostBtnPrefix", "FPS Boost") : "FPS Boost";
            const label = typeof tCustom === "function" ? tCustom(meta[0], meta[1]) : meta[1];
            const txt = "⚡ " + prefix + ": " + label;
            if (typeof setText === "function") setText(els.fpsBoostHudBtn, txt);
            else els.fpsBoostHudBtn.innerText = txt;
            if (preset === "extreme") {
                els.fpsBoostHudBtn.style.background = "rgba(239, 68, 68, 0.28)";
                els.fpsBoostHudBtn.style.borderColor = "#f87171";
                els.fpsBoostHudBtn.style.color = "#fecaca";
            } else if (preset !== "off") {
                els.fpsBoostHudBtn.style.background = "rgba(250, 204, 21, 0.2)";
                els.fpsBoostHudBtn.style.borderColor = "#facc15";
                els.fpsBoostHudBtn.style.color = "#fde047";
            } else {
                els.fpsBoostHudBtn.style.background = "";
                els.fpsBoostHudBtn.style.borderColor = "";
                els.fpsBoostHudBtn.style.color = "";
            }
        }
    }
}
if (typeof window !== "undefined") window.spkmodSyncFpsBoostUI = spkmodSyncFpsBoostUI;

window.spkmodApplyFpsPreset = function(preset) {
    const p = SPKMOD_FPS_PRESETS[preset];
    if (!p) {
        spkmodSyncFpsBoostUI();
        return;
    }
    spkmodFpsPlayerLimit = p.playerLimit;
    spkmodFpsSnowmanMode = p.snowmanMode;
    spkmodFpsDprCap = p.dprCap;
    spkmodFpsExtremeFx = !!p.extremeFx;
    if (typeof window !== "undefined" && window.localStorage) {
        try {
            localStorage.setItem("spkmod-fps-player-limit", spkmodFpsPlayerLimit);
            localStorage.setItem("spkmod-fps-snowman-mode", spkmodFpsSnowmanMode);
            localStorage.setItem("spkmod-fps-dpr-cap", spkmodFpsDprCap);
            localStorage.setItem("spkmod-fps-extreme-fx", spkmodFpsExtremeFx ? "true" : "false");
            localStorage.setItem("spkmod-fps-preset", preset);
        } catch (_) {}
    }
    spkmodApplyKnownBotVisibility();
    spkmodApplySnowmanFpsMode();
    spkmodApplyDprCap();
    spkmodApplyExtremeFx();
    spkmodSyncFpsBoostTimer();
    spkmodSyncFpsBoostUI();
};

window.spkmodCycleFpsPreset = function() {
    const cur = spkmodDetectFpsPreset();
    const idx = SPKMOD_FPS_PRESET_ORDER.indexOf(cur);
    const next = idx >= 0 ? SPKMOD_FPS_PRESET_ORDER[(idx + 1) % SPKMOD_FPS_PRESET_ORDER.length] : "off";
    window.spkmodApplyFpsPreset(next);
};

window.spkmodSetFpsPlayerLimit = function(val) {
    spkmodFpsPlayerLimit = SPKMOD_FPS_PLAYER_LIMIT_CFG[val] ? String(val) : "all";
    if (typeof window !== "undefined" && window.localStorage) {
        try {
            localStorage.setItem("spkmod-fps-player-limit", spkmodFpsPlayerLimit);
            localStorage.setItem("spkmod-fps-preset", spkmodDetectFpsPreset());
        } catch (_) {}
    }
    spkmodApplyKnownBotVisibility();
    spkmodSyncFpsBoostTimer();
    spkmodSyncFpsBoostUI();
};

window.spkmodSetFpsSnowmanMode = function(val) {
    spkmodFpsSnowmanMode = (val === "near" || val === "hidden") ? val : "normal";
    if (typeof window !== "undefined" && window.localStorage) {
        try {
            localStorage.setItem("spkmod-fps-snowman-mode", spkmodFpsSnowmanMode);
            localStorage.setItem("spkmod-fps-preset", spkmodDetectFpsPreset());
        } catch (_) {}
    }
    spkmodApplySnowmanFpsMode();
    spkmodSyncFpsBoostTimer();
    spkmodSyncFpsBoostUI();
};

window.spkmodSetFpsDprCap = function(val) {
    spkmodFpsDprCap = (val === "1.0" || val === "0.85" || val === "0.75" || val === "0.65") ? val : "auto";
    if (typeof window !== "undefined" && window.localStorage) {
        try {
            localStorage.setItem("spkmod-fps-dpr-cap", spkmodFpsDprCap);
            localStorage.setItem("spkmod-fps-preset", spkmodDetectFpsPreset());
        } catch (_) {}
    }
    spkmodApplyDprCap();
    spkmodSyncFpsBoostUI();
};

if (typeof window !== "undefined") {
    let _spkmodDprResizeTimer = 0;
    window.addEventListener("resize", () => {
        if (spkmodFpsDprCap === "auto") return;
        clearTimeout(_spkmodDprResizeTimer);
        _spkmodDprResizeTimer = setTimeout(spkmodApplyDprCap, 120);
    });
    // Defer until the whole bundle has evaluated (later modules declare let/const used here).
    setTimeout(() => {
        try {
            if (spkmodFpsPlayerLimit !== "all" || spkmodFpsSnowmanMode !== "normal" || spkmodFpsExtremeFx) spkmodSyncFpsBoostTimer();
            if (spkmodFpsDprCap !== "auto") spkmodApplyDprCap();
            if (spkmodFpsExtremeFx) spkmodApplyExtremeFx();
        } catch (e) { console.warn("[SpeakiMod+] FPS Boost startup failed:", e); }
    }, 0);
}

function spkmodApplyKnownBotVisibility() {
    const remoteMap = gameState?.remotePlayers?.remotePlayers;

    if (!(remoteMap instanceof Map)) return;

    const crowdHiddenPlayers = new Set();
    const limitCfg = SPKMOD_FPS_PLAYER_LIMIT_CFG[spkmodFpsPlayerLimit];
    const myPos = gameState?.playerContainer?.position;
    if (limitCfg && myPos) {
        const eligible = [];
        for (const player of remoteMap.values()) {
            const container = player?.container;
            if (!container) continue;
            const name = player.info?.name;
            const accId = player.info?.userId || player.info?.id || player.info?.playerId;
            const isBot = lunHideKnownBotsEnabled && isKnownBotName(name, player.info?.level, accId);
            const isBlocked = isBlockedUser(name);
            const isWhitelisted = isSolitudeWhitelisted(name);
            const hideBySolitude = lunHideAllOtherPlayers && !isWhitelisted;
            if (hideBySolitude || isBot || isBlocked || isWhitelisted) continue;
            const pPos = container.position;
            const d2 = pPos ? ((pPos.x - myPos.x) * (pPos.x - myPos.x) + (pPos.z - myPos.z) * (pPos.z - myPos.z)) : 0;
            if (d2 > limitCfg.maxDistSq) {
                crowdHiddenPlayers.add(player);
            } else {
                eligible.push({ player, d2 });
            }
        }
        if (eligible.length > limitCfg.maxCount) {
            eligible.sort((a, b) => a.d2 - b.d2);
            for (let i = limitCfg.maxCount; i < eligible.length; i++) {
                crowdHiddenPlayers.add(eligible[i].player);
            }
        }
    }

    for (const player of remoteMap.values()) {
        const container = player?.container;

        if (!container) continue;

        const name = player.info?.name;
        const accId = player.info?.userId || player.info?.id || player.info?.playerId;

        const isBot = lunHideKnownBotsEnabled && isKnownBotName(name, player.info?.level, accId);
        const isBlocked = isBlockedUser(name);
        const isWhitelisted = isSolitudeWhitelisted(name);
        const hideBySolitude = lunHideAllOtherPlayers && !isWhitelisted;
        const visible = !(hideBySolitude || isBot || isBlocked || crowdHiddenPlayers.has(player));

        if (container.visible !== visible) {
            container.visible = visible;
        }
    }

    const applyCompanionVisibility = companionMap => {
        if (!(companionMap instanceof Map)) return;

        for (const [ownerId, companion] of companionMap) {
            const owner = remoteMap.get(ownerId) ?? remoteMap.get(Number(ownerId));
            const root = companion?.parts?.root;

            if (!root) continue;

            if (!owner?.info) {
                if (root.visible !== false) root.visible = false;
                continue;
            }

            const ownerName = owner.info.name;
            const ownerAccountId = owner.info.userId || owner.info.id || owner.info.playerId;
            const ownerIsBot = lunHideKnownBotsEnabled && isKnownBotName(ownerName, owner.info.level, ownerAccountId);
            const ownerIsBlocked = isBlockedUser(ownerName);
            const ownerIsWhitelisted = isSolitudeWhitelisted(ownerName);
            const hideOwnerBySolitude = lunHideAllOtherPlayers && !ownerIsWhitelisted;
            const visible = !(hideOwnerBySolitude || ownerIsBot || ownerIsBlocked || crowdHiddenPlayers.has(owner));

            if (root.visible !== visible) {
                root.visible = visible;
            }
        }
    };

    applyCompanionVisibility(gameState.remotePetRegistry?.pets);
    applyCompanionVisibility(gameState.remoteDroneCoreRegistry?.drones);
}

function spkmodHookVisibilityMap(map) {
    if (!(map instanceof Map) || map.__spkmodVisibilityHooked) return;

    map.__spkmodVisibilityHooked = true;

    const originalSet = map.set.bind(map);
    const originalDelete = map.delete.bind(map);
    const originalClear = map.clear.bind(map);

    map.set = function(key, value) {
        const result = originalSet(key, value);
        updateKnownBotVisibility();
        return result;
    };

    map.delete = function(key) {
        const result = originalDelete(key);

        if (result) updateKnownBotVisibility();

        return result;
    };

    map.clear = function() {
        const hadItems = this.size > 0;
        const result = originalClear();

        if (hadItems) updateKnownBotVisibility();

        return result;
    };
}

function isKnownBotContainer(container) {
	if (!container || !gameState?.remotePlayers?.remotePlayers) return false;
	
	let current = container;
	while (current) {
		for (const player of gameState.remotePlayers.remotePlayers.values()) {
			if (player?.container === current) return isKnownBotName(player.info?.name, player.info?.level);
		}
		current = current.parent;
	}
	return false;
}

function isBlockedUserContainer(container) {
	if (!container || !gameState?.remotePlayers?.remotePlayers) return false;
	
	let current = container;
	while (current) {
		for (const player of gameState.remotePlayers.remotePlayers.values()) {
			if (player?.container === current) return isBlockedUser(player.info?.name);
		}
		current = current.parent;
	}
	return false;
}

function isKnownBotBubbleSource(source) {
	if (!source || !gameState?.remotePlayers?.remotePlayers) return false;
	if (isKnownBotContainer(source) || isKnownBotContainer(source.container)) return true;
	if (isKnownBotName(source.info?.name, source.info?.level, source.info?.userId || source.info?.id || source.info?.playerId)) return true;
	if (isKnownBotName(source.name, source.level, source.userId || source.id || source.playerId)) return true;

	for (const player of gameState.remotePlayers.remotePlayers.values()) {
		const playerInfo = player?.info;
		if (playerInfo && (source === playerInfo.playerId || source === playerInfo.id || source === playerInfo.userId)) {
			return isKnownBotName(playerInfo.name, playerInfo.level, playerInfo.userId || playerInfo.id || playerInfo.playerId);
		}
	}
	return false;
}

function isBlockedUserBubbleSource(source) {
	if (!source || !gameState?.remotePlayers?.remotePlayers) return false;
	if (isBlockedUserContainer(source) || isBlockedUserContainer(source.container)) return true;
	if (isBlockedUser(source.info?.name)) return true;
	if (isBlockedUser(source.name)) return true;

	for (const player of gameState.remotePlayers.remotePlayers.values()) {
		const playerInfo = player?.info;
		if (playerInfo && (source === playerInfo.playerId || source === playerInfo.id || source === playerInfo.userId)) {
			return isBlockedUser(playerInfo.name);
		}
	}
	return false;
}

function isSolitudeWhitelistedContainer(container) {
	if (!container || !gameState?.remotePlayers?.remotePlayers || typeof isSolitudeWhitelisted !== "function") return false;
	let current = container;
	while (current) {
		for (const player of gameState.remotePlayers.remotePlayers.values()) {
			if (player?.container === current) return isSolitudeWhitelisted(player.info?.name);
		}
		current = current.parent;
	}
	return false;
}

function isSolitudeWhitelistedBubbleSource(source) {
	if (!source || !gameState?.remotePlayers?.remotePlayers || typeof isSolitudeWhitelisted !== "function") return false;
	if (isSolitudeWhitelistedContainer(source) || isSolitudeWhitelistedContainer(source.container)) return true;
	if (isSolitudeWhitelisted(source.info?.name)) return true;
	if (isSolitudeWhitelisted(source.name)) return true;

	for (const player of gameState.remotePlayers.remotePlayers.values()) {
		const playerInfo = player?.info;
		if (playerInfo && (source === playerInfo.playerId || source === playerInfo.id || source === playerInfo.userId)) {
			return isSolitudeWhitelisted(playerInfo.name);
		}
	}
	return false;
}

function hookKnownBotHeartEmotes() {
	const bloomEffects = gameState?.bloomEffects;
	if (!bloomEffects || typeof bloomEffects.spawnHearts !== "function" || bloomEffects.__speakiKnownBotHooked) return;

	const originalSpawnHearts = bloomEffects.spawnHearts.bind(bloomEffects);
	bloomEffects.spawnHearts = function(container, ...args) {
		if (lunHideAllOtherPlayers && !isSolitudeWhitelistedContainer(container)) return;
		if (lunHideKnownBotsEnabled && isKnownBotContainer(container)) return;
		if (isBlockedUserContainer(container)) return;
		return originalSpawnHearts(container, ...args);
	};
	bloomEffects.__speakiKnownBotHooked = true;
}

function containsRemoteEmote(value, seen = new Set()) {
	if (typeof value === "number") return Number.isInteger(value) && value >= 1 && value <= 8;
	if (!value || typeof value !== "object" || seen.has(value)) return false;
	seen.add(value);

	for (const key of ["emote", "emoteId", "emoteID", "emoteType", "action", "actionId", "id", "val", "value", "data"]) {
		if (value[key] !== undefined && containsRemoteEmote(value[key], seen)) return true;
	}
	return false;
}

function hookKnownBotPlayerEmotes(player) {
	if (!player || player.__speakiKnownBotEmotesHooked) return;
	const methodNames = new Set();
	let current = player;
	while (current && current !== Object.prototype) {
		Object.getOwnPropertyNames(current).forEach(name => methodNames.add(name));
		current = Object.getPrototypeOf(current);
	}

	for (const name of methodNames) {
		if (name === "constructor" || !/emote|emotion|action|animation|effect|update|handle|receive|message/i.test(name)) continue;
		const original = player[name];
		if (typeof original !== "function") continue;
		try {
			player[name] = function(...args) {
				if (lunHideKnownBotsEnabled && isKnownBotName(this.info?.name, this.info?.level) && args.some(arg => containsRemoteEmote(arg))) {
					return;
				}
				return original.apply(this, args);
			};
		} catch (err) {}
	}
	player.__speakiKnownBotEmotesHooked = true;
}

function hookKnownBotPlayerEmotesForAll() {
	if (!gameState?.remotePlayers?.remotePlayers) return;
	gameState.remotePlayers.remotePlayers.forEach(hookKnownBotPlayerEmotes);
}

function resolveRemotePlayerById(playerId) {
    if (!gameState?.remotePlayers) return null;
    const rp = gameState.remotePlayers;
    let p = rp.get?.(playerId) || rp.get?.(Number(playerId)) || rp.get?.(String(playerId));
    if (p) return p;
    if (rp.remotePlayers instanceof Map) {
        p = rp.remotePlayers.get(playerId) || rp.remotePlayers.get(Number(playerId)) || rp.remotePlayers.get(String(playerId));
        if (p) return p;
        for (const item of rp.remotePlayers.values()) {
            if (item?.info?.playerId == playerId) return item;
        }
    } else if (typeof rp.values === "function") {
        for (const item of rp.values()) {
            if (item?.info?.playerId == playerId) return item;
        }
    }
    return null;
}

function isSilencedPlayer(player) {
    if (!player) return false;
    const name = player.info?.name || player.name;
    const isWhitelisted = typeof isSolitudeWhitelisted === "function" && isSolitudeWhitelisted(name);
    if (lunHideAllOtherPlayers && !isWhitelisted) return true;
    if (!name || typeof name !== "string") return false;
    const lower = name.trim().toLocaleLowerCase();
    if (!lower) return false;
    if (isBlockedUser(name)) return true;
    const accId = player.info?.userId || player.info?.id || player.info?.playerId;
    const level = player.info?.level || player.level;
    if (typeof isKnownBotName === "function" && isKnownBotName(name, level, accId)) return true;
    return false;
}

function hookBlockedUserVoice() {
    if (typeof gameState === "undefined" || !gameState) return;

    if (!gameState.__spkmodHandleEmoteHooked && typeof gameState.handleEmote === "function") {
        const originalHandleEmote = gameState.handleEmote;

        gameState.handleEmote = function(e) {
            if (!e || e.playerId === this.myPlayerId) {
                return originalHandleEmote.call(this, e);
            }

            let remotePlayer = resolveRemotePlayerById(e.playerId);

            if (!remotePlayer && gameState?.remotePlayers) {
                const list = gameState.remotePlayers.remotePlayers instanceof Map
                    ? gameState.remotePlayers.remotePlayers.values()
                    : (typeof gameState.remotePlayers.values === "function" ? gameState.remotePlayers.values() : []);

                for (const p of list) {
                    if (p?.info?.playerId == e.playerId) {
                        remotePlayer = p;
                        break;
                    }
                }
            }

            if (isSilencedPlayer(remotePlayer)) return;

            if (remotePlayer) window.spkmodStopRemoteWinterEmote?.(remotePlayer);
            return originalHandleEmote.call(this, e);
        };

        gameState.__spkmodHandleEmoteHooked = true;
    }

    if (!gameState.__spkmodRemoteSoundDistanceHooked && typeof gameState.remoteSoundDistance === "function") {
        const originalSoundDist = gameState.remoteSoundDistance;

        gameState.remoteSoundDistance = function(pos) {
            if (pos && gameState.remotePlayers) {
                const list = gameState.remotePlayers.remotePlayers instanceof Map
                    ? gameState.remotePlayers.remotePlayers.values()
                    : (typeof gameState.remotePlayers.values === "function" ? gameState.remotePlayers.values() : []);

                for (const p of list) {
                    const cPos = p?.container?.position;

                    if (!cPos) continue;

                    const dx = cPos.x - pos.x;
                    const dz = cPos.z - pos.z;

                    if (!Number.isFinite(dx) || !Number.isFinite(dz) || dx * dx + dz * dz >= 0.01) {
                        continue;
                    }

                    if (isSilencedPlayer(p)) {
                        return 999999;
                    }
                }
            }

            return originalSoundDist.apply(this, arguments);
        };

        gameState.__spkmodRemoteSoundDistanceHooked = true;
    }

    gameState.__speakiBlockedUserVoiceHooked = !!gameState.__spkmodHandleEmoteHooked && !!gameState.__spkmodRemoteSoundDistanceHooked;
}

var lunChatTimestampsEnabled = (window.localStorage && localStorage.getItem("spkmod-chat-timestamps")) === "true";
function setChatTimestampsEnabled(enabled) {
	lunChatTimestampsEnabled = !!enabled;
	if (window.localStorage) localStorage.setItem("spkmod-chat-timestamps", lunChatTimestampsEnabled ? "true" : "false");
}

var lunChatRandomColorsEnabled = (window.localStorage && localStorage.getItem("spkmod-chat-random-colors")) === "true";
function setChatRandomColorsEnabled(enabled) {
	lunChatRandomColorsEnabled = !!enabled;
	if (window.localStorage) localStorage.setItem("spkmod-chat-random-colors", lunChatRandomColorsEnabled ? "true" : "false");
	if (typeof document !== "undefined" && document.body) {
		document.body.classList.toggle("spkmod-chat-player-colors-on", lunChatRandomColorsEnabled);
	}
}

var lunLowHpWarningEnabled = (window.localStorage && localStorage.getItem("spkmod-low-hp-warning")) === "true";
function setLowHpWarningEnabled(enabled) {
	lunLowHpWarningEnabled = !!enabled;
	if (window.localStorage) localStorage.setItem("spkmod-low-hp-warning", lunLowHpWarningEnabled ? "true" : "false");
}

var lunPanelLeft = (window.localStorage && localStorage.getItem("spkmod-panel-left")) === "true";
function setPanelLeft(enabled) {
	lunPanelLeft = !!enabled;
	if (window.localStorage) localStorage.setItem("spkmod-panel-left", lunPanelLeft ? "true" : "false");
	if (lunPanelLeft) {
		document.body.classList.add("spkmod-panel-left-mode");
	} else {
		document.body.classList.remove("spkmod-panel-left-mode");
	}
}


let isMobileEnv = (typeof window.speakiMobile !== "undefined" || (typeof navigator !== "undefined" && /mobi|android/i.test(navigator.userAgent)));
var lunSeparatePanel = isMobileEnv; 
if (window.localStorage && localStorage.getItem("spkmod-separate-panel") !== null) {
	lunSeparatePanel = localStorage.getItem("spkmod-separate-panel") === "true";
}
function setSeparatePanel(enabled) {
	lunSeparatePanel = !!enabled;
	if (window.localStorage) localStorage.setItem("spkmod-separate-panel", lunSeparatePanel ? "true" : "false");
	if (typeof applySeparatePanel === "function") {
		applySeparatePanel();
	}
}


var lunHidePlayerLevels = (window.localStorage && localStorage.getItem("spkmod-hide-player-levels")) === "true";
function setHidePlayerLevels(enabled) {
	lunHidePlayerLevels = !!enabled;
	if (window.localStorage) localStorage.setItem("spkmod-hide-player-levels", lunHidePlayerLevels ? "true" : "false");
	if (typeof window.spkmodForceNametagRedraw === "function") {
		window.spkmodForceNametagRedraw();
	}
}

var lunDisableRightClickPinning = (window.localStorage && localStorage.getItem("spkmod-disable-right-click-pinning")) === "true";
function setDisableRightClickPinning(disabled) {
	lunDisableRightClickPinning = !!disabled;
	if (window.localStorage) localStorage.setItem("spkmod-disable-right-click-pinning", lunDisableRightClickPinning ? "true" : "false");
	if (lunPanelElements.disableRightClickPinningToggleInput) {
		lunPanelElements.disableRightClickPinningToggleInput.checked = lunDisableRightClickPinning;
	}
}

var isMobClient = typeof spkmodIsMobile === "function" ? spkmodIsMobile() : false;
var lunResolutionOverride = 1; // 1.0 = Off (use the game's own resolution option)
if (isMobClient && window.localStorage) {
	const v = parseFloat(localStorage.getItem("spkmod-resolution-override"));
	if (v >= 1 && v <= 3.5) lunResolutionOverride = v;
} else if (window.localStorage) {
	try { localStorage.removeItem("spkmod-resolution-override"); } catch (_) {}
}
window.spkmodResolutionOverride = lunResolutionOverride;

function lunResolutionOverrideLabel() {
	const v = t("resolutionOverrideLabel");
	const base = (!v || v === "resolutionOverrideLabel") ? "Resolution Override" : v;
	const offText = t("resolutionOverrideOff") || "Off";
	return base + ": " + (lunResolutionOverride <= 1 ? offText : "x" + lunResolutionOverride.toFixed(2));
}

function setResolutionOverride(value) {
	const isMob = typeof spkmodIsMobile === "function" ? spkmodIsMobile() : false;
	if (!isMob) {
		lunResolutionOverride = 1;
		window.spkmodResolutionOverride = 1;
		if (window.localStorage) {
			try { localStorage.removeItem("spkmod-resolution-override"); } catch (_) {}
		}
		return;
	}
	const v = parseFloat(value);
	lunResolutionOverride = (v >= 1 && v <= 3.5) ? v : 1;
	window.spkmodResolutionOverride = lunResolutionOverride;
	if (window.localStorage) localStorage.setItem("spkmod-resolution-override", String(lunResolutionOverride));
	if (lunPanelElements.resolutionOverrideInput) {
		lunPanelElements.resolutionOverrideInput.value = lunResolutionOverride;
	}
	if (lunPanelElements.resolutionOverrideLabel) {
		lunPanelElements.resolutionOverrideLabel.innerText = lunResolutionOverrideLabel();
	}
	try { window.dispatchEvent(new Event("resize")); } catch (_) {}
}

var lunDiscordRpcEnabled = (window.localStorage && localStorage.getItem("spkmod-discord-rpc")) !== "false";
function setDiscordRpcEnabled(enabled) {
	lunDiscordRpcEnabled = !!enabled;
	if (window.localStorage) localStorage.setItem("spkmod-discord-rpc", lunDiscordRpcEnabled ? "true" : "false");
	if (lunPanelElements.discordRpcToggleInput) {
		lunPanelElements.discordRpcToggleInput.checked = lunDiscordRpcEnabled;
	}
	if (window.electronAPI && typeof window.electronAPI.setDiscordRpc === "function") {
		window.electronAPI.setDiscordRpc(lunDiscordRpcEnabled);
	}
}

if (typeof window !== "undefined" && window.electronAPI && typeof window.electronAPI.setDiscordRpc === "function") {
	window.electronAPI.setDiscordRpc(lunDiscordRpcEnabled);
}

// Sound starts Unmuted by default on game launch (Option A)
var lunIsMuted = false;
var lunMuteMinimizedEnabled = (window.localStorage && localStorage.getItem("spkmod-mute-minimized")) === "true";
var isMutedByMinimize = false;
var spkmodStartupTime = Date.now();
try {
	if (window.localStorage) {
		localStorage.removeItem("spkmod-muted");
		const s = localStorage.getItem("sr1_settings");
		if (s) {
			const parsed = JSON.parse(s);
			if (parsed && parsed.muteAll) {
				parsed.muteAll = false;
				localStorage.setItem("sr1_settings", JSON.stringify(parsed));
			}
		}
	}
} catch (_) {}

function isGameMuted() {
	return lunIsMuted || isMutedByMinimize;
}

function updateMuteButtonUI() {
	const muted = isGameMuted();
	const icon = muted ? "🔇" : "🔊";
	const tip = muted ? (t("unmuteBtnTooltip") || "Unmute Game") : (t("muteBtnTooltip") || "Mute Game");
	if (typeof lunPanelElements !== "undefined" && lunPanelElements.muteBtn) {
		lunPanelElements.muteBtn.innerText = icon;
		if (typeof setSpkmodRichTooltip === "function") {
			setSpkmodRichTooltip(lunPanelElements.muteBtn, icon + " " + tip);
		} else {
			lunPanelElements.muteBtn.title = tip;
		}
	}
	const mobileBtn = document.getElementById("spkmod-mobile-mute-toggle");
	if (mobileBtn) {
		mobileBtn.innerText = icon;
	}
}

let _spkmodCachedMuteCheckbox = null;

function findGameMuteCheckbox() {
	if (_spkmodCachedMuteCheckbox && _spkmodCachedMuteCheckbox.isConnected) {
		return _spkmodCachedMuteCheckbox;
	}
	_spkmodCachedMuteCheckbox = null;
	const rows = document.querySelectorAll(".sr-panel__row");
	for (const row of rows) {
		const checkbox = row.querySelector("input[type='checkbox']");
		const span = row.querySelector("span");
		if (checkbox && span) {
			const txt = (span.textContent || "").trim().toLowerCase();
			if (
				txt === "mute all" ||
				txt.includes("mute") ||
				txt.includes("음소거") ||
				txt.includes("ミュート") ||
				txt.includes("靜音") ||
				txt.includes("静音") ||
				txt.includes("silenciar")
			) {
				_spkmodCachedMuteCheckbox = checkbox;
				return checkbox;
			}
		}
	}
	return null;
}

function hookNativeMuteCheckbox() {
	if (_spkmodCachedMuteCheckbox && _spkmodCachedMuteCheckbox.isConnected && _spkmodCachedMuteCheckbox.__spkmodMuteHooked) {
		return;
	}
	const cb = findGameMuteCheckbox();
	if (cb && !cb.__spkmodMuteHooked) {
		cb.__spkmodMuteHooked = true;
		// Sync visual state if native modal opened with mismatched checked state
		if (!isMutedByMinimize && cb.checked !== lunIsMuted) {
			cb.checked = lunIsMuted;
			if (typeof window.updateGameSettings === "function") {
				try { window.updateGameSettings({ muteAll: lunIsMuted }); } catch (_) {}
			}
		}
		cb.addEventListener("change", () => {
			if (!isMutedByMinimize) {
				lunIsMuted = cb.checked;
				updateMuteButtonUI();
			}
		});
	}
}
