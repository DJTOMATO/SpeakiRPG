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
// CINEMA MODE FLOATING PILL & VOLUME DOCK (NEAR THEATER TRIGGER)
// ============================================================================
let spkmodCinemaPillEl = null;

function spkmodUpdateCinemaFloatingPill(visible, dist) {
    if (!visible) {
        if (spkmodCinemaPillEl) spkmodCinemaPillEl.style.display = "none";
        return;
    }
    const getCinemaText = (key, fallback) => {
        if (typeof window.spkmodGetCinemaText === "function") return window.spkmodGetCinemaText(key);
        return typeof t === "function" ? t(key) : (fallback || key);
    };
    if (!spkmodCinemaPillEl) {
        const isMobile = (typeof window.speakiMobile !== "undefined") ||
            (typeof navigator !== "undefined" && /mobi|android|iphone|ipad|ipod/i.test(navigator.userAgent)) ||
            (window.innerWidth <= 800);

        let initLeft = isMobile ? Math.max(10, window.innerWidth - 300) : Math.max(10, window.innerWidth - 440);
        let initTop = isMobile ? Math.max(10, window.innerHeight - 50) : Math.max(10, window.innerHeight - 84);
        try {
            const raw = localStorage.getItem("spkmod-pos-spkmod-cinema-dock");
            if (raw) {
                const p = JSON.parse(raw);
                const l = parseFloat(p.left);
                const t = parseFloat(p.top);
                if (!isNaN(l) && !isNaN(t)) {
                    initLeft = Math.min(Math.max(0, l), window.innerWidth - 60);
                    initTop = Math.min(Math.max(0, t), window.innerHeight - 40);
                }
            }
        } catch (_) {}

        const dock = document.createElement("div");
        dock.id = "spkmod-cinema-dock";
        dock.className = "spkmod-floating-btn";
        dock.style.cssText = `position: fixed; left: ${initLeft}px; top: ${initTop}px; z-index: 2147483640; padding: ${isMobile ? '2px 8px' : '5px 12px'}; font-size: ${isMobile ? 11 : 13}px; font-weight: bold; background: rgba(26, 20, 36, 0.94); color: #e8b84b; border: 1.5px solid #e8b84b; border-radius: 22px; box-shadow: 0 4px 16px rgba(0,0,0,0.55); display: flex; align-items: center; gap: ${isMobile ? 4 : 8}px; backdrop-filter: blur(8px); user-select: none; -webkit-user-select: none; touch-action: none; cursor: default; white-space: nowrap; max-width: calc(100vw - 16px);`;

        // Prevent native HTML5 text selection & drag-and-drop ghosting
        dock.ondragstart = (e) => { e.preventDefault(); return false; };
        dock.addEventListener("dragstart", (e) => e.preventDefault());
        dock.addEventListener("wheel", (e) => e.stopPropagation(), { passive: true });
        dock.addEventListener("touchmove", (e) => e.stopPropagation(), { passive: true });

        // 0. Dedicated Drag Anchor Handle
        const anchorBtn = document.createElement("span");
        anchorBtn.id = "spkmod-cinema-dock-anchor";
        anchorBtn.innerText = "⚓";
        anchorBtn.title = (typeof t === "function" ? t("dragMenuTooltip") : "Drag to move") || "Drag to move";
        anchorBtn.style.cssText = `font-size: ${isMobile ? 12 : 14}px; cursor: grab; display: inline-flex; align-items: center; justify-content: center; padding: 1px 2px; user-select: none; -webkit-user-select: none; line-height: 1; transition: transform 0.12s ease; flex-shrink: 0;`;
        anchorBtn.onmouseenter = () => { anchorBtn.style.transform = "scale(1.2)"; };
        anchorBtn.onmouseleave = () => { anchorBtn.style.transform = "scale(1)"; };
        anchorBtn.ondragstart = (e) => { e.preventDefault(); return false; };
        dock.appendChild(anchorBtn);

        // 1. Cinema Mode Label / Button (Clickable to enter cinema)
        const modeBtn = document.createElement("span");
        modeBtn.id = "spkmod-cinema-mode-btn";
        modeBtn.style.cssText = `color: #e8b84b; font-size: ${isMobile ? 11 : 13}px; font-weight: bold; cursor: pointer; display: flex; align-items: center; gap: 4px; padding: 1px 3px; transition: transform 0.12s ease; user-select: none; -webkit-user-select: none; white-space: nowrap;`;
        modeBtn.onmouseenter = () => { modeBtn.style.transform = "scale(1.04)"; };
        modeBtn.onmouseleave = () => { modeBtn.style.transform = "scale(1)"; };
        modeBtn.ondragstart = (e) => { e.preventDefault(); return false; };
        modeBtn.innerHTML = isMobile ? "🎬 Cinema" : (getCinemaText("cinemaModeBtn") || "🎬 Monatium Cinema");
        dock.appendChild(modeBtn);

        const dockTime = document.createElement("span");
        dockTime.id = "spkmod-cinema-dock-time";
        dockTime.style.cssText = `color: #ffc94a; font-size: ${isMobile ? 10 : 11}px; font-variant-numeric: tabular-nums; opacity: 0.9; margin: 0 1px;`;
        dock.appendChild(dockTime);

        // 2. Playlist Modal Button
        const plBtn = document.createElement("button");
        plBtn.id = "spkmod-cinema-dock-pl-btn";
        plBtn.title = getCinemaText("cinemaPlaylistTitle", "Monatium Cinema Playlist");
        plBtn.style.cssText = `background: none; border: none; color: #e8b84b; font-size: ${isMobile ? 11 : 13}px; font-weight: bold; cursor: pointer; display: flex; align-items: center; justify-content: center; padding: ${isMobile ? '1px 2px' : '2px 3px'}; transition: transform 0.12s ease;`;
        plBtn.innerText = "📋";
        plBtn.onmouseenter = () => { plBtn.style.transform = "scale(1.15)"; };
        plBtn.onmouseleave = () => { plBtn.style.transform = "scale(1)"; };
        plBtn.onpointerdown = e => e.stopPropagation();
        plBtn.onmousedown = e => e.stopPropagation();
        plBtn.onclick = e => {
            e.preventDefault();
            e.stopPropagation();
            if (typeof window.spkmodToggleCinemaModal === "function") {
                window.spkmodToggleCinemaModal();
            }
        };
        dock.appendChild(plBtn);

        // 3. Playback Controls (Back, Play/Pause, Next, Repeat)
        const prevBtn = document.createElement("button");
        prevBtn.id = "spkmod-cinema-dock-prev-btn";
        prevBtn.title = getCinemaText("cinemaPrev", "Back");
        prevBtn.style.cssText = `background: none; border: none; color: #e8b84b; font-size: ${isMobile ? 11 : 12}px; cursor: pointer; padding: ${isMobile ? '1px 2px' : '2px 3px'}; transition: transform 0.12s ease;`;
        prevBtn.innerText = "⏮️";
        prevBtn.onmouseenter = () => { prevBtn.style.transform = "scale(1.2)"; };
        prevBtn.onmouseleave = () => { prevBtn.style.transform = "scale(1)"; };
        prevBtn.onpointerdown = e => e.stopPropagation();
        prevBtn.onmousedown = e => e.stopPropagation();
        prevBtn.onclick = e => {
            e.preventDefault();
            e.stopPropagation();
            if (typeof window.spkmodCinemaPrev === "function") window.spkmodCinemaPrev();
        };
        dock.appendChild(prevBtn);

        const playBtn = document.createElement("button");
        playBtn.id = "spkmod-cinema-dock-play-btn";
        playBtn.title = "Play / Pause";
        playBtn.style.cssText = `background: none; border: none; color: #e8b84b; font-size: ${isMobile ? 11 : 13}px; cursor: pointer; padding: ${isMobile ? '1px 2px' : '2px 3px'}; transition: transform 0.12s ease;`;
        playBtn.innerText = (window.spkmodCinemaIsPaused ? "▶️" : "⏸️");
        playBtn.onmouseenter = () => { playBtn.style.transform = "scale(1.2)"; };
        playBtn.onmouseleave = () => { playBtn.style.transform = "scale(1)"; };
        playBtn.onpointerdown = e => e.stopPropagation();
        playBtn.onmousedown = e => e.stopPropagation();
        playBtn.onclick = e => {
            e.preventDefault();
            e.stopPropagation();
            if (typeof window.spkmodCinemaTogglePlayPause === "function") window.spkmodCinemaTogglePlayPause();
        };
        dock.appendChild(playBtn);

        const nextBtn = document.createElement("button");
        nextBtn.id = "spkmod-cinema-dock-next-btn";
        nextBtn.title = getCinemaText("cinemaNext", "Next");
        nextBtn.style.cssText = `background: none; border: none; color: #e8b84b; font-size: ${isMobile ? 11 : 12}px; cursor: pointer; padding: ${isMobile ? '1px 2px' : '2px 3px'}; transition: transform 0.12s ease;`;
        nextBtn.innerText = "⏭️";
        nextBtn.onmouseenter = () => { nextBtn.style.transform = "scale(1.2)"; };
        nextBtn.onmouseleave = () => { nextBtn.style.transform = "scale(1)"; };
        nextBtn.onpointerdown = e => e.stopPropagation();
        nextBtn.onmousedown = e => e.stopPropagation();
        nextBtn.onclick = e => {
            e.preventDefault();
            e.stopPropagation();
            if (typeof window.spkmodCinemaNext === "function") window.spkmodCinemaNext();
        };
        dock.appendChild(nextBtn);

        const repeatBtn = document.createElement("button");
        repeatBtn.id = "spkmod-cinema-dock-repeat-btn";
        repeatBtn.title = getCinemaText("cinemaRepeat", "Repeat");
        repeatBtn.style.cssText = `background: none; border: none; color: #e8b84b; font-size: ${isMobile ? 11 : 12}px; cursor: pointer; padding: ${isMobile ? '1px 2px' : '2px 3px'}; transition: transform 0.12s ease;`;
        repeatBtn.innerText = (window.spkmodCinemaRepeatMode === "one" ? "🔂" : "🔁");
        repeatBtn.onmouseenter = () => { repeatBtn.style.transform = "scale(1.2)"; };
        repeatBtn.onmouseleave = () => { repeatBtn.style.transform = "scale(1)"; };
        repeatBtn.onpointerdown = e => e.stopPropagation();
        repeatBtn.onmousedown = e => e.stopPropagation();
        repeatBtn.onclick = e => {
            e.preventDefault();
            e.stopPropagation();
            if (typeof window.spkmodCinemaToggleRepeat === "function") window.spkmodCinemaToggleRepeat();
        };
        dock.appendChild(repeatBtn);

        // 4. Vertical Divider
        const sep = document.createElement("div");
        sep.style.cssText = `width: 1px; height: ${isMobile ? 12 : 16}px; background: rgba(232, 184, 75, 0.35); flex-shrink: 0;`;
        dock.appendChild(sep);

        // 5. Mute / Unmute Button
        const muteBtn = document.createElement("button");
        muteBtn.id = "spkmod-cinema-mute-btn";
        muteBtn.style.cssText = `background: none; border: none; color: #e8b84b; font-size: ${isMobile ? 12 : 14}px; cursor: pointer; display: flex; align-items: center; justify-content: center; padding: ${isMobile ? '1px 2px' : '2px 4px'}; transition: transform 0.12s ease; flex-shrink: 0;`;
        muteBtn.onmouseenter = () => { muteBtn.style.transform = "scale(1.2)"; };
        muteBtn.onmouseleave = () => { muteBtn.style.transform = "scale(1)"; };
        muteBtn.onpointerdown = e => e.stopPropagation();
        muteBtn.onmousedown = e => e.stopPropagation();
        muteBtn.onclick = e => {
            e.preventDefault();
            e.stopPropagation();
            if (typeof window.spkmodToggleCinemaMute === "function") {
                window.spkmodToggleCinemaMute();
            }
        };
        dock.appendChild(muteBtn);

        // 6. Volume Slider
        const volSlider = document.createElement("input");
        volSlider.id = "spkmod-cinema-vol-slider";
        volSlider.type = "range";
        volSlider.min = "0";
        volSlider.max = "100";
        volSlider.value = String(window.spkmodCinemaConfig?.volume ?? 80);
        volSlider.style.cssText = `width: ${isMobile ? 38 : 70}px; height: 5px; accent-color: #e8b84b; cursor: pointer; border-radius: 3px; outline: none; flex-shrink: 0;`;
        volSlider.onpointerdown = e => e.stopPropagation();
        volSlider.onmousedown = e => e.stopPropagation();
        volSlider.onclick = e => e.stopPropagation();
        volSlider.oninput = e => {
            e.stopPropagation();
            const val = parseInt(e.target.value, 10) || 0;
            if (typeof window.spkmodSetCinemaVolume === "function") {
                window.spkmodSetCinemaVolume(val, val === 0 ? true : false);
            }
        };
        dock.appendChild(volSlider);

        // 7. Volume % Label
        const volLabel = document.createElement("span");
        volLabel.id = "spkmod-cinema-vol-label";
        volLabel.style.cssText = `font-size: ${isMobile ? 10 : 11}px; font-weight: bold; color: #e8b84b; min-width: ${isMobile ? 22 : 28}px; text-align: right; flex-shrink: 0;`;
        dock.appendChild(volLabel);

        // Dedicated robust dragging & click distinction for the dock
        let isDragging = false;
        let startX = 0, startY = 0;
        let initialLeft = 0, initialTop = 0;
        let dragMoved = false;

        function onPointerMove(e) {
            if (!isDragging) return;
            e.preventDefault();
            const dx = e.clientX - startX;
            const dy = e.clientY - startY;
            if (Math.hypot(dx, dy) > 2) {
                dragMoved = true;
            }
            if (dragMoved) {
                const newLeft = Math.max(0, Math.min(window.innerWidth - dock.offsetWidth, initialLeft + dx));
                const newTop = Math.max(0, Math.min(window.innerHeight - dock.offsetHeight, initialTop + dy));
                dock.style.left = Math.round(newLeft) + "px";
                dock.style.top = Math.round(newTop) + "px";
                dock.style.right = "auto";
                dock.style.bottom = "auto";
            }
        }

        function onPointerUp(e) {
            if (!isDragging) return;
            isDragging = false;
            anchorBtn.style.cursor = "grab";
            document.body.style.cursor = "";

            window.removeEventListener("pointermove", onPointerMove, { passive: false });
            window.removeEventListener("pointerup", onPointerUp);
            window.removeEventListener("pointercancel", onPointerUp);
            window.removeEventListener("mousemove", onPointerMove, { passive: false });
            window.removeEventListener("mouseup", onPointerUp);

            if (e && e.pointerId && dock.releasePointerCapture) {
                try { dock.releasePointerCapture(e.pointerId); } catch (_) {}
            }

            if (dragMoved) {
                try {
                    localStorage.setItem("spkmod-pos-spkmod-cinema-dock", JSON.stringify({
                        left: dock.style.left,
                        top: dock.style.top
                    }));
                } catch (_) {}
            } else {
                if (e && e.target && (e.target === modeBtn || modeBtn.contains(e.target))) {
                    if (typeof window.spkmodToggleCinemaMode === "function") {
                        window.spkmodToggleCinemaMode(true);
                    }
                }
            }
        }

        function onPointerDown(e) {
            if (e.target.closest('#spkmod-cinema-dock-pl-btn, #spkmod-cinema-dock-prev-btn, #spkmod-cinema-dock-play-btn, #spkmod-cinema-dock-next-btn, #spkmod-cinema-dock-repeat-btn, #spkmod-cinema-mute-btn, #spkmod-cinema-vol-slider')) {
                return;
            }
            if (e.button !== undefined && e.button !== 0) return;

            e.preventDefault();
            isDragging = true;
            dragMoved = false;
            startX = e.clientX;
            startY = e.clientY;
            const rect = dock.getBoundingClientRect();
            initialLeft = rect.left;
            initialTop = rect.top;

            anchorBtn.style.cursor = "grabbing";
            document.body.style.cursor = "grabbing";

            if (e.pointerId && dock.setPointerCapture) {
                try { dock.setPointerCapture(e.pointerId); } catch (_) {}
            }

            window.addEventListener("pointermove", onPointerMove, { passive: false });
            window.addEventListener("pointerup", onPointerUp);
            window.addEventListener("pointercancel", onPointerUp);
            window.addEventListener("mousemove", onPointerMove, { passive: false });
            window.addEventListener("mouseup", onPointerUp);
        }

        dock.addEventListener("pointerdown", onPointerDown);
        dock.addEventListener("mousedown", onPointerDown);

        document.body.appendChild(dock);
        spkmodCinemaPillEl = dock;
    }

    const modeBtn = document.getElementById("spkmod-cinema-mode-btn");
    if (modeBtn) {
        const btnText = getCinemaText("cinemaModeBtn", "🎬 Monatium Cinema");
        modeBtn.innerText = btnText;
    }

    if (typeof window.spkmodSyncCinemaVolumeUI === "function") {
        window.spkmodSyncCinemaVolumeUI();
    }

    spkmodCinemaPillEl.style.display = "flex";
}

