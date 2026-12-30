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
document.body.appendChild(
	lunHudElements.hud = buildElement("div", {
		id: "spkmod-hud",
		className: (typeof gameState === "undefined" || !gameState ? "hidden" : "")
	}, [
		buildElement("div", {
			id: "spkmod-main"
		}, [
			buildElement("div", { id: "spkmod-header-row", style: "cursor: move; user-select: none; touch-action: none;" }, [
				lunPanelElements.headerBtn = buildElement("span", {
					id: "spkmod-header",
					innerText: t("header"),
					style: "cursor: move; user-select: none; touch-action: none; display: inline-block;",
					onclick: _ => {
						if (lunHudElements.hud && lunHudElements.hud.dataset.justDragged === "true") {
							return;
						}
						lunMenuFoldingLevel = (lunMenuFoldingLevel + 1) % 4;
						switch (lunMenuFoldingLevel) {
							case 0:
								document.querySelector("#spkmod-panel").style.display = "";
								lunHudElements.channelTracker.style.display = "";
								document.querySelector("#spkmod-hud").style.opacity = "";
								lunChannelTrackerNextTicks = 0;
								break;
							case 1:
								document.querySelector("#spkmod-panel").style.display = "none";
								break;
							case 2:
								lunHudElements.channelTracker.style.display = "none";
								break;
							case 3:
								document.querySelector("#spkmod-hud").style.opacity = "10%";
								break;
						}
					}
				})
			]),
			lunHudElements.playersNearby = buildElement("span", {
				innerText: t("playersNearby", 0)
			}),
			lunHudElements.zoneId = buildElement("span", {
				innerText: t("zoneId", "N/A")
			}),
			lunHudElements.expTrackerL1 = buildElement("span", {
				innerText: t("zeroExp")
			}),
			lunHudElements.expTrackerL2 = buildElement("span", {
				id: "spkmod-texpb",
				innerText: t("nextLevelNA")
			}),
			lunHudElements.currencyTracker = buildElement("span", {
				// innerText: t("currencyTracker", "--", "--", "--"),
				innerText: t("currencyTracker", "--", "--", "--").replace(/ 🟣.*/, ""),
				style: lunCurrencyTrackerEnabled ? "" : "display: none;"
			}),
			lunHudElements.sessionGoldTracker = buildElement("span", {
				innerText: t("sessionGoldText", "--", "--"),
				style: lunSessionGoldTrackerEnabled ? "" : "display: none;"
			}),
			lunHudElements.channelTracker = buildElement("span", {
				innerText: "...",
				style: lunChannelTrackerEnabled ? "" : "none"
			}),
			lunHudElements.fpsPingTracker = buildElement("span", {
				innerText: t("fpsPingText", "--", "--"),
				style: lunFpsPingEnabled ? "" : "display: none;"
			}),
			lunHudElements.speedometerTracker = buildElement("span", {
				innerText: t("speedometerText", "0.0"),
				style: lunSpeedometerEnabled ? "" : "display: none;"
			}),
			lunHudElements.resetTimerTracker = buildElement("span", {
				innerText: t("resetTimerText", "--", "--", "--"),
				style: lunResetTimerEnabled ? "" : "display: none;"
			}),
			lunHudElements.minigameTracker = buildElement("span", {
				innerText: t("minigameTrackerText", "--", "--"),
				style: lunMinigameTrackerEnabled ? "" : "display: none;"
			}),
			lunHudElements.footerMsg = buildElement("span", {
				id: "spkmod-footer",
				innerText: t("footerMsg"),
				style: "cursor: move; user-select: none;"
			}),
			lunHudElements.discordBtn = buildElement("button", {
				id: "spkmod-discord-btn",
				innerText: t("discordBtn"),
				value: "",
				style: (typeof window.speakiMobile !== "undefined" || (typeof navigator !== "undefined" && /mobi|android/i.test(navigator.userAgent))) ? "display: none !important;" : "",
				onclick: _ => {
					const discordUrl = "https://discord.gg/bruZhcwqRx";
					navigator.clipboard.writeText(discordUrl).then(() => {
						chatLog(t("discordCopiedMsg"));
					}).catch(() => {
						chatLog(discordUrl);
					});
				}
			})
		]),
		lunHudElements.panel = buildElement("div", {
			id: "spkmod-panel"
		}, [
			buildElement("div", { className: "spkmod-panel-cat" }, [
				lunPanelElements.danceBtn = buildElement("button", {
					className: "spkmod-panel-btn",
					innerText: t("dance"),
					value: "",
					onclick: _ => {
						window.wasDancing = true;
						if (typeof gameState !== "undefined" && gameState?.sendEmoteNow) {
							gameState.sendEmoteNow(Emotes.Dance || 16);
						}
					}
				}),
				lunPanelElements.faintBtn = buildElement("button", {
					className: "spkmod-panel-btn",
					innerText: t("faintOn"),
					value: "",
					disabled: isFaintBlockedZone(),
					onclick: _ => {
						if (isFaintBlockedZone()) return;
						if (typeof gameState !== "undefined" && gameState?.sendEmoteNow) gameState.sendEmoteNow(15);
					}
				}),
				lunPanelElements.autoJumpBtn = buildElement("button", {
					id: "spkmod-autojump-btn",
					className: "spkmod-panel-btn",
					innerText: t(window.AutoJumpActive ? "autoJumpOn" : "autoJumpOff"),
					value: "",
					onclick: e => {
						window.AutoJumpActive = !window.AutoJumpActive;
						setText(e.target, t(window.AutoJumpActive ? "autoJumpOn" : "autoJumpOff"));
						if (window.AutoJumpActive) {
							chatLog(t("autoJumpActivatedMsg"));
							autoJumpLoop();
						} else {
							chatLog(t("autoJumpDeactivatedMsg"));
							clearTimeout(window.__autoJumpTimeoutId);
						}
					}
				})
			]),
			buildElement("div", { className: "spkmod-panel-cat" }, [
				lunPanelElements.heartsBtn = buildElement("button", {
					className: "spkmod-panel-btn",
					innerText: t("hearts"),
					value: "",
					onclick: _ => {
						triggerHearts();
					}
				}),
				lunPanelElements.autoFaintBtn = buildElement("button", {
					id: "spkmod-autofaint-btn",
					className: "spkmod-panel-btn",
					innerText: t(window.AutoFaintActive ? "aFaintOn" : "aFaintOff"),
					value: "",
					disabled: isFaintBlockedZone(),
					onclick: e => {
						if (isFaintBlockedZone()) return;
						window.AutoFaintActive = !window.AutoFaintActive;
						setText(e.target, t(window.AutoFaintActive ? "aFaintOn" : "aFaintOff"));
						if (window.AutoFaintActive) {
							if (typeof autoFaintLoop === "function") autoFaintLoop();
						} else {
							clearTimeout(window.__autoFaintTimeoutId);
						}
					}
				}),
				lunPanelElements.autoHeartsBtn = buildElement("button", {
					id: "spkmod-autohearts-btn",
					className: "spkmod-panel-btn",
					innerText: t(window.AutoHeartsActive ? "autoHeartsOn" : "autoHeartsOff"),
					value: "",
					onclick: e => {
						window.AutoHeartsActive = !window.AutoHeartsActive;
						setText(e.target, t(window.AutoHeartsActive ? "autoHeartsOn" : "autoHeartsOff"));
						if (window.AutoHeartsActive) {
							chatLog(t("autoHeartsActivatedMsg"));
							autoHeartsLoop();
						} else {
							chatLog(t("autoHeartsDeactivatedMsg"));
							clearTimeout(window.__autoHeartsTimeoutId);
						}
					}
				})
			]),
			buildElement("div", { className: "spkmod-panel-cat" }, [
				lunPanelElements.petDanceBtn = buildElement("button", {
					id: "spkmod-petdance-btn",
					className: "spkmod-panel-btn",
					innerText: t(window.PetDanceActive ? "petDanceOn" : "petDanceOff") || (window.PetDanceActive ? "Pet Dance ⏸️" : "Pet Dance ▶️"),
					value: "",
					onclick: e => {
						togglePetDance(e.target);
					}
				}),
				lunPanelElements.justPetBtn = buildElement("button", {
					id: "spkmod-justpet-btn",
					className: "spkmod-panel-btn",
					innerText: t(window.JustPetActive ? "justPetOn" : "justPetOff") || (window.JustPetActive ? "Just Pet ⏸️" : "Just Pet ▶️"),
					value: "",
					onclick: e => {
						toggleJustPet(e.target);
					}
				}),
				lunPanelElements.ritualBtn = buildElement("button", {
					id: "spkmod-ritual-btn",
					className: "spkmod-panel-btn",
					innerText: t(window.RitualState === 0 ? "ritualOff" : (window.RitualState === 1 ? "ritualOn" : "ritualInverted")),
					disabled: isRitualDanceBlockedArea(),
					value: "",
					onclick: e => {
						toggleRitual(e.target);
					}
				})
			]),
			buildElement("div", { className: "spkmod-panel-cat" }, [
				lunPanelElements.autoMopBtn = buildElement("button", {
					id: "spkmod-automop-btn",
					className: "spkmod-panel-btn",
					innerText: t(window.AutoMopActive ? "autoMopOn" : "autoMopOff") || (window.AutoMopActive ? "Mop ⏸️" : "Mop ▶️"),
					value: "",
					onclick: e => {
						if (typeof toggleAutoMop === "function") toggleAutoMop(e.target);
					}
				}),
				lunPanelElements.hyperShakeBtn = buildElement("button", {
					id: "spkmod-hypershake-main-btn",
					className: "spkmod-panel-btn",
					innerText: window.HyperShakeActive ? t("hyperShakeOn") : t("hyperShakeOff"),
					value: "",
					onclick: e => {
						window.HyperShakeActive = !window.HyperShakeActive;

						if (window.HyperShakeActive) {
							window.ShakeActive = false;
							window.SuperShakeActive = false;
							window.BeyBladeActive = false;
							window.MoonwalkActive = false;
							window.ReverseBeyBladeActive = false;
							if (window.vibrateTimer) clearInterval(window.vibrateTimer);
							window.vibrateTimer = setInterval(() => {
								if (!gameState || !gameState.playerContainer) return;
								const base = gameState.cameraController?.cameraYaw || 0;
								gameState.playerContainer.rotation.y = base + (Math.random() - 0.5) * 1.5;
								gameState.moveSendAccumulator = 1;
							}, 25);
							updateMovementButtonsUI();
							chatLog(t("hyperShakeActivatedMsg"));
						} else {
							if (window.vibrateTimer) {
								clearInterval(window.vibrateTimer);
								window.vibrateTimer = null;
							}
							updateMovementButtonsUI();
							if (gameState.playerContainer && gameState.cameraController) {
								gameState.playerContainer.rotation.y = gameState.cameraController.cameraYaw;
								gameState.moveSendAccumulator = 1;
							}
							chatLog(t("hyperShakeDeactivatedMsg"));
						}
					}
				})
			]),

			buildElement("div", { className: "spkmod-panel-cat" }, [
				lunPanelElements.shakeBtn = buildElement("button", {
					id: "spkmod-shake-main-btn",
					className: "spkmod-panel-btn",
					innerText: window.ShakeActive ? t("shakeOn") : t("shakeOff"),
					value: "",
					onclick: e => {
						window.ShakeActive = !window.ShakeActive;
						
						if (window.ShakeActive) {
							window.SuperShakeActive = false;
							window.HyperShakeActive = false;
							if (window.vibrateTimer) { clearInterval(window.vibrateTimer); window.vibrateTimer = null; }
							window.BeyBladeActive = false;
							window.MoonwalkActive = false;
							window.ReverseBeyBladeActive = false;
							updateMovementButtonsUI();
							chatLog(t("shakeActivatedMsg"));
						} else {
							updateMovementButtonsUI();
							if (gameState.playerContainer && gameState.cameraController) {
								gameState.playerContainer.rotation.y = gameState.cameraController.cameraYaw;
								gameState.moveSendAccumulator = 1;
							}
							chatLog(t("shakeDeactivatedMsg"));
						}
					}
				}),
				lunPanelElements.superShakeBtn = buildElement("button", {
					id: "spkmod-supershake-main-btn",
					className: "spkmod-panel-btn",
					innerText: window.SuperShakeActive ? t("superShakeOn") : t("superShakeOff"),
					value: "",
					onclick: e => {
						window.SuperShakeActive = !window.SuperShakeActive;

						if (window.SuperShakeActive) {
							window.ShakeActive = false;
							window.HyperShakeActive = false;
							if (window.vibrateTimer) { clearInterval(window.vibrateTimer); window.vibrateTimer = null; }
							window.BeyBladeActive = false;
							window.MoonwalkActive = false;
							window.ReverseBeyBladeActive = false;
							updateMovementButtonsUI();
							chatLog(t("superShakeActivatedMsg"));
						} else {
							updateMovementButtonsUI();
							if (gameState.playerContainer && gameState.cameraController) {
								gameState.playerContainer.rotation.y = gameState.cameraController.cameraYaw;
								gameState.moveSendAccumulator = 1;
							}
							chatLog(t("superShakeDeactivatedMsg"));
						}
					}
				}),
				lunPanelElements.partnerDanceBtn = buildElement("button", {
					id: "spkmod-partner-dance-btn",
					className: "spkmod-panel-btn",
					innerText: t(window.PartnerDanceState === 1 ? "partnerDanceOn" : (window.PartnerDanceState === 2 ? "partnerDanceInverted" : "partnerDanceOff")) || (window.PartnerDanceState === 0 ? "8 Dance ▶️" : (window.PartnerDanceState === 1 ? "8 Dance ⏸️" : "Rev 8 ⏸️")),
					disabled: isRitualDanceBlockedArea(),
					value: "",
					onclick: e => {
						togglePartnerDance(e.target);
					}
				})
			]),

			buildElement("div", { className: "spkmod-panel-cat" }, [
				buildElement("button", {
					id: "spkmod-moonwalk-main-btn",
					className: "spkmod-panel-btn",
					innerText: window.MoonwalkActive ? t("moonwalkOn") : t("moonwalkOff"),
					value: "",
					onclick: e => {
						window.MoonwalkActive = !window.MoonwalkActive;

						if (window.MoonwalkActive) {
							window.BeyBladeActive = false;
							window.ShakeActive = false;
							window.SuperShakeActive = false;
							window.HyperShakeActive = false;
							if (window.vibrateTimer) { clearInterval(window.vibrateTimer); window.vibrateTimer = null; }
							window.ReverseBeyBladeActive = false;
							if (gameState && gameState.playerContainer) {
								window.moonwalkLockedYaw = gameState.playerContainer.rotation.y;
							}
							updateMovementButtonsUI();
							chatLog(t("moonwalkActivatedMsg"));
						} else {
							window.moonwalkLockedYaw = null;
							updateMovementButtonsUI();
							if (gameState && gameState.playerContainer && gameState.cameraController) {
								gameState.playerContainer.rotation.y = gameState.cameraController.cameraYaw;
								gameState.moveSendAccumulator = 1;
							}
							chatLog(t("moonwalkDeactivatedMsg"));
						}
					}
				}),
				lunPanelElements.panelFollowBtn = buildElement("button", {
					id: "spkmod-follow-main-btn",
					className: "spkmod-panel-btn",
					innerText: lunFollowTargetName ? t("stopFollowing") : t("follow"),
					value: "",
					onclick: e => {
						if (lunFollowTargetName) {
							followPlayer(null);
						} else {
							const targetName = document.querySelector(".sr-party-target__name")?.innerText;
							if (targetName) {
								followPlayer(targetName);
							} else if (gameState && gameState.remotePlayers && gameState.remotePlayers.remotePlayers && gameState.remotePlayers.remotePlayers.size > 0) {
								const players = Array.from(gameState.remotePlayers.remotePlayers.values())
									.filter(p => p && p.container && p.info && p.info.name);
								if (players.length) {
									players.sort((a, b) => distanceToVector(a.container.position) - distanceToVector(b.container.position));
									followPlayer(players[0].info.name);
								} else {
									chatLog(t("playersRadarNone"));
								}
							} else {
								chatLog(t("playersRadarNone"));
							}
						}
					}
				}),
				lunPanelElements.freeCamBtn = buildElement("button", {
					className: "spkmod-panel-btn",
					innerText: t("freeCamOff"),
					style: "flex: 1;",
					disabled: (typeof isHideSeekMinigameActive === "function" && isHideSeekMinigameActive()) || (typeof isPvpSiegeMinigameActive === "function" && isPvpSiegeMinigameActive()),
					onclick: e => {
						if ((typeof isHideSeekMinigameActive === "function" && isHideSeekMinigameActive()) || (typeof isPvpSiegeMinigameActive === "function" && isPvpSiegeMinigameActive())) {
							if (typeof syncDroneButtonForHideSeek === "function") syncDroneButtonForHideSeek();
							return;
						}
						if (lunDroneModeActive) {
							if (typeof spkmodDisableDroneMode === "function") {
								spkmodDisableDroneMode(false);
							} else {
								lunDroneModeActive = false;
								if (lunPanelElements.freeCamBtn) setText(lunPanelElements.freeCamBtn, t("freeCamOff"));
								if (gameState.cameraController && gameState.playerContainer) {
									gameState.cameraController.target = gameState.playerContainer;
									console.log("[DroneMode] Deactivated. Target restored to player.");
									chatLog("Drone Mode OFF");
								}
							}
							return;
						}
						lunDroneModeActive = true;
						setText(lunPanelElements.freeCamBtn || e.target, t("freeCamOn"));
						if (lunDroneModeActive) {
							lunFirstPersonActive = false;
							if (lunPanelElements.firstPersonBtn) setText(lunPanelElements.firstPersonBtn, t("firstPersonOff"));
							if (lunTrueFirstPersonActive) {
								lunTrueFirstPersonActive = false;
								if (window.lunInvisibilityActive && typeof window.spkmodToggleInvisibility === "function") window.spkmodToggleInvisibility();
								if (lunPanelElements.trueFirstPersonBtn) setText(lunPanelElements.trueFirstPersonBtn, t("trueFirstPersonOff"));
							}
							if (gameState.playerContainer) {
								const remoteContainers = gameState.remotePlayers?.remotePlayers ? 
									Array.from(gameState.remotePlayers.remotePlayers.values()).map(rp => rp.container) : [];
								gameState.playerContainer.children.forEach(c => {
									if (remoteContainers.includes(c) || c === gameState.selfMinigameRing) return;
									c.visible = true;
								});
							}
							if (gameState.playerContainer && gameState.cameraController) {
								window.spkmodDroneTarget = { position: { x: gameState.playerContainer.position.x, y: gameState.playerContainer.position.y, z: gameState.playerContainer.position.z } };
								gameState.cameraController.target = window.spkmodDroneTarget;
								
								if (!gameState.cameraController._spkmodPatchedUpdate) {
									const origUpdate = gameState.cameraController.update;
									gameState.cameraController.update = function(dt) {
										if (lunDroneModeActive && ((typeof isHideSeekMinigameActive === "function" && isHideSeekMinigameActive()) || (typeof isPvpSiegeMinigameActive === "function" && isPvpSiegeMinigameActive()))) {
											if (typeof syncDroneButtonForHideSeek === "function") {
												syncDroneButtonForHideSeek();
											} else {
												lunDroneModeActive = false;
												if (gameState.playerContainer) this.target = gameState.playerContainer;
											}
										}
										if (lunDroneModeActive && window.spkmodDroneTarget) {
											const now = performance.now();
											window.lunDroneLastFrame = window.lunDroneLastFrame || now;
											const dtNormalized = Math.min(now - window.lunDroneLastFrame, 100) / 16.666;
											window.lunDroneLastFrame = now;

											let targetVX = 0;
											let targetVZ = 0;
											let targetVY = 0;

											if (typeof gamepadMoveVector !== 'undefined' && gamepadMoveVector) {
												targetVX = gamepadMoveVector.x;
												targetVZ = gamepadMoveVector.z;
											} else {
												let lx = 0, ly = 0;
												if (window.spkmodDroneKeys) {
													if (window.spkmodDroneKeys.w) ly -= 1;
													if (window.spkmodDroneKeys.s) ly += 1;
													if (window.spkmodDroneKeys.a) lx -= 1;
													if (window.spkmodDroneKeys.d) lx += 1;
												}
												if (lx !== 0 || ly !== 0) {
													const camYaw = this.cameraYaw || 0;
													targetVX = lx * Math.cos(camYaw) + ly * Math.sin(camYaw);
													targetVZ = -lx * Math.sin(camYaw) + ly * Math.cos(camYaw);
													const mag = Math.sqrt(targetVX * targetVX + targetVZ * targetVZ);
													targetVX /= mag;
													targetVZ /= mag;
												}
											}

											if (window.spkmodDroneKeys) {
												if (window.spkmodDroneKeys.up) targetVY += 1;
												if (window.spkmodDroneKeys.down) targetVY -= 1;
											}
											
											window.lunDroneVX = window.lunDroneVX || 0;
											window.lunDroneVZ = window.lunDroneVZ || 0;
											window.lunDroneVY = window.lunDroneVY || 0;
											
											const lerp = 1 - Math.pow(0.7, Math.max(0.001, dtNormalized));
											window.lunDroneVX += (targetVX - window.lunDroneVX) * lerp;
											window.lunDroneVZ += (targetVZ - window.lunDroneVZ) * lerp;
											window.lunDroneVY += (targetVY - window.lunDroneVY) * lerp;
											
											const speed = ((typeof window.lunDroneSpeed !== 'undefined' ? window.lunDroneSpeed : (typeof lunDroneSpeed !== 'undefined' ? lunDroneSpeed : 0.10)));
											
											// Stop completely if the velocity is extremely small to prevent endless micro-drifting
											if (Math.abs(window.lunDroneVX) < 0.001) window.lunDroneVX = 0;
											if (Math.abs(window.lunDroneVZ) < 0.001) window.lunDroneVZ = 0;
											if (Math.abs(window.lunDroneVY) < 0.001) window.lunDroneVY = 0;
											
											window.spkmodDroneTarget.position.x += window.lunDroneVX * speed * dtNormalized;
											window.spkmodDroneTarget.position.z += window.lunDroneVZ * speed * dtNormalized;
											window.spkmodDroneTarget.position.y += window.lunDroneVY * speed * dtNormalized;
										}
										
										origUpdate.call(this, dt);
										
										if (lunDroneModeActive && typeof this.snapToTarget === "function") {
											this.snapToTarget();
										}
									};
									gameState.cameraController._spkmodPatchedUpdate = true;
								}
								
								// Debugging hooks
								console.log("[DroneMode] Activated. Target:", window.spkmodDroneTarget);
								window.spkmodDebugCamera = () => {
									console.log("Camera Yaw:", gameState.cameraController.cameraYaw);
									console.log("Camera Pitch:", gameState.cameraController.cameraPitch);
									console.log("Camera Zoom:", gameState.cameraController.cameraZoomDistance);
									console.log("Camera Target:", gameState.cameraController.target);
									console.log("Camera Position:", gameState.cameraController.camera.position);
									console.log("Drone Keys:", window.spkmodDroneKeys);
								};
								chatLog("Drone Mode ON (Run spkmodDebugCamera() in console to debug)");
							}
						}
					}
				})
			]),


			buildElement("div", { className: "spkmod-panel-cat" }, [
				buildElement("button", {
					id: "spkmod-beyblade-main-btn",
					className: "spkmod-panel-btn",
					style: "width: 100%;",
					innerText: t(window.BeyBladeActive ? "beybladeOn" : "beybladeOff"),
					value: "",
					onclick: e => {
						window.BeyBladeActive = !window.BeyBladeActive;
						updateBeyBladeButtonText();
						if (window.BeyBladeActive) {
							window.ShakeActive = false;
							window.SuperShakeActive = false;
							window.HyperShakeActive = false;
							if (window.vibrateTimer) { clearInterval(window.vibrateTimer); window.vibrateTimer = null; }
							window.MoonwalkActive = false;
							window.ReverseBeyBladeActive = false;
							if (typeof updateReverseBeyBladeButtonText === "function") updateReverseBeyBladeButtonText(); 
							chatLog(t("beybladeActivatedMsg", window.BeyBladeSpeed || 1));
						} else {
							if (typeof updateReverseBeyBladeButtonText === "function") updateReverseBeyBladeButtonText(); 
							if (gameState && gameState.playerContainer && gameState.cameraController) {
								gameState.playerContainer.rotation.y = gameState.cameraController.cameraYaw;
								gameState.moveSendAccumulator = 1;
							}

							if (window.wasDancing) {
								setTimeout(() => {
									if (typeof gameState !== "undefined" && gameState?.sendEmoteNow) {
										gameState.sendEmoteNow(Emotes.Dance);
									}
								}, 150);
							}
							window.wasDancing = false;
							chatLog(t("beybladeDeactivatedMsg"));
						}
					}
				}),
				buildElement("button", {
					id: "spkmod-reversebeyblade-main-btn",
					className: "spkmod-panel-btn",
					style: "width: 100%;",
					innerText: t(window.ReverseBeyBladeActive ? "reversebeybladeOn" : "reversebeybladeOff"),
					value: "",
					onclick: e => {
						window.ReverseBeyBladeActive = !window.ReverseBeyBladeActive;
						updateReverseBeyBladeButtonText();

						if (window.ReverseBeyBladeActive) {
							window.BeyBladeActive = false;
							window.ShakeActive = false;
							window.SuperShakeActive = false;
							window.HyperShakeActive = false;
							if (window.vibrateTimer) { clearInterval(window.vibrateTimer); window.vibrateTimer = null; }
							window.MoonwalkActive = false;
							updateBeyBladeButtonText();
							chatLog(t("reversebeybladeActivatedMsg", window.BeyBladeSpeed || 1));
						} else {
							if (gameState && gameState.playerContainer && gameState.cameraController) {
								gameState.playerContainer.rotation.y = gameState.cameraController.cameraYaw;
								gameState.moveSendAccumulator = 1;
							}

							if (window.wasDancing) {
								setTimeout(() => {
									if (typeof gameState !== "undefined" && gameState?.sendEmoteNow) {
										gameState.sendEmoteNow(Emotes.Dance);
									}
								}, 150);
							}
							window.wasDancing = false;
							chatLog(t("reversebeybladeDeactivatedMsg"));
						}
					}
				})
			]),

			buildElement("div", {
				className: "spkmod-panel-cat",
				style: "display: flex; flex-direction: column; width: 100%; box-sizing: border-box; background: rgba(0,0,0,0.4); border: 1.5px solid #fff; border-radius: 6px; padding: 4px 10px;"
			}, [
				buildElement("div", {
					style: "display: flex; align-items: center; justify-content: space-between; width: 100%;"
				}, [
					lunPanelElements.speedLabel = buildElement("span", {
						style: "color: #fff; font-size: 11px; font-weight: bold; user-select: none;",
						innerText: t("speedLabel")
					}),
					lunPanelElements.speedValue = buildElement("span", {
						style: "color: #fff; font-size: 11px; font-weight: bold; user-select: none;",
						innerText: "x" + (window.BeyBladeSpeed || 1)
					})
				]),
				buildElement("input", {
					type: "range",
					min: "0.1",
					max: "4.0",
					step: "0.1",
					value: window.BeyBladeSpeed || 1,
					style: "width: 100%; height: 3px; accent-color: #fff; cursor: pointer; margin: 4px 0 0 0;",
					oninput: e => {
						window.BeyBladeSpeed = parseFloat(e.target.value);
						setText(lunPanelElements.speedValue, "x" + window.BeyBladeSpeed);
						updateBeyBladeButtonText();
						updateReverseBeyBladeButtonText();
					}
				})
			]),

			(function() {
				// Zoom step cycle helper (5-10-15-20-30-40-50-60-70-80-90-5)
				window.LUN_ZOOM_STEPS = [5, 10, 15, 20, 30, 40, 50, 60, 70, 80, 90];
				window.LUN_MIN_ZOOM = 3;
				window.LUN_MAX_ZOOM = typeof lunMaxZoom === "number" ? lunMaxZoom : 90;
				window.lunZoomIndex = -1;

				window.cycleCameraZoom = function() {
					if (typeof isPvpSiegeMinigameActive === "function" && isPvpSiegeMinigameActive()) {
						if (typeof syncDroneButtonForHideSeek === "function") syncDroneButtonForHideSeek();
						return;
					}
					if (typeof gameState === "undefined" || !gameState?.cameraController) {
						if (typeof chatLog !== "undefined") chatLog("Camera not ready.");
						return;
					}
					const hideSeekMaxZoom = typeof LUN_VANILLA_MAX_ZOOM === "number" ? LUN_VANILLA_MAX_ZOOM : 12;
					const steps = (typeof isHideSeekMinigameActive === "function" && isHideSeekMinigameActive()) ? [5, 10, hideSeekMaxZoom] : window.LUN_ZOOM_STEPS;
					const curZoom = Math.round(gameState.cameraController.cameraZoomDistance || 12);
					const matchIdx = steps.indexOf(curZoom);
					if (matchIdx !== -1) {
						window.lunZoomIndex = (matchIdx + 1) % steps.length;
					} else if (window.lunZoomIndex === -1) {
						window.lunZoomIndex = 0;
					} else {
						window.lunZoomIndex = (window.lunZoomIndex + 1) % steps.length;
					}
					const targetZoom = steps[window.lunZoomIndex];
					gameState.cameraController.cameraZoomDistance = targetZoom;
					if (typeof chatLog !== "undefined") {
						chatLog(t("zoomSetMsg", targetZoom));
					}
					window.updateZoomButtonText();
				};

				window.updateZoomButtonText = function() {
					if (!lunPanelElements.zoomBtn) return;
					const cur = (typeof gameState !== "undefined" && gameState?.cameraController?.cameraZoomDistance) 
						? Math.round(gameState.cameraController.cameraZoomDistance) 
						: (window.lunZoomIndex >= 0 ? window.LUN_ZOOM_STEPS[window.lunZoomIndex] : 12);
					setText(lunPanelElements.zoomBtn, t("zoomBtn", cur));
				};
				return null;
			})(),

			buildElement("div", { className: "spkmod-panel-cat" }, [
				lunPanelElements.turnToCameraBtn = buildElement("button", {
					className: "spkmod-panel-btn",
					innerText: t("turnToCamera"),
					value: "",
					onclick: _ => {
						if (gameState && gameState.playerContainer && gameState.cameraController) {
							gameState.playerContainer.rotation.y = gameState.cameraController.cameraYaw;
							window.moonwalkLockedYaw = gameState.cameraController.cameraYaw;
							gameState.moveSendAccumulator = 1;
						}
					}
				}),
				lunPanelElements.viewClipBtn = buildElement("button", {
					className: "spkmod-panel-btn",
					innerText: t("viewClipOff"),
					value: "",
					onclick: e => {
						lunViewClip = !lunViewClip;
						e.target.innerText = lunViewClip ? t("viewClipOn") : t("viewClipOff");
					}
				})
			]),

			buildElement("div", { className: "spkmod-panel-cat" }, [
				lunPanelElements.lockCameraBtn = buildElement("button", {
					className: "spkmod-panel-btn",
					innerText: t("lockCamera"),
					value: "",
					onclick: e => {
						lunCameraLocked = !lunCameraLocked;
						e.target.innerText = lunCameraLocked ? t("unlockCamera") : t("lockCamera");
					}
				}),
				lunPanelElements.turntableBtn = buildElement("button", {
					id: "spkmod-turntable-btn",
					className: "spkmod-panel-btn",
					innerText: t(window.TurntableActive === 1 ? "turntableOn" : (window.TurntableActive === 2 ? "turntableHalf" : "turntableOff")),
					value: "",
					onclick: e => {
						toggleTurntable(e.target);
					}
				})
			]),

			buildElement("div", { className: "spkmod-panel-cat" }, [
				lunPanelElements.nametagsBtn = buildElement("button", {
					id: "lun-nametags-btn",
					className: "spkmod-panel-btn",
					innerText: t(NAMETAG_MODES[lunNametagMode] + "Btn") || t("showAllNametagsBtn"),
					value: "",
					onclick: () => {
						lunNametagMode = (lunNametagMode + 1) % 4;
						window.lunNametagMode = lunNametagMode;
						if (window.localStorage) {
							try { localStorage.setItem("spkmod-nametag-mode", String(lunNametagMode)); } catch (_) {}
						}
						if (lunNametagMode === 2) {
							fetchFriendsList(true);
						}
						refreshAllNametags();
						if (lunPanelElements.nametagsBtn) {
							setText(lunPanelElements.nametagsBtn, t(NAMETAG_MODES[lunNametagMode] + "Btn"));
						}
					}
				}),
				lunPanelElements.chowayoBtn = buildElement("button", {
					id: "spkmod-chowayo-btn",
					className: "spkmod-panel-btn",
					innerText: t("chowayo") || "Chowayo",
					value: "",
					onclick: e => {
						if (typeof gameState !== "undefined" && gameState?.sendEmoteNow) {
							gameState.sendEmoteNow(typeof Emotes !== "undefined" ? Emotes.MinigameJoayo || 3 : 3);
						}
					}
				})
			]),

			buildElement("div", { className: "spkmod-panel-cat" }, [
				lunPanelElements.zoomBtn = buildElement("button", {
					id: "spkmod-zoom-btn",
					className: "spkmod-panel-btn",
					innerText: t("zoomBtn", (typeof gameState !== "undefined" && gameState?.cameraController?.cameraZoomDistance) ? Math.round(gameState.cameraController.cameraZoomDistance) : 12),
					value: "",
					disabled: typeof isPvpSiegeMinigameActive === "function" && isPvpSiegeMinigameActive(),
					onclick: () => {
						if (typeof isPvpSiegeMinigameActive === "function" && isPvpSiegeMinigameActive()) return;
						if (typeof window.cycleCameraZoom === "function") window.cycleCameraZoom();
					}
				}),
				lunPanelElements.vehicleToggleBtn = buildElement("button", {
					id: "spkmod-vehicle-toggle-btn",
					className: "spkmod-panel-btn" + (window.spkmodCarSystemEnabled === false ? " hidden" : ""),
					innerText: typeof window.spkmodGetVehicleQuickToggleLabel === "function" ? window.spkmodGetVehicleQuickToggleLabel() : "🚗 Vehicle OFF",
					title: "Quick Toggle Vehicle (Alt+X)",
					value: "",
					onclick: () => {
						if (typeof window.spkmodToggleActiveVehicle === "function") window.spkmodToggleActiveVehicle();
					}
				})
			]),

			lunPanelElements.resetCameraBtn = buildElement("button", {
				className: "spkmod-panel-btn hidden",
				innerText: t("resetCamera"),
				value: "",
				onclick: _ => {
					watchPlayer();
					stopStare();
				}
			}),
			buildElement("div", { className: "spkmod-panel-cat", id: "spkmod-camera-modes-cat" }, [
				lunPanelElements.firstPersonBtn = buildElement("button", {
					className: "spkmod-panel-btn",
					innerText: t("firstPersonOff"),
					disabled: typeof isPvpSiegeMinigameActive === "function" && isPvpSiegeMinigameActive(),
					onclick: e => {
						if (typeof isPvpSiegeMinigameActive === "function" && isPvpSiegeMinigameActive()) {
							if (typeof syncDroneButtonForHideSeek === "function") syncDroneButtonForHideSeek();
							return;
						}
						lunFirstPersonActive = !lunFirstPersonActive;
						setText(e.target, t(lunFirstPersonActive ? "firstPersonOn" : "firstPersonOff"));
						if (lunFirstPersonActive) {
							if (lunTrueFirstPersonActive) {
								lunTrueFirstPersonActive = false;
								if (window.lunInvisibilityActive && typeof window.spkmodToggleInvisibility === "function") window.spkmodToggleInvisibility();
								if (lunPanelElements.trueFirstPersonBtn) setText(lunPanelElements.trueFirstPersonBtn, t("trueFirstPersonOff"));
							}
							if (typeof spkmodDisableDroneMode === "function") {
								spkmodDisableDroneMode(true);
							} else {
								lunDroneModeActive = false;
								if (lunPanelElements.freeCamBtn) setText(lunPanelElements.freeCamBtn, t("freeCamOff"));
							}
							if (typeof gameState !== "undefined" && gameState?.cameraController) {
								gameState.cameraController.cameraZoomDistance = 3;
								gameState.cameraController.cameraPitch = lunFirstPersonPitch;
								lunViewClip = true;
								if (lunPanelElements.viewClipBtn) setText(lunPanelElements.viewClipBtn, t("viewClipOn"));
							}
							if (typeof gameState !== "undefined" && gameState?.playerContainer) {
								const remoteContainers = gameState.remotePlayers?.remotePlayers ? 
									Array.from(gameState.remotePlayers.remotePlayers.values()).map(rp => rp.container) : [];
								gameState.playerContainer.children.forEach(c => {
									if (!remoteContainers.includes(c)) c.visible = false;
								});
							}
						} else {
							if (typeof gameState !== "undefined" && gameState?.playerContainer) {
								const remoteContainers = gameState.remotePlayers?.remotePlayers ? 
									Array.from(gameState.remotePlayers.remotePlayers.values()).map(rp => rp.container) : [];
								gameState.playerContainer.children.forEach(c => {
									if (remoteContainers.includes(c) || c === gameState.selfMinigameRing) return;
									c.visible = true;
								});
							}
							if (typeof gameState !== "undefined" && gameState?.cameraController) {
								gameState.cameraController.cameraZoomDistance = 12;
								lunViewClip = false;
								if (lunPanelElements.viewClipBtn) setText(lunPanelElements.viewClipBtn, t("viewClipOff"));
							}
						}
					}
				}),
				lunPanelElements.trueFirstPersonBtn = buildElement("button", {
					className: "spkmod-panel-btn",
					innerText: t("trueFirstPersonOff"),
					disabled: typeof isPvpSiegeMinigameActive === "function" && isPvpSiegeMinigameActive(),
					onclick: e => {
						if (typeof isPvpSiegeMinigameActive === "function" && isPvpSiegeMinigameActive()) {
							if (typeof syncDroneButtonForHideSeek === "function") syncDroneButtonForHideSeek();
							return;
						}
						lunTrueFirstPersonActive = !lunTrueFirstPersonActive;
						setText(e.target, t(lunTrueFirstPersonActive ? "trueFirstPersonOn" : "trueFirstPersonOff"));
						if (lunTrueFirstPersonActive) {
							if (lunFirstPersonActive) {
								lunFirstPersonActive = false;
								if (lunPanelElements.firstPersonBtn) setText(lunPanelElements.firstPersonBtn, t("firstPersonOff"));
							}
							if (typeof spkmodDisableDroneMode === "function") {
								spkmodDisableDroneMode(true);
							} else {
								lunDroneModeActive = false;
								if (lunPanelElements.freeCamBtn) setText(lunPanelElements.freeCamBtn, t("freeCamOff"));
							}

							// Enable 👻 invisibility
							if (!window.lunInvisibilityActive && typeof window.spkmodToggleInvisibility === "function") {
								window.spkmodToggleInvisibility();
							}

							if (typeof gameState !== "undefined" && gameState?.cameraController) {
								gameState.cameraController.cameraZoomDistance = 0.05;
								lunViewClip = true;
								if (lunPanelElements.viewClipBtn) setText(lunPanelElements.viewClipBtn, t("viewClipOn"));
							}
						} else {
							// Disable 👻 invisibility
							if (window.lunInvisibilityActive && typeof window.spkmodToggleInvisibility === "function") {
								window.spkmodToggleInvisibility();
							}

							if (typeof gameState !== "undefined" && gameState?.cameraController) {
								gameState.cameraController.cameraZoomDistance = 12;
								lunViewClip = false;
								if (lunPanelElements.viewClipBtn) setText(lunPanelElements.viewClipBtn, t("viewClipOff"));
							}
						}
					}
				})
			]),
			buildElement("div", { className: "spkmod-panel-cat" }, [
				lunPanelElements.fpsBoostHudBtn = buildElement("button", {
					id: "spkmod-fps-boost-btn",
					className: "spkmod-panel-btn",
					style: "padding: 5px 6px; font-size: 11px; flex: 1; text-align: center; font-weight: bold; cursor: pointer;",
					innerText: "⚡ " + tCustom("fpsBoostBtnPrefix", "FPS Boost") + ": " + tCustom("fpsPresetOff", "Off"),
					onclick: (e) => {
						e.preventDefault();
						if (typeof window.spkmodCycleFpsPreset === "function") window.spkmodCycleFpsPreset();
					}
				})
			]),
			buildElement("div", { className: "spkmod-panel-cat", style: "display: flex; gap: 4px;" }, [
				lunPanelElements.localEffectsBtn = buildElement("button", {
					className: "spkmod-panel-btn",
					style: "padding: 6px; font-size: 11px; flex: 1; text-align: center; font-weight: bold; cursor: pointer;",
					innerText: t("localEffectsBtn"),
					onclick: (e) => {
						e.preventDefault();
						if (typeof toggleEffectsModal === "function") {
							toggleEffectsModal();
						} else if (lunHudElements.effectsModal) {
							const isHidden = lunHudElements.effectsModal.classList.toggle("hidden");
							if (!isHidden) {
								if (typeof bringToFront === "function") bringToFront(lunHudElements.effectsModal);
								if (typeof positionModalNicely === "function") positionModalNicely(lunHudElements.effectsModal);
								if (typeof updateLocalEditsUI === "function") updateLocalEditsUI();
							}
						}
					}
				}),
				lunPanelElements.localEditsBtn = buildElement("button", {
					className: "spkmod-panel-btn",
					style: "padding: 6px; font-size: 11px; flex: 1; text-align: center; font-weight: bold; cursor: pointer;",
					innerText: t("localEditsBtn") || "🎨 Local Edits",
					onclick: (e) => {
						e.preventDefault();
						if (typeof toggleLocalEditsModal === "function") {
							toggleLocalEditsModal();
						} else if (lunHudElements.editsModal) {
							const isHidden = lunHudElements.editsModal.classList.toggle("hidden");
							if (!isHidden) {
								if (typeof bringToFront === "function") bringToFront(lunHudElements.editsModal);
								if (typeof positionModalNicely === "function") positionModalNicely(lunHudElements.editsModal);
								if (typeof updateLocalEditsUI === "function") updateLocalEditsUI();
							}
						}
					}
				})
			]),
			buildElement("div", {
				className: "spkmod-panel-cat"
			}, [
				lunPanelElements.walkToPortalBtn = buildElement("button", {
					className: "spkmod-panel-btn",
					style: "flex: 0 0 auto; min-width: max-content; padding: 4px 8px;",
					innerText: t("goTo"),
					value: "",
					onclick: e => {
						if (lunWalkToPortal == -1) {
							lunWalkToPortal = lunPanelElements.targetZone.value - 0;
							setText(e.target, t("stopWalking"));
							chatLog(t("walkingToMsg", lunPanelElements.targetZone.options[lunPanelElements.targetZone.selectedIndex].innerText, lunWalkToPortal));
						} else {
							resetWalkToPortal();
							chatLog(t("stoppedWalkingMsg"));
						}

						e.target.blur();
						lunPanelElements.targetZone.blur();
					}
				}),
				lunPanelElements.targetZone = buildElement("select", {
					className: "spkmod-panel-combo",
					style: "flex: 1; width: 0; min-width: 0; height: 28px; padding: 0 4px; font-size: 9.5pt; box-sizing: border-box;"
				}),
				lunPanelElements.langSelect = buildElement("select", {
					className: "spkmod-panel-combo",
					style: "flex: 0 0 74px; width: 74px; height: 28px; padding: 0 4px; font-size: 9pt; box-sizing: border-box;",
					value: spkmodLang,
					onchange: e => {
						setLanguage(e.target.value);
					}
				}, Object.keys(spkmodTranslations).map(code => buildElement("option", {
					value: code,
					innerText: spkmodTranslations[code].langName,
					selected: code === spkmodLang
				})))
			]),
			// Row 1: System & Controls
			buildElement("div", {
				className: "spkmod-panel-cat"
			}, [
				lunPanelElements.settingsBtn = buildElement("button", {
					id: "spkmod-settings-btn",
					className: "spkmod-panel-btn",
					style: "flex: 1; height: 28px; padding: 0; display: inline-flex; align-items: center; justify-content: center; font-size: 12pt; cursor: pointer;",
					innerText: "⚙️",
					onclick: _ => {
						toggleSettingsModal();
					}
				}),
				lunPanelElements.muteBtn = buildElement("button", {
					id: "spkmod-mute-btn",
					className: "spkmod-panel-btn",
					style: "flex: 1; height: 28px; padding: 0; display: inline-flex; align-items: center; justify-content: center; font-size: 12pt; cursor: pointer;",
					innerText: (typeof isGameMuted === "function" && isGameMuted()) ? "🔇" : "🔊",
					onclick: _ => {
						if (typeof toggleGameMute === "function") toggleGameMute();
					}
				}),
				lunPanelElements.invisibleBtn = buildElement("button", {
					id: "spkmod-invisible-ghost-btn",
					className: "spkmod-panel-btn",
					style: "flex: 1; height: 28px; padding: 0; display: inline-flex; align-items: center; justify-content: center; font-size: 12pt; cursor: pointer;" + (window.lunInvisibilityActive ? " background: #5a2e2e !important;" : ""),
					innerText: "👻",
					onclick: _ => {
						if (window.spkmodToggleInvisibility) window.spkmodToggleInvisibility();
					}
				}),
				lunPanelElements.hotkeysBtn = buildElement("button", {
					id: "spkmod-hotkeys-btn",
					className: "spkmod-panel-btn",
					style: "flex: 1; height: 28px; padding: 0; display: inline-flex; align-items: center; justify-content: center; font-size: 12pt; cursor: pointer;",
					innerText: "⌨️",
					onclick: _ => {
						toggleHotkeysModal();
					}
				}),
				lunPanelElements.patchNotesBtn = buildElement("button", {
					id: "spkmod-patchnotes-btn",
					className: "spkmod-panel-btn",
					style: "flex: 1; height: 28px; padding: 0; display: inline-flex; align-items: center; justify-content: center; font-size: 12pt; cursor: pointer;",
					innerText: "📰",
					onclick: _ => {
						togglePatchNotesModal();
					}
				}),
				lunPanelElements.infoBtn = buildElement("button", {
					id: "spkmod-info-btn",
					className: "spkmod-panel-btn",
					style: "flex: 1; height: 28px; padding: 0; display: inline-flex; align-items: center; justify-content: center; font-size: 12pt; cursor: pointer;",
					innerText: "ℹ️",
					onclick: _ => {
						toggleInfoModal();
					}
				}),
				lunPanelElements.dragBtn = buildElement("button", {
					id: "spkmod-drag-btn",
					className: "spkmod-panel-btn",
					style: "flex: 1; height: 28px; padding: 0; display: inline-flex; align-items: center; justify-content: center; font-size: 12pt; cursor: grab;",
					innerText: "⚓",
					ondblclick: (e) => {
						const isLocked = lunHudElements.hud.dataset.spkmodLocked === "true";
						if (isLocked) {
							lunHudElements.hud.dataset.spkmodLocked = "false";
							e.target.innerText = "⚓";
							e.target.style.cursor = "grab";
							if (window.localStorage) localStorage.setItem("spkmod-hud-locked", "false");
						} else {
							lunHudElements.hud.dataset.spkmodLocked = "true";
							e.target.innerText = "🔒";
							e.target.style.cursor = "not-allowed";
							if (window.localStorage) localStorage.setItem("spkmod-hud-locked", "true");
						}
						if (typeof updateHudIconTooltips === "function") {
							updateHudIconTooltips();
						}
					}
				}),
				lunPanelElements.aiNpcBtn = buildElement("button", {
					id: "spkmod-ai-npc-btn",
					className: "spkmod-panel-btn hidden",
					style: "flex: 1; height: 28px; padding: 0; display: inline-flex; align-items: center; justify-content: center; font-size: 12pt; cursor: pointer; position: relative;",
					onclick: (e) => {
						e.preventDefault();
						const gs = typeof gameState !== "undefined" ? gameState : window.gameState;
						const direct = gs?.onNpcInteract;
						const targeting = gs?.parts?.targeting;
						const fn = direct || targeting?.onNpcInteract;
						if (typeof fn === "function") fn.call(direct ? gs : targeting, "speakiGuide");
					}
				}, [
					buildElement("span", {
						id: "spkmod-ai-npc-btn-icon",
						style: "display: inline-flex; align-items: center; justify-content: center; pointer-events: none;",
						innerHTML: renderSpkmodInlineEmojis(":SPK_33:", "height: 20px; width: 20px; object-fit: contain; display: block; pointer-events: none; user-select: none;")
					})
				])
			]),
			// Row 2: World & Gameplay
			buildElement("div", {
				className: "spkmod-panel-cat"
			}, [
				lunPanelElements.mapBtn = buildElement("button", {
					id: "spkmod-map-btn",
					className: "spkmod-panel-btn",
					style: "flex: 1; height: 28px; padding: 0; display: inline-flex; align-items: center; justify-content: center; font-size: 12pt; cursor: pointer;",
					innerText: "🗺️",
					onclick: _ => {
						toggleMapModal();
					}
				}),
				lunPanelElements.questsBtn = buildElement("button", {
					id: "spkmod-quests-btn",
					className: "spkmod-panel-btn",
					style: "flex: 1; height: 28px; padding: 0; display: inline-flex; align-items: center; justify-content: center; font-size: 12pt; cursor: pointer; position: relative;",
					innerText: "📋",
					onclick: _ => {
						if (typeof toggleQuestsModal === "function") toggleQuestsModal();
					}
				}),
				lunPanelElements.statsBtn = buildElement("button", {
					id: "spkmod-stats-btn",
					className: "spkmod-panel-btn",
					style: "flex: 1; height: 28px; padding: 0; display: inline-flex; align-items: center; justify-content: center; font-size: 12pt; cursor: pointer;",
					innerText: "⏱️",
					onclick: _ => {
						toggleStatsModal();
					}
				}),
				lunPanelElements.minigameBtn = buildElement("button", {
					id: "spkmod-minigame-btn",
					className: "spkmod-panel-btn",
					style: "flex: 1; height: 28px; padding: 0; display: inline-flex; align-items: center; justify-content: center; font-size: 12pt; cursor: pointer;",
					innerText: "🎮",
					onclick: () => {
						lunHudElements.eventModal.classList.add("hidden");
						window.gameState.onNpcInteract("minigame")
					}
				}),
				lunPanelElements.eventBtn = buildElement("button", {
					id: "spkmod-event-btn",
					className: "spkmod-panel-btn",
					style: "flex: 1; height: 28px; padding: 0; display: inline-flex; align-items: center; justify-content: center; font-size: 12pt; cursor: pointer;",
					innerText: "🎉",
					onclick: _ => {
						toggleEventModal();
					}
				}),
				lunPanelElements.snowmanBtn = buildElement("button", {
					id: "spkmod-snowman-btn",
					className: "spkmod-panel-btn",
					style: "flex: 1; height: 28px; padding: 0; font-size: 12pt; cursor: pointer;",
					innerText: "⛄",
					onclick: () => spkSnowmanArchive.open()
				}, null, button => {
					const translate = () => {
						const text = tCustom('snowman_title', 'Snowman Archive');
						if (typeof setSpkmodRichTooltip === "function") setSpkmodRichTooltip(button, "⛄ " + text);
						else button.title = text;
						button.setAttribute('aria-label', text);
					};
					translate();
					spkmodI18nRenderers.push(translate);
				}),
				lunPanelElements.libraryBtn = buildElement("button", {
					id: "spkmod-library-btn", className: "spkmod-panel-btn",
					style: "flex: 1; height: 28px; padding: 0; font-size: 12pt; cursor: pointer;",
					innerText: "📚", onclick: () => spkmodLibrary.open()
				}, null, button => {
					const translate = () => {
						const text = tCustom('library_title', 'Library');
						if (typeof setSpkmodRichTooltip === "function") setSpkmodRichTooltip(button, "📚 " + text);
						else button.title = text;
						button.setAttribute('aria-label', text);
					};
					translate();
					spkmodI18nRenderers.push(translate);
				})
			]),
			// Row 3: Cosmetics & Props
			buildElement("div", {
				className: "spkmod-panel-cat"
			}, [
				lunPanelElements.skinsBtn = buildElement("button", {
					id: "spkmod-skins-btn",
					className: "spkmod-panel-btn" + (window.spkmodSkinsSystemEnabled === false ? " hidden" : ""),
					style: "flex: 1; height: 28px; padding: 0; display: inline-flex; align-items: center; justify-content: center; font-size: 12pt; cursor: pointer; position: relative;",
					innerText: "👕",
					title: "Skin & Costume Wardrobe (Alt+S)",
					onclick: _ => {
						if (typeof window.spkmodToggleSkinsModal === "function") window.spkmodToggleSkinsModal();
					}
				}),
				lunPanelElements.petsBtn = buildElement("button", {
					id: "spkmod-pets-btn",
					className: "spkmod-panel-btn" + (window.spkmodPetsSystemEnabled === false ? " hidden" : ""),
					style: "flex: 1; height: 28px; padding: 0; display: inline-flex; align-items: center; justify-content: center; font-size: 12pt; cursor: pointer; position: relative;",
					innerText: "🐾",
					title: "Pet Manager (Alt+P)",
					onclick: _ => {
						if (typeof window.spkmodTogglePetsModal === "function") window.spkmodTogglePetsModal();
					}
				}),
				lunPanelElements.vehiclesBtn = buildElement("button", {
					id: "spkmod-vehicles-btn",
					className: "spkmod-panel-btn" + (window.spkmodCarSystemEnabled === false ? " hidden" : ""),
					style: "flex: 1; height: 28px; padding: 0; display: inline-flex; align-items: center; justify-content: center; font-size: 12pt; cursor: pointer; position: relative;",
					innerText: "🚗",
					title: "Vehicles & Stealth Box Garage (Alt+V)",
					onclick: _ => {
						if (typeof window.spkmodToggleVehiclesModal === "function") window.spkmodToggleVehiclesModal();
					}
				}),
				lunPanelElements.cartSkinsBtn = buildElement("button", {
					id: "spkmod-cart-skins-btn",
					className: "spkmod-panel-btn" + (window.spkmodCartSkinsSystemEnabled === false ? " hidden" : ""),
					style: "flex: 1; height: 28px; padding: 0; display: inline-flex; align-items: center; justify-content: center; font-size: 12pt; cursor: pointer; position: relative;",
					innerText: "🛒",
					title: "Cart Skins Wardrobe (Alt+C)",
					onclick: _ => {
						if (typeof window.spkmodToggleCartSkinsModal === "function") window.spkmodToggleCartSkinsModal();
					}
				}),
				lunPanelElements.aurasBtn = buildElement("button", {
					id: "spkmod-auras-btn", className: "spkmod-panel-btn",
					style: "flex: 1; height: 28px; padding: 0; display: inline-flex; align-items: center; justify-content: center; font-size: 12pt; cursor: pointer;",
					innerText: "🔮",
					onclick: () => window.spkmodToggleAurasModal?.()
				}),
				lunPanelElements.sparksBtn = buildElement("button", {
					id: "spkmod-sparks-btn",
					className: "spkmod-panel-btn" + (window.spkmodSparksSystemEnabled === false ? " hidden" : ""),
					style: "flex: 1; height: 28px; padding: 0; display: inline-flex; align-items: center; justify-content: center; font-size: 12pt; cursor: pointer; position: relative;",
					innerText: "✨",
					title: "Spark FX Walking Trails (Alt+F)",
					onclick: _ => {
						if (typeof window.spkmodToggleSparksModal === "function") window.spkmodToggleSparksModal();
					}
				}),
				lunPanelElements.propsBtn = buildElement("button", {
					id: "spkmod-props-btn",
					className: "spkmod-panel-btn",
					style: "flex: 1; height: 28px; padding: 0; display: inline-flex; align-items: center; justify-content: center; font-size: 12pt; cursor: pointer;",
					innerText: "🏕️",
					title: "Placeable 3D Props",
					onclick: _ => {
						if (typeof window.spkmodTogglePropsModal === "function") window.spkmodTogglePropsModal();
					}
				})
			]),
			// Row 4: Social, Music & Profile
			buildElement("div", {
				className: "spkmod-panel-cat"
			}, [
				lunPanelElements.bbsBtn = buildElement("button", {
					id: "spkmod-bbs-btn",
					className: "spkmod-panel-btn",
					style: "flex: 1; height: 28px; padding: 0; display: inline-flex; align-items: center; justify-content: center; font-size: 12pt; cursor: pointer; position: relative;",
					onclick: _ => {
						if (typeof toggleBbsModal === "function") toggleBbsModal();
					}
				}, [
					buildElement("span", {
						id: "spkmod-bbs-btn-icon",
						style: "display: inline-flex; align-items: center; justify-content: center; pointer-events: none;",
						innerHTML: renderSpkmodInlineEmojis(":t_280:", "height: 20px; width: 20px; object-fit: contain; display: block; pointer-events: none; user-select: none;")
					})
				]),
				lunPanelElements.socialBtn = buildElement("button", {
					id: "spkmod-social-btn",
					className: "spkmod-panel-btn",
					style: "flex: 1; height: 28px; padding: 0; display: inline-flex; align-items: center; justify-content: center; font-size: 12pt; cursor: pointer;",
					innerText: "🎲",
					title: "Social Hub & Emote Wheel (Alt+E)",
					onclick: _ => {
						if (typeof window.spkmodToggleSocialHubModal === "function") window.spkmodToggleSocialHubModal();
					}
				}),
				lunPanelElements.eventsBtn = buildElement("button", {
					id: "spkmod-events-btn",
					className: "spkmod-panel-btn",
					style: "flex: 1; height: 28px; padding: 0; display: inline-flex; align-items: center; justify-content: center; font-size: 12pt; cursor: pointer; position: relative;",
					innerText: "📢",
					title: "Live Events Hub",
					onclick: _ => {
						if (typeof window.spkmodToggleEventsModal === "function") window.spkmodToggleEventsModal();
					}
				}),
				lunPanelElements.profileBtn = buildElement("button", {
					id: "spkmod-profile-btn",
					className: "spkmod-panel-btn",
					style: "flex: 1; height: 28px; padding: 0; display: inline-flex; align-items: center; justify-content: center; font-size: 12pt; cursor: pointer;",
					innerText: "🏆",
					title: "Speaki Card, Outfits & Achievements",
					onclick: _ => {
						if (typeof window.spkmodToggleProfileHubModal === "function") window.spkmodToggleProfileHubModal();
					}
				}),
				lunPanelElements.jamBtn = buildElement("button", {
					id: "spkmod-jam-btn",
					className: "spkmod-panel-btn",
					style: "flex: 1; height: 28px; padding: 0; display: inline-flex; align-items: center; justify-content: center; font-size: 12pt; cursor: pointer;",
					innerText: "🎹",
					title: "Piano & Music Box (Jam Session)",
					onclick: _ => {
						if (typeof window.spkmodToggleMusicJamModal === "function") window.spkmodToggleMusicJamModal();
					}
				}),
				lunPanelElements.rhythmBtn = buildElement("button", {
					id: "spkmod-rhythm-btn",
					className: "spkmod-panel-btn",
					style: "flex: 1; height: 28px; padding: 0; display: inline-flex; align-items: center; justify-content: center; font-size: 12pt; cursor: pointer;",
					innerText: "🎼",
					title: "Piano Rhythm Game (4K/5K)",
					onclick: _ => {
						if (typeof window.spkmodToggleRhythmModal === "function") window.spkmodToggleRhythmModal();
					}
				}),
				lunPanelElements.jukeboxBtn = buildElement("button", {
					id: "spkmod-jukebox-btn",
					className: "spkmod-panel-btn",
					style: "flex: 1; height: 28px; padding: 0; display: inline-flex; align-items: center; justify-content: center; font-size: 12pt; cursor: pointer;",
					innerText: "🎵",
					title: (typeof getJukeboxText === "function" ? getJukeboxText("jukeboxBtnTooltip") : (typeof t === "function" ? t("jukeboxBtnTooltip") : null)) || "Monatium Radio Station (Alt+M)",
					onclick: _ => {
						if (typeof toggleMusicPlayer === "function") toggleMusicPlayer();
					}
				}),
				lunPanelElements.photoBtn = buildElement("button", {
					id: "spkmod-photo-btn",
					className: "spkmod-panel-btn",
					style: "flex: 1; height: 28px; padding: 0; display: inline-flex; align-items: center; justify-content: center; font-size: 12pt; cursor: pointer;",
					innerText: "📸",
					title: "Photo Mode & Local Weather",
					onclick: _ => {
						if (typeof window.spkmodTogglePhotoWeatherModal === "function") window.spkmodTogglePhotoWeatherModal();
					}
				})
			])
		])
	])
);
if (typeof updateHudIconTooltips === "function") {
	updateHudIconTooltips();
}


