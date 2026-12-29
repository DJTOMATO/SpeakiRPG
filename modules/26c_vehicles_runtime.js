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
// 5. LIVE VEHICLE RUNTIME (LOCAL + REMOTE SPAWN, STEALTH HIDE, ANIMATIONS)
// ============================================================================
let _spkmodLocalVehicleEntry = null;
let _spkmodLocalVehicleSeq = 0;
let _spkmodVehicleDidInitialRestore = false;
let _spkmodAutoRestoringVehicle = false;

const _spkmodRemoteVehicleStates = new Map(); // ownerKey -> { vehicleId, colorIdx, playerId, playerName, updatedAtMs }
const _spkmodRemoteVehicleInstances = new Map(); // ownerKey -> entry
const _spkmodRemoteVehicleSeq = new Map();
const _spkmodRemoteVehicleInFlight = new Map();

let _spkmodVehicleLoopRafId = null;
let _spkmodVehicleLoopLastMs = performance.now();
let _spkmodVehicleLastReconcileMs = 0;
let _spkmodVehicleForceSyncNow = false;
let _spkmodVehicleHadBroadcast = false;
let _spkmodVehicleNeedsZoneSync = false;
let _spkmodVehicleLastZoneId = null;
let _spkmodVehicleLastRemoteCount = 0;
let _spkmodVehicleLastObservedLevel = 1;
let _spkmodVehicleKeyHooked = false;
const _spkmodVehicleEmoteLastMs = new Map(); // "local" | ownerKey -> performance.now()
let _spkmodVehicleLocalLastDirectTriggerMs = -Infinity;

window.spkmodHasRemoteVehicle = function(ownerKey) {
	return _spkmodRemoteVehicleInstances.has(String(ownerKey));
};

window.spkmodHasActiveLocalVehicle = function() {
	if (!spkmodIsVehiclesSystemEnabled() || !_spkmodLocalVehicleEntry) return false;
	if (typeof spkmodIsInIsolatedMinigame === "function" && spkmodIsInIsolatedMinigame()) return false;
	return true;
};

function spkmodIsLocalVehicleEmoteBlocked() {
	if (!spkmodIsVehiclesSystemEnabled() || !_spkmodLocalVehicleEntry) return true;
	if (typeof spkmodIsInIsolatedMinigame === "function" && spkmodIsInIsolatedMinigame()) return true;
	if (typeof gameState !== "undefined" && gameState) {
		if (gameState.isDead) return true;
		if (typeof gameState.isObstacleRaceActive === "function" && gameState.isObstacleRaceActive()) return true;
		if (typeof gameState.isLocalOnTrampoline === "function" && gameState.isLocalOnTrampoline()) return true;
	}
	return false;
}

function spkmodPickRandomVehicleEmoteVariant() {
	return Math.random() < 0.5;
}

function spkmodFindRemoteVehicleEntryByPlayerId(playerId) {
	if (playerId == null || _spkmodRemoteVehicleInstances.size === 0) return null;
	const targetStr = String(playerId).trim();
	if (!targetStr) return null;
	const direct = _spkmodRemoteVehicleInstances.get(targetStr);
	if (direct) return direct;
	for (const [ownerKey, entry] of _spkmodRemoteVehicleInstances.entries()) {
		if (!entry) continue;
		if (ownerKey === targetStr) return entry;
		if (entry.playerId != null && String(entry.playerId) === targetStr) return entry;
		if (entry.lastRpKey != null && String(entry.lastRpKey) === targetStr) return entry;
		const rp = entry.resolveRp ? entry.resolveRp() : null;
		if (rp && (rp.info?.playerId == playerId || rp.info?.id == playerId)) return entry;
	}
	return null;
}

function spkmodTriggerVehicleEmoteEffect(entry, isLocal, opts = {}) {
	if (!entry || !entry.vehicle) return false;
	const now = performance.now();
	const throttleKey = isLocal ? "local" : String(entry.ownerKey || entry.playerId || "remote");
	if (!opts.ignoreCooldown) {
		const lastMs = _spkmodVehicleEmoteLastMs.get(throttleKey);
		if (lastMs !== undefined && (now - lastMs) < SPKMOD_VEHICLE_EMOTE_COOLDOWN_MS) return false;
	}
	_spkmodVehicleEmoteLastMs.set(throttleKey, now);

	const isSecondary = (opts.secondary === true || opts.secondary === false)
		? opts.secondary
		: spkmodPickRandomVehicleEmoteVariant();
	const gain = isLocal
		? 1
		: spkmodComputeRemoteVehicleAudioGain(opts.container || entry.lastContainer);
	if (gain > 0.001) {
		spkmodPlayVehicleSfx(entry.vehicle, isSecondary, gain);
	}
	if (entry.alertSprite) {
		spkmodTriggerBoxAlert(entry, isSecondary ? "?" : "!");
	}
	return true;
}

function spkmodTriggerLocalVehicleAction(opts = {}) {
	if (spkmodIsLocalVehicleEmoteBlocked()) return false;
	const now = performance.now();
	const triggered = spkmodTriggerVehicleEmoteEffect(_spkmodLocalVehicleEntry, true, {
		secondary: opts.secondary,
		ignoreCooldown: !!opts.ignoreCooldown
	});
	if (!triggered) return false;
	const shouldBroadcast = opts.broadcast !== false;
	if (
		shouldBroadcast &&
		typeof gameState !== "undefined" &&
		gameState &&
		gameState.zoneId !== null &&
		typeof gameState.sendEmoteNow === "function" &&
		(now - _spkmodVehicleLocalLastDirectTriggerMs >= SPKMOD_VEHICLE_EMOTE_COOLDOWN_MS)
	) {
		_spkmodVehicleLocalLastDirectTriggerMs = now;
		const jumpEmoteId = (typeof Emotes !== "undefined" && Emotes && Number.isInteger(Emotes.Jump)) ? Emotes.Jump : 2;
		try {
			gameState.sendEmoteNow(jumpEmoteId, 0);
		} catch (_) {}
	}
	return true;
}

function spkmodEnsureVehicleHandleEmoteHook() {
	try {
		if (typeof gameState === "undefined" || !gameState || typeof gameState.handleEmote !== "function") return;
		if (gameState.__spkmodVehicleHandleEmoteHooked) return;
		gameState.__spkmodVehicleHandleEmoteHooked = true;
		const origHandleEmote = gameState.handleEmote;
		gameState.handleEmote = function(e) {
			try {
				const jumpEmoteId = (typeof Emotes !== "undefined" && Emotes && Number.isInteger(Emotes.Jump)) ? Emotes.Jump : 2;
				if (e && e.emoteId === jumpEmoteId && spkmodIsVehiclesSystemEnabled()) {
					const isLocal = e.playerId === this.myPlayerId;
					if (isLocal) {
						if (!spkmodIsLocalVehicleEmoteBlocked()) {
							const now = performance.now();
							if (now - _spkmodVehicleLocalLastDirectTriggerMs < SPKMOD_VEHICLE_SELF_ECHO_DEDUPE_MS) {
								return;
							}
							spkmodTriggerVehicleEmoteEffect(_spkmodLocalVehicleEntry, true);
							return;
						}
					} else {
						const inMini = (typeof spkmodIsInIsolatedMinigame === "function") ? spkmodIsInIsolatedMinigame() : false;
						if (!inMini && window.spkmodVehicleSettings.showRemoteVehicles !== false) {
							const entry = spkmodFindRemoteVehicleEntryByPlayerId(e.playerId);
							if (entry) {
								const rp = (entry.resolveRp ? entry.resolveRp() : null)
									|| (typeof resolveRemotePlayerById === "function" ? resolveRemotePlayerById(e.playerId) : null);
								if (rp && typeof isSilencedPlayer === "function" && isSilencedPlayer(rp)) {
									return;
								}
								const onRemoteTrampoline = !!(
									(e.jumpStage || 0) > 0 &&
									rp?.container?.position &&
									typeof this.trampolineBounce?.isOnMat === "function" &&
									this.trampolineBounce.isOnMat(rp.container.position.x, rp.container.position.z)
								);
								if (!onRemoteTrampoline) {
									spkmodTriggerVehicleEmoteEffect(entry, false, {
										container: rp?.container || entry.lastContainer
									});
									return;
								}
							}
						}
					}
				}
			} catch (_) {}
			return origHandleEmote.call(this, e);
		};
	} catch (_) {}
}

function spkmodTriggerBoxAlert(entry, symbol = "!") {
	if (!entry || !entry.alertSprite || !window.THREE) return;
	const tex = spkmodGetAlertSpriteTexture(window.THREE, symbol);
	if (tex && entry.alertSprite.material) {
		entry.alertSprite.material.map = tex;
		entry.alertSprite.material.needsUpdate = true;
	}
	entry.alertSprite.visible = true;
	entry.alertStartMs = performance.now();
	entry.alertUntilMs = entry.alertStartMs + 1350;
}

function spkmodExitVehicleMountSit(ctrl) {
	if (!ctrl) return;
	try {
		if (typeof ctrl.exitMountSit === "function") ctrl.exitMountSit();
		else if (typeof ctrl.exitMountPose === "function") ctrl.exitMountPose();
	} catch (_) {}
}

function spkmodApplyVehiclePoseOverride(entry, poseObj, ownerScale) {
	if (!entry || !poseObj || !poseObj.position) return;
	if (entry.vehicle?.hidePlayer) {
		poseObj.position.set(0, 0, 0);
		if (poseObj.rotation && typeof poseObj.rotation.set === "function") poseObj.rotation.set(0, 0, 0);
		return;
	}
	const scale = (ownerScale != null && Number.isFinite(ownerScale)) ? ownerScale : (entry.visualScaleCurrent || 1);
	const y = ((entry.seatOffsetY || 0) + (entry._lastHoverDelta || 0)) * scale;
	poseObj.position.set(0, y, 0);
	if (poseObj.rotation && typeof poseObj.rotation.set === "function") poseObj.rotation.set(0, 0, 0);
}

function spkmodEnsureMountVisualsHook() {
	try {
		const mv = typeof gameState !== "undefined" ? (gameState?.mountVisuals || gameState?.parts?.mounts?.mountVisuals) : null;
		if (!mv || typeof mv.update !== "function") return;
		if (mv.__spkmodVehUpdateHooked) return;
		mv.__spkmodVehUpdateHooked = true;
		const origUpdate = mv.update.bind(mv);
		mv.update = function(dt) {
			const res = origUpdate(dt);
			try {
				if (spkmodIsVehiclesSystemEnabled()) {
					const inMini = (typeof spkmodIsInIsolatedMinigame === "function") ? spkmodIsInIsolatedMinigame() : false;
					if (_spkmodLocalVehicleEntry && !inMini) {
						if (typeof spkmodSetNativeCartVisible === "function") {
							spkmodSetNativeCartVisible(gameState.playerContainer, gameState.myPlayerId, false);
						}
						spkmodApplyVehiclePoseOverride(_spkmodLocalVehicleEntry, gameState.localAvatarPose, _spkmodLocalVehicleEntry.visualScaleCurrent);
					}
					if (_spkmodRemoteVehicleInstances.size > 0) {
						const rMap = gameState.remotePlayers?.remotePlayers;
						for (const entry of _spkmodRemoteVehicleInstances.values()) {
							let rp = (rMap && entry.cachedRp && entry.lastRpKey !== undefined && rMap.get(entry.lastRpKey) === entry.cachedRp)
								? entry.cachedRp
								: null;
							if (!rp && entry.resolveRp) {
								rp = entry.resolveRp();
								entry.cachedRp = rp || null;
							}
							if (rp) {
								if (typeof spkmodSetNativeCartVisible === "function") {
									spkmodSetNativeCartVisible(rp.container, entry.lastRpKey ?? entry.playerId, false);
								}
								if (rp.avatarPose) {
									spkmodApplyVehiclePoseOverride(entry, rp.avatarPose, entry.visualScaleCurrent);
								}
							}
						}
					}
				}
			} catch (_) {}
			return res;
		};
	} catch (_) {}
}