window.spkmodUpdateCinemaFloatingPill = spkmodUpdateCinemaFloatingPill;



function spkmodUpdateCinemaSpatialAudio() {
	if (!spkmodCinemaConfig.enabled || !spkmodCinemaIframe) return;

	const curZone = spkmodGetExactCinemaZone();
	spkmodApplyCinemaMapLocation(curZone);
	if (!spkmodIsCinemaZone(curZone) || (typeof spkmodIsInMinigame === "function" && spkmodIsInMinigame())) {
		if (spkmodCinemaLastVolume !== 0) {
			spkmodCinemaLastVolume = 0;
			spkmodSendYtCommand('setVolume', [0]);
			spkmodSendYtCommand('mute');
		}
		spkmodCinemaTopBarDismissed = false;
		spkmodUpdateCinemaTopBar(false);
		if (typeof window.spkmodUpdateCinemaFloatingPill === 'function') {
			window.spkmodUpdateCinemaFloatingPill(false);
		} else if (typeof spkmodUpdateCinemaFloatingPill === 'function') {
			spkmodUpdateCinemaFloatingPill(false);
		}
		return;
	}

	const playerPos = (typeof gameState !== 'undefined' && gameState?.playerContainer?.position)
		? gameState.playerContainer.position
		: null;

	if (!playerPos) return;

	const inSeats = spkmodIsPlayerInCinemaSeats(playerPos);
	if (!inSeats) {
		if (spkmodCinemaLastVolume !== 0) {
			spkmodCinemaLastVolume = 0;
			spkmodSendYtCommand('setVolume', [0]);
			spkmodSendYtCommand('mute');
		}
		spkmodCinemaTopBarDismissed = false;
		spkmodUpdateCinemaTopBar(false);
		if (typeof window.spkmodUpdateCinemaFloatingPill === 'function') {
			window.spkmodUpdateCinemaFloatingPill(false);
		} else if (typeof spkmodUpdateCinemaFloatingPill === 'function') {
			spkmodUpdateCinemaFloatingPill(false);
		}
		return;
	}

	const targetVol = spkmodCinemaConfig.muted ? 0 : spkmodCinemaConfig.volume;
	if (targetVol !== spkmodCinemaLastVolume) {
		spkmodCinemaLastVolume = targetVol;
		if (targetVol > 0) {
			spkmodSendYtCommand('unMute');
			spkmodSendYtCommand('setVolume', [targetVol]);
		} else {
			spkmodSendYtCommand('setVolume', [0]);
			spkmodSendYtCommand('mute');
		}
	}

	const dist = Math.hypot(playerPos.x - spkmodCinemaConfig.pos.x, playerPos.z - spkmodCinemaConfig.pos.z);
	if (typeof window.spkmodUpdateCinemaFloatingPill === 'function') {
		window.spkmodUpdateCinemaFloatingPill(true, dist);
	} else if (typeof spkmodUpdateCinemaFloatingPill === 'function') {
		spkmodUpdateCinemaFloatingPill(true, dist);
	}
}

let _spkmodCinemaIdleLastTickMs = 0;

function spkmodCinemaTick() {
	if (typeof document !== 'undefined' && document.hidden && !spkmodCinemaInZone) return;
	// When not actively inside the cinema, throttle idle zone/seat checks to ~10Hz instead of 144Hz
	if (!spkmodCinemaInZone) {
		const nowPerf = typeof performance !== 'undefined' ? performance.now() : Date.now();
		if (nowPerf - _spkmodCinemaIdleLastTickMs < 100) return;
		_spkmodCinemaIdleLastTickMs = nowPerf;
	}
	const curZone = spkmodGetExactCinemaZone();
	spkmodApplyCinemaMapLocation(curZone);
	const inMinigame = (typeof spkmodIsInMinigame === "function") ? spkmodIsInMinigame() : false;
	if (!spkmodIsCinemaZone(curZone) || inMinigame) {
		if (typeof spkmodFwStop === 'function' && typeof spkmodFw !== 'undefined' && spkmodFw) {
			spkmodFwStop();
		}
		if (spkmodCinemaContainer && spkmodCinemaContainer.style.display !== 'none') {
			spkmodCinemaContainer.style.display = 'none';
		}
		if (spkmodCinemaOcclusionCanvas && spkmodCinemaOcclusionCanvas.style.display !== 'none') {
			spkmodCinemaOcclusionCanvas.style.display = 'none';
		}
		if (spkmodCinemaFrameMesh && spkmodCinemaFrameMesh.visible) {
			spkmodCinemaFrameMesh.visible = false;
		}
		spkmodCinemaTopBarDismissed = false;
		spkmodUpdateCinemaTopBar(false);
		if (typeof window.spkmodUpdateCinemaFloatingPill === 'function') {
			window.spkmodUpdateCinemaFloatingPill(false);
		} else if (typeof spkmodUpdateCinemaFloatingPill === 'function') {
			spkmodUpdateCinemaFloatingPill(false);
		}
		if (spkmodCinemaInZone) {
			spkmodCinemaInZone = false;
			spkmodCinemaLeftZoneTimeMs = Date.now();
			spkmodSendYtCommand('pauseVideo');
			spkmodSendYtCommand('mute');
			spkmodSendYtCommand('setVolume', [0]);
			spkmodCinemaLastVolume = 0;
			if (typeof window.spkmodSuppressGameBgm === 'function') {
				window.spkmodSuppressGameBgm(false, "cinema");
			}
			if (spkmodCinemaModeActive && typeof window.spkmodToggleCinemaMode === 'function') {
				window.spkmodToggleCinemaMode(false);
			}
			if (spkmodCinemaModalEl && !spkmodCinemaModalEl.classList.contains('hidden')) {
				spkmodCinemaModalWasOpenBeforeLeaving = true;
				spkmodCinemaModalEl.classList.add('hidden');
				spkmodCinemaModalOpen = false;
			}
		}
		if (spkmodHasActiveCinemaMedia()) {
			spkmodUnloadCinemaMedia();
		}
		return;
	}

	const playerPos = (typeof gameState !== 'undefined' && gameState?.playerContainer?.position)
		? gameState.playerContainer.position
		: null;

	const inSeats = spkmodIsPlayerInCinemaSeats(playerPos, inMinigame, curZone);
	const shouldBeActive = spkmodCinemaConfig.enabled && inSeats;

	if (!shouldBeActive) {
		spkmodCinemaTopBarDismissed = false;
		spkmodUpdateCinemaTopBar(false);
		if (spkmodCinemaOcclusionCanvas && spkmodCinemaOcclusionCanvas.style.display !== 'none') {
			spkmodCinemaOcclusionCanvas.style.display = 'none';
		}
		if (spkmodCinemaInZone) {
			spkmodCinemaInZone = false;
			spkmodCinemaLeftZoneTimeMs = Date.now();
			if (spkmodCinemaContainer) spkmodCinemaContainer.style.display = 'none';
			if (spkmodCinemaFrameMesh) spkmodCinemaFrameMesh.visible = false;
			spkmodSendYtCommand('pauseVideo');
			spkmodSendYtCommand('mute');
			spkmodSendYtCommand('setVolume', [0]);
			spkmodCinemaLastVolume = 0;
			if (typeof window.spkmodSuppressGameBgm === 'function') {
				window.spkmodSuppressGameBgm(false, "cinema");
			}
			if (spkmodCinemaModeActive && typeof window.spkmodToggleCinemaMode === 'function') {
				window.spkmodToggleCinemaMode(false);
			}
			if (typeof window.spkmodUpdateCinemaFloatingPill === 'function') {
				window.spkmodUpdateCinemaFloatingPill(false);
			} else if (typeof spkmodUpdateCinemaFloatingPill === 'function') {
				spkmodUpdateCinemaFloatingPill(false);
			}
			if (spkmodCinemaModalEl && !spkmodCinemaModalEl.classList.contains('hidden')) {
				spkmodCinemaModalWasOpenBeforeLeaving = true;
				spkmodCinemaModalEl.classList.add('hidden');
				spkmodCinemaModalOpen = false;
			}
		} else {
			if (spkmodCinemaContainer && spkmodCinemaContainer.style.display !== 'none') {
				spkmodCinemaContainer.style.display = 'none';
			}
			if (spkmodCinemaFrameMesh && spkmodCinemaFrameMesh.visible) {
				spkmodCinemaFrameMesh.visible = false;
			}
		}

		// When outside cinema seats (in minigame, other map, or walked away):
		const isOutsideCinemaOrMinigame = !spkmodIsCinemaZone(curZone) || inMinigame;
		const isLongAway = spkmodCinemaLeftZoneTimeMs > 0 && (Date.now() - spkmodCinemaLeftZoneTimeMs >= 60000);

		// If player transitioned to another map/minigame or has been away for > 60s, completely unload the player
		if ((isOutsideCinemaOrMinigame || isLongAway) && spkmodHasActiveCinemaMedia()) {
			spkmodUnloadCinemaMedia();
		} else if ((spkmodCinemaIframe || spkmodCinemaVideoEl) && (window.spkmodCinemaLastPlayerState === 1 || window.spkmodCinemaLastPlayerState === 3)) {
			// Enforce pause & mute if still playing or buffering in background
			spkmodSendYtCommand('pauseVideo');
			spkmodSendYtCommand('mute');
			spkmodSendYtCommand('setVolume', [0]);
			spkmodCinemaLastVolume = 0;
		}
		return;
	}

	if (!spkmodCinemaScreenObject) {
		if (spkmodGetThreeIfReady() && typeof gameState !== 'undefined' && gameState?.camera && gameState?.scene) {
			spkmodInitCinema();
		}
		return;
	}

	if (!spkmodCinemaInZone) {
		spkmodCinemaInZone = true;
		if (spkmodCinemaContainer) spkmodCinemaContainer.style.display = '';
		if (spkmodCinemaFrameMesh) {
			if (typeof gameState !== 'undefined' && gameState?.scene && spkmodCinemaFrameMesh.parent !== gameState.scene) {
				try { gameState.scene.add(spkmodCinemaFrameMesh); } catch (_) {}
			}
			spkmodCinemaFrameMesh.visible = true;
		}
		if (spkmodCinemaOcclusionCanvas && spkmodCinemaConfig.occlusion) {
			spkmodCinemaOcclusionCanvas.style.display = '';
		}

		// 1. Resume existing track without restarting or re-seeking if briefly stepped away (< 60s) in the same cinema map
		const curZone = spkmodGetExactCinemaZone();
		const wasInSameMap = spkmodIsCinemaZone(curZone) && !spkmodIsInMinigame();
		const wasBrieflyAway = wasInSameMap && spkmodCinemaLeftZoneTimeMs > 0 && (Date.now() - spkmodCinemaLeftZoneTimeMs < 60000);
		if (window.spkmodCinemaAnniversaryLocked) {
			window.spkmodSetCinemaAnniversaryLock(true);
		} else if (spkmodCinemaCurrentVideo && spkmodHasActiveCinemaMedia() && wasBrieflyAway) {
			spkmodSendYtCommand('playVideo');
		} else {
			spkmodSyncCinemaPlayback(true);
		}

		// 2. Unmute and restore volume immediately
		const isMuted = !!window.spkmodCinemaConfig?.muted;
		const vol = isMuted ? 0 : (window.spkmodCinemaConfig?.volume ?? 80);
		if (!isMuted) {
			spkmodSendYtCommand('unMute');
			spkmodSendYtCommand('setVolume', [vol]);
		} else {
			spkmodSendYtCommand('mute');
			spkmodSendYtCommand('setVolume', [0]);
		}
		spkmodCinemaLastVolume = vol;

		// 3. Mute game BGM while in cinema
		if (!isMuted && typeof window.spkmodSuppressGameBgm === 'function') {
			window.spkmodSuppressGameBgm(true, "cinema");
		}

		// 4. Remember & restore playlist modal if it was open before leaving
		if (spkmodCinemaModalWasOpenBeforeLeaving) {
			window.spkmodToggleCinemaModal(true);
		}
	}

	const now = Date.now();
	if (now - spkmodCinemaLastSyncCheckMs > 1000) {
		spkmodCinemaLastSyncCheckMs = now;
		if (spkmodHasActiveCinemaMedia()) {
			spkmodSendYtCommand('getCurrentTime');
		}

		if (window.spkmodCinemaAnniversaryLocked) {
			// In lockdown mode: if anniversary video ends or unloads, keep it looping
			if (!spkmodCinemaCurrentVideo || !spkmodHasActiveCinemaMedia()) {
				window.spkmodSetCinemaAnniversaryLock(true);
			} else if (window.spkmodCinemaLastPlayerState === 0) {
				spkmodSendYtCommand('seekTo', [0, true]);
				spkmodSendYtCommand('playVideo');
				spkmodCinemaCurrentVideoStartTimeMs = Date.now();
			}
		} else if (spkmodCinemaManualTrackIndex === null) {
			// SYNC MODE: Auto-tune when schedule transitions to next track
			if (!spkmodCinemaCurrentVideo || !spkmodHasActiveCinemaMedia()) {
				spkmodSyncCinemaPlayback(true);
			} else {
				const synced = spkmodGetCinemaSyncedTrack();
				if (synced && synced.track.id !== spkmodCinemaCurrentVideo) {
					console.log(`[SpeakiMod+] Broadcast schedule transitioned from ${spkmodCinemaCurrentVideo} to ${synced.track.id}. Auto-tuning...`);
					spkmodSyncCinemaPlayback(false);
				}
			}
		} else {
			// MANUAL MODE: Watchdog for frozen/stalled playback past track duration
			if (!spkmodCinemaIsPaused && spkmodCinemaCurrentVideo) {
				const list = (spkmodCinemaPlaylists[spkmodCinemaActiveTab] && spkmodCinemaPlaylists[spkmodCinemaActiveTab].length > 0)
					? spkmodCinemaPlaylists[spkmodCinemaActiveTab]
					: (spkmodCinemaLoadedPlaylist || []);
				const curIdx = spkmodGetCinemaCurrentTrackIndex();
				const curTrack = list[curIdx];
				const dur = (curTrack && curTrack.duration > 0) ? curTrack.duration : (curTrack?.baseDuration || (spkmodCinemaActiveTab === 'songs' ? 210 : 300));
				const elapsedSec = (now - spkmodCinemaCurrentVideoStartTimeMs) / 1000;
				const isYtPlaying = (window.spkmodCinemaLastPlayerState === 1);
				if (!curTrack?.isLiveStream && !curTrack?.isStream && !isYtPlaying && elapsedSec > (dur + 2)) {
					console.log(`[SpeakiMod+] Watchdog: ${curTrack?.title || 'track'} exceeded duration (${elapsedSec}s > ${dur}s). Advancing naturally...`);
					spkmodAdvanceCinemaTrack("watchdog");
				}
			}
		}
	}

	if (now - spkmodCinemaLastTimeUpdateMs > 500) {
		spkmodCinemaLastTimeUpdateMs = now;
		if (typeof spkmodUpdateCinemaTimeDisplay === 'function') {
			spkmodUpdateCinemaTimeDisplay();
		}
	}

	spkmodUpdateCinemaSpatialAudio();

	// Automatically show top HUD bar inside cinema area unless dismissed by player
	if (!spkmodCinemaTopBarDismissed) {
		spkmodUpdateCinemaTopBar(true);
	}

	if (spkmodCinemaRenderer && spkmodCinemaScene && gameState?.camera) {
		spkmodCinemaScene.updateMatrixWorld(true);
		if (gameState.camera.parent === null) {
			gameState.camera.updateMatrixWorld();
		} else {
			gameState.camera.updateWorldMatrix(true, false);
		}
		if (gameState.camera.matrixWorldInverse) {
			gameState.camera.matrixWorldInverse.copy(gameState.camera.matrixWorld).invert();
		}
		spkmodCinemaRenderer.render(spkmodCinemaScene, gameState.camera);
		if (spkmodCinemaConfig.occlusion && typeof spkmodRenderCinemaOcclusion === 'function') {
			spkmodRenderCinemaOcclusion();
		} else if (spkmodCinemaOcclusionCanvas && spkmodCinemaOcclusionCanvas.style.display !== 'none') {
			spkmodCinemaOcclusionCanvas.style.display = 'none';
		}
	}
}

