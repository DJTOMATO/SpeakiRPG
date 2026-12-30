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
const lunJumpAnimMs = 500;

const lunFaintAnimMs = 1200;
function autoFaintLoop() {
	if (typeof isFaintBlockedZone === "function" && isFaintBlockedZone()) {
		if (typeof syncFaintButtonsForZone === "function") {
			syncFaintButtonsForZone();
		} else {
			window.AutoFaintActive = false;
			window.__autoFaintPhase = false;
			clearTimeout(window.__autoFaintTimeoutId);
		}
		return;
	}
	if (!window.AutoFaintActive) {
		window.__autoFaintPhase = false;
		return;
	}
	if (typeof gameState !== "undefined" && gameState && typeof gameState.sendEmoteNow === "function") {
		window.__autoFaintPhase = !window.__autoFaintPhase;
		gameState.sendEmoteNow(window.__autoFaintPhase ? (typeof Emotes !== "undefined" ? Emotes.MinigameJoayo || 3 : 3) : 15);
	}
	window.__autoFaintTimeoutId = setTimeout(autoFaintLoop, lunFaintAnimMs);
}

function spkmodPerformJump() {
	if (typeof gameState !== "undefined" && gameState) {
		if (typeof gameState.tryJump === "function") {
			gameState.tryJump();
		} else if (typeof gameState.sendEmoteNow === "function") {
			gameState.sendEmoteNow(Emotes.Jump);
		}
	}
}

function autoJumpLoop() {
	if (!window.AutoJumpActive) return;
	
	let nextDelay = lunJumpAnimMs;
	
	if (typeof gameState !== "undefined" && gameState?.isLocalOnTrampoline && gameState.isLocalOnTrampoline()) {
		const rhythm = gameState.trampolineRhythm;
		const nowSec = performance.now() / 1000;
		if (rhythm) {
			if (!rhythm.airborne) {
				spkmodPerformJump();
				if (rhythm.airborne && rhythm.landAtSec > nowSec) {
					nextDelay = Math.max(30, Math.floor((rhythm.landAtSec - nowSec) * 1000) - 60);
				} else {
					nextDelay = 100;
				}
			} else {
				const timeToLand = (rhythm.landAtSec - nowSec) * 1000;
				if (timeToLand <= 150) {
					spkmodPerformJump();
					nextDelay = 250;
				} else {
					nextDelay = Math.max(30, Math.floor(timeToLand - 60));
				}
			}
		} else {
			spkmodPerformJump();
		}
	} else {
		if (!(typeof window.spkmodHasActiveLocalVehicle === "function" && window.spkmodHasActiveLocalVehicle())) {
			spkmodPerformJump();
		}
	}
	
	window.__autoJumpTimeoutId = setTimeout(autoJumpLoop, nextDelay);
}

const lunHeartsAnimMs = 1100; // Debounce window is 1100ms; 1100ms pushes the limit of no dropped packets on server/clients

function triggerHearts() {
	if (gameState && gameState.bloomEffects && typeof gameState.bloomEffects.spawnHearts === "function") {
		if (gameState.playerContainer) {
			gameState.bloomEffects.spawnHearts(gameState.playerContainer);
		}
		if (lunFollowTargetName && gameState.remotePlayers && gameState.remotePlayers.remotePlayers) {
			const tp = Array.from(gameState.remotePlayers.remotePlayers.values()).find(t => t.info && (t.info.name === lunFollowTargetName || t.info.__spkmodOrigName === lunFollowTargetName));
			if (tp && tp.container && tp.container !== gameState.playerContainer) {
				gameState.bloomEffects.spawnHearts(tp.container);
			}
		}
	}
	if (gameState && typeof gameState.sendEmoteNow === "function") {
		// If Pet Dance is active, don't interrupt the dance emote with StrokeBloom!
		if (!window.PetDanceActive) {
			gameState.sendEmoteNow(Emotes.StrokeBloom);
		}
	}
}

function autoHeartsLoop() {
	if (!window.AutoHeartsActive) return;
	triggerHearts();
	window.__autoHeartsTimeoutId = setTimeout(autoHeartsLoop, lunHeartsAnimMs);
}

window.AutoChowayoActive = false;
window.__autoChowayoTimeoutId = null;
const lunChowayoAnimMs = 2800; // tuned for sync

function autoChowayoLoop() {
	if (!window.AutoChowayoActive) return;
	if (gameState && typeof gameState.sendEmoteNow === "function") {
		gameState.sendEmoteNow(Emotes.MinigameJoayo);
	}
	window.__autoChowayoTimeoutId = setTimeout(autoChowayoLoop, lunChowayoAnimMs);
}

window.AutoMopActive = false;
const lunMopPatchedControllers = new WeakSet();

function spkmodGetLocalAnimController() {
	if (typeof gameState === "undefined" || !gameState) return null;
	return gameState.localAnimationController || gameState.localAvatar?.animationController || null;
}

function spkmodPatchControllerForMop(controller) {
	if (!controller || typeof controller !== "object" || lunMopPatchedControllers.has(controller)) return;
	lunMopPatchedControllers.add(controller);

	const origSetLocomotion = controller.setLocomotion;
	if (typeof origSetLocomotion === "function") {
		controller.setLocomotion = function (...args) {
			if (window.AutoMopActive && this === spkmodGetLocalAnimController()) {
				return origSetLocomotion.call(this, false);
			}
			return origSetLocomotion.apply(this, args);
		};
	}

	const origExitEmoteIdle = controller.exitEmoteIdle;
	if (typeof origExitEmoteIdle === "function") {
		controller.exitEmoteIdle = function (...args) {
			if (window.AutoMopActive && this === spkmodGetLocalAnimController()) return;
			return origExitEmoteIdle.apply(this, args);
		};
	}
}

function toggleAutoMop(btn) {
	window.AutoMopActive = !window.AutoMopActive;
	const controller = spkmodGetLocalAnimController();
	if (window.AutoMopActive) {
		if (controller) {
			spkmodPatchControllerForMop(controller);
			if (typeof controller.playEmote === "function") {
				controller.playEmote();
			} else if (typeof controller.enterEmoteIdle === "function") {
				controller.enterEmoteIdle();
			}
		}
	} else if (controller) {
		if (typeof controller.exitEmoteIdle === "function") controller.exitEmoteIdle();
		else if (typeof controller.crossFadeToLocomotion === "function") controller.crossFadeToLocomotion();
	}
	const targetBtn = btn || (typeof lunPanelElements !== "undefined" && lunPanelElements.autoMopBtn);
	if (targetBtn) {
		setText(targetBtn, t(window.AutoMopActive ? "autoMopOn" : "autoMopOff") || (window.AutoMopActive ? "Mop: ⏸️" : "Mop: ▶️"));
	}
}

window.LocalBurgerSkinMode = 0; // Legacy compatibility flag mirrored by 22_skins.js

function getBurgerSkinBtnLabel() {
	const idx = window.LocalBurgerSkinMode || 0;
	return t(LUN_BURGER_SKIN_KEYS[idx]) || LUN_BURGER_SKIN_FALLBACKS[idx];
}

function cycleBurgerSkin() {
	const nextMode = ((window.LocalBurgerSkinMode || 0) + 1) % LUN_BURGER_SKIN_CODES.length;
	const targetSkinId = nextMode === 1 ? "costume_burger_staff_a" : (nextMode === 2 ? "costume_burger_staff_b" : null);
	if (window.spkmodSkins && typeof window.spkmodSkins.equip === "function") {
		if (targetSkinId) window.spkmodSkins.equip(targetSkinId);
		else window.spkmodSkins.unequip();
	}
}

window.BurgerCarMode = 0; // Active vehicle code mirrored by 26_vehicles.js (0 = Off, 1 = Sedan, 2 = Van, 3..19 = Vehicles)
window.BurgerCarColorIdx = 0;
const SPKMOD_BURGER_CAR_SCALE = 1.22;
let _lunBurgerCarGltfScene = null;
let _lunBurgerCarLoadingPromise = null;

function spkmodIsCarSystemEnabled() {
	return window.spkmodCarSystemEnabled !== false;
}

function spkmodGetCarEnabledToastText() {
	return (typeof t === "function" && t("carSystemEnabledToast")) || "🚗 Vehicles display & sync enabled.";
}

function spkmodGetCarDisabledToastText() {
	return (typeof t === "function" && t("carSystemDisabledToast")) || "🚗 Vehicles display & sync is disabled. Enable it in Settings (under Pets).";
}

function spkmodPlayBurgerCarAudio(sfxPath, gainMultiplier = 1) {
	try {
		const gainScale = Number.isFinite(gainMultiplier) ? Math.max(0, Math.min(1, gainMultiplier)) : 1;
		if (gainScale <= 0.001) return;
		const sfxVol = typeof window.spkmodGetEffectiveSfxVolume === "function"
			? window.spkmodGetEffectiveSfxVolume()
			: ((typeof isGameMuted === "function" && isGameMuted()) ? 0 : 0.5);
		if (sfxVol <= 0.001) return;
		const audio = new Audio(sfxPath);
		audio.volume = Math.max(0, Math.min(1, sfxVol * 0.65 * gainScale));
		audio.play().catch(() => {});
	} catch (_) {}
}

function spkmodHasActiveNativeMount(container, playerId) {
	try {
		const entries = typeof gameState !== "undefined" ? (gameState?.mountVisuals?.entries || gameState?.parts?.mounts?.mountVisuals?.entries) : null;
		if (!entries) return false;
		if (playerId != null && playerId !== "") {
			if (entries.has(playerId) || entries.has(Number(playerId)) || entries.has(String(playerId))) {
				return true;
			}
		}
		if (container) {
			for (const entry of entries.values()) {
				if (entry && entry.cartGroup && entry.cartGroup.parent === container) {
					return true;
				}
			}
		}
	} catch (_) {}
	return false;
}

function spkmodSetNativeCartVisible(container, playerId, visible) {
	try {
		const entries = typeof gameState !== "undefined" ? (gameState?.mountVisuals?.entries || gameState?.parts?.mounts?.mountVisuals?.entries) : null;
		if (!entries || entries.size === 0) return;
		const vis = !!visible;
		let matched = false;
		if (playerId != null && playerId !== "") {
			let e = entries.get(playerId);
			if (!e) {
				const numId = Number(playerId);
				if (!Number.isNaN(numId)) e = entries.get(numId);
			}
			if (!e) e = entries.get(String(playerId));
			if (e && e.cartGroup) {
				if (e.cartGroup.visible !== vis) e.cartGroup.visible = vis;
				e.cartGroup.__spkmodHiddenByCar = !vis;
				matched = true;
			}
		}
		if (!matched && container) {
			for (const entry of entries.values()) {
				if (entry && entry.cartGroup && entry.cartGroup.parent === container) {
					if (entry.cartGroup.visible !== vis) entry.cartGroup.visible = vis;
					entry.cartGroup.__spkmodHiddenByCar = !vis;
					break;
				}
			}
		}
	} catch (_) {}
}

async function spkmodLoadBurgerVehiclesScene() {
	if (_lunBurgerCarGltfScene) return _lunBurgerCarGltfScene;
	if (_lunBurgerCarLoadingPromise) return _lunBurgerCarLoadingPromise;
	_lunBurgerCarLoadingPromise = (async () => {
		if (typeof spkmodEnsureGLTFLoader !== "function") return null;
		const GLTFLoader = await spkmodEnsureGLTFLoader();
		if (!GLTFLoader) return null;
		const loader = new GLTFLoader();
		const meshopt = (typeof _spkmodMeshoptDecoder !== "undefined" && _spkmodMeshoptDecoder) || window.THREE?.MeshoptDecoder;
		if (meshopt) {
			if (meshopt.ready) await meshopt.ready;
			loader.setMeshoptDecoder(meshopt);
		}
		const gltf = await loader.loadAsync("/models/burger_shop/burger-shop-vehicles.glb");
		_lunBurgerCarGltfScene = gltf?.scene || null;
		return _lunBurgerCarGltfScene;
	})().finally(() => {
		_lunBurgerCarLoadingPromise = null;
	});
	return _lunBurgerCarLoadingPromise;
}

function spkmodCreateBurgerCarInstance(scene, modelName, colorHex) {
	const prefab = scene.getObjectByName(modelName);
	if (!prefab) return null;

	const carObj = prefab.clone(true);
	carObj.scale.multiplyScalar(SPKMOD_BURGER_CAR_SCALE);
	carObj.traverse(node => {
		if (node.isMesh) {
			if (!node.userData) node.userData = {};
			node.userData.spkmodVehSharedGlb = true;
			if (node.material) {
				const mats = Array.isArray(node.material) ? node.material : [node.material];
				const replaced = mats.map(m => {
					if (m && m.name === "car_body") {
						const cloned = m.clone();
						if (cloned.color) cloned.color.setHex(colorHex);
						cloned.userData = Object.assign({}, cloned.userData, { spkmodVehOwnedMat: true });
						return cloned;
					}
					return m;
				});
				node.material = Array.isArray(node.material) ? replaced : replaced[0];
			}
		}
	});

	const isVan = modelName === "Vehicle_Van";
	const wheelRadius = (isVan ? 0.34 : 0.36) * SPKMOD_BURGER_CAR_SCALE;
	const seatOffsetY = isVan ? 1.72 : 1.30;
	const wheels = ["FL", "FR", "RL", "RR"]
		.map(suffix => carObj.getObjectByName(`${modelName}_Wheel_${suffix}`))
		.filter(Boolean);

	return { carObj, wheelRadius, seatOffsetY, wheels };
}

function cycleBurgerCar() {
	if (typeof window.spkmodToggleVehiclesModal === "function") {
		window.spkmodToggleVehiclesModal();
	}
}

let _lunEveryoneCarsState = null;
let _lunEveryoneCarsGen = 0;

window.spkmodResetCarsEveryone = function(silent = false, clearLocalCar = true) {
	_lunEveryoneCarsGen++;
	if (_lunEveryoneCarsState) {
		if (_lunEveryoneCarsState.rafId) cancelAnimationFrame(_lunEveryoneCarsState.rafId);
		for (const entry of _lunEveryoneCarsState.entries) {
			if (entry.root) {
				if (entry.root.parent) entry.root.parent.remove(entry.root);
				if (typeof entry.root.traverse === "function") {
					entry.root.traverse(node => {
						if (!node || !node.isMesh || !node.material) return;
						const mats = Array.isArray(node.material) ? node.material : [node.material];
						for (const m of mats) {
							if (m && m.userData?.spkmodVehOwnedMat && typeof m.dispose === "function") {
								try { m.dispose(); } catch (_) {}
							}
						}
					});
				}
			}
			spkmodSetNativeCartVisible(entry.container, entry.playerId, true);
			if (!spkmodHasActiveNativeMount(entry.container, entry.playerId)) {
				if (entry.posePos) {
					entry.posePos.set(0, entry.origY || 0, 0);
				}
				if (entry.ctrl && typeof entry.ctrl.exitMountPose === "function") {
					try { entry.ctrl.exitMountPose(); } catch (_) {}
				}
			}
		}
		_lunEveryoneCarsState = null;
	}

	const sweepContainer = container => {
		if (!container || typeof container.children === "undefined") return;
		for (let i = container.children.length - 1; i >= 0; i--) {
			const child = container.children[i];
			if (child && child.name === "spkmod_everyone_car") {
				container.remove(child);
			}
		}
	};

	if (typeof gameState !== "undefined" && gameState) {
		sweepContainer(gameState.playerContainer);
		if (gameState.remotePlayers?.remotePlayers) {
			for (const [k, rp] of gameState.remotePlayers.remotePlayers) {
				sweepContainer(rp?.container);
				const hasRemoteVeh = typeof window.spkmodHasRemoteVehicle === "function" && window.spkmodHasRemoteVehicle(String(k));
				if (!hasRemoteVeh) {
					spkmodSetNativeCartVisible(rp?.container, k, true);
					if (!spkmodHasActiveNativeMount(rp?.container, k)) {
						const posePos = rp?.avatarPose?.position || rp?.avatar?.root?.position;
						if (posePos && posePos.y !== 0) posePos.set(0, 0, 0);
						const ctrl = rp?.avatar?.animationController || rp?.container?.controller;
						if (ctrl && typeof ctrl.exitMountPose === "function") {
							try { ctrl.exitMountPose(); } catch (_) {}
						}
					}
				}
			}
		}
	}

	if (clearLocalCar) {
		if (window.spkmodVehicles && typeof window.spkmodVehicles.unequip === "function") {
			window.spkmodVehicles.unequip(true, true);
		} else {
			window.BurgerCarMode = 0;
		}
	}

	if (!silent && typeof chatLog === "function") {
		chatLog("🚗 Reset all cars.");
	}
};

window.spkmodRandomCarsEveryone = async function() {
	if (!spkmodIsCarSystemEnabled()) {
		if (typeof chatLog === "function") {
			chatLog(spkmodGetCarDisabledToastText());
		}
		return;
	}
	window.spkmodResetCarsEveryone(true, true);
	const gen = ++_lunEveryoneCarsGen;
	const scene = await spkmodLoadBurgerVehiclesScene();
	if (!scene || gen !== _lunEveryoneCarsGen) return;
	if (typeof gameState === "undefined" || !gameState) return;

	const modelNames = LUN_BURGER_CAR_MODES.slice(1).filter(Boolean);
	if (!modelNames.length || !LUN_BURGER_CAR_COLORS.length) return;

	const entries = [];
	const attachCar = (container, posePos, ctrl, playerId) => {
		if (!container) return;
		const modelName = modelNames[Math.floor(Math.random() * modelNames.length)];
		const colorHex = LUN_BURGER_CAR_COLORS[Math.floor(Math.random() * LUN_BURGER_CAR_COLORS.length)];
		const inst = spkmodCreateBurgerCarInstance(scene, modelName, colorHex);
		if (!inst) return;

		const { carObj, wheelRadius, seatOffsetY, wheels } = inst;
		carObj.name = "spkmod_everyone_car";
		container.add(carObj);
		spkmodSetNativeCartVisible(container, playerId, false);

		const origY = posePos ? posePos.y : 0;
		if (posePos) posePos.set(0, seatOffsetY, 0);
		if (ctrl && typeof ctrl.enterMountPose === "function") {
			try { ctrl.enterMountPose("sit"); } catch (_) {}
		}

		entries.push({
			container,
			playerId,
			posePos,
			ctrl,
			root: carObj,
			wheels,
			wheelRadius,
			seatOffsetY,
			origY,
			lastX: container.position ? container.position.x : 0,
			lastZ: container.position ? container.position.z : 0
		});
	};

	if (gameState.playerContainer) {
		attachCar(
			gameState.playerContainer,
			gameState.localAvatarPose?.position || null,
			spkmodGetLocalAnimController(),
			gameState.myPlayerId
		);
	}

	if (gameState.remotePlayers?.remotePlayers) {
		for (const [k, rp] of gameState.remotePlayers.remotePlayers) {
			if (!rp || !rp.container) continue;
			if (typeof window.spkmodHasRemoteVehicle === "function" && window.spkmodHasRemoteVehicle(String(k))) continue;
			attachCar(
				rp.container,
				rp.avatarPose?.position || rp.avatar?.root?.position || null,
				rp.avatar?.animationController || rp.container?.controller || null,
				k
			);
		}
	}

	if (!entries.length) return;

	const state = { entries, rafId: 0 };
	_lunEveryoneCarsState = state;

	const tick = () => {
		if (_lunEveryoneCarsState !== state) return;
		for (const entry of state.entries) {
			if (!entry.container) continue;
			if (entry.root.parent !== entry.container) {
				entry.container.add(entry.root);
			}
			spkmodSetNativeCartVisible(entry.container, entry.playerId, false);
			if (entry.posePos) {
				entry.posePos.set(0, entry.seatOffsetY, 0);
			}
			if (entry.ctrl && !entry.ctrl.mountSitPlaying && typeof entry.ctrl.enterMountPose === "function") {
				try { entry.ctrl.enterMountPose("sit"); } catch (_) {}
			}
			if (entry.container.position) {
				const dx = entry.container.position.x - entry.lastX;
				const dz = entry.container.position.z - entry.lastZ;
				const dist = Math.hypot(dx, dz);
				if (dist > 0.0001) {
					const angle = dist / entry.wheelRadius;
					for (const w of entry.wheels) w.rotation.x += angle;
					entry.lastX = entry.container.position.x;
					entry.lastZ = entry.container.position.z;
				}
			}
		}
		state.rafId = requestAnimationFrame(tick);
	};
	state.rafId = requestAnimationFrame(tick);

	if (typeof chatLog === "function") {
		chatLog(`🚗 Gave random cars to ${entries.length} player(s)!`);
	}
};

window.PetDanceActive = false;
let petDanceInterval = null;
let petDanceTick = 0;

function petDanceLoop() {
	if (!window.PetDanceActive) return;
	
	petDanceTick++;
	
	if (petDanceTick % 7 === 0) {
		if (typeof gameState !== "undefined" && gameState?.sendEmoteNow) {
			gameState.sendEmoteNow(Emotes.StrokeBloom);
		}
	}
	
	if (petDanceTick % 90 === 0) {
		if (typeof gameState !== "undefined" && gameState?.sendEmoteNow) {
			gameState.sendEmoteNow(Emotes.Dance);
		}
	}
}

function togglePetDance(btn) {
	window.PetDanceActive = !window.PetDanceActive;
	if (window.PetDanceActive) {
		petDanceTick = 0;
		if (petDanceInterval) clearInterval(petDanceInterval);
		petDanceInterval = setInterval(petDanceLoop, 100);
		
		if (!window.AutoHeartsActive) {
			window.AutoHeartsActive = true;
			chatLog(t("autoHeartsActivatedMsg") || "Auto Hearts activated!");
			if (typeof autoHeartsLoop === "function") autoHeartsLoop();
			const heartsBtn = typeof lunPanelElements !== "undefined" ? lunPanelElements.autoHeartsBtn : null;
			if (heartsBtn) setText(heartsBtn, t("autoHeartsOn") || "Auto Hearts: ON");
		}
		
		if (typeof gameState !== "undefined" && gameState?.sendEmoteNow) {
			gameState.sendEmoteNow(Emotes.Dance);
		}
		
		chatLog(t("petDanceActivatedMsg") || "Pet Dance combo activated!");
		chatLog(t("petDanceReminderMsg") || "Note: The petting combo is only fully visible to other players!");
	} else {
		if (petDanceInterval) {
			clearInterval(petDanceInterval);
			petDanceInterval = null;
		}
		// Disable auto hearts when pet dance is turned off
		if (window.AutoHeartsActive) {
			window.AutoHeartsActive = false;
			clearTimeout(window.__autoHeartsTimeoutId);
			const heartsBtn = typeof lunPanelElements !== "undefined" ? lunPanelElements.autoHeartsBtn : null;
			if (heartsBtn) setText(heartsBtn, t("autoHeartsOff") || "Auto Hearts: OFF");
		}
		
		chatLog(t("petDanceDeactivatedMsg") || "Pet Dance deactivated.");
	}
	
	const targetBtn = btn || (typeof lunPanelElements !== "undefined" && lunPanelElements.petDanceBtn);
	if (targetBtn) {
		setText(targetBtn, t(window.PetDanceActive ? "petDanceOn" : "petDanceOff") || (window.PetDanceActive ? "Pet Dance: ⏸️" : "Pet Dance: ▶️"));
	}
}