function spkmodRestoreVehicleEntry(entry, isLocal) {
	if (!entry) return;
	if (entry.modelAnimation) {
		entry.modelAnimation.mixer.stopAllAction();
		entry.modelAnimation.mixer.uncacheRoot(entry.modelAnimation.mixer.getRoot());
	}
	if (entry.root) {
		spkmodDisposeVehicleObject(entry.root);
	}
	// Unconditionally restore any avatar hidden by MGS Cardboard Box!
	if (entry.hiddenAvatarRoot) {
		entry.hiddenAvatarRoot.visible = true;
		entry.hiddenAvatarRoot = null;
	}
	if (typeof gameState !== "undefined" && gameState) {
		if (isLocal) {
			if (entry.vehicle?.hidePlayer && gameState.localAvatar?.root && !window.lunFirstPersonActive) {
				gameState.localAvatar.root.visible = true;
			}
			const pc = gameState.playerContainer;
			const myId = gameState.myPlayerId;
			if (typeof spkmodSetNativeCartVisible === "function") {
				spkmodSetNativeCartVisible(pc, myId, true);
			}
			const stillMounted = typeof spkmodHasActiveNativeMount === "function" && spkmodHasActiveNativeMount(pc, myId);
			if (!stillMounted) {
				if (gameState.localAvatarPose?.position) {
					gameState.localAvatarPose.position.set(0, 0, 0);
				}
				if (gameState.localAvatarPose?.rotation && typeof gameState.localAvatarPose.rotation.set === "function") {
					gameState.localAvatarPose.rotation.set(0, 0, 0);
				}
				const ctrl = typeof spkmodGetLocalAnimController === "function"
					? spkmodGetLocalAnimController()
					: (gameState.localAnimationController || gameState.localAvatar?.animationController || null);
				spkmodExitVehicleMountSit(ctrl);
			}
		} else {
			const rp = entry.resolveRp ? entry.resolveRp() : null;
			if (entry.vehicle?.hidePlayer && rp?.avatar?.root) {
				rp.avatar.root.visible = true;
			}
			const container = rp?.container || entry.lastContainer;
			const rpId = entry.lastRpKey ?? entry.playerId;
			if (container) {
				if (typeof spkmodSetNativeCartVisible === "function") {
					spkmodSetNativeCartVisible(container, rpId, true);
				}
				const stillMounted = typeof spkmodHasActiveNativeMount === "function" && spkmodHasActiveNativeMount(container, rpId);
				if (!stillMounted) {
					const posePos = rp?.avatarPose?.position || rp?.avatar?.root?.position || entry.lastPosePos;
					if (posePos) posePos.set(0, 0, 0);
					if (rp?.avatarPose?.rotation && typeof rp.avatarPose.rotation.set === "function") {
						rp.avatarPose.rotation.set(0, 0, 0);
					}
					const ctrl = rp?.avatar?.animationController || rp?.container?.controller || entry.lastCtrl;
					spkmodExitVehicleMountSit(ctrl);
				}
			}
		}
	}
}

function spkmodRemoveLocalVehicle() {
	_spkmodLocalVehicleSeq++;
	if (_spkmodLocalVehicleEntry) {
		spkmodRestoreVehicleEntry(_spkmodLocalVehicleEntry, true);
		_spkmodLocalVehicleEntry = null;
	}
	if (typeof gameState !== "undefined" && gameState?.playerContainer?.children) {
		const ch = gameState.playerContainer.children;
		for (let i = ch.length - 1; i >= 0; i--) {
			if (ch[i] && ch[i].name === "spkmod_local_vehicle") {
				spkmodDisposeVehicleObject(ch[i]);
			}
		}
	}
	window.BurgerCarMode = 0;
}

function spkmodEnsureVehicleKeyHooks() {
	if (_spkmodVehicleKeyHooked) return;
	_spkmodVehicleKeyHooked = true;
	const isTypingTarget = el =>
		el && (el.tagName === "INPUT" || el.tagName === "TEXTAREA" || el.isContentEditable);

	window.addEventListener("keydown", e => {
		if (e.code !== "KeyG" || isTypingTarget(e.target) || spkmodIsLocalVehicleEmoteBlocked()) return;
		e.preventDefault();
		e.stopImmediatePropagation();
		if (!e.repeat) {
			spkmodTriggerLocalVehicleAction({ broadcast: true, secondary: null });
		}
	}, true);

	window.addEventListener("keyup", e => {
		if (e.code !== "KeyG" || isTypingTarget(e.target) || spkmodIsLocalVehicleEmoteBlocked()) return;
		e.preventDefault();
		e.stopImmediatePropagation();
	}, true);
}

async function spkmodSpawnLocalVehicle(vehicleId, colorIdx) {
	if (!spkmodIsVehiclesSystemEnabled()) {
		spkmodRemoveLocalVehicle();
		return false;
	}
	const vehicle = SPKMOD_VEHICLES_BY_ID.get(vehicleId);
	if (!vehicle || !spkmodIsVehicleUnlocked(vehicle)) {
		spkmodRemoveLocalVehicle();
		return false;
	}
	if (typeof gameState === "undefined" || !gameState?.playerContainer) return false;

	spkmodEnsureVehicleKeyHooks();
	spkmodEnsureVehicleHandleEmoteHook();
	if (typeof window.spkmodResetCarsEveryone === "function") {
		window.spkmodResetCarsEveryone(true, false);
	}

	const mySeq = ++_spkmodLocalVehicleSeq;
	const safeColor = spkmodClampVehicleColorIdx(colorIdx);
	const owner = gameState.playerContainer;
	const built = await spkmodCreateVehicleModelInstance(vehicle, safeColor,
		() => mySeq === _spkmodLocalVehicleSeq && gameState.playerContainer === owner && window.spkmodVehicleSettings.equippedId === vehicle.id);
	if (!built || mySeq !== _spkmodLocalVehicleSeq || !spkmodIsVehiclesSystemEnabled() || window.spkmodVehicleSettings.equippedId !== vehicle.id) {
		if (built && built.root) spkmodDisposeVehicleObject(built.root);
		return false;
	}

	if (_spkmodLocalVehicleEntry) {
		spkmodRestoreVehicleEntry(_spkmodLocalVehicleEntry, true);
		_spkmodLocalVehicleEntry = null;
	}
	if (gameState.playerContainer.children) {
		for (let i = gameState.playerContainer.children.length - 1; i >= 0; i--) {
			if (gameState.playerContainer.children[i]?.name === "spkmod_local_vehicle") {
				spkmodDisposeVehicleObject(gameState.playerContainer.children[i]);
			}
		}
	}

	built.root.name = "spkmod_local_vehicle";
	gameState.playerContainer.add(built.root);
	window.BurgerCarMode = vehicle.code;
	window.BurgerCarColorIdx = safeColor;

	_spkmodLocalVehicleEntry = Object.assign({
		vehicle,
		colorIdx: safeColor,
		hiddenAvatarRoot: null,
		lastX: gameState.playerContainer.position ? gameState.playerContainer.position.x : 0,
		lastZ: gameState.playerContainer.position ? gameState.playerContainer.position.z : 0,
		lastMoveMs: -Infinity,
		moveBlend: 0,
		walkPhase: 0,
		stealthLift: 0,
		alertStartMs: 0,
		alertUntilMs: 0
	}, built);

	spkmodTickVehicleEntry(_spkmodLocalVehicleEntry, true, gameState.playerContainer, gameState.myPlayerId, gameState.localAvatar?.root || null, gameState.localAvatarPose?.position || null, (typeof spkmodGetLocalAnimController === "function" ? spkmodGetLocalAnimController() : gameState.localAnimationController), 0.016, performance.now());
	spkmodStartVehiclesLoopIfEnabled();
	return true;
}

function spkmodGetVehicleOwnerScale(isLocal, avatarRoot, rp) {
	// Prefer live avatar visual-scale wrapper (children[0] created by game's Giant/Mini Resizer Potion),
	// which automatically respects both size potions and minigame scale suppression.
	const visualChild = avatarRoot?.children?.[0];
	if (visualChild && visualChild.isObject3D && !visualChild.isSprite && !visualChild.isMesh && !visualChild.isBone && visualChild.scale) {
		const sx = visualChild.scale.x;
		const sy = visualChild.scale.y;
		const sz = visualChild.scale.z;
		if (
			Number.isFinite(sx) && sx >= 0.1 && sx <= 10.0 &&
			Math.abs(sx - sy) < 0.005 && Math.abs(sx - sz) < 0.005
		) {
			return sx;
		}
	}
	const gs = typeof gameState !== "undefined" ? gameState : (typeof window !== "undefined" ? window.gameState : null);
	let permille = 1000;
	if (isLocal) {
		if (typeof gs?.myVisualScalePermille === "number" && Number.isFinite(gs.myVisualScalePermille)) {
			permille = gs.myVisualScalePermille;
		}
	} else if (typeof rp?.visualScalePermille === "number" && Number.isFinite(rp.visualScalePermille)) {
		permille = rp.visualScalePermille;
	}
	const clamped = (permille >= 100 && permille <= 10000) ? Math.trunc(permille) : 1000;
	return clamped / 1000;
}

