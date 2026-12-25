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
// 4. 3D ASSET LOADER & PROCEDURAL VEHICLE BUILDERS (INCLUDING MGS BOX)
// ============================================================================
const _spkmodVehicleGlbCache = new Map();
let _spkmodMgsBoxTextures = null;
let _spkmodUifiTextures = null;
const _spkmodAlertTextures = new Map(); // "!" | "?" -> CanvasTexture

async function spkmodLoadVehicleGlbScene(url, fallbackUrl) {
	if (!url) return null;
	const tryLoad = async (targetUrl) => {
		if (_spkmodVehicleGlbCache.has(targetUrl)) {
			return _spkmodVehicleGlbCache.get(targetUrl);
		}
		const p = (async () => {
			if (typeof spkmodLoadGlbScene === "function") {
				const gltf = await spkmodLoadGlbScene(targetUrl);
				if (gltf && gltf.scene) return gltf.scene;
			}
			if (typeof spkmodEnsureGLTFLoader !== "function") return null;
			const GLTFLoader = await spkmodEnsureGLTFLoader();
			if (!GLTFLoader) return null;
			const loader = new GLTFLoader();
			const meshopt = (typeof _spkmodMeshoptDecoder !== "undefined" && _spkmodMeshoptDecoder) || window.THREE?.MeshoptDecoder;
			if (meshopt) {
				if (meshopt.ready) await meshopt.ready;
				loader.setMeshoptDecoder(meshopt);
			}
			const gltf = await loader.loadAsync(targetUrl);
			return gltf?.scene || null;
		})().catch(() => {
			_spkmodVehicleGlbCache.delete(targetUrl);
			return null;
		});
		_spkmodVehicleGlbCache.set(targetUrl, p);
		return p;
	};
	const scene = await tryLoad(url);
	if (scene) return scene;
	if (fallbackUrl) return tryLoad(fallbackUrl);
	return null;
}

const _spkmodVehMatPool = new Map();
const SPKMOD_VEH_NOOP_RAYCAST = () => {};

function spkmodVehMat(THREE, color, extra = {}) {
	const hasCustomComplex = extra && (extra.map || extra.alphaMap || extra.gradientMap || extra.onBeforeCompile || extra.userData);
	if (!hasCustomComplex) {
		const isToon = !!THREE.MeshToonMaterial;
		const em = extra?.emissive ?? 0;
		const emI = extra?.emissiveIntensity ?? 1;
		const tr = extra?.transparent ? 1 : 0;
		const op = extra?.opacity ?? 1;
		const sd = extra?.side ?? 0;
		const dw = extra?.depthWrite === false ? 0 : 1;
		const wf = extra?.wireframe ? 1 : 0;
		const rg = extra?.roughness ?? (isToon ? 0 : 0.55);
		const mt = extra?.metalness ?? (isToon ? 0 : 0.1);
		const key = `${isToon ? 1 : 0}|${color}|${em}|${emI}|${tr}|${op}|${sd}|${dw}|${wf}|${rg}|${mt}`;
		const cached = _spkmodVehMatPool.get(key);
		if (cached) return cached;
		const mat = isToon
			? new THREE.MeshToonMaterial(Object.assign({ color }, extra))
			: new THREE.MeshStandardMaterial(Object.assign({ color, roughness: 0.55, metalness: 0.1 }, extra));
		mat.userData = mat.userData || {};
		mat.userData.spkmodVehSharedMat = true;
		_spkmodVehMatPool.set(key, mat);
		return mat;
	}
	if (THREE.MeshToonMaterial) {
		return new THREE.MeshToonMaterial(Object.assign({ color }, extra));
	}
	return new THREE.MeshStandardMaterial(Object.assign({ color, roughness: 0.55, metalness: 0.1 }, extra));
}

function spkmodDisposeVehicleObject(root) {
	if (!root) return;
	if (root.parent) {
		root.parent.remove(root);
	}
	if (typeof root.traverse !== "function") return;
	const disposedGeoms = new Set();
	const disposedMats = new Set();
	const disposedTex = new Set();
	root.traverse(c => {
		if (!c) return;
		const isSharedGlb = !!c.userData?.spkmodVehSharedGlb;
		if (!isSharedGlb && c.geometry && !c.isSprite && !disposedGeoms.has(c.geometry)) {
			disposedGeoms.add(c.geometry);
			try { c.geometry.dispose?.(); } catch (_) {}
		}
		if (c.material) {
			const mats = Array.isArray(c.material) ? c.material : [c.material];
			for (let i = 0; i < mats.length; i++) {
				const m = mats[i];
				if (!m || disposedMats.has(m)) continue;
				if (isSharedGlb && !m.userData?.spkmodVehOwnedMat) continue;
				if (m.userData?.spkmodVehSharedMat) continue;
				disposedMats.add(m);
				if (m.map && !m.map.userData?.spkmodVehSharedTex && !disposedTex.has(m.map)) {
					disposedTex.add(m.map);
					try { m.map.dispose?.(); } catch (_) {}
				}
				try { m.dispose?.(); } catch (_) {}
			}
		}
	});
}

