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
const spkmodProfileHub = (() => {
	function tPr(key, ...args) {
		return typeof t === "function" ? t(key, ...args) : key;
	}

	const ACHIEVEMENTS = [
		{ id: "darknet", icon: "💬", name: "DarkNet Regular", desc: "Post on DarkNet BBS", title: "DarkNet Regular" },
		{ id: "musician", icon: "🎹", name: "Street Musician", desc: "Play a note in Jam", title: "Street Musician" },
		{ id: "maestro", icon: "🎼", name: "Music Box Maestro", desc: "Play a Music Box or MIDI", title: "Maestro" },
		{ id: "trickcal_fan", icon: "🎀", name: "Trickcal Fan", desc: "Play a Trickcal OST track", title: "Trickcal Fan" },
		{ id: "photographer", icon: "📸", name: "Photographer", desc: "Capture a Photo Mode PNG", title: "Photographer" },
		{ id: "weather", icon: "🌤️", name: "Weather Mage", desc: "Change local weather or time", title: "Sky Weaver" },
		{ id: "lucky", icon: "🎲", name: "Lucky Roller", desc: "Play RPS, Dice, or Coin Flip", title: "Lucky Roller" },
		{ id: "jackpot", icon: "🎰", name: "High Roller", desc: "Hit Slots jackpot or roll 90+", title: "High Roller" },
		{ id: "oracle", icon: "🔮", name: "Mystic Oracle", desc: "Use Magic 8-Ball or Fortune", title: "Oracle" },
		{ id: "cardshark", icon: "🃏", name: "Card Shark", desc: "Draw an Ace, King, or Joker", title: "Card Shark" },
		{ id: "chatter", icon: "📢", name: "Life of the Party", desc: "Play 5 different social minigames", title: "Life of the Party" },
		{ id: "builder", icon: "🏕️", name: "Camp Builder", desc: "Place a temporary 3D prop", title: "Camp Builder" },
		{ id: "raider", icon: "⚔️", name: "Raid Fighter", desc: "Deal damage in a Raid", title: "Raid Fighter" },
		{ id: "social", icon: "💃", name: "Social Butterfly", desc: "Start or join a Sync Dance", title: "Social Butterfly" },
		{ id: "stylist", icon: "🎨", name: "Card Stylist", desc: "Customize your Card or Title style", title: "Stylist" },
		{ id: "fashion", icon: "👕", name: "Fashionista", desc: "Equip any custom skin", title: "Trendsetter" },
		{ id: "driver", icon: "🛹", name: "Road Runner", desc: "Equip any custom vehicle", title: "Speedster" },
		{ id: "petlover", icon: "🐾", name: "Pet Whisperer", desc: "Summon any custom pet", title: "Pet Tamer" },
		{ id: "aura_glow", icon: "✨", name: "Radiant Aura", desc: "Equip any custom aura", title: "Radiant" },
		{ id: "darknet_hacker", icon: "💻", name: "DarkNet Agent", desc: "Equip DarkNet skin, hoverboard, or aura", title: "DarkNet Agent" },
		{ id: "night_owl", icon: "🌙", name: "Night Owl", desc: "Play between 00:00 and 05:00", title: "Night Owl" },
		{ id: "lv5", icon: "🐣", name: "Hatchling", desc: "Reach Level 5", title: "Hatchling" },
		{ id: "lv10", icon: "🌱", name: "First Steps", desc: "Reach Level 10", title: "Rookie" },
		{ id: "lv15", icon: "🌿", name: "Pathfinder", desc: "Reach Level 15", title: "Pathfinder" },
		{ id: "lv25", icon: "⭐", name: "Rising Speaki", desc: "Reach Level 25", title: "Adventurer" },
		{ id: "lv40", icon: "⚔️", name: "Vanguard", desc: "Reach Level 40", title: "Vanguard" },
		{ id: "lv50", icon: "🌟", name: "Seasoned Hero", desc: "Reach Level 50", title: "Monatium Hero" },
		{ id: "lv60", icon: "🔮", name: "Arcane Master", desc: "Reach Level 60", title: "Arcane Master" },
		{ id: "lv75", icon: "💫", name: "Elite Legend", desc: "Reach Level 75", title: "Elite" },
		{ id: "lv85", icon: "🌠", name: "Astral Knight", desc: "Reach Level 85", title: "Astral Knight" },
		{ id: "lv100", icon: "👑", name: "Max Level Sovereign", desc: "Reach Level 100", title: "Sovereign" },
		{ id: "collector", icon: "🏅", name: "Trophy Hunter", desc: "Unlock 5 achievements", title: "Collector" },
		{ id: "collector10", icon: "🏆", name: "Grand Collector", desc: "Unlock 10 achievements", title: "Grand Collector" },
		{ id: "collector20", icon: "👑", name: "Completionist", desc: "Unlock 20 achievements", title: "Completionist" },
		{ id: "collector35", icon: "💎", name: "Legend of Monatium", desc: "Unlock 35 achievements", title: "Legend" },
		{ id: "collector50", icon: "🌟", name: "Grandmaster", desc: "Unlock 50 achievements", title: "Grandmaster" },
		{ id: "kills_1", icon: "🗡️", name: "First Blood", desc: "Defeat 1 enemy", title: "Novice Hunter" },
		{ id: "kills_10", icon: "⚔️", name: "Skirmisher", desc: "Defeat 10 enemies", title: "Skirmisher" },
		{ id: "kills_25", icon: "🏹", name: "Tracker", desc: "Defeat 25 enemies", title: "Tracker" },
		{ id: "kills_50", icon: "🛡️", name: "Monster Hunter", desc: "Defeat 50 enemies", title: "Monster Hunter" },
		{ id: "kills_100", icon: "🔥", name: "Centurion", desc: "Defeat 100 enemies", title: "Centurion" },
		{ id: "kills_250", icon: "💀", name: "Slayer", desc: "Defeat 250 enemies", title: "Slayer" },
		{ id: "kills_500", icon: "⚡", name: "Vanquisher", desc: "Defeat 500 enemies", title: "Vanquisher" },
		{ id: "kills_1000", icon: "🐉", name: "Bane of Monsters", desc: "Defeat 1,000 enemies", title: "Monster Bane" },
		{ id: "kills_2500", icon: "☠️", name: "Apex Predator", desc: "Defeat 2,500 enemies", title: "Apex Predator" },
		{ id: "kills_5000", icon: "🌌", name: "Living Calamity", desc: "Defeat 5,000 enemies", title: "Living Calamity" },
		{ id: "dmg_10k", icon: "💥", name: "Heavy Hitter", desc: "Deal 10,000 damage in a session", title: "Heavy Hitter" },
		{ id: "dmg_100k", icon: "🌋", name: "Raid Destroyer", desc: "Deal 100,000 damage in a session", title: "Destroyer" },
		{ id: "dmg_1m", icon: "☄️", name: "World Breaker", desc: "Deal 1,000,000 damage in a session", title: "World Breaker" },
		{ id: "healer", icon: "💚", name: "Guardian Angel", desc: "Heal in combat", title: "Guardian" },
		{ id: "gold_10k", icon: "💰", name: "Pocket Change", desc: "Hold 10,000 Gold", title: "Merchant" },
		{ id: "gold_100k", icon: "💰", name: "Wealthy", desc: "Hold 100,000 Gold", title: "Tycoon" },
		{ id: "gold_1m", icon: "🏦", name: "Millionaire", desc: "Hold 1,000,000 Gold", title: "Millionaire" },
		{ id: "traveler_3", icon: "🧭", name: "Wanderer", desc: "Visit 3 different zones", title: "Wanderer" },
		{ id: "traveler_8", icon: "🌍", name: "World Explorer", desc: "Visit 8 different zones", title: "World Explorer" },
		{ id: "duelist", icon: "⚔️", name: "Duelist", desc: "Finish a 1v1 social duel", title: "Duelist" },
		{ id: "duel_win5", icon: "🥇", name: "Champion Duelist", desc: "Win 5 social duels", title: "Champion" },
		{ id: "duel_win15", icon: "🔱", name: "Duel Overlord", desc: "Win 15 social duels", title: "Duel Overlord" },
		{ id: "rhythm_star", icon: "🎵", name: "Rhythm Star", desc: "75%+ accuracy in Piano Rhythm", title: "Rhythm Star" },
		{ id: "rhythm_5k", icon: "🎹", name: "Five-Key Pro", desc: "Clear a 5K Rhythm track", title: "Five-Key Pro" },
		{ id: "rhythm_hard", icon: "🎸", name: "Virtuoso", desc: "Clear Hard or Extreme Rhythm", title: "Virtuoso" },
		{ id: "rhythm_fc", icon: "🌟", name: "Full Combo", desc: "Clear a Rhythm track with 0 misses", title: "Perfectionist" },
		{ id: "camp_master", icon: "🏕️", name: "Camp Master", desc: "Place 5 props at once", title: "Architect" },
		{ id: "wardrobe", icon: "👗", name: "Wardrobe Ready", desc: "Save an outfit preset", title: "Fashionista" },
		{ id: "early_bird", icon: "🌅", name: "Early Bird", desc: "Play between 05:00 and 09:00", title: "Early Bird" },
		{ id: "bio_writer", icon: "✍️", name: "Storyteller", desc: "Write a Speaki Card bio", title: "Storyteller" },
		{ id: "status_setter", icon: "💬", name: "Mood Setter", desc: "Set an overhead status", title: "Trendy" },
		{ id: "inspector", icon: "🔍", name: "People Watcher", desc: "Inspect another player's Card", title: "Inspector" },
		{ id: "firestarter", icon: "🎆", name: "Party Starter", desc: "Launch Fireworks or Confetti", title: "Party Starter" },
		{ id: "explorer", icon: "🗺️", name: "SpeakiMod+ Veteran", desc: "Open your Profile Card", title: "Veteran" },
		{ id: "cinema_5m", icon: "🎬", name: "Movie Goer", desc: "Watch Cinema for 5 minutes", title: "Movie Goer" },
		{ id: "cinema_30m", icon: "🍿", name: "Popcorn Fan", desc: "Watch Cinema for 30 minutes", title: "Popcorn Fan" },
		{ id: "cinema_2h", icon: "🎞️", name: "Cinephile", desc: "Watch Cinema for 2 hours", title: "Cinephile" },
		{ id: "cinema_10h", icon: "🎥", name: "Film Critic", desc: "Watch Cinema for 10 hours", title: "Film Critic" },
		{ id: "cinema_20h", icon: "🎞️", name: "Binge Watcher", desc: "Watch Cinema for 20 hours", title: "Binge Watcher" },
		{ id: "cinema_30h", icon: "📽️", name: "Projectionist", desc: "Watch Cinema for 30 hours", title: "Projectionist" },
		{ id: "cinema_40h", icon: "🎬", name: "Director", desc: "Watch Cinema for 40 hours", title: "Director" },
		{ id: "cinema_50h", icon: "🏆", name: "Cinema Monarch", desc: "Watch Cinema for 50 hours", title: "Cinema Monarch" },
		{ id: "radio_5m", icon: "📻", name: "Radio Listener", desc: "Listen to Radio/Jukebox for 5 minutes", title: "Radio Fan" },
		{ id: "radio_30m", icon: "🎧", name: "Music Lover", desc: "Listen to Radio/Jukebox for 30 minutes", title: "Audiophile" },
		{ id: "radio_2h", icon: "💿", name: "Vinyl Collector", desc: "Listen to Radio/Jukebox for 2 hours", title: "DJ Regular" },
		{ id: "radio_10h", icon: "🎶", name: "Eternal Vibe", desc: "Listen to Radio/Jukebox for 10 hours", title: "Sound Master" },
		{ id: "radio_20h", icon: "📡", name: "Radio Regular", desc: "Listen to Radio/Jukebox for 20 hours", title: "Radio Regular" },
		{ id: "radio_30h", icon: "🎛️", name: "Sound Engineer", desc: "Listen to Radio/Jukebox for 30 hours", title: "Sound Engineer" },
		{ id: "radio_40h", icon: "🎙️", name: "Broadcast Host", desc: "Listen to Radio/Jukebox for 40 hours", title: "Broadcast Host" },
		{ id: "radio_50h", icon: "👑", name: "Music Deity", desc: "Listen to Radio/Jukebox for 50 hours", title: "Music Deity" },
		{ id: "jam_10m", icon: "🎷", name: "Jam Veteran", desc: "Jam for 10 minutes total", title: "Jam Veteran" },
		{ id: "jam_1h", icon: "🎸", name: "Band Legend", desc: "Jam for 1 hour total", title: "Band Legend" },
		{ id: "session_1h", icon: "⏱️", name: "Dedicated", desc: "Play for 1 hour in one session", title: "Dedicated" },
		{ id: "session_3h", icon: "🔥", name: "Marathoner", desc: "Play for 3 hours in one session", title: "Marathoner" },
		{ id: "collector65", icon: "🌠", name: "Mythic Collector", desc: "Unlock 65 achievements", title: "Mythic" },
		{ id: "collector80", icon: "👑", name: "Speaki Legend", desc: "Unlock 80 achievements", title: "Speaki Legend" },
		{ id: "shrine_wish", icon: "🙏", name: "Shrine Wisher", desc: "Hang a wish on the Beastfolk Village Wishing Board", title: "Shrine Wisher" },
		{ id: "omikuji_first", icon: "🎋", name: "First Fortune", desc: "Draw your first Omikuji at the Beastfolk Shrine", title: "Fortune Seeker" },
		{ id: "omikuji_10", icon: "📜", name: "Lucky Drawer", desc: "Collect 10 unique Omikuji fortunes", title: "Lucky Drawer" },
		{ id: "omikuji_25", icon: "🏮", name: "Shrine Regular", desc: "Collect 25 unique Omikuji fortunes", title: "Shrine Regular" },
		{ id: "omikuji_50", icon: "⛩️", name: "Oracle of Beastfolk", desc: "Collect all 50 Omikuji fortunes", title: "Shrine Oracle" },
		{ id: "omikuji_daikichi", icon: "🌟", name: "Blessed by Spirits", desc: "Draw a Great Blessing (Daikichi) Omikuji", title: "Spirit Blessed" },
		{ id: "omikuji_daikyo", icon: "💀", name: "Cursed Luck", desc: "Draw a Great Curse (Daikyo) Omikuji", title: "Cursed Luck" },
		{ id: "egg_1", icon: "🥚", name: "Egg Seeker", desc: "Find your first hidden Easter Egg", title: "Egg Seeker" },
		{ id: "egg_5", icon: "🔍", name: "Keen Eye", desc: "Find 5 hidden Easter Eggs", title: "Keen Eye" },
		{ id: "egg_15", icon: "🧭", name: "Secret Hunter", desc: "Find 15 hidden Easter Eggs", title: "Secret Hunter" },
		{ id: "egg_30", icon: "🕵️", name: "Relic Detective", desc: "Find 30 hidden Easter Eggs", title: "Relic Detective" },
		{ id: "egg_50", icon: "🗺️", name: "Halfway Hoarder", desc: "Find 50 hidden Easter Eggs", title: "Halfway Hoarder" },
		{ id: "egg_75", icon: "✨", name: "Mythic Seeker", desc: "Find 75 hidden Easter Eggs", title: "Mythic Seeker" },
		{ id: "egg_100", icon: "👑", name: "Master of Secrets", desc: "Find all 100 hidden Easter Eggs", title: "Master of Secrets" },
		{ id: "egg_wt_all", icon: "🌳", name: "World Tree Sleuth", desc: "Find all 25 World Tree Easter Eggs", title: "World Tree Sleuth" },
		{ id: "egg_mt_all", icon: "🏙️", name: "Monatium Sleuth", desc: "Find all 25 Monatium Easter Eggs", title: "Monatium Sleuth" },
		{ id: "egg_wb_all", icon: "🦊", name: "Beastfolk Sleuth", desc: "Find all 25 Beastfolk Village Easter Eggs", title: "Beastfolk Sleuth" },
		{ id: "egg_gv_all", icon: "👻", name: "Ghostfolk Sleuth", desc: "Find all 25 Ghostfolk Village Easter Eggs", title: "Ghostfolk Sleuth" }
	];

	const SPECIAL_TITLE_PRESETS = [
		{ id: "muse", icon: "💡", label: "Muse of Ideas" },
		{ id: "bug_hunter", icon: "🐛", label: "Bug Squasher" },
		{ id: "beta_tester", icon: "🧪", label: "Beta Tester" },
		{ id: "translator", icon: "📜", label: "Lore Scribe" },
		{ id: "pillar", icon: "🤝", label: "Community Pillar" },
		{ id: "champion", icon: "🏆", label: "Event Champion" },
		{ id: "stage_legend", icon: "🎤", label: "Stage Legend" },
		{ id: "shutterbug", icon: "📸", label: "Master Shutterbug" },
		{ id: "first_hunter", icon: "🥇", label: "First Egg Hunter" },
		{ id: "hobagi_royalty", icon: "🎃", label: "Hobagi Royalty" },
		{ id: "night_watch", icon: "🌙", label: "Night Watch" },
		{ id: "certified_legend", icon: "💎", label: "Certified Legend" }
	];

	let myGrantedTitles = [];
	try {
		const rawGt = localStorage.getItem("spkmod-granted-titles");
		const parsedGt = rawGt ? JSON.parse(rawGt) : [];
		if (Array.isArray(parsedGt)) myGrantedTitles = parsedGt;
	} catch (_) {}

	function saveMyGrantedTitles() {
		try { localStorage.setItem("spkmod-granted-titles", JSON.stringify(myGrantedTitles)); } catch (_) {}
	}

	function getPlayerName() {
		try {
			const gs = (typeof gameState !== "undefined" ? gameState : window.gameState);
			if (gs && gs.myPlayerName) return String(gs.myPlayerName).trim();
			if (gs && gs.myStat && gs.myStat.name) return String(gs.myStat.name).trim();
			const card = document.querySelector(".sr-player-card__name")?.innerText?.trim();
			if (card) return card;
			return String(lsGet("spkmod-last-player-name", "") || "").trim();
		} catch (_) {
			return "";
		}
	}

	function getSpecialTitles(playerName) {
		const out = [];
		const seen = new Set();
		const pushUnique = (icon, title, valueOverride) => {
			const val = String(valueOverride !== undefined ? valueOverride : title).trim();
			if (!val || seen.has(val.toLowerCase())) return;
			seen.add(val.toLowerCase());
			out.push({ icon: icon || "", title: String(title || "").trim(), value: val });
		};
		const lower = String(playerName || "").trim().toLowerCase();
		if (lower === "glas") {
			pushUnique("🛠️", "Mod Dev", "Mod Dev");
		}
		if (typeof window.spkmodIsVipUser === "function" && window.spkmodIsVipUser(playerName)) {
			pushUnique("👑", "VIP", "VIP");
		}
		for (const gt of myGrantedTitles) {
			if (!gt || !gt.label) continue;
			const ic = gt.icon ? String(gt.icon).trim() : "";
			const lbl = String(gt.label).trim();
			const val = (ic ? `${ic} ${lbl}` : lbl).slice(0, 42);
			pushUnique(ic, lbl, val);
		}
		return out;
	}

	function renderTitleRichHtml(rawTitle) {
		const clean = rawTitle ? String(rawTitle).trim() : "";
		if (!clean) return "";
		const esc = (s) => String(s || "")
			.replace(/&/g, "&amp;")
			.replace(/</g, "&lt;")
			.replace(/>/g, "&gt;")
			.replace(/"/g, "&quot;")
			.replace(/'/g, "&#39;");
		if (typeof window.parseCustomEmojisToHtml === "function") {
			return window.parseCustomEmojisToHtml(esc(clean)).replace(/<img /g, '<img style="height:14px;width:14px;vertical-align:-2px;object-fit:contain;display:inline-block;" ');
		}
		if (typeof renderSpkmodInlineEmojis === "function") {
			return renderSpkmodInlineEmojis(clean, "height:14px;width:14px;vertical-align:-2px;object-fit:contain;display:inline-block;");
		}
		return esc(clean);
	}

	const STATUS_BADGES = {
		afk: "☕ AFK",
		sleeping: "💤 Sleeping",
		lfp: "⚔️ LFP",
		photo: "📸 Photo",
		music: "🎧 Music",
		chill: "✨ Chill",
		busy: "🔴 Busy"
	};

	function localizeStatus(statusKey) {
		if (!statusKey || !STATUS_BADGES[statusKey]) return "";
		const lang = (typeof spkmodLang === "string" && spkmodLang) ? spkmodLang : "en";
		const tr = (typeof spkmodTranslations !== "undefined" && spkmodTranslations) ? spkmodTranslations : {};
		return (tr[lang] && tr[lang]["status_" + statusKey]) || (tr.en && tr.en["status_" + statusKey]) || STATUS_BADGES[statusKey];
	}
	function localizeTitle(rawTitle) {
		const clean = rawTitle ? String(rawTitle).trim() : "";
		if (!clean) return "";
		const lang = (typeof spkmodLang === "string" && spkmodLang) ? spkmodLang : "en";
		if (lang === "en") return clean;
		const tr = (typeof spkmodTranslations !== "undefined" && spkmodTranslations) ? spkmodTranslations : {};
		return (tr[lang] && tr[lang].playerTitles && tr[lang].playerTitles[clean]) || clean;
	}
	function localizeAchName(rawName) {
		const clean = rawName ? String(rawName).trim() : "";
		if (!clean) return "";
		const ach = ACHIEVEMENTS.find(a => a.name === clean || a.title === clean);
		return localizeTitle(ach ? (ach.title || clean) : clean);
	}
	window.spkmodLocalizeStatus = localizeStatus;
	window.spkmodLocalizeTitle = localizeTitle;
	window.spkmodLocalizeAchName = localizeAchName;

	const CARD_THEMES = {
		darknet: { label: "DarkNet", bg: "linear-gradient(135deg,#2d1f30 0%,#442a42 100%)", border: "#f494d4", name: "#fbcfe8" },
		gold: { label: "Royal Gold", bg: "linear-gradient(135deg,#2c2210 0%,#523b12 100%)", border: "#fbbf24", name: "#fde68a" },
		cyber: { label: "Cyber", bg: "linear-gradient(135deg,#0c1e2c 0%,#163b52 100%)", border: "#22d3ee", name: "#a5f3fc" },
		sakura: { label: "Sakura", bg: "linear-gradient(135deg,#3b1d2e 0%,#632c48 100%)", border: "#fb7185", name: "#fecdd3" },
		midnight: { label: "Midnight", bg: "linear-gradient(135deg,#13162b 0%,#262c59 100%)", border: "#818cf8", name: "#c7d2fe" },
		emerald: { label: "Emerald", bg: "linear-gradient(135deg,#0d2620 0%,#174a3c 100%)", border: "#34d399", name: "#a7f3d0" },
		sunset: { label: "🌅 Sunset", bg: "linear-gradient(135deg,#3b1824 0%,#7c2d12 55%,#451a03 100%)", border: "#fb923c", name: "#fed7aa" },
		ocean: { label: "🌊 Ocean", bg: "linear-gradient(135deg,#082f49 0%,#0e7490 55%,#172554 100%)", border: "#38bdf8", name: "#bae6fd" },
		galaxy: { label: "🌌 Galaxy", bg: "linear-gradient(135deg,#1e1b4b 0%,#4c1d95 55%,#0f172a 100%)", border: "#c084fc", name: "#e9d5ff" },
		frost: { label: "❄️ Frost", bg: "linear-gradient(135deg,#1e293b 0%,#334155 55%,#0c4a6e 100%)", border: "#e0f2fe", name: "#f0f9ff" },
		crimson: { label: "🔥 Crimson", bg: "linear-gradient(135deg,#2d0a12 0%,#7f1d1d 60%,#1c1917 100%)", border: "#f87171", name: "#fecaca" },
		matcha: { label: "🍵 Matcha", bg: "linear-gradient(135deg,#1a2e05 0%,#365314 55%,#14532d 100%)", border: "#a3e635", name: "#ecfccb" },
		lavender: { label: "💜 Lavender", bg: "linear-gradient(135deg,#2e1065 0%,#581c87 55%,#3b0764 100%)", border: "#d8b4fe", name: "#f3e8ff" },
		obsidian: { label: "🖤 Obsidian", bg: "linear-gradient(135deg,#09090b 0%,#18181b 60%,#27272a 100%)", border: "#a1a1aa", name: "#f4f4f5" },
		pastel: { label: "🍭 Pastel", bg: "linear-gradient(135deg,#4a1d3f 0%,#1e3a5f 50%,#312e81 100%)", border: "#f9a8d4", name: "#fef3c7" },
		neon: { label: "⚡ Neon Synth", bg: "linear-gradient(135deg,#090d16 0%,#2e1065 50%,#831843 100%)", border: "#22d3ee", name: "#a5f3fc" }
	};

	const TITLE_COLORS = {
		pink: { label: "Pink", fg: "#fbcfe8", border: "#f472b6" },
		gold: { label: "Gold", fg: "#fde68a", border: "#fbbf24" },
		cyan: { label: "Cyan", fg: "#a5f3fc", border: "#22d3ee" },
		emerald: { label: "Emerald", fg: "#a7f3d0", border: "#34d399" },
		purple: { label: "Purple", fg: "#e9d5ff", border: "#a855f7" },
		crimson: { label: "Crimson", fg: "#fecaca", border: "#ef4444" },
		rainbow: { label: "Rainbow", fg: "#ffffff", border: "#f472b6", rainbow: true },
		glitch: { label: "Glitch", fg: "#f8fafc", border: "#22d3ee", glitch: true },
		sunset: { label: "🌅 Sunset", fg: "#fed7aa", border: "#fb923c", grad: ["#fb7185", "#fbbf24", "#f97316"] },
		ocean: { label: "🌊 Ocean", fg: "#bae6fd", border: "#38bdf8", grad: ["#7dd3fc", "#2dd4bf", "#818cf8"] },
		aurora: { label: "🌌 Aurora", fg: "#a7f3d0", border: "#34d399", grad: ["#6ee7b7", "#22d3ee", "#c084fc"] },
		fire: { label: "🔥 Inferno", fg: "#fef08a", border: "#f97316", grad: ["#fef08a", "#fb923c", "#ef4444"], glow: "#ef4444" },
		ice: { label: "❄️ Frost", fg: "#f0f9ff", border: "#7dd3fc", grad: ["#ffffff", "#bae6fd", "#38bdf8"], glow: "#38bdf8" },
		sakura: { label: "🌸 Sakura", fg: "#fce7f3", border: "#f9a8d4", grad: ["#fff1f2", "#fbcfe8", "#f472b6"] },
		royal: { label: "👑 Royal", fg: "#fde68a", border: "#f59e0b", grad: ["#fef08a", "#fbbf24", "#c084fc"] },
		neon: { label: "⚡ Neon", fg: "#a7f3d0", border: "#22d3ee", glow: "#22d3ee" },
		holo: { label: "💎 Hologram", fg: "#e0e7ff", border: "#c4b5fd", grad: ["#a5f3fc", "#fbcfe8", "#ddd6fe", "#99f6e4"] },
		shadow: { label: "🖤 Shadow", fg: "#f1f5f9", border: "#94a3b8", glow: "#a855f7" }
	};

	function getTitleTextCss(tc) {
		if (!tc) return "color:#fbcfe8;font-weight:700;";
		if (tc.rainbow) return "background:linear-gradient(90deg,#fda4af,#fde68a,#6ee7b7,#7dd3fc,#d8b4fe);-webkit-background-clip:text;color:transparent;font-weight:800;";
		if (tc.glitch) return "color:#fff;font-weight:800;text-shadow:-1px 0 #ec4899,1px 0 #22d3ee;";
		if (Array.isArray(tc.grad) && tc.grad.length >= 2) {
			const glow = tc.glow ? `filter:drop-shadow(0 0 4px ${tc.glow});` : "";
			return `background:linear-gradient(90deg,${tc.grad.join(",")});-webkit-background-clip:text;color:transparent;font-weight:800;${glow}`;
		}
		if (tc.glow) return `color:${tc.fg};font-weight:800;text-shadow:0 0 8px ${tc.glow},0 0 2px ${tc.glow};`;
		return `color:${tc.fg};font-weight:700;`;
	}

	const CARD_AVATARS = [":t_280:", ":SPK_33:", ":t_275:", ":t_276:", ":t_277:", ":t_278:", ":t_279:", ":t_281:"];

	const lsGet = (k, d) => { try { const v = localStorage.getItem(k); return v !== null ? v : d; } catch (_) { return d; } };
	const lsSet = (k, v) => { try { localStorage.setItem(k, v); } catch (_) {} };

	let unlocked = new Set();
	try {
		const raw = lsGet("spkmod-achievements", "[]");
		const arr = JSON.parse(raw);
		if (Array.isArray(arr)) unlocked = new Set(arr);
	} catch (_) {}

	let selectedTitle = lsGet("spkmod-profile-title", "");
	let bioText = lsGet("spkmod-profile-bio", "");
	let selectedTheme = lsGet("spkmod-profile-theme", "darknet");
	if (!CARD_THEMES[selectedTheme]) selectedTheme = "darknet";
	let titleColor = lsGet("spkmod-profile-tcolor", "pink");
	if (!TITLE_COLORS[titleColor]) titleColor = "pink";
	let selectedAvatar = lsGet("spkmod-profile-avatar", CARD_AVATARS[0]);
	if (!/^:[a-zA-Z0-9_+-]{1,32}:$/.test(selectedAvatar)) selectedAvatar = CARD_AVATARS[0];
	let showOverheadTitle = lsGet("spkmod-profile-show-title", "true") !== "false";
	let showOthersProps = lsGet("spkmod-props-sync", "true") !== "false";
	const MAX_PROPS = 5;
	const activeProps = []; // { group, kind, x, y, z, yaw, sign }
	let activePropZone = null;
	let bioBroadcastTimer = null;

	let outfitPresets = (() => {
		try {
			const arr = JSON.parse(lsGet("spkmod-outfit-presets", "[]"));
			if (Array.isArray(arr) && arr.length === 5) return arr;
		} catch (_) {}
		return [null, null, null, null, null];
	})();

	const moduleBootAt = Date.now();
	let cloudProfileHydrated = false;
	let cloudProfileFetchInFlight = false;
	let cloudSaveTimer = null;
	let pendingForceCardSave = false;
	let forceSilentAch = false;
	let recentAchBroadcasts = [];

	function hasLocalLsKey(k) {
		try { return localStorage.getItem(k) !== null; } catch (_) { return false; }
	}

	function buildLocalCloudPayload(forceCardSave = false) {
		const ctx = getRoomCtx();
		const readJsonObj = (k) => {
			try {
				const parsed = JSON.parse(lsGet(k, "{}") || "{}");
				return (parsed && typeof parsed === "object" && !Array.isArray(parsed)) ? parsed : {};
			} catch (_) { return {}; }
		};
		return {
			username: ctx.username,
			playerId: ctx.playerId,
			achievements: [...unlocked],
			counters: {
				cinemaSec: Math.max(0, parseInt(lsGet("spkmod-cinema-watch-sec", "0"), 10) || 0),
				radioSec: Math.max(0, parseInt(lsGet("spkmod-radio-listen-sec", "0"), 10) || 0),
				jamSec: Math.max(0, parseInt(lsGet("spkmod-jam-play-sec", "0"), 10) || 0),
				kills: Math.max(0, parseInt(lsGet("spkmod-enemy-kills", "0"), 10) || 0)
			},
			card: {
				title: selectedTitle,
				bio: bioText,
				theme: selectedTheme,
				titleColor,
				avatar: selectedAvatar,
				showOverheadTitle
			},
			outfitPresets,
			propFavs: [...favProps],
			rhythmGrades: readJsonObj("spkmod-jam-rhythm-grades"),
			setlists: readJsonObj("spkmod-jam-setlists"),
			wardrobeLoadouts: readJsonObj("spkmod-wardrobe-loadouts"),
			propPresets: readJsonObj("spkmod-prop-presets"),
			omikuji: readJsonObj("spkmod-wb-omikuji"),
			easterEggs: window.spkmodEasterEggs?.getFoundIds?.() || [],
			forceCardSave: !!forceCardSave
		};
	}

	function scheduleCloudProfileSave(forceCardSave = false) {
		if (forceCardSave) pendingForceCardSave = true;
		if (!cloudProfileHydrated && !pendingForceCardSave) return;
		if (cloudSaveTimer) clearTimeout(cloudSaveTimer);
		cloudSaveTimer = setTimeout(() => {
			cloudSaveTimer = null;
			const ctx = getRoomCtx();
			if (!ctx.username || ctx.username === "Anonymous" || !ctx.baseUrl) return;
			const forceFlag = pendingForceCardSave;
			pendingForceCardSave = false;
			const safeFetch = window.spkmodSafeFetch || window.fetch;
			safeFetch(`${ctx.baseUrl}/api/profile/sync`, {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify(buildLocalCloudPayload(forceFlag))
			}, 8000).catch(() => {});
		}, 2500);
	}

	let hydratedAccountKey = "";
	let firstIdentitySeenAt = 0;

	async function hydrateCloudProfile() {
		if (cloudProfileFetchInFlight) return;
		const ctx = getRoomCtx();
		const accKey = ctx.playerId || (ctx.username && ctx.username !== "Anonymous" ? ctx.username.toLowerCase() : "");
		if (!accKey || !ctx.baseUrl) return;
		if (cloudProfileHydrated && hydratedAccountKey === accKey) return;
		if (hydratedAccountKey && hydratedAccountKey !== accKey) {
			cloudProfileHydrated = false;
			firstIdentitySeenAt = Date.now();
		}
		if (!firstIdentitySeenAt) firstIdentitySeenAt = Date.now();
		cloudProfileFetchInFlight = true;
		let fetchSucceeded = false;
		try {
			const safeFetch = window.spkmodSafeFetch || window.fetch;
			const qs = `username=${encodeURIComponent(ctx.username)}&playerId=${encodeURIComponent(ctx.playerId || "")}`;
			const res = await safeFetch(`${ctx.baseUrl}/api/profile/sync?${qs}`, {}, 8000);
			if (res && res.ok) {
				fetchSucceeded = true;
				const data = await res.json();
				const prof = data && data.profile;
				if (prof && typeof prof === "object") {
					if (Array.isArray(prof.achievements)) {
						for (const aid of prof.achievements) {
							if (typeof aid === "string" && ACHIEVEMENTS.some(a => a.id === aid)) unlocked.add(aid);
						}
						saveAchievements();
					}
					if (prof.counters && typeof prof.counters === "object") {
						const cMap = [
							["spkmod-cinema-watch-sec", prof.counters.cinemaSec],
							["spkmod-radio-listen-sec", prof.counters.radioSec],
							["spkmod-jam-play-sec", prof.counters.jamSec],
							["spkmod-enemy-kills", prof.counters.kills]
						];
						for (const [k, remoteVal] of cMap) {
							const rv = Math.max(0, parseInt(remoteVal, 10) || 0);
							const lv = Math.max(0, parseInt(lsGet(k, "0"), 10) || 0);
							if (rv > lv) lsSet(k, String(rv));
						}
					}
					let cardRestored = false;
					if (prof.card && typeof prof.card === "object") {
						if (!hasLocalLsKey("spkmod-profile-title") && typeof prof.card.title === "string") {
							selectedTitle = prof.card.title;
							lsSet("spkmod-profile-title", selectedTitle);
							cardRestored = true;
						}
						if (!hasLocalLsKey("spkmod-profile-bio") && typeof prof.card.bio === "string") {
							bioText = prof.card.bio;
							lsSet("spkmod-profile-bio", bioText);
							cardRestored = true;
						}
						if (!hasLocalLsKey("spkmod-profile-theme") && CARD_THEMES[prof.card.theme]) {
							selectedTheme = prof.card.theme;
							lsSet("spkmod-profile-theme", selectedTheme);
							cardRestored = true;
						}
						if (!hasLocalLsKey("spkmod-profile-tcolor") && TITLE_COLORS[prof.card.titleColor]) {
							titleColor = prof.card.titleColor;
							lsSet("spkmod-profile-tcolor", titleColor);
							cardRestored = true;
						}
						if (!hasLocalLsKey("spkmod-profile-avatar") && typeof prof.card.avatar === "string" && /^:[a-zA-Z0-9_+-]{1,32}:$/.test(prof.card.avatar)) {
							selectedAvatar = prof.card.avatar;
							lsSet("spkmod-profile-avatar", selectedAvatar);
							cardRestored = true;
						}
						if (!hasLocalLsKey("spkmod-profile-show-title") && typeof prof.card.showOverheadTitle === "boolean") {
							showOverheadTitle = prof.card.showOverheadTitle;
							lsSet("spkmod-profile-show-title", showOverheadTitle ? "true" : "false");
							cardRestored = true;
						}
					}
					if (Array.isArray(prof.outfitPresets) && prof.outfitPresets.some(Boolean) && !outfitPresets.some(Boolean)) {
						outfitPresets = prof.outfitPresets.slice(0, 5);
						while (outfitPresets.length < 5) outfitPresets.push(null);
						lsSet("spkmod-outfit-presets", JSON.stringify(outfitPresets));
						cardRestored = true;
					}
					if (Array.isArray(prof.propFavs) && prof.propFavs.length > 0 && favProps.size === 0) {
						for (const f of prof.propFavs) if (typeof f === "string") favProps.add(f);
						lsSet("spkmod-prop-favorites", JSON.stringify([...favProps]));
					}
					if (prof.rhythmGrades && typeof prof.rhythmGrades === "object" && !Array.isArray(prof.rhythmGrades)) {
						const GRADE_RANK = { S: 4, A: 3, B: 2, C: 1 };
						let localRg = {};
						try {
							const parsed = JSON.parse(lsGet("spkmod-jam-rhythm-grades", "{}") || "{}");
							if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) localRg = parsed;
						} catch (_) {}
						let changed = false;
						for (const [sid, gr] of Object.entries(prof.rhythmGrades)) {
							const g = String(gr || "").toUpperCase();
							if (!GRADE_RANK[g]) continue;
							if (!localRg[sid] || GRADE_RANK[g] > (GRADE_RANK[localRg[sid]] || 0)) {
								localRg[sid] = g;
								changed = true;
							}
						}
						if (changed) lsSet("spkmod-jam-rhythm-grades", JSON.stringify(localRg));
					}
					const hydrateMapIfEmpty = (lsKey, remoteObj) => {
						if (!remoteObj || typeof remoteObj !== "object" || Array.isArray(remoteObj)) return;
						if (Object.keys(remoteObj).length === 0) return;
						let localObj = {};
						try {
							const parsed = JSON.parse(lsGet(lsKey, "{}") || "{}");
							if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) localObj = parsed;
						} catch (_) {}
						if (Object.keys(localObj).length === 0) {
							lsSet(lsKey, JSON.stringify(remoteObj));
						}
					};
					hydrateMapIfEmpty("spkmod-jam-setlists", prof.setlists);
					hydrateMapIfEmpty("spkmod-wardrobe-loadouts", prof.wardrobeLoadouts);
					hydrateMapIfEmpty("spkmod-prop-presets", prof.propPresets);
					if (prof.omikuji && typeof prof.omikuji === "object" && !Array.isArray(prof.omikuji)) {
						let localOm = { collected: [], lastDrawDate: "", lastDrawId: 0, totalDraws: 0 };
						try {
							const parsed = JSON.parse(lsGet("spkmod-wb-omikuji", "{}") || "{}");
							if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) localOm = parsed;
						} catch (_) {}
						const colSet = new Set();
						for (const src of [localOm.collected, prof.omikuji.collected]) {
							if (!Array.isArray(src)) continue;
							for (const n of src) {
								const id = parseInt(n, 10);
								if (Number.isFinite(id) && id >= 1 && id <= 50) colSet.add(id);
							}
						}
						const mergedCollected = [...colSet].sort((a, b) => a - b);
						const localDate = (typeof localOm.lastDrawDate === "string" && /^\d{4}-\d{2}-\d{2}$/.test(localOm.lastDrawDate)) ? localOm.lastDrawDate : "";
						const remoteDate = (typeof prof.omikuji.lastDrawDate === "string" && /^\d{4}-\d{2}-\d{2}$/.test(prof.omikuji.lastDrawDate)) ? prof.omikuji.lastDrawDate : "";
						const useRemoteDate = remoteDate > localDate;
						const mergedLastDate = useRemoteDate ? remoteDate : localDate;
						const rawLastId = parseInt(useRemoteDate ? prof.omikuji.lastDrawId : localOm.lastDrawId, 10);
						const mergedLastId = (Number.isFinite(rawLastId) && rawLastId >= 1 && rawLastId <= 50) ? rawLastId : 0;
						const mergedTotal = Math.max(0, Math.min(100000, Math.max(parseInt(localOm.totalDraws, 10) || 0, parseInt(prof.omikuji.totalDraws, 10) || 0)));
						lsSet("spkmod-wb-omikuji", JSON.stringify({
							collected: mergedCollected,
							lastDrawDate: mergedLastDate,
							lastDrawId: mergedLastId,
							totalDraws: mergedTotal
						}));
					}
					if (Array.isArray(prof.easterEggs) && prof.easterEggs.length > 0) {
						try { window.spkmodEasterEggs?.mergeFromProfile?.(prof.easterEggs); } catch (_) {}
					}
					if (Array.isArray(prof.grantedTitles)) {
						myGrantedTitles = prof.grantedTitles.filter(t => t && typeof t.label === "string" && t.label.trim());
						saveMyGrantedTitles();
					}
					if (cardRestored) {
						syncOverheadTitles();
						broadcastMyProfile();
					}
					window.dispatchEvent(new CustomEvent("spkmod-cloud-profile-hydrated", { detail: prof }));
				}
			}
		} catch (_) {
		} finally {
			cloudProfileFetchInFlight = false;
			if (fetchSucceeded || (firstIdentitySeenAt && Date.now() - firstIdentitySeenAt > 12000)) {
				cloudProfileHydrated = true;
				hydratedAccountKey = accKey;
				checkPassiveAchievements(true);
				if (tabBtns?.ach) tabBtns.ach.textContent = `${tPr("profTabAch")} (${unlocked.size}/${ACHIEVEMENTS.length})`;
				if (modal && !modal.classList.contains("hidden")) renderActiveTab();
				scheduleCloudProfileSave(false);
			}
		}
	}

	setInterval(() => {
		const ctx = getRoomCtx();
		const accKey = ctx.playerId || (ctx.username && ctx.username !== "Anonymous" ? ctx.username.toLowerCase() : "");
		if (!accKey || !ctx.baseUrl) return;
		if (!cloudProfileHydrated || hydratedAccountKey !== accKey) {
			void hydrateCloudProfile();
		}
	}, 3000);

	const remoteTitles = new Map(); // key -> { playerId, username, level, title, color, status, theme, avatar, bio, achCount }
	const knownModUsers = new Set();
	function markKnownModUser(pid, uname) {
		const p = String(pid || "").trim();
		const u = String(uname || "").trim().toLowerCase();
		if (p) knownModUsers.add(p);
		if (u) knownModUsers.add(u);
	}
	window.spkmodMarkKnownModUser = markKnownModUser;
	const remoteProps = new Map(); // key -> Group[]
	const attachedSprites = new Map(); // container -> { sprite, sig }

	function saveAchievements() {
		lsSet("spkmod-achievements", JSON.stringify([...unlocked]));
	}

	function showAchToast(ach) {
		const t = document.createElement("div");
		t.style.cssText = "position:fixed;bottom:78px;right:18px;z-index:2147483646;background:rgba(24,18,32,0.96);border:2px solid #fbbf24;border-radius:10px;padding:8px 14px;color:#fff;box-shadow:0 8px 24px rgba(0,0,0,0.65);display:flex;align-items:center;gap:10px;font-size:12px;";
		t.innerHTML = `<span style="font-size:22px;">${ach.icon}</span><div><div style="color:#fde68a;font-weight:800;font-size:10.5px;">${tPr("profAchUnlocked")}</div><div style="font-weight:700;">${ach.name}</div></div>`;
		document.body.appendChild(t);
		setTimeout(() => { t.style.opacity = "0"; t.style.transition = "opacity 0.5s"; }, 3500);
		setTimeout(() => t.remove(), 4100);
	}

	let lastQuestFetchAt = 0;
	function ensureStandingQuestsLoaded() {
		const qCache = window.__spkmodCachedQuests;
		const hasStanding = qCache && Object.values(qCache).some(q => q && (q.period === "permanent" || q.period === "standing"));
		if (hasStanding) return;
		const now = Date.now();
		if (now - lastQuestFetchAt < 12000) return;
		if (typeof fetchAllQuests !== "function") return;
		lastQuestFetchAt = now;
		try { void fetchAllQuests(); } catch (_) {}
	}

	function getEnemyKillCount() {
		let stored = 0;
		try { stored = Math.max(0, parseInt(lsGet("spkmod-enemy-kills", "0"), 10) || 0); } catch (_) {}
		let native = 0;
		try {
			const gs = typeof gameState !== "undefined" ? gameState : window.gameState;
			const st = gs && gs.myStat;
			if (st) {
				for (const k of ["killCount", "totalKills", "monsterKills", "kills"]) {
					if (typeof st[k] === "number" && st[k] > native) native = st[k];
				}
			}
			for (const mapKey of ["monsterBook", "bestiary", "killCounts"]) {
				const obj = gs && gs[mapKey];
				if (obj && typeof obj === "object") {
					let sum = 0;
					const vals = obj instanceof Map ? [...obj.values()] : Object.values(obj);
					for (const v of vals) {
						if (typeof v === "number") sum += v;
						else if (v && typeof v.kills === "number") sum += v.kills;
						else if (v && typeof v.count === "number") sum += v.count;
					}
					if (sum > native) native = sum;
				}
			}
		} catch (_) {}
		let questKills = 0;
		try {
			const qCache = window.__spkmodCachedQuests;
			if (qCache && typeof qCache === "object") {
				const killRe = /kill|slay|defeat|hunt|monster|mob|enemy|boss|exterminat|subjugat|처치|몬스터|토벌|사냥|잡기|討伐|倒す|擊殺|击杀|derrota|enemigo|cazar/i;
				const nonKillTypeRe = /^(?:gold|coin|exp|level|chat|dance|emote|craft|gather|mine|fish|cook|minigame|login|playtime|claim)/i;
				const nonKillTextRe = /gold|coin|exp|level|chat|dance|emote|craft|gather|mine|fish|cook|minigame|claim|login|playtime|골드|레벨|채팅|미니게임/i;
				let maxSingle = 0;
				const standingChains = new Map();
				for (const q of Object.values(qCache)) {
					if (!q || typeof q !== "object") continue;
					const typeStr = [q.type, q.objectiveType, q.conditionType, q.code].filter(Boolean).join(" ").trim();
					if (typeStr && nonKillTypeRe.test(typeStr)) continue;
					const titleStr = typeof getQuestTitle === "function" ? getQuestTitle(q) : (q.title || "");
					const descStr = typeof getQuestDescription === "function" ? getQuestDescription(q) : (q.description || "");
					const textHay = [titleStr, descStr].filter(Boolean).join(" ");
					const fullHay = [typeStr, textHay].filter(Boolean).join(" ");
					if (!fullHay || !killRe.test(fullHay)) continue;
					if (!killRe.test(typeStr) && !killRe.test(textHay)) continue;
					if (!killRe.test(titleStr) && !killRe.test(typeStr) && nonKillTextRe.test(textHay)) continue;
					const cur = Number(q.currentAmount) || 0;
					const tgt = (q.isCompleted || q.isClaimed) ? (Number(q.targetAmount) || 0) : 0;
					const qCount = Math.max(cur, tgt);
					if (qCount <= 0) continue;
					if (qCount > maxSingle) maxSingle = qCount;
					if (q.period === "permanent" || q.period === "standing") {
						const rawKey = String(q.code || titleStr || q.questId || "").toLowerCase();
						const chainKey = rawKey.replace(/[\s_-]*(?:tier|stage|lv)?\s*(?:\d+|[ivx]+)\s*$/i, "").trim() || rawKey;
						if (qCount > (standingChains.get(chainKey) || 0)) standingChains.set(chainKey, qCount);
					}
				}
				let standingSum = 0;
				for (const v of standingChains.values()) standingSum += v;
				questKills = Math.max(maxSingle, standingSum);
			}
		} catch (_) {}
		const best = Math.max(stored, native, questKills);
		if (best > stored) {
			try { lsSet("spkmod-enemy-kills", String(best)); } catch (_) {}
		}
		return best;
	}

	function checkKillAchievements(count) {
		for (const [req, id] of [
			[1, "kills_1"], [10, "kills_10"], [25, "kills_25"], [50, "kills_50"], [100, "kills_100"],
			[250, "kills_250"], [500, "kills_500"], [1000, "kills_1000"], [2500, "kills_2500"], [5000, "kills_5000"]
		]) {
			if (count >= req) unlockAchievement(id);
		}
	}

	window.spkmodRecordEnemyKill = function (n = 1) {
		const add = Math.max(1, parseInt(n, 10) || 1);
		const cur = (parseInt(lsGet("spkmod-enemy-kills", "0"), 10) || 0) + add;
		lsSet("spkmod-enemy-kills", String(cur));
		checkKillAchievements(Math.max(cur, getEnemyKillCount()));
	};

	const sessionStartAt = Date.now();
	let lastPassiveTickAt = Date.now();
	function checkPassiveAchievements(silent = false) {
		if (!cloudProfileHydrated && Date.now() - moduleBootAt < 12000) return;
		const prevSilent = forceSilentAch;
		if (silent) forceSilentAch = true;
		try {
		ensureStandingQuestsLoaded();
		const nowMs = Date.now();
		const deltaSec = Math.max(0, Math.min(120, Math.round((nowMs - lastPassiveTickAt) / 1000)));
		lastPassiveTickAt = nowMs;
		const bgmSrc = window.spkmodBgmSuppressSources || (typeof spkmodBgmSuppressSources !== "undefined" ? spkmodBgmSuppressSources : null);
		const isWatchingCinema = !!(
			bgmSrc?.cinema ||
			(typeof spkmodCinemaInZone !== "undefined" && spkmodCinemaInZone && window.spkmodCinemaConfig?.enabled !== false && !(typeof spkmodCinemaIsPaused !== "undefined" && spkmodCinemaIsPaused)) ||
			(typeof spkmodCinemaModeActive !== "undefined" && spkmodCinemaModeActive && !(typeof spkmodCinemaIsPaused !== "undefined" && spkmodCinemaIsPaused))
		);
		let cSec = parseInt(lsGet("spkmod-cinema-watch-sec", "0"), 10) || 0;
		if (deltaSec > 0 && isWatchingCinema) {
			cSec += deltaSec;
			lsSet("spkmod-cinema-watch-sec", String(cSec));
		}
		if (cSec >= 300) {
			unlockAchievement("cinema_5m");
			if (cSec >= 1800) unlockAchievement("cinema_30m");
			if (cSec >= 7200) unlockAchievement("cinema_2h");
			if (cSec >= 36000) unlockAchievement("cinema_10h");
			if (cSec >= 72000) unlockAchievement("cinema_20h");
			if (cSec >= 108000) unlockAchievement("cinema_30h");
			if (cSec >= 144000) unlockAchievement("cinema_40h");
			if (cSec >= 180000) unlockAchievement("cinema_50h");
		}
		if (deltaSec > 0 && (bgmSrc?.jukebox || window.__speakiMusicState?.isPlaying)) {
			const rSec = (parseInt(lsGet("spkmod-radio-listen-sec", "0"), 10) || 0) + deltaSec;
			lsSet("spkmod-radio-listen-sec", String(rSec));
			if (rSec >= 300) unlockAchievement("radio_5m");
			if (rSec >= 1800) unlockAchievement("radio_30m");
			if (rSec >= 7200) unlockAchievement("radio_2h");
			if (rSec >= 36000) unlockAchievement("radio_10h");
			if (rSec >= 72000) unlockAchievement("radio_20h");
			if (rSec >= 108000) unlockAchievement("radio_30h");
			if (rSec >= 144000) unlockAchievement("radio_40h");
			if (rSec >= 180000) unlockAchievement("radio_50h");
		}
		if (deltaSec > 0 && bgmSrc?.jam) {
			const jSec = (parseInt(lsGet("spkmod-jam-play-sec", "0"), 10) || 0) + deltaSec;
			lsSet("spkmod-jam-play-sec", String(jSec));
			if (jSec >= 600) unlockAchievement("jam_10m");
			if (jSec >= 3600) unlockAchievement("jam_1h");
		}
		const sessionMs = nowMs - sessionStartAt;
		if (sessionMs >= 3600000) unlockAchievement("session_1h");
		if (sessionMs >= 10800000) unlockAchievement("session_3h");
		const gs = typeof gameState !== "undefined" ? gameState : window.gameState;
		const lv = (gs && gs.myStat && Number(gs.myStat.level)) || 0;
		if (lv >= 5) unlockAchievement("lv5");
		if (lv >= 10) unlockAchievement("lv10");
		if (lv >= 15) unlockAchievement("lv15");
		if (lv >= 25) unlockAchievement("lv25");
		if (lv >= 40) unlockAchievement("lv40");
		if (lv >= 50) unlockAchievement("lv50");
		if (lv >= 60) unlockAchievement("lv60");
		if (lv >= 75) unlockAchievement("lv75");
		if (lv >= 85) unlockAchievement("lv85");
		if (lv >= 100) unlockAchievement("lv100");
		if (gs && gs.zoneId) {
			try {
				const arr = JSON.parse(lsGet("spkmod-visited-zones", "[]"));
				const zSet = new Set(Array.isArray(arr) ? arr : []);
				if (!zSet.has(gs.zoneId)) {
					zSet.add(gs.zoneId);
					lsSet("spkmod-visited-zones", JSON.stringify([...zSet]));
				}
				if (zSet.size >= 3) unlockAchievement("traveler_3");
				if (zSet.size >= 8) unlockAchievement("traveler_8");
			} catch (_) {}
		}
		if (typeof lunLastGold === "number") {
			if (lunLastGold >= 10000) unlockAchievement("gold_10k");
			if (lunLastGold >= 100000) unlockAchievement("gold_100k");
			if (lunLastGold >= 1000000) unlockAchievement("gold_1m");
		}
		checkKillAchievements(getEnemyKillCount());
		const skinId = window.spkmodSkinSettings?.equippedId || "";
		const vehId = window.spkmodVehicleSettings?.equippedId || "";
		const auraTier = (typeof spkmodAuraState !== "undefined" && spkmodAuraState?.tier) ? spkmodAuraState.tier : null;
		if (skinId) unlockAchievement("fashion");
		if (vehId) unlockAchievement("driver");
		if (window.spkmodPetSettings?.equippedId) unlockAchievement("petlover");
		if (auraTier) unlockAchievement("aura_glow");
		if (skinId === "costume_darknet_hacker" || skinId === "costume_xion_clerk" || vehId === "darknet_hoverboard" || auraTier === 101) {
			unlockAchievement("darknet_hacker");
		}
		const hr = new Date().getHours();
		if (hr >= 0 && hr < 5) unlockAchievement("night_owl");
		if (hr >= 5 && hr < 9) unlockAchievement("early_bird");
		if (bioText && bioText.trim().length > 0) unlockAchievement("bio_writer");
		if (window.spkmodMyStatus) unlockAchievement("status_setter");
		if (unlocked.size >= 5) unlockAchievement("collector");
		if (unlocked.size >= 10) unlockAchievement("collector10");
		if (unlocked.size >= 20) unlockAchievement("collector20");
		if (unlocked.size >= 35) unlockAchievement("collector35");
		if (unlocked.size >= 50) unlockAchievement("collector50");
		if (unlocked.size >= 65) unlockAchievement("collector65");
		if (unlocked.size >= 80) unlockAchievement("collector80");
		} finally {
			forceSilentAch = prevSilent;
		}
	}

	function unlockAchievement(id, opts = {}) {
		if (!id || unlocked.has(id)) return false;
		const ach = ACHIEVEMENTS.find(a => a.id === id);
		if (!ach) return false;
		const isSilent = !!(opts.silent || forceSilentAch || (!cloudProfileHydrated && Date.now() - moduleBootAt < 12000));
		unlocked.add(id);
		saveAchievements();
		scheduleCloudProfileSave(false);
		const broadcastAch = (aObj) => {
			if (isSilent) return;
			const nowB = Date.now();
			recentAchBroadcasts = recentAchBroadcasts.filter(ts => nowB - ts < 15000);
			if (recentAchBroadcasts.length >= 2) return;
			recentAchBroadcasts.push(nowB);
			try {
				const ctx = getRoomCtx();
				const countNow = unlocked.size;
				const totalNow = ACHIEVEMENTS.length;
				const uname = ctx.username || "Player";
				window.spkmodPushEvent?.("ach", aObj.icon, () => t("socialEventUnlocked", uname, `${aObj.icon} ${localizeAchName(aObj.name)}`, countNow, totalNow));
				if (ctx.username && ctx.username !== "Anonymous" && ctx.level >= 3 && ctx.baseUrl) {
					const safeFetch = window.spkmodSafeFetch || window.fetch;
					safeFetch(`${ctx.baseUrl}/api/jam/play`, {
						method: "POST",
						headers: { "Content-Type": "application/json" },
						body: JSON.stringify({
							username: ctx.username,
							playerId: ctx.playerId,
							sessionId: ctx.sessionId,
							level: ctx.level,
							channel: ctx.channel,
							zone: ctx.zone,
							social: { kind: "ach", value: aObj.name, icon: aObj.icon, count: unlocked.size, total: ACHIEVEMENTS.length }
						})
					}).catch(() => {});
				}
			} catch (_) {}
		};
		if (!isSilent) {
			showAchToast(ach);
			broadcastAch(ach);
		}
		for (const [minCount, cid, delay] of [[5, "collector", 400], [10, "collector10", 650], [20, "collector20", 900], [35, "collector35", 1150], [50, "collector50", 1400], [65, "collector65", 1650], [80, "collector80", 1900]]) {
			if (id !== cid && unlocked.size >= minCount && !unlocked.has(cid)) {
				const cAch = ACHIEVEMENTS.find(a => a.id === cid);
				if (cAch) {
					unlocked.add(cid);
					saveAchievements();
					if (!isSilent) {
						setTimeout(() => { showAchToast(cAch); broadcastAch(cAch); }, delay);
					}
				}
			}
		}
		if (tabBtns?.ach) tabBtns.ach.textContent = `${tPr("profTabAch")} (${unlocked.size}/${ACHIEVEMENTS.length})`;
		if (!modal.classList.contains("hidden")) renderActiveTab();
		return true;
	}
	window.spkmodUnlockAchievement = unlockAchievement;

	// --- Visible 3D Overhead Titles (Local + Remote Mod Users) ---
	function disposeSprite(sprite) {
		try {
			sprite.removeFromParent();
			if (sprite.material) {
				if (sprite.material.map) sprite.material.map.dispose();
				sprite.material.dispose();
			}
		} catch (_) {}
	}

	const titleEmoteImgCache = new Map();
	function resolveTitleEmoteUrl(code) {
		try {
			if (typeof window.spkmodResolveBubbleEmoteUrl === "function") {
				const u = window.spkmodResolveBubbleEmoteUrl(code);
				if (u) return u;
			}
			if (typeof spkmodResolveBubbleEmoteUrl === "function") {
				const u = spkmodResolveBubbleEmoteUrl(code);
				if (u) return u;
			}
			const catalogs = [
				window.lunCustomEmojis,
				window.lunTrickcalEmojis,
				window.lunTrickcal2Emojis,
				window.lunTrickcal3Emojis,
				window.lunTrickcal4Emojis,
				window.lunTrickcal5Emojis
			];
			for (const cat of catalogs) {
				if (cat && typeof cat[code] === "string" && cat[code]) return cat[code];
			}
		} catch (_) {}
		return "";
	}

	function tokenizeTitleText(text) {
		const segs = [];
		const re = /:([a-zA-Z0-9_+-]+):/g;
		let last = 0;
		let m;
		while ((m = re.exec(text)) !== null) {
			if (m.index > last) segs.push({ type: "text", val: text.slice(last, m.index) });
			const code = m[1];
			const url = resolveTitleEmoteUrl(code);
			if (url) segs.push({ type: "emote", code, url });
			else segs.push({ type: "text", val: m[0] });
			last = m.index + m[0].length;
		}
		if (last < text.length) segs.push({ type: "text", val: text.slice(last) });
		return segs;
	}

	function createTitleSprite(THREE, title, colorKey, statusKey = "", yOffset = 2.55) {
		const style = TITLE_COLORS[colorKey] || TITLE_COLORS.pink;
		const canvas = document.createElement("canvas");
		canvas.width = 512;
		canvas.height = 96;
		const ctx = canvas.getContext("2d");

		const sBadge = statusKey ? localizeStatus(statusKey) : "";
		const locTitle = title ? localizeTitle(title) : "";
		const tText = locTitle ? `« ${String(locTitle).slice(0, 42)} »` : "";
		const text = (sBadge && tText) ? `${sBadge} · ${tText}` : (tText || sBadge);
		const segs = tokenizeTitleText(text);
		const hasEmote = segs.some(s => s.type === "emote");
		const emoteSz = 32;
		const emotePad = 4;

		const tex = new THREE.CanvasTexture(canvas);

		const redraw = () => {
			ctx.clearRect(0, 0, 512, 96);
			ctx.font = "900 28px sans-serif";
			let totalW = 0;
			for (const s of segs) {
				if (s.type === "text") totalW += ctx.measureText(s.val).width;
				else totalW += emoteSz + emotePad;
			}
			const padX = 28;
			const pillW = Math.min(500, Math.max(160, Math.ceil(totalW + padX * 2)));
			const pillH = 60;
			const px = Math.round((512 - pillW) / 2);
			const py = Math.round((96 - pillH) / 2);
			const r = pillH / 2;

			ctx.beginPath();
			ctx.moveTo(px + r, py);
			ctx.lineTo(px + pillW - r, py);
			ctx.quadraticCurveTo(px + pillW, py, px + pillW, py + r);
			ctx.lineTo(px + pillW, py + pillH - r);
			ctx.quadraticCurveTo(px + pillW, py + pillH, px + pillW - r, py + pillH);
			ctx.lineTo(px + r, py + pillH);
			ctx.quadraticCurveTo(px, py + pillH, px, py + pillH - r);
			ctx.lineTo(px, py + r);
			ctx.quadraticCurveTo(px, py, px + r, py);
			ctx.closePath();

			ctx.fillStyle = "rgba(18, 12, 24, 0.84)";
			ctx.fill();

			if (style.rainbow) {
				const grad = ctx.createLinearGradient(px, 0, px + pillW, 0);
				grad.addColorStop(0, "#fb7185");
				grad.addColorStop(0.25, "#fbbf24");
				grad.addColorStop(0.5, "#34d399");
				grad.addColorStop(0.75, "#38bdf8");
				grad.addColorStop(1, "#c084fc");
				ctx.strokeStyle = grad;
			} else if (Array.isArray(style.grad) && style.grad.length >= 2) {
				const grad = ctx.createLinearGradient(px, 0, px + pillW, 0);
				style.grad.forEach((c, i) => grad.addColorStop(i / (style.grad.length - 1), c));
				ctx.strokeStyle = grad;
			} else {
				ctx.strokeStyle = (!tText && sBadge) ? "#fde047" : style.border;
			}
			ctx.lineWidth = 4;
			ctx.stroke();

			let gradText = null;
			if (style.rainbow && tText) {
				gradText = ctx.createLinearGradient(px + 20, 0, px + pillW - 20, 0);
				gradText.addColorStop(0, "#fda4af");
				gradText.addColorStop(0.25, "#fde68a");
				gradText.addColorStop(0.5, "#6ee7b7");
				gradText.addColorStop(0.75, "#7dd3fc");
				gradText.addColorStop(1, "#d8b4fe");
			} else if (Array.isArray(style.grad) && style.grad.length >= 2 && tText) {
				gradText = ctx.createLinearGradient(px + 20, 0, px + pillW - 20, 0);
				style.grad.forEach((c, i) => gradText.addColorStop(i / (style.grad.length - 1), c));
			}

			ctx.textBaseline = "middle";
			if (!hasEmote) {
				ctx.textAlign = "center";
				if (style.glitch && tText) {
					ctx.fillStyle = "#ec4899"; ctx.fillText(text, 256 - 2, 48);
					ctx.fillStyle = "#22d3ee"; ctx.fillText(text, 256 + 2, 48);
					ctx.fillStyle = "#ffffff"; ctx.fillText(text, 256, 48);
				} else if (gradText) {
					if (style.glow) { ctx.shadowColor = style.glow; ctx.shadowBlur = 12; }
					ctx.fillStyle = gradText;
					ctx.fillText(text, 256, 48);
				} else {
					ctx.shadowColor = style.glow || "rgba(0,0,0,0.9)";
					ctx.shadowBlur = style.glow ? 12 : 6;
					ctx.fillStyle = (!tText && sBadge) ? "#fef08a" : style.fg;
					ctx.fillText(text, 256, 48);
				}
			} else {
				ctx.textAlign = "left";
				const drawW = Math.min(totalW, pillW - 28);
				let curX = Math.round(256 - drawW / 2);
				for (const s of segs) {
					if (s.type === "text") {
						const w = ctx.measureText(s.val).width;
						if (style.glitch && tText) {
							ctx.shadowBlur = 0;
							ctx.fillStyle = "#ec4899"; ctx.fillText(s.val, curX - 2, 48);
							ctx.fillStyle = "#22d3ee"; ctx.fillText(s.val, curX + 2, 48);
							ctx.fillStyle = "#ffffff"; ctx.fillText(s.val, curX, 48);
						} else if (gradText) {
							if (style.glow) { ctx.shadowColor = style.glow; ctx.shadowBlur = 12; }
							ctx.fillStyle = gradText;
							ctx.fillText(s.val, curX, 48);
						} else {
							ctx.shadowColor = style.glow || "rgba(0,0,0,0.9)";
							ctx.shadowBlur = style.glow ? 12 : 6;
							ctx.fillStyle = (!tText && sBadge) ? "#fef08a" : style.fg;
							ctx.fillText(s.val, curX, 48);
						}
						curX += w;
					} else {
						ctx.shadowBlur = 0;
						let entry = titleEmoteImgCache.get(s.code);
						if (!entry) {
							const img = new Image();
							img.crossOrigin = "anonymous";
							entry = { img, loaded: false, waiters: [] };
							titleEmoteImgCache.set(s.code, entry);
							img.onload = () => {
								entry.loaded = true;
								const ws = entry.waiters.splice(0);
								for (const fn of ws) { try { fn(); } catch (_) {} }
							};
							img.src = s.url;
						}
						if (entry.loaded) {
							try { ctx.drawImage(entry.img, curX + emotePad / 2, 48 - emoteSz / 2, emoteSz, emoteSz); } catch (_) {}
						} else {
							entry.waiters.push(() => { redraw(); tex.needsUpdate = true; });
						}
						curX += emoteSz + emotePad;
					}
				}
			}
			tex.needsUpdate = true;
		};

		redraw();
		const mat = new THREE.SpriteMaterial({
			map: tex,
			transparent: true,
			depthTest: false,
			depthWrite: false
		});
		const sprite = new THREE.Sprite(mat);
		sprite.name = "spkmod_overhead_title";
		sprite.userData = { spkmodSkipNametagClear: true };
		sprite.scale.set(2.55, 0.48, 1);
		sprite.position.set(0, yOffset, 0);
		sprite.renderOrder = 999;
		return sprite;
	}

	function applyTitleToContainer(THREE, container, title, colorKey, statusKey = "", yOffset = 2.55) {
		if (!container || typeof container.add !== "function") return;
		const existing = attachedSprites.get(container);
		const clean = title ? String(title).trim().slice(0, 42) : "";
		const cleanStatus = (statusKey && STATUS_BADGES[statusKey]) ? statusKey : "";
		if (!clean && !cleanStatus) {
			if (existing) {
				disposeSprite(existing.sprite);
				attachedSprites.delete(container);
			}
			return;
		}
		const gs = typeof gameState !== "undefined" ? gameState : window.gameState;
		const isLocal = container === gs?.playerContainer;
		const lift = typeof window.spkmodGetStageLiftForPos === "function" ? window.spkmodGetStageLiftForPos(container.position, isLocal) : 0;
		const lang = (typeof spkmodLang === "string" && spkmodLang) ? spkmodLang : "en";
		const sig = `${lang}:${colorKey}:${cleanStatus}:${clean}`;
		if (existing && existing.sig === sig && existing.sprite.parent === container) {
			existing.sprite.userData = existing.sprite.userData || {};
			existing.sprite.userData.__spkmodTitleBaseY = yOffset;
			existing.sprite.position.y = yOffset + lift;
			existing.sprite.visible = true;
			return;
		}
		if (existing) disposeSprite(existing.sprite);
		const sprite = createTitleSprite(THREE, clean, colorKey, cleanStatus, yOffset + lift);
		sprite.userData = sprite.userData || {};
		sprite.userData.__spkmodTitleBaseY = yOffset;
		container.add(sprite);
		attachedSprites.set(container, { sprite, sig });
	}

	function syncOverheadTitles() {
		const ntMode = typeof lunNametagMode === "number" ? lunNametagMode : 0;
		if (window.spkmodSocialFxEnabled === false || ntMode === 3) {
			for (const [, entry] of attachedSprites) disposeSprite(entry.sprite);
			attachedSprites.clear();
			return;
		}
		const gs = typeof gameState !== "undefined" ? gameState : window.gameState;
		const THREE = (typeof spkmodGetThreeIfReady === "function" ? spkmodGetThreeIfReady() : null) || window.THREE;
		if (!gs || !THREE) return;

		const liveContainers = new Set();

		if (gs.playerContainer) {
			liveContainers.add(gs.playerContainer);
			applyTitleToContainer(
				THREE,
				gs.playerContainer,
				showOverheadTitle ? selectedTitle : "",
				titleColor,
				window.spkmodMyStatus || "",
				1.95
			);
		}

		const rpMap = gs.remotePlayers && gs.remotePlayers.remotePlayers;
		const partyNames = (ntMode === 1 && typeof getPartyNametagNames === "function") ? getPartyNametagNames() : null;
		if (rpMap && typeof rpMap.forEach === "function" && remoteTitles.size > 0) {
			rpMap.forEach((rp, key) => {
				const container = rp && rp.container;
				if (!container) return;
				const pName = String(rp.info?.name ?? rp.name ?? "").trim().toLowerCase();
				const origName = String(rp.info?.__spkmodOrigName ?? "").trim().toLowerCase();
				if (ntMode === 1 && partyNames && !partyNames.has(pName) && !(origName && partyNames.has(origName))) {
					return;
				}
				if (ntMode === 2 && typeof lunFriendNicknames !== "undefined" && !lunFriendNicknames.has(pName) && !(origName && lunFriendNicknames.has(origName))) {
					return;
				}
				const pid = String(rp.info?.id || rp.id || key || "").trim();
				const uname = pName;
				let entry = pid ? remoteTitles.get(pid) : null;
				if (!entry && uname) {
					for (const v of remoteTitles.values()) {
						if (v.username && v.username.toLowerCase() === uname) {
							entry = v;
							break;
						}
					}
				}
				if (entry && (entry.title || entry.status)) {
					liveContainers.add(container);
					applyTitleToContainer(THREE, container, entry.title, entry.color, entry.status || "");
				}
			});
		}

		for (const [container, entry] of attachedSprites) {
			if (!liveContainers.has(container) || !container.parent) {
				disposeSprite(entry.sprite);
				attachedSprites.delete(container);
			}
		}
	}
	window.spkmodSyncOverheadTitles = syncOverheadTitles;

	function getRoomCtx() {
		const gs = typeof gameState !== "undefined" ? gameState : window.gameState;
		const username = (gs && gs.myPlayerName) ? String(gs.myPlayerName).trim() : (lsGet("spkmod-last-player-name", ""));
		const playerId = (gs && gs.myPlayerId) ? String(gs.myPlayerId).trim() : (lsGet("spkmod-last-player-id", ""));
		const level = (gs && gs.myStat && gs.myStat.level) ? Math.max(1, parseInt(gs.myStat.level, 10) || 1) : 1;
		const channel = typeof window.spkmodGetCurrentChannel === "function"
			? window.spkmodGetCurrentChannel(gs)
			: Math.max(1, Math.min(99, parseInt(gs?.getCurrentChannel?.() ?? gs?.currentChannel ?? gs?.channel ?? gs?.requestedChannel ?? 1, 10) || 1));
		const zone = Math.max(0, Math.min(9999, parseInt(gs?.zoneId ?? 1, 10) || 1));
		const baseUrl = typeof SPKMOD_SERVER_URL === "string" ? SPKMOD_SERVER_URL : "";
		const sessionId = (typeof spkmodMusicJam !== "undefined" && spkmodMusicJam?.state?.sessionId)
			? spkmodMusicJam.state.sessionId
			: "prof";
		return { username, playerId, level, channel, zone, baseUrl, sessionId };
	}

	function broadcastMyProfile() {
		const ctx = getRoomCtx();
		if (!ctx.username || ctx.username === "Anonymous" || ctx.level < 3 || !ctx.baseUrl) return false;
		const safeFetch = window.spkmodSafeFetch || window.fetch;
		safeFetch(`${ctx.baseUrl}/api/jam/play`, {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({
				username: ctx.username,
				playerId: ctx.playerId,
				sessionId: ctx.sessionId,
				level: ctx.level,
				channel: ctx.channel,
				zone: ctx.zone,
				social: {
					kind: "profile",
					title: showOverheadTitle ? selectedTitle : "",
					color: titleColor,
					status: window.spkmodMyStatus || "",
					theme: selectedTheme,
					avatar: selectedAvatar,
					bio: bioText.slice(0, 120),
					achCount: unlocked.size
				}
			})
		}).catch(() => {});
		return true;
	}
	const broadcastMyTitle = broadcastMyProfile;

	function broadcastMyProps() {
		const ctx = getRoomCtx();
		if (!ctx.username || ctx.username === "Anonymous" || ctx.level < 3 || !ctx.baseUrl) return;
		const safeFetch = window.spkmodSafeFetch || window.fetch;
		safeFetch(`${ctx.baseUrl}/api/jam/play`, {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({
				username: ctx.username,
				playerId: ctx.playerId,
				sessionId: ctx.sessionId,
				level: ctx.level,
				channel: ctx.channel,
				zone: ctx.zone,
				social: {
					kind: "props",
					value: "sync",
					props: activeProps.map(p => ({ kind: p.kind, x: p.x, y: p.y, z: p.z, yaw: p.yaw, sign: p.sign || "" }))
				}
			})
		}).catch(() => {});
	}

	const PROP_TTL_MS = 5 * 60 * 1000;
	const PROP_NEARBY_DIST = 12;
	const PROP_KEEPALIVE_MS = 150000;
	let lastPropKeepaliveAt = 0;
	const remotePropTimes = new Map();

	function clearRemotePropsFor(pKey) {
		const list = remoteProps.get(pKey);
		if (list) {
			for (const g of list) disposePropGroup(g);
			remoteProps.delete(pKey);
		}
		remotePropTimes.delete(pKey);
	}

	function clearAllRemoteProps() {
		for (const k of [...remoteProps.keys()]) clearRemotePropsFor(k);
	}

	function applyRemoteProps(pKey, propList) {
		clearRemotePropsFor(pKey);
		if (window.spkmodPropsSystemEnabled === false) return;
		if (!showOthersProps || !Array.isArray(propList) || propList.length === 0) return;
		const gs = typeof gameState !== "undefined" ? gameState : window.gameState;
		const THREE = (typeof spkmodGetThreeIfReady === "function" ? spkmodGetThreeIfReady() : null) || window.THREE;
		if (!gs?.scene || !THREE) return;
		const created = [];
		for (const p of propList.slice(0, MAX_PROPS)) {
			if (!p || !p.kind) continue;
			const g = buildPropGroup(THREE, p.kind, p.sign || "");
			if (!g) continue;
			g.position.set(Number(p.x) || 0, Number(p.y) || 0, Number(p.z) || 0);
			g.rotation.y = Number(p.yaw) || 0;
			g.userData = g.userData || {};
			g.userData.propKind = p.kind;
			gs.scene.add(g);
			created.push(g);
		}
		if (created.length > 0) {
			remoteProps.set(pKey, created);
			remotePropTimes.set(pKey, Date.now());
			ensurePropAnimLoop();
		}
	}

	window.spkmodGetSitPropHeightAt = function (pos) {
		if (!pos) return 0;
		const px = Number(pos.x) || 0, py = Number(pos.y) || 0, pz = Number(pos.z) || 0;
		const SIT_HEIGHT_BY_KIND = {
			plush_sofa: 0.49,
			chair: 0.42,
			bench: 0.44,
			moon_chair: 0.45,
			kotatsu: 0.14,
			picnic_blanket: 0.08,
			plush_pile: 0.34,
			swing: 0.42,
			picnic: 0.42
		};
		const GLB_SIT_KINDS = new Set(["hs_sofa_red", "hs_bench_winter", "hs_snow_bench_double"]);
		const THREE = (typeof spkmodGetThreeIfReady === "function" ? spkmodGetThreeIfReady() : null) || window.THREE;
		let bestH = 0;
		const checkGroup = (kind, grp) => {
			if (!grp || !kind) return;
			const fixed = Object.prototype.hasOwnProperty.call(SIT_HEIGHT_BY_KIND, kind) ? SIT_HEIGHT_BY_KIND[kind] : 0;
			if (!fixed && !GLB_SIT_KINDS.has(kind)) return;
			if (!THREE || typeof THREE.Box3 !== "function") {
				const dx = Math.abs(px - (grp.position?.x || 0));
				const dz = Math.abs(pz - (grp.position?.z || 0));
				if (dx <= 1.2 && dz <= 0.7 && fixed > bestH) bestH = fixed;
				return;
			}
			try {
				const box = new THREE.Box3().setFromObject(grp);
				if (box.isEmpty()) return;
				const margin = 0.25;
				if (px >= box.min.x - margin && px <= box.max.x + margin && pz >= box.min.z - margin && pz <= box.max.z + margin) {
					const h = fixed || Math.max(0, Math.min(0.65, box.max.y - py));
					if (h > bestH) bestH = h;
				}
			} catch (_) {}
		};
		for (const p of activeProps) {
			if (p && p.group) checkGroup(p.kind, p.group);
		}
		for (const list of remoteProps.values()) {
			if (!Array.isArray(list)) continue;
			for (const g of list) {
				if (g && g.userData && g.userData.propKind) checkGroup(g.userData.propKind, g);
			}
		}
		return bestH;
	};

	window.spkmodGetStagePositions = function () {
		const out = [];
		for (const p of activeProps) {
			if (p && p.kind === "stage") out.push({ x: Number(p.x) || 0, y: Number(p.y) || 0, z: Number(p.z) || 0 });
		}
		for (const list of remoteProps.values()) {
			if (!Array.isArray(list)) continue;
			for (const g of list) {
				if (g && g.userData && g.userData.propKind === "stage" && g.position) {
					out.push({ x: g.position.x, y: g.position.y, z: g.position.z });
				}
			}
		}
		return out;
	};

	window.spkmodGetRampPositions = function () {
		const out = [];
		for (const p of activeProps) {
			if (p && p.kind === "skate_ramp") out.push({ x: Number(p.x) || 0, y: Number(p.y) || 0, z: Number(p.z) || 0, yaw: Number(p.yaw) || 0 });
		}
		for (const list of remoteProps.values()) {
			if (!Array.isArray(list)) continue;
			for (const g of list) {
				if (g && g.userData && g.userData.propKind === "skate_ramp" && g.position) {
					out.push({ x: g.position.x, y: g.position.y, z: g.position.z, yaw: g.rotation ? (g.rotation.y || 0) : 0 });
				}
			}
		}
		return out;
	};

	// --- Inspectable Speaki Cards ---
	const inspectModal = document.createElement("div");
	inspectModal.id = "spkmod-inspect-card";
	inspectModal.style.cssText = "display:none;position:fixed;top:24%;left:50%;transform:translateX(-50%);z-index:2147483645;width:270px;border-radius:12px;padding:12px;box-sizing:border-box;color:#fff;box-shadow:0 12px 32px rgba(0,0,0,0.8);flex-direction:column;gap:8px;";
	document.body.appendChild(inspectModal);

	function openInspectCard(prof) {
		if (!prof) return;
		unlockAchievement("inspector");
		const th = CARD_THEMES[prof.theme] || CARD_THEMES.darknet;
		const tc = TITLE_COLORS[prof.color] || TITLE_COLORS.pink;
		inspectModal.style.background = th.bg;
		inspectModal.style.border = `2px solid ${th.border}`;
		inspectModal.style.display = "flex";
		const titleStyle = getTitleTextCss(tc);
		const avCode = (typeof prof.avatar === "string" && /^:[a-zA-Z0-9_+-]{1,32}:$/.test(prof.avatar)) ? prof.avatar : CARD_AVATARS[0];
		const avHtml = typeof renderSpkmodInlineEmojis === "function"
			? renderSpkmodInlineEmojis(avCode, "width:100%;height:100%;object-fit:cover;display:block;")
			: "👾";
		const esc = s => String(s || "").replace(/[<>&]/g, "");
		inspectModal.innerHTML = "";
		const top = document.createElement("div");
		top.style.cssText = "display:flex;align-items:center;gap:10px;";
		const av = document.createElement("div");
		av.style.cssText = `width:46px;height:46px;border-radius:50%;overflow:hidden;border:2px solid ${th.border};background:#1e1620;flex-shrink:0;`;
		av.innerHTML = avHtml;
		const info = document.createElement("div");
		info.style.cssText = "flex:1;min-width:0;";
		const stBadge = prof.status && STATUS_BADGES[prof.status] ? `<span style="display:inline-block;white-space:nowrap;font-size:10px;background:rgba(0,0,0,0.45);padding:1px 6px;border-radius:999px;color:#fef08a;">${localizeStatus(prof.status)}</span>` : "";
		const dispTitle = prof.title ? localizeTitle(prof.title) : "";
		info.innerHTML = `<div style="display:flex;align-items:center;flex-wrap:wrap;gap:5px;font-weight:900;font-size:14px;color:${th.name};"><span>${esc(prof.username)}</span><span style="font-size:11px;color:#fde68a;">Lv.${prof.level || "?"}</span>${stBadge}</div><div style="margin-top:2px;font-size:11px;line-height:1.3;${titleStyle}">${dispTitle ? `« ${renderTitleRichHtml(dispTitle)} »` : (prof.isVanilla ? "Vanilla Player" : "SpeakiMod+ Player")}</div>`;
		const xBtn = document.createElement("button");
		xBtn.type = "button"; xBtn.textContent = "✕";
		xBtn.style.cssText = "background:rgba(0,0,0,0.35);border:1px solid rgba(255,255,255,0.25);color:#fff;border-radius:6px;padding:2px 6px;cursor:pointer;font-size:11px;align-self:flex-start;";
		xBtn.onclick = () => { inspectModal.style.display = "none"; };
		top.append(av, info, xBtn);
		inspectModal.appendChild(top);
		if (prof.bio) {
			const bio = document.createElement("div");
			bio.style.cssText = "background:rgba(0,0,0,0.28);border-radius:8px;padding:6px 8px;font-size:11px;color:#f1f5f9;word-break:break-word;";
			bio.textContent = prof.bio;
			inspectModal.appendChild(bio);
		}
		if (typeof prof.achCount === "number" && prof.achCount > 0) {
			const foot = document.createElement("div");
			foot.style.cssText = "font-size:10.5px;font-weight:700;color:#fde68a;text-align:right;";
			foot.textContent = `🏆 ${prof.achCount} / ${ACHIEVEMENTS.length}`;
			inspectModal.appendChild(foot);
		}
	}

	function isRadialVisible() {
		const w = document.querySelector(".sr-emote-radial");
		return !!w && getComputedStyle(w).display !== "none";
	}

	function collectCandidateIdsAndNames(rp, pid, uname) {
		const ids = new Set();
		const names = new Set();
		const addId = (v) => {
			const s = String(v == null ? "" : v).trim();
			if (s) ids.add(s);
		};
		const addName = (v) => {
			const s = String(v == null ? "" : v).trim().toLowerCase();
			if (s && s !== "player" && s !== "anonymous") names.add(s);
		};
		addId(pid);
		addId(rp?.info?.id);
		addId(rp?.info?.playerId);
		addId(rp?.id);
		addName(uname);
		addName(rp?.info?.__spkmodOrigName);
		addName(rp?.info?.name);
		addName(rp?.name);
		return { ids, names };
	}

	function matchMapByIdOrName(map, ids, names) {
		if (!map) return false;
		if (typeof map.has === "function") {
			for (const id of ids) {
				if (map.has(id)) return true;
			}
			for (const nm of names) {
				if (map.has(nm) || map.has(`name:${nm}`)) return true;
			}
		}
		if (typeof map.values === "function") {
			for (const entry of map.values()) {
				if (!entry || typeof entry !== "object") continue;
				const ep = String(entry.playerId ?? entry.id ?? "").trim();
				const en = String(entry.playerName ?? entry.username ?? entry.name ?? "").trim().toLowerCase();
				if (ep && ids.has(ep)) return true;
				if (en && names.has(en)) return true;
			}
		}
		return false;
	}

	function detectRemoteModUser(rp, pid, uname) {
		const { ids, names } = collectCandidateIdsAndNames(rp, pid, uname);
		if (window.__spkmodTelemetryModUsers) {
			for (const id of ids) {
				if (window.__spkmodTelemetryModUsers.has(id)) return true;
			}
			for (const nm of names) {
				if (window.__spkmodTelemetryModUsers.has(nm)) return true;
			}
		}
		if (rp && rp.container && typeof rp.container.traverse === "function") {
			let found = false;
			try {
				rp.container.traverse((o) => {
					if (found || !o) return;
					const nm = String(o.name || "");
					if (nm.startsWith("spkmod_") || o.userData?.__spkmodFx || o.userData?.spkmodSkinHandProp || o.userData?.spkmodAura || o.userData?.spkmodVehicle || o.userData?.spkmodCartSkin) {
						found = true;
					}
				});
			} catch (_) {}
			if (found) return true;
		}
		try {
			if (typeof _spkmodRemoteSkinStates !== "undefined" && matchMapByIdOrName(_spkmodRemoteSkinStates, ids, names)) return true;
			if (typeof _spkmodRemoteSkinPendingById !== "undefined" && matchMapByIdOrName(_spkmodRemoteSkinPendingById, ids, names)) return true;
			if (typeof _spkmodRemoteSkinPendingByName !== "undefined" && matchMapByIdOrName(_spkmodRemoteSkinPendingByName, ids, names)) return true;
			if (typeof _spkmodRemoteModNativeSkinCodes !== "undefined" && matchMapByIdOrName(_spkmodRemoteModNativeSkinCodes, ids, names)) return true;
			if (typeof _spkmodAppliedSkins !== "undefined" && matchMapByIdOrName(_spkmodAppliedSkins, ids, names)) return true;
		} catch (_) {}
		try {
			if (typeof spkmodRemotePetInstances !== "undefined" && matchMapByIdOrName(spkmodRemotePetInstances, ids, names)) return true;
			if (typeof spkmodPendingRemotePetsById !== "undefined" && matchMapByIdOrName(spkmodPendingRemotePetsById, ids, names)) return true;
			if (typeof spkmodPendingRemotePetsByName !== "undefined" && matchMapByIdOrName(spkmodPendingRemotePetsByName, ids, names)) return true;
		} catch (_) {}
		try {
			if (typeof _spkmodRemoteVehicleStates !== "undefined" && matchMapByIdOrName(_spkmodRemoteVehicleStates, ids, names)) return true;
			if (typeof _spkmodRemoteVehicleInstances !== "undefined" && matchMapByIdOrName(_spkmodRemoteVehicleInstances, ids, names)) return true;
		} catch (_) {}
		try {
			if (typeof _spkmodRemoteCartSkinStates !== "undefined" && matchMapByIdOrName(_spkmodRemoteCartSkinStates, ids, names)) return true;
		} catch (_) {}
		try {
			if (typeof spkmodRemoteAuras !== "undefined" && matchMapByIdOrName(spkmodRemoteAuras, ids, names)) return true;
		} catch (_) {}
		if (matchMapByIdOrName(remoteProps, ids, names)) return true;
		try {
			const rpJam = typeof spkmodMusicJam !== "undefined" && spkmodMusicJam?.state?.recentPlayers;
			if (rpJam && matchMapByIdOrName(rpJam, ids, names)) return true;
		} catch (_) {}
		return false;
	}

	window.spkmodIsRemoteModUser = function (rp, pid, uname) {
		const { ids, names } = collectCandidateIdsAndNames(rp, pid, uname);
		for (const id of ids) {
			if (knownModUsers.has(id) || remoteTitles.has(id)) return true;
		}
		for (const nm of names) {
			if (knownModUsers.has(nm) || remoteTitles.has(nm)) return true;
		}
		for (const v of remoteTitles.values()) {
			if (v && v.username && names.has(v.username.toLowerCase())) return true;
		}
		try {
			const activeJammers = typeof spkmodMusicJam !== "undefined" && spkmodMusicJam?.state?.activeJammers;
			if (activeJammers && matchMapByIdOrName(activeJammers, ids, names)) return true;
		} catch (_) {}
		return detectRemoteModUser(rp, pid, uname);
	};

	window.spkmodSetRightClickCardEnabled = (enabled) => {
		const on = !!enabled;
		window.spkmodRightClickCardEnabled = on;
		lsSet("spkmod-right-click-card-enabled", on ? "true" : "false");
		if (typeof lunPanelElements !== "undefined" && lunPanelElements.rightClickCardToggleInput) {
			lunPanelElements.rightClickCardToggleInput.checked = on;
		}
		if (!on && inspectModal) inspectModal.style.display = "none";
	};

	function tryInspectAt(clientX, clientY) {
		if (window.spkmodRightClickCardEnabled === false) return false;
		const gs = typeof gameState !== "undefined" ? gameState : window.gameState;
		const rpMap = gs && gs.remotePlayers && gs.remotePlayers.remotePlayers;
		if (!rpMap || !gs.camera) return false;
		const THREE = (typeof spkmodGetThreeIfReady === "function" ? spkmodGetThreeIfReady() : null) || window.THREE;
		const pad = 12;
		let bestBox = null, bestBoxZ = Infinity, bestBoxNorm = Infinity;
		let bestNear = null, bestNearDist = 48;
		const vw = window.innerWidth, vh = window.innerHeight;
		const cornerVec = (THREE && typeof THREE.Vector3 === "function") ? new THREE.Vector3() : null;
		const projectPt = (x, y, z) => {
			const v = cornerVec ? cornerVec.set(x, y, z) : gs.camera.position.clone().set(x, y, z);
			v.project(gs.camera);
			if (v.z < -1 || v.z > 1) return null;
			return { sx: (v.x * 0.5 + 0.5) * vw, sy: (-v.y * 0.5 + 0.5) * vh, sz: v.z };
		};
		rpMap.forEach((rp, key) => {
			const pos = rp && rp.container && rp.container.position;
			if (!pos || typeof pos.clone !== "function") return;
			try {
				const stageLift = typeof window.spkmodGetStageLiftForPos === "function"
					? (window.spkmodGetStageLiftForPos(pos, false) || 0)
					: 0;
				const visScale = Number(rp.avatar?.root?.children?.[0]?.scale?.y) || 0;
				const scale = Math.max(0.5, visScale > 0.05 ? visScale : ((Number(rp.visualScalePermille) || 1000) / 1000));
				const bMinX = pos.x - 0.52 * scale, bMinY = pos.y + stageLift, bMinZ = pos.z - 0.52 * scale;
				const bMaxX = pos.x + 0.52 * scale, bMaxY = pos.y + stageLift + 1.85 * scale, bMaxZ = pos.z + 0.52 * scale;
				const centerPt = projectPt(pos.x, pos.y + stageLift + 0.92 * scale, pos.z);
				if (!centerPt) return;
				let sMinX = Infinity, sMaxX = -Infinity, sMinY = Infinity, sMaxY = -Infinity;
				let anyValid = false;
				for (const cx of [bMinX, bMaxX]) {
					for (const cy of [bMinY, bMaxY]) {
						for (const cz of [bMinZ, bMaxZ]) {
							const p = projectPt(cx, cy, cz);
							if (!p) continue;
							anyValid = true;
							if (p.sx < sMinX) sMinX = p.sx;
							if (p.sx > sMaxX) sMaxX = p.sx;
							if (p.sy < sMinY) sMinY = p.sy;
							if (p.sy > sMaxY) sMaxY = p.sy;
						}
					}
				}
				if (!anyValid) return;
				const cx = (sMinX + sMaxX) * 0.5;
				const cy = (sMinY + sMaxY) * 0.5;
				if (clientX >= sMinX - pad && clientX <= sMaxX + pad && clientY >= sMinY - pad && clientY <= sMaxY + pad) {
					const hw = Math.max(22, (sMaxX - sMinX) * 0.5 + pad);
					const hh = Math.max(22, (sMaxY - sMinY) * 0.5 + pad);
					const norm = Math.hypot((clientX - cx) / hw, (clientY - cy) / hh);
					const depth = centerPt.sz;
					if (depth < bestBoxZ - 0.002 || (Math.abs(depth - bestBoxZ) <= 0.002 && norm < bestBoxNorm)) {
						bestBoxZ = depth;
						bestBoxNorm = norm;
						bestBox = { rp, key };
					}
				} else {
					const d = Math.hypot(centerPt.sx - clientX, centerPt.sy - clientY);
					if (d < bestNearDist) {
						bestNearDist = d;
						bestNear = { rp, key };
					}
				}
			} catch (_) {}
		});
		const best = bestBox || bestNear;
		if (!best) return false;
		const pid = String(best.rp.info?.id || best.rp.id || best.key || "").trim();
		const uname = String(best.rp.info?.__spkmodOrigName || best.rp.info?.name || best.rp.name || "Player").trim();
		const unameL = uname.toLowerCase();
		const lv = best.rp.info?.level || best.rp.level || "?";
		let prof = (unameL && remoteTitles.get(unameL)) || (pid && remoteTitles.get(pid)) || null;
		if (!prof) {
			for (const v of remoteTitles.values()) {
				if (v.username && v.username.toLowerCase() === unameL) { prof = v; break; }
			}
		}
		const isMod = !!prof || window.spkmodIsRemoteModUser(best.rp, pid, uname);
		openInspectCard(prof || { username: uname, level: lv, title: "", color: "pink", status: "", theme: "darknet", avatar: CARD_AVATARS[0], bio: "", achCount: 0, isVanilla: !isMod });
		return true;
	}

	let rcDown = null;
	let suppressCtxUntil = 0;

	window.addEventListener("pointerdown", (e) => {
		if (e.target && e.target.tagName !== "CANVAS") return;
		if (e.altKey && e.button === 0) {
			tryInspectAt(e.clientX, e.clientY);
			return;
		}
		if (e.button === 2 && !isRadialVisible()) {
			rcDown = { x: e.clientX, y: e.clientY, t: performance.now() };
		}
	}, true);

	window.addEventListener("pointerup", (e) => {
		if (e.button !== 2 || !rcDown) return;
		const down = rcDown;
		rcDown = null;
		if (isRadialVisible()) return;
		if (Math.hypot(e.clientX - down.x, e.clientY - down.y) < 6 && performance.now() - down.t < 350) {
			if (tryInspectAt(e.clientX, e.clientY)) {
				suppressCtxUntil = performance.now() + 250;
			}
		}
	}, true);

	window.addEventListener("contextmenu", (e) => {
		if (performance.now() < suppressCtxUntil) {
			e.preventDefault();
			e.stopPropagation();
		}
	}, true);

	window.addEventListener("spkmod-status-changed", () => {
		if (window.spkmodMyStatus) unlockAchievement("status_setter");
		syncOverheadTitles();
		broadcastMyProfile();
	});

	window.addEventListener("spkmod-avatar-changed", (e) => {
		const code = e.detail && e.detail.code;
		selectedAvatar = (typeof code === "string" && /^:[a-zA-Z0-9_+-]{1,32}:$/.test(code)) ? code : CARD_AVATARS[0];
		lsSet("spkmod-profile-avatar", selectedAvatar);
		scheduleCloudProfileSave(true);
		broadcastMyProfile();
		if (!modal.classList.contains("hidden")) renderActiveTab();
	});

	window.spkmodGetRemoteAvatarByName = function (uname) {
		const target = String(uname || "").trim().toLowerCase();
		if (!target) return "";
		for (const prof of remoteTitles.values()) {
			if (prof && prof.username && prof.username.toLowerCase() === target && typeof prof.avatar === "string" && /^:[a-zA-Z0-9_+-]{1,32}:$/.test(prof.avatar)) {
				return prof.avatar;
			}
		}
		return "";
	};

	window.addEventListener("spkmod-cloud-data-changed", () => {
		scheduleCloudProfileSave(true);
	});
	window.addEventListener("spkmod-jam-presence", (e) => {
		const d = e?.detail;
		if (d && d.action === "join") {
			markKnownModUser(d.playerId, d.username);
		}
	});
	window.addEventListener("spkmod-jam-hello", (e) => {
		const d = e.detail;
		remoteTitles.clear();
		clearAllRemoteProps();
		if (d && Array.isArray(d.titles)) {
			for (const t of d.titles) {
				if (!t) continue;
				markKnownModUser(t.playerId, t.username);
				const unameL = String(t.username || "").trim().toLowerCase();
				const k = unameL || String(t.playerId || "").trim();
				if (k) remoteTitles.set(k, {
					playerId: t.playerId || "",
					username: t.username || "",
					level: t.level || 1,
					title: t.title || "",
					color: t.color || "pink",
					status: t.status || "",
					theme: t.theme || "darknet",
					avatar: t.avatar || CARD_AVATARS[0],
					bio: t.bio || "",
					achCount: Number(t.achCount) || 0
				});
			}
		}
		if (d && Array.isArray(d.props)) {
			for (const entry of d.props) {
				if (!entry) continue;
				markKnownModUser(entry.playerId, entry.username);
				const k = String(entry.playerId || (entry.username || "").toLowerCase()).trim();
				if (k) applyRemoteProps(k, entry.props);
			}
		}
		if (d) {
			for (const field of ["emotes", "heldToys", "songs", "jammers", "players"]) {
				if (!Array.isArray(d[field])) continue;
				for (const entry of d[field]) {
					if (entry) markKnownModUser(entry.playerId, entry.username || entry.name);
				}
			}
		}
		syncOverheadTitles();
		setTimeout(() => {
			if (!broadcastMyProfile()) {
				setTimeout(() => { broadcastMyProfile(); }, 2900);
			}
		}, 600);
		if (activeProps.length > 0) {
			setTimeout(broadcastMyProps, 900);
		}
	});

	window.addEventListener("spkmod-social-event", (e) => {
		const evt = e.detail;
		if (!evt || !evt.social) return;
		const mySession = (typeof spkmodMusicJam !== "undefined" && spkmodMusicJam?.state?.sessionId) ? spkmodMusicJam.state.sessionId : "";
		if (mySession && evt.sessionId === mySession) return;
		const unameL = String(evt.username || "").trim().toLowerCase();
		const k = unameL || String(evt.playerId || "").trim();
		if (!k) return;
		markKnownModUser(evt.playerId, evt.username);
		const { kind } = evt.social;
		if (kind === "profile" || kind === "title") {
			const prev = remoteTitles.get(k) || { playerId: evt.playerId || "", username: evt.username || "", level: 1, title: "", color: "pink", status: "", theme: "darknet", avatar: CARD_AVATARS[0], bio: "", achCount: 0 };
			const next = {
				...prev,
				playerId: evt.playerId || prev.playerId,
				username: evt.username || prev.username,
				level: evt.social.level || prev.level,
				title: (kind === "title" ? String(evt.social.value || "") : String(evt.social.title ?? evt.social.value ?? prev.title)).trim().slice(0, 42),
				color: evt.social.color || prev.color,
				status: kind === "profile" && evt.social.status !== undefined ? String(evt.social.status) : prev.status,
				theme: evt.social.theme || prev.theme,
				avatar: evt.social.avatar || prev.avatar,
				bio: kind === "profile" && evt.social.bio !== undefined ? String(evt.social.bio) : prev.bio,
				achCount: evt.social.achCount !== undefined ? Number(evt.social.achCount) : prev.achCount
			};
			remoteTitles.set(k, next);
			syncOverheadTitles();
		} else if (kind === "status") {
			const prev = remoteTitles.get(k) || { playerId: evt.playerId || "", username: evt.username || "", level: 1, title: "", color: "pink", status: "", theme: "darknet", avatar: CARD_AVATARS[0], bio: "", achCount: 0 };
			prev.status = String(evt.social.value || "");
			remoteTitles.set(k, prev);
			syncOverheadTitles();
		} else if (kind === "props") {
			applyRemoteProps(k, evt.social.props || []);
		} else if (kind === "title_grant") {
			const targetL = String(evt.social.targetUsername || "").trim().toLowerCase();
			const myNameL = String(getPlayerName() || "").trim().toLowerCase();
			if (targetL && myNameL && targetL === myNameL) {
				const id = String(evt.social.id || "").trim();
				const label = String(evt.social.label || "").trim();
				const icon = String(evt.social.icon || "").trim();
				if (label) {
					myGrantedTitles = myGrantedTitles.filter(t => t && t.id !== id && String(t.label || "").toLowerCase() !== label.toLowerCase());
					myGrantedTitles.push({ id, label, icon, grantedBy: evt.username || "Glas", grantedAt: evt.ts || Date.now() });
					saveMyGrantedTitles();
					try {
						const disp = icon ? `${icon} ${label}` : label;
						const msg = (typeof tCustom === "function")
							? tCustom("titleGrantedToast", `✨ You received the special title: « ${disp} »!`).replace("{title}", disp)
							: `✨ You received the special title: « ${disp} »!`;
						window.spkmodShowToast?.(msg, 5000);
						window.spkmodPlayUiTone?.([587, 784, 988, 1175], 0.08, 0.09);
					} catch (_) {}
					if (modal && !modal.classList.contains("hidden") && activeTab === "card") renderActiveTab();
				}
			}
		} else if (kind === "title_revoke") {
			const targetL = String(evt.social.targetUsername || "").trim().toLowerCase();
			const myNameL = String(getPlayerName() || "").trim().toLowerCase();
			if (targetL && myNameL && targetL === myNameL) {
				const id = String(evt.social.id || "").trim().toLowerCase();
				const labelL = String(evt.social.label || "").trim().toLowerCase();
				myGrantedTitles = myGrantedTitles.filter(t => {
					if (!t) return false;
					if (id && String(t.id || "").toLowerCase() === id) return false;
					if (labelL && String(t.label || "").toLowerCase() === labelL) return false;
					return true;
				});
				saveMyGrantedTitles();
				if (modal && !modal.classList.contains("hidden") && activeTab === "card") renderActiveTab();
			}
		}
	});

	setInterval(() => { if (!document.hidden) syncOverheadTitles(); }, 1200);
	setInterval(() => { if (!document.hidden) checkPassiveAchievements(); }, 15000);
	setInterval(() => {
		if (document.hidden) return;
		const ctx = getRoomCtx();
		if (ctx.username && ctx.username !== "Anonymous" && ctx.level >= 3 && ctx.baseUrl) {
			broadcastMyProfile();
		}
	}, 4 * 60 * 1000);

	// --- Placeable 3D Props ---
	function disposePropGroup(group) {
		if (!group) return;
		try {
			group.removeFromParent();
			group.traverse(o => {
				if (o.userData?.spkmodSharedGlb) return;
				if (o.geometry && !o.geometry.userData?.__spkmodPooled) o.geometry.dispose();
				if (o.material) {
					const mats = Array.isArray(o.material) ? o.material : [o.material];
					for (const m of mats) {
						if (m.userData?.__spkmodPooled) continue;
						if (m.map && !m.map.userData?.__spkmodPooled) m.map.dispose();
						m.dispose();
					}
				}
			});
		} catch (_) {}
	}

	const HIDE_SEEK_GLB_PROPS = {
		// Levels spread evenly from 1 to 100 across all 122 non-landmark Hide & Seek assets
		hs_apple_crate: { label: "🍎 Apple Crate", url: "/models/hide-seek/apple-crate.glb", scale: 1, level: 1 },
		hs_sack: { label: "💰 Burlap Sack", url: "/models/hide-seek/sack.glb", scale: 1, level: 2 },
		hs_traffic_cone: { label: "🚧 Traffic Cone", url: "/models/hide-seek/traffic-cone.glb", scale: 1, level: 3 },
		hs_gift_box_small: { label: "🎁 Small Gift Box", url: "/models/hide-seek/gift-box-small.glb", scale: 1, level: 4 },
		hs_stool: { label: "🪑 Wooden Stool", url: "/models/hide-seek/stool.glb", scale: 1, level: 5 },
		hs_boot_basket: { label: "🥾 Boot Basket", url: "/models/hide-seek/boot-basket.glb", scale: 1, level: 6 },
		hs_bread_basket: { label: "🥖 Bread Basket", url: "/models/hide-seek/bread-basket.glb", scale: 1, level: 7 },
		hs_coal_bucket: { label: "🪣 Coal Bucket", url: "/models/hide-seek/coal-bucket.glb", scale: 1, level: 8 },
		hs_yarn_basket: { label: "🧶 Yarn Basket", url: "/models/hide-seek/yarn-basket.glb", scale: 1, level: 9 },
		hs_potted_plant: { label: "🪴 Potted Plant", url: "/models/hide-seek/potted-plant.glb", scale: 1, level: 10 },
		hs_poinsettia_pot: { label: "🌺 Poinsettia Pot", url: "/models/hide-seek/poinsettia-pot.glb", scale: 1, level: 11 },
		hs_holly_bush_small: { label: "🌿 Small Holly Bush", url: "/models/hide-seek/holly-bush-small.glb", scale: 1, level: 12 },
		hs_milk_churn: { label: "🥛 Milk Churn", url: "/models/hide-seek/milk-churn.glb", scale: 1, level: 13 },
		hs_umbrella_stand: { label: "☂️ Umbrella Stand", url: "/models/hide-seek/umbrella-stand.glb", scale: 1, level: 14 },
		hs_crate_winter: { label: "📦 Winter Crate", url: "/models/hide-seek/crate-winter.glb", scale: 1, level: 15 },
		hs_barrel_winter: { label: "🛢️ Winter Barrel", url: "/models/hide-seek/barrel-winter.glb", scale: 1, level: 16 },
		hs_brick_stack: { label: "🧱 Brick Stack", url: "/models/hide-seek/brick-stack.glb", scale: 1, level: 17 },
		hs_cardboard_stack: { label: "📦 Cardboard Stack", url: "/models/hide-seek/cardboard-stack.glb", scale: 1, level: 18 },
		hs_cable_drum: { label: "🧵 Cable Drum", url: "/models/hide-seek/cable-drum.glb", scale: 1, level: 19 },
		hs_log_snow: { label: "🪵 Snowy Log", url: "/models/hide-seek/log-snow.glb", scale: 1, level: 20 },
		hs_rock_snow: { label: "🪨 Snowy Rock", url: "/models/hide-seek/rock-snow.glb", scale: 1, level: 21 },
		hs_bird_feeder: { label: "🐦 Bird Feeder", url: "/models/hide-seek/bird-feeder.glb", scale: 1, level: 22 },
		hs_mailbox: { label: "📮 Mailbox", url: "/models/hide-seek/mailbox.glb", scale: 1, level: 23 },
		hs_trash_can_winter: { label: "🗑️ Winter Trash Can", url: "/models/hide-seek/trash-can-winter.glb", scale: 1, level: 24 },
		hs_cafe_chair: { label: "🪑 Cafe Chair", url: "/models/hide-seek/cafe-chair.glb", scale: 1, level: 25 },
		hs_sign_board: { label: "🪧 Sign Board", url: "/models/hide-seek/sign-board.glb", scale: 1, level: 26 },
		hs_gift_box_medium: { label: "🎁 Medium Gift Box", url: "/models/hide-seek/gift-box-medium.glb", scale: 1, level: 27 },
		hs_sack_pile: { label: "🛍️ Sack Pile", url: "/models/hide-seek/sack-pile.glb", scale: 1, level: 28 },
		hs_shopping_basket_stack: { label: "🧺 Basket Stack", url: "/models/hide-seek/shopping-basket-stack.glb", scale: 1, level: 29 },
		hs_candy_cane_barrel: { label: "🍬 Candy Cane Barrel", url: "/models/hide-seek/candy-cane-barrel.glb", scale: 1, level: 30 },
		hs_planter_winter: { label: "🌱 Winter Planter", url: "/models/hide-seek/planter-winter.glb", scale: 1, level: 31 },
		hs_bench_winter: { label: "🪑 Winter Bench", url: "/models/hide-seek/bench-winter.glb", scale: 1, level: 32 },
		hs_coffee_table_low: { label: "☕ Low Coffee Table", url: "/models/hide-seek/coffee-table-low.glb", scale: 1, level: 33 },
		hs_cafe_table_round: { label: "🍽️ Round Cafe Table", url: "/models/hide-seek/cafe-table-round.glb", scale: 1, level: 34 },
		hs_nightstand_lamp: { label: "🛋️ Nightstand Lamp", url: "/models/hide-seek/nightstand-lamp.glb", scale: 1, level: 35 },
		hs_floor_lamp: { label: "💡 Floor Lamp", url: "/models/hide-seek/floor-lamp.glb", scale: 1, level: 36 },
		hs_candelabra: { label: "🕯️ Candelabra", url: "/models/hide-seek/candelabra.glb", scale: 1, level: 37 },
		hs_city_pendant_lamp: { label: "💡 Pendant Lamp", url: "/models/hide-seek/city/pendant-lamp.glb", scale: 1, level: 38 },
		hs_city_picture_frame: { label: "🖼️ Picture Frame", url: "/models/hide-seek/city/picture-frame.glb", scale: 1, level: 39 },
		hs_city_wall_shelf: { label: "🗄️ Wall Shelf", url: "/models/hide-seek/city/wall-shelf.glb", scale: 1, level: 40 },
		hs_blanket_chest: { label: "🧳 Blanket Chest", url: "/models/hide-seek/blanket-chest.glb", scale: 1, level: 41 },
		hs_holly_bush_wide: { label: "🌿 Wide Holly Bush", url: "/models/hide-seek/holly-bush-wide.glb", scale: 1, level: 42 },
		hs_cement_pallet: { label: "🧱 Cement Pallet", url: "/models/hide-seek/cement-pallet.glb", scale: 1, level: 43 },
		hs_pallet_stack_snow: { label: "📦 Snow Pallet Stack", url: "/models/hide-seek/pallet-stack-snow.glb", scale: 1, level: 44 },
		hs_tarp_pile: { label: "🏕️ Tarp Pile", url: "/models/hide-seek/tarp-pile.glb", scale: 1, level: 45 },
		hs_firewood_rack: { label: "🪵 Firewood Rack", url: "/models/hide-seek/firewood-rack.glb", scale: 1, level: 46 },
		hs_ski_rack: { label: "🎿 Ski Rack", url: "/models/hide-seek/ski-rack.glb", scale: 1, level: 47 },
		hs_tool_rack: { label: "🔧 Tool Rack", url: "/models/hide-seek/tool-rack.glb", scale: 1, level: 48 },
		hs_clothes_rack: { label: "🧥 Clothes Rack", url: "/models/hide-seek/clothes-rack.glb", scale: 1, level: 49 },
		hs_stocking_rack: { label: "🧦 Stocking Rack", url: "/models/hide-seek/stocking-rack.glb", scale: 1, level: 50 },
		hs_wreath_stand: { label: "🎀 Wreath Stand", url: "/models/hide-seek/wreath-stand.glb", scale: 1, level: 51 },
		hs_armchair_cream: { label: "🛋️ Cream Armchair", url: "/models/hide-seek/armchair-cream.glb", scale: 1, level: 52 },
		hs_rocking_chair: { label: "🪑 Rocking Chair", url: "/models/hide-seek/rocking-chair.glb", scale: 1, level: 53 },
		hs_sofa_red: { label: "🛋️ Red Sofa", url: "/models/hide-seek/sofa-red.glb", scale: 1, level: 54 },
		hs_desk: { label: "🖥️ Wooden Desk", url: "/models/hide-seek/desk.glb", scale: 1, level: 55 },
		hs_dining_table_long: { label: "🍽️ Long Dining Table", url: "/models/hide-seek/dining-table-long.glb", scale: 1, level: 56 },
		hs_tv_cabinet: { label: "📺 TV Cabinet", url: "/models/hide-seek/tv-cabinet.glb", scale: 1, level: 57 },
		hs_dresser_mirror: { label: "🪞 Dresser Mirror", url: "/models/hide-seek/dresser-mirror.glb", scale: 1, level: 58 },
		hs_bookshelf: { label: "📚 Bookshelf", url: "/models/hide-seek/bookshelf.glb", scale: 1, level: 59 },
		hs_single_bed: { label: "🛏️ Single Bed", url: "/models/hide-seek/single-bed.glb", scale: 1, level: 60 },
		hs_spinning_wheel: { label: "🕸️ Spinning Wheel", url: "/models/hide-seek/spinning-wheel.glb", scale: 1, level: 61 },
		hs_kettle_stove: { label: "🫖 Kettle Stove", url: "/models/hide-seek/kettle-stove.glb", scale: 1, level: 62 },
		hs_kitchen_sink: { label: "🚰 Kitchen Sink", url: "/models/hide-seek/kitchen-sink.glb", scale: 1, level: 63 },
		hs_kitchen_stove: { label: "🍳 Kitchen Stove", url: "/models/hide-seek/kitchen-stove.glb", scale: 1, level: 64 },
		hs_kitchen_island: { label: "🔪 Kitchen Island", url: "/models/hide-seek/kitchen-island.glb", scale: 1, level: 65 },
		hs_bread_shelf: { label: "🍞 Bread Shelf", url: "/models/hide-seek/bread-shelf.glb", scale: 1, level: 66 },
		hs_coffee_shelf: { label: "☕ Coffee Shelf", url: "/models/hide-seek/coffee-shelf.glb", scale: 1, level: 67 },
		hs_honey_shelf: { label: "🍯 Honey Shelf", url: "/models/hide-seek/honey-shelf.glb", scale: 1, level: 68 },
		hs_toy_shelf: { label: "🧸 Toy Shelf", url: "/models/hide-seek/toy-shelf.glb", scale: 1, level: 69 },
		hs_gondola_shelf: { label: "🛒 Gondola Shelf", url: "/models/hide-seek/gondola-shelf.glb", scale: 1, level: 70 },
		hs_metal_rack: { label: "🗄️ Metal Rack", url: "/models/hide-seek/metal-rack.glb", scale: 1, level: 71 },
		hs_round_display_stand: { label: "⭕ Display Stand", url: "/models/hide-seek/round-display-stand.glb", scale: 1, level: 72 },
		hs_checkout_counter: { label: "🧾 Checkout Counter", url: "/models/hide-seek/checkout-counter.glb", scale: 1, level: 73 },
		hs_market_checkout: { label: "💳 Market Checkout", url: "/models/hide-seek/market-checkout.glb", scale: 1, level: 74 },
		hs_market_table: { label: "🏪 Market Table", url: "/models/hide-seek/market-table.glb", scale: 1, level: 75 },
		hs_pie_stand: { label: "🥧 Pie Stand", url: "/models/hide-seek/pie-stand.glb", scale: 1, level: 76 },
		hs_produce_stand: { label: "🥕 Produce Stand", url: "/models/hide-seek/produce-stand.glb", scale: 1, level: 77 },
		hs_cake_stall: { label: "🍰 Cake Stall", url: "/models/hide-seek/cake-stall.glb", scale: 1, level: 78 },
		hs_hotteok_stall: { label: "🥞 Hotteok Stall", url: "/models/hide-seek/hotteok-stall.glb", scale: 1, level: 79 },
		hs_drink_cooler: { label: "🧊 Drink Cooler", url: "/models/hide-seek/drink-cooler.glb", scale: 1, level: 80 },
		hs_snow_bench_double: { label: "🪑 Double Snow Bench", url: "/models/hide-seek/snow-bench-double.glb", scale: 1, level: 81 },
		hs_city_parasol_table: { label: "⛱️ Parasol Table", url: "/models/hide-seek/city/parasol-table.glb", scale: 1, level: 82 },
		hs_toy_drum: { label: "🥁 Toy Drum", url: "/models/hide-seek/toy-drum.glb", scale: 1, level: 83 },
		hs_candy_pillar: { label: "🍭 Candy Pillar", url: "/models/hide-seek/candy-pillar.glb", scale: 1, level: 84 },
		hs_sled_small: { label: "🛷 Small Sled", url: "/models/hide-seek/sled-small.glb", scale: 1, level: 85 },
		hs_shopping_cart: { label: "🛒 Shopping Cart", url: "/models/hide-seek/shopping-cart.glb", scale: 1, level: 86 },
		hs_handcart: { label: "🛞 Handcart", url: "/models/hide-seek/handcart.glb", scale: 1, level: 87 },
		hs_rocking_horse: { label: "🐴 Rocking Horse", url: "/models/hide-seek/rocking-horse.glb", scale: 1, level: 88 },
		hs_spinning_top: { label: "🪀 Spinning Top", url: "/models/hide-seek/spinning-top.glb", scale: 1, level: 89 },
		hs_toy_train: { label: "🚂 Toy Train", url: "/models/hide-seek/toy-train.glb", scale: 1, level: 90 },
		hs_organ_cart: { label: "🎹 Organ Cart", url: "/models/hide-seek/organ-cart.glb", scale: 1, level: 91 },
		hs_doghouse: { label: "🐶 Doghouse", url: "/models/hide-seek/doghouse.glb", scale: 1, level: 92 },
		hs_penguin: { label: "🐧 Penguin", url: "/models/hide-seek/penguin.glb", scale: 1, level: 92 },
		hs_teddy_bear: { label: "🧸 Teddy Bear", url: "/models/hide-seek/teddy-bear.glb", scale: 1, level: 93 },
		hs_dumpster: { label: "♻️ Dumpster", url: "/models/hide-seek/dumpster.glb", scale: 1, level: 93 },
		hs_staff_locker: { label: "🗄️ Staff Locker", url: "/models/hide-seek/staff-locker.glb", scale: 1, level: 94 },
		hs_gift_box_stack: { label: "🎁 Gift Box Stack", url: "/models/hide-seek/gift-box-stack.glb", scale: 1, level: 94 },
		hs_fridge_cream: { label: "🧊 Cream Fridge", url: "/models/hide-seek/fridge-cream.glb", scale: 1, level: 95 },
		hs_wardrobe: { label: "🚪 Wardrobe", url: "/models/hide-seek/wardrobe.glb", scale: 1, level: 95 },
		hs_nutcracker: { label: "💂 Nutcracker", url: "/models/hide-seek/nutcracker.glb", scale: 1, level: 95 },
		hs_vending_machine: { label: "🥤 Vending Machine", url: "/models/hide-seek/vending-machine.glb", scale: 1, level: 96 },
		hs_fireplace_stone: { label: "🔥 Stone Fireplace", url: "/models/hide-seek/fireplace-stone.glb", scale: 1, level: 96 },
		hs_pallet_tower: { label: "🏗️ Pallet Tower", url: "/models/hide-seek/pallet-tower.glb", scale: 0.85, level: 96 },
		hs_city_gas_pump: { label: "⛽ Gas Pump", url: "/models/hide-seek/city/gas-pump.glb", scale: 1, level: 97 },
		hs_city_chimney: { label: "🏠 Chimney", url: "/models/hide-seek/city/chimney.glb", scale: 0.85, level: 97 },
		hs_city_water_tank: { label: "🛢️ Water Tank", url: "/models/hide-seek/city/water-tank.glb", scale: 0.75, level: 97 },
		hs_snowman_priest: { label: "⛄ Priest Snowman", url: "/models/hide-seek/snowman-priest-lite.glb", scale: 1, level: 97 },
		hs_snowman_pumpkin_hat: { label: "🎃 Pumpkin-Hat Snowman", url: "/models/hide-seek/snowman-pumpkin-hat-lite.glb", scale: 1, level: 98 },
		hs_snowman_pumpkin_head: { label: "🎃 Pumpkin-Head Snowman", url: "/models/hide-seek/snowman-pumpkin-head-lite.glb", scale: 1, level: 98 },
		hs_phone_booth: { label: "☎️ Phone Booth", url: "/models/hide-seek/phone-booth.glb", scale: 1, level: 98 },
		hs_igloo_small: { label: "🏔️ Small Igloo", url: "/models/hide-seek/igloo-small.glb", scale: 1, level: 98 },
		hs_reindeer_statue: { label: "🦌 Reindeer Statue", url: "/models/hide-seek/reindeer-statue.glb", scale: 1, level: 98 },
		hs_pine_snow: { label: "🌲 Snowy Pine", url: "/models/hide-seek/pine-snow.glb", scale: 0.9, level: 99 },
		hs_gingerbread_house: { label: "🍪 Gingerbread House", url: "/models/hide-seek/gingerbread-house.glb", scale: 0.9, level: 99 },
		hs_great_bell: { label: "🔔 Great Bell", url: "/models/hide-seek/great-bell.glb", scale: 0.9, level: 99 },
		hs_snowman_giant: { label: "⛄ Giant Snowman", url: "/models/hide-seek/snowman-giant.glb", scale: 0.85, level: 99 },
		hs_gift_mountain: { label: "🎄 Gift Mountain", url: "/models/hide-seek/gift-mountain.glb", scale: 0.85, level: 99 },
		hs_ice_swan: { label: "🦢 Ice Swan", url: "/models/hide-seek/ice-swan.glb", scale: 1, level: 100 },
		hs_city_taxi: { label: "🚕 City Taxi", url: "/models/hide-seek/city/taxi.glb", scale: 0.75, level: 100 },
		hs_city_delivery_truck: { label: "🚚 Delivery Truck", url: "/models/hide-seek/city/delivery-truck.glb", scale: 0.65, level: 100 },
		hs_city_bus: { label: "🚌 City Bus", url: "/models/hide-seek/city/city-bus.glb", scale: 0.55, level: 100 },
		hs_city_shipping_container: { label: "🚢 Shipping Container", url: "/models/hide-seek/city/shipping-container.glb", scale: 0.55, level: 100 }
	};
	const BASE_PROP_LEVELS = {
		campfire: 1, chair: 2, picnic: 3, sign: 4, lantern: 5, bench: 7, tent: 8,
		flower_bed: 10, mailbox: 11, picnic_blanket: 13, parasol: 14, snowman: 16,
		bookshelf: 18, plush_pile: 19, cat_tree: 21, swing: 22, cake: 24, balloon: 25,
		street_lamp: 27, kotatsu: 29, hammock: 30, moon_chair: 32, plush_sofa: 33,
		campfire_pot: 35, coffee_cart: 37, ramen_stand: 39, boba_stand: 41, sushi_bar: 43,
		ice_cream_cart: 45, drink_cooler: 47, giant_donut: 49, vending: 51, gacha_machine: 53,
		sakura: 55, bamboo_grove: 57, cherry_arch: 59, xmas_tree: 61, gift_pile: 63,
		shrine_bell: 65, torii: 67, fountain: 69, hot_spring: 71, telescope: 73,
		photo_booth: 75, neon_sign: 76, neon_heart: 78, neon_arch: 79, crystal: 81,
		arcade: 82, gaming_desk: 84, jukebox: 85, dj_booth: 86, disco_ball: 87,
		bubble_machine: 88, fireworks_crate: 89, skate_ramp: 90, trampoline_pad: 91,
		piano: 92, piano_grand: 93, harp_stand: 94, stage: 94, jacuzzi_tub: 95,
		wizard_table: 96, toy_rocket: 96, star_projector: 97, treasure_chest: 97,
		ferris_mini: 98, mini_castle: 98
	};
	function getPropUnlockLevel(id) {
		if (HIDE_SEEK_GLB_PROPS[id]) return HIDE_SEEK_GLB_PROPS[id].level;
		return BASE_PROP_LEVELS[id] || 1;
	}
	const HIDE_SEEK_PROP_IDS = Object.keys(HIDE_SEEK_GLB_PROPS);
	const _hsPropGlbCache = new Map();

	let propsUnlockAllTest = false;
	function getMyPropLevel() {
		if (propsUnlockAllTest || window.spkmodVehicleSettings?.unlockAllTest) return 100;
		const gs = typeof gameState !== "undefined" ? gameState : window.gameState;
		return Math.max(1, parseInt(gs?.myStat?.level, 10) || 1);
	}
	window.spkmodProps = Object.assign(window.spkmodProps || {}, {
		unlockAll(enable) {
			propsUnlockAllTest = enable !== undefined ? !!enable : !propsUnlockAllTest;
			if (typeof renderPropsModal === "function" && propsModal && !propsModal.classList.contains("hidden")) {
				renderPropsModal();
			}
		}
	});

	async function _loadHsPropScene(url) {
		if (_hsPropGlbCache.has(url)) return _hsPropGlbCache.get(url);
		if (typeof spkmodLoadGlbScene !== "function") return null;
		const p = spkmodLoadGlbScene(url).then(gltf => gltf?.scene || null).catch(() => {
			_hsPropGlbCache.delete(url);
			return null;
		});
		_hsPropGlbCache.set(url, p);
		return p;
	}

	function _populateHsGlbProp(THREE, group, entry) {
		const phGeo = new THREE.BoxGeometry(0.6, 0.6, 0.6);
		const phMat = new THREE.MeshBasicMaterial({ color: 0x34d399, wireframe: true, transparent: true, opacity: 0.35 });
		const ph = new THREE.Mesh(phGeo, phMat);
		ph.position.y = 0.3;
		ph.name = "hs_prop_placeholder";
		group.add(ph);
		_loadHsPropScene(entry.url).then(scene => {
			if (!scene || !group.parent && group.name !== "spkmod_prop_preview") {
				// Still attach if it might be added right after, only skip if already disposed
			}
			ph.removeFromParent();
			phGeo.dispose();
			phMat.dispose();
			if (!scene) return;
			const cloned = scene.clone(true);
			cloned.traverse(node => {
				if (!node) return;
				node.visible = true;
				if (node.isMesh || node.isSkinnedMesh) {
					node.userData = Object.assign(node.userData || {}, { spkmodSharedGlb: true });
					if (node.isSkinnedMesh) node.frustumCulled = false;
				}
			});
			const sc = Number(entry.scale) || 1;
			if (sc !== 1) cloned.scale.multiplyScalar(sc);
			if (typeof cloned.updateMatrixWorld === "function") cloned.updateMatrixWorld(true);
			const box = new THREE.Box3().setFromObject(cloned);
			if (!box.isEmpty()) {
				const c = new THREE.Vector3();
				box.getCenter(c);
				cloned.position.x -= c.x;
				cloned.position.z -= c.z;
				cloned.position.y -= box.min.y;
			}
			group.add(cloned);
		});
	}

	function clearProp() {
		while (activeProps.length > 0) {
			disposePropGroup(activeProps.pop().group);
		}
		if (trampBounceActive || trampBaseY !== null) {
			const gsT = typeof gameState !== "undefined" ? gameState : window.gameState;
			if (trampBaseY !== null && gsT?.localAvatar?.root) {
				try { gsT.localAvatar.root.position.y = trampBaseY; } catch (_) {}
			}
			trampBounceActive = false;
			trampBaseY = null;
		}
		exitHammockNap();
		if (typeof cancelPropPreview === "function") cancelPropPreview();
		if (propInteractPill) propInteractPill.style.display = "none";
		activePropInteractAction = null;
		activePropZone = null;
		broadcastMyProps();
		if (typeof renderPropsModal === "function" && propsModal && !propsModal.classList.contains("hidden")) renderPropsModal();
	}

	function undoProp() {
		if (activeProps.length === 0) return;
		const popped = activeProps.pop().group;
		if (hammockNap && hammockNap.group === popped) exitHammockNap();
		disposePropGroup(popped);
		if (activeProps.length === 0) activePropZone = null;
		broadcastMyProps();
		if (typeof renderPropsModal === "function" && propsModal && !propsModal.classList.contains("hidden")) renderPropsModal();
	}

	function buildPropGroup(THREE, kind, signText = "") {
		const group = new THREE.Group();
		group.name = "spkmod_temp_prop";

		if (HIDE_SEEK_GLB_PROPS[kind]) {
			_populateHsGlbProp(THREE, group, HIDE_SEEK_GLB_PROPS[kind]);
			return group;
		}

		if (kind === "campfire") {
			for (let i = 0; i < 6; i++) {
				const a = (i / 6) * Math.PI * 2;
				const stone = new THREE.Mesh(
					new THREE.DodecahedronGeometry(0.14, 0),
					new THREE.MeshStandardMaterial({ color: 0x6b7280, roughness: 0.9 })
				);
				stone.position.set(Math.cos(a) * 0.42, 0.08, Math.sin(a) * 0.42);
				group.add(stone);
			}
			const flame = new THREE.Mesh(
				new THREE.ConeGeometry(0.24, 0.65, 7),
				new THREE.MeshBasicMaterial({ color: 0xf97316 })
			);
			flame.position.y = 0.36;
			group.add(flame);
			const core = new THREE.Mesh(
				new THREE.ConeGeometry(0.13, 0.4, 7),
				new THREE.MeshBasicMaterial({ color: 0xfde047 })
			);
			core.position.y = 0.28;
			group.add(core);
		} else if (kind === "chair") {
			const wood = new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.7 });
			const seat = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.08, 0.5), wood);
			seat.position.y = 0.38;
			group.add(seat);
			const back = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.48, 0.07), wood);
			back.position.set(0, 0.64, -0.22);
			group.add(back);
			for (const [lx, lz] of [[-0.22, -0.2], [0.22, -0.2], [-0.22, 0.2], [0.22, 0.2]]) {
				const leg = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.38, 0.06), wood);
				leg.position.set(lx, 0.19, lz);
				group.add(leg);
			}
		} else if (kind === "picnic") {
			const wood = new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.8 });
			const cloth = new THREE.MeshStandardMaterial({ color: 0xf472b6, roughness: 0.6 });
			const top = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.08, 0.75), wood);
			top.position.y = 0.58;
			group.add(top);
			const runner = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.09, 0.77), cloth);
			runner.position.y = 0.585;
			group.add(runner);
			for (const [lx, lz] of [[-0.5, -0.26], [0.5, -0.26], [-0.5, 0.26], [0.5, 0.26]]) {
				const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.56, 0.08), wood);
				leg.position.set(lx, 0.28, lz);
				group.add(leg);
			}
		} else if (kind === "sign") {
			const wood = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.8 });
			const post = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.74, 0.1), wood);
			post.position.y = 0.37;
			group.add(post);
			const canvas = document.createElement("canvas");
			canvas.width = 256; canvas.height = 96;
			const ctx = canvas.getContext("2d");
			ctx.fillStyle = "#fef3c7";
			ctx.fillRect(0, 0, 256, 96);
			ctx.strokeStyle = "#78350f";
			ctx.lineWidth = 8;
			ctx.strokeRect(4, 4, 248, 88);
			ctx.fillStyle = "#1f2937";
			ctx.font = "bold 28px sans-serif";
			ctx.textAlign = "center";
			ctx.textBaseline = "middle";
			ctx.fillText((signText || "Hello!").slice(0, 16), 128, 48);
			const tex = new THREE.CanvasTexture(canvas);
			const faceMat = new THREE.MeshBasicMaterial({ map: tex });
			const board = new THREE.Mesh(
				new THREE.BoxGeometry(1.18, 0.46, 0.08),
				[wood, wood, wood, wood, faceMat, faceMat]
			);
			board.position.y = 0.95;
			group.add(board);
		} else if (kind === "tent") {
			const fabric = new THREE.MeshStandardMaterial({ color: 0x0f766e, roughness: 0.85 });
			const body = new THREE.Mesh(new THREE.ConeGeometry(1.95, 2.35, 4), fabric);
			body.position.y = 1.175;
			body.rotation.y = Math.PI / 4;
			group.add(body);
			const peakCap = new THREE.Mesh(
				new THREE.ConeGeometry(0.46, 0.50, 4),
				new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.7 })
			);
			peakCap.position.y = 2.12;
			peakCap.rotation.y = Math.PI / 4;
			group.add(peakCap);
			const finial = new THREE.Mesh(
				new THREE.SphereGeometry(0.11, 8, 8),
				new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.8 })
			);
			finial.position.y = 2.40;
			group.add(finial);
			const flap = new THREE.Mesh(
				new THREE.BoxGeometry(0.95, 1.25, 0.08),
				new THREE.MeshBasicMaterial({ color: 0x111827 })
			);
			flap.position.set(0, 0.625, 1.12);
			group.add(flap);
			const lamp = new THREE.Mesh(
				new THREE.SphereGeometry(0.14, 8, 8),
				new THREE.MeshBasicMaterial({ color: 0xfde047 })
			);
			lamp.position.set(0, 1.40, 1.20);
			group.add(lamp);
		} else if (kind === "sakura") {
			const trunk = new THREE.Mesh(
				new THREE.CylinderGeometry(0.13, 0.2, 1.4, 8),
				new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.9 })
			);
			trunk.position.y = 0.7;
			group.add(trunk);
			const pink1 = new THREE.MeshStandardMaterial({ color: 0xf9a8d4, roughness: 0.75 });
			const pink2 = new THREE.MeshStandardMaterial({ color: 0xfbcfe8, roughness: 0.75 });
			for (const [x, y, z, r, m] of [
				[0, 1.65, 0, 0.75, pink1],
				[-0.45, 1.42, 0.2, 0.5, pink2],
				[0.45, 1.45, -0.18, 0.48, pink2],
				[0.05, 1.98, 0.12, 0.46, pink2]
			]) {
				const leaf = new THREE.Mesh(new THREE.SphereGeometry(r, 10, 8), m);
				leaf.position.set(x, y, z);
				group.add(leaf);
			}
			const petals = new THREE.Mesh(
				new THREE.RingGeometry(0.32, 1.05, 16),
				new THREE.MeshBasicMaterial({ color: 0xfbcfe8, transparent: true, opacity: 0.55, side: THREE.DoubleSide })
			);
			petals.rotation.x = -Math.PI / 2;
			petals.position.y = 0.02;
			group.add(petals);
		} else if (kind === "lantern") {
			const wood = new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.8 });
			const capMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.6 });
			const pole = new THREE.Mesh(new THREE.BoxGeometry(0.09, 1.85, 0.09), wood);
			pole.position.y = 0.925;
			group.add(pole);
			const arm = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.07, 0.55), wood);
			arm.position.set(0, 1.75, 0.25);
			group.add(arm);
			const lantern = new THREE.Mesh(
				new THREE.CylinderGeometry(0.2, 0.2, 0.42, 12),
				new THREE.MeshBasicMaterial({ color: 0xf97316 })
			);
			lantern.position.set(0, 1.44, 0.46);
			group.add(lantern);
			const topCap = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.05, 12), capMat);
			topCap.position.set(0, 1.66, 0.46);
			group.add(topCap);
			const botCap = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.05, 12), capMat);
			botCap.position.set(0, 1.22, 0.46);
			group.add(botCap);
		} else if (kind === "bench") {
			const wood = new THREE.MeshStandardMaterial({ color: 0xa16207, roughness: 0.75 });
			const iron = new THREE.MeshStandardMaterial({ color: 0x1f2937, roughness: 0.5, metalness: 0.4 });
			const seat = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.08, 0.46), wood);
			seat.position.y = 0.4;
			group.add(seat);
			const back = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.42, 0.07), wood);
			back.position.set(0, 0.68, -0.2);
			back.rotation.x = -0.14;
			group.add(back);
			for (const lx of [-0.58, 0.58]) {
				const legF = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.4, 0.07), iron);
				legF.position.set(lx, 0.2, 0.16);
				group.add(legF);
				const legB = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.72, 0.07), iron);
				legB.position.set(lx, 0.36, -0.18);
				group.add(legB);
				const armR = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.05, 0.44), iron);
				armR.position.set(lx, 0.56, 0);
				group.add(armR);
			}
		} else if (kind === "arcade") {
			const cabMat = new THREE.MeshStandardMaterial({ color: 0x1e112a, roughness: 0.45, metalness: 0.25 });
			const body = new THREE.Mesh(new THREE.BoxGeometry(0.76, 1.55, 0.62), cabMat);
			body.position.y = 0.775;
			group.add(body);
			const marquee = new THREE.Mesh(
				new THREE.BoxGeometry(0.68, 0.16, 0.08),
				new THREE.MeshBasicMaterial({ color: 0x22d3ee })
			);
			marquee.position.set(0, 1.4, 0.31);
			group.add(marquee);
			const screen = new THREE.Mesh(
				new THREE.BoxGeometry(0.58, 0.42, 0.04),
				new THREE.MeshBasicMaterial({ color: 0xf472b6 })
			);
			screen.position.set(0, 1.04, 0.31);
			group.add(screen);
			const deck = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.12, 0.28), cabMat);
			deck.position.set(0, 0.74, 0.4);
			group.add(deck);
			const stick = new THREE.Mesh(
				new THREE.SphereGeometry(0.045, 8, 8),
				new THREE.MeshBasicMaterial({ color: 0xef4444 })
			);
			stick.position.set(-0.18, 0.85, 0.44);
			group.add(stick);
			for (const [bx, col] of [[0.08, 0x22d3ee], [0.22, 0xfbbf24]]) {
				const btn = new THREE.Mesh(
					new THREE.CylinderGeometry(0.035, 0.035, 0.04, 8),
					new THREE.MeshBasicMaterial({ color: col })
				);
				btn.position.set(bx, 0.81, 0.44);
				group.add(btn);
			}
		} else if (kind === "stage") {
			const base = new THREE.Mesh(
				new THREE.CylinderGeometry(1.1, 1.2, 0.48, 16),
				new THREE.MeshStandardMaterial({ color: 0x271b33, roughness: 0.6 })
			);
			base.position.y = 0.24;
			group.add(base);
			const rim = new THREE.Mesh(
				new THREE.TorusGeometry(1.12, 0.045, 8, 28),
				new THREE.MeshBasicMaterial({ color: 0xf472b6 })
			);
			rim.rotation.x = Math.PI / 2;
			rim.position.y = 0.48;
			group.add(rim);
			const metal = new THREE.MeshStandardMaterial({ color: 0xd1d5db, metalness: 0.7, roughness: 0.25 });
			const micPole = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.03, 1.15, 8), metal);
			micPole.position.set(0, 1.05, 0.78);
			group.add(micPole);
			const micHead = new THREE.Mesh(
				new THREE.SphereGeometry(0.08, 10, 8),
				new THREE.MeshStandardMaterial({ color: 0x374151, roughness: 0.4, metalness: 0.5 })
			);
			micHead.position.set(0, 1.66, 0.78);
			group.add(micHead);
		} else if (kind === "snowman") {
			const snow = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.8 });
			const dark = new THREE.MeshBasicMaterial({ color: 0x0f172a });
			const bot = new THREE.Mesh(new THREE.SphereGeometry(0.42, 12, 10), snow);
			bot.position.y = 0.38;
			group.add(bot);
			const head = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 10), snow);
			head.position.y = 0.94;
			group.add(head);
			const scarf = new THREE.Mesh(
				new THREE.TorusGeometry(0.24, 0.055, 8, 14),
				new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.7 })
			);
			scarf.rotation.x = Math.PI / 2;
			scarf.position.y = 0.72;
			group.add(scarf);
			const nose = new THREE.Mesh(
				new THREE.ConeGeometry(0.045, 0.22, 8),
				new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.6 })
			);
			nose.rotation.x = Math.PI / 2;
			nose.position.set(0, 0.95, 0.34);
			group.add(nose);
			for (const ex of [-0.09, 0.09]) {
				const eye = new THREE.Mesh(new THREE.SphereGeometry(0.03, 6, 6), dark);
				eye.position.set(ex, 1.01, 0.25);
				group.add(eye);
			}
			const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.04, 12), dark);
			brim.position.y = 1.19;
			group.add(brim);
			const topHat = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.2, 0.28, 12), dark);
			topHat.position.y = 1.34;
			group.add(topHat);
		} else if (kind === "cake") {
			const stand = new THREE.Mesh(
				new THREE.CylinderGeometry(0.56, 0.42, 0.14, 16),
				new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.55, roughness: 0.3 })
			);
			stand.position.y = 0.07;
			group.add(stand);
			const pink = new THREE.MeshStandardMaterial({ color: 0xf9a8d4, roughness: 0.55 });
			const white = new THREE.MeshStandardMaterial({ color: 0xfff7ed, roughness: 0.6 });
			const t1 = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.28, 16), pink);
			t1.position.y = 0.28;
			group.add(t1);
			const t2 = new THREE.Mesh(new THREE.CylinderGeometry(0.33, 0.33, 0.24, 16), white);
			t2.position.y = 0.54;
			group.add(t2);
			const t3 = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.21, 0.2, 16), pink);
			t3.position.y = 0.76;
			group.add(t3);
			for (const [cx, cz] of [[-0.08, 0], [0.08, 0], [0, 0.08]]) {
				const c = new THREE.Mesh(
					new THREE.CylinderGeometry(0.02, 0.02, 0.16, 6),
					new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
				);
				c.position.set(cx, 0.94, cz);
				group.add(c);
				const f = new THREE.Mesh(
					new THREE.ConeGeometry(0.03, 0.09, 6),
					new THREE.MeshBasicMaterial({ color: 0xfde047 })
				);
				f.position.set(cx, 1.06, cz);
				group.add(f);
			}
		} else if (kind === "fountain") {
			const stone = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.75 });
			const water = new THREE.MeshBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.8 });
			const outer = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 0.92, 0.34, 18), stone);
			outer.position.y = 0.17;
			group.add(outer);
			const pool = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 0.06, 18), water);
			pool.position.y = 0.34;
			group.add(pool);
			const col = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 0.82, 12), stone);
			col.position.y = 0.56;
			group.add(col);
			const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.18, 0.18, 14), stone);
			bowl.position.y = 0.96;
			group.add(bowl);
			const spout = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.36, 10), water);
			spout.position.y = 1.22;
			group.add(spout);
			const splash = new THREE.Mesh(new THREE.TorusGeometry(0.44, 0.04, 6, 16), water);
			splash.rotation.x = Math.PI / 2;
			splash.position.y = 1.04;
			group.add(splash);
		} else if (kind === "torii") {
			const red = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.55 });
			const dark = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.6 });
			const gold = new THREE.MeshBasicMaterial({ color: 0xfbbf24 });
			for (const sx of [-0.72, 0.72]) {
				const base = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.15, 0.24, 10), dark);
				base.position.set(sx, 0.12, 0);
				group.add(base);
				const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.11, 1.85, 10), red);
				pillar.position.set(sx, 1.04, 0);
				group.add(pillar);
			}
			const nuki = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.12, 0.12), red);
			nuki.position.y = 1.56;
			group.add(nuki);
			const kasagi = new THREE.Mesh(new THREE.BoxGeometry(2.25, 0.14, 0.24), red);
			kasagi.position.y = 1.98;
			group.add(kasagi);
			const cap = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.07, 0.28), dark);
			cap.position.y = 2.08;
			group.add(cap);
			const plaque = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.34, 0.06), dark);
			plaque.position.set(0, 1.76, 0.06);
			group.add(plaque);
			const emblem = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.22, 0.07), gold);
			emblem.position.set(0, 1.76, 0.065);
			group.add(emblem);
		} else if (kind === "vending") {
			const bodyMat = new THREE.MeshStandardMaterial({ color: 0xf9a8d4, roughness: 0.45 });
			const white = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.5 });
			const body = new THREE.Mesh(new THREE.BoxGeometry(0.85, 1.55, 0.52), bodyMat);
			body.position.y = 0.775;
			group.add(body);
			const win = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.72, 0.04), new THREE.MeshBasicMaterial({ color: 0xe0f2fe }));
			win.position.set(0, 1.06, 0.26);
			group.add(win);
			const canCols = [0xef4444, 0x38bdf8, 0xfbbf24, 0x34d399];
			for (let r = 0; r < 3; r++) {
				for (let c = 0; c < 4; c++) {
					const can = new THREE.Mesh(
						new THREE.CylinderGeometry(0.042, 0.042, 0.13, 8),
						new THREE.MeshBasicMaterial({ color: canCols[(r + c) % canCols.length] })
					);
					can.position.set(-0.22 + c * 0.145, 0.84 + r * 0.21, 0.27);
					group.add(can);
				}
			}
			const tray = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.22, 0.06), new THREE.MeshStandardMaterial({ color: 0x1f2937, roughness: 0.6 }));
			tray.position.set(0, 0.34, 0.25);
			group.add(tray);
			const trim = new THREE.Mesh(new THREE.BoxGeometry(0.87, 0.08, 0.54), white);
			trim.position.y = 1.55;
			group.add(trim);
		} else if (kind === "parasol") {
			const wood = new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.8 });
			const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.045, 1.8, 8), wood);
			pole.position.y = 0.9;
			group.add(pole);
			const canopy = new THREE.Mesh(
				new THREE.ConeGeometry(1.15, 0.42, 8),
				new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.65 })
			);
			canopy.position.y = 1.72;
			group.add(canopy);
			const stripe = new THREE.Mesh(
				new THREE.ConeGeometry(1.16, 0.16, 8),
				new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.65 })
			);
			stripe.position.y = 1.82;
			group.add(stripe);
			const towel = new THREE.Mesh(
				new THREE.BoxGeometry(1.2, 0.04, 0.75),
				new THREE.MeshStandardMaterial({ color: 0xf472b6, roughness: 0.85 })
			);
			towel.position.set(0, 0.02, 0.18);
			group.add(towel);
		} else if (kind === "crystal") {
			const base = new THREE.Mesh(
				new THREE.CylinderGeometry(0.45, 0.58, 0.18, 7),
				new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.9 })
			);
			base.position.y = 0.09;
			group.add(base);
			const cyan = new THREE.MeshBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.88 });
			const violet = new THREE.MeshBasicMaterial({ color: 0xa855f7, transparent: true, opacity: 0.86 });
			const main = new THREE.Mesh(new THREE.OctahedronGeometry(0.36, 0), cyan);
			main.scale.set(0.75, 2.2, 0.75);
			main.position.y = 0.84;
			group.add(main);
			for (const [x, y, z, rz, m] of [[-0.28, 0.52, 0.12, 0.35, violet], [0.28, 0.55, -0.1, -0.32, violet]]) {
				const side = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 0), m);
				side.scale.set(0.7, 1.9, 0.7);
				side.position.set(x, y, z);
				side.rotation.z = rz;
				group.add(side);
			}
			const halo = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.025, 6, 24), cyan);
			halo.rotation.x = Math.PI / 2;
			halo.position.y = 0.9;
			group.add(halo);
		} else if (kind === "mailbox") {
			const wood = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.8 });
			const red = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.45 });
			const post = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.92, 0.09), wood);
			post.position.y = 0.46;
			group.add(post);
			const box = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.28, 0.58), red);
			box.position.y = 1.02;
			group.add(box);
			const top = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.21, 0.58, 12, 1, false, 0, Math.PI), red);
			top.rotation.z = Math.PI / 2;
			top.rotation.y = Math.PI / 2;
			top.position.y = 1.16;
			group.add(top);
			const slot = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.05, 0.03), new THREE.MeshBasicMaterial({ color: 0xffffff }));
			slot.position.set(0, 1.08, 0.29);
			group.add(slot);
			const flag = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.24, 0.14), new THREE.MeshBasicMaterial({ color: 0xfbbf24 }));
			flag.position.set(0.23, 1.16, 0.08);
			group.add(flag);
		} else if (kind === "piano") {
			const black = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.35, metalness: 0.2 });
			const white = new THREE.MeshBasicMaterial({ color: 0xf8fafc });
			const body = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.12, 0.48), black);
			body.position.set(0, 0.56, -0.1);
			group.add(body);
			const keybed = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.12, 0.34), black);
			keybed.position.set(0, 0.64, 0.22);
			group.add(keybed);
			const keys = new THREE.Mesh(new THREE.BoxGeometry(1.04, 0.04, 0.24), white);
			keys.position.set(0, 0.71, 0.24);
			group.add(keys);
			const stand = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.28, 0.04), new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.7 }));
			stand.position.set(0, 0.96, 0.15);
			stand.rotation.x = -0.25;
			group.add(stand);
			const stool = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.44, 0.3), black);
			stool.position.set(0, 0.22, 0.62);
			group.add(stool);
		} else if (kind === "balloon") {
			const weight = new THREE.Mesh(
				new THREE.CylinderGeometry(0.18, 0.22, 0.16, 6),
				new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.5, roughness: 0.35 })
			);
			weight.position.y = 0.08;
			group.add(weight);
			const stringMat = new THREE.MeshBasicMaterial({ color: 0xe2e8f0 });
			const bData = [
				[0, 1.72, 0, 0xf472b6],
				[-0.32, 1.48, 0.12, 0x38bdf8],
				[0.32, 1.54, -0.1, 0xfbbf24],
				[-0.18, 1.88, -0.16, 0x34d399],
				[0.2, 1.82, 0.18, 0xc084fc]
			];
			for (const [bx, by, bz, col] of bData) {
				const h = by - 0.18;
				const str = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, h, 4), stringMat);
				str.position.set(bx * 0.5, 0.14 + h * 0.5, bz * 0.5);
				str.rotation.z = -Math.atan2(bx, h);
				str.rotation.x = Math.atan2(bz, h);
				group.add(str);
				const bal = new THREE.Mesh(
					new THREE.SphereGeometry(0.22, 12, 10),
					new THREE.MeshStandardMaterial({ color: col, roughness: 0.3 })
				);
				bal.scale.set(1, 1.15, 1);
				bal.position.set(bx, by, bz);
				group.add(bal);
			}
		} else if (kind === "kotatsu") {
			const blanket = new THREE.Mesh(
				new THREE.BoxGeometry(1.38, 0.34, 1.38),
				new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.9 })
			);
			blanket.position.y = 0.17;
			group.add(blanket);
			const trim = new THREE.Mesh(
				new THREE.BoxGeometry(1.42, 0.08, 1.42),
				new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.9 })
			);
			trim.position.y = 0.05;
			group.add(trim);
			const top = new THREE.Mesh(
				new THREE.BoxGeometry(1.06, 0.07, 1.06),
				new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.65 })
			);
			top.position.y = 0.38;
			group.add(top);
			const potMat = new THREE.MeshStandardMaterial({ color: 0x0f766e, roughness: 0.4 });
			const teapot = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 10), potMat);
			teapot.position.set(-0.22, 0.50, -0.18);
			group.add(teapot);
			const lid = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 8), new THREE.MeshBasicMaterial({ color: 0xfde68a }));
			lid.position.set(-0.22, 0.61, -0.18);
			group.add(lid);
			const bowl = new THREE.Mesh(
				new THREE.CylinderGeometry(0.18, 0.12, 0.07, 12),
				new THREE.MeshStandardMaterial({ color: 0xfef9c3, roughness: 0.5 })
			);
			bowl.position.set(0.18, 0.45, 0.14);
			group.add(bowl);
			const mikanMat = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.5 });
			for (const [mx, my, mz] of [[0.13, 0.52, 0.11], [0.23, 0.52, 0.12], [0.18, 0.52, 0.21]]) {
				const m = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), mikanMat);
				m.position.set(mx, my, mz);
				group.add(m);
			}
		} else if (kind === "neon_heart") {
			const base = new THREE.Mesh(
				new THREE.BoxGeometry(1.75, 0.12, 0.55),
				new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.4, metalness: 0.5 })
			);
			base.position.y = 0.06;
			group.add(base);
			const trim = new THREE.Mesh(
				new THREE.BoxGeometry(1.80, 0.04, 0.58),
				new THREE.MeshBasicMaterial({ color: 0x22d3ee })
			);
			trim.position.y = 0.12;
			group.add(trim);
			const neonPink = new THREE.MeshBasicMaterial({ color: 0xf472b6 });
			const neonGlow = new THREE.MeshBasicMaterial({ color: 0xec4899, transparent: true, opacity: 0.45 });
			// Build heart arch outline with glowing beads so photo ops frame the player nicely
			for (let i = 0; i < 28; i++) {
				const a = (i / 28) * Math.PI * 2;
				const hx = 0.052 * (16 * Math.pow(Math.sin(a), 3));
				const hy = 0.052 * (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) + 1.08;
				const dot = new THREE.Mesh(new THREE.SphereGeometry(0.065, 8, 8), neonPink);
				dot.position.set(hx, hy, 0);
				group.add(dot);
				if (i % 2 === 0) {
					const halo = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), neonGlow);
					halo.position.set(hx, hy, 0);
					group.add(halo);
				}
			}
		} else if (kind === "telescope") {
			const wood = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.7 });
			for (let i = 0; i < 3; i++) {
				const ang = (i / 3) * Math.PI * 2;
				const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.042, 0.96, 6), wood);
				leg.position.set(Math.cos(ang) * 0.24, 0.44, Math.sin(ang) * 0.24);
				leg.rotation.z = Math.cos(ang) * 0.28;
				leg.rotation.x = -Math.sin(ang) * 0.28;
				group.add(leg);
			}
			const mount = new THREE.Mesh(
				new THREE.CylinderGeometry(0.08, 0.09, 0.14, 10),
				new THREE.MeshStandardMaterial({ color: 0xd97706, metalness: 0.7, roughness: 0.3 })
			);
			mount.position.y = 0.92;
			group.add(mount);
			const tubeGrp = new THREE.Group();
			tubeGrp.position.y = 1.0;
			tubeGrp.rotation.x = -0.45;
			const tube = new THREE.Mesh(
				new THREE.CylinderGeometry(0.11, 0.065, 0.92, 12),
				new THREE.MeshStandardMaterial({ color: 0x1e3a8a, metalness: 0.45, roughness: 0.35 })
			);
			tube.rotation.x = Math.PI / 2;
			const lensRing = new THREE.Mesh(
				new THREE.TorusGeometry(0.115, 0.02, 6, 14),
				new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.8, roughness: 0.2 })
			);
			lensRing.position.z = 0.46;
			const lens = new THREE.Mesh(
				new THREE.CircleGeometry(0.1, 12),
				new THREE.MeshBasicMaterial({ color: 0x67e8f9 })
			);
			lens.position.z = 0.465;
			const eye = new THREE.Mesh(
				new THREE.CylinderGeometry(0.04, 0.05, 0.14, 8),
				new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.7, roughness: 0.3 })
			);
			eye.rotation.x = Math.PI / 2;
			eye.position.z = -0.50;
			tubeGrp.add(tube, lensRing, lens, eye);
			group.add(tubeGrp);
		} else if (kind === "plush_pile") {
			const rug = new THREE.Mesh(
				new THREE.CylinderGeometry(0.74, 0.76, 0.04, 20),
				new THREE.MeshStandardMaterial({ color: 0xfce7f3, roughness: 0.9 })
			);
			rug.position.y = 0.02;
			group.add(rug);
			const eyeMat = new THREE.MeshBasicMaterial({ color: 0x1e1b24 });
			const addPlush = (px, py, pz, r, col) => {
				const mat = new THREE.MeshStandardMaterial({ color: col, roughness: 0.85 });
				const body = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 10), mat);
				body.scale.set(1.08, 0.92, 1.0);
				body.position.set(px, py, pz);
				group.add(body);
				for (const ex of [-r * 0.52, r * 0.52]) {
					const ear = new THREE.Mesh(new THREE.SphereGeometry(r * 0.28, 8, 8), mat);
					ear.position.set(px + ex, py + r * 0.72, pz);
					group.add(ear);
				}
				for (const fx of [-r * 0.3, r * 0.3]) {
					const eye = new THREE.Mesh(new THREE.SphereGeometry(r * 0.11, 6, 6), eyeMat);
					eye.position.set(px + fx, py + r * 0.08, pz + r * 0.92);
					group.add(eye);
				}
			};
			addPlush(-0.26, 0.28, 0.08, 0.28, 0xf9a8d4);
			addPlush(0.26, 0.26, 0.04, 0.26, 0x7dd3fc);
			addPlush(0.0, 0.66, 0.02, 0.24, 0xfef3c7);
		} else if (kind === "ramen_stand") {
			const wood = new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.75 });
			const darkWood = new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.8 });
			const counter = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.68, 0.82), wood);
			counter.position.set(0, 0.34, 0);
			group.add(counter);
			const top = new THREE.Mesh(new THREE.BoxGeometry(1.82, 0.08, 0.94), darkWood);
			top.position.set(0, 0.72, 0);
			group.add(top);
			for (const [px, pz] of [[-0.8, -0.36], [0.8, -0.36], [-0.8, 0.36], [0.8, 0.36]]) {
				const post = new THREE.Mesh(new THREE.BoxGeometry(0.09, 1.56, 0.09), darkWood);
				post.position.set(px, 0.78, pz);
				group.add(post);
			}
			const roof = new THREE.Mesh(new THREE.BoxGeometry(1.98, 0.12, 1.24), new THREE.MeshStandardMaterial({ color: 0x7f1d1d, roughness: 0.65 }));
			roof.position.set(0, 1.62, 0);
			roof.rotation.x = 0.12;
			group.add(roof);
			const norenMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.85, side: THREE.DoubleSide });
			for (const nx of [-0.48, 0, 0.48]) {
				const drape = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.34, 0.03), norenMat);
				drape.position.set(nx, 1.38, 0.42);
				group.add(drape);
			}
			const lantern = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 10), new THREE.MeshBasicMaterial({ color: 0xfde047 }));
			lantern.scale.set(0.9, 1.25, 0.9);
			lantern.position.set(0.88, 1.32, 0.42);
			group.add(lantern);
			const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.09, 0.12, 12), new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.4 }));
			bowl.position.set(-0.22, 0.82, 0.14);
			group.add(bowl);
			const broth = new THREE.Mesh(new THREE.CircleGeometry(0.145, 12), new THREE.MeshBasicMaterial({ color: 0xfef08a }));
			broth.rotation.x = -Math.PI / 2;
			broth.position.set(-0.22, 0.885, 0.14);
			group.add(broth);
		} else if (kind === "swing") {
			const wood = new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.75 });
			const ropeMat = new THREE.MeshBasicMaterial({ color: 0xe5e7eb });
			for (const sx of [-0.88, 0.88]) {
				const legF = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.065, 1.85, 8), wood);
				legF.position.set(sx, 0.88, 0.36);
				legF.rotation.x = -0.22;
				const legB = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.065, 1.85, 8), wood);
				legB.position.set(sx, 0.88, -0.36);
				legB.rotation.x = 0.22;
				group.add(legF, legB);
			}
			const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.98, 8), wood);
			bar.rotation.z = Math.PI / 2;
			bar.position.y = 1.76;
			group.add(bar);
			for (const rx of [-0.36, 0.36]) {
				const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 1.24, 5), ropeMat);
				rope.position.set(rx, 1.14, 0);
				group.add(rope);
			}
			const seat = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.07, 0.36), new THREE.MeshStandardMaterial({ color: 0xf472b6, roughness: 0.55 }));
			seat.position.set(0, 0.50, 0);
			group.add(seat);
		} else if (kind === "xmas_tree") {
			const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.3, 8), new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.8 }));
			trunk.position.y = 0.15;
			group.add(trunk);
			const pine = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.75 });
			for (const [r, h, y] of [[0.72, 0.7, 0.62], [0.56, 0.6, 1.02], [0.38, 0.5, 1.38]]) {
				const tier = new THREE.Mesh(new THREE.ConeGeometry(r, h, 10), pine);
				tier.position.y = y;
				group.add(tier);
			}
			const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.12, 0), new THREE.MeshBasicMaterial({ color: 0xfde047 }));
			star.position.y = 1.7;
			group.add(star);
			const ornCols = [0xef4444, 0x38bdf8, 0xfbbf24, 0xf472b6, 0xa78bfa];
			for (let i = 0; i < 14; i++) {
				const t = i / 14;
				const y = 0.4 + t * 1.05;
				const r = 0.62 - t * 0.42;
				const a = i * 2.4;
				const orn = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 8), new THREE.MeshBasicMaterial({ color: ornCols[i % ornCols.length] }));
				orn.position.set(Math.cos(a) * r, y, Math.sin(a) * r);
				group.add(orn);
			}
		} else if (kind === "gift_pile") {
			const gifts = [
				[0, 0.2, 0, 0.44, 0.4, 0xdc2626, 0xfde047],
				[0.42, 0.14, 0.12, 0.3, 0.28, 0x2563eb, 0xf8fafc],
				[-0.38, 0.16, 0.14, 0.34, 0.32, 0x16a34a, 0xef4444],
				[0.06, 0.55, 0.02, 0.28, 0.3, 0xdb2777, 0xfde047],
				[-0.12, 0.11, -0.4, 0.26, 0.22, 0xa855f7, 0xf8fafc]
			];
			for (const [gx, gy, gz, s, h, col, rib] of gifts) {
				const box = new THREE.Mesh(new THREE.BoxGeometry(s, h, s), new THREE.MeshStandardMaterial({ color: col, roughness: 0.55 }));
				box.position.set(gx, gy, gz);
				box.rotation.y = gx * 1.3;
				group.add(box);
				const ribMat = new THREE.MeshBasicMaterial({ color: rib });
				const r1 = new THREE.Mesh(new THREE.BoxGeometry(s + 0.01, h + 0.01, 0.05), ribMat);
				const r2 = new THREE.Mesh(new THREE.BoxGeometry(0.05, h + 0.01, s + 0.01), ribMat);
				r1.position.copy(box.position); r1.rotation.y = box.rotation.y;
				r2.position.copy(box.position); r2.rotation.y = box.rotation.y;
				const bow = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.018, 6, 10), ribMat);
				bow.position.set(gx, gy + h / 2 + 0.03, gz);
				group.add(r1, r2, bow);
			}
		} else if (kind === "dj_booth") {
			const dark = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.4, metalness: 0.4 });
			const desk = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.82, 0.62), dark);
			desk.position.y = 0.41;
			group.add(desk);
			const neon = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.05, 0.05), new THREE.MeshBasicMaterial({ color: 0xc084fc }));
			neon.position.set(0, 0.5, 0.32);
			const neon2 = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.05, 0.05), new THREE.MeshBasicMaterial({ color: 0x22d3ee }));
			neon2.position.set(0, 0.3, 0.32);
			group.add(neon, neon2);
			for (const tx of [-0.42, 0.42]) {
				const deck = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.04, 20), new THREE.MeshStandardMaterial({ color: 0x1f2937, roughness: 0.3 }));
				deck.position.set(tx, 0.85, 0.02);
				const label = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.045, 12), new THREE.MeshBasicMaterial({ color: 0xf472b6 }));
				label.position.set(tx, 0.86, 0.02);
				group.add(deck, label);
			}
			const mixer = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.05, 0.36), new THREE.MeshStandardMaterial({ color: 0x374151 }));
			mixer.position.set(0, 0.85, 0.02);
			group.add(mixer);
			for (const sx of [-0.95, 0.95]) {
				const spk = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.9, 0.36), dark);
				spk.position.set(sx, 0.45, -0.05);
				const cone = new THREE.Mesh(new THREE.CircleGeometry(0.12, 14), new THREE.MeshBasicMaterial({ color: 0x6b7280 }));
				cone.position.set(sx, 0.52, 0.135);
				group.add(spk, cone);
			}
		} else if (kind === "bookshelf") {
			const wood = new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.75 });
			const back = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.6, 0.06), wood);
			back.position.set(0, 0.8, -0.17);
			group.add(back);
			for (const sx of [-0.53, 0.53]) {
				const side = new THREE.Mesh(new THREE.BoxGeometry(0.05, 1.6, 0.38), wood);
				side.position.set(sx, 0.8, 0);
				group.add(side);
			}
			const bookCols = [0xdc2626, 0x2563eb, 0x16a34a, 0xfbbf24, 0x9333ea, 0xf472b6, 0x0d9488];
			for (let s = 0; s < 4; s++) {
				const shelfY = 0.04 + s * 0.4;
				const shelf = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.05, 0.36), wood);
				shelf.position.set(0, shelfY, 0);
				group.add(shelf);
				if (s === 3) continue;
				let bx = -0.46;
				let bi = s * 3;
				while (bx < 0.44) {
					const w = 0.07 + ((bi * 37) % 5) * 0.012;
					const h = 0.24 + ((bi * 13) % 4) * 0.025;
					const book = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.26), new THREE.MeshStandardMaterial({ color: bookCols[bi % bookCols.length], roughness: 0.7 }));
					book.position.set(bx + w / 2, shelfY + 0.025 + h / 2, 0.02);
					group.add(book);
					bx += w + 0.012;
					bi++;
				}
			}
			const top = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.05, 0.4), wood);
			top.position.set(0, 1.6, 0);
			group.add(top);
		} else if (kind === "hammock") {
			const trunkMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.88 });
			const leafMat = new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.68, side: THREE.DoubleSide });
			const ropeMat = new THREE.MeshBasicMaterial({ color: 0xf5f5f4 });
			const woodMat = new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.78 });
			for (const px of [-1.65, 1.65]) {
				const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 2.35, 8), trunkMat);
				trunk.position.set(px, 1.175, 0);
				group.add(trunk);
				for (let i = 0; i < 6; i++) {
					const a = (i / 6) * Math.PI * 2;
					const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.92, 4), leafMat);
					leaf.position.set(px + Math.cos(a) * 0.42, 2.28, Math.sin(a) * 0.42);
					leaf.rotation.z = -Math.cos(a) * 1.15;
					leaf.rotation.x = Math.sin(a) * 1.15;
					group.add(leaf);
				}
			}
			// Concave U-cradle sagging DOWNWARD (open side facing UP: bottom y = 0.55, edges y = 0.80)
			const cloth = new THREE.Mesh(
				new THREE.CylinderGeometry(0.45, 0.45, 2.05, 16, 1, true, Math.PI * 0.15, Math.PI * 0.7),
				new THREE.MeshStandardMaterial({ color: 0xf9a8d4, roughness: 0.85, side: THREE.DoubleSide })
			);
			cloth.rotation.z = -Math.PI / 2;
			cloth.position.set(0, 1.0, 0);
			group.add(cloth);
			// Wooden spreader bars at each end
			const barGeo = new THREE.CylinderGeometry(0.032, 0.032, 0.86, 8);
			const upVec = new THREE.Vector3(0, 1, 0);
			for (const sx of [-1, 1]) {
				const bar = new THREE.Mesh(barGeo, woodMat);
				bar.rotation.x = Math.PI / 2;
				bar.position.set(sx * 1.04, 0.8, 0);
				group.add(bar);
				// Taut ropes from spreader bar ends up to palm trunks
				for (const sz of [-0.36, 0.36]) {
					const p1 = new THREE.Vector3(sx * 1.04, 0.8, sz);
					const p2 = new THREE.Vector3(sx * 1.65, 1.32, 0);
					const dir = new THREE.Vector3().subVectors(p2, p1);
					const len = dir.length();
					const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, len, 5), ropeMat);
					rope.position.copy(p1).addScaledVector(dir, 0.5);
					rope.quaternion.setFromUnitVectors(upVec, dir.normalize());
					group.add(rope);
				}
			}
			// Cozy white pillow
			const pillow = new THREE.Mesh(
				new THREE.BoxGeometry(0.36, 0.12, 0.48),
				new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.9 })
			);
			pillow.position.set(-0.72, 0.62, 0);
			pillow.rotation.z = 0.12;
			group.add(pillow);
			group.userData.animProp = { kind: "interactive", propKind: "hammock", group };
		} else if (kind === "street_lamp") {
			const iron = new THREE.MeshStandardMaterial({ color: 0x1f2937, roughness: 0.4, metalness: 0.6 });
			const base = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.18, 10), iron);
			base.position.y = 0.09;
			const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 2.0, 8), iron);
			pole.position.y = 1.1;
			const cap = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.16, 6), iron);
			cap.position.y = 2.46;
			const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.11, 0.3, 6), new THREE.MeshBasicMaterial({ color: 0xfef08a }));
			glass.position.y = 2.24;
			const glow = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 10), new THREE.MeshBasicMaterial({ color: 0xfde68a, transparent: true, opacity: 0.25, depthWrite: false }));
			glow.position.y = 2.24;
			const ring = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.02, 6, 12), iron);
			ring.rotation.x = Math.PI / 2;
			ring.position.y = 2.08;
			group.add(base, pole, cap, glass, glow, ring);
		} else if (kind === "hot_spring") {
			const water = new THREE.Mesh(
				new THREE.CylinderGeometry(0.95, 0.95, 0.08, 20),
				new THREE.MeshBasicMaterial({ color: 0x67e8f9, transparent: true, opacity: 0.85 })
			);
			water.position.y = 0.09;
			group.add(water);
			const rockMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.95 });
			for (let i = 0; i < 12; i++) {
				const a = (i / 12) * Math.PI * 2;
				const r = 0.92 + (i % 2) * 0.08;
				const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(0.22 + (i % 3) * 0.04, 0), rockMat);
				rock.position.set(Math.cos(a) * r, 0.14, Math.sin(a) * r);
				rock.scale.set(1.2, 0.8, 1.0);
				rock.rotation.y = a;
				group.add(rock);
			}
			const bucket = new THREE.Mesh(
				new THREE.CylinderGeometry(0.14, 0.12, 0.16, 10),
				new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.7 })
			);
			bucket.position.set(0.65, 0.34, 0.58);
			group.add(bucket);
			// Little floating rubber ducky
			const duckMat = new THREE.MeshBasicMaterial({ color: 0xfde047 });
			const dBody = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), duckMat);
			dBody.scale.set(1.2, 0.8, 0.9);
			dBody.position.set(-0.22, 0.16, 0.14);
			const dHead = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 8), duckMat);
			dHead.position.set(-0.14, 0.24, 0.14);
			const beak = new THREE.Mesh(new THREE.ConeGeometry(0.025, 0.05, 6), new THREE.MeshBasicMaterial({ color: 0xf97316 }));
			beak.rotation.z = -Math.PI / 2;
			beak.position.set(-0.08, 0.23, 0.14);
			group.add(dBody, dHead, beak);
			const steamMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.45, depthWrite: false });
			for (const [sx, sy, sz, sr] of [[0.1, 0.48, -0.1, 0.16], [-0.25, 0.65, -0.22, 0.13], [0.3, 0.78, 0.08, 0.14]]) {
				const puff = new THREE.Mesh(new THREE.SphereGeometry(sr, 8, 8), steamMat);
				puff.position.set(sx, sy, sz);
				group.add(puff);
			}
		} else if (kind === "gacha_machine") {
			const red = new THREE.MeshStandardMaterial({ color: 0xf43f5e, roughness: 0.4 });
			const white = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.4 });
			const base = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.82, 0.62), red);
			base.position.y = 0.41;
			group.add(base);
			const panel = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.44, 0.05), white);
			panel.position.set(0, 0.48, 0.30);
			group.add(panel);
			const dial = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.06, 12), new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.7, roughness: 0.25 }));
			dial.rotation.x = Math.PI / 2;
			dial.position.set(0, 0.50, 0.34);
			const bar = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.04, 0.05), new THREE.MeshStandardMaterial({ color: 0x334155 }));
			bar.position.set(0, 0.50, 0.38);
			const slot = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.16, 0.05), new THREE.MeshBasicMaterial({ color: 0x0f172a }));
			slot.position.set(0, 0.22, 0.31);
			group.add(dial, bar, slot);
			const globe = new THREE.Mesh(
				new THREE.BoxGeometry(0.64, 0.66, 0.58),
				new THREE.MeshBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.34, depthWrite: false })
			);
			globe.position.y = 1.15;
			group.add(globe);
			const capCols = [0xfbbf24, 0x38bdf8, 0xf472b6, 0x4ade80, 0xc084fc, 0xfb923c];
			for (let i = 0; i < 14; i++) {
				const cx = ((i * 37) % 100) / 100 * 0.42 - 0.21;
				const cy = 0.92 + Math.floor(i / 5) * 0.14;
				const cz = ((i * 53) % 100) / 100 * 0.36 - 0.18;
				const cap = new THREE.Mesh(new THREE.SphereGeometry(0.085, 8, 8), new THREE.MeshBasicMaterial({ color: capCols[i % capCols.length] }));
				cap.position.set(cx, cy, cz);
				group.add(cap);
			}
			const roof = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.16, 0.66), red);
			roof.position.y = 1.56;
			group.add(roof);
		} else if (kind === "coffee_cart") {
			const wood = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.75 });
			const cream = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.8 });
			const body = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.62, 0.72), wood);
			body.position.y = 0.46;
			const top = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.08, 0.82), cream);
			top.position.y = 0.80;
			group.add(body, top);
			const wheelMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.6 });
			for (const wx of [-0.54, 0.54]) {
				const w = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.08, 14), wheelMat);
				w.rotation.x = Math.PI / 2;
				w.position.set(wx, 0.2, 0.38);
				group.add(w);
			}
			const mach = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.34, 0.3), new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.6, roughness: 0.3 }));
			mach.position.set(-0.36, 1.0, -0.08);
			group.add(mach);
			for (const cx of [0.16, 0.36]) {
				const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.04, 0.12, 8), cream);
				cup.position.set(cx, 0.9, 0.14);
				group.add(cup);
			}
			for (const px of [-0.66, 0.66]) {
				const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.0, 6), wood);
				pole.position.set(px, 1.3, 0);
				group.add(pole);
			}
			const awCols = [0x92400e, 0xfef3c7];
			for (let i = 0; i < 6; i++) {
				const seg = new THREE.Mesh(new THREE.BoxGeometry(0.27, 0.06, 0.96), new THREE.MeshStandardMaterial({ color: awCols[i % 2], roughness: 0.7 }));
				seg.position.set(-0.675 + i * 0.27, 1.82, 0);
				seg.rotation.x = 0.12;
				group.add(seg);
			}
		} else if (kind === "photo_booth") {
			const shell = new THREE.Mesh(new THREE.BoxGeometry(1.18, 1.9, 0.92), new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5 }));
			shell.position.y = 0.95;
			group.add(shell);
			const trim = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.24, 0.96), new THREE.MeshBasicMaterial({ color: 0xf472b6 }));
			trim.position.y = 1.98;
			group.add(trim);
			const pCanv = document.createElement("canvas");
			pCanv.width = 192; pCanv.height = 64;
			const pCtx = pCanv.getContext("2d");
			pCtx.fillStyle = "#831843";
			pCtx.fillRect(0, 0, 192, 64);
			pCtx.strokeStyle = "#fbcfe8";
			pCtx.lineWidth = 6;
			pCtx.strokeRect(3, 3, 186, 58);
			pCtx.fillStyle = "#ffffff";
			pCtx.font = "bold 36px sans-serif";
			pCtx.textAlign = "center";
			pCtx.textBaseline = "middle";
			pCtx.fillText("PHOTO", 96, 33);
			const pTex = new THREE.CanvasTexture(pCanv);
			if (THREE.SRGBColorSpace) pTex.colorSpace = THREE.SRGBColorSpace;
			const sign = new THREE.Mesh(
				new THREE.PlaneGeometry(0.85, 0.28),
				new THREE.MeshBasicMaterial({ map: pTex, side: THREE.DoubleSide })
			);
			sign.position.set(0, 2.02, 0.50);
			group.add(sign);
			const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.42), new THREE.MeshBasicMaterial({ color: 0x67e8f9 }));
			screen.position.set(-0.24, 1.24, 0.465);
			group.add(screen);
			for (let i = 0; i < 4; i++) {
				const drape = new THREE.Mesh(new THREE.BoxGeometry(0.11, 1.45, 0.06), new THREE.MeshStandardMaterial({ color: i % 2 ? 0xf9a8d4 : 0xffffff, roughness: 0.85 }));
				drape.position.set(0.16 + i * 0.11, 0.88, 0.46);
				group.add(drape);
			}
			const stool = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.16, 0.42, 10), new THREE.MeshStandardMaterial({ color: 0xf472b6, roughness: 0.5 }));
			stool.position.set(0.28, 0.21, 0.72);
			group.add(stool);
		} else if (kind === "cherry_arch") {
			const wood = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.8 });
			const arch = new THREE.Mesh(
				new THREE.TorusGeometry(1.15, 0.07, 8, 22, Math.PI),
				wood
			);
			arch.position.y = 0.85;
			group.add(arch);
			for (const sx of [-1.15, 1.15]) {
				const post = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.09, 0.9, 8), wood);
				post.position.set(sx, 0.45, 0);
				group.add(post);
			}
			const flCols = [0xf9a8d4, 0xfbcfe8, 0xffffff, 0xf472b6];
			for (let i = 0; i <= 14; i++) {
				const a = (i / 14) * Math.PI;
				const fx = Math.cos(a) * 1.15;
				const fy = 0.85 + Math.sin(a) * 1.15;
				const puff = new THREE.Mesh(new THREE.SphereGeometry(0.22 + (i % 2) * 0.06, 9, 8), new THREE.MeshStandardMaterial({ color: flCols[i % flCols.length], roughness: 0.75 }));
				puff.position.set(fx, fy, (i % 3 - 1) * 0.08);
				group.add(puff);
				if (i % 2 === 1 && i < 14) {
					const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.055, 6, 6), new THREE.MeshBasicMaterial({ color: 0xfde047 }));
					bulb.position.set(fx * 0.92, fy - 0.14, 0.14);
					group.add(bulb);
				}
			}
		} else if (kind === "cat_tree") {
			const carpet = new THREE.MeshStandardMaterial({ color: 0xfde68a, roughness: 0.95 });
			const rope = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.95 });
			const base = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.1, 0.9), carpet);
			base.position.y = 0.05;
			group.add(base);
			const postL = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.92, 10), rope);
			postL.position.set(-0.28, 0.52, 0);
			const postR = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 1.48, 10), rope);
			postR.position.set(0.26, 0.80, 0);
			group.add(postL, postR);
			const cubby = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.44, 0.52), new THREE.MeshStandardMaterial({ color: 0xf9a8d4, roughness: 0.85 }));
			cubby.position.set(-0.24, 0.56, 0);
			const hole = new THREE.Mesh(new THREE.CircleGeometry(0.14, 12), new THREE.MeshBasicMaterial({ color: 0x1e1b24 }));
			hole.position.set(-0.24, 0.56, 0.265);
			group.add(cubby, hole);
			const perch = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.3, 0.1, 14), carpet);
			perch.position.set(0.26, 1.56, 0);
			group.add(perch);
			for (const ex of [-0.18, 0.18]) {
				const ear = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.18, 4), new THREE.MeshStandardMaterial({ color: 0xf9a8d4, roughness: 0.8 }));
				ear.position.set(0.26 + ex, 1.68, -0.2);
				group.add(ear);
			}
			const str = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.32, 4), new THREE.MeshBasicMaterial({ color: 0xffffff }));
			str.position.set(0.46, 1.36, 0.18);
			const pom = new THREE.Mesh(new THREE.SphereGeometry(0.065, 8, 8), new THREE.MeshBasicMaterial({ color: 0xf472b6 }));
			pom.position.set(0.46, 1.20, 0.18);
			group.add(str, pom);
		} else if (kind === "fireworks_crate") {
			const wood = new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.8 });
			const crate = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.52, 0.86), wood);
			crate.position.y = 0.26;
			group.add(crate);
			const rim = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.08, 0.92), new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.85 }));
			rim.position.y = 0.52;
			group.add(rim);
			const rCols = [0xef4444, 0x38bdf8, 0xfbbf24, 0xc084fc, 0x4ade80];
			const rPos = [[-0.22, -0.2], [0.2, -0.18], [0, 0], [-0.18, 0.22], [0.22, 0.2]];
			rPos.forEach(([rx, rz], i) => {
				const h = 0.72 + (i % 3) * 0.18;
				const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, h, 10), new THREE.MeshStandardMaterial({ color: rCols[i], roughness: 0.45 }));
				tube.position.set(rx, 0.45 + h * 0.4, rz);
				tube.rotation.z = (rx * 0.28);
				const tip = new THREE.Mesh(new THREE.ConeGeometry(0.105, 0.24, 10), new THREE.MeshBasicMaterial({ color: 0xfde047 }));
				tip.position.set(rx - rx * 0.12, 0.45 + h * 0.92, rz);
				tip.rotation.z = (rx * 0.28);
				group.add(tube, tip);
			});
		} else if (kind === "moon_chair") {
			const ped = new THREE.Mesh(
				new THREE.CylinderGeometry(0.58, 0.68, 0.16, 16),
				new THREE.MeshStandardMaterial({ color: 0x1e1b4b, roughness: 0.45, metalness: 0.3 })
			);
			ped.position.y = 0.08;
			group.add(ped);
			const moonMat = new THREE.MeshBasicMaterial({ color: 0xfde047 });
			const moon = new THREE.Mesh(new THREE.TorusGeometry(0.76, 0.16, 10, 26, Math.PI * 1.38), moonMat);
			moon.position.set(0, 0.96, 0);
			moon.rotation.z = Math.PI * 0.78;
			group.add(moon);
			const starMat = new THREE.MeshBasicMaterial({ color: 0xfef9c3 });
			for (const [sx, sy, sz] of [[-0.68, 1.55, 0.12], [0.72, 1.68, -0.08], [0.88, 1.02, 0.18], [-0.82, 0.76, -0.14]]) {
				const st = new THREE.Mesh(new THREE.OctahedronGeometry(0.085, 0), starMat);
				st.position.set(sx, sy, sz);
				group.add(st);
			}
		} else if (kind === "ice_cream_cart") {
			const pink = new THREE.MeshStandardMaterial({ color: 0xf9a8d4, roughness: 0.45 });
			const white = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.4 });
			const cart = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.62, 0.72), pink);
			cart.position.y = 0.48;
			const top = new THREE.Mesh(new THREE.BoxGeometry(1.44, 0.08, 0.8), white);
			top.position.y = 0.82;
			group.add(cart, top);
			const wMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.6 });
			for (const wx of [-0.5, 0.5]) {
				const w = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.08, 14), wMat);
				w.rotation.x = Math.PI / 2;
				w.position.set(wx, 0.2, 0.38);
				group.add(w);
			}
			// Giant decorative swirl cone on the cart
			const cone = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.32, 10), new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.8 }));
			cone.rotation.x = Math.PI;
			cone.position.set(-0.36, 1.02, 0.05);
			const scoop1 = new THREE.Mesh(new THREE.SphereGeometry(0.15, 10, 8), new THREE.MeshStandardMaterial({ color: 0xf472b6, roughness: 0.5 }));
			scoop1.position.set(-0.36, 1.24, 0.05);
			const scoop2 = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 8), new THREE.MeshStandardMaterial({ color: 0xfef9c3, roughness: 0.5 }));
			scoop2.position.set(-0.36, 1.42, 0.05);
			const cherry = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), new THREE.MeshBasicMaterial({ color: 0xef4444 }));
			cherry.position.set(-0.36, 1.54, 0.05);
			group.add(cone, scoop1, scoop2, cherry);
			const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.22, 6), white);
			pole.position.set(0.32, 1.42, -0.05);
			const umb = new THREE.Mesh(new THREE.ConeGeometry(0.86, 0.34, 12), new THREE.MeshStandardMaterial({ color: 0xf472b6, roughness: 0.6, side: THREE.DoubleSide }));
			umb.position.set(0.32, 2.02, -0.05);
			group.add(pole, umb);
		} else if (kind === "shrine_bell") {
			const wood = new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.78 });
			const darkWood = new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.85 });
			const red = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.55 });
			const box = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.58, 0.64), wood);
			box.position.set(0, 0.29, 0.14);
			group.add(box);
			for (let i = 0; i < 5; i++) {
				const slat = new THREE.Mesh(new THREE.BoxGeometry(1.04, 0.04, 0.07), darkWood);
				slat.position.set(0, 0.6, -0.06 + i * 0.1);
				group.add(slat);
			}
			for (const sx of [-0.66, 0.66]) {
				const post = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.075, 2.05, 8), red);
				post.position.set(sx, 1.02, -0.22);
				group.add(post);
			}
			const beam = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.14, 0.14), red);
			beam.position.set(0, 2.0, -0.22);
			group.add(beam);
			const bell = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 10), new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.75, roughness: 0.25 }));
			bell.position.set(0, 1.76, -0.02);
			group.add(bell);
			for (let i = 0; i < 5; i++) {
				const seg = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.18, 8), new THREE.MeshStandardMaterial({ color: i % 2 ? 0xffffff : 0xef4444, roughness: 0.8 }));
				seg.position.set(0, 1.54 - i * 0.17, 0.04);
				group.add(seg);
			}
		} else if (kind === "gaming_desk") {
			const dark = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.4, metalness: 0.3 });
			const desk = new THREE.Mesh(new THREE.BoxGeometry(1.68, 0.08, 0.74), dark);
			desk.position.y = 0.72;
			group.add(desk);
			const rgb = new THREE.Mesh(new THREE.BoxGeometry(1.70, 0.03, 0.03), new THREE.MeshBasicMaterial({ color: 0x22d3ee }));
			rgb.position.set(0, 0.72, 0.37);
			group.add(rgb);
			for (const lx of [-0.76, 0.76]) {
				const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.72, 0.62), dark);
				leg.position.set(lx, 0.36, 0);
				group.add(leg);
			}
			// Dual glowing monitors
			for (const [mx, rot, col] of [[-0.36, 0.18, 0x38bdf8], [0.22, -0.18, 0xc084fc]]) {
				const stand = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.22, 0.06), dark);
				stand.position.set(mx, 0.87, -0.14);
				const bezel = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.36, 0.04), dark);
				bezel.position.set(mx, 1.08, -0.12);
				bezel.rotation.y = rot;
				const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.3), new THREE.MeshBasicMaterial({ color: col }));
				scr.position.set(mx + Math.sin(rot) * 0.024, 1.08, -0.12 + Math.cos(rot) * 0.024);
				scr.rotation.y = rot;
				group.add(stand, bezel, scr);
			}
			// PC tower & keyboard
			const pc = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.48, 0.44), dark);
			pc.position.set(0.68, 1.0, -0.06);
			const pcGlow = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.36), new THREE.MeshBasicMaterial({ color: 0xf472b6 }));
			pcGlow.position.set(0.68, 1.0, 0.165);
			const kb = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.03, 0.16), new THREE.MeshBasicMaterial({ color: 0x34d399 }));
			kb.position.set(-0.08, 0.775, 0.16);
			group.add(pc, pcGlow, kb);
			// Gaming chair
			const chMat = new THREE.MeshStandardMaterial({ color: 0xf472b6, roughness: 0.5 });
			const chSeat = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.08, 0.46), chMat);
			chSeat.position.set(-0.08, 0.42, 0.62);
			const chBack = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.64, 0.08), chMat);
			chBack.position.set(-0.08, 0.74, 0.84);
			const chLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.22, 0.4, 8), dark);
			chLeg.position.set(-0.08, 0.2, 0.62);
			group.add(chSeat, chBack, chLeg);
		} else if (kind === "campfire_pot") {
			const stoneMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.95 });
			for (let i = 0; i < 8; i++) {
				const a = (i / 8) * Math.PI * 2;
				const s = new THREE.Mesh(new THREE.DodecahedronGeometry(0.14, 0), stoneMat);
				s.position.set(Math.cos(a) * 0.46, 0.09, Math.sin(a) * 0.46);
				group.add(s);
			}
			const f1 = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.48, 7), new THREE.MeshBasicMaterial({ color: 0xf97316 }));
			f1.position.y = 0.26;
			const f2 = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.34, 6), new THREE.MeshBasicMaterial({ color: 0xfde047 }));
			f2.position.y = 0.22;
			group.add(f1, f2);
			const wood = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.85 });
			for (let i = 0; i < 3; i++) {
				const a = (i / 3) * Math.PI * 2;
				const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 1.58, 6), wood);
				leg.position.set(Math.cos(a) * 0.42, 0.72, Math.sin(a) * 0.42);
				leg.rotation.z = Math.cos(a) * 0.42;
				leg.rotation.x = -Math.sin(a) * 0.42;
				group.add(leg);
			}
			const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.56, 5), new THREE.MeshBasicMaterial({ color: 0x94a3b8 }));
			chain.position.y = 1.08;
			const pot = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 10), new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5, metalness: 0.4 }));
			pot.scale.set(1.1, 0.82, 1.1);
			pot.position.y = 0.72;
			const soup = new THREE.Mesh(new THREE.CircleGeometry(0.23, 12), new THREE.MeshBasicMaterial({ color: 0xfbbf24 }));
			soup.rotation.x = -Math.PI / 2;
			soup.position.y = 0.88;
			group.add(chain, pot, soup);
		} else if (kind === "jukebox") {
			const mahog = new THREE.MeshStandardMaterial({ color: 0x7f1d1d, roughness: 0.45 });
			const body = new THREE.Mesh(new THREE.BoxGeometry(0.92, 1.15, 0.56), mahog);
			body.position.y = 0.575;
			const top = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.56, 16, 1, false, 0, Math.PI), mahog);
			top.rotation.z = Math.PI / 2;
			top.rotation.y = Math.PI / 2;
			top.position.y = 1.15;
			group.add(body, top);
			const neonCols = [0xf472b6, 0xfde047, 0x22d3ee];
			neonCols.forEach((col, i) => {
				const arc = new THREE.Mesh(new THREE.TorusGeometry(0.46 - i * 0.055, 0.025, 6, 18, Math.PI), new THREE.MeshBasicMaterial({ color: col }));
				arc.position.set(0, 1.15, 0.285);
				group.add(arc);
			});
			const grille = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.52, 0.04), new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.65, roughness: 0.3 }));
			grille.position.set(0, 0.44, 0.28);
			const win = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.28), new THREE.MeshBasicMaterial({ color: 0x67e8f9 }));
			win.position.set(0, 0.96, 0.285);
			const vinyl = new THREE.Mesh(new THREE.CircleGeometry(0.11, 14), new THREE.MeshBasicMaterial({ color: 0x0f172a }));
			vinyl.position.set(0, 0.96, 0.29);
			group.add(grille, win, vinyl);
		} else if (kind === "bamboo_grove") {
			const stalkMat = new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.65 });
			const nodeMat = new THREE.MeshStandardMaterial({ color: 0x86efac, roughness: 0.7 });
			const leafMat = new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.7, side: THREE.DoubleSide });
			const stalks = [[-0.42, -0.22, 1.85], [0.05, -0.35, 2.2], [0.46, -0.1, 1.7], [-0.24, 0.28, 1.55], [0.28, 0.3, 2.0], [0.02, 0.02, 2.4]];
			for (const [bx, bz, bh] of stalks) {
				const st = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.068, bh, 8), stalkMat);
				st.position.set(bx, bh / 2, bz);
				group.add(st);
				for (let y = 0.4; y < bh - 0.1; y += 0.45) {
					const ring = new THREE.Mesh(new THREE.TorusGeometry(0.062, 0.014, 5, 8), nodeMat);
					ring.rotation.x = Math.PI / 2;
					ring.position.set(bx, y, bz);
					group.add(ring);
				}
				const tuft = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.42, 6), leafMat);
				tuft.position.set(bx, bh + 0.12, bz);
				group.add(tuft);
			}
			const stone = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.34, 0.26), new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.9 }));
			stone.position.set(-0.56, 0.17, 0.28);
			const glow = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 0.14), new THREE.MeshBasicMaterial({ color: 0xfef08a }));
			glow.position.set(-0.56, 0.4, 0.28);
			const cap = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.16, 4), new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.9 }));
			cap.rotation.y = Math.PI / 4;
			cap.position.set(-0.56, 0.54, 0.28);
			group.add(stone, glow, cap);
		} else if (kind === "ferris_mini") {
			const white = new THREE.MeshStandardMaterial({ color: 0xf8fafc, metalness: 0.35, roughness: 0.4 });
			const base = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.12, 0.72), new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.6 }));
			base.position.y = 0.06;
			group.add(base);
			for (const sz of [-0.2, 0.2]) {
				const l1 = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 1.38, 6), white);
				l1.position.set(-0.34, 0.68, sz); l1.rotation.z = -0.45;
				const l2 = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 1.38, 6), white);
				l2.position.set(0.34, 0.68, sz); l2.rotation.z = 0.45;
				group.add(l1, l2);
			}
			const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.92, 0.04, 8, 28), new THREE.MeshBasicMaterial({ color: 0xf472b6 }));
			wheel.position.y = 1.24;
			group.add(wheel);
			const gCols = [0xf43f5e, 0xfbbf24, 0x38bdf8, 0x4ade80, 0xc084fc, 0xfb923c, 0xf9a8d4, 0x22d3ee];
			for (let i = 0; i < 8; i++) {
				const a = (i / 8) * Math.PI * 2;
				const spoke = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 1.84, 5), white);
				spoke.position.y = 1.24;
				spoke.rotation.z = a;
				const pod = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.18, 0.22), new THREE.MeshStandardMaterial({ color: gCols[i], roughness: 0.45 }));
				pod.position.set(Math.cos(a) * 0.92, 1.24 + Math.sin(a) * 0.92, 0);
				group.add(spoke, pod);
			}
		} else if (kind === "treasure_chest") {
			const wood = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.7 });
			const gold = new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.75, roughness: 0.25 });
			const base = new THREE.Mesh(new THREE.BoxGeometry(0.94, 0.46, 0.6), wood);
			base.position.y = 0.23;
			group.add(base);
			for (const bx of [-0.36, 0.36]) {
				const band = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.48, 0.62), gold);
				band.position.set(bx, 0.23, 0);
				group.add(band);
			}
			const lidGrp = new THREE.Group();
			lidGrp.position.set(0, 0.46, -0.3);
			lidGrp.rotation.x = -0.85;
			const lid = new THREE.Mesh(new THREE.BoxGeometry(0.94, 0.24, 0.6), wood);
			lid.position.set(0, 0.12, 0.3);
			lidGrp.add(lid);
			group.add(lidGrp);
			const coinPile = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 8), new THREE.MeshBasicMaterial({ color: 0xfde047 }));
			coinPile.scale.set(1.25, 0.45, 0.78);
			coinPile.position.set(0, 0.48, 0);
			group.add(coinPile);
			for (const [gx, gz, col] of [[-0.18, 0.06, 0x22d3ee], [0.16, -0.04, 0xf472b6], [0.0, 0.08, 0x4ade80]]) {
				const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.085, 0), new THREE.MeshBasicMaterial({ color: col }));
				gem.position.set(gx, 0.62, gz);
				group.add(gem);
			}
		} else if (kind === "picnic_blanket") {
			const c1 = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.9 });
			const c2 = new THREE.MeshStandardMaterial({ color: 0xfef2f2, roughness: 0.9 });
			for (let ix = 0; ix < 4; ix++) {
				for (let iz = 0; iz < 4; iz++) {
					const tile = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.025, 0.42), (ix + iz) % 2 === 0 ? c1 : c2);
					tile.position.set(-0.63 + ix * 0.42, 0.015, -0.63 + iz * 0.42);
					group.add(tile);
				}
			}
			const basket = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.26, 0.3), new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.8 }));
			basket.position.set(-0.34, 0.15, -0.24);
			const handle = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.02, 6, 12, Math.PI), new THREE.MeshStandardMaterial({ color: 0x78350f }));
			handle.position.set(-0.34, 0.28, -0.24);
			const cake = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.14, 12), new THREE.MeshStandardMaterial({ color: 0xfef9c3, roughness: 0.6 }));
			cake.position.set(0.24, 0.09, 0.12);
			const berry = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), new THREE.MeshBasicMaterial({ color: 0xf43f5e }));
			berry.position.set(0.24, 0.18, 0.12);
			group.add(basket, handle, cake, berry);
			for (const [cx, cz] of [[0.46, -0.26], [-0.14, 0.36]]) {
				const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.04, 0.09, 8), c2);
				cup.position.set(cx, 0.065, cz);
				group.add(cup);
			}
		} else if (kind === "neon_arch") {
			const rbCols = [0xef4444, 0xf97316, 0xfde047, 0x22c55e, 0x38bdf8, 0xa855f7];
			rbCols.forEach((col, i) => {
				const arc = new THREE.Mesh(new THREE.TorusGeometry(3.4 - i * 0.18, 0.11, 10, 40, Math.PI), new THREE.MeshBasicMaterial({ color: col }));
				arc.position.y = 0.45;
				group.add(arc);
			});
			const cloudMat = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0x475569, emissiveIntensity: 0.45, roughness: 0.85 });
			for (const side of [-2.95, 2.95]) {
				for (const [ox, oy, oz, r] of [[0, 0.52, 0, 0.68], [-0.52, 0.36, 0.18, 0.52], [0.54, 0.4, -0.14, 0.56], [0.05, 0.32, 0.42, 0.48]]) {
					const puff = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 10), cloudMat);
					puff.position.set(side + ox, oy, oz);
					group.add(puff);
				}
			}
		} else if (kind === "mini_castle") {
			const stone = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.75 });
			const roofMat = new THREE.MeshStandardMaterial({ color: 0x3b82f6, roughness: 0.5 });
			const keep = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.92, 0.85), stone);
			keep.position.y = 0.46;
			const gate = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.46, 0.08), new THREE.MeshBasicMaterial({ color: 0x1e293b }));
			gate.position.set(0, 0.23, 0.43);
			group.add(keep, gate);
			for (const [tx, tz, h] of [[-0.56, 0.42, 1.25], [0.56, 0.42, 1.25], [-0.56, -0.42, 1.4], [0.56, -0.42, 1.4]]) {
				const tower = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.24, h, 10), stone);
				tower.position.set(tx, h / 2, tz);
				const roof = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.48, 10), roofMat);
				roof.position.set(tx, h + 0.22, tz);
				group.add(tower, roof);
			}
			const flag = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.12, 0.03), new THREE.MeshBasicMaterial({ color: 0xf43f5e }));
			flag.position.set(0.11, 1.48, 0);
			const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.65, 5), new THREE.MeshBasicMaterial({ color: 0xfbbf24 }));
			pole.position.set(0, 1.24, 0);
			group.add(pole, flag);
		} else if (kind === "flower_bed") {
			const box = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.28, 0.72), new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.85 }));
			box.position.y = 0.14;
			const soil = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.08, 0.6), new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.95 }));
			soil.position.y = 0.27;
			group.add(box, soil);
			const stemMat = new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.8 });
			const cols = [0xf43f5e, 0xfbbf24, 0xf472b6, 0xa855f7, 0x38bdf8, 0xfb923c];
			for (let i = 0; i < 8; i++) {
				const fx = -0.56 + (i % 4) * 0.37;
				const fz = i < 4 ? -0.14 : 0.14;
				const h = 0.22 + (i % 3) * 0.08;
				const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.02, h, 5), stemMat);
				stem.position.set(fx, 0.3 + h / 2, fz);
				const petal = new THREE.Mesh(new THREE.SphereGeometry(0.095, 8, 8), new THREE.MeshBasicMaterial({ color: cols[i % cols.length] }));
				petal.scale.set(1.1, 0.75, 1.1);
				petal.position.set(fx, 0.3 + h + 0.04, fz);
				group.add(stem, petal);
			}
		} else if (kind === "sushi_bar") {
			const wood = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.7 });
			const dark = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5 });
			const counter = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.68, 0.72), wood);
			counter.position.y = 0.34;
			const slab = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.08, 0.82), new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.45 }));
			slab.position.y = 0.72;
			group.add(counter, slab);
			const glass = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.28, 0.38), new THREE.MeshBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.32, depthWrite: false }));
			glass.position.set(0, 0.9, -0.06);
			group.add(glass);
			// Nigiri & maki pieces
			const riceMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.8 });
			const fishCols = [0xf97316, 0xef4444, 0xfbbf24, 0xf472b6];
			for (let i = 0; i < 4; i++) {
				const sx = -0.4 + i * 0.26;
				const rice = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.07, 0.09), riceMat);
				rice.position.set(sx, 0.8, 0.16);
				const fish = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.04, 0.1), new THREE.MeshBasicMaterial({ color: fishCols[i] }));
				fish.position.set(sx, 0.85, 0.16);
				group.add(rice, fish);
			}
			for (const sx of [-0.46, 0.46]) {
				const stool = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.16, 0.46, 10), dark);
				stool.position.set(sx, 0.23, 0.62);
				group.add(stool);
			}
		} else if (kind === "neon_sign") {
			const metal = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.6, roughness: 0.35 });
			const base = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.12, 0.4), metal);
			base.position.y = 0.06;
			group.add(base);
			for (const sx of [-0.34, 0.34]) {
				const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.38, 6), metal);
				leg.position.set(sx, 0.72, 0);
				group.add(leg);
			}
			const frame = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.56, 0.1), metal);
			frame.position.y = 1.24;
			group.add(frame);
			const nCanv = document.createElement("canvas");
			nCanv.width = 256; nCanv.height = 112;
			const nCtx = nCanv.getContext("2d");
			nCtx.fillStyle = "#090d1a";
			nCtx.fillRect(0, 0, 256, 112);
			nCtx.strokeStyle = "#22d3ee";
			nCtx.lineWidth = 8;
			nCtx.strokeRect(6, 6, 244, 100);
			nCtx.fillStyle = "#f472b6";
			nCtx.font = "bold 40px sans-serif";
			nCtx.textAlign = "center";
			nCtx.textBaseline = "middle";
			nCtx.fillText((signText || "OPEN").slice(0, 10).toUpperCase(), 128, 58);
			const nTex = new THREE.CanvasTexture(nCanv);
			if (THREE.SRGBColorSpace) nTex.colorSpace = THREE.SRGBColorSpace;
			const faceGeo = new THREE.PlaneGeometry(1.08, 0.48);
			const faceMat = new THREE.MeshBasicMaterial({ map: nTex });
			const faceFront = new THREE.Mesh(faceGeo, faceMat);
			faceFront.position.set(0, 1.24, 0.055);
			const faceBack = new THREE.Mesh(faceGeo, faceMat);
			faceBack.position.set(0, 1.24, -0.055);
			faceBack.rotation.y = Math.PI;
			group.add(faceFront, faceBack);
		} else if (kind === "giant_donut") {
			const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.52, 0.16, 14), new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.4 }));
			stand.position.y = 0.08;
			group.add(stand);
			const dough = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.26, 12, 24), new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.75 }));
			dough.position.y = 0.92;
			const glaze = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.265, 10, 24, Math.PI * 1.15), new THREE.MeshStandardMaterial({ color: 0xf472b6, roughness: 0.35 }));
			glaze.position.set(0, 0.93, 0.01);
			glaze.rotation.z = -0.25;
			group.add(dough, glaze);
			const spCols = [0xfde047, 0x38bdf8, 0x4ade80, 0xffffff, 0xc084fc];
			for (let i = 0; i < 12; i++) {
				const a = 0.1 + (i / 12) * Math.PI * 1.05;
				const sp = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.12, 0.04), new THREE.MeshBasicMaterial({ color: spCols[i % spCols.length] }));
				sp.position.set(Math.cos(a) * 0.56, 0.93 + Math.sin(a) * 0.56, 0.26);
				sp.rotation.z = a + 0.6;
				group.add(sp);
			}
		} else if (kind === "harp_stand") {
			const gold = new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.75, roughness: 0.22 });
			const base = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.38, 0.16, 12), gold);
			base.position.y = 0.08;
			const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.065, 1.56, 8), gold);
			pillar.position.set(-0.42, 0.86, 0);
			const box = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.12, 1.32, 8), gold);
			box.position.set(0.18, 0.64, 0);
			box.rotation.z = 0.42;
			const curve = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.045, 8, 16, Math.PI * 0.85), gold);
			curve.position.set(-0.08, 1.24, 0);
			curve.rotation.z = 0.35;
			group.add(base, pillar, box, curve);
			const strMat = new THREE.MeshBasicMaterial({ color: 0xfef9c3 });
			for (let i = 0; i < 6; i++) {
				const sx = -0.3 + i * 0.1;
				const sh = 1.25 - i * 0.14;
				const str = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, sh, 4), strMat);
				str.position.set(sx, 0.92 - i * 0.06, 0);
				group.add(str);
			}
		} else if (kind === "drink_cooler") {
			const blue = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.4 });
			const white = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.4 });
			const body = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.48, 0.56), blue);
			body.position.y = 0.24;
			const lid = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.1, 0.6), white);
			lid.position.set(0, 0.62, -0.22);
			lid.rotation.x = -0.9;
			const ice = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.1, 0.46), new THREE.MeshBasicMaterial({ color: 0xe0f2fe }));
			ice.position.y = 0.48;
			group.add(body, lid, ice);
			const canCols = [0xef4444, 0x22c55e, 0xfbbf24, 0xf472b6, 0xa855f7];
			for (let i = 0; i < 5; i++) {
				const can = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.18, 10), new THREE.MeshBasicMaterial({ color: canCols[i] }));
				can.position.set(-0.28 + i * 0.14, 0.58, (i % 2 ? 0.08 : -0.06));
				group.add(can);
			}
		} else if (kind === "wizard_table") {
			const wood = new THREE.MeshStandardMaterial({ color: 0x4c1d95, roughness: 0.7 });
			const top = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.08, 0.72), wood);
			top.position.y = 0.7;
			group.add(top);
			for (const [lx, lz] of [[-0.58, -0.26], [0.58, -0.26], [-0.58, 0.26], [0.58, 0.26]]) {
				const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.7, 0.08), wood);
				leg.position.set(lx, 0.35, lz);
				group.add(leg);
			}
			const orb = new THREE.Mesh(new THREE.SphereGeometry(0.18, 14, 12), new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.85 }));
			orb.position.set(0, 0.96, 0);
			const orbBase = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.14, 0.1, 10), new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.7 }));
			orbBase.position.set(0, 0.78, 0);
			group.add(orb, orbBase);
			for (const [px, col] of [[-0.42, 0xf472b6], [-0.26, 0x4ade80], [0.36, 0xc084fc]]) {
				const flask = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.085, 0.2, 8), new THREE.MeshBasicMaterial({ color: col }));
				flask.position.set(px, 0.84, 0.12);
				group.add(flask);
			}
			const book = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.07, 0.22), new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.6 }));
			book.position.set(0.38, 0.775, -0.14);
			group.add(book);
		} else if (kind === "skate_ramp") {
			const wood = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.75 });
			const deck = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.56, 0.38), new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.6 }));
			deck.position.set(0, 0.28, -0.52);
			group.add(deck);
			const slope = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.08, 1.38), wood);
			slope.position.set(0, 0.28, 0.26);
			slope.rotation.x = 0.42;
			const coping = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.52, 8), new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.75 }));
			coping.rotation.z = Math.PI / 2;
			coping.position.set(0, 0.56, -0.33);
			const stripe = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.06, 0.12), new THREE.MeshBasicMaterial({ color: 0xf472b6 }));
			stripe.position.set(0, 0.28, 0.26);
			stripe.rotation.x = 0.42;
			group.add(slope, coping, stripe);
		} else if (kind === "toy_rocket") {
			const white = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35 });
			const red = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.4 });
			const body = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 1.35, 14), white);
			body.position.y = 0.92;
			const nose = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.56, 14), red);
			nose.position.y = 1.88;
			const win = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.08, 12), new THREE.MeshBasicMaterial({ color: 0x38bdf8 }));
			win.rotation.x = Math.PI / 2;
			win.position.set(0, 1.15, 0.29);
			group.add(body, nose, win);
			for (let i = 0; i < 3; i++) {
				const a = (i / 3) * Math.PI * 2;
				const fin = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.48, 0.36), red);
				fin.position.set(Math.cos(a) * 0.34, 0.34, Math.sin(a) * 0.34);
				fin.rotation.y = -a + Math.PI / 2;
				group.add(fin);
			}
			const flame = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.38, 10), new THREE.MeshBasicMaterial({ color: 0xfbbf24 }));
			flame.rotation.x = Math.PI;
			flame.position.y = 0.14;
			group.add(flame);
		} else if (kind === "disco_ball") {
			const pool = window.spkmod3dPool;
			const frameMat = pool ? pool.lambertMat(THREE, 0x1e293b) : new THREE.MeshLambertMaterial({ color: 0x1e293b });
			const baseGeo = pool ? pool.cyl(THREE, 0.18, 0.22, 0.12, 10) : new THREE.CylinderGeometry(0.18, 0.22, 0.12, 10);
			const postGeo = pool ? pool.cyl(THREE, 0.045, 0.055, 2.6, 8) : new THREE.CylinderGeometry(0.045, 0.055, 2.6, 8);
			for (const sx of [-0.78, 0.78]) {
				const b = new THREE.Mesh(baseGeo, frameMat);
				b.position.set(sx, 0.06, 0);
				const p = new THREE.Mesh(postGeo, frameMat);
				p.position.set(sx, 1.3, 0);
				group.add(b, p);
			}
			const crossbar = new THREE.Mesh(pool ? pool.box(THREE, 1.66, 0.07, 0.07) : new THREE.BoxGeometry(1.66, 0.07, 0.07), frameMat);
			crossbar.position.y = 2.6;
			const hangRod = new THREE.Mesh(pool ? pool.cyl(THREE, 0.018, 0.018, 0.28, 6) : new THREE.CylinderGeometry(0.018, 0.018, 0.28, 6), pool ? pool.lambertMat(THREE, 0x94a3b8) : new THREE.MeshLambertMaterial({ color: 0x94a3b8 }));
			hangRod.position.y = 2.46;
			if (!window.__spkmodDiscoBallTex) {
				const cv = document.createElement("canvas");
				cv.width = 256;
				cv.height = 128;
				const cx = cv.getContext("2d");
				cx.fillStyle = "#1e293b";
				cx.fillRect(0, 0, 256, 128);
				const tiles = ["#f8fafc", "#e2e8f0", "#bae6fd", "#fbcfe8", "#fef08a", "#cbd5e1", "#ffffff"];
				const tw = 16, th = 16;
				for (let y = 0; y < 128; y += th) {
					for (let x = 0; x < 256; x += tw) {
						cx.fillStyle = tiles[(Math.floor(x / tw) * 3 + Math.floor(y / th) * 5) % tiles.length];
						cx.fillRect(x + 1, y + 1, tw - 2, th - 2);
					}
				}
				const tex = new THREE.CanvasTexture(cv);
				tex.wrapS = THREE.RepeatWrapping;
				tex.wrapT = THREE.RepeatWrapping;
				window.__spkmodDiscoBallTex = tex;
			}
			const ballMat = new THREE.MeshStandardMaterial({
				map: window.__spkmodDiscoBallTex,
				metalness: 0.85,
				roughness: 0.18,
				emissive: 0x1e293b,
				emissiveIntensity: 0.45
			});
			const ball = new THREE.Mesh(new THREE.SphereGeometry(0.42, 16, 12), ballMat);
			ball.position.y = 2.04;
			const halo = new THREE.Mesh(new THREE.RingGeometry(0.65, 1.05, 24), new THREE.MeshBasicMaterial({ color: 0xf472b6, side: THREE.DoubleSide, transparent: true, opacity: 0.38, blending: THREE.AdditiveBlending, depthWrite: false }));
			halo.rotation.x = -Math.PI / 2;
			halo.position.y = 0.04;
			const mkSpot = (col, x, z) => {
				const s = new THREE.Mesh(new THREE.CircleGeometry(0.28, 14), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.62, blending: THREE.AdditiveBlending, depthWrite: false }));
				s.rotation.x = -Math.PI / 2;
				s.position.set(x, 0.05, z);
				return s;
			};
			const spot1 = mkSpot(0x38bdf8, 0.88, 0);
			const spot2 = mkSpot(0xfde047, -0.88, 0);
			const spot3 = mkSpot(0xf472b6, 0, 0.88);
			const spot4 = mkSpot(0x4ade80, 0, -0.88);
			group.add(crossbar, hangRod, ball, halo, spot1, spot2, spot3, spot4);
			group.userData.animProp = { kind: "disco_ball", ball, spot1, spot2, spot3, spot4 };
		} else if (kind === "bubble_machine") {
			const pool = window.spkmod3dPool;
			const body = new THREE.Mesh(pool ? pool.box(THREE, 0.62, 0.56, 0.52) : new THREE.BoxGeometry(0.62, 0.56, 0.52), pool ? pool.lambertMat(THREE, 0x38bdf8) : new THREE.MeshLambertMaterial({ color: 0x38bdf8 }));
			body.position.y = 0.28;
			const nozzle = new THREE.Mesh(pool ? pool.torus(THREE, 0.18, 0.04, 8, 16) : new THREE.TorusGeometry(0.18, 0.04, 8, 16), pool ? pool.lambertMat(THREE, 0xfef08a) : new THREE.MeshLambertMaterial({ color: 0xfef08a }));
			nozzle.position.set(0, 0.55, 0.26);
			group.add(body, nozzle);
			const bubbles = [];
			const bMat = pool ? pool.basicMat(THREE, 0xe0f2fe, "t62", { transparent: true, opacity: 0.62, depthWrite: false }) : new THREE.MeshBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.62, depthWrite: false });
			const bGeo = pool ? pool.sphere(THREE, 0.1, 8, 8) : new THREE.SphereGeometry(0.1, 8, 8);
			for (let i = 0; i < 6; i++) {
				const b = new THREE.Mesh(bGeo, bMat);
				b.position.set(0, 0.6 + i * 0.28, 0.3);
				group.add(b);
				bubbles.push({ mesh: b, phase: i / 6 });
			}
			group.userData.animProp = { kind: "bubbles", bubbles, originY: 0.6 };
		} else if (kind === "trampoline_pad") {
			const pool = window.spkmod3dPool;
			const frame = new THREE.Mesh(pool ? pool.torus(THREE, 0.88, 0.07, 8, 24) : new THREE.TorusGeometry(0.88, 0.07, 8, 24), pool ? pool.lambertMat(THREE, 0xec4899) : new THREE.MeshLambertMaterial({ color: 0xec4899 }));
			frame.rotation.x = Math.PI / 2; frame.position.y = 0.28;
			const mat = new THREE.Mesh(pool ? pool.cyl(THREE, 0.84, 0.84, 0.06, 20) : new THREE.CylinderGeometry(0.84, 0.84, 0.06, 20), pool ? pool.lambertMat(THREE, 0x1e293b) : new THREE.MeshLambertMaterial({ color: 0x1e293b }));
			mat.position.y = 0.28;
			const ring = new THREE.Mesh(pool ? pool.torus(THREE, 0.42, 0.03, 6, 20) : new THREE.TorusGeometry(0.42, 0.03, 6, 20), pool ? pool.basicMat(THREE, 0x38bdf8) : new THREE.MeshBasicMaterial({ color: 0x38bdf8 }));
			ring.rotation.x = Math.PI / 2; ring.position.y = 0.32;
			group.add(frame, mat, ring);
			const legGeo = pool ? pool.cyl(THREE, 0.05, 0.05, 0.28, 6) : new THREE.CylinderGeometry(0.05, 0.05, 0.28, 6);
			const legMat = pool ? pool.lambertMat(THREE, 0x64748b) : new THREE.MeshLambertMaterial({ color: 0x64748b });
			for (let i = 0; i < 4; i++) {
				const a = (i / 4) * Math.PI * 2;
				const leg = new THREE.Mesh(legGeo, legMat);
				leg.position.set(Math.cos(a) * 0.78, 0.14, Math.sin(a) * 0.78);
				group.add(leg);
			}
			group.userData.animProp = { kind: "trampoline", mat };
		} else if (kind === "piano_grand") {
			const pool = window.spkmod3dPool;
			const darkMat = pool ? pool.lambertMat(THREE, 0x111827) : new THREE.MeshLambertMaterial({ color: 0x111827 });
			const body = new THREE.Mesh(pool ? pool.box(THREE, 1.5, 0.28, 1.3) : new THREE.BoxGeometry(1.5, 0.28, 1.3), darkMat);
			body.position.y = 0.86;
			const keys = new THREE.Mesh(pool ? pool.box(THREE, 1.25, 0.12, 0.28) : new THREE.BoxGeometry(1.25, 0.12, 0.28), pool ? pool.basicMat(THREE, 0xf8fafc) : new THREE.MeshBasicMaterial({ color: 0xf8fafc }));
			keys.position.set(0, 0.78, 0.62);
			const lid = new THREE.Mesh(pool ? pool.box(THREE, 1.48, 0.06, 1.24) : new THREE.BoxGeometry(1.48, 0.06, 1.24), pool ? pool.lambertMat(THREE, 0x1e293b) : new THREE.MeshLambertMaterial({ color: 0x1e293b }));
			lid.position.set(0, 1.24, -0.1); lid.rotation.x = -0.45;
			group.add(body, keys, lid);
			const legGeo = pool ? pool.cyl(THREE, 0.06, 0.04, 0.75, 8) : new THREE.CylinderGeometry(0.06, 0.04, 0.75, 8);
			for (const [lx, lz] of [[-0.6, 0.5], [0.6, 0.5], [0, -0.55]]) {
				const leg = new THREE.Mesh(legGeo, darkMat);
				leg.position.set(lx, 0.37, lz);
				group.add(leg);
			}
		} else if (kind === "jacuzzi_tub") {
			const pool = window.spkmod3dPool;
			const woodMat = new THREE.MeshLambertMaterial({ color: 0x92400e, side: THREE.DoubleSide });
			const rimMat = pool ? pool.lambertMat(THREE, 0xb45309) : new THREE.MeshLambertMaterial({ color: 0xb45309 });
			const hoopMat = pool ? pool.lambertMat(THREE, 0x64748b) : new THREE.MeshLambertMaterial({ color: 0x64748b });
			const wall = new THREE.Mesh(new THREE.CylinderGeometry(1.65, 1.58, 0.72, 28, 1, true), woodMat);
			wall.position.y = 0.36;
			const floorDisc = new THREE.Mesh(new THREE.CircleGeometry(1.58, 28), pool ? pool.lambertMat(THREE, 0x78350f) : new THREE.MeshLambertMaterial({ color: 0x78350f }));
			floorDisc.rotation.x = -Math.PI / 2;
			floorDisc.position.y = 0.06;
			const rim = new THREE.Mesh(new THREE.TorusGeometry(1.62, 0.12, 10, 28), rimMat);
			rim.rotation.x = Math.PI / 2;
			rim.position.y = 0.72;
			const hoop1 = new THREE.Mesh(new THREE.TorusGeometry(1.61, 0.032, 6, 28), hoopMat);
			hoop1.rotation.x = Math.PI / 2;
			hoop1.position.y = 0.22;
			const hoop2 = new THREE.Mesh(new THREE.TorusGeometry(1.64, 0.032, 6, 28), hoopMat);
			hoop2.rotation.x = Math.PI / 2;
			hoop2.position.y = 0.52;
			const step1 = new THREE.Mesh(pool ? pool.box(THREE, 0.9, 0.18, 0.36) : new THREE.BoxGeometry(0.9, 0.18, 0.36), rimMat);
			step1.position.set(0, 0.09, 1.94);
			const step2 = new THREE.Mesh(pool ? pool.box(THREE, 0.9, 0.36, 0.34) : new THREE.BoxGeometry(0.9, 0.36, 0.34), rimMat);
			step2.position.set(0, 0.18, 1.66);
			const water = new THREE.Mesh(new THREE.CircleGeometry(1.56, 28), new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.88, side: THREE.DoubleSide }));
			water.rotation.x = -Math.PI / 2;
			water.position.y = 0.64;
			const foam = new THREE.Mesh(new THREE.RingGeometry(1.05, 1.38, 28), new THREE.MeshBasicMaterial({ color: 0xf0f9ff, transparent: true, opacity: 0.55, side: THREE.DoubleSide, depthWrite: false }));
			foam.rotation.x = -Math.PI / 2;
			foam.position.y = 0.65;
			group.add(wall, floorDisc, rim, hoop1, hoop2, step1, step2, water, foam);
			const bubbles = [];
			const bMat = pool ? pool.basicMat(THREE, 0xe0f2fe, "t62", { transparent: true, opacity: 0.62, depthWrite: false }) : new THREE.MeshBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.62, depthWrite: false });
			const bGeo = pool ? pool.sphere(THREE, 0.09, 6, 6) : new THREE.SphereGeometry(0.09, 6, 6);
			for (let i = 0; i < 10; i++) {
				const b = new THREE.Mesh(bGeo, bMat);
				const a = (i / 10) * Math.PI * 2;
				const rad = 0.45 + (i % 3) * 0.35;
				b.position.set(Math.cos(a) * rad, 0.67, Math.sin(a) * rad);
				group.add(b);
				bubbles.push({ mesh: b, phase: i / 10, ox: Math.cos(a) * rad, oz: Math.sin(a) * rad });
			}
			group.userData.animProp = { kind: "bubbles", bubbles, originY: 0.66, propKind: "jacuzzi_tub" };
		} else if (kind === "plush_sofa") {
			const pool = window.spkmod3dPool;
			const seat = new THREE.Mesh(pool ? pool.box(THREE, 2.40, 0.42, 0.78) : new THREE.BoxGeometry(2.40, 0.42, 0.78), pool ? pool.lambertMat(THREE, 0xf472b6) : new THREE.MeshLambertMaterial({ color: 0xf472b6 }));
			seat.position.y = 0.28;
			const back = new THREE.Mesh(pool ? pool.box(THREE, 2.40, 0.62, 0.24) : new THREE.BoxGeometry(2.40, 0.62, 0.24), pool ? pool.lambertMat(THREE, 0xec4899) : new THREE.MeshLambertMaterial({ color: 0xec4899 }));
			back.position.set(0, 0.62, -0.28);
			const armGeo = pool ? pool.box(THREE, 0.22, 0.56, 0.8) : new THREE.BoxGeometry(0.22, 0.56, 0.8);
			const armMat = pool ? pool.lambertMat(THREE, 0xf9a8d4) : new THREE.MeshLambertMaterial({ color: 0xf9a8d4 });
			const armL = new THREE.Mesh(armGeo, armMat);
			armL.position.set(-1.14, 0.42, 0);
			const armR = new THREE.Mesh(armGeo, armMat); armR.position.set(1.14, 0.42, 0);
			group.add(seat, back, armL, armR);
			group.userData.animProp = { kind: "interactive", propKind: "plush_sofa" };
		} else if (kind === "star_projector") {
			const pool = window.spkmod3dPool;
			const base = new THREE.Mesh(pool ? pool.cyl(THREE, 0.22, 0.3, 0.34, 12) : new THREE.CylinderGeometry(0.22, 0.3, 0.34, 12), pool ? pool.lambertMat(THREE, 0x312e81) : new THREE.MeshLambertMaterial({ color: 0x312e81 }));
			base.position.y = 0.17;
			const dome = new THREE.Mesh(pool ? pool.sphere(THREE, 0.2, 12, 10) : new THREE.SphereGeometry(0.2, 12, 10), pool ? pool.basicMat(THREE, 0xfde047) : new THREE.MeshBasicMaterial({ color: 0xfde047 }));
			dome.position.y = 0.36;
			const ring = new THREE.Mesh(pool ? pool.torus(THREE, 0.95, 0.03, 6, 20) : new THREE.TorusGeometry(0.95, 0.03, 6, 20), pool ? pool.basicMat(THREE, 0xc084fc, "t75", { transparent: true, opacity: 0.75 }) : new THREE.MeshBasicMaterial({ color: 0xc084fc, transparent: true, opacity: 0.75 }));
			ring.rotation.x = Math.PI / 2; ring.position.y = 1.45;
			const sSpot1 = new THREE.Mesh(new THREE.CircleGeometry(0.32, 10), pool ? pool.basicMat(THREE, 0xfde047, "t36ds", { transparent: true, opacity: 0.36, side: THREE.DoubleSide, depthWrite: false }) : new THREE.MeshBasicMaterial({ color: 0xfde047, transparent: true, opacity: 0.36, side: THREE.DoubleSide, depthWrite: false }));
			sSpot1.rotation.x = -Math.PI / 2; sSpot1.position.set(0.7, 0.05, 0);
			const sSpot2 = new THREE.Mesh(new THREE.CircleGeometry(0.28, 10), pool ? pool.basicMat(THREE, 0x38bdf8, "t36ds", { transparent: true, opacity: 0.36, side: THREE.DoubleSide, depthWrite: false }) : new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.36, side: THREE.DoubleSide, depthWrite: false }));
			sSpot2.rotation.x = -Math.PI / 2; sSpot2.position.set(-0.7, 0.05, 0);
			group.add(base, dome, ring, sSpot1, sSpot2);
			group.userData.animProp = { kind: "star_projector", ring, sSpot1, sSpot2 };
		} else if (kind === "boba_stand") {
			const pool = window.spkmod3dPool;
			const counter = new THREE.Mesh(pool ? pool.box(THREE, 1.4, 0.82, 0.68) : new THREE.BoxGeometry(1.4, 0.82, 0.68), pool ? pool.lambertMat(THREE, 0xfde68a) : new THREE.MeshLambertMaterial({ color: 0xfde68a }));
			counter.position.y = 0.41;
			const roof = new THREE.Mesh(pool ? pool.box(THREE, 1.56, 0.16, 0.84) : new THREE.BoxGeometry(1.56, 0.16, 0.84), pool ? pool.lambertMat(THREE, 0xf472b6) : new THREE.MeshLambertMaterial({ color: 0xf472b6 }));
			roof.position.y = 1.68;
			const cup = new THREE.Mesh(pool ? pool.cyl(THREE, 0.11, 0.08, 0.24, 10) : new THREE.CylinderGeometry(0.11, 0.08, 0.24, 10), pool ? pool.basicMat(THREE, 0xfef3c7) : new THREE.MeshBasicMaterial({ color: 0xfef3c7 }));
			cup.position.set(0, 0.94, 0);
			const straw = new THREE.Mesh(pool ? pool.cyl(THREE, 0.02, 0.02, 0.2, 6) : new THREE.CylinderGeometry(0.02, 0.02, 0.2, 6), pool ? pool.basicMat(THREE, 0xec4899) : new THREE.MeshBasicMaterial({ color: 0xec4899 }));
			straw.position.set(0, 1.1, 0);
			group.add(counter, roof, cup, straw);
			const poleGeo = pool ? pool.cyl(THREE, 0.04, 0.04, 1.64, 6) : new THREE.CylinderGeometry(0.04, 0.04, 1.64, 6);
			const poleMat = pool ? pool.lambertMat(THREE, 0x78350f) : new THREE.MeshLambertMaterial({ color: 0x78350f });
			for (const lx of [-0.62, 0.62]) {
				const pole = new THREE.Mesh(poleGeo, poleMat);
				pole.position.set(lx, 0.82, 0);
				group.add(pole);
			}
			group.userData.animProp = { kind: "interactive", propKind: "boba_stand" };
		}
		if (PROP_INTERACT_DEFS[kind]) {
			if (group.userData.animProp) {
				if (!group.userData.animProp.propKind) group.userData.animProp.propKind = kind;
			} else {
				group.userData.animProp = { kind: "interactive", propKind: kind };
			}
		}
		return group;
	}

	const _sitDef = { key: "propInteractSit", fallback: "🪑 Sit / Relax [F]", dist: 1.5, run: () => window.spkmodPlaySyncedEmote?.("sit") };
	const _musicDef = { key: "propInteractPlayMusic", fallback: "🎹 Play Music [F]", dist: 1.85, run: () => window.spkmodToggleMusicJamModal?.() };
	const _drinkDef = { key: "propInteractDrink", fallback: "☕ Grab Drink [F]", dist: 1.65, run: () => { window.spkmodSetHeldToy?.("boba"); window.spkmodSendSticker?.("☕"); window.spkmodPlayUiTone?.([523, 659], 0.08, 0.05); } };
	const _mkTreat = (emoji) => ({ key: "propInteractTreat", fallback: "🍜 Enjoy Treat [F]", dist: 1.65, run: () => { window.spkmodSendSticker?.(emoji); window.spkmodPlayUiTone?.([587, 784], 0.08, 0.05); } });
	const _gameDef = { key: "propInteractGame", fallback: "🎮 Play Game [F]", dist: 1.65, run: () => { window.spkmodPlayUiTone?.([440, 554, 659, 880], 0.06, 0.05); window.spkmodPlaySyncedEmote?.("cheer"); window.spkmodSendSticker?.("🎮"); } };
	const _FW_STYLES = ["saturn", "phoenix", "heart_ring", "butterfly", "galaxy", "crown", "confetti", "dragon_spiral"];
	const PROP_INTERACT_DEFS = {
		chair: _sitDef,
		bench: _sitDef,
		moon_chair: _sitDef,
		swing: _sitDef,
		kotatsu: _sitDef,
		picnic: _sitDef,
		picnic_blanket: _sitDef,
		plush_pile: _sitDef,
		plush_sofa: _sitDef,
		jacuzzi_tub: { key: "propInteractRelax", fallback: "🛁 Relax [F]", dist: 2.05, run: () => window.spkmodPlaySyncedEmote?.("sit") },
		hot_spring: { key: "propInteractRelax", fallback: "🛁 Relax [F]", dist: 1.85, run: () => window.spkmodPlaySyncedEmote?.("sit") },
		piano: _musicDef,
		piano_grand: _musicDef,
		harp_stand: _musicDef,
		jukebox: {
			key: "propInteractJukebox",
			fallback: "🎵 Open Jukebox [F]",
			dist: 1.75,
			run: () => {
				if (typeof window.spkmodToggleJukeboxModal === "function") window.spkmodToggleJukeboxModal();
				else document.getElementById("spkmod-jukebox-btn")?.click();
			}
		},
		dj_booth: { key: "propInteractDj", fallback: "🎧 DJ Vibe [F]", dist: 1.85, run: () => { window.spkmodPlaySyncedEmote?.("wota"); window.spkmodSendSticker?.("🎵"); window.spkmodPlayUiTone?.([261, 329, 392, 523], 0.07, 0.05); } },
		disco_ball: { key: "propInteractDisco", fallback: "🪩 Disco Dance [F]", dist: 1.85, run: () => { window.spkmodPlaySyncedEmote?.("wota"); window.spkmodPlayUiTone?.([392, 493, 587, 784], 0.07, 0.05); } },
		boba_stand: { key: "propInteractBoba", fallback: "🧋 Grab Boba [F]", dist: 1.65, run: () => window.spkmodSetHeldToy?.("boba") },
		coffee_cart: _drinkDef,
		vending: _drinkDef,
		drink_cooler: _drinkDef,
		ramen_stand: _mkTreat("🍜"),
		sushi_bar: _mkTreat("🍣"),
		ice_cream_cart: _mkTreat("🍦"),
		cake: _mkTreat("🍰"),
		giant_donut: _mkTreat("🍩"),
		campfire_pot: _mkTreat("🍲"),
		fireworks_crate: {
			key: "propInteractFirework",
			fallback: "🎆 Launch Firework [F]",
			dist: 1.75,
			run: (g) => {
				const st = _FW_STYLES[Math.floor(Math.random() * _FW_STYLES.length)];
				window.spkmodSocialHub?.spawnFireworkBurst?.({ x: g.position.x, y: g.position.y + 0.6, z: g.position.z }, st);
				window.spkmodPlayUiTone?.([330, 523, 784], 0.08, 0.05);
			}
		},
		toy_rocket: {
			key: "propInteractRocket",
			fallback: "🚀 Launch Rocket [F]",
			dist: 1.75,
			run: (g) => {
				window.spkmodSocialHub?.spawnFireworkBurst?.({ x: g.position.x, y: g.position.y + 1.2, z: g.position.z }, "phoenix");
				window.spkmodSendSticker?.("🚀");
				window.spkmodPlayUiTone?.([220, 330, 494, 659, 988], 0.07, 0.05);
			}
		},
		shrine_bell: {
			key: "propInteractShrine",
			fallback: "🔔 Ring Bell & Wish [F]",
			dist: 1.75,
			run: () => {
				window.spkmodPlayUiTone?.([880, 1175, 1319], 0.14, 0.06);
				window.spkmodPlaySyncedEmote?.("bow");
				window.spkmodSendSticker?.("✨");
			}
		},
		fountain: {
			key: "propInteractFountain",
			fallback: "🪙 Toss Wish Coin [F]",
			dist: 1.85,
			run: () => {
				window.spkmodPlayUiTone?.([1047, 1319], 0.11, 0.05);
				window.spkmodSendSticker?.("✨");
				showPropInfoToast(typeof tCustom === "function" ? tCustom("propInteractToastWish", "✨ You tossed a coin and made a wish!") : "✨ You tossed a coin and made a wish!");
			}
		},
		gacha_machine: {
			key: "propInteractGacha",
			fallback: "🎰 Pull Gacha [F]",
			dist: 1.65,
			run: () => {
				const r = Math.random();
				const res = r < 0.45 ? "★" : r < 0.78 ? "★★" : r < 0.94 ? "★★★" : "🌟 SSR!";
				window.spkmodPlayUiTone?.(r >= 0.94 ? [523, 659, 784, 1047] : [440, 587], 0.09, 0.06);
				if (r >= 0.94) window.spkmodSendSticker?.("⭐");
				const tpl = typeof tCustom === "function" ? tCustom("propInteractToastGacha", "🎰 Gacha Pull: {result}") : "🎰 Gacha Pull: {result}";
				showPropInfoToast(String(tpl).replace("{result}", res));
			}
		},
		treasure_chest: {
			key: "propInteractChest",
			fallback: "💎 Open Chest [F]",
			dist: 1.75,
			run: () => {
				window.spkmodPlayUiTone?.([523, 659, 784, 1047], 0.09, 0.06);
				window.spkmodSendSticker?.("💎");
				window.spkmodPlaySyncedEmote?.("cheer");
			}
		},
		photo_booth: { key: "propInteractPhoto", fallback: "📸 Open Photo Mode [F]", dist: 1.75, run: () => window.spkmodTogglePhotoWeatherModal?.() },
		arcade: _gameDef,
		gaming_desk: _gameDef,
		telescope: { key: "propInteractTelescope", fallback: "🔭 Stargaze [F]", dist: 1.65, run: () => { window.spkmodPlayUiTone?.([659, 880, 1175], 0.1, 0.05); window.spkmodSendSticker?.("⭐"); } },
		campfire: { key: "propInteractCampfire", fallback: "🔥 Warm Up [F]", dist: 1.75, run: () => { window.spkmodPlaySyncedEmote?.("sit"); window.spkmodSendSticker?.("🔥"); } },
		wizard_table: { key: "propInteractMagic", fallback: "🔮 Cast Spell [F]", dist: 1.75, run: () => { window.spkmodSetHeldToy?.("wand"); window.spkmodSendSticker?.("✨"); window.spkmodPlayUiTone?.([523, 698, 880, 1175], 0.08, 0.05); } }
	};

	let propAnimRaf = 0;
	function collectAnimatedProps() {
		const out = [];
		for (const p of activeProps) {
			if (p?.group?.userData?.animProp && p.group.parent) out.push(p.group);
		}
		for (const list of remoteProps.values()) {
			if (!Array.isArray(list)) continue;
			for (const g of list) {
				if (g?.userData?.animProp && g.parent) out.push(g);
			}
		}
		return out;
	}
	let propInteractPill = null;
	let activePropInteractAction = null;
	let trampBounceActive = false;
	let trampBounceT0 = 0;
	let trampBaseY = null;
	let hammockNap = null;
	function setHammockFace(av, key) {
		if (!av) return;
		try {
			if (typeof setAvatarFacialExpression === "function") {
				setAvatarFacialExpression(av, key);
				return;
			}
			const fe = av.faceExpression;
			if (!fe) return;
			if (key) {
				if (typeof fe.beginOverride === "function") fe.beginOverride();
				if (typeof fe.setOverrideExpression === "function") fe.setOverrideExpression(key);
			} else if (typeof fe.endOverride === "function") {
				fe.endOverride();
			}
		} catch (_) {}
	}

	function exitHammockNap() {
		if (!hammockNap) return;
		const gsH = typeof gameState !== "undefined" ? gameState : window.gameState;
		const av = gsH?.localAvatar?.root;
		if (av) {
			try {
				av.position.y = hammockNap.baseY;
				av.rotation.order = hammockNap.baseOrder || "XYZ";
				av.rotation.set(hammockNap.baseRx, hammockNap.baseRy, hammockNap.baseRz);
			} catch (_) {}
		}
		setHammockFace(gsH?.localAvatar, hammockNap.restoreFace || null);
		if (Array.isArray(hammockNap.zSprites)) {
			for (const zs of hammockNap.zSprites) {
				try {
					if (zs.sprite.parent) zs.sprite.parent.remove(zs.sprite);
					zs.sprite.material?.dispose?.();
				} catch (_) {}
			}
		}
		hammockNap = null;
	}
	function spawnHammockZSprite(THREE, scene, pos) {
		if (!THREE || !scene || !pos) return null;
		if (!window.__spkmodHammockZTex) {
			const cv = document.createElement("canvas");
			cv.width = 64; cv.height = 64;
			const cx = cv.getContext("2d");
			cx.font = "900 44px system-ui,sans-serif";
			cx.textAlign = "center";
			cx.textBaseline = "middle";
			cx.fillStyle = "#93c5fd";
			cx.strokeStyle = "#0f172a";
			cx.lineWidth = 5;
			cx.strokeText("Z", 32, 34);
			cx.fillText("Z", 32, 34);
			window.__spkmodHammockZTex = new THREE.CanvasTexture(cv);
		}
		const mat = new THREE.SpriteMaterial({ map: window.__spkmodHammockZTex, transparent: true, opacity: 0.95, depthWrite: false });
		const sp = new THREE.Sprite(mat);
		sp.scale.set(0.32, 0.32, 1);
		sp.position.set(pos.x + (Math.random() - 0.5) * 0.25, pos.y + 1.25, pos.z + (Math.random() - 0.5) * 0.2);
		scene.add(sp);
		return { sprite: sp, born: performance.now(), baseY: sp.position.y, baseX: sp.position.x };
	}
	let propPreviewMode = lsGet("spkmod-prop-preview", "true") !== "false";
	let activePropPreview = null;
	let propPreviewPill = null;
	function ensurePropPreviewPill() {
		if (propPreviewPill) return propPreviewPill;
		propPreviewPill = document.createElement("div");
		propPreviewPill.id = "spkmod-prop-preview-pill";
		propPreviewPill.style.cssText = "position:fixed;bottom:148px;left:50%;transform:translateX(-50%);z-index:2147483645;display:none;align-items:center;gap:6px;background:rgba(15,23,42,0.96);border:1.5px solid #38bdf8;color:#e0f2fe;border-radius:999px;padding:6px 12px;font-size:11.5px;font-weight:800;box-shadow:0 8px 22px rgba(0,0,0,0.75);white-space:nowrap;";
		const mkBtn = (txt, bg, fn) => {
			const b = document.createElement("button");
			b.type = "button"; b.textContent = txt;
			b.style.cssText = `background:${bg};border:1px solid rgba(255,255,255,0.28);color:#fff;border-radius:999px;padding:3px 9px;font-size:11px;font-weight:800;cursor:pointer;`;
			b.onclick = (e) => { e.stopPropagation(); fn(); };
			return b;
		};
		const hint = document.createElement("span");
		hint.dataset.role = "hint";
		hint.style.cssText = "color:#bae6fd;font-size:10.5px;";
		hint.textContent = typeof tCustom === "function" ? tCustom("propPreviewHint", "Q/E Rotate · Enter Place · Esc Cancel") : "Q/E Rotate · Enter Place · Esc Cancel";
		const rotL = mkBtn("⟲ Q", "#1e293b", () => { if (activePropPreview) activePropPreview.yaw -= Math.PI / 8; });
		const rotR = mkBtn("⟳ E", "#1e293b", () => { if (activePropPreview) activePropPreview.yaw += Math.PI / 8; });
		const okBtn = mkBtn(typeof tCustom === "function" ? tCustom("propPreviewPlace", "✓ Place") : "✓ Place", "#059669", () => confirmPropPreview());
		okBtn.dataset.role = "place";
		const cancelBtn = mkBtn(typeof tCustom === "function" ? tCustom("propPreviewCancel", "✕ Cancel") : "✕ Cancel", "#991b1b", () => cancelPropPreview());
		cancelBtn.dataset.role = "cancel";
		propPreviewPill.append(hint, rotL, rotR, okBtn, cancelBtn);
		document.body.appendChild(propPreviewPill);
		return propPreviewPill;
	}
	function cancelPropPreview() {
		if (activePropPreview?.group) {
			disposePropGroup(activePropPreview.group);
		}
		activePropPreview = null;
		if (propPreviewPill) propPreviewPill.style.display = "none";
	}
	function confirmPropPreview() {
		if (!activePropPreview) return;
		const { kind, sign, yaw, group } = activePropPreview;
		const pos = group?.position ? { x: group.position.x, y: group.position.y, z: group.position.z } : null;
		cancelPropPreview();
		spawnProp(kind, sign, yaw, pos);
	}
	function startPropPreview(kind, signText = "") {
		if (window.spkmodPropsSystemEnabled === false) return;
		const gs = typeof gameState !== "undefined" ? gameState : window.gameState;
		const THREE = (typeof spkmodGetThreeIfReady === "function" ? spkmodGetThreeIfReady() : null) || window.THREE;
		if (!gs?.scene || !gs?.playerContainer || !THREE) return;
		cancelPropPreview();
		const group = buildPropGroup(THREE, kind, signText);
		group.name = "spkmod_prop_preview";
		group.traverse(o => {
			if (!o || !o.isMesh) return;
			const toGhost = (m) => {
				if (!m || typeof m.clone !== "function") return m;
				const gm = m.clone();
				gm.transparent = true;
				gm.opacity = 0.52;
				gm.depthWrite = false;
				if (gm.color && typeof gm.color.lerp === "function") gm.color.lerp(new THREE.Color(0x38bdf8), 0.35);
				return gm;
			};
			o.material = Array.isArray(o.material) ? o.material.map(toGhost) : toGhost(o.material);
		});
		const yaw = (gs.playerContainer.rotation?.y || 0) + Math.PI;
		const p = gs.playerContainer.position;
		const dist = 1.8;
		group.position.set(p.x + Math.sin(gs.playerContainer.rotation?.y || 0) * dist, p.y, p.z + Math.cos(gs.playerContainer.rotation?.y || 0) * dist);
		group.rotation.y = yaw;
		gs.scene.add(group);
		activePropPreview = { kind, sign: signText, yaw, group };
		const pill = ensurePropPreviewPill();
		const h = pill.querySelector("[data-role='hint']"); if (h) h.textContent = typeof tCustom === "function" ? tCustom("propPreviewHint", "Q/E Rotate · Enter Place · Esc Cancel") : "Q/E Rotate · Enter Place · Esc Cancel";
		const pl = pill.querySelector("[data-role='place']"); if (pl) pl.textContent = typeof tCustom === "function" ? tCustom("propPreviewPlace", "✓ Place") : "✓ Place";
		const cn = pill.querySelector("[data-role='cancel']"); if (cn) cn.textContent = typeof tCustom === "function" ? tCustom("propPreviewCancel", "✕ Cancel") : "✕ Cancel";
		pill.style.display = "inline-flex";
		ensurePropAnimLoop();
	}
	window.addEventListener("keydown", (e) => {
		if (!activePropPreview) return;
		const tag = (e.target && e.target.tagName) ? e.target.tagName.toLowerCase() : "";
		if (tag === "input" || tag === "textarea" || tag === "select" || e.target?.isContentEditable) return;
		const k = (e.key || "").toLowerCase();
		if (k === "q") {
			e.preventDefault(); e.stopPropagation();
			activePropPreview.yaw -= Math.PI / 8;
		} else if (k === "e") {
			e.preventDefault(); e.stopPropagation();
			activePropPreview.yaw += Math.PI / 8;
		} else if (k === "enter") {
			e.preventDefault(); e.stopPropagation();
			confirmPropPreview();
		} else if (k === "escape") {
			e.preventDefault(); e.stopPropagation();
			cancelPropPreview();
		}
	}, true);

	function ensurePropInteractPill() {
		if (propInteractPill) return propInteractPill;
		propInteractPill = document.createElement("button");
		propInteractPill.id = "spkmod-prop-interact-pill";
		propInteractPill.type = "button";
		propInteractPill.style.cssText = "position:fixed;bottom:118px;left:50%;transform:translateX(-50%);z-index:2147483630;display:none;align-items:center;gap:6px;background:rgba(15,23,42,0.94);border:1.5px solid #34d399;color:#ecfdf5;border-radius:999px;padding:6px 14px;font-size:12px;font-weight:800;cursor:pointer;box-shadow:0 8px 22px rgba(0,0,0,0.65);";
		propInteractPill.onclick = (e) => {
			e.stopPropagation();
			if (typeof activePropInteractAction === "function") activePropInteractAction();
		};
		document.body.appendChild(propInteractPill);
		return propInteractPill;
	}
	window.addEventListener("keydown", (e) => {
		if (!activePropInteractAction || e.repeat) return;
		const k = (e.key || "").toLowerCase();
		if (k !== "f") return;
		const tag = (e.target && e.target.tagName) ? e.target.tagName.toLowerCase() : "";
		if (tag === "input" || tag === "textarea" || tag === "select" || e.target?.isContentEditable) return;
		activePropInteractAction();
	});

	function stepPropAnims(now) {
		if (typeof document !== "undefined" && document.hidden) {
			propAnimRaf = 0;
			return;
		}
		const animated = collectAnimatedProps();
		const gs = typeof gameState !== "undefined" ? gameState : window.gameState;
		const myPos = gs?.playerContainer?.position;
		const avRoot = gs?.localAvatar?.root;
		if (animated.length === 0 && !trampBounceActive && !hammockNap && !activePropPreview) {
			if (propInteractPill) propInteractPill.style.display = "none";
			activePropInteractAction = null;
			propAnimRaf = 0;
			return;
		}
		if (activePropPreview?.group && myPos) {
			const pyawPlayer = gs?.playerContainer?.rotation?.y || 0;
			const pDist = 1.8;
			activePropPreview.group.position.set(
				myPos.x + Math.sin(pyawPlayer) * pDist,
				myPos.y,
				myPos.z + Math.cos(pyawPlayer) * pDist
			);
			activePropPreview.group.rotation.y = activePropPreview.yaw;
		}
		const t = now * 0.001;
		const boost = !!window.spkmodIsPerfThrottled?.();
		if (boost && myPos) {
			for (const list of remoteProps.values()) {
				if (!Array.isArray(list)) continue;
				for (const rg of list) {
					if (rg && rg.position) rg.visible = Math.hypot(myPos.x - rg.position.x, myPos.z - rg.position.z) <= 22;
				}
			}
		} else {
			for (const list of remoteProps.values()) {
				if (!Array.isArray(list)) continue;
				for (const rg of list) { if (rg && !rg.visible) rg.visible = true; }
			}
		}
		let promptText = "";
		let promptAction = null;
		let bestPromptDist = Infinity;
		let onTrampoline = false;
		for (const g of animated) {
			const ap = g.userData.animProp;
			const dist = (myPos && g.position) ? Math.hypot(myPos.x - g.position.x, myPos.z - g.position.z) : Infinity;
			if (boost && dist > 18) continue;
			if (ap.kind === "disco_ball") {
				ap.ball.rotation.y = t * 1.4;
				ap.ball.rotation.x = Math.sin(t * 0.7) * 0.08;
				ap.spot1.position.set(Math.cos(t * 1.8) * 0.88, 0.05, Math.sin(t * 1.8) * 0.88);
				ap.spot2.position.set(-Math.cos(t * 1.8) * 0.88, 0.05, -Math.sin(t * 1.8) * 0.88);
				if (ap.spot3) ap.spot3.position.set(-Math.sin(t * 1.8) * 0.88, 0.05, Math.cos(t * 1.8) * 0.88);
				if (ap.spot4) ap.spot4.position.set(Math.sin(t * 1.8) * 0.88, 0.05, -Math.cos(t * 1.8) * 0.88);
			} else if (ap.kind === "bubbles") {
				for (const b of ap.bubbles) {
					const ph = (t * 0.55 + b.phase) % 1;
					b.mesh.position.y = ap.originY + ph * 1.35;
					b.mesh.position.x = (b.ox || 0) + Math.sin(t * 3 + b.phase * 6) * 0.14;
					if (b.oz !== undefined) b.mesh.position.z = b.oz + Math.cos(t * 2.5 + b.phase * 6) * 0.1;
					b.mesh.scale.setScalar(0.65 + ph * 0.65);
				}
			} else if (ap.kind === "star_projector") {
				ap.ring.rotation.z = t * 0.9;
				ap.ring.position.y = 1.45 + Math.sin(t * 1.8) * 0.12;
				if (ap.sSpot1 && ap.sSpot2) {
					ap.sSpot1.position.set(Math.cos(t * 1.4) * 0.82, 0.05, Math.sin(t * 1.4) * 0.82);
					ap.sSpot2.position.set(-Math.cos(t * 1.4) * 0.82, 0.05, -Math.sin(t * 1.4) * 0.82);
				}
			} else if (ap.kind === "trampoline" && myPos && g.position) {
				if (dist < 1.05 && avRoot) {
					onTrampoline = true;
					ap.mat.position.y = 0.28 + Math.sin(t * 12) * 0.04;
					if (!trampBounceActive) {
						trampBounceActive = true;
						trampBounceT0 = now;
						if (trampBaseY === null) trampBaseY = avRoot.position.y;
					}
				} else {
					ap.mat.position.y = 0.28;
				}
			}
			if (ap.propKind === "hammock" && dist < 1.85 && dist < bestPromptDist) {
				bestPromptDist = dist;
				promptText = typeof tCustom === "function" ? tCustom("propInteractHammock", "🌴 Nap in Hammock [F]") : "🌴 Nap in Hammock [F]";
				promptAction = () => {
					if (hammockNap && hammockNap.group === g) {
						exitHammockNap();
						return;
					}
					exitHammockNap();
					const gsH = typeof gameState !== "undefined" ? gameState : window.gameState;
					const avH = gsH?.localAvatar?.root;
					const pcH = gsH?.playerContainer?.position;
					if (!avH) return;
					const hy = g.rotation?.y || 0;
					const tx = g.position.x + Math.cos(hy) * 0.62;
					const tz = g.position.z - Math.sin(hy) * 0.62;
					if (pcH) {
						pcH.x = tx;
						pcH.z = tz;
					}
					const lockedFace = (typeof lunLockedFacialExpression !== "undefined" && lunLockedFacialExpression && lunLockedFacialExpression !== "none") ? lunLockedFacialExpression : null;
					hammockNap = {
						group: g,
						baseY: avH.position.y,
						baseRx: avH.rotation.x,
						baseRy: avH.rotation.y,
						baseRz: avH.rotation.z,
						baseOrder: avH.rotation.order,
						restoreFace: lockedFace,
						startPos: { x: tx, z: tz },
						zSprites: [],
						nextZ: performance.now() + 250
					};
					avH.rotation.order = "YXZ";
					avH.position.y = hammockNap.baseY + 0.98;
					avH.rotation.y = (hy + Math.PI / 2) - (gsH?.playerContainer?.rotation?.y || 0);
					avH.rotation.x = -Math.PI / 2;
					avH.rotation.z = 0;
					setHammockFace(gsH?.localAvatar, "closed_lash_smile");
					ensurePropAnimLoop();
				};
			} else if (ap.propKind && PROP_INTERACT_DEFS[ap.propKind]) {
				const def = PROP_INTERACT_DEFS[ap.propKind];
				const maxDist = def.dist || 1.65;
				if (dist < maxDist && dist < bestPromptDist) {
					bestPromptDist = dist;
					promptText = typeof tCustom === "function" ? tCustom(def.key, def.fallback) : def.fallback;
					promptAction = () => def.run(g);
				}
			}
		}
		if (hammockNap && avRoot) {
			if (!hammockNap.group?.parent || (myPos && Math.hypot(myPos.x - hammockNap.startPos.x, myPos.z - hammockNap.startPos.z) > 0.35)) {
				exitHammockNap();
			} else {
				const hy = hammockNap.group.rotation?.y || 0;
				avRoot.rotation.order = "YXZ";
				avRoot.position.y = hammockNap.baseY + 0.98 + Math.sin(t * 1.4) * 0.02;
				avRoot.rotation.y = (hy + Math.PI / 2) - (gs?.playerContainer?.rotation?.y || 0);
				avRoot.rotation.x = -Math.PI / 2;
				avRoot.rotation.z = Math.sin(t * 1.4) * 0.06;
				setHammockFace(gs?.localAvatar, "closed_lash_smile");
				if (now >= hammockNap.nextZ) {
					hammockNap.nextZ = now + 1400;
					const T3 = (typeof spkmodGetThreeIfReady === "function" ? spkmodGetThreeIfReady() : null) || window.THREE;
					const zs = spawnHammockZSprite(T3, gs?.scene, hammockNap.group.position);
					if (zs) hammockNap.zSprites.push(zs);
				}
				for (let zi = hammockNap.zSprites.length - 1; zi >= 0; zi--) {
					const zs = hammockNap.zSprites[zi];
					const zp = (now - zs.born) / 2200;
					if (zp >= 1) {
						try {
							if (zs.sprite.parent) zs.sprite.parent.remove(zs.sprite);
							zs.sprite.material?.dispose?.();
						} catch (_) {}
						hammockNap.zSprites.splice(zi, 1);
					} else {
						zs.sprite.position.y = zs.baseY + zp * 0.95;
						zs.sprite.position.x = zs.baseX + Math.sin(zp * Math.PI * 2) * 0.12;
						zs.sprite.material.opacity = 1 - zp;
					}
				}
			}
		}
		if (trampBounceActive && avRoot) {
			const bt = (now - trampBounceT0) / 1250;
			if (bt >= 1) {
				if (onTrampoline) {
					trampBounceT0 = now;
				} else {
					if (trampBaseY !== null) avRoot.position.y = trampBaseY;
					trampBaseY = null;
					trampBounceActive = false;
				}
			} else if (trampBaseY !== null) {
				avRoot.position.y = trampBaseY + Math.pow(Math.sin(bt * Math.PI), 0.78) * 2.85;
			}
		}
		if (promptText && promptAction) {
			const pill = ensurePropInteractPill();
			pill.textContent = promptText;
			pill.style.display = "inline-flex";
			activePropInteractAction = promptAction;
		} else {
			if (propInteractPill) propInteractPill.style.display = "none";
			activePropInteractAction = null;
		}
		propAnimRaf = requestAnimationFrame(stepPropAnims);
	}
	function ensurePropAnimLoop() {
		if (propAnimRaf || (typeof document !== "undefined" && document.hidden)) return;
		if (collectAnimatedProps().length > 0 || activePropPreview || hammockNap || trampBounceActive) propAnimRaf = requestAnimationFrame(stepPropAnims);
	}

	function showPropInfoToast(msg) {
		const t = document.createElement("div");
		t.textContent = msg;
		t.style.cssText = "position:fixed;bottom:140px;left:50%;transform:translateX(-50%);z-index:2147483646;background:rgba(15,23,42,0.95);border:1.5px solid #34d399;border-radius:999px;padding:6px 14px;color:#ecfdf5;font-size:12px;font-weight:800;pointer-events:none;box-shadow:0 6px 20px rgba(0,0,0,0.6);";
		document.body.appendChild(t);
		setTimeout(() => { t.style.opacity = "0"; t.style.transition = "opacity 0.4s"; }, 2200);
		setTimeout(() => t.remove(), 2650);
	}

	function showPropWarnToast(msg) {
		const t = document.createElement("div");
		t.textContent = "⚠️ " + msg;
		t.style.cssText = "position:fixed;bottom:140px;left:50%;transform:translateX(-50%);z-index:2147483646;background:rgba(127,29,29,0.95);border:1.5px solid #ef4444;border-radius:999px;padding:6px 14px;color:#fff;font-size:12px;font-weight:800;pointer-events:none;box-shadow:0 6px 20px rgba(0,0,0,0.6);";
		document.body.appendChild(t);
		setTimeout(() => { t.style.opacity = "0"; t.style.transition = "opacity 0.4s"; }, 1800);
		setTimeout(() => t.remove(), 2250);
	}

	function spawnProp(kind, signText = "", yawOverride = null, posOverride = null) {
		if (window.spkmodPropsSystemEnabled === false) return;
		const reqLvl = getPropUnlockLevel(kind);
		if (reqLvl > getMyPropLevel()) {
			showPropWarnToast(`🔒 Unlock at Lv.${reqLvl}`);
			return;
		}
		const gs = typeof gameState !== "undefined" ? gameState : window.gameState;
		const THREE = (typeof spkmodGetThreeIfReady === "function" ? spkmodGetThreeIfReady() : null) || window.THREE;
		if (!gs?.scene || !gs?.playerContainer || !THREE) return;
		const p = gs.playerContainer.position;
		const yaw = gs.playerContainer.rotation?.y || 0;
		const dist = kind === "tent" ? 2.6 : ((kind === "sakura" || kind === "stage" || kind === "fountain" || kind === "torii" || kind === "parasol") ? 2.0 : 1.55);
		const px = posOverride ? Math.round(posOverride.x * 100) / 100 : Math.round((p.x + Math.sin(yaw) * dist) * 100) / 100;
		const py = posOverride ? Math.round(posOverride.y * 100) / 100 : Math.round(p.y * 100) / 100;
		const pz = posOverride ? Math.round(posOverride.z * 100) / 100 : Math.round((p.z + Math.cos(yaw) * dist) * 100) / 100;
		const MIN_PROP_DIST = 1.8;
		for (const other of activeProps) {
			if (Math.hypot(px - other.x, pz - other.z) < MIN_PROP_DIST) {
				showPropWarnToast(tPr("profPropTooClose"));
				return;
			}
		}
		for (const list of remoteProps.values()) {
			for (const rg of list) {
				if (rg && rg.position && Math.hypot(px - rg.position.x, pz - rg.position.z) < MIN_PROP_DIST) {
					showPropWarnToast(tPr("profPropTooClose"));
					return;
				}
			}
		}
		if (activeProps.length >= MAX_PROPS) {
			disposePropGroup(activeProps.shift().group);
		}
		const group = buildPropGroup(THREE, kind, signText);
		const pyaw = yawOverride !== null ? Math.round(yawOverride * 100) / 100 : Math.round((yaw + Math.PI) * 100) / 100;
		group.position.set(px, py, pz);
		group.rotation.y = pyaw;
		gs.scene.add(group);
		activeProps.push({ group, kind, x: px, y: py, z: pz, yaw: pyaw, sign: String(signText || "").slice(0, 16), placedAt: Date.now() });
		ensurePropAnimLoop();
		activePropZone = gs.zoneId;
		lastPropKeepaliveAt = Date.now();
		broadcastMyProps();
		unlockAchievement("builder");
		if (activeProps.length >= MAX_PROPS) unlockAchievement("camp_master");
		if (typeof renderPropsModal === "function" && propsModal && !propsModal.classList.contains("hidden")) renderPropsModal();
	}

	setInterval(() => {
		if (document.hidden) return;
		const gs = typeof gameState !== "undefined" ? gameState : window.gameState;
		if (gs && activePropZone !== null && gs.zoneId !== activePropZone) {
			clearProp();
			clearAllRemoteProps();
		}
		const now = Date.now();
		const myPos = gs?.playerContainer?.position;
		let localExpired = false;
		let anyLocalKeptAlive = false;
		for (let i = activeProps.length - 1; i >= 0; i--) {
			const p = activeProps[i];
			if (p && myPos && Math.hypot(myPos.x - p.x, myPos.z - p.z) <= PROP_NEARBY_DIST) {
				p.placedAt = now;
				anyLocalKeptAlive = true;
			} else if (p && p.placedAt && now - p.placedAt >= PROP_TTL_MS) {
				disposePropGroup(p.group);
				activeProps.splice(i, 1);
				localExpired = true;
			}
		}
		if (localExpired) {
			lastPropKeepaliveAt = now;
			broadcastMyProps();
			if (typeof renderPropsModal === "function" && propsModal && !propsModal.classList.contains("hidden")) renderPropsModal();
		} else if (anyLocalKeptAlive && activeProps.length > 0 && now - lastPropKeepaliveAt >= PROP_KEEPALIVE_MS) {
			lastPropKeepaliveAt = now;
			broadcastMyProps();
		}
		const rps = gs?.remotePlayers?.remotePlayers;
		const rpEntries = rps instanceof Map ? [...rps.entries()] : (rps && typeof rps === "object" ? Object.entries(rps) : []);
		for (const [k, ts] of [...remotePropTimes.entries()]) {
			if (now - ts < PROP_TTL_MS) continue;
			const kStr = String(k);
			const kLower = kStr.toLowerCase();
			let ownerNearby = false;
			if (rpEntries.length > 0) {
				const list = remoteProps.get(k);
				if (list && list.length > 0) {
					for (const [rk, rp] of rpEntries) {
						if (!rp) continue;
						const match =
							String(rk) === kStr ||
							String(rp?.playerId ?? rp?.id ?? "") === kStr ||
							String(rp?.username || rp?.name || "").toLowerCase() === kLower;
						if (!match) continue;
						const rpPos = rp?.container?.position || rp?.mesh?.position || rp?.position;
						if (rpPos && list.some(g => g?.position && Math.hypot(rpPos.x - g.position.x, rpPos.z - g.position.z) <= PROP_NEARBY_DIST)) {
							ownerNearby = true;
						}
						break;
					}
				}
			}
			if (ownerNearby) {
				remotePropTimes.set(k, now);
			} else {
				clearRemotePropsFor(k);
			}
		}
	}, 2000);

	// --- Tabbed Modal UI ---
	const modal = document.createElement("div");
	modal.id = "spkmod-profile-modal";
	modal.className = "hidden";
	modal.style.cssText = "position:fixed;top:18%;left:50%;width:350px;max-width:95vw;color:#f8fafc;background:rgba(28,20,30,0.96);border:2px solid #fbbf24;border-radius:12px;padding:10px 12px;box-sizing:border-box;box-shadow:0 12px 32px rgba(0,0,0,0.75);display:flex;flex-direction:column;gap:8px;user-select:none;";
	modal.addEventListener("wheel", e => e.stopPropagation(), { passive: true });

	const head = document.createElement("div");
	head.style.cssText = "display:flex;align-items:center;justify-content:space-between;cursor:move;";
	const titleEl = document.createElement("span");
	titleEl.style.cssText = "font-weight:800;font-size:13px;color:#fde68a;";
	titleEl.textContent = "🏆 " + tPr("profTitle");
	const closeBtn = document.createElement("button");
	closeBtn.type = "button";
	closeBtn.textContent = "✕";
	closeBtn.style.cssText = "background:#2e2432;border:1px solid #594156;color:#fff;border-radius:6px;padding:2px 7px;cursor:pointer;font-size:11px;";
	closeBtn.onclick = () => toggleModal(false);
	head.append(titleEl, closeBtn);

	let activeTab = "card";
	const tabsRow = document.createElement("div");
	tabsRow.style.cssText = "display:flex;gap:5px;";
	const tabBtns = {};
	for (const [id, key] of [["card", "profTabCard"], ["outfits", "profTabOutfits"], ["ach", "profTabAch"]]) {
		const b = document.createElement("button");
		b.type = "button";
		b.textContent = tPr(key);
		b.style.cssText = "flex:1;background:#2e2432;border:1px solid #594156;color:#e2e8f0;border-radius:7px;padding:5px;font-size:11px;font-weight:700;cursor:pointer;";
		b.onclick = () => { activeTab = id; renderActiveTab(); };
		tabBtns[id] = b;
		tabsRow.appendChild(b);
	}

	const body = document.createElement("div");
	body.style.cssText = "display:flex;flex-direction:column;gap:8px;max-height:320px;overflow-y:auto;";

	function renderActiveTab() {
		for (const [id, b] of Object.entries(tabBtns)) {
			b.style.background = id === activeTab ? "#92400e" : "#2e2432";
			b.style.borderColor = id === activeTab ? "#fbbf24" : "#594156";
		}
		body.innerHTML = "";
		const gs = typeof gameState !== "undefined" ? gameState : window.gameState;
		const pName = (gs && gs.myPlayerName) ? String(gs.myPlayerName) : (lsGet("spkmod-last-player-name", "Player"));
		const pLv = (gs && gs.myStat && gs.myStat.level) ? gs.myStat.level : 1;

		if (activeTab === "card") {
			const th = CARD_THEMES[selectedTheme] || CARD_THEMES.darknet;
			const tc = TITLE_COLORS[titleColor] || TITLE_COLORS.pink;
			const card = document.createElement("div");
			card.style.cssText = `background:${th.bg};border:1.5px solid ${th.border};border-radius:10px;padding:10px;display:flex;flex-direction:column;gap:7px;`;
			const top = document.createElement("div");
			top.style.cssText = "display:flex;align-items:center;gap:10px;";
			const myAv = typeof window.spkmodGetMyAvatarEmoji === "function" ? window.spkmodGetMyAvatarEmoji() : null;
			if (myAv && myAv.code) selectedAvatar = myAv.code;
			const av = document.createElement("div");
			av.title = tPr("profAvatarLabel");
			av.style.cssText = `width:44px;height:44px;border-radius:50%;overflow:hidden;border:2px solid ${th.border};background:#1e1620;display:flex;align-items:center;justify-content:center;font-size:20px;flex-shrink:0;cursor:pointer;transition:transform 0.12s,box-shadow 0.12s;`;
			av.onmouseenter = () => { av.style.transform = "scale(1.06)"; av.style.boxShadow = `0 0 0 2px ${th.border}`; };
			av.onmouseleave = () => { av.style.transform = ""; av.style.boxShadow = ""; };
			av.onclick = () => {
				if (typeof window.spkmodOpenAvatarPicker === "function") {
					window.spkmodOpenAvatarPicker();
					unlockAchievement("stylist");
				}
			};
			av.innerHTML = typeof renderSpkmodInlineEmojis === "function"
				? renderSpkmodInlineEmojis(selectedAvatar, "width:100%;height:100%;object-fit:cover;display:block;")
				: "👾";
			const meta = document.createElement("div");
			const titleTextStyle = getTitleTextCss(tc);
			const dispSelTitle = selectedTitle ? localizeTitle(selectedTitle) : "";
			meta.innerHTML = `<div style="font-weight:900;font-size:14px;color:${th.name};">${String(pName).replace(/[<>&]/g, "")} <span style="font-size:11px;color:#fde68a;">Lv.${pLv}</span></div><div style="font-size:11px;${titleTextStyle}">${dispSelTitle ? ("« " + renderTitleRichHtml(dispSelTitle) + " »") : "SpeakiMod+ Player"}</div>`;
			top.append(av, meta);

			const titleRow = document.createElement("label");
			titleRow.style.cssText = "display:flex;align-items:center;gap:6px;font-size:11px;color:#cbd5e1;";
			titleRow.textContent = tPr("profTitleLabel") + ":";
			const tSel = document.createElement("select");
			tSel.style.cssText = "flex:1;background:#1f1622;color:#fff;border:1px solid #594156;border-radius:6px;padding:3px 6px;font-size:11px;";
			const noneOpt = document.createElement("option");
			noneOpt.value = ""; noneOpt.textContent = "—";
			tSel.appendChild(noneOpt);
			for (const st of getSpecialTitles(pName)) {
				const o = document.createElement("option");
				o.value = st.value || st.title;
				o.textContent = `${st.icon ? st.icon + " " : ""}${localizeTitle(st.title)}`;
				tSel.appendChild(o);
			}
			for (const a of ACHIEVEMENTS) {
				if (!unlocked.has(a.id)) continue;
				const o = document.createElement("option");
				o.value = a.title; o.textContent = `${a.icon} ${localizeTitle(a.title)}`;
				tSel.appendChild(o);
			}
			tSel.value = selectedTitle;
			tSel.onchange = () => {
				selectedTitle = tSel.value;
				lsSet("spkmod-profile-title", selectedTitle);
				scheduleCloudProfileSave(true);
				syncOverheadTitles();
				broadcastMyTitle();
				renderActiveTab();
			};
			titleRow.appendChild(tSel);

			const styleGrid = document.createElement("div");
			styleGrid.style.cssText = "display:grid;grid-template-columns:1fr 1fr;gap:6px;";

			const themeWrap = document.createElement("label");
			themeWrap.style.cssText = "display:flex;flex-direction:column;gap:2px;font-size:10px;color:#cbd5e1;";
			themeWrap.textContent = tPr("profThemeLabel");
			const themeSel = document.createElement("select");
			themeSel.style.cssText = "background:#1f1622;color:#fff;border:1px solid #594156;border-radius:6px;padding:3px 5px;font-size:10.5px;";
			for (const [tk, tv] of Object.entries(CARD_THEMES)) {
				const o = document.createElement("option");
				o.value = tk; o.textContent = tPr("theme_" + tk) || tv.label;
				themeSel.appendChild(o);
			}
			themeSel.value = selectedTheme;
			themeSel.onchange = () => {
				selectedTheme = themeSel.value;
				lsSet("spkmod-profile-theme", selectedTheme);
				scheduleCloudProfileSave(true);
				unlockAchievement("stylist");
				renderActiveTab();
			};
			themeWrap.appendChild(themeSel);

			const tColorWrap = document.createElement("label");
			tColorWrap.style.cssText = "display:flex;flex-direction:column;gap:2px;font-size:10px;color:#cbd5e1;";
			tColorWrap.textContent = tPr("profTitleColorLabel");
			const tColorSel = document.createElement("select");
			tColorSel.style.cssText = "background:#1f1622;color:#fff;border:1px solid #594156;border-radius:6px;padding:3px 5px;font-size:10.5px;";
			for (const [ck, cv] of Object.entries(TITLE_COLORS)) {
				const o = document.createElement("option");
				o.value = ck; o.textContent = tPr("tcol_" + ck) || cv.label;
				tColorSel.appendChild(o);
			}
			tColorSel.value = titleColor;
			tColorSel.onchange = () => {
				titleColor = tColorSel.value;
				lsSet("spkmod-profile-tcolor", titleColor);
				scheduleCloudProfileSave(true);
				unlockAchievement("stylist");
				syncOverheadTitles();
				broadcastMyTitle();
				renderActiveTab();
			};
			tColorWrap.appendChild(tColorSel);
			styleGrid.append(themeWrap, tColorWrap);

			const ohRow = document.createElement("label");
			ohRow.style.cssText = "display:flex;align-items:center;gap:6px;font-size:10.5px;color:#e2e8f0;cursor:pointer;";
			const ohChk = document.createElement("input");
			ohChk.type = "checkbox";
			ohChk.checked = showOverheadTitle;
			ohChk.onchange = () => {
				showOverheadTitle = !!ohChk.checked;
				lsSet("spkmod-profile-show-title", showOverheadTitle ? "true" : "false");
				scheduleCloudProfileSave(true);
				syncOverheadTitles();
				broadcastMyTitle();
			};
			const ohLbl = document.createElement("span");
			ohLbl.textContent = tPr("profShowOverhead");
			ohRow.append(ohChk, ohLbl);

			const bioInput = document.createElement("textarea");
			bioInput.rows = 2;
			bioInput.maxLength = 120;
			bioInput.value = bioText;
			bioInput.placeholder = tPr("profBioPlaceholder");
			bioInput.style.cssText = "width:100%;box-sizing:border-box;background:#1f1622;border:1px solid #594156;border-radius:6px;color:#fff;padding:6px;font-size:11px;resize:none;outline:none;";
			bioInput.oninput = () => {
				bioText = bioInput.value;
				lsSet("spkmod-profile-bio", bioText);
				scheduleCloudProfileSave(true);
				if (bioText.trim().length > 0) unlockAchievement("bio_writer");
				if (bioBroadcastTimer) clearTimeout(bioBroadcastTimer);
				bioBroadcastTimer = setTimeout(broadcastMyProfile, 1200);
			};
			bioInput.onkeydown = e => e.stopPropagation();

			card.append(top, titleRow, styleGrid, ohRow, bioInput);
			if (String(pName || "").trim().toLowerCase() === "glas") {
				const mgrBtn = document.createElement("button");
				mgrBtn.type = "button";
				mgrBtn.textContent = (typeof tCustom === "function") ? tCustom("titleMgrBtn", "👑 Manage Special Titles") : "👑 Manage Special Titles";
				mgrBtn.style.cssText = "width:100%;margin-top:4px;background:linear-gradient(90deg,#6d28d9,#be185d);border:1px solid #e879f9;color:#fff;border-radius:8px;padding:5px 8px;font-size:11px;font-weight:800;cursor:pointer;";
				mgrBtn.onclick = () => openTitleManagerModal();
				card.appendChild(mgrBtn);
			}
			body.appendChild(card);

			if (remoteTitles.size > 0) {
				const myNameL = String(pName || "").trim().toLowerCase();
				const myPid = String((typeof gameState !== "undefined" ? gameState : window.gameState)?.myPlayerId || "").trim();
				const dedup = new Map();
				for (const prof of remoteTitles.values()) {
					if (!prof) continue;
					const uL = String(prof.username || "").trim().toLowerCase();
					const pId = String(prof.playerId || "").trim();
					if ((myPid && pId && pId === myPid) || (myNameL && uL && uL === myNameL)) continue;
					const dk = uL || pId;
					if (dk) dedup.set(dk, prof);
				}
				const nearbyList = [...dedup.values()];
				if (nearbyList.length > 0) {
					const nbWrap = document.createElement("div");
					nbWrap.style.cssText = "display:flex;flex-direction:column;gap:4px;";
					const nbLbl = document.createElement("div");
					nbLbl.style.cssText = "font-size:10px;font-weight:700;color:#cbd5e1;";
					nbLbl.textContent = "👥 " + tPr("profNearbyCards");
					const nbRow = document.createElement("div");
					nbRow.style.cssText = "display:flex;flex-wrap:wrap;gap:4px;";
					for (const prof of nearbyList) {
						const pill = document.createElement("button");
						pill.type = "button";
						pill.textContent = prof.username || "Player";
						pill.style.cssText = "background:#2e2432;border:1px solid #f494d4;color:#fbcfe8;border-radius:999px;padding:2px 8px;font-size:10px;font-weight:700;cursor:pointer;";
						pill.onclick = () => openInspectCard(prof);
						nbRow.appendChild(pill);
					}
					nbWrap.append(nbLbl, nbRow);
					body.appendChild(nbWrap);
				}
			}
		} else if (activeTab === "outfits") {
			for (let i = 0; i < 5; i++) {
				const slot = outfitPresets[i];
				const row = document.createElement("div");
				row.style.cssText = "display:flex;align-items:center;gap:6px;padding:7px 8px;border-radius:8px;background:rgba(255,255,255,0.05);border:1px solid #594156;";
				const info = document.createElement("div");
				info.style.cssText = "flex:1;min-width:0;";
				const summary = slot
					? [slot.skinId && "👕", slot.vehicleId && "🛹", slot.petId && "🐾", slot.auraTier && "✨", slot.title && `«${slot.title}»`].filter(Boolean).join(" ") || tPr("profEmpty")
					: tPr("profEmpty");
				info.innerHTML = `<div style="font-weight:800;font-size:11.5px;color:#fde68a;">${tPr("profSlot")} ${i + 1}</div><div style="font-size:10px;color:#cbd5e1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${summary}</div>`;
				const saveBtn = document.createElement("button");
				saveBtn.type = "button"; saveBtn.textContent = tPr("profSave");
				saveBtn.style.cssText = "background:#0369a1;border:1px solid #38bdf8;color:#fff;border-radius:6px;padding:4px 8px;font-size:10.5px;font-weight:700;cursor:pointer;";
				saveBtn.onclick = () => {
					outfitPresets[i] = {
						skinId: window.spkmodSkinSettings?.equippedId || "",
						vehicleId: window.spkmodVehicleSettings?.equippedId || "",
						petId: window.spkmodPetSettings?.equippedId || "",
						auraTier: (typeof spkmodAuraState !== "undefined" && spkmodAuraState?.tier) ? spkmodAuraState.tier : 0,
						title: selectedTitle,
						titleColor
					};
					lsSet("spkmod-outfit-presets", JSON.stringify(outfitPresets));
					scheduleCloudProfileSave(true);
					unlockAchievement("wardrobe");
					renderActiveTab();
				};
				const applyBtn = document.createElement("button");
				applyBtn.type = "button"; applyBtn.textContent = tPr("profApply");
				applyBtn.disabled = !slot;
				applyBtn.style.cssText = `background:${slot ? "#059669" : "#334155"};border:1px solid ${slot ? "#34d399" : "#475569"};color:#fff;border-radius:6px;padding:4px 8px;font-size:10.5px;font-weight:700;cursor:${slot ? "pointer" : "default"};opacity:${slot ? "1" : "0.55"};`;
				applyBtn.onclick = () => {
					if (!slot) return;
					if (typeof spkmodEquipLocalSkin === "function") void spkmodEquipLocalSkin(slot.skinId || "");
					if (typeof spkmodEquipLocalVehicle === "function") void spkmodEquipLocalVehicle(slot.vehicleId || "");
					if (typeof spkmodEquipLocalPet === "function") void spkmodEquipLocalPet(slot.petId || "");
					if (typeof spkmodEquipAura === "function") void spkmodEquipAura(slot.auraTier || 0);
					selectedTitle = slot.title || "";
					titleColor = TITLE_COLORS[slot.titleColor] ? slot.titleColor : "pink";
					lsSet("spkmod-profile-title", selectedTitle);
					lsSet("spkmod-profile-tcolor", titleColor);
					scheduleCloudProfileSave(true);
					syncOverheadTitles();
					broadcastMyProfile();
				};
				row.append(info, saveBtn, applyBtn);
				body.appendChild(row);
			}
		} else {
			ensureStandingQuestsLoaded();
			const pct = Math.round((unlocked.size / ACHIEVEMENTS.length) * 100);
			const prog = document.createElement("div");
			prog.style.cssText = "display:flex;flex-direction:column;gap:3px;padding:2px 2px 4px;";
			prog.innerHTML = `<div style="display:flex;justify-content:space-between;font-size:10.5px;font-weight:700;color:#fde68a;"><span>${unlocked.size} / ${ACHIEVEMENTS.length} · ⚔️ ${getEnemyKillCount()}</span><span>${pct}%</span></div><div style="height:6px;border-radius:999px;background:#1f1622;overflow:hidden;border:1px solid #594156;"><div style="width:${pct}%;height:100%;background:linear-gradient(90deg,#f59e0b,#f472b6);transition:width 0.3s;"></div></div>`;
			body.appendChild(prog);
			if (window.spkmodEasterEggs?.getCounts) {
				const ec = window.spkmodEasterEggs.getCounts();
				const ePct = Math.round((ec.total / 100) * 100);
				const eggCard = document.createElement("div");
				eggCard.style.cssText = "display:flex;flex-direction:column;gap:3px;padding:6px 8px;border-radius:8px;background:rgba(251,191,36,0.09);border:1px solid rgba(251,191,36,0.45);";
				const tWT = (typeof tCustom === "function") ? tCustom("eggTownWT", "World Tree") : "World Tree";
				const tMT = (typeof tCustom === "function") ? tCustom("eggTownMT", "Monatium") : "Monatium";
				const tWB = (typeof tCustom === "function") ? tCustom("eggTownWB", "Beastfolk") : "Beastfolk";
				const tGV = (typeof tCustom === "function") ? tCustom("eggTownGV", "Ghostfolk") : "Ghostfolk";
				const lbl = (typeof tCustom === "function") ? tCustom("eggProgressLabel", "🥚 Easter Eggs: {n}/{total}").replace("{n}", String(ec.total)).replace("{total}", "100") : `🥚 Easter Eggs: ${ec.total}/100`;
				eggCard.innerHTML = `<div style="display:flex;justify-content:space-between;font-size:10.5px;font-weight:800;color:#fef08a;"><span>${lbl}</span><span>${ePct}%</span></div><div style="height:5px;border-radius:999px;background:#1f1622;overflow:hidden;border:1px solid rgba(251,191,36,0.35);"><div style="width:${ePct}%;height:100%;background:linear-gradient(90deg,#fbbf24,#f472b6,#38bdf8);transition:width 0.3s;"></div></div><div style="font-size:9.5px;color:#e2e8f0;display:flex;flex-wrap:wrap;gap:6px;margin-top:1px;"><span>🌳 ${tWT}: ${ec.wt}/25</span><span>🏙️ ${tMT}: ${ec.mt}/25</span><span>🦊 ${tWB}: ${ec.wb}/25</span><span>👻 ${tGV}: ${ec.gv}/25</span></div>`;
				body.appendChild(eggCard);
			}
			if (typeof window.__spkmodAchFilter !== "string") window.__spkmodAchFilter = "all";
			const fRow = document.createElement("div");
			fRow.style.cssText = "display:flex;gap:4px;";
			for (const [fid, flbl] of [["all", tPr("profAchAll")], ["done", tPr("profAchDone")], ["todo", tPr("profAchLocked")]]) {
				const fb = document.createElement("button");
				fb.type = "button"; fb.textContent = flbl;
				const act = window.__spkmodAchFilter === fid;
				fb.style.cssText = `flex:1;background:${act ? "#92400e" : "#2e2432"};border:1px solid ${act ? "#fbbf24" : "#594156"};color:#fff;border-radius:6px;padding:3px;font-size:10px;font-weight:700;cursor:pointer;`;
				fb.onclick = () => { window.__spkmodAchFilter = fid; renderActiveTab(); };
				fRow.appendChild(fb);
			}
			body.appendChild(fRow);
			for (const a of ACHIEVEMENTS) {
				const done = unlocked.has(a.id);
				if (window.__spkmodAchFilter === "done" && !done) continue;
				if (window.__spkmodAchFilter === "todo" && done) continue;
				const aName = (typeof tCustom === "function") ? tCustom("ach_" + a.id + "_name", a.name) : a.name;
				const aDesc = (typeof tCustom === "function") ? tCustom("ach_" + a.id + "_desc", a.desc) : a.desc;
				const row = document.createElement("div");
				row.style.cssText = `display:flex;align-items:center;gap:8px;padding:6px 8px;border-radius:8px;background:${done ? "rgba(251,191,36,0.16)" : "rgba(255,255,255,0.04)"};border:1px solid ${done ? "#fbbf24" : "#3f3342"};opacity:${done ? "1" : "0.65"};`;
				const iconSp = document.createElement("span");
				iconSp.style.fontSize = "18px";
				iconSp.textContent = a.icon;
				const textWrap = document.createElement("div");
				textWrap.style.flex = "1";
				const nameDiv = document.createElement("div");
				nameDiv.style.cssText = `font-weight:700;font-size:11.5px;color:${done ? "#fde68a" : "#e2e8f0"};`;
				nameDiv.textContent = aName;
				const descDiv = document.createElement("div");
				descDiv.style.cssText = "font-size:10px;color:#cbd5e1;";
				descDiv.textContent = aDesc;
				textWrap.append(nameDiv, descDiv);
				const stateSp = document.createElement("span");
				stateSp.style.fontSize = "12px";
				stateSp.textContent = done ? "✅" : "🔒";
				row.append(iconSp, textWrap, stateSp);
				body.appendChild(row);
			}
		}
	}

	modal.append(head, tabsRow, body);
	document.body.appendChild(modal);

	// --- Standalone Placeable 3D Props Modal ---
	const propsModal = document.createElement("div");
	propsModal.id = "spkmod-props-modal";
	propsModal.className = "hidden";
	propsModal.style.cssText = "position:fixed;top:16%;left:50%;width:min(540px,calc(100vw - 24px));height:460px;min-width:320px;min-height:280px;max-width:94vw;max-height:86vh;resize:both;overflow:hidden;z-index:2147483600;color:#f8fafc;background:rgba(20,28,28,0.96);border:2px solid #34d399;border-radius:12px;padding:10px 12px;box-sizing:border-box;box-shadow:0 12px 32px rgba(0,0,0,0.75);display:flex;flex-direction:column;gap:7px;user-select:none;";
	propsModal.addEventListener("wheel", e => e.stopPropagation(), { passive: true });
	const pHead = document.createElement("div");
	pHead.style.cssText = "display:flex;align-items:center;justify-content:space-between;cursor:move;";
	const pTitleEl = document.createElement("span");
	pTitleEl.style.cssText = "font-weight:800;font-size:13px;color:#a7f3d0;";
	pTitleEl.textContent = "🏕️ " + tPr("profPropsTitle");
	const pCloseBtn = document.createElement("button");
	pCloseBtn.type = "button"; pCloseBtn.textContent = "✕";
	pCloseBtn.style.cssText = "background:#1f3232;border:1px solid #3f6b60;color:#fff;border-radius:6px;padding:2px 7px;cursor:pointer;font-size:11px;";
	pCloseBtn.onclick = () => togglePropsModal(false);
	pHead.append(pTitleEl, pCloseBtn);
	const pBody = document.createElement("div");
	pBody.style.cssText = "flex:1;min-height:0;display:flex;flex-direction:column;gap:7px;";
	propsModal.append(pHead, pBody);
	document.body.appendChild(propsModal);
	let lastSignText = "";

	const favProps = new Set((() => {
		try {
			const arr = JSON.parse(lsGet("spkmod-prop-favorites", "[]"));
			return Array.isArray(arr) ? arr : [];
		} catch (_) { return []; }
	})());
	const saveFavProps = () => {
		lsSet("spkmod-prop-favorites", JSON.stringify([...favProps]));
		scheduleCloudProfileSave(true);
	};
	let propSearchQuery = "";
	let propFavOnly = false;

	function renderPropsModal() {
		pBody.innerHTML = "";
		const countRow = document.createElement("div");
		countRow.style.cssText = "display:flex;justify-content:space-between;align-items:center;font-size:10.5px;font-weight:700;color:#fde68a;";
		const PROP_I18N_FB = {
			en: {
				profPropsUnlocked: "Unlocked: {0}/{1}",
				profPropsHypeTitle: "Keep leveling up to unlock more!",
				profPropsHypeDesc: "{0} more 3D props await up to Lv.100! Reach Lv.{1} for your next unlock.",
				profPropsHintPreviewOn: "💡 Click a prop to preview • Use ↺/↻ or Q/E to rotate • Click ✓ Place (or Enter) to drop • Esc to cancel",
				profPropsHintPreviewOff: "💡 Click any unlocked prop to drop it immediately in front of you."
			},
			ko: {
				profPropsUnlocked: "해금: {0}/{1}",
				profPropsHypeTitle: "레벨을 올려 더 많은 소품을 해금하세요!",
				profPropsHypeDesc: "Lv.100까지 {0}개의 3D 소품이 기다립니다! 다음 해금: Lv.{1}",
				profPropsHintPreviewOn: "💡 소품 클릭으로 미리보기 • ↺/↻ 또는 Q/E로 회전 • ✓ 배치(Enter)로 놓기 • Esc 취소",
				profPropsHintPreviewOff: "💡 해금된 소품을 클릭하면 바로 앞에 배치됩니다."
			},
			ja: {
				profPropsUnlocked: "解放: {0}/{1}",
				profPropsHypeTitle: "レベルを上げてさらに解放しよう！",
				profPropsHypeDesc: "Lv.100までに{0}個の3Dプロップが待っています！次の解放: Lv.{1}",
				profPropsHintPreviewOn: "💡 クリックでプレビュー • ↺/↻・Q/Eで回転 • ✓配置(Enter)で設置 • Escキャンセル",
				profPropsHintPreviewOff: "💡 解放済みプロップをクリックすると目の前に即設置します。"
			},
			"zh-TW": {
				profPropsUnlocked: "已解鎖：{0}/{1}",
				profPropsHypeTitle: "繼續升級以解鎖更多擺設！",
				profPropsHypeDesc: "到 Lv.100 還有 {0} 個 3D 擺設等著你！下次解鎖：Lv.{1}",
				profPropsHintPreviewOn: "💡 點擊擺設預覽 • 用 ↺/↻ 或 Q/E 旋轉 • 點 ✓ 放置(Enter) • Esc 取消",
				profPropsHintPreviewOff: "💡 點擊任何已解鎖的擺設即可立即放置在面前。"
			},
			"zh-CN": {
				profPropsUnlocked: "已解锁：{0}/{1}",
				profPropsHypeTitle: "继续升级以解锁更多摆设！",
				profPropsHypeDesc: "到 Lv.100 还有 {0} 个 3D 摆设等着你！下次解锁：Lv.{1}",
				profPropsHintPreviewOn: "💡 点击摆设预览 • 用 ↺/↻ 或 Q/E 旋转 • 点 ✓ 放置(Enter) • Esc 取消",
				profPropsHintPreviewOff: "💡 点击任何已解锁的摆设即可立即放置在面前。"
			},
			"es-419": {
				profPropsUnlocked: "Desbloqueados: {0}/{1}",
				profPropsHypeTitle: "¡Sigue subiendo de nivel para desbloquear más!",
				profPropsHypeDesc: "¡Te esperan {0} objetos 3D más hasta Nv.100! Próximo desbloqueo: Nv.{1}.",
				profPropsHintPreviewOn: "💡 Haz clic para previsualizar • ↺/↻ o Q/E para rotar • ✓ Colocar (Enter) • Esc cancelar",
				profPropsHintPreviewOff: "💡 Haz clic en cualquier objeto desbloqueado para colocarlo frente a ti."
			}
		};
		const tPropFmt = (key, fallback, ...args) => {
			const lang = (typeof spkmodLang !== "undefined" && spkmodLang) || (typeof currentLanguage !== "undefined" && currentLanguage) || "en";
			const fb = (PROP_I18N_FB[lang] && PROP_I18N_FB[lang][key]) || (PROP_I18N_FB.en && PROP_I18N_FB.en[key]) || fallback;
			let str = fb;
			try {
				if (typeof tCustom === "function") {
					const r = tCustom(key, fb);
					if (r && r !== key) str = r;
				}
			} catch (_) {}
			args.forEach((a, i) => { str = str.replace(new RegExp(`\\{${i}\\}`, "g"), String(a)); });
			return str;
		};
		const cntSpan = document.createElement("span");
		cntSpan.textContent = `🏕️ ${activeProps.length} / ${MAX_PROPS}`;
		const unlockedCntSpan = document.createElement("span");
		unlockedCntSpan.style.cssText = "color:#7dd3fc;font-size:10.5px;font-weight:800;";
		const syncLbl = document.createElement("label");
		syncLbl.style.cssText = "display:flex;align-items:center;gap:4px;font-size:10px;color:#cbd5e1;cursor:pointer;";
		const syncChk = document.createElement("input");
		syncChk.type = "checkbox"; syncChk.checked = showOthersProps;
		syncChk.onchange = () => {
			showOthersProps = !!syncChk.checked;
			lsSet("spkmod-props-sync", showOthersProps ? "true" : "false");
			if (!showOthersProps) clearAllRemoteProps();
		};
		const syncTxt = document.createElement("span");
		syncTxt.textContent = tPr("profPropsSync");
		syncLbl.append(syncChk, syncTxt);
		const previewToggleBtn = document.createElement("button");
		previewToggleBtn.type = "button";
		const placeHintEl = document.createElement("div");
		placeHintEl.style.cssText = "font-size:10px;color:#93c5fd;background:rgba(12,74,110,0.32);border:1px solid rgba(56,189,248,0.28);border-radius:6px;padding:4px 7px;line-height:1.3;";
		const syncPreviewBtn = () => {
			previewToggleBtn.textContent = propPreviewMode
				? (typeof tCustom === "function" ? tCustom("propPreviewToggleOn", "👻 Preview: ON") : "👻 Preview: ON")
				: (typeof tCustom === "function" ? tCustom("propPreviewToggleOff", "👻 Preview: OFF") : "👻 Preview: OFF");
			previewToggleBtn.style.cssText = propPreviewMode
				? "background:#0c4a6e;border:1px solid #38bdf8;color:#e0f2fe;border-radius:6px;padding:2px 7px;font-size:10px;font-weight:800;cursor:pointer;"
				: "background:#1e293b;border:1px solid #475569;color:#94a3b8;border-radius:6px;padding:2px 7px;font-size:10px;font-weight:700;cursor:pointer;";
			placeHintEl.textContent = propPreviewMode
				? tPropFmt("profPropsHintPreviewOn", "💡 Click a prop to preview • Use ↺/↻ or Q/E to rotate • Click ✓ Place (or Enter) to drop • Esc to cancel")
				: tPropFmt("profPropsHintPreviewOff", "💡 Click any unlocked prop to drop it immediately in front of you.");
		};
		syncPreviewBtn();
		previewToggleBtn.onclick = () => {
			propPreviewMode = !propPreviewMode;
			lsSet("spkmod-prop-preview", propPreviewMode ? "true" : "false");
			if (!propPreviewMode) cancelPropPreview();
			syncPreviewBtn();
		};
		countRow.append(cntSpan, unlockedCntSpan, previewToggleBtn, syncLbl);
		const signInput = document.createElement("input");
		signInput.type = "text"; signInput.maxLength = 16; signInput.value = lastSignText;
		signInput.placeholder = tPr("profSignPlaceholder");
		signInput.style.cssText = "width:100%;box-sizing:border-box;background:#132020;border:1px solid #3f6b60;border-radius:6px;color:#fff;padding:5px 8px;font-size:11px;outline:none;";
		signInput.onkeydown = e => e.stopPropagation();
		signInput.oninput = () => { lastSignText = signInput.value; };

		const filterRow = document.createElement("div");
		filterRow.style.cssText = "display:flex;gap:5px;align-items:center;";
		const searchInput = document.createElement("input");
		searchInput.type = "text";
		searchInput.value = propSearchQuery;
		searchInput.placeholder = tPr("profPropsSearch");
		searchInput.style.cssText = "flex:1;min-width:0;box-sizing:border-box;background:#0f172a;border:1px solid #334155;border-radius:6px;color:#fff;padding:5px 8px;font-size:11px;outline:none;";
		searchInput.onkeydown = e => e.stopPropagation();
		const favFilterBtn = document.createElement("button");
		favFilterBtn.type = "button";
		const updateFavFilterBtn = () => {
			favFilterBtn.textContent = (propFavOnly ? "★ " : "☆ ") + favProps.size;
			favFilterBtn.style.cssText = propFavOnly
				? "background:#422006;border:1px solid #fbbf24;color:#fde047;border-radius:6px;padding:4px 8px;font-size:11px;font-weight:800;cursor:pointer;flex-shrink:0;"
				: "background:#1e293b;border:1px solid #475569;color:#cbd5e1;border-radius:6px;padding:4px 8px;font-size:11px;font-weight:700;cursor:pointer;flex-shrink:0;";
		};
		updateFavFilterBtn();
		filterRow.append(searchInput, favFilterBtn);

		const grid = document.createElement("div");
		grid.style.cssText = "flex:1;min-height:0;overflow-y:auto;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));align-content:start;gap:5px;padding-right:2px;";
		const PROP_FALLBACK_LABELS = {
			disco_ball: "🪩 Disco Ball",
			bubble_machine: "🫧 Bubble Machine",
			trampoline_pad: "🤸 Trampoline",
			piano_grand: "🎹 Grand Piano",
			jacuzzi_tub: "🛁 Jacuzzi Tub",
			plush_sofa: "🛋️ Plush Sofa",
			star_projector: "🌠 Star Projector",
			boba_stand: "🧋 Boba Stand"
		};
		const propLabel = (id) => {
			if (HIDE_SEEK_GLB_PROPS[id]) return HIDE_SEEK_GLB_PROPS[id].label;
			const tr = tPr("prop_" + id);
			return (tr && tr !== "prop_" + id) ? tr : (PROP_FALLBACK_LABELS[id] || id);
		};
		const PROP_IDS = ["campfire", "chair", "picnic", "sign", "tent", "sakura", "lantern", "bench", "arcade", "stage", "snowman", "cake", "fountain", "torii", "vending", "parasol", "crystal", "mailbox", "piano", "balloon", "kotatsu", "neon_heart", "telescope", "plush_pile", "ramen_stand", "swing", "xmas_tree", "gift_pile", "dj_booth", "bookshelf", "hammock", "street_lamp", "hot_spring", "gacha_machine", "coffee_cart", "photo_booth", "cherry_arch", "cat_tree", "fireworks_crate", "moon_chair", "ice_cream_cart", "shrine_bell", "gaming_desk", "campfire_pot", "jukebox", "bamboo_grove", "ferris_mini", "treasure_chest", "picnic_blanket", "neon_arch", "mini_castle", "flower_bed", "sushi_bar", "neon_sign", "giant_donut", "harp_stand", "drink_cooler", "wizard_table", "skate_ramp", "toy_rocket", "disco_ball", "bubble_machine", "trampoline_pad", "piano_grand", "jacuzzi_tub", "plush_sofa", "star_projector", "boba_stand", ...HIDE_SEEK_PROP_IDS];

		const renderGrid = () => {
			grid.innerHTML = "";
			const myLvl = getMyPropLevel();
			const unlockedTotal = PROP_IDS.filter(id => getPropUnlockLevel(id) <= myLvl).length;
			const lockedList = PROP_IDS.filter(id => getPropUnlockLevel(id) > myLvl);
			unlockedCntSpan.textContent = "🔓 " + tPropFmt("profPropsUnlocked", "Unlocked: {0}/{1}", unlockedTotal, PROP_IDS.length);

			const q = propSearchQuery.trim().toLowerCase();
			// Only show unlocked props in the grid!
			const filtered = PROP_IDS.filter(id => {
				if (getPropUnlockLevel(id) > myLvl) return false;
				if (propFavOnly && !favProps.has(id)) return false;
				if (!q) return true;
				const label = String(propLabel(id) || "").toLowerCase();
				return label.includes(q) || id.replace(/_/g, " ").includes(q);
			});
			filtered.sort((a, b) => {
				const favDiff = (favProps.has(b) ? 1 : 0) - (favProps.has(a) ? 1 : 0);
				if (favDiff !== 0) return favDiff;
				return getPropUnlockLevel(a) - getPropUnlockLevel(b);
			});
			if (filtered.length === 0) {
				const empty = document.createElement("div");
				empty.style.cssText = "grid-column:1/-1;color:#94a3b8;font-size:11px;text-align:center;padding:18px 8px;";
				empty.textContent = tPr("profPropsNoMatch");
				grid.appendChild(empty);
			} else {
				for (const id of filtered) {
					const isFav = favProps.has(id);
					const b = document.createElement("button");
					b.id = "spkmod-prop-" + id;
					b.type = "button";
					b.style.cssText = isFav
						? "display:flex;align-items:center;justify-content:space-between;gap:3px;background:#1e3a34;border:1px solid #fbbf24;color:#fff;border-radius:7px;padding:5px 6px;font-size:10.5px;font-weight:700;cursor:pointer;text-align:left;min-width:0;"
						: "display:flex;align-items:center;justify-content:space-between;gap:3px;background:#1e3a34;border:1px solid #34d399;color:#fff;border-radius:7px;padding:5px 6px;font-size:10.5px;font-weight:700;cursor:pointer;text-align:left;min-width:0;";
					const lbl = document.createElement("span");
					lbl.style.cssText = "flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;";
					lbl.textContent = propLabel(id);
					const star = document.createElement("span");
					star.textContent = isFav ? "★" : "☆";
					star.title = "Favorite";
					star.style.cssText = `color:${isFav ? "#fde047" : "#94a3b8"};font-size:13px;line-height:1;padding:0 2px;flex-shrink:0;`;
					star.onclick = (e) => {
						e.stopPropagation();
						if (favProps.has(id)) favProps.delete(id);
						else favProps.add(id);
						saveFavProps();
						updateFavFilterBtn();
						renderGrid();
					};
					b.append(lbl, star);
					b.onclick = () => {
						if (propPreviewMode) startPropPreview(id, lastSignText);
						else spawnProp(id, lastSignText);
					};
					grid.appendChild(b);
				}
			}

			// Encouragement banner for locked props (instead of cluttering the grid)
			if (!propFavOnly && lockedList.length > 0) {
				const nextLvl = Math.min(...lockedList.map(getPropUnlockLevel));
				const hype = document.createElement("div");
				hype.style.cssText = "grid-column:1/-1;margin-top:4px;padding:8px 10px;border-radius:9px;background:linear-gradient(135deg,rgba(245,158,11,0.16),rgba(16,185,129,0.14));border:1px dashed rgba(250,204,21,0.5);display:flex;flex-direction:column;gap:2px;text-align:center;";
				const ht = document.createElement("div");
				ht.style.cssText = "font-size:11px;font-weight:800;color:#fde047;";
				ht.textContent = "🔥 " + tPropFmt("profPropsHypeTitle", "Keep leveling up to unlock more!");
				const hd = document.createElement("div");
				hd.style.cssText = "font-size:10px;color:#e2e8f0;";
				hd.textContent = tPropFmt("profPropsHypeDesc", "{0} more 3D props await up to Lv.100! Reach Lv.{1} for your next unlock.", lockedList.length, nextLvl);
				hype.append(ht, hd);
				grid.appendChild(hype);
			}
		};
		searchInput.oninput = () => { propSearchQuery = searchInput.value; renderGrid(); };
		favFilterBtn.onclick = () => { propFavOnly = !propFavOnly; updateFavFilterBtn(); renderGrid(); };
		renderGrid();

		const actions = document.createElement("div");
		actions.style.cssText = "display:grid;grid-template-columns:1fr 1fr;gap:6px;";
		const undoBtn = document.createElement("button");
		undoBtn.id = "spkmod-prop-undo";
		undoBtn.type = "button"; undoBtn.textContent = "↩ " + tPr("profUndoProp");
		undoBtn.style.cssText = "background:#334155;border:1px solid #64748b;color:#fff;border-radius:8px;padding:6px;font-size:11px;font-weight:700;cursor:pointer;";
		undoBtn.onclick = undoProp;
		const clr = document.createElement("button");
		clr.id = "spkmod-prop-clear";
		clr.type = "button"; clr.textContent = "🗑 " + tPr("profClearProp");
		clr.style.cssText = "background:#7f1d1d;border:1px solid #ef4444;color:#fff;border-radius:8px;padding:6px;font-size:11px;font-weight:700;cursor:pointer;";
		clr.onclick = clearProp;
		actions.append(undoBtn, clr);
		// Prop Scene Presets bar
		const PRESET_KEY = "spkmod-prop-presets";
		const loadPresets = () => { try { return JSON.parse(localStorage.getItem(PRESET_KEY) || "{}") || {}; } catch (_) { return {}; } };
		const savePresets = (obj) => { try { localStorage.setItem(PRESET_KEY, JSON.stringify(obj)); } catch (_) {} };
		const presetRow = document.createElement("div");
		presetRow.style.cssText = "display:flex;align-items:center;gap:5px;border-top:1px solid rgba(148,163,184,0.2);padding-top:6px;";
		const presetSel = document.createElement("select");
		presetSel.style.cssText = "flex:1;min-width:0;background:#1e293b;border:1px solid #475569;color:#fff;border-radius:6px;padding:4px 6px;font-size:11px;";
		const syncPresetSel = () => {
			const cur = presetSel.value;
			const ps = loadPresets();
			presetSel.innerHTML = "";
			const names = Object.keys(ps);
			if (!names.length) {
				const o = document.createElement("option"); o.value = ""; o.textContent = typeof tCustom === "function" ? tCustom("propNoPresets", "— No presets —") : "— No presets —";
				presetSel.appendChild(o);
			} else {
				for (const n of names) {
					const o = document.createElement("option"); o.value = n; o.textContent = `${n} (${(ps[n] || []).length})`;
					presetSel.appendChild(o);
				}
				if (names.includes(cur)) presetSel.value = cur;
			}
		};
		syncPresetSel();
		const savePresetBtn = document.createElement("button");
		savePresetBtn.type = "button"; savePresetBtn.textContent = typeof tCustom === "function" ? tCustom("propPresetSave", "💾 Save") : "💾 Save";
		savePresetBtn.style.cssText = "background:#1e3a8a;border:1px solid #60a5fa;color:#fff;border-radius:6px;padding:4px 8px;font-size:11px;font-weight:700;cursor:pointer;";
		savePresetBtn.onclick = () => {
			if (!activeProps.length) { showPropWarnToast(typeof tCustom === "function" ? tCustom("propPresetNeedOne", "Place at least 1 prop first!") : "Place at least 1 prop first!"); return; }
			const gs = typeof gameState !== "undefined" ? gameState : window.gameState;
			const mp = gs?.playerContainer?.position;
			if (!mp) return;
			const nm = (window.prompt(typeof tCustom === "function" ? tCustom("propPresetPrompt", "Scene preset name (e.g. Cozy Camp):") : "Scene preset name (e.g. Cozy Camp):") || "").trim();
			if (!nm) return;
			const ps = loadPresets();
			ps[nm] = activeProps.map(p => ({
				kind: p.kind,
				dx: Math.round((p.x - mp.x) * 100) / 100,
				dz: Math.round((p.z - mp.z) * 100) / 100,
				yaw: p.yaw || 0,
				sign: p.sign || ""
			}));
			savePresets(ps);
			window.dispatchEvent(new CustomEvent("spkmod-cloud-data-changed"));
			syncPresetSel();
			presetSel.value = nm;
		};
		const loadPresetBtn = document.createElement("button");
		loadPresetBtn.type = "button"; loadPresetBtn.textContent = typeof tCustom === "function" ? tCustom("propPresetLoad", "Load") : "Load";
		loadPresetBtn.style.cssText = "background:#065f46;border:1px solid #34d399;color:#fff;border-radius:6px;padding:4px 8px;font-size:11px;font-weight:700;cursor:pointer;";
		loadPresetBtn.onclick = () => {
			const nm = presetSel.value;
			const list = loadPresets()[nm];
			if (!Array.isArray(list) || !list.length) return;
			const gs = typeof gameState !== "undefined" ? gameState : window.gameState;
			const THREE = (typeof spkmodGetThreeIfReady === "function" ? spkmodGetThreeIfReady() : null) || window.THREE;
			const mp = gs?.playerContainer?.position;
			if (!gs?.scene || !mp || !THREE) return;
			clearProp();
			for (const item of list.slice(0, MAX_PROPS)) {
				const px = Math.round((mp.x + (Number(item.dx) || 0)) * 100) / 100;
				const pz = Math.round((mp.z + (Number(item.dz) || 0)) * 100) / 100;
				const group = buildPropGroup(THREE, item.kind, item.sign || "");
				group.position.set(px, mp.y, pz);
				group.rotation.y = Number(item.yaw) || 0;
				gs.scene.add(group);
				activeProps.push({ group, kind: item.kind, x: px, y: mp.y, z: pz, yaw: Number(item.yaw) || 0, sign: item.sign || "", placedAt: Date.now() });
			}
			activePropZone = gs.zoneId;
			ensurePropAnimLoop();
			lastPropKeepaliveAt = Date.now();
			broadcastMyProps();
			renderPropsModal();
		};
		const delPresetBtn = document.createElement("button");
		delPresetBtn.type = "button"; delPresetBtn.textContent = "×";
		delPresetBtn.style.cssText = "background:#7f1d1d;border:1px solid #ef4444;color:#fff;border-radius:6px;padding:4px 7px;font-size:11px;font-weight:900;cursor:pointer;";
		delPresetBtn.onclick = () => {
			const nm = presetSel.value;
			if (!nm) return;
			const ps = loadPresets();
			delete ps[nm];
			savePresets(ps);
			window.dispatchEvent(new CustomEvent("spkmod-cloud-data-changed"));
			syncPresetSel();
		};
		presetRow.append(presetSel, savePresetBtn, loadPresetBtn, delPresetBtn);
		pBody.append(countRow, signInput, filterRow, placeHintEl, grid, presetRow, actions);
	}

	function togglePropsModal(force) {
		const show = typeof force === "boolean" ? force : propsModal.classList.contains("hidden");
		propsModal.classList.toggle("hidden", !show);
		if (show) {
			renderPropsModal();
			if (typeof bringToFront === "function") bringToFront(propsModal);
			if (!propsModal.dataset.userDragged) {
				propsModal.style.left = Math.max(12, Math.round((window.innerWidth - 340) / 2)) + "px";
				propsModal.style.top = Math.max(60, Math.round(window.innerHeight * 0.2)) + "px";
			}
		}
	}

	setTimeout(() => {
		if (typeof makeDraggable === "function") {
			makeDraggable(modal, [head, titleEl]);
			makeDraggable(propsModal, [pHead, pTitleEl]);
		}
	}, 100);

	function toggleModal(force) {
		const show = typeof force === "boolean" ? force : modal.classList.contains("hidden");
		modal.classList.toggle("hidden", !show);
		if (show) {
			unlockAchievement("explorer");
			checkPassiveAchievements();
			tabBtns.ach.textContent = `${tPr("profTabAch")} (${unlocked.size}/${ACHIEVEMENTS.length})`;
			renderActiveTab();
			if (typeof bringToFront === "function") bringToFront(modal);
			if (!modal.dataset.userDragged) {
				modal.style.left = Math.max(12, Math.round((window.innerWidth - 350) / 2)) + "px";
				modal.style.top = Math.max(60, Math.round(window.innerHeight * 0.2)) + "px";
			}
		}
	}

	function updateI18n() {
		titleEl.textContent = "🏆 " + tPr("profTitle");
		pTitleEl.textContent = "🏕️ " + tPr("profPropsTitle");
		tabBtns.card.textContent = tPr("profTabCard");
		tabBtns.outfits.textContent = tPr("profTabOutfits");
		tabBtns.ach.textContent = `${tPr("profTabAch")} (${unlocked.size}/${ACHIEVEMENTS.length})`;
		if (typeof lunPanelElements !== "undefined" && lunPanelElements.profileBtn) {
			if (typeof setSpkmodRichTooltip === "function") setSpkmodRichTooltip(lunPanelElements.profileBtn, "🏆 " + tPr("profileBtnTooltip"));
			else lunPanelElements.profileBtn.title = tPr("profileBtnTooltip");
		}
		if (typeof lunPanelElements !== "undefined" && lunPanelElements.propsBtn) {
			if (typeof setSpkmodRichTooltip === "function") setSpkmodRichTooltip(lunPanelElements.propsBtn, "🏕️ " + tPr("profPropsTitle"));
			else lunPanelElements.propsBtn.title = tPr("profPropsTitle");
		}
		if (!modal.classList.contains("hidden")) renderActiveTab();
		if (!propsModal.classList.contains("hidden")) renderPropsModal();
		syncOverheadTitles();
	}
	if (typeof spkmodI18nRenderers !== "undefined") spkmodI18nRenderers.push(updateI18n);

	window.addEventListener("spkmod-quests-updated", () => {
		checkKillAchievements(getEnemyKillCount());
		if (activeTab !== "card" && activeTab !== "outfits" && !modal.classList.contains("hidden")) renderActiveTab();
	});

	function checkEasterEggAchievements(foundIds) {
		const arr = Array.isArray(foundIds) ? foundIds : (window.spkmodEasterEggs?.getFoundIds?.() || []);
		const set = new Set(arr.map(x => String(x || "").toLowerCase()));
		let wt = 0, mt = 0, wb = 0, gv = 0;
		for (const id of set) {
			if (id.startsWith("wt_")) wt++;
			else if (id.startsWith("mt_")) mt++;
			else if (id.startsWith("wb_")) wb++;
			else if (id.startsWith("gv_")) gv++;
		}
		const n = set.size;
		if (n >= 1) unlockAchievement("egg_1");
		if (n >= 5) unlockAchievement("egg_5");
		if (n >= 15) unlockAchievement("egg_15");
		if (n >= 30) unlockAchievement("egg_30");
		if (n >= 50) unlockAchievement("egg_50");
		if (n >= 75) unlockAchievement("egg_75");
		if (n >= 100) unlockAchievement("egg_100");
		if (wt >= 25) unlockAchievement("egg_wt_all");
		if (mt >= 25) unlockAchievement("egg_mt_all");
		if (wb >= 25) unlockAchievement("egg_wb_all");
		if (gv >= 25) unlockAchievement("egg_gv_all");
		if (tabBtns?.ach) tabBtns.ach.textContent = `${tPr("profTabAch")} (${unlocked.size}/${ACHIEVEMENTS.length})`;
		if (modal && !modal.classList.contains("hidden") && activeTab === "ach") renderActiveTab();
	}
	window.spkmodCheckEasterEggAchievements = checkEasterEggAchievements;

	async function callAdminGrantTitle(payload, forcePromptSecret = false) {
		const ctx = getRoomCtx();
		const myName = String(ctx.username || getPlayerName() || "").trim();
		if (myName.toLowerCase() !== "glas") return { ok: false, error: "Permission denied." };
		const getSecret = window.spkmodSocialHub?.getAdminSecret;
		const secret = (typeof getSecret === "function") ? await getSecret(forcePromptSecret) : "";
		if (!secret) return { ok: false, error: "Cancelled" };
		const base = (ctx && ctx.baseUrl) ? ctx.baseUrl : "https://spk.lena.moe";
		try {
			const res = await fetch(`${base}/api/admin/grant-title`, {
				method: "POST",
				headers: { "Content-Type": "application/json", "X-Admin-Secret": secret },
				body: JSON.stringify({ ...payload, username: myName, playerId: ctx.playerId || "", adminSecret: secret })
			});
			const data = await res.json().catch(() => ({}));
			if (res.status === 403) {
				window.spkmodSocialHub?.clearAdminSecretCache?.();
				return { ok: false, error: data.error || "Forbidden (wrong password?)" };
			}
			if (!res.ok || !data.success) return { ok: false, error: data.error || `HTTP ${res.status}` };
			return { ok: true, data };
		} catch (err) {
			return { ok: false, error: String(err?.message || err) };
		}
	}

	async function grantSpecialTitle(targetUsername, presetOrCustom, opts = {}) {
		const target = String(targetUsername || "").trim();
		if (!target) return { ok: false, error: "Missing target player name" };
		let id = "", icon = "", label = "";
		if (typeof presetOrCustom === "string") {
			const preset = SPECIAL_TITLE_PRESETS.find(p => p.id === presetOrCustom.toLowerCase());
			if (!preset) return { ok: false, error: `Unknown preset: ${presetOrCustom}` };
			id = preset.id; icon = preset.icon; label = preset.label;
		} else if (presetOrCustom && typeof presetOrCustom === "object") {
			id = String(presetOrCustom.id || "").trim();
			icon = String(presetOrCustom.icon || "").trim();
			label = String(presetOrCustom.label || "").trim();
		}
		if (!label) return { ok: false, error: "Title label is required" };
		return await callAdminGrantTitle({ action: "grant", targetUsername: target, id, icon, label, announce: opts.announce !== false });
	}

	async function revokeSpecialTitle(targetUsername, idOrLabel) {
		const target = String(targetUsername || "").trim();
		const q = String(idOrLabel || "").trim();
		if (!target || !q) return { ok: false, error: "Missing target or title" };
		const preset = SPECIAL_TITLE_PRESETS.find(p => p.id === q.toLowerCase() || p.label.toLowerCase() === q.toLowerCase());
		return await callAdminGrantTitle({
			action: "revoke",
			targetUsername: target,
			id: preset ? preset.id : q.toLowerCase(),
			label: preset ? preset.label : q
		});
	}

	async function listSpecialTitles(targetUsername = "") {
		return await callAdminGrantTitle({ action: "list", targetUsername: String(targetUsername || "").trim() });
	}

	window.spkmodGrantSpecialTitle = grantSpecialTitle;
	window.spkmodRevokeSpecialTitle = revokeSpecialTitle;
	window.spkmodListSpecialTitles = listSpecialTitles;
	window.spkmodSpecialTitlePresets = SPECIAL_TITLE_PRESETS;

	let titleMgrModal = null;
	function openTitleManagerModal(prefillTarget = "") {
		const myName = String(getPlayerName() || "").trim();
		if (myName.toLowerCase() !== "glas") {
			window.spkmodShowToast?.("Permission denied.", 2500);
			return;
		}
		if (!titleMgrModal) {
			titleMgrModal = document.createElement("div");
			titleMgrModal.id = "spkmod-title-mgr-modal";
			titleMgrModal.style.cssText = "position:fixed;width:min(540px,calc(100vw - 24px));height:560px;min-width:340px;min-height:300px;max-width:94vw;max-height:88vh;resize:both;overflow:hidden;z-index:2147483640;color:#f8fafc;background:rgba(20,14,28,0.97);border:2px solid #c084fc;border-radius:14px;padding:12px 14px;box-sizing:border-box;box-shadow:0 14px 40px rgba(0,0,0,0.8);display:flex;flex-direction:column;gap:8px;font-family:sans-serif;";
			titleMgrModal.addEventListener("wheel", e => e.stopPropagation(), { passive: true });
			titleMgrModal.addEventListener("keydown", e => e.stopPropagation());
			titleMgrModal.addEventListener("mousedown", () => {
				if (typeof bringToFront === "function") bringToFront(titleMgrModal);
			});

			const hdr = document.createElement("div");
			hdr.style.cssText = "cursor:move;user-select:none;flex-shrink:0;display:flex;align-items:center;justify-content:space-between;gap:8px;";
			const ttl = document.createElement("span");
			ttl.style.cssText = "font-weight:900;font-size:14px;color:#e9d5ff;cursor:move;user-select:none;";
			const closeBtn = document.createElement("button");
			closeBtn.type = "button"; closeBtn.textContent = "✕";
			closeBtn.style.cssText = "background:#2e213d;border:1px solid #a855f7;color:#fff;border-radius:6px;padding:2px 8px;cursor:pointer;font-size:12px;";
			closeBtn.onclick = () => { titleMgrModal.style.display = "none"; };
			hdr.append(ttl, closeBtn);

			const bodyWrap = document.createElement("div");
			bodyWrap.style.cssText = "flex:1;min-height:0;display:flex;flex-direction:column;gap:8px;overflow:hidden;";

			titleMgrModal.append(hdr, bodyWrap);
			titleMgrModal._hdr = hdr;
			titleMgrModal._ttl = ttl;
			titleMgrModal._body = bodyWrap;
			if (typeof makeDraggable === "function") {
				makeDraggable(titleMgrModal, [hdr, ttl]);
			}
			document.body.appendChild(titleMgrModal);
		}
		titleMgrModal.style.display = "flex";
		if (!titleMgrModal.dataset.userDragged) {
			const w = Math.min(540, window.innerWidth - 24);
			titleMgrModal.style.left = Math.max(12, Math.round((window.innerWidth - w) / 2)) + "px";
			titleMgrModal.style.top = Math.max(48, Math.round(window.innerHeight * 0.1)) + "px";
		}
		if (typeof bringToFront === "function") bringToFront(titleMgrModal);

		const esc = s => String(s || "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
		const state = {
			target: prefillTarget || "",
			id: "",
			icon: "💡",
			label: "",
			announce: true,
			viewAll: false,
			loadedTarget: "",
			loadedTitles: [],
			allPlayers: [],
			emojiSearch: "",
			showEmojiPicker: false,
			status: ""
		};

		const renderMgr = () => {
			titleMgrModal._ttl.textContent = (typeof tCustom === "function") ? tCustom("titleMgrTitle", "👑 Special Title Manager") : "👑 Special Title Manager";
			titleMgrModal._body.innerHTML = "";

			const scroll = document.createElement("div");
			scroll.style.cssText = "flex:1;min-height:0;overflow-y:auto;display:flex;flex-direction:column;gap:8px;padding-right:2px;";

			// Target player input + Load button
			const targetRow = document.createElement("div");
			targetRow.style.cssText = "display:flex;gap:6px;align-items:center;";
			const targetIn = document.createElement("input");
			targetIn.type = "text";
			targetIn.placeholder = (typeof tCustom === "function") ? tCustom("titleMgrTargetPh", "Player name...") : "Player name...";
			targetIn.value = state.target;
			targetIn.style.cssText = "flex:1;background:#140e1c;color:#fff;border:1px solid #6b21a8;border-radius:7px;padding:6px 8px;font-size:12px;";
			targetIn.oninput = () => { state.target = targetIn.value; };
			const loadBtn = document.createElement("button");
			loadBtn.type = "button";
			loadBtn.textContent = "🔍 " + ((typeof tCustom === "function") ? tCustom("titleMgrLoad", "Load") : "Load");
			loadBtn.style.cssText = "background:#3b0764;border:1px solid #c084fc;color:#f3e8ff;border-radius:7px;padding:6px 10px;font-size:11px;font-weight:700;cursor:pointer;";
			loadBtn.onclick = async () => {
				if (!state.target.trim()) return;
				state.viewAll = false;
				state.status = "Loading...";
				renderMgr();
				const r = await listSpecialTitles(state.target.trim());
				if (r.ok) {
					state.loadedTarget = r.data.targetUsername || state.target.trim();
					state.loadedTitles = r.data.grantedTitles || [];
					state.status = `Loaded ${state.loadedTitles.length} title(s) for ${state.loadedTarget}.`;
				} else {
					state.status = "Error: " + r.error;
				}
				renderMgr();
			};
			targetRow.append(targetIn, loadBtn);
			scroll.appendChild(targetRow);

			// Online / nearby player chips
			const onlineNames = new Set();
			for (const p of remoteTitles.values()) if (p?.username) onlineNames.add(String(p.username));
			const gsCur = (typeof gameState !== "undefined" ? gameState : window.gameState);
			if (gsCur?.otherPlayers && typeof gsCur.otherPlayers.forEach === "function") {
				gsCur.otherPlayers.forEach(op => {
					const nm = op?.name || op?.username || op?.userData?.name;
					if (nm) onlineNames.add(String(nm));
				});
			}
			if (onlineNames.size > 0) {
				const chipRow = document.createElement("div");
				chipRow.style.cssText = "display:flex;flex-wrap:wrap;gap:4px;";
				for (const nm of [...onlineNames].slice(0, 14)) {
					const ch = document.createElement("button");
					ch.type = "button"; ch.textContent = nm;
					ch.style.cssText = "background:#2a1b3d;border:1px solid #7e22ce;color:#e9d5ff;border-radius:999px;padding:2px 8px;font-size:10px;cursor:pointer;";
					ch.onclick = () => { state.target = nm; renderMgr(); };
					chipRow.appendChild(ch);
				}
				scroll.appendChild(chipRow);
			}

			// 12 Preset Buttons
			const preLbl = document.createElement("div");
			preLbl.style.cssText = "font-size:10.5px;font-weight:800;color:#d8b4fe;margin-top:2px;";
			preLbl.textContent = (typeof tCustom === "function") ? tCustom("titleMgrPresets", "Presets (click to load into editor)") : "Presets (click to load into editor)";
			scroll.appendChild(preLbl);

			const preGrid = document.createElement("div");
			preGrid.style.cssText = "display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:5px;";
			for (const pr of SPECIAL_TITLE_PRESETS) {
				const pb = document.createElement("button");
				pb.type = "button";
				const sel = state.id === pr.id && state.label === pr.label;
				pb.style.cssText = `background:${sel ? "#581c87" : "#221730"};border:1px solid ${sel ? "#f0abfc" : "#4c1d95"};color:#f3e8ff;border-radius:7px;padding:5px 6px;font-size:10.5px;font-weight:700;cursor:pointer;text-align:left;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;`;
				pb.textContent = `${pr.icon} ${pr.label}`;
				pb.onclick = () => { state.id = pr.id; state.icon = pr.icon; state.label = pr.label; renderMgr(); };
				preGrid.appendChild(pb);
			}
			scroll.appendChild(preGrid);

			// Custom Title Builder
			const buildBox = document.createElement("div");
			buildBox.style.cssText = "display:flex;flex-direction:column;gap:6px;background:rgba(0,0,0,0.28);border:1px solid #581c87;border-radius:9px;padding:8px;";
			const inpRow = document.createElement("div");
			inpRow.style.cssText = "display:flex;gap:6px;";
			const iconIn = document.createElement("input");
			iconIn.type = "text"; iconIn.placeholder = "Icon / :emote:";
			iconIn.value = state.icon;
			iconIn.style.cssText = "width:105px;background:#140e1c;color:#fff;border:1px solid #6b21a8;border-radius:6px;padding:5px 6px;font-size:11.5px;";
			const lblIn = document.createElement("input");
			lblIn.type = "text"; lblIn.maxLength = 40; lblIn.placeholder = "Title text (supports :emote:)";
			lblIn.value = state.label;
			lblIn.style.cssText = "flex:1;background:#140e1c;color:#fff;border:1px solid #6b21a8;border-radius:6px;padding:5px 7px;font-size:11.5px;";
			const emBtn = document.createElement("button");
			emBtn.type = "button"; emBtn.textContent = "😀";
			emBtn.title = "Pick emoji / custom emote";
			emBtn.style.cssText = "background:#3b0764;border:1px solid #c084fc;color:#fff;border-radius:6px;padding:4px 8px;cursor:pointer;font-size:13px;";
			emBtn.onclick = () => { state.showEmojiPicker = !state.showEmojiPicker; renderMgr(); };
			inpRow.append(iconIn, lblIn, emBtn);
			buildBox.appendChild(inpRow);

			const preview = document.createElement("div");
			preview.style.cssText = "display:flex;align-items:center;gap:8px;font-size:11px;color:#cbd5e1;";
			const updatePrev = () => {
				const combined = (state.icon.trim() ? state.icon.trim() + " " : "") + state.label.trim();
				preview.innerHTML = `<span style="font-size:10px;opacity:0.75;">Preview:</span><span style="background:rgba(18,12,24,0.9);border:2px solid #c084fc;border-radius:999px;padding:2px 12px;font-weight:800;color:#f3e8ff;display:inline-flex;align-items:center;gap:4px;">« ${combined ? renderTitleRichHtml(combined) : "..."} »</span>`;
			};
			iconIn.oninput = () => { state.icon = iconIn.value; state.id = ""; updatePrev(); };
			lblIn.oninput = () => { state.label = lblIn.value; state.id = ""; updatePrev(); };
			updatePrev();
			buildBox.appendChild(preview);

			if (state.showEmojiPicker) {
				const pickWrap = document.createElement("div");
				pickWrap.style.cssText = "display:flex;flex-direction:column;gap:5px;border-top:1px solid #4c1d95;padding-top:6px;";
				const stdRow = document.createElement("div");
				stdRow.style.cssText = "display:flex;flex-wrap:wrap;gap:3px;";
				for (const em of ["💡","🐛","🧪","📜","🤝","🏆","🎤","📸","🥇","🎃","🌙","💎","👑","⭐","✨","🔥","💖","🦊","👻","🥚"]) {
					const eb = document.createElement("button");
					eb.type = "button"; eb.textContent = em;
					eb.style.cssText = "background:#221730;border:1px solid #581c87;border-radius:5px;padding:2px 5px;cursor:pointer;font-size:13px;";
					eb.onclick = () => { state.icon = em; state.id = ""; iconIn.value = em; updatePrev(); };
					stdRow.appendChild(eb);
				}
				pickWrap.appendChild(stdRow);
				const searchIn = document.createElement("input");
				searchIn.type = "text"; searchIn.placeholder = "Search custom emotes (e.g. t_280, SPK)...";
				searchIn.value = state.emojiSearch;
				searchIn.style.cssText = "background:#140e1c;color:#fff;border:1px solid #581c87;border-radius:5px;padding:3px 6px;font-size:10.5px;";
				const grid = document.createElement("div");
				grid.style.cssText = "display:flex;flex-wrap:wrap;gap:4px;max-height:110px;overflow-y:auto;";
				const renderCustomGrid = () => {
					grid.innerHTML = "";
					const q = state.emojiSearch.trim().toLowerCase();
					const entries = [];
					for (const cat of [window.lunCustomEmojis, window.lunTrickcalEmojis, window.lunTrickcal2Emojis, window.lunTrickcal5Emojis]) {
						if (!cat) continue;
						for (const [k, u] of Object.entries(cat)) {
							if (typeof u !== "string" || !u.startsWith("http")) continue;
							if (q && !k.toLowerCase().includes(q)) continue;
							entries.push([k, u]);
							if (entries.length >= 60) break;
						}
						if (entries.length >= 60) break;
					}
					for (const [k, u] of entries) {
						const b = document.createElement("button");
						b.type = "button"; b.title = `:${k}:`;
						b.style.cssText = "width:28px;height:28px;padding:2px;background:#1a1224;border:1px solid #4c1d95;border-radius:5px;cursor:pointer;display:flex;align-items:center;justify-content:center;";
						b.innerHTML = `<img src="${esc(u)}" style="width:100%;height:100%;object-fit:contain;" />`;
						b.onclick = () => { state.icon = `:${k}:`; state.id = ""; iconIn.value = `:${k}:`; updatePrev(); };
						grid.appendChild(b);
					}
				};
				searchIn.oninput = () => { state.emojiSearch = searchIn.value; renderCustomGrid(); };
				renderCustomGrid();
				pickWrap.append(searchIn, grid);
				buildBox.appendChild(pickWrap);
			}

			// Announce toggle + Grant button
			const actRow = document.createElement("div");
			actRow.style.cssText = "display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;";
			const annLbl = document.createElement("label");
			annLbl.style.cssText = "display:flex;align-items:center;gap:5px;font-size:11px;color:#e9d5ff;cursor:pointer;";
			const annChk = document.createElement("input");
			annChk.type = "checkbox"; annChk.checked = state.announce;
			annChk.onchange = () => { state.announce = annChk.checked; };
			annLbl.append(annChk, document.createTextNode((typeof tCustom === "function") ? tCustom("titleMgrAnnounce", "Announce in Live Events Hub") : "Announce in Live Events Hub"));
			const grantBtn = document.createElement("button");
			grantBtn.type = "button";
			grantBtn.textContent = "✨ " + ((typeof tCustom === "function") ? tCustom("titleMgrGrant", "Grant Title") : "Grant Title");
			grantBtn.style.cssText = "background:linear-gradient(90deg,#7c3aed,#db2777);border:1px solid #f0abfc;color:#fff;border-radius:7px;padding:6px 14px;font-size:11.5px;font-weight:800;cursor:pointer;";
			grantBtn.onclick = async () => {
				if (!state.target.trim() || !state.label.trim()) {
					state.status = "Enter both a target player name and a title label.";
					renderMgr();
					return;
				}
				state.status = "Granting...";
				renderMgr();
				const r = await grantSpecialTitle(state.target.trim(), { id: state.id, icon: state.icon.trim(), label: state.label.trim() }, { announce: state.announce });
				if (r.ok) {
					state.loadedTarget = r.data.targetUsername || state.target.trim();
					state.loadedTitles = r.data.grantedTitles || [];
					state.viewAll = false;
					state.status = `✅ Granted to ${state.loadedTarget}!`;
				} else {
					state.status = "Error: " + r.error;
				}
				renderMgr();
			};
			actRow.append(annLbl, grantBtn);
			buildBox.appendChild(actRow);
			scroll.appendChild(buildBox);

			if (state.status) {
				const stDiv = document.createElement("div");
				stDiv.style.cssText = "font-size:10.5px;color:#fde68a;padding:2px 4px;";
				stDiv.textContent = state.status;
				scroll.appendChild(stDiv);
			}

			// Granted titles list / All players toggle
			const listHdr = document.createElement("div");
			listHdr.style.cssText = "display:flex;align-items:center;justify-content:space-between;gap:6px;margin-top:2px;";
			const listTitle = document.createElement("span");
			listTitle.style.cssText = "font-size:10.5px;font-weight:800;color:#d8b4fe;";
			listTitle.textContent = state.viewAll ? "All Granted Players" : (state.loadedTarget ? `Granted to ${state.loadedTarget}` : "Granted Titles");
			const allBtn = document.createElement("button");
			allBtn.type = "button";
			allBtn.textContent = state.viewAll ? "Current Player" : "📋 All Granted Players";
			allBtn.style.cssText = "background:#221730;border:1px solid #6b21a8;color:#e9d5ff;border-radius:6px;padding:3px 8px;font-size:10px;cursor:pointer;";
			allBtn.onclick = async () => {
				if (!state.viewAll) {
					state.status = "Loading all granted players...";
					renderMgr();
					const r = await listSpecialTitles("");
					if (r.ok) {
						state.allPlayers = r.data.players || [];
						state.viewAll = true;
						state.status = `Loaded ${state.allPlayers.length} player(s).`;
					} else {
						state.status = "Error: " + r.error;
					}
					renderMgr();
				} else {
					state.viewAll = false;
					renderMgr();
				}
			};
			listHdr.append(listTitle, allBtn);
			scroll.appendChild(listHdr);

			const listBox = document.createElement("div");
			listBox.style.cssText = "display:flex;flex-direction:column;gap:4px;";
			const renderChipRow = (playerName, tObj) => {
				const row = document.createElement("div");
				row.style.cssText = "display:flex;align-items:center;justify-content:space-between;gap:6px;background:rgba(255,255,255,0.05);border:1px solid #4c1d95;border-radius:7px;padding:4px 8px;font-size:11px;";
				const combined = (tObj.icon ? tObj.icon + " " : "") + tObj.label;
				const left = document.createElement("span");
				left.innerHTML = `<strong style="color:#fbcfe8;">${esc(playerName)}</strong> · « ${renderTitleRichHtml(combined)} »`;
				const revBtn = document.createElement("button");
				revBtn.type = "button"; revBtn.textContent = "✕"; revBtn.title = "Revoke";
				revBtn.style.cssText = "background:#7f1d1d;border:1px solid #ef4444;color:#fecaca;border-radius:5px;padding:1px 7px;cursor:pointer;font-size:10px;font-weight:800;";
				revBtn.onclick = async () => {
					const r = await revokeSpecialTitle(playerName, tObj.id || tObj.label);
					if (r.ok) {
						if (state.viewAll) {
							const p = state.allPlayers.find(x => x.username === playerName);
							if (p) p.grantedTitles = r.data.grantedTitles || [];
							state.allPlayers = state.allPlayers.filter(x => x.grantedTitles && x.grantedTitles.length > 0);
						} else {
							state.loadedTitles = r.data.grantedTitles || [];
						}
						state.status = `Revoked « ${tObj.label} » from ${playerName}.`;
					} else {
						state.status = "Error: " + r.error;
					}
					renderMgr();
				};
				row.append(left, revBtn);
				return row;
			};

			if (state.viewAll) {
				if (state.allPlayers.length === 0) {
					const empty = document.createElement("div");
					empty.style.cssText = "font-size:10.5px;color:#94a3b8;padding:4px;";
					empty.textContent = "No special titles granted yet.";
					listBox.appendChild(empty);
				} else {
					for (const p of state.allPlayers) {
						for (const tObj of (p.grantedTitles || [])) listBox.appendChild(renderChipRow(p.username, tObj));
					}
				}
			} else {
				if (state.loadedTitles.length === 0) {
					const empty = document.createElement("div");
					empty.style.cssText = "font-size:10.5px;color:#94a3b8;padding:4px;";
					empty.textContent = state.loadedTarget ? "No granted titles yet." : "Click Load or All Granted Players.";
					listBox.appendChild(empty);
				} else {
					for (const tObj of state.loadedTitles) listBox.appendChild(renderChipRow(state.loadedTarget, tObj));
				}
			}
			scroll.appendChild(listBox);
			titleMgrModal._body.appendChild(scroll);
		};
		renderMgr();
	}
	window.spkmodOpenTitleManager = openTitleManagerModal;

	window.spkmodRefreshOverheadTitles = syncOverheadTitles;
	window.spkmodScheduleProfileSync = () => scheduleCloudProfileSave(false);
	window.spkmodSetPropsSystemEnabled = (enabled) => {
		const on = !!enabled;
		window.spkmodPropsSystemEnabled = on;
		try { localStorage.setItem("spkmod-props-system-enabled", on ? "true" : "false"); } catch (_) {}
		if (typeof lunPanelElements !== "undefined") {
			if (lunPanelElements.propsSystemToggleInput) lunPanelElements.propsSystemToggleInput.checked = on;
			if (lunPanelElements.propsBtn) lunPanelElements.propsBtn.classList.toggle("hidden", !on);
		}
		if (!on) {
			cancelPropPreview();
			if (propsModal) propsModal.classList.add("hidden");
			while (activeProps.length > 0) disposePropGroup(activeProps.pop().group);
			activePropZone = null;
			clearAllRemoteProps();
		}
		window.spkmodConcertStage?.syncVisibility?.();
	};
	setTimeout(() => {
		if (window.spkmodPropsSystemEnabled === false && typeof lunPanelElements !== "undefined" && lunPanelElements.propsBtn) {
			lunPanelElements.propsBtn.classList.toggle("hidden", true);
		}
	}, 400);

	window.spkmodToggleProfileHubModal = toggleModal;
	window.spkmodTogglePropsModal = togglePropsModal;
	return { toggleModal, togglePropsModal, unlockAchievement, spawnProp, undoProp, clearProp };
})();
window.spkmodProfileHub = spkmodProfileHub;
