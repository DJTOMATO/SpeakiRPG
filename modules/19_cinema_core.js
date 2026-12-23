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
// IN-GAME 3D MOVIE THEATER & CINEMA PLAYER (CSS3DRENDERER + YOUTUBE)
// ============================================================================

var SPKMOD_CINEMA_DEFAULT_CONFIG = window.SPKMOD_CINEMA_DEFAULT_CONFIG || {
	enabled: true,
	muted: false,
	volume: 80,
	pos: { x: 75.0, y: 4.2, z: 32.5 },
	rotationY: 1.6000,
	width: 12.8,
	height: 7.2,
	occlusion: true
};

var spkmodCinemaConfig = window.spkmodCinemaConfig || Object.assign({}, SPKMOD_CINEMA_DEFAULT_CONFIG);
window.spkmodCinemaConfig = spkmodCinemaConfig;
if (window.localStorage) {
	try {
		const enabledStr = localStorage.getItem("spkmod-cinema-enabled");
		if (enabledStr !== null) spkmodCinemaConfig.enabled = enabledStr === "true";
		const mutedStr = localStorage.getItem("spkmod-cinema-muted");
		if (mutedStr !== null) spkmodCinemaConfig.muted = mutedStr === "true";
		const vol = localStorage.getItem("spkmod-cinema-volume");
		if (vol !== null) spkmodCinemaConfig.volume = parseInt(vol, 10) || 80;
		const occ = localStorage.getItem("spkmod-cinema-occlusion");
		if (occ !== null) spkmodCinemaConfig.occlusion = occ === "true";
		const posStr = localStorage.getItem("spkmod-cinema-pos");
		if (posStr) {
			const parsed = JSON.parse(posStr);
			if (parsed && typeof parsed.x === "number") {
				if ((Math.abs(parsed.x - 44.0) < 0.1 && Math.abs(parsed.z - 62.0) < 0.1) ||
					(Math.abs(parsed.x - 65.0) < 0.1 && Math.abs(parsed.z - 33.5) < 0.1)) {
					spkmodCinemaConfig.pos = { x: 75.0, y: 4.2, z: 32.5 };
					spkmodCinemaConfig.rotationY = 1.6000;
				} else {
					spkmodCinemaConfig.pos = { x: parsed.x, y: parsed.y ?? 4.2, z: parsed.z };
					if (typeof parsed.rotationY === "number") spkmodCinemaConfig.rotationY = parsed.rotationY;
				}
			}
		}
	} catch (_) {}
}
var spkmodCinemaZone1Location = {
	pos: Object.assign({}, spkmodCinemaConfig.pos),
	rotationY: spkmodCinemaConfig.rotationY,
	width: spkmodCinemaConfig.width,
	height: spkmodCinemaConfig.height
};

var spkmodCinemaActiveTab = 'movies'; // 'movies' | 'songs'
var spkmodCinemaPlaylists = {
	movies: [],
	songs: []
};
var spkmodCinemaLoadedPlaylist = [];
var spkmodCinemaCurrentVideo = null;
var spkmodCinemaManualTrackIndex = null;
var spkmodCinemaIsPaused = false;
var spkmodCinemaModalEl = null;
var spkmodCinemaModalOpen = false;
var spkmodCinemaModalWasOpenBeforeLeaving = false;
var spkmodCinemaLastScrolledKey = "";

function spkmodIsCinemaModalOpen() {
	return !!(spkmodCinemaModalOpen || (spkmodCinemaModalEl && !spkmodCinemaModalEl.classList.contains('hidden')));
}
var spkmodCinemaRenderer = null;
var spkmodCinemaScene = null;
var spkmodCinemaScreenObject = null;
var spkmodCinemaFrameMesh = null;
var spkmodCinemaContainer = null;
var spkmodCinemaIframe = null;
var spkmodCinemaVideoEl = null;
var spkmodCinemaIsDirectVideo = false;
var spkmodCinemaRenderLoopId = null;
var spkmodCinemaOcclusionRenderer = null;
var spkmodCinemaOcclusionScene = null;
var spkmodCinemaOcclusionCanvas = null;
var spkmodCinemaOccluderMesh = null;
var spkmodCinemaOcclusionAvatarGroup = null;
var spkmodCinemaSilhouetteMat = null;
var spkmodCinemaOcclusionAmbientLight = null;
var spkmodCinemaOcclusionDirLight = null;
var spkmodCinemaModeActive = false;
var spkmodCinemaInZone = false;
var spkmodCinemaActiveMapZone = null;

function spkmodGetExactCinemaZone() {
	if (typeof gameState === 'undefined' || !gameState) return null;
	if (typeof gameState.visualZoneId === 'number' && !isNaN(gameState.visualZoneId)) {
		return gameState.visualZoneId;
	}
	if (typeof gameState.zoneId === 'number' && !isNaN(gameState.zoneId)) {
		return (gameState.zoneId % 10000);
	}
	return null;
}

var SPKMOD_CINEMA_ZONE_LAYOUTS = {
	1: {
		bounds: { minX: 78.5, maxX: 89.5, minZ: 23.5, maxZ: 43.5 }
	},
	104: {
		corners: [
			{ x: 781, z: 271 },
			{ x: 774, z: 263 },
			{ x: 763, z: 272 },
			{ x: 771, z: 281 }
		],
		screen: {
			left: { x: 774, z: 279 },
			right: { x: 764, z: 279 },
			facing: { x: 770, z: 273 }
		}
	},
	304: {
		corners: [
			{ x: 659, z: -791 },
			{ x: 660, z: -800 },
			{ x: 645, z: -801 },
			{ x: 645, z: -785 }
		],
		screen: {
			left: { x: 654, z: -785 },
			right: { x: 645, z: -786 },
			facing: { x: 651, z: -797 }
		}
	}
};
var SPKMOD_CINEMA_SEAT_EDGE_CUSHION = 0.5;

function spkmodGetCinemaZoneLayout(zone) {
	return SPKMOD_CINEMA_ZONE_LAYOUTS[zone] || null;
}

function spkmodIsCinemaZone(zone) {
	return !!spkmodGetCinemaZoneLayout(zone);
}

function spkmodGetCinemaScreenLocation(zone) {
	if (zone === 1) return spkmodCinemaZone1Location;
	const layout = spkmodGetCinemaZoneLayout(zone);
	if (!layout || !layout.screen) return spkmodCinemaZone1Location;

	const screen = layout.screen;
	const pos = {
		x: (screen.left.x + screen.right.x) / 2,
		y: SPKMOD_CINEMA_DEFAULT_CONFIG.pos.y,
		z: (screen.left.z + screen.right.z) / 2
	};
	const width = Math.hypot(screen.right.x - screen.left.x, screen.right.z - screen.left.z);
	return {
		pos: pos,
		rotationY: Math.atan2(screen.facing.x - pos.x, screen.facing.z - pos.z),
		width: width,
		height: width * SPKMOD_CINEMA_DEFAULT_CONFIG.height / SPKMOD_CINEMA_DEFAULT_CONFIG.width
	};
}

function spkmodApplyCinemaMapLocation(zone) {
	const targetZone = spkmodIsCinemaZone(zone) ? zone : 1;
	if (spkmodCinemaActiveMapZone === targetZone) return;
	spkmodCinemaActiveMapZone = targetZone;

	const location = spkmodGetCinemaScreenLocation(targetZone);
	spkmodCinemaConfig.pos = Object.assign({}, location.pos);
	spkmodCinemaConfig.rotationY = location.rotationY;
	spkmodCinemaConfig.width = location.width;
	spkmodCinemaConfig.height = location.height;

	if (spkmodCinemaScreenObject) {
		spkmodCinemaScreenObject.position.set(spkmodCinemaConfig.pos.x, spkmodCinemaConfig.pos.y, spkmodCinemaConfig.pos.z);
		spkmodCinemaScreenObject.rotation.y = spkmodCinemaConfig.rotationY;
		spkmodCinemaScreenObject.scale.set(spkmodCinemaConfig.width / 1280, spkmodCinemaConfig.height / 720, 0.01);
	}

	if (spkmodCinemaFrameMesh) {
		const wasVisible = spkmodCinemaFrameMesh.visible;
		spkmodCreateCinemaPhysicalFrame();
		if (spkmodCinemaFrameMesh) spkmodCinemaFrameMesh.visible = wasVisible;
	}

	if (spkmodCinemaOccluderMesh) {
		const geometry = spkmodCinemaOccluderMesh.geometry;
		const dimensions = geometry && geometry.parameters;
		if (!dimensions || dimensions.width !== spkmodCinemaConfig.width || dimensions.height !== spkmodCinemaConfig.height) {
			if (window.THREE) {
				spkmodCinemaOccluderMesh.geometry = new window.THREE.PlaneGeometry(spkmodCinemaConfig.width, spkmodCinemaConfig.height);
				if (geometry && typeof geometry.dispose === 'function') geometry.dispose();
			}
		}
		spkmodCinemaOccluderMesh.position.set(spkmodCinemaConfig.pos.x, spkmodCinemaConfig.pos.y, spkmodCinemaConfig.pos.z);
		spkmodCinemaOccluderMesh.rotation.y = spkmodCinemaConfig.rotationY;
	}
}

var spkmodCinemaLastVolume = -1;
var spkmodCinemaLastSyncCheckMs = 0;
var spkmodCinemaLastTimeUpdateMs = 0;
window.spkmodCinemaCurrentVideoTimeSec = 0;
var spkmodCinemaLeftZoneTimeMs = 0;
var spkmodCinemaCurrentVideoStartTimeMs = Date.now();
var spkmodCinemaTopBarDismissed = false;
var spkmodCinemaRepeatMode = "all"; // 'all' | 'one' | 'off'
if (window.localStorage) {
	try {
		const r = localStorage.getItem("spkmod-cinema-repeat");
		if (r === "one" || r === "off" || r === "all") spkmodCinemaRepeatMode = r;
	} catch (_) {}
}
window.spkmodCinemaRepeatMode = spkmodCinemaRepeatMode;

function spkmodGetCSS3DClasses() {
	if (window.SPKMOD_CSS3DRenderer && window.SPKMOD_CSS3DObject) {
		return { CSS3DRenderer: window.SPKMOD_CSS3DRenderer, CSS3DObject: window.SPKMOD_CSS3DObject };
	}
	const THREE = window.THREE;
	if (!THREE) return null;

	class CSS3DObject extends THREE.Object3D {
		constructor(element = document.createElement('div')) {
			super();
			this.isCSS3DObject = true;
			this.element = element;
			this.element.style.position = 'absolute';
			this.element.style.pointerEvents = 'auto';
			this.element.style.userSelect = 'none';
			this.element.setAttribute('draggable', false);

			this.addEventListener('removed', function () {
				this.traverse(function (object) {
					if (
						object.element &&
						object.element instanceof object.element.ownerDocument.defaultView.Element &&
						object.element.parentNode !== null
					) {
						object.element.remove();
					}
				});
			});
		}

		copy(source, recursive) {
			super.copy(source, recursive);
			this.element = source.element.cloneNode(true);
			return this;
		}
	}

	class CSS3DRenderer {
		constructor(parameters = {}) {
			const _this = this;
			let _width, _height;
			let _widthHalf, _heightHalf;

			const cache = {
				camera: { style: '' },
				objects: new WeakMap()
			};

			const domElement = parameters.element !== undefined ? parameters.element : document.createElement('div');
			domElement.style.overflow = 'hidden';
			this.domElement = domElement;

			const viewElement = document.createElement('div');
			viewElement.style.transformOrigin = '0 0';
			viewElement.style.pointerEvents = 'none';
			domElement.appendChild(viewElement);

			const cameraElement = document.createElement('div');
			cameraElement.style.transformStyle = 'preserve-3d';
			cameraElement.style.pointerEvents = 'none';
			viewElement.appendChild(cameraElement);

			this.getSize = function () {
				return { width: _width, height: _height };
			};

			this.render = function (scene, camera) {
				const fov = camera.projectionMatrix.elements[5] * _heightHalf;

				if (camera.view && camera.view.enabled) {
					viewElement.style.transform = `translate(${-camera.view.offsetX * (_width / camera.view.width)}px, ${-camera.view.offsetY * (_height / camera.view.height)}px)`;
					viewElement.style.transform += `scale(${camera.view.fullWidth / camera.view.width}, ${camera.view.fullHeight / camera.view.height})`;
				} else {
					viewElement.style.transform = '';
				}

				if (scene.matrixWorldAutoUpdate === true) scene.updateMatrixWorld();
				if (camera.parent === null && camera.matrixWorldAutoUpdate === true) camera.updateMatrixWorld();

				let tx, ty;
				if (camera.isOrthographicCamera) {
					tx = -(camera.right + camera.left) / 2;
					ty = (camera.top + camera.bottom) / 2;
				}

				const scaleByViewOffset = camera.view && camera.view.enabled ? camera.view.height / camera.view.fullHeight : 1;
				const cameraCSSMatrix = camera.isOrthographicCamera
					? `scale(${scaleByViewOffset}) scale(${fov}) translate(${epsilon(tx)}px, ${epsilon(ty)}px)` + getCameraCSSMatrix(camera.matrixWorldInverse)
					: `scale(${scaleByViewOffset}) translateZ(${fov}px)` + getCameraCSSMatrix(camera.matrixWorldInverse);

				const perspective = camera.isPerspectiveCamera ? 'perspective(' + fov + 'px) ' : '';
				const style = perspective + cameraCSSMatrix + 'translate(' + _widthHalf + 'px,' + _heightHalf + 'px)';

				if (cache.camera.style !== style) {
					cameraElement.style.transform = style;
					cache.camera.style = style;
				}

				renderObject(scene, scene, camera, cameraCSSMatrix);
			};

			this.setSize = function (width, height) {
				_width = width;
				_height = height;
				_widthHalf = _width / 2;
				_heightHalf = _height / 2;

				domElement.style.width = width + 'px';
				domElement.style.height = height + 'px';

				viewElement.style.width = width + 'px';
				viewElement.style.height = height + 'px';

				cameraElement.style.width = width + 'px';
				cameraElement.style.height = height + 'px';
			};

			function epsilon(value) {
				return Math.abs(value) < 1e-10 ? 0 : value;
			}

			function getCameraCSSMatrix(matrix) {
				const elements = matrix.elements;
				return 'matrix3d(' +
					epsilon(elements[0]) + ',' +
					epsilon(-elements[1]) + ',' +
					epsilon(elements[2]) + ',' +
					epsilon(elements[3]) + ',' +
					epsilon(elements[4]) + ',' +
					epsilon(-elements[5]) + ',' +
					epsilon(elements[6]) + ',' +
					epsilon(elements[7]) + ',' +
					epsilon(elements[8]) + ',' +
					epsilon(-elements[9]) + ',' +
					epsilon(elements[10]) + ',' +
					epsilon(elements[11]) + ',' +
					epsilon(elements[12]) + ',' +
					epsilon(-elements[13]) + ',' +
					epsilon(elements[14]) + ',' +
					epsilon(elements[15]) +
				')';
			}

			function getObjectCSSMatrix(matrix) {
				const elements = matrix.elements;
				const matrix3d = 'matrix3d(' +
					epsilon(elements[0]) + ',' +
					epsilon(elements[1]) + ',' +
					epsilon(elements[2]) + ',' +
					epsilon(elements[3]) + ',' +
					epsilon(-elements[4]) + ',' +
					epsilon(-elements[5]) + ',' +
					epsilon(-elements[6]) + ',' +
					epsilon(-elements[7]) + ',' +
					epsilon(elements[8]) + ',' +
					epsilon(elements[9]) + ',' +
					epsilon(elements[10]) + ',' +
					epsilon(elements[11]) + ',' +
					epsilon(elements[12]) + ',' +
					epsilon(elements[13]) + ',' +
					epsilon(elements[14]) + ',' +
					epsilon(elements[15]) +
				')';
				return 'translate(-50%,-50%)' + matrix3d;
			}

			function hideObject(object) {
				if (object.isCSS3DObject) object.element.style.display = 'none';
				for (let i = 0, l = object.children.length; i < l; i++) {
					hideObject(object.children[i]);
				}
			}

			function renderObject(object, scene, camera, cameraCSSMatrix) {
				if (object.visible === false) {
					hideObject(object);
					return;
				}

				if (object.isCSS3DObject) {
					const visible = (object.layers.test(camera.layers) === true);
					const element = object.element;
					element.style.display = visible === true ? '' : 'none';

					if (visible === true) {
						if (typeof object.onBeforeRender === 'function') object.onBeforeRender(_this, scene, camera);

						const style = getObjectCSSMatrix(object.matrixWorld);
						const cachedObject = cache.objects.get(object);

						if (cachedObject === undefined || cachedObject.style !== style) {
							element.style.transform = style;
							cache.objects.set(object, { style });
						}

						if (element.parentNode !== cameraElement) {
							cameraElement.appendChild(element);
						}

						if (typeof object.onAfterRender === 'function') object.onAfterRender(_this, scene, camera);
					}
				}

				for (let i = 0, l = object.children.length; i < l; i++) {
					renderObject(object.children[i], scene, camera, cameraCSSMatrix);
				}
			}
		}
	}

	window.SPKMOD_CSS3DRenderer = CSS3DRenderer;
	window.SPKMOD_CSS3DObject = CSS3DObject;
	return { CSS3DRenderer, CSS3DObject };
}

