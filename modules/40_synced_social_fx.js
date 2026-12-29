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
const spkmodSyncedSocialFx = (function () {
	"use strict";

	function tFx(key, ...args) {
		return typeof t === "function" ? t(key, ...args) : key;
	}
	const EMOTES = [
		{ id: "sleep", icon: "💤", label: "Sleep", loop: true },
		{ id: "spin", icon: "🌀", label: "Spin", loop: true },
		{ id: "cheer", icon: "🎉", label: "Cheer", loop: true },
		{ id: "panic", icon: "😱", label: "Panic", loop: true },
		{ id: "levitate", icon: "🧘", label: "Levitate", loop: true },
		{ id: "bow", icon: "🙇", label: "Bow", loop: false },
		{ id: "sit", icon: "🪑", label: "Sit", loop: true },
		{ id: "squash", icon: "🍮", label: "Squash", loop: true },
		{ id: "wota", icon: "🎇", label: "Wota Dance", loop: true },
		{ id: "wave", icon: "👋", label: "Wave", loop: true },
		{ id: "clap", icon: "👏", label: "Clap", loop: true },
		{ id: "salute", icon: "🫡", label: "Salute", loop: true },
		{ id: "shrug", icon: "🤷", label: "Shrug", loop: true },
		{ id: "crawl", icon: "🐛", label: "Crawl", loop: true }
	];
	window.spkmodGetSyncedEmoteLabel = (id) => {
		const tr = tFx("emote_" + id);
		if (tr && tr !== "emote_" + id) return tr;
		const found = EMOTES.find(e => e.id === id);
		return found ? found.label : id;
	};
	const EMOTE_SET = new Set(EMOTES.map(e => e.id));
	window.spkmodSyncedEmotesList = EMOTES;

	const STICKER_PRESETS = ["❤️", "😂", "👏", "🔥", "❓", "⭐", "🎵", "✨", "😭", "💢"];
	const HELD_TOYS = [
		{ id: "", icon: "✖", label: "None" },
		{ id: "glowstick", icon: "🔦", label: "Glowstick" },
		{ id: "lollipop", icon: "🍭", label: "Lollipop" },
		{ id: "wand", icon: "✨", label: "Magic Wand" },
		{ id: "umbrella", icon: "☂️", label: "Umbrella" },
		{ id: "mic", icon: "🎤", label: "Microphone" },
		{ id: "signboard", icon: "📌", label: "Signboard" },
		{ id: "boba", icon: "🧋", label: "Boba Cup" },
		{ id: "sparkler", icon: "🎇", label: "Sparkler" },
		{ id: "hotteok", icon: "🥞", label: "Hotteok" },
		{ id: "winter_cake", icon: "🍰", label: "Winter Cake" },
		{ id: "tea_cup", icon: "🍵", label: "Hot Tea Cup" },
		{ id: "ghost_lantern", icon: "🏮", label: "Ghost Lantern" },
		{ id: "ectoplasm_boba", icon: "🧋", label: "Ectoplasm Boba" }
	];
	const HELD_TOY_SET = new Set(HELD_TOYS.map(t => t.id));
	const HELD_TOY_ID_TO_CODE = new Map();
	const HELD_TOY_CODE_TO_ID = new Map();
	HELD_TOYS.forEach((t) => {
		if (!t.id) return;
		const code = HELD_TOY_ID_TO_CODE.size + 1;
		HELD_TOY_ID_TO_CODE.set(t.id, code);
		HELD_TOY_CODE_TO_ID.set(code, t.id);
	});
	window.spkmodHeldToyIdToCode = (id) => HELD_TOY_ID_TO_CODE.get(String(id || "").trim().toLowerCase()) || 0;
	window.spkmodHeldToyCodeToId = (code) => HELD_TOY_CODE_TO_ID.get(Number(code)) || null;
	const PAIRED_LABELS = {
		highfive: "🙌 High-Five",
		hug: "🤗 Hug",
		headpat: "👋 Headpat"
	};
	const MOVE_EPS = 0.08;

	const lsGet = (k, d) => { try { const v = localStorage.getItem(k); return v !== null ? v : d; } catch (_) { return d; } };
	const lsSet = (k, v) => { try { localStorage.setItem(k, v); } catch (_) {} };
	const getGS = () => (typeof gameState !== "undefined" ? gameState : window.gameState);
	const getThree = () => (typeof spkmodGetThreeIfReady === "function" ? spkmodGetThreeIfReady() : null) || window.THREE;

	function getRoomCtx() {
		const gs = getGS();
		const channel = typeof window.spkmodGetCurrentChannel === "function"
			? window.spkmodGetCurrentChannel(gs)
			: Math.max(1, parseInt(gs?.getCurrentChannel?.() ?? gs?.currentChannel ?? gs?.channel ?? 1, 10) || 1);
		const zone = Math.max(1, parseInt(gs?.zoneId ?? 1, 10) || 1);
		const username = String(gs?.myPlayerName || gs?.playerName || "").trim();
		const playerId = String(gs?.myPlayerId || gs?.playerId || "").trim();
		const level = Number(gs?.myStat?.level) || 0;
		const baseUrl = typeof SPKMOD_SERVER_URL === "string" ? SPKMOD_SERVER_URL : "";
		return { gs, channel, zone, username, playerId, level, baseUrl };
	}

	function broadcastSocial(kind, value, extra) {
		try {
			const ctx = getRoomCtx();
			if (!ctx.baseUrl || !ctx.username || ctx.username === "Anonymous" || ctx.level < 3) return;
			const safeFetch = window.spkmodSafeFetch || window.fetch;
			const social = Object.assign({ kind, value }, extra || {});
			safeFetch(`${ctx.baseUrl}/api/jam/play`, {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					username: ctx.username,
					playerId: ctx.playerId,
					sessionId: (typeof spkmodMusicJam !== "undefined" && spkmodMusicJam?.state?.sessionId) ? spkmodMusicJam.state.sessionId : undefined,
					level: ctx.level,
					channel: ctx.channel,
					zone: ctx.zone,
					social
				})
			}).catch(() => {});
		} catch (_) {}
	}

	function findRemotePlayer(playerId, username) {
		const gs = getGS();
		const rpMap = gs?.remotePlayers?.remotePlayers;
		if (!rpMap) return null;
		const pid = String(playerId || "").trim();
		if (pid && rpMap.has(pid)) return { key: pid, rp: rpMap.get(pid) };
		const lower = String(username || "").trim().toLowerCase();
		for (const [k, rp] of rpMap) {
			const rid = String(rp?.info?.id || rp?.info?.playerId || rp?.id || "").trim();
			if (pid && rid === pid) return { key: String(k), rp };
			const rn = String(rp?.info?.__spkmodOrigName || rp?.info?.name || rp?.name || "").trim().toLowerCase();
			if (lower && rn === lower) return { key: String(k), rp };
		}
		return null;
	}

	function getPlayerContainer(isLocal, playerId, username) {
		const gs = getGS();
		if (isLocal) return gs?.playerContainer || null;
		const found = findRemotePlayer(playerId, username);
		return found?.rp?.container || null;
	}

	function getAnimController(isLocal, playerId, username) {
		const gs = getGS();
		if (isLocal) {
			return (typeof spkmodGetLocalAnimController === "function" ? spkmodGetLocalAnimController() : null)
				|| gs?.localAnimationController
				|| gs?.localAvatar?.animationController
				|| null;
		}
		const found = findRemotePlayer(playerId, username);
		return found?.rp?.avatar?.animationController || found?.rp?.container?.controller || null;
	}

	function getPlayerVisual(container, avatar) {
		if (avatar?.root && avatar.root.parent) return avatar.root;
		if (!container || !container.children) return null;
		for (const ch of container.children) {
			if (ch && ch.userData && ch.userData.__spkmodFx) continue;
			if (ch && (ch.isGroup || ch.isSkinnedMesh || ch.isMesh || (ch.children && ch.children.length > 0))) {
				return ch;
			}
		}
		return container;
	}

	function disposeObj3D(obj) {
		if (!obj) return;
		try {
			obj.removeFromParent();
			obj.traverse(c => {
				if (c.geometry && typeof c.geometry.dispose === "function") c.geometry.dispose();
				if (c.material) {
					const mats = Array.isArray(c.material) ? c.material : [c.material];
					for (const m of mats) {
						if (m.map && typeof m.map.dispose === "function") m.map.dispose();
						if (typeof m.dispose === "function") m.dispose();
					}
				}
			});
		} catch (_) {}
	}

	function makeTextSprite(THREE, text, opts = {}) {
		const size = opts.size || 128;
		const canvas = document.createElement("canvas");
		canvas.width = opts.width || size;
		canvas.height = opts.height || size;
		const ctx = canvas.getContext("2d");
		ctx.clearRect(0, 0, canvas.width, canvas.height);
		if (opts.bg) {
			ctx.fillStyle = opts.bg;
			ctx.beginPath();
			ctx.roundRect(4, 4, canvas.width - 8, canvas.height - 8, 18);
			ctx.fill();
			if (opts.border) {
				ctx.strokeStyle = opts.border;
				ctx.lineWidth = 4;
				ctx.stroke();
			}
		}
		ctx.font = opts.font || `bold ${Math.round(canvas.height * 0.62)}px sans-serif`;
		ctx.textAlign = "center";
		ctx.textBaseline = "middle";
		ctx.fillStyle = opts.color || "#ffffff";
		ctx.fillText(text, canvas.width / 2, canvas.height / 2 + 2);
		const tex = new THREE.CanvasTexture(canvas);
		if (THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
		const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false, depthWrite: false });
		const sp = new THREE.Sprite(mat);
		sp.userData = { __spkmodFx: true, spkmodSkipNametagClear: true };
		sp.renderOrder = 25;
		const scaleX = opts.scaleX || opts.scale || 0.75;
		const scaleY = opts.scaleY || opts.scale || 0.75;
		sp.scale.set(scaleX, scaleY, 1);
		return sp;
	}

	// =========================================================================
	// Animation Loop Coordinator (runs only while something is active)
	// =========================================================================
	let animRaf = 0;
	const activeEmotes = new Map(); // ownerKey -> state
	const activeStickers = []; // { sprite, anchor, born, dur, baseY }
	const activeBursts = []; // { obj, vel, born, dur, gravity }
	const activeLightstickWaves = []; // { mesh, mat, born, dur }
	let waveRingGeo = null;
	const waveSparkTexCache = new Map();
	const activePetTricks = []; // { inst, root, trick, born, dur, basePos, baseRot, fxSprites }
	const pairedOffers = new Map(); // pairId -> { pairId, emote, ownerKey, ownerId, ownerName, isLocal, ring, born }
	const activePairs = []; // { born, dur, cA, cB, vA, vB, baseA, baseB, emote, burstDone }
	const activeProjectiles = []; // { mesh, kind, from, to, born, dur, extra }
	const activeSpotlights = new Map(); // key -> { cone, pos, expiresAt, noteAt }
	const activeJamInstruments = new Map(); // key -> { group, inst, expiresAt, baseY, crank, bellPivot }
	let toyBall = null; // { mesh, x, y, z, vx, vy, vz, lastKickBroadcast }
	let heldToyId = lsGet("spkmod-held-toy", "");
	let hadBroadcastHeldToy = false;
	let heldToyLastZoneId = null;
	const heldToySeenRemoteIds = new Set();
	const remoteHeldToyStates = new Map(); // ownerKey -> { playerId, username, toyId }
	const heldToyMeshes = new Map(); // ownerKey -> { group, toyId }

	function queueHeldToyChatSync(reason = "heldToy", passive = false) {
		window.spkmodQueueUnifiedModSyncBroadcast?.({
			includeHeldToyState: true,
			reason,
			priority: passive ? "passive" : "explicit",
			delayMs: passive ? 1800 : 650,
			forceResend: true
		});
	}
	const sparklerSparks = []; // { mesh, vx, vy, vz, age, maxLife, scene }
	let sparklerSparkGeo = null;
	let sparklerSparkMats = null;
	let sparklerTmpVec = null;
	let activeGroupPhoto = null; // { photoId, x, y, z, yaw, endAt, joined: Set<string>, isLocalOwner }

	const STAGE_HEIGHT = 0.48;
	const STAGE_RADIUS = 1.12;
	const visualTrueBaseY = new WeakMap(); // visual -> authoritative unlifted base Y
	function getTrueBaseY(visual) {
		if (!visualTrueBaseY.has(visual)) visualTrueBaseY.set(visual, visual.position.y);
		return visualTrueBaseY.get(visual);
	}
	const stageLiftState = new WeakMap(); // visual -> { baseY, curLift }
	const stageLiftedVisuals = new Map(); // visual -> container
	const liftedSpriteBaseY = new WeakMap();
	const ROCK_INSTRUMENTS = new Set(["guitar", "eguitar", "bass", "sax", "trumpet", "banjo", "taiko", "accordion"]);
	const jamRockState = new WeakMap(); // visual -> { baseRotX, baseRotY, baseRotZ, baseSx, baseSy, baseSz, bodyBones }
	const jamRockedVisuals = new Set();
	const jamContainerInfo = new Map(); // visual -> { container, inst, isStageSecondary, onConcertStage, phase }

	function getStageLiftForPos(pos, isLocal = false) {
		if (!pos) return 0;
		let best = 0;
		if (typeof window.spkmodGetStagePositions === "function") {
			const stages = window.spkmodGetStagePositions();
			if (Array.isArray(stages)) {
				for (const s of stages) {
					if (Math.hypot(pos.x - s.x, pos.z - s.z) <= STAGE_RADIUS) {
						if (STAGE_HEIGHT > best) best = STAGE_HEIGHT;
					}
				}
			}
		}
		if (typeof window.spkmodGetRampPositions === "function") {
			const ramps = window.spkmodGetRampPositions();
			if (Array.isArray(ramps)) {
				for (const r of ramps) {
					const dx = pos.x - r.x;
					const dz = pos.z - r.z;
					const c = Math.cos(r.yaw || 0);
					const sn = Math.sin(r.yaw || 0);
					const lx = dx * c - dz * sn;
					const lz = dx * sn + dz * c;
					if (Math.abs(lx) <= 0.85) {
						if (lz >= -0.78 && lz <= -0.30) {
							if (0.56 > best) best = 0.56;
						} else if (lz > -0.30 && lz <= 0.96) {
							const h = 0.56 * Math.max(0, Math.min(1, (0.96 - lz) / 1.26));
							if (h > best) best = h;
						}
					}
				}
			}
		}
		if (typeof window.spkmodConcertStage?.getConcertStageLift === "function") {
			const ch = window.spkmodConcertStage.getConcertStageLift(pos, isLocal);
			if (ch > best) best = ch;
		}
		const wbPlat = (typeof spkmodWerebeastVillage !== "undefined" ? spkmodWerebeastVillage : window.spkmodWerebeastVillage)?.getPlatformLiftForPos?.(pos) || 0;
		if (wbPlat > best) best = wbPlat;
		return best;
	}
	window.spkmodGetStageLiftForPos = getStageLiftForPos;

	function getSeatLiftForPos(pos) {
		if (!pos) return 0;
		const wb = (typeof spkmodWerebeastVillage !== "undefined" ? spkmodWerebeastVillage : window.spkmodWerebeastVillage)?.getSeatLiftForPos?.(pos) || 0;
		if (wb > 0) return wb;
		const gv = (typeof spkmodGhostVillage !== "undefined" ? spkmodGhostVillage : window.spkmodGhostVillage)?.getSeatLiftForPos?.(pos) || 0;
		return gv > 0 ? gv : 0;
	}

	function hasAnyStages() {
		const hasStages = typeof window.spkmodGetStagePositions === "function" && window.spkmodGetStagePositions().length > 0;
		const hasRamps = typeof window.spkmodGetRampPositions === "function" && window.spkmodGetRampPositions().length > 0;
		const hasConcert = !!window.spkmodConcertStage?.isInConcertZone?.();
		const hasWbVillage = !!((typeof spkmodWerebeastVillage !== "undefined" ? spkmodWerebeastVillage : window.spkmodWerebeastVillage)?.isInWerebeastVillage?.());
		return hasStages || hasRamps || hasConcert || hasWbVillage;
	}

	function hasActiveWork() {
		return activeEmotes.size > 0
			|| activeStickers.length > 0
			|| activeBursts.length > 0
			|| activeLightstickWaves.length > 0
			|| activePetTricks.length > 0
			|| pairedOffers.size > 0
			|| activePairs.length > 0
			|| activeProjectiles.length > 0
			|| activeSpotlights.size > 0
			|| activeJamInstruments.size > 0
			|| stageLiftedVisuals.size > 0
			|| hasAnyStages()
			|| !!toyBall
			|| heldToyMeshes.size > 0
			|| sparklerSparks.length > 0
			|| !!activeGroupPhoto;
	}

	let hookedBoneScene = null;

	function applyEmoteBonePoses(now) {
		if (activeEmotes.size === 0) return;
		for (const st of activeEmotes.values()) {
			if (!st || !st.container) continue;
			const elapsed = now - st.t0;
			const t = elapsed * 0.001;
			let posed = false;
			if (st.id === "wota" && st.armBases && st.armBases.length > 0) {
				const cycle = (elapsed / 1000) % 4.8;
				if (cycle < 1.6) {
					const pump = Math.sin(t * 14);
					for (const ab of st.armBases) {
						if (ab.role === "upper") {
							ab.bone.rotation.set(ab.rx - 0.55, ab.ry - ab.side * 0.22, ab.rz - (0.75 + pump * 0.45));
						} else if (ab.role === "forearm") {
							ab.bone.rotation.set(ab.rx - 0.18, ab.ry - ab.side * (0.22 + pump * 0.2), ab.rz - (0.35 + pump * 0.25));
						} else {
							ab.bone.rotation.set(ab.rx + ab.side * pump * 0.25, ab.ry - ab.side * pump * 0.2, ab.rz - pump * 0.25);
						}
					}
				} else if (cycle < 3.2) {
					const sweep = Math.sin(t * 6.5);
					for (const ab of st.armBases) {
						if (ab.role === "upper") {
							ab.bone.rotation.set(ab.rx - 0.45 + sweep * 0.25, ab.ry - ab.side * 0.15, ab.rz - (0.85 - sweep * ab.side * 0.45));
						} else if (ab.role === "forearm") {
							ab.bone.rotation.set(ab.rx - 0.15 + sweep * 0.2, ab.ry - ab.side * 0.18, ab.rz - (0.42 - sweep * ab.side * 0.3));
						} else {
							ab.bone.rotation.set(ab.rx, ab.ry, ab.rz + sweep * 0.35);
						}
					}
				} else {
					const rot = t * 14;
					for (const ab of st.armBases) {
						if (ab.role === "upper") {
							ab.bone.rotation.set(ab.rx - 0.35 + ab.side * Math.sin(rot) * 0.28, ab.ry - ab.side * 0.18, ab.rz - (1.25 + Math.sin(rot) * 0.3));
						} else if (ab.role === "forearm") {
							ab.bone.rotation.set(ab.rx + ab.side * rot, ab.ry - ab.side * 0.18, ab.rz - (0.45 + Math.cos(rot) * 0.35));
						} else {
							ab.bone.rotation.set(ab.rx + ab.side * Math.sin(rot) * 0.45, ab.ry, ab.rz - 0.25);
						}
					}
				}
				posed = true;
			} else if (st.id === "sit" && st.legBases && st.legBases.length > 0) {
				for (const lb of st.legBases) {
					lb.bone.rotation.x = lb.rx - 1.35;
					lb.bone.rotation.z = lb.rz + lb.side * 0.18;
				}
				posed = true;
			} else if (st.bodyBones) {
				const bb = st.bodyBones;
				const hd = bb.head;
				const sp = bb.spine;
				const pv = bb.pelvis;
				const arms = st.armBases || bb.armBases || [];
				const legs = bb.legBases || [];
				if (st.id === "wave") {
					const w = Math.sin(t * 9.5);
					for (const ab of arms) {
						if (ab.side === 1) {
							if (ab.role === "upper") ab.bone.rotation.set(ab.rx - 0.25, ab.ry + ab.side * 0.16, ab.rz + ab.side * (1.48 + w * 0.24));
							else if (ab.role === "forearm") ab.bone.rotation.set(ab.rx, ab.ry, ab.rz + ab.side * (0.28 + w * 0.35));
							else ab.bone.rotation.set(ab.rx, ab.ry + ab.side * w * 0.2, ab.rz + ab.side * w * 0.32);
						} else {
							if (ab.role === "upper") ab.bone.rotation.set(ab.rx, ab.ry, ab.rz + ab.side * 0.22);
							else if (ab.role === "forearm") ab.bone.rotation.set(ab.rx, ab.ry, ab.rz + ab.side * 0.12);
						}
					}
					if (hd) hd.bone.rotation.set(hd.rx + Math.sin(t * 4.5) * 0.06, hd.ry - 0.12, hd.rz + 0.16 + Math.sin(t * 4.5) * 0.06);
					if (sp) sp.bone.rotation.set(sp.rx, sp.ry - 0.08, sp.rz + 0.08 + Math.sin(t * 4.5) * 0.04);
					for (const lb of legs) lb.bone.rotation.z = lb.rz + lb.side * 0.1;
					posed = true;
				} else if (st.id === "clap") {
					const c = Math.pow(Math.abs(Math.sin(t * 7.2)), 0.6);
					for (const ab of arms) {
						if (ab.role === "upper") ab.bone.rotation.set(ab.rx - 1.05, ab.ry - ab.side * (0.18 + c * 0.34), ab.rz + ab.side * 0.34);
						else if (ab.role === "forearm") ab.bone.rotation.set(ab.rx - 0.22, ab.ry - ab.side * (0.15 + c * 0.22), ab.rz + ab.side * 0.08);
						else ab.bone.rotation.set(ab.rx, ab.ry - ab.side * (c * 0.2), ab.rz);
					}
					if (hd) hd.bone.rotation.set(hd.rx + Math.sin(t * 7.2) * 0.14, hd.ry, hd.rz + Math.sin(t * 3.6) * 0.08);
					if (sp) sp.bone.rotation.set(sp.rx + c * 0.1, sp.ry, sp.rz + Math.sin(t * 3.6) * 0.06);
					for (const lb of legs) lb.bone.rotation.x = lb.rx + (lb.side * Math.sin(t * 3.6)) * 0.18;
					posed = true;
				} else if (st.id === "flex") {
					const pulse = Math.sin(t * 4.2);
					const show = Math.sin(t * 1.8);
					for (const ab of arms) {
						if (ab.role === "upper") ab.bone.rotation.set(ab.rx - 0.12, ab.ry + ab.side * 0.12, ab.rz + ab.side * (1.28 + pulse * 0.12));
						else if (ab.role === "forearm") ab.bone.rotation.set(ab.rx - 0.1, ab.ry, ab.rz + ab.side * (1.22 + Math.abs(pulse) * 0.18));
						else ab.bone.rotation.set(ab.rx, ab.ry, ab.rz + ab.side * 0.25);
					}
					if (sp) sp.bone.rotation.set(sp.rx - 0.22 - Math.abs(pulse) * 0.08, sp.ry + show * 0.35, sp.rz);
					if (hd) hd.bone.rotation.set(hd.rx - 0.1, hd.ry + show * 0.38, hd.rz);
					if (pv) pv.bone.rotation.y = pv.ry + show * 0.22;
					for (const lb of legs) { lb.bone.rotation.z = lb.rz + lb.side * 0.22; lb.bone.rotation.x = lb.rx - 0.08; }
					posed = true;
				} else if (st.id === "tantrum") {
					const f = t * 18;
					for (const ab of arms) {
						const p = Math.sin(f + (ab.side > 0 ? Math.PI : 0));
						if (ab.role === "upper") ab.bone.rotation.set(ab.rx - (0.55 + p * 0.35), ab.ry + ab.side * 0.14, ab.rz + ab.side * (0.78 + Math.abs(p) * 0.38));
						else if (ab.role === "forearm") ab.bone.rotation.set(ab.rx - 0.18, ab.ry + ab.side * 0.08, ab.rz + ab.side * (0.28 + p * 0.25));
					}
					for (const lb of legs) {
						const stomp = Math.sin(f * 0.9 + (lb.side > 0 ? Math.PI : 0));
						lb.bone.rotation.x = lb.rx + stomp * 0.65;
						lb.bone.rotation.z = lb.rz + lb.side * 0.18;
					}
					if (sp) sp.bone.rotation.set(sp.rx + 0.18 + Math.sin(f * 0.5) * 0.18, sp.ry + Math.sin(f * 0.6) * 0.32, sp.rz + Math.cos(f * 0.7) * 0.18);
					if (hd) hd.bone.rotation.set(hd.rx + 0.1, hd.ry + Math.sin(f * 1.1) * 0.42, hd.rz + Math.cos(f * 0.9) * 0.2);
					posed = true;
				} else if (st.id === "swim") {
					const sw = t * 5.6;
					for (const ab of arms) {
						const ph = sw + (ab.side > 0 ? Math.PI : 0);
						if (ab.role === "upper") ab.bone.rotation.set(ab.rx - (0.65 + Math.cos(ph) * 0.55), ab.ry + ab.side * 0.22, ab.rz + ab.side * (0.68 + Math.max(0, Math.sin(ph)) * 0.48));
						else if (ab.role === "forearm") ab.bone.rotation.set(ab.rx - 0.18, ab.ry + ab.side * 0.08, ab.rz + ab.side * 0.22);
					}
					for (const lb of legs) {
						lb.bone.rotation.x = lb.rx + Math.sin(sw * 2.2 + (lb.side > 0 ? Math.PI : 0)) * 0.55;
					}
					if (sp) sp.bone.rotation.set(sp.rx + 0.55, sp.ry + Math.sin(sw) * 0.32, sp.rz + Math.cos(sw) * 0.15);
					if (hd) hd.bone.rotation.set(hd.rx - 0.38 + Math.sin(sw * 2) * 0.1, hd.ry + Math.sin(sw) * 0.28, hd.rz);
					posed = true;
				} else if (st.id === "karate") {
					const k = Math.sin(t * 6.5);
					const leftActive = k < 0;
					const snap = Math.pow(Math.abs(k), 0.45);
					for (const ab of arms) {
						const isAct = (ab.side < 0) === leftActive;
						if (isAct) {
							if (ab.role === "upper") ab.bone.rotation.set(ab.rx - (0.72 + 0.48 * snap), ab.ry + ab.side * 0.16, ab.rz + ab.side * (0.62 + 0.28 * snap));
							else if (ab.role === "forearm") ab.bone.rotation.set(ab.rx - 0.12, ab.ry, ab.rz + ab.side * 0.12);
						} else {
							if (ab.role === "upper") ab.bone.rotation.set(ab.rx - 0.55, ab.ry + ab.side * 0.2, ab.rz + ab.side * 0.58);
							else if (ab.role === "forearm") ab.bone.rotation.set(ab.rx - 0.3, ab.ry, ab.rz + ab.side * 0.35);
						}
					}
					for (const lb of legs) {
						lb.bone.rotation.x = lb.rx + ((lb.side < 0) === leftActive ? -0.35 : 0.35) * snap;
						lb.bone.rotation.z = lb.rz + lb.side * 0.2;
					}
					if (sp) sp.bone.rotation.set(sp.rx + 0.14 * snap, sp.ry + (leftActive ? 0.42 : -0.42) * snap, sp.rz);
					if (hd) hd.bone.rotation.set(hd.rx - 0.08, hd.ry + (leftActive ? -0.25 : 0.25) * snap, hd.rz);
					posed = true;
				} else if (st.id === "conductor") {
					const c = t * 3.8;
					for (const ab of arms) {
						if (ab.side === 1) {
							if (ab.role === "upper") ab.bone.rotation.set(ab.rx - (0.62 + Math.sin(c) * 0.25), ab.ry + ab.side * 0.16, ab.rz + ab.side * (0.88 + Math.cos(c) * 0.3));
							else if (ab.role === "forearm") ab.bone.rotation.set(ab.rx - 0.15, ab.ry + ab.side * 0.08, ab.rz + ab.side * (0.28 + Math.sin(c) * 0.2));
						} else {
							if (ab.role === "upper") ab.bone.rotation.set(ab.rx - (0.52 + Math.cos(c * 0.7) * 0.22), ab.ry + ab.side * 0.16, ab.rz + ab.side * (0.76 + Math.sin(c * 0.7) * 0.24));
							else if (ab.role === "forearm") ab.bone.rotation.set(ab.rx - 0.12, ab.ry + ab.side * 0.08, ab.rz + ab.side * (0.24 + Math.sin(c * 0.7) * 0.18));
						}
					}
					if (sp) sp.bone.rotation.set(sp.rx + Math.sin(c) * 0.14, sp.ry + Math.sin(c * 0.5) * 0.25, sp.rz + Math.cos(c * 0.5) * 0.14);
					if (hd) hd.bone.rotation.set(hd.rx + Math.sin(c * 2) * 0.12, hd.ry + Math.sin(c * 0.5) * 0.2, hd.rz + Math.cos(c) * 0.1);
					for (const lb of legs) lb.bone.rotation.z = lb.rz + lb.side * 0.12;
					posed = true;
				} else if (st.id === "jumpingjacks") {
					const j = Math.abs(Math.sin(t * 5.2));
					for (const ab of arms) {
						if (ab.role === "upper") ab.bone.rotation.set(ab.rx - 0.1, ab.ry + ab.side * 0.12, ab.rz + ab.side * (0.28 + j * 1.18));
						else if (ab.role === "forearm") ab.bone.rotation.set(ab.rx, ab.ry, ab.rz + ab.side * (j * 0.25));
					}
					for (const lb of legs) {
						lb.bone.rotation.z = lb.rz + lb.side * (0.05 + j * 0.58);
					}
					if (sp) sp.bone.rotation.set(sp.rx - j * 0.1, sp.ry, sp.rz);
					if (hd) hd.bone.rotation.set(hd.rx - j * 0.12, hd.ry, hd.rz);
					posed = true;
				} else if (st.id === "cheer") {
					const p = Math.sin(t * 9.5);
					for (const ab of arms) {
						if (ab.role === "upper") ab.bone.rotation.set(ab.rx - 0.25, ab.ry + ab.side * 0.15, ab.rz + ab.side * (1.12 + p * 0.28));
						else if (ab.role === "forearm") ab.bone.rotation.set(ab.rx, ab.ry, ab.rz + ab.side * (0.35 + p * 0.2));
					}
					for (const lb of legs) lb.bone.rotation.x = lb.rx + Math.sin(t * 9.5 + (lb.side > 0 ? Math.PI : 0)) * 0.24;
					if (sp) sp.bone.rotation.set(sp.rx - 0.08 + p * 0.08, sp.ry, sp.rz + Math.sin(t * 4.75) * 0.1);
					if (hd) hd.bone.rotation.set(hd.rx - 0.1, hd.ry, hd.rz + Math.sin(t * 4.75) * 0.14);
					posed = true;
				} else if (st.id === "panic") {
					const p = Math.sin(t * 16);
					for (const ab of arms) {
						if (ab.role === "upper") ab.bone.rotation.set(ab.rx - 0.35, ab.ry + ab.side * 0.14, ab.rz + ab.side * (1.05 + p * ab.side * 0.35));
						else if (ab.role === "forearm") ab.bone.rotation.set(ab.rx, ab.ry, ab.rz + ab.side * (0.28 + p * 0.28));
					}
					for (const lb of legs) lb.bone.rotation.x = lb.rx + Math.sin(t * 18 + (lb.side > 0 ? Math.PI : 0)) * 0.32;
					if (hd) hd.bone.rotation.set(hd.rx, hd.ry + Math.sin(t * 14) * 0.35, hd.rz);
					if (sp) sp.bone.rotation.set(sp.rx + 0.12, sp.ry + Math.sin(t * 12) * 0.18, sp.rz);
					posed = true;
				} else if (st.id === "vibe") {
					const groove = Math.sin(t * 9.5);
					const sway = Math.sin(t * 4.75);
					for (const ab of arms) {
						if (ab.role === "upper") ab.bone.rotation.set(ab.rx - (0.36 + groove * 0.18), ab.ry + ab.side * 0.18, ab.rz + ab.side * (0.68 + sway * ab.side * 0.22));
						else if (ab.role === "forearm") ab.bone.rotation.set(ab.rx - 0.16, ab.ry + ab.side * 0.08, ab.rz + ab.side * 0.22);
					}
					if (hd) hd.bone.rotation.set(hd.rx + groove * 0.22, hd.ry + sway * 0.16, hd.rz + sway * 0.14);
					if (sp) sp.bone.rotation.set(sp.rx + groove * 0.14, sp.ry + sway * 0.18, sp.rz + sway * 0.1);
					for (const lb of legs) lb.bone.rotation.x = lb.rx + Math.abs(groove) * 0.14;
					posed = true;
				} else if (st.id === "bow") {
					const p = elapsed / st.dur;
					const env = p < 0.3 ? p / 0.3 : (p > 0.7 ? (1 - p) / 0.3 : 1);
					for (const lb of legs) lb.bone.rotation.set(lb.rx, lb.ry, lb.rz);
					if (sp) sp.bone.rotation.set(sp.rx + env * 1.18, sp.ry, sp.rz);
					if (hd) hd.bone.rotation.set(hd.rx + env * 0.22, hd.ry, hd.rz);
					for (const ab of arms) {
						if (ab.role === "upper") ab.bone.rotation.set(ab.rx + env * 0.18, ab.ry, ab.rz + ab.side * (0.14 + env * 0.12));
						else if (ab.role === "forearm") ab.bone.rotation.set(ab.rx, ab.ry, ab.rz + ab.side * (env * 0.08));
					}
					posed = true;
				} else if (st.id === "airguitar") {
					const strum = Math.sin(t * 14);
					const sway = Math.sin(t * 3.5);
					for (const ab of arms) {
						if (ab.side === -1) {
							if (ab.role === "upper") ab.bone.rotation.set(ab.rx - 0.68, ab.ry + ab.side * 0.22, ab.rz + ab.side * 0.92);
							else if (ab.role === "forearm") ab.bone.rotation.set(ab.rx - 0.22, ab.ry, ab.rz + ab.side * 0.28);
						} else {
							if (ab.role === "upper") ab.bone.rotation.set(ab.rx - 0.72, ab.ry + ab.side * 0.12, ab.rz + ab.side * (0.72 + strum * 0.38));
							else if (ab.role === "forearm") ab.bone.rotation.set(ab.rx - 0.18, ab.ry, ab.rz + ab.side * (0.28 + strum * 0.35));
						}
					}
					for (const lb of legs) lb.bone.rotation.z = lb.rz + lb.side * 0.22;
					if (sp) sp.bone.rotation.set(sp.rx - 0.12 + Math.abs(strum) * 0.08, sp.ry + sway * 0.28, sp.rz + sway * 0.12);
					if (hd) hd.bone.rotation.set(hd.rx + strum * 0.18, hd.ry + sway * 0.22, hd.rz);
					posed = true;
				} else if (st.id === "salute") {
					const br = Math.sin(t * 2.2) * 0.04;
					for (const ab of arms) {
						if (ab.side === 1) {
							if (ab.role === "upper") ab.bone.rotation.set(ab.rx - 0.45, ab.ry + ab.side * 0.08, ab.rz + ab.side * 1.12);
							else if (ab.role === "forearm") ab.bone.rotation.set(ab.rx - 0.25, ab.ry + ab.side * 0.18, ab.rz + ab.side * 0.55);
							else ab.bone.rotation.set(ab.rx, ab.ry, ab.rz + ab.side * 0.18);
						} else {
							if (ab.role === "upper") ab.bone.rotation.set(ab.rx, ab.ry, ab.rz + ab.side * 0.22);
						}
					}
					for (const lb of legs) lb.bone.rotation.set(lb.rx, lb.ry, lb.rz);
					if (sp) sp.bone.rotation.set(sp.rx - 0.12 + br, sp.ry, sp.rz);
					if (hd) hd.bone.rotation.set(hd.rx - 0.08 + br, hd.ry, hd.rz);
					posed = true;
				} else if (st.id === "shrug") {
					const sh = Math.sin(t * 2.6) * 0.5 + 0.5;
					for (const ab of arms) {
						if (ab.role === "upper") ab.bone.rotation.set(ab.rx - 0.28, ab.ry + ab.side * 0.22, ab.rz + ab.side * (0.72 + sh * 0.32));
						else if (ab.role === "forearm") ab.bone.rotation.set(ab.rx - 0.25, ab.ry + ab.side * 0.18, ab.rz + ab.side * (0.38 + sh * 0.2));
						else ab.bone.rotation.set(ab.rx, ab.ry - ab.side * 0.25, ab.rz + ab.side * 0.22);
					}
					if (hd) hd.bone.rotation.set(hd.rx - 0.08, hd.ry, hd.rz + 0.26 * (sh - 0.3));
					if (sp) sp.bone.rotation.set(sp.rx + 0.05, sp.ry, sp.rz - 0.08 * (sh - 0.5));
					for (const lb of legs) lb.bone.rotation.z = lb.rz + lb.side * 0.1;
					posed = true;
				} else if (st.id === "disco") {
					const p = Math.sin(t * 5.6);
					for (const ab of arms) {
						if (ab.side === 1) {
							if (ab.role === "upper") ab.bone.rotation.set(ab.rx - 0.28, ab.ry + ab.side * 0.28, ab.rz + ab.side * (1.08 + p * 0.36));
							else if (ab.role === "forearm") ab.bone.rotation.set(ab.rx - 0.06, ab.ry + ab.side * 0.1, ab.rz + ab.side * (0.16 + p * 0.12));
						} else {
							if (ab.role === "upper") ab.bone.rotation.set(ab.rx - 0.22, ab.ry + ab.side * 0.26, ab.rz + ab.side * (0.82 - p * 0.22));
							else if (ab.role === "forearm") ab.bone.rotation.set(ab.rx - 0.05, ab.ry + ab.side * 0.1, ab.rz + ab.side * 0.18);
						}
					}
					for (const lb of legs) lb.bone.rotation.x = lb.rx + (lb.side * p) * 0.28;
					if (pv) pv.bone.rotation.z = pv.rz + p * 0.2;
					if (sp) sp.bone.rotation.set(sp.rx - 0.06, sp.ry + p * 0.22, sp.rz - p * 0.14);
					if (hd) hd.bone.rotation.set(hd.rx - 0.08, hd.ry - p * 0.2, hd.rz);
					posed = true;
				} else if (st.id === "boxing") {
					const jab = Math.sin(t * 10.5);
					const leftPunch = jab < 0;
					const ext = Math.pow(Math.abs(jab), 0.5);
					for (const ab of arms) {
						const isAct = (ab.side < 0) === leftPunch;
						if (isAct) {
							if (ab.role === "upper") ab.bone.rotation.set(ab.rx - (0.75 + 0.55 * ext), ab.ry + ab.side * 0.06, ab.rz + ab.side * (0.38 + 0.25 * ext));
							else if (ab.role === "forearm") ab.bone.rotation.set(ab.rx - 0.15 * ext, ab.ry, ab.rz);
						} else {
							if (ab.role === "upper") ab.bone.rotation.set(ab.rx - 0.65, ab.ry + ab.side * 0.08, ab.rz + ab.side * 0.48);
							else if (ab.role === "forearm") ab.bone.rotation.set(ab.rx - 0.35, ab.ry + ab.side * 0.1, ab.rz + ab.side * 0.25);
						}
					}
					for (const lb of legs) lb.bone.rotation.x = lb.rx + (lb.side < 0 ? -0.25 : 0.25) + Math.sin(t * 5.25) * 0.16;
					if (sp) sp.bone.rotation.set(sp.rx + 0.15, sp.ry + (leftPunch ? 0.38 : -0.38) * ext, sp.rz);
					if (hd) hd.bone.rotation.set(hd.rx - 0.1, hd.ry + (leftPunch ? -0.2 : 0.2) * ext, hd.rz);
					posed = true;
				} else if (st.id === "smooth") {
					const sw = Math.sin(t * 4.2);
					for (const ab of arms) {
						if (ab.side === 1) {
							if (ab.role === "upper") ab.bone.rotation.set(ab.rx - 0.48, ab.ry + ab.side * 0.08, ab.rz + ab.side * 1.05);
							else if (ab.role === "forearm") ab.bone.rotation.set(ab.rx - 0.2, ab.ry + ab.side * 0.12, ab.rz + ab.side * 0.42);
						} else {
							if (ab.role === "upper") ab.bone.rotation.set(ab.rx - (0.28 + sw * 0.25), ab.ry + ab.side * 0.12, ab.rz + ab.side * (0.52 + sw * 0.15));
							else if (ab.role === "forearm") ab.bone.rotation.set(ab.rx - 0.1, ab.ry, ab.rz + ab.side * 0.2);
						}
					}
					for (const lb of legs) lb.bone.rotation.x = lb.rx + Math.sin(t * 4.2 + (lb.side > 0 ? Math.PI : 0)) * 0.22;
					if (sp) sp.bone.rotation.set(sp.rx + 0.18, sp.ry + sw * 0.2, sp.rz + sw * 0.12);
					if (hd) hd.bone.rotation.set(hd.rx + 0.12, hd.ry - sw * 0.15, hd.rz);
					posed = true;
				} else if (st.id === "headbang") {
					const hb = Math.sin(t * 11.5);
					for (const ab of arms) {
						if (ab.role === "upper") ab.bone.rotation.set(ab.rx - (0.78 + Math.abs(hb) * 0.32), ab.ry + ab.side * 0.1, ab.rz + ab.side * (0.72 + Math.abs(hb) * 0.25));
						else if (ab.role === "forearm") ab.bone.rotation.set(ab.rx - (0.3 + hb * 0.22), ab.ry, ab.rz + ab.side * 0.24);
					}
					for (const lb of legs) lb.bone.rotation.z = lb.rz + lb.side * 0.24;
					if (sp) sp.bone.rotation.set(sp.rx + 0.28 + hb * 0.36, sp.ry, sp.rz);
					if (hd) hd.bone.rotation.set(hd.rx + 0.22 + hb * 0.52, hd.ry, hd.rz);
					posed = true;
				} else if (st.id === "ballet") {
					for (const ab of arms) {
						if (ab.role === "upper") ab.bone.rotation.set(ab.rx - 0.22, ab.ry + ab.side * 0.18, ab.rz + ab.side * 1.22);
						else if (ab.role === "forearm") ab.bone.rotation.set(ab.rx - 0.15, ab.ry - ab.side * 0.18, ab.rz + ab.side * 0.38);
					}
					for (const lb of legs) {
						if (lb.side === 1) lb.bone.rotation.z = lb.rz + 0.48;
						else lb.bone.rotation.z = lb.rz;
					}
					if (sp) sp.bone.rotation.set(sp.rx - 0.08, sp.ry, sp.rz + Math.sin(t * 3.5) * 0.1);
					if (hd) hd.bone.rotation.set(hd.rx - 0.1, hd.ry, hd.rz - Math.sin(t * 3.5) * 0.12);
					posed = true;
				} else if (st.id === "shuffle") {
					const sh = Math.sin(t * 10);
					for (const ab of arms) {
						const alt = Math.sin(t * 10 + ab.side * Math.PI);
						if (ab.role === "upper") ab.bone.rotation.set(ab.rx - (0.28 + alt * 0.2), ab.ry + ab.side * 0.28, ab.rz + ab.side * (0.82 + alt * 0.26));
						else if (ab.role === "forearm") ab.bone.rotation.set(ab.rx - 0.12, ab.ry + ab.side * 0.1, ab.rz + ab.side * 0.18);
					}
					for (const lb of legs) lb.bone.rotation.x = lb.rx + Math.sin(t * 10 + lb.side * Math.PI) * 0.45;
					if (sp) sp.bone.rotation.set(sp.rx + Math.abs(sh) * 0.08, sp.ry + sh * 0.22, sp.rz - sh * 0.1);
					if (hd) hd.bone.rotation.set(hd.rx - 0.06, hd.ry - sh * 0.16, hd.rz + sh * 0.1);
					posed = true;
				} else if (st.id === "rave") {
					for (const ab of arms) {
						const p = Math.sin(t * 11 + ab.side * 1.2);
						if (ab.role === "upper") ab.bone.rotation.set(ab.rx - 0.22, ab.ry + ab.side * 0.24, ab.rz + ab.side * (1.22 + p * 0.26));
						else if (ab.role === "forearm") ab.bone.rotation.set(ab.rx - 0.08, ab.ry + ab.side * 0.1, ab.rz + ab.side * (0.18 + p * 0.12));
					}
					const bnc = Math.sin(t * 11);
					for (const lb of legs) lb.bone.rotation.x = lb.rx + Math.sin(t * 11 + (lb.side > 0 ? Math.PI : 0)) * 0.28;
					if (sp) sp.bone.rotation.set(sp.rx - 0.08 + bnc * 0.08, sp.ry + Math.sin(t * 5.5) * 0.2, sp.rz + Math.sin(t * 5.5) * 0.12);
					if (hd) hd.bone.rotation.set(hd.rx - 0.12 + bnc * 0.14, hd.ry, hd.rz - Math.sin(t * 5.5) * 0.14);
					posed = true;
				} else if (st.id === "caramelldansen") {
					const sw = Math.sin(t * 9.5);
					for (const ab of arms) {
						if (ab.role === "upper") ab.bone.rotation.set(ab.rx - 0.16, ab.ry + ab.side * 0.24, ab.rz + ab.side * (1.36 + sw * 0.16));
						else if (ab.role === "forearm") ab.bone.rotation.set(ab.rx - 0.12, ab.ry + ab.side * 0.08, ab.rz + ab.side * 0.18);
					}
					for (const lb of legs) lb.bone.rotation.z = lb.rz + lb.side * (0.08 + Math.abs(sw) * 0.14);
					if (pv) pv.bone.rotation.z = pv.rz + sw * 0.28;
					if (sp) sp.bone.rotation.set(sp.rx - 0.05, sp.ry + sw * 0.14, sp.rz + sw * 0.14);
					if (hd) hd.bone.rotation.set(hd.rx - 0.06, hd.ry, hd.rz - sw * 0.22);
					posed = true;
				} else if (st.id === "robot") {
					const q = Math.floor(t * 4.5);
					const s = Math.sin(q * 1.7);
					for (const ab of arms) {
						const raised = (s * ab.side) > 0;
						if (ab.role === "upper") ab.bone.rotation.set(ab.rx - (raised ? 0.34 : 0.18), ab.ry + ab.side * 0.3, ab.rz + ab.side * (0.94 + (raised ? 0.36 : 0)));
						else if (ab.role === "forearm") ab.bone.rotation.set(ab.rx - (raised ? 0.26 : 0.08), ab.ry + ab.side * 0.12, ab.rz + ab.side * 0.16);
					}
					for (const lb of legs) lb.bone.rotation.x = lb.rx + ((q % 2 === 0 ? 1 : -1) * lb.side) * 0.22;
					if (sp) sp.bone.rotation.set(sp.rx, sp.ry + Math.sin(q * 1.3) * 0.26, sp.rz);
					if (hd) hd.bone.rotation.set(hd.rx, hd.ry + Math.sin(q * 2.1) * 0.38, hd.rz);
					posed = true;
				} else if (st.id === "crawl") {
					const cw = t * 7.2;
					for (const ab of arms) {
						const ph = Math.sin(cw + (ab.side > 0 ? Math.PI : 0));
						if (ab.role === "upper") ab.bone.rotation.set(ab.rx - (0.75 + ph * 0.32), ab.ry + ab.side * 0.2, ab.rz + ab.side * 0.38);
						else if (ab.role === "forearm") ab.bone.rotation.set(ab.rx - (0.28 + Math.max(0, -ph) * 0.25), ab.ry, ab.rz + ab.side * 0.12);
					}
					for (const lb of legs) {
						const lph = Math.sin(cw + (lb.side > 0 ? 0 : Math.PI));
						lb.bone.rotation.x = lb.rx + lph * 0.55;
						lb.bone.rotation.z = lb.rz + lb.side * 0.14;
					}
					if (sp) sp.bone.rotation.set(sp.rx, sp.ry + Math.sin(cw) * 0.12, sp.rz + Math.sin(cw) * 0.08);
					if (hd) hd.bone.rotation.set(hd.rx - 0.65, hd.ry + Math.sin(cw * 0.5) * 0.15, hd.rz);
					posed = true;
				}
			}
			if (posed) {
				try { st.container.updateMatrixWorld(true); } catch (_) {}
			}
		}
	}

	let jamAnimPhase = 0;
	let jamAnimLastAt = 0;
	let jamSmoothBoost = 1.0;
	function applyJamBonePoses(now) {
		if (jamRockedVisuals.size === 0) return;
		const t = now * 0.001;
		const dt = jamAnimLastAt ? Math.min(0.05, Math.max(0, (now - jamAnimLastAt) * 0.001)) : 0.016;
		jamAnimLastAt = now;
		const spec = window.spkmodMusicJam?.getAudioSpectrum?.();
		const targetBoost = spec?.active ? (1 + Math.min(0.35, spec.energy * 0.65)) : 1.0;
		jamSmoothBoost += (targetBoost - jamSmoothBoost) * Math.min(1, dt * 6);
		jamAnimPhase += dt * jamSmoothBoost;
		const p = jamAnimPhase;
		const emoteVisuals = new Set();
		for (const st of activeEmotes.values()) if (st && st.visual) emoteVisuals.add(st.visual);
		for (const vis of jamRockedVisuals) {
			if (!vis || emoteVisuals.has(vis)) continue;
			const info = jamContainerInfo.get(vis);
			const rSt = jamRockState.get(vis);
			if (!info || !rSt || !info.container) continue;
			if (!rSt.bodyBones) rSt.bodyBones = findFullBodyBones(info.container, vis);
			const bb = rSt.bodyBones;
			if (!bb) continue;
			const arms = bb.armBases || [];
			const hd = bb.head;
			const sp = bb.spine;
			const ph = info.phase || 0;
			const inst = info.inst || "";
			let posed = false;
			if (info.isStageSecondary && !info.inst) {
				// Dynamic stage bandmate choreography (chibi-safe arm axes)
				const cyc = ((t + ph) % 9.0);
				if (cyc < 3.0) {
					const w = Math.sin(p * 7.5 + ph);
					for (const ab of arms) {
						if (ab.side === 1) {
							if (ab.role === "upper") ab.bone.rotation.set(ab.rx, ab.ry - ab.side * 1.12, ab.rz - 0.52);
							else if (ab.role === "forearm") ab.bone.rotation.set(ab.rx, ab.ry - ab.side * (0.42 + w * 0.14), ab.rz - 0.36);
						} else {
							if (ab.role === "upper") ab.bone.rotation.set(ab.rx, ab.ry - ab.side * 0.92, ab.rz - (0.45 + w * 0.25));
							else if (ab.role === "forearm") ab.bone.rotation.set(ab.rx, ab.ry - ab.side * 0.35, ab.rz - (0.24 + w * 0.2));
						}
					}
					if (hd) hd.bone.rotation.set(hd.rx - 0.06 + Math.sin(p * 5 + ph) * 0.1, hd.ry + Math.sin(p * 2.5 + ph) * 0.12, hd.rz);
					if (sp) sp.bone.rotation.set(sp.rx + Math.sin(p * 5 + ph) * 0.08, sp.ry + Math.sin(p * 2.5 + ph) * 0.16, sp.rz);
				} else if (cyc < 6.0) {
					const sw = Math.sin(p * 5.2 + ph);
					for (const ab of arms) {
						if (ab.role === "upper") ab.bone.rotation.set(ab.rx, ab.ry - ab.side * (0.85 + sw * 0.22), ab.rz - (0.58 + sw * 0.22));
						else if (ab.role === "forearm") ab.bone.rotation.set(ab.rx, ab.ry - ab.side * 0.32, ab.rz - (0.28 + sw * 0.2));
						else ab.bone.rotation.set(ab.rx, ab.ry, ab.rz - sw * 0.25);
					}
					if (hd) hd.bone.rotation.set(hd.rx, hd.ry + sw * 0.12, hd.rz + sw * 0.09);
					if (sp) sp.bone.rotation.set(sp.rx, sp.ry, sp.rz + sw * 0.14);
				} else {
					const pump = Math.sin(p * 10.5 + ph);
					for (const ab of arms) {
						if (ab.role === "upper") ab.bone.rotation.set(ab.rx, ab.ry - ab.side * (1.0 + pump * 0.38), ab.rz - (0.48 + pump * 0.28));
						else if (ab.role === "forearm") ab.bone.rotation.set(ab.rx, ab.ry - ab.side * (0.38 + pump * 0.2), ab.rz - (0.28 + pump * 0.18));
					}
					if (hd) hd.bone.rotation.set(hd.rx + pump * 0.12, hd.ry, hd.rz);
					if (sp) sp.bone.rotation.set(sp.rx + 0.1 + pump * 0.12, sp.ry, sp.rz);
				}
				posed = true;
			} else if (inst === "piano" || inst === "synth" || inst === "organ" || inst === "chiptune") {
				const lTap = Math.sin(p * 12 + ph);
				const rTap = Math.sin(p * 14 + ph + 1.7);
				for (const ab of arms) {
					const tap = ab.side < 0 ? lTap : rTap;
					if (ab.role === "upper") ab.bone.rotation.set(ab.rx, ab.ry - ab.side * (1.18 + Math.sin(p * 2.4 + ph) * 0.14), ab.rz - 0.16);
					else if (ab.role === "forearm") ab.bone.rotation.set(ab.rx, ab.ry - ab.side * (0.38 + tap * 0.18), ab.rz - (0.14 + Math.cos(p * 3 + ph) * 0.08));
					else ab.bone.rotation.set(ab.rx + tap * 0.22, ab.ry, ab.rz);
				}
				if (hd) hd.bone.rotation.set(hd.rx + Math.sin(p * 5.2 + ph) * 0.11, hd.ry + Math.sin(p * 2.2 + ph) * 0.12, hd.rz + Math.sin(p * 2.6 + ph) * 0.06);
				if (sp) sp.bone.rotation.set(sp.rx + 0.12, sp.ry + Math.sin(p * 2.2 + ph) * 0.1, sp.rz + Math.sin(p * 2.6 + ph) * 0.08);
				posed = true;
			} else if (inst === "guitar" || inst === "eguitar" || inst === "bass" || inst === "banjo") {
				const strum = Math.sin(p * 15 + ph);
				const fret = Math.sin(p * 4.5 + ph);
				for (const ab of arms) {
					if (ab.side === -1) {
						if (ab.role === "upper") ab.bone.rotation.set(ab.rx, ab.ry - ab.side * (1.08 + fret * 0.16), ab.rz - 0.22);
						else if (ab.role === "forearm") ab.bone.rotation.set(ab.rx, ab.ry - ab.side * (0.36 + fret * 0.18), ab.rz - 0.16);
						else ab.bone.rotation.set(ab.rx + Math.sin(p * 9 + ph) * 0.14, ab.ry, ab.rz);
					} else {
						if (ab.role === "upper") ab.bone.rotation.set(ab.rx, ab.ry - ab.side * (0.95 + strum * 0.2), ab.rz - (0.24 + strum * 0.18));
						else if (ab.role === "forearm") ab.bone.rotation.set(ab.rx, ab.ry - ab.side * (0.42 + strum * 0.26), ab.rz - (0.18 + strum * 0.2));
						else ab.bone.rotation.set(ab.rx + strum * 0.25, ab.ry, ab.rz);
					}
				}
				if (hd) hd.bone.rotation.set(hd.rx + Math.sin(p * 6.5 + ph) * 0.13, hd.ry + Math.sin(p * 3 + ph) * 0.12, hd.rz);
				if (sp) sp.bone.rotation.set(sp.rx + 0.14 + Math.sin(p * 3.8 + ph) * 0.08, sp.ry + Math.sin(p * 3 + ph) * 0.14, sp.rz + Math.sin(p * 2.5 + ph) * 0.08);
				posed = true;
			} else if (inst === "violin") {
				const bow = Math.sin(p * 9 + ph);
				for (const ab of arms) {
					if (ab.side === -1) {
						if (ab.role === "upper") ab.bone.rotation.set(ab.rx, ab.ry - ab.side * 1.15, ab.rz - 0.36);
						else if (ab.role === "forearm") ab.bone.rotation.set(ab.rx, ab.ry - ab.side * (0.38 + Math.sin(p * 6 + ph) * 0.08), ab.rz - 0.22);
					} else {
						if (ab.role === "upper") ab.bone.rotation.set(ab.rx, ab.ry - ab.side * (0.88 + bow * 0.28), ab.rz - (0.38 + bow * 0.18));
						else if (ab.role === "forearm") ab.bone.rotation.set(ab.rx, ab.ry - ab.side * (0.38 + bow * 0.24), ab.rz - (0.24 + bow * 0.18));
					}
				}
				if (hd) hd.bone.rotation.set(hd.rx + 0.08 + Math.sin(p * 3.2 + ph) * 0.07, hd.ry + 0.12, hd.rz - 0.14 + Math.sin(p * 2.5 + ph) * 0.07);
				if (sp) sp.bone.rotation.set(sp.rx + 0.06, sp.ry + Math.sin(p * 2.5 + ph) * 0.16, sp.rz - 0.08);
				posed = true;
			} else if (inst === "sax" || inst === "trumpet" || inst === "flute" || inst === "ocarina") {
				const fing = Math.sin(p * 11 + ph);
				const sway = Math.sin(p * 3.4 + ph);
				for (const ab of arms) {
					if (ab.role === "upper") ab.bone.rotation.set(ab.rx, ab.ry - ab.side * 1.12, ab.rz - (inst === "flute" ? 0.36 : 0.28));
					else if (ab.role === "forearm") ab.bone.rotation.set(ab.rx, ab.ry - ab.side * (0.36 + fing * 0.12), ab.rz - 0.24);
					else ab.bone.rotation.set(ab.rx + fing * ab.side * 0.16, ab.ry, ab.rz);
				}
				if (hd) hd.bone.rotation.set(hd.rx - 0.08 + Math.abs(sway) * 0.08, hd.ry + sway * 0.12, hd.rz + sway * 0.1);
				if (sp) sp.bone.rotation.set(sp.rx - 0.08 + Math.abs(sway) * 0.08, sp.ry + sway * 0.18, sp.rz + sway * 0.12);
				posed = true;
			} else if (inst === "taiko" || inst === "marimba") {
				const sL = Math.max(0, Math.sin(p * 10 + ph));
				const sR = Math.max(0, Math.sin(p * 10 + ph + Math.PI));
				for (const ab of arms) {
					const hit = ab.side < 0 ? sL : sR;
					if (ab.role === "upper") ab.bone.rotation.set(ab.rx, ab.ry - ab.side * (0.95 + hit * 0.35), ab.rz - (0.38 - hit * 0.24));
					else if (ab.role === "forearm") ab.bone.rotation.set(ab.rx, ab.ry - ab.side * (0.32 + hit * 0.22), ab.rz - (0.28 - hit * 0.18));
					else ab.bone.rotation.set(ab.rx + hit * 0.28, ab.ry, ab.rz);
				}
				const twist = Math.sin(p * 5 + ph);
				if (hd) hd.bone.rotation.set(hd.rx + Math.abs(twist) * 0.12, hd.ry + twist * 0.1, hd.rz);
				if (sp) sp.bone.rotation.set(sp.rx + 0.18 + Math.abs(twist) * 0.1, sp.ry + twist * 0.22, sp.rz);
				posed = true;
			} else if (inst === "accordion") {
				const pump = Math.sin(p * 7 + ph);
				for (const ab of arms) {
					if (ab.role === "upper") ab.bone.rotation.set(ab.rx, ab.ry - ab.side * (0.92 + pump * 0.22), ab.rz - (0.22 + pump * 0.12));
					else if (ab.role === "forearm") ab.bone.rotation.set(ab.rx, ab.ry - ab.side * (0.38 - pump * 0.18), ab.rz - 0.18);
				}
				if (hd) hd.bone.rotation.set(hd.rx + Math.sin(p * 3.5 + ph) * 0.08, hd.ry + pump * 0.12, hd.rz + pump * 0.08);
				if (sp) sp.bone.rotation.set(sp.rx + 0.08, sp.ry + pump * 0.16, sp.rz + pump * 0.12);
				posed = true;
			} else if (inst === "harp" || inst === "bell" || inst === "musicbox") {
				const pl = Math.sin(p * 6.5 + ph);
				for (const ab of arms) {
					const alt = ab.side < 0 ? pl : -pl;
					if (ab.role === "upper") ab.bone.rotation.set(ab.rx, ab.ry - ab.side * (0.98 + alt * 0.2), ab.rz - (0.24 + alt * 0.16));
					else if (ab.role === "forearm") ab.bone.rotation.set(ab.rx, ab.ry - ab.side * (0.36 + alt * 0.2), ab.rz - (0.18 + (inst === "bell" ? pl * 0.25 : 0)));
					else ab.bone.rotation.set(ab.rx + alt * 0.22, ab.ry, ab.rz);
				}
				if (hd) hd.bone.rotation.set(hd.rx + Math.sin(p * 3.2 + ph) * 0.08, hd.ry + pl * 0.1, hd.rz + Math.sin(p * 2.5 + ph) * 0.06);
				if (sp) sp.bone.rotation.set(sp.rx + 0.05, sp.ry + pl * 0.1, sp.rz + Math.sin(p * 2.5 + ph) * 0.06);
				posed = true;
			}
			if (posed) {
				try { info.container.updateMatrixWorld(true); } catch (_) {}
			}
		}
	}

	function ensureBoneRenderHook() {
		const gs = getGS();
		const scene = gs?.scene;
		if (!scene || hookedBoneScene === scene) return;
		hookedBoneScene = scene;
		const prevBefore = scene.onBeforeRender;
		scene.onBeforeRender = function (renderer, sc, camera, ...rest) {
			if (typeof prevBefore === "function") prevBefore.call(this, renderer, sc, camera, ...rest);
			const now = performance.now();
			if (activeEmotes.size > 0) applyEmoteBonePoses(now);
			if (jamRockedVisuals.size > 0) applyJamBonePoses(now);
		};
	}

	function ensureSendEmoteHook() {
		const g = getGS();
		if (!g || typeof g.sendEmoteNow !== "function" || g.sendEmoteNow.__spkmodSocialHooked) return;
		const orig = g.sendEmoteNow;
		const wrapped = function () {
			if (activeEmotes.has("local")) stopLocalEmote(true);
			return orig.apply(this, arguments);
		};
		wrapped.__spkmodSocialHooked = true;
		if (orig.spkmodWinter) wrapped.spkmodWinter = orig.spkmodWinter;
		g.sendEmoteNow = wrapped;
	}

	function ensureAnimLoop() {
		ensureBoneRenderHook();
		if (!animRaf && hasActiveWork()) {
			lastFrameAt = performance.now();
			animRaf = requestAnimationFrame(stepAll);
		}
	}

	let lastFrameAt = performance.now();

	// =========================================================================
	// 1. Synced Procedural Emotes (9)
	// =========================================================================
	function buildEmoteFx(THREE, id, container, armInfo = null) {
		const fx = new THREE.Group();
		fx.userData = { __spkmodFx: true };
		if (id === "sleep") {
			for (let i = 0; i < 3; i++) {
				const sp = makeTextSprite(THREE, "Z", { size: 64, color: "#93c5fd", scale: 0.24 + i * 0.08 });
				sp.userData.phase = i * 0.33;
				fx.add(sp);
			}
		} else if (id === "spin") {
			const ring = new THREE.Mesh(
				new THREE.TorusGeometry(0.58, 0.035, 8, 28),
				new THREE.MeshBasicMaterial({ color: 0x67e8f9, transparent: true, opacity: 0.72, depthWrite: false })
			);
			ring.rotation.x = Math.PI / 2;
			ring.position.y = 0.28;
			fx.add(ring);
		} else if (id === "cheer") {
			for (let i = 0; i < 3; i++) {
				const sp = makeTextSprite(THREE, "★", { size: 64, color: i === 1 ? "#fde047" : "#f472b6", scale: 0.26 });
				sp.userData.phase = i * 2.1;
				fx.add(sp);
			}
		} else if (id === "panic" || id === "panic2") {
			const sp = makeTextSprite(THREE, "!", { size: 96, color: "#ef4444", scale: 0.42 });
			sp.position.set(0.35, 1.35, 0);
			fx.add(sp);
			const sp2 = makeTextSprite(THREE, "💦", { size: 64, scale: 0.3 });
			sp2.position.set(-0.35, 1.25, 0);
			fx.add(sp2);
		} else if (id === "levitate") {
			const halo = new THREE.Mesh(
				new THREE.RingGeometry(0.42, 0.56, 28),
				new THREE.MeshBasicMaterial({ color: 0xc084fc, side: THREE.DoubleSide, transparent: true, opacity: 0.75, depthWrite: false })
			);
			halo.rotation.x = -Math.PI / 2;
			halo.position.y = 0.06;
			fx.add(halo);
			const inner = new THREE.Mesh(
				new THREE.RingGeometry(0.2, 0.28, 12),
				new THREE.MeshBasicMaterial({ color: 0xfde68a, side: THREE.DoubleSide, transparent: true, opacity: 0.85, depthWrite: false })
			);
			inner.rotation.x = -Math.PI / 2;
			inner.position.y = 0.08;
			fx.add(inner);
		} else if (id === "faint") {
			for (let i = 0; i < 3; i++) {
				const sp = makeTextSprite(THREE, "⭐", { size: 64, scale: 0.24 });
				sp.userData.phase = (i / 3) * Math.PI * 2;
				fx.add(sp);
			}
		} else if (id === "vibe") {
			for (let i = 0; i < 2; i++) {
				const sp = makeTextSprite(THREE, i === 0 ? "♪" : "♫", { size: 64, color: i === 0 ? "#f472b6" : "#38bdf8", scale: 0.28 });
				sp.userData.phase = i * Math.PI;
				fx.add(sp);
			}
		} else if (id === "wota") {
			const makeLightstick = (colorHex, side) => {
				const pivot = new THREE.Group();
				pivot.position.set(side * 0.34, 0.62, 0.20);
				const handle = new THREE.Mesh(
					new THREE.CylinderGeometry(0.032, 0.035, 0.16, 8),
					new THREE.MeshBasicMaterial({ color: 0x1e293b })
				);
				handle.position.y = 0.08;
				const blade = new THREE.Mesh(
					new THREE.CylinderGeometry(0.036, 0.036, 0.48, 10),
					new THREE.MeshBasicMaterial({ color: colorHex })
				);
				blade.position.y = 0.40;
				const glowMat = new THREE.MeshBasicMaterial({
					color: colorHex,
					transparent: true,
					opacity: 0.34,
					depthWrite: false
				});
				const glow = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.072, 0.52, 10), glowMat);
				glow.position.y = 0.40;
				const tip = new THREE.Mesh(
					new THREE.SphereGeometry(0.055, 8, 8),
					new THREE.MeshBasicMaterial({ color: 0xffffff })
				);
				tip.position.y = 0.65;
				const trailMat = new THREE.MeshBasicMaterial({
					color: colorHex,
					side: THREE.DoubleSide,
					transparent: true,
					opacity: 0.42,
					depthWrite: false
				});
				const trail = new THREE.Mesh(new THREE.RingGeometry(0.32, 0.58, 16, 1, 0, Math.PI * 0.72), trailMat);
				trail.position.set(0, 0.20, 0);
				trail.rotation.z = side < 0 ? Math.PI * 0.28 : -Math.PI * 0.15;
				pivot.add(handle, blade, glow, tip, trail);
				return { pivot, glowMat, trailMat };
			};
			const left = makeLightstick(0x22d3ee, -1);
			const right = makeLightstick(0xf472b6, 1);
			const handAttachments = [];
			const hasBothHands = !!(armInfo && armInfo.leftHand && armInfo.rightHand);
			if (hasBothHands) {
				container.updateMatrixWorld(true);
				const attachStick = (handBone, stickPivot, isLeft) => {
					const holder = new THREE.Group();
					holder.name = "spkmod_wota_stick_" + (isLeft ? "l" : "r");
					holder.userData = { __spkmodFx: true, __spkmodHeldToy: true };
					const scale = (typeof spkmodSkinGetBoneToMeterScale === "function")
						? spkmodSkinGetBoneToMeterScale(container, handBone, armInfo.bones?.head, armInfo.bones?.reviveHat)
						: 1;
					holder.scale.setScalar(scale);
					const fSign = isLeft ? -1 : 1;
					const dirVec = new THREE.Vector3(-0.68, -0.56, fSign * 0.48).normalize();
					stickPivot.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dirVec);
					stickPivot.position.set(0.02, -0.14, fSign * 0.14);
					holder.add(stickPivot);
					handBone.add(holder);
					handAttachments.push(holder);
				};
				attachStick(armInfo.leftHand, left.pivot, true);
				attachStick(armInfo.rightHand, right.pivot, false);
			} else {
				fx.add(left.pivot, right.pivot);
			}
			const sparks = [];
			for (let i = 0; i < 3; i++) {
				const sp = makeTextSprite(THREE, "✨", { size: 64, color: i === 1 ? "#fde047" : (i === 0 ? "#67e8f9" : "#f472b6"), scale: 0.24 });
				sp.userData.phase = (i / 3) * Math.PI * 2;
				fx.add(sp);
				sparks.push(sp);
			}
			fx.userData.attachedToHands = hasBothHands;
			fx.userData.handAttachments = handAttachments;
			fx.userData.leftStick = left.pivot;
			fx.userData.rightStick = right.pivot;
			fx.userData.leftGlow = left.glowMat;
			fx.userData.rightGlow = right.glowMat;
			fx.userData.leftTrail = left.trailMat;
			fx.userData.rightTrail = right.trailMat;
			fx.userData.sparks = sparks;
		} else if (id === "wave") {
			const sp = makeTextSprite(THREE, "✨", { size: 64, color: "#fde047", scale: 0.28 });
			sp.position.set(0.55, 1.35, 0.1);
			fx.add(sp);
		} else if (id === "clap") {
			for (let i = 0; i < 2; i++) {
				const sp = makeTextSprite(THREE, "✨", { size: 64, color: i === 0 ? "#fde047" : "#67e8f9", scale: 0.24 });
				sp.userData.phase = i * Math.PI;
				fx.add(sp);
			}
		} else if (id === "flex") {
			for (let i = 0; i < 2; i++) {
				const sp = makeTextSprite(THREE, i === 0 ? "💥" : "✨", { size: 64, color: "#fbbf24", scale: 0.3 });
				sp.userData.side = i === 0 ? -1 : 1;
				fx.add(sp);
			}
		} else if (id === "tantrum") {
			const s1 = makeTextSprite(THREE, "💢", { size: 64, scale: 0.36 });
			s1.position.set(0.32, 1.4, 0);
			const s2 = makeTextSprite(THREE, "🔥", { size: 64, scale: 0.3 });
			s2.position.set(-0.34, 1.25, 0);
			fx.add(s1, s2);
		} else if (id === "swim") {
			for (let i = 0; i < 3; i++) {
				const sp = makeTextSprite(THREE, "💧", { size: 64, scale: 0.24 });
				sp.userData.phase = i * 0.33;
				fx.add(sp);
			}
		} else if (id === "karate") {
			const sp = makeTextSprite(THREE, "💥", { size: 64, scale: 0.38 });
			sp.position.set(0, 0.95, 0.55);
			fx.add(sp);
		} else if (id === "conductor") {
			for (let i = 0; i < 2; i++) {
				const sp = makeTextSprite(THREE, i === 0 ? "♪" : "♫", { size: 64, color: i === 0 ? "#fde047" : "#f472b6", scale: 0.28 });
				sp.userData.phase = i * Math.PI;
				fx.add(sp);
			}
		} else if (id === "jumpingjacks") {
			for (let i = 0; i < 2; i++) {
				const sp = makeTextSprite(THREE, "⭐", { size: 64, color: "#fde047", scale: 0.24 });
				sp.userData.side = i === 0 ? -1 : 1;
				fx.add(sp);
			}
		} else if (id === "airguitar") {
			for (let i = 0; i < 2; i++) {
				const sp = makeTextSprite(THREE, i === 0 ? "⚡" : "♪", { size: 64, color: i === 0 ? "#fde047" : "#f472b6", scale: 0.28 });
				sp.userData.phase = i * Math.PI;
				fx.add(sp);
			}
		} else if (id === "salute") {
			const sp = makeTextSprite(THREE, "⭐", { size: 64, color: "#fde047", scale: 0.26 });
			sp.position.set(0.35, 1.45, 0.1);
			fx.add(sp);
		} else if (id === "shrug") {
			const sp = makeTextSprite(THREE, "?", { size: 96, color: "#67e8f9", scale: 0.38 });
			sp.position.set(0, 1.5, 0);
			fx.add(sp);
		} else if (id === "disco") {
			for (let i = 0; i < 3; i++) {
				const sp = makeTextSprite(THREE, i === 0 ? "✨" : (i === 1 ? "🪩" : "★"), { size: 64, color: i === 1 ? "#38bdf8" : "#f472b6", scale: 0.26 });
				sp.userData.phase = (i / 3) * Math.PI * 2;
				fx.add(sp);
			}
		} else if (id === "boxing") {
			const sp = makeTextSprite(THREE, "💥", { size: 64, scale: 0.34 });
			fx.add(sp);
		} else if (id === "smooth") {
			const sp = makeTextSprite(THREE, "✨", { size: 64, color: "#fde047", scale: 0.26 });
			sp.position.set(0.38, 1.38, 0.12);
			fx.add(sp);
		} else if (id === "headbang") {
			for (let i = 0; i < 2; i++) {
				const sp = makeTextSprite(THREE, i === 0 ? "🔥" : "🤘", { size: 64, scale: 0.3 });
				sp.userData.side = i === 0 ? -1 : 1;
				fx.add(sp);
			}
		} else if (id === "ballet") {
			for (let i = 0; i < 3; i++) {
				const sp = makeTextSprite(THREE, "✨", { size: 64, color: i === 0 ? "#fbcfe8" : "#fde047", scale: 0.24 });
				sp.userData.phase = (i / 3) * Math.PI * 2;
				fx.add(sp);
			}
		} else if (id === "shuffle") {
			for (let i = 0; i < 2; i++) {
				const sp = makeTextSprite(THREE, i === 0 ? "⚡" : "🎵", { size: 64, color: i === 0 ? "#fde047" : "#38bdf8", scale: 0.26 });
				sp.userData.phase = i * Math.PI;
				fx.add(sp);
			}
		} else if (id === "rave") {
			for (let i = 0; i < 3; i++) {
				const sp = makeTextSprite(THREE, i === 0 ? "✨" : (i === 1 ? "💜" : "💙"), { size: 64, scale: 0.26 });
				sp.userData.phase = (i / 3) * Math.PI * 2;
				fx.add(sp);
			}
		} else if (id === "caramelldansen") {
			for (let i = 0; i < 2; i++) {
				const sp = makeTextSprite(THREE, i === 0 ? "💖" : "🎵", { size: 64, color: i === 0 ? "#f472b6" : "#fde047", scale: 0.26 });
				sp.userData.side = i === 0 ? -1 : 1;
				fx.add(sp);
			}
		} else if (id === "robot") {
			for (let i = 0; i < 2; i++) {
				const sp = makeTextSprite(THREE, i === 0 ? "⚙️" : "⚡", { size: 64, color: i === 0 ? "#38bdf8" : "#fde047", scale: 0.26 });
				sp.userData.side = i === 0 ? -1 : 1;
				fx.add(sp);
			}
		} else if (id === "crawl") {
			for (let i = 0; i < 2; i++) {
				const sp = makeTextSprite(THREE, "🐾", { size: 64, color: "#fbcfe8", scale: 0.22 });
				sp.userData.side = i === 0 ? -1 : 1;
				fx.add(sp);
			}
		} else {
			return null;
		}
		container.add(fx);
		return fx;
	}

	function findLegBones(root) {
		const out = [];
		if (!root || typeof root.traverse !== "function") return out;
		const seen = new Set();
		root.traverse(o => {
			if (!o || !o.isBone || !o.name) return;
			const n = String(o.name).toLowerCase();
			if (/calf|shin|foot|toe|lower|knee|ankle/.test(n)) return;
			const isLeft = /left.*(thigh|upleg)|l_?thigh|l_?upleg|leftleg|l_?leg/.test(n);
			const isRight = /right.*(thigh|upleg)|r_?thigh|r_?upleg|rightleg|r_?leg/.test(n);
			if (isLeft && !seen.has("L")) {
				seen.add("L");
				out.push({ bone: o, side: -1, rx: o.rotation.x, ry: o.rotation.y, rz: o.rotation.z });
			} else if (isRight && !seen.has("R")) {
				seen.add("R");
				out.push({ bone: o, side: 1, rx: o.rotation.x, ry: o.rotation.y, rz: o.rotation.z });
			}
		});
		return out;
	}

	function findArmBones(container) {
		const bones = (typeof spkmodSkinFindSkeletonBones === "function")
			? spkmodSkinFindSkeletonBones(container)
			: null;
		const leftHand = bones?.leftHand || null;
		const rightHand = bones?.rightHand || null;
		const armBases = [];
		const excludeRe = /spine|chest|clavicle|neck|head|pelvis|hip/i;
		const pushArmChain = (handBone, side) => {
			if (!handBone || !handBone.isBone) return;
			const forearm = handBone.parent && handBone.parent.isBone && !excludeRe.test(String(handBone.parent.name || "")) ? handBone.parent : null;
			const upper = forearm && forearm.parent && forearm.parent.isBone && !excludeRe.test(String(forearm.parent.name || "")) ? forearm.parent : null;
			if (upper) armBases.push({ bone: upper, side, role: "upper", rx: upper.rotation.x, ry: upper.rotation.y, rz: upper.rotation.z });
			if (forearm) armBases.push({ bone: forearm, side, role: "forearm", rx: forearm.rotation.x, ry: forearm.rotation.y, rz: forearm.rotation.z });
			armBases.push({ bone: handBone, side, role: "hand", rx: handBone.rotation.x, ry: handBone.rotation.y, rz: handBone.rotation.z });
		};
		pushArmChain(leftHand, -1);
		pushArmChain(rightHand, 1);
		return { bones, leftHand, rightHand, armBases };
	}

	function findFullBodyBones(container, visual) {
		const armInfo = findArmBones(container);
		const skel = armInfo?.bones || ((typeof spkmodSkinFindSkeletonBones === "function") ? spkmodSkinFindSkeletonBones(container) : null);
		const snap = (b) => b ? { bone: b, rx: b.rotation.x, ry: b.rotation.y, rz: b.rotation.z } : null;
		return {
			head: snap(skel?.head),
			spine: snap(skel?.spine),
			pelvis: snap(skel?.pelvis),
			armBases: armInfo?.armBases || [],
			legBases: findLegBones(visual)
		};
	}

	function stopEmoteForKey(ownerKey) {
		const st = activeEmotes.get(ownerKey);
		if (!st) return;
		activeEmotes.delete(ownerKey);
		if (st.usedMountSit && st.ctrl && !st.wasMountSit) {
			const onLocalVehicle = st.isLocal && typeof window.spkmodHasActiveLocalVehicle === "function" && window.spkmodHasActiveLocalVehicle();
			const onRemoteVehicle = !st.isLocal && st.playerId && typeof window.spkmodHasRemoteVehicle === "function" && window.spkmodHasRemoteVehicle(st.playerId);
			if (!onLocalVehicle && !onRemoteVehicle) {
				try {
					if (typeof st.ctrl.exitMountSit === "function") st.ctrl.exitMountSit();
					else if (typeof st.ctrl.exitMountPose === "function") st.ctrl.exitMountPose();
				} catch (_) {}
			}
		}
		if (st.bodyBones) {
			const bb = st.bodyBones;
			if (bb.head) { try { bb.head.bone.rotation.set(bb.head.rx, bb.head.ry, bb.head.rz); } catch (_) {} }
			if (bb.spine) { try { bb.spine.bone.rotation.set(bb.spine.rx, bb.spine.ry, bb.spine.rz); } catch (_) {} }
			if (bb.pelvis) { try { bb.pelvis.bone.rotation.set(bb.pelvis.rx, bb.pelvis.ry, bb.pelvis.rz); } catch (_) {} }
			if (bb.legBases && bb.legBases.length > 0) {
				for (const lb of bb.legBases) {
					try { lb.bone.rotation.set(lb.rx, lb.ry, lb.rz); } catch (_) {}
				}
			}
			if (bb.armBases && bb.armBases.length > 0) {
				for (const ab of bb.armBases) {
					try { ab.bone.rotation.set(ab.rx, ab.ry, ab.rz); } catch (_) {}
				}
			}
		}
		if (st.legBases && st.legBases.length > 0) {
			for (const lb of st.legBases) {
				try { lb.bone.rotation.set(lb.rx, lb.ry, lb.rz); } catch (_) {}
			}
		}
		if (st.armBases && st.armBases.length > 0) {
			for (const ab of st.armBases) {
				try { ab.bone.rotation.set(ab.rx, ab.ry, ab.rz); } catch (_) {}
			}
		}
		if (st.sleepExprApplied && st.avatar && typeof setAvatarFacialExpression === "function") {
			try {
				const restoreExpr = st.isLocal
					? ((typeof lunLockedFacialExpression === "string" && lunLockedFacialExpression) || "none")
					: ((typeof lunAllPlayersFacialExpression === "string" && lunAllPlayersFacialExpression) || "none");
				setAvatarFacialExpression(st.avatar, restoreExpr);
			} catch (_) {}
		}
		if (st.visual && st.base) {
			try {
				if (st.base.px !== undefined) st.visual.position.x = st.base.px;
				st.visual.position.y = st.base.py;
				st.visual.rotation.set(st.base.rx, st.base.ry, st.base.rz);
				st.visual.scale.set(st.base.sx, st.base.sy, st.base.sz);
			} catch (_) {}
		}
		if (st.fx?.userData?.handAttachments) {
			for (const att of st.fx.userData.handAttachments) {
				try { disposeObj3D(att); } catch (_) {}
			}
		}
		if (st.fx) disposeObj3D(st.fx);
	}

	function startEmote(ownerKey, isLocal, playerId, username, id) {
		if (!id) {
			stopEmoteForKey(ownerKey);
			return;
		}
		if (!EMOTE_SET.has(id)) return;
		const gs = getGS();
		const THREE = getThree();
		const container = getPlayerContainer(isLocal, playerId, username);
		if (!container || !THREE) return;
		const prev = activeEmotes.get(ownerKey);
		stopEmoteForKey(ownerKey);
		if (isLocal && prev && prev.id === id) {
			broadcastSocial("emote", "");
			return;
		}
		const avatar = isLocal ? gs?.localAvatar : findRemotePlayer(playerId, username)?.rp?.avatar;
		const visual = getPlayerVisual(container, avatar);
		if (!visual) return;
		const savedLift = stageLiftState.get(visual);
		const base = {
			px: visual.position.x,
			py: savedLift ? savedLift.baseY : getTrueBaseY(visual),
			rx: visual.rotation.x,
			ry: visual.rotation.y,
			rz: visual.rotation.z,
			sx: visual.scale.x,
			sy: visual.scale.y,
			sz: visual.scale.z
		};
		const armInfo = id === "wota" ? findArmBones(container) : null;
		const fx = buildEmoteFx(THREE, id, container, armInfo);
		let ctrl = null;
		let wasMountSit = false;
		let usedMountSit = false;
		if (id === "sit") {
			ctrl = getAnimController(isLocal, playerId, username);
			wasMountSit = !!(ctrl && ctrl.mountSitPlaying);
			if (ctrl && typeof ctrl.enterMountPose === "function") {
				try {
					ctrl.enterMountPose("sit");
					usedMountSit = true;
				} catch (_) {}
			}
		}
		const bodyBones = id !== "sit" ? findFullBodyBones(container, visual) : null;
		const legBases = (!usedMountSit && id === "sit") ? findLegBones(visual) : null;
		const armBases = armInfo ? armInfo.armBases : (bodyBones ? bodyBones.armBases : null);
		let sleepExprApplied = false;
		if (id === "sleep" && avatar && typeof setAvatarFacialExpression === "function") {
			try {
				setAvatarFacialExpression(avatar, "closed_lash_smile");
				sleepExprApplied = true;
			} catch (_) {}
		}
		activeEmotes.set(ownerKey, {
			ownerKey, isLocal, playerId, username, id, container, visual, avatar, sleepExprApplied, base, fx, legBases, armBases, bodyBones,
			ctrl, wasMountSit, usedMountSit,
			t0: performance.now(),
			x0: container.position.x,
			z0: container.position.z,
			dur: id === "bow" ? 1600 : 0
		});
		if (isLocal) ensureSendEmoteHook();
		ensureBoneRenderHook();
		ensureAnimLoop();
	}

	function playLocalEmote(id) {
		if (!id || !EMOTE_SET.has(id)) return;
		if (typeof window.spkmodStopWinterEmote === "function") window.spkmodStopWinterEmote();
		const wasSame = activeEmotes.get("local")?.id === id;
		startEmote("local", true, "", "", id);
		if (!wasSame) broadcastSocial("emote", id);
	}

	function stopLocalEmote(broadcast = true) {
		if (!activeEmotes.has("local")) return;
		stopEmoteForKey("local");
		if (broadcast) broadcastSocial("emote", "");
	}

	window.spkmodPlaySyncedEmote = playLocalEmote;
	window.spkmodStopSyncedEmote = () => stopLocalEmote(true);

	// =========================================================================
	// 2. Synced Reaction Pings / Floating 3D Stickers
	// =========================================================================
	function resolveStickerImageUrl(val) {
		if (typeof val !== "string") return "";
		const s = val.trim();
		if (/^https?:\/\//i.test(s)) return s;
		const m = /^:([a-zA-Z0-9_+-]+):$/.exec(s);
		if (!m) return "";
		const key = m[1];
		if (key === "t_280") return "https://i.imgur.com/tCrOOr5.png";
		if (key === "SPK_88") return "https://i.imgur.com/6H1r2Vz.gif";
		const catalogs = [
			typeof lunCustomEmojis !== "undefined" ? lunCustomEmojis : null,
			typeof lunTrickcalEmojis !== "undefined" ? lunTrickcalEmojis : null,
			typeof lunTrickcal2Emojis !== "undefined" ? lunTrickcal2Emojis : null,
			typeof lunTrickcal3Emojis !== "undefined" ? lunTrickcal3Emojis : null,
			typeof lunTrickcal4Emojis !== "undefined" ? lunTrickcal4Emojis : null,
			typeof lunTrickcal5Emojis !== "undefined" ? lunTrickcal5Emojis : null
		];
		for (const cat of catalogs) {
			if (cat && typeof cat[key] === "string" && cat[key]) return cat[key];
		}
		return "";
	}

	function spawnStickerOn(container, val) {
		const THREE = getThree();
		if (!container || !THREE) return;
		const url = resolveStickerImageUrl(val);
		const isUrl = typeof val === "string" && /^https?:\/\//i.test(val.trim());
		const fallbackTxt = isUrl ? "✨" : String(val).slice(0, 4);
		const makeFallback = () => makeTextSprite(THREE, fallbackTxt, {
			size: 128,
			bg: "rgba(24,16,32,0.82)",
			border: "#f494d4",
			font: "bold 74px sans-serif",
			scale: 0.9
		});
		let sp = null;
		if (url) {
			const img = new Image();
			img.crossOrigin = "anonymous";
			sp = makeFallback();
			img.onload = () => {
				try {
					const c = document.createElement("canvas");
					c.width = 128; c.height = 128;
					const ctx = c.getContext("2d");
					ctx.fillStyle = "rgba(24,16,32,0.78)";
					ctx.beginPath(); ctx.arc(64, 64, 60, 0, Math.PI * 2); ctx.fill();
					ctx.strokeStyle = "#f494d4"; ctx.lineWidth = 4; ctx.stroke();
					ctx.save(); ctx.beginPath(); ctx.arc(64, 64, 54, 0, Math.PI * 2); ctx.clip();
					ctx.drawImage(img, 10, 10, 108, 108); ctx.restore();
					const tex = new THREE.CanvasTexture(c);
					if (THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
					if (sp.material) {
						if (sp.material.map) sp.material.map.dispose();
						sp.material.map = tex;
						sp.material.needsUpdate = true;
					}
				} catch (_) {}
			};
			img.src = url;
		} else {
			sp = makeFallback();
		}
		sp.position.set(0, 2.95, 0);
		container.add(sp);
		activeStickers.push({ sprite: sp, anchor: container, born: performance.now(), dur: 3200, baseY: 2.95 });
		ensureAnimLoop();
	}

	const chatStickerCooldowns = new Map();
	window.spkmodSpawnChatSticker = function (senderName, isMine, val, playerId) {
		if (window.spkmodSocialFxEnabled === false) return;
		const s = String(val || "").trim();
		if (!s || !resolveStickerImageUrl(s)) return;
		const key = isMine ? "__local__" : String(playerId || senderName || "").trim().toLowerCase();
		if (!key) return;
		const now = performance.now();
		if (now - (chatStickerCooldowns.get(key) || 0) < 750) return;
		chatStickerCooldowns.set(key, now);
		const container = getPlayerContainer(!!isMine, playerId, senderName);
		if (container) spawnStickerOn(container, s);
	};

	window.spkmodSendSticker = function (val) {
		const s = String(val || "").trim();
		if (!s) return;
		const gs = getGS();
		if (gs?.playerContainer) spawnStickerOn(gs.playerContainer, s);
		broadcastSocial("sticker", s);
	};

	// =========================================================================
	// 3. Custom Held Toy Props
	// =========================================================================
	function isHandBoneOccupied(handBone) {
		if (!handBone || !Array.isArray(handBone.children)) return false;
		for (const ch of handBone.children) {
			if (!ch || ch.isBone || !ch.visible) continue;
			if (ch.userData && ch.userData.__spkmodHeldToy) continue;
			if (ch.userData && ch.userData.spkmodSkinHandProp) return true;
			const nm = String(ch.name || "");
			if (nm.startsWith("spkmod_skin_") || /weapon|staff|sword|shield|prop|mug|gun|rifle/i.test(nm)) return true;
			let hasMesh = !!ch.isMesh;
			if (!hasMesh && typeof ch.traverse === "function") {
				ch.traverse(o => {
					if (!hasMesh && o && o.isMesh && o.visible && !(o.userData && o.userData.__spkmodHeldToy)) hasMesh = true;
				});
			}
			if (hasMesh) return true;
		}
		return false;
	}

	function buildHeldToyMesh(THREE, toyId) {
		const g = new THREE.Group();
		g.userData = { __spkmodFx: true, __spkmodHeldToy: true };
		if (toyId === "glowstick") {
			const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.16, 8), new THREE.MeshBasicMaterial({ color: 0x1e293b }));
			handle.position.y = 0.04;
			const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 0.42, 10), new THREE.MeshBasicMaterial({ color: 0xf472b6 }));
			rod.position.y = 0.32;
			const glow = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.44, 10), new THREE.MeshBasicMaterial({ color: 0xf472b6, transparent: true, opacity: 0.35, depthWrite: false }));
			glow.position.y = 0.32;
			g.add(handle, rod, glow);
		} else if (toyId === "lollipop") {
			const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.48, 8), new THREE.MeshBasicMaterial({ color: 0xf8fafc }));
			stick.position.y = 0.22;
			const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.055, 16), new THREE.MeshBasicMaterial({ color: 0xfb7185 }));
			disc.rotation.x = Math.PI / 2;
			disc.position.y = 0.50;
			const swirl = new THREE.Mesh(new THREE.TorusGeometry(0.095, 0.02, 6, 16), new THREE.MeshBasicMaterial({ color: 0xfef08a }));
			swirl.position.set(0, 0.50, 0.03);
			g.add(stick, disc, swirl);
		} else if (toyId === "wand") {
			const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.025, 0.56, 8), new THREE.MeshBasicMaterial({ color: 0xc084fc }));
			shaft.position.y = 0.24;
			const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), new THREE.MeshBasicMaterial({ color: 0xfde047 }));
			star.position.y = 0.56;
			const halo = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.015, 6, 16), new THREE.MeshBasicMaterial({ color: 0xf9a8d4, transparent: true, opacity: 0.75 }));
			halo.position.y = 0.56;
			g.add(shaft, star, halo);
		} else if (toyId === "umbrella") {
			const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.42, 8), new THREE.MeshBasicMaterial({ color: 0x475569 }));
			pole.position.y = 0.68;
			const canopy = new THREE.Mesh(new THREE.ConeGeometry(0.62, 0.3, 12), new THREE.MeshBasicMaterial({ color: 0xf9a8d4, side: THREE.DoubleSide }));
			canopy.position.y = 1.38;
			const tip = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), new THREE.MeshBasicMaterial({ color: 0xfde68a }));
			tip.position.y = 1.54;
			g.add(pole, canopy, tip);
		} else if (toyId === "mic") {
			const body = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.024, 0.34, 8), new THREE.MeshBasicMaterial({ color: 0x1e293b }));
			body.position.y = 0.14;
			const head = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 10), new THREE.MeshBasicMaterial({ color: 0x94a3b8 }));
			head.position.y = 0.34;
			const ring = new THREE.Mesh(new THREE.TorusGeometry(0.082, 0.014, 6, 14), new THREE.MeshBasicMaterial({ color: 0xf472b6 }));
			ring.rotation.x = Math.PI / 2;
			ring.position.y = 0.34;
			g.add(body, head, ring);
		} else if (toyId === "signboard") {
			const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.78, 8), new THREE.MeshBasicMaterial({ color: 0x78350f }));
			pole.position.y = 0.36;
			const board = makeTextSprite(THREE, "SPEAKI!", {
				width: 192, height: 80, bg: "#fef9c3", border: "#92400e",
				color: "#7c2d12", font: "bold 36px sans-serif", scaleX: 0.68, scaleY: 0.3
			});
			board.position.y = 0.84;
			g.add(pole, board);
		} else if (toyId === "boba") {
			const cup = new THREE.Mesh(
				new THREE.CylinderGeometry(0.10, 0.075, 0.24, 12),
				new THREE.MeshBasicMaterial({ color: 0xfef3c7, transparent: true, opacity: 0.92 })
			);
			cup.position.y = 0.14;
			const lid = new THREE.Mesh(
				new THREE.CylinderGeometry(0.108, 0.108, 0.025, 12),
				new THREE.MeshBasicMaterial({ color: 0xf472b6 })
			);
			lid.position.y = 0.265;
			const straw = new THREE.Mesh(
				new THREE.CylinderGeometry(0.018, 0.018, 0.18, 8),
				new THREE.MeshBasicMaterial({ color: 0xec4899 })
			);
			straw.position.set(0.01, 0.34, 0);
			straw.rotation.z = -0.15;
			const pearlMat = new THREE.MeshBasicMaterial({ color: 0x1e1b4b });
			for (let i = 0; i < 4; i++) {
				const a = (i / 4) * Math.PI * 2;
				const pearl = new THREE.Mesh(new THREE.SphereGeometry(0.022, 6, 6), pearlMat);
				pearl.position.set(Math.cos(a) * 0.045, 0.055, Math.sin(a) * 0.045);
				g.add(pearl);
			}
			g.add(cup, lid, straw);
		} else if (toyId === "sparkler") {
			// Handheld red stick sparkler (senko hanabi) with crackling white-gold star tip
			const stick = new THREE.Mesh(
				new THREE.CylinderGeometry(0.012, 0.014, 0.54, 6),
				new THREE.MeshBasicMaterial({ color: 0xdc2626 })
			);
			stick.position.y = 0.27;
			const charTip = new THREE.Mesh(
				new THREE.CylinderGeometry(0.015, 0.014, 0.09, 6),
				new THREE.MeshBasicMaterial({ color: 0x475569 })
			);
			charTip.position.y = 0.55;
			const tip = new THREE.Group();
			tip.name = "spkmod_sparkler_tip";
			tip.position.y = 0.60;
			const core = new THREE.Mesh(
				new THREE.SphereGeometry(0.055, 8, 8),
				new THREE.MeshBasicMaterial({ color: 0xfffbeb })
			);
			core.name = "spkmod_sparkler_core";
			const halo = new THREE.Mesh(
				new THREE.SphereGeometry(0.095, 8, 8),
				new THREE.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0.42 })
			);
			halo.name = "spkmod_sparkler_halo";
			tip.add(core, halo);
			const rayColors = [0xffffff, 0xfef08a, 0xfbbf24, 0xfb923c];
			const rays = [];
			for (let i = 0; i < 10; i++) {
				const ray = new THREE.Mesh(
					new THREE.BoxGeometry(0.01, 0.2, 0.01),
					new THREE.MeshBasicMaterial({ color: rayColors[i % rayColors.length], transparent: true, opacity: 0.92 })
				);
				ray.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI);
				ray.position.set(0, 0, 0);
				tip.add(ray);
				rays.push(ray);
			}
			tip.userData.rays = rays;
			tip.userData.core = core;
			tip.userData.halo = halo;
			g.add(stick, charTip, tip);
		} else if (toyId === "hotteok") {
			// Korean hotteok (warm golden pan-fried pancake tucked in a folded paper sleeve)
			const sleeve = new THREE.Mesh(
				new THREE.BoxGeometry(0.22, 0.16, 0.068),
				new THREE.MeshBasicMaterial({ color: 0xfef3c7 })
			);
			sleeve.position.y = 0.09;
			const sleeveFold = new THREE.Mesh(
				new THREE.BoxGeometry(0.226, 0.03, 0.072),
				new THREE.MeshBasicMaterial({ color: 0xfde68a })
			);
			sleeveFold.position.y = 0.165;
			const patty = new THREE.Mesh(
				new THREE.CylinderGeometry(0.115, 0.115, 0.044, 16),
				new THREE.MeshBasicMaterial({ color: 0xd97706 })
			);
			patty.rotation.x = Math.PI / 2;
			patty.position.set(0, 0.21, 0);
			const crust = new THREE.Mesh(
				new THREE.CylinderGeometry(0.118, 0.118, 0.018, 16),
				new THREE.MeshBasicMaterial({ color: 0xb45309 })
			);
			crust.rotation.x = Math.PI / 2;
			crust.position.set(0, 0.21, 0);
			const searMat = new THREE.MeshBasicMaterial({ color: 0x78350f });
			for (const [sx, sy, sr] of [[-0.035, 0.23, 0.03], [0.04, 0.20, 0.025], [0.0, 0.25, 0.022]]) {
				for (const sz of [0.023, -0.023]) {
					const spot = new THREE.Mesh(new THREE.CylinderGeometry(sr, sr, 0.006, 8), searMat);
					spot.rotation.x = Math.PI / 2;
					spot.position.set(sx, sy, sz);
					g.add(spot);
				}
			}
			g.add(sleeve, sleeveFold, patty, crust);
		} else if (toyId === "winter_cake") {
			// Cute frosted strawberry shortcake slice on a gold paper plate
			const plate = new THREE.Mesh(
				new THREE.CylinderGeometry(0.14, 0.12, 0.016, 14),
				new THREE.MeshBasicMaterial({ color: 0xfbbf24 })
			);
			plate.position.y = 0.06;
			const cakeBase = new THREE.Mesh(
				new THREE.BoxGeometry(0.18, 0.06, 0.16),
				new THREE.MeshBasicMaterial({ color: 0xfde68a })
			);
			cakeBase.position.y = 0.098;
			const berryLayer = new THREE.Mesh(
				new THREE.BoxGeometry(0.184, 0.035, 0.164),
				new THREE.MeshBasicMaterial({ color: 0xfda4af })
			);
			berryLayer.position.y = 0.145;
			const cakeTop = new THREE.Mesh(
				new THREE.BoxGeometry(0.186, 0.065, 0.166),
				new THREE.MeshBasicMaterial({ color: 0xfffbeb })
			);
			cakeTop.position.y = 0.195;
			const cream = new THREE.Mesh(
				new THREE.SphereGeometry(0.038, 8, 8),
				new THREE.MeshBasicMaterial({ color: 0xffffff })
			);
			cream.position.y = 0.24;
			const berry = new THREE.Mesh(
				new THREE.ConeGeometry(0.032, 0.065, 8),
				new THREE.MeshBasicMaterial({ color: 0xdc2626 })
			);
			berry.rotation.x = Math.PI;
			berry.position.set(0, 0.285, 0);
			const leaf = new THREE.Mesh(
				new THREE.CylinderGeometry(0.028, 0.01, 0.012, 6),
				new THREE.MeshBasicMaterial({ color: 0x16a34a })
			);
			leaf.position.set(0, 0.318, 0);
			g.add(plate, cakeBase, berryLayer, cakeTop, cream, berry, leaf);
		} else if (toyId === "tea_cup") {
			// Authentic Japanese ceramic onsen teacup (yunomi) with warm matcha tea & soft steam
			const cup = new THREE.Mesh(
				new THREE.CylinderGeometry(0.088, 0.068, 0.14, 12),
				new THREE.MeshBasicMaterial({ color: 0x5c7c5c })
			);
			cup.position.y = 0.11;
			const foot = new THREE.Mesh(
				new THREE.CylinderGeometry(0.056, 0.052, 0.024, 12),
				new THREE.MeshBasicMaterial({ color: 0x3b2f2f })
			);
			foot.position.y = 0.032;
			const rim = new THREE.Mesh(
				new THREE.TorusGeometry(0.086, 0.01, 6, 14),
				new THREE.MeshBasicMaterial({ color: 0x3b2f2f })
			);
			rim.rotation.x = Math.PI / 2;
			rim.position.y = 0.18;
			const tea = new THREE.Mesh(
				new THREE.CylinderGeometry(0.078, 0.078, 0.012, 12),
				new THREE.MeshBasicMaterial({ color: 0x84cc16 })
			);
			tea.position.y = 0.168;
			const steamMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.45 });
			const st1 = new THREE.Mesh(new THREE.SphereGeometry(0.026, 6, 6), steamMat);
			st1.position.set(-0.02, 0.24, 0);
			const st2 = new THREE.Mesh(new THREE.SphereGeometry(0.02, 6, 6), steamMat);
			st2.position.set(0.025, 0.28, 0.01);
			g.add(foot, cup, rim, tea, st1, st2);
		} else if (toyId === "ghost_lantern") {
			// Slender dark wooden rod with dangling glowing teal-violet spectral paper lantern
			const rod = new THREE.Mesh(
				new THREE.CylinderGeometry(0.015, 0.018, 0.56, 6),
				new THREE.MeshBasicMaterial({ color: 0x3b2314 })
			);
			rod.position.y = 0.24;
			const arm = new THREE.Mesh(
				new THREE.CylinderGeometry(0.012, 0.012, 0.24, 6),
				new THREE.MeshBasicMaterial({ color: 0x3b2314 })
			);
			arm.rotation.z = Math.PI / 2;
			arm.position.set(0.11, 0.50, 0);
			const cord = new THREE.Mesh(
				new THREE.CylinderGeometry(0.006, 0.006, 0.08, 4),
				new THREE.MeshBasicMaterial({ color: 0x94a3b8 })
			);
			cord.position.set(0.21, 0.45, 0);
			const lantern = new THREE.Mesh(
				new THREE.SphereGeometry(0.11, 10, 10),
				new THREE.MeshBasicMaterial({ color: 0x5eead4, transparent: true, opacity: 0.9 })
			);
			lantern.scale.set(0.9, 1.25, 0.9);
			lantern.position.set(0.21, 0.30, 0);
			const core = new THREE.Mesh(
				new THREE.SphereGeometry(0.06, 8, 8),
				new THREE.MeshBasicMaterial({ color: 0xe0f2fe })
			);
			core.position.set(0.21, 0.30, 0);
			const capMat = new THREE.MeshBasicMaterial({ color: 0x4c1d95 });
			const capTop = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.075, 0.032, 10), capMat);
			capTop.position.set(0.21, 0.43, 0);
			const capBot = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.06, 0.032, 10), capMat);
			capBot.position.set(0.21, 0.17, 0);
			const tassel = new THREE.Mesh(
				new THREE.CylinderGeometry(0.012, 0.022, 0.09, 6),
				new THREE.MeshBasicMaterial({ color: 0xfde047 })
			);
			tassel.position.set(0.21, 0.11, 0);
			g.add(rod, arm, cord, lantern, core, capTop, capBot, tassel);
		} else if (toyId === "ectoplasm_boba") {
			// Translucent neon-mint ectoplasm boba cup with glowing violet lid, straw & purple pearls
			const cup = new THREE.Mesh(
				new THREE.CylinderGeometry(0.085, 0.062, 0.24, 12),
				new THREE.MeshBasicMaterial({ color: 0x34d399, transparent: true, opacity: 0.85 })
			);
			cup.position.y = 0.14;
			const lid = new THREE.Mesh(
				new THREE.SphereGeometry(0.086, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2),
				new THREE.MeshBasicMaterial({ color: 0xa78bfa })
			);
			lid.position.y = 0.26;
			const rim = new THREE.Mesh(
				new THREE.TorusGeometry(0.086, 0.01, 6, 14),
				new THREE.MeshBasicMaterial({ color: 0x6d28d9 })
			);
			rim.rotation.x = Math.PI / 2;
			rim.position.y = 0.26;
			const straw = new THREE.Mesh(
				new THREE.CylinderGeometry(0.014, 0.014, 0.22, 6),
				new THREE.MeshBasicMaterial({ color: 0xc084fc })
			);
			straw.position.set(0.018, 0.34, 0);
			straw.rotation.z = -0.18;
			const pearlMat = new THREE.MeshBasicMaterial({ color: 0x4c1d95 });
			for (let i = 0; i < 5; i++) {
				const a = (i / 5) * Math.PI * 2;
				const p = new THREE.Mesh(new THREE.SphereGeometry(0.02, 6, 6), pearlMat);
				p.position.set(Math.cos(a) * 0.032, 0.048, Math.sin(a) * 0.032);
				g.add(p);
			}
			g.add(cup, lid, rim, straw);
		} else {
			return null;
		}
		return g;
	}

	function applyHeldToy(ownerKey, isLocal, playerId, username, toyId) {
		const prev = heldToyMeshes.get(ownerKey);
		if (window.spkmodSocialFxEnabled === false || !toyId || !HELD_TOY_SET.has(toyId)) {
			if (prev) {
				disposeObj3D(prev.group);
				heldToyMeshes.delete(ownerKey);
			}
			return;
		}
		const THREE = getThree();
		const container = getPlayerContainer(isLocal, playerId, username);
		if (!container || !THREE) return;

		let handBone = null;
		let bothOccupied = false;
		let bones = null;
		if (typeof spkmodSkinFindSkeletonBones === "function") {
			bones = spkmodSkinFindSkeletonBones(container);
			if (bones && (bones.leftHand || bones.rightHand)) {
				const lOcc = isHandBoneOccupied(bones.leftHand);
				const rOcc = isHandBoneOccupied(bones.rightHand);
				if (bones.leftHand && !lOcc) handBone = bones.leftHand;
				else if (bones.rightHand && !rOcc) handBone = bones.rightHand;
				else {
					handBone = bones.leftHand || bones.rightHand;
					bothOccupied = true;
				}
			}
		}

		if (prev && prev.toyId === toyId && prev.group?.parent && (prev.attachedToBone || !handBone)) {
			return;
		}
		if (prev) {
			disposeObj3D(prev.group);
			heldToyMeshes.delete(ownerKey);
		}
		const toy = buildHeldToyMesh(THREE, toyId);
		if (!toy) return;

		if (handBone) {
			container.updateMatrixWorld(true);
			const holder = new THREE.Group();
			holder.name = "spkmod_held_toy_" + ownerKey;
			holder.userData = { __spkmodFx: true, __spkmodHeldToy: true };
			const scale = (typeof spkmodSkinGetBoneToMeterScale === "function")
				? spkmodSkinGetBoneToMeterScale(container, handBone, bones?.head, bones?.reviveHat)
				: 1;
			holder.scale.setScalar(scale);
			// In Bip001 hand space (+X=down, -X=up, -Y=outward, -Z=fwd on L_Hand / +Z=fwd on R_Hand)
			const isLeft = !!(bones && handBone === bones.leftHand);
			const fSign = isLeft ? -1 : 1;
			const uprightToys = new Set(["ectoplasm_boba", "boba", "tea_cup", "hotteok", "winter_cake", "sparkler"]);
			const cPos = new THREE.Vector3();
			const hPos = new THREE.Vector3();
			const cQuat = new THREE.Quaternion();
			const invQ = new THREE.Quaternion();
			container.getWorldPosition(cPos);
			container.getWorldQuaternion(cQuat);
			handBone.getWorldPosition(hPos);
			handBone.getWorldQuaternion(invQ);
			invQ.invert();
			const outWorld = hPos.clone().sub(cPos);
			outWorld.y = 0;
			if (outWorld.lengthSq() > 1e-4) outWorld.normalize();
			else outWorld.set(isLeft ? -1 : 1, 0, 0).applyQuaternion(cQuat);
			const fwdWorld = new THREE.Vector3(0, 0, 1).applyQuaternion(cQuat);
			fwdWorld.y = 0;
			if (fwdWorld.lengthSq() > 1e-4) fwdWorld.normalize();
			else fwdWorld.set(0, 0, 1);

			if (toyId === "ghost_lantern") {
				const upWorld = new THREE.Vector3(0, 1, 0).addScaledVector(fwdWorld, 0.15).normalize();
				const xWorld = fwdWorld.clone().multiplyScalar(0.88).addScaledVector(outWorld, 0.35);
				xWorld.addScaledVector(upWorld, -xWorld.dot(upWorld));
				if (xWorld.lengthSq() < 1e-4) xWorld.copy(outWorld);
				xWorld.normalize();
				const yAxis = upWorld.clone().applyQuaternion(invQ).normalize();
				const xAxis = xWorld.clone().applyQuaternion(invQ).normalize();
				const zAxis = new THREE.Vector3().crossVectors(xAxis, yAxis).normalize();
				xAxis.crossVectors(yAxis, zAxis).normalize();
				const basisMat = new THREE.Matrix4().makeBasis(xAxis, yAxis, zAxis);
				toy.quaternion.setFromRotationMatrix(basisMat);
				toy.position.set(0.01, bothOccupied ? -0.06 : -0.03, fSign * (bothOccupied ? 0.06 : 0.03));
			} else if (uprightToys.has(toyId)) {
				const upWorld = new THREE.Vector3(0, 1, 0).addScaledVector(fwdWorld, 0.14).normalize();
				const upLocal = upWorld.applyQuaternion(invQ).normalize();
				toy.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), upLocal);
				toy.position.set(0.01, bothOccupied ? -0.07 : -0.04, fSign * (bothOccupied ? 0.07 : 0.04));
			} else {
				let dirVec;
				if (toyId === "umbrella") {
					dirVec = new THREE.Vector3(-0.96, -0.22, fSign * 0.14).normalize();
				} else if (toyId === "signboard") {
					const worldDir = outWorld.clone().multiplyScalar(0.58).add(new THREE.Vector3(0, 0.82, 0)).normalize();
					dirVec = worldDir.applyQuaternion(invQ).normalize();
				} else {
					dirVec = new THREE.Vector3(-0.68, -0.56, fSign * 0.48).normalize();
				}
				toy.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dirVec);
				const outY = bothOccupied ? -0.08 : -0.05;
				const fwdZ = fSign * (bothOccupied ? 0.08 : 0.05);
				toy.position.set(0.01, outY, fwdZ);
			}
			holder.add(toy);
			handBone.add(holder);
			heldToyMeshes.set(ownerKey, { group: holder, toyId, isLocal, playerId, username, baseZ: 0, attachedToBone: true, handBone });
		} else {
			if (toyId === "signboard") {
				toy.position.set(0.48, 0.52, 0.12);
				toy.rotation.z = -0.48;
			} else {
				toy.position.set(0.42, 0.52, 0.12);
				toy.rotation.z = -0.25;
			}
			container.add(toy);
			heldToyMeshes.set(ownerKey, { group: toy, toyId, isLocal, playerId, username, baseZ: toy.rotation.z, attachedToBone: false, handBone: null });
		}
		ensureAnimLoop();
	}

	window.spkmodSetHeldToy = function (toyId) {
		const id = HELD_TOY_SET.has(toyId) ? toyId : "";
		heldToyId = id;
		lsSet("spkmod-held-toy", id);
		applyHeldToy("local", true, "", "", id);
		broadcastSocial("heldToy", id);
		queueHeldToyChatSync("heldToy", false);
	};
	window.spkmodGetHeldToy = () => heldToyId;
	window.spkmodGetActiveHeldToyBroadcastState = () => ({
		enabled: window.spkmodSocialFxEnabled !== false,
		shareInChat: true,
		heldToyId: heldToyId || null,
		hadBroadcastHeldToy
	});
	window.spkmodMarkHeldToyBroadcastSent = (active) => {
		hadBroadcastHeldToy = !!active;
	};
	window.spkmodHandleIncomingHeldToyState = (playerId, playerName, rawToyId) => {
		const id = (!rawToyId || rawToyId === "none" || rawToyId === "off") ? "" : String(rawToyId).trim().toLowerCase();
		const found = findRemotePlayer(playerId, playerName);
		const k = String(found?.key || playerId || playerName || "").trim();
		if (!k) return;
		if (id && HELD_TOY_SET.has(id)) {
			remoteHeldToyStates.set(k, {
				playerId: playerId != null ? String(playerId) : "",
				username: String(playerName || ""),
				toyId: id
			});
		} else {
			remoteHeldToyStates.delete(k);
		}
		applyHeldToy(k, false, playerId, playerName, id);
	};

	// =========================================================================
	// 4. Synced Pet Tricks
	// =========================================================================
	function findPetInstance(isLocal, playerId, username) {
		if (isLocal) return typeof spkmodLocalPetInstance !== "undefined" ? spkmodLocalPetInstance : null;
		if (typeof spkmodRemotePetInstances === "undefined" || !spkmodRemotePetInstances) return null;
		const pid = String(playerId || "").trim();
		const lower = String(username || "").trim().toLowerCase();
		for (const [k, inst] of spkmodRemotePetInstances) {
			if (!inst || inst.disposed) continue;
			const rp = typeof inst.resolveRemotePlayer === "function" ? inst.resolveRemotePlayer() : null;
			const rid = String(rp?.info?.id || rp?.info?.playerId || k || "").trim();
			const rn = String(rp?.info?.__spkmodOrigName || rp?.info?.name || "").trim().toLowerCase();
			if ((pid && rid === pid) || (lower && rn === lower)) return inst;
		}
		return null;
	}

	function showSocialToast(text) {
		const el = document.createElement("div");
		el.textContent = text;
		el.style.cssText = "position:fixed;bottom:140px;left:50%;transform:translateX(-50%);z-index:2147483645;padding:7px 14px;border-radius:999px;background:rgba(24,18,32,0.95);border:1.5px solid #f472b6;color:#fbcfe8;font-size:12px;font-weight:800;pointer-events:none;box-shadow:0 6px 20px rgba(0,0,0,0.65);";
		document.body.appendChild(el);
		setTimeout(() => { el.style.opacity = "0"; el.style.transition = "opacity 0.4s"; }, 2200);
		setTimeout(() => el.remove(), 2700);
	}

	function runPetTrick(isLocal, playerId, username, trick) {
		const inst = findPetInstance(isLocal, playerId, username);
		const root = inst && (inst.root || inst.group || inst.mesh);
		const animTarget = (inst && inst.modelHolder && inst.modelHolder.children && inst.modelHolder.children[0]) || root;
		const THREE = getThree();
		if (!inst || inst.disposed || !root || !THREE) return false;
		const fxSprites = [];
		if (trick === "hearts") {
			for (let i = 0; i < 4; i++) {
				const sp = makeTextSprite(THREE, "💗", { size: 64, scale: 0.28 });
				sp.position.set((Math.random() - 0.5) * 0.6, 0.5 + i * 0.12, (Math.random() - 0.5) * 0.6);
				root.add(sp);
				fxSprites.push(sp);
			}
		} else if (trick === "bark") {
			const sp = makeTextSprite(THREE, "Woof! ✨", {
				width: 192, height: 64, bg: "rgba(255,255,255,0.92)", border: "#f472b6",
				color: "#be185d", font: "bold 30px sans-serif", scaleX: 0.9, scaleY: 0.3
			});
			sp.position.set(0, 1.15, 0);
			root.add(sp);
			fxSprites.push(sp);
			if (typeof spkmodPlayPetSfx === "function" && inst.pet) {
				try { spkmodPlayPetSfx(inst.pet, isLocal); } catch (_) {}
			}
		}
		activePetTricks.push({
			inst, root, animTarget, trick, born: performance.now(), dur: 1400,
			basePy: animTarget.position.y, baseRx: animTarget.rotation.x, baseRy: animTarget.rotation.y,
			fxSprites
		});
		ensureAnimLoop();
		return true;
	}

	window.spkmodTriggerPetTrick = function (trick) {
		const t = ["backflip", "spin", "hearts", "bark"].includes(trick) ? trick : "backflip";
		if (!findPetInstance(true)) {
			showSocialToast("🐾 " + tFx("fxEquipPetFirst"));
			return;
		}
		runPetTrick(true, "", "", t);
		broadcastSocial("petTrick", t);
	};

	// =========================================================================
	// 5. Paired Emotes (High-Five / Hug / Headpat)
	// =========================================================================
	const pairAcceptBtn = document.createElement("button");
	pairAcceptBtn.id = "spkmod-pair-accept-btn";
	pairAcceptBtn.type = "button";
	pairAcceptBtn.style.cssText = "display:none;position:fixed;bottom:142px;left:50%;transform:translateX(-50%);z-index:2147483640;padding:8px 16px;border-radius:999px;border:2px solid #f472b6;background:linear-gradient(135deg,#831843,#db2777);color:#fff;font-size:12.5px;font-weight:800;cursor:pointer;box-shadow:0 6px 20px rgba(0,0,0,0.65);";
	document.body.appendChild(pairAcceptBtn);
	let currentNearbyPair = null;

	pairAcceptBtn.onclick = () => {
		if (!currentNearbyPair) return;
		const offer = currentNearbyPair;
		pairAcceptBtn.style.display = "none";
		currentNearbyPair = null;
		pairedOffers.delete(offer.pairId);
		if (offer.ring) disposeObj3D(offer.ring);
		if (offer.label) disposeObj3D(offer.label);
		broadcastSocial("paired", "accept", { pairId: offer.pairId, emote: offer.emote, target: offer.ownerName });
		startPairedAnim(true, "", "", false, offer.ownerId, offer.ownerName, offer.emote);
	};

	function registerPairedOffer(pairId, emote, isLocal, ownerId, ownerName) {
		if (window.spkmodSocialFxEnabled === false) return;
		const THREE = getThree();
		const container = getPlayerContainer(isLocal, ownerId, ownerName);
		if (!container || !THREE) return;
		const prev = pairedOffers.get(pairId);
		if (prev?.ring) disposeObj3D(prev.ring);
		if (prev?.label) disposeObj3D(prev.label);
		const ring = new THREE.Mesh(
			new THREE.RingGeometry(0.65, 0.85, 32),
			new THREE.MeshBasicMaterial({ color: 0xf472b6, side: THREE.DoubleSide, transparent: true, opacity: 0.78, depthWrite: false })
		);
		ring.rotation.x = -Math.PI / 2;
		ring.position.y = 0.08;
		ring.userData = { __spkmodFx: true };
		container.add(ring);
		const label = makeTextSprite(THREE, (PAIRED_LABELS[emote] || "🤝") + "?", {
			width: 240, height: 68, bg: "rgba(131,24,67,0.92)", border: "#f472b6",
			color: "#fff", font: "bold 30px sans-serif", scaleX: 1.35, scaleY: 0.38
		});
		label.position.set(0, 2.45, 0);
		label.userData = { __spkmodFx: true, spkmodSkipNametagClear: true };
		container.add(label);
		pairedOffers.set(pairId, { pairId, emote, isLocal, ownerId, ownerName, container, ring, label, born: performance.now() });
		ensureAnimLoop();
	}

	function spawnBurstAt(THREE, pos, chars, count, speed = 2.2) {
		const gs = getGS();
		if (!gs?.scene) return;
		for (let i = 0; i < count; i++) {
			const ch = chars[i % chars.length];
			const sp = makeTextSprite(THREE, ch, { size: 64, scale: 0.34 });
			sp.position.set(pos.x, pos.y + 1.0, pos.z);
			gs.scene.add(sp);
			const ang = (i / count) * Math.PI * 2 + Math.random() * 0.4;
			activeBursts.push({
				obj: sp,
				vel: { x: Math.cos(ang) * speed * (0.5 + Math.random() * 0.5), y: 2.0 + Math.random() * 1.8, z: Math.sin(ang) * speed * (0.5 + Math.random() * 0.5) },
				born: performance.now(),
				dur: 1100 + Math.random() * 400,
				gravity: 4.5
			});
		}
		ensureAnimLoop();
	}

	function startPairedAnim(aIsLocal, aId, aName, bIsLocal, bId, bName, emote) {
		const gs = getGS();
		const THREE = getThree();
		const cA = getPlayerContainer(aIsLocal, aId, aName);
		const cB = getPlayerContainer(bIsLocal, bId, bName);
		if (!cA || !cB) return;
		const vA = getPlayerVisual(cA, aIsLocal ? gs?.localAvatar : findRemotePlayer(aId, aName)?.rp?.avatar);
		const vB = getPlayerVisual(cB, bIsLocal ? gs?.localAvatar : findRemotePlayer(bId, bName)?.rp?.avatar);
		if (!vA || !vB) return;
		const durMap = { highfive: 1650, headpat: 2200, hug: 2300 };
		const captureBase = (v) => ({
			px: v.position.x, py: v.position.y, pz: v.position.z,
			rx: v.rotation.x, ry: v.rotation.y, rz: v.rotation.z,
			sx: v.scale.x, sy: v.scale.y, sz: v.scale.z
		});
		let patSprite = null;
		if (emote === "headpat" && THREE) {
			patSprite = makeTextSprite(THREE, "👋", { size: 96, scale: 0.48 });
			patSprite.position.set(0, 1.65, 0.12);
			cB.add(patSprite);
		}
		activePairs.push({
			born: performance.now(),
			dur: durMap[emote] || 1800,
			emote, cA, cB, vA, vB,
			baseA: captureBase(vA),
			baseB: captureBase(vB),
			patSprite,
			ringMesh: null,
			burstDone: false,
			burst2Done: false
		});
		ensureAnimLoop();
	}

	window.spkmodOfferPairedEmote = function (emote) {
		const e = PAIRED_LABELS[emote] ? emote : "highfive";
		const ctx = getRoomCtx();
		const pairId = Math.random().toString(36).slice(2, 10);
		registerPairedOffer(pairId, e, true, ctx.playerId, ctx.username);
		broadcastSocial("paired", "offer", { pairId, emote: e });
	};

	// =========================================================================
	// 6. Interactive Group Toys: Beach Ball, Bubbles/Snowball, Group Photo
	// =========================================================================
	function createBeachBall(THREE, x, y, z, vx = 0, vy = 2.8, vz = 0, groundY = y) {
		if (window.spkmodSocialFxEnabled === false) return;
		const gs = getGS();
		if (!gs?.scene) return;
		removeBeachBall();
		const canvas = document.createElement("canvas");
		canvas.width = 256; canvas.height = 128;
		const ctx = canvas.getContext("2d");
		const cols = ["#f43f5e", "#facc15", "#38bdf8", "#4ade80", "#ffffff", "#c084fc"];
		for (let i = 0; i < 6; i++) {
			ctx.fillStyle = cols[i];
			ctx.fillRect((i * 256) / 6, 0, 256 / 6 + 1, 128);
		}
		const tex = new THREE.CanvasTexture(canvas);
		const mesh = new THREE.Mesh(
			new THREE.SphereGeometry(0.42, 18, 14),
			new THREE.MeshBasicMaterial({ map: tex })
		);
		mesh.position.set(x, y + 0.42, z);
		gs.scene.add(mesh);
		toyBall = { mesh, x, y: y + 0.42, z, groundY, vx, vy, vz, lastKickAt: 0 };
		ensureAnimLoop();
	}

	function removeBeachBall() {
		if (!toyBall) return;
		disposeObj3D(toyBall.mesh);
		toyBall = null;
	}

	window.spkmodSpawnToyBall = function () {
		const gs = getGS();
		const p = gs?.playerContainer?.position;
		const THREE = getThree();
		if (!p || !THREE) return;
		const onStage = !!window.spkmodConcertStage?.isOnConcertStage?.(p);
		if (onStage) {
			const lift = window.spkmodConcertStage?.getConcertStageLift?.(p, true) || 1.35;
			const x = p.x, y = p.y + lift, z = p.z - 1.2;
			const vx = (Math.random() - 0.5) * 2.2, vy = 5.0, vz = -6.2;
			createBeachBall(THREE, x, y, z, vx, vy, vz, p.y);
			broadcastSocial("toyBall", "spawn", { x, y, z, vx, vy, vz });
			return;
		}
		const x = p.x + 1.4, y = p.y, z = p.z;
		createBeachBall(THREE, x, y, z);
		broadcastSocial("toyBall", "spawn", { x, y, z, vx: 0, vy: 2.8, vz: 0 });
	};
	window.spkmodRemoveToyBall = function () {
		removeBeachBall();
		broadcastSocial("toyBall", "remove", { x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0 });
	};

	function spawnProjectile(kind, from, to) {
		if (window.spkmodSocialFxEnabled === false) return;
		const THREE = getThree();
		const gs = getGS();
		if (!THREE || !gs?.scene) return;
		if (kind === "bubble") {
			for (let i = 0; i < 5; i++) {
				const m = new THREE.Mesh(
					new THREE.SphereGeometry(0.14 + Math.random() * 0.08, 10, 10),
					new THREE.MeshBasicMaterial({ color: i % 2 ? 0x7dd3fc : 0xf9a8d4, transparent: true, opacity: 0.65, depthWrite: false })
				);
				m.position.set(from.x, from.y + 0.8, from.z);
				gs.scene.add(m);
				activeProjectiles.push({
					mesh: m, kind,
					from: { x: from.x, y: from.y + 0.8, z: from.z },
					to: { x: to.x + (Math.random() - 0.5) * 1.1, y: to.y + 0.8 + Math.random() * 0.8, z: to.z + (Math.random() - 0.5) * 1.1 },
					born: performance.now() + i * 80, dur: 900 + i * 100
				});
			}
		} else {
			const m = new THREE.Mesh(
				new THREE.SphereGeometry(0.18, 10, 10),
				new THREE.MeshBasicMaterial({ color: 0xf8fafc })
			);
			m.position.set(from.x, from.y + 0.9, from.z);
			gs.scene.add(m);
			activeProjectiles.push({
				mesh: m, kind,
				from: { x: from.x, y: from.y + 0.9, z: from.z },
				to: { x: to.x, y: to.y + 0.85, z: to.z },
				born: performance.now(), dur: 620
			});
		}
		ensureAnimLoop();
	}

	window.spkmodThrowToy = function (kind) {
		const gs = getGS();
		const p = gs?.playerContainer?.position;
		if (!p) return;
		const onStage = !!window.spkmodConcertStage?.isOnConcertStage?.(p);
		const fromY = p.y + (onStage ? (window.spkmodConcertStage?.getConcertStageLift?.(p, true) || 1.35) : 0);
		let tx = onStage ? (p.x + (Math.random() - 0.5) * 4.5) : (p.x + Math.sin(gs.playerContainer.rotation?.y || 0) * 6);
		let ty = p.y;
		let tz = onStage ? (p.z - 8.5) : (p.z + Math.cos(gs.playerContainer.rotation?.y || 0) * 6);
		const rpMap = gs?.remotePlayers?.remotePlayers;
		if (rpMap) {
			if (onStage) {
				const audience = [];
				rpMap.forEach(rp => {
					const rpPos = rp?.container?.position;
					if (!rpPos) return;
					if (window.spkmodConcertStage?.isOnConcertStage?.(rpPos)) return;
					if (rpPos.z >= 269.2) return;
					const d = Math.hypot(rpPos.x - p.x, rpPos.z - p.z);
					if (d > 0.3 && d < 20) audience.push({ d, x: rpPos.x, y: rpPos.y, z: rpPos.z });
				});
				if (audience.length > 0) {
					audience.sort((a, b) => a.d - b.d);
					const pool = audience.slice(0, Math.min(6, audience.length));
					const pick = pool[Math.floor(Math.random() * pool.length)];
					tx = pick.x; ty = pick.y; tz = pick.z;
				}
			} else {
				let bestD = 14;
				rpMap.forEach(rp => {
					const rpPos = rp?.container?.position;
					if (!rpPos) return;
					const d = Math.hypot(rpPos.x - p.x, rpPos.z - p.z);
					if (d > 0.3 && d < bestD) { bestD = d; tx = rpPos.x; ty = rpPos.y; tz = rpPos.z; }
				});
			}
		}
		const k = kind === "bubble" ? "bubble" : "snowball";
		spawnProjectile(k, { x: p.x, y: fromY, z: p.z }, { x: tx, y: ty, z: tz });
		broadcastSocial("throw", k, { x: p.x, y: fromY, z: p.z, tx, ty, tz });
	};

	const photoBanner = document.createElement("div");
	photoBanner.style.cssText = "display:none;position:fixed;top:16%;left:50%;transform:translateX(-50%);z-index:2147483644;padding:8px 18px;border-radius:999px;background:rgba(15,23,42,0.9);border:2px solid #fde047;color:#fef08a;font-size:15px;font-weight:900;box-shadow:0 8px 24px rgba(0,0,0,0.65);";
	document.body.appendChild(photoBanner);
	const photoFlash = document.createElement("div");
	photoFlash.style.cssText = "display:none;position:fixed;inset:0;background:#fff;z-index:2147483646;pointer-events:none;opacity:0;transition:opacity 0.35s ease;";
	document.body.appendChild(photoFlash);
	const photoJoinBtn = document.createElement("button");
	photoJoinBtn.type = "button";
	photoJoinBtn.textContent = "📸 " + tFx("fxJoinGroupPhoto");
	photoJoinBtn.style.cssText = "display:none;position:fixed;bottom:186px;left:50%;transform:translateX(-50%);z-index:2147483640;padding:8px 16px;border-radius:999px;border:2px solid #fde047;background:linear-gradient(135deg,#854d0e,#eab308);color:#111827;font-size:12.5px;font-weight:900;cursor:pointer;box-shadow:0 6px 20px rgba(0,0,0,0.65);";
	document.body.appendChild(photoJoinBtn);

	photoJoinBtn.onclick = () => {
		if (!activeGroupPhoto) return;
		photoJoinBtn.style.display = "none";
		activeGroupPhoto.joined.add("local");
		const ctx = getRoomCtx();
		const p = ctx.gs?.playerContainer?.position || { x: 0, y: 0, z: 0 };
		broadcastSocial("groupPhoto", "join", { photoId: activeGroupPhoto.photoId, x: p.x, y: p.y, z: p.z, yaw: activeGroupPhoto.yaw });
	};

	const GROUP_PHOTO_RADIUS = 5.5;
	const GROUP_PHOTO_WARN_RADIUS = 12;
	const GROUP_PHOTO_DURATION_MS = 5400;

	function buildGroupPhotoRingMesh(THREE) {
		const group = new THREE.Group();
		group.userData = { __spkmodFx: true };
		const outerRing = new THREE.Mesh(
			new THREE.RingGeometry(GROUP_PHOTO_RADIUS - 0.22, GROUP_PHOTO_RADIUS, 56),
			new THREE.MeshBasicMaterial({ color: 0xfde047, transparent: true, opacity: 0.78, side: THREE.DoubleSide, depthWrite: false })
		);
		outerRing.rotation.x = -Math.PI / 2;
		const innerRing = new THREE.Mesh(
			new THREE.RingGeometry(GROUP_PHOTO_RADIUS - 0.55, GROUP_PHOTO_RADIUS - 0.45, 48),
			new THREE.MeshBasicMaterial({ color: 0xf59e0b, transparent: true, opacity: 0.45, side: THREE.DoubleSide, depthWrite: false })
		);
		innerRing.rotation.x = -Math.PI / 2;
		const floorDisc = new THREE.Mesh(
			new THREE.CircleGeometry(GROUP_PHOTO_RADIUS - 0.22, 56),
			new THREE.MeshBasicMaterial({ color: 0xfde047, transparent: true, opacity: 0.10, side: THREE.DoubleSide, depthWrite: false })
		);
		floorDisc.rotation.x = -Math.PI / 2;
		group.add(floorDisc, innerRing, outerRing);
		return group;
	}

	function spawnGroupPhotoRing(x, y, z) {
		const THREE = getThree();
		const gs = getGS();
		if (!THREE || !gs?.scene) return null;
		const ring = buildGroupPhotoRingMesh(THREE);
		ring.position.set(x, y + 0.06, z);
		gs.scene.add(ring);
		return ring;
	}

	function clearGroupPhoto() {
		if (activeGroupPhoto?.ring) disposeObj3D(activeGroupPhoto.ring);
		photoBanner.style.display = "none";
		photoJoinBtn.style.display = "none";
		activeGroupPhoto = null;
	}

	window.spkmodStartGroupPhoto = function () {
		const gs = getGS();
		const p = gs?.playerContainer?.position;
		if (!p) return;
		clearGroupPhoto();
		const yaw = gs?.camera?.rotation?.y || 0;
		const photoId = Math.random().toString(36).slice(2, 10);
		activeGroupPhoto = {
			photoId,
			x: p.x,
			y: p.y,
			z: p.z,
			yaw,
			endAt: performance.now() + GROUP_PHOTO_DURATION_MS,
			joined: new Set(["local"]),
			isLocalOwner: true,
			ring: spawnGroupPhotoRing(p.x, p.y, p.z)
		};
		broadcastSocial("groupPhoto", "start", { photoId, x: p.x, y: p.y, z: p.z, yaw });
		ensureAnimLoop();
	};

	// =========================================================================
	// 7. Stage Spotlight (when playing music on a placed Mini Stage)
	// =========================================================================
	function activateSpotlight(key, pos) {
		const THREE = getThree();
		const gs = getGS();
		if (!THREE || !gs?.scene || !pos) return;
		const stages = typeof window.spkmodGetStagePositions === "function" ? window.spkmodGetStagePositions() : [];
		let matchedStage = null;
		let bestDist = Infinity;
		for (const s of stages) {
			const d = Math.hypot(pos.x - s.x, pos.z - s.z);
			if (d <= 2.4 && d < bestDist) {
				bestDist = d;
				matchedStage = s;
			}
		}
		if (!matchedStage) return;
		const sx = Number(matchedStage.x) || 0;
		const sy = (Number(matchedStage.y) || 0) + 0.48;
		const sz = Number(matchedStage.z) || 0;
		const spotKey = `stage_${Math.round(sx * 10)}_${Math.round(sz * 10)}`;
		const existing = activeSpotlights.get(spotKey);
		if (existing) {
			existing.expiresAt = performance.now() + 5000;
			existing.pos = { x: sx, y: sy, z: sz };
			existing.cone.position.set(sx, sy + 2.6, sz);
			return;
		}
		const cone = new THREE.Mesh(
			new THREE.ConeGeometry(1.55, 5.2, 24, 1, true),
			new THREE.MeshBasicMaterial({
				color: 0xfde047, transparent: true, opacity: 0.16,
				side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending
			})
		);
		cone.position.set(sx, sy + 2.6, sz);
		gs.scene.add(cone);
		activeSpotlights.set(spotKey, { cone, pos: { x: sx, y: sy, z: sz }, expiresAt: performance.now() + 5000, noteAt: 0 });
		ensureAnimLoop();
	}

	function buildJamInstrumentMesh(THREE, inst) {
		const g = new THREE.Group();
		g.userData = { __spkmodFx: true };
		let crank = null;
		let bellPivot = null;
		let bowPivot = null;
		let swayPivot = null;
		if (inst === "musicbox") {
			const wood = new THREE.MeshBasicMaterial({ color: 0x78350f });
			const darkWood = new THREE.MeshBasicMaterial({ color: 0x451a03 });
			const gold = new THREE.MeshBasicMaterial({ color: 0xfde047 });
			const box = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.22, 0.34), wood);
			const lid = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.04, 0.34), darkWood);
			lid.position.set(0, 0.22, 0.14);
			lid.rotation.x = 0.95;
			const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.26, 12), gold);
			cyl.rotation.z = Math.PI / 2;
			cyl.position.set(0, 0.13, 0);
			crank = new THREE.Group();
			crank.position.set(0.24, 0.02, 0);
			const arm = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.025, 0.025), gold);
			arm.position.set(0.04, 0, 0);
			const knob = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 8), darkWood);
			knob.position.set(0.08, 0.05, 0);
			crank.add(arm, knob);
			g.add(box, lid, cyl, crank);
			g.position.set(0, 0.50, 0.60);
		} else if (inst === "chiptune") {
			swayPivot = new THREE.Group();
			const tilt = new THREE.Group();
			tilt.rotation.z = 0.28;
			const bodyMat = new THREE.MeshBasicMaterial({ color: 0x581c87 });
			const glowMat = new THREE.MeshBasicMaterial({ color: 0x22d3ee });
			const keyMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc });
			const body = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.18, 0.12), bodyMat);
			const neck = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.08, 0.07), bodyMat);
			neck.position.set(0.36, 0.02, 0);
			const keys = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.08, 0.03), keyMat);
			keys.position.set(-0.02, -0.02, 0.07);
			for (let i = 0; i < 4; i++) {
				const pad = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.045, 0.03), glowMat);
				pad.position.set(-0.18 + i * 0.09, 0.055, 0.07);
				tilt.add(pad);
			}
			tilt.add(body, neck, keys);
			swayPivot.add(tilt);
			g.add(swayPivot);
			g.position.set(0, 0.50, 0.54);
		} else if (inst === "bell") {
			bellPivot = new THREE.Group();
			const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.034, 0.2, 8), new THREE.MeshBasicMaterial({ color: 0x78350f }));
			handle.position.y = 0.18;
			const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.16, 0.22, 14), new THREE.MeshBasicMaterial({ color: 0xfde047 }));
			cup.position.y = -0.02;
			const rim = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.02, 8, 16), new THREE.MeshBasicMaterial({ color: 0xf59e0b }));
			rim.rotation.x = Math.PI / 2;
			rim.position.y = -0.12;
			bellPivot.add(handle, cup, rim);
			g.add(bellPivot);
			g.position.set(0.48, 0.54, 0.42);
		} else if (inst === "synth") {
			const frameMat = new THREE.MeshBasicMaterial({ color: 0x1e293b });
			const pinkMat = new THREE.MeshBasicMaterial({ color: 0xf472b6 });
			const cyanMat = new THREE.MeshBasicMaterial({ color: 0x22d3ee });
			const whiteMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc });
			const lower = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.08, 0.34), frameMat);
			const lowerKeys = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.03, 0.14), whiteMat);
			lowerKeys.position.set(0, 0.05, -0.08);
			const upper = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.07, 0.24), frameMat);
			upper.position.set(0, 0.22, 0.08);
			upper.rotation.x = -0.35;
			const strip1 = new THREE.Mesh(new THREE.BoxGeometry(0.94, 0.025, 0.025), pinkMat);
			strip1.position.set(0, 0.0, 0.175);
			const strip2 = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.025, 0.025), cyanMat);
			strip2.position.set(0, 0.26, 0.20);
			const legL = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.56, 0.05), frameMat);
			legL.position.set(-0.34, -0.26, 0);
			const legR = legL.clone();
			legR.position.x = 0.34;
			g.add(lower, lowerKeys, upper, strip1, strip2, legL, legR);
			g.position.set(0, 0.54, 0.68);
		} else if (inst === "guitar") {
			swayPivot = new THREE.Group();
			const tilt = new THREE.Group();
			tilt.rotation.z = 0.28;
			const bodyMat = new THREE.MeshBasicMaterial({ color: 0xd97706 });
			const neckMat = new THREE.MeshBasicMaterial({ color: 0x78350f });
			const holeMat = new THREE.MeshBasicMaterial({ color: 0x1c1917 });
			const pegMat = new THREE.MeshBasicMaterial({ color: 0xfde047 });
			const strMat = new THREE.MeshBasicMaterial({ color: 0xfef3c7 });
			const lowerBout = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.20, 0.11, 16), bodyMat);
			lowerBout.rotation.x = Math.PI / 2;
			lowerBout.position.set(-0.14, -0.02, 0);
			const upperBout = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.11, 16), bodyMat);
			upperBout.rotation.x = Math.PI / 2;
			upperBout.position.set(0.07, 0.0, 0);
			const hole = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.12, 12), holeMat);
			hole.rotation.x = Math.PI / 2;
			hole.position.set(-0.01, 0.0, 0.01);
			const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.12, 0.03), holeMat);
			bridge.position.set(-0.18, 0.0, 0.06);
			const neck = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.065, 0.05), neckMat);
			neck.position.set(0.36, 0.0, 0.01);
			const headstock = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.09, 0.045), neckMat);
			headstock.position.set(0.62, 0.0, 0.01);
			for (const px of [0.59, 0.65]) {
				const pegT = new THREE.Mesh(new THREE.SphereGeometry(0.018, 6, 6), pegMat);
				pegT.position.set(px, 0.055, 0.01);
				const pegB = pegT.clone();
				pegB.position.y = -0.055;
				tilt.add(pegT, pegB);
			}
			const strings = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.03, 0.012), strMat);
			strings.position.set(0.20, 0.0, 0.065);
			tilt.add(lowerBout, upperBout, hole, bridge, neck, headstock, strings);
			swayPivot.add(tilt);
			g.add(swayPivot);
			g.position.set(0.0, 0.48, 0.54);
		} else if (inst === "eguitar") {
			swayPivot = new THREE.Group();
			const tilt = new THREE.Group();
			tilt.rotation.z = 0.32;
			const bodyMat = new THREE.MeshBasicMaterial({ color: 0xdc2626 });
			const guardMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc });
			const neckMat = new THREE.MeshBasicMaterial({ color: 0x1e293b });
			const silverMat = new THREE.MeshBasicMaterial({ color: 0xcbd5e1 });
			const accentMat = new THREE.MeshBasicMaterial({ color: 0x22d3ee });
			const bodyCore = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.24, 0.08), bodyMat);
			bodyCore.position.set(-0.08, 0, 0);
			const hornTop = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.09, 0.08), bodyMat);
			hornTop.position.set(0.09, 0.12, 0);
			hornTop.rotation.z = 0.45;
			const hornBot = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.08, 0.08), bodyMat);
			hornBot.position.set(0.07, -0.11, 0);
			hornBot.rotation.z = -0.35;
			const pickguard = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.15, 0.02), guardMat);
			pickguard.position.set(-0.02, -0.02, 0.045);
			const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.028, 0.02), accentMat);
			stripe.position.set(-0.08, 0.06, 0.045);
			const neck = new THREE.Mesh(new THREE.BoxGeometry(0.50, 0.06, 0.045), neckMat);
			neck.position.set(0.34, 0.0, 0.01);
			for (let i = 0; i < 4; i++) {
				const fret = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.062, 0.015), silverMat);
				fret.position.set(0.16 + i * 0.10, 0.0, 0.036);
				tilt.add(fret);
			}
			const headstock = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.085, 0.04), bodyMat);
			headstock.position.set(0.64, 0.02, 0.01);
			headstock.rotation.z = 0.25;
			tilt.add(bodyCore, hornTop, hornBot, pickguard, stripe, neck, headstock);
			swayPivot.add(tilt);
			g.add(swayPivot);
			g.position.set(0.0, 0.48, 0.55);
		} else if (inst === "bass") {
			swayPivot = new THREE.Group();
			const tilt = new THREE.Group();
			tilt.rotation.z = 0.26;
			const bodyMat = new THREE.MeshBasicMaterial({ color: 0x2563eb });
			const guardMat = new THREE.MeshBasicMaterial({ color: 0x0f172a });
			const neckMat = new THREE.MeshBasicMaterial({ color: 0x92400e });
			const silverMat = new THREE.MeshBasicMaterial({ color: 0xe2e8f0 });
			const body = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.28, 0.09), bodyMat);
			body.position.set(-0.14, 0, 0);
			const hornTop = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.09, 0.09), bodyMat);
			hornTop.position.set(0.08, 0.13, 0);
			hornTop.rotation.z = 0.3;
			const pickguard = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.18, 0.02), guardMat);
			pickguard.position.set(-0.08, -0.02, 0.05);
			const neck = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.068, 0.05), neckMat);
			neck.position.set(0.36, 0.0, 0.01);
			const headstock = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.10, 0.045), bodyMat);
			headstock.position.set(0.72, 0.0, 0.01);
			for (let i = 0; i < 4; i++) {
				const peg = new THREE.Mesh(new THREE.SphereGeometry(0.02, 6, 6), silverMat);
				peg.position.set(0.65 + i * 0.045, 0.065, 0.01);
				tilt.add(peg);
			}
			tilt.add(body, hornTop, pickguard, neck, headstock);
			swayPivot.add(tilt);
			g.add(swayPivot);
			g.position.set(0.0, 0.49, 0.55);
		} else if (inst === "violin") {
			const woodMat = new THREE.MeshBasicMaterial({ color: 0x9a3412 });
			const darkMat = new THREE.MeshBasicMaterial({ color: 0x431407 });
			const hairMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc });
			const bodyGroup = new THREE.Group();
			bodyGroup.rotation.z = 0.12;
			bodyGroup.rotation.y = -0.55;
			const lowerBout = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.07, 14), woodMat);
			lowerBout.rotation.x = Math.PI / 2;
			lowerBout.position.set(-0.09, 0, 0);
			const upperBout = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.095, 0.07, 14), woodMat);
			upperBout.rotation.x = Math.PI / 2;
			upperBout.position.set(0.05, 0, 0);
			const chinrest = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.09, 0.03), darkMat);
			chinrest.position.set(-0.14, 0.04, 0.04);
			const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.08, 0.035), hairMat);
			bridge.position.set(-0.06, 0, 0.045);
			const neck = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.04, 0.035), darkMat);
			neck.position.set(0.22, 0, 0.01);
			const scroll = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 8), woodMat);
			scroll.position.set(0.37, 0.01, 0.01);
			bowPivot = new THREE.Group();
			const stick = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.56, 0.02), darkMat);
			const hair = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.50, 0.012), hairMat);
			hair.position.z = -0.02;
			bowPivot.add(stick, hair);
			bowPivot.position.set(0.02, 0.0, 0.085);
			bowPivot.rotation.z = 0.18;
			bodyGroup.add(lowerBout, upperBout, chinrest, bridge, neck, scroll, bowPivot);
			g.add(bodyGroup);
			g.position.set(0.16, 0.56, 0.56);
		} else if (inst === "sax") {
			swayPivot = new THREE.Group();
			const goldMat = new THREE.MeshBasicMaterial({ color: 0xfacc15 });
			const brassMat = new THREE.MeshBasicMaterial({ color: 0xd97706 });
			const silverMat = new THREE.MeshBasicMaterial({ color: 0xe2e8f0 });
			const darkMat = new THREE.MeshBasicMaterial({ color: 0x1e293b });
			const mainTube = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.055, 0.44, 10), goldMat);
			mainTube.position.set(0, 0.02, 0);
			mainTube.rotation.z = -0.18;
			const uBend = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.045, 8, 14, Math.PI), brassMat);
			uBend.rotation.z = Math.PI;
			uBend.position.set(0.05, -0.19, 0);
			const bellTube = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.048, 0.22, 12), goldMat);
			bellTube.position.set(0.15, -0.08, 0);
			bellTube.rotation.z = 0.16;
			const bellRim = new THREE.Mesh(new THREE.TorusGeometry(0.095, 0.015, 8, 14), brassMat);
			bellRim.rotation.x = Math.PI / 2;
			bellRim.position.set(0.165, 0.03, 0);
			const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.03, 0.14, 8), goldMat);
			neck.position.set(-0.07, 0.26, -0.04);
			neck.rotation.x = 0.9;
			const mouth = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.03, 0.08), darkMat);
			mouth.position.set(-0.07, 0.29, -0.11);
			for (let i = 0; i < 4; i++) {
				const key = new THREE.Mesh(new THREE.SphereGeometry(0.018, 6, 6), silverMat);
				key.position.set(-0.02 + i * 0.015, 0.14 - i * 0.08, 0.045);
				swayPivot.add(key);
			}
			swayPivot.add(mainTube, uBend, bellTube, bellRim, neck, mouth);
			g.add(swayPivot);
			g.position.set(0.04, 0.54, 0.58);
		} else if (inst === "trumpet") {
			swayPivot = new THREE.Group();
			const goldMat = new THREE.MeshBasicMaterial({ color: 0xfde047 });
			const brassMat = new THREE.MeshBasicMaterial({ color: 0xd97706 });
			const whiteMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc });
			const mainTube = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.032, 0.50, 10), goldMat);
			mainTube.rotation.x = Math.PI / 2;
			const lowerLoop = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.30, 8), brassMat);
			lowerLoop.rotation.x = Math.PI / 2;
			lowerLoop.position.set(0, -0.07, -0.02);
			const bell = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.03, 0.16, 14), goldMat);
			bell.rotation.x = Math.PI / 2;
			bell.position.set(0, 0, 0.30);
			const mouth = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.016, 0.06, 8), brassMat);
			mouth.rotation.x = Math.PI / 2;
			mouth.position.set(0, 0, -0.27);
			for (const vz of [-0.08, -0.02, 0.04]) {
				const valve = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.12, 8), brassMat);
				valve.position.set(0, 0.02, vz);
				const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.02, 8), whiteMat);
				cap.position.set(0, 0.085, vz);
				swayPivot.add(valve, cap);
			}
			swayPivot.add(mainTube, lowerLoop, bell, mouth);
			g.add(swayPivot);
			g.position.set(0, 0.70, 0.74);
		} else if (inst === "flute") {
			swayPivot = new THREE.Group();
			const silverMat = new THREE.MeshBasicMaterial({ color: 0xe2e8f0 });
			const darkMat = new THREE.MeshBasicMaterial({ color: 0x475569 });
			const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.72, 12), silverMat);
			tube.rotation.z = Math.PI / 2;
			const endCap = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.04, 10), darkMat);
			endCap.rotation.z = Math.PI / 2;
			endCap.position.x = -0.36;
			for (let i = 0; i < 6; i++) {
				const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.016, 8), darkMat);
				pad.rotation.x = Math.PI / 2;
				pad.position.set(-0.14 + i * 0.075, 0.0, 0.024);
				swayPivot.add(pad);
			}
			swayPivot.add(tube, endCap);
			g.add(swayPivot);
			g.position.set(0.22, 0.70, 0.52);
		} else if (inst === "harp") {
			const harpBody = new THREE.Group();
			harpBody.rotation.y = -0.35;
			const goldMat = new THREE.MeshBasicMaterial({ color: 0xfde047 });
			const woodMat = new THREE.MeshBasicMaterial({ color: 0xb45309 });
			const strMat = new THREE.MeshBasicMaterial({ color: 0xfefce8 });
			const base = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.06, 0.14), woodMat);
			base.position.set(0, -0.34, 0);
			const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.042, 0.84, 10), goldMat);
			pillar.position.set(0.18, 0.06, 0);
			const soundboard = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.76, 0.12), woodMat);
			soundboard.position.set(-0.12, -0.02, 0);
			soundboard.rotation.z = -0.26;
			const neck = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.07, 0.08), goldMat);
			neck.position.set(-0.02, 0.42, 0);
			neck.rotation.z = 0.24;
			for (let i = 0; i < 6; i++) {
				const h = 0.34 + i * 0.075;
				const str = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, h, 6), strMat);
				str.position.set(-0.14 + i * 0.06, -0.30 + h / 2 + i * 0.025, 0);
				harpBody.add(str);
			}
			harpBody.add(base, pillar, soundboard, neck);
			g.add(harpBody);
			g.position.set(0.26, 0.52, 0.60);
		} else if (inst === "organ") {
			const woodMat = new THREE.MeshBasicMaterial({ color: 0x78350f });
			const darkWoodMat = new THREE.MeshBasicMaterial({ color: 0x451a03 });
			const whiteMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc });
			const goldMat = new THREE.MeshBasicMaterial({ color: 0xfbbf24 });
			const consoleBox = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.42, 0.42), woodMat);
			const upperKeys = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.04, 0.14), whiteMat);
			upperKeys.position.set(0, 0.23, -0.06);
			const lowerKeys = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.04, 0.14), whiteMat);
			lowerKeys.position.set(0, 0.14, -0.14);
			const pipeBase = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.10, 0.14), darkWoodMat);
			pipeBase.position.set(0, 0.26, 0.14);
			for (let i = 0; i < 7; i++) {
				const h = 0.36 + (3 - Math.abs(i - 3)) * 0.15;
				const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, h, 8), goldMat);
				pipe.position.set(-0.36 + i * 0.12, 0.31 + h / 2, 0.14);
				g.add(pipe);
			}
			g.add(consoleBox, upperKeys, lowerKeys, pipeBase);
			g.position.set(0, 0.50, 0.66);
		} else if (inst === "accordion") {
			swayPivot = new THREE.Group();
			const redMat = new THREE.MeshBasicMaterial({ color: 0xdc2626 });
			const darkMat = new THREE.MeshBasicMaterial({ color: 0x1e293b });
			const whiteMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc });
			const bellows = new THREE.Group();
			for (let i = 0; i < 5; i++) {
				const pleat = new THREE.Mesh(
					new THREE.BoxGeometry(0.038, 0.28, 0.20),
					i % 2 === 0 ? whiteMat : darkMat
				);
				pleat.position.set(-0.08 + i * 0.04, 0, 0);
				bellows.add(pleat);
			}
			const leftBox = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.32, 0.22), redMat);
			leftBox.position.set(-0.16, 0, 0);
			const rightBox = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.32, 0.22), redMat);
			rightBox.position.set(0.16, 0, 0);
			const keyStrip = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.24, 0.14), whiteMat);
			keyStrip.position.set(0.22, 0, 0.02);
			swayPivot.add(bellows, leftBox, rightBox, keyStrip);
			swayPivot.userData.bellows = bellows;
			g.add(swayPivot);
			g.position.set(0, 0.58, 0.52);
		} else if (inst === "banjo") {
			swayPivot = new THREE.Group();
			const tilt = new THREE.Group();
			tilt.rotation.z = 0.28;
			const woodMat = new THREE.MeshBasicMaterial({ color: 0x92400e });
			const headMat = new THREE.MeshBasicMaterial({ color: 0xfef3c7 });
			const silverMat = new THREE.MeshBasicMaterial({ color: 0xe2e8f0 });
			const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.08, 18), woodMat);
			rim.rotation.x = Math.PI / 2;
			rim.position.set(-0.14, 0, 0);
			const drumHead = new THREE.Mesh(new THREE.CylinderGeometry(0.185, 0.185, 0.086, 18), headMat);
			drumHead.rotation.x = Math.PI / 2;
			drumHead.position.set(-0.14, 0, 0.004);
			const neck = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.055, 0.04), woodMat);
			neck.position.set(0.32, 0, 0.01);
			const peghead = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.09, 0.04), woodMat);
			peghead.position.set(0.65, 0, 0.01);
			for (let i = 0; i < 4; i++) {
				const peg = new THREE.Mesh(new THREE.SphereGeometry(0.018, 6, 6), silverMat);
				peg.position.set(0.62 + (i % 2) * 0.06, i < 2 ? 0.06 : -0.06, 0.01);
				tilt.add(peg);
			}
			tilt.add(rim, drumHead, neck, peghead);
			swayPivot.add(tilt);
			g.add(swayPivot);
			g.position.set(0, 0.49, 0.55);
		} else if (inst === "marimba") {
			const frameMat = new THREE.MeshBasicMaterial({ color: 0x1e293b });
			const malletMat = new THREE.MeshBasicMaterial({ color: 0xfde047 });
			const barColors = [0x9a3412, 0xb45309, 0xc2410c, 0xd97706, 0xb45309, 0x9a3412, 0x7c2d12];
			const railF = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.05, 0.05), frameMat);
			railF.position.set(0, -0.04, -0.14);
			const railB = railF.clone();
			railB.position.z = 0.14;
			for (const lx of [-0.42, 0.42]) {
				const leg = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.48, 0.34), frameMat);
				leg.position.set(lx, -0.26, 0);
				g.add(leg);
			}
			for (let i = 0; i < 7; i++) {
				const len = 0.40 - i * 0.025;
				const bar = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.035, len), new THREE.MeshBasicMaterial({ color: barColors[i] }));
				bar.position.set(-0.36 + i * 0.12, 0.015, 0);
				g.add(bar);
			}
			const makeMallet = (x) => {
				const p = new THREE.Group();
				p.position.set(x, 0.16, -0.22);
				const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.32, 6), frameMat);
				shaft.rotation.x = Math.PI / 2;
				shaft.position.set(0, 0, 0.14);
				const tip = new THREE.Mesh(new THREE.SphereGeometry(0.034, 8, 8), malletMat);
				tip.position.set(0, 0, 0.30);
				p.add(shaft, tip);
				g.add(p);
				return p;
			};
			g.add(railF, railB);
			g.userData.malletL = makeMallet(-0.18);
			g.userData.malletR = makeMallet(0.18);
			g.position.set(0, 0.50, 0.64);
		} else if (inst === "taiko") {
			const redMat = new THREE.MeshBasicMaterial({ color: 0x991b1b });
			const creamMat = new THREE.MeshBasicMaterial({ color: 0xfef3c7 });
			const woodMat = new THREE.MeshBasicMaterial({ color: 0x78350f });
			const goldMat = new THREE.MeshBasicMaterial({ color: 0xfbbf24 });
			const shell = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.42, 18), redMat);
			shell.rotation.x = Math.PI / 2;
			shell.position.set(0, 0.12, 0);
			const headF = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.44, 18), creamMat);
			headF.rotation.x = Math.PI / 2;
			headF.position.set(0, 0.12, 0);
			for (let i = 0; i < 8; i++) {
				const a = (i / 8) * Math.PI * 2;
				const stud = new THREE.Mesh(new THREE.SphereGeometry(0.022, 6, 6), goldMat);
				stud.position.set(Math.cos(a) * 0.315, 0.12 + Math.sin(a) * 0.315, 0.19);
				g.add(stud);
			}
			const legL = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.58, 0.36), woodMat);
			legL.position.set(-0.24, -0.14, 0);
			legL.rotation.z = 0.28;
			const legR = legL.clone();
			legR.position.x = 0.24;
			legR.rotation.z = -0.28;
			const makeBachi = (x) => {
				const p = new THREE.Group();
				p.position.set(x, 0.34, -0.34);
				const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.38, 6), creamMat);
				stick.rotation.x = Math.PI / 2;
				stick.position.set(0, 0, 0.18);
				p.add(stick);
				g.add(p);
				return p;
			};
			g.add(shell, headF, legL, legR);
			g.userData.malletL = makeBachi(-0.16);
			g.userData.malletR = makeBachi(0.16);
			g.position.set(0, 0.46, 0.66);
		} else if (inst === "ocarina") {
			swayPivot = new THREE.Group();
			const blueMat = new THREE.MeshBasicMaterial({ color: 0x2563eb });
			const goldMat = new THREE.MeshBasicMaterial({ color: 0xfde047 });
			const darkMat = new THREE.MeshBasicMaterial({ color: 0x0f172a });
			const body = new THREE.Mesh(new THREE.SphereGeometry(0.14, 14, 12), blueMat);
			body.scale.set(1.4, 0.85, 0.9);
			const mouth = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.045, 0.14, 8), blueMat);
			mouth.rotation.x = Math.PI / 2;
			mouth.position.set(0, 0.01, -0.14);
			const band = new THREE.Mesh(new THREE.TorusGeometry(0.042, 0.008, 6, 12), goldMat);
			band.position.set(0, 0.01, -0.13);
			for (const [hx, hy] of [[-0.08, 0.03], [-0.02, 0.04], [0.05, 0.03], [0.1, 0.0]]) {
				const hole = new THREE.Mesh(new THREE.SphereGeometry(0.015, 6, 6), darkMat);
				hole.position.set(hx, hy, 0.12);
				swayPivot.add(hole);
			}
			swayPivot.add(body, mouth, band);
			g.add(swayPivot);
			g.position.set(0.02, 0.68, 0.54);
		} else {
			// piano
			const darkMat = new THREE.MeshBasicMaterial({ color: 0x0f172a });
			const whiteMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc });
			const body = new THREE.Mesh(new THREE.BoxGeometry(0.94, 0.12, 0.36), darkMat);
			const whiteKeys = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.035, 0.16), whiteMat);
			whiteKeys.position.set(0, 0.07, -0.09);
			for (const bx of [-0.32, -0.20, -0.06, 0.06, 0.18, 0.30]) {
				const bk = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.04, 0.09), darkMat);
				bk.position.set(bx, 0.09, -0.04);
				g.add(bk);
			}
			const stand = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.22, 0.03), new THREE.MeshBasicMaterial({ color: 0xf472b6 }));
			stand.position.set(0, 0.18, 0.11);
			stand.rotation.x = 0.25;
			const legL = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.54, 0.05), darkMat);
			legL.position.set(-0.36, -0.26, 0);
			const legR = legL.clone();
			legR.position.x = 0.36;
			g.add(body, whiteKeys, stand, legL, legR);
			g.position.set(0, 0.52, 0.66);
		}
		const beacon = makeTextSprite(THREE, "🎵", { size: 96, scale: 0.48 });
		beacon.position.set(0.78 - g.position.x, 1.65 - g.position.y, -g.position.z);
		g.add(beacon);

		return {
			group: g,
			baseY: g.position.y,
			crank,
			bellPivot,
			bowPivot,
			swayPivot,
			bellows: swayPivot?.userData?.bellows || null,
			malletL: g.userData?.malletL || null,
			malletR: g.userData?.malletR || null
		};
	}

	function buildJamAuraMesh(THREE) {
		const jamAura = new THREE.Group();
		jamAura.userData = { __spkmodFx: true };
		const outerRing = new THREE.Mesh(
			new THREE.RingGeometry(2.55, 2.85, 48),
			new THREE.MeshBasicMaterial({ color: 0xf472b6, transparent: true, opacity: 0.65, side: THREE.DoubleSide, depthWrite: false })
		);
		outerRing.rotation.x = -Math.PI / 2;
		const innerRing = new THREE.Mesh(
			new THREE.RingGeometry(1.75, 1.85, 40),
			new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.42, side: THREE.DoubleSide, depthWrite: false })
		);
		innerRing.rotation.x = -Math.PI / 2;
		const floorDisc = new THREE.Mesh(
			new THREE.CircleGeometry(2.55, 48),
			new THREE.MeshBasicMaterial({ color: 0xf472b6, transparent: true, opacity: 0.10, side: THREE.DoubleSide, depthWrite: false })
		);
		floorDisc.rotation.x = -Math.PI / 2;
		jamAura.add(floorDisc, innerRing, outerRing);
		return jamAura;
	}

	function hasNearbyJamAura(excludeKey, pos) {
		if (!pos) return false;
		for (const [k, ji] of activeJamInstruments.entries()) {
			if (k === excludeKey || !ji.jamAura || !ji.auraOrigin) continue;
			if (Math.hypot(ji.auraOrigin.x - pos.x, ji.auraOrigin.z - pos.z) <= 3.6) return true;
		}
		return false;
	}

	function showJamInstrument(key, isLocal, playerId, username, instId, isJoined = false) {
		const THREE = getThree();
		const container = getPlayerContainer(isLocal, playerId, username);
		if (!THREE || !container) return;
		const gs = typeof gameState !== "undefined" ? gameState : window.gameState;
		const scene = gs?.scene;
		const inst = ["piano", "musicbox", "chiptune", "bell", "synth", "guitar", "eguitar", "bass", "violin", "sax", "trumpet", "flute", "harp", "organ", "accordion", "banjo", "marimba", "taiko", "ocarina"].includes(instId) ? instId : "piano";
		const existing = activeJamInstruments.get(key);
		if (existing && existing.inst === inst && existing.group.parent === container) {
			existing.expiresAt = performance.now() + 3800;
			existing.isJoined = !!isJoined;
			if (existing.jamAura && existing.auraOrigin && container.position) {
				if (Math.hypot(container.position.x - existing.auraOrigin.x, container.position.z - existing.auraOrigin.z) > 3.0) {
					disposeObj3D(existing.jamAura);
					existing.jamAura = null;
					existing.auraOrigin = null;
				}
			}
			return;
		}
		let prevAura = null;
		let prevOrigin = null;
		if (existing) {
			prevAura = existing.jamAura || null;
			prevOrigin = existing.auraOrigin || null;
			disposeObj3D(existing.group);
			activeJamInstruments.delete(key);
		}
		let jamAura = null;
		let auraOrigin = null;
		if (!isJoined) {
			const stillInsidePrev = prevAura && prevOrigin && container.position
				&& Math.hypot(container.position.x - prevOrigin.x, container.position.z - prevOrigin.z) <= 3.0;
			if (stillInsidePrev) {
				jamAura = prevAura;
				auraOrigin = prevOrigin;
			} else {
				if (prevAura) disposeObj3D(prevAura);
				if (scene && container.position && !hasNearbyJamAura(key, container.position)) {
					jamAura = buildJamAuraMesh(THREE);
					jamAura.position.set(container.position.x, container.position.y + 0.06, container.position.z);
					scene.add(jamAura);
					auraOrigin = { x: container.position.x, y: container.position.y, z: container.position.z };
				}
			}
		} else if (prevAura) {
			disposeObj3D(prevAura);
		}
		const built = buildJamInstrumentMesh(THREE, inst);
		container.add(built.group);
		activeJamInstruments.set(key, {
			group: built.group,
			inst,
			isJoined: !!isJoined,
			phase: Math.random() * Math.PI * 2,
			expiresAt: performance.now() + 3800,
			baseY: built.baseY,
			crank: built.crank,
			bellPivot: built.bellPivot,
			bowPivot: built.bowPivot,
			swayPivot: built.swayPivot,
			bellows: built.bellows,
			malletL: built.malletL,
			malletR: built.malletR,
			jamAura,
			auraOrigin
		});
		ensureBoneRenderHook();
		ensureAnimLoop();
	}

	window.addEventListener("spkmod-jam-activity", (e) => {
		if (window.spkmodMusicJamEnabled === false) return;
		const d = e.detail;
		if (!d || !d.worldPos) return;
		const key = d.isLocal ? "local" : String(d.playerId || d.username || "remote");
		activateSpotlight(key, d.worldPos);
		showJamInstrument(key, !!d.isLocal, d.playerId, d.username, d.instrument || "piano", !!d.isJoined);
	});

	window.addEventListener("spkmod-jam-stop", (e) => {
		const d = e.detail;
		if (!d) return;
		const key = d.isLocal ? "local" : String(d.playerId || d.username || "remote");
		const existing = activeJamInstruments.get(key);
		if (existing) {
			if (existing.jamAura) disposeObj3D(existing.jamAura);
			disposeObj3D(existing.group);
			activeJamInstruments.delete(key);
		}
		for (const [hk, ht] of heldToyMeshes.entries()) {
			if (hk === key || (ht.playerId && String(ht.playerId) === key) || (ht.username && String(ht.username) === key)) {
				if (ht.group) ht.group.visible = true;
			}
		}
	});

	// =========================================================================
	// Main Animation Tick
	// =========================================================================
	function stepAll(now) {
		animRaf = 0;
		try {
		const dt = Math.min(0.05, Math.max(0.001, (now - lastFrameAt) / 1000));
		lastFrameAt = now;
		const t = now / 1000;
		const THREE = getThree();
		const gs = getGS();

		// 1. Emotes
		for (const [k, st] of [...activeEmotes.entries()]) {
			if (!st.container || !st.visual) { stopEmoteForKey(k); continue; }
			const moved = Math.hypot(st.container.position.x - st.x0, st.container.position.z - st.z0) > MOVE_EPS;
			const elapsed = now - st.t0;
			if (moved || (st.dur > 0 && elapsed >= st.dur)) {
				stopEmoteForKey(k);
				if (st.isLocal && moved) broadcastSocial("emote", "");
				continue;
			}
			const v = st.visual;
			const stageLift = getStageLiftForPos(st.container.position);
			const b = stageLift > 0 ? { ...st.base, py: st.base.py + stageLift } : st.base;
			if (st.id === "sleep") {
				v.rotation.z = b.rz + Math.PI / 2 * 0.88;
				v.position.y = b.py - 0.18;
				const s = 1 + Math.sin(t * 1.8) * 0.04;
				v.scale.set(b.sx * s, b.sy * (1 - Math.sin(t * 1.8) * 0.03), b.sz * s);
				if (st.avatar && typeof setAvatarFacialExpression === "function") {
					try { setAvatarFacialExpression(st.avatar, "closed_lash_smile"); } catch (_) {}
				}
				if (st.fx) st.fx.children.forEach((sp, i) => {
					const ph = (t * 0.65 + (sp.userData.phase || 0)) % 1;
					sp.position.set(0.25 + ph * 0.45, 0.7 + ph * 1.1, 0);
					sp.material.opacity = 1 - ph;
				});
			} else if (st.id === "spin") {
				v.rotation.y = b.ry + t * 11;
				v.position.y = b.py + Math.abs(Math.sin(t * 6)) * 0.08;
				if (st.fx) st.fx.rotation.y = -t * 7;
			} else if (st.id === "cheer") {
				v.position.y = b.py + Math.abs(Math.sin(t * 7.5)) * 0.36;
				const sc = 1 + Math.sin(t * 15) * 0.06;
				v.scale.set(b.sx * sc, b.sy * (2 - sc), b.sz * sc);
				if (st.fx) st.fx.children.forEach((sp, i) => {
					const a = t * 3 + (sp.userData.phase || 0);
					sp.position.set(Math.cos(a) * 0.55, 1.0 + Math.sin(t * 5 + i) * 0.25, Math.sin(a) * 0.55);
				});
			} else if (st.id === "panic") {
				v.rotation.z = b.rz + Math.sin(t * 42) * 0.14;
				v.rotation.x = b.rx + Math.cos(t * 36) * 0.08;
				v.position.y = b.py + Math.abs(Math.sin(t * 18)) * 0.06;
			} else if (st.id === "panic2") {
				v.rotation.z = b.rz + Math.sin(t * 42) * 0.14;
				v.rotation.x = b.rx + Math.cos(t * 36) * 0.08;
				v.position.y = b.py + Math.abs(Math.sin(t * 18)) * 0.06;
			} else if (st.id === "levitate") {
				v.position.y = b.py + 0.46 + Math.sin(t * 2.6) * 0.12;
				v.rotation.y = b.ry + Math.sin(t * 0.9) * 0.12;
				if (st.fx) st.fx.rotation.y = t * 1.4;
			} else if (st.id === "faint") {
				v.rotation.x = b.rx - Math.PI / 2 * 0.92;
				v.position.y = b.py - 0.15;
				if (st.fx) st.fx.children.forEach(sp => {
					const a = t * 4.2 + (sp.userData.phase || 0);
					sp.position.set(Math.cos(a) * 0.36, 0.62, -0.95 + Math.sin(a) * 0.36);
				});
			} else if (st.id === "bow") {
				// Upper-body bow is driven solely by spine/head bones so feet & legs remain grounded and static.
				if (st.fx) st.fx.position.y = stageLift;
			} else if (st.id === "vibe") {
				v.rotation.x = b.rx + Math.sin(t * 9.5) * 0.22;
				v.position.y = b.py + Math.abs(Math.sin(t * 4.75)) * 0.1;
				if (st.fx) st.fx.children.forEach(sp => {
					const ph = (t * 0.9 + (sp.userData.phase || 0) / (Math.PI * 2)) % 1;
					sp.position.set(Math.sin(ph * 6) * 0.42, 1.0 + ph * 0.85, 0);
					sp.material.opacity = 1 - ph;
				});
			} else if (st.id === "sit") {
				const seatLift = getSeatLiftForPos(st.container.position);
				if (st.usedMountSit) {
					if (st.ctrl && !st.ctrl.mountSitPlaying && typeof st.ctrl.enterMountPose === "function") {
						try { st.ctrl.enterMountPose("sit"); } catch (_) {}
					}
					v.position.y = b.py + (seatLift > 0 ? seatLift : 0.04);
					v.scale.set(b.sx, b.sy, b.sz);
					v.rotation.x = b.rx;
					v.rotation.z = b.rz + Math.sin(t * 1.6) * 0.02;
				} else {
					v.position.y = b.py + (seatLift > 0 ? seatLift : -0.12);
					v.scale.set(b.sx, b.sy, b.sz);
					v.rotation.x = b.rx - 0.08;
					v.rotation.z = b.rz + Math.sin(t * 1.6) * 0.03;
				}
				if (st.fx) st.fx.position.y = stageLift + seatLift;
			} else if (st.id === "squash") {
				v.position.y = b.py - 0.24;
				const wob = Math.sin(t * 4) * 0.03;
				v.scale.set(b.sx * (1.16 + wob), b.sy * (0.72 - wob), b.sz * (1.16 + wob));
			} else if (st.id === "wota") {
				const cycle = (elapsed / 1000) % 4.8;
				let hop = 0, scX = 1, scY = 1;
				if (st.fx) st.fx.position.y = stageLift;
				const attachedToHands = !!st.fx?.userData?.attachedToHands;
				const ls = st.fx?.userData?.leftStick;
				const rs = st.fx?.userData?.rightStick;
				const lg = st.fx?.userData?.leftGlow;
				const rg = st.fx?.userData?.rightGlow;
				const lt = st.fx?.userData?.leftTrail;
				const rt = st.fx?.userData?.rightTrail;
				if (cycle < 1.6) {
					// Phase 0: OAD dual pumps
					const pump = Math.sin(t * 14);
					hop = Math.abs(Math.sin(t * 7)) * 0.24;
					scX = 1 + pump * 0.06;
					scY = 1 - pump * 0.06;
					v.rotation.set(b.rx + pump * 0.14, b.ry, b.rz);
					if (!attachedToHands && ls && rs) {
						ls.position.set(-0.34, 0.62 + hop, 0.20);
						rs.position.set(0.34, 0.62 + hop, 0.20);
						ls.rotation.set(-0.25 + pump * 0.72, 0, 0.45 + pump * 0.35);
						rs.rotation.set(-0.25 + pump * 0.72, 0, -0.45 - pump * 0.35);
					}
					if (lg && rg) { lg.opacity = 0.34 + Math.abs(pump) * 0.2; rg.opacity = 0.34 + Math.abs(pump) * 0.2; }
					if (lt && rt) { lt.opacity = 0.35 + Math.abs(pump) * 0.35; rt.opacity = 0.35 + Math.abs(pump) * 0.35; }
				} else if (cycle < 3.2) {
					// Phase 1: Romance diagonal sweeps
					const sweep = Math.sin(t * 6.5);
					hop = Math.abs(Math.sin(t * 6.5)) * 0.16;
					scX = 1 + Math.abs(sweep) * 0.05;
					scY = 1 - Math.abs(sweep) * 0.04;
					v.rotation.set(b.rx + 0.08, b.ry + sweep * 0.35, b.rz + sweep * 0.22);
					if (!attachedToHands && ls && rs) {
						ls.position.set(-0.32 + sweep * 0.14, 0.66 + hop, 0.22);
						rs.position.set(0.32 + sweep * 0.14, 0.66 + hop, 0.22);
						ls.rotation.set(-0.35 + sweep * 0.3, 0, -0.15 + sweep * 0.95);
						rs.rotation.set(-0.35 - sweep * 0.3, 0, 0.15 + sweep * 0.95);
					}
					if (lg && rg) { lg.opacity = 0.48; rg.opacity = 0.48; }
					if (lt && rt) { lt.opacity = 0.58 + Math.abs(sweep) * 0.3; rt.opacity = 0.58 + Math.abs(sweep) * 0.3; }
				} else {
					// Phase 2: Overhead Thunder Snake spin
					const rot = t * 14;
					hop = Math.abs(Math.sin(t * 9)) * 0.28;
					scX = 1 + Math.sin(t * 18) * 0.07;
					scY = 1 - Math.sin(t * 18) * 0.07;
					v.rotation.set(b.rx - 0.1, b.ry + Math.sin(t * 9) * 0.22, b.rz);
					if (!attachedToHands && ls && rs) {
						ls.position.set(-0.28, 0.88 + hop, 0.12);
						rs.position.set(0.28, 0.88 + hop, 0.12);
						ls.rotation.set(0.15, 0, rot);
						rs.rotation.set(0.15, 0, -rot);
					}
					if (lg && rg) { lg.opacity = 0.56 + Math.sin(t * 20) * 0.14; rg.opacity = 0.56 + Math.cos(t * 20) * 0.14; }
					if (lt && rt) { lt.opacity = 0.78 + Math.sin(t * 22) * 0.18; rt.opacity = 0.78 + Math.sin(t * 22) * 0.18; }
				}
				v.position.y = b.py + hop;
				v.scale.set(b.sx * scX, b.sy * scY, b.sz * scX);
				const sparks = st.fx?.userData?.sparks;
				if (sparks) {
					sparks.forEach((sp, i) => {
						const a = t * 5.2 + (sp.userData.phase || 0);
						sp.position.set(Math.cos(a) * 0.72, 1.05 + hop + Math.sin(t * 7 + i * 1.4) * 0.32, Math.sin(a) * 0.48 + 0.15);
					});
				}
			} else if (st.id === "wave") {
				v.position.y = b.py + Math.abs(Math.sin(t * 4.5)) * 0.04;
				v.rotation.z = b.rz + Math.sin(t * 4.5) * 0.05;
				if (st.fx && st.fx.children[0]) {
					st.fx.position.y = stageLift;
					const sp = st.fx.children[0];
					sp.position.set(0.55 + Math.sin(t * 9.5) * 0.12, 1.32 + Math.cos(t * 9.5) * 0.08, 0.1);
					sp.material.opacity = 0.6 + 0.4 * Math.sin(t * 10);
				}
			} else if (st.id === "clap") {
				const hop = Math.abs(Math.sin(t * 7.2)) * 0.09;
				v.position.y = b.py + hop;
				v.scale.set(b.sx * (1 + hop * 0.35), b.sy * (1 - hop * 0.25), b.sz * (1 + hop * 0.35));
				if (st.fx) {
					st.fx.position.y = stageLift;
					st.fx.children.forEach((sp, i) => {
						const ph = (t * 2.4 + i * 0.5) % 1;
						sp.position.set((i === 0 ? -0.25 : 0.25) * (1 - ph * 0.4), 0.92 + hop + ph * 0.35, 0.35);
						sp.material.opacity = Math.sin(ph * Math.PI);
					});
				}
			} else if (st.id === "flex") {
				const p = Math.sin(t * 4.2);
				v.position.y = b.py + Math.max(0, p) * 0.05;
				v.scale.set(b.sx * (1.06 + Math.abs(p) * 0.05), b.sy * (0.98 - Math.abs(p) * 0.02), b.sz * (1.06 + Math.abs(p) * 0.05));
				if (st.fx) {
					st.fx.position.y = stageLift;
					st.fx.children.forEach(sp => {
						const side = sp.userData.side || 1;
						sp.position.set(side * 0.62, 1.05 + Math.sin(t * 8) * 0.08, 0.12);
						sp.material.opacity = 0.55 + 0.45 * Math.abs(Math.sin(t * 6 + side));
					});
				}
			} else if (st.id === "tantrum") {
				v.position.y = b.py + Math.abs(Math.sin(t * 16)) * 0.18;
				v.rotation.z = b.rz + Math.sin(t * 18) * 0.14;
				v.position.x = (b.px || 0) + Math.sin(t * 24) * 0.05;
				if (st.fx) {
					st.fx.position.y = stageLift + Math.abs(Math.sin(t * 12)) * 0.1;
				}
			} else if (st.id === "swim") {
				v.position.y = b.py + 0.12 + Math.sin(t * 5.6) * 0.1;
				v.rotation.x = b.rx + 0.35;
				if (st.fx) {
					st.fx.position.y = stageLift;
					st.fx.children.forEach(sp => {
						const ph = (t * 1.1 + (sp.userData.phase || 0)) % 1;
						sp.position.set(Math.sin(ph * 6 + (sp.userData.phase || 0) * 6) * 0.48, 0.55 + ph * 0.9, -0.2);
						sp.material.opacity = 1 - ph;
					});
				}
			} else if (st.id === "karate") {
				const k = Math.sin(t * 6.5);
				const snap = Math.abs(k);
				v.position.y = b.py + snap * 0.08;
				v.rotation.y = b.ry + (k < 0 ? 0.25 : -0.25) * snap;
				if (st.fx && st.fx.children[0]) {
					st.fx.position.y = stageLift;
					const sp = st.fx.children[0];
					sp.position.set((k < 0 ? -0.28 : 0.28), 0.9 + Math.abs(k) * 0.15, 0.62);
					sp.material.opacity = Math.max(0, snap - 0.55) * 2.2;
				}
			} else if (st.id === "conductor") {
				const c = t * 3.8;
				v.position.y = b.py + Math.abs(Math.sin(c)) * 0.08;
				v.rotation.z = b.rz + Math.sin(c * 0.5) * 0.08;
				if (st.fx) {
					st.fx.position.y = stageLift;
					st.fx.children.forEach(sp => {
						const ph = (t * 0.95 + (sp.userData.phase || 0) / (Math.PI * 2)) % 1;
						sp.position.set(Math.sin(ph * 6) * 0.48, 1.1 + ph * 0.85, 0.2);
						sp.material.opacity = 1 - ph;
					});
				}
			} else if (st.id === "jumpingjacks") {
				const j = Math.abs(Math.sin(t * 5.2));
				v.position.y = b.py + j * 0.36;
				v.scale.set(b.sx * (1.08 - j * 0.12), b.sy * (0.9 + j * 0.18), b.sz * (1.08 - j * 0.12));
				if (st.fx) {
					st.fx.position.y = stageLift;
					st.fx.children.forEach(sp => {
						const side = sp.userData.side || 1;
						sp.position.set(side * (0.45 + j * 0.25), 1.0 + j * 0.55, 0);
						sp.material.opacity = 0.35 + j * 0.65;
					});
				}
			} else if (st.id === "airguitar") {
				v.position.y = b.py + Math.abs(Math.sin(t * 7)) * 0.1;
				v.rotation.z = b.rz + Math.sin(t * 3.5) * 0.12;
				if (st.fx) {
					st.fx.position.y = stageLift;
					st.fx.children.forEach(sp => {
						const ph = (t * 1.3 + (sp.userData.phase || 0) / (Math.PI * 2)) % 1;
						sp.position.set(Math.sin(ph * 6) * 0.5, 0.9 + ph * 0.8, 0.3);
						sp.material.opacity = 1 - ph;
					});
				}
			} else if (st.id === "salute") {
				v.position.y = b.py + Math.sin(t * 2.2) * 0.02;
				if (st.fx && st.fx.children[0]) {
					st.fx.position.y = stageLift;
					st.fx.children[0].material.opacity = 0.6 + 0.4 * Math.sin(t * 4);
				}
			} else if (st.id === "shrug") {
				v.position.y = b.py + (Math.sin(t * 2.6) * 0.5 + 0.5) * 0.06;
				if (st.fx && st.fx.children[0]) {
					st.fx.position.y = stageLift;
					st.fx.children[0].position.y = 1.48 + Math.sin(t * 2.6) * 0.08;
				}
			} else if (st.id === "disco") {
				v.position.y = b.py + Math.abs(Math.sin(t * 5.6)) * 0.14;
				v.rotation.y = b.ry + Math.sin(t * 2.8) * 0.35;
				if (st.fx) {
					st.fx.position.y = stageLift;
					st.fx.children.forEach(sp => {
						const a = t * 3.2 + (sp.userData.phase || 0);
						sp.position.set(Math.cos(a) * 0.65, 1.25 + Math.sin(t * 5 + a) * 0.25, Math.sin(a) * 0.5);
					});
				}
			} else if (st.id === "boxing") {
				const j = Math.sin(t * 10.5);
				v.position.y = b.py + Math.abs(j) * 0.1;
				v.rotation.y = b.ry + (j < 0 ? 0.2 : -0.2) * Math.abs(j);
				if (st.fx && st.fx.children[0]) {
					st.fx.position.y = stageLift;
					const sp = st.fx.children[0];
					sp.position.set(j < 0 ? -0.26 : 0.26, 0.92, 0.62);
					sp.material.opacity = Math.max(0, Math.abs(j) - 0.62) * 2.5;
				}
			} else if (st.id === "smooth") {
				v.position.y = b.py + Math.abs(Math.sin(t * 4.2)) * 0.06;
				v.rotation.x = b.rx + 0.12;
				v.rotation.z = b.rz + Math.sin(t * 4.2) * 0.06;
				if (st.fx && st.fx.children[0]) {
					st.fx.position.y = stageLift;
					st.fx.children[0].material.opacity = 0.55 + 0.45 * Math.sin(t * 6);
				}
			} else if (st.id === "headbang") {
				v.position.y = b.py + Math.abs(Math.sin(t * 11.5)) * 0.1;
				if (st.fx) {
					st.fx.position.y = stageLift;
					st.fx.children.forEach(sp => {
						const side = sp.userData.side || 1;
						sp.position.set(side * 0.55, 1.15 + Math.abs(Math.sin(t * 8 + side)) * 0.28, 0.15);
					});
				}
			} else if (st.id === "ballet") {
				v.position.y = b.py + 0.12 + Math.abs(Math.sin(t * 3.5)) * 0.14;
				v.rotation.y = b.ry + t * 5.2;
				if (st.fx) {
					st.fx.position.y = stageLift;
					st.fx.children.forEach(sp => {
						const a = t * 4.8 + (sp.userData.phase || 0);
						sp.position.set(Math.cos(a) * 0.62, 0.85 + Math.sin(a * 2) * 0.35, Math.sin(a) * 0.62);
					});
				}
			} else if (st.id === "shuffle") {
				v.position.y = b.py + Math.abs(Math.sin(t * 10)) * 0.12;
				v.rotation.y = b.ry + Math.sin(t * 5) * 0.26;
				if (st.fx) {
					st.fx.position.y = stageLift;
					st.fx.children.forEach(sp => {
						const a = t * 5.6 + (sp.userData.phase || 0);
						sp.position.set(Math.cos(a) * 0.62, 0.45 + Math.abs(Math.sin(t * 8 + a)) * 0.45, Math.sin(a) * 0.55);
					});
				}
			} else if (st.id === "rave") {
				v.position.y = b.py + Math.abs(Math.sin(t * 11)) * 0.15;
				v.rotation.y = b.ry + Math.sin(t * 5.5) * 0.2;
				if (st.fx) {
					st.fx.position.y = stageLift;
					st.fx.children.forEach(sp => {
						const a = t * 4.2 + (sp.userData.phase || 0);
						sp.position.set(Math.cos(a) * 0.7, 1.2 + Math.sin(t * 6 + a) * 0.3, Math.sin(a) * 0.62);
					});
				}
			} else if (st.id === "caramelldansen") {
				const sw = Math.sin(t * 9.5);
				v.position.y = b.py + Math.abs(sw) * 0.13;
				v.rotation.z = b.rz + sw * 0.08;
				if (st.fx) {
					st.fx.position.y = stageLift;
					st.fx.children.forEach(sp => {
						const side = sp.userData.side || 1;
						sp.position.set(side * 0.58, 1.25 + Math.abs(Math.sin(t * 9.5 + side)) * 0.28, 0.15);
					});
				}
			} else if (st.id === "robot") {
				const q = Math.floor(t * 4.5);
				v.position.y = b.py + (q % 2 === 0 ? 0.06 : 0);
				v.rotation.y = b.ry + Math.sin(q * 1.5) * 0.25;
				if (st.fx) {
					st.fx.position.y = stageLift;
					st.fx.children.forEach(sp => {
						const side = sp.userData.side || 1;
						sp.position.set(side * 0.56, 1.18 + ((q % 2 === 0 ? 1 : -1) * side) * 0.14, 0.12);
					});
				}
			} else if (st.id === "crawl") {
				v.rotation.x = b.rx + 1.18;
				v.position.y = b.py + 0.36 + Math.abs(Math.sin(t * 7.2)) * 0.04;
				v.rotation.z = b.rz + Math.sin(t * 7.2) * 0.06;
				if (st.fx) {
					st.fx.position.y = stageLift;
					st.fx.children.forEach(sp => {
						const side = sp.userData.side || 1;
						const p = (t * 1.4 + (side > 0 ? 0.5 : 0)) % 1;
						sp.position.set(side * 0.34, 0.16 + p * 0.25, -0.45 - p * 0.45);
						sp.material.opacity = (1 - p) * 0.85;
					});
				}
			}
		}

		// 2. Stickers
		for (let i = activeStickers.length - 1; i >= 0; i--) {
			const s = activeStickers[i];
			const p = (now - s.born) / s.dur;
			if (p >= 1) { disposeObj3D(s.sprite); activeStickers.splice(i, 1); continue; }
			const bounce = p < 0.12 ? Math.sin((p / 0.12) * Math.PI * 0.65) * 1.15 : 1 + Math.sin(t * 5) * 0.05;
			s.sprite.position.y = s.baseY + Math.sin(p * Math.PI) * 0.28;
			s.sprite.scale.set(1.05 * bounce, 1.05 * bounce, 1);
			s.sprite.material.opacity = p > 0.72 ? 1 - (p - 0.72) / 0.28 : 1;
		}

		// 3. Held toy idle sway (hidden while jamming; bone-attached toys animate with the hand bone)
		for (const [k, ht] of [...heldToyMeshes.entries()]) {
			if (!ht.group.parent) { heldToyMeshes.delete(k); continue; }
			const isJamming = activeJamInstruments.has(k)
				|| (ht.playerId && activeJamInstruments.has(String(ht.playerId)))
				|| (ht.username && activeJamInstruments.has(String(ht.username)));
			const isWota = activeEmotes.get(k)?.id === "wota";
			ht.group.visible = !isJamming && !isWota;
			if (isJamming || isWota) continue;
			if (!ht.attachedToBone) ht.group.rotation.z = ht.baseZ + Math.sin(t * 2.8) * 0.08;
			if (ht.toyId === "sparkler") {
				const tip = ht.group.getObjectByName?.("spkmod_sparkler_tip");
				if (tip && tip.userData) {
					const pulse = 0.8 + Math.random() * 0.55;
					if (tip.userData.core) tip.userData.core.scale.setScalar(pulse);
					if (tip.userData.halo) {
						tip.userData.halo.scale.setScalar(0.85 + Math.random() * 0.6);
						tip.userData.halo.material.opacity = 0.28 + Math.random() * 0.3;
					}
					const rays = tip.userData.rays;
					if (rays) {
						for (let ri = 0; ri < rays.length; ri++) {
							const r = rays[ri];
							r.rotation.x += 0.35 + (ri % 3) * 0.14;
							r.rotation.y += 0.28 + (ri % 2) * 0.22;
							r.scale.y = 0.4 + Math.random() * 1.15;
							r.material.opacity = 0.5 + Math.random() * 0.5;
						}
					}
					// Emit real crackling 3D spark streaks from the sparkler tip into the scene
					try {
						const _T = typeof getThree === "function" ? getThree() : window.THREE;
						const _gs = typeof getGS === "function" ? getGS() : (typeof gameState !== "undefined" ? gameState : window.gameState);
						if (_T && _gs?.scene && sparklerSparks.length < 96) {
							if (!sparklerSparkGeo) {
								sparklerSparkGeo = new _T.BoxGeometry(0.03, 0.11, 0.03);
								sparklerSparkMats = [
									new _T.MeshBasicMaterial({ color: 0xffffff, depthWrite: false }),
									new _T.MeshBasicMaterial({ color: 0xfef08a, depthWrite: false }),
									new _T.MeshBasicMaterial({ color: 0xfbbf24, depthWrite: false }),
									new _T.MeshBasicMaterial({ color: 0xfb923c, depthWrite: false })
								];
								sparklerTmpVec = new _T.Vector3();
							}
							if (typeof ht.group.updateWorldMatrix === "function") ht.group.updateWorldMatrix(true, true);
							tip.getWorldPosition(sparklerTmpVec);
							for (let si = 0; si < 5; si++) {
								if (sparklerSparks.length >= 96) break;
								const sm = new _T.Mesh(sparklerSparkGeo, sparklerSparkMats[(Math.random() * sparklerSparkMats.length) | 0]);
								sm.renderOrder = 12;
								sm.position.copy(sparklerTmpVec);
								sm.userData = { __spkmodFx: true, __spkmodShared: true };
								_gs.scene.add(sm);
								const theta = Math.random() * Math.PI * 2;
								const spd = 1.4 + Math.random() * 1.4;
								const vy = 1.0 + Math.random() * 1.2;
								const vx = Math.cos(theta) * spd;
								const vz = Math.sin(theta) * spd;
								sm.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI);
								sparklerSparks.push({
									mesh: sm,
									scene: _gs.scene,
									vx, vy, vz,
									age: 0,
									maxLife: 0.42 + Math.random() * 0.26
								});
							}
						}
					} catch (_) {}
				}
			}
		}

		// 3b. Update flying 3D sparkler sparks
		if (sparklerSparks.length > 0) {
			const _gsCur = typeof getGS === "function" ? getGS() : (typeof gameState !== "undefined" ? gameState : window.gameState);
			const _curScene = _gsCur?.scene || null;
			const _dt = 0.016;
			for (let si = sparklerSparks.length - 1; si >= 0; si--) {
				const sp = sparklerSparks[si];
				sp.age += _dt;
				if (sp.age >= sp.maxLife || sp.scene !== _curScene) {
					sp.mesh.removeFromParent();
					sparklerSparks.splice(si, 1);
					continue;
				}
				sp.vy -= 4.2 * _dt;
				sp.mesh.position.x += sp.vx * _dt;
				sp.mesh.position.y += sp.vy * _dt;
				sp.mesh.position.z += sp.vz * _dt;
				const s = Math.max(0.18, 1 - sp.age / sp.maxLife);
				sp.mesh.scale.set(s, s * 1.1, s);
			}
		}

		// 4. Pet tricks (animate inner visual child so pet runtime doesn't overwrite)
		for (let i = activePetTricks.length - 1; i >= 0; i--) {
			const pt = activePetTricks[i];
			const tgt = pt.animTarget || pt.root;
			const p = (now - pt.born) / pt.dur;
			if (p >= 1 || pt.inst.disposed || !pt.root.parent || !tgt.parent) {
				try {
					tgt.position.y = pt.basePy;
					tgt.rotation.x = pt.baseRx;
					tgt.rotation.y = pt.baseRy;
				} catch (_) {}
				for (const sp of pt.fxSprites) disposeObj3D(sp);
				activePetTricks.splice(i, 1);
				continue;
			}
			if (pt.trick === "backflip") {
				tgt.position.y = pt.basePy + Math.sin(p * Math.PI) * 1.15;
				tgt.rotation.x = pt.baseRx - p * Math.PI * 2;
			} else if (pt.trick === "spin") {
				tgt.rotation.y = pt.baseRy + p * Math.PI * 4;
				tgt.position.y = pt.basePy + Math.sin(p * Math.PI) * 0.3;
			} else if (pt.trick === "hearts") {
				pt.fxSprites.forEach(sp => { sp.position.y += dt * 0.9; sp.material.opacity = 1 - p; });
			} else if (pt.trick === "bark") {
				tgt.position.y = pt.basePy + Math.abs(Math.sin(p * Math.PI * 3)) * 0.18;
				pt.fxSprites.forEach(sp => { sp.material.opacity = p > 0.7 ? (1 - p) / 0.3 : 1; });
			}
		}

		// 5. Bursts
		for (let i = activeBursts.length - 1; i >= 0; i--) {
			const b = activeBursts[i];
			const p = (now - b.born) / b.dur;
			if (p >= 1) {
				if (b.sharedMap) {
					try {
						if (b.obj.parent) b.obj.parent.remove(b.obj);
						b.obj.material?.dispose?.();
					} catch (_) {}
				} else {
					disposeObj3D(b.obj);
				}
				activeBursts.splice(i, 1);
				continue;
			}
			b.vel.y -= b.gravity * dt;
			b.obj.position.x += b.vel.x * dt;
			b.obj.position.y += b.vel.y * dt;
			b.obj.position.z += b.vel.z * dt;
			b.obj.material.opacity = 1 - p;
		}

		// 5b. Synced lightstick wave rings
		for (let i = activeLightstickWaves.length - 1; i >= 0; i--) {
			const wv = activeLightstickWaves[i];
			const p = (now - wv.born) / wv.dur;
			if (p >= 1 || !wv.mesh.parent) {
				try {
					if (wv.mesh.parent) wv.mesh.parent.remove(wv.mesh);
					wv.mat?.dispose?.();
				} catch (_) {}
				activeLightstickWaves.splice(i, 1);
				continue;
			}
			const eased = 1 - Math.pow(1 - p, 2);
			const sc = 1 + eased * 13;
			wv.mesh.scale.set(sc, sc, 1);
			wv.mat.opacity = 0.85 * (1 - p);
		}

		// 6. Paired offers & walk-up button
		let bestOffer = null;
		let bestDist = 2.8;
		const myPos = gs?.playerContainer?.position;
		for (const [id, off] of [...pairedOffers.entries()]) {
			if (now - off.born > 25000 || !off.container?.parent) {
				if (off.ring) disposeObj3D(off.ring);
				if (off.label) disposeObj3D(off.label);
				pairedOffers.delete(id);
				continue;
			}
			const sc = 0.92 + Math.sin(t * 5) * 0.14;
			off.ring.scale.set(sc, sc, 1);
			if (off.label) off.label.position.y = 2.45 + Math.sin(t * 4) * 0.08;
			if (!off.isLocal && myPos) {
				const d = Math.hypot(off.container.position.x - myPos.x, off.container.position.z - myPos.z);
				if (d < bestDist) { bestDist = d; bestOffer = off; }
			}
		}
		if (bestOffer) {
			currentNearbyPair = bestOffer;
			pairAcceptBtn.textContent = `${PAIRED_LABELS[bestOffer.emote] || "🤝"} from ${bestOffer.ownerName}`;
			pairAcceptBtn.style.display = "block";
		} else {
			currentNearbyPair = null;
			pairAcceptBtn.style.display = "none";
		}

		// 7. Active paired animations (distinct per emote)
		const restorePairBase = (v, b) => {
			if (!v || !b) return;
			try {
				v.position.set(b.px, b.py, b.pz);
				v.rotation.set(b.rx, b.ry, b.rz);
				v.scale.set(b.sx, b.sy, b.sz);
			} catch (_) {}
		};
		for (let i = activePairs.length - 1; i >= 0; i--) {
			const ap = activePairs[i];
			const p = (now - ap.born) / ap.dur;
			if (p >= 1 || !ap.vA || !ap.vB) {
				restorePairBase(ap.vA, ap.baseA);
				restorePairBase(ap.vB, ap.baseB);
				if (ap.patSprite) disposeObj3D(ap.patSprite);
				if (ap.ringMesh) disposeObj3D(ap.ringMesh);
				activePairs.splice(i, 1);
				continue;
			}
			const mid = {
				x: (ap.cA.position.x + ap.cB.position.x) / 2,
				y: Math.max(ap.cA.position.y, ap.cB.position.y),
				z: (ap.cA.position.z + ap.cB.position.z) / 2
			};
			if (ap.emote === "highfive") {
				if (p < 0.22) {
					const k = p / 0.22;
					const c = Math.sin(k * Math.PI * 0.5);
					ap.vA.scale.set(ap.baseA.sx * (1 + 0.08 * c), ap.baseA.sy * (1 - 0.14 * c), ap.baseA.sz * (1 + 0.08 * c));
					ap.vB.scale.set(ap.baseB.sx * (1 + 0.08 * c), ap.baseB.sy * (1 - 0.14 * c), ap.baseB.sz * (1 + 0.08 * c));
					ap.vA.rotation.x = ap.baseA.rx - 0.14 * c;
					ap.vB.rotation.x = ap.baseB.rx - 0.14 * c;
				} else if (p < 0.56) {
					const k = (p - 0.22) / 0.34;
					const j = Math.sin(k * Math.PI);
					ap.vA.position.y = ap.baseA.py + j * 0.65;
					ap.vB.position.y = ap.baseB.py + j * 0.65;
					ap.vA.scale.set(ap.baseA.sx * (1 - 0.04 * j), ap.baseA.sy * (1 + 0.08 * j), ap.baseA.sz * (1 - 0.04 * j));
					ap.vB.scale.set(ap.baseB.sx * (1 - 0.04 * j), ap.baseB.sy * (1 + 0.08 * j), ap.baseB.sz * (1 - 0.04 * j));
					ap.vA.rotation.x = ap.baseA.rx + 0.26 * j;
					ap.vB.rotation.x = ap.baseB.rx + 0.26 * j;
					ap.vA.rotation.z = ap.baseA.rz + 0.18 * j;
					ap.vB.rotation.z = ap.baseB.rz - 0.18 * j;
				} else {
					const k = (p - 0.56) / 0.44;
					const bounce = Math.abs(Math.sin(k * Math.PI * 2)) * (1 - k);
					ap.vA.position.y = ap.baseA.py + bounce * 0.16;
					ap.vB.position.y = ap.baseB.py + bounce * 0.16;
					ap.vA.scale.set(ap.baseA.sx, ap.baseA.sy, ap.baseA.sz);
					ap.vB.scale.set(ap.baseB.sx, ap.baseB.sy, ap.baseB.sz);
					ap.vA.rotation.x = ap.baseA.rx;
					ap.vB.rotation.x = ap.baseB.rx;
					ap.vA.rotation.z = ap.baseA.rz + Math.sin(k * Math.PI * 4) * 0.10 * (1 - k);
					ap.vB.rotation.z = ap.baseB.rz - Math.sin(k * Math.PI * 4) * 0.10 * (1 - k);
				}
				if (p >= 0.36 && THREE) {
					if (!ap.burstDone) {
						ap.burstDone = true;
						spawnBurstAt(THREE, { x: mid.x, y: mid.y + 0.45, z: mid.z }, ["🙌", "✨", "⭐", "⚡"], 10, 2.2);
						if (gs?.scene) {
							const ring = new THREE.Mesh(
								new THREE.RingGeometry(0.15, 0.26, 28),
								new THREE.MeshBasicMaterial({ color: 0xfde047, transparent: true, opacity: 0.9, side: THREE.DoubleSide, depthWrite: false })
							);
							ring.position.set(mid.x, mid.y + 1.45, mid.z);
							gs.scene.add(ring);
							ap.ringMesh = ring;
						}
					}
					if (ap.ringMesh) {
						const rk = Math.min(1, (p - 0.36) / 0.38);
						const s = 1 + rk * 4.2;
						ap.ringMesh.scale.set(s, s, 1);
						ap.ringMesh.material.opacity = Math.max(0, 0.9 * (1 - rk));
						if (gs?.camera) ap.ringMesh.quaternion.copy(gs.camera.quaternion);
						if (rk >= 1) {
							disposeObj3D(ap.ringMesh);
							ap.ringMesh = null;
						}
					}
				}
			} else if (ap.emote === "headpat") {
				const pat = Math.max(0, Math.sin(p * Math.PI * 8));
				const env = Math.sin(p * Math.PI);
				ap.vA.position.y = ap.baseA.py + env * 0.10;
				ap.vA.rotation.x = ap.baseA.rx + env * 0.22 + pat * 0.10;
				ap.vA.rotation.z = ap.baseA.rz + Math.sin(p * Math.PI * 4) * 0.08 * env;
				ap.vB.scale.set(
					ap.baseB.sx * (1 + 0.09 * pat * env),
					ap.baseB.sy * (1 - 0.14 * pat * env),
					ap.baseB.sz * (1 + 0.09 * pat * env)
				);
				ap.vB.rotation.z = ap.baseB.rz + Math.sin(p * Math.PI * 4) * 0.16 * env;
				if (ap.patSprite) {
					ap.patSprite.position.y = 1.65 - pat * 0.24;
					if (ap.patSprite.material) ap.patSprite.material.rotation = Math.sin(p * Math.PI * 8) * 0.25;
				}
				if (!ap.burstDone && p >= 0.30 && THREE) {
					ap.burstDone = true;
					spawnBurstAt(THREE, { x: ap.cB.position.x, y: ap.cB.position.y + 0.55, z: ap.cB.position.z }, ["💗", "✨", "🎵"], 7, 1.4);
				}
			} else {
				// hug
				const env = Math.sin(p * Math.PI);
				const pull = Math.max(0, Math.min(1, env * 1.4));
				const dx = ap.cB.position.x - ap.cA.position.x;
				const dz = ap.cB.position.z - ap.cA.position.z;
				const d = Math.hypot(dx, dz) || 1;
				const pullDist = Math.min(0.28, d * 0.22) * pull;
				const nx = dx / d, nz = dz / d;
				const cAr = ap.cA.rotation?.y || 0, cBr = ap.cB.rotation?.y || 0;
				ap.vA.position.x = ap.baseA.px + (nx * Math.cos(cAr) - nz * Math.sin(cAr)) * pullDist;
				ap.vA.position.z = ap.baseA.pz + (nx * Math.sin(cAr) + nz * Math.cos(cAr)) * pullDist;
				ap.vB.position.x = ap.baseB.px - (nx * Math.cos(cBr) - nz * Math.sin(cBr)) * pullDist;
				ap.vB.position.z = ap.baseB.pz - (nx * Math.sin(cBr) + nz * Math.cos(cBr)) * pullDist;
				const sway = Math.sin(p * Math.PI * 6) * 0.14 * env;
				const breath = Math.sin(p * Math.PI * 4) * 0.5 + 0.5;
				ap.vA.rotation.x = ap.baseA.rx + 0.30 * env;
				ap.vB.rotation.x = ap.baseB.rx + 0.30 * env;
				ap.vA.rotation.z = ap.baseA.rz + sway;
				ap.vB.rotation.z = ap.baseB.rz - sway;
				ap.vA.scale.set(ap.baseA.sx * (1 + 0.05 * breath * env), ap.baseA.sy * (1 - 0.05 * breath * env), ap.baseA.sz * (1 + 0.05 * breath * env));
				ap.vB.scale.set(ap.baseB.sx * (1 + 0.05 * breath * env), ap.baseB.sy * (1 - 0.05 * breath * env), ap.baseB.sz * (1 + 0.05 * breath * env));
				if (!ap.burstDone && p >= 0.25 && THREE) {
					ap.burstDone = true;
					spawnBurstAt(THREE, { x: mid.x, y: mid.y + 0.35, z: mid.z }, ["💖", "💗", "💕", "✨"], 8, 1.3);
				}
				if (!ap.burst2Done && p >= 0.55 && THREE) {
					ap.burst2Done = true;
					spawnBurstAt(THREE, { x: mid.x, y: mid.y + 0.45, z: mid.z }, ["💖", "💗", "💕", "✨"], 8, 1.5);
				}
			}
		}

		// 8. Kickable beach ball
		if (toyBall) {
			toyBall.vy -= 14 * dt;
			toyBall.x += toyBall.vx * dt;
			toyBall.y += toyBall.vy * dt;
			toyBall.z += toyBall.vz * dt;
			if (toyBall.y < toyBall.groundY + 0.42) {
				toyBall.y = toyBall.groundY + 0.42;
				toyBall.vy = Math.abs(toyBall.vy) > 0.8 ? Math.abs(toyBall.vy) * 0.58 : 0;
				toyBall.vx *= Math.pow(0.28, dt);
				toyBall.vz *= Math.pow(0.28, dt);
			}
			toyBall.mesh.position.set(toyBall.x, toyBall.y, toyBall.z);
			toyBall.mesh.rotation.x += toyBall.vz * dt * 1.4;
			toyBall.mesh.rotation.z -= toyBall.vx * dt * 1.4;
			if (myPos && now - toyBall.lastKickAt > 300) {
				const dx = toyBall.x - myPos.x, dz = toyBall.z - myPos.z;
				const d = Math.hypot(dx, dz);
				if (d < 0.98 && d > 0.01) {
					const nx = dx / d, nz = dz / d;
					toyBall.vx = nx * 7.2;
					toyBall.vz = nz * 7.2;
					toyBall.vy = 4.6;
					toyBall.lastKickAt = now;
					broadcastSocial("toyBall", "kick", { x: toyBall.x, y: toyBall.y - 0.42, z: toyBall.z, vx: toyBall.vx, vy: toyBall.vy, vz: toyBall.vz });
				}
			}
		}

		// 9. Projectiles (bubbles / snowballs)
		for (let i = activeProjectiles.length - 1; i >= 0; i--) {
			const pr = activeProjectiles[i];
			if (now < pr.born) continue;
			const p = (now - pr.born) / pr.dur;
			if (p >= 1) {
				if (THREE) spawnBurstAt(THREE, pr.to, pr.kind === "bubble" ? ["💧", "✨"] : ["❄️", "✨"], pr.kind === "bubble" ? 3 : 6, 1.9);
				disposeObj3D(pr.mesh);
				activeProjectiles.splice(i, 1);
				continue;
			}
			const x = pr.from.x + (pr.to.x - pr.from.x) * p;
			const z = pr.from.z + (pr.to.z - pr.from.z) * p;
			const arc = Math.sin(p * Math.PI) * (pr.kind === "bubble" ? 0.9 : 2.1);
			const y = pr.from.y + (pr.to.y - pr.from.y) * p + arc;
			pr.mesh.position.set(x, y, z);
		}

		// 10. Group Photo Countdown
		if (activeGroupPhoto) {
			const rem = activeGroupPhoto.endAt - now;
			const joinedLocal = activeGroupPhoto.joined.has("local");
			if (rem > 0) {
				if (activeGroupPhoto.ring) {
					const pulse = 0.985 + Math.sin(t * 5) * 0.015;
					activeGroupPhoto.ring.scale.set(pulse, 1, pulse);
					activeGroupPhoto.ring.rotation.y = t * 0.4;
				}
				const dist = myPos ? Math.hypot(myPos.x - activeGroupPhoto.x, myPos.z - activeGroupPhoto.z) : Infinity;
				const inRange = activeGroupPhoto.isLocalOwner || joinedLocal || dist <= GROUP_PHOTO_WARN_RADIUS;
				if (inRange) {
					const sec = Math.ceil(rem / 1000);
					photoBanner.style.display = "block";
					photoBanner.textContent = sec > 0
						? `📸 ${tFx("fxGroupPhotoIn")} ${sec}...${joinedLocal && !activeGroupPhoto.isLocalOwner ? " ✓ " + tFx("fxGroupPhotoJoined") : ""}`
						: "📸 SAY SPEAKI!";
					if (!activeGroupPhoto.isLocalOwner && !joinedLocal) {
						photoJoinBtn.textContent = "📸 " + tFx("fxJoinGroupPhoto");
						photoJoinBtn.style.display = "block";
					} else {
						photoJoinBtn.style.display = "none";
					}
				} else {
					photoBanner.style.display = "none";
					photoJoinBtn.style.display = "none";
				}
			} else {
				if (activeGroupPhoto.ring) disposeObj3D(activeGroupPhoto.ring);
				photoJoinBtn.style.display = "none";
				if (joinedLocal) {
					photoBanner.style.display = "block";
					photoBanner.textContent = "📸 " + tFx("fxGroupPhotoSaved");
					photoFlash.style.display = "block";
					photoFlash.style.opacity = "0.85";
					setTimeout(() => { photoFlash.style.opacity = "0"; setTimeout(() => { photoFlash.style.display = "none"; }, 380); }, 90);
					setTimeout(() => { photoBanner.style.display = "none"; }, 1600);
					playLocalEmote("cheer");
					setTimeout(() => {
						if (typeof window.spkmodPhotoWeather?.capturePng === "function") {
							window.spkmodPhotoWeather.capturePng({ fromTimer: true, filenamePrefix: "speakimod-group-photo" });
						}
					}, 180);
				} else {
					photoBanner.style.display = "none";
				}
				activeGroupPhoto = null;
			}
		}

		// 11. Stage Spotlights
		for (const [k, sl] of [...activeSpotlights.entries()]) {
			if (now >= sl.expiresAt) {
				disposeObj3D(sl.cone);
				activeSpotlights.delete(k);
				continue;
			}
			sl.cone.rotation.y += dt * 0.6;
			sl.cone.material.opacity = 0.13 + Math.sin(t * 4) * 0.04;
			if (THREE && now - sl.noteAt > 650) {
				sl.noteAt = now;
				spawnBurstAt(THREE, { x: sl.pos.x, y: sl.pos.y + 0.6, z: sl.pos.z }, ["♪", "♫"], 1, 0.8);
			}
		}

		// 12. 3D Jam Instruments
		const jammingContainers = new Map();
		const jammingHostContainers = new Set();
		for (const [k, ji] of [...activeJamInstruments.entries()]) {
			if (now >= ji.expiresAt || !ji.group.parent) {
				if (ji.jamAura) disposeObj3D(ji.jamAura);
				disposeObj3D(ji.group);
				activeJamInstruments.delete(k);
				continue;
			}
			jammingContainers.set(ji.group.parent, ji.inst || "piano");
			if (!ji.isJoined) jammingHostContainers.add(ji.group.parent);
			const jiStageLift = ji.group.parent.position ? getStageLiftForPos(ji.group.parent.position, k === "local") : 0;
			const jiPh = ji.phase || 0;
			ji.group.position.y = ji.baseY + jiStageLift + Math.sin(t * 7.5 + jiPh) * 0.035;
			if (ji.crank) ji.crank.rotation.x += dt * 6;
			if (ji.bellPivot) ji.bellPivot.rotation.z = Math.sin(t * 14 + jiPh) * 0.45;
			if (ji.bowPivot) ji.bowPivot.position.y = Math.sin(t * 9 + jiPh) * 0.14;
			if (ji.swayPivot) ji.swayPivot.rotation.z = Math.sin(t * 7 + jiPh) * 0.10;
			if (ji.bellows) ji.bellows.scale.x = 1 + Math.sin(t * 7 + jiPh) * 0.22;
			if (ji.malletL) ji.malletL.rotation.x = -0.35 + Math.max(0, Math.sin(t * 10 + jiPh)) * 0.75;
			if (ji.malletR) ji.malletR.rotation.x = -0.35 + Math.max(0, Math.sin(t * 10 + jiPh + Math.PI)) * 0.75;
			if (ji.jamAura) {
				const p = ji.group.parent.position;
				if (ji.auraOrigin && p && Math.hypot(p.x - ji.auraOrigin.x, p.z - ji.auraOrigin.z) > 3.0) {
					disposeObj3D(ji.jamAura);
					ji.jamAura = null;
					ji.auraOrigin = null;
				} else {
					const pulse = 1 + Math.sin(t * 3.5) * 0.04;
					ji.jamAura.scale.set(pulse, 1, pulse);
					ji.jamAura.rotation.y = t * 0.35;
				}
			}
		}

		// 13. Mini Stage Character Height Lift + Jam Body Rock (local + remote players)
		const applyVehicleLift = (container, lift) => {
			if (!container || !Array.isArray(container.children)) return;
			for (const ch of container.children) {
				if (ch && typeof ch.name === "string" && (ch.name === "spkmod_local_vehicle" || ch.name.startsWith("spkmod_remote_vehicle_") || ch.name.startsWith("spkmod_remote_car_"))) {
					ch.position.y = lift;
				}
			}
		};
		const applySpriteLift = (container, lift) => {
			if (!container || !Array.isArray(container.children)) return;
			for (const ch of container.children) {
				if (!ch || !ch.isSprite) continue;
				if (ch.userData && ch.userData.__spkmodFx && ch.userData.__spkmodTitleBaseY == null) continue;
				if (ch.userData && ch.userData.__spkmodTitleBaseY != null) {
					ch.position.y = ch.userData.__spkmodTitleBaseY + lift;
				} else {
					if (!liftedSpriteBaseY.has(ch)) liftedSpriteBaseY.set(ch, ch.position.y);
					const base = liftedSpriteBaseY.get(ch);
					if (lift === 0) {
						ch.position.y = base;
						liftedSpriteBaseY.delete(ch);
					} else {
						ch.position.y = base + lift;
					}
				}
			}
		};
		const restoreJamRock = (vis) => {
			const rSt = jamRockState.get(vis);
			if (rSt) {
				if (rSt.bodyBones) {
					const bb = rSt.bodyBones;
					if (bb.head) { try { bb.head.bone.rotation.set(bb.head.rx, bb.head.ry, bb.head.rz); } catch (_) {} }
					if (bb.spine) { try { bb.spine.bone.rotation.set(bb.spine.rx, bb.spine.ry, bb.spine.rz); } catch (_) {} }
					if (bb.pelvis) { try { bb.pelvis.bone.rotation.set(bb.pelvis.rx, bb.pelvis.ry, bb.pelvis.rz); } catch (_) {} }
					if (bb.legBases) for (const lb of bb.legBases) { try { lb.bone.rotation.set(lb.rx, lb.ry, lb.rz); } catch (_) {} }
					if (bb.armBases) for (const ab of bb.armBases) { try { ab.bone.rotation.set(ab.rx, ab.ry, ab.rz); } catch (_) {} }
				}
				if (vis.parent) {
					try {
						vis.rotation.x = rSt.baseRotX;
						vis.rotation.y = rSt.baseRotY;
						vis.rotation.z = rSt.baseRotZ;
						vis.scale.set(rSt.baseSx, rSt.baseSy, rSt.baseSz);
						if (!stageLiftState.has(vis)) vis.position.y = getTrueBaseY(vis);
					} catch (_) {}
				}
			}
			jamRockState.delete(vis);
			jamRockedVisuals.delete(vis);
			jamContainerInfo.delete(vis);
		};
		const emoteVisuals = new Set();
		for (const st of activeEmotes.values()) if (st.visual) emoteVisuals.add(st.visual);
		const concertActive = !!window.spkmodConcertStage?.isConcertActive?.();
		const seenVisuals = new Set();
		const updatePlayerLift = (container, avatar, rp = null, rpKey = "") => {
			if (!container || !container.position) return;
			const visual = getPlayerVisual(container, avatar);
			if (!visual) return;
			seenVisuals.add(visual);
			const isLocal = container === gs?.playerContainer;
			const targetLift = getStageLiftForPos(container.position, isLocal);
			if (emoteVisuals.has(visual)) {
				if (jamRockedVisuals.has(visual)) restoreJamRock(visual);
				applyVehicleLift(container, targetLift);
				applySpriteLift(container, targetLift);
				return;
			}
			const baseY = getTrueBaseY(visual);
			const onConcertStage = concertActive && !!window.spkmodConcertStage?.isOnConcertStage?.(container.position);
			const isStageSecondary = onConcertStage && !jammingHostContainers.has(container);
			const jamInst = jammingContainers.get(container) || (onConcertStage ? "guitar" : "");
			let rockBounce = 0;
			if (isStageSecondary || jamInst) {
				let rSt = jamRockState.get(visual);
				if (!rSt) {
					rSt = {
						baseRotX: visual.rotation.x,
						baseRotY: visual.rotation.y,
						baseRotZ: visual.rotation.z,
						baseSx: visual.scale.x,
						baseSy: visual.scale.y,
						baseSz: visual.scale.z,
						phase: Math.random() * Math.PI * 2,
						speed: 0.88 + Math.random() * 0.26,
						dir: Math.random() < 0.5 ? -1 : 1,
						style: Math.floor(Math.random() * 5),
						nextStyleAt: t + 3.5 + Math.random() * 3.0,
						curRx: 0,
						curRy: 0,
						curRz: 0,
						curBounce: 0,
						curSc: 1
					};
					jamRockState.set(visual, rSt);
					jamRockedVisuals.add(visual);
					ensureBoneRenderHook();
				}
				jamContainerInfo.set(visual, {
					container,
					inst: jammingContainers.get(container) || (onConcertStage ? "" : jamInst),
					isStageSecondary,
					onConcertStage,
					phase: rSt.phase
				});
				if (t >= rSt.nextStyleAt) {
					const nextStyle = (rSt.style + 1 + Math.floor(Math.random() * 4)) % 5;
					rSt.style = nextStyle;
					if (Math.random() < 0.5) rSt.dir *= -1;
					rSt.nextStyleAt = t + 3.5 + Math.random() * 3.0;
				}
				const amp = (isStageSecondary || onConcertStage) ? 1.0 : (ROCK_INSTRUMENTS.has(jamInst) ? 0.75 : 0.52);
				const beat = t * (isStageSecondary ? 6.6 : 6.2) * rSt.speed + rSt.phase;
				const dir = rSt.dir;
				let rx = 0, ry = 0, rz = 0, bounce = 0, sc = 1;
				if (rSt.style === 0) {
					rx = Math.sin(beat * 1.15) * 0.20 * amp;
					rz = Math.sin(beat * 0.5) * 0.08 * amp * dir;
					ry = Math.sin(beat * 0.5) * 0.12 * amp * dir;
					bounce = Math.abs(Math.sin(beat * 1.15)) * 0.16 * amp;
					sc = 1 + Math.sin(beat * 2.3) * 0.045 * amp;
				} else if (rSt.style === 1) {
					rz = Math.sin(beat * 0.55) * 0.24 * amp * dir;
					ry = Math.cos(beat * 0.55) * 0.26 * amp * dir;
					rx = Math.sin(beat * 1.1) * 0.08 * amp;
					bounce = Math.abs(Math.sin(beat * 0.55)) * 0.14 * amp;
					sc = 1 + Math.sin(beat * 1.1) * 0.04 * amp;
				} else if (rSt.style === 2) {
					bounce = Math.pow(Math.abs(Math.sin(beat * 0.95)), 1.3) * 0.28 * amp;
					rz = Math.sin(beat * 0.475) * 0.18 * amp * dir;
					ry = Math.sin(beat * 0.475) * 0.20 * amp * dir;
					rx = -0.05 * amp + Math.sin(beat * 0.95) * 0.10 * amp;
					sc = 1 + Math.sin(beat * 1.9) * 0.06 * amp;
				} else if (rSt.style === 3) {
					ry = Math.sin(beat * 0.7) * 0.34 * amp * dir;
					rz = -Math.sin(beat * 0.7) * 0.15 * amp * dir;
					rx = Math.sin(beat * 1.4) * 0.09 * amp;
					bounce = Math.abs(Math.sin(beat * 1.4)) * 0.12 * amp;
					sc = 1 + Math.sin(beat * 1.4) * 0.035 * amp;
				} else {
					rx = -0.07 * amp + Math.sin(beat * 1.3) * 0.14 * amp;
					rz = Math.sin(beat * 0.65) * 0.21 * amp * dir;
					ry = Math.sin(beat * 0.35) * 0.24 * amp * dir;
					bounce = Math.abs(Math.sin(beat * 1.3)) * 0.18 * amp;
					sc = 1 + Math.sin(beat * 2.6) * 0.05 * amp;
				}
				const blend = Math.min(1, dt * 7);
				rSt.curRx += (rx - rSt.curRx) * blend;
				rSt.curRy += (ry - rSt.curRy) * blend;
				rSt.curRz += (rz - rSt.curRz) * blend;
				rSt.curBounce += (bounce - rSt.curBounce) * blend;
				rSt.curSc += (sc - rSt.curSc) * blend;
				visual.rotation.x = rSt.baseRotX + rSt.curRx;
				visual.rotation.y = rSt.baseRotY + rSt.curRy;
				visual.rotation.z = rSt.baseRotZ + rSt.curRz;
				visual.scale.set(rSt.baseSx * rSt.curSc, rSt.baseSy * (2 - rSt.curSc), rSt.baseSz * rSt.curSc);
				rockBounce = rSt.curBounce;
			} else if (jamRockedVisuals.has(visual)) {
				restoreJamRock(visual);
			}
			let st = stageLiftState.get(visual);
			if (!st && targetLift === 0) {
				if (jamInst) visual.position.y = baseY + rockBounce;
				applyVehicleLift(container, 0);
				applySpriteLift(container, 0);
				return;
			}
			if (!st) {
				st = { baseY, curLift: 0 };
				stageLiftState.set(visual, st);
			}
			const alpha = Math.min(1, dt * 12);
			st.curLift += (targetLift - st.curLift) * alpha;
			if (targetLift === 0 && st.curLift < 0.002) {
				visual.position.y = baseY + rockBounce;
				applyVehicleLift(container, 0);
				applySpriteLift(container, 0);
				stageLiftState.delete(visual);
				stageLiftedVisuals.delete(visual);
				return;
			}
			visual.position.y = baseY + st.curLift + rockBounce;
			applyVehicleLift(container, st.curLift);
			applySpriteLift(container, st.curLift);
			stageLiftedVisuals.set(visual, container);
		};
		if (hasAnyStages() || stageLiftedVisuals.size > 0 || jammingContainers.size > 0 || jamRockedVisuals.size > 0) {
			if (gs?.playerContainer) updatePlayerLift(gs.playerContainer, gs.localAvatar);
			const rpMap = gs?.remotePlayers?.remotePlayers;
			if (rpMap && typeof rpMap.forEach === "function") {
				rpMap.forEach((rp, rpKey) => {
					if (rp?.container) updatePlayerLift(rp.container, rp.avatar, rp, rpKey);
				});
			}
			for (const [vis, cont] of [...stageLiftedVisuals.entries()]) {
				if (!seenVisuals.has(vis) || !vis.parent) {
					const st = stageLiftState.get(vis);
					if (st && vis.parent) {
						try { vis.position.y = getTrueBaseY(vis); } catch (_) {}
					}
					applyVehicleLift(cont, 0);
					applySpriteLift(cont, 0);
					stageLiftState.delete(vis);
					stageLiftedVisuals.delete(vis);
				}
			}
			for (const vis of [...jamRockedVisuals]) {
				if (!seenVisuals.has(vis) || !vis.parent) restoreJamRock(vis);
			}
		}

		} catch (_) {} finally {
			if (hasActiveWork() && !animRaf) animRaf = requestAnimationFrame(stepAll);
		}
	}

	// Idle watcher to wake animation loop whenever any effect or held toy needs animation
	setInterval(() => {
		if (document.hidden) return;
		if (!animRaf && hasActiveWork()) {
			ensureAnimLoop();
		}
	}, 600);

	// =========================================================================
	// SSE Event Handlers
	// =========================================================================
	window.addEventListener("spkmod-jam-hello", (e) => {
		const d = e.detail;
		// Clear remote held toys & emotes on room change
		remoteHeldToyStates.clear();
		for (const [k] of [...heldToyMeshes.entries()]) {
			if (k !== "local") { disposeObj3D(heldToyMeshes.get(k).group); heldToyMeshes.delete(k); }
		}
		for (const [k] of [...activeEmotes.entries()]) {
			if (k !== "local") stopEmoteForKey(k);
		}
		if (d && Array.isArray(d.heldToys)) {
			const ctx = getRoomCtx();
			for (const ht of d.heldToys) {
				if (!ht || !ht.toy) continue;
				if (ht.playerId && ht.playerId === ctx.playerId) continue;
				window.spkmodHandleIncomingHeldToyState(ht.playerId, ht.username, ht.toy);
			}
		}
		if (d && Array.isArray(d.emotes)) {
			const ctx = getRoomCtx();
			for (const em of d.emotes) {
				if (!em || !em.emote) continue;
				if (em.playerId && em.playerId === ctx.playerId) continue;
				const k = String(em.playerId || em.username || "").trim();
				if (k) startEmote(k, false, em.playerId, em.username, em.emote);
			}
		}
		if (heldToyId) {
			applyHeldToy("local", true, "", "", heldToyId);
			setTimeout(() => broadcastSocial("heldToy", heldToyId), 600);
			queueHeldToyChatSync("heldToy_zone", true);
		}
	});

	window.addEventListener("spkmod-social-event", (e) => {
		const d = e.detail;
		if (!d || !d.social) return;
		const ctx = getRoomCtx();
		const isMe = (d.playerId && ctx.playerId && String(d.playerId) === String(ctx.playerId))
			|| (!d.playerId && d.username && ctx.username && d.username.toLowerCase() === ctx.username.toLowerCase());
		if (isMe) return;
		const s = d.social;
		const k = String(d.playerId || d.username || "").trim();
		const THREE = getThree();
		if (s.kind === "emote") {
			startEmote(k, false, d.playerId, d.username, s.value);
		} else if (s.kind === "sticker") {
			const c = getPlayerContainer(false, d.playerId, d.username);
			if (c) spawnStickerOn(c, s.value);
		} else if (s.kind === "heldToy") {
			window.spkmodHandleIncomingHeldToyState(d.playerId, d.username, s.value);
		} else if (s.kind === "petTrick") {
			runPetTrick(false, d.playerId, d.username, s.value);
		} else if (s.kind === "paired") {
			if (s.value === "offer") {
				registerPairedOffer(s.pairId, s.emote, false, d.playerId, d.username);
			} else if (s.value === "accept") {
				const off = pairedOffers.get(s.pairId);
				const aLocal = !!(off?.isLocal);
				if (off) {
					if (off.ring) disposeObj3D(off.ring);
					if (off.label) disposeObj3D(off.label);
					pairedOffers.delete(s.pairId);
				}
				startPairedAnim(aLocal, off?.ownerId || "", s.target || "", false, d.playerId, d.username, s.emote);
			}
		} else if (s.kind === "toyBall") {
			if (s.value === "remove") {
				removeBeachBall();
			} else if (THREE) {
				if (!toyBall || s.value === "spawn") {
					const sx = Number(s.x) || 0, sy = Number(s.y) || 0, sz = Number(s.z) || 0;
					const spawnGroundY = (s.value === "spawn" && window.spkmodConcertStage?.isOnConcertStage?.({ x: sx, z: sz })) ? 0 : sy;
					createBeachBall(THREE, sx, sy, sz, Number(s.vx) || 0, Number(s.vy) || 0, Number(s.vz) || 0, spawnGroundY);
				}
				if (toyBall) {
					toyBall.x = Number(s.x) || 0;
					toyBall.y = (Number(s.y) || 0) + 0.42;
					toyBall.z = Number(s.z) || 0;
					toyBall.vx = Number(s.vx) || 0;
					toyBall.vy = Number(s.vy) || 0;
					toyBall.vz = Number(s.vz) || 0;
				}
			}
		} else if (s.kind === "throw") {
			spawnProjectile(s.value, { x: Number(s.x) || 0, y: Number(s.y) || 0, z: Number(s.z) || 0 }, { x: Number(s.tx) || 0, y: Number(s.ty) || 0, z: Number(s.tz) || 0 });
		} else if (s.kind === "groupPhoto") {
			if (s.value === "start") {
				clearGroupPhoto();
				const gx = Number(s.x) || 0, gy = Number(s.y) || 0, gz = Number(s.z) || 0;
				activeGroupPhoto = {
					photoId: s.photoId,
					x: gx, y: gy, z: gz,
					yaw: Number(s.yaw) || 0,
					endAt: performance.now() + GROUP_PHOTO_DURATION_MS,
					joined: new Set([k]),
					isLocalOwner: false,
					ring: spawnGroupPhotoRing(gx, gy, gz)
				};
				ensureAnimLoop();
			} else if (s.value === "join" && activeGroupPhoto && activeGroupPhoto.photoId === s.photoId) {
				activeGroupPhoto.joined.add(k);
			}
		}
	});

	window.addEventListener("spkmod-lightstick-wave", (e) => {
		const colorHex = e?.detail?.color || "#38bdf8";
		const triggerWota = !!e?.detail?.triggerWota;
		if (triggerWota) {
			const localSt = activeEmotes.get("local");
			if (!localSt || localSt.id !== "wota") {
				window.spkmodPlaySyncedEmote?.("wota");
			}
		}
		const THREE = getThree();
		const gs = getGS();
		if (!THREE || !gs?.scene) return;
		const palette = ["#f472b6", "#38bdf8", "#fde047", "#4ade80", "#c084fc", "#fb923c"];
		const mainCol = new THREE.Color(colorHex);
		const compCol = new THREE.Color(colorHex).offsetHSL(0.42, 0, 0);
		for (const st of activeEmotes.values()) {
			if (st?.id !== "wota" || !st.fx?.userData) continue;
			const ud = st.fx.userData;
			if (ud.leftGlow?.color) ud.leftGlow.color.copy(mainCol);
			if (ud.leftTrail?.color) ud.leftTrail.color.copy(mainCol);
			if (ud.rightGlow?.color) ud.rightGlow.color.copy(compCol);
			if (ud.rightTrail?.color) ud.rightTrail.color.copy(compCol);
		}
		const pc = gs.playerContainer?.position;
		if (!pc) return;
		if (!waveRingGeo) waveRingGeo = new THREE.RingGeometry(0.65, 1.05, 48);
		const mat = new THREE.MeshBasicMaterial({
			color: mainCol,
			side: THREE.DoubleSide,
			transparent: true,
			opacity: 0.85,
			blending: THREE.AdditiveBlending,
			depthWrite: false
		});
		const ring = new THREE.Mesh(waveRingGeo, mat);
		ring.rotation.x = -Math.PI / 2;
		ring.position.set(pc.x, pc.y + 0.08, pc.z);
		gs.scene.add(ring);
		const now = performance.now();
		activeLightstickWaves.push({ mesh: ring, mat, born: now, dur: 2200 });
		for (let i = 0; i < 18; i++) {
			const ang = (i / 18) * Math.PI * 2 + Math.random() * 0.2;
			const rad = 0.7 + Math.random() * 0.9;
			const ch = i % 2 === 0 ? "✨" : "★";
			const col = palette[i % palette.length];
			const ck = ch + "|" + col;
			let tex = waveSparkTexCache.get(ck);
			if (!tex) {
				const cv = document.createElement("canvas");
				cv.width = 64; cv.height = 64;
				const cx = cv.getContext("2d");
				cx.font = "44px sans-serif";
				cx.textAlign = "center";
				cx.textBaseline = "middle";
				cx.fillStyle = col;
				cx.fillText(ch, 32, 34);
				tex = new THREE.CanvasTexture(cv);
				waveSparkTexCache.set(ck, tex);
			}
			const spMat = new THREE.SpriteMaterial({ map: tex, transparent: true, opacity: 1, depthWrite: false });
			const sp = new THREE.Sprite(spMat);
			const sc = 0.34 + Math.random() * 0.16;
			sp.scale.set(sc, sc, 1);
			sp.position.set(pc.x + Math.cos(ang) * rad, pc.y + 0.35 + Math.random() * 0.5, pc.z + Math.sin(ang) * rad);
			gs.scene.add(sp);
			activeBursts.push({
				obj: sp,
				sharedMap: true,
				vel: { x: Math.cos(ang) * (1.2 + Math.random() * 1.4), y: 2.2 + Math.random() * 1.8, z: Math.sin(ang) * (1.2 + Math.random() * 1.4) },
				born: now,
				dur: 1500 + Math.random() * 700,
				gravity: 1.6
			});
		}
		ensureAnimLoop();
	});

	// Periodically re-attach saved local & remote held toys after load / skin rebuild / bone readiness
	setInterval(() => {
		if (document.hidden || window.spkmodSocialFxEnabled === false) return;
		const gs = getGS();
		if (!gs) return;

		// Track zone changes to clear stale remote held-toy states & announce ours
		const curZone = gs.zoneId ?? null;
		if (heldToyLastZoneId !== curZone) {
			heldToyLastZoneId = curZone;
			remoteHeldToyStates.clear();
			heldToySeenRemoteIds.clear();
			for (const [k] of [...heldToyMeshes.entries()]) {
				if (k !== "local") {
					disposeObj3D(heldToyMeshes.get(k).group);
					heldToyMeshes.delete(k);
				}
			}
			if (heldToyId) queueHeldToyChatSync("heldToy_zone", true);
		}

		// Local player re-attach check
		if (heldToyId && gs.playerContainer) {
			const cur = heldToyMeshes.get("local");
			const hasHand = typeof spkmodSkinFindSkeletonBones === "function" && (() => {
				const b = spkmodSkinFindSkeletonBones(gs.playerContainer);
				return !!(b && (b.leftHand || b.rightHand));
			})();
			if (!cur || !cur.group?.parent || (!cur.attachedToBone && hasHand)) {
				applyHeldToy("local", true, "", "", heldToyId);
			}
		}

		// Remote players: detect joins for passive resync + retry attaching remote held toys once skeleton is ready
		const rpMap = gs.remotePlayers?.remotePlayers;
		if (rpMap) {
			const curIds = new Set();
			let sawNewRemote = false;
			for (const [rKey, rp] of rpMap) {
				const rid = String(rp?.info?.id ?? rp?.info?.playerId ?? rKey);
				curIds.add(rid);
				if (!heldToySeenRemoteIds.has(rid)) sawNewRemote = true;
			}
			if (sawNewRemote && heldToyId) {
				queueHeldToyChatSync("remote_join", true);
			}
			heldToySeenRemoteIds.clear();
			for (const rid of curIds) heldToySeenRemoteIds.add(rid);

			for (const [rk, st] of remoteHeldToyStates.entries()) {
				const rc = getPlayerContainer(false, st.playerId, st.username);
				if (!rc) continue;
				const cur = heldToyMeshes.get(rk);
				const hasRemoteHand = typeof spkmodSkinFindSkeletonBones === "function" && (() => {
					const b = spkmodSkinFindSkeletonBones(rc);
					return !!(b && (b.leftHand || b.rightHand));
				})();
				if (!cur || !cur.group?.parent || cur.toyId !== st.toyId || (!cur.attachedToBone && hasRemoteHand)) {
					applyHeldToy(rk, false, st.playerId, st.username, st.toyId);
				}
			}
		}
	}, 2500);

	window.spkmodSetSocialFxEnabled = (enabled) => {
		const on = !!enabled;
		window.spkmodSocialFxEnabled = on;
		try { localStorage.setItem("spkmod-social-fx-enabled", on ? "true" : "false"); } catch (_) {}
		if (typeof lunPanelElements !== "undefined" && lunPanelElements.socialFxToggleInput) {
			lunPanelElements.socialFxToggleInput.checked = on;
		}
		if (!on) {
			for (const [, ht] of heldToyMeshes.entries()) disposeObj3D(ht.group);
			heldToyMeshes.clear();
			while (activeStickers.length > 0) disposeObj3D(activeStickers.pop().sprite);
			while (activeProjectiles.length > 0) disposeObj3D(activeProjectiles.pop().mesh);
			for (const [, off] of pairedOffers.entries()) {
				if (off.ring) disposeObj3D(off.ring);
				if (off.label) disposeObj3D(off.label);
			}
			pairedOffers.clear();
			if (pairAcceptBtn) pairAcceptBtn.style.display = "none";
			clearGroupPhoto();
			removeBeachBall();
		} else if (heldToyId) {
			applyHeldToy("local", true, "", "", heldToyId);
		}
		window.spkmodRefreshOverheadTitles?.();
	};

	return {
		EMOTES,
		STICKER_PRESETS,
		HELD_TOYS,
		PAIRED_LABELS,
		playLocalEmote,
		stopLocalEmote
	};
})();
window.spkmodSyncedSocialFx = spkmodSyncedSocialFx;
