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
	lunHudElements.settingsModal = buildElement("div", {
		id: "spkmod-settings-modal",
		className: "hidden"
	}, [
		buildElement("div", { className: "spkmod-panel-cat", style: "justify-content: space-between; align-items: center; touch-action: none; user-select: none;" }, [
			buildElement("div", { style: "display: flex; align-items: center; gap: 8px; flex-wrap: wrap; flex: 1; min-width: 0;" }, [
				lunPanelElements.settingsHeader = buildElement("span", {
					innerText: t("settingsHeader"),
					style: "font-weight: bold;"
				}),

				buildElement("button", {
					id: "spkmod-settings-accounts-btn",
					className: "spkmod-panel-btn",
					style: "padding: 2px 6px; font-size: 11px; cursor: pointer; display: inline-flex; align-items: center; gap: 4px;",
					innerText: "🔑 " + t("quickLoginTitle"),
					title: t("accountMgrBtnTooltip"),
					onclick: (e) => {
						e.preventDefault();
						
						if (typeof toggleQuickLoginSettings === "function") {
							toggleQuickLoginSettings();
						}
					}
				}),

				lunPanelElements.customCssSettingsBtn = buildElement("button", {
					id: "spkmod-settings-css-btn",
					className: "spkmod-panel-btn",
					style: "padding: 2px 6px; font-size: 11px; cursor: pointer; display: inline-flex; align-items: center; gap: 4px;",
					innerText: "🎨 " + tCustom("customCssBtn", "Custom CSS"),
					title: tCustom("customCssBtnTooltip", "Edit custom CSS styles and themes"),
					onclick: (e) => {
						e.preventDefault();
						if (typeof toggleCustomCssModal === "function") {
							toggleCustomCssModal();
						}
					}
				}),

				lunPanelElements.resourcePackSettingsBtn = buildElement("button", {
					id: "spkmod-settings-respack-btn",
					className: "spkmod-panel-btn",
					style: "padding: 2px 6px; font-size: 11px; cursor: pointer; display: inline-flex; align-items: center; gap: 4px;",
					innerText: "⛏️ " + tCustom("resourcePackBtn", "Resource Packs"),
					title: tCustom("resourcePackBtnTooltip", "Customize mining game voxel block textures"),
					onclick: (e) => {
						e.preventDefault();
						if (typeof toggleResourcePackModal === "function") {
							toggleResourcePackModal();
						}
					}
				}),

				lunPanelElements.cinemaSettingsBtn = buildElement("button", {
					id: "spkmod-settings-cinema-btn",
					className: "spkmod-panel-btn",
					style: "padding: 2px 6px; font-size: 11px; cursor: pointer; display: inline-flex; align-items: center; gap: 4px;",
					innerText: (t("cinemaModeBtn") ? ("🎬 " + t("cinemaModeBtn").replace(/^🎬\s*/, "")) : "🎬 Monatium Cinema"),
					title: t("cinemaDesc") || "Open Monatium Cinema controls",
					onclick: (e) => {
						e.preventDefault();
						if (typeof window.spkmodToggleCinemaMode === "function") {
							window.spkmodToggleCinemaMode(true);
						}
					}
				})
			]),
			buildElement("span", {
				id: "spkmod-settings-close",
				innerText: "✕",
				onclick: _ => {
					lunHudElements.settingsModal.classList.add("hidden");
					if (typeof toggleQuickLoginSettings === "function") {
						toggleQuickLoginSettings(false);
					}
				}
			})
		]),
		buildElement("div", { className: "spkmod-settings-grid" }, [
			buildElement("div", { className: "spkmod-settings-col" }, [
				lunPanelElements.settingsCatGeneral = buildElement("span", {
					className: "spkmod-settings-section-title",
					innerText: "💬 " + t("settingsCatGeneral")
				}),
				buildElement("div", { className: "spkmod-panel-cat" }, [
					lunPanelElements.filterToggleLabel = buildElement("span", {
						style: "color: #fff; font-size: 11px; font-weight: bold; user-select: none; flex: 1;",
						innerText: t("filterToggleLabel")
					}),
					lunPanelElements.filterToggleInput = buildElement("input", {
						type: "checkbox",
						checked: lunFilterEnabled,
						onchange: e => {
							setFilterEnabled(e.target.checked);
						}
					})
				]),
				buildElement("div", { className: "spkmod-panel-cat" }, [
					lunPanelElements.verboseChatToggleLabel = buildElement("span", {
						style: "color: #fff; font-size: 11px; font-weight: bold; user-select: none; flex: 1;",
						innerText: t("hideVerboseChatToggleLabel") || "Hide Mod Chat Messages"
					}),
					lunPanelElements.verboseChatToggleInput = buildElement("input", {
						type: "checkbox",
						checked: lunHideVerboseChat,
						onchange: e => {
							setHideVerboseChat(e.target.checked);
						}
					})
				]),
				buildElement("div", { className: "spkmod-panel-cat" }, [
					lunPanelElements.showCoordsToggleLabel = buildElement("span", {
						style: "color: #fff; font-size: 11px; font-weight: bold; user-select: none; flex: 1;",
						innerText: tCustom("showCoordsToggleLabel", "Show Coordinates")
					}),
					lunPanelElements.showCoordsToggleInput = buildElement("input", {
						type: "checkbox",
						checked: lunShowCoords,
						onchange: e => {
							setShowCoords(e.target.checked);
						}
					})
				]),
				buildElement("div", { className: "spkmod-panel-cat" }, [
					lunPanelElements.keepChunksToggleLabel = buildElement("span", {
						style: "color: #fff; font-size: 11px; font-weight: bold; user-select: none; flex: 1;",
						innerText: tCustom("keepChunksToggleLabel", "Keep Chunks Loaded (SpeakiCraft)")
					}),
					lunPanelElements.keepChunksToggleInput = buildElement("input", {
						type: "checkbox",
						checked: lunKeepChunks,
						onchange: e => {
							setKeepChunks(e.target.checked);
						}
					})
				]),

				buildElement("div", { className: "spkmod-panel-cat" }, [
					lunPanelElements.showChunkBorderToggleLabel = buildElement("span", {
						style: "color: #fff; font-size: 11px; font-weight: bold; user-select: none; flex: 1;",
						innerText: tCustom("showChunkBorderToggleLabel", "Show Chunk Borders (SpeakiCraft)")
					}),
					lunPanelElements.showChunkBorderToggleInput = buildElement("input", {
						type: "checkbox",
						checked: lunShowChunkBorder,
						onchange: e => {
							setShowChunkBorder(e.target.checked);
						}
					})
				]),
				lunPanelElements.resolutionOverrideRow = buildElement("div", {
					className: "spkmod-panel-cat",
					style: (typeof spkmodIsMobile === "function" && spkmodIsMobile()) ? "" : "display: none !important;"
				}, [
					lunPanelElements.resolutionOverrideLabel = buildElement("span", {
						style: "color: #fff; font-size: 11px; font-weight: bold; user-select: none; flex: 1;",
						innerText: lunResolutionOverrideLabel()
					}),
					lunPanelElements.resolutionOverrideInput = buildElement("input", {
						type: "range",
						min: "1",
						max: "3.5",
						step: "0.05",
						value: lunResolutionOverride,
						style: "width: 75px; accent-color: #38bdf8; cursor: pointer;",
						oninput: e => {
							lunResolutionOverride = parseFloat(e.target.value);
							if (lunPanelElements.resolutionOverrideLabel) {
								lunPanelElements.resolutionOverrideLabel.innerText = lunResolutionOverrideLabel();
							}
						},
						onchange: e => {
							setResolutionOverride(e.target.value);
						}
					})
				]),
				buildElement("div", { className: "spkmod-panel-cat" }, [
					lunPanelElements.gmChatToggleLabel = buildElement("span", {
						style: "color: #fff; font-size: 11px; font-weight: bold; user-select: none; flex: 1;",
						innerText: t("gmChatToggleLabel")
					}),
					lunPanelElements.gmChatToggleInput = buildElement("input", {
						type: "checkbox",
						checked: lunGmChatHighlightEnabled,
						onchange: e => {
							setGmChatHighlightEnabled(e.target.checked);
						}
					})
				]),
				buildElement("div", { className: "spkmod-panel-cat" }, [
					lunPanelElements.friendChatToggleLabel = buildElement("span", {
						style: "color: #fff; font-size: 11px; font-weight: bold; user-select: none; flex: 1;",
						innerText: t("friendChatToggleLabel")
					}),
					lunPanelElements.friendChatToggleInput = buildElement("input", {
						type: "checkbox",
						checked: lunFriendChatHighlightEnabled,
						onchange: e => {
							setFriendChatHighlightEnabled(e.target.checked);
							if (e.target.checked) fetchFriendsList(true);
						}
					})
				]),
				buildElement("div", { className: "spkmod-panel-cat" }, [
					lunPanelElements.partyChatToggleLabel = buildElement("span", {
						style: "color: #fff; font-size: 11px; font-weight: bold; user-select: none; flex: 1;",
						innerText: (function() { const s = t("partyChatToggleLabel"); return (!s || s === "partyChatToggleLabel") ? "Highlight Party Members in Chat" : s; })()
					}),
					lunPanelElements.partyChatToggleInput = buildElement("input", {
						type: "checkbox",
						checked: lunPartyChatHighlightEnabled,
						onchange: e => {
							setPartyChatHighlightEnabled(e.target.checked);
						}
					})
				]),
				buildElement("div", { className: "spkmod-panel-cat" }, [
					lunPanelElements.chatRandomColorsLabel = buildElement("span", {
						style: "color: #fff; font-size: 11px; font-weight: bold; user-select: none; flex: 1;",
						innerText: (function() { const s = t("chatRandomColorsToggleLabel"); return (!s || s === "chatRandomColorsToggleLabel") ? "Colorize Player Messages" : s; })()
					}),
					lunPanelElements.chatRandomColorsToggleInput = buildElement("input", {
						type: "checkbox",
						checked: lunChatRandomColorsEnabled,
						onchange: e => {
							setChatRandomColorsEnabled(e.target.checked);
						}
					})
				]),
				buildElement("div", { className: "spkmod-panel-cat" }, [
					lunPanelElements.mentionAlertToggleLabel = buildElement("span", {
						style: "color: #fff; font-size: 11px; font-weight: bold; user-select: none; flex: 1;",
						innerText: t("mentionAlertToggleLabel")
					}),
					lunPanelElements.mentionAlertToggleInput = buildElement("input", {
						type: "checkbox",
						checked: lunMentionAlertEnabled,
						onchange: e => {
							setMentionAlertEnabled(e.target.checked);
						}
					})
				]),
				buildElement("div", { className: "spkmod-panel-cat" }, [
					lunPanelElements.mentionPingToggleLabel = buildElement("span", {
						style: "color: #fff; font-size: 11px; font-weight: bold; user-select: none; flex: 1;",
						innerText: t("mentionPingToggleLabel")
					}),
					lunPanelElements.mentionPingToggleInput = buildElement("input", {
						type: "checkbox",
						checked: lunMentionPingEnabled,
						onchange: e => {
							setMentionPingEnabled(e.target.checked);
						}
					})
				]),
				buildElement("div", { className: "spkmod-panel-cat" }, [
					lunPanelElements.hideKnownBotsLabel = buildElement("span", {
						style: "color: #fff; font-size: 11px; font-weight: bold; user-select: none; flex: 1;",
						innerText: t("hideKnownBotsToggleLabel")
					}),
					lunPanelElements.hideKnownBotsToggleInput = buildElement("input", {
						type: "checkbox",
						checked: lunHideKnownBotsEnabled,
						onchange: e => setHideKnownBotsEnabled(e.target.checked)
					})
				]),
				buildElement("div", { className: "spkmod-panel-cat" }, [
					lunPanelElements.chatTimestampLabel = buildElement("span", { style: "color: #fff; font-size: 11px; font-weight: bold; flex: 1;", innerText: t("chatTimestampToggleLabel") }),
					lunPanelElements.chatTimestampToggleInput = buildElement("input", { type: "checkbox", checked: lunChatTimestampsEnabled, onchange: e => setChatTimestampsEnabled(e.target.checked) })
				]),
				buildElement("div", { className: "spkmod-panel-cat" }, [
					lunPanelElements.translateToggleLabel = buildElement("span", {
						style: "color: #fff; font-size: 11px; font-weight: bold; user-select: none; flex: 1;",
						innerText: t("translateToggleLabel")
					}),
					lunPanelElements.translateTargetSelect = buildElement("select", {
						className: "spkmod-panel-combo",
						value: lunTranslateTarget,
						onchange: e => setTranslateTarget(e.target.value)
					}, ["en", "ja", "ko", "zh-CN", "es", "fr", "de", "pt", "ru"].map(code => buildElement("option", {
						value: code,
						innerText: code,
						selected: code === lunTranslateTarget
					}))),
					lunPanelElements.translateToggleInput = buildElement("input", {
						type: "checkbox",
						checked: lunTranslateEnabled,
						onchange: e => setTranslateEnabled(e.target.checked)
					})
				]),
				buildElement("div", { className: "spkmod-panel-cat" }, [
					lunPanelElements.translateEngineLabel = buildElement("span", {
						style: "color: #fff; font-size: 11px; font-weight: bold; user-select: none; flex: 1;",
						innerText: t("translateEngineLabel")
					}),
					lunPanelElements.translateEngineSelect = buildElement("select", {
						className: "spkmod-panel-combo",
						value: lunTranslateEngine,
						onchange: e => setTranslateEngine(e.target.value)
					}, [
						{ value: "google", label: "Google" },
						{ value: "mymemory", label: "MyMemory" }
					].map(item => buildElement("option", {
						value: item.value,
						innerText: item.label,
						selected: item.value === lunTranslateEngine
					})))
				]),
				buildElement("div", { className: "spkmod-panel-cat", style: "gap: 4px;" }, [
					buildElement("span", {
						innerText: "ⓘ",
						style: "color: #aaa; font-size: 11px; cursor: pointer; flex: 0;",
						onclick: _ => lunPanelElements.translateEmailInfo.classList.toggle("hidden")
					}),
					lunPanelElements.translateEmailInput = buildElement("input", {
						type: "email",
						placeholder: t("translateEmailPlaceholder"),
						value: lunTranslateEmail,
						style: "flex: 1; font-size: 11px; min-width: 0;",
						onchange: e => setTranslateEmail(e.target.value)
					})
				]),
				lunPanelElements.translateEmailInfo = buildElement("div", {
					className: "hidden",
					style: "contain: inline-size; width: 100%; box-sizing: border-box; color: #aaa; font-size: 10px; line-height: 1.4; padding: 2px 4px 6px;",
					innerText: t("translateEmailTooltip")
				}),
				buildElement("div", { className: "spkmod-panel-cat" }, [
					lunPanelElements.outgoingTranslateLabel = buildElement("span", {
						style: "color: #fff; font-size: 11px; font-weight: bold; user-select: none; flex: 1;",
						innerText: t("outgoingTranslateLabel")
					}),
					lunPanelElements.outgoingTranslateSelect = buildElement("select", {
						className: "spkmod-panel-combo",
						value: lunOutgoingSourceLang,
						onchange: e => setOutgoingSourceLang(e.target.value)
					}, [
						{ value: "auto", label: t("outgoingTranslateAuto") },
						{ value: "en", label: "English" },
						{ value: "ja", label: "日本語" },
						{ value: "ko", label: "한국어" },
						{ value: "zh-TW", label: "繁體中文" },
						{ value: "zh-CN", label: "简体中文" },
						{ value: "es", label: "Español" },
						{ value: "fr", label: "Français" },
						{ value: "de", label: "Deutsch" },
						{ value: "pt", label: "Português" },
						{ value: "ru", label: "Русский" }
					].map(item => buildElement("option", {
						value: item.value,
						innerText: item.label,
						selected: item.value === lunOutgoingSourceLang
					})))
				]),
				buildElement("div", { className: "spkmod-panel-cat" }, [
					lunPanelElements.fpPitchLabel = buildElement("span", { style: "color: #fff; font-size: 11px; font-weight: bold; flex: 1;", innerText: t("firstPersonPitchLabel") }),
					buildElement("input", { type: "range", min: "0.2", max: "0.7", step: "0.01", value: lunFirstPersonPitch, style: "width: 70px;", oninput: e => { 
						lunFirstPersonPitch = parseFloat(e.target.value); 
						if (window.localStorage) localStorage.setItem("spkmod-fp-pitch", lunFirstPersonPitch); 
					}})
				]),
				buildElement("div", { className: "spkmod-panel-cat" }, [
					lunPanelElements.wheelZoomToggleLabel = buildElement("span", {
						style: "color: #fff; font-size: 11px; font-weight: bold; user-select: none; flex: 1;",
						innerText: tCustom("wheelZoomToggleLabel", "Extended Mouse Wheel Zoom"),
						title: tCustom("wheelZoomToggleDesc", "Allow scrolling the mouse wheel to zoom out beyond the game's default limit")
					}),
					lunPanelElements.wheelZoomToggleInput = buildElement("input", {
						type: "checkbox",
						checked: lunWheelZoomEnabled,
						title: tCustom("wheelZoomToggleDesc", "Allow scrolling the mouse wheel to zoom out beyond the game's default limit"),
						onchange: e => setWheelZoomEnabled(e.target.checked)
					})
				]),
				buildElement("div", { className: "spkmod-panel-cat" }, [
					lunPanelElements.maxZoomLabel = buildElement("span", {
						style: "color: #fff; font-size: 11px; font-weight: bold; user-select: none; flex: 1;",
						innerText: tCustom("maxZoomLabel", "Max Wheel Zoom"),
						title: tCustom("maxZoomDesc", "Maximum camera zoom distance when scrolling the mouse wheel (default: 90)")
					}),
					lunPanelElements.maxZoomInput = buildElement("input", {
						type: "text",
						inputMode: "decimal",
						value: String(lunMaxZoom),
						placeholder: "90",
						title: tCustom("maxZoomDesc", "Maximum camera zoom distance when scrolling the mouse wheel (default: 90)"),
						style: "width: 52px; text-align: right; background: #222; color: #fff; border: 1px solid #444; border-radius: 3px; font-size: 11px; padding: 2px 4px;",
						oninput: e => {
							const raw = e.target.value.trim();
							if (!raw) return;
							const parsed = parseFloat(raw);
							const minZoom = typeof window.LUN_MIN_ZOOM === "number" ? window.LUN_MIN_ZOOM : 3;
							if (Number.isFinite(parsed) && parsed >= minZoom) {
								lunMaxZoom = parseLunMaxZoom(parsed, LUN_DEFAULT_MAX_ZOOM);
								window.LUN_MAX_ZOOM = lunMaxZoom;
								if (window.localStorage) localStorage.setItem("spkmod-max-zoom", String(lunMaxZoom));
							}
						},
						onchange: e => {
							setMaxZoom(e.target.value);
						},
						onblur: e => {
							setMaxZoom(e.target.value);
						},
						onkeydown: e => {
							if (e.key === "Enter") {
								setMaxZoom(e.target.value);
								e.target.blur();
							}
						}
					})
				]),
				buildElement("div", { className: "spkmod-panel-cat" }, [
					lunPanelElements.lowHpLabel = buildElement("span", { style: "color: #fff; font-size: 11px; font-weight: bold; flex: 1;", innerText: t("lowHpWarningToggleLabel") }),
					lunPanelElements.lowHpToggleInput = buildElement("input", { type: "checkbox", checked: lunLowHpWarningEnabled, onchange: e => setLowHpWarningEnabled(e.target.checked) })
				]),
				buildElement("div", { className: "spkmod-panel-cat" }, [
					lunPanelElements.gamepadRumbleLabel = buildElement("span", { style: "color: #fff; font-size: 11px; font-weight: bold; flex: 1;", innerText: t("gamepadRumbleToggleLabel") }),
					lunPanelElements.gamepadRumbleToggleInput = buildElement("input", { type: "checkbox", checked: lunGamepadRumbleEnabled, onchange: e => setGamepadRumbleEnabled(e.target.checked) })
				]),
				buildElement("div", { className: "spkmod-panel-cat" }, [
					lunPanelElements.tutorialPopupsToggleLabel = buildElement("span", {
						style: "color: #fff; font-size: 11px; font-weight: bold; user-select: none; flex: 1;",
						innerText: t("tutorialPopupsToggleLabel"),
						title: t("tutorialPopupsToggleDesc")
					}),
					lunPanelElements.tutorialPopupsToggleInput = buildElement("input", {
						type: "checkbox",
						checked: window.localStorage && localStorage.getItem("spkmod-hide-tutorial-popups") === "true",
						title: t("tutorialPopupsToggleDesc"),
						onchange: e => window.spkmodSetTutorialPopupsHidden(e.target.checked)
					})
				]),
				buildElement("div", { className: "spkmod-panel-cat" }, [
					lunPanelElements.telemetryToggleLabel = buildElement("span", { style: "color: #fff; font-size: 11px; font-weight: bold; flex: 1;", innerText: t("telemetrySettingLabel") }),
					lunPanelElements.telemetryToggleInput = buildElement("input", {
						type: "checkbox",
						checked: (window.localStorage && localStorage.getItem("spkmod-telemetry-consent") === "granted"),
						onchange: e => {
							const granted = e.target.checked;
							if (window.localStorage) localStorage.setItem("spkmod-telemetry-consent", granted ? "granted" : "denied");
							if (granted && typeof window.spkmodSendTelemetryPing === "function") {
								window.spkmodSendTelemetryPing();
							}
						}
					})
				]),
				buildElement("div", { className: "spkmod-panel-cat" }, [
					lunPanelElements.discordRpcLabel = buildElement("span", {
						style: "color: #fff; font-size: 11px; font-weight: bold; flex: 1;",
						innerText: t("discordRpcToggleLabel") || "Discord Activity (RPC)",
						title: "Share your game status and level on Discord (Desktop Client)"
					}),
					lunPanelElements.discordRpcToggleInput = buildElement("input", {
						type: "checkbox",
						checked: lunDiscordRpcEnabled,
						title: "Share your game status and level on Discord (Desktop Client)",
						onchange: e => setDiscordRpcEnabled(e.target.checked)
					})
				]),
				buildElement("div", { className: "spkmod-panel-cat" }, [
					lunPanelElements.muteMinimizedLabel = buildElement("span", {
						style: "color: #fff; font-size: 11px; font-weight: bold; flex: 1;",
						innerText: t("muteMinimizedToggleLabel") || "Mute Game when Minimized",
						title: "Automatically mute game audio when the window is minimized or hidden"
					}),
					lunPanelElements.muteMinimizedToggleInput = buildElement("input", {
						type: "checkbox",
						checked: lunMuteMinimizedEnabled,
						title: "Automatically mute game audio when the window is minimized or hidden",
						onchange: e => setMuteMinimized(e.target.checked)
					})
				]),

				// Cinema / Movie Theater Controls
				buildElement("div", { className: "spkmod-panel-cat" }, [
					lunPanelElements.cinemaToggleLabel = buildElement("span", {
						style: "color: #fff; font-size: 11px; font-weight: bold; flex: 1;",
						innerText: "🎬 " + (t("cinemaTitle") || "Monatium Cinema"),
						title: t("cinemaDesc") || "In-game 3D screen playing YouTube playlist in Zone 1 Festival Plaza"
					}),
					lunPanelElements.cinemaToggleInput = buildElement("input", {
						type: "checkbox",
						checked: (window.spkmodCinemaConfig ? window.spkmodCinemaConfig.enabled : true),
						title: "Toggle 3D screen in Zone 1 Festival Plaza",
						onchange: e => {
							if (typeof window.spkmodSetCinemaEnabled === "function") {
								window.spkmodSetCinemaEnabled(e.target.checked, true, false);
							} else if (window.spkmodCinemaConfig) {
								window.spkmodCinemaConfig.enabled = e.target.checked;
								localStorage.setItem("spkmod-cinema-enabled", e.target.checked ? "true" : "false");
								if (!e.target.checked) {
									if (typeof window.spkmodSendYtCommand === "function") {
										window.spkmodSendYtCommand("pauseVideo");
										window.spkmodSendYtCommand("mute");
									}
									const cont = document.getElementById("spkmod-cinema-container");
									if (cont) cont.style.display = "none";
									const occ = document.getElementById("spkmod-cinema-occlusion-canvas");
									if (occ) occ.style.display = "none";
									if (window.spkmodCinemaFrameMesh) window.spkmodCinemaFrameMesh.visible = false;
									if (typeof window.spkmodUpdateCinemaFloatingPill === "function") {
										window.spkmodUpdateCinemaFloatingPill(false);
									}
								} else {
									if (typeof window.spkmodInitCinema === "function") window.spkmodInitCinema();
								}
							}
						}
					})
				]),
				buildElement("div", { className: "spkmod-panel-cat" }, [
					lunPanelElements.cinemaOcclusionLabel = buildElement("span", {
						style: "color: #ddd; font-size: 11px; flex: 1;",
						innerText: "👥 " + (t("cinemaOcclusionToggle") || "Spiki Occlusion (Avatars block screen)"),
						title: "Avatars standing in front of screen will naturally obscure the movie"
					}),
					lunPanelElements.cinemaOcclusionInput = buildElement("input", {
						type: "checkbox",
						checked: (window.spkmodCinemaConfig ? window.spkmodCinemaConfig.occlusion !== false : true),
						title: "Toggle avatar occlusion in front of cinema screen",
						onchange: e => {
							if (typeof window.spkmodToggleCinemaOcclusion === "function") {
								window.spkmodToggleCinemaOcclusion(e.target.checked);
							} else if (window.spkmodCinemaConfig) {
								window.spkmodCinemaConfig.occlusion = e.target.checked;
								localStorage.setItem("spkmod-cinema-occlusion", e.target.checked ? "true" : "false");
							}
						}
					})
				]),
				buildElement("div", { className: "spkmod-panel-cat", style: "gap: 6px; align-items: center;" }, [
					lunPanelElements.cinemaVolumeLabel = buildElement("span", {
						style: "color: #aaa; font-size: 11px; flex: 1;",
						innerText: "🔊 " + (t("cinemaVolumeLabel") || "Monatium Cinema Volume") + ":"
					}),
					lunPanelElements.cinemaMuteBtn = buildElement("button", {
						id: "spkmod-cinema-panel-mute-btn",
						className: "spkmod-panel-btn",
						style: "padding: 1px 6px; font-size: 11px; cursor: pointer; background: rgba(255,255,255,0.06); border: 1px solid rgba(232, 184, 75, 0.4); border-radius: 4px;",
						innerText: (window.spkmodCinemaConfig?.muted ? "🔇" : "🔊"),
						title: (window.spkmodCinemaConfig?.muted ? (t("cinemaUnmute") || "Unmute") : (t("cinemaMute") || "Mute")),
						onclick: () => {
							if (typeof window.spkmodToggleCinemaMute === "function") {
								window.spkmodToggleCinemaMute();
							}
						}
					}),
					lunPanelElements.cinemaVolumeInput = buildElement("input", {
						type: "range",
						min: "0",
						max: "100",
						value: (window.spkmodCinemaConfig ? window.spkmodCinemaConfig.volume : 80),
						style: "width: 70px; height: 14px; cursor: pointer; accent-color: #e8b84b;",
						oninput: e => {
							const v = parseInt(e.target.value, 10);
							if (typeof window.spkmodSetCinemaVolume === "function") {
								window.spkmodSetCinemaVolume(v, v === 0 ? true : false);
							} else if (window.spkmodCinemaConfig) {
								window.spkmodCinemaConfig.volume = v;
								localStorage.setItem("spkmod-cinema-volume", String(v));
							}
						}
					})
				]),
				buildElement("div", { className: "spkmod-panel-cat", style: "gap: 6px;" }, [
					lunPanelElements.cinemaReloadBtn = buildElement("button", {
						className: "spkmod-panel-btn",
						style: "padding: 2px 6px; font-size: 10px; cursor: pointer; flex: 1;",
						innerText: "🔄 " + (t("cinemaReloadPlaylist") || "Reload"),
						title: t("cinemaReloadPlaylist") || "Reload playlist",
						onclick: () => {
							const tasks = [];
							if (typeof window.spkmodLoadMoviesPlaylist === "function") {
								tasks.push(window.spkmodLoadMoviesPlaylist());
							}
							if (typeof window.spkmodLoadSongsPlaylist === "function") {
								tasks.push(window.spkmodLoadSongsPlaylist(true));
							} else if (typeof window.fetchRemoteRadioTracks === "function") {
								tasks.push(window.fetchRemoteRadioTracks());
							}
							if (tasks.length > 0) {
								Promise.all(tasks).then(() => {
									if (typeof window.spkmodRenderCinemaModalList === "function") window.spkmodRenderCinemaModalList();
									if (typeof window.spkmodSyncCinemaPlayback === "function") window.spkmodSyncCinemaPlayback(true);
									if (typeof window.spkmodUpdateCinemaPlaybackUI === "function") window.spkmodUpdateCinemaPlaybackUI();
									alert("🎬 " + (t("cinemaReloadPlaylist") || "Reload Playlist") + " OK!");
								});
							}
						}
					}),
					buildElement("button", {
						className: "spkmod-panel-btn",
						style: "padding: 2px 6px; font-size: 10px; cursor: pointer; flex: 1;",
						innerText: "📋 " + (t("cinemaPlaylistBtn") || "Playlist"),
						title: t("cinemaPlaylistTitle") || "Open Monatium Cinema Playlist",
						onclick: () => {
							if (typeof window.spkmodToggleCinemaModal === "function") {
								window.spkmodToggleCinemaModal(true);
							}
						}
					})
				]),

				// Pets System Master Toggle (under Cinema)
				buildElement("div", { className: "spkmod-panel-cat", style: "margin-top: 6px; padding-top: 6px; border-top: 1px solid rgba(255,255,255,0.12);" }, [
					lunPanelElements.petsSystemToggleLabel = buildElement("span", {
						style: "color: #fff; font-size: 11px; font-weight: bold; flex: 1;",
						innerText: "🐾 " + (t("petsSystemToggleLabel") || "Enable Pets System"),
						title: t("petsSystemToggleDesc") || "Enable or disable the 3D Pet Companion system, HUD button, hotkeys, and pet sync"
					}),
					lunPanelElements.petsSystemToggleInput = buildElement("input", {
						type: "checkbox",
						checked: (window.spkmodPetsSystemEnabled !== false),
						title: t("petsSystemToggleDesc") || "Enable or disable the 3D Pet Companion system, HUD button, hotkeys, and pet sync",
						onchange: e => {
							if (typeof window.spkmodSetPetsSystemEnabled === "function") {
								window.spkmodSetPetsSystemEnabled(e.target.checked);
							} else {
								window.spkmodPetsSystemEnabled = !!e.target.checked;
								if (window.localStorage) localStorage.setItem("spkmod-pet-enabled", e.target.checked ? "true" : "false");
								if (lunPanelElements.petsBtn) lunPanelElements.petsBtn.classList.toggle("hidden", !e.target.checked);
							}
						}
					})
				]),

				// Skins & Costumes System Master Toggle (under Pets)
				buildElement("div", { className: "spkmod-panel-cat", style: "margin-top: 4px;" }, [
					lunPanelElements.skinsSystemToggleLabel = buildElement("span", {
						style: "color: #fff; font-size: 11px; font-weight: bold; flex: 1;",
						innerText: "👕 " + (t("skinsSystemToggleLabel") || "Enable Skins System"),
						title: t("skinsSystemToggleDesc") || "Enable or disable the 3D Skin & Body Wardrobe system, HUD button, Alt+S hotkey, and skin sync"
					}),
					lunPanelElements.skinsSystemToggleInput = buildElement("input", {
						type: "checkbox",
						checked: (window.spkmodSkinsSystemEnabled !== false),
						title: t("skinsSystemToggleDesc") || "Enable or disable the 3D Skin & Body Wardrobe system, HUD button, Alt+S hotkey, and skin sync",
						onchange: e => {
							if (typeof window.spkmodSetSkinsSystemEnabled === "function") {
								window.spkmodSetSkinsSystemEnabled(e.target.checked);
							} else {
								window.spkmodSkinsSystemEnabled = !!e.target.checked;
								if (window.localStorage) localStorage.setItem("spkmod-skin-enabled", e.target.checked ? "true" : "false");
								if (lunPanelElements.skinsBtn) lunPanelElements.skinsBtn.classList.toggle("hidden", !e.target.checked);
							}
						}
					})
				]),

				// Cart Skins System Master Toggle (under Skins)
				buildElement("div", { className: "spkmod-panel-cat", style: "margin-top: 4px;" }, [
					lunPanelElements.cartSkinsSystemToggleLabel = buildElement("span", {
						style: "color: #fff; font-size: 11px; font-weight: bold; flex: 1;",
						innerText: "🛒 " + (tCustom("cartSkinsSystemToggleLabel", "Enable Cart Skins")),
						title: tCustom("cartSkinsSystemToggleDesc", "Enable or disable Normal & Halloween Pumpkin Cart skins, HUD button (Alt+C), and cart skin sync")
					}),
					lunPanelElements.cartSkinsSystemToggleInput = buildElement("input", {
						type: "checkbox",
						checked: (window.spkmodCartSkinsSystemEnabled !== false),
						title: tCustom("cartSkinsSystemToggleDesc", "Enable or disable Normal & Halloween Pumpkin Cart skins, HUD button (Alt+C), and cart skin sync"),
						onchange: e => {
							if (typeof window.spkmodSetCartSkinsSystemEnabled === "function") {
								window.spkmodSetCartSkinsSystemEnabled(e.target.checked);
							} else {
								window.spkmodCartSkinsSystemEnabled = !!e.target.checked;
								if (window.localStorage) localStorage.setItem("spkmod-cart-skin-enabled", e.target.checked ? "true" : "false");
								if (lunPanelElements.cartSkinsBtn) lunPanelElements.cartSkinsBtn.classList.toggle("hidden", !e.target.checked);
							}
						}
					})
				]),

				// Spark FX Walking Trails System Master Toggle (under Cart Skins)
				buildElement("div", { className: "spkmod-panel-cat", style: "margin-top: 4px;" }, [
					lunPanelElements.sparksSystemToggleLabel = buildElement("span", {
						style: "color: #fff; font-size: 11px; font-weight: bold; flex: 1;",
						innerText: "✨ " + (tCustom("sparksSystemToggleLabel", "Enable Spark FX Trails")),
						title: tCustom("sparksSystemToggleDesc", "Enable or disable the 100-level Spark FX walking trails, HUD button (Alt+F), and multiplayer trail sync")
					}),
					lunPanelElements.sparksSystemToggleInput = buildElement("input", {
						type: "checkbox",
						checked: (window.spkmodSparksSystemEnabled !== false),
						title: tCustom("sparksSystemToggleDesc", "Enable or disable the 100-level Spark FX walking trails, HUD button (Alt+F), and multiplayer trail sync"),
						onchange: e => {
							if (typeof window.spkmodSetSparksSystemEnabled === "function") {
								window.spkmodSetSparksSystemEnabled(e.target.checked);
							} else {
								window.spkmodSparksSystemEnabled = !!e.target.checked;
								if (window.localStorage) localStorage.setItem("spkmod-spark-enabled", e.target.checked ? "true" : "false");
								if (lunPanelElements.sparksBtn) lunPanelElements.sparksBtn.classList.toggle("hidden", !e.target.checked);
							}
						}
					})
				]),

				buildElement("label", { className: "spkmod-panel-cat" }, [
					lunPanelElements.aurasSystemToggleLabel = buildElement("span", {
						style: "color: #fff; font-size: 11px; font-weight: bold; flex: 1;",
						innerText: t("aurasSystemToggleLabel"), title: t("aurasSystemToggleDesc")
					}),
					lunPanelElements.aurasSystemToggleInput = buildElement("input", {
						type: "checkbox", checked: localStorage.getItem("spkmod-aura-enabled") !== "false",
						title: t("aurasSystemToggleDesc"),
						onchange: e => window.spkmodSetAurasSystemEnabled?.(e.target.checked)
					})
				]),

				// Car System Display & Sync Master Toggle (under Pets)
				buildElement("div", { className: "spkmod-panel-cat", style: "margin-top: 4px;" }, [
					lunPanelElements.carSystemToggleLabel = buildElement("span", {
						style: "color: #fff; font-size: 11px; font-weight: bold; flex: 1;",
						innerText: "🚗 " + (t("carSystemToggleLabel") || "Enable Cars (Display & Sync)"),
						title: t("carSystemToggleDesc") || "Enable or disable 3D car display, HUD button, and multiplayer car sync"
					}),
					lunPanelElements.carSystemToggleInput = buildElement("input", {
						type: "checkbox",
						checked: (window.spkmodCarSystemEnabled !== false),
						title: t("carSystemToggleDesc") || "Enable or disable 3D car display, HUD button, and multiplayer car sync",
						onchange: e => {
							if (typeof window.spkmodSetCarSystemEnabled === "function") {
								window.spkmodSetCarSystemEnabled(e.target.checked);
							} else {
								window.spkmodCarSystemEnabled = !!e.target.checked;
								if (window.localStorage) localStorage.setItem("spkmod-car-enabled", e.target.checked ? "true" : "false");
								if (lunPanelElements.vehiclesBtn) lunPanelElements.vehiclesBtn.classList.toggle("hidden", !e.target.checked);
								if (lunPanelElements.vehicleToggleBtn) lunPanelElements.vehicleToggleBtn.classList.toggle("hidden", !e.target.checked);
							}
						}
					})
				]),

				// Burger Shop Big-Order Fat Customers Toggle (under Cars)
				buildElement("div", { className: "spkmod-panel-cat", style: "margin-top: 4px;" }, [
					lunPanelElements.burgerFatCustomersToggleLabel = buildElement("span", {
						style: "color: #fff; font-size: 11px; font-weight: bold; flex: 1;",
						innerText: "🍔 " + tCustom("burgerFatCustomersToggleLabel", "Fat Burger Shop Customers"),
						title: tCustom("burgerFatCustomersToggleDesc", "Make Burger Shop customers who order a big combo (burger + fries + drink + multiplier) wider")
					}),
					lunPanelElements.burgerFatCustomersToggleInput = buildElement("input", {
						type: "checkbox",
						checked: (window.spkmodBurgerFatCustomersEnabled !== false),
						title: tCustom("burgerFatCustomersToggleDesc", "Make Burger Shop customers who order a big combo (burger + fries + drink + multiplier) wider"),
						onchange: e => {
							if (typeof window.spkmodSetBurgerFatCustomersEnabled === "function") {
								window.spkmodSetBurgerFatCustomersEnabled(e.target.checked);
							} else {
								window.spkmodBurgerFatCustomersEnabled = !!e.target.checked;
								if (window.localStorage) localStorage.setItem("spkmod-burger-fat-customers", e.target.checked ? "true" : "false");
							}
						}
					})
				]),

				// Snow Trail Ground Deformation Toggle (under Fat Burger Shop Customers)
				buildElement("div", { className: "spkmod-panel-cat", style: "margin-top: 4px;" }, [
					lunPanelElements.snowTrailToggleLabel = buildElement("span", {
						style: "color: #fff; font-size: 11px; font-weight: bold; flex: 1;",
						innerText: "❄️ " + tCustom("snowTrailToggleLabel", "Snow Trails"),
						title: tCustom("snowTrailToggleDesc", "Enable or disable interactive 3D snow trails left by players, carts, and snowballs")
					}),
					lunPanelElements.snowTrailToggleInput = buildElement("input", {
						type: "checkbox",
						checked: (window.spkmodSnowTrailEnabled !== false),
						title: tCustom("snowTrailToggleDesc", "Enable or disable interactive 3D snow trails left by players, carts, and snowballs"),
						onchange: e => {
							if (typeof window.spkmodSetSnowTrailEnabled === "function") {
								window.spkmodSetSnowTrailEnabled(e.target.checked);
							} else {
								window.spkmodSnowTrailEnabled = !!e.target.checked;
								if (window.localStorage) localStorage.setItem("spkmod-snow-trail-enabled", e.target.checked ? "true" : "false");
							}
						}
					})
				]),

				// Placeable 3D Props Master Toggle (Low-end PCs)
				buildElement("div", { className: "spkmod-panel-cat", style: "margin-top: 4px;" }, [
					lunPanelElements.propsSystemToggleLabel = buildElement("span", {
						style: "color: #fff; font-size: 11px; font-weight: bold; flex: 1;",
						innerText: "⛺ " + tCustom("propsSystemToggleLabel", "Enable Placeable 3D Props"),
						title: tCustom("propsSystemToggleDesc", "Enable or disable synced 3D placeable props (furniture, stages, ramps) to save FPS on low-end PCs")
					}),
					lunPanelElements.propsSystemToggleInput = buildElement("input", {
						type: "checkbox",
						checked: (window.spkmodPropsSystemEnabled !== false),
						title: tCustom("propsSystemToggleDesc", "Enable or disable synced 3D placeable props (furniture, stages, ramps) to save FPS on low-end PCs"),
						onchange: e => {
							if (typeof window.spkmodSetPropsSystemEnabled === "function") {
								window.spkmodSetPropsSystemEnabled(e.target.checked);
							} else {
								window.spkmodPropsSystemEnabled = !!e.target.checked;
								if (window.localStorage) localStorage.setItem("spkmod-props-system-enabled", e.target.checked ? "true" : "false");
								if (lunPanelElements.propsBtn) lunPanelElements.propsBtn.classList.toggle("hidden", !e.target.checked);
							}
						}
					})
				]),

				// Music Jam & 3D Instruments Master Toggle (Low-end PCs)
				buildElement("div", { className: "spkmod-panel-cat", style: "margin-top: 4px;" }, [
					lunPanelElements.musicJamToggleLabel = buildElement("span", {
						style: "color: #fff; font-size: 11px; font-weight: bold; flex: 1;",
						innerText: "🎹 " + tCustom("musicJamToggleLabel", "Enable Music Jam & 3D Instruments"),
						title: tCustom("musicJamToggleDesc", "Enable or disable live synced Piano/Music Box audio, 3D instruments, jam circles, and HUD buttons")
					}),
					lunPanelElements.musicJamToggleInput = buildElement("input", {
						type: "checkbox",
						checked: (window.spkmodMusicJamEnabled !== false),
						title: tCustom("musicJamToggleDesc", "Enable or disable live synced Piano/Music Box audio, 3D instruments, jam circles, and HUD buttons"),
						onchange: e => {
							if (typeof window.spkmodSetMusicJamEnabled === "function") {
								window.spkmodSetMusicJamEnabled(e.target.checked);
							} else {
								window.spkmodMusicJamEnabled = !!e.target.checked;
								if (window.localStorage) localStorage.setItem("spkmod-music-jam-enabled", e.target.checked ? "true" : "false");
								if (lunPanelElements.jamBtn) lunPanelElements.jamBtn.classList.toggle("hidden", !e.target.checked);
							}
						}
					})
				]),

				// Social 3D FX Master Toggle (Low-end PCs)
				buildElement("div", { className: "spkmod-panel-cat", style: "margin-top: 4px;" }, [
					lunPanelElements.socialFxToggleLabel = buildElement("span", {
						style: "color: #fff; font-size: 11px; font-weight: bold; flex: 1;",
						innerText: "🎆 " + tCustom("socialFxToggleLabel", "Enable Social 3D FX"),
						title: tCustom("socialFxToggleDesc", "Enable or disable 3D fireworks, solo chat stickers, held toys, soccer ball, paired emotes, and overhead titles")
					}),
					lunPanelElements.socialFxToggleInput = buildElement("input", {
						type: "checkbox",
						checked: (window.spkmodSocialFxEnabled !== false),
						title: tCustom("socialFxToggleDesc", "Enable or disable 3D fireworks, solo chat stickers, held toys, soccer ball, paired emotes, and overhead titles"),
						onchange: e => {
							if (typeof window.spkmodSetSocialFxEnabled === "function") {
								window.spkmodSetSocialFxEnabled(e.target.checked);
							} else {
								window.spkmodSocialFxEnabled = !!e.target.checked;
								if (window.localStorage) localStorage.setItem("spkmod-social-fx-enabled", e.target.checked ? "true" : "false");
							}
						}
					})
				]),

				// Social Hub & Emote Wheel Toggle
				buildElement("div", { className: "spkmod-panel-cat", style: "margin-top: 4px;" }, [
					lunPanelElements.socialHubToggleLabel = buildElement("span", {
						style: "color: #fff; font-size: 11px; font-weight: bold; flex: 1;",
						innerText: "🎲 " + tCustom("socialHubToggleLabel", "Enable Social Hub & Emote Wheel"),
						title: tCustom("socialHubToggleDesc", "Show or hide the Social Hub button (🎲) and Emote Wheel hotkey (Alt+E)")
					}),
					lunPanelElements.socialHubToggleInput = buildElement("input", {
						type: "checkbox",
						checked: (window.spkmodSocialHubEnabled !== false),
						title: tCustom("socialHubToggleDesc", "Show or hide the Social Hub button (🎲) and Emote Wheel hotkey (Alt+E)"),
						onchange: e => {
							if (typeof window.spkmodSetSocialHubEnabled === "function") {
								window.spkmodSetSocialHubEnabled(e.target.checked);
							} else {
								window.spkmodSocialHubEnabled = !!e.target.checked;
								if (window.localStorage) localStorage.setItem("spkmod-social-hub-enabled", e.target.checked ? "true" : "false");
								if (lunPanelElements.socialBtn) lunPanelElements.socialBtn.classList.toggle("hidden", !e.target.checked);
							}
						}
					})
				]),

				// Floating Social Quick Bar Toggle
				buildElement("div", { className: "spkmod-panel-cat", style: "margin-top: 4px;" }, [
					lunPanelElements.socialQuickBarToggleLabel = buildElement("span", {
						style: "color: #fff; font-size: 11px; font-weight: bold; flex: 1;",
						innerText: "⚡ " + tCustom("socialQuickBarToggleLabel", "Social Quick Bar (Floating)"),
						title: tCustom("socialQuickBarToggleDesc", "Show or hide the small draggable floating bar for quick fireworks, emotes, stickers, held toys, and soccer ball")
					}),
					lunPanelElements.socialQuickBarToggleInput = buildElement("input", {
						type: "checkbox",
						checked: (window.spkmodSocialQuickBarEnabled !== false),
						title: tCustom("socialQuickBarToggleDesc", "Show or hide the small draggable floating bar for quick fireworks, emotes, stickers, held toys, and soccer ball"),
						onchange: e => {
							if (typeof window.spkmodSetSocialQuickBarEnabled === "function") {
								window.spkmodSetSocialQuickBarEnabled(e.target.checked);
							} else {
								window.spkmodSocialQuickBarEnabled = !!e.target.checked;
								if (window.localStorage) localStorage.setItem("spkmod-social-quickbar-enabled", e.target.checked ? "true" : "false");
								const qb = document.getElementById("spkmod-social-quickbar");
								if (qb) qb.style.display = e.target.checked ? "flex" : "none";
							}
						}
					})
				]),

				// Crowd / FPS Boost Mode Toggle
				buildElement("div", { className: "spkmod-panel-cat", style: "margin-top: 4px;" }, [
					lunPanelElements.crowdFpsBoostLabel = buildElement("span", {
						style: "color: #fde68a; font-size: 11px; font-weight: bold; flex: 1;",
						innerText: "🚀 " + tCustom("crowdFpsBoostLabel", "Crowd / FPS Boost Mode"),
						title: tCustom("crowdFpsBoostDesc", "Reduces particle/firework caps, pauses distant prop animations, and culls distant remote props during crowded raids or concerts")
					}),
					lunPanelElements.crowdFpsBoostInput = buildElement("input", {
						type: "checkbox",
						checked: !!window.spkmodCrowdFpsBoost,
						title: tCustom("crowdFpsBoostDesc", "Reduces particle/firework caps, pauses distant prop animations, and culls distant remote props during crowded raids or concerts"),
						onchange: e => {
							if (typeof window.spkmodSetCrowdFpsBoost === "function") {
								window.spkmodSetCrowdFpsBoost(e.target.checked);
							} else {
								window.spkmodCrowdFpsBoost = !!e.target.checked;
							}
						}
					})
				]),

				// Lock Draggable Windows Toggle
				buildElement("div", { className: "spkmod-panel-cat", style: "margin-top: 4px;" }, [
					lunPanelElements.uiLockLabel = buildElement("span", {
						style: "color: #e2e8f0; font-size: 11px; font-weight: bold; flex: 1;",
						innerText: "🔒 " + tCustom("uiLockLabel", "Lock Draggable Windows"),
						title: tCustom("uiLockDesc", "Prevents accidentally dragging mod panels, Quick Bar, or Raid Meter during gameplay")
					}),
					lunPanelElements.uiLockInput = buildElement("input", {
						type: "checkbox",
						checked: !!window.spkmodUiLocked,
						title: tCustom("uiLockDesc", "Prevents accidentally dragging mod panels, Quick Bar, or Raid Meter during gameplay"),
						onchange: e => window.spkmodSetUiLocked?.(e.target.checked)
					})
				]),

				// Reset Window Positions & Export/Import Settings Backup
				(() => {
					const fileIn = buildElement("input", {
						type: "file", accept: ".json", style: "display:none;",
						onchange: async (e) => {
							const f = fileIn.files && fileIn.files[0];
							fileIn.value = "";
							if (!f) return;
							const txt = await f.text();
							const n = window.spkmodImportSettingsJson?.(txt);
							if (typeof chatLog === "function") {
								if (n >= 0) chatLog("✅ " + tCustom("settingsImportOk", "Imported {0} SpeakiMod+ setting(s). Reload recommended.").replace("{0}", String(n)));
								else chatLog("⚠️ " + tCustom("settingsImportFail", "Invalid backup JSON file."));
							}
						}
					});
					lunPanelElements.uiResetPosBtn = buildElement("button", {
						type: "button", className: "spkmod-panel-btn",
						style: "flex:1;padding:4px 6px;font-size:10.5px;font-weight:700;cursor:pointer;",
						innerText: tCustom("uiResetPosBtn", "🔄 Reset Positions"),
						onclick: () => window.spkmodResetAllWindowPositions?.()
					});
					lunPanelElements.settingsExportBtn = buildElement("button", {
						type: "button", className: "spkmod-panel-btn",
						style: "flex:1;padding:4px 6px;font-size:10.5px;font-weight:700;cursor:pointer;",
						innerText: tCustom("settingsExportBtn", "📤 Export"),
						onclick: () => window.spkmodExportSettingsJson?.()
					});
					lunPanelElements.settingsImportBtn = buildElement("button", {
						type: "button", className: "spkmod-panel-btn",
						style: "flex:1;padding:4px 6px;font-size:10.5px;font-weight:700;cursor:pointer;",
						innerText: tCustom("settingsImportBtn", "📥 Import"),
						onclick: () => fileIn.click()
					});
					return buildElement("div", { style: "display:flex;gap:4px;margin-top:4px;flex:0 0 auto;" }, [
						lunPanelElements.uiResetPosBtn, lunPanelElements.settingsExportBtn, lunPanelElements.settingsImportBtn, fileIn
					]);
				})(),

				// Live Events Hub Toggle
				buildElement("div", { className: "spkmod-panel-cat", style: "margin-top: 4px;" }, [
					lunPanelElements.liveEventsToggleLabel = buildElement("span", {
						style: "color: #fff; font-size: 11px; font-weight: bold; flex: 1;",
						innerText: "📢 " + tCustom("liveEventsToggleLabel", "Enable Live Events Hub"),
						title: tCustom("liveEventsToggleDesc", "Show or hide the Live Events Hub button (📢) and its unread badge")
					}),
					lunPanelElements.liveEventsToggleInput = buildElement("input", {
						type: "checkbox",
						checked: (window.spkmodLiveEventsEnabled !== false),
						title: tCustom("liveEventsToggleDesc", "Show or hide the Live Events Hub button (📢) and its unread badge"),
						onchange: e => {
							if (typeof window.spkmodSetLiveEventsEnabled === "function") {
								window.spkmodSetLiveEventsEnabled(e.target.checked);
							} else {
								window.spkmodLiveEventsEnabled = !!e.target.checked;
								if (window.localStorage) localStorage.setItem("spkmod-live-events-enabled", e.target.checked ? "true" : "false");
								if (lunPanelElements.eventsBtn) lunPanelElements.eventsBtn.classList.toggle("hidden", !e.target.checked);
							}
						}
					})
				]),
				// Right-Click Profile Card Toggle
				buildElement("div", { className: "spkmod-panel-cat", style: "margin-top: 4px;" }, [
					lunPanelElements.rightClickCardToggleLabel = buildElement("span", {
						style: "color: #fff; font-size: 11px; font-weight: bold; flex: 1;",
						innerText: "🏆 " + tCustom("rightClickCardToggleLabel", "Enable Right-Click Profile Card"),
						title: tCustom("rightClickCardToggleDesc", "Show or hide the Profile Card popup when right-clicking (or Alt+clicking) another Speaki")
					}),
					lunPanelElements.rightClickCardToggleInput = buildElement("input", {
						type: "checkbox",
						checked: (window.spkmodRightClickCardEnabled !== false),
						title: tCustom("rightClickCardToggleDesc", "Show or hide the Profile Card popup when right-clicking (or Alt+clicking) another Speaki"),
						onchange: e => {
							if (typeof window.spkmodSetRightClickCardEnabled === "function") {
								window.spkmodSetRightClickCardEnabled(e.target.checked);
							} else {
								window.spkmodRightClickCardEnabled = !!e.target.checked;
								if (window.localStorage) localStorage.setItem("spkmod-right-click-card-enabled", e.target.checked ? "true" : "false");
							}
						}
					})
				]),
				// Fill Concert Seats with NPC Speakis Toggle
				buildElement("div", { className: "spkmod-panel-cat", style: "margin-top: 4px;" }, [
					lunPanelElements.concertNpcCrowdToggleLabel = buildElement("span", {
						style: "color: #fff; font-size: 11px; font-weight: bold; flex: 1;",
						innerText: "🎤 " + tCustom("concertNpcCrowdToggleLabel", "Fill Concert Seats with NPC Speakis"),
						title: tCustom("concertNpcCrowdToggleDesc", "Fill empty seats in the Monatium Concert Hall with animated NPC Speaki fans waving glowsticks")
					}),
					lunPanelElements.concertNpcCrowdToggleInput = buildElement("input", {
						type: "checkbox",
						checked: (window.spkmodConcertNpcCrowdEnabled !== false),
						title: tCustom("concertNpcCrowdToggleDesc", "Fill empty seats in the Monatium Concert Hall with animated NPC Speaki fans waving glowsticks"),
						onchange: e => {
							if (typeof window.spkmodSetConcertNpcCrowdEnabled === "function") {
								window.spkmodSetConcertNpcCrowdEnabled(e.target.checked);
							} else {
								window.spkmodConcertNpcCrowdEnabled = !!e.target.checked;
								if (window.localStorage) localStorage.setItem("spkmod-concert-npc-crowd", e.target.checked ? "true" : "false");
							}
						}
					})
				]),

				// Revival Capsule Fast Hotkey (Click to rebind, Backspace/Delete to unbind, Default: 7)
				buildElement("div", { className: "spkmod-panel-cat", style: "margin-top: 4px; gap: 4px;" }, [
					lunPanelElements.reviveHotkeyLabel = buildElement("span", {
						style: "color: #fff; font-size: 11px; font-weight: bold; flex: 1;",
						innerText: "💊 " + tCustom("reviveHotkeyLabel", "Revival Capsule Hotkey"),
						title: tCustom("reviveHotkeyDesc", "Fast hotkey to use Revival Capsule without opening Inventory (click to rebind, Backspace to disable)")
					}),
					lunPanelElements.reviveHotkeyBtn = buildElement("button", {
						id: "spkmod-revive-hotkey-btn",
						type: "button",
						className: "spkmod-panel-btn",
						style: "min-width: 58px; padding: 2px 7px; font-size: 11px; font-weight: bold; color: #fde047;",
						innerText: typeof window.spkmodGetReviveHotkeyDisplay === "function" ? window.spkmodGetReviveHotkeyDisplay() : "7",
						title: tCustom("reviveHotkeyDesc", "Fast hotkey to use Revival Capsule without opening Inventory (click to rebind, Backspace to disable)"),
						onclick: () => {
							if (typeof window.spkmodStartReviveHotkeyCapture === "function") {
								window.spkmodStartReviveHotkeyCapture();
							}
						}
					}),
					lunPanelElements.reviveHotkeyResetBtn = buildElement("button", {
						id: "spkmod-revive-hotkey-reset-btn",
						type: "button",
						className: "spkmod-panel-btn",
						style: "padding: 2px 6px; font-size: 11px;",
						innerText: "↺",
						title: "Reset (7)",
						onclick: () => {
							if (typeof window.spkmodReviveHotkey?.reset === "function") {
								window.spkmodReviveHotkey.reset();
							}
						}
					})
				])
			]),

			buildElement("div", { className: "spkmod-settings-col" }, [
				lunPanelElements.settingsCatHUD = buildElement("span", {
					className: "spkmod-settings-section-title",
					innerText: "📊 " + t("settingsCatHUD")
				}),
				buildElement("div", { className: "spkmod-panel-cat" }, [
					lunPanelElements.currencyTrackerLabel = buildElement("span", { style: "color: #fff; font-size: 11px; font-weight: bold; flex: 1;", innerText: t("currencyTrackerToggleLabel") }),
					lunPanelElements.currencyTrackerToggleInput = buildElement("input", { type: "checkbox", checked: lunCurrencyTrackerEnabled, onchange: e => setCurrencyTrackerEnabled(e.target.checked) })
				]),
				buildElement("div", { className: "spkmod-panel-cat" }, [
					lunPanelElements.panelLeftLabel = buildElement("span", { style: "color: #fff; font-size: 11px; font-weight: bold; flex: 1;", innerText: t("panelLeftToggleLabel") }),
					lunPanelElements.panelLeftToggleInput = buildElement("input", { type: "checkbox", checked: lunPanelLeft, onchange: e => setPanelLeft(e.target.checked) })
				]),
				buildElement("div", { className: "spkmod-panel-cat" }, [
					lunPanelElements.separatePanelLabel = buildElement("span", { style: "color: #fff; font-size: 11px; font-weight: bold; flex: 1;", innerText: t("separatePanel") || "Separate Action Panel (Mobile)" }),
					lunPanelElements.separatePanelToggleInput = buildElement("input", { type: "checkbox", checked: lunSeparatePanel, onchange: e => setSeparatePanel(e.target.checked) })
				]),
				buildElement("div", { className: "spkmod-panel-cat" }, [
					lunPanelElements.hidePlayerLevelsLabel = buildElement("span", { style: "color: #fff; font-size: 11px; font-weight: bold; flex: 1;", innerText: t("hidePlayerLevelsLabel") }),
					lunPanelElements.hidePlayerLevelsToggleInput = buildElement("input", { type: "checkbox", checked: lunHidePlayerLevels, onchange: e => setHidePlayerLevels(e.target.checked) })
				]),
				buildElement("div", { className: "spkmod-panel-cat" }, [
					lunPanelElements.disableRightClickPinningLabel = buildElement("span", {
						style: "color: #fff; font-size: 11px; font-weight: bold; flex: 1;",
						innerText: t("disableRightClickPinningLabel") || "Disable Double Right-Click Pinning",
						title: "Disable double right-clicking HUD and modal buttons to pin them floating on screen"
					}),
					lunPanelElements.disableRightClickPinningToggleInput = buildElement("input", {
						type: "checkbox",
						checked: lunDisableRightClickPinning,
						title: "Disable double right-clicking HUD and modal buttons to pin them floating on screen",
						onchange: e => setDisableRightClickPinning(e.target.checked)
					})
				]),
				buildElement("div", { className: "spkmod-panel-cat" }, [
					lunPanelElements.sessionGoldLabel = buildElement("span", { style: "color: #fff; font-size: 11px; font-weight: bold; flex: 1;", innerText: t("sessionGoldToggleLabel") }),
					lunPanelElements.sessionGoldToggleInput = buildElement("input", { type: "checkbox", checked: lunSessionGoldTrackerEnabled, onchange: e => setSessionGoldTrackerEnabled(e.target.checked) })
				]),
				buildElement("div", { className: "spkmod-panel-cat" }, [
					lunPanelElements.fpsPingLabel = buildElement("span", { style: "color: #fff; font-size: 11px; font-weight: bold; flex: 1;", innerText: t("fpsPingToggleLabel") }),
					lunPanelElements.fpsPingToggleInput = buildElement("input", { type: "checkbox", checked: lunFpsPingEnabled, onchange: e => setFpsPingEnabled(e.target.checked) })
				]),
				buildElement("div", { className: "spkmod-panel-cat" }, [
					lunPanelElements.resetTimerLabel = buildElement("span", { style: "color: #fff; font-size: 11px; font-weight: bold; flex: 1;", innerText: t("resetTimerToggleLabel") }),
					lunPanelElements.resetTimerToggleInput = buildElement("input", { type: "checkbox", checked: lunResetTimerEnabled, onchange: e => setResetTimerEnabled(e.target.checked) })
				]),
				buildElement("div", { className: "spkmod-panel-cat" }, [
					lunPanelElements.minigameTrackerLabel = buildElement("span", { style: "color: #fff; font-size: 11px; font-weight: bold; flex: 1;", innerText: t("minigameTrackerToggleLabel") }),
					lunPanelElements.minigameTrackerToggleInput = buildElement("input", { type: "checkbox", checked: lunMinigameTrackerEnabled, onchange: e => setMinigameTrackerEnabled(e.target.checked) })
				]),
				buildElement("div", { className: "spkmod-panel-cat" }, [
					lunPanelElements.channelTrackerToggleLabel = buildElement("span", { style: "color: #fff; font-size: 11px; font-weight: bold; flex: 1;", innerText: t("channelTrackerToggleLabel") }),
					lunPanelElements.channelTrackerToggleInput = buildElement("input", { type: "checkbox", checked: lunChannelTrackerEnabled, onchange: e => {
						lunChannelTrackerEnabled = e.target.checked;
						if (window.localStorage) localStorage.setItem("spkmod-channel-tracker", lunChannelTrackerEnabled);
						if (lunHudElements.channelTracker) lunHudElements.channelTracker.style.display = lunChannelTrackerEnabled ? "" : "none";
						if (typeof lunChannelTrackerNextTicks !== 'undefined') lunChannelTrackerNextTicks = 0;
					} })
				]),
				buildElement("div", { className: "spkmod-panel-cat" }, [
					lunPanelElements.speedometerToggleLabel = buildElement("span", { style: "color: #fff; font-size: 11px; font-weight: bold; flex: 1;", innerText: t("speedometerToggleLabel") }),
					lunPanelElements.speedometerToggleInput = buildElement("input", { type: "checkbox", checked: lunSpeedometerEnabled, onchange: e => {
						lunSpeedometerEnabled = e.target.checked;
						if (window.localStorage) localStorage.setItem("spkmod-speedometer", lunSpeedometerEnabled ? "true" : "false");
						if (lunHudElements.speedometerTracker) lunHudElements.speedometerTracker.style.display = lunSpeedometerEnabled ? "" : "none";
					} })
				]),

				buildElement("div", { className: "spkmod-panel-cat" }, [
					lunPanelElements.expRateUnitLabel = buildElement("span", { style: "color: #fff; font-size: 11px; font-weight: bold; flex: 1;", innerText: t("expRateUnitToggleLabel") }),
					buildElement("input", { type: "checkbox", checked: lunExpRatePerHour, onchange: e => setExpRatePerHour(e.target.checked) })
				]),
				buildElement("div", { className: "spkmod-panel-cat" }, [
					lunPanelElements.expRateIntervalLabel = buildElement("span", { style: "color: #fff; font-size: 11px; font-weight: bold; flex: 1;", innerText: t("expRateIntervalLabel") }),
					lunPanelElements.expRateIntervalSelect = buildElement("select", { className: "spkmod-panel-combo", value: String(lunExpIntervalMinutes), onchange: e => setExpIntervalMinutes(e.target.value) },
						LUN_EXP_INTERVAL_OPTIONS.map(minutes => buildElement("option", { value: String(minutes), innerText: t("expRateIntervalOption", minutes), selected: minutes === lunExpIntervalMinutes }))
					)
				]),
				buildElement("div", { className: "spkmod-panel-cat" }, [
					lunPanelElements.uiScaleLabel = buildElement("span", { style: "color: #fff; font-size: 11px; font-weight: bold; flex: 1;", innerText: t("uiScaleLabel") }),
					buildElement("div", { style: "display: inline-flex; align-items: center; gap: 4px;" }, [
						buildElement("button", {
							type: "button",
							className: "spkmod-panel-btn",
							style: "width: 24px; height: 22px; padding: 0; font-size: 13px; font-weight: bold; cursor: pointer;",
							innerText: "−",
							onclick: () => {
								const next = Math.round(Math.min(1.3, Math.max(0.4, (parseFloat(lunUiScale) || 1) - 0.05)) * 20) / 20;
								lunUiScale = Number(next.toFixed(2));
								if (window.localStorage) localStorage.setItem("spkmod-ui-scale", String(lunUiScale));
								if (lunPanelElements.uiScaleValueBtn) lunPanelElements.uiScaleValueBtn.innerText = Math.round(lunUiScale * 100) + "%";
								updateDynamicStyles();
							}
						}),
						lunPanelElements.uiScaleSlider = lunPanelElements.uiScaleValueBtn = buildElement("button", {
							type: "button",
							className: "spkmod-panel-btn",
							style: "min-width: 44px; height: 22px; padding: 0 6px; font-size: 11px; font-weight: bold; cursor: pointer;",
							innerText: Math.round((parseFloat(lunUiScale) || 1) * 100) + "%",
							title: "100%",
							onclick: () => {
								lunUiScale = 1;
								if (window.localStorage) localStorage.setItem("spkmod-ui-scale", "1");
								if (lunPanelElements.uiScaleValueBtn) lunPanelElements.uiScaleValueBtn.innerText = "100%";
								updateDynamicStyles();
							}
						}),
						buildElement("button", {
							type: "button",
							className: "spkmod-panel-btn",
							style: "width: 24px; height: 22px; padding: 0; font-size: 13px; font-weight: bold; cursor: pointer;",
							innerText: "+",
							onclick: () => {
								const next = Math.round(Math.min(1.3, Math.max(0.4, (parseFloat(lunUiScale) || 1) + 0.05)) * 20) / 20;
								lunUiScale = Number(next.toFixed(2));
								if (window.localStorage) localStorage.setItem("spkmod-ui-scale", String(lunUiScale));
								if (lunPanelElements.uiScaleValueBtn) lunPanelElements.uiScaleValueBtn.innerText = Math.round(lunUiScale * 100) + "%";
								updateDynamicStyles();
							}
						})
					])
				]),
				buildElement("div", { className: "spkmod-panel-cat" }, [
					lunPanelElements.cameraEffectLabel = buildElement("span", { style: "color: #fff; font-size: 11px; font-weight: bold; flex: 1;", innerText: t("cameraEffectLabel") || "Camera Effect" }),
					lunPanelElements.cameraEffectSelect = buildElement("select", { className: "spkmod-panel-combo", value: lunCameraEffect, onchange: e => { lunCameraEffect = e.target.value; if (window.localStorage) localStorage.setItem("spkmod-camera-effect", lunCameraEffect); updateDynamicStyles(); if (typeof updateLocalEditsUI === "function") updateLocalEditsUI(); } }, [
						buildElement("option", { value: "none", innerText: t("effectNone") || "Normal" }),
						buildElement("option", { value: "bw", innerText: t("effectBw") || "Black & White" }),
						buildElement("option", { value: "sepia", innerText: t("effectSepia") || "Sepia" }),
						buildElement("option", { value: "morning", innerText: t("effectMorning") || "Morning" }),
						buildElement("option", { value: "dusk", innerText: t("effectDusk") || "Dusk / Dawn" }),
						buildElement("option", { value: "night", innerText: t("effectNight") || "Night" }),
						buildElement("option", { value: "vaporwave", innerText: t("effectVaporwave") || "Vaporwave" }),
						buildElement("option", { value: "chromatic", innerText: t("effectChromatic") || "Chromatic Aberration" }),
						buildElement("option", { value: "unfocus", innerText: t("effectUnfocus") || "Dreamy Blur" }),
						buildElement("option", { value: "focus", innerText: t("effectFocus") || "Sharp Clarity" }),
						buildElement("option", { value: "vhs", innerText: t("effectVhs") || "90s VHS Tape" }),
						buildElement("option", { value: "cyberpunk", innerText: t("effectCyberpunk") || "Cyberpunk" }),
						buildElement("option", { value: "nostalgia", innerText: t("effectNostalgia") || "Dreamy Train" }),
						buildElement("option", { value: "pastel", innerText: t("effectPastel") || "Pastel Anime" }),
						buildElement("option", { value: "warmVintage", innerText: t("effectWarmVintage") || "Vintage Film" }),
						buildElement("option", { value: "coolCinema", innerText: t("effectCoolCinema") || "Cool Cinema" }),
						buildElement("option", { value: "matrix", innerText: t("effectMatrix") || "Matrix" }),
						buildElement("option", { value: "inverted", innerText: t("effectInverted") || "Negative" }),
						buildElement("option", { value: "gameboy", innerText: t("effectGameboy") || "Monatium Boy" }),
						buildElement("option", { value: "bloodMoon", innerText: t("effectBloodMoon") || "Blood Moon" }),
						buildElement("option", { value: "synthwave", innerText: t("effectSynthwave") || "Synthwave" }),
						buildElement("option", { value: "underwater", innerText: t("effectUnderwater") || "Aqua Fantasy" }),
						buildElement("option", { value: "goldenHour", innerText: t("effectGoldenHour") || "Golden Hour" }),
						buildElement("option", { value: "comicBook", innerText: t("effectComicBook") || "Comic Book" }),
						buildElement("option", { value: "arctic", innerText: t("effectArctic") || "Arctic Frost" }),
						buildElement("option", { value: "cosmic", innerText: t("effectCosmic") || "Cosmic Aurora" }),
						buildElement("option", { value: "filmNoir", innerText: t("effectFilmNoir") || "Film Noir" }),
						buildElement("option", { value: "acidTrip", innerText: t("effectAcidTrip") || "Acid Trip" }),
						buildElement("option", { value: "radioactive", innerText: t("effectRadioactive") || "Radioactive" }),
						buildElement("option", { value: "deepFried", innerText: t("effectDeepFried") || "Deep Fried" }),
						buildElement("option", { value: "alienAbduction", innerText: t("effectAlienAbduction") || "Alien Abduction" }),
						buildElement("option", { value: "xRay", innerText: t("effectXRay") || "X-Ray Vision" }),
						buildElement("option", { value: "thermal", innerText: t("effectThermal") || "Thermal Vision" }),
						buildElement("option", { value: "virtualBoy", innerText: t("effectVirtualBoy") || "Virtual Boy" }),
						buildElement("option", { value: "eldritch", innerText: t("effectEldritch") || "Eldritch Void" }),
						buildElement("option", { value: "haunted", innerText: t("effectHaunted") || "Paranormal Cam" }),
						buildElement("option", { value: "glitch", innerText: t("effectGlitch") || "Glitch Art" }),
						buildElement("option", { value: "kaleido", innerText: t("effectKaleido") || "Rainbow Prism" }),
						buildElement("option", { value: "supernova", innerText: t("effectSupernova") || "Supernova" })
					])
				]),
				buildElement("div", { className: "spkmod-panel-cat" }, [
					lunPanelElements.gameUiScaleLabel = buildElement("span", { style: "color: #fff; font-size: 11px; font-weight: bold; flex: 1;", innerText: t("gameUiScaleLabel") || "Game UI Scale" }),
					lunPanelElements.gameUiScaleSlider = buildElement("input", { type: "range", min: "0.4", max: "2", step: "0.05", value: lunGameUiScale, style: "width: 70px;", onchange: e => { 
						lunGameUiScale = e.target.value; 
						if (window.localStorage) localStorage.setItem("spkmod-uiscale", lunGameUiScale);
						const appEl = document.getElementById("app");
						if (appEl) appEl.style.zoom = ""; // Clear old buggy zoom
						if (typeof updateDynamicStyles === "function") updateDynamicStyles();
					} })
				]),
				buildElement("div", { className: "spkmod-panel-cat" }, [
					lunPanelElements.droneSpeedLabel = buildElement("span", { style: "color: #fff; font-size: 11px; font-weight: bold; flex: 1;", innerText: (t("droneSpeedLabel") || "Drone Speed") + ": x" + (((typeof window.lunDroneSpeed !== 'undefined' ? window.lunDroneSpeed : (typeof lunDroneSpeed !== 'undefined' ? lunDroneSpeed : 0.10))).toFixed(2)) }),
					lunPanelElements.droneSpeedInput = buildElement("input", { type: "range", min: "0.01", max: "2.0", step: "0.05", value: ((typeof window.lunDroneSpeed !== 'undefined' ? window.lunDroneSpeed : (typeof lunDroneSpeed !== 'undefined' ? lunDroneSpeed : 0.10))), style: "width: 70px;", oninput: e => { 
						lunDroneSpeed = parseFloat(e.target.value);
						window.lunDroneSpeed = lunDroneSpeed;
						if (lunPanelElements.droneSpeedLabel) lunPanelElements.droneSpeedLabel.innerText = (t("droneSpeedLabel") || "Drone Speed") + ": x" + lunDroneSpeed.toFixed(2);
						if (window.localStorage) localStorage.setItem("spkmod-drone-speed", lunDroneSpeed);
					} })
				]),
				buildElement("div", { className: "spkmod-panel-cat" }, [
					lunPanelElements.bgOpacityLabel = buildElement("span", { style: "color: #fff; font-size: 11px; font-weight: bold; flex: 1;", innerText: t("bgOpacityLabel") }),
					lunPanelElements.bgOpacitySelect = buildElement("select", { className: "spkmod-panel-combo", value: lunBgOpacity, onchange: e => { lunBgOpacity = e.target.value; updateDynamicStyles(); } }, [
						buildElement("option", { value: "solid", innerText: t("bgOpacitySolid"), selected: lunBgOpacity === "solid" }),
						buildElement("option", { value: "transparent", innerText: t("bgOpacityTransparent"), selected: lunBgOpacity === "transparent" }),
						buildElement("option", { value: "superTransparent", innerText: t("bgOpacitySuperTransparent") || "Super Transparent", selected: lunBgOpacity === "superTransparent" }),
						buildElement("option", { value: "glass", innerText: t("bgOpacityGlass"), selected: lunBgOpacity === "glass" }),
						buildElement("option", { value: "lightGlass", innerText: t("bgOpacityLightGlass") || "Light Glass", selected: lunBgOpacity === "lightGlass" }),
						buildElement("option", { value: "heavyGlass", innerText: t("bgOpacityHeavyGlass") || "Heavy Glass", selected: lunBgOpacity === "heavyGlass" })
					])
				]),
				buildElement("div", { className: "spkmod-panel-cat" }, [
					lunPanelElements.fpsPresetLabel = buildElement("span", { style: "color: #facc15; font-size: 11px; font-weight: bold; flex: 1;", innerText: tCustom("fpsPresetLabel", "FPS Boost Preset") }),
					lunPanelElements.fpsPresetSelect = buildElement("select", { className: "spkmod-panel-combo", value: spkmodDetectFpsPreset(), onchange: e => { if (typeof window.spkmodApplyFpsPreset === "function") window.spkmodApplyFpsPreset(e.target.value); } }, [
						buildElement("option", { value: "off", innerText: tCustom("fpsPresetOff", "Off"), selected: spkmodDetectFpsPreset() === "off" }),
						buildElement("option", { value: "low", innerText: tCustom("fpsPresetLow", "Low"), selected: spkmodDetectFpsPreset() === "low" }),
						buildElement("option", { value: "mid", innerText: tCustom("fpsPresetMid", "Mid"), selected: spkmodDetectFpsPreset() === "mid" }),
						buildElement("option", { value: "high", innerText: tCustom("fpsPresetHigh", "High"), selected: spkmodDetectFpsPreset() === "high" }),
						buildElement("option", { value: "extreme", innerText: tCustom("fpsPresetExtreme", "Extreme"), selected: spkmodDetectFpsPreset() === "extreme" }),
						buildElement("option", { value: "custom", innerText: tCustom("fpsPresetCustom", "Custom"), selected: spkmodDetectFpsPreset() === "custom" })
					])
				]),
				buildElement("div", { className: "spkmod-panel-cat" }, [
					lunPanelElements.fpsPlayerLimitLabel = buildElement("span", { style: "color: #fff; font-size: 11px; font-weight: bold; flex: 1;", innerText: tCustom("fpsPlayerLimitLabel", "Nearby Player Limit") }),
					lunPanelElements.fpsPlayerLimitSelect = buildElement("select", { className: "spkmod-panel-combo", value: spkmodFpsPlayerLimit, onchange: e => { if (typeof window.spkmodSetFpsPlayerLimit === "function") window.spkmodSetFpsPlayerLimit(e.target.value); } }, [
						buildElement("option", { value: "all", innerText: tCustom("fpsPlayerLimitAll", "All"), selected: spkmodFpsPlayerLimit === "all" }),
						buildElement("option", { value: "35", innerText: tCustom("fpsPlayerLimit35", "35 (35m)"), selected: spkmodFpsPlayerLimit === "35" }),
						buildElement("option", { value: "20", innerText: tCustom("fpsPlayerLimit20", "20 (25m)"), selected: spkmodFpsPlayerLimit === "20" }),
						buildElement("option", { value: "10", innerText: tCustom("fpsPlayerLimit10", "10 (15m)"), selected: spkmodFpsPlayerLimit === "10" }),
						buildElement("option", { value: "5", innerText: tCustom("fpsPlayerLimit5", "5 (12m)"), selected: spkmodFpsPlayerLimit === "5" }),
						buildElement("option", { value: "0", innerText: tCustom("fpsPlayerLimit0", "None (0)"), selected: spkmodFpsPlayerLimit === "0" })
					])
				]),
				buildElement("div", { className: "spkmod-panel-cat" }, [
					lunPanelElements.fpsSnowmanModeLabel = buildElement("span", { style: "color: #fff; font-size: 11px; font-weight: bold; flex: 1;", innerText: tCustom("fpsSnowmanModeLabel", "Snowman Distance") }),
					lunPanelElements.fpsSnowmanModeSelect = buildElement("select", { className: "spkmod-panel-combo", value: spkmodFpsSnowmanMode, onchange: e => { if (typeof window.spkmodSetFpsSnowmanMode === "function") window.spkmodSetFpsSnowmanMode(e.target.value); } }, [
						buildElement("option", { value: "normal", innerText: tCustom("fpsSnowmanNormal", "Normal"), selected: spkmodFpsSnowmanMode === "normal" }),
						buildElement("option", { value: "near", innerText: tCustom("fpsSnowmanNear", "Near (<20m)"), selected: spkmodFpsSnowmanMode === "near" }),
						buildElement("option", { value: "hidden", innerText: tCustom("fpsSnowmanHidden", "Hidden"), selected: spkmodFpsSnowmanMode === "hidden" })
					])
				]),
				buildElement("div", { className: "spkmod-panel-cat" }, [
					lunPanelElements.fpsDprCapLabel = buildElement("span", { style: "color: #fff; font-size: 11px; font-weight: bold; flex: 1;", innerText: tCustom("fpsDprCapLabel", "Resolution Scale") }),
					lunPanelElements.fpsDprCapSelect = buildElement("select", { className: "spkmod-panel-combo", value: spkmodFpsDprCap, onchange: e => { if (typeof window.spkmodSetFpsDprCap === "function") window.spkmodSetFpsDprCap(e.target.value); } }, [
						buildElement("option", { value: "auto", innerText: tCustom("fpsDprAuto", "Auto"), selected: spkmodFpsDprCap === "auto" }),
						buildElement("option", { value: "1.0", innerText: tCustom("fpsDpr100", "1.0x"), selected: spkmodFpsDprCap === "1.0" }),
						buildElement("option", { value: "0.85", innerText: tCustom("fpsDpr85", "0.85x"), selected: spkmodFpsDprCap === "0.85" }),
						buildElement("option", { value: "0.75", innerText: tCustom("fpsDpr75", "0.75x"), selected: spkmodFpsDprCap === "0.75" }),
						buildElement("option", { value: "0.65", innerText: tCustom("fpsDpr65", "0.65x"), selected: spkmodFpsDprCap === "0.65" })
					])
				]),
				buildElement("div", { className: "spkmod-panel-cat" }, [
					lunPanelElements.hudBgLabel = buildElement("span", { style: "color: #fff; font-size: 11px; font-weight: bold; flex: 1;", innerText: t("hudBackgroundLabel") }),
					lunPanelElements.hudBgSelect = buildElement("select", { className: "spkmod-panel-combo", value: lunHudBackground, onchange: e => { 
						lunHudBackground = e.target.value; 
						if (lunPanelElements.customBgContainer) {
							if (lunHudBackground === "custom") lunPanelElements.customBgContainer.classList.remove("hidden");
							else lunPanelElements.customBgContainer.classList.add("hidden");
						}
						updateDynamicStyles(); 
					} })
				]),
				lunPanelElements.customBgContainer = buildElement("div", { 
					className: "spkmod-panel-cat" + (lunHudBackground === "custom" ? "" : " hidden"),
					style: "margin-top: 2px;"
				}, [
					buildElement("span", { style: "color: #aaa; font-size: 10px; flex: 1;", innerText: "URL:" }),
					lunPanelElements.customBgInput = buildElement("input", { 
						type: "text", 
						value: (window.localStorage && localStorage.getItem("spkmod-custom-hud-bg")) || "",
						style: "width: 100px; background: #222; color: #fff; border: 1px solid #444; border-radius: 3px; font-size: 10px; padding: 2px;",
						oninput: e => {
							if (window.localStorage) localStorage.setItem("spkmod-custom-hud-bg", e.target.value);
							updateDynamicStyles();
						}
					})
				]),
				buildElement("div", { className: "spkmod-panel-cat" }, [
					lunPanelElements.fontPresetLabel = buildElement("span", { style: "color: #fff; font-size: 11px; font-weight: bold; flex: 1;", innerText: t("fontPresetLabel") || "Game Font" }),
					lunPanelElements.fontPresetSelect = buildElement("select", {
						className: "spkmod-panel-combo",
						value: lunFontPreset,
						onchange: e => {
							const val = e.target.value;
							if (lunPanelElements.customFontContainer) {
								if (val === "custom") lunPanelElements.customFontContainer.classList.remove("hidden");
								else lunPanelElements.customFontContainer.classList.add("hidden");
							}
							if (typeof applySpkmodFont === "function") {
								applySpkmodFont(val, lunPanelElements.customFontInput ? lunPanelElements.customFontInput.value : lunCustomFont, true);
							}
						}
					}, [
						buildElement("option", { value: "default", innerText: t("fontPresetDefault") || "Default", selected: lunFontPreset === "default" }),
						buildElement("option", { value: "trickcalPop", innerText: t("fontPresetTrickcalPop") || "Pop (Auto CJK)", selected: lunFontPreset === "trickcalPop" }),
						buildElement("option", { value: "oneMobilePop", innerText: "ONE Mobile POP", selected: lunFontPreset === "oneMobilePop" }),
						buildElement("option", { value: "dfpPop", innerText: "DFP-Pop1-W9", selected: lunFontPreset === "dfpPop" }),
						buildElement("option", { value: "mochiyPop", innerText: "Mochiy Pop One", selected: lunFontPreset === "mochiyPop" }),
						buildElement("option", { value: "knBobohei", innerText: "KNBobohei Bold", selected: lunFontPreset === "knBobohei" }),
						buildElement("option", { value: "serif", innerText: t("fontPresetSerif") || "Serif (Mincho)", selected: lunFontPreset === "serif" }),
						buildElement("option", { value: "rounded", innerText: t("fontPresetRounded") || "Rounded (Maru)", selected: lunFontPreset === "rounded" }),
						buildElement("option", { value: "pixel", innerText: t("fontPresetPixel") || "Pixel / Retro", selected: lunFontPreset === "pixel" }),
						buildElement("option", { value: "monospace", innerText: t("fontPresetMonospace") || "Monospace", selected: lunFontPreset === "monospace" }),
						buildElement("option", { value: "custom", innerText: t("fontPresetCustom") || "Custom OS Font...", selected: lunFontPreset === "custom" })
					])
				]),
				lunPanelElements.customFontContainer = buildElement("div", {
					className: "spkmod-panel-cat" + (lunFontPreset === "custom" ? "" : " hidden"),
					style: "margin-top: 2px;"
				}, [
					lunPanelElements.customFontInputLabel = buildElement("span", { style: "color: #aaa; font-size: 10px; flex: 1;", innerText: t("customFontInputLabel") || "Font:" }),
					lunPanelElements.customFontInput = buildElement("input", {
						type: "text",
						value: lunCustomFont,
						placeholder: t("customFontPlaceholder") || "Meiryo, Yu Mincho...",
						style: "width: 115px; background: #222; color: #fff; border: 1px solid #444; border-radius: 3px; font-size: 10px; padding: 2px;",
						oninput: e => {
							const v = e.target.value;
							lunCustomFont = v;
							if (window.localStorage) localStorage.setItem("spkmod-custom-font", v);
							if (window.__spkmodCustomFontInputDebounce) clearTimeout(window.__spkmodCustomFontInputDebounce);
							window.__spkmodCustomFontInputDebounce = setTimeout(() => {
								if (typeof applySpkmodFont === "function") {
									applySpkmodFont("custom", v, true);
								}
							}, 250);
						}
					})
				]),
				buildElement("div", { className: "spkmod-panel-cat" }, [
					lunPanelElements.accentColorLabel = buildElement("span", { style: "color: #fff; font-size: 11px; font-weight: bold; flex: 1;", innerText: t("accentColorLabel") }),
					lunPanelElements.accentColorInput = buildElement("input", { type: "color", value: lunAccentColor, style: "width: 40px; height: 20px; padding: 0; border: none; background: none; cursor: pointer;", onchange: e => { lunAccentColor = e.target.value; updateDynamicStyles(); } }),
					lunPanelElements.accentColorConfirmBtn = buildElement("button", { className: "spkmod-panel-btn", style: "padding: 0px 4px; font-size: 10px; margin-left: 4px;", innerText: t("confirmBtn") || "OK", onclick: () => { lunAccentColor = lunPanelElements.accentColorInput.value; updateDynamicStyles(); } })
				]),
				buildElement("div", { className: "spkmod-panel-cat", style: "margin-top: 6px; padding-top: 6px; border-top: 1px solid #333;" }, [
					lunPanelElements.customCssSectionBtn = buildElement("button", {
						id: "spkmod-open-custom-css-btn",
						className: "spkmod-panel-btn",
						style: "width: 100%; padding: 5px; font-weight: bold; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 6px; background: #262626; border: 1px solid #555;",
						innerText: "🎨 " + tCustom("customCssTitle", "Custom CSS & Themes"),
						title: tCustom("customCssBtnTooltip", "Edit custom CSS styles and themes"),
						onclick: e => {
							e.preventDefault();
							if (typeof toggleCustomCssModal === "function") toggleCustomCssModal();
						}
					}),
					lunPanelElements.resourcePackSectionBtn = buildElement("button", {
						id: "spkmod-open-respack-btn",
						className: "spkmod-panel-btn",
						style: "width: 100%; padding: 5px; font-weight: bold; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 6px; background: #262626; border: 1px solid #555; margin-top: 4px;",
						innerText: "⛏️ " + tCustom("resourcePackTitle", "Mining Resource Packs"),
						title: tCustom("resourcePackBtnTooltip", "Customize mining game voxel block textures"),
						onclick: e => {
							e.preventDefault();
							if (typeof toggleResourcePackModal === "function") toggleResourcePackModal();
						}
					})
				])
			])
		]),

		buildElement("div", { className: "spkmod-panel-cat", style: "gap: 4px; margin-top: 4px;" }, [
			lunPanelElements.exportSettingsBtn = buildElement("button", { className: "spkmod-panel-btn", style: "flex: 1;", innerText: t("exportSettingsBtn"), onclick: () => {
				const exportData = {};
				SPKMOD_SETTINGS_KEYS.forEach(k => {
					const value = localStorage.getItem(k);
					if (value !== null) exportData[k] = value;
				});
				const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: "application/json" });
				const url = URL.createObjectURL(blob);
				const a = document.createElement("a");
				a.href = url;
				a.download = "speakimod_settings.json";
				a.click();
				URL.revokeObjectURL(url);
			}}),
			lunPanelElements.importSettingsBtn = buildElement("button", { className: "spkmod-panel-btn", style: "flex: 1;", innerText: t("importSettingsBtn"), onclick: () => {
				const input = document.createElement("input");
				input.type = "file";
				input.accept = "application/json";
				input.onchange = e => {
					const file = e.target.files[0];
					if (file) {
						const reader = new FileReader();
						reader.onload = e2 => {
							try {
								const data = JSON.parse(e2.target.result);
								if (!data || typeof data !== "object" || Array.isArray(data)) {
									throw new Error("Settings must be a JSON object");
								}
								const entries = Object.entries(data).filter(([k]) => SPKMOD_SETTINGS_KEYS.has(k));
								// Validate before writing so malformed files do not partially apply.
								if (entries.some(([, value]) => typeof value !== "string")) {
									throw new Error("Settings values must be strings");
								}
								entries.forEach(([k, value]) => localStorage.setItem(k, value));
								alert(t("settingsImportSuccess"));
								location.reload();
							} catch (err) { alert(t("settingsImportInvalid")); }
						};
						reader.readAsText(file);
					}
				};
				input.click();
			}})
		]),

		buildElement("div", { className: "spkmod-panel-cat" }, [
			lunPanelElements.resetPositionsBtn = buildElement("button", {
				id: "spkmod-reset-positions-btn",
				className: "spkmod-panel-btn",
				style: "flex: 1; width: 100%;",
				innerText: "🔄 " + (t("resetPositionsBtn") || "Reset Window Positions (F3)"),
				onclick: () => {
					if (typeof resetWindowPositions === "function") {
						resetWindowPositions();
					}
				}
			})
		]),

		buildElement("div", { className: "spkmod-panel-cat" }, [
			lunPanelElements.gamepadSettingsBtn = buildElement("button", {
				className: "spkmod-panel-btn" + ((window.localStorage && localStorage.getItem("spkmod-gamepad-unlocked") === "true") ? "" : " hidden"),
				innerText: t("gamepadBtn"),
				onclick: _ => {
					openGamepadModal();
				}
			})
		]),

		lunPanelElements.creditsLabel = buildElement("div", {
			style: "contain: inline-size; width: 100%; box-sizing: border-box; color: #aaa; font-size: 10px; margin-top: 4px; white-space: pre-wrap; line-height: 1.4; border-top: 1px solid #555; padding-top: 4px; user-select: none; cursor: pointer;",
			innerText: t("credits"),
			onclick: _ => {
				const now = Date.now();
				if (now - (window.__spkmodGlasLastClick || 0) > 3000) window.__spkmodGlasClicks = 0;
				window.__spkmodGlasLastClick = now;
				window.__spkmodGlasClicks = (window.__spkmodGlasClicks || 0) + 1;
				if (window.__spkmodGlasClicks >= 3) {
					if (window.localStorage) {
						localStorage.setItem("spkmod-gamepad-unlocked", "true");
						localStorage.setItem("spkmod-custom-hud-unlocked", "true");
					}
					if (lunPanelElements.gamepadSettingsBtn) {
						lunPanelElements.gamepadSettingsBtn.classList.remove("hidden");
					}
					lunHudBackground = "custom";
					updateHudBgDropdown();
					if (lunPanelElements.customBgContainer) {
						lunPanelElements.customBgContainer.classList.remove("hidden");
					}
					updateDynamicStyles();
					chatLog(t("gamepadUnlockedMsg"));
					window.__spkmodGlasClicks = 0;
				}
			}
		}),

		lunPanelElements.settingsResizeHandle = buildElement("div", {
			id: "spkmod-settings-resize-handle",
			title: t("bbsResizeTooltip") || "Drag to resize window",
			style: "position: sticky; bottom: -6px; margin-top: auto; margin-right: -6px; margin-bottom: -6px; align-self: flex-end; width: 18px; height: 18px; cursor: nwse-resize; display: flex; align-items: flex-end; justify-content: flex-end; padding: 2px; user-select: none; z-index: 10; touch-action: none;"
		}, [
			buildElement("span", {
				innerHTML: '<svg viewBox="0 0 10 10" width="10" height="10" style="opacity: 0.65; display: block; pointer-events: none;"><path d="M9 1 L1 9 M9 5 L5 9 M9 9 L9 9" stroke="#e8b84b" stroke-width="1.2" stroke-linecap="round"/></svg>'
			})
		])

	])
);
// Move existing controls intact so their handlers, values and localization references survive tab changes.
function spkmodBuildSettingsTabs(modal) {
	const grid = modal.querySelector(".spkmod-settings-grid");
	if (!grid || modal.classList.contains("spkmod-tabbed-settings")) return;
	const columns = [...grid.children];
	const header = modal.firstElementChild;
	const tabs = buildElement("div", { className: "spkmod-settings-tabs" });
	tabs.setAttribute("role", "tablist");
	const content = buildElement("div", { className: "spkmod-settings-content" });
	const keys = ["settingsTabChat", "settingsTabGameplay", "settingsTabAppearance", "settingsTabCosmetics", "settingsTabAudio", "settingsTabSystem"];
	const panels = [], buttons = [];
	function select(index, focus = false) {
		panels.forEach((panel, i) => { panel.hidden = i !== index; });
		buttons.forEach((button, i) => {
			button.setAttribute("aria-selected", String(i === index));
			button.tabIndex = i === index ? 0 : -1;
		});
		content.scrollTop = 0;
		if (focus) buttons[index].focus();
	}
	keys.forEach((key, index) => {
		const panel = buildElement("div", { id: "spkmod-settings-page-" + index, className: "spkmod-settings-col" });
		panel.setAttribute("role", "tabpanel");
		panel.setAttribute("aria-labelledby", "spkmod-settings-tab-" + index);
		const button = buildElement("button", { id: "spkmod-settings-tab-" + index, type: "button", className: "spkmod-panel-btn", innerText: t(key), onclick: () => select(index) });
		button.setAttribute("role", "tab");
		button.setAttribute("aria-controls", panel.id);
		button.onkeydown = e => {
			const next = e.key === "ArrowRight" ? (index + 1) % keys.length : e.key === "ArrowLeft" ? (index + keys.length - 1) % keys.length : e.key === "Home" ? 0 : e.key === "End" ? keys.length - 1 : -1;
			if (next < 0) return;
			e.preventDefault(); e.stopPropagation(); select(next, true);
		};
		panels.push(panel); buttons.push(button); tabs.appendChild(button); content.appendChild(panel);
	});
	lunPanelElements.settingsTabs = buttons.map((button, i) => ({ button, key: keys[i] }));
	const groups = [
		[1, ["fpsPresetLabel", "fpsPlayerLimitLabel", "fpsSnowmanModeLabel", "fpsDprCapLabel", "droneSpeedLabel", "showCoordsToggleLabel", "keepChunksToggleLabel", "showChunkBorderToggleLabel", "resolutionOverrideRow", "fpPitchLabel", "wheelZoomToggleLabel", "maxZoomLabel", "lowHpLabel", "gamepadRumbleLabel", "tutorialPopupsToggleLabel", "reviveHotkeyLabel"]],
		[3, ["petsSystemToggleLabel", "skinsSystemToggleLabel", "cartSkinsSystemToggleLabel", "sparksSystemToggleLabel", "aurasSystemToggleLabel", "carSystemToggleLabel", "burgerFatCustomersToggleLabel", "snowTrailToggleLabel", "propsSystemToggleLabel", "musicJamToggleLabel", "socialFxToggleLabel", "socialHubToggleLabel", "socialQuickBarToggleLabel", "crowdFpsBoostLabel", "uiLockLabel", "liveEventsToggleLabel", "rightClickCardToggleLabel", "concertNpcCrowdToggleLabel"]],
		[4, ["muteMinimizedLabel", "cinemaToggleLabel", "cinemaOcclusionLabel", "cinemaVolumeLabel", "cinemaReloadBtn"]],
		[5, ["telemetryToggleLabel", "discordRpcLabel", "uiResetPosBtn"]]
	];
	const col1MoveToGameplay = new Set(["fpsPresetLabel", "fpsPlayerLimitLabel", "fpsSnowmanModeLabel", "fpsDprCapLabel", "droneSpeedLabel"]);
	for (const row of [...columns[0].children]) {
		const match = groups.find(([, refs]) => refs.some(ref => lunPanelElements[ref] && row.contains(lunPanelElements[ref])));
		panels[match ? match[0] : 0].appendChild(row);
	}
	for (const row of [...columns[1].children]) {
		const toGameplay = [...col1MoveToGameplay].some(ref => lunPanelElements[ref] && row.contains(lunPanelElements[ref]));
		panels[toGameplay ? 1 : 2].appendChild(row);
	}
	for (const child of [...modal.children]) {
		if (child !== header && child !== grid && child !== lunPanelElements.settingsResizeHandle) panels[5].appendChild(child);
	}
	// Keep Quick Login in the title bar for 1-click access from any tab.
	const accountsBtn = modal.querySelector("#spkmod-settings-accounts-btn");
	if (accountsBtn) {
		accountsBtn.style.cssText = "flex: 0 0 auto; padding: 3px 9px; font-size: 11px; cursor: pointer; display: inline-flex; align-items: center; gap: 4px; border-radius: 999px;";
	}
	// Remove duplicate header shortcuts already present inside Appearance.
	for (const dupId of ["spkmod-settings-css-btn", "spkmod-settings-respack-btn"]) {
		const dup = modal.querySelector("#" + dupId);
		if (dup) dup.remove();
	}
	// Fix Monatium Cinema button sizing so it never stretches vertically.
	const cinemaBtn = modal.querySelector("#spkmod-settings-cinema-btn");
	if (cinemaBtn) {
		cinemaBtn.style.cssText = "flex: 0 0 auto; width: 100%; padding: 7px 10px; font-size: 11px; font-weight: bold; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; gap: 6px; box-sizing: border-box;";
		panels[4].appendChild(cinemaBtn);
	}
	// Hide redundant legacy single-column headers and add clear grouped section titles.
	if (lunPanelElements.settingsCatGeneral) lunPanelElements.settingsCatGeneral.style.display = "none";
	if (lunPanelElements.settingsCatHUD) lunPanelElements.settingsCatHUD.style.display = "none";
	lunPanelElements.settingsGroupHeaders = [];
	const rowOf = ref => {
		const el = lunPanelElements[ref];
		if (!el) return null;
		let cur = el;
		while (cur && cur.parentElement && !cur.parentElement.classList.contains("spkmod-settings-col")) cur = cur.parentElement;
		return cur;
	};
	const addGroupHeader = (panel, beforeRef, key, fallback) => {
		const h = buildElement("div", { className: "spkmod-settings-group-title", innerText: tCustom(key, fallback) });
		lunPanelElements.settingsGroupHeaders.push({ el: h, key, fallback });
		const target = beforeRef ? rowOf(beforeRef) : null;
		if (target && target.parentElement === panel) panel.insertBefore(h, target);
		else if (beforeRef === null) panel.insertBefore(h, panel.firstChild);
		else panel.appendChild(h);
	};
	addGroupHeader(panels[0], null, "settingsGroupChatMod", "Chat & Moderation");
	addGroupHeader(panels[0], "translateToggleLabel", "settingsGroupTranslation", "Translation");
	// Place Performance (FPS Boost) at the top of Gameplay tab.
	for (const ref of ["fpsDprCapLabel", "fpsSnowmanModeLabel", "fpsPlayerLimitLabel", "fpsPresetLabel"]) {
		const r = rowOf(ref);
		if (r && r.parentElement === panels[1]) panels[1].insertBefore(r, panels[1].firstChild);
	}
	addGroupHeader(panels[1], "fpsPresetLabel", "settingsGroupPerf", "Performance (FPS Boost)");
	addGroupHeader(panels[1], "fpPitchLabel", "settingsGroupCamera", "Camera & Controls");
	addGroupHeader(panels[1], "showCoordsToggleLabel", "settingsGroupWorld", "World & Gameplay");
	if (panels[1] && !document.getElementById("spkmod-auto-afk-sit-row")) {
		const afkRow = document.createElement("div");
		afkRow.id = "spkmod-auto-afk-sit-row";
		afkRow.className = "spkmod-panel-cat";
		const afkLbl = document.createElement("span");
		afkLbl.id = "spkmod-auto-afk-sit-lbl";
		afkLbl.style.cssText = "color:#fff;font-size:11px;font-weight:bold;user-select:none;flex:1;";
		afkLbl.textContent = typeof tCustom === "function" ? tCustom("autoAfkSitLabel", "🪑 Smart AFK Auto-Sit (60s)") : "🪑 Smart AFK Auto-Sit (60s)";
		const afkChk = document.createElement("input");
		afkChk.id = "spkmod-auto-afk-sit-chk";
		afkChk.type = "checkbox";
		afkChk.checked = localStorage.getItem("spkmod-auto-afk-sit") === "true";
		afkChk.onchange = () => window.spkmodSetAutoAfkSit?.(afkChk.checked);
		afkRow.append(afkLbl, afkChk);
		panels[1].appendChild(afkRow);
		if (typeof spkmodI18nRenderers !== "undefined" && Array.isArray(spkmodI18nRenderers)) {
			spkmodI18nRenderers.push(() => {
				afkLbl.textContent = typeof tCustom === "function" ? tCustom("autoAfkSitLabel", "🪑 Smart AFK Auto-Sit (60s)") : "🪑 Smart AFK Auto-Sit (60s)";
			});
		}
	}
	addGroupHeader(panels[2], null, "settingsGroupHudTrackers", "HUD & Trackers");
	if (panels[2] && !document.getElementById("spkmod-mini-stats-row")) {
		const msRow = document.createElement("div");
		msRow.id = "spkmod-mini-stats-row";
		msRow.className = "spkmod-panel-cat";
		const msLbl = document.createElement("span");
		msLbl.id = "spkmod-mini-stats-lbl";
		msLbl.style.cssText = "color:#fff;font-size:11px;font-weight:bold;user-select:none;flex:1;";
		msLbl.textContent = typeof tCustom === "function" ? tCustom("miniStatsStripLabel", "📊 Mini-Stats HUD Strip (FPS · Clock · Coords)") : "📊 Mini-Stats HUD Strip (FPS · Clock · Coords)";
		const msChk = document.createElement("input");
		msChk.id = "spkmod-mini-stats-chk";
		msChk.type = "checkbox";
		msChk.checked = localStorage.getItem("spkmod-mini-stats-enabled") === "true";
		msChk.onchange = () => window.spkmodSetMiniStatsEnabled?.(msChk.checked);
		msRow.append(msLbl, msChk);
		const hudHdr = panels[2].firstElementChild;
		if (hudHdr) panels[2].insertBefore(msRow, hudHdr.nextSibling);
		else panels[2].appendChild(msRow);
		if (typeof spkmodI18nRenderers !== "undefined" && Array.isArray(spkmodI18nRenderers)) {
			spkmodI18nRenderers.push(() => {
				msLbl.textContent = typeof tCustom === "function" ? tCustom("miniStatsStripLabel", "📊 Mini-Stats HUD Strip (FPS · Clock · Coords)") : "📊 Mini-Stats HUD Strip (FPS · Clock · Coords)";
			});
		}
	}
	if (!document.getElementById("spkmod-mini-stats-strip")) {
		const st = document.createElement("style");
		st.id = "spkmod-mini-stats-style";
		st.textContent = "body.sr-hud-hidden #spkmod-mini-stats-strip{display:none!important;}";
		document.head.appendChild(st);
		const strip = document.createElement("div");
		strip.id = "spkmod-mini-stats-strip";
		strip.title = "Drag Mini-Stats Strip (double-click to reset)";
		strip.style.cssText = "position:fixed;top:8px;left:50%;transform:translateX(-50%);z-index:5;display:none;align-items:center;gap:8px;padding:3px 10px;border-radius:999px;background:rgba(15,23,42,0.88);border:1px solid rgba(148,163,184,0.38);color:#e2e8f0;font-family:monospace;font-size:10.5px;font-weight:700;cursor:move;user-select:none;box-shadow:0 4px 12px rgba(0,0,0,0.45);backdrop-filter:blur(4px);";
		const MS_POS_KEY = "spkmod-pos-mini-stats";
		const applyMsPos = () => {
			try {
				const sv = JSON.parse(localStorage.getItem(MS_POS_KEY) || "null");
				if (sv && Number.isFinite(sv.left) && Number.isFinite(sv.top)) {
					strip.style.transform = "none";
					strip.style.left = Math.max(4, Math.min(window.innerWidth - 120, sv.left)) + "px";
					strip.style.top = Math.max(4, Math.min(window.innerHeight - 28, sv.top)) + "px";
					return;
				}
			} catch (_) {}
			strip.style.transform = "translateX(-50%)";
			strip.style.left = "50%";
			strip.style.top = "8px";
		};
		applyMsPos();
		let msDrag = false, msX = 0, msY = 0, msL = 0, msT = 0;
		strip.addEventListener("pointerdown", (e) => {
			if (window.spkmodUiLocked || (e.button !== 0 && e.pointerType === "mouse")) return;
			const r = strip.getBoundingClientRect();
			strip.style.transform = "none";
			strip.style.left = r.left + "px"; strip.style.top = r.top + "px";
			msDrag = true; msX = e.clientX; msY = e.clientY; msL = r.left; msT = r.top;
			try { strip.setPointerCapture(e.pointerId); } catch (_) {}
		});
		strip.addEventListener("pointermove", (e) => {
			if (!msDrag) return;
			const r = strip.getBoundingClientRect();
			strip.style.left = Math.round(Math.max(4, Math.min(window.innerWidth - r.width - 4, msL + (e.clientX - msX)))) + "px";
			strip.style.top = Math.round(Math.max(4, Math.min(window.innerHeight - r.height - 4, msT + (e.clientY - msY)))) + "px";
		});
		const endMsDrag = (e) => {
			if (!msDrag) return;
			msDrag = false;
			try { strip.releasePointerCapture(e.pointerId); } catch (_) {}
			const r = strip.getBoundingClientRect();
			try { localStorage.setItem(MS_POS_KEY, JSON.stringify({ left: Math.round(r.left), top: Math.round(r.top) })); } catch (_) {}
		};
		strip.addEventListener("pointerup", endMsDrag);
		strip.addEventListener("pointercancel", endMsDrag);
		strip.addEventListener("dblclick", () => {
			try { localStorage.removeItem(MS_POS_KEY); } catch (_) {}
			applyMsPos();
		});
		document.body.appendChild(strip);
		const updateMiniStats = () => {
			if (!window.spkmodMiniStatsEnabled || document.hidden) return;
			const gs = typeof gameState !== "undefined" ? gameState : window.gameState;
			const fpsRaw = window.spkmodPerfState?.getFps?.();
			const fps = Number.isFinite(fpsRaw) ? Math.round(fpsRaw) : "—";
			const fpsCol = typeof fps === "number" ? (fps >= 50 ? "#4ade80" : fps >= 30 ? "#fde047" : "#f87171") : "#cbd5e1";
			const sse = window.spkmodMusicJam?.getDebugInfo?.()?.sseState || "—";
			const sseDot = sse === "OPEN" ? "🟢" : (sse === "CONNECTING" ? "🟡" : "🔴");
			const ch = typeof window.spkmodGetCurrentChannel === "function" ? window.spkmodGetCurrentChannel() : "?";
			const z = gs?.zoneId ?? "?";
			const p = gs?.playerContainer?.position;
			const coords = p ? `${Math.round(p.x)},${Math.round(p.z)}` : "—";
			const d = new Date();
			const hh = String(d.getHours()).padStart(2, "0");
			const mm = String(d.getMinutes()).padStart(2, "0");
			strip.innerHTML = `<span style="color:${fpsCol}">${fps} FPS</span><span>${sseDot}</span><span>Ch${ch}:Z${z}</span><span>(${coords})</span><span style="color:#bae6fd">${hh}:${mm}</span>`;
		};
		window.spkmodMiniStatsEnabled = localStorage.getItem("spkmod-mini-stats-enabled") === "true";
		window.spkmodSetMiniStatsEnabled = (on) => {
			window.spkmodMiniStatsEnabled = !!on;
			try { localStorage.setItem("spkmod-mini-stats-enabled", on ? "true" : "false"); } catch (_) {}
			strip.style.display = on ? "inline-flex" : "none";
			const chk = document.getElementById("spkmod-mini-stats-chk");
			if (chk) chk.checked = !!on;
			if (on) updateMiniStats();
		};
		strip.style.display = window.spkmodMiniStatsEnabled ? "inline-flex" : "none";
		if (window.spkmodMiniStatsEnabled) updateMiniStats();
		setInterval(updateMiniStats, 1000);
	}
	addGroupHeader(panels[2], "uiScaleLabel", "settingsGroupTheme", "Theme & Layout");

	modal.insertBefore(tabs, grid); modal.insertBefore(content, grid); grid.remove();
	header.style.flexShrink = "0";
	header.style.cursor = "move";
	modal.classList.add("spkmod-tabbed-settings");
	select(0);
	if (typeof spkmodSyncFpsBoostUI === "function") spkmodSyncFpsBoostUI();
}
spkmodBuildSettingsTabs(lunHudElements.settingsModal);

