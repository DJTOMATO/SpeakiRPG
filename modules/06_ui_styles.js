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
function updateDynamicStyles() {
	let bgRule = "rgba(0, 0, 0, 0.75)";
	let blurRule = "blur(4px)";
	let filterRule = "none";

	if (typeof document !== "undefined" && !document.getElementById("spkmod-fx-svg") && document.body) {
		const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
		svg.id = "spkmod-fx-svg";
		svg.setAttribute("style", "position: absolute; width: 0; height: 0; pointer-events: none; overflow: hidden;");
		svg.setAttribute("aria-hidden", "true");
		svg.innerHTML = `
			<defs>
				<filter id="spkmod-fx-chromatic">
					<feColorMatrix type="matrix" result="red" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0"/>
					<feOffset in="red" dx="3.5" dy="0" result="red-shifted"/>
					<feColorMatrix in="SourceGraphic" type="matrix" result="blue" values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0"/>
					<feOffset in="blue" dx="-3.5" dy="0" result="blue-shifted"/>
					<feColorMatrix in="SourceGraphic" type="matrix" result="green" values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0"/>
					<feBlend in="red-shifted" in2="green" mode="screen" result="rg"/>
					<feBlend in="rg" in2="blue-shifted" mode="screen"/>
				</filter>
				<filter id="spkmod-fx-glitch">
					<feTurbulence type="fractalNoise" baseFrequency="0.04 0.95" numOctaves="1" result="noise" />
					<feDisplacementMap in="SourceGraphic" in2="noise" scale="12" xChannelSelector="R" yChannelSelector="G" result="distorted" />
					<feColorMatrix in="distorted" type="matrix" result="red" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0"/>
					<feOffset in="red" dx="4" dy="0" result="red-shifted"/>
					<feColorMatrix in="distorted" type="matrix" result="blue" values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0"/>
					<feOffset in="blue" dx="-4" dy="0" result="blue-shifted"/>
					<feColorMatrix in="distorted" type="matrix" result="green" values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0"/>
					<feBlend in="red-shifted" in2="green" mode="screen" result="rg"/>
					<feBlend in="rg" in2="blue-shifted" mode="screen"/>
				</filter>
			</defs>
		`;
		document.body.appendChild(svg);
	}

	switch(lunCameraEffect) {
		case "bw": filterRule = "grayscale(100%) contrast(110%)"; break;
		case "sepia": filterRule = "sepia(80%) saturate(140%) hue-rotate(-10deg) contrast(110%)"; break;
		case "morning": filterRule = "brightness(110%) contrast(110%) sepia(20%) hue-rotate(5deg) saturate(120%)"; break;
		case "dusk": filterRule = "brightness(90%) sepia(30%) hue-rotate(330deg) saturate(130%) contrast(120%)"; break;
		case "night": filterRule = "brightness(75%) contrast(120%) sepia(40%) hue-rotate(180deg) saturate(150%)"; break;
		case "vaporwave": filterRule = "contrast(125%) saturate(220%) hue-rotate(285deg) brightness(105%)"; break;
		case "chromatic": filterRule = "url('#spkmod-fx-chromatic') contrast(115%) saturate(130%)"; break;
		case "unfocus": filterRule = "blur(3.5px) contrast(105%) brightness(105%)"; break;
		case "focus": filterRule = "contrast(140%) saturate(125%) brightness(102%)"; break;
		case "vhs": filterRule = "contrast(125%) saturate(140%) sepia(30%) hue-rotate(15deg) brightness(95%)"; break;
		case "cyberpunk": filterRule = "contrast(140%) saturate(190%) hue-rotate(145deg) brightness(110%)"; break;
		case "nostalgia": filterRule = "contrast(95%) brightness(110%) saturate(120%) blur(0.7px) sepia(15%)"; break;
		case "pastel": filterRule = "brightness(112%) contrast(92%) saturate(135%) hue-rotate(345deg)"; break;
		case "warmVintage": filterRule = "sepia(50%) saturate(150%) contrast(108%) brightness(102%) hue-rotate(-15deg)"; break;
		case "coolCinema": filterRule = "contrast(115%) saturate(115%) hue-rotate(190deg) brightness(96%)"; break;
		case "matrix": filterRule = "contrast(150%) saturate(200%) hue-rotate(90deg) brightness(85%)"; break;
		case "inverted": filterRule = "invert(100%) hue-rotate(180deg)"; break;
		case "gameboy": filterRule = "grayscale(100%) brightness(95%) contrast(160%) sepia(100%) hue-rotate(50deg) saturate(320%)"; break;
		case "bloodMoon": filterRule = "contrast(160%) brightness(85%) saturate(220%) sepia(60%) hue-rotate(300deg)"; break;
		case "synthwave": filterRule = "contrast(145%) saturate(260%) hue-rotate(240deg) brightness(105%)"; break;
		case "underwater": filterRule = "contrast(115%) saturate(160%) hue-rotate(140deg) brightness(105%) blur(0.4px)"; break;
		case "goldenHour": filterRule = "brightness(115%) contrast(108%) sepia(35%) saturate(175%) hue-rotate(-20deg)"; break;
		case "comicBook": filterRule = "contrast(200%) saturate(190%) brightness(102%)"; break;
		case "arctic": filterRule = "brightness(108%) contrast(120%) saturate(85%) hue-rotate(160deg) sepia(15%)"; break;
		case "cosmic": filterRule = "contrast(135%) saturate(230%) hue-rotate(110deg) brightness(110%)"; break;
		case "filmNoir": filterRule = "grayscale(100%) contrast(210%) brightness(80%)"; break;
		case "acidTrip": filterRule = "contrast(180%) saturate(450%) hue-rotate(85deg) brightness(115%)"; break;
		case "radioactive": filterRule = "contrast(220%) saturate(300%) hue-rotate(65deg) brightness(120%)"; break;
		case "deepFried": filterRule = "contrast(320%) saturate(550%) brightness(130%) hue-rotate(-25deg)"; break;
		case "alienAbduction": filterRule = "invert(75%) hue-rotate(130deg) saturate(260%) contrast(170%)"; break;
		case "xRay": filterRule = "invert(100%) grayscale(100%) contrast(260%) brightness(90%)"; break;
		case "thermal": filterRule = "invert(90%) saturate(450%) hue-rotate(185deg) contrast(190%)"; break;
		case "virtualBoy": filterRule = "grayscale(100%) brightness(130%) contrast(350%) sepia(100%) hue-rotate(310deg) saturate(1000%)"; break;
		case "eldritch": filterRule = "contrast(240%) brightness(55%) saturate(190%) hue-rotate(255deg)"; break;
		case "haunted": filterRule = "grayscale(75%) brightness(135%) contrast(165%) sepia(35%) hue-rotate(65deg) blur(0.5px)"; break;
		case "glitch": filterRule = "url('#spkmod-fx-glitch') contrast(135%) saturate(200%)"; break;
		case "kaleido": filterRule = "contrast(135%) saturate(380%) hue-rotate(180deg) brightness(115%)"; break;
		case "supernova": filterRule = "brightness(165%) contrast(180%) saturate(240%)"; break;
	}
	if (lunBgOpacity === "solid") {
		bgRule = "rgba(10, 10, 10, 0.95)";
		blurRule = "none";
	} else if (lunBgOpacity === "transparent") {
		bgRule = "rgba(0, 0, 0, 0.4)";
		blurRule = "none";
	} else if (lunBgOpacity === "superTransparent") {
		bgRule = "rgba(0, 0, 0, 0.15)";
		blurRule = "none";
	} else if (lunBgOpacity === "lightGlass") {
		bgRule = "rgba(0, 0, 0, 0.45)";
		blurRule = "blur(2px)";
	} else if (lunBgOpacity === "heavyGlass") {
		bgRule = "rgba(0, 0, 0, 0.85)";
		blurRule = "blur(8px)";
	}
	
	let bgImageRule = "none";
	const level = (typeof gameState !== 'undefined' && gameState.myStat && gameState.myStat.level) || 1;
	let isVip = false;
	const playerName = (typeof gameState !== 'undefined' && (gameState.myPlayerName || gameState.myStat?.name)) || document.querySelector('.sr-player-card__name')?.innerText?.trim() || "";
	if (playerName) {
		const n = playerName.toLowerCase();
		isVip = n === "glas" || n === "sp1cky" || n === "gmdt" || n === "peiyu" || n === "obagi";
	}

	const urlBg10 = "https://i.imgur.com/SUqVcO5.png";
	const urlBg15 = "https://i.imgur.com/1jyUihh.png";
	const urlBg20 = "https://i.imgur.com/VOhPiYV.png";
	const urlBg25 = "https://i.imgur.com/Ue6kUK7.png";
	const urlBg30 = "https://i.imgur.com/HMXSjbC.png";
	const urlBg35 = "https://i.imgur.com/WSzIC0U.png";
	const urlBg40 = "https://i.imgur.com/NlRyXS3.jpeg";
	const urlBg45 = "https://i.imgur.com/UXdgxWx.png";
	const urlBg50 = "https://i.imgur.com/5Sw1BXu.png";

	if (lunHudBackground === "bg10" && (isVip || level >= 10)) bgImageRule = `url('${urlBg10}')`;
	else if (lunHudBackground === "bg15" && (isVip || level >= 15)) bgImageRule = `url('${urlBg15}')`;
	else if (lunHudBackground === "bg20" && (isVip || level >= 20)) bgImageRule = `url('${urlBg20}')`;
	else if (lunHudBackground === "bg25" && (isVip || level >= 25)) bgImageRule = `url('${urlBg25}')`;
	else if (lunHudBackground === "bg30" && (isVip || level >= 30)) bgImageRule = `url('${urlBg30}')`;
	else if (lunHudBackground === "bg35" && (isVip || level >= 35)) bgImageRule = `url('${urlBg35}')`;
	else if (lunHudBackground === "bg40" && (isVip || level >= 40)) bgImageRule = `url('${urlBg40}')`;
	else if (lunHudBackground === "bg45" && (isVip || level >= 45)) bgImageRule = `url('${urlBg45}')`;
	else if (lunHudBackground === "bg50" && (isVip || level >= 50)) bgImageRule = `url('${urlBg50}')`;
	else if (lunHudBackground === "custom") {
		const cUrl = (window.localStorage && localStorage.getItem("spkmod-custom-hud-bg")) || "";
		if (cUrl) bgImageRule = `url('${cUrl}')`;
	}

	let bgImageFinal = "none";
	if (bgImageRule !== "none") {
		bgImageFinal = `linear-gradient(var(--spkmod-bg), var(--spkmod-bg)), ${bgImageRule}`;
	}

	if (window.localStorage) {
		localStorage.setItem("spkmod-ui-scale", lunUiScale);
		localStorage.setItem("spkmod-bg-opacity", lunBgOpacity);
		localStorage.setItem("spkmod-accent-color", lunAccentColor);
		localStorage.setItem("spkmod-hud-bg", lunHudBackground);
	}

	const activeFontStack = (typeof getSpkmodActiveFontStack === "function") ? getSpkmodActiveFontStack() : "";
	const customFontRules = activeFontStack ? `
		:root {
			--sr-font: ${activeFontStack} !important;
		}
		body, #app,
		input, button, textarea, select, .sr-input, .sr-btn,
		#spkmod-hud, #spkmod-drag-btn,
		[id^="spkmod-"], [id^="spkmod-"] *:not(code):not(pre):not(.spkmod-ql-masked),
		.spkmod-avatar-dialog, .spkmod-avatar-dialog * {
			font-family: ${activeFontStack} !important;
		}
	` : "";

	const styleTag = document.getElementById("spkmod-dynamic-styles") || document.createElement("style");
	styleTag.id = "spkmod-dynamic-styles";
	styleTag.innerHTML = `
		:root {
			--spkmod-scale: ${lunUiScale};
			--spkmod-bg: ${bgRule};
			--spkmod-blur: ${blurRule};
			--spkmod-accent: ${lunAccentColor};
			--spkmod-z-world: 1;
			--spkmod-z-hud: 60;
			--spkmod-z-panel: 600000;
			--spkmod-z-quickbar: 2147483580;
			--spkmod-z-modal: 2147483585;
			--spkmod-z-toast: 2147483645;
			--spkmod-z-top: 2147483647;
		}
		${customFontRules}
		${filterRule !== "none" ? `#app { filter: ${filterRule}; }` : ""}
		#app > *:not(.sr-game-canvas):not(canvas):not(.sr-click-ripple-layer) { zoom: ${lunGameUiScale} !important; }
		#spkmod-hud, #spkmod-settings-modal, #spkmod-event-modal, #spkmod-patchnotes-modal, #spkmod-bbs-modal, #spkmod-info-modal, #spkmod-effects-modal, #spkmod-stats-modal, #spkmod-edits-modal, #spkmod-quests-modal, #spkmod-jukebox-modal, #spkmod-jam-modal, #spkmod-social-modal, #spkmod-photo-modal, #spkmod-profile-modal, #spkmod-css-modal, #spkmod-resource-pack-modal { transform: scale(var(--spkmod-scale)); transform-origin: top left; }
		#spkmod-pq, body > #spkmod-panel { transform: scale(var(--spkmod-scale)); transform-origin: top right; }
		#spkmod-main, #spkmod-pq, #spkmod-settings-modal, #spkmod-gamepad-modal, #spkmod-players-modal, #spkmod-event-modal, #spkmod-patchnotes-modal, #spkmod-bbs-modal, #spkmod-info-modal, #spkmod-effects-modal, #spkmod-stats-modal, #spkmod-edits-modal, #spkmod-quests-modal, #spkmod-jukebox-modal, #spkmod-css-modal, #spkmod-resource-pack-modal, .spkmod-panel-btn, .spkmod-panel-counter, .spkmod-panel-combo, #spkmod-discord-btn, .spkmod-friend-panel-menu {
			background: var(--spkmod-bg) !important;
			border-color: var(--spkmod-accent) !important;
		}
		${blurRule !== "none" ? `#spkmod-main, #spkmod-pq, #spkmod-settings-modal, #spkmod-gamepad-modal, #spkmod-players-modal, #spkmod-event-modal, #spkmod-patchnotes-modal, #spkmod-bbs-modal, #spkmod-info-modal, #spkmod-effects-modal, #spkmod-stats-modal, #spkmod-edits-modal, #spkmod-quests-modal, #spkmod-jukebox-modal, #spkmod-css-modal, #spkmod-resource-pack-modal {
			backdrop-filter: var(--spkmod-blur) !important;
		}` : ""}
		#spkmod-main {
			background-image: ${bgImageFinal} !important;
			background-size: cover !important;
			background-position: center !important;
		}
		#spkmod-main > * {
			text-shadow: 1px 1px 2px rgba(0,0,0,0.8), -1px -1px 2px rgba(0,0,0,0.8) !important;
		}
		.spkmod-panel-btn:not(:disabled):hover { background: var(--spkmod-bg) !important; box-shadow: inset 0 0 0 999px rgba(255,255,255,0.14) !important; }
		.spkmod-panel-btn:disabled { opacity: 0.45; filter: grayscale(1); cursor: not-allowed; }
		.spkmod-custom-emoji { position: relative; display: inline-block; cursor: pointer; }
	`;
	if (!document.getElementById("spkmod-dynamic-styles")) {
		document.head.appendChild(styleTag);
	}
}

function isFaintBlockedZone(zoneId) {
	const raw = zoneId !== undefined ? zoneId : (typeof gameState !== "undefined" && gameState ? gameState.zoneId : null);
	if (typeof raw !== "number" || isNaN(raw)) return false;
	const zid = raw % 10000;
	return zid >= 6900 && zid <= 6999;
}

function syncFaintButtonsForZone(zoneId) {
	const blocked = isFaintBlockedZone(zoneId);
	if (blocked && window.AutoFaintActive) {
		window.AutoFaintActive = false;
		window.__autoFaintPhase = false;
		clearTimeout(window.__autoFaintTimeoutId);
		if (lunPanelElements.autoFaintBtn) {
			setText(lunPanelElements.autoFaintBtn, t("aFaintOff"));
		}
	}
	if (lunPanelElements.faintBtn) {
		lunPanelElements.faintBtn.disabled = blocked;
	}
	if (lunPanelElements.autoFaintBtn) {
		lunPanelElements.autoFaintBtn.disabled = blocked;
	}
}

function isRitualDanceBlockedArea(zoneId, pos) {
	const raw = zoneId !== undefined ? zoneId : (typeof gameState !== "undefined" && gameState ? gameState.zoneId : null);
	if (typeof raw !== "number" || isNaN(raw)) return false;
	const zid = raw % 10000;
	if (zid !== 1) return false;
	const p = pos || (typeof getPlayerPos === "function" ? getPlayerPos() : null);
	if (!p || typeof p.x !== "number" || typeof p.z !== "number") return false;
	return p.x >= 63 && p.x <= 76 && p.z >= 74 && p.z <= 92;
}

function syncRitualDanceButtonsForArea(zoneId, pos) {
	const blocked = isRitualDanceBlockedArea(zoneId, pos);
	if (blocked) {
		if (window.RitualState > 0) {
			window.RitualState = 0;
			if (typeof ritualCenter !== "undefined") ritualCenter = null;
			if (lunPanelElements.ritualBtn) {
				setText(lunPanelElements.ritualBtn, t("ritualOff"));
			}
		}
		if (window.PartnerDanceState > 0) {
			window.PartnerDanceState = 0;
			if (typeof partnerDanceCenter !== "undefined") partnerDanceCenter = null;
			if (lunPanelElements.partnerDanceBtn) {
				setText(lunPanelElements.partnerDanceBtn, t("partnerDanceOff") || "8 Dance: ▶️");
			}
		}
	}
	if (lunPanelElements.ritualBtn) {
		lunPanelElements.ritualBtn.disabled = blocked;
	}
	if (lunPanelElements.partnerDanceBtn) {
		lunPanelElements.partnerDanceBtn.disabled = blocked;
	}
}

function spkmodDisableDroneMode(silent = false) {
	const wasActive = !!lunDroneModeActive;
	lunDroneModeActive = false;
	if (window.spkmodDroneKeys) {
		window.spkmodDroneKeys.up = false;
		window.spkmodDroneKeys.down = false;
		window.spkmodDroneKeys.w = false;
		window.spkmodDroneKeys.a = false;
		window.spkmodDroneKeys.s = false;
		window.spkmodDroneKeys.d = false;
	}
	window.lunDroneVX = 0;
	window.lunDroneVZ = 0;
	window.lunDroneVY = 0;
	window.lunDroneLastFrame = 0;
	if (typeof gameState !== "undefined" && gameState?.cameraController && gameState?.playerContainer) {
		if (!window.spkmodDroneTarget || gameState.cameraController.target === window.spkmodDroneTarget) {
			gameState.cameraController.target = gameState.playerContainer;
		}
	}
	window.spkmodDroneTarget = null;
	if (typeof lunPanelElements !== "undefined" && lunPanelElements.freeCamBtn) {
		setText(lunPanelElements.freeCamBtn, t("freeCamOff"));
	}
	if (wasActive && !silent) {
		console.log("[DroneMode] Deactivated. Target restored to player.");
		if (typeof chatLog === "function") chatLog("Drone Mode OFF");
	}
	return wasActive;
}
window.spkmodDisableDroneMode = spkmodDisableDroneMode;

function spkmodDisableFirstPersonModes(keepVanillaZoom = false) {
	let changed = false;
	if (lunFirstPersonActive) {
		lunFirstPersonActive = false;
		changed = true;
		if (typeof gameState !== "undefined" && gameState?.playerContainer) {
			const remoteContainers = gameState.remotePlayers?.remotePlayers ?
				Array.from(gameState.remotePlayers.remotePlayers.values()).map(rp => rp.container) : [];
			gameState.playerContainer.children.forEach(c => {
				if (remoteContainers.includes(c) || c === gameState.selfMinigameRing) return;
				c.visible = true;
			});
		}
		if (typeof gameState !== "undefined" && gameState?.cameraController && !keepVanillaZoom) {
			gameState.cameraController.cameraZoomDistance = 12;
		}
		lunViewClip = false;
		if (typeof lunPanelElements !== "undefined") {
			if (lunPanelElements.firstPersonBtn) setText(lunPanelElements.firstPersonBtn, t("firstPersonOff"));
			if (lunPanelElements.viewClipBtn) setText(lunPanelElements.viewClipBtn, t("viewClipOff"));
		}
	}
	if (lunTrueFirstPersonActive) {
		lunTrueFirstPersonActive = false;
		changed = true;
		if (window.lunInvisibilityActive && typeof window.spkmodToggleInvisibility === "function") {
			window.spkmodToggleInvisibility();
		}
		if (typeof gameState !== "undefined" && gameState?.cameraController && !keepVanillaZoom) {
			gameState.cameraController.cameraZoomDistance = 12;
		}
		lunViewClip = false;
		if (typeof lunPanelElements !== "undefined") {
			if (lunPanelElements.trueFirstPersonBtn) setText(lunPanelElements.trueFirstPersonBtn, t("trueFirstPersonOff"));
			if (lunPanelElements.viewClipBtn) setText(lunPanelElements.viewClipBtn, t("viewClipOff"));
		}
	}
	return changed;
}
window.spkmodDisableFirstPersonModes = spkmodDisableFirstPersonModes;

function syncDroneButtonForHideSeek() {
	const anyMinigame = typeof isAnyMinigameZoneActive === "function" && isAnyMinigameZoneActive();
	const pvpSiege = typeof isPvpSiegeMinigameActive === "function" && isPvpSiegeMinigameActive();
	const blocked = anyMinigame || pvpSiege;
	if (blocked && lunDroneModeActive) {
		spkmodDisableDroneMode(false);
	}
	if (anyMinigame && !pvpSiege) {
		if (typeof gameState !== "undefined" && gameState?.cameraController) {
			const maxZoom = typeof LUN_VANILLA_MAX_ZOOM === "number" ? LUN_VANILLA_MAX_ZOOM : 12;
			if (Number.isFinite(gameState.cameraController.cameraZoomDistance) && gameState.cameraController.cameraZoomDistance > maxZoom) {
				gameState.cameraController.cameraZoomDistance = maxZoom;
				if (typeof window.updateZoomButtonText === "function") window.updateZoomButtonText();
			}
		}
	}
	if (pvpSiege && (lunFirstPersonActive || lunTrueFirstPersonActive)) {
		spkmodDisableFirstPersonModes(true);
	}
	const syncBtnLock = (btn, isLocked, lockTitle) => {
		if (!btn) return;
		if (btn.disabled !== isLocked) btn.disabled = isLocked;
		if (isLocked) {
			if (!btn.title || btn.title === "Disabled during Hide & Seek" || btn.title === "Disabled during Fake Pumpkin Dodge" || btn.title === "Disabled during Minigame" || btn.title === "Disabled during Siege Battle") {
				btn.title = lockTitle;
			}
		} else if (btn.title === "Disabled during Hide & Seek" || btn.title === "Disabled during Fake Pumpkin Dodge" || btn.title === "Disabled during Minigame" || btn.title === "Disabled during Siege Battle") {
			btn.title = "";
		}
	};
	if (typeof lunPanelElements !== "undefined") {
		syncBtnLock(lunPanelElements.freeCamBtn, blocked, pvpSiege ? "Disabled during Siege Battle" : "Disabled during Minigame");
		syncBtnLock(lunPanelElements.zoomBtn, pvpSiege, "Disabled during Siege Battle");
		syncBtnLock(lunPanelElements.firstPersonBtn, pvpSiege, "Disabled during Siege Battle");
		syncBtnLock(lunPanelElements.trueFirstPersonBtn, pvpSiege, "Disabled during Siege Battle");
	}
	return blocked;
}
window.syncDroneButtonForHideSeek = syncDroneButtonForHideSeek;

function updateHudBgDropdown() {
	if (!lunPanelElements.hudBgSelect) return;
	
	const currentVal = lunPanelElements.hudBgSelect.value;
	lunPanelElements.hudBgSelect.innerHTML = "";
	
	const level = (typeof gameState !== 'undefined' && gameState.myStat && gameState.myStat.level) || 1;
	let isVip = false;
	const playerName = (typeof gameState !== 'undefined' && (gameState.myPlayerName || gameState.myStat?.name)) || document.querySelector('.sr-player-card__name')?.innerText?.trim() || "";
	if (playerName) {
		const n = playerName.toLowerCase();
		isVip = n === "glas" || n === "sp1cky" || n === "gmdt" || n === "peiyu" || n === "obagi";
	}
	
	const options = [
		{ value: "none", label: t("hudBgNone"), reqLevel: 0 },
		{ value: "bg10", label: t("hudBgLv10"), reqLevel: 10 },
		{ value: "bg15", label: t("hudBgLv15"), reqLevel: 15 },
		{ value: "bg20", label: t("hudBgLv20"), reqLevel: 20 },
		{ value: "bg25", label: t("hudBgLv25"), reqLevel: 25 },
		{ value: "bg30", label: t("hudBgLv30"), reqLevel: 30 },
		{ value: "bg35", label: t("hudBgLv35"), reqLevel: 35 },
		{ value: "bg40", label: t("hudBgLv40"), reqLevel: 40 },
		{ value: "bg45", label: t("hudBgLv45"), reqLevel: 45 },
		{ value: "bg50", label: t("hudBgLv50"), reqLevel: 50 }
	];

	if (lunHudBackground === "custom" || (window.localStorage && localStorage.getItem("spkmod-custom-hud-unlocked") === "true")) {
		options.push({ value: "custom", label: t("hudBgCustom") || "Custom URL", reqLevel: 0 });
	}
	
	let hasSelection = false;
	for (const opt of options) {
		const isUnlocked = isVip || level >= opt.reqLevel;
		if (isUnlocked || opt.value === "none" || opt.value === "custom") {
			const el = document.createElement("option");
			el.value = opt.value;
			el.innerText = opt.label;
			if (lunHudBackground === opt.value) {
				el.selected = true;
			}
			lunPanelElements.hudBgSelect.appendChild(el);
		}
	}
}



var lunSessionStartGold = null;
var lunSessionStartElif = null;

var lunDroneModeActive = false;
window.spkmodDroneKeys = { up: false, down: false, w: false, a: false, s: false, d: false };
var lunFirstPersonActive = false;

const spkmodBorderWidth = "1.5px";

document.head.appendChild(buildElement("style", { id: "spkmod-dynamic-styles", type: "text/css" }));
updateDynamicStyles();

document.head.appendChild(buildElement(
	"style",
	{
		type: "text/css",
		innerHTML: `
		#spkmod-hud, #spkmod-drag-btn {
			font-family: Pretendard, -apple-system, BlinkMacSystemFont, system-ui, Roboto, "Helvetica Neue", "Segoe UI", "Apple SD Gothic Neo", "Noto Sans KR", "Malgun Gothic", "Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol", sans-serif;
			user-select: none;
		}
		body.spkmod-panel-left-mode #spkmod-hud {
			flex-direction: row-reverse !important;
		}
		#spkmod-hud {
			display: flex;
			flex-direction: row;
			align-items: flex-start;
			gap: 4px;
			position: absolute;
			z-index: 600000;
			min-width: 140px;
			color: #FFF;
			left: 10px;
			top: 10px;
			pointer-events: none;
		}
		#spkmod-hud > * {
			pointer-events: auto;
		}
		.sr-chatbox__body-text.spkmod-translated-line { color: #ffd54a !important; -webkit-text-fill-color: #ffd54a !important;  }
		body.spkmod-chat-player-colors-on .sr-chatbox__sender.spkmod-colored-msg-el,
		body.spkmod-chat-player-colors-on .sr-chatbox__body-text.spkmod-colored-msg-el:not(.spkmod-gmdt-line),
		body.spkmod-chat-player-colors-on .sr-chatbox__body-text.spkmod-translated-line.spkmod-colored-msg-el {
			color: var(--spkmod-msg-color) !important;
			-webkit-text-fill-color: var(--spkmod-msg-color) !important;
			text-shadow: 0 1px 2px rgba(0, 0, 0, 0.85) !important;
		}
		body.spkmod-chat-player-colors-on .sr-chatbox__sender.spkmod-friend-sender.spkmod-colored-msg-el {
			text-shadow: 0 0 6px rgba(77, 208, 225, 0.45), 0 1px 2px rgba(0, 0, 0, 0.85) !important;
		}
		body.spkmod-chat-player-colors-on .sr-chatbox__sender.spkmod-party-sender.spkmod-colored-msg-el {
			text-shadow: 0 0 6px rgba(105, 240, 174, 0.45), 0 1px 2px rgba(0, 0, 0, 0.85) !important;
		}
		body.spkmod-chat-player-colors-on .sr-chatbox__sender.spkmod-gm-sender.spkmod-colored-msg-el {
			text-shadow: 0 0 6px rgba(255, 167, 38, 0.45), 0 1px 2px rgba(0, 0, 0, 0.85) !important;
		}
		.sr-chatbox__row.spkmod-mention-line {
			background: rgba(255, 200, 0, 0.15) !important;
			border-left: 3px solid #ffcc00 !important;
		}
		body .sr-chatbox__row.spkmod-mention-line .sr-chatbox__body-text {
			font-weight: bold !important;
			color: #fffacd !important;
			-webkit-text-fill-color: #fffacd !important;
			text-shadow: 1px 1px 2px #000, 0 0 4px #ffaa00 !important;
		}
		.sr-chatbox__body-text.spkmod-gmdt-line { font-weight: 800 !important; color: #ffa726 !important; -webkit-text-fill-color: #ffa726 !important; text-shadow: 0 0 6px rgba(255, 167, 38, 0.45) !important; }
		.sr-chatbox__sender.spkmod-friend-sender { color: #4dd0e1 !important; -webkit-text-fill-color: #4dd0e1 !important; font-weight: bold !important; text-shadow: 0 0 6px rgba(77, 208, 225, 0.45) !important; }
		.sr-chatbox__sender.spkmod-party-sender { color: #69f0ae !important; -webkit-text-fill-color: #69f0ae !important; font-weight: bold !important; text-shadow: 0 0 6px rgba(105, 240, 174, 0.45) !important; }
		.sr-chatbox__sender.spkmod-gm-sender { color: #ffa726 !important; -webkit-text-fill-color: #ffa726 !important; font-weight: bold !important; text-shadow: 0 0 6px rgba(255, 167, 38, 0.45) !important; }
		.sr-chatbox__body-text.spkmod-clickable-line { cursor: pointer !important; pointer-events: auto !important;}
		#spkmod-footer {
			border-top: 1px solid #DDD;
			color: #AAA;
			font-size: 8pt;
			padding-top: 4px;
			white-space: pre-line;
		}
		#spkmod-discord-btn {
			color: #EEE;
			background: #000C;
			border: ${spkmodBorderWidth} solid #DDD;
			border-radius: 6px;
			padding: 2px 6px;
			font-size: 8.5pt;
			cursor: pointer;
			outline: none;
			margin-top: 4px;
			text-align: center;
			user-select: none;
			box-sizing: border-box;
			width: 100%;
		}
		#spkmod-main {
			display: flex;
			flex-direction: column;
			gap: 1px;
			background: #000C;
			border: ${spkmodBorderWidth} solid #DDD;
			border-radius: 8px;
			padding: 6px;
		}
		#spkmod-panel {
			display: flex;
			flex-direction: column;
			gap: 2px;
			width: max-content;
			min-width: 220px;
			box-sizing: border-box;
			max-height: calc(100vh / var(--spkmod-scale) - 80px);
			overflow-y: auto;
			overflow-x: hidden;
		}
		#spkmod-panel::-webkit-scrollbar { width: 4px; }
		#spkmod-panel::-webkit-scrollbar-track { background: transparent; }
		#spkmod-panel::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.2); border-radius: 4px; }
		#spkmod-header-row, #spkmod-texpb, #spkmod-pq-header {
			border-bottom: 1px solid #DDD;
			margin-bottom: 4px;
		}
		#spkmod-header-row {
			display: flex;
			flex-direction: row;
			align-items: center;
			gap: 6px;
		}
		#spkmod-header {
			flex: 1;
		}
		#spkmod-settings-btn {
			cursor: pointer;
			font-size: 12pt;
			user-select: none;
			flex-shrink: 0;
		}
		#spkmod-settings-modal {
			display: flex;
			flex-direction: column;
			position: fixed;
			z-index: 600000;
			width: min(720px, calc(100vw - 20px));
			min-width: min(440px, calc(100vw - 20px));
			max-width: calc(100vw - 20px);
			height: max-content;
			max-height: calc(100vh - 40px);
			overflow-y: auto;
			overflow-x: hidden;
			box-sizing: border-box;
			color: #FFF;
			background: #000C;
			border: ${spkmodBorderWidth} solid #DDD;
			border-radius: 8px;
			padding: 10px;
			gap: 8px;
			cursor: move;
			user-select: none;
			-webkit-overflow-scrolling: touch;
		}
		#spkmod-settings-modal.spkmod-tabbed-settings {
			min-width: 0 !important;
			height: min(540px, calc(100dvh / max(1, var(--spkmod-scale)) - 24px));
			max-height: calc(100dvh / max(1, var(--spkmod-scale)) - 24px) !important;
			max-width: calc(100vw / max(1, var(--spkmod-scale)) - 20px) !important;
			overflow: hidden;
			cursor: default;
		}
		.spkmod-settings-tabs { display: flex; flex-wrap: wrap; gap: 5px; flex-shrink: 0; padding-bottom: 5px; }
		.spkmod-settings-tabs button { flex: 0 0 auto; padding: 5px 10px; cursor: pointer; }
		.spkmod-settings-tabs button[aria-selected="true"] { background: var(--spkmod-accent, #ffd54a) !important; color: #111 !important; }
		.spkmod-settings-tabs button:focus-visible { outline: 2px solid #fff; outline-offset: -2px; }
		.spkmod-settings-content { flex: 1; min-height: 0; overflow: auto; overscroll-behavior: contain; container-type: inline-size; }
		.spkmod-settings-content > [hidden] { display: none !important; }
		.spkmod-settings-content .spkmod-settings-col { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); align-content: start; gap: 6px 10px; min-height: auto; }
		.spkmod-settings-content .spkmod-settings-col > :not(.spkmod-panel-cat) { grid-column: 1 / -1; }
		.spkmod-settings-content .spkmod-settings-col > .spkmod-panel-btn { flex: 0 0 auto !important; grid-column: 1 / -1; }
		.spkmod-settings-group-title { grid-column: 1 / -1; font-size: 10px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.6px; color: #facc15; opacity: 0.92; margin: 8px 0 2px; padding-bottom: 3px; border-bottom: 1px solid rgba(255,255,255,0.12); flex-shrink: 0; }
		.spkmod-settings-group-title:first-child { margin-top: 2px; }
		.spkmod-settings-content .spkmod-panel-cat { flex-shrink: 0; min-width: 0; background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.07); border-radius: 7px; padding: 6px 9px; }
		.spkmod-settings-content .spkmod-panel-cat > span { white-space: normal; overflow-wrap: anywhere; }
		.spkmod-settings-content input[type="text"], .spkmod-settings-content select { min-width: 0; max-width: 55%; }
		@container (max-width: 520px) {
			.spkmod-settings-content .spkmod-settings-col { grid-template-columns: 1fr; }
		}
		body.spkmod-is-mobile .spkmod-settings-content .spkmod-settings-col { grid-template-columns: 1fr; }
		.spkmod-settings-grid {
			display: grid;
			grid-template-columns: 1fr 1fr;
			gap: 10px;
		}
		@media (max-width: 720px) {
			#spkmod-settings-modal {
				width: calc(100vw - 20px) !important;
				max-width: calc(100vw - 20px) !important;
				min-width: 0 !important;
			}
			.spkmod-settings-grid {
				grid-template-columns: 1fr !important;
			}
			#spkmod-settings-resize-handle {
				display: none !important;
			}
		}
		@media (max-height: 500px) {
			#spkmod-settings-modal {
				max-height: calc(100vh - 16px) !important;
				padding: 8px 10px;
				gap: 5px;
			}
		}
		body.spkmod-is-mobile #spkmod-settings-modal {
			min-width: 0 !important;
			width: min(760px, calc(100vw - 16px)) !important;
			max-width: calc(100vw - 16px) !important;
			max-height: calc(100vh - 12px) !important;
			padding: 6px 8px !important;
			gap: 4px !important;
			font-size: 11px !important;
			transform: scale(calc(var(--spkmod-scale) * 0.95)) !important;
			transform-origin: top left !important;
		}
		body.spkmod-is-mobile #spkmod-css-modal,
		body.spkmod-is-mobile #spkmod-resource-pack-modal {
			width: min(720px, calc(100vw - 16px)) !important;
			max-width: calc(100vw - 16px) !important;
			min-width: 0 !important;
			max-height: calc(100vh - 16px) !important;
			transform: scale(calc(var(--spkmod-scale) * 0.95)) !important;
			transform-origin: top left !important;
		}
		body.spkmod-is-mobile .spkmod-settings-grid {
			grid-template-columns: 1fr 1fr !important;
			gap: 6px !important;
		}
		@media (max-width: 520px) {
			body.spkmod-is-mobile .spkmod-settings-grid {
				grid-template-columns: 1fr !important;
			}
		}
		body.spkmod-is-mobile #spkmod-settings-resize-handle {
			display: none !important;
		}
		body.spkmod-is-mobile .spkmod-settings-col {
			padding: 4px 6px !important;
			gap: 3px !important;
		}
		body.spkmod-is-mobile .spkmod-settings-col .spkmod-panel-cat {
			gap: 4px !important;
			font-size: 10px !important;
		}
		body.spkmod-is-mobile .spkmod-settings-slider {
			width: 60px !important;
			height: 4px !important;
		}
		body.spkmod-is-mobile .spkmod-panel-combo {
			font-size: 10px !important;
			padding: 1px 3px !important;
			max-width: 80px !important;
		}
		body.spkmod-is-mobile .spkmod-panel-btn {
			font-size: 10px !important;
			padding: 2px 5px !important;
		}
		body.spkmod-is-mobile .spkmod-settings-section-title {
			font-size: 10px !important;
			padding-bottom: 2px !important;
			margin-bottom: 1px !important;
		}
		body.spkmod-is-mobile #spkmod-settings-modal .spkmod-credits {
			font-size: 9px !important;
			line-height: 1.2 !important;
			padding: 3px 5px !important;
		}
		body.spkmod-is-mobile #spkmod-cinema-hud-bar {
			top: 6px !important;
			padding: 3px 8px !important;
			gap: 5px !important;
			font-size: 11px !important;
			max-width: calc(100vw - 16px) !important;
			border-radius: 6px !important;
		}
		body.spkmod-is-mobile #spkmod-cinema-hud-now-playing-container {
			max-width: min(180px, 26vw) !important;
			font-size: 10.5px !important;
		}
		body.spkmod-is-mobile #spkmod-cinema-hud-vol-slider {
			width: 38px !important;
		}
		body.spkmod-is-mobile #spkmod-cinema-exit-btn {
			padding: 2px 7px !important;
			font-size: 10.5px !important;
			margin-left: 2px !important;
		}
		body.spkmod-is-mobile #spkmod-cinema-hud-playlist-btn {
			padding: 2px 5px !important;
			font-size: 10px !important;
		}
		body.spkmod-is-mobile #spkmod-cinema-dock {
			padding: 2px 7px !important;
			gap: 4px !important;
			font-size: 11px !important;
			border-radius: 16px !important;
			max-width: calc(100vw - 20px) !important;
		}
		body.spkmod-is-mobile #spkmod-cinema-dock button {
			font-size: 11px !important;
			padding: 1px 2px !important;
		}
		body.spkmod-is-mobile #spkmod-cinema-dock #spkmod-cinema-vol-slider {
			width: 38px !important;
		}
		body.spkmod-is-mobile #spkmod-cinema-dock #spkmod-cinema-vol-label {
			font-size: 10px !important;
			min-width: 24px !important;
		}
		body.spkmod-is-mobile #spkmod-cinema-modal {
			width: min(340px, calc(100vw - 16px)) !important;
			max-height: calc(100vh - 12px) !important;
			padding: 8px 10px !important;
			gap: 5px !important;
		}
		body.spkmod-is-mobile #spkmod-cinema-modal-list {
			max-height: 140px !important;
			min-height: 80px !important;
		}
		body.spkmod-is-mobile #spkmod-cinema-modal-thumb {
			width: 44px !important;
			height: 32px !important;
		}
		body.spkmod-is-mobile #spkmod-cinema-modal-now-card {
			padding: 5px 7px !important;
			gap: 6px !important;
		}
		body.spkmod-is-mobile #spkmod-cinema-modal-controls {
			padding: 3px 6px !important;
		}
		.spkmod-settings-col {
			display: flex;
			flex-direction: column;
			gap: 5px;
			background: rgba(255, 255, 255, 0.03);
			border: 1px solid rgba(255, 255, 255, 0.08);
			border-radius: 6px;
			padding: 8px;
			min-width: 0;
			box-sizing: border-box;
		}
		.spkmod-settings-col .spkmod-panel-cat {
			gap: 8px;
			justify-content: space-between;
		}
		.spkmod-settings-col .spkmod-panel-cat > span {
			white-space: nowrap;
		}
		.spkmod-settings-section-title {
			color: #ffd54a;
			font-size: 11px;
			font-weight: bold;
			border-bottom: 1px solid rgba(255, 255, 255, 0.15);
			padding-bottom: 4px;
			margin-bottom: 2px;
			user-select: none;
		}
		#spkmod-settings-close {
			cursor: pointer;
			user-select: none;
			padding: 2px 8px;
			font-size: 14px;
			font-weight: bold;
			line-height: 1;
			touch-action: manipulation;
		}
		.spkmod-panel-btn {
			color: #EEE;
			background: #000C;
			border: ${spkmodBorderWidth} solid #DDD;
			border-radius: 8px;
			padding: 4px 6px;
			font-size: 10pt;
			cursor: pointer;
			outline: none;
			flex: 1;
			min-width: max-content;
			white-space: nowrap;
			text-align: center;
			box-sizing: border-box;
			display: inline-flex;
			align-items: center;
			justify-content: center;
		}
		.spkmod-watch-player-btn {
			color: #FFF;
			border-color: #333;
			box-shadow: 0 .1875rem 0 #333;
			background: #000;
		}
		.spkmod-panel-cat {
			display: flex;
			flex-direction: row;
			gap: 2px;
			align-items: center;
			width: 100%;
		}
		#spkmod-translate-picker .spkmod-panel-btn-small { padding: 3px 8px; font-size: 11px; }
		.spkmod-panel-btn-small {
			padding: 5px 8px;
			font-size: 10pt;
			flex: 1;
		}
		.spkmod-panel-counter {
			outline: none;
			border: ${spkmodBorderWidth} solid #DDD;
			border-radius: 8px;
			background: #000C;
			color: #EEE;
			height: min-content;
		}

		.spkmod-panel-counter::-webkit-inner-spin-button, 
		.spkmod-panel-counter::-webkit-outer-spin-button {
			opacity: 1;
		}
		.spkmod-panel-combo {
			outline: none;
			background: #000C;
			color: #EEE;
			border-radius: 8px;
			border: ${spkmodBorderWidth} solid #DDD;
		}
		.spkmod-pq-button {
			background: #000;
			color: var(--sr-color-text-inverse);
			border-color: #333;
			box-shadow: 0 .1875rem 0 #333;
			height: 2.125rem;
			padding: 0 var(--sr-space-3);
			border-radius: var(--sr-radius-md);
			font-size: var(--sr-font-md);
			cursor: var(--sr-cursor-minigame);
			user-select: none;
			border: .125rem solid #0000;
			font-weight: 600;
		}
		#spkmod-pq {
			display: flex;
			flex-direction: column;
			position: absolute;
			right: 220px;
			z-index: 600000;
			width: 20%;
			color: #FFF;
			top: 18px;
			background: #000C;
			border: ${spkmodBorderWidth} solid #DDD;
			border-radius: 8px;
			padding: 6px;
			user-select: none;
			cursor: pointer;
		}
		#spkmod-gamepad-modal, #spkmod-players-modal, #spkmod-event-modal, #spkmod-patchnotes-modal, #spkmod-bbs-modal, #spkmod-info-modal, #spkmod-effects-modal, #spkmod-stats-modal, #spkmod-edits-modal {
			display: flex;
			flex-direction: column;
			position: fixed;
			z-index: 600000;
			color: #FFF;
			background: rgba(10, 10, 10, 0.95);
			border: ${spkmodBorderWidth} solid #DDD;
			border-radius: 8px;
			padding: 10px;
			gap: 8px;
			max-height: 85vh;
			overflow-y: auto;
			overflow-x: hidden;
			box-shadow: 0 4px 20px rgba(0,0,0,0.8);
		}
		#spkmod-gamepad-modal {
			width: 450px;
			max-width: 95vw;
			left: 50%;
			top: 50%;
			transform: translate(-50%, -50%);
		}
		#spkmod-players-modal {
			width: 320px;
			left: 50%;
			top: 50%;
			transform: translate(-50%, -50%);
		}
		#spkmod-event-modal {
			box-sizing: border-box;
			width: 340px;
			max-width: 95vw;
			overflow: hidden;
		}
		.spkmod-event-header {
			flex: none;
			justify-content: space-between;
			cursor: move;
			user-select: none;
			touch-action: none;
		}
		.spkmod-event-body {
			display: flex;
			flex-direction: column;
			gap: 8px;
			min-height: 0;
			overflow: auto;
			overscroll-behavior: contain;
		}
		.spkmod-event-body > * { flex: none; }
		#spkmod-event-resize {
			flex: none;
			align-self: flex-end;
			width: 24px;
			height: 18px;
			margin: -6px -5px -6px 0;
			cursor: nwse-resize;
			touch-action: none;
			background: linear-gradient(135deg, transparent 49%, #aaa 50%, #aaa 56%, transparent 57%, transparent 65%, #aaa 66%, #aaa 72%, transparent 73%) right bottom / 14px 14px no-repeat;
		}
		.spkmod-minigame-ranking-section { display: grid; gap: 8px; }
		.spkmod-browse-window { position:fixed; top:max(35px,8vh); left:max(8px,calc((100vw - 780px)/2)); width:min(780px,calc(100vw - 16px)); height:min(680px,84dvh); max-width:calc(100vw - 8px); max-height:calc(100dvh - 35px); z-index:2147483000; display:flex; flex-direction:column; box-sizing:border-box; background:#142337; color:#eef6ff; border:1px solid #51677e; border-radius:12px; overflow:hidden; }
		.spkmod-browse-window[hidden] { display:none; }
		.spkmod-browse-window > header { display:flex; align-items:center; justify-content:space-between; padding:8px 14px; background:#203550; cursor:move; touch-action:none; }
		.spkmod-browse-window > header h2 { margin:0; font-size:1.25rem; }
		.spkmod-browse-window > header > .spkmod-browse-close { display:grid; place-items:center; flex:0 0 30px; inline-size:30px; min-inline-size:30px; max-inline-size:30px; block-size:30px; padding:0; font-size:20px; line-height:1; color:inherit; background:#142337; border:1px solid #51677e; border-radius:6px; cursor:pointer; }
		.spkmod-browse-content { min-height:0; overflow:auto; overscroll-behavior:contain; padding:12px 14px 20px; flex:1; }
		.spkmod-browse-resize { position:absolute; bottom:0; right:0; width:18px; height:18px; cursor:nwse-resize; touch-action:none; background:linear-gradient(135deg,transparent 50%,#758ba4 51%,#758ba4 70%,transparent 71%); }
		.spkmod-minigame-ranking-section > button { justify-self: end; }
		#spkmod-minigame-rankings { display: grid; gap: 7px; font-size: 9pt; }
		.spkmod-minigame-ranking-filters { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; }
		.spkmod-minigame-ranking-filters select {
			min-width: 0;
			color: inherit;
			background: #1c2027;
			border: 1px solid #6f7886;
			border-radius: 4px;
			padding: 5px;
			font: inherit;
		}
		.spkmod-minigame-ranking-results table { width: 100%; border-collapse: collapse; font-variant-numeric: tabular-nums; }
		.spkmod-minigame-ranking-results th { position: sticky; top: 0; background: #20242c; text-align: left; }
		.spkmod-minigame-ranking-results :is(th, td) { padding: 5px; border-bottom: 1px solid #353a44; }
		.spkmod-minigame-ranking-results td:nth-child(2) { overflow-wrap: anywhere; }
		.spkmod-minigame-ranking-results td:nth-child(n+3) { white-space: nowrap; }
		#spkmod-patchnotes-modal, #spkmod-info-modal {
			width: 380px;
			max-width: 95vw;
		}
		#spkmod-bbs-modal {
			position: fixed !important;
			width: 520px;
			min-width: 360px;
			min-height: 280px;
			max-width: 98vw;
			max-height: 94vh;
			overflow: hidden !important;
		}
		#spkmod-css-modal {
			position: fixed !important;
			width: 580px;
			height: 500px;
			min-width: 420px;
			min-height: 320px;
			max-width: 98vw;
			max-height: 94vh;
			display: flex;
			flex-direction: column;
			color: #FFF;
			background: rgba(12, 12, 12, 0.96);
			border: ${spkmodBorderWidth} solid #666;
			border-radius: 8px;
			padding: 10px;
			gap: 8px;
			box-shadow: 0 6px 28px rgba(0,0,0,0.85);
			box-sizing: border-box;
			overflow: hidden !important;
		}
		#spkmod-resource-pack-modal {
			position: fixed !important;
			z-index: 2147483600 !important;
			width: 660px;
			height: 540px;
			min-width: 460px;
			min-height: 360px;
			max-width: 98vw;
			max-height: 94vh;
			display: flex;
			flex-direction: column;
			color: #FFF;
			background: rgba(12, 12, 12, 0.96);
			border: ${spkmodBorderWidth} solid #666;
			border-radius: 8px;
			padding: 10px;
			gap: 8px;
			box-shadow: 0 6px 28px rgba(0,0,0,0.85);
			box-sizing: border-box;
			overflow: hidden !important;
		}
		#spkmod-css-textarea {
			font-family: 'Consolas', 'Menlo', 'Monaco', 'Courier New', monospace !important;
			font-size: 12px !important;
			line-height: 1.5 !important;
			tab-size: 2 !important;
			background: #141414 !important;
			color: #f0f0f0 !important;
			border: 1px solid #444 !important;
			border-radius: 4px !important;
			padding: 8px !important;
			resize: none !important;
			width: 100% !important;
			height: 100% !important;
			flex: 1 !important;
			box-sizing: border-box !important;
			outline: none !important;
			white-space: pre !important;
			overflow-wrap: normal !important;
			overflow-x: auto !important;
		}
		#spkmod-css-textarea:focus {
			border-color: #888 !important;
			box-shadow: 0 0 6px rgba(255, 255, 255, 0.2) !important;
		}
		#spkmod-effects-modal {
			width: 960px;
			min-width: 600px;
			max-width: 96vw;
			top: 15%;
		}
		#spkmod-edits-modal {
			width: fit-content;
			min-width: 460px;
			max-width: 95vw;
			top: 15%;
			overflow-x: hidden;
			box-sizing: border-box;
		}
		#spkmod-stats-modal {
			width: 240px;
			max-width: 95vw;
			padding: 8px;
			gap: 6px;
			cursor: move;
			user-select: none;
		}
		.spkmod-binding-row {
			display: flex;
			align-items: center;
			justify-content: space-between;
			gap: 6px;
			font-size: 11px;
			padding: 3px 0;
			border-bottom: 1px solid #333;
		}
		.spkmod-binding-key {
			background: #222;
			border: 1px solid #555;
			border-radius: 4px;
			padding: 2px 6px;
			color: #ffd54a;
			font-weight: bold;
			cursor: pointer;
			min-width: 70px;
			text-align: center;
			user-select: none;
		}
		.spkmod-binding-key.listening {
			background: #ffd54a;
			color: #000;
			animation: spkmod-pulse 0.8s infinite alternate;
		}
		@keyframes spkmod-pulse {
			from { opacity: 0.7; transform: scale(0.98); }
			to { opacity: 1.0; transform: scale(1.02); }
		}
		#spkmod-hud.hidden, .hidden, #spkmod-pq.hidden, #spkmod-settings-modal.hidden, #spkmod-gamepad-modal.hidden, #spkmod-players-modal.hidden, #spkmod-event-modal.hidden, #spkmod-stats-modal.hidden, #spkmod-effects-modal.hidden, #spkmod-edits-modal.hidden, #spkmod-quests-modal.hidden, #spkmod-jukebox-modal.hidden, #spkmod-jam-modal.hidden, #spkmod-social-modal.hidden, #spkmod-photo-modal.hidden, #spkmod-profile-modal.hidden, #spkmod-css-modal.hidden, #spkmod-resource-pack-modal.hidden {
			display: none !important;
		}
		
		#spkmod-hud, #spkmod-drag-btn, .spkmod-quick-btn {
			z-index: 2147483500 !important;
		}

		.spkmod-floating-button {
			z-index: 2147483645 !important;
		}

		#spkmod-settings-modal, #spkmod-patchnotes-modal, #spkmod-bbs-modal,
		#spkmod-info-modal, #spkmod-effects-modal, #spkmod-stats-modal,
		#spkmod-edits-modal, #spkmod-quests-modal, #spkmod-map-modal,
		#spkmod-jukebox-modal, #spkmod-jam-modal, #spkmod-social-modal, #spkmod-photo-modal, #spkmod-profile-modal, #spkmod-css-modal, .spkmod-music-modal,
		#spkmod-resource-pack-modal {
			z-index: 2147483600 !important;
		}

		#spkmod-emoji-picker-v2, #spkmod-emoji-picker,
		#spkmod-custom-dialog-backdrop,
		#spkmod-poll-modal, #spkmod-telemetry-modal, #spkmod-decalogue-tos {
			z-index: 2147483646 !important;
		}

		#spkmod-global-emoji-preview,
		#spkmod-jukebox-thumb-preview,
		#spkmod-jukebox-hint-toast {
			z-index: 2147483647 !important;
		}

		#spkmod-jukebox-modal:not(.spkmod-mini-mode) {
			min-width: 340px;
			min-height: 220px;
		}
		#spkmod-jukebox-modal.spkmod-mini-mode {
			width: 290px !important;
			height: 42px !important;
			min-width: 0 !important;
			max-width: 290px !important;
			min-height: 0 !important;
			max-height: 42px !important;
			padding: 4px 10px !important;
			border-radius: 24px !important;
			flex-direction: row !important;
			align-items: center !important;
			gap: 8px !important;
			overflow: hidden !important;
		}
		#spkmod-jukebox-modal.spkmod-mini-mode #spkmod-jukebox-header,
		#spkmod-jukebox-modal.spkmod-mini-mode #spkmod-jukebox-seek-row,
		#spkmod-jukebox-modal.spkmod-mini-mode #spkmod-jukebox-drawer,
		#spkmod-jukebox-modal.spkmod-mini-mode #spkmod-jukebox-vol-box,
		#spkmod-jukebox-modal.spkmod-mini-mode #spkmod-jukebox-shuffle,
		#spkmod-jukebox-modal.spkmod-mini-mode #spkmod-jukebox-repeat,
		#spkmod-jukebox-modal.spkmod-mini-mode #spkmod-jukebox-author,
		#spkmod-jukebox-modal.spkmod-mini-mode #spkmod-jukebox-heart-btn,
		#spkmod-jukebox-modal.spkmod-mini-mode #spkmod-jukebox-resize-handle {
			display: none !important;
		}
		#spkmod-jukebox-resize-handle:hover svg path {
			stroke: #ffc94a;
			opacity: 1;
		}

		#spkmod-jukebox-drawer::-webkit-scrollbar {
			width: 6px;
		}
		.spk-qb-popover, .spkmod-settings-content, .spkmod-settings-col, .spkmod-browse-window,
		#spkmod-cmd-palette, #spkmod-keybinds-modal, #spkmod-props-modal, #spkmod-social-modal,
		#spkmod-jam-modal, #spkmod-rhythm-modal,
		.spk-qb-popover *, .spkmod-settings-content *, .spkmod-browse-window *,
		#spkmod-cmd-palette *, #spkmod-keybinds-modal *, #spkmod-props-modal *,
		#spkmod-social-modal *, #spkmod-jam-modal *, #spkmod-rhythm-modal * {
			overscroll-behavior: contain;
			scrollbar-width: thin;
			scrollbar-color: rgba(244, 148, 212, 0.55) rgba(15, 23, 42, 0.35);
		}
		.spk-qb-popover::-webkit-scrollbar, .spkmod-settings-content::-webkit-scrollbar,
		.spkmod-settings-col::-webkit-scrollbar, .spkmod-browse-window ::-webkit-scrollbar,
		#spkmod-cmd-palette ::-webkit-scrollbar, #spkmod-keybinds-modal::-webkit-scrollbar,
		#spkmod-props-modal ::-webkit-scrollbar, #spkmod-social-modal::-webkit-scrollbar,
		#spkmod-jam-modal ::-webkit-scrollbar, #spkmod-rhythm-modal ::-webkit-scrollbar {
			width: 6px;
			height: 6px;
		}
		.spk-qb-popover::-webkit-scrollbar-track, .spkmod-settings-content::-webkit-scrollbar-track,
		.spkmod-settings-col::-webkit-scrollbar-track, .spkmod-browse-window ::-webkit-scrollbar-track,
		#spkmod-cmd-palette ::-webkit-scrollbar-track, #spkmod-keybinds-modal::-webkit-scrollbar-track,
		#spkmod-props-modal ::-webkit-scrollbar-track, #spkmod-social-modal::-webkit-scrollbar-track,
		#spkmod-jam-modal ::-webkit-scrollbar-track, #spkmod-rhythm-modal ::-webkit-scrollbar-track {
			background: rgba(15, 23, 42, 0.35);
			border-radius: 999px;
		}
		.spk-qb-popover::-webkit-scrollbar-thumb, .spkmod-settings-content::-webkit-scrollbar-thumb,
		.spkmod-settings-col::-webkit-scrollbar-thumb, .spkmod-browse-window ::-webkit-scrollbar-thumb,
		#spkmod-cmd-palette ::-webkit-scrollbar-thumb, #spkmod-keybinds-modal::-webkit-scrollbar-thumb,
		#spkmod-props-modal ::-webkit-scrollbar-thumb, #spkmod-social-modal::-webkit-scrollbar-thumb,
		#spkmod-jam-modal ::-webkit-scrollbar-thumb, #spkmod-rhythm-modal ::-webkit-scrollbar-thumb {
			background: rgba(244, 148, 212, 0.55);
			border-radius: 999px;
		}
		.spk-qb-popover::-webkit-scrollbar-thumb:hover, .spkmod-settings-content::-webkit-scrollbar-thumb:hover,
		.spkmod-settings-col::-webkit-scrollbar-thumb:hover, .spkmod-browse-window ::-webkit-scrollbar-thumb:hover,
		#spkmod-cmd-palette ::-webkit-scrollbar-thumb:hover, #spkmod-keybinds-modal::-webkit-scrollbar-thumb:hover,
		#spkmod-props-modal ::-webkit-scrollbar-thumb:hover, #spkmod-social-modal::-webkit-scrollbar-thumb:hover,
		#spkmod-jam-modal ::-webkit-scrollbar-thumb:hover, #spkmod-rhythm-modal ::-webkit-scrollbar-thumb:hover {
			background: rgba(244, 148, 212, 0.85);
		}
		#spkmod-jukebox-drawer::-webkit-scrollbar-track {
			background: rgba(0, 0, 0, 0.25);
			border-radius: 4px;
		}
		#spkmod-jukebox-drawer::-webkit-scrollbar-thumb {
			background: rgba(232, 184, 75, 0.45);
			border-radius: 4px;
		}
		#spkmod-jukebox-drawer::-webkit-scrollbar-thumb:hover {
			background: rgba(232, 184, 75, 0.75);
		}
		#spkmod-jukebox-bolpop-msg mark {
			background: #e8b84b;
			color: #1a1424;
			padding: 1px 5px;
			border-radius: 4px;
			font-weight: 700;
			display: inline-block;
			margin-top: 4px;
		}
		#spkmod-jukebox-modal.spkmod-mini-mode #spkmod-jukebox-thumb {
			width: 28px !important;
			height: 28px !important;
			border-radius: 50% !important;
		}
		#spkmod-jukebox-modal.spkmod-mini-mode #spkmod-jukebox-track-info {
			padding: 0 !important;
			background: transparent !important;
			flex: 1 !important;
			min-width: 0 !important;
			min-height: 0 !important;
		}
		#spkmod-jukebox-modal.spkmod-mini-mode #spkmod-jukebox-title {
			font-size: 11px !important;
		}
		#spkmod-jukebox-modal.spkmod-mini-mode #spkmod-jukebox-controls-row {
			padding: 0 !important;
			gap: 4px !important;
			flex-shrink: 0 !important;
		}
		#spkmod-jukebox-modal.spkmod-mini-mode #spkmod-jukebox-controls-row button {
			width: 26px !important;
			height: 26px !important;
			font-size: 12px !important;
		}
		#spkmod-jukebox-modal.spkmod-mini-mode #spkmod-jukebox-play {
			width: 30px !important;
			height: 30px !important;
			font-size: 14px !important;
		}
		#spkmod-jukebox-modal.spkmod-mini-mode .spkmod-mini-expand-btn {
			display: flex !important;
		}
		.spkmod-mini-expand-btn {
			display: none;
		}
		
		body.spkmod-ui-hidden #spkmod-hud,
		body.spkmod-ui-hidden #spkmod-pq,
		body.spkmod-ui-hidden #spkmod-settings-modal,
		body.spkmod-ui-hidden #spkmod-event-modal,
		body.spkmod-ui-hidden #spkmod-patchnotes-modal,
		body.spkmod-ui-hidden #spkmod-bbs-modal,
		body.spkmod-ui-hidden #spkmod-gamepad-modal,
		body.spkmod-ui-hidden #spkmod-players-modal,
		body.spkmod-ui-hidden #spkmod-map-modal,
		body.spkmod-ui-hidden #spkmod-stats-modal,
		body.spkmod-ui-hidden #spkmod-effects-modal,
		body.spkmod-ui-hidden #spkmod-edits-modal,
		body.spkmod-ui-hidden #spkmod-quests-modal,
		body.spkmod-ui-hidden #spkmod-jukebox-modal,
		body.spkmod-ui-hidden #spkmod-css-modal,
		body.spkmod-ui-hidden #spkmod-info-modal,
		body.spkmod-ui-hidden #spkmod-translate-picker,
		body.spkmod-ui-hidden #spkmod-jam-modal,
		body.spkmod-ui-hidden #spkmod-rhythm-modal,
		body.spkmod-ui-hidden #spkmod-jam-nearby-pill,
		body.spkmod-ui-hidden #spkmod-concert-party-toast,
		body.spkmod-ui-hidden #spkmod-concert-cam-btn,
		body.spkmod-ui-hidden #spkmod-keybinds-modal,
		body.spkmod-ui-hidden #spkmod-social-modal,
		body.spkmod-ui-hidden #spkmod-social-quickbar,
		body.spkmod-ui-hidden #spkmod-social-wheel,
		body.spkmod-ui-hidden #spkmod-social-events-modal,
		body.spkmod-ui-hidden #spkmod-photo-modal,
		body.spkmod-ui-hidden #spkmod-props-modal,
		body.spkmod-ui-hidden #spkmod-profile-modal,
		body.spkmod-ui-hidden #spkmod-achievements-modal {
			display: none !important;
		}
		body.sr-hud-hidden.spkmod-hud-keep-chat .sr-chatbox {
			display: flex !important;
		}
		#spkmod-quests-modal {
			min-width: 380px;
			max-width: 95vw;
			max-height: 80vh;
			display: flex;
			flex-direction: column;
			gap: 6px;
			padding: 8px 10px;
			box-sizing: border-box;
			position: fixed;
			z-index: 600000;
			color: #FFF;
			user-select: none;
		}
		#spkmod-quests-list::-webkit-scrollbar { width: 4px; }
		#spkmod-quests-list::-webkit-scrollbar-track { background: transparent; }
		#spkmod-quests-list::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.2); border-radius: 4px; }
		.spkmod-quest-row {
			transition: background 0.15s ease, border-color 0.15s ease;
		}
		.spkmod-quest-row:hover {
			background: rgba(255, 255, 255, 0.08) !important;
		}
		#spkmod-pq-pbar {
			margin-top: 2px;
			background: #0F0;
			height: 2px;
		}
		#spkmod-low-hp-overlay {
			position: fixed;
			top: 0; left: 0; right: 0; bottom: 0;
			pointer-events: none;
			z-index: 500000;
			box-shadow: inset 0 0 150px rgba(255, 0, 0, 0.6);
			opacity: 0;
			transition: opacity 0.5s ease-in-out;
		}
		.spkmod-low-hp-pulse {
			animation: spkmod-hp-pulse 1s infinite alternate;
		}
		@keyframes spkmod-hp-pulse {
			from { opacity: 0.5; box-shadow: inset 0 0 100px rgba(255, 0, 0, 0.5); }
			to { opacity: 1.0; box-shadow: inset 0 0 200px rgba(255, 0, 0, 0.8); }
		}
		@keyframes spkmod-rainbow-glow {
			0% { border-color: #ff3366; box-shadow: 0 0 10px rgba(255, 51, 102, 0.85); }
			20% { border-color: #ff9933; box-shadow: 0 0 10px rgba(255, 153, 51, 0.85); }
			40% { border-color: #ffff33; box-shadow: 0 0 10px rgba(255, 255, 51, 0.85); }
			60% { border-color: #33ff66; box-shadow: 0 0 10px rgba(51, 255, 102, 0.85); }
			80% { border-color: #3399ff; box-shadow: 0 0 10px rgba(51, 153, 255, 0.85); }
			100% { border-color: #cc33ff; box-shadow: 0 0 10px rgba(204, 51, 255, 0.85); }
		}
		.spkmod-rainbow-btn {
			animation: spkmod-rainbow-glow 3s infinite linear alternate !important;
			border: 2px solid #ff3366 !important;
			background: linear-gradient(135deg, rgba(255, 51, 102, 0.3), rgba(51, 153, 255, 0.3)) !important;
			position: relative;
			transition: transform 0.15s ease, filter 0.15s ease;
		}
		.spkmod-rainbow-btn:hover {
			filter: brightness(1.25);
			transform: scale(1.05);
		}
		`

	}
));


document.body.classList.remove("spkmod-ui-hidden");
lunHudElements.lowHpOverlay = buildElement("div", { id: "spkmod-low-hp-overlay" });
document.body.appendChild(lunHudElements.lowHpOverlay);

	const isMobileDevice = typeof window.speakiMobile !== "undefined" || (typeof navigator !== "undefined" && /mobi|android|iphone|ipad|ipod/i.test(navigator.userAgent));
	if (isMobileDevice) {
		document.body.classList.add("spkmod-is-mobile");
		const mobileBtnContainer = document.createElement("div");
		mobileBtnContainer.id = "spkmod-mobile-btn-container";
		mobileBtnContainer.style.cssText = "position: fixed; bottom: 65px; left: 10px; z-index: 2147483647; display: flex; flex-direction: column; gap: 6px;";
		
		const createToggleBtn = (id, icon, onClick, title = "") => {
			const btn = document.createElement("button");
			btn.id = id;
			btn.innerText = icon;
			if (title) btn.title = title;
			btn.style.cssText = "width: 38px; height: 38px; border-radius: 50%; background: rgba(0,0,0,0.65); border: 1.5px solid rgba(255,255,255,0.3); color: white; display: flex; align-items: center; justify-content: center; font-size: 16px; cursor: pointer; user-select: none; opacity: 0.85; touch-action: manipulation; box-shadow: 0 2px 8px rgba(0,0,0,0.5); transition: transform 0.1s ease;";
			
			let lastTrigger = 0;
			const handleTrigger = (e) => {
				const now = Date.now();
				if (now - lastTrigger < 250) return;
				lastTrigger = now;
				if (e) {
					e.preventDefault();
					e.stopPropagation();
				}
				btn.style.transform = "scale(0.9)";
				setTimeout(() => { btn.style.transform = ""; }, 120);
				onClick(e);
			};

			btn.addEventListener("click", handleTrigger);
			btn.addEventListener("touchend", handleTrigger, { passive: false });
			return btn;
		};

		const eyeBtn = createToggleBtn("spkmod-mobile-ui-toggle", "👁️", (e) => {
			const isHidden = document.body.classList.toggle("spkmod-ui-hidden");
			if (typeof chatLog !== 'undefined' && typeof t !== 'undefined') {
				chatLog(t(isHidden ? "uiHiddenMsg" : "uiShownMsg") || (isHidden ? "Mod UI Hidden" : "Mod UI Shown"));
			}
		}, (typeof t === "function" ? t("hkDescToggleUI") : "") || "Toggle UI Visibility");

		const muteBtn = createToggleBtn("spkmod-mobile-mute-toggle", (typeof isGameMuted === "function" && isGameMuted()) ? "🔇" : "🔊", (e) => {
			if (typeof toggleGameMute === "function") toggleGameMute();
		}, "Mute / Unmute");

		const resetBtn = createToggleBtn("spkmod-mobile-reset-toggle", "🔄", (e) => {
			if (typeof resetWindowPositions === "function") {
				resetWindowPositions();
			}
		}, (typeof t === "function" ? (t("hkDescResetPositions") || t("resetPositionsBtn")) : "") || "Reset Window Positions (F3)");

		const settingsBtn = createToggleBtn("spkmod-mobile-settings-toggle", "⚙️", (e) => {
			if (typeof toggleSettingsModal === "function") {
				toggleSettingsModal();
			} else if (lunHudElements.settingsModal) {
				const isHidden = lunHudElements.settingsModal.classList.toggle("hidden");
				if (!isHidden) {
					if (typeof positionModalNicely === "function") positionModalNicely(lunHudElements.settingsModal);
					if (typeof bringToFront === "function") bringToFront(lunHudElements.settingsModal);
					if (typeof updateHudBgDropdown === 'function') updateHudBgDropdown();
				}
			}
		}, (typeof t === "function" ? t("settings") : "") || "Settings");

		const panelBtn = createToggleBtn("spkmod-mobile-panel-toggle", "🔘", (e) => {
			const panel = document.getElementById("spkmod-panel");
			if (panel) {
				panel.classList.toggle("hidden");
			}
		}, "Action Panel");

		mobileBtnContainer.appendChild(eyeBtn);
		mobileBtnContainer.appendChild(muteBtn);
		mobileBtnContainer.appendChild(resetBtn);
		mobileBtnContainer.appendChild(settingsBtn);
		mobileBtnContainer.appendChild(panelBtn);
		document.body.appendChild(mobileBtnContainer);
	}
