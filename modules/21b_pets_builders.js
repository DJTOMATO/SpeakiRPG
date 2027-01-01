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
// 5. 3D MODEL BUILDERS (GLB, ISOLATED NATIVE MONSTER, PROCEDURAL & FBX CHAR)
// ============================================================================
const _spkmodPetGlbCache = new Map();
const _spkmodDetachedMonsterEntries = new Map();
let _spkmodMonsterPetSeq = 0;

function spkmodInstallMonsterIsolationHook() {
	if (typeof gameState === "undefined" || !gameState?.monsters?.monsters) return false;
	const map = gameState.monsters.monsters;
	if (map.__spkmodPetIsolationHooked) return true;
	map.__spkmodPetIsolationHooked = true;

	const origGet = map.get.bind(map);
	map.get = function(key) {
		const res = origGet(key);
		if (res !== undefined) return res;
		return _spkmodDetachedMonsterEntries.get(key);
	};
	return true;
}

const SPKMOD_NOOP_RAYCAST = () => {};

function spkmodDisableRaycastAndSanitize(root, hideSpritesAndRings = false) {
	if (!root || typeof root.traverse !== "function") return;
	root.traverse(obj => {
		if (!obj) return;
		if (obj.isMesh) {
			obj.raycast = SPKMOD_NOOP_RAYCAST;
			obj.frustumCulled = false;
			obj.castShadow = false;
			obj.receiveShadow = false;
			if (!obj.userData) obj.userData = {};
			obj.userData.spkmodNoShadow = true;
		}
		if (hideSpritesAndRings) {
			if (obj.isSprite || obj.type === "Sprite") {
				obj.visible = false;
			}
			// Hide ground danger/target ring added by f1/u1 (RingGeometry/CircleGeometry rotated -PI/2 on X)
			if (obj.isMesh && obj.geometry && (obj.geometry.type === "RingGeometry" || obj.geometry.type === "CircleGeometry") && Math.abs(obj.rotation.x + Math.PI / 2) < 0.05) {
				obj.visible = false;
			}
		}
	});
}

function spkmodCloneSceneWithSkins(source, outCloneToOrig = null) {
	if (!source) return null;
	const cloneToOrig = new Map();
	const origToClone = new Map();
	const stashedUserData = new Map();
	const nonSerializableKeys = ["__spkmodSkinOrigMat", "__spkmodOrigMat", "__spkmodBadAppleOrigMat"];
	source.traverse(node => {
		if (!node || !node.userData || typeof node.userData !== "object") return;
		let saved = null;
		for (const key of nonSerializableKeys) {
			if (node.userData[key] !== undefined) {
				if (!saved) saved = {};
				saved[key] = node.userData[key];
				delete node.userData[key];
			}
		}
		if (saved) stashedUserData.set(node, saved);
	});
	let cloned;
	try {
		cloned = source.clone(true);
	} finally {
		for (const [node, saved] of stashedUserData.entries()) {
			if (node.userData && typeof node.userData === "object") {
				Object.assign(node.userData, saved);
			}
		}
	}

	function mapHierarchy(origNode, cloneNode) {
		cloneToOrig.set(cloneNode, origNode);
		origToClone.set(origNode, cloneNode);
		if (outCloneToOrig instanceof Map) outCloneToOrig.set(cloneNode, origNode);
		const count = origNode.children ? origNode.children.length : 0;
		for (let i = 0; i < count; i++) {
			if (origNode.children[i] && cloneNode.children[i]) {
				mapHierarchy(origNode.children[i], cloneNode.children[i]);
			}
		}
	}
	mapHierarchy(source, cloned);

	cloned.traverse(node => {
		if (!node || !node.isSkinnedMesh) return;
		const origMesh = cloneToOrig.get(node);
		if (!origMesh || !origMesh.skeleton) return;
		const origBones = origMesh.skeleton.bones || [];
		node.skeleton = origMesh.skeleton.clone();
		if (Array.isArray(origMesh.skeleton.boneInverses)) {
			node.skeleton.boneInverses = origMesh.skeleton.boneInverses.map(m => (m && typeof m.clone === "function") ? m.clone() : m);
		}
		if (origMesh.bindMatrix) node.bindMatrix.copy(origMesh.bindMatrix);
		node.skeleton.bones = origBones.map(b => origToClone.get(b) || b);
		node.bind(node.skeleton, node.bindMatrix);
		node.skeleton.update();
	});
	return cloned;
}

function spkmodComputeAnimatedMinY(root) {
	const THREE = window.THREE;
	if (!THREE || !root) return Infinity;
	root.updateMatrixWorld(true);
	let minY = Infinity;
	const v = new THREE.Vector3();
	root.traverse(obj => {
		if (!obj || !obj.isMesh || !obj.geometry || !obj.geometry.attributes?.position) return;
		if (obj.isSkinnedMesh && obj.skeleton) {
			try { obj.skeleton.update(); } catch (_) {}
		}
		const pos = obj.geometry.attributes.position;
		for (let i = 0; i < pos.count; i++) {
			if (obj.isSkinnedMesh && typeof obj.getVertexPosition === "function") {
				obj.getVertexPosition(i, v);
			} else {
				v.fromBufferAttribute(pos, i);
			}
			v.applyMatrix4(obj.matrixWorld);
			if (isFinite(v.y) && v.y < minY) minY = v.y;
		}
	});
	return minY;
}

function spkmodNormalizeObjectSize(obj, targetSize = 0.6, useMaxDim = false, { centerHorizontally = true } = {}) {
	const THREE = window.THREE;
	if (!THREE || !obj) return;
	obj.traverse(n => {
		if (n && n.isSkinnedMesh) {
			n.boundingBox = null;
			if (n.skeleton) {
				try { n.skeleton.update(); } catch (_) {}
			}
		}
	});
	obj.updateMatrixWorld(true);
	const box = new THREE.Box3().setFromObject(obj);
	const size = box.getSize(new THREE.Vector3());
	const refDim = useMaxDim ? Math.max(size.x, size.y, size.z) : (size.y > 0.01 ? size.y : Math.max(size.x, size.z));
	if (refDim > 0.001 && isFinite(refDim)) {
		const scale = Math.min(50, Math.max(0.001, targetSize / refDim));
		obj.scale.multiplyScalar(scale);
		obj.traverse(n => {
			if (n && n.isSkinnedMesh) {
				n.boundingBox = null;
				if (n.skeleton) {
					try { n.skeleton.update(); } catch (_) {}
				}
			}
		});
		obj.updateMatrixWorld(true);
		const box2 = new THREE.Box3().setFromObject(obj);
		if (centerHorizontally) {
			const center = box2.getCenter(new THREE.Vector3());
			if (isFinite(center.x)) obj.position.x -= center.x;
			if (isFinite(center.z)) obj.position.z -= center.z;
		}
		if (isFinite(box2.min.y)) obj.position.y -= box2.min.y;
		obj.updateMatrixWorld(true);
	}
}

async function spkmodLoadGlbScene(url) {
	if (_spkmodPetGlbCache.has(url)) return _spkmodPetGlbCache.get(url);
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
		const gltf = await loader.loadAsync(url);
		return gltf || null;
	})().catch(err => {
		console.warn("[SpeakiMod+ Pets] Failed to load GLB:", url, err);
		_spkmodPetGlbCache.delete(url);
		return null;
	});
	_spkmodPetGlbCache.set(url, promise);
	return promise;
}

function spkmodDrawMelunFace(ctx) {
	const ink = "#3c3f32";
	ctx.lineCap = "round";
	ctx.lineJoin = "round";
	ctx.strokeStyle = "#eaf4c7";
	ctx.lineWidth = 9;
	const rindLines = [
		[91, 69, 166, 161, 197, 305, 298, 461],
		[213, 41, 245, 139, 292, 321, 416, 423],
		[328, 55, 319, 143, 383, 220, 469, 252],
		[94, 374, 168, 320, 159, 202, 234, 71],
		[157, 438, 244, 342, 267, 183, 387, 59],
		[268, 467, 346, 385, 382, 291, 457, 179]
	];
	for (const [x, y, cx1, cy1, cx2, cy2, endX, endY] of rindLines) {
		ctx.beginPath();
		ctx.moveTo(x, y);
		ctx.bezierCurveTo(cx1, cy1, cx2, cy2, endX, endY);
		ctx.stroke();
	}

	ctx.strokeStyle = ink;
	ctx.lineWidth = 9;
	ctx.fillStyle = "#fff0e9";
	ctx.beginPath();
	ctx.moveTo(117, 264);
	ctx.bezierCurveTo(110, 207, 141, 141, 202, 123);
	ctx.bezierCurveTo(275, 101, 358, 129, 375, 194);
	ctx.bezierCurveTo(395, 275, 356, 347, 294, 357);
	ctx.bezierCurveTo(255, 363, 176, 361, 148, 337);
	ctx.quadraticCurveTo(110, 312, 117, 264);
	ctx.fill();
	ctx.stroke();

	// The melon hood and its irregular little fringe share the face's curved surface.
	ctx.fillStyle = "#e0ebd4";
	ctx.beginPath();
	ctx.moveTo(120, 232);
	ctx.bezierCurveTo(130, 181, 159, 138, 202, 123);
	ctx.bezierCurveTo(278, 101, 357, 128, 375, 194);
	ctx.quadraticCurveTo(381, 216, 380, 238);
	ctx.quadraticCurveTo(341, 235, 313, 185);
	ctx.quadraticCurveTo(297, 202, 291, 235);
	ctx.quadraticCurveTo(275, 234, 259, 213);
	ctx.quadraticCurveTo(246, 235, 228, 238);
	ctx.quadraticCurveTo(208, 237, 190, 181);
	ctx.quadraticCurveTo(144, 195, 120, 232);
	ctx.fill();
	ctx.stroke();

	ctx.lineWidth = 8;
	ctx.fillStyle = "#839478";
	for (const [x, y, angle] of [[178, 262, -0.27], [309, 264, 0.20]]) {
		ctx.beginPath();
		ctx.ellipse(x, y, 24, 12, angle, 0, Math.PI * 2);
		ctx.fill();
		ctx.stroke();
	}
	ctx.fillStyle = "#f1c9c0";
	for (const x of [155, 336]) {
		ctx.beginPath();
		ctx.ellipse(x, 287, 15, 6, 0, 0, Math.PI * 2);
		ctx.fill();
	}
	ctx.strokeStyle = "#90b9d1";
	ctx.lineWidth = 8;
	ctx.beginPath();
	ctx.moveTo(267, 298);
	ctx.quadraticCurveTo(274, 306, 270, 326);
	ctx.stroke();
	ctx.fillStyle = "#bc827e";
	ctx.strokeStyle = ink;
	ctx.beginPath();
	ctx.moveTo(217, 295);
	ctx.quadraticCurveTo(214, 313, 234, 302);
	ctx.quadraticCurveTo(248, 291, 260, 306);
	ctx.quadraticCurveTo(266, 310, 272, 300);
	ctx.quadraticCurveTo(258, 284, 241, 289);
	ctx.quadraticCurveTo(231, 297, 217, 295);
	ctx.fill();
	ctx.stroke();
}