function spkmodStartCinemaLoop() {
	if (spkmodCinemaRenderLoopId) return;
	function loop() {
		spkmodCinemaRenderLoopId = requestAnimationFrame(loop);
		try {
			spkmodCinemaTick();
		} catch (err) {
			if (!window._spkmodCinemaLastTickErrMs || (Date.now() - window._spkmodCinemaLastTickErrMs) > 5000) {
				window._spkmodCinemaLastTickErrMs = Date.now();
				console.warn("[SpeakiMod+] Cinema tick error:", err);
			}
		}
	}
	spkmodCinemaRenderLoopId = requestAnimationFrame(loop);
}

function spkmodUpdateCinemaTopBar(visible) {
	let hudBar = document.getElementById('spkmod-cinema-hud-bar');
	if (!visible) {
		if (hudBar) hudBar.style.display = 'none';
		return;
	}
	if (!hudBar) {
		const isMobile = (typeof window.speakiMobile !== "undefined") ||
			(typeof navigator !== "undefined" && /mobi|android|iphone|ipad|ipod/i.test(navigator.userAgent)) ||
			(window.innerWidth <= 800);

		hudBar = document.createElement('div');
		hudBar.id = 'spkmod-cinema-hud-bar';
		hudBar.style.cssText = `position: fixed; top: ${isMobile ? 6 : 14}px; left: 50%; transform: translateX(-50%); z-index: 2147483640; background: rgba(18, 14, 26, 0.94); backdrop-filter: blur(8px); border: 1px solid rgba(232, 184, 75, 0.6); border-radius: 8px; padding: ${isMobile ? '3px 8px' : '5px 12px'}; display: flex; align-items: center; gap: ${isMobile ? 5 : 8}px; box-shadow: 0 4px 18px rgba(0,0,0,0.6); color: #fff; font-size: ${isMobile ? 11 : 12}px; font-weight: bold; pointer-events: auto; max-width: calc(100vw - 16px); white-space: nowrap; overflow: hidden;`;
		document.body.appendChild(hudBar);

		const title = window.spkmodCurrentCinemaTitle || "Monatium Cinema";
		const isMuted = !!window.spkmodCinemaConfig?.muted;
		const vol = window.spkmodCinemaConfig?.volume ?? 80;
		const repText = (spkmodCinemaRepeatMode === "one")
			? getCinemaText("cinemaRepeatOne")
			: (spkmodCinemaRepeatMode === "all" ? getCinemaText("cinemaRepeatAll") : getCinemaText("cinemaRepeatOff"));
		hudBar.innerHTML = `
			<span id="spkmod-cinema-hud-now-playing-container" style="display:inline-flex;align-items:center;gap:4px;min-width:0;max-width:${isMobile ? 'min(150px, 20vw)' : 'min(240px, 28vw)'};white-space:nowrap;overflow:hidden;text-overflow:ellipsis;flex-shrink:1;">🎬 <strong id="spkmod-cinema-hud-now-playing-label" style="flex-shrink:0;">${getCinemaText("cinemaNowPlaying")}:</strong> <span id="spkmod-cinema-hud-title" style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${title}</span></span>
			<span id="spkmod-cinema-hud-time" style="color:#e8b84b;font-size:${isMobile ? 10 : 11}px;margin:0 2px;flex-shrink:0;font-variant-numeric:tabular-nums;font-weight:700;"></span>
			<div style="width: 1px; height: 14px; background: rgba(232, 184, 75, 0.4); margin: 0 2px; flex-shrink: 0;"></div>
			<button id="spkmod-cinema-hud-prev-btn" title="${getCinemaText("cinemaPrev")}" style="background:none;border:none;color:#ffc94a;font-size:${isMobile ? 11 : 13}px;cursor:pointer;padding:2px 3px;flex-shrink:0;">⏮️</button>
			<button id="spkmod-cinema-hud-play-btn" title="Play / Pause" style="background:none;border:none;color:#ffc94a;font-size:${isMobile ? 11 : 13}px;cursor:pointer;padding:2px 3px;flex-shrink:0;">${spkmodCinemaIsPaused ? "▶️" : "⏸️"}</button>
			<button id="spkmod-cinema-hud-next-btn" title="${getCinemaText("cinemaNext")}" style="background:none;border:none;color:#ffc94a;font-size:${isMobile ? 11 : 13}px;cursor:pointer;padding:2px 3px;flex-shrink:0;">⏭️</button>
			<button id="spkmod-cinema-hud-repeat-btn" title="${repText}" style="background:none;border:none;color:${spkmodCinemaRepeatMode !== 'off' ? '#ffc94a' : '#7c6894'};font-size:${isMobile ? 11 : 13}px;cursor:pointer;padding:2px 3px;flex-shrink:0;">${spkmodCinemaRepeatMode === 'one' ? '🔂' : '🔁'}</button>
			<button id="spkmod-cinema-hud-playlist-btn" title="${getCinemaText("cinemaPlaylistBtn")}" style="background:#3e3052;color:#ffdf79;border:1.5px solid #e8b84b;border-radius:6px;cursor:pointer;padding:${isMobile ? '1px 5px' : '2px 7px'};font-size:${isMobile ? 10 : 11}px;font-weight:700;white-space:nowrap;flex-shrink:0;transition:all 0.15s ease;">📋 <span id="spkmod-cinema-hud-playlist-text">${getCinemaText("cinemaPlaylistBtn")}</span></button>
			<div style="width: 1px; height: 14px; background: rgba(232, 184, 75, 0.4); margin: 0 2px; flex-shrink: 0;"></div>
			<button id="spkmod-cinema-hud-mute-btn" title="${isMuted ? getCinemaText("cinemaUnmute") : getCinemaText("cinemaMute")}" style="background:none;border:none;color:#e8b84b;font-size:${isMobile ? 12 : 14}px;cursor:pointer;padding:2px 2px;flex-shrink:0;">${(isMuted || vol === 0) ? "🔇" : "🔊"}</button>
			<input id="spkmod-cinema-hud-vol-slider" type="range" min="0" max="100" value="${vol}" style="width:${isMobile ? 38 : 65}px;height:5px;accent-color:#e8b84b;cursor:pointer;flex-shrink:0;">
			<span id="spkmod-cinema-hud-vol-label" style="font-size:${isMobile ? 10 : 11}px;color:#e8b84b;min-width:${isMobile ? 22 : 26}px;flex-shrink:0;">${isMuted ? "0%" : vol + "%"}</span>
			<button id="spkmod-cinema-exit-btn" style="padding:${isMobile ? '2px 7px' : '3px 10px'}; font-size:${isMobile ? 11 : 12}px; cursor: pointer; background: #e8b84b; color: #120e1a; font-weight: bold; border-radius: 6px; border: 1.5px solid #ffd56b; margin-left: 2px; white-space: nowrap; flex-shrink: 0; box-shadow: 0 2px 6px rgba(0,0,0,0.3); transition:all 0.15s ease;">${isMobile ? "✕ Exit" : getCinemaText("cinemaExitBtn")}</button>
		`;

		hudBar.addEventListener("wheel", e => e.stopPropagation(), { passive: true });
		hudBar.addEventListener("touchmove", e => e.stopPropagation(), { passive: true });

		const exitBtn = hudBar.querySelector('#spkmod-cinema-exit-btn');
		if (exitBtn) {
			exitBtn.onclick = () => {
				spkmodCinemaTopBarDismissed = true;
				spkmodUpdateCinemaTopBar(false);
				if (spkmodCinemaModeActive) {
					window.spkmodToggleCinemaMode(false);
				}
			};
		}
		const hudMute = hudBar.querySelector('#spkmod-cinema-hud-mute-btn');
		if (hudMute) hudMute.onclick = () => window.spkmodToggleCinemaMute();
		const hudSlider = hudBar.querySelector('#spkmod-cinema-hud-vol-slider');
		if (hudSlider) {
			hudSlider.oninput = e => {
				const val = parseInt(e.target.value, 10) || 0;
				window.spkmodSetCinemaVolume(val, val === 0 ? true : false);
			};
		}
		const hudPrev = hudBar.querySelector('#spkmod-cinema-hud-prev-btn');
		if (hudPrev) hudPrev.onclick = () => window.spkmodCinemaPrev();
		const hudPlay = hudBar.querySelector('#spkmod-cinema-hud-play-btn');
		if (hudPlay) hudPlay.onclick = () => window.spkmodCinemaTogglePlayPause();
		const hudNext = hudBar.querySelector('#spkmod-cinema-hud-next-btn');
		if (hudNext) hudNext.onclick = () => window.spkmodCinemaNext();
		const hudRepeat = hudBar.querySelector('#spkmod-cinema-hud-repeat-btn');
		if (hudRepeat) hudRepeat.onclick = () => window.spkmodCinemaToggleRepeat();
		const hudPl = hudBar.querySelector('#spkmod-cinema-hud-playlist-btn');
		if (hudPl) hudPl.onclick = () => window.spkmodToggleCinemaModal();
	}
	if (hudBar.style.display !== 'flex') {
		hudBar.style.display = 'flex';
		spkmodUpdateCinemaPlaybackUI();
	}
}
window.spkmodUpdateCinemaTopBar = spkmodUpdateCinemaTopBar;

