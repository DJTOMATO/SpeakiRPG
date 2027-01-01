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
// 6. PER-PLAYER SKIN APPLICATION & CLEAN RESTORE (LOCAL + REMOTE)
// ============================================================================
const _spkmodAppliedSkins = new Map(); // ownerKey -> { skinId, root, ctrl, attachments, animParts, rainbowMats, hasSpeakovToggleParts, usedReviveHat, fxMode, seq }
const _spkmodAvatarSkinOwner = new WeakMap(); // avatarRoot -> active entry (strict 1-skin-per-avatar lock)
const _spkmodSkinOrigMats = new WeakMap(); // mesh -> live THREE.Material or THREE.Material[] (never stored in userData!)

function spkmodSkinIsValidMat(mat) {
	if (!mat || typeof mat !== "object") return false;
	if (Array.isArray(mat)) {
		return mat.length > 0 && mat.every(m => m && typeof m === "object" && m.isMaterial === true);
	}
	return mat.isMaterial === true;
}

function spkmodSkinGetOrigMat(mesh) {
	if (!mesh) return undefined;
	const wm = _spkmodSkinOrigMats.get(mesh);
	if (wm !== undefined && spkmodSkinIsValidMat(wm)) return wm;
	const ud = mesh.userData?.__spkmodSkinOrigMat;
	if (ud !== undefined && spkmodSkinIsValidMat(ud)) return ud;
	return undefined;
}

function spkmodSkinSetOrigMat(mesh, mat) {
	if (mesh && !_spkmodSkinOrigMats.has(mesh) && spkmodSkinIsValidMat(mat)) {
		_spkmodSkinOrigMats.set(mesh, mat);
	}
}

function spkmodSkinDeleteOrigMat(mesh) {
	if (!mesh) return;
	_spkmodSkinOrigMats.delete(mesh);
	if (mesh.userData && mesh.userData.__spkmodSkinOrigMat !== undefined) {
		delete mesh.userData.__spkmodSkinOrigMat;
	}
}

if (typeof window !== "undefined") window.spkmodSkinGetOrigMat = spkmodSkinGetOrigMat;
let _spkmodSkinGlobalSeq = 0;
const _spkmodRemoteSkinStates = new Map(); // canonicalOwnerKey -> { playerId, playerName, skinId, widthId, updatedAtMs }
const _spkmodRemoteSkinPendingByName = new Map(); // lowerName -> { skinId, widthId }
const _spkmodRemoteSkinPendingById = new Map();   // String(id) -> { skinId, widthId }
let _spkmodSkinForceSyncNow = true;
let _spkmodSkinLastReconcileMs = 0;

function spkmodSkinSafeCloneMat(mat) {
	if (!mat) return mat;
	if (typeof spkmodCloneMaterialSafely === "function") {
		return spkmodCloneMaterialSafely(mat) || mat;
	}
	if (Array.isArray(mat)) return mat.map(m => spkmodSkinSafeCloneMat(m));
	if (typeof mat.clone !== "function") return mat;
	if (mat.type === "OutlineEffect" || mat.name === "OutlineEffect") return null;
	try {
		const cloned = mat.clone();
		if (cloned) {
			if (!cloned.userData) cloned.userData = {};
			if (mat.userData?.outlineParameters) {
				cloned.userData.outlineParameters = Object.assign({}, mat.userData.outlineParameters);
			}
			return cloned;
		}
	} catch (_) {}
	return mat;
}

function spkmodSkinDisposeNode(node) {
	if (!node) return;
	if (node.parent) {
		node.parent.remove(node);
	}
	if (typeof node.traverse === "function") {
		node.traverse(c => {
			if (!c || c.userData?.spkmodSkinSharedGlb) return;
			if (c.isMesh || c.isLine || c.isPoints || c.isSprite) {
				if (c.geometry && !c.isSprite) {
					try { c.geometry.dispose?.(); } catch (_) {}
				}
				if (c.material) {
					const mats = Array.isArray(c.material) ? c.material : [c.material];
					for (const m of mats) {
						if (m && !m.userData?.spkmodSkinSharedMat) {
							if (m.map && !m.map.userData?.spkmodSkinSharedTex && typeof m.map.dispose === "function") {
								try { m.map.dispose(); } catch (_) {}
							}
							try { m.dispose?.(); } catch (_) {}
						}
					}
				}
			}
		});
	}
}

function spkmodSkinRestoreMaterials(root) {
	if (!root || typeof root.traverse !== "function") return;
	root.traverse(child => {
		if (!child || !child.isMesh || child.userData?.spkmodSkinAttachment) return;
		const hadOrig = _spkmodSkinOrigMats.has(child) || (child.userData && child.userData.__spkmodSkinOrigMat !== undefined);
		if (hadOrig) {
			const orig = spkmodSkinGetOrigMat(child);
			const cur = child.material;
			spkmodSkinDeleteOrigMat(child);
			if (child.userData) delete child.userData.__spkmodSkinFxCloned;
			if (orig !== undefined && spkmodSkinIsValidMat(orig)) {
				child.material = orig;
				if (cur && cur !== orig) {
					const arr = Array.isArray(cur) ? cur : [cur];
					const origArr = Array.isArray(orig) ? orig : [orig];
					for (const m of arr) {
						if (m && !m.userData?.spkmodSkinSharedMat && !origArr.includes(m) && typeof m.dispose === "function") {
							try { m.dispose(); } catch (_) {}
						}
					}
				}
			}
		}
	});
}

function spkmodSkinRemoveAttachments(entry, root) {
	if (entry?.character) {
		const { model, mixer, hiddenMeshes, skeletons } = entry.character;
		mixer?.stopAllAction();
		mixer?.uncacheRoot(model);
		for (const [mesh, visible] of hiddenMeshes) mesh.visible = visible;
		for (const skeleton of skeletons) skeleton.dispose();
		entry.character = null;
	}
	if (entry && Array.isArray(entry.attachments)) {
		for (const item of entry.attachments) {
			if (item && item.node) {
				spkmodSkinDisposeNode(item.node);
			}
		}
		entry.attachments = [];
	}
	if (root && typeof root.traverse === "function") {
		const stale = [];
		root.traverse(o => {
			if (o && o.userData && o.userData.spkmodSkinAttachment && (!o.parent || !o.parent.userData?.spkmodSkinAttachment)) {
				stale.push(o);
			}
		});
		for (const s of stale) {
			spkmodSkinDisposeNode(s);
		}
	}
}

function spkmodSkinHideMagicStaff(entry) {
	if (!entry || !entry.root || typeof entry.root.traverse !== "function") return;
	if (!entry.hiddenStaffNodes) entry.hiddenStaffNodes = new Map();
	entry.root.traverse(o => {
		if (o && o.userData && o.userData.speakiMagicStaff === true) {
			if (!entry.hiddenStaffNodes.has(o)) {
				entry.hiddenStaffNodes.set(o, o.visible);
			}
			o.visible = false;
		}
	});
}

function spkmodSkinRestoreMagicStaff(entry) {
	if (!entry || !entry.hiddenStaffNodes) return;
	const hasActiveSpeakovGun = !!(entry.root && typeof entry.root.getObjectByName === "function" && entry.root.getObjectByName("speakov-weapon"));
	if (!hasActiveSpeakovGun) {
		for (const [node, wasVisible] of entry.hiddenStaffNodes) {
			if (node) node.visible = wasVisible;
		}
	}
	entry.hiddenStaffNodes.clear();
}

function spkmodSkinClearOnOwner(ownerKey) {
	const prev = _spkmodAppliedSkins.get(ownerKey);
	if (!prev) return;
	prev.seq = ++_spkmodSkinGlobalSeq;
	if (prev.root) {
		if (_spkmodAvatarSkinOwner.get(prev.root) === prev) {
			_spkmodAvatarSkinOwner.delete(prev.root);
		}
		spkmodSkinRestoreMaterials(prev.root);
		spkmodSkinRemoveAttachments(prev, prev.root);
		spkmodSkinRestoreMagicStaff(prev);
	}
	if (prev.usedReviveHat && prev.ctrl && typeof prev.ctrl.hideReviveHat === "function") {
		// Do not hide if user manually toggled /copter hat
		if (!(ownerKey === "local_self" && (window.spkmodCopterHatActive || window.spkmodCopterHatAllActive))) {
			try { prev.ctrl.hideReviveHat(); } catch (_) {}
		}
	}
	_spkmodAppliedSkins.delete(ownerKey);
}

// Enforce strict 1-skin-per-avatarRoot invariant: evict any other ownerKey bound to root + unconditionally sweep root
function spkmodSkinClearOnRoot(root, keepOwnerKey = null) {
	if (!root) return;
	const existingOwnerEntry = _spkmodAvatarSkinOwner.get(root);
	if (existingOwnerEntry && existingOwnerEntry.ownerKey && existingOwnerEntry.ownerKey !== keepOwnerKey) {
		spkmodSkinClearOnOwner(existingOwnerEntry.ownerKey);
	}
	for (const [k, ent] of [..._spkmodAppliedSkins.entries()]) {
		if (ent && ent.root === root && k !== keepOwnerKey) {
			spkmodSkinClearOnOwner(k);
		}
	}
	spkmodSkinRestoreMaterials(root);
	spkmodSkinRemoveAttachments(null, root);
	if (!keepOwnerKey) {
		_spkmodAvatarSkinOwner.delete(root);
	}
}

function spkmodSkinCharacterPoseLinks(root, sourceMeshes, model, skeletons, character, THREE) {
	const nameOf = name => name.toLowerCase().replace(/[^a-z0-9]/g, "");
	const animatedBones = new Map();
	root.traverse(bone => {
		if (bone.isBone && !bone.userData?.spkmodSkinAttachment) animatedBones.set(nameOf(bone.name), bone);
	});
	const sourceBinds = new Map();
	for (const mesh of sourceMeshes) {
		const { bones, boneInverses } = mesh.skeleton;
		bones.forEach((bone, index) => {
			if (boneInverses[index] && !sourceBinds.has(bone)) {
				sourceBinds.set(bone, { mesh, matrix: boneInverses[index].clone().invert() });
			}
		});
	}
	const targetBones = new Set([...skeletons].flatMap(skeleton => skeleton.bones));
	const facing = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), character.yawOffset || 0);
	const position = new THREE.Vector3();
	const scale = new THREE.Vector3();
	const links = [];
	const mercenaryTorso = { pelvis: "pelvis", spine: "spine", chest: "spine1", head: "head" };
	model.updateMatrixWorld(true);
	model.traverse(target => {
		if (!targetBones.has(target)) return;
		const [part, side] = target.name.toLowerCase().split("-");
		const key = character.npc ? nameOf(target.name) : "bip001" + (side ? side + part : mercenaryTorso[part] || "");
		const source = animatedBones.get(key);
		if (!source) return;
		const bind = sourceBinds.get(source);
		if (!bind && !character.npc) return;
		const offset = target.getWorldQuaternion(new THREE.Quaternion()).premultiply(facing);
		if (bind) {
			const sourceRotation = new THREE.Quaternion();
			bind.matrix.decompose(position, sourceRotation, scale);
			offset.premultiply(sourceRotation.invert());
		} else {
			// The native mesh omits unweighted Biped joints that share the NPC's bind axes.
			offset.identity();
		}
		links.push({
			source, target, offset,
			pelvis: key === "bip001pelvis" && bind ? {
				mesh: bind.mesh,
				sourceRest: position.clone().applyMatrix4(bind.mesh.bindMatrix.clone().invert()),
				targetRest: target.position.clone()
			} : null
		});
	});
	return links.some(link => link.pelvis) ? links : [];
}

const spkmodOutfitterFaceMaterials = new WeakMap();

function spkmodSkinCleanOutfitterFace(model, THREE) {
	const face = model.getObjectByName("Mesh_Face");
	const material = face?.material;
	const texture = material?.map;
	const image = texture?.image;
	if (material?.name !== "Map_Face" || image?.width !== 256 || image?.height !== 256) return;

	let cleaned = spkmodOutfitterFaceMaterials.get(material);
	if (!cleaned) {
		const canvas = document.createElement("canvas");
		canvas.width = image.width;
		canvas.height = image.height;
		const ctx = canvas.getContext("2d");
		if (!ctx) return;
		ctx.drawImage(image, 0, 0);
		// Blend the skin above and below the heavy brow marks while preserving the wink.
		for (const [x, y, width, height] of [[53, 80, 56, 33], [168, 83, 52, 36]]) {
			const patch = ctx.getImageData(x, y, width, height);
			for (let row = 1; row < height - 1; row++) {
				const vertical = row / (height - 1);
				for (let col = 1; col < width - 1; col++) {
					const blend = Math.min(row, height - 1 - row, col, width - 1 - col, 4) / 4;
					for (let channel = 0; channel < 3; channel++) {
						const top = col * 4 + channel;
						const bottom = top + (height - 1) * width * 4;
						const pixel = top + row * width * 4;
						const skin = patch.data[top] * (1 - vertical) + patch.data[bottom] * vertical;
						patch.data[pixel] += (skin - patch.data[pixel]) * blend;
					}
				}
			}
			ctx.putImageData(patch, x, y);
		}
		cleaned = material.clone();
		cleaned.map = texture.clone();
		cleaned.map.source = new THREE.Source(canvas);
		cleaned.map.needsUpdate = true;
		spkmodOutfitterFaceMaterials.set(material, cleaned);
	}
	face.material = cleaned;
}

// Asset promises can resolve together. Admit one construction stage per frame,
// with breathing room between stages, even when several players arrive at once.
function spkmodWaitForSkinBuildTurn(isAborted) {
	return spkmodWaitForCosmeticBuildTurn("skins", () => !spkmodIsSkinsSystemEnabled() || isAborted());
}

function spkmodCancelSkinBuildTurns() {
	spkmodCancelCosmeticBuildTurns("skins");
}