function spkmodTickVehicleEntry(entry, isLocal, container, playerId, avatarRoot, posePos, ctrl, dt, nowMs, rp = null) {
	if (!entry || !container) return;
	if (entry.root.parent !== container) {
		container.add(entry.root);
	}
	if (typeof spkmodSetNativeCartVisible === "function") {
		spkmodSetNativeCartVisible(container, playerId, false);
	}

	// Scale vehicle smoothly to match Giant / Mini Resizer Potion visual scale
	const targetScale = spkmodGetVehicleOwnerScale(isLocal, avatarRoot, rp);
	if (entry.visualScaleCurrent == null || !Number.isFinite(entry.visualScaleCurrent)) {
		entry.visualScaleCurrent = targetScale;
	} else {
		entry.visualScaleCurrent += (targetScale - entry.visualScaleCurrent) * Math.min(1, dt * 12);
	}
	const ownerScale = entry.visualScaleCurrent;
	if (entry.root.scale && typeof entry.root.scale.setScalar === "function") {
		entry.root.scale.setScalar(ownerScale);
	}

	// Calculate horizontal travel speed since last frame with 120ms hysteresis + smooth moveBlend
	// (prevents high-Hz RAF loops from flickering idle/moving on frames skipped by the game's frameLimit)
	let dist = 0;
	if (container.position) {
		const dx = container.position.x - entry.lastX;
		const dz = container.position.z - entry.lastZ;
		dist = Math.hypot(dx, dz);
		if (dist > 0.0001) {
			entry.lastX = container.position.x;
			entry.lastZ = container.position.z;
		}
	}
	const movedThisFrame = dist > 0.0025;
	if (movedThisFrame) {
		entry.lastMoveMs = nowMs;
	}
	const lastMoveMs = typeof entry.lastMoveMs === "number" ? entry.lastMoveMs : -Infinity;
	const isMoving = movedThisFrame || (nowMs >= lastMoveMs && (nowMs - lastMoveMs) < 120);
	const prevBlend = typeof entry.moveBlend === "number" ? entry.moveBlend : 0;
	const rawBlend = prevBlend + ((isMoving ? 1 : 0) - prevBlend) * Math.min(1, dt * (isMoving ? 14 : 9));
	const moveBlend = (!isMoving && rawBlend < 0.001) ? 0 : ((isMoving && rawBlend > 0.999) ? 1 : rawBlend);
	entry.moveBlend = moveBlend;
	if (entry.modelAnimation) {
		const animation = entry.modelAnimation;
		const speed = dt > 0 ? dist / dt / ownerScale : 0;
		const next = (speed > 3 && animation.run) || (isMoving && animation.walk) || animation.idle;
		if (next !== animation.active) {
			animation.active.fadeOut(0.15);
			next.reset().fadeIn(0.15).play();
			animation.active = next;
		}
		animation.mixer.update(Math.min(dt, 0.1));
	}
	const tSec = nowMs * 0.001;

	// Spin wheels proportionally to ground distance covered (scaled by owner size potion)
	if (dist > 0.0001 && entry.wheels && entry.wheels.length > 0) {
		const angle = dist / Math.max(0.05, (entry.wheelRadius || 0.34) * ownerScale);
		for (let i = 0; i < entry.wheels.length; i++) {
			entry.wheels[i].rotation.x += angle;
		}
	}

	// Hover / Bob / Rock / Chug motion (smoothly blended via moveBlend)
	let hoverDelta = 0;
	if (entry.hoverY > 0 || entry.hoverAmp > 0) {
		hoverDelta = Math.sin(tSec * 2.6) * (entry.hoverAmp || 0.08);
		entry.bodyGroup.position.y = (entry.hoverY || 0) + hoverDelta;
		const idlePitch = Math.sin(tSec * 1.4) * 0.025;
		entry.bodyGroup.rotation.x = idlePitch * (1 - moveBlend) + 0.08 * moveBlend;
	} else if (entry.waddleAmp) {
		if (moveBlend > 0.005) entry.walkPhase += dt * 11 * moveBlend;
		const idleRoll = Math.sin(tSec * 2.0) * 0.02;
		entry.bodyGroup.rotation.z = idleRoll * (1 - moveBlend) + Math.sin(entry.walkPhase) * entry.waddleAmp * moveBlend;
		entry.bodyGroup.position.y = Math.abs(Math.sin(entry.walkPhase)) * 0.06 * moveBlend;
	} else if (entry.rockAmp) {
		if (moveBlend > 0.005) entry.walkPhase += dt * 12 * moveBlend;
		const idleRock = Math.sin(tSec * 2.5) * 0.04;
		entry.bodyGroup.rotation.x = idleRock * (1 - moveBlend) + Math.sin(entry.walkPhase) * entry.rockAmp * moveBlend;
	} else if (entry.chugAmp) {
		if (moveBlend > 0.005) entry.walkPhase += dt * 14 * moveBlend;
		entry.bodyGroup.position.y = Math.abs(Math.sin(entry.walkPhase)) * entry.chugAmp * moveBlend;
		entry.bodyGroup.rotation.z = Math.sin(entry.walkPhase * 0.5) * 0.035 * moveBlend;
	} else if (entry.hopAmp && !entry.vehicle.hidePlayer) {
		if (moveBlend > 0.005) entry.walkPhase += dt * 9 * moveBlend;
		hoverDelta = Math.abs(Math.sin(entry.walkPhase)) * entry.hopAmp * moveBlend;
		entry.bodyGroup.position.y = hoverDelta;
		entry.bodyGroup.rotation.x = Math.cos(entry.walkPhase) * 0.10 * moveBlend;
	}

	entry._lastHoverDelta = hoverDelta;

	// Stealth MGS Cardboard Box mode vs Ui-Fi Frog hop vs normal mount vehicle
	if (entry.vehicle.hidePlayer) {
		if (avatarRoot) {
			if (entry.hiddenAvatarRoot && entry.hiddenAvatarRoot !== avatarRoot) {
				entry.hiddenAvatarRoot.visible = true;
			}
			entry.hiddenAvatarRoot = avatarRoot;
			if (avatarRoot.visible !== false) avatarRoot.visible = false;
		}
		if (posePos && posePos.y !== 0) posePos.set(0, 0, 0);
		if (ctrl && ctrl.mountSitPlaying) {
			spkmodExitVehicleMountSit(ctrl);
		}

		if (entry.modelAnimation) {
			entry.stealthLift = 0;
			entry.bodyGroup.position.y = 0;
		} else if (entry.vehicle.id === "urorong") {
			entry.stealthLift = 0;
			entry.walkPhase += dt * (2.6 + moveBlend * 4.4);
			entry.bodyGroup.position.y = Math.abs(Math.sin(entry.walkPhase)) * 0.008 * moveBlend;
			entry.bodyGroup.rotation.z = Math.sin(entry.walkPhase) * 0.018 * moveBlend;
			entry.bodyGroup.rotation.x = 0;
		} else if (entry.isUifiFrog) {
			// Dedicated smooth frog hop: grounded pause + soft C1-continuous arch, ZERO diagonal box-waddle!
			entry.stealthLift = 0;
			if (moveBlend > 0.005) {
				entry.walkPhase += dt * 7.2 * Math.max(0.35, moveBlend);
			}
			const s = Math.sin(entry.walkPhase);
			const air = s > 0 ? Math.pow(s, 1.35) : 0;
			const ground = s < 0 ? -s : 0;
			entry._uifiAir = air;
			entry._uifiGround = ground;
			entry.bodyGroup.position.y = air * (entry.hopAmp || 0.14) * moveBlend;
			entry.bodyGroup.rotation.z = 0;
			entry.bodyGroup.rotation.x = (s > 0 ? -Math.sin(entry.walkPhase * 2) * 0.04 : 0) * moveBlend;
		} else {
			const targetLift = isMoving ? 0.14 : 0;
			entry.stealthLift += (targetLift - entry.stealthLift) * Math.min(1, dt * 16);
			if (moveBlend > 0.005) entry.walkPhase += dt * 13 * moveBlend;
			const hop = Math.abs(Math.sin(entry.walkPhase)) * (entry.hopAmp || 0.04) * moveBlend;
			entry.bodyGroup.position.y = entry.stealthLift + hop;
			entry.bodyGroup.rotation.z = Math.sin(entry.walkPhase) * 0.075 * moveBlend;
			entry.bodyGroup.rotation.x = Math.sin(entry.walkPhase * 2) * 0.03 * moveBlend;

			const showFeet = entry.stealthLift > 0.02;
			if (entry.leftFoot && entry.rightFoot) {
				entry.leftFoot.visible = showFeet;
				entry.rightFoot.visible = showFeet;
				if (showFeet) {
					const stride = Math.sin(entry.walkPhase) * 0.16 * moveBlend;
					entry.leftFoot.position.z = stride;
					entry.rightFoot.position.z = -stride;
					entry.leftFoot.position.y = 0.08 + Math.max(0, Math.cos(entry.walkPhase)) * 0.05 * moveBlend;
					entry.rightFoot.position.y = 0.08 + Math.max(0, -Math.cos(entry.walkPhase)) * 0.05 * moveBlend;
				}
			}
		}
	} else {
		if (entry.hiddenAvatarRoot) {
			entry.hiddenAvatarRoot.visible = true;
			entry.hiddenAvatarRoot = null;
		}
		if (posePos) {
			posePos.set(0, ((entry.seatOffsetY || 0) + hoverDelta) * ownerScale, 0);
		}
		const poseObj = isLocal
			? (typeof gameState !== "undefined" ? gameState?.localAvatarPose : null)
			: (rp?.avatarPose || null);
		if (poseObj?.rotation && typeof poseObj.rotation.set === "function") {
			poseObj.rotation.set(0, 0, 0);
		}
		if (entry.vehicle.pose === "sit") {
			if (ctrl && !ctrl.mountSitPlaying && typeof ctrl.enterMountPose === "function") {
				try { ctrl.enterMountPose("sit"); } catch (_) {}
			}
		} else if (entry.vehicle.pose === "stand") {
			if (ctrl && ctrl.mountSitPlaying) {
				spkmodExitVehicleMountSit(ctrl);
			}
		}
	}

	// Animated subparts (police siren lights, UFO disc, heli rotors, mech legs, spinning chairs/Roomba, trash lid, Wi-Fi waves, mochi squish)
	if (entry.animParts && entry.animParts.length > 0) {
		for (let i = 0; i < entry.animParts.length; i++) {
			const p = entry.animParts[i];
			if (!p) continue;
			if (p.type === "siren") {
				const phase = Math.floor(tSec * 7) % 2 === 0;
				if (p.red) p.red.scale.setScalar(phase ? 1.18 : 0.72);
				if (p.blue) p.blue.scale.setScalar(phase ? 0.72 : 1.18);
			} else if (p.type === "spinY" && p.node) {
				p.node.rotation.y = tSec * (p.speed || 2.0);
			} else if (p.type === "spinX" && p.node) {
				p.node.rotation.x = tSec * (p.speed || 16.0);
			} else if (p.type === "spinMoveY" && p.node) {
				p.node.rotation.y += dt * (0.45 + ((p.speed || 5.0) - 0.45) * moveBlend);
			} else if (p.type === "legWalk" && p.node) {
				if (moveBlend > 0.005) p.node.rotation.x = Math.sin(tSec * 10 + (p.side === 1 ? Math.PI : 0)) * 0.48 * moveBlend;
				else p.node.rotation.x *= 0.82;
			} else if (p.type === "lidBounce" && p.node) {
				p.node.position.y = (p.baseY || 1.2) + Math.abs(Math.sin(tSec * 12)) * 0.14 * moveBlend;
				p.node.rotation.z = Math.sin(tSec * 12) * 0.16 * moveBlend;
			} else if (p.type === "pulseScale" && p.node) {
				const s = 1 + Math.sin(tSec * (p.speed || 6)) * (p.amp || 0.12);
				p.node.scale.set(s, 1, s);
			} else if (p.type === "flamePulse" && p.node) {
				const s = (0.72 + 0.43 * moveBlend) + Math.sin(tSec * 22) * 0.25;
				p.node.scale.set(1, s, 1);
			} else if (p.type === "spinZ" && p.node) {
				p.node.rotation.z = tSec * (p.speed || 12.0);
			} else if (p.type === "bobY" && p.node) {
				p.node.position.y = (p.baseY || 0) + Math.sin(tSec * (p.speed || 3.5)) * (p.amp || 0.10);
			} else if (p.type === "rollForward" && p.node) {
				if (dist > 0.0001) {
					p.node.rotation.x += dist / Math.max(0.1, (p.radius || 0.5) * ownerScale);
				}
			} else if (p.type === "urorongSway" && p.node) {
				p.node.rotation.y = Math.sin(tSec * (isMoving ? 7 : 2.6)) * (isMoving ? 0.24 : 0.08);
			} else if (p.type === "wingFlap" && p.node) {
				p.node.rotation.z = (p.baseZ || 0) + Math.sin(tSec * (p.speed || 7.0)) * (p.amp || 0.25) * (p.side || 1);
			} else if (p.type === "wifiWave" && Array.isArray(p.tiers)) {
				// Sequential Wi-Fi signal waves appearing in strict 1 -> 2 -> 3 order (small -> medium -> big)
				const cycle = p.cycleSec || 1.5;
				const phase = ((tSec % cycle) + cycle) % cycle / cycle;
				const thresholds = [0.14, 0.36, 0.58];
				const activeTier = phase >= 0.92 ? 0 : (phase >= thresholds[2] ? 3 : (phase >= thresholds[1] ? 2 : (phase >= thresholds[0] ? 1 : 0)));
				for (let ti = 0; ti < p.tiers.length; ti++) {
					const show = activeTier >= (ti + 1);
					const localElapsed = phase - (thresholds[ti] || 0);
					const pop = (show && localElapsed >= 0 && localElapsed < 0.09)
						? (0.76 + Math.sin((localElapsed / 0.09) * Math.PI) * 0.32 + (localElapsed / 0.09) * 0.24)
						: 1.0;
					const clampedScale = show ? Math.min(1.14, pop) : 1.0;
					const nodes = p.tiers[ti];
					for (let ni = 0; ni < nodes.length; ni++) {
						const nd = nodes[ni];
						if (!nd) continue;
						nd.visible = show;
						if (show && nd.scale && typeof nd.scale.setScalar === "function") {
							nd.scale.setScalar(clampedScale);
						}
					}
				}
			} else if (p.type === "mochiSquish" && p.node && p.node.scale) {
				// Phase-locked soft mochi frog breathing idle + gentle hop stretch/cushion (zero rapid vibration)
				const idleSquish = Math.sin(tSec * 2.4) * 0.025;
				const moveSquish = ((entry._uifiAir || 0) * 0.055) - ((entry._uifiGround || 0) * 0.05);
				const squish = idleSquish * (1 - moveBlend) + moveSquish * moveBlend;
				p.node.scale.set(1 - squish * 0.5, 1 + squish, 1 - squish * 0.5);
			}
		}
	}

	// Universal floating "!" / "?" alert sprite animation for ALL 100 vehicles (local + remote)
	if (entry.alertSprite) {
		if (entry.alertUntilMs > nowMs) {
			entry.alertSprite.visible = true;
			const elapsed = (nowMs - entry.alertStartMs) / 1000;
			const pop = elapsed < 0.14 ? (0.4 + (elapsed / 0.14) * 0.95) : (elapsed < 0.25 ? 1.35 - ((elapsed - 0.14) / 0.11) * 0.35 : 1.0);
			entry.alertSprite.scale.set(0.72 * pop, 0.72 * pop, 1);
			entry.alertSprite.position.y = (entry.alertBaseY || 1.92) + (entry.vehicle.hidePlayer ? 0 : hoverDelta) + Math.sin(elapsed * 12) * 0.05;
		} else if (entry.alertSprite.visible) {
			entry.alertSprite.visible = false;
		}
	}
}

// ============================================================================
// 6. REMOTE VEHICLES RESOLUTION & UNIFIED :m_v<codeNum>c<colorIdx>: SYNC
// ============================================================================
function spkmodResolveRemotePlayerForVehicle(playerId, playerName) {
	if (typeof gameState === "undefined" || !gameState?.remotePlayers?.remotePlayers) return null;
	const rMap = gameState.remotePlayers.remotePlayers;
	if (playerId != null && typeof playerId !== "object") {
		const rawStr = String(playerId).trim();
		const stripped = rawStr.replace(/^(?:remote|player|user|bubble)[_:-]+/i, "");
		for (const k of [playerId, Number(playerId), rawStr, stripped, Number(stripped)]) {
			if (k === "" || (typeof k === "number" && Number.isNaN(k))) continue;
			const byId = rMap.get(k);
			if (byId) return { key: String(k), rpKey: k, rp: byId };
		}
	}
	const lower = typeof playerName === "string" ? playerName.trim().toLowerCase() : "";
	if (lower) {
		for (const [k, rp] of rMap) {
			const rName = (rp?.info?.__spkmodOrigName || rp?.info?.name || "").trim().toLowerCase();
			if (rName && rName === lower) return { key: String(k), rpKey: k, rp };
		}
	}
	return null;
}

function spkmodClearRemoteVehicleOwner(ownerKey) {
	_spkmodRemoteVehicleSeq.set(ownerKey, (_spkmodRemoteVehicleSeq.get(ownerKey) || 0) + 1);
	_spkmodRemoteVehicleInFlight.delete(ownerKey);
	_spkmodVehicleEmoteLastMs.delete(String(ownerKey));
	const existing = _spkmodRemoteVehicleInstances.get(ownerKey);
	if (existing) {
		spkmodRestoreVehicleEntry(existing, false);
		_spkmodRemoteVehicleInstances.delete(ownerKey);
	}
}

