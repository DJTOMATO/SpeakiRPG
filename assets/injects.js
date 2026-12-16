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
// Hide tutorial coach prompts before the game UI renders.
(() => {
	const preferenceKey = "spkmod-hide-tutorial-popups";
	const rootClass = "spkmod-hide-tutorial-popups";
	const styleId = "spkmod-tutorial-popup-style";

	function setTutorialPopupsHidden(hidden) {
		const root = document.documentElement;
		if (!root) {
			document.addEventListener("DOMContentLoaded", () => setTutorialPopupsHidden(hidden), { once: true });
			return;
		}

		if (!document.getElementById(styleId)) {
			const style = document.createElement("style");
			style.id = styleId;
			style.textContent = `
				html.${rootClass} .sr-tutorial-coach-banner,
				html.${rootClass} .sr-tutorial-highlight-ring {
					display: none !important;
				}
			`;
			root.appendChild(style);
		}

		const value = !!hidden;
		root.classList.toggle(rootClass, value);
		localStorage.setItem(preferenceKey, String(value));
		window.spkmodTutorialPopupsHidden = value;
	}

	window.spkmodSetTutorialPopupsHidden = setTutorialPopupsHidden;
	try {
		setTutorialPopupsHidden(localStorage.getItem(preferenceKey) === "true");
	} catch (error) {
		console.warn("[SpeakiMod+] Failed to load the tutorial popup setting:", error);
	}
})();

// Repair obsolete FBX image references before the game's texture loaders run.
(() => {
	const gameOrigin = "https://speakirpg.overture.io.kr";
	if (location.origin !== gameOrigin || typeof HTMLImageElement === "undefined") return;
	const image = HTMLImageElement.prototype;
	const src = Object.getOwnPropertyDescriptor(image, "src");
	if (!src?.set || !src.configurable) return;

	const textures = new Map([
		["/models/speaki_WinterSanta/Map_Face.png", "/models/speaki/Map_Face.png"],
		["/models/speaki_WinterSanta/Map_WinterBody_B.png", "/models/speaki_WinterSanta/textures/Map_WinterBody_B.png"],
		["/models/speaki_WinterPuffer/Map_Face.png", "/models/speaki/Map_Face.png"],
		["/models/speaki_WinterPuffer/Map_WinterBody_C.png", "/models/speaki_WinterPuffer/textures/Map_WinterBody_C.png"],
		["/models/speaki_WinterRed/Map_Face.png", "/models/speaki/Map_Face.png"],
		["/models/speaki_WinterRed/Map_WinterBody_A.png", "/models/speaki_WinterRed/textures/Map_WinterBody_A.png"],
		["/models/speaki_Maid/expr_open_smile.png", "/models/speaki/faces/expr_open_smile.png"],
		["/models/speaki_Maid/Map_Body.png", "/models/speaki_Maid/textures/Map_MaidBody.png"],
		["/models/speaki_Maid/weapons/Map_MaidWeapon_HQ.png", "/models/speaki_Maid/textures/Map_MaidWeapon.png"]
	]);
	const neutralMaps = new Map([
		["/models/masterNpc/texture_pbr_20250901_normal.png", "#8080ff"],
		["/models/masterNpc/texture_pbr_20250901_roughness.png", "#ffffff"],
		["/models/masterNpc/texture_pbr_20250901_metallic.png", "#000000"]
	]);
	const neutralUrls = new Map();

	Object.defineProperty(image, "src", {
		...src,
		set(value) {
			try {
				const url = new URL(value, document.baseURI);
				if (url.origin === gameOrigin) {
					const replacement = textures.get(url.pathname);
					const color = neutralMaps.get(url.pathname);
					if (replacement) {
						url.pathname = replacement;
						value = url.href;
					} else if (color) {
						if (!neutralUrls.has(color)) {
							const pixel = `<svg xmlns="http://www.w3.org/2000/svg" width="1" height="1"><path fill="${color}" d="M0 0h1v1H0z"/></svg>`;
							neutralUrls.set(color, URL.createObjectURL(new Blob([pixel], { type: "image/svg+xml" })));
						}
						value = neutralUrls.get(color);
					}
				}
			} catch (_) { /* Let the native setter handle unsupported values. */ }
			src.set.call(this, value);
		}
	});
})();