window.JustPetActive = false;
let justPetInterval = null;
let justPetTick = 0;

function justPetLoop() {
	if (!window.JustPetActive) return;
	
	justPetTick++;
	
	// Cycle between StrokeStart (4) and StrokeStage2 (5) every 1.5 seconds to keep the petting face active
	if (justPetTick % 30 === 15) {
		if (typeof gameState !== "undefined" && gameState?.sendEmoteNow) {
			gameState.sendEmoteNow(Emotes.StrokeStage2);
		}
	} else if (justPetTick % 30 === 0) {
		if (typeof gameState !== "undefined" && gameState?.sendEmoteNow) {
			gameState.sendEmoteNow(Emotes.StrokeStart);
		}
	}
}

function toggleJustPet(btn) {
	window.JustPetActive = !window.JustPetActive;
	if (window.JustPetActive) {
		justPetTick = 0;
		if (justPetInterval) clearInterval(justPetInterval);
		justPetInterval = setInterval(justPetLoop, 100);
		
		// Immediately trigger the petting facial expression (StrokeStart = 4)
		if (typeof gameState !== "undefined" && gameState?.sendEmoteNow) {
			gameState.sendEmoteNow(Emotes.StrokeStart);
		}
		
		chatLog(t("justPetActivatedMsg") || "Just Pet activated!");
	} else {
		if (justPetInterval) {
			clearInterval(justPetInterval);
			justPetInterval = null;
		}
		
		// Send StrokeCancel (7) to return Speaki's facial expression back to normal
		if (typeof gameState !== "undefined" && gameState?.sendEmoteNow) {
			gameState.sendEmoteNow(Emotes.StrokeCancel);
		}
		
		chatLog(t("justPetDeactivatedMsg") || "Just Pet deactivated.");
	}
	
	const targetBtn = btn || (typeof lunPanelElements !== "undefined" && lunPanelElements.justPetBtn);
	if (targetBtn) {
		setText(targetBtn, t(window.JustPetActive ? "justPetOn" : "justPetOff") || (window.JustPetActive ? "Just Pet: ⏸️" : "Just Pet: ▶️"));
	}
}



window.RitualState = 0;
let ritualCenter = null;
let ritualEmoteTick = 0;
const RITUAL_RADIUS = 1.4;

function toggleRitual(btn) {
	if (typeof isRitualDanceBlockedArea === "function" && isRitualDanceBlockedArea()) {
		window.RitualState = 0;
		ritualCenter = null;
		if (typeof syncRitualDanceButtonsForArea === "function") syncRitualDanceButtonsForArea();
		return;
	}
	window.RitualState = (window.RitualState + 1) % 3;
	if (window.RitualState > 0) {
		if (lunFollowTargetName && typeof gameState !== "undefined" && gameState?.remotePlayers?.remotePlayers) {
			const tp = Array.from(gameState.remotePlayers.remotePlayers.values()).find(t => t.info && t.info.name === lunFollowTargetName);
			if (tp && tp.container) {
				ritualCenter = tp.container.position;
			}
		}
		if (!ritualCenter) {
			ritualCenter = Object.assign({}, getPlayerPos());
		}
		ritualEmoteTick = 0;
		chatLog(t(window.RitualState === 2 ? "ritualInvertedMsg" : "ritualActivatedMsg") || "Dance ritual activated!");
	} else {
		ritualCenter = null;
		chatLog(t("ritualDeactivatedMsg"));
	}
	const targetBtn = btn || (typeof lunPanelElements !== "undefined" && lunPanelElements.ritualBtn);
	if (targetBtn) {
		let textKey = "ritualOff";
		if (window.RitualState === 1) textKey = "ritualOn";
		if (window.RitualState === 2) textKey = "ritualInverted";
		setText(targetBtn, t(textKey));
	}
}

window.PartnerDanceState = 0;
let partnerDanceCenter = null;
let partnerDanceTick = 0;
let partnerDanceIsClockwise = true;
const DANCE_RADIUS = 2.0;

function togglePartnerDance(btn) {
	if (typeof isRitualDanceBlockedArea === "function" && isRitualDanceBlockedArea()) {
		window.PartnerDanceState = 0;
		partnerDanceCenter = null;
		if (typeof syncRitualDanceButtonsForArea === "function") syncRitualDanceButtonsForArea();
		return;
	}
	window.PartnerDanceState = (window.PartnerDanceState + 1) % 3;
	if (window.PartnerDanceState > 0) {
		if (window.PartnerDanceState === 1) {
			if (lunFollowTargetName && typeof gameState !== "undefined" && gameState?.remotePlayers?.remotePlayers) {
				const tp = Array.from(gameState.remotePlayers.remotePlayers.values()).find(t => t.info && (t.info.name === lunFollowTargetName || t.info.__spkmodOrigName === lunFollowTargetName));
				if (tp && tp.container) {
					const myPos = getPlayerPos();
					partnerDanceCenter = {
						x: (myPos.x + tp.container.position.x) / 2,
						y: myPos.y,
						z: (myPos.z + tp.container.position.z) / 2
					};
					
					const myName = String(window._lunActiveCharacter || window.myPlayerName || "").toLowerCase();
					const targetName = String(tp.info.name).toLowerCase();
					partnerDanceIsClockwise = (myName >= targetName);
				}
			}
			if (!partnerDanceCenter) {
				const myPos = getPlayerPos();
				partnerDanceCenter = { x: myPos.x, y: myPos.y, z: myPos.z };
				partnerDanceIsClockwise = true;
			}
			partnerDanceTick = 0;
			window.pd_reset = true;
			chatLog(t("partnerDanceActivatedMsg") || "8 Dance activated!");
		} else {
			window.pd_reset = true;
			chatLog(t("partnerDanceInvertedMsg") || "Reverse 8 Dance activated!");
		}
	} else {
		partnerDanceCenter = null;
		chatLog(t("partnerDanceDeactivatedMsg") || "8 Dance deactivated.");
	}
	const targetBtn = btn || (typeof lunPanelElements !== "undefined" && lunPanelElements.partnerDanceBtn);
	if (targetBtn) {
		let textKey = "partnerDanceOff";
		if (window.PartnerDanceState === 1) textKey = "partnerDanceOn";
		if (window.PartnerDanceState === 2) textKey = "partnerDanceInverted";
		setText(targetBtn, t(textKey) || (window.PartnerDanceState === 0 ? "8 Dance: ▶️" : (window.PartnerDanceState === 1 ? "8 Dance: ⏸️" : "Rev 8: ⏸️")));
	}
}

window.TurntableActive = false;

function toggleTurntable(btn) {
	if (!window.TurntableActive) {
		window.TurntableActive = 1;
		chatLog(t("turntableActivatedMsg") || "Camera rotation activated!");
	} else if (window.TurntableActive === 1) {
		window.TurntableActive = 2;
		window._turntableTraveled = 0;
		window._turntableDir = 1;
		chatLog(t("turntableHalfMsg") || "Camera half-rotation activated!");
	} else {
		window.TurntableActive = false;
		chatLog(t("turntableDeactivatedMsg") || "Camera rotation deactivated.");
	}
	if (btn) setText(btn, t(window.TurntableActive === 1 ? "turntableOn" : (window.TurntableActive === 2 ? "turntableHalf" : "turntableOff")));
}

function followPlayer(name) {
	if (name && name !== lunFollowTargetName) {
		lunFollowTargetName = name;
		chatLog(t("followStartMsg", name));
	} else {
		lunFollowTargetName = null;
		chatLog(t("followStopMsg"));
	}
	if (lunPanelElements.panelFollowBtn) {
		setText(lunPanelElements.panelFollowBtn, lunFollowTargetName ? t("stopFollowing") : t("follow"));
	}
}

function findBestTarget(cycle = false) {
	if (!gameState || !gameState.monsters || !gameState.monsters.monsters) return null;
	const monsters = Array.from(gameState.monsters.monsters.values())
		.filter(m => m && m.info && (m.info.currentHp === undefined || m.info.currentHp > 0) && m.container);
	if (!monsters.length) return null;

	const pp = getPlayerPos();
	const maxMeleeDist = 3.5; // Strictly adjacent melee enemies only

	const nearby = monsters.map(m => {
		const mp = m.container.position;
		const dx = mp.x - pp.x;
		const dz = mp.z - pp.z;
		const dist = Math.hypot(dx, dz);
		return { monster: m, id: m.info.monsterInstanceId, dist };
	}).filter(item => item.dist <= maxMeleeDist).sort((a, b) => a.dist - b.dist);

	if (!nearby.length) return null;

	let targetId = nearby[0].id;
	if (cycle && nearby.length > 1) {
		const currentIdx = nearby.findIndex(s => s.id === gameState.targetMonsterId);
		if (currentIdx !== -1) {
			targetId = nearby[(currentIdx + 1) % nearby.length].id;
		}
	}

	gameState.setTarget(targetId);
	gameState.combatAssist.autoAttackActive = true;
	return targetId;
}

function showPlayersRadar(levelFilter) {
	if (!gameState.remotePlayers || !gameState.remotePlayers.remotePlayers) return;
	let players = Array.from(gameState.remotePlayers.remotePlayers.values());
	
	if (levelFilter && !isNaN(parseInt(levelFilter))) {
		const targetLevel = parseInt(levelFilter);
		players = players.filter(p => p.info?.level === targetLevel);
	}
	
	if (!players.length) {
		chatLog(t("playersRadarNone"));
		return;
	}

	const list = players.map(p => {
		const dist = p.container ? distanceToVector(p.container.position).toFixed(1) : "?";
		return {
			name: p.info?.name || "Unknown",
			level: p.info?.level ?? "?",
			// id: p.info?.playerId ?? "?", // ID removed per request
			dist: dist
		};
	}).sort((a, b) => parseFloat(a.dist) - parseFloat(b.dist));

	chatLog(t("playersRadarHeader", list.length) + "\n" + list.map(p => t("playersRadarRow", p.name, p.level, p.dist)).join("\n"));
}

function findBotsRadar(auto = false) {
	if (!gameState.remotePlayers || !gameState.remotePlayers.remotePlayers) return;
	const players = Array.from(gameState.remotePlayers.remotePlayers.values());

	// Promote any tracked auto-banned bot that reached over level 3 to human
	const humanPromotedNames = [];
	for (const p of players) {
		const rawName = (p.info?.name || "").trim();
		const lowerName = rawName.toLocaleLowerCase();
		const lvl = Number(p.info?.level || 0);
		if (!lowerName || lvl < 2 || lunKnownBotNameSet.has(lowerName)) continue;
		const inBanned = typeof lunAutoBannedLevel1s !== "undefined" && lunAutoBannedLevel1s.has(lowerName);
		const inPending = typeof lunLocalPendingBots !== "undefined" && lunLocalPendingBots.has(lowerName);
		if (inBanned || inPending) {
			if (typeof lunAutoBannedLevel1s !== "undefined") lunAutoBannedLevel1s.delete(lowerName);
			if (typeof lunLocalPendingBots !== "undefined") lunLocalPendingBots.delete(lowerName);
			humanPromotedNames.push(rawName);
		}
	}

	const level1s = players.filter(p => p.info?.level === 1 && p.container?.position && !lunKnownBotNameSet.has((p.info?.name || "").trim().toLocaleLowerCase()));
	
	const nearbyCounts = new Uint32Array(level1s.length);
	
	for (let i = 0; i < level1s.length; i++) {
        const p = level1s[i];
        const px = p.container.position.x;
        const pz = p.container.position.z;

        for (let j = i + 1; j < level1s.length; j++) {
            const other = level1s[j];
            const dx = px - other.container.position.x;
            const dz = pz - other.container.position.z;

            if (dx * dx + dz * dz < 25) {
                nearbyCounts[i]++;
                nearbyCounts[j]++;
            }
        }
    }

    const suspiciousBots = [];

    for (let i = 0; i < level1s.length; i++) {
        if (nearbyCounts[i] >= 4) {
            const p = level1s[i];

            suspiciousBots.push({
                name: p.info?.name,
                id: parseInt(p.info?.playerId) || 0,
                level: Number(p.info?.level) || 1,
                clusterSize: nearbyCounts[i]
            });
        }
    }
	
	let addedCount = 0;
	const newlyAddedEntries = [];
	suspiciousBots.forEach(b => {
		const cleanName = (b.name || "").trim();
		const lowerName = cleanName.toLocaleLowerCase();
		if (lowerName && typeof lunAutoBannedLevel1s !== "undefined" && !lunAutoBannedLevel1s.has(lowerName)) {
			lunAutoBannedLevel1s.add(lowerName);
			if (typeof lunLocalPendingBots !== "undefined") {
				lunLocalPendingBots.add(lowerName);
			}
			if (typeof lunActiveBotWaveMinId !== "undefined" && b.id > 0) {
				lunActiveBotWaveMinId = Math.min(lunActiveBotWaveMinId, b.id);
			}
			newlyAddedEntries.push({ name: cleanName, level: b.level, id: b.id });
			addedCount++;
		}
	});

	if (addedCount > 0 || humanPromotedNames.length > 0) {
		if (typeof saveAutoBannedBotsToStorage === "function") {
			saveAutoBannedBotsToStorage();
		}
		if (typeof updateKnownBotVisibility === "function") {
			updateKnownBotVisibility();
		}
		if (typeof reportBotsToServer === "function") {
			reportBotsToServer(newlyAddedEntries, humanPromotedNames);
		}
	}
	
	const isGlas = typeof gameState !== "undefined" && gameState && (gameState.myPlayerName === "Glas" || gameState.myStat?.name === "Glas");
	
	if (isGlas && addedCount > 0) {
		const botNames = suspiciousBots.map(b => `"${b.name}"`);
		console.log("[SpeakiMod] Auto-banned bots:", botNames);
	} else if (!auto && !suspiciousBots.length && isGlas) {
		chatLog("No clustered Level 1 bots found nearby.");
	}
}

const SPKMOD_GAMEPAD_CONFIG_KEY = "spkmod-gamepad-config";

const SPKMOD_DEFAULT_GAMEPAD_CONFIG = {
	version: 3,
	enabled: false,
	deadzone: 0.15,
	cameraSensitivity: 1.2,
	droneSpeed: 0.35,
	invertCameraX: false,
	invertCameraY: false,
	bindings: {
		0: "potion",            // A / Cross (Heal / Potion)
		1: "interact",          // B / Circle (Interact / Portal - F key)
		2: "jump",              // X / Square (Jump)
		3: "hobagiCar",         // Y / Triangle (Hobagi Car - = key)
		5: "zoomIn",            // RB / R1 (Zoom In)
		7: "zoomOut",           // RT / R2 (Zoom Out)
		8: "town",              // Back / View / Select (Back to Town)
		9: "toggleSettings",    // Start / Menu
		10: "autoJump",         // L3 (Toggle Autojump)
		11: "lockCamera",       // R3 (Lock Camera)
		12: "dance",            // D-Pad Up (Dance Emote)
		13: "chowayo",          // D-Pad Down (Chowayo Emote)
		14: "beyblade",         // D-Pad Left (Left Spin)
		15: "reversebeyblade"   // D-Pad Right (Right Spin)
	}
};

const SPKMOD_GAMEPAD_ACTIONS = [
	"jump", "interact", "hobagiCar", "potion",
	"beyblade", "reversebeyblade", "dance", "chowayo", "hearts", "town",
	"zoomIn", "zoomOut", "lockCamera", "autoJump", "toggleSettings"
];

const SPKMOD_GAMEPAD_BUTTON_NAMES = [
	"A / ✕", "B / ◯", "X / ▢", "Y / △", "LB / L1", "RB / R1", "LT / L2", "RT / R2",
	"Back / View / Select", "Start / Menu", "L3 (Left Stick Click)", "R3 (Right Stick Click)",
	"D-Pad Up", "D-Pad Down", "D-Pad Left", "D-Pad Right"
];

let spkmodGamepadConfig = (() => {
	try {
		const raw = localStorage.getItem(SPKMOD_GAMEPAD_CONFIG_KEY);
		if (raw) {
			const parsed = JSON.parse(raw);
			if (parsed.version === 4) {
				return Object.assign({}, SPKMOD_DEFAULT_GAMEPAD_CONFIG, parsed);
			} else if (parsed.version === 3) {
				parsed.version = 4;
				parsed.bindings = parsed.bindings || {};
				if (!parsed.bindings[1]) parsed.bindings[1] = "interact";
				if (!parsed.bindings[3]) parsed.bindings[3] = "hobagiCar";
				return Object.assign({}, SPKMOD_DEFAULT_GAMEPAD_CONFIG, parsed);
			}
		}
	} catch (e) {}
	return JSON.parse(JSON.stringify(SPKMOD_DEFAULT_GAMEPAD_CONFIG));
})();

function saveGamepadConfig() {
	try {
		localStorage.setItem(SPKMOD_GAMEPAD_CONFIG_KEY, JSON.stringify(spkmodGamepadConfig));
	} catch (e) {}
}

let gamepadMoveVector = null;
let gamepadPrevButtons = new Array(16).fill(false);
let gamepadListeningAction = null;

function executeGamepadAction(actionName) {
	switch (actionName) {
		case "jump":
			spkmodPerformJump();
			break;
		case "interact":
			if (typeof gameState !== "undefined" && gameState && typeof gameState.tryUsePortal === "function") {
				gameState.tryUsePortal();
			}
			window.dispatchEvent(new KeyboardEvent("keydown", { key: "f", code: "KeyF", keyCode: 70, which: 70, bubbles: true }));
			window.dispatchEvent(new KeyboardEvent("keyup", { key: "f", code: "KeyF", keyCode: 70, bubbles: true }));
			break;
		case "hobagiCar":
			window.dispatchEvent(new KeyboardEvent("keydown", { key: "=", code: "Equal", keyCode: 187, which: 187, bubbles: true }));
			window.dispatchEvent(new KeyboardEvent("keyup", { key: "=", code: "Equal", keyCode: 187, bubbles: true }));
			break;


		case "potion":
			if (gameState.tryUsePotion) gameState.tryUsePotion();
			break;
		case "target":

			break;
		case "beyblade":
			window.BeyBladeActive = !window.BeyBladeActive;
			if (window.BeyBladeActive) {
				window.ShakeActive = false;
				window.SuperShakeActive = false;
				window.HyperShakeActive = false;
				if (window.vibrateTimer) { clearInterval(window.vibrateTimer); window.vibrateTimer = null; }
				window.MoonwalkActive = false;
				window.ReverseBeyBladeActive = false;
				chatLog(t("beybladeActivatedMsg", window.BeyBladeSpeed || 1));
			} else {
				chatLog(t("beybladeDeactivatedMsg"));
			}
			updateMovementButtonsUI();
			break;
		case "reversebeyblade":
			window.ReverseBeyBladeActive = !window.ReverseBeyBladeActive;
			if (window.ReverseBeyBladeActive) {
				window.ShakeActive = false;
				window.SuperShakeActive = false;
				window.HyperShakeActive = false;
				if (window.vibrateTimer) { clearInterval(window.vibrateTimer); window.vibrateTimer = null; }
				window.MoonwalkActive = false;
				window.BeyBladeActive = false;
				chatLog(t("reversebeybladeActivatedMsg", window.BeyBladeSpeed || 1));
			} else {
				chatLog(t("reversebeybladeDeactivatedMsg"));
			}
			updateMovementButtonsUI();
			break;
		case "dance":
			gameState.sendEmoteNow(Emotes.Dance);
			break;
		case "chowayo":
			gameState.sendEmoteNow(Emotes.MinigameJoayo);
			break;
		case "hearts":
			triggerHearts();
			break;
		case "moonwalk":
			window.MoonwalkActive = !window.MoonwalkActive;
			if (window.MoonwalkActive) {
				window.BeyBladeActive = false;
				window.ShakeActive = false;
				window.SuperShakeActive = false;
				window.HyperShakeActive = false;
				if (window.vibrateTimer) { clearInterval(window.vibrateTimer); window.vibrateTimer = null; }
				window.ReverseBeyBladeActive = false;
				if (gameState.playerContainer) {
					window.moonwalkLockedYaw = gameState.playerContainer.rotation.y;
				}
				chatLog(t("moonwalkActivatedMsg"));
			} else {
				window.moonwalkLockedYaw = null;
				if (gameState.playerContainer && gameState.cameraController) {
					gameState.playerContainer.rotation.y = gameState.cameraController.cameraYaw;
					gameState.moveSendAccumulator = 1;
				}
				chatLog(t("moonwalkDeactivatedMsg"));
			}
			updateMovementButtonsUI();
			break;
		case "town":
			if (typeof gameState.tryReturnToTown === "function") {
				gameState.tryReturnToTown();
			} else if (typeof gameState.returnToTown === "function") {
				gameState.returnToTown();
			} else {
				if (lunWalkToPortal !== 1) {
					lunWalkToPortal = 1;
					if (lunPanelElements.walkToPortalBtn) setText(lunPanelElements.walkToPortalBtn, t("stopWalking"));
					chatLog(t("walkingToMsg", "Yggdrasil", 1));
				} else {
					resetWalkToPortal();
					chatLog(t("stoppedWalkingMsg"));
				}
			}
			break;
		case "lockCamera":
			lunCameraLocked = !lunCameraLocked;
			if (lunPanelElements.lockCameraBtn) {
				lunPanelElements.lockCameraBtn.innerText = lunCameraLocked ? t("unlockCamera") : t("lockCamera");
			}
			break;
		case "resetCamera":
			watchPlayer();
			stopStare();
			break;
		case "zoomIn":
			if (typeof isPvpSiegeMinigameActive === "function" && isPvpSiegeMinigameActive()) break;
			if (gameState.cameraController) {
				const minZoom = typeof window.LUN_MIN_ZOOM === "number" ? window.LUN_MIN_ZOOM : 3;
				const cur = gameState.cameraController.cameraZoomDistance || 12;
				const step = cur > 12 ? Math.max(1, cur / 12) : 1;
				gameState.cameraController.cameraZoomDistance = Math.max(minZoom, cur - step);
				if (typeof updateZoomButtonText === "function") updateZoomButtonText();
			}
			break;
		case "zoomOut":
			if (typeof isPvpSiegeMinigameActive === "function" && isPvpSiegeMinigameActive()) break;
			if (gameState.cameraController) {
				const maxZoom = (typeof isHideSeekMinigameActive === "function" && isHideSeekMinigameActive()) ? (typeof LUN_VANILLA_MAX_ZOOM === "number" ? LUN_VANILLA_MAX_ZOOM : 12) : (typeof window.LUN_MAX_ZOOM === "number" ? window.LUN_MAX_ZOOM : 90);
				const cur = gameState.cameraController.cameraZoomDistance || 12;
				const step = cur > 12 ? Math.max(1, cur / 12) : 1;
				gameState.cameraController.cameraZoomDistance = Math.min(maxZoom, cur + step);
				if (typeof updateZoomButtonText === "function") updateZoomButtonText();
			}
			break;
		case "autoJump":
			window.AutoJumpActive = !window.AutoJumpActive;
			if (lunPanelElements.autoJumpBtn) setText(lunPanelElements.autoJumpBtn, t(window.AutoJumpActive ? "autoJumpOn" : "autoJumpOff"));
			if (window.AutoJumpActive) { autoJumpLoop(); } else { clearTimeout(window.__autoJumpTimeoutId); }
			break;
		case "toggleSettings":
			toggleSettingsModal();
			break;
	}
}



