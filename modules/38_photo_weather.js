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
const spkmodPhotoWeather = (() => {
	function tPw(key, ...args) {
		return typeof t === "function" ? t(key, ...args) : key;
	}

	const FILTERS = {
		none: { label: "Normal", css: "none" },
		warm: { label: "Warm", css: "sepia(0.24) saturate(1.2) brightness(1.04)" },
		cool: { label: "Cool", css: "hue-rotate(185deg) saturate(0.85) brightness(1.02)" },
		noir: { label: "Noir", css: "grayscale(1) contrast(1.18)" },
		pastel: { label: "Pastel", css: "brightness(1.08) contrast(0.92) saturate(1.22)" },
		retro: { label: "Retro", css: "sepia(0.45) contrast(1.08) brightness(0.96)" },
		vignette: { label: "Vignette", css: "contrast(1.08) saturate(1.1)", vignette: true },
		bloom: { label: "Pastel Bloom", css: "brightness(1.12) contrast(0.95) saturate(1.28) drop-shadow(0 0 6px rgba(255,220,245,0.45))" }
	};

	const WEATHERS = {
		default: { label: "Default", tint: null, particles: null },
		sunny: { label: "☀️ Sunny", tint: 0xfff3c4, intensity: 0.72, particles: null },
		sunset: { label: "🌅 Sunset", tint: 0xffa066, intensity: 0.65, particles: null },
		night: { label: "🌙 Night", tint: 0x3b4d8a, intensity: 0.42, particles: null },
		rain: { label: "🌧️ Rain", tint: 0x7c8ea6, intensity: 0.55, particles: "rain" },
		sakura: { label: "🌸 Sakura", tint: 0xffd1e6, intensity: 0.68, particles: "sakura" },
		snow: { label: "❄️ Snow", tint: 0xdbeafe, intensity: 0.62, particles: "snow" }
	};

	let photoActive = false;
	let activeFilter = "none";
	let activeWeather = "default";
	let origFov = null;
	let origFilter = "";
	let origTransform = "";
	let origLights = null;
	let photoBar = null;
	let weatherCanvas = null;
	let weatherRaf = null;
	function tPwFmt(k, fb) {
		return typeof tCustom === "function" ? tCustom(k, fb) : fb;
	}
	const filterLabel = (id) => {
		const k = "photoFilter" + id.charAt(0).toUpperCase() + id.slice(1);
		return tPwFmt(k, FILTERS[id]?.label || id);
	};
	let particles = [];
	let hiddenHudEls = [];
	let vignetteEl = null;
	let orbitActive = false;
	let orbitRaf = 0;
	let orbitBtn = null;
	let cleanShotBtnRef = null;
	let filterSelRef = null;
	let capBtnRef = null;
	let exitBtnRef = null;
	let orbitAngle = 0;
	let orbitRadius = 6;
	let orbitHeight = 3.2;

	function syncVignette(filterId) {
		const need = !!(photoActive && FILTERS[filterId]?.vignette);
		if (!need) {
			if (vignetteEl) vignetteEl.style.display = "none";
			return;
		}
		if (!vignetteEl) {
			vignetteEl = document.createElement("div");
			vignetteEl.id = "spkmod-photo-vignette";
			vignetteEl.style.cssText = "position:fixed;inset:0;pointer-events:none;z-index:48;background:radial-gradient(ellipse at center,rgba(0,0,0,0) 48%,rgba(0,0,0,0.68) 100%);";
			document.body.appendChild(vignetteEl);
		}
		vignetteEl.style.display = "block";
	}

	function stopOrbit() {
		orbitActive = false;
		if (orbitRaf) { cancelAnimationFrame(orbitRaf); orbitRaf = 0; }
		if (orbitBtn) {
			orbitBtn.textContent = tPwFmt("photoOrbitStart", "🔄 Orbit 360°");
			orbitBtn.style.background = "#1e293b";
		}
	}

	function startOrbit() {
		const gs = typeof gameState !== "undefined" ? gameState : window.gameState;
		const cam = gs?.camera;
		const tgt = gs?.playerContainer?.position;
		if (!cam || !tgt) return;
		orbitActive = true;
		const dx = cam.position.x - tgt.x;
		const dz = cam.position.z - tgt.z;
		orbitRadius = Math.max(2.5, Math.min(20, Math.hypot(dx, dz) || 6));
		orbitHeight = Math.max(1.2, Math.min(14, cam.position.y - tgt.y || 3.2));
		orbitAngle = Math.atan2(dz, dx);
		if (orbitBtn) {
			orbitBtn.textContent = tPwFmt("photoOrbitStop", "⏹ Stop Orbit");
			orbitBtn.style.background = "#0284c7";
		}
		let prevTs = performance.now();
		const stepOrbit = (ts) => {
			if (!orbitActive || !photoActive) { stopOrbit(); return; }
			const dt = Math.min(0.05, Math.max(0.001, (ts - prevTs) / 1000));
			prevTs = ts;
			if (!document.hidden && gs?.camera && gs?.playerContainer?.position) {
				orbitAngle += dt * 0.55;
				const p = gs.playerContainer.position;
				gs.camera.position.set(p.x + Math.cos(orbitAngle) * orbitRadius, p.y + orbitHeight, p.z + Math.sin(orbitAngle) * orbitRadius);
				gs.camera.lookAt(p.x, p.y + 0.9, p.z);
			}
			orbitRaf = requestAnimationFrame(stepOrbit);
		};
		orbitRaf = requestAnimationFrame(stepOrbit);
	}

	function getKnownRenderer(gs) {
		let shaderR = null;
		try { shaderR = (typeof spkmodShaderRuntime !== "undefined" && spkmodShaderRuntime && spkmodShaderRuntime.renderer) || null; } catch (_) {}
		return window.__spkmodCapturedRenderer || shaderR || (gs && gs.renderer) || null;
	}

	function getGameCanvas() {
		const gs = typeof gameState !== "undefined" ? gameState : window.gameState;
		const r = getKnownRenderer(gs);
		if (r?.domElement && r.domElement.width > 0 && r.domElement.height > 0) {
			return r.domElement;
		}
		const byCls = document.querySelector(".sr-game-canvas");
		if (byCls && byCls.width > 0 && byCls.height > 0) return byCls;
		let best = null, bestArea = 0;
		for (const c of document.querySelectorAll("canvas")) {
			if (c.closest("#spkmod-jam-modal, .hidden")) continue;
			const r = c.getBoundingClientRect();
			const area = r.width * r.height;
			if (c.width > 0 && c.height > 0 && area > bestArea) {
				best = c;
				bestArea = area;
			}
		}
		return best || document.querySelector("canvas");
	}

	function applyPhotoTransform(fovVal, rollDeg, filterId) {
		const c = getGameCanvas();
		if (c) {
			c.style.filter = FILTERS[filterId]?.css || "none";
			const rad = Math.abs(rollDeg) * Math.PI / 180;
			const scale = rollDeg === 0 ? 1 : (1 + Math.sin(rad) * 0.65);
			c.style.transform = rollDeg === 0 ? origTransform : `rotate(${rollDeg}deg) scale(${scale.toFixed(3)})`;
		}
		const gs = typeof gameState !== "undefined" ? gameState : window.gameState;
		if (gs?.camera && Number.isFinite(fovVal)) {
			if (origFov === null) origFov = gs.camera.fov;
			gs.camera.fov = fovVal;
			gs.camera.updateProjectionMatrix();
		}
		syncVignette(filterId);
	}

	async function saveBlobWithPrompt(blob, filename, dataUrlFallback) {
		if (!blob) return false;
		if (typeof window.showSaveFilePicker === "function") {
			try {
				const handle = await window.showSaveFilePicker({
					suggestedName: filename,
					types: [{ description: "PNG Image", accept: { "image/png": [".png"] } }]
				});
				const writable = await handle.createWritable();
				await writable.write(blob);
				await writable.close();
				window.spkmodUnlockAchievement?.("photographer");
				if (typeof chatLog === "function") chatLog("📸 " + tPw("photoSaved"));
				return true;
			} catch (err) {
				if (err && err.name === "AbortError") return false;
			}
		}
		try {
			const url = dataUrlFallback || URL.createObjectURL(blob);
			const a = document.createElement("a");
			a.href = url;
			a.download = filename;
			document.body.appendChild(a);
			a.click();
			a.remove();
			if (!dataUrlFallback) setTimeout(() => URL.revokeObjectURL(url), 1500);
			window.spkmodUnlockAchievement?.("photographer");
			if (typeof chatLog === "function") chatLog("📸 " + tPw("photoSaved"));
			return true;
		} catch (_) {
			return false;
		}
	}

	function showPhotoPreviewModal(dataUrl, blob, filename) {
		const prev = document.getElementById("spkmod-photo-preview-modal");
		if (prev) prev.remove();
		const box = document.createElement("div");
		box.id = "spkmod-photo-preview-modal";
		box.style.cssText = "position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);z-index:2147483645;width:min(520px,94vw);background:rgba(15,20,32,0.97);border:2px solid #38bdf8;border-radius:14px;padding:12px;box-sizing:border-box;box-shadow:0 18px 48px rgba(0,0,0,0.82);display:flex;flex-direction:column;gap:10px;color:#f8fafc;";
		const hdr = document.createElement("div");
		hdr.style.cssText = "display:flex;align-items:center;justify-content:space-between;font-weight:800;font-size:13px;color:#bae6fd;";
		const title = document.createElement("span");
		title.textContent = "📸 " + filename;
		const closeX = document.createElement("button");
		closeX.type = "button"; closeX.textContent = "✕";
		closeX.style.cssText = "background:#262b3d;border:1px solid #475569;color:#fff;border-radius:6px;padding:2px 8px;cursor:pointer;font-size:11px;";
		closeX.onclick = () => box.remove();
		hdr.append(title, closeX);
		const img = document.createElement("img");
		img.src = dataUrl;
		img.style.cssText = "width:100%;max-height:58vh;object-fit:contain;border-radius:8px;border:1px solid #334155;background:#000;";
		const actions = document.createElement("div");
		actions.style.cssText = "display:flex;gap:8px;justify-content:flex-end;";
		const copyBtn = document.createElement("button");
		copyBtn.type = "button"; copyBtn.textContent = "📋 Copy";
		copyBtn.style.cssText = "background:#334155;border:1px solid #64748b;color:#fff;border-radius:8px;padding:7px 14px;font-size:12px;font-weight:700;cursor:pointer;";
		copyBtn.onclick = async () => {
			try {
				if (navigator.clipboard && window.ClipboardItem) {
					await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]);
					copyBtn.textContent = "✅ Copied!";
					setTimeout(() => { copyBtn.textContent = "📋 Copy"; }, 1800);
				}
			} catch (_) {}
		};
		const saveBtn = document.createElement("button");
		saveBtn.type = "button"; saveBtn.textContent = "💾 Save As...";
		saveBtn.style.cssText = "background:#0284c7;border:1px solid #7dd3fc;color:#fff;border-radius:8px;padding:7px 16px;font-size:12px;font-weight:800;cursor:pointer;";
		saveBtn.onclick = async () => {
			const ok = await saveBlobWithPrompt(blob, filename, dataUrl);
			if (ok) box.remove();
		};
		actions.append(copyBtn, saveBtn);
		box.append(hdr, img, actions);
		document.body.appendChild(box);
	}

	let activePhotoFrame = "none";
	let photoFrameEl = null;
	let frameSelRef = null;
	let poseSelRef = null;
	const ensurePhotoFrame = () => {
		if (photoFrameEl) return photoFrameEl;
		photoFrameEl = document.createElement("div");
		photoFrameEl.id = "spkmod-photo-frame";
		photoFrameEl.style.cssText = "position:fixed;inset:0;pointer-events:none;z-index:49;display:none;box-sizing:border-box;";
		document.body.appendChild(photoFrameEl);
		return photoFrameEl;
	};
	const syncPhotoFrameOverlay = () => {
		if (!photoActive || activePhotoFrame === "none") {
			if (photoFrameEl) photoFrameEl.style.display = "none";
			return;
		}
		const el = ensurePhotoFrame();
		el.style.display = "block";
		el.innerHTML = "";
		if (activePhotoFrame === "fest") {
			el.style.border = "10px solid #ec4899";
			el.style.boxShadow = "inset 0 0 0 4px #38bdf8";
			el.style.borderRadius = "0";
			const top = document.createElement("div");
			top.textContent = "🎵 MONATIUM FEST 2026 🎵";
			top.style.cssText = "position:absolute;top:14px;left:50%;transform:translateX(-50%);background:rgba(15,23,42,0.88);border:2px solid #fde047;color:#fde047;border-radius:999px;padding:4px 18px;font-size:15px;font-weight:900;letter-spacing:1.2px;box-shadow:0 4px 16px rgba(0,0,0,0.65);";
			const bot = document.createElement("div");
			bot.textContent = "★ SpeakiRPG Concert Hall ★";
			bot.style.cssText = "position:absolute;bottom:68px;right:20px;background:rgba(15,23,42,0.82);border:1.5px solid #38bdf8;color:#bae6fd;border-radius:999px;padding:3px 12px;font-size:11px;font-weight:800;";
			el.append(top, bot);
		} else if (activePhotoFrame === "polaroid") {
			el.style.border = "22px solid #f8fafc";
			el.style.borderBottom = "84px solid #f8fafc";
			el.style.boxShadow = "inset 0 0 0 2px #cbd5e1";
			el.style.borderRadius = "0";
			const cap = document.createElement("div");
			cap.textContent = `SpeakiRPG · ${new Date().toLocaleDateString()}`;
			cap.style.cssText = "position:fixed;bottom:24px;left:50%;transform:translateX(-50%);color:#334155;font-family:'Segoe Script',cursive,sans-serif;font-size:19px;font-weight:700;";
			el.appendChild(cap);
		} else if (activePhotoFrame === "card") {
			el.style.border = "8px solid #fbbf24";
			el.style.boxShadow = "inset 0 0 0 4px #f472b6, inset 0 0 48px rgba(244,114,182,0.28)";
			el.style.borderRadius = "18px";
			const badge = document.createElement("div");
			badge.textContent = "✨ SPEAKI CARD ✨";
			badge.style.cssText = "position:absolute;top:14px;left:18px;background:linear-gradient(90deg,#be185d,#b45309);border:1.5px solid #fde047;color:#fef3c7;border-radius:8px;padding:3px 12px;font-size:12px;font-weight:900;letter-spacing:0.8px;";
			el.appendChild(badge);
		}
	};
	const drawPhotoFrameToCanvas = (ctx, w, h) => {
		if (activePhotoFrame === "none") return;
		ctx.save();
		ctx.filter = "none";
		if (activePhotoFrame === "fest") {
			const bw = Math.max(8, Math.round(Math.min(w, h) * 0.015));
			ctx.strokeStyle = "#ec4899"; ctx.lineWidth = bw;
			ctx.strokeRect(bw / 2, bw / 2, w - bw, h - bw);
			ctx.strokeStyle = "#38bdf8"; ctx.lineWidth = Math.max(3, bw * 0.38);
			ctx.strokeRect(bw * 1.15, bw * 1.15, w - bw * 2.3, h - bw * 2.3);
			const fs = Math.max(16, Math.round(w * 0.022));
			ctx.font = `900 ${fs}px system-ui,sans-serif`;
			ctx.textAlign = "center"; ctx.textBaseline = "middle";
			ctx.fillStyle = "rgba(15,23,42,0.88)";
			const pw = fs * 15, ph = fs * 1.9;
			ctx.fillRect((w - pw) / 2, bw * 1.6, pw, ph);
			ctx.strokeStyle = "#fde047"; ctx.lineWidth = 3;
			ctx.strokeRect((w - pw) / 2, bw * 1.6, pw, ph);
			ctx.fillStyle = "#fde047";
			ctx.fillText("🎵 MONATIUM FEST 2026 🎵", w / 2, bw * 1.6 + ph / 2);
		} else if (activePhotoFrame === "polaroid") {
			const side = Math.max(18, Math.round(w * 0.024));
			const bot = Math.max(64, Math.round(h * 0.11));
			ctx.fillStyle = "#f8fafc";
			ctx.fillRect(0, 0, w, side);
			ctx.fillRect(0, 0, side, h);
			ctx.fillRect(w - side, 0, side, h);
			ctx.fillRect(0, h - bot, w, bot);
			const fs = Math.max(18, Math.round(bot * 0.28));
			ctx.font = `700 ${fs}px cursive,sans-serif`;
			ctx.fillStyle = "#334155";
			ctx.textAlign = "center"; ctx.textBaseline = "middle";
			ctx.fillText(`SpeakiRPG · ${new Date().toLocaleDateString()}`, w / 2, h - bot / 2);
		} else if (activePhotoFrame === "card") {
			const bw = Math.max(6, Math.round(Math.min(w, h) * 0.012));
			ctx.strokeStyle = "#fbbf24"; ctx.lineWidth = bw;
			ctx.strokeRect(bw / 2, bw / 2, w - bw, h - bw);
			ctx.strokeStyle = "#f472b6"; ctx.lineWidth = Math.max(3, bw * 0.45);
			ctx.strokeRect(bw * 1.25, bw * 1.25, w - bw * 2.5, h - bw * 2.5);
			const fs = Math.max(14, Math.round(w * 0.018));
			ctx.font = `900 ${fs}px system-ui,sans-serif`;
			ctx.fillStyle = "rgba(190,24,93,0.92)";
			ctx.fillRect(bw * 2.2, bw * 2.2, fs * 11.5, fs * 1.8);
			ctx.strokeStyle = "#fde047"; ctx.lineWidth = 2;
			ctx.strokeRect(bw * 2.2, bw * 2.2, fs * 11.5, fs * 1.8);
			ctx.fillStyle = "#fef3c7"; ctx.textAlign = "left"; ctx.textBaseline = "middle";
			ctx.fillText("✨ SPEAKI CARD ✨", bw * 2.2 + fs * 0.6, bw * 2.2 + fs * 0.9);
		}
		ctx.restore();
	};
	const FRAME_OPTS = [
		["none", "photoFrameNone", "No Frame"],
		["fest", "photoFrameFest", "🎵 Fest 2026"],
		["polaroid", "photoFramePolaroid", "📷 Polaroid"],
		["card", "photoFrameCard", "✨ Speaki Card"]
	];
	const POSE_OPTS = [
		["", "photoPoseLabel", "💃 Pose"],
		["wave", "", "👋 Wave"],
		["cheer", "", "🎉 Cheer"],
		["disco", "", "🪩 Disco"],
		["salute", "", "🫡 Salute"],
		["ballet", "", "🩰 Twirl"],
		["sit", "", "🪑 Sit"],
		["__stop__", "", "⏹ Stop"]
	];

	function capturePng(opts) {
		const fromTimer = !!(opts && typeof opts === "object" && opts.fromTimer);
		const prefix = (opts && typeof opts === "object" && typeof opts.filenamePrefix === "string")
			? opts.filenamePrefix
			: "speakimod-photo";
		const finalizeCapture = (srcCanvas) => {
			if (!srcCanvas) return;
			try {
				const dpr = window.devicePixelRatio || 1;
				const out = document.createElement("canvas");
				out.width = srcCanvas.width || Math.round(srcCanvas.clientWidth * dpr) || window.innerWidth;
				out.height = srcCanvas.height || Math.round(srcCanvas.clientHeight * dpr) || window.innerHeight;
				const ctx = out.getContext("2d");
				ctx.filter = FILTERS[activeFilter]?.css || "none";
				ctx.drawImage(srcCanvas, 0, 0, out.width, out.height);
				drawPhotoFrameToCanvas(ctx, out.width, out.height);
				const dataUrl = out.toDataURL("image/png");
				const filename = `${prefix}-${Date.now()}.png`;
				out.toBlob((blob) => {
					if (!blob) return;
					if (fromTimer) {
						showPhotoPreviewModal(dataUrl, blob, filename);
					} else {
						void saveBlobWithPrompt(blob, filename, dataUrl);
					}
				}, "image/png");
			} catch (err) {
				console.warn("[SpeakiMod+] Photo capture failed:", err);
			}
		};
		const gs = typeof gameState !== "undefined" ? gameState : window.gameState;
		const captureWithRenderer = (renderer) => {
			try { window.__spkmodCapturedRenderer = renderer; } catch (_) {}
			const origRender = renderer.render;
			let done = false;
			const finish = (canvasEl) => {
				if (done) return;
				done = true;
				if (renderer.render === hookedRender) renderer.render = origRender;
				finalizeCapture(canvasEl || renderer.domElement || getGameCanvas());
			};
			const hookedRender = function (...args) {
				const res = origRender.apply(this, args);
				if (!done && (!this.getRenderTarget || this.getRenderTarget() === null)) {
					finish(this.domElement);
				}
				return res;
			};
			renderer.render = hookedRender;
			setTimeout(() => {
				if (done) return;
				if (renderer.render === hookedRender) renderer.render = origRender;
				const cam = gs?.camera || gs?.cameraController?.camera;
				try {
					if (typeof renderer.setRenderTarget === "function") renderer.setRenderTarget(null);
					if (gs?.scene && cam) origRender.call(renderer, gs.scene, cam);
				} catch (_) {}
				finish(renderer.domElement || getGameCanvas());
			}, 450);
		};
		const knownR = getKnownRenderer(gs);
		if (knownR && typeof knownR.render === "function") {
			captureWithRenderer(knownR);
			return;
		}
		if (gs?.scene) {
			const sc = gs.scene;
			const prevAfter = sc.onAfterRender;
			let done = false;
			const timer = setTimeout(() => {
				if (done) return;
				done = true;
				if (sc.onAfterRender === photoCaptureAfter) sc.onAfterRender = prevAfter;
				finalizeCapture(getGameCanvas());
			}, 600);
			const photoCaptureAfter = function (r) {
				if (typeof prevAfter === "function") {
					try { prevAfter.apply(this, arguments); } catch (_) {}
				}
				if (done) return;
				if (r && typeof r.render === "function") {
					done = true;
					clearTimeout(timer);
					if (sc.onAfterRender === photoCaptureAfter) sc.onAfterRender = prevAfter;
					try { window.__spkmodCapturedRenderer = r; } catch (_) {}
					if (!r.getRenderTarget || r.getRenderTarget() === null) {
						finalizeCapture(r.domElement || getGameCanvas());
					} else {
						captureWithRenderer(r);
					}
				}
			};
			sc.onAfterRender = photoCaptureAfter;
			return;
		}
		finalizeCapture(getGameCanvas());
	}

	function setPhotoMode(on) {
		if (on === photoActive) return;
		photoActive = !!on;
		const c = getGameCanvas();
		if (photoActive) {
			origFilter = c ? c.style.filter : "";
			origTransform = c ? c.style.transform : "";
			hiddenHudEls = [];
			document.querySelectorAll("#app > *:not(canvas):not(.sr-game-canvas), #spkmod-hud, #spkmod-pq, #spkmod-photo-modal, #spkmod-jam-modal, #spkmod-jam-nearby-pill, #spkmod-concert-party-toast").forEach(el => {
				if (el.style.visibility !== "hidden") {
					hiddenHudEls.push([el, el.style.visibility]);
					el.style.visibility = "hidden";
				}
			});
			ensurePhotoBar();
			photoBar.style.display = "flex";
			syncVignette(activeFilter);
			syncPhotoFrameOverlay();
		} else {
			stopOrbit();
			syncVignette("none");
			if (photoFrameEl) photoFrameEl.style.display = "none";
			hiddenHudEls.forEach(([el, prev]) => { el.style.visibility = prev; });
			hiddenHudEls = [];
			if (c) {
				c.style.filter = origFilter;
				c.style.transform = origTransform;
			}
			const gs = typeof gameState !== "undefined" ? gameState : window.gameState;
			if (gs?.camera && origFov !== null) {
				gs.camera.fov = origFov;
				gs.camera.updateProjectionMatrix();
				origFov = null;
			}
			if (photoBar) photoBar.style.display = "none";
		}
	}

	function ensurePhotoBar() {
		if (photoBar) return;
		photoBar = document.createElement("div");
		photoBar.id = "spkmod-photo-bar";
		photoBar.style.cssText = "position:fixed;bottom:16px;left:50%;transform:translateX(-50%);z-index:2147483645;display:none;align-items:center;gap:8px;flex-wrap:wrap;justify-content:center;background:rgba(15,23,42,0.92);border:1.5px solid #f494d4;border-radius:999px;padding:7px 14px;color:#fff;font-size:11px;box-shadow:0 8px 24px rgba(0,0,0,0.65);";

		let curFov = 55;
		let curRoll = 0;

		const fovLabel = document.createElement("label");
		fovLabel.style.cssText = "display:inline-flex;align-items:center;gap:4px;";
		fovLabel.textContent = tPw("photoFov");
		const fovSlider = document.createElement("input");
		fovSlider.type = "range"; fovSlider.min = "30"; fovSlider.max = "100"; fovSlider.value = "55"; fovSlider.style.width = "64px";
		fovSlider.oninput = () => { curFov = parseInt(fovSlider.value, 10); applyPhotoTransform(curFov, curRoll, activeFilter); };
		fovLabel.appendChild(fovSlider);

		const rollLabel = document.createElement("label");
		rollLabel.style.cssText = "display:inline-flex;align-items:center;gap:4px;";
		rollLabel.textContent = tPw("photoRoll");
		const rollSlider = document.createElement("input");
		rollSlider.type = "range"; rollSlider.min = "-25"; rollSlider.max = "25"; rollSlider.value = "0"; rollSlider.style.width = "60px";
		rollSlider.oninput = () => { curRoll = parseInt(rollSlider.value, 10); applyPhotoTransform(curFov, curRoll, activeFilter); };
		rollLabel.appendChild(rollSlider);

		const filterSel = document.createElement("select");
		filterSelRef = filterSel;
		filterSel.style.cssText = "background:#1e293b;color:#fff;border:1px solid #475569;border-radius:6px;padding:2px 6px;font-size:11px;";
		for (const [id] of Object.entries(FILTERS)) {
			const opt = document.createElement("option");
			opt.value = id; opt.textContent = filterLabel(id);
			filterSel.appendChild(opt);
		}
		filterSel.onchange = () => { activeFilter = filterSel.value; applyPhotoTransform(curFov, curRoll, activeFilter); };

		const capBtn = document.createElement("button");
		capBtnRef = capBtn;
		capBtn.type = "button";
		capBtn.textContent = "📸 " + tPw("photoCapture");
		capBtn.style.cssText = "background:#ec4899;color:#fff;border:none;border-radius:999px;padding:4px 12px;font-weight:800;cursor:pointer;font-size:11px;";
		capBtn.onclick = capturePng;

		const cleanShotBtn = document.createElement("button");
		cleanShotBtnRef = cleanShotBtn;
		cleanShotBtn.type = "button";
		cleanShotBtn.textContent = tPwFmt("photoCleanShot", "🖼️ Clean Shot");
		cleanShotBtn.title = tPwFmt("photoCleanShotTip", "Temporarily hides Photo Bar & Social Quick Bar for a clean screenshot");
		cleanShotBtn.style.cssText = "background:#7c3aed;color:#fff;border:none;border-radius:999px;padding:4px 10px;font-weight:800;cursor:pointer;font-size:11px;";
		cleanShotBtn.onclick = () => {
			const qb = document.getElementById("spkmod-social-quickbar");
			const prevBar = photoBar.style.display;
			const prevQb = qb ? qb.style.display : "";
			photoBar.style.display = "none";
			if (qb) qb.style.display = "none";
			requestAnimationFrame(() => {
				capturePng();
				setTimeout(() => {
					if (photoActive) photoBar.style.display = prevBar;
					if (qb) qb.style.display = prevQb;
				}, 180);
			});
		};

		orbitBtn = document.createElement("button");
		orbitBtn.type = "button";
		orbitBtn.textContent = tPwFmt("photoOrbitStart", "🔄 Orbit 360°");
		orbitBtn.style.cssText = "background:#1e293b;color:#fff;border:1px solid #475569;border-radius:999px;padding:4px 10px;font-weight:700;cursor:pointer;font-size:11px;";
		orbitBtn.onclick = () => { if (orbitActive) stopOrbit(); else startOrbit(); };

		const exitBtn = document.createElement("button");
		exitBtnRef = exitBtn;
		exitBtn.type = "button";
		exitBtn.textContent = "✕ " + tPw("photoExit");
		exitBtn.style.cssText = "background:#334155;color:#fff;border:1px solid #64748b;border-radius:999px;padding:4px 10px;font-weight:700;cursor:pointer;font-size:11px;";
		exitBtn.onclick = () => setPhotoMode(false);

		const frameSel = document.createElement("select");
		frameSelRef = frameSel;
		frameSel.style.cssText = "background:#1e293b;color:#fff;border:1px solid #475569;border-radius:6px;padding:2px 6px;font-size:11px;";
		for (const [fid, fkey, ffb] of FRAME_OPTS) {
			const opt = document.createElement("option");
			opt.value = fid; opt.textContent = tPwFmt(fkey, ffb);
			frameSel.appendChild(opt);
		}
		frameSel.value = activePhotoFrame;
		frameSel.onchange = () => { activePhotoFrame = frameSel.value; syncPhotoFrameOverlay(); };

		const poseSel = document.createElement("select");
		poseSelRef = poseSel;
		poseSel.style.cssText = "background:#1e293b;color:#fff;border:1px solid #475569;border-radius:6px;padding:2px 6px;font-size:11px;";
		for (const [pid, pkey, pfb] of POSE_OPTS) {
			const opt = document.createElement("option");
			opt.value = pid; opt.textContent = pkey ? tPwFmt(pkey, pfb) : pfb;
			poseSel.appendChild(opt);
		}
		poseSel.onchange = () => {
			const v = poseSel.value;
			if (v === "__stop__") window.spkmodStopSyncedEmote?.();
			else if (v) window.spkmodPlaySyncedEmote?.(v);
			poseSel.value = "";
		};

		photoBar.append(fovLabel, rollLabel, filterSel, frameSel, poseSel, orbitBtn, capBtn, cleanShotBtn, exitBtn);
		document.body.appendChild(photoBar);
	}

	// --- Local Weather & Time of Day ---
	function stopWeatherLoop() {
		if (weatherRaf) { cancelAnimationFrame(weatherRaf); weatherRaf = null; }
		if (weatherCanvas) weatherCanvas.style.display = "none";
	}

	function startWeatherLoop(mode) {
		if (!mode) { stopWeatherLoop(); return; }
		if (!weatherCanvas) {
			weatherCanvas = document.createElement("canvas");
			weatherCanvas.id = "spkmod-weather-canvas";
			weatherCanvas.style.cssText = "position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:50;";
			document.body.appendChild(weatherCanvas);
		}
		weatherCanvas.width = window.innerWidth;
		weatherCanvas.height = window.innerHeight;
		weatherCanvas.style.display = "block";
		const count = mode === "rain" ? 55 : 36;
		particles = Array.from({ length: count }, () => ({
			x: Math.random() * weatherCanvas.width,
			y: Math.random() * weatherCanvas.height,
			vy: mode === "rain" ? (8 + Math.random() * 5) : (0.8 + Math.random() * 1.4),
			vx: mode === "rain" ? -1.4 : (mode === "sakura" ? (-0.7 + Math.random() * 1.4) : (Math.random() - 0.5) * 0.5),
			size: mode === "snow" ? (2 + Math.random() * 2.5) : (3 + Math.random() * 3)
		}));
		const ctx = weatherCanvas.getContext("2d");
		const step = () => {
			if (!activeWeather || !WEATHERS[activeWeather]?.particles) { stopWeatherLoop(); return; }
			if (!document.hidden && !(window.spkmodFpsBoostState?.extremeFx)) {
				const w = weatherCanvas.width, h = weatherCanvas.height;
				ctx.clearRect(0, 0, w, h);
				if (mode === "rain") {
					ctx.strokeStyle = "rgba(186,230,253,0.48)";
					ctx.lineWidth = 1.2;
					ctx.beginPath();
					for (const p of particles) {
						ctx.moveTo(p.x, p.y);
						ctx.lineTo(p.x + p.vx * 2.2, p.y + p.vy * 1.9);
						p.x += p.vx; p.y += p.vy;
						if (p.y > h) { p.y = -10; p.x = Math.random() * w; }
						if (p.x < 0) p.x = w;
					}
					ctx.stroke();
				} else {
					ctx.fillStyle = mode === "sakura" ? "rgba(249,168,212,0.82)" : "rgba(255,255,255,0.82)";
					for (const p of particles) {
						ctx.beginPath();
						ctx.ellipse(p.x, p.y, p.size, mode === "sakura" ? p.size * 0.6 : p.size, 0.4, 0, Math.PI * 2);
						ctx.fill();
						p.x += p.vx; p.y += p.vy;
						if (p.y > h) { p.y = -8; p.x = Math.random() * w; }
						if (p.x < 0) p.x = w;
						if (p.x > w) p.x = 0;
					}
				}
			}
			weatherRaf = requestAnimationFrame(step);
		};
		if (weatherRaf) cancelAnimationFrame(weatherRaf);
		weatherRaf = requestAnimationFrame(step);
	}

	function setWeather(id) {
		const w = WEATHERS[id] || WEATHERS.default;
		activeWeather = WEATHERS[id] ? id : "default";
		const gs = typeof gameState !== "undefined" ? gameState : window.gameState;
		const scene = gs && gs.scene;
		if (scene) {
			if (!origLights) {
				origLights = [];
				scene.traverse(o => {
					if (o.isAmbientLight || o.isHemisphereLight || o.isDirectionalLight) {
						origLights.push({ obj: o, hex: o.color?.getHex?.(), intensity: o.intensity });
					}
				});
			}
			if (activeWeather === "default") {
				for (const item of origLights) {
					if (item.obj.color && item.hex !== undefined) item.obj.color.setHex(item.hex);
					if (item.intensity !== undefined) item.obj.intensity = item.intensity;
				}
			} else if (w.tint !== null) {
				for (const item of origLights) {
					if (item.obj.color) item.obj.color.setHex(w.tint);
					if (item.intensity !== undefined && item.obj.isDirectionalLight) item.obj.intensity = item.intensity * 1.4;
				}
			}
		}
		startWeatherLoop(w.particles);
		if (activeWeather !== "default") window.spkmodUnlockAchievement?.("weather");
	}

	// --- Panel Modal ---
	const modal = document.createElement("div");
	modal.id = "spkmod-photo-modal";
	modal.className = "hidden";
	modal.style.cssText = "position:fixed;top:20%;left:50%;width:310px;max-width:94vw;color:#f8fafc;background:rgba(18,22,34,0.96);border:2px solid #38bdf8;border-radius:12px;padding:10px 12px;box-sizing:border-box;box-shadow:0 12px 32px rgba(0,0,0,0.75);display:flex;flex-direction:column;gap:8px;user-select:none;";
	modal.addEventListener("wheel", e => e.stopPropagation(), { passive: true });

	const head = document.createElement("div");
	head.style.cssText = "display:flex;align-items:center;justify-content:space-between;cursor:move;";
	const titleEl = document.createElement("span");
	titleEl.style.cssText = "font-weight:800;font-size:13px;color:#bae6fd;";
	titleEl.textContent = "📸 " + tPw("photoTitle");
	const closeBtn = document.createElement("button");
	closeBtn.type = "button";
	closeBtn.textContent = "✕";
	closeBtn.style.cssText = "background:#262b3d;border:1px solid #475569;color:#fff;border-radius:6px;padding:2px 7px;cursor:pointer;font-size:11px;";
	closeBtn.onclick = () => toggleModal(false);
	head.append(titleEl, closeBtn);

	const enterBtn = document.createElement("button");
	enterBtn.type = "button";
	enterBtn.textContent = "📸 " + tPw("photoEnter");
	enterBtn.style.cssText = "background:#0284c7;border:1px solid rgba(255,255,255,0.22);color:#fff;border-radius:8px;padding:8px 10px;font-size:12px;font-weight:800;cursor:pointer;width:100%;";
	enterBtn.onclick = () => setPhotoMode(true);

	const wLabel = document.createElement("div");
	wLabel.style.cssText = "font-size:11px;font-weight:700;color:#cbd5e1;margin-top:2px;";
	wLabel.textContent = tPw("photoWeather");

	const wGrid = document.createElement("div");
	wGrid.style.cssText = "display:grid;grid-template-columns:repeat(2,1fr);gap:5px;";
	const wBtns = {};
	const weatherKey = (id) => "w" + id.charAt(0).toUpperCase() + id.slice(1);
	for (const [id, w] of Object.entries(WEATHERS)) {
		const b = document.createElement("button");
		b.type = "button";
		b.textContent = tPw(weatherKey(id)) || w.label;
		b.style.cssText = "background:#1e293b;border:1px solid #334155;color:#e2e8f0;border-radius:7px;padding:5px 6px;font-size:11px;font-weight:700;cursor:pointer;";
		b.onclick = () => {
			setWeather(id);
			for (const [k, btn] of Object.entries(wBtns)) {
				btn.style.borderColor = k === id ? "#38bdf8" : "#334155";
				btn.style.background = k === id ? "#0c4a6e" : "#1e293b";
			}
		};
		wBtns[id] = b;
		wGrid.appendChild(b);
	}

	modal.append(head, enterBtn, wLabel, wGrid);
	document.body.appendChild(modal);

	setTimeout(() => {
		if (typeof makeDraggable === "function") makeDraggable(modal, [head, titleEl]);
	}, 100);

	window.addEventListener("keydown", (e) => {
		if (e.key === "Escape" && photoActive) setPhotoMode(false);
	});

	function toggleModal(force) {
		const show = typeof force === "boolean" ? force : modal.classList.contains("hidden");
		modal.classList.toggle("hidden", !show);
		if (show) {
			if (typeof bringToFront === "function") bringToFront(modal);
			if (!modal.dataset.userDragged) {
				modal.style.left = Math.max(12, Math.round((window.innerWidth - 310) / 2)) + "px";
				modal.style.top = Math.max(60, Math.round(window.innerHeight * 0.22)) + "px";
			}
		}
	}

	function updateI18n() {
		titleEl.textContent = "📸 " + tPw("photoTitle");
		enterBtn.textContent = "📸 " + tPw("photoEnter");
		wLabel.textContent = tPw("photoWeather");
		for (const [id, btn] of Object.entries(wBtns)) {
			btn.textContent = tPw(weatherKey(id)) || WEATHERS[id].label;
			btn.style.borderColor = activeWeather === id ? "#38bdf8" : "#334155";
			btn.style.background = activeWeather === id ? "#0c4a6e" : "#1e293b";
		}
		if (filterSelRef) {
			for (const opt of filterSelRef.options) opt.textContent = filterLabel(opt.value);
		}
		if (frameSelRef) {
			FRAME_OPTS.forEach(([, fkey, ffb], i) => {
				if (frameSelRef.options[i]) frameSelRef.options[i].textContent = tPwFmt(fkey, ffb);
			});
		}
		if (poseSelRef && poseSelRef.options[0]) {
			poseSelRef.options[0].textContent = tPwFmt("photoPoseLabel", "💃 Pose");
		}
		if (orbitBtn) orbitBtn.textContent = orbitActive ? tPwFmt("photoOrbitStop", "⏹ Stop Orbit") : tPwFmt("photoOrbitStart", "🔄 Orbit 360°");
		if (cleanShotBtnRef) {
			cleanShotBtnRef.textContent = tPwFmt("photoCleanShot", "🖼️ Clean Shot");
			cleanShotBtnRef.title = tPwFmt("photoCleanShotTip", "Temporarily hides Photo Bar & Social Quick Bar for a clean screenshot");
		}
		if (capBtnRef) capBtnRef.textContent = "📸 " + tPw("photoCapture");
		if (exitBtnRef) exitBtnRef.textContent = "✕ " + tPw("photoExit");
		if (typeof lunPanelElements !== "undefined" && lunPanelElements.photoBtn) {
			if (typeof setSpkmodRichTooltip === "function") setSpkmodRichTooltip(lunPanelElements.photoBtn, "📸 " + tPw("photoBtnTooltip"));
			else lunPanelElements.photoBtn.title = tPw("photoBtnTooltip");
		}
	}
	if (typeof spkmodI18nRenderers !== "undefined") spkmodI18nRenderers.push(updateI18n);

	window.spkmodTogglePhotoWeatherModal = toggleModal;
	return { toggleModal, setPhotoMode, setWeather, capturePng };
})();
window.spkmodPhotoWeather = spkmodPhotoWeather;
