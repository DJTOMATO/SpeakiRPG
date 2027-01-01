/*
 * SpeakiMod (speakimod.js)
 * Copyright (c) Alluseri (https://github.com/Alluseri/SpeakiMod)
 *
 * Redistribution and use in source and binary forms, with or without
 * modification, are permitted provided that the following conditions are met:
 *
 * 1. Redistributions of source code must retain the above copyright notice, this
 *    list of conditions and the following disclaimer.
 * 2. Redistributions in binary form must reproduce the above copyright notice,
 *    this list of conditions and the following disclaimer in the documentation
 *    and/or other materials provided with the distribution.
 * 3. Neither the name of the copyright holder nor the names of its
 *    contributors may be used to endorse or promote products derived from
 *    this software without specific prior written permission.
 *
 * THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS"
 * AND ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE
 * IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE ARE
 * DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT HOLDER OR CONTRIBUTORS BE LIABLE
 * FOR ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR CONSEQUENTIAL
 * DAMAGES (INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR
 * SERVICES; LOSS OF USE, DATA, OR PROFITS; OR BUSINESS INTERRUPTION) HOWEVER
 * CAUSED AND ON ANY THEORY OF LIABILITY, WHETHER IN CONTRACT MODEL, STRICT
 * LIABILITY, OR TORT (INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT
 * OF THE USE OF THIS SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.
 */

/*
 * SpeakiMod+ modifications and additions:
 * Copyright (C) 2026 DJTOMATO (and contributors, where applicable)
 * Repository: https://github.com/DJTOMATO/SpeakiRPG
 *
 * Licensed under GPL-3.0 (see repository LICENSE file), while preserving
 * the upstream SpeakiMod (Alluseri) BSD-3-Clause license terms above.
 *
 * Attribution & Distribution Notice:
 * - Retain both the upstream Alluseri notice above and this SpeakiMod+
 *   notice in copies or derivative works, crediting SpeakiMod+ (DJTOMATO)
 *   for modifications and additions.
 * - Provided "AS IS", without warranty of any kind.
 */