window.spkmodToggleCinemaMode = function(explicit) {
	spkmodCinemaModeActive = explicit !== undefined ? explicit : !spkmodCinemaModeActive;

	if (spkmodCinemaContainer) {
		spkmodCinemaContainer.style.pointerEvents = spkmodCinemaModeActive ? 'auto' : 'none';
	}
	const screenEl = document.getElementById('spkmod-cinema-screen');
	if (screenEl) {
		screenEl.style.pointerEvents = spkmodCinemaModeActive ? 'auto' : 'none';
	}

	if (spkmodCinemaModeActive) {
		if (document.pointerLockElement) {
			try { document.exitPointerLock(); } catch (_) {}
		}
		spkmodCinemaTopBarDismissed = false;
		spkmodUpdateCinemaTopBar(true);
		if (!window.spkmodCinemaConfig?.muted && typeof window.spkmodSuppressGameBgm === 'function') {
			window.spkmodSuppressGameBgm(true, "cinema");
		}
	} else {
		spkmodCinemaTopBarDismissed = true;
		spkmodUpdateCinemaTopBar(false);
		if (!spkmodCinemaInZone && typeof window.spkmodSuppressGameBgm === 'function') {
			window.spkmodSuppressGameBgm(false, "cinema");
		}
	}
};

window.addEventListener('keydown', e => {
	if (e.key === 'Escape') {
		if (spkmodCinemaModeActive) {
			window.spkmodToggleCinemaMode(false);
		} else {
			spkmodCinemaTopBarDismissed = true;
			spkmodUpdateCinemaTopBar(false);
		}
		if (spkmodCinemaModalEl && !spkmodCinemaModalEl.classList.contains('hidden')) {
			window.spkmodToggleCinemaModal(false);
		}
	}
});

window.addEventListener('message', e => {
	try {
		if (spkmodCinemaIsDirectVideo) return;
		if (!spkmodCinemaIframe || !spkmodCinemaIframe.contentWindow || e.source !== spkmodCinemaIframe.contentWindow) return;
		if (e.origin && !/^https:\/\/(?:(?:www|m)\.)?youtube(?:-nocookie)?\.com$/i.test(e.origin)) return;

		const data = typeof e.data === 'string' ? JSON.parse(e.data) : e.data;
		if (!data || typeof data !== 'object') return;
		spkmodCinemaYtReady = true;

		// 1. Capture dynamic duration & metadata from YouTube player delivery
		let ytDur = 0;
		let ytVid = null;
		let ytTitle = null;
		let ytAuthor = null;

		if (data.info && typeof data.info === 'object') {
			if (typeof data.info.duration === 'number' && data.info.duration > 0) {
				ytDur = Math.round(data.info.duration);
			}
			if (data.info.videoData) {
				ytVid = data.info.videoData.video_id || null;
				ytTitle = data.info.videoData.title || null;
				ytAuthor = data.info.videoData.author || null;
			}
		}

		const activeList = (spkmodCinemaPlaylists[spkmodCinemaActiveTab] && spkmodCinemaPlaylists[spkmodCinemaActiveTab].length > 0)
			? spkmodCinemaPlaylists[spkmodCinemaActiveTab]
			: (spkmodCinemaLoadedPlaylist || []);
		const activeTrack = spkmodCinemaCurrentVideo
			? activeList.find(t => t.id === spkmodCinemaCurrentVideo)
			: null;
		if (ytVid && spkmodCinemaCurrentVideo && !activeTrack?.isChannelLive && ytVid !== spkmodCinemaCurrentVideo) {
			return;
		}

		if (ytDur > 0 || ytTitle || ytVid) {
			const targetId = ytVid || spkmodCinemaCurrentVideo;
			if (targetId) {
				const targetTrack = activeList.find(t => t.id === targetId || (t.isChannelLive && spkmodCinemaCurrentVideo === t.id));
				if (targetTrack) {
					let changed = false;
					if (ytVid && targetTrack.isChannelLive && targetTrack.liveVideoId !== ytVid) {
						targetTrack.liveVideoId = ytVid;
						changed = true;
					}
					if (ytDur > 0 && !targetTrack.isLiveStream) {
						if (!targetTrack.duration || targetTrack.duration <= 0 || Math.abs(targetTrack.duration - ytDur) > 3) {
							targetTrack.duration = ytDur;
							targetTrack.baseDuration = ytDur;
							targetTrack.isStream = false;
							changed = true;
							try { localStorage.setItem('spkmod_cinema_dur_' + targetTrack.id, String(ytDur)); } catch (_) {}
						}
					}
					if (ytTitle && (!targetTrack.title || targetTrack.title === 'Movie' || targetTrack.title === targetTrack.id)) {
						targetTrack.title = ytTitle;
						changed = true;
						try { localStorage.setItem('spkmod_cinema_title_' + targetTrack.id, ytTitle); } catch (_) {}
					}
					if (ytAuthor && !targetTrack.author) {
						targetTrack.author = ytAuthor;
						changed = true;
						try { localStorage.setItem('spkmod_cinema_author_' + targetTrack.id, ytAuthor); } catch (_) {}
					}
					if (changed) {
						window.spkmodCurrentCinemaTitle = targetTrack.title || "Monatium Cinema";
						if (typeof spkmodRenderCinemaModalList === 'function' && spkmodIsCinemaModalOpen()) {
							spkmodRenderCinemaModalList();
						}
						if (typeof spkmodUpdateCinemaPlaybackUI === 'function') {
							spkmodUpdateCinemaPlaybackUI();
						}
					}
				}
			}
		}

		// 2. Extract playerState and currentTime from onStateChange, infoDelivery, and initialDelivery
		let playerState = null;
		if (data.event === 'onStateChange') {
			if (typeof data.info === 'number') {
				playerState = data.info;
			} else if (data.info && typeof data.info.playerState === 'number') {
				playerState = data.info.playerState;
			}
		} else if ((data.event === 'infoDelivery' || data.event === 'initialDelivery') && data.info && typeof data.info.playerState === 'number') {
			playerState = data.info.playerState;
		}

		const prevPlayerState = window.spkmodCinemaLastPlayerState;
		if (playerState !== null) {
			window.spkmodCinemaLastPlayerState = playerState;
		}

		// When player is outside cinema seats (e.g. minigame, other map, or walked away),
		// strictly prevent background playback, time counting, and auto-advancing:
		if (!spkmodCinemaInZone) {
			if (playerState === 1 || playerState === 3 || data.event === 'onReady' || data.event === 'initialDelivery') {
				spkmodSendYtCommand('pauseVideo');
				spkmodSendYtCommand('mute');
				spkmodSendYtCommand('setVolume', [0]);
				spkmodCinemaLastVolume = 0;
			}
			return; // Drop playback advance and UI updates while outside the cinema
		}

		// Ensure YouTube is unmuted and volume applied when player initializes or starts playing.
		// Never re-post { event: 'listening' } here — YouTube replies with 'initialDelivery',
		// which would cause an infinite postMessage feedback loop.
		if (data.event === 'onReady' || data.event === 'initialDelivery' || (playerState === 1 && prevPlayerState !== 1)) {
			if (spkmodCinemaInZone && !window.spkmodCinemaConfig?.muted) {
				spkmodSendYtCommand('unMute');
				const vol = window.spkmodCinemaConfig?.volume ?? 80;
				spkmodSendYtCommand('setVolume', [vol]);
				spkmodCinemaLastVolume = vol;
			}
			spkmodSendYtCommand('getDuration');
		}

		if (data.event === 'onError') {
			const curIdx = spkmodGetCinemaCurrentTrackIndex();
			const curTrack = activeList[curIdx];
			if (curTrack) {
				curTrack.isOffline = true;
				curTrack.isEnded = true;
				console.log(`[SpeakiMod+] Track ${curTrack.title || curTrack.id} (${curTrack.id}) error. Advancing to next track...`);
			}
			spkmodAdvanceCinemaTrack("error");
			return;
		}

		const curTime = (data.info && typeof data.info.currentTime === 'number') ? data.info.currentTime : null;
		const durTime = (data.info && typeof data.info.duration === 'number') ? data.info.duration : null;

		const effectiveState = (playerState !== null) ? playerState : window.spkmodCinemaLastPlayerState;
		const ignoreUnstartedZero = (curTime === 0 && (effectiveState === -1 || effectiveState === undefined || effectiveState === null) && (window.spkmodCinemaCurrentVideoTimeSec || 0) > 1);
		if (curTime !== null && curTime >= 0 && !ignoreUnstartedZero) {
			window.spkmodCinemaCurrentVideoTimeSec = curTime;
			spkmodCinemaCurrentVideoStartTimeMs = Date.now() - (curTime * 1000);
			if (typeof spkmodUpdateCinemaTimeDisplay === 'function') {
				spkmodUpdateCinemaTimeDisplay();
			}
		}

		const list = (spkmodCinemaPlaylists[spkmodCinemaActiveTab] && spkmodCinemaPlaylists[spkmodCinemaActiveTab].length > 0)
			? spkmodCinemaPlaylists[spkmodCinemaActiveTab]
			: (spkmodCinemaLoadedPlaylist || []);
		const curIdx = spkmodGetCinemaCurrentTrackIndex();
		const curTrack = list[curIdx];
		const isStreamTrack = !!(curTrack && (curTrack.isStream || curTrack.isLiveStream || curTrack.duration === 0));
		const knownDur = (durTime && durTime > 0) ? durTime : ((curTrack && curTrack.duration > 0) ? curTrack.duration : (curTrack?.baseDuration || 0));

		// Livestreams do NOT have a fixed end time; never treat a stream as ended via isAtEnd
		const isAtEnd = !isStreamTrack && (curTime !== null && knownDur > 2 && curTime >= (knownDur - 1.0));

		if (playerState === 0 || isAtEnd || (playerState === 2 && isAtEnd)) { // ENDED
			spkmodAdvanceCinemaTrack(playerState === 0 ? "ended_event" : "at_end_time");
			return;
		} else if (playerState === 1) { // PLAYING
			const list = (spkmodCinemaPlaylists[spkmodCinemaActiveTab] && spkmodCinemaPlaylists[spkmodCinemaActiveTab].length > 0)
				? spkmodCinemaPlaylists[spkmodCinemaActiveTab]
				: (spkmodCinemaLoadedPlaylist || []);
			const curIdx = spkmodGetCinemaCurrentTrackIndex();
			const curTrack = list[curIdx];
			if (curTrack && (curTrack.duration === 0 || curTrack.isStream)) {
				curTrack.isActiveLive = true;
				curTrack.isOffline = false;
				curTrack.isEnded = false;
			}
			if (spkmodCinemaIsPaused) {
				spkmodCinemaIsPaused = false;
				spkmodUpdateCinemaPlaybackUI();
			}
		} else if (playerState === 2) { // PAUSED
			if (!spkmodCinemaIsPaused) {
				spkmodCinemaIsPaused = true;
				spkmodUpdateCinemaPlaybackUI();
			}
		}
	} catch (_) {}
});

window.addEventListener('resize', () => {
	if (spkmodCinemaRenderer) {
		spkmodCinemaRenderer.setSize(window.innerWidth, window.innerHeight);
	}
	if (spkmodCinemaOcclusionRenderer) {
		spkmodCinemaOcclusionRenderer.setSize(window.innerWidth, window.innerHeight);
	}
});

window.spkmodLoadMoviesPlaylist = spkmodLoadMoviesPlaylist;
window.spkmodLoadSongsPlaylist = spkmodLoadSongsPlaylist;
window.spkmodSwitchCinemaTab = spkmodSwitchCinemaTab;
window.spkmodSendYtCommand = spkmodSendYtCommand;
window.spkmodSyncCinemaPlayback = spkmodSyncCinemaPlayback;
window.spkmodInitCinema = spkmodInitCinema;
window.spkmodCinemaConfig = spkmodCinemaConfig;

window.spkmodSetCinema = function(x = 75.0, y = 4.2, z = 32.5, rotY = 1.6000) {
	if (typeof x === "number") window.spkmodCinemaConfig.pos.x = x;
	if (typeof y === "number") window.spkmodCinemaConfig.pos.y = y;
	if (typeof z === "number") window.spkmodCinemaConfig.pos.z = z;
	if (typeof rotY === "number") window.spkmodCinemaConfig.rotationY = rotY;
	if (spkmodGetExactCinemaZone() === 1) {
		spkmodCinemaZone1Location = {
			pos: Object.assign({}, window.spkmodCinemaConfig.pos),
			rotationY: window.spkmodCinemaConfig.rotationY,
			width: window.spkmodCinemaConfig.width,
			height: window.spkmodCinemaConfig.height
		};
	}
	localStorage.setItem("spkmod-cinema-pos", JSON.stringify({
		x: window.spkmodCinemaConfig.pos.x,
		y: window.spkmodCinemaConfig.pos.y,
		z: window.spkmodCinemaConfig.pos.z,
		rotationY: window.spkmodCinemaConfig.rotationY
	}));
	if (spkmodCinemaScreenObject) {
		spkmodCinemaScreenObject.position.set(window.spkmodCinemaConfig.pos.x, window.spkmodCinemaConfig.pos.y, window.spkmodCinemaConfig.pos.z);
		spkmodCinemaScreenObject.rotation.y = window.spkmodCinemaConfig.rotationY;
	}
	if (spkmodCinemaFrameMesh) {
		spkmodCinemaFrameMesh.position.set(window.spkmodCinemaConfig.pos.x, window.spkmodCinemaConfig.pos.y, window.spkmodCinemaConfig.pos.z);
		spkmodCinemaFrameMesh.rotation.y = window.spkmodCinemaConfig.rotationY;
	}
	if (spkmodCinemaOccluderMesh) {
		spkmodCinemaOccluderMesh.position.set(window.spkmodCinemaConfig.pos.x, window.spkmodCinemaConfig.pos.y, window.spkmodCinemaConfig.pos.z);
		spkmodCinemaOccluderMesh.rotation.y = window.spkmodCinemaConfig.rotationY;
	}
	if (typeof chatLog === "function") {
		chatLog(`🎬 Cinema moved to (${window.spkmodCinemaConfig.pos.x}, ${window.spkmodCinemaConfig.pos.y}, ${window.spkmodCinemaConfig.pos.z})`);
	}
	console.log("[Cinema] Position updated:", window.spkmodCinemaConfig.pos, "RotY:", window.spkmodCinemaConfig.rotationY);
};