async function spkmodSkinApplyCharacter(entry, character, isAborted) {
	if (isAborted()) return false;
	const THREE = await spkmodEnsureThree();
	if (isAborted()) return false;
	if (!THREE?.AnimationMixer) return false;
	const gltf = await spkmodLoadGlbScene(character.url);
	if (!gltf?.scene || isAborted()) return false;
	if (!await spkmodWaitForSkinBuildTurn(isAborted)) return false;

	const root = entry.root;
	const hiddenMeshes = new Map();
	root.traverse(node => {
		if (!node.isSkinnedMesh || !node.skeleton || node.userData?.spkmodSkinAttachment) return;
		hiddenMeshes.set(node, node.visible);
	});
	root.updateWorldMatrix(true, true);
	const bounds = new THREE.Box3();
	const meshBounds = new THREE.Box3();
	let bodyMesh;
	for (const [mesh, visible] of hiddenMeshes) {
		if (!visible || !mesh.geometry) continue;
		bodyMesh ??= mesh;
		if (!mesh.geometry.boundingBox) mesh.geometry.computeBoundingBox();
		// Measure the original geometry so equipping during a floor emote cannot shrink the skin.
		bounds.union(meshBounds.copy(mesh.geometry.boundingBox).applyMatrix4(mesh.matrixWorld));
	}
	if (!bodyMesh) return false;
	// The native resizer scales the visual branch, while the avatar root stays at ground level.
	let visualBranch = bodyMesh;
	while (visualBranch.parent !== root) visualBranch = visualBranch.parent;
	const visualParent = visualBranch.isMesh || visualBranch.isBone ? root : visualBranch;
	const worldScale = visualParent.getWorldScale(new THREE.Vector3());
	const height = (bounds.max.y - bounds.min.y) / Math.abs(worldScale.y);
	if (!Number.isFinite(height) || height <= 0) return false;

	const model = spkmodCloneSceneWithSkins(gltf.scene);
	if (character.npc === "outfitter") spkmodSkinCleanOutfitterFace(model, THREE);
	const skeletons = new Set();
	model.traverse(node => {
		if (node.isSkinnedMesh && node.skeleton) skeletons.add(node.skeleton);
	});
	// The Shield Mercenary's forearm carries the shield. Use its authored poses to keep it upright.
	let poseLinks = character.useModelAnimations ? [] : spkmodSkinCharacterPoseLinks(root, hiddenMeshes.keys(), model, skeletons, character, THREE);
	const clips = gltf.animations || [];
	const authoredIdle = clips.find(clip => /idle/i.test(clip.name));
	let idle = poseLinks.length ? null : authoredIdle;
	if (poseLinks.length && authoredIdle && character.idleBonePattern) {
		// Keep the authored scissors pose on the left arm and retarget the rest of the rig.
		const tracks = authoredIdle.tracks.filter(track => character.idleBonePattern.test(track.name.split(".")[0]));
		if (tracks.length) {
			const animatedBones = new Set(tracks.map(track => track.name.split(".")[0]));
			poseLinks = poseLinks.filter(link => !animatedBones.has(link.target.name));
			idle = new THREE.AnimationClip(authoredIdle.name, authoredIdle.duration, tracks);
		}
	}
	// Preserve authored character origins: weapons and backpacks skew the mesh bounds.
	spkmodNormalizeObjectSize(model, character.skinScale ?? 1, false, { centerHorizontally: character.centerHorizontally ?? !character.npc });
	const group = new THREE.Group();
	// Inherit the avatar pose and facing, and undo the FBX root's axis conversion for glTF.
	const facing = root.getWorldQuaternion(new THREE.Quaternion()).multiply(root.quaternion.clone().invert());
	group.quaternion.copy(visualParent.getWorldQuaternion(new THREE.Quaternion())).invert().multiply(facing);
	group.rotateY(character.yawOffset || 0);
	const foot = root.getWorldPosition(new THREE.Vector3());
	foot.y = bounds.min.y;
	group.position.copy(visualParent.worldToLocal(foot));
	group.scale.setScalar(height);
	group.add(model);
	spkmodSkinMarkSharedGlb(group);
	spkmodSkinSanitizeObject(group);

	const mixer = idle ? new THREE.AnimationMixer(model) : null;
	const walk = mixer && !poseLinks.length && clips.find(clip => /-walk$/i.test(clip.name));
	const run = mixer && !poseLinks.length && clips.find(clip => /-run$/i.test(clip.name));
	const actions = mixer && {
		idle: mixer.clipAction(idle),
		walk: walk ? mixer.clipAction(walk) : null,
		run: run ? mixer.clipAction(run) : null
	};
	entry.character = {
		model, skeletons, hiddenMeshes, poseLinks, mixer, actions,
		poseRotation: new THREE.Quaternion(), parentRotation: new THREE.Quaternion(),
		poseScale: new THREE.Vector3(), pelvisWorld: new THREE.Vector3(), pelvisDelta: new THREE.Vector3(),
		action: actions?.idle.play(),
		position: root.getWorldPosition(new THREE.Vector3()),
		lastFrame: null
	};
	entry.attachments.push({ node: group });
	visualParent.add(group);
	for (const mesh of hiddenMeshes.keys()) mesh.visible = false;
	entry.hideMagicStaff = true;
	spkmodSkinHideMagicStaff(entry);
	spkmodSkinAnimateCharacter(entry, performance.now(), new THREE.Vector3());
	return true;
}

function spkmodSkinAnimateCharacter(entry, nowMs, position) {
	const character = entry.character;
	const { poseLinks, mixer, actions, poseRotation, parentRotation, poseScale, pelvisWorld, pelvisDelta } = character;
	if (poseLinks.length) entry.root.updateWorldMatrix(true, true);
	for (const { source, target, offset, pelvis } of poseLinks) {
		source.matrixWorld.decompose(position, poseRotation, poseScale);
		target.parent.getWorldQuaternion(parentRotation);
		target.quaternion.copy(parentRotation.invert()).multiply(poseRotation).multiply(offset);
		if (pelvis) {
			// Compare against the native mesh's bind pose under its current potion scale.
			pelvisDelta.copy(pelvis.sourceRest).applyMatrix4(pelvis.mesh.matrixWorld).negate().add(position);
			pelvisWorld.copy(pelvis.targetRest);
			target.parent.localToWorld(pelvisWorld).add(pelvisDelta);
			target.position.copy(target.parent.worldToLocal(pelvisWorld));
		}
	}
	if (!mixer) return;

	entry.root.getWorldPosition(position);
	const dt = character.lastFrame === null ? 0 : (nowMs - character.lastFrame) / 1000;
	const distance = Math.hypot(position.x - character.position.x, position.z - character.position.z);
	const speed = dt > 0 && dt < 0.25 && distance < 1.5 ? distance / dt : 0;
	const next = (speed > 3 && actions.run) || (speed > 0.18 && actions.walk) || actions.idle;
	if (next !== character.action) {
		character.action.fadeOut(0.15);
		next.reset().fadeIn(0.15).play();
		character.action = next;
	}
	character.lastFrame = nowMs;
	character.position.copy(position);
	mixer.update(Math.min(dt, 0.05));
}

function spkmodSkinApplyMaterialFx(root, fxMode) {
	const fxMats = [];
	if (!root || typeof root.traverse !== "function") return fxMats;
	root.traverse(child => {
		if (!child || !child.isMesh || !child.material || child.userData?.spkmodSkinAttachment) return;
		if (typeof spkmodIsOutlineMaterial === "function" && spkmodIsOutlineMaterial(child.material)) return;
		spkmodSkinSetOrigMat(child, child.material);
		child.material = Array.isArray(child.material)
			? child.material.map(m => spkmodSkinSafeCloneMat(m) || m)
			: (spkmodSkinSafeCloneMat(child.material) || child.material);
		child.userData.__spkmodSkinFxCloned = true;

		const mats = Array.isArray(child.material) ? child.material : [child.material];
		for (const m of mats) {
			if (!m) continue;
			if (!m.userData) m.userData = {};
			if (fxMode === "ghost") {
				m.transparent = true;
				m.opacity = 0.56;
				if (m.color?.setHex) m.color.setHex(0x99f6e4);
				if (m.emissive?.setHex) m.emissive.setHex(0x22d3ee);
				if (m.emissiveIntensity !== undefined) m.emissiveIntensity = 0.45;
			} else if (fxMode === "ice") {
				m.transparent = true;
				m.opacity = 0.84;
				if (m.color?.setHex) m.color.setHex(0xbae6fd);
				if (m.emissive?.setHex) m.emissive.setHex(0x38bdf8);
				if (m.emissiveIntensity !== undefined) m.emissiveIntensity = 0.32;
			} else if (fxMode === "shadow") {
				if (m.color?.setHex) m.color.setHex(0x0b0b0f);
				if (m.emissive?.setHex) m.emissive.setHex(0x2e1065);
				if (m.emissiveIntensity !== undefined) m.emissiveIntensity = 0.55;
			} else if (fxMode === "gold") {
				if (m.color?.setHex) m.color.setHex(0xffd700);
				if (m.emissive?.setHex) m.emissive.setHex(0xb45309);
				if (m.emissiveIntensity !== undefined) m.emissiveIntensity = 0.38;
			}
			m.needsUpdate = true;
			fxMats.push(m);
		}
	});
	return fxMats;
}

function spkmodSkinApplyRecolorTexture(root, tex) {
	if (!root || !tex || typeof root.traverse !== "function") return;
	root.traverse(child => {
		if (!child || !child.isMesh || !child.material || child.userData?.spkmodSkinAttachment) return;
		if (typeof spkmodIsOutlineMaterial === "function" && spkmodIsOutlineMaterial(child.material)) return;
		const mats = Array.isArray(child.material) ? child.material : [child.material];
		const isBodyMat = (m) => m && typeof m.name === "string" && m.name.toLowerCase().includes("body") && m.map !== null;
		if (!mats.some(isBodyMat)) return;
		spkmodSkinSetOrigMat(child, child.material);
		const replaced = mats.map(m => {
			if (!isBodyMat(m)) return m;
			const cm = spkmodSkinSafeCloneMat(m);
			if (cm && cm !== m) {
				cm.map = tex;
				cm.needsUpdate = true;
				return cm;
			}
			return m;
		});
		child.material = Array.isArray(child.material) ? replaced : replaced[0];
	});
}

async function spkmodApplySkinToAvatar(ownerKey, skinId, avatarRoot, animCtrl) {
	if (!spkmodIsSkinsSystemEnabled()) return;
	if (!skinId || skinId === "none" || skinId === "off") {
		spkmodSkinClearOnOwner(ownerKey);
		if (ownerKey === "local_self") spkmodSetLocalModNativeSkinCode(null);
		if (avatarRoot) spkmodSkinClearOnRoot(avatarRoot);
		return;
	}
	const skin = SPKMOD_SKINS_BY_ID.get(skinId);
	if (!skin) {
		spkmodSkinClearOnOwner(ownerKey);
		if (ownerKey === "local_self") spkmodSetLocalModNativeSkinCode(null);
		if (avatarRoot) spkmodSkinClearOnRoot(avatarRoot);
		return;
	}
	if (skin.nativeSkinCode) {
		spkmodSkinClearOnOwner(ownerKey);
		if (avatarRoot) spkmodSkinClearOnRoot(avatarRoot);
		if (ownerKey === "local_self") {
			spkmodSetLocalModNativeSkinCode(skin.nativeSkinCode);
		}
		return;
	}
	if (ownerKey === "local_self" && _spkmodActiveModNativeSkinCode) {
		spkmodSetLocalModNativeSkinCode(null);
	}
	if (!avatarRoot || avatarRoot.userData?.skinAvatarRoot === true) {
		spkmodSkinClearOnOwner(ownerKey);
		if (avatarRoot) spkmodSkinClearOnRoot(avatarRoot);
		return;
	}

	const existing = _spkmodAppliedSkins.get(ownerKey);
	if (existing && existing.skinId === skin.id && existing.root === avatarRoot &&
		existing.zoneId === (typeof gameState !== "undefined" ? gameState?.zoneId : null) &&
		_spkmodAvatarSkinOwner.get(avatarRoot) === existing && !(existing.retryAt <= performance.now())) {
		// Ensure revive hat stays visible if needed
		if (existing.usedReviveHat && animCtrl && typeof animCtrl.showReviveHat === "function") {
			if (!animCtrl.reviveHatVisible) {
				try { animCtrl.showReviveHat(); } catch (_) {}
			}
		}
		return;
	}

	// Strictly clear any previous skin on this ownerKey AND any other ownerKey bound to the same avatarRoot,
	// plus unconditionally sweep any orphaned skin attachments on avatarRoot!
	spkmodSkinClearOnOwner(ownerKey);
	spkmodSkinClearOnRoot(avatarRoot);

	const seq = ++_spkmodSkinGlobalSeq;
	const entry = {
		ownerKey,
		skinId: skin.id,
		zoneId: typeof gameState !== "undefined" ? gameState?.zoneId : null,
		root: avatarRoot,
		ctrl: animCtrl || null,
		attachments: [],
		animParts: [],
		rainbowMats: null,
		hasSpeakovToggleParts: false,
		usedReviveHat: false,
		hideMagicStaff: !!skin.hideMagicStaff,
		hiddenStaffNodes: new Map(),
		fxMode: skin.fxMode || null,
		seq
	};
	_spkmodAppliedSkins.set(ownerKey, entry);
	_spkmodAvatarSkinOwner.set(avatarRoot, entry);

	const buildZone = typeof gameState !== "undefined" ? gameState?.zoneId : null;
	const buildScene = typeof gameState !== "undefined" ? gameState?.scene : null;
	const isAborted = () => {
		const cur = _spkmodAppliedSkins.get(ownerKey);
		return !spkmodIsSkinsSystemEnabled() ||
			(typeof gameState !== "undefined" && (gameState?.zoneId !== buildZone || gameState?.scene !== buildScene)) ||
			!cur || cur !== entry || cur.seq !== seq || cur.root !== avatarRoot || _spkmodAvatarSkinOwner.get(avatarRoot) !== entry;
	};
	const three = await spkmodEnsureThree();
	if (!three || !await spkmodWaitForSkinBuildTurn(isAborted)) {
		if (_spkmodAppliedSkins.get(ownerKey) === entry) spkmodSkinClearOnOwner(ownerKey);
		return;
	}

	if (skin.characterModel) {
		try {
			if (await spkmodSkinApplyCharacter(entry, skin.characterModel, isAborted) || isAborted()) return;
		} catch (err) {
			if (isAborted()) return;
			console.warn("[SpeakiMod+ Skins] Failed to load character:", skin.id, err);
			spkmodSkinRemoveAttachments(entry, null);
		}
		entry.retryAt = performance.now() + 15000;
		return;
	}

	if (entry.hideMagicStaff) {
		spkmodSkinHideMagicStaff(entry);
	}

	// 1. Outfit Texture Recolor
	if (skin.recolor) {
		const tex = await spkmodGetRecoloredBodyTexture(skin.id, skin.recolor);
		if (isAborted()) return;
		if (tex) spkmodSkinApplyRecolorTexture(avatarRoot, tex);
	}

	// 2. Native Revive Pumpkin Copter Hat
	if (skin.useNativeReviveHat && animCtrl && typeof animCtrl.showReviveHat === "function") {
		if (isAborted()) return;
		try {
			animCtrl.showReviveHat();
			entry.usedReviveHat = true;
		} catch (_) {}
	}

	// 3. 3D Costume Attachments
	if (skin.costumeBuilder) {
		if (isAborted()) return;
		// Final pre-build sweep in case an earlier overlapped build left partial nodes
		spkmodSkinRemoveAttachments(null, avatarRoot);
		let built = null;
		try {
			built = await spkmodBuildCostumeAttachments(skin, avatarRoot, isAborted);
		} catch (err) {
			console.warn("[SpeakiMod+ Skins] Failed to build costume attachments:", skin.id, err);
			if (!isAborted()) spkmodSkinRemoveAttachments(null, avatarRoot);
			return;
		}
		if (isAborted()) {
			if (built) spkmodSkinRemoveAttachments(built, null);
			return;
		}
		if (built) {
			entry.attachments = built.attachments || [];
			entry.animParts = built.animParts || [];
			entry.hasSpeakovToggleParts = entry.attachments.some(a => a && a.node && a.node.userData?.spkmodHideInSpeakov);
		}
	}

	// 4. Special Material FX
	if (skin.fxMode) {
		if (isAborted()) return;
		const fxMats = spkmodSkinApplyMaterialFx(avatarRoot, skin.fxMode);
		if (skin.fxMode === "rainbow") {
			entry.rainbowMats = fxMats;
		}
	}
}

// ============================================================================
// 7. PLAYER WIDE ("FAT") BODY MODIFIER ENGINE (FROM BURGER SHOP spkmodCA)
//    - Scales pelvis bone horizontally on X & Z axes in scene.onBeforeRender
//    - Preserves head (and hats!), hand props & body skin attachments unstretched via matrix inversion
//    - Restores cleanly in scene.onAfterRender so animations/physics stay pure
// ============================================================================
var spkmodPlayerFat = {
	entries: new Map(), // ownerKey -> { root, pel, head, hands, back, ap, p0, M, scale, rel }
	pelvisRe: /pelvis|hip/i,
	headRe: /head/i,
	spineRe: /spine/i
};
if (typeof window !== "undefined") window.spkmodPlayerFat = spkmodPlayerFat;

let _spkmodPFMatH1 = null;
let _spkmodPFMatInv = null;
const _spkmodPFPropMats = [];
const _spkmodPFHostPos = [];

function spkmodPFAxes(bone, cont) {
	const B = bone.matrixWorld.elements, C = cont.matrixWorld.elements;
	const norm = (e, o) => {
		const l = Math.hypot(e[o], e[o + 1], e[o + 2]) || 1;
		return [e[o] / l, e[o + 1] / l, e[o + 2] / l];
	};
	const axes = ["x", "y", "z"];
	const cx = norm(C, 0), cy = norm(C, 4), cz = norm(C, 8);
	const pick = (c, exclude) => {
		let best = "x", bd = -1;
		for (let k = 0; k < 3; k++) {
			const a = axes[k];
			if (a === exclude) continue;
			const b = norm(B, k * 4);
			const d = Math.abs(b[0] * c[0] + b[1] * c[1] + b[2] * c[2]);
			if (d > bd) { bd = d; best = a; }
		}
		return best;
	};
	let ax = pick(cx);
	let az = pick(cz);
	if (ax === az) {
		const ay = pick(cy);
		ax = pick(cx, ay);
		az = pick(cz, ax === ay ? ay : ax);
		if (az === ay) az = axes.find(a => a !== ax && a !== ay) || az;
	}
	return { x: ax, z: az };
}