const _spkPatchWebSocketOnWindow = (() => {
	const MOD_PARAMS = { mod: '1' };

	function isTargetSocketUrl(u) {
		if (u.protocol !== 'ws:' && u.protocol !== 'wss:') return false;
		const host = u.hostname.toLowerCase();
		return host === 'overture.io.kr' || host.endsWith('.overture.io.kr');
	}

	function rewriteSocketUrl(rawUrl, baseHref) {
		if (rawUrl == null) return rawUrl;
		const str = typeof rawUrl === 'string' ? rawUrl : String(rawUrl);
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

	return function patchWebSocketOnWindow(win) {
		if (!win || win.__speakiWsHooked || typeof win.WebSocket !== 'function') return;
		win.__speakiWsHooked = true;
		const OrigWebSocket = win.WebSocket;
		const baseHref = (win.location && win.location.href) || (typeof window !== 'undefined' && window.location && window.location.href) || undefined;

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
	};
})();

if (typeof window !== 'undefined') {
	_spkPatchWebSocketOnWindow(window);
}

(function ensureModSocketGateConnected() {
	if (typeof window === 'undefined' || window.__speakiWsReconnectChecked) return;

	function getActiveSocketInfo() {
		const gs = typeof window.gameState !== 'undefined' ? window.gameState : null;
		const wrapper = gs && gs.socket;
		const rawWs = (wrapper && wrapper.socket instanceof WebSocket)
			? wrapper.socket
			: (wrapper instanceof WebSocket ? wrapper : null);
		const url = (rawWs && rawWs.url) || (wrapper && wrapper.socket && wrapper.socket.url) || (wrapper && wrapper.url) || '';
		return { gs, wrapper, rawWs, url };
	}

	function isModGateMissing(url) {
		if (!url) return false;
		try {
			const u = new URL(url, window.location.href);
			if (u.protocol !== 'ws:' && u.protocol !== 'wss:') return false;
			const host = u.hostname.toLowerCase();
			if (host !== 'overture.io.kr' && !host.endsWith('.overture.io.kr')) return false;
			return u.searchParams.get('mod') !== '1';
		} catch (_) {
			return false;
		}
	}

	function checkAndReconnect() {
		if (window.__speakiWsReconnectChecked) return true;
		const { gs, wrapper, rawWs, url } = getActiveSocketInfo();
		if (!url) return false;

		window.__speakiWsReconnectChecked = true;
		if (!isModGateMissing(url)) return true;

		console.warn('[SpeakiMod+] Detected pre-hook WebSocket without mod gate params; forcing clean reconnect.');
		const prevChannel = gs && gs.requestedChannel;
		try {
			if (wrapper && typeof wrapper.disconnect === 'function') {
				wrapper.disconnect();
			} else if (rawWs && typeof rawWs.close === 'function' && (rawWs.readyState === WebSocket.OPEN || rawWs.readyState === WebSocket.CONNECTING)) {
				rawWs.close(1000, 'SpeakiMod gate reconnect');
			}
		} catch (_) {}

		setTimeout(() => {
			try {
				const latest = getActiveSocketInfo();
				if (latest.url && !isModGateMissing(latest.url)) return;
				if (gs && typeof gs.connect === 'function' && prevChannel !== undefined) {
					gs.connect(prevChannel);
				}
			} catch (_) {}
		}, 250);
		return true;
	}

	if (!checkAndReconnect()) {
		let attempts = 0;
		const timer = setInterval(() => {
			attempts++;
			if (checkAndReconnect() || attempts >= 25) {
				clearInterval(timer);
			}
		}, 200);
	}
})();

// Suppress report-only CSP warnings, Three.js duplicate-instance warnings, WebGPU Windows powerPreference warnings, and unsupported iframe allow="web-share"
try {
	const _spkOrigWarn = console.warn;
	console.warn = function(...args) {
		if (typeof args[0] === 'string' && (args[0].includes('violates the following Content Security Policy directive') || args[0].includes('Content Security Policy') || args[0].includes('Multiple instances of Three.js'))) return;
		return _spkOrigWarn.apply(this, args);
	};
	const _spkOrigError = console.error;
	console.error = function(...args) {
		if (typeof args[0] === 'string' && (args[0].includes('violates the following Content Security Policy directive') || args[0].includes('Content Security Policy'))) return;
		return _spkOrigError.apply(this, args);
	};
	// Silently skip the game's broken bloomPipeline compositeMaterial (Three.js r185 duplicate colorspace_pars_fragment bug)
	// Keeps visuals 100% identical to vanilla without WebGL compile/useProgram console spam, and auto-steps aside once the game fixes it.
	if (typeof window !== 'undefined' && !window.__spkmodBloomGuardPatched) {
		window.__spkmodBloomGuardPatched = true;
		const patchRendererBloomMaterial = (renderer) => {
			if (!renderer || renderer.__spkmodBloomGuardPatched || typeof renderer.renderBufferDirect !== 'function') return;
			renderer.__spkmodBloomGuardPatched = true;
			const origRenderBufferDirect = renderer.renderBufferDirect;
			const checkedMaterials = new WeakSet();
			renderer.renderBufferDirect = function(camera, scene, geometry, material, object, group) {
				if (material && !checkedMaterials.has(material)) {
					checkedMaterials.add(material);
					if (material.isShaderMaterial && !material.isRawShaderMaterial && typeof material.fragmentShader === 'string' && material.fragmentShader.indexOf('colorspace_pars_fragment') !== -1) {
						material.visible = false;
						if (object && object.isMesh) object.visible = false;
						// Broken bloom compositeMaterial disabled cleanly; restore hot path immediately for zero overhead
						renderer.renderBufferDirect = origRenderBufferDirect;
						return;
					}
				}
				return origRenderBufferDirect.call(this, camera, scene, geometry, material, object, group);
			};
		};

		let bloomGuardTries = 0;
		const bloomGuardTimer = setInterval(() => {
			bloomGuardTries++;
			const gs = typeof window.gameState !== 'undefined' ? window.gameState : null;
			const sc = gs && gs.scene;
			if (sc) {
				clearInterval(bloomGuardTimer);
				if (typeof spkmodShaderRuntime !== 'undefined' && spkmodShaderRuntime && spkmodShaderRuntime.renderer) {
					patchRendererBloomMaterial(spkmodShaderRuntime.renderer);
					return;
				}
				const prevAfter = sc.onAfterRender;
				const probeAfter = function(r) {
					if (typeof prevAfter === 'function') {
						try { prevAfter.apply(this, arguments); } catch (_) {}
					}
					if (r && typeof r.renderBufferDirect === 'function') {
						if (sc.onAfterRender === probeAfter) sc.onAfterRender = prevAfter;
						patchRendererBloomMaterial(r);
					}
				};
				probeAfter.__spkmodPrevAfter = prevAfter;
				sc.onAfterRender = probeAfter;
			} else if (bloomGuardTries > 160) {
				clearInterval(bloomGuardTimer);
			}
		}, 250);
	}
	// Compatibility bridge for properties moved into gameState.parts by the game's modular refactor.
	if (typeof window !== 'undefined' && !window.__spkmodPartsCompatInstalled) {
		window.__spkmodPartsCompatInstalled = true;
		const SPKMOD_MOVED_GS_PROPS = [
			["snowPiles", "snow"],
			["expressTrains", "rides"],
			["rideStateStore", "rides"],
			["isLocalOnTrampoline", "rides"],
			["trampolineRhythm", "rides"],
			["mountVisuals", "mounts"],
			["remotePetRegistry", "companions"],
			["remoteDroneCoreRegistry", "companions"],
			["burgerShop", "minigameKitchen"],
			["lunchKitchen", "minigameKitchen"],
			["applyLocalSkin", "localAvatar"],
			["effectiveLocalSkinCode", "localAvatar"],
			["forcedSkinCodeOf", "localAvatar"],
			["setLocalSkin", "localAvatar"],
			["setLocalSoccerTeam", "localAvatar"],
			["myVisualScalePermille", "localAvatar"],
			["mySkinItemId", "localAvatar"],
			["localBaseAvatar", "localAvatar"],
			["partyMemberNamesBySlot", "social"],
			["bloomEffects", "social"],
			["remoteStrokeVisuals", "social"],
			["speakiStroke", "social"],
			["speakiCheekPull", "social"],
			["tryJump", "social"],
			["trySendChat", "social"],
			["tryUsePortal", "entryRequests"],
			["volleyEffects", "combatResults"],
			["handleSkillResult", "combatResults"],
			["applySkillResultEffects", "combatResults"],
			["requestedChannel", "zoneEntry"]
		];
		const spkmodInstallPartsCompat = (gs) => {
			if (!gs || !gs.parts || gs.__spkmodPartsCompat) return false;
			gs.__spkmodPartsCompat = true;
			for (let i = 0; i < SPKMOD_MOVED_GS_PROPS.length; i++) {
				const prop = SPKMOD_MOVED_GS_PROPS[i][0];
				const partKey = SPKMOD_MOVED_GS_PROPS[i][1];
				const part = gs.parts[partKey];
				if (!part || (prop in gs)) continue;
				try {
					Object.defineProperty(gs, prop, {
						configurable: true,
						get() {
							const v = part[prop];
							return typeof v === "function" ? v.bind(part) : v;
						},
						set(v) {
							part[prop] = v;
						}
					});
				} catch (_) {}
			}
			return true;
		};
		window.spkmodInstallPartsCompat = spkmodInstallPartsCompat;
		const spkmodInstallEmoteCompat = (gs) => {
			if (!gs || typeof gs.sendEmoteNow === "function") return false;
			const social = gs.parts && gs.parts.social;
			if (social && typeof social.sendEmoteNow === "function") {
				const fnToWrapper = new WeakMap();
				const wrapperToFn = new WeakMap();
				try {
					Object.defineProperty(gs, "sendEmoteNow", {
						configurable: true,
						get() {
							const fn = social.sendEmoteNow;
							if (typeof fn !== "function") return fn;
							let wrapped = fnToWrapper.get(fn);
							if (!wrapped) {
								wrapped = function (...args) {
									return fn.apply(social, args);
								};
								fnToWrapper.set(fn, wrapped);
								wrapperToFn.set(wrapped, fn);
							}
							if ("spkmodWinter" in fn && fn.spkmodWinter) {
								wrapped.spkmodWinter = fn.spkmodWinter;
							} else {
								delete wrapped.spkmodWinter;
							}
							if (fn.__spkmodSocialHooked) {
								wrapped.__spkmodSocialHooked = fn.__spkmodSocialHooked;
							} else {
								delete wrapped.__spkmodSocialHooked;
							}
							return wrapped;
						},
						set(v) {
							if (typeof v === "function") {
								social.sendEmoteNow = wrapperToFn.get(v) || v;
							}
						}
					});
					return true;
				} catch (_) {}
			}
			if (gs.socket && typeof gs.socket.sendEmote === "function") {
				gs.sendEmoteNow = function (emoteId, jumpStage = 0) {
					return gs.socket.sendEmote(emoteId, jumpStage);
				};
				return true;
			}
			return false;
		};
		window.spkmodInstallEmoteCompat = spkmodInstallEmoteCompat;
		setInterval(() => {
			const gs = window.gameState;
			if (gs && gs.parts && !gs.__spkmodPartsCompat) {
				spkmodInstallPartsCompat(gs);
			}
			if (gs && typeof gs.sendEmoteNow !== "function") {
				spkmodInstallEmoteCompat(gs);
			}
		}, 1000);
		if (window.gameState && window.gameState.parts) {
			spkmodInstallPartsCompat(window.gameState);
		}
		if (window.gameState) {
			spkmodInstallEmoteCompat(window.gameState);
		}
	}
	if (typeof GPU !== 'undefined' && GPU.prototype && typeof GPU.prototype.requestAdapter === 'function' && /Win/i.test(navigator.platform || navigator.userAgent || '')) {
		const _spkOrigRequestAdapter = GPU.prototype.requestAdapter;
		GPU.prototype.requestAdapter = function(options) {
			if (options && typeof options === 'object' && 'powerPreference' in options) {
				const { powerPreference, ...rest } = options;
				return _spkOrigRequestAdapter.call(this, Object.keys(rest).length ? rest : undefined);
			}
			return _spkOrigRequestAdapter.apply(this, arguments);
		};
	}
	if (typeof HTMLIFrameElement !== 'undefined') {
		const stripWebShare = (val) => typeof val === 'string'
			? val.replace(/(^|[;\s])web-share(?=[;\s]|$)/gi, '$1').replace(/;\s*;/g, ';').replace(/^\s*;\s*|\s*;\s*$/g, '').trim()
			: val;
		const _spkOrigSetAttr = HTMLIFrameElement.prototype.setAttribute;
		HTMLIFrameElement.prototype.setAttribute = function(name, value) {
			if (typeof name === 'string' && name.toLowerCase() === 'allow') {
				value = stripWebShare(value);
			}
			return _spkOrigSetAttr.call(this, name, value);
		};
		const allowDesc = Object.getOwnPropertyDescriptor(HTMLIFrameElement.prototype, 'allow');
		if (allowDesc && typeof allowDesc.set === 'function') {
			Object.defineProperty(HTMLIFrameElement.prototype, 'allow', {
				configurable: true,
				enumerable: allowDesc.enumerable,
				get: allowDesc.get,
				set(value) {
					return allowDesc.set.call(this, stripWebShare(value));
				}
			});
		}
		const cwDesc = Object.getOwnPropertyDescriptor(HTMLIFrameElement.prototype, 'contentWindow');
		if (cwDesc && typeof cwDesc.get === 'function') {
			Object.defineProperty(HTMLIFrameElement.prototype, 'contentWindow', {
				configurable: true,
				enumerable: cwDesc.enumerable,
				get() {
					const win = cwDesc.get.call(this);
					if (win) {
						try { _spkPatchWebSocketOnWindow(win); } catch (_) {}
						try {
							if (win.location && win.location.href === 'about:blank' && !win.__spkPostMsgPatched) {
								const origPost = win.postMessage;
								if (typeof origPost === 'function') {
									win.__spkPostMsgPatched = true;
									win.postMessage = function(message, targetOrigin) {
										try {
											if (win.location.href === 'about:blank' && typeof targetOrigin === 'string' && targetOrigin !== '*' && targetOrigin !== window.location.origin) {
												return;
											}
										} catch (_) {}
										return origPost.apply(this, arguments);
									};
								}
							}
						} catch (_) {}
					}
					return win;
				}
			});
		}
	}
} catch (_) {}

if (window.speakiMod)
	throw "Duplicate injection";

const isElectronEnv = typeof window.electronAPI !== "undefined" || (typeof navigator !== "undefined" && /electron/i.test(navigator.userAgent || ""));
const isSpeakiMobile = typeof window.speakiMobile !== "undefined";

function spkmodIsMobile() {
	if (typeof window.speakiMobile !== "undefined") return true;
	if (typeof navigator !== "undefined" && /mobi|android|iphone|ipad|ipod/i.test(navigator.userAgent || "")) return true;
	if (typeof window.matchMedia === "function" && window.matchMedia("(pointer: coarse)").matches && navigator.maxTouchPoints > 0) return true;
	if (typeof document !== "undefined" && document.body && document.body.classList.contains("sr-mobile-layout")) return true;
	return false;
}
window.spkmodIsMobile = spkmodIsMobile;

const SPKMOD_PROTOCOL_VERSION = 2;
window.SPKMOD_PROTOCOL_VERSION = SPKMOD_PROTOCOL_VERSION;

function spkmodShowUnauthorizedClientWarning() {
	if (document.body && !document.getElementById('spkmod-authorized-client-warning')) {
		const acTranslations = {
			en: { title: "⚠️ Unauthorized Client Detected", body: "SpeakiMod+ is designed exclusively for the SpeakiRPG Client.<br><br>To prevent cheating and server abuse, running this mod via third-party browser extensions (like Tampermonkey) is strictly prohibited.", btn: "Download SpeakiRPG Client" },
			ko: { title: "⚠️ 비정상적인 클라이언트 감지됨", body: "SpeakiMod+는 SpeakiRPG 클라이언트 전용입니다.<br><br>부정행위 및 서버 남용을 방지하기 위해 타사 브라우저 확장 프로그램(예: Tampermonkey)을 통해 이 모드를 실행하는 것은 엄격히 금지됩니다.", btn: "SpeakiRPG 클라이언트 다운로드" },
			ja: { title: "⚠️ 不正なクライアントを検出しました", body: "SpeakiMod+はSpeakiRPGクライアント専用です。<br><br>チート行為やサーバーの乱用を防ぐため、サードパーティのブラウザ拡張機能(Tampermonkeyなど)を使用してこのModを実行することは固く禁じられています。", btn: "SpeakiRPGクライアントをダウンロード" },
			zh: { title: "⚠️ 偵測到未授權的客戶端", body: "SpeakiMod+ 僅限於 SpeakiRPG 客戶端使用。<br><br>為防止作弊與伺服器濫用，嚴禁透過第三方瀏覽器擴充功能（如 Tampermonkey）執行此模組。", btn: "下載 SpeakiRPG 客戶端" }
		};

		const notices = {
			en: 'Unauthorized changes to the SpeakiRPG client are unsupported. Using them may put your account at risk of a ban. The SpeakiMod team accepts no responsibility for penalties resulting from their use.',
			ko: '승인되지 않은 SpeakiRPG 클라이언트 수정은 지원하지 않습니다. 사용 시 계정이 제재될 수 있으며, SpeakiMod 팀은 그에 따른 제재에 책임을 지지 않습니다.',
			ja: '未承認の SpeakiRPG クライアント改変はサポート対象外です。使用によりアカウントが停止される場合があり、SpeakiMod チームはその処分に責任を負いません。',
			zh: '未經授權的 SpeakiRPG 客戶端修改不受支援。使用這類修改可能導致帳號被封鎖，SpeakiMod 團隊不對因此產生的處分負責。'
		};
		const contributions = {
			en: 'We welcome code contributions on {github}.',
			ko: '{github}에서 코드 기여를 환영합니다.',
			ja: '{github} でコードのコントリビューションを歓迎しています。',
			zh: '歡迎在 {github} 提交程式碼。'
		};
		const githubLink = '<a href="https://github.com/DJTOMATO/SpeakiRPG/pulls" target="_blank" rel="noopener noreferrer" style="color:#93c5fd">GitHub</a>';
		for (const [lang, notice] of Object.entries(notices)) {
			acTranslations[lang].body += '<br><br>' + notice + '<br><br>' + contributions[lang].replace('{github}', githubLink);
		}
		window._antiCheatSetLang = function(lang) {
			const t = acTranslations[lang] || acTranslations.en;
			document.getElementById('ac-title').innerHTML = t.title;
			document.getElementById('ac-body').innerHTML = t.body;
			document.getElementById('ac-btn').innerText = t.btn;
		};

		document.body.insertAdjacentHTML('beforeend', `
			<div id="spkmod-authorized-client-warning" role="alertdialog" style="position: fixed; top: 0; left: 0; width: 100vw; height: 100vh; background: rgba(15, 23, 42, 0.98); z-index: 2147483647; display: flex; flex-direction: column; justify-content: center; align-items: center; color: white; font-family: sans-serif; text-align: center; padding: 20px;">
				<div style="display: flex; gap: 10px; margin-bottom: 30px;">
					<button onclick="window._antiCheatSetLang('en')" style="padding: 8px 12px; background: #334155; color: white; border: 1px solid #475569; border-radius: 6px; cursor: pointer; font-weight: bold;">English</button>
					<button onclick="window._antiCheatSetLang('ko')" style="padding: 8px 12px; background: #334155; color: white; border: 1px solid #475569; border-radius: 6px; cursor: pointer; font-weight: bold;">한국어</button>
					<button onclick="window._antiCheatSetLang('ja')" style="padding: 8px 12px; background: #334155; color: white; border: 1px solid #475569; border-radius: 6px; cursor: pointer; font-weight: bold;">日本語</button>
					<button onclick="window._antiCheatSetLang('zh')" style="padding: 8px 12px; background: #334155; color: white; border: 1px solid #475569; border-radius: 6px; cursor: pointer; font-weight: bold;">中文</button>
				</div>
				<h1 id="ac-title" style="color: #ef4444; margin-bottom: 20px; font-size: 28px;">${acTranslations.en.title}</h1>
				<img src="https://i.imgur.com/4Qe6qiR.png" alt="Caught!" style="width: 50%; max-width: 350px; margin-bottom: 25px; border-radius: 12px; box-shadow: 0 8px 16px rgba(0,0,0,0.5);">
				<p id="ac-body" style="font-size: 18px; max-width: 600px; line-height: 1.6; margin-bottom: 30px; color: #cbd5e1;">${acTranslations.en.body}</p>
				
				<a id="ac-btn" href="https://github.com/DJTOMATO/SpeakiRPG/releases" style="background: #3b82f6; color: white; text-decoration: none; padding: 14px 28px; border-radius: 8px; font-weight: bold; font-size: 16px; margin-bottom: 25px; transition: background 0.2s;">${acTranslations.en.btn}</a>
				
				<div style="background: #0f172a; padding: 12px 16px; border-radius: 8px; border: 1px solid #334155; display: flex; align-items: center; gap: 12px;">
					<input type="text" readonly value="https://github.com/DJTOMATO/SpeakiRPG/releases" onfocus="this.select()" style="background: transparent; color: #94a3b8; border: none; width: 320px; font-size: 15px; outline: none; user-select: all;">
					<button onclick="navigator.clipboard.writeText('https://github.com/DJTOMATO/SpeakiRPG/releases'); this.innerText='Copied!'; this.style.background='#22c55e'; setTimeout(()=> { this.innerText='Copy'; this.style.background='#475569'; }, 2000);" style="background: #475569; color: white; border: none; padding: 8px 16px; border-radius: 6px; cursor: pointer; font-weight: bold; font-size: 13px; transition: background 0.2s; width: 80px;">Copy</button>
				</div>
			</div>
		`);
	}
}

if (!isElectronEnv && !isSpeakiMobile) {
	if (document.body) spkmodShowUnauthorizedClientWarning();
	else document.addEventListener('DOMContentLoaded', spkmodShowUnauthorizedClientWarning, { once: true });
	throw new Error("SpeakiMod: Blocked unauthorized third-party extension usage.");
}

function spkmodDetectMiningPatch() {
	const markers = ['__MINING_LOCAL_CAMERA_FACTORY__', '__MINING_LOCAL_CONTROLS_FACTORY__', '__MINING_LOCAL_I18N__'];
	if (markers.filter(key => Object.getOwnPropertyDescriptor(window, key)?.value != null).length >= 2) return true;
	const miningPanel = window.gameState?.miningHost?.shadow;
	return [document, miningPanel].some(root => root?.querySelector?.('style[data-mining-local="true"]') && root.querySelector('#mc-mod-title'));
}

if (spkmodDetectMiningPatch()) spkmodShowUnauthorizedClientWarning();
else {
	const spkmodMiningPatchCheck = setInterval(() => {
		if (!spkmodDetectMiningPatch()) return;
		clearInterval(spkmodMiningPatchCheck);
		spkmodShowUnauthorizedClientWarning();
	}, 2000);
}

window.speakiAuthToken = window.speakiAuthToken || "";

window.gameState = window.gameState || undefined;

var lunCurrentPing = "--";
var lunCurrentFps = "--";

const spkmodQuestResponseJsonCache = new WeakMap();

function spkmodReadQuestResponseJson(response) {
    if (!response || typeof response.clone !== "function") {
        return Promise.resolve(null);
    }

    let promise = spkmodQuestResponseJsonCache.get(response);

    if (!promise) {
        promise = response.clone().json();
        spkmodQuestResponseJsonCache.set(response, promise);
    }

    return promise;
}

window.__spkmodVoiceByteFingerprints = window.__spkmodVoiceByteFingerprints || new Set();
window.__spkmodVoiceAudioBuffers = window.__spkmodVoiceAudioBuffers || new WeakSet();
function spkmodVoiceBufferFingerprint(ab) {
	try {
		if (!ab) return "";
		let bytes = null;
		if (ab instanceof ArrayBuffer) {
			bytes = new Uint8Array(ab);
		} else if (ArrayBuffer.isView(ab)) {
			bytes = new Uint8Array(ab.buffer, ab.byteOffset, ab.byteLength);
		} else {
			return "";
		}
		if (!bytes || !bytes.byteLength) return "";
		const n = Math.min(32, bytes.byteLength);
		let hex = "";
		for (let i = 0; i < n; i++) {
			hex += bytes[i].toString(16).padStart(2, "0");
		}
		return `${bytes.byteLength}:${hex}`;
	} catch (_) {
		return "";
	}
}

if (!window.__speakiFetchHooked) {
	window.__speakiFetchHooked = true;
	const origFetch = window.fetch;
	window.fetch = async function (...args) {
		const [resource, config] = args;
		const headers = config?.headers;
		if (headers) {
			let authHeader = "";
			if (typeof headers.get === "function") {
				authHeader = headers.get("Authorization") || headers.get("authorization") || "";
			} else if (typeof headers === "object") {
				authHeader = headers.Authorization || headers.authorization || headers.Bearer || "";
			}
			if (authHeader && authHeader.includes("Bearer ")) {
				window.speakiAuthToken = authHeader.replace(/^Bearer\s+/i, "").trim();
			} else if (authHeader && authHeader.includes("eyJhb")) {
				window.speakiAuthToken = authHeader.trim();
			}
		}
		const res = await origFetch.apply(this, args);
		try {
			const url = typeof resource === "string" ? resource : (resource?.url || "");
			if (res && res.ok && /\/audio\/voice\//i.test(url)) {
				try {
					const ab = await res.arrayBuffer();
					const fp = spkmodVoiceBufferFingerprint(ab);
					if (fp) window.__spkmodVoiceByteFingerprints.add(fp);
					return new Response(ab, { status: res.status, statusText: res.statusText, headers: res.headers });
				} catch (_) {
					return res;
				}
			}
			// Detect a successful quest reward claim (single or claim-all)
			const method = String(config?.method || resource?.method || "GET").toUpperCase();			
			const claimMatch = url.match(/\/api\/quests\/([^/?#]+)\/claim(?:[/?#]|$)/i);
			if (method === "POST" && res.ok && claimMatch) {
				const questId = decodeURIComponent(claimMatch[1]);
				console.info("[SpeakiMod+] Quest reward claimed; clearing pins:", questId);
				if (window.__spkmodCachedQuests && window.__spkmodCachedQuests[questId]) {
					window.__spkmodCachedQuests[questId].isClaimed = true;
					window.__spkmodCachedQuests[questId].isCompleted = true;
				}
				if (typeof clearClaimedQuestPin === "function") {
					clearClaimedQuestPin({questId: questId, isClaimed: true});
				}
				if (typeof refreshPinButtons === "function") refreshPinButtons();
				if (typeof renderQuestChecklist === "function") renderQuestChecklist();
			}
			if (method === "POST" && res.ok && /\/api\/quests\/claim-all(?:[/?#]|$)/i.test(url)) {
				spkmodReadQuestResponseJson(res).then(data => {
					const claimedIds = Array.isArray(data?.claimedQuestIds) ? data.claimedQuestIds : [];
					for (const qId of claimedIds) {
						if (window.__spkmodCachedQuests && window.__spkmodCachedQuests[qId]) {
							window.__spkmodCachedQuests[qId].isClaimed = true;
							window.__spkmodCachedQuests[qId].isCompleted = true;
						}
						if (typeof clearClaimedQuestPin === "function") {
							clearClaimedQuestPin({questId: qId, isClaimed: true});
						}
					}
					if (typeof refreshPinButtons === "function") refreshPinButtons();
					if (typeof renderQuestChecklist === "function") renderQuestChecklist();
				}).catch(() => {});
			}
			if (url && url.includes("/api/quests") && !/\/claim(?:-all)?(?:[/?#]|$)/i.test(url)) {
				const periodMatch = url.match(/[?&]period=([^&#]+)/i);
				const reqPeriod = periodMatch ? decodeURIComponent(periodMatch[1]).toLowerCase() : undefined;
    			spkmodReadQuestResponseJson(res).then(data => {
        			if (!Array.isArray(data)) return;
        			window.__spkmodMergeCompletedQuests?.(data);
        			for (let idx = 0; idx < data.length; idx++) {
            			const q = data[idx];
            			if (!q?.questId) continue;
            			const cachedQuest = spkmodCacheQuestRecord(q, reqPeriod, idx);
            			if (q.isClaimed) {
                			clearClaimedQuestPin(cachedQuest);
            			} else if (typeof lunPinnedQuestId !== "undefined" && lunPinnedQuestId && String(lunPinnedQuestId) === String(q.questId)) {
                			if (typeof updatePinnedQuestDisplay === "function") {
                    			updatePinnedQuestDisplay(cachedQuest);
                			}
            			}
        			}
        			if (typeof scheduleSpkmodQuestPinScan === "function") scheduleSpkmodQuestPinScan();
        			if (typeof refreshPinButtons === "function") refreshPinButtons();
        			if (typeof renderQuestChecklist === "function") renderQuestChecklist();
    			}).catch(() => {});
			}
		} catch (_) {}
		return res;
	};
}

if (!window.__spkmodVoiceWebAudioHooked) {
	window.__spkmodVoiceWebAudioHooked = true;
	try {
		const ctxProto = (typeof BaseAudioContext !== "undefined" && BaseAudioContext.prototype)
			|| (typeof AudioContext !== "undefined" && AudioContext.prototype)
			|| (typeof webkitAudioContext !== "undefined" && webkitAudioContext.prototype);
		if (ctxProto && typeof ctxProto.decodeAudioData === "function") {
			const origDecode = ctxProto.decodeAudioData;
			ctxProto.decodeAudioData = function (audioData, successCallback, errorCallback) {
				let isVoice = false;
				try {
					const fp = spkmodVoiceBufferFingerprint(audioData);
					isVoice = !!fp && window.__spkmodVoiceByteFingerprints.has(fp);
				} catch (_) {}
				const args = Array.prototype.slice.call(arguments);
				if (isVoice && typeof successCallback === "function") {
					args[1] = function (buffer) {
						if (buffer && typeof buffer === "object") {
							try { window.__spkmodVoiceAudioBuffers.add(buffer); } catch (_) {}
						}
						return successCallback.apply(this, arguments);
					};
				}
				const ret = origDecode.apply(this, args);
				if (isVoice && ret && typeof ret.then === "function") {
					ret.then((buf) => {
						if (buf && typeof buf === "object") {
							try { window.__spkmodVoiceAudioBuffers.add(buf); } catch (_) {}
						}
					}, () => {});
				}
				return ret;
			};
		}
		if (typeof AudioNode !== "undefined" && AudioNode.prototype && typeof AudioNode.prototype.connect === "function") {
			const origConnect = AudioNode.prototype.connect;
			AudioNode.prototype.connect = function (destination) {
				try {
					if (
						typeof AudioBufferSourceNode !== "undefined" &&
						this instanceof AudioBufferSourceNode &&
						this.buffer &&
						window.__spkmodVoiceAudioBuffers.has(this.buffer) &&
						!this.__spkmodVoiceDucked &&
						typeof window.__spkmodIsConcertVoiceDuckActive === "function" &&
						window.__spkmodIsConcertVoiceDuckActive()
					) {
						if (
							destination &&
							typeof GainNode !== "undefined" &&
							destination instanceof GainNode &&
							destination.gain &&
							typeof destination.gain.value === "number"
						) {
							destination.gain.value *= 0.05;
							this.__spkmodVoiceDucked = true;
							return origConnect.apply(this, arguments);
						} else if (
							destination instanceof AudioNode &&
							this.context &&
							typeof this.context.createGain === "function"
						) {
							const duckGain = this.context.createGain();
							duckGain.gain.value = 0.05;
							this.__spkmodVoiceDucked = true;
							origConnect.call(this, duckGain);
							return origConnect.apply(duckGain, arguments);
						}
					}
				} catch (_) {}
				return origConnect.apply(this, arguments);
			};
		}
	} catch (_) {}
}

// --- NETWORK RESILIENCE: SAFE FETCH & CIRCUIT BREAKER ---
const SPKMOD_SERVER_URL = "https://spk.lena.moe";
const SPKMOD_REPO_ASSETS = "https://raw.githubusercontent.com/DJTOMATO/SpeakiRPG/main/";
window.spkmodGetCurrentChannel = function(gs) {
	const g = gs || (typeof gameState !== "undefined" ? gameState : window.gameState);
	let ch = null;
	try {
		if (g && typeof g.getCurrentChannel === "function") ch = g.getCurrentChannel();
	} catch (_) {}
	if (ch === null || ch === undefined || ch === "") {
		ch = g?.currentChannel ?? g?.channel ?? g?.requestedChannel ?? 1;
	}
	let n = parseInt(ch, 10);
	if (!Number.isFinite(n)) {
		n = parseInt(String(ch).replace(/\D+/g, ""), 10);
	}
	return Math.max(1, Math.min(99, Number.isFinite(n) && n > 0 ? n : 1));
};
let spkmodSyncBlockedDismissed = false;
window.spkmodHideSyncBlockedBanner = function() {
	try {
		const el = document.getElementById("spkmod-sync-blocked-banner");
		if (el) el.remove();
	} catch (_) {}
};
window.spkmodShowSyncBlockedBanner = function(info = {}) {
	if (spkmodSyncBlockedDismissed || typeof document === "undefined" || !document.body) return;
	if (document.getElementById("spkmod-sync-blocked-banner")) return;
	const tr = (k, fb) => (typeof tCustom === "function" ? tCustom(k, fb) : fb);
	let ver = "?";
	try { ver = localStorage.getItem("spkmod-version-cache") || "?"; } catch (_) {}
	const status = info.status || "blocked";
	const ray = info.cfRay || "N/A";
	const endpoint = info.endpoint || "/api/jam/stream";
	const utc = new Date().toISOString();
	const reportText = `SpeakiMod+ Sync Blocked | Ver: ${ver} | Status: ${status} | Ray ID: ${ray} | Endpoint: ${endpoint} | Time (UTC): ${utc}`;

	const card = document.createElement("div");
	card.id = "spkmod-sync-blocked-banner";
	card.style.cssText = "position:fixed;top:56px;left:50%;transform:translateX(-50%);z-index:2147483645;max-width:420px;width:92vw;box-sizing:border-box;padding:10px 12px;border-radius:10px;background:rgba(34,14,18,0.96);border:1.5px solid #f59e0b;color:#fef3c7;box-shadow:0 10px 28px rgba(0,0,0,0.72);font-family:sans-serif;font-size:12px;line-height:1.4;display:flex;flex-direction:column;gap:6px;";

	const top = document.createElement("div");
	top.style.cssText = "display:flex;align-items:center;justify-content:space-between;gap:8px;";
	const title = document.createElement("div");
	title.style.cssText = "font-weight:800;font-size:12.5px;color:#fcd34d;";
	title.textContent = "⚠️ " + tr("syncBlockedTitle", "Sync Server Blocked (spk.lena.moe)");
	const closeBtn = document.createElement("button");
	closeBtn.type = "button";
	closeBtn.textContent = "✕";
	closeBtn.style.cssText = "background:none;border:0;color:#fca5a5;font-size:13px;font-weight:800;cursor:pointer;padding:0 2px;line-height:1;";
	closeBtn.onclick = () => { spkmodSyncBlockedDismissed = true; card.remove(); };
	top.append(title, closeBtn);

	const body = document.createElement("div");
	body.style.cssText = "color:#fde68a;font-size:11px;";
	body.textContent = tr("syncBlockedBody", "Your network or VPN may be blocked by Cloudflare, so Music Jam, titles, and synced effects cannot load. Try disabling your VPN or report this in our Support Discord with the info below. Server may have been restarted to apply an update, so if it's not a constant or recurrent error do not worry about it!");

	const meta = document.createElement("div");
	meta.style.cssText = "font-family:monospace;font-size:10px;background:rgba(0,0,0,0.35);border:1px solid rgba(245,158,11,0.35);border-radius:6px;padding:4px 6px;color:#fed7aa;word-break:break-all;";
	meta.textContent = `Status: ${status} | Ray ID: ${ray} | ${utc.slice(11, 19)} UTC`;

	const actions = document.createElement("div");
	actions.style.cssText = "display:flex;justify-content:flex-end;";
	const copyBtn = document.createElement("button");
	copyBtn.type = "button";
	copyBtn.textContent = "📋 " + tr("syncBlockedCopy", "Copy Report Info");
	copyBtn.style.cssText = "background:linear-gradient(135deg,#b45309,#d97706);border:1px solid #fcd34d;color:#fff;border-radius:6px;padding:4px 10px;font-size:11px;font-weight:700;cursor:pointer;";
	copyBtn.onclick = () => {
		const done = () => {
			copyBtn.textContent = "✓ " + tr("syncBlockedCopied", "Copied!");
			setTimeout(() => { if (copyBtn.isConnected) copyBtn.textContent = "📋 " + tr("syncBlockedCopy", "Copy Report Info"); }, 2000);
		};
		const fallbackCopy = () => {
			try {
				const ta = document.createElement("textarea");
				ta.value = reportText;
				ta.style.cssText = "position:fixed;top:-9999px;left:-9999px;opacity:0;";
				document.body.appendChild(ta);
				ta.select();
				document.execCommand("copy");
				ta.remove();
				done();
			} catch (_) {}
		};
		if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
			navigator.clipboard.writeText(reportText).then(done).catch(fallbackCopy);
		} else {
			fallbackCopy();
		}
	};
	actions.appendChild(copyBtn);

	card.append(top, body, meta, actions);
	document.body.appendChild(card);
};

window.spkmodSafeFetch = async function(url, options = {}, timeoutMs = 5000) {
	const controller = new AbortController();
	const timer = setTimeout(() => {
		try { controller.abort(); } catch (_) {}
	}, timeoutMs);
	const opts = { ...options };
	if (options.signal) {
		options.signal.addEventListener("abort", () => {
			try { controller.abort(); } catch (_) {}
		});
	}
	opts.signal = controller.signal;
	try {
		const fetchFn = window.__origFetch || window.fetch;
		const res = await fetchFn(url, opts);
		if (typeof url === "string" && url.startsWith(SPKMOD_SERVER_URL) && res && res.status === 403) {
			const ct = (res.headers && typeof res.headers.get === "function" ? (res.headers.get("content-type") || "") : "").toLowerCase();
			if (!ct.includes("application/json")) {
				const cfRay = (res.headers && typeof res.headers.get === "function" ? (res.headers.get("cf-ray") || "") : "");
				const endpoint = url.slice(SPKMOD_SERVER_URL.length).split("?")[0] || "/";
				window.spkmodShowSyncBlockedBanner?.({ status: 403, cfRay, endpoint });
			}
		}
		return res;
	} finally {
		clearTimeout(timer);
	}
};

window.spkmodServerHealth = {
	failures: 0,
	lastFailTime: 0,
	baseCooldownMs: 60000,   // 1 minute initial cooldown
	maxCooldownMs: 300000,   // 5 minutes max cooldown
	isAvailable() {
		if (this.failures === 0) return true;
		const delay = Math.min(this.baseCooldownMs * Math.pow(2, this.failures - 1), this.maxCooldownMs);
		return (Date.now() - this.lastFailTime) > delay;
	},
	recordSuccess() {
		this.failures = 0;
		this.lastFailTime = 0;
	},
	recordFailure() {
		this.failures++;
		this.lastFailTime = Date.now();
	},
	forceRetry() {
		this.lastFailTime = 0;
	}
};

const usingDevToolsOrOldSpeakiInjector = !window.speakiInjectorVer;

window.speakiMod = true;

if (!window.gameState) {
	console.log("[SpeakiMod+] Loaded before gameState. Pre-login gate assistant active.");
}

(function initSpkmodI18nBridge() {
	let _nativeI18nFn = null;
	const existingFn = window.i18n;
	if (typeof existingFn === "function") {
		try {
			const test = existingFn("content.item.1.name");
			if (test && test !== "content.item.1.name") {
				_nativeI18nFn = existingFn;
			}
		} catch (_) {}
	}

	function getActiveGameLocale() {
		try {
			if (typeof window.getGameSettings === "function") {
				const gs = window.getGameSettings();
				if (gs && gs.locale) return gs.locale;
			}
		} catch (_) {}
		try {
			if (window.localStorage) {
				const raw = localStorage.getItem("sr1_settings");
				if (raw) {
					const parsed = JSON.parse(raw);
					if (parsed && parsed.locale) return parsed.locale;
				}
			}
		} catch (_) {}
		return typeof spkmodLang === "string" && spkmodLang ? spkmodLang : "en";
	}

	function spkmodI18nLookup(key) {
		if (!key) return key;
		if (typeof _nativeI18nFn === "function") {
			try {
				const val = _nativeI18nFn(key);
				if (val && val !== key) return val;
			} catch (_) {}
		}
		const map = window.i18nMap;
		if (map && typeof map === "object") {
			const loc = getActiveGameLocale();
			const primary = map[loc];
			if (primary && Object.prototype.hasOwnProperty.call(primary, key)) {
				return primary[key];
			}
			const fallbacks = ["en", "ko", "ja", "zh-CN", "zh-TW"];
			for (const fb of fallbacks) {
				if (map[fb] && Object.prototype.hasOwnProperty.call(map[fb], key)) {
					return map[fb][key];
				}
			}
		}
		return key;
	}

	try {
		Object.defineProperty(window, "i18n", {
			configurable: true,
			enumerable: true,
			get() {
				return _nativeI18nFn || spkmodI18nLookup;
			},
			set(fn) {
				if (typeof fn === "function" && fn !== spkmodI18nLookup) {
					try {
						const test = fn("content.item.1.name");
						if (test && test !== "content.item.1.name") {
							_nativeI18nFn = fn;
						}
					} catch (_) {
						_nativeI18nFn = fn;
					}
				}
			}
		});
	} catch (_) {
		if (typeof window.i18n !== "function") {
			window.i18n = spkmodI18nLookup;
		}
	}

	async function recoverGameI18nMapFromBundle() {
		if (window.i18nMap && typeof window.i18nMap === "object" && window.i18nMap.en) return;
		try {
			let bundleUrl = "";
			if (typeof performance !== "undefined" && typeof performance.getEntriesByType === "function") {
				const resEntries = performance.getEntriesByType("resource") || [];
				for (const r of resEntries) {
					if (r && typeof r.name === "string" && r.name.includes("/assets/index-") && r.name.endsWith(".js")) {
						bundleUrl = r.name;
						break;
					}
				}
			}
			if (!bundleUrl && typeof document !== "undefined") {
				const scriptEl = document.querySelector('script[src*="/assets/index-"]');
				if (scriptEl && scriptEl.src) bundleUrl = scriptEl.src;
			}
			if (!bundleUrl) {
				const htmlRes = await fetch("https://speakirpg.overture.io.kr/");
				if (htmlRes.ok) {
					const htmlText = await htmlRes.text();
					const m = htmlText.match(/assets\/index-[^"']+\.js/);
					if (m) bundleUrl = "https://speakirpg.overture.io.kr/" + m[0].replace(/^\/+/, "");
				}
			}
			if (!bundleUrl) return;

			const res = await fetch(bundleUrl);
			if (!res.ok) return;
			const code = await res.text();
			const dictMatch = code.match(/var [\w$]+=(\{ko:\{"content\.item\.1\.name":[\s\S]*?\}\});function [\w$]+\(e\)/);
			if (!dictMatch || !dictMatch[1]) return;

			const dictStr = dictMatch[1];
			const sections = dictStr.split(/(?:^\{|\},)(ko|en|ja|"zh-CN"|"zh-TW"):\{/);
			const parsedMap = {};
			for (let i = 1; i < sections.length; i += 2) {
				const lang = sections[i].replace(/"/g, "");
				const body = sections[i + 1] || "";
				const entries = {};
				const entryRe = /"(content\.[^"]+)":`([^`]*)`/g;
				let em;
				while ((em = entryRe.exec(body)) !== null) {
					entries[em[1]] = em[2];
				}
				parsedMap[lang] = entries;
			}
			if (Object.keys(parsedMap).length > 0) {
				window.i18nMap = parsedMap;
				if (typeof _zoneNameToIdMap !== "undefined") _zoneNameToIdMap = null;
				if (typeof scheduleSpkmodQuestPinScan === "function") scheduleSpkmodQuestPinScan();
				if (typeof refreshPinButtons === "function") refreshPinButtons();
				if (typeof renderQuestChecklist === "function") renderQuestChecklist();
				if (typeof lunPinnedQuestId !== "undefined" && lunPinnedQuestId && window.__spkmodCachedQuests?.[lunPinnedQuestId] && typeof updatePinnedQuestDisplay === "function") {
					updatePinnedQuestDisplay(window.__spkmodCachedQuests[lunPinnedQuestId]);
				}
			}
		} catch (_) {}
	}

	setTimeout(recoverGameI18nMapFromBundle, 50);
})();

function getAuthToken() {
	if (typeof window.getNativeAuthToken === "function") {
		try {
			const nativeToken = window.getNativeAuthToken();
			if (typeof nativeToken === "string" && nativeToken.trim() && !/^\d+$/.test(nativeToken.trim())) {
				window.speakiAuthToken = nativeToken;
				return nativeToken;
			}
		} catch (_) {}
	}
	if (window.speakiAuthToken) return window.speakiAuthToken;

	const socketUrl = (typeof gameState !== 'undefined' && (gameState?.socket?.socket?.url || gameState?.socket?.url)) || "";
	if (socketUrl) {
		const paramMatch = socketUrl.match(/[?&]access_token=([^&]+)/);
		if (paramMatch && paramMatch[1]) {
			try {
				const decoded = decodeURIComponent(paramMatch[1]);
				window.speakiAuthToken = decoded;
				return decoded;
			} catch (_) {
				window.speakiAuthToken = paramMatch[1];
				return paramMatch[1];
			}
		}
		const jwtMatch = socketUrl.match(/eyJhb.+?(?=&|$)/);
		if (jwtMatch) {
			try {
				const decoded = decodeURIComponent(jwtMatch[0]);
				window.speakiAuthToken = decoded;
				return decoded;
			} catch (_) {
				window.speakiAuthToken = jwtMatch[0];
				return jwtMatch[0];
			}
		}
	}
	if (typeof lunSpkAuthToken === "string" && lunSpkAuthToken) {
		let t = lunSpkAuthToken;
		if (t.toLowerCase().startsWith("bearer ")) t = t.substring(7).trim();
		if (t) return t;
	}
	return "";
}
const Emotes = {
	Cry: 1,
	Mop: 1, // Maid skin (SKIN_SPEAKI_MAID) emoteOverride on Cry/otl
	Jump: 2,
	MinigameJoayo: 3,
	StrokeStart: 4,
	StrokeStage2: 5,
	StrokeBloom: 6,
	StrokeCancel: 7,
	StageDance: 8,
	QuickTalkYes: 9,
	QuickTalkNo: 10,
	QuickTalkGo: 11,
	QuickTalkStop: 12,
	QuickTalkHelp: 13,
	QuickTalkFollowMe: 14,
	Faint: 15,
	Dance: 16
};

const LUN_BURGER_SKIN_CODES = [null, "SKIN_SPEAKI_BURGER_STAFF_A", "SKIN_SPEAKI_BURGER_STAFF_B"];
const LUN_BURGER_SKIN_KEYS = ["burgerSkinOff", "burgerSkinA", "burgerSkinB"];
const LUN_BURGER_SKIN_FALLBACKS = ["Burger: OFF", "Burger: A", "Burger: B"];
const LUN_BURGER_CAR_MODES = [null, "Vehicle_Sedan", "Vehicle_Van"];
const LUN_BURGER_CAR_KEYS = ["burgerCarOff", "burgerCarSedan", "burgerCarVan"];
const LUN_BURGER_CAR_FALLBACKS = ["Car: OFF", "Car: Sedan (G)", "Car: Van (G)"];
const LUN_BURGER_CAR_COLORS = [13653578, 3964880, 5025658, 15254855, 15239740, 15856108, 7259880, 9069513];

// True First Person & Speedometer State
var lunTrueFirstPersonActive = false;
var lunSpeedometerEnabled = true;
var lunCurrentSpeedMps = 0;

// In-Game 3D Cinema / Movie Player Default Configuration
var SPKMOD_CINEMA_DEFAULT_CONFIG = {
	enabled: true,
	muted: false,
	volume: 80,
	pos: { x: 75.0, y: 4.2, z: 32.5 },
	rotationY: 1.6000,
	width: 12.8,
	height: 7.2,
	occlusion: true
};

window.spkmodCinemaConfig = Object.assign({}, SPKMOD_CINEMA_DEFAULT_CONFIG);
if (typeof window !== "undefined" && window.localStorage) {
	try {
		const enabledStr = localStorage.getItem("spkmod-cinema-enabled");
		if (enabledStr !== null) window.spkmodCinemaConfig.enabled = enabledStr === "true";
		const mutedStr = localStorage.getItem("spkmod-cinema-muted");
		if (mutedStr !== null) window.spkmodCinemaConfig.muted = mutedStr === "true";
		const vol = localStorage.getItem("spkmod-cinema-volume");
		if (vol !== null) window.spkmodCinemaConfig.volume = parseInt(vol, 10) || 80;
		const occ = localStorage.getItem("spkmod-cinema-occlusion");
		if (occ !== null) window.spkmodCinemaConfig.occlusion = occ === "true";
		const posStr = localStorage.getItem("spkmod-cinema-pos");
		if (posStr) {
			const parsed = JSON.parse(posStr);
			if (parsed && typeof parsed.x === "number") {
				if ((Math.abs(parsed.x - 44.0) < 0.1 && Math.abs(parsed.z - 62.0) < 0.1) ||
					(Math.abs(parsed.x - 65.0) < 0.1 && Math.abs(parsed.z - 33.5) < 0.1)) {
					window.spkmodCinemaConfig.pos = { x: 75.0, y: 4.2, z: 32.5 };
					window.spkmodCinemaConfig.rotationY = 1.6000;
				} else {
					window.spkmodCinemaConfig.pos = { x: parsed.x, y: parsed.y ?? 4.2, z: parsed.z };
					if (typeof parsed.rotationY === "number") window.spkmodCinemaConfig.rotationY = parsed.rotationY;
				}
			}
		}
	} catch (_) {}
}
var spkmodCinemaConfig = window.spkmodCinemaConfig;

// 3D Pet Companion System Master Toggle (ON by default; persisted in localStorage)
window.spkmodPetsSystemEnabled = (typeof window !== "undefined" && window.localStorage)
	? localStorage.getItem("spkmod-pet-enabled") !== "false"
	: true;

// 3D Skin & Costume Wardrobe System Master Toggle (ON by default; persisted in localStorage)
window.spkmodSkinsSystemEnabled = (typeof window !== "undefined" && window.localStorage)
	? localStorage.getItem("spkmod-skin-enabled") !== "false"
	: true;

// 3D Car Display & Sync Master Toggle (ON by default; persisted in localStorage)
window.spkmodCarSystemEnabled = (typeof window !== "undefined" && window.localStorage)
	? localStorage.getItem("spkmod-car-enabled") !== "false"
	: true;

// 3D Cart Skins System Master Toggle (ON by default; persisted in localStorage)
window.spkmodCartSkinsSystemEnabled = (typeof window !== "undefined" && window.localStorage)
	? localStorage.getItem("spkmod-cart-skin-enabled") !== "false"
	: true;

// 3D Spark FX Walking Trails System Master Toggle (ON by default; persisted in localStorage)
window.spkmodSparksSystemEnabled = (typeof window !== "undefined" && window.localStorage)
	? localStorage.getItem("spkmod-spark-enabled") !== "false"
	: true;

// Burger Shop Big-Order Fat Customers Toggle (ON by default; persisted in localStorage)
window.spkmodBurgerFatCustomersEnabled = (typeof window !== "undefined" && window.localStorage)
	? localStorage.getItem("spkmod-burger-fat-customers") !== "false"
	: true;

// Snow Trail Ground Deformation Toggle (ON by default; persisted in localStorage)
window.spkmodSnowTrailEnabled = (typeof window !== "undefined" && window.localStorage)
	? localStorage.getItem("spkmod-snow-trail-enabled") !== "false"
	: true;

// Shared lightweight DOM cache & frame-time tracker (cuts redundant polling across modules)
(function spkmodInitPerfAndDomCache() {
	if (typeof window === "undefined") return;
	let partyCacheAt = 0;
	let partyCacheNames = [];
	window.spkmodDomCache = {
		getPartyNames(ttlMs = 250) {
			if (typeof document === "undefined") return [];
			const now = performance.now();
			if (partyCacheAt && now - partyCacheAt < ttlMs) return partyCacheNames;
			partyCacheAt = now;
			const out = [];
			const seen = new Set();
			const els = document.querySelectorAll(".sr-party .sr-party__member .sr-party__name, .sr-party__name");
			for (let i = 0; i < els.length; i++) {
				const el = els[i];
				if (!el) continue;
				const n = String(el.textContent || "").replace(/[\r\n\t]+/g, " ").trim().slice(0, 28);
				if (!n) continue;
				const k = n.toLowerCase();
				if (seen.has(k)) continue;
				seen.add(k);
				out.push(n);
				if (out.length >= 4) break;
			}
			partyCacheNames = out;
			return out;
		},
		isInParty(ttlMs = 250) {
			return this.getPartyNames(ttlMs).length > 0;
		},
		invalidateParty() {
			partyCacheAt = 0;
		}
	};

	let avgFrameMs = 16.7;
	let lastTs = 0;
	let rafRunning = false;
	let lowFpsSince = 0;
	let highFpsSince = 0;
	window.spkmodAutoFpsThrottled = false;
	const tickPerf = (ts) => {
		if (document.hidden) {
			lastTs = 0;
			lowFpsSince = 0;
			highFpsSince = 0;
			rafRunning = false;
			return;
		}
		if (lastTs > 0) {
			const dt = Math.min(200, Math.max(1, ts - lastTs));
			avgFrameMs = avgFrameMs * 0.88 + dt * 0.12;
			if (avgFrameMs > 36) {
				highFpsSince = 0;
				if (!lowFpsSince) lowFpsSince = ts;
				else if (!window.spkmodAutoFpsThrottled && ts - lowFpsSince >= 3000) window.spkmodAutoFpsThrottled = true;
			} else if (avgFrameMs < 24) {
				lowFpsSince = 0;
				if (!highFpsSince) highFpsSince = ts;
				else if (window.spkmodAutoFpsThrottled && ts - highFpsSince >= 4000) window.spkmodAutoFpsThrottled = false;
			} else {
				lowFpsSince = 0;
				highFpsSince = 0;
			}
		}
		lastTs = ts;
		requestAnimationFrame(tickPerf);
	};
	const startPerf = () => {
		if (rafRunning || (typeof document !== "undefined" && document.hidden)) return;
		rafRunning = true;
		requestAnimationFrame(tickPerf);
	};
	if (typeof document !== "undefined") {
		document.addEventListener("visibilitychange", () => {
			if (!document.hidden) startPerf();
		});
	}
	startPerf();
	window.spkmodPerfState = {
		getAvgFrameMs: () => avgFrameMs,
		getFps: () => Math.min(240, Math.round(1000 / Math.max(1, avgFrameMs))),
		isHeavyFrame: () => (typeof document !== "undefined" && document.hidden) || avgFrameMs > 28
	};
	window.spkmodIsPerfThrottled = () => !!(window.spkmodCrowdFpsBoost || window.spkmodAutoFpsThrottled);
	window.spkmodPlayUiTone = (freqs, durSec = 0.09, gainVal = 0.06) => {
		try {
			const AC = window.AudioContext || window.webkitAudioContext;
			if (!AC) return;
			const ac = window.__spkmodUiAudioCtx || (window.__spkmodUiAudioCtx = new AC());
			if (ac.state === "suspended") ac.resume().catch(() => {});
			const list = Array.isArray(freqs) ? freqs : [freqs];
			const osc = ac.createOscillator();
			const g = ac.createGain();
			osc.type = "sine";
			const t0 = ac.currentTime;
			list.forEach((f, i) => osc.frequency.setValueAtTime(f, t0 + i * 0.08));
			g.gain.value = gainVal;
			osc.connect(g); g.connect(ac.destination);
			osc.start(t0); osc.stop(t0 + durSec);
		} catch (_) {}
	};
	window.spkmodCrowdFpsBoost = (() => {
		try { return localStorage.getItem("spkmod-crowd-fps-boost") === "true"; } catch (_) { return false; }
	})();
	window.spkmodSetCrowdFpsBoost = (on) => {
		const next = !!on;
		window.spkmodCrowdFpsBoost = next;
		try { localStorage.setItem("spkmod-crowd-fps-boost", next ? "true" : "false"); } catch (_) {}
		try {
			if (typeof lunPanelElements !== "undefined" && lunPanelElements.crowdFpsBoostInput) {
				lunPanelElements.crowdFpsBoostInput.checked = next;
			}
			const qbBtn = document.getElementById("spkmod-qb-fps-btn");
			if (qbBtn) {
				qbBtn.style.background = next ? "#854d0e" : "";
				qbBtn.style.borderColor = next ? "#fde047" : "";
				const fbTip = next ? "Crowd / FPS Boost: ON (click to disable)" : "Crowd / FPS Boost: OFF (click to enable)";
				const tipText = typeof tCustom === "function" ? tCustom(next ? "socialQbFpsOn" : "socialQbFpsOff", fbTip) : fbTip;
				if (typeof window.setSpkmodRichTooltip === "function") window.setSpkmodRichTooltip(qbBtn, tipText);
				else qbBtn.title = tipText;
			}
			window.dispatchEvent(new CustomEvent("spkmod-crowd-fps-boost", { detail: { enabled: next } }));
		} catch (_) {}
	};

	// Shared 3D Geometry / Material Pool (never dispose pooled resources!)
	const _gPool = new Map();
	const _mPool = new Map();
	const _tagG = (g) => { if (g) { g.userData = g.userData || {}; g.userData.__spkmodPooled = true; } return g; };
	const _tagM = (m) => { if (m) { m.userData = m.userData || {}; m.userData.__spkmodPooled = true; } return m; };
	window.spkmod3dPool = {
		box(T, w, h, d) {
			const k = `box:${w}:${h}:${d}`;
			let g = _gPool.get(k);
			if (!g && T?.BoxGeometry) { g = _tagG(new T.BoxGeometry(w, h, d)); _gPool.set(k, g); }
			return g;
		},
		cyl(T, rt, rb, h, seg = 10) {
			const k = `cyl:${rt}:${rb}:${h}:${seg}`;
			let g = _gPool.get(k);
			if (!g && T?.CylinderGeometry) { g = _tagG(new T.CylinderGeometry(rt, rb, h, seg)); _gPool.set(k, g); }
			return g;
		},
		sphere(T, r, ws = 10, hs = 8) {
			const k = `sph:${r}:${ws}:${hs}`;
			let g = _gPool.get(k);
			if (!g && T?.SphereGeometry) { g = _tagG(new T.SphereGeometry(r, ws, hs)); _gPool.set(k, g); }
			return g;
		},
		plane(T, w, h) {
			const k = `pln:${w}:${h}`;
			let g = _gPool.get(k);
			if (!g && T?.PlaneGeometry) { g = _tagG(new T.PlaneGeometry(w, h)); _gPool.set(k, g); }
			return g;
		},
		torus(T, r, tube, rs = 6, ts = 16) {
			const k = `tor:${r}:${tube}:${rs}:${ts}`;
			let g = _gPool.get(k);
			if (!g && T?.TorusGeometry) { g = _tagG(new T.TorusGeometry(r, tube, rs, ts)); _gPool.set(k, g); }
			return g;
		},
		cone(T, r, h, seg = 10) {
			const k = `con:${r}:${h}:${seg}`;
			let g = _gPool.get(k);
			if (!g && T?.ConeGeometry) { g = _tagG(new T.ConeGeometry(r, h, seg)); _gPool.set(k, g); }
			return g;
		},
		basicMat(T, color, optsKey = "", opts = null) {
			const k = `bm:${color}:${optsKey}`;
			let m = _mPool.get(k);
			if (!m && T?.MeshBasicMaterial) { m = _tagM(new T.MeshBasicMaterial(Object.assign({ color }, opts || {}))); _mPool.set(k, m); }
			return m;
		},
		lambertMat(T, color) {
			const k = `lm:${color}`;
			let m = _mPool.get(k);
			if (!m && T?.MeshLambertMaterial) { m = _tagM(new T.MeshLambertMaterial({ color })); _mPool.set(k, m); }
			return m;
		},
		stats: () => ({ geos: _gPool.size, mats: _mPool.size })
	};

	// Global UI Lock + Reset Window Positions + Backup/Restore JSON
	window.spkmodUiLocked = (() => {
		try { return localStorage.getItem("spkmod-ui-locked") === "true"; } catch (_) { return false; }
	})();
	window.spkmodSetUiLocked = (on) => {
		const next = !!on;
		window.spkmodUiLocked = next;
		try { localStorage.setItem("spkmod-ui-locked", next ? "true" : "false"); } catch (_) {}
		try {
			if (typeof lunPanelElements !== "undefined" && lunPanelElements.uiLockInput) {
				lunPanelElements.uiLockInput.checked = next;
			}
		} catch (_) {}
	};
	window.spkmodResetAllWindowPositions = () => {
		try {
			const toRemove = [];
			for (let i = 0; i < localStorage.length; i++) {
				const k = localStorage.key(i);
				if (k && (k.startsWith("spkmod-pos-") || k === "spkmod-window-pos" || k === "spkmod-social-quickbar-pos" || k === "spkmod-jam-pill-pos" || k === "spkmod-stats-pos")) {
					toRemove.push(k);
				}
			}
			for (const k of toRemove) localStorage.removeItem(k);
		} catch (_) {}
		try {
			document.querySelectorAll("[id^='spkmod-'], #spk-stats").forEach(el => {
				if (el.dataset && el.dataset.userDragged) delete el.dataset.userDragged;
				if (el.id === "spkmod-social-quickbar") {
					el.style.left = "50%"; el.style.top = "auto"; el.style.bottom = "86px"; el.style.transform = "translateX(-50%)";
				} else if (el.id === "spkmod-mini-stats-strip") {
					el.style.left = "50%"; el.style.top = "8px"; el.style.transform = "translateX(-50%)";
				} else if (el.id === "spkmod-jam-nearby-pill") {
					el.style.left = "50%"; el.style.top = "66px"; el.style.transform = "translateX(-50%)";
				} else if (el.style.position === "fixed" && el.id.endsWith("-modal")) {
					el.style.left = "50%"; el.style.top = "16%";
				}
			});
			const msg = typeof tCustom === "function" ? tCustom("uiResetPosDone", "All mod window positions reset!") : "All mod window positions reset!";
			if (typeof chatLog === "function") chatLog("🔄 " + msg);
		} catch (_) {}
	};
	window.spkmodExportSettingsJson = () => {
		try {
			const data = {};
			for (let i = 0; i < localStorage.length; i++) {
				const k = localStorage.key(i);
				if (k && k.startsWith("spkmod-")) data[k] = localStorage.getItem(k);
			}
			const blob = new Blob([JSON.stringify({ version: "v3.6.3", exportedAt: new Date().toISOString(), data }, null, 2)], { type: "application/json" });
			const url = URL.createObjectURL(blob);
			const a = document.createElement("a");
			const ds = new Date().toISOString().slice(0, 10).replace(/-/g, "");
			a.href = url; a.download = `speakimod-backup-${ds}.json`;
			document.body.appendChild(a); a.click(); a.remove();
			setTimeout(() => URL.revokeObjectURL(url), 1500);
			return Object.keys(data).length;
		} catch (_) { return 0; }
	};
	window.spkmodImportSettingsJson = (rawText) => {
		try {
			const parsed = JSON.parse(String(rawText || ""));
			const src = (parsed && typeof parsed.data === "object" && parsed.data) ? parsed.data : parsed;
			if (!src || typeof src !== "object" || Array.isArray(src)) return -1;
			let count = 0;
			for (const [k, v] of Object.entries(src)) {
				if (typeof k === "string" && k.startsWith("spkmod-") && typeof v === "string") {
					localStorage.setItem(k, v);
					count++;
				}
			}
			return count;
		} catch (_) { return -1; }
	};
})();




