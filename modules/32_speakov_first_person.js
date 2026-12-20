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
const spkmodSpeakovFirstPerson = (() => {
	const installed = new WeakMap();
	const desktop = typeof Element.prototype.requestPointerLock === 'function' && !spkmodIsMobile();
	let current, button;

	function install(host) {
		if (typeof host.isActive !== 'function' || !host.camera || typeof host.updateInput !== 'function' ||
			typeof host.updateCamera !== 'function' || typeof host.aimAtScreenPoint !== 'function') return null;
		const state = { host, enabled: false, yaw: 0, pitch: 0, canvas: null, eye: null, fov: null, body: null };
		let requesting = false, releasing = false, attemptedResume = false, viewModel, groundDetail;
		const baseCamera = host.updateCamera;
		const baseInput = host.updateInput;
		const baseAim = host.aimAtScreenPoint;
		const baseVisuals = host.updateVisuals;
		const baseMobileYaw = host.updateMobileYaw;
		let hiddenAimLine;
		function restoreAimLine() {
			if (!hiddenAimLine) return;
			hiddenAimLine.line.visible = hiddenAimLine.visible;
			hiddenAimLine = null;
		}
		const coverGuide = host.coverGuide;
		const updateCoverGuide = coverGuide?.update;
		if (typeof updateCoverGuide === 'function') {
			coverGuide.update = function(...args) {
				const result = updateCoverGuide.apply(this, args);
				const line = active() ? this.strip : null;
				if (hiddenAimLine?.line !== line) {
					restoreAimLine();
					if (line) hiddenAimLine = { line, visible: line.visible };
				}
				if (line) line.visible = false;
				return result;
			};
		}
		const visionCone = host.visionCone;
		const renderVisionCone = visionCone?.render;
		if (typeof renderVisionCone === 'function') {
			visionCone.render = function(renderer, ...args) {
				const result = renderVisionCone.call(this, renderer, ...args);
				if (active()) renderViewModel(renderer);
				return result;
			};
		}
		function clearGroundDetail() {
			if (!groundDetail) return;
			groundDetail.mesh.removeFromParent();
			groundDetail.mesh.geometry.dispose();
			groundDetail.mesh.material.dispose();
			groundDetail = null;
		}
		function updateGroundDetail(position) {
			const THREE = host.phase === 1 && host.mapReady && host.mapGeometry ? spkmodGetThreeIfReady() : window.THREE;
			// Match the raid terrain and leave the base and its station floors alone.
			if (host.phase !== 1 || !host.mapReady || !host.mapGeometry || !THREE?.BufferGeometry) {
				clearGroundDetail();
				return;
			}
			const step = 1.8, tileX = Math.floor(position.x / step), tileZ = Math.floor(position.z / step);
			if (groundDetail?.tileX === tileX && groundDetail.tileZ === tileZ && groundDetail.map === host.mapGeometry) return;
			const vertices = [], colors = [];
			const tones = ['#827a57', '#5a513c', '#777957', '#424b39'].map(color => new THREE.Color(color));
			const random = (x, z, salt) => {
				const value = Math.imul(x, 374761393) ^ Math.imul(z, 668265263) ^ Math.imul(salt, 1274126177);
				return (Math.imul(value ^ (value >>> 13), 1274126177) >>> 0) / 4294967296;
			};
			for (let z = tileZ - 9; z <= tileZ + 9; z++) {
				for (let x = tileX - 9; x <= tileX + 9; x++) {
					if (Math.hypot(x - tileX, z - tileZ) > 9 || random(x, z, 1) < .23) continue;
					const cx = (x + random(x, z, 2)) * step, cz = (z + random(x, z, 3)) * step;
					const center = host.standingY(cx, cz);
					const size = .13 + random(x, z, 4) ** 2 * .48;
					const rotation = random(x, z, 5) * Math.PI * 2;
					const rim = [];
					for (let corner = 0; corner < 5; corner++) {
						const angle = rotation + corner * Math.PI * 2 / 5;
						const distance = size * (.55 + random(x, z, corner + 6) * .45);
						const px = cx + Math.cos(angle) * distance, pz = cz + Math.sin(angle) * distance * .66;
						rim.push([px, host.standingY(px, pz), pz]);
					}
					if (!Number.isFinite(center) || rim.some(([, y]) => !Number.isFinite(y) || Math.abs(y - center) > .14)) continue;
					const tone = tones[Math.floor(random(x, z, 11) * tones.length)];
					const peak = center + .018 + (size < .26 && random(x, z, 12) < .28 ? size * .22 : 0);
					for (let corner = 0; corner < rim.length; corner++) {
						const a = rim[corner], b = rim[(corner + 1) % rim.length];
						vertices.push(cx, peak, cz, b[0], b[1] + .018, b[2], a[0], a[1] + .018, a[2]);
						colors.push(tone.r, tone.g, tone.b, tone.r, tone.g, tone.b, tone.r, tone.g, tone.b);
					}
				}
			}
			const geometry = new THREE.BufferGeometry();
			geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
			geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
			if (groundDetail) {
				groundDetail.mesh.geometry.dispose();
				groundDetail.mesh.geometry = geometry;
				Object.assign(groundDetail, { tileX, tileZ, map: host.mapGeometry });
			} else {
				const material = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: .32, depthWrite: false });
				const mesh = new THREE.Mesh(geometry, material);
				mesh.name = 'spkmod-speakov-ground-detail';
				mesh.raycast = () => {};
				host.scene.add(mesh);
				groundDetail = { mesh, tileX, tileZ, map: host.mapGeometry };
			}
		}
		function clearViewModel() {
			if (!viewModel) return;
			viewModel.root.removeFromParent();
			for (const material of viewModel.materials.values()) material.dispose();
			viewModel = null;
		}
		function renderViewModel(renderer) {
			if (!viewModel || !renderer) return;
			for (const { source, light } of viewModel.lights) {
				light.visible = source.visible;
				light.intensity = source.intensity;
				light.color.copy(source.color);
				light.groundColor?.copy(source.groundColor);
				source.getWorldPosition(light.position);
				if (light.target) source.target.getWorldPosition(light.target.position);
			}
			// Draw the gun after world transparency with a fresh depth buffer for its own meshes.
			const autoClear = renderer.autoClear;
			try {
				renderer.autoClear = false;
				renderer.clearDepth();
				renderer.render(viewModel.scene, host.camera);
			} finally {
				renderer.autoClear = autoClear;
			}
		}
		function updateViewModel(visual) {
			const knife = host.isKnifeHeld?.();
			const slot = visual?.avatar?.getObjectByName(knife ? 'speakov-shell-knife' : 'speakov-shell-weapon');
			const part = slot?.children[0];
			if (!part) { clearViewModel(); return; }
			if (viewModel?.part !== part) {
				clearViewModel();
				const root = new slot.constructor();
				const pivot = new slot.constructor();
				const model = part.clone(true);
				const materials = new Map();
				function overlayMaterial(base) {
					if (materials.has(base)) return materials.get(base);
					const material = base.clone();
					if (base.transparent && !material.alphaTest && (material.map || material.alphaMap)) material.alphaTest = .5;
					material.transparent = material.fog = false;
					material.opacity = 1;
					material.depthTest = material.depthWrite = true;
					materials.set(base, material);
					return material;
				}
				model.traverse(node => {
					if (!node.isMesh || !node.material) return;
					node.material = Array.isArray(node.material) ? node.material.map(overlayMaterial) : overlayMaterial(node.material);
					node.castShadow = node.receiveShadow = node.frustumCulled = false;
					node.raycast = () => {};
				});
				const origin = slot.position.clone().set(0, 0, 0);
				const up = origin.clone().set(0, 0, 1);
				const muzzle = !knife && visual.muzzleSocket;
				const forward = muzzle ? slot.worldToLocal(muzzle.getWorldPosition(origin.clone())) : origin.clone().set(1, 0, 0);
				forward.z = 0;
				if (forward.lengthSq() < 1e-5) forward.set(1, 0, 0);
				pivot.quaternion.setFromRotationMatrix(slot.matrix.clone().lookAt(origin, forward, up)).invert();
				pivot.add(model);
				root.name = 'spkmod-speakov-first-person-weapon';
				root.add(pivot);
				const scene = new host.scene.constructor();
				const lights = [];
				for (const source of host.scene.children) {
					if (!source.isAmbientLight && !source.isHemisphereLight && !source.isDirectionalLight) continue;
					const light = source.clone();
					light.castShadow = false;
					scene.add(light);
					if (light.target) scene.add(light.target);
					lights.push({ source, light });
				}
				scene.add(root);
				viewModel = { root, part, materials, scene, lights };
			}
			const camera = host.camera;
			camera.getWorldQuaternion(viewModel.root.quaternion);
			camera.localToWorld(viewModel.root.position.set(knife ? .24 : .19, -.19, -.38));
		}
		function release() {
			clearViewModel();
			clearGroundDetail();
			restoreAimLine();
			if (state.engaged) {
				state.engaged = false;
				host.setFiring?.(false);
				host.stance?.holdAim?.(false);
			}
			if (state.fov !== null) {
				host.camera.fov = state.fov;
				host.camera.updateProjectionMatrix();
				state.fov = null;
			}
			if (state.body) { state.body.root.visible = state.body.visible; state.body = null; }
			state.eye = null;
			if (state.crosshair) state.crosshair.hidden = true;
		}
		function locked() {
			return !!state.canvas && (document.pointerLockElement === state.canvas || state.canvas.getRootNode().pointerLockElement === state.canvas);
		}
		function active() {
			return state.enabled && locked() && state.canEnter();
		}
		function menuOpen() {
			return !!(host.stationPanel?.isOpen?.() || host.lootView?.isOpen?.() || host.settingsPanel?.isOpen ||
				host.battleControlsVisible || host.battleNavigationVisible || host.quickTalkOpen || host.abandonConfirmShowing);
		}
		state.canEnter = () => !!(state.canvas?.isConnected && host.isActive() && host.localObjectId != null &&
			host.spectateTargetId == null && host.canAcceptMoveInput?.() && !menuOpen());
		state.locked = locked;
		state.resume = async (gesture = false) => {
			if (!state.enabled || !state.canEnter() || locked() || requesting || releasing ||
				(!gesture && (attemptedResume || navigator.userActivation?.isActive === false))) return;
			requesting = attemptedResume = true;
			try { await state.canvas.requestPointerLock(); }
			catch (_) { /* A click on the playfield can supply a fresh user gesture. */ }
			finally { requesting = false; }
		};
		state.suspend = () => {
			attemptedResume = false;
			if (locked() && !releasing) {
				releasing = true;
				document.exitPointerLock();
			}
			release();
		};
		state.disable = () => { state.enabled = false; state.suspend(); };
		state.toggle = () => {
			if (state.enabled) { state.disable(); return; }
			state.enabled = true;
			state.yaw = host.playerYaws.get(host.localObjectId) ?? 0;
			state.pitch = 0;
			attemptedResume = false;
			return state.resume(true);
		};
		for (const name of ['openStationWindow', 'closeStationWindow', 'openBag', 'toggleCarryWindow', 'closeLootWindow',
			'toggleBattleNavigation', 'toggleBattleHelpCards', 'toggleQuickTalk', 'closeQuickTalk']) {
			const original = host[name];
			if (typeof original !== 'function') continue;
			host[name] = function(...args) {
				const result = original.apply(this, args);
				if (state.enabled && menuOpen()) state.suspend();
				else state.resume();
				return result;
			};
		}
		state.mouse = event => {
			if (!active()) return;
			state.yaw = (state.yaw - event.movementX * .0025) % (Math.PI * 2);
			state.pitch = Math.max(-1.35, Math.min(1.35, state.pitch - event.movementY * .0025));
			host.playerYaws.set(host.localObjectId, state.yaw);
		};
		state.bind = () => {
			if (!host.canvas?.isConnected || state.canvas === host.canvas) return;
			release();
			state.crosshair?.remove();
			state.canvas = host.canvas;
			const crosshair = state.crosshair = document.createElement('span');
			crosshair.textContent = '+';
			crosshair.setAttribute('aria-hidden', 'true');
			crosshair.style.cssText = 'position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);z-index:90;pointer-events:none;color:white;font:bold 20px system-ui;text-shadow:0 1px 4px black';
			crosshair.hidden = true;
			state.canvas.parentNode.append(crosshair);
		};

		host.updateCamera = function(dt) {
			const position = active() && this.viewDisplayPosition();
			if (!position) {
				if (locked() || state.fov !== null) state.suspend();
				return baseCamera.call(this, dt);
			}
			if (state.fov === null) {
				state.fov = this.camera.fov;
				this.camera.fov = 75;
				this.camera.updateProjectionMatrix();
			}
			const ground = this.standingY(position.x, position.z);
			state.eye ??= ground;
			state.eye += (ground - state.eye) * (1 - Math.exp(-Math.max(0, dt) / .09));
			const x = Math.sin(state.yaw), z = Math.cos(state.yaw), pitch = Math.cos(state.pitch);
			this.camera.position.set(position.x, state.eye + 1.08, position.z);
			this.camera.lookAt(position.x + x * pitch, state.eye + 1.08 + Math.sin(state.pitch), position.z + z * pitch);
			this.camera.updateMatrixWorld();
			this.updateSunFrustum?.(position.x, ground, position.z);
			updateGroundDetail(position);
		};
		host.updateVisuals = function(...args) {
			const result = baseVisuals.apply(this, args);
			const visual = active() && this.playerVisuals.get(this.localObjectId);
			const root = visual?.root;
			if (root && state.body?.root !== root) {
				if (state.body) state.body.root.visible = state.body.visible;
				state.body = { root, visible: root.visible };
			}
			if (root) root.visible = false;
			if (visual) updateViewModel(visual);
			else clearViewModel();
			return result;
		};
		host.aimAtScreenPoint = function(x, y) {
			if (!active()) return baseAim.call(this, x, y);
			const cx = this.viewportWidth / 2, cy = this.viewportHeight / 2;
			this.playerYaws.set(this.localObjectId, state.yaw);
			this.raycaster.setFromCamera(this.cursorNdcScratch.set(0, 0), this.camera);
			if (!this.projectCursorToGround()) {
				const dir = this.raycaster.ray.direction;
				this.aimPoint.copy(this.camera.position).addScaledVector(dir, 30);
			}
			this.headAimTargetId = this.pickCursorHead?.(cx, cy, this.headAimTargetId)?.id ?? 0;
		};
		host.updateMobileYaw = function(...args) {
			if (!active()) return baseMobileYaw?.apply(this, args);
		};
		host.updateInput = function(...args) {
			const basis = window.spkSpeakovInputBasis;
			if (!active() || !basis) return baseInput.apply(this, args);
			const keys = ['w', 'a', 's', 'd'].filter(key => this.pressedKeys.has(key));
			const forward = +keys.includes('w') - +keys.includes('s');
			const strafe = +keys.includes('d') - +keys.includes('a');
			const sin = Math.sin(state.yaw), cos = Math.cos(state.yaw);
			const dx = forward * sin - strafe * cos, dz = forward * cos + strafe * sin;
			const { x, y } = this.joystickVector;
			for (const key of keys) this.pressedKeys.delete(key);
			this.joystickVector.set(dx * basis.x + dz * basis.z, -dx * basis.z + dz * basis.x);
			try {
				this.aimAtScreenPoint();
				return baseInput.apply(this, args);
			} finally {
				this.joystickVector.set(x, y);
				for (const key of keys) this.pressedKeys.add(key);
			}
		};
		state.pointerChange = () => {
			if (!locked()) {
				if (!releasing && !menuOpen()) state.enabled = false;
				releasing = false;
				release();
				state.resume();
				return;
			}
			if (!state.enabled || !state.canEnter()) { state.suspend(); return; }
			state.engaged = true;
			state.crosshair.hidden = false;
		};
		return state;
	}

	document.addEventListener('pointerlockchange', () => current?.pointerChange());
	document.addEventListener('mousemove', event => current?.mouse(event), true);
	window.addEventListener('pointerdown', event => {
		if (event.button !== 0 || !current?.enabled || current.locked() || !current.canEnter() ||
			!event.composedPath().includes(current.canvas)) return;
		event.preventDefault();
		event.stopImmediatePropagation();
		current.resume(true);
	}, true);
	window.addEventListener('keydown', event => {
		const key = event.key.toLowerCase();
		if (key === 'f6' && current?.host.isActive()) {
			event.preventDefault();
			event.stopImmediatePropagation();
			if (!event.repeat) current.toggle();
			return;
		}
		if (!current?.locked()) return;
		if (!['escape', 'alt', 'i', 'o', 'm', 'enter'].includes(key)) return;
		if (key === 'alt') event.preventDefault();
		if (key === 'escape' || key === 'alt') current.disable();
		else current.suspend();
	}, true);
	function translate() {
		if (!button) return;
		const on = !!current?.enabled;
		button.textContent = (on ? tCustom('speakovFirstPersonOn', 'First person on') : tCustom('speakovFirstPerson', 'First person')) + ' [F6]';
		button.setAttribute('aria-pressed', String(on));
	}
	spkmodI18nRenderers.push(translate);
	return game => {
		if (!desktop) return;
		const host = game?.speakovHost;
		const inSpeakov = !!host?.isActive?.();
		const zone = game?.visualZoneId ?? game?.currentZoneId ?? game?.zoneId;
		if (!inSpeakov && Number(zone) !== 37) {
			if (button) button.hidden = true;
			if (current?.enabled) current.disable();
			return;
		}
		if (!button) {
			button = document.createElement('button');
			button.type = 'button';
			button.id = 'spkmod-speakov-first-person';
			button.style.cssText = 'position:fixed;top:calc(max(12px,env(safe-area-inset-top,0px)) + 100px);left:50%;transform:translateX(-50%);z-index:2147483644;padding:7px 12px;border:1px solid #718199;border-radius:6px;background:#142337;color:white;pointer-events:auto';
			button.onclick = event => {
				event.stopPropagation();
				return current?.toggle();
			};
			translate();
			document.body.append(button);
		}
		if (current?.host !== host) {
			current?.disable();
			current = host && window.spkSpeakovInputBasis ? installed.get(host) || install(host) : null;
			if (current) installed.set(host, current);
		}
		if (inSpeakov) current?.bind();
		else if (current?.enabled) current.disable();
		if (current?.locked() && !current.canEnter()) current.suspend();
		else current?.resume();
		button.hidden = false;
		button.disabled = !(current && inSpeakov);
		if (button.getAttribute('aria-pressed') !== String(!!current?.enabled)) translate();
		button.title = current?.enabled && current.canEnter() && !current.locked()
			? 'Click the playfield to resume first person. F6 turns it off.'
			: 'F6 toggles first person. Alt or Esc frees the cursor.';
	};
})();
