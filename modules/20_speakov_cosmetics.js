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
const SPKMOD_SPEAKOV_CHARACTERS = [
	{ id: "speakov_sortie_officer", level: 100, name: "Sortie Officer", icon: "📻", accent: "#fb923c", npc: "deploy" },
	// Keep the retired Armorer's ID and sync slot for saved selections.
	{ id: "speakov_armorer", level: 90, name: "Stonemason", icon: "⚒️", accent: "#a3a36a", npc: "stonemason" },
	{ id: "speakov_merchant", level: 80, name: "Merchant", icon: "💰", accent: "#fbbf24", npc: "merchant" },
	{ id: "speakov_medic", level: 70, name: "Medic", icon: "🩹", accent: "#f9a8d4", npc: "medic" },
	{ id: "speakov_mechanic", level: 60, name: "Mechanic", icon: "🔧", accent: "#94a3b8", npc: "mechanic" },
	{ id: "speakov_archivist", level: 50, name: "Archivist", icon: "📚", accent: "#c084fc", npc: "archivist" },
	{ id: "speakov_outfitter", level: 40, name: "Outfitter", icon: "🧥", accent: "#67e8f9", npc: "outfitter", idleBonePattern: /^Bip001_L_(?:Clavicle|UpperArm|Forearm|Hand|Finger0)$/ },
	{ id: "speakov_captain", level: 30, name: "Captain", icon: "🎖️", accent: "#facc15", npc: "commander" },
	{ id: "speakov_merc_shield", level: 20, name: "Shield Mercenary", icon: "🛡️", accent: "#86efac", enemy: "speakov_enemy_merc_shield", useModelAnimations: true },
	{ id: "speakov_merc_commander", level: 10, name: "Mercenary Commander", icon: "⭐", accent: "#f87171", enemy: "speakov_boss_merc_commander" }
].map(character => ({
	...character,
	centerHorizontally: false,
	yawOffset: character.enemy ? Math.PI : 0,
	url: character.npc
		? `/models/speakov/base/npc/speakov-npc-${character.npc}.glb`
		: `/models/speakov/enemy-v2/${character.enemy}.glb`
}));

// December 16 character additions from the live Speakov model registry.
// Separate from the original roster so later pets keep their existing sync codes.
const SPKMOD_SPEAKOV_NEW_CHARACTERS = [
	{ id: "speakov_sleepwalker", level: 10, name: "Sleepwalker", icon: "💤", accent: "#67e8f9", url: "/models/speakov/enemy-v3/speakov_enemy_sleepwalker_1216E1_recipe.glb" },
	{ id: "speakov_sleepwalker_brute", level: 30, name: "Sleepwalker Brute", icon: "💪", accent: "#67e8f9", url: "/models/speakov/enemy-v3/speakov_enemy_sleepwalker_brute_1216E1_recipe.glb" },
	{ id: "speakov_sleepwalker_slinger", level: 20, name: "Sleepwalker Slinger", icon: "🪨", accent: "#67e8f9", url: "/models/speakov/enemy-v3/speakov_enemy_sleepwalker_slinger_1216E1_recipe.glb" },
	{ id: "speakov_mill_ruffian", level: 30, name: "Mill Ruffian", icon: "🌾", accent: "#67e8f9", url: "/models/speakov/enemy-v3/speakov_enemy_mill_ruffian_1216E1_recipe.glb" },
	{ id: "speakov_thresher_gunner", level: 50, name: "Thresher Gunner", icon: "🌾", accent: "#67e8f9", url: "/models/speakov/enemy-v3/speakov_enemy_thresher_gunner_1216E1_recipe.glb" },
	{ id: "speakov_archery_master", level: 80, name: "Archery Master", icon: "🏹", accent: "#f87171", url: "/models/speakov/enemy-v3/speakov_boss_archery_master_1216E2_recipe.glb" },
	{ id: "speakov_archery_pupil", level: 40, name: "Archery Pupil", icon: "🏹", accent: "#67e8f9", url: "/models/speakov/enemy-v3/speakov_enemy_archery_pupil_1216E2_recipe.glb" },
	{ id: "speakov_frost_keeper", level: 90, name: "Frost Keeper", icon: "❄️", accent: "#f87171", url: "/models/speakov/enemy-v3/speakov_boss_frost_keeper_1216E2_recipe.glb" },
	{ id: "speakov_runaway_cart", level: 10, name: "Runaway Cart", icon: "🛒", accent: "#67e8f9", url: "/models/speakov/enemy-v3/speakov_enemy_runaway_cart_1216NH.glb" },
	{ id: "speakov_hive_keeper", level: 70, name: "Hive Keeper", icon: "🐝", accent: "#f87171", url: "/models/speakov/enemy-v3/speakov_boss_hive_keeper_1216H2_recipe.glb" },
	{ id: "speakov_hive_hand", level: 20, name: "Hive Worker", icon: "🐝", accent: "#67e8f9", url: "/models/speakov/enemy-v3/speakov_enemy_hive_hand_1216H2_recipe.glb" },
	{ id: "speakov_mill_ruffian_boss", level: 60, name: "Mill Ruffian Boss", icon: "🌾", accent: "#f87171", url: "/models/speakov/enemy-v3/speakov_boss_mill_ruffian_1216H2_recipe.glb" },
	{ id: "speakov_ball_gang", level: 40, name: "Ball Gang Member", icon: "⚽", accent: "#67e8f9", url: "/models/speakov/enemy-v3/speakov_enemy_ball_gang_1216H2_recipe.glb" },
	{ id: "speakov_rogue_arcade", level: 80, name: "Rogue Arcade", icon: "🕹️", accent: "#f87171", url: "/models/speakov/enemy-v3/speakov_boss_rogue_arcade_1216NH.glb" },
	{ id: "speakov_walking_mushroom", level: 10, name: "Walking Mushroom", icon: "🍄", accent: "#67e8f9", url: "/models/speakov/enemy-v3/speakov_enemy_walking_mushroom_1216NH.glb" },
	{ id: "speakov_red_stalker", level: 90, name: "Red Stalker", icon: "🎯", accent: "#f87171", url: "/models/speakov/enemy-v3/speakov_boss_red_stalker_1216H2_recipe.glb" },
	{ id: "speakov_jailer", level: 50, name: "Jailer", icon: "🔑", accent: "#67e8f9", url: "/models/speakov/enemy-v3/speakov_enemy_jailer_1216H2_recipe.glb" },
	{ id: "speakov_prison_warden", level: 100, name: "Prison Warden", icon: "🔒", accent: "#f87171", url: "/models/speakov/enemy-v3/speakov_boss_prison_warden_1216H2_recipe.glb" },
	{ id: "speakov_dash_courier", level: 60, name: "Dash Courier", icon: "📦", accent: "#67e8f9", url: "/models/speakov/enemy-v3/speakov_enemy_dash_courier_1216H2_recipe.glb" },
	{ id: "speakov_bear", level: 60, name: "Bear", icon: "🐻", accent: "#67e8f9", url: "/models/speakov/enemy-v2/speakov_enemy_bear_1216E2.glb" },
	{ id: "speakov_bear_gun", level: 100, name: "Armed Bear", icon: "🐻", accent: "#f87171", url: "/models/speakov/enemy-v2/speakov_boss_armed_bear_1216E2.glb" },
].map(character => ({ ...character, yawOffset: Math.PI, useModelAnimations: true, centerHorizontally: false }));
