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
// --- MOD PLAYERS TELEMETRY & HOURLY PING ---
var lunModPlayersCounts = { count10m: null, count1h: null, count24h: null, count7d: null, countAllTime: null };
var lunLastTelemetryPingTime = 0;
var lunLastTelemetryStatsTime = 0;
var lunTelemetryIdentifiedKey = "";
var lunTelemetryLastSavedName = "";
var lunTelemetryLastSavedId = "";
var lunTelemetryPingIntervalMs = 5 * 60 * 1000; // 5 minutes (keeps 10m active window accurate without dropouts)
var lunTelemetryActiveWindowMs = 10 * 60 * 1000; // 10-minute active window (matches concurrent Total SPK)

function spkmodGetTelemetryIdentity() {
	const gs = (typeof gameState !== "undefined" && gameState)
		? gameState
		: (typeof window !== "undefined" ? window.gameState : null);
	const rawName = (gs && (gs.myPlayerName || gs.myStat?.name))
		? String(gs.myPlayerName || gs.myStat.name).trim()
		: "";
	const rawId = (gs && gs.myPlayerId != null)
		? String(gs.myPlayerId).trim()
		: "";

	if (rawName && rawName !== lunTelemetryLastSavedName) {
		lunTelemetryLastSavedName = rawName;
		try { if (window.localStorage) localStorage.setItem("spkmod-last-player-name", rawName); } catch (_) {}
	}
	if (rawId && rawId !== lunTelemetryLastSavedId) {
		lunTelemetryLastSavedId = rawId;
		try { if (window.localStorage) localStorage.setItem("spkmod-last-player-id", rawId); } catch (_) {}
	}

	return {
		username: rawName,
		playerId: rawId,
		isIdentified: Boolean(rawName)
	};
}

function spkmodComputeActiveCount(active24h, windowMs, serverDateMs) {
	if (!Array.isArray(active24h)) return null;
	if (active24h.length === 0) return 0;

	let maxLastSeen = 0;
	for (let i = 0; i < active24h.length; i++) {
		const ts = Number(active24h[i]?.lastSeen);
		if (Number.isFinite(ts) && ts > maxLastSeen) maxLastSeen = ts;
	}

	let nowMs = Date.now();
	if (Number.isFinite(serverDateMs) && serverDateMs > 0) {
		nowMs = serverDateMs;
	} else if (maxLastSeen > 0 && (nowMs < maxLastSeen || (nowMs - maxLastSeen) > 5 * 60 * 1000)) {
		// Guard against skewed client system clocks
		nowMs = maxLastSeen;
	}

	let count = 0;
	for (let i = 0; i < active24h.length; i++) {
		const ts = Number(active24h[i]?.lastSeen);
		if (Number.isFinite(ts) && (nowMs - ts) <= windowMs) {
			count++;
		}
	}
	return count;
}

function spkmodApplyTelemetryCounts(data, serverDateMs) {
	if (!data || !data.success) return false;
	if (!window.__spkmodTelemetryModUsers) window.__spkmodTelemetryModUsers = new Set();
	if (Array.isArray(data.active24h)) {
		for (let i = 0; i < data.active24h.length; i++) {
			const entry = data.active24h[i];
			if (!entry) continue;
			const pid = String(entry.playerId || "").trim();
			const uname = String(entry.username || "").trim().toLowerCase();
			if (pid) window.__spkmodTelemetryModUsers.add(pid);
			if (uname) window.__spkmodTelemetryModUsers.add(uname);
			if (typeof window.spkmodMarkKnownModUser === "function") {
				window.spkmodMarkKnownModUser(entry.playerId, entry.username);
			}
		}
	}
	let count10m = null;
	if (typeof data.count10m === "number" && Number.isFinite(data.count10m)) {
		count10m = data.count10m;
	} else if (Array.isArray(data.active24h)) {
		count10m = spkmodComputeActiveCount(data.active24h, lunTelemetryActiveWindowMs, serverDateMs);
	}
	lunModPlayersCounts = {
		count10m: count10m !== null ? count10m : lunModPlayersCounts.count10m,
		count1h: data.count1h ?? lunModPlayersCounts.count1h,
		count24h: data.count24h ?? lunModPlayersCounts.count24h,
		count7d: data.count7d ?? lunModPlayersCounts.count7d,
		countAllTime: data.countAllTime ?? lunModPlayersCounts.countAllTime
	};
	window.spkmodRenderChannelTracker();
	return count10m !== null;
}

function spkmodGetDisplayModCount() {
	if (lunModPlayersCounts.count10m !== null) return lunModPlayersCounts.count10m;
	if (lunModPlayersCounts.count1h !== null) return lunModPlayersCounts.count1h;
	return null;
}

window.spkmodRenderChannelTracker = function() {
	if (!window.__spkmodLastChannelResp || !lunHudElements.channelTracker) return;
	const displayModCount = spkmodGetDisplayModCount();
	const modLine = (displayModCount !== null)
		? "\n" + t("totalModPlayers", displayModCount.toLocaleString())
		: "\n" + t("totalModPlayers", "--");

	setText(lunHudElements.channelTracker,
		window.__spkmodLastChannelResp.map(ch => t("channelTracker", ch.channel, ch.population, ch.capacity)).join("\n")
		+ "\n" + t("totalPlayersOnline", (window.__spkmodLastTotalPop || 0).toLocaleString())
		+ modLine);
};

window.spkmodFetchTelemetryStats = function() {
	lunLastTelemetryStatsTime = Date.now();
	const safeFetch = window.spkmodSafeFetch || window.fetch;
	return safeFetch(`${SPKMOD_SERVER_URL}/api/telemetry/stats`, {}, 4000)
	.then(async res => {
		if (!res.ok) throw new Error(`HTTP ${res.status}`);
		const dateHeader = res.headers && typeof res.headers.get === "function" ? res.headers.get("date") : null;
		const serverDateMs = dateHeader ? Date.parse(dateHeader) : NaN;
		const data = await res.json();
		return { data, serverDateMs };
	})
	.then(({ data, serverDateMs }) => {
		if (window.spkmodServerHealth) window.spkmodServerHealth.recordSuccess();
		spkmodApplyTelemetryCounts(data, serverDateMs);
	})
	.catch(_ => {
		if (window.spkmodServerHealth) window.spkmodServerHealth.recordFailure();
	});
};

window.spkmodSendTelemetryPing = function() {
	const consent = window.localStorage ? localStorage.getItem("spkmod-telemetry-consent") : null;
	const identity = spkmodGetTelemetryIdentity();
	const safeFetch = window.spkmodSafeFetch || window.fetch;

	// Only send an identified ping once logged in with consent; otherwise just fetch stats
	if (consent === "granted" && identity.isIdentified) {
		// Always mark attempt timestamp so failures never trigger repeated pings every second
		lunLastTelemetryPingTime = Date.now();
		lunTelemetryIdentifiedKey = `${identity.username}|${identity.playerId}`;

		safeFetch(`${SPKMOD_SERVER_URL}/api/telemetry/ping`, {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({ username: identity.username, playerId: identity.playerId })
		}, 4000)
		.then(async res => {
			if (!res.ok) throw new Error(`HTTP ${res.status}`);
			const dateHeader = res.headers && typeof res.headers.get === "function" ? res.headers.get("date") : null;
			const serverDateMs = dateHeader ? Date.parse(dateHeader) : NaN;
			const data = await res.json();
			return { data, serverDateMs };
		})
		.then(({ data, serverDateMs }) => {
			if (window.spkmodServerHealth) window.spkmodServerHealth.recordSuccess();
			const has10m = spkmodApplyTelemetryCounts(data, serverDateMs);
			// If /ping does not return active24h/count10m, fetch /stats to compute the 10-minute active count
			if (!has10m) {
				window.spkmodFetchTelemetryStats();
			}
		})
		.catch(_ => {
			lunTelemetryIdentifiedKey = "";
			if (window.spkmodServerHealth) window.spkmodServerHealth.recordFailure();
		});
	} else {
		window.spkmodFetchTelemetryStats();
	}
};

window.spkmodCheckTelemetryPing = function() {
	if (window.spkmodServerHealth && !window.spkmodServerHealth.isAvailable()) return;
	const consent = window.localStorage ? localStorage.getItem("spkmod-telemetry-consent") : null;
	const identity = spkmodGetTelemetryIdentity();

	if (consent === "granted" && identity.isIdentified) {
		const currentKey = `${identity.username}|${identity.playerId}`;
		const needsInitialOrSwitchPing = currentKey !== lunTelemetryIdentifiedKey;
		if (needsInitialOrSwitchPing || Date.now() - lunLastTelemetryPingTime >= lunTelemetryPingIntervalMs) {
			window.spkmodSendTelemetryPing();
		}
	} else if (Date.now() - lunLastTelemetryStatsTime >= lunTelemetryPingIntervalMs) {
		window.spkmodFetchTelemetryStats();
	}
};

setTimeout(() => {
	if (typeof window.spkmodSendTelemetryPing === "function") {
		window.spkmodSendTelemetryPing();
	}
}, 2500);

if (typeof spkmodI18nRenderers !== 'undefined') {
	spkmodI18nRenderers.push(() => {
		if (typeof window.spkmodRenderChannelTracker === "function") {
			window.spkmodRenderChannelTracker();
		}
	});
}

let _lunHudLastPlayersNearby = -1;
let _lunHudLastZoneId = null;
let _lunHudLastExpL1 = null;
let _lunHudLastExpL2 = null;

