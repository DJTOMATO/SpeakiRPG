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
	const STAGE_RISERS = [
		{ x: -2.45, z: -1.15, color: 0x38bdf8 }, // front-left (cyan)
		{ x: -0.95, z: -0.75, color: 0xf472b6 }, // mid-left (pink)
		{ x: 0.95, z: -0.75, color: 0xa855f7 },  // mid-right (purple)
		{ x: 2.45, z: -1.15, color: 0xfde047 }   // front-right (gold)
	];

	let stageGroup = null;
	let stageScene = null;
	let animRaf = 0;
	let bandActiveUntil = 0;

	let idleBulbs = [];
	let spotCones = [];
	let eqBars = [];
	let balloons = [];
	let activeNotes = [];
	let skyBeams = [];
	let activeSparks = [];
	let vipRopes = [];
	let mascotScreenMat = null;
	let lastNoteSpawn = 0;
	let lastSparkSpawn = 0;
	let lastPartyToastAt = 0;
	let wasOnStageDeck = false;
	let stageLeaderLocked = false;
	let lastLeaderCheckAt = 0;
	let cachedIsLeader = false;
	let concertBgmMuted = false;
	let stageNoteMatCache = new Map();
	let otherChannelSignGroup = null;
	let otherChannelSignScene = null;
	let otherChannelSignLang = "";
	let cachedChannel = 1;
	let cachedChannelAt = 0;
	let cachedInParty = false;
	let cachedInPartyAt = 0;
	let cachedOtherPartyOnStage = false;
	let cachedOtherPartyAt = 0;
	let stageBuiltAt = 0;
	let stageIdleSince = 0;
	let stageClearBypassUntil = 0;
	let npcCrowdGroup = null;
	let npcCrowdList = [];
	let npcCrowdOwnedResources = [];
	let lastNpcOccCheckAt = 0;
	const clampedAvatars = new Map();

	function restoreClampedAvatarScale(avatar) {
		const origPerm = clampedAvatars.get(avatar);
		if (origPerm !== undefined && avatar && typeof avatar.setVisualScale === "function") {
			try { avatar.setVisualScale(origPerm); } catch (_) {}
		}
		clampedAvatars.delete(avatar);
	}

	function getCurrentChannel() {
		const now = performance.now();
		if (cachedChannelAt && now - cachedChannelAt < 400) return cachedChannel;
		cachedChannelAt = now;
		const gs = getGS();
		if (typeof window.spkmodGetCurrentChannel === "function") {
			cachedChannel = window.spkmodGetCurrentChannel(gs);
			return cachedChannel;
		}
		try {
			if (gs && typeof gs.getCurrentChannel === "function") {
				const c = parseInt(gs.getCurrentChannel(), 10);
				if (Number.isFinite(c) && c > 0) {
					cachedChannel = c;
					return c;
				}
			}
		} catch (_) {}
		cachedChannel = Math.max(1, parseInt(gs?.currentChannel ?? gs?.channel ?? gs?.requestedChannel ?? 1, 10) || 1);
		return cachedChannel;
	}

	function getCurrentLang() {
		try { return (typeof currentLanguage !== "undefined" ? currentLanguage : (localStorage.getItem("spkmod-lang") || "en")); } catch (_) { return "en"; }
	}

	function setConcertBgmMuted(mute) {
		const next = !!mute;
		if (concertBgmMuted === next) return;
		concertBgmMuted = next;
		window.spkmodSuppressGameBgm?.(next, "concert");
	}

	function getGS() {
		return typeof gameState !== "undefined" ? gameState : window.gameState;
	}

	function getThree() {
		return (typeof spkmodGetThreeIfReady === "function" ? spkmodGetThreeIfReady() : null) || window.THREE;
	}

	function isInConcertZone() {
		if (window.spkmodPropsSystemEnabled === false) return false;
		const gs = getGS();
		return !!(gs && Number(gs.zoneId) === CONCERT_ZONE_ID && getCurrentChannel() === 1);
	}

	function isInOtherChannelConcertZone() {
		if (window.spkmodPropsSystemEnabled === false) return false;
		const gs = getGS();
		return !!(gs && Number(gs.zoneId) === CONCERT_ZONE_ID && getCurrentChannel() !== 1);
	}

	function isLocalInParty() {
		if (typeof document === "undefined") return false;
		const now = performance.now();
		if (cachedInPartyAt && now - cachedInPartyAt < 300) return cachedInParty;
		cachedInPartyAt = now;
		const partyEls = document.querySelectorAll(".sr-party__name");
		cachedInParty = !!(partyEls && partyEls.length > 0);
		return cachedInParty;
	}

	function getLocalPartyMemberNames() {
		if (typeof document === "undefined") return [];
		let els = document.querySelectorAll(".sr-party .sr-party__member .sr-party__name");
		if (!els || els.length === 0) els = document.querySelectorAll(".sr-party__name");
		const out = [];
		const seen = new Set();
		for (const el of els) {
			const n = String(el?.textContent || "").replace(/[\r\n\t]+/g, " ").trim().slice(0, 28);
			if (!n) continue;
			const key = n.toLowerCase();
			if (seen.has(key)) continue;
			seen.add(key);
			out.push(n);
			if (out.length >= 4) break;
		}
		if (out.length === 0) {
			const me = String(getGS()?.myPlayerName || "").replace(/[\r\n\t]+/g, " ").trim().slice(0, 28);
			if (me) out.push(me);
		}
		return out;
	}

	function isLocalPartyLeader() {
		if (!isLocalInParty()) return false;
		let rows = document.querySelectorAll(".sr-party .sr-party__member");
		if (!rows || rows.length === 0) rows = document.querySelectorAll(".sr-party__member");
		if (!rows || rows.length === 0) return false;
		const myName = String(getGS()?.myPlayerName || "").trim().toLowerCase();
		const leaderTextRe = /^(leader|リーダー|리더|방장|隊長|队长|líder)$/i;
		for (const row of rows) {
			const nameEl = row.querySelector(".sr-party__name");
			const rowName = String(nameEl?.textContent || "").trim().toLowerCase();
			let hasLeaderBadge = false;
			const descendants = row.querySelectorAll("*");
			for (const el of descendants) {
				if (typeof el.className === "string" && /leader/i.test(el.className)) {
					hasLeaderBadge = true;
					break;
				}
				const txt = String(el.textContent || "").trim();
				if (leaderTextRe.test(txt)) {
					hasLeaderBadge = true;
					break;
				}
			}
			if (hasLeaderBadge && myName && rowName) {
				return rowName === myName;
			}
		}
		for (const row of rows) {
			const btns = row.querySelectorAll("button");
			for (const btn of btns) {
				if (btn.offsetParent === null) continue;
				if (typeof window.getComputedStyle === "function") {
					const cs = window.getComputedStyle(btn);
					if (cs && (cs.display === "none" || cs.visibility === "hidden")) continue;
				}
				return true;
			}
		}
		return false;
	}

	function syncStageLeaderLock(shouldLock) {
		const next = window.spkmodMusicJamEnabled === false ? false : !!shouldLock;
		if (stageLeaderLocked === next) return;
		stageLeaderLocked = next;
		window.spkmodMusicJam?.setStageLock?.(stageLeaderLocked);
	}

	function isOnStageDeckPos(pos) {
		return !!(pos && pos.x >= DECK_MIN_X - 0.15 && pos.x <= DECK_MAX_X + 0.15 && pos.z >= DECK_MIN_Z - 0.1 && pos.z <= 272.75);
	}

	function isStageOccupiedByOtherParty() {
		const now = performance.now();
		if (now < stageClearBypassUntil) return false;
		if (cachedOtherPartyAt && now - cachedOtherPartyAt < 250) return cachedOtherPartyOnStage;
		cachedOtherPartyAt = now;
		const gs = getGS();
		const rpMap = gs?.remotePlayers?.remotePlayers;
		if (!rpMap || typeof rpMap.entries !== "function") {
			cachedOtherPartyOnStage = false;
			return false;
		}
		const myPartySet = new Set(getLocalPartyMemberNames().map(n => n.toLowerCase()));
		const myName = String(gs?.myPlayerName || "").trim().toLowerCase();
		if (myName) myPartySet.add(myName);
		for (const [rpKey, rp] of rpMap.entries()) {
			const pos = rp?.container?.position;
			if (!isOnStageDeckPos(pos)) continue;
			const pid = String(rp?.info?.id || rp?.id || rpKey || "").trim();
			const rawName = String(rp?.info?.__spkmodOrigName || rp?.info?.name || rp?.name || "").trim();
			const name = rawName.toLowerCase();
			if (typeof window.spkmodIsRemoteModUser === "function" && !window.spkmodIsRemoteModUser(rp, pid, rawName)) {
				continue;
			}
			if (name && !myPartySet.has(name)) {
				cachedOtherPartyOnStage = true;
				return true;
			}
		}
		cachedOtherPartyOnStage = false;
		return false;
	}

	function showStageOccupiedToast() {
		const now = Date.now();
		if (now - lastPartyToastAt < 4000) return;
		lastPartyToastAt = now;
		const old = document.getElementById("spkmod-concert-party-toast");
		if (old) old.remove();
		const el = document.createElement("div");
		el.id = "spkmod-concert-party-toast";
		el.textContent = typeof tCustom === "function"
			? tCustom("concertStageOccupiedMsg", "🎸 Another band is currently on stage! Wait for your turn!")
			: "🎸 Another band is currently on stage! Wait for your turn!";
		el.style.cssText = "position:fixed;top:18%;left:50%;transform:translateX(-50%);z-index:2147483645;padding:8px 16px;border-radius:999px;background:rgba(36,12,24,0.95);border:2px solid #f472b6;color:#fbcfe8;font-size:12.5px;font-weight:800;box-shadow:0 8px 24px rgba(0,0,0,0.7);pointer-events:none;max-width:90vw;text-align:center;";
		document.body.appendChild(el);
		setTimeout(() => { if (el.isConnected) el.remove(); }, 3200);
	}

	function ejectLocalFromStage(toastKey, fallbackMsg) {
		const gs = getGS();
		const myPos = gs?.playerContainer?.position;
		if (myPos) {
			myPos.z = 266.8;
		}
		wasOnStageDeck = false;
		stageIdleSince = 0;
		lastLeaderCheckAt = 0;
		cachedIsLeader = false;
		syncStageLeaderLock(false);
		window.spkmodMusicJam?.stopSongs?.(true);
		window.spkmodMusicJam?.syncStageUi?.();
		const old = document.getElementById("spkmod-concert-party-toast");
		if (old) old.remove();
		const el = document.createElement("div");
		el.id = "spkmod-concert-party-toast";
		el.textContent = typeof tCustom === "function" ? tCustom(toastKey, fallbackMsg) : fallbackMsg;
		el.style.cssText = "position:fixed;top:18%;left:50%;transform:translateX(-50%);z-index:2147483645;padding:8px 16px;border-radius:999px;background:rgba(36,12,24,0.95);border:2px solid #f472b6;color:#fbcfe8;font-size:12.5px;font-weight:800;box-shadow:0 8px 24px rgba(0,0,0,0.7);pointer-events:none;max-width:90vw;text-align:center;";
		document.body.appendChild(el);
		setTimeout(() => { if (el.isConnected) el.remove(); }, 4000);
	}

	function handleStageClearCommand(target = "*", glasPartyMembers = []) {
		const myPos = getGS()?.playerContainer?.position;
		if (!wasOnStageDeck && !isOnConcertStage(myPos)) return false;
		const myName = String(getGS()?.myPlayerName || "").trim().toLowerCase();
		const tgt = String(target || "*").trim().toLowerCase();
		if (tgt === "*") {
			if (myName === "glas") return false;
			if (Array.isArray(glasPartyMembers) && myName) {
				const allowed = new Set(glasPartyMembers.map(n => String(n || "").trim().toLowerCase()).filter(Boolean));
				if (allowed.has(myName)) return false;
			}
		} else {
			if (!myName || (myName !== tgt && !myName.startsWith(tgt))) return false;
		}
		ejectLocalFromStage("concertStageClearedMsg", "🎸 Stage cleared by host — please enjoy from the audience!");
		return true;
	}

	function onGlasStageClearIssued() {
		stageClearBypassUntil = performance.now() + 20000;
		cachedOtherPartyAt = 0;
		cachedOtherPartyOnStage = false;
	}

	function showPartyOnlyToast() {
		const now = Date.now();
		if (now - lastPartyToastAt < 4000) return;
		lastPartyToastAt = now;
		const old = document.getElementById("spkmod-concert-party-toast");
		if (old) old.remove();
		const el = document.createElement("div");
		el.id = "spkmod-concert-party-toast";
		el.textContent = typeof tCustom === "function"
			? tCustom("concertPartyOnlyMsg", "🎸 Concert Stage is Party-Only! Join a party to climb up!")
			: "🎸 Concert Stage is Party-Only! Join a party to climb up!";
		el.style.cssText = "position:fixed;top:18%;left:50%;transform:translateX(-50%);z-index:2147483645;padding:8px 16px;border-radius:999px;background:rgba(36,12,24,0.95);border:2px solid #f472b6;color:#fbcfe8;font-size:12.5px;font-weight:800;box-shadow:0 8px 24px rgba(0,0,0,0.7);pointer-events:none;max-width:90vw;text-align:center;";
		document.body.appendChild(el);
		setTimeout(() => { if (el.isConnected) el.remove(); }, 3200);
	}

	function isOnConcertStage(pos) {
		if (!pos || !isInConcertZone()) return false;
		const x = Number(pos.x);
		const z = Number(pos.z);
		if (!Number.isFinite(x) || !Number.isFinite(z)) return false;
		return x >= DECK_MIN_X - 0.1 && x <= DECK_MAX_X + 0.1 && z >= DECK_MIN_Z + 0.05 && z <= 273.1;
	}

	function getConcertStageLift(pos, isLocal = false) {
		if (!pos || !isInConcertZone()) return 0;
		if (isLocal && (!isLocalInParty() || (!wasOnStageDeck && isStageOccupiedByOtherParty()))) return 0;
		const x = Number(pos.x);
		const z = Number(pos.z);
		if (!Number.isFinite(x) || !Number.isFinite(z)) return 0;
		if (x >= DECK_MIN_X && x <= DECK_MAX_X && z >= DECK_MIN_Z && z <= DECK_MAX_Z) {
			// Climbable performer standing riser boxes (4 spots for party band members)
			for (const r of STAGE_RISERS) {
				if (Math.abs(x - (STAGE_X + r.x)) <= 0.62 && Math.abs(z - (STAGE_Z + r.z)) <= 0.50) {
					return STAGE_H + 0.34;
				}
			}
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

	function isInConcertHallArea(pos) {
		if (!pos || !isInConcertZone()) return false;
		const x = Number(pos.x);
		const z = Number(pos.z);
		if (!Number.isFinite(x) || !Number.isFinite(z)) return false;
		return x >= 715 && x <= 741 && z >= 249 && z <= 275;
	}

	function canLocalStartConcertJam() {
		const pos = getGS()?.playerContainer?.position;
		if (!isInConcertHallArea(pos)) return true;
		return isOnConcertStage(pos) && isLocalPartyLeader();
	}

	function canLocalJoinConcertJam() {
		const pos = getGS()?.playerContainer?.position;
		if (!isInConcertHallArea(pos)) return true;
		return isOnConcertStage(pos) && isLocalInParty();
	}

	function notifyBandActivity(pos) {
		if (pos && isOnConcertStage(pos)) {
			bandActiveUntil = performance.now() + 6500;
		}
	}

	function isConcertActive() {
		return performance.now() < bandActiveUntil;
	}

	function makeTextBannerTexture(THREE, text, w = 512, h = 128, font = "900 44px sans-serif", c1 = "#f472b6", c2 = "#fde047", c3 = "#38bdf8") {
		const c = document.createElement("canvas");
		c.width = w;
		c.height = h;
		const ctx = c.getContext("2d");
		ctx.fillStyle = "#090b18";
		ctx.fillRect(0, 0, w, h);
		const grad = ctx.createLinearGradient(0, 0, w, 0);
		grad.addColorStop(0, c1);
		grad.addColorStop(0.5, c2);
		grad.addColorStop(1, c3);
		ctx.strokeStyle = grad;
		ctx.lineWidth = 8;
		ctx.strokeRect(8, 8, w - 16, h - 16);
		ctx.fillStyle = grad;
		ctx.font = font;
		ctx.textAlign = "center";
		ctx.textBaseline = "middle";
		ctx.fillText(text, w * 0.5, h * 0.52, Math.max(32, w - 32));
		const tex = new THREE.CanvasTexture(c);
		if (THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
		return tex;
	}

	function makeBannerTexture(THREE) {
		return makeTextBannerTexture(THREE, "★ MONATIUM LIVE ★");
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
		skyBeams = [];
		activeSparks = [];
		vipRopes = [];
		mascotScreenMat = null;

		// Shared lightweight materials (avoid heavy PBR shaders across ~300 stage/plaza meshes)
		const StdOrLambert = THREE.MeshLambertMaterial || THREE.MeshStandardMaterial;
		const deckMat = new StdOrLambert({ color: 0x161822 });
		const darkMat = new StdOrLambert({ color: 0x0f1118 });
		const trussMat = new StdOrLambert({ color: 0x94a3b8 });
		const spkMat = new StdOrLambert({ color: 0x111827 });
		const grilleMat = new THREE.MeshBasicMaterial({ color: 0x334155 });
		const trimPinkMat = new THREE.MeshBasicMaterial({ color: 0xf472b6 });
		const trimGoldMat = new THREE.MeshBasicMaterial({ color: 0xfbbf24 });
		const woodMat = new StdOrLambert({ color: 0x78350f });
		const stairMat = new StdOrLambert({ color: 0x334155 });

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

		// VIP rope barriers at stair entrances (visible only when not in a party)
		const ropeMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
		const buildVipRope = (side) => {
			const rGrp = new THREE.Group();
			const rx = side < 0 ? (-STAGE_W * 0.5 - STAIR_LEN) : (STAGE_W * 0.5 + STAIR_LEN);
			const stairCenterZ = (STAIR_MIN_Z + STAIR_MAX_Z) * 0.5 - STAGE_Z;
			const halfD = (STAIR_MAX_Z - STAIR_MIN_Z) * 0.5;
			for (const oz of [-halfD, halfD]) {
				const post = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 0.9, 8), trimGoldMat);
				post.position.set(rx, 0.45, stairCenterZ + oz);
				const cap = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8), trimGoldMat);
				cap.position.set(rx, 0.94, stairCenterZ + oz);
				rGrp.add(post, cap);
			}
			const rope = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.07, halfD * 2), ropeMat);
			rope.position.set(rx, 0.72, stairCenterZ);
			rGrp.add(rope);
			rGrp.visible = !isLocalInParty();
			vipRopes.push(rGrp);
			g.add(rGrp);
		};
		buildVipRope(-1);
		buildVipRope(1);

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
			new THREE.PlaneGeometry(5.6, 1.05),
			new THREE.MeshBasicMaterial({ map: bannerTex })
		);
		banner.position.set(0, STAGE_H + 3.30, 1.74);
		banner.rotation.y = Math.PI;
		g.add(banner);

		// Double-sided rooftop marquee sign (visible from inside and outside the hall)
		const roofSignHousing = new THREE.Mesh(new THREE.BoxGeometry(7.8, 1.48, 0.18), darkMat);
		roofSignHousing.position.set(0, 6.42, -1.65);
		g.add(roofSignHousing);
		for (const lx of [-3.2, 3.2]) {
			const leg = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.45, 0.16), trussMat);
			leg.position.set(lx, 5.65, -1.65);
			g.add(leg);
		}
		for (const ry of [5.66, 7.18]) {
			const strip = new THREE.Mesh(new THREE.BoxGeometry(7.86, 0.08, 0.22), trimPinkMat);
			strip.position.set(0, ry, -1.65);
			g.add(strip);
		}
		const roofSignMat = new THREE.MeshBasicMaterial({ map: bannerTex });
		const roofSignFront = new THREE.Mesh(new THREE.PlaneGeometry(7.6, 1.35), roofSignMat);
		roofSignFront.position.set(0, 6.42, -1.75);
		roofSignFront.rotation.y = Math.PI;
		const roofSignBack = new THREE.Mesh(new THREE.PlaneGeometry(7.6, 1.35), roofSignMat);
		roofSignBack.position.set(0, 6.42, -1.55);
		g.add(roofSignFront, roofSignBack);

		// Digital LED Mascot Screen on viewer's left side behind the banner
		const mc = document.createElement("canvas");
		mc.width = 512;
		mc.height = 512;
		const mCtx = mc.getContext("2d");
		const drawLedBackdrop = (img) => {
			mCtx.clearRect(0, 0, 512, 512);
			const bg = mCtx.createRadialGradient(256, 260, 30, 256, 260, 260);
			bg.addColorStop(0, "rgba(244,114,182,0.42)");
			bg.addColorStop(0.55, "rgba(56,189,248,0.22)");
			bg.addColorStop(1, "rgba(9,11,24,0.0)");
			mCtx.fillStyle = bg;
			mCtx.fillRect(0, 0, 512, 512);
			if (img && img.width > 0 && img.height > 0) {
				const scale = Math.min(500 / img.width, 500 / img.height);
				const dw = img.width * scale;
				const dh = img.height * scale;
				const dx = (512 - dw) * 0.5;
				const dy = Math.max(0, 512 - dh + 36);
				mCtx.drawImage(img, dx, dy, dw, dh);
			}
			// Subtle digital LED scanlines
			mCtx.fillStyle = "rgba(0,0,0,0.16)";
			for (let y = 0; y < 512; y += 6) {
				mCtx.fillRect(0, y, 512, 2);
			}
		};
		drawLedBackdrop(null);
		const mTex = new THREE.CanvasTexture(mc);
		if (THREE.SRGBColorSpace) mTex.colorSpace = THREE.SRGBColorSpace;
		mascotScreenMat = new THREE.MeshBasicMaterial({ map: mTex, transparent: true, opacity: 0.78 });
		const mascotScreen = new THREE.Mesh(new THREE.PlaneGeometry(2.75, 3.15), mascotScreenMat);
		mascotScreen.position.set(2.85, STAGE_H + 1.80, 1.755);
		mascotScreen.rotation.y = Math.PI;
		g.add(mascotScreen);

		const repoBase = (typeof SPKMOD_REPO_ASSETS === "string" && SPKMOD_REPO_ASSETS)
			? SPKMOD_REPO_ASSETS
			: "https://raw.githubusercontent.com/DJTOMATO/SpeakiRPG/main/";
		const mascotImg = new Image();
		mascotImg.crossOrigin = "anonymous";
		mascotImg.onload = () => {
			if (!mascotScreenMat) return;
			drawLedBackdrop(mascotImg);
			mTex.needsUpdate = true;
		};
		mascotImg.src = `${repoBase}assets/concert_backdrop_mascot.png`;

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
		const drumMat = new StdOrLambert({ color: 0xbe123c });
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

		// Climbable performer standing riser boxes (4 spots for party band members)
		const cyanTrimMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
		for (const r of STAGE_RISERS) {
			const box = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.34, 0.90), spkMat);
			box.position.set(r.x, STAGE_H + 0.17, r.z);
			const trimMat = r.color === 0x38bdf8 ? cyanTrimMat : new THREE.MeshBasicMaterial({ color: r.color });
			const boxTrim = new THREE.Mesh(new THREE.BoxGeometry(1.19, 0.05, 0.94), trimMat);
			boxTrim.position.set(r.x, STAGE_H + 0.33, r.z);
			g.add(box, boxTrim);
		}

		// Side-fill speaker towers on stage deck (angled inward)
		for (const side of [-1, 1]) {
			const sGrp = new THREE.Group();
			const cab = new THREE.Mesh(new THREE.BoxGeometry(0.68, 1.32, 0.62), spkMat);
			cab.position.y = 0.66;
			sGrp.add(cab);
			for (const gy of [0.36, 0.96]) {
				const gr = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.42, 0.04), grilleMat);
				gr.position.set(0, gy, -0.32);
				sGrp.add(gr);
			}
			sGrp.position.set(side * 3.85, STAGE_H, -0.35);
			sGrp.rotation.y = side * -0.45;
			g.add(sGrp);
		}

		// Stage-right keyboard stand with mini synth
		const kbStand = new THREE.Group();
		const kbBody = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.1, 0.36), darkMat);
		kbBody.position.y = 0.72;
		const kbKeys = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.04, 0.18), new THREE.MeshBasicMaterial({ color: 0xf8fafc }));
		kbKeys.position.set(0, 0.78, -0.06);
		kbStand.add(kbBody, kbKeys);
		for (const kx of [-0.36, 0.36]) {
			const leg = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.72, 0.05), trussMat);
			leg.position.set(kx, 0.36, 0);
			kbStand.add(leg);
		}
		kbStand.position.set(2.65, STAGE_H, 0.45);
		kbStand.rotation.y = -0.32;
		g.add(kbStand);

		// 4 stage-front floor uplights & 2 rear drum monitors
		for (const ux of [-3.6, -1.6, 1.6, 3.6]) {
			const up = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.12, 0.22), darkMat);
			up.position.set(ux, STAGE_H + 0.06, -1.86);
			const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.04, 8), ux < 0 ? cyanTrimMat : trimPinkMat);
			lens.position.set(ux, STAGE_H + 0.13, -1.86);
			g.add(up, lens);
		}
		for (const dx of [-1.25, 1.25]) {
			const dm = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.22, 0.34), spkMat);
			dm.position.set(dx, STAGE_H + 0.11, 0.88);
			dm.rotation.x = 0.35;
			g.add(dm);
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

		// Sky-piercing floor searchlights (active when band plays)
		const skyMounts = [
			[-3.6, STAGE_H + 0.14, -1.86, 0x38bdf8],
			[-1.6, STAGE_H + 0.14, -1.86, 0xf472b6],
			[1.6, STAGE_H + 0.14, -1.86, 0xfde047],
			[3.6, STAGE_H + 0.14, -1.86, 0xc084fc],
			[-6.1, 0.2, -2.0, 0x38bdf8],
			[6.1, 0.2, -2.0, 0xf472b6]
		];
		for (let i = 0; i < skyMounts.length; i++) {
			const [bx, by, bz, col] = skyMounts[i];
			const pivot = new THREE.Group();
			pivot.position.set(bx, by, bz);
			const beamMat = new THREE.MeshBasicMaterial({
				color: col,
				transparent: true,
				opacity: 0.12,
				side: THREE.DoubleSide,
				depthWrite: false,
				blending: THREE.AdditiveBlending
			});
			const beam = new THREE.Mesh(new THREE.ConeGeometry(1.25, 15.0, 16, 1, true), beamMat);
			beam.rotation.x = Math.PI;
			beam.position.y = 7.5;
			pivot.add(beam);
			pivot.visible = false;
			skyBeams.push({ pivot, mat: beamMat, phase: i * 0.95 });
			g.add(pivot);
		}

		// 2 vertical neon wing banners on outer stage towers
		for (const side of [-1, 1]) {
			const wbTex = makeTextBannerTexture(
				THREE,
				side < 0 ? "LIVE" : "ROCK",
				256, 640, "900 54px sans-serif",
				side < 0 ? "#38bdf8" : "#f472b6",
				"#fde047",
				side < 0 ? "#f472b6" : "#38bdf8"
			);
			const wb = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 2.4), new THREE.MeshBasicMaterial({ map: wbTex, side: THREE.DoubleSide }));
			wb.position.set(side * 6.2, 2.9, -1.85);
			wb.rotation.y = Math.PI;
			g.add(wb);
		}

		// VIP crimson carpet runner down the center aisle + glowing bollards
		const carpet = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.03, 17.6), new THREE.MeshStandardMaterial({ color: 0x881337, roughness: 0.92 }));
		carpet.position.set(0, 0.015, -10.9);
		g.add(carpet);
		for (const side of [-1, 1]) {
			const cBorder = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.036, 17.6), trimGoldMat);
			cBorder.position.set(side * 1.0, 0.018, -10.9);
			g.add(cBorder);
		}
		for (const bz of [-3.8, -6.4, -9.0, -11.6, -14.2, -16.8, -19.2]) {
			for (const side of [-1, 1]) {
				const bPost = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.42, 6), darkMat);
				bPost.position.set(side * 1.18, 0.21, bz);
				const bOrb = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), (bz === -19.2 || bz === -3.8) ? trimPinkMat : trimGoldMat);
				bOrb.position.set(side * 1.18, 0.48, bz);
				g.add(bPost, bOrb);
			}
		}

		// Entrance festival arch banner spanning front truss pillars
		const archTex = makeTextBannerTexture(THREE, "🎵 MONATIUM FEST 🎵", 512, 96, "900 38px sans-serif", "#38bdf8", "#fde047", "#f472b6");
		const archBoard = new THREE.Mesh(new THREE.PlaneGeometry(10.4, 1.15), new THREE.MeshBasicMaterial({ map: archTex, side: THREE.DoubleSide }));
		archBoard.position.set(0, 4.05, -19.2);
		archBoard.rotation.y = Math.PI;
		g.add(archBoard);
		for (const ax of [-5.3, 5.3]) {
			makeTrussTower(ax, -19.2, 4.3);
		}

		// --- 8. Lively Festival & Audience Area (expanded, tree-safe on -X side) ---
		// 7 rows of wooden benches with center aisle (up to 4 columns per side, skipping tree zone on -X)
		for (const rz of [-4.4, -6.5, -8.6, -10.8, -13.0, -15.2, -17.4]) {
			for (const rx of [-7.2, -5.4, -3.6, -1.8, 1.8, 3.6, 5.4, 7.2]) {
				if (rx === -7.2 && rz >= -9.0) continue;
				if (rx === -5.4 && rz === -6.5) continue;
				const seat = new THREE.Mesh(new THREE.BoxGeometry(1.28, 0.08, 0.42), woodMat);
				seat.position.set(rx, 0.38, rz);
				const back = new THREE.Mesh(new THREE.BoxGeometry(1.28, 0.38, 0.07), woodMat);
				back.position.set(rx, 0.58, rz - 0.18);
				g.add(seat, back);
				for (const lx of [-0.52, 0.52]) {
					const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.38, 0.36), darkMat);
					leg.position.set(rx + lx, 0.19, rz);
					g.add(leg);
				}
			}
		}
		// 2 VIP front-row lounge stools flanking the center aisle
		for (const sx of [-1.2, 1.2]) {
			const stool = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.1, 12), trimPinkMat);
			stool.position.set(sx, 0.38, -3.1);
			const sLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.14, 0.36, 8), darkMat);
			sLeg.position.set(sx, 0.18, -3.1);
			g.add(stool, sLeg);
		}

		// 4 Festival carts flanking the audience plaza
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
		makeCart(9.1, -5.2, 0x38bdf8);
		makeCart(9.1, -10.6, 0xfbbf24);
		makeCart(9.1, -16.0, 0x4ade80);
		makeCart(-8.8, -11.4, 0xa855f7);
		makeCart(-8.8, -16.4, 0xec4899);

		// Cozy side tables with glowing lanterns (tree-safe)
		for (const [tx, tz] of [
			[8.3, -3.6], [8.3, -7.8], [8.3, -13.2], [8.3, -18.2],
			[-8.2, -13.6], [-8.2, -18.2]
		]) {
			const tbl = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.08, 12), woodMat);
			tbl.position.set(tx, 0.62, tz);
			const tLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.18, 0.62, 8), darkMat);
			tLeg.position.set(tx, 0.31, tz);
			const lant = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), trimGoldMat);
			lant.position.set(tx, 0.77, tz);
			g.add(tbl, tLeg, lant);
		}

		// Festive flower planters / potted mini-trees (tree-safe)
		const leafMat = new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.85 });
		for (const [px, pz] of [[8.4, -4.4], [8.4, -18.8], [-8.4, -18.8], [-5.3, -18.8], [5.3, -18.8]]) {
			const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.24, 0.38, 10), woodMat);
			pot.position.set(px, 0.19, pz);
			const bush = new THREE.Mesh(new THREE.DodecahedronGeometry(0.36, 0), leafMat);
			bush.position.set(px, 0.64, pz);
			g.add(pot, bush);
		}

		// Festival light poles & criss-cross string-light garlands (tree-safe)
		const bColors = [0xf472b6, 0xfde047, 0x38bdf8, 0x4ade80, 0xc084fc];
		const addGarland = (x1, y1, z1, x2, y2, z2, steps = 6, sagAmt = 0.65) => {
			for (let i = 1; i < steps; i++) {
				const f = i / steps;
				const gx = x1 + (x2 - x1) * f;
				const gz = z1 + (z2 - z1) * f;
				const gy = y1 + (y2 - y1) * f - Math.sin(f * Math.PI) * sagAmt;
				const lb = new THREE.Mesh(new THREE.SphereGeometry(0.09, 6, 6), new THREE.MeshBasicMaterial({ color: bColors[i % bColors.length] }));
				lb.position.set(gx, gy, gz);
				g.add(lb);
			}
		};
		const addLightPole = (px, pz) => {
			const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 3.8, 8), darkMat);
			pole.position.set(px, 1.9, pz);
			const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), trimGoldMat);
			lamp.position.set(px, 3.85, pz);
			g.add(pole, lamp);
		};
		for (const pz of [-7.6, -13.4, -19.2]) addLightPole(8.6, pz);
		for (const pz of [-11.0, -15.2, -19.2]) addLightPole(-8.6, pz);

		// Side garlands
		addGarland(4.4, 4.6, -1.9, 8.6, 3.85, -7.6, 6, 0.65);
		addGarland(8.6, 3.85, -7.6, 8.6, 3.85, -13.4, 6, 0.55);
		addGarland(8.6, 3.85, -13.4, 8.6, 3.85, -19.2, 6, 0.55);
		addGarland(-4.4, 4.6, -1.9, -8.6, 3.85, -11.0, 7, 0.72);
		addGarland(-8.6, 3.85, -11.0, -8.6, 3.85, -15.2, 5, 0.45);
		addGarland(-8.6, 3.85, -15.2, -8.6, 3.85, -19.2, 5, 0.45);

		// Criss-cross overhead festival light spans across the expanded plaza
		addGarland(-8.6, 3.85, -11.0, 8.6, 3.85, -11.0, 14, 0.62);
		addGarland(-8.6, 3.85, -15.2, 8.6, 3.85, -15.2, 14, 0.62);
		addGarland(-8.6, 3.85, -19.2, 8.6, 3.85, -19.2, 14, 0.55);

		// Colorful floating balloon clusters (tree-safe)
		for (const [bx, bz] of [
			[-6.95, -2.6], [6.95, -2.6],
			[9.0, -7.2], [9.0, -13.0], [8.6, -19.2],
			[-8.6, -12.6], [-8.6, -19.2],
			[-5.3, -19.2], [5.3, -19.2]
		]) {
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

	function disposeNpcCrowd() {
		if (npcCrowdGroup && npcCrowdGroup.parent) {
			npcCrowdGroup.parent.remove(npcCrowdGroup);
		}
		for (const res of npcCrowdOwnedResources) {
			try {
				if (res && typeof res.dispose === "function") res.dispose();
			} catch (_) {}
		}
		npcCrowdOwnedResources = [];
		npcCrowdGroup = null;
		npcCrowdList = [];
		lastNpcOccCheckAt = 0;
	}

	function findVanillaSpeakiSource(gs) {
		let fallback = null;
		const inspect = (root) => {
			if (!root) return null;
			let hasSkinned = false;
			let hasSkinAttachment = false;
			try {
				root.traverse(o => {
					if (!o) return;
					if (o.isSkinnedMesh) hasSkinned = true;
					if (o.userData?.spkmodSkinAttachment) hasSkinAttachment = true;
				});
			} catch (_) {}
			if (!hasSkinned) return null;
			const sy = Number(root.children?.[0]?.scale?.y ?? root.scale?.y) || 1;
			const isNormalScale = sy >= 0.72 && sy <= 1.28;
			if (!hasSkinAttachment && isNormalScale) return root;
			if (!fallback || (!hasSkinAttachment && !fallback.userData?.__spkmodCleanPreferred)) fallback = root;
			return null;
		};
		const rpMap = gs?.remotePlayers?.remotePlayers;
		if (rpMap && typeof rpMap.values === "function") {
			for (const rp of rpMap.values()) {
				const found = inspect(rp?.avatar?.root);
				if (found) return found;
			}
		}
		const localFound = inspect(gs?.localAvatar?.root);
		if (localFound) return localFound;
		return fallback;
	}

	function buildNpcCrowd(THREE) {
		if (typeof spkmodCloneSceneWithSkins !== "function") return null;
		const gs = getGS();
		const srcRoot = findVanillaSpeakiSource(gs);
		if (!srcRoot) return null;

		const grp = new THREE.Group();
		grp.name = "spkmod_concert_npc_crowd";

		const stickHandleGeo = new THREE.CylinderGeometry(0.022, 0.022, 0.12, 6);
		const stickBladeGeo = new THREE.CylinderGeometry(0.026, 0.026, 0.36, 8);
		const handleMat = new THREE.MeshBasicMaterial({ color: 0x1e293b });
		const stickCols = [0x22d3ee, 0xf472b6, 0xfde047, 0x4ade80, 0xc084fc, 0xfb923c];
		const stickMats = stickCols.map(c => new THREE.MeshBasicMaterial({ color: c }));
		npcCrowdOwnedResources = [stickHandleGeo, stickBladeGeo, handleMat, ...stickMats];

		const tintPalette = [0xffffff, 0xffd1e6, 0xc7ecff, 0xc7f9d9, 0xfff3b0, 0xe8d5ff, 0xffdfc2, 0xffcfcf];
		const weaponNameRe = /weapon|staff|sword|shield|gun|rifle/i;

		// 26 scattered NPC Speaki seats across the expanded plaza (tree-safe; leaves 65+ open for players + Epicons)
		const seats = [
			// Row 0 (front): only 2 outer seats
			{ x: -3.94, z: -4.4, row: 0 }, { x: 3.94, z: -4.4, row: 0 },
			// Row 1: 3 scattered seats (avoiding tree at -5.4, -6.5)
			{ x: -3.26, z: -6.5, row: 1 }, { x: -1.46, z: -6.5, row: 1 }, { x: 3.94, z: -6.5, row: 1 },
			// Row 2: 5 scattered seats
			{ x: -3.94, z: -8.6, row: 2 }, { x: 1.46, z: -8.6, row: 2 }, { x: 3.26, z: -8.6, row: 2 }, { x: 5.74, z: -8.6, row: 2 }, { x: 7.54, z: -8.6, row: 2 },
			// Row 3: 5 scattered seats
			{ x: -5.06, z: -10.8, row: 3 }, { x: -3.26, z: -10.8, row: 3 }, { x: -2.14, z: -10.8, row: 3 }, { x: 1.46, z: -10.8, row: 3 }, { x: 3.94, z: -10.8, row: 3 },
			// Row 4: 5 scattered seats
			{ x: -3.94, z: -13.0, row: 4 }, { x: -1.46, z: -13.0, row: 4 }, { x: 2.14, z: -13.0, row: 4 }, { x: 3.26, z: -13.0, row: 4 }, { x: 5.74, z: -13.0, row: 4 },
			// Row 5 (expanded back): 3 scattered seats
			{ x: -6.86, z: -15.2, row: 5 }, { x: -2.14, z: -15.2, row: 5 }, { x: 7.54, z: -15.2, row: 5 },
			// Row 6 (expanded rear): 3 scattered seats
			{ x: -3.94, z: -17.4, row: 6 }, { x: 1.46, z: -17.4, row: 6 }, { x: 5.74, z: -17.4, row: 6 }
		];

		const excludeRe = /spine|chest|clavicle|neck|head|pelvis|hip/i;
		const list = [];
		const now = performance.now();

		seats.forEach((seat, idx) => {
			const cloned = spkmodCloneSceneWithSkins(srcRoot);
			if (!cloned) return;
			cloned.visible = true;
			cloned.position.set(0, 0, 0);
			cloned.rotation.set(0, 0, 0);
			cloned.scale.set(1, 1, 1);
			if (Array.isArray(cloned.children)) {
				for (const ch of cloned.children) {
					if (ch && !ch.isSprite && ch.scale && typeof ch.scale.set === "function") {
						ch.scale.set(1, 1, 1);
					}
				}
			}

			// Strip sprites, skin attachments, weapons/staves, ground rings, mod FX, held toys, and revive hat overlays
			const toRemove = [];
			cloned.traverse(obj => {
				if (!obj || obj === cloned) return;
				const nm = String(obj.name || "");
				if (
					obj.isSprite || obj.type === "Sprite" ||
					(obj.userData && (obj.userData.__spkmodFx || obj.userData.__spkmodHeldToy || obj.userData.spkmodSkinAttachment || obj.userData.speakiMagicStaff === true)) ||
					nm.startsWith("spkmod_") ||
					nm === "ReviveHatRoot"
				) {
					toRemove.push(obj);
					return;
				}
				if (obj.isMesh && !obj.isSkinnedMesh && weaponNameRe.test(nm)) {
					obj.visible = false;
					return;
				}
				if (obj.isMesh && obj.geometry && (obj.geometry.type === "RingGeometry" || obj.geometry.type === "CircleGeometry") && Math.abs(obj.rotation.x + Math.PI / 2) < 0.05) {
					obj.visible = false;
				}
			});
			for (const r of toRemove) {
				if (r.parent) r.parent.remove(r);
			}

			// Restore vanilla material if modded and apply a clean pastel tint per NPC
			const tintHex = tintPalette[idx % tintPalette.length];
			const tintOneMat = (mat) => {
				if (!mat || typeof mat.clone !== "function") return mat;
				const m = mat.clone();
				if (m.color && typeof m.color.setHex === "function") m.color.setHex(tintHex);
				npcCrowdOwnedResources.push(m);
				return m;
			};
			cloned.traverse(obj => {
				if (!obj || !obj.isSkinnedMesh) return;
				obj.visible = true;
				const baseMat = (obj.userData && obj.userData.__spkmodSkinOrigMat !== undefined)
					? obj.userData.__spkmodSkinOrigMat
					: obj.material;
				if (Array.isArray(baseMat)) {
					obj.material = baseMat.map(tintOneMat);
				} else if (baseMat) {
					obj.material = tintOneMat(baseMat);
				}
			});

			const npc = new THREE.Group();
			npc.position.set(seat.x, 0.36, seat.z);

			const inner = new THREE.Group();
			inner.add(cloned);
			npc.add(inner);

			const armBases = [];
			if (typeof spkmodSkinFindSkeletonBones === "function") {
				const bones = spkmodSkinFindSkeletonBones(cloned);
				const attachLightstick = (handBone, isLeft, colorIdx) => {
					if (!handBone || !handBone.isBone) return;
					const holder = new THREE.Group();
					const scale = (typeof spkmodSkinGetBoneToMeterScale === "function")
						? spkmodSkinGetBoneToMeterScale(cloned, handBone, bones?.head, bones?.reviveHat)
						: 1;
					holder.scale.setScalar(scale);
					const fSign = isLeft ? -1 : 1;
					const stick = new THREE.Group();
					const hMesh = new THREE.Mesh(stickHandleGeo, handleMat);
					hMesh.position.y = 0.06;
					const bMesh = new THREE.Mesh(stickBladeGeo, stickMats[colorIdx % stickMats.length]);
					bMesh.position.y = 0.28;
					stick.add(hMesh, bMesh);
					const dirVec = new THREE.Vector3(-0.68, -0.56, fSign * 0.48).normalize();
					stick.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dirVec);
					stick.position.set(0.02, -0.14, fSign * 0.14);
					holder.add(stick);
					handBone.add(holder);
				};
				const pushArmChain = (handBone, side) => {
					if (!handBone || !handBone.isBone) return;
					const forearm = handBone.parent && handBone.parent.isBone && !excludeRe.test(String(handBone.parent.name || "")) ? handBone.parent : null;
					const upper = forearm && forearm.parent && forearm.parent.isBone && !excludeRe.test(String(forearm.parent.name || "")) ? forearm.parent : null;
					if (upper) armBases.push({ bone: upper, side, role: "upper", rx: upper.rotation.x, ry: upper.rotation.y, rz: upper.rotation.z });
					if (forearm) armBases.push({ bone: forearm, side, role: "forearm", rx: forearm.rotation.x, ry: forearm.rotation.y, rz: forearm.rotation.z });
					armBases.push({ bone: handBone, side, role: "hand", rx: handBone.rotation.x, ry: handBone.rotation.y, rz: handBone.rotation.z });
				};
				if (bones?.rightHand) {
					cloned.updateMatrixWorld(true);
					attachLightstick(bones.rightHand, false, idx);
					pushArmChain(bones.rightHand, 1);
				}
				if (bones?.leftHand) {
					if (idx % 2 === 0) attachLightstick(bones.leftHand, true, idx + 1);
					pushArmChain(bones.leftHand, -1);
				}
			}

			grp.add(npc);
			list.push({
				root: npc,
				inner,
				armBases,
				wx: STAGE_X + seat.x,
				wz: STAGE_Z + seat.z,
				row: seat.row,
				col: seat.x,
				animType: Math.floor(Math.random() * 5),
				phase: Math.random() * Math.PI * 2,
				speed: 0.85 + Math.random() * 0.35,
				nextSwitchAt: now + 6000 + Math.random() * 6000
			});
		});

		// 10 animated Epicon fans seated across the outer bench columns & expanded back rows (tree-safe)
		if (typeof spkmodBuildEpicon === "function" && typeof spkmodVehMat === "function") {
			const epiconSeats = [
				{ x: -5.74, z: -4.4, row: 0 }, { x: 5.74, z: -4.4, row: 0 },
				{ x: 5.06, z: -6.5, row: 1 },
				{ x: -5.06, z: -8.6, row: 2 },
				{ x: -5.74, z: -10.8, row: 3 }, { x: 7.54, z: -10.8, row: 3 },
				{ x: -5.06, z: -13.0, row: 4 }, { x: 5.06, z: -13.0, row: 4 },
				{ x: 5.74, z: -15.2, row: 5 }, { x: -7.54, z: -17.4, row: 6 }
			];
			epiconSeats.forEach((seat) => {
				const epParts = [];
				const epInner = new THREE.Group();
				spkmodBuildEpicon(THREE, epInner, epParts, color => spkmodVehMat(THREE, color).clone());
				if (typeof spkmodNormalizeObjectSize === "function") {
					spkmodNormalizeObjectSize(epInner, 0.86);
				} else {
					epInner.scale.setScalar(0.5);
				}
				epInner.traverse(obj => {
					if (!obj || !obj.isMesh) return;
					if (obj.geometry) npcCrowdOwnedResources.push(obj.geometry);
					if (obj.material) {
						if (Array.isArray(obj.material)) {
							for (const m of obj.material) npcCrowdOwnedResources.push(m);
						} else {
							npcCrowdOwnedResources.push(obj.material);
						}
					}
				});
				const epRoot = new THREE.Group();
				epRoot.position.set(seat.x, 0.42, seat.z);
				epRoot.rotation.y = -seat.x * 0.04;
				epRoot.add(epInner);
				grp.add(epRoot);
				list.push({
					root: epRoot,
					inner: epInner,
					isEpicon: true,
					epParts,
					armBases: [],
					wx: STAGE_X + seat.x,
					wz: STAGE_Z + seat.z,
					row: seat.row,
					col: seat.x,
					animType: Math.floor(Math.random() * 5),
					phase: Math.random() * Math.PI * 2,
					speed: 0.85 + Math.random() * 0.35,
					nextSwitchAt: now + 6000 + Math.random() * 6000
				});
			});
		}

		if (list.length === 0) return null;
		return { group: grp, list };
	}

	function syncNpcCrowd(isActive = false) {
		const enabled = window.spkmodConcertNpcCrowdEnabled !== false;
		if (!stageGroup || !enabled) {
			disposeNpcCrowd();
			return;
		}
		if (!isActive) {
			if (npcCrowdGroup) npcCrowdGroup.visible = false;
			return;
		}
		if (npcCrowdGroup && npcCrowdGroup.parent === stageGroup) {
			npcCrowdGroup.visible = true;
			return;
		}
		const THREE = getThree();
		if (!THREE) return;
		disposeNpcCrowd();
		const built = buildNpcCrowd(THREE);
		if (!built) return;
		npcCrowdGroup = built.group;
		npcCrowdList = built.list;
		npcCrowdGroup.visible = true;
		stageGroup.add(npcCrowdGroup);
	}

	window.spkmodSetConcertNpcCrowdEnabled = (enabled) => {
		const on = !!enabled;
		window.spkmodConcertNpcCrowdEnabled = on;
		try { localStorage.setItem("spkmod-concert-npc-crowd", on ? "true" : "false"); } catch (_) {}
		if (typeof lunPanelElements !== "undefined" && lunPanelElements.concertNpcCrowdToggleInput) {
			lunPanelElements.concertNpcCrowdToggleInput.checked = on;
		}
		syncNpcCrowd(isConcertActive());
	};

	function disposeConcertStage() {
		disposeNpcCrowd();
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
		skyBeams = [];
		activeSparks = [];
		vipRopes = [];
		mascotScreenMat = null;
		for (const av of [...clampedAvatars.keys()]) restoreClampedAvatarScale(av);
		clampedAvatars.clear();
		wasOnStageDeck = false;
		lastLeaderCheckAt = 0;
		cachedIsLeader = false;
		syncStageLeaderLock(false);
		setConcertBgmMuted(false);
		window.spkmodMusicJam?.syncStageUi?.();
	}

	function tickConcertStage() {
		if (!stageGroup || !isInConcertZone()) {
			disposeConcertStage();
			return;
		}
		const now = performance.now();
		const t = now * 0.001;
		const active = now < bandActiveUntil;
		const inParty = isLocalInParty();

		const prevOnStageDeck = wasOnStageDeck;
		const otherPartyOnStage = inParty && !wasOnStageDeck && isStageOccupiedByOtherParty();
		// Show VIP rope barriers when local player is not in a party or another party is on stage
		for (const vr of vipRopes) vr.visible = (!inParty || otherPartyOnStage);
		if (!inParty || otherPartyOnStage) {
			if (now - stageBuiltAt >= 3500) {
				const myPos = getGS()?.playerContainer?.position;
				if (myPos && myPos.x >= 721.5 && myPos.x <= 734.5 && myPos.z >= 268.8 && myPos.z <= 273.6) {
					const dFront = Math.abs(myPos.z - 268.8);
					const dBack = Math.abs(273.6 - myPos.z);
					const dLeft = Math.abs(myPos.x - 721.5);
					const dRight = Math.abs(734.5 - myPos.x);
					const m = Math.min(dFront, dBack, dLeft, dRight);
					if (m === dFront) myPos.z = 268.6;
					else if (m === dLeft) myPos.x = 721.3;
					else if (m === dRight) myPos.x = 734.7;
					else myPos.z = 273.8;
					if (otherPartyOnStage) showStageOccupiedToast();
					else showPartyOnlyToast();
				}
				wasOnStageDeck = false;
			}
			lastLeaderCheckAt = 0;
			cachedIsLeader = false;
			syncStageLeaderLock(false);
		} else {
			const myPos = getGS()?.playerContainer?.position;
			if (myPos) {
				if (wasOnStageDeck && myPos.x >= DECK_MIN_X - 0.2 && myPos.x <= DECK_MAX_X + 0.2 && myPos.z > 272.65 && myPos.z <= 274.2) {
					myPos.z = 272.65;
				} else if (!wasOnStageDeck && myPos.x >= DECK_MIN_X - 0.1 && myPos.x <= DECK_MAX_X + 0.1 && myPos.z > 272.65 && myPos.z < 273.75) {
					myPos.z = 273.75;
				}
				wasOnStageDeck = (myPos.x >= DECK_MIN_X - 0.15 && myPos.x <= DECK_MAX_X + 0.15 && myPos.z >= DECK_MIN_Z - 0.1 && myPos.z <= 272.75);
			}
			if (wasOnStageDeck) {
				if (now - lastLeaderCheckAt >= 250) {
					lastLeaderCheckAt = now;
					cachedIsLeader = isLocalPartyLeader();
				}
				syncStageLeaderLock(cachedIsLeader);
				if (active || !stageIdleSince) {
					stageIdleSince = now;
				} else if (now - stageIdleSince >= 90000) {
					ejectLocalFromStage("concertStageIdleKickMsg", "🎸 Stepped off the Concert Stage (idle — no music playing)");
				}
			} else {
				stageIdleSince = 0;
				lastLeaderCheckAt = 0;
				cachedIsLeader = false;
				syncStageLeaderLock(false);
			}
		}
		if (wasOnStageDeck !== prevOnStageDeck) {
			window.spkmodMusicJam?.syncStageUi?.();
		}
		const myPosForBgm = getGS()?.playerContainer?.position;
		const inConcertAudioZone = wasOnStageDeck || (active && !!myPosForBgm && Math.hypot(myPosForBgm.x - STAGE_X, myPosForBgm.z - STAGE_Z) <= 32);
		setConcertBgmMuted(inConcertAudioZone);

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
		if (mascotScreenMat) {
			mascotScreenMat.opacity = active ? (0.94 + Math.sin(t * 4) * 0.06) : 0.78;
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

		// Sky-piercing floor searchlights
		for (const sb of skyBeams) {
			sb.pivot.visible = active;
			if (active) {
				sb.pivot.rotation.z = Math.sin(t * 0.9 + sb.phase) * 0.42;
				sb.pivot.rotation.x = Math.cos(t * 0.7 + sb.phase) * 0.28;
				sb.mat.opacity = 0.11 + Math.sin(t * 3.8 + sb.phase) * 0.04;
			}
		}

		// Pyrotechnic spark jets from front stage edge while active
		if (active && now - lastSparkSpawn > 160) {
			lastSparkSpawn = now;
			const THREE = getThree();
			if (THREE && stageGroup) {
				const nozzles = [-3.8, -1.8, 1.8, 3.8];
				const nx = nozzles[Math.floor(Math.random() * nozzles.length)];
				const spCol = Math.random() < 0.5 ? "#fde047" : "#f472b6";
				const sp = new THREE.Sprite(makeNoteSpriteMat(THREE, "•", spCol));
				sp.scale.set(0.28, 0.28, 1);
				sp.position.set(nx + (Math.random() - 0.5) * 0.2, STAGE_H + 0.12, -1.9);
				stageGroup.add(sp);
				activeSparks.push({ sprite: sp, born: now, life: 950, vx: (Math.random() - 0.5) * 0.8, vy: 3.2 + Math.random() * 1.4 });
			}
		}
		for (let i = activeSparks.length - 1; i >= 0; i--) {
			const sk = activeSparks[i];
			const age = now - sk.born;
			if (age >= sk.life) {
				if (sk.sprite.parent) sk.sprite.parent.remove(sk.sprite);
				activeSparks.splice(i, 1);
				continue;
			}
			const dt = 0.016;
			sk.vy -= 4.2 * dt;
			sk.sprite.position.x += sk.vx * dt;
			sk.sprite.position.y += sk.vy * dt;
			const s = 0.28 * (1 - age / sk.life);
			sk.sprite.scale.set(s, s, 1);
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

		// Sync & animate real Speaki NPC concert crowd (only visible during active concerts)
		syncNpcCrowd(active);
		if (active && npcCrowdGroup && npcCrowdGroup.visible && npcCrowdList.length > 0) {
			if (now - lastNpcOccCheckAt >= 400) {
				lastNpcOccCheckAt = now;
				const gsOcc = getGS();
				const occupied = [];
				if (gsOcc?.playerContainer?.position) occupied.push(gsOcc.playerContainer.position);
				const rpMap = gsOcc?.remotePlayers?.remotePlayers;
				if (rpMap && typeof rpMap.values === "function") {
					for (const rp of rpMap.values()) {
						const p = rp?.container?.position;
						if (p && p.z < 270.0 && p.z > 249.0) occupied.push(p);
					}
				}
				for (const npc of npcCrowdList) {
					let blocked = false;
					for (const p of occupied) {
						if (Math.hypot(p.x - npc.wx, p.z - npc.wz) < 0.72) {
							blocked = true;
							break;
						}
					}
					npc.root.visible = !blocked;
				}
			}
			for (const npc of npcCrowdList) {
				if (!npc.root.visible) continue;
				if (now >= npc.nextSwitchAt) {
					npc.animType = Math.floor(Math.random() * 5);
					npc.nextSwitchAt = now + 6000 + Math.random() * 6000;
				}
				const tt = t * npc.speed + npc.phase;
				if (npc.isEpicon) {
					const hop = Math.abs(Math.sin(tt * 6.2));
					npc.inner.position.y = hop * 0.16;
					npc.inner.rotation.set(Math.sin(tt * 6.2) * 0.07, Math.sin(tt * 2.8) * 0.18, Math.sin(tt * 3.1) * 0.10);
					for (const part of npc.epParts) {
						if (part.type === "wingFlap") {
							part.node.rotation.z = part.baseZ + part.side * Math.sin(tt * 9.5) * part.amp * 0.9;
						} else if (part.type === "legWalk") {
							part.node.rotation.x = Math.sin(tt * 7.5) * part.side * 0.35;
						}
					}
					continue;
				}
				const poseArms = (fn) => {
					for (const ab of npc.armBases) fn(ab);
				};
				if (npc.animType === 0) {
					// Cheerful dual-pump bounce
					const p = Math.sin(tt * 8.5);
					npc.inner.position.y = Math.abs(p) * 0.16;
					npc.inner.rotation.set(p * 0.08, 0, 0);
					poseArms(ab => {
						if (ab.role === "upper") ab.bone.rotation.set(ab.rx, ab.ry - ab.side * (1.0 + p * 0.5), ab.rz - (0.4 + p * 0.3));
						else if (ab.role === "forearm") ab.bone.rotation.set(ab.rx, ab.ry - ab.side * (0.4 + p * 0.3), ab.rz - (0.3 + p * 0.2));
					});
				} else if (npc.animType === 1) {
					// Wota diagonal sweep
					const s = Math.sin(tt * 5.2);
					npc.inner.position.y = Math.abs(s) * 0.12;
					npc.inner.rotation.set(0.05, s * 0.28, s * 0.12);
					poseArms(ab => {
						if (ab.role === "upper") ab.bone.rotation.set(ab.rx + s * 0.28, ab.ry - ab.side * (0.9 + s * ab.side * 0.55), ab.rz - (0.55 - s * ab.side * 0.45));
						else if (ab.role === "forearm") ab.bone.rotation.set(ab.rx + s * 0.2, ab.ry - ab.side * 0.3, ab.rz - (0.35 - s * ab.side * 0.3));
					});
				} else if (npc.animType === 2) {
					// Excited hop & wiggle
					const h = Math.abs(Math.sin(tt * 7.2));
					npc.inner.position.y = h * 0.22;
					npc.inner.rotation.set(0, 0, Math.sin(tt * 10) * 0.12);
					poseArms(ab => {
						if (ab.role === "upper") ab.bone.rotation.set(ab.rx, ab.ry - ab.side * 1.15, ab.rz - (1.0 + Math.sin(tt * 11) * 0.25));
						else if (ab.role === "forearm") ab.bone.rotation.set(ab.rx + ab.side * Math.sin(tt * 11) * 0.35, ab.ry - ab.side * 0.35, ab.rz - 0.35);
					});
				} else if (npc.animType === 3) {
					// Chill head-bob & sway
					const sw = Math.sin(tt * 3.4);
					npc.inner.position.y = Math.abs(sw) * 0.06;
					npc.inner.rotation.set(Math.sin(tt * 6.8) * 0.06, sw * 0.14, sw * 0.1);
					poseArms(ab => {
						if (ab.role === "upper") ab.bone.rotation.set(ab.rx, ab.ry - ab.side * (0.7 + sw * 0.28), ab.rz - (0.35 + sw * ab.side * 0.2));
					});
				} else {
					// Synchronized row-wave cheer
					const w = Math.sin(t * 4.5 - npc.col * 0.45 - npc.row * 0.55);
					npc.inner.position.y = Math.max(0, w) * 0.24;
					npc.inner.rotation.set(w * 0.08, 0, 0);
					poseArms(ab => {
						if (ab.role === "upper") ab.bone.rotation.set(ab.rx, ab.ry - ab.side * (1.05 + w * 0.55), ab.rz - (0.65 + w * 0.45));
					});
				}
			}
		}

		// Normalize Giant/Mini Potion scales inside the Concert Hall using avatar.setVisualScale(1000)
		const seenClamped = new Set();
		const clampAvatarInHall = (avatar, realPermille) => {
			if (!avatar || typeof avatar.setVisualScale !== "function") return;
			const curVisScale = Number(avatar.root?.children?.[0]?.scale?.y) || 1;
			const perm = Number(realPermille) || 1000;
			if (perm !== 1000 || Math.abs(curVisScale - 1) > 0.15 || clampedAvatars.has(avatar)) {
				clampedAvatars.set(avatar, perm);
				if (Math.abs(curVisScale - 1) > 0.01) {
					try { avatar.setVisualScale(1000); } catch (_) {}
				}
				seenClamped.add(avatar);
			}
		};
		const gsScale = getGS();
		if (gsScale?.playerContainer?.position && isInConcertHallArea(gsScale.playerContainer.position)) {
			const myPerm = gsScale.myVisualScalePermille ?? gsScale.parts?.localAvatar?.myVisualScalePermille ?? 1000;
			clampAvatarInHall(gsScale.localAvatar, myPerm);
		}
		const rpScaleMap = gsScale?.remotePlayers?.remotePlayers;
		if (rpScaleMap && typeof rpScaleMap.values === "function") {
			for (const rp of rpScaleMap.values()) {
				const p = rp?.container?.position;
				if (!p || !isInConcertHallArea(p)) continue;
				clampAvatarInHall(rp.avatar, rp.visualScalePermille ?? 1000);
			}
		}
		for (const av of [...clampedAvatars.keys()]) {
			if (!seenClamped.has(av)) restoreClampedAvatarScale(av);
		}

		animRaf = requestAnimationFrame(tickConcertStage);
	}

	function disposeOtherChannelSign() {
		if (otherChannelSignGroup) {
			if (otherChannelSignGroup.parent) otherChannelSignGroup.parent.remove(otherChannelSignGroup);
			otherChannelSignGroup.traverse(obj => {
				if (obj.geometry && typeof obj.geometry.dispose === "function") obj.geometry.dispose();
				if (obj.material) {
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
		otherChannelSignGroup = null;
		otherChannelSignScene = null;
		otherChannelSignLang = "";
	}

	function buildOtherChannelSign(THREE) {
		const g = new THREE.Group();
		g.name = "spkmod-concert-ch1-sign";
		g.position.set(STAGE_X, 0, STAGE_Z - 1.2);

		const postMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.55, metalness: 0.45 });
		const frameMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.4, metalness: 0.35 });
		const neonMat = new THREE.MeshBasicMaterial({ color: 0xf472b6 });

		const base = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.56, 0.14, 14), postMat);
		base.position.y = 0.07;
		g.add(base);

		const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 2.25, 10), postMat);
		post.position.y = 1.125;
		g.add(post);

		const board = new THREE.Mesh(new THREE.BoxGeometry(3.8, 1.55, 0.18), frameMat);
		board.position.y = 2.3;
		g.add(board);

		const border = new THREE.Mesh(new THREE.BoxGeometry(3.92, 1.67, 0.12), neonMat);
		border.position.y = 2.3;
		g.add(border);

		const line1 = typeof tCustom === "function" ? tCustom("concertCh1SignLine1", "🎸 Go to Channel 1") : "🎸 Go to Channel 1";
		const line2 = typeof tCustom === "function" ? tCustom("concertCh1SignLine2", "for a surprise! ✨") : "for a surprise! ✨";
		const c = document.createElement("canvas");
		c.width = 768;
		c.height = 300;
		const ctx = c.getContext("2d");
		ctx.fillStyle = "#0b1022";
		ctx.fillRect(0, 0, c.width, c.height);
		const grad = ctx.createLinearGradient(0, 0, c.width, 0);
		grad.addColorStop(0, "#f472b6");
		grad.addColorStop(0.5, "#fde047");
		grad.addColorStop(1, "#38bdf8");
		ctx.strokeStyle = grad;
		ctx.lineWidth = 10;
		ctx.strokeRect(8, 8, c.width - 16, c.height - 16);
		ctx.textAlign = "center";
		ctx.textBaseline = "middle";
		ctx.fillStyle = grad;
		ctx.font = "900 54px sans-serif";
		ctx.fillText(line1, c.width / 2, 112);
		ctx.fillStyle = "#fef08a";
		ctx.font = "800 44px sans-serif";
		ctx.fillText(line2, c.width / 2, 198);

		const tex = new THREE.CanvasTexture(c);
		tex.needsUpdate = true;
		const faceMat = new THREE.MeshBasicMaterial({ map: tex });
		const front = new THREE.Mesh(new THREE.PlaneGeometry(3.64, 1.4), faceMat);
		front.position.set(0, 2.3, -0.095);
		front.rotation.y = Math.PI;
		const back = new THREE.Mesh(new THREE.PlaneGeometry(3.64, 1.4), faceMat);
		back.position.set(0, 2.3, 0.095);
		g.add(front, back);
		return g;
	}

	function ensureConcertStage() {
		const gs = getGS();
		const THREE = getThree();
		if (!gs?.scene || !THREE) {
			if (stageGroup) disposeConcertStage();
			if (otherChannelSignGroup) disposeOtherChannelSign();
			return;
		}
		if (isInConcertZone()) {
			if (otherChannelSignGroup) disposeOtherChannelSign();
			if (stageGroup && stageScene === gs.scene && stageGroup.parent === gs.scene) {
				if (!animRaf) animRaf = requestAnimationFrame(tickConcertStage);
				return;
			}
			disposeConcertStage();
			stageGroup = buildConcertStage(THREE);
			stageScene = gs.scene;
			stageBuiltAt = performance.now();
			const initPos = gs?.playerContainer?.position;
			wasOnStageDeck = !!(initPos && initPos.x >= DECK_MIN_X - 0.15 && initPos.x <= DECK_MAX_X + 0.15 && initPos.z >= DECK_MIN_Z - 0.1 && initPos.z <= 272.75);
			gs.scene.add(stageGroup);
			syncNpcCrowd(isConcertActive());
			animRaf = requestAnimationFrame(tickConcertStage);
			return;
		}
		if (stageGroup) disposeConcertStage();
		if (isInOtherChannelConcertZone()) {
			const lang = getCurrentLang();
			if (otherChannelSignGroup && otherChannelSignScene === gs.scene && otherChannelSignGroup.parent === gs.scene && otherChannelSignLang === lang) {
				return;
			}
			disposeOtherChannelSign();
			otherChannelSignGroup = buildOtherChannelSign(THREE);
			otherChannelSignScene = gs.scene;
			otherChannelSignLang = lang;
			gs.scene.add(otherChannelSignGroup);
			return;
		}
		if (otherChannelSignGroup) disposeOtherChannelSign();
	}

	if (typeof spkmodI18nRenderers !== "undefined") {
		spkmodI18nRenderers.push(() => {
			if (otherChannelSignGroup) {
				disposeOtherChannelSign();
				ensureConcertStage();
			}
		});
	}

	// Automatically react to any local or remote music jam activity on the stage
	window.addEventListener("spkmod-jam-activity", (e) => {
		const pos = e?.detail?.worldPos;
		if (pos) notifyBandActivity(pos);
	});

	function isLocalInConcertHall() {
		return isInConcertHallArea(getGS()?.playerContainer?.position);
	}

	const voiceAudioBuffers = new WeakSet();
	let voiceDuckHooked = false;
	function installConcertVoiceDuckHook() {
		try {
			const THREE = getThree();
			if (!THREE) return false;
			let didLoad = false;
			let didPlay = false;
			const loaderProto = THREE.AudioLoader && THREE.AudioLoader.prototype;
			if (loaderProto && typeof loaderProto.load === "function") {
				if (!loaderProto.load.__spkmodVoiceDuckHooked) {
					const origLoad = loaderProto.load;
					const wrappedLoad = function (url, onLoad, onProgress, onError) {
						const isVoice = typeof url === "string" && /\/audio\/voice\//i.test(url);
						if (isVoice && typeof onLoad === "function") {
							const origOnLoad = onLoad;
							onLoad = function (buffer) {
								if (buffer && typeof buffer === "object") {
									try { voiceAudioBuffers.add(buffer); } catch (_) {}
								}
								return origOnLoad.apply(this, arguments);
							};
						}
						return origLoad.call(this, url, onLoad, onProgress, onError);
					};
					wrappedLoad.__spkmodVoiceDuckHooked = true;
					loaderProto.load = wrappedLoad;
				}
				didLoad = true;
			}
			const audioProto = THREE.Audio && THREE.Audio.prototype;
			if (audioProto && typeof audioProto.play === "function") {
				if (!audioProto.play.__spkmodVoiceDuckHooked) {
					const origPlay = audioProto.play;
					const wrappedPlay = function () {
						try {
							if (this && this.buffer && voiceAudioBuffers.has(this.buffer) && !this.__spkmodVoiceDucked && isLocalInConcertHall()) {
								const g = this.gain && this.gain.gain;
								if (g && typeof g.value === "number") {
									g.value *= 0.3;
									this.__spkmodVoiceDucked = true;
								}
							}
						} catch (_) {}
						return origPlay.apply(this, arguments);
					};
					wrappedPlay.__spkmodVoiceDuckHooked = true;
					audioProto.play = wrappedPlay;
				}
				didPlay = true;
			}
			voiceDuckHooked = didLoad && didPlay;
			return voiceDuckHooked;
		} catch (_) {
			return false;
		}
	}

	if (!installConcertVoiceDuckHook()) {
		const vdTimer = setInterval(() => {
			if (installConcertVoiceDuckHook()) clearInterval(vdTimer);
		}, 100);
	}

	setInterval(ensureConcertStage, 1000);
	ensureConcertStage();

	return {
		isInConcertZone,
		isOnConcertStage,
		isInConcertHallArea,
		isLocalInConcertHall,
		canLocalStartConcertJam,
		canLocalJoinConcertJam,
		isLocalInParty,
		isStageOccupiedByOtherParty,
		getLocalPartyMemberNames,
		isLocalPartyLeader,
		getConcertStageLift,
		notifyBandActivity,
		isConcertActive,
		handleStageClearCommand,
		onGlasStageClearIssued,
		syncVisibility: ensureConcertStage
	};
})();
window.spkmodConcertStage = spkmodConcertStage;