window.spkmodGetCinemaStatus = function() {
	const playerPos = (typeof gameState !== 'undefined' && gameState?.playerContainer?.position) ? gameState.playerContainer.position : null;
	const dist = playerPos ? Math.hypot(playerPos.x - window.spkmodCinemaConfig.pos.x, playerPos.z - window.spkmodCinemaConfig.pos.z) : null;
	const inSeats = spkmodIsPlayerInCinemaSeats(playerPos);
	const curIdx = spkmodGetCinemaCurrentTrackIndex();
	const status = {
		zone: spkmodGetExactCinemaZone(),
		inMinigame: spkmodIsInMinigame(),
		playerPos: playerPos ? { x: Number(playerPos.x.toFixed(2)), y: Number(playerPos.y.toFixed(2)), z: Number(playerPos.z.toFixed(2)) } : null,
		cinemaPos: window.spkmodCinemaConfig.pos,
		rotationY: window.spkmodCinemaConfig.rotationY,
		distToCinema: dist !== null ? Number(dist.toFixed(2)) + "m" : "unknown",
		enabled: window.spkmodCinemaConfig.enabled,
		muted: !!window.spkmodCinemaConfig.muted,
		volume: window.spkmodCinemaConfig.volume,
		inSeats: inSeats,
		inPillRange: inSeats && window.spkmodCinemaConfig.enabled,
		inRenderRange: inSeats && window.spkmodCinemaConfig.enabled,
		screenObjectCreated: !!spkmodCinemaScreenObject,
		cinemaModeActive: spkmodCinemaModeActive,
		repeatMode: spkmodCinemaRepeatMode,
		currentVideo: spkmodCinemaCurrentVideo,
		currentTrackIndex: curIdx,
		isPaused: spkmodCinemaIsPaused,
		isManual: spkmodCinemaManualTrackIndex !== null,
		activeTab: spkmodCinemaActiveTab,
		playlistCount: spkmodCinemaLoadedPlaylist ? spkmodCinemaLoadedPlaylist.length : 0
	};
	console.table(status);
	return status;
};

window.spkmodToggleCinemaModal = spkmodToggleCinemaModal;
window.spkmodOpenCinemaModal = spkmodOpenCinemaModal;
window.spkmodUpdateCinemaTopBar = spkmodUpdateCinemaTopBar;
window.spkmodCinemaToggleRepeat = spkmodCinemaToggleRepeat;
window.spkmodPlayCinemaTrackIndex = spkmodPlayCinemaTrackIndex;
window.spkmodCinemaPlay = spkmodCinemaPlay;
window.spkmodCinemaPause = spkmodCinemaPause;
window.spkmodCinemaTogglePlayPause = spkmodCinemaTogglePlayPause;
window.spkmodCinemaPrev = spkmodCinemaPrev;
window.spkmodCinemaNext = spkmodCinemaNext;
window.spkmodCinemaSyncSchedule = spkmodCinemaSyncSchedule;
window.spkmodRenderCinemaModalList = spkmodRenderCinemaModalList;
window.spkmodUpdateCinemaPlaybackUI = spkmodUpdateCinemaPlaybackUI;

function spkmodUpdateCinemaI18n() {
	// 1. Settings Panel elements (if created)
	if (typeof lunPanelElements !== "undefined") {
		if (lunPanelElements.cinemaToggleLabel) {
			lunPanelElements.cinemaToggleLabel.innerText = "🎬 " + getCinemaText("cinemaTitle");
			lunPanelElements.cinemaToggleLabel.title = getCinemaText("cinemaDesc");
		}
		if (lunPanelElements.cinemaMuteBtn) {
			const isMuted = !!window.spkmodCinemaConfig?.muted;
			lunPanelElements.cinemaMuteBtn.title = isMuted ? getCinemaText("cinemaUnmute") : getCinemaText("cinemaMute");
		}
		if (lunPanelElements.cinemaVolumeLabel) {
			lunPanelElements.cinemaVolumeLabel.innerText = "🔊 " + getCinemaText("cinemaVolumeLabel") + ":";
		}
		if (lunPanelElements.cinemaReloadBtn) {
			lunPanelElements.cinemaReloadBtn.innerText = "🔄 " + getCinemaText("cinemaReloadPlaylist");
			lunPanelElements.cinemaReloadBtn.title = getCinemaText("cinemaReloadPlaylist");
		}
		if (lunPanelElements.cinemaOcclusionLabel) {
			lunPanelElements.cinemaOcclusionLabel.innerText = "👥 " + (getCinemaText("cinemaOcclusionToggle") || "Spiki Occlusion (Avatars block screen)");
		}
	}

	// 2. Floating Dock (spkmod-cinema-dock)
	const anchorBtn = document.getElementById("spkmod-cinema-dock-anchor");
	if (anchorBtn) {
		anchorBtn.title = (typeof t === "function" ? t("dragMenuTooltip") : "Drag to move") || "Drag to move";
	}
	const modeBtn = document.getElementById("spkmod-cinema-mode-btn");
	if (modeBtn) {
		modeBtn.innerText = getCinemaText("cinemaModeBtn");
	}
	const dockPlBtn = document.getElementById("spkmod-cinema-dock-pl-btn");
	if (dockPlBtn) dockPlBtn.title = getCinemaText("cinemaPlaylistTitle");
	const dockPrevBtn = document.getElementById("spkmod-cinema-dock-prev-btn");
	if (dockPrevBtn) dockPrevBtn.title = getCinemaText("cinemaPrev");
	const dockNextBtn = document.getElementById("spkmod-cinema-dock-next-btn");
	if (dockNextBtn) dockNextBtn.title = getCinemaText("cinemaNext");
	const dockRepeatBtn = document.getElementById("spkmod-cinema-dock-repeat-btn");
	if (dockRepeatBtn) {
		const repText = (spkmodCinemaRepeatMode === "one") ? getCinemaText("cinemaRepeatOne") : (spkmodCinemaRepeatMode === "all" ? getCinemaText("cinemaRepeatAll") : getCinemaText("cinemaRepeatOff"));
		dockRepeatBtn.title = repText;
	}
	const dockMuteBtn = document.getElementById("spkmod-cinema-mute-btn");
	if (dockMuteBtn) {
		const isMuted = !!window.spkmodCinemaConfig?.muted;
		dockMuteBtn.title = isMuted ? getCinemaText("cinemaUnmute") : getCinemaText("cinemaMute");
	}

	// 3. Top HUD Bar (spkmod-cinema-hud-bar)
	const hudNowPlayingLabel = document.getElementById("spkmod-cinema-hud-now-playing-label");
	if (hudNowPlayingLabel) {
		hudNowPlayingLabel.innerText = getCinemaText("cinemaNowPlaying") + ":";
	}
	const hudPlBtn = document.getElementById("spkmod-cinema-hud-playlist-btn");
	if (hudPlBtn) {
		hudPlBtn.title = getCinemaText("cinemaPlaylistBtn");
		const plText = document.getElementById("spkmod-cinema-hud-playlist-text");
		if (plText) {
			plText.innerText = getCinemaText("cinemaPlaylistBtn");
		} else {
			hudPlBtn.innerHTML = `📋 <span id="spkmod-cinema-hud-playlist-text">${getCinemaText("cinemaPlaylistBtn")}</span>`;
		}
	}
	const exitBtn = document.getElementById("spkmod-cinema-exit-btn");
	if (exitBtn) {
		const isMobile = (typeof window.speakiMobile !== "undefined") ||
			(typeof navigator !== "undefined" && /mobi|android|iphone|ipad|ipod/i.test(navigator.userAgent)) ||
			(window.innerWidth <= 800);
		exitBtn.innerText = isMobile ? "✕ Exit" : getCinemaText("cinemaExitBtn");
		exitBtn.style.setProperty("background", "#e8b84b", "important");
		exitBtn.style.setProperty("color", "#120e1a", "important");
	}
	const hudPrevBtn = document.getElementById("spkmod-cinema-hud-prev-btn");
	if (hudPrevBtn) hudPrevBtn.title = getCinemaText("cinemaPrev");
	const hudNextBtn = document.getElementById("spkmod-cinema-hud-next-btn");
	if (hudNextBtn) hudNextBtn.title = getCinemaText("cinemaNext");
	const hudRepeatBtn = document.getElementById("spkmod-cinema-hud-repeat-btn");
	if (hudRepeatBtn) {
		const repText = (spkmodCinemaRepeatMode === "one") ? getCinemaText("cinemaRepeatOne") : (spkmodCinemaRepeatMode === "all" ? getCinemaText("cinemaRepeatAll") : getCinemaText("cinemaRepeatOff"));
		hudRepeatBtn.title = repText;
	}
	const hudMuteBtn = document.getElementById("spkmod-cinema-hud-mute-btn");
	if (hudMuteBtn) {
		const isMuted = !!window.spkmodCinemaConfig?.muted;
		hudMuteBtn.title = isMuted ? getCinemaText("cinemaUnmute") : getCinemaText("cinemaMute");
	}

	// 4. Cinema Modal (spkmod-cinema-modal)
	if (spkmodCinemaModalEl) {
		const modalHeader = document.getElementById("spkmod-cinema-modal-header-title");
		if (modalHeader) modalHeader.innerText = getCinemaText("cinemaPlaylistTitle");
		const syncLabel = document.getElementById("spkmod-cinema-sync-label");
		if (syncLabel) syncLabel.innerText = getCinemaText("cinemaSyncSchedule");
		const syncBtn = document.getElementById("spkmod-cinema-modal-sync-btn");
		if (syncBtn) syncBtn.title = getCinemaText("cinemaSyncSchedule");
		const reloadBtn = document.getElementById("spkmod-cinema-modal-reload-btn");
		if (reloadBtn) reloadBtn.title = getCinemaText("cinemaReloadPlaylist");
		const occBtn = document.getElementById("spkmod-cinema-modal-occlusion-btn");
		if (occBtn) occBtn.title = getCinemaText("cinemaOcclusionToggle");

		const tabMoviesLabel = document.getElementById("spkmod-cinema-tab-movies-label");
		if (tabMoviesLabel) tabMoviesLabel.innerText = getCinemaText("cinemaTabMovies");
		const tabSongsLabel = document.getElementById("spkmod-cinema-tab-songs-label");
		if (tabSongsLabel) tabSongsLabel.innerText = getCinemaText("cinemaTabSongs");

		const hintLabel = document.getElementById("spkmod-cinema-modal-hint-label");
		if (hintLabel) hintLabel.innerText = getCinemaText("cinemaClickToPlay");

		const prevCtrl = document.getElementById("spkmod-cinema-ctrl-prev");
		if (prevCtrl) prevCtrl.title = getCinemaText("cinemaPrev");
		const playCtrl = document.getElementById("spkmod-cinema-ctrl-play");
		if (playCtrl) playCtrl.title = getCinemaText("cinemaPlay");
		const pauseCtrl = document.getElementById("spkmod-cinema-ctrl-pause");
		if (pauseCtrl) pauseCtrl.title = getCinemaText("cinemaPause");
		const nextCtrl = document.getElementById("spkmod-cinema-ctrl-next");
		if (nextCtrl) nextCtrl.title = getCinemaText("cinemaNext");
		const repCtrl = document.getElementById("spkmod-cinema-ctrl-repeat");
		if (repCtrl) {
			const repText = (spkmodCinemaRepeatMode === "one") ? getCinemaText("cinemaRepeatOne") : (spkmodCinemaRepeatMode === "all" ? getCinemaText("cinemaRepeatAll") : getCinemaText("cinemaRepeatOff"));
			repCtrl.title = repText;
		}

		spkmodRenderCinemaModalList();
		spkmodUpdateCinemaPlaybackUI();
	}
}
window.spkmodUpdateCinemaI18n = spkmodUpdateCinemaI18n;

if (typeof spkmodI18nRenderers !== "undefined") {
	spkmodI18nRenderers.push(spkmodUpdateCinemaI18n);
}

// ============================================================================
// 100-DAY ANNIVERSARY CINEMA LOCKDOWN & FIREWORKS ENGINE
// ============================================================================

window.spkmodCinemaAnniversaryLocked = false;
window.spkmodCinemaAnniversaryVideo = {
	id: "nYhe1Rwd8oE",
	title: "SpeakiRPG 100-Day Anniversary",
	author: "SpeakiRPG",
	duration: 0,
	url: "https://www.youtube.com/watch?v=nYhe1Rwd8oE"
};