function spkmodVehMergeStaticScope(THREE, scopeRoot, excludeSet) {
	if (!THREE || !scopeRoot || !THREE.BufferGeometry || !THREE.BufferAttribute || !THREE.Matrix3 || !THREE.Matrix4) return;
	if (typeof scopeRoot.updateMatrixWorld !== "function") return;
	const buckets = new Map(); // material -> Mesh[]
	const collect = (node) => {
		if (!node || !node.children) return;
		for (let i = 0; i < node.children.length; i++) {
			const c = node.children[i];
			if (!c || excludeSet.has(c)) continue;
			if (c.isMesh) {
				if (
					!c.isSkinnedMesh &&
					!c.isInstancedMesh &&
					!c.userData?.spkmodVehSharedGlb &&
					!c.userData?.spkmodVehNoMerge &&
					c.geometry &&
					c.geometry.attributes &&
					c.geometry.attributes.position &&
					c.geometry.attributes.normal &&
					(!c.geometry.morphAttributes || Object.keys(c.geometry.morphAttributes).length === 0) &&
					c.material &&
					!Array.isArray(c.material) &&
					!c.material.map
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
	if (!scopeRoot.matrixWorld || typeof scopeRoot.matrixWorld.clone !== "function") return;
	const invRoot = scopeRoot.matrixWorld.clone().invert();
	const relMat = new THREE.Matrix4();
	const normMat = new THREE.Matrix3();
	const vPos = new THREE.Vector3();
	const vNorm = new THREE.Vector3();

	for (const [mat, meshes] of buckets) {
		if (meshes.length < 2) continue;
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
				for (let k = 0; k < 3; k++) {
					const vi = k === 0 ? i0 : (k === 1 ? i1 : i2);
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
		mergedMesh.name = "spkmod_veh_merged";
		mergedMesh.raycast = SPKMOD_VEH_NOOP_RAYCAST;
		mergedMesh.frustumCulled = true;
		scopeRoot.add(mergedMesh);

		for (let i = 0; i < mergedFrom.length; i++) {
			const m = mergedFrom[i];
			if (m.parent) m.parent.remove(m);
			try { m.geometry?.dispose?.(); } catch (_) {}
		}
	}

	const prune = (node) => {
		if (!node || !node.children) return;
		for (let i = node.children.length - 1; i >= 0; i--) {
			const c = node.children[i];
			if (!c || c.isMesh || excludeSet.has(c)) continue;
			prune(c);
			if (c.children && c.children.length === 0) {
				node.remove(c);
			}
		}
	};
	prune(scopeRoot);
}

function spkmodVehOptimizeBuilt(THREE, built) {
	if (!THREE || !built || !built.root) return built;
	try {
		const excludeSet = new Set();
		if (built.leftFoot) excludeSet.add(built.leftFoot);
		if (built.rightFoot) excludeSet.add(built.rightFoot);
		if (built.alertSprite) excludeSet.add(built.alertSprite);
		if (Array.isArray(built.wheels)) {
			for (let i = 0; i < built.wheels.length; i++) {
				if (built.wheels[i]) excludeSet.add(built.wheels[i]);
			}
		}
		if (Array.isArray(built.animParts)) {
			for (let i = 0; i < built.animParts.length; i++) {
				const p = built.animParts[i];
				if (!p) continue;
				if (p.node && p.node !== built.bodyGroup) excludeSet.add(p.node);
				if (p.red) excludeSet.add(p.red);
				if (p.blue) excludeSet.add(p.blue);
				if (Array.isArray(p.tiers)) {
					for (let ti = 0; ti < p.tiers.length; ti++) {
						const tierNodes = p.tiers[ti];
						if (Array.isArray(tierNodes)) {
							for (let ni = 0; ni < tierNodes.length; ni++) {
								if (tierNodes[ni]) excludeSet.add(tierNodes[ni]);
							}
						}
					}
				}
			}
		}
		if (built.bodyGroup) {
			spkmodVehMergeStaticScope(THREE, built.bodyGroup, excludeSet);
		}
		if (Array.isArray(built.wheels)) {
			for (let i = 0; i < built.wheels.length; i++) {
				const w = built.wheels[i];
				if (w && !w.isMesh) {
					spkmodVehMergeStaticScope(THREE, w, excludeSet);
				}
			}
		}
	} catch (_) {}
	return built;
}

function spkmodGetMgsBoxTextures(THREE) {
	if (_spkmodMgsBoxTextures) return _spkmodMgsBoxTextures;
	if (typeof document === "undefined") return null;

	const makeKraftBase = (ctx, w, h) => {
		const grad = ctx.createLinearGradient(0, 0, 0, h);
		grad.addColorStop(0, "#cfa26b");
		grad.addColorStop(0.5, "#bd8d56");
		grad.addColorStop(1, "#a47440");
		ctx.fillStyle = grad;
		ctx.fillRect(0, 0, w, h);

		// Corrugated vertical cardboard grain lines
		ctx.fillStyle = "rgba(92, 58, 24, 0.075)";
		for (let x = 0; x < w; x += 6) {
			ctx.fillRect(x, 0, 2, h);
		}
		// Subtle paper speckles
		for (let i = 0; i < 420; i++) {
			const sx = (i * 73) % w;
			const sy = (i * 137) % h;
			ctx.fillStyle = (i % 2 === 0) ? "rgba(74,46,18,0.12)" : "rgba(255,235,200,0.08)";
			ctx.fillRect(sx, sy, 3, 2);
		}
		// Edge border shadow
		ctx.strokeStyle = "rgba(72, 42, 16, 0.42)";
		ctx.lineWidth = 10;
		ctx.strokeRect(5, 5, w - 10, h - 10);
	};

	// Side / Front stencil face
	const sideCanvas = document.createElement("canvas");
	sideCanvas.width = 512;
	sideCanvas.height = 512;
	const sCtx = sideCanvas.getContext("2d");
	makeKraftBase(sCtx, 512, 512);

	// Top packing tape overhang
	sCtx.fillStyle = "rgba(222, 192, 144, 0.72)";
	sCtx.fillRect(0, 0, 512, 34);
	sCtx.fillStyle = "rgba(110, 72, 32, 0.25)";
	sCtx.fillRect(0, 34, 512, 3);

	// Classic MGS stencil print ("THE HOBAGI" + "SPEAKI GEAR")
	sCtx.fillStyle = "#2b1c10";
	sCtx.strokeStyle = "#2b1c10";
	sCtx.textAlign = "center";

	sCtx.font = "900 32px Impact, Arial Black, sans-serif";
	sCtx.fillText("SPEAKI GEAR SOLID", 256, 98);

	// Thick rectangular orange-box frame
	sCtx.lineWidth = 7;
	sCtx.strokeRect(46, 126, 420, 142);
	sCtx.fillStyle = "#c2410c";
	sCtx.fillRect(58, 138, 396, 118);
	sCtx.fillStyle = "#fff7ed";
	sCtx.font = "900 58px Impact, Arial Black, sans-serif";
	sCtx.fillText("THE HOBAGI", 256, 214);
	sCtx.font = "bold 19px monospace";
	sCtx.fillText("MONATIUM FRESH — GRADE A+", 256, 245);

	// Caution & handling stencil strip
	sCtx.fillStyle = "#2b1c10";
	sCtx.font = "900 22px Arial Black, sans-serif";
	sCtx.fillText("⚠ HANDLE WITH CARE  ↑ THIS SIDE UP ↑", 256, 326);

	// Little stencil handling boxes (fragile / umbrella / no-peek)
	sCtx.lineWidth = 4;
	sCtx.strokeRect(64, 354, 72, 72);
	sCtx.strokeRect(152, 354, 72, 72);
	sCtx.strokeRect(240, 354, 72, 72);
	sCtx.font = "900 42px Arial, sans-serif";
	sCtx.fillText("↑↑", 100, 405);
	sCtx.fillText("!", 188, 405);
	sCtx.fillText("☂", 276, 405);

	// Barcode on bottom right
	let bx = 338;
	const bars = [4, 2, 6, 2, 3, 5, 2, 4, 2, 7, 3, 2, 5, 2, 4, 3];
	for (let i = 0; i < bars.length; i++) {
		if (i % 2 === 0) sCtx.fillRect(bx, 358, bars[i], 54);
		bx += bars[i] + 3;
	}
	sCtx.font = "bold 15px monospace";
	sCtx.fillText("BOX-00140.85", 398, 430);

	// Top face with center folded flap seam & packing tape
	const topCanvas = document.createElement("canvas");
	topCanvas.width = 512;
	topCanvas.height = 512;
	const tCtx = topCanvas.getContext("2d");
	makeKraftBase(tCtx, 512, 512);
	// Center seam line
	tCtx.fillStyle = "rgba(45, 26, 10, 0.65)";
	tCtx.fillRect(0, 252, 512, 8);
	// Translucent tan packing tape across the center seam
	tCtx.fillStyle = "rgba(232, 204, 155, 0.72)";
	tCtx.fillRect(0, 212, 512, 88);
	tCtx.strokeStyle = "rgba(145, 106, 56, 0.45)";
	tCtx.lineWidth = 3;
	tCtx.strokeRect(0, 212, 512, 88);
	// Tape specular streak
	tCtx.fillStyle = "rgba(255, 248, 232, 0.24)";
	tCtx.fillRect(0, 224, 512, 16);

	const sideTex = new THREE.CanvasTexture(sideCanvas);
	const topTex = new THREE.CanvasTexture(topCanvas);
	if (THREE.SRGBColorSpace) {
		sideTex.colorSpace = THREE.SRGBColorSpace;
		topTex.colorSpace = THREE.SRGBColorSpace;
	}
	sideTex.userData = Object.assign(sideTex.userData || {}, { spkmodVehSharedTex: true });
	topTex.userData = Object.assign(topTex.userData || {}, { spkmodVehSharedTex: true });
	sideTex.needsUpdate = true;
	topTex.needsUpdate = true;
	_spkmodMgsBoxTextures = { sideTex, topTex };
	return _spkmodMgsBoxTextures;
}

function spkmodGetAlertSpriteTexture(THREE, symbol) {
	const key = symbol === "?" ? "?" : "!";
	if (_spkmodAlertTextures.has(key)) return _spkmodAlertTextures.get(key);
	if (typeof document === "undefined") return null;

	const c = document.createElement("canvas");
	c.width = 192;
	c.height = 192;
	const ctx = c.getContext("2d");
	ctx.clearRect(0, 0, 192, 192);

	// Dramatic radial glow
	const glow = ctx.createRadialGradient(96, 96, 12, 96, 96, 86);
	if (key === "!") {
		glow.addColorStop(0, "rgba(254, 202, 202, 0.95)");
		glow.addColorStop(0.45, "rgba(239, 68, 68, 0.65)");
		glow.addColorStop(1, "rgba(239, 68, 68, 0)");
	} else {
		glow.addColorStop(0, "rgba(254, 249, 195, 0.95)");
		glow.addColorStop(0.45, "rgba(234, 179, 8, 0.6)");
		glow.addColorStop(1, "rgba(234, 179, 8, 0)");
	}
	ctx.fillStyle = glow;
	ctx.fillRect(0, 0, 192, 192);

	ctx.textAlign = "center";
	ctx.textBaseline = "middle";
	ctx.font = "900 132px Impact, Arial Black, sans-serif";
	ctx.lineWidth = 14;
	ctx.strokeStyle = "#111827";
	ctx.strokeText(key, 96, 102);
	ctx.fillStyle = key === "!" ? "#ef4444" : "#facc15";
	ctx.fillText(key, 96, 102);

	const tex = new THREE.CanvasTexture(c);
	if (THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
	tex.userData = Object.assign(tex.userData || {}, { spkmodVehSharedTex: true });
	tex.needsUpdate = true;
	_spkmodAlertTextures.set(key, tex);
	return tex;
}

function spkmodGetUifiTextures(THREE) {
	if (_spkmodUifiTextures) return _spkmodUifiTextures;
	if (typeof document === "undefined" || !THREE || typeof THREE.CanvasTexture !== "function") return null;

	const makeTex = (w, h, drawFn) => {
		const c = document.createElement("canvas");
		c.width = w;
		c.height = h;
		const ctx = c.getContext("2d");
		if (ctx) {
			ctx.clearRect(0, 0, w, h);
			drawFn(ctx, w, h);
		}
		const tex = new THREE.CanvasTexture(c);
		if (THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
		tex.userData = Object.assign(tex.userData || {}, { spkmodVehSharedTex: true });
		tex.needsUpdate = true;
		return tex;
	};

	// 1. Glossy soft emerald-green Trickcal Ui frog eye with delicate dark-brown rim & cute anime highlights
	const eyeTex = makeTex(256, 256, (ctx) => {
		ctx.save();
		// Fill outer corners with rim color so opaque (transparent: false) eye cap has zero dark/alpha seam
		ctx.fillStyle = "#362520";
		ctx.fillRect(0, 0, 256, 256);
		ctx.beginPath();
		ctx.arc(128, 128, 116, 0, Math.PI * 2);
		const irisGrad = ctx.createRadialGradient(128, 166, 16, 128, 122, 118);
		irisGrad.addColorStop(0, "#e2f9a8");
		irisGrad.addColorStop(0.45, "#92ce55");
		irisGrad.addColorStop(0.82, "#578f3e");
		irisGrad.addColorStop(1, "#38632b");
		ctx.fillStyle = irisGrad;
		ctx.fill();

		// Soft pastel yellow-green lower sparkle crescent (matches 3D sculpt & original drawing!)
		ctx.beginPath();
		ctx.ellipse(128, 174, 72, 40, 0, 0, Math.PI * 2);
		ctx.fillStyle = "rgba(238, 252, 200, 0.78)";
		ctx.fill();

		// Soft glossy anime highlights (upper-left, upper-right, lower-center reflection)
		ctx.fillStyle = "rgba(255, 255, 255, 0.94)";
		ctx.beginPath();
		ctx.ellipse(92, 92, 26, 23, -0.3, 0, Math.PI * 2);
		ctx.fill();
		ctx.beginPath();
		ctx.ellipse(166, 94, 15, 14, 0.25, 0, Math.PI * 2);
		ctx.fill();
		ctx.beginPath();
		ctx.ellipse(126, 158, 15, 21, 0, 0, Math.PI * 2);
		ctx.fill();

		// Delicate crisp dark-brown chibi rim (thin & clean — never thick creepy goggles!)
		ctx.beginPath();
		ctx.arc(128, 128, 116, 0, Math.PI * 2);
		ctx.lineWidth = 11;
		ctx.strokeStyle = "#362520";
		ctx.stroke();
		ctx.restore();
	});

	// 2. Full seamless 1024x512 equirectangular skin texture mapped precisely onto the SDF-sculpted Ui-Fi Frog mesh
	// (u=0.50 is exact front +Z, u=0/1 seam is hidden at exact back -Z, zero floating decals & zero clipping!)
	const skinTex = makeTex(1024, 512, (ctx) => {
		ctx.save();
		// Base warm creamy peach-white mochi skin (matches original Trickcal Ui-Fi drawing)
		ctx.fillStyle = "#fdeee6";
		ctx.fillRect(0, 0, 1024, 512);

		const canTransform = typeof ctx.translate === "function" && typeof ctx.scale === "function";

		// Subtle soft warm-taupe brow crown shading above each rounded eye dome (original drawing detail!)
		for (const s of [-1, 1]) {
			const bx = 512 + s * 108;
			const by = 118;
			ctx.save();
			if (canTransform) {
				ctx.translate(bx, by);
				ctx.scale(1.15, 0.60);
				const browShade = ctx.createRadialGradient(0, 0, 6, 0, 0, 56);
				browShade.addColorStop(0, "rgba(116, 86, 78, 0.16)");
				browShade.addColorStop(0.6, "rgba(126, 96, 86, 0.06)");
				browShade.addColorStop(1, "rgba(126, 96, 86, 0)");
				ctx.fillStyle = browShade;
				ctx.beginPath();
				ctx.arc(0, 0, 56, 0, Math.PI * 2);
				ctx.fill();
			} else {
				const browShade = ctx.createRadialGradient(bx, by, 6, bx, by, 56);
				browShade.addColorStop(0, "rgba(116, 86, 78, 0.16)");
				browShade.addColorStop(1, "rgba(126, 96, 86, 0)");
				ctx.fillStyle = browShade;
				ctx.beginPath();
				ctx.ellipse(bx, by, 64, 34, 0, 0, Math.PI * 2);
				ctx.fill();
			}
			ctx.restore();
		}

		// Subtle soft peach mochi spots on the round back (-Z near u=0.06 and u=0.94)
		for (const sp of [{ x: 64, y: 196, r: 42 }, { x: 960, y: 214, r: 36 }]) {
			const spotGrad = ctx.createRadialGradient(sp.x, sp.y, 4, sp.x, sp.y, sp.r);
			spotGrad.addColorStop(0, "rgba(235, 198, 182, 0.48)");
			spotGrad.addColorStop(1, "rgba(235, 198, 182, 0)");
			ctx.fillStyle = spotGrad;
			ctx.beginPath();
			ctx.arc(sp.x, sp.y, sp.r, 0, Math.PI * 2);
			ctx.fill();
		}

		// Big, fat, ROUND front-facing rosy cheek blushes + mirrored soft "@" swirls calibrated to exact SDF cheek UVs!
		for (const s of [-1, 1]) {
			const cx = 512 + s * 124;
			const cy = 268;
			const rx = 58;
			const ry = 54;

			ctx.save();
			if (canTransform) {
				ctx.translate(cx, cy);
				ctx.scale(rx / 100, ry / 100);
				const blush = ctx.createRadialGradient(0, 0, 14, 0, 0, 102);
				blush.addColorStop(0, "rgba(244, 148, 154, 0.88)");
				blush.addColorStop(0.66, "rgba(246, 162, 168, 0.72)");
				blush.addColorStop(1, "rgba(246, 162, 168, 0)");
				ctx.fillStyle = blush;
				ctx.beginPath();
				ctx.arc(0, 0, 104, 0, Math.PI * 2);
				ctx.fill();
			} else {
				const blush = ctx.createRadialGradient(cx, cy, 10, cx, cy, rx);
				blush.addColorStop(0, "rgba(244, 148, 154, 0.88)");
				blush.addColorStop(1, "rgba(246, 162, 168, 0)");
				ctx.fillStyle = blush;
				ctx.beginPath();
				ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
				ctx.fill();
			}
			ctx.restore();

			// Loose, soft round mirrored "@" swirl centered cleanly on each plump front cheek!
			ctx.beginPath();
			const turns = 1.85;
			const steps = 88;
			for (let i = 0; i <= steps; i++) {
				const t = (i / steps) * Math.PI * 2 * turns;
				const r = 4.5 + (i / steps) * 35;
				const px = cx + (s === 1 ? -1 : 1) * Math.cos(t) * r * 1.05;
				const py = cy + Math.sin(t) * r * 0.96;
				if (i === 0) ctx.moveTo(px, py);
				else ctx.lineTo(px, py);
			}
			ctx.lineWidth = 5.4;
			ctx.lineCap = "round";
			ctx.lineJoin = "round";
			ctx.strokeStyle = "rgba(202, 96, 110, 0.78)";
			ctx.stroke();
		}

		// Sweet, gentle wavy ":3" frog smile sitting cleanly between the lower inner eyes & round cheeks!
		ctx.beginPath();
		ctx.moveTo(458, 224);
		ctx.quadraticCurveTo(485, 241, 512, 226);
		ctx.quadraticCurveTo(539, 241, 566, 224);
		ctx.lineWidth = 7.2;
		ctx.lineCap = "round";
		ctx.lineJoin = "round";
		ctx.strokeStyle = "#4d312e";
		ctx.stroke();

		ctx.restore();
	});

	_spkmodUifiTextures = { eyeTex, skinTex };
	return _spkmodUifiTextures;
}

function spkmodAddWheelPair(THREE, parent, xHalf, y, z, radius, width, tireMat, rimMat, wheelsOut) {
	const makeWheel = (side) => {
		const grp = new THREE.Group();
		grp.position.set(side * xHalf, y, z);
		const tire = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, width, 16), tireMat);
		tire.rotation.z = Math.PI / 2;
		grp.add(tire);
		const rim = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.56, radius * 0.56, width + 0.02, 12), rimMat);
		rim.rotation.z = Math.PI / 2;
		grp.add(rim);
		// Spoke bar so wheel rotation is super visible while driving
		const spoke = new THREE.Mesh(new THREE.BoxGeometry(width + 0.03, radius * 0.95, radius * 0.16), tireMat);
		grp.add(spoke);
		parent.add(grp);
		wheelsOut.push(grp);
	};
	makeWheel(-1);
	makeWheel(1);
}

function spkmodBuildProceduralVehicle(THREE, builderName, colorHex) {
	const root = new THREE.Group();
	const bodyGroup = new THREE.Group();
	root.add(bodyGroup);

	const wheels = [];
	const animParts = [];
	const tireMat = spkmodVehMat(THREE, 0x1e293b);
	const rimMat = spkmodVehMat(THREE, 0xe2e8f0);
	const paintMat = spkmodVehMat(THREE, colorHex);
	const chromeMat = spkmodVehMat(THREE, 0xcbd5e1);
	const glassMat = spkmodVehMat(THREE, 0x38bdf8, { transparent: true, opacity: 0.62, depthWrite: false });
	const darkMat = spkmodVehMat(THREE, 0x111827);
	const headLightMat = spkmodVehMat(THREE, 0xfef08a, { emissive: 0xfacc15, emissiveIntensity: 0.7 });
	const tailLightMat = spkmodVehMat(THREE, 0xf87171, { emissive: 0xef4444, emissiveIntensity: 0.65 });

	let seatOffsetY = 0.85;
	let wheelRadius = 0.30;
	let hoverY = 0;
	let hoverAmp = 0;
	let extra = {};

	if (builderName === "mgsBox") {
		const tex = spkmodGetMgsBoxTextures(THREE);
		const sideMat = tex
			? new THREE.MeshStandardMaterial({ map: tex.sideTex, roughness: 0.88, metalness: 0.02 })
			: spkmodVehMat(THREE, 0xc49a6c);
		const topMat = tex
			? new THREE.MeshStandardMaterial({ map: tex.topTex, roughness: 0.85, metalness: 0.02 })
			: spkmodVehMat(THREE, 0xcba171);
		const innerDarkMat = new THREE.MeshBasicMaterial({ color: 0x26180d, side: THREE.DoubleSide });

		// 6-face textured corrugated cardboard box (slightly taller & wider than Speaki to hide completely!)
		const boxW = 1.18;
		const boxH = 1.24;
		const boxD = 1.18;
		const boxMesh = new THREE.Mesh(
			new THREE.BoxGeometry(boxW, boxH, boxD),
			[sideMat, sideMat, topMat, innerDarkMat, sideMat, sideMat]
		);
		boxMesh.position.y = boxH * 0.5;
		bodyGroup.add(boxMesh);

		// Subtle slightly-lifted top cardboard flap edges for authentic silhouette
		const flapMat = spkmodVehMat(THREE, 0xb88650);
		const flapL = new THREE.Mesh(new THREE.BoxGeometry(boxW * 0.49, 0.024, boxD + 0.015), flapMat);
		flapL.position.set(-boxW * 0.25, boxH + 0.012, 0);
		flapL.rotation.z = 0.03;
		bodyGroup.add(flapL);
		const flapR = new THREE.Mesh(new THREE.BoxGeometry(boxW * 0.49, 0.024, boxD + 0.015), flapMat);
		flapR.position.set(boxW * 0.25, boxH + 0.012, 0);
		flapR.rotation.z = -0.03;
		bodyGroup.add(flapR);

		// Tiny stealth feet underneath the box — only visible while sneak-waddling!
		const shoeMat = spkmodVehMat(THREE, 0x3b2a22);
		const leftFoot = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 8), shoeMat);
		leftFoot.scale.set(0.95, 0.65, 1.35);
		leftFoot.position.set(-0.22, 0.08, 0.08);
		leftFoot.visible = false;
		root.add(leftFoot);

		const rightFoot = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 8), shoeMat);
		rightFoot.scale.set(0.95, 0.65, 1.35);
		rightFoot.position.set(0.22, 0.08, -0.08);
		rightFoot.visible = false;
		root.add(rightFoot);

		// Alert sprite ("!" / "?") above the box triggered by G
		const alertTex = spkmodGetAlertSpriteTexture(THREE, "!");
		const alertMat = new THREE.SpriteMaterial({ map: alertTex, transparent: true, depthTest: false, depthWrite: false });
		const alertSprite = new THREE.Sprite(alertMat);
		alertSprite.name = "spkmod_vehicle_alert_sprite";
		alertSprite.userData = Object.assign(alertSprite.userData || {}, { spkmodVehicleAlert: true, spkmodSkipNametagClear: true });
		alertSprite.renderOrder = 999;
		alertSprite.position.set(0, 1.92, 0);
		alertSprite.scale.set(0.75, 0.75, 1);
		alertSprite.visible = false;
		root.add(alertSprite);

		seatOffsetY = 0;
		extra = { isMgsBox: true, leftFoot, rightFoot, alertSprite };
	} else if (builderName === "shoppingCart") {
		// Chrome supermarket basket + colored handle & corner bumpers + 4 caster wheels
		const baseFrame = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.08, 1.24), chromeMat);
		baseFrame.position.set(0, 0.22, 0);
		bodyGroup.add(baseFrame);

		// Wire basket cage (semi-transparent metallic sides + solid chrome rails)
		const cageMat = spkmodVehMat(THREE, 0xe2e8f0, { wireframe: true });
		const cage = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.68, 1.18, 5, 4, 6), cageMat);
		cage.position.set(0, 0.68, 0.06);
		bodyGroup.add(cage);

		// Bottom basket floor
		const basketFloor = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.05, 1.14), chromeMat);
		basketFloor.position.set(0, 0.35, 0.06);
		bodyGroup.add(basketFloor);

		// Top colored rim + push handle bar
		const rimFront = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.07, 0.07), paintMat);
		rimFront.position.set(0, 1.02, 0.65);
		bodyGroup.add(rimFront);
		const handleBar = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.96, 12), paintMat);
		handleBar.rotation.z = Math.PI / 2;
		handleBar.position.set(0, 1.18, -0.64);
		bodyGroup.add(handleBar);
		for (const sx of [-0.44, 0.44]) {
			const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.96, 8), chromeMat);
			arm.position.set(sx, 0.72, -0.58);
			arm.rotation.x = -0.18;
			bodyGroup.add(arm);
		}
		wheelRadius = 0.14;
		spkmodAddWheelPair(THREE, bodyGroup, 0.38, 0.14, 0.48, wheelRadius, 0.09, tireMat, paintMat, wheels);
		spkmodAddWheelPair(THREE, bodyGroup, 0.38, 0.14, -0.48, wheelRadius, 0.09, tireMat, paintMat, wheels);
		seatOffsetY = 0.56;
	} else if (builderName === "scooter") {
		// Retro Vespa-style scooter
		const floorboard = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.10, 1.16), darkMat);
		floorboard.position.set(0, 0.32, 0);
		bodyGroup.add(floorboard);

		const rearBody = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.46, 0.86), paintMat);
		rearBody.position.set(0, 0.58, -0.34);
		bodyGroup.add(rearBody);

		const seat = new THREE.Mesh(new THREE.BoxGeometry(0.50, 0.16, 0.68), spkmodVehMat(THREE, 0x7c2d12));
		seat.position.set(0, 0.86, -0.24);
		bodyGroup.add(seat);

		const frontShield = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.82, 0.20), paintMat);
		frontShield.position.set(0, 0.72, 0.52);
		frontShield.rotation.x = -0.22;
		bodyGroup.add(frontShield);

		const handleBar = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.88, 10), chromeMat);
		handleBar.rotation.z = Math.PI / 2;
		handleBar.position.set(0, 1.14, 0.42);
		bodyGroup.add(handleBar);

		const headLight = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 10), headLightMat);
		headLight.position.set(0, 1.06, 0.58);
		bodyGroup.add(headLight);

		const tailLight = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.10, 0.06), tailLightMat);
		tailLight.position.set(0, 0.66, -0.78);
		bodyGroup.add(tailLight);

		// 2 inline wheels (front + rear)
		wheelRadius = 0.26;
		const makeCenterWheel = (zPos) => {
			const g = new THREE.Group();
			g.position.set(0, wheelRadius, zPos);
			const t = new THREE.Mesh(new THREE.CylinderGeometry(wheelRadius, wheelRadius, 0.16, 16), tireMat);
			t.rotation.z = Math.PI / 2;
			g.add(t);
			const r = new THREE.Mesh(new THREE.CylinderGeometry(wheelRadius * 0.55, wheelRadius * 0.55, 0.18, 12), rimMat);
			r.rotation.z = Math.PI / 2;
			g.add(r);
			bodyGroup.add(g);
			wheels.push(g);
		};
		makeCenterWheel(0.68);
		makeCenterWheel(-0.56);
		seatOffsetY = 0.94;
	} else if (builderName === "duckFloatie") {
		const yellowMat = spkmodVehMat(THREE, 0xfacc15);
		const beakMat = spkmodVehMat(THREE, 0xf97316);
		const ring = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.28, 14, 24), yellowMat);
		ring.rotation.x = Math.PI / 2;
		ring.position.set(0, 0.34, 0);
		bodyGroup.add(ring);

		const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.25, 0.42, 12), yellowMat);
		neck.position.set(0, 0.64, 0.66);
		neck.rotation.x = 0.15;
		bodyGroup.add(neck);

		const head = new THREE.Mesh(new THREE.SphereGeometry(0.32, 16, 14), yellowMat);
		head.position.set(0, 0.96, 0.72);
		bodyGroup.add(head);

		const beak = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.32, 12), beakMat);
		beak.rotation.x = Math.PI / 2;
		beak.position.set(0, 0.92, 1.06);
		bodyGroup.add(beak);

		for (const sx of [-0.13, 0.13]) {
			const eye = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), darkMat);
			eye.position.set(sx, 1.04, 0.97);
			bodyGroup.add(eye);
		}
		// Side wings & cute tail tuft
		for (const sx of [-0.88, 0.88]) {
			const wing = new THREE.Mesh(new THREE.SphereGeometry(0.26, 12, 10), yellowMat);
			wing.scale.set(0.45, 0.85, 1.4);
			wing.position.set(sx, 0.46, -0.05);
			bodyGroup.add(wing);
		}
		const tail = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.42, 10), yellowMat);
		tail.rotation.x = -0.85;
		tail.position.set(0, 0.56, -0.86);
		bodyGroup.add(tail);

		seatOffsetY = 0.54;
		extra = { waddleAmp: 0.085 };
	} else if (builderName === "sportsCoupe") {
		const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.42, 2.55), paintMat);
		chassis.position.set(0, 0.46, 0);
		bodyGroup.add(chassis);

		// Racing stripes
		const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.435, 2.57), spkmodVehMat(THREE, 0xffffff));
		stripe.position.set(0, 0.46, 0);
		bodyGroup.add(stripe);

		// Sloped cabin
		const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.38, 1.14), glassMat);
		cabin.position.set(0, 0.80, -0.10);
		bodyGroup.add(cabin);

		// Rear GT spoiler wing
		const wing = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.07, 0.30), darkMat);
		wing.position.set(0, 0.94, -1.16);
		bodyGroup.add(wing);
		for (const sx of [-0.46, 0.46]) {
			const strut = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.30, 0.14), darkMat);
			strut.position.set(sx, 0.78, -1.14);
			bodyGroup.add(strut);
		}
		// Headlights & taillights
		for (const sx of [-0.50, 0.50]) {
			const hl = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.12, 0.08), headLightMat);
			hl.position.set(sx, 0.50, 1.28);
			bodyGroup.add(hl);
			const tl = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.12, 0.08), tailLightMat);
			tl.position.set(sx, 0.52, -1.28);
			bodyGroup.add(tl);
		}
		wheelRadius = 0.30;
		spkmodAddWheelPair(THREE, bodyGroup, 0.76, wheelRadius, 0.78, wheelRadius, 0.22, tireMat, rimMat, wheels);
		spkmodAddWheelPair(THREE, bodyGroup, 0.76, wheelRadius, -0.78, wheelRadius, 0.24, tireMat, rimMat, wheels);
		seatOffsetY = 1.02;
	} else if (builderName === "policeCruiser") {
		const blackMat = spkmodVehMat(THREE, 0x0f172a);
		const whiteMat = spkmodVehMat(THREE, 0xf8fafc);

		const lowerBody = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.48, 2.62), blackMat);
		lowerBody.position.set(0, 0.52, 0);
		bodyGroup.add(lowerBody);

		const doorBand = new THREE.Mesh(new THREE.BoxGeometry(1.54, 0.44, 1.08), whiteMat);
		doorBand.position.set(0, 0.53, -0.05);
		bodyGroup.add(doorBand);

		const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.30, 0.46, 1.20), whiteMat);
		cabin.position.set(0, 0.96, -0.08);
		bodyGroup.add(cabin);

		const windshield = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.36, 1.24), glassMat);
		windshield.position.set(0, 0.96, -0.08);
		bodyGroup.add(windshield);

		// Front push bullbar
		const bullbar = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.34, 0.14), chromeMat);
		bullbar.position.set(0, 0.46, 1.36);
		bodyGroup.add(bullbar);

		// Flashing Red / Blue Police Roof Lightbar!
		const sirenBar = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.08, 0.22), darkMat);
		sirenBar.position.set(0, 1.22, 0.02);
		bodyGroup.add(sirenBar);

		const redMat = new THREE.MeshBasicMaterial({ color: 0xff2233 });
		const blueMat = new THREE.MeshBasicMaterial({ color: 0x2277ff });
		const sirenRed = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.16, 0.20), redMat);
		sirenRed.position.set(-0.24, 1.32, 0.02);
		bodyGroup.add(sirenRed);
		const sirenBlue = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.16, 0.20), blueMat);
		sirenBlue.position.set(0.24, 1.32, 0.02);
		bodyGroup.add(sirenBlue);
		animParts.push({ type: "siren", red: sirenRed, blue: sirenBlue });

		for (const sx of [-0.52, 0.52]) {
			const hl = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.14, 0.08), headLightMat);
			hl.position.set(sx, 0.56, 1.32);
			bodyGroup.add(hl);
			const tl = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.14, 0.08), tailLightMat);
			tl.position.set(sx, 0.56, -1.32);
			bodyGroup.add(tl);
		}
		wheelRadius = 0.33;
		spkmodAddWheelPair(THREE, bodyGroup, 0.78, wheelRadius, 0.80, wheelRadius, 0.22, tireMat, rimMat, wheels);
		spkmodAddWheelPair(THREE, bodyGroup, 0.78, wheelRadius, -0.80, wheelRadius, 0.22, tireMat, rimMat, wheels);
		seatOffsetY = 1.28;
	} else if (builderName === "magicBroom") {
		const woodMat = spkmodVehMat(THREE, 0x78350f);
		const strawMat = spkmodVehMat(THREE, 0xeab308);
		const ribbonMat = spkmodVehMat(THREE, 0xec4899);
		const starMat = spkmodVehMat(THREE, 0xfef08a, { emissive: 0xf59e0b, emissiveIntensity: 0.75 });

		const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.075, 2.35, 12), woodMat);
		pole.rotation.x = Math.PI / 2;
		pole.position.set(0, 0.06, 0.12);
		bodyGroup.add(pole);

		const bristles = new THREE.Mesh(new THREE.ConeGeometry(0.36, 0.96, 14), strawMat);
		bristles.rotation.x = Math.PI / 2;
		bristles.position.set(0, 0.06, -1.16);
		bodyGroup.add(bristles);

		const band = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.15, 0.14, 12), ribbonMat);
		band.rotation.x = Math.PI / 2;
		band.position.set(0, 0.06, -0.72);
		bodyGroup.add(band);

		const tipGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 0), starMat);
		tipGem.position.set(0, 0.06, 1.34);
		bodyGroup.add(tipGem);
		animParts.push({ type: "spinY", node: tipGem, speed: 3.2 });

		hoverY = 0.56;
		hoverAmp = 0.12;
		seatOffsetY = 0.62;
	} else if (builderName === "hoverboard") {
		const neonMat = spkmodVehMat(THREE, 0x22d3ee, { emissive: 0x06b6d4, emissiveIntensity: 0.9 });
		const deck = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.10, 1.72), paintMat);
		deck.position.set(0, 0, 0);
		bodyGroup.add(deck);

		// Tapered nose & tail
		const nose = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.10, 16), paintMat);
		nose.position.set(0, 0, 0.84);
		bodyGroup.add(nose);
		const tail = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.10, 16), paintMat);
		tail.position.set(0, 0, -0.84);
		bodyGroup.add(tail);

		// Neon edge strips
		for (const sx of [-0.36, 0.36]) {
			const strip = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.08, 1.66), neonMat);
			strip.position.set(sx, 0, 0);
			bodyGroup.add(strip);
		}
		// Under-thruster glow discs
		for (const sz of [-0.52, 0.52]) {
			const thruster = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.24, 0.08, 14), neonMat);
			thruster.position.set(0, -0.08, sz);
			bodyGroup.add(thruster);
			animParts.push({ type: "pulseScale", node: thruster, speed: 9.0, amp: 0.14 });
		}
		hoverY = 0.36;
		hoverAmp = 0.09;
		seatOffsetY = 0.42;
	} else if (builderName === "monsterTruck") {
		// Lifted body
		const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.56, 2.75), paintMat);
		chassis.position.set(0, 1.06, 0);
		bodyGroup.add(chassis);

		const cab = new THREE.Mesh(new THREE.BoxGeometry(1.44, 0.56, 1.15), paintMat);
		cab.position.set(0, 1.56, 0.24);
		bodyGroup.add(cab);

		const cabGlass = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.38, 1.18), glassMat);
		cabGlass.position.set(0, 1.58, 0.24);
		bodyGroup.add(cabGlass);

		// Suspension under-frame
		const axleBox = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.30, 2.0), darkMat);
		axleBox.position.set(0, 0.64, 0);
		bodyGroup.add(axleBox);

		// Roof lightbar & dual exhaust pipes
		const lightbar = new THREE.Mesh(new THREE.BoxGeometry(1.04, 0.12, 0.14), headLightMat);
		lightbar.position.set(0, 1.90, 0.68);
		bodyGroup.add(lightbar);
		for (const sx of [-0.62, 0.62]) {
			const exhaust = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.96, 10), chromeMat);
			exhaust.position.set(sx, 1.56, -0.44);
			bodyGroup.add(exhaust);
		}
		wheelRadius = 0.56;
		spkmodAddWheelPair(THREE, bodyGroup, 0.96, wheelRadius, 0.88, wheelRadius, 0.42, tireMat, rimMat, wheels);
		spkmodAddWheelPair(THREE, bodyGroup, 0.96, wheelRadius, -0.88, wheelRadius, 0.42, tireMat, rimMat, wheels);
		seatOffsetY = 1.88;
	} else if (builderName === "miniTank") {
		const treadMat = spkmodVehMat(THREE, 0x1f2937);
		// Armored hull
		const hull = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.54, 2.15), paintMat);
		hull.position.set(0, 0.54, 0);
		bodyGroup.add(hull);

		// Twin armored side treads
		for (const sx of [-0.82, 0.82]) {
			const tread = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.46, 2.28), treadMat);
			tread.position.set(sx, 0.26, 0);
			bodyGroup.add(tread);
		}
		// Road wheels along treads
		wheelRadius = 0.20;
		for (const sz of [-0.74, 0, 0.74]) {
			spkmodAddWheelPair(THREE, bodyGroup, 0.84, wheelRadius, sz, wheelRadius, 0.36, treadMat, rimMat, wheels);
		}

		// Turret & cannon barrel
		const turret = new THREE.Group();
		turret.position.set(0, 0.94, -0.05);
		const turretDome = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.66, 0.42, 12), paintMat);
		turret.add(turretDome);
		const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 1.48, 12), darkMat);
		barrel.rotation.x = Math.PI / 2;
		barrel.position.set(0, 0.04, 0.96);
		turret.add(barrel);
		const muzzle = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.16, 12), chromeMat);
		muzzle.rotation.x = Math.PI / 2;
		muzzle.position.set(0, 0.04, 1.66);
		turret.add(muzzle);
		bodyGroup.add(turret);

		seatOffsetY = 1.18;
	} else if (builderName === "ufoSaucer") {
		const saucerSpin = new THREE.Group();
		bodyGroup.add(saucerSpin);

		const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.56, 0.30, 24), paintMat);
		disc.position.set(0, 0.15, 0);
		saucerSpin.add(disc);

		const underDisc = new THREE.Mesh(new THREE.CylinderGeometry(1.56, 0.72, 0.24, 24), chromeMat);
		underDisc.position.set(0, -0.10, 0);
		saucerSpin.add(underDisc);

		// Rotating perimeter glowing alien lights
		const lightColors = [0x22d3ee, 0xf472b6, 0xa3e635, 0xfacc15];
		for (let i = 0; i < 8; i++) {
			const ang = (i / 8) * Math.PI * 2;
			const lMat = new THREE.MeshBasicMaterial({ color: lightColors[i % lightColors.length] });
			const orb = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), lMat);
			orb.position.set(Math.cos(ang) * 1.42, 0.04, Math.sin(ang) * 1.42);
			saucerSpin.add(orb);
		}
		animParts.push({ type: "spinY", node: saucerSpin, speed: 1.6 });

		// Translucent glass cockpit dome
		const dome = new THREE.Mesh(new THREE.SphereGeometry(0.84, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.55), glassMat);
		dome.position.set(0, 0.28, 0);
		bodyGroup.add(dome);

		// Glowing tractor beam ring underneath
		const beamMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.42, depthWrite: false, side: THREE.DoubleSide });
		const beamRing = new THREE.Mesh(new THREE.RingGeometry(0.45, 0.78, 20), beamMat);
		beamRing.rotation.x = Math.PI / 2;
		beamRing.position.set(0, -0.34, 0);
		bodyGroup.add(beamRing);
		animParts.push({ type: "pulseScale", node: beamRing, speed: 4.5, amp: 0.18 });

		hoverY = 0.62;
		hoverAmp = 0.14;
		seatOffsetY = 0.82;
	} else if (builderName === "nimbusCloud") {
		const cloudMat = spkmodVehMat(THREE, 0xfde047, { emissive: 0xf59e0b, emissiveIntensity: 0.28 });
		const puffs = [
			[0, 0.10, 0.08, 0.56],
			[-0.48, 0.04, 0.02, 0.44],
			[0.48, 0.04, 0.02, 0.44],
			[0, 0.08, 0.58, 0.42],
			[-0.36, 0.02, -0.44, 0.40],
			[0.36, 0.02, -0.44, 0.40],
			[0, 0.00, -0.82, 0.34],
			[0, -0.02, -1.16, 0.24]
		];
		for (const [px, py, pz, pr] of puffs) {
			const puff = new THREE.Mesh(new THREE.SphereGeometry(pr, 14, 12), cloudMat);
			puff.scale.set(1.15, 0.72, 1.15);
			puff.position.set(px, py, pz);
			bodyGroup.add(puff);
		}
		hoverY = 0.48;
		hoverAmp = 0.14;
		seatOffsetY = 0.82;
	} else {
		const ext = spkmodBuildExtendedProceduralVehicle(THREE, builderName, colorHex, root, bodyGroup, {
			tireMat, rimMat, paintMat, chromeMat, glassMat, darkMat, headLightMat, tailLightMat
		}, wheels, animParts);
		if (ext) {
			if (ext.seatOffsetY !== undefined) seatOffsetY = ext.seatOffsetY;
			if (ext.wheelRadius !== undefined) wheelRadius = ext.wheelRadius;
			if (ext.hoverY !== undefined) hoverY = ext.hoverY;
			if (ext.hoverAmp !== undefined) hoverAmp = ext.hoverAmp;
			extra = Object.assign(extra, ext.extra || {});
		}
	}

	return Object.assign({
		root,
		bodyGroup,
		wheels,
		wheelRadius,
		seatOffsetY,
		hoverY,
		hoverAmp,
		animParts
	}, extra);
}

function spkmodAttachStealthRig(THREE, root, alertY = 1.92) {
	const shoeMat = spkmodVehMat(THREE, 0x3b2a22);
	const leftFoot = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 8), shoeMat);
	leftFoot.scale.set(0.95, 0.65, 1.35);
	leftFoot.position.set(-0.22, 0.08, 0.08);
	leftFoot.visible = false;
	root.add(leftFoot);

	const rightFoot = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 8), shoeMat);
	rightFoot.scale.set(0.95, 0.65, 1.35);
	rightFoot.position.set(0.22, 0.08, -0.08);
	rightFoot.visible = false;
	root.add(rightFoot);

	const alertTex = spkmodGetAlertSpriteTexture(THREE, "!");
	const alertMat = new THREE.SpriteMaterial({ map: alertTex, transparent: true, depthTest: false, depthWrite: false });
	const alertSprite = new THREE.Sprite(alertMat);
	alertSprite.name = "spkmod_vehicle_alert_sprite";
	alertSprite.userData = Object.assign(alertSprite.userData || {}, { spkmodVehicleAlert: true, spkmodSkipNametagClear: true });
	alertSprite.renderOrder = 999;
	alertSprite.position.set(0, alertY, 0);
	alertSprite.scale.set(0.75, 0.75, 1);
	alertSprite.visible = false;
	root.add(alertSprite);
	return { isMgsBox: true, leftFoot, rightFoot, alertSprite, alertBaseY: alertY };
}