// Prevent mouse-wheel scrolling inside any mod window from zooming the game camera.
if (lunHudElements.settingsModal && !lunHudElements.settingsModal.__spkmodWheelGuarded) {
	lunHudElements.settingsModal.__spkmodWheelGuarded = true;
	lunHudElements.settingsModal.addEventListener("wheel", e => { e.stopPropagation(); }, { passive: true });
}
if (!window.__spkmodGlobalWheelGuard) {
	window.__spkmodGlobalWheelGuard = true;
	document.addEventListener("wheel", e => {
		const t = e.target;
		if (t && typeof t.closest === "function" && t.closest('#spkmod-settings-modal, #spkmod-hud, .spkmod-settings-content, .spk-snow-gallery, .spkmod-browse-window, .spk-qb-popover, #spk-stats, [id^="spkmod-"]:not(#spkmod-map-modal)')) {
			e.stopPropagation();
		}
	}, false);
}

spkmodI18nRenderers.push(() => {
	setText(lunPanelElements.tutorialPopupsToggleLabel, t("tutorialPopupsToggleLabel"));
	if (lunPanelElements.tutorialPopupsToggleLabel) {
		lunPanelElements.tutorialPopupsToggleLabel.title = t("tutorialPopupsToggleDesc");
	}
	if (lunPanelElements.tutorialPopupsToggleInput) {
		lunPanelElements.tutorialPopupsToggleInput.title = t("tutorialPopupsToggleDesc");
	}
	if (lunPanelElements.socialQuickBarToggleLabel) {
		setText(lunPanelElements.socialQuickBarToggleLabel, "⚡ " + tCustom("socialQuickBarToggleLabel", "Social Quick Bar (Floating)"));
		const qbDesc = tCustom("socialQuickBarToggleDesc", "Show or hide the small draggable floating bar for quick fireworks, emotes, stickers, held toys, and soccer ball");
		lunPanelElements.socialQuickBarToggleLabel.title = qbDesc;
		if (lunPanelElements.socialQuickBarToggleInput) lunPanelElements.socialQuickBarToggleInput.title = qbDesc;
	}
	if (lunPanelElements.crowdFpsBoostLabel) {
		setText(lunPanelElements.crowdFpsBoostLabel, "🚀 " + tCustom("crowdFpsBoostLabel", "Crowd / FPS Boost Mode"));
		const fpsDesc = tCustom("crowdFpsBoostDesc", "Reduces particle/firework caps, pauses distant prop animations, and culls distant remote props during crowded raids or concerts");
		lunPanelElements.crowdFpsBoostLabel.title = fpsDesc;
		if (lunPanelElements.crowdFpsBoostInput) lunPanelElements.crowdFpsBoostInput.title = fpsDesc;
	}
	if (lunPanelElements.uiLockLabel) {
		setText(lunPanelElements.uiLockLabel, "🔒 " + tCustom("uiLockLabel", "Lock Draggable Windows"));
		const lockDesc = tCustom("uiLockDesc", "Prevents accidentally dragging mod panels, Quick Bar, or Raid Meter during gameplay");
		lunPanelElements.uiLockLabel.title = lockDesc;
		if (lunPanelElements.uiLockInput) lunPanelElements.uiLockInput.title = lockDesc;
	}
	if (lunPanelElements.uiResetPosBtn) setText(lunPanelElements.uiResetPosBtn, tCustom("uiResetPosBtn", "🔄 Reset Positions"));
	if (lunPanelElements.settingsExportBtn) setText(lunPanelElements.settingsExportBtn, tCustom("settingsExportBtn", "📤 Export"));
	if (lunPanelElements.settingsImportBtn) setText(lunPanelElements.settingsImportBtn, tCustom("settingsImportBtn", "📥 Import"));
});