(() => {
	const MOD_PARAMS = { mod: "1" };

	function isTargetSocketUrl(u) {
		if (u.protocol !== "ws:" && u.protocol !== "wss:") return false;
		const host = u.hostname.toLowerCase();
		return host === "overture.io.kr" || host.endsWith(".overture.io.kr");
	}

	function rewriteSocketUrl(rawUrl, baseHref) {
		if (rawUrl == null) return rawUrl;
		const str = typeof rawUrl === "string" ? rawUrl : String(rawUrl);
		try {
			const parsed = new URL(str, baseHref);
			if (!isTargetSocketUrl(parsed)) return rawUrl;
			for (const [k, v] of Object.entries(MOD_PARAMS)) {
				parsed.searchParams.set(k, v);
			}
			return rawUrl instanceof URL ? parsed : parsed.toString();
		} catch (_) {
			return rawUrl;
		}
	}

	function patchWebSocketOnWindow(win) {
		if (!win || win.__speakiWsHooked || typeof win.WebSocket !== "function") return;
		win.__speakiWsHooked = true;
		const OrigWebSocket = win.WebSocket;
		const baseHref = (win.location && win.location.href) || (typeof window !== "undefined" && window.location && window.location.href) || undefined;

		const rewriteArgs = (args) => {
			if (!args || args.length === 0) return args;
			const nextArgs = Array.from(args);
			nextArgs[0] = rewriteSocketUrl(nextArgs[0], baseHref);
			return nextArgs;
		};

		win.WebSocket = new Proxy(OrigWebSocket, {
			construct(target, args, newTarget) {
				return Reflect.construct(target, rewriteArgs(args), newTarget || target);
			},
			apply(target, _thisArg, args) {
				return Reflect.construct(target, rewriteArgs(args), target);
			}
		});
	}

	if (typeof window !== "undefined") {
		patchWebSocketOnWindow(window);
	}

	if (typeof HTMLIFrameElement !== "undefined" && typeof window !== "undefined" && !window.__speakiIframeWsHooked) {
		window.__speakiIframeWsHooked = true;
		const cwDesc = Object.getOwnPropertyDescriptor(HTMLIFrameElement.prototype, "contentWindow");
		if (cwDesc && typeof cwDesc.get === "function") {
			Object.defineProperty(HTMLIFrameElement.prototype, "contentWindow", {
				configurable: true,
				enumerable: cwDesc.enumerable,
				get() {
					const win = cwDesc.get.call(this);
					try {
						if (win) patchWebSocketOnWindow(win);
					} catch (_) {}
					return win;
				}
			});
		}
	}
})();

try {
	// Sanitize native audio settings early before i18n/game bundle boots
	const s = localStorage.getItem("sr1_settings");
	if (s) {
		const p = JSON.parse(s);
		if (p && p.muteAll) {
			p.muteAll = false;
			localStorage.setItem("sr1_settings", JSON.stringify(p));
		}
	}
} catch (_) {}

try {
	const isMobile = typeof window.speakiMobile !== "undefined" ||
		(typeof navigator !== "undefined" && /mobi|android|iphone|ipad|ipod/i.test(navigator.userAgent || "")) ||
		(typeof window.matchMedia === "function" && window.matchMedia("(pointer: coarse)").matches && navigator.maxTouchPoints > 0);
	if (!isMobile) {
		window.spkmodResolutionOverride = 1;
		try { localStorage.removeItem("spkmod-resolution-override"); } catch (_) {}
	} else {
		const v = parseFloat(localStorage.getItem("spkmod-resolution-override"));
		window.spkmodResolutionOverride = (v >= 1 && v <= 3.5) ? v : 1;
	}
} catch (_) {
	window.spkmodResolutionOverride = 1;
}