async function spkmodSpawnOrUpdateRemoteVehicle(ownerKey, state, resolved) {
	if (!spkmodIsVehiclesSystemEnabled() || window.spkmodVehicleSettings.showRemoteVehicles === false) return;
	const vehicle = SPKMOD_VEHICLES_BY_ID.get(state.vehicleId);
	if (!vehicle || !resolved || !resolved.rp || !resolved.rp.container) return;

	const safeColor = spkmodClampVehicleColorIdx(state.colorIdx);
	const token = `${vehicle.id}:${safeColor}`;
	const existing = _spkmodRemoteVehicleInstances.get(ownerKey);
	if ((existing && existing.vehicle.id === vehicle.id && existing.colorIdx === safeColor) || _spkmodRemoteVehicleInFlight.get(ownerKey) === token) {
		return;
	}

	const mySeq = (_spkmodRemoteVehicleSeq.get(ownerKey) || 0) + 1;
	_spkmodRemoteVehicleSeq.set(ownerKey, mySeq);
	_spkmodRemoteVehicleInFlight.set(ownerKey, token);

	const built = await spkmodCreateVehicleModelInstance(vehicle, safeColor,
		() => _spkmodRemoteVehicleSeq.get(ownerKey) === mySeq && window.spkmodVehicleSettings.showRemoteVehicles !== false &&
			spkmodResolveRemotePlayerForVehicle(state.playerId, state.playerName)?.rp === resolved.rp);
	if (_spkmodRemoteVehicleInFlight.get(ownerKey) === token) {
		_spkmodRemoteVehicleInFlight.delete(ownerKey);
	}
	if (!built || !spkmodIsVehiclesSystemEnabled() || _spkmodRemoteVehicleSeq.get(ownerKey) !== mySeq) {
		if (built && built.root) spkmodDisposeVehicleObject(built.root);
		return;
	}

	const live = spkmodResolveRemotePlayerForVehicle(state.playerId, state.playerName);
	if (!live || !live.rp || !live.rp.container) {
		if (built && built.root) spkmodDisposeVehicleObject(built.root);
		return;
	}

	const prev = _spkmodRemoteVehicleInstances.get(ownerKey);
	if (prev) {
		spkmodRestoreVehicleEntry(prev, false);
		_spkmodRemoteVehicleInstances.delete(ownerKey);
	}
	if (Array.isArray(live.rp.container.children)) {
		for (let i = live.rp.container.children.length - 1; i >= 0; i--) {
			const ch = live.rp.container.children[i];
			if (ch && typeof ch.name === "string" && (ch.name.startsWith("spkmod_remote_vehicle_") || ch.name.startsWith("spkmod_remote_car_"))) {
				spkmodDisposeVehicleObject(ch);
			}
		}
	}

	built.root.name = "spkmod_remote_vehicle_" + ownerKey;
	live.rp.container.add(built.root);

	const resolveRp = () => spkmodResolveRemotePlayerForVehicle(state.playerId, state.playerName)?.rp || null;
	const entry = Object.assign({
		ownerKey,
		playerId: state.playerId,
		playerName: state.playerName,
		vehicle,
		colorIdx: safeColor,
		resolveRp,
		cachedRp: live.rp,
		lastRpKey: live.rpKey,
		lastContainer: live.rp.container,
		lastPosePos: live.rp.avatarPose?.position || live.rp.avatar?.root?.position || null,
		lastCtrl: live.rp.avatar?.animationController || live.rp.container?.controller || null,
		hiddenAvatarRoot: null,
		lastX: live.rp.container.position ? live.rp.container.position.x : 0,
		lastZ: live.rp.container.position ? live.rp.container.position.z : 0,
		lastMoveMs: -Infinity,
		moveBlend: 0,
		walkPhase: 0,
		stealthLift: 0,
		alertStartMs: 0,
		alertUntilMs: 0
	}, built);

	_spkmodRemoteVehicleInstances.set(ownerKey, entry);
	spkmodEnsureVehicleHandleEmoteHook();
	spkmodTickVehicleEntry(entry, false, live.rp.container, live.rpKey, live.rp.avatar?.root || null, entry.lastPosePos, entry.lastCtrl, 0.016, performance.now(), live.rp);
}

window.spkmodGetActiveCarBroadcastState = function() {
	const enabled = spkmodIsVehiclesSystemEnabled();
	const isTestUnlock = !!window.spkmodVehicleSettings.unlockAllTest;
	const shareInChat = spkmodIsVehicleChatSharingEnabled() && !isTestUnlock;
	const eqId = (enabled && !isTestUnlock) ? window.spkmodVehicleSettings.equippedId : null;
	const vehicle = eqId ? SPKMOD_VEHICLES_BY_ID.get(eqId) : null;
	const modeIdx = (vehicle && spkmodIsVehicleLegitimatelyUnlocked(vehicle)) ? vehicle.code : 0;
	const colorIdx = modeIdx > 0 ? spkmodClampVehicleColorIdx(window.spkmodVehicleSettings.colorIdx) : 0;
	return {
		enabled,
		shareInChat,
		modeIdx,
		colorIdx,
		hadBroadcastCar: _spkmodVehicleHadBroadcast
	};
};

window.spkmodMarkCarBroadcastSent = function(hasVehicle) {
	_spkmodVehicleHadBroadcast = !!hasVehicle;
	_spkmodVehicleNeedsZoneSync = false;
};

function spkmodTriggerVehicleSyncBroadcast(opts = {}) {
	if (!spkmodIsVehicleChatSharingEnabled() || window.spkmodVehicleSettings.unlockAllTest) return;
	const eqVeh = window.spkmodVehicleSettings.equippedId ? SPKMOD_VEHICLES_BY_ID.get(window.spkmodVehicleSettings.equippedId) : null;
	const rCount = (typeof spkmodGetRemotePlayerCount === "function")
		? spkmodGetRemotePlayerCount()
		: ((typeof gameState !== "undefined" && gameState?.remotePlayers?.remotePlayers?.size) || 0);
	if (eqVeh && spkmodIsVehicleLegitimatelyUnlocked(eqVeh) && rCount === 0) {
		_spkmodVehicleNeedsZoneSync = true;
	}
	if (typeof window.spkmodQueueUnifiedModSyncBroadcast === "function") {
		window.spkmodQueueUnifiedModSyncBroadcast(Object.assign({
			includeCarState: true
		}, opts));
	}
}

window.spkmodHandleIncomingCarState = function(playerId, playerName, modeIdx, colorIdx) {
	if (!spkmodIsVehiclesSystemEnabled()) return;
	if (playerId != null && typeof playerId === "object") {
		if (!playerName) playerName = playerId.info?.__spkmodOrigName || playerId.info?.name || playerId.name || "";
		playerId = playerId.info?.playerId ?? playerId.info?.id ?? playerId.playerId ?? playerId.id ?? null;
	}
	const myId = typeof gameState !== "undefined" ? gameState?.myPlayerId : null;
	const myName = (typeof gameState !== "undefined" && (gameState?.myPlayerName || gameState?.myStat?.name)) || "";
	const isSelf = (myId != null && playerId != null && String(playerId) === String(myId))
		|| (myName && playerName && myName.trim().toLowerCase() === playerName.trim().toLowerCase());
	if (isSelf) return;

	let cleanName = typeof playerName === "string" ? playerName.trim() : "";
	let cleanId = (playerId != null && String(playerId).trim() !== "") ? playerId : null;
	const resolved = spkmodResolveRemotePlayerForVehicle(cleanId, cleanName);
	if (resolved) {
		cleanId = resolved.key;
		const rName = (resolved.rp?.info?.__spkmodOrigName || resolved.rp?.info?.name || "").trim();
		if (rName) cleanName = rName;
	}
	const lowerName = cleanName.toLowerCase();
	const ownerKey = (cleanId != null && String(cleanId).trim() !== "")
		? String(cleanId).trim()
		: (lowerName ? `name:${lowerName}` : "");
	if (!ownerKey) return;

	// Evict any stale alias entries belonging to the same remote player
	for (const [k, st] of [..._spkmodRemoteVehicleStates.entries()]) {
		if (k === ownerKey || !st) continue;
		const stLower = (st.playerName || "").trim().toLowerCase();
		if ((lowerName && stLower === lowerName) || (cleanId != null && st.playerId != null && String(st.playerId) === String(cleanId))) {
			_spkmodRemoteVehicleStates.delete(k);
			spkmodClearRemoteVehicleOwner(k);
		}
	}

	const codeNum = Number(modeIdx) || 0;
	const vehicle = codeNum > 0 ? SPKMOD_VEHICLES_BY_CODE.get(codeNum) : null;
	if (!vehicle) {
		_spkmodRemoteVehicleStates.delete(ownerKey);
		spkmodClearRemoteVehicleOwner(ownerKey);
		_spkmodVehicleForceSyncNow = true;
		return;
	}

	_spkmodRemoteVehicleStates.set(ownerKey, {
		playerId: cleanId,
		playerName: cleanName,
		vehicleId: vehicle.id,
		colorIdx: spkmodClampVehicleColorIdx(colorIdx),
		updatedAtMs: Date.now()
	});
	_spkmodVehicleForceSyncNow = true;
	spkmodStartVehiclesLoopIfEnabled();
};

window.spkmodHandleIncomingCarTrigger = function(playerId, playerName, rawMsg) {
	if (!spkmodIsVehiclesSystemEnabled() || typeof rawMsg !== "string") return;
	const trimmed = rawMsg.trim();
	if (/^:car_(?:none|off):$/i.test(trimmed)) {
		spkmodQueueIncomingCosmeticState(playerId, playerName, { hasCar: true, carMode: 0, carColorIdx: 0 });
		return;
	}
	const m = trimmed.match(/^:car_(\d+)_(\d+):$/i);
	if (!m) return;
	spkmodQueueIncomingCosmeticState(playerId, playerName, { hasCar: true, carMode: parseInt(m[1], 10), carColorIdx: parseInt(m[2], 10) });
};

// ============================================================================
// 7. EQUIP / UNEQUIP / COLOR / MASTER LOOP
// ============================================================================
async function spkmodEquipLocalVehicle(idOrCode, broadcast = true, silentToast = false) {
	if (!spkmodIsVehiclesSystemEnabled()) {
		if (!silentToast && typeof chatLog === "function") chatLog(spkmodGetVehicleUiText("systemDisabledToast"));
		return false;
	}
	if (idOrCode === null || idOrCode === undefined || idOrCode === "" || idOrCode === "none" || idOrCode === "off" || idOrCode === 0 || idOrCode === "0") {
		const hadPrev = !!window.spkmodVehicleSettings.equippedId;
		window.spkmodVehicleSettings.equippedId = null;
		if (typeof window !== "undefined" && window.localStorage) {
			localStorage.removeItem(SPKMOD_VEHICLE_STORAGE_KEYS.equipped);
		}
		spkmodRemoveLocalVehicle();
		if (broadcast && hadPrev) {
			spkmodTriggerVehicleSyncBroadcast({
				priority: "explicit",
				delayMs: 1000,
				forceResend: true,
				reason: "vehicle_unequip"
			});
		}
		if (!silentToast && hadPrev && typeof chatLog === "function") {
			chatLog(spkmodGetVehicleUiText("unequippedToast"));
		}
		spkmodUpdateVehicleQuickToggleBtn();
		spkmodRefreshVehiclesModalUI();
		return true;
	}

	const key = String(idOrCode).trim().toLowerCase();
	const vehicle = SPKMOD_VEHICLES_BY_ID.get(key)
		|| (/^\d+$/.test(key) ? SPKMOD_VEHICLES_BY_CODE.get(Number(key)) : null)
		|| (key === "box" || key === "cardboard" || key === "mgs" ? SPKMOD_VEHICLES_BY_ID.get("mgs_box") : null);

	if (!vehicle) {
		if (!silentToast && typeof chatLog === "function") chatLog(spkmodGetVehicleUiText("unknownVehicleToast", idOrCode));
		return false;
	}

	const dispName = spkmodGetVehicleDisplayName(vehicle);
	if (!spkmodIsVehicleUnlocked(vehicle)) {
		if (!silentToast && typeof chatLog === "function") {
			chatLog(spkmodGetVehicleUiText("lockedToast", vehicle.level, dispName));
		}
		return false;
	}

	window.spkmodVehicleSettings.equippedId = vehicle.id;
	window.spkmodVehicleSettings.lastEquippedId = vehicle.id;
	if (typeof window !== "undefined" && window.localStorage) {
		localStorage.setItem(SPKMOD_VEHICLE_STORAGE_KEYS.equipped, vehicle.id);
		localStorage.setItem(SPKMOD_VEHICLE_STORAGE_KEYS.lastEquipped, vehicle.id);
	}
	await spkmodSpawnLocalVehicle(vehicle.id, window.spkmodVehicleSettings.colorIdx);

	if (broadcast) {
		spkmodTriggerVehicleSyncBroadcast({
			priority: "explicit",
			delayMs: 1000,
			forceResend: true,
			reason: "vehicle_equip"
		});
	}
	if (!silentToast && typeof chatLog === "function") {
		const toastKey = vehicle.hidePlayer ? "equippedBoxToast" : "equippedToast";
		chatLog(spkmodGetVehicleUiText(toastKey, `${vehicle.icon} ${dispName}`, vehicle.level));
	}
	spkmodUpdateVehicleQuickToggleBtn();
	spkmodRefreshVehiclesModalUI();
	return true;
}