(function spkStatsToggleRow() {
	try {
		const page = document.getElementById("spkmod-settings-page-1");  
		if (!page || document.getElementById("spk-stats-toggle-row")) return;
		let on = true; try { on = localStorage.getItem("spkmod-stats-panel") !== "false"; } catch (_) {}
		lunPanelElements.statsToggleLabel = buildElement("span", { style: "color: #fff; font-size: 11px; font-weight: bold; user-select: none; flex: 1;", innerText: tCustom("statsPanelToggleLabel", "Damage Meter (Raid)") });
		lunPanelElements.statsToggleInput = buildElement("input", {
			type: "checkbox", checked: on,
			onchange: () => {
				const v = lunPanelElements.statsToggleInput.checked;
				try { localStorage.setItem("spkmod-stats-panel", v ? "true" : "false"); } catch (_) {}
				if (window.spkStats && window.spkStats.setEnabled) window.spkStats.setEnabled(v);
			}
		});
		const row = buildElement("div", { className: "spkmod-panel-cat" }, [lunPanelElements.statsToggleLabel, lunPanelElements.statsToggleInput]);
		row.id = "spk-stats-toggle-row";
		page.appendChild(row);
		window.addEventListener("spk-stats-enabled", e => { try { lunPanelElements.statsToggleInput.checked = !!e.detail; } catch (_) {} });
		spkmodI18nRenderers.push(() => setText(lunPanelElements.statsToggleLabel, tCustom("statsPanelToggleLabel", "Damage Meter (Raid)")));   // re-translate when the language / translations change
	} catch (e) { console.warn("[stats] toggle row failed", e); }
})();