const _spkmodPFScratchProps = [];

function spkmodPFCollectBackBones(pel, head, hands) {
	const back = [];
	if (!pel) return back;
	const skip = /head|hand|finger|nub|toe|foot|thigh|calf/i;
	const walk = (o) => {
		if (!o || o === head) return;
		if (o.isBone && !skip.test(o.name) && (!hands || hands.indexOf(o) < 0)) {
			back.push(o);
		}
		const ch = o.children;
		if (ch) {
			for (let i = 0; i < ch.length; i++) walk(ch[i]);
		}
	};
	walk(pel);
	return back;
}

function spkmodPFCollectPropsFromBones(bones, out) {
	if (!bones) return;
	for (let i = 0; i < bones.length; i++) {
		const ch = bones[i] && bones[i].children;
		if (!ch) continue;
		for (let j = 0; j < ch.length; j++) {
			const c = ch[j];
			if (c && !c.isBone && (c.userData?.lunchPropHolder === true || c.userData?.speakiMagicStaff === true || c.userData?.spkmodCookingProp === true || c.userData?.spkmodSkinHandProp === true || c.userData?.spkmodSkinAttachment === true || c.name === "speakov-weapon")) {
				out.push(c);
			}
		}
	}
}

function spkmodPFCollectHandProps(entry, out = []) {
	out.length = 0;
	if (!entry) return out;
	if (!entry.back && entry.pel) {
		entry.back = spkmodPFCollectBackBones(entry.pel, entry.head, entry.hands);
	}
	spkmodPFCollectPropsFromBones(entry.hands, out);
	spkmodPFCollectPropsFromBones(entry.back, out);
	return out;
}

function spkmodPFRelease(entry) {
	if (!entry || entry.rel) return;
	entry.rel = true;
	if (entry.pel) {
		entry.pel.scale[entry.ap.x] = entry.p0.x;
		entry.pel.scale[entry.ap.z] = entry.p0.z;
		entry.pel.updateMatrix();
	}
	if (entry.head) {
		entry.head.matrixAutoUpdate = true;
		entry.head.updateMatrix();
	}
	const props = spkmodPFCollectHandProps(entry, _spkmodPFScratchProps);
	for (let i = 0; i < props.length; i++) {
		props[i].matrixAutoUpdate = true;
		props[i].updateMatrix();
	}
	if (entry.pel) {
		entry.pel.updateMatrixWorld(true);
	} else if (entry.root) {
		entry.root.updateMatrixWorld(true);
	}
}

function spkmodPFReleaseAll() {
	for (const e of spkmodPlayerFat.entries.values()) {
		spkmodPFRelease(e);
	}
	spkmodPlayerFat.entries.clear();
}

function spkmodPFSetTarget(ownerKey, avatarRoot, widthScale) {
	const scaleNum = Number(widthScale) || 1.0;
	const existing = spkmodPlayerFat.entries.get(ownerKey);
	if (!avatarRoot || avatarRoot.userData?.skinAvatarRoot === true || scaleNum <= 1.001) {
		if (existing) {
			spkmodPFRelease(existing);
			spkmodPlayerFat.entries.delete(ownerKey);
		}
		return;
	}
	if (existing && existing.root === avatarRoot) {
		existing.scale = scaleNum;
		return;
	}
	if (existing) {
		spkmodPFRelease(existing);
		spkmodPlayerFat.entries.delete(ownerKey);
	}
	// Evict any stale alias key bound to the same avatarRoot so pelvis scaling never stacks
	for (const [k, ent] of [...spkmodPlayerFat.entries.entries()]) {
		if (k !== ownerKey && ent && ent.root === avatarRoot) {
			spkmodPFRelease(ent);
			spkmodPlayerFat.entries.delete(k);
		}
	}
	const bones = [];
	avatarRoot.traverse(o => { if (o && o.isBone) bones.push(o); });
	const pel = bones.find(b => spkmodPlayerFat.pelvisRe.test(b.name)) || bones.find(b => spkmodPlayerFat.spineRe.test(b.name));
	const head = bones.find(b => spkmodPlayerFat.headRe.test(b.name) && !/nub|end/i.test(b.name));
	if (!pel || !head || pel === head || !head.parent) return;
	const hands = bones.filter(b => /hand/i.test(b.name) && !/nub|finger/i.test(b.name));
	const back = spkmodPFCollectBackBones(pel, head, hands);
	avatarRoot.updateMatrixWorld(true);
	const ap = spkmodPFAxes(pel, avatarRoot);
	const px = pel.scale[ap.x], pz = pel.scale[ap.z];
	if (!px || !pz || !isFinite(px) || !isFinite(pz) || ap.x === ap.z) return;

	spkmodPlayerFat.entries.set(ownerKey, {
		root: avatarRoot,
		pel,
		head,
		hands,
		back,
		ap,
		p0: { x: px, z: pz },
		M: head.matrix.constructor,
		scale: scaleNum,
		rel: true
	});
	spkmodEnsurePlayerFatSceneHook();
}

function spkmodPFApplyAll() {
	if (!spkmodIsSkinsSystemEnabled() || spkmodPlayerFat.entries.size === 0) return;
	const gs = typeof gameState !== "undefined" ? gameState : (typeof window !== "undefined" ? window.gameState : null);
	const camPos = gs?.camera?.position || gs?.playerContainer?.position || null;
	const MAX_REMOTE_PF_DIST_SQ = 45 * 45;
	for (const [key, e] of spkmodPlayerFat.entries) {
		if (!e.root || !e.root.parent || e.scale <= 1.001) {
			spkmodPFRelease(e);
			if (!e.root || !e.root.parent) spkmodPlayerFat.entries.delete(key);
			continue;
		}
		if (e.root.visible === false || e.root.parent.visible === false) continue;
		if (key !== "local_self" && camPos) {
			let cont = e.container;
			if (!cont || !cont.parent) {
				let p = e.root.parent;
				while (p && p.parent && p.parent !== gs?.scene) p = p.parent;
				cont = p || e.root.parent;
				e.container = cont;
			}
			const rPos = cont?.position;
			if (rPos) {
				const dx = rPos.x - camPos.x;
				const dz = rPos.z - camPos.z;
				if (dx * dx + dz * dz > MAX_REMOTE_PF_DIST_SQ) {
					if (!e.rel) spkmodPFRelease(e);
					continue;
				}
			}
		}
		const pel = e.pel, head = e.head, neck = head.parent;
		if (!pel || !head || !neck) continue;
		if (!_spkmodPFMatH1 || _spkmodPFMatH1.constructor !== e.M) {
			_spkmodPFMatH1 = new e.M();
			_spkmodPFMatInv = new e.M();
			_spkmodPFPropMats.length = 0;
			_spkmodPFHostPos.length = 0;
		}
		const props = spkmodPFCollectHandProps(e, _spkmodPFScratchProps);
		e.rel = false;
		head.matrixAutoUpdate = true;
		for (let i = 0; i < props.length; i++) props[i].matrixAutoUpdate = true;

		pel.scale[e.ap.x] = e.p0.x;
		pel.scale[e.ap.z] = e.p0.z;
		pel.updateMatrix();
		e.root.updateMatrixWorld(true);
		_spkmodPFMatH1.copy(head.matrixWorld);

		// Snapshot unstretched hand prop & body skin attachment world matrices
		let propCount = 0;
		for (let i = 0; i < props.length; i++) {
			const h = props[i];
			const hand = h.parent;
			if (!hand) continue;
			let pm = _spkmodPFPropMats[propCount];
			if (!pm || pm.constructor !== e.M) {
				pm = new e.M();
				_spkmodPFPropMats[propCount] = pm;
			}
			pm.copy(h.matrixWorld);
			const hp = _spkmodPFHostPos[propCount] || (_spkmodPFHostPos[propCount] = [0, 0, 0]);
			const hw = hand.matrixWorld.elements;
			hp[0] = hw[12];
			hp[1] = hw[13];
			hp[2] = hw[14];
			props[propCount] = h;
			propCount++;
		}

		// Apply wide horizontal pelvis scale (update only pelvis subtree instead of re-traversing full avatarRoot)
		pel.scale[e.ap.x] = e.p0.x * e.scale;
		pel.scale[e.ap.z] = e.p0.z * e.scale;
		pel.updateMatrix();
		pel.updateMatrixWorld(true);

		// Keep head (and attached hats!) unstretched at its exact world neck attachment point
		const ne = neck.matrixWorld;
		if (typeof ne.determinant !== "function" || Math.abs(ne.determinant()) >= 1e-10) {
			const he = head.matrixWorld.elements;
			_spkmodPFMatH1.elements[12] = he[12];
			_spkmodPFMatH1.elements[13] = he[13];
			_spkmodPFMatH1.elements[14] = he[14];
			head.matrix.copy(_spkmodPFMatInv.copy(ne).invert().multiply(_spkmodPFMatH1));
			head.matrixAutoUpdate = false;
			head.updateMatrixWorld(true);
		}

		// Keep held weapons/props rigid & body skin attachments unstretched/undisplaced
		for (let i = 0; i < propCount; i++) {
			const h = props[i];
			const hand = h.parent;
			if (!hand) continue;
			const hm = hand.matrixWorld;
			if (typeof hm.determinant === "function" && Math.abs(hm.determinant()) < 1e-10) continue;
			const pm = _spkmodPFPropMats[i];
			if (h.userData?.spkmodSkinAttachment === true && h.userData?.spkmodSkinHandProp !== true) {
				const hp = _spkmodPFHostPos[i];
				const p = pm.elements;
				const hh = hm.elements;
				p[12] = hh[12] + (p[12] - hp[0]);
				p[13] = hh[13] + (p[13] - hp[1]);
				p[14] = hh[14] + (p[14] - hp[2]);
			} else {
				const he = h.matrixWorld.elements;
				pm.elements[12] = he[12];
				pm.elements[13] = he[13];
				pm.elements[14] = he[14];
			}
			h.matrix.copy(_spkmodPFMatInv.copy(hm).invert().multiply(pm));
			h.matrixAutoUpdate = false;
			h.updateMatrixWorld(true);
		}
	}
}

function spkmodPFRestoreAfterRender() {
	for (const e of spkmodPlayerFat.entries.values()) {
		if (!e.rel) spkmodPFRelease(e);
	}
}

function spkmodEnsurePlayerFatSceneHook() {
	const gs = typeof gameState !== "undefined" ? gameState : (typeof window !== "undefined" ? window.gameState : null);
	const scene = gs && gs.scene;
	if (!scene) return false;
	if (scene.__spkmodPFBeforeHooked && scene.__spkmodPFAfterHooked) {
		return true;
	}
	if (!scene.__spkmodPFBeforeHooked) {
		scene.__spkmodPFBeforeHooked = true;
		const prevBefore = scene.onBeforeRender;
		scene.onBeforeRender = function(renderer, sc, camera, ...rest) {
			if (typeof prevBefore === "function") {
				try { prevBefore.call(this, renderer, sc, camera, ...rest); } catch (_) {}
			}
			const curGs = typeof gameState !== "undefined" ? gameState : (typeof window !== "undefined" ? window.gameState : null);
			if (!curGs || sc !== curGs.scene) return;
			try {
				if (!spkmodIsSkinsSystemEnabled()) {
					if (spkmodPlayerFat.entries.size > 0) spkmodPFReleaseAll();
					return;
				}
				spkmodPFApplyAll();
			} catch (_) {}
		};
	}
	if (!scene.__spkmodPFAfterHooked) {
		scene.__spkmodPFAfterHooked = true;
		let alreadyInChain = false;
		let cursor = scene.onAfterRender;
		let guard = 0;
		while (typeof cursor === "function" && guard++ < 32) {
			if (cursor === scene.__spkmodPFAfterFn || cursor.__spkmodPFInChain) {
				alreadyInChain = true;
				break;
			}
			cursor = cursor.__spkmodPrevAfter;
		}
		if (!alreadyInChain) {
			const prevAfter = scene.onAfterRender;
			const wrappedAfter = function(renderer, sc, camera, ...rest) {
				if (typeof prevAfter === "function") {
					try { prevAfter.call(this, renderer, sc, camera, ...rest); } catch (_) {}
				}
				const curGs = typeof gameState !== "undefined" ? gameState : (typeof window !== "undefined" ? window.gameState : null);
				if (!curGs || sc !== curGs.scene || spkmodPlayerFat.entries.size === 0) return;
				try {
					spkmodPFRestoreAfterRender();
				} catch (_) {}
			};
			wrappedAfter.__spkmodPFInChain = true;
			wrappedAfter.__spkmodPrevAfter = prevAfter;
			scene.__spkmodPFAfterFn = wrappedAfter;
			scene.onAfterRender = wrappedAfter;
		}
	}
	return true;
}

// ============================================================================
// 8. UNIFIED SYNC BRIDGE WITH PET BROADCAST (:pet_<pet>_s_<skin>_f_<width>:)
// ============================================================================
let _spkmodSkinHadBroadcast = false;
let _spkmodSkinLastObservedZoneId = null;
let _spkmodSkinLastObservedRemoteCount = 0;
let _spkmodSkinNeedsZoneSync = false;

window.spkmodGetActiveSkinBroadcastState = function() {
	const enabled = spkmodIsSkinsSystemEnabled();
	const isTestUnlock = !!window.spkmodSkinSettings.unlockAllTest;
	const shareInChat = spkmodIsSkinChatSharingEnabled() && !isTestUnlock;
	const nativeBlocked = spkmodHasNativeLocalSkin();
	const rawSkinId = (enabled && !nativeBlocked && !isTestUnlock && window.spkmodSkinSettings.equippedId) || null;
	const skinObj = rawSkinId ? SPKMOD_SKINS_BY_ID.get(rawSkinId) : null;
	const skinId = (skinObj && spkmodIsSkinLegitimatelyUnlocked(skinObj)) ? skinObj.id : null;
	const rawWidthId = (enabled && !nativeBlocked && !isTestUnlock && window.spkmodSkinSettings.widthId && window.spkmodSkinSettings.widthId !== "normal")
		? window.spkmodSkinSettings.widthId
		: null;
	const widthObj = rawWidthId ? SPKMOD_BODY_WIDTHS_BY_ID.get(rawWidthId) : null;
	const widthId = (widthObj && spkmodIsWidthLegitimatelyUnlocked(widthObj)) ? widthObj.id : null;
	return {
		enabled,
		shareInChat,
		skinId,
		widthId,
		hadBroadcastSkinOrWidth: _spkmodSkinHadBroadcast
	};
};

window.spkmodMarkSkinBroadcastSent = function(hasSkinOrWidth) {
	_spkmodSkinHadBroadcast = !!hasSkinOrWidth;
	_spkmodSkinNeedsZoneSync = false;
};

function spkmodTriggerSkinSyncBroadcast(opts = {}) {
	if (!spkmodIsSkinChatSharingEnabled() || window.spkmodSkinSettings.unlockAllTest) return;
	const eqSkin = window.spkmodSkinSettings.equippedId ? SPKMOD_SKINS_BY_ID.get(window.spkmodSkinSettings.equippedId) : null;
	const eqWidth = window.spkmodSkinSettings.widthId ? SPKMOD_BODY_WIDTHS_BY_ID.get(window.spkmodSkinSettings.widthId) : null;
	const hasActive = !!(
		(eqSkin && spkmodIsSkinLegitimatelyUnlocked(eqSkin)) ||
		(eqWidth && eqWidth.id !== "normal" && spkmodIsWidthLegitimatelyUnlocked(eqWidth))
	);
	const rCount = (typeof spkmodGetRemotePlayerCount === "function") ? spkmodGetRemotePlayerCount() : ((typeof gameState !== "undefined" && gameState?.remotePlayers?.remotePlayers?.size) || 0);
	if (hasActive && rCount === 0) {
		_spkmodSkinNeedsZoneSync = true;
	}
	if (typeof window.spkmodQueueUnifiedPetSkinBroadcast === "function") {
		window.spkmodQueueUnifiedPetSkinBroadcast(opts);
	}
}

