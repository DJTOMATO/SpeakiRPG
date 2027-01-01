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
function hookGameStateOnce() {
	if (typeof gameState === "undefined" || !gameState) return false;
	if (gameState.__speakiGameStateHooked) return true;
	gameState.__speakiGameStateHooked = true;
	window.__gameStateHooked = true;
	if (window.spkmodDebug) spkmodDebug.log("Initializing in-game GameState hooks...");
	// Party nametag visibility hook
    if (typeof gameState.handlePartyInfo === "function" && !gameState.__spkmodPartyInfoHooked) {
        gameState.__spkmodPartyInfoHooked = true;
        const originalHandlePartyInfo = gameState.handlePartyInfo.bind(gameState);
		gameState.handlePartyInfo = function(e) {
			const result = originalHandlePartyInfo(e);
			if (lunNametagMode === 1) refreshAllNametags();
            return result;
        };
    }
	if (typeof gameState.handleQuestProgress === "function" && !gameState.__speakiQuestProgressHooked) {
		gameState.__speakiQuestProgressHooked = true;
		const origHandleQuestProgress = gameState.handleQuestProgress.bind(gameState);
		gameState.handleQuestProgress = function(e) {
			try {
				if (e && Array.isArray(e.quests)) {
					for (const n of e.quests) {
						if (window.__spkmodCachedQuests && window.__spkmodCachedQuests[n.questId]) {
							const cached = window.__spkmodCachedQuests[n.questId];
							if (n.currentAmount !== undefined) cached.currentAmount = n.currentAmount;
							if (n.targetAmount !== undefined) cached.targetAmount = n.targetAmount;
							if (cached.currentAmount >= cached.targetAmount) cached.isCompleted = true;
						}
						if (typeof updateQuestChecklistProgress === "function") {
							updateQuestChecklistProgress(n.questId, n.currentAmount, n.targetAmount);
						}
						if (lunPinnedQuestId && String(n.questId) === String(lunPinnedQuestId)) {
							const cur = n.currentAmount ?? 0;
							const tgt = n.targetAmount ?? 1;
							if (lunHudElements && lunHudElements.pinnedQuest && lunHudElements.pinnedQuest.content) {
								const regex = /\d+\s*\/\s*\d+$/;
								if (regex.test(lunPinnedQuestContent || "")) {
									lunPinnedQuestContent = lunPinnedQuestContent.replace(regex, `${cur}/${tgt}`);
									setText(lunHudElements.pinnedQuest.content, lunPinnedQuestContent);
								} else {
									updatePinnedQuestDisplay({ questId: n.questId, currentAmount: cur, targetAmount: tgt });
								}
							}
							if (lunHudElements && lunHudElements.pinnedQuest && lunHudElements.pinnedQuest.pbar) {
								const pct = Math.min(100, Math.max(0, (cur / tgt) * 100));
								lunHudElements.pinnedQuest.pbar.style.width = `${pct.toFixed(0)}%`;
							}
						}
					}
				}
			} catch (err) {
				console.warn("[SpeakiMod+] Error in gameState quest progress hook:", err);
			}
			return origHandleQuestProgress(e);
		};
	}

	if (gameState.combatAssist && typeof gameState.combatAssist.update === "function" && !gameState.combatAssist.__speakiHooked) {
		const origCombatAssistUpdate = gameState.combatAssist.update.bind(gameState.combatAssist);
		gameState.combatAssist.update = (e) => {
			if (lunAutoTravelTarget) {
				const pp = getPlayerPos();
				return {
					moveDir: normalizeVector(
						lunAutoTravelTarget.x - pp.x,
						lunAutoTravelTarget.z - pp.z
					),
					castSkillId: null
				};
			}

			let baseMove = origCombatAssistUpdate(e);
			
			if (lunDroneModeActive) {
				if ((typeof isHideSeekMinigameActive === "function" && isHideSeekMinigameActive()) || (typeof isPvpSiegeMinigameActive === "function" && isPvpSiegeMinigameActive())) {
					if (typeof syncDroneButtonForHideSeek === "function") syncDroneButtonForHideSeek();
				} else {
					return { moveDir: { x: 0, z: 0 }, castSkillId: null };
				}
			}
			
			if (gamepadMoveVector) {
				return {
					moveDir: gamepadMoveVector,
					castSkillId: null
				};
			}

			if ((window.RitualState > 0 || window.PartnerDanceState > 0) && typeof isRitualDanceBlockedArea === "function" && isRitualDanceBlockedArea()) {
				if (typeof syncRitualDanceButtonsForArea === "function") {
					syncRitualDanceButtonsForArea();
				}
			}

			if (window.RitualState > 0 && ritualCenter) {
				const pp = getPlayerPos();
				const dx = pp.x - ritualCenter.x;
				const dz = pp.z - ritualCenter.z;
				let currentAngle = Math.atan2(dx, dz);

				currentAngle += (window.RitualState === 2 ? -0.045 : 0.045);

				const targetX = ritualCenter.x + Math.sin(currentAngle) * RITUAL_RADIUS;
				const targetZ = ritualCenter.z + Math.cos(currentAngle) * RITUAL_RADIUS;

				ritualEmoteTick++;
				if (ritualEmoteTick % 30 === 0) {
					if (ritualEmoteTick % 60 === 0) {
						if (typeof spkmodPerformJump === "function") {
							spkmodPerformJump();
						} else if (typeof gameState !== "undefined" && gameState && typeof gameState.sendEmoteNow === "function") {
							gameState.sendEmoteNow(Emotes.Jump);
						}
					} else {
						triggerHearts();
					}
				}

				return {
					moveDir: normalizeVector(targetX - pp.x, targetZ - pp.z),
					castSkillId: null
				};
			}

			if (window.PartnerDanceState > 0 && partnerDanceCenter) {
				const pp = getPlayerPos();
				partnerDanceTick++;
				
				const stateDir = window.PartnerDanceState === 1 ? 1 : -1;
				const phase = partnerDanceIsClockwise ? 0 : Math.PI;
				const scale = DANCE_RADIUS * 1.5;
				
				if (typeof window.pd_t === "undefined" || window.pd_reset) {
					window.pd_t = phase;
					window.pd_lastPos = { x: pp.x, z: pp.z };
					window.pd_reset = false;
				}
				
				const distMoved = Math.hypot(pp.x - window.pd_lastPos.x, pp.z - window.pd_lastPos.z);
				window.pd_lastPos = { x: pp.x, z: pp.z };
				
				let t_advance = distMoved * 0.4;
				if (t_advance < 0.01) t_advance = 0.01;
				
				window.pd_t += t_advance * stateDir;
				
				const t_target = window.pd_t + (0.8 * stateDir);
				
				const rawX_target = (scale * Math.cos(t_target)) / (1 + Math.pow(Math.sin(t_target), 2));
				const rawZ_target = (scale * Math.sin(t_target) * Math.cos(t_target)) / (1 + Math.pow(Math.sin(t_target), 2));
				
				const targetX = partnerDanceCenter.x + rawX_target;
				const targetZ = partnerDanceCenter.z + rawZ_target;
				
				if (partnerDanceTick % 40 === 0) {
					if (partnerDanceTick % 80 === 0) {
						if (typeof spkmodPerformJump === "function") {
							spkmodPerformJump();
						} else if (typeof gameState !== "undefined" && gameState && typeof gameState.sendEmoteNow === "function") {
							gameState.sendEmoteNow(Emotes.Jump);
						}
					} else {
						triggerHearts();
					}
				}

				return {
					moveDir: normalizeVector(targetX - pp.x, targetZ - pp.z),
					castSkillId: null
				};
			}

			if (lunFollowTargetName && gameState.remotePlayers && gameState.remotePlayers.remotePlayers) {
				const targetPlayer = Array.from(gameState.remotePlayers.remotePlayers.values()).find(t => t.info && (t.info.name === lunFollowTargetName || t.info.__spkmodOrigName === lunFollowTargetName));
				if (targetPlayer && targetPlayer.container) {
					const pp = getPlayerPos();
					const tp = targetPlayer.container.position;
					const dist = Math.hypot(tp.x - pp.x, tp.z - pp.z);
					if (dist > 2.2) {
						return {
							moveDir: normalizeVector(tp.x - pp.x, tp.z - pp.z),
							castSkillId: null
						};
					}
				} else {
					followPlayer(null);
				}
			}

			return baseMove;
		};
		gameState.combatAssist.__speakiHooked = true;
	}

	let lunFpStageLift = 0;
	if (gameState.cameraController && typeof gameState.cameraController.computeCameraTargetPosition === "function" && !gameState.cameraController.__speakiComputeHooked) {
		const origComputeCameraTargetPosition = gameState.cameraController.computeCameraTargetPosition.bind(gameState.cameraController);
		gameState.cameraController.computeCameraTargetPosition = (pos) => {
			if (lunCameraLocked) return undefined;
			if (lunTrueFirstPersonActive) {
				const playerPos = gameState.playerContainer?.position || gameState.cameraController.target?.position;
				if (playerPos && pos) {
					pos.set(playerPos.x, playerPos.y + lunFpStageLift + 0.95, playerPos.z);
					return pos;
				}
			}
			const targetPos = origComputeCameraTargetPosition(pos);
			if (lunFirstPersonActive && targetPos) {
				targetPos.y = (pos.y || 0) + lunFpStageLift + 1.25; 
			}
			return targetPos;
		};
		gameState.cameraController.__speakiComputeHooked = true;
	}

	if (gameState.cameraController && typeof gameState.cameraController.update === "function" && !gameState.cameraController.__speakiTrueFpHooked) {
		const origCamUpdate = gameState.cameraController.update.bind(gameState.cameraController);
		gameState.cameraController.update = function(dt) {
			const targetLift = (gameState.playerContainer?.position && typeof window.spkmodGetStageLiftForPos === "function")
				? (window.spkmodGetStageLiftForPos(gameState.playerContainer.position, true) || 0)
				: 0;
			const alpha = Math.min(1, Math.max(0.001, Number(dt) || 0.016) * 12);
			lunFpStageLift += (targetLift - lunFpStageLift) * alpha;
			if (targetLift === 0 && lunFpStageLift < 0.002) lunFpStageLift = 0;
			origCamUpdate(dt);
			if (lunTrueFirstPersonActive && gameState.playerContainer && this.camera) {
				const eyeHeight = 0.95;
				const px = gameState.playerContainer.position.x;
				const py = gameState.playerContainer.position.y + lunFpStageLift + eyeHeight;
				const pz = gameState.playerContainer.position.z;
				this.camera.position.set(px, py, pz);
				
				const yaw = this.cameraYaw || 0;
				const pitch = this.cameraPitch || 0;
				const lookX = -Math.sin(yaw) * Math.cos(pitch);
				const lookY = -Math.sin(pitch);
				const lookZ = -Math.cos(yaw) * Math.cos(pitch);
				this.camera.lookAt(px + lookX * 10, py + lookY * 10, pz + lookZ * 10);
				
				gameState.playerContainer.rotation.y = yaw;
			}
		};
		gameState.cameraController.__speakiTrueFpHooked = true;
	}

	if (gameState.cameraController && typeof gameState.cameraController.getObstacles === "function" && !gameState.cameraController.__speakiObstaclesHooked) {
		const origGetObstacles = gameState.cameraController.getObstacles.bind(gameState.cameraController);
		gameState.cameraController.__spkmodOrigGetObstacles = origGetObstacles;
		gameState.cameraController.getObstacles = () => lunViewClip ? [] : origGetObstacles();
		gameState.cameraController.__speakiObstaclesHooked = true;
	}

	if (gameState.cameraController && typeof gameState.cameraController.applyInput === "function" && !gameState.cameraController.__speakiZoomHooked) {
		const origApplyInput = gameState.cameraController.applyInput.bind(gameState.cameraController);
		gameState.cameraController.applyInput = function(input) {
			const pvpSiegeActive = typeof isPvpSiegeMinigameActive === "function" && isPvpSiegeMinigameActive();
			if (pvpSiegeActive) {
				const res = origApplyInput(input);
				if (input && input.zoomDeltaY && typeof window.updateZoomButtonText === "function") {
					window.updateZoomButtonText();
				}
				return res;
			}
			const hideSeekActive = typeof isHideSeekMinigameActive === "function" && isHideSeekMinigameActive();
			if (hideSeekActive) {
				let clamped = false;
				if (Number.isFinite(this.cameraZoomDistance) && this.cameraZoomDistance > LUN_VANILLA_MAX_ZOOM) {
					this.cameraZoomDistance = LUN_VANILLA_MAX_ZOOM;
					clamped = true;
				}
				const res = origApplyInput(input);
				if ((clamped || (input && input.zoomDeltaY)) && typeof window.updateZoomButtonText === "function") {
					window.updateZoomButtonText();
				}
				return res;
			}
			if (!input || !input.zoomDeltaY) {
				return origApplyInput(input);
			}
			if (typeof lunWheelZoomEnabled !== "undefined" && !lunWheelZoomEnabled) {
				const res = origApplyInput(input);
				if (typeof window.updateZoomButtonText === "function") window.updateZoomButtonText();
				return res;
			}
			// Let the game handle yaw/pitch without its hardcoded 3..12 zoom clamp
			if (input.yawDeltaPx || input.pitchDeltaPx) {
				origApplyInput({ ...input, zoomDeltaY: 0 });
			}
			if (lunFirstPersonActive || lunTrueFirstPersonActive) return;

			const minZoom = typeof window.LUN_MIN_ZOOM === "number" ? window.LUN_MIN_ZOOM : 3;
			const maxZoom = typeof window.LUN_MAX_ZOOM === "number" ? window.LUN_MAX_ZOOM : 90;
			const cur = Number.isFinite(this.cameraZoomDistance) ? this.cameraZoomDistance : 12;
			const zoomScale = cur > 12 ? Math.max(1, cur / 12) : 1;
			const next = cur + input.zoomDeltaY * 0.01 * zoomScale;
			const upperBound = input.zoomDeltaY < 0 ? Math.max(maxZoom, cur) : maxZoom;
			this.cameraZoomDistance = Math.min(upperBound, Math.max(minZoom, next));
			if (typeof window.updateZoomButtonText === "function") window.updateZoomButtonText();
		};
		gameState.cameraController.__speakiZoomHooked = true;
	}

	if (typeof gameState.trySendChat === "function" && !gameState.__speakiTrySendChatHooked) {
		const origTrySendChat = gameState.trySendChat.bind(gameState);
		const notifyPlayerChatSend = (payload, kind = "send") => {
			const pTrim = (typeof payload === "string") ? payload.trim() : "";
			if (pTrim && !/^:(?:m|pet|car)_[a-zA-Z0-9_-]+:$/i.test(pTrim)) {
				if (kind === "send") window.__spkmodLastPlayerChatSentMs = Date.now();
				if (typeof window.spkmodNotifyUserChatActivity === "function") {
					window.spkmodNotifyUserChatActivity(kind);
				}
			}
		};
		const sendToServer = (payload) => {
			notifyPlayerChatSend(payload);
			return origTrySendChat(payload);
		};
		gameState.trySendChat = (msg) => {
			const trimmedMsg = (msg || "").trim();
			if (/^:(?:m|pet|car)_[a-zA-Z0-9_-]+:$/i.test(trimmedMsg)) {
				return origTrySendChat(trimmedMsg);
			}
			const lowerTrimmedMsg = trimmedMsg.toLowerCase();
			const isAniTrigger = trimmedMsg.startsWith("!ani") || trimmedMsg.startsWith("/ani") || trimmedMsg.startsWith(":av") || trimmedMsg.startsWith(":ani") || lowerTrimmedMsg === "!video" || lowerTrimmedMsg.startsWith("!video ") || lowerTrimmedMsg === "/video" || lowerTrimmedMsg.startsWith("/video ");
			if (isAniTrigger) {
				const myName = (typeof gameState !== 'undefined' && (gameState.myPlayerName || gameState.myStat?.name)) || document.querySelector('.sr-player-card__name')?.innerText?.trim() || "";
				if (!spkmodIsVipUser(myName)) {
					chatLog("❌ You do not have permission to use anniversary commands.");
					return;
				}
				// VIP: send through to server so all players receive it
				return sendToServer(msg);
			}

			if (msg && (msg.startsWith("!") || msg.startsWith("/"))) {
				const cmd = msg.substring(1).split(" ");
				const cmdName = (cmd[0] || "").toLowerCase();
				if (window.spkmodDebug) spkmodDebug.log("Chat command executed:", cmdName, cmd.slice(1));
				switch (cmdName) {
					case "watch":
						watchPlayer(cmd[1]);
						break;
					case "follow":
						followPlayer(cmd[1]);
						break;
					case "stare":
						stareAtPlayer(cmd[1]);
						break;
					case "players":
					case "who":
						showPlayersRadar(cmd[1]);
						break;
					case "findbots":
						if (typeof findBotsRadar === "function") findBotsRadar();
						break;
					case "botdebug":
						if (typeof lunActiveBotWaveMinId !== "undefined") {
							chatLog("[Bot Debug] Active Wave Cutoff ID: " + (lunActiveBotWaveMinId === Infinity ? "None" : lunActiveBotWaveMinId));
						}
						break;

					case "pos":
					case "loc":
					case "zone":
						if (gameState && gameState.playerContainer) {
							const pos = gameState.playerContainer.position;
							const zid = gameState.zoneId || "Unknown";
							chatLog(`ZoneID: ${zid} | Pos: X:${Math.round(pos.x)}, Y:${Math.round(pos.y)}, Z:${Math.round(pos.z)}`);
						}
						break;
					case "dance":
						if (typeof gameState !== "undefined" && gameState && typeof gameState.sendEmoteNow === "function") {
							gameState.sendEmoteNow(Emotes.Dance);
						}
						break;
					case "hearts":
						triggerHearts();
						break;
					case "pet":
					case "pat":
						triggerPetSequence();
						break;
					case "pets":
					case "petmanager":
						if (window.spkmodPetsSystemEnabled === false) {
							chatLog(t("petsSystemDisabledToast") || "🐾 Pets System is disabled. Enable it in Settings (under Cinema).");
						} else if (typeof window.spkmodTogglePetsModal === "function") {
							window.spkmodTogglePetsModal();
						}
						break;
					case "petequip":
						if (window.spkmodPetsSystemEnabled === false) {
							chatLog(t("petsSystemDisabledToast") || "🐾 Pets System is disabled. Enable it in Settings (under Cinema).");
						} else if (window.spkmodPets && typeof window.spkmodPets.equip === "function") {
							window.spkmodPets.equip(cmd[1]);
						}
						break;
					case "pettalk":
						if (window.spkmodPetsSystemEnabled === false) {
							chatLog(t("petsSystemDisabledToast") || "🐾 Pets System is disabled. Enable it in Settings (under Cinema).");
						} else if (window.spkmodPets && typeof window.spkmodPets.talk === "function") {
							window.spkmodPets.talk(cmd.slice(1).join(" ") || undefined);
						}
						break;
					case "petdance":
						if (window.spkmodPetsSystemEnabled === false) {
							chatLog(t("petsSystemDisabledToast") || "🐾 Pets System is disabled. Enable it in Settings (under Cinema).");
						} else if (window.spkmodPets && typeof window.spkmodPets.dance === "function") {
							window.spkmodPets.dance(parseFloat(cmd[1]) || 8);
						}
						break;
					case "unlockall": {
						const myName = (typeof gameState !== "undefined" && (gameState.myPlayerName || gameState.myStat?.name))
							|| document.querySelector(".sr-player-card__name")?.innerText?.trim() || "";
						if (typeof spkmodIsVipUser !== "function" || !spkmodIsVipUser(myName)) {
							chatLog("❌ You do not have permission to use !unlockall.");
						} else {
							if (window.spkmodPets && typeof window.spkmodPets.unlockAll === "function") window.spkmodPets.unlockAll(true, true);
							if (window.spkmodSkins && typeof window.spkmodSkins.unlockAll === "function") window.spkmodSkins.unlockAll(true, true);
							if (window.spkmodCartSkins && typeof window.spkmodCartSkins.unlockAll === "function") window.spkmodCartSkins.unlockAll(true, true);
							if (window.spkmodVehicles && typeof window.spkmodVehicles.unlockAll === "function") window.spkmodVehicles.unlockAll(true, true);
							if (window.spkmodSparks && typeof window.spkmodSparks.unlockAll === "function") window.spkmodSparks.unlockAll(true, true);
							if (window.spkmodProps && typeof window.spkmodProps.unlockAll === "function") window.spkmodProps.unlockAll(true, true);
							chatLog("🔓 [Test Mode] All Pets, Skins, Cart Skins, Vehicles, Spark FX & 3D Props unlocked locally (testing only — will NOT broadcast to other players). Use !lockall to restore.");
						}
						break;
					}
					case "lockall": {
						if (window.spkmodPets && typeof window.spkmodPets.unlockAll === "function") window.spkmodPets.unlockAll(false, true);
						if (window.spkmodSkins && typeof window.spkmodSkins.unlockAll === "function") window.spkmodSkins.unlockAll(false, true);
						if (window.spkmodCartSkins && typeof window.spkmodCartSkins.unlockAll === "function") window.spkmodCartSkins.unlockAll(false, true);
						if (window.spkmodVehicles && typeof window.spkmodVehicles.unlockAll === "function") window.spkmodVehicles.unlockAll(false, true);
						if (window.spkmodSparks && typeof window.spkmodSparks.unlockAll === "function") window.spkmodSparks.unlockAll(false, true);
						if (window.spkmodProps && typeof window.spkmodProps.unlockAll === "function") window.spkmodProps.unlockAll(false, true);
						chatLog("🔒 [Test Mode] Normal level requirements & multiplayer broadcasting restored for all Pets, Skins, Cart Skins, Vehicles, Spark FX & 3D Props.");
						break;
					}
					case "skins":
					case "skin":
					case "wardrobe":
						if (window.spkmodSkinsSystemEnabled === false) {
							chatLog(t("skinsSystemDisabledToast") || "👕 Skins System is disabled. Enable it in Settings (under Pets).");
						} else if (typeof window.spkmodToggleSkinsModal === "function") {
							window.spkmodToggleSkinsModal();
						}
						break;
					case "skinequip":
						if (window.spkmodSkinsSystemEnabled === false) {
							chatLog(t("skinsSystemDisabledToast") || "👕 Skins System is disabled. Enable it in Settings (under Pets).");
						} else if (window.spkmodSkins && typeof window.spkmodSkins.equip === "function") {
							window.spkmodSkins.equip(cmd[1]);
						}
						break;
					case "skinwidth":
					case "width":
						if (window.spkmodSkinsSystemEnabled === false) {
							chatLog(t("skinsSystemDisabledToast") || "👕 Skins System is disabled. Enable it in Settings (under Pets).");
						} else if (window.spkmodSkins && typeof window.spkmodSkins.setWidth === "function") {
							window.spkmodSkins.setWidth(cmd[1] || "normal");
						}
						break;
					case "joayo":
					case "chowayo":
						if (typeof gameState !== "undefined" && gameState && typeof gameState.sendEmoteNow === "function") {
							gameState.sendEmoteNow(Emotes.MinigameJoayo);
						}
						break;
					case "cook":
					case "kitchen":
						const cookType = (cmd[1] || "chop").toLowerCase();
						if (cookType === "stop" || cookType === "off") {
							if (window.spkmodStopCooking) window.spkmodStopCooking();
						} else {
							if (window.spkmodStartCooking) window.spkmodStartCooking(cookType);
						}
						break;
					case "cart":
					case "cartskins":
					case "cartskin":
						if (cmd[1]) {
							if (window.spkmodCartSkins?.equip) window.spkmodCartSkins.equip(cmd[1]);
						} else if (typeof window.spkmodToggleCartSkinsModal === "function") {
							window.spkmodToggleCartSkinsModal();
						}
						break;
					case "vehicles":
					case "vehicle":
					case "car":
					case "cars":
						if (cmd[1]) {
							const vSub = cmd[1].toLowerCase();
							if (vSub === "off" || vSub === "stop" || vSub === "none" || vSub === "exit") {
								if (window.spkmodVehicles?.unequip) window.spkmodVehicles.unequip();
							} else if (window.spkmodVehicles?.equip) {
								window.spkmodVehicles.equip(vSub);
							}
						} else if (typeof window.spkmodToggleVehiclesModal === "function") {
							window.spkmodToggleVehiclesModal();
						}
						break;
					case "box":
					case "mgs":
						if (window.spkmodVehicles) {
							if (window.spkmodVehicleSettings?.equippedId === "mgs_box") {
								window.spkmodVehicles.unequip();
							} else {
								window.spkmodVehicles.equip("mgs_box");
							}
						}
						break;
					case "checkupdate":
					case "modupdate": {
						const sub = (cmd[1] || "").toLowerCase();
						if (sub === "preview" || sub === "test") {
							const myName = (typeof gameState !== "undefined" && (gameState.myPlayerName || gameState.myStat?.name))
								|| document.querySelector(".sr-player-card__name")?.innerText?.trim() || "";
							if (typeof spkmodIsVipUser === "function" && spkmodIsVipUser(myName) && window.spkmodUpdateChecker?.showAlert) {
								const previewMode = (cmd[2] || "").toLowerCase();
								const previewAutoReload = !(previewMode === "manual" || previewMode === "optional" || previewMode === "off" || previewMode === "false");
								window.spkmodUpdateChecker.showAlert({ build: "preview", protocol: window.SPKMOD_PROTOCOL_VERSION || 2, autoReload: previewAutoReload });
							}
						} else if (window.spkmodUpdateChecker?.checkNow) {
							window.spkmodUpdateChecker.checkNow("manual");
						}
						break;
					}
					case "sparks":
					case "spark":
						if (cmd[1]) {
							const spSub = cmd[1].toLowerCase();
							if (spSub === "off" || spSub === "stop") {
								if (window.spkmodSparks?.unequip) window.spkmodSparks.unequip();
							} else if (window.spkmodSparks?.equip) {
								window.spkmodSparks.equip(spSub);
							}
						} else if (typeof window.spkmodToggleSparksModal === "function") {
							window.spkmodToggleSparksModal();
						}
						break;
					case "trail":
						const trailSub = (cmd[1] || "").toLowerCase();
						if (trailSub === "off" || trailSub === "stop") {
							if (window.spkmodToggleStepTrail) window.spkmodToggleStepTrail(false);
						} else if (trailSub) {
							if (window.spkmodSetTrailType) window.spkmodSetTrailType(trailSub);
						} else {
							if (typeof window.spkmodToggleSparksModal === "function") window.spkmodToggleSparksModal();
							else if (window.spkmodToggleStepTrail) window.spkmodToggleStepTrail();
						}
						break;
					case "burst":
					case "starburst":
						if (cmd[1] && (cmd[1].toLowerCase() === "spam" || cmd[1].toLowerCase() === "loop" || cmd[1].toLowerCase() === "fast")) {
							if (window.spkmodToggleBurstSpam) window.spkmodToggleBurstSpam();
						} else {
							if (window.spkmodBurstTrail) window.spkmodBurstTrail();
						}
						break;
					case "copter":
					case "hat":
						const copterScope = (cmd[1] || "self").toLowerCase();
						if (window.spkmodToggleCopterHat) window.spkmodToggleCopterHat(copterScope);
						break;
					case "spelldance":
						if (window.spkmodPlaySpellDance) window.spkmodPlaySpellDance();
						break;
					case "gather":
						if (window.spkmodPlayGather) window.spkmodPlayGather();
						break;
					case "announce": {
						const myNameAnn = String(
							(typeof gameState !== "undefined" && (gameState.myPlayerName || gameState.myStat?.name))
							|| document.querySelector(".sr-player-card__name")?.innerText?.trim()
							|| (typeof localStorage !== "undefined" ? localStorage.getItem("spkmod-last-player-name") : "")
							|| ""
						).trim();
						if (myNameAnn.toLowerCase() !== "glas") {
							chatLog("Permission denied.");
							return;
						}
						const announceMsg = trimmedMsg.slice(cmd[0].length + 1).trim();
						if (!announceMsg) {
							chatLog("Usage: /announce <message>");
							return;
						}
						const sendFn = window.spkmodSocialHub?.broadcastGlasAnnouncement;
						if (typeof sendFn !== "function") {
							chatLog("Failed to send announcement.");
							return;
						}
						Promise.resolve(sendFn(announceMsg)).then((res) => {
							if (res === true || (res && res.ok)) {
								chatLog("📣 Announcement sent!");
							} else {
								chatLog(`Failed to send announcement${res?.error ? ": " + res.error : "."}`);
							}
						}).catch(() => chatLog("Failed to send announcement."));
						break;
					}
					case "titlemgr":
					case "titles": {
						const myNameTm = String(
							(typeof gameState !== "undefined" && (gameState.myPlayerName || gameState.myStat?.name))
							|| document.querySelector(".sr-player-card__name")?.innerText?.trim()
							|| (typeof localStorage !== "undefined" ? localStorage.getItem("spkmod-last-player-name") : "")
							|| ""
						).trim();
						if (myNameTm.toLowerCase() !== "glas") {
							chatLog("Permission denied.");
							return;
						}
						if (typeof window.spkmodOpenTitleManager === "function") {
							window.spkmodOpenTitleManager(cmd[1] || "");
						} else {
							chatLog("Title Manager not loaded.");
						}
						break;
					}
					case "granttitle": {
						const myNameGt = String(
							(typeof gameState !== "undefined" && (gameState.myPlayerName || gameState.myStat?.name))
							|| document.querySelector(".sr-player-card__name")?.innerText?.trim()
							|| (typeof localStorage !== "undefined" ? localStorage.getItem("spkmod-last-player-name") : "")
							|| ""
						).trim();
						if (myNameGt.toLowerCase() !== "glas") {
							chatLog("Permission denied.");
							return;
						}
						const targetPlayer = String(cmd[1] || "").trim();
						const rest = trimmedMsg.slice(cmd[0].length + 1).trim().slice(targetPlayer.length).trim();
						if (!targetPlayer || !rest) {
							chatLog("Usage: /granttitle <player> <presetId | custom:<icon> <Title>>");
							return;
						}
						const fn = window.spkmodGrantSpecialTitle;
						if (typeof fn !== "function") {
							chatLog("Title system not loaded.");
							return;
						}
						let payload;
						if (rest.toLowerCase().startsWith("custom:")) {
							const body = rest.slice(7).trim();
							const sp = body.indexOf(" ");
							const icon = sp > 0 ? body.slice(0, sp).trim() : "";
							const label = sp > 0 ? body.slice(sp + 1).trim() : body;
							payload = { id: "", icon, label };
						} else {
							payload = rest.split(/\s+/)[0];
						}
						Promise.resolve(fn(targetPlayer, payload, { announce: true })).then((res) => {
							if (res && res.ok) {
								chatLog(`👑 Granted title to ${res.data?.targetUsername || targetPlayer}!`);
							} else {
								chatLog(`Failed to grant title${res?.error ? ": " + res.error : "."}`);
							}
						}).catch(() => chatLog("Failed to grant title."));
						break;
					}
					case "revoketitle": {
						const myNameRt = String(
							(typeof gameState !== "undefined" && (gameState.myPlayerName || gameState.myStat?.name))
							|| document.querySelector(".sr-player-card__name")?.innerText?.trim()
							|| (typeof localStorage !== "undefined" ? localStorage.getItem("spkmod-last-player-name") : "")
							|| ""
						).trim();
						if (myNameRt.toLowerCase() !== "glas") {
							chatLog("Permission denied.");
							return;
						}
						const targetPlayer = String(cmd[1] || "").trim();
						const titleRef = trimmedMsg.slice(cmd[0].length + 1).trim().slice(targetPlayer.length).trim();
						if (!targetPlayer || !titleRef) {
							chatLog("Usage: /revoketitle <player> <presetId | Title>");
							return;
						}
						const fn = window.spkmodRevokeSpecialTitle;
						if (typeof fn !== "function") {
							chatLog("Title system not loaded.");
							return;
						}
						Promise.resolve(fn(targetPlayer, titleRef)).then((res) => {
							if (res && res.ok) {
								chatLog(`🗑️ Revoked "${titleRef}" from ${res.data?.targetUsername || targetPlayer}.`);
							} else {
								chatLog(`Failed to revoke title${res?.error ? ": " + res.error : "."}`);
							}
						}).catch(() => chatLog("Failed to revoke title."));
						break;
					}
					case "listtitles": {
						const myNameLt = String(
							(typeof gameState !== "undefined" && (gameState.myPlayerName || gameState.myStat?.name))
							|| document.querySelector(".sr-player-card__name")?.innerText?.trim()
							|| (typeof localStorage !== "undefined" ? localStorage.getItem("spkmod-last-player-name") : "")
							|| ""
						).trim();
						if (myNameLt.toLowerCase() !== "glas") {
							chatLog("Permission denied.");
							return;
						}
						const targetPlayer = String(cmd[1] || "").trim();
						if (!targetPlayer) {
							const presets = window.spkmodSpecialTitlePresets || [];
							chatLog("Presets: " + presets.map(p => `${p.id} (${p.icon} ${p.label})`).join(", "));
							return;
						}
						const fn = window.spkmodListSpecialTitles;
						if (typeof fn !== "function") {
							chatLog("Title system not loaded.");
							return;
						}
						Promise.resolve(fn(targetPlayer)).then((res) => {
							if (res && res.ok) {
								const list = res.data?.grantedTitles || [];
								chatLog(`${res.data?.targetUsername || targetPlayer}: ` + (list.length ? list.map(t => `${t.icon || ""} ${t.label} [${t.id}]`).join(", ") : "none"));
							} else {
								chatLog(`Failed to list titles${res?.error ? ": " + res.error : "."}`);
							}
						}).catch(() => chatLog("Failed to list titles."));
						break;
					}
					case "clearstage":
						if (String(gameState.myPlayerName || "").toLowerCase() !== "glas") {
							chatLog("Permission denied.");
							return;
						}
						if (window.spkmodSocialHub?.broadcastGlasStageClear?.("*")) {
							chatLog("🎸 Cleared AFK/other players from the Concert Stage!");
						} else {
							chatLog("Failed to clear stage.");
						}
						break;
					case "stagekick":
						if (String(gameState.myPlayerName || "").toLowerCase() !== "glas") {
							chatLog("Permission denied.");
							return;
						}
						const kickTarget = trimmedMsg.slice(cmd[0].length + 1).trim();
						if (!kickTarget) {
							chatLog("Usage: /stagekick <playerName>");
							return;
						}
						if (window.spkmodSocialHub?.broadcastGlasStageClear?.(kickTarget)) {
							chatLog("🎸 Kicked " + kickTarget + " from the Concert Stage!");
						} else {
							chatLog("Failed to kick player from stage.");
						}
						break;
					case "stagesolo":
					case "stagedebug":
					case "stagebypass": {
						if (String(gameState.myPlayerName || "").toLowerCase() !== "glas") {
							chatLog("Permission denied.");
							return;
						}
						const modeArg = String(cmd[1] || "").trim().toLowerCase();
						let soloOn = false;
						if (modeArg === "on" || modeArg === "1" || modeArg === "true") {
							soloOn = !!window.spkmodConcertStage?.setGlasSoloDebug?.(true);
						} else if (modeArg === "off" || modeArg === "0" || modeArg === "false") {
							soloOn = !!window.spkmodConcertStage?.setGlasSoloDebug?.(false);
						} else {
							soloOn = !!window.spkmodConcertStage?.toggleGlasSoloDebug?.();
						}
						chatLog(soloOn
							? "🎸 [Debug] Solo Concert Stage mode: ON (party, occupied-stage, and idle checks bypassed)."
							: "🎸 [Debug] Solo Concert Stage mode: OFF.");
						break;
					}
					case "glasdebug":
					case "debugpanel": {
						if (String(gameState.myPlayerName || "").toLowerCase() !== "glas") {
							chatLog("Permission denied.");
							return;
						}
						const open = !!window.spkmodConcertStage?.toggleGlasDebugPanel?.();
						chatLog(`🛠 Glas Debug Panel: ${open ? "ON" : "OFF"}`);
						break;
					}
					case "uiscale":
						const newScale = parseFloat(cmd[1]);
						if (!isNaN(newScale) && newScale >= 0.5 && newScale <= 2) {
							lunGameUiScale = newScale;
							if (window.localStorage) localStorage.setItem("spkmod-uiscale", newScale);
							const appEl = document.getElementById("app");
							if (appEl) appEl.style.zoom = ""; // Clear old buggy zoom
							if (typeof updateDynamicStyles === "function") updateDynamicStyles();
							if (lunPanelElements.gameUiScaleSlider) lunPanelElements.gameUiScaleSlider.value = newScale;
							chatLog("Game UI scale set to " + newScale);
						} else {
							chatLog("Usage: /uiscale [0.5 - 2.0] (Current: " + (lunGameUiScale || 1) + ")");
						}
						break;
					case "zoom":
						if (typeof isPvpSiegeMinigameActive === "function" && isPvpSiegeMinigameActive()) {
							chatLog("Zoom is disabled during Siege Battle.");
							break;
						}
						if (!cmd[1]) {
							chatLog(t("zoomUsage1Msg"));
							chatLog(t("zoomUsage2Msg"));
							return;
						}
						let reqZoom = Number.parseInt(cmd[1], 10) || 12;
						if ((typeof isHideSeekMinigameActive === "function" && isHideSeekMinigameActive()) || (typeof isPvpSiegeMinigameActive === "function" && isPvpSiegeMinigameActive())) {
							reqZoom = Math.min(LUN_VANILLA_MAX_ZOOM, Math.max(3, reqZoom));
						}
						chatLog(t("zoomSetMsg", gameState.cameraController.cameraZoomDistance = reqZoom));
						if (typeof updateZoomButtonText === "function") updateZoomButtonText();
						break;
					case "fppitch":
						const newPitch = parseFloat(cmd[1]);
						if (!isNaN(newPitch)) {
							lunFirstPersonPitch = newPitch;
							if (window.localStorage) localStorage.setItem("spkmod-fp-pitch", lunFirstPersonPitch);
							chatLog(t("fpPitchSetMsg", lunFirstPersonPitch));
						} else {
							chatLog(t("fpPitchUsageMsg", lunFirstPersonPitch));
						}
						break;
					case "ritual":
						toggleRitual();
						break;
					case "autojump":
						if (lunPanelElements.autoJumpBtn) lunPanelElements.autoJumpBtn.click();
						break;
					case "autohearts":
						if (lunPanelElements.autoHeartsBtn) lunPanelElements.autoHeartsBtn.click();
						break;
					case "firstperson":
					case "fp":
						if (typeof isPvpSiegeMinigameActive === "function" && isPvpSiegeMinigameActive()) {
							chatLog("First Person is disabled during Siege Battle.");
							break;
						}
						if (lunPanelElements.firstPersonBtn) lunPanelElements.firstPersonBtn.click();
						break;
					case "camlock":
						if (lunPanelElements.lockCameraBtn) lunPanelElements.lockCameraBtn.click();
						break;
					case "viewclip":
						if (lunPanelElements.viewClipBtn) lunPanelElements.viewClipBtn.click();
						break;
					case "turntocam":
					case "turn":
						if (lunPanelElements.turnToCameraBtn) lunPanelElements.turnToCameraBtn.click();
						break;
					case "moonwalk":
						if (document.getElementById("spkmod-moonwalk-main-btn")) document.getElementById("spkmod-moonwalk-main-btn").click();
						break;
					case "hypershake":
						if (lunPanelElements.hyperShakeBtn) lunPanelElements.hyperShakeBtn.click();
						break;
					case "beyblade":
						if (document.getElementById("spkmod-beyblade-main-btn")) document.getElementById("spkmod-beyblade-main-btn").click();
						break;
					case "reversebeyblade":
						if (document.getElementById("spkmod-reversebeyblade-main-btn")) document.getElementById("spkmod-reversebeyblade-main-btn").click();
						break;
					case "speed":
						if (cmd[1]) {
							const speed = parseInt(cmd[1], 10);
							if (!isNaN(speed) && speed >= 1 && speed <= 10) {
								window.BeyBladeSpeed = speed;
								if (window.localStorage) localStorage.setItem("spkmod-beyblade-speed", speed);
								if (lunPanelElements.speedValue) setText(lunPanelElements.speedValue, "x" + speed);
								updateBeyBladeButtonText();
								updateReverseBeyBladeButtonText();
								chatLog(t("speedSetMsg", speed));
							} else {
								chatLog(t("speedInvalidMsg"));
							}
						} else {
							chatLog(t("speedUsageMsg"));
						}
						break;
					case "team":
					case "soccer":
					case "jersey":
						if (!cmd[1]) {
							chatLog("Usage: /team [red|blue|none] [name|all]");
							return;
						}
						if (typeof window.spkmodSetTeam === "function") {
							window.spkmodSetTeam(cmd[1], cmd.slice(2).join(" "));
						}
						break;
					case "red":
						if (typeof window.spkmodSetTeam === "function") {
							window.spkmodSetTeam(1, cmd.slice(1).join(" "));
						}
						break;
					case "blue":
						if (typeof window.spkmodSetTeam === "function") {
							window.spkmodSetTeam(2, cmd.slice(1).join(" "));
						}
						break;
					case "none":
					case "noteam":
						if (typeof window.spkmodSetTeam === "function") {
							window.spkmodSetTeam(0, cmd.slice(1).join(" "));
						}
						break;
					case "color":
					case "dye":
						if (!cmd[1]) {
							chatLog("Usage: /color [hex|name] (e.g. /color #ff2a4b or /color crimson, blue, emerald, gold, purple, pink, cyan, orange, mint, amber, pearl, obsidian, magenta, ice, sepia, lavender, lime, indigo)");
							return;
						}
						{
							const colorPresets = {
								crimson: "#ff2a4b", red: "#ff2a4b",
								blue: "#2563eb", royal: "#2563eb",
								emerald: "#10b981", green: "#10b981",
								gold: "#facc15", yellow: "#facc15",
								purple: "#8b5cf6", violet: "#8b5cf6",
								pink: "#ec4899", hotpink: "#ec4899",
								cyan: "#06b6d4", teal: "#06b6d4",
								orange: "#f97316",
								mint: "#14b8a6",
								amber: "#d97706",
								pearl: "#ffffff", white: "#ffffff",
								obsidian: "#18181b", black: "#18181b",
								magenta: "#f43f5e",
								ice: "#38bdf8",
								sepia: "#b45309",
								lavender: "#a78bfa",
								lime: "#84cc16",
								indigo: "#4f46e5"
							};
							const cKey = cmd[1].toLowerCase().replace(/^#/, "");
							const targetColor = colorPresets[cKey] || (cmd[1].startsWith("#") ? cmd[1] : "#" + cmd[1]);
							if (typeof window.spkmodApplyAvatarColor === "function") {
								window.spkmodApplyAvatarColor(targetColor);
							}
						}
						break;
					case "rainbow":
						if (typeof window.spkmodStartRainbowWave === "function") {
							let rainbowMode = false;
							let parsedSpeed = null;
							for (let i = 1; i < cmd.length; i++) {
								const arg = (cmd[i] || "").toLowerCase().trim();
								if (arg === "all" || arg === "*") {
									rainbowMode = true;
								} else if (arg === "random" || arg === "rand" || arg === "desync" || arg === "chaos") {
									rainbowMode = "random";
								} else if (arg === "me" || arg === "self") {
									rainbowMode = false;
								} else {
									const num = parseFloat(arg);
									if (!isNaN(num) && num > 0) {
										parsedSpeed = num;
									}
								}
							}
							if (parsedSpeed !== null) {
								window.spkmodRainbowSpeed = parsedSpeed;
								if (window.localStorage) localStorage.setItem("spkmod-rainbow-speed", parsedSpeed);
								if (typeof updateLocalEditsUI === "function") updateLocalEditsUI();
							}
							window.spkmodStartRainbowWave(rainbowMode);
						}
						break;
					case "shadow":
					case "void":
						if (typeof window.spkmodApplyShadowMode === "function") {
							window.spkmodApplyShadowMode();
						}
						break;
					case "badapple":
					case "apple":
						if (typeof window.spkmodToggleBadAppleMode === "function") {
							window.spkmodToggleBadAppleMode();
						} else if (typeof window.spkmodApplyBadAppleMode === "function") {
							window.spkmodApplyBadAppleMode();
						}
						break;
					case "drop":
					case "dropping":
						if (typeof window.spkmodToggleDropping === "function") {
							window.spkmodToggleDropping();
						}
						break;
					case "heartdrop":
					case "heartsdrop":
						if (typeof window.spkmodToggleHeartDropping === "function") {
							window.spkmodToggleHeartDropping();
						}
						break;
					case "resetcolor":
					case "cleardye":
						if (typeof window.spkmodResetAvatarColors === "function") {
							window.spkmodResetAvatarColors();
						}
						break;
					case "night":
					case "nightmode":
						{
							const arg = (cmd[1] || "").toLowerCase().trim();
							if (arg === "on" || arg === "1" || arg === "true") {
								spkmodSetNightMode(true);
								chatLog("🌙 Native Night Mode: ON");
							} else if (arg === "off" || arg === "0" || arg === "false") {
								spkmodSetNightMode(false);
								chatLog("☀️ Native Night Mode: OFF");
							} else {
								spkmodToggleNightMode();
							}
						}
						break;
					default:
						chatLog(t("unknownCmdMsg", cmd[0]));
						chatLog(t("availableCmdsMsg"));
						break;
				}
				return;
			}

			if (typeof msg === "string" && msg.startsWith(".")) {
				const match = msg.match(/^\.([a-zA-Z\-]+)(?::|\s+)(.+)$/s);
				if (match) {
					const prefix = match[1].toLowerCase();
					const targetLang = lunOutgoingLangPrefixes[prefix];
					if (targetLang) {
						const sourceText = match[2].trim();
						if (!sourceText) return;
						const sourceLang = getEffectiveSourceLang(sourceText);
						if (sourceLang === targetLang) {
							return sendToServer(sourceText);
						}
						// Mark chat activity immediately so queued pet triggers wait while translation is in-flight
						notifyPlayerChatSend(sourceText, "typing");
						translateChatText(sourceText, sourceLang, targetLang).then(translated => {
							if (translated && translated.trim()) {
								sendToServer(translated.trim());
							} else {
								chatLog(t("outgoingTranslateFailed", sourceText));
								sendToServer(sourceText);
							}
						}).catch(err => {
							console.warn("[SpeakiMod+] Outgoing translation error:", err);
							chatLog(t("outgoingTranslateFailed", sourceText));
							sendToServer(sourceText);
						});
						return;
					}
				}
			}

			return sendToServer(msg);
		};
		gameState.__speakiTrySendChatHooked = true;
	}

	if (typeof gameState.handleChatRejected === "function" && !gameState.__speakiChatRejectedHooked) {
		const origHandleChatRejected = gameState.handleChatRejected.bind(gameState);
		gameState.handleChatRejected = (e) => {
			const suppressSystemMsg = typeof window.spkmodOnChatRejected === "function"
				? window.spkmodOnChatRejected(e)
				: false;
			if (suppressSystemMsg) return;
			return origHandleChatRejected(e);
		};
		gameState.__speakiChatRejectedHooked = true;
	}

	if (gameState.chatBox && typeof gameState.chatBox.append === "function" && !gameState.chatBox.__speakiAppendHooked) {
		const origChatBoxAppend = gameState.chatBox.append.bind(gameState.chatBox);
		window.__speakiOrigChatBoxAppend = origChatBoxAppend;
		hkChatBoxAppend = origChatBoxAppend;
		gameState.chatBox.append = (id, name, msg) => {
			const scrollEl = updateChatScrollTracking();
			const wasAtBottom = !lunChatUserScrolledUp && (!scrollEl || (scrollEl.scrollHeight - scrollEl.scrollTop - scrollEl.clientHeight <= 45));

			// Intercept Anniversary event commands
			const rawMsg = (msg || "").trim();
			const lowerRawMsg = rawMsg.toLowerCase();
			if (/^:(?:m|pet)_[a-zA-Z0-9_-]+:$/i.test(rawMsg)) {
				const syncHandler = window.spkmodHandleIncomingModSync || window.spkmodHandleIncomingPetTrigger;
				if (typeof syncHandler === "function") {
					syncHandler(id, name, rawMsg);
				}
				return;
			}
			if (/^:car_[a-zA-Z0-9_-]+:$/i.test(rawMsg)) {
				if (typeof window.spkmodHandleIncomingCarTrigger === "function") {
					window.spkmodHandleIncomingCarTrigger(id, name, rawMsg);
				}
				return;
			}
			// Backup user-chat activity detection in case local chat bypassed trySendChat (e.g. minigame chat)
			if (rawMsg && id != null && id !== -1337 && id !== -1338 && gameState?.myPlayerId != null && String(id) === String(gameState.myPlayerId)) {
				window.__spkmodLastPlayerChatSentMs = Date.now();
				if (typeof window.spkmodNotifyUserChatActivity === "function") {
					window.spkmodNotifyUserChatActivity("echo");
				}
			}
			const isAniCommand = rawMsg.startsWith("!ani") || rawMsg.startsWith("/ani") || rawMsg.startsWith(":av") || rawMsg.startsWith(":ani") || lowerRawMsg === "!video" || lowerRawMsg.startsWith("!video ") || lowerRawMsg === "/video" || lowerRawMsg.startsWith("/video ");
			if (isAniCommand) {
				const isSenderVip = spkmodIsVipUser(name);
				if (!isSenderVip) return;
				spkmodHandleAnniversaryCommand(rawMsg, name);
				return;
			}

			if (rawMsg && id != null && id !== -1337 && id !== -1338 && typeof window.spkmodSpawnChatSticker === "function") {
				if (/^:[a-zA-Z0-9_+-]+:$/.test(rawMsg) && !/^:(?:m|pet|car)_|^:av|^:ani/i.test(rawMsg)) {
					const isMineSticker = gameState?.myPlayerId != null && String(id) === String(gameState.myPlayerId);
					window.spkmodSpawnChatSticker(name, isMineSticker, rawMsg, id);
				}
			}

			let filteredName = filterName(name);
			const filteredMsg = filterName(msg);

			const myName = (typeof gameState !== 'undefined' && (gameState.myPlayerName || gameState.myStat?.name)) || document.querySelector('.sr-player-card__name')?.innerText?.trim() || "";
			let isMention = false;
			if (myName && filteredMsg && id !== -1337 && id !== -1338) {
				const escapedName = myName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
				// Use unicode aware boundaries (no letter/number before or after)
				const mentionRegex = new RegExp(`(?<![\\p{L}\\p{N}_])${escapedName}(?![\\p{L}\\p{N}_])`, 'iu');
				if (mentionRegex.test(filteredMsg)) {
					isMention = true;
					if (lunMentionAlertEnabled) chatLog(t("mentionAlertMsg", filteredName, filteredMsg));
					if (typeof lunMentionPingEnabled !== 'undefined' && lunMentionPingEnabled) {
						if (typeof playPingSound === 'function') playPingSound();
					}
				}
			}

			const assignedMsgColor = (id !== -1337 && id !== -1338 && filteredMsg && filteredMsg.trim())
				? resolveChatMessageColor(id, name)
				: null;

			if (filteredMsg && filteredMsg.trim()) {
				observeNextChatNode(filteredMsg, (bodyText, rowNode) => {
					if (isMention) {
						rowNode.classList.add("spkmod-mention-line");
					}

					if (lunGmChatHighlightEnabled && name && name.trim().toUpperCase() === "GMDT") {
						bodyText.classList.add("spkmod-gmdt-line");
					}

					const spkmodAllEmojis = {...(typeof lunCustomEmojis !== "undefined" ? lunCustomEmojis : {}), ...(typeof lunTrickcalEmojis !== "undefined" ? lunTrickcalEmojis : {}), ...(typeof lunTrickcal2Emojis !== "undefined" ? lunTrickcal2Emojis : {}), ...(typeof lunTrickcal3Emojis !== "undefined" ? lunTrickcal3Emojis : {}), ...(typeof lunTrickcal4Emojis !== "undefined" ? lunTrickcal4Emojis : {}), ...(typeof lunTrickcal5Emojis !== "undefined" ? lunTrickcal5Emojis : {})};
					if (Object.keys(spkmodAllEmojis).length > 0) {
						let html = bodyText.innerHTML;
						let changed = false;
						for (const [ename, eurl] of Object.entries(spkmodAllEmojis)) {
							const tag = ":" + ename + ":";
							if (html.includes(tag)) {
								html = html.split(tag).join(`<span class="spkmod-custom-emoji" data-name="${ename}" data-url="${eurl}" title="${tag}"><img src="${eurl}" style="height: 1.6em; vertical-align: middle; padding: 0 1px; display: inline-block;" loading="lazy" onerror="this.onerror=null; this.style.opacity='0.4';"></span>`);
								changed = true;
							}
						}
						if (changed) bodyText.innerHTML = html;
					}

					if (id !== -1337 && id !== -1338) {
						if (assignedMsgColor) {
							bodyText.style.setProperty("--spkmod-msg-color", assignedMsgColor);
							bodyText.classList.add("spkmod-colored-msg-el");
						}
						bodyText.classList.add("spkmod-clickable-line");
						bodyText.title = t("clickToTranslateTooltip");
						bodyText.addEventListener("click", (e) => {
							const emojiEl = e.target.closest('.spkmod-custom-emoji');
							if (emojiEl) {
								e.stopPropagation();
								e.preventDefault();
								const tag = emojiEl.getAttribute('title');
								if (tag && typeof insertEmojiIntoChat === 'function') {
									insertEmojiIntoChat(tag);
								}
							} else {
								forceTranslateMessage(name, filteredMsg, assignedMsgColor);
							}
						});
						
						const rowEl = (rowNode && rowNode.closest?.(".sr-chatbox__row")) || bodyText.closest?.(".sr-chatbox__row") || rowNode;
						const senderEl = rowEl?.classList?.contains("sr-chatbox__sender") ? rowEl : rowEl?.querySelector?.(".sr-chatbox__sender");
						if (senderEl) {
							if (lunGmChatHighlightEnabled && name && name.trim().toUpperCase() === "GMDT") {
								senderEl.classList.add("spkmod-gm-sender");
							} else if (typeof lunPartyChatHighlightEnabled !== "undefined" && lunPartyChatHighlightEnabled && isPartyMemberChatSpeaker(id, name)) {
								senderEl.classList.add("spkmod-party-sender");
							} else if (lunFriendChatHighlightEnabled && name && lunFriendNicknames.has(name.trim().toLowerCase())) {
								senderEl.classList.add("spkmod-friend-sender");
							}
							if (assignedMsgColor) {
								senderEl.style.setProperty("--spkmod-msg-color", assignedMsgColor);
								senderEl.classList.add("spkmod-colored-msg-el");
							}
							let currentText = senderEl.innerText;
							
							if (lunChatTimestampsEnabled) {
								const d = new Date();
								const ts = `[${d.getHours().toString().padStart(2, '0')}:${d.getMinutes().toString().padStart(2, '0')}] `;
								currentText = ts + currentText;
							}

							senderEl.innerText = currentText;
						}
					}
					if (wasAtBottom && !lunChatUserScrolledUp && scrollEl) {
						scrollEl.scrollTop = scrollEl.scrollHeight;
					}
				});
			}

			const result = origChatBoxAppend(id, filteredName, filteredMsg);

			if (wasAtBottom && scrollEl) {
				requestAnimationFrame(() => {
					if (!lunChatUserScrolledUp && scrollEl) {
						scrollEl.scrollTop = scrollEl.scrollHeight;
					}
				});
			}

			maybeTranslateChatMessage(id, name, filteredMsg, assignedMsgColor);
			return result;
		};
		gameState.chatBox.__speakiAppendHooked = true;
	}

	hookBlockedUserVoice();
	hookRemotePlayersOnce();
	if (typeof window.hookRemotePlayerRebuildIsolation === "function") window.hookRemotePlayerRebuildIsolation();
	if (typeof window.spkmodSanitizeRemotePlayers === "function") window.spkmodSanitizeRemotePlayers();
	if (typeof refreshI18n === "function") refreshI18n();
	if (window.spkmodDebug) spkmodDebug.log("In-game GameState hooks successfully installed.");
	return true;
}

window.hookGameStateOnce = hookGameStateOnce;
hookGameStateOnce();

function appendColoredChatLine(id, name, text, customColor) {
	const scrollEl = updateChatScrollTracking();
	const wasAtBottom = !lunChatUserScrolledUp && (!scrollEl || (scrollEl.scrollHeight - scrollEl.scrollTop - scrollEl.clientHeight <= 45));

	observeNextChatNode(text, (bodyText, rowNode) => {
		bodyText.classList.add("spkmod-translated-line");
		if (customColor) {
			bodyText.style.setProperty("--spkmod-msg-color", customColor);
			bodyText.classList.add("spkmod-colored-msg-el");
			const rowEl = (rowNode && rowNode.closest?.(".sr-chatbox__row")) || bodyText.closest?.(".sr-chatbox__row") || rowNode;
			const senderEl = rowEl?.classList?.contains("sr-chatbox__sender") ? rowEl : rowEl?.querySelector?.(".sr-chatbox__sender");
			if (senderEl) {
				senderEl.style.setProperty("--spkmod-msg-color", customColor);
				senderEl.classList.add("spkmod-colored-msg-el");
			}
		}

		const spkmodAllEmojis = {...(typeof lunCustomEmojis !== "undefined" ? lunCustomEmojis : {}), ...(typeof lunTrickcalEmojis !== "undefined" ? lunTrickcalEmojis : {}), ...(typeof lunTrickcal2Emojis !== "undefined" ? lunTrickcal2Emojis : {}), ...(typeof lunTrickcal3Emojis !== "undefined" ? lunTrickcal3Emojis : {}), ...(typeof lunTrickcal4Emojis !== "undefined" ? lunTrickcal4Emojis : {}), ...(typeof lunTrickcal5Emojis !== "undefined" ? lunTrickcal5Emojis : {})};
		if (Object.keys(spkmodAllEmojis).length > 0) {
			let html = bodyText.innerHTML;
			let changed = false;
			for (const [ename, eurl] of Object.entries(spkmodAllEmojis)) {
				const tag = ":" + ename + ":";
				if (html.includes(tag)) {
					html = html.split(tag).join(`<span class="spkmod-custom-emoji" data-name="${ename}" data-url="${eurl}" title="${tag}"><img src="${eurl}" style="height: 1.6em; vertical-align: middle; padding: 0 1px; display: inline-block;" loading="lazy" onerror="this.onerror=null; this.style.opacity='0.4';"></span>`);
					changed = true;
				}
			}
			if (changed) bodyText.innerHTML = html;
		}

		if (wasAtBottom && !lunChatUserScrolledUp && scrollEl) {
			scrollEl.scrollTop = scrollEl.scrollHeight;
		}
	});

	hkChatBoxAppend(id, name, text);

	if (wasAtBottom && scrollEl) {
		requestAnimationFrame(() => {
			if (!lunChatUserScrolledUp && scrollEl) {
				scrollEl.scrollTop = scrollEl.scrollHeight;
			}
		});
	}
}

const lunTranslateSourceOptions = ["en", "ja", "ko", "zh-CN", "es", "fr", "de", "pt", "ru"];

function showTranslateSourcePicker(guess, onPick) {
	const existing = document.getElementById("spkmod-translate-picker");
	if (existing) existing.remove();

	const picker = buildElement("div", {
		id: "spkmod-translate-picker",
		style: `
			position: fixed; z-index: 2147483647;
			left: 50%; top: 50%; transform: translate(-50%, -50%);
			background: rgba(20,20,20,0.95); border: 1.5px solid #fff;
			border-radius: 8px; padding: 10px 14px; display: flex;
			flex-direction: column; gap: 8px; min-width: 200px;
		`
	}, [
		buildElement("span", {
			innerText: t("clickToTranslatePrompt"),
			style: "color: #fff; font-size: 11px; font-weight: bold;"
		}),
		buildElement("div", { style: "display: flex; flex-wrap: wrap; gap: 6px;" },
			lunTranslateSourceOptions.map(code => buildElement("button", {
				innerText: code,
				className: "spkmod-panel-btn-small",
				style: code === guess ? "outline: 2px solid #ffd54a;" : "",
				onclick: () => {
					picker.remove();
					onPick(code);
				}
			}))
		),
		buildElement("span", {
			innerText: "✕",
			style: "position: absolute; top: 4px; right: 8px; cursor: pointer; color: #aaa; font-size: 11px;",
			onclick: () => picker.remove()
		})
	]);

	document.body.appendChild(picker);
}

function forceTranslateMessage(name, msg, assignedColor) {
	const guess = guessSourceLang(msg);
	showTranslateSourcePicker(guess, source => {
		translateChatText(msg, source, lunTranslateTarget).then(translated => {
			if (!translated) {
				chatLog(t("translateFailedMsg"));
				return;
			}
			appendColoredChatLine(-1338, `↳ ${name}`, translated, assignedColor);
		});
	});
}

function hookRemotePlayersOnce() {
    if (typeof gameState === "undefined" || !gameState?.remotePlayers?.remotePlayers) return;

    const remoteStore = gameState.remotePlayers;
    const remoteMap = remoteStore.remotePlayers;

    if (!(remoteMap instanceof Map)) return;

    if (!remoteMap.__speakiHooked) {
        remoteMap.__speakiHooked = true;

        const originalSet = remoteMap.set.bind(remoteMap);
        const originalDelete = remoteMap.delete.bind(remoteMap);
        const originalClear = remoteMap.clear.bind(remoteMap);

        remoteMap.set = function(key, value) {
            if (value?.info && typeof value.info.name === "string") {
                value.info.name = filterName(value.info.name);
            }

            hookKnownBotPlayerEmotes(value);

            if (typeof window.spkmodSanitizeRemotePlayers === "function") {
                window.spkmodSanitizeRemotePlayers();
            }

            const result = originalSet(key, value);

            if (value) {
                value.__spkmodNametagManaged = true;
                hookNametagAvatarReplacement(value);

                if (value.avatar) hookAvatarLabel(value);

                applyPlayerNametagVisibility(value);
            }

            updateKnownBotVisibility();

            return result;
        };

        remoteMap.delete = function(key) {
            const result = originalDelete(key);

            if (result) updateKnownBotVisibility();

            return result;
        };

        remoteMap.clear = function() {
            const hadItems = this.size > 0;
            const result = originalClear();

            if (hadItems) updateKnownBotVisibility();

            return result;
        };

        remoteMap.forEach(v => {
            if (v?.info && typeof v.info.name === "string") {
                v.info.name = filterName(v.info.name);
            }

            if (!v) return;

            v.__spkmodNametagManaged = true;
            hookNametagAvatarReplacement(v);

            if (v.avatar) hookAvatarLabel(v);
        });

        refreshAllNametags();
        hookKnownBotHeartEmotes();
        hookKnownBotPlayerEmotesForAll();

        if (typeof window.hookRemotePlayerRebuildIsolation === "function") {
            window.hookRemotePlayerRebuildIsolation();
        }

        if (typeof window.spkmodSanitizeRemotePlayers === "function") {
            window.spkmodSanitizeRemotePlayers();
        }
    }

    if (!remoteStore.__spkmodApplyStatVisibilityHooked && typeof remoteStore.applyStat === "function") {
        const originalApplyStat = remoteStore.applyStat;

        remoteStore.applyStat = function(playerId, ...args) {
            const player = remoteMap.get(playerId);
            const oldName = player?.info?.name;
            const oldLevel = player?.info?.level;
            const result = originalApplyStat.call(this, playerId, ...args);

            if (player && (player.info?.name !== oldName || player.info?.level !== oldLevel)) {
                updateKnownBotVisibility();
            }

            return result;
        };

        remoteStore.__spkmodApplyStatVisibilityHooked = true;
    }

    spkmodHookVisibilityMap(gameState.remotePetRegistry?.pets);
    spkmodHookVisibilityMap(gameState.remoteDroneCoreRegistry?.drones);

    updateKnownBotVisibility();
}
hookRemotePlayersOnce();

setInterval(tick, 50);

const hudWindow = document.getElementById("spkmod-hud");
if (hudWindow) {
	const dragHandle = document.getElementById("spkmod-drag-btn");
	const footerHandle = document.getElementById("spkmod-footer");
	const headerRow = document.getElementById("spkmod-header-row");
	const headerBtn = document.getElementById("spkmod-header");
	const mainCard = document.getElementById("spkmod-main");
	makeDraggable(hudWindow, [hudWindow, mainCard, headerRow, headerBtn, dragHandle, footerHandle].filter(Boolean));
}

let lunLastFrameTime = performance.now();
lunCurrentFps = 0;
lunCurrentPing = "--";
let lunLastPingTime = performance.now() + 3000; // 3s initial delay on boot
let lunPingInFlight = false;
let lunPingBackoffUntil = 0;
const LUN_PING_INTERVAL_MS = 5000; // Sample every 5 seconds

function updatePingMeasurement(sampleMs) {
	if (typeof sampleMs !== 'number' || isNaN(sampleMs) || sampleMs <= 0) return;
	const rounded = Math.round(sampleMs);
	if (lunCurrentPing === "--") {
		lunCurrentPing = rounded;
	} else {
		lunCurrentPing = Math.round(rounded * 0.6 + Number(lunCurrentPing) * 0.4);
	}
	lunLastPingTime = performance.now();
	if (lunFpsPingEnabled && lunHudElements.fpsPingTracker) {
		setText(lunHudElements.fpsPingTracker, t("fpsPingText", lunCurrentFps, lunCurrentPing));
	}
}

const originalFetch = window.fetch;

// We dynamically track which endpoint the game is using by snooping on fetch requests
let lunActivePingEndpoint = "https://sr1.overture.io.kr";
window.lunActiveApiEndpoint = lunActivePingEndpoint;

window.fetch = async function(...args) {
	const url = typeof args[0] === "string" ? args[0] : (args[0] && args[0].url ? args[0].url : "");
	
	// If the game is fetching from the relay API, switch our ping target to the relay
	if (url.includes("relay.overture.io.kr/api/")) {
		lunActivePingEndpoint = "https://relay.overture.io.kr";
        window.lunActiveApiEndpoint = lunActivePingEndpoint;
	} else if (url.includes("sr1.overture.io.kr/api/")) {
		lunActivePingEndpoint = "https://sr1.overture.io.kr";
        window.lunActiveApiEndpoint = lunActivePingEndpoint;
	}
	
	return originalFetch.apply(this, args);
};

// We no longer override window.fetch to measure ping because the browser's 
// CORS preflight (OPTIONS) requests double the measured time for authenticated API calls.

async function performActivePing() {
	const now = performance.now();
	if (lunPingInFlight || now < lunPingBackoffUntil) return;
	if (typeof document !== 'undefined' && document.hidden) return;

	const isHudActive = !!(lunFpsPingEnabled && lunHudElements.fpsPingTracker && lunHudElements.fpsPingTracker.style.display !== "none");
	const isStatsModalActive = !!(typeof lunHudElements !== 'undefined' && lunHudElements.statsModal && !lunHudElements.statsModal.classList.contains("hidden"));
	if (!isHudActive && !isStatsModalActive) return;

	if (now - lunLastPingTime < LUN_PING_INTERVAL_MS) return;

	lunPingInFlight = true;
	const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
	const timeoutId = controller ? setTimeout(() => controller.abort(), 3000) : null;
	const start = performance.now();

	try {
		const res = await originalFetch(`${lunActivePingEndpoint}/health/live`, {
			method: "GET",
			cache: "no-store",
			signal: controller ? controller.signal : undefined
		});
		if (timeoutId) clearTimeout(timeoutId);
		if (res.ok || res.status === 204 || res.status === 401) {
			updatePingMeasurement(performance.now() - start);
		} else if (res.status >= 500) {
			lunPingBackoffUntil = performance.now() + 10000;
		}
	} catch (e) {
		if (timeoutId) clearTimeout(timeoutId);
		lunPingBackoffUntil = performance.now() + 5000;
	} finally {
		lunPingInFlight = false;
	}
}

const spkmodFpsState = {
	enabled: false,
	drawn: false,
	frames: 0
};

let lunFpsLastRenderedFrames = 0;

function spkmodResetFpsBaseline() {
	lunLastFrameTime = performance.now();
	lunFpsLastRenderedFrames = spkmodFpsState.frames;
	spkmodFpsState.drawn = false;
}

document.addEventListener("visibilitychange", () => {
    spkmodResetFpsBaseline();
    if (document.hidden) {
        if (spkmodFpsRafId) {
            cancelAnimationFrame(spkmodFpsRafId);
        }
        spkmodFpsRafId = 0;
        spkmodFpsLoopRunning = false;
        spkmodFpsState.enabled = false;
    } else {
        ensureFpsLoop();
    }
});
// We no longer need to rely on a specific class named "sr-game-canvas"
const spkmodGameGl = new WeakSet();

function spkmodIsGameGl(gl) {
	if (!gl) return false;

	// If already identified as a game rendering context
	if (spkmodGameGl.has(gl)) return true;

	const canvas = gl.canvas;

	// Verify if it is an actual HTML Canvas
	if (!canvas || !canvas.isConnected || typeof canvas.getBoundingClientRect !== "function") return false;

	// Check if there are any bounds that are reflected on the screen
	const rect = canvas.getBoundingClientRect();

	if (rect.width <= 0 || rect.height <= 0) {
		return false;
	}

	// Exclude canvases that are not displayed on screen
	const style = canvas.ownerDocument.defaultView?.getComputedStyle(canvas);

	if (style && (style.display === "none" || style.visibility === "hidden" || Number(style.opacity) === 0)) return false;

	// Registering Game Rendering Context
	spkmodGameGl.add(gl);

	return true;
}

(function installGameFpsHooks() {
	const methods = ["drawArrays", "drawElements", "drawRangeElements", "drawArraysInstanced", "drawElementsInstanced"];
	const prototypes = [
		window.WebGLRenderingContext && window.WebGLRenderingContext.prototype,
		window.WebGL2RenderingContext && window.WebGL2RenderingContext.prototype
	].filter(Boolean);

	for (const proto of new Set(prototypes)) {
		for (const name of methods) {
			const descriptor = Object.getOwnPropertyDescriptor(proto, name);
			if (!descriptor || typeof descriptor.value !== "function") continue;

			const original = descriptor.value;
			if (original.__spkmodActualFpsHook) continue;

			const wrapped = function () {
				if (spkmodFpsState.enabled && !spkmodFpsState.drawn && spkmodIsGameGl(this)) {
					spkmodFpsState.drawn = true;
				}
				return original.apply(this, arguments);
			};
			wrapped.__spkmodActualFpsHook = true;

			try {
				Object.defineProperty(proto, name, { ...descriptor, value: wrapped });
			} catch (_) {}
		}
	}
})();

let spkmodFpsLoopRunning = false;
let spkmodFpsRafId = 0;
let spkmodResetTimerInterval = null;

function isSpkmodFpsWanted() {
    return !document.hidden && (lunFpsPingEnabled ||
		!!(lunHudElements.statsModal && !lunHudElements.statsModal.classList.contains("hidden")));
}

function updateSpkmodResetTimer() {
    if (!lunResetTimerEnabled || !lunHudElements.resetTimerTracker) return;

    const nowUtc = new Date();
    const kstOffset = 9 * 60 * 60 * 1000;
    const kstNow = new Date(nowUtc.getTime() + kstOffset);
    const kstNextMidnight = new Date(kstNow);

    kstNextMidnight.setUTCHours(24, 0, 0, 0);

    const diffMs = kstNextMidnight.getTime() - kstNow.getTime();
    const diffTotalSeconds = Math.floor(diffMs / 1000);
    const hours = Math.floor(diffTotalSeconds / 3600);
    const minutes = Math.floor((diffTotalSeconds % 3600) / 60);
    const seconds = diffTotalSeconds % 60;

    setText(lunHudElements.resetTimerTracker, t("resetTimerText", String(hours).padStart(2, "0"), String(minutes).padStart(2, "0"), String(seconds).padStart(2, "0")));
}

function syncSpkmodResetTimerInterval() {
    if (lunResetTimerEnabled && lunHudElements.resetTimerTracker && !spkmodResetTimerInterval) {
        updateSpkmodResetTimer();
        spkmodResetTimerInterval = setInterval(updateSpkmodResetTimer, 1000);
    } else if ((!lunResetTimerEnabled || !lunHudElements.resetTimerTracker) && spkmodResetTimerInterval) {
        clearInterval(spkmodResetTimerInterval);
        spkmodResetTimerInterval = null;
    }
}

function ensureFpsLoop() {
    if (spkmodFpsLoopRunning || !isSpkmodFpsWanted()) return;

    spkmodFpsLoopRunning = true;
    spkmodFpsState.enabled = true;

    spkmodResetFpsBaseline();

    spkmodFpsRafId = requestAnimationFrame(fpsLoop);
}

function fpsLoop() {
    spkmodFpsRafId = 0;

    if (!isSpkmodFpsWanted()) {
        spkmodFpsLoopRunning = false;
        spkmodFpsState.enabled = false;

        spkmodResetFpsBaseline();

        return;
    }

    const now = performance.now();

    if (spkmodFpsState.drawn) {
        spkmodFpsState.frames++;
        spkmodFpsState.drawn = false;
    }

    if (now - lunLastFrameTime >= 1000) {
        lunCurrentFps = Math.round((spkmodFpsState.frames - lunFpsLastRenderedFrames) * 1000 / (now - lunLastFrameTime));
        lunFpsLastRenderedFrames = spkmodFpsState.frames;

        if (lunFpsPingEnabled && lunHudElements.fpsPingTracker) {
            setText(lunHudElements.fpsPingTracker, t("fpsPingText", lunCurrentFps, lunCurrentPing));
        }

        if (typeof updateStatsModalLive === "function" && lunHudElements.statsModal && !lunHudElements.statsModal.classList.contains("hidden")) {
            updateStatsModalLive();
        }

        performActivePing();

        lunLastFrameTime = now;
    }

    spkmodFpsRafId = requestAnimationFrame(fpsLoop);
}

syncSpkmodResetTimerInterval();
ensureFpsLoop();

setTimeout(() => {
	fetchPatchNotesOnce();
}, 2500);

setTimeout(() => {
	if (typeof window !== "undefined" && window.__speakiErpin) {
		const cleanSignature = window.__speakiErpin.replace(/^<!--\s*/, '').replace(/\s*-->$/, '');
		console.log(cleanSignature);
		return;
	}
	fetch("https://raw.githubusercontent.com/DJTOMATO/SpeakiRPG/refs/heads/main/erpin.html")
		.then(res => res.text())
		.then(signature => {
			const cleanSignature = signature.replace(/^<!--\s*/, '').replace(/\s*-->$/, '');
			console.log(cleanSignature);
		})
		.catch(err => console.error("[SpeakiMod+] Failed to load signature:", err));
}, 15000);

function parseSemver(verStr) {
	if (!verStr || typeof verStr !== "string") return [0, 0, 0];
	const match = verStr.trim().replace(/^[vV]/, "").match(/^(\d+)(?:\.(\d+))?(?:\.(\d+))?/);
	if (!match) return [0, 0, 0];
	return [
		parseInt(match[1] || "0", 10),
		parseInt(match[2] || "0", 10),
		parseInt(match[3] || "0", 10)
	];
}

function isNewerVersion(remote, local) {
	const [rMaj, rMin, rPat] = parseSemver(remote);
	const [lMaj, lMin, lPat] = parseSemver(local);
	if (rMaj !== lMaj) return rMaj > lMaj;
	if (rMin !== lMin) return rMin > lMin;
	return rPat > lPat;
}

function getClientBuildVersion() {
	if (typeof window !== "undefined" && window.__speakiBuildVersion) {
		return String(window.__speakiBuildVersion).trim();
	}
	const isElectron = typeof window !== "undefined" && (
		typeof window.electronAPI !== "undefined" ||
		(typeof navigator !== "undefined" && /electron/i.test(navigator.userAgent || ""))
	);
	if (isElectron) {
		return "1.0.8";
	}
	return null;
}

let speakiNewsChecked = false;
window.speakiNewsChecked = false;
let spkmodNewsRetries = 0;

function setupAndroidNoticeRecovery(content) {
	const panel = content.querySelector("[data-spkmod-recovery]");
	if (!panel) return;

	const codeDisplay = panel.querySelector("[data-recovery-code]");
	const revealBtn = panel.querySelector('[data-recovery-action="reveal"]');
	const copyBtn = panel.querySelector('[data-recovery-action="copy"]');
	const status = panel.querySelector("[data-recovery-status]");
	if (!codeDisplay || !revealBtn || !copyBtn || !status) return;

	let recoveryCode = "";
	const getRecoveryCode = async () => {
		if (recoveryCode) return recoveryCode;
		if (typeof window.spkmodFetchCurrentRecoveryCode !== "function") {
			throw new Error("Recovery-code retrieval is unavailable");
		}
		const result = await window.spkmodFetchCurrentRecoveryCode();
		if (typeof result !== "string" || !result.trim()) {
			throw new Error("The server returned an invalid recovery code");
		}
		recoveryCode = result.trim();
		copyBtn.disabled = false;
		return recoveryCode;
	};

	revealBtn.addEventListener("click", async () => {
		if (codeDisplay.dataset.revealed === "true") {
			codeDisplay.textContent = "••••-••••-••••-••••";
			codeDisplay.dataset.revealed = "false";
			revealBtn.textContent = revealBtn.dataset.showLabel;
			status.textContent = "";
			return;
		}

		revealBtn.disabled = true;
		status.textContent = status.dataset.loadingMessage;
		try {
			codeDisplay.textContent = await getRecoveryCode();
			codeDisplay.dataset.revealed = "true";
			revealBtn.textContent = revealBtn.dataset.hideLabel;
			status.textContent = "";
		} catch (error) {
			console.error("[SpeakiMod+] Failed to retrieve recovery code:", error);
			status.textContent = status.dataset.errorMessage;
		} finally {
			revealBtn.disabled = false;
		}
	});

	copyBtn.addEventListener("click", async () => {
		try {
			const code = await getRecoveryCode();
			let copied = false;
			if (navigator.clipboard && navigator.clipboard.writeText) {
				try {
					await navigator.clipboard.writeText(code);
					copied = true;
				} catch (_) {}
			}
			if (!copied) {
				const input = document.createElement("textarea");
				input.value = code;
				input.style.position = "fixed";
				input.style.opacity = "0";
				document.body.appendChild(input);
				try {
					input.select();
					copied = document.execCommand("copy");
				} finally {
					input.remove();
				}
			}
			if (!copied) throw new Error("Clipboard copy was rejected");
			status.textContent = status.dataset.copySuccessMessage;
		} catch (error) {
			console.error("[SpeakiMod+] Failed to copy recovery code:", error);
			status.textContent = status.dataset.copyErrorMessage;
		}
	});
}

function showNewsModal(remoteVer, htmlBody, stylesHtml = "", required = false, downloadUrl = "https://github.com/DJTOMATO/SpeakiRPG/releases", customHeaderTitle = "") {
	let backdrop = document.getElementById("spkmod-news-modal");
	if (backdrop) {
		if (backdrop.dataset.required === 'true' || !required) {
			backdrop.style.display = "flex";
			return;
		}
		backdrop.remove();
	}

	backdrop = document.createElement(required ? "dialog" : "div");
	backdrop.id = "spkmod-news-modal";
	backdrop.dataset.required = String(required);
	backdrop.style.cssText = "position: fixed; top: 0; left: 0; width: 100vw; height: 100vh; background: rgba(0, 0, 0, 0.72); z-index: 700000; display: flex; align-items: center; justify-content: center; backdrop-filter: blur(3px);";
	if (required) backdrop.style.cssText += 'inset:0;margin:0;max-width:none;max-height:none;border:0;box-sizing:border-box;background:#0b1120;color:#eef6ff;';

	const dialog = document.createElement("div");
	dialog.className = "spkmod-news-dialog";
	if (window.speakiMobile === true) dialog.dataset.platform = "android";
	dialog.style.cssText = "background: #0f172a; border: 1px solid #334155; border-radius: 12px; box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.9); width: min(1160px, 96vw); max-height: 94dvh; display: flex; flex-direction: column; overflow: hidden; color: #e2e8f0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;";

	const header = document.createElement("div");
	header.style.cssText = "display: flex; align-items: center; justify-content: space-between; padding: 12px 16px; background: #1e293b; border-bottom: 1px solid #334155;";

	const headerTitle = document.createElement("div");
	headerTitle.style.cssText = "display: flex; align-items: center; gap: 8px; font-size: 14px; font-weight: 700; color: #f8fafc;";
	headerTitle.textContent = customHeaderTitle || (required ? tCustom('newsUpdateRequired', 'Client update required') : t("newsModalTitle"));

	const closeBtn = document.createElement("button");
	closeBtn.type = "button";
	closeBtn.innerText = "✕";
	closeBtn.style.cssText = "background: transparent; border: none; color: #94a3b8; font-size: 16px; cursor: pointer; padding: 4px 8px; border-radius: 4px; line-height: 1;";
	closeBtn.onmouseenter = () => { closeBtn.style.color = "#ffffff"; closeBtn.style.background = "#334155"; };
	closeBtn.onmouseleave = () => { closeBtn.style.color = "#94a3b8"; closeBtn.style.background = "transparent"; };
	closeBtn.onclick = () => { backdrop.style.display = "none"; };

	header.appendChild(headerTitle);
	if (!required) header.appendChild(closeBtn);

	const content = document.createElement("div");
	content.style.cssText = "padding: clamp(12px, 2vw, 28px); overflow-y: auto; flex: 1; min-height: 0; font-size: 14px; line-height: 1.5;";
	content.innerHTML = (stylesHtml || "") + htmlBody;
	setupAndroidNoticeRecovery(content);

	const langTabs = content.querySelectorAll(".spk-lang-tab");
	const langSections = content.querySelectorAll(".spk-news-section");

	function setModalNewsLang(targetLang) {
		if (targetLang === "zh") targetLang = "zh-CN";
		if (targetLang === "es") targetLang = "es-419";
		let matched = false;
		langTabs.forEach(tab => {
			const isMatch = tab.getAttribute("data-target-lang") === targetLang;
			if (isMatch) matched = true;
			tab.classList.toggle("active", isMatch);
		});
		langSections.forEach(sec => {
			sec.classList.toggle("active", sec.getAttribute("data-lang") === targetLang);
		});
		if (!matched && targetLang !== "en") {
			setModalNewsLang("en");
		}
	}

	langTabs.forEach(tab => {
		tab.addEventListener("click", () => {
			const lang = tab.getAttribute("data-target-lang");
			if (lang) setModalNewsLang(lang);
		});
	});

	const initialLang = (typeof spkmodLang !== "undefined" && spkmodLang) ? spkmodLang : "en";
	setModalNewsLang(initialLang);

	content.querySelectorAll("a").forEach(a => {
		a.addEventListener("click", e => {
			e.preventDefault();
		});
	});

	const copySection = document.createElement("div");
	copySection.style.cssText = "padding: 12px 16px; background: rgba(15, 23, 42, 0.95); border-top: 1px solid #1e293b; border-bottom: 1px solid #1e293b;";

	const copyRow = document.createElement("div");
	copyRow.style.cssText = "display: flex; flex-wrap: wrap; gap: 8px; align-items: center;";

	const copyInput = document.createElement("input");
	copyInput.type = "text";
	copyInput.readOnly = true;
	copyInput.setAttribute('aria-label', t('patchNotesReleasesLink'));
	copyInput.value = downloadUrl;
	copyInput.style.cssText = "flex: 1; background: #020617; border: 1px solid #334155; border-radius: 6px; padding: 7px 10px; color: #38bdf8; font-family: monospace; font-size: 12px; outline: none; cursor: text;";
	copyInput.onclick = () => copyInput.select();

	const copyBtn = document.createElement("button");
	copyBtn.type = "button";
	copyBtn.style.cssText = "background: linear-gradient(135deg, #3b82f6, #2563eb); border: none; border-radius: 6px; color: #ffffff; padding: 7px 14px; font-size: 12px; font-weight: 600; cursor: pointer; display: flex; align-items: center; gap: 5px; white-space: nowrap; transition: all 0.15s ease;";
	copyBtn.innerHTML = `<span class="spkmod-news-icon">📋</span><span class="spkmod-news-btn-text">${t("newsCopyLinkBtn")}</span>`;

	copyBtn.onclick = () => {
		const url = copyInput.value;
		const handleSuccess = () => {
			const iconEl = copyBtn.querySelector(".spkmod-news-icon");
			const textEl = copyBtn.querySelector(".spkmod-news-btn-text");
			if (iconEl) iconEl.innerText = "✓";
			if (textEl) textEl.innerText = t("newsCopied");
			copyBtn.style.background = "linear-gradient(135deg, #10b981, #059669)";
			setTimeout(() => {
				if (iconEl) iconEl.innerText = "📋";
				if (textEl) textEl.innerText = t("newsCopyLinkBtn");
				copyBtn.style.background = "linear-gradient(135deg, #3b82f6, #2563eb)";
			}, 2500);
		};

		if (navigator.clipboard && navigator.clipboard.writeText) {
			navigator.clipboard.writeText(url).then(handleSuccess).catch(() => {
				copyInput.select();
				document.execCommand("copy");
				handleSuccess();
			});
		} else {
			copyInput.select();
			document.execCommand("copy");
			handleSuccess();
		}
	};

	copyRow.appendChild(copyInput);
	copyRow.appendChild(copyBtn);
	copySection.appendChild(copyRow);

	const footer = document.createElement("div");
	footer.style.cssText = "display: flex; align-items: center; justify-content: space-between; padding: 12px 16px; background: #1e293b;";

	const dismissBtn = document.createElement("button");
	dismissBtn.type = "button";
	dismissBtn.innerText = t("newsDismissBtn");
	dismissBtn.style.cssText = "background: transparent; border: 1px solid #475569; border-radius: 6px; color: #94a3b8; padding: 6px 12px; font-size: 11px; cursor: pointer; transition: all 0.15s ease;";
	dismissBtn.onmouseenter = () => { dismissBtn.style.color = "#ffffff"; dismissBtn.style.borderColor = "#64748b"; };
	dismissBtn.onmouseleave = () => { dismissBtn.style.color = "#94a3b8"; dismissBtn.style.borderColor = "#475569"; };
	dismissBtn.onclick = () => {
		try {
			localStorage.setItem("spkmod-dismissed-news-version", remoteVer);
		} catch (_) {}
		backdrop.style.display = "none";
	};

	const closeFooterBtn = document.createElement("button");
	closeFooterBtn.type = "button";
	closeFooterBtn.innerText = "✕";
	closeFooterBtn.style.cssText = "background: #334155; border: none; border-radius: 6px; color: #f8fafc; padding: 6px 14px; font-size: 12px; font-weight: 600; cursor: pointer;";
	closeFooterBtn.onclick = () => { backdrop.style.display = "none"; };

	footer.appendChild(dismissBtn);
	footer.appendChild(closeFooterBtn);

	dialog.appendChild(header);
	dialog.appendChild(content);
	if (downloadUrl) dialog.appendChild(copySection);
	if (!required) dialog.appendChild(footer);
	backdrop.appendChild(dialog);

	backdrop.addEventListener("click", e => {
		if (!required && e.target === backdrop) {
			backdrop.style.display = "none";
		}
	});

	document.body.appendChild(backdrop);
	if (required) {
		if (document.pointerLockElement) document.exitPointerLock();
		backdrop.addEventListener('cancel', event => event.preventDefault());
		backdrop.addEventListener('keydown', event => event.stopPropagation());
		backdrop.showModal();
	}
}

async function spkmodFindPublishedClientRelease(version, android = false) {
	if (!/^\d+\.\d+\.\d+$/.test(version)) return null;
	for (const tag of [version, 'v' + version]) {
		const response = await fetch(`https://api.github.com/repos/DJTOMATO/SpeakiRPG/releases/tags/${tag}`, { signal: AbortSignal.timeout(5000) });
		if (response.status === 404) continue;
		if (!response.ok) return null;
		const release = await response.json();
		const names = Array.isArray(release.assets) ? release.assets.map(asset => asset.name) : [];
		if (!release.draft && !release.prerelease && names.length > 0) {
			return `https://github.com/DJTOMATO/SpeakiRPG/releases/tag/${tag}`;
		}
	}
	return null;
}

async function checkAndShowNewsPopup(force = false, { preview = false } = {}) {
	if (typeof window !== "undefined" && typeof window.speakiNewsChecked !== "undefined") {
		speakiNewsChecked = Boolean(window.speakiNewsChecked);
	}
	if (speakiNewsChecked && !force) return;
	const clientVer = getClientBuildVersion();
	const android = window.speakiMobile === true;
	if (!clientVer && !android && !force) return;
	if (!preview) {
		speakiNewsChecked = true;
		window.speakiNewsChecked = true;
	}

	let retry = false;
	try {
		const newsUrl = `${SPKMOD_REPO_ASSETS}assets/news.html`;
		const res = await fetch(`${newsUrl}?_t=${Date.now()}`, {
			cache: "no-store"
		});
		if (!res.ok) {
			console.warn("[SpeakiMod+] News fetch HTTP error:", res.status);
			retry = true;
			return;
		}
		const htmlText = await res.text();
		const parser = new DOMParser();
		const doc = parser.parseFromString(htmlText, "text/html");
		for (const image of doc.querySelectorAll?.('img[src]') || []) {
			image.setAttribute('src', new URL(image.getAttribute('src'), newsUrl).href);
		}
		const metaEl = doc.querySelector('meta[name="min-build-version"]');
		const remoteVer = metaEl ? metaEl.getAttribute("content") : null;
		if (!remoteVer) {
			console.warn("[SpeakiMod+] News meta min-build-version not found in remote news.html");
			return;
		}
		const requiredVersion = doc.querySelector('meta[name="required-build-version"]')?.content;
		const required = !android && !!(requiredVersion && (preview || (clientVer && isNewerVersion(requiredVersion, clientVer))));

		if (!force && !required) {
			try {
				const dismissedVer = localStorage.getItem("spkmod-dismissed-news-version");
				if (dismissedVer && dismissedVer === remoteVer) {
					console.log(`[SpeakiMod+] News for version ${remoteVer} was already dismissed.`);
					return;
				}
			} catch (_) {}

			if (!android && !isNewerVersion(remoteVer, clientVer)) {
				console.log(`[SpeakiMod+] Client version (${clientVer}) is up to date with remote (${remoteVer}). No popup needed.`);
				return;
			}
		}

		const downloadUrl = force ? 'https://github.com/DJTOMATO/SpeakiRPG/releases' :
			required || android ? await spkmodFindPublishedClientRelease(required ? requiredVersion : remoteVer, android) : undefined;
		if ((required || android) && !downloadUrl) {
			retry = true;
			return;
		}
		const styleEl = doc.head ? doc.head.querySelector("style") : null;
		const stylesHtml = styleEl ? styleEl.outerHTML : "";
		const bodyHtml = doc.body ? doc.body.innerHTML : htmlText;
		showNewsModal(remoteVer, bodyHtml, stylesHtml, required && !!downloadUrl, downloadUrl);
	} catch (e) {
		console.warn("[SpeakiMod+] Failed to check news/update:", e);
		retry = true;
	} finally {
		if (retry && !force && spkmodNewsRetries < 2) {
			spkmodNewsRetries++;
			setTimeout(() => {
				window.speakiNewsChecked = false;
				checkAndShowNewsPopup();
			}, 60000);
		}
	}
}
window.checkAndShowNewsPopup = checkAndShowNewsPopup;
window.previewSpeakiUpdate = () => checkAndShowNewsPopup(true, { preview: true });
window.showNewsModal = showNewsModal;

const SPKMOD_ANDROID_NOTICE_GEO_URL = "https://ipwho.is/?fields=success,country_code";
let spkmodAndroidNoticeCountryAllowed = null;
async function spkmodIsJapanJapaneseAndroid() {
	if (window.speakiMobile !== true) return false;
	if (spkmodAndroidNoticeCountryAllowed !== null) return spkmodAndroidNoticeCountryAllowed;

	const systemLanguage = typeof navigator !== "undefined" && typeof navigator.language === "string"
		? navigator.language
		: "";
	if (!/^ja(?:-|$)/i.test(systemLanguage)) return false;

	const response = await fetch(SPKMOD_ANDROID_NOTICE_GEO_URL, {
		cache: "no-store",
		signal: AbortSignal.timeout(8000)
	});
	if (!response.ok) throw new Error(`GeoIP lookup failed with HTTP ${response.status}`);
	const result = await response.json();
	if (!result || result.success !== true || typeof result.country_code !== "string" || !/^[A-Z]{2}$/i.test(result.country_code)) {
		throw new Error("GeoIP lookup returned an invalid country code");
	}

	spkmodAndroidNoticeCountryAllowed = result.country_code.toUpperCase() === "JP";
	return spkmodAndroidNoticeCountryAllowed;
}

function showAndroidDeprecationNotice(version, htmlBody, stylesHtml = "") {
	if (window.speakiMobile !== true) return;
	showNewsModal(
		version,
		htmlBody,
		stylesHtml,
		true,
		"",
		"Android版クライアントの全世界での提供終了について"
	);
}

let spkmodAndroidNoticeRetries = 0;
async function checkAndShowAndroidDeprecationNotice() {
	if (window.speakiMobile !== true) return;
	try {
		if (!await spkmodIsJapanJapaneseAndroid()) return;

		const noticeUrl = `${SPKMOD_REPO_ASSETS}assets/mobile-deprecation.html`;
		const response = await fetch(`${noticeUrl}?_t=${Date.now()}`, { cache: "no-store" });
		if (!response.ok) {
			console.warn("[SpeakiMod+] Android notice fetch HTTP error:", response.status);
			throw new Error(`HTTP ${response.status}`);
		}
		const doc = new DOMParser().parseFromString(await response.text(), "text/html");
		const version = doc.querySelector('meta[name="announcement-version"]')?.content?.trim();
		if (!version) {
			console.warn("[SpeakiMod+] Android notice version metadata is missing.");
			return;
		}
		if (doc.querySelector('meta[name="announcement-active"]')?.content?.trim() !== "true") return;

		const styleEl = doc.head?.querySelector("style");
		showAndroidDeprecationNotice(version, doc.body?.innerHTML || "", styleEl ? styleEl.outerHTML : "");
	} catch (error) {
		console.warn("[SpeakiMod+] Failed to load Android deprecation notice:", error);
		if (spkmodAndroidNoticeRetries < 2) {
			spkmodAndroidNoticeRetries++;
			setTimeout(checkAndShowAndroidDeprecationNotice, 60000);
		}
	}
}

setTimeout(checkAndShowNewsPopup, 4500);
setTimeout(checkAndShowAndroidDeprecationNotice, 5200);

window.addEventListener("keydown", e => {
	if (e.key !== "p" && e.key !== "P" && e.code !== "KeyP") return;
	if (e.ctrlKey || e.altKey || e.metaKey) return;

	const active = document.activeElement;
	if (active) {
		const tag = active.tagName ? active.tagName.toLowerCase() : "";
		if (tag === "input" || tag === "textarea" || active.isContentEditable) {
			return;
		}
	}

	e.preventDefault();
	const isHidden = document.body.classList.toggle("spkmod-ui-hidden");
	chatLog(t(isHidden ? "uiHiddenMsg" : "uiShownMsg"));
});

(() => {
	// Extend the game's F9 HUD-hide cycle:
	// 0 (off) -> 1 (hide HUD, keep player names) -> 2 (hide all) -> 3 (hide all except chat) -> 0
	let hudHideStage = 0;
	const modifierKeys = new Set(["shift", "control", "alt", "meta"]);

	const resetHudStage = () => {
		hudHideStage = 0;
		document.body?.classList.remove("spkmod-hud-keep-chat");
	};

	window.addEventListener("keydown", e => {
		if (e.repeat || !document.body) return;
		const key = (e.key || "").toLowerCase();
		if (!key || modifierKeys.has(key)) return;

		const toggleKey = (
			typeof window.getGameSettings === "function"
				? window.getGameSettings()?.keybindOverrides?.hudToggle
				: null
		) || "f9";
		const hudToggleKey = toggleKey.toLowerCase();
		const isHidden = document.body.classList.contains("sr-hud-hidden");

		if (!isHidden) {
			if (key === hudToggleKey && !e.ctrlKey && !e.altKey && !e.metaKey) {
				const el = document.activeElement;
				if (el && (el.isContentEditable || el.matches?.("input, textarea, select"))) return;
				hudHideStage = 1; // 1st F9: game hides HUD, keeps player names
			}
			return;
		}

		if (key !== hudToggleKey) {
			// Allow typing & sending inside the chatbox in stage 3 without restoring the rest of the HUD
			if (hudHideStage === 3 && document.activeElement?.closest?.(".sr-chatbox")) {
				e.stopImmediatePropagation();
				if (!e.isComposing && (e.key === "Enter" || e.key === "NumpadEnter" || e.key === "Escape")) {
					e.preventDefault();
					const chatBox = window.gameState?.chatBox;
					if (chatBox && typeof chatBox.onInputKeyDown === "function") {
						chatBox.onInputKeyDown(e.key === "NumpadEnter" ? { key: "Enter" } : e);
					}
				}
				return;
			}
			resetHudStage();
			return;
		}

		if (hudHideStage === 1) {
			hudHideStage = 2; // 2nd F9: game hides player names
		} else if (hudHideStage === 2) {
			e.preventDefault();
			e.stopImmediatePropagation();
			hudHideStage = 3;
			document.body.classList.add("spkmod-hud-keep-chat");
		} else {
			resetHudStage(); // 4th F9: game restores HUD and player names
		}
	}, { capture: true });

	window.addEventListener("pointerdown", e => {
		if (e.button !== 0 || !document.body?.classList.contains("sr-hud-hidden")) return;
		// Allow clicking/interacting with the chatbox in stage 3 without restoring the rest of the HUD
		if (hudHideStage === 3 && e.target?.closest?.(".sr-chatbox, .sr-chatbox__block-menu")) {
			e.stopImmediatePropagation();
			return;
		}
		resetHudStage();
	}, { capture: true });
})();

window.addEventListener("keydown", e => {
	if (e.key !== "F2" && e.code !== "F2") return;
	if (e.ctrlKey || e.altKey || e.metaKey) return;

	const active = document.activeElement;
	if (active) {
		const tag = active.tagName ? active.tagName.toLowerCase() : "";
		if (tag === "input" || tag === "textarea" || active.isContentEditable) {
			return;
		}
	}

	e.preventDefault();
	if (typeof toggleSettingsModal === "function") {
		toggleSettingsModal();
	}
});

window.addEventListener("keydown", e => {
	if (e.altKey && (e.key === "m" || e.key === "M" || e.code === "KeyM")) {
		const active = document.activeElement;
		if (active) {
			const tag = active.tagName ? active.tagName.toLowerCase() : "";
			if (tag === "input" || tag === "textarea" || active.isContentEditable) {
				return;
			}
		}
		e.preventDefault();
		if (typeof toggleMusicPlayer === "function") {
			toggleMusicPlayer();
		}
	}
});

// ============================================================================
// FAST HOTKEY FOR REVIVAL CAPSULE (ITEM 406 -> gameState.tryUseRevive())
// Default: Key "7" (Digit7 / Numpad7, right next to 5=Potion & 6=Return).
// Fully rebindable in Mod Settings (Backspace/Delete to unbind, Esc to cancel).
// ============================================================================
const SPKMOD_REVIVE_HOTKEY_STORAGE_KEY = "spkmod-revive-hotkey";
const SPKMOD_REVIVE_HOTKEY_DEFAULT = "Digit7";
const SPKMOD_REVIVE_HOTKEY_DEBOUNCE_MS = 600;
const SPKMOD_REVIVE_MODIFIER_CODES = new Set([
	"ShiftLeft", "ShiftRight", "ControlLeft", "ControlRight",
	"AltLeft", "AltRight", "MetaLeft", "MetaRight"
]);
let _spkmodReviveHotkeyLastUseMs = -Infinity;
let _spkmodReviveHotkeyCaptureCleanup = null;

function spkmodParseReviveHotkey(raw) {
	if (raw === null || raw === undefined) raw = SPKMOD_REVIVE_HOTKEY_DEFAULT;
	const str = String(raw).trim();
	if (!str || str.toLowerCase() === "none" || str.toLowerCase() === "off") return null;
	const parts = str.split("+").map(s => s.trim()).filter(Boolean);
	if (parts.length === 0) return null;
	const binding = { ctrl: false, alt: false, shift: false, meta: false, code: "" };
	for (const p of parts) {
		const low = p.toLowerCase();
		if (low === "ctrl" || low === "control") binding.ctrl = true;
		else if (low === "alt") binding.alt = true;
		else if (low === "shift") binding.shift = true;
		else if (low === "meta" || low === "cmd" || low === "win") binding.meta = true;
		else binding.code = p;
	}
	if (!binding.code) return null;
	// Normalize single alphanumeric/digit shorthand (e.g. "7" -> "Digit7", "v" -> "KeyV")
	if (/^[0-9]$/.test(binding.code)) binding.code = "Digit" + binding.code;
	else if (/^[a-zA-Z]$/.test(binding.code)) binding.code = "Key" + binding.code.toUpperCase();
	return binding;
}

function spkmodSerializeReviveHotkey(binding) {
	if (!binding || !binding.code) return "none";
	const parts = [];
	if (binding.ctrl) parts.push("Ctrl");
	if (binding.alt) parts.push("Alt");
	if (binding.shift) parts.push("Shift");
	if (binding.meta) parts.push("Meta");
	parts.push(binding.code);
	return parts.join("+");
}

function spkmodFormatReviveKeyCode(code) {
	if (!code) return "";
	if (code.startsWith("Digit")) return code.slice(5);
	if (code.startsWith("Key")) return code.slice(3);
	if (code.startsWith("Numpad")) return "Num " + code.slice(6);
	const aliases = {
		Minus: "-", Equal: "=", BracketLeft: "[", BracketRight: "]",
		Backslash: "\\", Semicolon: ";", Quote: "'", Comma: ",",
		Period: ".", Slash: "/", Backquote: "`", Space: "Space"
	};
	return aliases[code] || code;
}

function spkmodFormatReviveHotkey(binding) {
	if (!binding || !binding.code) {
		return typeof tCustom === "function" ? tCustom("reviveHotkeyUnbound", "Off") : "Off";
	}
	const parts = [];
	if (binding.ctrl) parts.push("Ctrl");
	if (binding.alt) parts.push("Alt");
	if (binding.shift) parts.push("Shift");
	if (binding.meta) parts.push("Meta");
	parts.push(spkmodFormatReviveKeyCode(binding.code));
	return parts.join(" + ");
}

function spkmodGetReviveHotkeyBinding() {
	try {
		if (typeof window !== "undefined" && window.localStorage) {
			const saved = localStorage.getItem(SPKMOD_REVIVE_HOTKEY_STORAGE_KEY);
			if (saved !== null) return spkmodParseReviveHotkey(saved);
		}
	} catch (_) {}
	return spkmodParseReviveHotkey(SPKMOD_REVIVE_HOTKEY_DEFAULT);
}

function spkmodGetReviveHotkeyDisplay() {
	return spkmodFormatReviveHotkey(spkmodGetReviveHotkeyBinding());
}
window.spkmodGetReviveHotkeyDisplay = spkmodGetReviveHotkeyDisplay;

function spkmodRefreshReviveHotkeyUI() {
	const btn = (typeof lunPanelElements !== "undefined" && lunPanelElements?.reviveHotkeyBtn)
		|| (typeof document !== "undefined" ? document.getElementById("spkmod-revive-hotkey-btn") : null);
	if (btn) {
		const isCapturing = !!window.__spkmodCapturingReviveHotkey;
		btn.innerText = isCapturing
			? (typeof tCustom === "function" ? tCustom("reviveHotkeyPressKey", "Press key...") : "Press key...")
			: spkmodGetReviveHotkeyDisplay();
		btn.style.color = isCapturing ? "#38bdf8" : "#fde047";
		const desc = typeof tCustom === "function"
			? tCustom("reviveHotkeyDesc", "Fast hotkey to use Revival Capsule without opening Inventory (click to rebind, Backspace to disable)")
			: "Fast hotkey to use Revival Capsule without opening Inventory";
		btn.title = desc;
	}
	if (
		typeof lunHudElements !== "undefined" &&
		lunHudElements?.hotkeysModal &&
		!lunHudElements.hotkeysModal.classList.contains("hidden") &&
		typeof renderHotkeysUI === "function"
	) {
		renderHotkeysUI();
	}
}
window.spkmodRefreshReviveHotkeyUI = spkmodRefreshReviveHotkeyUI;

function spkmodSetReviveHotkey(rawOrBinding, silent = false) {
	const binding = (rawOrBinding && typeof rawOrBinding === "object")
		? spkmodParseReviveHotkey(spkmodSerializeReviveHotkey(rawOrBinding))
		: spkmodParseReviveHotkey(rawOrBinding);
	const serialized = spkmodSerializeReviveHotkey(binding);
	try {
		if (typeof window !== "undefined" && window.localStorage) {
			localStorage.setItem(SPKMOD_REVIVE_HOTKEY_STORAGE_KEY, serialized);
		}
	} catch (_) {}
	spkmodRefreshReviveHotkeyUI();
	if (!silent && typeof chatLog === "function") {
		if (binding) {
			const tmpl = typeof tCustom === "function"
				? tCustom("reviveHotkeySetMsg", "💊 Revival Capsule hotkey set to: {0}")
				: "💊 Revival Capsule hotkey set to: {0}";
			chatLog(tmpl.replace("{0}", spkmodFormatReviveHotkey(binding)));
		} else {
			chatLog(typeof tCustom === "function"
				? tCustom("reviveHotkeyClearedMsg", "💊 Revival Capsule hotkey disabled.")
				: "💊 Revival Capsule hotkey disabled.");
		}
	}
	return binding;
}

function spkmodStartReviveHotkeyCapture() {
	if (_spkmodReviveHotkeyCaptureCleanup) {
		_spkmodReviveHotkeyCaptureCleanup();
		return;
	}
	window.__spkmodCapturingReviveHotkey = true;
	spkmodRefreshReviveHotkeyUI();

	const finish = () => {
		window.__spkmodCapturingReviveHotkey = false;
		if (_spkmodReviveHotkeyCaptureCleanup) {
			window.removeEventListener("keydown", onCaptureKey, true);
			window.removeEventListener("pointerdown", onCancelClick, true);
			_spkmodReviveHotkeyCaptureCleanup = null;
		}
		spkmodRefreshReviveHotkeyUI();
	};
	const onCaptureKey = (e) => {
		e.preventDefault();
		e.stopImmediatePropagation();
		if (SPKMOD_REVIVE_MODIFIER_CODES.has(e.code)) return;
		if (e.code === "Escape") {
			finish();
			return;
		}
		if (e.code === "Backspace" || e.code === "Delete") {
			finish();
			spkmodSetReviveHotkey("none", false);
			return;
		}
		const nextBinding = {
			ctrl: !!e.ctrlKey,
			alt: !!e.altKey,
			shift: !!e.shiftKey,
			meta: !!e.metaKey,
			code: e.code
		};
		finish();
		spkmodSetReviveHotkey(nextBinding, false);
	};
	const onCancelClick = (e) => {
		const btn = document.getElementById("spkmod-revive-hotkey-btn");
		if (btn && (e.target === btn || btn.contains(e.target))) return;
		finish();
	};
	_spkmodReviveHotkeyCaptureCleanup = finish;
	window.addEventListener("keydown", onCaptureKey, true);
	window.addEventListener("pointerdown", onCancelClick, true);
}
window.spkmodStartReviveHotkeyCapture = spkmodStartReviveHotkeyCapture;

function spkmodFormatReviveCooldownRemaining(ms) {
	const totalSec = Math.max(1, Math.ceil(ms / 1000));
	const mins = Math.floor(totalSec / 60);
	const secs = totalSec % 60;
	return mins > 0 ? `${mins}m ${String(secs).padStart(2, "0")}s` : `${secs}s`;
}

function spkmodUseReviveCapsule() {
	const now = performance.now();
	if ((now - _spkmodReviveHotkeyLastUseMs) < SPKMOD_REVIVE_HOTKEY_DEBOUNCE_MS) return false;
	if (typeof gameState === "undefined" || !gameState) return false;
	if (gameState.zoneId === null || gameState.zoneId === undefined) return false;

	_spkmodReviveHotkeyLastUseMs = now;
	if (gameState.isDead) {
		if (typeof chatLog === "function") {
			chatLog(typeof tCustom === "function"
				? tCustom("reviveHotkeyDeadMsg", "💊 Cannot use Revival Capsule while dead.")
				: "💊 Cannot use Revival Capsule while dead.");
		}
		return false;
	}

	const cdMs = typeof gameState.getReviveCooldownRemainingMs === "function"
		? gameState.getReviveCooldownRemainingMs()
		: 0;
	if (cdMs > 0) {
		if (typeof gameState.tryUseRevive === "function") {
			try { gameState.tryUseRevive(); } catch (_) {}
		}
		if (typeof chatLog === "function") {
			const tmpl = typeof tCustom === "function"
				? tCustom("reviveHotkeyCooldownMsg", "💊 Revival Capsule on cooldown ({0} remaining).")
				: "💊 Revival Capsule on cooldown ({0} remaining).";
			chatLog(tmpl.replace("{0}", spkmodFormatReviveCooldownRemaining(cdMs)));
		}
		return false;
	}

	if (typeof gameState.tryUseRevive === "function") {
		gameState.tryUseRevive();
		return true;
	}
	if (typeof gameState.socket?.sendUseRevive === "function") {
		gameState.socket.sendUseRevive();
		return true;
	}
	return false;
}
window.spkmodUseReviveCapsule = spkmodUseReviveCapsule;

window.spkmodReviveHotkey = {
	get: () => spkmodGetReviveHotkeyBinding(),
	getDisplay: () => spkmodGetReviveHotkeyDisplay(),
	set: (val, silent = false) => spkmodSetReviveHotkey(val, silent),
	reset: (silent = false) => spkmodSetReviveHotkey(SPKMOD_REVIVE_HOTKEY_DEFAULT, silent),
	use: () => spkmodUseReviveCapsule()
};

function spkmodMatchesReviveHotkey(e, binding) {
	if (!e || !binding || !binding.code) return false;
	if (!!e.ctrlKey !== !!binding.ctrl) return false;
	if (!!e.altKey !== !!binding.alt) return false;
	if (!!e.shiftKey !== !!binding.shift) return false;
	if (!!e.metaKey !== !!binding.meta) return false;
	if (e.code === binding.code) return true;
	// Allow Numpad0-9 to trigger Digit0-9 binding cleanly as well
	if (binding.code.startsWith("Digit") && e.code === ("Numpad" + binding.code.slice(5))) return true;
	return false;
}

window.addEventListener("keydown", e => {
	if (window.__spkmodCapturingReviveHotkey || e.repeat) return;
	const active = typeof document !== "undefined" ? document.activeElement : null;
	if (active) {
		const tag = active.tagName ? active.tagName.toLowerCase() : "";
		if (tag === "input" || tag === "textarea" || tag === "select" || active.isContentEditable) {
			return;
		}
	}
	const binding = spkmodGetReviveHotkeyBinding();
	if (!binding || !spkmodMatchesReviveHotkey(e, binding)) return;
	e.preventDefault();
	e.stopPropagation();
	spkmodUseReviveCapsule();
});

spkmodRefreshReviveHotkeyUI();

window.addEventListener("keydown", e => {
	if (e.key !== "Escape" && e.code !== "Escape") return;

	const newsModal = document.getElementById("spkmod-news-modal");
	if (newsModal && newsModal.style.display !== "none") {
		e.preventDefault();
		if (newsModal.dataset.required !== "true") newsModal.style.display = "none";
		return;
	}

	const picker = document.getElementById("spkmod-translate-picker");
	if (picker) {
		e.preventDefault();
		picker.remove();
		return;
	}

	if (typeof mapModalElements !== "undefined" && mapModalElements.modalWindow && mapModalElements.modalWindow.style.display !== "none") {
		e.preventDefault();
		if (typeof closeMapModal === "function") {
			closeMapModal();
		} else {
			mapModalElements.modalWindow.style.display = "none";
		}
		return;
	}

	if (typeof lunHudElements !== "undefined") {
		const candidateModals = [
			lunHudElements.settingsModal,
			lunHudElements.gamepadModal,
			lunHudElements.patchNotesModal,
			lunHudElements.bbsModal,
			lunHudElements.eventModal,
			lunHudElements.statsModal,
			lunHudElements.jukeboxModal,
			lunHudElements.customCssModal,
			lunHudElements.resourcePackModal,
			lunHudElements.petsModal,
			lunHudElements.skinsModal,
			lunHudElements.cartSkinsModal,
			lunHudElements.vehiclesModal,
			lunHudElements.sparksModal
		].filter(m => m && !m.classList.contains("hidden"));

		if (candidateModals.length > 0) {
			e.preventDefault();
			candidateModals.sort((a, b) => {
				const za = parseInt(a.style.zIndex || window.getComputedStyle(a).zIndex, 10) || 0;
				const zb = parseInt(b.style.zIndex || window.getComputedStyle(b).zIndex, 10) || 0;
				return zb - za;
			});
			const closedModal = candidateModals[0];
			closedModal.classList.add("hidden");
			if (closedModal === lunHudElements.settingsModal && typeof toggleQuickLoginSettings === "function") {
				toggleQuickLoginSettings(false);
			}
			return;
		}
	}
});

// Global hover preview for custom emojis (avoids chatbox overflow clipping)
let lunEmojiPreviewTooltip = null;
let lunEmojiPreviewCurrentTarget = null;

function positionEmojiTooltip(target) {
	if (!target || !lunEmojiPreviewTooltip) return;
	const rect = target.getBoundingClientRect();
	const naturalH = lunEmojiPreviewTooltip.naturalHeight || 0;
	const naturalW = lunEmojiPreviewTooltip.naturalWidth || 0;
	const previewH = naturalH > 0 ? Math.min(naturalH, 250) : (lunEmojiPreviewTooltip.offsetHeight || 250);
	const previewW = naturalW > 0 ? Math.min(naturalW, 250) : (lunEmojiPreviewTooltip.offsetWidth || 250);

	// Horizontal centering with screen margin clamp (at least 10px from edges)
	const halfW = previewW / 2;
	let centerX = rect.left + rect.width / 2;
	centerX = Math.max(10 + halfW, Math.min(centerX, window.innerWidth - 10 - halfW));
	lunEmojiPreviewTooltip.style.left = Math.round(centerX) + "px";
	lunEmojiPreviewTooltip.style.transform = "translateX(-50%)";

	// Vertical positioning: default 10px above emoji, clamped to viewport top
	let top = rect.top - previewH - 10;
	if (top < 10) {
		// If near top of screen and there is room below the emoji, show below it
		if (rect.top < 100 && rect.bottom + 10 + previewH <= window.innerHeight - 10) {
			top = rect.bottom + 10;
		} else {
			top = 10;
		}
	}
	lunEmojiPreviewTooltip.style.top = Math.round(top) + "px";
	lunEmojiPreviewTooltip.style.bottom = "auto";
}

function ensureEmojiTooltip() {
	if (lunEmojiPreviewTooltip) return;
	lunEmojiPreviewTooltip = document.createElement("img");
	lunEmojiPreviewTooltip.id = "spkmod-global-emoji-preview";
	lunEmojiPreviewTooltip.style.cssText = "display: none; position: fixed; max-height: 250px; max-width: 250px; z-index: 2147483647; border-radius: 4px; box-shadow: 0 4px 12px rgba(0,0,0,0.8); pointer-events: none; border: 2px solid rgba(255,255,255,0.2); background: rgba(0,0,0,0.8);";
	document.body.appendChild(lunEmojiPreviewTooltip);

	lunEmojiPreviewTooltip.onload = () => {
		if (lunEmojiPreviewCurrentTarget && lunEmojiPreviewTooltip.style.display === "block") {
			positionEmojiTooltip(lunEmojiPreviewCurrentTarget);
		}
	};

	document.addEventListener("mouseover", (e) => {
		if (typeof spkmodIsMobile === "function" && spkmodIsMobile()) return;
		if (typeof window.speakiMobile !== "undefined") return;
		if (typeof window.matchMedia === "function" && window.matchMedia("(pointer: coarse)").matches && (typeof navigator !== "undefined" && navigator.maxTouchPoints > 0)) return;

		const target = e.target.closest('.spkmod-custom-emoji');
		if (target) {
			const url = target.getAttribute("data-url");
			if (!url) return;
			lunEmojiPreviewCurrentTarget = target;
			lunEmojiPreviewTooltip.src = url;
			lunEmojiPreviewTooltip.style.display = "block";
			lunEmojiPreviewTooltip.style.zIndex = "2147483647";
			if (document.body.lastElementChild !== lunEmojiPreviewTooltip) {
				document.body.appendChild(lunEmojiPreviewTooltip);
			}
			positionEmojiTooltip(target);
		}
	});

	document.addEventListener("mouseout", (e) => {
		const target = e.target.closest('.spkmod-custom-emoji');
		if (target) {
			if (e.relatedTarget && e.relatedTarget.closest && e.relatedTarget.closest('.spkmod-custom-emoji') === target) {
				return;
			}
			lunEmojiPreviewCurrentTarget = null;
			lunEmojiPreviewTooltip.style.display = "none";
		}
	});

	window.addEventListener("touchstart", () => {
		if (lunEmojiPreviewTooltip) {
			lunEmojiPreviewCurrentTarget = null;
			lunEmojiPreviewTooltip.style.display = "none";
		}
	}, { passive: true, capture: true });

	window.addEventListener("scroll", () => {
		if (lunEmojiPreviewTooltip) {
			lunEmojiPreviewCurrentTarget = null;
			lunEmojiPreviewTooltip.style.display = "none";
		}
	}, true);
}
ensureEmojiTooltip();

// Right-click rendered emojis in chat to add/remove from favorites
document.addEventListener("contextmenu", (e) => {
	const target = e.target.closest('.spkmod-custom-emoji');
	if (!target) return;
	if (target.closest("#spkmod-emoji-picker, #spkmod-emoji-picker-v2")) return;

	e.preventDefault();
	e.stopPropagation();

	let name = target.getAttribute("data-name");
	if (!name) {
		const title = target.getAttribute("title") || "";
		name = title.replace(/^:|:$/g, "").trim();
	}
	if (name && typeof toggleFavoriteEmoji === "function") {
		toggleFavoriteEmoji(name);
	}
}, true);

// ==========================================
// EMOJI COOLDOWN SYSTEM
// ==========================================
let lunLastEmojiSentTime = 0;
let lunEmojiCdInterval = null;
const lunEmojiCooldownMs = 20000;

document.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
        const active = document.activeElement;
        if (active && (active.classList.contains("sr-chatbox__input") || (active.placeholder && active.placeholder.toLowerCase().includes("chat")))) {
            let val = active.value;
            if (!val || typeof lunCustomEmojis === 'undefined') return;
            
            const emojiRegex = /:[a-zA-Z0-9_]+:/g;
            const matches = val.match(emojiRegex);
            if (!matches) return;
            
            let hasCustomEmoji = false;
            for (const match of matches) {
                const name = match.slice(1, -1);
                if (lunCustomEmojis[name] || (typeof lunTrickcalEmojis !== 'undefined' && lunTrickcalEmojis[name]) || (typeof lunTrickcal2Emojis !== 'undefined' && lunTrickcal2Emojis[name]) || (typeof lunTrickcal3Emojis !== 'undefined' && lunTrickcal3Emojis[name]) || (typeof lunTrickcal4Emojis !== 'undefined' && lunTrickcal4Emojis[name]) || (typeof lunTrickcal5Emojis !== 'undefined' && lunTrickcal5Emojis[name])) {
                    hasCustomEmoji = true;
                    break;
                }
            }
            
            if (hasCustomEmoji) {
                const now = Date.now();
                const elapsed = now - lunLastEmojiSentTime;
                
                if (elapsed < lunEmojiCooldownMs) {
                    // Cooldown ACTIVE
                    for (const name of Object.keys(lunCustomEmojis)) {
                        val = val.split(`:${name}:`).join("");
                    }
                    if (typeof lunTrickcalEmojis !== 'undefined') {
                        for (const name of Object.keys(lunTrickcalEmojis)) {
                            val = val.split(`:${name}:`).join("");
                        }
                    }
                    if (typeof lunTrickcal2Emojis !== 'undefined') {
                        for (const name of Object.keys(lunTrickcal2Emojis)) {
                            val = val.split(`:${name}:`).join("");
                        }
                    }
                    if (typeof lunTrickcal3Emojis !== 'undefined') {
                        for (const name of Object.keys(lunTrickcal3Emojis)) {
                            val = val.split(`:${name}:`).join("");
                        }
                    }
                    if (typeof lunTrickcal4Emojis !== 'undefined') {
                        for (const name of Object.keys(lunTrickcal4Emojis)) {
                            val = val.split(`:${name}:`).join("");
                        }
                    }
                    if (typeof lunTrickcal5Emojis !== 'undefined') {
                        for (const name of Object.keys(lunTrickcal5Emojis)) {
                            val = val.split(`:${name}:`).join("");
                        }
                    }
                    val = val.replace(/\s+/g, " ").trim();
                    
                    if (val === "") {
                        // Emoji only -> Block entirely
                        e.stopPropagation();
                        e.preventDefault();
                        
                        const nativeSetter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value")?.set;
                        if (nativeSetter) {
                            nativeSetter.call(active, "");
                            active.dispatchEvent(new Event('input', { bubbles: true }));
                        } else {
                            active.value = "";
                        }
                        
                        const remaining = Math.ceil((lunEmojiCooldownMs - elapsed) / 1000);
                        chatLog(t("emojiCooldownWait", remaining));
                        return; // Done
                    } else {
                        // Text + Emoji -> Strip emojis and send text
                        const nativeSetter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value")?.set;
                        if (nativeSetter) {
                            nativeSetter.call(active, val);
                            active.dispatchEvent(new Event('input', { bubbles: true }));
                        } else {
                            active.value = val;
                        }
                        chatLog(t("emojiCooldownStripped"));
                    }
                } else {
                    // Cooldown INACTIVE -> Allow and start cooldown
                    lunLastEmojiSentTime = now;
                    startEmojiCooldownUI();
                }
            }
        }
    }
}, true); // Use capture phase