(function spkEmoteWheelToggleRow() {
	try {
		const page = document.getElementById("spkmod-settings-page-1");
		if (!page || document.getElementById("spk-emote-wheel-row")) return;
		let on = true; try { on = localStorage.getItem("spkmod-emote-wheel") !== "false"; } catch (_) {}
		lunPanelElements.emoteWheelToggleLabel = buildElement("span", {
			style: "color: #fff; font-size: 11px; font-weight: bold; user-select: none; flex: 1;",
			title: tCustom("emoteWheelToggleDesc", "Adds Snow Angel, Hot Cocoa & paginated SpeakiMod+ emotes to the T wheel. Off = the game's wheel stays unmodified (receiving / syncing keeps working)."),
			innerText: tCustom("emoteWheelToggleLabel", "Custom Emotes on T-Wheel (Snow Angel, Hot Cocoa & Mod Emotes)")
		});
		lunPanelElements.emoteWheelToggleInput = buildElement("input", {
			type: "checkbox", checked: on,
			onchange: e => { if (typeof window.spkmodSetEmoteWheel === "function") window.spkmodSetEmoteWheel(e.target.checked); }
		});
		const row = buildElement("div", { className: "spkmod-panel-cat" }, [lunPanelElements.emoteWheelToggleLabel, lunPanelElements.emoteWheelToggleInput]);
		row.id = "spk-emote-wheel-row";
		page.appendChild(row);
		spkmodI18nRenderers.push(() => {
			setText(lunPanelElements.emoteWheelToggleLabel, tCustom("emoteWheelToggleLabel", "Custom Emotes on T-Wheel (Snow Angel, Hot Cocoa & Mod Emotes)"));
			lunPanelElements.emoteWheelToggleLabel.title = tCustom("emoteWheelToggleDesc", "Adds Snow Angel, Hot Cocoa & paginated SpeakiMod+ emotes to the T wheel. Off = the game's wheel stays unmodified (receiving / syncing keeps working).");
		});
	} catch (e) { console.warn("[emote] wheel toggle row failed", e); }
})();