function spkmodBuildMelun(THREE, group, targetHeight, animate = true) {
	const outline = new THREE.MeshBasicMaterial({ color: 0x383c30, side: THREE.BackSide });
	const rind = new THREE.MeshStandardMaterial({ color: 0xd0e3aa, roughness: 0.9 });
	const skin = new THREE.MeshStandardMaterial({ color: 0xffe9df, roughness: 0.88 });
	const stem = new THREE.MeshStandardMaterial({ color: 0x8e9a77, roughness: 0.9 });
	const outlinedMesh = (parent, geometry, material, x, y, z, sx = 1, sy = 1, sz = 1, outlineScale = 1.06, centerY = 0) => {
		const mesh = new THREE.Mesh(geometry, material);
		mesh.position.set(x, y, z);
		mesh.scale.set(sx, sy, sz);
		const edge = new THREE.Mesh(geometry, outline);
		edge.scale.setScalar(outlineScale);
		edge.position.y = centerY * (1 - outlineScale);
		mesh.add(edge);
		parent.add(mesh);
		return mesh;
	};

	// A shallow, rounded base and a full dome keep the costume's squat silhouette.
	const profile = new THREE.SplineCurve([
		[0, 0.12], [0.44, 0.12], [0.70, 0.16], [0.88, 0.26], [0.99, 0.47], [1.01, 0.69],
		[0.96, 0.95], [0.82, 1.22], [0.61, 1.44], [0.34, 1.59], [0.16, 1.636], [0, 1.64]
	].map(([radius, y]) => new THREE.Vector2(radius, y))).getPoints(84);
	// Preserve a monotonic profile for looking up the rind surface beneath the face.
	profile.forEach((point, index) => {
		if (index > 0) point.y = Math.max(point.y, profile[index - 1].y);
	});
	const depth = 0.76;
	const costume = new THREE.Group();
	costume.name = "melunCostume";
	group.add(costume);
	outlinedMesh(costume, new THREE.LatheGeometry(profile, 64), rind, 0, 0, 0, 1, 1, depth, 1.019, 0.82);

	const art = document.createElement("canvas");
	art.width = art.height = 512;
	const ctx = art.getContext("2d");
	if (ctx) {
		spkmodDrawMelunFace(ctx);
		const texture = new THREE.CanvasTexture(art);
		if (THREE.SRGBColorSpace) texture.colorSpace = THREE.SRGBColorSpace;
		const face = new THREE.PlaneGeometry(1.49, 1.03, 48, 36);
		const vertices = face.attributes.position;
		for (let i = 0; i < vertices.count; i++) {
			const x = vertices.getX(i) - 0.045;
			const y = vertices.getY(i) + 0.965;
			const upper = profile.findIndex(point => point.y >= y);
			const a = profile[upper - 1];
			const b = profile[upper];
			const radius = a.x + (b.x - a.x) * (y - a.y) / (b.y - a.y);
			const dome = depth * Math.sqrt(Math.max(0, radius * radius - x * x));
			vertices.setXYZ(i, x, y, dome + 0.009);
		}
		face.computeVertexNormals();
		costume.add(new THREE.Mesh(face, new THREE.MeshStandardMaterial({ map: texture, alphaTest: 0.38, roughness: 0.9, polygonOffset: true, polygonOffsetFactor: -1 })));
	}

	const stemGroup = new THREE.Group();
	stemGroup.name = "melunStem";
	stemGroup.position.set(0.19, 1.57, -0.03);
	costume.add(stemGroup);
	const round = new THREE.SphereGeometry(1, 24, 16);
	const leftTip = [-0.25, 0.33, 0.01];
	const rightTip = [0.30, 0.34, -0.04];
	const branch = new THREE.CatmullRomCurve3([leftTip, [-0.14, 0.26, 0.02], [0, 0.23, 0], [0.18, 0.27, -0.02], rightTip]
		.map(point => new THREE.Vector3(...point)));
	outlinedMesh(stemGroup, new THREE.CylinderGeometry(0.055, 0.06, 0.25, 16), stem, 0, 0.12, 0);
	outlinedMesh(stemGroup, new THREE.TubeGeometry(branch, 28, 0.055, 12), stem, 0, 0, 0, 1, 1, 1, 1.05, 0.25);
	outlinedMesh(stemGroup, round, stem, ...leftTip, 0.056, 0.055, 0.055);
	outlinedMesh(stemGroup, round, stem, ...rightTip, 0.056, 0.055, 0.055);

	for (const side of [-1, 1]) {
		const suffix = side < 0 ? "Left" : "Right";
		const arm = new THREE.Group();
		arm.name = "melunArm" + suffix;
		arm.position.set(side * 0.87, 0.87, 0.35);
		arm.rotation.z = side * 0.30;
		costume.add(arm);
		outlinedMesh(arm, round, skin, side * 0.035, -0.10, 0.038, 0.105, 0.202, 0.099);
		const foot = new THREE.Group();
		foot.name = "melunFoot" + suffix;
		foot.position.set(side * 0.49, 0.16, 0.37);
		foot.rotation.z = side * 0.15;
		costume.add(foot);
		outlinedMesh(foot, round, skin, side * 0.03, -0.043, 0.09, 0.147, 0.108, 0.206);
	}
	spkmodNormalizeObjectSize(group, targetHeight);
	if (!animate) return;

	// Opposing steps and a lagging stem echo the reference's shuffle.
	const track = (property, frames) => new THREE.NumberKeyframeTrack(property, [0, 0.20, 0.40, 0.60, 0.80], frames, THREE.InterpolateSmooth);
	const walk = new THREE.AnimationClip("Melun Shuffle", 0.8, [
		track("melunCostume.rotation[z]", [0, 0.10, 0, -0.10, 0]),
		track("melunStem.rotation[z]", [0.09, 0, -0.09, 0, 0.09]),
		track("melunArmLeft.rotation[x]", [0, -0.75, 0, 0.55, 0]),
		track("melunArmRight.rotation[x]", [0, 0.55, 0, -0.75, 0]),
		track("melunFootLeft.rotation[x]", [0, -0.52, 0, 0.30, 0]),
		track("melunFootRight.rotation[x]", [0, 0.30, 0, -0.52, 0]),
		track("melunFootLeft.position[y]", [0.16, 0.25, 0.16, 0.16, 0.16]),
		track("melunFootRight.position[y]", [0.16, 0.16, 0.16, 0.25, 0.16])
	]);
	const idle = new THREE.AnimationClip("Melun Idle", 2.8, [
		new THREE.NumberKeyframeTrack("melunCostume.scale[y]", [0, 1.4, 2.8], [1, 1.016, 1], THREE.InterpolateSmooth),
		new THREE.NumberKeyframeTrack("melunStem.rotation[z]", [0, 1.4, 2.8], [0, 0.055, 0], THREE.InterpolateSmooth)
	]);
	return { idle, walk };
}

function spkmodDrawUniFace(ctx) {
	ctx.fillStyle = "#9291aa";
	ctx.fillRect(0, 0, 512, 512);
	ctx.save();
	ctx.transform(0.96, 0, 0, 1.24, 20, -52);
	ctx.lineCap = "round";
	ctx.lineJoin = "round";
	const ink = "#252333";
	const eyes = [
		{
			outline: "M116 259 Q146 249 183 252 C181 274 178 290 169 298 Q151 304 128 301 Q119 298 116 259Z",
			iris: "M123 253 L178 251 Q178 287 152 289 Q127 289 123 253Z",
			lid: "M91 257 Q99 264 114 260 C147 250 179 241 196 256",
			lash: "M103 262 Q100 274 104 281",
			highlight: [150, 264, 9, 5]
		},
		{
			outline: "M267 257 Q298 252 331 271 Q327 293 314 308 Q292 309 269 301 Q263 289 267 257Z",
			iris: "M274 252 L327 263 Q323 295 298 296 Q272 295 274 252Z",
			lid: "M253 262 C276 242 309 250 334 266 Q346 275 358 273",
			lash: "M349 275 Q351 284 346 291",
			highlight: [294, 270, 10, 5]
		}
	];
	for (const { outline, iris, lid, lash, highlight } of eyes) {
		const eye = new Path2D(outline);
		ctx.fillStyle = "#e9e8fa";
		ctx.fill(eye);
		ctx.save();
		ctx.clip(eye);
		const blue = ctx.createLinearGradient(0, 253, 0, 294);
		blue.addColorStop(0, "#44498b");
		blue.addColorStop(0.57, "#727ed8");
		blue.addColorStop(1, "#a1aaf0");
		ctx.fillStyle = blue;
		ctx.fill(new Path2D(iris));
		ctx.fillStyle = "#fcfaff";
		ctx.beginPath();
		ctx.ellipse(...highlight, 0, 0, Math.PI * 2);
		ctx.fill();
		ctx.restore();
		ctx.strokeStyle = ink;
		ctx.lineWidth = 6.5;
		ctx.stroke(eye);
		ctx.lineWidth = 8;
		ctx.stroke(new Path2D(lid));
		ctx.lineWidth = 5.5;
		ctx.stroke(new Path2D(lash));
	}

	// The inner ends sit higher to give Uni the hesitant expression in the reference.
	ctx.fillStyle = ink;
	ctx.fill(new Path2D("M143 195 Q160 192 175 182 Q171 199 146 203 Q140 203 143 195Z"));
	ctx.fill(new Path2D("M280 185 Q290 193 311 197 Q315 201 310 205 Q288 203 281 193 Q278 189 280 185Z"));
	ctx.lineWidth = 4;
	ctx.stroke(new Path2D("M126 241 Q154 227 184 233 M274 237 Q297 230 328 247"));
	ctx.fill(new Path2D("M208 316 Q217 322 229 316 Q237 314 234 322 Q230 330 220 330 Q209 328 206 322 Q204 318 208 316Z"));

	ctx.strokeStyle = "#eba2b0";
	ctx.lineWidth = 4.5;
	ctx.stroke(new Path2D("M80 303 L86 300 M92 303 L98 300 M104 303 L110 300 M349 311 L355 308 M362 312 L368 309 M375 313 L381 310"));
	ctx.restore();
}

function spkmodBuildUni(THREE, group, targetHeight) {
	const outline = new THREE.MeshBasicMaterial({ color: 0x272534, side: THREE.BackSide });
	const bodyColor = 0x9291aa;
	const bodyMaterial = new THREE.MeshStandardMaterial({ color: bodyColor, roughness: 0.89 });
	const art = document.createElement("canvas");
	art.width = art.height = 512;
	const ctx = art.getContext("2d");
	let faceMaterial = bodyMaterial;
	if (ctx) {
		spkmodDrawUniFace(ctx);
		const texture = new THREE.CanvasTexture(art);
		if (THREE.SRGBColorSpace) texture.colorSpace = THREE.SRGBColorSpace;
		faceMaterial = new THREE.MeshStandardMaterial({ map: texture, roughness: 0.89 });
	}

	// Sculpt the uneven urchin outline as a rounded solid with a fuller front than back.
	const centerY = 0.77;
	const outlinePoints = [[0.03, 1.66], [0.27, 1.32], [0.47, 1.24], [0.69, 1.32], [0.75, 1.05],
		[0.99, 0.79], [0.79, 0.59], [0.74, 0.25], [0.43, 0.29], [0.23, 0.13], [-0.04, 0.22],
		[-0.31, 0.15], [-0.48, 0.28], [-0.79, 0.32], [-0.77, 0.58], [-0.97, 0.75],
		[-0.74, 0.98], [-0.76, 1.31], [-0.38, 1.34]];
	const contour = new THREE.CatmullRomCurve3(outlinePoints.map(([x, y]) => new THREE.Vector3(x, y - centerY, 0)), true, "catmullrom", 0.22);
	const samples = 114;
	const perimeter = Array.from({ length: samples }, (_, i) => contour.getPoint(i / samples));
	const profile = [[0, 0.35], [0.46, 0.35], [0.72, 0.343], [0.90, 0.26], [0.98, 0.12],
		[1, 0], [0.98, -0.09], [0.88, -0.19], [0.65, -0.27], [0.33, -0.30], [0, -0.31]];
	const vertices = [], uv = [], indices = [];
	for (const [radius, z] of profile) {
		for (const point of perimeter) {
			const x = radius * point.x;
			const y = centerY + radius * point.y;
			const dome = z > 0 ? 0.12 * (x * x + (y - centerY) ** 2) * (1 - radius ** 3) : 0;
			vertices.push(x, y, z - dome);
			uv.push((x + 1) * 0.5, y / 1.69);
		}
	}
	for (let ring = 0; ring < profile.length - 1; ring++) {
		for (let i = 0; i < samples; i++) {
			const a = ring * samples + i;
			const b = ring * samples + (i + 1) % samples;
			indices.push(a, b, a + samples, b, b + samples, a + samples);
		}
	}
	const geometry = new THREE.BufferGeometry();
	geometry.setAttribute("position", new THREE.Float32BufferAttribute(vertices, 3));
	geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
	geometry.setIndex(indices);
	geometry.addGroup(0, 5 * samples * 6, 0);
	geometry.addGroup(5 * samples * 6, 5 * samples * 6, 1);
	geometry.computeVertexNormals();
	// Keep the center of the face softly lit while preserving the ridges on the tips.
	const normals = geometry.attributes.normal;
	const surfaceNormal = new THREE.Vector3();
	const smoothNormal = new THREE.Vector3();
	for (let ring = 0; ring < 4; ring++) {
		const weight = [1, 1, 0.86, 0.28][ring];
		for (let i = ring * samples; i < (ring + 1) * samples; i++) {
			const x = vertices[i * 3];
			const y = vertices[i * 3 + 1] - centerY;
			smoothNormal.set(0.21 * x, 0.21 * y, 1).normalize();
			surfaceNormal.fromBufferAttribute(normals, i).lerp(smoothNormal, weight).normalize();
			normals.setXYZ(i, surfaceNormal.x, surfaceNormal.y, surfaceNormal.z);
		}
	}
	group.add(new THREE.Mesh(geometry, [faceMaterial, bodyMaterial]));
	const bodyEdge = new THREE.Mesh(geometry, [outline, outline]);
	bodyEdge.scale.set(1.024, 1.024, 1.018);
	bodyEdge.position.y = centerY * (1 - bodyEdge.scale.y);
	group.add(bodyEdge);

	const rose = new THREE.Group();
	rose.position.set(0.55, 1.29, 0.28);
	rose.rotation.set(-0.08, 0.17, -0.16);
	rose.scale.setScalar(0.90);
	group.add(rose);
	const bevelShape = (points, depth, bevel) => {
		const shape = new THREE.Shape();
		shape.moveTo(...points[0]);
		for (const point of points.slice(1)) shape.lineTo(...point);
		shape.closePath();
		return new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 2, steps: 1 });
	};
	const ribbon = new THREE.MeshStandardMaterial({ color: 0x252532, roughness: 0.83 });
	for (const points of [[[-0.04, -0.04], [0.06, -0.12], [-0.09, -0.50], [-0.15, -0.39], [-0.24, -0.40]],
		[[0.024, -0.07], [0.12, -0.08], [0.24, -0.44], [0.14, -0.40], [0.07, -0.48]]]) {
		const tail = new THREE.Mesh(bevelShape(points, 0.025, 0.008), ribbon);
		tail.position.z = -0.02;
		rose.add(tail);
	}
	const petalGeometry = bevelShape([[-0.089, -0.082], [0.070, -0.085], [0.119, -0.004],
		[0.101, 0.087], [0.035, 0.129], [-0.052, 0.109], [-0.112, 0.042]], 0.030, 0.017);
	const cobalt = new THREE.MeshStandardMaterial({ color: 0x4e60bf, roughness: 0.84 });
	const periwinkle = new THREE.MeshStandardMaterial({ color: 0x8290d8, roughness: 0.81 });
	const lilac = new THREE.MeshStandardMaterial({ color: 0xa8a4d2, roughness: 0.8 });
	const whorls = [
		{ count: 6, radius: 0.181, z: 0.018, scale: 1.11, twist: 0.35, material: cobalt },
		{ count: 5, radius: 0.115, z: 0.078, scale: 0.90, twist: 0.8, material: periwinkle },
		{ count: 3, radius: 0.052, z: 0.138, scale: 0.62, twist: 1.08, material: lilac }
	];
	for (const { count, radius, z, scale, twist, material } of whorls) {
		for (let i = 0; i < count; i++) {
			const angle = i * Math.PI * 2 / count + twist;
			const petal = new THREE.Mesh(petalGeometry, material);
			petal.position.set(-Math.sin(angle) * radius, Math.cos(angle) * radius, z);
			petal.rotation.set(-0.26, 0, angle, "ZXY");
			petal.scale.setScalar(scale);
			const rim = new THREE.Mesh(petalGeometry, outline);
			rim.scale.set(1.07, 1.07, 1.12);
			petal.add(rim);
			rose.add(petal);
		}
	}
	spkmodNormalizeObjectSize(group, targetHeight);
}