function spkmodGetVehicleQuickToggleLabel() {
	const eqId = window.spkmodVehicleSettings.equippedId;
	const activeVeh = eqId ? SPKMOD_VEHICLES_BY_ID.get(eqId) : null;
	const lastVeh = (!activeVeh && window.spkmodVehicleSettings.lastEquippedId)
		? SPKMOD_VEHICLES_BY_ID.get(window.spkmodVehicleSettings.lastEquippedId)
		: null;
	const icon = activeVeh?.icon || lastVeh?.icon || "🚗";
	return spkmodGetVehicleUiText(activeVeh ? "quickToggleOn" : "quickToggleOff", icon);
}
window.spkmodGetVehicleQuickToggleLabel = spkmodGetVehicleQuickToggleLabel;

function spkmodUpdateVehicleQuickToggleBtn() {
	const enabled = spkmodIsVehiclesSystemEnabled();
	const eqId = window.spkmodVehicleSettings.equippedId;
	const activeVeh = eqId ? SPKMOD_VEHICLES_BY_ID.get(eqId) : null;
	const targetVeh = activeVeh || (window.spkmodVehicleSettings.lastEquippedId ? SPKMOD_VEHICLES_BY_ID.get(window.spkmodVehicleSettings.lastEquippedId) : null);
	const label = spkmodGetVehicleQuickToggleLabel();
	const tip = targetVeh
		? spkmodGetVehicleUiText("quickToggleTooltip", `${targetVeh.icon} ${spkmodGetVehicleDisplayName(targetVeh)}`)
		: spkmodGetVehicleUiText("quickTogglePickTooltip");

	const targets = [];
	if (typeof lunPanelElements !== "undefined" && lunPanelElements?.vehicleToggleBtn) {
		targets.push(lunPanelElements.vehicleToggleBtn);
	}
	const byId = typeof document !== "undefined" ? document.getElementById("spkmod-vehicle-toggle-btn") : null;
	if (byId && !targets.includes(byId)) targets.push(byId);

	for (const btn of targets) {
		if (typeof setText === "function") setText(btn, label);
		else btn.innerText = label;
		btn.title = tip;
		btn.classList.toggle("hidden", !enabled);
	}
}
window.spkmodUpdateVehicleQuickToggleBtn = spkmodUpdateVehicleQuickToggleBtn;

async function spkmodToggleActiveVehicle() {
	if (!spkmodIsVehiclesSystemEnabled()) {
		if (typeof chatLog === "function") chatLog(spkmodGetVehicleUiText("systemDisabledToast"));
		return false;
	}
	if (window.spkmodVehicleSettings.equippedId) {
		return spkmodEquipLocalVehicle(null, true, false);
	}
	const lastId = window.spkmodVehicleSettings.lastEquippedId;
	const lastVeh = lastId ? SPKMOD_VEHICLES_BY_ID.get(lastId) : null;
	if (lastVeh && spkmodIsVehicleUnlocked(lastVeh)) {
		return spkmodEquipLocalVehicle(lastVeh.id, true, false);
	}
	if (typeof window.spkmodOpenVehiclesModal === "function") {
		window.spkmodOpenVehiclesModal();
	}
	return false;
}
window.spkmodToggleActiveVehicle = spkmodToggleActiveVehicle;

async function spkmodSetLocalVehicleColor(colorIdx, broadcast = true, silentToast = false) {
	const safeIdx = spkmodClampVehicleColorIdx(colorIdx);
	window.spkmodVehicleSettings.colorIdx = safeIdx;
	window.BurgerCarColorIdx = safeIdx;
	if (typeof window !== "undefined" && window.localStorage) {
		localStorage.setItem(SPKMOD_VEHICLE_STORAGE_KEYS.color, String(safeIdx));
	}
	const eqId = window.spkmodVehicleSettings.equippedId;
	if (eqId && spkmodIsVehiclesSystemEnabled()) {
		const veh = SPKMOD_VEHICLES_BY_ID.get(eqId);
		if (veh && spkmodIsVehicleUnlocked(veh)) {
			if (veh.paintable) {
				await spkmodSpawnLocalVehicle(veh.id, safeIdx);
			}
			if (broadcast) {
				spkmodTriggerVehicleSyncBroadcast({
					priority: "explicit",
					delayMs: 900,
					forceResend: true,
					reason: "vehicle_color"
				});
			}
		}
	}
	if (!silentToast && typeof chatLog === "function") {
		chatLog(spkmodGetVehicleUiText("colorSetToast", spkmodGetVehicleColorName(SPKMOD_VEHICLE_COLORS[safeIdx])));
	}
	spkmodRefreshVehiclesModalUI();
	return safeIdx;
}

function spkmodStartVehiclesLoopIfEnabled() {
	if (!spkmodIsVehiclesSystemEnabled()) return;
	if (_spkmodVehicleLoopRafId !== null) return;
	_spkmodVehicleLoopLastMs = performance.now();
	_spkmodVehicleLoopRafId = requestAnimationFrame(spkmodVehiclesMasterLoop);
}

function spkmodStopVehiclesLoop() {
	if (_spkmodVehicleLoopRafId !== null) {
		cancelAnimationFrame(_spkmodVehicleLoopRafId);
		_spkmodVehicleLoopRafId = null;
	}
}

function spkmodSyncVehiclesSystemUIState() {
	const enabled = spkmodIsVehiclesSystemEnabled();
	if (typeof lunPanelElements !== "undefined" && lunPanelElements) {
		if (lunPanelElements.carSystemToggleInput) {
			lunPanelElements.carSystemToggleInput.checked = enabled;
		}
		if (lunPanelElements.vehiclesBtn) {
			lunPanelElements.vehiclesBtn.classList.toggle("hidden", !enabled);
		}
	}
	const btnById = document.getElementById("spkmod-vehicles-btn");
	if (btnById) btnById.classList.toggle("hidden", !enabled);
	spkmodUpdateVehicleQuickToggleBtn();
}

window.spkmodSetCarSystemEnabled = function(nextEnabled, silentToast = false) {
	const enabled = !!nextEnabled;
	window.spkmodVehicleSettings.enabled = enabled;
	window.spkmodCarSystemEnabled = enabled;
	if (typeof window !== "undefined" && window.localStorage) {
		try {
			localStorage.setItem(SPKMOD_VEHICLE_STORAGE_KEYS.enabled, enabled ? "true" : "false");
		} catch (_) {}
	}
	spkmodSyncVehiclesSystemUIState();

	if (!enabled) {
		spkmodStopVehiclesLoop();
		spkmodCancelCosmeticBuildTurns("vehicles");
		_spkmodRemoteVehicleSeq.clear();
		_spkmodRemoteVehicleInFlight.clear();
		spkmodRemoveLocalVehicle();
		for (const k of [..._spkmodRemoteVehicleInstances.keys()]) {
			spkmodClearRemoteVehicleOwner(k);
		}
		_spkmodRemoteVehicleStates.clear();
		if (typeof window.spkmodResetCarsEveryone === "function") {
			window.spkmodResetCarsEveryone(true, false);
		}
		const modal = document.getElementById("spkmod-vehicles-modal");
		if (modal) modal.classList.add("hidden");
	} else {
		_spkmodVehicleLastZoneId = null;
		_spkmodVehicleLastRemoteCount = 0;
		_spkmodVehicleForceSyncNow = true;
		_spkmodVehicleDidInitialRestore = false;
		_spkmodAutoRestoringVehicle = false;
		spkmodStartVehiclesLoopIfEnabled();
	}

	if (!silentToast && typeof chatLog === "function") {
		chatLog(spkmodGetVehicleUiText(enabled ? "systemEnabledToast" : "systemDisabledToast"));
	}
	return enabled;
};
window.spkmodSetVehiclesSystemEnabled = window.spkmodSetCarSystemEnabled;