let lastPinnedQuestTap = 0;
document.body.appendChild(
	lunHudElements.pinnedQuest.panel = buildElement("div", {
		id: "spkmod-pq",
		className: "hidden",
		title: t("pinnedQuestTooltip") || "Click to expand/collapse. Double-click to unpin",
		onclick: (e) => {
			if (e.target.closest("button")) return;
			if (typeof lunPinnedQuestExpanded !== "undefined") {
				lunPinnedQuestExpanded = !lunPinnedQuestExpanded;
				if (window.__spkmodCachedQuests && typeof lunPinnedQuestId !== "undefined" && lunPinnedQuestId && window.__spkmodCachedQuests[lunPinnedQuestId]) {
					if (typeof updatePinnedQuestDisplay === "function") {
						updatePinnedQuestDisplay(window.__spkmodCachedQuests[lunPinnedQuestId]);
					}
				}
			}
		},
		ondblclick: (e) => {
			e.preventDefault();
			e.stopPropagation();
			if (typeof unpinQuest === "function") {
				unpinQuest();
			} else if (typeof window.unpinQuest === "function") {
				window.unpinQuest();
			}
		},
		ontouchend: (e) => {
			const now = Date.now();
			if (now - lastPinnedQuestTap < 400) {
				e.preventDefault();
				e.stopPropagation();
				if (typeof unpinQuest === "function") {
					unpinQuest();
				} else if (typeof window.unpinQuest === "function") {
					window.unpinQuest();
				}
				lastPinnedQuestTap = 0;
			} else {
				lastPinnedQuestTap = now;
			}
		}
	}, [
		lunPanelElements.pinnedQuestHeader = buildElement("span", {
			id: "spkmod-pq-header",
			innerText: t("pinnedQuestHeader")
		}),
		lunHudElements.pinnedQuest.content = buildElement("span", {
			id: "spkmod-pq-content",
			innerText: t("pinnedQuestDefault")
		}),
		lunHudElements.pinnedQuest.pbar = buildElement("div", {
			id: "spkmod-pq-pbar"
		})
	])
);