function spkmodBuildExtendedProceduralVehicle(THREE, builderName, colorHex, root, bodyGroup, mats, wheels, animParts) {
	const { tireMat, rimMat, paintMat, chromeMat, glassMat, darkMat, headLightMat, tailLightMat } = mats;
	const put = (parent, geo, mat, pos = null, rot = null, scale = null) => {
		const m = new THREE.Mesh(geo, mat);
		if (pos) m.position.set(pos[0], pos[1], pos[2]);
		if (rot) m.rotation.set(rot[0], rot[1], rot[2]);
		if (scale) m.scale.set(scale[0], scale[1], scale[2]);
		parent.add(m);
		return m;
	};

	// --- 7 NEW STEALTH / PLAYER-HIDING PROPS ---
	if (builderName === "stealthBush") {
		const grn1 = spkmodVehMat(THREE, 0x16a34a), grn2 = spkmodVehMat(THREE, 0x22c55e), berry = spkmodVehMat(THREE, 0xef4444);
		const puffs = [[0, 0.62, 0, 0.68], [-0.46, 0.48, 0.18, 0.48], [0.46, 0.48, 0.18, 0.48], [-0.36, 0.50, -0.34, 0.48], [0.36, 0.50, -0.34, 0.48], [0, 0.96, 0, 0.46], [0, 0.46, 0.46, 0.44]];
		puffs.forEach(([x, y, z, r], i) => put(bodyGroup, new THREE.SphereGeometry(r, 12, 10), i % 2 ? grn2 : grn1, [x, y, z]));
		for (const [x, y, z] of [[-0.25, 0.78, 0.56], [0.34, 0.62, 0.48], [0.08, 1.02, 0.34], [-0.48, 0.62, 0.25]]) {
			put(bodyGroup, new THREE.SphereGeometry(0.06, 8, 8), berry, [x, y, z]);
		}
		return { seatOffsetY: 0, extra: spkmodAttachStealthRig(THREE, root, 1.98) };
	} else if (builderName === "stealthBarrel") {
		const wood = spkmodVehMat(THREE, 0x92400e), band = spkmodVehMat(THREE, 0x334155);
		put(bodyGroup, new THREE.CylinderGeometry(0.56, 0.56, 1.24, 18), wood, [0, 0.62, 0]);
		put(bodyGroup, new THREE.SphereGeometry(0.62, 18, 12), wood, [0, 0.62, 0], null, [1, 1.04, 1]);
		for (const y of [0.22, 0.62, 1.02]) {
			put(bodyGroup, new THREE.TorusGeometry(y === 0.62 ? 0.62 : 0.57, 0.04, 8, 22), band, [0, y, 0], [Math.PI / 2, 0, 0]);
		}
		return { seatOffsetY: 0, extra: spkmodAttachStealthRig(THREE, root, 1.92) };
	} else if (builderName === "stealthTrashcan") {
		const bin = spkmodVehMat(THREE, 0x94a3b8), rib = spkmodVehMat(THREE, 0x64748b);
		put(bodyGroup, new THREE.CylinderGeometry(0.58, 0.50, 1.18, 18), bin, [0, 0.59, 0]);
		for (const y of [0.26, 0.58, 0.90]) put(bodyGroup, new THREE.TorusGeometry(0.53 + y * 0.05, 0.03, 6, 20), rib, [0, y, 0], [Math.PI / 2, 0, 0]);
		const lid = new THREE.Group();
		lid.position.set(0, 1.20, 0);
		put(lid, new THREE.CylinderGeometry(0.62, 0.62, 0.09, 18), bin);
		put(lid, new THREE.TorusGeometry(0.12, 0.03, 8, 12, Math.PI), rib, [0, 0.05, 0]);
		bodyGroup.add(lid);
		animParts.push({ type: "lidBounce", node: lid, baseY: 1.20 });
		return { seatOffsetY: 0, extra: spkmodAttachStealthRig(THREE, root, 2.02) };
	} else if (builderName === "stealthSnowman") {
		const snow = spkmodVehMat(THREE, 0xf8fafc), scarf = spkmodVehMat(THREE, 0xef4444), carrot = spkmodVehMat(THREE, 0xf97316);
		put(bodyGroup, new THREE.SphereGeometry(0.58, 16, 14), snow, [0, 0.50, 0]);
		put(bodyGroup, new THREE.SphereGeometry(0.44, 14, 12), snow, [0, 1.12, 0]);
		put(bodyGroup, new THREE.SphereGeometry(0.32, 14, 12), snow, [0, 1.62, 0]);
		put(bodyGroup, new THREE.TorusGeometry(0.32, 0.065, 8, 18), scarf, [0, 1.38, 0], [Math.PI / 2, 0, 0]);
		put(bodyGroup, new THREE.ConeGeometry(0.06, 0.30, 10), carrot, [0, 1.62, 0.38], [Math.PI / 2, 0, 0]);
		for (const s of [-0.11, 0.11]) put(bodyGroup, new THREE.SphereGeometry(0.045, 8, 8), darkMat, [s, 1.70, 0.27]);
		put(bodyGroup, new THREE.CylinderGeometry(0.24, 0.24, 0.34, 14), darkMat, [0, 2.04, 0]);
		put(bodyGroup, new THREE.CylinderGeometry(0.38, 0.38, 0.05, 16), darkMat, [0, 1.88, 0]);
		return { seatOffsetY: 0, extra: Object.assign(spkmodAttachStealthRig(THREE, root, 2.55), { hopAmp: 0.16 }) };
	} else if (builderName === "stealthGift") {
		const rib = spkmodVehMat(THREE, 0xfacc15);
		put(bodyGroup, new THREE.BoxGeometry(1.18, 1.22, 1.18), paintMat, [0, 0.61, 0]);
		put(bodyGroup, new THREE.BoxGeometry(1.24, 0.20, 1.24), paintMat, [0, 1.16, 0]);
		put(bodyGroup, new THREE.BoxGeometry(0.20, 1.28, 1.26), rib, [0, 0.64, 0]);
		put(bodyGroup, new THREE.BoxGeometry(1.26, 1.28, 0.20), rib, [0, 0.64, 0]);
		for (const s of [-1, 1]) put(bodyGroup, new THREE.TorusGeometry(0.22, 0.07, 8, 14), rib, [s * 0.20, 1.38, 0], [0, 0, s * 0.4]);
		return { seatOffsetY: 0, extra: spkmodAttachStealthRig(THREE, root, 2.05) };
	} else if (builderName === "stealthMoai") {
		const stone = spkmodVehMat(THREE, 0x78716c), shade = spkmodVehMat(THREE, 0x57534e);
		// Iconic Easter Island Moai stone head!
		put(bodyGroup, new THREE.BoxGeometry(1.06, 1.62, 1.04), stone, [0, 0.81, 0]);
		put(bodyGroup, new THREE.BoxGeometry(1.16, 0.26, 0.36), stone, [0, 1.38, 0.42]); // heavy brow ridge
		put(bodyGroup, new THREE.BoxGeometry(0.28, 0.64, 0.36), stone, [0, 0.96, 0.56], [-0.15, 0, 0]); // long Moai nose
		for (const s of [-1, 1]) {
			put(bodyGroup, new THREE.BoxGeometry(0.26, 0.18, 0.12), shade, [s * 0.28, 1.22, 0.48]); // deep eye sockets
			put(bodyGroup, new THREE.BoxGeometry(0.14, 0.52, 0.24), stone, [s * 0.58, 0.88, -0.02]); // tall stone ears
		}
		put(bodyGroup, new THREE.BoxGeometry(0.56, 0.12, 0.18), shade, [0, 0.46, 0.52]); // stoic mouth
		return { seatOffsetY: 0, extra: spkmodAttachStealthRig(THREE, root, 2.15) };
	} else if (builderName === "stealthCone") {
		const org = spkmodVehMat(THREE, 0xf97316), wht = spkmodVehMat(THREE, 0xf8fafc);
		put(bodyGroup, new THREE.BoxGeometry(1.36, 0.14, 1.36), org, [0, 0.07, 0]);
		put(bodyGroup, new THREE.ConeGeometry(0.64, 1.72, 20), org, [0, 0.98, 0]);
		put(bodyGroup, new THREE.CylinderGeometry(0.28, 0.40, 0.28, 20), wht, [0, 1.02, 0]);
		put(bodyGroup, new THREE.CylinderGeometry(0.12, 0.20, 0.20, 20), wht, [0, 1.44, 0]);
		return { seatOffsetY: 0, extra: spkmodAttachStealthRig(THREE, root, 2.25) };
	}

	// --- 11 RIDICULOUS & MEME RIDES ---
	if (builderName === "giantRoomba") {
		const discGrp = new THREE.Group();
		bodyGroup.add(discGrp);
		put(discGrp, new THREE.CylinderGeometry(1.06, 1.12, 0.28, 28), darkMat, [0, 0.16, 0]);
		put(discGrp, new THREE.CylinderGeometry(0.92, 0.92, 0.05, 24), paintMat, [0, 0.31, 0]);
		put(discGrp, new THREE.CylinderGeometry(0.18, 0.18, 0.08, 16), spkmodVehMat(THREE, 0x22c55e, { emissive: 0x4ade80, emissiveIntensity: 0.9 }), [0, 0.33, 0.45]);
		put(discGrp, new THREE.TorusGeometry(1.10, 0.06, 8, 28, Math.PI), chromeMat, [0, 0.14, 0], [Math.PI / 2, 0, 0]);
		for (const s of [-1, 1]) {
			const brush = new THREE.Group();
			brush.position.set(s * 0.85, 0.06, 0.68);
			for (let k = 0; k < 3; k++) put(brush, new THREE.BoxGeometry(0.42, 0.03, 0.04), headLightMat, null, [0, (k / 3) * Math.PI, 0]);
			discGrp.add(brush);
			animParts.push({ type: "spinY", node: brush, speed: s * 9.0 });
		}
		animParts.push({ type: "spinMoveY", node: discGrp, speed: 2.2 });
		return { seatOffsetY: 0.46 };
	} else if (builderName === "swivelChair") {
		const spinTop = new THREE.Group();
		bodyGroup.add(spinTop);
		put(bodyGroup, new THREE.CylinderGeometry(0.09, 0.09, 0.52, 10), chromeMat, [0, 0.32, 0]);
		for (let i = 0; i < 5; i++) {
			const a = (i / 5) * Math.PI * 2;
			put(bodyGroup, new THREE.BoxGeometry(0.11, 0.08, 0.82), darkMat, [Math.sin(a) * 0.40, 0.14, Math.cos(a) * 0.40], [0, a, 0]);
			put(bodyGroup, new THREE.SphereGeometry(0.09, 8, 8), tireMat, [Math.sin(a) * 0.74, 0.09, Math.cos(a) * 0.74]);
		}
		put(spinTop, new THREE.BoxGeometry(1.32, 0.18, 1.24), paintMat, [0, 0.62, -0.06]);
		put(spinTop, new THREE.BoxGeometry(1.28, 1.38, 0.18), paintMat, [0, 1.34, -0.70]);
		for (const s of [-1, 1]) {
			put(spinTop, new THREE.BoxGeometry(0.08, 0.34, 0.10), darkMat, [s * 0.68, 0.82, -0.10]);
			put(spinTop, new THREE.BoxGeometry(0.14, 0.09, 0.86), darkMat, [s * 0.68, 0.98, -0.04]);
		}
		animParts.push({ type: "spinMoveY", node: spinTop, speed: 6.5 });
		return { seatOffsetY: 0.72 };
	} else if (builderName === "goldenToilet") {
		const gld = spkmodVehMat(THREE, 0xfacc15, { emissive: 0xd97706, emissiveIntensity: 0.25 }), wht = spkmodVehMat(THREE, 0xfef9c3);
		put(bodyGroup, new THREE.CylinderGeometry(0.46, 0.34, 0.50, 16), gld, [0, 0.38, 0.10]);
		put(bodyGroup, new THREE.TorusGeometry(0.42, 0.10, 10, 20), wht, [0, 0.64, 0.10], [Math.PI / 2, 0, 0]);
		put(bodyGroup, new THREE.BoxGeometry(0.84, 0.92, 0.36), gld, [0, 0.98, -0.44]);
		put(bodyGroup, new THREE.BoxGeometry(0.92, 0.10, 0.42), gld, [0, 1.46, -0.44]);
		put(bodyGroup, new THREE.BoxGeometry(0.22, 0.05, 0.06), chromeMat, [0.50, 1.28, -0.32]);
		spkmodAddWheelPair(THREE, bodyGroup, 0.42, 0.14, 0.34, 0.14, 0.10, tireMat, gld, wheels);
		spkmodAddWheelPair(THREE, bodyGroup, 0.42, 0.14, -0.46, 0.14, 0.10, tireMat, gld, wheels);
		return { seatOffsetY: 0.86, wheelRadius: 0.14 };
	} else if (builderName === "bubbleBathtub") {
		const tub = spkmodVehMat(THREE, 0xf8fafc), bub = spkmodVehMat(THREE, 0xbae6fd, { transparent: true, opacity: 0.78 });
		put(bodyGroup, new THREE.BoxGeometry(1.18, 0.64, 1.98), tub, [0, 0.56, 0]);
		put(bodyGroup, new THREE.TorusGeometry(0.68, 0.10, 10, 22), tub, [0, 0.88, 0], [Math.PI / 2, 0, 0], [0.9, 1.45, 1]);
		for (let i = 0; i < 10; i++) {
			const a = (i / 10) * Math.PI * 2;
			put(bodyGroup, new THREE.SphereGeometry(0.18 + (i % 3) * 0.06, 10, 8), bub, [Math.cos(a) * 0.44, 0.92 + (i % 2) * 0.12, Math.sin(a) * 0.78]);
		}
		put(bodyGroup, new THREE.SphereGeometry(0.16, 10, 8), spkmodVehMat(THREE, 0xfacc15), [0.38, 1.04, 0.86]);
		spkmodAddWheelPair(THREE, bodyGroup, 0.56, 0.18, 0.72, 0.18, 0.12, tireMat, spkmodVehMat(THREE, 0xfacc15), wheels);
		spkmodAddWheelPair(THREE, bodyGroup, 0.56, 0.18, -0.72, 0.18, 0.12, tireMat, spkmodVehMat(THREE, 0xfacc15), wheels);
		return { seatOffsetY: 0.88, wheelRadius: 0.18 };
	} else if (builderName === "hotdogMobile") {
		const bun = spkmodVehMat(THREE, 0xeab308), dog = spkmodVehMat(THREE, 0xb91c1c), mus = spkmodVehMat(THREE, 0xfef08a);
		put(bodyGroup, new THREE.CylinderGeometry(0.56, 0.56, 2.35, 16), bun, [0, 0.64, 0], [Math.PI / 2, 0, 0], [1.18, 1, 0.88]);
		put(bodyGroup, new THREE.CylinderGeometry(0.36, 0.36, 2.75, 16), dog, [0, 0.90, 0], [Math.PI / 2, 0, 0]);
		for (const sz of [-1.38, 1.38]) put(bodyGroup, new THREE.SphereGeometry(0.36, 12, 10), dog, [0, 0.90, sz]);
		for (let i = -4; i <= 4; i++) put(bodyGroup, new THREE.SphereGeometry(0.085, 8, 8), mus, [Math.sin(i * 1.1) * 0.14, 1.24, i * 0.28]);
		spkmodAddWheelPair(THREE, bodyGroup, 0.72, 0.30, 0.82, 0.30, 0.22, tireMat, rimMat, wheels);
		spkmodAddWheelPair(THREE, bodyGroup, 0.72, 0.30, -0.82, 0.30, 0.22, tireMat, rimMat, wheels);
		return { seatOffsetY: 1.26, wheelRadius: 0.30 };
	} else if (builderName === "bananaCar") {
		const yel = spkmodVehMat(THREE, 0xfacc15), brn = spkmodVehMat(THREE, 0x78350f);
		put(bodyGroup, new THREE.CylinderGeometry(0.46, 0.46, 2.15, 16), yel, [0, 0.58, 0], [Math.PI / 2, 0, 0]);
		put(bodyGroup, new THREE.ConeGeometry(0.46, 0.88, 14), yel, [0, 0.78, 1.44], [1.12, 0, 0]);
		put(bodyGroup, new THREE.ConeGeometry(0.46, 0.92, 14), yel, [0, 0.84, -1.44], [-1.12, 0, 0]);
		put(bodyGroup, new THREE.CylinderGeometry(0.08, 0.12, 0.26, 8), brn, [0, 1.12, -1.86], [-0.8, 0, 0]);
		spkmodAddWheelPair(THREE, bodyGroup, 0.64, 0.28, 0.76, 0.28, 0.20, tireMat, rimMat, wheels);
		spkmodAddWheelPair(THREE, bodyGroup, 0.64, 0.28, -0.76, 0.28, 0.20, tireMat, rimMat, wheels);
		return { seatOffsetY: 1.02, wheelRadius: 0.28 };
	} else if (builderName === "flyingBed") {
		const frame = spkmodVehMat(THREE, 0x92400e), sheet = spkmodVehMat(THREE, 0xf8fafc);
		put(bodyGroup, new THREE.BoxGeometry(1.56, 0.22, 2.30), frame, [0, 0.12, 0]);
		put(bodyGroup, new THREE.BoxGeometry(1.48, 0.32, 2.18), sheet, [0, 0.36, 0]);
		put(bodyGroup, new THREE.BoxGeometry(1.52, 0.34, 1.44), paintMat, [0, 0.38, -0.34]);
		put(bodyGroup, new THREE.BoxGeometry(1.56, 0.96, 0.14), frame, [0, 0.64, -1.14]);
		for (const sx of [-0.36, 0.36]) put(bodyGroup, new THREE.BoxGeometry(0.56, 0.18, 0.40), sheet, [sx, 0.58, -0.82]);
		return { seatOffsetY: 0.76, hoverY: 0.48, hoverAmp: 0.14 };
	} else if (builderName === "watermelonBoat") {
		const grn = spkmodVehMat(THREE, 0x16a34a), pith = spkmodVehMat(THREE, 0xecfccb), red = spkmodVehMat(THREE, 0xf43f5e);
		// Upright curved watermelon slice pointing front-to-back (+Z to -Z), curved green rind resting on ground!
		put(bodyGroup, new THREE.CylinderGeometry(1.04, 1.04, 0.74, 22, 1, false, 0, Math.PI), grn, [0, 1.04, 0], [0, 0, -Math.PI / 2]);
		put(bodyGroup, new THREE.CylinderGeometry(0.96, 0.96, 0.77, 22, 1, false, 0, Math.PI), pith, [0, 1.04, 0], [0, 0, -Math.PI / 2]);
		put(bodyGroup, new THREE.CylinderGeometry(0.91, 0.91, 0.80, 22, 1, false, 0, Math.PI), red, [0, 1.04, 0], [0, 0, -Math.PI / 2]);
		// Solid flat red top deck & green rind lips
		put(bodyGroup, new THREE.BoxGeometry(0.76, 0.05, 1.82), red, [0, 1.03, 0]);
		put(bodyGroup, new THREE.BoxGeometry(0.74, 0.05, 2.08), grn, [0, 1.02, 0]);
		// Watermelon seeds cleanly embedded on both flat vertical red sides!
		for (const [y, z] of [[0.84, 0.46], [0.84, -0.46], [0.54, 0], [0.68, 0.34], [0.68, -0.34], [0.90, 0]]) {
			put(bodyGroup, new THREE.SphereGeometry(0.055, 8, 6), darkMat, [0.41, y, z], null, [0.45, 1.25, 0.85]);
			put(bodyGroup, new THREE.SphereGeometry(0.055, 8, 6), darkMat, [-0.41, y, z], null, [0.45, 1.25, 0.85]);
		}
		return { seatOffsetY: 0.92, extra: { waddleAmp: 0.08 } };
	} else if (builderName === "burgerMobile") {
		const bun = spkmodVehMat(THREE, 0xeab308), meat = spkmodVehMat(THREE, 0x7c2d12), chz = spkmodVehMat(THREE, 0xfde047), letM = spkmodVehMat(THREE, 0x22c55e), pkl = spkmodVehMat(THREE, 0x15803d);
		put(bodyGroup, new THREE.CylinderGeometry(0.98, 0.94, 0.32, 20), bun, [0, 0.44, 0]);
		put(bodyGroup, new THREE.CylinderGeometry(1.04, 1.04, 0.24, 20), meat, [0, 0.70, 0]);
		put(bodyGroup, new THREE.BoxGeometry(1.62, 0.08, 1.62), chz, [0, 0.84, 0], [0, Math.PI / 4, 0]);
		put(bodyGroup, new THREE.CylinderGeometry(1.08, 1.08, 0.12, 16), letM, [0, 0.92, 0]);
		put(bodyGroup, new THREE.SphereGeometry(0.98, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.48), bun, [0, 0.96, 0], null, [1, 0.65, 1]);
		spkmodAddWheelPair(THREE, bodyGroup, 0.96, 0.34, 0.64, 0.34, 0.22, pkl, spkmodVehMat(THREE, 0x86efac), wheels);
		spkmodAddWheelPair(THREE, bodyGroup, 0.96, 0.34, -0.64, 0.34, 0.22, pkl, spkmodVehMat(THREE, 0x86efac), wheels);
		return { seatOffsetY: 1.56, wheelRadius: 0.34 };
	} else if (builderName === "sneakerCar") {
		const sole = spkmodVehMat(THREE, 0xf8fafc);
		put(bodyGroup, new THREE.BoxGeometry(1.24, 0.26, 2.52), sole, [0, 0.36, 0]);
		put(bodyGroup, new THREE.BoxGeometry(1.16, 0.56, 2.28), paintMat, [0, 0.76, -0.06]);
		put(bodyGroup, new THREE.BoxGeometry(1.14, 0.58, 1.04), paintMat, [0, 1.24, -0.64]);
		put(bodyGroup, new THREE.SphereGeometry(0.58, 14, 10), sole, [0, 0.64, 1.06], null, [1.0, 0.62, 0.9]);
		for (let i = 0; i < 4; i++) put(bodyGroup, new THREE.BoxGeometry(0.76, 0.06, 0.10), sole, [0, 1.08 + i * 0.08, 0.66 - i * 0.22]);
		spkmodAddWheelPair(THREE, bodyGroup, 0.66, 0.24, 0.80, 0.24, 0.18, tireMat, rimMat, wheels);
		spkmodAddWheelPair(THREE, bodyGroup, 0.66, 0.24, -0.80, 0.24, 0.18, tireMat, rimMat, wheels);
		return { seatOffsetY: 1.28, wheelRadius: 0.24 };
	} else if (builderName === "grandPiano") {
		const blk = spkmodVehMat(THREE, 0x0f172a), keyW = spkmodVehMat(THREE, 0xf8fafc);
		put(bodyGroup, new THREE.BoxGeometry(1.64, 0.54, 1.98), blk, [0, 0.82, 0]);
		put(bodyGroup, new THREE.BoxGeometry(1.42, 0.12, 0.42), keyW, [0, 0.72, 1.04]);
		// Open angled grand piano lid + support prop stick
		put(bodyGroup, new THREE.BoxGeometry(1.58, 0.07, 1.88), blk, [-0.14, 1.44, -0.04], [0, 0, 0.42]);
		put(bodyGroup, new THREE.CylinderGeometry(0.03, 0.03, 0.88, 8), spkmodVehMat(THREE, 0xfacc15), [0.56, 1.28, 0.34], [0, 0, -0.22]);
		for (const [x, z] of [[-0.66, 0.78], [0.66, 0.78], [0, -0.80]]) put(bodyGroup, new THREE.CylinderGeometry(0.08, 0.06, 0.56, 10), blk, [x, 0.32, z]);
		spkmodAddWheelPair(THREE, bodyGroup, 0.66, 0.14, 0.78, 0.14, 0.10, tireMat, spkmodVehMat(THREE, 0xfacc15), wheels);
		spkmodAddWheelPair(THREE, bodyGroup, 0.42, 0.14, -0.80, 0.14, 0.10, tireMat, spkmodVehMat(THREE, 0xfacc15), wheels);
		return { seatOffsetY: 1.26, wheelRadius: 0.14 };
	}

	// --- 8 STREET, WORK & UTILITY VEHICLES ---
	if (builderName === "farmTractor") {
		put(bodyGroup, new THREE.BoxGeometry(0.96, 0.62, 1.44), paintMat, [0, 0.78, 0.52]);
		put(bodyGroup, new THREE.BoxGeometry(1.16, 0.92, 1.02), paintMat, [0, 1.18, -0.56]);
		put(bodyGroup, new THREE.BoxGeometry(1.26, 0.10, 1.14), paintMat, [0, 1.66, -0.56]);
		put(bodyGroup, new THREE.CylinderGeometry(0.08, 0.10, 0.92, 10), darkMat, [0.36, 1.42, 0.86]);
		spkmodAddWheelPair(THREE, bodyGroup, 0.62, 0.32, 0.98, 0.32, 0.22, tireMat, spkmodVehMat(THREE, 0xfacc15), wheels);
		spkmodAddWheelPair(THREE, bodyGroup, 0.76, 0.58, -0.58, 0.58, 0.34, tireMat, spkmodVehMat(THREE, 0xfacc15), wheels);
		return { seatOffsetY: 1.66, wheelRadius: 0.45, extra: { chugAmp: 0.045 } };
	} else if (builderName === "miniForklift") {
		const crate = spkmodVehMat(THREE, 0xc49a6c), amber = new THREE.MeshBasicMaterial({ color: 0xf59e0b });
		put(bodyGroup, new THREE.BoxGeometry(1.24, 0.62, 1.68), paintMat, [0, 0.56, -0.14]);
		for (const [x, z] of [[-0.56, 0.56], [0.56, 0.56], [-0.56, -0.82], [0.56, -0.82]]) {
			put(bodyGroup, new THREE.CylinderGeometry(0.05, 0.05, 1.18, 8), darkMat, [x, 1.34, z]);
		}
		put(bodyGroup, new THREE.BoxGeometry(1.24, 0.08, 1.46), darkMat, [0, 1.92, -0.14]);
		const beacon = put(bodyGroup, new THREE.CylinderGeometry(0.10, 0.12, 0.16, 10), amber, [0, 2.04, -0.14]);
		animParts.push({ type: "pulseScale", node: beacon, speed: 9.0, amp: 0.22 });
		// Front mast, twin forks & cute cargo crate
		for (const sx of [-0.36, 0.36]) {
			put(bodyGroup, new THREE.BoxGeometry(0.10, 1.56, 0.12), darkMat, [sx, 0.96, 0.82]);
			put(bodyGroup, new THREE.BoxGeometry(0.12, 0.07, 1.06), chromeMat, [sx, 0.28, 1.38]);
		}
		put(bodyGroup, new THREE.BoxGeometry(0.86, 0.68, 0.76), crate, [0, 0.66, 1.42]);
		spkmodAddWheelPair(THREE, bodyGroup, 0.66, 0.28, 0.46, 0.28, 0.20, tireMat, rimMat, wheels);
		spkmodAddWheelPair(THREE, bodyGroup, 0.62, 0.24, -0.68, 0.24, 0.18, tireMat, rimMat, wheels);
		return { seatOffsetY: 1.96, wheelRadius: 0.26 };
	} else if (builderName === "fireEngine") {
		const red = spkmodVehMat(THREE, 0xdc2626), redL = new THREE.MeshBasicMaterial({ color: 0xff2233 }), whtL = new THREE.MeshBasicMaterial({ color: 0xffffff });
		put(bodyGroup, new THREE.BoxGeometry(1.56, 1.12, 3.05), red, [0, 0.92, 0]);
		put(bodyGroup, new THREE.BoxGeometry(1.48, 0.48, 0.88), glassMat, [0, 1.24, 1.02]);
		// Roof extendable silver ladder
		for (const sx of [-0.26, 0.26]) put(bodyGroup, new THREE.BoxGeometry(0.08, 0.10, 2.30), chromeMat, [sx, 1.58, -0.26]);
		for (let i = -4; i <= 4; i++) put(bodyGroup, new THREE.BoxGeometry(0.56, 0.06, 0.06), chromeMat, [0, 1.58, -0.26 + i * 0.24]);
		const l1 = put(bodyGroup, new THREE.BoxGeometry(0.36, 0.18, 0.20), redL, [-0.30, 1.58, 1.22]);
		const l2 = put(bodyGroup, new THREE.BoxGeometry(0.36, 0.18, 0.20), whtL, [0.30, 1.58, 1.22]);
		animParts.push({ type: "siren", red: l1, blue: l2 });
		spkmodAddWheelPair(THREE, bodyGroup, 0.80, 0.36, 0.96, 0.36, 0.24, tireMat, rimMat, wheels);
		spkmodAddWheelPair(THREE, bodyGroup, 0.80, 0.36, -0.96, 0.36, 0.24, tireMat, rimMat, wheels);
		return { seatOffsetY: 1.72, wheelRadius: 0.36 };
	} else if (builderName === "ambulance") {
		const wht = spkmodVehMat(THREE, 0xf8fafc), red = spkmodVehMat(THREE, 0xef4444);
		put(bodyGroup, new THREE.BoxGeometry(1.54, 1.18, 2.68), wht, [0, 0.92, 0]);
		put(bodyGroup, new THREE.BoxGeometry(1.58, 0.22, 2.70), red, [0, 0.68, 0]);
		put(bodyGroup, new THREE.BoxGeometry(1.44, 0.46, 0.78), glassMat, [0, 1.22, 0.96]);
		for (const s of [-1, 1]) {
			put(bodyGroup, new THREE.BoxGeometry(0.04, 0.42, 0.14), red, [s * 0.78, 1.14, -0.34]);
			put(bodyGroup, new THREE.BoxGeometry(0.04, 0.14, 0.42), red, [s * 0.78, 1.14, -0.34]);
		}
		const r1 = put(bodyGroup, new THREE.BoxGeometry(0.34, 0.18, 0.20), new THREE.MeshBasicMaterial({ color: 0xff2233 }), [-0.28, 1.60, 0.92]);
		const b1 = put(bodyGroup, new THREE.BoxGeometry(0.34, 0.18, 0.20), new THREE.MeshBasicMaterial({ color: 0x38bdf8 }), [0.28, 1.60, 0.92]);
		animParts.push({ type: "siren", red: r1, blue: b1 });
		spkmodAddWheelPair(THREE, bodyGroup, 0.78, 0.34, 0.82, 0.34, 0.22, tireMat, rimMat, wheels);
		spkmodAddWheelPair(THREE, bodyGroup, 0.78, 0.34, -0.82, 0.34, 0.22, tireMat, rimMat, wheels);
		return { seatOffsetY: 1.66, wheelRadius: 0.34 };
	} else if (builderName === "iceCreamTruck") {
		const wht = spkmodVehMat(THREE, 0xfefce8), coneM = spkmodVehMat(THREE, 0xd97706), pnk = spkmodVehMat(THREE, 0xf9a8d4);
		put(bodyGroup, new THREE.BoxGeometry(1.54, 1.18, 2.66), wht, [0, 0.92, 0]);
		put(bodyGroup, new THREE.BoxGeometry(1.58, 0.34, 2.68), paintMat, [0, 0.62, 0]);
		put(bodyGroup, new THREE.BoxGeometry(1.44, 0.44, 0.78), glassMat, [0, 1.22, 0.94]);
		// Giant spinning roof ice cream cone!
		const roofCone = new THREE.Group();
		roofCone.position.set(0, 1.62, -0.20);
		put(roofCone, new THREE.ConeGeometry(0.28, 0.64, 14), coneM, [0, 0.32, 0], [Math.PI, 0, 0]);
		put(roofCone, new THREE.SphereGeometry(0.34, 14, 12), pnk, [0, 0.68, 0]);
		put(roofCone, new THREE.SphereGeometry(0.10, 8, 8), tailLightMat, [0, 1.02, 0]);
		bodyGroup.add(roofCone);
		animParts.push({ type: "spinY", node: roofCone, speed: 2.2 });
		spkmodAddWheelPair(THREE, bodyGroup, 0.78, 0.34, 0.82, 0.34, 0.22, tireMat, rimMat, wheels);
		spkmodAddWheelPair(THREE, bodyGroup, 0.78, 0.34, -0.82, 0.34, 0.22, tireMat, rimMat, wheels);
		return { seatOffsetY: 1.64, wheelRadius: 0.34 };
	} else if (builderName === "schoolBus") {
		const busY = spkmodVehMat(THREE, 0xeab308), stopR = spkmodVehMat(THREE, 0xdc2626);
		put(bodyGroup, new THREE.BoxGeometry(1.58, 1.22, 3.02), busY, [0, 0.94, 0]);
		put(bodyGroup, new THREE.BoxGeometry(1.62, 0.14, 3.04), darkMat, [0, 0.76, 0]);
		put(bodyGroup, new THREE.BoxGeometry(1.62, 0.44, 2.54), glassMat, [0, 1.24, 0.04]);
		put(bodyGroup, new THREE.CylinderGeometry(0.22, 0.22, 0.04, 8), stopR, [-0.94, 1.10, 0.88], [0, 0, Math.PI / 2]);
		const a1 = put(bodyGroup, new THREE.SphereGeometry(0.11, 8, 8), headLightMat, [-0.46, 1.56, 1.50]);
		const a2 = put(bodyGroup, new THREE.SphereGeometry(0.11, 8, 8), headLightMat, [0.46, 1.56, 1.50]);
		animParts.push({ type: "siren", red: a1, blue: a2 });
		spkmodAddWheelPair(THREE, bodyGroup, 0.80, 0.34, 0.96, 0.34, 0.22, tireMat, rimMat, wheels);
		spkmodAddWheelPair(THREE, bodyGroup, 0.80, 0.34, -0.96, 0.34, 0.22, tireMat, rimMat, wheels);
		return { seatOffsetY: 1.72, wheelRadius: 0.34 };
	} else if (builderName === "pennyFarthing") {
		const bigR = 0.82, smR = 0.26;
		const mkCycleWheel = (r, z) => {
			const g = new THREE.Group();
			g.position.set(0, r, z);
			put(g, new THREE.TorusGeometry(r, 0.055, 8, 24), tireMat, null, [0, Math.PI / 2, 0]);
			for (let i = 0; i < 4; i++) put(g, new THREE.CylinderGeometry(0.016, 0.016, r * 1.95, 6), chromeMat, null, [i * Math.PI / 4, 0, 0]);
			bodyGroup.add(g);
			wheels.push(g);
		};
		mkCycleWheel(bigR, 0.46);
		mkCycleWheel(smR, -0.74);
		put(bodyGroup, new THREE.CylinderGeometry(0.04, 0.04, 1.55, 10), paintMat, [0, 0.92, -0.14], [0.85, 0, 0]);
		put(bodyGroup, new THREE.CylinderGeometry(0.036, 0.036, 0.92, 10), chromeMat, [0, 1.66, 0.42], [0, 0, Math.PI / 2]);
		put(bodyGroup, new THREE.BoxGeometry(0.36, 0.10, 0.44), spkmodVehMat(THREE, 0x78350f), [0, 1.58, 0.16]);
		return { seatOffsetY: 1.66, wheelRadius: bigR };
	} else if (builderName === "cyberLightcycle") {
		const neon = spkmodVehMat(THREE, colorHex, { emissive: colorHex, emissiveIntensity: 0.95 });
		put(bodyGroup, new THREE.BoxGeometry(0.68, 0.48, 2.28), darkMat, [0, 0.56, 0]);
		put(bodyGroup, new THREE.BoxGeometry(0.74, 0.10, 2.34), neon, [0, 0.64, 0]);
		put(bodyGroup, new THREE.BoxGeometry(0.56, 0.28, 0.96), glassMat, [0, 0.88, 0.22], [-0.25, 0, 0]);
		for (const sz of [0.88, -0.88]) {
			const w = new THREE.Group();
			w.position.set(0, 0.36, sz);
			put(w, new THREE.TorusGeometry(0.34, 0.09, 10, 22), darkMat, null, [0, Math.PI / 2, 0]);
			put(w, new THREE.TorusGeometry(0.28, 0.045, 8, 22), neon, null, [0, Math.PI / 2, 0]);
			bodyGroup.add(w);
			wheels.push(w);
		}
		return { seatOffsetY: 0.96, wheelRadius: 0.36 };
	}

	// --- 9 FANTASY, ANIMAL & SCI-FI MOUNTS ---
	if (builderName === "magicCarpet") {
		const rug = spkmodVehMat(THREE, 0x7e22ce), border = spkmodVehMat(THREE, 0xfacc15), inner = spkmodVehMat(THREE, 0xe11d48);
		put(bodyGroup, new THREE.BoxGeometry(1.56, 0.07, 2.28), rug, [0, 0, 0]);
		put(bodyGroup, new THREE.BoxGeometry(1.36, 0.08, 2.04), border, [0, 0.005, 0]);
		put(bodyGroup, new THREE.BoxGeometry(1.12, 0.09, 1.74), inner, [0, 0.01, 0]);
		for (const [x, z] of [[-0.78, 1.14], [0.78, 1.14], [-0.78, -1.14], [0.78, -1.14]]) {
			put(bodyGroup, new THREE.ConeGeometry(0.10, 0.28, 6), border, [x, -0.10, z], [Math.PI, 0, 0]);
		}
		return { seatOffsetY: 0.56, hoverY: 0.50, hoverAmp: 0.14 };
	} else if (builderName === "landShark") {
		const shark = spkmodVehMat(THREE, 0x64748b), foam = spkmodVehMat(THREE, 0xbae6fd, { transparent: true, opacity: 0.65, side: THREE.DoubleSide });
		put(bodyGroup, new THREE.ConeGeometry(0.46, 1.24, 4), shark, [0, 0.54, -0.05], [-0.36, 0, 0], [0.32, 1, 1.35]);
		const ring1 = put(bodyGroup, new THREE.RingGeometry(0.46, 0.88, 22), foam, [0, 0.04, 0], [Math.PI / 2, 0, 0]);
		animParts.push({ type: "pulseScale", node: ring1, speed: 6.5, amp: 0.18 });
		return { seatOffsetY: 0.72, extra: { waddleAmp: 0.10 } };
	} else if (builderName === "bouncyFrog") {
		const grn = spkmodVehMat(THREE, 0x22c55e), belly = spkmodVehMat(THREE, 0xbef264), wht = spkmodVehMat(THREE, 0xffffff);
		put(bodyGroup, new THREE.SphereGeometry(0.84, 16, 14), grn, [0, 0.62, 0], null, [1.15, 0.82, 1.25]);
		put(bodyGroup, new THREE.SphereGeometry(0.68, 14, 12), belly, [0, 0.42, 0.20], null, [1.05, 0.65, 1.05]);
		for (const s of [-1, 1]) {
			put(bodyGroup, new THREE.SphereGeometry(0.24, 12, 10), grn, [s * 0.44, 1.18, 0.54]);
			put(bodyGroup, new THREE.SphereGeometry(0.16, 10, 8), wht, [s * 0.44, 1.22, 0.68]);
			put(bodyGroup, new THREE.SphereGeometry(0.08, 8, 8), darkMat, [s * 0.44, 1.22, 0.78]);
			put(bodyGroup, new THREE.SphereGeometry(0.32, 10, 8), grn, [s * 0.82, 0.28, -0.44], null, [0.7, 0.6, 1.3]);
		}
		return { seatOffsetY: 1.18, extra: { hopAmp: 0.28 } };
	} else if (builderName === "jetTurtle") {
		const shell = spkmodVehMat(THREE, 0x15803d), skin = spkmodVehMat(THREE, 0x4ade80), red = spkmodVehMat(THREE, 0xdc2626), flameM = new THREE.MeshBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0.88 });
		put(bodyGroup, new THREE.SphereGeometry(0.92, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.56), shell, [0, 0.34, 0], null, [1.05, 0.85, 1.25]);
		put(bodyGroup, new THREE.SphereGeometry(0.34, 12, 10), skin, [0, 0.56, 1.24]);
		for (const s of [-1, 1]) {
			put(bodyGroup, new THREE.CylinderGeometry(0.16, 0.18, 0.84, 12), red, [s * 0.86, 0.66, -0.20], [Math.PI / 2, 0, 0]);
			const fl = put(bodyGroup, new THREE.ConeGeometry(0.15, 0.62, 10), flameM, [s * 0.86, 0.66, -0.92], [-Math.PI / 2, 0, 0]);
			animParts.push({ type: "flamePulse", node: fl });
		}
		return { seatOffsetY: 1.06, hoverY: 0.34, hoverAmp: 0.10 };
	} else if (builderName === "paperAirplane") {
		const paper = spkmodVehMat(THREE, 0xf8fafc, { side: THREE.DoubleSide }), fold = spkmodVehMat(THREE, 0xe2e8f0, { side: THREE.DoubleSide });
		put(bodyGroup, new THREE.ConeGeometry(1.25, 2.75, 3), paper, [0, 0.08, 0.10], [Math.PI / 2, 0, 0], [1.05, 1, 0.12]);
		put(bodyGroup, new THREE.BoxGeometry(0.06, 0.36, 2.30), fold, [0, -0.10, -0.04]);
		return { seatOffsetY: 0.58, hoverY: 0.52, hoverAmp: 0.14 };
	} else if (builderName === "hotAirBalloon") {
		const wicker = spkmodVehMat(THREE, 0xb45309), strp = spkmodVehMat(THREE, 0xfacc15);
		put(bodyGroup, new THREE.BoxGeometry(1.16, 0.78, 1.16), wicker, [0, 0.40, 0]);
		for (const [x, z] of [[-0.50, 0.50], [0.50, 0.50], [-0.50, -0.50], [0.50, -0.50]]) {
			put(bodyGroup, new THREE.CylinderGeometry(0.025, 0.025, 1.95, 6), chromeMat, [x, 1.62, z]);
		}
		put(bodyGroup, new THREE.SphereGeometry(1.32, 20, 16), paintMat, [0, 3.35, 0], null, [1.0, 1.18, 1.0]);
		put(bodyGroup, new THREE.TorusGeometry(1.30, 0.10, 8, 24), strp, [0, 3.35, 0], [Math.PI / 2, 0, 0]);
		return { seatOffsetY: 0.62, hoverY: 0.44, hoverAmp: 0.18 };
	} else if (builderName === "pirateGalleon") {
		const hull = spkmodVehMat(THREE, 0x78350f), trim = spkmodVehMat(THREE, 0xb45309), sail = spkmodVehMat(THREE, 0xf8fafc), wave = spkmodVehMat(THREE, 0x38bdf8, { transparent: true, opacity: 0.55, side: THREE.DoubleSide });
		// Shifted forward so the mast, billowing sail & flag stand cleanly ahead of the player on the rear deck!
		put(bodyGroup, new THREE.BoxGeometry(1.42, 0.68, 2.75), hull, [0, 0.44, 0.42]);
		put(bodyGroup, new THREE.BoxGeometry(1.46, 0.14, 2.78), trim, [0, 0.78, 0.42]);
		put(bodyGroup, new THREE.ConeGeometry(0.88, 1.02, 4), hull, [0, 0.44, 2.24], [Math.PI / 2, Math.PI / 4, 0]);
		// Forward mast, crossbar, billowing sail & top Jolly Roger flag
		put(bodyGroup, new THREE.CylinderGeometry(0.06, 0.08, 2.55, 10), hull, [0, 1.88, 1.08]);
		put(bodyGroup, new THREE.CylinderGeometry(0.04, 0.04, 1.62, 8), trim, [0, 2.52, 1.16], [0, 0, Math.PI / 2]);
		put(bodyGroup, new THREE.BoxGeometry(1.54, 1.18, 0.08), sail, [0, 1.98, 1.20]);
		put(bodyGroup, new THREE.BoxGeometry(0.48, 0.30, 0.05), darkMat, [0, 3.00, 1.08]);
		// Cute captain's steering wheel in front of the player
		put(bodyGroup, new THREE.TorusGeometry(0.24, 0.035, 8, 14), trim, [0, 1.06, 0.56]);
		const wRing = put(bodyGroup, new THREE.RingGeometry(1.20, 1.75, 22), wave, [0, 0.06, 0.42], [Math.PI / 2, 0, 0]);
		animParts.push({ type: "pulseScale", node: wRing, speed: 3.8, amp: 0.10 });
		return { seatOffsetY: 0.84, hoverY: 0.16, hoverAmp: 0.09 };
	} else if (builderName === "chibiHeli") {
		put(bodyGroup, new THREE.SphereGeometry(0.86, 18, 14), paintMat, [0, 0.84, 0.12], null, [0.95, 0.85, 1.25]);
		put(bodyGroup, new THREE.SphereGeometry(0.68, 14, 10), glassMat, [0, 0.92, 0.56], null, [0.9, 0.75, 0.8]);
		put(bodyGroup, new THREE.CylinderGeometry(0.14, 0.24, 1.62, 10), paintMat, [0, 0.92, -1.26], [Math.PI / 2, 0, 0]);
		for (const sx of [-0.62, 0.62]) put(bodyGroup, new THREE.CylinderGeometry(0.05, 0.05, 1.76, 8), chromeMat, [sx, 0.12, 0.12], [Math.PI / 2, 0, 0]);
		// Fast-spinning overhead rotor & tail rotor!
		const mainRotor = new THREE.Group();
		mainRotor.position.set(0, 1.74, 0.10);
		put(mainRotor, new THREE.BoxGeometry(2.75, 0.05, 0.20), darkMat);
		put(mainRotor, new THREE.BoxGeometry(0.20, 0.05, 2.75), darkMat);
		bodyGroup.add(mainRotor);
		animParts.push({ type: "spinY", node: mainRotor, speed: 18.0 });

		const tailRotor = new THREE.Group();
		tailRotor.position.set(0.18, 0.96, -2.04);
		put(tailRotor, new THREE.BoxGeometry(0.05, 0.72, 0.10), darkMat);
		bodyGroup.add(tailRotor);
		animParts.push({ type: "spinX", node: tailRotor, speed: 22.0 });
		return { seatOffsetY: 1.56, hoverY: 0.42, hoverAmp: 0.11 };
	} else if (builderName === "chickenMech") {
		const visor = spkmodVehMat(THREE, 0x22d3ee, { emissive: 0x06b6d4, emissiveIntensity: 0.9 });
		put(bodyGroup, new THREE.BoxGeometry(1.48, 1.12, 1.44), paintMat, [0, 1.72, 0]);
		put(bodyGroup, new THREE.BoxGeometry(1.16, 0.34, 0.18), visor, [0, 1.84, 0.70]);
		for (const s of [-1, 1]) {
			// Side twin cannons
			put(bodyGroup, new THREE.CylinderGeometry(0.10, 0.12, 0.96, 10), darkMat, [s * 0.88, 1.66, 0.36], [Math.PI / 2, 0, 0]);
			// Articulated stomping mechanical legs!
			const leg = new THREE.Group();
			leg.position.set(s * 0.56, 1.16, 0);
			put(leg, new THREE.BoxGeometry(0.26, 0.68, 0.30), chromeMat, [0, -0.30, -0.14], [0.35, 0, 0]);
			put(leg, new THREE.BoxGeometry(0.24, 0.68, 0.28), darkMat, [0, -0.82, 0.06], [-0.25, 0, 0]);
			put(leg, new THREE.BoxGeometry(0.42, 0.16, 0.66), paintMat, [0, -1.08, 0.18]);
			bodyGroup.add(leg);
			animParts.push({ type: "legWalk", node: leg, side: s });
		}
		return { seatOffsetY: 2.30 };
	}
	return spkmodBuildCenturyProceduralVehicle(THREE, builderName, colorHex, root, bodyGroup, mats, wheels, animParts, put);
}

