const SPKMOD_SPEAKOV_CHARACTERS = [
	{ id: "speakov_sortie_officer", level: 100, name: "Sortie Officer", icon: "📻", accent: "#fb923c", npc: "deploy" },
	{ id: "speakov_armorer", level: 90, name: "Armorer", icon: "🛡️", accent: "#a3a36a", npc: "armorer" },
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
	yawOffset: character.enemy ? Math.PI : 0,
	url: character.npc
		? `/models/speakov/base/npc/speakov-npc-${character.npc}.glb`
		: `/models/speakov/enemy-v2/${character.enemy}.glb`
}));