// Keep the eye artwork and the eyebrows on the fringe in the same reference coordinates.
const SPKMOD_KIDIAN_FACE_TRACE = { scaleX: 1.53, scaleY: 2.60, offsetX: 22, offsetY: -20 };

function spkmodDrawKidianFace(ctx) {
	ctx.fillStyle = "#f8e3dd";
	ctx.fillRect(0, 0, 512, 512);
	ctx.lineCap = "round";
	ctx.lineJoin = "round";

	for (const [x, y] of [[98, 298], [401, 307]]) {
		ctx.fillStyle = "#f1aaa2";
		ctx.beginPath();
		ctx.ellipse(x, y, 53, 61, -0.32, 0, Math.PI * 2);
		ctx.fill();
		ctx.strokeStyle = "#e89289";
		ctx.lineWidth = 5;
		ctx.beginPath();
		for (const shift of [-16, 0, 16]) {
			ctx.moveTo(x + shift + 5, y - 11);
			ctx.lineTo(x + shift - 4, y + 4);
		}
		ctx.stroke();
	}

	const { scaleX, scaleY, offsetX, offsetY } = SPKMOD_KIDIAN_FACE_TRACE;
	ctx.save();
	ctx.transform(scaleX, 0, 0, scaleY, offsetX, offsetY);
	const iris = new Path2D("M80 81 C74 91 75 104 81 115 C88 126 97 128 106 121 C116 115 120 102 119 92 Q119 85 115 81Z");
	const lid = new Path2D("M49 83 C63 75 75 72 87 71 C101 68 113 72 122 79 Q127 84 122 85 C99 81 75 80 49 83Z");
	const centerX = (256 - offsetX) / scaleX;
	for (const side of [1, -1]) {
		ctx.save();
		ctx.translate(centerX, 5);
		ctx.scale(side, 1);
		ctx.translate(-centerX, 0);
		const color = ctx.createLinearGradient(0, 81, 0, 126);
		color.addColorStop(0, "#4c4358");
		color.addColorStop(0.54, "#646579");
		color.addColorStop(0.81, "#6a7f94");
		color.addColorStop(1, "#728fad");
		ctx.fillStyle = color;
		ctx.fill(iris);
		ctx.save();
		ctx.clip(iris);
		ctx.fillStyle = "#86a8bc";
		ctx.beginPath();
		ctx.ellipse(97, 118, 11, 5, 0.14, 0, Math.PI * 2);
		ctx.fill();
		ctx.fillStyle = "#fff8f4";
		ctx.beginPath();
		ctx.ellipse(87, 97, 4.5, 6.5, 0.40, 0, Math.PI * 2);
		ctx.moveTo(82.6, 103);
		ctx.ellipse(81, 103, 1.6, 1.8, 0, 0, Math.PI * 2);
		ctx.fill();
		ctx.restore();
		ctx.strokeStyle = "#443441";
		ctx.lineWidth = 2.6;
		ctx.stroke(iris);
		ctx.fillStyle = "#483847";
		ctx.fill(lid);
		ctx.restore();
	}
	ctx.strokeStyle = "#695052";
	ctx.lineWidth = 1.8;
	ctx.stroke(new Path2D("M134 137 Q137 136 140 138"));
	ctx.restore();
}

function spkmodBuildKidian(THREE, group, targetHeight) {
	const matte = color => new THREE.MeshStandardMaterial({ color, roughness: 0.87 });
	const mane = matte(0x64586f);
	const fringe = matte(0x766a80);
	const shadowHair = matte(0x574c64);
	const horn = matte(0x453c50);
	const braid = matte(0x615365);
	const clasp = matte(0xa38365);
	const wingBone = matte(0x655058);
	const membrane = matte(0xc3a477);
	const skin = matte(0xf8e3dd);

	const mesh = (geometry, material, x = 0, y = 0, z = 0, parent = group) => {
		const model = new THREE.Mesh(geometry, material);
		model.position.set(x, y, z);
		parent.add(model);
		return model;
	};
	const round = new THREE.SphereGeometry(1, 32, 20);
	const oval = (material, x, y, z, sx, sy, sz) => {
		const model = mesh(round, material, x, y, z);
		model.scale.set(sx, sy, sz);
		return model;
	};
	oval(mane, 0, 0.76, -0.03, 1.045, 0.65, 0.83);
	oval(shadowHair, 0, 0.40, -0.12, 0.87, 0.33, 0.73);

	const art = document.createElement("canvas");
	art.width = art.height = 512;
	const ctx = art.getContext("2d");
	const faceGeometry = round.clone();
	let faceMaterial = skin;
	if (ctx) {
		spkmodDrawKidianFace(ctx);
		const texture = new THREE.CanvasTexture(art);
		if (THREE.SRGBColorSpace) texture.colorSpace = THREE.SRGBColorSpace;
		const { position, uv } = faceGeometry.attributes;
		for (let i = 0; i < position.count; i++) {
			const u = position.getZ(i) >= 0 ? (position.getX(i) + 1) * 0.5 : 0.02;
			uv.setXY(i, u, (position.getY(i) + 1) * 0.5);
		}
		faceMaterial = new THREE.MeshStandardMaterial({ map: texture, roughness: 0.87 });
	}
	const face = mesh(faceGeometry, faceMaterial, -0.012, 0.67, 0.30);
	face.scale.set(0.94, 0.535, 0.61);

	// The locks sit on the rounded forehead. Each has a beveled edge and a full back.
	const shellZ = (x, y, cx, cy, cz, sx, sy, sz) => {
		const r = 1 - ((x - cx) / sx) ** 2 - ((y - cy) / sy) ** 2;
		return cz + sz * Math.sqrt(Math.max(0, r));
	};
	const foreheadZ = (x, y) => Math.max(shellZ(x, y, -0.012, 0.67, 0.30, 0.94, 0.535, 0.61),
		shellZ(x, y, 0, 0.76, -0.03, 1.045, 0.65, 0.83));
	const locks = [];
	const lock = (material, start, curves, relief) => {
		const shape = new THREE.Shape();
		shape.moveTo(...start);
		for (const curve of curves) shape.bezierCurveTo(...curve);
		shape.closePath();
		const cut = new THREE.ExtrudeGeometry(shape, { depth: 0.028, bevelSize: 0.017, bevelThickness: 0.018, bevelSegments: 3, curveSegments: 12 });
		const source = cut.attributes.position;
		const vertices = [];
		const faceVertices = [];
		const addTriangle = (a, b, c, steps) => {
			if (steps > 0) {
				const ab = a.clone().lerp(b, 0.5);
				const bc = b.clone().lerp(c, 0.5);
				const ca = c.clone().lerp(a, 0.5);
				addTriangle(a, ab, ca, steps - 1);
				addTriangle(ab, b, bc, steps - 1);
				addTriangle(ca, bc, c, steps - 1);
				addTriangle(ab, bc, ca, steps - 1);
				return;
			}
			const isFront = a.z > 0.04 && a.z === b.z && b.z === c.z;
			for (const { x, y, z } of [a, b, c]) {
				vertices.push(x, y, foreheadZ(x, y) + relief + z);
				faceVertices.push(isFront);
			}
		};
		// Subdivide before wrapping the locks so their broad surfaces follow the forehead.
		for (let i = 0; i < source.count; i += 3) {
			addTriangle(new THREE.Vector3().fromBufferAttribute(source, i), new THREE.Vector3().fromBufferAttribute(source, i + 1),
				new THREE.Vector3().fromBufferAttribute(source, i + 2), 2);
		}
		cut.dispose();
		const geometry = new THREE.BufferGeometry();
		geometry.setAttribute("position", new THREE.Float32BufferAttribute(vertices, 3));
		geometry.computeVertexNormals();
		const normal = new THREE.Vector3();
		for (let i = 0; i < faceVertices.length; i++) {
			if (!faceVertices[i]) continue;
			const x = vertices[i * 3];
			const y = vertices[i * 3 + 1];
			normal.set(foreheadZ(x - 0.007, y) - foreheadZ(x + 0.007, y),
				foreheadZ(x, y - 0.007) - foreheadZ(x, y + 0.007), 0.014).normalize();
			geometry.attributes.normal.setXYZ(i, normal.x, normal.y, normal.z);
		}
		locks.push(mesh(geometry, material));
	};
	lock(mane, [-0.44, 1.31], [[-0.77, 1.33, -0.99, 1.13, -0.96, 0.87], [-1.02, 0.69, -0.89, 0.52, -0.82, 0.53],
		[-0.91, 0.76, -0.65, 0.83, -0.55, 0.99], [-0.46, 1.13, -0.40, 1.22, -0.44, 1.31]], 0.006);
	lock(fringe, [-0.27, 1.34], [[-0.44, 1.40, -0.68, 1.24, -0.65, 1.03], [-0.64, 0.97, -0.61, 0.92, -0.56, 0.92],
		[-0.57, 1.05, -0.38, 1.08, -0.27, 1.34]], 0.018);
	lock(fringe, [0.14, 1.36], [[-0.07, 1.45, -0.33, 1.40, -0.33, 1.12], [-0.33, 0.94, -0.24, 0.85, -0.08, 0.88],
		[-0.21, 0.99, -0.04, 1.08, 0.14, 1.36]], 0.036);
	lock(mane, [0.59, 1.29], [[0.43, 1.45, 0.11, 1.43, 0.08, 1.18], [0.06, 1.03, 0.15, 0.92, 0.31, 0.91],
		[0.23, 0.97, 0.24, 1.00, 0.24, 1.04], [0.33, 0.95, 0.44, 0.94, 0.53, 0.94], [0.47, 1.08, 0.67, 1.12, 0.59, 1.29]], 0.028);

	// Project the traced brow contours onto the modeled locks that cross the forehead.
	group.updateMatrixWorld(true);
	const { scaleX, scaleY, offsetX, offsetY } = SPKMOD_KIDIAN_FACE_TRACE;
	const ray = new THREE.Raycaster(new THREE.Vector3(), new THREE.Vector3(0, 0, -1));
	const browPoint = (u, v, lift) => {
		const x = face.position.x + face.scale.x * ((u * scaleX + offsetX) / 256 - 1);
		const y = face.position.y + face.scale.y * (1 - (v * scaleY + offsetY) / 256);
		ray.ray.origin.set(x, y, 2);
		const hits = ray.intersectObjects(locks, false);
		const z = hits[0]?.point.z ?? foreheadZ(x, y);
		return new THREE.Vector3(x, y, z + lift);
	};
	const browInk = matte(0x4b3843);
	const browFill = matte(0x716073);
	for (const [start, curves] of [
		[[99, 40], [[104, 34, 117, 32, 122, 36], [125, 40, 120, 44, 111, 44], [104, 45, 99, 44, 99, 40]]],
		[[179, 43], [[182, 38, 193, 40, 200, 46], [207, 52, 205, 56, 196, 54], [188, 53, 179, 49, 179, 43]]]
	]) {
		const shape = new THREE.Shape();
		shape.moveTo(...start);
		for (const curve of curves) shape.bezierCurveTo(...curve);
		const surface = new THREE.ShapeGeometry(shape, 7);
		const { position } = surface.attributes;
		for (let i = 0; i < position.count; i++) {
			const point = browPoint(position.getX(i), position.getY(i), 0.013);
			position.setXYZ(i, point.x, point.y, point.z);
		}
		// The reference image's Y axis points down, which reverses the face winding.
		const triangles = surface.index;
		for (let i = 0; i < triangles.count; i += 3) {
			const second = triangles.getX(i + 1);
			triangles.setX(i + 1, triangles.getX(i + 2));
			triangles.setX(i + 2, second);
		}
		surface.computeVertexNormals();
		mesh(surface, browFill);
		const loop = new THREE.CatmullRomCurve3(shape.getSpacedPoints(26).slice(0, -1).map(point => browPoint(point.x, point.y, 0.018)), true);
		mesh(new THREE.TubeGeometry(loop, 36, 0.0055, 7, true), browInk);
	}
	oval(fringe, 0.72, 0.77, 0.53, 0.25, 0.45, 0.33).rotation.z = 0.28;
	oval(mane, 0.83, 0.66, 0.23, 0.23, 0.38, 0.30).rotation.z = 0.18;

	const taper = (material, points, startRadius, endRadius) => {
		const path = new THREE.CatmullRomCurve3(points.map(point => new THREE.Vector3(...point)));
		const segments = 24;
		const sides = 12;
		const geometry = new THREE.TubeGeometry(path, segments, startRadius, sides);
		const { position } = geometry.attributes;
		const vertex = new THREE.Vector3();
		for (let ring = 0; ring <= segments; ring++) {
			const fraction = ring / segments;
			const center = path.getPointAt(fraction);
			const scale = (endRadius + (startRadius - endRadius) * (1 - fraction ** 1.48)) / startRadius;
			for (let side = 0; side <= sides; side++) {
				const i = ring * (sides + 1) + side;
				vertex.fromBufferAttribute(position, i).sub(center).multiplyScalar(scale).add(center);
				position.setXYZ(i, vertex.x, vertex.y, vertex.z);
			}
		}
		geometry.computeVertexNormals();
		mesh(geometry, material);
	};
	taper(horn, [[-0.57, 1.23, 0.20], [-0.68, 1.47, 0.18], [-0.57, 1.61, 0.15], [-0.36, 1.59, 0.18]], 0.145, 0.004);
	taper(horn, [[0.45, 1.22, 0.20], [0.64, 1.49, 0.16], [0.86, 1.56, 0.15], [1.00, 1.45, 0.19]], 0.172, 0.004);
	taper(mane, [[0.02, 1.34, 0.18], [0.065, 1.53, 0.19], [0.21, 1.54, 0.20]], 0.051, 0.003);

	for (const [x, y, z, size] of [[-0.69, 1.34, 0.29, 0.061], [-0.57, 1.31, 0.34, 0.069], [-0.44, 1.32, 0.32, 0.061],
		[0.47, 1.36, 0.34, 0.06], [0.59, 1.32, 0.36, 0.071], [0.72, 1.29, 0.32, 0.06],
		[-0.65, 1.17, 0.63, 0.046], [0.06, 1.30, 0.63, 0.035], [0.20, 1.26, 0.68, 0.059], [0.36, 1.22, 0.68, 0.037]]) {
		oval(braid, x, y, z, size, size * 0.83, size * 0.65);
	}

	for (const side of [-1, 1]) {
		oval(skin, side * 0.34, 0.18, 0.57, 0.102, 0.177, 0.133).rotation.z = side * 0.18;
		oval(skin, side * 0.62, 0.19, -0.04, 0.101, 0.148, 0.14);
		oval(clasp, side * 0.74, 0.28, 0.00, 0.13, 0.109, 0.124).rotation.z = side * 0.4;
		taper(shadowHair, [[side * 0.73, 0.23, 0.03], [side * 0.91, 0.15, -0.14],
			[side * 1.17, 0.14, -0.32], [side * 1.32, 0.18, -0.52]], 0.127, 0.003);

		const wing = new THREE.Group();
		wing.position.set(side * 0.70, 0.94, side === 1 ? -0.27 : -0.61);
		wing.rotation.y = side * 0.31;
		wing.scale.x = side;
		group.add(wing);
		const profile = new THREE.Shape();
		profile.moveTo(0, 0);
		profile.quadraticCurveTo(0.25, 0.13, 0.35, 0.36);
		profile.quadraticCurveTo(0.64, 0.36, 0.79, 0.12);
		profile.quadraticCurveTo(0.60, 0.24, 0.59, 0.005);
		profile.quadraticCurveTo(0.43, 0.13, 0.35, -0.045);
		profile.quadraticCurveTo(0.18, 0.05, 0, 0);
		mesh(new THREE.ExtrudeGeometry(profile, { depth: 0.055, bevelSize: 0.023, bevelThickness: 0.016, bevelSegments: 2 }), wingBone, 0, 0, 0, wing);
		const panels = new THREE.Shape();
		panels.moveTo(0.16, 0.035);
		panels.quadraticCurveTo(0.31, 0.15, 0.363, 0.309);
		panels.quadraticCurveTo(0.51, 0.16, 0.543, 0.058);
		panels.quadraticCurveTo(0.44, 0.109, 0.343, -0.005);
		panels.quadraticCurveTo(0.26, 0.044, 0.16, 0.035);
		const outer = new THREE.Shape();
		outer.moveTo(0.409, 0.308);
		outer.quadraticCurveTo(0.57, 0.29, 0.712, 0.174);
		outer.quadraticCurveTo(0.593, 0.199, 0.572, 0.072);
		outer.quadraticCurveTo(0.526, 0.198, 0.409, 0.308);
		mesh(new THREE.ShapeGeometry([panels, outer]), membrane, 0, 0, 0.075, wing);
	}
	taper(mane, [[0.32, 0.31, -0.50], [0.70, 0.23, -0.79], [1.01, 0.27, -0.99], [1.18, 0.42, -1.02]], 0.119, 0.052);
	taper(skin, [[1.09, 0.35, -1.00], [1.21, 0.43, -1.02], [1.38, 0.55, -0.99]], 0.082, 0.003);
	spkmodNormalizeObjectSize(group, targetHeight);
}