// --- SpeakiMod+ Local Effects (Code by Chan, adapted) ---
// Shared selectable auras. Unlocks use the player's real level, with no VIP bypass.
const SPKMOD_AURA_TIERS = [
	{ name: "auraTier1", colors: [0x8dff86, 0xfff4a3], motion: "fireflies" },
	{ name: "auraTier2", colors: [0x72eaff, 0xd8ffff], motion: "frost" },
	{ name: "auraTier3", colors: [0xff7936, 0xffdf62], motion: "flame" },
	{ name: "auraTier4", colors: [0x278dff, 0x72ffe4], motion: "tide" },
	{ name: "auraTier5", colors: [0xb28aff, 0xf3edff], motion: "thunder" },
	{ name: "auraTier6", colors: [0xff88c8, 0xffdfed], motion: "blossom" },
	{ name: "auraTier7", colors: [0x794aff, 0xe263ff], motion: "vortex" },
	{ name: "auraTier8", colors: [0xffcc45, 0xfff7bf], motion: "solar" },
	{ name: "auraTier9", colors: [0x80bfff, 0xf2e4ff], motion: "celestial" },
	{ name: "auraTier10", colors: [0xffc35b, 0x9d85ff], motion: "prismatic" }
];
// IDs 1–10 remain the original auras, preserving saved selections and old sync packets.
const SPKMOD_AURA_PALETTES = [
	[0x81f5a1, 0xeaff98], [0x78ddff, 0xe0faff], [0xff9752, 0xffe383],
	[0x539cff, 0x7bffe0], [0xc093ff, 0xf1dcff], [0xff8fc8, 0xffdeee],
	[0x8d79ff, 0xf397ff], [0xffd05c, 0xfff4c4], [0x78b9ff, 0xffe4fa],
	[0xff738b, 0x8df4ff]
];
SPKMOD_AURA_TIERS.forEach((theme, i) => Object.assign(theme, { id: i + 1, level: (i + 1) * 10, family: i, form: 0 }));
for (let level = 1; level <= 100; level++) {
	const family = Math.floor((level - 1) / 10), palette = (level - 1) % 10;
	if (level % 10 === 0) continue;
	SPKMOD_AURA_TIERS.push({ id: SPKMOD_AURA_TIERS.length + 1, level, family, palette, form: Math.floor((level - 1) / 20),
		motion: SPKMOD_AURA_TIERS[family].motion, colors: SPKMOD_AURA_PALETTES[palette] });
}
SPKMOD_AURA_TIERS.push({
	id: 101, level: 30, shape: 101, nameKey: "auraNameDarknet", fallbackName: "DarkNet Glitch",
	family: 6, palette: 5, form: 4, motion: "darknet", colors: [0xf494d4, 0x67e8f9]
});
SPKMOD_AURA_TIERS.push(
	{ id: 102, level: 15, shape: 102, nameKey: "auraNameCyberMatrix", fallbackName: "Cyber Matrix", family: 4, palette: 1, form: 4, motion: "thunder", colors: [0x22d3ee, 0x4ade80] },
	{ id: 103, level: 20, shape: 103, nameKey: "auraNameSakuraStorm", fallbackName: "Sakura Storm", family: 5, palette: 5, form: 4, motion: "blossom", colors: [0xf9a8d4, 0xfff1f2] },
	{ id: 104, level: 35, shape: 104, nameKey: "auraNameDragonFlame", fallbackName: "Dragon Flame", family: 2, palette: 2, form: 4, motion: "flame", colors: [0xef4444, 0xfbbf24] },
	{ id: 105, level: 45, shape: 105, nameKey: "auraNameGalaxySpiral", fallbackName: "Galaxy Spiral", family: 8, palette: 6, form: 4, motion: "celestial", colors: [0x818cf8, 0x38bdf8] },
	{ id: 106, level: 55, shape: 106, nameKey: "auraNameCrystalPrism", fallbackName: "Crystal Prism", family: 1, palette: 3, form: 4, motion: "frost", colors: [0x67e8f9, 0xc084fc] },
	{ id: 107, level: 65, shape: 107, nameKey: "auraNameAbyssalVoid", fallbackName: "Abyssal Void", family: 6, palette: 6, form: 4, motion: "vortex", colors: [0x9333ea, 0xf472b6] },
	{ id: 108, level: 75, shape: 108, nameKey: "auraNameAngelicHalo", fallbackName: "Angelic Halo", family: 7, palette: 7, form: 4, motion: "solar", colors: [0xfde047, 0xffffff] },
	{ id: 109, level: 90, shape: 109, nameKey: "auraNameRainbowNova", fallbackName: "Rainbow Nova", family: 9, palette: 9, form: 4, motion: "prismatic", colors: [0xf472b6, 0x38bdf8] }
);
function spkmodAuraName(theme) {
	return theme.nameKey ? (typeof tCustom === "function" ? tCustom(theme.nameKey, theme.fallbackName || theme.nameKey) : (theme.fallbackName || theme.nameKey)) : t("auraName" + theme.level);
}
// Each level has a separate silhouette and choreography. Coordinates are shared
// by the 3D renderer and browser thumbnails; colors and density do not define identity.
function spkmodAuraParticlePosition(level, u, time, index = 0) {
	const tau = Math.PI * 2, a = u * tau, s = Math.sin, c = Math.cos;
	const v = (u + time * 0.12) % 1, turn = a + time * 0.35;
	const polar = (r, y, angle = turn) => [r * c(angle), y, r * s(angle)];
	const heart = (scale, y, depth = 0) => [scale * s(a) ** 3, y + scale * (13*c(a)-5*c(2*a)-2*c(3*a)-c(4*a))/16, depth];
	const polygon = (sides, radius, y, rotation = 0) => {
		const n = u * sides, k = Math.floor(n), f = n - k;
		const b = k * tau / sides + rotation, d = (k + 1) * tau / sides + rotation;
		return [radius * ((1-f)*c(b)+f*c(d)), y, radius*((1-f)*s(b)+f*s(d))];
	};
	switch (level) {
		case 1: return polar(0.68+0.05*s(a+time),0.65+u*0.5,a*0.3+time*0.6); // Candle mote beside the torso
		case 2: return polar(0.66+u*0.22,0.25+1.4*(1-v),a); // Dewfall outside the body
		case 3: return polar(0.62+v*0.4,0.35+v*0.9,a+time*0.15); // Outward dandelion drift
		case 4: return polar(0.74+0.12*s(2*a),0.7+0.3*s(3*a+time),a-time*0.4); // Leaf waltz
		case 5: return polar(0.74+0.12*s(a*2),1+0.35*c(a),time+a); // Lantern circling the shoulders
		case 6: return polar(0.65, 0.2+0.12*s(a*3+time), a+time); // Pebbles
		case 7: return [0.4*s(a*3+time), v*1.6, 0.4*c(a*2-time)]; // Bubbles
		case 8: return [0.7*s(a)*s(time+u), 0.8+0.4*s(2*a), 0.2*c(a)]; // Butterfly
		case 9: return polar(0.6*Math.abs(c(2*a)), 0.12, a+time*0.15); // Clover
		case 10: return polar(0.55+0.22*s(time+index), 0.15+0.8*(0.5+0.5*s(time*0.8+index*2.39996)), a+time); // Fireflies
		case 11: return [0.75*c(a*0.75+Math.PI/4), 1+0.75*s(a*0.75+Math.PI/4), 0.15*s(time)]; // Crescent
		case 12: return [(u%0.2)*7-0.7, 2*(1-v), 0.35*s(Math.floor(u*5)+time)]; // Rain curtain
		case 13: return polar((u*6)%1, 0.16, Math.floor(u*6)*tau/6+time*0.1); // Snowflake spokes
		case 14: { const p=polygon(4,0.85,0,time*0.2); return [p[0],1+p[2],0.15*s(a*4+time)]; } // Diamond
		case 15: return polar(0.7*Math.abs(s(3*a)), 0.3+0.4*Math.abs(s(3*a)), a-time*0.2); // Ice lotus
		case 16: return polar(0.8*(1-v), v*2, Math.floor(u*5)*tau/5); // Icicle spire
		case 17: return [u*1.8-0.9, 1+0.6*s(a*2+time), 0.4*c(a+time*0.5)]; // Aurora curtain
		case 18: { const r=Math.sqrt(1-(2*u-1)**2); return polar(r,1+2*u-1,index*2.39996+time*0.2); } // Snow globe
		case 19: return [Math.sign(s(a))*0.9*Math.abs(s(a)),1+0.8*Math.abs(s(2*a)),0.3*c(a+time)]; // Frozen wings
		case 20: return polar(0.4+(index%7)*0.1,1.9*(1-((u+time*0.15)%1)),a+time*0.25); // Frost
		case 21: return polar(0.2+v*0.6,0.1+v*1.7,a*3+time); // Ember spiral
		case 22: return [0.95*s((u-0.5)*Math.PI),0.2+1.4*c((u-0.5)*Math.PI),0.2*s(a*3+time)]; // Flame fan
		case 23: return polar(v,0.15+1.5*4*v*(1-v),index*2.39996+time*0.3); // Forge sparks
		case 24: return heart(0.85,1,0.25*s(a+time)); // Molten heart
		case 25: { const q=(u*4)%1, arm=Math.floor(u*4)*Math.PI/2+time*0.25; return [q*c(arm),1+q*s(arm),0.1*s(time*3)]; } // Solar cross
		case 26: return [0.6*s(a),0.2+1.6*u,0.3*s(a*5+time)*(1-u)]; // Feather
		case 27: return polar(index%3===0?v:0.85,0.3,turn*2); // Cinder wheel
		case 28: return polar(v*0.9,0.2+2.2*4*v*(1-v),a+time*0.3); // Volcano
		case 29: return [0.5*s(a*2-time),0.3+u*1.4,0.2+u*1.1+0.2*c(a*3+time)]; // Dragon breath
		case 30: return polar((1-v)*0.8,2*v,a+time*2+0.3*s(time*4+index)); // Flame
		case 31: return polar(0.15+v,0.08+0.06*s(a*4-time),a); // Ripple pool
		case 32: return [0.8*s(a),0.8+0.45*s(2*a+time),0.6*c(a)*s(time*0.4)]; // Twin tides
		case 33: return [0.8*c(a),2*(1-v),0.6*s(a)*0.4]; // Waterfall veil
		case 34: return polar(0.15+u*0.85,0.35+0.5*u,a*2+time*0.2); // Pearl shell
		case 35: return polar(0.8*s(Math.PI*u),1.5-0.7*u+0.2*s(time*2),a*5); // Jellyfish bell
		case 36: return [0.8*s(a*2-time),0.7+0.3*c(a*3),0.9*c(a-time)]; // Sea serpent
		case 37: return polar(0.15+(1-u)*0.9,0.1+0.7*u*u,a*4-time*2); // Maelstrom eye
		case 38: return polar(0.7+0.2*s(7*a),0.2+0.7*Math.abs(s(7*a)),a+time*0.15); // Coral crown
		case 39: { const arm=index%3-1; return [arm*0.4,0.2+v*1.7,0.2*s(a+time)+Math.abs(arm)*0.15]; } // Trident
		case 40: return polar(0.75+0.2*s(a*3-time),0.35+0.24*s(a*2+time),a+time*1.5); // Tide
		case 41: return [0.12*s(Math.floor(u*10)*2+Math.floor(time*8)),u*2,0.1*c(a)]; // Lightning rod
		case 42: return [0.85*c(a),1+0.55*s(a)*s(time),0.7*s(a)*c(time)]; // Tilted electron
		case 43: { const p=polygon(3,0.9,0,time); return [p[0],1+p[2],0.2*s(time+a)]; } // Triangular circuit
		case 44: return [0.85*s(a*3+time),1+0.65*s(a*2),0.4*c(a*5-time)]; // Oscilloscope
		case 45: return polar(0.3+0.6*Math.abs(s(a*2)),u*1.8,a+Math.floor(time*6)*0.15); // Tesla coil
		case 46: return [0.8*s(a),1+0.65*s(a)*c(a),0.25*c(time+a)]; // Infinity current
		case 47: { const p=polygon(4,0.8,0,Math.PI/4); return [p[0],1+(index%2?0.7:-0.7),p[2]+0.1*s(time)]; } // Static cube
		case 48: return polar(0.85,1+0.8*s(a*3+time),a+time*0.3); // Storm cage
		case 49: return [0.75*Math.sign(s(a))*Math.abs(s(a))**0.5,0.4+1.3*Math.abs(c(a)),0.25*s(a*6+time)]; // Thunder wings
		case 50: return polar(0.75+0.16*s(index*13+Math.floor(time*12)),u*2,a*4+time*2); // Thunder
		case 51: return [0.8*s(a)*c(2*a),1+0.7*s(a)*s(2*a),0.25*c(a+time)]; // Petal pinwheel
		case 52: return polar(0.3+0.5*Math.abs(s(a*4)),0.15+0.9*Math.abs(c(a*4)),a-time*0.4); // Briar chalice
		case 53: return [Math.sign(s(a))*0.95*Math.abs(s(a)),1+0.65*s(a*4),0.35*s(time+a*2)]; // Butterfly court
		case 54: return [0.7*s(a*2+time*0.5),u*2,0.7*c(a*2+time*0.5)]; // Wisteria helix
		case 55: return heart(0.9,1,0.45*c(a*2+time)); // Roseheart
		case 56: return polar(0.6+0.3*s(a*6),0.9+0.5*c(a*3+time),a+time*0.25); // Lotus mandala
		case 57: return [0.85*s(a),1+0.8*c(a)*c(time*0.5),0.45*s(a*5+time)]; // Silk harp
		case 58: return polar(0.2+0.75*Math.abs(s(a*5)),0.2+0.5*s(a*5)**2,a+time*0.3); // Golden bloom
		case 59: return [0.8*c(a),1+0.8*s(a),0.4*s(a*8-time)]; // Moonvine arch
		case 60: return polar(0.65+0.3*c(a*5),0.2+1.7*v,a-time*0.5); // Blossom
		case 61: return [0.85*c(a),1+0.85*s(a),0.1*s(a*8+time)]; // Rift gate
		case 62: return polar(0.9-0.7*u,0.1+u*1.8,a*5-time); // Gravity funnel
		case 63: return [(0.6+0.3*c(a*3))*c(a*2+time),1+0.6*s(a*3), (0.6+0.3*c(a*3))*s(a*2+time)]; // Trefoil knot
		case 64: { const r=0.6+0.25*c(a/2); return [r*c(a+time),1+0.5*s(a/2),r*s(a+time)]; } // Mobius veil
		case 65: return [0.85*s(a*2),1+0.7*s(a*3+time),0.65*s(a*5)]; // Dimensional loom
		case 66: return polar(0.2+0.8*Math.abs(2*u-1),u*2,a*3-time); // Hourglass
		case 67: return polar(0.8*Math.abs(c(a*3)),1+0.5*s(a*2+time),a); // Void iris
		case 68: return [0.8*c(a+time),1+0.8*s(a+time),index%2?0.45:-0.45]; // Binary portals
		case 69: return polar(0.95*(1-v),0.3+v*1.4,a*6+time*2); // Singularity spiral
		case 70: return polar(0.25+v*0.9,v*2,a-time*3+v*6); // Vortex
		case 71: return [0.9*c(a),1+0.9*s(a),0.4*s(2*a-time)]; // Solar shield
		case 72: return polar(0.85+0.15*Math.sign(s(a*12)),0.3,a+time*0.6); // Clockwork sun
		case 73: return [0.8*c(a),0.2+1.7*v,0.8*s(a)*(1-v)]; // Dawn pillar
		case 74: return [0.95*s(a),1+0.8*Math.abs(s(a*3)),0.2*c(a+time)]; // Phoenix crest
		case 75: return polar(0.8,0.2+1.6*(index%4)/3,a*(index%2?1:-1)+time); // Celestial stair
		case 76: return [0.9*c(a),1+0.75*s(a),0.45*c(a*3+time)]; // Eclipse wreath
		case 77: return polar(0.5+0.4*c(a*7),1+0.7*s(a*7),a-time*0.2); // Sevenfold halo
		case 78: return [0.9*Math.sign(s(a))*Math.abs(s(a))**0.4,1+0.9*s(a*2)**2,0.4*s(a*3+time)]; // Seraph wings
		case 79: return polar(0.9+0.2*s(time+a*10),0.2+1.8*u,a*2); // Prominence tower
		case 80: return polar(0.9+0.22*s(a*12+time),1.25+0.65*s(a*3),a+time*0.3); // Solar
		case 81: return polar(0.1+v,0.5+0.6*s(a-time),a*4+time); // Comet caravan
		case 82: { const r=Math.sqrt(1-(2*u-1)**2); return polar(r,1+2*u-1,index*2.39996+time*(index%2?0.3:-0.3)); } // Star atlas
		case 83: return [(0.75+0.2*c(a*8))*c(a),1+0.8*s(a),0.25*s(a*8+time)]; // Zodiac wheel
		case 84: return [0.8*s(a*3+time),1+0.8*c(a*2),0.8*c(a*3+time)]; // Orbital cathedral
		case 85: return polar(0.15+0.85*Math.abs(s(a*5)),1+0.85*c(a*5),a+time*0.5); // Supernova star
		case 86: return [0.9*c(a*2),1+0.7*s(a*3),0.7*s(a*4+time)]; // Nebula braid
		case 87: return [0.9*s(a),0.1+2*v,0.8*c(a)*s(time*0.4+u)]; // Meteor curtain
		case 88: return polar(0.8+0.2*s(a*9),1+0.75*c(a*4+time),a-time); // Astral compass
		case 89: return [0.95*s(a*2),1+0.85*s(a*3+time*0.2),0.85*s(a*7)]; // Constellation dragon
		case 90: return polar(0.9,1.1+0.8*s(a*2+(index%2)*Math.PI),a*2+time*1.5); // Celestial
		case 91: return [0.95*c(a),1+0.9*s(a),0.5*s(a*11+time)]; // Reality fracture
		case 92: return polar(0.9,1+0.8*s(a*5+time),a*3-time); // Infinity gyroscope
		case 93: return [0.95*s(a)*c(a*3),1+0.9*s(a)*s(a*3),0.75*c(a+time)]; // Celestial lotus
		case 94: return polar(0.75+0.25*s(a*8),1.8+0.45*Math.abs(c(a*8+time)),a+time*0.3); // Sovereign diadem
		case 95: return [(0.65+0.3*c(a*5))*c(a*3),1+0.8*s(a*5+time), (0.65+0.3*c(a*5))*s(a*3)]; // World serpent
		case 96: return [0.95*Math.sign(s(a))*Math.abs(s(a))**0.3,1+0.85*s(a*4),0.65*c(a*3+time)]; // Sixwing ascension
		case 97: return polar(0.2+0.8*Math.abs(s(a*7)),0.1+1.9*u,a*5-time*0.5); // Creation lattice
		case 98: return [0.95*s(a*3+time),1+0.9*s(a*4),0.9*s(a*5-time)]; // Cosmic symphony
		case 99: return polar(0.8+0.25*c(a*10),1+0.9*s(a*6+time),a*4-time); // Infinite dominion
		case 100: return [(0.65+0.35*c(a*7+time))*c(a*3),1.1+0.95*s(a*7), (0.65+0.35*c(a*7+time))*s(a*3)]; // Prismatic apotheosis
		case 101: return polar(0.76+0.14*s(a*4+time*2),0.25+1.35*((u+time*0.25)%1),a*2+(index%2)*Math.PI+time*0.8); // DarkNet Glitch helix
		case 102: return [0.72*c(a*2), 0.1+1.95*((u+time*0.55+(index%5)*0.2)%1), 0.72*s(a*2)]; // Cyber Matrix rain
		case 103: return polar(0.55+0.42*s(a*3+time*0.8), 0.25+1.7*((u+time*0.22)%1), a+time*1.3+s(u*6)*0.5); // Sakura Storm
		case 104: return polar(0.45+0.45*(1-v)+0.16*s(a*5+time*4), 0.15+1.9*v, a*3-time*2.6); // Dragon Flame tornado
		case 105: return polar(0.22+0.88*u, 1.0+0.45*s(a*2+time)+(index%2?0.2:-0.2), a*4+u*6+time*1.4); // Galaxy Spiral
		case 106: { const p=polygon(6,0.88,0,time*0.4); return [p[0], 0.35+1.35*(index%2?u:1-u), p[2]]; } // Crystal Prism hex
		case 107: return polar(0.92*(1-0.65*v), 0.9+0.68*s(a*3-time*1.8), a*3-time*2.2); // Abyssal Void collapse
		case 108: return index%3===0 ? polar(0.48, 1.98+0.06*s(time*2), a+time*1.2) : [0.85*s(a), 0.55+1.1*Math.abs(c(a)), 0.35*c(a*2+time)]; // Angelic Halo + wings
		case 109: return polar(0.55+0.45*Math.abs(s(a*5+time*2)), 1.05+0.78*c(a*3+time), a*2+time*1.8); // Rainbow Nova
		default: return [0,0,0];
	}
}
function spkmodAuraUnlocked(id, level = gameState?.myStat?.level) {
	const theme = SPKMOD_AURA_TIERS[id - 1];
	return !!theme && Number(level) >= theme.level;
}
let spkmodAuraState = null;
let spkmodAuraHadBroadcast = false;
const spkmodRemoteAuras = new Map();
const spkmodAuraInstances = new Map();
let spkmodAuraFrame = null, spkmodAuraLoading = false, spkmodAuraThree = null;
let spkmodAuraWorld = null, spkmodAuraZone = null, spkmodAuraLastCheck = -Infinity;
let spkmodAuraWorldIdentity = "";
let spkmodAuraRemoteIds = new Set();