window.spkmodForceNametagRedraw = function() {
	if (typeof gameState === 'undefined' || !gameState) return;

	const redrawAvatar = (entity) => {
		if (!entity || !entity.avatar || typeof entity.avatar.setLabel !== 'function') return;
		hookAvatarLabel(entity);
		if (entity.info && entity.info.name) {
			const lvl = entity.info.__spkmodOrigLevel || entity.info.level || 1;
			entity.avatar.setLabel("LV" + lvl + " " + entity.info.name);
		} else if (typeof entity.avatar.__spkmodLastRawLabel === "string" && entity.avatar.__spkmodLastRawLabel) {
			entity.avatar.setLabel(entity.avatar.__spkmodLastRawLabel);
		}
	};

	if (gameState.remotePlayers && gameState.remotePlayers.remotePlayers) {
		gameState.remotePlayers.remotePlayers.forEach(redrawAvatar);
	}
	if (gameState.remotePetRegistry && gameState.remotePetRegistry.pets) {
		gameState.remotePetRegistry.pets.forEach(redrawAvatar);
	}
	if (gameState.remoteDroneCoreRegistry && gameState.remoteDroneCoreRegistry.droneCores) {
		gameState.remoteDroneCoreRegistry.droneCores.forEach(redrawAvatar);
	}

	const lvl = (gameState.myStat && gameState.myStat.level) ? gameState.myStat.level : 1;
	const name = (gameState.myPlayerName || (gameState.myStat && gameState.myStat.name)) || "";
	if (gameState.playerContainer && gameState.playerContainer.avatar && typeof gameState.playerContainer.avatar.setLabel === 'function') {
		hookAvatarLabel(gameState.playerContainer, gameState.playerContainer);
		if (name) gameState.playerContainer.avatar.setLabel("LV" + lvl + " " + name);
	}
	if (gameState.localAvatar && typeof gameState.localAvatar.setLabel === 'function') {
		hookAvatarLabel({ avatar: gameState.localAvatar, container: gameState.playerContainer, isLocalPlayer: true }, gameState.playerContainer);
		if (name) gameState.localAvatar.setLabel("LV" + lvl + " " + name);
	}
};