function spkmodParseMoviesTxt(text) {
	const lines = text.split(/\r?\n/);
	const list = [];
	for (const rawLine of lines) {
		const line = rawLine.trim();
		if (!line || line.startsWith('#')) continue;
		const parts = line.split('|').map(s => s.trim());
		const url = parts[0] || '';
		let title = (parts.length >= 2 && parts[1]) ? parts[1] : '';
		let author = '';
		let dur = null;
		let explicitStream = false;

		if (parts.length >= 4) {
			author = parts[2] || '';
			const parsed = parseInt(parts[3], 10);
			if (!isNaN(parsed)) {
				dur = parsed;
				if (dur === 0) explicitStream = true;
			}
		} else if (parts.length === 3) {
			const parsed = parseInt(parts[2], 10);
			if (!isNaN(parsed) && String(parsed) === parts[2]) {
				dur = parsed;
				if (dur === 0) explicitStream = true;
			} else {
				author = parts[2];
			}
		} else if (parts.length === 2) {
			const parsed = parseInt(parts[1], 10);
			if (!isNaN(parsed) && String(parsed) === parts[1]) {
				dur = parsed;
				title = '';
				if (dur === 0) explicitStream = true;
			}
		}

		if (!author && title) {
			const byMatch = title.match(/^(.*?)\s+by\s+(.*?)$/i);
			if (byMatch) {
				title = byMatch[1].trim();
				author = byMatch[2].trim();
			}
		}

		let channelId = null;
		const chMatch = url.match(/channel[=/](UC[\w-]{22})/i);
		if (chMatch) {
			channelId = chMatch[1];
		} 

		if (channelId) {
			const id = 'live_' + channelId;
			const isStream = true;
			const baseDur = (dur && dur > 0) ? dur : 600;
			const item = {
				id: id,
				channelId: channelId,
				title: title || 'Live',
				author: author || '',
				duration: 0,
				baseDuration: baseDur,
				url: url,
				isStream: true,
				isLiveStream: true,
				isChannelLive: true,
				isOffline: false,
				isEnded: false
			};
			list.push(item);
			continue;
		}

		const match = url.match(/(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=))([\w-]{11})/i);
		if (match && match[1]) {
			const id = match[1];

			// Check localStorage cache if duration or metadata was omitted
			let cachedDur = 0;
			try {
				const cVal = localStorage.getItem('spkmod_cinema_dur_' + id);
				if (cVal) cachedDur = parseInt(cVal, 10) || 0;
			} catch (_) {}

			if (dur === null) {
				dur = cachedDur > 0 ? cachedDur : 0;
			}

			if (!title) {
				try {
					title = localStorage.getItem('spkmod_cinema_title_' + id) || 'Movie';
				} catch (_) {
					title = 'Movie';
				}
			}

			if (!author) {
				try {
					author = localStorage.getItem('spkmod_cinema_author_' + id) || '';
				} catch (_) {}
			}

			const isStream = explicitStream || (dur === 0 && url.includes('/live'));
			const baseDur = (dur && dur > 0) ? dur : (isStream ? 600 : 300);
			const item = {
				id: id,
				title: title,
				author: author,
				duration: isNaN(dur) ? 0 : dur,
				baseDuration: baseDur,
				url: url,
				isStream: isStream,
				isLiveStream: isStream,
				excludeFromLive: isStream || id === "wn069Hag470"
			};
			list.push(item);

			// If title or author is still generic, asynchronously fetch from YouTube oEmbed
			if ((item.title === 'Movie' || !item.author) && typeof fetch === 'function') {
				fetch(`https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=${id}&format=json`)
					.then(r => r.ok ? r.json() : null)
					.then(data => {
						if (!data) return;
						let updated = false;
						if ((item.title === 'Movie' || !item.title) && data.title) {
							item.title = data.title;
							updated = true;
							try { localStorage.setItem('spkmod_cinema_title_' + id, data.title); } catch (_) {}
						}
						if (!item.author && data.author_name) {
							item.author = data.author_name;
							updated = true;
							try { localStorage.setItem('spkmod_cinema_author_' + id, data.author_name); } catch (_) {}
						}
						if (updated) {
							if (typeof spkmodRenderCinemaModalList === 'function' && spkmodIsCinemaModalOpen()) {
								spkmodRenderCinemaModalList();
							}
							if (typeof spkmodUpdateCinemaPlaybackUI === 'function') {
								spkmodUpdateCinemaPlaybackUI();
							}
						}
					})
					.catch(() => {});
			}
		}
	}
	return list;
}

function getCinemaText(key, ...args) {
	if (typeof t === "function") return t(key, ...args);
	const lang = (typeof spkmodLang !== "undefined" && spkmodLang) || "en";
	let str = (typeof spkmodTranslations !== "undefined" && spkmodTranslations[lang] && spkmodTranslations[lang][key])
		|| (typeof spkmodTranslations !== "undefined" && spkmodTranslations.en && spkmodTranslations.en[key])
		|| key;
	args.forEach((a, i) => { str = str.split(`{${i}}`).join(a); });
	return str;
}
window.spkmodGetCinemaText = getCinemaText;

async function spkmodLoadMoviesPlaylist() {
	const defaultList = [
		{ id: "yaIEanyk6WI", title: "Speaki MMO MV-Don't bully SPEAKI", author: "", duration: 496, baseDuration: 496 },
		{ id: "pu_ULvS0l2k", title: "ｽﾋﾟｷ × バニラ求人 MMOスピキver. スピキMMORPG Speaki 스피키 키우기", author: "", duration: 64, baseDuration: 64 },
		{ id: "ifMMrYSEncM", title: "I interviewed the ONLY Max-Level Speaki in the Game!", author: "Speaki MMO", duration: 735, baseDuration: 735 },
		{ id: "nC1WFWF3G8o", title: "Speaki MMO MV – The Price of Peace", author: "", duration: 98, baseDuration: 98 },
		{ id: "wn069Hag470", title: "speaki cuayo for an hour!", author: "", duration: 3610, baseDuration: 3610, excludeFromLive: true }
	];

	// Load movies.txt directly from GitHub (never fetch relative URL on game server)
	try {
		const url = "https://raw.githubusercontent.com/DJTOMATO/SpeakiRPG/main/assets/movies.txt?t=" + Date.now();
		const res = await fetch(url, { cache: "no-store" });
		if (res.ok) {
			const text = await res.text();
			const list = spkmodParseMoviesTxt(text);
			if (list && list.length > 0) {
				spkmodCinemaPlaylists.movies = list;
				if (spkmodCinemaActiveTab === 'movies') {
					spkmodCinemaLoadedPlaylist = list;
				}
				return list;
			}
		}
	} catch (e) {
		console.warn("[SpeakiMod+] Failed to load movies.txt from GitHub:", e);
	}

	spkmodCinemaPlaylists.movies = defaultList;
	if (spkmodCinemaActiveTab === 'movies') {
		spkmodCinemaLoadedPlaylist = defaultList;
	}
	return defaultList;
}

function spkmodParseBolpopData(data) {
	if (!data || !Array.isArray(data.bolpop) || data.bolpop.length === 0) return null;
	return data.bolpop.map(t => {
		const id = Array.isArray(t) ? t[0] : (t.id || t.videoId || "");
		const rawTitle = Array.isArray(t) ? t[1] : (t.title || "");
		const rawAuthor = Array.isArray(t) ? (t[2] || "") : (t.author || "");
		let dur = (Array.isArray(t) && t[3]) ? (parseInt(t[3], 10) || 0) : (t.duration || 0);
		if (!dur || dur <= 0) {
			try {
				const cached = localStorage.getItem('spkmod_cinema_dur_' + id);
				if (cached) dur = parseInt(cached, 10) || 0;
			} catch (_) {}
		}
		if (!dur || dur <= 0) dur = 210;
		return { id, title: rawTitle || id, author: rawAuthor, duration: dur, baseDuration: dur, url: `https://www.youtube.com/watch?v=${id}` };
	}).filter(t => t.id);
}

function spkmodApplyCinemaBolpopData(data) {
	const list = spkmodParseBolpopData(data);
	if (!list || list.length === 0) return null;
	spkmodCinemaPlaylists.songs = list;
	if (spkmodCinemaActiveTab === 'songs') {
		spkmodCinemaLoadedPlaylist = list;
	}
	if (typeof spkmodRenderCinemaModalList === 'function' && spkmodIsCinemaModalOpen()) {
		spkmodRenderCinemaModalList();
	}
	return list;
}
window.spkmodApplyCinemaBolpopData = spkmodApplyCinemaBolpopData;

async function spkmodLoadSongsPlaylist(forceRefresh = false) {
	// Directly load Bolpop tracks from radio.json ("bolpop": [...])

	// 1. Unless forceRefresh is requested, reuse window.SPKMOD_BOLPOP_TRACKS if already populated with durations
	if (!forceRefresh && typeof window !== "undefined" && Array.isArray(window.SPKMOD_BOLPOP_TRACKS) && window.SPKMOD_BOLPOP_TRACKS.length > 0) {
		const hasDurations = window.SPKMOD_BOLPOP_TRACKS.some(t => Array.isArray(t) ? (t[3] > 0) : (t.duration > 0));
		if (hasDurations) {
			const list = spkmodParseBolpopData({ bolpop: window.SPKMOD_BOLPOP_TRACKS });
			if (list && list.length > 0) {
				spkmodCinemaPlaylists.songs = list;
				if (spkmodCinemaActiveTab === 'songs') {
					spkmodCinemaLoadedPlaylist = list;
				}
				return list;
			}
		}
	}

	// 2. Fetch directly from GitHub (never fetch relative radio.json on game server)
	try {
		const res = await fetch("https://raw.githubusercontent.com/DJTOMATO/SpeakiRPG/main/assets/radio.json?t=" + Date.now(), { cache: "no-store" });
		if (res.ok) {
			const data = await res.json();
			const list = spkmodParseBolpopData(data);
			if (list && list.length > 0) {
				spkmodCinemaPlaylists.songs = list;
				if (spkmodCinemaActiveTab === 'songs') {
					spkmodCinemaLoadedPlaylist = list;
				}
				if (typeof window !== "undefined") {
					if (typeof window.applyRadioTrackList === "function") {
						window.applyRadioTrackList(data, { syncCinema: false });
					} else {
						window.SPKMOD_BOLPOP_TRACKS = data.bolpop;
					}
					try { localStorage.setItem("spkmod-radio-cache", JSON.stringify(data)); } catch (_) {}
				}
				return list;
			}
		}
	} catch (e) {
		console.warn("[SpeakiMod+] Failed to load remote radio.json from GitHub:", e);
	}

	// 3. Fallback to window.SPKMOD_BOLPOP_TRACKS or localStorage cache
	if (typeof window !== "undefined" && Array.isArray(window.SPKMOD_BOLPOP_TRACKS) && window.SPKMOD_BOLPOP_TRACKS.length > 0) {
		const list = spkmodParseBolpopData({ bolpop: window.SPKMOD_BOLPOP_TRACKS });
		if (list && list.length > 0) {
			spkmodCinemaPlaylists.songs = list;
			if (spkmodCinemaActiveTab === 'songs') {
				spkmodCinemaLoadedPlaylist = list;
			}
			return list;
		}
	}

	// 4. Try localStorage radio cache
	try {
		const cached = localStorage.getItem("spkmod-radio-cache");
		if (cached) {
			const data = JSON.parse(cached);
			const list = spkmodParseBolpopData(data);
			if (list && list.length > 0) {
				spkmodCinemaPlaylists.songs = list;
				if (spkmodCinemaActiveTab === 'songs') {
					spkmodCinemaLoadedPlaylist = list;
				}
				return list;
			}
		}
	} catch (_) {}

	return [];
}

function spkmodSwitchCinemaTab(tab) {
	if (tab !== 'movies' && tab !== 'songs') return;
	spkmodCinemaActiveTab = tab;

	if (spkmodCinemaPlaylists[tab] && spkmodCinemaPlaylists[tab].length > 0) {
		spkmodCinemaLoadedPlaylist = spkmodCinemaPlaylists[tab];
	}

	if (spkmodCinemaModalEl) {
		if (typeof hideCinemaThumbPreview === "function") hideCinemaThumbPreview();
		const btnMovies = spkmodCinemaModalEl.querySelector("#spkmod-cinema-tab-movies");
		const btnSongs = spkmodCinemaModalEl.querySelector("#spkmod-cinema-tab-songs");
		if (btnMovies && btnSongs) {
			const activeStyle = {
				background: "linear-gradient(135deg, #ffd56b 0%, #e8b84b 100%)",
				color: "#120e1a",
				borderColor: "#ffe28a",
				fontWeight: "800",
				boxShadow: "0 2px 8px rgba(232, 184, 75, 0.45)"
			};
			const inactiveStyle = {
				background: "#261c33",
				color: "#f5e6b3",
				borderColor: "rgba(232, 184, 75, 0.35)",
				fontWeight: "700",
				boxShadow: "none"
			};
			const applyTabStyle = (btn, s) => {
				btn.style.background = s.background;
				btn.style.color = s.color;
				btn.style.borderColor = s.borderColor;
				btn.style.fontWeight = s.fontWeight;
				btn.style.boxShadow = s.boxShadow;
				const span = btn.querySelector("span");
				if (span) span.style.color = s.color;
			};
			if (tab === 'movies') {
				applyTabStyle(btnMovies, activeStyle);
				applyTabStyle(btnSongs, inactiveStyle);
			} else {
				applyTabStyle(btnSongs, activeStyle);
				applyTabStyle(btnMovies, inactiveStyle);
			}
		}
		spkmodRenderCinemaModalList();
		spkmodUpdateCinemaPlaybackUI();
	}

	// In Live / Sync mode, switching tabs immediately tunes the cinema TV to that channel's live broadcast!
	if (spkmodCinemaManualTrackIndex === null) {
		spkmodSyncCinemaPlayback(true);
	}
}
window.spkmodSwitchCinemaTab = spkmodSwitchCinemaTab;

function spkmodIsMovieExcludedFromLive(track) {
	if (!track) return false;
	return !!(track.excludeFromLive || track.id === "wn069Hag470" || track.isStream || track.isLiveStream || track.duration === 0);
}