function spkmodAuraTierForLevel(level) {
	const n = Number(level);
	return Number.isFinite(n) ? Math.max(0, Math.min(100, Math.floor(n))) : 0;
}
function spkmodLocalAuraTier() {
	return spkmodAuraTierForLevel(typeof gameState !== "undefined" ? gameState?.myStat?.level : 0);
}
function spkmodAuraButtonText() { return t("auraBrowserTitle"); }
function spkmodUpdateAuraButton() {
	const button = lunPanelElements.aurasBtn;
	if (button) {
		const auraTip = t("auraBrowserTitle");
		if (typeof setSpkmodRichTooltip === "function") {
			setSpkmodRichTooltip(button, "🔮 " + String(auraTip || "Aura Browser").replace(/^🔮\s*/, ""));
		} else {
			button.title = auraTip;
		}
		button.setAttribute("aria-label", auraTip);
		button.classList?.toggle("hidden", !spkmodAuraSettings.enabled);
	}
}
function spkmodReadAuraSetting(key, fallback) {
	try { const value = localStorage.getItem(key); return value === null ? fallback : JSON.parse(value); }
	catch (_) { return fallback; }
}
function spkmodSaveAuraSetting(key, value) {
	try { localStorage.setItem(key, JSON.stringify(value)); } catch (_) {}
}
const spkmodAuraSettings = {
	enabled: spkmodReadAuraSetting("spkmod-aura-enabled", true) !== false,
	equipped: spkmodReadAuraSetting("spkmod-aura-equipped", 0),
	favorites: spkmodReadAuraSetting("spkmod-aura-favorites", []),
	share: spkmodReadAuraSetting("spkmod-aura-share", true) !== false,
	showRemote: spkmodReadAuraSetting("spkmod-aura-show-remote", true) !== false
};
// Collapse the short-lived five-per-level catalog to its corresponding level.
if (spkmodReadAuraSetting("spkmod-aura-catalog", 0) !== 2) {
	const oldLevels = Array.from({ length: 10 }, (_, i) => (i + 1) * 10);
	for (let level = 1; level <= 100; level++) {
		for (let form = 0; form < 5; form++) if (level % 10 !== 0 || form !== 0) oldLevels.push(level);
	}
	const migrate = id => Number.isInteger(id) && id > 0
		? SPKMOD_AURA_TIERS.find(theme => theme.level === oldLevels[id - 1])?.id || 0 : 0;
	spkmodAuraSettings.equipped = migrate(spkmodAuraSettings.equipped);
	spkmodAuraSettings.favorites = Array.isArray(spkmodAuraSettings.favorites) ? spkmodAuraSettings.favorites.map(migrate).filter(Boolean) : [];
	spkmodSaveAuraSetting("spkmod-aura-equipped", spkmodAuraSettings.equipped);
	spkmodSaveAuraSetting("spkmod-aura-favorites", spkmodAuraSettings.favorites);
	spkmodSaveAuraSetting("spkmod-aura-catalog", 2);
}
if (!Number.isInteger(spkmodAuraSettings.equipped) || spkmodAuraSettings.equipped < 0 || spkmodAuraSettings.equipped > SPKMOD_AURA_TIERS.length) spkmodAuraSettings.equipped = 0;
spkmodAuraSettings.favorites = Array.isArray(spkmodAuraSettings.favorites)
	? [...new Set(spkmodAuraSettings.favorites.filter(n => Number.isInteger(n) && n >= 1 && n <= SPKMOD_AURA_TIERS.length))] : [];
let spkmodAuraPreview = null;
let spkmodAuraRestoreGame = null, spkmodAuraRestoreKey = "";
window.spkmodSetAurasSystemEnabled = function (enabled) {
	spkmodAuraSettings.enabled = !!enabled;
	spkmodSaveAuraSetting("spkmod-aura-enabled", !!enabled);
	if (lunPanelElements.aurasSystemToggleInput) lunPanelElements.aurasSystemToggleInput.checked = !!enabled;
	if (!enabled) {
		spkmodStopAuraPreview();
		spkmodCancelCosmeticBuildTurns("auras");
		spkmodStopLocalAura();
		if (spkmodAuraFrame !== null) cancelAnimationFrame(spkmodAuraFrame);
		spkmodAuraFrame = null;
		for (const key of spkmodAuraInstances.keys()) spkmodRemoveAuraInstance(key);
		document.getElementById("spkmod-auras-modal")?.classList.add("hidden");
	} else {
		spkmodAuraRestoreKey = "";
		spkmodAuraTick();
		void spkmodStartAuraLoop();
	}
	spkmodUpdateAuraButton();
};
function spkmodStopAuraPreview() {
	spkmodAuraPreview = null;
	spkmodRemoveAuraInstance("preview");
	const self = spkmodAuraInstances.get("self");
	if (self) self.root.visible = true;
}
async function spkmodPreviewAura(tier) {
	if (!spkmodAuraSettings.enabled) return;
	const game = typeof gameState !== "undefined" ? gameState : null;
	if (!game?.playerContainer?.parent) { chatLog(t("auraEnterGame")); return; }
	if (!Number.isInteger(tier) || tier < 1 || tier > SPKMOD_AURA_TIERS.length) return;
	spkmodCheckAuraWorld(game);
	spkmodStopAuraPreview();
	spkmodAuraPreview = { tier, expires: performance.now() + 5000 };
	await spkmodStartAuraLoop();
}
function spkmodAuraTick() {
	spkmodUpdateAuraButton();
	if (!spkmodAuraSettings.enabled) return;
	const game = typeof gameState !== "undefined" ? gameState : null;
	spkmodCheckAuraWorld(game);
	if (game?.playerContainer?.parent && game.myStat?.level != null) {
		const key = spkmodAuraIdentity(game) + ":" + game.myStat.level;
		if (spkmodAuraRestoreGame !== game || spkmodAuraRestoreKey !== key) {
			spkmodAuraRestoreGame = game; spkmodAuraRestoreKey = key;
			if (!spkmodAuraState && spkmodAuraUnlocked(spkmodAuraSettings.equipped)) {
				void spkmodEquipAura(spkmodAuraSettings.equipped);
			}
		}
	}
	if (typeof spkmodRefreshAurasIfChanged === "function") spkmodRefreshAurasIfChanged();
}
function spkmodQueueAuraSync(reason = "aura", passive = false) {
	window.spkmodQueueUnifiedModSyncBroadcast?.({
		includeAuraState: true, reason, priority: passive ? "passive" : "explicit",
		delayMs: passive ? 2000 : 1100, forceResend: true
	});
}
window.spkmodGetActiveAuraBroadcastState = function () {
	const game = typeof gameState !== "undefined" ? gameState : null;
	const tier = spkmodAuraState?.game === game && spkmodAuraState?.identity === spkmodAuraIdentity(game) ? (spkmodAuraSettings.share && spkmodAuraUnlocked(spkmodAuraState.tier) ? spkmodAuraState.tier : 0) : 0;
	return { enabled: true, shareInChat: true, tier, hadBroadcastAura: spkmodAuraHadBroadcast };
};
window.spkmodMarkAuraBroadcastSent = function (active) { spkmodAuraHadBroadcast = !!active; };
function spkmodAuraIdentity(game) {
	return String(game?.myPlayerId ?? game?.myPlayerName ?? game?.myStat?.name ?? "");
}
function spkmodRemoveAuraInstance(key) {
	spkmodAuraInstances.get(key)?.dispose();
	spkmodAuraInstances.delete(key);
}
function spkmodStopLocalAura(broadcast = true) {
	spkmodAuraState = null;
	spkmodRemoveAuraInstance("self");
	spkmodUpdateAuraButton();
	if (broadcast) spkmodQueueAuraSync();
}
function spkmodCheckAuraWorld(game) {
	const identity = spkmodAuraIdentity(game);
	if (spkmodAuraWorld === game && spkmodAuraZone === game?.zoneId && spkmodAuraWorldIdentity === identity) return;
	for (const key of spkmodAuraInstances.keys()) spkmodRemoveAuraInstance(key);
	spkmodRemoteAuras.clear();
	spkmodStopAuraPreview();
	spkmodAuraRemoteIds.clear();
	if (spkmodAuraState && (spkmodAuraState.game !== game || spkmodAuraState.identity !== spkmodAuraIdentity(game))) {
		spkmodStopLocalAura(false);
		spkmodAuraHadBroadcast = false;
	}
	spkmodAuraWorld = game;
	spkmodAuraZone = game?.zoneId;
	spkmodAuraWorldIdentity = identity;
	if (spkmodAuraState) spkmodQueueAuraSync("aura_zone", true);
}
async function spkmodEquipAura(tier) {
	if (!spkmodAuraSettings.enabled) return false;
	if (!Number.isInteger(tier) || tier < 0 || tier > SPKMOD_AURA_TIERS.length) return false;
	if (tier === 0) {
		spkmodAuraSettings.equipped = 0;
		spkmodSaveAuraSetting("spkmod-aura-equipped", 0);
		spkmodStopAuraPreview(); spkmodStopLocalAura();
		window.spkmodRefreshAurasModalUI?.();
		return true;
	}
	const game = typeof gameState !== "undefined" ? gameState : null;
	if (!game?.playerContainer?.parent) { chatLog(t("auraEnterGame")); return false; }
	if (!spkmodAuraUnlocked(tier)) { chatLog(t("auraRequiresLevel", SPKMOD_AURA_TIERS[tier - 1].level)); return false; }
	spkmodCheckAuraWorld(game);
	spkmodStopAuraPreview();
	spkmodAuraSettings.equipped = tier;
	spkmodSaveAuraSetting("spkmod-aura-equipped", tier);
	spkmodAuraState = { game, identity: spkmodAuraIdentity(game), tier };
	spkmodQueueAuraSync();
	await spkmodStartAuraLoop();
	window.spkmodRefreshAurasModalUI?.();
	return !!spkmodAuraState;
}
window.spkmodEquipAura = spkmodEquipAura;
window.spkmodToggleAura = () => {
	if (!spkmodAuraState && !spkmodLocalAuraTier()) { chatLog(t("auraLocked")); return; }
	const best = SPKMOD_AURA_TIERS.filter(theme => spkmodAuraUnlocked(theme.id)).sort((a, b) => b.level - a.level || a.id - b.id)[0];
	return spkmodEquipAura(spkmodAuraState ? 0 : best.id);
};

function spkmodResolveAuraPlayer(id, name) {
	const players = typeof gameState !== "undefined" ? gameState?.remotePlayers?.remotePlayers : null;
	if (!players) return null;
	const raw = id == null ? "" : String(id).replace(/^(?:remote|player|user|bubble)[_:-]+/i, "");
	for (const key of [id, raw, raw ? Number(raw) : null]) {
		if (key != null && key !== "" && players.has(key)) return { key: String(key), player: players.get(key) };
	}
	const normalized = String(name || "").trim().toLowerCase();
	if (normalized) for (const [key, player] of players) {
		if (String(player?.info?.__spkmodOrigName || player?.info?.name || "").trim().toLowerCase() === normalized) return { key: String(key), player };
	}
	return null;
}
window.spkmodHandleIncomingAuraState = function (id, name, tier) {
	if (!Number.isInteger(tier) || tier < 0 || tier > SPKMOD_AURA_TIERS.length) return;
	const game = typeof gameState !== "undefined" ? gameState : null;
	if (!game) return;
	spkmodCheckAuraWorld(game);
	const resolved = spkmodResolveAuraPlayer(id, name);
	const key = resolved?.key ?? (id != null ? String(id) : (name ? "name:" + String(name).trim().toLowerCase() : ""));
	if (!key) return;
	// Collapse name-based packets and id-based packets for the same player.
	for (const [oldKey, old] of spkmodRemoteAuras) {
		if (oldKey === key || (name && String(old.name).trim().toLowerCase() === String(name).trim().toLowerCase()) ||
			(resolved && spkmodResolveAuraPlayer(old.id, old.name)?.player === resolved.player)) {
			spkmodRemoteAuras.delete(oldKey);
			if (!tier || oldKey !== key) spkmodRemoveAuraInstance("remote:" + oldKey);
		}
	}
	if (tier) spkmodRemoteAuras.set(key, { id, name, tier, receivedAt: performance.now() });
	else spkmodRemoveAuraInstance("remote:" + key);
	void spkmodStartAuraLoop();
};

let spkmodSharedAuraGlowTex = null;
function spkmodGetAuraGlowTex(T) {
	if (spkmodSharedAuraGlowTex) return spkmodSharedAuraGlowTex;
	const canvas = document.createElement("canvas");
	canvas.width = canvas.height = 32;
	const ctx = canvas.getContext("2d");
	const gradient = ctx.createRadialGradient(16, 16, 0, 16, 16, 16);
	gradient.addColorStop(0, "rgba(255,255,255,1)");
	gradient.addColorStop(0.3, "rgba(255,255,255,.6)");
	gradient.addColorStop(1, "rgba(255,255,255,0)");
	ctx.fillStyle = gradient; ctx.fillRect(0, 0, 32, 32);
	spkmodSharedAuraGlowTex = new T.CanvasTexture(canvas);
	spkmodSharedAuraGlowTex.userData = { spkmodSharedTex: true };
	return spkmodSharedAuraGlowTex;
}
function spkmodCreateAuraInstance(T, container, tier) {
	const theme = SPKMOD_AURA_TIERS[tier - 1];
	const level = theme.level, power = level / 100;
	const root = new T.Group();
	root.name = "SpeakiMod aura tier " + tier;
	let stopped = false, controllers = [], attackAt = -Infinity;
	const patches = [];
	const glow = spkmodGetAuraGlowTex(T);
	const blend = { transparent: true, blending: T.AdditiveBlending, depthWrite: false };
	const count = 12 + level * 2;
	const points = new Float32Array(count * 3), colors = new Float32Array(count * 3);
	const positions = new T.BufferAttribute(points, 3).setUsage(T.DynamicDrawUsage);
	const shades = new T.BufferAttribute(colors, 3).setUsage(T.DynamicDrawUsage);
	const geometry = new T.BufferGeometry();
	geometry.setAttribute("position", positions); geometry.setAttribute("color", shades);
	const sparks = new T.Points(geometry, new T.PointsMaterial({ ...blend, map: glow, size: Math.max(0.075, 0.045 + power * 0.09), opacity: Math.max(0.6, 0.35 + power * 0.65), vertexColors: true }));
	sparks.frustumCulled = false;
	root.add(sparks);
	function ring(radius, color) {
		const mat = new T.MeshBasicMaterial({ ...blend, color, side: T.DoubleSide });
		mat.userData = Object.assign(mat.userData || {}, { outlineParameters: { visible: false } });
		const mesh = new T.Mesh(new T.RingGeometry(radius, radius + 0.01 + power * 0.025, 48), mat);
		mesh.rotation.x = -Math.PI / 2; mesh.position.y = 0.04;
		root.add(mesh); return mesh;
	}
	const rings = Array.from({ length: Math.floor(level / 20) }, (_, i) => ring(0.5 + power * 0.25 + i * 0.16, theme.colors[i % 2]));
	const wave = ring(0.65, theme.colors[0]);
	// Higher levels add animated electric rays around the layered circles.
	const rayCount = level >= 50 ? Math.floor((level - 40) / 10) : 0;
	const rayPositions = new Float32Array(rayCount * 8 * 2 * 3);
	const rayAttribute = new T.BufferAttribute(rayPositions, 3).setUsage(T.DynamicDrawUsage);
	let rays = null;
	if (rayCount) {
		const rayGeometry = new T.BufferGeometry(); rayGeometry.setAttribute("position", rayAttribute);
		rays = new T.LineSegments(rayGeometry, new T.LineBasicMaterial({ ...blend, color: theme.colors[1], opacity: 0.3 + power * 0.4 }));
		rays.frustumCulled = false; root.add(rays);
	}
	const halo = new T.Sprite(new T.SpriteMaterial({ ...blend, map: glow, color: theme.colors[1] }));
	halo.userData = Object.assign(halo.userData || {}, { spkmodSkipNametagClear: true });
	halo.position.y = 0.9; root.add(halo);
	// Orbiting wisp orbs for extra visual polish on Lv 10+ auras (auto-hidden in Crowd FPS Boost)
	const orbitOrbs = level >= 10 ? [0, 1].map(oi => {
		const orb = new T.Sprite(new T.SpriteMaterial({ ...blend, map: glow, color: theme.colors[oi % 2], opacity: 0.72 }));
		orb.userData = Object.assign(orb.userData || {}, { spkmodSkipNametagClear: true });
		orb.scale.setScalar(0.26 + power * 0.2);
		root.add(orb);
		return orb;
	}) : [];
	container.add(root);
	function restore() { patches.splice(0).reverse().forEach(fn => fn()); }
	function bind(next) {
		next = [...new Set(next.filter(Boolean))];
		if (next.length === controllers.length && next.every((c, i) => c === controllers[i])) return;
		restore(); controllers = next;
		for (const controller of controllers) for (const method of ["playBasicAttack", "playCastClip"]) {
			const original = controller[method];
			if (typeof original !== "function") continue;
			const owned = Object.prototype.hasOwnProperty.call(controller, method);
			const wrapper = function (...args) {
				const result = original.apply(this, args);
				if (!stopped && (method !== "playCastClip" || result)) attackAt = performance.now() / 1000;
				return result;
			};
			controller[method] = wrapper;
			patches.push(() => { if (controller[method] === wrapper) { if (owned) controller[method] = original; else delete controller[method]; } });
		}
	}
	return {
		root, tier, container, bind,
		complexity: { particles: count, circles: rings.length, rays: rayCount, power },
		dispose() {
			if (stopped) return;
			stopped = true; restore(); root.removeFromParent();
			root.traverse(node => {
				if (node.geometry && !node.geometry.userData?.__spkmodPooled) node.geometry.dispose();
				if (node.material && !node.material.userData?.__spkmodPooled) node.material.dispose();
			});
		},
		draw(ms) {
			if (stopped) return;
			const time = ms / 1000, age = time - attackAt, flash = Math.exp(-Math.max(0, age) * 5);
			rings.forEach((mesh, i) => {
				mesh.material.opacity = 0.15 + power * 0.35 + 0.1 * Math.sin(time * 2 + i);
				mesh.scale.setScalar(1 + 0.04 * Math.sin(time * (i + 1)));
				if (level >= 60 && i >= 2) { mesh.rotation.x = time * (0.2 + power * 0.3) + i; mesh.rotation.y = time * 0.3; mesh.position.y = 0.9; }
				if (level >= 80 && i === rings.length - 1) { mesh.rotation.x = -Math.PI / 2; mesh.position.y = 1.9 + 0.12 * Math.sin(time); }
			});
			wave.visible = level >= 20 && age >= 0 && age < 0.65;
			if (wave.visible) { wave.scale.setScalar(1 + age * 3.8); wave.material.opacity = 0.7 * (1 - age / 0.65); }
			halo.scale.setScalar(0.8 + power * 2 + flash * power * 0.5);
			halo.material.opacity = 0.015 + power * 0.11 + flash * power * 0.12;
			if (orbitOrbs.length) {
				const showOrbs = !window.spkmodCrowdFpsBoost;
				for (let oi = 0; oi < orbitOrbs.length; oi++) {
					const orb = orbitOrbs[oi];
					orb.visible = showOrbs;
					if (!showOrbs) continue;
					const oa = time * 1.9 + oi * Math.PI;
					const or = 0.72 + power * 0.24 + Math.sin(time * 2.5 + oi) * 0.08;
					orb.position.set(Math.cos(oa) * or, 0.95 + Math.sin(time * 2.8 + oi * Math.PI) * 0.35, Math.sin(oa) * or);
					const os = 0.24 + power * 0.18 + flash * 0.24 + Math.sin(time * 4 + oi) * 0.04;
					orb.scale.setScalar(os);
					orb.material.opacity = 0.62 + flash * 0.35;
				}
			}
			if (rays) {
				for (let ray = 0; ray < rayCount; ray++) for (let segment = 0; segment < 8; segment++) for (let end = 0; end < 2; end++) {
					const step = segment + end, u = step / 8;
					const angle = ray * Math.PI * 2 / rayCount + time * 0.6 + Math.sin(step * 2.4 + ray + Math.floor(time * 12)) * 0.12;
					const radius = 0.7 + power * 0.35 + Math.sin(u * Math.PI) * 0.2;
					const offset = ((ray * 8 + segment) * 2 + end) * 3;
					rayPositions[offset] = Math.cos(angle) * radius;
					rayPositions[offset + 1] = u * (0.8 + power * 1.4);
					rayPositions[offset + 2] = Math.sin(angle) * radius;
				}
				rayAttribute.needsUpdate = true;
			}
			for (let i = 0; i < count; i++) {
				const u = i / count;
				const position = spkmodAuraParticlePosition(theme.shape || level, u, time, i);
				// Starter paths already include body clearance; do not shrink them into the avatar.
				const size = (level <= 5 ? 1 : 0.45 + power * 0.75) + flash * power * 0.3;
				const j = i * 3;
				points[j] = position[0] * size;
				points[j + 1] = position[1] * (level <= 5 ? 1 : 0.4 + power * 0.7);
				points[j + 2] = position[2] * size;
				const color = theme.colors[i % 2], energy = 0.4 + 0.6 * Math.sin(time * 3 + i) ** 2;
				for (let c = 0; c < 3; c++) colors[j + c] = (tier === 10 || tier === 109)
					? energy * (0.55 + 0.45 * Math.sin(time * 1.6 + u * 6.28 + c * 2.094))
					: energy * ((color >> (16 - c * 8)) & 255) / 255 * (0.85 + 0.15 * Math.sin(time * 2.8 + u * 6.28));
			}
			positions.needsUpdate = shades.needsUpdate = true;
		}
	};
}
function spkmodEnsureAuraInstance(key, container, tier, controllers) {
	let inst = spkmodAuraInstances.get(key);
	if (!container?.parent || !tier) { spkmodRemoveAuraInstance(key); return; }
	if (inst && (inst.container !== container || inst.tier !== tier)) { spkmodRemoveAuraInstance(key); inst = null; }
	if (!inst) {
		inst = spkmodCreateAuraInstance(spkmodAuraThree, container, tier);
		spkmodAuraInstances.set(key, inst);
	}
	inst.bind(controllers);
}
function spkmodAuraLoop(ms) {
	spkmodAuraFrame = null;
	if (!spkmodAuraSettings.enabled) return;
	const game = typeof gameState !== "undefined" ? gameState : null;
	spkmodCheckAuraWorld(game);
	if (ms - spkmodAuraLastCheck >= 250) {
		spkmodAuraLastCheck = ms;
		const ids = new Set(game?.remotePlayers?.remotePlayers?.keys() || []);
		if (spkmodAuraState && [...ids].some(id => !spkmodAuraRemoteIds.has(id))) spkmodQueueAuraSync("remote_join", true);
		spkmodAuraRemoteIds = ids;
		if (spkmodAuraState) {
			if (!spkmodAuraUnlocked(spkmodAuraState.tier)) spkmodStopLocalAura();
			spkmodUpdateAuraButton();
		}
		for (const [key, state] of spkmodRemoteAuras) {
			const resolved = spkmodResolveAuraPlayer(state.id, state.name);
			state.player = resolved?.player;
			if (state.player) state.receivedAt = ms;
			else if (ms - state.receivedAt > 15000) { spkmodRemoteAuras.delete(key); spkmodRemoveAuraInstance("remote:" + key); }
		}
	}
	if (spkmodAuraState) spkmodEnsureAuraInstance("self", game?.playerContainer, spkmodAuraState.tier, [game?.localAnimationController, game?.localAvatar?.animationController]);
	for (const [key, state] of spkmodRemoteAuras) {
		const rp = state.player;
		const tier = spkmodAuraSettings.showRemote && spkmodAuraUnlocked(state.tier, rp?.info?.level ?? rp?.level ?? 0) ? state.tier : 0;
		spkmodEnsureAuraInstance("remote:" + key, rp?.container, tier, [rp?.avatar?.animationController, rp?.animationController]);
	}
	if (spkmodAuraPreview && ms >= spkmodAuraPreview.expires) spkmodStopAuraPreview();
	if (spkmodAuraPreview) spkmodEnsureAuraInstance("preview", game?.playerContainer, spkmodAuraPreview.tier, []);
	const self = spkmodAuraInstances.get("self");
	if (self) self.root.visible = !spkmodAuraPreview && !window.spkmodSuppressLocalAura;
	if (!document.hidden) for (const inst of spkmodAuraInstances.values()) inst.draw(ms);
	if (spkmodAuraState || spkmodAuraPreview || spkmodRemoteAuras.size) spkmodAuraFrame = requestAnimationFrame(spkmodAuraLoop);
}
async function spkmodStartAuraLoop() {
	if (!spkmodAuraSettings.enabled) return;
	if (!spkmodAuraState && !spkmodAuraPreview && !spkmodRemoteAuras.size) return;
	if (spkmodAuraLoading || spkmodAuraFrame !== null) return;
	const isAborted = spkmodCosmeticBuildGuard("auras", () => spkmodAuraSettings.enabled);
	spkmodAuraLoading = true;
	try {
		spkmodAuraThree = await spkmodEnsureThree();
		if (isAborted()) return;
		if (!spkmodAuraThree?.Points || !spkmodAuraThree?.CanvasTexture) throw Error("Aura renderer unavailable");
		spkmodAuraLastCheck = -Infinity;
		spkmodAuraLoop(performance.now());
	} catch (error) {
		console.error("[SpeakiMod+] Aura:", error);
		if (spkmodAuraState) { spkmodStopLocalAura(); chatLog(t("auraFailed")); }
		for (const key of spkmodAuraInstances.keys()) spkmodRemoveAuraInstance(key);
		spkmodRemoteAuras.clear();
		spkmodStopAuraPreview();
	} finally {
		spkmodAuraLoading = false;
		if (isAborted() && spkmodAuraSettings.enabled) void spkmodStartAuraLoop();
	}
}