function tick() {
	if (window.__spkmodPauseTick) return;
	if (typeof syncDroneButtonForHideSeek === "function") {
		syncDroneButtonForHideSeek();
	}
	if (lunTickCount % 20 === 0) {
		spkmodUpdateGmBossButton();
		spkmodAuraTick();
		const aiBtn = (typeof lunPanelElements !== "undefined" && lunPanelElements.aiNpcBtn) || document.getElementById("spkmod-ai-npc-btn");
		if (aiBtn) {
			const gs = typeof gameState !== "undefined" ? gameState : window.gameState;
			const inZone1 = !!(gs && gs.zoneId != null && Number(gs.zoneId) % 10000 === 1);
			aiBtn.classList.toggle("hidden", !inZone1);
		}
	}
	spkmodSpeakovFirstPerson(window.gameState);
	if (lunTickCount % 20 === 0) spkmodAvatarController.sync();
	if (lunTickCount % 20 === 0 && typeof spkmodEnsureBurgerFatSceneHook === "function") {
		spkmodEnsureBurgerFatSceneHook();
	}
	if (!window.__gameStateHooked && typeof gameState !== "undefined" && gameState) {
		if (typeof hookGameStateOnce === "function") {
			hookGameStateOnce();
		}
	}

	const currentNick = (typeof gameState !== "undefined" && gameState && (gameState.myPlayerName || gameState.myStat?.name)) || "";
	if (!currentNick || !gameState || !gameState.myStat) return;
	spkmodNotifyCosmeticUnlocks(gameState);

	if (lunTickCount % 20 === 0 && typeof hookPartyTargetElement === "function") {
		hookPartyTargetElement();
	}
	if (lunTickCount % 20 === 0 && typeof hookChatEmojiButton === "function") {
		hookChatEmojiButton();
	}
	if (lunTickCount % 600 === 0 && typeof window.spkmodCheckTelemetryPing === "function") {
		window.spkmodCheckTelemetryPing();
	}

	// Local Avatar Special FX Loops
	if (window.spkmodAvatarDroppingActive && lunTickCount % 8 === 0) {
		if (typeof window.spkmodEmitDropParticle === 'function') {
			window.spkmodEmitDropParticle();
		}
	}
	if (window.spkmodAvatarHeartDropActive && lunTickCount % 45 === 0) {
		if (gameState.bloomEffects && typeof gameState.bloomEffects.spawnHearts === 'function' && gameState.playerContainer) {
			gameState.bloomEffects.spawnHearts(gameState.playerContainer);
		}
	}

	if (lunTickCount % (lunTPS * 5) === 0 && typeof findBotsRadar === "function") {
		findBotsRadar(true);
	}

	const hp = gameState.myStat.hp || 0;
	const maxHp = gameState.myStat.maxHp || 1;
	const hpRatio = hp / maxHp;

		if (lunFirstPersonActive && gameState.cameraController) {
			gameState.cameraController.cameraZoomDistance = 3;
			gameState.cameraController.cameraPitch = lunFirstPersonPitch;
			if (lunTickCount % 50 === 0) {
				console.log("[SpeakiMod+] First Person Camera Info:", {
					pitch: gameState.cameraController.cameraPitch,
					zoom: gameState.cameraController.cameraZoomDistance,
					yaw: gameState.cameraController.cameraYaw,
					targetY: gameState.cameraController.target?.position?.y,
					camY: gameState.cameraController.camera?.position?.y
				});
			}
		}

		if (lunTrueFirstPersonActive && gameState.cameraController) {
			gameState.cameraController.cameraZoomDistance = 0.05;
		}

		// Speedometer calculation
		if (lunSpeedometerEnabled && gameState?.playerContainer) {
			const now = performance.now();
			const currentPos = gameState.playerContainer.position;
			const last = window._lunLastSpeedPos;
			if (!last) {
				window._lunLastSpeedPos = { x: currentPos.x, y: currentPos.y, z: currentPos.z, t: now };
			} else {
				const dtSec = (now - last.t) / 1000;
				if (dtSec >= 0.08) {
					const dx = currentPos.x - last.x;
					const dy = currentPos.y - last.y;
					const dz = currentPos.z - last.z;
					const dist = Math.hypot(dx, dy, dz);
					const instantSpeed = dist / dtSec;
					lunCurrentSpeedMps = lunCurrentSpeedMps * 0.7 + instantSpeed * 0.3;
					last.x = currentPos.x;
					last.y = currentPos.y;
					last.z = currentPos.z;
					last.t = now;
					if (lunHudElements.speedometerTracker) {
						setText(lunHudElements.speedometerTracker, t("speedometerText", lunCurrentSpeedMps.toFixed(1)));
					}
				}
			}
		}

	if (lunLowHpWarningEnabled) {
		if (hpRatio <= 0.3) {
			if (lunHudElements.lowHpOverlay.style.opacity !== "1") {
				lunHudElements.lowHpOverlay.style.opacity = "1";
				if (!lunHudElements.lowHpOverlay.classList.contains("spkmod-low-hp-pulse")) {
					lunHudElements.lowHpOverlay.classList.add("spkmod-low-hp-pulse");
				}
			}
		} else if (lunHudElements.lowHpOverlay.style.opacity !== "0") {
			lunHudElements.lowHpOverlay.classList.remove("spkmod-low-hp-pulse");
			lunHudElements.lowHpOverlay.style.opacity = "0";
		}
	}

		window._lunLastHp = window._lunLastHp || hp;
		if (lunGamepadRumbleEnabled && hp < window._lunLastHp && (window._lunLastHp - hp) > (maxHp * 0.05)) {
			try {
				const gp = navigator.getGamepads().find(g => g && g.vibrationActuator);
				if (gp) gp.vibrationActuator.playEffect('dual-rumble', { startDelay: 0, duration: 250, weakMagnitude: 0.8, strongMagnitude: 0.8 });
			} catch (e) {}
		}
		window._lunLastHp = hp;


	if (gameState.chatBubbles && typeof gameState.chatBubbles.show === "function" && !gameState.chatBubbles.__speakiHooked) {
		var hkChatBubblesShow = gameState.chatBubbles.show.bind(gameState.chatBubbles);
		window.__spkmodOrigChatBubblesShow = hkChatBubblesShow;
		const resolveBubbleTriggerIdentity = (source, anchorObj) => {
			if (source === gameState.playerContainer || source === gameState.localAvatar || source === gameState.myPlayerId || source === "local" || source === "self") {
				return { isSelf: true, playerId: gameState.myPlayerId, playerName: null };
			}
			const rMap = gameState.remotePlayers?.remotePlayers;
			if (rMap) {
				if (source != null && typeof source !== "object") {
					const rawStr = String(source).trim();
					const stripped = rawStr.replace(/^(?:remote|player|user|bubble)[_:-]+/i, "");
					for (const cand of [source, Number(source), rawStr, stripped, Number(stripped)]) {
						if (cand === "" || (typeof cand === "number" && Number.isNaN(cand))) continue;
						const rp = rMap.get(cand);
						if (rp) {
							const pName = rp.info?.__spkmodOrigName || rp.info?.name || null;
							return { isSelf: false, playerId: cand, playerName: pName };
						}
					}
				}
				// Match by Object3D container / avatar root when chatBubbles.show passes an object or container
				const matchObj = (obj) => {
					if (!obj || typeof obj !== "object") return null;
					let cur = obj;
					let depth = 0;
					while (cur && depth < 6) {
						for (const [k, rp] of rMap) {
							if (rp === cur || rp?.container === cur || rp?.avatar?.root === cur) {
								return { isSelf: false, playerId: k, playerName: rp.info?.__spkmodOrigName || rp.info?.name || null };
							}
						}
						cur = cur.parent;
						depth++;
					}
					return null;
				};
				const bySrc = matchObj(source) || matchObj(anchorObj);
				if (bySrc) return bySrc;
				if (anchorObj && (anchorObj === gameState.playerContainer || anchorObj === gameState.localAvatar?.root)) {
					return { isSelf: true, playerId: gameState.myPlayerId, playerName: null };
				}
			}
			// Never pass a raw Object3D (which stringifies to "[object Object]") as a playerId
			if (source != null && typeof source === "object") {
				return { isSelf: false, playerId: null, playerName: source.info?.name || source.name || null };
			}
			return { isSelf: false, playerId: source, playerName: null };
		};
		gameState.chatBubbles.show = (e, t, n) => {
			if (typeof n === "string" && /^:(?:m|pet)_[a-zA-Z0-9_-]+:$/i.test(n.trim())) {
				const syncHandler = window.spkmodHandleIncomingModSync || window.spkmodHandleIncomingPetTrigger;
				if (typeof syncHandler === "function") {
					const ident = resolveBubbleTriggerIdentity(e, t);
					if (!ident.isSelf && (ident.playerId != null || ident.playerName)) {
						syncHandler(ident.playerId, ident.playerName, n.trim());
					}
				}
				return;
			}
			if (typeof n === "string" && /^:car_[a-zA-Z0-9_-]+:$/i.test(n.trim())) {
				if (typeof window.spkmodHandleIncomingCarTrigger === "function") {
					const ident = resolveBubbleTriggerIdentity(e, t);
					if (!ident.isSelf && (ident.playerId != null || ident.playerName)) {
						window.spkmodHandleIncomingCarTrigger(ident.playerId, ident.playerName, n.trim());
					}
				}
				return;
			}
			if (typeof e === "string" && e.startsWith("spkmod_pet_bubble_")) {
				return hkChatBubblesShow(e, t, filterName(n));
			}
			if (lunHideAllOtherPlayers) {
				const isLocal = (e === gameState.playerContainer || e === gameState.localAvatar || e === gameState.myPlayerId);
				const isWhitelisted = typeof isSolitudeWhitelistedBubbleSource === "function" && isSolitudeWhitelistedBubbleSource(e);
				if (!isLocal && !isWhitelisted) return;
			}
			if (lunHideKnownBotsEnabled && isKnownBotBubbleSource(e)) return;
			if (typeof isBlockedUserBubbleSource === 'function' && isBlockedUserBubbleSource(e)) return;
			const filteredText = filterName(n);
			if (typeof window.spkmodShowEmoteChatBubble === "function") {
				return window.spkmodShowEmoteChatBubble(gameState.chatBubbles, hkChatBubblesShow, e, t, filteredText);
			}
			return hkChatBubblesShow(e, t, filteredText);
		};
		gameState.chatBubbles.__speakiHooked = true; // 
		console.log("[SpeakiMod+] Successfully hooked chatBubbles.show!");
	}
	for (const hostName of ["miningHost", "speakovHost"]) {
		const host = gameState[hostName];
		if (host && typeof host.applyChatBubble === "function" && !host.__speakiPetBubbleHooked) {
			const origApply = host.applyChatBubble.bind(host);
			host.applyChatBubble = (playerId, text) => {
				if (typeof text === "string" && /^:(?:m|pet|car)_[a-zA-Z0-9_-]+:$/i.test(text.trim())) {
					return;
				}
				return origApply(playerId, text);
			};
			host.__speakiPetBubbleHooked = true;
		}
		if (host && host.chatBubbles && typeof host.chatBubbles.show === "function" && !host.chatBubbles.__speakiEmoteHooked) {
			const origHostShow = host.chatBubbles.show.bind(host.chatBubbles);
			host.chatBubbles.show = (e, t, n) => {
				if (typeof n === "string" && /^:(?:m|pet|car)_[a-zA-Z0-9_-]+:$/i.test(n.trim())) return;
				const filteredText = filterName(n);
				if (typeof window.spkmodShowEmoteChatBubble === "function") {
					return window.spkmodShowEmoteChatBubble(host.chatBubbles, origHostShow, e, t, filteredText);
				}
				return origHostShow(e, t, filteredText);
			};
			host.chatBubbles.__speakiEmoteHooked = true;
		}
	}
	var playerExp = gameState.myStat.exp;
	if (typeof playerExp !== "number" || isNaN(playerExp)) return;

	if (window._lunActiveCharacter && window._lunActiveCharacter !== currentNick) {
		window._lunActiveCharacter = currentNick;
		window._lunSessionStartExp = playerExp;
		window._lunSessionStartTime = Date.now();
		lunSessionStartGold = lunLastGold;
		lunSessionStartElif = lunLastElif;
		resetExpTracker();
	} else if (!window._lunActiveCharacter) {
		window._lunActiveCharacter = currentNick;
		if (window._lunSessionStartExp === undefined || window._lunSessionStartExp === null) {
			window._lunSessionStartExp = playerExp;
			window._lunSessionStartTime = Date.now();
		}
	}

	if (window._lunSessionStartExp === undefined || window._lunSessionStartExp === null) {
		window._lunSessionStartExp = playerExp;
		window._lunSessionStartTime = Date.now();
	}
	var zoneId = gameState.zoneId % 10000;
	if (typeof syncFaintButtonsForZone === "function") {
		syncFaintButtonsForZone(zoneId);
	}
	if (typeof syncRitualDanceButtonsForArea === "function") {
		syncRitualDanceButtonsForArea(zoneId);
	}
    
    if (window.lunActiveMinigamePanel && gameState.zoneId !== window.lunMinigameZoneStarted) {
        window.lunActiveMinigamePanel.style.display = '';
        window.lunActiveMinigamePanel.classList.remove('sr-panel--open');
        window.lunActiveMinigamePanel = null;
    }

    var windowSec = lunExpIntervalMinutes * 60;

    var expTrackerL1 = lunExpTrackerDisplayL1 ?? t(lunExpRatePerHour ? "zeroExpPerHour" : "zeroExp");
    var expTrackerL2 = lunExpTrackerDisplayL2 ?? t("nextLevelNA");

    const now = Date.now();

    if (window.lunExpTrackerLastRawExp === undefined) {
        window.lunExpTrackerLastRawExp = playerExp;
        window.lunExpTrackerLastMaxExp = gameState.myStat.maxExp;
		window.lunExpTrackerLevelCarry = 0;
    }

	const previousRawExp = window.lunExpTrackerLastRawExp;
    const previousMaxExp = Number(window.lunExpTrackerLastMaxExp) || 0;
    let trueGainedThisFrame = playerExp - previousRawExp;

    if (trueGainedThisFrame < 0) {
        trueGainedThisFrame = (previousMaxExp - previousRawExp) + playerExp;
        window.lunExpTrackerLevelCarry += previousMaxExp;
    }

    if (trueGainedThisFrame > 20000) {
        window.lunExpTrackerIgnoredExp = (window.lunExpTrackerIgnoredExp || 0) + trueGainedThisFrame;
    }

    window.lunExpTrackerLastRawExp = playerExp;
    window.lunExpTrackerLastMaxExp = gameState.myStat.maxExp;

    const currentEffectiveExp = window.lunExpTrackerLevelCarry + playerExp - (window.lunExpTrackerIgnoredExp || 0);

    if (!lunExpTrackerInitialized) {
        lunExpTrackerSamples = [{ time: now, exp: currentEffectiveExp }];
        lunExpTrackerStartExp = currentEffectiveExp;
        lunExpTrackerLastSampleTick = now;
        lunExpTrackerInitialized = true;
    } else {
        const lastSampleExp = lunExpTrackerSamples[lunExpTrackerSamples.length - 1].exp;

        if (lastSampleExp > currentEffectiveExp) {
            lunExpTrackerSamples = [{ time: now, exp: currentEffectiveExp }];
            lunExpTrackerStartExp = currentEffectiveExp;
            lunExpTrackerLastSampleTick = now;
            lunExpTrackerLastCalculationTime = 0;
            lunExpTrackerDisplayL1 = null;
            lunExpTrackerDisplayL2 = null;
        } else if (now - lunExpTrackerLastSampleTick >= 1000) {
            lunExpTrackerSamples.push({ time: now, exp: currentEffectiveExp });
            lunExpTrackerLastSampleTick = now;
        }
    }

    if (now - lunExpTrackerLastCalculationTime >= 1000) {
        lunExpTrackerLastCalculationTime = now;

        const windowMs = windowSec * 1000;
        const cutoffTime = now - windowMs;

        while (lunExpTrackerSamples.length > 1 && lunExpTrackerSamples[1].time <= cutoffTime) {
            lunExpTrackerSamples.shift();
        }

        const oldestSample = lunExpTrackerSamples[0];
        const expGained = oldestSample ? Math.max(0, currentEffectiveExp - oldestSample.exp) : 0;

        lunExpTrackerSpeed = windowSec > 0 ? expGained / windowSec : 0;

        let nextL1 = t(lunExpRatePerHour ? "zeroExpPerHour" : "zeroExp");
        let nextL2 = t("nextLevelNA");

        if (lunExpTrackerSpeed > 0) {
            let displayRate = Math.round(lunExpRatePerHour ? lunExpTrackerSpeed * 3600 : lunExpTrackerSpeed * 60);

            if (displayRate >= 1000000) {
                displayRate = (displayRate / 1000000).toFixed(1).replace(/\.0$/, "") + "M";
            } else if (displayRate >= 1000) {
                displayRate = (displayRate / 1000).toFixed(1).replace(/\.0$/, "") + "k";
            } else {
                displayRate = displayRate.toLocaleString();
            }

            nextL1 = t(lunExpRatePerHour ? "expPerHour" : "expPerMinute", displayRate, "");

            const minutesRemaining = (gameState.myStat.maxExp - playerExp) / lunExpTrackerSpeed / 60;

            if (minutesRemaining > 60) {
                const hoursRemaining = (minutesRemaining / 60).toFixed(1);
                nextL2 = t("nextLevelHours", hoursRemaining);
            } else {
                nextL2 = t("nextLevel", minutesRemaining.toFixed(0));
            }
        }

        lunExpTrackerDisplayL1 = nextL1;
        lunExpTrackerDisplayL2 = nextL2;
    }

    expTrackerL1 = lunExpTrackerDisplayL1 ?? expTrackerL1;
    expTrackerL2 = lunExpTrackerDisplayL2 ?? expTrackerL2;

	if (gameState.isDead && lunWalkToPortal != -1) {
		resetWalkToPortal();
		chatLog(t("diedMsg"));
	}

	if (window.TurntableActive && gameState && gameState.cameraController && !lunCameraLocked) {
		if (window.TurntableActive === 2) {
			if (window._turntableDir === undefined) window._turntableDir = 1;
			if (window._turntableTraveled === undefined) window._turntableTraveled = 0;
			
			const speed = 0.010;
			gameState.cameraController.cameraYaw += speed * window._turntableDir;
			window._turntableTraveled += speed * window._turntableDir;
			
			if (window._turntableTraveled >= Math.PI / 2) {
				window._turntableDir = -1;
			} else if (window._turntableTraveled <= -Math.PI / 2) {
				window._turntableDir = 1;
			}
		} else {
			gameState.cameraController.cameraYaw += 0.015;
		}
	}

	window.shakeBaseAngle = window.shakeBaseAngle || 0;
	if ((window.ShakeActive || window.SuperShakeActive) && gameState && gameState.playerContainer && gameState.cameraController) {
		const currentBaseYaw = gameState.cameraController.cameraYaw;
		const isSuper = !!window.SuperShakeActive;
		const shakeSpeed = isSuper ? 160 : 80;   // Jitter frequency
		const shakeAmount = isSuper ? 0.35 : 0.05; // Jitter amplitude (radians)
		const offset = Math.sin(performance.now() * 0.001 * shakeSpeed) * shakeAmount;

		gameState.playerContainer.rotation.y = currentBaseYaw + offset;
		gameState.moveSendAccumulator = 1;
	}
	
	if (isSpkmodBeyBladeActive()) {
    	ensureBeyBladeRenderLoop();
	}

	if ((window.BeyBladeActive || window.ReverseBeyBladeActive) && gameState.playerContainer) {
    	if (!window.beyBladeNextJumpTick) {
        	window.beyBladeNextJumpTick = lunTickCount + 50;
    	}
    	if (lunTickCount >= window.beyBladeNextJumpTick) {
        		const nextInterval = Math.floor(Math.random() * (100 - 25 + 1)) + 25;
        		window.beyBladeNextJumpTick = lunTickCount + nextInterval;
    	}
	} else {
    	window.beyBladeNextJumpTick = 0;
	}
	lunAutoTravelTarget = null;
	lunTickCount++;
	lunSleep--;

	const remoteNearbyCount = gameState.remotePlayers?.remotePlayers?.size ?? 0;
	if (remoteNearbyCount !== _lunHudLastPlayersNearby) {
		_lunHudLastPlayersNearby = remoteNearbyCount;
		setText(lunHudElements.playersNearby, t("playersNearby", remoteNearbyCount));
	}
	if (zoneId !== _lunHudLastZoneId) {
		_lunHudLastZoneId = zoneId;
		setText(lunHudElements.zoneId, t("zoneId", zoneId));
	}
	if (expTrackerL1 !== _lunHudLastExpL1) {
		_lunHudLastExpL1 = expTrackerL1;
		setText(lunHudElements.expTrackerL1, expTrackerL1);
	}
	if (expTrackerL2 !== _lunHudLastExpL2) {
		_lunHudLastExpL2 = expTrackerL2;
		setText(lunHudElements.expTrackerL2, expTrackerL2);
	}

	if (lunChannelTrackerEnabled && lunMenuFoldingLevel < 2 && lunTickCount >= lunChannelTrackerNextTicks) {
		const token = getAuthToken();
		if (!token) {
			lunChannelTrackerNextTicks = lunTickCount + (5000 / lunTPS);
		} else {
			fetch("https://sr1.overture.io.kr/api/realtime/channels", {
				"method": "GET",
				"headers": {
					"authorization": `Bearer ${token}`
				},
				"mode": "cors"
			}).then(async x => {
				if (!x.ok) {
					setText(lunHudElements.channelTracker, t("channelTrackerError", x.status));
					return;
				}
				var resp = (await x.json());
				if (!Array.isArray(resp)) {
					setText(lunHudElements.channelTracker, t("channelTrackerError", "Format"));
					return;
				}
				var totalPop = resp.reduce((sum, ch) => sum + (ch.population || 0), 0);
				window.__spkmodLastChannelResp = resp;
				window.__spkmodLastTotalPop = totalPop;
				var displayModCount = spkmodGetDisplayModCount();
				var modLine = (displayModCount !== null)
					? "\n" + t("totalModPlayers", displayModCount.toLocaleString())
					: "\n" + t("totalModPlayers", "--");

				setText(lunHudElements.channelTracker,
					resp.map(ch => t("channelTracker", ch.channel, ch.population, ch.capacity)).join("\n")
					+ "\n" + t("totalPlayersOnline", totalPop.toLocaleString())
					+ modLine);
			}).catch(err => {
				console.warn("[SpeakiMod+] Channel tracker fetch failed:", err);
				setText(lunHudElements.channelTracker, t("channelTrackerError", "Net"));
			});

			lunChannelTrackerNextTicks = lunTickCount + lunChannelTrackerWindow;
		}
	}
	if (lunMenuFoldingLevel < 2 && lunTickCount >= lunCurrencyTrackerNextTicks) {
		fetch("https://sr1.overture.io.kr/api/items/inventory", {
			"method": "GET",
			"headers": {
				"authorization": `Bearer ${getAuthToken()}`
			},
			"mode": "cors"
		}).then(async x => {
			if (!x.ok) {
				setText(lunHudElements.currencyTracker, t("currencyTrackerError", x.status));
				return;
			}

			var resp = (await x.json());
			lunLastGold = resp.find(i => i.itemId === 1)?.quantity ?? 0;
			lunLastElif = resp.find(i => i.itemId === 2)?.quantity ?? 0;
			lunLastSpkCoin = resp.find(i => i.itemId === 5)?.quantity ?? 0;

			const formatCurrency = (num) => {
				if (num >= 1000000) return (num / 1000000).toFixed(1).replace(/\.0$/, '') + 'M';
				if (num >= 1000) return (num / 1000).toFixed(1).replace(/\.0$/, '') + 'k';
				return num.toLocaleString();
			};

			/*
			// ORIGINAL EVENT CODE - KEEP FOR WHEN EVENT COMES BACK
			setText(lunHudElements.currencyTracker, t("currencyTracker", formatCurrency(lunLastGold), formatCurrency(lunLastElif), formatCurrency(lunLastSpkCoin)));
			*/
			setText(lunHudElements.currencyTracker, t("currencyTracker", formatCurrency(lunLastGold), formatCurrency(lunLastElif), formatCurrency(lunLastSpkCoin)));
			// To disable
			// setText(lunHudElements.currencyTracker, t("currencyTracker", formatCurrency(lunLastGold), formatCurrency(lunLastElif), "").replace(/ \| 🟣.*/, ""));

			if (lunSessionStartGold === null) {
				lunSessionStartGold = lunLastGold;
				window._lunSessionStartTime = window._lunSessionStartTime || Date.now();
			}
			if (lunSessionStartElif === null) {
				lunSessionStartElif = lunLastElif;
			}
			if (lunSessionStartSpkCoin === null) {
				lunSessionStartSpkCoin = lunLastSpkCoin;
			}
			const diff = lunLastGold - lunSessionStartGold;
			const hours = (Date.now() - window._lunSessionStartTime) / 3600000;
			const gph = hours > 0 ? (diff / hours).toFixed(0) : 0;
			const prefix = diff >= 0 ? "+" : "";
			let gphStr = Number(gph).toLocaleString();
			if (Math.abs(gph) >= 1000) {
				gphStr = (gph / 1000).toFixed(1).replace(/\.0$/, '') + "k";
			}
			setText(lunHudElements.sessionGoldTracker, t("sessionGoldText", `${prefix}${diff.toLocaleString()}`, `${prefix}${gphStr}`));
		});

		lunCurrencyTrackerNextTicks = lunTickCount + lunCurrencyTrackerWindow;
	}

	if (lunPinnedQuestId && lunTickCount >= lunPinnedQuestNextQueryTick) {
		lunPinnedQuestNextQueryTick = lunTickCount + lunPinnedQuestInterval;
		const period = lunPinnedQuestPeriod || "daily";
		const token = (typeof window.getNativeAuthToken === "function" ? window.getNativeAuthToken() : "") ||
		              (typeof getAuthToken === "function" ? getAuthToken() : "");
		if (token) {
			const headers = {
				"authorization": `Bearer ${token.replace(/^Bearer /i, "")}`
			};

			const endpoint = window.lunActiveApiEndpoint ||
			                 (window.speakiServerEndpoint ? window.speakiServerEndpoint : "") ||
			                 "https://sr1.overture.io.kr";
			fetch(`${endpoint}/api/quests?period=${period}`, {
				method: "GET",
				headers: headers,
				mode: "cors"
			}).then(async x => {
				if (!x.ok) {
					if (x.status === 404) {
						lunPinnedQuestNextQueryTick = lunTickCount + (lunPinnedQuestInterval * 5);
						if (window.__spkmodCachedQuests && window.__spkmodCachedQuests[lunPinnedQuestId]) {
							updatePinnedQuestDisplay(window.__spkmodCachedQuests[lunPinnedQuestId]);
						}
						return;
					}
					console.warn(`[SpeakiMod+] Pinned quest query returned HTTP ${x.status}`);
					return;
				}
				const resp = await spkmodReadQuestResponseJson(x);
				if (!Array.isArray(resp)) return;
				const q = resp.find(t => String(t.questId) === String(lunPinnedQuestId));
				if (!q || q.isClaimed) {
					unpinQuest();
					return;
				}
				updatePinnedQuestDisplay(spkmodCacheQuestRecord(q, period));
			}).catch(err => {
				lunPinnedQuestNextQueryTick = lunTickCount + (lunPinnedQuestInterval * 2);
			});
		}
	}

	if ((lunMinigameTrackerEnabled || (lunHudElements.eventModal && !lunHudElements.eventModal.classList.contains("hidden")) || (lunHudElements.statsModal && !lunHudElements.statsModal.classList.contains("hidden"))) && lunTickCount >= lunMinigameTrackerNextTicks) {
		fetchMinigameStatus();
		lunMinigameTrackerNextTicks = lunTickCount + lunMinigameTrackerWindow;
	}
	if (lunTickCount % lunTPS === 0) spkmodCollectMinigameRankings();


	if (lunPanelElements.renameLevelInput && lunPanelElements.renameLevelInput.style.display === "none" && lunTickCount % 20 === 0) {
		let isVip = false;
		const playerName = (typeof gameState !== 'undefined' && (gameState.myPlayerName || gameState.myStat?.name)) || document.querySelector('.sr-player-card__name')?.innerText?.trim() || "";
		if (playerName) {
			const n = playerName.toLowerCase();
			isVip = n === "glas" || n === "sp1cky" || n === "gmdt" || n === "peiyu" || n === "obagi";
			if (isVip) {
				lunPanelElements.renameLevelInput.style.display = "";
			}
		}
	}

	if (lunNametagMode === 2 || lunFriendChatHighlightEnabled) {
		fetchFriendsList();
	}

	if (gameState.playerContainer && gameState.playerContainer.avatar) {
		hookAvatarLabel(gameState.playerContainer, gameState.playerContainer);
	}
	if (gameState.localAvatar && typeof gameState.localAvatar.setLabel === 'function') {
		hookAvatarLabel({ avatar: gameState.localAvatar, container: gameState.playerContainer, isLocalPlayer: true }, gameState.playerContainer);
	}

	hookKnownBotHeartEmotes();
	if (typeof hookBlockedUserVoice === "function") hookBlockedUserVoice();
	if (((typeof lunChromaKeyColor !== "undefined" && lunChromaKeyColor !== "none") || (typeof lunChromaFloorShape !== "undefined" && lunChromaFloorShape !== "off")) && typeof maintainChromaKeyColor === "function") {
		if (lunTickCount % 20 === 0) {
			maintainChromaKeyColor();
		}
	}
	if (typeof maintainLockedFacialExpression === "function") {
		maintainLockedFacialExpression();
	}

	if (gameState && gameState.myStat) {
		const currentLevel = gameState.myStat.level;
		const currentName = (typeof gameState !== 'undefined' && (gameState.myPlayerName || gameState.myStat?.name)) || document.querySelector('.sr-player-card__name')?.innerText?.trim() || "";
		if (window._lunLastLevel !== currentLevel || window._lunLastName !== currentName) {
			window._lunLastLevel = currentLevel;
			window._lunLastName = currentName;
			updateDynamicStyles();
			if (typeof updateHudBgDropdown === "function") updateHudBgDropdown();
		}
	}

	

	if (lunWalkToPortal != -1 && zoneId) {
		const startZone = (zoneId - 0) % 10000;
		const endZone = (lunWalkToPortal - 0) % 10000;
		
		const path = getSpkmodPortalPath(startZone, endZone);

		if (path === null) {
			chatLog(t("noPathMsg", startZone, -1, endZone, -1));
			resetWalkToPortal();
			return;
		}

		if (path.length === 0) {
			resetWalkToPortal();
			chatLog(t("arrivedMsg"));
			return;
		} else {
			const targetZone = path[0];

			const portals = Portals[zoneId];
			if (!portals) {
				resetWalkToPortal();
				chatLog(t("noPortalsMsg"));
				return;
			}

			const targetPortal = portals[targetZone];
			if (!targetPortal) {
				resetWalkToPortal();
				chatLog(t("missingPortalMsg"));
				return;
			}

			const wps = Waypoints[zoneId];
			if (wps) {
				const wp = wps.find(t => !t.crossed);
				if (wp) {
					if (distanceToVector(wp) > 2) {
						lunAutoTravelTarget = wp;
						return;
					} else {
						wp.crossed = true;
					}
				}
			}

			lunAutoTravelTarget = targetPortal.pos;


			const dvk = distanceToVector(lunAutoTravelTarget);
			if (dvk < 2.9) {
				if (lunSleep < 0) {
					gameState.tryUsePortal()
					lunSleep = sec(0.5);
				}

				if (dvk <= 1.5) // humanize
					lunAutoTravelTarget = null;
			}
		}
	}
}