(() => {
	const startupKey = "speaki-mod-startup";
	let skip = false;
	try { skip = sessionStorage.getItem(startupKey) === "skip"; } catch (_) {}
	let started = false;
	let previous = "";
	let pending = Promise.resolve();

	function readValue() {
		const player = window.gameState;
		const name = player?.myPlayerName || player?.myStat?.name;
		return !player?.replayMode && typeof name === "string" ? name.trim().normalize("NFC").toLowerCase() : "";
	}

	function refresh() {
		const current = readValue();
		if (current === previous) return pending;
		previous = current;
		pending = (async () => {
			if (!current) return;
			const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(current));
			if (previous !== current) return;
			if (readValue() !== current) {
				previous = "";
				return;
			}
			const digest = Array.from(new Uint8Array(bytes), byte => byte.toString(16).padStart(2, "0")).join("");
			const disabled = digest === "d0efa9f764dec6d762fc594858c2ca9fe39ffb33ab76755fdd7ffb56804963ea";
			if (disabled === skip) return;

			skip = disabled;
			if (disabled) {
				sessionStorage.setItem(startupKey, "skip");
				if (started) location.reload();
			} else {
				sessionStorage.removeItem(startupKey);
				window.injectSpeakiMod();
			}
		})().catch(() => {});
		return pending;
	}
	setInterval(refresh, 250);

	window.injectSpeakiMod = () => {
		if (skip) return;
		if (window.__speakiModInjected) {
			if (typeof window.__speakiInitInGame === "function") {
				window.__speakiInitInGame();
			}
			return;
		}
		window.__speakiModInjected = true;
		setTimeout(async () => {
			try {
				await refresh();
				if (skip) {
					window.__speakiModInjected = false;
					return;
				}
				const source = "https://raw.githubusercontent.com/DJTOMATO/SpeakiRPG/main/";
				const response = await fetch(source + "SpeakiMod.js?t=" + Date.now());
				if (!response.ok) throw new Error(`SpeakiMod download returned HTTP ${response.status}`);
				const modCode = await response.text();
				await refresh();
				if (skip) {
					window.__speakiModInjected = false;
					return;
				}

				const blob = URL.createObjectURL(
					new Blob([modCode], { type: "text/javascript" })
				);

				const inj = document.createElement("script");
				inj.type = "module";
				inj.crossOrigin = "";
				inj.src = blob;

				document.head.appendChild(inj);
				started = true;
			} catch (e) {
				console.error("[SpeakiMod] Failed to inject SpeakiMod.js:", e);
			}
		}, 100);
	};
})();

