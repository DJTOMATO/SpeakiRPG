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
const _spkmodCosmeticUnlockLevels = new Map();

function spkmodNotifyCosmeticUnlocks(gs) {
	const level = Number(gs?.myStat?.level);
	const player = gs?.myPlayerId != null ? `id:${gs.myPlayerId}` : (gs?.myPlayerName || gs?.myStat?.name);
	if (!player || !Number.isInteger(level) || level < 1 || typeof chatLog !== "function") return;
	const previous = _spkmodCosmeticUnlockLevels.get(player);
	// First observation is a login baseline. A transient lower level must not repeat rewards.
	_spkmodCosmeticUnlockLevels.set(player, Math.max(previous ?? level, level));
	if (previous === undefined || level <= previous) return;
	const groups = [
		[SPKMOD_SKIN_CATALOG, spkmodGetSkinDisplayName, "cosmeticUnlockSkins", "Skins (Alt+S): {0}"],
		[SPKMOD_PET_CATALOG, spkmodGetPetDisplayName, "cosmeticUnlockPets", "Pets (Alt+P): {0}"],
		[SPKMOD_VEHICLE_CATALOG, spkmodGetVehicleDisplayName, "cosmeticUnlockVehicles", "Vehicles: {0}"]
	];
	const parts = [];
	for (const [catalog, displayName, key, fallback] of groups) {
		const unlocked = catalog.filter(item => item.level > previous && item.level <= level).sort((a, b) => b.level - a.level);
		if (!unlocked.length) continue;
		let names = unlocked.slice(0, 3).map(displayName).join(", ");
		if (unlocked.length > 3) names = tCustom("cosmeticUnlockMore", "{0} (+{1} more)", names, unlocked.length - 3);
		parts.push(tCustom(key, fallback, names));
	}
	// chatLog only writes to the local chat panel; it does not send a chat packet.
	if (parts.length) chatLog(tCustom("cosmeticUnlockToast", "🎉 Level {0} unlocked: {1}", level, parts.join(" • ")));
}
