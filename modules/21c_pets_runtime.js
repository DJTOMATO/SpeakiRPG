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
// 6. PET INSTANCE LIFECYCLE, SOUND, SPEECH BUBBLES & DANCE DETECTION
// ============================================================================
let spkmodLocalPetInstance = null;
const spkmodRemotePetInstances = new Map(); // ownerKey -> instance
const spkmodPendingRemotePetsByName = new Map(); // lowerName -> petId
const spkmodPendingRemotePetsById = new Map(); // String(id) -> petId
const spkmodShowcaseInstances = [];

function spkmodGetOwnerVisualScale(inst) {
	if (!inst) return 1.0;
	const gs = typeof gameState !== "undefined" ? gameState : window.gameState;
	let avatar = null;
	let permille = 1000;
	if (inst.isLocal) {
		avatar = gs?.localAvatar || null;
		if (typeof gs?.myVisualScalePermille === "number" && Number.isFinite(gs.myVisualScalePermille)) {
			permille = gs.myVisualScalePermille;
		}
	} else {
		const rp = inst.resolveRemotePlayer?.();
		avatar = rp?.avatar || null;
		if (typeof rp?.visualScalePermille === "number" && Number.isFinite(rp.visualScalePermille)) {
			permille = rp.visualScalePermille;
		}
	}
	// Prefer live avatar visualRoot scale (children[0] created by game's visual-scale wrapper),
	// which automatically respects both resizer potions and minigame scale suppression.
	const visualChild = avatar?.root?.children?.[0];
	if (visualChild && visualChild.isObject3D && !visualChild.isSprite && !visualChild.isMesh && visualChild.scale) {
		const sx = visualChild.scale.x;
		const sy = visualChild.scale.y;
		const sz = visualChild.scale.z;
		if (
			Number.isFinite(sx) && sx >= 0.1 && sx <= 10.0 &&
			Math.abs(sx - sy) < 0.002 && Math.abs(sx - sz) < 0.002
		) {
			return sx;
		}
	}
	const clamped = (permille >= 100 && permille <= 10000) ? Math.trunc(permille) : 1000;
	return clamped / 1000;
}

let _spkmodPetAudioCtx = null;
const _spkmodPetSynthProfileCache = new Map();
const SPKMOD_PENTATONIC_SEMITONES = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21];

function spkmodGetPetAudioContext() {
	try {
		if (!_spkmodPetAudioCtx) {
			const AudioCtx = window.AudioContext || window.webkitAudioContext;
			if (!AudioCtx) return null;
			_spkmodPetAudioCtx = new AudioCtx();
		}
		if (_spkmodPetAudioCtx.state === "suspended") {
			_spkmodPetAudioCtx.resume().catch(() => {});
		}
		return _spkmodPetAudioCtx;
	} catch (_) {
		return null;
	}
}

function spkmodGetPetSynthProfile(pet) {
	const key = `${pet?.id || "slime"}#${pet?.level || 0}`;
	const cached = _spkmodPetSynthProfileCache.get(key);
	if (cached) return cached;

	// Deterministic FNV-1a + xorshift32 hash unique to each pet
	let h = 2166136261 >>> 0;
	for (let i = 0; i < key.length; i++) {
		h ^= key.charCodeAt(i);
		h = Math.imul(h, 16777619) >>> 0;
	}
	const nextRand = () => {
		h ^= (h << 13) >>> 0;
		h ^= (h >>> 17) >>> 0;
		h ^= (h << 5) >>> 0;
		return (h >>> 0) / 4294967296;
	};

	const r0 = nextRand();
	const r1 = nextRand();
	const r2 = nextRand();
	const r3 = nextRand();
	const r4 = nextRand();

	const motifs = [
		[0, 2],
		[0, 3],
		[2, 0],
		[0, 2, 4],
		[0, 4, 2],
		[3, 1, 2],
		[0, 1, 3],
		[2, 4, 3]
	];

	const profile = {
		semitoneIdx: Math.floor(r0 * 6),
		detuneCents: (r1 - 0.5) * 32,
		motif: motifs[Math.floor(r2 * motifs.length)],
		brightness: 0.78 + r3 * 0.52,
		tempo: 0.84 + r4 * 0.36,
		altWave: r1 > 0.5
	};

	// Bespoke personality tweaks for special chibi NPC pets
	if (pet?.id === "chibi_kommy") {
		profile.semitoneIdx = 1;
		profile.motif = [2, 1, 0];
		profile.brightness = 0.72;
		profile.tempo = 0.76;
	} else if (pet?.id === "chibi_master") {
		profile.semitoneIdx = 0;
		profile.motif = [0, 3];
		profile.brightness = 0.85;
		profile.tempo = 0.88;
	} else if (pet?.id === "chibi_ner") {
		profile.semitoneIdx = 4;
		profile.motif = [0, 2, 4];
		profile.brightness = 1.25;
		profile.tempo = 1.15;
	}

	_spkmodPetSynthProfileCache.set(key, profile);
	return profile;
}