function spkmodVehiclesMasterLoop(nowMs) {
	_spkmodVehicleLoopRafId = null;
	if (!spkmodIsVehiclesSystemEnabled()) return;

	const dt = Math.min(0.1, Math.max(0.001, (nowMs - _spkmodVehicleLoopLastMs) / 1000));
	_spkmodVehicleLoopLastMs = nowMs;

	if (!document.hidden && typeof gameState !== "undefined" && gameState) {
		spkmodEnsureMountVisualsHook();
		spkmodEnsureVehicleHandleEmoteHook();
		const pc = gameState.playerContainer || null;
		const inMinigame = (typeof spkmodIsInIsolatedMinigame === "function") ? spkmodIsInIsolatedMinigame() : false;

		// 1. Tick active local vehicle every frame
		if (_spkmodLocalVehicleEntry && pc) {
			if (inMinigame) {
				if (_spkmodLocalVehicleEntry.root.visible) _spkmodLocalVehicleEntry.root.visible = false;
				if (_spkmodLocalVehicleEntry.hiddenAvatarRoot) {
					_spkmodLocalVehicleEntry.hiddenAvatarRoot.visible = true;
					_spkmodLocalVehicleEntry.hiddenAvatarRoot = null;
				}
			} else {
				if (!_spkmodLocalVehicleEntry.root.visible) _spkmodLocalVehicleEntry.root.visible = true;
				const ctrl = typeof spkmodGetLocalAnimController === "function"
					? spkmodGetLocalAnimController()
					: (gameState.localAnimationController || gameState.localAvatar?.animationController || null);
				spkmodTickVehicleEntry(
					_spkmodLocalVehicleEntry,
					true,
					pc,
					gameState.myPlayerId,
					gameState.localAvatar?.root || null,
					gameState.localAvatarPose?.position || null,
					ctrl,
					dt,
					nowMs
				);
			}
		}

		// 2. Tick active remote vehicles every frame (O(1) cached rp lookup + 45m animation distance culling)
		if (_spkmodRemoteVehicleInstances.size > 0) {
			const rMapTick = gameState.remotePlayers?.remotePlayers;
			const camPos = gameState.camera?.position || pc?.position || null;
			const MAX_REMOTE_VEH_ANIM_DIST_SQ = 45 * 45;
			let staleKeys = null;
			for (const [ownerKey, entry] of _spkmodRemoteVehicleInstances) {
				let rp = (rMapTick && entry.cachedRp && entry.lastRpKey !== undefined && rMapTick.get(entry.lastRpKey) === entry.cachedRp)
					? entry.cachedRp
					: null;
				if (!rp) {
					const resolved = spkmodResolveRemotePlayerForVehicle(entry.playerId, entry.playerName);
					if (resolved && resolved.rp) {
						rp = resolved.rp;
						entry.cachedRp = rp;
						entry.lastRpKey = resolved.rpKey;
					}
				}
				if (!rp || !rp.container) {
					if (!staleKeys) staleKeys = [];
					staleKeys.push(ownerKey);
					continue;
				}
				entry.lastContainer = rp.container;
				if (rp.container.visible === false) continue;
				const posePos = rp.avatarPose?.position || rp.avatar?.root?.position || null;
				const ctrl = rp.avatar?.animationController || rp.container?.controller || null;
				entry.lastPosePos = posePos;
				entry.lastCtrl = ctrl;
				if (camPos && rp.container.position) {
					const dx = rp.container.position.x - camPos.x;
					const dz = rp.container.position.z - camPos.z;
					if (dx * dx + dz * dz > MAX_REMOTE_VEH_ANIM_DIST_SQ) {
						if (entry.root.parent !== rp.container) rp.container.add(entry.root);
						if (typeof spkmodSetNativeCartVisible === "function") {
							spkmodSetNativeCartVisible(rp.container, entry.lastRpKey ?? entry.playerId, false);
						}
						if (entry.vehicle.hidePlayer && rp.avatar?.root && rp.avatar.root.visible !== false) {
							entry.hiddenAvatarRoot = rp.avatar.root;
							rp.avatar.root.visible = false;
						}
						continue;
					}
				}
				spkmodTickVehicleEntry(entry, false, rp.container, entry.lastRpKey ?? entry.playerId, rp.avatar?.root || null, posePos, ctrl, dt, nowMs, rp);
			}
			if (staleKeys) {
				for (let i = 0; i < staleKeys.length; i++) {
					spkmodClearRemoteVehicleOwner(staleKeys[i]);
				}
			}
		}

		// 3. Reconcile auto-restore, zone changes, remote-join sync, remote spawn & level updates every ~200ms
		if (_spkmodVehicleForceSyncNow || (nowMs - _spkmodVehicleLastReconcileMs >= 200)) {
			_spkmodVehicleForceSyncNow = false;
			_spkmodVehicleLastReconcileMs = nowMs;

			// Auto-restore saved vehicle once player container & level are loaded
			const eqId = window.spkmodVehicleSettings.equippedId;
			if (pc && eqId && !_spkmodLocalVehicleEntry && !_spkmodVehicleDidInitialRestore && !_spkmodAutoRestoringVehicle) {
				const veh = SPKMOD_VEHICLES_BY_ID.get(eqId);
				const statLoaded = !!(gameState.myStat && gameState.myStat.level != null);
				if (veh && (statLoaded || window.spkmodVehicleSettings.unlockAllTest) && spkmodIsVehicleUnlocked(veh)) {
					_spkmodAutoRestoringVehicle = true;
					Promise.resolve(spkmodSpawnLocalVehicle(veh.id, window.spkmodVehicleSettings.colorIdx))
						.then(ok => {
							if (ok && _spkmodLocalVehicleEntry) {
								_spkmodVehicleDidInitialRestore = true;
							}
						})
						.catch(() => {})
						.finally(() => {
							_spkmodAutoRestoringVehicle = false;
						});
				}
			}

			// Zone change cleanup & passive broadcast
			const rMap = gameState.remotePlayers?.remotePlayers;
			const rCount = rMap ? rMap.size : 0;
			if (gameState.zoneId != null && gameState.zoneId !== _spkmodVehicleLastZoneId) {
				_spkmodVehicleLastZoneId = gameState.zoneId;
				for (const k of [..._spkmodRemoteVehicleInstances.keys()]) {
					spkmodClearRemoteVehicleOwner(k);
				}
				_spkmodRemoteVehicleStates.clear();
				if (eqId && spkmodIsVehicleChatSharingEnabled()) {
					_spkmodVehicleNeedsZoneSync = true;
					spkmodTriggerVehicleSyncBroadcast({
						priority: "passive",
						delayMs: 2000,
						forceResend: true,
						reason: "vehicle_zone"
					});
				}
			}

			if (rCount > 0 && eqId && spkmodIsVehicleChatSharingEnabled() && !inMinigame) {
				if (_spkmodVehicleNeedsZoneSync) {
					_spkmodVehicleNeedsZoneSync = false;
					spkmodTriggerVehicleSyncBroadcast({
						priority: "passive",
						delayMs: 2000,
						forceResend: true,
						reason: "vehicle_zone"
					});
				} else if (rCount > _spkmodVehicleLastRemoteCount) {
					spkmodTriggerVehicleSyncBroadcast({
						priority: "passive",
						delayMs: 2800,
						forceResend: true,
						reason: "vehicle_remote_join"
					});
				}
			}
			_spkmodVehicleLastRemoteCount = rCount;

			// Reconcile remote vehicles (level-checked + showRemote toggle + prune departed players after 15s grace)
			const showRemote = window.spkmodVehicleSettings.showRemoteVehicles !== false;
			const seenRemote = new Set();
			if (rMap && _spkmodRemoteVehicleStates.size > 0) {
				for (const [ownerKey, st] of _spkmodRemoteVehicleStates) {
					let resolved = null;
					if (st.cachedRp && st.cachedRpKey !== undefined && rMap.get(st.cachedRpKey) === st.cachedRp) {
						resolved = { key: String(st.cachedRpKey), rpKey: st.cachedRpKey, rp: st.cachedRp };
					} else {
						resolved = spkmodResolveRemotePlayerForVehicle(st.playerId, st.playerName);
						if (resolved && resolved.rp) {
							st.cachedRp = resolved.rp;
							st.cachedRpKey = resolved.rpKey;
						} else {
							st.cachedRp = null;
							st.cachedRpKey = undefined;
						}
					}
					if (!resolved || !resolved.rp || !resolved.rp.container) {
						if (!st._missingSinceMs) st._missingSinceMs = nowMs;
						else if (nowMs - st._missingSinceMs > 15000) {
							_spkmodRemoteVehicleStates.delete(ownerKey);
							spkmodClearRemoteVehicleOwner(ownerKey);
						}
						continue;
					}
					st._missingSinceMs = 0;
					if (!showRemote) continue;
					const vehicle = SPKMOD_VEHICLES_BY_ID.get(st.vehicleId);
					if (!vehicle) continue;
					const rpLevel = resolved.rp.info?.level ?? 0;
					const rpName = resolved.rp.info?.__spkmodOrigName || resolved.rp.info?.name || st.playerName || "";
					if (!spkmodCheckVehicleRemoteLevelAllowed(vehicle.level, rpLevel, rpName)) {
						spkmodClearRemoteVehicleOwner(ownerKey);
						continue;
					}
					seenRemote.add(ownerKey);
					spkmodSpawnOrUpdateRemoteVehicle(ownerKey, st, resolved);
				}
			}
			for (const k of [..._spkmodRemoteVehicleInstances.keys()]) {
				if (!showRemote || !seenRemote.has(k)) {
					spkmodClearRemoteVehicleOwner(k);
				}
			}

			// Refresh modal if player leveled up while garage is open
			const modal = document.getElementById("spkmod-vehicles-modal");
			if (modal && !modal.classList.contains("hidden")) {
				const curLvl = spkmodGetVehiclePlayerLevel();
				if (curLvl !== _spkmodVehicleLastObservedLevel) {
					_spkmodVehicleLastObservedLevel = curLvl;
					spkmodRefreshVehiclesModalUI();
				}
			}
		}
	}

	if (spkmodIsVehiclesSystemEnabled()) {
		_spkmodVehicleLoopRafId = requestAnimationFrame(spkmodVehiclesMasterLoop);
	}
}

// ============================================================================
// 8. VEHICLES & STEALTH GARAGE MODAL UI (#spkmod-vehicles-modal, Alt+V)
// ============================================================================
let _spkmodVehicleFilterTab = "all";
let _spkmodVehicleSearchQuery = "";

function spkmodInjectVehiclesStyles() {
	if (document.getElementById("spkmod-vehicles-styles")) return;
	const st = document.createElement("style");
	st.id = "spkmod-vehicles-styles";
	st.textContent = `
		#spkmod-vehicles-modal {
			width: 780px;
			height: 640px;
			max-width: 95vw;
			max-height: 86vh;
			display: flex;
			flex-direction: column;
			background: rgba(15, 20, 32, 0.96);
			border: 1.5px solid rgba(56, 189, 248, 0.45);
			border-radius: 14px;
			box-shadow: 0 20px 55px rgba(0,0,0,0.72);
			color: #f8fafc;
			font-family: inherit;
			overflow: hidden;
			z-index: 2147483610;
		}
		#spkmod-vehicles-modal.hidden { display: none !important; }
		.spkmod-veh-header {
			display: flex; align-items: center; justify-content: space-between;
			padding: 7px 12px;
			background: linear-gradient(90deg, rgba(14,165,233,0.22), rgba(245,158,11,0.18));
			border-bottom: 1px solid rgba(255,255,255,0.1);
			cursor: grab; user-select: none; flex-shrink: 0;
		}
		.spkmod-veh-status {
			display: flex; flex-wrap: wrap; gap: 8px; align-items: center; justify-content: space-between;
			padding: 5px 12px; background: rgba(255,255,255,0.035);
			border-bottom: 1px solid rgba(255,255,255,0.07); font-size: 11px; flex-shrink: 0;
		}
		.spkmod-veh-colors {
			display: flex; flex-wrap: wrap; gap: 6px; align-items: center;
			padding: 5px 12px; background: rgba(0,0,0,0.22);
			border-bottom: 1px solid rgba(255,255,255,0.07); font-size: 11px; flex-shrink: 0;
		}
		.spkmod-veh-swatch {
			width: 20px; height: 20px; border-radius: 50%; cursor: pointer;
			border: 2px solid rgba(255,255,255,0.28); transition: transform 0.12s, box-shadow 0.12s;
			padding: 0;
		}
		.spkmod-veh-swatch:hover { transform: scale(1.16); }
		.spkmod-veh-swatch.active {
			border-color: #ffffff;
			box-shadow: 0 0 0 2px #38bdf8, 0 0 10px rgba(56,189,248,0.65);
			transform: scale(1.18);
		}
		.spkmod-veh-controls {
			display: flex; flex-wrap: wrap; gap: 6px; align-items: center;
			padding: 5px 12px; border-bottom: 1px solid rgba(255,255,255,0.07); flex-shrink: 0; font-size: 11px;
		}
		.spkmod-veh-tabs {
			display: flex; flex-wrap: nowrap; overflow-x: auto; gap: 4px; padding: 5px 12px;
			border-bottom: 1px solid rgba(255,255,255,0.07); background: rgba(0,0,0,0.16); flex-shrink: 0;
		}
		.spkmod-veh-tab {
			background: rgba(255,255,255,0.06); color: #cbd5e1; white-space: nowrap;
			border: 1px solid rgba(255,255,255,0.12); border-radius: 999px;
			padding: 3px 9px; font-size: 10.5px; font-weight: 700; cursor: pointer;
		}
		.spkmod-veh-tab.active {
			background: linear-gradient(90deg, #0284c7, #2563eb); color: #fff; border-color: #38bdf8;
		}
		.spkmod-veh-grid {
			display: grid; grid-template-columns: repeat(auto-fill, minmax(132px, 1fr));
			align-content: start;
			gap: 6px; padding: 8px 10px; overflow-y: auto; flex: 1 1 0; min-height: 0;
			overscroll-behavior: contain;
		}
		.spkmod-veh-card {
			position: relative; display: flex; flex-direction: column; align-items: center;
			padding: 7px 6px 6px; border-radius: 9px;
			background: rgba(30, 41, 59, 0.76); border: 1px solid rgba(255,255,255,0.12);
			transition: transform 0.12s, border-color 0.12s, box-shadow 0.12s;
			text-align: center; gap: 3px; min-width: 0;
		}
		.spkmod-veh-card:hover { transform: translateY(-1px); border-color: rgba(56,189,248,0.55); }
		.spkmod-veh-card.equipped {
			border-color: #38bdf8; box-shadow: 0 0 12px rgba(56,189,248,0.35);
			background: linear-gradient(180deg, rgba(14,165,233,0.22), rgba(30,41,59,0.88));
		}
		.spkmod-veh-card.locked { opacity: 0.58; filter: grayscale(0.35); }
		.spkmod-veh-card.milestone { border-color: rgba(250, 204, 21, 0.55); }
		.spkmod-veh-lvl {
			position: absolute; top: 4px; left: 5px; font-size: 9px; font-weight: 800;
			padding: 1px 4px; border-radius: 4px; background: rgba(15,23,42,0.85); color: #7dd3fc;
			border: 1px solid rgba(56,189,248,0.3);
		}
		.spkmod-veh-card.milestone .spkmod-veh-lvl {
			background: linear-gradient(90deg, #b45309, #eab308); color: #111827; border-color: #fde047;
		}
		.spkmod-veh-fav {
			position: absolute; top: 3px; right: 4px; background: none; border: none;
			font-size: 13px; cursor: pointer; color: #94a3b8; padding: 0 2px; line-height: 1;
		}
		.spkmod-veh-fav.active { color: #facc15; text-shadow: 0 0 8px rgba(250,204,21,0.6); }
		.spkmod-veh-icon { font-size: 24px; margin-top: 10px; line-height: 1.05; }
		.spkmod-veh-name { font-size: 11px; font-weight: 800; color: #f8fafc; line-height: 1.2; width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
		.spkmod-veh-tags { display: flex; gap: 3px; flex-wrap: nowrap; justify-content: center; max-width: 100%; overflow: hidden; }
		.spkmod-veh-tag {
			font-size: 8.5px; font-weight: 700; padding: 1px 4px; border-radius: 999px; white-space: nowrap;
			background: rgba(255,255,255,0.08); color: #cbd5e1;
		}
		.spkmod-veh-tag.stealth { background: rgba(217, 119, 6, 0.25); color: #fcd34d; border: 1px solid rgba(245,158,11,0.4); }
		.spkmod-veh-btn {
			margin-top: 2px; width: 100%; padding: 4px 6px; border-radius: 6px;
			border: none; font-size: 10px; font-weight: 800; cursor: pointer;
			background: linear-gradient(90deg, #0284c7, #2563eb); color: #fff;
		}
		.spkmod-veh-btn.equipped { background: linear-gradient(90deg, #059669, #10b981); }
		.spkmod-veh-btn.locked { background: rgba(71, 85, 105, 0.65); color: #94a3b8; cursor: not-allowed; }
		.spkmod-veh-hype {
			grid-column: 1 / -1;
			display: flex;
			flex-direction: column;
			align-items: center;
			justify-content: center;
			text-align: center;
			gap: 6px;
			margin-top: 4px;
			padding: 18px 16px;
			border-radius: 12px;
			border: 1.5px dashed rgba(255, 213, 74, 0.55);
			background: linear-gradient(135deg, rgba(255, 213, 74, 0.10), rgba(56, 189, 248, 0.14), rgba(15, 23, 42, 0.92));
			box-shadow: inset 0 0 24px rgba(255, 213, 74, 0.08);
		}
	`;
	document.head.appendChild(st);
}

