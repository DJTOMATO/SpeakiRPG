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
// 8. UNIFIED COMPACT HIDDEN CHAT SYNC (:m_p<N>_s<N>_f<N>_c<N>_v<MC>_t<N>_a<TIER>_h<N>:)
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

function spkmodGetHeldToyBroadcastSnapshot() {
	return typeof window.spkmodGetActiveHeldToyBroadcastState === "function"
		? window.spkmodGetActiveHeldToyBroadcastState()
		: { enabled: false, shareInChat: false, heldToyId: null, hadBroadcastHeldToy: false };
}

function spkmodIsAnyPetOrSkinChatSharingEnabled() {
	const petCanShare = spkmodIsPetChatSharingEnabled() && !window.spkmodPetSettings.unlockAllTest;
	const skinSnap = spkmodGetSkinBroadcastSnapshot();
	const cartSnap = spkmodGetCartSkinBroadcastSnapshot();
	const carSnap = spkmodGetCarBroadcastSnapshot();
	const sparkSnap = spkmodGetSparkBroadcastSnapshot();
	const auraSnap = spkmodGetAuraBroadcastSnapshot();
	const heldToySnap = spkmodGetHeldToyBroadcastSnapshot();
	return petCanShare
		|| !!(skinSnap.enabled && skinSnap.shareInChat)
		|| !!(cartSnap.enabled && cartSnap.shareInChat)
		|| !!(carSnap.enabled && carSnap.shareInChat)
		|| !!(sparkSnap.enabled && sparkSnap.shareInChat)
		|| !!(auraSnap.enabled && auraSnap.shareInChat)
		|| !!(heldToySnap.enabled && heldToySnap.shareInChat);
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

	const maxAuraTier = (typeof SPKMOD_AURA_TIERS !== "undefined" && Array.isArray(SPKMOD_AURA_TIERS)) ? SPKMOD_AURA_TIERS.length : 109;
	const auraTier = state.auraCanShare && Number.isInteger(state.auraTier) && state.auraTier >= 1 && state.auraTier <= maxAuraTier ? state.auraTier : 0;
	const heldToyCode = state.heldToyCanShare
		? spkmodResolveCodeFromWindow("spkmodHeldToyIdToCode", state.heldToyId)
		: 0;
	const hasActiveAny = (auraTier > 0) || (heldToyCode > 0) || (petCode > 0) || (skinCode > 0) || (widthCode > 0) || (cartCode > 0) || (carMode > 0) || (sparkCode > 0);
	const hadAny = !!(prev.pet || prev.skin || prev.width || prev.cart || prev.car || prev.spark || prev.aura || prev.heldToy);
	const forceClearAny = !!(inc.pet || inc.skin || inc.width || inc.cart || inc.car || inc.spark || inc.aura || inc.heldToy);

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
				hasHeldToy: false,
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
			hasHeldToy: false,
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

	if (heldToyCode > 0) tokens.push(`h${heldToyCode}`);
	else if (prev.heldToy || inc.heldToy) tokens.push("h0");

	return {
		code: `:m_${tokens.join("_")}:`,
		hasPet: petCode > 0,
		hasSkinOrWidth: (skinCode > 0) || (widthCode > 0),
		hasCart: cartCode > 0,
		hasCar: carMode > 0,
		hasSpark: sparkCode > 0,
		hasAura: auraTier > 0,
		hasHeldToy: heldToyCode > 0,
		isClearAll: false
	};
}