function spkmodPlayPetSynthVoice(pet, token, volume, pitchMul) {
	const ctx = spkmodGetPetAudioContext();
	if (!ctx || volume <= 0.001) return;

	const now = ctx.currentTime + 0.006;
	const profile = spkmodGetPetSynthProfile(pet);
	const vType = (pet && pet.voiceType) || "slime";
	const variant = token === "synth:voice4" ? 3 : (token === "synth:voice3" ? 2 : (token === "synth:voice2" ? 1 : 0));

	// Base register per voice type (Hz)
	const baseHzMap = {
		food: 480,
		slime: 340,
		fairy: 760,
		ghost: 410,
		beast: 310,
		piglet: 230,
		vehicle: 290,
		drone: 620,
		boss: 145,
		npc: 440
	};
	const baseHz = (baseHzMap[vType] || 380) * Math.pow(2, SPKMOD_PENTATONIC_SEMITONES[profile.semitoneIdx] / 12);
	const pScale = (typeof pitchMul === "number" && isFinite(pitchMul) && pitchMul > 0) ? pitchMul : 1;

	const master = ctx.createGain();
	const filter = ctx.createBiquadFilter();
	filter.type = "lowpass";
	const baseCutoffMap = {
		food: 2400,
		slime: 1700,
		fairy: 4200,
		ghost: 1450,
		beast: 1550,
		piglet: 1200,
		vehicle: 1850,
		drone: 3400,
		boss: 950,
		npc: 2500
	};
	filter.frequency.setValueAtTime(
		Math.max(450, Math.min(7500, (baseCutoffMap[vType] || 2200) * profile.brightness)),
		now
	);
	filter.Q.setValueAtTime(vType === "slime" || vType === "ghost" ? 3.2 : 1.1, now);

	// Calibrate oscillator loudness to match recorded game SFX volume cleanly
	const masterGain = Math.max(0.004, Math.min(0.45, volume * 0.62));
	master.gain.setValueAtTime(masterGain, now);
	filter.connect(master);
	master.connect(ctx.destination);

	const noteHz = (stepOffset) => {
		const idx = Math.max(0, Math.min(SPKMOD_PENTATONIC_SEMITONES.length - 1, profile.semitoneIdx + stepOffset));
		const semiDelta = SPKMOD_PENTATONIC_SEMITONES[idx] - SPKMOD_PENTATONIC_SEMITONES[profile.semitoneIdx];
		return Math.max(65, Math.min(3600, baseHz * Math.pow(2, semiDelta / 12) * pScale));
	};

	const spawnTone = (opts) => {
		const t0 = now + (opts.delay || 0);
		const dur = Math.max(0.04, opts.dur || 0.12);
		const osc = ctx.createOscillator();
		const env = ctx.createGain();
		osc.type = opts.wave || "sine";
		osc.detune.setValueAtTime(profile.detuneCents + (opts.detune || 0), t0);

		const fStart = Math.max(55, Math.min(4200, opts.f0));
		const fEnd = Math.max(55, Math.min(4200, opts.f1 ?? opts.f0));
		osc.frequency.setValueAtTime(fStart, t0);
		if (opts.fMid != null) {
			osc.frequency.exponentialRampToValueAtTime(Math.max(55, Math.min(4200, opts.fMid)), t0 + dur * 0.45);
			osc.frequency.exponentialRampToValueAtTime(fEnd, t0 + dur);
		} else if (Math.abs(fEnd - fStart) > 0.5) {
			osc.frequency.exponentialRampToValueAtTime(fEnd, t0 + dur);
		}

		let lfo = null;
		let lfoGain = null;
		if (opts.vibHz && opts.vibDepth) {
			lfo = ctx.createOscillator();
			lfoGain = ctx.createGain();
			lfo.frequency.setValueAtTime(opts.vibHz, t0);
			lfoGain.gain.setValueAtTime(opts.vibDepth, t0);
			lfo.connect(lfoGain);
			lfoGain.connect(osc.frequency);
			lfo.start(t0);
			lfo.stop(t0 + dur + 0.03);
		}

		const peak = Math.max(0.01, opts.gain ?? 0.85);
		const atk = Math.min(dur * 0.35, opts.atk ?? 0.012);
		env.gain.setValueAtTime(0.0001, t0);
		env.gain.linearRampToValueAtTime(peak, t0 + atk);
		env.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);

		osc.connect(env);
		env.connect(filter);
		osc.start(t0);
		osc.stop(t0 + dur + 0.025);
		osc.onended = () => {
			try { osc.disconnect(); env.disconnect(); } catch (_) {}
			if (lfo) { try { lfo.disconnect(); lfoGain.disconnect(); } catch (_) {} }
		};
		return t0 + dur + 0.05;
	};

	const sp = 1 / profile.tempo;
	let endAt = now + 0.35;

	if (vType === "food") {
		// Cute crisp pop / kitchen sparkle-plop / playful double-ding
		const fA = noteHz(variant === 2 ? 3 : (variant === 1 ? 2 : 0));
		const fB = noteHz(profile.motif[1] || 3);
		if (variant === 2) {
			endAt = Math.max(endAt, spawnTone({ wave: "triangle", f0: fA, f1: fA * 1.03, dur: 0.08 * sp, gain: 0.72 }));
			endAt = Math.max(endAt, spawnTone({ wave: "sine", f0: fB * 1.25, f1: fB * 1.28, delay: 0.08 * sp, dur: 0.14 * sp, gain: 0.62 }));
		} else {
			endAt = Math.max(endAt, spawnTone({ wave: "sine", f0: fA * 0.72, f1: fA * 1.18, dur: 0.085 * sp, gain: 0.85 }));
			endAt = Math.max(endAt, spawnTone({ wave: "triangle", f0: fB, f1: fB * 1.04, delay: 0.075 * sp, dur: 0.13 * sp, gain: 0.55 }));
		}
	} else if (vType === "slime") {
		// Squishy bubbly boing-bloop
		const fA = noteHz(variant === 1 ? 1 : 0);
		const fB = noteHz((profile.motif[1] || 2) + variant);
		endAt = Math.max(endAt, spawnTone({ wave: "sine", f0: fA * 0.62, fMid: fA * 1.32, f1: fA * 0.94, dur: 0.14 * sp, gain: 0.9 }));
		if (variant === 1 || profile.motif.length >= 3) {
			endAt = Math.max(endAt, spawnTone({ wave: "triangle", f0: fB * 0.78, f1: fB * 1.24, delay: 0.11 * sp, dur: 0.10 * sp, gain: 0.55 }));
		}
	} else if (vType === "fairy") {
		// Sparkling crystal chime arpeggios & fluttering twinkles
		const steps = variant === 3
			? [4, 2, 5]
			: (variant === 2 ? [5, 3, 1, 4] : (variant === 1 ? [0, 3, 5] : profile.motif));
		const stepGap = variant === 2 ? 0.05 : 0.062;
		steps.forEach((st, idx) => {
			const f = noteHz(st);
			endAt = Math.max(endAt, spawnTone({
				wave: idx % 2 === 0 ? "sine" : "triangle",
				f0: f,
				f1: f * (variant === 3 ? 1.04 : 1.015),
				delay: idx * stepGap * sp,
				dur: (variant === 3 ? 0.15 : 0.19) * sp,
				atk: 0.008,
				gain: Math.max(0.28, 0.62 - idx * 0.09)
			}));
		});
	} else if (vType === "ghost") {
		// Cute spooky wisp warble / floating spectral shimmer
		const fA = noteHz(variant === 1 ? 2 : 0);
		const fB = noteHz(variant === 1 ? 0 : 2);
		if (variant === 2) {
			endAt = Math.max(endAt, spawnTone({
				wave: "sine",
				f0: fA * 0.85,
				fMid: fB * 1.22,
				f1: fA * 1.05,
				dur: 0.24 * sp,
				atk: 0.03,
				vibHz: 14 + profile.semitoneIdx,
				vibDepth: 18,
				gain: 0.68
			}));
			endAt = Math.max(endAt, spawnTone({
				wave: "triangle",
				f0: fB * 1.48,
				f1: fA * 1.32,
				delay: 0.07 * sp,
				dur: 0.20 * sp,
				atk: 0.025,
				gain: 0.36
			}));
		} else {
			endAt = Math.max(endAt, spawnTone({
				wave: "sine",
				f0: fA,
				fMid: fB * 1.08,
				f1: fA * 0.92,
				dur: 0.28 * sp,
				atk: 0.035,
				vibHz: 11 + profile.semitoneIdx,
				vibDepth: 14,
				gain: 0.8
			}));
		}
	} else if (vType === "npc") {
		// Animal-Crossing-style melodic voice chirp unique to each chibi NPC
		const seq = variant === 2
			? [profile.motif[0], (profile.motif[1] || 2) + 1]
			: (variant === 1 ? [...profile.motif].reverse() : profile.motif);
		const wave = pet?.id === "chibi_kommy" ? "sine" : (profile.altWave ? "triangle" : "sine");
		seq.forEach((st, idx) => {
			const f = noteHz(st);
			const bend = pet?.id === "chibi_kommy" ? 0.90 : (idx === seq.length - 1 ? 1.12 : 1.04);
			endAt = Math.max(endAt, spawnTone({
				wave,
				f0: f,
				f1: f * bend,
				delay: idx * 0.088 * sp,
				dur: 0.11 * sp,
				atk: 0.014,
				gain: 0.78
			}));
		});
	} else if (vType === "beast") {
		// Playful critter yip / purr-chirp
		const fA = noteHz(0);
		endAt = Math.max(endAt, spawnTone({ wave: "triangle", f0: fA * 0.88, fMid: fA * 1.38, f1: fA * 0.82, dur: 0.13 * sp, gain: 0.85 }));
		endAt = Math.max(endAt, spawnTone({ wave: "sine", f0: fA * 1.1, f1: fA * 1.45, delay: 0.10 * sp, dur: 0.08 * sp, gain: 0.48 }));
	} else if (vType === "piglet") {
		// Bouncy mini double-oink
		const fA = noteHz(0);
		endAt = Math.max(endAt, spawnTone({ wave: "sawtooth", f0: fA * 0.85, f1: fA * 1.25, dur: 0.095 * sp, gain: 0.55 }));
		endAt = Math.max(endAt, spawnTone({ wave: "sawtooth", f0: fA * 0.92, f1: fA * 1.34, delay: 0.11 * sp, dur: 0.095 * sp, gain: 0.52 }));
	} else if (vType === "vehicle") {
		// Cute miniature car toot / engine rev-chirp / playful double-beep
		const fA = noteHz(0);
		if (variant === 1) {
			// Mini rev-up purr
			endAt = Math.max(endAt, spawnTone({ wave: "sawtooth", f0: fA * 0.55, fMid: fA * 1.08, f1: fA * 0.78, dur: 0.22 * sp, atk: 0.015, gain: 0.52 }));
			endAt = Math.max(endAt, spawnTone({ wave: "triangle", f0: fA * 1.1, f1: fA * 1.45, delay: 0.06 * sp, dur: 0.14 * sp, gain: 0.36 }));
		} else if (variant === 2) {
			// Quick double mini-beep
			endAt = Math.max(endAt, spawnTone({ wave: "triangle", f0: fA * 1.12, f1: fA * 1.14, dur: 0.075 * sp, gain: 0.62 }));
			endAt = Math.max(endAt, spawnTone({ wave: "triangle", f0: fA * 1.4, f1: fA * 1.42, delay: 0.095 * sp, dur: 0.09 * sp, gain: 0.62 }));
		} else {
			endAt = Math.max(endAt, spawnTone({ wave: "triangle", f0: fA, f1: fA * 1.01, dur: 0.11 * sp, gain: 0.65 }));
			endAt = Math.max(endAt, spawnTone({ wave: "triangle", f0: fA * 1.25, f1: fA * 1.26, dur: 0.11 * sp, gain: 0.5 }));
		}
	} else if (vType === "drone") {
		// Sci-fi R2-style bleep-boop
		const fA = noteHz(profile.motif[0] || 0);
		const fB = noteHz((profile.motif[1] || 3) + 2);
		endAt = Math.max(endAt, spawnTone({ wave: "square", f0: fA, f1: fB, dur: 0.07 * sp, atk: 0.005, gain: 0.42 }));
		endAt = Math.max(endAt, spawnTone({ wave: "sine", f0: fB * 1.15, f1: fA * 0.95, delay: 0.075 * sp, dur: 0.085 * sp, atk: 0.005, gain: 0.55 }));
	} else {
		// Boss: deep resonant mini-boss pulse / rising harmonic surge
		const fA = noteHz(0);
		if (variant === 1) {
			endAt = Math.max(endAt, spawnTone({ wave: "triangle", f0: fA * 0.85, fMid: fA * 1.25, f1: fA * 1.5, dur: 0.24 * sp, atk: 0.02, gain: 0.56 }));
			endAt = Math.max(endAt, spawnTone({ wave: "sawtooth", f0: fA * 0.5, f1: fA * 0.75, delay: 0.03 * sp, dur: 0.22 * sp, atk: 0.02, gain: 0.44 }));
		} else {
			endAt = Math.max(endAt, spawnTone({ wave: "sawtooth", f0: fA * 1.06, f1: fA * 0.78, dur: 0.24 * sp, atk: 0.02, gain: 0.55 }));
			endAt = Math.max(endAt, spawnTone({ wave: "triangle", f0: fA * 1.5, f1: fA * 1.18, dur: 0.22 * sp, atk: 0.02, gain: 0.42 }));
		}
	}

	const cleanupDelayMs = Math.max(120, Math.ceil((endAt - ctx.currentTime) * 1000) + 60);
	setTimeout(() => {
		try { filter.disconnect(); master.disconnect(); } catch (_) {}
	}, cleanupDelayMs);
}

function spkmodPlayPetSfx(pet, isLocalOwner, worldPos, scaleMul) {
	if (!spkmodIsPetsSystemEnabled() || !pet) return;
	if (typeof isGameMuted === "function" && isGameMuted()) return;
	if (isLocalOwner && !window.spkmodPetSettings.mySfx) return;
	if (!isLocalOwner && !window.spkmodPetSettings.otherSfx) return;

	// Respect the game's Sound Effects (SFX) volume slider (0..1)
	const sfxVol = typeof window.spkmodGetEffectiveSfxVolume === "function"
		? window.spkmodGetEffectiveSfxVolume()
		: 0.5;
	if (sfxVol <= 0.001) return;

	let volume = sfxVol * 0.45;
	if (!isLocalOwner && worldPos && gameState?.playerContainer?.position) {
		const myPos = gameState.playerContainer.position;
		const dist = Math.hypot(worldPos.x - myPos.x, worldPos.z - myPos.z);
		if (dist > 18) return;
		volume = sfxVol * Math.max(0.04, 0.35 * (1 - dist / 18));
	}
	volume = Math.max(0, Math.min(1, volume));
	if (volume <= 0.001) return;

	const pool = SPKMOD_PET_SFX_POOLS[pet.voiceType] || SPKMOD_PET_SFX_POOLS.slime;
	const sfxUrl = spkmodPickRandom(pool);
	if (!sfxUrl) return;

	const effScale = (typeof scaleMul === "number" && isFinite(scaleMul) && scaleMul > 0)
		? scaleMul
		: (isLocalOwner ? spkmodGetOwnerVisualScale({ isLocal: true }) : 1);
	const pitchMul = Math.abs(effScale - 1) > 0.03
		? Math.max(0.65, Math.min(1.6, 1 / Math.pow(effScale, 0.45)))
		: 1;

	if (sfxUrl.startsWith("synth:")) {
		try {
			spkmodPlayPetSynthVoice(pet, sfxUrl, volume, pitchMul);
		} catch (_) {}
		return;
	}

	try {
		const audio = new Audio(sfxUrl);
		audio.volume = volume;
		if (pitchMul !== 1) {
			if ("preservesPitch" in audio) audio.preservesPitch = false;
			if ("mozPreservesPitch" in audio) audio.mozPreservesPitch = false;
			if ("webkitPreservesPitch" in audio) audio.webkitPreservesPitch = false;
			audio.playbackRate = pitchMul;
		}
		audio.play().catch(() => {});
	} catch (_) {}
}

function spkmodSyncPetSpeechAnchor(instance) {
	if (!instance || !instance.speechAnchor || !instance.modelHolder) return;
	const curY = instance.modelHolder.position ? instance.modelHolder.position.y : 0;
	const fallbackY = (instance.pet && instance.pet.moveMode === "fly" && curY === 0) ? 1.25 : curY;
	instance.speechAnchor.position.y = fallbackY;
}

let _spkmodScratchVec3 = null;
let _spkmodScratchBox3 = null;