function spkmodResolveRemotePlayerForSkin(playerId, playerName) {
	if (typeof gameState === "undefined" || !gameState?.remotePlayers?.remotePlayers) return null;
	const rMap = gameState.remotePlayers.remotePlayers;
	if (playerId != null && typeof playerId !== "object") {
		const rawStr = String(playerId).trim();
		const stripped = rawStr.replace(/^(?:remote|player|user|bubble)[_:-]+/i, "");
		for (const k of [playerId, Number(playerId), rawStr, stripped, Number(stripped)]) {
			if (k === "" || (typeof k === "number" && Number.isNaN(k))) continue;
			const byId = rMap.get(k);
			if (byId) return { key: String(k), rp: byId };
		}
	}
	const lower = typeof playerName === "string" ? playerName.trim().toLowerCase() : "";
	if (lower) {
		for (const [k, rp] of rMap) {
			const rName = (rp?.info?.__spkmodOrigName || rp?.info?.name || "").trim().toLowerCase();
			if (rName && rName === lower) return { key: String(k), rp };
		}
	}
	return null;
}

window.spkmodHandleIncomingSkinState = function(playerId, playerName, skinIdRaw, widthIdRaw, hasSkin, hasWidth) {
	// Never allow raw Object3D values to become "[object Object]" owner keys
	if (playerId != null && typeof playerId === "object") {
		if (!playerName) playerName = playerId.info?.__spkmodOrigName || playerId.info?.name || playerId.name || "";
		playerId = playerId.info?.playerId ?? playerId.info?.id ?? playerId.playerId ?? playerId.id ?? null;
	}
	let cleanName = typeof playerName === "string" ? playerName.trim() : "";
	let cleanId = (playerId != null && String(playerId).trim() !== "") ? playerId : null;

	// Canonicalize against live remotePlayers map so chatBox.append & chatBubbles.show ALWAYS share one key
	const resolved = spkmodResolveRemotePlayerForSkin(cleanId, cleanName);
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

	// Merge and evict any existing alias entries belonging to the exact same player (prevents multi-skin stacking!)
	let prev = _spkmodRemoteSkinStates.get(ownerKey) || null;
	for (const [k, st] of [..._spkmodRemoteSkinStates.entries()]) {
		if (k === ownerKey || !st) continue;
		const stLower = (st.playerName || "").trim().toLowerCase();
		const sameName = !!(lowerName && stLower && stLower === lowerName);
		const sameId = !!(cleanId != null && st.playerId != null && String(st.playerId) === String(cleanId));
		let sameResolved = false;
		if (!sameName && !sameId && resolved) {
			const otherRes = spkmodResolveRemotePlayerForSkin(st.playerId, st.playerName);
			if (otherRes && otherRes.key === resolved.key) sameResolved = true;
		}
		if (sameName || sameId || sameResolved) {
			if (!prev || (st.updatedAtMs || 0) > (prev.updatedAtMs || 0)) {
				prev = st;
			}
			_spkmodRemoteSkinStates.delete(k);
			spkmodSkinClearOnOwner(k);
			spkmodPFSetTarget(k, null, 1.0);
		}
	}
	if (!prev) {
		prev = {
			playerId: cleanId,
			playerName: cleanName,
			skinId: null,
			widthId: "normal",
			updatedAtMs: 0
		};
	}

	const nextSkinId = hasSkin
		? ((!skinIdRaw || skinIdRaw === "none" || skinIdRaw === "off") ? null : skinIdRaw.toLowerCase())
		: prev.skinId;
	const nextWidthId = hasWidth
		? ((!widthIdRaw || widthIdRaw === "none" || widthIdRaw === "off" || widthIdRaw === "normal") ? "normal" : widthIdRaw.toLowerCase())
		: prev.widthId;

	const state = {
		playerId: cleanId != null ? cleanId : prev.playerId,
		playerName: cleanName || prev.playerName,
		skinId: (nextSkinId && SPKMOD_SKINS_BY_ID.has(nextSkinId)) ? nextSkinId : null,
		widthId: (nextWidthId && SPKMOD_BODY_WIDTHS_BY_ID.has(nextWidthId)) ? nextWidthId : "normal",
		updatedAtMs: Date.now()
	};

	if (!state.skinId && state.widthId === "normal") {
		_spkmodRemoteSkinStates.delete(ownerKey);
		if (state.playerId != null) _spkmodRemoteSkinPendingById.delete(String(state.playerId));
		if (state.playerName) _spkmodRemoteSkinPendingByName.delete(state.playerName.trim().toLowerCase());
		spkmodSkinClearOnOwner(ownerKey);
		if (resolved && resolved.rp?.avatar?.root) spkmodSkinClearOnRoot(resolved.rp.avatar.root);
		spkmodPFSetTarget(ownerKey, null, 1.0);
		_spkmodSkinForceSyncNow = true;
		return;
	}

	_spkmodRemoteSkinStates.set(ownerKey, state);
	if (state.playerId != null) _spkmodRemoteSkinPendingById.set(String(state.playerId), state);
	if (state.playerName) _spkmodRemoteSkinPendingByName.set(state.playerName.trim().toLowerCase(), state);
	_spkmodSkinForceSyncNow = true;
};

// ============================================================================
// 9. NATIVE IN-GAME COSTUME GUARD (PURE PUMPKIN / WITCH / NER)
//    & EQUIP / UNEQUIP LOCAL SKIN + BODY WIDTH + MASTER ANIMATION LOOP
// ============================================================================
let _spkmodUnequippingNativeSkin = false;
let _spkmodSkinsLastObservedNativeSkin = false;
let _spkmodActiveModNativeSkinCode = null;
let _spkmodLastLocalNativeAppliedGs = null;
const _spkmodRemoteModNativeSkinCodes = new Map(); // String(rpKey) -> nativeSkinCode
const _spkmodPatchedNativeSkinGameStates = new WeakSet();

function spkmodPatchGameStateForModNativeSkins(gs) {
	if (!gs || typeof gs !== "object") return;
	const la = (gs.parts && gs.parts.localAvatar) || gs;
	if (typeof la.effectiveLocalSkinCode === "function" && !_spkmodPatchedNativeSkinGameStates.has(la)) {
		_spkmodPatchedNativeSkinGameStates.add(la);
		const origEffectiveLocalSkinCode = la.effectiveLocalSkinCode;
		la.effectiveLocalSkinCode = function(...args) {
			const origCode = origEffectiveLocalSkinCode.apply(this, args);
			if (origCode) return origCode;
			const mySkinId = Number(((this && this.mySkinItemId) ?? gs.mySkinItemId) || 0);
			if (_spkmodActiveModNativeSkinCode && mySkinId === 0 && spkmodIsSkinsSystemEnabled()) {
				return _spkmodActiveModNativeSkinCode;
			}
			return origCode;
		};
		if (typeof la.forcedSkinCodeOf === "function") {
			const origForcedSkinCodeOf = la.forcedSkinCodeOf;
			la.forcedSkinCodeOf = function(playerId, ...rest) {
				const orig = origForcedSkinCodeOf.call(this, playerId, ...rest);
				if (orig) return orig;
				if (!spkmodIsSkinsSystemEnabled() || window.spkmodSkinSettings.showRemoteSkins === false) return orig;
				if (playerId != null) {
					const forced = _spkmodRemoteModNativeSkinCodes.get(String(playerId));
					if (forced) return forced;
				}
				return orig;
			};
		}
	}
	// Patch RemotePlayersManager.effectiveSkinCode directly so remote Burger Staff A/B skins work even when
	// the viewer hasn't preloaded Burger Shop minigame skins (bypasses game's internal TIt(code) preload gate)
	const rpMgr = gs.remotePlayers;
	if (rpMgr && typeof rpMgr.effectiveSkinCode === "function" && !rpMgr.__spkmodEffectiveSkinCodePatched) {
		rpMgr.__spkmodEffectiveSkinCodePatched = true;
		const origEffectiveSkinCode = rpMgr.effectiveSkinCode.bind(rpMgr);
		rpMgr.effectiveSkinCode = function(rp, ...rest) {
			const orig = origEffectiveSkinCode(rp, ...rest);
			if (orig) return orig;
			if (!spkmodIsSkinsSystemEnabled() || window.spkmodSkinSettings.showRemoteSkins === false) return orig;
			if (!rp || this.speakovPresentationActive) return orig;
			if (Number(rp.skinItemId || 0) !== 0) return orig;
			const pid = rp.info?.playerId;
			if (pid != null) {
				const forced = _spkmodRemoteModNativeSkinCodes.get(String(pid));
				if (forced) return forced;
			}
			return orig;
		};
	}
}

function spkmodSetLocalModNativeSkinCode(nextCode) {
	const normalized = nextCode || null;
	const gs = (typeof gameState !== "undefined" && gameState) ? gameState : null;
	const prev = _spkmodActiveModNativeSkinCode;
	const gsChanged = !!(gs && gs !== _spkmodLastLocalNativeAppliedGs);
	_spkmodActiveModNativeSkinCode = normalized;
	if (typeof window !== "undefined") {
		window.LocalBurgerSkinMode = normalized === "SKIN_SPEAKI_BURGER_STAFF_A" ? 1 : (normalized === "SKIN_SPEAKI_BURGER_STAFF_B" ? 2 : 0);
	}
	if (gs) {
		spkmodPatchGameStateForModNativeSkins(gs);
		const la = (gs.parts && gs.parts.localAvatar) || gs;
		if ((prev !== normalized || (normalized && gsChanged)) && typeof la.applyLocalSkin === "function") {
			_spkmodLastLocalNativeAppliedGs = gs;
			try { la.applyLocalSkin(); } catch (_) {}
		}
	}
}

function spkmodSyncRemoteModNativeSkinCodes(nextMap) {
	const gs = (typeof gameState !== "undefined" && gameState) ? gameState : null;
	const rpMgrWasUnpatched = !!(gs?.remotePlayers && typeof gs.remotePlayers.effectiveSkinCode === "function" && !gs.remotePlayers.__spkmodEffectiveSkinCodePatched);
	if (gs) spkmodPatchGameStateForModNativeSkins(gs);

	let changed = nextMap.size !== _spkmodRemoteModNativeSkinCodes.size || (rpMgrWasUnpatched && nextMap.size > 0);
	if (!changed) {
		for (const [k, v] of nextMap) {
			if (_spkmodRemoteModNativeSkinCodes.get(k) !== v) {
				changed = true;
				break;
			}
		}
	}
	if (!changed) return;
	_spkmodRemoteModNativeSkinCodes.clear();
	for (const [k, v] of nextMap) {
		_spkmodRemoteModNativeSkinCodes.set(k, v);
	}
	if (gs && typeof gs.remotePlayers?.refreshForcedSkins === "function") {
		try { gs.remotePlayers.refreshForcedSkins(); } catch (_) {}
	}
}

function spkmodHasNativeLocalSkin() {
	if (typeof gameState === "undefined" || !gameState) return false;
	const la = (gameState.parts && gameState.parts.localAvatar) || gameState;
	const mySkinId = Number((la.mySkinItemId ?? gameState.mySkinItemId) || 0);
	const installedId = Number((la.localSkinInstalledItemId ?? gameState.localSkinInstalledItemId) || 0);
	const effFn = typeof la.effectiveLocalSkinItemId === "function" ? la.effectiveLocalSkinItemId.bind(la) : gameState.effectiveLocalSkinItemId;
	const effectiveId = (typeof effFn === "function")
		? Number(effFn() || 0)
		: mySkinId;
	if (mySkinId !== 0 || installedId !== 0 || effectiveId !== 0) return true;
	if (_spkmodActiveModNativeSkinCode) return false;
	const rootFlag = gameState.localAvatar?.root?.userData?.skinAvatarRoot === true;
	return rootFlag;
}

function spkmodHasNativeRemoteSkin(rp, canonicalKey) {
	if (!rp) return false;
	const skinId = Number(rp.skinItemId || 0);
	if (skinId !== 0) return true;
	if (canonicalKey != null && _spkmodRemoteModNativeSkinCodes.has(String(canonicalKey))) {
		return false;
	}
	const rpPid = rp.info?.playerId;
	if (rpPid != null && _spkmodRemoteModNativeSkinCodes.has(String(rpPid))) {
		return false;
	}
	const rootFlag = rp.avatar?.root?.userData?.skinAvatarRoot === true;
	return rootFlag;
}

async function spkmodUnequipNativeGameSkin() {
	if (!spkmodHasNativeLocalSkin()) return true;
	if (_spkmodUnequippingNativeSkin) return false;
	_spkmodUnequippingNativeSkin = true;
	try {
		if (typeof fetch !== "function") return false;
		const token = (typeof window.getNativeAuthToken === "function" ? window.getNativeAuthToken() : "") ||
			(typeof getAuthToken === "function" ? getAuthToken() : "") ||
			(window.speakiAuthToken || "");
		const headers = { "Content-Type": "application/json" };
		if (token) headers["authorization"] = `Bearer ${token.replace(/^Bearer /i, "")}`;
		const endpoint = window.lunActiveApiEndpoint ||
			(window.speakiServerEndpoint ? window.speakiServerEndpoint : "") ||
			"https://sr1.overture.io.kr";

		const res = await fetch(`${endpoint}/api/skin`, {
			method: "DELETE",
			headers,
			credentials: "include"
		});
		if (!res || !res.ok) {
			return false;
		}
		if (typeof gameState !== "undefined" && gameState && typeof gameState.setLocalSkin === "function") {
			gameState.setLocalSkin(0);
		}
		return !spkmodHasNativeLocalSkin();
	} catch (err) {
		console.warn("[SpeakiMod+ Skins] Failed to auto-unequip native in-game skin:", err);
		return false;
	} finally {
		_spkmodUnequippingNativeSkin = false;
	}
}

async function spkmodEnsureDefaultAvatarForModSkin(silentToast = false) {
	if (!spkmodHasNativeLocalSkin()) return true;
	const switched = await spkmodUnequipNativeGameSkin();
	if (!switched || spkmodHasNativeLocalSkin()) {
		if (!silentToast && typeof chatLog === "function") {
			chatLog(spkmodGetSkinUiText("nativeSkinBlockedToast"));
		}
		spkmodRefreshSkinsModalUI();
		return false;
	}
	if (!silentToast && typeof chatLog === "function") {
		chatLog(spkmodGetSkinUiText("nativeSkinAutoUnequippedToast"));
	}
	return true;
}