let lunChatScrollEl = null;
let lunChatUserScrolledUp = false;

function getChatScrollContainer() {
	const log = document.querySelector(".sr-chatbox__log");
	if (!log) return null;
	if (log.scrollHeight > log.clientHeight || log.scrollTop > 0) return log;
	if (log.parentElement && (log.parentElement.scrollHeight > log.parentElement.clientHeight || log.parentElement.scrollTop > 0)) {
		return log.parentElement;
	}
	return log;
}

function updateChatScrollTracking() {
	const el = getChatScrollContainer();
	if (el && el !== lunChatScrollEl) {
		lunChatScrollEl = el;
		lunChatScrollEl.addEventListener("scroll", () => {
			const distFromBottom = lunChatScrollEl.scrollHeight - lunChatScrollEl.scrollTop - lunChatScrollEl.clientHeight;
			lunChatUserScrolledUp = distFromBottom > 45;
		}, { passive: true });
	}
	return el;
}

var hkChatBoxAppend = (id, name, msg) => {
	if (window.__speakiOrigChatBoxAppend) return window.__speakiOrigChatBoxAppend(id, name, msg);
	if (typeof gameState !== "undefined" && gameState?.chatBox?.append) return gameState.chatBox.append(id, name, msg);
};


// ============================================================================
// 100-DAY ANNIVERSARY CHAT COMMANDS & VIP AUTHORIZATION
// ============================================================================