function spkmodBuildCenturyProceduralVehicle(THREE, builderName, colorHex, root, bodyGroup, mats, wheels, animParts, put) {
	const { tireMat, rimMat, paintMat, chromeMat, glassMat, darkMat, headLightMat, tailLightMat } = mats;
	const addCenterWheel = (r, w, z, tMat = tireMat, rMat = rimMat) => {
		const g = new THREE.Group();
		g.position.set(0, r, z);
		put(g, new THREE.CylinderGeometry(r, r, w, 16), tMat, null, [0, 0, Math.PI / 2]);
		put(g, new THREE.CylinderGeometry(r * 0.55, r * 0.55, w + 0.02, 12), rMat, null, [0, 0, Math.PI / 2]);
		bodyGroup.add(g);
		wheels.push(g);
		return g;
	};

	// ========================================================================
	// A. 12 NEW STEALTH PROPS (hidePlayer: true, sneak feet + !/? alert)
	// ========================================================================
	if (builderName === "stealthPlant") {
		const soil = spkmodVehMat(THREE, 0x451a03), cac = spkmodVehMat(THREE, 0x16a34a), cacHi = spkmodVehMat(THREE, 0x22c55e), flw = spkmodVehMat(THREE, 0xf472b6);
		put(bodyGroup, new THREE.CylinderGeometry(0.58, 0.44, 0.68, 16), paintMat, [0, 0.34, 0]);
		put(bodyGroup, new THREE.CylinderGeometry(0.64, 0.60, 0.14, 16), paintMat, [0, 0.68, 0]);
		put(bodyGroup, new THREE.CylinderGeometry(0.54, 0.54, 0.05, 16), soil, [0, 0.72, 0]);
		// Main ribbed saguaro trunk + rounded cap
		put(bodyGroup, new THREE.CylinderGeometry(0.28, 0.30, 1.08, 12), cac, [0, 1.24, 0]);
		put(bodyGroup, new THREE.SphereGeometry(0.28, 12, 10), cacHi, [0, 1.78, 0]);
		// Classic left & right cactus arms
		for (const [s, ay, ah] of [[-1, 1.18, 0.46], [1, 1.32, 0.38]]) {
			put(bodyGroup, new THREE.CylinderGeometry(0.14, 0.15, 0.44, 10), cac, [s * 0.36, ay, 0], [0, 0, Math.PI / 2]);
			put(bodyGroup, new THREE.CylinderGeometry(0.14, 0.15, ah, 10), cac, [s * 0.56, ay + ah * 0.5, 0]);
			put(bodyGroup, new THREE.SphereGeometry(0.14, 10, 8), cacHi, [s * 0.56, ay + ah, 0]);
		}
		// Cute pink cactus flower blooming on top!
		put(bodyGroup, new THREE.SphereGeometry(0.14, 10, 8), flw, [0, 2.06, 0.04], null, [1.2, 0.7, 1.2]);
		put(bodyGroup, new THREE.SphereGeometry(0.07, 8, 8), headLightMat, [0, 2.12, 0.06]);
		return { seatOffsetY: 0, extra: spkmodAttachStealthRig(THREE, root, 2.55) };
	} else if (builderName === "stealthMailbox") {
		const wht = spkmodVehMat(THREE, 0xf8fafc);
		for (const [x, z] of [[-0.40, 0.32], [0.40, 0.32], [-0.40, -0.32], [0.40, -0.32]]) {
			put(bodyGroup, new THREE.BoxGeometry(0.14, 0.36, 0.14), darkMat, [x, 0.18, z]);
		}
		put(bodyGroup, new THREE.BoxGeometry(1.06, 0.96, 0.86), paintMat, [0, 0.82, 0]);
		put(bodyGroup, new THREE.CylinderGeometry(0.43, 0.43, 1.06, 16), paintMat, [0, 1.30, 0], [0, 0, Math.PI / 2]);
		put(bodyGroup, new THREE.BoxGeometry(0.54, 0.36, 0.04), wht, [0, 0.78, 0.44]);
		const slotFlap = new THREE.Group();
		slotFlap.position.set(0, 1.18, 0.45);
		put(slotFlap, new THREE.BoxGeometry(0.66, 0.14, 0.08), chromeMat);
		bodyGroup.add(slotFlap);
		animParts.push({ type: "lidBounce", node: slotFlap, baseY: 1.18 });
		return { seatOffsetY: 0, extra: spkmodAttachStealthRig(THREE, root, 2.15) };
	} else if (builderName === "stealthHydrant") {
		const red = spkmodVehMat(THREE, 0xdc2626), redDark = spkmodVehMat(THREE, 0x991b1b);
		put(bodyGroup, new THREE.CylinderGeometry(0.56, 0.62, 0.20, 16), redDark, [0, 0.10, 0]);
		put(bodyGroup, new THREE.CylinderGeometry(0.44, 0.48, 1.08, 16), red, [0, 0.72, 0]);
		put(bodyGroup, new THREE.CylinderGeometry(0.52, 0.52, 0.12, 16), redDark, [0, 1.24, 0]);
		put(bodyGroup, new THREE.SphereGeometry(0.44, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.5), red, [0, 1.28, 0]);
		put(bodyGroup, new THREE.CylinderGeometry(0.14, 0.16, 0.18, 6), chromeMat, [0, 1.76, 0]);
		for (const s of [-1, 1]) {
			put(bodyGroup, new THREE.CylinderGeometry(0.16, 0.16, 0.34, 12), red, [s * 0.52, 0.92, 0], [0, 0, Math.PI / 2]);
			put(bodyGroup, new THREE.CylinderGeometry(0.18, 0.18, 0.08, 8), chromeMat, [s * 0.68, 0.92, 0], [0, 0, Math.PI / 2]);
		}
		put(bodyGroup, new THREE.CylinderGeometry(0.20, 0.20, 0.24, 12), chromeMat, [0, 0.86, 0.46], [Math.PI / 2, 0, 0]);
		return { seatOffsetY: 0, extra: spkmodAttachStealthRig(THREE, root, 2.25) };
	} else if (builderName === "stealthOnigiri") {
		const rice = spkmodVehMat(THREE, 0xfefce8), nori = spkmodVehMat(THREE, 0x14532d), plum = spkmodVehMat(THREE, 0xe11d48);
		// Upright chunky triangular riceball prism (apex pointing +Y up, flat base on y=0!)
		put(bodyGroup, new THREE.CylinderGeometry(0.86, 0.86, 0.88, 3), rice, [0, 0.44, 0], [-Math.PI / 2, 0, 0], [1.08, 1, 1.05]);
		put(bodyGroup, new THREE.SphereGeometry(0.56, 14, 12), rice, [0, 0.62, 0], null, [1.22, 1.02, 0.92]);
		// Crisp roasted nori wrapper across bottom center
		put(bodyGroup, new THREE.BoxGeometry(0.76, 0.56, 0.96), nori, [0, 0.28, 0]);
		// Cute pickled umeboshi peek dot & toasted sesame seeds
		put(bodyGroup, new THREE.SphereGeometry(0.10, 8, 8), plum, [0, 0.86, 0.44]);
		for (const [x, y] of [[-0.24, 0.72], [0.26, 0.68], [0.06, 1.04], [-0.14, 0.98]]) {
			put(bodyGroup, new THREE.SphereGeometry(0.032, 6, 6), darkMat, [x, y, 0.45]);
		}
		return { seatOffsetY: 0, extra: spkmodAttachStealthRig(THREE, root, 2.02) };
	} else if (builderName === "stealthTpRoll") {
		const paper = spkmodVehMat(THREE, 0xf8fafc), tube = spkmodVehMat(THREE, 0xb45309), core = spkmodVehMat(THREE, 0x451a03);
		put(bodyGroup, new THREE.CylinderGeometry(0.62, 0.62, 1.24, 24), paper, [0, 0.64, 0]);
		put(bodyGroup, new THREE.CylinderGeometry(0.22, 0.22, 1.26, 16), tube, [0, 0.64, 0]);
		put(bodyGroup, new THREE.CylinderGeometry(0.18, 0.18, 1.27, 16), core, [0, 0.64, 0]);
		// Loose hanging paper flap on the side
		const flap = put(bodyGroup, new THREE.BoxGeometry(0.05, 0.82, 0.58), paper, [0.64, 0.62, 0.24], [0, 0.32, -0.08]);
		animParts.push({ type: "lidBounce", node: flap, baseY: 0.62 });
		return { seatOffsetY: 0, extra: spkmodAttachStealthRig(THREE, root, 2.02) };
	} else if (builderName === "stealthPumpkin") {
		const pmp = spkmodVehMat(THREE, 0xf97316), pmp2 = spkmodVehMat(THREE, 0xea580c), stem = spkmodVehMat(THREE, 0x15803d);
		const glow = spkmodVehMat(THREE, 0xfef08a, { emissive: 0xfacc15, emissiveIntensity: 0.95 });
		for (let i = 0; i < 6; i++) {
			const a = (i / 6) * Math.PI * 2;
			put(bodyGroup, new THREE.SphereGeometry(0.56, 14, 12), i % 2 ? pmp2 : pmp, [Math.cos(a) * 0.24, 0.64, Math.sin(a) * 0.24], null, [1.0, 0.92, 1.0]);
		}
		put(bodyGroup, new THREE.CylinderGeometry(0.08, 0.16, 0.36, 10), stem, [0, 1.28, -0.04], [-0.22, 0, 0.18]);
		// Glowing spooky triangle eyes + grin
		for (const s of [-1, 1]) put(bodyGroup, new THREE.ConeGeometry(0.16, 0.24, 3), glow, [s * 0.26, 0.80, 0.72]);
		put(bodyGroup, new THREE.BoxGeometry(0.58, 0.14, 0.10), glow, [0, 0.44, 0.74]);
		for (const sx of [-0.14, 0.14]) put(bodyGroup, new THREE.BoxGeometry(0.09, 0.08, 0.12), pmp2, [sx, 0.47, 0.76]);
		return { seatOffsetY: 0, extra: spkmodAttachStealthRig(THREE, root, 2.15) };
	} else if (builderName === "stealthTent") {
		const trim = spkmodVehMat(THREE, 0xfef08a), inside = spkmodVehMat(THREE, 0x0f172a);
		// Upright A-frame pitched tent (Rx = -PI/2 maps +Z apex to +Y roof peak and flat base onto y = 0!)
		put(bodyGroup, new THREE.CylinderGeometry(1.04, 1.04, 1.66, 3), paintMat, [0, 0.52, 0], [-Math.PI / 2, 0, 0], [1.04, 1, 1.02]);
		put(bodyGroup, new THREE.CylinderGeometry(0.58, 0.58, 0.12, 3), inside, [0, 0.29, 0.82], [-Math.PI / 2, 0, 0]);
		put(bodyGroup, new THREE.CylinderGeometry(0.04, 0.04, 1.82, 8), trim, [0, 1.56, 0], [Math.PI / 2, 0, 0]);
		for (const [x, z] of [[-0.92, 0.82], [0.92, 0.82], [-0.92, -0.82], [0.92, -0.82]]) {
			put(bodyGroup, new THREE.CylinderGeometry(0.03, 0.02, 0.22, 6), chromeMat, [x, 0.10, z]);
		}
		return { seatOffsetY: 0, extra: spkmodAttachStealthRig(THREE, root, 2.25) };
	} else if (builderName === "stealthChest") {
		const wood = spkmodVehMat(THREE, 0x78350f), gold = spkmodVehMat(THREE, 0xfacc15, { emissive: 0xd97706, emissiveIntensity: 0.25 });
		put(bodyGroup, new THREE.BoxGeometry(1.36, 0.72, 1.02), wood, [0, 0.36, 0]);
		for (const sx of [-0.62, 0.62]) put(bodyGroup, new THREE.BoxGeometry(0.14, 0.76, 1.06), gold, [sx, 0.38, 0]);
		put(bodyGroup, new THREE.BoxGeometry(0.24, 0.28, 0.08), gold, [0, 0.64, 0.52]);
		// Glittering gold coins peeking inside!
		for (let i = -2; i <= 2; i++) put(bodyGroup, new THREE.CylinderGeometry(0.14, 0.14, 0.08, 10), gold, [i * 0.22, 0.74, (i % 2) * 0.14]);
		// Chattering treasure chest lid!
		const lid = new THREE.Group();
		lid.position.set(0, 0.74, 0);
		put(lid, new THREE.CylinderGeometry(0.51, 0.51, 1.36, 14, 1, false, 0, Math.PI), wood, [0, 0, 0], [0, 0, Math.PI / 2]);
		for (const sx of [-0.62, 0.62]) put(lid, new THREE.CylinderGeometry(0.54, 0.54, 0.14, 14, 1, false, 0, Math.PI), gold, [sx, 0, 0], [0, 0, Math.PI / 2]);
		bodyGroup.add(lid);
		animParts.push({ type: "lidBounce", node: lid, baseY: 0.74 });
		return { seatOffsetY: 0, extra: spkmodAttachStealthRig(THREE, root, 2.05) };
	} else if (builderName === "stealthWasher") {
		const wht = spkmodVehMat(THREE, 0xf8fafc), water = spkmodVehMat(THREE, 0x38bdf8, { transparent: true, opacity: 0.72 });
		put(bodyGroup, new THREE.BoxGeometry(1.22, 1.42, 1.16), wht, [0, 0.71, 0]);
		put(bodyGroup, new THREE.BoxGeometry(1.24, 0.24, 0.08), chromeMat, [0, 1.24, 0.56]);
		put(bodyGroup, new THREE.CylinderGeometry(0.08, 0.08, 0.08, 12), darkMat, [0.34, 1.24, 0.61], [Math.PI / 2, 0, 0]);
		put(bodyGroup, new THREE.BoxGeometry(0.32, 0.14, 0.06), spkmodVehMat(THREE, 0x22c55e, { emissive: 0x22c55e, emissiveIntensity: 0.7 }), [-0.34, 1.24, 0.60]);
		// Spinning laundry porthole drum!
		put(bodyGroup, new THREE.TorusGeometry(0.42, 0.07, 10, 24), chromeMat, [0, 0.58, 0.59]);
		const drum = new THREE.Group();
		drum.position.set(0, 0.58, 0.57);
		put(drum, new THREE.CylinderGeometry(0.39, 0.39, 0.04, 20), water, [0, 0, 0], [Math.PI / 2, 0, 0]);
		put(drum, new THREE.SphereGeometry(0.14, 8, 8), spkmodVehMat(THREE, 0xf43f5e), [0.16, 0.12, 0.03]);
		put(drum, new THREE.SphereGeometry(0.12, 8, 8), spkmodVehMat(THREE, 0xfacc15), [-0.15, -0.14, 0.03]);
		put(drum, new THREE.SphereGeometry(0.11, 8, 8), spkmodVehMat(THREE, 0x4ade80), [-0.14, 0.14, 0.03]);
		bodyGroup.add(drum);
		animParts.push({ type: "spinZ", node: drum, speed: 6.5 });
		return { seatOffsetY: 0, extra: spkmodAttachStealthRig(THREE, root, 2.15) };
	} else if (builderName === "stealthVending") {
		const disp = spkmodVehMat(THREE, 0xe0f2fe, { emissive: 0xbae6fd, emissiveIntensity: 0.35 });
		const canCols = [0xef4444, 0x3b82f6, 0x22c55e, 0xfacc15, 0xf472b6, 0xf97316];
		put(bodyGroup, new THREE.BoxGeometry(1.22, 1.98, 1.04), paintMat, [0, 0.99, 0]);
		put(bodyGroup, new THREE.BoxGeometry(1.02, 0.92, 0.08), disp, [0, 1.38, 0.51]);
		// 3 neat rows of glowing mini drink cans!
		for (let r = 0; r < 3; r++) {
			for (let c = 0; c < 4; c++) {
				const cm = spkmodVehMat(THREE, canCols[(r * 4 + c) % canCols.length]);
				put(bodyGroup, new THREE.CylinderGeometry(0.06, 0.06, 0.18, 8), cm, [-0.33 + c * 0.22, 1.66 - r * 0.28, 0.56]);
			}
		}
		// Dark dispensing chute & glowing price display
		put(bodyGroup, new THREE.BoxGeometry(0.92, 0.34, 0.08), darkMat, [0, 0.34, 0.51]);
		put(bodyGroup, new THREE.BoxGeometry(0.24, 0.12, 0.06), spkmodVehMat(THREE, 0x4ade80, { emissive: 0x22c55e, emissiveIntensity: 0.85 }), [0.34, 0.74, 0.53]);
		return { seatOffsetY: 0, extra: spkmodAttachStealthRig(THREE, root, 2.55) };
	} else if (builderName === "stealthArcade") {
		const crt = spkmodVehMat(THREE, 0x22d3ee, { emissive: 0x06b6d4, emissiveIntensity: 0.85 });
		const marq = spkmodVehMat(THREE, 0xfde047, { emissive: 0xf59e0b, emissiveIntensity: 0.9 });
		put(bodyGroup, new THREE.BoxGeometry(1.16, 1.92, 1.06), darkMat, [0, 0.96, 0]);
		for (const s of [-1, 1]) put(bodyGroup, new THREE.BoxGeometry(0.08, 1.94, 1.08), paintMat, [s * 0.58, 0.97, 0]);
		put(bodyGroup, new THREE.BoxGeometry(1.06, 0.28, 0.12), marq, [0, 1.76, 0.54]);
		const screen = put(bodyGroup, new THREE.BoxGeometry(0.94, 0.66, 0.08), crt, [0, 1.24, 0.48], [-0.20, 0, 0]);
		animParts.push({ type: "pulseScale", node: screen, speed: 5.0, amp: 0.04 });
		// Control deck with joystick + arcade buttons
		put(bodyGroup, new THREE.BoxGeometry(1.14, 0.14, 0.42), paintMat, [0, 0.82, 0.62]);
		put(bodyGroup, new THREE.CylinderGeometry(0.025, 0.025, 0.14, 8), chromeMat, [-0.26, 0.94, 0.66]);
		put(bodyGroup, new THREE.SphereGeometry(0.07, 10, 8), tailLightMat, [-0.26, 1.02, 0.66]);
		for (let i = 0; i < 3; i++) {
			put(bodyGroup, new THREE.CylinderGeometry(0.05, 0.05, 0.04, 10), i === 0 ? headLightMat : (i === 1 ? crt : tailLightMat), [0.06 + i * 0.14, 0.90, 0.66]);
		}
		put(bodyGroup, new THREE.BoxGeometry(0.36, 0.34, 0.06), chromeMat, [0, 0.42, 0.54]);
		return { seatOffsetY: 0, extra: spkmodAttachStealthRig(THREE, root, 2.50) };
	} else if (builderName === "stealthPillar") {
		const mrb = spkmodVehMat(THREE, 0xf1f5f9), mrb2 = spkmodVehMat(THREE, 0xcbd5e1);
		put(bodyGroup, new THREE.BoxGeometry(1.24, 0.20, 1.24), mrb2, [0, 0.10, 0]);
		put(bodyGroup, new THREE.CylinderGeometry(0.54, 0.58, 0.16, 16), mrb, [0, 0.28, 0]);
		put(bodyGroup, new THREE.CylinderGeometry(0.46, 0.48, 1.46, 12), mrb, [0, 1.08, 0]);
		// Fluted ribs around shaft
		for (let i = 0; i < 8; i++) {
			const a = (i / 8) * Math.PI * 2;
			put(bodyGroup, new THREE.CylinderGeometry(0.06, 0.06, 1.44, 6), mrb2, [Math.cos(a) * 0.46, 1.08, Math.sin(a) * 0.46]);
		}
		put(bodyGroup, new THREE.BoxGeometry(1.28, 0.22, 1.28), mrb, [0, 1.92, 0]);
		for (const s of [-1, 1]) put(bodyGroup, new THREE.CylinderGeometry(0.18, 0.18, 1.20, 12), mrb2, [s * 0.52, 1.82, 0], [Math.PI / 2, 0, 0]);
		return { seatOffsetY: 0, extra: spkmodAttachStealthRig(THREE, root, 2.55) };
	}

	// ========================================================================
	// B. 10 NEW FUN / MEME RIDES
	// ========================================================================
	if (builderName === "skateboard") {
		const grip = spkmodVehMat(THREE, 0x1e293b), whl = spkmodVehMat(THREE, 0xfef08a);
		put(bodyGroup, new THREE.BoxGeometry(0.56, 0.07, 1.48), paintMat, [0, 0.22, 0]);
		put(bodyGroup, new THREE.BoxGeometry(0.52, 0.08, 1.42), grip, [0, 0.23, 0]);
		// Kicktails front & back
		for (const s of [-1, 1]) {
			put(bodyGroup, new THREE.BoxGeometry(0.54, 0.07, 0.34), paintMat, [0, 0.27, s * 0.86], [s * -0.28, 0, 0]);
			put(bodyGroup, new THREE.BoxGeometry(0.56, 0.06, 0.08), chromeMat, [0, 0.13, s * 0.56]);
		}
		spkmodAddWheelPair(THREE, bodyGroup, 0.30, 0.10, 0.56, 0.10, 0.09, whl, paintMat, wheels);
		spkmodAddWheelPair(THREE, bodyGroup, 0.30, 0.10, -0.56, 0.10, 0.09, whl, paintMat, wheels);
		return { seatOffsetY: 0.32, wheelRadius: 0.10 };
	} else if (builderName === "redWagon") {
		put(bodyGroup, new THREE.BoxGeometry(1.16, 0.38, 1.82), paintMat, [0, 0.52, 0]);
		put(bodyGroup, new THREE.BoxGeometry(1.06, 0.32, 1.72), darkMat, [0, 0.58, 0]);
		put(bodyGroup, new THREE.BoxGeometry(1.24, 0.07, 1.90), chromeMat, [0, 0.72, 0]);
		// Classic front pull handle
		put(bodyGroup, new THREE.CylinderGeometry(0.035, 0.035, 1.18, 8), darkMat, [0, 0.88, 1.24], [0.65, 0, 0]);
		put(bodyGroup, new THREE.TorusGeometry(0.14, 0.03, 8, 14), darkMat, [0, 1.36, 1.60], [0.65, 0, 0]);
		spkmodAddWheelPair(THREE, bodyGroup, 0.62, 0.24, 0.66, 0.24, 0.14, tireMat, rimMat, wheels);
		spkmodAddWheelPair(THREE, bodyGroup, 0.62, 0.24, -0.66, 0.24, 0.14, tireMat, rimMat, wheels);
		return { seatOffsetY: 0.72, wheelRadius: 0.24 };
	} else if (builderName === "pizzaSlice") {
		const cheese = spkmodVehMat(THREE, 0xfacc15), crust = spkmodVehMat(THREE, 0xd97706), pep = spkmodVehMat(THREE, 0xdc2626), basil = spkmodVehMat(THREE, 0x16a34a);
		// Pointy pizza tip faces +Z forward; flat back edge aligns cleanly with the golden crust cylinder!
		put(bodyGroup, new THREE.CylinderGeometry(1.36, 1.36, 0.16, 3), cheese, [0, 0.08, 0.14], [0, 0, 0], [0.95, 1, 1.12]);
		put(bodyGroup, new THREE.CylinderGeometry(0.18, 0.18, 2.24, 12), crust, [0, 0.14, -0.62], [0, 0, Math.PI / 2]);
		for (const [x, z] of [[0, 0.66], [-0.34, 0.04], [0.34, 0.04], [0, -0.26], [-0.56, -0.34], [0.56, -0.34]]) {
			put(bodyGroup, new THREE.CylinderGeometry(0.19, 0.19, 0.05, 12), pep, [x, 0.18, z]);
		}
		for (const [x, z] of [[-0.14, 0.34], [0.24, -0.18], [-0.36, -0.20]]) {
			put(bodyGroup, new THREE.BoxGeometry(0.18, 0.04, 0.10), basil, [x, 0.19, z], [0, 0.6, 0]);
		}
		return { seatOffsetY: 0.56, hoverY: 0.38, hoverAmp: 0.12 };
	} else if (builderName === "teacupRide") {
		const wht = spkmodVehMat(THREE, 0xf8fafc), gld = spkmodVehMat(THREE, 0xfacc15);
		put(bodyGroup, new THREE.CylinderGeometry(1.24, 1.02, 0.14, 24), wht, [0, 0.12, 0]);
		put(bodyGroup, new THREE.TorusGeometry(1.16, 0.04, 8, 24), gld, [0, 0.19, 0], [Math.PI / 2, 0, 0]);
		const cupSpin = new THREE.Group();
		bodyGroup.add(cupSpin);
		put(cupSpin, new THREE.CylinderGeometry(0.96, 0.64, 0.88, 22), paintMat, [0, 0.62, 0]);
		put(cupSpin, new THREE.TorusGeometry(0.96, 0.055, 8, 24), gld, [0, 1.04, 0], [Math.PI / 2, 0, 0]);
		put(cupSpin, new THREE.TorusGeometry(0.30, 0.08, 10, 16), paintMat, [0.98, 0.64, 0], [0, 0, -0.15]);
		put(cupSpin, new THREE.CylinderGeometry(0.18, 0.18, 0.56, 12), gld, [0, 0.66, 0]);
		animParts.push({ type: "spinMoveY", node: cupSpin, speed: 5.5 });
		return { seatOffsetY: 0.78 };
	} else if (builderName === "ramenBowl") {
		const blk = spkmodVehMat(THREE, 0x0f172a), red = spkmodVehMat(THREE, 0xdc2626), broth = spkmodVehMat(THREE, 0xd97706);
		const eggW = spkmodVehMat(THREE, 0xfefce8), yolk = spkmodVehMat(THREE, 0xf97316), nori = spkmodVehMat(THREE, 0x14532d), pink = spkmodVehMat(THREE, 0xf472b6);
		const steamM = spkmodVehMat(THREE, 0xffffff, { transparent: true, opacity: 0.62 });
		put(bodyGroup, new THREE.CylinderGeometry(1.14, 0.62, 0.86, 22), blk, [0, 0.46, 0]);
		put(bodyGroup, new THREE.TorusGeometry(1.12, 0.07, 10, 24), red, [0, 0.88, 0], [Math.PI / 2, 0, 0]);
		put(bodyGroup, new THREE.CylinderGeometry(1.04, 1.04, 0.06, 20), broth, [0, 0.84, 0]);
		// Toppings: narutomaki fishcake, soft-boiled egg, nori sheets & chopsticks!
		put(bodyGroup, new THREE.CylinderGeometry(0.22, 0.22, 0.06, 14), eggW, [0.46, 0.89, 0.42]);
		put(bodyGroup, new THREE.TorusGeometry(0.10, 0.03, 6, 12), pink, [0.46, 0.93, 0.42], [Math.PI / 2, 0, 0]);
		put(bodyGroup, new THREE.SphereGeometry(0.24, 12, 10), eggW, [-0.46, 0.88, 0.36], null, [1, 0.45, 1.3]);
		put(bodyGroup, new THREE.SphereGeometry(0.13, 10, 8), yolk, [-0.46, 0.93, 0.36], null, [1, 0.6, 1]);
		put(bodyGroup, new THREE.BoxGeometry(0.46, 0.56, 0.05), nori, [-0.62, 1.06, -0.58], [-0.22, 0.45, 0]);
		for (const dz of [-0.08, 0.08]) put(bodyGroup, new THREE.CylinderGeometry(0.025, 0.04, 1.85, 8), spkmodVehMat(THREE, 0xb45309), [0.56, 1.04, dz], [0, 0, -1.24]);
		for (let i = 0; i < 3; i++) {
			const puff = put(bodyGroup, new THREE.SphereGeometry(0.16, 10, 8), steamM, [(i - 1) * 0.44, 1.48 + i * 0.14, -0.25]);
			animParts.push({ type: "bobY", node: puff, baseY: 1.48 + i * 0.14, speed: 3.0 + i * 0.6, amp: 0.16 });
		}
		return { seatOffsetY: 0.96, hoverY: 0.24, hoverAmp: 0.08 };
	} else if (builderName === "corgiRide") {
		const tan = spkmodVehMat(THREE, 0xea8c28), wht = spkmodVehMat(THREE, 0xfefce8), pink = spkmodVehMat(THREE, 0xfb7185), col = spkmodVehMat(THREE, 0xef4444);
		// Chonky loaf body + white chest + fluffy butt
		put(bodyGroup, new THREE.BoxGeometry(1.18, 0.84, 1.92), tan, [0, 0.68, 0]);
		put(bodyGroup, new THREE.SphereGeometry(0.60, 14, 12), wht, [0, 0.64, 0.84], null, [0.95, 0.80, 0.72]);
		put(bodyGroup, new THREE.SphereGeometry(0.56, 14, 12), wht, [0, 0.68, -0.88], null, [0.98, 0.82, 0.65]);
		// Big cute head + pointy ears + boopable nose
		put(bodyGroup, new THREE.SphereGeometry(0.54, 16, 14), tan, [0, 1.16, 1.08], null, [1.05, 0.94, 1.0]);
		put(bodyGroup, new THREE.SphereGeometry(0.32, 12, 10), wht, [0, 1.04, 1.48], null, [1.0, 0.75, 0.95]);
		put(bodyGroup, new THREE.SphereGeometry(0.10, 8, 8), darkMat, [0, 1.10, 1.78]);
		for (const s of [-1, 1]) {
			put(bodyGroup, new THREE.ConeGeometry(0.22, 0.56, 4), tan, [s * 0.36, 1.66, 1.04], [0, 0, s * -0.26]);
			put(bodyGroup, new THREE.ConeGeometry(0.12, 0.34, 4), pink, [s * 0.36, 1.62, 1.12], [0, 0, s * -0.26]);
			put(bodyGroup, new THREE.SphereGeometry(0.065, 8, 8), darkMat, [s * 0.22, 1.24, 1.56]);
			// Cute stubby corgi paws
			for (const sz of [0.64, -0.64]) {
				const paw = put(bodyGroup, new THREE.CylinderGeometry(0.14, 0.14, 0.36, 10), wht, [s * 0.42, 0.18, sz]);
				animParts.push({ type: "legWalk", node: paw, side: sz > 0 ? s : -s });
			}
		}
		put(bodyGroup, new THREE.TorusGeometry(0.46, 0.065, 8, 18), col, [0, 0.96, 0.88], [1.2, 0, 0]);
		return { seatOffsetY: 1.14, extra: { hopAmp: 0.18 } };
	} else if (builderName === "hamsterBall") {
		const shellMat = spkmodVehMat(THREE, colorHex, { transparent: true, opacity: 0.36, depthWrite: false });
		const bandMat = spkmodVehMat(THREE, colorHex, { transparent: true, opacity: 0.78, depthWrite: false });
		const ballGrp = new THREE.Group();
		ballGrp.position.set(0, 1.12, 0);
		const shellMesh = put(ballGrp, new THREE.SphereGeometry(1.12, 22, 18), shellMat);
		shellMesh.renderOrder = 2;
		put(ballGrp, new THREE.TorusGeometry(1.12, 0.065, 8, 28), bandMat, [0, 0, 0], [0, Math.PI / 2, 0]);
		put(ballGrp, new THREE.TorusGeometry(1.12, 0.055, 8, 28), chromeMat, [0, 0, 0], [Math.PI / 2, 0, 0]);
		for (let i = 0; i < 6; i++) {
			const a = (i / 6) * Math.PI * 2;
			put(ballGrp, new THREE.BoxGeometry(0.08, 0.28, 0.10), bandMat, [Math.cos(a) * 1.10, 0, Math.sin(a) * 1.10], [0, -a, 0]);
		}
		bodyGroup.add(ballGrp);
		animParts.push({ type: "rollForward", node: ballGrp, radius: 1.12 });
		return { seatOffsetY: 0.28 };
	} else if (builderName === "gamingChair") {
		const rgb1 = spkmodVehMat(THREE, 0x22d3ee, { emissive: 0x06b6d4, emissiveIntensity: 0.95 });
		const rgb2 = spkmodVehMat(THREE, 0xf472b6, { emissive: 0xec4899, emissiveIntensity: 0.95 });
		put(bodyGroup, new THREE.CylinderGeometry(0.09, 0.09, 0.50, 10), chromeMat, [0, 0.32, 0]);
		for (let i = 0; i < 5; i++) {
			const a = (i / 5) * Math.PI * 2;
			put(bodyGroup, new THREE.BoxGeometry(0.12, 0.08, 0.88), darkMat, [Math.sin(a) * 0.42, 0.14, Math.cos(a) * 0.42], [0, a, 0]);
			put(bodyGroup, new THREE.SphereGeometry(0.09, 8, 8), paintMat, [Math.sin(a) * 0.78, 0.09, Math.cos(a) * 0.78]);
		}
		const chairTop = new THREE.Group();
		bodyGroup.add(chairTop);
		put(chairTop, new THREE.BoxGeometry(1.38, 0.20, 1.28), darkMat, [0, 0.62, -0.06]);
		put(chairTop, new THREE.BoxGeometry(1.32, 1.62, 0.22), darkMat, [0, 1.46, -0.74]);
		// Side racing bolsters + glowing RGB edge strips + spacious armrests!
		for (const s of [-1, 1]) {
			put(chairTop, new THREE.BoxGeometry(0.18, 1.56, 0.28), paintMat, [s * 0.70, 1.44, -0.68]);
			put(chairTop, new THREE.BoxGeometry(0.07, 1.54, 0.07), s < 0 ? rgb1 : rgb2, [s * 0.80, 1.44, -0.56]);
			put(chairTop, new THREE.BoxGeometry(0.08, 0.34, 0.10), darkMat, [s * 0.74, 0.82, -0.08]);
			put(chairTop, new THREE.BoxGeometry(0.14, 0.09, 0.86), darkMat, [s * 0.74, 0.98, -0.02]);
		}
		// High neck pillow cleanly above Speaki's head/veil
		put(chairTop, new THREE.BoxGeometry(0.68, 0.24, 0.18), paintMat, [0, 2.04, -0.58]);
		animParts.push({ type: "spinMoveY", node: chairTop, speed: 5.5 });
		return { seatOffsetY: 0.72 };
	} else if (builderName === "giantCapybara") {
		const fur = spkmodVehMat(THREE, 0x92400e), furDark = spkmodVehMat(THREE, 0x78350f), yuzu = spkmodVehMat(THREE, 0xf97316), leaf = spkmodVehMat(THREE, 0x22c55e);
		// Chill chunky capybara body
		put(bodyGroup, new THREE.SphereGeometry(0.88, 18, 14), fur, [0, 0.72, -0.04], null, [0.95, 0.84, 1.38]);
		// Wide blunt rectangular capybara snoot & serene squinted eyes
		put(bodyGroup, new THREE.BoxGeometry(0.76, 0.66, 0.96), fur, [0, 1.06, 1.18]);
		put(bodyGroup, new THREE.BoxGeometry(0.68, 0.36, 0.24), furDark, [0, 0.96, 1.62]);
		for (const s of [-1, 1]) {
			put(bodyGroup, new THREE.BoxGeometry(0.18, 0.045, 0.06), darkMat, [s * 0.36, 1.18, 1.28]);
			put(bodyGroup, new THREE.SphereGeometry(0.12, 8, 8), furDark, [s * 0.36, 1.42, 0.86]);
			for (const sz of [0.68, -0.72]) put(bodyGroup, new THREE.CylinderGeometry(0.16, 0.14, 0.42, 10), furDark, [s * 0.46, 0.20, sz]);
		}
		// Iconic yuzu tangerine balanced right on top of its chill head!
		put(bodyGroup, new THREE.SphereGeometry(0.22, 14, 12), yuzu, [0, 1.56, 1.24], null, [1.05, 0.92, 1.05]);
		put(bodyGroup, new THREE.BoxGeometry(0.18, 0.04, 0.10), leaf, [0.10, 1.78, 1.24], [0, 0, 0.32]);
		return { seatOffsetY: 1.42, extra: { waddleAmp: 0.075 } };
	} else if (builderName === "royalThrone") {
		const gold = spkmodVehMat(THREE, 0xfacc15, { emissive: 0xd97706, emissiveIntensity: 0.28 });
		const gem = spkmodVehMat(THREE, 0x38bdf8, { emissive: 0x0ea5e9, emissiveIntensity: 0.9 });
		put(bodyGroup, new THREE.BoxGeometry(1.66, 0.26, 1.66), gold, [0, 0.28, -0.06]);
		put(bodyGroup, new THREE.BoxGeometry(1.38, 0.24, 1.34), paintMat, [0, 0.50, -0.02]);
		put(bodyGroup, new THREE.BoxGeometry(1.56, 1.78, 0.24), gold, [0, 1.40, -0.76]);
		put(bodyGroup, new THREE.BoxGeometry(1.26, 1.48, 0.26), paintMat, [0, 1.38, -0.72]);
		// Ornate armrests + twin palanquin carrying rails + glowing levitation gems
		for (const s of [-1, 1]) {
			put(bodyGroup, new THREE.BoxGeometry(0.22, 0.58, 1.34), gold, [s * 0.78, 0.72, -0.06]);
			put(bodyGroup, new THREE.CylinderGeometry(0.06, 0.06, 3.25, 10), gold, [s * 0.96, 0.30, 0], [Math.PI / 2, 0, 0]);
			const orb = put(bodyGroup, new THREE.OctahedronGeometry(0.16, 0), gem, [s * 0.96, 0.30, 1.68]);
			animParts.push({ type: "spinY", node: orb, speed: 3.5 });
		}
		// Crown crest atop the backrest!
		for (const [cx, cy] of [[-0.40, 2.42], [0, 2.54], [0.40, 2.42]]) {
			put(bodyGroup, new THREE.ConeGeometry(0.16, 0.38, 6), gold, [cx, cy, -0.74]);
		}
		put(bodyGroup, new THREE.OctahedronGeometry(0.14, 0), gem, [0, 2.38, -0.62]);
		return { seatOffsetY: 0.74, hoverY: 0.34, hoverAmp: 0.12 };
	}

	// ========================================================================
	// C. 19 NEW STREET VEHICLES
	// ========================================================================
	if (builderName === "tricycle") {
		addCenterWheel(0.46, 0.16, 0.78, tireMat, rimMat);
		spkmodAddWheelPair(THREE, bodyGroup, 0.58, 0.26, -0.64, 0.26, 0.14, tireMat, rimMat, wheels);
		put(bodyGroup, new THREE.CylinderGeometry(0.05, 0.05, 1.32, 10), paintMat, [0, 0.58, 0.04], [1.18, 0, 0]);
		put(bodyGroup, new THREE.CylinderGeometry(0.05, 0.05, 1.14, 10), paintMat, [0, 0.26, -0.64], [0, 0, Math.PI / 2]);
		put(bodyGroup, new THREE.CylinderGeometry(0.045, 0.045, 0.86, 10), chromeMat, [0, 0.88, 0.72], [-0.18, 0, 0]);
		put(bodyGroup, new THREE.CylinderGeometry(0.04, 0.04, 1.02, 10), chromeMat, [0, 1.28, 0.64], [0, 0, Math.PI / 2]);
		put(bodyGroup, new THREE.SphereGeometry(0.10, 10, 8), headLightMat, [0.22, 1.34, 0.66]);
		put(bodyGroup, new THREE.BoxGeometry(0.56, 0.12, 0.52), spkmodVehMat(THREE, 0xfef08a), [0, 0.78, -0.34]);
		return { seatOffsetY: 0.88, wheelRadius: 0.36 };
	} else if (builderName === "bumperCar") {
		const sparkM = spkmodVehMat(THREE, 0x38bdf8, { emissive: 0x06b6d4, emissiveIntensity: 0.95 });
		put(bodyGroup, new THREE.TorusGeometry(0.88, 0.26, 12, 24), tireMat, [0, 0.28, 0], [Math.PI / 2, 0, 0], [0.92, 1.24, 1]);
		put(bodyGroup, new THREE.SphereGeometry(0.86, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.55), paintMat, [0, 0.34, 0], null, [0.92, 0.82, 1.22]);
		put(bodyGroup, new THREE.BoxGeometry(0.92, 0.12, 0.20), chromeMat, [0, 0.52, 1.04]);
		put(bodyGroup, new THREE.TorusGeometry(0.22, 0.04, 8, 14), darkMat, [0, 0.98, 0.44], [0.55, 0, 0]);
		// Iconic tall rear bumper-car power pole with glowing electric orb!
		put(bodyGroup, new THREE.CylinderGeometry(0.03, 0.035, 2.25, 8), chromeMat, [0, 1.48, -0.96], [-0.10, 0, 0]);
		const sparkOrb = put(bodyGroup, new THREE.SphereGeometry(0.15, 10, 8), sparkM, [0, 2.62, -1.08]);
		animParts.push({ type: "pulseScale", node: sparkOrb, speed: 12.0, amp: 0.25 });
		return { seatOffsetY: 0.74, extra: { waddleAmp: 0.05 } };
	} else if (builderName === "goKart") {
		put(bodyGroup, new THREE.BoxGeometry(1.06, 0.22, 2.12), darkMat, [0, 0.26, 0]);
		put(bodyGroup, new THREE.BoxGeometry(0.76, 0.34, 0.76), paintMat, [0, 0.44, 0.78]);
		for (const s of [-1, 1]) put(bodyGroup, new THREE.BoxGeometry(0.28, 0.30, 1.18), paintMat, [s * 0.64, 0.36, 0.04]);
		put(bodyGroup, new THREE.BoxGeometry(0.68, 0.48, 0.56), chromeMat, [0, 0.56, -0.78]);
		put(bodyGroup, new THREE.CylinderGeometry(0.07, 0.08, 0.52, 10), darkMat, [0.42, 0.58, -1.04], [Math.PI / 2, 0, 0]);
		put(bodyGroup, new THREE.TorusGeometry(0.22, 0.04, 8, 14), darkMat, [0, 0.84, 0.38], [0.5, 0, 0]);
		spkmodAddWheelPair(THREE, bodyGroup, 0.72, 0.22, 0.78, 0.22, 0.20, tireMat, rimMat, wheels);
		spkmodAddWheelPair(THREE, bodyGroup, 0.78, 0.26, -0.76, 0.26, 0.26, tireMat, rimMat, wheels);
		return { seatOffsetY: 0.64, wheelRadius: 0.24 };
	} else if (builderName === "tukTuk") {
		const canopy = spkmodVehMat(THREE, 0xfefce8);
		put(bodyGroup, new THREE.BoxGeometry(1.26, 0.56, 2.02), paintMat, [0, 0.58, -0.06]);
		put(bodyGroup, new THREE.BoxGeometry(0.92, 0.86, 0.26), paintMat, [0, 0.84, 0.88], [-0.14, 0, 0]);
		put(bodyGroup, new THREE.BoxGeometry(0.84, 0.44, 0.08), glassMat, [0, 1.38, 0.82]);
		put(bodyGroup, new THREE.SphereGeometry(0.14, 10, 8), headLightMat, [0, 0.84, 1.04]);
		for (const [x, z] of [[-0.56, 0.72], [0.56, 0.72], [-0.56, -0.96], [0.56, -0.96]]) {
			put(bodyGroup, new THREE.CylinderGeometry(0.035, 0.035, 1.04, 8), chromeMat, [x, 1.34, z]);
		}
		put(bodyGroup, new THREE.BoxGeometry(1.34, 0.14, 1.92), canopy, [0, 1.88, -0.10]);
		put(bodyGroup, new THREE.BoxGeometry(1.38, 0.10, 1.96), paintMat, [0, 1.82, -0.10]);
		addCenterWheel(0.28, 0.18, 0.94);
		spkmodAddWheelPair(THREE, bodyGroup, 0.68, 0.28, -0.76, 0.28, 0.20, tireMat, rimMat, wheels);
		return { seatOffsetY: 0.96, wheelRadius: 0.28 };
	} else if (builderName === "yellowTaxi") {
		const cabY = spkmodVehMat(THREE, 0xeab308), wht = spkmodVehMat(THREE, 0xffffff);
		put(bodyGroup, new THREE.BoxGeometry(1.52, 0.50, 2.66), cabY, [0, 0.52, 0]);
		put(bodyGroup, new THREE.BoxGeometry(1.30, 0.48, 1.24), cabY, [0, 0.96, -0.08]);
		put(bodyGroup, new THREE.BoxGeometry(1.24, 0.38, 1.28), glassMat, [0, 0.96, -0.08]);
		// Classic checkered strip down both sides!
		for (let i = -5; i <= 5; i++) {
			const cm = (i % 2 === 0) ? darkMat : wht;
			for (const s of [-1, 1]) put(bodyGroup, new THREE.BoxGeometry(0.04, 0.12, 0.20), cm, [s * 0.77, 0.54, i * 0.22]);
		}
		put(bodyGroup, new THREE.BoxGeometry(0.56, 0.18, 0.24), headLightMat, [0, 1.28, 0.06]);
		for (const sx of [-0.52, 0.52]) {
			put(bodyGroup, new THREE.BoxGeometry(0.28, 0.14, 0.08), headLightMat, [sx, 0.56, 1.34]);
			put(bodyGroup, new THREE.BoxGeometry(0.28, 0.14, 0.08), tailLightMat, [sx, 0.56, -1.34]);
		}
		spkmodAddWheelPair(THREE, bodyGroup, 0.78, 0.32, 0.80, 0.32, 0.22, tireMat, rimMat, wheels);
		spkmodAddWheelPair(THREE, bodyGroup, 0.78, 0.32, -0.80, 0.32, 0.22, tireMat, rimMat, wheels);
		return { seatOffsetY: 1.26, wheelRadius: 0.32 };
	} else if (builderName === "beachBuggy") {
		// Low open cockpit tub + front sloped hood + rear deck so Speaki sits nestled right INSIDE the buggy!
		put(bodyGroup, new THREE.BoxGeometry(1.42, 0.22, 2.34), paintMat, [0, 0.42, 0]);
		put(bodyGroup, new THREE.BoxGeometry(1.36, 0.30, 0.78), paintMat, [0, 0.64, 0.80], [0.14, 0, 0]);
		put(bodyGroup, new THREE.BoxGeometry(1.36, 0.32, 0.62), paintMat, [0, 0.66, -0.86]);
		for (const s of [-1, 1]) put(bodyGroup, new THREE.BoxGeometry(0.16, 0.28, 1.18), paintMat, [s * 0.64, 0.64, -0.02]);
		// Spacious tall tubular roll cage framing Speaki cleanly without blocking her face!
		for (const s of [-1, 1]) {
			put(bodyGroup, new THREE.CylinderGeometry(0.045, 0.045, 1.24, 8), darkMat, [s * 0.64, 1.26, 0.56], [-0.28, 0, 0]);
			put(bodyGroup, new THREE.CylinderGeometry(0.045, 0.045, 1.18, 8), darkMat, [s * 0.64, 1.26, -0.72], [0.20, 0, 0]);
			put(bodyGroup, new THREE.CylinderGeometry(0.045, 0.045, 1.28, 8), darkMat, [s * 0.64, 1.80, -0.06], [Math.PI / 2, 0, 0]);
		}
		put(bodyGroup, new THREE.BoxGeometry(1.32, 0.08, 0.10), darkMat, [0, 1.80, 0.56]);
		for (const sx of [-0.36, 0, 0.36]) put(bodyGroup, new THREE.SphereGeometry(0.11, 8, 8), headLightMat, [sx, 1.90, 0.60]);
		// Rear spare off-road tire
		put(bodyGroup, new THREE.CylinderGeometry(0.36, 0.36, 0.22, 14), tireMat, [0, 0.94, -1.26], [Math.PI / 2, 0, 0]);
		spkmodAddWheelPair(THREE, bodyGroup, 0.86, 0.42, 0.88, 0.42, 0.30, tireMat, rimMat, wheels);
		spkmodAddWheelPair(THREE, bodyGroup, 0.88, 0.46, -0.84, 0.46, 0.34, tireMat, rimMat, wheels);
		return { seatOffsetY: 0.44, wheelRadius: 0.44 };
	} else if (builderName === "vintageBeetle") {
		const wht = spkmodVehMat(THREE, 0xf8fafc);
		put(bodyGroup, new THREE.SphereGeometry(0.88, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.56), paintMat, [0, 0.36, 0], null, [0.92, 0.84, 1.48]);
		put(bodyGroup, new THREE.BoxGeometry(1.48, 0.38, 2.34), paintMat, [0, 0.48, 0]);
		// Rounded bug windshield & folded convertible soft-top
		put(bodyGroup, new THREE.BoxGeometry(1.16, 0.42, 0.10), glassMat, [0, 0.98, 0.48], [-0.35, 0, 0]);
		put(bodyGroup, new THREE.CylinderGeometry(0.24, 0.24, 1.18, 12), wht, [0, 0.88, -0.82], [0, 0, Math.PI / 2]);
		for (const sx of [-0.54, 0.54]) {
			put(bodyGroup, new THREE.SphereGeometry(0.17, 10, 8), headLightMat, [sx, 0.62, 1.18]);
			put(bodyGroup, new THREE.SphereGeometry(0.14, 10, 8), tailLightMat, [sx, 0.56, -1.16]);
		}
		put(bodyGroup, new THREE.BoxGeometry(1.46, 0.10, 0.14), chromeMat, [0, 0.36, 1.28]);
		spkmodAddWheelPair(THREE, bodyGroup, 0.78, 0.32, 0.76, 0.32, 0.22, tireMat, wht, wheels);
		spkmodAddWheelPair(THREE, bodyGroup, 0.78, 0.32, -0.76, 0.32, 0.22, tireMat, wht, wheels);
		return { seatOffsetY: 1.02, wheelRadius: 0.32 };
	} else if (builderName === "tacoTruck") {
		const wht = spkmodVehMat(THREE, 0xfefce8), shell = spkmodVehMat(THREE, 0xfacc15), meat = spkmodVehMat(THREE, 0x7c2d12), letM = spkmodVehMat(THREE, 0x22c55e), tom = spkmodVehMat(THREE, 0xef4444);
		put(bodyGroup, new THREE.BoxGeometry(1.56, 1.24, 2.74), wht, [0, 0.94, 0]);
		put(bodyGroup, new THREE.BoxGeometry(1.60, 0.40, 2.76), paintMat, [0, 0.58, 0]);
		put(bodyGroup, new THREE.BoxGeometry(1.44, 0.44, 0.78), glassMat, [0, 1.24, 0.98]);
		// Festive serving awning on right side
		put(bodyGroup, new THREE.BoxGeometry(0.56, 0.08, 1.48), tom, [0.98, 1.42, -0.22], [0, 0, -0.35]);
		// Giant spinning rooftop hard-shell taco (upright U-shape)!
		const roofTaco = new THREE.Group();
		roofTaco.position.set(0, 1.62, -0.18);
		put(roofTaco, new THREE.CylinderGeometry(0.46, 0.46, 0.32, 16, 1, false, 0, Math.PI), shell, [0, 0.48, 0], [0, 0, -Math.PI / 2]);
		put(roofTaco, new THREE.BoxGeometry(0.24, 0.20, 0.82), meat, [0, 0.42, 0]);
		put(roofTaco, new THREE.BoxGeometry(0.28, 0.14, 0.78), letM, [0, 0.54, 0]);
		for (const tz of [-0.24, 0, 0.24]) put(roofTaco, new THREE.SphereGeometry(0.085, 8, 8), tom, [0, 0.62, tz]);
		bodyGroup.add(roofTaco);
		animParts.push({ type: "spinY", node: roofTaco, speed: 2.0 });
		spkmodAddWheelPair(THREE, bodyGroup, 0.80, 0.34, 0.86, 0.34, 0.22, tireMat, rimMat, wheels);
		spkmodAddWheelPair(THREE, bodyGroup, 0.80, 0.34, -0.86, 0.34, 0.22, tireMat, rimMat, wheels);
		return { seatOffsetY: 1.64, wheelRadius: 0.34 };
	} else if (builderName === "towTruck") {
		const amber = new THREE.MeshBasicMaterial({ color: 0xf59e0b });
		put(bodyGroup, new THREE.BoxGeometry(1.54, 0.54, 2.74), darkMat, [0, 0.56, 0]);
		put(bodyGroup, new THREE.BoxGeometry(1.48, 0.86, 1.18), paintMat, [0, 1.18, 0.72]);
		put(bodyGroup, new THREE.BoxGeometry(1.40, 0.40, 1.22), glassMat, [0, 1.28, 0.74]);
		// Angled crane boom + hanging steel tow hook!
		put(bodyGroup, new THREE.BoxGeometry(0.24, 0.24, 1.66), paintMat, [0, 1.32, -0.68], [0.58, 0, 0]);
		put(bodyGroup, new THREE.CylinderGeometry(0.03, 0.03, 0.76, 8), chromeMat, [0, 1.36, -1.42]);
		put(bodyGroup, new THREE.TorusGeometry(0.14, 0.04, 8, 12, Math.PI * 1.4), chromeMat, [0, 0.92, -1.42]);
		const beacon = put(bodyGroup, new THREE.CylinderGeometry(0.12, 0.14, 0.18, 10), amber, [0, 1.70, 0.72]);
		animParts.push({ type: "pulseScale", node: beacon, speed: 9.0, amp: 0.24 });
		spkmodAddWheelPair(THREE, bodyGroup, 0.80, 0.36, 0.88, 0.36, 0.24, tireMat, rimMat, wheels);
		spkmodAddWheelPair(THREE, bodyGroup, 0.80, 0.36, -0.84, 0.36, 0.26, tireMat, rimMat, wheels);
		return { seatOffsetY: 1.64, wheelRadius: 0.36 };
	} else if (builderName === "camperVan") {
		const cream = spkmodVehMat(THREE, 0xfefce8), board = spkmodVehMat(THREE, 0xfacc15), stripe = spkmodVehMat(THREE, 0x0ea5e9);
		put(bodyGroup, new THREE.BoxGeometry(1.56, 0.62, 2.74), paintMat, [0, 0.64, 0]);
		put(bodyGroup, new THREE.BoxGeometry(1.52, 0.66, 2.68), cream, [0, 1.26, 0]);
		put(bodyGroup, new THREE.BoxGeometry(1.56, 0.42, 2.28), glassMat, [0, 1.28, 0.08]);
		for (const sx of [-0.46, 0.46]) put(bodyGroup, new THREE.SphereGeometry(0.16, 10, 8), headLightMat, [sx, 0.70, 1.38]);
		// Roof rack + bright surfboard strapped on top!
		put(bodyGroup, new THREE.BoxGeometry(1.24, 0.06, 1.66), chromeMat, [0, 1.64, -0.14]);
		put(bodyGroup, new THREE.SphereGeometry(0.32, 14, 10), board, [0, 1.74, -0.06], null, [1.25, 0.24, 3.35]);
		put(bodyGroup, new THREE.BoxGeometry(0.14, 0.16, 1.98), stripe, [0, 1.75, -0.06]);
		spkmodAddWheelPair(THREE, bodyGroup, 0.80, 0.34, 0.86, 0.34, 0.22, tireMat, cream, wheels);
		spkmodAddWheelPair(THREE, bodyGroup, 0.80, 0.34, -0.86, 0.34, 0.22, tireMat, cream, wheels);
		return { seatOffsetY: 1.64, wheelRadius: 0.34 };
	} else if (builderName === "muscleCar") {
		put(bodyGroup, new THREE.BoxGeometry(1.62, 0.48, 2.86), paintMat, [0, 0.52, 0]);
		put(bodyGroup, new THREE.BoxGeometry(1.30, 0.42, 1.12), glassMat, [0, 0.90, -0.22]);
		put(bodyGroup, new THREE.BoxGeometry(1.34, 0.10, 1.04), paintMat, [0, 1.12, -0.24]);
		// Twin racing stripes
		for (const sx of [-0.22, 0.22]) put(bodyGroup, new THREE.BoxGeometry(0.14, 0.50, 2.88), darkMat, [sx, 0.52, 0]);
		// Huge chrome supercharger blower sticking out of the hood!
		put(bodyGroup, new THREE.BoxGeometry(0.54, 0.36, 0.62), chromeMat, [0, 0.88, 0.72]);
		put(bodyGroup, new THREE.BoxGeometry(0.56, 0.18, 0.12), tailLightMat, [0, 0.96, 1.04]);
		const pulley = put(bodyGroup, new THREE.CylinderGeometry(0.14, 0.14, 0.08, 12), darkMat, [0, 0.82, 1.06], [Math.PI / 2, 0, 0]);
		animParts.push({ type: "spinZ", node: pulley, speed: 12.0 });
		for (const sx of [-0.56, 0.56]) {
			put(bodyGroup, new THREE.BoxGeometry(0.32, 0.14, 0.08), headLightMat, [sx, 0.54, 1.44]);
			put(bodyGroup, new THREE.BoxGeometry(0.34, 0.14, 0.08), tailLightMat, [sx, 0.54, -1.44]);
		}
		spkmodAddWheelPair(THREE, bodyGroup, 0.84, 0.32, 0.88, 0.32, 0.24, tireMat, rimMat, wheels);
		spkmodAddWheelPair(THREE, bodyGroup, 0.88, 0.38, -0.88, 0.38, 0.32, tireMat, rimMat, wheels);
		return { seatOffsetY: 1.18, wheelRadius: 0.35 };
	} else if (builderName === "doubleBus") {
		put(bodyGroup, new THREE.BoxGeometry(1.62, 1.98, 3.16), paintMat, [0, 1.32, 0]);
		put(bodyGroup, new THREE.BoxGeometry(1.66, 0.12, 3.18), spkmodVehMat(THREE, 0xfef08a), [0, 1.30, 0]);
		// Two stacked decks of panoramic windows!
		put(bodyGroup, new THREE.BoxGeometry(1.66, 0.42, 2.74), glassMat, [0, 0.98, 0.04]);
		put(bodyGroup, new THREE.BoxGeometry(1.66, 0.46, 2.86), glassMat, [0, 1.88, 0.04]);
		put(bodyGroup, new THREE.BoxGeometry(1.12, 0.18, 0.08), headLightMat, [0, 2.22, 1.58]);
		spkmodAddWheelPair(THREE, bodyGroup, 0.82, 0.36, 1.02, 0.36, 0.24, tireMat, rimMat, wheels);
		spkmodAddWheelPair(THREE, bodyGroup, 0.82, 0.36, -1.02, 0.36, 0.24, tireMat, rimMat, wheels);
		return { seatOffsetY: 2.38, wheelRadius: 0.36 };
	} else if (builderName === "driftJdm") {
		const neon = spkmodVehMat(THREE, colorHex, { emissive: colorHex, emissiveIntensity: 0.95 });
		put(bodyGroup, new THREE.BoxGeometry(1.64, 0.38, 2.72), paintMat, [0, 0.42, 0]);
		put(bodyGroup, new THREE.BoxGeometry(1.24, 0.38, 1.18), glassMat, [0, 0.76, -0.14]);
		put(bodyGroup, new THREE.BoxGeometry(1.56, 0.08, 0.28), darkMat, [0, 0.24, 1.34]); // front splitter
		// Massive carbon GT drift wing!
		put(bodyGroup, new THREE.BoxGeometry(1.74, 0.07, 0.34), darkMat, [0, 1.06, -1.24]);
		for (const sx of [-0.52, 0.52]) put(bodyGroup, new THREE.BoxGeometry(0.08, 0.46, 0.16), darkMat, [sx, 0.82, -1.22]);
		// Pulsing neon street underglow!
		const underglow = put(bodyGroup, new THREE.BoxGeometry(1.66, 0.05, 2.54), neon, [0, 0.16, 0]);
		animParts.push({ type: "pulseScale", node: underglow, speed: 5.5, amp: 0.05 });
		for (const sx of [-0.54, 0.54]) {
			put(bodyGroup, new THREE.BoxGeometry(0.36, 0.10, 0.08), headLightMat, [sx, 0.48, 1.38]);
			put(bodyGroup, new THREE.BoxGeometry(0.38, 0.10, 0.08), tailLightMat, [sx, 0.48, -1.38]);
		}
		spkmodAddWheelPair(THREE, bodyGroup, 0.86, 0.28, 0.86, 0.28, 0.24, tireMat, neon, wheels);
		spkmodAddWheelPair(THREE, bodyGroup, 0.86, 0.28, -0.86, 0.28, 0.26, tireMat, neon, wheels);
		return { seatOffsetY: 1.00, wheelRadius: 0.28 };
	} else if (builderName === "steamroller") {
		const catY = spkmodVehMat(THREE, 0xeab308), steel = spkmodVehMat(THREE, 0x94a3b8);
		put(bodyGroup, new THREE.BoxGeometry(1.24, 0.68, 1.62), catY, [0, 0.86, -0.44]);
		put(bodyGroup, new THREE.BoxGeometry(1.18, 0.10, 1.18), darkMat, [0, 1.92, -0.44]);
		for (const [x, z] of [[-0.52, 0.08], [0.52, 0.08], [-0.52, -0.96], [0.52, -0.96]]) {
			put(bodyGroup, new THREE.CylinderGeometry(0.05, 0.05, 0.82, 8), darkMat, [x, 1.50, z]);
		}
		put(bodyGroup, new THREE.CylinderGeometry(0.08, 0.10, 0.86, 10), darkMat, [0.46, 1.48, 0.16]);
		// Giant rolling front steel road drum!
		const drum = new THREE.Group();
		drum.position.set(0, 0.56, 0.92);
		put(drum, new THREE.CylinderGeometry(0.56, 0.56, 1.68, 22), steel, null, [0, 0, Math.PI / 2]);
		put(drum, new THREE.BoxGeometry(1.70, 0.14, 0.14), darkMat);
		bodyGroup.add(drum);
		animParts.push({ type: "rollForward", node: drum, radius: 0.56 });
		for (const sx of [-0.88, 0.88]) put(bodyGroup, new THREE.BoxGeometry(0.14, 0.34, 1.18), catY, [sx, 0.66, 0.44]);
		spkmodAddWheelPair(THREE, bodyGroup, 0.76, 0.46, -0.78, 0.46, 0.32, tireMat, catY, wheels);
		return { seatOffsetY: 1.98, wheelRadius: 0.46, extra: { chugAmp: 0.05 } };
	} else if (builderName === "cementMixer") {
		const wht = spkmodVehMat(THREE, 0xf8fafc), amber = new THREE.MeshBasicMaterial({ color: 0xf59e0b });
		put(bodyGroup, new THREE.BoxGeometry(1.52, 0.42, 2.86), darkMat, [0, 0.50, 0]);
		put(bodyGroup, new THREE.BoxGeometry(1.48, 0.92, 1.06), paintMat, [0, 1.12, 0.92]);
		put(bodyGroup, new THREE.BoxGeometry(1.40, 0.40, 1.10), glassMat, [0, 1.24, 0.94]);
		const beacon = put(bodyGroup, new THREE.CylinderGeometry(0.11, 0.13, 0.16, 10), amber, [0, 1.66, 0.92]);
		animParts.push({ type: "pulseScale", node: beacon, speed: 8.5, amp: 0.22 });
		// Tilted spinning striped concrete mixer barrel!
		const mixerTilt = new THREE.Group();
		mixerTilt.position.set(0, 1.28, -0.44);
		mixerTilt.rotation.x = 0.32;
		const mixerSpin = new THREE.Group();
		mixerTilt.add(mixerSpin);
		put(mixerSpin, new THREE.CylinderGeometry(0.54, 0.68, 1.56, 18), wht, [0, 0, 0], [Math.PI / 2, 0, 0]);
		put(mixerSpin, new THREE.TorusGeometry(0.64, 0.08, 8, 18), paintMat, [0, 0, -0.24]);
		put(mixerSpin, new THREE.TorusGeometry(0.60, 0.08, 8, 18), paintMat, [0, 0, 0.26]);
		put(mixerSpin, new THREE.BoxGeometry(1.30, 0.14, 0.14), paintMat, [0, 0, 0]);
		bodyGroup.add(mixerTilt);
		animParts.push({ type: "spinZ", node: mixerSpin, speed: 3.5 });
		spkmodAddWheelPair(THREE, bodyGroup, 0.80, 0.34, 0.98, 0.34, 0.24, tireMat, rimMat, wheels);
		spkmodAddWheelPair(THREE, bodyGroup, 0.80, 0.34, -0.82, 0.34, 0.26, tireMat, rimMat, wheels);
		return { seatOffsetY: 1.64, wheelRadius: 0.34 };
	} else if (builderName === "stretchLimo") {
		put(bodyGroup, new THREE.BoxGeometry(1.52, 0.48, 4.18), paintMat, [0, 0.50, 0]);
		put(bodyGroup, new THREE.BoxGeometry(1.36, 0.48, 2.54), paintMat, [0, 0.94, -0.14]);
		put(bodyGroup, new THREE.BoxGeometry(1.40, 0.36, 2.42), darkMat, [0, 0.95, -0.14]);
		// Hood ornament & retro VIP rear boomerang TV antenna
		put(bodyGroup, new THREE.OctahedronGeometry(0.10, 0), spkmodVehMat(THREE, 0xfacc15), [0, 0.82, 1.96]);
		for (const s of [-1, 1]) put(bodyGroup, new THREE.BoxGeometry(0.06, 0.06, 0.54), chromeMat, [s * 0.24, 1.24, -1.68], [0, s * 0.55, 0]);
		for (const sx of [-0.52, 0.52]) {
			put(bodyGroup, new THREE.BoxGeometry(0.28, 0.14, 0.08), headLightMat, [sx, 0.54, 2.10]);
			put(bodyGroup, new THREE.BoxGeometry(0.28, 0.14, 0.08), tailLightMat, [sx, 0.54, -2.10]);
		}
		spkmodAddWheelPair(THREE, bodyGroup, 0.78, 0.32, 1.42, 0.32, 0.22, tireMat, rimMat, wheels);
		spkmodAddWheelPair(THREE, bodyGroup, 0.78, 0.32, -1.42, 0.32, 0.22, tireMat, rimMat, wheels);
		return { seatOffsetY: 1.24, wheelRadius: 0.32 };
	} else if (builderName === "swatVan") {
		const navy = spkmodVehMat(THREE, 0x1e293b), armor = spkmodVehMat(THREE, 0x334155);
		put(bodyGroup, new THREE.BoxGeometry(1.66, 1.24, 3.04), navy, [0, 0.98, 0]);
		put(bodyGroup, new THREE.BoxGeometry(1.72, 0.42, 2.98), armor, [0, 0.62, 0]);
		put(bodyGroup, new THREE.BoxGeometry(1.48, 0.28, 0.12), glassMat, [0, 1.28, 1.52]);
		// Front heavy steel ramming bullbar
		put(bodyGroup, new THREE.BoxGeometry(1.52, 0.44, 0.22), darkMat, [0, 0.60, 1.62]);
		// Flashing tactical strobes
		const sr = put(bodyGroup, new THREE.BoxGeometry(0.36, 0.16, 0.20), new THREE.MeshBasicMaterial({ color: 0xff2233 }), [-0.32, 1.68, 1.18]);
		const sb = put(bodyGroup, new THREE.BoxGeometry(0.36, 0.16, 0.20), new THREE.MeshBasicMaterial({ color: 0x2277ff }), [0.32, 1.68, 1.18]);
		animParts.push({ type: "siren", red: sr, blue: sb });
		spkmodAddWheelPair(THREE, bodyGroup, 0.86, 0.40, 1.02, 0.40, 0.28, tireMat, armor, wheels);
		spkmodAddWheelPair(THREE, bodyGroup, 0.86, 0.40, -1.02, 0.40, 0.28, tireMat, armor, wheels);
		return { seatOffsetY: 1.72, wheelRadius: 0.40 };
	} else if (builderName === "cyberPickup") {
		const ledW = spkmodVehMat(THREE, 0xffffff, { emissive: 0xe0f2fe, emissiveIntensity: 0.95 });
		// Unmistakable sharp low-poly wedge truck silhouette!
		put(bodyGroup, new THREE.BoxGeometry(1.66, 0.56, 3.06), paintMat, [0, 0.64, 0]);
		put(bodyGroup, new THREE.BoxGeometry(1.58, 0.18, 1.64), paintMat, [0, 1.18, 0.58], [-0.36, 0, 0]);
		put(bodyGroup, new THREE.BoxGeometry(1.58, 0.18, 1.88), paintMat, [0, 1.16, -0.68], [0.28, 0, 0]);
		put(bodyGroup, new THREE.BoxGeometry(1.52, 0.42, 1.48), darkMat, [0, 1.06, 0.04]);
		// Full-width LED lightbars front & back!
		put(bodyGroup, new THREE.BoxGeometry(1.62, 0.10, 0.08), ledW, [0, 0.82, 1.54]);
		put(bodyGroup, new THREE.BoxGeometry(1.62, 0.10, 0.08), tailLightMat, [0, 0.86, -1.54]);
		spkmodAddWheelPair(THREE, bodyGroup, 0.88, 0.38, 1.02, 0.38, 0.28, tireMat, darkMat, wheels);
		spkmodAddWheelPair(THREE, bodyGroup, 0.88, 0.38, -1.02, 0.38, 0.28, tireMat, darkMat, wheels);
		return { seatOffsetY: 1.42, wheelRadius: 0.38 };
	} else if (builderName === "formulaOne") {
		put(bodyGroup, new THREE.BoxGeometry(0.68, 0.34, 2.86), paintMat, [0, 0.38, 0]);
		put(bodyGroup, new THREE.ConeGeometry(0.36, 1.08, 4), paintMat, [0, 0.36, 1.84], [Math.PI / 2, Math.PI / 4, 0]);
		for (const s of [-1, 1]) put(bodyGroup, new THREE.BoxGeometry(0.42, 0.32, 1.38), paintMat, [s * 0.52, 0.36, -0.18]);
		// Wide multi-tier front wing + tall rear DRS wing + cockpit halo!
		put(bodyGroup, new THREE.BoxGeometry(1.88, 0.07, 0.38), darkMat, [0, 0.20, 1.76]);
		put(bodyGroup, new THREE.BoxGeometry(1.42, 0.08, 0.34), paintMat, [0, 0.96, -1.36]);
		for (const s of [-1, 1]) put(bodyGroup, new THREE.BoxGeometry(0.08, 0.54, 0.30), darkMat, [s * 0.68, 0.72, -1.36]);
		put(bodyGroup, new THREE.TorusGeometry(0.36, 0.045, 8, 16, Math.PI), darkMat, [0, 0.66, 0.14], [Math.PI / 2, 0, 0]);
		put(bodyGroup, new THREE.BoxGeometry(0.28, 0.38, 0.64), paintMat, [0, 0.76, -0.58]);
		spkmodAddWheelPair(THREE, bodyGroup, 0.90, 0.30, 1.12, 0.30, 0.28, tireMat, rimMat, wheels);
		spkmodAddWheelPair(THREE, bodyGroup, 0.94, 0.34, -0.96, 0.34, 0.34, tireMat, rimMat, wheels);
		return { seatOffsetY: 0.76, wheelRadius: 0.32 };
	}

	// ========================================================================
	// D. 5 NEW AIR & SCI-FI SHOWSTOPPERS
	// ========================================================================
	if (builderName === "biplane") {
		const wood = spkmodVehMat(THREE, 0x92400e);
		put(bodyGroup, new THREE.CylinderGeometry(0.42, 0.20, 2.55, 14), paintMat, [0, 0.64, -0.08], [Math.PI / 2, 0, 0]);
		// Twin stacked wings + wooden struts
		put(bodyGroup, new THREE.BoxGeometry(3.15, 0.10, 0.76), paintMat, [0, 0.56, 0.34]);
		put(bodyGroup, new THREE.BoxGeometry(3.15, 0.10, 0.76), paintMat, [0, 1.38, 0.42]);
		for (const sx of [-1.18, 1.18]) put(bodyGroup, new THREE.CylinderGeometry(0.035, 0.035, 0.84, 8), wood, [sx, 0.97, 0.38]);
		// Tail fin & horizontal stabilizer
		put(bodyGroup, new THREE.BoxGeometry(1.12, 0.08, 0.42), paintMat, [0, 0.70, -1.24]);
		put(bodyGroup, new THREE.BoxGeometry(0.08, 0.64, 0.48), paintMat, [0, 0.96, -1.24]);
		// Fast-spinning front propeller!
		const prop = new THREE.Group();
		prop.position.set(0, 0.64, 1.24);
		put(prop, new THREE.BoxGeometry(1.24, 0.12, 0.04), wood);
		put(prop, new THREE.SphereGeometry(0.14, 10, 8), chromeMat);
		bodyGroup.add(prop);
		animParts.push({ type: "spinZ", node: prop, speed: 24.0 });
		spkmodAddWheelPair(THREE, bodyGroup, 0.46, 0.18, 0.64, 0.18, 0.10, tireMat, rimMat, wheels);
		return { seatOffsetY: 1.04, hoverY: 0.46, hoverAmp: 0.12 };
	} else if (builderName === "rocketSled") {
		const flameM = new THREE.MeshBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0.9 });
		const coreM = new THREE.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0.92 });
		put(bodyGroup, new THREE.CylinderGeometry(0.36, 0.48, 2.25, 16), paintMat, [0, 0.44, 0], [Math.PI / 2, 0, 0]);
		put(bodyGroup, new THREE.ConeGeometry(0.36, 0.78, 16), chromeMat, [0, 0.44, 1.50], [Math.PI / 2, 0, 0]);
		put(bodyGroup, new THREE.BoxGeometry(0.62, 0.30, 0.76), glassMat, [0, 0.76, 0.24], [-0.22, 0, 0]);
		for (const s of [-1, 1]) {
			put(bodyGroup, new THREE.CylinderGeometry(0.24, 0.28, 1.66, 14), chromeMat, [s * 0.68, 0.42, -0.34], [Math.PI / 2, 0, 0]);
			put(bodyGroup, new THREE.ConeGeometry(0.24, 0.46, 14), paintMat, [s * 0.68, 0.42, 0.70], [Math.PI / 2, 0, 0]);
			const fl = put(bodyGroup, new THREE.ConeGeometry(0.22, 0.96, 10), flameM, [s * 0.68, 0.42, -1.62], [-Math.PI / 2, 0, 0]);
			const fl2 = put(bodyGroup, new THREE.ConeGeometry(0.12, 0.56, 8), coreM, [s * 0.68, 0.42, -1.46], [-Math.PI / 2, 0, 0]);
			animParts.push({ type: "flamePulse", node: fl });
			animParts.push({ type: "flamePulse", node: fl2 });
		}
		return { seatOffsetY: 0.86, hoverY: 0.34, hoverAmp: 0.09 };
	} else if (builderName === "zeppelin") {
		const wood = spkmodVehMat(THREE, 0x78350f), brass = spkmodVehMat(THREE, 0xd97706);
		// Hanging passenger gondola + suspension rigging
		put(bodyGroup, new THREE.BoxGeometry(1.06, 0.58, 1.68), wood, [0, 0.42, 0]);
		put(bodyGroup, new THREE.BoxGeometry(1.12, 0.12, 1.72), brass, [0, 0.70, 0]);
		for (const [x, z] of [[-0.46, 0.62], [0.46, 0.62], [-0.46, -0.62], [0.46, -0.62]]) {
			put(bodyGroup, new THREE.CylinderGeometry(0.025, 0.025, 1.65, 6), brass, [x, 1.50, z]);
		}
		// Grand overhead steampunk blimp envelope + brass rings + tail fins
		put(bodyGroup, new THREE.SphereGeometry(1.12, 20, 16), paintMat, [0, 3.06, 0], null, [0.95, 0.95, 2.05]);
		for (const sz of [-0.92, 0, 0.92]) put(bodyGroup, new THREE.TorusGeometry(sz === 0 ? 1.08 : 0.96, 0.06, 8, 22), brass, [0, 3.06, sz]);
		put(bodyGroup, new THREE.BoxGeometry(2.15, 0.08, 0.68), brass, [0, 3.06, -1.86]);
		put(bodyGroup, new THREE.BoxGeometry(0.08, 1.64, 0.68), brass, [0, 3.06, -1.86]);
		// Twin spinning brass side propellers!
		for (const s of [-1, 1]) {
			const prop = new THREE.Group();
			prop.position.set(s * 0.72, 0.50, -0.34);
			put(prop, new THREE.BoxGeometry(0.64, 0.10, 0.04), brass);
			put(prop, new THREE.BoxGeometry(0.10, 0.64, 0.04), brass);
			bodyGroup.add(prop);
			animParts.push({ type: "spinZ", node: prop, speed: s * 16.0 });
		}
		return { seatOffsetY: 0.66, hoverY: 0.42, hoverAmp: 0.16 };
	} else if (builderName === "crescentMoon") {
		const moonM = spkmodVehMat(THREE, 0xfde047, { emissive: 0xf59e0b, emissiveIntensity: 0.48 });
		const starM = spkmodVehMat(THREE, 0xfef9c3, { emissive: 0xfde047, emissiveIntensity: 0.95 });
		// Sculpted glowing crescent moon cradle!
		put(bodyGroup, new THREE.TorusGeometry(1.06, 0.28, 14, 26, Math.PI * 1.22), moonM, [0, 1.06, 0], [0, Math.PI / 2, Math.PI * 0.88]);
		put(bodyGroup, new THREE.ConeGeometry(0.24, 0.46, 10), moonM, [0, 1.98, 0.72], [1.15, 0, 0]);
		put(bodyGroup, new THREE.ConeGeometry(0.24, 0.46, 10), moonM, [0, 1.72, -0.96], [-0.95, 0, 0]);
		// Dangling twinkling star from upper moon horn!
		put(bodyGroup, new THREE.CylinderGeometry(0.018, 0.018, 0.46, 6), starM, [0, 1.74, 0.88]);
		const star = put(bodyGroup, new THREE.OctahedronGeometry(0.20, 0), starM, [0, 1.46, 0.88]);
		animParts.push({ type: "spinY", node: star, speed: 3.2 });
		animParts.push({ type: "bobY", node: star, baseY: 1.46, speed: 3.8, amp: 0.08 });
		return { seatOffsetY: 0.46, hoverY: 0.56, hoverAmp: 0.16 };
	} else if (builderName === "starfighter") {
		const plasma = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.92 });
		const laser = spkmodVehMat(THREE, 0xf43f5e, { emissive: 0xef4444, emissiveIntensity: 0.9 });
		put(bodyGroup, new THREE.BoxGeometry(0.76, 0.46, 2.54), paintMat, [0, 0.54, -0.10]);
		put(bodyGroup, new THREE.ConeGeometry(0.46, 1.32, 4), paintMat, [0, 0.54, 1.82], [Math.PI / 2, Math.PI / 4, 0]);
		put(bodyGroup, new THREE.SphereGeometry(0.44, 14, 10), glassMat, [0, 0.84, 0.22], null, [0.85, 0.75, 1.45]);
		// Quad swept X-style laser wings + wingtip cannons + plasma engines!
		for (const s of [-1, 1]) {
			for (const dy of [-1, 1]) {
				put(bodyGroup, new THREE.BoxGeometry(1.52, 0.08, 0.74), paintMat, [s * 1.06, 0.54 + dy * 0.34, -0.54], [0, 0, s * dy * 0.28]);
				put(bodyGroup, new THREE.CylinderGeometry(0.04, 0.04, 0.96, 8), laser, [s * 1.78, 0.54 + dy * 0.54, -0.22], [Math.PI / 2, 0, 0]);
			}
			put(bodyGroup, new THREE.CylinderGeometry(0.18, 0.22, 0.88, 12), chromeMat, [s * 0.44, 0.54, -1.16], [Math.PI / 2, 0, 0]);
			const thr = put(bodyGroup, new THREE.ConeGeometry(0.17, 0.74, 10), plasma, [s * 0.44, 0.54, -1.94], [-Math.PI / 2, 0, 0]);
			animParts.push({ type: "flamePulse", node: thr });
		}
		return { seatOffsetY: 0.96, hoverY: 0.52, hoverAmp: 0.13 };
	} else if (builderName === "epicon") {
		return spkmodBuildEpicon(THREE, bodyGroup, animParts);
	} else if (builderName === "darknetHoverboard") {
		const deckMat = new THREE.MeshStandardMaterial({ color: 0x261c2a, roughness: 0.35, metalness: 0.45 });
		const pinkMat = new THREE.MeshBasicMaterial({ color: colorHex || 0xf494d4 });
		const cyanMat = new THREE.MeshBasicMaterial({ color: 0x67e8f9, transparent: true, opacity: 0.85 });
		const deck = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.10, 1.85), deckMat);
		deck.position.y = 0.06;
		bodyGroup.add(deck);
		for (const sx of [-1, 1]) {
			const rail = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.08, 1.72), pinkMat);
			rail.position.set(sx * 0.39, 0.07, 0);
			bodyGroup.add(rail);
		}
		for (const sz of [-0.55, 0.55]) {
			const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.28, 0.06, 14), cyanMat);
			pad.position.set(0, -0.02, sz);
			bodyGroup.add(pad);
		}
		const nose = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.10, 14), deckMat);
		nose.position.set(0, 0.06, 0.92);
		bodyGroup.add(nose);
		return { seatOffsetY: 0.36, hoverY: 0.28, hoverAmp: 0.06 };
	} else if (builderName === "urorong") {
		const model = new THREE.Group(); bodyGroup.add(model);
		spkmodBuildUrorong(THREE, model, 1.76, false);
		animParts.push({ type: "urorongSway", node: model.getObjectByName("urorongTail") },
			{ type: "wingFlap", node: model.getObjectByName("urorongTongue"), amp: 0.10, speed: 3.5 });
		return { seatOffsetY: 0, extra: { hopAmp: 0.008, alertBaseY: 2.20 } };
	} else if (builderName === "melun" || builderName === "uni" || builderName === "kidian" || builderName === "xion") {
		const model = new THREE.Group();
		bodyGroup.add(model);
		if (builderName === "melun") {
			spkmodBuildMelun(THREE, model, 1.82, false);
			animParts.push(
				{ type: "legWalk", node: model.getObjectByName("melunFootLeft"), side: -1 },
				{ type: "legWalk", node: model.getObjectByName("melunFootRight"), side: 1 }
			);
		} else if (builderName === "uni") {
			spkmodBuildUni(THREE, model, 1.76);
		} else if (builderName === "kidian") {
			spkmodBuildKidian(THREE, model, 1.76);
		} else {
			spkmodBuildXion(THREE, model, 1.76);
		}
		return { seatOffsetY: 0, extra: { hopAmp: 0.035, alertBaseY: 2.27 } };
	} else if (builderName === "uifiFrog") {
		// Iconic Trickcal "Ui-Fi" smooth metaball-SDF sculpted mochi frog (plump round head, broad brow pillows, fat round cheeks, flush glossy eyes, sequential 1-2-3 Wi-Fi waves!)
		const uifiTex = spkmodGetUifiTextures(THREE);
		const bodyMat = uifiTex?.skinTex
			? spkmodVehMat(THREE, 0xffffff, {
				map: uifiTex.skinTex,
				emissive: 0xffffff,
				emissiveMap: uifiTex.skinTex,
				emissiveIntensity: 0.30
			})
			: spkmodVehMat(THREE, 0xfdeee6, { emissive: 0xffe4d6, emissiveIntensity: 0.26 });
		const limbMat = spkmodVehMat(THREE, 0xfdeee6, { emissive: 0xffe8dc, emissiveIntensity: 0.28 });
		const eyeRimMat = spkmodVehMat(THREE, 0x3b4d2b, { emissive: 0x26341a, emissiveIntensity: 0.18 });
		const wifiMat = spkmodVehMat(THREE, 0x4b74d6, { emissive: 0x3b82f6, emissiveIntensity: 0.42 });

		// Helper: creates a smooth front-projected curved iris dome for the flush eyeballs
		const makeEyeCap = (radius, phiMax, mat) => {
			const geo = new THREE.SphereGeometry(radius, 22, 16, 0, Math.PI * 2, 0, phiMax);
			if (typeof geo.rotateX === "function") geo.rotateX(Math.PI / 2);
			const pos = geo.attributes && geo.attributes.position;
			const uv = geo.attributes && geo.attributes.uv;
			if (pos && uv && typeof pos.getX === "function" && typeof uv.setXY === "function") {
				const maxXY = (radius * Math.sin(phiMax)) || 1;
				for (let i = 0; i < pos.count; i++) {
					const x = pos.getX(i);
					const y = pos.getY(i);
					uv.setXY(i, 0.5 + (x / (2 * maxXY)), 0.5 + (y / (2 * maxXY)));
				}
				uv.needsUpdate = true;
			}
			return new THREE.Mesh(geo, mat);
		};

		// 1. Single seamlessly sculpted clay/metaball-SDF mochi frog body (zero pointy corners, zero seams, plump round back & cheeks!)
		// phiStart = -PI/2 puts u=0.50 on exact front (+Z) and hides the u=0/1 UV seam at exact back (-Z).
		const smin = (a, b, k) => {
			const h = Math.max(k - Math.abs(a - b), 0) / k;
			return Math.min(a, b) - h * h * k * 0.25;
		};
		const sdEllipsoid = (px, py, pz, cx, cy, cz, rx, ry, rz) => {
			const x = (px - cx) / rx, y = (py - cy) / ry, z = (pz - cz) / rz;
			const k0 = Math.hypot(x, y, z);
			if (k0 < 1e-6) return -Math.min(rx, ry, rz);
			const k1 = Math.hypot(x / rx, y / ry, z / rz);
			return k0 * (k0 - 1) / k1;
		};
		const sdFrog = (px, py, pz) => {
			// Main plump mochi body loaf (round back, soft full belly)
			let d = sdEllipsoid(px, py, pz, 0, 0.58, -0.05, 0.94, 0.54, 0.86);
			// Plump upper head / forehead dome (connects both brow arches smoothly & rounds out the back)
			d = smin(d, sdEllipsoid(px, py, pz, 0, 0.92, 0.14, 0.72, 0.39, 0.68), 0.26);
			// Twin broad, soft, rounded frog eye-brow pillows (no pointy cat ears!)
			for (const s of [-1, 1]) {
				d = smin(d, sdEllipsoid(px, py, pz, s * 0.45, 1.07, 0.44, 0.35, 0.33, 0.36), 0.22);
			}
			// Twin big, fat, ROUND pillowy cheeks (smooth marshmallows, no pointy triangle edges!)
			for (const s of [-1, 1]) {
				d = smin(d, sdEllipsoid(px, py, pz, s * 0.78, 0.56, 0.30, 0.48, 0.38, 0.46), 0.26);
			}
			// Soft flat mochi belly underside at y = 0.12
			const dBottom = 0.12 - py;
			const kb = 0.18;
			const hb = Math.max(kb - Math.abs(d - dBottom), 0) / kb;
			return Math.max(d, dBottom) + hb * hb * kb * 0.25;
		};

		const bodyGeo = new THREE.SphereGeometry(1, 60, 44, -Math.PI / 2);
		const posAttr = bodyGeo.attributes && bodyGeo.attributes.position;
		if (posAttr && typeof posAttr.getX === "function" && typeof posAttr.setXYZ === "function") {
			const ox = 0, oy = 0.66, oz = 0.06;
			for (let i = 0; i < posAttr.count; i++) {
				const nx = posAttr.getX(i);
				const ny = posAttr.getY(i);
				const nz = posAttr.getZ(i);
				let lo = 0.10, hi = 2.00;
				for (let it = 0; it < 16; it++) {
					const mid = (lo + hi) * 0.5;
					if (sdFrog(ox + nx * mid, oy + ny * mid, oz + nz * mid) < 0) lo = mid;
					else hi = mid;
				}
				const r = (lo + hi) * 0.5;
				posAttr.setXYZ(i, ox + nx * r, oy + ny * r, oz + nz * r);
			}
			posAttr.needsUpdate = true;
			if (typeof bodyGeo.computeVertexNormals === "function") {
				bodyGeo.computeVertexNormals();
			}
		}
		bodyGroup.add(new THREE.Mesh(bodyGeo, bodyMat));

		// 2. Compact, FLUSH, glossy round emerald eyes nestled softly inside the rounded cream brow domes (zero creepy bug-eye protrusion!)
		for (const s of [-1, 1]) {
			const eyeGroup = new THREE.Group();
			eyeGroup.position.set(s * 0.45, 1.08, 0.78);
			eyeGroup.rotation.set(-0.07, s * 0.14, 0);
			eyeGroup.scale.set(1.0, 1.0, 0.48);
			// Soft olive-brown shallow backing (tucked completely inside brow — no black goggle cylinder from side!)
			put(eyeGroup, new THREE.SphereGeometry(0.198, 18, 14), eyeRimMat, [0, 0, -0.02]);
			if (uifiTex?.eyeTex) {
				const eyeMat = new THREE.MeshBasicMaterial({
					map: uifiTex.eyeTex,
					transparent: false
				});
				const eyeCap = makeEyeCap(0.205, Math.PI * 0.48, eyeMat);
				eyeGroup.add(eyeCap);
			}
			bodyGroup.add(eyeGroup);
		}

		// 3. Soft sculpted mochi front arms (rounded capsules, no flat cylinder tops!) & tucked hind frog legs
		for (const s of [-1, 1]) {
			// Folded rear haunch nestled smoothly behind the fat cheek + neat flat webbed hind foot
			put(bodyGroup, new THREE.SphereGeometry(0.24, 14, 12), limbMat, [s * 0.90, 0.27, -0.24], [0, s * -0.22, s * 0.14], [0.72, 0.88, 1.12]);
			put(bodyGroup, new THREE.SphereGeometry(0.19, 12, 10), limbMat, [s * 0.92, 0.06, -0.04], [0, s * -0.32, 0], [1.18, 0.34, 0.95]);
			for (const tz of [-0.07, 0, 0.07]) {
				put(bodyGroup, new THREE.SphereGeometry(0.045, 8, 6), limbMat, [s * 1.05, 0.05, 0.04 + tz], null, [1.2, 0.55, 0.9]);
			}
			// Soft rounded inward-angled front arm ("/   \") — smooth sculpted ellipsoid + rounded paw (zero sharp cylinder edge!)
			put(bodyGroup, new THREE.SphereGeometry(0.125, 14, 12), limbMat, [s * 0.52, 0.25, 0.62], [0.36, 0, s * -0.46], [0.78, 1.55, 0.82]);
			put(bodyGroup, new THREE.SphereGeometry(0.105, 12, 10), limbMat, [s * 0.40, 0.08, 0.72], null, [1.10, 0.56, 1.15]);
			for (const tx of [-0.048, 0.048]) {
				put(bodyGroup, new THREE.SphereGeometry(0.042, 8, 6), limbMat, [s * 0.40 + tx, 0.05, 0.80], null, [0.95, 0.6, 1.25]);
			}
		}

		// 4. TWIN SEQUENTIAL 1 -> 2 -> 3 WI-FI WAVES cleanly above the soft rounded frog eye-brows!
		const wifiTiers = [[], [], []];
		const waveSpecs = [
			{ radius: 0.185, tube: 0.045, arc: Math.PI * 0.58 }, // 1: Small
			{ radius: 0.340, tube: 0.049, arc: Math.PI * 0.56 }, // 2: Medium
			{ radius: 0.500, tube: 0.053, arc: Math.PI * 0.54 }  // 3: Big
		];
		for (const s of [-1, 1]) {
			const emitter = new THREE.Group();
			emitter.position.set(s * 0.45, 1.42, 0.48);
			emitter.rotation.z = s * -0.16; // Slightly fanned outward like cute Wi-Fi eyebrows!
			bodyGroup.add(emitter);

			waveSpecs.forEach((ws, idx) => {
				const waveGroup = new THREE.Group();
				const arcMesh = new THREE.Mesh(new THREE.TorusGeometry(ws.radius, ws.tube, 10, 22, ws.arc), wifiMat);
				arcMesh.rotation.z = (Math.PI - ws.arc) * 0.5;
				waveGroup.add(arcMesh);
				const half = ws.arc * 0.5;
				const capX = Math.sin(half) * ws.radius;
				const capY = Math.cos(half) * ws.radius;
				for (const cs of [-1, 1]) {
					const cap = new THREE.Mesh(new THREE.SphereGeometry(ws.tube * 1.04, 8, 8), wifiMat);
					cap.position.set(cs * capX, capY, 0);
					waveGroup.add(cap);
				}
				emitter.add(waveGroup);
				wifiTiers[idx].push(waveGroup);
			});
		}

		animParts.push({ type: "wifiWave", tiers: wifiTiers, cycleSec: 1.5 });
		animParts.push({ type: "mochiSquish", node: bodyGroup });

		// Alert sprite floating cleanly above the big Wi-Fi waves
		const alertTex = spkmodGetAlertSpriteTexture(THREE, "!");
		const alertMat = new THREE.SpriteMaterial({ map: alertTex, transparent: true, depthTest: false, depthWrite: false });
		const alertSprite = new THREE.Sprite(alertMat);
		alertSprite.name = "spkmod_vehicle_alert_sprite";
		alertSprite.userData = Object.assign(alertSprite.userData || {}, { spkmodVehicleAlert: true, spkmodSkipNametagClear: true });
		alertSprite.renderOrder = 999;
		alertSprite.position.set(0, 2.58, 0);
		alertSprite.scale.set(0.78, 0.78, 1);
		alertSprite.visible = false;
		root.add(alertSprite);

		return {
			seatOffsetY: 0,
			extra: {
				isMgsBox: true,
				isUifiFrog: true,
				leftFoot: null,
				rightFoot: null,
				hopAmp: 0.14,
				alertSprite,
				alertBaseY: 2.58
			}
		};
	}
	return null;
}