async function spkmodEquipLocalSkin(skinId, broadcast = true, silentToast = false) {
	if (!spkmodIsSkinsSystemEnabled()) {
		if (!silentToast && typeof chatLog === "function") chatLog(spkmodGetSkinsDisabledToastText());
		return false;
	}
	if (skinId === null || skinId === undefined || skinId === "" || skinId === "none" || skinId === "off" || skinId === "default") {
		window.spkmodSkinSettings.equippedId = null;
		if (window.localStorage) localStorage.removeItem(SPKMOD_SKIN_STORAGE_KEYS.equipped);
		spkmodSkinClearOnOwner("local_self");
		spkmodSetLocalModNativeSkinCode(null);
		if (broadcast) {
			spkmodTriggerSkinSyncBroadcast({
				priority: "explicit",
				delayMs: 1100,
				forceResend: true,
				includeSkinState: true,
				reason: "skin_unequip"
			});
		}
		if (!silentToast && typeof chatLog === "function") {
			chatLog(spkmodGetSkinUiText("unequippedToast"));
		}
		spkmodRefreshSkinsModalUI();
		return true;
	}

	const cleanId = String(skinId).trim().toLowerCase();
	const skin = SPKMOD_SKINS_BY_ID.get(cleanId);
	if (!skin) {
		if (!silentToast && typeof chatLog === "function") {
			chatLog(spkmodGetSkinUiText("unknownSkinToast", skinId));
		}
		return false;
	}

	const dispName = spkmodGetSkinDisplayName(skin);
	if (!spkmodIsSkinUnlocked(skin)) {
		if (!silentToast && typeof chatLog === "function") {
			chatLog(spkmodGetSkinUiText("lockedToast", skin.level, dispName));
		}
		return false;
	}

	// Automatically unequip native in-game costume (Pure Pumpkin / Witch / Ner) or block if unequip fails
	if (!(await spkmodEnsureDefaultAvatarForModSkin(silentToast))) {
		return false;
	}

	window.spkmodSkinSettings.equippedId = skin.id;
	if (window.localStorage) localStorage.setItem(SPKMOD_SKIN_STORAGE_KEYS.equipped, skin.id);

	if (skin.nativeSkinCode) {
		spkmodSkinClearOnOwner("local_self");
		spkmodSetLocalModNativeSkinCode(skin.nativeSkinCode);
	} else {
		if (_spkmodActiveModNativeSkinCode) {
			spkmodSetLocalModNativeSkinCode(null);
		}
		if (typeof gameState !== "undefined" && gameState?.localAvatar?.root) {
			const ctrl = gameState.localAnimationController || gameState.localAvatar?.animationController || null;
			await spkmodApplySkinToAvatar("local_self", skin.id, gameState.localAvatar.root, ctrl);
		}
	}

	if (broadcast) {
		spkmodTriggerSkinSyncBroadcast({
			priority: "explicit",
			delayMs: 1100,
			forceResend: true,
			includeSkinState: true,
			reason: "skin_equip"
		});
	}

	if (!silentToast && typeof chatLog === "function") {
		chatLog(spkmodGetSkinUiText("equippedToast", `${skin.icon} ${dispName}`, skin.level));
	}
	spkmodRefreshSkinsModalUI();
	return true;
}

async function spkmodSetLocalBodyWidth(widthId, broadcast = true, silentToast = false) {
	if (!spkmodIsSkinsSystemEnabled()) {
		if (!silentToast && typeof chatLog === "function") chatLog(spkmodGetSkinsDisabledToastText());
		return false;
	}
	const raw = (widthId == null || widthId === "" || widthId === "none" || widthId === "off" || widthId === "0")
		? "normal"
		: String(widthId).trim().toLowerCase();
	const tier = SPKMOD_BODY_WIDTHS_BY_ID.get(raw);
	if (!tier) {
		if (!silentToast && typeof chatLog === "function") {
			chatLog(spkmodGetSkinUiText("unknownWidthToast", widthId));
		}
		return false;
	}

	const dispName = spkmodGetWidthDisplayName(tier);
	if (!spkmodIsWidthUnlocked(tier)) {
		if (!silentToast && typeof chatLog === "function") {
			chatLog(spkmodGetSkinUiText("widthLockedToast", tier.level, dispName));
		}
		return false;
	}

	if (tier.scale > 1.001) {
		if (!(await spkmodEnsureDefaultAvatarForModSkin(silentToast))) {
			return false;
		}
	}

	window.spkmodSkinSettings.widthId = tier.id;
	if (window.localStorage) localStorage.setItem(SPKMOD_SKIN_STORAGE_KEYS.width, tier.id);

	const root = typeof gameState !== "undefined" ? gameState?.localAvatar?.root : null;
	spkmodPFSetTarget("local_self", root, tier.scale);

	if (broadcast) {
		spkmodTriggerSkinSyncBroadcast({
			priority: "explicit",
			delayMs: 1100,
			forceResend: true,
			includeSkinState: true,
			reason: "skin_width"
		});
	}

	if (!silentToast && typeof chatLog === "function") {
		chatLog(spkmodGetSkinUiText("widthSetToast", `${tier.icon} ${dispName}`, tier.scale.toFixed(2).replace(/\.00$/, ".0")));
	}
	spkmodRefreshSkinsModalUI();
	return true;
}

let _spkmodSkinLoopRafId = null;
let _spkmodSkinLoopLastMs = performance.now();

function spkmodStartSkinsLoopIfEnabled() {
	if (!spkmodIsSkinsSystemEnabled()) return;
	if (_spkmodSkinLoopRafId !== null) return;
	_spkmodSkinLoopLastMs = performance.now();
	_spkmodSkinLoopRafId = requestAnimationFrame(spkmodSkinsMasterLoop);
}

function spkmodStopSkinsLoop() {
	if (_spkmodSkinLoopRafId !== null) {
		cancelAnimationFrame(_spkmodSkinLoopRafId);
		_spkmodSkinLoopRafId = null;
	}
}

function spkmodSyncSkinsSystemUIState() {
	const enabled = spkmodIsSkinsSystemEnabled();
	if (typeof lunPanelElements !== "undefined" && lunPanelElements) {
		if (lunPanelElements.skinsSystemToggleInput) {
			lunPanelElements.skinsSystemToggleInput.checked = enabled;
		}
		if (lunPanelElements.skinsBtn) {
			lunPanelElements.skinsBtn.classList.toggle("hidden", !enabled);
		}
	}
	const btnById = document.getElementById("spkmod-skins-btn");
	if (btnById) btnById.classList.toggle("hidden", !enabled);
}

window.spkmodSetSkinsSystemEnabled = function(nextEnabled, silentToast = false) {
	const enabled = !!nextEnabled;
	window.spkmodSkinSettings.enabled = enabled;
	window.spkmodSkinsSystemEnabled = enabled;
	if (typeof window !== "undefined" && window.localStorage) {
		try {
			localStorage.setItem(SPKMOD_SKIN_STORAGE_KEYS.enabled, enabled ? "true" : "false");
		} catch (_) {}
	}

	spkmodSyncSkinsSystemUIState();

	if (!enabled) {
		spkmodStopSkinsLoop();
		spkmodCancelSkinBuildTurns();
		for (const key of [..._spkmodAppliedSkins.keys()]) {
			spkmodSkinClearOnOwner(key);
		}
		spkmodSetLocalModNativeSkinCode(null);
		spkmodSyncRemoteModNativeSkinCodes(new Map());
		spkmodPFReleaseAll();
		const modal = document.getElementById("spkmod-skins-modal");
		if (modal) modal.classList.add("hidden");
	} else {
		_spkmodSkinLastObservedZoneId = null;
		_spkmodSkinLastObservedRemoteCount = 0;
		_spkmodSkinForceSyncNow = true;
		spkmodStartSkinsLoopIfEnabled();
	}

	if (!silentToast && typeof chatLog === "function") {
		chatLog(enabled ? spkmodGetSkinsEnabledToastText() : spkmodGetSkinsDisabledToastText());
	}
	return enabled;
};

function spkmodSkinsMasterLoop(nowMs) {
	_spkmodSkinLoopRafId = null;
	if (!spkmodIsSkinsSystemEnabled()) return;

	const dt = Math.min(0.1, Math.max(0.001, (nowMs - _spkmodSkinLoopLastMs) / 1000));
	_spkmodSkinLoopLastMs = nowMs;

	if (!document.hidden && typeof gameState !== "undefined" && gameState && gameState.scene) {
		spkmodEnsurePlayerFatSceneHook();

		// 1-3. Reconcile local/remote skins, zone changes & modal level every ~150ms (or immediately on incoming event)
		const doReconcile = _spkmodSkinForceSyncNow || (nowMs - _spkmodSkinLastReconcileMs >= 150);
		if (doReconcile) {
			_spkmodSkinForceSyncNow = false;
			_spkmodSkinLastReconcileMs = nowMs;

			// 1. Local player skin & body width sync (handles login auto-restore, avatar rebuilds & native costume guard!)
			const localRoot = gameState.localAvatar?.root || null;
			const localCtrl = gameState.localAnimationController || gameState.localAvatar?.animationController || null;
			const hasNativeLocal = spkmodHasNativeLocalSkin();

			if (hasNativeLocal && !_spkmodUnequippingNativeSkin) {
				const hadEquippedMod = !!(
					window.spkmodSkinSettings.equippedId ||
					(window.spkmodSkinSettings.widthId && window.spkmodSkinSettings.widthId !== "normal")
				);
				if (_spkmodAppliedSkins.has("local_self")) spkmodSkinClearOnOwner("local_self");
				if (_spkmodActiveModNativeSkinCode) spkmodSetLocalModNativeSkinCode(null);
				if (spkmodPlayerFat.entries.has("local_self")) spkmodPFSetTarget("local_self", null, 1.0);
				if (hadEquippedMod) {
					window.spkmodSkinSettings.equippedId = null;
					window.spkmodSkinSettings.widthId = "normal";
					if (window.localStorage) {
						localStorage.removeItem(SPKMOD_SKIN_STORAGE_KEYS.equipped);
						localStorage.setItem(SPKMOD_SKIN_STORAGE_KEYS.width, "normal");
					}
					spkmodTriggerSkinSyncBroadcast({
						priority: "explicit",
						delayMs: 600,
						forceResend: true,
						includeSkinState: true,
						reason: "native_skin_override"
					});
					if (typeof chatLog === "function") chatLog(spkmodGetSkinUiText("nativeSkinClearedModToast"));
					spkmodRefreshSkinsModalUI();
				}
			} else if (localRoot && !hasNativeLocal) {
				const eqSkinId = window.spkmodSkinSettings.equippedId;
				if (eqSkinId) {
					const skin = SPKMOD_SKINS_BY_ID.get(eqSkinId);
					if (skin && spkmodIsSkinUnlocked(skin)) {
						if (skin.nativeSkinCode) {
							if (_spkmodAppliedSkins.has("local_self")) spkmodSkinClearOnOwner("local_self");
							spkmodSetLocalModNativeSkinCode(skin.nativeSkinCode);
						} else {
							if (_spkmodActiveModNativeSkinCode) spkmodSetLocalModNativeSkinCode(null);
							const cur = _spkmodAppliedSkins.get("local_self");
							if (!cur || cur.skinId !== skin.id || cur.root !== localRoot || cur.zoneId !== gameState.zoneId || cur.retryAt <= nowMs) {
								spkmodApplySkinToAvatar("local_self", skin.id, localRoot, localCtrl);
							}
						}
					} else if (skin && !spkmodIsSkinUnlocked(skin)) {
						spkmodSkinClearOnOwner("local_self");
						if (_spkmodActiveModNativeSkinCode) spkmodSetLocalModNativeSkinCode(null);
					}
				} else {
					if (_spkmodAppliedSkins.has("local_self")) {
						spkmodSkinClearOnOwner("local_self");
					}
					if (_spkmodActiveModNativeSkinCode) {
						spkmodSetLocalModNativeSkinCode(null);
					}
				}

				const wTier = SPKMOD_BODY_WIDTHS_BY_ID.get(window.spkmodSkinSettings.widthId || "normal");
				if (wTier && wTier.scale > 1.001 && spkmodIsWidthUnlocked(wTier)) {
					spkmodPFSetTarget("local_self", localRoot, wTier.scale);
				} else {
					spkmodPFSetTarget("local_self", null, 1.0);
				}
			}

			// 2. Zone change & remote player join sync (piggybacked onto single pet queue!)
			const hasActiveLocalCosmetic = !!(
				window.spkmodSkinSettings.equippedId ||
				(window.spkmodSkinSettings.widthId && window.spkmodSkinSettings.widthId !== "normal")
			);
			const rMap = gameState.remotePlayers?.remotePlayers;
			const rCount = rMap ? rMap.size : 0;

			if (gameState.zoneId != null && gameState.zoneId !== _spkmodSkinLastObservedZoneId) {
				_spkmodSkinLastObservedZoneId = gameState.zoneId;
				// Clean up stale remote entries on zone change
				for (const key of [..._spkmodAppliedSkins.keys()]) {
					if (key !== "local_self") spkmodSkinClearOnOwner(key);
				}
				for (const key of [...spkmodPlayerFat.entries.keys()]) {
					if (key !== "local_self") spkmodPFSetTarget(key, null, 1.0);
				}
				_spkmodRemoteSkinStates.clear();
				spkmodSyncRemoteModNativeSkinCodes(new Map());
				if (hasActiveLocalCosmetic && spkmodIsSkinChatSharingEnabled()) {
					_spkmodSkinNeedsZoneSync = true;
					spkmodTriggerSkinSyncBroadcast({
						priority: "passive",
						delayMs: 1800,
						forceResend: true,
						includeSkinState: true,
						reason: "zone"
					});
				}
			}

			if (rCount > 0 && hasActiveLocalCosmetic && spkmodIsSkinChatSharingEnabled()) {
				const inMinigame = (typeof spkmodIsInIsolatedMinigame === "function") ? spkmodIsInIsolatedMinigame() : false;
				if (!inMinigame) {
					if (_spkmodSkinNeedsZoneSync) {
						_spkmodSkinNeedsZoneSync = false;
						spkmodTriggerSkinSyncBroadcast({
							priority: "passive",
							delayMs: 1800,
							forceResend: true,
							includeSkinState: true,
							reason: "zone"
						});
					} else if (rCount > _spkmodSkinLastObservedRemoteCount) {
						spkmodTriggerSkinSyncBroadcast({
							priority: "passive",
							delayMs: 2500,
							forceResend: true,
							includeSkinState: true,
							reason: "remote_join"
						});
					}
				}
			}
			_spkmodSkinLastObservedRemoteCount = rCount;

			// 3. Apply & verify remote players' skins & body widths (strict 1 state per avatarRoot!)
			const showRemote = window.spkmodSkinSettings.showRemoteSkins !== false;
			const seenRemoteKeys = new Set();
			const nextRemoteNativeMap = new Map();
			if (showRemote && rMap && _spkmodRemoteSkinStates.size > 0) {
				// First deduplicate by avatarRoot so only the newest state per remote avatar can ever apply
				const winnersByRoot = new Map(); // rpRoot -> { ownerKey, state, rp, canonicalKey }
				const staleDuplicateKeys = [];
				for (const [ownerKey, state] of _spkmodRemoteSkinStates) {
					let rp = (state.cachedRp && state.cachedRpKey !== undefined && rMap.get(state.cachedRpKey) === state.cachedRp)
						? state.cachedRp
						: null;
					let canonicalKey = state.cachedCanonicalKey;
					if (!rp) {
						const resolved = spkmodResolveRemotePlayerForSkin(state.playerId, state.playerName);
						if (resolved && resolved.rp) {
							rp = resolved.rp;
							canonicalKey = resolved.key;
							state.cachedRp = rp;
							state.cachedCanonicalKey = canonicalKey;
							state.cachedRpKey = rMap.has(Number(canonicalKey)) ? Number(canonicalKey) : canonicalKey;
							if (rMap.get(state.cachedRpKey) !== rp) state.cachedRpKey = canonicalKey;
						}
					}
					if (!rp || !rp.avatar?.root) {
						if (!state._missingSinceMs) state._missingSinceMs = nowMs;
						else if (nowMs - state._missingSinceMs > 15000) {
							staleDuplicateKeys.push(ownerKey);
							if (state.playerId != null) _spkmodRemoteSkinPendingById.delete(String(state.playerId));
							if (state.playerName) _spkmodRemoteSkinPendingByName.delete(state.playerName.trim().toLowerCase());
						}
						continue;
					}
					state._missingSinceMs = 0;
					const rpRoot = rp.avatar.root;
					const prevWin = winnersByRoot.get(rpRoot);
					if (prevWin) {
						if ((state.updatedAtMs || 0) >= (prevWin.state.updatedAtMs || 0)) {
							staleDuplicateKeys.push(prevWin.ownerKey);
							winnersByRoot.set(rpRoot, { ownerKey, state, rp, canonicalKey });
						} else {
							staleDuplicateKeys.push(ownerKey);
						}
					} else {
						winnersByRoot.set(rpRoot, { ownerKey, state, rp, canonicalKey });
					}
				}
				for (let i = 0; i < staleDuplicateKeys.length; i++) {
					const dk = staleDuplicateKeys[i];
					_spkmodRemoteSkinStates.delete(dk);
					spkmodSkinClearOnOwner(dk);
					spkmodPFSetTarget(dk, null, 1.0);
				}

				for (const [rpRoot, win] of winnersByRoot) {
					const { ownerKey, state, rp, canonicalKey } = win;
					seenRemoteKeys.add(ownerKey);
					const rpCtrl = rp.avatar.animationController || null;
					const rpLevel = rp.info?.level ?? 0;
					const rpName = rp.info?.__spkmodOrigName || rp.info?.name || state.playerName || "";

					// Never overlay SpeakiMod skins or fat body onto native in-game costumes (Pure Pumpkin / Witch / Ner)
					if (spkmodHasNativeRemoteSkin(rp, canonicalKey)) {
						spkmodSkinClearOnOwner(ownerKey);
						spkmodSkinClearOnRoot(rpRoot);
						spkmodPFSetTarget(ownerKey, null, 1.0);
						continue;
					}

					// Validate skin level against sender's visible level (VIP bypass allowed)
					if (state.skinId) {
						const skin = SPKMOD_SKINS_BY_ID.get(state.skinId);
						if (skin && spkmodCheckRemoteLevelAllowed(skin.level, rpLevel, rpName)) {
							if (skin.nativeSkinCode) {
								spkmodSkinClearOnOwner(ownerKey);
								const nativePid = String(rp.info?.playerId ?? canonicalKey);
								nextRemoteNativeMap.set(nativePid, skin.nativeSkinCode);
								if (String(canonicalKey) !== nativePid) nextRemoteNativeMap.set(String(canonicalKey), skin.nativeSkinCode);
							} else {
								const cur = _spkmodAppliedSkins.get(ownerKey);
								if (!cur || cur.skinId !== skin.id || cur.root !== rpRoot || cur.zoneId !== gameState.zoneId || _spkmodAvatarSkinOwner.get(rpRoot) !== cur || cur.retryAt <= nowMs) {
									spkmodApplySkinToAvatar(ownerKey, skin.id, rpRoot, rpCtrl);
								}
							}
						} else {
							spkmodSkinClearOnOwner(ownerKey);
						}
					} else if (_spkmodAppliedSkins.has(ownerKey)) {
						spkmodSkinClearOnOwner(ownerKey);
					}

					// Validate body width level against sender's visible level
					const wTier = SPKMOD_BODY_WIDTHS_BY_ID.get(state.widthId || "normal");
					if (wTier && wTier.scale > 1.001 && spkmodCheckRemoteLevelAllowed(wTier.level, rpLevel, rpName)) {
						spkmodPFSetTarget(ownerKey, rpRoot, wTier.scale);
					} else {
						spkmodPFSetTarget(ownerKey, null, 1.0);
					}
				}
			}
			spkmodSyncRemoteModNativeSkinCodes(nextRemoteNativeMap);
			for (const key of [..._spkmodAppliedSkins.keys()]) {
				if (key !== "local_self" && (!showRemote || !seenRemoteKeys.has(key))) {
					spkmodSkinClearOnOwner(key);
				}
			}
			for (const key of [...spkmodPlayerFat.entries.keys()]) {
				if (key !== "local_self" && (!showRemote || !seenRemoteKeys.has(key))) {
					spkmodPFSetTarget(key, null, 1.0);
				}
			}

			// Refresh modal if player leveled up or toggled a native costume while wardrobe is open
			const modal = document.getElementById("spkmod-skins-modal");
			if (modal && !modal.classList.contains("hidden")) {
				const curLvl = spkmodGetSkinPlayerLevel();
				if (curLvl !== _spkmodSkinsLastObservedLevel || hasNativeLocal !== _spkmodSkinsLastObservedNativeSkin) {
					_spkmodSkinsLastObservedLevel = curLvl;
					_spkmodSkinsLastObservedNativeSkin = hasNativeLocal;
					spkmodRefreshSkinsModalUI();
				}
			}
		}

		// 4. Animate active 3D costume parts & Rainbow Prism FX (zero per-frame traverse, accurate world-space culling!)
		const tSec = nowMs * 0.001;
		const camPos = gameState.camera?.position || gameState.playerContainer?.position || null;
		const MAX_REMOTE_ANIM_DIST_SQ = 45 * 45;
		const THREE_ANIM = typeof window !== "undefined" ? window.THREE : null;
		if (THREE_ANIM?.Vector3 && !spkmodSkinsMasterLoop._tmpWorldPos) {
			spkmodSkinsMasterLoop._tmpWorldPos = new THREE_ANIM.Vector3();
		}
		const tmpAnimPos = spkmodSkinsMasterLoop._tmpWorldPos || null;
		for (const [ownerKey, entry] of _spkmodAppliedSkins) {
			if (!entry || !entry.root) continue;
			const isLocal = ownerKey === "local_self";
			if (!isLocal) {
				if (entry.root.visible === false || entry.root.parent?.visible === false) continue;
					if (camPos) {
						let cont = entry.container;
						if (!cont || !cont.parent) {
							let p = entry.root.parent;
							while (p && p.parent && p.parent !== gameState.scene) p = p.parent;
							cont = p || entry.root.parent;
							entry.container = cont;
						}
						const rpPos = cont?.position || null;
						if (rpPos) {
							const dx = rpPos.x - camPos.x;
							const dy = rpPos.y - camPos.y;
							const dz = rpPos.z - camPos.z;
							if (dx * dx + dy * dy + dz * dz > MAX_REMOTE_ANIM_DIST_SQ) continue;
						}
					}
			}
			if (entry.character && tmpAnimPos) spkmodSkinAnimateCharacter(entry, nowMs, tmpAnimPos);
			if (entry.hideMagicStaff && (!entry._lastStaffCheckMs || nowMs - entry._lastStaffCheckMs >= 900)) {
				entry._lastStaffCheckMs = nowMs;
				spkmodSkinHideMagicStaff(entry);
				if (entry.hasSpeakovToggleParts && entry.attachments && entry.attachments.length > 0) {
					const hasSpeakovGun = !!(typeof entry.root.getObjectByName === "function" && entry.root.getObjectByName("speakov-weapon"));
					for (let i = 0; i < entry.attachments.length; i++) {
						const att = entry.attachments[i];
						if (att && att.node && att.node.userData?.spkmodHideInSpeakov) {
							att.node.visible = !hasSpeakovGun;
						}
					}
				}
			}
			if (entry.animParts && entry.animParts.length > 0) {
				for (let i = 0; i < entry.animParts.length; i++) {
					const part = entry.animParts[i];
					if (!part || !part.node) continue;
					if (part.type === "wing") {
						part.node.rotation.y = (0.22 + Math.sin(tSec * 3.8) * 0.18) * (part.side || 1);
					} else if (part.type === "tail") {
						part.node.rotation.y = (part.baseRotY || 0) + Math.sin(tSec * (part.speed || 4.5) + (part.phase || 0)) * (part.amp || 0.34);
					} else if (part.type === "floatY") {
						part.node.position.y = (part.baseY || 0.24) + Math.sin(tSec * 3.2) * 0.035;
						part.node.rotation.z = tSec * 0.8;
					} else if (part.type === "spinY") {
						part.node.rotation.y = tSec * (part.speed || 2.2);
					} else if (part.type === "spinMulti") {
						part.node.rotation.x = (part.baseRotX || 0) + tSec * (part.speedX || 0);
						part.node.rotation.y = (part.baseRotY || 0) + tSec * (part.speedY || 0);
						part.node.rotation.z = (part.baseRotZ || 0) + tSec * (part.speedZ || 0);
					} else if (part.type === "cape") {
						part.node.rotation.x = (part.baseRotX || 0) + Math.sin(tSec * 2.8) * 0.06;
					} else if (part.type === "earWiggle") {
						part.node.rotation.z = (part.baseRotZ || 0) + Math.sin(tSec * 4.2) * 0.14 * (part.side || 1);
					} else if (part.type === "flutter") {
						part.node.rotation.y = (0.28 + Math.sin(tSec * 7.5) * 0.24) * (part.side || 1);
					} else if (part.type === "orbit") {
						const r = part.radius || 0.60;
						const ang = tSec * 2.1 + (part.phase || 0);
						part.node.position.x = Math.cos(ang) * r;
						part.node.position.z = Math.sin(ang) * r;
						part.node.position.y = (part.baseY || 0.18) + Math.sin(ang * 2) * 0.06;
						part.node.rotation.y = ang * 2;
					} else if (part.type === "flamePulse") {
						const s = 0.78 + 0.34 * Math.sin(tSec * 18 + (part.phase || 0));
						part.node.scale.set(1, s, 1);
					}
				}
			}
			if (entry.fxMode === "rainbow" && entry.rainbowMats && entry.rainbowMats.length > 0) {
				const hue = (tSec * 0.22) % 1.0;
				const rMats = entry.rainbowMats;
				for (let i = 0; i < rMats.length; i++) {
					const m = rMats[i];
					if (m && m.color?.setHSL) m.color.setHSL(hue, 0.92, 0.65);
					if (m && m.emissive?.setHSL) m.emissive.setHSL(hue, 0.92, 0.22);
				}
			}
		}
	}

	if (spkmodIsSkinsSystemEnabled()) {
		_spkmodSkinLoopRafId = requestAnimationFrame(spkmodSkinsMasterLoop);
	}
}