window.spkmodSetCinemaAnniversaryLock = function(locked, customVideoId) {
	window.spkmodCinemaAnniversaryLocked = !!locked;
	if (customVideoId) {
		const isDirect = spkmodIsDirectVideoUrl(customVideoId);
		const resolvedId = isDirect ? spkmodNormalizeDirectVideoUrl(customVideoId) : customVideoId;
		window.spkmodCinemaAnniversaryVideo.id = resolvedId;
		window.spkmodCinemaAnniversaryVideo.url = isDirect ? resolvedId : `https://www.youtube.com/watch?v=${resolvedId}`;
	}
	const videoId = customVideoId || window.spkmodCinemaAnniversaryVideo.id;

	if (locked) {
		if (!spkmodCinemaConfig.enabled && typeof window.spkmodSetCinemaEnabled === "function") {
			window.spkmodSetCinemaEnabled(true, true, false);
		}
		spkmodCinemaConfig.enabled = true;
		if (typeof window.spkmodSetNightMode === "function") {
			window.spkmodSetNightMode(true);
		}
		if (window.localStorage) {
			try { localStorage.setItem("spkmod-cinema-enabled", "true"); } catch (_) {}
		}
		spkmodCinemaManualTrackIndex = null;
		spkmodCinemaIsPaused = false;
		spkmodCinemaCurrentVideo = videoId;
		spkmodCinemaCurrentVideoStartTimeMs = Date.now();
		window.spkmodCinemaCurrentVideoTimeSec = 0;
		window.spkmodCurrentCinemaTitle = window.spkmodCinemaAnniversaryVideo.title;

		if (spkmodCinemaInZone) {
			if (spkmodIsDirectVideoUrl(videoId)) {
				spkmodPlayDirectVideo(videoId, 0, true);
			} else if (spkmodCinemaIframe) {
				spkmodSetCinemaPlayerMode(false);
				const isMuted = !!window.spkmodCinemaConfig?.muted;
				const ytUrl = `https://www.youtube.com/embed/${videoId}?enablejsapi=1&autoplay=1&mute=${isMuted ? 1 : 0}&controls=1&modestbranding=1&rel=0&start=0&loop=1&playlist=${videoId}&origin=${encodeURIComponent(location.origin)}`;
				spkmodCinemaYtReady = false;
				window.spkmodCinemaLastPlayerState = -1;
				spkmodCinemaIframe.src = ytUrl;
				spkmodCinemaIframe.onload = () => {
					try { spkmodCinemaIframe.contentWindow.postMessage(JSON.stringify({ event: 'listening' }), '*'); } catch (_) {}
				};
			}
		}
	} else {
		// Unlock and resume regular schedule
		spkmodSetCinemaPlayerMode(false);
		window.spkmodCinemaSyncSchedule();
	}

	if (typeof spkmodUpdateCinemaPlaybackUI === "function") spkmodUpdateCinemaPlaybackUI();
	if (typeof spkmodRenderCinemaModalList === "function" && spkmodIsCinemaModalOpen()) spkmodRenderCinemaModalList();
};

// ------------- Procedural Web Audio Sound Synthesizer -------------
var spkmodFwAudioCtx = null;
var spkmodFwMasterGain = null;
function spkmodGetFwAudioContext() {
	if (!spkmodFwAudioCtx || spkmodFwAudioCtx.state === 'closed') {
		const AudioCtx = window.AudioContext || window.webkitAudioContext;
		if (AudioCtx) {
			spkmodFwAudioCtx = new AudioCtx();
			spkmodFwMasterGain = null;
		}
	}
	if (spkmodFwAudioCtx && spkmodFwAudioCtx.state === 'suspended') {
		spkmodFwAudioCtx.resume().catch(() => {});
	}
	if (spkmodFwAudioCtx && !spkmodFwMasterGain) {
		try {
			spkmodFwMasterGain = spkmodFwAudioCtx.createGain();
			spkmodFwMasterGain.gain.setValueAtTime(0.5, spkmodFwAudioCtx.currentTime);
			spkmodFwMasterGain.connect(spkmodFwAudioCtx.destination);
		} catch (_) {}
	}
	return spkmodFwAudioCtx;
}

function spkmodGetFwVolumeScale(sourceX, sourceY, sourceZ) {
	// If player is outside Zone 1 (Monatium) or in minigame, silence completely!
	const curZone = spkmodGetExactCinemaZone();
	if (curZone !== 1) return 0;
	if (typeof spkmodIsInMinigame === "function" && spkmodIsInMinigame()) return 0;
	if (typeof isGameMuted === 'function' && isGameMuted()) return 0;
	if (typeof lunIsMuted !== 'undefined' && lunIsMuted) return 0;
	const sfxVol = typeof window.spkmodGetEffectiveSfxVolume === "function"
		? window.spkmodGetEffectiveSfxVolume()
		: 0.5;
	if (sfxVol <= 0.001) return 0;

	const cam = (typeof gameState !== 'undefined' && gameState?.camera) ? gameState.camera : null;
	if (!cam) return Math.min(1.4, 0.7 * sfxVol * 2);
	const dx = (cam.position?.x ?? 0) - sourceX;
	const dy = (cam.position?.y ?? 0) - sourceY;
	const dz = (cam.position?.z ?? 0) - sourceZ;
	const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);
	const minD = 12, maxD = 120;
	let baseScale;
	if (dist <= minD) baseScale = 0.85;
	else if (dist >= maxD) baseScale = 0.12;
	else baseScale = Math.max(0.12, 0.85 * (1 - (dist - minD) / (maxD - minD)));
	return Math.min(1.7, baseScale * sfxVol * 2);
}

function spkmodPlayFwLaunchSound(x, y, z, durationSec) {
	const ctx = spkmodGetFwAudioContext();
	if (!ctx) return;
	const vol = spkmodGetFwVolumeScale(x, y, z);
	if (vol <= 0.01) return;

	const t = ctx.currentTime;
	const dur = Math.min(2.5, Math.max(0.6, durationSec || 1.2));

	const bufferSize = Math.floor(ctx.sampleRate * dur);
	const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
	const data = buffer.getChannelData(0);
	for (let i = 0; i < bufferSize; i++) {
		data[i] = (Math.random() * 2 - 1);
	}
	const noise = ctx.createBufferSource();
	noise.buffer = buffer;

	const filter = ctx.createBiquadFilter();
	filter.type = "bandpass";
	filter.Q.value = 4.5;
	filter.frequency.setValueAtTime(320, t);
	filter.frequency.exponentialRampToValueAtTime(1350, t + dur);

	const gain = ctx.createGain();
	gain.gain.setValueAtTime(0.005, t);
	gain.gain.linearRampToValueAtTime(vol * 0.22, t + 0.12);
	gain.gain.exponentialRampToValueAtTime(0.001, t + dur);

	noise.connect(filter);
	filter.connect(gain);
	gain.connect(spkmodFwMasterGain || ctx.destination);

	noise.start(t);
	noise.stop(t + dur);
}

function spkmodPlayFwBurstSound(x, y, z, isText = false) {
	const ctx = spkmodGetFwAudioContext();
	if (!ctx) return;
	const vol = spkmodGetFwVolumeScale(x, y, z);
	if (vol <= 0.01) return;

	const t = ctx.currentTime;
	const effectiveVol = isText ? vol * 1.25 : vol;

	// 1. Deep resonant sub-bass boom
	const osc = ctx.createOscillator();
	osc.type = "sine";
	const startFreq = isText ? 175 : 135;
	const endFreq = isText ? 28 : 36;
	const boomDur = isText ? 1.5 : 0.85;
	osc.frequency.setValueAtTime(startFreq, t);
	osc.frequency.exponentialRampToValueAtTime(endFreq, t + boomDur);

	const oscGain = ctx.createGain();
	oscGain.gain.setValueAtTime(effectiveVol * 0.75, t);
	oscGain.gain.exponentialRampToValueAtTime(0.001, t + boomDur);

	osc.connect(oscGain);
	oscGain.connect(spkmodFwMasterGain || ctx.destination);
	osc.start(t);
	osc.stop(t + boomDur);

	// 2. Punchy explosion noise thud
	const noiseDur = isText ? 0.65 : 0.42;
	const bufferSize = Math.floor(ctx.sampleRate * noiseDur);
	const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
	const data = buffer.getChannelData(0);
	for (let i = 0; i < bufferSize; i++) {
		data[i] = (Math.random() * 2 - 1);
	}
	const noise = ctx.createBufferSource();
	noise.buffer = buffer;

	const filter = ctx.createBiquadFilter();
	filter.type = "lowpass";
	filter.frequency.setValueAtTime(isText ? 1300 : 850, t);
	filter.frequency.exponentialRampToValueAtTime(110, t + noiseDur);

	const noiseGain = ctx.createGain();
	noiseGain.gain.setValueAtTime(effectiveVol * 0.55, t);
	noiseGain.gain.exponentialRampToValueAtTime(0.001, t + noiseDur);

	noise.connect(filter);
	filter.connect(noiseGain);
	noiseGain.connect(spkmodFwMasterGain || ctx.destination);

	noise.start(t);
	noise.stop(t + noiseDur);

	// 3. Shimmer fanfare chords for "100" text burst!
	if (isText) {
		const chord = [523.25, 659.25, 783.99, 1046.5]; // C5, E5, G5, C6
		chord.forEach((freq, idx) => {
			const tone = ctx.createOscillator();
			tone.type = "triangle";
			tone.frequency.setValueAtTime(freq, t + 0.05);

			const toneGain = ctx.createGain();
			toneGain.gain.setValueAtTime(0.001, t);
			toneGain.gain.linearRampToValueAtTime(vol * 0.16, t + 0.1 + idx * 0.04);
			toneGain.gain.exponentialRampToValueAtTime(0.001, t + 1.8 + idx * 0.12);

			tone.connect(toneGain);
			toneGain.connect(spkmodFwMasterGain || ctx.destination);
			tone.start(t + 0.05);
			tone.stop(t + 2.2);
		});
	}
}

function spkmodPlayFwCrackleSound(x, y, z) {
	const ctx = spkmodGetFwAudioContext();
	if (!ctx) return;
	const vol = spkmodGetFwVolumeScale(x, y, z);
	if (vol <= 0.01) return;

	const t = ctx.currentTime;
	const count = 7;
	for (let i = 0; i < count; i++) {
		const delay = Math.random() * 0.6;
		const pop = ctx.createOscillator();
		pop.type = "triangle";
		pop.frequency.setValueAtTime(1700 + Math.random() * 1400, t + delay);

		const gain = ctx.createGain();
		gain.gain.setValueAtTime(vol * (0.04 + Math.random() * 0.06), t + delay);
		gain.gain.exponentialRampToValueAtTime(0.0001, t + delay + 0.05);

		pop.connect(gain);
		gain.connect(spkmodFwMasterGain || ctx.destination);
		pop.start(t + delay);
		pop.stop(t + delay + 0.06);
	}
}

function spkmodPlayFwSparkleSound(x, y, z) {
	const ctx = spkmodGetFwAudioContext();
	if (!ctx) return;
	const vol = spkmodGetFwVolumeScale(x, y, z);
	if (vol <= 0.01) return;

	const t = ctx.currentTime;
	const notes = [1567.98, 1760.0, 2093.0, 2349.32, 2637.02, 3135.96]; // G6, A6, C7, D7, E7, G7
	const count = 9;
	for (let i = 0; i < count; i++) {
		const delay = 0.08 + i * 0.11 + Math.random() * 0.05;
		const freq = notes[(Math.random() * notes.length) | 0] * (0.995 + Math.random() * 0.01);
		const chime = ctx.createOscillator();
		chime.type = "sine";
		chime.frequency.setValueAtTime(freq, t + delay);

		const gain = ctx.createGain();
		gain.gain.setValueAtTime(0.0001, t + delay);
		gain.gain.linearRampToValueAtTime(vol * (0.06 + Math.random() * 0.04), t + delay + 0.015);
		gain.gain.exponentialRampToValueAtTime(0.0001, t + delay + 0.45);

		chime.connect(gain);
		gain.connect(spkmodFwMasterGain || ctx.destination);
		chime.start(t + delay);
		chime.stop(t + delay + 0.48);
	}
}