function spkmodBuildEpicon(THREE, bodyGroup, animParts, makeMaterial = color => spkmodVehMat(THREE, color)) {
	const pink = makeMaterial(0xf5b3cf);
	const muzzle = makeMaterial(0xffc6dc);
	const rose = makeMaterial(0xe887ad);
	const blush = makeMaterial(0xffa29f);
	const cream = makeMaterial(0xfff7f1);
	const blue = makeMaterial(0xaedcf4);
	const brown = makeMaterial(0x49252e);
	const gold = makeMaterial(0xffcf66);
	const brass = makeMaterial(0xb2783b);
	const silver = makeMaterial(0xffe7ae);

	const addMesh = (parent, geometry, material, x, y, z) => {
		const mesh = new THREE.Mesh(geometry, material);
		mesh.position.set(x, y, z);
		parent.add(mesh);
		return mesh;
	};
	const oval = (parent, material, x, y, z, sx, sy, sz) => {
		const mesh = addMesh(parent, new THREE.SphereGeometry(1, 24, 16), material, x, y, z);
		mesh.scale.set(sx, sy, sz);
		return mesh;
	};

	oval(bodyGroup, pink, 0, 0.67, 0, 0.44, 0.55, 0.39);
	oval(bodyGroup, cream, 0, 0.64, 0.295, 0.335, 0.435, 0.15);
	oval(bodyGroup, blue, 0, 0.39, -0.40, 0.17, 0.14, 0.25).rotation.x = -0.4;
	oval(bodyGroup, blue, 0, 1.41, -0.21, 0.34, 0.40, 0.27).rotation.x = 0.28;
	oval(bodyGroup, blue, 0, 1.16, -0.26, 0.27, 0.29, 0.20).rotation.x = -0.26;
	oval(bodyGroup, pink, 0, 1.36, 0.10, 0.46, 0.37, 0.43);
	oval(bodyGroup, muzzle, 0, 1.32, 0.425, 0.379, 0.275, 0.39);

	// The tapered horn has a raised spiral, like the horn in the reference.
	const hornProfile = [[0, 0], [0.105, 0], [0.103, 0.045], [0.078, 0.135], [0.04, 0.237], [0.02, 0.278], [0, 0.29]];
	const horn = new THREE.Group();
	horn.position.set(0, 1.63, 0.31);
	horn.rotation.x = 0.23;
	bodyGroup.add(horn);
	const profile = hornProfile.map(([radius, y]) => new THREE.Vector2(radius, y));
	addMesh(horn, new THREE.LatheGeometry(profile, 32), rose, 0, 0, 0);
	const spiral = Array.from({ length: 32 }, (_, i) => {
		const fraction = i / 31;
		const y = 0.037 + fraction * 0.216;
		const upper = hornProfile.findIndex(([, height]) => height > y);
		const [lowRadius, lowY] = hornProfile[upper - 1];
		const [highRadius, highY] = hornProfile[upper];
		const radius = lowRadius + (highRadius - lowRadius) * (y - lowY) / (highY - lowY);
		const angle = fraction * Math.PI * 4 + Math.PI;
		return new THREE.Vector3(Math.cos(angle) * radius, y, Math.sin(angle) * radius);
	});
	addMesh(horn, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(spiral), 40, 0.009, 8, false), muzzle, 0, 0, 0);

	for (const side of [-1, 1]) {
		const ear = new THREE.Group();
		ear.position.set(side * 0.31, 1.66, 0.045);
		ear.rotation.z = -side * 0.38;
		bodyGroup.add(ear);
		oval(ear, pink, 0, 0.058, 0, 0.105, 0.206, 0.09);
		oval(ear, rose, 0, 0.083, 0.066, 0.061, 0.127, 0.032);

		const eye = oval(bodyGroup, brown, side * 0.395, 1.481, 0.267, 0.035, 0.061, 0.017);
		eye.rotation.y = side * 1.0;
		const cheek = oval(bodyGroup, blush, side * 0.437, 1.341, 0.23, 0.102, 0.067, 0.026);
		cheek.rotation.y = side * 1.21;
		const nostril = oval(bodyGroup, brown, side * 0.211, 1.391, 0.739, 0.017, 0.01, 0.012);
		nostril.rotation.y = side * 0.55;

		const foot = new THREE.Group();
		foot.position.set(side * 0.218, 0.252, 0.015);
		bodyGroup.add(foot);
		oval(foot, pink, 0, -0.08, 0.055, 0.159, 0.171, 0.198);
		animParts.push({ type: "legWalk", node: foot, side });

		const arm = new THREE.Group();
		arm.position.set(side * 0.339, 0.935, 0.155);
		arm.rotation.z = side * 0.12;
		bodyGroup.add(arm);
		oval(arm, pink, side * 0.115, 0.075, 0.18, 0.139, 0.133, 0.247).rotation.y = side * 0.62;
		oval(arm, pink, side * 0.218, 0.123, 0.357, 0.12, 0.116, 0.112);

		const tambourine = new THREE.Group();
		tambourine.position.set(side * 0.378, 0.243, 0.391);
		tambourine.rotation.set(-0.13, side * 0.44, 0);
		arm.add(tambourine);
		const radius = 0.199;
		addMesh(tambourine, new THREE.TorusGeometry(radius, 0.035, 12, 40), brass, 0, 0, 0);
		addMesh(tambourine, new THREE.TorusGeometry(radius, 0.021, 12, 40), gold, 0, 0, 0.029);
		for (let i = 0; i < 6; i++) {
			const angle = i * Math.PI / 3;
			const x = Math.cos(angle) * (radius + 0.024);
			const y = Math.sin(angle) * (radius + 0.024);
			for (const z of [-0.015, 0.014]) {
				const jingle = addMesh(tambourine, new THREE.CylinderGeometry(0.039, 0.039, 0.012, 16), silver, x, y, z);
				jingle.rotation.x = Math.PI / 2;
			}
		}
		spkmodVehMergeStaticScope(THREE, arm, new Set());
		animParts.push({ type: "wingFlap", node: arm, baseZ: side * 0.12, side, speed: 5.8, amp: 0.17 });
	}

	return { seatOffsetY: 0, extra: { hopAmp: 0.025, alertBaseY: 2.31 } };
}