function spkmodComputePetVisualTopOffsetY(instance) {
	const baseTarget = (instance && instance.pet && instance.pet.targetHeight) || 0.65;
	if (!instance || !instance.modelHolder) return baseTarget;
	if (instance._cachedVisualTopY && instance._cachedVisualTopY > 0) {
		return instance._cachedVisualTopY;
	}
	const THREE = window.THREE;
	if (!THREE) return baseTarget;

	let measuredTop = 0;
	let nativeMonsterTop = 0;

	try {
		// Fast path for native monsters: inspect hidden native nameplate sprite (placed at heightM + 0.4 inside visual root)
		// Avoids expensive 25,000+ vertex CPU SkinnedMesh bounding-box loops!
		if (instance.monsterEntry && instance.monsterEntry.container) {
			const containerScaleY = Math.abs(instance.monsterEntry.container.scale?.y || 1);
			const visualScaleY = Math.abs(instance.monsterEntry.visual?.root?.scale?.y || 1);
			const combinedScaleY = containerScaleY * visualScaleY;
			instance.monsterEntry.container.traverse(obj => {
				if (obj && (obj.isSprite || obj.type === "Sprite") && obj.position && obj.position.y > 0.4) {
					const h = (obj.position.y - 0.4) * combinedScaleY;
					if (isFinite(h) && h > nativeMonsterTop && h <= 8.0) {
						nativeMonsterTop = h;
					}
				}
			});
		}

		// Only measure 3D mesh bounds if we don't already have an authoritative native monster heightM
		if (nativeMonsterTop <= 0) {
			if (!_spkmodScratchVec3) _spkmodScratchVec3 = new THREE.Vector3();
			if (!_spkmodScratchBox3) _spkmodScratchBox3 = new THREE.Box3();
			if (instance.root) instance.root.updateMatrixWorld(true);
			const holderWorldY = _spkmodScratchVec3.setFromMatrixPosition(instance.modelHolder.matrixWorld).y;
			let maxWorldY = -Infinity;

			const scanVisible = (node) => {
				if (!node || node.visible === false) return;
				if (node.isSprite || node.type === "Sprite") return;
				if (node.isMesh && node.geometry) {
					if (node.isSkinnedMesh && node.geometry.attributes?.position && typeof node.getVertexPosition === "function") {
						try {
							if (node.skeleton) node.skeleton.update();
							const pos = node.geometry.attributes.position;
							const stride = Math.max(1, Math.floor(pos.count / 240));
							for (let idx = 0; idx < pos.count; idx += stride) {
								node.getVertexPosition(idx, _spkmodScratchVec3);
								_spkmodScratchVec3.applyMatrix4(node.matrixWorld);
								if (isFinite(_spkmodScratchVec3.y) && _spkmodScratchVec3.y > maxWorldY) {
									maxWorldY = _spkmodScratchVec3.y;
								}
							}
						} catch (_) {}
					} else {
						if (!node.geometry.boundingBox) {
							try { node.geometry.computeBoundingBox(); } catch (_) {}
						}
						const localBox = node.geometry.boundingBox;
						if (localBox && !localBox.isEmpty()) {
							_spkmodScratchBox3.copy(localBox).applyMatrix4(node.matrixWorld);
							if (isFinite(_spkmodScratchBox3.max.y) && _spkmodScratchBox3.max.y > maxWorldY) {
								maxWorldY = _spkmodScratchBox3.max.y;
							}
						}
					}
				}
				const children = node.children;
				if (children && children.length > 0) {
					for (let i = 0; i < children.length; i++) {
						scanVisible(children[i]);
					}
				}
			};
			scanVisible(instance.modelHolder);

			if (isFinite(maxWorldY) && isFinite(holderWorldY)) {
				const holderScaleY = Math.max(0.05, Math.abs(instance.modelHolder.scale?.y || 1));
				const relTop = (maxWorldY - holderWorldY) / holderScaleY;
				if (relTop > 0 && relTop <= 8.0) {
					measuredTop = relTop;
				}
			}
		}
	} catch (_) {}

	const topY = Math.max(baseTarget, measuredTop, nativeMonsterTop, instance._peakVisualTopY || 0);
	if (isFinite(topY) && topY > 0) {
		instance._peakVisualTopY = Math.max(instance._peakVisualTopY || 0, topY);
		if (nativeMonsterTop > 0 || measuredTop > 0) {
			instance._cachedVisualTopY = instance._peakVisualTopY;
		}
	}
	return topY;
}

function spkmodPositionActivePetBubble(instance, entry) {
	if (!instance || !entry || !entry.sprite) return;
	const scaleMul = (isFinite(instance.ownerScaleCurrent) && instance.ownerScaleCurrent > 0) ? instance.ownerScaleCurrent : 1;
	const topY = spkmodComputePetVisualTopOffsetY(instance) * scaleMul;
	const clearance = 0.35 + Math.min(0.45, topY * 0.12);
	const spriteHalfH = (entry.sprite.scale && isFinite(entry.sprite.scale.y)) ? entry.sprite.scale.y * 0.5 : 0;
	entry.sprite.position.set(0, topY + clearance + spriteHalfH, 0);
}

function spkmodRepositionPetBubbleIfActive(instance) {
	if (!instance || instance.disposed || typeof gameState === "undefined" || !gameState?.chatBubbles?.bubbles?.get) return;
	const entry = gameState.chatBubbles.bubbles.get("spkmod_pet_bubble_" + instance.ownerKey);
	if (entry && entry.sprite) {
		spkmodSyncPetSpeechAnchor(instance);
		spkmodPositionActivePetBubble(instance, entry);
	}
}

function spkmodShowPetSpeechBubble(instance, customText) {
	if (!spkmodIsPetsSystemEnabled()) return;
	if (!instance || instance.disposed || !instance.root) return;
	if (!customText && !window.spkmodPetSettings.speechBubbles) return;
	if (typeof gameState === "undefined" || !gameState?.chatBubbles) return;
	const ownerPos = instance.resolveContainer?.()?.position;
	if (ownerPos && window.spkmodConcertStage?.isOnConcertStage?.(ownerPos)) return;

	const text = customText || spkmodGeneratePetSpeech(instance.pet);
	if (!text) return;

	spkmodSyncPetSpeechAnchor(instance);

	const bubbleKey = "spkmod_pet_bubble_" + instance.ownerKey;
	const showFn = window.__spkmodOrigChatBubblesShow || gameState.chatBubbles.show.bind(gameState.chatBubbles);
	try {
		showFn(bubbleKey, instance.speechAnchor, text);
		const entry = gameState.chatBubbles.bubbles?.get?.(bubbleKey);
		if (entry && entry.sprite) {
			spkmodPositionActivePetBubble(instance, entry);
		}
	} catch (err) {
		console.warn("[SpeakiMod+ Pets] Failed to show pet speech bubble:", err);
	}
}

function spkmodGetOwnerAnimController(instance) {
	if (!instance) return null;
	if (instance.isLocal) {
		return (typeof gameState !== "undefined")
			? (gameState?.localAnimationController || gameState?.localAvatar?.animationController || null)
			: null;
	}
	const rp = instance.resolveRemotePlayer?.();
	return rp?.avatar?.animationController || null;
}

function spkmodIsOwnerDancing(instance, cachedCtrl, nowMs) {
	const now = nowMs !== undefined ? nowMs : performance.now();
	if (instance.forceDanceUntil > now) return true;

	if (instance.isLocal) {
		if (
			window.PetDanceActive ||
			(window.RitualState && window.RitualState > 0) ||
			(window.PartnerDanceState && window.PartnerDanceState > 0) ||
			window.BeyBladeActive ||
			window.ReverseBeyBladeActive ||
			window.spkmodSpellDanceActive
		) {
			return true;
		}
	}
	const ctrl = cachedCtrl !== undefined ? cachedCtrl : spkmodGetOwnerAnimController(instance);
	if (ctrl) {
		if (ctrl.freeDancePlaying) return true;
		const clipName = ctrl.activeAction?.getClip?.()?.name || "";
		if (clipName && /^dance/i.test(clipName)) return true;
	}
	return false;
}

const SPKMOD_PET_DANCES = [
	{ id: "orbit_spin", color: "#ffd700" },
	{ id: "figure_eight", color: "#4de8ff" },
	{ id: "front_shimmy", color: "#ff72c6" },
	{ id: "backflip_bounce", color: "#ff9f43" },
	{ id: "flower_petal", color: "#c084fc" },
	{ id: "tornado_whirl", color: "#60a5fa" },
	{ id: "zig_zag_hop", color: "#4ade80" },
	{ id: "moonwalk_groove", color: "#facc15" }
];

function spkmodPickRandomPetDance(inst) {
	if (!inst) return SPKMOD_PET_DANCES[0];
	const prevId = inst.danceStyleId;
	let pool = SPKMOD_PET_DANCES;
	if (prevId && pool.length > 1) {
		pool = pool.filter(d => d.id !== prevId);
	}
	const picked = pool[Math.floor(Math.random() * pool.length)] || SPKMOD_PET_DANCES[0];
	inst.danceStyleId = picked.id;
	inst.danceElapsed = 0;
	inst.danceDir = Math.random() < 0.5 ? 1 : -1;
	return picked;
}

function spkmodIsOwnerFallenDown(instance, cachedCtrl, nowMs) {
	const now = nowMs !== undefined ? nowMs : performance.now();
	if (instance.forceFallDownUntil > now) return true;
	if (instance.isLocal && typeof gameState !== "undefined" && gameState?.isDead) return true;
	const ctrl = cachedCtrl !== undefined ? cachedCtrl : spkmodGetOwnerAnimController(instance);
	if (!ctrl) return false;
	if (ctrl.fallDownPlaying || ctrl.isDead) return true;
	const deathAct = ctrl.actions?.get?.("death");
	if (deathAct && ctrl.activeAction === deathAct) return true;
	const clipName = ctrl.activeAction?.getClip?.()?.name || "";
	if (clipName && /^(death|falldown|faint)/i.test(clipName)) return true;
	return false;
}

function spkmodCheckOwnerJumpTrigger(instance, ctrl) {
	if (!ctrl) {
		instance._wasOwnerJumping = false;
		instance._lastOwnerJumpTime = 0;
		return false;
	}
	const jumpAct = ctrl.actions?.get?.("jump") || null;
	const isJumpingNow = !!(
		(ctrl.oneShotPlaying && ctrl.oneShotClip === "jump")
		|| (jumpAct && ctrl.activeAction === jumpAct)
	);
	const jumpTime = (jumpAct && isFinite(jumpAct.time))
		? jumpAct.time
		: (isJumpingNow && isFinite(ctrl.activeAction?.time) ? ctrl.activeAction.time : 0);

	let triggered = false;
	if (isJumpingNow && !instance._wasOwnerJumping) {
		triggered = true;
	} else if (isJumpingNow && instance._wasOwnerJumping && jumpTime < (instance._lastOwnerJumpTime || 0) - 0.12) {
		// Detect rapid back-to-back jump restarts (e.g. bunny-hop / Auto-Jump)
		triggered = true;
	}
	instance._wasOwnerJumping = isJumpingNow;
	instance._lastOwnerJumpTime = isJumpingNow ? jumpTime : 0;
	return triggered;
}