// ------------- Firework Visual Choreography (fireworks_final) -------------
// Array of firework shows: [0] = first 10s show (!ani fire), [1] = second show after movies (!ani fire2)
// [0] = Time start, [1] = "normal" | "fountain" | shape name, [2] angle, [3] Height, [4] Color, [5] offset to side (z), [6] optional offset x, [7] optional duration, [8] optional particles, [9] optional burstSize
var SPKMOD_FW_SHOW = [
	[
		[0.0, "text100", 0, 6, "yellow", 0, 0, 0, 200],
		[1.0, "textDays", 0, 2, "yellow", 0, 0, 0, 200]
	],
	[
		[4.0, "normal", 0, 8.5, "yellow", 0, 0, 0, 200, 7],
		[6.5, "normal", -25, 11, "red", 0, 0, 0, 100, 6],
		[6.6, "normal", 25, 11, "green", 0, 0, 0, 100, 6],
		[6.7, "normal", 0, 11, "cyan", 0, 0, 0, 130, 6],

		[11, "normal", 0, 8, "yellow", 0, 0, 0, 100, 5],
		[11, "normal", 0, 8, "yellow", -5, 0, 0, 100, 5],
		[11, "normal", 0, 8, "yellow", -10, 0, 0, 100, 5],
		[11, "normal", 0, 8, "yellow", 5, 0, 0, 100, 5],
		[11, "normal", 0, 8, "yellow", 10, 0, 0, 100, 5],

		[11.5, "normal", 0, 12, "blue", 0, 0, 0, 100, 8],
		[11.25, "normal", -35, 10, "blue", 0, 0, 0, 100, 9],
		[12, "normal", -15, 11, "blue", 0, -5, 0, 100, 8],
		[12.25, "normal", 35, 10, "blue", 0, 0, 0, 100, 9],
		[12.4, "normal", 15, 11, "blue", 0, 5, 0, 100, 8],

		[14.5, "normal", 40, 9, "orange", -10, 0, 0, 100, 7],
		[15, "normal", -40, 8, "red", 10, 0, 0, 100, 7],
		[15.5, "normal", 30, 9, "red", -10, 0, 0, 130, 8],
		[15.5, "normal", -30, 10, "orange", 10, 0, 0, 130, 8],
		[15.8, "normal", 20, 8, "orange", -10, 0, 0, 130, 6],
		[15.8, "normal", -20, 10, "red", 10, 0, 0, 130, 6],
		[16, "normal", 40, 9, "orange", -10, 0, 0, 130, 6],
		[16, "normal", -40, 12, "red", 10, 0, 0, 130, 6],

		[18, "normal", 0, 6, "yellow", -12, 0, 0, 30, 6],
		[18, "normal", 0, 6, "yellow", 12, 0, 0, 30, 6],
		[18.2, "normal", 0, 7, "yellow", -10, 0, 0, 30, 6],
		[18.2, "normal", 0, 7, "yellow", 10, 0, 0, 30, 6],
		[18.4, "normal", 0, 8, "yellow", -8, 0, 0, 30, 6],
		[18.4, "normal", 0, 8, "yellow", 8, 0, 0, 30, 6],
		[18.6, "normal", 0, 9, "yellow", -5, 0, 0, 30, 6],
		[18.6, "normal", 0, 9, "yellow", 5, 0, 0, 30, 6],
		[18.8, "normal", 0, 10, "yellow", -2, 0, 0, 30, 6],
		[18.8, "normal", 0, 10, "yellow", 2, 0, 0, 30, 6],
		[19, "normal", 0, 11, "yellow", 0, 0, 0, 30, 6],
		[19, "normal", 0, 12, "yellow", 0, 0, 0, 30, 6],

		[20.5, "normal", 0, 10, "yellow", -12, 0, 0, 30, 6],
		[20.5, "normal", 0, 10, "yellow", 12, 0, 0, 30, 6],
		[20.7, "normal", 0, 11, "yellow", -10, 0, 0, 30, 6],
		[20.7, "normal", 0, 11, "yellow", 10, 0, 0, 30, 6],
		[20.9, "normal", 0, 12, "yellow", -8, 0, 0, 30, 6],
		[20.9, "normal", 0, 12, "yellow", 8, 0, 0, 30, 6],
		[21.1, "normal", 0, 13, "yellow", -5, 0, 0, 30, 6],
		[21.1, "normal", 0, 13, "yellow", 5, 0, 0, 30, 6],
		[21.3, "normal", 0, 14, "yellow", -2, 0, 0, 30, 6],
		[21.3, "normal", 0, 14, "yellow", 2, 0, 0, 60, 6],
		[21.5, "normal", 0, 15, "yellow", 0, 0, 0, 60, 6],
		[22.4, "normal", 40, 9, "rainbow", -10, 0, 0, 130, 6],
		[22.4, "normal", -40, 9, "rainbow", 10, 0, 0, 130, 6],
		[22.4, "normal", -45, 9, "rainbow", 10, 0, 0, 200, 8],

		[26, "textSpeaki", 0, 9, "yellow", 0],
		[27, "textMMO", 0, 6, "yellow", 0],

		[27.5, "normal", 40, 9, "blue", 0, 0, 0, 100],
		[27.8, "normal", 10, 13, "red", 0, -5, 0, 150],
		[28.3, "normal", -30, 11, "pink", 0],
		[28.5, "normal", -10, 15, "green", 0],
		[29.3, "normal", 10, 16, "blue", 0],

		[29.5, "normal", -40, 11, "red", 0, 0, 0, 100],
		[30, "normal", 15, 14, "blue", 0, 5],
		[30.5, "normal", 40, 8, "cyan", 0],
		[30.7, "normal", -10, 12, "green", -5],
		[31, "normal", 15, 10, "pink", -5],
		[31.3, "normal", 10, 11, "blue", 0],
		[31.6, "normal", -30, 12, "blue", -5],
		[31.9, "normal", 30, 11, "cyan", 0, 0, 0, 100],
		[32.3, "normal", -40, 9, "green", 0, 0, 0, 100],
		[32.5, "normal", 10, 16, "blue", 0, -5, 0, 150],
		[32.7, "normal", 15, 15, "red", 0, 5],
		[32.9, "normal", -30, 11, "pink", 0],
		[33.4, "normal", -24, 12, "green", 0],
		[33.6, "normal", 40, 13, "blue", 0],
		[34, "normal", 25, 11, "red", 0],
		[34.3, "normal", 0, 9, "white", 0, 0, 0, 50, 4],
		[39, "textGMDT", 0, 9, "yellow", 0],
		[39, "heart", 0, 9, "yellow", 0]
	]
];

var sparklerPositions = [
	[-1.9, -8.4, 1.6],
	[-9.7, -7,   1.6],
	[-8.75, -2.6, 2.0],
	[-7.23, -1.82, 2.45],
	[1.9, -8.4, 1.6],
	[9.7, -7,   1.6],
	[8.75, -2.6, 2.0],
	[7.23, -1.82, 2.45]
];

// Add sparkler waves automatically at the start of show #2 (0.0s - 3.0s)
const _fwAa = 0.8;
const _fwBb = _fwAa / 4; 
for (let group = 0; group < 4; group++) {
	for (let i = 0; i < sparklerPositions.length; i++) {
		const time = group * _fwAa + (i % 4) * _fwBb;
		const pos = sparklerPositions[i];
		SPKMOD_FW_SHOW[1].push([
			time,
			"fountain",
			0,
			pos[2],
			"yellow",
			pos[0],
			pos[1],
			0.2,
			80
		]);
	}
}

var SPKMOD_FW_COLORS = {
	white: [255, 255, 255], yellow: [255, 214, 10], red: [255, 60, 50], green: [70, 255, 110],
	blue: [70, 130, 255], pink: [255, 90, 200], orange: [255, 150, 30], cyan: [60, 235, 255]
};

const fireworkSpawnOffset = [
	{ x: 0, y: 0, z: 0 },   // show 1 (index 0)
	{ x: 16, y: 0, z: 1 }   // show 2 (index 1)
];

const SPKMOD_FW_ADJ = {
	burstSparkCount: 150,
	textBurstSparkCount: 400, 
	riserShotSize: 1.6,
	riserShotSizeTail: 0.8,
	normalParticleSize: 0.8, 
	textParticleSize: 0.5
};

const SPKMOD_FW_TIMES = {
	fwClimbSpeed: 8,
	textPause: 1.5,
	normalPause: 0.1,
	textBurst: 1.3,
	textHold: 10,
	textFadeDelayMax: 1,
	textFade: 4,
	normalLife: 5
};

var SPKMOD_FW_FOUNTAIN = {
	rate: 100,
	coneDeg: 25,
	speedMin: 5,
	speedMax: 15,
	gravity: 25,
	life: 0.8,
	size: 0.7
};

var SPKMOD_FW_SHAPES = {
	text100: {
		worldWidth: 11, particles: 250, colors: ["white", "yellow"], canvasScale: 2,
		draw: (ctx, w, h) => { 
			const thicknessFont = "900";
			const heightText = "200px";
			ctx.font = thicknessFont + " " + heightText + " Arial, sans-serif";
			ctx.textAlign = "center"; 
			ctx.textBaseline = "middle";
			ctx.fillStyle = "#fff"; 
			ctx.strokeStyle = "#fff"; 
			ctx.lineWidth = 10;   
			ctx.lineJoin = "round";
			ctx.strokeText("100", w / 2, h / 2);
		}
	},
	textDays: {
		worldWidth: 10, particles: 200, colors: ["white", "yellow"], canvasScale: 3,
		draw: (ctx, w, h) => { 
			const thicknessFont = "900";
			const heightText = "150px";
			ctx.font = thicknessFont + " " + heightText + " Arial, sans-serif";
			ctx.textAlign = "center"; 
			ctx.textBaseline = "middle";
			ctx.fillStyle = "#fff"; 
			ctx.strokeStyle = "#fff"; 
			ctx.lineWidth = 8;   
			ctx.lineJoin = "round";
			ctx.strokeText("DAYS", w / 2, h / 2);
		}
	},
	textSpeaki: {
		worldWidth: 15, particles: 300, colors: ["white", "yellow"], canvasScale: 3,
		draw: (ctx, w, h) => { 
			const thicknessFont = "900";
			const heightText = "150px";
			ctx.font = thicknessFont + " " + heightText + " Arial, sans-serif";
			ctx.textAlign = "center"; 
			ctx.textBaseline = "middle";
			ctx.fillStyle = "#fff"; 
			ctx.strokeStyle = "#fff"; 
			ctx.lineWidth = 8;   
			ctx.lineJoin = "round";
			ctx.strokeText("SPEAKI", w / 2, h / 2);
		}
	},
	textMMO: {
		worldWidth: 9, particles: 180, colors: ["white", "yellow"], canvasScale: 3,
		draw: (ctx, w, h) => { 
			const thicknessFont = "900";
			const heightText = "150px";
			ctx.font = thicknessFont + " " + heightText + " Arial, sans-serif";
			ctx.textAlign = "center"; 
			ctx.letterSpacing = "20px";
			ctx.textBaseline = "middle";
			ctx.fillStyle = "#fff"; 
			ctx.strokeStyle = "#fff"; 
			ctx.lineWidth = 5;   
			ctx.lineJoin = "round";
			ctx.strokeText("MMO", w / 2, h / 2);
		}
	},
	textGMDT: {
		worldWidth: 15, particles: 400, colors: ["white", "yellow"], canvasScale: 3,
		draw: (ctx, w, h) => { 
			const thicknessFont = "900";
			const heightText = "200px";
			ctx.font = thicknessFont + " " + heightText + " Arial, sans-serif";
			ctx.textAlign = "center"; 
			ctx.textBaseline = "middle";
			ctx.fillStyle = "#fff"; 
			ctx.strokeStyle = "#fff"; 
			ctx.lineWidth = 10;   
			ctx.lineJoin = "round";
			ctx.strokeText("GMDT", w / 2, h / 2);
		}
	},
	heart: {
		worldWidth: 15, particles: 300, colors: ["red", "pink"], canvasScale: 1,
		draw: (ctx, w, h) => {
			ctx.lineWidth = 15;
			ctx.strokeStyle = "#fff";
			ctx.fillStyle = "#fff";
			const cx = w / 2, cy = h / 2;
			ctx.beginPath();
			ctx.moveTo(cx, cy + 72);
			ctx.bezierCurveTo(cx - 140, cy - 10, cx - 70, cy - 110, cx, cy - 40);
			ctx.bezierCurveTo(cx + 70, cy - 110, cx + 140, cy - 10, cx, cy + 72);
			ctx.stroke();
		}
	}
};

var spkmodFw = null;
var spkmodFwSprites = {};
var spkmodFwShapeCache = {};

function spkmodFwSprite(colorName) {
	if (spkmodFwSprites[colorName]) return spkmodFwSprites[colorName];
	const color = (SPKMOD_FW_COLORS[colorName] || SPKMOD_FW_COLORS.white).join(",");
	const canvas = document.createElement("canvas");
	const size = 24;
	const halfsize = size / 2;
	canvas.width = canvas.height = size;
	const context = canvas.getContext("2d");
	const gradient = context.createRadialGradient(halfsize, halfsize, 0, halfsize, halfsize, halfsize);
	gradient.addColorStop(0, "rgba(255,255,255,1)");
	gradient.addColorStop(0.12, "rgba(" + color + ",0.95)");
	gradient.addColorStop(0.3, "rgba(" + color + ",0.5)");
	gradient.addColorStop(0.6, "rgba(" + color + ",0.14)"); 
	gradient.addColorStop(1, "rgba(" + color + ",0)");
	context.fillStyle = gradient;
	context.fillRect(0, 0, size, size);
	return (spkmodFwSprites[colorName] = canvas);
}

function spkmodFwShapePoints(name) {
	if (spkmodFwShapeCache[name]) return spkmodFwShapeCache[name];
	const shape = SPKMOD_FW_SHAPES[name];
	if (!shape) return [];
	const realWorldTextScale = shape.worldWidth;

	const cv = document.createElement("canvas");
	const ctx = cv.getContext("2d");
	const width = 360 * shape.canvasScale;
	const height = 240; 
	cv.width = width;
	cv.height = height; 
	shape.draw(ctx, width, height);                       
	
	const imageDataPoint = ctx.getImageData(0, 0, width, height).data;
	function spkmodFwCheckPixel(x, y) {
		if (x < 0 || y < 0 || x >= width || y >= height) return false;
		const pixel = Math.floor(y) * width + Math.floor(x);
		const alpha = imageDataPoint[pixel * 4 + 3];                   
		return alpha > 128;
	}
	let minX = width, maxX = 0, area = 0;
	for (let y = 0; y < height; y += 2) {
		for (let x = 0; x < width; x += 2) {
			if (spkmodFwCheckPixel(x, y)) {
				area++; 
				minX = Math.min(minX, x);
				maxX = Math.max(maxX, x);
			}
		}
	}
	if (maxX <= minX) return (spkmodFwShapeCache[name] = []);
	area *= 4; 
	const particleInterval = Math.max(2, Math.sqrt(area / shape.particles)); 
	const scaleFactorRealWorld = realWorldTextScale / (maxX - minX);
	const textMiddle = (minX + maxX) / 2;
	const pts = [];
	
	for (let y = 0, row = 0; y < height; y += particleInterval, row++) {  
		for (let x = (row % 2) * particleInterval / 2; x < width; x += particleInterval) {  
			const fwPosX = x + (Math.random() - 0.5) * particleInterval * 0.5;
			const fwPosY = y + (Math.random() - 0.5) * particleInterval * 0.5;
			if (spkmodFwCheckPixel(fwPosX, fwPosY)) {
				pts.push({ 
					u: (fwPosX - textMiddle) * scaleFactorRealWorld,
					v: (height / 2 - fwPosY) * scaleFactorRealWorld
				});
			}
		}
	}
	return (spkmodFwShapeCache[name] = pts);
}

function spkmodFwTextPoints() {
	return spkmodFwShapePoints("text100");
}

var spkmodFwHiddenCinema = false;