const SPKMOD_ANNIVERSARY_I18N = {
	en: "📢 [EVENT] A special show will begin in {0} minutes in channel 1 throne room!",
	es: "📢 [EVENTO] ¡Un espectáculo especial comenzará en {0} minutos en la sala del trono del canal 1!",
	"es-419": "📢 [EVENTO] ¡Un espectáculo especial comenzará en {0} minutos en la sala del trono del canal 1!",
	ja: "📢 [イベント] 特別なショーがチャンネル1の玉座の間で{0}分後に始まります！",
	ko: "📢 [이벤트] 1채널 알현실에서 {0}분 후에 특별 쇼가 시작됩니다!",
	zh: "📢 [活动] 特别节目将在1频道的王座之厅于{0}分钟后开始！",
	"zh-CN": "📢 [活动] 特别节目将在1频道的王座之厅于{0}分钟后开始！",
	"zh-TW": "📢 [活動] 特別節目將在1頻道的王座之廳於{0}分鐘後開始！",
	pt: "📢 [EVENTO] Um show especial começará em {0} minutos na sala do trono do canal 1!",
	"pt-BR": "📢 [EVENTO] Um show especial começará em {0} minutos na sala do trono do canal 1!",
	fr: "📢 [ÉVÉNEMENT] Un spectacle spécial commencera dans {0} minutes dans la salle du trône du canal 1 !",
	de: "📢 [EVENT] Eine Sondershow beginnt in {0} Minuten im Thronsaal von Kanal 1!",
	ru: "📢 [СОБЫТИЕ] Специальное шоу начнется через {0} минут в тронном зале канала 1!"
};

function spkmodIsVipUser(playerName) {
	if (!playerName) return false;
	const n = String(playerName).toLowerCase().trim();
	return n === "glas" || n === "sp1cky" || n === "firo" || n === "peiyu" || n === "obagi" || n === "amih01705202" || n === "choayoooooo" || n === "spknoi";
}
window.spkmodIsVipUser = spkmodIsVipUser;