// ============================================================================
// 10. SKIN & COSTUME WARDROBE MODAL UI (#spkmod-skins-modal)
// ============================================================================
let _spkmodSkinsActiveTab = "all";
let _spkmodSkinsSearchQuery = "";
let _spkmodSkinsLastObservedLevel = -1;

const SPKMOD_SKIN_CAT_STYLES = {
	color:  { border: "#38bdf8", bg: "rgba(56, 189, 248, 0.12)", badge: "#0284c7" },
	outfit: { border: "#c084fc", bg: "rgba(192, 132, 252, 0.14)", badge: "#7c3aed" },
	fx:     { border: "#ffd700", bg: "rgba(255, 215, 0, 0.16)", badge: "#ca8a04" }
};

function spkmodEnsureSkinsModal() {
	if (typeof lunHudElements !== "undefined" && lunHudElements.skinsModal) {
		return lunHudElements.skinsModal;
	}

	if (!document.getElementById("spkmod-skins-styles")) {
		const styleEl = document.createElement("style");
		styleEl.id = "spkmod-skins-styles";
		styleEl.textContent = `
			#spkmod-skins-modal {
				position: fixed;
				width: min(900px, calc(100vw - 24px));
				height: min(650px, calc(100vh - 36px));
				min-width: 340px;
				min-height: 320px;
				background: rgba(11, 15, 27, 0.98);
				border: 1.5px solid var(--spkmod-accent, #ffd54a);
				border-radius: 14px;
				box-shadow: 0 24px 60px rgba(0, 0, 0, 0.88);
				display: flex;
				flex-direction: column;
				overflow: hidden;
				color: #f8fafc;
				z-index: 2147483611;
			}
			#spkmod-skins-modal.hidden {
				display: none !important;
			}
			.spkmod-skins-grid-scroll {
				flex: 1;
				min-height: 0;
				overflow-y: auto;
				overflow-x: hidden;
				overscroll-behavior: contain;
				padding: 10px;
			}
			.spkmod-skins-grid {
				display: grid;
				grid-template-columns: repeat(auto-fill, minmax(210px, 1fr));
				grid-auto-rows: max-content;
				align-content: start;
				gap: 8px;
				height: auto;
			}
			.spkmod-skin-card {
				display: flex;
				flex-direction: column;
				justify-content: space-between;
				background: rgba(30, 41, 59, 0.72);
				border: 1.5px solid rgba(148, 163, 184, 0.25);
				border-radius: 9px;
				padding: 7px 8px;
				box-sizing: border-box;
				transition: transform 0.14s ease, border-color 0.14s ease, box-shadow 0.14s ease;
				position: relative;
			}
			.spkmod-skin-card:hover {
				transform: translateY(-2px);
				box-shadow: 0 8px 20px rgba(0, 0, 0, 0.55);
			}
			.spkmod-skin-card.equipped {
				border-color: #4ade80 !important;
				box-shadow: 0 0 16px rgba(74, 222, 128, 0.35) !important;
				background: linear-gradient(145deg, rgba(20, 83, 45, 0.45), rgba(15, 23, 42, 0.85)) !important;
			}
			.spkmod-skin-card.locked {
				opacity: 0.62;
				filter: grayscale(0.35);
			}
			.spkmod-skin-fav-btn {
				width: 24px;
				height: 24px;
				border-radius: 6px;
				border: 1px solid rgba(148, 163, 184, 0.25);
				background: rgba(15, 23, 42, 0.65);
				color: #94a3b8;
				font-size: 13px;
				line-height: 1;
				cursor: pointer;
				flex-shrink: 0;
				display: flex;
				align-items: center;
				justify-content: center;
				padding: 0;
				transition: transform 0.12s ease, color 0.12s ease, border-color 0.12s ease, background 0.12s ease;
			}
			.spkmod-skin-fav-btn:hover {
				transform: scale(1.1);
				color: #fde047;
				border-color: rgba(250, 204, 21, 0.55);
			}
			.spkmod-skin-fav-btn.is-fav {
				color: #facc15;
				border-color: rgba(250, 204, 21, 0.65);
				background: rgba(250, 204, 21, 0.14);
				text-shadow: 0 0 8px rgba(250, 204, 21, 0.5);
			}
			.spkmod-skins-tab-btn {
				background: rgba(30, 41, 59, 0.85);
				border: 1px solid rgba(148, 163, 184, 0.3);
				color: #cbd5e1;
				border-radius: 6px;
				padding: 5px 10px;
				font-size: 11px;
				font-weight: 700;
				cursor: pointer;
				white-space: nowrap;
				transition: all 0.15s ease;
			}
			.spkmod-skins-tab-btn.active {
				background: var(--spkmod-accent, #ffd54a);
				color: #0f172a;
				border-color: var(--spkmod-accent, #ffd54a);
			}
			.spkmod-width-pill {
				display: inline-flex;
				align-items: center;
				gap: 4px;
				background: rgba(30, 41, 59, 0.88);
				border: 1.5px solid rgba(148, 163, 184, 0.35);
				color: #e2e8f0;
				border-radius: 8px;
				padding: 4px 9px;
				font-size: 11px;
				font-weight: 700;
				cursor: pointer;
				white-space: nowrap;
				transition: all 0.14s ease;
			}
			.spkmod-width-pill.active {
				background: rgba(22, 163, 74, 0.45);
				border-color: #4ade80;
				color: #bbf7d0;
				box-shadow: 0 0 10px rgba(74, 222, 128, 0.3);
			}
			.spkmod-width-pill.locked {
				opacity: 0.55;
				cursor: not-allowed;
			}
		`;
		document.head.appendChild(styleEl);
	}

	const modal = document.createElement("div");
	modal.id = "spkmod-skins-modal";
	modal.className = "spkmod-modal hidden";

	// 1. Header
	const header = document.createElement("div");
	header.id = "spkmod-skins-header";
	header.style.cssText = "display: flex; align-items: center; justify-content: space-between; padding: 10px 14px; background: rgba(15, 23, 42, 0.95); border-bottom: 1px solid rgba(255, 255, 255, 0.12); cursor: move; user-select: none;";

	const titleEl = document.createElement("div");
	titleEl.id = "spkmod-skins-title";
	titleEl.style.cssText = "font-size: 14px; font-weight: 800; color: var(--spkmod-accent, #ffd54a); display: flex; align-items: center; gap: 8px;";
	titleEl.innerText = spkmodGetSkinUiText("skinsModalTitle");

	const closeBtn = document.createElement("button");
	closeBtn.type = "button";
	closeBtn.innerText = "✕";
	closeBtn.style.cssText = "background: rgba(239, 68, 68, 0.2); border: 1px solid rgba(239, 68, 68, 0.5); color: #fca5a5; border-radius: 6px; width: 26px; height: 26px; font-weight: bold; cursor: pointer; display: flex; align-items: center; justify-content: center;";
	closeBtn.onclick = () => modal.classList.add("hidden");

	header.appendChild(titleEl);
	header.appendChild(closeBtn);

	// 2. Status & Quick Actions Bar
	const statusBar = document.createElement("div");
	statusBar.id = "spkmod-skins-status-bar";
	statusBar.style.cssText = "display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px; padding: 8px 14px; background: rgba(30, 41, 59, 0.65); border-bottom: 1px solid rgba(255, 255, 255, 0.08); font-size: 12px;";

	// 2b. Native In-Game Costume Warning Banner (shown when Pure Pumpkin / Witch / Ner is active)
	const nativeBanner = document.createElement("div");
	nativeBanner.id = "spkmod-skins-native-banner";
	nativeBanner.style.cssText = "display: none; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px; padding: 8px 14px; background: rgba(245, 158, 11, 0.18); border-bottom: 1px solid rgba(245, 158, 11, 0.45); color: #fde68a; font-size: 11.5px; font-weight: 700;";

	// 3. Body Width Modifier Bar (combines with ANY skin!)
	const widthBar = document.createElement("div");
	widthBar.id = "spkmod-skins-width-bar";
	widthBar.style.cssText = "display: flex; flex-wrap: wrap; align-items: center; gap: 6px; padding: 8px 14px; background: rgba(245, 158, 11, 0.08); border-bottom: 1px solid rgba(245, 158, 11, 0.22); font-size: 11.5px;";

	// 4. Controls Bar (Search, Toggles, Category Tabs)
	const controlsBar = document.createElement("div");
	controlsBar.id = "spkmod-skins-controls-bar";
	controlsBar.style.cssText = "display: flex; flex-direction: column; gap: 8px; padding: 8px 14px; background: rgba(15, 23, 42, 0.75); border-bottom: 1px solid rgba(255, 255, 255, 0.08);";

	// 5. Scrollable Skins Grid
	const gridScroll = document.createElement("div");
	gridScroll.className = "spkmod-skins-grid-scroll";

	const grid = document.createElement("div");
	grid.id = "spkmod-skins-grid";
	grid.className = "spkmod-skins-grid";
	gridScroll.appendChild(grid);

	// 6. Resize Handle
	const resizeHandle = document.createElement("div");
	resizeHandle.id = "spkmod-skins-resize";
	resizeHandle.style.cssText = "position: absolute; right: 2px; bottom: 2px; width: 16px; height: 16px; cursor: nwse-resize; display: flex; align-items: center; justify-content: center; color: #94a3b8; font-size: 11px; user-select: none;";
	resizeHandle.innerText = "◢";

	modal.appendChild(header);
	modal.appendChild(statusBar);
	modal.appendChild(nativeBanner);
	modal.appendChild(widthBar);
	modal.appendChild(controlsBar);
	modal.appendChild(gridScroll);
	modal.appendChild(resizeHandle);
	document.body.appendChild(modal);

	if (typeof lunHudElements !== "undefined") {
		lunHudElements.skinsModal = modal;
	}
	if (typeof makeDraggable === "function") {
		makeDraggable(modal, [header]);
	}
	if (typeof makeResizable === "function") {
		makeResizable(modal, resizeHandle, 360, 320);
	}

	const scrollDelta = (e) => (e.deltaMode === 1 ? e.deltaY * 33 : (e.deltaMode === 2 ? e.deltaY * window.innerHeight : e.deltaY));
	gridScroll.addEventListener("wheel", (e) => { e.stopPropagation(); }, { passive: true });
	gridScroll.addEventListener("touchmove", (e) => { e.stopPropagation(); }, { passive: true });
	modal.addEventListener("wheel", (e) => {
		e.stopPropagation();
		if (gridScroll && e.target !== gridScroll && !gridScroll.contains(e.target)) {
			gridScroll.scrollTop += scrollDelta(e);
		}
	}, { passive: true });
	modal.addEventListener("touchmove", (e) => { e.stopPropagation(); }, { passive: true });
	modal.addEventListener("mouseenter", () => {
		if (document.pointerLockElement) {
			try { document.exitPointerLock(); } catch (_) {}
		}
	});
	for (const nonDragEl of [statusBar, nativeBanner, widthBar, controlsBar, gridScroll]) {
		nonDragEl.addEventListener("pointerdown", (e) => e.stopPropagation());
		nonDragEl.addEventListener("mousedown", (e) => e.stopPropagation());
	}

	spkmodBuildSkinsModalControls(controlsBar);
	spkmodRefreshSkinsModalUI();
	return modal;
}