function spkmodBuildXion(THREE, group, targetHeight) {
	// Keep the illustration in its original 944px coordinate space so the tilt and spacing survive the transfer.
	const size = 944;
	const unitsPerPixel = 0.003;
	const ink = "#33384f";
	const bun = [
		[7, 535], [8, 459, 34, 416, 77, 393], [114, 334, 163, 311, 221, 302],
		[271, 257, 336, 242, 394, 244], [536, 253, 709, 300, 810, 390],
		[900, 454, 932, 530, 934, 608], [939, 721, 889, 818, 794, 877],
		[712, 935, 618, 943, 490, 943], [381, 945, 280, 937, 208, 915],
		[112, 888, 45, 847, 16, 781], [-7, 712, -3, 609, 7, 535]
	];
	const head = [
		[300, 448], [344, 376, 376, 283, 420, 198], [442, 154, 477, 117, 497, 110],
		[508, 106, 518, 118, 527, 123], [536, 102, 539, 78, 554, 91],
		[562, 95, 569, 98, 575, 96], [594, 82, 607, 53, 621, 63],
		[642, 74, 647, 118, 642, 137], [669, 132, 675, 108, 706, 104],
		[735, 104, 739, 87, 758, 86], [780, 86, 791, 66, 799, 74],
		[804, 83, 800, 103, 791, 111], [808, 108, 822, 93, 830, 97],
		[839, 109, 825, 142, 803, 153], [791, 163, 788, 167, 783, 183],
		[839, 226, 888, 301, 871, 363], [863, 391, 844, 409, 827, 422],
		[822, 453, 782, 489, 754, 484], [735, 519, 710, 548, 682, 568],
		[684, 556, 687, 545, 691, 533], [669, 556, 650, 566, 638, 576],
		[656, 548, 663, 525, 671, 508], [590, 515, 486, 490, 433, 432],
		[425, 446, 409, 470, 397, 482], [390, 476, 390, 462, 388, 455],
		[379, 467, 375, 458, 376, 445], [346, 455, 322, 472, 302, 483],
		[297, 523, 315, 545, 339, 561], [355, 573, 338, 576, 311, 586],
		[296, 606, 278, 599, 267, 587], [257, 574, 275, 561, 271, 546],
		[256, 519, 268, 500, 282, 480], [282, 460, 293, 456, 300, 448]
	];

	const cutout = (contour, depth, bevel, z, sideColor, paint) => {
		const canvas = document.createElement("canvas");
		canvas.width = canvas.height = size;
		const ctx = canvas.getContext("2d");
		const material = new THREE.MeshStandardMaterial({ color: sideColor, roughness: 0.91 });
		const shape = new THREE.Shape();
		const path = new Path2D();
		const [[x, y], ...curves] = contour;
		shape.moveTo(x, size - y);
		path.moveTo(x, y);
		for (const [ax, ay, bx, by, cx, cy] of curves) {
			shape.bezierCurveTo(ax, size - ay, bx, size - by, cx, size - cy);
			path.bezierCurveTo(ax, ay, bx, by, cx, cy);
		}
		shape.closePath();
		path.closePath();
		const geometry = new THREE.ExtrudeGeometry(shape, { depth, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 3, curveSegments: 10 });
		let front = material;
		if (ctx) {
			ctx.lineCap = "round";
			ctx.lineJoin = "round";
			paint(ctx, path);
			const map = new THREE.CanvasTexture(canvas);
			if (THREE.SRGBColorSpace) map.colorSpace = THREE.SRGBColorSpace;
			front = new THREE.MeshStandardMaterial({ map, emissiveMap: map, emissive: 0xffffff, emissiveIntensity: 0.21, roughness: 0.89 });
		}
		const { position, uv, normal } = geometry.attributes;
		geometry.clearGroups();
		let start = 0;
		let slot = normal.getZ(0) > 0.99 ? 0 : 1;
		for (let i = 0; i < position.count; i += 3) {
			const nextSlot = normal.getZ(i) > 0.99 ? 0 : 1;
			if (nextSlot !== slot) {
				geometry.addGroup(start, i - start, slot);
				start = i;
				slot = nextSlot;
			}
			for (let j = i; j < i + 3; j++) uv.setXY(j, position.getX(j) / size, position.getY(j) / size);
		}
		geometry.addGroup(start, position.count - start, slot);
		geometry.translate(-size / 2, 0, 0);
		geometry.scale(unitsPerPixel, unitsPerPixel, unitsPerPixel);
		const mesh = new THREE.Mesh(geometry, [front, material]);
		mesh.position.z = z * unitsPerPixel;
		group.add(mesh);
	};

	cutout(bun, 104, 14, 0, 0xdbad50, (ctx, path) => {
		const crumb = ctx.createRadialGradient(487, 552, 85, 490, 548, 572);
		crumb.addColorStop(0, "#ffe58b");
		crumb.addColorStop(0.75, "#f4d472");
		crumb.addColorStop(1, "#eac05d");
		ctx.fillStyle = crumb;
		ctx.fillRect(0, 0, size, size);
		ctx.save();
		ctx.clip(path);
		ctx.strokeStyle = "#dfb556";
		ctx.lineWidth = 35;
		ctx.stroke(new Path2D("M116 435 C254 522 410 650 525 824 M254 314 C436 422 639 540 751 775 M448 259 C655 352 831 475 871 669 M23 568 C137 448 292 349 446 293 M133 731 C248 560 477 418 669 383 M360 814 C457 679 630 583 845 488"));
		ctx.fillStyle = "#fff0a3";
		for (const [x, y, r] of [[234, 484, 9], [335, 622, 10], [411, 613, 14], [557, 693, 12], [658, 705, 9], [467, 799, 8], [237, 754, 10], [780, 604, 8]]) {
			ctx.beginPath();
			ctx.arc(x, y, r, 0, Math.PI * 2);
			ctx.fill();
		}
		ctx.restore();
	});

	cutout(head, 69, 8, 92, 0x4d4d70, (ctx, outline) => {
		const draw = (data, fill, line = ink, width = 6) => {
			const path = new Path2D(data);
			if (fill) { ctx.fillStyle = fill; ctx.fill(path); }
			ctx.strokeStyle = line;
			ctx.lineWidth = width;
			ctx.stroke(path);
			return path;
		};
		ctx.fillStyle = "#626285";
		ctx.fillRect(0, 0, size, size);
		draw("M302 482 C298 526 316 548 342 564 Q354 574 310 586 Q294 607 272 592 Q257 581 269 563 Q276 548 268 536 Q259 513 282 480Z", "#7185bb");
		const face = draw("M476 315 Q485 294 503 280 Q546 272 580 258 Q575 279 570 307 Q618 331 672 350 Q683 325 695 306 C720 356 738 387 776 394 C798 393 813 399 820 416 C828 452 792 485 755 487 Q724 507 672 508 C574 516 469 474 433 433 Q398 395 413 352 Q429 320 476 315Z", "#fbf7f6");
		ctx.save();
		ctx.clip(face);
		ctx.fillStyle = "#ecc7cf";
		for (const [x, y, rx, ry] of [[448, 377, 57, 58], [665, 468, 43, 58]]) {
			ctx.beginPath();
			ctx.ellipse(x, y, rx, ry, 0.27, 0, Math.PI * 2);
			ctx.fill();
		}
		draw("M435 371 L431 381 M448 378 L444 389 M462 384 L458 395 M659 466 L657 478 M672 468 L670 481", null, "#dcaebc", 4);
		ctx.restore();
		draw("M491 304 C516 286 548 294 575 325 M636 352 C661 336 689 345 708 365", null, "#343247", 7);
		draw("M477 352 C479 331 497 315 515 313 C539 310 556 332 558 354 C560 371 548 393 532 389 C521 387 516 400 501 399 C486 399 494 381 485 375 Q475 366 477 352Z", "#ce87a6", "#4a354d", 7);
		draw("M619 405 C623 383 645 360 665 363 C685 365 701 382 704 403 C709 421 690 435 667 433 Q663 451 651 447 Q643 445 643 433 C631 426 619 420 619 405Z", "#abddec", "#38445a", 7);
		ctx.fillStyle = "#fff9fc";
		ctx.fill(new Path2D("M527 329 Q529 348 541 360 Q522 360 507 379 Q510 359 495 346 Q516 347 527 329Z"));
		draw("M580 414 Q590 410 601 416 Q594 437 582 447 Q567 449 580 414Z", "#d498a4", "#ac7989", 4);
		// Long pointed side locks, wedge-shaped bangs, bow and dark folded crown.
		draw("M303 479 Q331 435 357 369 C382 304 400 259 440 224 Q471 201 500 205 Q478 229 455 252 Q508 216 555 208 L586 223 Q596 238 581 258 Q549 270 504 279 Q492 294 476 315 Q429 316 414 350 Q399 388 433 432 Q412 465 398 481 Q391 476 388 454 Q381 464 377 460 L377 446Q330 475 303 479Z", "#626285");
		draw("M579 313 Q577 289 603 256 Q582 302 587 320 Q627 343 671 350 Q693 319 717 268 Q694 318 705 336 Q712 361 724 376 Q754 336 767 274 Q751 351 724 421 Q682 514 639 575 Q670 558 691 534 Q687 553 684 568 Q729 530 754 483 Q778 437 799 400 Q824 358 826 315", "#626285");
		draw("M433 260 Q454 229 494 212 M517 254 Q535 230 555 212 M672 302 Q693 302 711 319 M751 382 Q773 329 793 286", null, "#4d4e70", 5);
		draw("M516 175 Q507 158 525 121 Q535 101 547 89 Q562 87 565 100 Q593 81 608 64 Q620 54 632 78 Q647 104 642 139 Q606 147 577 162Z", "#7386bd");
		draw("M554 92 Q574 106 590 123 Q604 140 601 151", null, "#566b9d", 5);
		draw("M586 199 Q575 185 592 157 Q615 132 642 139 Q662 130 675 115 Q690 105 714 103 Q739 97 752 87 Q776 86 793 72 Q807 74 799 99 L788 114 Q813 106 829 96 Q842 104 825 133 Q819 145 797 157 Q785 169 781 183 Q763 215 725 216 Q696 215 691 225 Q680 235 672 229 Q666 219 649 219 L619 221 Q610 204 600 199Z", "#535573");
		draw("M637 146 Q660 126 681 121 Q728 121 790 156 L784 178 Q734 149 695 147 Q651 161 637 146Z", "#464863");
		draw("M687 176 Q695 157 708 158 Q724 166 733 181 Q719 195 703 194 Q686 193 687 176Z", "#434661", ink, 5);
		ctx.strokeStyle = ink;
		ctx.lineWidth = 7;
		ctx.stroke(outline);
	});
	spkmodNormalizeObjectSize(group, targetHeight);
}