window.spkmodSetCinemaEnabled = function(enabled, persist = true, fromFirework = false) {
	if (!fromFirework) {
		spkmodFwHiddenCinema = false;
	}
	const nextEnabled = !!enabled;
	spkmodCinemaConfig.enabled = nextEnabled;
	if (persist && window.localStorage) {
		try { localStorage.setItem("spkmod-cinema-enabled", nextEnabled ? "true" : "false"); } catch (_) {}
	}
	if (typeof lunPanelElements !== "undefined" && lunPanelElements && lunPanelElements.cinemaToggleInput) {
		lunPanelElements.cinemaToggleInput.checked = nextEnabled;
	}
	if (!nextEnabled) {
		spkmodCinemaInZone = false;
		spkmodSendYtCommand('pauseVideo');
		spkmodSendYtCommand('mute');
		spkmodSendYtCommand('setVolume', [0]);
		spkmodCinemaLastVolume = 0;
		if (spkmodCinemaContainer) spkmodCinemaContainer.style.display = 'none';
		if (spkmodCinemaFrameMesh) spkmodCinemaFrameMesh.visible = false;
		if (spkmodCinemaOcclusionCanvas) spkmodCinemaOcclusionCanvas.style.display = 'none';
		if (typeof window.spkmodSuppressGameBgm === 'function') {
			window.spkmodSuppressGameBgm(false, "cinema");
		}
		if (spkmodCinemaModeActive && typeof window.spkmodToggleCinemaMode === 'function') {
			window.spkmodToggleCinemaMode(false);
		}
		if (typeof spkmodUpdateCinemaTopBar === 'function') spkmodUpdateCinemaTopBar(false);
		if (typeof window.spkmodUpdateCinemaFloatingPill === 'function') {
			window.spkmodUpdateCinemaFloatingPill(false);
		} else if (typeof spkmodUpdateCinemaFloatingPill === 'function') {
			spkmodUpdateCinemaFloatingPill(false);
		}
	} else {
		if (!spkmodCinemaScreenObject && typeof spkmodInitCinema === 'function') {
			spkmodInitCinema();
		}
		if (!spkmodCinemaRenderLoopId && typeof spkmodStartCinemaLoop === 'function') {
			spkmodStartCinemaLoop();
		}
	}
	if (typeof spkmodUpdateCinemaPlaybackUI === "function") spkmodUpdateCinemaPlaybackUI();
};

function spkmodFwStop() {
	if (spkmodFw) {
		cancelAnimationFrame(spkmodFw.raf);
		if (spkmodFw.canvas && spkmodFw.canvas.parentNode) {
			spkmodFw.canvas.remove();
		}
		spkmodFw = null;
	}
	// Immediately silence and disconnect all active or decaying firework sounds
	if (spkmodFwMasterGain && spkmodFwAudioCtx) {
		try {
			spkmodFwMasterGain.gain.setValueAtTime(0, spkmodFwAudioCtx.currentTime);
			spkmodFwMasterGain.disconnect();
		} catch (_) {}
		spkmodFwMasterGain = null;
	}
	// Restore cinema screen if it was automatically hidden for the first firework show
	if (spkmodFwHiddenCinema) {
		spkmodFwHiddenCinema = false;
		if (typeof window.spkmodSetCinemaEnabled === "function") {
			window.spkmodSetCinemaEnabled(true, false, true);
		}
	}
}
window.spkmodStopCinemaFireworks = spkmodFwStop;

window.spkmodLaunchCinemaFireworks = function(arg1 = 0, arg2 = 0) {
	let loop = false;
	let idx = 0;
	if (typeof arg1 === "boolean") {
		loop = arg1 === true;
		idx = parseInt(arg2, 10) || 0;
	} else {
		idx = parseInt(arg1, 10) || 0;
		loop = arg2 === true;
	}
	if (spkmodFw) {
		const wasSameShow = spkmodFw.showIndex === idx;
		spkmodFwStop();
		if (wasSameShow) return;
	}
	spkmodGetFwAudioContext();
	if (typeof window.spkmodSetNightMode === "function") {
		window.spkmodSetNightMode(true);
	}
	const THREE = window.THREE;
	const cam = typeof gameState !== "undefined" && gameState ? gameState.camera : null;
	const zid = spkmodGetExactCinemaZone();
	if (zid !== 1 || (typeof spkmodIsInMinigame === "function" && spkmodIsInMinigame())) {
		if (typeof chatLog === 'function') chatLog("🎆 Fireworks show can only be viewed in Zone 1 (Monatium)!");
		return;
	}

	// Disable the cinema screen (blackscreen) during the first firework show
	if (idx === 0 && spkmodCinemaConfig.enabled) {
		spkmodFwHiddenCinema = true;
		window.spkmodSetCinemaEnabled(false, false, true);
	}

	const spawnOffset = fireworkSpawnOffset[idx] || fireworkSpawnOffset[0] || { x: 0, y: 0, z: 0 };
	var fwStartPos = Object.assign({}, spkmodCinemaConfig.pos);
	fwStartPos = {
		x: fwStartPos.x + spawnOffset.x,
		y: fwStartPos.y + spawnOffset.y,
		z: fwStartPos.z + spawnOffset.z
	};
	if (!THREE || !cam || !fwStartPos) return;

	const canvas = document.createElement("canvas"); 
	canvas.style.cssText = "position: fixed; top: 0; left: 0; width: 100vw; height: 100vh; pointer-events: none; z-index: 5;"; 
	document.body.appendChild(canvas);
	const ctx = canvas.getContext("2d");
	const names = Object.keys(SPKMOD_FW_COLORS);
	const v = new THREE.Vector3();
	let t0 = performance.now();

	const showData = Array.isArray(SPKMOD_FW_SHOW[idx]) ? SPKMOD_FW_SHOW[idx] : (SPKMOD_FW_SHOW[0] || []);
	const buildShots = () => showData.map(r => {
		const h = r[3];
		const angle = r[2];
		const angleInRadians = angle * Math.PI / 180;
		const off = h * Math.tan(angleInRadians);
		return {
			start: r[0], 
			text: r[1] === "text", 
			pts: null,  
			color: r[4],
			x: fwStartPos.x + (r[6] != null ? r[6] : 0),
			y: h, 
			z: fwStartPos.z + (r[5] != null ? r[5] : 0), 
			offset: off,
			rise: (h / Math.cos(angleInRadians)) / SPKMOD_FW_TIMES.fwClimbSpeed,
			type: r[1],
			isShape: !!SPKMOD_FW_SHAPES[r[1]],
			duration: (r[7] != null ? r[7] : 5),
			particles: (r[8] != null ? r[8] : 100),
			burstSize: (r[9] != null ? r[9] : 6),
			soundLaunched: false,
			sparks: null
		};
	});

	let shots = buildShots();

	const glow = (x, y, z, size, alpha, sprite, focal, W, H) => {
		if (alpha <= 0.003) return;
		v.set(x, y, z).applyMatrix4(cam.matrixWorldInverse); 
		const depth = -v.z;
		if (depth < 0.5) return;
		v.set(x, y, z).project(cam);
		const px = Math.max(3, Math.min(900, size * focal / depth));
		ctx.globalAlpha = Math.min(1, alpha);
		ctx.drawImage(sprite, (v.x * 0.5 + 0.5) * W - px / 2, (-v.y * 0.5 + 0.5) * H - px / 2, px, px);
	};

	const frame = now => {
		// Stop immediately and cut audio if player changes map or enters minigame
		const curZone = spkmodGetExactCinemaZone();
		if (curZone !== 1 || (typeof spkmodIsInMinigame === "function" && spkmodIsInMinigame())) {
			spkmodFwStop();
			return;
		}

		const t = (now - t0) / 1000;
		canvas.width = window.innerWidth;
		canvas.height = window.innerHeight;
		const W = canvas.width, H = canvas.height;
		ctx.globalCompositeOperation = "lighter";
		cam.updateWorldMatrix(true, false);
		cam.matrixWorldInverse.copy(cam.matrixWorld).invert();
		const focal = (H / 2) / Math.tan((cam.fov || 50) * Math.PI / 360);
		let alive = false;

		for (const s of shots) {
			const a = t - s.start;
			if (a < 0) { alive = true; continue; }

			// Ground sparklers / fountains
			if (s.type === "fountain") {
				const F = SPKMOD_FW_FOUNTAIN;
				const dur = s.duration;
				if (a > dur + F.life) continue;
				alive = true;
				if (!s.soundBursted) {
					s.soundBursted = true;
					spkmodPlayFwCrackleSound(s.x, s.y, s.z);
				}
				if (!s.sparks) {
					s.sparks = [];
					const n = Math.floor(s.particles * dur);
					for (let i = 0; i < n; i++) {
						const tilt = Math.random() * F.coneDeg * Math.PI / 180;
						const around = Math.random() * Math.PI * 2;
						const speed = F.speedMin + Math.random() * (F.speedMax - F.speedMin);
						s.sparks.push({
							t0: (i + Math.random()) / s.particles,
							vx: Math.sin(tilt) * Math.cos(around) * speed,
							vy: Math.cos(tilt) * speed,
							vz: Math.sin(tilt) * Math.sin(around) * speed,
							life: F.life * (0.7 + Math.random() * 0.3)
						});
					}
				}

				const sprite = spkmodFwSprite(s.color);
				for (const p of s.sparks) {
					const age = a - p.t0;
					if (age < 0 || age > p.life) continue;
					const y = s.y + p.vy * age - 0.5 * F.gravity * age * age;
					glow(s.x + p.vx * age, y, s.z + p.vz * age, F.size, 1 - age / p.life, sprite, focal, W, H);
				}
				continue;
			}

			const endPos = s.z + s.offset;
			const startPos = s.z;
			
			// Rising sound effect
			if (!s.soundLaunched) {
				s.soundLaunched = true;
				spkmodPlayFwLaunchSound(s.x, 0, startPos, s.rise);
			}

			const T = SPKMOD_FW_TIMES;
			const pause = s.isShape ? T.textPause : T.normalPause;
			const b = a - s.rise - pause;
			const shotLength = s.isShape ? T.textBurst + T.textHold + T.textFadeDelayMax + T.textFade : T.normalLife; 
			if (b > shotLength) continue;
			alive = true;

			// Rocket trail climb
			if (a < s.rise + 0.25) {
				const fade = a < s.rise ? 1 : 1 - (a - s.rise) / 0.25;
				for (let i = 0; i < 5; i++) {
					const p = Math.max(0, Math.min(1, (a - i * 0.018) / s.rise));
					glow((fwStartPos.x + (s.x - fwStartPos.x) * p), s.y * p, startPos + (endPos - startPos) * p,
						i ? SPKMOD_FW_ADJ.riserShotSizeTail * (1 - i / 14) : SPKMOD_FW_ADJ.riserShotSize, (i ? 0.55 * (1 - i / 10) : 1) * fade, spkmodFwSprite("orange"), focal, W, H);
				}
				continue;
			}
			if (b < 0) continue;

			// Shape burst ("100", "GMDT", "heart", etc.)
			if (s.isShape) {
				if (!s.pts) {
					spkmodPlayFwBurstSound(s.x, s.y, endPos, true);
					spkmodPlayFwCrackleSound(s.x, s.y, endPos);
					spkmodPlayFwSparkleSound(s.x, s.y, endPos);
					const colors = SPKMOD_FW_SHAPES[s.type]?.colors || ["white", "yellow"];
					s.pts = spkmodFwShapePoints(s.type).map(p => ({
						u: (s.type === "text100" || s.type === "textDays" ? -p.u : p.u), v: p.v, tw: Math.random() * 6.28, fd: Math.random(),
						c: colors[(Math.random() * colors.length) | 0]
					}));
				}
				const e = 1 - Math.pow(1 - Math.min(1, b / 1.3), 3);
				const k = e * (b > 1.3 ? 1 + 0.012 * (b - 1.3) : 1);
				for (const p of s.pts) {
					const al = b > 9.3 + p.fd ? 1 - (b - 9.3 - p.fd) / 2.5 : 1;
					glow(s.x, s.y + p.v * k, endPos + p.u * k,
						SPKMOD_FW_ADJ.normalParticleSize, al * (0.8 + 0.2 * Math.sin(now * 0.012 + p.tw)), spkmodFwSprite(p.c), focal, W, H);
				}
			} else {
				// Normal burst
				if (!s.pts) {
					spkmodPlayFwBurstSound(s.x, s.y, endPos, false);
					if (s.color === "rainbow" || Math.random() < 0.45) {
						spkmodPlayFwCrackleSound(s.x, s.y, endPos);
					}
					s.pts = [];
					for (let i = 0; i < s.particles; i++) {
						const zz = Math.random() * 2 - 1, th = Math.random() * 6.28, r = Math.sqrt(1 - zz * zz), sp = s.burstSize;
						s.pts.push({
							vx: r * Math.cos(th) * sp, vy: zz * sp, vz: r * Math.sin(th) * sp, tw: Math.random() * 6.28, life: 0.6 + Math.random() * 0.4,
							c: s.color === "rainbow" ? names[(Math.random() * names.length) | 0] : (Math.random() < 0.2 ? "white" : s.color)
						});
					}
				}
				const f = (1 - Math.exp(-1.7 * b)) / 1.7;
				if (b < 0.25) glow(s.x, s.y, endPos, 3, 1 - b / 0.25, spkmodFwSprite("white"), focal, W, H);
				for (const p of s.pts) {
					const L = 3.2 * p.life, x = b / L;
					if (x > 1) continue;
					const al = (x < 0.25 ? 1 : Math.pow(1 - (x - 0.25) / 0.75, 1.6)) * Math.min(1, b / 0.08) * (0.75 + 0.25 * Math.sin(now * 0.015 + p.tw));
					glow(s.x + p.vx * f, s.y + (p.vy + 1.4) * f - 1.4 * b, endPos + p.vz * f, SPKMOD_FW_ADJ.normalParticleSize, al, spkmodFwSprite(p.c), focal, W, H);
				}
			}
		}

		if (shots.length === 0) {
			spkmodFwStop();
			return;
		}
		if (!alive) {
			if (loop && spkmodFw) {
				t0 = performance.now();
				shots = buildShots();
				spkmodFw.raf = requestAnimationFrame(frame);
				return;
			}
			spkmodFwStop();
			return;
		}
		spkmodFw.raf = requestAnimationFrame(frame);
	};

	spkmodFw = { canvas: canvas, raf: requestAnimationFrame(frame), showIndex: idx };
};

// Start cinema loop immediately
spkmodStartCinemaLoop();

// Load playlists and initialize
Promise.all([spkmodLoadMoviesPlaylist(), spkmodLoadSongsPlaylist()]).then(() => {
	if (typeof gameState !== 'undefined' && gameState?.camera && gameState?.scene && window.THREE) {
		spkmodInitCinema();
	}
}).catch(() => {});
