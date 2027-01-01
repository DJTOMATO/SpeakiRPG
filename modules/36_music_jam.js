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
const spkmodMusicJam = (() => {
	const JAM_FALLBACK = {
		jamJoinJam: "Join Jam",
		jamFreePlay: "Free Play",
		jamFreePlayHint: "Free Play — play the keys to jam along!",
		jamSearchPlaceholder: "Search songs...",
		jamBroadcastMidi: "Broadcast MIDI",
		jamBroadcastMidiHint: "Choose a MIDI file to play for nearby players. The file stays on your device.",
		jamStopMidiBroadcast: "Stop sharing",
		jamMidiLocalOnly: "MIDI broadcast stopped. Playback continues locally.",
		jamMidiInvalid: "Could not read any playable notes from this MIDI file.",
		jamConcertMemberWaitHint: "Only the party leader on stage can pick songs — you'll auto-join when they play!"
	};
	function tJam(key, ...args) {
		if (typeof tCustom === "function" && Object.prototype.hasOwnProperty.call(JAM_FALLBACK, key)) {
			return tCustom(key, JAM_FALLBACK[key]);
		}
		return typeof t === "function" ? t(key, ...args) : (JAM_FALLBACK[key] || key);
	}

	const INSTRUMENTS = [
		{ id: "piano", label: "🎹 Piano" },
		{ id: "musicbox", label: "🎵 Music Box" },
		{ id: "chiptune", label: "👾 8-Bit" },
		{ id: "bell", label: "🔔 Bell" },
		{ id: "synth", label: "✨ Synth" },
		{ id: "guitar", label: "🎸 Acoustic Guitar" },
		{ id: "eguitar", label: "⚡ Electric Guitar" },
		{ id: "bass", label: "🔊 Bass Guitar" },
		{ id: "violin", label: "🎻 Violin" },
		{ id: "sax", label: "🎷 Saxophone" },
		{ id: "trumpet", label: "🎺 Trumpet" },
		{ id: "flute", label: "🎶 Flute" },
		{ id: "harp", label: "🎼 Harp" },
		{ id: "organ", label: "⛪ Organ" },
		{ id: "accordion", label: "🎛️ Accordion" },
		{ id: "banjo", label: "🪕 Banjo" },
		{ id: "marimba", label: "🥢 Marimba" },
		{ id: "taiko", label: "🥁 Taiko" },
		{ id: "ocarina", label: "🏺 Ocarina" }
	];

	// Notes: [midi, offsetMs, durMs]
	const SONGS = {
		twinkle: {
			label: "⭐ Twinkle",
			notes: [
				[60,0,280],[60,320,280],[67,640,280],[67,960,280],[69,1280,280],[69,1600,280],[67,1920,560],
				[65,2560,280],[65,2880,280],[64,3200,280],[64,3520,280],[62,3840,280],[62,4160,280],[60,4480,600]
			]
		},
		ode: {
			label: "🎼 Ode to Joy",
			notes: [
				[64,0,260],[64,300,260],[65,600,260],[67,900,260],[67,1200,260],[65,1500,260],[64,1800,260],[62,2100,260],
				[60,2400,260],[60,2700,260],[62,3000,260],[64,3300,260],[64,3600,420],[62,4080,140],[62,4240,540]
			]
		},
		canon: {
			label: "🌸 Canon",
			notes: [
				[76,0,500],[74,560,500],[72,1120,500],[71,1680,500],[69,2240,500],[67,2800,500],[69,3360,500],[71,3920,500],
				[60,0,2100],[55,1120,1000],[57,2240,1000],[53,3360,1000],[72,4480,900]
			]
		},
		lullaby: {
			label: "🌙 Lullaby",
			notes: [
				[64,0,260],[64,300,260],[67,600,680],[64,1360,260],[64,1660,260],[67,1960,680],
				[64,2720,260],[67,3020,260],[72,3320,500],[71,3880,460],[69,4400,420],[69,4880,420],[67,5360,720]
			]
		},
		adventure: {
			label: "⚔️ Fanfare",
			notes: [
				[60,0,150],[64,170,150],[67,340,150],[72,510,560],[67,1140,180],[72,1350,820],
				[48,0,1000],[55,510,600],[48,1350,820]
			]
		},
		furelise: {
			label: "🎹 Für Elise",
			notes: [
				[76,0,180],[75,200,180],[76,400,180],[75,600,180],[76,800,180],[71,1000,180],[74,1200,180],[72,1400,180],[69,1600,460],
				[60,2100,180],[64,2300,180],[69,2500,180],[71,2700,460],[64,3200,180],[68,3400,180],[71,3600,180],[72,3800,480]
			]
		},
		sakura: {
			label: "🌸 Sakura",
			notes: [
				[69,0,380],[69,420,380],[71,840,760],[69,1680,380],[69,2100,380],[71,2520,760],
				[69,3360,380],[71,3780,380],[72,4200,380],[71,4620,380],[69,5040,380],[71,5460,240],[69,5720,380],[65,6140,720]
			]
		},
		minuet: {
			label: "🎻 Minuet",
			notes: [
				[74,0,360],[67,380,180],[69,580,180],[71,780,180],[72,980,180],[74,1180,360],[67,1560,360],[67,1940,360],
				[76,2320,360],[72,2700,180],[74,2900,180],[76,3100,180],[78,3300,180],[79,3500,360],[67,3880,360],[67,4260,360]
			]
		},
		greensleeves: {
			label: "🍃 Greensleeves",
			notes: [
				[69,0,280],[72,300,520],[74,840,280],[76,1140,420],[77,1580,180],[76,1780,280],
				[74,2080,520],[71,2620,280],[67,2920,420],[69,3360,180],[71,3560,280],[72,3860,520],[69,4400,600]
			]
		}
	};

	// Extend short built-in Music Box themes to at least ~1:22 with musical variations
	(function extendBuiltInSongs(minDurationMs = 82000) {
		const clampMidi = (m) => Math.max(36, Math.min(92, m));
		for (const song of Object.values(SONGS)) {
			const base = song && Array.isArray(song.notes) ? song.notes : [];
			if (!base.length) continue;
			let maxEnd = 0;
			for (const [, off, dur] of base) {
				const end = (Number(off) || 0) + (Number(dur) || 240);
				if (end > maxEnd) maxEnd = end;
			}
			if (maxEnd >= minDurationMs) continue;
			const phraseLen = maxEnd + 320;
			const out = [];
			let cursor = 0;
			let sec = 0;
			while (cursor < minDurationMs) {
				const v = sec % 5;
				const transpose = v === 2 ? 12 : (v === 4 ? 2 : 0);
				const tempoScale = v === 2 ? 0.94 : (v === 3 ? 0.84 : (v === 4 ? 0.92 : 1.0));
				for (let i = 0; i < base.length; i++) {
					const [rawMidi, rawOff, rawDur] = base[i];
					const off = cursor + Math.round(rawOff * tempoScale);
					const dur = Math.max(90, Math.round((rawDur || 240) * tempoScale));
					const mainMidi = clampMidi(rawMidi + transpose);
					out.push([mainMidi, off, dur]);
					if ((v === 1 || v === 4) && i % 2 === 0) {
						out.push([clampMidi(mainMidi - 12), off, Math.round(dur * 0.95)]);
					} else if (v === 2 && i % 3 === 0) {
						out.push([clampMidi(rawMidi - 12), off, Math.round(dur * 1.1)]);
					} else if (v === 3 && i % 2 === 0) {
						out.push([clampMidi(mainMidi + 7), off + Math.round(dur * 0.5), Math.max(80, Math.round(dur * 0.6))]);
					}
				}
				cursor += Math.round(phraseLen * tempoScale);
				sec++;
			}
			out.sort((a, b) => (a[1] - b[1]) || (a[0] - b[0]));
			song.notes = out;
		}
	})(82000);

	const TRICKCAL_MIDI_SONGS = {
		trickcal_main: { label: "🎀 Main Title", file: "Main Title - [Trickcal _ Warak].mid" },
		trickcal_daylife: { label: "☀️ Day Life", file: "Day Life - [Trickcal _ Warak] (Fixed).mid" },
		trickcal_lounge: { label: "☕ Lounge", file: "Lounge [Trickcal _ Warak].mid" },
		trickcal_theater: { label: "🎭 Theme Theater", file: "Theme Theater - [Trickcal _ Warak].mid" },
		trickcal_goldthief: { label: "💰 Gold Thief", file: "Gold Thief Attack - [Trickcal _ Warak].mid" },
		trickcal_gacha: { label: "🎲 Gacha Pull", file: "Trickcal Gacha pull.mid" },
		trickcal_tribute: { label: "💐 A Tribute for Thee", file: "Trickcal - A tribute for thee.mid" },
		trickcal_theatre2: { label: "🎪 Trickcal Theatre", file: "Trickal Theatre.mid" },
		trickcal_shasha: { label: "🦊 Shasha Theme", file: "Trickal Shasha theme.mid" },
		trickcal_dragon_cave: { label: "🐉 Dragon Cave (Abyss)", file: "Trickal Dragon cave (Abyss).mid" },
		trickcal_world_tree: { label: "🌳 Hail The World Tree", file: "Hail The World Tree.mid" },
		trickcal_eternal_dreamer: { label: "💫 Eternal Dreamer", file: "Trickcal.mid" }
	};
	const STAGE_SPECIAL_SONGS = {
		s_black_parade: { label: "🎵 Welcome to the Black Parade", file: "My Chemical Romance - Welcome To The Black Parade.mid" },
		s_bohemian: { label: "🎵 Bohemian Rhapsody", file: "Queen - Bohemian Rhapsody.mid" },
		s_ttfatf: { label: "🎵 Through the Fire & Flames", file: "Dragonforce - Through the Fire and Flames.mid" },
		s_emerald_sword: { label: "🎵 Emerald Sword", file: "Rhapsody of Fire - Emerald Sword.mid" },
		s_boulevard: { label: "🎵 Boulevard of Broken Dreams", file: "Boulevard of Broken Dreams - Green Day ¦ Ippantekina.mid" },
		s_basket_case: { label: "🎵 Basket Case", file: "Green Day - Basket Case.mid" },
		s_jesus_suburbia: { label: "🎵 Jesus of Suburbia", file: "Jesus of Suburbia - Green Day.mid" },
		s_fiesta_pagana: { label: "🎵 Fiesta Pagana", file: "Mago de Oz - Fiesta Pagana.mid" },
		s_hada_y_mago: { label: "🎵 La Leyenda del Hada y el Mago", file: "La Leyenda Del Hada Y El Mago - Rata Blanca.mid" },
		s_mujer_amante: { label: "🎵 Mujer Amante", file: "Rata Blanca - Mujer Amante___WWW.MIDISFREE.COM.mid" },
		s_canon_rock: { label: "🎵 Canon Rock", file: "s_canon_rock.mid" },
		s_beethoven5_rock: { label: "🎵 Beethoven 5th", file: "s_beethoven5_rock.mid" },
		s_mountain_king: { label: "🎵 Mountain King", file: "s_mountain_king.mid" },
		s_ride_valkyries: { label: "🎵 Valkyries", file: "s_ride_valkyries.mid" },
		s_toccata_fugue: { label: "🎵 Toccata & Fugue", file: "s_toccata_fugue.mid" },
		s_turkish_march: { label: "🎵 Turkish March", file: "s_turkish_march.mid" },
		s_william_tell: { label: "🎵 William Tell", file: "s_william_tell.mid" },
		s_carmen_toreador: { label: "🎵 Toreador", file: "s_carmen_toreador.mid" },
		s_cancan: { label: "🎵 Can-Can", file: "s_cancan.mid" },
		s_swan_lake: { label: "🎵 Swan Lake", file: "s_swan_lake.mid" },
		s_spring_vivaldi: { label: "🎵 Vivaldi Spring", file: "s_spring_vivaldi.mid" },
		s_winter_vivaldi: { label: "🎵 Vivaldi Winter", file: "s_winter_vivaldi.mid" },
		s_bumblebee: { label: "🎵 Bumblebee", file: "s_bumblebee.mid" },
		s_symphony40: { label: "🎵 Symphony 40", file: "s_symphony40.mid" },
		s_entertainer: { label: "🎵 Entertainer", file: "s_entertainer.mid" },
		s_maple_leaf_rag: { label: "🎵 Maple Leaf Rag", file: "s_maple_leaf_rag.mid" },
		s_ode_rock: { label: "🎵 Ode Rock", file: "s_ode_rock.mid" },
		s_habanera: { label: "🎵 Habanera", file: "s_habanera.mid" },
		s_radetzky_march: { label: "🎵 Radetzky March", file: "s_radetzky_march.mid" },
		s_korobeiniki: { label: "🎵 Korobeiniki", file: "s_korobeiniki.mid" }
	};
	const CLASSICAL_STAGE_SONG_IDS = new Set([
		"s_chopin", "s_canon_rock", "s_beethoven5_rock", "s_mountain_king", "s_ride_valkyries",
		"s_toccata_fugue", "s_turkish_march", "s_william_tell", "s_carmen_toreador", "s_cancan",
		"s_swan_lake", "s_spring_vivaldi", "s_winter_vivaldi", "s_bumblebee", "s_symphony40",
		"s_entertainer", "s_maple_leaf_rag", "s_ode_rock", "s_habanera", "s_radetzky_march",
		"s_korobeiniki", "s_bwv1043_two_violins_concerto_n3_1m", "s_bwv1041_violin_concerto_n1"
	]);
	const midiSongCache = new Map();
	const midiInFlight = new Map();

	function getMidiBaseUrl() {
		const base = (typeof SPKMOD_REPO_ASSETS === "string" && SPKMOD_REPO_ASSETS)
			? SPKMOD_REPO_ASSETS
			: "https://raw.githubusercontent.com/DJTOMATO/SpeakiRPG/main/";
		return `${base}assets/midis/`;
	}

	async function loadTrickcalSong(songId) {
		if (midiSongCache.has(songId)) return midiSongCache.get(songId);
		if (midiInFlight.has(songId)) return midiInFlight.get(songId);
		const entry = TRICKCAL_MIDI_SONGS[songId] || STAGE_SPECIAL_SONGS[songId];
		if (!entry) return [];
		const fileEnc = encodeURIComponent(entry.file);
		const urls = [
			`${getMidiBaseUrl()}${fileEnc}`,
			`https://cdn.jsdelivr.net/gh/DJTOMATO/SpeakiRPG@main/assets/midis/${fileEnc}`
		];
		const safeFetch = window.spkmodSafeFetch || window.fetch;
		const p = (async () => {
			for (const url of urls) {
				try {
					const res = await safeFetch(url, {}, 12000);
					if (!res || !res.ok) continue;
					const notes = parseMidiFile(await res.arrayBuffer());
					if (notes.length > 0) {
						midiSongCache.set(songId, notes);
						return notes;
					}
				} catch (_) {}
			}
			return [];
		})();
		midiInFlight.set(songId, p);
		try { return await p; } finally { midiInFlight.delete(songId); }
	}

	let stageManifestInFlight = null;
	async function loadStageSongManifest() {
		if (stageManifestInFlight) return stageManifestInFlight;
		const urls = [
			`${getMidiBaseUrl()}stage-songs.json?t=${Date.now()}`,
			`https://cdn.jsdelivr.net/gh/DJTOMATO/SpeakiRPG@main/assets/midis/stage-songs.json`
		];
		const safeFetch = window.spkmodSafeFetch || window.fetch;
		stageManifestInFlight = (async () => {
			for (const url of urls) {
				try {
					const res = await safeFetch(url, {}, 8000);
					if (!res || !res.ok) continue;
					const list = await res.json();
					if (!Array.isArray(list)) continue;
					let added = false;
					for (const item of list) {
						if (!item || typeof item.id !== "string" || typeof item.file !== "string") continue;
						if (!STAGE_SPECIAL_SONGS[item.id]) {
							STAGE_SPECIAL_SONGS[item.id] = { label: item.label || item.id, file: item.file };
							added = true;
						} else if (item.label) {
							STAGE_SPECIAL_SONGS[item.id].label = item.label;
						}
					}
					if (added && typeof rebuildStageSpecialButtons === "function") rebuildStageSpecialButtons();
					return true;
				} catch (_) {}
			}
			return false;
		})();
		try {
			return await stageManifestInFlight;
		} finally {
			stageManifestInFlight = null;
		}
	}
	loadStageSongManifest();

	function parseMidiFile(buf) {
		const d = new DataView(buf);
		let pos = 0;
		const readStr = (n) => { let s = ""; for (let i = 0; i < n && pos < d.byteLength; i++) s += String.fromCharCode(d.getUint8(pos++)); return s; };
		const readU16 = () => { const v = d.getUint16(pos); pos += 2; return v; };
		const readU32 = () => { const v = d.getUint32(pos); pos += 4; return v; };
		const readVlq = () => { let v = 0, b; do { b = d.getUint8(pos++); v = (v << 7) | (b & 0x7f); } while (b & 0x80 && pos < d.byteLength); return v; };
		if (readStr(4) !== "MThd") return [];
		const hdrLen = readU32();
		pos += 2; // format
		const nTracks = readU16();
		const division = readU16();
		pos = 8 + hdrLen;
		const tpq = (division & 0x8000) ? 480 : Math.max(1, division);
		const tempoEvents = [];
		const trackEvents = [];
		for (let t = 0; t < nTracks && pos + 8 <= d.byteLength; t++) {
			const id = readStr(4);
			const len = readU32();
			const end = Math.min(d.byteLength, pos + len);
			if (id !== "MTrk") { pos = end; continue; }
			let tick = 0, status = 0;
			let hasExplicitNoteOff = false;
			let hasPositiveVel = false;
			const evs = [];
			while (pos < end) {
				tick += readVlq();
				if (pos >= end) break;
				let b = d.getUint8(pos);
				if (b & 0x80) { status = b; pos++; }
				else b = status;
				const hi = status & 0xf0;
				const ch = status & 0x0f;
				if (status === 0xff) {
					const type = d.getUint8(pos++);
					const mLen = readVlq();
					if (type === 0x51 && mLen === 3 && pos + 3 <= end) {
						const usPerQ = (d.getUint8(pos) << 16) | (d.getUint8(pos + 1) << 8) | d.getUint8(pos + 2);
						if (usPerQ > 0) tempoEvents.push({ tick, usPerQ });
					}
					pos += mLen;
				} else if (status === 0xf0 || status === 0xf7) {
					const sLen = readVlq(); pos += sLen;
				} else if (hi === 0xc0 || hi === 0xd0) {
					pos += 1;
				} else if (hi === 0x90) {
					const midi = d.getUint8(pos++);
					const vel = d.getUint8(pos++);
					if (vel > 0) hasPositiveVel = true;
					if (ch !== 9 && midi >= 24 && midi <= 108) {
						evs.push({ tick, ch, midi, is90: true, vel });
					}
				} else if (hi === 0x80) {
					const midi = d.getUint8(pos++);
					pos += 1; // release vel
					hasExplicitNoteOff = true;
					if (ch !== 9 && midi >= 24 && midi <= 108) {
						evs.push({ tick, ch, midi, is90: false, vel: 0 });
					}
				} else if (hi === 0xa0 || hi === 0xb0 || hi === 0xe0) {
					pos += 2;
				} else {
					break;
				}
			}
			trackEvents.push({ evs, zeroVelIsOn: hasExplicitNoteOff && !hasPositiveVel });
			pos = end;
		}
		tempoEvents.sort((a, b) => a.tick - b.tick);
		const tempoMap = [{ tick: 0, usPerQ: 500000, ms: 0 }];
		for (const te of tempoEvents) {
			const prev = tempoMap[tempoMap.length - 1];
			if (te.tick === prev.tick) {
				prev.usPerQ = te.usPerQ;
			} else {
				const deltaMs = ((te.tick - prev.tick) / tpq) * (prev.usPerQ / 1000);
				tempoMap.push({ tick: te.tick, usPerQ: te.usPerQ, ms: prev.ms + deltaMs });
			}
		}
		const tickToMs = (tick) => {
			let lo = 0, hi = tempoMap.length - 1;
			while (lo < hi) {
				const mid = (lo + hi + 1) >> 1;
				if (tempoMap[mid].tick <= tick) lo = mid;
				else hi = mid - 1;
			}
			const seg = tempoMap[lo];
			return seg.ms + ((tick - seg.tick) / tpq) * (seg.usPerQ / 1000);
		};
		const rawNotes = [];
		for (let t = 0; t < trackEvents.length; t++) {
			const open = new Map();
			const { evs, zeroVelIsOn } = trackEvents[t];
			for (const ev of evs) {
				const key = `${t}:${ev.ch}:${ev.midi}`;
				const ms = tickToMs(ev.tick);
				const isOn = ev.is90 && (ev.vel > 0 || zeroVelIsOn);
				if (isOn) {
					let stack = open.get(key);
					if (!stack) { stack = []; open.set(key, stack); }
					stack.push({ startMs: ms, midi: ev.midi });
				} else {
					const stack = open.get(key);
					if (stack && stack.length > 0) {
						const start = stack.shift();
						rawNotes.push({
							startMs: start.startMs,
							midi: start.midi,
							durMs: Math.max(90, Math.min(1600, Math.round(ms - start.startMs)))
						});
					}
				}
			}
			for (const stack of open.values()) {
				for (const start of stack) {
					rawNotes.push({ startMs: start.startMs, midi: start.midi, durMs: 320 });
				}
			}
		}
		rawNotes.sort((a, b) => a.startMs - b.startMs);
		const firstMs = rawNotes.length ? rawNotes[0].startMs : 0;
		const out = [];
		for (const ev of rawNotes) {
			const off = Math.round(ev.startMs - firstMs);
			if (off > 600000 || out.length >= 100000) break;
			out.push([Math.max(36, Math.min(96, ev.midi)), off, ev.durMs]);
		}
		return out;
	}

	const JAM_OCCUPIED_DIST = 16;
	const JAM_BROADCAST_COOLDOWN_MS = 6000;
	let lastBroadcastStartAt = 0;

	function pruneActiveRemoteLivePlayers(now = Date.now()) {
		if (!state.activeRemoteLivePlayers) return;
		for (const [k, lp] of [...state.activeRemoteLivePlayers.entries()]) {
			if (!lp || now - lp.lastAt > 4500) state.activeRemoteLivePlayers.delete(k);
		}
	}

	function checkBroadcastCooldown() {
		if (isLocalOnConcertStage() && window.spkmodConcertStage?.isLocalPartyLeader?.()) return 0;
		const rem = JAM_BROADCAST_COOLDOWN_MS - (Date.now() - lastBroadcastStartAt);
		return rem > 0 ? Math.ceil(rem / 1000) : 0;
	}

	function getPrimaryRemoteSongKey() {
		pruneActiveRemoteLivePlayers();
		if (state.joinedLeaderKey && state.activeRemoteSongs.has(state.joinedLeaderKey) && !state.mutedPlayers.has(state.joinedLeaderKey)) {
			return state.joinedLeaderKey;
		}
		if (state.focusedPlayerKey) {
			const fk = state.focusedPlayerKey;
			if (!state.mutedPlayers.has(fk)) {
				const fs = state.activeRemoteSongs.get(fk);
				const fl = state.activeRemoteLivePlayers?.get(fk);
				if (fs) {
					const sp = getSpatialGainAndPan(fs.playerId, fs.name, !!STAGE_SPECIAL_SONGS[fs.songId]);
					if (sp.gain > 0.005) return fk;
				} else if (fl) {
					const sp = getSpatialGainAndPan(fl.playerId, fl.name, false);
					if (sp.gain > 0.005) return fk;
				}
			}
			state.focusedPlayerKey = "";
		}
		let bestKey = "", bestDist = Infinity;
		for (const [k, s] of state.activeRemoteSongs.entries()) {
			if (s.isJoinedMember || state.mutedPlayers.has(k)) continue;
			const sp = getSpatialGainAndPan(s.playerId, s.name, !!STAGE_SPECIAL_SONGS[s.songId]);
			if (sp.gain > 0.005 && sp.dist < bestDist) {
				bestDist = sp.dist;
				bestKey = k;
			}
		}
		if (state.activeRemoteLivePlayers) {
			for (const [k, lp] of state.activeRemoteLivePlayers.entries()) {
				if (state.mutedPlayers.has(k)) continue;
				const sp = getSpatialGainAndPan(lp.playerId, lp.name, false);
				if (sp.gain > 0.005 && sp.dist < bestDist) {
					bestDist = sp.dist;
					bestKey = k;
				}
			}
		}
		if (!bestKey) {
			for (const [k, s] of state.activeRemoteSongs.entries()) {
				if (state.mutedPlayers.has(k)) continue;
				const sp = getSpatialGainAndPan(s.playerId, s.name, !!STAGE_SPECIAL_SONGS[s.songId]);
				if (sp.gain > 0.005 && sp.dist < bestDist) {
					bestDist = sp.dist;
					bestKey = k;
				}
			}
		}
		return bestKey;
	}

	let midiBroadcast = null;
	const remoteMidiStreams = new Map(); // key -> { streamId, anchor, lastAt }

	function playNoteSequence(notes, opts = {}) {
		if (!Array.isArray(notes) || notes.length === 0) return;
		const isRemote = !!opts.isRemote;
		const midiSession = !isRemote && opts.broadcastNotes ? {
			origin: getMyInfo(),
			streamId: Date.now().toString(36).slice(-5) + Math.random().toString(36).slice(2, 6),
			cursor: 0,
			nextAt: 0,
			failures: 0,
			requests: new Set(),
			end: notes.reduce((end, [, offset, duration]) => Math.max(end, offset + duration), 0)
		} : null;
		if (!isRemote) {
			stopLocalSongs(!!midiSession, true);
			if (midiSession) {
				midiBroadcast = midiSession;
				updateMidiButton();
			}
			state.joinedLeaderKey = opts.joinedLeaderKey || "";
			state.localSongBroadcasting = !!opts.isLeaderBroadcast;
			if (typeof window.spkmodSuppressGameBgm === "function") window.spkmodSuppressGameBgm(true, "jam");
		}
		const inst = opts.inst || state.instrument;
		const gain = typeof opts.gain === "number" ? opts.gain : 0.9;
		const pan = typeof opts.pan === "number" ? opts.pan : 0;
		const octaveShift = typeof opts.octaveShift === "number" ? opts.octaveShift : (isRemote ? 0 : state.octaveShift);
		const targetSet = isRemote ? state.remoteSongIntervals : state.songIntervals;
		const remoteKey = isRemote ? String(opts.key || opts.playerId || opts.username || "").trim() : "";
		if (isRemote && remoteKey && state.remoteSongByPlayer.has(remoteKey)) {
			const prevId = state.remoteSongByPlayer.get(remoteKey);
			clearInterval(prevId);
			state.remoteSongIntervals.delete(prevId);
			state.remoteSongByPlayer.delete(remoteKey);
			state.activeRemoteSongs.delete(remoteKey);
		}
		const LOOKAHEAD_MS = 140;
		const initGs = !isRemote ? (typeof gameState !== "undefined" ? gameState : window.gameState) : null;
		const startPos = (!isRemote && initGs?.playerContainer?.position)
			? { x: initGs.playerContainer.position.x, z: initGs.playerContainer.position.z }
			: null;
		const startZone = !isRemote ? (initGs?.zoneId ?? null) : null;
		const startOffsetMs = Math.max(0, Number(opts.startOffsetMs) || 0);
		const startTime = typeof opts.exactStartTime === "number" ? opts.exactStartTime : (performance.now() - startOffsetMs);
		if (!isRemote) {
			state.loadingSongId = "";
			state.localSongId = opts.songId || "";
			state.localSongStartTime = startTime;
			state.joinedSongId = opts.joinedLeaderKey ? (opts.songId || "") : "";
			updateJoinedUi();
			if (typeof syncPlayingSongHighlight === "function") syncPlayingSongHighlight();
		}
		const effectiveOffset = midiSession ? 0 : Math.max(0, performance.now() - startTime);
		let idx = 0;
		while (idx < notes.length && notes[idx][1] < effectiveOffset) idx++;
		let lastFloatAt = 0;
		let lastSyncHeartbeatAt = performance.now();
		let intervalId = null;
		if (isRemote && remoteKey && opts.songId) {
			state.activeRemoteSongs.set(remoteKey, { key: remoteKey, playerId: opts.playerId || "", name: opts.username || "Player", songId: opts.songId, startedAt: startTime, notes, isJoinedMember: !!opts.isJoinedMember });
		}

		const tick = () => {
			if (isRemote && (!state.hearOthers || window.spkmodCinemaActive || (remoteKey && state.mutedPlayers.has(remoteKey)))) {
				if (intervalId !== null) {
					clearInterval(intervalId);
					targetSet.delete(intervalId);
					if (remoteKey && state.remoteSongByPlayer.get(remoteKey) === intervalId) {
						state.remoteSongByPlayer.delete(remoteKey);
						state.activeRemoteSongs.delete(remoteKey);
					}
				}
				return;
			}
			if (!isRemote && startPos) {
				const curGs = typeof gameState !== "undefined" ? gameState : window.gameState;
				const curPos = curGs?.playerContainer?.position;
				if (!curPos || (startZone !== null && curGs.zoneId !== startZone)) {
					stopLocalSongs(true);
					if (typeof toggleModal === "function" && !rhythmState?.playing) toggleModal(false);
					return;
				}
				const movedDist = Math.hypot(curPos.x - startPos.x, curPos.z - startPos.z);
				if (state.joinedLeaderKey) {
					const leader = state.activeRemoteSongs.get(state.joinedLeaderKey);
					const leaderSpatial = leader ? getSpatialGainAndPan(leader.playerId, leader.name, !!STAGE_SPECIAL_SONGS[leader.songId]) : null;
					const outOfRange = !isLocalOnConcertStage() && ((leaderSpatial && leaderSpatial.worldPos) ? leaderSpatial.dist > 8.0 : movedDist > 4.5);
					if (outOfRange) {
						stopLocalSongs(true);
						if (typeof toggleModal === "function" && !rhythmState?.playing) toggleModal(false);
						return;
					}
				} else {
					if (movedDist > 3.0 && !window.spkmodConcertStage?.isOnConcertStage?.(curPos)) {
						stopLocalSongs(true);
						if (typeof toggleModal === "function" && !rhythmState?.playing) toggleModal(false);
						return;
					}
					const isConcertStageLeader = isLocalOnConcertStage() && !!window.spkmodConcertStage?.isLocalPartyLeader?.();
					if (!isConcertStageLeader) {
						pruneActiveRemoteLivePlayers();
						for (const [k, s] of state.activeRemoteSongs.entries()) {
							if (s.isJoinedMember || state.mutedPlayers.has(k)) continue;
							const sp = getSpatialGainAndPan(s.playerId, s.name, !!STAGE_SPECIAL_SONGS[s.songId]);
							if (sp.dist < JAM_OCCUPIED_DIST && (s.startedAt < startTime - 150 || movedDist > 0.6)) {
								stopLocalSongs(true);
								if (statusEl) {
									statusEl.style.color = "#fde047";
									statusEl.textContent = `⚠️ ${tJam("jamTooClose")} (${s.name})`;
									statusEl.style.display = "block";
									setTimeout(() => { if (statusEl) statusEl.style.display = "none"; }, 3500);
								}
								return;
							}
						}
						for (const [k, lp] of state.activeRemoteLivePlayers.entries()) {
							if (state.mutedPlayers.has(k)) continue;
							const sp = getSpatialGainAndPan(lp.playerId, lp.name, false);
							if (sp.dist < JAM_OCCUPIED_DIST && (lp.lastAt < startTime - 150 || movedDist > 0.6)) {
								stopLocalSongs(true);
								if (statusEl) {
									statusEl.style.color = "#fde047";
									statusEl.textContent = `⚠️ ${tJam("jamTooClose")} (${lp.name})`;
									statusEl.style.display = "block";
									setTimeout(() => { if (statusEl) statusEl.style.display = "none"; }, 3500);
								}
								return;
							}
						}
					}
				}
			}
			const liveSpatial = isRemote ? getSpatialGainAndPan(opts.playerId, opts.username, !!STAGE_SPECIAL_SONGS[opts.songId]) : null;
			const curGain = isRemote ? (liveSpatial.gain * 0.85) : gain;
			const curPan = isRemote ? liveSpatial.pan : pan;
			const curWorldPos = isRemote ? liveSpatial.worldPos : null;
			const isLocalHosting = !state.joinedLeaderKey && !!state.localSongId && state.songIntervals.size > 0;
			const primaryKey = isRemote ? getPrimaryRemoteSongKey() : "";
			const primarySong = primaryKey ? state.activeRemoteSongs.get(primaryKey) : null;
			const targetSongId = isLocalHosting ? state.localSongId : (primarySong ? primarySong.songId : "");
			const allowAudio = !isRemote || (
				curGain > 0.005 && (
					isLocalHosting
						? (!!opts.isJoinedMember && opts.songId === state.localSongId)
						: (!primaryKey || primaryKey === remoteKey || (!!opts.isJoinedMember && (!targetSongId || opts.songId === targetSongId)))
				)
			);
			const elapsed = performance.now() - startTime;
			if (midiSession && midiSession === midiBroadcast && elapsed + 250 >= midiSession.nextAt) {
				broadcastMidiNotes(midiSession, notes, elapsed, octaveShift);
			}
			if (!isRemote && opts.isLeaderBroadcast && opts.songId && !state.joinedLeaderKey) {
				const nowMs = performance.now();
				if (nowMs - lastSyncHeartbeatAt >= 6000) {
					lastSyncHeartbeatAt = nowMs;
					const sec = Math.max(0, Math.floor(elapsed / 1000));
					if (sec < 600) broadcastSong(`sync_${sec}_${opts.songId}`);
				}
			} else if (!isRemote && state.joinedLeaderKey && opts.songId && isLocalOnConcertStage()) {
				const nowMs = performance.now();
				if (nowMs - lastSyncHeartbeatAt >= 12000) {
					lastSyncHeartbeatAt = nowMs;
					broadcastSong("join_" + opts.songId);
				}
			}
			while (idx < notes.length && notes[idx][1] < elapsed - 120) idx++;
			let processed = 0;
			while (idx < notes.length && notes[idx][1] <= elapsed + LOOKAHEAD_MS && processed < 16) {
				processed++;
				const [midi, offsetMs, durMs] = notes[idx++];
				const shifted = Math.max(36, Math.min(96, midi + octaveShift * 12));
				const delay = Math.max(0, offsetMs - elapsed);
				const curInst = isRemote ? inst : state.instrument;
				if (allowAudio) {
					const role = isRemote ? "all" : (state.bandRole || "all");
					const roleOk = role === "all"
						|| (role === "lead" && shifted >= 64)
						|| (role === "chords" && shifted >= 50 && shifted < 68)
						|| (role === "bass" && shifted < 54);
					if (roleOk) {
						const notePos = isRemote ? curWorldPos : (typeof gameState !== "undefined" ? gameState : window.gameState)?.playerContainer?.position;
						const onConcertStage = !!window.spkmodConcertStage?.isOnConcertStage?.(notePos);
						if (onConcertStage && !opts.isJoinedMember && !state.joinedLeaderKey) {
							if (shifted < 52) {
								playSynthNote(shifted, durMs, "bass", curGain * 0.95, curPan, delay);
							} else if (shifted < 64) {
								const midInst = (curInst === "piano" || curInst === "synth") ? curInst : "eguitar";
								playSynthNote(shifted, durMs, midInst, curGain * 0.72, curPan, delay);
							} else {
								playSynthNote(shifted, durMs, curInst, curGain, curPan, delay);
							}
						} else {
							playSynthNote(shifted, durMs, curInst, curGain, curPan, delay);
						}
					}
				}
				if (!isRemote) {
					if (state.songTimers.size < 40) {
						const tid = setTimeout(() => {
							state.songTimers.delete(tid);
							flashKey(shifted, Math.min(260, durMs));
						}, delay);
						state.songTimers.add(tid);
					}
					const now = performance.now();
					if (now - lastFloatAt >= 350) {
						lastFloatAt = now;
						const gs = typeof gameState !== "undefined" ? gameState : window.gameState;
						if (gs?.playerContainer?.position) {
							spawnFloatingNote(gs.playerContainer.position, "#f494d4");
							window.dispatchEvent(new CustomEvent("spkmod-jam-activity", {
								detail: { isLocal: true, playerId: gs.myPlayerId || "", username: gs.myPlayerName || "", worldPos: gs.playerContainer.position, instrument: curInst, isJoined: !!state.joinedLeaderKey }
							}));
							if (!state.joinedLeaderKey) {
								showNearbyJamPill("local", gs.myPlayerName || "You", 0, "", gs.playerContainer.position);
							}
						}
					}
				} else if (curWorldPos && (curGain > 0.01 || window.spkmodConcertStage?.isOnConcertStage?.(curWorldPos))) {
					const now = performance.now();
					if (now - lastFloatAt >= 500) {
						lastFloatAt = now;
						if (remoteKey) {
							state.activeJammers.set(remoteKey, { key: remoteKey, name: opts.username || "Player", playerId: opts.playerId || "", inst: curInst, lastSeen: now });
						}
						spawnFloatingNote(curWorldPos, "#67e8f9");
						window.dispatchEvent(new CustomEvent("spkmod-jam-activity", {
							detail: { isLocal: false, playerId: opts.playerId || "", username: opts.username || "", worldPos: curWorldPos, instrument: curInst, isJoined: !!opts.isJoinedMember }
						}));
						if (remoteKey && allowAudio && (!opts.isJoinedMember || primaryKey === remoteKey)) showNearbyJamPill(remoteKey, opts.username || "Player", liveSpatial.dist, liveSpatial.dir, curWorldPos);
					}
				}
			}
			if (idx >= notes.length && intervalId !== null) {
				if (midiSession && elapsed < midiSession.end) return;
				if (midiSession && midiBroadcast === midiSession) stopMidiBroadcast();
				const finishedSongId = !isRemote ? state.localSongId : "";
				const wasJoined = !isRemote && !!state.joinedLeaderKey;
				const wasBroadcast = !isRemote && !!opts.isLeaderBroadcast;
				clearInterval(intervalId);
				targetSet.delete(intervalId);
				if (isRemote && remoteKey && state.remoteSongByPlayer.get(remoteKey) === intervalId) {
					state.remoteSongByPlayer.delete(remoteKey);
					state.activeRemoteSongs.delete(remoteKey);
					if (typeof updateJoinPromptBanner === "function") updateJoinPromptBanner();
				} else if (!isRemote) {
					state.joinedLeaderKey = "";
					state.localSongBroadcasting = false;
					state.localSongId = "";
					state.localSongStartTime = 0;
					state.joinedSongId = "";
					if (typeof window.spkmodSuppressGameBgm === "function") window.spkmodSuppressGameBgm(false, "jam");
					updateJoinedUi();
					if (!wasJoined && finishedSongId && typeof handleSongEndedAutoPlay === "function") {
						handleSongEndedAutoPlay(finishedSongId, wasBroadcast);
					}
				}
			}
		};

		intervalId = setInterval(tick, 40);
		targetSet.add(intervalId);
		if (isRemote && remoteKey) state.remoteSongByPlayer.set(remoteKey, intervalId);
		tick();
		if (!isRemote) window.spkmodUnlockAchievement?.("maestro");
	}

	const lsGet = (k, d) => { try { const v = localStorage.getItem(k); return v !== null ? v : d; } catch (_) { return d; } };
	const lsSet = (k, v) => { try { localStorage.setItem(k, v); } catch (_) {} };

	const state = {
		sessionId: Math.random().toString(36).slice(2, 12) + Date.now().toString(36).slice(-4),
		instrument: lsGet("spkmod-jam-inst", "piano"),
		octaveShift: Math.max(-1, Math.min(1, parseInt(lsGet("spkmod-jam-octave", "0"), 10) || 0)),
		volume: (() => {
			const v = parseFloat(lsGet("spkmod-jam-vol", "0.55"));
			return Number.isFinite(v) ? Math.max(0, Math.min(1, v)) : 0.55;
		})(),
		hearOthers: lsGet("spkmod-jam-hear", "true") !== "false",
		pcKeysEnabled: false,
		bigKeys: lsGet("spkmod-jam-big-keys", "false") === "true",
		listeners: 0,
		mutedPlayers: new Set(),
		focusedPlayerKey: "",
		activeRemoteLivePlayers: new Map(), // key -> { playerId, name, lastAt }
		recentPlayers: new Map(), // key -> { name, playerId, lastAt }
		pendingBatch: [],
		batchTimer: null,
		songTimers: new Set(),
		songIntervals: new Set(),
		remoteSongIntervals: new Set(),
		remoteSongByPlayer: new Map(),
		activeRemoteSongs: new Map(),
		activeJammers: new Map(), // key -> { key, name, playerId, inst, lastSeen }
		joinedLeaderKey: "",
		localSongBroadcasting: false,
		localSongId: "",
		localSongStartTime: 0,
		joinedSongId: "",
		stageLocked: false,
		loadingToken: 0,
		loadingSongId: "",
		heldKeys: new Map(), // code -> midi
		activeKeyEls: new Map(), // midi -> Set<el>
		sse: null,
		sseRoom: null,
		sseBackoffUntil: 0,
		sseRetries: 0,
		audioCtx: null,
		masterBus: null,
		reverbWet: null,
		reverbOn: lsGet("spkmod-jam-reverb", "false") === "true",
		bandRole: (["all", "lead", "chords", "bass"].includes(lsGet("spkmod-jam-role", "all")) ? lsGet("spkmod-jam-role", "all") : "all"),
		analyser: null,
		analyserData: null,
		waves: null,
		floatingNotes: 0,
		broadcastWarnShown: false
	};

	if (!INSTRUMENTS.some(i => i.id === state.instrument)) state.instrument = "piano";

	// --- WebAudio Synth ---
	function getGameSfxScale() {
		if (typeof window.spkmodGetEffectiveSfxVolume === "function") {
			const v = Number(window.spkmodGetEffectiveSfxVolume());
			if (Number.isFinite(v)) return Math.max(0, Math.min(1, v));
		}
		return 1;
	}

	function syncMasterBusGain() {
		if (!state.masterBus) return;
		const target = 0.85 * getGameSfxScale();
		try {
			const ac = state.audioCtx;
			if (ac && typeof state.masterBus.gain.setTargetAtTime === "function") {
				state.masterBus.gain.setTargetAtTime(target, ac.currentTime, 0.02);
			} else {
				state.masterBus.gain.value = target;
			}
		} catch (_) {
			try { state.masterBus.gain.value = target; } catch (_e) {}
		}
	}

	setInterval(() => {
		if (state.masterBus && state.audioCtx && state.audioCtx.state === "running") {
			syncMasterBusGain();
		}
	}, 250);

	function ensureAudioCtx() {
		try {
			if (!state.audioCtx) {
				const AC = window.AudioContext || window.webkitAudioContext;
				if (!AC) return null;
				const ac = new AC();
				state.audioCtx = ac;
				const bus = ac.createGain();
				bus.gain.value = 0.85 * getGameSfxScale();
				let analyser = null;
				if (typeof ac.createAnalyser === "function") {
					analyser = ac.createAnalyser();
					analyser.fftSize = 64;
					analyser.smoothingTimeConstant = 0.78;
					state.analyser = analyser;
					state.analyserData = new Uint8Array(analyser.frequencyBinCount);
					bus.connect(analyser);
				}
				const busTail = analyser || bus;
				if (typeof ac.createDynamicsCompressor === "function") {
					const comp = ac.createDynamicsCompressor();
					comp.threshold.value = -14;
					comp.knee.value = 18;
					comp.ratio.value = 6;
					comp.attack.value = 0.004;
					comp.release.value = 0.15;
					busTail.connect(comp);
					comp.connect(ac.destination);
				} else {
					busTail.connect(ac.destination);
				}
				if (typeof ac.createPeriodicWave === "function") {
					const mkWave = (harmonics) => {
						const real = new Float32Array(harmonics.length + 1);
						const imag = new Float32Array(harmonics.length + 1);
						for (let i = 0; i < harmonics.length; i++) imag[i + 1] = harmonics[i];
						return ac.createPeriodicWave(real, imag, { disableNormalization: false });
					};
					state.waves = {
						piano: mkWave([1.0, 0.36, 0.18, 0.08, 0.04, 0.02]),
						guitar: mkWave([1.0, 0.62, 0.38, 0.22, 0.12, 0.06, 0.03]),
						violin: mkWave([1.0, 0.72, 0.45, 0.32, 0.22, 0.14, 0.09]),
						brass: mkWave([1.0, 0.85, 0.7, 0.52, 0.35, 0.2, 0.1]),
						bell: mkWave([1.0, 0.0, 0.42, 0.0, 0.18, 0.08])
					};
				}
				state.masterBus = bus;
				// Lightweight stereo feedback delay reverb (hall ambiance)
				try {
					if (typeof ac.createDelay === "function" && typeof ac.createBiquadFilter === "function") {
						const dL = ac.createDelay(0.5);
						const dR = ac.createDelay(0.5);
						dL.delayTime.value = 0.085;
						dR.delayTime.value = 0.125;
						const fb = ac.createGain();
						fb.gain.value = 0.28;
						const lp = ac.createBiquadFilter();
						lp.type = "lowpass";
						lp.frequency.value = 2600;
						const wet = ac.createGain();
						wet.gain.value = state.reverbOn ? 0.24 : 0.0001;
						bus.connect(dL);
						dL.connect(dR);
						dR.connect(lp);
						lp.connect(fb);
						fb.connect(dL);
						lp.connect(wet);
						wet.connect(ac.destination);
						state.reverbWet = wet;
					}
				} catch (_) {}
				syncMasterBusGain();
			}
			if (state.audioCtx.state === "suspended") {
				state.audioCtx.resume().catch(() => {});
			}
			return state.audioCtx;
		} catch (_) {
			return null;
		}
	}

	const unlockAudio = () => {
		if (state.audioCtx && state.audioCtx.state === "suspended") {
			state.audioCtx.resume().catch(() => {});
		}
	};
	window.addEventListener("pointerdown", unlockAudio, { passive: true, capture: true });
	window.addEventListener("keydown", unlockAudio, { passive: true, capture: true });

	function midiToFreq(midi) {
		return 440 * Math.pow(2, (midi - 69) / 12);
	}

	function getSpatialGainAndPan(playerId, username, isStageSpecial = false) {
		const gs = typeof gameState !== "undefined" ? gameState : window.gameState;
		if (!gs || !gs.playerContainer) return { gain: 0, pan: 0, worldPos: null, dist: Infinity };
		const rpMap = gs.remotePlayers && gs.remotePlayers.remotePlayers;
		let targetPos = null;
		if (rpMap && typeof rpMap.get === "function") {
			if (playerId && rpMap.has(playerId)) {
				targetPos = rpMap.get(playerId)?.container?.position || null;
			}
			if (!targetPos && username) {
				const needle = String(username).trim().toLowerCase();
				for (const rp of rpMap.values()) {
					const n = String(rp?.info?.__spkmodOrigName || rp?.info?.name || rp?.name || "").trim().toLowerCase();
					if (n && n === needle) {
						targetPos = rp?.container?.position || null;
						break;
					}
				}
			}
		}
		if (!targetPos && Number(gs.zoneId) === 104 && (isStageSpecial || window.spkmodConcertStage?.isConcertActive?.())) {
			targetPos = { x: 728, y: 1.35, z: 271.2 };
		}
		if (!targetPos) return { gain: 0, pan: 0, worldPos: null, dist: Infinity };
		const myPos = gs.playerContainer.position;
		if (window.spkmodConcertStage?.isInConcertHallArea?.(myPos) && !isStageSpecial && !window.spkmodConcertStage?.isOnConcertStage?.(targetPos)) {
			return { gain: 0, pan: 0, worldPos: targetPos, dist: Infinity };
		}
		const dx = targetPos.x - myPos.x;
		const dz = targetPos.z - myPos.z;
		const dist = Math.hypot(dx, dz);
		const maxDist = (isStageSpecial || window.spkmodConcertStage?.isOnConcertStage?.(targetPos)) ? 45 : 15;
		if (dist >= maxDist) return { gain: 0, pan: 0, worldPos: targetPos, dist };
		const nearDist = 2.5;
		const atten = dist <= nearDist ? 1 : Math.pow(1 - (dist - nearDist) / (maxDist - nearDist), 2.35);
		let pan = 0;
		let dir = "🎵";
		const cam = gs.camera || gs.cameraController?.camera;
		if (cam && cam.matrixWorld && cam.matrixWorld.elements && dist > 0.1) {
			const e = cam.matrixWorld.elements;
			const rLen = Math.hypot(e[0], e[2]) || 1;
			const right = (dx * e[0] + dz * e[2]) / rLen;
			const dotRight = right / dist;
			pan = Math.max(-0.95, Math.min(0.95, dotRight));
			if (dist > 1.5) {
				const fLen = Math.hypot(e[8], e[10]) || 1;
				const fwd = (dx * (-e[8]) + dz * (-e[10])) / fLen;
				const ang = Math.atan2(right, fwd);
				const idx = ((Math.round(ang / (Math.PI / 4)) % 8) + 8) % 8;
				dir = ["↑", "↗", "→", "↘", "↓", "↙", "←", "↖"][idx];
			}
		}
		return { gain: Math.max(0, Math.min(1, atten)), pan, worldPos: targetPos, dist, dir };
	}

	const MAX_SYNTH_VOICES = 36;
	let activeSynthVoices = 0;
	const recentSynthNotes = new Map();

	function playSynthNote(midi, durMs = 360, inst = "piano", gainScale = 1, pan = 0, delayMs = 0) {
		syncMasterBusGain();
		if (getGameSfxScale() <= 0.001) return;
		const finalVol = state.volume * gainScale;
		if (finalVol <= 0.005) return;
		const ac = ensureAudioCtx();
		if (!ac) return;
		const start = ac.currentTime + Math.max(0, delayMs) / 1000;
		const dedupKey = inst + ":" + midi;
		const prevStart = recentSynthNotes.get(dedupKey);
		if (prevStart !== undefined && Math.abs(start - prevStart) < 0.028) return;
		if (recentSynthNotes.size > 200) recentSynthNotes.clear();
		recentSynthNotes.set(dedupKey, start);
		if (activeSynthVoices >= MAX_SYNTH_VOICES) return;
		const dur = Math.max(0.06, Math.min(2.5, durMs / 1000));
		const freq = midiToFreq(Math.max(24, Math.min(108, midi)));

		const out = ac.createGain();
		out.gain.setValueAtTime(0.0001, start);

		let tail = out;
		if (typeof ac.createStereoPanner === "function" && Math.abs(pan) > 0.02) {
			const panner = ac.createStereoPanner();
			panner.pan.setValueAtTime(pan, start);
			out.connect(panner);
			tail = panner;
		}
		tail.connect(state.masterBus || ac.destination);

		const osc1 = ac.createOscillator();
		const osc2 = ac.createOscillator();
		const osc2Gain = ac.createGain();
		let filter = null;

		if (inst === "musicbox") {
			osc1.type = "sine";
			osc1.frequency.setValueAtTime(freq, start);
			osc2.type = "triangle";
			osc2.frequency.setValueAtTime(freq * 2, start);
			osc2Gain.gain.setValueAtTime(0.22, start);
			out.gain.linearRampToValueAtTime(finalVol * 0.28, start + 0.008);
			out.gain.exponentialRampToValueAtTime(0.0001, start + dur * 1.65);
		} else if (inst === "chiptune") {
			osc1.type = "square";
			osc1.frequency.setValueAtTime(freq, start);
			osc2.type = "sawtooth";
			osc2.frequency.setValueAtTime(freq * 0.5, start);
			osc2Gain.gain.setValueAtTime(0.14, start);
			out.gain.linearRampToValueAtTime(finalVol * 0.13, start + 0.006);
			out.gain.exponentialRampToValueAtTime(0.0001, start + dur * 0.95);
		} else if (inst === "bell") {
			osc1.type = "sine";
			osc1.frequency.setValueAtTime(freq, start);
			osc2.type = "sine";
			osc2.frequency.setValueAtTime(freq * 2.756, start);
			osc2Gain.gain.setValueAtTime(0.28, start);
			osc2Gain.gain.exponentialRampToValueAtTime(0.001, start + dur * 0.9);
			out.gain.linearRampToValueAtTime(finalVol * 0.26, start + 0.006);
			out.gain.exponentialRampToValueAtTime(0.0001, start + dur * 2.0);
		} else if (inst === "synth") {
			osc1.type = "sawtooth";
			osc1.frequency.setValueAtTime(freq, start);
			osc2.type = "triangle";
			osc2.frequency.setValueAtTime(freq * 1.005, start);
			osc2Gain.gain.setValueAtTime(0.4, start);
			out.gain.linearRampToValueAtTime(finalVol * 0.16, start + 0.03);
			out.gain.exponentialRampToValueAtTime(0.0001, start + dur * 1.15);
		} else if (inst === "guitar") {
			osc1.type = "triangle";
			osc1.frequency.setValueAtTime(freq, start);
			osc2.type = "sawtooth";
			osc2.frequency.setValueAtTime(freq * 2, start);
			osc2Gain.gain.setValueAtTime(0.14, start);
			osc2Gain.gain.exponentialRampToValueAtTime(0.001, start + dur * 0.45);
			filter = ac.createBiquadFilter();
			filter.type = "lowpass";
			filter.frequency.setValueAtTime(Math.min(5500, freq * 6), start);
			filter.frequency.exponentialRampToValueAtTime(Math.max(400, freq * 1.5), start + dur * 0.9);
			out.gain.linearRampToValueAtTime(finalVol * 0.3, start + 0.006);
			out.gain.exponentialRampToValueAtTime(0.0001, start + dur * 1.35);
		} else if (inst === "eguitar") {
			osc1.type = "sawtooth";
			osc1.frequency.setValueAtTime(freq, start);
			osc2.type = "square";
			osc2.frequency.setValueAtTime(freq * 1.003, start);
			osc2Gain.gain.setValueAtTime(0.32, start);
			filter = ac.createBiquadFilter();
			filter.type = "lowpass";
			filter.Q.setValueAtTime(3.0, start);
			filter.frequency.setValueAtTime(Math.min(6000, freq * 5), start);
			filter.frequency.exponentialRampToValueAtTime(Math.max(600, freq * 2.2), start + dur * 1.1);
			out.gain.linearRampToValueAtTime(finalVol * 0.16, start + 0.008);
			out.gain.exponentialRampToValueAtTime(0.0001, start + dur * 1.3);
		} else if (inst === "bass") {
			osc1.type = "triangle";
			osc1.frequency.setValueAtTime(freq * 0.5, start);
			osc2.type = "sine";
			osc2.frequency.setValueAtTime(freq * 0.5, start);
			osc2Gain.gain.setValueAtTime(0.45, start);
			filter = ac.createBiquadFilter();
			filter.type = "lowpass";
			filter.frequency.setValueAtTime(Math.max(280, freq * 2.5), start);
			filter.frequency.exponentialRampToValueAtTime(Math.max(180, freq * 1.1), start + dur * 0.9);
			out.gain.linearRampToValueAtTime(finalVol * 0.36, start + 0.01);
			out.gain.exponentialRampToValueAtTime(0.0001, start + dur * 1.15);
		} else if (inst === "violin") {
			osc1.type = "sawtooth";
			osc1.frequency.setValueAtTime(freq, start);
			osc2.type = "triangle";
			osc2.frequency.setValueAtTime(freq * 1.004, start);
			osc2Gain.gain.setValueAtTime(0.35, start);
			filter = ac.createBiquadFilter();
			filter.type = "lowpass";
			filter.Q.setValueAtTime(1.4, start);
			filter.frequency.setValueAtTime(Math.min(3400, freq * 3.8), start);
			out.gain.linearRampToValueAtTime(finalVol * 0.2, start + 0.07);
			out.gain.exponentialRampToValueAtTime(0.0001, start + dur * 1.25);
		} else if (inst === "sax") {
			osc1.type = "sawtooth";
			osc1.frequency.setValueAtTime(freq, start);
			osc2.type = "square";
			osc2.frequency.setValueAtTime(freq * 0.5, start);
			osc2Gain.gain.setValueAtTime(0.14, start);
			filter = ac.createBiquadFilter();
			filter.type = "lowpass";
			filter.Q.setValueAtTime(2.6, start);
			filter.frequency.setValueAtTime(Math.max(300, freq * 1.6), start);
			filter.frequency.exponentialRampToValueAtTime(Math.min(5000, freq * 3.8), start + 0.06);
			out.gain.linearRampToValueAtTime(finalVol * 0.21, start + 0.035);
			out.gain.exponentialRampToValueAtTime(0.0001, start + dur * 1.15);
		} else if (inst === "trumpet") {
			osc1.type = "sawtooth";
			osc1.frequency.setValueAtTime(freq, start);
			osc2.type = "sawtooth";
			osc2.frequency.setValueAtTime(freq * 1.002, start);
			osc2Gain.gain.setValueAtTime(0.28, start);
			filter = ac.createBiquadFilter();
			filter.type = "lowpass";
			filter.Q.setValueAtTime(2.2, start);
			filter.frequency.setValueAtTime(Math.max(300, freq * 1.1), start);
			filter.frequency.exponentialRampToValueAtTime(Math.min(6000, freq * 5.2), start + 0.05);
			out.gain.linearRampToValueAtTime(finalVol * 0.19, start + 0.025);
			out.gain.exponentialRampToValueAtTime(0.0001, start + dur * 1.1);
		} else if (inst === "flute") {
			osc1.type = "sine";
			osc1.frequency.setValueAtTime(freq, start);
			osc2.type = "sine";
			osc2.frequency.setValueAtTime(freq * 3, start);
			osc2Gain.gain.setValueAtTime(0.08, start);
			out.gain.linearRampToValueAtTime(finalVol * 0.26, start + 0.045);
			out.gain.exponentialRampToValueAtTime(0.0001, start + dur * 1.2);
		} else if (inst === "harp") {
			osc1.type = "sine";
			osc1.frequency.setValueAtTime(freq, start);
			osc2.type = "triangle";
			osc2.frequency.setValueAtTime(freq * 2, start);
			osc2Gain.gain.setValueAtTime(0.24, start);
			osc2Gain.gain.exponentialRampToValueAtTime(0.001, start + dur * 0.8);
			out.gain.linearRampToValueAtTime(finalVol * 0.28, start + 0.006);
			out.gain.exponentialRampToValueAtTime(0.0001, start + dur * 1.85);
		} else if (inst === "organ") {
			osc1.type = "sawtooth";
			osc1.frequency.setValueAtTime(freq, start);
			osc2.type = "triangle";
			osc2.frequency.setValueAtTime(freq * 2, start);
			osc2Gain.gain.setValueAtTime(0.32, start);
			filter = ac.createBiquadFilter();
			filter.type = "lowpass";
			filter.frequency.setValueAtTime(Math.min(4200, freq * 4.5), start);
			out.gain.linearRampToValueAtTime(finalVol * 0.2, start + 0.015);
			out.gain.setValueAtTime(finalVol * 0.19, start + Math.max(0.02, dur * 0.92));
			out.gain.exponentialRampToValueAtTime(0.0001, start + dur * 1.15);
		} else if (inst === "accordion") {
			osc1.type = "sawtooth";
			osc1.frequency.setValueAtTime(freq, start);
			osc2.type = "sawtooth";
			osc2.frequency.setValueAtTime(freq * 1.007, start);
			osc2Gain.gain.setValueAtTime(0.45, start);
			filter = ac.createBiquadFilter();
			filter.type = "lowpass";
			filter.Q.setValueAtTime(1.8, start);
			filter.frequency.setValueAtTime(Math.min(3600, freq * 3.6), start);
			out.gain.linearRampToValueAtTime(finalVol * 0.17, start + 0.03);
			out.gain.setValueAtTime(finalVol * 0.15, start + Math.max(0.035, dur * 0.88));
			out.gain.exponentialRampToValueAtTime(0.0001, start + dur * 1.15);
		} else if (inst === "banjo") {
			osc1.type = "triangle";
			osc1.frequency.setValueAtTime(freq, start);
			osc2.type = "sawtooth";
			osc2.frequency.setValueAtTime(freq * 2, start);
			osc2Gain.gain.setValueAtTime(0.28, start);
			osc2Gain.gain.exponentialRampToValueAtTime(0.001, start + dur * 0.35);
			filter = ac.createBiquadFilter();
			filter.type = "lowpass";
			filter.Q.setValueAtTime(2.0, start);
			filter.frequency.setValueAtTime(Math.min(6200, freq * 7), start);
			filter.frequency.exponentialRampToValueAtTime(Math.max(500, freq * 1.8), start + dur * 0.65);
			out.gain.linearRampToValueAtTime(finalVol * 0.3, start + 0.004);
			out.gain.exponentialRampToValueAtTime(0.0001, start + dur * 1.05);
		} else if (inst === "marimba") {
			osc1.type = "sine";
			osc1.frequency.setValueAtTime(freq, start);
			osc2.type = "sine";
			osc2.frequency.setValueAtTime(freq * 4, start);
			osc2Gain.gain.setValueAtTime(0.24, start);
			osc2Gain.gain.exponentialRampToValueAtTime(0.001, start + Math.max(0.04, dur * 0.28));
			out.gain.linearRampToValueAtTime(finalVol * 0.34, start + 0.005);
			out.gain.exponentialRampToValueAtTime(0.0001, start + dur * 1.1);
		} else if (inst === "taiko") {
			osc1.type = "sine";
			osc1.frequency.setValueAtTime(Math.max(65, freq * 0.65), start);
			osc1.frequency.exponentialRampToValueAtTime(Math.max(48, freq * 0.42), start + 0.11);
			osc2.type = "triangle";
			osc2.frequency.setValueAtTime(Math.max(55, freq * 0.5), start);
			osc2Gain.gain.setValueAtTime(0.38, start);
			osc2Gain.gain.exponentialRampToValueAtTime(0.001, start + dur * 0.8);
			filter = ac.createBiquadFilter();
			filter.type = "lowpass";
			filter.frequency.setValueAtTime(480, start);
			out.gain.linearRampToValueAtTime(finalVol * 0.42, start + 0.006);
			out.gain.exponentialRampToValueAtTime(0.0001, start + Math.max(0.22, dur * 1.35));
		} else if (inst === "ocarina") {
			osc1.type = "sine";
			osc1.frequency.setValueAtTime(freq, start);
			osc2.type = "sine";
			osc2.frequency.setValueAtTime(freq * 2, start);
			osc2Gain.gain.setValueAtTime(0.06, start);
			out.gain.linearRampToValueAtTime(finalVol * 0.28, start + 0.05);
			out.gain.exponentialRampToValueAtTime(0.0001, start + dur * 1.25);
		} else {
			// piano
			if (state.waves?.piano && typeof osc1.setPeriodicWave === "function") {
				osc1.setPeriodicWave(state.waves.piano);
			} else {
				osc1.type = "triangle";
			}
			osc1.frequency.setValueAtTime(freq, start);
			osc2.type = "sine";
			osc2.frequency.setValueAtTime(freq * 2, start);
			osc2Gain.gain.setValueAtTime(0.14, start);
			out.gain.linearRampToValueAtTime(finalVol * 0.3, start + 0.01);
			out.gain.exponentialRampToValueAtTime(finalVol * 0.12, start + 0.09);
			out.gain.exponentialRampToValueAtTime(0.0001, start + dur * 1.25);
		}

		if (filter) {
			osc1.connect(filter);
			osc2.connect(osc2Gain);
			osc2Gain.connect(filter);
			filter.connect(out);
		} else {
			osc1.connect(out);
			osc2.connect(osc2Gain);
			osc2Gain.connect(out);
		}

		const tailMult = (inst === "bell" || inst === "harp") ? 2.05 : (inst === "musicbox" ? 1.7 : 1.4);
		const stopAt = start + dur * tailMult + 0.04;
		activeSynthVoices++;
		osc1.onended = () => {
			activeSynthVoices = Math.max(0, activeSynthVoices - 1);
			try {
				osc1.disconnect();
				osc2.disconnect();
				osc2Gain.disconnect();
				if (filter) filter.disconnect();
				out.disconnect();
				if (tail !== out) tail.disconnect();
			} catch (_) {}
		};
		osc1.start(start);
		osc2.start(start);
		osc1.stop(stopAt);
		osc2.stop(stopAt);
	}

	function getAudioSpectrum() {
		if (!state.analyser || !state.analyserData || !state.audioCtx || state.audioCtx.state !== "running") {
			return { bins: null, bass: 0, mid: 0, high: 0, energy: 0, active: false };
		}
		state.analyser.getByteFrequencyData(state.analyserData);
		const d = state.analyserData;
		const len = d.length;
		let bass = 0, mid = 0, high = 0;
		const bEnd = Math.max(1, Math.floor(len * 0.2));
		const mEnd = Math.max(bEnd + 1, Math.floor(len * 0.6));
		for (let i = 0; i < len; i++) {
			const v = d[i] / 255;
			if (i < bEnd) bass += v;
			else if (i < mEnd) mid += v;
			else high += v;
		}
		bass /= bEnd;
		mid /= Math.max(1, mEnd - bEnd);
		high /= Math.max(1, len - mEnd);
		const energy = (bass * 0.5 + mid * 0.35 + high * 0.15);
		return { bins: d, bass, mid, high, energy, active: energy > 0.015 };
	}

	// --- Floating musical note overlay (lightweight DOM, adaptive cap) ---
	const NOTE_GLYPHS = ["♪", "♫", "♬"];
	function spawnFloatingNote(worldPos, color = "#f9a8d4") {
		if (typeof document !== "undefined" && document.hidden) return;
		if (window.spkmodPerfState?.isHeavyFrame?.()) return;
		const noteCap = window.spkmodIsPerfThrottled?.()
			? 3
			: ((window.spkmodPerfState && window.spkmodPerfState.getAvgFrameMs() > 22) ? 6 : 12);
		if (state.floatingNotes >= noteCap || !worldPos) return;
		const gs = typeof gameState !== "undefined" ? gameState : window.gameState;
		const cam = gs && gs.camera;
		if (!cam || typeof worldPos.clone !== "function") return;
		try {
			const side = Math.random() < 0.5 ? -1 : 1;
			const v = worldPos.clone();
			v.y += 1.65;
			v.project(cam);
			if (v.z < -1 || v.z > 1) return;
			const x = (v.x * 0.5 + 0.5) * window.innerWidth + side * (38 + Math.random() * 18);
			const y = (-v.y * 0.5 + 0.5) * window.innerHeight;
			const el = document.createElement("span");
			el.textContent = NOTE_GLYPHS[Math.floor(Math.random() * NOTE_GLYPHS.length)];
			el.style.cssText = `position:fixed;left:${x}px;top:${y}px;color:${color};font-size:18px;font-weight:900;text-shadow:0 1px 4px rgba(0,0,0,0.85);pointer-events:none;z-index:1;transition:transform 1.1s ease-out,opacity 1.1s ease-out;opacity:1;transform:translate(-50%,0);`;
			document.body.appendChild(el);
			state.floatingNotes++;
			requestAnimationFrame(() => {
				el.style.opacity = "0";
				el.style.transform = `translate(${Math.round(side * (12 + Math.random() * 16))}px,-42px)`;
			});
			setTimeout(() => {
				el.remove();
				state.floatingNotes = Math.max(0, state.floatingNotes - 1);
			}, 1150);
		} catch (_) {}
	}

	// --- Game info & networking ---
	function getMyInfo() {
		const gs = typeof gameState !== "undefined" ? gameState : window.gameState;
		const username = (gs && gs.myPlayerName) ? String(gs.myPlayerName).trim() : (lsGet("spkmod-last-player-name", "Player"));
		const playerId = (gs && gs.myPlayerId) ? String(gs.myPlayerId).trim() : (lsGet("spkmod-last-player-id", ""));
		const level = (gs && gs.myStat && gs.myStat.level) ? Math.max(1, parseInt(gs.myStat.level, 10) || 1) : 1;
		const channel = typeof window.spkmodGetCurrentChannel === "function"
			? window.spkmodGetCurrentChannel(gs)
			: Math.max(1, Math.min(99, parseInt(gs?.getCurrentChannel?.() ?? gs?.currentChannel ?? gs?.channel ?? gs?.requestedChannel ?? 1, 10) || 1));
		const zone = Math.max(0, Math.min(9999, parseInt(gs?.zoneId ?? 1, 10) || 1));
		return { username, playerId, level, channel, zone };
	}

	function flushBatch() {
		state.batchTimer = null;
		if (state.pendingBatch.length === 0) return;
		sendNoteBatch(state.pendingBatch.splice(0, 32)).catch(() => {});
	}

	async function sendNoteBatch(batch, signal, meta = null) {
		const info = getMyInfo();
		if (!info.username || info.username === "Anonymous" || info.level < 3) return;
		const baseUrl = typeof SPKMOD_SERVER_URL === "string" ? SPKMOD_SERVER_URL : "";
		if (!baseUrl) return;
		const safeFetch = window.spkmodSafeFetch || window.fetch;
		const payload = {
			username: info.username,
			playerId: info.playerId,
			sessionId: state.sessionId,
			level: info.level,
			channel: info.channel,
			zone: info.zone,
			instrument: state.instrument,
			notes: batch
		};
		if (meta && meta.streamId) payload.streamId = meta.streamId;
		if (meta && Number.isFinite(meta.baseMs)) payload.baseMs = Math.max(0, Math.round(meta.baseMs));
		return safeFetch(`${baseUrl}/api/jam/play`, {
			signal,
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify(payload)
		});
	}

	function queueLocalNote(midi, durMs = 360) {
		if (!state.joinedLeaderKey && isBlockedByConcertHall()) return;
		const info = getMyInfo();
		if (info.level < 3) {
			if (!state.broadcastWarnShown && statusEl) {
				state.broadcastWarnShown = true;
				statusEl.textContent = tJam("jamLevelRequired");
				statusEl.style.display = "block";
				setTimeout(() => { if (statusEl) statusEl.style.display = "none"; }, 3500);
			}
			return;
		}
		const now = performance.now();
		if (state.pendingBatch.length === 0) state.batchStartMs = now;
		const offsetMs = Math.max(0, Math.min(4000, Math.round(now - (state.batchStartMs || now))));
		state.pendingBatch.push([midi, offsetMs, durMs]);
		if (!state.batchTimer) {
			state.batchTimer = setTimeout(flushBatch, 60);
		}
	}

	let songRetryTimer = null;
	function broadcastSong(songId, isRetry = false) {
		const info = getMyInfo();
		if (!info.username || info.username === "Anonymous" || info.level < 3) return;
		const baseUrl = typeof SPKMOD_SERVER_URL === "string" ? SPKMOD_SERVER_URL : "";
		if (!baseUrl) return;
		if (!String(songId || "").startsWith("sync_") && songRetryTimer) {
			clearTimeout(songRetryTimer);
			songRetryTimer = null;
		}
		const safeFetch = window.spkmodSafeFetch || window.fetch;
		safeFetch(`${baseUrl}/api/jam/play`, {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({
				username: info.username,
				playerId: info.playerId,
				sessionId: state.sessionId,
				level: info.level,
				channel: info.channel,
				zone: info.zone,
				instrument: state.instrument,
				songId
			})
		}).then((res) => {
			if (res && !res.ok) {
				console.warn("[SpeakiMod Jam] broadcastSong failed:", res.status, songId);
			}
			if (!res || res.status !== 429 || isRetry) return;
			const sid = String(songId || "");
			const ra = parseInt(res.headers?.get?.("Retry-After") || "", 10);
			const baseMs = Number.isFinite(ra) && ra > 0 ? Math.min(10000, ra * 1000) : 2500;
			const retryMs = baseMs + 250 + Math.floor(Math.random() * 900);
			if (songRetryTimer) clearTimeout(songRetryTimer);
			songRetryTimer = setTimeout(() => {
				songRetryTimer = null;
				if (sid === "__stop__") {
					if (state.songIntervals.size === 0) broadcastSong("__stop__", true);
				} else if (sid.startsWith("join_")) {
					if (state.joinedLeaderKey && state.joinedSongId === sid.slice(5)) {
						broadcastSong(sid, true);
					}
				} else if (!sid.startsWith("sync_")) {
					if (state.localSongId === sid && state.localSongBroadcasting) {
						const sec = Math.max(0, Math.floor((performance.now() - state.localSongStartTime) / 1000));
						broadcastSong(sec > 0 ? `sync_${sec}_${sid}` : sid, true);
					}
				}
			}, retryMs);
		}).catch(() => {});
	}

	function stopLocalSongs(broadcastStop = false, skipUi = false) {
		stopMidiBroadcast();
		state.loadingToken++;
		state.loadingSongId = "";
		for (const id of state.songTimers) clearTimeout(id);
		state.songTimers.clear();
		for (const id of state.songIntervals) clearInterval(id);
		state.songIntervals.clear();
		state.joinedLeaderKey = "";
		state.localSongId = "";
		state.localSongStartTime = 0;
		state.joinedSongId = "";
		if (broadcastStop && state.localSongBroadcasting) {
			state.localSongBroadcasting = false;
			broadcastSong("__stop__");
		} else {
			state.localSongBroadcasting = false;
		}
		if (nearbyPillKey === "local" && nearbyPillEl) nearbyPillEl.style.display = "none";
		if (typeof window.spkmodSuppressGameBgm === "function") window.spkmodSuppressGameBgm(false, "jam");
		window.dispatchEvent(new CustomEvent("spkmod-jam-stop", { detail: { isLocal: true } }));
		if (typeof syncPlayingSongHighlight === "function") syncPlayingSongHighlight();
		if (!skipUi) updateJoinedUi();
	}

	function stopSongs(broadcastStop = false) {
		stopLocalSongs(broadcastStop);
		for (const id of state.remoteSongIntervals) clearInterval(id);
		state.remoteSongIntervals.clear();
		state.remoteSongByPlayer.clear();
		state.activeRemoteSongs.clear();
	}

	function findBlockingJamHost() {
		if (isLocalOnConcertStage() && window.spkmodConcertStage?.isLocalPartyLeader?.()) return null;
		if (state.joinedLeaderKey) {
			const leader = state.activeRemoteSongs.get(state.joinedLeaderKey);
			return leader?.name || "Jam";
		}
		pruneActiveRemoteLivePlayers();
		for (const [k, s] of state.activeRemoteSongs.entries()) {
			if (s.isJoinedMember || state.mutedPlayers.has(k)) continue;
			const sp = getSpatialGainAndPan(s.playerId, s.name, !!STAGE_SPECIAL_SONGS[s.songId]);
			if (sp.dist < JAM_OCCUPIED_DIST) return s.name || "Player";
		}
		for (const [k, lp] of state.activeRemoteLivePlayers.entries()) {
			if (state.mutedPlayers.has(k)) continue;
			const sp = getSpatialGainAndPan(lp.playerId, lp.name, false);
			if (sp.dist < JAM_OCCUPIED_DIST) return lp.name || "Player";
		}
		return null;
	}

	function isLocalOnConcertStage() {
		const gs = typeof gameState !== "undefined" ? gameState : window.gameState;
		return !!window.spkmodConcertStage?.isOnConcertStage?.(gs?.playerContainer?.position);
	}

	function isBlockedByConcertHall() {
		return typeof window.spkmodConcertStage?.canLocalStartConcertJam === "function"
			&& !window.spkmodConcertStage.canLocalStartConcertJam();
	}

	function isBlockedFromJoiningConcertHall() {
		return typeof window.spkmodConcertStage?.canLocalJoinConcertJam === "function"
			&& !window.spkmodConcertStage.canLocalJoinConcertJam();
	}

	function showConcertHallBlockedWarning() {
		if (statusEl) {
			statusEl.style.color = "#fde047";
			statusEl.textContent = "🎸 " + (typeof tCustom === "function"
				? tCustom("jamConcertLeaderOnlyMsg", "Only the party leader on stage can start a jam in the Concert Hall!")
				: "Only the party leader on stage can start a jam in the Concert Hall!");
			statusEl.style.display = "block";
			setTimeout(() => { if (statusEl) statusEl.style.display = "none"; }, 3500);
		}
	}

	let stageTabVisiblePrev = false;
	function updateStageSpecialsVisibility() {
		const onStage = isLocalOnConcertStage();
		const isConcertLeader = onStage && !!window.spkmodConcertStage?.isLocalPartyLeader?.();
		const stageTabVisible = !!(onStage && (!state.joinedLeaderKey || isConcertLeader));
		const inConcertArea = onStage || isBlockedByConcertHall();
		if (typeof tabStage !== "undefined") {
			tabStage.style.display = stageTabVisible ? "" : "none";
		}
		if (typeof tabClassical !== "undefined") {
			tabClassical.style.display = stageTabVisible ? "" : "none";
		}
		if (typeof midiBtn !== "undefined" && midiBtn) midiBtn.style.display = inConcertArea ? "none" : "";
		if (typeof rhythmToggleBtn !== "undefined" && rhythmToggleBtn) rhythmToggleBtn.style.display = inConcertArea ? "none" : "";
		if (typeof keysBtn !== "undefined" && keysBtn) keysBtn.style.display = inConcertArea ? "none" : "";
		if (typeof bigKeysBtn !== "undefined" && bigKeysBtn) bigKeysBtn.style.display = inConcertArea ? "none" : "";
		if (typeof modal !== "undefined" && modal) modal.classList.toggle("spkmod-jam-big-keys", !!state.bigKeys && !inConcertArea);
		if (typeof pianoEl !== "undefined" && pianoEl) pianoEl.style.display = inConcertArea ? "none" : "";
		if (typeof octWrap !== "undefined" && octWrap) octWrap.style.display = inConcertArea ? "none" : "";
		if (typeof syncWrap !== "undefined" && syncWrap) {
			syncWrap.style.display = inConcertArea ? "none" : "";
			if (inConcertArea && !state.hearOthers) {
				state.hearOthers = true;
				if (typeof syncChk !== "undefined" && syncChk) syncChk.checked = true;
				syncSse();
			}
		}
		if (typeof titleEl !== "undefined" && titleEl) {
			titleEl.textContent = inConcertArea
				? "🎸 " + (typeof tCustom === "function" ? tCustom("jamConcertManagerTitle", "Concert Manager") : "Concert Manager")
				: "🎹 " + tJam("jamTitle");
		}
		if (typeof tabMusicBox !== "undefined" && tabMusicBox) {
			tabMusicBox.style.display = inConcertArea ? "none" : "";
			if (inConcertArea && typeof activeSongTab !== "undefined" && activeSongTab === "musicbox") {
				activeSongTab = stageTabVisible ? "stage" : "trickcal";
				if (typeof updateSongTabStyles === "function") updateSongTabStyles();
				if (typeof renderSongGrid === "function") renderSongGrid(true);
			}
		}
		if (
			typeof headToolsWrap !== "undefined" && headToolsWrap &&
			typeof libActions !== "undefined" && libActions &&
			typeof reverbBtn !== "undefined" && typeof shuffleBtn !== "undefined" &&
			typeof repeatBtn !== "undefined" && typeof queueBtn !== "undefined" &&
			typeof randomBtn !== "undefined"
		) {
			const utilBtns = [reverbBtn, shuffleBtn, repeatBtn, queueBtn, randomBtn];
			if (inConcertArea) {
				headToolsWrap.style.display = "flex";
				for (const b of utilBtns) {
					if (b && b.parentElement !== headToolsWrap) headToolsWrap.appendChild(b);
				}
			} else {
				headToolsWrap.style.display = "none";
				const anchor = (typeof midiBtn !== "undefined" && midiBtn && midiBtn.parentElement === libActions) ? midiBtn : null;
				for (const b of utilBtns) {
					if (b && b.parentElement !== libActions) libActions.insertBefore(b, anchor);
				}
			}
		}
		if (!stageTabVisible && typeof activeSongTab !== "undefined" && (activeSongTab === "stage" || activeSongTab === "classical")) {
			activeSongTab = "trickcal";
			if (typeof updateSongTabStyles === "function") updateSongTabStyles();
			if (typeof renderSongGrid === "function") renderSongGrid();
		} else if (stageTabVisible && (!stageTabVisiblePrev || (typeof tabStage !== "undefined" && !tabStage.dataset.shownOnce)) && isConcertLeader && typeof songSearchInput !== "undefined" && !songSearchInput.value.trim()) {
			activeSongTab = "stage";
			if (typeof updateSongTabStyles === "function") updateSongTabStyles();
			if (typeof renderSongGrid === "function") renderSongGrid();
		}
		if (typeof tabStage !== "undefined") tabStage.dataset.shownOnce = stageTabVisible ? "1" : "";
		stageTabVisiblePrev = stageTabVisible;
		if (typeof updateJoinPromptBanner === "function") updateJoinPromptBanner();
	}

	function syncStageUi() {
		const onStage = isLocalOnConcertStage();
		updateStageSpecialsVisibility();
		if (onStage) {
			autoJoinConcertStageJam();
		} else {
			declinedStageAutoJoinSong = "";
			if (state.joinedLeaderKey) {
				const ls = state.activeRemoteSongs.get(state.joinedLeaderKey);
				const lp = ls ? getSpatialGainAndPan(ls.playerId, ls.name, !!STAGE_SPECIAL_SONGS[ls.songId]).worldPos : null;
				if (lp && window.spkmodConcertStage?.isOnConcertStage?.(lp)) {
					stopLocalSongs(true);
				}
			}
		}
	}

	function pruneMismatchedStageJoinedStreams(newSongId, excludeKey = "", includeHosts = false) {
		if (!newSongId) return;
		for (const [k, s] of [...state.activeRemoteSongs.entries()]) {
			if (!s || (excludeKey && k === excludeKey) || s.songId === newSongId || (!includeHosts && !s.isJoinedMember)) continue;
			const sp = getSpatialGainAndPan(s.playerId, s.name, !!STAGE_SPECIAL_SONGS[s.songId]);
			if (sp.worldPos && window.spkmodConcertStage?.isOnConcertStage?.(sp.worldPos)) {
				const prevId = state.remoteSongByPlayer.get(k);
				if (prevId !== undefined) {
					clearInterval(prevId);
					state.remoteSongIntervals.delete(prevId);
					state.remoteSongByPlayer.delete(k);
				}
				state.activeRemoteSongs.delete(k);
				if (nearbyPillKey === k && nearbyPillEl) nearbyPillEl.style.display = "none";
			}
		}
	}

	function playSong(songId, broadcast = true) {
		if (broadcast && isBlockedByConcertHall()) {
			showConcertHallBlockedWarning();
			return;
		}
		if (STAGE_SPECIAL_SONGS[songId] && !isLocalOnConcertStage()) {
			if (statusEl) {
				statusEl.style.color = "#fde047";
				statusEl.textContent = "🎸 " + (typeof tCustom === "function"
					? tCustom("jamStageOnlyMsg", "Stage Specials can only be played on the Monatium Concert Stage!")
					: "Stage Specials can only be played on the Monatium Concert Stage!");
				statusEl.style.display = "block";
				setTimeout(() => { if (statusEl) statusEl.style.display = "none"; }, 3500);
			}
			return;
		}
		if (broadcast) {
			const cdRem = checkBroadcastCooldown();
			if (cdRem > 0) {
				if (statusEl) {
					statusEl.style.color = "#fde047";
					statusEl.textContent = `⏳ ${tJam("jamBroadcastCooldown").replace("{s}", String(cdRem))}`;
					statusEl.style.display = "block";
					setTimeout(() => { if (statusEl) statusEl.style.display = "none"; }, 3500);
				}
				return;
			}
			const blocker = findBlockingJamHost();
			if (blocker) {
				if (statusEl) {
					statusEl.style.color = "#fde047";
					statusEl.textContent = `⚠️ ${tJam("jamTooClose")} (${blocker})`;
					statusEl.style.display = "block";
					setTimeout(() => { if (statusEl) statusEl.style.display = "none"; }, 3500);
				}
				return;
			}
		}
		const gsConcert = typeof gameState !== "undefined" ? gameState : window.gameState;
		if (broadcast && window.spkmodConcertStage?.isOnConcertStage?.(gsConcert?.playerContainer?.position)) {
			pruneMismatchedStageJoinedStreams(songId, "", true);
			window.spkmodSocialHub?.broadcastConcertPlaying?.();
		}
		if (SONGS[songId]) {
			if (typeof recordSongDuration === "function") recordSongDuration(songId, SONGS[songId].notes);
			playNoteSequence(SONGS[songId].notes, { isLeaderBroadcast: !!broadcast, songId });
			if (broadcast) { lastBroadcastStartAt = Date.now(); broadcastSong(songId); }
			return;
		}
		if (TRICKCAL_MIDI_SONGS[songId] || STAGE_SPECIAL_SONGS[songId]) {
			const token = ++state.loadingToken;
			const cached = midiSongCache.has(songId);
			if (!cached) {
				state.loadingSongId = songId;
				if (typeof syncPlayingSongHighlight === "function") syncPlayingSongHighlight();
				if (statusEl) {
					statusEl.style.color = "#fbcfe8";
					statusEl.textContent = "⏳ Loading...";
					statusEl.style.display = "block";
				}
			}
			loadTrickcalSong(songId).then((notes) => {
				if (token !== state.loadingToken) return;
				state.loadingSongId = "";
				if (typeof syncPlayingSongHighlight === "function") syncPlayingSongHighlight();
				if (!cached && statusEl) statusEl.style.display = "none";
				if (!notes.length) {
					if (statusEl) {
						statusEl.style.color = "#fca5a5";
						statusEl.textContent = "Failed to load MIDI.";
						statusEl.style.display = "block";
						setTimeout(() => { if (statusEl && token === state.loadingToken) statusEl.style.display = "none"; }, 2500);
					}
					return;
				}
				if (typeof recordSongDuration === "function") recordSongDuration(songId, notes);
				playNoteSequence(notes, { isLeaderBroadcast: !!broadcast, songId });
				if (broadcast) { lastBroadcastStartAt = Date.now(); broadcastSong(songId); }
				if (TRICKCAL_MIDI_SONGS[songId]) window.spkmodUnlockAchievement?.("trickcal_fan");
			});
		}
	}

	function flashKey(midi, ms = 180) {
		const set = state.activeKeyEls.get(midi);
		if (!set) return;
		for (const el of set) el.classList.add("spkmod-jam-key-active");
		setTimeout(() => {
			for (const el of set) el.classList.remove("spkmod-jam-key-active");
		}, ms);
	}

	function triggerLocalNote(midi, durMs = 380) {
		if (isBlockedByConcertHall()) {
			showConcertHallBlockedWarning();
			return;
		}
		playSynthNote(midi, durMs, state.instrument, 1, 0, 0);
		flashKey(midi, 180);
		const gs = typeof gameState !== "undefined" ? gameState : window.gameState;
		if (gs?.playerContainer?.position) {
			spawnFloatingNote(gs.playerContainer.position, "#fde047");
			window.dispatchEvent(new CustomEvent("spkmod-jam-activity", {
				detail: { isLocal: true, playerId: gs.myPlayerId || "", username: gs.myPlayerName || "", worldPos: gs.playerContainer.position, instrument: state.instrument, isJoined: !!state.joinedLeaderKey }
			}));
		}
		queueLocalNote(midi, durMs);
		window.spkmodUnlockAchievement?.("musician");
	}

	let nearbyPillEl = null;
	let nearbyPillTxt = null;
	let nearbyPillMembers = null;
	let nearbyPillInstSel = null;
	let nearbyPillJoinBtn = null;
	let nearbyPillMuteBtn = null;
	let nearbyPillVolSlider = null;
	let nearbyPillVolIcon = null;
	let lastNonZeroVol = state.volume > 0.01 ? state.volume : 0.55;
	let nearbyPillKey = "";
	let nearbyPillTimer = null;

	function setJamVolume(vol) {
		const v = Math.max(0, Math.min(1, Number(vol) || 0));
		state.volume = v;
		if (v > 0.01) lastNonZeroVol = v;
		lsSet("spkmod-jam-vol", String(v));
		const pct = String(Math.round(v * 100));
		if (typeof volSlider !== "undefined" && volSlider) volSlider.value = pct;
		if (typeof rhythmVolSlider !== "undefined" && rhythmVolSlider) rhythmVolSlider.value = pct;
		if (nearbyPillVolSlider) nearbyPillVolSlider.value = pct;
		if (nearbyPillVolIcon) nearbyPillVolIcon.textContent = v <= 0.01 ? "🔇" : (v < 0.5 ? "🔉" : "🔊");
	}

	function getInstEmoji(instId) {
		return (INSTRUMENTS.find(i => i.id === instId)?.label || "🎵").split(" ")[0];
	}

	function getJamSessionMembers(hostKey, hostName, hostPos) {
		const now = performance.now();
		for (const [k, j] of [...state.activeJammers.entries()]) {
			if (now - j.lastSeen > 5000) state.activeJammers.delete(k);
		}
		const gs = typeof gameState !== "undefined" ? gameState : window.gameState;
		const myName = (gs?.myPlayerName || "You").trim();
		const seen = new Set();
		const members = [];
		const addMember = (mKey, mName, emoji) => {
			const clean = String(mName || "Player").trim();
			const dedupe = clean.toLowerCase();
			if (seen.has(dedupe)) return;
			seen.add(dedupe);
			members.push(`${emoji} ${clean}`);
		};
		if (hostKey === "local") {
			addMember("local", myName, getInstEmoji(state.instrument));
		} else {
			const hostInfo = state.activeJammers.get(hostKey);
			addMember(hostKey, hostName, getInstEmoji(hostInfo?.inst || "piano"));
			if (state.joinedLeaderKey === hostKey) {
				addMember("local", myName, getInstEmoji(state.instrument));
			}
		}
		if (hostPos) {
			for (const [k, j] of state.activeJammers.entries()) {
				if (k === hostKey) continue;
				const jPos = getSpatialGainAndPan(j.playerId, j.name).worldPos;
				if (jPos && Math.hypot(jPos.x - hostPos.x, jPos.z - hostPos.z) <= 8.5) {
					addMember(k, j.name, getInstEmoji(j.inst));
				}
			}
		}
		const maxShow = 5;
		const shown = members.slice(0, maxShow).join(", ");
		const extra = members.length > maxShow ? ` +${members.length - maxShow}` : "";
		return `👥 ${members.length}: ${shown}${extra}`;
	}

	let isJoiningRemoteJam = false;
	let declinedStageAutoJoinSong = "";

	function joinRemoteJam(leaderKey, openModal = true) {
		if (isJoiningRemoteJam) return false;
		if (isBlockedFromJoiningConcertHall()) {
			if (openModal) showConcertHallBlockedWarning();
			return false;
		}
		if (!leaderKey || state.joinedLeaderKey === leaderKey || state.mutedPlayers.has(leaderKey)) return false;
		if (state.songIntervals.size > 0 && !state.joinedLeaderKey) return false;
		const activeSong = state.activeRemoteSongs.get(leaderKey);
		if (!activeSong || !Array.isArray(activeSong.notes) || activeSong.notes.length === 0) return false;
		isJoiningRemoteJam = true;
		try {
			if (openModal) declinedStageAutoJoinSong = "";
			state.hearOthers = true;
			syncChk.checked = true;
			ensureAudioCtx();
			const gs = typeof gameState !== "undefined" ? gameState : window.gameState;
			if (gs?.playerContainer?.position) {
				window.dispatchEvent(new CustomEvent("spkmod-jam-activity", {
					detail: { isLocal: true, playerId: gs.myPlayerId || "", username: gs.myPlayerName || "", worldPos: gs.playerContainer.position, instrument: state.instrument, isJoined: true }
				}));
			}
			playNoteSequence(activeSong.notes, { isRemote: false, exactStartTime: activeSong.startedAt, broadcastNotes: false, isLeaderBroadcast: true, songId: activeSong.songId, gain: 1.0, joinedLeaderKey: leaderKey });
			if (activeSong.songId) broadcastSong("join_" + activeSong.songId);
			if (openModal) toggleModal(true);
			const sp = getSpatialGainAndPan(activeSong.playerId, activeSong.name, !!STAGE_SPECIAL_SONGS[activeSong.songId]);
			showNearbyJamPill(leaderKey, activeSong.name || "Host", Number.isFinite(sp.dist) ? sp.dist : 0, sp.dir || "🎵", sp.worldPos);
			return true;
		} finally {
			isJoiningRemoteJam = false;
		}
	}

	function autoJoinConcertStageJam() {
		if (window.spkmodMusicJamEnabled === false) return false;
		if (!isLocalOnConcertStage() || isBlockedFromJoiningConcertHall()) return false;
		if (window.spkmodConcertStage?.isLocalPartyLeader?.()) return false;
		if (state.songIntervals.size > 0 || state.joinedLeaderKey) return false;
		let fallbackKey = "";
		for (const [k, s] of state.activeRemoteSongs.entries()) {
			if (state.mutedPlayers.has(k)) continue;
			if (declinedStageAutoJoinSong && declinedStageAutoJoinSong === `${k}:${s.songId}`) continue;
			const sp = getSpatialGainAndPan(s.playerId, s.name, !!STAGE_SPECIAL_SONGS[s.songId]);
			if (sp.worldPos && window.spkmodConcertStage?.isOnConcertStage?.(sp.worldPos)) {
				if (!s.isJoinedMember) return joinRemoteJam(k, false);
				if (!fallbackKey) fallbackKey = k;
			}
		}
		if (fallbackKey) return joinRemoteJam(fallbackKey, false);
		return false;
	}

	function showNearbyJamPill(key, name, dist, dir, hostPos) {
		if (state.songIntervals.size > 0 && !state.joinedLeaderKey && key !== "local") return;
		if (state.joinedLeaderKey && key !== state.joinedLeaderKey) return;
		if (!nearbyPillEl) {
			nearbyPillEl = document.createElement("div");
			nearbyPillEl.id = "spkmod-jam-nearby-pill";
			nearbyPillEl.style.cssText = "position:fixed;top:66px;left:50%;transform:translateX(-50%);z-index:2147483590;display:flex;align-items:center;gap:8px;padding:5px 10px 5px 10px;border-radius:999px;background:rgba(18,22,34,0.92);border:1.5px solid #67e8f9;color:#e0f2fe;font-size:11.5px;font-weight:700;box-shadow:0 4px 16px rgba(0,0,0,0.55);max-width:92vw;flex-wrap:wrap;justify-content:center;cursor:grab;user-select:none;touch-action:none;";
			try {
				const savedPos = JSON.parse(localStorage.getItem("spkmod-jam-pill-pos") || "null");
				if (savedPos && Number.isFinite(savedPos.left) && Number.isFinite(savedPos.top)) {
					const clLeft = Math.max(8, Math.min(window.innerWidth - 120, savedPos.left));
					const clTop = Math.max(8, Math.min(window.innerHeight - 44, savedPos.top));
					nearbyPillEl.style.transform = "none";
					nearbyPillEl.style.left = `${clLeft}px`;
					nearbyPillEl.style.top = `${clTop}px`;
				}
			} catch (_) {}
			let dragActive = false, dragStartX = 0, dragStartY = 0, dragOrigLeft = 0, dragOrigTop = 0;
			nearbyPillEl.addEventListener("pointerdown", (ev) => {
				if (ev.button !== 0 && ev.pointerType === "mouse") return;
				if (ev.target && ev.target.closest && ev.target.closest("button, select, input")) return;
				const rect = nearbyPillEl.getBoundingClientRect();
				nearbyPillEl.style.transform = "none";
				nearbyPillEl.style.left = `${rect.left}px`;
				nearbyPillEl.style.top = `${rect.top}px`;
				dragActive = true;
				dragStartX = ev.clientX;
				dragStartY = ev.clientY;
				dragOrigLeft = rect.left;
				dragOrigTop = rect.top;
				nearbyPillEl.style.cursor = "grabbing";
				try { nearbyPillEl.setPointerCapture(ev.pointerId); } catch (_) {}
				ev.stopPropagation();
			});
			nearbyPillEl.addEventListener("pointermove", (ev) => {
				if (!dragActive) return;
				const rect = nearbyPillEl.getBoundingClientRect();
				const nextLeft = Math.max(8, Math.min(window.innerWidth - rect.width - 8, dragOrigLeft + (ev.clientX - dragStartX)));
				const nextTop = Math.max(8, Math.min(window.innerHeight - rect.height - 8, dragOrigTop + (ev.clientY - dragStartY)));
				nearbyPillEl.style.left = `${nextLeft}px`;
				nearbyPillEl.style.top = `${nextTop}px`;
				ev.stopPropagation();
			});
			const endPillDrag = (ev) => {
				if (!dragActive) return;
				dragActive = false;
				nearbyPillEl.style.cursor = "grab";
				try { nearbyPillEl.releasePointerCapture(ev.pointerId); } catch (_) {}
				const rect = nearbyPillEl.getBoundingClientRect();
				try { localStorage.setItem("spkmod-jam-pill-pos", JSON.stringify({ left: Math.round(rect.left), top: Math.round(rect.top) })); } catch (_) {}
			};
			nearbyPillEl.addEventListener("pointerup", endPillDrag);
			nearbyPillEl.addEventListener("pointercancel", endPillDrag);
			const dragHandle = document.createElement("span");
			dragHandle.textContent = "⋮⋮";
			dragHandle.title = "Drag to move";
			dragHandle.style.cssText = "color:rgba(148,163,184,0.75);font-size:11px;margin-right:-2px;letter-spacing:-1px;";
			nearbyPillTxt = document.createElement("span");
			nearbyPillMembers = document.createElement("span");
			nearbyPillMembers.style.cssText = "color:#fbcfe8;font-size:11px;font-weight:600;border-left:1px solid rgba(103,232,249,0.35);padding-left:8px;";
			nearbyPillInstSel = document.createElement("select");
			nearbyPillInstSel.id = "spkmod-jam-pill-inst";
			nearbyPillInstSel.title = tJam("jamInstrument");
			nearbyPillInstSel.style.cssText = "background:#1e293b;border:1px solid rgba(103,232,249,0.55);color:#e0f2fe;border-radius:999px;padding:1px 7px;font-size:11px;font-weight:700;cursor:pointer;outline:none;max-width:130px;";
			for (const inst of INSTRUMENTS) {
				const opt = document.createElement("option");
				opt.value = inst.id;
				opt.textContent = getInstrumentLabel(inst.id);
				opt.style.cssText = "background:#1e293b;color:#f8fafc;";
				nearbyPillInstSel.appendChild(opt);
			}
			nearbyPillInstSel.value = state.instrument;
			nearbyPillInstSel.addEventListener("pointerdown", (ev) => ev.stopPropagation());
			nearbyPillInstSel.addEventListener("mousedown", (ev) => ev.stopPropagation());
			nearbyPillInstSel.addEventListener("click", (ev) => ev.stopPropagation());
			nearbyPillInstSel.onchange = (ev) => {
				ev.stopPropagation();
				setInstrument(nearbyPillInstSel.value);
				nearbyPillInstSel.blur();
			};
			nearbyPillJoinBtn = document.createElement("button");
			nearbyPillJoinBtn.type = "button";
			nearbyPillJoinBtn.style.cssText = "background:linear-gradient(135deg,#831843,#db2777);border:1px solid #f472b6;color:#fff;border-radius:999px;padding:2px 9px;font-size:11px;font-weight:700;cursor:pointer;";
			nearbyPillJoinBtn.onclick = (ev) => {
				ev.stopPropagation();
				if (nearbyPillKey && state.joinedLeaderKey === nearbyPillKey) {
					if (state.joinedLeaderKey && state.joinedSongId && isLocalOnConcertStage()) {
						declinedStageAutoJoinSong = `${state.joinedLeaderKey}:${state.joinedSongId}`;
					}
					stopLocalSongs(true);
					return;
				}
				if (!joinRemoteJam(nearbyPillKey, true)) {
					state.hearOthers = true;
					syncChk.checked = true;
					ensureAudioCtx();
					toggleModal(true);
					if (!isBlockedFromJoiningConcertHall() && nearbyPillKey && !state.activeRemoteSongs.has(nearbyPillKey) && statusEl) {
						const hostInfo = state.activeJammers.get(nearbyPillKey);
						const hName = hostInfo?.name ? `${hostInfo.name} · ` : "";
						statusEl.style.color = "#67e8f9";
						statusEl.textContent = `🎹 ${hName}${tJam("jamFreePlayHint")}`;
						statusEl.style.display = "block";
						setTimeout(() => { if (statusEl) statusEl.style.display = "none"; }, 4500);
					}
				}
			};
			nearbyPillMuteBtn = document.createElement("button");
			nearbyPillMuteBtn.type = "button";
			nearbyPillMuteBtn.textContent = "🔇";
			nearbyPillMuteBtn.title = "Mute";
			nearbyPillMuteBtn.style.cssText = "background:#334155;border:1px solid #64748b;color:#fff;border-radius:999px;padding:1px 7px;font-size:11px;cursor:pointer;";
			nearbyPillMuteBtn.onclick = (ev) => {
				ev.stopPropagation();
				if (nearbyPillKey) state.mutedPlayers.add(nearbyPillKey);
				renderPlayersList();
				nearbyPillEl.style.display = "none";
			};
			const volPillWrap = document.createElement("span");
			volPillWrap.style.cssText = "display:inline-flex;align-items:center;gap:4px;border-left:1px solid rgba(103,232,249,0.35);padding-left:8px;";
			nearbyPillVolIcon = document.createElement("button");
			nearbyPillVolIcon.type = "button";
			nearbyPillVolIcon.textContent = state.volume <= 0.01 ? "🔇" : (state.volume < 0.5 ? "🔉" : "🔊");
			nearbyPillVolIcon.title = "Mute / Unmute";
			nearbyPillVolIcon.style.cssText = "background:none;border:0;color:#e0f2fe;font-size:12px;cursor:pointer;padding:0;line-height:1;";
			nearbyPillVolIcon.onclick = (ev) => {
				ev.stopPropagation();
				setJamVolume(state.volume > 0.01 ? 0 : lastNonZeroVol);
			};
			nearbyPillVolSlider = document.createElement("input");
			nearbyPillVolSlider.type = "range";
			nearbyPillVolSlider.min = "0";
			nearbyPillVolSlider.max = "100";
			nearbyPillVolSlider.step = "5";
			nearbyPillVolSlider.value = String(Math.round(state.volume * 100));
			nearbyPillVolSlider.style.cssText = "width:62px;accent-color:#67e8f9;cursor:pointer;margin:0;";
			nearbyPillVolSlider.addEventListener("pointerdown", (ev) => ev.stopPropagation());
			nearbyPillVolSlider.addEventListener("mousedown", (ev) => ev.stopPropagation());
			nearbyPillVolSlider.addEventListener("click", (ev) => ev.stopPropagation());
			nearbyPillVolSlider.oninput = (ev) => {
				ev.stopPropagation();
				setJamVolume(nearbyPillVolSlider.value / 100);
			};
			volPillWrap.append(nearbyPillVolIcon, nearbyPillVolSlider);
			nearbyPillEl.append(dragHandle, nearbyPillTxt, nearbyPillJoinBtn, nearbyPillMembers, nearbyPillInstSel, volPillWrap, nearbyPillMuteBtn);
			document.body.appendChild(nearbyPillEl);
		}
		nearbyPillKey = key;
		const gs = typeof gameState !== "undefined" ? gameState : window.gameState;
		const pos = hostPos || (key === "local" ? gs?.playerContainer?.position : null);
		nearbyPillMembers.textContent = getJamSessionMembers(key, name, pos);
		if (nearbyPillInstSel && nearbyPillInstSel.value !== state.instrument) nearbyPillInstSel.value = state.instrument;
		if (nearbyPillVolSlider) nearbyPillVolSlider.value = String(Math.round(state.volume * 100));
		if (nearbyPillVolIcon) nearbyPillVolIcon.textContent = state.volume <= 0.01 ? "🔇" : (state.volume < 0.5 ? "🔉" : "🔊");
		if (key === "local") {
			nearbyPillTxt.textContent = `🎵 ${name}`;
			if (nearbyPillInstSel) nearbyPillInstSel.style.display = "";
			nearbyPillJoinBtn.classList.remove("spkmod-jam-join-cta");
			nearbyPillJoinBtn.style.display = "none";
			nearbyPillMuteBtn.style.display = "none";
		} else if (state.joinedLeaderKey === key) {
			nearbyPillTxt.textContent = `🎵 ${dir && dir !== "🎵" ? dir + " " : ""}${name} (${Math.max(1, Math.round(dist))}m)`;
			if (nearbyPillInstSel) nearbyPillInstSel.style.display = "";
			nearbyPillJoinBtn.classList.remove("spkmod-jam-join-cta");
			nearbyPillJoinBtn.style.cssText = "background:#7f1d1d;border:1px solid #f87171;color:#fff;border-radius:999px;padding:2px 9px;font-size:11px;font-weight:700;cursor:pointer;";
			nearbyPillJoinBtn.textContent = "🚪 " + tJam("jamLeave");
			nearbyPillJoinBtn.style.display = "";
			nearbyPillMuteBtn.style.display = "none";
		} else {
			nearbyPillTxt.textContent = `🎵 ${dir && dir !== "🎵" ? dir + " " : ""}${name} (${Math.max(1, Math.round(dist))}m)`;
			if (nearbyPillInstSel) nearbyPillInstSel.style.display = "none";
			if (isBlockedFromJoiningConcertHall()) {
				nearbyPillJoinBtn.classList.remove("spkmod-jam-join-cta");
				nearbyPillJoinBtn.style.display = "none";
			} else if (key && state.activeRemoteSongs.has(key)) {
				nearbyPillJoinBtn.style.cssText = "";
				nearbyPillJoinBtn.classList.add("spkmod-jam-join-cta");
				nearbyPillJoinBtn.textContent = "🎸 " + tJam("jamJoinJam");
				nearbyPillJoinBtn.style.display = "";
			} else {
				nearbyPillJoinBtn.classList.remove("spkmod-jam-join-cta");
				nearbyPillJoinBtn.style.cssText = "background:linear-gradient(135deg,#312e81,#4338ca);border:1px solid #818cf8;color:#e0e7ff;border-radius:999px;padding:2px 9px;font-size:11px;font-weight:700;cursor:pointer;";
				nearbyPillJoinBtn.textContent = "🎹 " + tJam("jamFreePlay");
				nearbyPillJoinBtn.style.display = "";
			}
			nearbyPillMuteBtn.style.display = "";
		}
		nearbyPillEl.style.display = "flex";
		if (nearbyPillTimer) clearTimeout(nearbyPillTimer);
		nearbyPillTimer = setTimeout(() => { if (nearbyPillEl) nearbyPillEl.style.display = "none"; }, 4500);
	}

	const remoteLoadSeq = new Map();
	function bumpRemoteLoadSeq(key) {
		const next = (remoteLoadSeq.get(key) || 0) + 1;
		remoteLoadSeq.set(key, next);
		return next;
	}

	function handleIncomingJam(evt) {
		if (window.spkmodMusicJamEnabled === false) return;
		if (!evt || !state.hearOthers || window.spkmodCinemaActive) return;
		if (evt.sessionId && evt.sessionId === state.sessionId) return;
		const me = getMyInfo();
		if (evt.playerId && me.playerId && String(evt.playerId).trim() === me.playerId) return;
		if (evt.username && me.username && me.username !== "Anonymous" && me.username !== "Player" && String(evt.username).trim().toLowerCase() === me.username.toLowerCase()) return;
		const key = String(evt.playerId || evt.username || "").trim();
		if (!key) return;
		if (typeof window.spkmodMarkKnownModUser === "function") {
			window.spkmodMarkKnownModUser(evt.playerId, evt.username);
		}
		if (evt.songId === "__stop__") {
			bumpRemoteLoadSeq(key);
			remoteMidiStreams.delete(key);
			const prevId = state.remoteSongByPlayer.get(key);
			if (prevId !== undefined) {
				clearInterval(prevId);
				state.remoteSongIntervals.delete(prevId);
				state.remoteSongByPlayer.delete(key);
			}
			state.activeRemoteSongs.delete(key);
			state.activeJammers.delete(key);
			if (nearbyPillKey === key && nearbyPillEl) nearbyPillEl.style.display = "none";
			window.dispatchEvent(new CustomEvent("spkmod-jam-stop", {
				detail: { isLocal: false, playerId: evt.playerId || "", username: evt.username || "" }
			}));
			if (state.joinedLeaderKey && state.joinedLeaderKey === key) {
				stopLocalSongs(false);
			}
			if (typeof updateJoinPromptBanner === "function") updateJoinPromptBanner();
			return;
		}
		const receivedAt = typeof evt._receivedAt === "number" ? evt._receivedAt : performance.now();
		const syncMatch = typeof evt.songId === "string" ? evt.songId.match(/^sync_(\d+)_(.+)$/) : null;
		const isJoinSync = !syncMatch && typeof evt.songId === "string" && evt.songId.startsWith("join_");
		const syncOffsetMs = syncMatch ? (parseInt(syncMatch[1], 10) || 0) * 1000 : 0;
		const realSongId = syncMatch ? syncMatch[2] : (isJoinSync ? evt.songId.slice(5) : evt.songId);
		if (realSongId && realSongId.startsWith("s_") && !STAGE_SPECIAL_SONGS[realSongId] && !evt._manifestRetried) {
			loadStageSongManifest().then(() => {
				if (STAGE_SPECIAL_SONGS[realSongId]) handleIncomingJam({ ...evt, _manifestRetried: true, _receivedAt: receivedAt });
			});
			return;
		}
		const spatial = getSpatialGainAndPan(evt.playerId, evt.username, !!STAGE_SPECIAL_SONGS[realSongId]);
		const isSong = !!(realSongId && (SONGS[realSongId] || TRICKCAL_MIDI_SONGS[realSongId] || STAGE_SPECIAL_SONGS[realSongId]));
		if (!isSong && spatial.gain <= 0.01) return;
		if (isSong && syncMatch) {
			const existingRemote = state.activeRemoteSongs.get(key);
			if (existingRemote && existingRemote.songId === realSongId) {
				const expectedStart = receivedAt - syncOffsetMs;
				const driftMs = Math.abs((existingRemote.startedAt || 0) - expectedStart);
				const instSync = INSTRUMENTS.some(i => i.id === evt.instrument) ? evt.instrument : "piano";
				state.activeJammers.set(key, { key, name: evt.username || "Player", playerId: evt.playerId || "", inst: instSync, lastSeen: performance.now() });
				if (driftMs > 1500 && Array.isArray(existingRemote.notes) && existingRemote.notes.length > 0) {
					playNoteSequence(existingRemote.notes, {
						isRemote: true,
						key,
						songId: realSongId,
						isJoinedMember: existingRemote.isJoinedMember,
						exactStartTime: expectedStart,
						inst: instSync,
						gain: spatial.gain * 0.85,
						pan: spatial.pan,
						worldPos: spatial.worldPos,
						playerId: evt.playerId || "",
						username: evt.username || ""
					});
					if (state.joinedLeaderKey === key && state.localSongId === realSongId) {
						playNoteSequence(existingRemote.notes, {
							isRemote: false,
							exactStartTime: expectedStart,
							broadcastNotes: false,
							isLeaderBroadcast: true,
							songId: realSongId,
							gain: 1.0,
							joinedLeaderKey: key
						});
					}
				}
				const primaryKey = getPrimaryRemoteSongKey();
				if (spatial.gain > 0.01 && (!primaryKey || primaryKey === key)) {
					showNearbyJamPill(key, evt.username || "Player", spatial.dist, spatial.dir, spatial.worldPos);
				}
				autoJoinConcertStageJam();
				return;
			}
		}
		if (isSong && isJoinSync) {
			const existingRemote = state.activeRemoteSongs.get(key);
			if (existingRemote && existingRemote.songId === realSongId && existingRemote.isJoinedMember) {
				state.activeJammers.set(key, { key, name: evt.username || "Player", playerId: evt.playerId || "", inst: INSTRUMENTS.some(i => i.id === evt.instrument) ? evt.instrument : "piano", lastSeen: performance.now() });
				return;
			}
		}
		if (isSong) {
			const isLocalHostingSong = !state.joinedLeaderKey && !!state.localSongId && state.songIntervals.size > 0;
			const isLocalJoinedSong = !!state.joinedLeaderKey && !!state.joinedSongId;
			const isStageTakeover = !isJoinSync && !syncMatch
				&& isLocalOnConcertStage() && !window.spkmodConcertStage?.isLocalPartyLeader?.()
				&& !!spatial.worldPos && !!window.spkmodConcertStage?.isOnConcertStage?.(spatial.worldPos);
			if (isStageTakeover && (isLocalHostingSong || (isLocalJoinedSong && (key !== state.joinedLeaderKey || realSongId !== state.joinedSongId)))) {
				stopLocalSongs(false, true);
			} else {
				if (isLocalHostingSong && (!isJoinSync || realSongId !== state.localSongId)) return;
				if (isLocalJoinedSong && key !== state.joinedLeaderKey && (!isJoinSync || realSongId !== state.joinedSongId)) return;
			}
		}
		if (spatial.gain > 0.01) {
			state.recentPlayers.set(key, { key, name: evt.username || "Player", playerId: evt.playerId || "", lastAt: Date.now() });
			if (state.recentPlayers.size > 16) {
				const oldest = [...state.recentPlayers.entries()].sort((a, b) => a[1].lastAt - b[1].lastAt)[0];
				if (oldest) state.recentPlayers.delete(oldest[0]);
			}
			renderPlayersList();
		}
		if (state.mutedPlayers.has(key)) return;
		const inst = INSTRUMENTS.some(i => i.id === evt.instrument) ? evt.instrument : "piano";
		state.activeJammers.set(key, { key, name: evt.username || "Player", playerId: evt.playerId || "", inst, lastSeen: performance.now() });
		const primaryKey = getPrimaryRemoteSongKey();
		if (!isJoinSync && spatial.gain > 0.01 && (!primaryKey || primaryKey === key)) {
			showNearbyJamPill(key, evt.username || "Player", spatial.dist, spatial.dir, spatial.worldPos);
		}
		const resolveJoinStart = (sId) => {
			if (syncMatch) return receivedAt - syncOffsetMs;
			if (!isJoinSync) return receivedAt;
			if (state.localSongId === sId && state.localSongStartTime > 0) {
				return state.localSongStartTime;
			}
			for (const [, s] of state.activeRemoteSongs.entries()) {
				if (!s.isJoinedMember && s.songId === sId && s.startedAt > 0) return s.startedAt;
			}
			for (const [, s] of state.activeRemoteSongs.entries()) {
				if (s.songId === sId && s.startedAt > 0) return s.startedAt;
			}
			return receivedAt;
		};

		if (realSongId && SONGS[realSongId]) {
			bumpRemoteLoadSeq(key);
			if (!isJoinSync && spatial.worldPos && window.spkmodConcertStage?.isOnConcertStage?.(spatial.worldPos)) {
				pruneMismatchedStageJoinedStreams(realSongId, key, !syncMatch);
			}
			const sharedStart = resolveJoinStart(realSongId);
			playNoteSequence(SONGS[realSongId].notes, {
				isRemote: true,
				key,
				songId: realSongId,
				isJoinedMember: isJoinSync,
				exactStartTime: sharedStart,
				inst,
				gain: spatial.gain * 0.85,
				pan: spatial.pan,
				worldPos: spatial.worldPos,
				playerId: evt.playerId || "",
				username: evt.username || ""
			});
			const postPrimaryKey = getPrimaryRemoteSongKey();
			if (!isJoinSync && spatial.gain > 0.01 && (!postPrimaryKey || postPrimaryKey === key)) {
				showNearbyJamPill(key, evt.username || "Player", spatial.dist, spatial.dir, spatial.worldPos);
			}
			if (!isJoinSync && state.joinedLeaderKey && state.joinedLeaderKey === key) {
				playNoteSequence(SONGS[realSongId].notes, {
					isRemote: false,
					exactStartTime: sharedStart,
					broadcastNotes: false,
					isLeaderBroadcast: true,
					songId: realSongId,
					gain: 1.0,
					joinedLeaderKey: key
				});
				broadcastSong("join_" + realSongId);
			} else if (!isJoinSync) {
				autoJoinConcertStageJam();
			}
			if (typeof updateJoinPromptBanner === "function") updateJoinPromptBanner();
			return;
		}
		if (realSongId && (TRICKCAL_MIDI_SONGS[realSongId] || STAGE_SPECIAL_SONGS[realSongId])) {
			const mySeq = bumpRemoteLoadSeq(key);
			loadTrickcalSong(realSongId).then((notes) => {
				if (remoteLoadSeq.get(key) !== mySeq) return;
				if (!notes.length || !state.hearOthers || window.spkmodCinemaActive || state.mutedPlayers.has(key)) return;
				if (!isJoinSync && spatial.worldPos && window.spkmodConcertStage?.isOnConcertStage?.(spatial.worldPos)) {
					pruneMismatchedStageJoinedStreams(realSongId, key, !syncMatch);
				}
				const sharedStart = resolveJoinStart(realSongId);
				playNoteSequence(notes, {
					isRemote: true,
					key,
					songId: realSongId,
					isJoinedMember: isJoinSync,
					exactStartTime: sharedStart,
					inst,
					gain: spatial.gain * 0.85,
					pan: spatial.pan,
					worldPos: spatial.worldPos,
					playerId: evt.playerId || "",
					username: evt.username || ""
				});
				const postPrimaryKey = getPrimaryRemoteSongKey();
				if (!isJoinSync && spatial.gain > 0.01 && (!postPrimaryKey || postPrimaryKey === key)) {
					showNearbyJamPill(key, evt.username || "Player", spatial.dist, spatial.dir, spatial.worldPos);
				}
				if (!isJoinSync && state.joinedLeaderKey && state.joinedLeaderKey === key) {
					playNoteSequence(notes, {
						isRemote: false,
						exactStartTime: sharedStart,
						broadcastNotes: false,
						isLeaderBroadcast: true,
						songId: realSongId,
						gain: 1.0,
						joinedLeaderKey: key
					});
					broadcastSong("join_" + realSongId);
				} else if (!isJoinSync) {
					autoJoinConcertStageJam();
				}
				if (typeof updateJoinPromptBanner === "function") updateJoinPromptBanner();
			});
			return;
		}
		if (Array.isArray(evt.notes)) {
			state.activeRemoteLivePlayers.set(key, { playerId: evt.playerId || "", name: evt.username || "Player", lastAt: Date.now() });
			const isLocalHosting = !state.joinedLeaderKey && state.songIntervals.size > 0;
			const primaryKey = getPrimaryRemoteSongKey();
			const allowLiveAudio = !isLocalHosting && !document.hidden && state.volume > 0 && spatial.gain > 0.005 && (!primaryKey || primaryKey === key);
			if (allowLiveAudio) {
				const hasStreamClock = typeof evt.streamId === "string" && evt.streamId.length > 0 && Number.isFinite(Number(evt.baseMs));
				if (hasStreamClock) {
					const baseMs = Number(evt.baseMs);
					const JITTER_BUF_MS = 220;
					const nowPerf = performance.now();
					let entry = remoteMidiStreams.get(key);
					if (!entry || entry.streamId !== evt.streamId || nowPerf - entry.lastAt > 8000) {
						entry = { streamId: evt.streamId, anchor: receivedAt + JITTER_BUF_MS - baseMs, lastAt: nowPerf };
						remoteMidiStreams.set(key, entry);
					} else {
						const expectedAt = entry.anchor + baseMs;
						if (receivedAt - expectedAt > 450 || expectedAt - receivedAt > 750) {
							entry.anchor = receivedAt + JITTER_BUF_MS - baseMs;
						}
						entry.lastAt = nowPerf;
					}
					for (const n of evt.notes) {
						if (!Array.isArray(n)) continue;
						const midi = n[0], off = n[1] || 0, dur = n[2] || 320;
						const delay = (entry.anchor + baseMs + off) - performance.now();
						if (delay < -150) continue;
						playSynthNote(midi, dur, inst, spatial.gain, spatial.pan, Math.max(0, Math.round(delay)));
					}
				} else {
					for (const n of evt.notes) {
						if (!Array.isArray(n)) continue;
						const midi = n[0], off = n[1] || 0, dur = n[2] || 320;
						playSynthNote(midi, dur, inst, spatial.gain, spatial.pan, off);
					}
				}
			}
			if (spatial.worldPos) {
				spawnFloatingNote(spatial.worldPos, "#67e8f9");
				window.dispatchEvent(new CustomEvent("spkmod-jam-activity", {
					detail: { isLocal: false, playerId: evt.playerId || "", username: evt.username || "", worldPos: spatial.worldPos, instrument: inst }
				}));
			}
			if (!isLocalHosting && spatial.gain > 0.01 && (!primaryKey || primaryKey === key)) {
				showNearbyJamPill(key, evt.username || "Player", spatial.dist, spatial.dir, spatial.worldPos);
			}
		}
	}

	function closeSse() {
		if (state.sse) {
			try { state.sse.close(); } catch (_) {}
			state.sse = null;
			state.sseRoom = null;
		}
	}

	function syncSse() {
		if (window.spkmodMusicJamEnabled === false && window.spkmodSocialFxEnabled === false && window.spkmodPropsSystemEnabled === false) {
			closeSse();
			return;
		}
		const wantSpectate = lsGet("spkmod-social-spectate", "true") !== "false";
		if ((!state.hearOthers && !wantSpectate) || typeof EventSource !== "function") {
			closeSse();
			return;
		}
		const gs = typeof gameState !== "undefined" ? gameState : window.gameState;
		if (!gs || !gs.zoneId) {
			closeSse();
			return;
		}
		const info = getMyInfo();
		const room = `${info.channel}:${info.zone}:${info.username || ""}:${info.playerId || ""}`;
		if (state.sse && state.sseRoom === room) return;
		if (Date.now() < state.sseBackoffUntil) return;
		closeSse();
		const baseUrl = typeof SPKMOD_SERVER_URL === "string" ? SPKMOD_SERVER_URL : "";
		if (!baseUrl) return;
		try {
			const es = new EventSource(`${baseUrl}/api/jam/stream?channel=${info.channel}&zone=${info.zone}&username=${encodeURIComponent(info.username || "")}&playerId=${encodeURIComponent(info.playerId || "")}`);
			state.sse = es;
			state.sseRoom = room;
			es.addEventListener("hello", (e) => {
				state.sseRetries = 0;
				state.sseBackoffUntil = 0;
				window.spkmodHideSyncBlockedBanner?.();
				try {
					const d = JSON.parse(e.data || "{}");
					state.listeners = Math.max(1, parseInt(d.listeners, 10) || 1);
					if (listenerBadge) listenerBadge.textContent = `👥 ${state.listeners}`;
					window.dispatchEvent(new CustomEvent("spkmod-jam-hello", { detail: d }));
					if (Array.isArray(d.songs) && d.songs.length > 0) {
						setTimeout(() => {
							for (const s of d.songs) {
								if (!s || !s.songId) continue;
								handleIncomingJam({ ...s, songId: `sync_${Math.max(0, parseInt(s.offsetSec, 10) || 0)}_${s.songId}` });
							}
						}, 250);
					}
				} catch (_) {}
			});
			es.addEventListener("presence", (e) => {
				try {
					const d = JSON.parse(e.data || "{}");
					if (Number.isFinite(parseInt(d.listeners, 10))) {
						state.listeners = Math.max(1, parseInt(d.listeners, 10) || 1);
						if (listenerBadge) listenerBadge.textContent = `👥 ${state.listeners}`;
					}
					if (d.action === "join" && typeof window.spkmodMarkKnownModUser === "function") {
						window.spkmodMarkKnownModUser(d.playerId, d.username);
					}
					window.dispatchEvent(new CustomEvent("spkmod-jam-presence", { detail: d }));
				} catch (_) {}
			});
			es.addEventListener("jam", (e) => {
				try { handleIncomingJam(JSON.parse(e.data || "{}")); } catch (_) {}
			});
			es.addEventListener("social", (e) => {
				try {
					const d = JSON.parse(e.data || "{}");
					window.dispatchEvent(new CustomEvent("spkmod-social-event", { detail: d }));
				} catch (_) {}
			});
			es.onerror = () => {
				if (state.sse === es && es.readyState === EventSource.CLOSED) {
					state.sse = null;
					state.sseRoom = null;
					const delay = Math.min(60000, 3000 * Math.pow(2, state.sseRetries)) + Math.floor(Math.random() * 1500);
					state.sseRetries = Math.min(8, state.sseRetries + 1);
					state.sseBackoffUntil = Date.now() + delay;
					if (state.sseRetries >= 2 && (typeof navigator === "undefined" || navigator.onLine !== false)) {
						window.spkmodShowSyncBlockedBanner?.({ status: "403/Blocked (SSE)", cfRay: "", endpoint: "/api/jam/stream" });
					}
				}
			};
		} catch (_) {}
	}

	window.addEventListener("pagehide", closeSse);

	setInterval(() => {
		if (typeof document !== "undefined" && document.hidden) return;
		syncSse();
		autoJoinConcertStageJam();
		const now = Date.now();
		let pruned = false;
		for (const [k, v] of state.recentPlayers) {
			if (now - v.lastAt > 120000) {
				state.recentPlayers.delete(k);
				pruned = true;
			}
		}
		const nowPerf = performance.now();
		for (const [k, entry] of remoteMidiStreams) {
			if (!entry || nowPerf - entry.lastAt > 15000) remoteMidiStreams.delete(k);
		}
		if (pruned) renderPlayersList();
	}, 2000);

	// --- Styles & Modal UI ---
	if (!document.getElementById("spkmod-jam-style")) {
		const st = document.createElement("style");
		st.id = "spkmod-jam-style";
		st.textContent = `
			#spkmod-jam-modal {
				position: fixed;
				top: 18%;
				left: 50%;
				width: 640px;
				max-width: 96vw;
				color: #f8fafc;
				background: rgba(18, 22, 34, 0.96);
				border: 2px solid #f494d4;
				border-radius: 12px;
				padding: 10px 12px 12px;
				box-sizing: border-box;
				box-shadow: 0 12px 32px rgba(0,0,0,0.75);
				display: flex;
				flex-direction: column;
				gap: 8px;
				user-select: none;
				font-family: inherit;
				resize: both;
				overflow: auto;
				min-width: 420px;
				min-height: 300px;
				max-height: 90vh;
			}
			#spkmod-jam-modal.hidden { display: none !important; }
			#spkmod-jam-modal.spkmod-jam-big-keys { width: min(94vw, 960px); }
			#spkmod-rhythm-modal {
				position: fixed;
				top: 7vh;
				left: 50%;
				transform: translateX(-50%);
				width: 640px;
				max-width: 96vw;
				height: min(86vh, 760px);
				color: #f8fafc;
				background: rgba(18, 22, 34, 0.97);
				border: 2px solid #f472b6;
				border-radius: 12px;
				padding: 8px;
				box-sizing: border-box;
				box-shadow: 0 14px 36px rgba(0,0,0,0.8);
				display: grid;
				grid-template-columns: 210px 1fr;
				grid-template-rows: auto 1fr;
				gap: 8px;
				user-select: none;
				font-family: inherit;
				z-index: 2147483585;
				overflow: hidden;
			}
			#spkmod-rhythm-modal.hidden { display: none !important; }
			#spkmod-rhythm-modal .spkmod-rhythm-topbar {
				grid-column: 1 / -1;
				grid-row: 1;
				display: flex;
				align-items: center;
				justify-content: space-between;
				gap: 8px;
				cursor: move;
				padding-bottom: 4px;
				border-bottom: 1px solid rgba(244,114,182,0.3);
			}
			#spkmod-rhythm-modal .spkmod-jam-rhythm-side {
				grid-column: 1;
				grid-row: 2;
				display: flex;
				flex-direction: column;
				gap: 6px;
				min-height: 0;
				overflow-y: auto;
			}
			#spkmod-rhythm-modal .spkmod-jam-rhythm-lane {
				grid-column: 2;
				grid-row: 2;
				display: flex;
				flex-direction: column;
				gap: 6px;
				min-height: 0;
				height: 100%;
				background: #0b1020;
				border: 1.5px solid #f472b6;
				border-radius: 8px;
				padding: 6px;
				box-sizing: border-box;
			}
			#spkmod-jam-modal.spkmod-jam-joined { border-color: #38bdf8; box-shadow: 0 12px 32px rgba(0,0,0,0.75), 0 0 18px rgba(56,189,248,0.28); }
			@keyframes spkmodJamJoinPulse {
				0%, 100% { box-shadow: 0 0 10px rgba(16,185,129,0.55), 0 0 0 0 rgba(52,211,153,0.45); }
				50% { box-shadow: 0 0 18px rgba(6,182,212,0.85), 0 0 0 4px rgba(52,211,153,0); }
			}
			.spkmod-jam-join-cta {
				background: linear-gradient(135deg, #10b981, #06b6d4) !important;
				border: 1.5px solid #a7f3d0 !important;
				color: #ffffff !important;
				text-shadow: 0 1px 2px rgba(0,0,0,0.45);
				font-size: 12.5px !important;
				font-weight: 900 !important;
				padding: 4px 14px !important;
				border-radius: 999px;
				cursor: pointer;
				animation: spkmodJamJoinPulse 1.6s ease-in-out infinite;
				transition: transform 0.1s, filter 0.1s;
			}
			.spkmod-jam-join-cta:hover {
				filter: brightness(1.12);
				transform: scale(1.04);
			}
			.spkmod-jam-head { display: flex; align-items: center; justify-content: space-between; cursor: move; gap: 8px; }
			.spkmod-jam-title { font-weight: 800; font-size: 13px; color: #fbcfe8; display: inline-flex; align-items: center; gap: 6px; }
			.spkmod-jam-badge { background: rgba(244,148,212,0.2); border: 1px solid rgba(244,148,212,0.45); color: #fce7f3; border-radius: 999px; font-size: 10px; padding: 1px 7px; font-weight: 700; }
			.spkmod-jam-controls { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; font-size: 11px; }
			.spkmod-jam-ctrl { background: #262b3d; border: 1px solid #475569; color: #e2e8f0; border-radius: 6px; padding: 2px 6px; font-size: 11px; cursor: pointer; height: 24px; box-sizing: border-box; display: inline-flex; align-items: center; gap: 4px; }
			.spkmod-jam-ctrl.active { background: rgba(244,148,212,0.28); border-color: #f494d4; color: #fff; }
			.spkmod-jam-piano { position: relative; display: flex; flex: 0 0 auto; height: 156px; width: 100%; background: #0f172a; border-radius: 8px; padding: 4px; box-sizing: border-box; overflow: hidden; border: 1px solid #334155; touch-action: none; }
			#spkmod-jam-modal.spkmod-jam-big-keys .spkmod-jam-piano { height: 236px; }
			.spkmod-jam-white { flex: 1 1 0; height: 100%; background: linear-gradient(180deg, #ffffff 0%, #e2e8f0 100%); border: 1px solid #94a3b8; border-radius: 0 0 5px 5px; position: relative; cursor: pointer; display: flex; flex-direction: column; justify-content: flex-end; align-items: center; gap: 2px; padding-bottom: 6px; box-sizing: border-box; color: #475569; font-size: 11px; font-weight: 700; transition: background 0.06s; }
			.spkmod-jam-white:hover { background: linear-gradient(180deg, #ffffff 0%, #f1f5f9 100%); }
			.spkmod-jam-white.spkmod-jam-key-active, .spkmod-jam-white:active { background: linear-gradient(180deg, #fbcfe8 0%, #f472b6 100%); color: #1e1b24; }
			.spkmod-jam-big-keys .spkmod-jam-white { font-size: 13px; padding-bottom: 8px; }
			.spkmod-jam-black { position: absolute; top: 4px; width: 4.8%; height: 62%; background: linear-gradient(180deg, #334155 0%, #0f172a 100%); border: 1px solid #020617; border-radius: 0 0 4px 4px; z-index: 2; cursor: pointer; transform: translateX(-50%); display: flex; flex-direction: column; align-items: center; justify-content: flex-end; gap: 1px; padding-bottom: 5px; color: #cbd5e1; font-size: 9.5px; font-weight: 700; box-sizing: border-box; box-shadow: 0 3px 6px rgba(0,0,0,0.45); transition: background 0.06s; }
			.spkmod-jam-black.spkmod-jam-key-active, .spkmod-jam-black:active { background: linear-gradient(180deg, #f472b6 0%, #be185d 100%); color: #fff; }
			.spkmod-jam-big-keys .spkmod-jam-black { width: 5.0%; height: 63%; font-size: 11px; padding-bottom: 7px; }
			.spkmod-jam-key-note { font-size: 8.5px; font-weight: 600; opacity: 0.62; line-height: 1; pointer-events: none; }
			.spkmod-jam-black .spkmod-jam-key-note { font-size: 7.5px; opacity: 0.72; }
			.spkmod-jam-big-keys .spkmod-jam-key-note { font-size: 10.5px; opacity: 0.75; }
			.spkmod-jam-big-keys .spkmod-jam-black .spkmod-jam-key-note { font-size: 9px; }
			.spkmod-jam-key-kbd { line-height: 1; pointer-events: none; }
			.spkmod-jam-songs { display: flex; flex-wrap: wrap; align-items: center; gap: 5px; font-size: 11px; }
			.spkmod-jam-library { display: flex; flex-direction: column; align-items: stretch; gap: 6px; background: rgba(11, 16, 32, 0.72); border: 1px solid #334155; border-radius: 8px; padding: 6px; flex: 1 1 auto; min-height: 0; }
			.spkmod-jam-lib-head { display: flex; flex-wrap: wrap; align-items: center; gap: 4px; }
			.spkmod-jam-tabs { display: inline-flex; flex-wrap: wrap; align-items: center; gap: 4px; }
			.spkmod-jam-tab { background: #1e293b; border: 1px solid #334155; color: #cbd5e1; border-radius: 6px; padding: 2px 8px; font-size: 11px; font-weight: 700; cursor: pointer; height: 24px; box-sizing: border-box; display: inline-flex; align-items: center; gap: 4px; white-space: nowrap; transition: background 0.1s, border-color 0.1s, color 0.1s; }
			.spkmod-jam-tab:hover { background: #263248; color: #f8fafc; }
			.spkmod-jam-tab.active[data-tab="trickcal"] { background: rgba(244,114,182,0.22); border-color: #f472b6; color: #fce7f3; }
			.spkmod-jam-tab.active[data-tab="musicbox"] { background: rgba(56,189,248,0.22); border-color: #38bdf8; color: #e0f2fe; }
			.spkmod-jam-tab.active[data-tab="stage"] { background: rgba(250,204,21,0.22); border-color: #fde047; color: #fef9c3; }
			.spkmod-jam-search { flex: 1 1 96px; min-width: 84px; height: 24px; background: #0f172a; border: 1px solid #475569; border-radius: 6px; color: #f8fafc; font-size: 11px; padding: 0 7px; outline: none; box-sizing: border-box; }
			.spkmod-jam-search:focus { border-color: #f494d4; }
			.spkmod-jam-search::placeholder { color: #64748b; }
			.spkmod-jam-lib-actions { display: inline-flex; align-items: center; gap: 4px; margin-left: auto; }
			.spkmod-jam-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 5px; flex: 1 1 110px; min-height: 92px; max-height: none; overflow-y: auto; padding-right: 2px; align-content: start; }
			.spkmod-jam-grid::-webkit-scrollbar { width: 6px; }
			.spkmod-jam-grid::-webkit-scrollbar-track { background: rgba(15,23,42,0.45); border-radius: 3px; }
			.spkmod-jam-grid::-webkit-scrollbar-thumb { background: rgba(148,163,184,0.35); border-radius: 3px; }
			.spkmod-jam-grid::-webkit-scrollbar-thumb:hover { background: rgba(244,148,212,0.55); }
			.spkmod-jam-song-btn { display: flex; align-items: center; gap: 5px; background: #1e263b; border: 1px solid #3b4761; color: #e2e8f0; border-radius: 6px; padding: 0 7px; height: 28px; font-size: 11px; font-weight: 600; cursor: pointer; text-align: left; box-sizing: border-box; min-width: 0; transition: background 0.1s, border-color 0.1s, color 0.1s; }
			.spkmod-jam-song-title { flex: 1 1 auto; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
			.spkmod-jam-song-fav { flex: 0 0 auto; font-size: 11px; line-height: 1; opacity: 0.42; cursor: pointer; padding: 2px; border-radius: 4px; }
			.spkmod-jam-song-fav:hover { opacity: 0.9; background: rgba(255,255,255,0.08); }
			.spkmod-jam-song-fav.is-fav { color: #fde047; opacity: 1; }
			@keyframes spkmodJamLoadPulse { 0%, 100% { opacity: 1; border-color: #f472b6; } 50% { opacity: 0.6; border-color: #67e8f9; } }
			.spkmod-jam-song-btn.is-loading { animation: spkmodJamLoadPulse 0.9s ease-in-out infinite; }
			.spkmod-jam-now-playing { display: none; align-items: center; justify-content: space-between; gap: 8px; padding: 4px 8px; border-radius: 6px; background: rgba(244,114,182,0.14); border: 1px solid rgba(244,114,182,0.45); font-size: 11px; font-weight: 700; color: #fce7f3; }
			.spkmod-jam-now-playing-txt { flex: 1 1 auto; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
			.spkmod-jam-song-btn:hover { background: #293552; border-color: #64748b; color: #ffffff; }
			.spkmod-jam-song-btn.is-trickcal { border-color: rgba(244,148,212,0.42); }
			.spkmod-jam-song-btn.is-trickcal:hover { border-color: #f472b6; background: rgba(244,114,182,0.16); }
			.spkmod-jam-song-btn.is-stage { border-color: rgba(253,224,71,0.38); }
			.spkmod-jam-song-btn.is-stage:hover { border-color: #fde047; background: rgba(250,204,21,0.14); }
			.spkmod-jam-song-btn.is-playing { background: linear-gradient(135deg, rgba(14,116,144,0.55), rgba(190,24,93,0.55)) !important; border-color: #67e8f9 !important; color: #ffffff !important; box-shadow: 0 0 8px rgba(103,232,249,0.35); }
			.spkmod-jam-grid-empty { grid-column: 1 / -1; color: #64748b; font-size: 11px; text-align: center; padding: 14px 6px; }
			.spkmod-jam-players { display: flex; flex-wrap: wrap; align-items: center; gap: 5px; font-size: 10.5px; color: #94a3b8; min-height: 20px; }
			.spkmod-jam-player-pill { background: #1e293b; border: 1px solid #334155; color: #e2e8f0; border-radius: 999px; padding: 2px 8px; font-size: 10px; cursor: pointer; display: inline-flex; align-items: center; gap: 4px; }
			.spkmod-jam-player-pill.muted { opacity: 0.55; border-color: #ef4444; color: #fca5a5; text-decoration: line-through; }
		`;
		document.head.appendChild(st);
	}

	const modal = document.createElement("div");
	modal.id = "spkmod-jam-modal";
	modal.className = "hidden";
	modal.addEventListener("wheel", e => e.stopPropagation(), { passive: true });

	const head = document.createElement("div");
	head.className = "spkmod-jam-head";
	const titleWrap = document.createElement("div");
	titleWrap.className = "spkmod-jam-title";
	const titleEl = document.createElement("span");
	titleEl.textContent = "🎹 " + tJam("jamTitle");
	const listenerBadge = document.createElement("span");
	listenerBadge.className = "spkmod-jam-badge";
	listenerBadge.textContent = "👥 0";
	titleWrap.append(titleEl, listenerBadge);
	const headToolsWrap = document.createElement("div");
	headToolsWrap.style.cssText = "display:none;align-items:center;gap:4px;margin-left:auto;margin-right:6px;";
	let modalMinimized = false;
	const modalBody = document.createElement("div");
	modalBody.className = "spkmod-jam-body";
	modalBody.style.cssText = "display:flex;flex-direction:column;gap:8px;flex:1 1 auto;min-height:0;";
	const minBtn = document.createElement("button");
	minBtn.type = "button";
	minBtn.className = "spkmod-jam-ctrl";
	minBtn.textContent = "—";
	minBtn.title = typeof tCustom === "function" ? tCustom("jamMinimizeTip", "Minimize") : "Minimize";
	const setModalMinimized = (min) => {
		modalMinimized = !!min;
		modalBody.style.display = modalMinimized ? "none" : "flex";
		minBtn.textContent = modalMinimized ? "▢" : "—";
		minBtn.title = modalMinimized
			? (typeof tCustom === "function" ? tCustom("jamRestoreTip", "Restore") : "Restore")
			: (typeof tCustom === "function" ? tCustom("jamMinimizeTip", "Minimize") : "Minimize");
	};
	minBtn.onclick = (e) => { e.stopPropagation(); setModalMinimized(!modalMinimized); };
	const closeBtn = document.createElement("button");
	closeBtn.type = "button";
	closeBtn.className = "spkmod-jam-ctrl";
	closeBtn.textContent = "✕";
	closeBtn.onclick = (e) => { e.stopPropagation(); toggleModal(false); };
	head.append(titleWrap, headToolsWrap, minBtn, closeBtn);

	const controls = document.createElement("div");
	controls.className = "spkmod-jam-controls";
	const instSel = document.createElement("select");
	instSel.className = "spkmod-jam-ctrl";
	for (const inst of INSTRUMENTS) {
		const opt = document.createElement("option");
		opt.value = inst.id;
		opt.textContent = getInstrumentLabel(inst.id);
		instSel.appendChild(opt);
	}
	instSel.value = state.instrument;
	function setInstrument(instId) {
		if (!INSTRUMENTS.some(i => i.id === instId)) return;
		state.instrument = instId;
		lsSet("spkmod-jam-inst", state.instrument);
		if (instSel.value !== state.instrument) instSel.value = state.instrument;
		if (typeof rhythmInstSel !== "undefined" && rhythmInstSel && rhythmInstSel.value !== state.instrument) rhythmInstSel.value = state.instrument;
		if (nearbyPillInstSel && nearbyPillInstSel.value !== state.instrument) nearbyPillInstSel.value = state.instrument;
		if (typeof syncJoinedInstButtons === "function") syncJoinedInstButtons();
		if (state.songIntervals.size > 0) {
			const gs = typeof gameState !== "undefined" ? gameState : window.gameState;
			if (gs?.playerContainer?.position) {
				window.dispatchEvent(new CustomEvent("spkmod-jam-activity", {
					detail: { isLocal: true, playerId: gs.myPlayerId || "", username: gs.myPlayerName || "", worldPos: gs.playerContainer.position, instrument: state.instrument, isJoined: !!state.joinedLeaderKey }
				}));
			}
		}
		if (state.joinedLeaderKey && state.joinedSongId) {
			broadcastSong("join_" + state.joinedSongId);
		}
	}
	instSel.onchange = (e) => {
		e.stopPropagation();
		setInstrument(instSel.value);
	};

	const octWrap = document.createElement("span");
	octWrap.className = "spkmod-jam-ctrl spkmod-jam-piano-only";
	const octMinus = document.createElement("button");
	octMinus.type = "button";
	octMinus.textContent = "−";
	octMinus.style.cssText = "background:none;border:none;color:#fff;cursor:pointer;font-weight:bold;padding:0 3px;";
	const octLabel = document.createElement("span");
	const updateOctLabel = () => { octLabel.textContent = `${tJam("jamOctave")}: ${state.octaveShift >= 0 ? "+" : ""}${state.octaveShift}`; };
	updateOctLabel();
	const octPlus = document.createElement("button");
	octPlus.type = "button";
	octPlus.textContent = "+";
	octPlus.style.cssText = "background:none;border:none;color:#fff;cursor:pointer;font-weight:bold;padding:0 3px;";
	octMinus.onclick = (e) => { e.stopPropagation(); state.octaveShift = Math.max(-1, state.octaveShift - 1); lsSet("spkmod-jam-octave", String(state.octaveShift)); updateOctLabel(); buildKeys(); };
	octPlus.onclick = (e) => { e.stopPropagation(); state.octaveShift = Math.min(1, state.octaveShift + 1); lsSet("spkmod-jam-octave", String(state.octaveShift)); updateOctLabel(); buildKeys(); };
	octWrap.append(octMinus, octLabel, octPlus);

	const volWrap = document.createElement("label");
	volWrap.className = "spkmod-jam-ctrl";
	const volIcon = document.createElement("span");
	volIcon.textContent = "🔊";
	const volSlider = document.createElement("input");
	volSlider.type = "range";
	volSlider.min = "0"; volSlider.max = "100"; volSlider.step = "5";
	volSlider.value = String(Math.round(state.volume * 100));
	volSlider.style.width = "64px";
	volSlider.oninput = () => { setJamVolume(volSlider.value / 100); };
	volWrap.append(volIcon, volSlider);

	const keysBtn = document.createElement("button");
	keysBtn.type = "button";
	const updateKeysBtn = () => {
		keysBtn.className = "spkmod-jam-ctrl spkmod-jam-piano-only" + (state.pcKeysEnabled ? " active" : "");
		keysBtn.textContent = "⌨️ " + (state.pcKeysEnabled ? tJam("jamKeysOn") : tJam("jamKeysOff"));
	};
	updateKeysBtn();
	keysBtn.onclick = (e) => { e.stopPropagation(); state.pcKeysEnabled = !state.pcKeysEnabled; updateKeysBtn(); };

	const bigKeysBtn = document.createElement("button");
	bigKeysBtn.type = "button";
	const updateBigKeysBtn = () => {
		bigKeysBtn.className = "spkmod-jam-ctrl spkmod-jam-piano-only" + (state.bigKeys ? " active" : "");
		bigKeysBtn.textContent = "🔍 " + (typeof tCustom === "function" ? tCustom("jamBigKeys", "Big Keys") : "Big Keys");
		bigKeysBtn.title = typeof tCustom === "function" ? tCustom("jamBigKeysTip", "Toggle larger piano keys for easier manual playing") : "Toggle larger piano keys for easier manual playing";
		const inConcertArea = isLocalOnConcertStage() || isBlockedByConcertHall();
		modal.classList.toggle("spkmod-jam-big-keys", !!state.bigKeys && !inConcertArea);
	};
	updateBigKeysBtn();
	bigKeysBtn.onclick = (e) => {
		e.stopPropagation();
		state.bigKeys = !state.bigKeys;
		lsSet("spkmod-jam-big-keys", state.bigKeys ? "true" : "false");
		modal.style.width = "";
		updateBigKeysBtn();
		const targetW = state.bigKeys ? Math.min(window.innerWidth * 0.94, 960) : Math.min(window.innerWidth * 0.96, 640);
		const curLeft = parseFloat(modal.style.left);
		if (Number.isFinite(curLeft) && curLeft + targetW > window.innerWidth - 12) {
			modal.style.left = Math.max(12, Math.round((window.innerWidth - targetW) / 2)) + "px";
		}
	};

	const syncWrap = document.createElement("label");
	syncWrap.className = "spkmod-jam-ctrl spkmod-jam-piano-only";
	const syncChk = document.createElement("input");
	syncChk.type = "checkbox";
	syncChk.checked = state.hearOthers;
	syncChk.onchange = () => {
		state.hearOthers = !!syncChk.checked;
		lsSet("spkmod-jam-hear", state.hearOthers ? "true" : "false");
		syncSse();
	};
	const syncLabel = document.createElement("span");
	syncLabel.textContent = tJam("jamLiveSync");
	syncWrap.append(syncChk, syncLabel);

	const rhythmToggleBtn = document.createElement("button");
	rhythmToggleBtn.type = "button";
	rhythmToggleBtn.className = "spkmod-jam-ctrl";
	rhythmToggleBtn.textContent = "🎮 " + tJam("jamRhythm");

	const tJamFmt = (k, fb, ...args) => {
		const raw = typeof tCustom === "function" ? tCustom(k, fb) : fb;
		return args.reduce((acc, v, i) => acc.replace(`{${i}}`, String(v)), raw);
	};
	const roleSel = document.createElement("select");
	roleSel.className = "spkmod-jam-ctrl";
	const ROLE_OPTS = [["all", "jamRoleAll", "🎼 All Parts"], ["lead", "jamRoleLead", "🎵 Lead (High)"], ["chords", "jamRoleChords", "🎹 Chords (Mid)"], ["bass", "jamRoleBass", "🔊 Bass (Low)"]];
	for (const [rv, rk, rfb] of ROLE_OPTS) {
		const o = document.createElement("option");
		o.value = rv; o.textContent = tJamFmt(rk, rfb);
		roleSel.appendChild(o);
	}
	roleSel.title = tJamFmt("jamRoleTip", "Band Part Splitter (splits MIDI notes by pitch range for group jams)");
	roleSel.value = state.bandRole || "all";
	roleSel.onchange = (e) => {
		e.stopPropagation();
		state.bandRole = roleSel.value;
		lsSet("spkmod-jam-role", state.bandRole);
	};

	controls.append(instSel, roleSel, octWrap, volWrap, keysBtn, bigKeysBtn, syncWrap, rhythmToggleBtn);

	// --- Piano Rhythm Minigame Panel (4K & 5K + Rankings) ---
	const RHYTHM_MODES = {
		4: { keys: ["D", "F", "J", "K"], codes: { KeyD: 0, KeyF: 1, KeyJ: 2, KeyK: 3 }, colors: ["#f472b6", "#22d3ee", "#fbbf24", "#c084fc"] },
		5: { keys: ["S", "E", "J", "I", "L"], codes: { KeyS: 0, KeyE: 1, KeyJ: 2, KeyI: 3, KeyL: 4 }, colors: ["#f472b6", "#22d3ee", "#4ade80", "#fbbf24", "#c084fc"] }
	};
	const RHYTHM_DIFFS = {
		easy: { label: "Easy", minGlobalGap: 300, jackGap: 420, maxChord: 1, hitWin: 230, perfWin: 95, mult: 1.0 },
		normal: { label: "Normal", minGlobalGap: 145, jackGap: 320, maxChord: 1, hitWin: 190, perfWin: 75, mult: 1.25 },
		hard: { label: "Hard", minGlobalGap: 90, jackGap: 260, maxChord: 2, hitWin: 155, perfWin: 60, mult: 1.5 },
		extreme: { label: "Extreme", minGlobalGap: 65, jackGap: 195, maxChord: 2, hitWin: 125, perfWin: 45, mult: 2.0 }
	};
	const initialDiff = lsGet("spkmod-jam-rhythm-diff", "normal");
	const rhythmState = {
		open: false,
		playing: false,
		ranksOpen: false,
		keyMode: lsGet("spkmod-jam-rhythm-keys", "4") === "5" ? 5 : 4,
		diff: RHYTHM_DIFFS[initialDiff] ? initialDiff : "normal",
		speed: Math.max(0.5, Math.min(2.0, parseFloat(lsGet("spkmod-jam-rhythm-speed", "1.0")) || 1.0)),
		rafId: null,
		startTime: 0,
		chart: [],
		bgNotes: [],
		bgIndex: 0,
		score: 0,
		combo: 0,
		maxCombo: 0,
		hits: 0,
		perfects: 0,
		greats: 0,
		goods: 0,
		misses: 0,
		lastJudge: "",
		lastJudgeAt: 0,
		lastJudgeColor: "#fff",
		lastDeltaMs: null,
		offsetMs: Math.max(-100, Math.min(100, parseInt(lsGet("spkmod-jam-rhythm-offset", "0"), 10) || 0)),
		laneFlash: [0, 0, 0, 0, 0],
		token: 0
	};
	let rhythmGrades = {};
	try { const rg = JSON.parse(lsGet("spkmod-jam-rhythm-grades", "{}") || "{}"); if (rg && typeof rg === "object") rhythmGrades = rg; } catch (_) {}
	const gradeRank = { S: 4, A: 3, B: 2, C: 1 };
	const calcRhythmGrade = (acc) => acc >= 95 ? "S" : (acc >= 88 ? "A" : (acc >= 75 ? "B" : "C"));
	const formatRhythmSongOption = (id) => {
		const g = rhythmGrades[id];
		return (g ? `[${g}] ` : "") + getSongLabel(id);
	};
	const refreshRhythmSongGrades = () => {
		if (typeof rhythmSongSel === "undefined") return;
		for (const o of rhythmSongSel.options) o.textContent = formatRhythmSongOption(o.value);
	};
	window.addEventListener("spkmod-cloud-profile-hydrated", () => {
		try {
			const rg = JSON.parse(lsGet("spkmod-jam-rhythm-grades", "{}") || "{}");
			if (rg && typeof rg === "object") {
				rhythmGrades = rg;
				refreshRhythmSongGrades();
			}
		} catch (_) {}
	});
	const getRhythmMode = () => RHYTHM_MODES[rhythmState.keyMode] || RHYTHM_MODES[4];
	const getRhythmDiff = () => RHYTHM_DIFFS[rhythmState.diff] || RHYTHM_DIFFS.normal;

	const rhythmModal = document.createElement("div");
	rhythmModal.id = "spkmod-rhythm-modal";
	rhythmModal.className = "hidden";
	rhythmModal.addEventListener("wheel", e => e.stopPropagation(), { passive: true });
	const rhythmTopBar = document.createElement("div");
	rhythmTopBar.className = "spkmod-rhythm-topbar";
	const rhythmTitleEl = document.createElement("div");
	rhythmTitleEl.className = "spkmod-jam-title";
	rhythmTitleEl.textContent = "🎼 " + tJam("jamRhythm") + " (4K/5K)";
	const rhythmTopCtrls = document.createElement("div");
	rhythmTopCtrls.style.cssText = "display:inline-flex;align-items:center;gap:6px;flex-wrap:wrap;";
	const rhythmInstSel = document.createElement("select");
	rhythmInstSel.className = "spkmod-jam-ctrl";
	for (const inst of INSTRUMENTS) {
		const opt = document.createElement("option");
		opt.value = inst.id;
		opt.textContent = getInstrumentLabel(inst.id);
		rhythmInstSel.appendChild(opt);
	}
	rhythmInstSel.value = state.instrument;
	rhythmInstSel.onchange = (e) => { e.stopPropagation(); setInstrument(rhythmInstSel.value); };
	const rhythmVolWrap = document.createElement("label");
	rhythmVolWrap.className = "spkmod-jam-ctrl";
	const rhythmVolIcon = document.createElement("span");
	rhythmVolIcon.textContent = "🔊";
	const rhythmVolSlider = document.createElement("input");
	rhythmVolSlider.type = "range";
	rhythmVolSlider.min = "0"; rhythmVolSlider.max = "100"; rhythmVolSlider.step = "5";
	rhythmVolSlider.value = String(Math.round(state.volume * 100));
	rhythmVolSlider.style.width = "64px";
	rhythmVolSlider.oninput = () => { setJamVolume(rhythmVolSlider.value / 100); };
	rhythmVolWrap.append(rhythmVolIcon, rhythmVolSlider);
	const rhythmCloseBtn = document.createElement("button");
	rhythmCloseBtn.type = "button";
	rhythmCloseBtn.className = "spkmod-jam-ctrl";
	rhythmCloseBtn.textContent = "✕";
	rhythmCloseBtn.onclick = (e) => { e.stopPropagation(); toggleRhythmModal(false); };
	rhythmTopCtrls.append(rhythmInstSel, rhythmVolWrap, rhythmCloseBtn);
	rhythmTopBar.append(rhythmTitleEl, rhythmTopCtrls);

	const rhythmSideWrap = document.createElement("div");
	rhythmSideWrap.className = "spkmod-jam-rhythm-side";
	const rhythmLaneWrap = document.createElement("div");
	rhythmLaneWrap.className = "spkmod-jam-rhythm-lane";

	const rhythmHead = document.createElement("div");
	rhythmHead.style.cssText = "display:flex;flex-direction:column;align-items:stretch;gap:5px;font-size:11px;background:#0b1020;border:1px solid #334155;border-radius:8px;padding:6px;box-sizing:border-box;";
	const rhythmSongSel = document.createElement("select");
	rhythmSongSel.className = "spkmod-jam-ctrl";
	for (const [id] of Object.entries(TRICKCAL_MIDI_SONGS)) {
		const o = document.createElement("option");
		o.value = id; o.textContent = getSongLabel(id);
		rhythmSongSel.appendChild(o);
	}
	for (const [id] of Object.entries(SONGS)) {
		const o = document.createElement("option");
		o.value = id; o.textContent = getSongLabel(id);
		rhythmSongSel.appendChild(o);
	}
	for (const [id] of Object.entries(STAGE_SPECIAL_SONGS)) {
		const o = document.createElement("option");
		o.value = id; o.textContent = getSongLabel(id);
		rhythmSongSel.appendChild(o);
	}
	const rhythmKeysSel = document.createElement("select");
	rhythmKeysSel.className = "spkmod-jam-ctrl";
	for (const [kv, kl] of [["4", "4K"], ["5", "5K"]]) {
		const o = document.createElement("option");
		o.value = kv; o.textContent = kl;
		rhythmKeysSel.appendChild(o);
	}
	rhythmKeysSel.value = String(rhythmState.keyMode);

	const rhythmDiffSel = document.createElement("select");
	rhythmDiffSel.className = "spkmod-jam-ctrl";
	rhythmDiffSel.title = "Difficulty";
	for (const [dk] of Object.entries(RHYTHM_DIFFS)) {
		const o = document.createElement("option");
		o.value = dk; o.textContent = tJam("jamDiff" + dk.charAt(0).toUpperCase() + dk.slice(1));
		rhythmDiffSel.appendChild(o);
	}
	rhythmDiffSel.value = rhythmState.diff;
	rhythmDiffSel.onchange = () => {
		rhythmState.diff = RHYTHM_DIFFS[rhythmDiffSel.value] ? rhythmDiffSel.value : "normal";
		lsSet("spkmod-jam-rhythm-diff", rhythmState.diff);
		stopRhythm();
		if (rhythmState.ranksOpen) void fetchRhythmRankings();
	};

	const rhythmSpeedSel = document.createElement("select");
	rhythmSpeedSel.className = "spkmod-jam-ctrl";
	rhythmSpeedSel.title = "Scroll Speed";
	for (const sv of ["0.5", "0.75", "1", "1.25", "1.5", "1.75", "2"]) {
		const o = document.createElement("option");
		o.value = sv; o.textContent = `${sv}x`;
		rhythmSpeedSel.appendChild(o);
	}
	rhythmSpeedSel.value = String(rhythmState.speed);
	if (!rhythmSpeedSel.value) rhythmSpeedSel.value = "1";
	rhythmSpeedSel.onchange = () => {
		rhythmState.speed = Math.max(0.5, Math.min(2.0, parseFloat(rhythmSpeedSel.value) || 1.0));
		lsSet("spkmod-jam-rhythm-speed", String(rhythmState.speed));
	};

	const rhythmPlayBtn = document.createElement("button");
	rhythmPlayBtn.type = "button";
	rhythmPlayBtn.className = "spkmod-jam-ctrl";
	rhythmPlayBtn.style.cssText = "border-color:#34d399;color:#a7f3d0;font-weight:800;";
	rhythmPlayBtn.textContent = "▶ " + tJam("jamRhythmPlay");

	const rhythmRankBtn = document.createElement("button");
	rhythmRankBtn.type = "button";
	rhythmRankBtn.className = "spkmod-jam-ctrl";
	rhythmRankBtn.style.cssText = "border-color:#fbbf24;color:#fde68a;font-weight:800;";
	rhythmRankBtn.textContent = "🏆";
	rhythmRankBtn.title = tJam("jamRhythmRanks");

	const rhythmHud = document.createElement("span");
	rhythmHud.style.cssText = "font-weight:800;color:#fde68a;font-size:10.5px;text-align:center;";
	rhythmHud.textContent = `${tJam("jamRhythmScore")}: 0 · ${tJam("jamRhythmCombo")}: 0`;
	const rhythmStatsBox = document.createElement("div");
	rhythmStatsBox.style.cssText = "display:flex;flex-direction:column;gap:4px;background:rgba(15,23,42,0.85);border:1px solid #334155;border-radius:8px;padding:6px 8px;font-size:10.5px;font-variant-numeric:tabular-nums;";
	const mkStatRow = (lbl, color, initVal) => {
		const row = document.createElement("div");
		row.style.cssText = "display:flex;justify-content:space-between;align-items:center;gap:4px;";
		const l = document.createElement("span");
		l.style.cssText = `color:${color};font-weight:700;`;
		l.textContent = lbl;
		const v = document.createElement("span");
		v.style.cssText = "color:#f8fafc;font-weight:800;";
		v.textContent = initVal;
		row.append(l, v);
		return { row, v };
	};
	const sScore = mkStatRow(tJam("jamRhythmScore"), "#fde68a", "0");
	const sAcc = mkStatRow("ACC", "#f9a8d4", "100.0%");
	const sCombo = mkStatRow(tJam("jamRhythmCombo"), "#e2e8f0", "0 (Max 0)");
	const rStatScore = sScore.v;
	const rStatAcc = sAcc.v;
	const rStatCombo = sCombo.v;
	const jGrid = document.createElement("div");
	jGrid.style.cssText = "display:grid;grid-template-columns:1fr 1fr;gap:3px 6px;border-top:1px solid #1e293b;padding-top:4px;font-size:10px;";
	const mkJudgeCell = (lbl, color) => {
		const cell = document.createElement("div");
		cell.style.cssText = "display:flex;justify-content:space-between;align-items:center;background:rgba(30,41,59,0.7);border-radius:4px;padding:2px 5px;";
		const l = document.createElement("span");
		l.style.cssText = `color:${color};font-weight:800;font-size:9px;`;
		l.textContent = lbl;
		const v = document.createElement("span");
		v.style.cssText = "color:#f8fafc;font-weight:800;";
		v.textContent = "0";
		cell.append(l, v);
		return { cell, v };
	};
	const jPerf = mkJudgeCell("PERFECT", "#fde047");
	const jGreat = mkJudgeCell("GREAT", "#67e8f9");
	const jGood = mkJudgeCell("GOOD", "#4ade80");
	const jMiss = mkJudgeCell("MISS", "#f87171");
	const rStatPerf = jPerf.v;
	const rStatGreat = jGreat.v;
	const rStatGood = jGood.v;
	const rStatMiss = jMiss.v;
	jGrid.append(jPerf.cell, jGreat.cell, jGood.cell, jMiss.cell);
	rhythmStatsBox.append(sScore.row, sAcc.row, sCombo.row, jGrid);

	const rOptsRow = document.createElement("div");
	rOptsRow.style.cssText = "display:grid;grid-template-columns:1fr 1.3fr 1fr;gap:4px;";
	rOptsRow.append(rhythmKeysSel, rhythmDiffSel, rhythmSpeedSel);
	const rOffsetRow = document.createElement("div");
	rOffsetRow.style.cssText = "display:flex;align-items:center;gap:6px;font-size:10.5px;color:#cbd5e1;";
	const rhythmOffsetLbl = document.createElement("span");
	rhythmOffsetLbl.style.cssText = "white-space:nowrap;font-weight:700;";
	const rhythmOffsetSlider = document.createElement("input");
	rhythmOffsetSlider.type = "range"; rhythmOffsetSlider.min = "-100"; rhythmOffsetSlider.max = "100"; rhythmOffsetSlider.step = "5";
	rhythmOffsetSlider.value = String(rhythmState.offsetMs);
	rhythmOffsetSlider.style.cssText = "flex:1;min-width:0;";
	const syncRhythmOffsetLbl = () => {
		const s = rhythmState.offsetMs >= 0 ? `+${rhythmState.offsetMs}` : String(rhythmState.offsetMs);
		rhythmOffsetLbl.textContent = `${tJamFmt("jamRhythmOffset", "Offset")}: ${s}ms`;
	};
	syncRhythmOffsetLbl();
	rhythmOffsetSlider.oninput = () => {
		rhythmState.offsetMs = parseInt(rhythmOffsetSlider.value, 10) || 0;
		lsSet("spkmod-jam-rhythm-offset", String(rhythmState.offsetMs));
		syncRhythmOffsetLbl();
	};
	rOffsetRow.append(rhythmOffsetLbl, rhythmOffsetSlider);
	const rActRow = document.createElement("div");
	rActRow.style.cssText = "display:flex;gap:4px;";
	rhythmPlayBtn.style.flex = "1";
	rActRow.append(rhythmPlayBtn, rhythmRankBtn);
	rhythmHead.append(rhythmSongSel, rOptsRow, rOffsetRow, rActRow, rhythmHud, rhythmStatsBox);
	refreshRhythmSongGrades();

	const rCanvas = document.createElement("canvas");
	rCanvas.width = 412;
	rCanvas.height = 560;
	rCanvas.style.cssText = "width:100%;flex:1;min-height:360px;display:block;border-radius:6px;background:#070a14;border:1px solid #1e293b;";
	const rCtx = rCanvas.getContext("2d");

	function syncRhythmCanvasSize() {
		const cw = Math.round(rCanvas.clientWidth) || 412;
		const ch = Math.round(rCanvas.clientHeight) || 560;
		if (rCanvas.width !== cw || rCanvas.height !== ch) {
			rCanvas.width = cw;
			rCanvas.height = ch;
		}
	}
	window.addEventListener("resize", () => {
		if (rhythmState.open && !rhythmModal.classList.contains("hidden")) {
			syncRhythmCanvasSize();
			if (!rhythmState.playing) drawRhythmFrame(0);
		}
	});

	const rPads = document.createElement("div");
	let rPadEls = [];
	function rebuildRhythmPads() {
		const mode = getRhythmMode();
		rPads.innerHTML = "";
		rPads.style.cssText = `display:grid;grid-template-columns:repeat(${mode.keys.length},1fr);gap:6px;`;
		rPadEls = mode.keys.map((lbl, lane) => {
			const p = document.createElement("button");
			p.type = "button";
			p.textContent = lbl;
			p.style.cssText = `height:38px;border-radius:6px;border:1.5px solid ${mode.colors[lane]};background:rgba(15,23,42,0.9);color:${mode.colors[lane]};font-weight:900;font-size:13px;cursor:pointer;`;
			p.addEventListener("pointerdown", (e) => { e.preventDefault(); e.stopPropagation(); hitRhythmLane(lane); });
			rPads.appendChild(p);
			return p;
		});
	}
	rebuildRhythmPads();

	const rhythmRanksEl = document.createElement("div");
	rhythmRanksEl.id = "spkmod-jam-rhythm-ranks";
	rhythmRanksEl.style.cssText = "display:none;flex-direction:column;gap:3px;max-height:140px;overflow-y:auto;background:#070a14;border:1px solid #334155;border-radius:6px;padding:6px 8px;font-size:10.5px;color:#e2e8f0;";

	async function fetchRhythmRankings() {
		const baseUrl = typeof SPKMOD_SERVER_URL === "string" ? SPKMOD_SERVER_URL : "";
		if (!baseUrl) return;
		rhythmRanksEl.textContent = tJam("jamLoading");
		try {
			const safeFetch = window.spkmodSafeFetch || window.fetch;
			const url = `${baseUrl}/api/social/rankings?type=rhythm&songId=${encodeURIComponent(rhythmSongSel.value)}&keys=${rhythmState.keyMode}&diff=${encodeURIComponent(rhythmState.diff)}`;
			const res = await safeFetch(url, {}, 6000);
			const data = await res.json();
			rhythmRanksEl.innerHTML = "";
			const hdr = document.createElement("div");
			hdr.style.cssText = "font-weight:800;color:#fde68a;margin-bottom:2px;";
			hdr.textContent = `🏆 ${rhythmSongSel.options[rhythmSongSel.selectedIndex]?.text || rhythmSongSel.value} (${rhythmState.keyMode}K · ${tJam("jamDiff" + rhythmState.diff.charAt(0).toUpperCase() + rhythmState.diff.slice(1))})`;
			rhythmRanksEl.appendChild(hdr);
			if (!data || !Array.isArray(data.entries) || data.entries.length === 0) {
				const emp = document.createElement("div");
				emp.style.color = "#64748b";
				emp.textContent = tJam("jamNoScores");
				rhythmRanksEl.appendChild(emp);
				return;
			}
			data.entries.slice(0, 10).forEach((e, i) => {
				const row = document.createElement("div");
				row.style.cssText = "display:flex;justify-content:space-between;gap:6px;padding:2px 0;border-bottom:1px solid rgba(255,255,255,0.05);";
				const left = document.createElement("span");
				left.textContent = `${i === 0 ? "🥇" : i === 1 ? "🥈" : i === 2 ? "🥉" : `#${i + 1}`} ${e.username}`;
				const right = document.createElement("span");
				right.style.color = "#a7f3d0";
				right.textContent = `${e.score} · ${e.acc}% · ${e.maxCombo}x · ${e.speed || 1}x`;
				row.append(left, right);
				rhythmRanksEl.appendChild(row);
			});
		} catch (_) {
			rhythmRanksEl.textContent = "Failed to load rankings.";
		}
	}

	function submitRhythmScore(songId, keys, diff, speed, score, acc, maxCombo) {
		const info = getMyInfo();
		if (!info.username || info.username === "Anonymous" || info.level < 3) return;
		const baseUrl = typeof SPKMOD_SERVER_URL === "string" ? SPKMOD_SERVER_URL : "";
		if (!baseUrl) return;
		const safeFetch = window.spkmodSafeFetch || window.fetch;
		safeFetch(`${baseUrl}/api/social/rankings`, {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({
				type: "rhythm",
				username: info.username,
				playerId: info.playerId,
				level: info.level,
				songId,
				keys,
				diff,
				speed,
				score,
				acc,
				maxCombo
			})
		}).then(() => {
			if (rhythmState.ranksOpen) void fetchRhythmRankings();
		}).catch(() => {});
	}

	rhythmSongSel.onchange = () => { if (rhythmState.ranksOpen) void fetchRhythmRankings(); };
	rhythmKeysSel.onchange = () => {
		rhythmState.keyMode = rhythmKeysSel.value === "5" ? 5 : 4;
		lsSet("spkmod-jam-rhythm-keys", String(rhythmState.keyMode));
		stopRhythm();
		rebuildRhythmPads();
		drawRhythmFrame(0);
		if (rhythmState.ranksOpen) void fetchRhythmRankings();
	};
	rhythmRankBtn.onclick = (e) => {
		e.stopPropagation();
		rhythmState.ranksOpen = !rhythmState.ranksOpen;
		rhythmRanksEl.style.display = rhythmState.ranksOpen ? "flex" : "none";
		rhythmRankBtn.classList.toggle("active", rhythmState.ranksOpen);
		if (rhythmState.ranksOpen) void fetchRhythmRankings();
	};

	rhythmSideWrap.append(rhythmHead, rhythmRanksEl);
	rhythmLaneWrap.append(rCanvas, rPads);
	rhythmModal.append(rhythmTopBar, rhythmSideWrap, rhythmLaneWrap);
	document.body.appendChild(rhythmModal);
	rhythmModal.addEventListener("change", (e) => {
		if (e.target && e.target.tagName === "SELECT") e.target.blur();
	});
	rhythmModal.addEventListener("click", (e) => {
		const btn = e.target && e.target.closest ? e.target.closest("button") : null;
		if (btn) btn.blur();
	});
	setTimeout(() => {
		if (typeof makeDraggable === "function") makeDraggable(rhythmModal, [rhythmTopBar, rhythmTitleEl]);
	}, 100);

	function buildRhythmChart(notes, keyMode = 4, diffKey = "normal") {
		if (!Array.isArray(notes) || notes.length === 0) return { chart: [], bgNotes: [] };
		const diff = RHYTHM_DIFFS[diffKey] || RHYTHM_DIFFS.normal;
		const LEAD_IN = 1800;
		const CHORD_WIN = 30;
		const sorted = notes.slice().sort((a, b) => (a[1] - b[1]) || (a[0] - b[0]));

		let minMidi = Infinity, maxMidi = -Infinity;
		for (const [midi] of sorted) {
			if (midi < minMidi) minMidi = midi;
			if (midi > maxMidi) maxMidi = midi;
		}
		const span = Math.max(1, maxMidi - minMidi);

		// Group simultaneous notes within a 30ms chord window
		const groups = [];
		for (const n of sorted) {
			const prev = groups[groups.length - 1];
			if (prev && n[1] - prev.off <= CHORD_WIN) prev.items.push(n);
			else groups.push({ off: n[1], items: [n] });
		}

		const lastLaneTime = new Array(keyMode).fill(-9999);
		let lastGroupTime = -9999;
		let lastLane = -1;
		let lastMidi = null;
		const chart = [];
		const chartedNotes = new Set();

		for (const grp of groups) {
			const t = grp.off + LEAD_IN;
			if (t - lastGroupTime < diff.minGlobalGap) continue;
			const items = grp.items;
			let picked;
			if (diff.maxChord === 1) {
				picked = [items[items.length - 1]];
			} else if (items.length >= 2) {
				picked = [items[0], items[items.length - 1]];
			} else {
				picked = [items[0]];
			}

			const usedLanes = new Set();
			let emittedInGroup = 0;
			for (const item of picked) {
				const [midi, , dur] = item;
				let prefLane = Math.round(((midi - minMidi) / span) * (keyMode - 1));
				if (lastMidi !== null && lastLane >= 0 && picked.length === 1 && midi !== lastMidi) {
					if (midi > lastMidi) prefLane = lastLane < keyMode - 1 ? lastLane + 1 : Math.max(0, keyMode - 2);
					else prefLane = lastLane > 0 ? lastLane - 1 : Math.min(keyMode - 1, 1);
				}
				const eligible = [];
				for (let l = 0; l < keyMode; l++) {
					if (usedLanes.has(l)) continue;
					if (t - lastLaneTime[l] < diff.jackGap) continue;
					eligible.push(l);
				}
				if (eligible.length === 0) continue;

				let pool = eligible;
				if (lastMidi !== null && lastLane >= 0 && midi !== lastMidi) {
					const diffPitchPool = eligible.filter(l => l !== lastLane);
					if (diffPitchPool.length > 0) pool = diffPitchPool;
				} else {
					const softAvoid = eligible.filter(l => !(l === lastLane && (t - lastLaneTime[l]) < diff.jackGap * 1.45));
					if (softAvoid.length > 0) pool = softAvoid;
				}

				let bestLane = pool[0], bestScore = -Infinity;
				for (const l of pool) {
					const rest = Math.min(800, t - lastLaneTime[l]);
					const score = -(Math.abs(l - prefLane) * 200) + rest;
					if (score > bestScore) {
						bestScore = score;
						bestLane = l;
					}
				}
				usedLanes.add(bestLane);
				lastLaneTime[bestLane] = t;
				lastLane = bestLane;
				lastMidi = midi;
				emittedInGroup++;
				chartedNotes.add(item);
				chart.push({ lane: bestLane, midi, t, dur: dur || 240, state: "pending", played: false });
			}
			if (emittedInGroup > 0) lastGroupTime = t;
		}
		chart.sort((a, b) => (a.t - b.t) || (a.lane - b.lane));
		const bgNotes = [];
		for (const item of sorted) {
			if (!chartedNotes.has(item)) {
				bgNotes.push({ midi: item[0], t: item[1] + LEAD_IN, dur: item[2] || 240 });
			}
		}
		return { chart, bgNotes };
	}

	function calcRhythmAcc(emptyVal = 100) {
		const total = rhythmState.perfects + rhythmState.greats + rhythmState.goods + rhythmState.misses;
		if (total <= 0) return emptyVal;
		if (rhythmState.greats === 0 && rhythmState.goods === 0 && rhythmState.misses === 0) return 100;
		const weighted = rhythmState.perfects + rhythmState.greats * 0.75 + rhythmState.goods * 0.5;
		return Math.min(99, Math.round((weighted / total) * 100));
	}

	function calcRhythmAccFloat(emptyVal = 100) {
		const total = rhythmState.perfects + rhythmState.greats + rhythmState.goods + rhythmState.misses;
		if (total <= 0) return emptyVal;
		if (rhythmState.greats === 0 && rhythmState.goods === 0 && rhythmState.misses === 0) return 100;
		const weighted = rhythmState.perfects + rhythmState.greats * 0.75 + rhythmState.goods * 0.5;
		return Math.min(99.9, Math.round((weighted / total) * 1000) / 10);
	}

	function updateRhythmHud() {
		const acc = calcRhythmAcc(100);
		const accFloat = calcRhythmAccFloat(100);
		rhythmHud.textContent = `${tJam("jamRhythmScore")}: ${rhythmState.score} · ${tJam("jamRhythmCombo")}: ${rhythmState.combo} · ${acc}%`;
		rStatScore.textContent = rhythmState.score.toLocaleString();
		rStatAcc.textContent = `${accFloat.toFixed(1)}%`;
		rStatCombo.textContent = `${rhythmState.combo} (Max ${rhythmState.maxCombo})`;
		rStatPerf.textContent = String(rhythmState.perfects);
		rStatGreat.textContent = String(rhythmState.greats);
		rStatGood.textContent = String(rhythmState.goods);
		rStatMiss.textContent = String(rhythmState.misses);
	}

	function stopRhythm() {
		rhythmState.token++;
		rhythmState.playing = false;
		if (rhythmState.rafId) {
			cancelAnimationFrame(rhythmState.rafId);
			rhythmState.rafId = null;
		}
		if (typeof window.spkmodSuppressGameBgm === "function") window.spkmodSuppressGameBgm(false, "rhythm");
		window.dispatchEvent(new CustomEvent("spkmod-jam-stop", { detail: { isLocal: true } }));
		rhythmPlayBtn.textContent = "▶ " + tJam("jamRhythmPlay");
		rhythmPlayBtn.style.borderColor = "#34d399";
		rhythmPlayBtn.style.color = "#a7f3d0";
	}

	function drawRhythmFrame(elapsed) {
		syncRhythmCanvasSize();
		const mode = getRhythmMode();
		const laneCount = mode.keys.length;
		const W = rCanvas.width, H = rCanvas.height;
		const HIT_Y = H - 34;
		const SPEED = 0.42 * rhythmState.speed; // px per ms (classic VSRG vertical scroll)
		const maxLookahead = (HIT_Y + 40) / SPEED;
		const laneW = W / laneCount;
		rCtx.clearRect(0, 0, W, H);
		rCtx.fillStyle = "#070a14";
		rCtx.fillRect(0, 0, W, H);

		for (let i = 0; i < laneCount; i++) {
			const flash = Math.max(0, 1 - (performance.now() - rhythmState.laneFlash[i]) / 140);
			if (flash > 0) {
				rCtx.fillStyle = mode.colors[i] + Math.round(flash * 52).toString(16).padStart(2, "0");
				rCtx.fillRect(i * laneW, 0, laneW, H);
			}
			rCtx.strokeStyle = "#1e293b";
			rCtx.lineWidth = 1;
			if (i > 0) {
				rCtx.beginPath();
				rCtx.moveTo(i * laneW, 0);
				rCtx.lineTo(i * laneW, H);
				rCtx.stroke();
			}
			// Lane receptor bar at hit line
			rCtx.fillStyle = mode.colors[i] + "2e";
			rCtx.fillRect(i * laneW + 6, HIT_Y - 10, laneW - 12, 20);
			rCtx.strokeStyle = mode.colors[i] + "aa";
			rCtx.lineWidth = 1.5;
			rCtx.strokeRect(i * laneW + 6, HIT_Y - 10, laneW - 12, 20);
		}

		// Hit line
		rCtx.fillStyle = "rgba(255,255,255,0.18)";
		rCtx.fillRect(0, HIT_Y - 2, W, 4);
		rCtx.strokeStyle = "#f472b6";
		rCtx.lineWidth = 2;
		rCtx.beginPath();
		rCtx.moveTo(0, HIT_Y);
		rCtx.lineTo(W, HIT_Y);
		rCtx.stroke();

		// Notes
		for (const n of rhythmState.chart) {
			if (n.state === "hit" || n.lane >= laneCount) continue;
			const dt = n.t - elapsed;
			if (dt > maxLookahead || dt < -240) continue;
			const y = HIT_Y - dt * SPEED;
			const x = n.lane * laneW + 6;
			const nw = laneW - 12;
			rCtx.fillStyle = n.state === "miss" ? "#475569" : mode.colors[n.lane];
			rCtx.fillRect(x, y - 9, nw, 18);
			if (n.state !== "miss") {
				rCtx.fillStyle = "rgba(255,255,255,0.35)";
				rCtx.fillRect(x + 2, y - 7, nw - 4, 5);
			}
			rCtx.strokeStyle = "#ffffff";
			rCtx.lineWidth = 1;
			rCtx.strokeRect(x, y - 9, nw, 18);
		}

		// Translucent combo counter in upper-center of highway
		if (rhythmState.combo > 1) {
			rCtx.font = "900 44px sans-serif";
			rCtx.textAlign = "center";
			rCtx.fillStyle = "rgba(255,255,255,0.22)";
			rCtx.fillText(String(rhythmState.combo), W / 2, H * 0.28);
		}

		// Judgment text right below combo + live accuracy %
		const totalJudged = rhythmState.perfects + rhythmState.greats + rhythmState.goods + rhythmState.misses;
		const judgeVisible = rhythmState.lastJudge && performance.now() - rhythmState.lastJudgeAt < 650;
		if (judgeVisible) {
			rCtx.font = "900 22px sans-serif";
			rCtx.textAlign = "center";
			rCtx.fillStyle = rhythmState.lastJudgeColor;
			rCtx.fillText(rhythmState.lastJudge, W / 2, H * 0.28 + 34);
		}
		if ((judgeVisible || (rhythmState.playing && totalJudged > 0)) && !(rhythmState.lastJudge && rhythmState.lastJudge.startsWith("FINISH!"))) {
			rCtx.font = "800 15px sans-serif";
			rCtx.textAlign = "center";
			rCtx.fillStyle = "rgba(255,255,255,0.85)";
			rCtx.fillText(`${calcRhythmAccFloat(100).toFixed(1)}%`, W / 2, H * 0.28 + 56);
		}
		if (judgeVisible && rhythmState.lastDeltaMs !== null && Math.abs(rhythmState.lastDeltaMs) > 22) {
			const isLate = rhythmState.lastDeltaMs > 0;
			const tag = isLate ? tJamFmt("jamRhythmLate", "LATE") : tJamFmt("jamRhythmEarly", "EARLY");
			const sign = isLate ? "+" : "";
			rCtx.font = "800 12px sans-serif";
			rCtx.textAlign = "center";
			rCtx.fillStyle = isLate ? "#fb923c" : "#38bdf8";
			rCtx.fillText(`${tag} (${sign}${Math.round(rhythmState.lastDeltaMs)}ms)`, W / 2, H * 0.28 + 74);
		}
	}

	function hitRhythmLane(lane) {
		const mode = getRhythmMode();
		if (!rhythmState.playing || lane < 0 || lane >= mode.keys.length || !rPadEls[lane]) return;
		rhythmState.laneFlash[lane] = performance.now();
		rPadEls[lane].style.background = mode.colors[lane];
		rPadEls[lane].style.color = "#0f172a";
		setTimeout(() => {
			if (!rPadEls[lane]) return;
			rPadEls[lane].style.background = "rgba(15,23,42,0.9)";
			rPadEls[lane].style.color = mode.colors[lane];
		}, 110);

		const diff = getRhythmDiff();
		const elapsed = (performance.now() - rhythmState.startTime) - (rhythmState.offsetMs || 0);
		let best = null, bestAbs = 9999;
		for (const n of rhythmState.chart) {
			if (n.state !== "pending" || n.lane !== lane) continue;
			const adt = Math.abs(n.t - elapsed);
			if (adt < bestAbs && adt <= diff.hitWin) {
				best = n;
				bestAbs = adt;
			}
		}
		if (!best) return;
		rhythmState.lastDeltaMs = elapsed - best.t;
		best.state = "hit";
		if (!best.played) {
			best.played = true;
			playSynthNote(best.midi, Math.min(420, best.dur), state.instrument, 0.9, 0, 0);
		}
		const gs = typeof gameState !== "undefined" ? gameState : window.gameState;
		if (gs?.playerContainer?.position) {
			window.dispatchEvent(new CustomEvent("spkmod-jam-activity", {
				detail: { isLocal: true, playerId: gs.myPlayerId || "", username: gs.myPlayerName || "", worldPos: gs.playerContainer.position, instrument: state.instrument, isJoined: !!state.joinedLeaderKey }
			}));
		}
		rhythmState.hits++;
		rhythmState.combo++;
		if (rhythmState.combo > rhythmState.maxCombo) rhythmState.maxCombo = rhythmState.combo;
		const greatWin = diff.perfWin + (diff.hitWin - diff.perfWin) * 0.5;
		if (bestAbs <= diff.perfWin) {
			rhythmState.perfects++;
			rhythmState.score += Math.round((300 + Math.min(200, rhythmState.combo * 10)) * diff.mult);
			rhythmState.lastJudge = "PERFECT!";
			rhythmState.lastJudgeColor = "#fde047";
		} else if (bestAbs <= greatWin) {
			rhythmState.greats++;
			rhythmState.score += Math.round((220 + Math.min(140, rhythmState.combo * 7)) * diff.mult);
			rhythmState.lastJudge = "GREAT!";
			rhythmState.lastJudgeColor = "#4ade80";
		} else {
			rhythmState.goods++;
			rhythmState.score += Math.round((120 + Math.min(80, rhythmState.combo * 4)) * diff.mult);
			rhythmState.lastJudge = "GOOD!";
			rhythmState.lastJudgeColor = "#67e8f9";
		}
		rhythmState.lastJudgeAt = performance.now();
		updateRhythmHud();
	}

	async function startRhythm() {
		if (state.songIntervals.size > 0 && !state.localSongBroadcasting && !midiBroadcast) stopLocalSongs(false);
		stopRhythm();
		const token = ++rhythmState.token;
		const songId = rhythmSongSel.value;
		let notes = [];
		if (SONGS[songId]) {
			notes = SONGS[songId].notes;
		} else if (TRICKCAL_MIDI_SONGS[songId] || STAGE_SPECIAL_SONGS[songId]) {
			rhythmHud.textContent = "⏳ Loading...";
			notes = await loadTrickcalSong(songId);
			if (token !== rhythmState.token) return;
		}
		if (!notes.length) {
			rhythmHud.textContent = "Load failed";
			return;
		}
		ensureAudioCtx();
		const runDiff = rhythmState.diff;
		const runDiffCfg = getRhythmDiff();
		const runSpeed = rhythmState.speed;
		const built = buildRhythmChart(notes, rhythmState.keyMode, runDiff);
		rhythmState.chart = built.chart;
		rhythmState.bgNotes = built.bgNotes;
		rhythmState.bgIndex = 0;
		rhythmState.score = 0;
		rhythmState.combo = 0;
		rhythmState.maxCombo = 0;
		rhythmState.hits = 0;
		rhythmState.perfects = 0;
		rhythmState.greats = 0;
		rhythmState.goods = 0;
		rhythmState.misses = 0;
		rhythmState.lastJudge = "";
		rhythmState.startTime = performance.now();
		rhythmState.playing = true;
		if (typeof window.spkmodSuppressGameBgm === "function") window.spkmodSuppressGameBgm(true, "rhythm");
		rhythmPlayBtn.textContent = "⏹ " + tJam("jamRhythmStop");
		rhythmPlayBtn.style.borderColor = "#ef4444";
		rhythmPlayBtn.style.color = "#fca5a5";
		updateRhythmHud();

		const loop = () => {
			if (!rhythmState.playing || token !== rhythmState.token) return;
			const elapsed = performance.now() - rhythmState.startTime;
			const adjElapsed = elapsed - (rhythmState.offsetMs || 0);
			while (rhythmState.bgIndex < rhythmState.bgNotes.length && rhythmState.bgNotes[rhythmState.bgIndex].t <= elapsed) {
				const bn = rhythmState.bgNotes[rhythmState.bgIndex++];
				if (elapsed - bn.t <= 200) {
					playSynthNote(bn.midi, Math.min(420, bn.dur), state.instrument, 0.58, 0, 0);
				}
			}
			let remaining = 0;
			for (const n of rhythmState.chart) {
				if (n.state === "pending") {
					if (adjElapsed - n.t > runDiffCfg.hitWin) {
						n.state = "miss";
						rhythmState.misses++;
						rhythmState.combo = 0;
						rhythmState.lastJudge = "MISS";
						rhythmState.lastJudgeColor = "#f87171";
						rhythmState.lastJudgeAt = performance.now();
						rhythmState.lastDeltaMs = null;
						updateRhythmHud();
					} else {
						remaining++;
					}
				}
			}
			drawRhythmFrame(adjElapsed);
			if (remaining === 0) {
				const acc = calcRhythmAcc(0);
				const grade = calcRhythmGrade(acc);
				const prevGrade = rhythmGrades[songId];
				if (!prevGrade || (gradeRank[grade] || 0) > (gradeRank[prevGrade] || 0)) {
					rhythmGrades[songId] = grade;
					lsSet("spkmod-jam-rhythm-grades", JSON.stringify(rhythmGrades));
					window.dispatchEvent(new CustomEvent("spkmod-cloud-data-changed"));
					refreshRhythmSongGrades();
				}
				updateRhythmHud();
				stopRhythm();
				rhythmHud.textContent = `${tJam("jamRhythmScore")}: ${rhythmState.score} · ${acc}% [${grade}] (P:${rhythmState.perfects} Gr:${rhythmState.greats} Go:${rhythmState.goods} M:${rhythmState.misses})`;
				rhythmState.lastJudge = `FINISH! ${acc}% [${grade}]`;
				rhythmState.lastDeltaMs = null;
				rhythmState.lastJudgeColor = "#4ade80";
				rhythmState.lastJudgeAt = performance.now();
				drawRhythmFrame(elapsed);
				if (rhythmState.hits >= 5) {
					submitRhythmScore(songId, rhythmState.keyMode, runDiff, runSpeed, rhythmState.score, acc, rhythmState.maxCombo);
				}
				if (acc >= 75 && rhythmState.hits >= 15) window.spkmodUnlockAchievement?.("rhythm_star");
				if (rhythmState.keyMode === 5 && rhythmState.hits >= 15) window.spkmodUnlockAchievement?.("rhythm_5k");
				if ((runDiff === "hard" || runDiff === "extreme") && rhythmState.hits >= 15) window.spkmodUnlockAchievement?.("rhythm_hard");
				if (rhythmState.misses === 0 && rhythmState.hits >= 15) window.spkmodUnlockAchievement?.("rhythm_fc");
				return;
			}
			rhythmState.rafId = requestAnimationFrame(loop);
		};
		rhythmState.rafId = requestAnimationFrame(loop);
	}

	rhythmPlayBtn.onclick = (e) => {
		e.stopPropagation();
		if (rhythmState.playing) stopRhythm();
		else void startRhythm();
	};
	function setRhythmMode(open) {
		rhythmState.open = !!open;
		rhythmModal.classList.toggle("hidden", !rhythmState.open);
		rhythmToggleBtn.classList.toggle("active", rhythmState.open);
		if (!rhythmState.open) {
			stopRhythm();
		} else {
			if (typeof bringToFront === "function") bringToFront(rhythmModal);
			if (!rhythmModal.dataset.userDragged) {
				rhythmModal.style.transform = "none";
				rhythmModal.style.left = Math.max(8, Math.round((window.innerWidth - 640) / 2)) + "px";
				rhythmModal.style.top = Math.max(36, Math.round(window.innerHeight * 0.07)) + "px";
			}
			ensureAudioCtx();
			requestAnimationFrame(() => {
				syncRhythmCanvasSize();
				drawRhythmFrame(0);
			});
		}
	}

	rhythmToggleBtn.onclick = (e) => {
		e.stopPropagation();
		toggleRhythmModal(true);
	};

	const pianoEl = document.createElement("div");
	pianoEl.className = "spkmod-jam-piano";

	const WHITE_LAYOUT = [
		{ offset: 0, label: "Z" }, { offset: 2, label: "X" }, { offset: 4, label: "C" },
		{ offset: 5, label: "V" }, { offset: 7, label: "B" }, { offset: 9, label: "N" }, { offset: 11, label: "M" },
		{ offset: 12, label: "Q" }, { offset: 14, label: "W" }, { offset: 16, label: "E" },
		{ offset: 17, label: "R" }, { offset: 19, label: "T" }, { offset: 21, label: "Y" }, { offset: 23, label: "U" },
		{ offset: 24, label: "I" }
	];
	const BLACK_LAYOUT = [
		{ afterWhite: 0, offset: 1, label: "S" }, { afterWhite: 1, offset: 3, label: "D" },
		{ afterWhite: 3, offset: 6, label: "G" }, { afterWhite: 4, offset: 8, label: "H" }, { afterWhite: 5, offset: 10, label: "J" },
		{ afterWhite: 7, offset: 13, label: "2" }, { afterWhite: 8, offset: 15, label: "3" },
		{ afterWhite: 10, offset: 18, label: "5" }, { afterWhite: 11, offset: 20, label: "6" }, { afterWhite: 12, offset: 22, label: "7" }
	];
	const CODE_TO_OFFSET = {
		KeyZ: 0, KeyS: 1, KeyX: 2, KeyD: 3, KeyC: 4, KeyV: 5, KeyG: 6, KeyB: 7, KeyH: 8, KeyN: 9, KeyJ: 10, KeyM: 11,
		KeyQ: 12, Digit2: 13, KeyW: 14, Digit3: 15, KeyE: 16, KeyR: 17, Digit5: 18, KeyT: 19, Digit6: 20, KeyY: 21, Digit7: 22, KeyU: 23, KeyI: 24
	};

	function registerKeyEl(midi, el) {
		if (!state.activeKeyEls.has(midi)) state.activeKeyEls.set(midi, new Set());
		state.activeKeyEls.get(midi).add(el);
	}

	const KEY_NOTE_NAMES = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
	const fmtMidiNote = (m) => KEY_NOTE_NAMES[((m % 12) + 12) % 12] + (Math.floor(m / 12) - 1);

	function buildKeys() {
		pianoEl.innerHTML = "";
		state.activeKeyEls.clear();
		const baseMidi = 60 + state.octaveShift * 12;
		const totalWhite = WHITE_LAYOUT.length;
		const appendKeyLabels = (el, midi, kbdLabel) => {
			const noteEl = document.createElement("span");
			noteEl.className = "spkmod-jam-key-note";
			noteEl.textContent = fmtMidiNote(midi);
			const kbdEl = document.createElement("span");
			kbdEl.className = "spkmod-jam-key-kbd";
			kbdEl.textContent = kbdLabel;
			el.append(noteEl, kbdEl);
		};
		for (const k of WHITE_LAYOUT) {
			const midi = baseMidi + k.offset;
			const el = document.createElement("div");
			el.className = "spkmod-jam-white";
			appendKeyLabels(el, midi, k.label);
			const hit = (e) => { e.preventDefault(); e.stopPropagation(); triggerLocalNote(midi); };
			el.addEventListener("pointerdown", hit);
			el.addEventListener("pointerenter", (e) => {
				if (e.buttons === 1) { e.preventDefault(); e.stopPropagation(); triggerLocalNote(midi); }
			});
			registerKeyEl(midi, el);
			pianoEl.appendChild(el);
		}
		for (const b of BLACK_LAYOUT) {
			const midi = baseMidi + b.offset;
			const el = document.createElement("div");
			el.className = "spkmod-jam-black";
			el.style.left = `${((b.afterWhite + 1) / totalWhite) * 100}%`;
			appendKeyLabels(el, midi, b.label);
			const hit = (e) => { e.preventDefault(); e.stopPropagation(); triggerLocalNote(midi); };
			el.addEventListener("pointerdown", hit);
			el.addEventListener("pointerenter", (e) => {
				if (e.buttons === 1) { e.preventDefault(); e.stopPropagation(); triggerLocalNote(midi); }
			});
			registerKeyEl(midi, el);
			pianoEl.appendChild(el);
		}
	}
	buildKeys();

	const songBtnMap = new Map();
	let activeSongTab = "trickcal";

	const songLibraryPanel = document.createElement("div");
	songLibraryPanel.className = "spkmod-jam-songs spkmod-jam-library";

	const libHead = document.createElement("div");
	libHead.className = "spkmod-jam-lib-head";

	const tabsWrap = document.createElement("div");
	tabsWrap.className = "spkmod-jam-tabs";

	const tabTrickcal = document.createElement("button");
	tabTrickcal.type = "button";
	tabTrickcal.className = "spkmod-jam-tab active";
	tabTrickcal.dataset.tab = "trickcal";
	tabTrickcal.onclick = (e) => {
		e.stopPropagation();
		activeSongTab = "trickcal";
		songSearchInput.value = "";
		if (typeof searchClearBtn !== "undefined") searchClearBtn.style.display = "none";
		updateSongTabStyles();
		renderSongGrid(true);
	};

	const tabMusicBox = document.createElement("button");
	tabMusicBox.type = "button";
	tabMusicBox.className = "spkmod-jam-tab";
	tabMusicBox.dataset.tab = "musicbox";
	tabMusicBox.onclick = (e) => {
		e.stopPropagation();
		activeSongTab = "musicbox";
		songSearchInput.value = "";
		if (typeof searchClearBtn !== "undefined") searchClearBtn.style.display = "none";
		updateSongTabStyles();
		renderSongGrid(true);
	};

	const tabStage = document.createElement("button");
	tabStage.type = "button";
	tabStage.className = "spkmod-jam-tab";
	tabStage.dataset.tab = "stage";
	tabStage.style.display = "none";
	tabStage.onclick = (e) => {
		e.stopPropagation();
		activeSongTab = "stage";
		songSearchInput.value = "";
		if (typeof searchClearBtn !== "undefined") searchClearBtn.style.display = "none";
		updateSongTabStyles();
		renderSongGrid(true);
	};

	const tabClassical = document.createElement("button");
	tabClassical.type = "button";
	tabClassical.className = "spkmod-jam-tab";
	tabClassical.dataset.tab = "classical";
	tabClassical.style.display = "none";
	tabClassical.onclick = (e) => {
		e.stopPropagation();
		activeSongTab = "classical";
		songSearchInput.value = "";
		if (typeof searchClearBtn !== "undefined") searchClearBtn.style.display = "none";
		updateSongTabStyles();
		renderSongGrid(true);
	};

	tabsWrap.append(tabTrickcal, tabMusicBox, tabStage, tabClassical);

	const songSearchInput = document.createElement("input");
	songSearchInput.type = "search";
	songSearchInput.className = "spkmod-jam-search";
	songSearchInput.placeholder = tJam("jamSearchPlaceholder");
	songSearchInput.autocomplete = "off";
	songSearchInput.spellcheck = false;
	for (const evtName of ["keydown", "keyup", "keypress"]) {
		songSearchInput.addEventListener(evtName, (e) => e.stopPropagation());
	}
	const searchClearBtn = document.createElement("button");
	searchClearBtn.type = "button";
	searchClearBtn.className = "spkmod-jam-ctrl";
	searchClearBtn.textContent = "×";
	searchClearBtn.title = "Clear search";
	searchClearBtn.style.cssText = "display:none;padding:0 5px;min-width:22px;justify-content:center;";
	searchClearBtn.onclick = (e) => {
		e.stopPropagation();
		songSearchInput.value = "";
		searchClearBtn.style.display = "none";
		renderSongGrid(true);
		songSearchInput.focus();
	};
	songSearchInput.addEventListener("input", () => {
		searchClearBtn.style.display = songSearchInput.value ? "inline-flex" : "none";
		renderSongGrid(true);
	});

	const libActions = document.createElement("div");
	libActions.className = "spkmod-jam-lib-actions";
	libActions.style.cssText = "display:flex;align-items:center;gap:4px;flex-wrap:wrap;justify-content:flex-end;margin-left:auto;margin-right:6px;";
	for (const ev of ["mousedown", "pointerdown", "touchstart"]) {
		libActions.addEventListener(ev, (e) => e.stopPropagation(), { passive: true });
	}

	function showMidiStatus(message) {
		if (!statusEl) return;
		statusEl.style.color = "#fde047";
		statusEl.textContent = message;
		statusEl.style.display = "block";
		setTimeout(() => {
			if (statusEl && statusEl.textContent === message) statusEl.style.display = "none";
		}, 3500);
	}

	function updateMidiButton() {
		if (typeof midiBtn === "undefined" || !midiBtn) return;
		midiBtn.classList.toggle("active", !!midiBroadcast);
		midiBtn.textContent = midiBroadcast ? "⏹ " + tJam("jamStopMidiBroadcast") : "📡 " + tJam("jamBroadcastMidi");
		midiBtn.title = tJam(midiBroadcast ? "jamStopMidiBroadcast" : "jamBroadcastMidiHint");
	}

	function stopMidiBroadcast(keepPlaying = false) {
		if (!midiBroadcast) return;
		for (const controller of midiBroadcast.requests) {
			try { controller.abort(); } catch (_) {}
		}
		midiBroadcast.requests.clear();
		midiBroadcast = null;
		updateMidiButton();
		if (keepPlaying) showMidiStatus(tJam("jamMidiLocalOnly"));
	}

	function canBroadcastMidi(origin) {
		const info = getMyInfo();
		return window.spkmodMusicJamEnabled !== false && !window.spkmodCinemaActive
			&& info.level >= 3 && info.username && info.username !== "Anonymous"
			&& (!origin || (info.channel === origin.channel && info.zone === origin.zone
				&& info.playerId === origin.playerId && info.username === origin.username));
	}

	// Use the piano transport with a 500ms window, 250ms lookahead, stream clock, and gentle 429/error backoff.
	async function broadcastMidiNotes(session, notes, elapsed, octaveShift) {
		if (!canBroadcastMidi(session.origin) || isBlockedByConcertHall() || findBlockingJamHost() || session.requests.size >= 3) {
			stopMidiBroadcast(true);
			return;
		}
		const WINDOW_MS = 500;
		const windowStart = session.nextAt;
		session.nextAt = windowStart + WINDOW_MS;
		const batch = [];
		while (session.cursor < notes.length && notes[session.cursor][1] < session.nextAt) {
			const [pitch, offset, duration] = notes[session.cursor++];
			if (offset < windowStart - 120 || batch.length >= 48) continue;
			const shifted = Math.max(36, Math.min(96, pitch + octaveShift * 12));
			const relOffset = Math.max(0, Math.min(4000, Math.round(offset - windowStart)));
			const clampedDur = Math.max(60, Math.min(2500, Math.round(Number(duration) || 320)));
			batch.push([shifted, relOffset, clampedDur]);
		}
		if (!batch.length) return;
		const controller = new AbortController();
		session.requests.add(controller);
		try {
			const response = await sendNoteBatch(batch, controller.signal, { streamId: session.streamId, baseMs: Math.round(windowStart) });
			if (midiBroadcast !== session) return;
			if (response?.ok) {
				session.failures = 0;
				return;
			}
			if (response && (response.status === 401 || response.status === 403)) {
				stopMidiBroadcast(true);
				return;
			}
			session.failures = (session.failures || 0) + 1;
			if (response && response.status === 429 && session.failures < 5) {
				const ra = parseInt(response.headers?.get?.("Retry-After") || "", 10);
				const backoffMs = Number.isFinite(ra) && ra > 0 ? Math.min(2500, Math.max(500, ra * 1000)) : 900;
				session.nextAt = Math.max(session.nextAt, elapsed + backoffMs);
				return;
			}
			if (session.failures >= 5) stopMidiBroadcast(true);
		} catch (err) {
			if (err && err.name === "AbortError") return;
			if (midiBroadcast !== session) return;
			session.failures = (session.failures || 0) + 1;
			if (session.failures >= 5) stopMidiBroadcast(true);
		} finally {
			session.requests.delete(controller);
		}
	}

	const midiInput = document.createElement("input");
	midiInput.type = "file";
	midiInput.accept = ".mid,.midi";
	midiInput.style.display = "none";
	midiInput.onchange = async () => {
		const file = midiInput.files && midiInput.files[0];
		midiInput.value = "";
		if (!file) return;
		if (file.size > 2 * 1024 * 1024) return showMidiStatus(tJam("jamMidiInvalid"));
		const token = ++state.loadingToken;
		const origin = getMyInfo();
		let notes;
		try {
			notes = parseMidiFile(await file.arrayBuffer());
		} catch (_) {
			notes = [];
		}
		if (token !== state.loadingToken || !canBroadcastMidi(origin)) return;
		if (!notes.length) return showMidiStatus(tJam("jamMidiInvalid"));
		if (isBlockedByConcertHall()) {
			showConcertHallBlockedWarning();
			return;
		}
		const cdRem = checkBroadcastCooldown();
		if (cdRem > 0) return showMidiStatus(`⏳ ${tJam("jamBroadcastCooldown").replace("{s}", String(cdRem))}`);
		const blocker = findBlockingJamHost();
		if (blocker) return showMidiStatus(`⚠️ ${tJam("jamTooClose")} (${blocker})`);
		lastBroadcastStartAt = Date.now();
		playNoteSequence(notes, { broadcastNotes: true });
	};
	const midiBtn = document.createElement("button");
	midiBtn.type = "button";
	midiBtn.className = "spkmod-jam-ctrl";
	updateMidiButton();
	midiBtn.onclick = (e) => {
		e.stopPropagation();
		if (midiBroadcast) return stopMidiBroadcast(true);
		if (window.spkmodMusicJamEnabled === false) return;
		if (rhythmState.open) setRhythmMode(false);
		const info = getMyInfo();
		if (info.level < 3 || !info.username || info.username === "Anonymous") return showMidiStatus(tJam("jamLevelRequired"));
		if (isBlockedByConcertHall()) return showConcertHallBlockedWarning();
		midiInput.click();
	};

	const stopBtn = document.createElement("button");
	stopBtn.type = "button";
	stopBtn.className = "spkmod-jam-ctrl";
	stopBtn.style.cssText = "border-color:#ef4444;color:#fca5a5;";
	stopBtn.textContent = "⏹ " + tJam("jamStop");
	stopBtn.onclick = (e) => { e.stopPropagation(); stopSongs(true); };

	const randomBtn = document.createElement("button");
	randomBtn.type = "button";
	randomBtn.className = "spkmod-jam-ctrl";
	randomBtn.textContent = "🎲";
	randomBtn.title = tJamFmt("jamRandomTip", "Play random song from list");
	randomBtn.onclick = (e) => {
		e.stopPropagation();
		const ids = [...songBtnMap.keys()];
		if (!ids.length) return;
		const pool = ids.length > 1 ? ids.filter(id => id !== state.localSongId) : ids;
		const pick = pool[Math.floor(Math.random() * pool.length)];
		playSong(pick, true);
	};

	const songDurationCache = (() => {
		try {
			const raw = JSON.parse(lsGet("spkmod-jam-durations", "{}"));
			return (raw && typeof raw === "object") ? raw : {};
		} catch (_) { return {}; }
	})();
	function fmtSongDur(sec) {
		const s = Math.max(0, Math.round(Number(sec) || 0));
		if (!s) return "";
		return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
	}
	function recordSongDuration(songId, notes) {
		if (!songId || !Array.isArray(notes) || !notes.length) return;
		let maxEnd = 0;
		for (let i = 0; i < notes.length; i++) {
			const end = (notes[i][1] || 0) + (notes[i][2] || 0);
			if (end > maxEnd) maxEnd = end;
		}
		const sec = Math.max(1, Math.round(maxEnd / 1000));
		if (songDurationCache[songId] === sec) return;
		songDurationCache[songId] = sec;
		lsSet("spkmod-jam-durations", JSON.stringify(songDurationCache));
		const btn = songBtnMap.get(songId);
		const durEl = btn && btn.querySelector ? btn.querySelector(".spkmod-jam-song-dur") : null;
		if (durEl) durEl.textContent = fmtSongDur(sec);
	}

	const songQueue = [];
	let repeatMode = lsGet("spkmod-jam-repeat", "off");
	if (!["off", "all", "one"].includes(repeatMode)) repeatMode = "off";
	let shuffleMode = lsGet("spkmod-jam-shuffle", "false") === "true";

	const repeatBtn = document.createElement("button");
	repeatBtn.type = "button";
	const syncRepeatBtn = () => {
		repeatBtn.className = "spkmod-jam-ctrl" + (repeatMode !== "off" ? " active" : "");
		repeatBtn.textContent = repeatMode === "one" ? "🔂" : "🔁";
		repeatBtn.title = tJamFmt("jamRepeatTip", "Repeat: {0} (click to cycle)", repeatMode.toUpperCase());
	};
	syncRepeatBtn();
	repeatBtn.onclick = (e) => {
		e.stopPropagation();
		repeatMode = repeatMode === "off" ? "all" : (repeatMode === "all" ? "one" : "off");
		lsSet("spkmod-jam-repeat", repeatMode);
		syncRepeatBtn();
	};

	const shuffleBtn = document.createElement("button");
	shuffleBtn.type = "button";
	const syncShuffleBtn = () => {
		shuffleBtn.className = "spkmod-jam-ctrl" + (shuffleMode ? " active" : "");
		shuffleBtn.textContent = "🔀";
		shuffleBtn.title = tJamFmt("jamShuffleTip", "Shuffle: {0}", shuffleMode ? "ON" : "OFF");
	};
	syncShuffleBtn();
	shuffleBtn.onclick = (e) => {
		e.stopPropagation();
		shuffleMode = !shuffleMode;
		lsSet("spkmod-jam-shuffle", shuffleMode ? "true" : "false");
		syncShuffleBtn();
	};

	const queueBtn = document.createElement("button");
	queueBtn.type = "button";
	queueBtn.className = "spkmod-jam-ctrl";
	const queueBox = document.createElement("div");
	queueBox.style.cssText = "display:none;flex-direction:column;gap:3px;max-height:110px;overflow-y:auto;background:rgba(15,23,42,0.92);border:1px solid #475569;border-radius:6px;padding:5px 7px;font-size:10.5px;color:#e2e8f0;";
	const syncQueueUi = () => {
		queueBtn.textContent = `📋 ${songQueue.length}`;
		queueBtn.title = tJamFmt("jamQueueTip", "Queue ({0}) — click to toggle", songQueue.length);
		queueBtn.classList.toggle("active", songQueue.length > 0);
		queueBox.innerHTML = "";
		if (songQueue.length === 0) {
			queueBox.textContent = tJamFmt("jamQueueEmpty", "Queue is empty — click + on any song to queue it.");
			return;
		}
		const hdr = document.createElement("div");
		hdr.style.cssText = "display:flex;justify-content:space-between;align-items:center;font-weight:800;color:#fde68a;";
		const ht = document.createElement("span");
		ht.textContent = tJamFmt("jamUpNext", "Up Next ({0})", songQueue.length);
		const clr = document.createElement("button");
		clr.type = "button";
		clr.textContent = tJamFmt("jamClear", "Clear");
		clr.style.cssText = "background:#7f1d1d;border:0;color:#fff;border-radius:4px;padding:1px 6px;font-size:10px;cursor:pointer;";
		clr.onclick = (ev) => { ev.stopPropagation(); songQueue.length = 0; syncQueueUi(); };
		hdr.append(ht, clr);
		queueBox.appendChild(hdr);
		songQueue.forEach((qid, qi) => {
			const row = document.createElement("div");
			row.style.cssText = "display:flex;align-items:center;justify-content:space-between;gap:6px;";
			const t = document.createElement("span");
			t.textContent = `${qi + 1}. ${getSongLabel(qid)}`;
			t.style.cssText = "flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;";
			const rm = document.createElement("button");
			rm.type = "button";
			rm.textContent = "×";
			rm.style.cssText = "background:none;border:0;color:#fca5a5;cursor:pointer;font-weight:900;padding:0 3px;";
			rm.onclick = (ev) => { ev.stopPropagation(); songQueue.splice(qi, 1); syncQueueUi(); };
			row.append(t, rm);
			queueBox.appendChild(row);
		});
		// Saved Setlists footer
		let setlists = {};
		try { setlists = JSON.parse(lsGet("spkmod-jam-setlists", "{}") || "{}") || {}; } catch (_) {}
		const slRow = document.createElement("div");
		slRow.style.cssText = "display:flex;flex-wrap:wrap;gap:4px;align-items:center;border-top:1px solid rgba(148,163,184,0.25);padding-top:4px;margin-top:2px;";
		const saveSlBtn = document.createElement("button");
		saveSlBtn.type = "button";
		saveSlBtn.textContent = tJamFmt("jamSaveSetlist", "💾 Save Setlist");
		saveSlBtn.style.cssText = "background:#1e3a8a;border:0;color:#e0f2fe;border-radius:4px;padding:1px 6px;font-size:10px;cursor:pointer;font-weight:700;";
		saveSlBtn.onclick = (ev) => {
			ev.stopPropagation();
			if (!songQueue.length) { showMidiStatus(tJamFmt("jamQueueEmpty", "Queue is empty — click + on any song to queue it.")); return; }
			const nm = (window.prompt(tJamFmt("jamSetlistPrompt", "Setlist name (e.g. Rock Night):")) || "").trim();
			if (!nm) return;
			setlists[nm] = [...songQueue];
			lsSet("spkmod-jam-setlists", JSON.stringify(setlists));
			window.dispatchEvent(new CustomEvent("spkmod-cloud-data-changed"));
			syncQueueUi();
		};
		slRow.appendChild(saveSlBtn);
		for (const slName of Object.keys(setlists)) {
			const pill = document.createElement("span");
			pill.style.cssText = "display:inline-flex;align-items:center;gap:2px;background:#334155;color:#fde68a;border-radius:4px;padding:1px 5px;font-size:10px;cursor:pointer;";
			pill.textContent = `${slName} (${(setlists[slName] || []).length})`;
			pill.title = "Click to load setlist into queue";
			pill.onclick = (ev) => {
				ev.stopPropagation();
				if (Array.isArray(setlists[slName])) {
					songQueue.length = 0;
					songQueue.push(...setlists[slName]);
					syncQueueUi();
					showMidiStatus(tJamFmt("jamSetlistLoaded", "Loaded setlist: {0}", slName));
				}
			};
			const delSl = document.createElement("button");
			delSl.type = "button"; delSl.textContent = "×";
			delSl.style.cssText = "background:none;border:0;color:#fca5a5;cursor:pointer;padding:0 1px;font-weight:900;";
			delSl.onclick = (ev) => {
				ev.stopPropagation();
				delete setlists[slName];
				lsSet("spkmod-jam-setlists", JSON.stringify(setlists));
				window.dispatchEvent(new CustomEvent("spkmod-cloud-data-changed"));
				syncQueueUi();
			};
			pill.appendChild(delSl);
			slRow.appendChild(pill);
		}
		queueBox.appendChild(slRow);
	};
	syncQueueUi();
	queueBtn.onclick = (e) => {
		e.stopPropagation();
		queueBox.style.display = queueBox.style.display === "none" ? "flex" : "none";
		syncQueueUi();
	};

	function handleSongEndedAutoPlay(finishedSongId, wasBroadcast) {
		if (repeatMode === "one" && finishedSongId) {
			setTimeout(() => playSong(finishedSongId, wasBroadcast), 180);
			return;
		}
		if (songQueue.length > 0) {
			const nextId = songQueue.shift();
			syncQueueUi();
			if (nextId) setTimeout(() => playSong(nextId, wasBroadcast), 250);
			return;
		}
		if (repeatMode === "all" || shuffleMode) {
			const ids = [...songBtnMap.keys()];
			if (!ids.length) return;
			let nextId = "";
			if (shuffleMode) {
				const pool = ids.length > 1 ? ids.filter(id => id !== finishedSongId) : ids;
				nextId = pool[Math.floor(Math.random() * pool.length)];
			} else {
				const curIdx = ids.indexOf(finishedSongId);
				nextId = ids[(curIdx + 1) % ids.length];
			}
			if (nextId) setTimeout(() => playSong(nextId, wasBroadcast), 250);
		}
	}

	const reverbBtn = document.createElement("button");
	reverbBtn.type = "button";
	const syncReverbBtn = () => {
		reverbBtn.className = "spkmod-jam-ctrl" + (state.reverbOn ? " active" : "");
		reverbBtn.textContent = "🌊";
		reverbBtn.title = tJamFmt("jamReverbTip", "Concert Hall Reverb: {0}", state.reverbOn ? "ON" : "OFF");
	};
	syncReverbBtn();
	reverbBtn.onclick = (e) => {
		e.stopPropagation();
		state.reverbOn = !state.reverbOn;
		lsSet("spkmod-jam-reverb", state.reverbOn ? "true" : "false");
		if (state.reverbWet && state.audioCtx) {
			try { state.reverbWet.gain.setTargetAtTime(state.reverbOn ? 0.24 : 0.0001, state.audioCtx.currentTime, 0.04); }
			catch (_) { state.reverbWet.gain.value = state.reverbOn ? 0.24 : 0.0001; }
		}
		syncReverbBtn();
	};

	libActions.append(reverbBtn, shuffleBtn, repeatBtn, queueBtn, randomBtn, midiBtn, midiInput, stopBtn);
	head.insertBefore(libActions, closeBtn);
	libHead.append(tabsWrap, songSearchInput, searchClearBtn);

	const nowPlayingBar = document.createElement("div");
	nowPlayingBar.className = "spkmod-jam-now-playing";
	nowPlayingBar.style.flexDirection = "column";
	nowPlayingBar.style.alignItems = "stretch";
	nowPlayingBar.style.gap = "4px";
	const nowPlayingTop = document.createElement("div");
	nowPlayingTop.style.cssText = "display:flex;align-items:center;justify-content:space-between;gap:6px;width:100%;";
	const nowPlayingTxt = document.createElement("span");
	nowPlayingTxt.className = "spkmod-jam-now-playing-txt";
	const nowPlayingTimeTxt = document.createElement("span");
	nowPlayingTimeTxt.style.cssText = "font-size:10px;opacity:0.8;font-variant-numeric:tabular-nums;flex-shrink:0;";
	const nowPlayingStopBtn = document.createElement("button");
	nowPlayingStopBtn.type = "button";
	nowPlayingStopBtn.className = "spkmod-jam-ctrl";
	nowPlayingStopBtn.style.cssText = "height:20px;padding:0 6px;border-color:#ef4444;color:#fca5a5;flex-shrink:0;";
	nowPlayingStopBtn.textContent = "⏹";
	nowPlayingStopBtn.title = tJam("jamStop");
	nowPlayingStopBtn.onclick = (e) => { e.stopPropagation(); stopSongs(true); };
	nowPlayingTop.append(nowPlayingTxt, nowPlayingTimeTxt, nowPlayingStopBtn);
	const nowPlayingProgTrack = document.createElement("div");
	nowPlayingProgTrack.style.cssText = "width:100%;height:4px;border-radius:999px;background:rgba(255,255,255,0.12);overflow:hidden;";
	const nowPlayingProgFill = document.createElement("div");
	nowPlayingProgFill.style.cssText = "width:0%;height:100%;background:linear-gradient(90deg,#f472b6,#38bdf8);transition:width 0.35s linear;";
	nowPlayingProgTrack.appendChild(nowPlayingProgFill);
	nowPlayingBar.append(nowPlayingTop, nowPlayingProgTrack);
	setInterval(() => {
		if (document.hidden || !state.localSongId || !state.localSongStartTime) return;
		if (typeof modal !== "undefined" && modal?.classList?.contains("hidden")) return;
		const elapsedSec = Math.max(0, (performance.now() - state.localSongStartTime) / 1000);
		const totalSec = songDurationCache[state.localSongId] || 0;
		nowPlayingTimeTxt.textContent = totalSec > 0 ? `${fmtSongDur(elapsedSec)} / ${fmtSongDur(totalSec)}` : fmtSongDur(elapsedSec);
		nowPlayingProgFill.style.width = totalSec > 0 ? `${Math.min(100, (elapsedSec / totalSec) * 100).toFixed(1)}%` : "0%";
	}, 500);

	const songGridEl = document.createElement("div");
	songGridEl.className = "spkmod-jam-grid";
	songLibraryPanel.append(libHead, queueBox, nowPlayingBar, songGridEl);

	const favSongs = new Set();
	try {
		const savedFavs = JSON.parse(lsGet("spkmod-jam-favs", "[]"));
		if (Array.isArray(savedFavs)) {
			for (const fid of savedFavs) {
				if (typeof fid === "string" && fid) favSongs.add(fid);
			}
		}
	} catch (_) {}
	function saveFavSongs() {
		lsSet("spkmod-jam-favs", JSON.stringify([...favSongs]));
	}

	function updateSongTabLabels() {
		const trickcalName = typeof tCustom === "function" ? tCustom("jamTrickcalLabel", "Trickcal OST") : "Trickcal OST";
		const stageName = typeof tCustom === "function" ? tCustom("jamStageSpecialsLabel", "Stage Specials") : "Stage Specials";
		const classicalName = typeof tCustom === "function" ? tCustom("jamClassicalLabel", "Classical") : "Classical";
		let stageCount = 0;
		let classicalCount = 0;
		for (const id of Object.keys(STAGE_SPECIAL_SONGS)) {
			if (CLASSICAL_STAGE_SONG_IDS.has(id)) classicalCount++;
			else stageCount++;
		}
		tabTrickcal.textContent = `🎀 ${trickcalName} (${Object.keys(TRICKCAL_MIDI_SONGS).length})`;
		tabMusicBox.textContent = `🎁 ${tJam("jamSongsLabel")} (${Object.keys(SONGS).length})`;
		tabStage.textContent = `🎸 ${stageName} (${stageCount})`;
		tabClassical.textContent = `🎻 ${classicalName} (${classicalCount})`;
	}

	function updateSongTabStyles() {
		tabTrickcal.classList.toggle("active", activeSongTab === "trickcal");
		tabMusicBox.classList.toggle("active", activeSongTab === "musicbox");
		tabStage.classList.toggle("active", activeSongTab === "stage");
		tabClassical.classList.toggle("active", activeSongTab === "classical");
	}

	function syncPlayingSongHighlight() {
		for (const [id, btn] of songBtnMap) {
			btn.classList.toggle("is-playing", !!state.localSongId && state.localSongId === id);
			btn.classList.toggle("is-loading", !!state.loadingSongId && state.loadingSongId === id);
		}
		if (state.loadingSongId) {
			nowPlayingTxt.textContent = `⏳ ${tJamFmt("jamLoading", "Loading")}: ${getSongLabel(state.loadingSongId)}`;
			nowPlayingBar.style.display = "flex";
		} else if (state.localSongId) {
			nowPlayingTxt.textContent = `🎵 ${getSongLabel(state.localSongId)}`;
			nowPlayingBar.style.display = "flex";
		} else {
			nowPlayingBar.style.display = "none";
		}
	}

	const cleanSortTitle = (lbl) => String(lbl || "").replace(/^[^\p{L}\p{N}]+/u, "").trim();

	function renderSongGrid(resetScroll = false) {
		const prevScroll = songGridEl.scrollTop;
		songGridEl.innerHTML = "";
		songBtnMap.clear();
		const q = songSearchInput.value.trim().toLowerCase();
		const stageVisible = tabStage.style.display !== "none";
		const items = [];
		const pushCategory = (dict, cat, filterFn = null) => {
			for (const id of Object.keys(dict)) {
				if (filterFn && !filterFn(id)) continue;
				const label = getSongLabel(id);
				if (q && !label.toLowerCase().includes(q) && !id.toLowerCase().includes(q)) continue;
				const itemCat = (cat === "stage" && CLASSICAL_STAGE_SONG_IDS.has(id)) ? "classical" : cat;
				items.push({ id, label, cat: itemCat, fav: favSongs.has(id), classical: CLASSICAL_STAGE_SONG_IDS.has(id) });
			}
		};
		if (q) {
			pushCategory(TRICKCAL_MIDI_SONGS, "trickcal");
			if (tabMusicBox.style.display !== "none") pushCategory(SONGS, "musicbox");
			if (stageVisible) pushCategory(STAGE_SPECIAL_SONGS, "stage");
		} else if (activeSongTab === "trickcal") {
			pushCategory(TRICKCAL_MIDI_SONGS, "trickcal");
		} else if (activeSongTab === "musicbox") {
			pushCategory(SONGS, "musicbox");
		} else if (activeSongTab === "stage" && stageVisible) {
			pushCategory(STAGE_SPECIAL_SONGS, "stage", (id) => !CLASSICAL_STAGE_SONG_IDS.has(id));
		} else if (activeSongTab === "classical" && stageVisible) {
			pushCategory(STAGE_SPECIAL_SONGS, "classical", (id) => CLASSICAL_STAGE_SONG_IDS.has(id));
		}
		items.sort((a, b) => {
			if (a.fav !== b.fav) return a.fav ? -1 : 1;
			if (a.classical !== b.classical) return a.classical ? 1 : -1;
			return cleanSortTitle(a.label).localeCompare(cleanSortTitle(b.label));
		});
		songSearchInput.title = q ? `${items.length} matching song(s)` : "";
		if (items.length === 0) {
			const empty = document.createElement("div");
			empty.className = "spkmod-jam-grid-empty";
			empty.textContent = q ? tJamFmt("jamNoMatchingSongs", "No matching songs") : "—";
			songGridEl.appendChild(empty);
			songGridEl.scrollTop = 0;
			syncPlayingSongHighlight();
			return;
		}
		const catIcon = (c) => c === "trickcal" ? "🎀 " : (c === "classical" ? "🎻 " : (c === "stage" ? "🎸 " : "🎁 "));
		for (const item of items) {
			const btn = document.createElement("button");
			btn.type = "button";
			btn.className = "spkmod-jam-song-btn"
				+ (item.cat === "trickcal" ? " is-trickcal" : ((item.cat === "stage" || item.cat === "classical") ? " is-stage" : ""))
				+ (state.localSongId === item.id ? " is-playing" : "")
				+ (state.loadingSongId === item.id ? " is-loading" : "");
			const titleSpan = document.createElement("span");
			titleSpan.className = "spkmod-jam-song-title";
			titleSpan.textContent = (q ? catIcon(item.cat) : "") + item.label;
			const durSpan = document.createElement("span");
			durSpan.className = "spkmod-jam-song-dur";
			durSpan.style.cssText = "flex:0 0 auto;font-size:9.5px;opacity:0.62;font-variant-numeric:tabular-nums;";
			durSpan.textContent = songDurationCache[item.id] ? fmtSongDur(songDurationCache[item.id]) : "";
			const qAddSpan = document.createElement("span");
			qAddSpan.className = "spkmod-jam-song-fav";
			qAddSpan.textContent = "+";
			qAddSpan.title = tJamFmt("jamAddToQueue", "Add to queue");
			qAddSpan.onclick = (e) => {
				e.stopPropagation();
				songQueue.push(item.id);
				syncQueueUi();
				showMidiStatus(`Queued: ${item.label} (#${songQueue.length})`);
			};
			const favSpan = document.createElement("span");
			favSpan.className = "spkmod-jam-song-fav" + (item.fav ? " is-fav" : "");
			favSpan.textContent = item.fav ? "★" : "☆";
			favSpan.title = item.fav ? tJamFmt("jamRemoveFav", "Remove favorite") : tJamFmt("jamPinFav", "Pin to top");
			favSpan.onclick = (e) => {
				e.stopPropagation();
				if (favSongs.has(item.id)) favSongs.delete(item.id);
				else favSongs.add(item.id);
				saveFavSongs();
				renderSongGrid(false);
			};
			btn.title = item.label;
			btn.onclick = (e) => { e.stopPropagation(); playSong(item.id, true); };
			btn.append(titleSpan, durSpan, qAddSpan, favSpan);
			songBtnMap.set(item.id, btn);
			songGridEl.appendChild(btn);
		}
		songGridEl.scrollTop = resetScroll ? 0 : prevScroll;
		syncPlayingSongHighlight();
	}

	function rebuildStageSpecialButtons() {
		updateSongTabLabels();
		if (activeSongTab === "stage" || activeSongTab === "classical" || songSearchInput.value.trim()) {
			renderSongGrid();
		}
		if (typeof rhythmSongSel !== "undefined") {
			const existing = new Set([...rhythmSongSel.options].map(o => o.value));
			for (const [id] of Object.entries(STAGE_SPECIAL_SONGS)) {
				if (!existing.has(id)) {
					const o = document.createElement("option");
					o.value = id; o.textContent = getSongLabel(id);
					rhythmSongSel.appendChild(o);
				}
			}
		}
	}
	updateSongTabLabels();
	updateSongTabStyles();
	renderSongGrid();

	const playersBar = document.createElement("div");
	playersBar.className = "spkmod-jam-players";
	function renderPlayersList() {
		playersBar.innerHTML = "";
		if (state.recentPlayers.size === 0) {
			const empty = document.createElement("span");
			empty.textContent = tJam("jamEmptyPlayers");
			playersBar.appendChild(empty);
			return;
		}
		for (const p of state.recentPlayers.values()) {
			const isMuted = state.mutedPlayers.has(p.key);
			const isFocused = !isMuted && state.focusedPlayerKey === p.key;
			const pill = document.createElement("button");
			pill.type = "button";
			pill.className = "spkmod-jam-player-pill" + (isMuted ? " muted" : "");
			if (isFocused) {
				pill.style.borderColor = "#2dd4bf";
				pill.style.background = "rgba(13,148,136,0.28)";
				pill.style.color = "#ccfbf1";
			}
			pill.textContent = (isMuted ? "🔇 " : (isFocused ? "🎯 " : "🔊 ")) + p.name;
			pill.title = isMuted
				? tJam("jamUnmute")
				: (typeof tCustom === "function" ? tCustom("jamFocusTip", "Click to listen only to this performer (click again to mute)") : "Click to listen only to this performer (click again to mute)");
			pill.onclick = (e) => {
				e.stopPropagation();
				if (state.mutedPlayers.has(p.key)) {
					state.mutedPlayers.delete(p.key);
					state.focusedPlayerKey = p.key;
				} else if (state.focusedPlayerKey === p.key) {
					state.mutedPlayers.add(p.key);
					state.focusedPlayerKey = "";
				} else {
					state.focusedPlayerKey = p.key;
				}
				renderPlayersList();
			};
			playersBar.appendChild(pill);
		}
	}
	renderPlayersList();

	let joinPromptLeaderKey = "";
	const joinPromptBanner = document.createElement("div");
	joinPromptBanner.className = "spkmod-jam-piano-only";
	joinPromptBanner.style.cssText = "display:none;align-items:center;justify-content:space-between;gap:10px;padding:8px 12px;border-radius:9px;font-size:12px;font-weight:800;";
	const joinPromptTxt = document.createElement("span");
	joinPromptTxt.style.cssText = "flex:1;min-width:0;line-height:1.3;";
	const joinPromptBtn = document.createElement("button");
	joinPromptBtn.type = "button";
	joinPromptBtn.className = "spkmod-jam-join-cta";
	joinPromptBtn.style.flexShrink = "0";
	joinPromptBtn.onclick = (e) => {
		e.stopPropagation();
		if (joinPromptLeaderKey) joinRemoteJam(joinPromptLeaderKey, false);
	};
	joinPromptBanner.append(joinPromptTxt, joinPromptBtn);

	function updateJoinPromptBanner() {
		if (typeof joinPromptBanner === "undefined") return;
		if (state.joinedLeaderKey || state.songIntervals.size > 0) {
			joinPromptLeaderKey = "";
			joinPromptBanner.style.display = "none";
			return;
		}
		const pk = getPrimaryRemoteSongKey();
		const active = pk ? state.activeRemoteSongs.get(pk) : null;
		if (active && Array.isArray(active.notes) && active.notes.length > 0 && !isBlockedFromJoiningConcertHall()) {
			joinPromptLeaderKey = pk;
			joinPromptTxt.textContent = "🎸 " + (active.name || "Host") + (active.songId ? " · " + getSongLabel(active.songId) : "");
			joinPromptBtn.textContent = "🎸 " + tJam("jamJoinJam");
			joinPromptBtn.style.display = "";
			joinPromptBanner.style.background = "linear-gradient(90deg, rgba(6,95,70,0.72), rgba(14,116,144,0.72))";
			joinPromptBanner.style.border = "1.5px solid #34d399";
			joinPromptBanner.style.color = "#ecfdf5";
			joinPromptBanner.style.display = "flex";
		} else if (isBlockedByConcertHall()) {
			joinPromptLeaderKey = "";
			joinPromptTxt.textContent = "🎸 " + tJam("jamConcertMemberWaitHint");
			joinPromptBtn.style.display = "none";
			joinPromptBanner.style.background = "rgba(30,41,59,0.88)";
			joinPromptBanner.style.border = "1.5px solid #38bdf8";
			joinPromptBanner.style.color = "#bae6fd";
			joinPromptBanner.style.display = "flex";
		} else {
			joinPromptLeaderKey = "";
			joinPromptBanner.style.display = "none";
		}
	}

	const joinedBanner = document.createElement("div");
	joinedBanner.className = "spkmod-jam-piano-only";
	joinedBanner.style.cssText = "display:none;flex-direction:column;gap:6px;padding:7px 10px;border-radius:8px;background:linear-gradient(90deg,rgba(14,116,144,0.45),rgba(131,24,67,0.45));border:1.5px solid #38bdf8;color:#e0f2fe;font-size:11.5px;font-weight:800;";
	const joinedTopRow = document.createElement("div");
	joinedTopRow.style.cssText = "display:flex;align-items:center;justify-content:space-between;gap:8px;width:100%;";
	const joinedBannerTxt = document.createElement("span");
	const joinedLeaveBtn = document.createElement("button");
	joinedLeaveBtn.type = "button";
	joinedLeaveBtn.style.cssText = "background:#7f1d1d;border:1px solid #f87171;color:#fff;border-radius:6px;padding:2px 9px;font-size:10.5px;font-weight:800;cursor:pointer;flex-shrink:0;";
	joinedLeaveBtn.onclick = (e) => {
		e.stopPropagation();
		if (state.joinedLeaderKey && state.joinedSongId && isLocalOnConcertStage()) {
			declinedStageAutoJoinSong = `${state.joinedLeaderKey}:${state.joinedSongId}`;
		}
		stopLocalSongs(true);
	};
	joinedTopRow.append(joinedBannerTxt, joinedLeaveBtn);
	const joinedInstGrid = document.createElement("div");
	joinedInstGrid.style.cssText = "display:flex;flex-wrap:wrap;gap:4px;width:100%;";
	const joinedInstBtns = [];
	function syncJoinedInstButtons() {
		for (const item of joinedInstBtns) {
			const active = item.id === state.instrument;
			item.btn.style.background = active ? "linear-gradient(135deg,#0e7490,#be185d)" : "rgba(15,23,42,0.75)";
			item.btn.style.borderColor = active ? "#67e8f9" : "#475569";
			item.btn.style.color = active ? "#ffffff" : "#cbd5e1";
		}
	}
	for (const inst of INSTRUMENTS) {
		const b = document.createElement("button");
		b.type = "button";
		b.textContent = getInstrumentLabel(inst.id);
		b.style.cssText = "border:1px solid #475569;border-radius:6px;padding:3px 7px;font-size:10.5px;font-weight:700;cursor:pointer;transition:transform 0.08s;";
		b.onclick = (e) => { e.stopPropagation(); setInstrument(inst.id); };
		joinedInstBtns.push({ id: inst.id, btn: b });
		joinedInstGrid.appendChild(b);
	}
	syncJoinedInstButtons();
	joinedBanner.append(joinedTopRow, joinedInstGrid);

	function updateJoinedUi() {
		if (typeof joinedBanner === "undefined") return;
		if (state.joinedLeaderKey) {
			const active = state.activeRemoteSongs.get(state.joinedLeaderKey);
			const hostName = active?.name || "Host";
			const songLbl = active?.songId ? ` · ${getSongLabel(active.songId)}` : "";
			joinedBannerTxt.textContent = `🎸 ${tJam("jamJoinedWith")} ${hostName}${songLbl}`;
			joinedLeaveBtn.textContent = `🚪 ${tJam("jamLeave")}`;
			syncJoinedInstButtons();
			joinedBanner.style.display = "flex";
			const isConcertLeader = isLocalOnConcertStage() && !!window.spkmodConcertStage?.isLocalPartyLeader?.();
			if (typeof songLibraryPanel !== "undefined") songLibraryPanel.style.display = isConcertLeader ? "" : "none";
			updateStageSpecialsVisibility();
			modal.classList.add("spkmod-jam-joined");
		} else {
			joinedBanner.style.display = "none";
			if (typeof songLibraryPanel !== "undefined") songLibraryPanel.style.display = "";
			updateStageSpecialsVisibility();
			modal.classList.remove("spkmod-jam-joined");
		}
		syncPlayingSongHighlight();
		updateJoinPromptBanner();
	}

	const statusEl = document.createElement("div");
	statusEl.style.cssText = "display:none;color:#fca5a5;font-size:10.5px;text-align:center;";

	const midiReminderEl = document.createElement("div");
	midiReminderEl.className = "spkmod-jam-piano-only";
	midiReminderEl.style.cssText = "color:#94a3b8;font-size:10px;text-align:center;line-height:1.3;padding:2px 4px;";
	midiReminderEl.textContent = tJam("jamMidiReminder");

	modalBody.append(joinPromptBanner, joinedBanner, controls, pianoEl, songLibraryPanel, playersBar, statusEl, midiReminderEl);
	modal.append(head, modalBody);
	document.body.appendChild(modal);

	setTimeout(() => {
		if (typeof makeDraggable === "function") makeDraggable(modal, [head, titleEl]);
	}, 100);

	// Prevent <select>/<button> inside modal from holding focus and bypassing key capture
	modal.addEventListener("change", (e) => {
		if (e.target && e.target.tagName === "SELECT") e.target.blur();
	});
	modal.addEventListener("click", (e) => {
		const btn = e.target && e.target.closest ? e.target.closest("button") : null;
		if (btn) btn.blur();
	});

	window.spkmodIsPianoCapturingKeys = () => (!rhythmModal.classList.contains("hidden") && rhythmState.playing) || (!modal.classList.contains("hidden") && state.pcKeysEnabled);

	// PC keyboard input when Rhythm or Piano modal is open & not typing in an input
	const capturedCodes = new Set();
	const MOVE_CODES = new Set(["KeyW", "KeyA", "KeyS", "KeyD"]);

	window.addEventListener("keydown", (e) => {
		const rhythmOpen = !rhythmModal.classList.contains("hidden");
		const jamOpen = !modal.classList.contains("hidden");
		if (!rhythmOpen && !jamOpen) return;
		if (e.ctrlKey || e.metaKey || e.altKey) return;
		const tag = (e.target && e.target.tagName) ? e.target.tagName.toLowerCase() : "";
		if (tag === "textarea" || e.target?.isContentEditable) return;
		if (tag === "input") {
			const inputType = (e.target.type || "").toLowerCase();
			if (!["checkbox", "range", "button", "radio"].includes(inputType)) return;
			if (modal.contains(e.target) || rhythmModal.contains(e.target)) {
				e.target.blur();
			} else {
				return;
			}
		}
		if (tag === "select") {
			if (modal.contains(e.target) || rhythmModal.contains(e.target)) {
				e.target.blur();
			} else {
				return;
			}
		}
		const isAlphaNum = /^Key[A-Z]$|^Digit[0-9]$/.test(e.code);
		if (rhythmOpen && rhythmState.playing) {
			if (getRhythmMode().codes[e.code] !== undefined) {
				e.preventDefault();
				e.stopImmediatePropagation();
				capturedCodes.add(e.code);
				if (!e.repeat) hitRhythmLane(getRhythmMode().codes[e.code]);
				return;
			}
			if (isAlphaNum) {
				e.preventDefault();
				e.stopImmediatePropagation();
				capturedCodes.add(e.code);
				return;
			}
		}
		if (!jamOpen || !state.pcKeysEnabled || (typeof pianoEl !== "undefined" && pianoEl && pianoEl.style.display === "none")) return;
		if (state.songIntervals.size > 0 && MOVE_CODES.has(e.code)) return;
		const off = CODE_TO_OFFSET[e.code];
		if (off === undefined) {
			if (isAlphaNum) {
				e.preventDefault();
				e.stopImmediatePropagation();
				capturedCodes.add(e.code);
			}
			return;
		}
		e.preventDefault();
		e.stopImmediatePropagation();
		capturedCodes.add(e.code);
		if (e.repeat) return;
		const midi = 60 + state.octaveShift * 12 + off;
		state.heldKeys.set(e.code, midi);
		triggerLocalNote(midi, 420);
	}, true);

	window.addEventListener("keypress", (e) => {
		if (capturedCodes.has(e.code)) {
			e.preventDefault();
			e.stopImmediatePropagation();
		}
	}, true);

	window.addEventListener("keyup", (e) => {
		state.heldKeys.delete(e.code);
		if (capturedCodes.delete(e.code)) {
			e.preventDefault();
			e.stopImmediatePropagation();
		}
	}, true);

	window.addEventListener("blur", () => {
		capturedCodes.clear();
		state.heldKeys.clear();
	});

	function getInstrumentLabel(instId) {
		const inst = INSTRUMENTS.find(i => i.id === instId);
		const fallback = inst ? inst.label : instId;
		return typeof tCustom === "function" ? tCustom("jamInst_" + instId, fallback) : fallback;
	}

	function getSongLabel(songId) {
		const fallback = (TRICKCAL_MIDI_SONGS[songId] || STAGE_SPECIAL_SONGS[songId] || SONGS[songId])?.label || songId;
		return typeof tCustom === "function" ? tCustom("jamSong_" + songId, fallback) : fallback;
	}

	function setStageLock(locked) {
		const next = !!locked;
		if (state.stageLocked === next) return;
		state.stageLocked = next;
		if (next) {
			closeBtn.disabled = true;
			closeBtn.style.opacity = "0.35";
			closeBtn.style.cursor = "not-allowed";
			closeBtn.title = typeof tCustom === "function"
				? tCustom("jamStageLockedTip", "Leave the concert stage to close")
				: "Leave the concert stage to close";
			if (window.spkmodMusicJamEnabled !== false && modal.classList.contains("hidden")) {
				toggleModal(true);
			}
		} else {
			closeBtn.disabled = false;
			closeBtn.style.opacity = "";
			closeBtn.style.cursor = "";
			closeBtn.title = "";
		}
		updateJoinedUi();
	}

	function toggleModal(force) {
		const willShow = typeof force === "boolean" ? force : modal.classList.contains("hidden");
		if (!willShow && state.stageLocked) return;
		modal.classList.toggle("hidden", !willShow);
		if (!willShow) {
			if ((state.songIntervals.size > 0 || state.localSongBroadcasting) && !(state.joinedLeaderKey && isLocalOnConcertStage())) stopLocalSongs(true);
		} else {
			syncStageUi();
			if (typeof bringToFront === "function") bringToFront(modal);
			if (!modal.dataset.userDragged) {
				const initW = modal.classList.contains("spkmod-jam-big-keys") ? Math.min(window.innerWidth * 0.94, 960) : Math.min(window.innerWidth * 0.96, 640);
				modal.style.left = Math.max(12, Math.round((window.innerWidth - initW) / 2)) + "px";
				modal.style.top = Math.max(48, Math.round(window.innerHeight * 0.18)) + "px";
			}
			ensureAudioCtx();
			syncSse();
		}
	}

	function toggleRhythmModal(force) {
		const willShow = typeof force === "boolean" ? force : rhythmModal.classList.contains("hidden");
		setRhythmMode(willShow);
	}

	function updateI18n() {
		const inConcertArea = isLocalOnConcertStage() || isBlockedByConcertHall();
		titleEl.textContent = inConcertArea
			? "🎸 " + (typeof tCustom === "function" ? tCustom("jamConcertManagerTitle", "Concert Manager") : "Concert Manager")
			: "🎹 " + tJam("jamTitle");
		if (typeof minBtn !== "undefined" && minBtn) {
			minBtn.title = modalMinimized
				? (typeof tCustom === "function" ? tCustom("jamRestoreTip", "Restore") : "Restore")
				: (typeof tCustom === "function" ? tCustom("jamMinimizeTip", "Minimize") : "Minimize");
		}
		if (typeof rhythmTitleEl !== "undefined") rhythmTitleEl.textContent = "🎼 " + tJam("jamRhythm") + " (4K/5K)";
		updateOctLabel();
		updateKeysBtn();
		updateBigKeysBtn();
		syncLabel.textContent = tJam("jamLiveSync");
		updateSongTabLabels();
		songSearchInput.placeholder = tJam("jamSearchPlaceholder");
		renderSongGrid();
		for (const o of rhythmSongSel.options) o.textContent = formatRhythmSongOption(o.value);
		if (typeof syncRhythmOffsetLbl === "function") syncRhythmOffsetLbl();
		for (const o of instSel.options) o.textContent = getInstrumentLabel(o.value);
		if (typeof rhythmInstSel !== "undefined") {
			for (const o of rhythmInstSel.options) o.textContent = getInstrumentLabel(o.value);
		}
		if (nearbyPillInstSel) {
			nearbyPillInstSel.title = tJam("jamInstrument");
			for (const o of nearbyPillInstSel.options) o.textContent = getInstrumentLabel(o.value);
		}
		for (const item of joinedInstBtns) item.btn.textContent = getInstrumentLabel(item.id);
		stopBtn.textContent = "⏹ " + tJam("jamStop");
		ROLE_OPTS.forEach(([, rk, rfb], i) => { if (roleSel.options[i]) roleSel.options[i].textContent = tJamFmt(rk, rfb); });
		roleSel.title = tJamFmt("jamRoleTip", "Band Part Splitter (splits MIDI notes by pitch range for group jams)");
		randomBtn.title = tJamFmt("jamRandomTip", "Play random song from list");
		syncReverbBtn();
		syncShuffleBtn();
		syncRepeatBtn();
		syncQueueUi();
		syncPlayingSongHighlight();
		updateMidiButton();
		rhythmToggleBtn.textContent = "🎮 " + tJam("jamRhythm");
		rhythmPlayBtn.textContent = rhythmState.playing ? ("⏹ " + tJam("jamRhythmStop")) : ("▶ " + tJam("jamRhythmPlay"));
		rhythmRankBtn.title = tJam("jamRhythmRanks");
		for (const o of rhythmDiffSel.options) {
			o.textContent = tJam("jamDiff" + o.value.charAt(0).toUpperCase() + o.value.slice(1));
		}
		updateRhythmHud();
		renderPlayersList();
		updateJoinedUi();
		updateJoinPromptBanner();
		midiReminderEl.textContent = tJam("jamMidiReminder");
		if (state.stageLocked) {
			closeBtn.title = typeof tCustom === "function"
				? tCustom("jamStageLockedTip", "Leave the concert stage to close")
				: "Leave the concert stage to close";
		}
		if (typeof lunPanelElements !== "undefined" && lunPanelElements.jamBtn) {
			if (typeof setSpkmodRichTooltip === "function") {
				setSpkmodRichTooltip(lunPanelElements.jamBtn, "🎹 " + tJam("jamBtnTooltip"));
			} else {
				lunPanelElements.jamBtn.title = tJam("jamBtnTooltip");
			}
		}
		if (typeof lunPanelElements !== "undefined" && lunPanelElements.rhythmBtn) {
			if (typeof setSpkmodRichTooltip === "function") {
				setSpkmodRichTooltip(lunPanelElements.rhythmBtn, "🎼 " + tJam("jamRhythm") + " (4K/5K)");
			} else {
				lunPanelElements.rhythmBtn.title = tJam("jamRhythm") + " (4K/5K)";
			}
		}
	}

	if (typeof spkmodI18nRenderers !== "undefined") {
		spkmodI18nRenderers.push(updateI18n);
	}

	window.spkmodSetMusicJamEnabled = (enabled) => {
		const on = !!enabled;
		window.spkmodMusicJamEnabled = on;
		try { localStorage.setItem("spkmod-music-jam-enabled", on ? "true" : "false"); } catch (_) {}
		if (typeof lunPanelElements !== "undefined") {
			if (lunPanelElements.musicJamToggleInput) lunPanelElements.musicJamToggleInput.checked = on;
			if (lunPanelElements.jamBtn) lunPanelElements.jamBtn.classList.toggle("hidden", !on);
		}
		if (!on) {
			stopSongs(true);
			setStageLock(false);
			toggleModal(false);
			if (nearbyPillEl) nearbyPillEl.style.display = "none";
		}
		syncSse();
	};
	setTimeout(() => {
		if (window.spkmodMusicJamEnabled === false && typeof lunPanelElements !== "undefined") {
			if (lunPanelElements.jamBtn) lunPanelElements.jamBtn.classList.toggle("hidden", true);
		}
	}, 400);

	function getDebugInfo() {
		return {
			sseState: state.sse ? (["CONNECTING", "OPEN", "CLOSED"][state.sse.readyState] || String(state.sse.readyState)) : "NONE",
			sseRoom: state.sseRoom || "—",
			listeners: state.listeners || 0,
			localSongId: state.localSongId || "—",
			activeRemoteSongsCount: state.activeRemoteSongs.size,
			remoteSongs: [...state.activeRemoteSongs.values()].map(s => `${s.name}:${s.songId}`),
			queueLen: songQueue.length,
			repeatMode,
			shuffleMode
		};
	}

	window.spkmodToggleMusicJamModal = toggleModal;
	window.spkmodToggleRhythmModal = toggleRhythmModal;
	return { toggleModal, toggleRhythmModal, setStageLock, syncStageUi, getSongLabel, playSong, stopSongs, getAudioSpectrum, getDebugInfo, state };
})();
window.spkmodMusicJam = spkmodMusicJam;