// Shared by the Garage transformation and mini pet. Reference artwork is drawn locally.
function spkmodDrawUrorongFace(ctx) {
	ctx.clearRect(0, 0, 512, 512);
	const ink = "#641e2b";
	ctx.lineCap = ctx.lineJoin = "round";
	const path = (d, fill, stroke = null, width = 5) => {
		const p = new Path2D(d);
		if (fill) { ctx.fillStyle = fill; ctx.fill(p); }
		if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = width; ctx.stroke(p); }
	};
	for (const x of [92, 420]) {
		ctx.fillStyle = "#f3b7b8";
		ctx.beginPath(); ctx.ellipse(x, 281, 48, 43, 0, 0, Math.PI * 2); ctx.fill();
		ctx.strokeStyle = "#e99a9f"; ctx.lineWidth = 3.2;
		for (const dx of [-16, 0, 16]) {
			ctx.beginPath(); ctx.moveTo(x + dx - 5, 289); ctx.lineTo(x + dx + 4, 273); ctx.stroke();
		}
	}
	// Broad sleepy ovals and narrow ivory corners, traced in the reference's burgundy ink.
	for (const [x, angle] of [[145, 0.07], [367, -0.07]]) {
		ctx.save(); ctx.translate(x, 217); ctx.rotate(angle);
		path("M-69 1 C-59 -25 -29 -35 3 -33 C36 -32 60 -18 68 2 C40 24 -38 29 -69 1Z", "#fff8f2", ink, 5);
		path("M-43 -25 C-20 -38 24 -35 42 -20 C51 -6 49 12 39 20 C16 28 -21 26 -43 16 C-49 4 -49 -14 -43 -25Z", ink);
		path("M-56 -10 Q-62 0 -53 10", null, "#fff9f3", 4);
		ctx.restore();
	}
	path("M222 270 Q224 283 239 278 Q250 291 265 277 Q279 284 280 270", null, ink, 7);
	path("M231 283 Q249 298 272 281 Q297 289 293 309 Q286 335 260 332 Q238 326 231 283Z", "#b85b71", ink, 6);
	path("M241 300 Q260 290 281 302 Q294 311 278 322 Q257 329 241 300Z", "#efa0ad");
}