function startEmojiCooldownUI() {
    if (lunEmojiCdInterval) clearInterval(lunEmojiCdInterval);
    const chatInput = document.querySelector(".sr-chatbox__input, .sr-chatbox input, input[placeholder*='chat']");
    const originalPlaceholder = chatInput ? chatInput.placeholder.split(" (")[0] : "Press Enter to chat";
    const emojiBtn = document.getElementById("spkmod-emoji-btn");
    
    // Add badge
    if (emojiBtn) {
        let badge = document.getElementById("spkmod-emoji-btn-cd");
        if (!badge) {
            badge = document.createElement("div");
            badge.id = "spkmod-emoji-btn-cd";
            badge.style.cssText = "position: absolute; top: -5px; right: -5px; background: red; color: white; border-radius: 50%; font-size: 10px; width: 14px; height: 14px; display: flex; justify-content: center; align-items: center; font-weight: bold;";
            emojiBtn.appendChild(badge);
        }
    }
    
    lunEmojiCdInterval = setInterval(() => {
        const remaining = Math.ceil((lunEmojiCooldownMs - (Date.now() - lunLastEmojiSentTime)) / 1000);
        if (remaining <= 0) {
            clearInterval(lunEmojiCdInterval);
            lunEmojiCdInterval = null;
            if (chatInput) chatInput.placeholder = originalPlaceholder;
            const badge = document.getElementById("spkmod-emoji-btn-cd");
            if (badge) badge.remove();
        } else {
            if (chatInput) chatInput.placeholder = `${originalPlaceholder} (CD: ${remaining}s)`;
            const badge = document.getElementById("spkmod-emoji-btn-cd");
            if (badge) badge.innerText = remaining;
        }
    }, 500);
}

// Emoji Picker Language Mutator
if (typeof spkmodI18nRenderers !== 'undefined') {
    spkmodI18nRenderers.push(() => {
        if (typeof lunEmojiPickerPanel !== 'undefined' && lunEmojiPickerPanel && typeof renderEmojiGrid === 'function') {
            renderEmojiGrid();
        }
    });
}
