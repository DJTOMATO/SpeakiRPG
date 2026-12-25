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

	const EMOTES = [
		{ id: "sleep", icon: "💤", label: "Sleep", loop: true },
		{ id: "spin", icon: "🌀", label: "Spin", loop: true },
		{ id: "cheer", icon: "🎉", label: "Cheer", loop: true },
		{ id: "panic", icon: "😱", label: "Panic", loop: true },
		{ id: "levitate", icon: "🧘", label: "Levitate", loop: true },
		{ id: "faint", icon: "💀", label: "Faint", loop: true },
		{ id: "bow", icon: "🙇", label: "Bow", loop: false },
		{ id: "vibe", icon: "🎸", label: "Vibe", loop: true },
		{ id: "sit", icon: "🪑", label: "Sit", loop: true }
	];
	const EMOTE_SET = new Set(EMOTES.map(e => e.id));
	window.spkmodSyncedEmotesList = EMOTES;

	const STICKER_PRESETS = ["❤️", "😂", "👏", "🔥", "❓", "⭐", "🎵", "✨", "😭", "💢"];
	const HELD_TOYS = [
		{ id: "", icon: "✖", label: "None" },
		{ id: "glowstick", icon: "🔦", label: "Glowstick" },
		{ id: "lollipop", icon: "🍭", label: "Lollipop" },
		{ id: "wand", icon: "🪄", label: "Magic Wand" },
		{ id: "umbrella", icon: "☂️", label: "Umbrella" },
		{ id: "mic", icon: "🎤", label: "Microphone" },
		{ id: "signboard", icon: "🪧", label: "Signboard" }
	];
	const HELD_TOY_SET = new Set(HELD_TOYS.map(t => t.id));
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
		const channel = Math.max(1, parseInt(gs?.currentChannel ?? gs?.channel ?? 1, 10) || 1);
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
		sp.userData = { __spkmodFx: true };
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
	const activePetTricks = []; // { inst, root, trick, born, dur, basePos, baseRot, fxSprites }
	const pairedOffers = new Map(); // pairId -> { pairId, emote, ownerKey, ownerId, ownerName, isLocal, ring, born }
	const activePairs = []; // { born, dur, cA, cB, vA, vB, baseA, baseB, emote, burstDone }
	const activeProjectiles = []; // { mesh, kind, from, to, born, dur, extra }
	const activeSpotlights = new Map(); // key -> { cone, pos, expiresAt, noteAt }
	let toyBall = null; // { mesh, x, y, z, vx, vy, vz, lastKickBroadcast }
	let heldToyId = lsGet("spkmod-held-toy", "");
	const heldToyMeshes = new Map(); // ownerKey -> { group, toyId }
	let activeGroupPhoto = null; // { photoId, x, y, z, yaw, endAt, joined: Set<string>, isLocalOwner }

	function hasActiveWork() {
		return activeEmotes.size > 0
			|| activeStickers.length > 0
			|| activeBursts.length > 0
			|| activePetTricks.length > 0
			|| pairedOffers.size > 0
			|| activePairs.length > 0
			|| activeProjectiles.length > 0
			|| activeSpotlights.size > 0
			|| !!toyBall
			|| heldToyMeshes.size > 0
			|| !!activeGroupPhoto;
	}

	function ensureAnimLoop() {
		if (!animRaf && hasActiveWork()) {
			lastFrameAt = performance.now();
			animRaf = requestAnimationFrame(stepAll);
		}
	}

	let lastFrameAt = performance.now();

	// =========================================================================
	// 1. Synced Procedural Emotes (9)
	// =========================================================================
	function buildEmoteFx(THREE, id, container) {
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
		} else if (id === "panic") {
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
		} else {
			return null;
		}
		container.add(fx);
		return fx;
	}

	function stopEmoteForKey(ownerKey) {
		const st = activeEmotes.get(ownerKey);
		if (!st) return;
		activeEmotes.delete(ownerKey);
		if (st.visual && st.base) {
			try {
				st.visual.position.y = st.base.py;
				st.visual.rotation.set(st.base.rx, st.base.ry, st.base.rz);
				st.visual.scale.set(st.base.sx, st.base.sy, st.base.sz);
			} catch (_) {}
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
		const base = {
			py: visual.position.y,
			rx: visual.rotation.x,
			ry: visual.rotation.y,
			rz: visual.rotation.z,
			sx: visual.scale.x,
			sy: visual.scale.y,
			sz: visual.scale.z
		};
		const fx = buildEmoteFx(THREE, id, container);
		activeEmotes.set(ownerKey, {
			ownerKey, isLocal, playerId, username, id, container, visual, base, fx,
			t0: performance.now(),
			x0: container.position.x,
			z0: container.position.z,
			dur: id === "bow" ? 1600 : 0
		});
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
	function spawnStickerOn(container, val) {
		const THREE = getThree();
		if (!container || !THREE) return;
		const makeFallback = () => makeTextSprite(THREE, String(val).slice(0, 4), {
			size: 128,
			bg: "rgba(24,16,32,0.82)",
			border: "#f494d4",
			font: "bold 74px sans-serif",
			scale: 0.9
		});
		let sp = null;
		if (typeof val === "string" && /^:[a-zA-Z0-9_]{1,14}:$/.test(val) && typeof spkmodEmojiMap !== "undefined" && spkmodEmojiMap && spkmodEmojiMap[val]) {
			const url = spkmodEmojiMap[val];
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
		sp.position.set(0, 1.95, 0);
		container.add(sp);
		activeStickers.push({ sprite: sp, anchor: container, born: performance.now(), dur: 3200, baseY: 1.95 });
		ensureAnimLoop();
	}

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
	function buildHeldToyMesh(THREE, toyId) {
		const g = new THREE.Group();
		g.userData = { __spkmodFx: true };
		if (toyId === "glowstick") {
			const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.16, 8), new THREE.MeshBasicMaterial({ color: 0x1e293b }));
			const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 0.42, 10), new THREE.MeshBasicMaterial({ color: 0xf472b6 }));
			rod.position.y = 0.28;
			const glow = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.44, 10), new THREE.MeshBasicMaterial({ color: 0xf472b6, transparent: true, opacity: 0.35, depthWrite: false }));
			glow.position.y = 0.28;
			g.add(handle, rod, glow);
			g.rotation.z = -0.35;
		} else if (toyId === "lollipop") {
			const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.48, 8), new THREE.MeshBasicMaterial({ color: 0xf8fafc }));
			stick.position.y = 0.18;
			const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.055, 16), new THREE.MeshBasicMaterial({ color: 0xfb7185 }));
			disc.rotation.x = Math.PI / 2;
			disc.position.y = 0.46;
			const swirl = new THREE.Mesh(new THREE.TorusGeometry(0.095, 0.02, 6, 16), new THREE.MeshBasicMaterial({ color: 0xfef08a }));
			swirl.position.set(0, 0.46, 0.03);
			g.add(stick, disc, swirl);
			g.rotation.z = -0.25;
		} else if (toyId === "wand") {
			const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.025, 0.56, 8), new THREE.MeshBasicMaterial({ color: 0xc084fc }));
			shaft.position.y = 0.22;
			const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), new THREE.MeshBasicMaterial({ color: 0xfde047 }));
			star.position.y = 0.54;
			const halo = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.015, 6, 16), new THREE.MeshBasicMaterial({ color: 0xf9a8d4, transparent: true, opacity: 0.75 }));
			halo.position.y = 0.54;
			g.add(shaft, star, halo);
			g.rotation.z = -0.35;
		} else if (toyId === "umbrella") {
			const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.98, 8), new THREE.MeshBasicMaterial({ color: 0x475569 }));
			pole.position.y = 0.45;
			const canopy = new THREE.Mesh(new THREE.ConeGeometry(0.62, 0.3, 12), new THREE.MeshBasicMaterial({ color: 0xf9a8d4, side: THREE.DoubleSide }));
			canopy.position.y = 0.94;
			const tip = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), new THREE.MeshBasicMaterial({ color: 0xfde68a }));
			tip.position.y = 1.1;
			g.add(pole, canopy, tip);
			g.rotation.z = -0.1;
		} else if (toyId === "mic") {
			const body = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.024, 0.34, 8), new THREE.MeshBasicMaterial({ color: 0x1e293b }));
			body.position.y = 0.14;
			const head = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 10), new THREE.MeshBasicMaterial({ color: 0x94a3b8 }));
			head.position.y = 0.34;
			const ring = new THREE.Mesh(new THREE.TorusGeometry(0.082, 0.014, 6, 14), new THREE.MeshBasicMaterial({ color: 0xf472b6 }));
			ring.rotation.x = Math.PI / 2;
			ring.position.y = 0.34;
			g.add(body, head, ring);
			g.rotation.z = -0.45;
		} else if (toyId === "signboard") {
			const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.56, 8), new THREE.MeshBasicMaterial({ color: 0x78350f }));
			pole.position.y = 0.24;
			const board = makeTextSprite(THREE, "SPEAKI!", {
				width: 192, height: 80, bg: "#fef9c3", border: "#92400e",
				color: "#7c2d12", font: "bold 36px sans-serif", scaleX: 0.68, scaleY: 0.3
			});
			board.position.y = 0.6;
			g.add(pole, board);
		} else {
			return null;
		}
		g.position.set(0.42, 0.52, 0.12);
		return g;
	}

	function applyHeldToy(ownerKey, isLocal, playerId, username, toyId) {
		const prev = heldToyMeshes.get(ownerKey);
		if (prev) {
			disposeObj3D(prev.group);
			heldToyMeshes.delete(ownerKey);
		}
		if (!toyId || !HELD_TOY_SET.has(toyId)) return;
		const THREE = getThree();
		const container = getPlayerContainer(isLocal, playerId, username);
		if (!container || !THREE) return;
		const g = buildHeldToyMesh(THREE, toyId);
		if (!g) return;
		container.add(g);
		heldToyMeshes.set(ownerKey, { group: g, toyId, isLocal, playerId, username, baseZ: g.rotation.z });
		ensureAnimLoop();
	}

	window.spkmodSetHeldToy = function (toyId) {
		const id = HELD_TOY_SET.has(toyId) ? toyId : "";
		heldToyId = id;
		lsSet("spkmod-held-toy", id);
		applyHeldToy("local", true, "", "", id);
		broadcastSocial("heldToy", id);
	};
	window.spkmodGetHeldToy = () => heldToyId;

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

	function runPetTrick(isLocal, playerId, username, trick) {
		const inst = findPetInstance(isLocal, playerId, username);
		const root = inst && (inst.root || inst.group || inst.mesh);
		const THREE = getThree();
		if (!inst || inst.disposed || !root || !THREE) return;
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
		}
		activePetTricks.push({
			inst, root, trick, born: performance.now(), dur: 1400,
			basePy: root.position.y, baseRx: root.rotation.x, baseRy: root.rotation.y,
			fxSprites
		});
		ensureAnimLoop();
	}

	window.spkmodTriggerPetTrick = function (trick) {
		const t = ["backflip", "spin", "hearts", "bark"].includes(trick) ? trick : "backflip";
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
		broadcastSocial("paired", "accept", { pairId: offer.pairId, emote: offer.emote, target: offer.ownerName });
		startPairedAnim(true, "", "", false, offer.ownerId, offer.ownerName, offer.emote);
	};

	function registerPairedOffer(pairId, emote, isLocal, ownerId, ownerName) {
		const THREE = getThree();
		const container = getPlayerContainer(isLocal, ownerId, ownerName);
		if (!container || !THREE) return;
		const prev = pairedOffers.get(pairId);
		if (prev?.ring) disposeObj3D(prev.ring);
		const ring = new THREE.Mesh(
			new THREE.RingGeometry(0.65, 0.85, 32),
			new THREE.MeshBasicMaterial({ color: 0xf472b6, side: THREE.DoubleSide, transparent: true, opacity: 0.78, depthWrite: false })
		);
		ring.rotation.x = -Math.PI / 2;
		ring.position.y = 0.08;
		ring.userData = { __spkmodFx: true };
		container.add(ring);
		pairedOffers.set(pairId, { pairId, emote, isLocal, ownerId, ownerName, container, ring, born: performance.now() });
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
		const cA = getPlayerContainer(aIsLocal, aId, aName);
		const cB = getPlayerContainer(bIsLocal, bId, bName);
		if (!cA || !cB) return;
		const vA = getPlayerVisual(cA, aIsLocal ? gs?.localAvatar : findRemotePlayer(aId, aName)?.rp?.avatar);
		const vB = getPlayerVisual(cB, bIsLocal ? gs?.localAvatar : findRemotePlayer(bId, bName)?.rp?.avatar);
		if (!vA || !vB) return;
		activePairs.push({
			born: performance.now(), dur: 1800, emote, cA, cB, vA, vB,
			baseA: { py: vA.position.y, rx: vA.rotation.x, ry: vA.rotation.y },
			baseB: { py: vB.position.y, rx: vB.rotation.x, ry: vB.rotation.y },
			burstDone: false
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
	function createBeachBall(THREE, x, y, z) {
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
		toyBall = { mesh, x, y: y + 0.42, z, groundY: y, vx: 0, vy: 2.8, vz: 0, lastKickAt: 0 };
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
		const x = p.x + 1.4, y = p.y, z = p.z;
		createBeachBall(THREE, x, y, z);
		broadcastSocial("toyBall", "spawn", { x, y, z, vx: 0, vy: 2.8, vz: 0 });
	};
	window.spkmodRemoveToyBall = function () {
		removeBeachBall();
		broadcastSocial("toyBall", "remove", { x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0 });
	};

	function spawnProjectile(kind, from, to) {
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
		let tx = p.x + Math.sin(gs.playerContainer.rotation?.y || 0) * 6;
		let ty = p.y;
		let tz = p.z + Math.cos(gs.playerContainer.rotation?.y || 0) * 6;
		let bestD = 14;
		const rpMap = gs?.remotePlayers?.remotePlayers;
		if (rpMap) {
			rpMap.forEach(rp => {
				const rpPos = rp?.container?.position;
				if (!rpPos) return;
				const d = Math.hypot(rpPos.x - p.x, rpPos.z - p.z);
				if (d > 0.3 && d < bestD) { bestD = d; tx = rpPos.x; ty = rpPos.y; tz = rpPos.z; }
			});
		}
		const k = kind === "bubble" ? "bubble" : "snowball";
		spawnProjectile(k, { x: p.x, y: p.y, z: p.z }, { x: tx, y: ty, z: tz });
		broadcastSocial("throw", k, { x: p.x, y: p.y, z: p.z, tx, ty, tz });
	};

	const photoBanner = document.createElement("div");
	photoBanner.style.cssText = "display:none;position:fixed;top:16%;left:50%;transform:translateX(-50%);z-index:2147483644;padding:8px 18px;border-radius:999px;background:rgba(15,23,42,0.9);border:2px solid #fde047;color:#fef08a;font-size:15px;font-weight:900;box-shadow:0 8px 24px rgba(0,0,0,0.65);";
	document.body.appendChild(photoBanner);
	const photoFlash = document.createElement("div");
	photoFlash.style.cssText = "display:none;position:fixed;inset:0;background:#fff;z-index:2147483646;pointer-events:none;opacity:0;transition:opacity 0.35s ease;";
	document.body.appendChild(photoFlash);
	const photoJoinBtn = document.createElement("button");
	photoJoinBtn.type = "button";
	photoJoinBtn.textContent = "📸 Join Group Photo";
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

	window.spkmodStartGroupPhoto = function () {
		const gs = getGS();
		const p = gs?.playerContainer?.position;
		if (!p) return;
		const yaw = gs?.camera?.rotation?.y || 0;
		const photoId = Math.random().toString(36).slice(2, 10);
		activeGroupPhoto = { photoId, x: p.x, y: p.y, z: p.z, yaw, endAt: performance.now() + 3400, joined: new Set(["local"]), isLocalOwner: true };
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
		let onStage = false;
		for (const s of stages) {
			if (Math.hypot(pos.x - s.x, pos.z - s.z) <= 2.4) { onStage = true; break; }
		}
		if (!onStage) return;
		const existing = activeSpotlights.get(key);
		if (existing) {
			existing.expiresAt = performance.now() + 5000;
			existing.pos = { x: pos.x, y: pos.y, z: pos.z };
			return;
		}
		const cone = new THREE.Mesh(
			new THREE.ConeGeometry(1.55, 5.2, 24, 1, true),
			new THREE.MeshBasicMaterial({
				color: 0xfde047, transparent: true, opacity: 0.16,
				side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending
			})
		);
		cone.position.set(pos.x, pos.y + 2.6, pos.z);
		gs.scene.add(cone);
		activeSpotlights.set(key, { cone, pos: { x: pos.x, y: pos.y, z: pos.z }, expiresAt: performance.now() + 5000, noteAt: 0 });
		ensureAnimLoop();
	}

	window.addEventListener("spkmod-jam-activity", (e) => {
		const d = e.detail;
		if (!d || !d.worldPos) return;
		const key = d.isLocal ? "local" : String(d.playerId || d.username || "remote");
		activateSpotlight(key, d.worldPos);
	});

	// =========================================================================
	// Main Animation Tick
	// =========================================================================
	function stepAll(now) {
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
			const v = st.visual, b = st.base;
			if (st.id === "sleep") {
				v.rotation.z = b.rz + Math.PI / 2 * 0.88;
				v.position.y = b.py - 0.18;
				const s = 1 + Math.sin(t * 1.8) * 0.04;
				v.scale.set(b.sx * s, b.sy * (1 - Math.sin(t * 1.8) * 0.03), b.sz * s);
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
			} else if (st.id === "levitate") {
				v.position.y = b.py + 0.46 + Math.sin(t * 2.6) * 0.12;
				v.rotation.y = b.ry + Math.sin(t * 0.9) * 0.12;
				if (st.fx) st.fx.rotation.y = t * 1.4;
			} else if (st.id === "faint") {
				v.rotation.x = b.rx - Math.PI / 2 * 0.92;
				v.position.y = b.py - 0.15;
				if (st.fx) st.fx.children.forEach(sp => {
					const a = t * 4.2 + (sp.userData.phase || 0);
					sp.position.set(Math.cos(a) * 0.42, 0.95, Math.sin(a) * 0.42);
				});
			} else if (st.id === "bow") {
				const p = elapsed / st.dur;
				const env = p < 0.3 ? p / 0.3 : (p > 0.7 ? (1 - p) / 0.3 : 1);
				v.rotation.x = b.rx + env * 0.68;
			} else if (st.id === "vibe") {
				v.rotation.x = b.rx + Math.sin(t * 9.5) * 0.22;
				v.position.y = b.py + Math.abs(Math.sin(t * 4.75)) * 0.1;
				if (st.fx) st.fx.children.forEach(sp => {
					const ph = (t * 0.9 + (sp.userData.phase || 0) / (Math.PI * 2)) % 1;
					sp.position.set(Math.sin(ph * 6) * 0.42, 1.0 + ph * 0.85, 0);
					sp.material.opacity = 1 - ph;
				});
			} else if (st.id === "sit") {
				v.position.y = b.py - 0.24;
				v.scale.set(b.sx * 1.04, b.sy * 0.86, b.sz * 1.04);
			}
		}

		// 2. Stickers
		for (let i = activeStickers.length - 1; i >= 0; i--) {
			const s = activeStickers[i];
			const p = (now - s.born) / s.dur;
			if (p >= 1) { disposeObj3D(s.sprite); activeStickers.splice(i, 1); continue; }
			const bounce = p < 0.12 ? Math.sin((p / 0.12) * Math.PI * 0.65) * 1.15 : 1 + Math.sin(t * 5) * 0.05;
			s.sprite.position.y = s.baseY + Math.sin(p * Math.PI) * 0.28;
			s.sprite.scale.set(0.9 * bounce, 0.9 * bounce, 1);
			s.sprite.material.opacity = p > 0.72 ? 1 - (p - 0.72) / 0.28 : 1;
		}

		// 3. Held toy idle sway
		for (const [k, ht] of [...heldToyMeshes.entries()]) {
			if (!ht.group.parent) { heldToyMeshes.delete(k); continue; }
			ht.group.rotation.z = ht.baseZ + Math.sin(t * 2.8) * 0.08;
		}

		// 4. Pet tricks
		for (let i = activePetTricks.length - 1; i >= 0; i--) {
			const pt = activePetTricks[i];
			const p = (now - pt.born) / pt.dur;
			if (p >= 1 || pt.inst.disposed || !pt.root.parent) {
				try {
					pt.root.position.y = pt.basePy;
					pt.root.rotation.x = pt.baseRx;
					pt.root.rotation.y = pt.baseRy;
				} catch (_) {}
				for (const sp of pt.fxSprites) disposeObj3D(sp);
				activePetTricks.splice(i, 1);
				continue;
			}
			if (pt.trick === "backflip") {
				pt.root.position.y = pt.basePy + Math.sin(p * Math.PI) * 1.15;
				pt.root.rotation.x = pt.baseRx - p * Math.PI * 2;
			} else if (pt.trick === "spin") {
				pt.root.rotation.y = pt.baseRy + p * Math.PI * 4;
				pt.root.position.y = pt.basePy + Math.sin(p * Math.PI) * 0.3;
			} else if (pt.trick === "hearts") {
				pt.fxSprites.forEach(sp => { sp.position.y += dt * 0.9; sp.material.opacity = 1 - p; });
			} else if (pt.trick === "bark") {
				pt.root.position.y = pt.basePy + Math.abs(Math.sin(p * Math.PI * 3)) * 0.18;
				pt.fxSprites.forEach(sp => { sp.material.opacity = p > 0.7 ? (1 - p) / 0.3 : 1; });
			}
		}

		// 5. Bursts
		for (let i = activeBursts.length - 1; i >= 0; i--) {
			const b = activeBursts[i];
			const p = (now - b.born) / b.dur;
			if (p >= 1) { disposeObj3D(b.obj); activeBursts.splice(i, 1); continue; }
			b.vel.y -= b.gravity * dt;
			b.obj.position.x += b.vel.x * dt;
			b.obj.position.y += b.vel.y * dt;
			b.obj.position.z += b.vel.z * dt;
			b.obj.material.opacity = 1 - p;
		}

		// 6. Paired offers & walk-up button
		let bestOffer = null;
		let bestDist = 2.8;
		const myPos = gs?.playerContainer?.position;
		for (const [id, off] of [...pairedOffers.entries()]) {
			if (now - off.born > 25000 || !off.container?.parent) {
				if (off.ring) disposeObj3D(off.ring);
				pairedOffers.delete(id);
				continue;
			}
			const sc = 0.92 + Math.sin(t * 5) * 0.14;
			off.ring.scale.set(sc, sc, 1);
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

		// 7. Active paired animations
		for (let i = activePairs.length - 1; i >= 0; i--) {
			const ap = activePairs[i];
			const p = (now - ap.born) / ap.dur;
			if (p >= 1 || !ap.vA || !ap.vB) {
				try {
					ap.vA.position.y = ap.baseA.py; ap.vA.rotation.x = ap.baseA.rx;
					ap.vB.position.y = ap.baseB.py; ap.vB.rotation.x = ap.baseB.rx;
				} catch (_) {}
				activePairs.splice(i, 1);
				continue;
			}
			const pulse = Math.sin(p * Math.PI);
			ap.vA.position.y = ap.baseA.py + Math.abs(Math.sin(p * Math.PI * 3)) * 0.18;
			ap.vB.position.y = ap.baseB.py + Math.abs(Math.sin(p * Math.PI * 3)) * 0.18;
			ap.vA.rotation.x = ap.baseA.rx + pulse * (ap.emote === "headpat" ? 0.25 : 0.16);
			ap.vB.rotation.x = ap.baseB.rx + pulse * 0.16;
			if (!ap.burstDone && p >= 0.35 && THREE) {
				ap.burstDone = true;
				const mid = {
					x: (ap.cA.position.x + ap.cB.position.x) / 2,
					y: Math.max(ap.cA.position.y, ap.cB.position.y),
					z: (ap.cA.position.z + ap.cB.position.z) / 2
				};
				spawnBurstAt(THREE, mid, ap.emote === "highfive" ? ["✨", "⭐"] : ["💗", "✨"], 8, 1.8);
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
				if (THREE) spawnBurstAt(THREE, pr.to, pr.kind === "bubble" ? ["🫧", "✨"] : ["❄️", "✨"], pr.kind === "bubble" ? 3 : 6, 1.9);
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
			if (rem > 0) {
				const sec = Math.ceil(rem / 1000);
				photoBanner.style.display = "block";
				photoBanner.textContent = sec > 0 ? `📸 Group Photo in ${sec}...` : "📸 SAY SPEAKI!";
				if (!activeGroupPhoto.isLocalOwner && !activeGroupPhoto.joined.has("local") && myPos) {
					const d = Math.hypot(myPos.x - activeGroupPhoto.x, myPos.z - activeGroupPhoto.z);
					photoJoinBtn.style.display = d <= 10 ? "block" : "none";
				} else {
					photoJoinBtn.style.display = "none";
				}
			} else {
				photoBanner.textContent = "📸 CHEEESE!";
				photoJoinBtn.style.display = "none";
				photoFlash.style.display = "block";
				photoFlash.style.opacity = "0.85";
				setTimeout(() => { photoFlash.style.opacity = "0"; setTimeout(() => { photoFlash.style.display = "none"; }, 380); }, 90);
				setTimeout(() => { photoBanner.style.display = "none"; }, 1200);
				if (activeGroupPhoto.joined.has("local")) playLocalEmote("cheer");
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

		if (hasActiveWork()) animRaf = requestAnimationFrame(stepAll);
		else animRaf = 0;
	}

	// =========================================================================
	// SSE Event Handlers
	// =========================================================================
	window.addEventListener("spkmod-jam-hello", (e) => {
		const d = e.detail;
		// Clear remote held toys & emotes on room change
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
				const k = String(ht.playerId || ht.username || "").trim();
				if (k) applyHeldToy(k, false, ht.playerId, ht.username, ht.toy);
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
			applyHeldToy(k, false, d.playerId, d.username, s.value);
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
					pairedOffers.delete(s.pairId);
				}
				startPairedAnim(aLocal, off?.ownerId || "", s.target || "", false, d.playerId, d.username, s.emote);
			}
		} else if (s.kind === "toyBall") {
			if (s.value === "remove") {
				removeBeachBall();
			} else if (THREE) {
				if (!toyBall || s.value === "spawn") createBeachBall(THREE, Number(s.x) || 0, Number(s.y) || 0, Number(s.z) || 0);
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
				activeGroupPhoto = {
					photoId: s.photoId,
					x: Number(s.x) || 0, y: Number(s.y) || 0, z: Number(s.z) || 0,
					yaw: Number(s.yaw) || 0,
					endAt: performance.now() + 3400,
					joined: new Set([k]),
					isLocalOwner: false
				};
				ensureAnimLoop();
			} else if (s.value === "join" && activeGroupPhoto && activeGroupPhoto.photoId === s.photoId) {
				activeGroupPhoto.joined.add(k);
			}
		}
	});

	// Periodically re-attach saved local held toy once playerContainer loads
	setInterval(() => {
		if (!heldToyId) return;
		const gs = getGS();
		if (gs?.playerContainer && !heldToyMeshes.has("local")) {
			applyHeldToy("local", true, "", "", heldToyId);
		}
	}, 4000);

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