function spkmodRenderSkinsWidthBar() {
	const widthBar = document.getElementById("spkmod-skins-width-bar");
	if (!widthBar) return;
	widthBar.innerHTML = "";

	const labelWrap = document.createElement("div");
	labelWrap.style.cssText = "display: inline-flex; align-items: center; gap: 6px; margin-right: 4px;";
	labelWrap.innerHTML = `<span style="font-weight: 800; color: #fbbf24;">🍔 ${spkmodGetSkinUiText("bodyWidthLabel")}:</span>`;
	labelWrap.title = spkmodGetSkinUiText("bodyWidthHint");
	widthBar.appendChild(labelWrap);

	const activeWidthId = window.spkmodSkinSettings.widthId || "normal";
	const lockedWidths = [];
	for (const tier of SPKMOD_BODY_WIDTH_TIERS) {
		const unlocked = spkmodIsWidthUnlocked(tier);
		if (!unlocked) {
			lockedWidths.push(tier);
			continue;
		}
		const isActive = activeWidthId === tier.id;
		const dispName = spkmodGetWidthDisplayName(tier);
		const scaleStr = tier.scale.toFixed(2).replace(/\.00$/, ".0");

		const pill = document.createElement("button");
		pill.type = "button";
		pill.className = "spkmod-width-pill" + (isActive ? " active" : "");
		pill.innerText = tier.level > 1
			? `${tier.icon} ${dispName} (${scaleStr}x · Lv.${tier.level})`
			: `${tier.icon} ${dispName} (${scaleStr}x)`;
		pill.title = `${dispName} (${scaleStr}x${tier.level > 1 ? `, Lv.${tier.level}` : ""}) — ${spkmodGetSkinUiText("bodyWidthHint")}`;
		pill.onclick = () => {
			if (isActive && tier.id !== "normal") {
				spkmodSetLocalBodyWidth("normal", true);
			} else {
				spkmodSetLocalBodyWidth(tier.id, true);
			}
		};
		widthBar.appendChild(pill);
	}
	if (lockedWidths.length > 0) {
		const nextWidthLvl = Math.min(...lockedWidths.map(w => w.level));
		const hintBadge = document.createElement("span");
		hintBadge.style.cssText = "display: inline-flex; align-items: center; gap: 4px; padding: 3px 9px; border-radius: 999px; border: 1px dashed rgba(255, 213, 74, 0.55); background: rgba(255, 213, 74, 0.08); color: #fde68a; font-size: 10.5px; font-weight: 700;";
		hintBadge.innerText = `🔒 ${spkmodGetSkinUiText("nextWidthHint", nextWidthLvl, lockedWidths.length)}`;
		hintBadge.title = spkmodGetSkinUiText("reqLevel", nextWidthLvl);
		widthBar.appendChild(hintBadge);
	}
}

function spkmodBuildSkinsModalControls(controlsBar) {
	if (!controlsBar) return;
	controlsBar.innerHTML = "";

	const topRow = document.createElement("div");
	topRow.style.cssText = "display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px;";

	const searchInput = document.createElement("input");
	searchInput.type = "text";
	searchInput.id = "spkmod-skins-search-input";
	searchInput.placeholder = spkmodGetSkinUiText("searchPlaceholder");
	searchInput.value = _spkmodSkinsSearchQuery;
	searchInput.style.cssText = "flex: 1; min-width: 200px; background: rgba(2, 6, 23, 0.85); border: 1px solid #475569; border-radius: 6px; padding: 6px 10px; color: #f8fafc; font-size: 12px; outline: none;";
	searchInput.addEventListener("input", () => {
		_spkmodSkinsSearchQuery = searchInput.value.trim().toLowerCase();
		spkmodRenderSkinsGrid();
	});
	searchInput.addEventListener("keydown", (e) => e.stopPropagation());
	searchInput.addEventListener("keyup", (e) => e.stopPropagation());
	topRow.appendChild(searchInput);

	const togglesWrap = document.createElement("div");
	togglesWrap.style.cssText = "display: flex; flex-wrap: wrap; align-items: center; gap: 10px; font-size: 11px; color: #e2e8f0;";

	const makeToggle = (labelKey, prop, storageKey, onChangeExtra) => {
		const lbl = document.createElement("label");
		lbl.style.cssText = "display: inline-flex; align-items: center; gap: 4px; cursor: pointer; user-select: none; white-space: nowrap;";
		const cb = document.createElement("input");
		cb.type = "checkbox";
		cb.checked = !!window.spkmodSkinSettings[prop];
		cb.onchange = () => {
			window.spkmodSkinSettings[prop] = cb.checked;
			if (window.localStorage) localStorage.setItem(storageKey, cb.checked ? "true" : "false");
			if (typeof onChangeExtra === "function") onChangeExtra(cb.checked);
		};
		const span = document.createElement("span");
		span.innerText = spkmodGetSkinUiText(labelKey);
		lbl.appendChild(cb);
		lbl.appendChild(span);
		return lbl;
	};

	togglesWrap.appendChild(makeToggle("toggleRemoteSkins", "showRemoteSkins", SPKMOD_SKIN_STORAGE_KEYS.showRemote));
	togglesWrap.appendChild(makeToggle("toggleShareInChat", "shareInChat", SPKMOD_SKIN_STORAGE_KEYS.shareInChat, (checked) => {
		if (checked && (window.spkmodSkinSettings.equippedId || (window.spkmodSkinSettings.widthId && window.spkmodSkinSettings.widthId !== "normal"))) {
			spkmodTriggerSkinSyncBroadcast({ priority: "passive", delayMs: 800, forceResend: true, includeSkinState: true, reason: "zone" });
		}
	}));

	topRow.appendChild(togglesWrap);
	controlsBar.appendChild(topRow);

	const tabsRow = document.createElement("div");
	tabsRow.style.cssText = "display: flex; flex-wrap: wrap; gap: 6px; align-items: center;";
	const favUnlockedCount = SPKMOD_SKIN_CATALOG.filter(s => spkmodIsSkinUnlocked(s) && spkmodIsSkinFavorite(s.id)).length;
	const tabs = [
		{ id: "all", key: "tabAll" },
		{ id: "favorites", key: "tabFavorites" },
		{ id: "unlocked", key: "tabUnlocked" },
		{ id: "color", key: "tabColors" },
		{ id: "outfit", key: "tabOutfits" },
		{ id: "speakov", key: "tabSpeakov" },
		{ id: "fx", key: "tabFx" }
	];
	for (const tab of tabs) {
		const btn = document.createElement("button");
		btn.type = "button";
		if (tab.id === "favorites") btn.id = "spkmod-skins-fav-tab-btn";
		btn.className = "spkmod-skins-tab-btn" + (_spkmodSkinsActiveTab === tab.id ? " active" : "");
		btn.innerText = (tab.id === "favorites" && favUnlockedCount > 0)
			? `${spkmodGetSkinUiText(tab.key)} (${favUnlockedCount})`
			: spkmodGetSkinUiText(tab.key);
		btn.onclick = () => {
			_spkmodSkinsActiveTab = tab.id;
			tabsRow.querySelectorAll(".spkmod-skins-tab-btn").forEach(b => b.classList.remove("active"));
			btn.classList.add("active");
			spkmodRenderSkinsGrid();
		};
		tabsRow.appendChild(btn);
	}
	controlsBar.appendChild(tabsRow);
}

function spkmodRenderSkinsStatusBar() {
	const statusBar = document.getElementById("spkmod-skins-status-bar");
	if (!statusBar) return;
	statusBar.innerHTML = "";

	const myLvl = spkmodGetSkinPlayerLevel();
	const unlockedCount = SPKMOD_SKIN_CATALOG.filter(s => spkmodIsSkinUnlocked(s)).length;
	const totalCount = SPKMOD_SKIN_CATALOG.length;
	const eqSkin = window.spkmodSkinSettings.equippedId ? SPKMOD_SKINS_BY_ID.get(window.spkmodSkinSettings.equippedId) : null;
	const eqName = eqSkin ? `${eqSkin.icon} ${spkmodGetSkinDisplayName(eqSkin)} (Lv.${eqSkin.level})` : spkmodGetSkinUiText("noneEquipped");

	const infoWrap = document.createElement("div");
	infoWrap.style.cssText = "display: flex; flex-wrap: wrap; align-items: center; gap: 14px;";
	infoWrap.innerHTML = `
		<span>⭐ <b>${spkmodGetSkinUiText("myLevelLabel")}:</b> <span style="color:#ffd54a;font-weight:800;">Lv.${myLvl}</span></span>
		<span>🔓 <b>${spkmodGetSkinUiText("unlockedLabel")}:</b> <span style="color:#4ade80;font-weight:800;">${unlockedCount} / ${totalCount}</span></span>
		<span>👕 <b>${spkmodGetSkinUiText("equippedLabel")}:</b> <span style="color:#38bdf8;font-weight:800;">${eqName}</span></span>
	`;

	const actionsWrap = document.createElement("div");
	actionsWrap.style.cssText = "display: flex; flex-wrap: wrap; align-items: center; gap: 6px;";

	const makeActionBtn = (label, bg, onClick) => {
		const b = document.createElement("button");
		b.type = "button";
		b.innerText = label;
		b.style.cssText = `background: ${bg}; border: 1px solid rgba(255,255,255,0.2); color: #fff; border-radius: 6px; padding: 4px 9px; font-size: 11px; font-weight: 700; cursor: pointer;`;
		b.onclick = onClick;
		return b;
	};

	actionsWrap.appendChild(makeActionBtn(spkmodGetSkinUiText("btnResync"), "rgba(16, 185, 129, 0.4)", () => {
		if (!spkmodIsSkinChatSharingEnabled()) {
			if (typeof chatLog === "function") chatLog(spkmodGetSkinUiText("shareInChatDisabledToast"));
			return;
		}
		spkmodTriggerSkinSyncBroadcast({
			priority: "explicit",
			delayMs: 0,
			forceResend: true,
			includeSkinState: true,
			reason: "resync"
		});
		if (typeof chatLog === "function") chatLog(spkmodGetSkinUiText("broadcastToast"));
	}));

	if (eqSkin) {
		actionsWrap.appendChild(makeActionBtn(spkmodGetSkinUiText("btnUnequip"), "rgba(239, 68, 68, 0.45)", () => {
			spkmodEquipLocalSkin(null, true);
		}));
	}

	statusBar.appendChild(infoWrap);
	statusBar.appendChild(actionsWrap);
}

function spkmodUpdateSkinsFavTabLabel() {
	const favTabBtn = document.getElementById("spkmod-skins-fav-tab-btn");
	if (!favTabBtn) return;
	const cnt = SPKMOD_SKIN_CATALOG.filter(s => spkmodIsSkinUnlocked(s) && spkmodIsSkinFavorite(s.id)).length;
	const base = spkmodGetSkinUiText("tabFavorites");
	favTabBtn.innerText = cnt > 0 ? `${base} (${cnt})` : base;
}