// --- Unified Keybind Conflict Viewer ---
(function spkmodInitKeybindViewer() {
	const KEYBINDS = [
		{ key: "Alt+K", actionKey: "kbActionCmdPalette", action: "Quick Command Palette", mod: "SpeakiMod+" },
		{ key: "Alt+E", actionKey: "kbActionEmoteWheel", action: "Open 4-Page Emote Wheel", mod: "Social Hub" },
		{ key: "Alt+H", actionKey: "kbActionChatHist", action: "Chat History & Search", mod: "Social Hub" },
		{ key: "Alt+M", actionKey: "kbActionJukebox", action: "Monatium Radio Jukebox", mod: "Jukebox" },
		{ key: "F4", actionKey: "kbActionFreecam", action: "Mining Free-Camera Mode", mod: "Mining" },
		{ key: "Z–M / Q–I", actionKey: "kbActionPianoWhite", action: "Piano White Keys (PC Keys ON)", mod: "Music Jam" },
		{ key: "S D G H J", actionKey: "kbActionPianoBlack", action: "Piano Black Keys (PC Keys ON)", mod: "Music Jam" },
		{ key: "D F J K", actionKey: "kbActionRhythm4k", action: "Rhythm Game 4K Lanes", mod: "Rhythm Mode" },
		{ key: "S E J I L", actionKey: "kbActionRhythm5k", action: "Rhythm Game 5K Lanes", mod: "Rhythm Mode" },
		{ key: "G", actionKey: "kbActionVehicle", action: "Vehicle Action / Horn", mod: "Vehicles" },
		{ key: "Alt+Click", actionKey: "kbActionInspectAlt", action: "Inspect Player Profile Card", mod: "Profile Hub" },
		{ key: "Right-Click", actionKey: "kbActionInspectRight", action: "Inspect Player (when no radial)", mod: "Profile Hub" },
		{ key: "F", actionKey: "kbActionPropInteract", action: "Interact with nearby 3D Prop", mod: "3D Props" },
		{ key: "Q / E / Enter / Esc", actionKey: "kbActionPropPreview", action: "Rotate, Place & Cancel Prop Preview", mod: "3D Props" }
	];
	let kbModal = null, kbHdrTitle = null, kbNoteEl = null, kbListEl = null, kbOpenBtn = null;
	function renderKeybindsBody() {
		if (!kbModal || !kbHdrTitle || !kbNoteEl || !kbListEl) return;
		kbHdrTitle.textContent = tCustom("keybindsTitle", "⌨️ Mod Hotkeys & Conflict Check");
		const keyCounts = new Map();
		for (const kb of KEYBINDS) {
			const k = kb.key.toLowerCase();
			keyCounts.set(k, (keyCounts.get(k) || 0) + 1);
		}
		kbListEl.innerHTML = "";
		const conflicts = [];
		for (const kb of KEYBINDS) {
			const dup = (keyCounts.get(kb.key.toLowerCase()) || 0) > 1;
			if (dup) conflicts.push(kb.key);
			const row = document.createElement("div");
			row.style.cssText = `display:flex;align-items:center;justify-content:space-between;gap:8px;padding:5px 8px;border-radius:7px;background:${dup ? "rgba(185,28,28,0.28)" : "rgba(30,41,59,0.75)"};border:1px solid ${dup ? "#f87171" : "#334155"};font-size:11px;`;
			const actTxt = tCustom(kb.actionKey, kb.action);
			row.innerHTML = `<span style="font-weight:800;color:#fde047;white-space:nowrap;">${kb.key}${dup ? " ⚠️" : ""}</span><span style="flex:1;min-width:0;color:#e2e8f0;">${actTxt}</span><span style="font-size:9.5px;color:#94a3b8;white-space:nowrap;">${kb.mod}</span>`;
			kbListEl.appendChild(row);
		}
		kbNoteEl.style.cssText = `font-size:10.5px;padding:5px 8px;border-radius:6px;background:${conflicts.length ? "rgba(127,29,29,0.4)" : "rgba(6,78,59,0.35)"};color:${conflicts.length ? "#fecaca" : "#a7f3d0"};`;
		kbNoteEl.textContent = conflicts.length
			? tCustom("keybindsConflict", "⚠️ Detected duplicate bindings: {0}").replace("{0}", [...new Set(conflicts)].join(", "))
			: tCustom("keybindsNoConflict", "✓ No global hotkey conflicts detected. (Piano/Rhythm keys only capture while active.)");
	}
	function openKeybindsViewer() {
		if (!kbModal) {
			kbModal = document.createElement("div");
			kbModal.id = "spkmod-keybinds-modal";
			kbModal.style.cssText = "display:none;position:fixed;top:16%;left:50%;transform:translateX(-50%);z-index:2147483595;width:400px;max-width:94vw;max-height:74vh;overflow-y:auto;background:rgba(18,22,34,0.97);border:2px solid var(--spkmod-accent,#e8b84b);border-radius:12px;padding:12px;color:#f8fafc;box-shadow:0 14px 36px rgba(0,0,0,0.8);flex-direction:column;gap:8px;";
			const hdr = document.createElement("div");
			hdr.style.cssText = "display:flex;justify-content:space-between;align-items:center;cursor:move;font-weight:800;font-size:13px;color:#fde68a;";
			kbHdrTitle = document.createElement("span");
			const cls = document.createElement("button");
			cls.type = "button"; cls.textContent = "✕";
			cls.style.cssText = "background:#262b3d;border:1px solid #475569;color:#fff;border-radius:6px;padding:1px 7px;cursor:pointer;";
			cls.onclick = () => { kbModal.style.display = "none"; };
			hdr.append(kbHdrTitle, cls);
			kbNoteEl = document.createElement("div");
			kbListEl = document.createElement("div");
			kbListEl.style.cssText = "display:flex;flex-direction:column;gap:4px;overscroll-behavior:contain;";
			kbModal.addEventListener("wheel", e => e.stopPropagation(), { passive: true });
			kbModal.append(hdr, kbNoteEl, kbListEl);
			document.body.appendChild(kbModal);
			if (typeof makeDraggable === "function") makeDraggable(kbModal, [hdr]);
		}
		renderKeybindsBody();
		kbModal.style.display = kbModal.style.display === "none" ? "flex" : "none";
	}
	window.spkmodOpenKeybindsViewer = openKeybindsViewer;
	spkmodI18nRenderers.push(() => {
		if (kbOpenBtn) kbOpenBtn.textContent = tCustom("keybindsBtn", "⌨️ View Mod Hotkeys & Conflicts");
		if (kbModal && kbModal.style.display !== "none") renderKeybindsBody();
	});
	setTimeout(() => {
		const host = document.getElementById("spkmod-settings-page-5");
		if (!host || document.getElementById("spkmod-keybinds-open-btn")) return;
		kbOpenBtn = document.createElement("button");
		kbOpenBtn.id = "spkmod-keybinds-open-btn";
		kbOpenBtn.type = "button";
		kbOpenBtn.className = "spkmod-panel-btn";
		kbOpenBtn.style.cssText = "width:100%;height:auto;min-height:0;flex:0 0 auto;margin-top:6px;padding:6px 10px;font-size:11px;font-weight:700;cursor:pointer;line-height:1.3;";
		kbOpenBtn.textContent = tCustom("keybindsBtn", "⌨️ View Mod Hotkeys & Conflicts");
		kbOpenBtn.onclick = () => openKeybindsViewer();
		host.appendChild(kbOpenBtn);
	}, 700);
})();