function spkmodMatchesTarget(targetName) {
	if (!targetName || targetName === "all" || targetName === "*") return true;
	const myName = (typeof gameState !== 'undefined' && (gameState.myPlayerName || gameState.myStat?.name)) || document.querySelector('.sr-player-card__name')?.innerText?.trim() || "";
	return myName.toLowerCase().trim() === targetName.toLowerCase().trim();
}

function spkmodSetNightMode(enabled = true) {
	const shouldEnable = !!enabled;
	let applied = false;

	// 1. Native game engine settings update (updates shaders, lighting, sky)
	if (typeof window.updateGameSettings === "function") {
		try {
			window.updateGameSettings({ nightModeEnabled: shouldEnable });
			applied = true;
		} catch (err) {
			console.warn("[SpeakiMod] Failed to call updateGameSettings for nightMode:", err);
		}
	}

	// 2. Sync DOM settings checkbox if present
	const rows = document.querySelectorAll(".sr-panel__row");
	for (const row of rows) {
		const checkbox = row.querySelector("input[type='checkbox']");
		const span = row.querySelector("span");
		if (checkbox && span) {
			const txt = (span.innerText || "").toLowerCase();
			if (
				txt.includes("night") ||
				txt.includes("darker") ||
				txt.includes("밤") ||
				txt.includes("야간") ||
				txt.includes("夜") ||
				txt.includes("noche") ||
				txt.includes("noite")
			) {
				if (checkbox.checked !== shouldEnable) {
					checkbox.checked = shouldEnable;
					try {
						checkbox.dispatchEvent(new Event("change", { bubbles: true }));
					} catch (_) {
						checkbox.click();
					}
				}
				applied = true;
				break;
			}
		}
	}

	window._spkmodNightModeState = shouldEnable;
	return applied;
}
window.spkmodSetNightMode = spkmodSetNightMode;

function spkmodToggleNightMode() {
	let isCurrentlyNight = false;
	if (typeof window.getGameSettings === "function") {
		try {
			const s = window.getGameSettings();
			if (s && typeof s.nightModeEnabled === "boolean") {
				isCurrentlyNight = s.nightModeEnabled;
			}
		} catch (_) {}
	} else if (typeof window._spkmodNightModeState === "boolean") {
		isCurrentlyNight = window._spkmodNightModeState;
	} else {
		const rows = document.querySelectorAll(".sr-panel__row");
		for (const row of rows) {
			const checkbox = row.querySelector("input[type='checkbox']");
			const span = row.querySelector("span");
			if (checkbox && span) {
				const txt = (span.innerText || "").toLowerCase();
				if (
					txt.includes("night") ||
					txt.includes("darker") ||
					txt.includes("밤") ||
					txt.includes("야간") ||
					txt.includes("夜") ||
					txt.includes("noche") ||
					txt.includes("noite")
				) {
					isCurrentlyNight = !!checkbox.checked;
					break;
				}
			}
		}
	}

	const nextState = !isCurrentlyNight;
	spkmodSetNightMode(nextState);
	if (typeof chatLog === "function") {
		chatLog(nextState ? "🌙 Native Night Mode: ON" : "☀️ Native Night Mode: OFF");
	}
	return nextState;
}
window.spkmodToggleNightMode = spkmodToggleNightMode;

function spkmodExtractYoutubeId(input) {
	if (!input) return null;
	const trimmed = String(input).trim();
	const match = trimmed.match(/(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|shorts\/|live\/|watch\?v=|watch\?.+&v=))([\w-]{11})/i);
	if (match && match[1]) return match[1];
	if (/^[\w-]{11}$/.test(trimmed)) return trimmed;
	return null;
}

function spkmodHandleAnniversaryCommand(rawMsg, senderName) {
	let clean = rawMsg.trim();
	if (clean.startsWith("!") || clean.startsWith("/")) clean = clean.substring(1);
	clean = clean.replace(/^:av/, "ani").replace(/^:ani/, "ani").replace(/:$/, "");

	const parts = clean.split(/\s+/);
	let mainCmd = (parts[0] || "").toLowerCase();
	let rawSubCmd = parts[1] || "";
	let rawExtraArgs = parts.slice(2);
	let subCmd = rawSubCmd.toLowerCase();
	let extraArgs = rawExtraArgs;

	if (mainCmd === "ani") {
		mainCmd = subCmd;
		rawSubCmd = rawExtraArgs[0] || "";
		rawExtraArgs = rawExtraArgs.slice(1);
		subCmd = rawSubCmd.toLowerCase();
		extraArgs = rawExtraArgs;
	} else if (mainCmd.startsWith("ani")) {
		mainCmd = mainCmd.substring(3);
	}

	// 1. Pre-show announcement (e.g. !ani pre 10, !ani pre [player], !ani1 10)
	if (mainCmd === "pre" || mainCmd === "alert" || mainCmd === "1") {
		let minutes = 10;
		let target = null;
		if (/^\d+$/.test(subCmd)) {
			minutes = parseInt(subCmd, 10) || 10;
			target = extraArgs[0] || null;
		} else if (subCmd) {
			target = subCmd;
		}

		if (!spkmodMatchesTarget(target)) return;

		const lang = (typeof spkmodLang !== "undefined" && spkmodLang) || "en";
		const template = SPKMOD_ANNIVERSARY_I18N[lang] || SPKMOD_ANNIVERSARY_I18N.en;
		const alertText = template.replace("{0}", minutes);

		appendColoredChatLine(-1337, "", alertText, "#ffd700");
		if (typeof playPingSound === "function") playPingSound();
		return;
	}

	// 2. Movie / Cinema Lockdown (e.g. !ani movie, !ani lock, !ani73, !video <url>, !video <player> <url>)
	if (mainCmd === "movie" || mainCmd === "cinema" || mainCmd === "lock" || mainCmd === "video" || mainCmd === "73") {
		const isStopWord = (s) => s === "resume" || s === "unlock" || s === "off" || s === "stop";
		const arg2Lower = (rawExtraArgs[0] || "").toLowerCase();
		if (isStopWord(subCmd) || isStopWord(arg2Lower)) {
			const target = isStopWord(subCmd) ? (rawExtraArgs[0] || null) : (rawSubCmd || null);
			if (!spkmodMatchesTarget(target)) return;
			if (typeof window.spkmodSetCinemaAnniversaryLock === "function") {
				window.spkmodSetCinemaAnniversaryLock(false);
			}
			appendColoredChatLine(-1337, "ANNOUNCEMENT", "🎬 [EVENT] Theater broadcast resumed.", "#70e28f");
			return;
		}

		let customVideoId = null;
		let target = null;
		const extractSource = (input) => {
			const ytId = spkmodExtractYoutubeId(input);
			if (ytId) return ytId;
			if (typeof window.spkmodIsDirectVideoUrl === "function" && window.spkmodIsDirectVideoUrl(input)) {
				return String(input).trim();
			}
			return null;
		};
		const idFromArg1 = extractSource(rawSubCmd);
		const idFromArg2 = extractSource(rawExtraArgs[0]);

		if (rawSubCmd && rawExtraArgs[0]) {
			// !video <player> <url> (or swapped !video <url> <player>)
			if (idFromArg2) {
				target = rawSubCmd;
				customVideoId = idFromArg2;
			} else if (idFromArg1) {
				customVideoId = idFromArg1;
				target = rawExtraArgs[0];
			} else {
				target = rawSubCmd;
			}
		} else if (rawSubCmd) {
			if (idFromArg1) {
				customVideoId = idFromArg1;
			} else {
				target = rawSubCmd;
			}
		}

		if (!spkmodMatchesTarget(target)) return;

		if (typeof window.spkmodSetCinemaAnniversaryLock === "function") {
			window.spkmodSetCinemaAnniversaryLock(true, customVideoId);
		}
		spkmodSetNightMode(true);
		appendColoredChatLine(-1337, "ANNOUNCEMENT", "🎬 [EVENT] Special broadcast started!", "#ffc94a");
		return;
	}

	// 3. Resume / Unlock (e.g. !ani resume, !ani unlock)
	if (mainCmd === "resume" || mainCmd === "unlock" || mainCmd === "off") {
		const target = subCmd || null;
		if (!spkmodMatchesTarget(target)) return;

		if (typeof window.spkmodSetCinemaAnniversaryLock === "function") {
			window.spkmodSetCinemaAnniversaryLock(false);
		}
		appendColoredChatLine(-1337, "ANNOUNCEMENT", "🎬 [EVENT] Theater broadcast resumed.", "#70e28f");
		return;
	}

	// 4. Fireworks show (e.g. !ani fire, !ani fire2, !ani fireworks, !ani80)
	const isFire2 = (mainCmd === "fire2" || mainCmd === "firework2" || mainCmd === "fireworks2" || mainCmd === "fw2");
	if (mainCmd === "fire" || mainCmd === "firework" || mainCmd === "fireworks" || mainCmd === "fw" || mainCmd === "80" || isFire2) {
		if (subCmd === "stop" || subCmd === "off") {
			const target = extraArgs[0] || null;
			if (!spkmodMatchesTarget(target)) return;

			if (typeof window.spkmodStopCinemaFireworks === "function") {
				window.spkmodStopCinemaFireworks();
			}
			appendColoredChatLine(-1337, "ANNOUNCEMENT", "🎆 [EVENT] Fireworks show stopped.", "#ff8888");
			return;
		}

		const target = subCmd || null;
		if (!spkmodMatchesTarget(target)) return;

		const showIndex = isFire2 ? "1" : "0";
		if (typeof window.spkmodLaunchCinemaFireworks === "function") {
			window.spkmodLaunchCinemaFireworks(true, showIndex);
		}
		spkmodSetNightMode(true);
		appendColoredChatLine(-1337, "ANNOUNCEMENT", `🎆 [EVENT] Fireworks show${isFire2 ? " #2" : ""} started!`, "#ff70d9");
		return;
	}

	// 5. Stop Fireworks shortcut (e.g. !ani stopfire)
	if (mainCmd === "stopfire" || mainCmd === "stopfw") {
		const target = subCmd || null;
		if (!spkmodMatchesTarget(target)) return;

		if (typeof window.spkmodStopCinemaFireworks === "function") {
			window.spkmodStopCinemaFireworks();
		}
		appendColoredChatLine(-1337, "ANNOUNCEMENT", "🎆 [EVENT] Fireworks show stopped.", "#ff8888");
		return;
	}

	// 6. Remove / Add Cinema screen on demand (e.g. !ani removecinema, !ani addcinema, !ani screen on/off)
	const isRemoveCinema = (mainCmd === "removecinema" || mainCmd === "delcinema" || mainCmd === "hidecinema" || mainCmd === "nocinema" || mainCmd === "screenoff");
	const isAddCinema = (mainCmd === "addcinema" || mainCmd === "showcinema" || mainCmd === "screenon");
	if (isRemoveCinema || isAddCinema || mainCmd === "screen") {
		let desiredState = isAddCinema ? true : (isRemoveCinema ? false : null);
		let target = null;

		if (mainCmd === "screen") {
			if (subCmd === "off" || subCmd === "remove" || subCmd === "hide" || subCmd === "disable" || subCmd === "del") {
				desiredState = false;
				target = extraArgs[0] || null;
			} else if (subCmd === "on" || subCmd === "add" || subCmd === "show" || subCmd === "enable") {
				desiredState = true;
				target = extraArgs[0] || null;
			} else {
				target = subCmd || null;
				desiredState = !(window.spkmodCinemaConfig && window.spkmodCinemaConfig.enabled);
			}
		} else {
			target = subCmd || null;
		}

		if (!spkmodMatchesTarget(target)) return;

		if (typeof window.spkmodSetCinemaEnabled === "function") {
			window.spkmodSetCinemaEnabled(desiredState, true, false);
		}
		appendColoredChatLine(
			-1337,
			"ANNOUNCEMENT",
			desiredState ? "🎬 [EVENT] Cinema screen added." : "🎬 [EVENT] Cinema screen removed.",
			desiredState ? "#70e28f" : "#ff8888"
		);
		return;
	}
}