function spkmodDisposePetInstance(instance) {
	if (!instance || instance.disposed) return;
	instance.disposed = true;
	if (instance.monsterTempId) {
		_spkmodDetachedMonsterEntries.delete(instance.monsterTempId);
	}
	if (instance.monsterEntry?.visual?.dispose) {
		try { instance.monsterEntry.visual.dispose(); } catch (_) {}
	}
	if (instance.mixer) {
		try {
			instance.mixer.stopAllAction();
			if (typeof instance.mixer.uncacheRoot === "function" && typeof instance.mixer.getRoot === "function") {
				instance.mixer.uncacheRoot(instance.mixer.getRoot());
			}
		} catch (_) {}
		instance.mixer = null;
	}
	if (instance._ownsVisualResources && instance.modelHolder) {
		const disposedGeoms = new Set();
		const disposedMats = new Set();
		const disposedTex = new Set();
		try {
			instance.modelHolder.traverse(obj => {
				if (!obj || !obj.isMesh) return;
				if (obj.geometry && !disposedGeoms.has(obj.geometry)) {
					disposedGeoms.add(obj.geometry);
					obj.geometry.dispose?.();
				}
				const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
				for (const m of mats) {
					if (!m || disposedMats.has(m)) continue;
					disposedMats.add(m);
					if (m.map && !disposedTex.has(m.map)) {
						disposedTex.add(m.map);
						m.map.dispose?.();
					}
					m.dispose?.();
				}
			});
		} catch (_) {}
	}
	if (instance.kommyBlink) {
		try {
			instance.kommyBlink.awakeTex?.dispose?.();
			instance.kommyBlink.asleepTex?.dispose?.();
		} catch (_) {}
		instance.kommyBlink = null;
	}
	if (typeof gameState !== "undefined" && gameState?.chatBubbles?.remove) {
		try {
			gameState.chatBubbles.remove(["spkmod_pet_bubble_" + instance.ownerKey]);
		} catch (_) {}
	}
	if (instance.modelHolder && typeof instance.modelHolder.clear === "function") {
		try { instance.modelHolder.clear(); } catch (_) {}
	}
	if (instance.speechAnchor && typeof instance.speechAnchor.clear === "function") {
		try { instance.speechAnchor.clear(); } catch (_) {}
	}
	if (instance.root) {
		if (instance.root.parent) {
			instance.root.parent.remove(instance.root);
		}
		if (typeof gameState !== "undefined" && gameState?.scene && typeof gameState.scene.remove === "function") {
			gameState.scene.remove(instance.root);
		}
	}
}

function spkmodSweepScenePetRoots(exactNameOrPrefix, keepRoot = null, matchPrefix = false) {
	if (typeof gameState === "undefined" || !gameState?.scene?.children) return;
	const children = gameState.scene.children;
	for (let i = children.length - 1; i >= 0; i--) {
		const child = children[i];
		if (!child || child === keepRoot || typeof child.name !== "string") continue;
		const hit = matchPrefix ? child.name.startsWith(exactNameOrPrefix) : (child.name === exactNameOrPrefix);
		if (hit) {
			gameState.scene.remove(child);
		}
	}
}

async function spkmodCreatePetInstance(ownerKey, pet, isLocal, resolveContainerFn, resolveRemotePlayerFn) {
	const isAborted = spkmodCosmeticBuildGuard("pets", spkmodIsPetsSystemEnabled);
	if (isAborted()) return null;
	const THREE = (window.THREE && window.THREE.Group && window.THREE.Mesh && window.THREE.BoxGeometry)
		? window.THREE
		: ((typeof spkmodEnsureThree === "function") ? await spkmodEnsureThree() : window.THREE);
	if (!THREE || !THREE.Group || typeof gameState === "undefined" || !gameState?.scene) return null;
	if (!await spkmodWaitForCosmeticBuildTurn("pets", isAborted)) return null;
	if (!_spkmodPetSpeechRequested) {
		_spkmodPetSpeechRequested = true;
		void fetchRemotePetSpeech();
	}

	const root = new THREE.Group();
	root.name = "spkmod_pet_root_" + ownerKey;
	const modelHolder = new THREE.Group();
	modelHolder.name = "spkmod_pet_model_holder";
	const speechAnchor = new THREE.Group();
	speechAnchor.name = "spkmod_pet_speech_anchor";
	root.add(modelHolder, speechAnchor);

	const ownerContainer = resolveContainerFn?.();
	const initOwnerScale = spkmodGetOwnerVisualScale({ isLocal, resolveRemotePlayer: resolveRemotePlayerFn });
	modelHolder.scale.setScalar(initOwnerScale);
	const initOwnerYaw = ownerContainer?.rotation ? (ownerContainer.rotation.y || 0) : 0;
	const initSide = Math.random() < 0.5 ? -1 : 1;
	const initSpawnAng = initOwnerYaw + initSide * (1.25 + Math.random() * 1.15);
	const initScaleBias = initOwnerScale >= 1 ? Math.min(1.8, (initOwnerScale - 1) * 0.85) : Math.max(-0.55, (initOwnerScale - 1) * 0.75);
	const initDist = Math.max(1.5, (pet?.moveMode === "fly" ? 2.85 : 2.55) + initScaleBias) + Math.random() * 1.1;
	if (ownerContainer?.position) {
		root.position.set(
			ownerContainer.position.x + Math.sin(initSpawnAng) * initDist,
			ownerContainer.position.y,
			ownerContainer.position.z + Math.cos(initSpawnAng) * initDist
		);
	}
	gameState.scene.add(root);

	const now = performance.now();
	const instance = {
		ownerKey,
		pet,
		isLocal,
		resolveContainer: resolveContainerFn,
		resolveRemotePlayer: resolveRemotePlayerFn,
		root,
		modelHolder,
		speechAnchor,
		mixer: null,
		monsterEntry: null,
		monsterTempId: null,
		spinningParts: [],
		wheels: [],
		walkPhase: Math.random() * Math.PI * 2,
		idlePhase: Math.random() * Math.PI * 2,
		orbitAngle: Math.random() * Math.PI * 2,
		lastX: root.position.x,
		lastZ: root.position.z,
		lastOwnerX: ownerContainer?.position ? ownerContainer.position.x : root.position.x,
		lastOwnerZ: ownerContainer?.position ? ownerContainer.position.z : root.position.z,
		ownerMovingUntilMs: 0,
		ownerMoveYaw: initOwnerYaw,
		wanderTargetX: root.position.x,
		wanderTargetZ: root.position.z,
		hasWanderTarget: false,
		nextWanderAtMs: now + 2200 + Math.random() * 3200,
		wanderSpeedMps: 1.9,
		walkSide: initSide,
		followDistTarget: initDist,
		followDistCurrent: initDist,
		sideOffsetTarget: initSide * (0.5 + Math.random() * 0.8),
		sideOffsetCurrent: initSide * 0.65,
		nextWalkShiftAtMs: now + 4200 + Math.random() * 4800,
		hoverHeightTarget: 1.25 + Math.random() * 0.35,
		hoverHeightCurrent: 1.32,
		idleLookYaw: initOwnerYaw,
		nextIdleLookAtMs: now + 1800 + Math.random() * 3200,
		velX: 0,
		velZ: 0,
		nextTalkAtMs: now + 14000 + Math.random() * 22000,
		nextDanceFxAtMs: 0,
		forceDanceUntil: 0,
		danceStyleId: null,
		danceElapsed: 0,
		danceDir: 1,
		_wasDancing: false,
		forceFallDownUntil: 0,
		petJumpActive: false,
		petJumpElapsed: 0,
		petJumpDuration: 0.60,
		pendingJumpAtMs: 0,
		_wasOwnerJumping: false,
		_lastOwnerJumpTime: 0,
		_petFallDownActive: false,
		_petFallDownUsingNativeClip: false,
		fallDownBlend: 0,
		fallDownSide: Math.random() < 0.5 ? -1 : 1,
		ownerScaleCurrent: initOwnerScale,
		ownerScaleTarget: initOwnerScale,
		_lastBubbleScale: initOwnerScale,
		disposed: false
	};

	instance.isBuildAborted = () => instance.disposed || isAborted();
	spkmodInstantiatePetVisual(pet, instance).catch(err => {
		if (!instance.isBuildAborted()) console.warn("[SpeakiMod+] Pet visual failed:", err);
	});
	return instance;
}

// ============================================================================
// 7. 60 FPS PET FOLLOW, PORING BOUNCE, FLY, IDLE & DANCE ANIMATION LOOP
// ============================================================================
let _spkmodPetLoopLastMs = performance.now();