function spkmodBuildUrorong(THREE, group, targetHeight, animate = true) {
	const mat = color => new THREE.MeshStandardMaterial({ color, roughness: 0.88 });
	const ivory = mat(0xfff6f0), hair = mat(0xf2f8f6), red = mat(0xb9192c);
	const gold = mat(0xd8b873), pink = mat(0xee9cab), burgundy = mat(0x702333);
	const mint = mat(0xc4e9de), seam = mat(0xbec9c8);
	const sphere = new THREE.SphereGeometry(1, 48, 32);
	const mesh = (parent, geometry, material, position, scale) => {
		const node = new THREE.Mesh(geometry, material);
		if (position) node.position.set(...position);
		if (scale) node.scale.set(...scale);
		parent.add(node); return node;
	};
	const tube = (parent, points, material, radius = 0.012, closed = false) => mesh(parent,
		new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p)), closed), Math.max(24, points.length * 2), radius, 6, closed), material);
	const surface = (columns, rows, point) => {
		const vertices = [], uv = [], indices = [];
		for (let j = 0; j <= rows; j++) for (let i = 0; i <= columns; i++) {
			vertices.push(...point(i / columns, j / rows)); uv.push(i / columns, j / rows);
			if (i < columns && j < rows) {
				const a = j * (columns + 1) + i, b = a + columns + 1;
				indices.push(a, a + 1, b, a + 1, b + 1, b);
			}
		}
		const geo = new THREE.BufferGeometry();
		geo.setAttribute("position", new THREE.Float32BufferAttribute(vertices, 3));
		geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
		geo.setIndex(indices); geo.computeVertexNormals(); return geo;
	};
	const artMaterial = draw => {
		const canvas = document.createElement("canvas"); canvas.width = canvas.height = 512;
		const ctx = canvas.getContext("2d");
		if (!ctx) return ivory;
		draw(ctx);
		const texture = new THREE.CanvasTexture(canvas);
		if (THREE.SRGBColorSpace) texture.colorSpace = THREE.SRGBColorSpace;
		return new THREE.MeshStandardMaterial({ map: texture, transparent: true, depthWrite: false,
			roughness: 0.9, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
	};
	const body = new THREE.Group(); body.name = "urorongBody"; group.add(body);
	mesh(body, sphere, hair, [0, 0.69, -0.67], [0.72, 0.68, 1.32]);
	mesh(body, sphere, red, [0, 0.14, -0.73], [0.62, 0.12, 1.24]);
	// A broad, softly flattened face and round cheeks, with a short neck above the robe.
	const head = sphere.clone(), hp = head.attributes.position;
	for (let i = 0; i < hp.count; i++) {
		const z = hp.getZ(i);
		hp.setXYZ(i, hp.getX(i) * 0.71, 1.19 + hp.getY(i) * 0.73, 0.40 + (z > 0 ? Math.pow(z, 0.55) : z) * 0.53);
	}
	head.computeVertexNormals(); mesh(body, head, ivory);
	const frontZ = (x, y) => 0.40 + 0.53 * Math.pow(Math.max(0.005, 1 - (x / 0.71) ** 2 - ((y - 1.19) / 0.73) ** 2), 0.275);
	mesh(body, surface(48, 40, (u, v) => {
		const x = (u - 0.5) * 1.30, y = 0.68 + v * 1.30;
		return [x, y, frontZ(x, y) + 0.004];
	}), artMaterial(spkmodDrawUrorongFace));

	// A single curved bob shell: the uneven hem forms the fringe and the long side locks.
	// Angle zero is the face. The sides fall vertically instead of shrinking like a sphere.
	const fringe = [[0, 1.60], [0.09, 1.53], [0.26, 1.53], [0.30, 1.61], [0.37, 1.54],
		[0.53, 1.51], [0.59, 1.63], [0.69, 1.40], [0.76, 1.04], [1.15, 0.99], [Math.PI, 0.96]];
	const hemY = angle => {
		const a = Math.abs(angle);
		for (let i = 1; i < fringe.length; i++) if (a <= fringe[i][0]) {
			const [a0, y0] = fringe[i - 1], [a1, y1] = fringe[i];
			return y0 + (y1 - y0) * (a - a0) / (a1 - a0) + (angle < -0.2 && a < 0.7 ? 0.035 : 0);
		}
		return 0.96;
	};
	const hairPoint = (angle, t, inset = 0) => {
		const theta = t * Math.acos((hemY(angle) - 1.30) / 0.75);
		const r = Math.sin(Math.min(theta, Math.PI / 2));
		return [Math.sin(angle) * (0.81 - inset) * r, 1.30 + 0.75 * Math.cos(theta),
			0.28 + Math.cos(angle) * (0.76 - inset) * r];
	};
	const hairShell = surface(160, 40, (u, v) => hairPoint((u - 0.5) * Math.PI * 2, 1 - v));
	hair.side = THREE.DoubleSide;
	mesh(body, hairShell, hair);
	// Close and softly round the cut edge of the bob.
	const hem = Array.from({ length: 161 }, (_, i) => hairPoint((i / 160 - 0.5) * Math.PI * 2, 1));
	tube(body, hem, hair, 0.024);
	for (const side of [-1, 1]) {
		const edge = [];
		for (let i = 0; i <= 15; i++) edge.push(hairPoint(side * (0.77 + i / 15 * 0.25), 1));
		tube(body, edge, seam, 0.007);
	}
	// Subtle pearly mint markings lie directly on the crown.
	for (const [angle, t, width] of [[-0.42, 0.43, 0.13], [0.18, 0.32, 0.10], [0.65, 0.50, 0.11]]) {
		const points = [[angle, t - 0.06], [angle - width, t], [angle, t + 0.06], [angle + width, t], [angle, t - 0.06]]
			.map(([a, v]) => hairPoint(a, v, -0.008));
		tube(body, points, mint, 0.012);
	}

	// Rounded open mouth with a little curled tongue; its root sits inside the drawn smile.
	const tongue = new THREE.Group(); tongue.name = "urorongTongue";
	tongue.position.set(0.036, 1.235, frontZ(0.036, 1.235) + 0.008); body.add(tongue);
	const tongueShape = new THREE.Shape();
	tongueShape.moveTo(-0.085, 0.026); tongueShape.quadraticCurveTo(-0.01, 0.002, 0.073, 0.043);
	tongueShape.bezierCurveTo(0.126, 0.036, 0.125, -0.035, 0.064, -0.065);
	tongueShape.bezierCurveTo(-0.002, -0.095, -0.065, -0.05, -0.085, 0.026);
	const tongueGeo = new THREE.ExtrudeGeometry(tongueShape, { depth: 0.023, bevelEnabled: true, bevelSize: 0.009, bevelThickness: 0.008, bevelSegments: 3, curveSegments: 16 });
	const tp = tongueGeo.attributes.position;
	for (let i = 0; i < tp.count; i++) tp.setZ(i, tp.getZ(i) + Math.max(0, -tp.getY(i)) * 0.65);
	tongueGeo.computeVertexNormals(); mesh(tongue, tongueGeo, pink);
	const tongueRim = tongueShape.getPoints(40).map(p => [p.x, p.y, 0.023 + Math.max(0, -p.y) * 0.65]);
	tube(tongue, tongueRim, burgundy, 0.006);
	tube(tongue, [[-0.048, 0.008, 0.035], [0.005, -0.021, 0.053], [0.047, -0.024, 0.057]], mat(0xd3788e), 0.005);

	// A flared collar wraps all the way around the neck, with a dipped front and red lining.
	mesh(body, sphere, red, [0, 0.38, 0.43], [0.61, 0.36, 0.48]);
	const collarPoint = (a, t, inset = 0) => {
		const top = 0.55 + 0.51 * Math.pow(Math.abs(Math.sin(a / 2)), 0.55);
		const radius = 0.62 + 0.20 * t * t - inset;
		return [Math.sin(a) * radius, 0.14 + t * (top - 0.14), 0.36 + Math.cos(a) * (radius * 0.84)];
	};
	mesh(body, surface(96, 14, (u, v) => collarPoint((u - 0.5) * Math.PI * 2, v)), hair);
	const lining = red.clone(); lining.side = THREE.DoubleSide;
	mesh(body, surface(96, 8, (u, v) => collarPoint((u - 0.5) * Math.PI * 2, 0.64 + v * 0.36, -0.007)), lining);
	tube(body, Array.from({ length: 97 }, (_, i) => collarPoint((i / 96 - 0.5) * Math.PI * 2, 1, -0.012)), hair, 0.026);
	for (const side of [-1, 1]) {
		// Curved front lapel edges and crossed red chest folds.
		tube(body, [[side * 0.53, 0.84, 0.90], [side * 0.33, 0.66, 0.99], [side * 0.06, 0.55, 1.06], [side * 0.025, 0.17, 0.89]], hair, 0.032);
		const clasp = mesh(body, new THREE.OctahedronGeometry(0.09), gold, [side * 0.47, 0.49, 0.86], [1, 1.3, 0.38]);
		mesh(clasp, sphere, red, [0, 0, 0.075], [0.043, 0.046, 0.07]);
		const tassel = new THREE.Group(); tassel.name = side < 0 ? "urorongTasselLeft" : "urorongTasselRight";
		tassel.position.set(side * 0.47, 0.40, 0.88); body.add(tassel);
		tube(tassel, [[0, 0, 0], [0, -0.07, 0.025]], red, 0.018);
		mesh(tassel, new THREE.CylinderGeometry(0.025, 0.084, 0.24, 20), red, [0, -0.18, 0.025]);
		for (let i = 0; i < 12; i++) {
			const a = i / 12 * Math.PI * 2;
			tube(tassel, [[Math.cos(a) * 0.026, -0.06, 0.025 + Math.sin(a) * 0.026],
				[Math.cos(a) * 0.084, -0.30, 0.025 + Math.sin(a) * 0.084]], mat(0xd54b50), 0.003);
		}
	}

	const tail = new THREE.Group(); tail.name = "urorongTail"; tail.position.set(0, 0.28, -1.55); body.add(tail);
	const curve = new THREE.CatmullRomCurve3([[0, 0, 0], [0.10, 0.02, -0.40], [0.24, 0.18, -0.79],
		[0.23, 0.51, -1.04], [0.10, 0.86, -1.06]].map(p => new THREE.Vector3(...p)));
	const frames = curve.computeFrenetFrames(48, false);
	mesh(tail, surface(24, 48, (u, t) => {
		const i = Math.round(t * 48), p = curve.getPointAt(t), r = 0.35 * Math.pow(1 - t, 0.72) + 0.002;
		p.addScaledVector(frames.normals[i], Math.cos(u * Math.PI * 2) * r)
			.addScaledVector(frames.binormals[i], Math.sin(u * Math.PI * 2) * r);
		return [p.x, p.y, p.z];
	}), hair);
	const ornament = artMaterial(ctx => {
		ctx.lineCap = ctx.lineJoin = "round";
		ctx.strokeStyle = "#ddc78f"; ctx.lineWidth = 9;
		for (const r of [77, 112, 148]) {
			ctx.beginPath(); ctx.moveTo(256 - r, 410); ctx.lineTo(256 - r, 246);
			ctx.bezierCurveTo(256 - r, 246 - r * 1.45, 256 + r, 246 - r * 1.45, 256 + r, 246);
			ctx.lineTo(256 + r, 410); ctx.stroke();
		}
		ctx.fillStyle = "#bc1b29";
		for (const [x, y, r] of [[161, 365, 25], [255, 287, 22], [312, 398, 27]]) {
			ctx.beginPath(); ctx.ellipse(x, y, r * 1.7, r * 0.65, 0, 0, Math.PI * 2); ctx.fill();
			ctx.beginPath(); ctx.ellipse(x + 5, y - r * 0.64, r, r * 0.84, 0, 0, Math.PI * 2); ctx.fill();
			ctx.beginPath(); ctx.ellipse(x - r, y - r * 0.3, r * 0.8, r * 0.7, 0, 0, Math.PI * 2); ctx.fill();
		}
		ctx.strokeStyle = "#bc1b29"; ctx.lineWidth = 13;
		for (const [x, y] of [[150, 131], [238, 88], [333, 125]]) {
			ctx.beginPath(); ctx.moveTo(x + 13, y - 14); ctx.lineTo(x, y); ctx.lineTo(x + 19, y + 6); ctx.stroke();
		}
	});
	for (const side of [-1, 1]) mesh(body, surface(40, 36, (u, v) => {
		const lon = -1.12 + u * 1.60, lat = -1.04 + v * 1.94;
		return [side * (0.724 * Math.cos(lon) * Math.cos(lat)), 0.69 + 0.684 * Math.sin(lat), -0.67 + 1.324 * Math.sin(lon) * Math.cos(lat)];
	}), ornament);
	spkmodNormalizeObjectSize(group, targetHeight);
	if (!animate) return;
	const clip = (name, duration, amplitude) => new THREE.AnimationClip(name, duration, [
		new THREE.NumberKeyframeTrack("urorongTail.rotation[y]", [0, duration / 4, duration / 2, duration * 3 / 4, duration], [0, amplitude, 0, -amplitude, 0], THREE.InterpolateSmooth),
		new THREE.NumberKeyframeTrack("urorongTongue.rotation[x]", [0, duration / 2, duration], [-0.08, 0.09, -0.08], THREE.InterpolateSmooth)
	]);
	return { idle: clip("Urorong Idle", 2.4, 0.08), walk: clip("Urorong Slither", 0.85, 0.24) };
}


function spkmodBuildEpiconPet(THREE, group, targetHeight) {
	const parts = [];
	// Pet instances dispose their own materials, so give them copies of the vehicle palette.
	spkmodBuildEpicon(THREE, group, parts, color => spkmodVehMat(THREE, color).clone());
	spkmodNormalizeObjectSize(group, targetHeight);
	const cycle = [0, 0.24, 0.48, 0.72, 0.96];
	const idleTracks = [];
	const walkTracks = [];
	for (const part of parts) {
		if (part.type === "wingFlap") {
			const { node, baseZ, amp, side } = part;
			const target = `${node.uuid}.rotation[z]`;
			const swing = amount => [baseZ, baseZ + side * amount, baseZ, baseZ - side * amount, baseZ];
			idleTracks.push(new THREE.NumberKeyframeTrack(target, [0, 0.45, 0.90, 1.35, 1.80], swing(amp * 0.45), THREE.InterpolateSmooth));
			walkTracks.push(new THREE.NumberKeyframeTrack(target, cycle, swing(amp), THREE.InterpolateSmooth));
		} else if (part.type === "legWalk") {
			walkTracks.push(new THREE.NumberKeyframeTrack(`${part.node.uuid}.rotation[x]`, cycle, [0, part.side * 0.4, 0, -part.side * 0.4, 0], THREE.InterpolateSmooth));
		}
	}
	return {
		idle: new THREE.AnimationClip("Epicon Idle", 1.80, idleTracks),
		walk: new THREE.AnimationClip("Epicon Walk", 0.96, walkTracks)
	};
}

function spkmodBuildProceduralPet(pet) {
	const THREE = window.THREE;
	if (!THREE) return null;
	const group = new THREE.Group();
	const bType = pet.spec?.builder || "nuruling";
	const spinningParts = [];
	const wheels = [];

	let animations;
	if (bType === "melun") {
		animations = spkmodBuildMelun(THREE, group, pet.targetHeight);
	} else if (bType === "uni") {
		spkmodBuildUni(THREE, group, pet.targetHeight);
	} else if (bType === "kidian") {
		spkmodBuildKidian(THREE, group, pet.targetHeight);
	} else if (bType === "xion") {
		spkmodBuildXion(THREE, group, pet.targetHeight);
	} else if (bType === "epicon") {
		animations = spkmodBuildEpiconPet(THREE, group, pet.targetHeight);
	} else if (bType === "urorong") {
		animations = spkmodBuildUrorong(THREE, group, pet.targetHeight);
	} else if (bType === "knife" && typeof spkmodCreateKnifeProp === "function") {
		const k = spkmodCreateKnifeProp();
		if (k) { k.position.set(0, 0.25, 0); k.scale.setScalar(2.2); group.add(k); }
	} else if (bType === "pan" && typeof spkmodCreatePanProp === "function") {
		const p = spkmodCreatePanProp();
		if (p) { p.position.set(0, 0.25, 0); p.scale.setScalar(2.0); group.add(p); }
	} else if (bType === "ladle" && typeof spkmodCreateLadleProp === "function") {
		const l = spkmodCreateLadleProp();
		if (l) { l.position.set(0, 0.25, 0); l.scale.setScalar(2.2); group.add(l); }
	} else if (bType === "tray" && typeof spkmodCreateTrayProp === "function") {
		const tr = spkmodCreateTrayProp();
		if (tr) { tr.position.set(0, 0.2, 0); tr.scale.setScalar(1.7); group.add(tr); }
	} else if (bType === "giftBox") {
		const wrap = new THREE.MeshToonMaterial({ color: 0xc62d49, emissive: 0x470d19, emissiveIntensity: 0.25 });
		const ribbon = new THREE.MeshToonMaterial({ color: 0xffd266, emissive: 0x664100, emissiveIntensity: 0.25 });
		const body = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.36, 0.44), wrap);
		body.position.y = 0.18;
		const lid = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.10, 0.48), wrap);
		lid.position.y = 0.37;
		group.add(body, lid);
		for (const yaw of [0, Math.PI / 2]) {
			const band = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.36, 0.445), ribbon);
			band.position.y = 0.18;
			band.rotation.y = yaw;
			const lidBand = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.105, 0.485), ribbon);
			lidBand.position.y = 0.37;
			lidBand.rotation.y = yaw;
			group.add(band, lidBand);
		}
		for (const side of [-1, 1]) {
			const loop = new THREE.Mesh(new THREE.TorusGeometry(0.066, 0.017, 8, 18), ribbon);
			loop.scale.y = 0.68;
			loop.rotation.z = side * 0.45;
			loop.position.set(side * 0.065, 0.464, 0);
			group.add(loop);
		}
		const knot = new THREE.Mesh(new THREE.SphereGeometry(0.031, 10, 8), ribbon);
		knot.position.y = 0.443;
		group.add(knot);
		spkmodNormalizeObjectSize(group, pet.targetHeight, true);
	} else if (bType === "soccerBall") {
		const canvas = document.createElement("canvas");
		canvas.width = 128;
		canvas.height = 64;
		const ctx = canvas.getContext("2d");
		if (ctx) {
			ctx.fillStyle = "#ffffff";
			ctx.fillRect(0, 0, 128, 64);
			ctx.fillStyle = "#27272a";
			for (let r = 0; r < 3; r++) {
				for (let c = 0; c < 6; c++) {
					const shift = r % 2 === 0 ? 0 : 0.5;
					const cx = ((c + shift + 0.5) / 6) * 128;
					const cy = ((r + 0.5) / 3) * 64;
					ctx.beginPath();
					ctx.arc(cx, cy, 7.5, 0, Math.PI * 2);
					ctx.fill();
				}
			}
		}
		const tex = new THREE.CanvasTexture(canvas);
		const rad = 0.27;
		const ball = new THREE.Mesh(new THREE.SphereGeometry(rad, 20, 14), new THREE.MeshToonMaterial({ color: 0xffffff, map: tex }));
		ball.position.y = rad;
		group.add(ball);
		wheels.push(ball);
	} else if (bType === "pumpkin") {
		const isNeon = pet.spec?.variant === 1;
		const r = 0.28;
		const geom = new THREE.SphereGeometry(r, 20, 12);
		const pos = geom.attributes.position;
		for (let i = 0; i < pos.count; i++) {
			const vx = pos.getX(i), vz = pos.getZ(i);
			const wave = 1 + 0.14 * Math.cos(Math.atan2(vz, vx) * 8);
			pos.setX(i, vx * wave);
			pos.setZ(i, vz * wave);
		}
		pos.needsUpdate = true;
		geom.computeVertexNormals();
		const bodyCol = isNeon ? 0x38ff9c : 0xff7b22;
		const bodyMat = new THREE.MeshToonMaterial({
			color: bodyCol,
			emissive: isNeon ? 0x10b981 : 0x551a00,
			emissiveIntensity: isNeon ? 0.55 : 0.15
		});
		const body = new THREE.Mesh(geom, bodyMat);
		body.scale.set(1, 0.75, 1);
		body.position.y = r * 0.75;
		group.add(body);
		const stem = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.12, r * 0.18, r * 0.38, 6), new THREE.MeshToonMaterial({ color: 0x6a8f3a }));
		stem.position.y = r * 1.45;
		stem.rotation.z = 0.2;
		group.add(stem);
		// Cute glowing eyes
		const eyeMat = new THREE.MeshBasicMaterial({ color: isNeon ? 0xfffbeb : 0x1e1b18 });
		for (const side of [-1, 1]) {
			const eye = new THREE.Mesh(new THREE.SphereGeometry(r * 0.11, 8, 6), eyeMat);
			eye.position.set(side * r * 0.34, r * 0.82, r * 0.88);
			group.add(eye);
		}
	} else if (bType === "nuruling") {
		const tier = pet.spec?.tier || 1;
		const colors = { 1: 0xceea80, 2: 0xbfeb50, 3: 0x8fe07a, 4: 0x5ac0d8 };
		const r = 0.27 + (tier - 1) * 0.03;
		const bodyMat = new THREE.MeshToonMaterial({
			color: colors[tier] || 0xceea80,
			emissive: tier >= 2 ? (colors[tier] || 0xceea80) : 0x000000,
			emissiveIntensity: (tier - 1) * 0.18
		});
		const body = new THREE.Mesh(new THREE.SphereGeometry(r, 18, 14), bodyMat);
		body.position.y = r;
		group.add(body);
		// Eyes
		const eyeMat = new THREE.MeshBasicMaterial({ color: 0x2b1f26 });
		for (const side of [-1, 1]) {
			const eye = new THREE.Mesh(new THREE.SphereGeometry(r * 0.12, 8, 6), eyeMat);
			eye.position.set(side * r * 0.35, r * 1.05, r * 0.9);
			group.add(eye);
		}
		// Rosy cheeks
		const cheekMat = new THREE.MeshBasicMaterial({ color: 0xffb3c6, transparent: true, opacity: 0.7, side: THREE.DoubleSide });
		for (const side of [-1, 1]) {
			const cheek = new THREE.Mesh(new THREE.CircleGeometry(r * 0.17, 10), cheekMat);
			cheek.position.set(side * r * 0.62, r * 0.86, r * 0.76);
			cheek.rotation.y = -side * (Math.PI / 6);
			group.add(cheek);
		}
		// Top sprout / horn
		if (tier === 1 || tier === 2) {
			const stem = new THREE.Mesh(new THREE.ConeGeometry(r * 0.22, r * 0.35, 6), new THREE.MeshToonMaterial({ color: 0xffd1e6 }));
			stem.position.set(r * 0.35, r * 1.92, 0);
			stem.rotation.z = -Math.PI / 2.5;
			group.add(stem);
			const bud = new THREE.Mesh(new THREE.SphereGeometry(r * 0.13, 8, 6), new THREE.MeshToonMaterial({ color: 0xffe992 }));
			bud.position.set(r * 0.55, r * 2.02, 0);
			group.add(bud);
		} else {
			const horn = new THREE.Mesh(new THREE.ConeGeometry(r * 0.18, r * 0.55, 6), new THREE.MeshToonMaterial({ color: tier === 4 ? 0xfacc15 : 0x4fade2 }));
			horn.position.set(0, r * 2.05, 0);
			group.add(horn);
		}
	} else if (bType === "nurulingDrone") {
		const hull = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 0.42, 12), new THREE.MeshToonMaterial({ color: 0xf8fafc }));
		hull.rotation.x = Math.PI / 2;
		hull.position.y = 0.25;
		group.add(hull);
		const nose = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.22, 12), new THREE.MeshToonMaterial({ color: 0xf43f5e, emissive: 0xe11d48, emissiveIntensity: 0.4 }));
		nose.rotation.x = Math.PI / 2;
		nose.position.set(0, 0.25, 0.32);
		group.add(nose);
		const finMat = new THREE.MeshToonMaterial({ color: 0x38bdf8 });
		for (const side of [-1, 1]) {
			const fin = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.03, 0.14), finMat);
			fin.position.set(0, 0.25, -0.1);
			if (side === 1) fin.rotation.z = Math.PI / 2;
			group.add(fin);
		}
	} else if (bType === "mechaPumpkin") {
		const orangeMat = new THREE.MeshToonMaterial({ color: 0xeb7f21 });
		const darkMat = new THREE.MeshToonMaterial({ color: 0x201812 });
		const glowMat = new THREE.MeshToonMaterial({ color: 0xffdf60, emissive: 0xffaf20, emissiveIntensity: 1.0 });
		const hull = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.24, 0.50), orangeMat);
		hull.position.y = 0.32;
		group.add(hull);
		const nose = new THREE.Mesh(new THREE.ConeGeometry(0.21, 0.22, 10), orangeMat);
		nose.rotation.x = Math.PI / 2;
		nose.position.set(0, 0.32, 0.36);
		group.add(nose);
		const faceTex = new THREE.TextureLoader().load("/textures/pets/mecha-pumpkin-face.png");
		const facePlane = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.22), new THREE.MeshBasicMaterial({ map: faceTex, transparent: true, side: THREE.DoubleSide }));
		facePlane.rotation.x = -Math.PI / 2;
		facePlane.position.set(0, 0.45, 0.08);
		group.add(facePlane);
		for (const side of [-1, 1]) {
			const pod = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.18, 12), darkMat);
			pod.rotation.x = Math.PI / 2;
			pod.position.set(side * 0.38, 0.42, -0.15);
			group.add(pod);
			const rotor = new THREE.Group();
			rotor.position.set(side * 0.38, 0.53, -0.15);
			for (let b = 0; b < 2; b++) {
				const blade = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.018, 0.045), glowMat);
				blade.rotation.y = (Math.PI / 2) * b;
				rotor.add(blade);
			}
			group.add(rotor);
			spinningParts.push(rotor);
		}
	} else if (bType === "pumpkinCart" || bType === "policeCar") {
		const isPolice = bType === "policeCar";
		const bodyMat = new THREE.MeshToonMaterial({ color: isPolice ? 0xf1f5f9 : 0xff8524 });
		const trimMat = new THREE.MeshToonMaterial({ color: isPolice ? 0x1e293b : 0x5c3a21 });
		const body = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.28, 0.68), bodyMat);
		body.position.y = 0.24;
		group.add(body);
		const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.10, 0.70), trimMat);
		stripe.position.y = 0.22;
		group.add(stripe);
		if (isPolice) {
			const redBar = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.06, 0.06), new THREE.MeshToonMaterial({ color: 0xff2a4b, emissive: 0xff2a4b, emissiveIntensity: 0.9 }));
			redBar.position.set(-0.09, 0.41, 0.1);
			const blueBar = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.06, 0.06), new THREE.MeshToonMaterial({ color: 0x2563eb, emissive: 0x2563eb, emissiveIntensity: 0.9 }));
			blueBar.position.set(0.09, 0.41, 0.1);
			group.add(redBar, blueBar);
		}
		const wheelGeom = new THREE.CylinderGeometry(0.11, 0.11, 0.06, 14);
		wheelGeom.rotateZ(Math.PI / 2);
		const wheelMat = new THREE.MeshToonMaterial({ color: 0x18181b });
		for (const sx of [-1, 1]) {
			for (const sz of [-1, 1]) {
				const w = new THREE.Mesh(wheelGeom, wheelMat);
				w.position.set(sx * 0.28, 0.11, sz * 0.22);
				group.add(w);
				wheels.push(w);
			}
		}
	} else if (bType === "transportDrone") {
		const frameMat = new THREE.MeshToonMaterial({ color: 0xd8dce8 });
		const darkMat = new THREE.MeshToonMaterial({ color: 0x2b303c });
		const orangeMat = new THREE.MeshToonMaterial({ color: 0xff8c1a, emissive: 0xff6a00, emissiveIntensity: 0.4 });
		const core = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.16, 0.42), frameMat);
		core.position.y = 0.35;
		group.add(core);
		const angles = [Math.PI / 4, (3 * Math.PI) / 4, -Math.PI / 4, (-3 * Math.PI) / 4];
		for (const ang of angles) {
			const arm = new THREE.Group();
			arm.rotation.y = ang;
			arm.position.y = 0.35;
			const strut = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.04, 0.36), darkMat);
			strut.position.z = 0.18;
			arm.add(strut);
			const rotor = new THREE.Group();
			rotor.position.set(0, 0.05, 0.36);
			for (let b = 0; b < 3; b++) {
				const blade = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.012, 0.03), orangeMat);
				blade.rotation.y = (Math.PI * 2 * b) / 3;
				rotor.add(blade);
			}
			arm.add(rotor);
			spinningParts.push(rotor);
			group.add(arm);
		}
	} else if (bType === "snowman") {
		const snowMat = new THREE.MeshToonMaterial({ color: 0xf8fafc });
		const bot = new THREE.Mesh(new THREE.SphereGeometry(0.26, 16, 12), snowMat);
		bot.position.y = 0.24;
		const top = new THREE.Mesh(new THREE.SphereGeometry(0.19, 16, 12), snowMat);
		top.position.y = 0.58;
		const nose = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.16, 8), new THREE.MeshToonMaterial({ color: 0xf97316 }));
		nose.rotation.x = Math.PI / 2;
		nose.position.set(0, 0.58, 0.22);
		const scarf = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.04, 8, 18), new THREE.MeshToonMaterial({ color: 0xef4444 }));
		scarf.rotation.x = Math.PI / 2;
		scarf.position.y = 0.44;
		const hatCone = new THREE.Mesh(new THREE.ConeGeometry(0.17, 0.28, 12), new THREE.MeshToonMaterial({ color: 0xdc2626 }));
		hatCone.position.y = 0.84;
		const pom = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), snowMat);
		pom.position.y = 0.99;
		const eyeMat = new THREE.MeshBasicMaterial({ color: 0x18181b });
		for (const side of [-1, 1]) {
			const eye = new THREE.Mesh(new THREE.SphereGeometry(0.028, 8, 6), eyeMat);
			eye.position.set(side * 0.07, 0.63, 0.17);
			group.add(eye);
		}
		group.add(bot, top, nose, scarf, hatCone, pom);
	}

	spkmodDisableRaycastAndSanitize(group, false);
	return { root: group, spinningParts, wheels, animations };
}