// Local-only GMDT replacement for the selected final boss.
let spkmodGmBossState = null;

function spkmodCanUseGmBoss() {
  const game = typeof gameState !== "undefined" ? gameState : null;
  return typeof spkmodIsVipUser === "function" && spkmodIsVipUser(game?.myPlayerName || game?.myStat?.name || "");
}

function spkmodUpdateGmBossButton() {
  const button = lunPanelElements.gmBossBtn;
  if (!button) return;
  button.style.display = spkmodCanUseGmBoss() ? "" : "none";
  setText(button, t(spkmodGmBossState ? "gmBossBtnActive" : "gmBossBtn"));
  button.setAttribute("aria-pressed", String(!!spkmodGmBossState));
}

window.spkmodToggleGmBoss = async function () {
  if (spkmodGmBossState) {
    spkmodGmBossState.stop();
    return;
  }
  const game = typeof gameState !== "undefined" ? gameState : null;
  if (!spkmodCanUseGmBoss()) return;
  if (!game) { chatLog(t("gmBossSelect")); return; }
  game.updateHud?.();
  const id = game.targetMonsterId;
  const getBoss = () => game.monsters?.get?.(id) ?? game.monsters?.monsters?.get?.(id);
  const boss = getBoss();
  const hud = game.hud;
  // The Primordial Root's master ID is stable across game languages.
  if (!boss?.visual?.root || !boss.container?.parent || boss.info?.monsterMasterId !== 1400) {
    chatLog(t("gmBossSelect"));
    return;
  }

  const rebuild = Object.getPrototypeOf(game.remotePlayers ?? {}).rebuildAvatar;
  if (typeof rebuild !== "function" ||
      typeof hud?.updateTargetFrame !== "function") {
    chatLog(t("gmBossFailed"));
    return;
  }

  const state = { stop: undo };
  const players = new Map([[id, {
    info: { name: "GMDT", level: 1 },
    avatarGeneration: 0, visualScalePermille: 1000,
    skinItemId: 0, soccerTeam: 0, classId: 0,
    avatar: { root: null, dispose() {} },
    avatarPose: { remove() {}, add() {} }
  }]]);
  let avatar, effects, glow, frame, cancelLoad, stopped = false;
  const visualPatches = [];
  const hudPatches = [];

  function wrap(patches, object, method, change) {
    const original = object?.[method];
    if (typeof original !== "function") return;
    const owned = Object.prototype.hasOwnProperty.call(object, method);
    const wrapper = function (...args) { return stopped ? original.apply(this, args) : change(original, this, args); };
    object[method] = wrapper;
    patches.push(() => { if (object[method] === wrapper) { if (owned) object[method] = original; else delete object[method]; } });
  }

  function restore(patches) {
    patches.splice(0).reverse().forEach(reset => reset());
  }

  function undo() {
    if (stopped) return;
    stopped = true;
    cancelLoad?.();
    cancelAnimationFrame(frame);
    restore(visualPatches);
    restore(hudPatches);
    effects?.removeFromParent();
    effects?.traverse(node => {
      node.geometry?.dispose();
      node.material?.dispose();
    });
    glow?.dispose();
    avatar?.root.removeFromParent();
    avatar?.dispose();
    if (spkmodGmBossState === state) spkmodGmBossState = null;
    spkmodUpdateGmBossButton();
    if (gameState === game) game.updateHud?.();
  }

  spkmodGmBossState = state;
  spkmodUpdateGmBossButton();

  try {
    const T = await spkmodEnsureThree();
    if (stopped) return;
    if (!T?.Points || !T?.CanvasTexture) throw Error("Effects unavailable");
    avatar = await new Promise((resolve, reject) => {
      let settled = false;
      const finish = (error, model) => {
        if (settled) {
          if (model && model !== avatar) { model.root?.removeFromParent(); model.dispose?.(); }
          return;
        }
        settled = true;
        clearTimeout(timer);
        cancelLoad = undefined;
        players.clear();
        if (error) reject(error);
        else resolve(model);
      };
      const timer = setTimeout(
        () => finish(Error("Default Speaki did not load within 15 seconds.")), 15000
      );
      cancelLoad = () => finish(Error("Preview cancelled."));
      try {
        rebuild.call({
          remotePlayers: players,
          speakovPresentationActive: false,
          effectiveSkinCode: () => null,
          applyVisualState({ avatar }) { finish(null, avatar); },
          applyPartyMembership() {},
          applySpeakovPresentation() {}
        }, id);
      } catch (error) {
        finish(error);
      }
    });

    if (stopped) {
      avatar.root?.removeFromParent();
      avatar.dispose?.();
      return;
    }
    const animation = avatar.animationController;
    if (!animation?.setLocomotion || !animation?.playBasicAttack || getBoss() !== boss || gameState !== game || !boss.container.parent) {
      throw Error("The animated Speaki model or selected Guardian is unavailable.");
    }

    avatar.setLabel("GMDT");
    boss.container.add(avatar.root);
    effects = new T.Group();
    effects.name = "GMDT effects";
    boss.container.add(effects);

    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 64;
    const ctx = canvas.getContext("2d");
    const gradient = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    gradient.addColorStop(0, "rgba(255,255,255,1)");
    gradient.addColorStop(0.25, "rgba(255,255,255,.7)");
    gradient.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 64, 64);
    glow = new T.CanvasTexture(canvas);

    const blend = { transparent: true, blending: T.AdditiveBlending, depthWrite: false };
    const geometry = new T.BufferGeometry();
    const points = new Float32Array(112 * 3);
    const colors = new Float32Array(points.length);
    const positions = new T.BufferAttribute(points, 3).setUsage(T.DynamicDrawUsage);
    const shades = new T.BufferAttribute(colors, 3).setUsage(T.DynamicDrawUsage);
    geometry.setAttribute("position", positions);
    geometry.setAttribute("color", shades);
    const sparks = new T.Points(geometry, new T.PointsMaterial({
      ...blend, map: glow, size: 0.14, vertexColors: true
    }));
    sparks.frustumCulled = false;
    effects.add(sparks);

    function ring(inner, outer, color, y) {
      const mesh = new T.Mesh(
        new T.RingGeometry(inner, outer, 80),
        new T.MeshBasicMaterial({ ...blend, color, side: T.DoubleSide })
      );
      mesh.rotation.x = -Math.PI / 2;
      mesh.position.y = y;
      effects.add(mesh);
      return mesh;
    }

    const gold = ring(1.27, 1.33, 0xffc35b, 0.035);
    const violet = ring(0.92, 0.95, 0x9d85ff, 0.04);
    const wave = ring(0.9, 1, 0xffd47b, 0.045);
    const halo = new T.Sprite(new T.SpriteMaterial({ ...blend, map: glow, color: 0x7862ff }));
    halo.position.y = 0.85;
    effects.add(halo);

    const light = new T.PointLight(0xffb85c, 2.5, 4, 2);
    light.position.set(0, 1.25, 0.25);
    effects.add(light);

    let visual, attackAt = -Infinity;
    let { x, z } = boss.container.position;

    function attack() {
      const now = performance.now() / 1000;
      if (now - attackAt < 0.08) return;
      attackAt = now;
      animation.playBasicAttack();
    }

    function bindVisual() {
      restore(visualPatches);
      visual = boss.visual;
      const root = visual.root;
      const visible = root.visible;
      root.visible = false;
      visualPatches.push(() => { root.visible = visible; });

      for (const [source, method, play] of [
        [visual, "playBasicAttack", attack],
        [visual.withoutSfx, "playBasicAttack", attack],
        [visual, "playHit", () => animation.playHit?.()],
        [visual, "playDeath", () => animation.playDeath?.()],
        [visual.animationController, "playCastClip", played => { if (played) attack(); }]
      ]) {
        wrap(visualPatches, source, method, (original, self, args) => {
          const result = original.apply(self, args);
          play(result);
          return result;
        });
      }

      wrap(visualPatches, visual, "update", (original, self, args) => {
        const result = original.apply(self, args);
        const dt = args[0];
        const position = boss.container.position;
        animation.setLocomotion(Math.hypot(position.x - x, position.z - z) > 0.1 * dt);
        x = position.x;
        z = position.z;
        avatar.update(dt);
        return result;
      });
    }

    wrap(hudPatches, hud, "updateTargetFrame", (original, self, args) => {
      const [data, ...rest] = args;
      const selected = data?.targetMonsterId === id && getBoss() === boss;
      return original.call(
        self,
        selected ? { ...data, targetLevel: null, targetName: "LV??? GMDT" } : data,
        ...rest
      );
    });

    function draw(ms) {
      if (stopped) return;
      if (gameState !== game || getBoss() !== boss || !boss.container.parent || !boss.visual?.root) return undo();
      if (visual !== boss.visual) bindVisual();
      visual.root.visible = false;

      const t = ms / 1000;
      const age = t - attackAt;
      const flash = Math.exp(-Math.max(0, age) * 5);
      const pulse = 0.5 + 0.5 * Math.sin(t * 3);
      gold.material.opacity = 0.48 + 0.18 * pulse;
      violet.material.opacity = 0.32 + 0.2 * (1 - pulse);
      wave.visible = age >= 0 && age < 0.65;
      if (wave.visible) {
        wave.scale.setScalar(1 + age * 3.8);
        wave.material.opacity = 0.8 * (1 - age / 0.65);
      }
      halo.scale.setScalar(2.7 + 0.55 * flash);
      halo.material.opacity = 0.13 + 0.15 * flash;
      light.intensity = 2 + pulse + 16 * flash;

      for (let i = 0; i < points.length / 3; i++) {
        const trail = i < 64;
        const tail = (i % 32) / 32;
        const angle = trail
          ? t * 2.6 - tail * 2 + Math.floor(i / 32) * Math.PI
          : i * 2.4 + t * 0.68;
        const radius = (trail
          ? 0.91 + 0.22 * Math.sin(angle * 1.4)
          : 0.6 + (i % 9) * 0.095) + flash * 0.4;
        const energy = trail ? (1 - tail) ** 1.4 : 0.25 + 0.75 * Math.sin(t * 5 + i) ** 2;
        const j = i * 3;

        points[j] = Math.cos(angle) * radius;
        points[j + 1] = trail
          ? 1.1 + 0.68 * Math.sin(angle)
          : 0.12 + ((i * 0.233 + t * 0.34) % 1) * 2.45;
        points[j + 2] = Math.sin(angle) * radius;
        colors[j] = energy * (i < 32 ? 1 : 0.48);
        colors[j + 1] = energy * (i < 32 ? 0.69 : 0.56);
        colors[j + 2] = energy * (i < 32 ? 0.22 : 1);
      }

      positions.needsUpdate = shades.needsUpdate = true;
      frame = requestAnimationFrame(draw);
    }

    draw(performance.now());
    game.updateHud?.();

  } catch (error) {
    if (stopped) return;
    undo();
    console.error("[SpeakiMod+ Local Effects] GMDT:", error);
    chatLog(t("gmBossFailed"));
  }
};

const lunDeathControllerStates = new WeakMap();
const lunDeathLocks = new WeakSet();

function spkmodPatchControllerForDeath(controller) {
	if (!controller || typeof controller !== 'object') return;
	let state = lunDeathControllerStates.get(controller);
	if (!state) {
		const originalSetLocomotion = controller.setLocomotion;
		if (typeof originalSetLocomotion !== 'function') return;
		state = { originalSetLocomotion };
		lunDeathControllerStates.set(controller, state);
		controller.setLocomotion = function (...args) {
			if (lunDeathLocks.has(this)) return;
			return originalSetLocomotion.apply(this, args);
		};
	}
}

function spkmodPlayDeath(targetController, targetName) {
	if (!targetController || typeof targetController.playDeath !== 'function') {
		console.warn("[SpeakiMod+ Local Effects] Target does not have a valid controller or playDeath function.", targetName);
		return false;
	}
	try {
		spkmodPatchControllerForDeath(targetController);
		lunDeathLocks.add(targetController);
		targetController.playDeath();
		console.log(`[SpeakiMod+ Local Effects] "${targetName}" DEATH animation played.`);
		return true;
	} catch (err) {
		console.error("[SpeakiMod+ Local Effects] playDeath error:", err);
		lunDeathLocks.delete(targetController);
		return false;
	}
}

window.spkmodTriggerDeathSelf = function() {
	if (typeof gameState !== "undefined" && gameState.localAvatar?.animationController) {
		spkmodPlayDeath(gameState.localAvatar?.animationController, "Self");
	}
};

function spkmodPlayDance(targetController, targetName) {
	if (!targetController || (typeof targetController.playFreeDance !== 'function' && typeof targetController.playStageDance !== 'function')) {
		console.warn("[SpeakiMod+ Local Effects] Target does not have a valid controller or dance function.", targetName);
		return false;
	}
	try {
		spkmodPatchControllerForDeath(targetController);
		lunDeathLocks.add(targetController);
		if (typeof targetController.playFreeDance === 'function') {
			targetController.playFreeDance();
		} else {
			targetController.playStageDance();
		}
		console.log(`[SpeakiMod+ Local Effects] "${targetName}" DANCE animation played.`);
		return true;
	} catch (err) {
		console.error("[SpeakiMod+ Local Effects] playDance error:", err);
		lunDeathLocks.delete(targetController);
		return false;
	}
}

function spkmodPlayFarm(targetController, targetName) {
	if (!targetController || typeof targetController.playGatherAnim !== 'function') {
		console.warn("[SpeakiMod+ Local Effects] Target does not have a valid controller or playGatherAnim function.", targetName);
		return false;
	}
	try {
		spkmodPatchControllerForDeath(targetController);
		lunDeathLocks.add(targetController);
		targetController.playGatherAnim();
		console.log(`[SpeakiMod+ Local Effects] "${targetName}" FARM animation played.`);
		return true;
	} catch (err) {
		console.error("[SpeakiMod+ Local Effects] playFarm error:", err);
		lunDeathLocks.delete(targetController);
		return false;
	}
}

function spkmodPlayFly(targetController, targetName) {
	if (!targetController || typeof targetController.enterKnockbackPose !== 'function') {
		console.warn("[SpeakiMod+ Local Effects] Target does not have a valid controller or enterKnockbackPose function.", targetName);
		return false;
	}
	try {
		spkmodPatchControllerForDeath(targetController);
		lunDeathLocks.add(targetController);
		targetController.enterKnockbackPose();
		console.log(`[SpeakiMod+ Local Effects] "${targetName}" FLY animation played.`);
		return true;
	} catch (err) {
		console.error("[SpeakiMod+ Local Effects] playFly error:", err);
		lunDeathLocks.delete(targetController);
		return false;
	}
}

function spkmodPlayHobagi(targetController, targetName) {
	if (!targetController || (typeof targetController.playStageDance !== 'function' && typeof targetController.playEmote !== 'function')) {
		console.warn("[SpeakiMod+ Local Effects] Target does not have a valid controller or playStageDance function.", targetName);
		return false;
	}
	try {
		spkmodPatchControllerForDeath(targetController);
		lunDeathLocks.add(targetController);
		if (typeof targetController.playStageDance === 'function') {
			targetController.playStageDance();
		} else {
			targetController.playEmote(8);
		}
		console.log(`[SpeakiMod+ Local Effects] "${targetName}" HOBAGI animation played.`);
		return true;
	} catch (err) {
		console.error("[SpeakiMod+ Local Effects] playHobagi error:", err);
		lunDeathLocks.delete(targetController);
		return false;
	}
}

window.spkmodTriggerDanceEveryone = function() {
	let count = 0;
	// Clear all loops and reset states/buttons
	if (window.lunEffectIntervals) {
		for (const key of Object.keys(window.lunEffectIntervals)) {
			if (window.lunEffectIntervals[key]) {
				clearInterval(window.lunEffectIntervals[key]);
				window.lunEffectIntervals[key] = null;
			}
			window.lunEffectStates[key] = 0;
			
			if (typeof lunPanelElements !== 'undefined') {
				let otherBtn = null;
				let otherBase = "";
				if (key === 'death') { otherBtn = lunPanelElements.killEveryoneBtn; otherBase = typeof t === 'function' ? t('killEveryoneBtn') : 'killEveryoneBtn'; }
				else if (key === 'farm') { otherBtn = lunPanelElements.farmEveryoneBtn; otherBase = typeof t === 'function' ? t('farmEveryoneBtn') : 'farmEveryoneBtn'; }
				else if (key === 'dance') { otherBtn = lunPanelElements.danceEveryoneBtn; otherBase = typeof t === 'function' ? t('danceEveryoneBtn') : 'danceEveryoneBtn'; }
				else if (key === 'hobagi') { otherBtn = lunPanelElements.hobagiEveryoneBtn; otherBase = typeof t === 'function' ? t('hobagiEveryoneBtn') : 'hobagiEveryoneBtn'; }
				else if (key === 'fly') { otherBtn = lunPanelElements.flyEveryoneBtn; otherBase = typeof t === 'function' ? t('flyEveryoneBtn') : 'flyEveryoneBtn'; }
				if (otherBtn) otherBtn.innerText = otherBase;
			}
		}
	}

	if (typeof gameState !== "undefined") {
		if (gameState.localAvatar?.animationController) {
			if (spkmodPlayDance(gameState.localAvatar?.animationController, "Self")) count++;
		}
		if (gameState.remotePlayers && gameState.remotePlayers.remotePlayers) {
			for (const player of gameState.remotePlayers.remotePlayers.values()) {
				const ctrl = player?.avatar?.animationController || player?.container?.controller;
				if (ctrl && spkmodPlayDance(ctrl, player.info?.name || "Unknown")) count++;
			}
		}
	}
	console.log(`[SpeakiMod+ Local Effects] Forced ${count} players to dance.`);
};

window.spkmodTriggerFarmEveryone = function() {
	let count = 0;
	// Clear all loops and reset states/buttons
	if (window.lunEffectIntervals) {
		for (const key of Object.keys(window.lunEffectIntervals)) {
			if (window.lunEffectIntervals[key]) {
				clearInterval(window.lunEffectIntervals[key]);
				window.lunEffectIntervals[key] = null;
			}
			window.lunEffectStates[key] = 0;
			
			if (typeof lunPanelElements !== 'undefined') {
				let otherBtn = null;
				let otherBase = "";
				if (key === 'death') { otherBtn = lunPanelElements.killEveryoneBtn; otherBase = typeof t === 'function' ? t('killEveryoneBtn') : 'killEveryoneBtn'; }
				else if (key === 'farm') { otherBtn = lunPanelElements.farmEveryoneBtn; otherBase = typeof t === 'function' ? t('farmEveryoneBtn') : 'farmEveryoneBtn'; }
				else if (key === 'dance') { otherBtn = lunPanelElements.danceEveryoneBtn; otherBase = typeof t === 'function' ? t('danceEveryoneBtn') : 'danceEveryoneBtn'; }
				else if (key === 'hobagi') { otherBtn = lunPanelElements.hobagiEveryoneBtn; otherBase = typeof t === 'function' ? t('hobagiEveryoneBtn') : 'hobagiEveryoneBtn'; }
				else if (key === 'fly') { otherBtn = lunPanelElements.flyEveryoneBtn; otherBase = typeof t === 'function' ? t('flyEveryoneBtn') : 'flyEveryoneBtn'; }
				if (otherBtn) otherBtn.innerText = otherBase;
			}
		}
	}

	if (typeof gameState !== "undefined") {
		if (gameState.localAvatar?.animationController) {
			if (spkmodPlayFarm(gameState.localAvatar?.animationController, "Self")) count++;
		}
		if (gameState.remotePlayers && gameState.remotePlayers.remotePlayers) {
			for (const player of gameState.remotePlayers.remotePlayers.values()) {
				const ctrl = player?.avatar?.animationController || player?.container?.controller;
				if (ctrl && spkmodPlayFarm(ctrl, player.info?.name || "Unknown")) count++;
			}
		}
	}
	console.log(`[SpeakiMod+ Local Effects] Forced ${count} players to farm.`);
};