function spkmodRenderSkinsGrid() {
	const grid = document.getElementById("spkmod-skins-grid");
	if (!grid) return;
	grid.innerHTML = "";

	const eqId = window.spkmodSkinSettings.equippedId;
	const catLabelMap = {
		color: spkmodGetSkinUiText("catColor"),
		outfit: spkmodGetSkinUiText("catOutfit"),
		fx: spkmodGetSkinUiText("catFx")
	};

	let hiddenLockedCount = 0;
	let nextLockedLevel = Infinity;

	const filtered = SPKMOD_SKIN_CATALOG.filter(skin => {
		const unlocked = spkmodIsSkinUnlocked(skin);
		if (_spkmodSkinsActiveTab === "color" && skin.category !== "color") return false;
		if (_spkmodSkinsActiveTab === "outfit" && skin.category !== "outfit") return false;
		if (_spkmodSkinsActiveTab === "speakov" && !skin.characterModel?.id?.startsWith("speakov_")) return false;
		if (_spkmodSkinsActiveTab === "fx" && skin.category !== "fx") return false;
		if (_spkmodSkinsActiveTab === "favorites" && !spkmodIsSkinFavorite(skin.id)) return false;

		if (!unlocked) {
			hiddenLockedCount++;
			if (skin.level < nextLockedLevel) nextLockedLevel = skin.level;
			return false;
		}

		if (_spkmodSkinsSearchQuery) {
			const dispName = spkmodGetSkinDisplayName(skin).toLowerCase();
			const enName = ((typeof spkmodTranslations !== "undefined" && spkmodTranslations.en?.skinNames?.[skin.id]) || skin.defaultName || "").toLowerCase();
			const cat = (catLabelMap[skin.category] || skin.category || "").toLowerCase();
			const lvlStr = `lv${skin.level} lv.${skin.level} ${skin.level}`;
			if (!dispName.includes(_spkmodSkinsSearchQuery) && !enName.includes(_spkmodSkinsSearchQuery) && !cat.includes(_spkmodSkinsSearchQuery) && !lvlStr.includes(_spkmodSkinsSearchQuery)) {
				return false;
			}
		}
		return true;
	});

	// Pin favorited skins to the top; sort by category group + level so Lv.50 Burger Staff sits with Lv.50 outfits
	if (filtered.length > 1) {
		const catRank = { color: 0, outfit: 1, fx: 2 };
		const cmp = (a, b) => ((catRank[a.category] ?? 9) - (catRank[b.category] ?? 9)) || (a.level - b.level);
		const favs = [];
		const rest = [];
		for (const s of filtered) {
			if (spkmodIsSkinFavorite(s.id)) favs.push(s);
			else rest.push(s);
		}
		favs.sort(cmp);
		rest.sort(cmp);
		filtered.length = 0;
		filtered.push(...favs, ...rest);
	}

	const frag = document.createDocumentFragment();
	if (_spkmodSkinsActiveTab === "favorites" && filtered.length === 0) {
		const emptyCard = document.createElement("div");
		emptyCard.style.cssText = `
			grid-column: 1 / -1;
			display: flex;
			flex-direction: column;
			align-items: center;
			justify-content: center;
			text-align: center;
			gap: 6px;
			padding: 22px 16px;
			border-radius: 12px;
			border: 1.5px dashed rgba(250, 204, 21, 0.45);
			background: rgba(15, 23, 42, 0.78);
			color: #cbd5e1;
			font-size: 12px;
		`;
		emptyCard.innerHTML = `<div style="font-size: 22px; line-height: 1;">⭐</div><div>${spkmodGetSkinUiText("favEmptyHint")}</div>`;
		frag.appendChild(emptyCard);
	}

	for (const skin of filtered) {
		const isEquipped = eqId === skin.id;
		const isFav = spkmodIsSkinFavorite(skin.id);
		const catStyle = SPKMOD_SKIN_CAT_STYLES[skin.category] || SPKMOD_SKIN_CAT_STYLES.color;
		const dispName = spkmodGetSkinDisplayName(skin);
		const catLabel = catLabelMap[skin.category] || skin.category;
		const rightTag = skin.level >= 100 ? spkmodGetSkinUiText("milestoneBadge") : "";
		// Only show extra milestone tag if it is non-empty and differs from catLabel (never duplicate category text!)
		const extraTagHtml = (rightTag && rightTag.trim().toLowerCase() !== String(catLabel).trim().toLowerCase())
			? `<span style="font-size: 9.5px; font-weight: 800; color: #ffd54a; white-space: nowrap; flex-shrink: 0;">${rightTag}</span>`
			: "";

		const card = document.createElement("div");
		card.className = "spkmod-skin-card" + (isEquipped ? " equipped" : "");
		card.style.borderColor = isEquipped ? "#4ade80" : (isFav ? "#facc15" : (skin.accent || catStyle.border));
		card.style.background = isEquipped
			? "linear-gradient(145deg, rgba(20, 83, 45, 0.45), rgba(15, 23, 42, 0.88))"
			: `linear-gradient(155deg, ${catStyle.bg}, rgba(15, 23, 42, 0.88))`;

		// Compact single-header body: icon + (name / inline Lv + category + optional Lv.100 badge) + Favorite Star
		const bodyEl = document.createElement("div");
		bodyEl.style.cssText = "display: flex; align-items: center; gap: 8px; margin-bottom: 6px;";

		const iconBox = document.createElement("div");
		iconBox.style.cssText = `width: 36px; height: 36px; border-radius: 8px; background: rgba(2, 6, 23, 0.65); border: 1.5px solid ${skin.accent || "rgba(255,255,255,0.14)"}; display: flex; align-items: center; justify-content: center; font-size: 20px; flex-shrink: 0;`;
		iconBox.textContent = skin.icon;

		const infoCol = document.createElement("div");
		infoCol.style.cssText = "display: flex; flex-direction: column; gap: 3px; flex: 1; min-width: 0;";
		infoCol.innerHTML = `
			<div style="font-size: 12px; font-weight: 800; color: #f8fafc; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;" title="${dispName}">
				${dispName}
			</div>
			<div style="display: flex; align-items: center; gap: 5px; min-width: 0;">
				<span style="background: ${catStyle.badge}; color: #fff; font-size: 9.5px; font-weight: 800; padding: 1px 6px; border-radius: 999px; flex-shrink: 0;">Lv.${skin.level}</span>
				<span style="font-size: 10px; color: #cbd5e1; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${catLabel}</span>
				${extraTagHtml}
			</div>
		`;

		const favBtn = document.createElement("button");
		favBtn.type = "button";
		favBtn.className = "spkmod-skin-fav-btn" + (isFav ? " is-fav" : "");
		favBtn.innerText = isFav ? "★" : "☆";
		favBtn.title = spkmodGetSkinUiText(isFav ? "favRemoveTooltip" : "favAddTooltip");
		favBtn.onclick = (e) => {
			e.stopPropagation();
			spkmodToggleSkinFavorite(skin.id);
			spkmodUpdateSkinsFavTabLabel();
			spkmodRenderSkinsGrid();
		};

		bodyEl.appendChild(iconBox);
		bodyEl.appendChild(infoCol);
		bodyEl.appendChild(favBtn);

		const equipBtn = document.createElement("button");
		equipBtn.type = "button";
		equipBtn.style.cssText = `
			width: 100%; height: 24px; border-radius: 6px; font-size: 11px; font-weight: 800; cursor: pointer;
			border: 1px solid ${isEquipped ? "#4ade80" : (skin.accent || catStyle.border)};
			background: ${isEquipped ? "rgba(22, 163, 74, 0.55)" : "rgba(30, 41, 59, 0.9)"};
			color: ${isEquipped ? "#bbf7d0" : "#f8fafc"};
		`;
		equipBtn.innerText = isEquipped
			? spkmodGetSkinUiText("btnEquipped")
			: spkmodGetSkinUiText("btnEquip");

		equipBtn.onclick = () => {
			if (isEquipped) {
				spkmodEquipLocalSkin(null, true);
			} else {
				spkmodEquipLocalSkin(skin.id, true);
			}
		};

		card.appendChild(bodyEl);
		card.appendChild(equipBtn);
		frag.appendChild(card);
	}

	// Render encouraging "Keep leveling up to unlock more!" Hype Banner whenever locked skins remain (including Unlocked tab)
	const allLockedSkins = SPKMOD_SKIN_CATALOG.filter(s => !spkmodIsSkinUnlocked(s)).sort((a, b) => a.level - b.level);
	const bannerLockedCount = hiddenLockedCount > 0 ? hiddenLockedCount : allLockedSkins.length;
	const bannerNextLevel = hiddenLockedCount > 0
		? (isFinite(nextLockedLevel) ? nextLockedLevel : (allLockedSkins[0]?.level || Math.min(100, spkmodGetSkinPlayerLevel() + 1)))
		: (allLockedSkins[0]?.level || Math.min(100, spkmodGetSkinPlayerLevel() + 1));
	if (bannerLockedCount > 0 && !_spkmodSkinsSearchQuery && _spkmodSkinsActiveTab !== "favorites") {
		const hypeCard = document.createElement("div");
		hypeCard.id = "spkmod-skins-hype-banner";
		hypeCard.style.cssText = `
			grid-column: 1 / -1;
			display: flex;
			flex-direction: column;
			align-items: center;
			justify-content: center;
			text-align: center;
			gap: 6px;
			padding: 18px 16px;
			margin-top: 4px;
			border-radius: 12px;
			border: 1.5px dashed rgba(255, 213, 74, 0.55);
			background: linear-gradient(135deg, rgba(255, 213, 74, 0.10), rgba(192, 132, 252, 0.14), rgba(15, 23, 42, 0.92));
			box-shadow: inset 0 0 24px rgba(255, 213, 74, 0.08);
		`;
		hypeCard.innerHTML = `
			<div style="font-size: 22px; line-height: 1;">✨🔒👕✨</div>
			<div style="font-size: 14px; font-weight: 800; color: #ffd54a; letter-spacing: 0.2px;">
				${spkmodGetSkinUiText("hypeTitle")}
			</div>
			<div style="font-size: 11.5px; color: #cbd5e1; max-width: 580px;">
				${spkmodGetSkinUiText("hypeDesc", bannerLockedCount, bannerNextLevel)}
			</div>
		`;
		frag.appendChild(hypeCard);
	}
	grid.appendChild(frag);
}

function spkmodRenderSkinsNativeBanner() {
	const banner = document.getElementById("spkmod-skins-native-banner");
	if (!banner) return;
	if (!spkmodHasNativeLocalSkin()) {
		banner.style.display = "none";
		banner.innerHTML = "";
		return;
	}
	banner.style.display = "flex";
	banner.innerHTML = "";
	const txt = document.createElement("span");
	txt.style.cssText = "flex: 1; min-width: 200px;";
	txt.innerText = spkmodGetSkinUiText("nativeSkinBannerText");
	const btn = document.createElement("button");
	btn.type = "button";
	btn.innerText = spkmodGetSkinUiText("btnUnequipNativeSkin");
	btn.style.cssText = "background: rgba(245, 158, 11, 0.35); border: 1px solid #fbbf24; color: #fffbeb; border-radius: 6px; padding: 4px 10px; font-size: 11px; font-weight: 800; cursor: pointer; white-space: nowrap;";
	btn.onclick = async () => {
		btn.disabled = true;
		await spkmodEnsureDefaultAvatarForModSkin(false);
		btn.disabled = false;
		spkmodRefreshSkinsModalUI();
	};
	banner.appendChild(txt);
	banner.appendChild(btn);
}

function spkmodRefreshSkinsModalUI() {
	const modal = document.getElementById("spkmod-skins-modal");
	if (!modal || modal.classList.contains("hidden")) return;
	const titleEl = document.getElementById("spkmod-skins-title");
	if (titleEl) titleEl.innerText = spkmodGetSkinUiText("skinsModalTitle");
	const controlsBar = document.getElementById("spkmod-skins-controls-bar");
	if (controlsBar) spkmodBuildSkinsModalControls(controlsBar);
	spkmodRenderSkinsStatusBar();
	spkmodRenderSkinsNativeBanner();
	spkmodRenderSkinsWidthBar();
	spkmodRenderSkinsGrid();
}

window.spkmodOpenSkinsModal = function() {
	if (!spkmodIsSkinsSystemEnabled()) {
		const existingModal = document.getElementById("spkmod-skins-modal");
		if (existingModal) existingModal.classList.add("hidden");
		if (typeof chatLog === "function") chatLog(spkmodGetSkinsDisabledToastText());
		return;
	}
	const modal = spkmodEnsureSkinsModal();
	modal.classList.remove("hidden");
	_spkmodSkinsLastObservedLevel = spkmodGetSkinPlayerLevel();
	spkmodRefreshSkinsModalUI();
	if (typeof positionModalNicely === "function") {
		positionModalNicely(modal);
	}
};

window.spkmodToggleSkinsModal = function() {
	if (!spkmodIsSkinsSystemEnabled()) {
		const existingModal = document.getElementById("spkmod-skins-modal");
		if (existingModal) existingModal.classList.add("hidden");
		if (typeof chatLog === "function") chatLog(spkmodGetSkinsDisabledToastText());
		return;
	}
	const modal = spkmodEnsureSkinsModal();
	if (modal.classList.contains("hidden")) {
		window.spkmodOpenSkinsModal();
	} else {
		modal.classList.add("hidden");
	}
};

// Hotkey Alt+S to toggle Skin & Costume Wardrobe
window.addEventListener("keydown", e => {
	if (!spkmodIsSkinsSystemEnabled()) return;
	if (e.altKey && (e.key === "s" || e.key === "S" || e.code === "KeyS")) {
		const active = document.activeElement;
		if (active) {
			const tag = active.tagName ? active.tagName.toLowerCase() : "";
			if (tag === "input" || tag === "textarea" || active.isContentEditable) return;
		}
		e.preventDefault();
		window.spkmodToggleSkinsModal();
	}
});

if (typeof spkmodI18nRenderers !== "undefined" && Array.isArray(spkmodI18nRenderers)) {
	spkmodI18nRenderers.push(() => {
		spkmodSyncSkinsSystemUIState();
		spkmodRefreshSkinsModalUI();
	});
}

spkmodSyncSkinsSystemUIState();
spkmodStartSkinsLoopIfEnabled();

// ============================================================================
// 11. DEVELOPER & USER CONSOLE COMMANDS API (window.spkmodSkins)
// ============================================================================
window.spkmodSkins = {
	catalog: SPKMOD_SKIN_CATALOG,
	widths: SPKMOD_BODY_WIDTH_TIERS,
	isEnabled: () => spkmodIsSkinsSystemEnabled(),
	setEnabled: (enable, silentToast = false) => window.spkmodSetSkinsSystemEnabled(!!enable, silentToast),
	open: () => window.spkmodOpenSkinsModal(),
	toggle: () => window.spkmodToggleSkinsModal(),
	equip: (skinId) => spkmodEquipLocalSkin(skinId, true),
	unequip: () => spkmodEquipLocalSkin(null, true),
	setWidth: (widthId) => spkmodSetLocalBodyWidth(widthId, true),
	toggleFavorite: (skinId) => {
		const next = spkmodToggleSkinFavorite(skinId);
		spkmodUpdateSkinsFavTabLabel();
		spkmodRenderSkinsGrid();
		return next;
	},
	getFavorites: () => [...(window.spkmodSkinSettings.favorites || [])],
	unlockAll: (enable, silentToast = false) => {
		const next = enable !== undefined ? !!enable : !window.spkmodSkinSettings.unlockAllTest;
		window.spkmodSkinSettings.unlockAllTest = next;
		if (window.localStorage) localStorage.setItem(SPKMOD_SKIN_STORAGE_KEYS.unlockAll, next ? "true" : "false");
		if (!next) {
			// Immediately clear any locally-equipped test skin or body width above real player level
			const eqSkin = window.spkmodSkinSettings.equippedId ? SPKMOD_SKINS_BY_ID.get(window.spkmodSkinSettings.equippedId) : null;
			if (eqSkin && !spkmodIsSkinLegitimatelyUnlocked(eqSkin)) {
				spkmodEquipLocalSkin(null, false, true);
			}
			const eqWidth = window.spkmodSkinSettings.widthId ? SPKMOD_BODY_WIDTHS_BY_ID.get(window.spkmodSkinSettings.widthId) : null;
			if (eqWidth && eqWidth.id !== "normal" && !spkmodIsWidthLegitimatelyUnlocked(eqWidth)) {
				spkmodSetLocalBodyWidth("normal", false, true);
			}
		}
		spkmodRefreshSkinsModalUI();
		if (!silentToast && typeof chatLog === "function") {
			chatLog(next ? spkmodGetSkinUiText("testUnlockEnabledToast") : spkmodGetSkinUiText("testUnlockDisabledToast"));
		}
		return next;
	},
	list: () => {
		console.table(SPKMOD_SKIN_CATALOG.map(s => ({
			Level: s.level,
			ID: s.id,
			Category: s.category,
			Icon: s.icon,
			Name: spkmodGetSkinDisplayName(s)
		})));
	}
};