function spkmodGetCinemaSyncedTrack() {
	const currentList = (spkmodCinemaPlaylists[spkmodCinemaActiveTab] && spkmodCinemaPlaylists[spkmodCinemaActiveTab].length > 0)
		? spkmodCinemaPlaylists[spkmodCinemaActiveTab]
		: (spkmodCinemaLoadedPlaylist || []);
	if (!currentList || currentList.length === 0) return null;

	let tracks = currentList;
	if (spkmodCinemaActiveTab === 'movies') {
		const eligible = currentList.filter(t => !spkmodIsMovieExcludedFromLive(t));
		if (eligible.length > 0) tracks = eligible;
	}

	// Scheduled programming with accurate durations to keep timeline continuous and synchronized
	const getDur = (t) => {
		if (t.duration && t.duration > 0) return t.duration;
		if (t.baseDuration && t.baseDuration > 0) return t.baseDuration;
		return (spkmodCinemaActiveTab === 'songs') ? 210 : 300;
	};

	const totalDuration = tracks.reduce((acc, t) => acc + getDur(t), 0);
	if (totalDuration <= 0) {
		return { track: tracks[0], startSec: 0, trackIndex: currentList.indexOf(tracks[0]), totalTracks: currentList.length };
	}

	// Spread videos sequentially along universal UTC timezone on an infinite loop
	const nowSec = Math.floor(Date.now() / 1000);
	const channelSeed = (spkmodCinemaActiveTab === 'songs') ? 7919 : 0;
	const cycleTime = ((nowSec + channelSeed) % totalDuration + totalDuration) % totalDuration;

	let accum = 0;
	for (let i = 0; i < tracks.length; i++) {
		const track = tracks[i];
		const slotDur = getDur(track);
		if (cycleTime >= accum && cycleTime < accum + slotDur) {
			let startSec = Math.floor(cycleTime - accum);

			// If current track is marked offline or ended, gracefully play next track without shifting the grid
			if (track.isOffline || track.isEnded) {
				const nextTrack = tracks[(i + 1) % tracks.length];
				return { track: nextTrack, startSec: 0, trackIndex: currentList.indexOf(nextTrack), totalTracks: currentList.length };
			}

			// Livestreams are always watched live from current edge (startSec 0)
			if (track.isStream || track.isLiveStream) {
				return { track, startSec: 0, trackIndex: currentList.indexOf(track), totalTracks: currentList.length };
			}

			// Video duration check: if actual video is shorter than its broadcast slot, tune to next track
			const actualDur = (track.duration && track.duration > 0) ? track.duration : slotDur;
			if (actualDur > 0 && startSec >= actualDur) {
				const nextTrack = tracks[(i + 1) % tracks.length];
				return { track: nextTrack, startSec: 0, trackIndex: currentList.indexOf(nextTrack), totalTracks: currentList.length };
			}

			return { track, startSec, trackIndex: currentList.indexOf(track), totalTracks: currentList.length };
		}
		accum += slotDur;
	}

	return { track: tracks[0], startSec: 0, trackIndex: currentList.indexOf(tracks[0]), totalTracks: currentList.length };
}