window.spkmodTriggerFlyEveryone = function() {
	let count = 0;
	// Clear all loops and reset states/buttons
	if (window.lunEffectIntervals) {
		for (const key of Object.keys(window.lunEffectIntervals)) {
			if (window.lunEffectIntervals[key]) {
				clearInterval(window.lunEffectIntervals[key]);
				window.lunEffectIntervals[key] = null;
			}
			window.lunEffectStates[key] = 0;
			
			if (typeof lunPanelElements !== 'undefined') {
				let otherBtn = null;
				let otherBase = "";
				if (key === 'death') { otherBtn = lunPanelElements.killEveryoneBtn; otherBase = typeof t === 'function' ? t('killEveryoneBtn') : 'killEveryoneBtn'; }
				else if (key === 'farm') { otherBtn = lunPanelElements.farmEveryoneBtn; otherBase = typeof t === 'function' ? t('farmEveryoneBtn') : 'farmEveryoneBtn'; }
				else if (key === 'dance') { otherBtn = lunPanelElements.danceEveryoneBtn; otherBase = typeof t === 'function' ? t('danceEveryoneBtn') : 'danceEveryoneBtn'; }
				else if (key === 'hobagi') { otherBtn = lunPanelElements.hobagiEveryoneBtn; otherBase = typeof t === 'function' ? t('hobagiEveryoneBtn') : 'hobagiEveryoneBtn'; }
				else if (key === 'fly') { otherBtn = lunPanelElements.flyEveryoneBtn; otherBase = typeof t === 'function' ? t('flyEveryoneBtn') : 'flyEveryoneBtn'; }
				if (otherBtn) otherBtn.innerText = otherBase;
			}
		}
	}

	if (typeof gameState !== "undefined") {
		if (gameState.localAvatar?.animationController) {
			if (spkmodPlayFly(gameState.localAvatar?.animationController, "Self")) count++;
		}
		if (gameState.remotePlayers && gameState.remotePlayers.remotePlayers) {
			for (const player of gameState.remotePlayers.remotePlayers.values()) {
				const ctrl = player?.avatar?.animationController || player?.container?.controller;
				if (ctrl && spkmodPlayFly(ctrl, player.info?.name || "Unknown")) count++;
			}
		}
	}
	console.log(`[SpeakiMod+ Local Effects] Forced ${count} players to fly.`);
};

window.spkmodTriggerHobagiEveryone = function() {
	let count = 0;
	// Clear all loops and reset states/buttons
	if (window.lunEffectIntervals) {
		for (const key of Object.keys(window.lunEffectIntervals)) {
			if (window.lunEffectIntervals[key]) {
				clearInterval(window.lunEffectIntervals[key]);
				window.lunEffectIntervals[key] = null;
			}
			window.lunEffectStates[key] = 0;
			
			if (typeof lunPanelElements !== 'undefined') {
				let otherBtn = null;
				let otherBase = "";
				if (key === 'death') { otherBtn = lunPanelElements.killEveryoneBtn; otherBase = typeof t === 'function' ? t('killEveryoneBtn') : 'killEveryoneBtn'; }
				else if (key === 'farm') { otherBtn = lunPanelElements.farmEveryoneBtn; otherBase = typeof t === 'function' ? t('farmEveryoneBtn') : 'farmEveryoneBtn'; }
				else if (key === 'dance') { otherBtn = lunPanelElements.danceEveryoneBtn; otherBase = typeof t === 'function' ? t('danceEveryoneBtn') : 'danceEveryoneBtn'; }
				else if (key === 'hobagi') { otherBtn = lunPanelElements.hobagiEveryoneBtn; otherBase = typeof t === 'function' ? t('hobagiEveryoneBtn') : 'hobagiEveryoneBtn'; }
				else if (key === 'fly') { otherBtn = lunPanelElements.flyEveryoneBtn; otherBase = typeof t === 'function' ? t('flyEveryoneBtn') : 'flyEveryoneBtn'; }
				if (otherBtn) otherBtn.innerText = otherBase;
			}
		}
	}

	if (typeof gameState !== "undefined") {
		if (gameState.localAvatar?.animationController) {
			if (spkmodPlayHobagi(gameState.localAvatar?.animationController, "Self")) count++;
		}
		if (gameState.remotePlayers && gameState.remotePlayers.remotePlayers) {
			for (const player of gameState.remotePlayers.remotePlayers.values()) {
				const ctrl = player?.avatar?.animationController || player?.container?.controller;
				if (ctrl && spkmodPlayHobagi(ctrl, player.info?.name || "Unknown")) count++;
			}
		}
	}
	console.log(`[SpeakiMod+ Local Effects] Forced ${count} players to hobagi.`);
};

window.lunEffectStates = { death: 0, farm: 0, dance: 0, hobagi: 0, fly: 0 };
window.lunEffectIntervals = {};

window.spkmodCycleEffect = function(effectName, playFunc, btnElem, btnLabelKey) {
	const wasOff = (window.lunEffectStates[effectName] || 0) === 0;
	
	// If it was off, we are turning it on, so reset ALL other effects first
	if (wasOff) {
		window.spkmodReviveAll && window.spkmodReviveAll(); // Clean slate
		for (const key of Object.keys(window.lunEffectIntervals)) {
			if (window.lunEffectIntervals[key]) {
				clearInterval(window.lunEffectIntervals[key]);
				window.lunEffectIntervals[key] = null;
			}
			window.lunEffectStates[key] = 0;
			
			// Reset button texts of others
			if (key !== effectName) {
				let otherBtn = null;
				let otherBase = "";
				if (key === 'death') { otherBtn = lunPanelElements.killEveryoneBtn; otherBase = t('killEveryoneBtn'); }
				else if (key === 'farm') { otherBtn = lunPanelElements.farmEveryoneBtn; otherBase = t('farmEveryoneBtn'); }
				else if (key === 'dance') { otherBtn = lunPanelElements.danceEveryoneBtn; otherBase = t('danceEveryoneBtn'); }
				else if (key === 'hobagi') { otherBtn = lunPanelElements.hobagiEveryoneBtn; otherBase = t('hobagiEveryoneBtn'); }
				else if (key === 'fly') { otherBtn = lunPanelElements.flyEveryoneBtn; otherBase = t('flyEveryoneBtn'); }
				if (otherBtn) otherBtn.innerText = otherBase;
			}
		}
	}
	
	window.lunEffectStates[effectName] = ((window.lunEffectStates[effectName] || 0) + 1) % 3;
	const state = window.lunEffectStates[effectName];
	
	if (window.lunEffectIntervals[effectName]) {
		clearInterval(window.lunEffectIntervals[effectName]);
		window.lunEffectIntervals[effectName] = null;
	}
	
	const baseText = typeof t === 'function' ? t(btnLabelKey) : btnLabelKey;
	if (btnElem) {
		if (state === 1) btnElem.innerText = baseText + " (Single)";
		else if (state === 2) btnElem.innerText = baseText + " (Loop)";
		else btnElem.innerText = baseText;
	}
	
	const applyToAll = () => {
		if (typeof gameState === "undefined") return;
		if (gameState.localAvatar?.animationController) {
			playFunc(gameState.localAvatar.animationController, "Self");
		}
		if (gameState.remotePlayers && gameState.remotePlayers.remotePlayers) {
			for (const player of gameState.remotePlayers.remotePlayers.values()) {
				const ctrl = player?.avatar?.animationController || player?.container?.controller;
				if (ctrl) playFunc(ctrl, player.info?.name || "Unknown");
			}
		}
	};
	
	if (state === 1) {
		applyToAll();
	} else if (state === 2) {
		applyToAll();
		window.lunEffectIntervals[effectName] = setInterval(applyToAll, 1000);
	} else if (state === 0) {
		window.spkmodReviveAll && window.spkmodReviveAll();
	}
};

window.spkmodTriggerDeathEveryone = () => window.spkmodCycleEffect('death', spkmodPlayDeath, lunPanelElements.killEveryoneBtn, 'killEveryoneBtn');
window.spkmodTriggerFarmEveryone = () => window.spkmodCycleEffect('farm', spkmodPlayFarm, lunPanelElements.farmEveryoneBtn, 'farmEveryoneBtn');
window.spkmodTriggerDanceEveryone = () => window.spkmodCycleEffect('dance', spkmodPlayDance, lunPanelElements.danceEveryoneBtn, 'danceEveryoneBtn');
window.spkmodTriggerHobagiEveryone = () => window.spkmodCycleEffect('hobagi', spkmodPlayHobagi, lunPanelElements.hobagiEveryoneBtn, 'hobagiEveryoneBtn');
window.spkmodTriggerFlyEveryone = () => window.spkmodCycleEffect('fly', spkmodPlayFly, lunPanelElements.flyEveryoneBtn, 'flyEveryoneBtn');

window.spkmodReviveAll = function() {
	let count = 0;
	
	const reviveCtrl = (controller, player) => {
		if (!controller || !lunDeathLocks.has(controller)) return;
		lunDeathLocks.delete(controller);
		try {
			if (typeof controller.setAlive === 'function') controller.setAlive();
			else if (typeof controller.revive === 'function') controller.revive();
			else if (typeof controller.reset === 'function') controller.reset();
			
			if (typeof controller.forceReleasePoseHold === 'function') controller.forceReleasePoseHold();

			if (player) {
				const animState = player.animState ?? 0;
				const mountDriverId = player.mountDriverId ?? 0;

				if (animState === 3 && typeof controller.playStageDance === 'function') controller.playStageDance();
				else if (animState === 6 && typeof controller.playFreeDance === 'function') controller.playFreeDance();
				else if (animState === 1 && typeof controller.playReturnCastDance === 'function') controller.playReturnCastDance();
				else if (animState === 2 && typeof controller.enterAffectionHold === 'function') controller.enterAffectionHold();
				else if (animState === 4 && typeof controller.enterEmoteIdle === 'function') controller.enterEmoteIdle();
				else if (animState === 5 && typeof controller.enterFallDownHold === 'function') controller.enterFallDownHold();
				else if (animState === 7 && typeof controller.playReviveDance === 'function') controller.playReviveDance();

				if (mountDriverId && mountDriverId !== 0 && typeof controller.enterMountPose === 'function') {
					const mountItemId = player.mountItemId ?? 0;
					const mountSeatIndex = player.mountSeatIndex ?? 0;
					controller.enterMountPose([mountDriverId, mountItemId, mountSeatIndex]);
				}
			}

			const state = lunDeathControllerStates.get(controller);
			if (state && typeof state.originalSetLocomotion === 'function') {
				state.originalSetLocomotion.call(controller, false);
			}
			count++;
		} catch (e) {
			console.error("[SpeakiMod+ Local Effects] revive error:", e);
		}
	};

	// Clear all loops and reset states/buttons
	if (window.lunEffectIntervals) {
		for (const key of Object.keys(window.lunEffectIntervals)) {
			if (window.lunEffectIntervals[key]) {
				clearInterval(window.lunEffectIntervals[key]);
				window.lunEffectIntervals[key] = null;
			}
			window.lunEffectStates[key] = 0;
			
			if (typeof lunPanelElements !== 'undefined') {
				let otherBtn = null;
				let otherBase = "";
				if (key === 'death') { otherBtn = lunPanelElements.killEveryoneBtn; otherBase = typeof t === 'function' ? t('killEveryoneBtn') : 'killEveryoneBtn'; }
				else if (key === 'farm') { otherBtn = lunPanelElements.farmEveryoneBtn; otherBase = typeof t === 'function' ? t('farmEveryoneBtn') : 'farmEveryoneBtn'; }
				else if (key === 'dance') { otherBtn = lunPanelElements.danceEveryoneBtn; otherBase = typeof t === 'function' ? t('danceEveryoneBtn') : 'danceEveryoneBtn'; }
				else if (key === 'hobagi') { otherBtn = lunPanelElements.hobagiEveryoneBtn; otherBase = typeof t === 'function' ? t('hobagiEveryoneBtn') : 'hobagiEveryoneBtn'; }
				else if (key === 'fly') { otherBtn = lunPanelElements.flyEveryoneBtn; otherBase = typeof t === 'function' ? t('flyEveryoneBtn') : 'flyEveryoneBtn'; }
				if (otherBtn) otherBtn.innerText = otherBase;
			}
		}
	}

	if (typeof gameState !== "undefined") {
		if (gameState.localAvatar?.animationController) reviveCtrl(gameState.localAvatar?.animationController, null);
		if (gameState.remotePlayers && gameState.remotePlayers.remotePlayers) {
			for (const player of gameState.remotePlayers.remotePlayers.values()) {
				const ctrl = player?.avatar?.animationController || player?.container?.controller;
				if (ctrl) reviveCtrl(ctrl, player);
			}
		}
	}
	if (typeof gameState !== 'undefined' && gameState && gameState.remotePlayers && typeof gameState.applyVisualState === 'function') {
		for (const player of gameState.remotePlayers.values()) {
			try {
				if (player && player.avatar) {
					gameState.applyVisualState(player);
				}
			} catch(e) {}
		}
	}

	console.log(`[SpeakiMod+ Local Effects] Revived ${count} players and restored native animStates.`);
};


window.lunInvisibilityActive = false;
window.lunInvisibilityInterval = null;
window.spkmodToggleInvisibility = function() {
	window.lunInvisibilityActive = !window.lunInvisibilityActive;
	
	if (window.lunInvisibilityInterval) {
		clearInterval(window.lunInvisibilityInterval);
		window.lunInvisibilityInterval = null;
	}
	
	const applyInv = () => {
		if (typeof gameState !== 'undefined' && gameState.playerContainer) {
			gameState.playerContainer.visible = !window.lunInvisibilityActive;
		}
	};
	
	if (window.lunInvisibilityActive) {
		window.lunInvisibilityInterval = setInterval(applyInv, 100);
	} else {
		applyInv(); // restore immediately
	}
	
	if (lunPanelElements.invisibleBtn) {
				if (window.lunInvisibilityActive) {
			lunPanelElements.invisibleBtn.style.setProperty("background", "#5a2e2e", "important");
		} else {
			lunPanelElements.invisibleBtn.style.removeProperty("background");
		}
	}
};



function hijackAndRename(player, newName, newLevel) {
	if (!player || !player.container) return false;
	
	// Update internal name so hover/party features know the new name
	if (player.info) {
		if (typeof player.info.__spkmodOrigName === 'undefined') {
			player.info.__spkmodOrigName = player.info.name;
		}
		player.info.name = newName;
		
		if (newLevel) {
			if (typeof player.info.__spkmodOrigLevel === 'undefined') {
				player.info.__spkmodOrigLevel = player.info.level;
			}
			player.info.level = parseInt(newLevel, 10);
		}
	}
	
	if (player.avatar && typeof player.avatar.setLabel === 'function') {
		let lvl = (player.info && player.info.level) ? player.info.level : 1;
		
		// Fix WebGL Texture Remnant Bug: 
		// If the new name is shorter, shrinking the canvas leaves old pixels in the GPU buffer.
		// We must explicitly dispose the old map to force three.js to reallocate a fresh one.
		if (!player.avatar.__spkmodLabelPatched) {
			player.container.traverse(obj => {
				if (obj && obj.isSprite && !obj.userData?.spkmodSkipNametagClear && !obj.userData?.__spkmodFx && !obj.userData?.spkmodVehicleAlert && obj.name !== "spkmod_vehicle_alert_sprite" && obj.material && obj.material.map && !obj.material.map.userData?.spkmodSharedTex && obj.position && obj.position.y > 1.0) {
					obj.material.map.dispose();
				}
			});
		}
		
		// The game natively splits and formats "LV<level> <name>"
		player.avatar.setLabel("LV" + lvl + " " + newName);
	}

	// Refresh nametag visibility after renaming.
    if (player.__spkmodNametagManaged) applyPlayerNametagVisibility(player);
	updateKnownBotVisibility();
	
	return true;
}

window.spkmodRenamePlayer = function(oldName, newName, newLevel) {
	if (!oldName || !newName || typeof gameState === 'undefined') return;
	const oldLower = oldName.toLowerCase().trim();
	let count = 0;
	
	function processMap(map) {
		if (!map || typeof map.values !== 'function') return;
		for (const entity of map.values()) {
			if (entity.info) {
				const currentName = (entity.info.name || "").toLowerCase().trim();
				const origName = (entity.info.__spkmodOrigName || "").toLowerCase().trim();
				if (currentName === oldLower || origName === oldLower) {
					if (hijackAndRename(entity, newName, newLevel)) count++;
				}
			}
		}
	}
	
	if (gameState.remotePlayers && gameState.remotePlayers.remotePlayers) processMap(gameState.remotePlayers.remotePlayers);
	if (gameState.remotePetRegistry) processMap(gameState.remotePetRegistry);
	if (gameState.remoteDroneCoreRegistry) processMap(gameState.remoteDroneCoreRegistry);
	
	console.log(`[SpeakiMod+] Renamed ${count} entities to ${newName}`);
};

window.spkmodRenameAll = function(newName) {
	if (!newName || typeof gameState === 'undefined') return;
	let count = 0;
	
	function processMap(map) {
		if (!map || typeof map.values !== 'function') return;
		for (const entity of map.values()) {
			if (hijackAndRename(entity, newName)) count++;
		}
	}
	
	if (gameState.remotePlayers && gameState.remotePlayers.remotePlayers) processMap(gameState.remotePlayers.remotePlayers);
	if (gameState.remotePetRegistry) processMap(gameState.remotePetRegistry);
	if (gameState.remoteDroneCoreRegistry) processMap(gameState.remoteDroneCoreRegistry);
	
	console.log(`[SpeakiMod+] Renamed ALL ${count} remote entities to ${newName}`);
};


window.spkmodTriggerDeathTarget = function(name) {
	if (!name || typeof gameState === 'undefined') return;
	const lowerName = name.toLowerCase().trim();
	if (gameState.remotePlayers && gameState.remotePlayers.remotePlayers) {
		for (const player of gameState.remotePlayers.remotePlayers.values()) {
			if (player.info) {
				const currentName = (player.info.name || "").toLowerCase().trim();
				const origName = (player.info.__spkmodOrigName || "").toLowerCase().trim();
				if (currentName === lowerName || origName === lowerName) {
					if (player.avatar && player.avatar.animationController) {
						spkmodPlayDeath(player.avatar.animationController, player.info.name);
					}
				}
			}
		}
	}
};

window.spkmodResetNames = function() {
	if (typeof gameState === 'undefined') return;
	let count = 0;
	function processMap(map) {
		if (!map || typeof map.values !== 'function') return;
		for (const entity of map.values()) {
			if (entity.info && typeof entity.info.__spkmodOrigName !== 'undefined') {
				const origName = entity.info.__spkmodOrigName;
				entity.info.name = origName;
				delete entity.info.__spkmodOrigName;
				
				if (entity.avatar && typeof entity.avatar.setLabel === 'function') {
					let lvl = (entity.info && entity.info.level) ? entity.info.level : 1;
					
					if (entity.container && !entity.avatar.__spkmodLabelPatched) {
						entity.container.traverse(obj => {
							if (obj && obj.isSprite && !obj.userData?.spkmodSkipNametagClear && !obj.userData?.__spkmodFx && !obj.userData?.spkmodVehicleAlert && obj.name !== "spkmod_vehicle_alert_sprite" && obj.material && obj.material.map && !obj.material.map.userData?.spkmodSharedTex && obj.position && obj.position.y > 1.0) {
								obj.material.map.dispose();
							}
						});
					}
					
					entity.avatar.setLabel("LV" + lvl + " " + origName);
					count++;
				}
				if (entity.__spkmodNametagManaged) applyPlayerNametagVisibility(entity);
			}
		}
	}
	if (gameState.remotePlayers && gameState.remotePlayers.remotePlayers) processMap(gameState.remotePlayers.remotePlayers);
	if (gameState.remotePetRegistry) processMap(gameState.remotePetRegistry);
	if (gameState.remoteDroneCoreRegistry) processMap(gameState.remoteDroneCoreRegistry);
	updateKnownBotVisibility();
	console.log(`[SpeakiMod+] Reset ${count} names to their original values`);
};