function spkmodNormalizeAngleDiff(targetYaw, currentYaw) {
	return ((targetYaw - currentYaw + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI;
}

function spkmodGetPetComfortRange(inst) {
	const isFlyer = inst?.pet?.moveMode === "fly";
	const scaleMul = (isFinite(inst?.ownerScaleCurrent) && inst.ownerScaleCurrent > 0) ? inst.ownerScaleCurrent : 1;
	const visualH = Math.max(inst?.pet?.targetHeight || 0.65, inst?._peakVisualTopY || 0) * scaleMul;
	const sizeExtra = visualH > 1.0 ? Math.min(1.65, (visualH - 1.0) * 0.55) : 0;
	const scaleBias = scaleMul >= 1
		? Math.min(1.6, (scaleMul - 1) * 0.75)
		: Math.max(-0.55, (scaleMul - 1) * 0.70);
	const minR = Math.max(1.35, (isFlyer ? 2.40 : 2.15) + sizeExtra + scaleBias);
	const maxR = Math.max(2.75, (isFlyer ? 4.55 : 4.20) + sizeExtra + scaleBias * 1.2);
	return { minR, maxR };
}

function spkmodPickIdleWanderPoint(inst, ownerPos, ownerYaw) {
	const { minR, maxR } = spkmodGetPetComfortRange(inst);
	const isFlyer = inst?.pet?.moveMode === "fly";
	const curX = inst.root.position.x;
	const curZ = inst.root.position.z;

	let bestX = ownerPos.x + minR;
	let bestZ = ownerPos.z;
	let bestScore = -1;

	for (let attempt = 0; attempt < 8; attempt++) {
		// Pick a relaxed spot anywhere around the owner, preferring direct straight-line strolls that don't cut through the owner
		const ang = Math.random() < 0.65
			? (ownerYaw + (Math.random() < 0.5 ? 1 : -1) * (0.75 + Math.random() * 1.95))
			: (Math.random() * Math.PI * 2);
		const r = minR + Math.random() * (maxR - minR);
		const cx = ownerPos.x + Math.sin(ang) * r;
		const cz = ownerPos.z + Math.cos(ang) * r;
		const moveDist = Math.hypot(cx - curX, cz - curZ);

		// Check closest distance from the straight path (cur -> candidate) to the owner's position
		const segX = cx - curX;
		const segZ = cz - curZ;
		const segLenSq = segX * segX + segZ * segZ || 1;
		const tProj = Math.max(0, Math.min(1, ((ownerPos.x - curX) * segX + (ownerPos.z - curZ) * segZ) / segLenSq));
		const closestX = curX + segX * tProj;
		const closestZ = curZ + segZ * tProj;
		const pathClearance = Math.hypot(closestX - ownerPos.x, closestZ - ownerPos.z);

		let score = (moveDist >= 1.1 && moveDist <= 3.6) ? 10 : Math.min(moveDist, 6);
		if (pathClearance >= 1.35) score += 8;
		else if (pathClearance < 0.9) score -= 6;
		score += Math.random() * 1.5;

		if (score > bestScore) {
			bestScore = score;
			bestX = cx;
			bestZ = cz;
		}
	}

	inst.wanderTargetX = bestX;
	inst.wanderTargetZ = bestZ;
	inst.hasWanderTarget = true;
	inst.wanderSpeedMps = isFlyer
		? (1.75 + Math.random() * 0.95)
		: (1.55 + Math.random() * 0.85);
	if (isFlyer) {
		inst.hoverHeightTarget = 1.18 + Math.random() * 0.58;
	}
}

function spkmodUpdateSinglePetInstance(inst, dt, nowMs, preResolvedContainer) {
	if (!inst || inst.disposed || !inst.root) return;
	if (typeof gameState === "undefined" || !gameState?.scene) return;

	if (inst.root.parent !== gameState.scene) {
		gameState.scene.add(inst.root);
	}

	const ownerContainer = preResolvedContainer !== undefined ? preResolvedContainer : inst.resolveContainer?.();
	if (!ownerContainer || !ownerContainer.position) {
		inst.root.visible = false;
		return;
	}

	// Hide pets & silence speech bubbles for performers on the Monatium Concert Stage
	if (window.spkmodConcertStage?.isOnConcertStage?.(ownerContainer.position)) {
		inst.root.visible = false;
		if (!inst._hiddenOnStage) {
			inst._hiddenOnStage = true;
			if (gameState?.chatBubbles?.remove) {
				try { gameState.chatBubbles.remove(["spkmod_pet_bubble_" + inst.ownerKey]); } catch (_) {}
			}
		}
		return;
	}
	inst._hiddenOnStage = false;

	// Hide remote pets if setting is off, owner is hidden, or owner is > 28m away (distance culling)
	let remoteAnimThrottleSec = 0;
	if (!inst.isLocal) {
		if (!window.spkmodPetSettings.showRemotePets || ownerContainer.visible === false) {
			inst.root.visible = false;
			return;
		}
		const myPos = gameState?.playerContainer?.position;
		if (myPos) {
			const dxMe = ownerContainer.position.x - myPos.x;
			const dzMe = ownerContainer.position.z - myPos.z;
			const distSq = dxMe * dxMe + dzMe * dzMe;
			if (distSq > 784) { // 28 * 28
				inst.root.visible = false;
				return;
			}
			if (distSq > 144) { // 12 * 12
				remoteAnimThrottleSec = 0.05; // ~20 FPS skeletal animation LOD for distant remote pets
			}
		}
	}
	inst.root.visible = true;

	const ownerPos = ownerContainer.position;
	const ownerYaw = ownerContainer.rotation ? (ownerContainer.rotation.y || 0) : 0;
	const ownerCtrl = spkmodGetOwnerAnimController(inst);
	const isFallenDown = spkmodIsOwnerFallenDown(inst, ownerCtrl, nowMs);
	const isDancing = !isFallenDown && spkmodIsOwnerDancing(inst, ownerCtrl, nowMs);
	if (isDancing && !inst._wasDancing) {
		spkmodPickRandomPetDance(inst);
	}
	inst._wasDancing = isDancing;
	if (isDancing) {
		inst.danceElapsed = (inst.danceElapsed || 0) + dt;
	}
	const isFlyer = inst.pet.moveMode === "fly";

	// Sync pet size with owner's active Resizer Potion scale (smoothly eases on drink/expire, preserves across pet swaps)
	const targetOwnerScale = spkmodGetOwnerVisualScale(inst);
	inst.ownerScaleTarget = targetOwnerScale;
	const curOwnerScale = (isFinite(inst.ownerScaleCurrent) && inst.ownerScaleCurrent > 0) ? inst.ownerScaleCurrent : 1;
	const scaleDiff = targetOwnerScale - curOwnerScale;
	inst.ownerScaleCurrent = Math.abs(scaleDiff) < 0.002
		? targetOwnerScale
		: curOwnerScale + scaleDiff * Math.min(1, dt * 10);
	const ownerScale = (isFinite(inst.ownerScaleCurrent) && inst.ownerScaleCurrent > 0) ? inst.ownerScaleCurrent : 1;
	if (Math.abs(ownerScale - (inst._lastBubbleScale || 1)) > 0.02) {
		inst._lastBubbleScale = ownerScale;
		spkmodRepositionPetBubbleIfActive(inst);
	}

	const { minR, maxR } = spkmodGetPetComfortRange(inst);

	// Detect owner jump (Spacebar, Jump emote, Auto-Jump, or remote player jump)
	if (!isFallenDown && spkmodCheckOwnerJumpTrigger(inst, ownerCtrl)) {
		inst.pendingJumpAtMs = nowMs + 55 + Math.random() * 55;
	}
	if (isFallenDown) {
		inst.pendingJumpAtMs = 0;
		inst.petJumpActive = false;
	} else if (inst.pendingJumpAtMs > 0 && nowMs >= inst.pendingJumpAtMs) {
		inst.pendingJumpAtMs = 0;
		inst.petJumpActive = true;
		inst.petJumpElapsed = 0;
		inst.petJumpDuration = isFlyer ? 0.58 : 0.62;
		inst.fallDownBlend = 0;
	}

	// Sync pet lie-down / play-dead transition with owner fallDown / death state
	if (isFallenDown !== !!inst._petFallDownActive) {
		inst._petFallDownActive = isFallenDown;
		const monsterCtrl = inst.monsterEntry?.visual?.animationController;
		if (isFallenDown) {
			inst.fallDownSide = Math.random() < 0.5 ? -1 : 1;
			let usedNativeClip = false;
			if (monsterCtrl && typeof monsterCtrl.playFallDownEmote === "function") {
				try {
					usedNativeClip = !!monsterCtrl.playFallDownEmote();
				} catch (_) {}
			} else if (inst.fallAction) {
				usedNativeClip = true;
			}
			inst._petFallDownUsingNativeClip = usedNativeClip;
		} else {
			if (inst._petFallDownUsingNativeClip && monsterCtrl && typeof monsterCtrl.exitFallDown === "function") {
				try { monsterCtrl.exitFallDown(); } catch (_) {}
			}
			inst._petFallDownUsingNativeClip = false;
		}
	}

	inst.fallDownBlend = isFallenDown
		? Math.min(1, (inst.fallDownBlend || 0) + dt * 3.4)
		: Math.max(0, (inst.fallDownBlend || 0) - dt * 4.2);

	inst.idlePhase += dt * 3.4;
	inst.orbitAngle += dt * (isDancing ? 3.8 : 0.72);

	// Track whether the owner is walking/running vs standing idle
	const ownerDx = ownerPos.x - (inst.lastOwnerX ?? ownerPos.x);
	const ownerDz = ownerPos.z - (inst.lastOwnerZ ?? ownerPos.z);
	const ownerFrameMove = Math.hypot(ownerDx, ownerDz);
	const ownerSpeedMps = dt > 0 ? ownerFrameMove / dt : 0;
	if (ownerFrameMove > 0.008 && ownerSpeedMps > 0.35 && ownerFrameMove < 12) {
		inst.ownerMovingUntilMs = nowMs + 480;
		const travelYaw = Math.atan2(ownerDx, ownerDz);
		inst.ownerMoveYaw += spkmodNormalizeAngleDiff(travelYaw, inst.ownerMoveYaw) * Math.min(1, dt * 8);
	}
	inst.lastOwnerX = ownerPos.x;
	inst.lastOwnerZ = ownerPos.z;
	const ownerIsMoving = nowMs < (inst.ownerMovingUntilMs || 0);

	// Compute organic target world X/Z & desired travel speed
	let targetX = inst.root.position.x;
	let targetZ = inst.root.position.z;
	let desiredMaxSpeed = 3.6;
	let stopThreshold = 0.12;

	const distPetToOwner = Math.hypot(inst.root.position.x - ownerPos.x, inst.root.position.z - ownerPos.z);

	if (distPetToOwner > 22) {
		// Owner warped/teleported far away -> snap to a natural side spot near owner
		const snapAng = ownerYaw + (inst.walkSide || 1) * 1.65;
		const snapDist = minR + (maxR - minR) * 0.4;
		targetX = ownerPos.x + Math.sin(snapAng) * snapDist;
		targetZ = ownerPos.z + Math.cos(snapAng) * snapDist;
		inst.root.position.set(targetX, ownerPos.y, targetZ);
		inst.lastX = targetX;
		inst.lastZ = targetZ;
		inst.velX = 0;
		inst.velZ = 0;
		inst.hasWanderTarget = false;
		inst.nextWanderAtMs = nowMs + 2200 + Math.random() * 2800;
	} else if (isFallenDown) {
		// Lie still peacefully right where the pet is while owner is fallen down
		inst.hasWanderTarget = false;
		targetX = inst.root.position.x;
		targetZ = inst.root.position.z;
		stopThreshold = 0.05;
	} else if (isDancing) {
		inst.hasWanderTarget = false;
		const dStyle = inst.danceStyleId || "orbit_spin";
		const dT = inst.danceElapsed || 0;
		const dDir = inst.danceDir || 1;
		const baseR = Math.max(1.85, minR - 0.15);
		const fwdX = Math.sin(ownerYaw);
		const fwdZ = Math.cos(ownerYaw);
		const rightX = Math.cos(ownerYaw);
		const rightZ = -Math.sin(ownerYaw);

		if (dStyle === "figure_eight") {
			const t = dT * 2.1 * dDir;
			const localSide = Math.sin(t) * (baseR * 1.18);
			const localFwd = Math.sin(t * 2) * (baseR * 0.62) + baseR * 0.35;
			targetX = ownerPos.x + rightX * localSide + fwdX * localFwd;
			targetZ = ownerPos.z + rightZ * localSide + fwdZ * localFwd;
			desiredMaxSpeed = 9.5;
		} else if (dStyle === "front_shimmy") {
			const shimmy = Math.sin(dT * 5.2 * dDir) * Math.max(0.85, baseR * 0.58);
			const depth = baseR * 0.92 + Math.cos(dT * 10.4) * 0.22;
			targetX = ownerPos.x + fwdX * depth + rightX * shimmy;
			targetZ = ownerPos.z + fwdZ * depth + rightZ * shimmy;
			desiredMaxSpeed = 9.0;
		} else if (dStyle === "backflip_bounce") {
			const ang = inst.orbitAngle * 0.45 * dDir;
			const r = baseR * 0.95;
			targetX = ownerPos.x + Math.cos(ang) * r;
			targetZ = ownerPos.z + Math.sin(ang) * r;
			desiredMaxSpeed = 7.5;
		} else if (dStyle === "flower_petal") {
			const theta = dT * 1.65 * dDir;
			const r = baseR * (0.82 + 0.44 * Math.cos(theta * 4));
			targetX = ownerPos.x + Math.cos(theta) * r;
			targetZ = ownerPos.z + Math.sin(theta) * r;
			desiredMaxSpeed = 9.5;
		} else if (dStyle === "tornado_whirl") {
			const ang = dT * 5.6 * dDir;
			const r = baseR * (0.62 + 0.48 * (0.5 + 0.5 * Math.sin(dT * 2.4)));
			targetX = ownerPos.x + Math.cos(ang) * r;
			targetZ = ownerPos.z + Math.sin(ang) * r;
			desiredMaxSpeed = 12.0;
		} else if (dStyle === "zig_zag_hop") {
			const stepBeat = dT * 3.2;
			const ang = Math.floor(stepBeat) * 0.85 * dDir + (stepBeat % 1) * 0.85 * dDir;
			const zig = (Math.floor(stepBeat) % 2 === 0 ? 1.25 : 0.72);
			const r = baseR * zig;
			targetX = ownerPos.x + Math.cos(ang) * r;
			targetZ = ownerPos.z + Math.sin(ang) * r;
			desiredMaxSpeed = 10.5;
		} else if (dStyle === "moonwalk_groove") {
			const ang = dT * 2.15 * dDir;
			const r = baseR * 1.05;
			targetX = ownerPos.x + Math.cos(ang) * r;
			targetZ = ownerPos.z + Math.sin(ang) * r;
			desiredMaxSpeed = 7.5;
		} else {
			// orbit_spin (classic)
			const danceRadius = baseR + Math.sin(inst.idlePhase * 0.7) * 0.18;
			targetX = ownerPos.x + Math.cos(inst.orbitAngle * dDir) * danceRadius;
			targetZ = ownerPos.z + Math.sin(inst.orbitAngle * dDir) * danceRadius;
			desiredMaxSpeed = 8.5;
		}
		stopThreshold = 0.08;
	} else if (ownerIsMoving) {
		// Owner is walking/running -> natural world-space leash pursuit (straight chords, no circular boom-arm)
		if (inst.hasWanderTarget) {
			inst.hasWanderTarget = false;
		}
		inst.nextWanderAtMs = nowMs + 1800 + Math.random() * 2600;

		if (nowMs >= (inst.nextWalkShiftAtMs || 0)) {
			inst.nextWalkShiftAtMs = nowMs + 4200 + Math.random() * 4800;
			if (Math.random() < 0.35) {
				inst.walkSide = -(inst.walkSide || 1);
			}
			inst.followDistTarget = minR + 0.15 + Math.random() * Math.max(0.5, maxR - minR - 0.3);
			inst.sideOffsetTarget = (inst.walkSide || 1) * (0.45 + Math.random() * 0.95);
			if (isFlyer) {
				inst.hoverHeightTarget = 1.20 + Math.random() * 0.55;
			}
		}

		const blendRate = Math.min(1, dt * 1.4);
		inst.followDistCurrent = (isFinite(inst.followDistCurrent) ? inst.followDistCurrent : (minR + 0.6))
			+ ((isFinite(inst.followDistTarget) ? inst.followDistTarget : (minR + 0.6)) - (isFinite(inst.followDistCurrent) ? inst.followDistCurrent : (minR + 0.6))) * blendRate;
		inst.sideOffsetCurrent = (isFinite(inst.sideOffsetCurrent) ? inst.sideOffsetCurrent : 0.6)
			+ ((isFinite(inst.sideOffsetTarget) ? inst.sideOffsetTarget : 0.6) - (isFinite(inst.sideOffsetCurrent) ? inst.sideOffsetCurrent : 0.6)) * blendRate;

		const desiredDist = Math.max(minR, Math.min(maxR, inst.followDistCurrent));
		const heading = isFinite(inst.ownerMoveYaw) ? inst.ownerMoveYaw : ownerYaw;
		const moveDirX = Math.sin(heading);
		const moveDirZ = Math.cos(heading);
		const rightX = moveDirZ;
		const rightZ = -moveDirX;

		const stopR = Math.max(minR, desiredDist * 0.84);
		const fullPaceR = desiredDist * 1.06;

		if (distPetToOwner < minR * 0.72) {
			// Owner walked right into pet's personal space -> calmly step aside to comfort range
			const awayX = distPetToOwner > 0.05 ? (inst.root.position.x - ownerPos.x) / distPetToOwner : rightX * (inst.walkSide || 1);
			const awayZ = distPetToOwner > 0.05 ? (inst.root.position.z - ownerPos.z) / distPetToOwner : rightZ * (inst.walkSide || 1);
			targetX = ownerPos.x + awayX * (minR + 0.35) + rightX * (inst.sideOffsetCurrent * 0.35);
			targetZ = ownerPos.z + awayZ * (minR + 0.35) + rightZ * (inst.sideOffsetCurrent * 0.35);
			desiredMaxSpeed = Math.max(2.6, ownerSpeedMps * 0.95);
			stopThreshold = 0.2;
		} else if (distPetToOwner > stopR) {
			// Smooth continuous world-space leash pursuit (no binary stop/start chatter, no circular arc)
			const awayX = (inst.root.position.x - ownerPos.x) / distPetToOwner;
			const awayZ = (inst.root.position.z - ownerPos.z) / distPetToOwner;
			// Small lateral lane bias only when trailing roughly behind owner so it glides gently to a side
			const trailingDot = -(awayX * moveDirX + awayZ * moveDirZ);
			const lateralFactor = Math.max(0, trailingDot) * 0.35;
			let goalX = ownerPos.x + awayX * stopR + rightX * (inst.sideOffsetCurrent * lateralFactor);
			let goalZ = ownerPos.z + awayZ * stopR + rightZ * (inst.sideOffsetCurrent * lateralFactor);
			const gx = goalX - ownerPos.x;
			const gz = goalZ - ownerPos.z;
			const gDist = Math.hypot(gx, gz);
			if (gDist > 0.01 && gDist < minR) {
				goalX = ownerPos.x + (gx / gDist) * minR;
				goalZ = ownerPos.z + (gz / gDist) * minR;
			}
			targetX = goalX;
			targetZ = goalZ;
			const ramp = Math.min(1, (distPetToOwner - stopR) / Math.max(0.35, fullPaceR - stopR));
			const excess = Math.max(0, distPetToOwner - fullPaceR);
			desiredMaxSpeed = Math.min(12.0, ownerSpeedMps * (0.2 + 0.85 * ramp) + excess * 1.6);
			stopThreshold = 0.15;
		} else {
			// Already comfortably within range -> hold/coast naturally instead of orbiting when owner turns
			targetX = inst.root.position.x;
			targetZ = inst.root.position.z;
			stopThreshold = 0.2;
		}
	} else {
		// Owner is standing idle -> pet stays nearby, pauses, looks around, and autonomously wanders in [minR, maxR]
		if (inst.hasWanderTarget) {
			const targetDistFromOwner = Math.hypot(inst.wanderTargetX - ownerPos.x, inst.wanderTargetZ - ownerPos.z);
			if (targetDistFromOwner > maxR + 0.65 || targetDistFromOwner < minR * 0.72) {
				spkmodPickIdleWanderPoint(inst, ownerPos, ownerYaw);
			}
		} else {
			if (distPetToOwner < minR * 0.82 || distPetToOwner > maxR + 0.45) {
				// Step out of personal space or trot back if somehow out of range
				spkmodPickIdleWanderPoint(inst, ownerPos, ownerYaw);
				if (distPetToOwner > maxR + 1.2) {
					inst.wanderSpeedMps = Math.min(6.5, 2.6 + (distPetToOwner - maxR) * 1.2);
				}
			} else if (nowMs >= (inst.nextWanderAtMs || 0)) {
				spkmodPickIdleWanderPoint(inst, ownerPos, ownerYaw);
			}
		}

		if (inst.hasWanderTarget) {
			targetX = inst.wanderTargetX;
			targetZ = inst.wanderTargetZ;
			const remain = Math.hypot(targetX - inst.root.position.x, targetZ - inst.root.position.z);
			if (remain <= 0.14) {
				inst.hasWanderTarget = false;
				inst.nextWanderAtMs = nowMs + 2800 + Math.random() * 4400;
				inst.nextIdleLookAtMs = nowMs + 600 + Math.random() * 1400;
				targetX = inst.root.position.x;
				targetZ = inst.root.position.z;
			} else {
				// Gentle ease-out as pet approaches its idle wander spot
				const ease = remain < 0.85 ? Math.max(0.35, remain / 0.85) : 1.0;
				desiredMaxSpeed = (inst.wanderSpeedMps || 1.9) * ease;
				stopThreshold = 0.12;
			}
		} else {
			// Resting in place -> occasionally pick a curious gaze direction
			if (nowMs >= (inst.nextIdleLookAtMs || 0)) {
				inst.nextIdleLookAtMs = nowMs + 2200 + Math.random() * 3200;
				const roll = Math.random();
				if (roll < 0.42) {
					// Glance fondly at owner
					inst.idleLookYaw = Math.atan2(ownerPos.x - inst.root.position.x, ownerPos.z - inst.root.position.z);
				} else if (roll < 0.72) {
					// Look roughly the same way as owner
					inst.idleLookYaw = ownerYaw + (Math.random() - 0.5) * 0.9;
				} else {
					// Curious glance around the environment
					inst.idleLookYaw = inst.modelHolder.rotation.y + (Math.random() - 0.5) * 2.4;
				}
			}
		}
	}

	// Compute desired velocity with gentle personal-space skirting around the owner
	const dx = targetX - inst.root.position.x;
	const dz = targetZ - inst.root.position.z;
	const distToTarget = Math.hypot(dx, dz);

	let desVelX = 0;
	let desVelZ = 0;
	if (distToTarget > stopThreshold) {
		let dirX = dx / distToTarget;
		let dirZ = dz / distToTarget;

		// Only gently nudge outward if path gets right up against the owner's body
		const avoidR = Math.max(0.75, Math.min(2.8, 1.15 * ownerScale));
		if (!isDancing && distPetToOwner > 0.05 && distPetToOwner < avoidR) {
			const toOwnerX = (ownerPos.x - inst.root.position.x) / distPetToOwner;
			const toOwnerZ = (ownerPos.z - inst.root.position.z) / distPetToOwner;
			const approachDot = dirX * toOwnerX + dirZ * toOwnerZ;
			if (approachDot > 0.25) {
				const cross = toOwnerX * dirZ - toOwnerZ * dirX;
				const sideSign = cross >= 0 ? 1 : -1;
				const tangX = -toOwnerZ * sideSign;
				const tangZ = toOwnerX * sideSign;
				const pushOut = (avoidR - distPetToOwner) / avoidR;
				dirX = dirX * 0.45 + tangX * 0.35 - toOwnerX * (0.75 * pushOut);
				dirZ = dirZ * 0.45 + tangZ * 0.35 - toOwnerZ * (0.75 * pushOut);
				const dLen = Math.hypot(dirX, dirZ) || 1;
				dirX /= dLen;
				dirZ /= dLen;
			}
		}

		const spd = Math.min(desiredMaxSpeed, distToTarget / Math.max(dt, 0.016));
		desVelX = dirX * spd;
		desVelZ = dirZ * spd;
	}

	// Smooth velocity damping for natural starts, stops, and turns
	const damp = 1 - Math.exp(-dt * (isDancing ? 14.0 : 8.5));
	inst.velX = (inst.velX || 0) + (desVelX - (inst.velX || 0)) * damp;
	inst.velZ = (inst.velZ || 0) + (desVelZ - (inst.velZ || 0)) * damp;
	if (Math.hypot(inst.velX, inst.velZ) < 0.02 && distToTarget <= stopThreshold) {
		inst.velX = 0;
		inst.velZ = 0;
	}
	inst.root.position.x += inst.velX * dt;
	inst.root.position.z += inst.velZ * dt;

	const frameMoved = Math.hypot(inst.root.position.x - inst.lastX, inst.root.position.z - inst.lastZ);
	const moveSpeedMps = dt > 0 ? frameMoved / dt : 0;
	const isMoving = moveSpeedMps > 0.22;

	// Spin wheels if vehicle pet (scale angular velocity by wheel radius when resized)
	if (inst.wheels && inst.wheels.length > 0 && frameMoved > 0.0005) {
		const wheelAngle = frameMoved / Math.max(0.05, 0.14 * ownerScale);
		for (const w of inst.wheels) {
			w.rotation.x += wheelAngle;
		}
	}

	// Spin propellers / rotors / turrets (power down gently while lying down)
	if (inst.spinningParts && inst.spinningParts.length > 0) {
		const spinFactor = 1 - (inst.fallDownBlend || 0) * 0.92;
		for (const sp of inst.spinningParts) {
			sp.rotation.y += dt * 14.0 * spinFactor;
		}
	}

	// Smooth yaw facing
	if ((inst.fallDownBlend || 0) > 0.25) {
		// Keep fallen pet lying steadily without spinning on the floor
	} else if (isDancing) {
		const dStyle = inst.danceStyleId || "orbit_spin";
		const dT = inst.danceElapsed || 0;
		const dDir = inst.danceDir || 1;
		if (dStyle === "front_shimmy") {
			const toOwnerYaw = Math.atan2(ownerPos.x - inst.root.position.x, ownerPos.z - inst.root.position.z);
			const desiredYaw = toOwnerYaw + Math.sin(dT * 5.2 * dDir) * 0.45;
			inst.modelHolder.rotation.y += spkmodNormalizeAngleDiff(desiredYaw, inst.modelHolder.rotation.y) * Math.min(1, dt * 12);
		} else if (dStyle === "figure_eight" || dStyle === "flower_petal") {
			if (frameMoved > 0.002) {
				const desiredYaw = Math.atan2(inst.root.position.x - inst.lastX, inst.root.position.z - inst.lastZ);
				inst.modelHolder.rotation.y += spkmodNormalizeAngleDiff(desiredYaw, inst.modelHolder.rotation.y) * Math.min(1, dt * 10);
			}
		} else if (dStyle === "moonwalk_groove") {
			// Face opposite to travel direction for classic moonwalk, with periodic flourish spins
			const spinWindow = dT % 3.2;
			if (spinWindow > 2.65) {
				inst.modelHolder.rotation.y += dt * 14.0 * dDir;
			} else if (frameMoved > 0.002) {
				const backwardYaw = Math.atan2(inst.lastX - inst.root.position.x, inst.lastZ - inst.root.position.z);
				inst.modelHolder.rotation.y += spkmodNormalizeAngleDiff(backwardYaw, inst.modelHolder.rotation.y) * Math.min(1, dt * 10);
			}
		} else if (dStyle === "tornado_whirl") {
			inst.modelHolder.rotation.y += dt * 16.5 * dDir;
		} else if (dStyle === "backflip_bounce") {
			const toOwnerYaw = Math.atan2(ownerPos.x - inst.root.position.x, ownerPos.z - inst.root.position.z);
			inst.modelHolder.rotation.y += spkmodNormalizeAngleDiff(toOwnerYaw, inst.modelHolder.rotation.y) * Math.min(1, dt * 8);
		} else if (dStyle === "zig_zag_hop") {
			inst.modelHolder.rotation.y += dt * 5.5 * dDir;
		} else {
			inst.modelHolder.rotation.y += dt * 7.2 * dDir;
		}
	} else if (isMoving && frameMoved > 0.002) {
		const desiredYaw = Math.atan2(inst.root.position.x - inst.lastX, inst.root.position.z - inst.lastZ);
		const diff = spkmodNormalizeAngleDiff(desiredYaw, inst.modelHolder.rotation.y);
		inst.modelHolder.rotation.y += diff * Math.min(1, dt * 8.5);
	} else {
		// Curiously look toward idle gaze target (owner, ahead, or surroundings)
		const targetLookYaw = isFinite(inst.idleLookYaw) ? inst.idleLookYaw : ownerYaw;
		const diff = spkmodNormalizeAngleDiff(targetLookYaw, inst.modelHolder.rotation.y);
		inst.modelHolder.rotation.y += diff * Math.min(1, dt * 3.6);
	}

	// Ground height + Vertical Bounce / Hover / Jump / FallDown / Idle Bop / Dance Jump
	const baseY = ownerPos.y;
	if (Math.abs(inst.root.position.y - baseY) > 4) {
		inst.root.position.y = baseY;
	} else {
		inst.root.position.y += (baseY - inst.root.position.y) * Math.min(1, dt * 12);
	}

	let poseY = 0;
	let poseSX = 1, poseSY = 1, poseSZ = 1;
	let poseRotX = inst.modelHolder.rotation.x;
	let poseRotZ = inst.modelHolder.rotation.z;

	const flyerHoverScale = Math.max(0.55, Math.min(2.2, 0.35 + 0.65 * ownerScale));
	const hopScale = Math.max(0.45, Math.min(2.2, ownerScale));

	if (isDancing) {
		const dStyle = inst.danceStyleId || "orbit_spin";
		const dT = inst.danceElapsed || 0;
		const dDir = inst.danceDir || 1;
		const baseHover = isFlyer ? (1.15 * flyerHoverScale) : 0;
		inst.walkPhase += dt * 11.0;

		if (dStyle === "figure_eight") {
			const hop = Math.abs(Math.sin(dT * 7.5));
			poseY = baseHover + hop * 0.36 * hopScale;
			const squash = Math.cos(dT * 15.0) * 0.12;
			poseSX = 1 + squash;
			poseSY = 1 - squash * 1.15;
			poseSZ = 1 + squash;
			poseRotZ = Math.cos(dT * 2.1 * dDir) * 0.36;
			poseRotX = Math.sin(dT * 7.5) * 0.12;
		} else if (dStyle === "front_shimmy") {
			const bounce = Math.abs(Math.sin(dT * 10.4));
			poseY = baseHover + bounce * 0.32 * hopScale;
			const squash = Math.sin(dT * 10.4) * 0.14;
			poseSX = 1 + squash;
			poseSY = 1 - squash * 1.1;
			poseSZ = 1 + squash;
			poseRotZ = Math.sin(dT * 10.4 * dDir) * 0.34;
			poseRotX = Math.sin(dT * 5.2) * 0.18;
		} else if (dStyle === "backflip_bounce") {
			const cycle = (dT * 1.35) % 1;
			if (cycle < 0.72) {
				const p = cycle / 0.72;
				const arc = 4 * p * (1 - p);
				poseY = baseHover + arc * 1.15 * hopScale;
				poseRotX = -p * Math.PI * 2;
				poseRotZ = Math.sin(p * Math.PI) * 0.12 * dDir;
				poseSX = 1 - arc * 0.1;
				poseSY = 1 + arc * 0.16;
				poseSZ = 1 - arc * 0.1;
			} else {
				const lp = (cycle - 0.72) / 0.28;
				const landSquash = Math.sin(lp * Math.PI) * 0.24;
				poseY = baseHover;
				poseRotX = 0;
				poseRotZ = 0;
				poseSX = 1 + landSquash;
				poseSY = 1 - landSquash * 1.15;
				poseSZ = 1 + landSquash;
			}
		} else if (dStyle === "flower_petal") {
			const floatWave = 0.5 + 0.5 * Math.sin(dT * 4.2);
			poseY = baseHover + (0.14 + floatWave * 0.42) * hopScale;
			const sway = Math.sin(dT * 3.3);
			poseSX = 1 + sway * 0.08;
			poseSY = 1 - sway * 0.08;
			poseSZ = 1 + sway * 0.08;
			poseRotZ = Math.sin(dT * 3.3 * dDir) * 0.28;
			poseRotX = Math.cos(dT * 3.3) * 0.16;
		} else if (dStyle === "tornado_whirl") {
			const lift = 0.5 + 0.5 * Math.sin(dT * 2.4 + Math.PI);
			poseY = baseHover + (0.18 + lift * 0.58) * hopScale;
			poseSX = 0.92 + Math.sin(dT * 14) * 0.08;
			poseSY = 1.12 - Math.sin(dT * 14) * 0.08;
			poseSZ = 0.92 + Math.sin(dT * 14) * 0.08;
			poseRotX = Math.sin(dT * 7.5) * 0.28;
			poseRotZ = Math.cos(dT * 7.5) * 0.28;
		} else if (dStyle === "zig_zag_hop") {
			const beat = (dT * 3.2) % 1;
			const arc = 4 * beat * (1 - beat);
			poseY = baseHover + arc * 0.68 * hopScale;
			const squash = (beat < 0.16 || beat > 0.84) ? 0.18 : -0.10 * arc;
			poseSX = 1 + squash;
			poseSY = 1 - squash * 1.15;
			poseSZ = 1 + squash;
			poseRotZ = (Math.floor(dT * 3.2) % 2 === 0 ? 1 : -1) * arc * 0.32;
			poseRotX = (0.5 - beat) * 0.26 * arc;
		} else if (dStyle === "moonwalk_groove") {
			const slideBob = Math.abs(Math.sin(dT * 6.4)) * 0.14;
			poseY = baseHover + slideBob * hopScale;
			const groove = Math.sin(dT * 6.4) * 0.08;
			poseSX = 1 + groove;
			poseSY = 1 - groove;
			poseSZ = 1 + groove;
			poseRotX = -0.22 + Math.sin(dT * 6.4) * 0.08;
			poseRotZ = Math.sin(dT * 3.2 * dDir) * 0.18;
		} else {
			// orbit_spin (classic)
			const jumpWave = Math.abs(Math.sin(inst.walkPhase));
			poseY = baseHover + jumpWave * 0.46 * hopScale;
			const squash = Math.cos(inst.walkPhase * 2) * 0.15;
			poseSX = 1 + squash;
			poseSY = 1 - squash * 1.2;
			poseSZ = 1 + squash;
			poseRotZ = Math.sin(inst.walkPhase) * 0.24;
			poseRotX = Math.cos(inst.walkPhase * 0.5) * 0.14;
		}

		if (nowMs >= inst.nextDanceFxAtMs && gameState?.skillParticles) {
			inst.nextDanceFxAtMs = nowMs + 750;
			const danceDef = SPKMOD_PET_DANCES.find(d => d.id === dStyle);
			try {
				gameState.skillParticles.emit({
					count: 6,
					texture: "star4",
					color: danceDef?.color || "#ffd700",
					axis: "up",
					coneAngleDeg: 55,
					speedMinMps: 0.8,
					speedMaxMps: 2.0,
					gravityMps2: 2.2,
					sizeM: 0.22,
					lifeSecMin: 0.35,
					lifeSecMax: 0.7,
					spawnJitterSec: 0.02
				}, inst.root.position);
			} catch (_) {}
		}
	} else if (isFlyer) {
		const targetHover = isFinite(inst.hoverHeightTarget) ? inst.hoverHeightTarget : 1.32;
		inst.hoverHeightCurrent = (isFinite(inst.hoverHeightCurrent) ? inst.hoverHeightCurrent : 1.32)
			+ (targetHover - (isFinite(inst.hoverHeightCurrent) ? inst.hoverHeightCurrent : 1.32)) * Math.min(1, dt * 1.6);
		const hoverBob = Math.sin(inst.idlePhase * 1.15) * 0.13 * hopScale;
		poseY = inst.hoverHeightCurrent * flyerHoverScale + hoverBob;
		const breathe = 1 + Math.sin(inst.idlePhase) * 0.03;
		poseSX = breathe;
		poseSY = breathe;
		poseSZ = breathe;
		const targetPitch = isMoving ? Math.min(0.24, moveSpeedMps * 0.04) : Math.sin(inst.idlePhase * 0.7) * 0.04;
		poseRotX = inst.modelHolder.rotation.x + (targetPitch - inst.modelHolder.rotation.x) * Math.min(1, dt * 8);
		poseRotZ = Math.cos(inst.idlePhase * 0.8) * 0.06;
	} else if (inst.pet.id === "urorong") {
		// A snake glides close to the ground; the clip supplies the tail movement.
		inst.walkPhase += dt * (isMoving ? 7 : 2.6);
		poseY = Math.abs(Math.sin(inst.walkPhase)) * 0.008 * hopScale;
		poseRotX = 0;
		poseRotZ = Math.sin(inst.walkPhase) * (isMoving ? 0.018 : 0.006);
	} else if (isMoving) {
		// Poring-style walking bounce!
		inst.walkPhase += dt * Math.min(13.5, Math.max(7.2, moveSpeedMps * 2.15));
		const hop = Math.abs(Math.sin(inst.walkPhase));
		poseY = hop * Math.min(0.34, 0.18 + moveSpeedMps * 0.045) * hopScale;
		const squash = Math.cos(inst.walkPhase * 2) * 0.13;
		poseSX = 1 + squash;
		poseSY = 1 - squash * 1.25;
		poseSZ = 1 + squash;
		poseRotX = Math.sin(inst.walkPhase) * 0.12;
		poseRotZ = 0;
	} else {
		// Gentle Poring idle bounce / bop
		const bop = Math.max(0, Math.sin(inst.idlePhase)) * 0.075 * hopScale;
		const squash = Math.sin(inst.idlePhase) * 0.045;
		poseY = bop;
		poseSX = 1 - squash * 0.6;
		poseSY = 1 + squash;
		poseSZ = 1 - squash * 0.6;
		poseRotX = inst.modelHolder.rotation.x * 0.85;
		poseRotZ = Math.sin(inst.idlePhase * 0.5) * 0.03;
	}

	// Overlay joyful parabolic Jump arc (mimicking owner jump!)
	if (inst.petJumpActive) {
		inst.petJumpElapsed = (inst.petJumpElapsed || 0) + dt;
		const dur = inst.petJumpDuration || 0.60;
		if (inst.petJumpElapsed >= dur) {
			inst.petJumpActive = false;
		} else {
			const p = inst.petJumpElapsed / dur;
			const arc = 4 * p * (1 - p); // Smooth 0 -> 1 -> 0 parabola
			if (isFlyer) {
				const baseH = (isFinite(inst.hoverHeightCurrent) ? inst.hoverHeightCurrent : 1.32) * flyerHoverScale;
				poseY = baseH + arc * 0.68 * hopScale;
				const stretch = arc * 0.08;
				poseSX = 1 - stretch * 0.5;
				poseSY = 1 + stretch;
				poseSZ = 1 - stretch * 0.5;
				poseRotX = -arc * 0.26;
				poseRotZ = Math.sin(p * Math.PI * 2) * 0.24;
			} else {
				poseY = arc * 0.92 * hopScale;
				let stretchY = 0;
				if (p < 0.15) {
					stretchY = -0.18 * Math.sin((p / 0.15) * Math.PI);
				} else if (p > 0.84) {
					stretchY = -0.20 * Math.sin(((p - 0.84) / 0.16) * Math.PI);
				} else {
					stretchY = 0.16 * arc;
				}
				poseSX = 1 - stretchY * 0.55;
				poseSY = 1 + stretchY;
				poseSZ = 1 - stretchY * 0.55;
				poseRotX = (0.5 - p) * 0.34 * arc;
				poseRotZ = 0;
			}
		}
	}

	// Overlay Lie Down / Play Dead pose (smoothly eases down and back up)
	const keepUpright = inst.pet.spec?.keepUpright;
	if ((inst.fallDownBlend || 0) > 0.001) {
		const b = inst.fallDownBlend;
		const ease = 1 - Math.pow(1 - b, 3);
		const sleepyBreathe = Math.sin(inst.idlePhase * 0.45) * 0.025 * ease;
		if (inst._petFallDownUsingNativeClip || keepUpright) {
			// Settle onto the floor without adding the procedural side-flop.
			poseY = poseY * (1 - ease) + 0.02 * ownerScale * ease;
			poseRotX = poseRotX * (1 - ease);
			poseRotZ = poseRotZ * (1 - ease);
			poseSX = poseSX * (1 - ease) + (1 + sleepyBreathe) * ease;
			poseSY = poseSY * (1 - ease) + (1 - sleepyBreathe) * ease;
			poseSZ = poseSZ * (1 - ease) + (1 + sleepyBreathe) * ease;
		} else {
			// Procedural dramatic side-flop resting flush on the ground
			const fallFloorY = Math.max(0.14, Math.min(0.32, (inst.pet?.targetHeight || 0.65) * 0.34)) * ownerScale;
			const settleBounce = b > 0.78 ? Math.sin(((b - 0.78) / 0.22) * Math.PI) * 0.05 * hopScale : 0;
			const targetRoll = (inst.fallDownSide || 1) * (Math.PI * 0.47);
			poseY = poseY * (1 - ease) + (fallFloorY + settleBounce) * ease;
			poseRotX = poseRotX * (1 - ease);
			poseRotZ = poseRotZ * (1 - ease) + targetRoll * ease;
			poseSX = poseSX * (1 - ease) + (1 + sleepyBreathe) * ease;
			poseSY = poseSY * (1 - ease) + (1 - sleepyBreathe) * ease;
			poseSZ = poseSZ * (1 - ease) + (1 + sleepyBreathe) * ease;
		}
	}

	inst.modelHolder.position.y = poseY;
	inst.modelHolder.scale.set(poseSX * ownerScale, poseSY * ownerScale, poseSZ * ownerScale);
	inst.modelHolder.rotation.x = keepUpright ? 0 : poseRotX;
	inst.modelHolder.rotation.z = keepUpright ? 0 : poseRotZ;

	// Keep speech bubble anchor synced with pet vertical hover/bounce height
	if (inst.speechAnchor) {
		inst.speechAnchor.position.y = inst.modelHolder.position.y;
	}

	// Update native monster visual or GLTF/FBX AnimationMixer (with LOD throttling for distant remote pets)
	let animStepDt = dt;
	let shouldStepAnim = true;
	if (remoteAnimThrottleSec > 0) {
		inst._animAccumDt = (inst._animAccumDt || 0) + dt;
		if (inst._animAccumDt >= remoteAnimThrottleSec) {
			animStepDt = inst._animAccumDt;
			inst._animAccumDt = 0;
		} else {
			shouldStepAnim = false;
		}
	}

	if (inst.monsterEntry && inst.monsterEntry.visual) {
		try {
			const curVisual = inst.monsterEntry.visual;
			const mCtrl = curVisual.animationController;
			// Only sanitize & measure ONCE per visual (and on async upgradeToSkinned swap) instead of traversing every frame!
			if (inst._sanitizedMonsterVisual !== curVisual) {
				inst._sanitizedMonsterVisual = curVisual;
				inst._lastMeasuredMonsterVisual = curVisual;
				inst._lastMonsterLoco = null;
				inst._peakVisualTopY = 0;
				inst._cachedVisualTopY = 0;
				spkmodDisableRaycastAndSanitize(inst.monsterEntry.container, true);
				if (isFallenDown && mCtrl && typeof mCtrl.playFallDownEmote === "function") {
					inst._petFallDownUsingNativeClip = !!mCtrl.playFallDownEmote();
				}
				spkmodRepositionPetBubbleIfActive(inst);
			}
			if (!isFallenDown && mCtrl && typeof mCtrl.setLocomotion === "function") {
				const wantLoco = !!(isMoving || isDancing);
				if (inst._lastMonsterLoco !== wantLoco) {
					inst._lastMonsterLoco = wantLoco;
					mCtrl.setLocomotion(wantLoco);
				}
			}
			if (shouldStepAnim) {
				curVisual.update?.(animStepDt);
			}
		} catch (_) {}
	}
	if (inst.mixer) {
		try {
			let desiredAction = null;
			if (isFallenDown && inst.fallAction) {
				desiredAction = inst.fallAction;
			} else if (inst.idleAction && inst.walkAction) {
				desiredAction = (isMoving || isDancing) ? inst.walkAction : inst.idleAction;
			} else if (inst.idleAction) {
				desiredAction = inst.idleAction;
			}
			if (desiredAction && inst.activeGlbAction !== desiredAction) {
				desiredAction.reset().play();
				if (inst.activeGlbAction) {
					inst.activeGlbAction.crossFadeTo(desiredAction, 0.18, false);
				}
				inst.activeGlbAction = desiredAction;
			}
			if (shouldStepAnim) {
				inst.mixer.update(animStepDt);
			}
		} catch (_) {}
	}
	if (inst.kommyBlink && nowMs >= inst.kommyBlink.nextToggleMs) {
		const kb = inst.kommyBlink;
		kb.mat.map = (kb.mat.map === kb.asleepTex) ? kb.awakeTex : kb.asleepTex;
		kb.mat.needsUpdate = true;
		kb.nextToggleMs = nowMs + 8000 + Math.random() * 4000;
	}

	inst.lastX = inst.root.position.x;
	inst.lastZ = inst.root.position.z;

	// Periodic random speech bubbles & noises
	if (nowMs >= inst.nextTalkAtMs) {
		inst.nextTalkAtMs = nowMs + 26000 + Math.random() * 34000;
		if (window.spkmodPetSettings.speechBubbles) {
			spkmodShowPetSpeechBubble(inst);
		}
		spkmodPlayPetSfx(inst.pet, inst.isLocal, inst.root.position, ownerScale);
	}
}