async function spkmodInstantiatePetVisual(pet, instance) {
	const isAborted = instance.isBuildAborted || (() => instance.disposed || !spkmodIsPetsSystemEnabled());
	if (isAborted()) return;
	const THREE = (window.THREE && window.THREE.Group && window.THREE.Mesh && window.THREE.BoxGeometry)
		? window.THREE
		: ((typeof spkmodEnsureThree === "function") ? await spkmodEnsureThree() : window.THREE);
	if (!THREE || !THREE.Group || instance.disposed) return;
	if (!await spkmodWaitForCosmeticBuildTurn("pets", isAborted)) return;

	const spec = pet.spec || {};

	// 1. PROCEDURAL PETS
	if (spec.kind === "procedural") {
		const built = spkmodBuildProceduralPet(pet);
		if (built && !instance.disposed) {
			instance.modelHolder.clear();
			instance.modelHolder.add(built.root);
			instance.spinningParts = built.spinningParts || [];
			instance.wheels = built.wheels || [];
			if (built.animations) {
				instance.mixer = new THREE.AnimationMixer(built.root);
				instance.idleAction = instance.mixer.clipAction(built.animations.idle);
				instance.walkAction = instance.mixer.clipAction(built.animations.walk);
				instance.activeGlbAction = instance.idleAction.play();
			}
			instance._ownsVisualResources = true;
			instance._peakVisualTopY = 0;
			instance._cachedVisualTopY = 0;
			spkmodRepositionPetBubbleIfActive(instance);
		}
		return;
	}

	// 2. NATIVE MONSTER PETS (via isolated gameState.monsters.spawn hook)
	if (spec.kind === "monster" && spec.monsterId) {
		if (typeof gameState !== "undefined" && gameState?.monsters && typeof gameState.monsters.spawn === "function") {
			try {
				spkmodInstallMonsterIsolationHook();
				const tempId = -910000 - (++_spkmodMonsterPetSeq);
				gameState.monsters.spawn({
					monsterInfos: [{
						monsterInstanceId: tempId,
						monsterMasterId: spec.monsterId,
						name: "",
						positionX: 0,
						positionY: 0,
						positionZ: 0,
						currentHp: 0,
						maxHp: 0,
						yaw: 0,
						level: 0
					}]
				});
				const entry = gameState.monsters.monsters.get(tempId);
				if (entry) {
					gameState.monsters.monsters.delete(tempId);
					_spkmodDetachedMonsterEntries.set(tempId, entry);
					if (entry.container && entry.container.parent) {
						entry.container.parent.remove(entry.container);
					}
					entry.container.position.set(0, 0, 0);
					entry.container.rotation.set(0, 0, 0);
					entry.container.scale.setScalar(spec.scale || 0.52);
					spkmodDisableRaycastAndSanitize(entry.container, true);
					// Sanitize immediately when async upgradeToSkinned/upgradeToTusklordGlb adds upgraded visuals (prevents nameplate flashes!)
					if (!entry.container.__spkmodPetAddHooked && typeof entry.container.add === "function") {
						const origAdd = entry.container.add.bind(entry.container);
						entry.container.add = function(...args) {
							const res = origAdd(...args);
							for (const child of args) {
								if (child) spkmodDisableRaycastAndSanitize(child, true);
							}
							return res;
						};
						entry.container.__spkmodPetAddHooked = true;
					}
					instance.modelHolder.clear();
					instance.modelHolder.add(entry.container);
					instance.monsterEntry = entry;
					instance.monsterTempId = tempId;
					instance._sanitizedMonsterVisual = entry.visual || null;
					instance._lastMeasuredMonsterVisual = entry.visual || null;
					instance._lastMonsterLoco = null;
					instance._peakVisualTopY = 0;
					instance._cachedVisualTopY = 0;
					spkmodRepositionPetBubbleIfActive(instance);
					return;
				}
			} catch (err) {
				console.warn("[SpeakiMod+ Pets] Monster spawn hook fallback:", err);
			}
		}
		if (!spec.fallbackGlbUrl) {
			// Fallback to cute procedural slime if gameState.monsters is unavailable
			const fallback = spkmodBuildProceduralPet({ spec: { builder: "nuruling", tier: (spec.monsterId % 4) + 1 } });
			if (fallback && !instance.disposed) {
				instance.modelHolder.clear();
				instance.modelHolder.add(fallback.root);
			}
			return;
		}
	}

	// 3. CHIBI CHARACTER FBX PETS (Kommy / ??? MasterNpc / Ner)
	if (spec.kind === "character") {
		const FBXLoader = (typeof spkmodEnsureFBXLoader === "function") ? await spkmodEnsureFBXLoader() : window.THREE?.FBXLoader;
		if (FBXLoader && !isAborted()) {
			try {
				const charType = spec.charType || "masternpc";
				let fbxUrl, bodyTexUrl, faceTexUrl = null, faceAsleepUrl = null, pillowTexUrl = null, animUrl;

				if (charType === "ner") {
					fbxUrl = "/models/ner/Ner__COPYRIGHT_JEREMY_POWEE__NO_UNAUTHORIZED_USE_OR_REDISTRIBUTION.fbx";
					bodyTexUrl = "/models/ner/Map_Body.png";
					faceTexUrl = "/models/ner/Map_Face.png";
					animUrl = "/models/ner/animations/idle.fbx";
				} else if (charType === "kommy") {
					fbxUrl = "/models/komi/Kommy__COPYRIGHT_JEREMY_POWEE__NO_UNAUTHORIZED_USE_OR_REDISTRIBUTION.fbx";
					bodyTexUrl = "/models/komi/Map_Body.png";
					faceTexUrl = "/models/komi/Map_Face.png";
					faceAsleepUrl = "/models/komi/Map_Face_Asleep.png";
					pillowTexUrl = "/models/komi/Kommy_Pillow.png";
					animUrl = "/models/komi/animations/sleepy_idle__COPYRIGHT_JEREMY_POWEE__NO_UNAUTHORIZED_USE_OR_REDISTRIBUTION.fbx";
				} else if (charType === "speaki_skin" && spec.fbxUrl) {
					fbxUrl = spec.fbxUrl;
					bodyTexUrl = spec.bodyTexUrl || "/models/speaki/Map_Body.png";
					faceTexUrl = spec.faceTexUrl || "/models/speaki/Map_Face.png";
					animUrl = spec.animUrl || "/models/speaki/animations/idle.fbx";
				} else {
					fbxUrl = "/models/masterNpc/MasterNpc.fbx";
					bodyTexUrl = "/models/masterNpc/texture_pbr_20250901.png";
					animUrl = "/models/masterNpc/animations/idle.fbx";
				}

				const fbxLoader = new FBXLoader();
				const texLoader = new THREE.TextureLoader();
				const loadTex = (u) => u ? texLoader.loadAsync(u).then(t => {
					if (t && THREE.SRGBColorSpace) t.colorSpace = THREE.SRGBColorSpace;
					return t;
				}).catch(() => null) : Promise.resolve(null);

				const [fbx, bodyTex, faceTex, faceAsleepTex, pillowTex, animFbx] = await Promise.all([
					fbxLoader.loadAsync(fbxUrl),
					loadTex(bodyTexUrl),
					loadTex(faceTexUrl),
					loadTex(faceAsleepUrl),
					loadTex(pillowTexUrl),
					fbxLoader.loadAsync(animUrl).catch(() => null)
				]);
				if (!await spkmodWaitForCosmeticBuildTurn("pets", isAborted)) return;

				const lightsToRemove = [];
				let kommyFaceMat = null;

				fbx.traverse(child => {
					if (!child) return;
					if (child.isLight) {
						child.visible = false;
						lightsToRemove.push(child);
					}
					if (child.isMesh) {
						child.raycast = () => {};
						child.frustumCulled = false;
						const origMats = Array.isArray(child.material) ? child.material : [child.material];
						const mappedMats = origMats.map(m => {
							const mName = (m?.name || "").toLowerCase();
							let nextMat;
							if (mName.includes("face") && (faceTex || bodyTex)) {
								nextMat = new THREE.MeshToonMaterial({ color: 0xffffff, map: faceTex || bodyTex });
								kommyFaceMat = nextMat;
							} else if (mName.includes("pillow")) {
								nextMat = new THREE.MeshToonMaterial({ color: 0xffffff, map: pillowTex || m?.map || bodyTex });
							} else if (mName.includes("body") || (charType === "masternpc" && mName.includes("material")) || (charType === "speaki_skin" && bodyTex)) {
								nextMat = new THREE.MeshToonMaterial({
									color: 0xffffff,
									map: bodyTex || null,
									alphaTest: 0.5,
									side: THREE.DoubleSide
								});
							} else {
								nextMat = new THREE.MeshToonMaterial({
									color: (m && m.color && typeof m.color.getHex === "function") ? m.color.getHex() : 0xffffff,
									map: m?.map || null
								});
							}
							if (m?.name) nextMat.name = m.name;
							return nextMat;
						});
						child.material = Array.isArray(child.material) ? mappedMats : mappedMats[0];
					}
				});

				for (const l of lightsToRemove) {
					if (l.parent) l.parent.remove(l);
				}

				spkmodNormalizeObjectSize(fbx, pet.targetHeight || 0.78, false);
				fbx.updateMatrixWorld(true);
				fbx.traverse(child => {
					if (child && child.isSkinnedMesh && child.skeleton) {
						try { child.bind(child.skeleton); } catch (_) {}
					}
				});

				const charWrapper = new THREE.Group();
				charWrapper.add(fbx);

				if (animFbx && animFbx.animations && animFbx.animations[0]) {
					const clip = animFbx.animations[0];
					const mixer = new THREE.AnimationMixer(fbx);
					mixer.clipAction(clip).play();
					mixer.update(0);

					// Re-ground character after idle animation transforms hips/feet (e.g. Mini Ner dips ~0.18m in idle)
					let lowestY = Infinity;
					const dur = clip.duration || 1;
					for (let s = 0; s < 4; s++) {
						mixer.setTime((dur * s) / 4);
						const sampleMinY = spkmodComputeAnimatedMinY(fbx);
						if (sampleMinY < lowestY) lowestY = sampleMinY;
					}
					mixer.setTime(0);
					if (isFinite(lowestY)) {
						charWrapper.position.y = -lowestY + 0.02;
					}
					instance.mixer = mixer;
				}

				instance.modelHolder.clear();
				instance.modelHolder.add(charWrapper);
				instance._ownsVisualResources = true;
				instance._peakVisualTopY = 0;
				instance._cachedVisualTopY = 0;
				spkmodDisableRaycastAndSanitize(charWrapper, false);
				spkmodRepositionPetBubbleIfActive(instance);

				if (kommyFaceMat && faceTex && faceAsleepTex) {
					instance.kommyBlink = {
						mat: kommyFaceMat,
						awakeTex: faceTex,
						asleepTex: faceAsleepTex,
						nextToggleMs: performance.now() + 8000 + Math.random() * 4000
					};
				}
				return;
			} catch (err) {
				console.warn("[SpeakiMod+ Pets] Character FBX load error:", err);
			}
		}
	}

	// 4. GLB PETS (Minigame Food, Vehicles, Props, Raid Bosses, Battlecruiser)
	const glbUrl = (spec.kind === "glb" ? spec.url : spec.fallbackGlbUrl) || null;
	if (glbUrl) {
		const gltf = await spkmodLoadGlbScene(glbUrl);
		if (!gltf || !gltf.scene || instance.disposed) return;
		if (!await spkmodWaitForCosmeticBuildTurn("pets", isAborted)) return;

		let targetNode = gltf.scene;
		if (spec.nodeName) {
			const found = gltf.scene.getObjectByName(spec.nodeName);
			if (found) targetNode = found;
		}

		const cloned = spkmodCloneSceneWithSkins(targetNode);
		if (!cloned) return;
		cloned.visible = true;
		cloned.position.set(0, 0, 0);
		cloned.rotation.set(0, 0, 0);
		cloned.scale.set(1, 1, 1);

		const spinningParts = [];
		const wheels = [];
		const spinningSet = new Set();
		const wheelSet = new Set();
		const hasAncestorIn = (obj, set) => {
			let p = obj.parent;
			while (p) {
				if (set.has(p)) return true;
				p = p.parent;
			}
			return false;
		};

		cloned.traverse(node => {
			if (!node) return;
			const nName = (node.name || "").toLowerCase();
			if (
				(nName.includes("rotor") || nName.includes("turret_ventral") || nName.includes("radar")) &&
				!nName.includes("_barrel") &&
				!nName.includes("_mesh") &&
				!hasAncestorIn(node, spinningSet)
			) {
				spinningSet.add(node);
				spinningParts.push(node);
			}
			if (
				(
					nName.includes("wheel_fl") || nName.includes("wheel_fr") || nName.includes("wheel_rl") || nName.includes("wheel_rr") ||
					(nName.startsWith("wheel_") && !nName.includes("steering"))
				) &&
				!nName.includes("_mesh") &&
				!hasAncestorIn(node, wheelSet)
			) {
				wheelSet.add(node);
				wheels.push(node);
			}
			if (node.isMesh) {
				// The solid impact frame covers the colored body, lid and markings at its exported size.
				if (spec.insetSupplyFrame && /^보급함[ _]충격[ _]프레임/.test(node.userData?.name || node.name)) {
					node.scale.multiplyScalar(0.9);
				}
				node.visible = true;
				node.raycast = SPKMOD_NOOP_RAYCAST;
				node.frustumCulled = false;
				node.castShadow = false;
				node.receiveShadow = false;
				if (!node.userData) node.userData = {};
				node.userData.spkmodNoShadow = true;
				if (spec.tintHex && node.material) {
					const mats = Array.isArray(node.material) ? node.material : [node.material];
					const tinted = mats.map(m => {
						if (!m) return m;
						const cm = m.clone();
						if (cm.color) cm.color.setHex(spec.tintHex);
						return cm;
					});
					node.material = Array.isArray(node.material) ? tinted : tinted[0];
				}
			}
		});

		if (gltf.animations && gltf.animations.length > 0 && !spec.nodeName) {
			try {
				const mixer = new THREE.AnimationMixer(cloned);
				const idleClip = gltf.animations.find(a => /idle/i.test(a.name))
					|| gltf.animations.find(a => /walk/i.test(a.name))
					|| gltf.animations[0];
				const walkClip = gltf.animations.find(a => /walk|run/i.test(a.name)) || null;
				const fallClip = gltf.animations.find(a => /death|slump|fall|die/i.test(a.name)) || null;
				if (idleClip) {
					const idleAct = mixer.clipAction(idleClip);
					idleAct.play();
					instance.idleAction = idleAct;
					instance.activeGlbAction = idleAct;
				}
				if (walkClip && walkClip !== idleClip) {
					instance.walkAction = mixer.clipAction(walkClip);
				}
				if (fallClip && fallClip !== idleClip) {
					const fallAct = mixer.clipAction(fallClip);
					if (THREE.LoopOnce !== undefined) fallAct.setLoop(THREE.LoopOnce, 1);
					fallAct.clampWhenFinished = true;
					instance.fallAction = fallAct;
				}
				mixer.update(0);
				instance.mixer = mixer;
			} catch (_) {}
		}

		const wrapper = new THREE.Group();
		let model = cloned;
		if (spec.pitchOffset) {
			// Correct the asset's up axis before measuring and grounding it.
			model = new THREE.Group();
			model.rotation.x = spec.pitchOffset;
			model.add(cloned);
		}
		wrapper.add(model);
		spkmodNormalizeObjectSize(model, pet.targetHeight || 0.62, !!(spec.isHorizontalShip || spec.sizeByLongestSide), { centerHorizontally: spec.centerHorizontally ?? true });
		// Align the model with the holder's +Z forward direction outside the animated scene.
		wrapper.rotation.y = spec.yawOffset ?? 0;

		instance.modelHolder.clear();
		instance.modelHolder.add(wrapper);
		instance.spinningParts = spinningParts;
		instance.wheels = wheels;
		instance._peakVisualTopY = 0;
		instance._cachedVisualTopY = 0;
		spkmodRepositionPetBubbleIfActive(instance);
	}
}