window.spkmodActiveSoccerTeam = window.spkmodActiveSoccerTeam || 0;
window.spkmodActiveSoccerTeamAll = window.spkmodActiveSoccerTeamAll || 0;
window.spkmodSetTeam = function(team, targetPlayer) {
	if (typeof gameState === 'undefined' || !gameState) {
		if (typeof chatLog === 'function') chatLog("[Soccer] Game is not loaded yet.");
		return;
	}

	let teamNum = 0;
	if (typeof team === 'number') {
		teamNum = team;
	} else if (typeof team === 'string') {
		const s = team.trim().toLowerCase();
		if (s === 'red' || s === '1' || s === 'r' || s === 'redteam') teamNum = 1;
		else if (s === 'blue' || s === '2' || s === 'b' || s === 'blueteam') teamNum = 2;
		else if (s === 'none' || s === '0' || s === 'off' || s === 'reset' || s === 'clear' || s === 'default') teamNum = 0;
		else {
			const parsed = parseInt(s, 10);
			if (!isNaN(parsed)) teamNum = parsed;
			else {
				if (typeof chatLog === 'function') chatLog("[Soccer] Unknown team. Options: red (1), blue (2), none (0)");
				return;
			}
		}
	}

	const teamNames = { 0: "Default (None)", 1: "Red Team", 2: "Blue Team" };
	const label = teamNames[teamNum] || ("Team " + teamNum);

	// If targeting a specific remote player or all players
	if (targetPlayer && typeof targetPlayer === 'string' && targetPlayer.trim()) {
		const targetLower = targetPlayer.trim().toLowerCase();
		let affectedCount = 0;

		if (targetLower === "all" || targetLower === "*") {
			// Apply to local player
			window.spkmodActiveSoccerTeam = teamNum;
			window.spkmodActiveSoccerTeamAll = teamNum;
			if (typeof gameState.setLocalSoccerTeam === 'function') {
				gameState.setLocalSoccerTeam(teamNum);
				affectedCount++;
			}
			// Apply to all remote players locally
			if (gameState.remotePlayers && gameState.remotePlayers.remotePlayers) {
				for (const [id] of gameState.remotePlayers.remotePlayers.entries()) {
					if (typeof gameState.remotePlayers.applySoccerTeam === 'function') {
						gameState.remotePlayers.applySoccerTeam(id, teamNum);
						affectedCount++;
					}
				}
			}
			if (typeof chatLog === 'function') chatLog(`[Soccer] Applied ${label} to all players locally (${affectedCount}).`);
			if (typeof updateLocalEditsUI === 'function') updateLocalEditsUI();
			return;
		}

		const myName = ((gameState.myPlayerName || gameState.myStat?.name) || "").toLowerCase().trim();
		if (targetLower !== "me" && targetLower !== "self" && (!myName || myName !== targetLower)) {
			if (gameState.remotePlayers && gameState.remotePlayers.remotePlayers) {
				for (const [id, rp] of gameState.remotePlayers.remotePlayers.entries()) {
					const curName = (rp.info && rp.info.name ? rp.info.name : "").toLowerCase().trim();
					const origName = (rp.info && rp.info.__spkmodOrigName ? rp.info.__spkmodOrigName : "").toLowerCase().trim();
					if (curName === targetLower || origName === targetLower || String(id) === targetLower) {
						if (typeof gameState.remotePlayers.applySoccerTeam === 'function') {
							gameState.remotePlayers.applySoccerTeam(id, teamNum);
							affectedCount++;
							if (typeof chatLog === 'function') chatLog(`[Soccer] Set ${rp.info?.name || id} to ${label} locally.`);
						}
					}
				}

				if (affectedCount === 0) {
					for (const [id, rp] of gameState.remotePlayers.remotePlayers.entries()) {
						const curName = (rp.info && rp.info.name ? rp.info.name : "").toLowerCase().trim();
						const origName = (rp.info && rp.info.__spkmodOrigName ? rp.info.__spkmodOrigName : "").toLowerCase().trim();
						if ((curName && curName.includes(targetLower)) || (origName && origName.includes(targetLower))) {
							if (typeof gameState.remotePlayers.applySoccerTeam === 'function') {
								gameState.remotePlayers.applySoccerTeam(id, teamNum);
								affectedCount++;
								if (typeof chatLog === 'function') chatLog(`[Soccer] Set ${rp.info?.name || id} to ${label} locally.`);
							}
						}
					}
				}
			}

			if (affectedCount === 0 && typeof chatLog === 'function') {
				chatLog(`[Soccer] Player "${targetPlayer}" not found.`);
			}
			return;
		}
	}

	// Target is Local Player (Me):
	window.spkmodActiveSoccerTeam = teamNum;
	window.spkmodActiveSoccerTeamAll = 0;

	// Apply locally for instant visual rendering
	if (typeof gameState.setLocalSoccerTeam === 'function') {
		gameState.setLocalSoccerTeam(teamNum);
	}

	// Hook handleSoccerTeam to prevent server from wiping the uniform if user locked it
	if (typeof gameState.handleSoccerTeam === 'function' && !gameState.__spkmodHandleSoccerTeamHooked) {
		gameState.__spkmodHandleSoccerTeamHooked = true;
		const origHandleSoccerTeam = gameState.handleSoccerTeam.bind(gameState);
		gameState.handleSoccerTeam = function(e) {
			const tVal = e.team ?? 0;
			if (window.spkmodActiveSoccerTeamAll && tVal === 0) {
				return;
			}
			if (e.playerId === this.myPlayerId && window.spkmodActiveSoccerTeam && tVal === 0) {
				return; // Preserve user's active uniform
			}
			return origHandleSoccerTeam(e);
		};
	}

	if (typeof chatLog === 'function') {
		chatLog(`[Soccer] Uniform set to ${label} (Local).`);
	}
	if (typeof updateLocalEditsUI === 'function') updateLocalEditsUI();
};

window.spkmodUpdatePresetListUI = function() {
    if (typeof lunPanelElements === 'undefined' || !lunPanelElements.presetList) return;
    let presets = JSON.parse(localStorage.getItem('spkmod-name-presets') || '{}');
    lunPanelElements.presetList.innerHTML = '';
    
    let keys = Object.keys(presets);
    if (keys.length === 0) {
        lunPanelElements.presetList.innerText = typeof t !== 'undefined' ? (t("noPresetsSaved") || "No presets saved.") : "No presets saved.";
        lunPanelElements.presetList.style.color = "#aaa";
        lunPanelElements.presetList.style.textAlign = "center";
        return;
    }
    
    lunPanelElements.presetList.style.color = "#fff";
    lunPanelElements.presetList.style.textAlign = "left";
    
    for (let orig of keys) {
        let row = document.createElement("div");
        row.style.cssText = "display: flex; justify-content: space-between; align-items: center; background: #333; padding: 2px 4px; border-radius: 2px; cursor: pointer; user-select: none;";
        
        let textSpan = document.createElement("span");
        textSpan.style.flex = "1";
        textSpan.innerText = `${orig} ➔ ${presets[orig]}`;
        textSpan.title = "Click to autofill";
        textSpan.onclick = () => {
            if (typeof lunPanelElements !== 'undefined') {
                if (lunPanelElements.renameTargetInput) lunPanelElements.renameTargetInput.value = orig;
                if (lunPanelElements.renameValueInput) lunPanelElements.renameValueInput.value = presets[orig];
            }
        };
        
        let delSpan = document.createElement("span");
        delSpan.innerText = "✖";
        delSpan.style.cssText = "color: #ff5555; cursor: pointer; padding: 0 4px; font-weight: bold;";
        delSpan.title = "Delete";
        delSpan.onclick = (e) => {
            e.stopPropagation();
            if (window.spkmodDeleteNamePreset) window.spkmodDeleteNamePreset(orig, "");
        };
        
        row.appendChild(textSpan);
        row.appendChild(delSpan);
        
        row.onmouseenter = () => row.style.background = "#444";
        row.onmouseleave = () => row.style.background = "#333";
        
        lunPanelElements.presetList.appendChild(row);
    }
};

window.spkmodSaveNamePreset = function(origName, newName) {
    if (!origName || !newName) {
        if (typeof chatLog !== 'undefined') chatLog(typeof t !== 'undefined' ? t("presetNeedBoth") || "Need both Original and New name!" : "Need both names!");
        return;
    }
    let presets = JSON.parse(localStorage.getItem('spkmod-name-presets') || '{}');
    presets[origName.toLowerCase().trim()] = newName;
    localStorage.setItem('spkmod-name-presets', JSON.stringify(presets));
    if (typeof chatLog !== 'undefined') chatLog(`Saved name preset: ${origName} -> ${newName}`);
    if (window.spkmodUpdatePresetListUI) window.spkmodUpdatePresetListUI();
};

window.spkmodDeleteNamePreset = function(origName, newName) {
    let presets = JSON.parse(localStorage.getItem('spkmod-name-presets') || '{}');
    let deleted = false;
    
    if (origName && presets[origName.toLowerCase().trim()]) {
        delete presets[origName.toLowerCase().trim()];
        deleted = true;
    }
    
    if (!deleted && newName) {
        let lowerNew = newName.toLowerCase().trim();
        for (let k in presets) {
            if (presets[k].toLowerCase().trim() === lowerNew) {
                delete presets[k];
                deleted = true;
            }
        }
    }
    
    if (deleted) {
        localStorage.setItem('spkmod-name-presets', JSON.stringify(presets));
        if (typeof chatLog !== 'undefined') chatLog(`Deleted name preset.`);
        if (window.spkmodUpdatePresetListUI) window.spkmodUpdatePresetListUI();
    } else {
        if (typeof chatLog !== 'undefined') chatLog(`No preset found to delete.`);
    }
};

window.spkmodApplyNamePresets = function() {
    let presets = JSON.parse(localStorage.getItem('spkmod-name-presets') || '{}');
    let keys = Object.keys(presets);
    if (keys.length === 0) {
        if (typeof chatLog !== 'undefined') chatLog("No name presets saved!");
        return;
    }
    
    let count = 0;
    for (let orig of keys) {
        window.spkmodRenamePlayer(orig, presets[orig]);
        count++;
    }
    if (typeof chatLog !== 'undefined') chatLog(`Applied ${count} name presets.`);
};

// ==========================================
// Local Avatar Custom Dye & Special FX Engine
// ==========================================
window.spkmodAvatarColorMode = window.spkmodAvatarColorMode || "none"; // "color", "rainbow", "shadow", "none"
window.spkmodAvatarColorHex = window.spkmodAvatarColorHex || "#ffffff";
window.spkmodAvatarColorScope = window.spkmodAvatarColorScope || "all"; // "all" or "body"
window.spkmodAvatarDroppingActive = Boolean(window.spkmodAvatarDroppingActive);
window.spkmodAvatarHeartDropActive = Boolean(window.spkmodAvatarHeartDropActive);
window.__spkmodRainbowAnimId = null;

// Registry of pristine base materials snapshot (to prevent shared FBX template pollution)
window.__spkmodBasePristineMaterials = window.__spkmodBasePristineMaterials || new Map();
window.spkmodActiveDyedMaterials = window.spkmodActiveDyedMaterials || new Map();

// Safely ensure Material.prototype has a resilient userData getter/setter to prevent OutlineEffect crashes
function spkmodEnsureMaterialPrototypeSafety(sampleMat) {
	if (!sampleMat) return;
	try {
		const targetMat = Array.isArray(sampleMat) ? sampleMat.find(Boolean) : sampleMat;
		if (!targetMat) return;
		let proto = Object.getPrototypeOf(targetMat);
		let baseProto = null;
		while (proto && proto !== Object.prototype) {
			baseProto = proto;
			proto = Object.getPrototypeOf(proto);
		}
		if (baseProto && !baseProto.__spkmodUserDataHooked) {
			baseProto.__spkmodUserDataHooked = true;
			Object.defineProperty(baseProto, 'userData', {
				get() {
					if (!this.__spkmodUserData) this.__spkmodUserData = {};
					return this.__spkmodUserData;
				},
				set(val) {
					this.__spkmodUserData = (val && typeof val === 'object') ? val : {};
				},
				configurable: true,
				enumerable: true
			});
			window.__spkmodMaterialSafetyHooked = true;
		}
	} catch (_) {}
}
window.spkmodEnsureMaterialPrototypeSafety = spkmodEnsureMaterialPrototypeSafety;

function spkmodIsOutlineMaterial(mat) {
	if (!mat) return false;
	const arr = Array.isArray(mat) ? mat : [mat];
	return arr.some(m => m && (m.type === 'OutlineEffect' || m.name === 'OutlineEffect'));
}

function spkmodCloneMaterialSafely(mat) {
	if (!mat) return mat;
	if (Array.isArray(mat)) {
		return mat.map(m => spkmodCloneMaterialSafely(m) || m);
	}
	if (typeof mat !== 'object' || typeof mat.clone !== 'function') {
		return mat; // Non-cloneable or custom material, keep reference safely
	}
	if (mat.type === 'OutlineEffect' || mat.name === 'OutlineEffect') {
		return null; // Do not clone temporary OutlineEffect materials
	}
	spkmodEnsureMaterialPrototypeSafety(mat);
	try {
		const cloned = mat.clone();
		if (cloned) {
			if (!cloned.userData) cloned.userData = {};
			if (!mat.userData) mat.userData = {};
			if (mat.userData.outlineParameters) {
				try {
					cloned.userData.outlineParameters = Object.assign({}, mat.userData.outlineParameters);
				} catch (_) {}
			}
			return cloned;
		}
	} catch (_) {}
	return mat;
}

function spkmodEnsurePristineMaterials() {
	if (typeof gameState === 'undefined' || !gameState || !gameState.localAvatar || !gameState.localAvatar.root) return;
	gameState.localAvatar.root.traverse(child => {
		if (child.isMesh && child.material && !child.userData.__spkmodClonedMat) {
			if (spkmodIsOutlineMaterial(child.material)) return;
			spkmodEnsureMaterialPrototypeSafety(child.material);
			const mats = Array.isArray(child.material) ? child.material : [child.material];
			for (const m of mats) if (m && !m.userData) m.userData = {};
			if (!window.__spkmodBasePristineMaterials.has(child.name)) {
				window.__spkmodBasePristineMaterials.set(child.name, mats.map(m => spkmodCloneMaterialSafely(m) || m));
			}
		}
	});
}

function spkmodSetFbxMaterialsPristine(isPristine) {
	if (typeof gameState === 'undefined' || !gameState || !gameState.localAvatar || !gameState.localAvatar.root) return;
	gameState.localAvatar.root.traverse(child => {
		if (!child.isMesh) return;
		if (isPristine) {
			if (child.userData.__spkmodOrigMat) {
				child.material = child.userData.__spkmodOrigMat;
			} else if (child.userData.__spkmodBadAppleOrigMat) {
				child.material = child.userData.__spkmodBadAppleOrigMat;
			} else if (window.__spkmodBasePristineMaterials.has(child.name)) {
				const mats = window.__spkmodBasePristineMaterials.get(child.name);
				child.material = Array.isArray(child.material) ? mats.map(m => spkmodCloneMaterialSafely(m) || m) : (spkmodCloneMaterialSafely(mats[0]) || mats[0]);
			}
		} else {
			if (window.spkmodActiveDyedMaterials.has(child)) {
				child.material = window.spkmodActiveDyedMaterials.get(child);
			}
		}
		if (child.material) {
			const mats = Array.isArray(child.material) ? child.material : [child.material];
			for (const m of mats) if (m && !m.userData) m.userData = {};
		}
	});
}

window.spkmodSanitizeRemotePlayers = function() {
	if (window.spkmodAvatarColorMode === "rainbow_all" || 
	    window.spkmodAvatarColorMode === "rainbow_random" || 
	    window.spkmodAvatarColorMode === "bad_apple") return;
	if (typeof gameState === 'undefined' || !gameState || !gameState.remotePlayers || !gameState.remotePlayers.remotePlayers) return;
	for (const rp of gameState.remotePlayers.remotePlayers.values()) {
		if (!rp) continue;
		delete rp.__spkmodRainbowOffset;
		if (!rp.avatar || !rp.avatar.root) continue;
		rp.avatar.root.traverse(child => {
			if (!child.isMesh) return;
			if (child.userData.__spkmodClonedMat || child.userData.__spkmodOrigMat) {
				if (child.userData.__spkmodOrigMat) {
					const orig = child.userData.__spkmodOrigMat;
					const current = child.material;
					child.material = orig;
					if (current && current !== orig) {
						const arr = Array.isArray(current) ? current : [current];
						const origArr = Array.isArray(orig) ? orig : [orig];
						for (const c of arr) {
							if (c && !origArr.includes(c) && typeof c.dispose === 'function') {
								try { c.dispose(); } catch (_) {}
							}
						}
					}
				}
				delete child.userData.__spkmodClonedMat;
				delete child.userData.__spkmodOrigMat;
			}
			if (child.material) {
				const mats = Array.isArray(child.material) ? child.material : [child.material];
				for (const m of mats) if (m && !m.userData) m.userData = {};
			}
		});
	}
};

window.hookRemotePlayerRebuildIsolation = function() {
	if (typeof gameState === 'undefined' || !gameState || !gameState.remotePlayers) return;
	if (typeof gameState.remotePlayers.rebuildAvatar !== 'function') return;
	if (gameState.remotePlayers.__spkmodRebuildIsolated) return;
	gameState.remotePlayers.__spkmodRebuildIsolated = true;

	const origRebuild = gameState.remotePlayers.rebuildAvatar.bind(gameState.remotePlayers);
	gameState.remotePlayers.rebuildAvatar = function(id) {
		if (window.spkmodAvatarColorMode && window.spkmodAvatarColorMode !== "none") {
			spkmodSetFbxMaterialsPristine(true);
			try {
				return origRebuild(id);
			} finally {
				Promise.resolve().then(() => {
					spkmodSetFbxMaterialsPristine(false);
					if (window.spkmodAvatarColorMode === "bad_apple") {
						window.spkmodApplyBadAppleMode();
					} else if (window.spkmodAvatarColorMode !== "rainbow_all" && window.spkmodAvatarColorMode !== "rainbow_random") {
						window.spkmodSanitizeRemotePlayers();
					}
				});
			}
		}
		return origRebuild(id);
	};
};

window.spkmodSetAvatarColorScope = function(scope) {
	window.spkmodAvatarColorScope = scope === "body" ? "body" : "all";
	if (typeof chatLog === 'function') {
		chatLog(`[FX] Color scope set to: ${window.spkmodAvatarColorScope === "body" ? "Outfit/Body Only" : "Full Avatar"}`);
	}
	// Re-apply current mode if active
	if (window.spkmodAvatarColorMode === "color" && window.spkmodAvatarColorHex) {
		window.spkmodApplyAvatarColor(window.spkmodAvatarColorHex);
	} else if (window.spkmodAvatarColorMode === "rainbow") {
		window.spkmodStartRainbowWave(false);
	} else if (window.spkmodAvatarColorMode === "rainbow_all") {
		window.spkmodStartRainbowWave(true);
	} else if (window.spkmodAvatarColorMode === "rainbow_random") {
		window.spkmodStartRainbowWave("random");
	} else if (window.spkmodAvatarColorMode === "shadow") {
		window.spkmodApplyShadowMode();
	} else if (window.spkmodAvatarColorMode === "bad_apple") {
		window.spkmodApplyBadAppleMode();
	}
	if (typeof updateLocalEditsUI === 'function') updateLocalEditsUI();
};

window.spkmodApplyAvatarColor = function(hexColor, allowToggle = false) {
	if (typeof gameState === 'undefined' || !gameState || !gameState.localAvatar) {
		if (typeof chatLog === 'function') chatLog("[FX] Game avatar is not loaded yet.");
		return;
	}

	if (allowToggle && window.spkmodAvatarColorMode === "color" && (window.spkmodAvatarColorHex || '').toLowerCase() === (hexColor || '').toLowerCase()) {
		window.spkmodResetAvatarColors();
		return;
	}

	window.hookRemotePlayerRebuildIsolation();
	spkmodEnsurePristineMaterials();

	if (window.__spkmodRainbowAnimId) {
		cancelAnimationFrame(window.__spkmodRainbowAnimId);
		window.__spkmodRainbowAnimId = null;
	}

	window.spkmodAvatarColorMode = "color";
	window.spkmodAvatarColorHex = hexColor || "#ffffff";
	window.spkmodActiveDyedMaterials.clear();

	const root = gameState.localAvatar.root;
	if (!root) return;

	root.traverse(child => {
		if (!child.isMesh) return;
		if (spkmodIsOutlineMaterial(child.material)) return;
		spkmodEnsureMaterialPrototypeSafety(child.material);
		const mats = Array.isArray(child.material) ? child.material : [child.material];
		for (const m of mats) if (m && !m.userData) m.userData = {};
		
		const matName = (mats[0]?.name || "").toLowerCase();
		const meshName = (child.name || "").toLowerCase();
		if (window.spkmodAvatarColorScope === "body") {
			const isBody = matName.includes("body") || meshName.includes("body") || matName.includes("costume");
			if (!isBody) {
				// Restore if it was previously tinted
				if (child.userData.__spkmodOrigMat) {
					child.material = child.userData.__spkmodOrigMat;
					delete child.userData.__spkmodOrigMat;
					delete child.userData.__spkmodClonedMat;
				}
				return;
			}
		}

		if (!child.userData.__spkmodOrigMat) {
			child.userData.__spkmodOrigMat = child.material;
		}

		if (!child.userData.__spkmodClonedMat) {
			child.material = Array.isArray(child.material) 
				? child.material.map(m => spkmodCloneMaterialSafely(m) || m) 
				: (spkmodCloneMaterialSafely(child.material) || child.material);
			child.userData.__spkmodClonedMat = true;
		}

		const currentMats = Array.isArray(child.material) ? child.material : [child.material];
		for (const m of currentMats) {
			if (m && m.color && typeof m.color.set === 'function') {
				m.color.set(hexColor);
			}
			if (m && m.emissive && typeof m.emissive.set === 'function') {
				m.emissive.set(hexColor).multiplyScalar(0.18);
			}
		}
		window.spkmodActiveDyedMaterials.set(child, child.material);
	});

	window.spkmodSanitizeRemotePlayers();
	if (typeof chatLog === 'function') chatLog(`[FX] Applied color dye: ${hexColor}`);
	if (typeof updateLocalEditsUI === 'function') updateLocalEditsUI();
};

window.spkmodRainbowSpeed = (function() {
	try {
		if (window.localStorage) {
			const s = parseFloat(localStorage.getItem("spkmod-rainbow-speed"));
			if (!isNaN(s) && s > 0) return s;
		}
	} catch(_) {}
	return 1.0;
})();