function spkmodEnsureVehiclesModal() {
	let modal = document.getElementById("spkmod-vehicles-modal");
	if (modal) return modal;
	spkmodInjectVehiclesStyles();

	modal = document.createElement("div");
	modal.id = "spkmod-vehicles-modal";
	modal.className = "spkmod-modal hidden";
	modal.style.position = "fixed";

	const header = document.createElement("div");
	header.className = "spkmod-veh-header";
	const title = document.createElement("span");
	title.id = "spkmod-vehicles-title";
	title.style.cssText = "font-size: 14px; font-weight: 900; letter-spacing: 0.2px;";
	title.innerText = spkmodGetVehicleUiText("modalTitle");

	const closeBtn = document.createElement("button");
	closeBtn.type = "button";
	closeBtn.innerText = "✕";
	closeBtn.style.cssText = "background: rgba(255,255,255,0.12); color: #fff; border: none; border-radius: 6px; width: 26px; height: 26px; font-weight: 900; cursor: pointer;";
	closeBtn.onclick = () => modal.classList.add("hidden");
	header.appendChild(title);
	header.appendChild(closeBtn);

	const statusBar = document.createElement("div");
	statusBar.id = "spkmod-vehicles-status";
	statusBar.className = "spkmod-veh-status";

	const colorBar = document.createElement("div");
	colorBar.id = "spkmod-vehicles-colors";
	colorBar.className = "spkmod-veh-colors";

	const controlsBar = document.createElement("div");
	controlsBar.id = "spkmod-vehicles-controls";
	controlsBar.className = "spkmod-veh-controls";

	const tabsBar = document.createElement("div");
	tabsBar.id = "spkmod-vehicles-tabs";
	tabsBar.className = "spkmod-veh-tabs";

	const grid = document.createElement("div");
	grid.id = "spkmod-vehicles-grid";
	grid.className = "spkmod-veh-grid";

	const resizeHandle = document.createElement("div");
	resizeHandle.id = "spkmod-vehicles-resize-handle";
	resizeHandle.style.cssText = "position: absolute; right: 0; bottom: 0; width: 16px; height: 16px; cursor: nwse-resize; z-index: 2; background: linear-gradient(135deg, transparent 50%, rgba(56,189,248,0.6) 50%); border-bottom-right-radius: 12px;";

	modal.appendChild(header);
	modal.appendChild(statusBar);
	modal.appendChild(colorBar);
	modal.appendChild(controlsBar);
	modal.appendChild(tabsBar);
	modal.appendChild(grid);
	modal.appendChild(resizeHandle);
	document.body.appendChild(modal);

	if (typeof lunHudElements !== "undefined" && lunHudElements) {
		lunHudElements.vehiclesModal = modal;
	}
	if (typeof makeDraggable === "function") {
		makeDraggable(modal, [header]);
	}
	if (typeof makeResizable === "function") {
		makeResizable(modal, resizeHandle, 460, 420);
	}

	const scrollDelta = (e) => (e.deltaMode === 1 ? e.deltaY * 33 : (e.deltaMode === 2 ? e.deltaY * window.innerHeight : e.deltaY));
	grid.addEventListener("wheel", (e) => { e.stopPropagation(); }, { passive: true });
	grid.addEventListener("touchmove", (e) => { e.stopPropagation(); }, { passive: true });
	modal.addEventListener("wheel", (e) => {
		e.stopPropagation();
		if (grid && e.target !== grid && !grid.contains(e.target)) {
			grid.scrollTop += scrollDelta(e);
		}
	}, { passive: true });
	modal.addEventListener("touchmove", (e) => { e.stopPropagation(); }, { passive: true });
	modal.addEventListener("mouseenter", () => {
		if (document.pointerLockElement) {
			try { document.exitPointerLock(); } catch (_) {}
		}
	});
	for (const el of [statusBar, colorBar, controlsBar, tabsBar, grid]) {
		el.addEventListener("pointerdown", (e) => e.stopPropagation());
		el.addEventListener("mousedown", (e) => e.stopPropagation());
	}
	modal.addEventListener("mousedown", () => {
		if (typeof bringToFront === "function") bringToFront(modal);
	});
	return modal;
}

function spkmodRenderVehiclesStatusBar() {
	const bar = document.getElementById("spkmod-vehicles-status");
	if (!bar) return;
	const lvl = spkmodGetVehiclePlayerLevel();
	const unlockedCount = SPKMOD_VEHICLE_CATALOG.filter(v => spkmodIsVehicleUnlocked(v)).length;
	const eqVeh = window.spkmodVehicleSettings.equippedId ? SPKMOD_VEHICLES_BY_ID.get(window.spkmodVehicleSettings.equippedId) : null;
	const eqLabel = eqVeh ? `${eqVeh.icon} ${spkmodGetVehicleDisplayName(eqVeh)}` : spkmodGetVehicleUiText("noneEquipped");

	bar.innerHTML = "";
	const makePill = (label, val, color) => {
		const sp = document.createElement("span");
		sp.innerHTML = `<strong style="color:#94a3b8;">${label}:</strong> <strong style="color:${color};">${val}</strong>`;
		return sp;
	};
	bar.appendChild(makePill(spkmodGetVehicleUiText("myLevelLabel"), `Lv.${lvl}`, "#7dd3fc"));
	bar.appendChild(makePill(spkmodGetVehicleUiText("unlockedLabel"), `${unlockedCount} / ${SPKMOD_VEHICLE_CATALOG.length}`, "#4ade80"));
	bar.appendChild(makePill(spkmodGetVehicleUiText("equippedLabel"), eqLabel, "#fde047"));
}

function spkmodRenderVehiclesColorBar() {
	const bar = document.getElementById("spkmod-vehicles-colors");
	if (!bar) return;
	bar.innerHTML = "";

	const lbl = document.createElement("strong");
	lbl.style.cssText = "color: #cbd5e1; margin-right: 4px;";
	lbl.innerText = "🎨 " + spkmodGetVehicleUiText("paintColorLabel") + ":";
	bar.appendChild(lbl);

	const curIdx = spkmodClampVehicleColorIdx(window.spkmodVehicleSettings.colorIdx);
	for (const c of SPKMOD_VEHICLE_COLORS) {
		const sw = document.createElement("button");
		sw.type = "button";
		sw.className = "spkmod-veh-swatch" + (c.idx === curIdx ? " active" : "");
		sw.style.background = c.css;
		sw.title = spkmodGetVehicleColorName(c);
		sw.onclick = () => spkmodSetLocalVehicleColor(c.idx, true, false);
		bar.appendChild(sw);
	}

	const randBtn = document.createElement("button");
	randBtn.type = "button";
	randBtn.innerText = spkmodGetVehicleUiText("btnRandomColor");
	randBtn.style.cssText = "margin-left: 4px; background: rgba(255,255,255,0.1); color: #f8fafc; border: 1px solid rgba(255,255,255,0.2); border-radius: 6px; padding: 3px 8px; font-size: 11px; font-weight: 700; cursor: pointer;";
	randBtn.onclick = () => {
		let next = Math.floor(Math.random() * SPKMOD_VEHICLE_COLORS.length);
		if (next === curIdx) next = (next + 1) % SPKMOD_VEHICLE_COLORS.length;
		spkmodSetLocalVehicleColor(next, true, false);
	};
	bar.appendChild(randBtn);

	const honkBtn = document.createElement("button");
	honkBtn.type = "button";
	honkBtn.innerText = spkmodGetVehicleUiText("btnHonk");
	honkBtn.style.cssText = "margin-left: auto; background: rgba(245,158,11,0.22); color: #fef3c7; border: 1px solid rgba(245,158,11,0.5); border-radius: 6px; padding: 3px 9px; font-size: 11px; font-weight: 800; cursor: pointer;";
	honkBtn.onclick = () => {
		if (_spkmodLocalVehicleEntry) {
			spkmodTriggerLocalVehicleAction({ broadcast: true, secondary: null, ignoreCooldown: true });
		}
	};
	bar.appendChild(honkBtn);
}

function spkmodRenderVehiclesControlsBar() {
	const bar = document.getElementById("spkmod-vehicles-controls");
	if (!bar) return;
	bar.innerHTML = "";

	const search = document.createElement("input");
	search.type = "text";
	search.value = _spkmodVehicleSearchQuery;
	search.placeholder = spkmodGetVehicleUiText("searchPlaceholder");
	search.style.cssText = "flex: 1; min-width: 170px; background: rgba(15,23,42,0.85); color: #fff; border: 1px solid rgba(255,255,255,0.18); border-radius: 7px; padding: 5px 9px; font-size: 11.5px;";
	search.oninput = (e) => {
		_spkmodVehicleSearchQuery = e.target.value || "";
		spkmodRenderVehiclesGrid();
	};
	search.addEventListener("keydown", (e) => e.stopPropagation());
	search.addEventListener("keyup", (e) => e.stopPropagation());
	bar.appendChild(search);

	const makeCheck = (checked, labelKey, onChange) => {
		const lbl = document.createElement("label");
		lbl.style.cssText = "display: inline-flex; align-items: center; gap: 5px; font-size: 11px; color: #e2e8f0; cursor: pointer; user-select: none;";
		const cb = document.createElement("input");
		cb.type = "checkbox";
		cb.checked = checked;
		cb.onchange = (e) => onChange(e.target.checked);
		lbl.appendChild(cb);
		lbl.appendChild(document.createTextNode(spkmodGetVehicleUiText(labelKey)));
		return lbl;
	};

	bar.appendChild(makeCheck(window.spkmodVehicleSettings.showRemoteVehicles !== false, "toggleRemote", (v) => {
		window.spkmodVehicleSettings.showRemoteVehicles = !!v;
		if (window.localStorage) localStorage.setItem(SPKMOD_VEHICLE_STORAGE_KEYS.showRemote, v ? "true" : "false");
		_spkmodVehicleForceSyncNow = true;
	}));

	bar.appendChild(makeCheck(window.spkmodVehicleSettings.shareInChat !== false, "toggleShareInChat", (v) => {
		window.spkmodVehicleSettings.shareInChat = !!v;
		if (window.localStorage) localStorage.setItem(SPKMOD_VEHICLE_STORAGE_KEYS.shareInChat, v ? "true" : "false");
		if (v && window.spkmodVehicleSettings.equippedId) {
			spkmodTriggerVehicleSyncBroadcast({ priority: "explicit", delayMs: 600, forceResend: true, reason: "vehicle_share_on" });
		}
	}));

	const syncBtn = document.createElement("button");
	syncBtn.type = "button";
	syncBtn.innerText = spkmodGetVehicleUiText("btnResync");
	syncBtn.style.cssText = "background: rgba(56,189,248,0.2); color: #e0f2fe; border: 1px solid rgba(56,189,248,0.45); border-radius: 7px; padding: 4px 9px; font-size: 11px; font-weight: 800; cursor: pointer;";
	syncBtn.onclick = () => {
		if (!spkmodIsVehicleChatSharingEnabled()) {
			if (typeof chatLog === "function") chatLog(spkmodGetVehicleUiText("shareDisabledToast"));
			return;
		}
		spkmodTriggerVehicleSyncBroadcast({ priority: "explicit", delayMs: 250, forceResend: true, reason: "vehicle_manual_sync" });
		if (typeof chatLog === "function") chatLog(spkmodGetVehicleUiText("broadcastToast"));
	};
	bar.appendChild(syncBtn);

	const exitBtn = document.createElement("button");
	exitBtn.type = "button";
	exitBtn.innerText = spkmodGetVehicleUiText("btnUnequip");
	exitBtn.style.cssText = "background: rgba(239,68,68,0.22); color: #fecaca; border: 1px solid rgba(239,68,68,0.45); border-radius: 7px; padding: 4px 9px; font-size: 11px; font-weight: 800; cursor: pointer;";
	exitBtn.onclick = () => spkmodEquipLocalVehicle(null, true, false);
	bar.appendChild(exitBtn);
}

function spkmodRenderVehiclesTabs() {
	const bar = document.getElementById("spkmod-vehicles-tabs");
	if (!bar) return;
	bar.innerHTML = "";
	const unlockedCount = SPKMOD_VEHICLE_CATALOG.filter(v => spkmodIsVehicleUnlocked(v)).length;
	const favCount = SPKMOD_VEHICLE_CATALOG.filter(v => spkmodIsVehicleUnlocked(v) && spkmodIsVehicleFavorite(v.id)).length;
	const tabs = [
		{ id: "all", label: `${spkmodGetVehicleUiText("tabAll")} (${unlockedCount})` },
		{ id: "unlocked", label: spkmodGetVehicleUiText("tabUnlocked") },
		{ id: "favorites", label: `${spkmodGetVehicleUiText("tabFavorites")} (${favCount})` },
		{ id: "street", label: spkmodGetVehicleUiText("tabStreet") },
		{ id: "stealth", label: spkmodGetVehicleUiText("tabStealth") },
		{ id: "fun", label: spkmodGetVehicleUiText("tabFun") },
		{ id: "air", label: spkmodGetVehicleUiText("tabAir") }
	];
	for (const tb of tabs) {
		const btn = document.createElement("button");
		btn.type = "button";
		btn.className = "spkmod-veh-tab" + (_spkmodVehicleFilterTab === tb.id ? " active" : "");
		btn.innerText = tb.label;
		btn.onclick = () => {
			_spkmodVehicleFilterTab = tb.id;
			spkmodRenderVehiclesTabs();
			spkmodRenderVehiclesGrid();
		};
		bar.appendChild(btn);
	}
}

