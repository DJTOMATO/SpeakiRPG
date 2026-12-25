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
// 5. 3D COSTUME & ACCESSORY BUILDERS (REAL GLBs + TOON-SHADED COSTUME PARTS)
// ============================================================================
const _spkmodSkinGlbCache = new Map();
const _spkmodSkinToonMaterialPool = new Map();

function spkmodSkinGetPooledToonMaterial(THREE, color, extra = {}) {
	if (!THREE || !THREE.MeshToonMaterial) return null;
	const hasCustomComplex = extra && (extra.map || extra.alphaMap || extra.gradientMap || extra.onBeforeCompile || extra.userData);
	if (!hasCustomComplex) {
		const em = extra?.emissive ?? 0;
		const emI = extra?.emissiveIntensity ?? 1;
		const tr = extra?.transparent ? 1 : 0;
		const op = extra?.opacity ?? 1;
		const sd = extra?.side ?? 0;
		const dw = extra?.depthWrite === false ? 0 : 1;
		const wf = extra?.wireframe ? 1 : 0;
		const key = `${color}|${em}|${emI}|${tr}|${op}|${sd}|${dw}|${wf}`;
		const cached = _spkmodSkinToonMaterialPool.get(key);
		if (cached) return cached;
		const mat = new THREE.MeshToonMaterial(Object.assign({ color }, extra));
		mat.userData = mat.userData || {};
		mat.userData.spkmodSkinSharedMat = true;
		_spkmodSkinToonMaterialPool.set(key, mat);
		return mat;
	}
	return new THREE.MeshToonMaterial(Object.assign({ color }, extra));
}

// Merge sibling static procedural meshes sharing the same material inside a scope root into 1 BufferGeometry per material.
// Preserves animated pivots (animNodeSet), shared GLBs, skinned/instanced meshes, and mirrored winding order.
function spkmodSkinMergeStaticScope(THREE, scopeRoot, animNodeSet) {
	if (!THREE || !scopeRoot || !THREE.BufferGeometry || !THREE.BufferAttribute || !THREE.Matrix3 || !THREE.Matrix4) return;
	const buckets = new Map(); // material -> Mesh[]
	const collect = (node) => {
		if (!node || !node.children) return;
		for (let i = 0; i < node.children.length; i++) {
			const c = node.children[i];
			if (!c || animNodeSet.has(c)) continue;
			if (c.isMesh) {
				if (
					!c.isSkinnedMesh &&
					!c.isInstancedMesh &&
					!c.userData?.spkmodSkinSharedGlb &&
					!c.userData?.spkmodSkinNoMerge &&
					c.geometry &&
					c.geometry.attributes &&
					c.geometry.attributes.position &&
					c.geometry.attributes.normal &&
					(!c.geometry.morphAttributes || Object.keys(c.geometry.morphAttributes).length === 0) &&
					c.material &&
					!Array.isArray(c.material)
				) {
					let arr = buckets.get(c.material);
					if (!arr) { arr = []; buckets.set(c.material, arr); }
					arr.push(c);
				}
			}
			if (c.children && c.children.length > 0) collect(c);
		}
	};
	collect(scopeRoot);
	if (buckets.size === 0) return;

	scopeRoot.updateMatrixWorld(true);
	const invRoot = scopeRoot.matrixWorld.clone().invert();
	const relMat = new THREE.Matrix4();
	const normMat = new THREE.Matrix3();
	const vPos = new THREE.Vector3();
	const vNorm = new THREE.Vector3();

	for (const [mat, meshes] of buckets) {
		if (meshes.length < 2) continue;
		// Calculate total expanded triangle vertex count
		let totalVerts = 0;
		const valid = [];
		for (let i = 0; i < meshes.length; i++) {
			const m = meshes[i];
			const g = m.geometry;
			const idx = g.index;
			const count = idx ? idx.count : g.attributes.position.count;
			if (count >= 3 && count % 3 === 0) {
				totalVerts += count;
				valid.push(m);
			}
		}
		if (valid.length < 2 || totalVerts < 3) continue;

		const positions = new Float32Array(totalVerts * 3);
		const normals = new Float32Array(totalVerts * 3);
		let writeOff = 0;
		const mergedFrom = [];

		for (let i = 0; i < valid.length; i++) {
			const m = valid[i];
			relMat.multiplyMatrices(invRoot, m.matrixWorld);
			const det = relMat.determinant();
			if (!Number.isFinite(det) || Math.abs(det) < 1e-10) continue;
			const flipWinding = det < 0;
			normMat.getNormalMatrix(relMat);

			const g = m.geometry;
			const posAttr = g.attributes.position;
			const normAttr = g.attributes.normal;
			const idx = g.index;
			const count = idx ? idx.count : posAttr.count;

			for (let t = 0; t < count; t += 3) {
				const i0 = idx ? idx.getX(t) : t;
				const i1 = idx ? idx.getX(flipWinding ? t + 2 : t + 1) : (flipWinding ? t + 2 : t + 1);
				const i2 = idx ? idx.getX(flipWinding ? t + 1 : t + 2) : (flipWinding ? t + 1 : t + 2);
				const tri = [i0, i1, i2];
				for (let k = 0; k < 3; k++) {
					const vi = tri[k];
					vPos.set(posAttr.getX(vi), posAttr.getY(vi), posAttr.getZ(vi)).applyMatrix4(relMat);
					vNorm.set(normAttr.getX(vi), normAttr.getY(vi), normAttr.getZ(vi)).applyMatrix3(normMat).normalize();
					positions[writeOff] = vPos.x;
					positions[writeOff + 1] = vPos.y;
					positions[writeOff + 2] = vPos.z;
					normals[writeOff] = vNorm.x;
					normals[writeOff + 1] = vNorm.y;
					normals[writeOff + 2] = vNorm.z;
					writeOff += 3;
				}
			}
			mergedFrom.push(m);
		}
		if (mergedFrom.length < 2 || writeOff < 9) continue;

		const finalPos = writeOff === positions.length ? positions : positions.subarray(0, writeOff);
		const finalNorm = writeOff === normals.length ? normals : normals.subarray(0, writeOff);
		const mergedGeom = new THREE.BufferGeometry();
		mergedGeom.setAttribute("position", new THREE.BufferAttribute(finalPos, 3));
		mergedGeom.setAttribute("normal", new THREE.BufferAttribute(finalNorm, 3));
		mergedGeom.computeBoundingSphere();

		const mergedMesh = new THREE.Mesh(mergedGeom, mat);
		mergedMesh.name = "spkmod_skin_merged";
		mergedMesh.userData = { spkmodSkinAttachment: true, spkmodNoShadow: true };
		mergedMesh.raycast = () => {};
		mergedMesh.castShadow = false;
		mergedMesh.receiveShadow = false;
		mergedMesh.frustumCulled = true;
		scopeRoot.add(mergedMesh);

		for (let i = 0; i < mergedFrom.length; i++) {
			const m = mergedFrom[i];
			if (m.parent) m.parent.remove(m);
			try { m.geometry?.dispose?.(); } catch (_) {}
		}
	}

	// Prune empty non-animated intermediate Group nodes to keep scene graph shallow
	const prune = (node) => {
		if (!node || !node.children) return;
		for (let i = node.children.length - 1; i >= 0; i--) {
			const c = node.children[i];
			if (!c || c.isMesh || animNodeSet.has(c)) continue;
			prune(c);
			if (c.children && c.children.length === 0) {
				node.remove(c);
			}
		}
	};
	prune(scopeRoot);
}

function spkmodSkinOptimizeAttachments(THREE, attachments, animParts) {
	if (!THREE || !Array.isArray(attachments) || attachments.length === 0) return;
	const animNodeSet = new Set();
	if (Array.isArray(animParts)) {
		for (let i = 0; i < animParts.length; i++) {
			const n = animParts[i]?.node;
			if (n) animNodeSet.add(n);
		}
	}
	for (let i = 0; i < attachments.length; i++) {
		const root = attachments[i]?.node;
		if (!root) continue;
		try {
			spkmodSkinMergeStaticScope(THREE, root, animNodeSet);
			for (const animNode of animNodeSet) {
				if (!animNode || animNode.isMesh) continue;
				// Check if animNode belongs to this attachment subtree
				let p = animNode.parent;
				while (p && p !== root) p = p.parent;
				if (p === root) {
					spkmodSkinMergeStaticScope(THREE, animNode, animNodeSet);
				}
			}
		} catch (_) {}
	}
}

async function spkmodSkinLoadGlb(url) {
	if (_spkmodSkinGlbCache.has(url)) return _spkmodSkinGlbCache.get(url);
	const promise = (async () => {
		if (typeof spkmodEnsureGLTFLoader !== "function") return null;
		const GLTFLoader = await spkmodEnsureGLTFLoader();
		if (!GLTFLoader) return null;
		const loader = new GLTFLoader();
		const meshopt = (typeof _spkmodMeshoptDecoder !== "undefined" && _spkmodMeshoptDecoder) || window.THREE?.MeshoptDecoder;
		if (meshopt) {
			if (meshopt.ready) await meshopt.ready;
			loader.setMeshoptDecoder(meshopt);
		}
		return await loader.loadAsync(url);
	})().catch(err => {
		console.warn("[SpeakiMod+ Skins] Failed to load GLB:", url, err);
		_spkmodSkinGlbCache.delete(url);
		return null;
	});
	_spkmodSkinGlbCache.set(url, promise);
	return promise;
}

function spkmodSkinMarkSharedGlb(obj) {
	if (!obj || typeof obj.traverse !== "function") return;
	obj.traverse(child => {
		if (!child) return;
		child.userData = child.userData || {};
		child.userData.spkmodSkinSharedGlb = true;
	});
}

function spkmodSkinSanitizeObject(obj) {
	if (!obj || typeof obj.traverse !== "function") return;
	obj.userData = obj.userData || {};
	obj.userData.spkmodSkinAttachment = true;
	obj.traverse(child => {
		if (!child) return;
		child.userData = child.userData || {};
		child.userData.spkmodSkinAttachment = true;
		if (child.isMesh) {
			child.raycast = () => {};
			// Enable frustum culling on rigid attachments so off-screen players cost zero draw calls
			if (!child.isSkinnedMesh) {
				if (child.geometry && !child.geometry.boundingSphere && typeof child.geometry.computeBoundingSphere === "function") {
					try { child.geometry.computeBoundingSphere(); } catch (_) {}
				}
				child.frustumCulled = !!(child.geometry && child.geometry.boundingSphere && child.geometry.boundingSphere.radius > 0);
			} else {
				child.frustumCulled = false;
			}
			child.castShadow = false;
			child.receiveShadow = false;
			child.userData.spkmodNoShadow = true;
			if (child.material) {
				const mats = Array.isArray(child.material) ? child.material : [child.material];
				for (const m of mats) {
					if (m && !m.userData) m.userData = {};
				}
			}
		}
	});
}

function spkmodSkinFindSkeletonBones(root) {
	const bones = [];
	if (!root || typeof root.traverse !== "function") return { head: null, spine: null, pelvis: null, rightHand: null, leftHand: null, reviveHat: null };
	let reviveHat = null;
	root.traverse(o => {
		if (!o) return;
		if (o.isBone) bones.push(o);
		if (o.name === "ReviveHatRoot") reviveHat = o;
	});
	const clean = s => (s || "").toLowerCase().replace(/[^a-z0-9]/g, "");
	const head = (reviveHat && reviveHat.parent && reviveHat.parent.isBone ? reviveHat.parent : null)
		|| bones.find(b => /head/i.test(b.name) && !/nub|end|top/i.test(b.name))
		|| bones.find(b => clean(b.name).includes("head"))
		|| null;
	const spine = bones.find(b => /spine2|chest|upperchest/i.test(clean(b.name)))
		|| bones.find(b => /spine1/i.test(clean(b.name)))
		|| bones.find(b => /spine/i.test(clean(b.name)))
		|| null;
	const pelvis = bones.find(b => /pelvis|hips|hip/i.test(clean(b.name)))
		|| spine
		|| null;
	const rightHand = bones.find(b => {
		const c = clean(b.name);
		return (c.includes("rhand") || c.includes("righthand")) && !c.includes("finger");
	}) || null;
	const leftHand = bones.find(b => {
		const c = clean(b.name);
		return (c.includes("lhand") || c.includes("lefthand")) && !c.includes("finger");
	}) || null;
	return { head, spine, pelvis, rightHand, leftHand, reviveHat };
}

function spkmodSkinGetVisualRootScale(avatarRoot, bone) {
	const THREE = window.THREE;
	if (!THREE || !avatarRoot) return 1;
	// Walk up from bone to the direct child of avatarRoot (game's Resizer/Giant Potion visual-scale wrapper,
	// matching 21_pets.js spkmodGetOwnerVisualScale). Skip <0.1 FBX cm-to-m roots.
	let cur = bone;
	while (cur && cur.parent && cur.parent !== avatarRoot) {
		cur = cur.parent;
	}
	const vChild = (cur && cur.parent === avatarRoot) ? cur : avatarRoot.children?.[0];
	if (vChild && vChild.isObject3D && !vChild.isBone && !vChild.isSprite && !vChild.isMesh && vChild.scale) {
		const sx = vChild.scale.x;
		const sy = vChild.scale.y;
		const sz = vChild.scale.z;
		if (
			Number.isFinite(sx) && sx >= 0.1 && sx <= 10.0 &&
			Math.abs(sx - sy) < 0.005 && Math.abs(sx - sz) < 0.005
		) {
			return Math.abs(vChild.getWorldScale(new THREE.Vector3()).x) || 1;
		}
	}
	return Math.abs(avatarRoot.getWorldScale(new THREE.Vector3()).x) || 1;
}

function spkmodSkinGetBoneBaseScale(bone) {
	const THREE = window.THREE;
	if (!THREE || !bone) return 1;
	const ws = bone.getWorldScale(new THREE.Vector3());
	// Min axis ignores horizontal X/Z Wide Body widening while keeping uniform Giant/Mini Potion scale
	const minAxis = Math.min(Math.abs(ws.x), Math.abs(ws.y), Math.abs(ws.z));
	return (Number.isFinite(minAxis) && minAxis > 1e-4) ? minAxis : (Math.abs(ws.x) || 1);
}

function spkmodSkinGetBoneToMeterScale(avatarRoot, bone, headBone, reviveHat) {
	// Best source of truth: ReviveHatRoot is game-calibrated in head-bone local units (1 unit = 1m),
	// so multiplying by (headBase / boneBase) cancels ALL Giant/Mini Resizer Potion wrappers at any depth!
	if (reviveHat && headBone && reviveHat.parent === headBone && reviveHat.scale) {
		const rs = Math.abs(reviveHat.scale.x);
		if (Number.isFinite(rs) && rs > 1e-4) {
			if (bone === headBone) return rs;
			const headBase = spkmodSkinGetBoneBaseScale(headBone);
			const boneBase = spkmodSkinGetBoneBaseScale(bone);
			if (headBase > 1e-4 && boneBase > 1e-4) {
				return rs * (headBase / boneBase);
			}
			return rs;
		}
	}
	const rootScale = spkmodSkinGetVisualRootScale(avatarRoot, bone);
	const boneScale = spkmodSkinGetBoneBaseScale(bone);
	return rootScale / Math.max(1e-4, boneScale);
}

function spkmodSkinCreateHeadAnchor(avatarRoot, headBone, reviveHat) {
	const THREE = window.THREE;
	if (!THREE || !headBone) return null;
	const anchor = new THREE.Group();
	anchor.name = "spkmod_skin_head_anchor";
	anchor.userData.spkmodSkinAttachment = true;

	if (reviveHat && reviveHat.parent === headBone) {
		// Exact game-calibrated top-of-head coordinate frame (1 unit = 1m, +Y up, +Z forward)
		anchor.position.copy(reviveHat.position);
		anchor.quaternion.copy(reviveHat.quaternion);
		anchor.scale.copy(reviveHat.scale);
		return anchor;
	}

	// Fallback calibration when ReviveHatRoot isn't present
	avatarRoot.updateMatrixWorld(true);
	headBone.updateMatrixWorld(true);
	const rootScale = spkmodSkinGetVisualRootScale(avatarRoot, headBone);
	const boneScale = spkmodSkinGetBoneBaseScale(headBone);
	const boneQuat = headBone.getWorldQuaternion(new THREE.Quaternion());
	const rootQuat = avatarRoot.getWorldQuaternion(new THREE.Quaternion());
	const box = new THREE.Box3().setFromObject(avatarRoot);
	const headPos = headBone.getWorldPosition(new THREE.Vector3());
	const topDeltaY = isFinite(box.max.y) ? Math.max(0.25, Math.min(1.0, (box.max.y - headPos.y) / rootScale)) : 0.72;

	const localUp = new THREE.Vector3(0, topDeltaY * rootScale, 0).applyQuaternion(boneQuat.clone().invert());
	anchor.position.copy(localUp).divideScalar(boneScale);
	anchor.quaternion.copy(boneQuat).invert().multiply(rootQuat);
	anchor.scale.setScalar(rootScale / boneScale);
	return anchor;
}

function spkmodSkinCreateBodyAnchor(avatarRoot, targetBone, name, localOffsetWorldM, cachedBones) {
	const THREE = window.THREE;
	if (!THREE || !targetBone || !avatarRoot) return null;
	if (!cachedBones) {
		avatarRoot.updateMatrixWorld(true);
		targetBone.updateMatrixWorld(true);
	}
	const { head, reviveHat } = cachedBones || spkmodSkinFindSkeletonBones(avatarRoot);
	const boneToMeter = spkmodSkinGetBoneToMeterScale(avatarRoot, targetBone, head, reviveHat);
	const boneQuat = targetBone.getWorldQuaternion(new THREE.Quaternion());
	const rootQuat = avatarRoot.getWorldQuaternion(new THREE.Quaternion());

	const anchor = new THREE.Group();
	anchor.name = name || "spkmod_skin_body_anchor";
	anchor.userData.spkmodSkinAttachment = true;

	const boneLocalOffset = localOffsetWorldM.clone()
		.applyQuaternion(rootQuat)
		.applyQuaternion(boneQuat.clone().invert())
		.multiplyScalar(boneToMeter);
	anchor.position.copy(boneLocalOffset);
	anchor.quaternion.copy(boneQuat).invert().multiply(rootQuat);
	anchor.scale.setScalar(boneToMeter);
	return anchor;
}

// Backpacks, wings, capes & shells sit behind Speaki's oversized domed veil/hair (which is rigged to `head`).
// Attaching them to `head` instead of `spine` prevents them from swinging up onto her head when `spine` pitches
// ~75 deg forward during Fall Down / crying animations, and keeps them unstretched in Wide Body mode too.
const SPKMOD_HEAD_TO_SPINE_Y_M = 0.14;

function spkmodSkinCreateBackAnchor(avatarRoot, skeletonBones, name, spineOffsetWorldM) {
	const THREE = window.THREE;
	if (!THREE || !avatarRoot || !skeletonBones) return null;
	const { head, spine, reviveHat } = skeletonBones;
	const parentBone = head || spine;
	if (!parentBone) return null;

	const targetOffset = (parentBone === head && spine && head !== spine)
		? new THREE.Vector3(spineOffsetWorldM.x, spineOffsetWorldM.y - SPKMOD_HEAD_TO_SPINE_Y_M, spineOffsetWorldM.z)
		: spineOffsetWorldM.clone();

	if (parentBone === head && reviveHat && reviveHat.parent === head && reviveHat.quaternion && reviveHat.scale) {
		const anchor = new THREE.Group();
		anchor.name = name || "spkmod_skin_back_anchor";
		anchor.userData.spkmodSkinAttachment = true;
		anchor.userData.spkmodSkinBackAttachment = true;
		anchor.quaternion.copy(reviveHat.quaternion);
		anchor.scale.copy(reviveHat.scale);
		const sx = reviveHat.scale.x || 1;
		const sy = reviveHat.scale.y || sx;
		const sz = reviveHat.scale.z || sx;
		anchor.position.set(targetOffset.x * sx, targetOffset.y * sy, targetOffset.z * sz)
			.applyQuaternion(reviveHat.quaternion);
		return { parentBone: head, anchor };
	}

	const anchor = spkmodSkinCreateBodyAnchor(avatarRoot, parentBone, name, targetOffset, skeletonBones);
	if (!anchor) return null;
	anchor.userData.spkmodSkinBackAttachment = true;
	return { parentBone, anchor };
}

async function spkmodBuildCostumeAttachments(skin, avatarRoot, shouldAbort) {
	if (!spkmodIsSkinsSystemEnabled() || shouldAbort?.()) return null;
	const THREE = (window.THREE && window.THREE.Group && window.THREE.Mesh)
		? window.THREE
		: ((typeof spkmodEnsureThree === "function") ? await spkmodEnsureThree() : window.THREE);
	if (!THREE || !THREE.Group || !avatarRoot) return null;
	if (typeof shouldAbort === "function" && shouldAbort()) return null;
	if (!await spkmodWaitForSkinBuildTurn(() => !spkmodIsSkinsSystemEnabled() || !!shouldAbort?.())) return null;

	const builder = skin.costumeBuilder;
	if (!builder) return null;

	avatarRoot.updateMatrixWorld(true);
	const skeletonBones = spkmodSkinFindSkeletonBones(avatarRoot);
	const { head, spine, pelvis, rightHand, leftHand, reviveHat } = skeletonBones;
	const attachments = []; // { parent, node }
	const animParts = [];   // { type, node, baseY, baseRotZ, side }

	const toon = (color, extra = {}) => spkmodSkinGetPooledToonMaterial(THREE, color, extra);

	// Shared hand-prop helper using calibrated FBX R_Hand & L_Hand frames (Wide-Body safe!)
	const Q_UP_R = [0, 0, 0.7071, 0.7071];
	const Q_UMBRELLA_R = [0, 0, 0.8223, 0.5691];
	const Q_UP_TILT_R = [0.2913, 0.0505, 0.9054, 0.3046];
	const Q_SCYTHE_R = [0.193, -0.0809, 0.8316, 0.5145];
	const Q_HERO_R = [0.6592, -0.4822, -0.5172, 0.256];
	const Q_HERO_L = [-0.5172, -0.256, 0.6592, 0.4822];
	const Q_ROD_R = [0.6943, -0.5496, -0.4448, 0.1338];
	const Q_GUITAR_R = [0.2481, 0.2833, 0.8293, 0.4128];
	const Q_UP_TILT_L = [0.8448, -0.1616, 0.4092, 0.3044];
	const Q_BOW_L = [-0.7861, 0.6043, -0.079, -0.1028];
	const Q_SHIELD_L = [0.5792, -0.5792, 0.4056, 0.4056];
	const Q_SHURIKEN_L = [-0.4338, -0.4338, 0.5584, 0.5584];
	const attachHandProp = (handBone, name, propNode, quat, offset, opts = {}) => {
		if (!handBone || !propNode) return null;
		if (typeof shouldAbort === "function" && shouldAbort()) return null;
		const holder = new THREE.Group();
		holder.name = name || "spkmod_skin_hand_prop";
		holder.scale.setScalar(spkmodSkinGetBoneToMeterScale(avatarRoot, handBone, head, reviveHat));
		if (quat) propNode.quaternion.set(quat[0], quat[1], quat[2], quat[3]);
		if (offset) propNode.position.set(offset[0], offset[1], offset[2]);
		holder.add(propNode);
		spkmodSkinSanitizeObject(holder);
		holder.userData.spkmodSkinHandProp = true;
		if (opts.hideInSpeakov) holder.userData.spkmodHideInSpeakov = true;
		handBone.add(holder);
		attachments.push({ parent: handBone, node: holder });
		return holder;
	};
	const attachSpeakovGun = async (handBone, name, glbPath, socketName, isLeft = false, lowReady = false) => {
		if (!handBone) return false;
		if (typeof shouldAbort === "function" && shouldAbort()) return false;
		const gltf = await spkmodSkinLoadGlb(glbPath);
		if (typeof shouldAbort === "function" && shouldAbort()) return false;
		if (!gltf || !gltf.scene) return false;
		if (!await spkmodWaitForSkinBuildTurn(() => !!shouldAbort?.())) return false;
		const gun = gltf.scene.clone(true);
		spkmodSkinMarkSharedGlb(gun);
		const alignGroup = new THREE.Group();
		gun.updateMatrixWorld(true);
		let gripSocket = socketName ? gun.getObjectByName(socketName) : null;
		if (!gripSocket) {
			gun.traverse(o => { if (!gripSocket && o && /grip[-_]?socket/i.test(o.name || "")) gripSocket = o; });
		}
		if (gripSocket) {
			const gripLocal = gripSocket.getWorldPosition(new THREE.Vector3());
			gun.worldToLocal(gripLocal);
			gun.position.sub(gripLocal);
		} else {
			const box = new THREE.Box3().setFromObject(gun);
			const sz = box.getSize(new THREE.Vector3());
			const maxDim = Math.max(sz.x, sz.y, sz.z) || 1;
			if (maxDim > 1.8 || maxDim < 0.2) gun.scale.setScalar(0.75 / maxDim);
			gun.updateMatrixWorld(true);
			gun.position.sub(new THREE.Box3().setFromObject(gun).getCenter(new THREE.Vector3()));
		}
		alignGroup.add(gun);
		// Speakov GLB convention: +Y = top sights/rail, -Z = barrel forward, +X = shooter's right.
		// Default aims cleanly forward; lowReady keeps the classic down-pointing pose (used by Secret Agent dual pistols).
		const quat = lowReady
			? (isLeft ? [-0.5, -0.5, 0.5, 0.5] : [0.5, -0.5, -0.5, 0.5])
			: (isLeft ? [-0.3137, 0.4937, 0.6405, 0.4976] : [-0.7961, 0.5862, 0.0485, 0.1421]);
		const offset = lowReady
			? (isLeft ? [0.03, -0.05, -0.04] : [0.03, -0.05, 0.04])
			: (isLeft ? [0.03, -0.10, 0.03] : [0.03, -0.10, 0.08]);
		const holder = attachHandProp(handBone, name, alignGroup, quat, offset, { hideInSpeakov: !isLeft });
		if (lowReady && holder) holder.rotation.x = isLeft ? -0.18 : 0.18;
		return !!holder;
	};

	if (builder === "miner" && head) {
		const anchor = spkmodSkinCreateHeadAnchor(avatarRoot, head, reviveHat);
		const gltf = await spkmodSkinLoadGlb("/models/masterNpc/miningHelmet.glb");
		if (!await spkmodWaitForSkinBuildTurn(() => !!shouldAbort?.())) return { attachments, animParts };
		if (anchor && gltf && gltf.scene) {
			const helm = gltf.scene.clone(true);
			spkmodSkinMarkSharedGlb(helm);
			helm.updateMatrixWorld(true);
			const box = new THREE.Box3().setFromObject(helm);
			const sz = box.getSize(new THREE.Vector3());
			const maxXZ = Math.max(sz.x, sz.z) || 1;
			const s = 0.68 / maxXZ;
			helm.scale.setScalar(s);
			helm.updateMatrixWorld(true);
			const box2 = new THREE.Box3().setFromObject(helm);
			const center = box2.getCenter(new THREE.Vector3());
			// miningHelmet.glb has chinstraps extending below the brim, so offset deeper past box2.min.y
			helm.position.set(-center.x, -box2.min.y - 0.28, -center.z + 0.02);
			anchor.add(helm);
			spkmodSkinSanitizeObject(anchor);
			head.add(anchor);
			attachments.push({ parent: head, node: anchor });
		}
	} else if (builder === "chef" && head) {
		const anchor = spkmodSkinCreateHeadAnchor(avatarRoot, head, reviveHat);
		if (anchor) {
			const whiteMat = toon(0xf8fafc);
			const bandMat = toon(0xe2e8f0);
			const stripeMat = toon(0xef4444);
			const hat = new THREE.Group();
			hat.position.set(0, -0.06, 0);
			// Cylinder band
			const band = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.25, 0.17, 18), bandMat);
			band.position.y = 0.085;
			hat.add(band);
			// Red trim ribbon
			const trim = new THREE.Mesh(new THREE.CylinderGeometry(0.252, 0.254, 0.032, 18), stripeMat);
			trim.position.y = 0.035;
			hat.add(trim);
			// Puffy pleated toque crown (clustered spheres)
			const centerPuff = new THREE.Mesh(new THREE.SphereGeometry(0.23, 14, 12), whiteMat);
			centerPuff.position.y = 0.30;
			centerPuff.scale.set(1.05, 0.92, 1.05);
			hat.add(centerPuff);
			for (let i = 0; i < 6; i++) {
				const ang = (Math.PI * 2 * i) / 6;
				const puff = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 10), whiteMat);
				puff.position.set(Math.cos(ang) * 0.14, 0.27, Math.sin(ang) * 0.14);
				hat.add(puff);
			}
			anchor.add(hat);
			spkmodSkinSanitizeObject(anchor);
			head.add(anchor);
			attachments.push({ parent: head, node: anchor });
		}
		if (spine) {
			const neckAnchor = spkmodSkinCreateBodyAnchor(avatarRoot, spine, "spkmod_skin_chef_scarf", new THREE.Vector3(0, 0.16, 0.02));
			if (neckAnchor) {
				const redMat = toon(0xdc2626);
				const ring = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.045, 8, 18), redMat);
				ring.rotation.x = Math.PI / 2;
				neckAnchor.add(ring);
				const knot = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.16, 6), redMat);
				knot.position.set(0, -0.07, 0.17);
				knot.rotation.x = Math.PI;
				neckAnchor.add(knot);
				spkmodSkinSanitizeObject(neckAnchor);
				spine.add(neckAnchor);
				attachments.push({ parent: spine, node: neckAnchor });
			}
		}
	} else if (builder === "neko" && head) {
		const anchor = spkmodSkinCreateHeadAnchor(avatarRoot, head, reviveHat);
		if (anchor) {
			const outerMat = toon(0x27272a);
			const innerMat = toon(0xf9a8d4);
			for (const side of [-1, 1]) {
				const ear = new THREE.Group();
				ear.position.set(side * 0.21, -0.04, 0.02);
				ear.rotation.z = -side * 0.34;
				ear.rotation.x = 0.08;
				const cone = new THREE.Mesh(new THREE.ConeGeometry(0.125, 0.26, 4), outerMat);
				cone.rotation.y = Math.PI / 4;
				cone.scale.set(1.0, 1.0, 0.55);
				cone.position.y = 0.11;
				ear.add(cone);
				const inner = new THREE.Mesh(new THREE.ConeGeometry(0.078, 0.18, 4), innerMat);
				inner.rotation.y = Math.PI / 4;
				inner.scale.set(1.0, 1.0, 0.45);
				inner.position.set(0, 0.095, 0.028);
				ear.add(inner);
				anchor.add(ear);
			}
			spkmodSkinSanitizeObject(anchor);
			head.add(anchor);
			attachments.push({ parent: head, node: anchor });
		}
		if (pelvis) {
			// Anchor directly at lower back so tail stays physically attached even in Wide Body mode
			const tailAnchor = spkmodSkinCreateBodyAnchor(avatarRoot, pelvis, "spkmod_skin_neko_tail", new THREE.Vector3(0, -0.14, -0.20));
			if (tailAnchor) {
				const tailMat = toon(0x27272a);
				const tipMat = toon(0xf8fafc);
				const tailRoot = new THREE.Group();
				// Continuous S-curved cat tail emerging from lower back, clearing hair/veil, and curling up behind
				const segs = [
					{ y: -0.02, z: -0.14, rx: -1.48, r: 0.044, len: 0.30 },
					{ y:  0.02, z: -0.39, rx: -1.25, r: 0.043, len: 0.26 },
					{ y:  0.13, z: -0.58, rx: -0.88, r: 0.041, len: 0.22 },
					{ y:  0.30, z: -0.69, rx: -0.35, r: 0.039, len: 0.22 },
					{ y:  0.47, z: -0.70, rx:  0.22, r: 0.037, len: 0.18 }
				];
				segs.forEach((sg, idx) => {
					const mat = idx === segs.length - 1 ? tipMat : tailMat;
					const m = new THREE.Mesh(new THREE.CylinderGeometry(sg.r * 0.92, sg.r, sg.len, 10), mat);
					m.position.set(0, sg.y, sg.z);
					m.rotation.x = sg.rx;
					tailRoot.add(m);
					const joint = new THREE.Mesh(new THREE.SphereGeometry(sg.r * 0.95, 10, 8), mat);
					joint.position.set(0, sg.y - Math.cos(sg.rx) * sg.len * 0.48, sg.z - Math.sin(sg.rx) * sg.len * 0.48);
					tailRoot.add(joint);
				});
				const tip = new THREE.Mesh(new THREE.SphereGeometry(0.042, 10, 8), tipMat);
				tip.position.set(0, 0.56, -0.68);
				tailRoot.add(tip);
				tailAnchor.add(tailRoot);
				animParts.push({ type: "tail", node: tailRoot });
				spkmodSkinSanitizeObject(tailAnchor);
				pelvis.add(tailAnchor);
				attachments.push({ parent: pelvis, node: tailAnchor });
			}
		}
	} else if (builder === "santa" && head) {
		const anchor = spkmodSkinCreateHeadAnchor(avatarRoot, head, reviveHat);
		if (anchor) {
			const redMat = toon(0xdc2626);
			const furMat = toon(0xffffff);
			const hat = new THREE.Group();
			hat.position.set(0, -0.24, -0.01);
			hat.scale.setScalar(1.35);
			// Big plush white fur brim hugging snugly around Speaki's dome
			const brim = new THREE.Mesh(new THREE.TorusGeometry(0.41, 0.105, 12, 26), furMat);
			brim.rotation.x = Math.PI / 2;
			brim.position.y = 0.03;
			hat.add(brim);
			// Full tapered Santa hat crown + smooth rounded fold joint
			const lowerBody = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.41, 0.38, 20), redMat);
			lowerBody.position.set(0, 0.22, -0.02);
			lowerBody.rotation.x = -0.12;
			hat.add(lowerBody);
			const bendJoint = new THREE.Mesh(new THREE.SphereGeometry(0.23, 16, 12), redMat);
			bendJoint.position.set(0.02, 0.40, -0.05);
			hat.add(bendJoint);
			// Big floppy drooping tip + chunky fluffy pom-pom
			const droopTip = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.46, 16), redMat);
			droopTip.position.set(0.24, 0.35, -0.07);
			droopTip.rotation.z = -1.85;
			droopTip.rotation.x = -0.18;
			hat.add(droopTip);
			const pom = new THREE.Mesh(new THREE.SphereGeometry(0.125, 14, 12), furMat);
			pom.position.set(0.47, 0.27, -0.11);
			hat.add(pom);
			anchor.add(hat);
			spkmodSkinSanitizeObject(anchor);
			head.add(anchor);
			attachments.push({ parent: head, node: anchor });
		}
		if (spine) {
			const scarfAnchor = spkmodSkinCreateBodyAnchor(avatarRoot, spine, "spkmod_skin_santa_scarf", new THREE.Vector3(0, 0.16, 0.02));
			if (scarfAnchor) {
				const scarfMat = toon(0xb91c1c);
				const trimMat = toon(0xffffff);
				const wrap = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.055, 8, 18), scarfMat);
				wrap.rotation.x = Math.PI / 2;
				scarfAnchor.add(wrap);
				const tail = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.24, 0.035), scarfMat);
				tail.position.set(0.08, -0.11, 0.17);
				tail.rotation.z = -0.15;
				scarfAnchor.add(tail);
				const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.105, 0.04, 0.04), trimMat);
				stripe.position.set(0.095, -0.20, 0.17);
				stripe.rotation.z = -0.15;
				scarfAnchor.add(stripe);
				spkmodSkinSanitizeObject(scarfAnchor);
				spine.add(scarfAnchor);
				attachments.push({ parent: spine, node: scarfAnchor });
			}
		}
	} else if (builder === "wizard" && head) {
		const anchor = spkmodSkinCreateHeadAnchor(avatarRoot, head, reviveHat);
		if (anchor) {
			const robeMat = toon(0x312e81);
			const bandMat = toon(0xfacc15, { emissive: 0xca8a04, emissiveIntensity: 0.35 });
			const starMat = toon(0xfef08a, { emissive: 0xfacc15, emissiveIntensity: 0.8 });
			const hat = new THREE.Group();
			hat.position.set(0, -0.05, 0);
			const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.48, 0.03, 24), robeMat);
			brim.position.y = 0.02;
			hat.add(brim);
			const band = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.26, 0.075, 20), bandMat);
			band.position.y = 0.07;
			hat.add(band);
			const cone1 = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.44, 18), robeMat);
			cone1.position.set(0, 0.29, -0.02);
			cone1.rotation.x = -0.15;
			hat.add(cone1);
			const tip = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.26, 12), robeMat);
			tip.position.set(0.07, 0.50, -0.11);
			tip.rotation.x = -0.7;
			tip.rotation.z = -0.35;
			hat.add(tip);
			const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.065, 0), starMat);
			star.position.set(0, 0.18, 0.22);
			hat.add(star);
			animParts.push({ type: "spinY", node: star });
			anchor.add(hat);
			spkmodSkinSanitizeObject(anchor);
			head.add(anchor);
			attachments.push({ parent: head, node: anchor });
		}
	} else if (builder === "tactical") {
		if (head) {
			const anchor = spkmodSkinCreateHeadAnchor(avatarRoot, head, reviveHat);
			if (anchor) {
				const beretMat = toon(0x3f6212);
				const trimMat = toon(0x1e293b);
				const badgeMat = toon(0xfacc15, { emissive: 0xca8a04, emissiveIntensity: 0.3 });
				const beret = new THREE.Group();
				beret.position.set(0, -0.06, 0);
				const band = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.26, 0.055, 20), trimMat);
				band.position.y = 0.03;
				beret.add(band);
				const cap = new THREE.Mesh(new THREE.SphereGeometry(0.29, 18, 12), beretMat);
				cap.scale.set(1.12, 0.44, 1.06);
				cap.position.set(0.05, 0.11, -0.01);
				cap.rotation.z = -0.18;
				beret.add(cap);
				const badge = new THREE.Mesh(new THREE.OctahedronGeometry(0.045, 0), badgeMat);
				badge.position.set(-0.08, 0.10, 0.24);
				beret.add(badge);
				anchor.add(beret);
				spkmodSkinSanitizeObject(anchor);
				head.add(anchor);
				attachments.push({ parent: head, node: anchor });
			}
		}
		const handBone = rightHand || leftHand;
		if (handBone) {
			await attachSpeakovGun(handBone, "spkmod_skin_tactical_rifle", "/models/speakov/weapon-rifle.glb", "weapon-rifle-grip-socket", handBone === leftHand);
			if (shouldAbort?.()) return { attachments, animParts };
		}
	} else if (builder === "devil") {
		if (head) {
			const anchor = spkmodSkinCreateHeadAnchor(avatarRoot, head, reviveHat);
			if (anchor) {
				const hornMat = toon(0x991b1b, { emissive: 0x450a0a, emissiveIntensity: 0.35 });
				for (const side of [-1, 1]) {
					const hGroup = new THREE.Group();
					hGroup.position.set(side * 0.19, -0.02, 0.05);
					hGroup.rotation.z = -side * 0.42;
					hGroup.rotation.x = 0.22;
					const base = new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.20, 10), hornMat);
					base.position.y = 0.08;
					hGroup.add(base);
					const tip = new THREE.Mesh(new THREE.ConeGeometry(0.042, 0.16, 10), hornMat);
					tip.position.set(-side * 0.04, 0.21, -0.03);
					tip.rotation.z = side * 0.55;
					tip.rotation.x = -0.35;
					hGroup.add(tip);
					anchor.add(hGroup);
				}
				spkmodSkinSanitizeObject(anchor);
				head.add(anchor);
				attachments.push({ parent: head, node: anchor });
			}
		}
		if (head || spine) {
			const back = spkmodSkinCreateBackAnchor(avatarRoot, skeletonBones, "spkmod_skin_devil_wings", new THREE.Vector3(0, 0.08, -0.70));
			const wingAnchor = back?.anchor;
			if (wingAnchor) {
				const memMat = toon(0x18181b, { side: THREE.DoubleSide });
				const boneMat = toon(0x991b1b);
				for (const side of [-1, 1]) {
					const wing = new THREE.Group();
					wing.position.set(side * 0.16, 0.06, 0);
					const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.024, 0.62, 8), boneMat);
					strut.position.set(side * 0.28, 0.18, -0.05);
					strut.rotation.z = -side * 1.05;
					wing.add(strut);
					const upper = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.30, 0.02), memMat);
					upper.position.set(side * 0.34, 0.10, -0.06);
					upper.rotation.z = side * 0.28;
					upper.rotation.y = side * 0.22;
					wing.add(upper);
					const lower = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.20, 0.02), memMat);
					lower.position.set(side * 0.28, -0.08, -0.05);
					lower.rotation.z = -side * 0.18;
					lower.rotation.y = side * 0.22;
					wing.add(lower);
					wingAnchor.add(wing);
					animParts.push({ type: "wing", node: wing, side });
				}
				spkmodSkinSanitizeObject(wingAnchor);
				back.parentBone.add(wingAnchor);
				attachments.push({ parent: back.parentBone, node: wingAnchor });
			}
		}
	} else if (builder === "angel") {
		if (head) {
			const anchor = spkmodSkinCreateHeadAnchor(avatarRoot, head, reviveHat);
			if (anchor) {
				const haloMat = toon(0xfef08a, { emissive: 0xfacc15, emissiveIntensity: 0.9 });
				const halo = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.032, 12, 28), haloMat);
				halo.rotation.x = Math.PI / 2;
				halo.position.y = 0.24;
				anchor.add(halo);
				animParts.push({ type: "floatY", node: halo, baseY: 0.24 });
				spkmodSkinSanitizeObject(anchor);
				head.add(anchor);
				attachments.push({ parent: head, node: anchor });
			}
		}
		if (head || spine) {
			const back = spkmodSkinCreateBackAnchor(avatarRoot, skeletonBones, "spkmod_skin_angel_wings", new THREE.Vector3(0, 0.10, -0.70));
			const wingAnchor = back?.anchor;
			if (wingAnchor) {
				const featherMat = toon(0xffffff, { emissive: 0xe0f2fe, emissiveIntensity: 0.24 });
				const goldMat = toon(0xfde047, { emissive: 0xfacc15, emissiveIntensity: 0.35 });
				for (const side of [-1, 1]) {
					const wing = new THREE.Group();
					wing.position.set(side * 0.16, 0.06, 0);
					const feathers = [
						{ x: 0.32, y: 0.22, w: 0.62, h: 0.15, rz: 0.44 },
						{ x: 0.38, y: 0.06, w: 0.68, h: 0.14, rz: 0.14 },
						{ x: 0.32, y: -0.09, w: 0.54, h: 0.13, rz: -0.16 },
						{ x: 0.24, y: -0.22, w: 0.38, h: 0.11, rz: -0.38 }
					];
					for (const f of feathers) {
						const mesh = new THREE.Mesh(new THREE.BoxGeometry(f.w, f.h, 0.032), featherMat);
						mesh.position.set(side * f.x, f.y, -0.05);
						mesh.rotation.z = side * f.rz;
						mesh.rotation.y = side * 0.22;
						wing.add(mesh);
					}
					const clasp = new THREE.Mesh(new THREE.SphereGeometry(0.062, 10, 8), goldMat);
					clasp.position.set(side * 0.05, 0.06, -0.02);
					wing.add(clasp);
					wingAnchor.add(wing);
					animParts.push({ type: "wing", node: wing, side });
				}
				spkmodSkinSanitizeObject(wingAnchor);
				back.parentBone.add(wingAnchor);
				attachments.push({ parent: back.parentBone, node: wingAnchor });
			}
		}
	} else if (builder === "royal") {
		if (head) {
			const anchor = spkmodSkinCreateHeadAnchor(avatarRoot, head, reviveHat);
			if (anchor) {
				const goldMat = toon(0xffd700, { emissive: 0xb45309, emissiveIntensity: 0.42 });
				const velvetMat = toon(0x7e22ce);
				const gemColors = [0xef4444, 0x38bdf8, 0x22c55e, 0xf472b6];
				const crown = new THREE.Group();
				crown.position.set(0, -0.04, 0);
				const base = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.20, 0.11, 20), goldMat);
				base.position.y = 0.06;
				crown.add(base);
				const cushion = new THREE.Mesh(new THREE.SphereGeometry(0.19, 14, 10), velvetMat);
				cushion.scale.set(1.0, 0.65, 1.0);
				cushion.position.y = 0.12;
				crown.add(cushion);
				for (let i = 0; i < 6; i++) {
					const ang = (Math.PI * 2 * i) / 6;
					const spike = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.14, 4), goldMat);
					spike.position.set(Math.cos(ang) * 0.21, 0.17, Math.sin(ang) * 0.21);
					crown.add(spike);
					const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.032, 0), toon(gemColors[i % gemColors.length], { emissive: gemColors[i % gemColors.length], emissiveIntensity: 0.55 }));
					gem.position.set(Math.cos(ang) * 0.23, 0.065, Math.sin(ang) * 0.23);
					crown.add(gem);
				}
				const orb = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), goldMat);
				orb.position.y = 0.26;
				crown.add(orb);
				anchor.add(crown);
				spkmodSkinSanitizeObject(anchor);
				head.add(anchor);
				attachments.push({ parent: head, node: anchor });
			}
		}
		if (head || spine) {
			const back = spkmodSkinCreateBackAnchor(avatarRoot, skeletonBones, "spkmod_skin_royal_cape", new THREE.Vector3(0, 0.14, -0.72));
			const capeAnchor = back?.anchor;
			if (capeAnchor) {
				const capeMat = toon(0xb91c1c, { side: THREE.DoubleSide });
				const pleatMat = toon(0x991b1b);
				const liningMat = toon(0x7f1d1d, { side: THREE.DoubleSide });
				const furMat = toon(0xf8fafc);
				const spotMat = toon(0x111827);
				const goldMat = toon(0xffd700, { emissive: 0xb45309, emissiveIntensity: 0.42, side: THREE.DoubleSide });
				const gemMat = toon(0x38bdf8, { emissive: 0x0284c7, emissiveIntensity: 0.65 });
				const rubyMat = toon(0xef4444, { emissive: 0xb91c1c, emissiveIntensity: 0.60 });

				// Sweeping volumetric Lv.100 royal monarch mantle concentric with Speaki's veil, with sculpted pleats, plush ermine fur & gold crest
				const capeGroup = new THREE.Group();
				const arcHalf = 0.85;
				const arcStart = Math.PI - arcHalf;
				const arcLen = arcHalf * 2;
				const cylZ = 0.66;
				const rTop = 0.68;
				const rBot = 1.12;
				const capeH = 0.74;
				const capeCenterY = -0.39;
				const flareTilt = Math.atan2(rBot - rTop, capeH);

				// Outer royal crimson velvet shell + recessed inner lining for thick fabric volume
				const mantle = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, capeH, 24, 1, true, arcStart, arcLen), capeMat);
				mantle.position.set(0, capeCenterY, cylZ);
				capeGroup.add(mantle);

				const lining = new THREE.Mesh(new THREE.CylinderGeometry(rTop - 0.025, rBot - 0.03, capeH - 0.02, 20, 1, true, arcStart + 0.02, arcLen - 0.04), liningMat);
				lining.position.set(0, capeCenterY, cylZ);
				capeGroup.add(lining);

				// 5 sculpted 3D drapery folds catching toon light along the sweeping back
				for (const aOff of [-0.60, -0.30, 0, 0.30, 0.60]) {
					const ang = Math.PI + aOff;
					const rMid = (rTop + rBot) * 0.5 + 0.012;
					const fold = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.105, capeH + 0.02, 10), aOff === 0 ? capeMat : pleatMat);
					const pivot = new THREE.Group();
					pivot.position.set(Math.sin(ang) * rMid, capeCenterY, cylZ + Math.cos(ang) * rMid);
					pivot.rotation.y = aOff;
					fold.rotation.x = flareTilt;
					pivot.add(fold);
					capeGroup.add(pivot);
				}

				// Gleaming gold brocade side borders + lower embroidered border band
				for (const side of [-1, 1]) {
					const ang = Math.PI + side * (arcHalf - 0.02);
					const rMid = (rTop + rBot) * 0.5 + 0.015;
					const edgePivot = new THREE.Group();
					edgePivot.position.set(Math.sin(ang) * rMid, capeCenterY, cylZ + Math.cos(ang) * rMid);
					edgePivot.rotation.y = side * (arcHalf - 0.02);
					const border = new THREE.Mesh(new THREE.BoxGeometry(0.052, capeH + 0.08, 0.042), goldMat);
					border.rotation.x = flareTilt;
					edgePivot.add(border);
					capeGroup.add(edgePivot);
				}

				const goldTrim = new THREE.Mesh(new THREE.CylinderGeometry(rBot - 0.088, rBot - 0.036, 0.068, 24, 1, true, arcStart, arcLen), goldMat);
				goldTrim.position.set(0, -0.66, cylZ);
				capeGroup.add(goldTrim);

				// Plush 3D snow-white ermine fur collar snug against the upper veil with black ermine spots & golden shoulder brooches
				const topCount = 11;
				for (let i = 0; i < topCount; i++) {
					const t = i / (topCount - 1);
					const aOff = -arcHalf + t * arcLen;
					const ang = Math.PI + aOff;
					const px = Math.sin(ang) * (rTop + 0.015);
					const pz = cylZ + Math.cos(ang) * (rTop + 0.015);
					const puff = new THREE.Mesh(new THREE.SphereGeometry(0.095, 10, 8), furMat);
					puff.scale.set(1.14, 0.88, 1.0);
					puff.position.set(px, 0.0, pz);
					capeGroup.add(puff);
					if (i > 0 && i < topCount - 1 && i % 2 === 1) {
						const spot = new THREE.Mesh(new THREE.SphereGeometry(0.022, 6, 6), spotMat);
						spot.scale.set(0.8, 1.5, 0.7);
						spot.position.set(Math.sin(ang) * (rTop + 0.105), -0.01, cylZ + Math.cos(ang) * (rTop + 0.105));
						capeGroup.add(spot);
					}
				}
				for (const side of [-1, 1]) {
					const ang = Math.PI + side * (arcHalf - 0.05);
					const bx = Math.sin(ang) * (rTop + 0.08);
					const bz = cylZ + Math.cos(ang) * (rTop + 0.08);
					const brooch = new THREE.Group();
					brooch.position.set(bx, 0.01, bz);
					brooch.rotation.y = side * (arcHalf - 0.05);
					const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.072, 0.028, 12), goldMat);
					plate.rotation.x = Math.PI / 2;
					brooch.add(plate);
					const jewel = new THREE.Mesh(new THREE.OctahedronGeometry(0.038, 0), rubyMat);
					jewel.position.z = -0.02;
					brooch.add(jewel);
					capeGroup.add(brooch);
				}

				// Plush 3D snow-white ermine fur bottom hem with royal black ermine spots
				const botCount = 13;
				for (let i = 0; i < botCount; i++) {
					const t = i / (botCount - 1);
					const aOff = -arcHalf + t * arcLen;
					const ang = Math.PI + aOff;
					const puff = new THREE.Mesh(new THREE.SphereGeometry(0.088, 10, 8), furMat);
					puff.scale.set(1.18, 0.85, 1.0);
					puff.position.set(Math.sin(ang) * (rBot + 0.02), -0.75, cylZ + Math.cos(ang) * (rBot + 0.02));
					capeGroup.add(puff);
					if (i % 2 === 0) {
						const spot = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.052, 0.024), spotMat);
						spot.position.set(Math.sin(ang) * (rBot + 0.105), -0.75, cylZ + Math.cos(ang) * (rBot + 0.105));
						capeGroup.add(spot);
					}
				}

				// Ornate golden royal crown emblem mounted proudly on the center back of the cape
				const crest = new THREE.Group();
				const crestR = (rTop + rBot) * 0.5 + 0.10;
				crest.position.set(0, -0.35, cylZ - crestR);
				crest.rotation.x = flareTilt;
				const shield = new THREE.Mesh(new THREE.OctahedronGeometry(0.145, 0), goldMat);
				shield.scale.set(1.0, 1.25, 0.22);
				crest.add(shield);
				const centerGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.064, 0), gemMat);
				centerGem.position.set(0, -0.01, -0.032);
				centerGem.scale.set(1.0, 1.2, 0.5);
				crest.add(centerGem);
				for (const sx of [-0.088, 0, 0.088]) {
					const prong = new THREE.Mesh(new THREE.ConeGeometry(0.032, sx === 0 ? 0.115 : 0.088, 4), goldMat);
					prong.position.set(sx, sx === 0 ? 0.165 : 0.142, -0.01);
					crest.add(prong);
				}
				capeGroup.add(crest);

				capeAnchor.add(capeGroup);
				animParts.push({ type: "cape", node: capeGroup, baseRotX: 0.08 });
				spkmodSkinSanitizeObject(capeAnchor);
				back.parentBone.add(capeAnchor);
				attachments.push({ parent: back.parentBone, node: capeAnchor });
			}
		}
	} else if (builder === "burger" && head) {
		const anchor = spkmodSkinCreateHeadAnchor(avatarRoot, head, reviveHat);
		if (anchor) {
			const redMat = toon(0xdc2626);
			const goldMat = toon(0xfacc15);
			const visor = new THREE.Group();
			visor.position.set(0, -0.07, 0);
			const capBand = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.28, 0.08, 20), redMat);
			capBand.position.y = 0.03;
			visor.add(capBand);
			const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.29, 0.022, 18, 1, false, -Math.PI * 0.38, Math.PI * 0.76), goldMat);
			brim.position.set(0, 0.005, 0.14);
			visor.add(brim);

			const gltf = await spkmodSkinLoadGlb("/models/burger_shop/burger-shop-food.glb");
			if (!await spkmodWaitForSkinBuildTurn(() => !!shouldAbort?.())) return { attachments, animParts };
			let addedGlb = false;
			if (gltf && gltf.scene) {
				const srcNode = gltf.scene.getObjectByName("Burger_Deluxe") || gltf.scene.getObjectByName("Burger_Basic");
				if (srcNode) {
					const burger = srcNode.clone(true);
					spkmodSkinMarkSharedGlb(burger);
					burger.position.set(0, 0, 0);
					burger.updateMatrixWorld(true);
					const b1 = new THREE.Box3().setFromObject(burger);
					const sz = b1.getSize(new THREE.Vector3());
					const maxXZ = Math.max(sz.x, sz.z) || 1;
					burger.scale.setScalar(0.52 / maxXZ);
					burger.updateMatrixWorld(true);
					const b2 = new THREE.Box3().setFromObject(burger);
					const c = b2.getCenter(new THREE.Vector3());
					burger.position.set(-c.x, -b2.min.y + 0.06, -c.z);
					visor.add(burger);
					addedGlb = true;
				}
			}
			if (!addedGlb) {
				const bunMat = toon(0xd97706);
				const pattyMat = toon(0x5c2d16);
				const cheeseMat = toon(0xfacc15);
				const lettuceMat = toon(0x22c55e);
				const botBun = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.20, 0.07, 16), bunMat);
				botBun.position.y = 0.10;
				const patty = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.23, 0.06, 16), pattyMat);
				patty.position.y = 0.16;
				const cheese = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.025, 0.38), cheeseMat);
				cheese.position.y = 0.20;
				cheese.rotation.y = Math.PI / 4;
				const lettuce = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.22, 0.035, 14), lettuceMat);
				lettuce.position.y = 0.23;
				const topBun = new THREE.Mesh(new THREE.SphereGeometry(0.22, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), bunMat);
				topBun.position.y = 0.24;
				visor.add(botBun, patty, cheese, lettuce, topBun);
			}
			anchor.add(visor);
			spkmodSkinSanitizeObject(anchor);
			head.add(anchor);
			attachments.push({ parent: head, node: anchor });
		}
	} else if (builder === "bunny") {
		if (head) {
			const anchor = spkmodSkinCreateHeadAnchor(avatarRoot, head, reviveHat);
			if (anchor) {
				const furMat = toon(0xf8fafc);
				const innerMat = toon(0xf9a8d4);
				const bandMat = toon(0xf472b6);
				const headband = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.028, 8, 22, Math.PI), bandMat);
				headband.position.set(0, -0.32, 0.02);
				anchor.add(headband);
				for (const side of [-1, 1]) {
					const earPivot = new THREE.Group();
					earPivot.position.set(side * 0.14, -0.02, 0.02);
					const baseRotZ = -side * 0.16;
					earPivot.rotation.z = baseRotZ;
					const outer = new THREE.Mesh(new THREE.SphereGeometry(0.085, 12, 12), furMat);
					outer.scale.set(0.85, 3.1, 0.48);
					outer.position.y = 0.25;
					earPivot.add(outer);
					const inner = new THREE.Mesh(new THREE.SphereGeometry(0.056, 10, 10), innerMat);
					inner.scale.set(0.72, 2.5, 0.32);
					inner.position.set(0, 0.23, 0.032);
					earPivot.add(inner);
					anchor.add(earPivot);
					animParts.push({ type: "earWiggle", node: earPivot, side, baseRotZ });
				}
				spkmodSkinSanitizeObject(anchor);
				head.add(anchor);
				attachments.push({ parent: head, node: anchor });
			}
		}
		if (pelvis) {
			// Anchored directly to lower back so cottontail stays attached at every Wide Body tier
			const tailAnchor = spkmodSkinCreateBodyAnchor(avatarRoot, pelvis, "spkmod_skin_bunny_tail", new THREE.Vector3(0, -0.15, -0.22));
			if (tailAnchor) {
				const furMat = toon(0xffffff);
				const base = new THREE.Mesh(new THREE.SphereGeometry(0.125, 12, 10), furMat);
				base.position.set(0, 0, -0.10);
				tailAnchor.add(base);
				const pom = new THREE.Mesh(new THREE.SphereGeometry(0.155, 14, 12), furMat);
				pom.position.set(0, 0.02, -0.26);
				tailAnchor.add(pom);
				spkmodSkinSanitizeObject(tailAnchor);
				pelvis.add(tailAnchor);
				attachments.push({ parent: pelvis, node: tailAnchor });
			}
		}
	} else if (builder === "pirate" && head) {
		const anchor = spkmodSkinCreateHeadAnchor(avatarRoot, head, reviveHat);
		if (anchor) {
			const blackMat = toon(0x18181b);
			const goldMat = toon(0xfacc15, { emissive: 0x854d0e, emissiveIntensity: 0.3 });
			const redMat = toon(0xdc2626);
			const skullMat = toon(0xf8fafc);
			const hat = new THREE.Group();
			hat.position.set(0, -0.06, 0);
			// Crown dome
			const dome = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.27, 0.22, 16), blackMat);
			dome.position.y = 0.11;
			hat.add(dome);
			// Tricorne upturned brim flaps (front, left, right)
			const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.42, 0.045, 3), blackMat);
			brim.position.y = 0.06;
			brim.rotation.y = Math.PI / 3;
			hat.add(brim);
			const goldEdge = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.022, 8, 3), goldMat);
			goldEdge.rotation.x = Math.PI / 2;
			goldEdge.rotation.z = Math.PI / 6;
			goldEdge.position.y = 0.085;
			hat.add(goldEdge);
			// Front upright pirate fold + skull emblem
			const frontShield = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.24, 0.045), blackMat);
			frontShield.position.set(0, 0.16, 0.23);
			frontShield.rotation.x = -0.18;
			hat.add(frontShield);
			const skull = new THREE.Mesh(new THREE.SphereGeometry(0.065, 10, 8), skullMat);
			skull.position.set(0, 0.18, 0.27);
			hat.add(skull);
			for (const s of [-1, 1]) {
				const bone = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.022, 0.022), skullMat);
				bone.position.set(0, 0.11, 0.27);
				bone.rotation.z = s * 0.55;
				hat.add(bone);
			}
			// Dramatic red captain plume feather
			const feather = new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.36, 8), redMat);
			feather.position.set(0.24, 0.28, -0.05);
			feather.rotation.z = -0.52;
			feather.rotation.x = -0.25;
			hat.add(feather);
			// Classic black leather pirate eyepatch flush over right eye (hat y = -0.65 -> anchor y = -0.71, z = 0.418)
			const strapMat = toon(0x27272a);
			const patch = new THREE.Mesh(new THREE.CylinderGeometry(0.096, 0.096, 0.016, 16), blackMat);
			patch.rotation.x = Math.PI / 2;
			patch.scale.set(1.06, 1.0, 0.92);
			patch.position.set(-0.145, -0.65, 0.418);
			hat.add(patch);
			const patchRim = new THREE.Mesh(new THREE.TorusGeometry(0.095, 0.011, 6, 16), strapMat);
			patchRim.scale.set(1.06, 0.92, 1.0);
			patchRim.position.set(-0.145, -0.65, 0.422);
			hat.add(patchRim);
			const patchRivet = new THREE.Mesh(new THREE.SphereGeometry(0.014, 8, 6), goldMat);
			patchRivet.position.set(-0.215, -0.625, 0.426);
			hat.add(patchRivet);
			// Flush leather straps tucking cleanly under front bangs & right side hair
			const strapUpper = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.020, 0.014), blackMat);
			strapUpper.position.set(0.00, -0.525, 0.418);
			strapUpper.rotation.z = 0.70;
			hat.add(strapUpper);
			const strapOuter = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.020, 0.014), blackMat);
			strapOuter.position.set(-0.275, -0.625, 0.410);
			strapOuter.rotation.order = "YXZ";
			strapOuter.rotation.y = -0.22;
			strapOuter.rotation.z = -0.24;
			hat.add(strapOuter);
			anchor.add(hat);
			spkmodSkinSanitizeObject(anchor);
			head.add(anchor);
			attachments.push({ parent: head, node: anchor });
		}
	} else if (builder === "gentleman") {
		if (head) {
			const anchor = spkmodSkinCreateHeadAnchor(avatarRoot, head, reviveHat);
			if (anchor) {
				const hatMat = toon(0x18181b);
				const ribbonMat = toon(0xb91c1c);
				const goldMat = toon(0xfacc15, { emissive: 0xa16207, emissiveIntensity: 0.35 });
				const hat = new THREE.Group();
				hat.position.set(0, -0.06, 0);
				const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.40, 0.42, 0.032, 24), hatMat);
				brim.position.y = 0.02;
				hat.add(brim);
				const ribbon = new THREE.Mesh(new THREE.CylinderGeometry(0.255, 0.255, 0.075, 22), ribbonMat);
				ribbon.position.y = 0.072;
				hat.add(ribbon);
				const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.065, 0.03), goldMat);
				buckle.position.set(0, 0.072, 0.25);
				hat.add(buckle);
				const tower = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.245, 0.40, 22), hatMat);
				tower.position.y = 0.29;
				hat.add(tower);
				// Monocle aligned over chibi eye (anchor y = -0.71, hat y = -0.06 -> -0.65)
				const monocle = new THREE.Mesh(new THREE.TorusGeometry(0.095, 0.014, 8, 20), goldMat);
				monocle.position.set(0.145, -0.65, 0.48);
				hat.add(monocle);
				const glass = new THREE.Mesh(new THREE.CircleGeometry(0.088, 16), toon(0xbae6fd, { transparent: true, opacity: 0.35, side: THREE.DoubleSide }));
				glass.position.set(0.145, -0.65, 0.478);
				hat.add(glass);
				anchor.add(hat);
				spkmodSkinSanitizeObject(anchor);
				head.add(anchor);
				attachments.push({ parent: head, node: anchor });
			}
		}
		if (spine) {
			const bowAnchor = spkmodSkinCreateBodyAnchor(avatarRoot, spine, "spkmod_skin_gentleman_bowtie", new THREE.Vector3(0, 0.15, 0.18));
			if (bowAnchor) {
				const redMat = toon(0xdc2626);
				for (const side of [-1, 1]) {
					const wing = new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.11, 4), redMat);
					wing.position.x = side * 0.055;
					wing.rotation.z = side * (Math.PI / 2);
					bowAnchor.add(wing);
				}
				const knot = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 8), redMat);
				bowAnchor.add(knot);
				spkmodSkinSanitizeObject(bowAnchor);
				spine.add(bowAnchor);
				attachments.push({ parent: spine, node: bowAnchor });
			}
		}
	} else if (builder === "pumpkin" && head) {
		const anchor = spkmodSkinCreateHeadAnchor(avatarRoot, head, reviveHat);
		if (anchor) {
			const orangeMat = toon(0xf97316, { emissive: 0x7c2d12, emissiveIntensity: 0.18 });
			const stemMat = toon(0x4d7c0f);
			const glowMat = toon(0xfef08a, { emissive: 0xfacc15, emissiveIntensity: 1.0 });
			const mask = new THREE.Group();
			mask.position.set(0, -0.57, 0.04);
			const r = 0.62;
			const geom = new THREE.SphereGeometry(r, 24, 16);
			const pos = geom.attributes.position;
			for (let i = 0; i < pos.count; i++) {
				const vx = pos.getX(i), vz = pos.getZ(i);
				const rib = 1 + 0.08 * Math.cos(Math.atan2(vz, vx) * 10);
				pos.setX(i, vx * rib);
				pos.setZ(i, vz * rib);
			}
			pos.needsUpdate = true;
			geom.computeVertexNormals();
			const body = new THREE.Mesh(geom, orangeMat);
			body.scale.set(1.06, 1.04, 1.06);
			mask.add(body);
			const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.10, 0.24, 7), stemMat);
			stem.position.set(0.02, 0.70, 0);
			stem.rotation.z = -0.22;
			mask.add(stem);
			// Glowing carved triangle eyes (proud of pumpkin rib crests)
			for (const side of [-1, 1]) {
				const eye = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.14, 3), glowMat);
				eye.position.set(side * 0.21, 0.06, 0.675);
				eye.rotation.x = Math.PI / 2;
				eye.rotation.z = side * 0.15;
				mask.add(eye);
			}
			// Glowing carved jagged grin curving across the front surface
			for (let i = -2; i <= 2; i++) {
				const tooth = new THREE.Mesh(new THREE.BoxGeometry(0.09, i % 2 === 0 ? 0.085 : 0.055, 0.07), glowMat);
				tooth.position.set(i * 0.086, -0.16 + Math.abs(i) * 0.025, 0.68 - Math.abs(i) * 0.025);
				mask.add(tooth);
			}
			anchor.add(mask);
			spkmodSkinSanitizeObject(anchor);
			head.add(anchor);
			attachments.push({ parent: head, node: anchor });
		}
	} else if (builder === "vip" && head) {
		const anchor = spkmodSkinCreateHeadAnchor(avatarRoot, head, reviveHat);
		if (anchor) {
			const lensMat = toon(0x09090b, { emissive: 0x1e293b, emissiveIntensity: 0.4 });
			const frameMat = toon(0xfacc15, { emissive: 0xb45309, emissiveIntensity: 0.4 });
			const shades = new THREE.Group();
			// Calibrated to Speaki's chibi eye line (y = -0.71 below crown, z = +0.48 cleanly ahead of bangs/face)
			shades.position.set(0, -0.71, 0.48);
			for (const side of [-1, 1]) {
				const lens = new THREE.Mesh(new THREE.BoxGeometry(0.215, 0.145, 0.025), lensMat);
				lens.position.set(side * 0.145, 0, 0);
				shades.add(lens);
				const rim = new THREE.Mesh(new THREE.BoxGeometry(0.235, 0.024, 0.032), frameMat);
				rim.position.set(side * 0.145, 0.078, 0);
				shades.add(rim);
				const temple = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.026, 0.44), frameMat);
				temple.position.set(side * 0.268, 0.045, -0.22);
				shades.add(temple);
			}
			const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.026, 0.032), frameMat);
			bridge.position.set(0, 0.045, 0);
			shades.add(bridge);
			anchor.add(shades);
			// Hovering mini golden VIP star crown on top
			const vipStar = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), toon(0xfef08a, { emissive: 0xfacc15, emissiveIntensity: 0.9 }));
			vipStar.position.set(0, 0.16, 0);
			anchor.add(vipStar);
			animParts.push({ type: "floatY", node: vipStar, baseY: 0.16 });
			animParts.push({ type: "spinY", node: vipStar });
			spkmodSkinSanitizeObject(anchor);
			head.add(anchor);
			attachments.push({ parent: head, node: anchor });
		}
	} else if (builder === "knight") {
		if (head) {
			const anchor = spkmodSkinCreateHeadAnchor(avatarRoot, head, reviveHat);
			if (anchor) {
				const steelMat = toon(0xcbd5e1, { emissive: 0x334155, emissiveIntensity: 0.2 });
				const goldMat = toon(0xfacc15, { emissive: 0xa16207, emissiveIntensity: 0.35 });
				const plumeMat = toon(0x2563eb);
				const helm = new THREE.Group();
				helm.position.set(0, -0.08, 0);
				const dome = new THREE.Mesh(new THREE.SphereGeometry(0.32, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.62), steelMat);
				dome.position.y = 0.02;
				helm.add(dome);
				const brow = new THREE.Mesh(new THREE.TorusGeometry(0.31, 0.032, 8, 22), goldMat);
				brow.rotation.x = Math.PI / 2;
				brow.position.y = 0.04;
				helm.add(brow);
				const crestBase = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.14, 0.34), goldMat);
				crestBase.position.set(0, 0.32, -0.02);
				helm.add(crestBase);
				// Flowing knight plume
				for (let i = 0; i < 4; i++) {
					const tuft = new THREE.Mesh(new THREE.SphereGeometry(0.085 - i * 0.01, 10, 8), plumeMat);
					tuft.position.set(0, 0.42 - i * 0.05, -0.04 - i * 0.11);
					helm.add(tuft);
				}
				anchor.add(helm);
				spkmodSkinSanitizeObject(anchor);
				head.add(anchor);
				attachments.push({ parent: head, node: anchor });
			}
		}
		if (leftHand || spine) {
			const steelMat = toon(0xe2e8f0);
			const blueMat = toon(0x1d4ed8);
			const goldMat = toon(0xfacc15, { emissive: 0xa16207, emissiveIntensity: 0.3 });
			const strapMat = toon(0x451a03);
			const shield = new THREE.Group();
			const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.21, 0.05, 6), blueMat);
			plate.rotation.x = Math.PI / 2;
			shield.add(plate);
			const rim = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.03, 8, 6), steelMat);
			rim.rotation.z = Math.PI / 6;
			shield.add(rim);
			const crossV = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.35, 0.068), goldMat);
			const crossH = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.055, 0.068), goldMat);
			crossH.position.y = 0.04;
			shield.add(crossV, crossH);
			const grip = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.14, 0.04), strapMat);
			grip.position.set(0, 0, -0.04);
			shield.add(grip);

			if (leftHand) {
				// Attach Paladin Shield to left hand (outward-left & angled 30deg forward so emblem is clearly visible!)
				avatarRoot.updateMatrixWorld(true);
				const holder = new THREE.Group();
				holder.name = "spkmod_skin_knight_shield";
				holder.scale.setScalar(spkmodSkinGetBoneToMeterScale(avatarRoot, leftHand, head, reviveHat));
				// In L_Hand space (+X=down, -Y=outward left, -Z=forward): top->-X(up), front->outward+20deg fwd
				shield.quaternion.set(0.5792, -0.5792, 0.4056, 0.4056);
				shield.position.set(0.03, -0.17, -0.11);
				holder.add(shield);
				spkmodSkinSanitizeObject(holder);
				holder.userData.spkmodSkinHandProp = true;
				leftHand.add(holder);
				attachments.push({ parent: leftHand, node: holder });
			} else if (head || spine) {
				const back = spkmodSkinCreateBackAnchor(avatarRoot, skeletonBones, "spkmod_skin_knight_shield", new THREE.Vector3(0, 0.02, -0.48));
				const backAnchor = back?.anchor;
				if (backAnchor) {
					backAnchor.add(shield);
					spkmodSkinSanitizeObject(backAnchor);
					back.parentBone.add(backAnchor);
					attachments.push({ parent: back.parentBone, node: backAnchor });
				}
			}
		}
	} else if (builder === "fairy") {
		if (head) {
			const anchor = spkmodSkinCreateHeadAnchor(avatarRoot, head, reviveHat);
			if (anchor) {
				const stemMat = toon(0x06b6d4);
				const orbMat = toon(0xf0abfc, { emissive: 0xe879f9, emissiveIntensity: 0.9 });
				const crown = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.022, 8, 22), toon(0x34d399));
				crown.rotation.x = Math.PI / 2;
				crown.position.y = -0.02;
				anchor.add(crown);
				for (const side of [-1, 1]) {
					const ant = new THREE.Group();
					ant.position.set(side * 0.13, 0, 0.06);
					const baseRotZ = -side * 0.32;
					ant.rotation.z = baseRotZ;
					ant.rotation.x = 0.25;
					const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.018, 0.26, 8), stemMat);
					stalk.position.y = 0.13;
					ant.add(stalk);
					const tip = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), orbMat);
					tip.position.y = 0.27;
					ant.add(tip);
					anchor.add(ant);
					animParts.push({ type: "earWiggle", node: ant, side, baseRotZ });
				}
				spkmodSkinSanitizeObject(anchor);
				head.add(anchor);
				attachments.push({ parent: head, node: anchor });
			}
		}
		if (head || spine) {
			const back = spkmodSkinCreateBackAnchor(avatarRoot, skeletonBones, "spkmod_skin_fairy_wings", new THREE.Vector3(0, 0.08, -0.70));
			const wingAnchor = back?.anchor;
			if (wingAnchor) {
				const upperMat = toon(0x38bdf8, { emissive: 0x06b6d4, emissiveIntensity: 0.45, transparent: true, opacity: 0.78, side: THREE.DoubleSide });
				const lowerMat = toon(0xe879f9, { emissive: 0xc026d3, emissiveIntensity: 0.45, transparent: true, opacity: 0.78, side: THREE.DoubleSide });
				const spotMat = toon(0xfef08a, { emissive: 0xfacc15, emissiveIntensity: 0.9 });
				for (const side of [-1, 1]) {
					const wing = new THREE.Group();
					wing.position.set(side * 0.16, 0.06, 0);
					const upper = new THREE.Mesh(new THREE.CircleGeometry(0.38, 16), upperMat);
					upper.scale.set(1.30, 0.88, 1);
					upper.position.set(side * 0.38, 0.18, -0.04);
					upper.rotation.z = side * 0.35;
					upper.rotation.y = side * 0.24;
					wing.add(upper);
					const lower = new THREE.Mesh(new THREE.CircleGeometry(0.26, 14), lowerMat);
					lower.scale.set(1.12, 0.92, 1);
					lower.position.set(side * 0.28, -0.16, -0.04);
					lower.rotation.z = -side * 0.25;
					lower.rotation.y = side * 0.24;
					wing.add(lower);
					const spot = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), spotMat);
					spot.position.set(side * 0.46, 0.22, -0.06);
					wing.add(spot);
					wingAnchor.add(wing);
					animParts.push({ type: "flutter", node: wing, side });
				}
				spkmodSkinSanitizeObject(wingAnchor);
				back.parentBone.add(wingAnchor);
				attachments.push({ parent: back.parentBone, node: wingAnchor });
			}
		}
	} else if (builder === "samurai") {
		if (head) {
			const anchor = spkmodSkinCreateHeadAnchor(avatarRoot, head, reviveHat);
			if (anchor) {
				const armorMat = toon(0x1e1b4b);
				const crimsonMat = toon(0xb91c1c, { side: THREE.DoubleSide });
				const goldMat = toon(0xffd700, { emissive: 0xb45309, emissiveIntensity: 0.45 });
				const kabuto = new THREE.Group();
				kabuto.position.set(0, -0.08, 0);
				// Kabuto dome
				const bowl = new THREE.Mesh(new THREE.SphereGeometry(0.33, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.58), armorMat);
				bowl.position.y = 0.02;
				kabuto.add(bowl);
				// Neck guard flaps (shikoro)
				const guard = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.44, 0.16, 16, 1, true, Math.PI * 0.35, Math.PI * 1.3), crimsonMat);
				guard.position.set(0, -0.02, -0.03);
				kabuto.add(guard);
				// Iconic golden V-crescent kuwagata crest
				for (const side of [-1, 1]) {
					const horn = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.36, 0.022), goldMat);
					horn.position.set(side * 0.16, 0.28, 0.26);
					horn.rotation.z = -side * 0.62;
					kabuto.add(horn);
				}
				const sunDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.025, 14), goldMat);
				sunDisc.rotation.x = Math.PI / 2;
				sunDisc.position.set(0, 0.17, 0.29);
				kabuto.add(sunDisc);
				anchor.add(kabuto);
				spkmodSkinSanitizeObject(anchor);
				head.add(anchor);
				attachments.push({ parent: head, node: anchor });
			}
		}
		if (rightHand) {
			// Drawn gleaming Samurai Katana in right hand (swaps out magic staff)
			avatarRoot.updateMatrixWorld(true);
			const holder = new THREE.Group();
			holder.name = "spkmod_skin_samurai_hand_katana";
			holder.scale.setScalar(spkmodSkinGetBoneToMeterScale(avatarRoot, rightHand, head, reviveHat));

			const hiltMat = toon(0xdc2626);
			const guardMat = toon(0xffd700, { emissive: 0xb45309, emissiveIntensity: 0.4 });
			const bladeMat = toon(0xf1f5f9, { emissive: 0x94a3b8, emissiveIntensity: 0.35 });
			const katana = new THREE.Group();
			const pommel = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.03, 10), guardMat);
			pommel.position.y = -0.10;
			katana.add(pommel);
			const hilt = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.024, 0.20, 8), hiltMat);
			hilt.position.y = 0.0;
			katana.add(hilt);
			const tsuba = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.018, 14), guardMat);
			tsuba.position.y = 0.11;
			katana.add(tsuba);
			const blade = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.72, 0.044), bladeMat);
			blade.position.set(0, 0.48, 0.008);
			katana.add(blade);
			const tip = new THREE.Mesh(new THREE.ConeGeometry(0.024, 0.12, 4), bladeMat);
			tip.position.set(0, 0.89, 0.008);
			tip.scale.set(0.35, 1.0, 0.95);
			katana.add(tip);

			// In R_Hand space: blade tip points forward (+Z), pitched up (~25deg) and slightly outward
			katana.quaternion.set(0.6335, -0.5541, -0.4393, 0.3142);
			katana.position.set(0.03, -0.05, 0.03);
			holder.add(katana);
			spkmodSkinSanitizeObject(holder);
			holder.userData.spkmodSkinHandProp = true;
			holder.userData.spkmodHideInSpeakov = true;
			rightHand.add(holder);
			attachments.push({ parent: rightHand, node: holder });
		}
		if (head || spine) {
			// Crossed back katanas mounted cleanly outside Speaki's veil so both hilts, gold tsubas & scabbards stand out boldly
			const back = spkmodSkinCreateBackAnchor(avatarRoot, skeletonBones, "spkmod_skin_samurai_katanas", new THREE.Vector3(0, 0.06, -0.76));
			const katanaAnchor = back?.anchor;
			if (katanaAnchor) {
				const sheathMat = toon(0x18181b);
				const cordMat = toon(0xb91c1c);
				const hiltMat = toon(0xdc2626);
				const wrapMat = toon(0x1f2937);
				const guardMat = toon(0xffd700, { emissive: 0xb45309, emissiveIntensity: 0.42 });
				const backRack = new THREE.Group();
				backRack.rotation.x = 0.14;

				// Central lacquered harness emblem where the twin katanas cross
				const hubPlate = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.036, 12), cordMat);
				hubPlate.rotation.x = Math.PI / 2;
				hubPlate.position.set(0, 0.0, -0.045);
				backRack.add(hubPlate);
				const hubCrest = new THREE.Mesh(new THREE.OctahedronGeometry(0.068, 0), guardMat);
				hubCrest.scale.set(1.0, 1.0, 0.35);
				hubCrest.position.set(0, 0.0, -0.068);
				backRack.add(hubCrest);

				for (const side of [-1, 1]) {
					const sword = new THREE.Group();
					sword.rotation.z = side * 0.62;
					sword.position.z = side * 0.024;
					// Long lacquered scabbard (saya) with gold end-cap (kojiri), crimson cord wrap (sageo) & gold collar (koiguchi)
					const scabbard = new THREE.Mesh(new THREE.BoxGeometry(0.064, 1.02, 0.044), sheathMat);
					scabbard.position.y = -0.06;
					sword.add(scabbard);
					const endCap = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.065, 0.048), guardMat);
					endCap.position.y = -0.56;
					sword.add(endCap);
					const cordWrap = new THREE.Mesh(new THREE.BoxGeometry(0.072, 0.12, 0.052), cordMat);
					cordWrap.position.y = 0.18;
					sword.add(cordWrap);
					const collar = new THREE.Mesh(new THREE.BoxGeometry(0.070, 0.052, 0.050), guardMat);
					collar.position.y = 0.42;
					sword.add(collar);
					// Prominent gleaming gold tsuba handguard
					const tsuba = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.088, 0.024, 16), guardMat);
					tsuba.position.y = 0.46;
					sword.add(tsuba);
					// Long crimson-and-black diamond-wrapped tsuka hilt projecting clearly above & beside the veil
					const hilt = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.032, 0.32, 10), hiltMat);
					hilt.position.y = 0.63;
					sword.add(hilt);
					for (const ry of [0.53, 0.61, 0.69]) {
						const ring = new THREE.Mesh(new THREE.TorusGeometry(0.035, 0.009, 6, 10), wrapMat);
						ring.rotation.x = Math.PI / 2;
						ring.position.y = ry;
						sword.add(ring);
					}
					const pommel = new THREE.Mesh(new THREE.CylinderGeometry(0.040, 0.036, 0.042, 10), guardMat);
					pommel.position.y = 0.80;
					sword.add(pommel);
					backRack.add(sword);
				}
				katanaAnchor.add(backRack);
				spkmodSkinSanitizeObject(katanaAnchor);
				back.parentBone.add(katanaAnchor);
				attachments.push({ parent: back.parentBone, node: katanaAnchor });
			}
		}
	} else if (builder === "astronaut") {
		if (head) {
			const anchor = spkmodSkinCreateHeadAnchor(avatarRoot, head, reviveHat);
			if (anchor) {
				const glassMat = toon(0xe0f2fe, { emissive: 0x38bdf8, emissiveIntensity: 0.22, transparent: true, opacity: 0.32, depthWrite: false });
				const ringMat = toon(0xf8fafc);
				const accentMat = toon(0xf59e0b, { emissive: 0xd97706, emissiveIntensity: 0.35 });
				const starMat = toon(0xfef08a, { emissive: 0xfacc15, emissiveIntensity: 0.95 });
				const helmet = new THREE.Group();
				helmet.position.set(0, -0.56, 0.03);
				const bubble = new THREE.Mesh(new THREE.SphereGeometry(0.60, 22, 16), glassMat);
				helmet.add(bubble);
				const neckRing = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.045, 10, 24), ringMat);
				neckRing.rotation.x = Math.PI / 2;
				neckRing.position.y = -0.46;
				helmet.add(neckRing);
				// Side comms ear pods + antenna
				for (const side of [-1, 1]) {
					const pod = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.065, 12), accentMat);
					pod.rotation.z = Math.PI / 2;
					pod.position.set(side * 0.59, 0, 0);
					helmet.add(pod);
				}
				const antenna = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.016, 0.26, 8), ringMat);
				antenna.position.set(0.59, 0.15, -0.04);
				helmet.add(antenna);
				const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.038, 10, 8), toon(0x38bdf8, { emissive: 0x38bdf8, emissiveIntensity: 1.0 }));
				beacon.position.set(0.59, 0.29, -0.04);
				helmet.add(beacon);
				// Orbiting golden star satellite around helmet
				const sat = new THREE.Mesh(new THREE.OctahedronGeometry(0.08, 0), starMat);
				sat.position.set(0.70, 0.18, 0);
				helmet.add(sat);
				animParts.push({ type: "orbit", node: sat, radius: 0.70, baseY: 0.18 });
				anchor.add(helmet);
				spkmodSkinSanitizeObject(anchor);
				head.add(anchor);
				attachments.push({ parent: head, node: anchor });
			}
		}
		if (head || spine) {
			// Positioned cleanly outside Speaki's veil and tilted slightly along the veil slope
			const back = spkmodSkinCreateBackAnchor(avatarRoot, skeletonBones, "spkmod_skin_astronaut_jetpack", new THREE.Vector3(0, -0.04, -0.72));
			const packAnchor = back?.anchor;
			if (packAnchor) {
				const packMat = toon(0xf1f5f9);
				const trimMat = toon(0x334155);
				const accentMat = toon(0x38bdf8, { emissive: 0x0284c7, emissiveIntensity: 0.5 });
				const flameMat = toon(0x38bdf8, { emissive: 0x0ea5e9, emissiveIntensity: 1.0, transparent: true, opacity: 0.88 });
				const jetpackGroup = new THREE.Group();
				jetpackGroup.rotation.x = 0.24;
				const coreBox = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.36, 0.15), packMat);
				jetpackGroup.add(coreBox);
				const coreLight = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.08, 0.02), accentMat);
				coreLight.position.set(0, 0.04, -0.08);
				jetpackGroup.add(coreLight);
				for (const side of [-1, 1]) {
					const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.095, 0.42, 12), packMat);
					tank.position.set(side * 0.20, 0.02, -0.02);
					jetpackGroup.add(tank);
					const cap = new THREE.Mesh(new THREE.SphereGeometry(0.095, 10, 8), trimMat);
					cap.position.set(side * 0.20, 0.23, -0.02);
					jetpackGroup.add(cap);
					const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.085, 0.10, 12), trimMat);
					nozzle.position.set(side * 0.20, -0.23, -0.02);
					jetpackGroup.add(nozzle);
					const flame = new THREE.Mesh(new THREE.ConeGeometry(0.072, 0.30, 10), flameMat);
					flame.rotation.x = Math.PI;
					flame.position.set(side * 0.20, -0.40, -0.02);
					jetpackGroup.add(flame);
					animParts.push({ type: "flamePulse", node: flame, phase: side > 0 ? 0 : Math.PI });
				}
				packAnchor.add(jetpackGroup);
				spkmodSkinSanitizeObject(packAnchor);
				back.parentBone.add(packAnchor);
				attachments.push({ parent: back.parentBone, node: packAnchor });
			}
		}
	} else if (builder === "kitsune") {
		if (head) {
			const anchor = spkmodSkinCreateHeadAnchor(avatarRoot, head, reviveHat);
			if (anchor) {
				const foxMat = toon(0xf97316);
				const tipMat = toon(0x1c1917);
				const fluffMat = toon(0xfef3c7);
				const ribbonMat = toon(0xdc2626);
				const bellMat = toon(0xfacc15, { emissive: 0xb45309, emissiveIntensity: 0.4 });
				for (const side of [-1, 1]) {
					const earPivot = new THREE.Group();
					earPivot.position.set(side * 0.21, -0.05, 0.02);
					const baseRotZ = -side * 0.34;
					earPivot.rotation.z = baseRotZ;
					earPivot.rotation.x = 0.08;
					// Tall fluffy pointed fox ear
					const outer = new THREE.Mesh(new THREE.ConeGeometry(0.145, 0.36, 4), foxMat);
					outer.rotation.y = Math.PI / 4;
					outer.scale.set(1.0, 1.0, 0.56);
					outer.position.y = 0.15;
					earPivot.add(outer);
					// Dark charcoal fox ear tip
					const tip = new THREE.Mesh(new THREE.ConeGeometry(0.068, 0.15, 4), tipMat);
					tip.rotation.y = Math.PI / 4;
					tip.scale.set(1.0, 1.0, 0.56);
					tip.position.y = 0.265;
					earPivot.add(tip);
					// Soft cream fluffy inner ear tuft
					const inner = new THREE.Mesh(new THREE.ConeGeometry(0.092, 0.24, 4), fluffMat);
					inner.rotation.y = Math.PI / 4;
					inner.scale.set(1.0, 1.0, 0.45);
					inner.position.set(0, 0.12, 0.036);
					earPivot.add(inner);
					// Shrine-maiden crimson bow & gold bell tucked at base of left ear
					if (side === 1) {
						for (const bs of [-1, 1]) {
							const wing = new THREE.Mesh(new THREE.ConeGeometry(0.048, 0.085, 4), ribbonMat);
							wing.position.set(bs * 0.042, 0.02, 0.085);
							wing.rotation.z = bs * (Math.PI / 2);
							earPivot.add(wing);
						}
						const bell = new THREE.Mesh(new THREE.SphereGeometry(0.034, 10, 8), bellMat);
						bell.position.set(0, -0.01, 0.098);
						earPivot.add(bell);
					}
					anchor.add(earPivot);
					animParts.push({ type: "earWiggle", node: earPivot, side, baseRotZ });
				}
				// Folklore kitsune transformation leaf perched right between both fox ears
				const leafMat = toon(0x22c55e, { emissive: 0x15803d, emissiveIntensity: 0.18 });
				const veinMat = toon(0x86efac);
				const stemMat = toon(0x166534);
				const leafGroup = new THREE.Group();
				leafGroup.position.set(0, 0.045, 0.06);
				leafGroup.rotation.set(0.14, 0, -0.08);
				const blade = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 10), leafMat);
				blade.scale.set(1.02, 0.16, 1.42);
				leafGroup.add(blade);
				const leafTip = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.14, 6), leafMat);
				leafTip.rotation.x = Math.PI / 2;
				leafTip.scale.set(1.0, 1.0, 0.20);
				leafTip.position.set(0, 0.0, 0.15);
				leafGroup.add(leafTip);
				const midrib = new THREE.Mesh(new THREE.BoxGeometry(0.015, 0.022, 0.24), veinMat);
				midrib.position.set(0, 0.012, 0.01);
				leafGroup.add(midrib);
				const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.015, 0.11, 8), stemMat);
				stem.position.set(0, 0.032, -0.145);
				stem.rotation.x = -0.68;
				leafGroup.add(stem);
				anchor.add(leafGroup);
				spkmodSkinSanitizeObject(anchor);
				head.add(anchor);
				attachments.push({ parent: head, node: anchor });
			}
		}
		if (rightHand) {
			// Sleek gleaming Kitsune knife / tanto held in right hand (swaps out magic staff)
			const knife = new THREE.Group();
			const gripMat = toon(0x1c1917);
			const guardMat = toon(0xfacc15, { emissive: 0xb45309, emissiveIntensity: 0.35 });
			const pommelMat = toon(0xdc2626);
			const steelMat = toon(0xe2e8f0, { emissive: 0x94a3b8, emissiveIntensity: 0.32 });
			const edgeMat = toon(0xffffff, { emissive: 0xe2e8f0, emissiveIntensity: 0.5 });
			const pommel = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.028, 0.056), pommelMat);
			pommel.position.y = -0.105;
			knife.add(pommel);
			const handle = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.18, 0.050), gripMat);
			handle.position.y = -0.005;
			knife.add(handle);
			const bolster = new THREE.Mesh(new THREE.BoxGeometry(0.054, 0.024, 0.095), guardMat);
			bolster.position.set(0, 0.095, 0.006);
			knife.add(bolster);
			const bladeBody = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.34, 0.078), steelMat);
			bladeBody.position.set(0, 0.275, 0.008);
			knife.add(bladeBody);
			const edge = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.34, 0.014), edgeMat);
			edge.position.set(0, 0.275, 0.048);
			knife.add(edge);
			const point = new THREE.Mesh(new THREE.ConeGeometry(0.044, 0.14, 4), steelMat);
			point.rotation.y = Math.PI / 4;
			point.scale.set(0.32, 1.0, 0.92);
			point.position.set(0, 0.515, 0.006);
			knife.add(point);
			attachHandProp(rightHand, "spkmod_skin_kitsune_knife", knife, Q_HERO_R, [0.03, -0.08, 0.05], { hideInSpeakov: true });
		}
		if (pelvis) {
			// Anchored directly to lower back so all 3 fox tails stay attached (even in Wide Body) while sweeping out behind veil
			const tailAnchor = spkmodSkinCreateBodyAnchor(avatarRoot, pelvis, "spkmod_skin_kitsune_tails", new THREE.Vector3(0, -0.14, -0.22));
			if (tailAnchor) {
				const foxMat = toon(0xf97316);
				const whiteMat = toon(0xfffbeb, { emissive: 0xfef3c7, emissiveIntensity: 0.18 });
				const tailConfigs = [
					{ baseRotY: -0.58, phase: -0.9, scale: 0.96 },
					{ baseRotY:  0.00, phase:  0.0, scale: 1.08 },
					{ baseRotY:  0.58, phase:  0.9, scale: 0.96 }
				];
				const segs = [
					{ y: -0.02, z: -0.08, r: 0.072, white: false },
					{ y:  0.00, z: -0.24, r: 0.088, white: false },
					{ y:  0.04, z: -0.40, r: 0.105, white: false },
					{ y:  0.14, z: -0.56, r: 0.125, white: false },
					{ y:  0.29, z: -0.70, r: 0.128, white: false },
					{ y:  0.46, z: -0.80, r: 0.118, white: true  },
					{ y:  0.62, z: -0.88, r: 0.098, white: true  }
				];
				for (const cfg of tailConfigs) {
					const tailRoot = new THREE.Group();
					tailRoot.rotation.y = cfg.baseRotY;
					tailRoot.scale.setScalar(cfg.scale);
					for (const sg of segs) {
						const puff = new THREE.Mesh(new THREE.SphereGeometry(sg.r, 12, 10), sg.white ? whiteMat : foxMat);
						puff.scale.set(0.95, 1.05, 1.32);
						puff.position.set(0, sg.y, sg.z);
						tailRoot.add(puff);
					}
					const tipCone = new THREE.Mesh(new THREE.ConeGeometry(0.098, 0.28, 10), whiteMat);
					tipCone.position.set(0, 0.76, -0.94);
					tipCone.rotation.x = -0.48;
					tailRoot.add(tipCone);
					tailAnchor.add(tailRoot);
					animParts.push({ type: "tail", node: tailRoot, baseRotY: cfg.baseRotY, phase: cfg.phase, speed: 3.6, amp: 0.20 });
				}
				spkmodSkinSanitizeObject(tailAnchor);
				pelvis.add(tailAnchor);
				attachments.push({ parent: pelvis, node: tailAnchor });
			}
		}
	} else if (builder === "angler") {
		if (head) {
			const anchor = spkmodSkinCreateHeadAnchor(avatarRoot, head, reviveHat);
			if (anchor) {
				const strawMat = toon(0xeab308);
				const bandMat = toon(0xdc2626);
				const lureMat = toon(0x38bdf8, { emissive: 0x0284c7, emissiveIntensity: 0.4 });
				const hat = new THREE.Group();
				hat.position.set(0, -0.06, 0);
				const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.48, 0.032, 24), strawMat);
				brim.position.y = 0.02;
				hat.add(brim);
				const band = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.27, 0.065, 20), bandMat);
				band.position.y = 0.07;
				hat.add(band);
				const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 0.22, 20), strawMat);
				crown.position.y = 0.17;
				hat.add(crown);
				const lure = new THREE.Mesh(new THREE.SphereGeometry(0.042, 10, 8), lureMat);
				lure.position.set(0.22, 0.075, 0.16);
				hat.add(lure);
				anchor.add(hat);
				spkmodSkinSanitizeObject(anchor);
				head.add(anchor);
				attachments.push({ parent: head, node: anchor });
			}
		}
		if (rightHand) {
			const rod = new THREE.Group();
			const gripMat = toon(0x78350f);
			const poleMat = toon(0xd97706);
			const reelMat = toon(0xfacc15);
			const lineMat = toon(0xe2e8f0, { transparent: true, opacity: 0.8 });
			const fishMat = toon(0xf59e0b, { emissive: 0xd97706, emissiveIntensity: 0.4 });
			const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.026, 0.24, 8), gripMat);
			grip.position.y = 0.02;
			rod.add(grip);
			const reel = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.055, 12), reelMat);
			reel.rotation.z = Math.PI / 2;
			reel.position.set(0.035, 0.12, 0.04);
			rod.add(reel);
			const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.02, 1.12, 8), poleMat);
			pole.position.y = 0.68;
			rod.add(pole);
			// Dangling vertical fishing line + red/white bobber + golden fish
			const dangler = new THREE.Group();
			dangler.position.set(0, 1.22, 0);
			dangler.rotation.x = 0.871; // hangs straight down with gravity under Q_ROD_R
			const line = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.56, 6), lineMat);
			line.position.y = -0.28;
			dangler.add(line);
			const bobTop = new THREE.Mesh(new THREE.SphereGeometry(0.042, 10, 8), toon(0xef4444));
			bobTop.position.y = -0.34;
			dangler.add(bobTop);
			const bobBot = new THREE.Mesh(new THREE.SphereGeometry(0.04, 10, 8), toon(0xffffff));
			bobBot.position.y = -0.37;
			dangler.add(bobBot);
			const fishBody = new THREE.Mesh(new THREE.SphereGeometry(0.068, 12, 10), fishMat);
			fishBody.scale.set(0.6, 1.35, 0.85);
			fishBody.position.y = -0.58;
			dangler.add(fishBody);
			const fishTail = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.10, 4), fishMat);
			fishTail.position.y = -0.70;
			dangler.add(fishTail);
			rod.add(dangler);
			animParts.push({ type: "cape", node: dangler, baseRotX: 0.871 });
			attachHandProp(rightHand, "spkmod_skin_angler_rod", rod, Q_ROD_R, [0.03, -0.08, 0.04], { hideInSpeakov: true });
		}
	} else if (builder === "idol") {
		if (head) {
			const anchor = spkmodSkinCreateHeadAnchor(avatarRoot, head, reviveHat);
			if (anchor) {
				const pinkMat = toon(0xec4899, { emissive: 0xbe185d, emissiveIntensity: 0.25 });
				const goldMat = toon(0xfef08a, { emissive: 0xfacc15, emissiveIntensity: 0.75 });
				const mini = new THREE.Group();
				mini.position.set(0.18, -0.03, 0.05);
				mini.rotation.z = -0.34;
				const beret = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.19, 0.06, 16), pinkMat);
				mini.add(beret);
				const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.075, 0), goldMat);
				star.position.set(0, 0.09, 0.08);
				mini.add(star);
				animParts.push({ type: "spinY", node: star });
				anchor.add(mini);
				spkmodSkinSanitizeObject(anchor);
				head.add(anchor);
				attachments.push({ parent: head, node: anchor });
			}
		}
		if (rightHand) {
			const mic = new THREE.Group();
			const bodyMat = toon(0xec4899, { emissive: 0x9d174d, emissiveIntensity: 0.3 });
			const meshMat = toon(0xe2e8f0, { emissive: 0x94a3b8, emissiveIntensity: 0.25 });
			const starMat = toon(0xfef08a, { emissive: 0xfacc15, emissiveIntensity: 0.9 });
			const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.022, 0.28, 12), bodyMat);
			handle.position.y = 0.08;
			mic.add(handle);
			const micHead = new THREE.Mesh(new THREE.SphereGeometry(0.072, 14, 12), meshMat);
			micHead.position.y = 0.27;
			mic.add(micHead);
			const ring = new THREE.Mesh(new THREE.TorusGeometry(0.076, 0.014, 8, 18), starMat);
			ring.rotation.x = Math.PI / 2;
			ring.position.y = 0.27;
			mic.add(ring);
			attachHandProp(rightHand, "spkmod_skin_idol_mic", mic, Q_UP_TILT_R, [0.04, -0.14, 0.09], { hideInSpeakov: true });
		}
		if (leftHand) {
			const stick = new THREE.Group();
			const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.024, 0.16, 10), toon(0xf8fafc));
			grip.position.y = 0.02;
			stick.add(grip);
			const glowMat = toon(0xf472b6, { emissive: 0xec4899, emissiveIntensity: 1.0 });
			const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.030, 0.30, 12), glowMat);
			tube.position.y = 0.24;
			stick.add(tube);
			const starTop = new THREE.Mesh(new THREE.OctahedronGeometry(0.085, 0), toon(0xfef08a, { emissive: 0xf472b6, emissiveIntensity: 0.9 }));
			starTop.position.y = 0.44;
			stick.add(starTop);
			animParts.push({ type: "spinY", node: starTop });
			attachHandProp(leftHand, "spkmod_skin_idol_lightstick", stick, Q_UP_TILT_L, [0.04, -0.15, 0.04]);
		}
	} else if (builder === "vampire") {
		if (head) {
			const anchor = spkmodSkinCreateHeadAnchor(avatarRoot, head, reviveHat);
			if (anchor) {
				const darkMat = toon(0x18181b);
				const rubyMat = toon(0xe11d48, { emissive: 0x9f1239, emissiveIntensity: 0.7 });
				const goldMat = toon(0xfacc15);
				// Gothic bat-wing diadem
				const band = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.02, 8, 22), darkMat);
				band.rotation.x = Math.PI / 2;
				band.position.y = -0.03;
				anchor.add(band);
				const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.06, 0), rubyMat);
				gem.position.set(0, 0.03, 0.26);
				anchor.add(gem);
				for (const side of [-1, 1]) {
					const wing = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.22, 3), darkMat);
					wing.position.set(side * 0.26, 0.06, 0.04);
					wing.rotation.z = -side * 1.1;
					anchor.add(wing);
				}
				// Orbiting Halloween Bat (real game GLB with procedural fallback!)
				const batHolder = new THREE.Group();
				batHolder.position.set(0.62, 0.20, 0);
				const gltf = await spkmodSkinLoadGlb("/models/halloween-town/bat.glb");
				if (!await spkmodWaitForSkinBuildTurn(() => !!shouldAbort?.())) return { attachments, animParts };
				if (gltf && gltf.scene) {
					const bat = gltf.scene.clone(true);
					spkmodSkinMarkSharedGlb(bat);
					bat.updateMatrixWorld(true);
					const b1 = new THREE.Box3().setFromObject(bat);
					const sz = b1.getSize(new THREE.Vector3());
					const maxDim = Math.max(sz.x, sz.y, sz.z) || 1;
					bat.scale.setScalar(0.38 / maxDim);
					bat.updateMatrixWorld(true);
					const b2 = new THREE.Box3().setFromObject(bat);
					bat.position.sub(b2.getCenter(new THREE.Vector3()));
					batHolder.add(bat);
				} else {
					const bBody = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), darkMat);
					batHolder.add(bBody);
					for (const s of [-1, 1]) {
						const bw = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.08, 0.015), darkMat);
						bw.position.set(s * 0.12, 0.02, 0);
						batHolder.add(bw);
					}
				}
				anchor.add(batHolder);
				animParts.push({ type: "orbit", node: batHolder, radius: 0.62, baseY: 0.20 });
				spkmodSkinSanitizeObject(anchor);
				head.add(anchor);
				attachments.push({ parent: head, node: anchor });
			}
		}
		if (rightHand) {
			const rapier = new THREE.Group();
			const goldMat = toon(0xfacc15, { emissive: 0xa16207, emissiveIntensity: 0.35 });
			const rubyMat = toon(0xe11d48, { emissive: 0x9f1239, emissiveIntensity: 0.65 });
			const bladeMat = toon(0xf8fafc, { emissive: 0x94a3b8, emissiveIntensity: 0.35 });
			const hilt = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.022, 0.20, 8), toon(0x18181b));
			rapier.add(hilt);
			const pommel = new THREE.Mesh(new THREE.OctahedronGeometry(0.042, 0), rubyMat);
			pommel.position.y = -0.12;
			rapier.add(pommel);
			const basket = new THREE.Mesh(new THREE.SphereGeometry(0.085, 12, 8, 0, Math.PI * 2, Math.PI * 0.45, Math.PI * 0.55), goldMat);
			basket.position.y = 0.14;
			rapier.add(basket);
			const blade = new THREE.Mesh(new THREE.ConeGeometry(0.022, 0.88, 6), bladeMat);
			blade.position.y = 0.56;
			rapier.add(blade);
			attachHandProp(rightHand, "spkmod_skin_vampire_rapier", rapier, Q_HERO_R, [0.03, -0.05, 0.03], { hideInSpeakov: true });
		}
		if (leftHand) {
			const goblet = new THREE.Group();
			const goldMat = toon(0xfacc15, { emissive: 0xa16207, emissiveIntensity: 0.35 });
			const wineMat = toon(0xbe123c, { emissive: 0x881337, emissiveIntensity: 0.6 });
			const base = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.075, 0.025, 14), goldMat);
			base.position.y = -0.06;
			goblet.add(base);
			const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, 0.14, 10), goldMat);
			stem.position.y = 0.02;
			goblet.add(stem);
			const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.092, 0.048, 0.14, 16), goldMat);
			cup.position.y = 0.15;
			goblet.add(cup);
			const wine = new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.082, 0.018, 14), wineMat);
			wine.position.y = 0.215;
			goblet.add(wine);
			attachHandProp(leftHand, "spkmod_skin_vampire_goblet", goblet, Q_UP_TILT_L, [0.03, -0.06, -0.04]);
		}
	} else if (builder === "rockstar") {
		if (head) {
			const anchor = spkmodSkinCreateHeadAnchor(avatarRoot, head, reviveHat);
			if (anchor) {
				const frameMat = toon(0xc026d3, { emissive: 0xa21caf, emissiveIntensity: 0.5 });
				const lensMat = toon(0x18181b, { emissive: 0x4c1d95, emissiveIntensity: 0.45 });
				const spikeMat = toon(0xe2e8f0);
				// Spiky rock headband
				const band = new THREE.Mesh(new THREE.TorusGeometry(0.33, 0.026, 8, 20, Math.PI), toon(0x18181b));
				band.position.set(0, -0.31, 0.02);
				anchor.add(band);
				for (let i = -2; i <= 2; i++) {
					const ang = Math.PI / 2 + i * 0.34;
					const spike = new THREE.Mesh(new THREE.ConeGeometry(0.034, 0.12, 6), spikeMat);
					spike.position.set(Math.cos(ang) * 0.36, -0.31 + Math.sin(ang) * 0.36, 0.02);
					spike.rotation.z = ang - Math.PI / 2;
					anchor.add(spike);
				}
				// Neon rockstar shades calibrated to Speaki's eye line (y = -0.71, z = +0.48)
				const shades = new THREE.Group();
				shades.position.set(0, -0.71, 0.48);
				for (const side of [-1, 1]) {
					const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.115, 0.025, 5), lensMat);
					lens.rotation.x = Math.PI / 2;
					lens.position.set(side * 0.145, 0, 0);
					shades.add(lens);
					const rim = new THREE.Mesh(new THREE.TorusGeometry(0.115, 0.018, 6, 5), frameMat);
					rim.position.set(side * 0.145, 0, 0.01);
					shades.add(rim);
					const temple = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.024, 0.44), frameMat);
					temple.position.set(side * 0.265, 0.03, -0.22);
					shades.add(temple);
				}
				const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.024, 0.028), frameMat);
				bridge.position.set(0, 0.03, 0);
				shades.add(bridge);
				anchor.add(shades);
				spkmodSkinSanitizeObject(anchor);
				head.add(anchor);
				attachments.push({ parent: head, node: anchor });
			}
		}
		if (rightHand) {
			const guitar = new THREE.Group();
			const bodyMat = toon(0xdc2626, { emissive: 0x7f1d1d, emissiveIntensity: 0.25 });
			const guardMat = toon(0xf8fafc);
			const neckMat = toon(0x18181b);
			const metalMat = toon(0xe2e8f0);
			// Flying-V rock guitar body
			for (const side of [-1, 1]) {
				const wing = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.46, 0.055), bodyMat);
				wing.position.set(side * 0.12, -0.06, 0);
				wing.rotation.z = side * 0.36;
				guitar.add(wing);
			}
			const core = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.26, 0.06), bodyMat);
			core.position.y = 0.08;
			guitar.add(core);
			const pick = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.22, 0.065), guardMat);
			pick.position.set(0, 0.08, 0.008);
			guitar.add(pick);
			for (const py of [0.02, 0.12]) {
				const pickup = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.032, 0.075), metalMat);
				pickup.position.set(0, py, 0.01);
				guitar.add(pickup);
			}
			const neck = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.62, 0.038), neckMat);
			neck.position.set(0, 0.48, 0.005);
			guitar.add(neck);
			const headStock = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.22, 4), bodyMat);
			headStock.position.set(0, 0.86, 0.005);
			headStock.scale.set(1.0, 1.0, 0.45);
			guitar.add(headStock);
			attachHandProp(rightHand, "spkmod_skin_rockstar_guitar", guitar, Q_GUITAR_R, [0.04, -0.14, 0.09], { hideInSpeakov: true });
		}
	} else if (builder === "mage") {
		if (head) {
			const anchor = spkmodSkinCreateHeadAnchor(avatarRoot, head, reviveHat);
			if (anchor) {
				const goldMat = toon(0xfacc15, { emissive: 0xb45309, emissiveIntensity: 0.45 });
				const crystalMat = toon(0x38bdf8, { emissive: 0x0ea5e9, emissiveIntensity: 0.95 });
				const halo = new THREE.Mesh(new THREE.TorusGeometry(0.30, 0.018, 8, 28), goldMat);
				halo.rotation.x = Math.PI / 2;
				halo.position.y = 0.16;
				anchor.add(halo);
				animParts.push({ type: "floatY", node: halo, baseY: 0.16 });
				for (let i = 0; i < 3; i++) {
					const orb = new THREE.Mesh(new THREE.OctahedronGeometry(0.065, 0), crystalMat);
					anchor.add(orb);
					animParts.push({ type: "orbit", node: orb, radius: 0.44, baseY: 0.14, phase: (Math.PI * 2 * i) / 3 });
				}
				spkmodSkinSanitizeObject(anchor);
				head.add(anchor);
				attachments.push({ parent: head, node: anchor });
			}
		}
		if (leftHand) {
			const tome = new THREE.Group();
			const coverMat = toon(0x7c2d12);
			const goldMat = toon(0xfacc15, { emissive: 0xb45309, emissiveIntensity: 0.4 });
			const pageMat = toon(0xfef3c7);
			const runeMat = toon(0x38bdf8, { emissive: 0x0ea5e9, emissiveIntensity: 1.0 });
			// Open V-shaped spellbook covers & cream pages
			const spineBar = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.03, 0.30), goldMat);
			spineBar.position.y = 0.06;
			tome.add(spineBar);
			for (const side of [-1, 1]) {
				const cover = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.022, 0.30), coverMat);
				cover.position.set(side * 0.10, 0.095, 0);
				cover.rotation.z = side * 0.34;
				tome.add(cover);
				const pages = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.032, 0.27), pageMat);
				pages.position.set(side * 0.095, 0.118, 0);
				pages.rotation.z = side * 0.34;
				tome.add(pages);
			}
			const crystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.075, 0), runeMat);
			crystal.position.y = 0.29;
			tome.add(crystal);
			animParts.push({ type: "floatY", node: crystal, baseY: 0.29 });
			animParts.push({ type: "spinY", node: crystal });
			attachHandProp(leftHand, "spkmod_skin_mage_grimoire", tome, Q_UP_TILT_L, [0.03, -0.09, -0.06]);
		}
	} else if (builder === "cowboy") {
		if (head) {
			const anchor = spkmodSkinCreateHeadAnchor(avatarRoot, head, reviveHat);
			if (anchor) {
				const suedeMat = toon(0x92400e);
				const bandMat = toon(0x451a03);
				const starMat = toon(0xfacc15, { emissive: 0xb45309, emissiveIntensity: 0.45 });
				const hat = new THREE.Group();
				hat.position.set(0, -0.06, 0);
				const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.48, 0.028, 24), suedeMat);
				brim.scale.set(0.95, 1.0, 1.12);
				brim.position.y = 0.025;
				hat.add(brim);
				for (const side of [-1, 1]) {
					const curl = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.09, 0.42), suedeMat);
					curl.position.set(side * 0.43, 0.06, 0);
					curl.rotation.z = -side * 0.42;
					hat.add(curl);
				}
				const band = new THREE.Mesh(new THREE.CylinderGeometry(0.255, 0.265, 0.065, 20), bandMat);
				band.position.y = 0.068;
				hat.add(band);
				const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.255, 0.24, 20), suedeMat);
				crown.position.y = 0.18;
				hat.add(crown);
				const badge = new THREE.Mesh(new THREE.OctahedronGeometry(0.055, 0), starMat);
				badge.position.set(0, 0.11, 0.26);
				hat.add(badge);
				anchor.add(hat);
				spkmodSkinSanitizeObject(anchor);
				head.add(anchor);
				attachments.push({ parent: head, node: anchor });
			}
		}
		if (spine) {
			const scarfAnchor = spkmodSkinCreateBodyAnchor(avatarRoot, spine, "spkmod_skin_cowboy_bandana", new THREE.Vector3(0, 0.15, 0.03));
			if (scarfAnchor) {
				const redMat = toon(0xb91c1c);
				const ring = new THREE.Mesh(new THREE.TorusGeometry(0.185, 0.042, 8, 18), redMat);
				ring.rotation.x = Math.PI / 2;
				scarfAnchor.add(ring);
				const tri = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.22, 3), redMat);
				tri.position.set(0, -0.09, 0.17);
				tri.rotation.x = Math.PI;
				scarfAnchor.add(tri);
				spkmodSkinSanitizeObject(scarfAnchor);
				spine.add(scarfAnchor);
				attachments.push({ parent: spine, node: scarfAnchor });
			}
		}
		if (rightHand) {
			const ok = await attachSpeakovGun(rightHand, "spkmod_skin_cowboy_pistol", "/models/speakov/weapon-pistol.glb", "weapon-pistol-grip-socket", false);
			if (shouldAbort?.()) return { attachments, animParts };
			if (!ok) {
				// Procedural Wild-West revolver fallback
				const rev = new THREE.Group();
				const woodMat = toon(0x78350f);
				const steelMat = toon(0x64748b);
				const grip = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.16, 0.07), woodMat);
				grip.position.set(0, -0.04, -0.02);
				rev.add(grip);
				const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.08, 10), steelMat);
				cyl.rotation.x = Math.PI / 2;
				cyl.position.set(0, 0.08, 0.06);
				rev.add(cyl);
				const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.022, 0.30, 10), steelMat);
				barrel.rotation.x = Math.PI / 2;
				barrel.position.set(0, 0.09, 0.22);
				rev.add(barrel);
				attachHandProp(rightHand, "spkmod_skin_cowboy_pistol", rev, [0.5, -0.5, -0.5, 0.5], [0.03, -0.05, 0.04], { hideInSpeakov: true });
			}
		}
	} else if (builder === "blacksmith") {
		if (head) {
			const anchor = spkmodSkinCreateHeadAnchor(avatarRoot, head, reviveHat);
			if (anchor) {
				const brassMat = toon(0xd97706, { emissive: 0x78350f, emissiveIntensity: 0.3 });
				const lensMat = toon(0x38bdf8, { emissive: 0x0284c7, emissiveIntensity: 0.6 });
				const strapMat = toon(0x451a03);
				// Brass forge goggles perched cleanly on headband (y = -0.34, z = +0.46)
				const gog = new THREE.Group();
				gog.position.set(0, -0.34, 0.46);
				for (const side of [-1, 1]) {
					const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.095, 0.07, 16), brassMat);
					cup.rotation.x = Math.PI / 2;
					cup.position.set(side * 0.135, 0, 0);
					gog.add(cup);
					const lens = new THREE.Mesh(new THREE.CircleGeometry(0.078, 14), lensMat);
					lens.position.set(side * 0.135, 0, 0.038);
					gog.add(lens);
				}
				const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.03, 0.04), strapMat);
				gog.add(bridge);
				const strap = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.026, 8, 24), strapMat);
				strap.rotation.x = Math.PI / 2;
				strap.position.set(0, 0, -0.44);
				gog.add(strap);
				anchor.add(gog);
				spkmodSkinSanitizeObject(anchor);
				head.add(anchor);
				attachments.push({ parent: head, node: anchor });
			}
		}
		if (rightHand) {
			const hammer = new THREE.Group();
			const haftMat = toon(0x5c2d16);
			const ironMat = toon(0x334155);
			const lavaMat = toon(0xf97316, { emissive: 0xea580c, emissiveIntensity: 1.0 });
			const haft = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.032, 0.92, 10), haftMat);
			haft.position.y = 0.34;
			hammer.add(haft);
			const headBox = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.24, 0.44), ironMat);
			headBox.position.y = 0.78;
			hammer.add(headBox);
			const core = new THREE.Mesh(new THREE.BoxGeometry(0.255, 0.11, 0.20), lavaMat);
			core.position.y = 0.78;
			hammer.add(core);
			for (const s of [-1, 1]) {
				const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.06, 8), lavaMat);
				cap.rotation.x = Math.PI / 2;
				cap.position.set(0, 0.78, s * 0.24);
				hammer.add(cap);
			}
			attachHandProp(rightHand, "spkmod_skin_blacksmith_hammer", hammer, Q_HERO_R, [0.03, -0.09, 0.04], { hideInSpeakov: true });
		}
	} else if (builder === "rainy") {
		if (head) {
			const anchor = spkmodSkinCreateHeadAnchor(avatarRoot, head, reviveHat);
			if (anchor) {
				const frogMat = toon(0x22c55e);
				const whiteMat = toon(0xffffff);
				const pupilMat = toon(0x09090b);
				const blushMat = toon(0xf472b6);
				const hood = new THREE.Group();
				hood.position.set(0, -0.04, 0.02);
				for (const side of [-1, 1]) {
					const dome = new THREE.Mesh(new THREE.SphereGeometry(0.125, 14, 12), frogMat);
					dome.position.set(side * 0.18, 0.08, 0.04);
					hood.add(dome);
					const sclera = new THREE.Mesh(new THREE.SphereGeometry(0.088, 12, 10), whiteMat);
					sclera.position.set(side * 0.18, 0.09, 0.115);
					hood.add(sclera);
					const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.048, 10, 8), pupilMat);
					pupil.position.set(side * 0.18, 0.09, 0.18);
					hood.add(pupil);
					const blush = new THREE.Mesh(new THREE.SphereGeometry(0.042, 8, 8), blushMat);
					blush.scale.set(1.3, 0.75, 0.5);
					blush.position.set(side * 0.25, 0.01, 0.14);
					hood.add(blush);
				}
				anchor.add(hood);
				spkmodSkinSanitizeObject(anchor);
				head.add(anchor);
				attachments.push({ parent: head, node: anchor });
			}
		}
		if (rightHand) {
			const umb = new THREE.Group();
			const poleMat = toon(0xe2e8f0);
			const handleMat = toon(0x92400e);
			const canopyMat = toon(0xfde047, { side: THREE.DoubleSide });
			const trimMat = toon(0x34d399, { side: THREE.DoubleSide });
			const jHandle = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.018, 8, 14, Math.PI), handleMat);
			jHandle.rotation.z = Math.PI;
			jHandle.position.set(0.055, -0.05, 0);
			umb.add(jHandle);
			const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.018, 1.94, 10), poleMat);
			shaft.position.y = 0.93;
			umb.add(shaft);
			// Tall open pastel umbrella canopy high above Speaki's head & frog eyes
			const canopy = new THREE.Mesh(new THREE.SphereGeometry(0.70, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.42), canopyMat);
			canopy.position.y = 1.38;
			umb.add(canopy);
			const rim = new THREE.Mesh(new THREE.TorusGeometry(0.67, 0.025, 8, 24), trimMat);
			rim.rotation.x = Math.PI / 2;
			rim.position.y = 1.56;
			umb.add(rim);
			const tip = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.14, 8), handleMat);
			tip.position.y = 2.10;
			umb.add(tip);
			attachHandProp(rightHand, "spkmod_skin_rainy_umbrella", umb, Q_UMBRELLA_R, [0.03, -0.14, 0.06], { hideInSpeakov: true });
		}
	} else if (builder === "reaper") {
		if (head) {
			const anchor = spkmodSkinCreateHeadAnchor(avatarRoot, head, reviveHat);
			if (anchor) {
				const darkMat = toon(0x18181b);
				const soulMat = toon(0x67e8f9, { emissive: 0x06b6d4, emissiveIntensity: 1.0 });
				const crown = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.022, 8, 22), darkMat);
				crown.rotation.x = Math.PI / 2;
				crown.position.y = -0.02;
				anchor.add(crown);
				for (const side of [-1, 1]) {
					const horn = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.22, 6), darkMat);
					horn.position.set(side * 0.20, 0.09, 0.08);
					horn.rotation.z = -side * 0.35;
					anchor.add(horn);
				}
				for (let i = 0; i < 2; i++) {
					const wisp = new THREE.Mesh(new THREE.SphereGeometry(0.068, 12, 10), soulMat);
					anchor.add(wisp);
					animParts.push({ type: "orbit", node: wisp, radius: 0.54, baseY: 0.12, phase: i * Math.PI });
				}
				spkmodSkinSanitizeObject(anchor);
				head.add(anchor);
				attachments.push({ parent: head, node: anchor });
			}
		}
		if (rightHand) {
			const scythe = new THREE.Group();
			const poleMat = toon(0x18181b);
			const wrapMat = toon(0x991b1b);
			const bladeMat = toon(0x334155);
			const edgeMat = toon(0x67e8f9, { emissive: 0x06b6d4, emissiveIntensity: 0.95 });
			const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.024, 1.76, 10), poleMat);
			shaft.position.y = 0.72;
			scythe.add(shaft);
			const wrap = new THREE.Mesh(new THREE.CylinderGeometry(0.027, 0.027, 0.22, 10), wrapMat);
			wrap.position.y = 0.02;
			scythe.add(wrap);
			const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.045, 0.12, 10), bladeMat);
			collar.position.y = 1.56;
			scythe.add(collar);
			// Smooth sweeping crescent reaper blade facing forward-outward (clear of Speaki's head!)
			const blade1 = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.14, 0.40), bladeMat);
			blade1.position.set(0, 1.56, 0.21);
			blade1.rotation.x = 0.10;
			scythe.add(blade1);
			const edgeGlow1 = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.036, 0.40), edgeMat);
			edgeGlow1.position.set(0, 1.485, 0.21);
			edgeGlow1.rotation.x = 0.10;
			scythe.add(edgeGlow1);
			const blade2 = new THREE.Mesh(new THREE.BoxGeometry(0.020, 0.11, 0.30), bladeMat);
			blade2.position.set(0, 1.47, 0.51);
			blade2.rotation.x = 0.55;
			scythe.add(blade2);
			const edgeGlow2 = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.032, 0.30), edgeMat);
			edgeGlow2.position.set(0, 1.41, 0.48);
			edgeGlow2.rotation.x = 0.55;
			scythe.add(edgeGlow2);
			const bladeTip = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.26, 4), edgeMat);
			bladeTip.position.set(0, 1.30, 0.67);
			bladeTip.rotation.x = 2.42;
			bladeTip.scale.set(0.32, 1.0, 1.0);
			scythe.add(bladeTip);
			// Angled cleanly outward to Speaki's right so the pole & crescent blade clear her head and veil
			attachHandProp(rightHand, "spkmod_skin_reaper_scythe", scythe, Q_SCYTHE_R, [0.03, -0.10, 0.05], { hideInSpeakov: true });
		}
		if (leftHand) {
			const lantern = new THREE.Group();
			const ironMat = toon(0x18181b);
			const soulMat = toon(0x67e8f9, { emissive: 0x06b6d4, emissiveIntensity: 1.0 });
			const ring = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.012, 8, 14), ironMat);
			ring.position.y = 0.04;
			lantern.add(ring);
			const topCap = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.09, 6), ironMat);
			topCap.position.y = -0.04;
			lantern.add(topCap);
			const botCap = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.075, 0.04, 6), ironMat);
			botCap.position.y = -0.26;
			lantern.add(botCap);
			for (let i = 0; i < 4; i++) {
				const a = (Math.PI * 2 * i) / 4;
				const post = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.20, 6), ironMat);
				post.position.set(Math.cos(a) * 0.08, -0.15, Math.sin(a) * 0.08);
				lantern.add(post);
			}
			const flame = new THREE.Mesh(new THREE.OctahedronGeometry(0.065, 0), soulMat);
			flame.position.y = -0.15;
			lantern.add(flame);
			animParts.push({ type: "flamePulse", node: flame, phase: 0 });
			attachHandProp(leftHand, "spkmod_skin_reaper_lantern", lantern, Q_UP_TILT_L, [0.04, -0.07, -0.05]);
		}
	} else if (builder === "dragon") {
		if (head) {
			const anchor = spkmodSkinCreateHeadAnchor(avatarRoot, head, reviveHat);
			if (anchor) {
				const hornMat = toon(0xfacc15, { emissive: 0xb45309, emissiveIntensity: 0.4 });
				const gemMat = toon(0xef4444, { emissive: 0xdc2626, emissiveIntensity: 0.95 });
				for (const side of [-1, 1]) {
					const hGroup = new THREE.Group();
					hGroup.position.set(side * 0.21, -0.04, 0.02);
					hGroup.rotation.z = -side * 0.48;
					hGroup.rotation.x = -0.42;
					const base = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.28, 8), hornMat);
					base.position.y = 0.12;
					hGroup.add(base);
					const tip = new THREE.Mesh(new THREE.ConeGeometry(0.046, 0.26, 8), hornMat);
					tip.position.set(side * 0.04, 0.30, -0.08);
					tip.rotation.x = -0.45;
					tip.rotation.z = -side * 0.22;
					hGroup.add(tip);
					anchor.add(hGroup);
				}
				const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.065, 0), gemMat);
				gem.position.set(0, -0.02, 0.28);
				anchor.add(gem);
				spkmodSkinSanitizeObject(anchor);
				head.add(anchor);
				attachments.push({ parent: head, node: anchor });
			}
		}
		if (head || spine) {
			const back = spkmodSkinCreateBackAnchor(avatarRoot, skeletonBones, "spkmod_skin_dragon_wings", new THREE.Vector3(0, 0.10, -0.70));
			const wingAnchor = back?.anchor;
			if (wingAnchor) {
				const memMat = toon(0x991b1b, { emissive: 0x450a0a, emissiveIntensity: 0.3, side: THREE.DoubleSide });
				const goldMat = toon(0xfacc15, { emissive: 0xb45309, emissiveIntensity: 0.35 });
				for (const side of [-1, 1]) {
					const wing = new THREE.Group();
					wing.position.set(side * 0.16, 0.06, 0);
					const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.032, 0.76, 8), goldMat);
					strut.position.set(side * 0.34, 0.24, -0.05);
					strut.rotation.z = -side * 0.98;
					wing.add(strut);
					const upper = new THREE.Mesh(new THREE.BoxGeometry(0.70, 0.34, 0.026), memMat);
					upper.position.set(side * 0.40, 0.14, -0.06);
					upper.rotation.z = side * 0.32;
					upper.rotation.y = side * 0.22;
					wing.add(upper);
					const lower = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.22, 0.024), memMat);
					lower.position.set(side * 0.34, -0.10, -0.05);
					lower.rotation.z = -side * 0.20;
					lower.rotation.y = side * 0.22;
					wing.add(lower);
					wingAnchor.add(wing);
					animParts.push({ type: "wing", node: wing, side });
				}
				spkmodSkinSanitizeObject(wingAnchor);
				back.parentBone.add(wingAnchor);
				attachments.push({ parent: back.parentBone, node: wingAnchor });
			}
		}
		if (rightHand) {
			const sword = new THREE.Group();
			const goldMat = toon(0xfacc15, { emissive: 0xb45309, emissiveIntensity: 0.4 });
			const steelMat = toon(0x334155);
			const flameMat = toon(0xef4444, { emissive: 0xf97316, emissiveIntensity: 0.95 });
			const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.026, 0.24, 8), toon(0x450a0a));
			sword.add(grip);
			const pommel = new THREE.Mesh(new THREE.OctahedronGeometry(0.048, 0), flameMat);
			pommel.position.y = -0.14;
			sword.add(pommel);
			// Dragon-wing crossguard
			for (const side of [-1, 1]) {
				const guardWing = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.055, 0.045), goldMat);
				guardWing.position.set(side * 0.09, 0.15, 0);
				guardWing.rotation.z = side * 0.32;
				sword.add(guardWing);
			}
			const blade = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.86, 0.032), steelMat);
			blade.position.y = 0.58;
			sword.add(blade);
			const core = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.78, 0.042), flameMat);
			core.position.y = 0.56;
			sword.add(core);
			const tip = new THREE.Mesh(new THREE.ConeGeometry(0.092, 0.20, 4), flameMat);
			tip.position.y = 1.11;
			tip.rotation.y = Math.PI / 4;
			tip.scale.set(1.0, 1.0, 0.32);
			sword.add(tip);
			attachHandProp(rightHand, "spkmod_skin_dragon_greatsword", sword, Q_HERO_R, [0.03, -0.06, 0.03], { hideInSpeakov: true });
		}
	} else if (builder === "soldier") {
		if (head) {
			const anchor = spkmodSkinCreateHeadAnchor(avatarRoot, head, reviveHat);
			if (anchor) {
				const oliveMat = toon(0x4d7c0f);
				const bandMat = toon(0x365314);
				const visorMat = toon(0x1e293b);
				const leafMat = toon(0x65a30d);
				const helm = new THREE.Group();
				helm.position.set(0, -0.10, 0);
				const dome = new THREE.Mesh(new THREE.SphereGeometry(0.35, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.60), oliveMat);
				dome.position.y = 0.02;
				helm.add(dome);
				const rim = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.028, 8, 22), oliveMat);
				rim.rotation.x = Math.PI / 2;
				rim.position.y = 0.03;
				helm.add(rim);
				const strap = new THREE.Mesh(new THREE.TorusGeometry(0.345, 0.022, 8, 22), bandMat);
				strap.rotation.x = Math.PI / 2;
				strap.position.y = 0.11;
				helm.add(strap);
				// Camo leaves tucked into helmet band + front tactical plate
				for (const s of [-1, 1]) {
					const sprig = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.14, 4), leafMat);
					sprig.position.set(s * 0.28, 0.17, 0.14);
					sprig.rotation.z = -s * 0.55;
					helm.add(sprig);
				}
				const nvgMount = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.08, 0.06), visorMat);
				nvgMount.position.set(0, 0.15, 0.32);
				helm.add(nvgMount);
				anchor.add(helm);
				spkmodSkinSanitizeObject(anchor);
				head.add(anchor);
				attachments.push({ parent: head, node: anchor });
			}
		}
		if (rightHand) {
			const ok = await attachSpeakovGun(rightHand, "spkmod_skin_soldier_smg", "/models/speakov/weapon-smg.glb", "weapon-smg-grip-socket", false);
			if (shouldAbort?.()) return { attachments, animParts };
			if (!ok) {
				const smg = new THREE.Group();
				const darkMat = toon(0x1e293b);
				const body = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.36, 0.09), darkMat);
				body.position.set(0, 0.14, 0.06);
				smg.add(body);
				const mag = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.06, 0.20), darkMat);
				mag.position.set(0, 0.16, -0.06);
				smg.add(mag);
				const holder = attachHandProp(rightHand, "spkmod_skin_soldier_smg", smg, [0.5, -0.5, -0.5, 0.5], [0.03, -0.05, 0.04], { hideInSpeakov: true });
				if (holder) holder.rotation.x = 0.18;
			}
		}
	} else if (builder === "swat") {
		if (head) {
			const anchor = spkmodSkinCreateHeadAnchor(avatarRoot, head, reviveHat);
			if (anchor) {
				const armorMat = toon(0x0f172a);
				const trimMat = toon(0x334155);
				const visorMat = toon(0x38bdf8, { emissive: 0x0284c7, emissiveIntensity: 0.35, transparent: true, opacity: 0.45, side: THREE.DoubleSide });
				const helm = new THREE.Group();
				helm.position.set(0, -0.10, 0);
				const dome = new THREE.Mesh(new THREE.SphereGeometry(0.36, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.62), armorMat);
				dome.position.y = 0.02;
				helm.add(dome);
				const rail = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.05, 0.30), trimMat);
				rail.position.set(0, 0.37, 0);
				helm.add(rail);
				// Translucent ballistic riot visor curving down across forehead/eyes
				const shield = new THREE.Mesh(new THREE.CylinderGeometry(0.49, 0.49, 0.24, 18, 1, true, -Math.PI * 0.34, Math.PI * 0.68), visorMat);
				shield.position.set(0, -0.58, 0.02);
				helm.add(shield);
				const visorBar = new THREE.Mesh(new THREE.TorusGeometry(0.49, 0.018, 8, 18, Math.PI * 0.68), armorMat);
				visorBar.rotation.x = Math.PI / 2;
				visorBar.rotation.z = -Math.PI * 0.34 + Math.PI / 2;
				visorBar.position.set(0, -0.46, 0.02);
				helm.add(visorBar);
				// Side comms earcup + mic boom
				const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.05, 12), trimMat);
				cup.rotation.z = Math.PI / 2;
				cup.position.set(0.36, -0.02, 0);
				helm.add(cup);
				anchor.add(helm);
				spkmodSkinSanitizeObject(anchor);
				head.add(anchor);
				attachments.push({ parent: head, node: anchor });
			}
		}
		if (rightHand) {
			const ok = await attachSpeakovGun(rightHand, "spkmod_skin_swat_shotgun", "/models/speakov/weapon-shotgun.glb", "weapon-shotgun-grip-socket", false);
			if (shouldAbort?.()) return { attachments, animParts };
			if (!ok) {
				const sg = new THREE.Group();
				const darkMat = toon(0x1e293b);
				const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.66, 10), darkMat);
				barrel.position.set(0, 0.28, 0.04);
				sg.add(barrel);
				const holder = attachHandProp(rightHand, "spkmod_skin_swat_shotgun", sg, [0.5, -0.5, -0.5, 0.5], [0.03, -0.05, 0.04], { hideInSpeakov: true });
				if (holder) holder.rotation.x = 0.18;
			}
		}
	} else if (builder === "agent") {
		if (head) {
			const anchor = spkmodSkinCreateHeadAnchor(avatarRoot, head, reviveHat);
			if (anchor) {
				const lensMat = toon(0x09090b, { emissive: 0x0f172a, emissiveIntensity: 0.45 });
				const frameMat = toon(0xcbd5e1);
				const shades = new THREE.Group();
				shades.position.set(0, -0.71, 0.48);
				for (const side of [-1, 1]) {
					const lens = new THREE.Mesh(new THREE.BoxGeometry(0.21, 0.135, 0.024), lensMat);
					lens.position.set(side * 0.145, 0, 0);
					shades.add(lens);
					const rim = new THREE.Mesh(new THREE.BoxGeometry(0.225, 0.018, 0.03), frameMat);
					rim.position.set(side * 0.145, 0.072, 0);
					shades.add(rim);
					const temple = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.022, 0.44), frameMat);
					temple.position.set(side * 0.265, 0.04, -0.22);
					shades.add(temple);
				}
				const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.02, 0.03), frameMat);
				bridge.position.set(0, 0.045, 0);
				shades.add(bridge);
				anchor.add(shades);
				// Spy earpiece glow dot on side
				const earLed = new THREE.Mesh(new THREE.SphereGeometry(0.032, 10, 8), toon(0x22c55e, { emissive: 0x22c55e, emissiveIntensity: 1.0 }));
				earLed.position.set(0.45, -0.68, 0.06);
				anchor.add(earLed);
				spkmodSkinSanitizeObject(anchor);
				head.add(anchor);
				attachments.push({ parent: head, node: anchor });
			}
		}
		// Dual-wield Speakov Pistols (Right + Left Hand in low-ready down-pointing pose!)
		if (rightHand) {
			await attachSpeakovGun(rightHand, "spkmod_skin_agent_pistol_r", "/models/speakov/weapon-pistol.glb", "weapon-pistol-grip-socket", false, true);
			if (shouldAbort?.()) return { attachments, animParts };
		}
		if (leftHand) {
			await attachSpeakovGun(leftHand, "spkmod_skin_agent_pistol_l", "/models/speakov/weapon-pistol.glb", "weapon-pistol-grip-socket", true, true);
			if (shouldAbort?.()) return { attachments, animParts };
		}
	} else if (builder === "sniper") {
		if (head) {
			const anchor = spkmodSkinCreateHeadAnchor(avatarRoot, head, reviveHat);
			if (anchor) {
				const camoMat = toon(0x3f6212);
				const leafMat = toon(0x166534);
				const metalMat = toon(0x1e293b);
				const nvgMat = toon(0x4ade80, { emissive: 0x22c55e, emissiveIntensity: 1.0 });
				// Woodland Recon Boonie Hat w/ ghillie foliage tufts
				const hat = new THREE.Group();
				hat.position.set(0, -0.06, 0);
				const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.43, 0.47, 0.026, 22), camoMat);
				brim.position.y = 0.02;
				hat.add(brim);
				const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.27, 0.18, 18), camoMat);
				crown.position.y = 0.11;
				hat.add(crown);
				for (let i = 0; i < 6; i++) {
					const a = (Math.PI * 2 * i) / 6;
					const tuft = new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.15, 5), leafMat);
					tuft.position.set(Math.cos(a) * 0.28, 0.12, Math.sin(a) * 0.28);
					tuft.rotation.z = -Math.cos(a) * 0.65;
					tuft.rotation.x = Math.sin(a) * 0.65;
					hat.add(tuft);
				}
				anchor.add(hat);
				// Glowing Emerald Night-Vision Targeting Monocle on eye line (y = -0.71, z = +0.48)
				const scopeRing = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.088, 0.09, 16), metalMat);
				scopeRing.rotation.x = Math.PI / 2;
				scopeRing.position.set(-0.145, -0.71, 0.49);
				anchor.add(scopeRing);
				const scopeGlass = new THREE.Mesh(new THREE.CircleGeometry(0.072, 16), nvgMat);
				scopeGlass.position.set(-0.145, -0.71, 0.538);
				anchor.add(scopeGlass);
				const strap = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.025, 0.44), metalMat);
				strap.position.set(-0.24, -0.71, 0.28);
				anchor.add(strap);
				spkmodSkinSanitizeObject(anchor);
				head.add(anchor);
				attachments.push({ parent: head, node: anchor });
			}
		}
		if (rightHand) {
			// Custom Long-Barrel Anti-Materiel Sniper Rifle (built in gun-space: +Y=barrel, +Z=scope UP)
			const sniper = new THREE.Group();
			const bodyMat = toon(0x1e293b);
			const camoMat = toon(0x3f6212);
			const steelMat = toon(0x475569);
			const scopeLensMat = toon(0x4ade80, { emissive: 0x22c55e, emissiveIntensity: 0.95 });
			const laserMat = toon(0xef4444, { emissive: 0xef4444, emissiveIntensity: 1.0, transparent: true, opacity: 0.72 });
			const stock = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.34, 0.11), camoMat);
			stock.position.set(0, -0.22, 0.04);
			sniper.add(stock);
			const grip = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.07, 0.14), bodyMat);
			grip.position.set(0, 0.0, -0.02);
			sniper.add(grip);
			const receiver = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.44, 0.11), camoMat);
			receiver.position.set(0, 0.18, 0.06);
			sniper.add(receiver);
			const mag = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.11, 0.14), bodyMat);
			mag.position.set(0, 0.22, -0.04);
			sniper.add(mag);
			const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.026, 0.88, 10), steelMat);
			barrel.position.set(0, 0.76, 0.07);
			sniper.add(barrel);
			const brake = new THREE.Mesh(new THREE.BoxGeometry(0.058, 0.14, 0.052), bodyMat);
			brake.position.set(0, 1.22, 0.07);
			sniper.add(brake);
			// Tall magnified thermal sniper scope on top (+Z)
			const mount = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.16, 0.07), bodyMat);
			mount.position.set(0, 0.20, 0.14);
			sniper.add(mount);
			const scopeTube = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.036, 0.42, 12), bodyMat);
			scopeTube.position.set(0, 0.24, 0.20);
			sniper.add(scopeTube);
			const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 0.015, 12), scopeLensMat);
			lens.position.set(0, 0.455, 0.20);
			sniper.add(lens);
			// Glowing red laser sight beam
			const laser = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.90, 6), laserMat);
			laser.position.set(0.042, 0.95, 0.07);
			sniper.add(laser);
			// Bipod legs folded forward
			for (const s of [-1, 1]) {
				const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.22, 6), bodyMat);
				leg.position.set(s * 0.055, 0.68, 0.02);
				leg.rotation.z = s * 0.25;
				sniper.add(leg);
			}
			const holder = attachHandProp(rightHand, "spkmod_skin_sniper_rifle", sniper, [0.5, -0.5, -0.5, 0.5], [0.03, -0.07, 0.04], { hideInSpeakov: true });
			if (holder) holder.rotation.x = 0.20;
		}
	} else if (builder === "commando") {
		if (head) {
			const anchor = spkmodSkinCreateHeadAnchor(avatarRoot, head, reviveHat);
			if (anchor) {
				const redMat = toon(0xdc2626);
				const metalMat = toon(0x334155);
				const hudMat = toon(0xf59e0b, { emissive: 0xf97316, emissiveIntensity: 0.9, transparent: true, opacity: 0.65, side: THREE.DoubleSide });
				// Iconic Red Combat Headband + twin rear tails
				const band = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.032, 8, 24), redMat);
				band.rotation.x = Math.PI / 2;
				band.position.set(0, -0.34, 0.02);
				anchor.add(band);
				for (const s of [-1, 1]) {
					const tail = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.36, 0.022), redMat);
					tail.position.set(s * 0.07, -0.46, -0.46);
					tail.rotation.z = s * 0.24;
					tail.rotation.x = 0.42;
					anchor.add(tail);
					animParts.push({ type: "cape", node: tail, baseRotX: 0.42 });
				}
				// Glowing Amber Tactical Scouter Visor over right eye (y = -0.71, z = +0.48)
				const scouterFrame = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.08, 0.14), metalMat);
				scouterFrame.position.set(-0.26, -0.71, 0.40);
				anchor.add(scouterFrame);
				const hud = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.12, 0.018), hudMat);
				hud.position.set(-0.14, -0.71, 0.49);
				anchor.add(hud);
				spkmodSkinSanitizeObject(anchor);
				head.add(anchor);
				attachments.push({ parent: head, node: anchor });
			}
		}
		if (rightHand) {
			// Heavy 6-Barrel Spinning Rotary Minigun (built in gun-space: +Y=barrels forward, +Z=top handle UP)
			const mini = new THREE.Group();
			const bodyMat = toon(0x1e293b);
			const steelMat = toon(0x64748b);
			const ammoMat = toon(0x4d7c0f);
			const glowMat = toon(0xf97316, { emissive: 0xea580c, emissiveIntensity: 0.95 });
			const housing = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.34, 14), bodyMat);
			housing.position.set(0, 0.12, 0.02);
			mini.add(housing);
			// Top chainsaw carry handle (+Z)
			const handleBar = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.018, 8, 16, Math.PI), bodyMat);
			handleBar.rotation.y = Math.PI / 2;
			handleBar.position.set(0, 0.12, 0.12);
			mini.add(handleBar);
			// Underslung ammo drum (-Z)
			const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.10, 0.16, 14), ammoMat);
			drum.rotation.z = Math.PI / 2;
			drum.position.set(0, 0.10, -0.11);
			mini.add(drum);
			// Live-spinning 6-barrel rotary cluster (spins around local Y = barrel axis!)
			const barrelCluster = new THREE.Group();
			barrelCluster.position.set(0, 0.56, 0.02);
			for (let i = 0; i < 6; i++) {
				const a = (Math.PI * 2 * i) / 6;
				const b = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.62, 8), steelMat);
				b.position.set(Math.cos(a) * 0.058, 0, Math.sin(a) * 0.058);
				barrelCluster.add(b);
			}
			for (const ry of [-0.14, 0.12, 0.27]) {
				const clamp = new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.082, 0.032, 14), ry > 0.2 ? glowMat : bodyMat);
				clamp.position.y = ry;
				barrelCluster.add(clamp);
			}
			mini.add(barrelCluster);
			animParts.push({ type: "spinY", node: barrelCluster });
			const holder = attachHandProp(rightHand, "spkmod_skin_commando_minigun", mini, [0.5, -0.5, -0.5, 0.5], [0.06, -0.10, 0.04], { hideInSpeakov: true });
			if (holder) holder.rotation.x = 0.22;
		}
	} else {
		const ctx = {
			THREE, toon, avatarRoot, head, spine, pelvis, rightHand, leftHand, reviveHat,
			skeletonBones, attachments, animParts, attachHandProp,
			Q: {
				UP_R: Q_UP_R, UMBRELLA_R: Q_UMBRELLA_R, UP_TILT_R: Q_UP_TILT_R,
				SCYTHE_R: Q_SCYTHE_R, HERO_R: Q_HERO_R, HERO_L: Q_HERO_L,
				ROD_R: Q_ROD_R, GUITAR_R: Q_GUITAR_R, UP_TILT_L: Q_UP_TILT_L,
				BOW_L: Q_BOW_L, SHIELD_L: Q_SHIELD_L, SHURIKEN_L: Q_SHURIKEN_L
			}
		};
		try {
			if (!(await spkmodBuildExtraCostumeSetA(builder, ctx))) {
				if (!(await spkmodBuildExtraCostumeSetB(builder, ctx))) {
					await spkmodBuildExtraCostumeSetC(builder, ctx);
				}
			}
		} catch (err) {
			console.warn("[SpeakiMod+ Skins] Costume builder error:", builder, err);
			spkmodSkinRemoveAttachments({ attachments }, null);
			return null;
		}
	}

	if (typeof shouldAbort === "function" && shouldAbort()) {
		spkmodSkinRemoveAttachments({ attachments }, null);
		return null;
	}
	spkmodSkinOptimizeAttachments(THREE, attachments, animParts);
	return { attachments, animParts };
}

// Extra 3D Costume Builders — Set A (15 costumes: Animals, Cozy & Everyday Jobs, Beach/Miko/Archer)
async function spkmodBuildExtraCostumeSetA(builder, ctx) {
	const { THREE, toon, avatarRoot, head, spine, pelvis, rightHand, leftHand, reviveHat, skeletonBones, attachments, animParts, attachHandProp, Q } = ctx;
	const addHead = (buildFn) => {
		if (!head) return;
		const anchor = spkmodSkinCreateHeadAnchor(avatarRoot, head, reviveHat);
		if (!anchor) return;
		buildFn(anchor);
		spkmodSkinSanitizeObject(anchor);
		head.add(anchor);
		attachments.push({ parent: head, node: anchor });
	};
	const addBody = (bone, name, offset, buildFn) => {
		if (!bone) return;
		const isBackOnSpine = (bone === spine && Array.isArray(offset) && Number(offset[2]) <= -0.35);
		const created = isBackOnSpine
			? spkmodSkinCreateBackAnchor(avatarRoot, skeletonBones, name, new THREE.Vector3(offset[0], offset[1], offset[2]))
			: { parentBone: bone, anchor: spkmodSkinCreateBodyAnchor(avatarRoot, bone, name, new THREE.Vector3(offset[0], offset[1], offset[2]), skeletonBones) };
		if (!created || !created.anchor || !created.parentBone) return;
		buildFn(created.anchor);
		spkmodSkinSanitizeObject(created.anchor);
		created.parentBone.add(created.anchor);
		attachments.push({ parent: created.parentBone, node: created.anchor });
	};

	if (builder === "panda") {
		addHead(anchor => {
			const blackMat = toon(0x18181b);
			const whiteMat = toon(0xf8fafc);
			const band = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.024, 8, 20, Math.PI), whiteMat);
			band.position.set(0, -0.32, 0.02);
			anchor.add(band);
			for (const s of [-1, 1]) {
				const ear = new THREE.Mesh(new THREE.SphereGeometry(0.135, 14, 12), blackMat);
				ear.scale.set(1.0, 0.92, 0.55);
				ear.position.set(s * 0.25, 0.03, 0.02);
				anchor.add(ear);
			}
		});
		if (rightHand) {
			const bamboo = new THREE.Group();
			const stalkMat = toon(0x16a34a);
			const nodeMat = toon(0x86efac);
			const leafMat = toon(0x22c55e, { side: THREE.DoubleSide });
			for (let i = 0; i < 4; i++) {
				const seg = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.038, 0.24, 10), stalkMat);
				seg.position.y = -0.02 + i * 0.25;
				bamboo.add(seg);
				const ring = new THREE.Mesh(new THREE.TorusGeometry(0.038, 0.008, 6, 12), nodeMat);
				ring.rotation.x = Math.PI / 2;
				ring.position.y = 0.10 + i * 0.25;
				bamboo.add(ring);
			}
			for (const [sy, sa] of [[0.62, 0.6], [0.80, -0.7], [0.88, 0.4]]) {
				const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.22, 4), leafMat);
				leaf.scale.set(0.35, 1.0, 1.0);
				leaf.position.set(Math.sin(sa) * 0.11, sy, Math.cos(sa) * 0.05);
				leaf.rotation.z = -sa * 1.1;
				bamboo.add(leaf);
			}
			attachHandProp(rightHand, "spkmod_skin_panda_bamboo", bamboo, Q.HERO_R, [0.03, -0.07, 0.04], { hideInSpeakov: true });
		}
		return true;
	} else if (builder === "mouse") {
		addHead(anchor => {
			const furMat = toon(0x94a3b8);
			const rimMat = toon(0x64748b);
			const pinkMat = toon(0xf9a8d4);
			const band = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.024, 8, 20, Math.PI), rimMat);
			band.position.set(0, -0.32, 0.02);
			anchor.add(band);
			for (const s of [-1, 1]) {
				const ear = new THREE.Group();
				ear.position.set(s * 0.27, 0.02, 0.02);
				const baseRotZ = -s * 0.24;
				ear.rotation.z = baseRotZ;
				ear.rotation.y = -s * 0.14;
				const outer = new THREE.Mesh(new THREE.SphereGeometry(0.205, 16, 14), furMat);
				outer.scale.set(1.0, 0.98, 0.34);
				outer.position.set(0, 0.11, 0);
				ear.add(outer);
				const inner = new THREE.Mesh(new THREE.SphereGeometry(0.142, 14, 12), pinkMat);
				inner.scale.set(1.0, 0.96, 0.22);
				inner.position.set(0, 0.105, 0.048);
				ear.add(inner);
				anchor.add(ear);
				animParts.push({ type: "earWiggle", node: ear, side: s, baseRotZ });
			}
		});
		addBody(pelvis, "spkmod_skin_mouse_tail", [0, -0.14, -0.20], tailAnchor => {
			const tailMat = toon(0xf472b6);
			const tipMat = toon(0xfda4af);
			const tailRoot = new THREE.Group();
			const segs = [
				{ y: -0.02, z: -0.14, rx: -1.52, rTop: 0.026, rBot: 0.032, len: 0.28 },
				{ y:  0.00, z: -0.40, rx: -1.36, rTop: 0.021, rBot: 0.026, len: 0.28 },
				{ y:  0.08, z: -0.63, rx: -0.96, rTop: 0.017, rBot: 0.021, len: 0.24 },
				{ y:  0.23, z: -0.77, rx: -0.42, rTop: 0.013, rBot: 0.017, len: 0.22 },
				{ y:  0.40, z: -0.80, rx:  0.25, rTop: 0.009, rBot: 0.013, len: 0.20 }
			];
			segs.forEach((sg, idx) => {
				const mat = idx === segs.length - 1 ? tipMat : tailMat;
				const m = new THREE.Mesh(new THREE.CylinderGeometry(sg.rTop, sg.rBot, sg.len, 8), mat);
				m.position.set(0, sg.y, sg.z);
				m.rotation.x = sg.rx;
				tailRoot.add(m);
				const joint = new THREE.Mesh(new THREE.SphereGeometry(sg.rBot * 0.98, 8, 6), mat);
				joint.position.set(0, sg.y - Math.cos(sg.rx) * sg.len * 0.48, sg.z - Math.sin(sg.rx) * sg.len * 0.48);
				tailRoot.add(joint);
			});
			const tip = new THREE.Mesh(new THREE.SphereGeometry(0.014, 8, 6), tipMat);
			tip.position.set(0, 0.49, -0.77);
			tailRoot.add(tip);
			tailAnchor.add(tailRoot);
			animParts.push({ type: "tail", node: tailRoot, speed: 5.2, amp: 0.36 });
		});
		if (rightHand) {
			const cheese = new THREE.Group();
			const cheeseMat = toon(0xfacc15, { emissive: 0xca8a04, emissiveIntensity: 0.16 });
			const rindMat = toon(0xeab308);
			const holeMat = toon(0xb45309);
			// Triangular Swiss cheese wedge (3-sided cylinder prism)
			const wedge = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.15, 3), cheeseMat);
			wedge.scale.set(0.85, 1.0, 1.35);
			wedge.position.set(0, 0.16, 0.04);
			wedge.rotation.z = 0.22;
			cheese.add(wedge);
			// Golden cheese crust along the back edge
			const rind = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.155, 0.045), rindMat);
			rind.position.set(0.02, 0.16, -0.11);
			rind.rotation.z = 0.22;
			cheese.add(rind);
			// Iconic Swiss cheese holes on top & sides
			const holes = [
				[0.02, 0.235, 0.02, 0.044],
				[-0.07, 0.232, -0.04, 0.032],
				[0.08, 0.230, -0.05, 0.028],
				[0.10, 0.15, 0.08, 0.036],
				[-0.10, 0.16, 0.07, 0.030],
				[0.01, 0.14, 0.18, 0.034]
			];
			for (const [hx, hy, hz, hr] of holes) {
				const h = new THREE.Mesh(new THREE.SphereGeometry(hr, 10, 8), holeMat);
				h.scale.set(1, 0.55, 1);
				h.position.set(hx, hy, hz);
				cheese.add(h);
			}
			attachHandProp(rightHand, "spkmod_skin_mouse_cheese", cheese, Q.HERO_R, [0.03, -0.06, 0.05], { hideInSpeakov: true });
		}
		return true;
	} else if (builder === "bee") {
		addHead(anchor => {
			const darkMat = toon(0x18181b);
			const goldMat = toon(0xfacc15, { emissive: 0xca8a04, emissiveIntensity: 0.45 });
			for (const s of [-1, 1]) {
				const ant = new THREE.Group();
				ant.position.set(s * 0.14, -0.02, 0.05);
				const baseRotZ = -s * 0.30;
				ant.rotation.z = baseRotZ;
				ant.rotation.x = 0.20;
				const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.018, 0.26, 8), darkMat);
				stalk.position.y = 0.13;
				ant.add(stalk);
				const tip = new THREE.Mesh(new THREE.SphereGeometry(0.052, 10, 8), goldMat);
				tip.position.y = 0.27;
				ant.add(tip);
				anchor.add(ant);
				animParts.push({ type: "earWiggle", node: ant, side: s, baseRotZ });
			}
		});
		addBody(spine, "spkmod_skin_bee_wings", [0, 0.08, -0.70], wingAnchor => {
			const wMat = toon(0xe0f2fe, { emissive: 0xbae6fd, emissiveIntensity: 0.4, transparent: true, opacity: 0.78, side: THREE.DoubleSide });
			for (const side of [-1, 1]) {
				const wing = new THREE.Group();
				wing.position.set(side * 0.16, 0.06, 0);
				const upper = new THREE.Mesh(new THREE.CircleGeometry(0.36, 16), wMat);
				upper.scale.set(1.35, 0.74, 1);
				upper.position.set(side * 0.36, 0.15, -0.04);
				upper.rotation.z = side * 0.30;
				upper.rotation.y = side * 0.22;
				wing.add(upper);
				const lower = new THREE.Mesh(new THREE.CircleGeometry(0.24, 14), wMat);
				lower.scale.set(1.20, 0.76, 1);
				lower.position.set(side * 0.28, -0.10, -0.04);
				lower.rotation.z = -side * 0.22;
				lower.rotation.y = side * 0.22;
				wing.add(lower);
				wingAnchor.add(wing);
				animParts.push({ type: "flutter", node: wing, side });
			}
		});
		if (rightHand) {
			const dipper = new THREE.Group();
			const woodMat = toon(0xd97706);
			const honeyMat = toon(0xfacc15, { emissive: 0xeab308, emissiveIntensity: 0.55 });
			const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.022, 0.74, 8), woodMat);
			stick.position.y = 0.26;
			dipper.add(stick);
			for (let i = 0; i < 4; i++) {
				const groove = new THREE.Mesh(new THREE.TorusGeometry(0.068 - Math.abs(i - 1.5) * 0.012, 0.018, 8, 16), woodMat);
				groove.rotation.x = Math.PI / 2;
				groove.position.y = 0.62 + i * 0.042;
				dipper.add(groove);
			}
			const drip = new THREE.Mesh(new THREE.SphereGeometry(0.042, 10, 8), honeyMat);
			drip.scale.set(0.85, 1.3, 0.85);
			drip.position.set(0.04, 0.58, 0.04);
			dipper.add(drip);
			attachHandProp(rightHand, "spkmod_skin_bee_dipper", dipper, Q.HERO_R, [0.03, -0.07, 0.04], { hideInSpeakov: true });
		}
		return true;
	} else if (builder === "teddy") {
		addHead(anchor => {
			const furMat = toon(0xb45309);
			const innerMat = toon(0xfde68a);
			const bowMat = toon(0xef4444);
			for (const s of [-1, 1]) {
				const ear = new THREE.Mesh(new THREE.SphereGeometry(0.135, 14, 12), furMat);
				ear.scale.set(1.0, 0.94, 0.55);
				ear.position.set(s * 0.24, 0.03, 0.02);
				anchor.add(ear);
				const inn = new THREE.Mesh(new THREE.SphereGeometry(0.078, 12, 10), innerMat);
				inn.scale.set(1.0, 0.92, 0.35);
				inn.position.set(s * 0.24, 0.025, 0.065);
				anchor.add(inn);
			}
			for (const s of [-1, 1]) {
				const wing = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.11, 4), bowMat);
				wing.position.set(0.20 + s * 0.045, 0.14, 0.08);
				wing.rotation.z = s * (Math.PI / 2);
				anchor.add(wing);
			}
		});
		if (rightHand) {
			const pop = new THREE.Group();
			const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.66, 8), toon(0xf8fafc));
			stick.position.y = 0.22;
			pop.add(stick);
			const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.055, 20), toon(0xf472b6, { emissive: 0xdb2777, emissiveIntensity: 0.25 }));
			disc.rotation.x = Math.PI / 2;
			disc.position.y = 0.68;
			pop.add(disc);
			const swirl1 = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.022, 8, 18), toon(0xfef08a));
			swirl1.position.set(0, 0.68, 0.02);
			pop.add(swirl1);
			const swirl2 = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.018, 8, 14), toon(0x38bdf8));
			swirl2.position.set(0, 0.68, 0.026);
			pop.add(swirl2);
			attachHandProp(rightHand, "spkmod_skin_teddy_lollipop", pop, Q.HERO_R, [0.03, -0.08, 0.04], { hideInSpeakov: true });
		}
		return true;
	} else if (builder === "shiba") {
		addHead(anchor => {
			const furMat = toon(0xf59e0b);
			const creamMat = toon(0xfef3c7);
			for (const s of [-1, 1]) {
				const ear = new THREE.Group();
				ear.position.set(s * 0.22, -0.04, 0.03);
				const baseRotZ = -s * 0.30;
				ear.rotation.z = baseRotZ;
				ear.rotation.x = 0.12;
				const outer = new THREE.Mesh(new THREE.ConeGeometry(0.135, 0.28, 4), furMat);
				outer.rotation.y = Math.PI / 4;
				outer.scale.set(1.0, 1.0, 0.56);
				outer.position.y = 0.12;
				ear.add(outer);
				const inner = new THREE.Mesh(new THREE.ConeGeometry(0.082, 0.19, 4), creamMat);
				inner.rotation.y = Math.PI / 4;
				inner.scale.set(1.0, 1.0, 0.42);
				inner.position.set(0, 0.10, 0.032);
				ear.add(inner);
				anchor.add(ear);
				animParts.push({ type: "earWiggle", node: ear, side: s, baseRotZ });
			}
		});
		addBody(pelvis, "spkmod_skin_shiba_tail", [0, -0.14, -0.22], tailAnchor => {
			const furMat = toon(0xf59e0b);
			const tipMat = toon(0xfffbeb);
			const tail = new THREE.Group();
			// Plush curled Shiba Inu tail rooted right at lower back, sweeping out behind veil & curling up into a cream tip
			const puffs = [
				{ y: -0.02, z: -0.08, r: 0.072, cream: false },
				{ y: -0.01, z: -0.22, r: 0.082, cream: false },
				{ y:  0.02, z: -0.36, r: 0.095, cream: false },
				{ y:  0.08, z: -0.50, r: 0.106, cream: false },
				{ y:  0.19, z: -0.61, r: 0.115, cream: false },
				{ y:  0.32, z: -0.66, r: 0.116, cream: false },
				{ y:  0.44, z: -0.62, r: 0.106, cream: false },
				{ y:  0.48, z: -0.53, r: 0.094, cream: true  },
				{ y:  0.41, z: -0.47, r: 0.074, cream: true  }
			];
			for (const pf of puffs) {
				const ball = new THREE.Mesh(new THREE.SphereGeometry(pf.r, 12, 10), pf.cream ? tipMat : furMat);
				ball.scale.set(0.95, 1.05, 1.18);
				ball.position.set(0, pf.y, pf.z);
				tail.add(ball);
			}
			tailAnchor.add(tail);
			animParts.push({ type: "tail", node: tail, speed: 5.2, amp: 0.28 });
		});
		if (rightHand) {
			const bone = new THREE.Group();
			const bMat = toon(0xfffbeb);
			const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.44, 10), bMat);
			shaft.position.y = 0.16;
			bone.add(shaft);
			for (const by of [-0.06, 0.38]) {
				for (const bx of [-0.042, 0.042]) {
					const knob = new THREE.Mesh(new THREE.SphereGeometry(0.052, 10, 8), bMat);
					knob.position.set(bx, by, 0);
					bone.add(knob);
				}
			}
			attachHandProp(rightHand, "spkmod_skin_shiba_bone", bone, Q.HERO_R, [0.03, -0.07, 0.04], { hideInSpeakov: true });
		}
		if (leftHand) {
			// Classic 6-shooter silver & mahogany revolver held pointing down in left hand (gun-space: -Z=barrel, +Y=top)
			const rev = new THREE.Group();
			const woodMat = toon(0x78350f);
			const brassMat = toon(0xd97706);
			const steelMat = toon(0xcbd5e1);
			const darkSteelMat = toon(0x475569);
			const boreMat = toon(0x09090b);
			// Angled wooden grip + brass butt cap
			const grip = new THREE.Mesh(new THREE.BoxGeometry(0.046, 0.17, 0.072), woodMat);
			grip.position.set(0, -0.03, 0.02);
			grip.rotation.x = -0.28;
			rev.add(grip);
			const butt = new THREE.Mesh(new THREE.BoxGeometry(0.050, 0.026, 0.078), brassMat);
			butt.position.set(0, -0.11, 0.042);
			butt.rotation.x = -0.28;
			rev.add(butt);
			// Receiver frame + trigger guard + cocked hammer
			const frame = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.095, 0.18), steelMat);
			frame.position.set(0, 0.085, -0.085);
			rev.add(frame);
			const guard = new THREE.Mesh(new THREE.TorusGeometry(0.038, 0.008, 6, 12), darkSteelMat);
			guard.rotation.y = Math.PI / 2;
			guard.position.set(0, 0.012, -0.075);
			rev.add(guard);
			const hammer = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.052, 0.024), darkSteelMat);
			hammer.position.set(0, 0.145, -0.005);
			hammer.rotation.x = -0.45;
			rev.add(hammer);
			// Iconic 6-chamber revolving cylinder
			const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, 0.105, 12), darkSteelMat);
			cyl.rotation.x = Math.PI / 2;
			cyl.position.set(0, 0.095, -0.105);
			rev.add(cyl);
			// Long revolver barrel + under-barrel ejector rod + front sight + muzzle bore
			const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.025, 0.34, 10), steelMat);
			barrel.rotation.x = Math.PI / 2;
			barrel.position.set(0, 0.105, -0.32);
			rev.add(barrel);
			const ejector = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.22, 8), darkSteelMat);
			ejector.rotation.x = Math.PI / 2;
			ejector.position.set(0, 0.072, -0.26);
			rev.add(ejector);
			const sight = new THREE.Mesh(new THREE.ConeGeometry(0.014, 0.036, 4), darkSteelMat);
			sight.position.set(0, 0.135, -0.465);
			rev.add(sight);
			const bore = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.012, 8), boreMat);
			bore.rotation.x = Math.PI / 2;
			bore.position.set(0, 0.105, -0.488);
			rev.add(bore);
			attachHandProp(leftHand, "spkmod_skin_shiba_revolver", rev, [-0.6456, -0.0087, 0.7301, 0.2235], [0.04, -0.09, 0.04]);
		}
		return true;
	} else if (builder === "shark") {
		addHead(anchor => {
			const finMat = toon(0x0284c7);
			const whiteMat = toon(0xf8fafc);
			const fin = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.36, 4), finMat);
			fin.scale.set(0.32, 1.0, 1.15);
			fin.position.set(0, 0.16, -0.04);
			fin.rotation.x = -0.36;
			anchor.add(fin);
			// Cute jagged shark teeth trim along upper forehead
			for (let i = -3; i <= 3; i++) {
				const tooth = new THREE.Mesh(new THREE.ConeGeometry(0.036, 0.07, 3), whiteMat);
				tooth.position.set(i * 0.068, -0.34, 0.45 - Math.abs(i) * 0.018);
				tooth.rotation.x = Math.PI;
				anchor.add(tooth);
			}
		});
		addBody(pelvis, "spkmod_skin_shark_tail", [0, -0.13, -0.20], tailAnchor => {
			const sharkMat = toon(0x0284c7);
			const tail = new THREE.Group();
			// Continuous tapered shark tail rooted directly inside lower back so it never floats even in Wide Body mode
			const body = new THREE.Mesh(new THREE.ConeGeometry(0.145, 0.78, 10), sharkMat);
			body.rotation.x = -Math.PI / 2;
			body.position.set(0, 0.03, -0.36);
			tail.add(body);
			const topFluke = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.34, 4), sharkMat);
			topFluke.scale.set(0.28, 1.0, 1.0);
			topFluke.position.set(0, 0.14, -0.78);
			topFluke.rotation.x = -0.75;
			tail.add(topFluke);
			const botFluke = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.24, 4), sharkMat);
			botFluke.scale.set(0.28, 1.0, 1.0);
			botFluke.position.set(0, -0.06, -0.76);
			botFluke.rotation.x = -2.35;
			tail.add(botFluke);
			tailAnchor.add(tail);
			animParts.push({ type: "tail", node: tail, speed: 3.8, amp: 0.26 });
		});
		if (rightHand) {
			// Anchor held as a forward halberd/weapon (ring pommel at hand, heavy curved flukes out front!)
			const anchorProp = new THREE.Group();
			const ironMat = toon(0x334155);
			const goldMat = toon(0xfacc15);
			const ring = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.016, 8, 14), goldMat);
			ring.position.y = -0.18;
			anchorProp.add(ring);
			const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.032, 0.82, 10), ironMat);
			shaft.position.y = 0.26;
			anchorProp.add(shaft);
			const cross = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.05, 0.05), goldMat);
			cross.position.y = 0.12;
			anchorProp.add(cross);
			const fluke = new THREE.Mesh(new THREE.TorusGeometry(0.20, 0.034, 8, 14, Math.PI), ironMat);
			fluke.position.y = 0.56;
			anchorProp.add(fluke);
			for (const s of [-1, 1]) {
				const tip = new THREE.Mesh(new THREE.ConeGeometry(0.052, 0.11, 4), ironMat);
				tip.position.set(s * 0.21, 0.56, 0);
				tip.rotation.z = s * Math.PI;
				anchorProp.add(tip);
			}
			attachHandProp(rightHand, "spkmod_skin_shark_anchor", anchorProp, Q.HERO_R, [0.03, -0.12, 0.06], { hideInSpeakov: true });
		}
		return true;
	} else if (builder === "reindeer") {
		addHead(anchor => {
			const antlerMat = toon(0x78350f);
			const noseMat = toon(0xef4444, { emissive: 0xdc2626, emissiveIntensity: 0.95 });
			for (const s of [-1, 1]) {
				const ant = new THREE.Group();
				ant.position.set(s * 0.18, -0.03, 0.02);
				ant.rotation.z = -s * 0.38;
				const main = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.032, 0.44, 8), antlerMat);
				main.position.y = 0.22;
				ant.add(main);
				for (const [py, rot] of [[0.18, 0.65], [0.32, -0.60], [0.38, 0.55]]) {
					const prong = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.02, 0.18, 6), antlerMat);
					prong.position.set(s * (rot > 0 ? 0.06 : -0.05), py, 0.02);
					prong.rotation.z = -s * rot;
					ant.add(prong);
				}
				anchor.add(ant);
			}
			// Glowing Rudolph red nose calibrated just below eye line
			const nose = new THREE.Mesh(new THREE.SphereGeometry(0.058, 12, 10), noseMat);
			nose.position.set(0, -0.76, 0.49);
			anchor.add(nose);
		});
		if (rightHand) {
			const staff = new THREE.Group();
			const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.024, 0.96, 8), toon(0xdc2626));
			pole.position.y = 0.36;
			staff.add(pole);
			const bell = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 12), toon(0xfacc15, { emissive: 0xca8a04, emissiveIntensity: 0.45 }));
			bell.position.y = 0.88;
			staff.add(bell);
			const bow = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.022, 8, 14), toon(0x16a34a));
			bow.rotation.x = Math.PI / 2;
			bow.position.y = 0.78;
			staff.add(bow);
			attachHandProp(rightHand, "spkmod_skin_reindeer_bellstaff", staff, Q.HERO_R, [0.03, -0.07, 0.04], { hideInSpeakov: true });
		}
		return true;
	} else if (builder === "graduate") {
		addHead(anchor => {
			const capMat = toon(0x1e1b4b);
			const goldMat = toon(0xfacc15, { emissive: 0xb45309, emissiveIntensity: 0.35 });
			const cap = new THREE.Group();
			cap.position.set(0, -0.05, 0);
			const base = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.27, 0.14, 18), capMat);
			base.position.y = 0.07;
			cap.add(base);
			const board = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.032, 0.56), capMat);
			board.position.y = 0.15;
			board.rotation.y = Math.PI / 4;
			cap.add(board);
			const button = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 8), goldMat);
			button.position.y = 0.175;
			cap.add(button);
			const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.28, 6), goldMat);
			cord.position.set(0.24, 0.12, 0.14);
			cord.rotation.z = 0.45;
			cap.add(cord);
			const tassel = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.12, 8), goldMat);
			tassel.position.set(0.32, -0.02, 0.18);
			cap.add(tassel);
			anchor.add(cap);
		});
		if (rightHand) {
			const scroll = new THREE.Group();
			const paper = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.44, 14), toon(0xfefce8));
			paper.position.y = 0.16;
			scroll.add(paper);
			const ribbon = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, 0.06, 14), toon(0xdc2626));
			ribbon.position.y = 0.16;
			scroll.add(ribbon);
			attachHandProp(rightHand, "spkmod_skin_graduate_diploma", scroll, Q.HERO_R, [0.03, -0.07, 0.04], { hideInSpeakov: true });
		}
		return true;
	} else if (builder === "painter") {
		addHead(anchor => {
			const beretMat = toon(0xe11d48);
			const beret = new THREE.Group();
			beret.position.set(0.04, -0.05, 0);
			const cap = new THREE.Mesh(new THREE.SphereGeometry(0.31, 18, 12), beretMat);
			cap.scale.set(1.15, 0.42, 1.08);
			cap.position.y = 0.10;
			cap.rotation.z = -0.22;
			beret.add(cap);
			const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, 0.09, 8), beretMat);
			stem.position.set(0.03, 0.24, 0);
			beret.add(stem);
			anchor.add(beret);
		});
		if (rightHand) {
			const brush = new THREE.Group();
			const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.032, 0.72, 10), toon(0xd97706));
			handle.position.y = 0.24;
			brush.add(handle);
			const ferrule = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.032, 0.10, 10), toon(0xe2e8f0));
			ferrule.position.y = 0.64;
			brush.add(ferrule);
			const bristle = new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.18, 10), toon(0x38bdf8, { emissive: 0x0284c7, emissiveIntensity: 0.45 }));
			bristle.position.y = 0.78;
			brush.add(bristle);
			attachHandProp(rightHand, "spkmod_skin_painter_brush", brush, Q.HERO_R, [0.03, -0.07, 0.04], { hideInSpeakov: true });
		}
		if (leftHand) {
			const pal = new THREE.Group();
			const board = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.20, 0.024, 18), toon(0xd97706));
			board.scale.set(1.15, 1.0, 0.88);
			board.position.y = 0.08;
			pal.add(board);
			const cols = [0xef4444, 0xfacc15, 0x22c55e, 0x3b82f6, 0xe879f9];
			for (let i = 0; i < cols.length; i++) {
				const a = -0.8 + i * 0.55;
				const dab = new THREE.Mesh(new THREE.SphereGeometry(0.036, 10, 8), toon(cols[i]));
				dab.scale.set(1.0, 0.45, 1.0);
				dab.position.set(Math.cos(a) * 0.13, 0.10, Math.sin(a) * 0.11);
				pal.add(dab);
			}
			attachHandProp(leftHand, "spkmod_skin_painter_palette", pal, Q.UP_TILT_L, [0.03, -0.10, -0.06]);
		}
		return true;
	} else if (builder === "nurse") {
		addHead(anchor => {
			const whiteMat = toon(0xffffff);
			const redMat = toon(0xef4444);
			const cap = new THREE.Group();
			cap.position.set(0, -0.04, 0.04);
			const plate = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.19, 0.06), whiteMat);
			plate.position.y = 0.10;
			cap.add(plate);
			const crossV = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.12, 0.075), redMat);
			crossV.position.y = 0.10;
			const crossH = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.045, 0.075), redMat);
			crossH.position.y = 0.10;
			cap.add(crossV, crossH);
			anchor.add(cap);
		});
		if (rightHand) {
			const syr = new THREE.Group();
			const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.062, 0.44, 14), toon(0xe0f2fe, { transparent: true, opacity: 0.72 }));
			barrel.position.y = 0.24;
			syr.add(barrel);
			const fluid = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, 0.26, 12), toon(0xf472b6, { emissive: 0xec4899, emissiveIntensity: 0.65 }));
			fluid.position.y = 0.30;
			syr.add(fluid);
			const plunger = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.22, 8), toon(0xf8fafc));
			plunger.position.y = -0.04;
			syr.add(plunger);
			const thumb = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.025, 12), toon(0xef4444));
			thumb.position.y = -0.15;
			syr.add(thumb);
			const needle = new THREE.Mesh(new THREE.ConeGeometry(0.018, 0.28, 8), toon(0xe2e8f0));
			needle.position.y = 0.60;
			syr.add(needle);
			attachHandProp(rightHand, "spkmod_skin_nurse_syringe", syr, Q.HERO_R, [0.03, -0.08, 0.04], { hideInSpeakov: true });
		}
		if (leftHand) {
			const kit = new THREE.Group();
			const box = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.20, 0.12), toon(0xffffff));
			box.position.y = -0.12;
			kit.add(box);
			const handle = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.014, 6, 12, Math.PI), toon(0xef4444));
			handle.position.y = -0.02;
			kit.add(handle);
			const cv = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.11, 0.132), toon(0xef4444));
			cv.position.y = -0.12;
			const ch = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.04, 0.132), toon(0xef4444));
			ch.position.y = -0.12;
			kit.add(cv, ch);
			attachHandProp(leftHand, "spkmod_skin_nurse_medkit", kit, Q.UP_TILT_L, [0.04, -0.09, -0.06]);
		}
		return true;
	} else if (builder === "police") {
		addHead(anchor => {
			const navyMat = toon(0x1e3a8a);
			const darkMat = toon(0x0f172a);
			const goldMat = toon(0xfacc15, { emissive: 0xb45309, emissiveIntensity: 0.4 });
			const cap = new THREE.Group();
			cap.position.set(0, -0.06, 0);
			const band = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.28, 0.10, 20), darkMat);
			band.position.y = 0.05;
			cap.add(band);
			const top = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.26, 0.14, 20), navyMat);
			top.position.y = 0.16;
			cap.add(top);
			const visor = new THREE.Mesh(new THREE.CylinderGeometry(0.29, 0.30, 0.024, 18, 1, false, -Math.PI * 0.38, Math.PI * 0.76), darkMat);
			visor.position.set(0, 0.01, 0.14);
			cap.add(visor);
			const badge = new THREE.Mesh(new THREE.OctahedronGeometry(0.055, 0), goldMat);
			badge.position.set(0, 0.16, 0.30);
			cap.add(badge);
			anchor.add(cap);
		});
		if (rightHand) {
			const baton = new THREE.Group();
			const darkMat = toon(0x18181b);
			const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.028, 0.66, 10), darkMat);
			stick.position.y = 0.24;
			baton.add(stick);
			const sideGrip = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.14, 8), darkMat);
			sideGrip.rotation.x = Math.PI / 2;
			sideGrip.position.set(0, 0.12, 0.07);
			baton.add(sideGrip);
			attachHandProp(rightHand, "spkmod_skin_police_baton", baton, Q.HERO_R, [0.03, -0.07, 0.04], { hideInSpeakov: true });
		}
		if (leftHand) {
			const sign = new THREE.Group();
			const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.44, 8), toon(0xe2e8f0));
			pole.position.y = 0.15;
			sign.add(pole);
			const octFace = new THREE.Group();
			octFace.position.y = 0.46;
			octFace.rotation.z = Math.PI / 8;
			const oct = new THREE.Mesh(new THREE.CylinderGeometry(0.162, 0.162, 0.024, 8), toon(0xdc2626));
			oct.rotation.x = Math.PI / 2;
			octFace.add(oct);
			const rim = new THREE.Mesh(new THREE.TorusGeometry(0.168, 0.022, 8, 8), toon(0xffffff));
			octFace.add(rim);
			sign.add(octFace);
			const bar = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.044, 0.032), toon(0xffffff));
			bar.position.y = 0.46;
			sign.add(bar);
			attachHandProp(leftHand, "spkmod_skin_police_sign", sign, Q.UP_TILT_L, [0.04, -0.16, 0.05]);
		}
		return true;
	} else if (builder === "barista") {
		addHead(anchor => {
			const cupMat = toon(0xf8fafc);
			const sleeveMat = toon(0xb45309);
			const coffeeMat = toon(0x451a03);
			const miniCup = new THREE.Group();
			miniCup.position.set(0, -0.05, 0);
			const saucer = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.24, 0.025, 18), cupMat);
			saucer.position.y = 0.02;
			miniCup.add(saucer);
			const body = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.14, 0.24, 18), cupMat);
			body.position.y = 0.14;
			miniCup.add(body);
			const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.172, 0.155, 0.09, 18), sleeveMat);
			sleeve.position.y = 0.14;
			miniCup.add(sleeve);
			const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.04, 18), coffeeMat);
			lid.position.y = 0.27;
			miniCup.add(lid);
			anchor.add(miniCup);
		});
		if (rightHand) {
			const latte = new THREE.Group();
			const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.075, 0.26, 16), toon(0xf8fafc));
			cup.position.y = 0.08;
			latte.add(cup);
			const wrap = new THREE.Mesh(new THREE.CylinderGeometry(0.098, 0.086, 0.09, 16), toon(0xb45309));
			wrap.position.y = 0.08;
			latte.add(wrap);
			const foam = new THREE.Mesh(new THREE.SphereGeometry(0.098, 12, 10), toon(0xfef3c7));
			foam.scale.set(1.0, 0.55, 1.0);
			foam.position.y = 0.22;
			latte.add(foam);
			const straw = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.18, 8), toon(0x16a34a));
			straw.position.set(0.03, 0.30, 0);
			straw.rotation.z = -0.22;
			latte.add(straw);
			attachHandProp(rightHand, "spkmod_skin_barista_latte", latte, Q.UP_TILT_R, [0.03, -0.12, 0.08], { hideInSpeakov: true });
		}
		if (leftHand) {
			const crois = new THREE.Group();
			const pastryMat = toon(0xd97706);
			const arc = new THREE.Mesh(new THREE.TorusGeometry(0.10, 0.048, 8, 14, Math.PI * 1.15), pastryMat);
			arc.position.y = 0.08;
			crois.add(arc);
			attachHandProp(leftHand, "spkmod_skin_barista_croissant", crois, Q.UP_TILT_L, [0.04, -0.15, 0.04]);
		}
		return true;
	} else if (builder === "firefighter") {
		addHead(anchor => {
			const redMat = toon(0xdc2626);
			const goldMat = toon(0xfacc15, { emissive: 0xb45309, emissiveIntensity: 0.4 });
			const helm = new THREE.Group();
			helm.position.set(0, -0.08, 0);
			const dome = new THREE.Mesh(new THREE.SphereGeometry(0.32, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.6), redMat);
			dome.position.y = 0.02;
			helm.add(dome);
			const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.40, 0.44, 0.035, 22), redMat);
			brim.scale.set(0.95, 1.0, 1.22);
			brim.position.set(0, 0.03, -0.05);
			helm.add(brim);
			const crest = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.10, 0.38), goldMat);
			crest.position.set(0, 0.32, -0.02);
			helm.add(crest);
			const shield = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.17, 0.04), goldMat);
			shield.position.set(0, 0.17, 0.30);
			helm.add(shield);
			anchor.add(helm);
		});
		if (rightHand) {
			const axe = new THREE.Group();
			const haft = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.028, 0.92, 10), toon(0xd97706));
			haft.position.y = 0.34;
			axe.add(haft);
			// Cutting blade faces outward/forward (-Z under Q_HERO_R); pick faces back (+Z)
			const blade = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.22, 0.24), toon(0xdc2626));
			blade.position.set(0, 0.72, -0.09);
			axe.add(blade);
			const edge = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.24, 0.05), toon(0xf1f5f9));
			edge.position.set(0, 0.72, -0.21);
			axe.add(edge);
			const pick = new THREE.Mesh(new THREE.ConeGeometry(0.038, 0.18, 4), toon(0x334155));
			pick.rotation.x = Math.PI / 2;
			pick.position.set(0, 0.74, 0.10);
			axe.add(pick);
			attachHandProp(rightHand, "spkmod_skin_firefighter_axe", axe, Q.HERO_R, [0.03, -0.10, 0.05], { hideInSpeakov: true });
		}
		if (leftHand) {
			const ext = new THREE.Group();
			const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.34, 14), toon(0xdc2626));
			tank.position.y = -0.14;
			ext.add(tank);
			const valve = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 0.07, 10), toon(0xfacc15));
			valve.position.y = 0.06;
			ext.add(valve);
			const horn = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.14, 10), toon(0x18181b));
			horn.rotation.x = Math.PI / 2;
			horn.position.set(0, 0.06, 0.10);
			ext.add(horn);
			attachHandProp(leftHand, "spkmod_skin_firefighter_ext", ext, Q.UP_TILT_L, [0.04, -0.15, 0.04]);
		}
		return true;
	} else if (builder === "archer") {
		addHead(anchor => {
			const greenMat = toon(0x15803d);
			const redMat = toon(0xef4444);
			const hat = new THREE.Group();
			hat.position.set(0, -0.06, 0);
			const cap = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.38, 12), greenMat);
			cap.scale.set(0.85, 1.0, 1.35);
			cap.position.set(0, 0.16, -0.02);
			cap.rotation.x = -0.35;
			hat.add(cap);
			const fold = new THREE.Mesh(new THREE.TorusGeometry(0.27, 0.042, 8, 18), toon(0x166534));
			fold.rotation.x = Math.PI / 2;
			fold.position.y = 0.04;
			hat.add(fold);
			const feather = new THREE.Mesh(new THREE.ConeGeometry(0.042, 0.34, 6), redMat);
			feather.position.set(0.20, 0.24, -0.06);
			feather.rotation.z = -0.45;
			feather.rotation.x = -0.25;
			hat.add(feather);
			anchor.add(hat);
		});
		if (leftHand) {
			// Recurve bow held cleanly in front of left hand (belly grip at z=0, limbs & string curving slightly back to z=-0.246)
			const bow = new THREE.Group();
			const woodMat = toon(0x92400e);
			const stringMat = toon(0xf8fafc);
			const arc = new THREE.Mesh(new THREE.TorusGeometry(0.50, 0.026, 8, 22, Math.PI * 0.66), woodMat);
			arc.rotation.y = -Math.PI / 2;
			arc.rotation.z = -Math.PI * 0.33;
			arc.position.z = -0.50;
			bow.add(arc);
			const str = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.86, 6), stringMat);
			str.position.z = -0.246;
			bow.add(str);
			attachHandProp(leftHand, "spkmod_skin_archer_bow", bow, Q.BOW_L, [0.03, -0.15, -0.14]);
		}
		if (rightHand) {
			const arrow = new THREE.Group();
			const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.82, 8), toon(0xd97706));
			shaft.position.y = 0.32;
			arrow.add(shaft);
			const tip = new THREE.Mesh(new THREE.ConeGeometry(0.042, 0.14, 4), toon(0x4ade80, { emissive: 0x22c55e, emissiveIntensity: 0.9 }));
			tip.position.y = 0.78;
			arrow.add(tip);
			const fletch = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.12, 0.012), toon(0xef4444));
			fletch.position.y = -0.04;
			arrow.add(fletch);
			attachHandProp(rightHand, "spkmod_skin_archer_arrow", arrow, Q.HERO_R, [0.03, -0.07, 0.04], { hideInSpeakov: true });
		}
		return true;
	} else if (builder === "beach") {
		addHead(anchor => {
			const strawMat = toon(0xfde047);
			const ribbonMat = toon(0x38bdf8);
			const flowerMat = toon(0xf43f5e);
			const hat = new THREE.Group();
			hat.position.set(0, -0.06, 0);
			const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.56, 0.025, 26), strawMat);
			brim.position.y = 0.02;
			hat.add(brim);
			const band = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.28, 0.06, 20), ribbonMat);
			band.position.y = 0.06;
			hat.add(band);
			const dome = new THREE.Mesh(new THREE.SphereGeometry(0.26, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), strawMat);
			dome.position.y = 0.07;
			hat.add(dome);
			// Hibiscus flower on side of hat
			for (let i = 0; i < 5; i++) {
				const a = (Math.PI * 2 * i) / 5;
				const pet = new THREE.Mesh(new THREE.SphereGeometry(0.052, 8, 8), flowerMat);
				pet.position.set(0.28 + Math.cos(a) * 0.045, 0.09 + Math.sin(a) * 0.045, 0.14);
				hat.add(pet);
			}
			anchor.add(hat);
		});
		if (rightHand) {
			const pop = new THREE.Group();
			const stick = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.24, 0.014), toon(0xd97706));
			stick.position.y = 0.04;
			pop.add(stick);
			const topIce = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.24, 0.06), toon(0x38bdf8, { emissive: 0x0ea5e9, emissiveIntensity: 0.4 }));
			topIce.position.y = 0.26;
			pop.add(topIce);
			const tipIce = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.12, 0.062), toon(0xf472b6, { emissive: 0xec4899, emissiveIntensity: 0.45 }));
			tipIce.position.y = 0.36;
			pop.add(tipIce);
			attachHandProp(rightHand, "spkmod_skin_beach_popsicle", pop, Q.UP_TILT_R, [0.04, -0.15, 0.09], { hideInSpeakov: true });
		}
		if (leftHand) {
			const ball = new THREE.Group();
			const ballSpin = new THREE.Group();
			ballSpin.position.y = 0.08;
			const b = new THREE.Mesh(new THREE.SphereGeometry(0.17, 16, 14), toon(0xffffff));
			ballSpin.add(b);
			const cols = [0xef4444, 0xfacc15, 0x38bdf8];
			for (let i = 0; i < 3; i++) {
				const stripe = new THREE.Mesh(new THREE.TorusGeometry(0.168, 0.022, 6, 18), toon(cols[i]));
				stripe.rotation.y = (Math.PI * i) / 3;
				ballSpin.add(stripe);
			}
			ball.add(ballSpin);
			animParts.push({ type: "spinY", node: ballSpin });
			attachHandProp(leftHand, "spkmod_skin_beach_ball", ball, Q.UP_TILT_L, [0.04, -0.14, 0.04]);
		}
		return true;
	} else if (builder === "miko") {
		addHead(anchor => {
			const pinkMat = toon(0xf472b6, { emissive: 0xdb2777, emissiveIntensity: 0.25 });
			const palePinkMat = toon(0xfbcfe8, { emissive: 0xf472b6, emissiveIntensity: 0.25 });
			const whiteMat = toon(0xffffff);
			const goldMat = toon(0xfacc15);
			const leafMat = toon(0x4ade80);
			const flower = new THREE.Group();
			// Sit flush and tangent on the front-left slope of the veil just above the headband
			flower.position.set(0.27, -0.20, 0.36);
			flower.rotation.order = "YXZ";
			flower.rotation.y = 0.58;
			flower.rotation.x = -0.46;
			for (let i = 0; i < 5; i++) {
				const a = (Math.PI * 2 * i) / 5;
				const pet = new THREE.Mesh(new THREE.SphereGeometry(0.062, 10, 8), pinkMat);
				pet.scale.set(1.0, 1.0, 0.42);
				pet.position.set(Math.cos(a) * 0.064, Math.sin(a) * 0.064, 0.01);
				flower.add(pet);
			}
			const center = new THREE.Mesh(new THREE.SphereGeometry(0.034, 8, 8), goldMat);
			center.position.z = 0.03;
			flower.add(center);
			// Companion mini blossom + tiny sakura leaves tucked beside it
			const mini = new THREE.Group();
			mini.position.set(0.11, -0.07, -0.01);
			mini.scale.setScalar(0.62);
			for (let i = 0; i < 5; i++) {
				const a = (Math.PI * 2 * i) / 5 + 0.3;
				const pet = new THREE.Mesh(new THREE.SphereGeometry(0.058, 8, 6), palePinkMat);
				pet.scale.set(1.0, 1.0, 0.42);
				pet.position.set(Math.cos(a) * 0.06, Math.sin(a) * 0.06, 0.01);
				mini.add(pet);
			}
			const miniCore = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 6), goldMat);
			miniCore.position.z = 0.03;
			mini.add(miniCore);
			flower.add(mini);
			for (const [lx, ly, rz] of [[-0.09, -0.06, 0.65], [0.05, 0.09, -0.45]]) {
				const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.095, 4), leafMat);
				leaf.scale.set(1.0, 1.0, 0.35);
				leaf.position.set(lx, ly, -0.01);
				leaf.rotation.z = rz;
				flower.add(leaf);
			}
			anchor.add(flower);
			// Orbiting cherry blossom petals
			for (let i = 0; i < 4; i++) {
				const petal = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.045, 0.014), i % 2 === 0 ? pinkMat : whiteMat);
				anchor.add(petal);
				animParts.push({ type: "orbit", node: petal, radius: 0.56, baseY: 0.06 + (i % 2) * 0.12, phase: (Math.PI * 2 * i) / 4 });
			}
		});
		if (rightHand) {
			const gohei = new THREE.Group();
			const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.022, 0.78, 8), toon(0xd97706));
			stick.position.y = 0.30;
			gohei.add(stick);
			const paperMat = toon(0xffffff, { side: THREE.DoubleSide });
			for (const s of [-1, 1]) {
				for (let j = 0; j < 3; j++) {
					const zig = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.11, 0.016), paperMat);
					zig.position.set(s * (0.08 + j * 0.03), 0.66 - j * 0.11, 0);
					zig.rotation.z = s * (j % 2 === 0 ? -0.35 : 0.35);
					gohei.add(zig);
				}
			}
			attachHandProp(rightHand, "spkmod_skin_miko_gohei", gohei, Q.HERO_R, [0.03, -0.07, 0.04], { hideInSpeakov: true });
		}
		return true;
	}
	return false;
}

// Extra 3D Costume Builders — Set B (15 costumes: Fantasy, Sci-Fi, Mythic & Legendary)
async function spkmodBuildExtraCostumeSetB(builder, ctx) {
	const { THREE, toon, avatarRoot, head, spine, pelvis, rightHand, leftHand, reviveHat, skeletonBones, attachments, animParts, attachHandProp, Q } = ctx;
	const addHead = (buildFn) => {
		if (!head) return;
		const anchor = spkmodSkinCreateHeadAnchor(avatarRoot, head, reviveHat);
		if (!anchor) return;
		buildFn(anchor);
		spkmodSkinSanitizeObject(anchor);
		head.add(anchor);
		attachments.push({ parent: head, node: anchor });
	};
	const addBody = (bone, name, offset, buildFn) => {
		if (!bone) return;
		const isBackOnSpine = (bone === spine && Array.isArray(offset) && Number(offset[2]) <= -0.35);
		const created = isBackOnSpine
			? spkmodSkinCreateBackAnchor(avatarRoot, skeletonBones, name, new THREE.Vector3(offset[0], offset[1], offset[2]))
			: { parentBone: bone, anchor: spkmodSkinCreateBodyAnchor(avatarRoot, bone, name, new THREE.Vector3(offset[0], offset[1], offset[2]), skeletonBones) };
		if (!created || !created.anchor || !created.parentBone) return;
		buildFn(created.anchor);
		spkmodSkinSanitizeObject(created.anchor);
		created.parentBone.add(created.anchor);
		attachments.push({ parent: created.parentBone, node: created.anchor });
	};

	if (builder === "alchemist") {
		addHead(anchor => {
			const brassMat = toon(0xd97706);
			const greenMat = toon(0x4ade80, { emissive: 0x22c55e, emissiveIntensity: 0.9 });
			const strapMat = toon(0x451a03);
			const gog = new THREE.Group();
			gog.position.set(0, -0.34, 0.46);
			// Asymmetric alchemist magnifying lenses
			const bigCup = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.11, 16), brassMat);
			bigCup.rotation.x = Math.PI / 2;
			bigCup.position.set(0.14, 0, 0.02);
			gog.add(bigCup);
			const bigLens = new THREE.Mesh(new THREE.CircleGeometry(0.09, 14), greenMat);
			bigLens.position.set(0.14, 0, 0.078);
			gog.add(bigLens);
			const smCup = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.06, 14), brassMat);
			smCup.rotation.x = Math.PI / 2;
			smCup.position.set(-0.13, 0, 0);
			gog.add(smCup);
			const smLens = new THREE.Mesh(new THREE.CircleGeometry(0.06, 12), toon(0x38bdf8, { emissive: 0x0284c7, emissiveIntensity: 0.6 }));
			smLens.position.set(-0.13, 0, 0.032);
			gog.add(smLens);
			const strap = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.024, 8, 24), strapMat);
			strap.rotation.x = Math.PI / 2;
			strap.position.set(0, 0, -0.44);
			gog.add(strap);
			anchor.add(gog);
		});
		if (rightHand) {
			const flask = new THREE.Group();
			const glassMat = toon(0xe0f2fe, { transparent: true, opacity: 0.48 });
			const liqMat = toon(0x4ade80, { emissive: 0x22c55e, emissiveIntensity: 0.95 });
			const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.125, 14, 12), glassMat);
			bulb.position.y = 0.08;
			flask.add(bulb);
			const liq = new THREE.Mesh(new THREE.SphereGeometry(0.105, 12, 10), liqMat);
			liq.position.y = 0.06;
			flask.add(liq);
			const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.052, 0.14, 12), glassMat);
			neck.position.y = 0.24;
			flask.add(neck);
			const bubble = new THREE.Mesh(new THREE.SphereGeometry(0.04, 10, 8), liqMat);
			bubble.position.y = 0.36;
			flask.add(bubble);
			animParts.push({ type: "floatY", node: bubble, baseY: 0.36 });
			attachHandProp(rightHand, "spkmod_skin_alchemist_flask", flask, Q.UP_TILT_R, [0.03, -0.13, 0.08], { hideInSpeakov: true });
		}
		if (leftHand) {
			const elixir = new THREE.Group();
			const body = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.085, 0.22, 12), toon(0xe879f9, { emissive: 0xc026d3, emissiveIntensity: 0.85 }));
			body.position.y = 0.08;
			elixir.add(body);
			const cork = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.03, 0.06, 10), toon(0xb45309));
			cork.position.y = 0.22;
			elixir.add(cork);
			attachHandProp(leftHand, "spkmod_skin_alchemist_elixir", elixir, Q.UP_TILT_L, [0.04, -0.15, 0.04]);
		}
		return true;
	} else if (builder === "ninja") {
		addHead(anchor => {
			const clothMat = toon(0x18181b);
			const plateMat = toon(0xcbd5e1, { emissive: 0x334155, emissiveIntensity: 0.25 });
			const band = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.032, 8, 24), clothMat);
			band.rotation.x = Math.PI / 2;
			band.position.set(0, -0.34, 0.02);
			anchor.add(band);
			const plate = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.085, 0.035), plateMat);
			plate.position.set(0, -0.34, 0.47);
			anchor.add(plate);
			for (const s of [-1, 1]) {
				const tail = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.34, 0.02), clothMat);
				tail.position.set(s * 0.06, -0.45, -0.46);
				tail.rotation.z = s * 0.22;
				tail.rotation.x = 0.40;
				anchor.add(tail);
				animParts.push({ type: "cape", node: tail, baseRotX: 0.40 });
			}
		});
		if (rightHand) {
			const kunai = new THREE.Group();
			const steelMat = toon(0xcbd5e1, { emissive: 0x475569, emissiveIntensity: 0.25 });
			const ring = new THREE.Mesh(new THREE.TorusGeometry(0.042, 0.012, 8, 14), steelMat);
			ring.position.y = -0.10;
			kunai.add(ring);
			const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.18, 8), toon(0xdc2626));
			grip.position.y = 0.02;
			kunai.add(grip);
			const blade = new THREE.Mesh(new THREE.ConeGeometry(0.068, 0.38, 4), steelMat);
			blade.scale.set(0.35, 1.0, 1.0);
			blade.position.y = 0.30;
			kunai.add(blade);
			attachHandProp(rightHand, "spkmod_skin_ninja_kunai", kunai, Q.HERO_R, [0.03, -0.07, 0.04], { hideInSpeakov: true });
		}
		if (leftHand) {
			const shuriken = new THREE.Group();
			const steelMat = toon(0xe2e8f0, { emissive: 0x38bdf8, emissiveIntensity: 0.35 });
			const spinner = new THREE.Group();
			const hub = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.018, 8, 14), toon(0x18181b));
			spinner.add(hub);
			for (let i = 0; i < 4; i++) {
				const a = (Math.PI * 2 * i) / 4;
				const blade = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.22, 4), steelMat);
				blade.scale.set(1.0, 1.0, 0.22);
				blade.position.set(Math.cos(a) * 0.14, Math.sin(a) * 0.14, 0);
				blade.rotation.z = a - Math.PI / 2;
				spinner.add(blade);
			}
			shuriken.add(spinner);
			spinner.scale.setScalar(0.86);
			animParts.push({ type: "floatY", node: spinner, baseY: 0 });
			attachHandProp(leftHand, "spkmod_skin_ninja_shuriken", shuriken, Q.SHURIKEN_L, [0.03, -0.15, -0.14]);
		}
		return true;
	} else if (builder === "viking") {
		addHead(anchor => {
			const ironMat = toon(0x64748b);
			const goldMat = toon(0xd97706);
			const hornMat = toon(0xfef3c7);
			const helm = new THREE.Group();
			helm.position.set(0, -0.08, 0);
			const dome = new THREE.Mesh(new THREE.SphereGeometry(0.33, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.60), ironMat);
			dome.position.y = 0.02;
			helm.add(dome);
			const rim = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.032, 8, 22), goldMat);
			rim.rotation.x = Math.PI / 2;
			rim.position.y = 0.03;
			helm.add(rim);
			for (const s of [-1, 1]) {
				const h1 = new THREE.Mesh(new THREE.ConeGeometry(0.072, 0.26, 10), hornMat);
				h1.position.set(s * 0.34, 0.14, 0);
				h1.rotation.z = -s * 1.15;
				helm.add(h1);
				const h2 = new THREE.Mesh(new THREE.ConeGeometry(0.048, 0.24, 10), hornMat);
				h2.position.set(s * 0.44, 0.30, 0);
				h2.rotation.z = -s * 0.35;
				helm.add(h2);
			}
			anchor.add(helm);
		});
		const makeBattleAxe = () => {
			const axe = new THREE.Group();
			const haft = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.028, 0.84, 10), toon(0x78350f));
			haft.position.y = 0.30;
			axe.add(haft);
			for (const s of [-1, 1]) {
				const headBlade = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.032, 12, 1, false, -Math.PI * 0.4, Math.PI * 0.8), toon(0xcbd5e1));
				headBlade.rotation.z = Math.PI / 2;
				headBlade.rotation.y = s > 0 ? 0 : Math.PI;
				headBlade.position.set(0, 0.66, s * 0.06);
				axe.add(headBlade);
			}
			return axe;
		};
		// Dual battle axes angled cleanly outward-right & outward-left (with vertical double blades) so walking swings never clip body/veil
		if (rightHand) attachHandProp(rightHand, "spkmod_skin_viking_axe_r", makeBattleAxe(), [-0.7567, 0.1356, 0.6266, -0.1284], [0.04, -0.13, 0.06], { hideInSpeakov: true });
		if (leftHand) attachHandProp(leftHand, "spkmod_skin_viking_axe_l", makeBattleAxe(), [-0.6212, 0.2227, 0.7345, -0.1582], [0.04, -0.12, 0.07]);
		return true;
	} else if (builder === "pharaoh") {
		addHead(anchor => {
			const goldMat = toon(0xfacc15, { emissive: 0xb45309, emissiveIntensity: 0.4 });
			const lapisMat = toon(0x1d4ed8);
			const nemes = new THREE.Group();
			nemes.position.set(0, -0.06, 0);
			const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.38, 0.24, 16), goldMat);
			crown.scale.set(1.22, 1.0, 0.92);
			crown.position.y = 0.10;
			nemes.add(crown);
			for (let i = 0; i < 3; i++) {
				const stripe = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.018, 6, 20), lapisMat);
				stripe.rotation.x = Math.PI / 2;
				stripe.scale.set(1.22, 0.92, 1.0);
				stripe.position.y = 0.04 + i * 0.07;
				nemes.add(stripe);
			}
			// Royal Golden Cobra Uraeus crest in front
			const cobra = new THREE.Mesh(new THREE.ConeGeometry(0.058, 0.22, 6), goldMat);
			cobra.position.set(0, 0.20, 0.34);
			cobra.rotation.x = 0.22;
			nemes.add(cobra);
			const ruby = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 8), toon(0xef4444, { emissive: 0xdc2626, emissiveIntensity: 0.9 }));
			ruby.position.set(0, 0.20, 0.38);
			nemes.add(ruby);
			anchor.add(nemes);
		});
		if (rightHand) {
			const ankh = new THREE.Group();
			const goldMat = toon(0xffd700, { emissive: 0xb45309, emissiveIntensity: 0.45 });
			const gemMat = toon(0x38bdf8, { emissive: 0x0ea5e9, emissiveIntensity: 0.8 });
			const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.026, 0.72, 10), goldMat);
			shaft.position.y = 0.26;
			ankh.add(shaft);
			const bar = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.048, 0.045), goldMat);
			bar.position.y = 0.62;
			ankh.add(bar);
			const loop = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.028, 8, 18), goldMat);
			loop.scale.set(0.85, 1.25, 1.0);
			loop.position.y = 0.78;
			ankh.add(loop);
			const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.052, 0), gemMat);
			gem.position.y = 0.62;
			ankh.add(gem);
			attachHandProp(rightHand, "spkmod_skin_pharaoh_ankh", ankh, Q.HERO_R, [0.03, -0.07, 0.04], { hideInSpeakov: true });
		}
		return true;
	} else if (builder === "poseidon") {
		addHead(anchor => {
			const goldMat = toon(0xfacc15, { emissive: 0xb45309, emissiveIntensity: 0.4 });
			const aquaMat = toon(0x22d3ee, { emissive: 0x06b6d4, emissiveIntensity: 0.85 });
			const band = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.026, 8, 22), goldMat);
			band.rotation.x = Math.PI / 2;
			band.position.y = -0.02;
			anchor.add(band);
			for (let i = -2; i <= 2; i++) {
				const spike = new THREE.Mesh(new THREE.ConeGeometry(0.042, 0.22 - Math.abs(i) * 0.035, 6), i === 0 ? aquaMat : goldMat);
				spike.position.set(i * 0.09, 0.09, 0.25 - Math.abs(i) * 0.04);
				anchor.add(spike);
			}
			for (let i = 0; i < 3; i++) {
				const bub = new THREE.Mesh(new THREE.SphereGeometry(0.055, 12, 10), toon(0xbae6fd, { emissive: 0x38bdf8, emissiveIntensity: 0.6, transparent: true, opacity: 0.68 }));
				anchor.add(bub);
				animParts.push({ type: "orbit", node: bub, radius: 0.56, baseY: 0.14, phase: (Math.PI * 2 * i) / 3 });
			}
		});
		if (rightHand) {
			const tri = new THREE.Group();
			const goldMat = toon(0xffd700, { emissive: 0xb45309, emissiveIntensity: 0.45 });
			const aquaMat = toon(0x22d3ee, { emissive: 0x06b6d4, emissiveIntensity: 0.95 });
			const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.026, 1.12, 10), goldMat);
			shaft.position.y = 0.42;
			tri.add(shaft);
			const cross = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.048, 0.048), goldMat);
			cross.position.y = 0.98;
			tri.add(cross);
			for (const s of [-1, 0, 1]) {
				const prong = new THREE.Mesh(new THREE.ConeGeometry(0.036, s === 0 ? 0.34 : 0.26, 6), s === 0 ? aquaMat : goldMat);
				prong.position.set(s * 0.14, s === 0 ? 1.15 : 1.10, 0);
				tri.add(prong);
			}
			attachHandProp(rightHand, "spkmod_skin_poseidon_trident", tri, Q.HERO_R, [0.03, -0.08, 0.04], { hideInSpeakov: true });
		}
		return true;
	} else if (builder === "dj") {
		addHead(anchor => {
			const darkMat = toon(0x18181b);
			const padMat = toon(0x27272a);
			const cyanMat = toon(0x22d3ee, { emissive: 0x06b6d4, emissiveIntensity: 1.0 });
			const pinkMat = toon(0xf472b6, { emissive: 0xec4899, emissiveIntensity: 1.0 });
			// Wide over-the-veil headband arch so cups sit cleanly outside Speaki's flared veil
			const arch = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.045, 10, 28, Math.PI), darkMat);
			arch.scale.set(1.02, 0.94, 1.0);
			arch.position.set(0, -0.54, 0.08);
			anchor.add(arch);
			const archGlow = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.020, 8, 24, Math.PI * 0.6), cyanMat);
			archGlow.scale.set(1.03, 0.96, 1.0);
			archGlow.rotation.z = Math.PI * 0.2;
			archGlow.position.set(0, -0.53, 0.11);
			anchor.add(archGlow);
			for (const s of [-1, 1]) {
				const ear = new THREE.Group();
				ear.position.set(s * 0.63, -0.56, 0.08);
				ear.rotation.z = s * 0.10;
				const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.05, 18), padMat);
				pad.rotation.z = Math.PI / 2;
				pad.position.x = -s * 0.035;
				ear.add(pad);
				const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.135, 0.10, 18), darkMat);
				cup.rotation.z = s * (Math.PI / 2);
				cup.position.x = s * 0.025;
				ear.add(cup);
				const ring = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.024, 8, 20), s > 0 ? cyanMat : pinkMat);
				ring.rotation.y = Math.PI / 2;
				ring.position.x = s * 0.075;
				ear.add(ring);
				const core = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, 0.02, 14), s > 0 ? cyanMat : pinkMat);
				core.rotation.z = Math.PI / 2;
				core.position.x = s * 0.075;
				ear.add(core);
				anchor.add(ear);
			}
		});
		if (rightHand) {
			const keytar = new THREE.Group();
			const bodyMat = toon(0x1e1b4b);
			const cyanMat = toon(0x22d3ee, { emissive: 0x06b6d4, emissiveIntensity: 0.9 });
			const whiteMat = toon(0xf8fafc);
			const deck = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.62, 0.06), bodyMat);
			deck.position.y = 0.22;
			keytar.add(deck);
			const keys = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.44, 0.072), whiteMat);
			keys.position.set(-0.05, 0.18, 0.01);
			keytar.add(keys);
			const strip = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.58, 0.072), cyanMat);
			strip.position.set(0.08, 0.22, 0.01);
			keytar.add(strip);
			const neck = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.34, 0.045), bodyMat);
			neck.position.set(0.03, 0.68, 0);
			keytar.add(neck);
			attachHandProp(rightHand, "spkmod_skin_dj_keytar", keytar, Q.GUITAR_R, [0.04, -0.14, 0.13], { hideInSpeakov: true });
		}
		if (leftHand) {
			const vinyl = new THREE.Group();
			const vinylSpin = new THREE.Group();
			vinylSpin.position.y = 0.08;
			const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.018, 22), toon(0x09090b));
			disc.rotation.x = Math.PI / 2;
			vinylSpin.add(disc);
			const label = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.024, 14), toon(0xec4899, { emissive: 0xdb2777, emissiveIntensity: 0.85 }));
			label.rotation.x = Math.PI / 2;
			vinylSpin.add(label);
			vinyl.add(vinylSpin);
			animParts.push({ type: "floatY", node: vinylSpin, baseY: 0.08 });
			attachHandProp(leftHand, "spkmod_skin_dj_vinyl", vinyl, Q.UP_TILT_L, [0.04, -0.16, 0.04]);
		}
		return true;
	} else if (builder === "racer") {
		addHead(anchor => {
			const redMat = toon(0xdc2626);
			const whiteMat = toon(0xffffff);
			const visorMat = toon(0x09090b, { emissive: 0x1e293b, emissiveIntensity: 0.45 });
			const helm = new THREE.Group();
			helm.position.set(0, -0.08, 0);
			const dome = new THREE.Mesh(new THREE.SphereGeometry(0.35, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.62), redMat);
			dome.position.y = 0.02;
			helm.add(dome);
			const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.34, 0.52), whiteMat);
			stripe.position.set(0, 0.22, 0);
			helm.add(stripe);
			const visor = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.11, 16, 1, true, -Math.PI * 0.34, Math.PI * 0.68), visorMat);
			visor.position.set(0, 0.12, 0.02);
			helm.add(visor);
			anchor.add(helm);
		});
		if (spine) {
			addBody(spine, "spkmod_skin_racer_booster", [0, -0.02, -0.78], packAnchor => {
				const carbonMat = toon(0x18181b);
				const redMat = toon(0xdc2626);
				const whiteMat = toon(0xf8fafc);
				const steelMat = toon(0x94a3b8);
				const brakeMat = toon(0xef4444, { emissive: 0xdc2626, emissiveIntensity: 0.95 });
				const flameMat = toon(0xf97316, { emissive: 0xea580c, emissiveIntensity: 1.0 });
				const coreFlameMat = toon(0x38bdf8, { emissive: 0x0ea5e9, emissiveIntensity: 1.0 });
				const group = new THREE.Group();
				group.rotation.x = 0.24;
				// Sleek carbon-fiber nitro core + racing stripe + glowing tail light bar
				const core = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.34, 0.15), carbonMat);
				group.add(core);
				const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.35, 0.16), whiteMat);
				group.add(stripe);
				const tailLight = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.055, 0.025), brakeMat);
				tailLight.position.set(0, -0.06, -0.082);
				group.add(tailLight);
				// Aerodynamic rear spoiler wing with side endplates
				const wing = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.032, 0.14), redMat);
				wing.position.set(0, 0.28, -0.06);
				wing.rotation.x = -0.16;
				group.add(wing);
				for (const side of [-1, 1]) {
					const strut = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.16, 0.08), carbonMat);
					strut.position.set(side * 0.14, 0.21, -0.03);
					group.add(strut);
					const plate = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.11, 0.16), whiteMat);
					plate.position.set(side * 0.34, 0.28, -0.06);
					group.add(plate);
					// Twin red nitro booster pods + exhaust nozzles + pulsing twin flames
					const pod = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.092, 0.38, 14), redMat);
					pod.position.set(side * 0.20, -0.02, -0.02);
					group.add(pod);
					const cap = new THREE.Mesh(new THREE.SphereGeometry(0.085, 12, 8), whiteMat);
					cap.position.set(side * 0.20, 0.17, -0.02);
					group.add(cap);
					const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.082, 0.09, 12), steelMat);
					nozzle.position.set(side * 0.20, -0.24, -0.02);
					group.add(nozzle);
					const flame = new THREE.Group();
					flame.position.set(side * 0.20, -0.40, -0.02);
					const outer = new THREE.Mesh(new THREE.ConeGeometry(0.072, 0.28, 10), flameMat);
					outer.rotation.x = Math.PI;
					flame.add(outer);
					const inner = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.16, 8), coreFlameMat);
					inner.rotation.x = Math.PI;
					inner.position.y = 0.04;
					flame.add(inner);
					group.add(flame);
					animParts.push({ type: "flamePulse", node: flame, phase: side > 0 ? 0 : Math.PI });
				}
				packAnchor.add(group);
			});
		}
		if (rightHand) {
			const flag = new THREE.Group();
			const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.02, 0.92, 8), toon(0xe2e8f0));
			pole.position.y = 0.36;
			flag.add(pole);
			const wMat = toon(0xffffff);
			const bMat = toon(0x09090b);
			for (let r = 0; r < 3; r++) {
				for (let c = 0; c < 4; c++) {
					const sq = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.085, 0.085), (r + c) % 2 === 0 ? wMat : bMat);
					// Hang downward (-Z under Q_HERO_R) from the raised racing flag pole!
					sq.position.set(0, 0.60 + r * 0.085, -0.06 - c * 0.085);
					flag.add(sq);
				}
			}
			attachHandProp(rightHand, "spkmod_skin_racer_flag", flag, Q.HERO_R, [0.03, -0.08, 0.04], { hideInSpeakov: true });
		}
		return true;
	} else if (builder === "mecha") {
		addHead(anchor => {
			const whiteMat = toon(0xf1f5f9);
			const cyanMat = toon(0x38bdf8, { emissive: 0x0ea5e9, emissiveIntensity: 1.0 });
			const frameMat = toon(0x334155);
			// Mechanical Gundam-style V-fin + ear antennae
			for (const s of [-1, 1]) {
				const vfin = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.28, 0.025), toon(0xfacc15, { emissive: 0xb45309, emissiveIntensity: 0.4 }));
				vfin.position.set(s * 0.12, 0.08, 0.28);
				vfin.rotation.z = -s * 0.85;
				anchor.add(vfin);
				const earAnt = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.022, 0.32, 8), whiteMat);
				earAnt.position.set(s * 0.47, -0.32, 0.02);
				earAnt.rotation.z = -s * 0.18;
				anchor.add(earAnt);
			}
			// Cyber glowing visor on eye line (y = -0.71, z = +0.48)
			const visor = new THREE.Mesh(new THREE.BoxGeometry(0.50, 0.13, 0.035), cyanMat);
			visor.position.set(0, -0.71, 0.48);
			anchor.add(visor);
			const trim = new THREE.Mesh(new THREE.BoxGeometry(0.53, 0.025, 0.045), frameMat);
			trim.position.set(0, -0.64, 0.48);
			anchor.add(trim);
			// Orbiting mini cyber drone
			const drone = new THREE.Group();
			const dCore = new THREE.Mesh(new THREE.SphereGeometry(0.075, 12, 10), whiteMat);
			const dEye = new THREE.Mesh(new THREE.SphereGeometry(0.038, 10, 8), cyanMat);
			dEye.position.z = 0.06;
			const dRing = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.014, 6, 16), frameMat);
			dRing.rotation.x = Math.PI / 2;
			drone.add(dCore, dEye, dRing);
			anchor.add(drone);
			animParts.push({ type: "orbit", node: drone, radius: 0.62, baseY: 0.16 });
		});
		if (rightHand) {
			const saber = new THREE.Group();
			const hilt = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.03, 0.26, 10), toon(0x334155));
			saber.add(hilt);
			const emit = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.034, 0.06, 10), toon(0xe2e8f0));
			emit.position.y = 0.15;
			saber.add(emit);
			const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.042, 0.92, 12), toon(0x38bdf8, { emissive: 0x0ea5e9, emissiveIntensity: 1.0, transparent: true, opacity: 0.88 }));
			beam.position.y = 0.64;
			saber.add(beam);
			const core = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.018, 0.90, 8), toon(0xffffff, { emissive: 0xffffff, emissiveIntensity: 1.0 }));
			core.position.y = 0.64;
			saber.add(core);
			attachHandProp(rightHand, "spkmod_skin_mecha_saber", saber, Q.HERO_R, [0.03, -0.08, 0.04], { hideInSpeakov: true });
		}
		return true;
	} else if (builder === "alien") {
		addHead(anchor => {
			const greenMat = toon(0x22c55e, { emissive: 0x16a34a, emissiveIntensity: 0.45 });
			const glowMat = toon(0x86efac, { emissive: 0x4ade80, emissiveIntensity: 1.0 });
			for (const s of [-1, 1]) {
				const ant = new THREE.Group();
				ant.position.set(s * 0.15, -0.02, 0.04);
				const baseRotZ = -s * 0.34;
				ant.rotation.z = baseRotZ;
				const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.022, 0.30, 8), greenMat);
				stalk.position.y = 0.15;
				ant.add(stalk);
				const orb = new THREE.Mesh(new THREE.SphereGeometry(0.062, 12, 10), glowMat);
				orb.position.y = 0.31;
				ant.add(orb);
				anchor.add(ant);
				animParts.push({ type: "earWiggle", node: ant, side: s, baseRotZ });
			}
			// Orbiting mini UFO saucer!
			const ufo = new THREE.Group();
			const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 0.045, 16), toon(0x94a3b8));
			const dome = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), glowMat);
			dome.position.y = 0.02;
			const beam = new THREE.Mesh(new THREE.ConeGeometry(0.10, 0.22, 12), toon(0x4ade80, { emissive: 0x22c55e, emissiveIntensity: 0.8, transparent: true, opacity: 0.38 }));
			beam.position.y = -0.12;
			ufo.add(disc, dome, beam);
			anchor.add(ufo);
			animParts.push({ type: "orbit", node: ufo, radius: 0.64, baseY: 0.22 });
		});
		if (rightHand) {
			const ray = new THREE.Group();
			const silverMat = toon(0xcbd5e1);
			const neonMat = toon(0x4ade80, { emissive: 0x22c55e, emissiveIntensity: 0.95 });
			const grip = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.07, 0.14), toon(0x334155));
			grip.position.set(0, 0, -0.02);
			ray.add(grip);
			const body = new THREE.Mesh(new THREE.SphereGeometry(0.095, 14, 12), silverMat);
			body.scale.set(0.75, 1.5, 0.9);
			body.position.set(0, 0.14, 0.06);
			ray.add(body);
			const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.048, 0.32, 12), silverMat);
			barrel.position.set(0, 0.34, 0.06);
			ray.add(barrel);
			for (let i = 0; i < 3; i++) {
				const coil = new THREE.Mesh(new THREE.TorusGeometry(0.056 - i * 0.01, 0.012, 8, 14), neonMat);
				coil.rotation.x = Math.PI / 2;
				coil.position.set(0, 0.26 + i * 0.08, 0.06);
				ray.add(coil);
			}
			const tipOrb = new THREE.Mesh(new THREE.SphereGeometry(0.036, 10, 8), neonMat);
			tipOrb.position.set(0, 0.52, 0.06);
			ray.add(tipOrb);
			const holder = attachHandProp(rightHand, "spkmod_skin_alien_raygun", ray, [0.5, -0.5, -0.5, 0.5], [0.03, -0.06, 0.04], { hideInSpeakov: true });
			if (holder) holder.rotation.x = 0.20;
		}
		return true;
	} else if (builder === "netrunner") {
		addHead(anchor => {
			const magMat = toon(0xe879f9, { emissive: 0xd946ef, emissiveIntensity: 1.0, transparent: true, opacity: 0.72, side: THREE.DoubleSide });
			const cyanMat = toon(0x22d3ee, { emissive: 0x06b6d4, emissiveIntensity: 1.0 });
			// Floating neon holo halo
			const halo = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.016, 8, 28), cyanMat);
			halo.rotation.x = Math.PI / 2;
			halo.position.y = 0.16;
			anchor.add(halo);
			animParts.push({ type: "floatY", node: halo, baseY: 0.16 });
			// Sleek curved holographic cyber visor on eye line (y = -0.71, z = +0.48)
			const visor = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.125, 0.025), magMat);
			visor.position.set(0, -0.71, 0.49);
			anchor.add(visor);
			const topLine = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.022, 0.032), cyanMat);
			topLine.position.set(0, -0.64, 0.49);
			anchor.add(topLine);
		});
		if (rightHand) {
			const blade = new THREE.Group();
			const darkMat = toon(0x18181b);
			const magMat = toon(0xe879f9, { emissive: 0xd946ef, emissiveIntensity: 1.0 });
			const cyanMat = toon(0x22d3ee, { emissive: 0x06b6d4, emissiveIntensity: 1.0 });
			const hilt = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.024, 0.22, 8), darkMat);
			blade.add(hilt);
			const guard = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.035, 0.06), cyanMat);
			guard.position.y = 0.12;
			blade.add(guard);
			const spineBlade = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.80, 0.065), darkMat);
			spineBlade.position.y = 0.54;
			blade.add(spineBlade);
			const neonEdge = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.82, 0.028), magMat);
			neonEdge.position.set(0, 0.55, 0.035);
			blade.add(neonEdge);
			attachHandProp(rightHand, "spkmod_skin_netrunner_blade", blade, Q.HERO_R, [0.03, -0.08, 0.04], { hideInSpeakov: true });
		}
		return true;
	} else if (builder === "valkyrie") {
		addHead(anchor => {
			const goldMat = toon(0xfacc15, { emissive: 0xb45309, emissiveIntensity: 0.42 });
			const whiteMat = toon(0xffffff, { emissive: 0xe0f2fe, emissiveIntensity: 0.35 });
			const band = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.026, 8, 22), goldMat);
			band.rotation.x = Math.PI / 2;
			band.position.y = -0.03;
			anchor.add(band);
			for (const s of [-1, 1]) {
				const wing = new THREE.Group();
				wing.position.set(s * 0.29, 0.02, 0);
				for (let i = 0; i < 3; i++) {
					const f = new THREE.Mesh(new THREE.BoxGeometry(0.26 - i * 0.04, 0.07, 0.024), whiteMat);
					f.position.set(s * (0.10 + i * 0.01), 0.14 - i * 0.065, -0.05 - i * 0.03);
					f.rotation.z = s * (0.58 - i * 0.20);
					wing.add(f);
				}
				anchor.add(wing);
			}
			const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.065, 0), toon(0x818cf8, { emissive: 0x6366f1, emissiveIntensity: 0.9 }));
			star.position.set(0, 0.05, 0.29);
			anchor.add(star);
		});
		if (rightHand) {
			const lance = new THREE.Group();
			const goldMat = toon(0xfacc15, { emissive: 0xb45309, emissiveIntensity: 0.4 });
			const starMat = toon(0xc7d2fe, { emissive: 0x818cf8, emissiveIntensity: 0.95 });
			const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.028, 0.92, 10), goldMat);
			shaft.position.y = 0.28;
			lance.add(shaft);
			const guard = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.02, 8, 16), goldMat);
			guard.rotation.x = Math.PI / 2;
			guard.position.y = 0.70;
			lance.add(guard);
			const spiral = new THREE.Mesh(new THREE.ConeGeometry(0.072, 0.62, 6), starMat);
			spiral.position.y = 1.04;
			lance.add(spiral);
			attachHandProp(rightHand, "spkmod_skin_valkyrie_lance", lance, Q.HERO_R, [0.03, -0.08, 0.04], { hideInSpeakov: true });
		}
		if (leftHand) {
			const shield = new THREE.Group();
			const goldMat = toon(0xfacc15, { emissive: 0xb45309, emissiveIntensity: 0.4 });
			const starMat = toon(0x818cf8, { emissive: 0x6366f1, emissiveIntensity: 0.7 });
			const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.04, 18), toon(0x1e1b4b));
			disc.rotation.x = Math.PI / 2;
			shield.add(disc);
			const rim = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.028, 8, 20), goldMat);
			shield.add(rim);
			const emblem = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), starMat);
			emblem.scale.set(1.0, 1.0, 0.45);
			emblem.position.z = 0.025;
			shield.add(emblem);
			attachHandProp(leftHand, "spkmod_skin_valkyrie_shield", shield, Q.SHIELD_L, [0.03, -0.17, -0.11]);
		}
		return true;
	} else if (builder === "jester") {
		addHead(anchor => {
			const purpMat = toon(0x9333ea);
			const redMat = toon(0xe11d48);
			const goldMat = toon(0xfacc15, { emissive: 0xb45309, emissiveIntensity: 0.45 });
			const prongs = [
				{ x: -0.22, z: 0.02, rz: 0.72, rx: 0, mat: purpMat },
				{ x:  0.22, z: 0.02, rz: -0.72, rx: 0, mat: redMat },
				{ x:  0.00, z: -0.14, rz: 0, rx: -0.68, mat: purpMat }
			];
			for (const p of prongs) {
				const horn = new THREE.Group();
				horn.position.set(p.x * 0.65, -0.02, p.z);
				horn.rotation.z = p.rz;
				horn.rotation.x = p.rx;
				const cone = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.42, 10), p.mat);
				cone.position.y = 0.20;
				horn.add(cone);
				const bell = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 8), goldMat);
				bell.position.y = 0.42;
				horn.add(bell);
				anchor.add(horn);
			}
			// Orbiting colorful juggling balls!
			const cols = [0xef4444, 0xfacc15, 0x38bdf8];
			for (let i = 0; i < 3; i++) {
				const b = new THREE.Mesh(new THREE.SphereGeometry(0.068, 12, 10), toon(cols[i]));
				anchor.add(b);
				animParts.push({ type: "orbit", node: b, radius: 0.54, baseY: 0.26, phase: (Math.PI * 2 * i) / 3 });
			}
		});
		if (rightHand) {
			const mallet = new THREE.Group();
			const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.028, 0.82, 10), toon(0xfacc15));
			handle.position.y = 0.30;
			mallet.add(handle);
			const headCyl = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.42, 16), toon(0xe11d48));
			headCyl.rotation.x = Math.PI / 2;
			headCyl.position.y = 0.72;
			mallet.add(headCyl);
			for (const s of [-1, 1]) {
				const endCap = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.05, 16), toon(0xfacc15));
				endCap.rotation.x = Math.PI / 2;
				endCap.position.set(0, 0.72, s * 0.22);
				mallet.add(endCap);
			}
			attachHandProp(rightHand, "spkmod_skin_jester_mallet", mallet, Q.HERO_R, [0.03, -0.09, 0.04], { hideInSpeakov: true });
		}
		return true;
	} else if (builder === "mystic") {
		addHead(anchor => {
			const goldMat = toon(0xfacc15, { emissive: 0xb45309, emissiveIntensity: 0.4 });
			const cardMat = toon(0x7e22ce, { emissive: 0x581c87, emissiveIntensity: 0.35 });
			const band = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.018, 8, 22), goldMat);
			band.rotation.x = Math.PI / 2;
			band.position.y = -0.02;
			anchor.add(band);
			const moon = new THREE.Mesh(new THREE.TorusGeometry(0.095, 0.022, 8, 16, Math.PI * 1.35), goldMat);
			moon.position.set(0, 0.12, 0.26);
			moon.rotation.z = Math.PI * 0.75;
			anchor.add(moon);
			// 3 orbiting glowing Tarot Cards!
			for (let i = 0; i < 3; i++) {
				const card = new THREE.Group();
				const body = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.20, 0.014), cardMat);
				const border = new THREE.Mesh(new THREE.BoxGeometry(0.132, 0.212, 0.008), goldMat);
				card.add(border, body);
				anchor.add(card);
				animParts.push({ type: "orbit", node: card, radius: 0.56, baseY: 0.12, phase: (Math.PI * 2 * i) / 3 });
			}
		});
		if (leftHand) {
			const orbGroup = new THREE.Group();
			const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.095, 0.07, 14), toon(0xfacc15));
			stand.position.y = 0.04;
			orbGroup.add(stand);
			const orb = new THREE.Mesh(new THREE.SphereGeometry(0.14, 18, 14), toon(0xc084fc, { emissive: 0xa855f7, emissiveIntensity: 0.9, transparent: true, opacity: 0.82 }));
			orb.position.y = 0.22;
			orbGroup.add(orb);
			animParts.push({ type: "floatY", node: orb, baseY: 0.22 });
			attachHandProp(leftHand, "spkmod_skin_mystic_orb", orbGroup, Q.UP_TILT_L, [0.04, -0.16, 0.04]);
		}
		return true;
	} else if (builder === "frost") {
		addHead(anchor => {
			const iceMat = toon(0xbae6fd, { emissive: 0x38bdf8, emissiveIntensity: 0.7, transparent: true, opacity: 0.88 });
			const band = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.02, 8, 22), iceMat);
			band.rotation.x = Math.PI / 2;
			band.position.y = -0.02;
			anchor.add(band);
			for (let i = -2; i <= 2; i++) {
				const spire = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.24 - Math.abs(i) * 0.04, 4), iceMat);
				spire.position.set(i * 0.09, 0.10, 0.24 - Math.abs(i) * 0.04);
				anchor.add(spire);
			}
			for (let i = 0; i < 3; i++) {
				const shard = new THREE.Mesh(new THREE.OctahedronGeometry(0.068, 0), iceMat);
				shard.scale.set(0.7, 1.5, 0.7);
				anchor.add(shard);
				animParts.push({ type: "orbit", node: shard, radius: 0.56, baseY: 0.12, phase: (Math.PI * 2 * i) / 3 });
			}
		});
		if (rightHand) {
			const scepter = new THREE.Group();
			const iceMat = toon(0xbae6fd, { emissive: 0x38bdf8, emissiveIntensity: 0.85 });
			const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.024, 0.96, 8), toon(0xe0f2fe));
			shaft.position.y = 0.36;
			scepter.add(shaft);
			const flake = new THREE.Group();
			flake.position.y = 0.94;
			for (let i = 0; i < 3; i++) {
				const bar = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.036, 0.036), iceMat);
				bar.rotation.z = (Math.PI * i) / 3;
				flake.add(bar);
			}
			const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.075, 0), toon(0xffffff, { emissive: 0x38bdf8, emissiveIntensity: 1.0 }));
			flake.add(core);
			scepter.add(flake);
			animParts.push({ type: "spinY", node: flake });
			attachHandProp(rightHand, "spkmod_skin_frost_scepter", scepter, Q.HERO_R, [0.03, -0.08, 0.04], { hideInSpeakov: true });
		}
		return true;
	} else if (builder === "phoenix") {
		addHead(anchor => {
			const goldMat = toon(0xfacc15, { emissive: 0xea580c, emissiveIntensity: 0.55 });
			const fireMat = toon(0xf97316, { emissive: 0xef4444, emissiveIntensity: 0.95 });
			const band = new THREE.Mesh(new THREE.TorusGeometry(0.27, 0.025, 8, 22), goldMat);
			band.rotation.x = Math.PI / 2;
			band.position.y = -0.02;
			anchor.add(band);
			for (let i = -2; i <= 2; i++) {
				const plume = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.34 - Math.abs(i) * 0.05, 5), Math.abs(i) % 2 === 0 ? fireMat : goldMat);
				plume.position.set(i * 0.11, 0.14, 0.22 - Math.abs(i) * 0.06);
				plume.rotation.z = -i * 0.22;
				anchor.add(plume);
			}
		});
		addBody(spine, "spkmod_skin_phoenix_wings", [0, 0.10, -0.70], wingAnchor => {
			const fireMat = toon(0xf97316, { emissive: 0xea580c, emissiveIntensity: 0.85 });
			const goldMat = toon(0xfde047, { emissive: 0xfacc15, emissiveIntensity: 0.95 });
			const redMat = toon(0xdc2626, { emissive: 0x991b1b, emissiveIntensity: 0.6 });
			for (const side of [-1, 1]) {
				const wing = new THREE.Group();
				wing.position.set(side * 0.16, 0.06, 0);
				const feathers = [
					{ x: 0.34, y: 0.24, w: 0.68, h: 0.15, rz: 0.46, mat: goldMat },
					{ x: 0.40, y: 0.07, w: 0.74, h: 0.14, rz: 0.16, mat: fireMat },
					{ x: 0.34, y: -0.09, w: 0.60, h: 0.13, rz: -0.16, mat: fireMat },
					{ x: 0.26, y: -0.22, w: 0.44, h: 0.11, rz: -0.38, mat: redMat }
				];
				for (const f of feathers) {
					const m = new THREE.Mesh(new THREE.BoxGeometry(f.w, f.h, 0.034), f.mat);
					m.position.set(side * f.x, f.y, -0.05);
					m.rotation.z = side * f.rz;
					m.rotation.y = side * 0.22;
					wing.add(m);
				}
				wingAnchor.add(wing);
				animParts.push({ type: "wing", node: wing, side });
			}
		});
		if (rightHand) {
			const spear = new THREE.Group();
			const goldMat = toon(0xffd700, { emissive: 0xb45309, emissiveIntensity: 0.45 });
			const sunMat = toon(0xf97316, { emissive: 0xef4444, emissiveIntensity: 1.0 });
			const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.026, 1.05, 10), goldMat);
			shaft.position.y = 0.36;
			spear.add(shaft);
			const sunRing = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.022, 8, 16), sunMat);
			sunRing.position.y = 0.92;
			spear.add(sunRing);
			const blade = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.38, 4), sunMat);
			blade.position.y = 1.14;
			blade.scale.set(1.0, 1.0, 0.38);
			spear.add(blade);
			attachHandProp(rightHand, "spkmod_skin_phoenix_spear", spear, Q.HERO_R, [0.03, -0.08, 0.04], { hideInSpeakov: true });
		}
		return true;
	} else if (builder === "maid") {
		addHead(anchor => {
			const whiteMat = toon(0xffffff, { emissive: 0xf8fafc, emissiveIntensity: 0.12 });
			const laceMat = toon(0xfdf2f8, { emissive: 0xfce7f3, emissiveIntensity: 0.14 });
			const pinkMat = toon(0xf472b6, { emissive: 0xdb2777, emissiveIntensity: 0.22 });
			const softPinkMat = toon(0xfbcfe8, { emissive: 0xf472b6, emissiveIntensity: 0.18 });
			const rubyMat = toon(0xe11d48, { emissive: 0xbe123c, emissiveIntensity: 0.45 });
			const goldMat = toon(0xfacc15, { emissive: 0xb45309, emissiveIntensity: 0.35 });
			// Snug dome-hugging Japanese Maid Lace Headdress (Katyusha) tailored to Speaki's crown contour
			const katyusha = new THREE.Group();
			katyusha.position.set(0, -0.300, 0.118);
			katyusha.rotation.x = 0.12;
			const rx = 0.452, ry = 0.312;
			// Wrap rotated torus arcs in a parent scale group so the ellipse stays 100% left-right symmetric
			const archGroup = new THREE.Group();
			archGroup.scale.set(1.0, ry / rx, 1.0);
			const band = new THREE.Mesh(new THREE.TorusGeometry(rx, 0.021, 8, 24, Math.PI * 0.62), whiteMat);
			band.rotation.z = Math.PI * 0.19;
			band.position.z = 0.008;
			archGroup.add(band);
			const ribbon = new THREE.Mesh(new THREE.TorusGeometry(rx + 0.008, 0.012, 8, 22, Math.PI * 0.58), pinkMat);
			ribbon.rotation.z = Math.PI * 0.21;
			ribbon.position.z = 0.022;
			archGroup.add(ribbon);
			katyusha.add(archGroup);
			// 11 dainty pleated white lace frill scallops + pastel pink pearls along the crest
			for (let i = 0; i <= 10; i++) {
				const ang = Math.PI * (0.21 + (0.58 * i) / 10);
				const frill = new THREE.Mesh(new THREE.SphereGeometry(0.042, 10, 8), i % 2 === 0 ? whiteMat : laceMat);
				frill.scale.set(0.95, 1.12, 0.30);
				frill.position.set(Math.cos(ang) * (rx + 0.032), Math.sin(ang) * (ry + 0.032), 0.004);
				frill.rotation.z = Math.atan2(Math.sin(ang) / (ry + 0.032), Math.cos(ang) / (rx + 0.032)) - Math.PI / 2;
				katyusha.add(frill);
				if (i % 2 === 1) {
					const pearl = new THREE.Mesh(new THREE.SphereGeometry(0.013, 8, 6), softPinkMat);
					pearl.position.set(Math.cos(ang) * (rx + 0.010), Math.sin(ang) * (ry + 0.008), 0.031);
					katyusha.add(pearl);
				}
			}
			// Center mini pink satin bow + ruby gem at peak
			for (const s of [-1, 1]) {
				const wing = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.068, 5), pinkMat);
				wing.scale.set(1.0, 1.0, 0.42);
				wing.position.set(s * 0.032, ry + 0.008, 0.035);
				wing.rotation.z = s * (Math.PI / 2);
				katyusha.add(wing);
			}
			const topGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.020, 0), rubyMat);
			topGem.position.set(0, ry + 0.008, 0.047);
			katyusha.add(topGem);
			// Cute wiggling velvety-black & pastel-pink cat ears nestled right into the lace headdress
			const earFurMat = toon(0x18181b);
			for (const s of [-1, 1]) {
				const catEar = new THREE.Group();
				catEar.position.set(s * 0.205, 0.278, 0.002);
				const baseRotZ = -s * 0.32;
				catEar.rotation.z = baseRotZ;
				const outerEar = new THREE.Mesh(new THREE.ConeGeometry(0.098, 0.21, 4), earFurMat);
				outerEar.rotation.y = Math.PI / 4;
				outerEar.scale.set(1.0, 1.0, 0.52);
				outerEar.position.y = 0.095;
				catEar.add(outerEar);
				const innerEar = new THREE.Mesh(new THREE.ConeGeometry(0.060, 0.145, 4), softPinkMat);
				innerEar.rotation.y = Math.PI / 4;
				innerEar.scale.set(1.0, 1.0, 0.36);
				innerEar.position.set(0, 0.082, 0.028);
				catEar.add(innerEar);
				const earCuff = new THREE.Mesh(new THREE.SphereGeometry(0.044, 10, 8), whiteMat);
				earCuff.scale.set(1.25, 0.50, 0.78);
				earCuff.position.set(0, 0.012, 0.012);
				catEar.add(earCuff);
				katyusha.add(catEar);
				animParts.push({ type: "earWiggle", node: catEar, side: s, baseRotZ });
			}
			// Twin cute pink satin side bows with dangling ribbon streamers on left & right ends
			for (const s of [-1, 1]) {
				const sideBow = new THREE.Group();
				sideBow.position.set(s * 0.372, 0.186, 0.032);
				sideBow.rotation.z = -s * 0.28;
				for (const bs of [-1, 1]) {
					const loop = new THREE.Mesh(new THREE.ConeGeometry(0.038, 0.078, 5), pinkMat);
					loop.scale.set(1.0, 1.0, 0.45);
					loop.position.set(bs * 0.034, 0.014, 0.012);
					loop.rotation.z = bs * (Math.PI / 2);
					sideBow.add(loop);
					const tail = new THREE.Mesh(new THREE.BoxGeometry(0.020, 0.095, 0.010), bs > 0 ? whiteMat : pinkMat);
					tail.position.set(bs * 0.024, -0.048, 0.018);
					tail.rotation.z = bs * 0.24;
					tail.rotation.x = -0.22;
					sideBow.add(tail);
				}
				const knot = new THREE.Mesh(new THREE.SphereGeometry(0.021, 8, 8), goldMat);
				knot.position.set(0, 0.014, 0.020);
				sideBow.add(knot);
				katyusha.add(sideBow);
			}
			anchor.add(katyusha);
			// Orbiting cute pastel pink & white sparkles/hearts above head
			for (let i = 0; i < 3; i++) {
				const charm = new THREE.Mesh(new THREE.OctahedronGeometry(0.036, 0), i % 2 === 0 ? pinkMat : softPinkMat);
				charm.scale.set(1.1, 1.25, 0.55);
				anchor.add(charm);
				animParts.push({ type: "orbit", node: charm, radius: 0.44, baseY: 0.11 + (i % 2) * 0.06, phase: (Math.PI * 2 * i) / 3 });
			}
		});
		// Front neck satin maid collar choker, ribbon bow & gleaming golden cat bell (suzu) flush on the collar
		addBody(spine, "spkmod_skin_maid_chest_bow", [0, 0.127, 0.225], bowAnchor => {
			const whiteMat = toon(0xffffff, { emissive: 0xf8fafc, emissiveIntensity: 0.10 });
			const pinkMat = toon(0xf472b6, { emissive: 0xdb2777, emissiveIntensity: 0.26 });
			// Snug pink satin choker ribbon wrapping tightly around the neck/collar behind the bow
			const choker = new THREE.Mesh(new THREE.TorusGeometry(0.155, 0.016, 8, 22), pinkMat);
			choker.rotation.x = Math.PI / 2;
			choker.position.set(0, 0.012, -0.155);
			bowAnchor.add(choker);
			for (const s of [-1, 1]) {
				const laceWing = new THREE.Mesh(new THREE.ConeGeometry(0.066, 0.132, 5), whiteMat);
				laceWing.scale.set(1.0, 1.0, 0.36);
				laceWing.position.set(s * 0.066, 0, -0.008);
				laceWing.rotation.z = s * (Math.PI / 2);
				bowAnchor.add(laceWing);
				const pinkWing = new THREE.Mesh(new THREE.ConeGeometry(0.052, 0.105, 5), pinkMat);
				pinkWing.scale.set(1.0, 1.0, 0.40);
				pinkWing.position.set(s * 0.054, 0, 0.008);
				pinkWing.rotation.z = s * (Math.PI / 2);
				bowAnchor.add(pinkWing);
				const streamer = new THREE.Mesh(new THREE.BoxGeometry(0.030, 0.125, 0.012), pinkMat);
				streamer.position.set(s * 0.036, -0.075, 0.004);
				streamer.rotation.z = s * 0.24;
				bowAnchor.add(streamer);
			}
			const knot = new THREE.Mesh(new THREE.SphereGeometry(0.034, 10, 8), pinkMat);
			knot.position.z = 0.016;
			bowAnchor.add(knot);
			// Cute shiny golden cat bell (suzu) hanging prominently under the neck ribbon knot against the black bodice
			const bellGoldMat = toon(0xfacc15, { emissive: 0xd97706, emissiveIntensity: 0.50 });
			const bellSlitMat = toon(0x18181b);
			const bellGroup = new THREE.Group();
			bellGroup.position.set(0, -0.054, 0.032);
			const bellRing = new THREE.Mesh(new THREE.TorusGeometry(0.018, 0.006, 6, 10), bellGoldMat);
			bellRing.position.y = 0.055;
			bellGroup.add(bellRing);
			const bellOrb = new THREE.Mesh(new THREE.SphereGeometry(0.054, 14, 12), bellGoldMat);
			bellGroup.add(bellOrb);
			const bellRidge = new THREE.Mesh(new THREE.TorusGeometry(0.054, 0.009, 6, 16), bellGoldMat);
			bellRidge.rotation.x = Math.PI / 2;
			bellGroup.add(bellRidge);
			const bellHole = new THREE.Mesh(new THREE.SphereGeometry(0.016, 8, 6), bellSlitMat);
			bellHole.position.set(0, -0.022, 0.046);
			bellGroup.add(bellHole);
			const bellSlit = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.011, 0.018), bellSlitMat);
			bellSlit.position.set(0, -0.026, 0.042);
			bellGroup.add(bellSlit);
			bowAnchor.add(bellGroup);
		});
		// Oversized fluffy white lace & pink satin back bustle bow with swaying ribbon tails
		addBody(spine, "spkmod_skin_maid_back_bow", [0, -0.06, -0.75], backAnchor => {
			const whiteMat = toon(0xffffff, { emissive: 0xf8fafc, emissiveIntensity: 0.10 });
			const pinkMat = toon(0xf472b6, { emissive: 0xdb2777, emissiveIntensity: 0.20 });
			const bowGroup = new THREE.Group();
			bowGroup.rotation.x = 0.26;
			for (const s of [-1, 1]) {
				const outerLoop = new THREE.Mesh(new THREE.SphereGeometry(0.145, 12, 10), whiteMat);
				outerLoop.scale.set(1.38, 0.92, 0.45);
				outerLoop.position.set(s * 0.175, 0.04, -0.02);
				outerLoop.rotation.z = s * 0.26;
				bowGroup.add(outerLoop);
				const innerLoop = new THREE.Mesh(new THREE.SphereGeometry(0.092, 10, 8), pinkMat);
				innerLoop.scale.set(1.26, 0.78, 0.38);
				innerLoop.position.set(s * 0.155, 0.04, -0.062);
				innerLoop.rotation.z = s * 0.26;
				bowGroup.add(innerLoop);
			}
			const centerKnot = new THREE.Mesh(new THREE.SphereGeometry(0.072, 12, 10), pinkMat);
			centerKnot.scale.set(1.12, 0.95, 0.68);
			centerKnot.position.set(0, 0.03, -0.035);
			bowGroup.add(centerKnot);
			const knotBand = new THREE.Mesh(new THREE.BoxGeometry(0.088, 0.048, 0.11), whiteMat);
			knotBand.position.set(0, 0.03, -0.035);
			bowGroup.add(knotBand);
			// Swaying ribbon tails hanging gracefully behind the bow
			const tailsPivot = new THREE.Group();
			tailsPivot.position.set(0, -0.02, -0.04);
			for (const s of [-1, 1]) {
				const whiteRibbon = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.36, 0.018), whiteMat);
				whiteRibbon.position.set(s * 0.105, -0.19, -0.01);
				whiteRibbon.rotation.z = s * 0.26;
				tailsPivot.add(whiteRibbon);
				const pinkStripe = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.34, 0.024), pinkMat);
				pinkStripe.position.set(s * 0.105, -0.19, -0.015);
				pinkStripe.rotation.z = s * 0.26;
				tailsPivot.add(pinkStripe);
			}
			bowGroup.add(tailsPivot);
			animParts.push({ type: "cape", node: tailsPivot, baseRotX: 0.10 });
			backAnchor.add(bowGroup);
		});
		// Velvety-black cat tail with snowy-white tip, cute pink ribbon bow & golden cat bell (suzu) on the back
		addBody(pelvis, "spkmod_skin_maid_cat_tail", [0, -0.14, -0.20], tailAnchor => {
			const tailMat = toon(0x18181b);
			const tipMat = toon(0xf8fafc, { emissive: 0xf1f5f9, emissiveIntensity: 0.08 });
			const pinkMat = toon(0xf472b6, { emissive: 0xdb2777, emissiveIntensity: 0.26 });
			const bellGoldMat = toon(0xfacc15, { emissive: 0xd97706, emissiveIntensity: 0.50 });
			const bellSlitMat = toon(0x18181b);
			const tailRoot = new THREE.Group();
			// Continuous S-curved cat tail rooted in lower back (Wide-Body safe), clearing veil & bustle bow and curling up behind
			const segs = [
				{ y: -0.02, z: -0.15, rx: -1.48, r: 0.044, len: 0.32 },
				{ y: -0.02, z: -0.44, rx: -1.42, r: 0.043, len: 0.30 },
				{ y:  0.04, z: -0.68, rx: -1.08, r: 0.042, len: 0.25 },
				{ y:  0.19, z: -0.82, rx: -0.52, r: 0.040, len: 0.24 },
				{ y:  0.38, z: -0.86, rx:  0.08, r: 0.038, len: 0.22 },
				{ y:  0.54, z: -0.81, rx:  0.52, r: 0.036, len: 0.16 }
			];
			segs.forEach((sg, idx) => {
				const mat = idx === segs.length - 1 ? tipMat : tailMat;
				const m = new THREE.Mesh(new THREE.CylinderGeometry(sg.r * 0.92, sg.r, sg.len, 10), mat);
				m.position.set(0, sg.y, sg.z);
				m.rotation.x = sg.rx;
				tailRoot.add(m);
				const joint = new THREE.Mesh(new THREE.SphereGeometry(sg.r * 0.96, 10, 8), mat);
				joint.position.set(0, sg.y - Math.cos(sg.rx) * sg.len * 0.48, sg.z - Math.sin(sg.rx) * sg.len * 0.48);
				tailRoot.add(joint);
			});
			const tip = new THREE.Mesh(new THREE.SphereGeometry(0.042, 10, 8), tipMat);
			tip.position.set(0, 0.61, -0.77);
			tailRoot.add(tip);
			// Cute pink satin tail ribbon bow + gleaming golden cat bell (suzu) tied onto the upright tail curve
			const tailBellPivot = new THREE.Group();
			tailBellPivot.position.set(0, 0.36, -0.86);
			const ribbonBand = new THREE.Mesh(new THREE.TorusGeometry(0.042, 0.011, 8, 14), pinkMat);
			ribbonBand.rotation.x = Math.PI / 2;
			tailBellPivot.add(ribbonBand);
			for (const s of [-1, 1]) {
				const loop = new THREE.Mesh(new THREE.ConeGeometry(0.030, 0.064, 5), pinkMat);
				loop.scale.set(1.0, 1.0, 0.45);
				loop.position.set(s * 0.032, 0.008, -0.046);
				loop.rotation.z = s * (Math.PI / 2);
				tailBellPivot.add(loop);
				const streamer = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.075, 0.008), pinkMat);
				streamer.position.set(s * 0.020, -0.036, -0.044);
				streamer.rotation.z = s * 0.25;
				tailBellPivot.add(streamer);
			}
			const bowKnot = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 8), pinkMat);
			bowKnot.position.set(0, 0.008, -0.048);
			tailBellPivot.add(bowKnot);
			const bellGroup = new THREE.Group();
			bellGroup.position.set(0, -0.042, -0.056);
			const bellRing = new THREE.Mesh(new THREE.TorusGeometry(0.014, 0.005, 6, 10), bellGoldMat);
			bellRing.position.y = 0.044;
			bellGroup.add(bellRing);
			const bellOrb = new THREE.Mesh(new THREE.SphereGeometry(0.044, 14, 12), bellGoldMat);
			bellGroup.add(bellOrb);
			const bellRidge = new THREE.Mesh(new THREE.TorusGeometry(0.044, 0.008, 6, 16), bellGoldMat);
			bellRidge.rotation.x = Math.PI / 2;
			bellGroup.add(bellRidge);
			const bellHole = new THREE.Mesh(new THREE.SphereGeometry(0.013, 8, 6), bellSlitMat);
			bellHole.position.set(0, -0.018, -0.038);
			bellGroup.add(bellHole);
			const bellSlit = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.009, 0.014), bellSlitMat);
			bellSlit.position.set(0, -0.022, -0.035);
			bellGroup.add(bellSlit);
			tailBellPivot.add(bellGroup);
			tailRoot.add(tailBellPivot);
			tailAnchor.add(tailRoot);
			animParts.push({ type: "tail", node: tailRoot, speed: 4.2, amp: 0.26 });
		});
		if (rightHand) {
			// Frilly maid serving tray with Japanese strawberry shortcake & porcelain teacup!
			const trayProp = new THREE.Group();
			const silverMat = toon(0xe2e8f0, { emissive: 0x94a3b8, emissiveIntensity: 0.22 });
			const whiteMat = toon(0xffffff);
			const pinkMat = toon(0xf472b6, { emissive: 0xdb2777, emissiveIntensity: 0.22 });
			const redMat = toon(0xef4444, { emissive: 0xdc2626, emissiveIntensity: 0.35 });
			const leafMat = toon(0x22c55e);
			const teaMat = toon(0x92400e);
			const tray = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.19, 0.018, 22), silverMat);
			tray.position.y = 0.12;
			trayProp.add(tray);
			const doily = new THREE.Mesh(new THREE.CylinderGeometry(0.185, 0.185, 0.022, 20), whiteMat);
			doily.position.y = 0.123;
			trayProp.add(doily);
			for (let i = 0; i < 12; i++) {
				const a = (Math.PI * 2 * i) / 12;
				const scallop = new THREE.Mesh(new THREE.SphereGeometry(0.026, 8, 6), whiteMat);
				scallop.scale.set(1.0, 0.45, 1.0);
				scallop.position.set(Math.cos(a) * 0.19, 0.124, Math.sin(a) * 0.19);
				trayProp.add(scallop);
			}
			// Japanese strawberry shortcake
			const cake = new THREE.Mesh(new THREE.CylinderGeometry(0.078, 0.078, 0.105, 14), whiteMat);
			cake.position.set(-0.058, 0.185, 0.02);
			trayProp.add(cake);
			const jamLayer = new THREE.Mesh(new THREE.CylinderGeometry(0.080, 0.080, 0.024, 14), pinkMat);
			jamLayer.position.set(-0.058, 0.185, 0.02);
			trayProp.add(jamLayer);
			for (let i = 0; i < 4; i++) {
				const a = (Math.PI * 2 * i) / 4;
				const cream = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 6), whiteMat);
				cream.position.set(-0.058 + Math.cos(a) * 0.048, 0.244, 0.02 + Math.sin(a) * 0.048);
				trayProp.add(cream);
			}
			const berry = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.062, 8), redMat);
			berry.position.set(-0.058, 0.268, 0.02);
			trayProp.add(berry);
			const berryLeaf = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.010, 0.012, 6), leafMat);
			berryLeaf.position.set(-0.058, 0.240, 0.02);
			trayProp.add(berryLeaf);
			// Porcelain teacup & saucer
			const saucer = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.046, 0.012, 14), whiteMat);
			saucer.position.set(0.085, 0.138, -0.025);
			trayProp.add(saucer);
			const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.030, 0.068, 14), pinkMat);
			cup.position.set(0.085, 0.176, -0.025);
			trayProp.add(cup);
			const tea = new THREE.Mesh(new THREE.CylinderGeometry(0.039, 0.039, 0.008, 12), teaMat);
			tea.position.set(0.085, 0.207, -0.025);
			trayProp.add(tea);
			const cupHandle = new THREE.Mesh(new THREE.TorusGeometry(0.020, 0.006, 6, 10), whiteMat);
			cupHandle.position.set(0.130, 0.178, -0.025);
			trayProp.add(cupHandle);
			// Level serving tray orientation (cancels idle right-arm abduction with a subtle 12° forward showcase tilt)
			attachHandProp(rightHand, "spkmod_skin_maid_tray", trayProp, [0.067, 0.0881, 0.7909, 0.6018], [0.04, -0.18, 0.10], { hideInSpeakov: true });
		}
		if (leftHand) {
			// Fluffy pastel-pink & white frilly maid feather duster!
			const duster = new THREE.Group();
			const whiteMat = toon(0xffffff);
			const pinkMat = toon(0xf472b6, { emissive: 0xdb2777, emissiveIntensity: 0.22 });
			const softPinkMat = toon(0xfbcfe8, { emissive: 0xf472b6, emissiveIntensity: 0.18 });
			const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, 0.34, 10), whiteMat);
			handle.position.y = 0.08;
			duster.add(handle);
			const gripBand = new THREE.Mesh(new THREE.CylinderGeometry(0.021, 0.021, 0.07, 10), pinkMat);
			gripBand.position.y = 0.20;
			duster.add(gripBand);
			for (const s of [-1, 1]) {
				const bow = new THREE.Mesh(new THREE.ConeGeometry(0.034, 0.075, 5), pinkMat);
				bow.scale.set(1.0, 1.0, 0.45);
				bow.position.set(s * 0.038, 0.23, 0.015);
				bow.rotation.z = s * (Math.PI / 2);
				duster.add(bow);
			}
			// Plush feather cloud bouquet
			const corePuff = new THREE.Mesh(new THREE.SphereGeometry(0.092, 12, 10), whiteMat);
			corePuff.position.y = 0.34;
			duster.add(corePuff);
			for (let i = 0; i < 8; i++) {
				const a = (Math.PI * 2 * i) / 8;
				const plume = new THREE.Mesh(new THREE.SphereGeometry(0.068, 10, 8), i % 2 === 0 ? softPinkMat : whiteMat);
				plume.scale.set(0.85, 1.35, 0.85);
				plume.position.set(Math.cos(a) * 0.068, 0.35 + (i % 2) * 0.04, Math.sin(a) * 0.068);
				plume.rotation.z = -Math.cos(a) * 0.45;
				plume.rotation.x = Math.sin(a) * 0.45;
				duster.add(plume);
			}
			const topPlume = new THREE.Mesh(new THREE.SphereGeometry(0.072, 10, 8), pinkMat);
			topPlume.scale.set(0.95, 1.25, 0.95);
			topPlume.position.y = 0.44;
			duster.add(topPlume);
			attachHandProp(leftHand, "spkmod_skin_maid_duster", duster, Q.UP_TILT_L, [0.04, -0.15, 0.04]);
		}
		return true;
	}
	return false;
}

// Extra 3D Costume Builders — Set C (40 High-Level Funny, Food, Animal & Mythic Costumes: Lv.61-100)
async function spkmodBuildExtraCostumeSetC(builder, ctx) {
	const { THREE, toon, avatarRoot, head, spine, pelvis, rightHand, leftHand, reviveHat, skeletonBones, attachments, animParts, attachHandProp, Q } = ctx;
	const addHead = (buildFn) => {
		if (!head) return;
		const anchor = spkmodSkinCreateHeadAnchor(avatarRoot, head, reviveHat);
		if (!anchor) return;
		buildFn(anchor);
		spkmodSkinSanitizeObject(anchor);
		head.add(anchor);
		attachments.push({ parent: head, node: anchor });
	};
	const addBody = (bone, name, offset, buildFn) => {
		if (!bone) return;
		const isBackOnSpine = (bone === spine && Array.isArray(offset) && Number(offset[2]) <= -0.35);
		const created = isBackOnSpine
			? spkmodSkinCreateBackAnchor(avatarRoot, skeletonBones, name, new THREE.Vector3(offset[0], offset[1], offset[2]))
			: { parentBone: bone, anchor: spkmodSkinCreateBodyAnchor(avatarRoot, bone, name, new THREE.Vector3(offset[0], offset[1], offset[2]), skeletonBones) };
		if (!created || !created.anchor || !created.parentBone) return;
		buildFn(created.anchor);
		spkmodSkinSanitizeObject(created.anchor);
		created.parentBone.add(created.anchor);
		attachments.push({ parent: created.parentBone, node: created.anchor });
	};
	const put = (parent, geo, mat, pos = null, rot = null, scale = null) => {
		const m = new THREE.Mesh(geo, mat);
		if (pos) m.position.set(pos[0], pos[1], pos[2]);
		if (rot) m.rotation.set(rot[0], rot[1], rot[2]);
		if (scale) m.scale.set(scale[0], scale[1], scale[2]);
		parent.add(m);
		return m;
	};
	const addProp = (name, buildFn, off = [0.03, -0.07, 0.04], hand = rightHand, quat = Q.HERO_R) => {
		if (!hand) return;
		const g = new THREE.Group();
		buildFn(g);
		attachHandProp(hand, name, g, quat, off, { hideInSpeakov: true });
	};

	if (builder === "plungerKnight") {
		addHead(a => {
			const cup = toon(0xdc2626), wood = toon(0xb45309);
			put(a, new THREE.SphereGeometry(0.16, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.58), cup, [0, -0.02, 0]);
			put(a, new THREE.TorusGeometry(0.155, 0.026, 8, 18), cup, [0, -0.01, 0], [Math.PI / 2, 0, 0]);
			put(a, new THREE.CylinderGeometry(0.024, 0.028, 0.52, 10), wood, [0, 0.34, 0]);
			put(a, new THREE.SphereGeometry(0.032, 8, 8), wood, [0, 0.60, 0]);
		});
		addProp("spkmod_skin_tp_wand", g => {
			put(g, new THREE.CylinderGeometry(0.02, 0.02, 0.58, 8), toon(0xb45309), [0, 0.18, 0]);
			put(g, new THREE.CylinderGeometry(0.11, 0.11, 0.22, 14), toon(0xf8fafc), [0, 0.52, 0]);
			put(g, new THREE.CylinderGeometry(0.038, 0.038, 0.226, 10), toon(0x94a3b8), [0, 0.52, 0]);
		});
		return true;
	} else if (builder === "trafficCone") {
		addHead(a => {
			const org = toon(0xf97316, { emissive: 0xea580c, emissiveIntensity: 0.2 }), wht = toon(0xf8fafc);
			put(a, new THREE.BoxGeometry(0.46, 0.045, 0.46), org, [0, -0.04, 0]);
			put(a, new THREE.ConeGeometry(0.20, 0.58, 16), org, [0, 0.26, 0]);
			put(a, new THREE.CylinderGeometry(0.095, 0.135, 0.11, 16), wht, [0, 0.28, 0]);
			put(a, new THREE.CylinderGeometry(0.045, 0.072, 0.08, 16), wht, [0, 0.44, 0]);
		});
		addProp("spkmod_skin_stop_sign", g => {
			put(g, new THREE.CylinderGeometry(0.02, 0.02, 0.72, 8), toon(0x94a3b8), [0, 0.24, 0]);
			put(g, new THREE.CylinderGeometry(0.20, 0.20, 0.03, 8), toon(0xdc2626), [0, 0.68, 0], [Math.PI / 2, Math.PI / 8, 0]);
			put(g, new THREE.TorusGeometry(0.175, 0.015, 6, 8), toon(0xffffff), [0, 0.68, 0.014], [0, 0, Math.PI / 8]);
		});
		return true;
	} else if (builder === "trashGoblin") {
		addHead(a => {
			const metal = toon(0x94a3b8), dark = toon(0x475569), bone = toon(0xf8fafc);
			const lid = new THREE.Group();
			lid.position.set(0.06, 0.02, 0);
			lid.rotation.z = -0.26;
			put(lid, new THREE.CylinderGeometry(0.28, 0.31, 0.06, 18), metal, [0, 0, 0]);
			put(lid, new THREE.TorusGeometry(0.065, 0.018, 8, 12, Math.PI), dark, [0, 0.03, 0]);
			// Cute fishbone perched on lid
			put(lid, new THREE.CylinderGeometry(0.012, 0.012, 0.20, 6), bone, [0.10, 0.055, 0.06], [0, 0.4, Math.PI / 2]);
			put(lid, new THREE.ConeGeometry(0.04, 0.06, 4), bone, [0.20, 0.055, 0.02], [0, 0, -Math.PI / 2]);
			a.add(lid);
		});
		addProp("spkmod_skin_soda_wand", g => {
			put(g, new THREE.CylinderGeometry(0.018, 0.018, 0.56, 8), toon(0x64748b), [0, 0.16, 0]);
			put(g, new THREE.CylinderGeometry(0.085, 0.085, 0.20, 14), toon(0x22c55e, { emissive: 0x16a34a, emissiveIntensity: 0.25 }), [0, 0.50, 0]);
			put(g, new THREE.CylinderGeometry(0.086, 0.086, 0.04, 14), toon(0xe2e8f0), [0, 0.59, 0]);
		});
		return true;
	} else if (builder === "spaTowel") {
		addHead(a => {
			const wht = toon(0xf8fafc), cyan = toon(0xbae6fd);
			put(a, new THREE.TorusGeometry(0.32, 0.095, 12, 20), wht, [0, -0.04, 0], [Math.PI / 2, 0, 0]);
			put(a, new THREE.SphereGeometry(0.25, 14, 12), wht, [0, 0.14, -0.02], [1.0, 0.85, 1.0]);
			put(a, new THREE.ConeGeometry(0.14, 0.28, 12), cyan, [0.06, 0.34, -0.06], [-0.3, 0, -0.4]);
		});
		addProp("spkmod_skin_spa_duck", g => {
			const yel = toon(0xfacc15), org = toon(0xf97316);
			put(g, new THREE.SphereGeometry(0.12, 12, 10), yel, [0, 0.12, 0], [0.9, 0.8, 1.2]);
			put(g, new THREE.SphereGeometry(0.085, 12, 10), yel, [0, 0.23, 0.08]);
			put(g, new THREE.ConeGeometry(0.036, 0.075, 8), org, [0, 0.22, 0.17], [Math.PI / 2, 0, 0]);
		});
		return true;
	} else if (builder === "salaryman") {
		addHead(a => {
			const tie = toon(0xdc2626), strp = toon(0xfef08a);
			put(a, new THREE.TorusGeometry(0.32, 0.036, 8, 20), tie, [0, -0.05, 0], [Math.PI / 2, 0, 0]);
			const knot = new THREE.Group();
			knot.position.set(0.22, -0.02, 0.20);
			put(knot, new THREE.SphereGeometry(0.055, 8, 8), tie);
			put(knot, new THREE.BoxGeometry(0.06, 0.24, 0.02), tie, [0.08, 0.12, 0], [0, 0, -0.55]);
			put(knot, new THREE.BoxGeometry(0.064, 0.04, 0.024), strp, [0.08, 0.12, 0], [0, 0, -0.55]);
			a.add(knot);
			// Floating stress steam puffs
			const puff = new THREE.Group();
			puff.position.set(-0.26, 0.26, 0);
			put(puff, new THREE.SphereGeometry(0.065, 8, 8), toon(0xe2e8f0, { transparent: true, opacity: 0.75 }));
			a.add(puff);
			animParts.push({ type: "floatY", node: puff, baseY: 0.26 });
		});
		addProp("spkmod_skin_briefcase", g => {
			put(g, new THREE.BoxGeometry(0.32, 0.24, 0.10), toon(0x78350f), [0, 0.04, 0]);
			put(g, new THREE.TorusGeometry(0.06, 0.015, 6, 10, Math.PI), toon(0x451a03), [0, 0.16, 0]);
			put(g, new THREE.BoxGeometry(0.05, 0.04, 0.11), toon(0xfacc15), [0, 0.10, 0]);
		});
		return true;
	} else if (builder === "tinfoilHat") {
		addHead(a => {
			const foil = toon(0xe2e8f0, { emissive: 0x94a3b8, emissiveIntensity: 0.25 });
			put(a, new THREE.ConeGeometry(0.34, 0.50, 5), foil, [0, 0.18, 0]);
			put(a, new THREE.TorusGeometry(0.32, 0.04, 6, 10), foil, [0, -0.05, 0], [Math.PI / 2, 0, 0]);
			const ant = new THREE.Group();
			ant.position.set(0, 0.42, 0);
			put(ant, new THREE.CylinderGeometry(0.012, 0.012, 0.24, 6), foil, [0, 0.12, 0]);
			put(ant, new THREE.SphereGeometry(0.048, 8, 8), toon(0x38bdf8, { emissive: 0x0ea5e9, emissiveIntensity: 0.7 }), [0, 0.25, 0]);
			a.add(ant);
			animParts.push({ type: "earWiggle", node: ant, side: 1, baseRotZ: 0 });
		});
		addProp("spkmod_skin_conspiracy_glass", g => {
			put(g, new THREE.CylinderGeometry(0.02, 0.02, 0.34, 8), toon(0x475569), [0, 0.08, 0]);
			put(g, new THREE.TorusGeometry(0.14, 0.024, 8, 18), toon(0x94a3b8), [0, 0.36, 0]);
			put(g, new THREE.CircleGeometry(0.125, 16), toon(0x7dd3fc, { transparent: true, opacity: 0.5, side: THREE.DoubleSide }), [0, 0.36, 0]);
		});
		return true;
	} else if (builder === "tpMummy") {
		addHead(a => {
			const wrap = toon(0xf8fafc), strip = toon(0xe2e8f0);
			for (let i = 0; i < 4; i++) {
				put(a, new THREE.TorusGeometry(0.33 - i * 0.025, 0.048, 8, 20), i % 2 ? strip : wrap, [0, -0.06 + i * 0.07, 0], [Math.PI / 2 + (i % 2 ? 0.12 : -0.1), 0, 0]);
			}
			put(a, new THREE.SphereGeometry(0.24, 12, 10), wrap, [0, 0.15, 0], [1, 0.7, 1]);
			// Fluttering toilet paper tail from head
			const trail = new THREE.Group();
			trail.position.set(0, 0.05, -0.32);
			put(trail, new THREE.BoxGeometry(0.12, 0.44, 0.015), wrap, [0, -0.22, -0.04]);
			a.add(trail);
			animParts.push({ type: "cape", node: trail, baseRotX: 0.25 });
		});
		addProp("spkmod_skin_scarab_staff", g => {
			put(g, new THREE.CylinderGeometry(0.02, 0.02, 0.66, 8), toon(0xeab308), [0, 0.22, 0]);
			put(g, new THREE.SphereGeometry(0.10, 12, 10), toon(0x22d3ee, { emissive: 0x06b6d4, emissiveIntensity: 0.55 }), [0, 0.60, 0], [1, 1.3, 0.6]);
		});
		return true;
	} else if (builder === "fryingPan") {
		addHead(a => {
			const iron = toon(0x1e293b), eggW = toon(0xffffff), yolk = toon(0xfacc15, { emissive: 0xeab308, emissiveIntensity: 0.3 });
			put(a, new THREE.CylinderGeometry(0.34, 0.30, 0.08, 20), iron, [0, 0.02, 0]);
			put(a, new THREE.BoxGeometry(0.08, 0.04, 0.42), iron, [0, 0.04, -0.44]);
			put(a, new THREE.CylinderGeometry(0.21, 0.22, 0.025, 16), eggW, [0.02, 0.075, 0.02]);
			put(a, new THREE.SphereGeometry(0.085, 12, 10), yolk, [0.02, 0.10, 0.02], [1, 0.6, 1]);
		});
		addProp("spkmod_skin_spatula", g => {
			put(g, new THREE.CylinderGeometry(0.018, 0.018, 0.48, 8), toon(0x1e293b), [0, 0.16, 0]);
			put(g, new THREE.BoxGeometry(0.16, 0.22, 0.02), toon(0xcbd5e1), [0, 0.50, 0]);
		});
		return true;
	} else if (builder === "cactusPot") {
		addHead(a => {
			const pot = toon(0xc2410c), grn = toon(0x16a34a), flw = toon(0xf472b6, { emissive: 0xdb2777, emissiveIntensity: 0.3 });
			put(a, new THREE.CylinderGeometry(0.28, 0.22, 0.18, 16), pot, [0, 0.02, 0]);
			put(a, new THREE.CylinderGeometry(0.30, 0.30, 0.055, 16), pot, [0, 0.11, 0]);
			put(a, new THREE.CylinderGeometry(0.14, 0.15, 0.34, 12), grn, [0, 0.28, 0]);
			put(a, new THREE.SphereGeometry(0.14, 12, 10), grn, [0, 0.45, 0]);
			put(a, new THREE.CylinderGeometry(0.06, 0.06, 0.18, 8), grn, [0.18, 0.34, 0], [0, 0, -0.5]);
			put(a, new THREE.CylinderGeometry(0.055, 0.055, 0.15, 8), grn, [-0.17, 0.30, 0], [0, 0, 0.55]);
			put(a, new THREE.SphereGeometry(0.075, 10, 8), flw, [0, 0.60, 0]);
		});
		addProp("spkmod_skin_watering_can", g => {
			const can = toon(0x38bdf8);
			put(g, new THREE.CylinderGeometry(0.12, 0.14, 0.22, 14), can, [0, 0.12, 0]);
			put(g, new THREE.CylinderGeometry(0.022, 0.036, 0.24, 8), can, [0, 0.16, 0.18], [0.9, 0, 0]);
			put(g, new THREE.TorusGeometry(0.09, 0.018, 6, 12), can, [0, 0.16, -0.12], [0, Math.PI / 2, 0]);
		});
		return true;
	} else if (builder === "toastHead") {
		addHead(a => {
			const crust = toon(0xb45309), crumb = toon(0xfef3c7);
			// Giant golden toast halo frame behind/around head
			const frame = new THREE.Group();
			frame.position.set(0, -0.14, -0.02);
			put(frame, new THREE.BoxGeometry(0.76, 0.12, 0.10), crust, [0, 0.36, 0]);
			put(frame, new THREE.BoxGeometry(0.70, 0.08, 0.11), crumb, [0, 0.31, 0]);
			for (const s of [-1, 1]) {
				put(frame, new THREE.BoxGeometry(0.11, 0.68, 0.10), crust, [s * 0.36, 0.02, 0]);
				put(frame, new THREE.BoxGeometry(0.07, 0.62, 0.11), crumb, [s * 0.31, 0.02, 0]);
			}
			put(frame, new THREE.BoxGeometry(0.76, 0.10, 0.10), crust, [0, -0.32, 0]);
			a.add(frame);
		});
		addProp("spkmod_skin_butter_knife", g => {
			put(g, new THREE.CylinderGeometry(0.022, 0.022, 0.24, 8), toon(0x92400e), [0, 0.04, 0]);
			put(g, new THREE.BoxGeometry(0.055, 0.42, 0.016), toon(0xe2e8f0), [0, 0.36, 0]);
			put(g, new THREE.BoxGeometry(0.08, 0.08, 0.05), toon(0xfde047), [0.02, 0.48, 0.02]);
		});
		return true;
	} else if (builder === "bananaSuit") {
		addHead(a => {
			const yel = toon(0xfacc15), tip = toon(0x451a03), pale = toon(0xfef9c3);
			put(a, new THREE.CylinderGeometry(0.18, 0.24, 0.38, 12), yel, [0, 0.16, -0.04], [-0.25, 0, 0]);
			put(a, new THREE.ConeGeometry(0.18, 0.30, 12), yel, [0, 0.44, -0.14], [-0.55, 0, 0]);
			put(a, new THREE.CylinderGeometry(0.045, 0.06, 0.10, 8), tip, [0, 0.59, -0.22], [-0.6, 0, 0]);
			for (const s of [-1, 1]) {
				put(a, new THREE.BoxGeometry(0.10, 0.26, 0.04), pale, [s * 0.26, -0.02, 0.05], [0, 0, -s * 0.45]);
			}
		});
		addProp("spkmod_skin_banana_bunch", g => {
			const yel = toon(0xfacc15);
			for (const s of [-1, 0, 1]) {
				put(g, new THREE.TorusGeometry(0.14, 0.036, 8, 12, Math.PI * 0.75), yel, [s * 0.06, 0.16, 0], [0, s * 0.2, 0.5]);
			}
		});
		return true;
	} else if (builder === "iceCream") {
		addHead(a => {
			const cone = toon(0xd97706), scoop = toon(0xf9a8d4), cherry = toon(0xef4444, { emissive: 0xdc2626, emissiveIntensity: 0.3 });
			put(a, new THREE.SphereGeometry(0.30, 16, 12), scoop, [0, 0.02, 0], [1.0, 0.72, 1.0]);
			put(a, new THREE.ConeGeometry(0.22, 0.48, 16), cone, [0.05, 0.36, -0.02], [0, 0, -0.18]);
			put(a, new THREE.SphereGeometry(0.068, 10, 8), cherry, [0.14, 0.62, -0.02]);
			const sprColors = [0x38bdf8, 0xfacc15, 0x4ade80, 0xf43f5e];
			for (let i = 0; i < 8; i++) {
				const ang = (i / 8) * Math.PI * 2;
				put(a, new THREE.BoxGeometry(0.03, 0.03, 0.07), toon(sprColors[i % 4]), [Math.cos(ang) * 0.27, 0.08, Math.sin(ang) * 0.27], [0, ang, 0.4]);
			}
		});
		addProp("spkmod_skin_giant_spoon", g => {
			put(g, new THREE.CylinderGeometry(0.02, 0.022, 0.58, 8), toon(0xe2e8f0), [0, 0.20, 0]);
			put(g, new THREE.SphereGeometry(0.12, 12, 10), toon(0xf1f5f9), [0, 0.56, 0], [0.9, 1.25, 0.38]);
		});
		return true;
	} else if (builder === "tacoFiesta") {
		addHead(a => {
			const shell = toon(0xeab308), letMat = toon(0x22c55e), tom = toon(0xef4444), chz = toon(0xfde047);
			put(a, new THREE.CylinderGeometry(0.34, 0.34, 0.24, 18, 1, false, 0, Math.PI), shell, [0, 0.02, 0], [0, 0, -Math.PI / 2]);
			for (let i = -2; i <= 2; i++) {
				put(a, new THREE.SphereGeometry(0.075, 8, 8), letMat, [i * 0.11, 0.14, 0.04]);
				put(a, new THREE.BoxGeometry(0.06, 0.06, 0.06), i % 2 ? tom : chz, [i * 0.10, 0.19, -0.02]);
			}
		});
		addProp("spkmod_skin_maraca", g => {
			put(g, new THREE.CylinderGeometry(0.02, 0.022, 0.26, 8), toon(0xb45309), [0, 0.08, 0]);
			put(g, new THREE.SphereGeometry(0.11, 12, 10), toon(0xef4444), [0, 0.28, 0], [1, 1.2, 1]);
			put(g, new THREE.TorusGeometry(0.105, 0.018, 6, 14), toon(0xfacc15), [0, 0.28, 0], [Math.PI / 2, 0, 0]);
		});
		return true;
	} else if (builder === "pizzaBoy") {
		addHead(a => {
			const red = toon(0xdc2626), chz = toon(0xfacc15), crust = toon(0xd97706), pep = toon(0xb91c1c);
			put(a, new THREE.SphereGeometry(0.31, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.52), red, [0, -0.05, 0]);
			put(a, new THREE.CylinderGeometry(0.28, 0.28, 0.03, 14, 1, false, -0.9, 1.8), red, [0, -0.04, 0.16]);
			// Giant pepperoni pizza slice on top of cap
			put(a, new THREE.CylinderGeometry(0.24, 0.24, 0.045, 3), chz, [0, 0.24, 0.04], [0, Math.PI, 0]);
			put(a, new THREE.BoxGeometry(0.38, 0.06, 0.06), crust, [0, 0.24, -0.11]);
			put(a, new THREE.CylinderGeometry(0.042, 0.042, 0.052, 10), pep, [0, 0.25, 0.04]);
			put(a, new THREE.CylinderGeometry(0.036, 0.036, 0.052, 10), pep, [-0.07, 0.25, -0.03]);
			put(a, new THREE.CylinderGeometry(0.036, 0.036, 0.052, 10), pep, [0.07, 0.25, -0.03]);
		});
		addProp("spkmod_skin_pizza_boxes", g => {
			const box = toon(0xf8fafc), badge = toon(0xef4444);
			for (let i = 0; i < 3; i++) {
				put(g, new THREE.BoxGeometry(0.34, 0.055, 0.34), box, [0, 0.08 + i * 0.062, 0]);
			}
			put(g, new THREE.CylinderGeometry(0.08, 0.08, 0.01, 12), badge, [0, 0.24, 0]);
		});
		return true;
	} else if (builder === "duckling") {
		addHead(a => {
			const yel = toon(0xfde047), beak = toon(0xf97316);
			put(a, new THREE.SphereGeometry(0.31, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.56), yel, [0, -0.05, 0]);
			put(a, new THREE.SphereGeometry(0.14, 12, 8), beak, [0, -0.02, 0.32], [1.1, 0.42, 1.0]);
			put(a, new THREE.ConeGeometry(0.05, 0.16, 6), yel, [0, 0.30, 0.02], [-0.25, 0, 0]);
			put(a, new THREE.ConeGeometry(0.04, 0.13, 6), yel, [0.04, 0.29, -0.04], [-0.45, 0, -0.25]);
		});
		addBody(spine, "spkmod_skin_duck_wings", [0, 0.04, -0.64], wa => {
			const yel = toon(0xfde047);
			for (const s of [-1, 1]) {
				const w = new THREE.Group();
				w.position.set(s * 0.18, 0, 0);
				put(w, new THREE.SphereGeometry(0.18, 12, 10), yel, [s * 0.16, 0, 0], [0, 0, -s * 0.3], [1.3, 0.7, 0.45]);
				wa.add(w);
				animParts.push({ type: "wing", node: w, side: s });
			}
		});
		addProp("spkmod_skin_bread_basket", g => {
			put(g, new THREE.CylinderGeometry(0.14, 0.10, 0.14, 12), toon(0xb45309), [0, 0.08, 0]);
			put(g, new THREE.SphereGeometry(0.09, 10, 8), toon(0xfbbf24), [0, 0.17, 0], [1.2, 0.75, 0.9]);
		});
		return true;
	} else if (builder === "mooCow") {
		addHead(a => {
			const wht = toon(0xf8fafc), blk = toon(0x18181b), pnk = toon(0xf9a8d4), horn = toon(0xfef3c7);
			for (const s of [-1, 1]) {
				const ear = new THREE.Group();
				ear.position.set(s * 0.26, -0.05, 0.02);
				const baseRotZ = s * 0.42;
				ear.rotation.z = baseRotZ;
				put(ear, new THREE.SphereGeometry(0.13, 12, 10), s === 1 ? blk : wht, [s * 0.06, 0, 0], null, [1.2, 0.65, 0.42]);
				put(ear, new THREE.SphereGeometry(0.08, 10, 8), pnk, [s * 0.06, -0.005, 0.045], null, [0.95, 0.48, 0.22]);
				a.add(ear);
				animParts.push({ type: "earWiggle", node: ear, side: s, baseRotZ });
				// Curved cow horns anchored deeply into skull dome (no floating gap)
				const hGroup = new THREE.Group();
				hGroup.position.set(s * 0.14, -0.03, 0.04);
				hGroup.rotation.set(0.12, 0, -s * 0.30);
				put(hGroup, new THREE.ConeGeometry(0.058, 0.18, 10), horn, [0, 0.06, 0]);
				put(hGroup, new THREE.ConeGeometry(0.036, 0.12, 10), horn, [-s * 0.015, 0.165, 0.01], [0, 0, s * 0.32]);
				a.add(hGroup);
			}
			put(a, new THREE.CylinderGeometry(0.05, 0.075, 0.09, 8), toon(0xeab308), [0, -0.34, 0.24]);
		});
		addBody(pelvis, "spkmod_skin_cow_tail", [0, -0.14, -0.20], ta => {
			const tr = new THREE.Group();
			put(tr, new THREE.CylinderGeometry(0.022, 0.026, 0.54, 8), toon(0xf8fafc), [0, -0.08, -0.28], [-1.25, 0, 0]);
			put(tr, new THREE.SphereGeometry(0.068, 10, 8), toon(0x18181b), [0, -0.16, -0.54], null, [0.9, 1.3, 0.9]);
			ta.add(tr);
			animParts.push({ type: "tail", node: tr, speed: 4.0, amp: 0.3 });
		});
		addProp("spkmod_skin_milk_carton", g => {
			put(g, new THREE.BoxGeometry(0.14, 0.24, 0.14), toon(0xf8fafc), [0, 0.12, 0]);
			put(g, new THREE.BoxGeometry(0.144, 0.08, 0.144), toon(0x38bdf8), [0, 0.10, 0]);
			put(g, new THREE.ConeGeometry(0.10, 0.10, 4), toon(0x38bdf8), [0, 0.28, 0], [0, Math.PI / 4, 0]);
		});
		return true;
	} else if (builder === "cloudLamb") {
		addHead(a => {
			const wool = toon(0xfefce8), horn = toon(0xfbbf24), hornDark = toon(0xd97706), pnk = toon(0xf9a8d4);
			const puffs = [[0, 0.10, 0, 0.23], [-0.18, 0.05, 0.03, 0.15], [0.18, 0.05, 0.03, 0.15], [0, 0.08, 0.16, 0.145], [0, 0.06, -0.16, 0.16], [-0.12, 0.19, -0.04, 0.145], [0.12, 0.19, -0.04, 0.145]];
			for (const [x, y, z, r] of puffs) put(a, new THREE.SphereGeometry(r, 12, 10), wool, [x, y, z]);
			for (const s of [-1, 1]) {
				// Curly spiraled ram horns emerging cleanly OUTSIDE the side wool puffs
				const h = new THREE.Group();
				h.position.set(s * 0.32, 0.01, 0.02);
				h.rotation.set(0.12, s * Math.PI / 2, 0);
				put(h, new THREE.TorusGeometry(0.115, 0.038, 10, 18, Math.PI * 1.55), horn, [0, -0.02, 0.02]);
				put(h, new THREE.TorusGeometry(0.062, 0.028, 8, 14, Math.PI * 1.25), hornDark, [0.02, -0.04, 0.068], [0, 0, 0.85]);
				put(h, new THREE.SphereGeometry(0.028, 8, 8), hornDark, [-0.035, -0.05, 0.082]);
				a.add(h);
				// Cute floppy lamb ears tucked neatly under the curly horns
				const ear = new THREE.Group();
				ear.position.set(s * 0.27, -0.11, -0.01);
				const baseRotZ = s * 0.82;
				ear.rotation.z = baseRotZ;
				put(ear, new THREE.SphereGeometry(0.095, 10, 8), wool, [s * 0.07, 0, 0], null, [1.3, 0.55, 0.42]);
				put(ear, new THREE.SphereGeometry(0.06, 8, 8), pnk, [s * 0.07, -0.005, 0.032], null, [1.05, 0.42, 0.22]);
				a.add(ear);
				animParts.push({ type: "earWiggle", node: ear, side: s, baseRotZ });
			}
		});
		addProp("spkmod_skin_shepherd_bell", g => {
			put(g, new THREE.CylinderGeometry(0.02, 0.02, 0.68, 8), toon(0x92400e), [0, 0.24, 0]);
			put(g, new THREE.TorusGeometry(0.09, 0.022, 8, 12, Math.PI), toon(0x92400e), [0.09, 0.58, 0]);
			put(g, new THREE.SphereGeometry(0.055, 10, 8), toon(0xfacc15), [0.17, 0.50, 0]);
		});
		return true;
	} else if (builder === "raccoon") {
		addHead(a => {
			const gry = toon(0x64748b), blk = toon(0x18181b), wht = toon(0xf1f5f9);
			for (const s of [-1, 1]) {
				// Seated cleanly into skull sides matching kitsune ear anchor depth
				const ear = new THREE.Group();
				ear.position.set(s * 0.20, -0.07, 0.02);
				const baseRotZ = -s * 0.32;
				ear.rotation.z = baseRotZ;
				ear.rotation.x = 0.08;
				put(ear, new THREE.ConeGeometry(0.125, 0.26, 6), blk, [0, 0.09, 0], [0, Math.PI / 6, 0], [1, 1, 0.52]);
				put(ear, new THREE.ConeGeometry(0.078, 0.17, 6), wht, [0, 0.08, 0.032], [0, Math.PI / 6, 0], [1, 1, 0.38]);
				a.add(ear);
				animParts.push({ type: "earWiggle", node: ear, side: s, baseRotZ });
			}
			// Bandit goggles resting snug against the brow
			put(a, new THREE.BoxGeometry(0.44, 0.095, 0.065), blk, [0, -0.08, 0.24]);
			for (const s of [-1, 1]) put(a, new THREE.TorusGeometry(0.072, 0.018, 8, 14), gry, [s * 0.11, -0.08, 0.275]);
		});
		addBody(pelvis, "spkmod_skin_raccoon_tail", [0, -0.14, -0.22], ta => {
			const tr = new THREE.Group(), gry = toon(0x64748b), blk = toon(0x18181b);
			for (let i = 0; i < 6; i++) {
				put(tr, new THREE.SphereGeometry(0.12 - i * 0.008, 12, 10), i % 2 === 0 ? gry : blk, [0, 0.02 + i * 0.07, -0.14 - i * 0.12], null, [1.0, 1.0, 1.2]);
			}
			ta.add(tr);
			animParts.push({ type: "tail", node: tr, speed: 4.5, amp: 0.34 });
		});
		addProp("spkmod_skin_loot_bag", g => {
			put(g, new THREE.SphereGeometry(0.15, 12, 10), toon(0xd97706), [0, 0.06, 0], null, [1, 1.15, 1]);
			put(g, new THREE.CylinderGeometry(0.06, 0.08, 0.08, 10), toon(0xfacc15), [0, 0.21, 0]);
		});
		return true;
	} else if (builder === "penguin") {
		addHead(a => {
			const blk = toon(0x0f172a), org = toon(0xf97316), red = toon(0xef4444);
			put(a, new THREE.SphereGeometry(0.32, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.54), blk, [0, -0.05, 0]);
			put(a, new THREE.ConeGeometry(0.09, 0.18, 10), org, [0, -0.03, 0.34], [Math.PI / 2, 0, 0]);
			put(a, new THREE.TorusGeometry(0.28, 0.055, 8, 18), red, [0, -0.34, 0.02], [Math.PI / 2, 0, 0]);
		});
		addBody(spine, "spkmod_skin_penguin_wings", [0, 0.02, -0.60], wa => {
			const blk = toon(0x0f172a);
			for (const s of [-1, 1]) {
				const w = new THREE.Group();
				w.position.set(s * 0.22, 0, 0);
				put(w, new THREE.SphereGeometry(0.16, 10, 8), blk, [s * 0.14, -0.06, 0], [0, 0, -s * 0.6], [1.4, 0.55, 0.45]);
				wa.add(w);
				animParts.push({ type: "wing", node: w, side: s });
			}
		});
		addProp("spkmod_skin_fish_pop", g => {
			put(g, new THREE.CylinderGeometry(0.018, 0.018, 0.34, 8), toon(0xfde68a), [0, 0.06, 0]);
			put(g, new THREE.SphereGeometry(0.12, 12, 10), toon(0x38bdf8, { emissive: 0x0ea5e9, emissiveIntensity: 0.3 }), [0, 0.34, 0], [0.7, 1.3, 0.4]);
			put(g, new THREE.ConeGeometry(0.08, 0.12, 4), toon(0x38bdf8), [0, 0.50, 0], [Math.PI, 0, 0]);
		});
		return true;
	} else if (builder === "rooster") {
		addHead(a => {
			const red = toon(0xef4444), org = toon(0xf97316);
			// Dome-hugging comb ridge + 4 lobes curved tightly along Speaki's skull (zero gap)
			put(a, new THREE.BoxGeometry(0.068, 0.11, 0.34), red, [0, -0.015, -0.02], [0.28, 0, 0]);
			const lobes = [
				[0, 0.065, 0.14, 0.092],
				[0, 0.075, 0.03, 0.095],
				[0, 0.035, -0.08, 0.086],
				[0, -0.025, -0.18, 0.078]
			];
			for (const [lx, ly, lz, lr] of lobes) {
				put(a, new THREE.SphereGeometry(lr, 10, 8), red, [lx, ly, lz], null, [0.44, 1.38, 0.92]);
			}
			put(a, new THREE.ConeGeometry(0.075, 0.16, 8), org, [0, -0.04, 0.31], [Math.PI / 2, 0, 0]);
		});
		// Prominent arching multicolored rooster tail clearing well behind long hair & hood
		addBody(pelvis, "spkmod_skin_rooster_tail", [0, -0.06, -0.40], ta => {
			const tr = new THREE.Group(), cols = [0xef4444, 0xf97316, 0xfacc15, 0x16a34a, 0x2563eb];
			for (let i = 0; i < 5; i++) {
				const off = i - 2;
				const mat = toon(cols[i]);
				const plume = new THREE.Group();
				plume.position.set(off * 0.07, 0.02, -0.12);
				plume.rotation.y = off * 0.18;
				plume.rotation.z = -off * 0.14;
				put(plume, new THREE.ConeGeometry(0.078, 0.50, 8), mat, [0, 0.16, -0.22], [-0.88, 0, 0], [0.65, 1.0, 1.1]);
				put(plume, new THREE.ConeGeometry(0.066, 0.44, 8), mat, [0, 0.42, -0.42], [-0.35, 0, 0], [0.58, 1.0, 1.05]);
				tr.add(plume);
			}
			ta.add(tr);
			animParts.push({ type: "tail", node: tr, speed: 5.0, amp: 0.26 });
		});
		addProp("spkmod_skin_rubber_chicken", g => {
			const yel = toon(0xfacc15), red = toon(0xef4444);
			put(g, new THREE.SphereGeometry(0.11, 10, 8), yel, [0, 0.16, 0], null, [0.85, 1.2, 0.85]);
			put(g, new THREE.CylinderGeometry(0.036, 0.044, 0.24, 8), yel, [0, 0.34, 0]);
			put(g, new THREE.SphereGeometry(0.068, 10, 8), yel, [0, 0.48, 0.02]);
			put(g, new THREE.ConeGeometry(0.038, 0.09, 6), red, [0, 0.48, 0.11], [Math.PI / 2, 0, 0]);
		});
		return true;
	} else if (builder === "pajamas") {
		addHead(a => {
			const cap = toon(0x6366f1), dot = toon(0xfef08a), wht = toon(0xf8fafc);
			put(a, new THREE.TorusGeometry(0.28, 0.055, 8, 18), wht, [0, -0.04, 0], [Math.PI / 2, 0, 0]);
			put(a, new THREE.ConeGeometry(0.27, 0.46, 14), cap, [0, 0.18, -0.06], [-0.35, 0, 0]);
			put(a, new THREE.ConeGeometry(0.11, 0.30, 10), cap, [0.16, 0.28, -0.22], [-0.85, 0, -0.9]);
			put(a, new THREE.SphereGeometry(0.075, 10, 8), wht, [0.30, 0.20, -0.34]);
			for (let i = 0; i < 3; i++) {
				const orb = new THREE.Group();
				put(orb, new THREE.SphereGeometry(0.045 + i * 0.012, 8, 8), dot);
				a.add(orb);
				animParts.push({ type: "orbit", node: orb, radius: 0.48, baseY: 0.18 + i * 0.08, phase: (i / 3) * Math.PI * 2 });
			}
		});
		addProp("spkmod_skin_pillow", g => {
			put(g, new THREE.BoxGeometry(0.32, 0.40, 0.12), toon(0xe0e7ff), [0, 0.18, 0]);
			put(g, new THREE.SphereGeometry(0.05, 8, 8), toon(0xfde047), [0, 0.18, 0.07]);
		});
		return true;
	} else if (builder === "honkClown") {
		addHead(a => {
			const cols = [0xef4444, 0xf97316, 0xfacc15, 0x22c55e, 0x3b82f6, 0xa855f7];
			for (let i = 0; i < 12; i++) {
				const ang = (i / 12) * Math.PI * 2;
				put(a, new THREE.SphereGeometry(0.145, 10, 8), toon(cols[i % 6]), [Math.cos(ang) * 0.26, 0.08 + (i % 2) * 0.09, Math.sin(ang) * 0.26]);
			}
			put(a, new THREE.SphereGeometry(0.18, 12, 10), toon(0xf43f5e), [0, 0.22, 0]);
			put(a, new THREE.TorusGeometry(0.28, 0.06, 8, 18), toon(0xfef08a), [0, -0.35, 0], [Math.PI / 2, 0, 0]);
		});
		addProp("spkmod_skin_clown_mallet", g => {
			put(g, new THREE.CylinderGeometry(0.022, 0.022, 0.56, 8), toon(0xfacc15), [0, 0.20, 0]);
			put(g, new THREE.CylinderGeometry(0.15, 0.15, 0.36, 16), toon(0xef4444), [0, 0.54, 0], [0, 0, Math.PI / 2]);
			for (const s of [-1, 1]) put(g, new THREE.CylinderGeometry(0.158, 0.158, 0.04, 16), toon(0xfacc15), [s * 0.16, 0.54, 0], [0, 0, Math.PI / 2]);
		});
		return true;
	} else if (builder === "sushiHat") {
		addHead(a => {
			const rice = toon(0xf8fafc), salmon = toon(0xfb7185), stripe = toon(0xffedd5), nori = toon(0x14532d);
			put(a, new THREE.BoxGeometry(0.36, 0.16, 0.56), rice, [0, 0.04, 0]);
			put(a, new THREE.BoxGeometry(0.40, 0.09, 0.64), salmon, [0, 0.15, 0]);
			for (const sz of [-0.18, 0, 0.18]) put(a, new THREE.BoxGeometry(0.41, 0.095, 0.03), stripe, [0, 0.155, sz], [0, 0.35, 0]);
			put(a, new THREE.BoxGeometry(0.42, 0.24, 0.14), nori, [0, 0.10, 0]);
		});
		addProp("spkmod_skin_soy_bottle", g => {
			put(g, new THREE.CylinderGeometry(0.075, 0.095, 0.24, 12), toon(0x451a03), [0, 0.12, 0]);
			put(g, new THREE.CylinderGeometry(0.04, 0.055, 0.09, 10), toon(0xdc2626), [0, 0.27, 0]);
		});
		return true;
	} else if (builder === "bobaTea") {
		addHead(a => {
			const cup = toon(0xe6ccb2), lid = toon(0xffffff, { transparent: true, opacity: 0.65 }), straw = toon(0xf472b6), pearl = toon(0x1c1917);
			put(a, new THREE.CylinderGeometry(0.26, 0.22, 0.20, 18), cup, [0, 0.05, 0]);
			put(a, new THREE.SphereGeometry(0.26, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.5), lid, [0, 0.14, 0]);
			put(a, new THREE.CylinderGeometry(0.045, 0.045, 0.44, 12), straw, [0.06, 0.34, 0], [0, 0, -0.18]);
			for (let i = 0; i < 6; i++) {
				const orb = new THREE.Group();
				put(orb, new THREE.SphereGeometry(0.055, 10, 8), pearl);
				a.add(orb);
				animParts.push({ type: "orbit", node: orb, radius: 0.46, baseY: 0.04 + (i % 2) * 0.12, phase: (i / 6) * Math.PI * 2 });
			}
		});
		addProp("spkmod_skin_boba_cup", g => {
			put(g, new THREE.CylinderGeometry(0.11, 0.085, 0.26, 14), toon(0xe6ccb2), [0, 0.14, 0]);
			put(g, new THREE.CylinderGeometry(0.025, 0.025, 0.22, 8), toon(0xf472b6), [0, 0.32, 0]);
		});
		return true;
	} else if (builder === "toadstool") {
		addHead(a => {
			const cap = toon(0xdc2626), wht = toon(0xf8fafc), glow = toon(0x86efac, { emissive: 0x4ade80, emissiveIntensity: 0.8 });
			put(a, new THREE.SphereGeometry(0.56, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.52), cap, [0, -0.02, 0], null, [1, 0.72, 1]);
			put(a, new THREE.CylinderGeometry(0.52, 0.52, 0.04, 20), wht, [0, -0.03, 0]);
			const spots = [[0, 0.36, 0, 0.12], [0.34, 0.18, 0.16, 0.10], [-0.34, 0.18, 0.16, 0.10], [0.24, 0.20, -0.30, 0.10], [-0.24, 0.20, -0.30, 0.10], [0, 0.18, 0.38, 0.10]];
			for (const [x, y, z, r] of spots) put(a, new THREE.SphereGeometry(r, 10, 8), wht, [x, y, z], null, [1, 0.5, 1]);
			for (let i = 0; i < 4; i++) {
				const orb = new THREE.Group();
				put(orb, new THREE.SphereGeometry(0.042, 8, 8), glow);
				a.add(orb);
				animParts.push({ type: "orbit", node: orb, radius: 0.62, baseY: 0.12, phase: (i / 4) * Math.PI * 2 });
			}
		});
		addProp("spkmod_skin_shroom_wand", g => {
			put(g, new THREE.CylinderGeometry(0.024, 0.032, 0.58, 8), toon(0xfef3c7), [0, 0.20, 0]);
			put(g, new THREE.SphereGeometry(0.15, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), toon(0xdc2626), [0, 0.48, 0]);
		});
		return true;
	} else if (builder === "detective") {
		addHead(a => {
			const plaid = toon(0x92400e), dark = toon(0x451a03), clue = toon(0xfacc15, { emissive: 0xeab308, emissiveIntensity: 0.65 });
			put(a, new THREE.SphereGeometry(0.32, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.55), plaid, [0, -0.05, 0]);
			put(a, new THREE.BoxGeometry(0.28, 0.035, 0.18), dark, [0, -0.04, 0.30]);
			put(a, new THREE.BoxGeometry(0.28, 0.035, 0.18), dark, [0, -0.04, -0.30]);
			put(a, new THREE.SphereGeometry(0.05, 8, 8), dark, [0, 0.27, 0]);
			for (let i = 0; i < 3; i++) {
				const orb = new THREE.Group();
				put(orb, new THREE.OctahedronGeometry(0.055, 0), clue);
				a.add(orb);
				animParts.push({ type: "orbit", node: orb, radius: 0.52, baseY: 0.22, phase: (i / 3) * Math.PI * 2 });
			}
		});
		addProp("spkmod_skin_detective_glass", g => {
			put(g, new THREE.CylinderGeometry(0.024, 0.028, 0.36, 8), toon(0x78350f), [0, 0.08, 0]);
			put(g, new THREE.TorusGeometry(0.17, 0.03, 10, 20), toon(0xf59e0b), [0, 0.40, 0]);
			put(g, new THREE.CircleGeometry(0.155, 16), toon(0xbae6fd, { transparent: true, opacity: 0.5, side: THREE.DoubleSide }), [0, 0.40, 0]);
		});
		return true;
	} else if (builder === "mariachi") {
		addHead(a => {
			const blk = toon(0x18181b), gld = toon(0xfacc15), red = toon(0xe11d48);
			put(a, new THREE.CylinderGeometry(0.66, 0.62, 0.05, 24), blk, [0, -0.02, 0]);
			put(a, new THREE.TorusGeometry(0.64, 0.035, 8, 24), gld, [0, 0.01, 0], [Math.PI / 2, 0, 0]);
			put(a, new THREE.ConeGeometry(0.26, 0.36, 16), blk, [0, 0.16, 0]);
			put(a, new THREE.TorusGeometry(0.25, 0.03, 8, 18), red, [0, 0.03, 0], [Math.PI / 2, 0, 0]);
		});
		// Use calibrated Q.GUITAR_R so the mariachi guitar faces outward cleanly
		addProp("spkmod_skin_acoustic_guitar", g => {
			const wood = toon(0xd97706), neck = toon(0x78350f), hole = toon(0x1c1917), gld = toon(0xfacc15), str = toon(0xfef3c7);
			put(g, new THREE.CylinderGeometry(0.16, 0.16, 0.075, 18), wood, [0, 0.01, 0], [Math.PI / 2, 0, 0]);
			put(g, new THREE.CylinderGeometry(0.125, 0.125, 0.075, 16), wood, [0, 0.21, 0], [Math.PI / 2, 0, 0]);
			put(g, new THREE.CylinderGeometry(0.052, 0.052, 0.014, 14), hole, [0, 0.14, 0.036], [Math.PI / 2, 0, 0]);
			put(g, new THREE.TorusGeometry(0.062, 0.009, 6, 16), gld, [0, 0.14, 0.042]);
			put(g, new THREE.BoxGeometry(0.11, 0.026, 0.018), neck, [0, -0.01, 0.042]);
			put(g, new THREE.BoxGeometry(0.056, 0.48, 0.032), neck, [0, 0.50, 0.01]);
			put(g, new THREE.BoxGeometry(0.032, 0.56, 0.008), str, [0, 0.36, 0.034]);
			put(g, new THREE.BoxGeometry(0.085, 0.12, 0.032), neck, [0, 0.78, 0.01]);
			for (const s of [-1, 1]) {
				put(g, new THREE.CylinderGeometry(0.01, 0.01, 0.04, 6), gld, [s * 0.055, 0.76, 0.01], [0, 0, Math.PI / 2]);
				put(g, new THREE.CylinderGeometry(0.01, 0.01, 0.04, 6), gld, [s * 0.055, 0.81, 0.01], [0, 0, Math.PI / 2]);
			}
		}, [0.04, -0.14, 0.09], rightHand, Q.GUITAR_R);
		return true;
	} else if (builder === "ramenBowl") {
		addHead(a => {
			const bowl = toon(0xb91c1c), rim = toon(0xfacc15), broth = toon(0xf59e0b), egg = toon(0xffffff), yolk = toon(0xf97316), nori = toon(0x14532d), stick = toon(0x78350f);
			put(a, new THREE.CylinderGeometry(0.38, 0.22, 0.26, 20), bowl, [0, 0.08, 0]);
			put(a, new THREE.TorusGeometry(0.37, 0.025, 8, 20), rim, [0, 0.21, 0], [Math.PI / 2, 0, 0]);
			put(a, new THREE.CylinderGeometry(0.35, 0.35, 0.02, 18), broth, [0, 0.19, 0]);
			put(a, new THREE.SphereGeometry(0.09, 10, 8), egg, [-0.12, 0.21, 0.06], null, [1.2, 0.55, 0.9]);
			put(a, new THREE.SphereGeometry(0.05, 8, 8), yolk, [-0.12, 0.23, 0.06]);
			put(a, new THREE.BoxGeometry(0.16, 0.20, 0.015), nori, [0.18, 0.28, -0.14], [-0.25, -0.4, 0]);
			put(a, new THREE.CylinderGeometry(0.012, 0.016, 0.56, 8), stick, [0.08, 0.28, 0.06], [0.25, 0, -0.85]);
			put(a, new THREE.CylinderGeometry(0.012, 0.016, 0.56, 8), stick, [0.06, 0.30, 0.11], [0.22, 0, -0.78]);
		});
		// Right-side-up Japanese ramen ladle: cup opens upward (+Z under Q.HERO_R), double-sided with golden broth inside
		addProp("spkmod_skin_ramen_ladle", g => {
			const red = toon(0xdc2626), blk = toon(0x18181b, { side: THREE.DoubleSide }), broth = toon(0xf59e0b), cake = toon(0xf8fafc), swirl = toon(0xf472b6);
			put(g, new THREE.CylinderGeometry(0.018, 0.022, 0.48, 8), red, [0, 0.18, 0]);
			const cup = new THREE.Group();
			cup.position.set(0, 0.49, -0.02);
			cup.rotation.x = Math.PI / 2 - 0.35;
			put(cup, new THREE.SphereGeometry(0.115, 16, 12, 0, Math.PI * 2, Math.PI * 0.5, Math.PI * 0.5), blk, [0, 0, 0]);
			put(cup, new THREE.TorusGeometry(0.115, 0.012, 8, 18), red, [0, 0, 0], [Math.PI / 2, 0, 0]);
			put(cup, new THREE.CylinderGeometry(0.104, 0.104, 0.014, 16), broth, [0, -0.016, 0]);
			put(cup, new THREE.CylinderGeometry(0.032, 0.032, 0.016, 12), cake, [0.02, -0.005, 0.01]);
			put(cup, new THREE.SphereGeometry(0.014, 8, 8), swirl, [0.02, 0.004, 0.01]);
			g.add(cup);
		});
		return true;
	} else if (builder === "cardboardBot") {
		addHead(a => {
			const box = toon(0xc49a6c), tape = toon(0x94a3b8), eye = toon(0x38bdf8, { emissive: 0x0ea5e9, emissiveIntensity: 0.7 });
			put(a, new THREE.BoxGeometry(0.56, 0.42, 0.52), box, [0, 0.12, 0]);
			put(a, new THREE.BoxGeometry(0.57, 0.07, 0.12), tape, [0, 0.33, 0]);
			put(a, new THREE.BoxGeometry(0.10, 0.10, 0.03), eye, [-0.13, 0.14, 0.26]);
			put(a, new THREE.BoxGeometry(0.10, 0.10, 0.03), eye, [0.13, 0.14, 0.26]);
			const ant = new THREE.Group();
			ant.position.set(0, 0.34, 0);
			put(ant, new THREE.CylinderGeometry(0.014, 0.014, 0.22, 6), tape, [0, 0.11, 0], [0, 0, 0.22]);
			put(ant, new THREE.SphereGeometry(0.045, 8, 8), toon(0xef4444, { emissive: 0xdc2626, emissiveIntensity: 0.7 }), [-0.04, 0.22, 0]);
			a.add(ant);
			animParts.push({ type: "earWiggle", node: ant, side: 1, baseRotZ: 0 });
		});
		addProp("spkmod_skin_robot_claw", g => {
			put(g, new THREE.BoxGeometry(0.14, 0.26, 0.14), toon(0xc49a6c), [0, 0.12, 0]);
			for (const s of [-1, 1]) put(g, new THREE.BoxGeometry(0.04, 0.16, 0.06), toon(0x94a3b8), [s * 0.07, 0.32, 0], [0, 0, s * 0.25]);
		});
		return true;
	} else if (builder === "crtTv") {
		addHead(a => {
			const shell = toon(0xe7e5e4), bezel = toon(0x334155), screen = toon(0x0ea5e9, { emissive: 0x38bdf8, emissiveIntensity: 0.55 }), antMat = toon(0x94a3b8);
			put(a, new THREE.BoxGeometry(0.62, 0.48, 0.52), shell, [0, 0.12, -0.02]);
			put(a, new THREE.BoxGeometry(0.48, 0.34, 0.04), bezel, [-0.04, 0.12, 0.24]);
			put(a, new THREE.BoxGeometry(0.42, 0.28, 0.046), screen, [-0.04, 0.12, 0.245]);
			// Cute glowing pixel ^_^ on screen
			for (const s of [-1, 1]) put(a, new THREE.BoxGeometry(0.08, 0.03, 0.055), toon(0xffffff), [-0.04 + s * 0.10, 0.16, 0.25]);
			put(a, new THREE.BoxGeometry(0.10, 0.025, 0.055), toon(0xffffff), [-0.04, 0.07, 0.25]);
			// Rabbit-ear antennas
			for (const s of [-1, 1]) {
				put(a, new THREE.CylinderGeometry(0.01, 0.012, 0.36, 6), antMat, [s * 0.12, 0.48, 0], [0, 0, -s * 0.45]);
			}
		});
		addProp("spkmod_skin_tv_remote", g => {
			put(g, new THREE.BoxGeometry(0.08, 0.28, 0.035), toon(0x1e293b), [0, 0.14, 0]);
			put(g, new THREE.SphereGeometry(0.02, 6, 6), toon(0xef4444), [0.02, 0.24, 0.02]);
		});
		return true;
	} else if (builder === "snail") {
		addHead(a => {
			const body = toon(0xfde68a), eye = toon(0x18181b), wht = toon(0xffffff);
			for (const s of [-1, 1]) {
				const stalk = new THREE.Group();
				stalk.position.set(s * 0.16, 0.02, 0.08);
				const baseRotZ = -s * 0.26;
				stalk.rotation.z = baseRotZ;
				put(stalk, new THREE.CylinderGeometry(0.022, 0.026, 0.34, 8), body, [0, 0.16, 0]);
				put(stalk, new THREE.SphereGeometry(0.075, 10, 8), wht, [0, 0.35, 0]);
				put(stalk, new THREE.SphereGeometry(0.038, 8, 6), eye, [0, 0.35, 0.055]);
				a.add(stalk);
				animParts.push({ type: "earWiggle", node: stalk, side: s, baseRotZ });
			}
		});
		addBody(spine, "spkmod_skin_snail_shell", [0, 0.06, -0.78], sa => {
			const sh = toon(0xc084fc), spiral = toon(0x7e22ce);
			put(sa, new THREE.SphereGeometry(0.46, 18, 14), sh, [0, 0.06, -0.10], null, [0.78, 1.05, 1.05]);
			for (const s of [-1, 1]) {
				put(sa, new THREE.TorusGeometry(0.24, 0.045, 8, 18), spiral, [s * 0.34, 0.06, -0.10], [0, Math.PI / 2, 0]);
				put(sa, new THREE.TorusGeometry(0.11, 0.035, 8, 14), spiral, [s * 0.36, 0.06, -0.10], [0, Math.PI / 2, 0]);
			}
		});
		return true;
	} else if (builder === "octopus") {
		addHead(a => {
			const oct = toon(0xa855f7), suc = toon(0xf5d0fe), eye = toon(0x18181b), wht = toon(0xffffff);
			put(a, new THREE.SphereGeometry(0.27, 16, 14), oct, [0, 0.20, 0], [0.95, 1.15, 0.95]);
			for (const s of [-1, 1]) {
				put(a, new THREE.SphereGeometry(0.058, 10, 8), wht, [s * 0.11, 0.16, 0.22]);
				put(a, new THREE.SphereGeometry(0.032, 8, 8), eye, [s * 0.11, 0.16, 0.265]);
			}
			for (let i = 0; i < 8; i++) {
				const ang = (i / 8) * Math.PI * 2;
				const tent = new THREE.Group();
				tent.position.set(Math.cos(ang) * 0.22, 0.02, Math.sin(ang) * 0.22);
				const baseRotZ = -Math.cos(ang) * 0.45;
				tent.rotation.z = baseRotZ;
				tent.rotation.x = Math.sin(ang) * 0.45;
				put(tent, new THREE.ConeGeometry(0.055, 0.34, 8), oct, [0, -0.15, 0], [Math.PI, 0, 0]);
				put(tent, new THREE.SphereGeometry(0.028, 6, 6), suc, [0, -0.18, 0.02]);
				a.add(tent);
				animParts.push({ type: "earWiggle", node: tent, side: i % 2 ? 1 : -1, baseRotZ });
			}
		});
		return true;
	} else if (builder === "trex") {
		addHead(a => {
			const grn = toon(0x22c55e), yel = toon(0xfef08a), wht = toon(0xffffff), eye = toon(0x18181b);
			put(a, new THREE.BoxGeometry(0.46, 0.34, 0.56), grn, [0, 0.12, 0.12]);
			put(a, new THREE.BoxGeometry(0.38, 0.10, 0.22), yel, [0, -0.02, 0.36]);
			for (const s of [-1, 1]) {
				put(a, new THREE.SphereGeometry(0.06, 8, 8), wht, [s * 0.22, 0.20, 0.22]);
				put(a, new THREE.SphereGeometry(0.032, 6, 6), eye, [s * 0.24, 0.20, 0.26]);
				put(a, new THREE.ConeGeometry(0.035, 0.08, 4), wht, [s * 0.12, -0.03, 0.38], [Math.PI, 0, 0]);
			}
		});
		addBody(pelvis, "spkmod_skin_trex_tail", [0, -0.14, -0.22], ta => {
			const tr = new THREE.Group(), grn = toon(0x22c55e), spineM = toon(0x15803d);
			for (let i = 0; i < 4; i++) {
				put(tr, new THREE.SphereGeometry(0.20 - i * 0.038, 12, 10), grn, [0, -0.04 + i * 0.03, -0.18 - i * 0.22], null, [1.0, 0.9, 1.3]);
				put(tr, new THREE.ConeGeometry(0.055 - i * 0.008, 0.12, 4), spineM, [0, 0.14 - i * 0.01, -0.18 - i * 0.22]);
			}
			ta.add(tr);
			animParts.push({ type: "tail", node: tr, speed: 3.4, amp: 0.28 });
		});
		return true;
	} else if (builder === "capybara") {
		addHead(a => {
			const fur = toon(0x92400e), org = toon(0xf97316, { emissive: 0xea580c, emissiveIntensity: 0.18 }), leaf = toon(0x22c55e);
			for (const s of [-1, 1]) {
				put(a, new THREE.SphereGeometry(0.10, 10, 8), fur, [s * 0.25, 0.01, -0.02], null, [0.9, 1.0, 0.45]);
			}
			// Iconic stacked Zen mandarin oranges balanced on head!
			put(a, new THREE.SphereGeometry(0.14, 14, 12), org, [0, 0.11, 0], null, [1.05, 0.88, 1.05]);
			put(a, new THREE.SphereGeometry(0.105, 12, 10), org, [0, 0.30, 0], null, [1.05, 0.88, 1.05]);
			put(a, new THREE.ConeGeometry(0.045, 0.11, 4), leaf, [0.04, 0.42, 0], [0, 0, -0.5]);
		});
		addProp("spkmod_skin_yuzu_branch", g => {
			put(g, new THREE.SphereGeometry(0.11, 12, 10), toon(0xf97316), [0, 0.14, 0], [0, 0, 0], [1.05, 0.9, 1.05]);
			put(g, new THREE.ConeGeometry(0.04, 0.09, 4), toon(0x22c55e), [0.04, 0.24, 0], [0, 0, -0.4]);
		});
		return true;
	} else if (builder === "plagueDoc") {
		addHead(a => {
			const blk = toon(0x18181b), gld = toon(0xeab308), beak = toon(0xe7e5e4);
			put(a, new THREE.CylinderGeometry(0.50, 0.52, 0.04, 22), blk, [0, 0.02, 0]);
			put(a, new THREE.CylinderGeometry(0.24, 0.28, 0.28, 18), blk, [0, 0.16, 0]);
			put(a, new THREE.TorusGeometry(0.27, 0.024, 8, 18), gld, [0, 0.06, 0], [Math.PI / 2, 0, 0]);
			// Curved crow beak mask resting at front brow
			put(a, new THREE.ConeGeometry(0.10, 0.34, 10), beak, [0, -0.14, 0.34], [1.85, 0, 0]);
			for (const s of [-1, 1]) put(a, new THREE.TorusGeometry(0.055, 0.015, 8, 12), gld, [s * 0.10, -0.10, 0.28]);
		});
		addProp("spkmod_skin_plague_lantern", g => {
			put(g, new THREE.CylinderGeometry(0.022, 0.024, 0.74, 8), toon(0x27272a), [0, 0.26, 0]);
			put(g, new THREE.OctahedronGeometry(0.12, 0), toon(0x22c55e, { emissive: 0x4ade80, emissiveIntensity: 0.85 }), [0, 0.68, 0.08]);
		});
		return true;
	} else if (builder === "masquerade") {
		addHead(a => {
			const gld = toon(0xfacc15, { emissive: 0xd97706, emissiveIntensity: 0.25 }), plume = toon(0xc084fc);
			put(a, new THREE.BoxGeometry(0.46, 0.14, 0.06), gld, [0, -0.14, 0.27]);
			for (const s of [-1, 1]) put(a, new THREE.ConeGeometry(0.09, 0.22, 4), gld, [s * 0.24, -0.06, 0.26], [0, 0, -s * 0.65]);
			const feather = new THREE.Group();
			feather.position.set(0.24, 0.02, 0.20);
			put(feather, new THREE.ConeGeometry(0.08, 0.44, 6), plume, [0.06, 0.20, 0], [0, 0, -0.35], [1, 1, 0.3]);
			a.add(feather);
			animParts.push({ type: "earWiggle", node: feather, side: 1, baseRotZ: 0 });
		});
		addBody(spine, "spkmod_skin_masq_cape", [0, 0.12, -0.60], ca => {
			const cape = new THREE.Group();
			put(cape, new THREE.BoxGeometry(0.72, 0.88, 0.04), toon(0x3b0764), [0, -0.40, -0.06]);
			put(cape, new THREE.BoxGeometry(0.74, 0.07, 0.05), toon(0xfacc15), [0, -0.82, -0.06]);
			ca.add(cape);
			animParts.push({ type: "cape", node: cape, baseRotX: 0.18 });
		});
		addProp("spkmod_skin_rose_wand", g => {
			put(g, new THREE.CylinderGeometry(0.016, 0.016, 0.56, 8), toon(0x16a34a), [0, 0.18, 0]);
			put(g, new THREE.DodecahedronGeometry(0.10, 0), toon(0xf43f5e, { emissive: 0xe11d48, emissiveIntensity: 0.45 }), [0, 0.50, 0]);
		});
		return true;
	} else if (builder === "voxelHero") {
		addHead(a => {
			const gld = toon(0xfacc15), gem = toon(0x22d3ee, { emissive: 0x06b6d4, emissiveIntensity: 0.75 }), hrt = toon(0xf43f5e, { emissive: 0xe11d48, emissiveIntensity: 0.55 });
			put(a, new THREE.BoxGeometry(0.46, 0.14, 0.46), gld, [0, 0.08, 0]);
			for (const [x, z] of [[-0.18, 0.18], [0.18, 0.18], [-0.18, -0.18], [0.18, -0.18], [0, 0.20]]) {
				put(a, new THREE.BoxGeometry(0.10, 0.14, 0.10), gld, [x, 0.21, z]);
			}
			put(a, new THREE.BoxGeometry(0.10, 0.10, 0.10), gem, [0, 0.12, 0.24]);
			for (let i = 0; i < 3; i++) {
				const orb = new THREE.Group();
				put(orb, new THREE.BoxGeometry(0.09, 0.09, 0.09), hrt);
				a.add(orb);
				animParts.push({ type: "orbit", node: orb, radius: 0.56, baseY: 0.24, phase: (i / 3) * Math.PI * 2 });
			}
		});
		addProp("spkmod_skin_voxel_sword", g => {
			put(g, new THREE.BoxGeometry(0.06, 0.20, 0.06), toon(0x78350f), [0, 0.02, 0]);
			put(g, new THREE.BoxGeometry(0.24, 0.06, 0.08), toon(0xfacc15), [0, 0.14, 0]);
			put(g, new THREE.BoxGeometry(0.10, 0.58, 0.05), toon(0x38bdf8, { emissive: 0x0ea5e9, emissiveIntensity: 0.45 }), [0, 0.46, 0]);
		});
		return true;
	} else if (builder === "saturn") {
		addBody(pelvis, "spkmod_skin_saturn_rings", [0, 0.16, 0], sa => {
			const ringGrp = new THREE.Group();
			ringGrp.rotation.x = 0.26;
			ringGrp.rotation.z = 0.22;
			put(ringGrp, new THREE.TorusGeometry(0.86, 0.05, 8, 36), toon(0xfde047, { emissive: 0xf59e0b, emissiveIntensity: 0.55 }), null, [Math.PI / 2, 0, 0]);
			put(ringGrp, new THREE.TorusGeometry(1.06, 0.035, 8, 36), toon(0x38bdf8, { emissive: 0x0ea5e9, emissiveIntensity: 0.55 }), null, [Math.PI / 2, 0, 0]);
			const moon = new THREE.Group();
			put(moon, new THREE.SphereGeometry(0.13, 12, 10), toon(0xe2e8f0, { emissive: 0x94a3b8, emissiveIntensity: 0.3 }), [1.14, 0.06, 0]);
			ringGrp.add(moon);
			sa.add(ringGrp);
			animParts.push({ type: "spinY", node: ringGrp });
		});
		return true;
	} else if (builder === "ufoAbduct") {
		addHead(a => {
			const disc = toon(0x94a3b8), dome = toon(0x7dd3fc, { transparent: true, opacity: 0.72 }), beam = toon(0x4ade80, { emissive: 0x22c55e, emissiveIntensity: 0.85, transparent: true, opacity: 0.34, side: THREE.DoubleSide });
			const ufo = new THREE.Group();
			ufo.position.set(0, 0.66, 0);
			put(ufo, new THREE.CylinderGeometry(0.24, 0.40, 0.09, 20), disc);
			put(ufo, new THREE.SphereGeometry(0.19, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), dome, [0, 0.04, 0]);
			for (let i = 0; i < 6; i++) {
				const ang = (i / 6) * Math.PI * 2;
				put(ufo, new THREE.SphereGeometry(0.036, 8, 6), toon(0x4ade80, { emissive: 0x22c55e, emissiveIntensity: 0.9 }), [Math.cos(ang) * 0.35, 0, Math.sin(ang) * 0.35]);
			}
			a.add(ufo);
			animParts.push({ type: "spinY", node: ufo });
			put(a, new THREE.ConeGeometry(0.42, 0.76, 18, 1, true), beam, [0, 0.28, 0]);
		});
		return true;
	} else if (builder === "biblical") {
		const gld = toon(0xfde047, { emissive: 0xeab308, emissiveIntensity: 0.65 });
		const wht = toon(0xf8fafc, { emissive: 0xfef9c3, emissiveIntensity: 0.35 });
		const eyeIris = toon(0x38bdf8, { emissive: 0x0ea5e9, emissiveIntensity: 0.8 });
		// 3 Concentric Ophanim golden eye-rings centered directly around Speaki's torso/head!
		addBody(pelvis, "spkmod_skin_biblical_rings", [0, 0.30, 0], ra => {
			const ringSpecs = [
				{ rad: 0.68, baseRotX: 0.35, baseRotZ: 0.25, speedX: 0.55, speedY: 1.45, speedZ: 0.25 },
				{ rad: 0.88, baseRotX: -0.55, baseRotZ: 0.50, speedX: -0.45, speedY: -1.15, speedZ: 0.35 },
				{ rad: 1.08, baseRotX: 0.75, baseRotZ: -0.45, speedX: 0.35, speedY: 0.85, speedZ: -0.40 }
			];
			for (let r = 0; r < ringSpecs.length; r++) {
				const sp = ringSpecs[r];
				const ring = new THREE.Group();
				ring.rotation.set(sp.baseRotX, 0, sp.baseRotZ);
				put(ring, new THREE.TorusGeometry(sp.rad, 0.036, 8, 28), gld);
				for (let e = 0; e < 6; e++) {
					const ang = (e / 6) * Math.PI * 2;
					const ex = Math.cos(ang) * sp.rad;
					const ey = Math.sin(ang) * sp.rad;
					put(ring, new THREE.SphereGeometry(0.058, 8, 8), wht, [ex, ey, 0]);
					put(ring, new THREE.SphereGeometry(0.032, 6, 6), eyeIris, [ex, ey, 0.048]);
					put(ring, new THREE.SphereGeometry(0.032, 6, 6), eyeIris, [ex, ey, -0.048]);
				}
				ra.add(ring);
				animParts.push({
					type: "spinMulti",
					node: ring,
					baseRotX: sp.baseRotX,
					baseRotY: 0,
					baseRotZ: sp.baseRotZ,
					speedX: sp.speedX,
					speedY: sp.speedY,
					speedZ: sp.speedZ
				});
			}
		});
		// 6 Fluttering seraphim wings anchored neatly on Speaki's back
		addBody(spine, "spkmod_skin_biblical_wings", [0, 0.16, -0.52], ba => {
			for (let pair = 0; pair < 3; pair++) {
				const py = 0.26 - pair * 0.24;
				for (const s of [-1, 1]) {
					const w = new THREE.Group();
					w.position.set(s * 0.22, py, -0.04);
					put(w, new THREE.ConeGeometry(0.20, 0.72, 6), wht, [s * 0.34, 0.06, 0], [0, 0, -s * (1.25 - pair * 0.22)], [1, 1, 0.22]);
					ba.add(w);
					animParts.push({ type: "wing", node: w, side: s });
				}
			}
		});
		return true;
	} else if (builder === "darknetHacker") {
		const plum = toon(0x2d1f30, { roughness: 0.55 });
		const neonPink = toon(0xf494d4, { emissive: 0xec4899, emissiveIntensity: 0.85 });
		const neonCyan = toon(0x67e8f9, { emissive: 0x06b6d4, emissiveIntensity: 0.75 });
		// Cyber cat-ear headset & glowing pink visor on head
		addBody(head, "spkmod_skin_darknet_headset", [0, 0.24, 0], ha => {
			put(ha, new THREE.TorusGeometry(0.46, 0.045, 8, 22, Math.PI), plum, [0, 0.05, 0]);
			for (const s of [-1, 1]) {
				put(ha, new THREE.CylinderGeometry(0.11, 0.11, 0.09, 12), plum, [s * 0.45, -0.02, 0], [0, 0, Math.PI / 2]);
				put(ha, new THREE.TorusGeometry(0.09, 0.018, 6, 14), neonPink, [s * 0.49, -0.02, 0], [0, Math.PI / 2, 0]);
				put(ha, new THREE.ConeGeometry(0.11, 0.24, 4), plum, [s * 0.28, 0.44, 0], [0, 0, -s * 0.22]);
				put(ha, new THREE.ConeGeometry(0.055, 0.14, 4), neonPink, [s * 0.28, 0.43, 0.04], [0, 0, -s * 0.22]);
			}
			// Visor across brow
			put(ha, new THREE.BoxGeometry(0.66, 0.15, 0.06), neonPink, [0, 0.02, 0.42]);
			put(ha, new THREE.BoxGeometry(0.58, 0.09, 0.07), neonCyan, [0, 0.02, 0.43]);
			// Floating mini holo screen
			const holo = new THREE.Group();
			holo.position.set(0.66, 0.22, 0.22);
			put(holo, new THREE.BoxGeometry(0.32, 0.22, 0.02), plum);
			put(holo, new THREE.BoxGeometry(0.28, 0.18, 0.026), neonPink);
			ha.add(holo);
			animParts.push({ type: "float", node: holo, baseY: 0.22, amp: 0.05, speed: 2.2 });
		});
		// Cyber neon collar on torso
		addBody(spine, "spkmod_skin_darknet_collar", [0, 0.24, 0], ca => {
			put(ca, new THREE.TorusGeometry(0.34, 0.04, 8, 20), plum, [0, 0.02, 0], [Math.PI / 2, 0, 0]);
			put(ca, new THREE.TorusGeometry(0.36, 0.016, 6, 20), neonPink, [0, 0.03, 0], [Math.PI / 2, 0, 0]);
		});
		return true;
	} else if (builder === "xionClerk") {
		const navy = toon(0x1e293b);
		const apronMat = toon(0x312e81, { side: THREE.DoubleSide });
		const apronSolid = toon(0x312e81);
		const mag = toon(0xf472b6, { emissive: 0xdb2777, emissiveIntensity: 0.75 });
		const magTrim = toon(0xf472b6, { emissive: 0xdb2777, emissiveIntensity: 0.75, side: THREE.DoubleSide });
		const gold = toon(0xfde047, { emissive: 0xeab308, emissiveIntensity: 0.35 });
		// Proper convenience-store cap anchored cleanly on top of the head
		addHead(anchor => {
			const cap = new THREE.Group();
			cap.position.set(0, -0.05, 0);
			// Rounded navy dome + button finial
			put(cap, new THREE.SphereGeometry(0.30, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2), navy, [0, 0, 0], null, [1.02, 0.72, 1.05]);
			put(cap, new THREE.SphereGeometry(0.032, 8, 8), mag, [0, 0.22, 0]);
			// Neon-pink headband stripe
			put(cap, new THREE.CylinderGeometry(0.304, 0.308, 0.045, 18), mag, [0, 0.02, 0]);
			// Curved front visor brim + pink trim edge
			put(cap, new THREE.CylinderGeometry(0.30, 0.32, 0.022, 18, 1, false, -Math.PI * 0.36, Math.PI * 0.72), navy, [0, 0.0, 0.14]);
			put(cap, new THREE.CylinderGeometry(0.321, 0.323, 0.014, 18, 1, true, -Math.PI * 0.36, Math.PI * 0.72), magTrim, [0, -0.002, 0.14]);
			// Small glowing star emblem on the front of the cap crown
			put(cap, new THREE.OctahedronGeometry(0.055, 0), mag, [0, 0.10, 0.295], [0, 0, Math.PI / 4], [1, 1, 0.3]);
			anchor.add(cap);
		});
		// Fitted curved convenience-store apron + pocket + nametag + lanyard collar on torso
		addBody(spine, "spkmod_skin_xion_apron", [0, 0, 0], aa => {
			put(aa, new THREE.CylinderGeometry(0.235, 0.33, 0.48, 16, 1, true, -Math.PI * 0.35, Math.PI * 0.70), apronMat, [0, -0.10, 0.02]);
			put(aa, new THREE.CylinderGeometry(0.328, 0.335, 0.03, 16, 1, true, -Math.PI * 0.35, Math.PI * 0.70), magTrim, [0, -0.33, 0.02]);
			put(aa, new THREE.BoxGeometry(0.14, 0.10, 0.025), apronSolid, [0, -0.14, 0.295]);
			put(aa, new THREE.BoxGeometry(0.11, 0.05, 0.02), gold, [0.085, 0.08, 0.245], [0, 0.32, 0]);
			put(aa, new THREE.TorusGeometry(0.22, 0.018, 6, 18), mag, [0, 0.16, 0.02], [Math.PI / 2, 0, 0]);
		});
		return true;
	}
	return false;
}
