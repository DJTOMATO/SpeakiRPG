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
	{ id: "speakov_runaway_cart", vehicleCode: 108, vehicleHeight: 1.15, level: 10, name: "Runaway Cart", icon: "🛒", accent: "#67e8f9", url: "/models/speakov/enemy-v3/speakov_enemy_runaway_cart_1216NH.glb" },
	{ id: "speakov_hive_keeper", level: 70, name: "Hive Keeper", icon: "🐝", accent: "#f87171", url: "/models/speakov/enemy-v3/speakov_boss_hive_keeper_1216H2_recipe.glb" },
	{ id: "speakov_hive_hand", level: 20, name: "Hive Worker", icon: "🐝", accent: "#67e8f9", url: "/models/speakov/enemy-v3/speakov_enemy_hive_hand_1216H2_recipe.glb" },
	{ id: "speakov_mill_ruffian_boss", level: 60, name: "Mill Ruffian Boss", icon: "🌾", accent: "#f87171", url: "/models/speakov/enemy-v3/speakov_boss_mill_ruffian_1216H2_recipe.glb" },
	{ id: "speakov_ball_gang", level: 40, name: "Ball Gang Member", icon: "⚽", accent: "#67e8f9", url: "/models/speakov/enemy-v3/speakov_enemy_ball_gang_1216H2_recipe.glb" },
	{ id: "speakov_rogue_arcade", vehicleCode: 111, vehicleHeight: 1.6, level: 80, name: "Rogue Arcade", icon: "🕹️", accent: "#f87171", url: "/models/speakov/enemy-v3/speakov_boss_rogue_arcade_1216NH.glb" },
	{ id: "speakov_walking_mushroom", vehicleCode: 109, vehicleHeight: 0.9, level: 10, name: "Walking Mushroom", icon: "🍄", accent: "#67e8f9", url: "/models/speakov/enemy-v3/speakov_enemy_walking_mushroom_1216NH.glb" },
	{ id: "speakov_red_stalker", level: 90, name: "Red Stalker", icon: "🎯", accent: "#f87171", url: "/models/speakov/enemy-v3/speakov_boss_red_stalker_1216H2_recipe.glb" },
	{ id: "speakov_jailer", level: 50, name: "Jailer", icon: "🔑", accent: "#67e8f9", url: "/models/speakov/enemy-v3/speakov_enemy_jailer_1216H2_recipe.glb" },
	{ id: "speakov_prison_warden", level: 100, name: "Prison Warden", icon: "🔒", accent: "#f87171", url: "/models/speakov/enemy-v3/speakov_boss_prison_warden_1216H2_recipe.glb" },
	{ id: "speakov_dash_courier", level: 60, name: "Dash Courier", icon: "📦", accent: "#67e8f9", url: "/models/speakov/enemy-v3/speakov_enemy_dash_courier_1216H2_recipe.glb" },
	{ id: "speakov_bear", vehicleCode: 110, vehicleHeight: 1.7, level: 60, name: "Bear", icon: "🐻", accent: "#67e8f9", url: "/models/speakov/enemy-v2/speakov_enemy_bear_1216E2.glb" },
	{ id: "speakov_bear_gun", vehicleCode: 112, vehicleHeight: 1.8, level: 100, name: "Armed Bear", icon: "🐻", accent: "#f87171", url: "/models/speakov/enemy-v2/speakov_boss_armed_bear_1216E2.glb" },
].map(character => ({ ...character, yawOffset: Math.PI, useModelAnimations: true, centerHorizontally: false }));