var spkmodCinemaYtReady = false;
function spkmodIsDirectVideoUrl(input) {
	if (!input) return false;
	const trimmed = String(input).trim();
	const hasScheme = /^https?:\/\//i.test(trimmed);
	const isSchemelessUrl = /^[a-z0-9-]+(?:\.[a-z0-9-]+)+\/\S+$/i.test(trimmed) || /\.(?:mp4|webm|ogg|mov|m3u8)(?:[?#].*)?$/i.test(trimmed);
	if (!hasScheme && !isSchemelessUrl) return false;
	if (/(?:youtube\.com|youtu\.be)/i.test(trimmed)) return false;
	return true;
}
window.spkmodIsDirectVideoUrl = spkmodIsDirectVideoUrl;

function spkmodNormalizeDirectVideoUrl(input) {
	const trimmed = String(input || "").trim();
	if (!trimmed) return "";
	if (/^https?:\/\//i.test(trimmed)) return trimmed;
	return "https://" + trimmed;
}

function spkmodHasActiveCinemaMedia() {
	if (spkmodCinemaIsDirectVideo) {
		return !!(spkmodCinemaVideoEl && spkmodCinemaVideoEl.getAttribute('src'));
	}
	return !!(spkmodCinemaIframe && spkmodCinemaIframe.src && spkmodCinemaIframe.src !== 'about:blank');
}

function spkmodUnloadCinemaMedia() {
	try {
		spkmodSendYtCommand('pauseVideo');
		spkmodSendYtCommand('stopVideo');
		spkmodSendYtCommand('mute');
	} catch (_) {}
	if (spkmodCinemaIframe) {
		spkmodCinemaIframe.src = 'about:blank';
	}
	if (spkmodCinemaVideoEl) {
		spkmodCinemaVideoEl.pause();
		spkmodCinemaVideoEl.removeAttribute('src');
		spkmodCinemaVideoEl.load();
	}
	spkmodCinemaYtReady = false;
	window.spkmodCinemaLastPlayerState = -1;
}

function spkmodSetCinemaPlayerMode(useDirectVideo) {
	spkmodCinemaIsDirectVideo = !!useDirectVideo;
	if (spkmodCinemaIsDirectVideo) {
		if (spkmodCinemaIframe) {
			try {
				if (spkmodCinemaIframe.contentWindow) {
					spkmodCinemaIframe.contentWindow.postMessage(JSON.stringify({ event: 'command', func: 'pauseVideo', args: [] }), '*');
					spkmodCinemaIframe.contentWindow.postMessage(JSON.stringify({ event: 'command', func: 'mute', args: [] }), '*');
				}
			} catch (_) {}
			spkmodCinemaIframe.src = 'about:blank';
			spkmodCinemaIframe.style.display = 'none';
			spkmodCinemaYtReady = false;
		}
		if (spkmodCinemaVideoEl) {
			spkmodCinemaVideoEl.style.display = 'block';
		}
	} else {
		if (spkmodCinemaVideoEl) {
			spkmodCinemaVideoEl.pause();
			spkmodCinemaVideoEl.removeAttribute('src');
			spkmodCinemaVideoEl.load();
			spkmodCinemaVideoEl.style.display = 'none';
		}
		if (spkmodCinemaIframe) {
			spkmodCinemaIframe.style.display = 'block';
		}
	}
}

function spkmodPlayDirectVideo(url, startSec = 0, loop = false) {
	if (!spkmodCinemaVideoEl || !url) return;
	const normalizedUrl = spkmodNormalizeDirectVideoUrl(url);
	spkmodSetCinemaPlayerMode(true);
	const isMuted = !!window.spkmodCinemaConfig?.muted;
	const vol = Math.max(0, Math.min(1, (window.spkmodCinemaConfig?.volume ?? 80) / 100));
	spkmodCinemaVideoEl.loop = !!loop;
	spkmodCinemaVideoEl.muted = isMuted || vol === 0;
	spkmodCinemaVideoEl.volume = vol;

	const currentSrc = spkmodCinemaVideoEl.getAttribute('src');
	if (currentSrc !== normalizedUrl) {
		spkmodCinemaVideoEl.src = normalizedUrl;
	}
	if (typeof startSec === 'number' && startSec > 0 && isFinite(startSec)) {
		try { spkmodCinemaVideoEl.currentTime = startSec; } catch (_) {}
	}
	spkmodCinemaVideoEl.play().catch(() => {
		// Fallback to muted autoplay if browser blocks unmuted autoplay before interaction
		if (!spkmodCinemaVideoEl.muted) {
			spkmodCinemaVideoEl.muted = true;
			spkmodCinemaVideoEl.play().catch(() => {});
		}
	});
}

function spkmodSendYtCommand(func, args = []) {
	if (spkmodCinemaIsDirectVideo && spkmodCinemaVideoEl) {
		switch (func) {
			case 'playVideo':
				if (spkmodCinemaInZone) {
					spkmodCinemaVideoEl.play().catch(() => {
						if (!spkmodCinemaVideoEl.muted) {
							spkmodCinemaVideoEl.muted = true;
							spkmodCinemaVideoEl.play().catch(() => {});
						}
					});
				}
				break;
			case 'pauseVideo':
				spkmodCinemaVideoEl.pause();
				break;
			case 'stopVideo':
				spkmodCinemaVideoEl.pause();
				try { spkmodCinemaVideoEl.currentTime = 0; } catch (_) {}
				break;
			case 'mute':
				spkmodCinemaVideoEl.muted = true;
				break;
			case 'unMute':
				spkmodCinemaVideoEl.muted = false;
				break;
			case 'setVolume': {
				const v = Math.max(0, Math.min(1, (Number(args[0]) || 0) / 100));
				spkmodCinemaVideoEl.volume = v;
				if (v === 0) spkmodCinemaVideoEl.muted = true;
				break;
			}
			case 'seekTo':
				if (typeof args[0] === 'number' && isFinite(args[0])) {
					try { spkmodCinemaVideoEl.currentTime = Math.max(0, args[0]); } catch (_) {}
				}
				break;
			case 'getCurrentTime':
				if (isFinite(spkmodCinemaVideoEl.currentTime)) {
					window.spkmodCinemaCurrentVideoTimeSec = spkmodCinemaVideoEl.currentTime;
				}
				break;
			case 'getDuration':
				if (isFinite(spkmodCinemaVideoEl.duration) && spkmodCinemaVideoEl.duration > 0) {
					window.spkmodCinemaVideoDurationSec = spkmodCinemaVideoEl.duration;
				}
				break;
		}
		return;
	}
	if (!spkmodCinemaIframe || !spkmodCinemaIframe.contentWindow) return;
	// Do not send playback queries before YouTube iframe API has initialized,
	// but ALWAYS allow commands that silence, stop, or pause the player!
	if (!spkmodCinemaYtReady && func !== 'listening' && func !== 'mute' && func !== 'unMute' && func !== 'pauseVideo' && func !== 'stopVideo') return;
	try {
		spkmodCinemaIframe.contentWindow.postMessage(JSON.stringify({
			event: 'command',
			func: func,
			args: args
		}), '*');
	} catch (_) {}
}

function spkmodCreateCinemaPhysicalFrame() {
	if (!window.THREE || typeof gameState === 'undefined' || !gameState?.scene) return;
	const THREE = window.THREE;

	if (spkmodCinemaFrameMesh) {
		try { gameState.scene.remove(spkmodCinemaFrameMesh); } catch (_) {}
		spkmodCinemaFrameMesh = null;
	}

	const group = new THREE.Group();
	group.name = "spkmodCinemaPhysicalFrame";

	const w = spkmodCinemaConfig.width;
	const h = spkmodCinemaConfig.height;
	const borderThick = 0.35;
	const depth = 0.25;

	const frameMat = new THREE.MeshStandardMaterial({
		color: 0x18181f,
		roughness: 0.7,
		metalness: 0.2
	});

	const backGeo = new THREE.PlaneGeometry(w, h);
	const backMat = new THREE.MeshBasicMaterial({ color: 0x050508, side: THREE.DoubleSide });
	const backMesh = new THREE.Mesh(backGeo, backMat);
	backMesh.position.z = -0.05;
	group.add(backMesh);

	const topBar = new THREE.Mesh(new THREE.BoxGeometry(w + borderThick * 2, borderThick, depth), frameMat);
	topBar.position.set(0, h / 2 + borderThick / 2, 0);
	group.add(topBar);

	const bottomBar = new THREE.Mesh(new THREE.BoxGeometry(w + borderThick * 2, borderThick, depth), frameMat);
	bottomBar.position.set(0, -h / 2 - borderThick / 2, 0);
	group.add(bottomBar);

	const leftBar = new THREE.Mesh(new THREE.BoxGeometry(borderThick, h, depth), frameMat);
	leftBar.position.set(-w / 2 - borderThick / 2, 0, 0);
	group.add(leftBar);

	const rightBar = new THREE.Mesh(new THREE.BoxGeometry(borderThick, h, depth), frameMat);
	rightBar.position.set(w / 2 + borderThick / 2, 0, 0);
	group.add(rightBar);

	const poleHeight = Math.max(1, spkmodCinemaConfig.pos.y - h / 2);
	const poleGeo = new THREE.CylinderGeometry(0.18, 0.22, poleHeight, 16);
	const poleMat = new THREE.MeshStandardMaterial({ color: 0x33333d, roughness: 0.5, metalness: 0.6 });

	const leftPole = new THREE.Mesh(poleGeo, poleMat);
	leftPole.position.set(-w * 0.42, -h / 2 - poleHeight / 2, 0);
	group.add(leftPole);

	const rightPole = new THREE.Mesh(poleGeo, poleMat);
	rightPole.position.set(w * 0.42, -h / 2 - poleHeight / 2, 0);
	group.add(rightPole);

	group.position.set(spkmodCinemaConfig.pos.x, spkmodCinemaConfig.pos.y, spkmodCinemaConfig.pos.z);
	group.rotation.y = spkmodCinemaConfig.rotationY;
	group.visible = false;

	gameState.scene.add(group);
	spkmodCinemaFrameMesh = group;
}

function spkmodInitCinemaOcclusion() {
	if (typeof window === 'undefined' || !window.THREE) return;
	const THREE = window.THREE;

	if (!spkmodCinemaOcclusionCanvas) {
		spkmodCinemaOcclusionCanvas = document.createElement('canvas');
		spkmodCinemaOcclusionCanvas.id = 'spkmod-cinema-occlusion-canvas';
		spkmodCinemaOcclusionCanvas.style.cssText = 'position: fixed; top: 0; left: 0; width: 100vw; height: 100vh; pointer-events: none; z-index: 4; display: none;';
		document.body.appendChild(spkmodCinemaOcclusionCanvas);
	}

	if (!spkmodCinemaOcclusionRenderer) {
		try {
			spkmodCinemaOcclusionRenderer = new THREE.WebGLRenderer({
				canvas: spkmodCinemaOcclusionCanvas,
				alpha: true,
				antialias: false,
				stencil: true,
				depth: true,
				powerPreference: 'low-power'
			});
			spkmodCinemaOcclusionRenderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
			spkmodCinemaOcclusionRenderer.setSize(window.innerWidth, window.innerHeight);
			spkmodCinemaOcclusionRenderer.setClearColor(0x000000, 0);
			spkmodCinemaOcclusionRenderer.autoClear = false;
		} catch (err) {
			console.warn("[SpeakiMod+] WebGL Occlusion Renderer init failed:", err);
			return;
		}
	}

	if (!spkmodCinemaOcclusionScene) {
		spkmodCinemaOcclusionScene = new THREE.Scene();
	}

	if (!spkmodCinemaOcclusionAmbientLight) {
		spkmodCinemaOcclusionAmbientLight = new THREE.AmbientLight(0xffffff, 1.5);
		spkmodCinemaOcclusionScene.add(spkmodCinemaOcclusionAmbientLight);
	}
	if (!spkmodCinemaOcclusionDirLight) {
		spkmodCinemaOcclusionDirLight = new THREE.DirectionalLight(0xffffff, 0.9);
		spkmodCinemaOcclusionDirLight.position.set(0, 20, 20);
		spkmodCinemaOcclusionScene.add(spkmodCinemaOcclusionDirLight);
	}

	if (!spkmodCinemaOccluderMesh) {
		const occluderGeo = new THREE.PlaneGeometry(spkmodCinemaConfig.width, spkmodCinemaConfig.height);
		const occluderMat = new THREE.MeshBasicMaterial({
			color: 0x000000,
			colorWrite: false,
			depthWrite: true,
			depthTest: true,
			stencilWrite: true,
			stencilRef: 1,
			stencilFunc: THREE.AlwaysStencilFunc,
			stencilZPass: THREE.ReplaceStencilOp
		});
		spkmodCinemaOccluderMesh = new THREE.Mesh(occluderGeo, occluderMat);
		spkmodCinemaOccluderMesh.position.set(spkmodCinemaConfig.pos.x, spkmodCinemaConfig.pos.y, spkmodCinemaConfig.pos.z);
		spkmodCinemaOccluderMesh.rotation.y = spkmodCinemaConfig.rotationY;
		spkmodCinemaOcclusionScene.add(spkmodCinemaOccluderMesh);
	}

	if (!spkmodCinemaSilhouetteMat) {
		spkmodCinemaSilhouetteMat = new THREE.MeshBasicMaterial({
			color: 0x14101e,
			skinning: true,
			side: THREE.DoubleSide,
			transparent: true,
			opacity: 0.96,
			depthTest: true,
			depthWrite: false,
			stencilWrite: true,
			stencilRef: 1,
			stencilFunc: THREE.EqualStencilFunc,
			stencilZPass: THREE.KeepStencilOp
		});
	}
}

function spkmodGetAvatarModelRoot(entity) {
	if (!entity) return null;
	if (entity.root && entity.root.isObject3D) return entity.root;
	if (entity.avatar?.root && entity.avatar.root.isObject3D) return entity.avatar.root;
	if (entity.avatar && entity.avatar.isObject3D) return entity.avatar;
	if (entity.children) {
		for (const child of entity.children) {
			const n = (child.name || "").toLowerCase();
			if (n === "root" || n === "avatar" || n === "model") return child;
			if (n.includes("label") || n.includes("shadow") || n.includes("ring") || n.includes("pad")) continue;
			if (child.isSkinnedMesh) return child;
			if (child.children && child.children.some(c => c.isSkinnedMesh)) return child;
		}
	}
	return null;
}

function spkmodRenderCinemaOcclusion() {
	if (!spkmodCinemaConfig.occlusion || !spkmodCinemaOcclusionRenderer || !spkmodCinemaOcclusionScene || !spkmodCinemaOccluderMesh) {
		if (spkmodCinemaOcclusionCanvas && spkmodCinemaOcclusionCanvas.style.display !== 'none') {
			spkmodCinemaOcclusionCanvas.style.display = 'none';
		}
		return;
	}

	const exactZone = spkmodGetExactCinemaZone();
	spkmodApplyCinemaMapLocation(exactZone);
	if (!spkmodIsCinemaZone(exactZone) || (typeof spkmodIsInMinigame === "function" && spkmodIsInMinigame())) {
		if (spkmodCinemaOcclusionCanvas && spkmodCinemaOcclusionCanvas.style.display !== 'none') {
			spkmodCinemaOcclusionCanvas.style.display = 'none';
		}
		return;
	}

	if (typeof gameState === 'undefined' || !gameState?.camera) return;

	if (spkmodCinemaOcclusionCanvas.style.display !== '') {
		spkmodCinemaOcclusionCanvas.style.display = '';
	}

	const avatarRoots = [];
	const sPos = spkmodCinemaConfig.pos;

	// Local player: pick avatar model root only (exclude nametag & ground shadow)
	if (gameState.playerContainer && gameState.playerContainer.visible !== false) {
		const pos = gameState.playerContainer.position;
		if (pos) {
			const dx = pos.x - sPos.x;
			const dz = pos.z - sPos.z;
			if (dx * dx + dz * dz <= 900) {
				const modelRoot = spkmodGetAvatarModelRoot(gameState.localAvatar) || spkmodGetAvatarModelRoot(gameState.playerContainer);
				if (modelRoot && modelRoot.visible !== false) {
					avatarRoots.push(modelRoot);
				}
			}
		}
	}

	// Remote players: pick avatar model root only
	if (gameState.remotePlayers?.remotePlayers) {
		const rpMap = gameState.remotePlayers.remotePlayers;
		const list = (rpMap instanceof Map) ? rpMap.values() : (Array.isArray(rpMap) ? rpMap : []);
		for (const rp of list) {
			if (!rp) continue;
			if (typeof isSilencedPlayer === 'function' && isSilencedPlayer(rp)) continue;
			const pos = rp.container?.position || (rp.info && rp.info.pos);
			if (pos) {
				const dx = pos.x - sPos.x;
				const dz = pos.z - sPos.z;
				if (dx * dx + dz * dz <= 900) {
					const modelRoot = spkmodGetAvatarModelRoot(rp.avatar) || spkmodGetAvatarModelRoot(rp.container);
					if (modelRoot && modelRoot.visible !== false) {
						avatarRoots.push(modelRoot);
					}
				}
			}
		}
	}

	// Pass 1: Draw screen occluder to write depth & stencil (1)
	spkmodCinemaOcclusionRenderer.clear(true, true, true);

	spkmodCinemaOcclusionScene.overrideMaterial = null;
	spkmodCinemaOcclusionScene.children = [spkmodCinemaOccluderMesh];
	spkmodCinemaOccluderMesh.position.set(spkmodCinemaConfig.pos.x, spkmodCinemaConfig.pos.y, spkmodCinemaConfig.pos.z);
	spkmodCinemaOccluderMesh.rotation.y = spkmodCinemaConfig.rotationY;
	spkmodCinemaOccluderMesh.updateMatrixWorld(true);

	spkmodCinemaOcclusionRenderer.render(spkmodCinemaOcclusionScene, gameState.camera);

	// Pass 2: Draw avatars in full natural color with textures & lighting
	if (avatarRoots.length > 0) {
		const modifiedMaterials = [];
		for (const root of avatarRoots) {
			root.traverse(child => {
				if (!child.isMesh) return;
				const name = (child.name || "").toLowerCase();
				if (name.includes("shadow") || name.includes("pad") || name.includes("label") || name.includes("ring")) return;

				const mats = Array.isArray(child.material) ? child.material : [child.material];
				for (const m of mats) {
					if (!m) continue;
					modifiedMaterials.push({
						mat: m,
						stencilWrite: m.stencilWrite,
						stencilFunc: m.stencilFunc,
						stencilRef: m.stencilRef,
						stencilMask: m.stencilMask
					});
					m.stencilWrite = true;
					m.stencilFunc = THREE.EqualStencilFunc;
					m.stencilRef = 1;
					m.stencilMask = 0xFF;
				}
			});
		}

		spkmodCinemaOcclusionScene.overrideMaterial = null;
		const sceneChildren = [];
		if (spkmodCinemaOcclusionAmbientLight) sceneChildren.push(spkmodCinemaOcclusionAmbientLight);
		if (spkmodCinemaOcclusionDirLight) {
			sceneChildren.push(spkmodCinemaOcclusionDirLight);
			if (gameState.camera) {
				spkmodCinemaOcclusionDirLight.position.copy(gameState.camera.position).add(new THREE.Vector3(0, 5, 0));
			}
		}
		for (const r of avatarRoots) sceneChildren.push(r);
		spkmodCinemaOcclusionScene.children = sceneChildren;

		spkmodCinemaOcclusionRenderer.render(spkmodCinemaOcclusionScene, gameState.camera);

		// Restore original material stencil configurations
		for (const item of modifiedMaterials) {
			item.mat.stencilWrite = item.stencilWrite;
			item.mat.stencilFunc = item.stencilFunc;
			item.mat.stencilRef = item.stencilRef;
			item.mat.stencilMask = item.stencilMask;
		}
	}

	spkmodCinemaOcclusionScene.children = [spkmodCinemaOccluderMesh];
	spkmodCinemaOcclusionScene.overrideMaterial = null;
}

function spkmodToggleCinemaOcclusion(force) {
	if (force !== undefined) {
		spkmodCinemaConfig.occlusion = !!force;
	} else {
		spkmodCinemaConfig.occlusion = !spkmodCinemaConfig.occlusion;
	}
	if (window.localStorage) {
		try {
			localStorage.setItem("spkmod-cinema-occlusion", spkmodCinemaConfig.occlusion ? "true" : "false");
		} catch (_) {}
	}
	if (spkmodCinemaConfig.occlusion &&
		(!spkmodCinemaOcclusionRenderer || !spkmodCinemaOcclusionScene || !spkmodCinemaOccluderMesh)) {
		const zone = spkmodGetExactCinemaZone();
		if (spkmodIsCinemaZone(zone)) {
			spkmodApplyCinemaMapLocation(zone);
			spkmodInitCinemaOcclusion();
		}
	}
	if (!spkmodCinemaConfig.occlusion && spkmodCinemaOcclusionCanvas) {
		spkmodCinemaOcclusionCanvas.style.display = 'none';
	}
	spkmodSyncCinemaOcclusionUI();
	if (typeof chatLog === 'function') {
		const stateText = spkmodCinemaConfig.occlusion ? "ON" : "OFF";
		chatLog(`🎬 Spiki Occlusion: ${stateText}`);
	}
	return spkmodCinemaConfig.occlusion;
}
window.spkmodToggleCinemaOcclusion = spkmodToggleCinemaOcclusion;

function spkmodSyncCinemaOcclusionUI() {
	const occBtn = document.getElementById("spkmod-cinema-modal-occlusion-btn");
	if (occBtn) {
		const active = !!spkmodCinemaConfig.occlusion;
		occBtn.style.background = active ? '#4a3b68' : '#261c33';
		occBtn.style.color = active ? '#ffdf79' : '#887c9e';
		occBtn.style.border = '1px solid ' + (active ? '#e8b84b' : '#7c6894');
		occBtn.title = getCinemaText("cinemaOcclusionToggle");
	}
	const chk = document.getElementById("spkmod-cinema-occlusion-checkbox");
	if (chk) {
		chk.checked = !!spkmodCinemaConfig.occlusion;
	}
}
window.spkmodSyncCinemaOcclusionUI = spkmodSyncCinemaOcclusionUI;

function spkmodInitCinema() {
	if (!spkmodCinemaConfig.enabled) return;
	if (typeof gameState === 'undefined' || !gameState?.camera || !window.THREE || !gameState?.scene) return;

	const classes = spkmodGetCSS3DClasses();
	if (!classes) return;

	if (!spkmodCinemaContainer) {
		spkmodCinemaContainer = document.createElement('div');
		spkmodCinemaContainer.id = 'spkmod-cinema-container';
		spkmodCinemaContainer.style.cssText = 'position: fixed; top: 0; left: 0; width: 100vw; height: 100vh; pointer-events: none; overflow: hidden; z-index: 3; display: none;';
		document.body.appendChild(spkmodCinemaContainer);
	}

	if (!spkmodCinemaRenderer) {
		spkmodCinemaRenderer = new classes.CSS3DRenderer({ element: spkmodCinemaContainer });
		spkmodCinemaRenderer.setSize(window.innerWidth, window.innerHeight);
	}

	if (!spkmodCinemaScene) {
		spkmodCinemaScene = new window.THREE.Scene();
	}

	if (!spkmodCinemaScreenObject) {
		const screenDiv = document.createElement('div');
		screenDiv.id = 'spkmod-cinema-screen';
		screenDiv.style.cssText = 'width: 1280px; height: 720px; background: #000; overflow: hidden; pointer-events: none; border-radius: 4px; box-shadow: 0 0 20px rgba(0,0,0,0.8);';

		spkmodCinemaIframe = document.createElement('iframe');
		spkmodCinemaIframe.id = 'spkmod-cinema-iframe';
		spkmodCinemaIframe.style.cssText = 'width: 100%; height: 100%; border: none; pointer-events: auto;';
		spkmodCinemaIframe.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
		screenDiv.appendChild(spkmodCinemaIframe);

		spkmodCinemaVideoEl = document.createElement('video');
		spkmodCinemaVideoEl.id = 'spkmod-cinema-video';
		spkmodCinemaVideoEl.style.cssText = 'width: 100%; height: 100%; background: #000; object-fit: contain; display: none; pointer-events: auto;';
		spkmodCinemaVideoEl.playsInline = true;
		spkmodCinemaVideoEl.controls = true;
		spkmodCinemaVideoEl.preload = 'auto';
		spkmodCinemaVideoEl.addEventListener('loadedmetadata', () => {
			if (isFinite(spkmodCinemaVideoEl.duration) && spkmodCinemaVideoEl.duration > 0) {
				window.spkmodCinemaVideoDurationSec = spkmodCinemaVideoEl.duration;
			}
			if (typeof spkmodUpdateCinemaTimeDisplay === 'function') spkmodUpdateCinemaTimeDisplay();
		});
		spkmodCinemaVideoEl.addEventListener('timeupdate', () => {
			if (!spkmodCinemaIsDirectVideo || !spkmodCinemaInZone) return;
			if (isFinite(spkmodCinemaVideoEl.currentTime)) {
				window.spkmodCinemaCurrentVideoTimeSec = spkmodCinemaVideoEl.currentTime;
				spkmodCinemaCurrentVideoStartTimeMs = Date.now() - (spkmodCinemaVideoEl.currentTime * 1000);
			}
		});
		spkmodCinemaVideoEl.addEventListener('play', () => {
			if (!spkmodCinemaInZone) {
				spkmodCinemaVideoEl.pause();
				spkmodCinemaVideoEl.muted = true;
				return;
			}
			window.spkmodCinemaLastPlayerState = 1;
		});
		spkmodCinemaVideoEl.addEventListener('pause', () => {
			window.spkmodCinemaLastPlayerState = 2;
		});
		spkmodCinemaVideoEl.addEventListener('ended', () => {
			window.spkmodCinemaLastPlayerState = 0;
			if (!spkmodCinemaInZone) return;
			if (window.spkmodCinemaAnniversaryLocked) {
				try { spkmodCinemaVideoEl.currentTime = 0; } catch (_) {}
				spkmodCinemaVideoEl.play().catch(() => {});
				spkmodCinemaCurrentVideoStartTimeMs = Date.now();
			} else if (typeof spkmodAdvanceCinemaTrack === 'function') {
				spkmodAdvanceCinemaTrack('ended_event');
			}
		});
		screenDiv.appendChild(spkmodCinemaVideoEl);

		spkmodCinemaScreenObject = new classes.CSS3DObject(screenDiv);
		spkmodCinemaScreenObject.scale.set(spkmodCinemaConfig.width / 1280, spkmodCinemaConfig.height / 720, 0.01);
		spkmodCinemaScene.add(spkmodCinemaScreenObject);
	}

	spkmodCinemaScreenObject.position.set(spkmodCinemaConfig.pos.x, spkmodCinemaConfig.pos.y, spkmodCinemaConfig.pos.z);
	spkmodCinemaScreenObject.rotation.y = spkmodCinemaConfig.rotationY;

	spkmodCreateCinemaPhysicalFrame();
	if (spkmodCinemaConfig.occlusion !== false) {
		spkmodInitCinemaOcclusion();
	}
}

function spkmodSyncCinemaPlayback(force = false) {
	const syncData = spkmodGetCinemaSyncedTrack();
	if (!syncData) return;
	const { track, startSec } = syncData;

	const videoId = track.id;
	spkmodCinemaManualTrackIndex = null;
	spkmodCinemaIsPaused = false;

	const isDirect = spkmodIsDirectVideoUrl(track.url || track.id);
	const directUrl = isDirect ? (spkmodIsDirectVideoUrl(track.id) ? track.id : track.url) : null;
	const isSameVideo = isDirect
		? (spkmodCinemaIsDirectVideo && spkmodCinemaCurrentVideo === videoId && spkmodCinemaVideoEl && spkmodCinemaVideoEl.getAttribute('src') === directUrl)
		: (!spkmodCinemaIsDirectVideo && spkmodCinemaCurrentVideo === videoId && spkmodCinemaIframe && spkmodCinemaIframe.src && spkmodCinemaIframe.src.includes(videoId));

	spkmodCinemaCurrentVideo = videoId;
	spkmodCinemaCurrentVideoStartTimeMs = Date.now() - (startSec * 1000);
	window.spkmodCinemaCurrentVideoTimeSec = startSec;
	window.spkmodCurrentCinemaTitle = track.title || "Monatium Cinema";

	if (typeof spkmodRenderCinemaModalList === 'function' && spkmodIsCinemaModalOpen()) {
		spkmodRenderCinemaModalList();
	}
	if (typeof spkmodUpdateCinemaPlaybackUI === "function") spkmodUpdateCinemaPlaybackUI();
	if (typeof spkmodUpdateCinemaTimeDisplay === "function") spkmodUpdateCinemaTimeDisplay();

	// NEVER load or start playback in iframe if player is outside cinema seats!
	if (!spkmodCinemaInZone) {
		spkmodCinemaIsPaused = true;
		return;
	}

	if (isSameVideo) {
		// Video is already loaded: seamlessly seek to sync time without reloading
		const effectiveStart = (track.isStream || track.isLiveStream) ? 0 : startSec;
		spkmodSendYtCommand('seekTo', [effectiveStart, true]);
		spkmodSendYtCommand('playVideo');
	} else if (isDirect && directUrl) {
		const effectiveStart = (track.isStream || track.isLiveStream) ? 0 : startSec;
		spkmodPlayDirectVideo(directUrl, effectiveStart, spkmodCinemaRepeatMode === 'one');
	} else {
		// New video or initial load
		spkmodSetCinemaPlayerMode(false);
		if (spkmodCinemaIframe) {
			const isMuted = !!window.spkmodCinemaConfig?.muted;
			const loopParam = (spkmodCinemaRepeatMode === 'one') ? `&loop=1&playlist=${videoId}` : '';
			const effectiveStart = (track.isStream || track.isLiveStream) ? 0 : startSec;
			const ytUrl = track.isChannelLive
				? `https://www.youtube.com/embed/live_stream?channel=${track.channelId}&enablejsapi=1&autoplay=1&mute=${isMuted ? 1 : 0}&controls=1&modestbranding=1&rel=0&origin=${encodeURIComponent(location.origin)}`
				: `https://www.youtube.com/embed/${videoId}?enablejsapi=1&autoplay=1&mute=${isMuted ? 1 : 0}&controls=1&modestbranding=1&rel=0&start=${effectiveStart}&origin=${encodeURIComponent(location.origin)}${loopParam}`;
			spkmodCinemaYtReady = false;
			window.spkmodCinemaLastPlayerState = -1;
			spkmodCinemaIframe.src = ytUrl;
			spkmodCinemaIframe.onload = () => {
				try {
					spkmodCinemaIframe.contentWindow.postMessage(JSON.stringify({ event: 'listening' }), '*');
				} catch (_) {}
			};
			setTimeout(() => {
				if (!spkmodCinemaYtReady) {
					try {
						spkmodCinemaIframe?.contentWindow?.postMessage(JSON.stringify({ event: 'listening' }), '*');
					} catch (_) {}
				}
				spkmodSendYtCommand('getDuration');
			}, 500);
			setTimeout(() => { spkmodSendYtCommand('getDuration'); }, 1500);
			setTimeout(() => { spkmodSendYtCommand('getDuration'); }, 3000);
		}
	}
}

let _spkmodMinigameDomCacheVal = false;
let _spkmodMinigameDomCacheMs = -1000;
let _spkmodMinigameDomCachedEl = null;

function spkmodIsInMinigame() {
	if (typeof gameState !== 'undefined' && gameState) {
		try {
			if (typeof gameState.isInMinigame === 'function' && gameState.isInMinigame()) return true;
			if (gameState.currentMinigame) return true;
			if (typeof gameState.isInRaid === 'function' && gameState.isInRaid()) return true;
			if (gameState.shellRouter && typeof gameState.shellRouter.mounted === 'function' && gameState.shellRouter.mounted()) return true;
			if (gameState.miningHost && typeof gameState.miningHost.isActive === 'function' && gameState.miningHost.isActive()) return true;
			if (gameState.speakovHost && typeof gameState.speakovHost.isActive === 'function' && gameState.speakovHost.isActive()) return true;
			if (gameState.racingHost && typeof gameState.racingHost.isActive === 'function' && gameState.racingHost.isActive()) return true;
			if (gameState.obstacleHost && typeof gameState.obstacleHost.isActive === 'function' && gameState.obstacleHost.isActive()) return true;
		} catch (_) {}
		// selfMinigameRing is lazily created on first minigame and kept on playerContainer with visible = false afterwards
		if (gameState.selfMinigameRing && gameState.selfMinigameRing.visible === true) return true;
		if (gameState.minigame || gameState.inMinigame) return true;
		const zid = spkmodGetExactCinemaZone();
		if (zid !== null && zid >= 900 && zid <= 999) return true;
	}
	if (typeof window !== 'undefined' && window.lunActiveMinigamePanel) {
		const panel = window.lunActiveMinigamePanel;
		const isPanelOpen = !!(
			typeof document !== 'undefined' &&
			document.contains(panel) &&
			panel.classList &&
			panel.classList.contains('sr-panel--open') &&
			!panel.hidden &&
			panel.style.display !== 'none'
		);
		if (isPanelOpen) return true;
		window.lunActiveMinigamePanel = null;
	}
	if (typeof document !== 'undefined') {
		if (document.body && document.body.classList && document.body.classList.contains('sr-minigame-active')) {
			return true;
		}
		if (_spkmodMinigameDomCachedEl && _spkmodMinigameDomCachedEl.isConnected) {
			if (!_spkmodMinigameDomCachedEl.hidden && _spkmodMinigameDomCachedEl.style.display !== 'none') {
				return true;
			}
		}
		const nowMs = typeof performance !== 'undefined' ? performance.now() : Date.now();
		if (nowMs - _spkmodMinigameDomCacheMs >= 200) {
			_spkmodMinigameDomCacheMs = nowMs;
			const mgEl = document.querySelector('.sr-minigame, .sr-minigame-game, .sr-minigame-canvas, .sr-minigame-entry-dialog.sr-panel--open');
			_spkmodMinigameDomCachedEl = mgEl || null;
			_spkmodMinigameDomCacheVal = !!(mgEl && !mgEl.hidden && mgEl.style.display !== 'none');
		}
		if (_spkmodMinigameDomCacheVal) return true;
	}
	return false;
}
window.spkmodIsInMinigame = spkmodIsInMinigame;

function spkmodIsPlayerInCinemaSeats(playerPos, cachedInMinigame, cachedZone) {
	if (!playerPos) return false;
	const inMg = cachedInMinigame !== undefined ? cachedInMinigame : spkmodIsInMinigame();
	if (inMg) return false;
	const curZone = cachedZone !== undefined ? cachedZone : spkmodGetExactCinemaZone();
	const layout = spkmodGetCinemaZoneLayout(curZone);
	if (!layout) return false;
	if (layout.bounds) {
		return playerPos.x >= layout.bounds.minX && playerPos.x <= layout.bounds.maxX &&
			playerPos.z >= layout.bounds.minZ && playerPos.z <= layout.bounds.maxZ;
	}

	const corners = layout.corners;
	let inside = false;
	for (let i = 0, j = corners.length - 1; i < corners.length; j = i++) {
		const a = corners[i];
		const b = corners[j];
		const crossesRay = (a.z > playerPos.z) !== (b.z > playerPos.z);
		if (crossesRay && playerPos.x < (b.x - a.x) * (playerPos.z - a.z) / (b.z - a.z) + a.x) {
			inside = !inside;
		}

		const dx = b.x - a.x;
		const dz = b.z - a.z;
		const edgeLengthSquared = dx * dx + dz * dz;
		const projection = edgeLengthSquared
			? Math.max(0, Math.min(1, ((playerPos.x - a.x) * dx + (playerPos.z - a.z) * dz) / edgeLengthSquared))
			: 0;
		const nearestX = a.x + projection * dx;
		const nearestZ = a.z + projection * dz;
		if (Math.hypot(playerPos.x - nearestX, playerPos.z - nearestZ) <= SPKMOD_CINEMA_SEAT_EDGE_CUSHION) {
			return true;
		}
	}
	return inside;
}
window.spkmodIsPlayerInCinemaSeats = spkmodIsPlayerInCinemaSeats;

function spkmodSyncCinemaVolumeUI() {
	const cfg = window.spkmodCinemaConfig;
	if (!cfg) return;
	const isMuted = !!cfg.muted;
	const vol = typeof cfg.volume === 'number' ? cfg.volume : 80;

	// 1. Floating Pill / Dock Controls
	const muteBtn = document.getElementById("spkmod-cinema-mute-btn");
	if (muteBtn) {
		muteBtn.innerText = (isMuted || vol === 0) ? "🔇" : (vol > 50 ? "🔊" : "🔉");
		const titleText = isMuted
			? (typeof t === "function" ? t("cinemaUnmute", "Unmute") : "Unmute")
			: (typeof t === "function" ? t("cinemaMute", "Mute") : "Mute");
		muteBtn.title = titleText;
	}
	const volSlider = document.getElementById("spkmod-cinema-vol-slider");
	if (volSlider) {
		volSlider.value = String(vol);
		volSlider.style.opacity = isMuted ? "0.55" : "1";
	}
	const volLabel = document.getElementById("spkmod-cinema-vol-label");
	if (volLabel) {
		volLabel.innerText = isMuted ? "0%" : `${vol}%`;
	}

	// 2. Fullscreen Cinema Mode Top HUD Bar Controls
	const hudMuteBtn = document.getElementById("spkmod-cinema-hud-mute-btn");
	if (hudMuteBtn) {
		hudMuteBtn.innerText = (isMuted || vol === 0) ? "🔇" : (vol > 50 ? "🔊" : "🔉");
		hudMuteBtn.title = isMuted ? "Unmute" : "Mute";
	}
	const hudVolSlider = document.getElementById("spkmod-cinema-hud-vol-slider");
	if (hudVolSlider) {
		hudVolSlider.value = String(vol);
		hudVolSlider.style.opacity = isMuted ? "0.55" : "1";
	}
	const hudVolLabel = document.getElementById("spkmod-cinema-hud-vol-label");
	if (hudVolLabel) {
		hudVolLabel.innerText = isMuted ? "0%" : `${vol}%`;
	}

	// 3. Mod Settings Panel Controls
	const panelMuteBtn = document.getElementById("spkmod-cinema-panel-mute-btn");
	if (panelMuteBtn) {
		panelMuteBtn.innerText = (isMuted || vol === 0) ? "🔇" : (vol > 50 ? "🔊" : "🔉");
		panelMuteBtn.title = isMuted ? "Unmute" : "Mute";
	}
	if (window.lunPanelElements?.cinemaVolumeInput) {
		window.lunPanelElements.cinemaVolumeInput.value = String(vol);
	}

	// 4. Cinema Modal Controls
	if (spkmodCinemaModalEl) {
		const modalMute = spkmodCinemaModalEl.querySelector("#spkmod-cinema-modal-mute-btn");
		if (modalMute) {
			modalMute.innerText = (isMuted || vol === 0) ? "🔇" : (vol > 50 ? "🔊" : "🔉");
			modalMute.title = isMuted ? "Unmute" : "Mute";
		}
		const modalSlider = spkmodCinemaModalEl.querySelector("#spkmod-cinema-modal-vol-slider");
		if (modalSlider) {
			modalSlider.value = String(vol);
			modalSlider.style.opacity = isMuted ? "0.55" : "1";
		}
		const modalLabel = spkmodCinemaModalEl.querySelector("#spkmod-cinema-modal-vol-label");
		if (modalLabel) {
			modalLabel.innerText = isMuted ? "0%" : `${vol}%`;
		}
	}
}
window.spkmodSyncCinemaVolumeUI = spkmodSyncCinemaVolumeUI;

window.spkmodSetCinemaVolume = function(vol, isMuted) {
	if (typeof vol === 'number') {
		vol = Math.max(0, Math.min(100, Math.round(vol)));
		window.spkmodCinemaConfig.volume = vol;
		try { localStorage.setItem("spkmod-cinema-volume", String(vol)); } catch (_) {}
	}
	if (typeof isMuted === 'boolean') {
		window.spkmodCinemaConfig.muted = isMuted;
		try { localStorage.setItem("spkmod-cinema-muted", isMuted ? "true" : "false"); } catch (_) {}
	}

	const effectiveVol = window.spkmodCinemaConfig.muted ? 0 : window.spkmodCinemaConfig.volume;
	if (window.spkmodCinemaConfig.muted || effectiveVol === 0) {
		spkmodSendYtCommand('mute');
		spkmodSendYtCommand('setVolume', [0]);
		if (typeof window.spkmodSuppressGameBgm === 'function') {
			window.spkmodSuppressGameBgm(false, "cinema");
		}
	} else {
		spkmodSendYtCommand('unMute');
		spkmodSendYtCommand('setVolume', [effectiveVol]);
		if (spkmodCinemaInZone && !spkmodCinemaIsPaused && typeof window.spkmodSuppressGameBgm === 'function') {
			window.spkmodSuppressGameBgm(true, "cinema");
		}
	}
	spkmodCinemaLastVolume = effectiveVol;
	spkmodSyncCinemaVolumeUI();
};

window.spkmodToggleCinemaMute = function() {
	const newMuted = !window.spkmodCinemaConfig.muted;
	if (!newMuted && window.spkmodCinemaConfig.volume === 0) {
		window.spkmodCinemaConfig.volume = 50;
	}
	window.spkmodSetCinemaVolume(window.spkmodCinemaConfig.volume, newMuted);
};

// ============================================================================
// PLAYLIST VIEW & PLAYBACK TRANSPORT CONTROLS (PLAY, BACK, PAUSE, NEXT)
// ============================================================================

function spkmodFormatDuration(sec, isSong = false, isEnded = false, isStream = false) {
	if (isEnded) return "⚪ Stream Ended";
	if (typeof sec === 'number' && !isNaN(sec) && sec >= 0) {
		const totalSec = Math.floor(sec);
		const h = Math.floor(totalSec / 3600);
		const m = Math.floor((totalSec % 3600) / 60);
		const s = Math.floor(totalSec % 60);
		if (h > 0) {
			return `${h}:${m < 10 ? '0' : ''}${m}:${s < 10 ? '0' : ''}${s}`;
		}
		return `${m}:${s < 10 ? '0' : ''}${s}`;
	}
	if (isSong) return `🎵 ${getCinemaText("cinemaTabSongs")}`;
	if (isStream) return "🔴 LIVE";
	return "--:--";
}

function spkmodGetCinemaCurrentTrackIndex() {
	const currentList = (spkmodCinemaPlaylists[spkmodCinemaActiveTab] && spkmodCinemaPlaylists[spkmodCinemaActiveTab].length > 0)
		? spkmodCinemaPlaylists[spkmodCinemaActiveTab]
		: (spkmodCinemaLoadedPlaylist || []);
	if (!currentList || currentList.length === 0) return 0;
	if (spkmodCinemaCurrentVideo) {
		const idx = currentList.findIndex(t => t.id === spkmodCinemaCurrentVideo);
		if (idx >= 0) return idx;
	}
	if (spkmodCinemaManualTrackIndex !== null && spkmodCinemaManualTrackIndex >= 0 && spkmodCinemaManualTrackIndex < currentList.length) {
		return spkmodCinemaManualTrackIndex;
	}
	return 0;
}
window.spkmodGetCinemaCurrentTrackIndex = spkmodGetCinemaCurrentTrackIndex;

function spkmodPlayCinemaTrackIndex(index, startSec = 0, isManual = true) {
	try {
		if (window.spkmodCinemaAnniversaryLocked && isManual) {
			if (typeof chatLog === 'function') chatLog("🎬 Cinema is locked for the Anniversary broadcast!");
			return;
		}
		const currentList = (spkmodCinemaPlaylists[spkmodCinemaActiveTab] && spkmodCinemaPlaylists[spkmodCinemaActiveTab].length > 0)
			? spkmodCinemaPlaylists[spkmodCinemaActiveTab]
			: (spkmodCinemaLoadedPlaylist || []);
		if (!currentList || currentList.length === 0) return;
		const count = currentList.length;
		index = ((index % count) + count) % count;

		spkmodCinemaLoadedPlaylist = currentList;
		spkmodCinemaManualTrackIndex = isManual ? index : null;
		spkmodCinemaIsPaused = false;
		const track = currentList[index];
		if (!track) return;

		spkmodCinemaCurrentVideo = track.id;
		spkmodCinemaCurrentVideoStartTimeMs = Date.now() - (startSec * 1000);
		window.spkmodCinemaCurrentVideoTimeSec = startSec;
		window.spkmodCurrentCinemaTitle = track.title || "Monatium Cinema";

		// NEVER load or start playback in iframe if player is outside cinema seats!
		if (!spkmodCinemaInZone) {
			spkmodCinemaIsPaused = true;
			if (typeof spkmodUpdateCinemaPlaybackUI === "function") spkmodUpdateCinemaPlaybackUI();
			return;
		}

		if (spkmodIsDirectVideoUrl(track.url || track.id)) {
			const directUrl = spkmodIsDirectVideoUrl(track.id) ? track.id : track.url;
			const effectiveStart = (track.isStream || track.isLiveStream || track.duration === 0) ? 0 : startSec;
			spkmodPlayDirectVideo(directUrl, effectiveStart, spkmodCinemaRepeatMode === 'one');
		} else if (spkmodCinemaIframe) {
			spkmodSetCinemaPlayerMode(false);
			const isMuted = !!window.spkmodCinemaConfig?.muted;
			const loopParam = (spkmodCinemaRepeatMode === 'one') ? `&loop=1&playlist=${track.id}` : '';
			const effectiveStart = (track.isStream || track.isLiveStream || track.duration === 0) ? 0 : startSec;
			const ytUrl = track.isChannelLive
				? `https://www.youtube.com/embed/live_stream?channel=${track.channelId}&enablejsapi=1&autoplay=1&mute=${isMuted ? 1 : 0}&controls=1&modestbranding=1&rel=0&origin=${encodeURIComponent(location.origin)}`
				: `https://www.youtube.com/embed/${track.id}?enablejsapi=1&autoplay=1&mute=${isMuted ? 1 : 0}&controls=1&modestbranding=1&rel=0&start=${effectiveStart}&origin=${encodeURIComponent(location.origin)}${loopParam}`;
			spkmodCinemaYtReady = false;
			window.spkmodCinemaLastPlayerState = -1;
			spkmodCinemaIframe.src = ytUrl;
			spkmodCinemaIframe.onload = () => {
				try {
					spkmodCinemaIframe.contentWindow.postMessage(JSON.stringify({ event: 'listening' }), '*');
				} catch (_) {}
			};
			setTimeout(() => {
				if (!spkmodCinemaYtReady) {
					try {
						spkmodCinemaIframe?.contentWindow?.postMessage(JSON.stringify({ event: 'listening' }), '*');
					} catch (_) {}
				}
				spkmodSendYtCommand('getDuration');
			}, 500);
			setTimeout(() => { spkmodSendYtCommand('getDuration'); }, 1500);
			setTimeout(() => { spkmodSendYtCommand('getDuration'); }, 3000);
		}

		spkmodUpdateCinemaSpatialAudio();
		spkmodUpdateCinemaPlaybackUI();
	} catch (err) {
		console.error("[SpeakiMod+] Error playing cinema track at index:", index, err);
	}
}
window.spkmodPlayCinemaTrackIndex = spkmodPlayCinemaTrackIndex;

var spkmodCinemaLastAdvanceMs = 0;
function spkmodAdvanceCinemaTrack(reason = "ended") {
	if (!spkmodCinemaInZone) return; // Never advance or autoplay when player is outside cinema!

	const now = Date.now();
	if (now - spkmodCinemaLastAdvanceMs < 2000) return; // Prevent double trigger
	spkmodCinemaLastAdvanceMs = now;

	const list = (spkmodCinemaPlaylists[spkmodCinemaActiveTab] && spkmodCinemaPlaylists[spkmodCinemaActiveTab].length > 0)
		? spkmodCinemaPlaylists[spkmodCinemaActiveTab]
		: (spkmodCinemaLoadedPlaylist || []);
	if (!list || list.length === 0) return;

	const curIdx = spkmodGetCinemaCurrentTrackIndex();
	const curTrack = list[curIdx];
	if (curTrack && (curTrack.isLiveStream || (curTrack.isStream && curTrack.duration === 0))) {
		if (reason === "ended_event") {
			curTrack.isOffline = true;
			curTrack.isEnded = true;
			console.log(`[SpeakiMod+] Stream ${curTrack.title || curTrack.id} ended. Advancing...`);
		}
	}

	const isManual = spkmodCinemaManualTrackIndex !== null;

	if (!isManual) {
		console.log(`[SpeakiMod+] Synced cinema track ended (${reason}). Auto-tuning to broadcast schedule...`);
		const synced = spkmodGetCinemaSyncedTrack();
		if (synced && synced.track.id === curTrack?.id && (reason === "ended_event" || reason === "at_end_time")) {
			let nextIdx = (synced.trackIndex + 1) % list.length;
			if (spkmodCinemaActiveTab === 'movies') {
				for (let step = 1; step <= list.length; step++) {
					const candidateIdx = (synced.trackIndex + step) % list.length;
					if (!spkmodIsMovieExcludedFromLive(list[candidateIdx])) {
						nextIdx = candidateIdx;
						break;
					}
				}
			}
			spkmodPlayCinemaTrackIndex(nextIdx, 0, false);
		} else {
			spkmodSyncCinemaPlayback(false);
		}
		return;
	}

	// IN MANUAL PLAYLIST MODE: Advance sequentially
	let nextIdx = curIdx + 1;
	if (spkmodCinemaRepeatMode === 'one') {
		nextIdx = curIdx;
	} else if (spkmodCinemaRepeatMode === 'off') {
		if (curIdx >= list.length - 1) {
			spkmodCinemaIsPaused = true;
			if (typeof spkmodUpdateCinemaPlaybackUI === 'function') spkmodUpdateCinemaPlaybackUI();
			return;
		}
	}

	console.log(`[SpeakiMod+] Advancing manual cinema track (${reason}): #${curIdx + 1} -> #${((nextIdx % list.length) + list.length) % list.length + 1}`);
	spkmodPlayCinemaTrackIndex(nextIdx, 0, true);
	if (typeof spkmodRenderCinemaModalList === 'function' && spkmodIsCinemaModalOpen()) {
		spkmodRenderCinemaModalList();
	}
	if (typeof spkmodUpdateCinemaPlaybackUI === 'function') {
		spkmodUpdateCinemaPlaybackUI();
	}
}
window.spkmodAdvanceCinemaTrack = spkmodAdvanceCinemaTrack;

window.spkmodCinemaPlay = function() {
	if (!spkmodCinemaInZone) return;
	spkmodCinemaIsPaused = false;
	spkmodSendYtCommand('playVideo');
	if (spkmodCinemaInZone && !window.spkmodCinemaConfig?.muted && typeof window.spkmodSuppressGameBgm === 'function') {
		window.spkmodSuppressGameBgm(true, "cinema");
	}
	spkmodUpdateCinemaPlaybackUI();
};

window.spkmodCinemaPause = function() {
	spkmodCinemaIsPaused = true;
	spkmodSendYtCommand('pauseVideo');
	if (typeof window.spkmodSuppressGameBgm === 'function') {
		window.spkmodSuppressGameBgm(false, "cinema");
	}
	spkmodUpdateCinemaPlaybackUI();
};

window.spkmodCinemaTogglePlayPause = function() {
	if (!spkmodCinemaInZone) return;
	if (spkmodCinemaIsPaused) {
		window.spkmodCinemaPlay();
	} else {
		window.spkmodCinemaPause();
	}
};

window.spkmodCinemaPrev = function() {
	if (!spkmodCinemaInZone || window.spkmodCinemaAnniversaryLocked) return;
	const cur = spkmodGetCinemaCurrentTrackIndex();
	spkmodPlayCinemaTrackIndex(cur - 1, 0, true);
};

window.spkmodCinemaNext = function() {
	if (!spkmodCinemaInZone || window.spkmodCinemaAnniversaryLocked) return;
	const cur = spkmodGetCinemaCurrentTrackIndex();
	spkmodPlayCinemaTrackIndex(cur + 1, 0, true);
};

window.spkmodCinemaToggleRepeat = function() {
	if (spkmodCinemaRepeatMode === "all") spkmodCinemaRepeatMode = "one";
	else if (spkmodCinemaRepeatMode === "one") spkmodCinemaRepeatMode = "off";
	else spkmodCinemaRepeatMode = "all";
	window.spkmodCinemaRepeatMode = spkmodCinemaRepeatMode;
	try {
		if (window.localStorage) localStorage.setItem("spkmod-cinema-repeat", spkmodCinemaRepeatMode);
	} catch (_) {}
	spkmodUpdateCinemaPlaybackUI();
};

window.spkmodCinemaSyncSchedule = function() {
	if (window.spkmodCinemaAnniversaryLocked) return;
	spkmodCinemaManualTrackIndex = null;
	spkmodCinemaIsPaused = false;
	spkmodSyncCinemaPlayback(true);
	spkmodUpdateCinemaPlaybackUI();
};

// --- Monatium Cinema Thumbnail Preview Tooltip ---
let spkmodCinemaThumbPreview = null;
function ensureCinemaThumbPreview() {
	if (spkmodCinemaThumbPreview) return spkmodCinemaThumbPreview;
	spkmodCinemaThumbPreview = document.createElement("img");
	spkmodCinemaThumbPreview.id = "spkmod-cinema-thumb-preview";
	spkmodCinemaThumbPreview.style.cssText = "display: none; position: fixed; width: 380px; height: 214px; max-width: 92vw; max-height: 85vh; border-radius: 12px; box-shadow: 0 16px 40px rgba(0,0,0,0.9); border: 2px solid #e8b84b; background: #1a1424; object-fit: cover; z-index: 2147483647 !important; pointer-events: none; transition: opacity 0.15s ease-out;";
	document.body.appendChild(spkmodCinemaThumbPreview);

	window.addEventListener("scroll", hideCinemaThumbPreview, true);
	window.addEventListener("resize", hideCinemaThumbPreview, { passive: true });
	window.addEventListener("touchstart", hideCinemaThumbPreview, { passive: true, capture: true });
	return spkmodCinemaThumbPreview;
}

function positionCinemaThumbPreview(thumbEl) {
	if (!thumbEl || !spkmodCinemaThumbPreview) return;
	const rect = thumbEl.getBoundingClientRect();
	const prevW = 380;
	const prevH = 214;

	const modalRect = spkmodCinemaModalEl ? spkmodCinemaModalEl.getBoundingClientRect() : rect;

	let left, top;
	if (modalRect.left > prevW + 16) {
		left = modalRect.left - prevW - 10;
		top = Math.max(12, Math.min(rect.top - 20, window.innerHeight - prevH - 12));
	} else if (window.innerWidth - modalRect.right > prevW + 16) {
		left = modalRect.right + 10;
		top = Math.max(12, Math.min(rect.top - 20, window.innerHeight - prevH - 12));
	} else {
		left = Math.max(12, Math.min(rect.left + rect.width / 2 - prevW / 2, window.innerWidth - prevW - 12));
		top = rect.top - prevH - 10;
		if (top < 12) {
			top = rect.bottom + 10;
		}
		if (top + prevH > window.innerHeight - 12) {
			top = Math.max(12, window.innerHeight - prevH - 12);
		}
	}

	spkmodCinemaThumbPreview.style.left = Math.round(left) + "px";
	spkmodCinemaThumbPreview.style.top = Math.round(top) + "px";
}

function showCinemaThumbPreview(thumbEl) {
	if (!thumbEl) return;
	const preview = ensureCinemaThumbPreview();
	const src = thumbEl.src || "";
	if (!src) return;

	const hqSrc = src.replace('/mqdefault.jpg', '/hqdefault.jpg');
	preview.onerror = () => { preview.src = src; };
	preview.src = hqSrc;
	preview.style.display = "block";
	preview.style.opacity = "1";
	positionCinemaThumbPreview(thumbEl);
}

function hideCinemaThumbPreview() {
	if (spkmodCinemaThumbPreview) {
		spkmodCinemaThumbPreview.style.display = "none";
	}
}

function spkmodGetTrackThumbnail(track) {
	if (!track) return "";
	if (track.liveVideoId) return `https://i.ytimg.com/vi/${track.liveVideoId}/mqdefault.jpg`;
	if (track.id && !track.id.startsWith("live_") && track.id.length === 11) {
		return `https://i.ytimg.com/vi/${track.id}/mqdefault.jpg`;
	}
	return "data:image/svg+xml;utf8,%3Csvg%20xmlns=%27http://www.w3.org/2000/svg%27%20width=%2788%27%20height=%2760%27%20viewBox=%270%200%2088%2060%27%3E%3Crect%20width=%2788%27%20height=%2760%27%20fill=%27%231a1025%27/%3E%3Ccircle%20cx=%2726%27%20cy=%2730%27%20r=%276%27%20fill=%27%23ff3344%27/%3E%3Ctext%20x=%2738%27%20y=%2735%27%20fill=%27%23fff%27%20font-family=%27sans-serif%27%20font-size=%2713%27%20font-weight=%27bold%27%3ELIVE%3C/text%3E%3C/svg%3E";
}

function spkmodScrollCinemaActiveTrackIntoView(smooth = true) {
	if (!spkmodCinemaModalEl || !spkmodIsCinemaModalOpen()) return false;
	const listEl = spkmodCinemaModalEl.querySelector("#spkmod-cinema-modal-list");
	if (!listEl || (listEl.clientHeight || 0) <= 0) return false;

	const playlist = (spkmodCinemaPlaylists[spkmodCinemaActiveTab] && spkmodCinemaPlaylists[spkmodCinemaActiveTab].length > 0)
		? spkmodCinemaPlaylists[spkmodCinemaActiveTab]
		: (spkmodCinemaLoadedPlaylist || []);
	const curIdx = spkmodCinemaCurrentVideo ? playlist.findIndex(t => t.id === spkmodCinemaCurrentVideo) : -1;
	if (curIdx < 0 || !listEl.children[curIdx]) return false;

	const activeItem = listEl.children[curIdx];
	const viewH = listEl.clientHeight || 0;
	let itemTop = activeItem.offsetTop || 0;
	let itemH = activeItem.offsetHeight || 0;
	if (typeof listEl.getBoundingClientRect === 'function' && typeof activeItem.getBoundingClientRect === 'function') {
		const cRect = listEl.getBoundingClientRect();
		const iRect = activeItem.getBoundingClientRect();
		if (cRect && iRect && cRect.height > 0 && iRect.height > 0) {
			const layoutH = listEl.offsetHeight || viewH;
			const scaleY = (layoutH > 0) ? (cRect.height / layoutH) : 1;
			itemTop = ((iRect.top - cRect.top) / scaleY) + (listEl.scrollTop || 0);
			itemH = iRect.height / scaleY;
		}
	}
	const maxScroll = Math.max(0, (listEl.scrollHeight || 0) - viewH);
	const targetTop = Math.max(0, Math.min(maxScroll, Math.round(itemTop - (viewH - itemH) / 2)));
	if (typeof listEl.scrollTo === 'function') {
		listEl.scrollTo({ top: targetTop, behavior: smooth ? 'smooth' : 'auto' });
	} else {
		listEl.scrollTop = targetTop;
	}
	spkmodCinemaLastScrolledKey = `${spkmodCinemaActiveTab}:${curIdx}:${spkmodCinemaCurrentVideo || ''}`;
	return true;
}

function spkmodRenderCinemaModalList() {
	if (!spkmodCinemaModalEl) return;
	const listEl = spkmodCinemaModalEl.querySelector("#spkmod-cinema-modal-list");
	const countEl = spkmodCinemaModalEl.querySelector("#spkmod-cinema-modal-count-label");
	if (!listEl) return;

	const playlist = (spkmodCinemaPlaylists[spkmodCinemaActiveTab] && spkmodCinemaPlaylists[spkmodCinemaActiveTab].length > 0)
		? spkmodCinemaPlaylists[spkmodCinemaActiveTab]
		: (spkmodCinemaLoadedPlaylist || []);

	const tabLabel = (spkmodCinemaActiveTab === 'movies') ? getCinemaText('cinemaTabMovies') : getCinemaText('cinemaTabSongs');
	if (countEl) countEl.innerText = `${tabLabel} (${playlist.length})`;

	const curIdx = spkmodCinemaCurrentVideo ? playlist.findIndex(t => t.id === spkmodCinemaCurrentVideo) : -1;

	if (playlist.length === 0) {
		listEl.innerHTML = `<div style="text-align:center;padding:20px;color:#888;font-size:12px;">${getCinemaText("cinemaNoEntries", tabLabel)}</div>`;
		listEl.dataset.renderedKey = "";
		listEl.dataset.renderedTab = spkmodCinemaActiveTab;
		spkmodCinemaLastScrolledKey = "";
		return;
	}

	const renderedKey = `${spkmodCinemaActiveTab}_${playlist.length}_${playlist.map(t => `${t.id}\x1f${t.title || ''}\x1f${t.author || ''}\x1f${t.liveVideoId || ''}`).join('\x1e')}`;
	const scrollKey = (curIdx >= 0) ? `${spkmodCinemaActiveTab}:${curIdx}:${spkmodCinemaCurrentVideo || ''}` : "";

	// If list items already exist and match current playlist, update highlight IN-PLACE without destroying elements
	if (listEl.dataset.renderedKey === renderedKey && listEl.children.length === playlist.length) {
		for (let i = 0; i < listEl.children.length; i++) {
			const item = listEl.children[i];
			const isActive = (i === curIdx);
			item.style.background = isActive ? 'rgba(232, 184, 75, 0.18)' : 'rgba(255, 255, 255, 0.04)';
			item.style.borderColor = isActive ? '#e8b84b' : 'rgba(255, 255, 255, 0.08)';
			item.dataset.active = isActive ? 'true' : 'false';

			const numSpan = item.querySelector(".spkmod-cinema-num");
			if (numSpan) numSpan.style.color = isActive ? '#e8b84b' : '#888';

			const titleSpan = item.querySelector(".spkmod-cinema-title");
			if (titleSpan) {
				titleSpan.style.fontWeight = isActive ? '700' : '600';
				titleSpan.style.color = isActive ? '#ffc94a' : '#fff';
			}

			const durRow = item.querySelector(".spkmod-cinema-dur-row");
			if (durRow) {
				durRow.style.color = isActive ? '#e8b84b' : '#7c6894';
				const durSpan = durRow.querySelector("span:first-child");
				if (durSpan) {
					durSpan.innerText = spkmodFormatDuration(playlist[i].duration, spkmodCinemaActiveTab === 'songs', playlist[i].isOffline || playlist[i].isEnded, playlist[i].isStream || playlist[i].isLiveStream);
				}
			}

			const badge = item.querySelector(".spkmod-cinema-badge");
			if (badge) badge.style.display = isActive ? 'inline-block' : 'none';
		}
		if (scrollKey && spkmodCinemaLastScrolledKey !== scrollKey) {
			spkmodScrollCinemaActiveTrackIntoView(spkmodCinemaLastScrolledKey !== "");
		}
		return;
	}

	// Full re-render when tab or playlist contents change
	const prevTab = listEl.dataset.renderedTab || "";
	const prevScrollTop = listEl.scrollTop || 0;
	listEl.dataset.renderedKey = renderedKey;
	listEl.dataset.renderedTab = spkmodCinemaActiveTab;
	listEl.innerHTML = "";

	playlist.forEach((track, i) => {
		const isActive = (i === curIdx);
		const item = document.createElement("div");
		item.className = "spkmod-cinema-list-item";
		item.setAttribute("data-no-drag", "true");
		item.dataset.active = isActive ? 'true' : 'false';
		item.style.cssText = `display:flex;align-items:center;gap:8px;padding:6px 9px;border-radius:8px;cursor:pointer;user-select:none;-webkit-user-select:none;transition:background 0.12s, border-color 0.12s;background:${isActive ? 'rgba(232, 184, 75, 0.18)' : 'rgba(255, 255, 255, 0.04)'};border:1.5px solid ${isActive ? '#e8b84b' : 'rgba(255, 255, 255, 0.08)'};pointer-events:auto;`;

		item.onmouseenter = () => {
			if (item.dataset.active !== 'true') item.style.background = "rgba(232, 184, 75, 0.1)";
		};
		item.onmouseleave = () => {
			if (item.dataset.active !== 'true') item.style.background = "rgba(255, 255, 255, 0.04)";
			hideCinemaThumbPreview();
		};

		item.onpointerdown = e => e.stopPropagation();
		item.onmousedown = e => e.stopPropagation();
		item.onclick = e => {
			e.preventDefault();
			e.stopPropagation();
			hideCinemaThumbPreview();
			if (window.spkmodCinemaAnniversaryLocked) {
				if (typeof chatLog === 'function') chatLog("🎬 Cinema is locked for the Anniversary broadcast!");
				return;
			}
			spkmodPlayCinemaTrackIndex(i);
		};

		const dur = spkmodFormatDuration(track.duration, spkmodCinemaActiveTab === 'songs', track.isOffline || track.isEnded, track.isStream || track.isLiveStream);
		item.innerHTML = `
			<span class="spkmod-cinema-num" style="font-size:11px;font-weight:700;color:${isActive ? '#e8b84b' : '#888'};min-width:18px;pointer-events:none;">#${i + 1}</span>
			<img class="spkmod-cinema-row-thumb" src="${spkmodGetTrackThumbnail(track)}" style="width:44px;height:30px;border-radius:4px;object-fit:cover;border:1px solid rgba(232,184,75,0.3);flex-shrink:0;background:#0d0a14;cursor:pointer;pointer-events:auto;transition:transform 0.12s ease;">
			<div style="flex:1;min-width:0;display:flex;flex-direction:column;gap:2px;pointer-events:none;">
				<div style="display:flex;align-items:center;justify-content:space-between;gap:6px;">
					<span class="spkmod-cinema-title" style="font-size:12px;font-weight:${isActive ? '700' : '600'};color:${isActive ? '#ffc94a' : '#fff'};overflow:hidden;text-overflow:ellipsis;white-space:nowrap;flex:1;">
						${track.title || "Untitled Video"}
					</span>
					${track.author ? `<span style="font-size:10px;color:#baa7d1;opacity:0.9;white-space:nowrap;max-width:110px;overflow:hidden;text-overflow:ellipsis;flex-shrink:0;">${track.author}</span>` : ''}
				</div>
				<div class="spkmod-cinema-dur-row" style="font-size:10px;color:${isActive ? '#e8b84b' : '#7c6894'};display:flex;align-items:center;gap:6px;">
					<span>${dur}</span>
					<span class="spkmod-cinema-badge" style="display:${isActive ? 'inline-block' : 'none'};background:#e8b84b;color:#120e1a;font-size:9px;font-weight:800;padding:1px 4px;border-radius:3px;">▶ ${getCinemaText("cinemaPlayingBadge")}</span>
				</div>
			</div>
		`;

		const rowThumb = item.querySelector(".spkmod-cinema-row-thumb");
		if (rowThumb) {
			rowThumb.addEventListener("mouseenter", (e) => {
				e.stopPropagation();
				showCinemaThumbPreview(rowThumb);
			});
			rowThumb.addEventListener("mouseleave", (e) => {
				e.stopPropagation();
				hideCinemaThumbPreview();
			});
		}

		listEl.appendChild(item);
	});

	if (scrollKey && spkmodCinemaLastScrolledKey !== scrollKey) {
		spkmodScrollCinemaActiveTrackIntoView(prevTab === spkmodCinemaActiveTab && spkmodCinemaLastScrolledKey !== "");
	} else if (prevTab === spkmodCinemaActiveTab) {
		listEl.scrollTop = prevScrollTop;
	} else {
		listEl.scrollTop = 0;
		spkmodCinemaLastScrolledKey = "";
	}
}

function spkmodUpdateCinemaTimeDisplay() {
	const list = (spkmodCinemaPlaylists[spkmodCinemaActiveTab] && spkmodCinemaPlaylists[spkmodCinemaActiveTab].length > 0)
		? spkmodCinemaPlaylists[spkmodCinemaActiveTab]
		: (spkmodCinemaLoadedPlaylist || []);
	const curIdx = spkmodGetCinemaCurrentTrackIndex();
	const track = list[curIdx];
	if (!track) return;

	let curSec = 0;
	if (spkmodCinemaIsPaused) {
		curSec = Math.floor(window.spkmodCinemaCurrentVideoTimeSec || 0);
	} else if (spkmodCinemaCurrentVideoStartTimeMs > 0) {
		curSec = Math.max(0, Math.floor((Date.now() - spkmodCinemaCurrentVideoStartTimeMs) / 1000));
	} else if (window.spkmodCinemaCurrentVideoTimeSec !== undefined && window.spkmodCinemaCurrentVideoTimeSec > 0) {
		curSec = Math.floor(window.spkmodCinemaCurrentVideoTimeSec);
	}

	const totalDur = (track.duration && track.duration > 0) ? track.duration : (track.baseDuration || 0);
	if (totalDur > 0 && curSec > totalDur) {
		curSec = totalDur;
	}

	const isStream = track.isStream || track.isLiveStream || track.duration === 0;
	const durStr = spkmodFormatDuration(totalDur, spkmodCinemaActiveTab === 'songs', track.isOffline || track.isEnded, isStream);
	const timeText = isStream
		? "🔴 LIVE"
		: `${spkmodFormatDuration(curSec)} / ${durStr}`;

	// 1. Update Cinema Modal subtitle
	if (spkmodCinemaModalEl && !spkmodCinemaModalEl.classList.contains("hidden")) {
		const subEl = spkmodCinemaModalEl.querySelector("#spkmod-cinema-modal-sub");
		if (subEl) {
			const mode = (spkmodCinemaManualTrackIndex === null) ? `🔴 ${getCinemaText("cinemaModeSynced")}` : getCinemaText("cinemaModeManual");
			subEl.innerText = getCinemaText("cinemaTrackSub", curIdx + 1, list.length, timeText, mode);
		}
		// Update active row duration in playlist drawer
		const listEl = spkmodCinemaModalEl.querySelector("#spkmod-cinema-modal-list");
		if (listEl && listEl.children[curIdx]) {
			const activeItem = listEl.children[curIdx];
			const durSpan = activeItem.querySelector(".spkmod-cinema-dur-row span:first-child");
			if (durSpan) {
				durSpan.innerText = isStream ? "🔴 LIVE" : `${spkmodFormatDuration(curSec)} / ${durStr}`;
			}
		}
	}

	// 2. Update Top HUD Bar
	const hudTime = document.getElementById("spkmod-cinema-hud-time");
	if (hudTime) {
		hudTime.innerText = `(${timeText})`;
	}

	// 3. Update Bottom Floating Dock
	const dockTime = document.getElementById("spkmod-cinema-dock-time");
	if (dockTime) {
		dockTime.innerText = isStream ? "🔴 LIVE" : `(${spkmodFormatDuration(curSec)} / ${durStr})`;
	}
}
window.spkmodUpdateCinemaTimeDisplay = spkmodUpdateCinemaTimeDisplay;

function spkmodUpdateCinemaPlaybackUI() {
	const curIdx = spkmodGetCinemaCurrentTrackIndex();
	const playlist = (spkmodCinemaPlaylists[spkmodCinemaActiveTab] && spkmodCinemaPlaylists[spkmodCinemaActiveTab].length > 0)
		? spkmodCinemaPlaylists[spkmodCinemaActiveTab]
		: (spkmodCinemaLoadedPlaylist || []);
	const track = playlist[curIdx] || { id: "wn069Hag470", title: "speaki cuayo for an hour!", author: "", duration: 999 };

	window.spkmodCurrentCinemaTitle = track.title || "Monatium Cinema";

	const repText = (spkmodCinemaRepeatMode === "one")
		? getCinemaText("cinemaRepeatOne")
		: (spkmodCinemaRepeatMode === "all" ? getCinemaText("cinemaRepeatAll") : getCinemaText("cinemaRepeatOff"));

	// 1. Update Cinema Modal
	if (spkmodCinemaModalEl) {
		const thumb = spkmodCinemaModalEl.querySelector("#spkmod-cinema-modal-thumb");
		if (thumb) {
			thumb.src = spkmodGetTrackThumbnail(track);
			if (spkmodCinemaThumbPreview && spkmodCinemaThumbPreview.style.display === "block") {
				showCinemaThumbPreview(thumb);
			}
		}
		const titleEl = spkmodCinemaModalEl.querySelector("#spkmod-cinema-modal-title");
		if (titleEl) titleEl.innerText = track.title || "Monatium Cinema";
		const authorEl = spkmodCinemaModalEl.querySelector("#spkmod-cinema-modal-author");
		if (authorEl) {
			authorEl.innerText = track.author || "";
			authorEl.style.display = track.author ? "block" : "none";
		}
		spkmodUpdateCinemaTimeDisplay();
		const syncBtn = spkmodCinemaModalEl.querySelector("#spkmod-cinema-modal-sync-btn");
		if (syncBtn) {
			if (window.spkmodCinemaAnniversaryLocked) {
				syncBtn.style.background = "#4a1212";
				syncBtn.style.color = "#ff9e9e";
				syncBtn.style.borderColor = "#ff4444";
				syncBtn.style.fontWeight = "800";
				syncBtn.style.boxShadow = "0 0 10px rgba(255, 68, 68, 0.4)";
				syncBtn.style.cursor = "not-allowed";
				syncBtn.title = "🔒 Locked for Anniversary Broadcast";
				const syncSpan = syncBtn.querySelector("#spkmod-cinema-sync-label");
				if (syncSpan) {
					syncSpan.innerText = "🔒 Locked";
					syncSpan.style.color = "#ff9e9e";
				}
			} else {
				const isSynced = (spkmodCinemaManualTrackIndex === null);
				syncBtn.style.background = isSynced ? "linear-gradient(135deg, #e53935 0%, #c62828 100%)" : "#261c33";
				syncBtn.style.color = isSynced ? "#ffffff" : "#f5e6b3";
				syncBtn.style.borderColor = isSynced ? "#ff7b7b" : "rgba(232, 184, 75, 0.35)";
				syncBtn.style.fontWeight = isSynced ? "800" : "600";
				syncBtn.style.boxShadow = isSynced ? "0 0 10px rgba(229, 57, 53, 0.55)" : "none";
				syncBtn.style.cursor = "pointer";
				syncBtn.title = getCinemaText("cinemaSyncSchedule");
				const syncSpan = syncBtn.querySelector("#spkmod-cinema-sync-label");
				if (syncSpan) {
					syncSpan.innerText = getCinemaText("cinemaSyncSchedule");
					syncSpan.style.color = isSynced ? "#ffffff" : "#f5e6b3";
				}
			}
		}
		const playBtn = spkmodCinemaModalEl.querySelector("#spkmod-cinema-ctrl-play");
		const pauseBtn = spkmodCinemaModalEl.querySelector("#spkmod-cinema-ctrl-pause");
		if (playBtn && pauseBtn) {
			if (spkmodCinemaIsPaused) {
				playBtn.style.background = "#e8b84b";
				playBtn.style.color = "#120e1a";
				playBtn.style.borderColor = "#e8b84b";
				pauseBtn.style.background = "#3e3052";
				pauseBtn.style.color = "#ffdf79";
				pauseBtn.style.borderColor = "#7c6894";
			} else {
				playBtn.style.background = "#3e3052";
				playBtn.style.color = "#ffdf79";
				playBtn.style.borderColor = "#7c6894";
				pauseBtn.style.background = "#e8b84b";
				pauseBtn.style.color = "#120e1a";
				pauseBtn.style.borderColor = "#e8b84b";
			}
		}
		const modalRepeat = spkmodCinemaModalEl.querySelector("#spkmod-cinema-ctrl-repeat");
		if (modalRepeat) {
			modalRepeat.innerText = (spkmodCinemaRepeatMode === "one" ? "🔂" : "🔁");
			modalRepeat.style.background = (spkmodCinemaRepeatMode !== "off" ? "#e8b84b" : "#3e3052");
			modalRepeat.style.color = (spkmodCinemaRepeatMode !== "off" ? "#120e1a" : "#ffdf79");
			modalRepeat.style.borderColor = (spkmodCinemaRepeatMode !== "off" ? "#e8b84b" : "#7c6894");
			modalRepeat.title = repText;
		}
		spkmodRenderCinemaModalList();
	}

	// 2. Update Fullscreen HUD Bar
	const hudTitle = document.getElementById("spkmod-cinema-hud-title");
	if (hudTitle) {
		if (track.author) {
			hudTitle.innerHTML = `${track.title} <span style="font-weight:normal;color:#baa7d1;font-size:11px;">(${track.author})</span>`;
		} else {
			hudTitle.innerText = track.title || "Monatium Cinema";
		}
	}
	const hudPlayBtn = document.getElementById("spkmod-cinema-hud-play-btn");
	if (hudPlayBtn) hudPlayBtn.innerText = spkmodCinemaIsPaused ? "▶️" : "⏸️";
	const hudRepeatBtn = document.getElementById("spkmod-cinema-hud-repeat-btn");
	if (hudRepeatBtn) {
		hudRepeatBtn.innerText = (spkmodCinemaRepeatMode === "one" ? "🔂" : "🔁");
		hudRepeatBtn.style.color = (spkmodCinemaRepeatMode !== "off" ? "#ffc94a" : "#7c6894");
		hudRepeatBtn.title = repText;
	}

	// 3. Update Floating Dock
	const dockPlayBtn = document.getElementById("spkmod-cinema-dock-play-btn");
	if (dockPlayBtn) dockPlayBtn.innerText = spkmodCinemaIsPaused ? "▶️" : "⏸️";
	const dockRepeatBtn = document.getElementById("spkmod-cinema-dock-repeat-btn");
	if (dockRepeatBtn) {
		dockRepeatBtn.innerText = (spkmodCinemaRepeatMode === "one" ? "🔂" : "🔁");
		dockRepeatBtn.style.color = (spkmodCinemaRepeatMode !== "off" ? "#e8b84b" : "#66557a");
		dockRepeatBtn.title = repText;
	}

	if (typeof spkmodSyncCinemaVolumeUI === "function") {
		spkmodSyncCinemaVolumeUI();
	}
	if (typeof spkmodSyncCinemaOcclusionUI === "function") {
		spkmodSyncCinemaOcclusionUI();
	}
}
window.spkmodUpdateCinemaPlaybackUI = spkmodUpdateCinemaPlaybackUI;

function spkmodBuildCinemaModal() {
	if (spkmodCinemaModalEl) return spkmodCinemaModalEl;

	let initLeft = Math.max(10, Math.round(window.innerWidth / 2 - 190));
	let initTop = Math.max(10, Math.round(window.innerHeight / 2 - 240));
	try {
		const raw = localStorage.getItem("spkmod-pos-spkmod-cinema-modal");
		if (raw) {
			const p = JSON.parse(raw);
			const l = parseFloat(p.left);
			const t = parseFloat(p.top);
			if (!isNaN(l) && !isNaN(t)) {
				initLeft = Math.min(Math.max(10, l), window.innerWidth - 80);
				initTop = Math.min(Math.max(10, t), window.innerHeight - 80);
			}
		}
	} catch (_) {}

	const modal = document.createElement("div");
	modal.id = "spkmod-cinema-modal";
	modal.className = "spkmod-panel hidden";
	modal.style.cssText = `position: fixed; left: ${initLeft}px; top: ${initTop}px; width: 380px; max-width: 95vw; max-height: 85vh; background: linear-gradient(180deg, #251b33 0%, #15101f 100%); border: 2px solid #e8b84b; border-radius: 16px; box-shadow: 0 12px 36px rgba(0,0,0,0.75), inset 0 1px 0 rgba(255,255,255,0.12); font-family: Pretendard, system-ui, -apple-system, sans-serif; color: #fff; z-index: 2147483600; padding: 14px 16px; box-sizing: border-box; user-select: none; display: flex; flex-direction: column; gap: 10px; overflow: hidden;`;

	const isMuted = !!window.spkmodCinemaConfig?.muted;
	const vol = window.spkmodCinemaConfig?.volume ?? 80;

	modal.innerHTML = `
		<style>
			#spkmod-cinema-modal button:hover { filter: brightness(1.18); }
		</style>
		<div id="spkmod-cinema-modal-header" style="display:flex;justify-content:space-between;align-items:center;cursor:move;border-bottom:1px solid rgba(232,184,75,0.3);padding-bottom:8px;">
			<div style="display:flex;align-items:center;gap:6px;font-weight:700;font-size:14px;color:#ffc94a;">
				<span style="font-size:16px;">🎬</span> <span id="spkmod-cinema-modal-header-title">${getCinemaText("cinemaPlaylistTitle")}</span>
			</div>
			<div style="display:flex;align-items:center;gap:5px;">
				<button id="spkmod-cinema-modal-sync-btn" title="${getCinemaText("cinemaSyncSchedule")}" style="background:${spkmodCinemaManualTrackIndex === null ? 'linear-gradient(135deg, #e53935 0%, #c62828 100%)' : '#261c33'};color:${spkmodCinemaManualTrackIndex === null ? '#ffffff' : '#f5e6b3'};border:1.5px solid ${spkmodCinemaManualTrackIndex === null ? '#ff7b7b' : 'rgba(232, 184, 75, 0.35)'};border-radius:6px;cursor:pointer;padding:2px 8px;font-size:11px;font-weight:${spkmodCinemaManualTrackIndex === null ? '800' : '600'};box-shadow:${spkmodCinemaManualTrackIndex === null ? '0 0 10px rgba(229, 57, 53, 0.55)' : 'none'};transition:all 0.15s ease;">🔴 <span id="spkmod-cinema-sync-label" style="color:inherit;">${getCinemaText("cinemaSyncSchedule")}</span></button>
				<button id="spkmod-cinema-modal-occlusion-btn" title="${getCinemaText("cinemaOcclusionToggle")}" style="background:${spkmodCinemaConfig.occlusion ? '#4a3b68' : '#261c33'};color:${spkmodCinemaConfig.occlusion ? '#ffdf79' : '#887c9e'};border:1px solid ${spkmodCinemaConfig.occlusion ? '#e8b84b' : '#7c6894'};border-radius:6px;cursor:pointer;padding:2px 6px;font-size:11px;transition:all 0.15s ease;">👥</button>
				<button id="spkmod-cinema-modal-reload-btn" title="${getCinemaText("cinemaReloadPlaylist")}" style="background:#3e3052;color:#ffdf79;border:1px solid #7c6894;border-radius:6px;cursor:pointer;padding:2px 6px;font-size:11px;transition:all 0.15s ease;">🔄</button>
				<button id="spkmod-cinema-modal-close-btn" title="Close" style="background:transparent;border:none;color:#aaa;cursor:pointer;font-size:16px;line-height:1;padding:0 3px;">✕</button>
			</div>
		</div>

		<div id="spkmod-cinema-modal-tabs" style="display:flex;gap:6px;align-items:center;flex-shrink:0;">
			<button id="spkmod-cinema-tab-movies" style="flex:1;padding:6px 10px;font-size:12px;font-weight:${spkmodCinemaActiveTab === 'movies' ? '800' : '700'};border-radius:8px;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:5px;border:1.5px solid ${spkmodCinemaActiveTab === 'movies' ? '#ffe28a' : 'rgba(232, 184, 75, 0.35)'};background:${spkmodCinemaActiveTab === 'movies' ? 'linear-gradient(135deg, #ffd56b 0%, #e8b84b 100%)' : '#261c33'};color:${spkmodCinemaActiveTab === 'movies' ? '#120e1a' : '#f5e6b3'};box-shadow:${spkmodCinemaActiveTab === 'movies' ? '0 2px 8px rgba(232, 184, 75, 0.45)' : 'none'};transition:all 0.15s ease;">
				🎬 <span id="spkmod-cinema-tab-movies-label" style="color:inherit;">${getCinemaText("cinemaTabMovies")}</span>
			</button>
			<button id="spkmod-cinema-tab-songs" style="flex:1;padding:6px 10px;font-size:12px;font-weight:${spkmodCinemaActiveTab === 'songs' ? '800' : '700'};border-radius:8px;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:5px;border:1.5px solid ${spkmodCinemaActiveTab === 'songs' ? '#ffe28a' : 'rgba(232, 184, 75, 0.35)'};background:${spkmodCinemaActiveTab === 'songs' ? 'linear-gradient(135deg, #ffd56b 0%, #e8b84b 100%)' : '#261c33'};color:${spkmodCinemaActiveTab === 'songs' ? '#120e1a' : '#f5e6b3'};box-shadow:${spkmodCinemaActiveTab === 'songs' ? '0 2px 8px rgba(232, 184, 75, 0.45)' : 'none'};transition:all 0.15s ease;">
				🎵 <span id="spkmod-cinema-tab-songs-label" style="color:inherit;">${getCinemaText("cinemaTabSongs")}</span>
			</button>
		</div>

		<div id="spkmod-cinema-modal-now-card" style="display:flex;align-items:center;gap:10px;background:rgba(0,0,0,0.38);padding:9px 11px;border-radius:10px;border:1px solid rgba(232,184,75,0.25);cursor:move;flex-shrink:0;">
			<img id="spkmod-cinema-modal-thumb" src="" style="width:58px;height:42px;border-radius:6px;object-fit:cover;border:1px solid rgba(232,184,75,0.4);background:#100d16;flex-shrink:0;cursor:pointer;pointer-events:auto;transition:transform 0.12s ease;">
			<div style="flex:1;min-width:0;display:flex;flex-direction:column;gap:3px;justify-content:center;">
				<div id="spkmod-cinema-modal-title" style="font-size:13px;font-weight:700;color:#fff;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;line-height:1.2;">-</div>
				<div id="spkmod-cinema-modal-author" style="font-size:11px;color:#baa7d1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;display:none;"></div>
				<div id="spkmod-cinema-modal-sub" style="font-size:11px;color:#e8b84b;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">-</div>
			</div>
		</div>

		<div id="spkmod-cinema-modal-controls" style="display:flex;align-items:center;justify-content:space-between;background:rgba(0,0,0,0.25);padding:6px 10px;border-radius:10px;border:1px solid rgba(255,255,255,0.06);flex-shrink:0;">
			<div style="display:flex;align-items:center;gap:6px;">
				<button id="spkmod-cinema-ctrl-prev" title="${getCinemaText("cinemaPrev")}" style="background:#3e3052;color:#ffdf79;border:1px solid #7c6894;border-radius:6px;cursor:pointer;padding:4px 9px;font-size:13px;transition:all 0.15s ease;">⏮️</button>
				<button id="spkmod-cinema-ctrl-play" title="${getCinemaText("cinemaPlay")}" style="background:#e8b84b;color:#120e1a;border:1.5px solid #e8b84b;border-radius:6px;cursor:pointer;padding:4px 10px;font-size:13px;font-weight:bold;transition:all 0.15s ease;">▶️</button>
				<button id="spkmod-cinema-ctrl-pause" title="${getCinemaText("cinemaPause")}" style="background:#3e3052;color:#ffdf79;border:1px solid #7c6894;border-radius:6px;cursor:pointer;padding:4px 10px;font-size:13px;font-weight:bold;transition:all 0.15s ease;">⏸️</button>
				<button id="spkmod-cinema-ctrl-next" title="${getCinemaText("cinemaNext")}" style="background:#3e3052;color:#ffdf79;border:1px solid #7c6894;border-radius:6px;cursor:pointer;padding:4px 9px;font-size:13px;transition:all 0.15s ease;">⏭️</button>
				<button id="spkmod-cinema-ctrl-repeat" title="${(spkmodCinemaRepeatMode === "one") ? getCinemaText("cinemaRepeatOne") : (spkmodCinemaRepeatMode === "all" ? getCinemaText("cinemaRepeatAll") : getCinemaText("cinemaRepeatOff"))}" style="background:#3e3052;color:#ffdf79;border:1px solid #7c6894;border-radius:6px;cursor:pointer;padding:4px 9px;font-size:13px;transition:all 0.15s ease;">🔁</button>
			</div>
			<div style="display:flex;align-items:center;gap:6px;">
				<button id="spkmod-cinema-modal-mute-btn" title="${isMuted ? getCinemaText("cinemaUnmute") : getCinemaText("cinemaMute")}" style="background:none;border:none;color:#e8b84b;font-size:15px;cursor:pointer;padding:2px 3px;">${isMuted || vol === 0 ? "🔇" : "🔊"}</button>
				<input id="spkmod-cinema-modal-vol-slider" type="range" min="0" max="100" value="${vol}" style="width:65px;height:5px;accent-color:#e8b84b;cursor:pointer;">
				<span id="spkmod-cinema-modal-vol-label" style="font-size:11px;font-weight:bold;color:#e8b84b;min-width:26px;text-align:right;">${isMuted ? "0%" : vol + "%"}</span>
			</div>
		</div>

		<div style="display:flex;justify-content:space-between;align-items:center;padding:0 2px;font-size:11px;color:#aaa;">
			<span id="spkmod-cinema-modal-count-label">Videos (${spkmodCinemaLoadedPlaylist.length})</span>
			<span id="spkmod-cinema-modal-hint-label" style="font-size:10px;color:#7c6894;">${getCinemaText("cinemaClickToPlay")}</span>
		</div>

		<div id="spkmod-cinema-modal-list" style="flex:1;min-height:160px;max-height:260px;overflow-y:auto;display:flex;flex-direction:column;gap:6px;padding-right:4px;">
		</div>
	`;

	document.body.appendChild(modal);
	spkmodCinemaModalEl = modal;
	if (typeof lunHudElements !== "undefined") {
		lunHudElements.cinemaModal = modal;
	}

	const header = modal.querySelector("#spkmod-cinema-modal-header");
	const nowCard = modal.querySelector("#spkmod-cinema-modal-now-card");
	const listEl = modal.querySelector("#spkmod-cinema-modal-list");
	if (listEl) {
		listEl.setAttribute("data-no-drag", "true");
		listEl.onpointerdown = e => e.stopPropagation();
		listEl.onmousedown = e => e.stopPropagation();
		listEl.addEventListener("wheel", e => e.stopPropagation(), { passive: true });
		listEl.addEventListener("touchmove", e => e.stopPropagation(), { passive: true });
		listEl.addEventListener("scroll", hideCinemaThumbPreview, { passive: true });
	}

	const scrollDelta = (e) => (e.deltaMode === 1 ? e.deltaY * 33 : (e.deltaMode === 2 ? e.deltaY * window.innerHeight : e.deltaY));
	modal.addEventListener("wheel", e => {
		e.stopPropagation();
		if (listEl && e.target !== listEl && !listEl.contains(e.target)) {
			listEl.scrollTop += scrollDelta(e);
		}
	}, { passive: true });
	modal.addEventListener("touchmove", e => e.stopPropagation(), { passive: true });
	modal.addEventListener("mouseenter", () => {
		if (document.pointerLockElement) {
			try { document.exitPointerLock(); } catch (_) {}
		}
	});

	modal.addEventListener("pointerdown", e => {
		if (header && nowCard && !header.contains(e.target) && !nowCard.contains(e.target)) {
			e.stopPropagation();
		}
	});
	modal.addEventListener("mousedown", e => {
		if (header && nowCard && !header.contains(e.target) && !nowCard.contains(e.target)) {
			e.stopPropagation();
		}
	});

	if (typeof makeDraggable === "function") {
		makeDraggable(modal, [header, nowCard]);
	}

	modal.querySelector("#spkmod-cinema-modal-close-btn").onclick = () => window.spkmodToggleCinemaModal(false);
	modal.querySelector("#spkmod-cinema-tab-movies").onclick = () => spkmodSwitchCinemaTab("movies");
	modal.querySelector("#spkmod-cinema-tab-songs").onclick = () => spkmodSwitchCinemaTab("songs");
	modal.querySelector("#spkmod-cinema-ctrl-prev").onclick = () => window.spkmodCinemaPrev();
	modal.querySelector("#spkmod-cinema-ctrl-play").onclick = () => window.spkmodCinemaPlay();
	modal.querySelector("#spkmod-cinema-ctrl-pause").onclick = () => window.spkmodCinemaPause();
	modal.querySelector("#spkmod-cinema-ctrl-next").onclick = () => window.spkmodCinemaNext();
	modal.querySelector("#spkmod-cinema-ctrl-repeat").onclick = () => window.spkmodCinemaToggleRepeat();
	modal.querySelector("#spkmod-cinema-modal-sync-btn").onclick = () => window.spkmodCinemaSyncSchedule();
	const occBtn = modal.querySelector("#spkmod-cinema-modal-occlusion-btn");
	if (occBtn) occBtn.onclick = () => window.spkmodToggleCinemaOcclusion();
	modal.querySelector("#spkmod-cinema-modal-mute-btn").onclick = () => window.spkmodToggleCinemaMute();

	const volSlider = modal.querySelector("#spkmod-cinema-modal-vol-slider");
	volSlider.oninput = e => {
		const val = parseInt(e.target.value, 10) || 0;
		window.spkmodSetCinemaVolume(val, val === 0 ? true : false);
	};

	const reloadBtn = modal.querySelector("#spkmod-cinema-modal-reload-btn");
	if (reloadBtn) {
		reloadBtn.onclick = async () => {
			if (reloadBtn.dataset.loading === '1') return;
			reloadBtn.dataset.loading = '1';
			reloadBtn.style.opacity = '0.5';
			try {
				await Promise.all([spkmodLoadMoviesPlaylist(), spkmodLoadSongsPlaylist(true)]);
				spkmodRenderCinemaModalList();
				spkmodUpdateCinemaPlaybackUI();
			} finally {
				reloadBtn.dataset.loading = '0';
				reloadBtn.style.opacity = '1';
			}
		};
	}

	const mainThumb = modal.querySelector("#spkmod-cinema-modal-thumb");
	if (mainThumb) {
		mainThumb.addEventListener("mouseenter", () => showCinemaThumbPreview(mainThumb));
		mainThumb.addEventListener("mouseleave", hideCinemaThumbPreview);
	}

	modal.addEventListener("mouseleave", hideCinemaThumbPreview);

	spkmodRenderCinemaModalList();
	spkmodUpdateCinemaPlaybackUI();

	return modal;
}

window.spkmodToggleCinemaModal = function(forceState) {
	const modal = spkmodBuildCinemaModal();
	if (!modal) return;
	const isCurrentlyHidden = modal.classList.contains("hidden");
	const shouldShow = (forceState !== undefined) ? !!forceState : isCurrentlyHidden;

	if (shouldShow) {
		modal.classList.remove("hidden");
		spkmodCinemaModalOpen = true;
		spkmodCinemaModalWasOpenBeforeLeaving = true;
		if (typeof positionModalNicely === "function") {
			positionModalNicely(modal);
		}
		spkmodCinemaLastScrolledKey = "";
		spkmodRenderCinemaModalList();
		spkmodUpdateCinemaPlaybackUI();
	} else {
		modal.classList.add("hidden");
		spkmodCinemaModalOpen = false;
		if (forceState === false) {
			spkmodCinemaModalWasOpenBeforeLeaving = false;
		}
		hideCinemaThumbPreview();
	}
};
window.spkmodOpenCinemaModal = () => window.spkmodToggleCinemaModal(true);