// ============================================================================
// AUTO-UPDATE DETECTOR & 30-SECOND RELOAD ALERT WINDOW
// ============================================================================
const SPKMOD_UPDATE_VERSION_URL = "https://raw.githubusercontent.com/DJTOMATO/SpeakiRPG/main/version.json";
const SPKMOD_UPDATE_CHECK_INTERVAL_MS = 3 * 60 * 1000;
const SPKMOD_UPDATE_IMMEDIATE_COOLDOWN_MS = 25 * 1000;
const SPKMOD_UPDATE_RELOAD_SECONDS = 30;

const SPKMOD_UPDATE_ALERT_FALLBACK_EN = {
	title: "🔄 SpeakiMod+ Update Available",
	body: "An update has been found, the game will reload in {0} seconds. Please update manually if needed.",
	bodyManual: "A new update is available! Click Reload Now whenever you're ready to apply it.",
	chatNote: "If you see strange mod messages in chat before reloading, don't worry — other players are already on the newer version!",
	btnReloadNow: "🔄 Reload Now",
	btnDismiss: "✕ Later",
	checkingToast: "🔄 Checking for SpeakiMod+ updates...",
	upToDateToast: "✅ SpeakiMod+ is up to date!"
};

let _spkmodUpdateBaselineBuild = null;
let _spkmodUpdatePendingBuild = null;
let _spkmodUpdateDetected = false;
let _spkmodUpdateDismissed = false;
let _spkmodUpdateAutoReloadActive = false;
let _spkmodUpdateInFlight = false;
let _spkmodUpdateLastCheckMs = 0;
let _spkmodUpdateCountdownTimer = null;
let _spkmodUpdateRemainingSec = SPKMOD_UPDATE_RELOAD_SECONDS;
let _spkmodUpdatePollIntervalId = null;

function spkmodGetUpdateAlertText(key, ...args) {
	const rawLang = (typeof spkmodGetActiveLang === "function")
		? spkmodGetActiveLang()
		: ((typeof spkmodLang !== "undefined" && spkmodLang) ? spkmodLang : "en");
	const lang = (rawLang === "zh") ? "zh-CN" : (rawLang === "es" ? "es-419" : rawLang);
	const tr = typeof spkmodTranslations !== "undefined" ? spkmodTranslations : null;
	let str = (tr && tr[lang] && tr[lang].updateAlert && tr[lang].updateAlert[key])
		|| (tr && tr.en && tr.en.updateAlert && tr.en.updateAlert[key])
		|| SPKMOD_UPDATE_ALERT_FALLBACK_EN[key]
		|| key;
	args.forEach((a, i) => {
		str = str.split(`{${i}}`).join(a);
	});
	return str;
}

function spkmodTriggerUpdateReload() {
	if (_spkmodUpdateCountdownTimer) {
		clearInterval(_spkmodUpdateCountdownTimer);
		_spkmodUpdateCountdownTimer = null;
	}
	if (typeof window.__spkmodReloadPage === "function") {
		window.__spkmodReloadPage();
		return;
	}
	try {
		if (window.location && typeof window.location.reload === "function") {
			window.location.reload();
		}
	} catch (_) {}
}

function spkmodDismissUpdateAlert() {
	if (_spkmodUpdateAutoReloadActive) {
		_spkmodUpdateDismissed = true;
	}
	_spkmodUpdateAutoReloadActive = false;
	if (_spkmodUpdateCountdownTimer) {
		clearInterval(_spkmodUpdateCountdownTimer);
		_spkmodUpdateCountdownTimer = null;
	}
	const modal = document.getElementById("spkmod-update-alert-modal");
	if (modal) modal.classList.add("hidden");
}

function spkmodRefreshUpdateAlertModalUI() {
	const modal = document.getElementById("spkmod-update-alert-modal");
	if (!modal) return;
	const titleEl = document.getElementById("spkmod-update-alert-title");
	const bodyEl = document.getElementById("spkmod-update-alert-body");
	const noteEl = document.getElementById("spkmod-update-alert-note");
	const reloadBtn = document.getElementById("spkmod-update-alert-reload");
	const dismissBtn = document.getElementById("spkmod-update-alert-dismiss");
	const progressEl = document.getElementById("spkmod-update-alert-progress");
	const barEl = document.getElementById("spkmod-update-alert-bar");

	if (titleEl) titleEl.innerText = spkmodGetUpdateAlertText("title");
	if (bodyEl) {
		bodyEl.innerText = _spkmodUpdateAutoReloadActive
			? spkmodGetUpdateAlertText("body", Math.max(0, _spkmodUpdateRemainingSec))
			: spkmodGetUpdateAlertText("bodyManual");
	}
	if (noteEl) noteEl.innerText = spkmodGetUpdateAlertText("chatNote");
	if (reloadBtn) reloadBtn.innerText = spkmodGetUpdateAlertText("btnReloadNow");
	if (dismissBtn) dismissBtn.innerText = spkmodGetUpdateAlertText("btnDismiss");
	if (progressEl) {
		progressEl.style.display = _spkmodUpdateAutoReloadActive ? "" : "none";
	}
	if (barEl && _spkmodUpdateAutoReloadActive) {
		const pct = Math.max(0, Math.min(100, (_spkmodUpdateRemainingSec / SPKMOD_UPDATE_RELOAD_SECONDS) * 100));
		barEl.style.width = pct.toFixed(1) + "%";
	}
}

