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
	const PHOTO_I18N = {
		en: {
			photoBtnTooltip: "Photo Mode & Local Weather",
			photoTitle: "Photo & Weather",
			photoEnter: "Enter Photo Mode",
			photoExit: "Exit Photo Mode",
			photoCapture: "Capture PNG",
			photoFilter: "Filter",
			photoFov: "FOV",
			photoRoll: "Tilt",
			photoWeather: "Local Weather & Time",
			photoSaved: "Photo saved!",
			wDefault: "Default",
			wSunny: "☀️ Sunny",
			wSunset: "🌅 Sunset",
			wNight: "🌙 Night",
			wRain: "🌧️ Rain",
			wSakura: "🌸 Sakura",
			wSnow: "❄️ Snow"
		},
		ja: {
			photoBtnTooltip: "フォトモード＆天候変更",
			photoTitle: "フォト＆天候",
			photoEnter: "フォトモード開始",
			photoExit: "終了",
			photoCapture: "PNG保存",
			photoFilter: "フィルター",
			photoFov: "FOV",
			photoRoll: "傾き",
			photoWeather: "ローカル天候・時間",
			photoSaved: "写真を保存しました！",
			wDefault: "デフォルト",
			wSunny: "☀️ 晴れ",
			wSunset: "🌅 夕暮れ",
			wNight: "🌙 夜",
			wRain: "🌧️ 雨",
			wSakura: "🌸 桜",
			wSnow: "❄️ 雪"
		},
		ko: {
			photoBtnTooltip: "포토 모드 & 로컬 날씨",
			photoTitle: "포토 & 날씨",
			photoEnter: "포토 모드 시작",
			photoExit: "종료",
			photoCapture: "PNG 저장",
			photoFilter: "필터",
			photoFov: "FOV",
			photoRoll: "기울기",
			photoWeather: "로컬 날씨 & 시간",
			photoSaved: "사진 저장 완료!",
			wDefault: "기본",
			wSunny: "☀️ 맑음",
			wSunset: "🌅 노을",
			wNight: "🌙 밤",
			wRain: "🌧️ 비",
			wSakura: "🌸 벚꽃",
			wSnow: "❄️ 눈"
		},
		"zh-TW": {
			photoBtnTooltip: "拍照模式與本地天氣",
			photoTitle: "拍照與天氣",
			photoEnter: "進入拍照模式",
			photoExit: "結束",
			photoCapture: "儲存 PNG",
			photoFilter: "濾鏡",
			photoFov: "FOV",
			photoRoll: "傾斜",
			photoWeather: "本地天氣與時間",
			photoSaved: "已儲存照片！",
			wDefault: "預設",
			wSunny: "☀️ 晴天",
			wSunset: "🌅 黃昏",
			wNight: "🌙 夜晚",
			wRain: "🌧️ 下雨",
			wSakura: "🌸 櫻花",
			wSnow: "❄️ 下雪"
		},
		"zh-CN": {
			photoBtnTooltip: "拍照模式与本地天气",
			photoTitle: "拍照与天气",
			photoEnter: "进入拍照模式",
			photoExit: "退出",
			photoCapture: "保存 PNG",
			photoFilter: "滤镜",
			photoFov: "FOV",
			photoRoll: "倾斜",
			photoWeather: "本地天气与时间",
			photoSaved: "已保存照片！",
			wDefault: "默认",
			wSunny: "☀️ 晴天",
			wSunset: "🌅 黄昏",
			wNight: "🌙 夜晚",
			wRain: "🌧️ 下雨",
			wSakura: "🌸 樱花",
			wSnow: "❄️ 下雪"
		},
		"es-419": {
			photoBtnTooltip: "Modo Foto y Clima Local",
			photoTitle: "Foto y Clima",
			photoEnter: "Entrar Modo Foto",
			photoExit: "Salir",
			photoCapture: "Capturar PNG",
			photoFilter: "Filtro",
			photoFov: "FOV",
			photoRoll: "Inclinación",
			photoWeather: "Clima y Hora Local",
			photoSaved: "¡Foto guardada!",
			wDefault: "Normal",
			wSunny: "☀️ Soleado",
			wSunset: "🌅 Atardecer",
			wNight: "🌙 Noche",
			wRain: "🌧️ Lluvia",
			wSakura: "🌸 Sakura",
			wSnow: "❄️ Nieve"
		}
	};

	function tPw(key) {
		const lang = (typeof spkmodLang === "string" && spkmodLang) ? spkmodLang : "en";
		const tr = (typeof spkmodTranslations !== "undefined" && spkmodTranslations) ? spkmodTranslations : {};
		return (tr[lang] && tr[lang][key])
			|| (PHOTO_I18N[lang] && PHOTO_I18N[lang][key])
			|| (tr.en && tr.en[key])
			|| (PHOTO_I18N.en && PHOTO_I18N.en[key])
			|| key;
	}

	const FILTERS = {
		none: { label: "Normal", css: "none" },
		warm: { label: "Warm", css: "sepia(0.24) saturate(1.2) brightness(1.04)" },
		cool: { label: "Cool", css: "hue-rotate(185deg) saturate(0.85) brightness(1.02)" },
		noir: { label: "Noir", css: "grayscale(1) contrast(1.18)" },
		pastel: { label: "Pastel", css: "brightness(1.08) contrast(0.92) saturate(1.22)" },
		retro: { label: "Retro", css: "sepia(0.45) contrast(1.08) brightness(0.96)" }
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
	let particles = [];
	let hiddenHudEls = [];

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
			document.querySelectorAll("#app > *:not(canvas):not(.sr-game-canvas), #spkmod-hud, #spkmod-pq, #spkmod-photo-modal").forEach(el => {
				if (el.style.visibility !== "hidden") {
					hiddenHudEls.push([el, el.style.visibility]);
					el.style.visibility = "hidden";
				}
			});
			ensurePhotoBar();
			photoBar.style.display = "flex";
		} else {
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
		filterSel.style.cssText = "background:#1e293b;color:#fff;border:1px solid #475569;border-radius:6px;padding:2px 6px;font-size:11px;";
		for (const [id, f] of Object.entries(FILTERS)) {
			const opt = document.createElement("option");
			opt.value = id; opt.textContent = f.label;
			filterSel.appendChild(opt);
		}
		filterSel.onchange = () => { activeFilter = filterSel.value; applyPhotoTransform(curFov, curRoll, activeFilter); };

		const capBtn = document.createElement("button");
		capBtn.type = "button";
		capBtn.textContent = "📸 " + tPw("photoCapture");
		capBtn.style.cssText = "background:#ec4899;color:#fff;border:none;border-radius:999px;padding:4px 12px;font-weight:800;cursor:pointer;font-size:11px;";
		capBtn.onclick = capturePng;

		const exitBtn = document.createElement("button");
		exitBtn.type = "button";
		exitBtn.textContent = "✕ " + tPw("photoExit");
		exitBtn.style.cssText = "background:#334155;color:#fff;border:1px solid #64748b;border-radius:999px;padding:4px 10px;font-weight:700;cursor:pointer;font-size:11px;";
		exitBtn.onclick = () => setPhotoMode(false);

		photoBar.append(fovLabel, rollLabel, filterSel, capBtn, exitBtn);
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