// Remaining live enemy/NPC models. Append to both catalogs without changing existing codes.
// skinScale compensates for tall equipment in the full mesh bounds, matching body size to other skins.
const SPKMOD_SPEAKOV_ADDITIONAL_CHARACTERS = [
	{ id: "speakov_raider_assault", level: 10, name: "Assault Raider", icon: "🎖️", accent: "#67e8f9", url: "/models/speakov/enemy-v2/speakov_enemy_raider_assault.glb" },
	{ id: "speakov_raider_cover", level: 10, name: "Cover Raider", icon: "🎖️", accent: "#67e8f9", url: "/models/speakov/enemy-v2/speakov_enemy_raider_cover.glb" },
	{ id: "speakov_raider_flanker", level: 20, name: "Flanking Raider", icon: "🎖️", accent: "#67e8f9", url: "/models/speakov/enemy-v2/speakov_enemy_raider_flanker.glb" },
	{ id: "speakov_berserker", level: 30, name: "Berserker", icon: "🎖️", accent: "#67e8f9", url: "/models/speakov/enemy-v2/speakov_enemy_berserker.glb" },
	{ id: "speakov_grenadier", level: 30, name: "Grenadier", icon: "🎖️", accent: "#67e8f9", url: "/models/speakov/enemy-v2/speakov_enemy_grenadier.glb" },
	{ id: "speakov_assault_captain", level: 70, name: "Assault Captain", icon: "⭐", accent: "#f87171", url: "/models/speakov/enemy-v2/speakov_boss_assault_captain.glb" },
	{ id: "speakov_bomb_maniac", level: 70, name: "Bomb Maniac", icon: "⭐", accent: "#f87171", url: "/models/speakov/enemy-v2/speakov_boss_bomb_maniac.glb" },
	{ id: "speakov_sniper_boss", level: 80, name: "Wandering Sniper", icon: "⭐", accent: "#f87171", url: "/models/speakov/enemy-v2/speakov_boss_sniper_wanderer.glb" },
	{ id: "speakov_heavy_merc", level: 50, name: "Heavy Mercenary", icon: "🎖️", accent: "#67e8f9", url: "/models/speakov/enemy-v2/speakov_enemy_heavy_merc.glb" },
	{ id: "speakov_raider_gunner", level: 30, name: "Raider Gunner", icon: "🎖️", accent: "#67e8f9", url: "/models/speakov/enemy-v2/speakov_enemy_raider_gunner.glb" },
	{ id: "speakov_sniper_merc", level: 40, name: "Sniper Mercenary", icon: "🎖️", accent: "#67e8f9", url: "/models/speakov/enemy-v2/speakov_enemy_sniper_merc.glb" },
	{ id: "speakov_handler", level: 40, name: "Handler", icon: "🎖️", accent: "#67e8f9", url: "/models/speakov/enemy-v2/speakov_enemy_handler.glb" },
	{ id: "speakov_bomber", level: 30, name: "Bomber", icon: "🎖️", accent: "#67e8f9", url: "/models/speakov/enemy-v2/speakov_enemy_bomber.glb" },
	{ id: "speakov_field_medic", level: 40, name: "Field Medic", icon: "🎖️", accent: "#67e8f9", url: "/models/speakov/enemy-v2/speakov_enemy_medic.glb" },
	{ id: "speakov_scarecrow_ambusher", level: 40, name: "Scarecrow Ambusher", icon: "🎖️", accent: "#67e8f9", url: "/models/speakov/enemy-v2/speakov_enemy_scarecrow_ambusher.glb" },
	{ id: "speakov_suppressor", level: 60, name: "Suppressor", icon: "🎖️", accent: "#67e8f9", url: "/models/speakov/enemy-v2/speakov_enemy_suppressor.glb" },
	{ id: "speakov_bulwark", level: 80, name: "Bulwark", icon: "⭐", accent: "#f87171", url: "/models/speakov/enemy-v2/speakov_boss_bulwark.glb" },
	{ id: "speakov_toxic_fog", level: 80, name: "Toxic Fog", icon: "⭐", accent: "#f87171", url: "/models/speakov/enemy-v2/speakov_boss_toxic_fog.glb" },
	{ id: "speakov_mortar_boss", level: 80, name: "Mortar Commander", icon: "⭐", accent: "#f87171", url: "/models/speakov/enemy-v2/speakov_boss_mortar.glb" },
	{ id: "speakov_lantern_keeper", level: 40, name: "Lantern Keeper", icon: "🎖️", accent: "#67e8f9", url: "/models/speakov/enemy-v2/speakov_enemy_lantern_keeper.glb" },
	{ id: "speakov_cider_thrower", level: 40, name: "Cider Thrower", icon: "🎖️", accent: "#67e8f9", url: "/models/speakov/enemy-v2/speakov_enemy_cider_thrower.glb" },
	{ id: "speakov_barrel_foreman", level: 70, name: "Barrel Foreman", icon: "⭐", accent: "#f87171", url: "/models/speakov/enemy-v2/speakov_boss_barrel_foreman.glb" },
	{ id: "speakov_smoker", level: 50, name: "Smoker", icon: "🎖️", accent: "#67e8f9", url: "/models/speakov/enemy-v2/speakov_enemy_smoker.glb" },
	{ id: "speakov_hook_laborer", level: 50, name: "Hook Laborer", icon: "🎖️", accent: "#67e8f9", url: "/models/speakov/enemy-v2/speakov_enemy_hook_laborer.glb" },
	{ id: "speakov_cart_pusher", level: 50, name: "Cart Pusher", icon: "🎖️", accent: "#67e8f9", url: "/models/speakov/enemy-v2/speakov_enemy_cart_pusher.glb" },
	{ id: "speakov_crane_operator", level: 80, name: "Crane Operator", icon: "⭐", accent: "#f87171", url: "/models/speakov/enemy-v2/speakov_boss_crane_operator.glb" },
	{ id: "speakov_chief_inspector", level: 80, name: "Chief Inspector", icon: "🎖️", accent: "#67e8f9", url: "/models/speakov/enemy-v2/speakov_enemy_chief_inspector.glb" },
	{ id: "speakov_inspector", level: 50, name: "Inspector", icon: "🎖️", accent: "#67e8f9", url: "/models/speakov/enemy-v2/speakov_enemy_inspector.glb" },
	{ id: "speakov_observatory_guard", level: 60, name: "Observatory Guard", icon: "🎖️", accent: "#67e8f9", url: "/models/speakov/enemy-v2/speakov_enemy_observatory_guard.glb" },
	{ id: "speakov_quarantine_researcher", level: 60, name: "Quarantine Researcher", icon: "🎖️", accent: "#67e8f9", url: "/models/speakov/enemy-v2/speakov_enemy_quarantine_researcher.glb" },
	{ id: "speakov_vent_infiltrator", level: 60, name: "Vent Infiltrator", icon: "🎖️", accent: "#67e8f9", url: "/models/speakov/enemy-v2/speakov_enemy_vent_infiltrator.glb" },
	{ id: "speakov_observatory_director", level: 90, name: "Observatory Director", icon: "⭐", accent: "#f87171", url: "/models/speakov/enemy-v2/speakov_boss_observatory_director.glb" },
	{ id: "speakov_artillery_spotter", skinScale: 1.42, level: 90, name: "Artillery Spotter", icon: "⭐", accent: "#f87171", url: "/models/speakov/enemy-v2/speakov_boss_artillery_spotter.glb" },
	{ id: "speakov_blast_chief", level: 90, name: "Demolition Chief", icon: "⭐", accent: "#f87171", url: "/models/speakov/enemy-v2/speakov_boss_blast_chief.glb" },
	{ id: "speakov_snow_scout", level: 60, name: "Snow Scout", icon: "🎖️", accent: "#67e8f9", url: "/models/speakov/enemy-v2/speakov_enemy_snow_scout.glb" },
	{ id: "speakov_heavy_gunner", level: 70, name: "Heavy Gunner", icon: "🎖️", accent: "#67e8f9", url: "/models/speakov/enemy-v2/speakov_enemy_heavy_gunner.glb" },
	{ id: "speakov_snow_mechanic", level: 90, name: "Snow Mechanic", icon: "⭐", accent: "#f87171", url: "/models/speakov/enemy-v2/speakov_boss_snow_mechanic.glb" },
	{ id: "speakov_avalanche_sapper", level: 100, name: "Avalanche Sapper", icon: "⭐", accent: "#f87171", url: "/models/speakov/enemy-v2/speakov_boss_avalanche_sapper.glb" },
	{ id: "speakov_fortress_commander", skinScale: 1.73, level: 100, name: "Fortress Commander", icon: "🎖️", accent: "#67e8f9", url: "/models/speakov/enemy-v2/speakov_enemy_fortress_commander.glb" },
	{ id: "speakov_ghost_sn", vehicleCode: 115, vehicleHeight: 1.5, level: 70, name: "Ghost", icon: "👻", accent: "#67e8f9", url: "/models/speakov/enemy-v2/speakov_enemy_ghost.glb" },
	{ id: "speakov_lion_dancer", vehicleCode: 114, vehicleHeight: 1.7, level: 80, name: "Lion Dancer", icon: "🦁", accent: "#67e8f9", url: "/models/speakov/enemy-v2/speakov_enemy_mask_dance_lion.glb" },
	{ id: "speakov_snowman_robot", vehicleCode: 113, vehicleHeight: 1.6, level: 80, name: "Snowman Robot", icon: "⛄", accent: "#67e8f9", url: "/models/speakov/enemy-v2/speakov_enemy_snowman_robot.glb" },
	{ id: "speakov_fisher", level: 20, name: "Fisher", icon: "🎣", accent: "#67e8f9", url: "/models/speakov/base/npc/speakov-npc-fisher.glb", npc: "fisher", yawOffset: 3.141592653589793 },
	{ id: "speakov_pinwheel", level: 30, name: "Pinwheel Vendor", icon: "🌬️", accent: "#67e8f9", url: "/models/speakov/base/npc/speakov-npc-pinwheel.glb", npc: "pinwheel", yawOffset: 0.0 },
	{ id: "speakov_granny", level: 30, name: "Orchard Granny", icon: "🍎", accent: "#67e8f9", url: "/models/speakov/base/npc/speakov-npc-granny.glb", npc: "granny", yawOffset: 3.141592653589793 },
	{ id: "speakov_bellkeeper", level: 50, name: "Bell Keeper", icon: "🔔", accent: "#67e8f9", url: "/models/speakov/base/npc/speakov-npc-bellkeeper.glb", npc: "bellkeeper", yawOffset: 3.141592653589793 },
	{ id: "speakov_wandering_merchant", level: 60, name: "Wandering Merchant", icon: "💰", accent: "#67e8f9", url: "/models/speakov/base/npc/speakov-npc-wandering-merchant.glb", npc: "wandering-merchant", yawOffset: 0.0 },
	{ id: "speakov_radio_operator", level: 70, name: "Radio Operator", icon: "📻", accent: "#67e8f9", url: "/models/speakov/base/npc/speakov-npc-radio-operator.glb", npc: "radio-operator", yawOffset: 0.0 },
].map(character => ({ yawOffset: Math.PI, useModelAnimations: true, centerHorizontally: false, ...character }));