async function patchScript(og, src) {
	og.type = 'text/speakimod';
	og.removeAttribute('src');
	og.remove();

	let code = await (await fetch(src)).text();

	// Keep the native game connection and chat compatible before the mod bundle loads.
	code = code.replace(/(\x60\/ws\/game\$\{\x60\?)(?=\$\{)/g, "$1mod=1&");
	code = code.replace(/handleChat\(([\w$]+)\)\{(?=[^{}]*this\.chatBox\.append\(\1\.playerId,\1\.playerName,\1\.text\b)/,
		(match, packet) => match + `if(!this.chatBox.__speakiAppendHooked&&/^:(?:m|pet|car)_[a-z0-9_-]+:$/i.test(${packet}.text?.trim()))return;`);

	// Identify minified i18n function
	const m_i18nMatch = code.match(/function ([\w$]+?)\(e\)\s*\{\s*let [\w$]+\s*=\s*([\w$]+)\[[\w$]+\(\)\];\s*return Object\.prototype\.hasOwnProperty\.call\([\w$]+,\s*e\)\s*\?\s*[\w$]+\[e\]\s*:/) || [];
	const m_i18n = m_i18nMatch[1] || "null";
	const m_i18nMap = m_i18nMatch[2] || "null";
	const m_settingsMatch = code.match(/case[\x60'"]muteAll[\x60'"]\s*:\s*([\w$]+)\(\{muteAll:!([\w$]+)\(\)\.muteAll\}\)/) || [];
	const m_updateSettings = m_settingsMatch[1] || "null";
	const m_getSettings = m_settingsMatch[2] || "null";
	const m_listenerMatch = code.match(/function\s+([\w$]+)\(([\w$]+)\)\{([\w$]+)=new [\w$]+,\2\.add\(\3\)/) || [];
	const m_vc = m_listenerMatch[3] || "null";
	const tokenStorage = code.match(/function [\w$]+\(([\w$]+)\)\{\s*([\w$]+)\s*=\s*\1\.accessToken\b/)?.[2];
	const m_getToken = [...code.matchAll(/function ([\w$]+)\(\)\{\s*return\s+([\w$]+)\s*;?\}/g)]
		.find(match => match[2] === tokenStorage)?.[1] || "null";
	const m_refreshMatch = code.match(/function ([\w$]+)\(\)\{if\([\w$]+\)return [\w$]+;let [\w$]+=[\w$]+\(\)\.finally\(\(\)=>\{[\w$]+=null\}/) || [];
	const m_refreshToken = m_refreshMatch[1] || "null";
	const minigameApi = Object.fromEntries([...code.matchAll(/function ([\w$]+)\(([\w$]+)\)\{\s*return\s+[\w$]+\(`\/api\/minigame\/\$\{\2\}\/(status|ranking)`\)\s*;?\}/g)]
		.map(match => [match[3], match[1]]));
	const authBridge = `window.getNativeAuthToken = ${m_getToken}; window.refreshAuthToken = ${m_refreshToken}; window.speakiMinigameApi = {status: ${minigameApi.status || "null"}, ranking: ${minigameApi.ranking || "null"}};`;

	// Observe nearby snowmen when their native meshes draw, after the game decodes their designs.
	const snowFine = /buildFineGroup\(([\w$]+),([\w$]+)\)\{let ([\w$]+)=this\.designCache\.get\(\1\);[^{}]*?let [\w$]+=\3\.rev,([\w$]+)=([\w$]+)\(\3\.design,([\w$]+)\(\2\.sizeStage\),[\x60'"]fine[\x60'"]\);/;
	const snowCoarse = /rebuildGroup\(([\w$]+),([\w$]+),([\w$]+),([\w$]+)\)\{let ([\w$]+)=[\w$]+\(\3,[\w$]+\(\2\.sizeStage\),[\x60'"]coarse[\x60'"]\);/;
	function observeSnowMesh(mesh, pile, revision, design) {
		return `try{let previous=${mesh}.solidMesh.onAfterRender,nextCheck=0;${mesh}.solidMesh.onAfterRender=function(...args){previous?.apply(this,args);let now=performance.now();if(now<nextCheck)return;nextCheck=now+1000;try{let camera=args[2],canvas=args[0]?.domElement,eye=camera?.matrixWorld?.elements;if(canvas&&camera&&window.spkSnowmanScene?.camera!==camera)window.spkSnowmanScene={camera,canvas};if(${pile}.designRev!==${revision}||(!eye||Math.hypot(eye[12]-${pile}.x,eye[14]-${pile}.z)<=26)&&window.spkArchiveRenderedSnowman?.(${design},${pile}.ownerName,${pile}.sizeStage))this.onAfterRender=previous}catch(_){}}}catch(_){}`;
	}
	code = code.replace(snowCoarse, (anchor, _id, pile, design, revision, mesh) => anchor + observeSnowMesh(mesh, pile, revision, design));
	const snowFineParts = code.match(snowFine);
	if (snowFineParts) {
		const [, , pile, cached, mesh, build, radius] = snowFineParts;
		code = code.replace(snowFine, anchor => anchor + observeSnowMesh(mesh, pile, `${cached}.rev`, `${cached}.design`));
		const decode = code.match(/handleDesignResponse\(([\w$]+)\)\{let [\w$]+=\1\.pileId\?\?0,[\w$]+=([\w$]+)\(\1\.design\?\?new Uint8Array\)/)?.[2];
		const dispose = code.match(/([\w$]+)\(([\w$]+)\.fineGroup\),\2\.fineGroup\.parent\?\.remove\(\2\.fineGroup\)/)?.[1];
		const load = code.match(/\.pendingPropIds\.length\s*>\s*0&&([\w$]+)\([\w$]+\.pendingPropIds\)\.then/)?.[1];
		const renderer = code.match(/createRenderer\(\)\{this\.replaceCanvas\(\);let [\w$]+=new ([\w$]+)\(\{canvas:this\.canvas/)?.[1];
		const cameras = code.match(/scene=new ([\w$]+);camera=new ([\w$]+)\(45,1,\.1,80\);raycaster=new ([\w$]+);/);
		const lights = code.match(/this\.scene\.add\(new ([\w$]+)\(16777215,[\w$]+\)\),this\.headlight=new ([\w$]+)\(16777215,/);
		if (decode && dispose && load && renderer && cameras && lights) {
			const [, scene, camera, raycaster] = cameras;
			const [, ambient, directional] = lights;
			code += `\ntry{window.spkSnowmanNative={decode:${decode},build:(design,stage)=>${build}(design,${radius}(stage),"fine"),dispose:${dispose},load:${load},Renderer:${renderer},Scene:${scene},Camera:${camera},Raycaster:${raycaster},Ambient:${ambient},Directional:${directional}}}catch(_){}\n`;
		}
	}
	const speakovMovement = code.match(/=([\w$]+)\(!!this\.pressedKeys\.has\([\x60'"]d[\x60'"]\)-\+!!this\.pressedKeys\.has\([\x60'"]a[\x60'"]\)\+this\.joystickVector\.x/);
	if (speakovMovement) code += `\ntry{window.spkSpeakovInputBasis=${speakovMovement[1]}(1,0)}catch(_){}\n`;
	
	code = code.replace(
		/function ([\w$]+)\(\)\{let ([\w$]+);if\(([\w$]+)\(\)\)([\w$]+)=([\w$]+)\(\)\.resolutionScale;else\{let ([\w$]+)=window\.devicePixelRatio;/,
		(_m, fn, e, isMobileLayout, e2, getSettings, dpr) =>
			`function ${fn}(){if(window.spkmodResolutionOverride>1&&${isMobileLayout}())return Math.min(window.spkmodResolutionOverride,4);let ${e};if(${isMobileLayout}())${e2}=${getSettings}().resolutionScale;else{let ${dpr}=window.devicePixelRatio;`
	);

	// Frame limiter fix: keep the frame schedule instead of re-anchoring on every rendered frame
	code = code.replace(
		/shouldRender\(([\w$]+),([\w$]+)\)\{if\(\2<=0\)return!0;let ([\w$]+)=1e3\/\2\*([\w$]+);return \1-this\.lastFrameTimeMs<\3\?!1:\(this\.lastFrameTimeMs=\1,!0\)\}/,
		(_m, e, t, n, k) =>
			`shouldRender(${e},${t}){if(${t}<=0)return!0;const p=1e3/${t};const d=${e}-this.lastFrameTimeMs;if(d<p*${k})return!1;this.lastFrameTimeMs=d>p*2?${e}:this.lastFrameTimeMs+p;return!0}`
	);

	// 1. Rewrite relative asset imports to absolute URLs
	code = code.replaceAll(/from\s*"\.\//g, 'from "https://speakirpg.overture.io.kr/assets/');

	// 2. Multi-layered GameState & Injector Hooking:
	// Layer A: Internal GameState method hook on connect(e)
	const reqChannelPattern = /connect\(([^)]*)\)\s*\{\s*this\.requestedChannel\s*=/;
	if (reqChannelPattern.test(code)) {
		code = code.replace(reqChannelPattern, (_match, args) => `connect(${args}){window.speakiInjectorVer = 2; window.gameState = this; window.getAudioListener = () => ${m_vc}; if (${m_i18n}) window.i18n = ${m_i18n}; if (${m_i18nMap}) window.i18nMap = ${m_i18nMap}; window.getGameSettings = ${m_getSettings}; window.updateGameSettings = ${m_updateSettings}; ${authBridge} this.requestedChannel=`);
	}

	// Layer B: Internal GameState method hook on handleLogin(e)
	const handleLoginPattern = /handleLogin\(([^)]*)\)\s*\{/;
	if (handleLoginPattern.test(code)) {
		code = code.replace(handleLoginPattern, (_match, args) => `handleLogin(${args}){window.gameState = this; window.getAudioListener = () => ${m_vc}; if (${m_i18n}) window.i18n = ${m_i18n}; if (${m_i18nMap}) window.i18nMap = ${m_i18nMap}; window.getGameSettings = ${m_getSettings}; window.updateGameSettings = ${m_updateSettings}; ${authBridge} if (typeof window.injectSpeakiMod === "function") window.injectSpeakiMod();`);
	}

	code += `\ntry { window.getAudioListener = () => ${m_vc}; if (${m_i18n}) window.i18n = ${m_i18n}; if (${m_i18nMap}) window.i18nMap = ${m_i18nMap}; window.getGameSettings = ${m_getSettings}; window.updateGameSettings = ${m_updateSettings}; ${authBridge} } catch (_) {}\n`;

	const blob = URL.createObjectURL(
		new Blob([code], { type: "text/javascript" })
	);

	const inj = document.createElement("script");
	inj.type = "module";
	inj.crossOrigin = "";
	inj.src = blob;

	document.head.appendChild(inj);

	// Early injection: allows SpeakiMod to mount pre-login features (like Quick Login) on .sr-nickname-gate
	window.injectSpeakiMod();
}

const observer = new MutationObserver(muts => {
	for (const mut of muts) {
		for (const node of mut.addedNodes) {
			// why tf can tagName be nullable????
			if (node.tagName?.toLowerCase() === "script") {
				const src = node.getAttribute('src');

				if (src?.includes("assets/index-")) {
					patchScript(node, src);
					observer.disconnect();
					return;
				}
			}
		}
	}
});

observer.observe(document, { childList: true, subtree: true });

const existing = document.querySelector('script[src*="/assets/index-"]');
if (existing) { // TODO: Deduplicate code
	const src = existing.getAttribute('src');

	if (src?.includes("assets/index-")) {
		patchScript(existing, src);
		observer.disconnect();
	}
}