function spkmodAttachVehicleAlertSprite(THREE, built, vehicle) {
	if (!built || !built.root || !THREE || typeof THREE.Sprite !== "function" || typeof THREE.SpriteMaterial !== "function") {
		return built;
	}
	if (built.alertSprite) {
		built.alertSprite.name = "spkmod_vehicle_alert_sprite";
		built.alertSprite.userData = Object.assign(built.alertSprite.userData || {}, { spkmodVehicleAlert: true, spkmodSkipNametagClear: true });
		built.alertSprite.renderOrder = 999;
		if (built.alertBaseY == null) built.alertBaseY = built.alertSprite.position?.y || 1.92;
		return built;
	}
	const alertTex = spkmodGetAlertSpriteTexture(THREE, "!");
	const alertMat = new THREE.SpriteMaterial({ map: alertTex, transparent: true, depthTest: false, depthWrite: false });
	const alertSprite = new THREE.Sprite(alertMat);
	alertSprite.name = "spkmod_vehicle_alert_sprite";
	alertSprite.userData = Object.assign(alertSprite.userData || {}, { spkmodVehicleAlert: true, spkmodSkipNametagClear: true });
	alertSprite.renderOrder = 999;
	const alertBaseY = built.alertBaseY ?? (vehicle?.hidePlayer
		? 1.92
		: Math.max(1.85, (built.seatOffsetY || 0.85) + (built.hoverY || 0) + 1.55));
	alertSprite.position.set(0, alertBaseY, 0);
	alertSprite.scale.set(0.75, 0.75, 1);
	alertSprite.visible = false;
	built.root.add(alertSprite);
	built.alertSprite = alertSprite;
	built.alertBaseY = alertBaseY;
	return built;
}