if (lunPanelElements.settingsResizeHandle) {
	lunPanelElements.settingsResizeHandle.onmouseenter = () => {
		const p = lunPanelElements.settingsResizeHandle.querySelector("path");
		if (p) p.setAttribute("stroke", "#ffd56b");
	};
	lunPanelElements.settingsResizeHandle.onmouseleave = () => {
		const p = lunPanelElements.settingsResizeHandle.querySelector("path");
		if (p) p.setAttribute("stroke", "#e8b84b");
	};
}
setTimeout(() => {
	if (typeof makeDraggable === 'function' && lunHudElements.settingsModal) {
		makeDraggable(lunHudElements.settingsModal, [lunHudElements.settingsModal.firstElementChild]);
	}
	if (typeof makeResizable === 'function' && lunHudElements.settingsModal && lunPanelElements.settingsResizeHandle) {
		makeResizable(lunHudElements.settingsModal, lunPanelElements.settingsResizeHandle, {
			minWidth: 440,
			minHeight: 280,
			storageKey: "spkmod-size-spkmod-settings-modal",
			restoreSize: true
		});
	}
}, 500);


/* ==========================================================================
   Custom CSS & Themes Module
   ========================================================================== */

const SPKMOD_CSS_STORAGE_PROFILES = "spkmod-custom-css-profiles";
const SPKMOD_CSS_STORAGE_ACTIVE = "spkmod-custom-css-active-profile";
const SPKMOD_CSS_STORAGE_ENABLED = "spkmod-custom-css-enabled";
const SPKMOD_CSS_STORAGE_LIVE_PREVIEW = "spkmod-custom-css-live-preview";

const SPKMOD_DEFAULT_CSS = `/* Custom SpeakiMod CSS & Themes */
/* Tip: Add !important to guarantee overriding client styles */

/* Example: Customize SpeakiMod Modals */
/*
#spkmod-hud, #spkmod-settings-modal {
  border-color: #e8b84b !important;
}
*/
`;