function spkmodEnsureUpdateAlertModal() {
	let modal = document.getElementById("spkmod-update-alert-modal");
	if (modal) return modal;

	modal = document.createElement("div");
	modal.id = "spkmod-update-alert-modal";
	modal.className = "spkmod-modal hidden";
	modal.style.cssText = "position: fixed; top: 58px; left: 50%; transform: translateX(-50%); width: 410px; max-width: 92vw; background: rgba(15, 23, 42, 0.97); border: 2px solid #f59e0b; border-radius: 14px; box-shadow: 0 18px 50px rgba(0,0,0,0.78), 0 0 24px rgba(245,158,11,0.28); color: #f8fafc; font-family: inherit; overflow: hidden; z-index: 2147483645;";

	const header = document.createElement("div");
	header.style.cssText = "display: flex; align-items: center; justify-content: space-between; padding: 10px 14px; background: linear-gradient(90deg, rgba(245,158,11,0.28), rgba(56,189,248,0.22)); border-bottom: 1px solid rgba(255,255,255,0.12); cursor: grab; user-select: none;";

	const title = document.createElement("span");
	title.id = "spkmod-update-alert-title";
	title.style.cssText = "font-size: 13.5px; font-weight: 900; color: #fde047;";
	header.appendChild(title);

	const closeX = document.createElement("button");
	closeX.type = "button";
	closeX.innerText = "✕";
	closeX.style.cssText = "background: rgba(255,255,255,0.12); color: #fff; border: none; border-radius: 6px; width: 24px; height: 24px; font-weight: 900; cursor: pointer;";
	closeX.onclick = () => spkmodDismissUpdateAlert();
	header.appendChild(closeX);

	const content = document.createElement("div");
	content.style.cssText = "padding: 14px 16px; display: flex; flex-direction: column; gap: 10px;";

	const body = document.createElement("div");
	body.id = "spkmod-update-alert-body";
	body.style.cssText = "font-size: 13px; font-weight: 800; line-height: 1.45; color: #ffffff;";

	const note = document.createElement("div");
	note.id = "spkmod-update-alert-note";
	note.style.cssText = "font-size: 11.5px; line-height: 1.45; color: #cbd5e1; background: rgba(255,255,255,0.06); border-left: 3px solid #38bdf8; padding: 8px 10px; border-radius: 6px;";

	const progressWrap = document.createElement("div");
	progressWrap.id = "spkmod-update-alert-progress";
	progressWrap.style.cssText = "width: 100%; height: 6px; background: rgba(255,255,255,0.12); border-radius: 999px; overflow: hidden;";
	const bar = document.createElement("div");
	bar.id = "spkmod-update-alert-bar";
	bar.style.cssText = "width: 100%; height: 100%; background: linear-gradient(90deg, #f59e0b, #38bdf8); transition: width 0.85s linear;";
	progressWrap.appendChild(bar);

	const btnRow = document.createElement("div");
	btnRow.style.cssText = "display: flex; gap: 8px; justify-content: flex-end; margin-top: 2px;";

	const dismissBtn = document.createElement("button");
	dismissBtn.id = "spkmod-update-alert-dismiss";
	dismissBtn.type = "button";
	dismissBtn.style.cssText = "background: rgba(100,116,139,0.35); color: #e2e8f0; border: 1px solid rgba(255,255,255,0.18); border-radius: 8px; padding: 7px 12px; font-size: 12px; font-weight: 700; cursor: pointer;";
	dismissBtn.onclick = () => spkmodDismissUpdateAlert();

	const reloadBtn = document.createElement("button");
	reloadBtn.id = "spkmod-update-alert-reload";
	reloadBtn.type = "button";
	reloadBtn.style.cssText = "background: linear-gradient(90deg, #d97706, #f59e0b); color: #111827; border: none; border-radius: 8px; padding: 7px 14px; font-size: 12px; font-weight: 900; cursor: pointer;";
	reloadBtn.onclick = () => spkmodTriggerUpdateReload();

	btnRow.appendChild(dismissBtn);
	btnRow.appendChild(reloadBtn);

	content.appendChild(body);
	content.appendChild(note);
	content.appendChild(progressWrap);
	content.appendChild(btnRow);

	modal.appendChild(header);
	modal.appendChild(content);
	if (document.body) document.body.appendChild(modal);

	modal.addEventListener("wheel", (e) => e.stopPropagation(), { passive: true });
	content.addEventListener("mousedown", (e) => e.stopPropagation());
	content.addEventListener("pointerdown", (e) => e.stopPropagation());

	if (typeof makeDraggable === "function") {
		// Remove centering transform once user drags
		header.addEventListener("pointerdown", () => {
			if (modal.style.transform) {
				const rect = modal.getBoundingClientRect();
				modal.style.transform = "";
				modal.style.left = Math.round(rect.left) + "px";
				modal.style.top = Math.round(rect.top) + "px";
			}
		}, true);
		makeDraggable(modal, [header]);
	}
	return modal;
}

function spkmodShowUpdateAlertModal(data, options) {
	if (_spkmodUpdateCountdownTimer) {
		clearInterval(_spkmodUpdateCountdownTimer);
		_spkmodUpdateCountdownTimer = null;
	}
	let shouldAutoReload = true;
	if (options && typeof options.autoReload === "boolean") {
		shouldAutoReload = options.autoReload;
	} else if (data && typeof data.autoReload === "boolean") {
		shouldAutoReload = data.autoReload;
	}

	_spkmodUpdateAutoReloadActive = shouldAutoReload;
	if (shouldAutoReload) {
		_spkmodUpdateDetected = true;
		_spkmodUpdateDismissed = false;
		_spkmodUpdateRemainingSec = SPKMOD_UPDATE_RELOAD_SECONDS;
	}

	const modal = spkmodEnsureUpdateAlertModal();
	if (modal) {
		modal.classList.remove("hidden");
		if (typeof bringToFront === "function") bringToFront(modal);
	}
	spkmodRefreshUpdateAlertModalUI();

	if (shouldAutoReload) {
		_spkmodUpdateCountdownTimer = setInterval(() => {
			if (_spkmodUpdateDismissed || !_spkmodUpdateAutoReloadActive) {
				clearInterval(_spkmodUpdateCountdownTimer);
				_spkmodUpdateCountdownTimer = null;
				return;
			}
			_spkmodUpdateRemainingSec -= 1;
			spkmodRefreshUpdateAlertModalUI();
			if (_spkmodUpdateRemainingSec <= 0) {
				spkmodTriggerUpdateReload();
			}
		}, 1000);
	}
}

async function spkmodCheckForModUpdate(reason = "poll") {
	if (_spkmodUpdateInFlight) return false;
	if (reason !== "manual" && (_spkmodUpdateDetected || _spkmodUpdateDismissed)) return false;
	const now = Date.now();
	if (reason === "unknown_token" && now - _spkmodUpdateLastCheckMs < SPKMOD_UPDATE_IMMEDIATE_COOLDOWN_MS) {
		return false;
	}
	if (reason === "manual" && typeof chatLog === "function") {
		chatLog(spkmodGetUpdateAlertText("checkingToast"));
	}
	_spkmodUpdateInFlight = true;
	_spkmodUpdateLastCheckMs = now;
	try {
		if (typeof fetch !== "function") return false;
		const res = await fetch(`${SPKMOD_UPDATE_VERSION_URL}?t=${now}`, { cache: "no-store" });
		if (!res || !res.ok) return false;
		const data = await res.json();
		if (!data || typeof data !== "object") return false;

		const remoteBuild = typeof data.build === "string" ? data.build.trim() : "";
		const remoteProtocol = Number(data.protocol) || 0;
		const localProtocol = Number(window.SPKMOD_PROTOCOL_VERSION || 1);
		const autoReloadEnabled = data.autoReload === true;

		const protocolOutdated = remoteProtocol > localProtocol;
		let buildChanged = false;
		if (remoteBuild) {
			if (!_spkmodUpdateBaselineBuild) {
				_spkmodUpdateBaselineBuild = remoteBuild;
				if (typeof data.version === "string" && data.version.trim() && typeof window.spkmodSetModVersion === "function") {
					window.spkmodSetModVersion(data.version);
				}
			} else if (remoteBuild !== _spkmodUpdateBaselineBuild) {
				buildChanged = true;
			}
		}

		if (protocolOutdated || buildChanged) {
			_spkmodUpdatePendingBuild = remoteBuild || _spkmodUpdatePendingBuild;
			if (autoReloadEnabled) {
				spkmodShowUpdateAlertModal(data, { autoReload: true });
				return true;
			}
			if (reason === "manual") {
				spkmodShowUpdateAlertModal(data, { autoReload: false });
				return true;
			}
			// Silent patch: keep baseline unchanged and do not interrupt players until autoReload is enabled or they refresh naturally.
			return false;
		}
		_spkmodUpdatePendingBuild = null;
		if (reason === "manual" && typeof chatLog === "function") {
			chatLog(spkmodGetUpdateAlertText("upToDateToast"));
		}
		return false;
	} catch (_) {
		return false;
	} finally {
		_spkmodUpdateInFlight = false;
	}
}

window.spkmodNotifyUnknownSyncToken = function() {
	if (!_spkmodUpdateDetected && !_spkmodUpdateDismissed) {
		spkmodCheckForModUpdate("unknown_token");
	}
};

window.spkmodUpdateChecker = {
	checkNow: (reason = "manual") => spkmodCheckForModUpdate(reason),
	showAlert: (data, options) => spkmodShowUpdateAlertModal(data, options),
	dismiss: () => spkmodDismissUpdateAlert(),
	reloadNow: () => spkmodTriggerUpdateReload(),
	getState: () => ({
		version: typeof window.spkmodModVersion === "string" ? window.spkmodModVersion : null,
		baselineBuild: _spkmodUpdateBaselineBuild,
		pendingBuild: _spkmodUpdatePendingBuild,
		detected: _spkmodUpdateDetected,
		dismissed: _spkmodUpdateDismissed,
		autoReload: _spkmodUpdateAutoReloadActive,
		remainingSec: _spkmodUpdateRemainingSec,
		localProtocol: Number(window.SPKMOD_PROTOCOL_VERSION || 1)
	})
};

if (typeof spkmodI18nRenderers !== "undefined" && Array.isArray(spkmodI18nRenderers)) {
	spkmodI18nRenderers.push(() => {
		spkmodRefreshUpdateAlertModalUI();
	});
}

if (!window.__spkmodUpdateCheckerStarted) {
	window.__spkmodUpdateCheckerStarted = true;
	setTimeout(() => {
		spkmodCheckForModUpdate("boot");
	}, 8000);
	_spkmodUpdatePollIntervalId = setInterval(() => {
		if (!document.hidden && !_spkmodUpdateDetected && !_spkmodUpdateDismissed) {
			spkmodCheckForModUpdate("poll");
		}
	}, SPKMOD_UPDATE_CHECK_INTERVAL_MS);
}