function spkmodBuildCombinedPetSyncCode(petId, skinSnap, includeSkinState = false, extra = {}) {
	const canShareSkin = !!(skinSnap && skinSnap.enabled && skinSnap.shareInChat);
	const cartSnap = extra.cartSnap || null;
	const carSnap = extra.carSnap || null;
	const sparkSnap = extra.sparkSnap || null;
	const auraSnap = extra.auraSnap || null;
	const heldToySnap = extra.heldToySnap || null;
	const canShareCart = !!(cartSnap && cartSnap.enabled && cartSnap.shareInChat);
	const canShareCar = !!(carSnap && carSnap.enabled && carSnap.shareInChat);
	const canShareSpark = !!(sparkSnap && sparkSnap.enabled && sparkSnap.shareInChat);
	const canShareAura = !!(auraSnap && auraSnap.enabled && auraSnap.shareInChat);
	const canShareHeldToy = !!(heldToySnap && heldToySnap.enabled && heldToySnap.shareInChat);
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
		heldToyCanShare: canShareHeldToy,
		heldToyId: canShareHeldToy ? (heldToySnap.heldToyId || null) : null,
		hadBroadcast: {
			pet: !!extra.hadBroadcastPet,
			skin: hadSkin,
			width: hadSkin,
			cart: !!(cartSnap && cartSnap.hadBroadcastCart),
			car: !!(carSnap && carSnap.hadBroadcastCar),
			spark: !!(sparkSnap && sparkSnap.hadBroadcastSpark),
			aura: !!(auraSnap && auraSnap.hadBroadcastAura),
			heldToy: !!(heldToySnap && heldToySnap.hadBroadcastHeldToy)
		},
		include: {
			pet: !!(extra.include?.pet || normPet === null),
			skin: !!(includeSkinState || extra.include?.skin),
			width: !!(includeSkinState || extra.include?.width),
			cart: !!extra.include?.cart,
			car: !!extra.include?.car,
			spark: !!extra.include?.spark,
			aura: !!extra.include?.aura,
			heldToy: !!extra.include?.heldToy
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
				auraTier: 0,
				hasHeldToy: true,
				heldToyId: "none"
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
			hasHeldToy: false,
			sparkId: null,
			heldToyId: null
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
				const maxAuraTier = (typeof SPKMOD_AURA_TIERS !== "undefined" && Array.isArray(SPKMOD_AURA_TIERS)) ? SPKMOD_AURA_TIERS.length : 109;
				recognized++;
				if (Number.isInteger(tier) && tier >= 0 && tier <= maxAuraTier) {
					res.hasAura = true;
					res.auraTier = tier;
				} else res.hasUnknownToken = true;
			} else if ((tok = part.match(/^h(\d+)$/))) {
				recognized++;
				const num = Number(tok[1]);
				res.hasHeldToy = true;
				if (num === 0) {
					res.heldToyId = "none";
				} else {
					const resolved = (typeof window !== "undefined" && typeof window.spkmodHeldToyCodeToId === "function")
						? window.spkmodHeldToyCodeToId(num)
						: null;
					if (!resolved) res.hasUnknownToken = true;
					res.heldToyId = resolved || "none";
				}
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
		hasHeldToy: false,
		sparkId: null,
		heldToyId: null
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
	const heldToySnap = spkmodGetHeldToyBroadcastSnapshot();
	const skinCanShare = !!(skinSnap.enabled && skinSnap.shareInChat);
	const cartCanShare = !!(cartSnap.enabled && cartSnap.shareInChat);
	const carCanShare = !!(carSnap.enabled && carSnap.shareInChat);
	const sparkCanShare = !!(sparkSnap.enabled && sparkSnap.shareInChat);
	const auraCanShare = !!(auraSnap.enabled && auraSnap.shareInChat);
	const heldToyCanShare = !!(heldToySnap.enabled && heldToySnap.shareInChat);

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
	const hasAnyActive = !!(effectivePetId || hasAnySkinOrWidth || hasAnyCart || hasAnyCar || hasAnySpark || (auraCanShare && auraSnap.tier > 0) || (heldToyCanShare && !!heldToySnap.heldToyId));
	if (entry.priority === "passive" && !hasAnyActive) return;

	const normalizedId = (effectivePetId && effectivePetId !== "none" && effectivePetId !== "off") ? effectivePetId : null;
	const includeFlags = Object.assign({
		pet: !!entry.includePetState,
		skin: !!entry.includeSkinState,
		width: !!entry.includeSkinState,
		cart: !!entry.includeCartState,
		car: !!entry.includeCarState,
		spark: !!entry.includeSparkState,
		aura: !!entry.includeAuraState,
		heldToy: !!entry.includeHeldToyState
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
		heldToyCanShare,
		heldToyId: heldToyCanShare ? (heldToySnap.heldToyId || null) : null,
		hadBroadcast: {
			pet: _spkmodPetHadBroadcast,
			skin: !!skinSnap.hadBroadcastSkinOrWidth,
			width: !!skinSnap.hadBroadcastSkinOrWidth,
			cart: !!cartSnap.hadBroadcastCart,
			car: !!carSnap.hadBroadcastCar,
			spark: !!sparkSnap.hadBroadcastSpark,
			aura: !!auraSnap.hadBroadcastAura,
			heldToy: !!heldToySnap.hadBroadcastHeldToy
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
	window.spkmodMarkHeldToyBroadcastSent?.(built.hasHeldToy);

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
	const includeHeldToyState = !!opts.includeHeldToyState;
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
		aura: !!(prev.include?.aura || prev.includeAuraState || includeAuraState || opts.include?.aura),
		heldToy: !!(prev.include?.heldToy || prev.includeHeldToyState || includeHeldToyState || opts.include?.heldToy)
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
		includeHeldToyState: mergedInclude.heldToy,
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
	["hasAura", ["auraTier"], "auras", () => spkmodAuraSettings.enabled],
	["hasHeldToy", ["heldToyId"], "socialfx", () => window.spkmodSocialFxEnabled !== false]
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
	if (parsed.hasHeldToy) window.spkmodHandleIncomingHeldToyState?.(playerId, playerName, parsed.heldToyId);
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
				padding: 8px 10px;
			}
			.spkmod-pets-grid {
				display: grid;
				grid-template-columns: repeat(auto-fill, minmax(146px, 1fr));
				grid-auto-rows: max-content;
				align-content: start;
				gap: 6px;
				height: auto;
			}
			.spkmod-pet-card {
				display: flex;
				flex-direction: column;
				justify-content: space-between;
				background: rgba(30, 41, 59, 0.76);
				border: 1px solid rgba(148, 163, 184, 0.25);
				border-radius: 9px;
				padding: 6px 7px;
				gap: 3px;
				min-width: 0;
				box-sizing: border-box;
				transition: transform 0.12s ease, border-color 0.12s ease, box-shadow 0.12s ease;
				position: relative;
			}
			.spkmod-pet-card:hover {
				transform: translateY(-1px);
				box-shadow: 0 5px 14px rgba(0, 0, 0, 0.5);
			}
			.spkmod-pet-card.equipped {
				border-color: #4ade80 !important;
				box-shadow: 0 0 12px rgba(74, 222, 128, 0.35) !important;
				background: linear-gradient(145deg, rgba(20, 83, 45, 0.45), rgba(15, 23, 42, 0.85)) !important;
			}
			.spkmod-pet-card.locked {
				opacity: 0.58;
				filter: grayscale(0.35);
			}
			.spkmod-pet-fav-btn {
				width: 20px;
				height: 20px;
				border-radius: 5px;
				border: 1px solid rgba(148, 163, 184, 0.25);
				background: rgba(15, 23, 42, 0.65);
				color: #94a3b8;
				font-size: 12px;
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
	header.style.cssText = "display: flex; align-items: center; justify-content: space-between; padding: 7px 12px; background: rgba(15, 23, 42, 0.95); border-bottom: 1px solid rgba(255, 255, 255, 0.12); cursor: move; user-select: none;";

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
	statusBar.style.cssText = "display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 6px; padding: 5px 10px; background: rgba(30, 41, 59, 0.65); border-bottom: 1px solid rgba(255, 255, 255, 0.08); font-size: 11px;";

	// 3. Settings Toggles & Search Row
	const controlsBar = document.createElement("div");
	controlsBar.id = "spkmod-pets-controls-bar";
	controlsBar.style.cssText = "display: flex; flex-direction: column; gap: 5px; padding: 5px 10px; background: rgba(15, 23, 42, 0.75); border-bottom: 1px solid rgba(255, 255, 255, 0.08); font-size: 10.5px;";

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