window.spkmodStartRainbowWave = function(targetMode, customSpeed, allowToggle = false) {
	if (typeof gameState === 'undefined' || !gameState || !gameState.localAvatar) {
		if (typeof chatLog === 'function') chatLog("[FX] Game avatar is not loaded yet.");
		return;
	}

	if (typeof customSpeed === 'number' && customSpeed > 0) {
		window.spkmodRainbowSpeed = customSpeed;
		if (window.localStorage) localStorage.setItem("spkmod-rainbow-speed", customSpeed);
	}

	window.hookRemotePlayerRebuildIsolation();
	spkmodEnsurePristineMaterials();

	if (window.__spkmodRainbowAnimId) {
		cancelAnimationFrame(window.__spkmodRainbowAnimId);
		window.__spkmodRainbowAnimId = null;
	}

	const isRandom = targetMode === "random" || targetMode === "rand";
	const isAll = !isRandom && (targetMode === true || targetMode === "all");
	const targetModeName = isRandom ? "rainbow_random" : (isAll ? "rainbow_all" : "rainbow");

	if (allowToggle && window.spkmodAvatarColorMode === targetModeName) {
		window.spkmodResetAvatarColors();
		return;
	}

	window.spkmodAvatarColorMode = targetModeName;
	window.spkmodActiveDyedMaterials.clear();

	if (isRandom) {
		window.__spkmodLocalRainbowOffset = Math.random();
		if (gameState && gameState.remotePlayers && gameState.remotePlayers.remotePlayers) {
			for (const rp of gameState.remotePlayers.remotePlayers.values()) {
				if (rp) rp.__spkmodRainbowOffset = Math.random();
			}
		}
	} else {
		delete window.__spkmodLocalRainbowOffset;
		if (gameState && gameState.remotePlayers && gameState.remotePlayers.remotePlayers) {
			for (const rp of gameState.remotePlayers.remotePlayers.values()) {
				if (rp) delete rp.__spkmodRainbowOffset;
			}
		}
	}

	const root = gameState.localAvatar.root;
	if (root) {
		root.traverse(child => {
			if (!child.isMesh || !child.material) return;
			if (spkmodIsOutlineMaterial(child.material)) return;
			spkmodEnsureMaterialPrototypeSafety(child.material);
			const mats = Array.isArray(child.material) ? child.material : [child.material];
			for (const m of mats) if (m && !m.userData) m.userData = {};
			const matName = (mats[0]?.name || "").toLowerCase();
			const meshName = (child.name || "").toLowerCase();
			if (window.spkmodAvatarColorScope === "body") {
				const isBody = matName.includes("body") || meshName.includes("body") || matName.includes("costume");
				if (!isBody) {
					if (child.userData.__spkmodOrigMat) {
						child.material = child.userData.__spkmodOrigMat;
						delete child.userData.__spkmodOrigMat;
						delete child.userData.__spkmodClonedMat;
					}
					return;
				}
			}
			if (!child.userData.__spkmodOrigMat) child.userData.__spkmodOrigMat = child.material;
			if (!child.userData.__spkmodClonedMat) {
				child.material = Array.isArray(child.material) 
					? child.material.map(m => spkmodCloneMaterialSafely(m) || m) 
					: (spkmodCloneMaterialSafely(child.material) || child.material);
				child.userData.__spkmodClonedMat = true;
			}
			window.spkmodActiveDyedMaterials.set(child, child.material);
		});
	}

	if (!isAll && !isRandom) {
		window.spkmodSanitizeRemotePlayers();
	}

	window.spkmodRainbowLastTime = performance.now();
	function rainbowLoop() {
		if (window.spkmodAvatarColorMode !== "rainbow" && 
			window.spkmodAvatarColorMode !== "rainbow_all" && 
			window.spkmodAvatarColorMode !== "rainbow_random") return;
		const now = performance.now();
		const dt = Math.min((now - (window.spkmodRainbowLastTime || now)) / 1000, 0.1);
		window.spkmodRainbowLastTime = now;
		const speed = typeof window.spkmodRainbowSpeed === 'number' ? window.spkmodRainbowSpeed : 1.0;
		window.spkmodRainbowPhase = ((window.spkmodRainbowPhase || 0) + dt * 0.6 * speed) % 1.0;

		const isRand = window.spkmodAvatarColorMode === "rainbow_random";
		const localHue = isRand
			? ((window.spkmodRainbowPhase + (window.__spkmodLocalRainbowOffset || 0)) % 1.0)
			: window.spkmodRainbowPhase;

		// 1. Local avatar
		if (gameState && gameState.localAvatar && gameState.localAvatar.root) {
			gameState.localAvatar.root.traverse(child => {
				if (!child.isMesh || !child.material || !child.userData.__spkmodClonedMat) return;
				if (spkmodIsOutlineMaterial(child.material)) return;
				const currentMats = Array.isArray(child.material) ? child.material : [child.material];
				for (const m of currentMats) {
					if (m && m.color && typeof m.color.setHSL === 'function') {
						m.color.setHSL(localHue, 1.0, 0.65);
					}
					if (m && m.emissive && typeof m.emissive.setHSL === 'function') {
						m.emissive.setHSL(localHue, 1.0, 0.25);
					}
				}
			});
		}

		// 2. Remote avatars if rainbow_all or rainbow_random
		if ((window.spkmodAvatarColorMode === "rainbow_all" || isRand) && gameState && gameState.remotePlayers && gameState.remotePlayers.remotePlayers) {
			for (const rp of gameState.remotePlayers.remotePlayers.values()) {
				if (!rp || !rp.avatar || !rp.avatar.root) continue;
				if (isRand && typeof rp.__spkmodRainbowOffset !== 'number') {
					rp.__spkmodRainbowOffset = Math.random();
				}
				const rpHue = isRand
					? ((window.spkmodRainbowPhase + rp.__spkmodRainbowOffset) % 1.0)
					: window.spkmodRainbowPhase;

				rp.avatar.root.traverse(child => {
					if (!child.isMesh || !child.material) return;
					if (spkmodIsOutlineMaterial(child.material)) return;
					spkmodEnsureMaterialPrototypeSafety(child.material);
					if (!child.userData.__spkmodClonedMat) {
						if (!child.userData.__spkmodOrigMat) child.userData.__spkmodOrigMat = child.material;
						child.material = Array.isArray(child.material) 
							? child.material.map(m => spkmodCloneMaterialSafely(m) || m) 
							: (spkmodCloneMaterialSafely(child.material) || child.material);
						child.userData.__spkmodClonedMat = true;
					}
					const currentMats = Array.isArray(child.material) ? child.material : [child.material];
					for (const m of currentMats) {
						if (m && m.color && typeof m.color.setHSL === 'function') {
							m.color.setHSL(rpHue, 1.0, 0.65);
						}
						if (m && m.emissive && typeof m.emissive.setHSL === 'function') {
							m.emissive.setHSL(rpHue, 1.0, 0.25);
						}
					}
				});
			}
		}

		window.__spkmodRainbowAnimId = requestAnimationFrame(rainbowLoop);
	}
	window.__spkmodRainbowAnimId = requestAnimationFrame(rainbowLoop);
	if (typeof chatLog === 'function') {
		const spd = typeof window.spkmodRainbowSpeed === 'number' ? window.spkmodRainbowSpeed.toFixed(1) : "1.0";
		if (isRandom) {
			chatLog(`[FX] 🔀 Random Rainbow activated! (${spd}x)`);
		} else if (isAll) {
			chatLog(`[FX] 🌟 Rainbow ALL activated! (${spd}x)`);
		} else {
			chatLog(`[FX] 🌈 Rainbow Wave activated! (${spd}x)`);
		}
	}
	if (typeof updateLocalEditsUI === 'function') updateLocalEditsUI();
};

window.spkmodApplyShadowMode = function(allowToggle = false) {
	if (typeof gameState === 'undefined' || !gameState || !gameState.localAvatar) {
		if (typeof chatLog === 'function') chatLog("[FX] Game avatar is not loaded yet.");
		return;
	}

	if (allowToggle && window.spkmodAvatarColorMode === "shadow") {
		window.spkmodResetAvatarColors();
		return;
	}

	window.hookRemotePlayerRebuildIsolation();
	spkmodEnsurePristineMaterials();

	if (window.__spkmodRainbowAnimId) {
		cancelAnimationFrame(window.__spkmodRainbowAnimId);
		window.__spkmodRainbowAnimId = null;
	}

	window.spkmodAvatarColorMode = "shadow";
	window.spkmodActiveDyedMaterials.clear();

	const root = gameState.localAvatar.root;
	if (!root) return;

	root.traverse(child => {
		if (!child.isMesh || !child.material) return;
		if (spkmodIsOutlineMaterial(child.material)) return;
		spkmodEnsureMaterialPrototypeSafety(child.material);
		const mats = Array.isArray(child.material) ? child.material : [child.material];
		for (const m of mats) if (m && !m.userData) m.userData = {};

		if (!child.userData.__spkmodOrigMat) child.userData.__spkmodOrigMat = child.material;
		if (!child.userData.__spkmodClonedMat) {
			child.material = Array.isArray(child.material) 
				? child.material.map(m => spkmodCloneMaterialSafely(m) || m) 
				: (spkmodCloneMaterialSafely(child.material) || child.material);
			child.userData.__spkmodClonedMat = true;
		}

		const currentMats = Array.isArray(child.material) ? child.material : [child.material];
		for (const m of currentMats) {
			if (m && m.color && typeof m.color.setHex === 'function') {
				m.color.setHex(0x0a0a0a);
			}
			if (m && m.emissive && typeof m.emissive.setHex === 'function') {
				m.emissive.setHex(0x1a0628); // Subtle dark eldritch purple aura
			}
			if (m && m.roughness !== undefined) m.roughness = 0.95;
		}
		window.spkmodActiveDyedMaterials.set(child, child.material);
	});

	window.spkmodSanitizeRemotePlayers();
	if (typeof chatLog === 'function') chatLog("[FX] 👤 Void Shadow Mode activated!");
	if (typeof updateLocalEditsUI === 'function') updateLocalEditsUI();
};

window.spkmodApplyBadAppleMode = function(allowToggle = false) {
	if (typeof gameState === 'undefined' || !gameState || !gameState.scene) {
		if (typeof chatLog === 'function') chatLog("[FX] Game scene is not loaded yet.");
		return;
	}

	if (allowToggle && window.spkmodAvatarColorMode === "bad_apple") {
		window.spkmodResetAvatarColors();
		return;
	}

	const wasAlreadyActive = window.spkmodAvatarColorMode === "bad_apple";

	window.hookRemotePlayerRebuildIsolation();
	spkmodEnsurePristineMaterials();

	if (window.__spkmodRainbowAnimId) {
		cancelAnimationFrame(window.__spkmodRainbowAnimId);
		window.__spkmodRainbowAnimId = null;
	}

	window.spkmodAvatarColorMode = "bad_apple";
	window.spkmodActiveDyedMaterials.clear();

	const scene = gameState.scene;

	// 1. Scene Background, Fog & Renderer Clear Color
	if (scene.__spkmodBadAppleOrigBg === undefined) {
		scene.__spkmodBadAppleOrigBg = scene.background || null;
	}
	if (scene.__spkmodBadAppleOrigFog === undefined) {
		scene.__spkmodBadAppleOrigFog = scene.fog && scene.fog.color ? scene.fog.color.getHex() : null;
	}
	if (scene.background && typeof scene.background.setHex === 'function') {
		scene.background.setHex(0xffffff);
	} else if (scene.children) {
		const anyMesh = scene.children.find(c => c?.material?.color);
		if (anyMesh && anyMesh.material?.color?.constructor) {
			scene.background = new anyMesh.material.color.constructor(0xffffff);
		}
	}
	if (scene.fog && scene.fog.color && typeof scene.fog.color.setHex === 'function') {
		scene.fog.color.setHex(0xffffff);
	}
	if (gameState.renderer && typeof gameState.renderer.setClearColor === 'function') {
		if (gameState.renderer.__spkmodOrigClearColor === undefined) {
			try {
				const col = scene.background ? new (scene.background.constructor)() : null;
				if (col) {
					gameState.renderer.getClearColor(col);
					gameState.renderer.__spkmodOrigClearColor = col.getHex();
				} else {
					gameState.renderer.__spkmodOrigClearColor = null;
				}
			} catch (_) {
				gameState.renderer.__spkmodOrigClearColor = null;
			}
		}
		try { gameState.renderer.setClearColor(0xffffff, 1); } catch (_) {}
	}

	// Helper to silhouette a mesh into solid black
	const makeMeshSilhouette = (child) => {
		if (!child.isMesh || !child.material) return;
		if (spkmodIsOutlineMaterial(child.material)) return;
		spkmodEnsureMaterialPrototypeSafety(child.material);

		if (child.renderOrder === -1) {
			// Skybox dome / background mesh - make pure white
			const mats = Array.isArray(child.material) ? child.material : [child.material];
			for (const m of mats) {
				if (!m) continue;
				if (m.__spkmodBadAppleOrigMap === undefined) m.__spkmodBadAppleOrigMap = m.map;
				if (m.__spkmodBadAppleOrigColor === undefined && m.color) m.__spkmodBadAppleOrigColor = m.color.getHex();
				m.map = null;
				if (m.color && typeof m.color.setHex === 'function') m.color.setHex(0xffffff);
				m.needsUpdate = true;
			}
			child.visible = true;
			return;
		}

		if (!child.userData.__spkmodBadAppleOrigMat) {
			child.userData.__spkmodBadAppleOrigMat = child.material;
		}
		if (!child.userData.__spkmodBadAppleCloned) {
			child.material = Array.isArray(child.material) 
				? child.material.map(m => spkmodCloneMaterialSafely(m) || m) 
				: (spkmodCloneMaterialSafely(child.material) || child.material);
			child.userData.__spkmodBadAppleCloned = true;
		}

		const currentMats = Array.isArray(child.material) ? child.material : [child.material];
		for (const m of currentMats) {
			if (!m) continue;
			if (!m.userData) m.userData = {};
			if (m.color && typeof m.color.setHex === 'function') {
				m.color.setHex(0x000000);
			}
			if (m.emissive && typeof m.emissive.setHex === 'function') {
				m.emissive.setHex(0x000000);
			}
			m.map = null;
			if (m.roughness !== undefined) m.roughness = 1.0;
			if (m.metalness !== undefined) m.metalness = 0.0;
			m.needsUpdate = true;
		}
		window.spkmodActiveDyedMaterials.set(child, child.material);
	};

	// 2. Apply to entire scene (scenery, ferris wheel, ground, environment)
	scene.traverse(makeMeshSilhouette);

	// 3. Ensure local avatar & all remote avatars are also traversed
	if (gameState.localAvatar && gameState.localAvatar.root) {
		gameState.localAvatar.root.traverse(makeMeshSilhouette);
	}
	if (gameState.remotePlayers && gameState.remotePlayers.remotePlayers) {
		for (const rp of gameState.remotePlayers.remotePlayers.values()) {
			if (rp && rp.avatar && rp.avatar.root) {
				rp.avatar.root.traverse(makeMeshSilhouette);
			}
		}
	}

	if (!wasAlreadyActive && typeof chatLog === 'function') {
		chatLog("[FX] 🍎 Bad Apple Monochrome Mode activated!");
	}
	if (typeof updateLocalEditsUI === 'function') updateLocalEditsUI();
};

window.spkmodToggleBadAppleMode = function() {
	if (window.spkmodAvatarColorMode === "bad_apple") {
		window.spkmodResetAvatarColors();
	} else {
		window.spkmodApplyBadAppleMode();
	}
};

window.spkmodToggleDropping = function(enabled) {
	if (enabled === undefined) {
		window.spkmodAvatarDroppingActive = !window.spkmodAvatarDroppingActive;
	} else {
		window.spkmodAvatarDroppingActive = Boolean(enabled);
	}
	if (typeof chatLog === 'function') {
		chatLog(`[FX] ✨ Dropping Trail: ${window.spkmodAvatarDroppingActive ? "ON" : "OFF"}`);
	}
	if (typeof updateLocalEditsUI === 'function') updateLocalEditsUI();
};

window.spkmodToggleHeartDropping = function(enabled) {
	if (enabled === undefined) {
		window.spkmodAvatarHeartDropActive = !window.spkmodAvatarHeartDropActive;
	} else {
		window.spkmodAvatarHeartDropActive = Boolean(enabled);
	}
	if (typeof chatLog === 'function') {
		chatLog(`[FX] 💖 Heart Dropper: ${window.spkmodAvatarHeartDropActive ? "ON" : "OFF"}`);
	}
	if (typeof updateLocalEditsUI === 'function') updateLocalEditsUI();
};

window.spkmodEmitDropParticle = function() {
	if (typeof gameState === 'undefined' || !gameState || !gameState.playerContainer) return;
	const pos = gameState.playerContainer.position;
	if (!pos) return;

	if (gameState.skillParticles && typeof gameState.skillParticles.emit === 'function') {
		let dropColor = window.spkmodAvatarColorHex || '#ffdd44';
		if (window.spkmodAvatarColorMode === 'rainbow' || window.spkmodAvatarColorMode === 'rainbow_all' || window.spkmodAvatarColorMode === 'rainbow_random') {
			dropColor = `hsl(${Math.round((performance.now() * 0.08) % 360)}, 100%, 65%)`;
		} else if (window.spkmodAvatarColorMode === 'shadow') {
			dropColor = '#8b5cf6';
		}
		try {
			gameState.skillParticles.emit({
				count: 2,
				texture: 'star4',
				color: dropColor,
				speedMinMps: 0.1,
				speedMaxMps: 0.6,
				gravityMps2: 4.2,
				sizeM: 0.26,
				lifeSecMin: 0.5,
				lifeSecMax: 1.0,
				spawnJitterSec: 0.04
			}, {
				x: pos.x + (Math.random() - 0.5) * 0.35,
				y: (pos.y || 0) + 0.75,
				z: pos.z + (Math.random() - 0.5) * 0.35
			});
		} catch (e) {}
	}
};

window.spkmodResetAvatarColors = function() {
	if (window.__spkmodRainbowAnimId) {
		cancelAnimationFrame(window.__spkmodRainbowAnimId);
		window.__spkmodRainbowAnimId = null;
	}
	window.spkmodAvatarColorMode = "none";
	window.spkmodAvatarColorHex = "#ffffff";
	delete window.__spkmodLocalRainbowOffset;
	window.spkmodAvatarDroppingActive = false;
	window.spkmodAvatarHeartDropActive = false;
	if (window.spkmodActiveDyedMaterials) window.spkmodActiveDyedMaterials.clear();

	// 0. Restore Bad Apple scene modifications if active or present
	if (typeof gameState !== 'undefined' && gameState && gameState.scene) {
		const scene = gameState.scene;
		if (scene.__spkmodBadAppleOrigBg !== undefined) {
			scene.background = scene.__spkmodBadAppleOrigBg;
			delete scene.__spkmodBadAppleOrigBg;
		}
		if (scene.fog && scene.__spkmodBadAppleOrigFog !== undefined) {
			if (scene.__spkmodBadAppleOrigFog !== null && scene.fog.color && typeof scene.fog.color.setHex === 'function') {
				scene.fog.color.setHex(scene.__spkmodBadAppleOrigFog);
			}
			delete scene.__spkmodBadAppleOrigFog;
		}
		if (gameState.renderer && gameState.renderer.__spkmodOrigClearColor !== undefined) {
			try {
				if (gameState.renderer.__spkmodOrigClearColor !== null && typeof gameState.renderer.setClearColor === 'function') {
					gameState.renderer.setClearColor(gameState.renderer.__spkmodOrigClearColor, 1);
				}
			} catch (_) {}
			delete gameState.renderer.__spkmodOrigClearColor;
		}

		scene.traverse(child => {
			if (!child.isMesh) return;
			if (child.renderOrder === -1 && child.material) {
				const mats = Array.isArray(child.material) ? child.material : [child.material];
				for (const m of mats) {
					if (!m) continue;
					if (m.__spkmodBadAppleOrigMap !== undefined) {
						m.map = m.__spkmodBadAppleOrigMap;
						delete m.__spkmodBadAppleOrigMap;
					}
					if (m.__spkmodBadAppleOrigColor !== undefined && m.color && typeof m.color.setHex === 'function') {
						m.color.setHex(m.__spkmodBadAppleOrigColor);
						delete m.__spkmodBadAppleOrigColor;
					}
					m.needsUpdate = true;
				}
			}
			if (child.userData.__spkmodBadAppleOrigMat) {
				const orig = child.userData.__spkmodBadAppleOrigMat;
				const cloned = child.material;
				child.material = orig;
				delete child.userData.__spkmodBadAppleOrigMat;
				delete child.userData.__spkmodBadAppleCloned;
				if (cloned && cloned !== orig) {
					const arr = Array.isArray(cloned) ? cloned : [cloned];
					const origArr = Array.isArray(orig) ? orig : [orig];
					for (const c of arr) {
						if (c && !origArr.includes(c) && typeof c.dispose === 'function') {
							try { c.dispose(); } catch (_) {}
						}
					}
				}
			}
		});
	}

	// 1. Reset local avatar
	if (typeof gameState !== 'undefined' && gameState && gameState.localAvatar && gameState.localAvatar.root) {
		gameState.localAvatar.root.traverse(child => {
			if (!child.isMesh) return;
			if (child.userData.__spkmodOrigMat) {
				const orig = child.userData.__spkmodOrigMat;
				const cloned = child.material;
				child.material = orig;
				delete child.userData.__spkmodOrigMat;
				delete child.userData.__spkmodClonedMat;
				if (cloned && cloned !== orig) {
					const arr = Array.isArray(cloned) ? cloned : [cloned];
					const origArr = Array.isArray(orig) ? orig : [orig];
					for (const c of arr) {
						if (c && !origArr.includes(c) && typeof c.dispose === 'function') {
							try { c.dispose(); } catch (_) {}
						}
					}
				}
			} else if (window.__spkmodBasePristineMaterials && window.__spkmodBasePristineMaterials.has(child.name)) {
				const prist = window.__spkmodBasePristineMaterials.get(child.name);
				child.material = Array.isArray(child.material) ? prist.map(m => spkmodCloneMaterialSafely(m) || m) : (spkmodCloneMaterialSafely(prist[0]) || prist[0]);
				delete child.userData.__spkmodClonedMat;
			}
			if (child.material) {
				const mats = Array.isArray(child.material) ? child.material : [child.material];
				for (const m of mats) if (m && !m.userData) m.userData = {};
			}
		});
	}

	// 2. Restore all remote players (materials + uniforms)
	if (typeof gameState !== 'undefined' && gameState && gameState.remotePlayers && gameState.remotePlayers.remotePlayers) {
		for (const [id, rp] of gameState.remotePlayers.remotePlayers.entries()) {
			if (typeof gameState.remotePlayers.applySoccerTeam === 'function' && window.spkmodActiveSoccerTeam) {
				try { gameState.remotePlayers.applySoccerTeam(id, 0); } catch(e) {}
			}
			if (rp && rp.avatar && rp.avatar.root) {
				rp.avatar.root.traverse(child => {
					if (!child.isMesh) return;
					if (child.userData.__spkmodOrigMat) {
						const orig = child.userData.__spkmodOrigMat;
						const cloned = child.material;
						child.material = orig;
						delete child.userData.__spkmodOrigMat;
						delete child.userData.__spkmodClonedMat;
						if (cloned && cloned !== orig) {
							const arr = Array.isArray(cloned) ? cloned : [cloned];
							const origArr = Array.isArray(orig) ? orig : [orig];
							for (const c of arr) {
								if (c && !origArr.includes(c) && typeof c.dispose === 'function') {
									try { c.dispose(); } catch (_) {}
								}
							}
						}
					}
					if (child.material) {
						const mats = Array.isArray(child.material) ? child.material : [child.material];
						for (const m of mats) if (m && !m.userData) m.userData = {};
					}
				});
			}
		}
	}
	if (window.spkmodActiveSoccerTeam) {
		window.spkmodActiveSoccerTeam = 0;
		if (typeof gameState.setLocalSoccerTeam === 'function') gameState.setLocalSoccerTeam(0);
	}

	window.spkmodSanitizeRemotePlayers();
	if (typeof window.spkmodTogglePumpkinCartTexture === 'function') {
		window.spkmodTogglePumpkinCartTexture(false);
	}
	if (typeof chatLog === 'function') chatLog("[FX] Reset all avatar custom dyes and effects (Self + Other players).");
	if (typeof updateLocalEditsUI === 'function') updateLocalEditsUI();
};