function spkmodRenderVehiclesGrid() {
	const grid = document.getElementById("spkmod-vehicles-grid");
	if (!grid) return;
	grid.innerHTML = "";

	const q = _spkmodVehicleSearchQuery.trim().toLowerCase();
	const eqId = window.spkmodVehicleSettings.equippedId;
	let tabLockedRemaining = [];
	const list = SPKMOD_VEHICLE_CATALOG.filter(v => {
		const unlocked = spkmodIsVehicleUnlocked(v);
		if (_spkmodVehicleFilterTab === "favorites" && !spkmodIsVehicleFavorite(v.id)) return false;
		if (_spkmodVehicleFilterTab === "street" && v.category !== "street") return false;
		if (_spkmodVehicleFilterTab === "stealth" && v.category !== "stealth") return false;
		if (_spkmodVehicleFilterTab === "fun" && v.category !== "fun") return false;
		if (_spkmodVehicleFilterTab === "air" && v.category !== "air") return false;
		// Never show locked vehicles — keep future unlocks as mystery rewards!
		if (!unlocked) {
			tabLockedRemaining.push(v);
			return false;
		}
		if (q) {
			const disp = spkmodGetVehicleDisplayName(v).toLowerCase();
			const hay = `${disp} ${v.id} ${v.category} lv${v.level} ${v.level}`;
			if (!hay.includes(q)) return false;
		}
		return true;
	}).sort((a, b) => {
		const fa = spkmodIsVehicleFavorite(a.id) ? 0 : 1;
		const fb = spkmodIsVehicleFavorite(b.id) ? 0 : 1;
		if (fa !== fb) return fa - fb;
		return (a.level - b.level) || (a.code - b.code);
	});

	if (list.length === 0 && _spkmodVehicleFilterTab === "favorites") {
		const empty = document.createElement("div");
		empty.style.cssText = "grid-column: 1 / -1; text-align: center; padding: 28px 16px; color: #94a3b8; font-size: 12.5px;";
		empty.innerText = spkmodGetVehicleUiText("favEmptyHint");
		grid.appendChild(empty);
		return;
	}

	for (const v of list) {
		const isEq = eqId === v.id;
		const isFav = spkmodIsVehicleFavorite(v.id);
		const dispName = spkmodGetVehicleDisplayName(v);

		const card = document.createElement("div");
		card.className = "spkmod-veh-card" + (isEq ? " equipped" : "") + (v.milestone ? " milestone" : "");

		const lvlBadge = document.createElement("span");
		lvlBadge.className = "spkmod-veh-lvl";
		lvlBadge.innerText = v.milestone ? `★ Lv.${v.level}` : `Lv.${v.level}`;
		card.appendChild(lvlBadge);

		const favBtn = document.createElement("button");
		favBtn.type = "button";
		favBtn.className = "spkmod-veh-fav" + (isFav ? " active" : "");
		favBtn.innerText = isFav ? "★" : "☆";
		favBtn.title = spkmodGetVehicleUiText(isFav ? "favRemoveTooltip" : "favAddTooltip");
		favBtn.onclick = (e) => {
			e.stopPropagation();
			spkmodToggleVehicleFavorite(v.id);
			spkmodRenderVehiclesTabs();
			spkmodRenderVehiclesGrid();
		};
		card.appendChild(favBtn);

		const iconEl = document.createElement("div");
		iconEl.className = "spkmod-veh-icon";
		iconEl.innerText = v.icon;
		card.appendChild(iconEl);

		const nameEl = document.createElement("div");
		nameEl.className = "spkmod-veh-name";
		nameEl.innerText = dispName;
		card.appendChild(nameEl);

		const tags = document.createElement("div");
		tags.className = "spkmod-veh-tags";
		const catTag = document.createElement("span");
		catTag.className = "spkmod-veh-tag";
		catTag.innerText = spkmodGetVehicleUiText(({ street: "catStreet", stealth: "catStealth", fun: "catFun", air: "catAir" })[v.category]);
		tags.appendChild(catTag);

		if (v.hidePlayer) {
			const hideTag = document.createElement("span");
			hideTag.className = "spkmod-veh-tag stealth";
			hideTag.innerText = "🙈 " + spkmodGetVehicleUiText("tagStealthHide");
			tags.appendChild(hideTag);
		} else if (v.paintable) {
			const paintTag = document.createElement("span");
			paintTag.className = "spkmod-veh-tag";
			paintTag.innerText = "🎨 " + spkmodGetVehicleUiText("tagPaintable");
			tags.appendChild(paintTag);
		} else if (v.pose === "stand") {
			const surfTag = document.createElement("span");
			surfTag.className = "spkmod-veh-tag";
			surfTag.innerText = "🏄 " + spkmodGetVehicleUiText("tagStanding");
			tags.appendChild(surfTag);
		}
		card.appendChild(tags);

		const actionBtn = document.createElement("button");
		actionBtn.type = "button";
		actionBtn.className = "spkmod-veh-btn" + (isEq ? " equipped" : "");
		if (isEq) {
			actionBtn.innerText = spkmodGetVehicleUiText("btnEquipped");
		} else {
			actionBtn.innerText = spkmodGetVehicleUiText(v.hidePlayer ? "btnEquipStealth" : "btnEquip");
		}
		actionBtn.onclick = () => {
			if (isEq) spkmodEquipLocalVehicle(null, true, false);
			else spkmodEquipLocalVehicle(v.id, true, false);
		};
		card.appendChild(actionBtn);
		grid.appendChild(card);
	}

	// Encouraging "Keep leveling up to unlock more!" Hype Banner whenever locked vehicles remain
	const allLockedRemaining = SPKMOD_VEHICLE_CATALOG.filter(v => !spkmodIsVehicleUnlocked(v)).sort((a, b) => a.level - b.level);
	const bannerLocked = (tabLockedRemaining.length > 0 ? tabLockedRemaining.slice().sort((a, b) => a.level - b.level) : allLockedRemaining);
	if (bannerLocked.length > 0 && !q && _spkmodVehicleFilterTab !== "favorites") {
		const hype = document.createElement("div");
		hype.id = "spkmod-vehicles-hype-banner";
		hype.className = "spkmod-veh-hype";
		hype.innerHTML = `<div style="font-size: 22px; line-height: 1;">✨🔒🚗✨</div>`
			+ `<div style="font-size: 14px; font-weight: 800; color: #ffd54a; letter-spacing: 0.2px;">${spkmodGetVehicleUiText("hypeTitle")}</div>`
			+ `<div style="font-size: 11.5px; color: #cbd5e1; max-width: 580px;">${spkmodGetVehicleUiText("hypeDesc", bannerLocked.length, bannerLocked[0].level)}</div>`;
		grid.appendChild(hype);
	}
}

function spkmodRefreshVehiclesModalUI() {
	const modal = document.getElementById("spkmod-vehicles-modal");
	if (!modal || modal.classList.contains("hidden")) return;
	const titleEl = document.getElementById("spkmod-vehicles-title");
	if (titleEl) titleEl.innerText = spkmodGetVehicleUiText("modalTitle");
	spkmodRenderVehiclesStatusBar();
	spkmodRenderVehiclesColorBar();
	spkmodRenderVehiclesControlsBar();
	spkmodRenderVehiclesTabs();
	spkmodRenderVehiclesGrid();
}
window.spkmodRefreshVehiclesModalUI = spkmodRefreshVehiclesModalUI;

window.spkmodOpenVehiclesModal = function() {
	if (!spkmodIsVehiclesSystemEnabled()) {
		const existing = document.getElementById("spkmod-vehicles-modal");
		if (existing) existing.classList.add("hidden");
		if (typeof chatLog === "function") chatLog(spkmodGetVehicleUiText("systemDisabledToast"));
		return;
	}
	const modal = spkmodEnsureVehiclesModal();
	modal.classList.remove("hidden");
	_spkmodVehicleLastObservedLevel = spkmodGetVehiclePlayerLevel();
	spkmodRefreshVehiclesModalUI();
	if (typeof positionModalNicely === "function") positionModalNicely(modal);
	if (typeof bringToFront === "function") bringToFront(modal);
};

window.spkmodToggleVehiclesModal = function() {
	if (!spkmodIsVehiclesSystemEnabled()) {
		const existing = document.getElementById("spkmod-vehicles-modal");
		if (existing) existing.classList.add("hidden");
		if (typeof chatLog === "function") chatLog(spkmodGetVehicleUiText("systemDisabledToast"));
		return;
	}
	const modal = spkmodEnsureVehiclesModal();
	if (modal.classList.contains("hidden")) window.spkmodOpenVehiclesModal();
	else modal.classList.add("hidden");
};

// Hotkey Alt+V to open Vehicles Garage, Alt+X to quick-toggle active/last vehicle ON/OFF
window.addEventListener("keydown", e => {
	if (!spkmodIsVehiclesSystemEnabled()) return;
	if (e.altKey && !e.ctrlKey && !e.metaKey) {
		const active = document.activeElement;
		if (active) {
			const tag = active.tagName ? active.tagName.toLowerCase() : "";
			if (tag === "input" || tag === "textarea" || active.isContentEditable) return;
		}
		if (e.key === "v" || e.key === "V" || e.code === "KeyV") {
			e.preventDefault();
			window.spkmodToggleVehiclesModal();
		} else if (e.key === "x" || e.key === "X" || e.code === "KeyX") {
			e.preventDefault();
			spkmodToggleActiveVehicle();
		}
	}
});

if (typeof spkmodI18nRenderers !== "undefined" && Array.isArray(spkmodI18nRenderers)) {
	spkmodI18nRenderers.push(() => {
		spkmodSyncVehiclesSystemUIState();
		spkmodRefreshVehiclesModalUI();
	});
}

spkmodSyncVehiclesSystemUIState();
spkmodStartVehiclesLoopIfEnabled();

// ============================================================================
// 9. DEVELOPER & USER CONSOLE COMMANDS API (window.spkmodVehicles)
// ============================================================================
window.spkmodVehicles = {
	catalog: SPKMOD_VEHICLE_CATALOG,
	colors: SPKMOD_VEHICLE_COLORS,
	isEnabled: () => spkmodIsVehiclesSystemEnabled(),
	setEnabled: (enable, silentToast = false) => window.spkmodSetCarSystemEnabled(!!enable, silentToast),
	open: () => window.spkmodOpenVehiclesModal(),
	toggle: () => window.spkmodToggleVehiclesModal(),
	quickToggle: () => spkmodToggleActiveVehicle(),
	equip: (idOrCode, broadcast = true, silentToast = false) => spkmodEquipLocalVehicle(idOrCode, broadcast, silentToast),
	unequip: (broadcast = true, silentToast = false) => spkmodEquipLocalVehicle(null, broadcast, silentToast),
	setColor: (colorIdx, broadcast = true, silentToast = false) => spkmodSetLocalVehicleColor(colorIdx, broadcast, silentToast),
	honk: (secondary = null) => {
		if (_spkmodLocalVehicleEntry) {
			spkmodTriggerLocalVehicleAction({
				broadcast: true,
				secondary: (secondary === true || secondary === false) ? secondary : null,
				ignoreCooldown: true
			});
		}
	},
	toggleFavorite: (id) => {
		const next = spkmodToggleVehicleFavorite(id);
		spkmodRefreshVehiclesModalUI();
		return next;
	},
	getFavorites: () => [...(window.spkmodVehicleSettings.favorites || [])],
	unlockAll: (enable, silentToast = false) => {
		const next = enable !== undefined ? !!enable : !window.spkmodVehicleSettings.unlockAllTest;
		window.spkmodVehicleSettings.unlockAllTest = next;
		if (window.localStorage) localStorage.setItem(SPKMOD_VEHICLE_STORAGE_KEYS.unlockAll, next ? "true" : "false");
		if (!next) {
			const eqVeh = window.spkmodVehicleSettings.equippedId ? SPKMOD_VEHICLES_BY_ID.get(window.spkmodVehicleSettings.equippedId) : null;
			if (eqVeh && !spkmodIsVehicleLegitimatelyUnlocked(eqVeh)) {
				spkmodEquipLocalVehicle(null, false, true);
			}
		}
		spkmodRefreshVehiclesModalUI();
		if (!silentToast && typeof chatLog === "function") {
			chatLog(spkmodGetVehicleUiText(next ? "testUnlockEnabledToast" : "testUnlockDisabledToast"));
		}
		return next;
	},
	list: () => {
		console.table(SPKMOD_VEHICLE_CATALOG.map(v => ({
			Code: v.code,
			Level: v.level,
			ID: v.id,
			Category: v.category,
			Icon: v.icon,
			StealthHide: !!v.hidePlayer,
			Name: spkmodGetVehicleDisplayName(v)
		})));
	}
};