async function spkmodCreateVehicleModelInstance(vehicle, colorIdx, isCurrent = () => true) {
	if (!vehicle) return null;
	const isAborted = spkmodCosmeticBuildGuard("vehicles", spkmodIsVehiclesSystemEnabled, isCurrent);
	if (isAborted()) return null;
	const THREE = await spkmodEnsureThree();
	if (!THREE) return null;
	if (!await spkmodWaitForCosmeticBuildTurn("vehicles", isAborted)) return null;
	const safeColorIdx = spkmodClampVehicleColorIdx(colorIdx);
	const colorHex = SPKMOD_VEHICLE_COLORS[safeColorIdx].hex;
	const spec = vehicle.spec || {};
	let built = null;

	// 1. Authentic Burger Shop Sedan / Van GLB
	if (spec.kind === "burger_glb") {
		if (typeof spkmodLoadBurgerVehiclesScene !== "function" || typeof spkmodCreateBurgerCarInstance !== "function") return null;
		const scene = await spkmodLoadBurgerVehiclesScene();
		if (!scene) return null;
		if (!await spkmodWaitForCosmeticBuildTurn("vehicles", isAborted)) return null;
		const inst = spkmodCreateBurgerCarInstance(scene, spec.modelName, colorHex);
		if (!inst) return null;
		const root = new THREE.Group();
		root.add(inst.carObj);
		built = {
			root,
			bodyGroup: inst.carObj,
			wheels: inst.wheels || [],
			wheelRadius: inst.wheelRadius || 0.42,
			seatOffsetY: inst.seatOffsetY || 1.30,
			hoverY: 0,
			hoverAmp: 0,
			animParts: []
		};
	}

	// 2. Authentic Game World GLB Vehicles (normalized by Box3 footprint, SkinnedMesh-safe)
	if (!built && spec.kind === "glb") {
		const animatedGltf = spec.modelAnimations ? await spkmodLoadGlbScene(spec.url) : null;
		const scene = spec.modelAnimations ? animatedGltf?.scene : await spkmodLoadVehicleGlbScene(spec.url, spec.fallbackUrl);
		if (!scene) return null;
		if (!await spkmodWaitForCosmeticBuildTurn("vehicles", isAborted)) return null;
		const root = new THREE.Group();
		const bodyGroup = new THREE.Group();
		root.add(bodyGroup);

		const cloned = (typeof spkmodCloneSceneWithSkins === "function")
			? spkmodCloneSceneWithSkins(scene)
			: scene.clone(true);
		if (!cloned) return null;
		let modelAnimation = null;
		if (animatedGltf?.animations?.length) {
			const idle = animatedGltf.animations.find(clip => /idle/i.test(clip.name));
			if (idle) {
				const mixer = new THREE.AnimationMixer(cloned);
				const walk = animatedGltf.animations.find(clip => /-walk$/i.test(clip.name));
				const run = animatedGltf.animations.find(clip => /-run$/i.test(clip.name));
				modelAnimation = { mixer, idle: mixer.clipAction(idle), walk: walk ? mixer.clipAction(walk) : null, run: run ? mixer.clipAction(run) : null };
				modelAnimation.active = modelAnimation.idle.play();
				mixer.update(0);
			}
		}
		cloned.visible = true;
		cloned.position.set(0, 0, 0);
		cloned.rotation.set(0, 0, 0);
		cloned.scale.set(1, 1, 1);
		cloned.traverse(node => {
			if (!node) return;
			node.visible = true;
			if (node.isMesh || node.isSkinnedMesh) {
				node.userData = Object.assign(node.userData || {}, { spkmodVehSharedGlb: true });
				if (node.isSkinnedMesh) {
					node.frustumCulled = false;
				}
			}
		});
		if (typeof cloned.updateMatrixWorld === "function") cloned.updateMatrixWorld(true);

		const box = new THREE.Box3().setFromObject(cloned);
		if (!box.isEmpty()) {
			const size = new THREE.Vector3();
			box.getSize(size);
			const maxHoriz = Math.max(size.x, size.z, 0.001);
			const maxH = Math.max(size.y, 0.001);
			let scale = 1;
			if (spec.targetLength) {
				scale = spec.targetLength / maxHoriz;
			} else if (spec.targetHeight) {
				scale = spec.targetHeight / maxH;
			}
			if (isFinite(scale) && scale > 0.01 && scale < 100) {
				cloned.scale.multiplyScalar(scale);
			}
			if (typeof cloned.updateMatrixWorld === "function") cloned.updateMatrixWorld(true);
			// Recompute bounds after scaling and align bottom to y = 0 (keepLocalZ keeps rider in sleigh seat!)
			const box2 = new THREE.Box3().setFromObject(cloned);
			if (!box2.isEmpty()) {
				const center2 = new THREE.Vector3();
				box2.getCenter(center2);
				if (spec.centerHorizontally !== false) {
					cloned.position.x -= center2.x;
					if (!spec.keepLocalZ) cloned.position.z -= center2.z;
				}
				cloned.position.y -= box2.min.y;
			}
		}
		bodyGroup.add(cloned);
		bodyGroup.rotation.y = spec.yawOffset || 0;

		const animParts = [];
		if (spec.flameZ != null) {
			const flameMat = new THREE.MeshBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0.85 });
			const flame = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.62, 10), flameMat);
			flame.rotation.x = -Math.PI / 2;
			flame.position.set(0, spec.flameY || 0.4, spec.flameZ);
			bodyGroup.add(flame);
			animParts.push({ type: "flamePulse", node: flame });
		}

		built = {
			root,
			bodyGroup,
			wheels: [],
			wheelRadius: 0.36,
			seatOffsetY: spec.seatOffsetY || 0.90,
			hoverY: spec.hoverY || 0,
			hoverAmp: spec.hoverAmp || 0,
			rockAmp: spec.rockAmp || 0,
			chugAmp: spec.chugAmp || 0,
			modelAnimation,
			animParts
		};
	}

	// 3. Procedural 3D Vehicles & MGS Stealth Cardboard Box
	if (!built && spec.kind === "procedural") {
		built = spkmodBuildProceduralVehicle(THREE, spec.builder, colorHex);
		if (built) spkmodVehOptimizeBuilt(THREE, built);
	}
	return built ? spkmodAttachVehicleAlertSprite(THREE, built, vehicle) : null;
}
