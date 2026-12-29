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
// IN-GAME 3D VEHICLES WARDROBE & STEALTH BOX SYSTEM (LEVELS 10-100 + SYNC)
// ============================================================================

const SPKMOD_VEHICLE_STORAGE_KEYS = {
	enabled: "spkmod-car-enabled",
	equipped: "spkmod-vehicle-equipped",
	lastEquipped: "spkmod-vehicle-last-equipped",
	color: "spkmod-vehicle-color",
	showRemote: "spkmod-vehicle-show-remote",
	shareInChat: "spkmod-vehicle-share-chat",
	favorites: "spkmod-vehicle-favorites",
	unlockAll: "spkmod-vehicle-unlock-all-test"
};

const SPKMOD_VEHICLE_COLORS = [
	{ idx: 0, id: "red",    hex: 0xd0564a, css: "#d0564a", defaultName: "Crimson Red" },
	{ idx: 1, id: "blue",   hex: 0x3c7fd0, css: "#3c7fd0", defaultName: "Cobalt Blue" },
	{ idx: 2, id: "green",  hex: 0x4caf7a, css: "#4caf7a", defaultName: "Mint Green" },
	{ idx: 3, id: "yellow", hex: 0xe8c547, css: "#e8c547", defaultName: "Sunshine Yellow" },
	{ idx: 4, id: "orange", hex: 0xe88a3c, css: "#e88a3c", defaultName: "Pumpkin Orange" },
	{ idx: 5, id: "white",  hex: 0xf1f1ec, css: "#f1f1ec", defaultName: "Pearl White" },
	{ idx: 6, id: "cyan",   hex: 0x6ec6e8, css: "#6ec6e8", defaultName: "Sky Cyan" },
	{ idx: 7, id: "purple", hex: 0x8a63c9, css: "#8a63c9", defaultName: "Royal Purple" }
];

// Keep code 1 = sedan (Lv.20) & code 2 = van (Lv.30) for full compatibility with legacy :car_1_X: / :car_2_X:
const SPKMOD_VEHICLE_CATALOG = [
	{
		code: 1, id: "sedan", level: 20, category: "street", icon: "🚗", accent: "#ef4444",
		defaultName: "City Sedan", paintable: true, pose: "sit", sfxType: "car_horn",
		spec: { kind: "burger_glb", modelName: "Vehicle_Sedan" }
	},
	{
		code: 2, id: "van", level: 30, category: "street", icon: "🚐", accent: "#f59e0b",
		defaultName: "Delivery Van", paintable: true, pose: "sit", sfxType: "car_horn",
		spec: { kind: "burger_glb", modelName: "Vehicle_Van" }
	},
	{
		code: 3, id: "mgs_box", level: 10, category: "stealth", icon: "📦", accent: "#d97706",
		defaultName: "Tactical Cardboard Box", paintable: false, pose: "none", hidePlayer: true, sfxType: "mgs_alert",
		spec: { kind: "procedural", builder: "mgsBox" }
	},
	{
		code: 4, id: "shopping_cart", level: 15, category: "fun", icon: "🛒", accent: "#94a3b8",
		defaultName: "Supermarket Cart", paintable: true, pose: "sit", sfxType: "bell",
		spec: { kind: "procedural", builder: "shoppingCart" }
	},
	{
		code: 5, id: "spring_rider", level: 25, category: "fun", icon: "🎠", accent: "#fb7185",
		defaultName: "Playground Spring Rider", paintable: false, pose: "sit", sfxType: "boing",
		spec: { kind: "glb", url: "/models/playground/playground-spring-rider.glb", targetHeight: 1.05, seatOffsetY: 0.72, rockAmp: 0.16 }
	},
	{
		code: 6, id: "scooter", level: 35, category: "street", icon: "🛵", accent: "#38bdf8",
		defaultName: "Retro Street Scooter", paintable: true, pose: "sit", sfxType: "scooter",
		spec: { kind: "procedural", builder: "scooter" }
	},
	{
		code: 7, id: "duck_floatie", level: 40, category: "fun", icon: "🦆", accent: "#facc15",
		defaultName: "Giant Duck Floatie", paintable: false, pose: "sit", sfxType: "quack",
		spec: { kind: "procedural", builder: "duckFloatie" }
	},
	{
		code: 8, id: "sports_coupe", level: 45, category: "street", icon: "🏎️", accent: "#f43f5e",
		defaultName: "GT Turbo Coupe", paintable: true, pose: "sit", sfxType: "car_horn",
		spec: { kind: "procedural", builder: "sportsCoupe" }
	},
	{
		code: 9, id: "police_cruiser", level: 50, category: "street", icon: "🚓", accent: "#3b82f6",
		defaultName: "Monatium Police Cruiser", paintable: false, pose: "sit", milestone: true, sfxType: "siren",
		spec: { kind: "procedural", builder: "policeCruiser" }
	},
	{
		code: 10, id: "magic_broom", level: 55, category: "air", icon: "🧹", accent: "#a855f7",
		defaultName: "Enchanted Witch Broom", paintable: false, pose: "sit", sfxType: "magic",
		spec: { kind: "procedural", builder: "magicBroom" }
	},
	{
		code: 11, id: "hoverboard", level: 60, category: "air", icon: "🛹", accent: "#06b6d4",
		defaultName: "Cyber Neon Hoverboard", paintable: true, pose: "stand", sfxType: "scifi",
		spec: { kind: "procedural", builder: "hoverboard" }
	},
	{
		code: 12, id: "monster_truck", level: 65, category: "street", icon: "🚚", accent: "#ea580c",
		defaultName: "Crusher Monster Truck", paintable: true, pose: "sit", sfxType: "car_horn",
		spec: { kind: "procedural", builder: "monsterTruck" }
	},
	{
		code: 13, id: "rocket_kart", level: 70, category: "street", icon: "🏁", accent: "#ef4444",
		defaultName: "Pumpkin Rocket Racer", paintable: false, pose: "sit", sfxType: "turbo",
		spec: { kind: "glb", url: "/models/racing/racer_rocket.glb", targetLength: 2.35, seatOffsetY: 0.78, flameZ: -1.18, flameY: 0.42 }
	},
	{
		code: 14, id: "mini_tank", level: 75, category: "street", icon: "💣", accent: "#65a30d",
		defaultName: "Pocket Battle Tank", paintable: true, pose: "sit", sfxType: "cannon",
		spec: { kind: "procedural", builder: "miniTank" }
	},
	{
		code: 15, id: "santa_sleigh", level: 10, category: "air", icon: "🛷", accent: "#dc2626",
		defaultName: "Flying Santa Sleigh", paintable: false, pose: "sit", sfxType: "magic",
		spec: { kind: "glb", url: "/models/winter-town/santa-sleigh-set.glb", fallbackUrl: "/models/winter-town/santa-sleigh-flying.glb", targetLength: 4.0, keepLocalZ: true, hoverY: 0.36, hoverAmp: 0.10, seatOffsetY: 0.88 }
	},
	{
		code: 16, id: "town_train", level: 85, category: "street", icon: "🚂", accent: "#16a34a",
		defaultName: "Worldtree Express Train", paintable: false, pose: "sit", sfxType: "train",
		spec: { kind: "glb", url: "/models/town-train/worldtree-town-train.glb", targetLength: 2.95, seatOffsetY: 1.38, chugAmp: 0.045 }
	},
	{
		code: 17, id: "ufo_saucer", level: 90, category: "air", icon: "🛸", accent: "#22d3ee",
		defaultName: "Alien Flying Saucer", paintable: true, pose: "sit", sfxType: "scifi",
		spec: { kind: "procedural", builder: "ufoSaucer" }
	},
	{
		code: 18, id: "nimbus_cloud", level: 95, category: "air", icon: "☁️", accent: "#fde047",
		defaultName: "Golden Nimbus Cloud", paintable: false, pose: "stand", sfxType: "magic",
		spec: { kind: "procedural", builder: "nimbusCloud" }
	},
	{
		code: 19, id: "battlecruiser", level: 100, category: "air", icon: "🚀", accent: "#f59e0b",
		defaultName: "Galactic Battlecruiser", paintable: false, pose: "stand", milestone: true, sfxType: "scifi",
		spec: { kind: "glb", url: "/models/battlecruiser/battlecruiser.opt.glb", targetLength: 3.45, hoverY: 0.58, hoverAmp: 0.12, seatOffsetY: 1.28 }
	},
	// --- 35 FUNNY, STEALTH, UTILITY & FANTASY VEHICLES (BALANCED SPREAD LV 12 -> 100) ---
	{
		code: 20, id: "chicken_mech", level: 100, category: "street", icon: "🦾", accent: "#64748b",
		defaultName: "Bipedal Chicken-Walker Mech", paintable: true, pose: "sit", milestone: true, sfxType: "mech",
		spec: { kind: "procedural", builder: "chickenMech" }
	},
	{
		code: 21, id: "chibi_heli", level: 97, category: "air", icon: "🚁", accent: "#ef4444",
		defaultName: "Chibi Attack Helicopter", paintable: true, pose: "sit", sfxType: "heli",
		spec: { kind: "procedural", builder: "chibiHeli" }
	},
	{
		code: 22, id: "pirate_galleon", level: 94, category: "air", icon: "⛵", accent: "#92400e",
		defaultName: "Mini Pirate Galleon", paintable: false, pose: "stand", sfxType: "cannon",
		spec: { kind: "procedural", builder: "pirateGalleon" }
	},
	{
		code: 23, id: "hot_air_balloon", level: 87, category: "air", icon: "🎈", accent: "#ec4899",
		defaultName: "Mini Hot Air Balloon", paintable: true, pose: "stand", sfxType: "magic",
		spec: { kind: "procedural", builder: "hotAirBalloon" }
	},
	{
		code: 24, id: "magic_carpet", level: 92, category: "air", icon: "🧞", accent: "#a855f7",
		defaultName: "Flying Magic Carpet", paintable: false, pose: "stand", sfxType: "magic",
		spec: { kind: "procedural", builder: "magicCarpet" }
	},
	{
		code: 25, id: "cyber_lightcycle", level: 83, category: "street", icon: "🏍️", accent: "#06b6d4",
		defaultName: "Neon Cyberpunk Lightcycle", paintable: true, pose: "sit", sfxType: "scifi",
		spec: { kind: "procedural", builder: "cyberLightcycle" }
	},
	{
		code: 26, id: "jet_turtle", level: 79, category: "air", icon: "🐢", accent: "#16a34a",
		defaultName: "Jet-Boosted Turtle", paintable: false, pose: "sit", sfxType: "turbo",
		spec: { kind: "procedural", builder: "jetTurtle" }
	},
	{
		code: 27, id: "paper_airplane", level: 76, category: "air", icon: "✈️", accent: "#f8fafc",
		defaultName: "Giant Paper Airplane", paintable: false, pose: "stand", sfxType: "magic",
		spec: { kind: "procedural", builder: "paperAirplane" }
	},
	{
		code: 28, id: "land_shark", level: 72, category: "fun", icon: "🦈", accent: "#64748b",
		defaultName: "Land Shark Fin", paintable: false, pose: "sit", sfxType: "jaws",
		spec: { kind: "procedural", builder: "landShark" }
	},
	{
		code: 29, id: "bouncy_frog", level: 64, category: "fun", icon: "🐸", accent: "#22c55e",
		defaultName: "Giant Bouncy Frog", paintable: false, pose: "sit", sfxType: "ribbit",
		spec: { kind: "procedural", builder: "bouncyFrog" }
	},
	{
		code: 30, id: "stealth_moai", level: 69, category: "stealth", icon: "🗿", accent: "#94a3b8",
		defaultName: "Moai Stone Head", paintable: false, pose: "none", hidePlayer: true, sfxType: "vine_boom",
		spec: { kind: "procedural", builder: "stealthMoai" }
	},
	{
		code: 31, id: "golden_toilet", level: 67, category: "fun", icon: "🚽", accent: "#facc15",
		defaultName: "Golden Turbo Toilet", paintable: false, pose: "sit", sfxType: "flush",
		spec: { kind: "procedural", builder: "goldenToilet" }
	},
	{
		code: 32, id: "grand_piano", level: 62, category: "fun", icon: "🎹", accent: "#1e293b",
		defaultName: "Rolling Grand Piano", paintable: false, pose: "sit", sfxType: "piano",
		spec: { kind: "procedural", builder: "grandPiano" }
	},
	{
		code: 33, id: "burger_mobile", level: 57, category: "street", icon: "🍔", accent: "#f59e0b",
		defaultName: "Cheeseburger Patty-Mobile", paintable: false, pose: "sit", sfxType: "car_horn",
		spec: { kind: "procedural", builder: "burgerMobile" }
	},
	{
		code: 34, id: "hotdog_mobile", level: 49, category: "street", icon: "🌭", accent: "#ea580c",
		defaultName: "Giant Hot Dog Mobile", paintable: false, pose: "sit", sfxType: "car_horn",
		spec: { kind: "procedural", builder: "hotdogMobile" }
	},
	{
		code: 35, id: "flying_bed", level: 59, category: "air", icon: "🛏️", accent: "#818cf8",
		defaultName: "Hovering Comfy Bed", paintable: true, pose: "sit", sfxType: "magic",
		spec: { kind: "procedural", builder: "flyingBed" }
	},
	{
		code: 36, id: "fire_engine", level: 54, category: "street", icon: "🚒", accent: "#dc2626",
		defaultName: "Fire Engine", paintable: false, pose: "sit", sfxType: "siren",
		spec: { kind: "procedural", builder: "fireEngine" }
	},
	{
		code: 37, id: "ambulance", level: 52, category: "street", icon: "🚑", accent: "#f8fafc",
		defaultName: "Chibi Ambulance", paintable: false, pose: "sit", sfxType: "siren",
		spec: { kind: "procedural", builder: "ambulance" }
	},
	{
		code: 38, id: "ice_cream_truck", level: 48, category: "street", icon: "🍦", accent: "#f472b6",
		defaultName: "Ice Cream Truck", paintable: true, pose: "sit", sfxType: "ice_cream",
		spec: { kind: "procedural", builder: "iceCreamTruck" }
	},
	{
		code: 39, id: "school_bus", level: 46, category: "street", icon: "🚌", accent: "#eab308",
		defaultName: "Mini Yellow School Bus", paintable: false, pose: "sit", sfxType: "car_horn",
		spec: { kind: "procedural", builder: "schoolBus" }
	},
	{
		code: 40, id: "bubble_bathtub", level: 43, category: "fun", icon: "🛁", accent: "#7dd3fc",
		defaultName: "Rolling Bubble Bathtub", paintable: false, pose: "sit", sfxType: "quack",
		spec: { kind: "procedural", builder: "bubbleBathtub" }
	},
	{
		code: 41, id: "giant_roomba", level: 38, category: "fun", icon: "🤖", accent: "#22c55e",
		defaultName: "Giant Robot Vacuum", paintable: true, pose: "sit", sfxType: "scifi",
		spec: { kind: "procedural", builder: "giantRoomba" }
	},
	{
		code: 42, id: "swivel_chair", level: 19, category: "fun", icon: "🪑", accent: "#ef4444",
		defaultName: "Spinning Office Swivel Chair", paintable: true, pose: "sit", sfxType: "squeak",
		spec: { kind: "procedural", builder: "swivelChair" }
	},
	{
		code: 43, id: "banana_car", level: 36, category: "street", icon: "🍌", accent: "#facc15",
		defaultName: "Giant Banana Car", paintable: false, pose: "sit", sfxType: "car_horn",
		spec: { kind: "procedural", builder: "bananaCar" }
	},
	{
		code: 44, id: "sneaker_car", level: 28, category: "street", icon: "👟", accent: "#ef4444",
		defaultName: "Giant Sneaker Car", paintable: true, pose: "sit", sfxType: "squeak",
		spec: { kind: "procedural", builder: "sneakerCar" }
	},
	{
		code: 45, id: "watermelon_boat", level: 32, category: "fun", icon: "🍉", accent: "#f43f5e",
		defaultName: "Watermelon Slice Glider", paintable: false, pose: "sit", sfxType: "boing",
		spec: { kind: "procedural", builder: "watermelonBoat" }
	},
	{
		code: 46, id: "mini_forklift", level: 41, category: "street", icon: "🏗️", accent: "#facc15",
		defaultName: "Forklift Certified", paintable: true, pose: "sit", sfxType: "scooter",
		spec: { kind: "procedural", builder: "miniForklift" }
	},
	{
		code: 47, id: "farm_tractor", level: 34, category: "street", icon: "🚜", accent: "#16a34a",
		defaultName: "Farm Tractor", paintable: true, pose: "sit", sfxType: "car_horn",
		spec: { kind: "procedural", builder: "farmTractor" }
	},
	{
		code: 48, id: "penny_farthing", level: 24, category: "street", icon: "🚲", accent: "#b45309",
		defaultName: "Vintage Penny-Farthing", paintable: true, pose: "sit", sfxType: "bell",
		spec: { kind: "procedural", builder: "pennyFarthing" }
	},
	{
		code: 49, id: "stealth_gift", level: 29, category: "stealth", icon: "🎁", accent: "#ec4899",
		defaultName: "Mystery Gift Box", paintable: true, pose: "none", hidePlayer: true, sfxType: "mgs_alert",
		spec: { kind: "procedural", builder: "stealthGift" }
	},
	{
		code: 50, id: "stealth_snowman", level: 26, category: "stealth", icon: "⛄", accent: "#bae6fd",
		defaultName: "Suspicious Snowman", paintable: false, pose: "none", hidePlayer: true, sfxType: "boing",
		spec: { kind: "procedural", builder: "stealthSnowman" }
	},
	{
		code: 51, id: "stealth_trashcan", level: 22, category: "stealth", icon: "🗑️", accent: "#94a3b8",
		defaultName: "Alley Trash Can", paintable: false, pose: "none", hidePlayer: true, sfxType: "clang",
		spec: { kind: "procedural", builder: "stealthTrashcan" }
	},
	{
		code: 52, id: "stealth_barrel", level: 17, category: "stealth", icon: "🛢️", accent: "#92400e",
		defaultName: "Pirate Wooden Barrel", paintable: false, pose: "none", hidePlayer: true, sfxType: "mgs_alert",
		spec: { kind: "procedural", builder: "stealthBarrel" }
	},
	{
		code: 53, id: "stealth_cone", level: 14, category: "stealth", icon: "🚧", accent: "#f97316",
		defaultName: "Oversized Traffic Cone", paintable: false, pose: "none", hidePlayer: true, sfxType: "mgs_alert",
		spec: { kind: "procedural", builder: "stealthCone" }
	},
	{
		code: 54, id: "stealth_bush", level: 12, category: "stealth", icon: "🌿", accent: "#22c55e",
		defaultName: "Stealth Bush", paintable: false, pose: "none", hidePlayer: true, sfxType: "mgs_alert",
		spec: { kind: "procedural", builder: "stealthBush" }
	},
	// --- 46 EXPANSION VEHICLES (STREET, STEALTH, FUN & AIR — REACHING 100 TOTAL!) ---
	{
		code: 55, id: "skateboard", level: 1, category: "fun", icon: "🛹", accent: "#f97316",
		defaultName: "Classic Street Skateboard", paintable: true, pose: "stand", sfxType: "squeak",
		spec: { kind: "procedural", builder: "skateboard" }
	},
	{
		code: 56, id: "red_wagon", level: 2, category: "fun", icon: "🧸", accent: "#ef4444",
		defaultName: "Little Red Toy Wagon", paintable: true, pose: "sit", sfxType: "squeak",
		spec: { kind: "procedural", builder: "redWagon" }
	},
	{
		code: 57, id: "tricycle", level: 3, category: "street", icon: "🚲", accent: "#f43f5e",
		defaultName: "Giant Kid's Tricycle", paintable: true, pose: "sit", sfxType: "bell",
		spec: { kind: "procedural", builder: "tricycle" }
	},
	{
		code: 58, id: "stealth_plant", level: 4, category: "stealth", icon: "🌵", accent: "#22c55e",
		defaultName: "Stealth Potted Cactus", paintable: true, pose: "none", hidePlayer: true, sfxType: "mgs_alert",
		spec: { kind: "procedural", builder: "stealthPlant" }
	},
	{
		code: 59, id: "bumper_car", level: 5, category: "street", icon: "🎡", accent: "#ec4899",
		defaultName: "Carnival Bumper Car", paintable: true, pose: "sit", sfxType: "arcade",
		spec: { kind: "procedural", builder: "bumperCar" }
	},
	{
		code: 60, id: "stealth_mailbox", level: 6, category: "stealth", icon: "📮", accent: "#dc2626",
		defaultName: "Suspicious Postbox", paintable: true, pose: "none", hidePlayer: true, sfxType: "clang",
		spec: { kind: "procedural", builder: "stealthMailbox" }
	},
	{
		code: 61, id: "go_kart", level: 8, category: "street", icon: "🏎️", accent: "#ef4444",
		defaultName: "Turbo Drift Go-Kart", paintable: true, pose: "sit", sfxType: "turbo",
		spec: { kind: "procedural", builder: "goKart" }
	},
	{
		code: 62, id: "stealth_hydrant", level: 9, category: "stealth", icon: "🚨", accent: "#ef4444",
		defaultName: "Sneaky Fire Hydrant", paintable: false, pose: "none", hidePlayer: true, sfxType: "flush",
		spec: { kind: "procedural", builder: "stealthHydrant" }
	},
	{
		code: 63, id: "stealth_onigiri", level: 11, category: "stealth", icon: "🍙", accent: "#f8fafc",
		defaultName: "Tactical Onigiri Riceball", paintable: false, pose: "none", hidePlayer: true, sfxType: "chomp",
		spec: { kind: "procedural", builder: "stealthOnigiri" }
	},
	{
		code: 64, id: "tuk_tuk", level: 13, category: "street", icon: "🛺", accent: "#10b981",
		defaultName: "Street Auto-Rickshaw", paintable: true, pose: "sit", sfxType: "scooter",
		spec: { kind: "procedural", builder: "tukTuk" }
	},
	{
		code: 65, id: "pizza_slice", level: 16, category: "fun", icon: "🍕", accent: "#f59e0b",
		defaultName: "Giant Pepperoni Pizza Slice", paintable: false, pose: "sit", sfxType: "chomp",
		spec: { kind: "procedural", builder: "pizzaSlice" }
	},
	{
		code: 66, id: "stealth_tp_roll", level: 18, category: "stealth", icon: "🧻", accent: "#f8fafc",
		defaultName: "Giant Toilet Paper Roll", paintable: false, pose: "none", hidePlayer: true, sfxType: "squeak",
		spec: { kind: "procedural", builder: "stealthTpRoll" }
	},
	{
		code: 67, id: "yellow_taxi", level: 21, category: "street", icon: "🚕", accent: "#eab308",
		defaultName: "Metro Checker Taxi", paintable: false, pose: "sit", sfxType: "car_horn",
		spec: { kind: "procedural", builder: "yellowTaxi" }
	},
	{
		code: 68, id: "stealth_pumpkin", level: 23, category: "stealth", icon: "🎃", accent: "#f97316",
		defaultName: "Spooky Jack-o'-Lantern", paintable: false, pose: "none", hidePlayer: true, sfxType: "mgs_alert",
		spec: { kind: "procedural", builder: "stealthPumpkin" }
	},
	{
		code: 69, id: "beach_buggy", level: 27, category: "street", icon: "🏖️", accent: "#06b6d4",
		defaultName: "Dune Beach Buggy", paintable: true, pose: "sit", sfxType: "turbo",
		spec: { kind: "procedural", builder: "beachBuggy" }
	},
	{
		code: 70, id: "stealth_tent", level: 31, category: "stealth", icon: "⛺", accent: "#16a34a",
		defaultName: "Sneaky Camping Tent", paintable: true, pose: "none", hidePlayer: true, sfxType: "mgs_alert",
		spec: { kind: "procedural", builder: "stealthTent" }
	},
	{
		code: 71, id: "vintage_beetle", level: 33, category: "street", icon: "🐞", accent: "#fb7185",
		defaultName: "Retro Bug Convertible", paintable: true, pose: "sit", sfxType: "car_horn",
		spec: { kind: "procedural", builder: "vintageBeetle" }
	},
	{
		code: 72, id: "teacup_ride", level: 37, category: "fun", icon: "☕", accent: "#f472b6",
		defaultName: "Spinning Carnival Teacup", paintable: true, pose: "sit", sfxType: "bell",
		spec: { kind: "procedural", builder: "teacupRide" }
	},
	{
		code: 73, id: "stealth_chest", level: 39, category: "stealth", icon: "💰", accent: "#d97706",
		defaultName: "Mimic Treasure Chest", paintable: false, pose: "none", hidePlayer: true, sfxType: "gong",
		spec: { kind: "procedural", builder: "stealthChest" }
	},
	{
		code: 74, id: "taco_truck", level: 42, category: "street", icon: "🌮", accent: "#f59e0b",
		defaultName: "Street Taco Food Truck", paintable: true, pose: "sit", sfxType: "chomp",
		spec: { kind: "procedural", builder: "tacoTruck" }
	},
	{
		code: 75, id: "ramen_bowl", level: 44, category: "fun", icon: "🍜", accent: "#dc2626",
		defaultName: "Steaming Ramen Bowl", paintable: false, pose: "sit", sfxType: "chomp",
		spec: { kind: "procedural", builder: "ramenBowl" }
	},
	{
		code: 76, id: "tow_truck", level: 47, category: "street", icon: "🔧", accent: "#eab308",
		defaultName: "Heavy Tow Truck", paintable: true, pose: "sit", sfxType: "airhorn",
		spec: { kind: "procedural", builder: "towTruck" }
	},
	{
		code: 77, id: "stealth_washer", level: 51, category: "stealth", icon: "🌀", accent: "#38bdf8",
		defaultName: "Spin-Cycle Washing Machine", paintable: false, pose: "none", hidePlayer: true, sfxType: "flush",
		spec: { kind: "procedural", builder: "stealthWasher" }
	},
	{
		code: 78, id: "camper_van", level: 53, category: "street", icon: "🚐", accent: "#14b8a6",
		defaultName: "Retro Surf Camper Van", paintable: true, pose: "sit", sfxType: "car_horn",
		spec: { kind: "procedural", builder: "camperVan" }
	},
	{
		code: 79, id: "corgi_ride", level: 56, category: "fun", icon: "🐕", accent: "#f59e0b",
		defaultName: "Chonky Corgi Ride", paintable: false, pose: "sit", sfxType: "bark",
		spec: { kind: "procedural", builder: "corgiRide" }
	},
	{
		code: 80, id: "muscle_car", level: 58, category: "street", icon: "🔥", accent: "#dc2626",
		defaultName: "Classic V8 Muscle Car", paintable: true, pose: "sit", sfxType: "drift",
		spec: { kind: "procedural", builder: "muscleCar" }
	},
	{
		code: 81, id: "stealth_vending", level: 61, category: "stealth", icon: "🥤", accent: "#ef4444",
		defaultName: "Japanese Vending Machine", paintable: true, pose: "none", hidePlayer: true, sfxType: "vending",
		spec: { kind: "procedural", builder: "stealthVending" }
	},
	{
		code: 82, id: "double_bus", level: 63, category: "street", icon: "🚌", accent: "#dc2626",
		defaultName: "London Double-Decker Bus", paintable: true, pose: "sit", sfxType: "airhorn",
		spec: { kind: "procedural", builder: "doubleBus" }
	},
	{
		code: 83, id: "hamster_ball", level: 66, category: "fun", icon: "🐹", accent: "#38bdf8",
		defaultName: "Giant Rolling Hamster Ball", paintable: true, pose: "stand", sfxType: "squeak",
		spec: { kind: "procedural", builder: "hamsterBall" }
	},
	{
		code: 84, id: "drift_jdm", level: 68, category: "street", icon: "⚡", accent: "#a855f7",
		defaultName: "Midnight Street Drift Tuner", paintable: true, pose: "sit", sfxType: "drift",
		spec: { kind: "procedural", builder: "driftJdm" }
	},
	{
		code: 85, id: "steamroller", level: 71, category: "street", icon: "⚠️", accent: "#eab308",
		defaultName: "Heavy Road Steamroller", paintable: false, pose: "sit", sfxType: "airhorn",
		spec: { kind: "procedural", builder: "steamroller" }
	},
	{
		code: 86, id: "stealth_arcade", level: 73, category: "stealth", icon: "🕹️", accent: "#8b5cf6",
		defaultName: "Retro Arcade Cabinet", paintable: true, pose: "none", hidePlayer: true, sfxType: "arcade",
		spec: { kind: "procedural", builder: "stealthArcade" }
	},
	{
		code: 87, id: "cement_mixer", level: 74, category: "street", icon: "🚧", accent: "#f97316",
		defaultName: "Spinning Cement Mixer", paintable: true, pose: "sit", sfxType: "airhorn",
		spec: { kind: "procedural", builder: "cementMixer" }
	},
	{
		code: 88, id: "gaming_chair", level: 77, category: "fun", icon: "🎮", accent: "#ec4899",
		defaultName: "RGB Pro Gaming Throne", paintable: true, pose: "sit", sfxType: "arcade",
		spec: { kind: "procedural", builder: "gamingChair" }
	},
	{
		code: 89, id: "biplane", level: 78, category: "air", icon: "✈️", accent: "#dc2626",
		defaultName: "Stunt Red Baron Biplane", paintable: true, pose: "sit", sfxType: "propeller",
		spec: { kind: "procedural", builder: "biplane" }
	},
	{
		code: 90, id: "stretch_limo", level: 81, category: "street", icon: "🎩", accent: "#1e293b",
		defaultName: "VIP Stretch Limousine", paintable: true, pose: "sit", sfxType: "airhorn",
		spec: { kind: "procedural", builder: "stretchLimo" }
	},
	{
		code: 91, id: "giant_capybara", level: 82, category: "fun", icon: "🍊", accent: "#b45309",
		defaultName: "Chill Yuzu Capybara", paintable: false, pose: "sit", sfxType: "capy",
		spec: { kind: "procedural", builder: "giantCapybara" }
	},
	{
		code: 92, id: "swat_van", level: 84, category: "street", icon: "🛡️", accent: "#1e3a8a",
		defaultName: "Armored Tactical Van", paintable: false, pose: "sit", sfxType: "siren",
		spec: { kind: "procedural", builder: "swatVan" }
	},
	{
		code: 93, id: "stealth_pillar", level: 86, category: "stealth", icon: "🏛️", accent: "#e2e8f0",
		defaultName: "Ancient Marble Pillar", paintable: false, pose: "none", hidePlayer: true, sfxType: "vine_boom",
		spec: { kind: "procedural", builder: "stealthPillar" }
	},
	{
		code: 94, id: "cyber_pickup", level: 88, category: "street", icon: "📐", accent: "#94a3b8",
		defaultName: "Low-Poly Cyber Pickup", paintable: true, pose: "sit", sfxType: "scifi",
		spec: { kind: "procedural", builder: "cyberPickup" }
	},
	{
		code: 95, id: "rocket_sled", level: 89, category: "air", icon: "🚀", accent: "#ef4444",
		defaultName: "Twin-Turbo Rocket Sled", paintable: true, pose: "sit", sfxType: "turbo",
		spec: { kind: "procedural", builder: "rocketSled" }
	},
	{
		code: 96, id: "formula_one", level: 91, category: "street", icon: "🏁", accent: "#dc2626",
		defaultName: "Grand Prix F1 Racer", paintable: true, pose: "sit", milestone: true, sfxType: "drift",
		spec: { kind: "procedural", builder: "formulaOne" }
	},
	{
		code: 97, id: "zeppelin", level: 93, category: "air", icon: "🎈", accent: "#d97706",
		defaultName: "Steampunk Sky Zeppelin", paintable: true, pose: "sit", sfxType: "propeller",
		spec: { kind: "procedural", builder: "zeppelin" }
	},
	{
		code: 98, id: "crescent_moon", level: 96, category: "air", icon: "🌙", accent: "#fde047",
		defaultName: "Dreamy Crescent Moon", paintable: false, pose: "sit", sfxType: "magic",
		spec: { kind: "procedural", builder: "crescentMoon" }
	},
	{
		code: 99, id: "royal_throne", level: 98, category: "fun", icon: "👑", accent: "#facc15",
		defaultName: "Royal Golden Throne", paintable: true, pose: "sit", milestone: true, sfxType: "gong",
		spec: { kind: "procedural", builder: "royalThrone" }
	},
	{
		code: 100, id: "starfighter", level: 99, category: "air", icon: "⭐", accent: "#38bdf8",
		defaultName: "Orbital Starfighter", paintable: true, pose: "sit", milestone: true, sfxType: "scifi",
		spec: { kind: "procedural", builder: "starfighter" }
	},
	{
		code: 101, id: "uifi_frog", level: 50, category: "stealth", icon: "🐸", accent: "#f9a8d4",
		defaultName: "Ui-Fi Frog (Wi-Fi)", paintable: false, pose: "none", hidePlayer: true, milestone: true, sfxType: "uifi",
		spec: { kind: "procedural", builder: "uifiFrog" }
	},
	{
		code: 102, id: "epicon", level: 40, category: "stealth", icon: "🦄", accent: "#f5b3cf",
		defaultName: "Epicon", paintable: false, pose: "none", hidePlayer: true, milestone: true, sfxType: "bell",
		spec: { kind: "procedural", builder: "epicon" }
	},
	{
		code: 103, id: "melun", level: 1, category: "stealth", icon: "🍈", accent: "#d0e3aa",
		defaultName: "Melun", paintable: false, pose: "none", hidePlayer: true, milestone: true, sfxType: "boing",
		spec: { kind: "procedural", builder: "melun" }
	},
	{
		code: 104, id: "uni", level: 20, category: "stealth", icon: "🌹", accent: "#9291aa",
		defaultName: "Uni", paintable: false, pose: "none", hidePlayer: true, milestone: true, sfxType: "magic",
		spec: { kind: "procedural", builder: "uni" }
	},
	{
		code: 105, id: "kidian", level: 30, category: "stealth", icon: "🐉", accent: "#766a80",
		defaultName: "Kidian?", paintable: false, pose: "none", hidePlayer: true, milestone: true, sfxType: "boing",
		spec: { kind: "procedural", builder: "kidian" }
	},
	{
		code: 106, id: "xion", level: 10, category: "stealth", icon: "🍞", accent: "#f1cb6f",
		defaultName: "Xion?", paintable: false, pose: "none", hidePlayer: true, milestone: true, sfxType: "magic",
		spec: { kind: "procedural", builder: "xion" }
	},
	{
		code: 107, id: "urorong", level: 50, category: "stealth", icon: "🐍", accent: "#b90e26",
		defaultName: "우로롱 (Urorong)", paintable: false, pose: "none", hidePlayer: true, milestone: true, sfxType: "boing",
		spec: { kind: "procedural", builder: "urorong" }
	},
	// Former character skins keep their pet variants and use new, stable vehicle codes.
	...(typeof SPKMOD_SPEAKOV_NEW_CHARACTERS === "undefined" ? [] : [...SPKMOD_SPEAKOV_NEW_CHARACTERS, ...SPKMOD_SPEAKOV_ADDITIONAL_CHARACTERS].filter(character => character.vehicleCode).map(character => ({
		code: character.vehicleCode, id: character.id, level: character.level, category: "stealth",
		icon: character.icon, accent: character.accent, defaultName: character.name,
		paintable: false, pose: "none", hidePlayer: true, sfxType: "mgs_alert",
		spec: { kind: "glb", url: character.url, targetHeight: character.vehicleHeight, yawOffset: character.yawOffset,
			centerHorizontally: false, modelAnimations: true }
	}))),
	// Append DarkNet collection vehicle with unused code 116
	{
		code: 116, id: "darknet_hoverboard", level: 25, category: "hover", icon: "🛹", accent: "#f494d4",
		defaultName: "DarkNet Cyber Hoverboard", paintable: true, pose: "stand", hidePlayer: false, milestone: true, sfxType: "magic",
		spec: { kind: "procedural", builder: "darknetHoverboard" }
	},
	// --- HIDE & SEEK DRIVEABLE / RIDEABLE VEHICLES (CODES 117-127, SPREAD LV 6 -> 98) ---
	{
		code: 117, id: "hs_sled_small", level: 6, category: "fun", icon: "🛷", accent: "#ef4444",
		defaultName: "Winter Wooden Sled", paintable: false, pose: "sit", sfxType: "squeak",
		spec: { kind: "glb", url: "/models/hide-seek/sled-small.glb", targetLength: 1.8, seatOffsetY: 0.38 }
	},
	{
		code: 118, id: "hs_shopping_cart", level: 12, category: "fun", icon: "🛒", accent: "#94a3b8",
		defaultName: "Hide & Seek Market Cart", paintable: false, pose: "sit", sfxType: "clang",
		spec: { kind: "glb", url: "/models/hide-seek/shopping-cart.glb", targetLength: 1.7, seatOffsetY: 0.68 }
	},
	{
		code: 119, id: "hs_handcart", level: 20, category: "fun", icon: "🛞", accent: "#b45309",
		defaultName: "Wooden Handcart", paintable: false, pose: "sit", sfxType: "clang",
		spec: { kind: "glb", url: "/models/hide-seek/handcart.glb", targetLength: 1.9, seatOffsetY: 0.52, yawOffset: Math.PI / 2 }
	},
	{
		code: 120, id: "hs_rocking_horse", level: 28, category: "fun", icon: "🐴", accent: "#d97706",
		defaultName: "Festive Rocking Horse", paintable: false, pose: "sit", sfxType: "boing",
		spec: { kind: "glb", url: "/models/hide-seek/rocking-horse.glb", targetLength: 1.6, seatOffsetY: 0.68, yawOffset: Math.PI / 2, rockAmp: 0.08 }
	},
	{
		code: 121, id: "hs_spinning_top", level: 36, category: "fun", icon: "🪀", accent: "#f43f5e",
		defaultName: "Giant Spinning Top", paintable: false, pose: "stand", sfxType: "boing",
		spec: { kind: "glb", url: "/models/hide-seek/spinning-top.glb", targetLength: 1.6, seatOffsetY: 0.55 }
	},
	{
		code: 122, id: "hs_city_taxi", level: 46, category: "street", icon: "🚕", accent: "#facc15",
		defaultName: "City Yellow Taxi", paintable: false, pose: "sit", sfxType: "car_horn",
		spec: { kind: "glb", url: "/models/hide-seek/city/taxi.glb", targetLength: 2.6, seatOffsetY: 0.85 }
	},
	{
		code: 123, id: "hs_toy_train", level: 56, category: "fun", icon: "🚂", accent: "#22c55e",
		defaultName: "Mini Toy Train", paintable: false, pose: "sit", sfxType: "bell",
		spec: { kind: "glb", url: "/models/hide-seek/toy-train.glb", targetLength: 2.0, seatOffsetY: 0.65, yawOffset: Math.PI / 2, chugAmp: 0.04 }
	},
	{
		code: 124, id: "hs_organ_cart", level: 66, category: "fun", icon: "🎹", accent: "#a855f7",
		defaultName: "Street Organ Cart", paintable: false, pose: "stand", sfxType: "bell",
		spec: { kind: "glb", url: "/models/hide-seek/organ-cart.glb", targetLength: 2.0, seatOffsetY: 0.72 }
	},
	{
		code: 125, id: "hs_delivery_truck", level: 78, category: "street", icon: "🚚", accent: "#3b82f6",
		defaultName: "City Delivery Truck", paintable: false, pose: "sit", sfxType: "car_horn",
		spec: { kind: "glb", url: "/models/hide-seek/city/delivery-truck.glb", targetLength: 3.0, seatOffsetY: 1.05 }
	},
	{
		code: 126, id: "hs_city_bus", level: 90, category: "street", icon: "🚌", accent: "#16a34a",
		defaultName: "Monatium City Bus", paintable: false, pose: "sit", sfxType: "car_horn",
		spec: { kind: "glb", url: "/models/hide-seek/city/city-bus.glb", targetLength: 3.4, seatOffsetY: 1.15 }
	},
	{
		code: 127, id: "hs_ice_swan", level: 98, category: "fun", icon: "🦢", accent: "#7dd3fc",
		defaultName: "Crystal Ice Swan", paintable: false, pose: "sit", sfxType: "magic",
		spec: { kind: "glb", url: "/models/hide-seek/ice-swan.glb", targetLength: 2.0, seatOffsetY: 0.65, hoverY: 0.06, hoverAmp: 0.03 }
	},
	// --- HIDE & SEEK STEALTH / HIDING VEHICLES (CODES 128-166, SPREAD LV 2 -> 99) ---
	{
		code: 128, id: "hs_traffic_cone", level: 2, category: "stealth", icon: "🚧", accent: "#f97316",
		defaultName: "Stealth Traffic Cone", paintable: false, pose: "none", hidePlayer: true, sfxType: "squeak",
		spec: { kind: "glb", url: "/models/hide-seek/traffic-cone.glb", targetHeight: 1.15 }
	},
	{
		code: 129, id: "hs_sack", level: 4, category: "stealth", icon: "💰", accent: "#b45309",
		defaultName: "Burlap Sack", paintable: false, pose: "none", hidePlayer: true, sfxType: "mgs_alert",
		spec: { kind: "glb", url: "/models/hide-seek/sack.glb", targetHeight: 1.1 }
	},
	{
		code: 130, id: "hs_gift_box_small", level: 7, category: "stealth", icon: "🎁", accent: "#ef4444",
		defaultName: "Small Gift Box", paintable: false, pose: "none", hidePlayer: true, sfxType: "squeak",
		spec: { kind: "glb", url: "/models/hide-seek/gift-box-small.glb", targetHeight: 1.0 }
	},
	{
		code: 131, id: "hs_apple_crate", level: 9, category: "stealth", icon: "🍎", accent: "#dc2626",
		defaultName: "Apple Crate", paintable: false, pose: "none", hidePlayer: true, sfxType: "clang",
		spec: { kind: "glb", url: "/models/hide-seek/apple-crate.glb", targetHeight: 1.05 }
	},
	{
		code: 132, id: "hs_holly_bush_small", level: 11, category: "stealth", icon: "🌿", accent: "#16a34a",
		defaultName: "Small Holly Bush", paintable: false, pose: "none", hidePlayer: true, sfxType: "mgs_alert",
		spec: { kind: "glb", url: "/models/hide-seek/holly-bush-small.glb", targetHeight: 1.1 }
	},
	{
		code: 133, id: "hs_crate_winter", level: 14, category: "stealth", icon: "📦", accent: "#92400e",
		defaultName: "Winter Wooden Crate", paintable: false, pose: "none", hidePlayer: true, sfxType: "clang",
		spec: { kind: "glb", url: "/models/hide-seek/crate-winter.glb", targetHeight: 1.15 }
	},
	{
		code: 134, id: "hs_barrel_winter", level: 16, category: "stealth", icon: "🛢️", accent: "#78350f",
		defaultName: "Winter Barrel", paintable: false, pose: "none", hidePlayer: true, sfxType: "clang",
		spec: { kind: "glb", url: "/models/hide-seek/barrel-winter.glb", targetHeight: 1.25 }
	},
	{
		code: 135, id: "hs_cardboard_stack", level: 19, category: "stealth", icon: "📦", accent: "#d97706",
		defaultName: "Cardboard Box Stack", paintable: false, pose: "none", hidePlayer: true, sfxType: "mgs_alert",
		spec: { kind: "glb", url: "/models/hide-seek/cardboard-stack.glb", targetHeight: 1.3 }
	},
	{
		code: 136, id: "hs_mailbox", level: 21, category: "stealth", icon: "📮", accent: "#dc2626",
		defaultName: "Winter Post Mailbox", paintable: false, pose: "none", hidePlayer: true, sfxType: "clang",
		spec: { kind: "glb", url: "/models/hide-seek/mailbox.glb", targetHeight: 1.45 }
	},
	{
		code: 137, id: "hs_trash_can_winter", level: 24, category: "stealth", icon: "🗑️", accent: "#64748b",
		defaultName: "Winter Trash Can", paintable: false, pose: "none", hidePlayer: true, sfxType: "clang",
		spec: { kind: "glb", url: "/models/hide-seek/trash-can-winter.glb", targetHeight: 1.25 }
	},
	{
		code: 138, id: "hs_rock_snow", level: 26, category: "stealth", icon: "🪨", accent: "#94a3b8",
		defaultName: "Snowy Boulder", paintable: false, pose: "none", hidePlayer: true, sfxType: "clang",
		spec: { kind: "glb", url: "/models/hide-seek/rock-snow.glb", targetLength: 1.6 }
	},
	{
		code: 139, id: "hs_gift_box_medium", level: 29, category: "stealth", icon: "🎁", accent: "#f43f5e",
		defaultName: "Medium Gift Box", paintable: false, pose: "none", hidePlayer: true, sfxType: "squeak",
		spec: { kind: "glb", url: "/models/hide-seek/gift-box-medium.glb", targetHeight: 1.2 }
	},
	{
		code: 140, id: "hs_sack_pile", level: 31, category: "stealth", icon: "🛍️", accent: "#a16207",
		defaultName: "Sack Pile", paintable: false, pose: "none", hidePlayer: true, sfxType: "mgs_alert",
		spec: { kind: "glb", url: "/models/hide-seek/sack-pile.glb", targetLength: 1.65 }
	},
	{
		code: 141, id: "hs_candy_cane_barrel", level: 34, category: "stealth", icon: "🍬", accent: "#ef4444",
		defaultName: "Candy Cane Barrel", paintable: false, pose: "none", hidePlayer: true, sfxType: "squeak",
		spec: { kind: "glb", url: "/models/hide-seek/candy-cane-barrel.glb", targetHeight: 1.35 }
	},
	{
		code: 142, id: "hs_blanket_chest", level: 37, category: "stealth", icon: "🧳", accent: "#92400e",
		defaultName: "Blanket Chest", paintable: false, pose: "none", hidePlayer: true, sfxType: "clang",
		spec: { kind: "glb", url: "/models/hide-seek/blanket-chest.glb", targetLength: 1.55 }
	},
	{
		code: 143, id: "hs_holly_bush_wide", level: 39, category: "stealth", icon: "🌲", accent: "#15803d",
		defaultName: "Wide Holly Bush", paintable: false, pose: "none", hidePlayer: true, sfxType: "mgs_alert",
		spec: { kind: "glb", url: "/models/hide-seek/holly-bush-wide.glb", targetLength: 1.9 }
	},
	{
		code: 144, id: "hs_doghouse", level: 42, category: "stealth", icon: "🐶", accent: "#b45309",
		defaultName: "Cozy Doghouse", paintable: false, pose: "none", hidePlayer: true, sfxType: "squeak",
		spec: { kind: "glb", url: "/models/hide-seek/doghouse.glb", targetHeight: 1.45 }
	},
	{
		code: 145, id: "hs_tarp_pile", level: 44, category: "stealth", icon: "🏕️", accent: "#475569",
		defaultName: "Tarp Cargo Pile", paintable: false, pose: "none", hidePlayer: true, sfxType: "mgs_alert",
		spec: { kind: "glb", url: "/models/hide-seek/tarp-pile.glb", targetLength: 1.9 }
	},
	{
		code: 146, id: "hs_penguin", level: 47, category: "stealth", icon: "🐧", accent: "#0ea5e9",
		defaultName: "Disguise Penguin", paintable: false, pose: "none", hidePlayer: true, sfxType: "squeak",
		spec: { kind: "glb", url: "/models/hide-seek/penguin.glb", targetHeight: 1.25 }
	},
	{
		code: 147, id: "hs_teddy_bear", level: 50, category: "stealth", icon: "🧸", accent: "#d97706",
		defaultName: "Giant Teddy Bear", paintable: false, pose: "none", hidePlayer: true, sfxType: "squeak",
		spec: { kind: "glb", url: "/models/hide-seek/teddy-bear.glb", targetHeight: 1.35 }
	},
	{
		code: 148, id: "hs_dumpster", level: 52, category: "stealth", icon: "♻️", accent: "#15803d",
		defaultName: "Street Dumpster", paintable: false, pose: "none", hidePlayer: true, sfxType: "clang",
		spec: { kind: "glb", url: "/models/hide-seek/dumpster.glb", targetLength: 2.0 }
	},
	{
		code: 149, id: "hs_staff_locker", level: 55, category: "stealth", icon: "🗄️", accent: "#64748b",
		defaultName: "Staff Locker", paintable: false, pose: "none", hidePlayer: true, sfxType: "clang",
		spec: { kind: "glb", url: "/models/hide-seek/staff-locker.glb", targetHeight: 1.95 }
	},
	{
		code: 150, id: "hs_gift_box_stack", level: 58, category: "stealth", icon: "🎁", accent: "#ec4899",
		defaultName: "Gift Box Stack", paintable: false, pose: "none", hidePlayer: true, sfxType: "squeak",
		spec: { kind: "glb", url: "/models/hide-seek/gift-box-stack.glb", targetHeight: 1.65 }
	},
	{
		code: 151, id: "hs_fridge_cream", level: 60, category: "stealth", icon: "🧊", accent: "#fef3c7",
		defaultName: "Retro Cream Fridge", paintable: false, pose: "none", hidePlayer: true, sfxType: "clang",
		spec: { kind: "glb", url: "/models/hide-seek/fridge-cream.glb", targetHeight: 1.85 }
	},
	{
		code: 152, id: "hs_wardrobe", level: 63, category: "stealth", icon: "🚪", accent: "#78350f",
		defaultName: "Classic Wardrobe", paintable: false, pose: "none", hidePlayer: true, sfxType: "clang",
		spec: { kind: "glb", url: "/models/hide-seek/wardrobe.glb", targetHeight: 2.0 }
	},
	{
		code: 153, id: "hs_nutcracker", level: 65, category: "stealth", icon: "💂", accent: "#dc2626",
		defaultName: "Nutcracker Statue", paintable: false, pose: "none", hidePlayer: true, sfxType: "mgs_alert",
		spec: { kind: "glb", url: "/models/hide-seek/nutcracker.glb", targetHeight: 1.8 }
	},
	{
		code: 154, id: "hs_vending_machine", level: 68, category: "stealth", icon: "🥤", accent: "#3b82f6",
		defaultName: "Hide & Seek Vending", paintable: false, pose: "none", hidePlayer: true, sfxType: "clang",
		spec: { kind: "glb", url: "/models/hide-seek/vending-machine.glb", targetHeight: 2.0 }
	},
	{
		code: 155, id: "hs_snowman_priest", level: 71, category: "stealth", icon: "⛄", accent: "#f8fafc",
		defaultName: "Priest Snowman", paintable: false, pose: "none", hidePlayer: true, sfxType: "squeak",
		spec: { kind: "glb", url: "/models/hide-seek/snowman-priest-lite.glb", targetHeight: 1.75 }
	},
	{
		code: 156, id: "hs_snowman_pumpkin_hat", level: 73, category: "stealth", icon: "🎃", accent: "#f97316",
		defaultName: "Pumpkin-Hat Snowman", paintable: false, pose: "none", hidePlayer: true, sfxType: "squeak",
		spec: { kind: "glb", url: "/models/hide-seek/snowman-pumpkin-hat-lite.glb", targetHeight: 1.75 }
	},
	{
		code: 157, id: "hs_snowman_pumpkin_head", level: 75, category: "stealth", icon: "🎃", accent: "#ea580c",
		defaultName: "Pumpkin-Head Snowman", paintable: false, pose: "none", hidePlayer: true, sfxType: "mgs_alert",
		spec: { kind: "glb", url: "/models/hide-seek/snowman-pumpkin-head-lite.glb", targetHeight: 1.75 }
	},
	{
		code: 158, id: "hs_phone_booth", level: 77, category: "stealth", icon: "☎️", accent: "#dc2626",
		defaultName: "Classic Phone Booth", paintable: false, pose: "none", hidePlayer: true, sfxType: "bell",
		spec: { kind: "glb", url: "/models/hide-seek/phone-booth.glb", targetHeight: 2.25 }
	},
	{
		code: 159, id: "hs_igloo_small", level: 80, category: "stealth", icon: "🏔️", accent: "#bae6fd",
		defaultName: "Small Snow Igloo", paintable: false, pose: "none", hidePlayer: true, sfxType: "mgs_alert",
		spec: { kind: "glb", url: "/models/hide-seek/igloo-small.glb", targetLength: 2.2 }
	},
	{
		code: 160, id: "hs_reindeer_statue", level: 82, category: "stealth", icon: "🦌", accent: "#b45309",
		defaultName: "Reindeer Statue", paintable: false, pose: "none", hidePlayer: true, sfxType: "bell",
		spec: { kind: "glb", url: "/models/hide-seek/reindeer-statue.glb", targetHeight: 1.9 }
	},
	{
		code: 161, id: "hs_pine_snow", level: 85, category: "stealth", icon: "🌲", accent: "#166534",
		defaultName: "Snowy Pine Tree", paintable: false, pose: "none", hidePlayer: true, sfxType: "mgs_alert",
		spec: { kind: "glb", url: "/models/hide-seek/pine-snow.glb", targetHeight: 2.7 }
	},
	{
		code: 162, id: "hs_gingerbread_house", level: 88, category: "stealth", icon: "🍪", accent: "#c2410c",
		defaultName: "Gingerbread House", paintable: false, pose: "none", hidePlayer: true, sfxType: "chomp",
		spec: { kind: "glb", url: "/models/hide-seek/gingerbread-house.glb", targetLength: 2.2 }
	},
	{
		code: 163, id: "hs_great_bell", level: 91, category: "stealth", icon: "🔔", accent: "#eab308",
		defaultName: "Great Holiday Bell", paintable: false, pose: "none", hidePlayer: true, sfxType: "gong",
		spec: { kind: "glb", url: "/models/hide-seek/great-bell.glb", targetHeight: 2.2 }
	},
	{
		code: 164, id: "hs_snowman_giant", level: 94, category: "stealth", icon: "⛄", accent: "#e2e8f0",
		defaultName: "Giant Snowman", paintable: false, pose: "none", hidePlayer: true, sfxType: "mgs_alert",
		spec: { kind: "glb", url: "/models/hide-seek/snowman-giant.glb", targetHeight: 2.6 }
	},
	{
		code: 165, id: "hs_gift_mountain", level: 96, category: "stealth", icon: "🎄", accent: "#f43f5e",
		defaultName: "Gift Mountain", paintable: false, pose: "none", hidePlayer: true, sfxType: "bell",
		spec: { kind: "glb", url: "/models/hide-seek/gift-mountain.glb", targetLength: 2.3 }
	},
	{
		code: 166, id: "hs_shipping_container", level: 99, category: "stealth", icon: "🚢", accent: "#0284c7",
		defaultName: "Cargo Shipping Container", paintable: false, pose: "none", hidePlayer: true, sfxType: "clang",
		spec: { kind: "glb", url: "/models/hide-seek/city/shipping-container.glb", targetLength: 3.1 }
	}
];

const SPKMOD_VEHICLES_BY_ID = new Map(SPKMOD_VEHICLE_CATALOG.map(v => [v.id, v]));
const SPKMOD_VEHICLES_BY_CODE = new Map(SPKMOD_VEHICLE_CATALOG.map(v => [v.code, v]));

function spkmodVehicleIdToCode(idOrCode) {
	if (idOrCode === null || idOrCode === undefined || idOrCode === "" || idOrCode === "none" || idOrCode === "off") return 0;
	const key = String(idOrCode).trim().toLowerCase();
	const byId = SPKMOD_VEHICLES_BY_ID.get(key);
	if (byId) return byId.code;
	if (/^\d+$/.test(key)) {
		const n = Number(key);
		if (SPKMOD_VEHICLES_BY_CODE.has(n)) return n;
	}
	return 0;
}

function spkmodVehicleCodeToId(code) {
	const n = Number(code);
	if (!Number.isInteger(n) || n <= 0) return "none";
	const found = SPKMOD_VEHICLES_BY_CODE.get(n);
	return found ? found.id : null;
}

if (typeof window !== "undefined") {
	window.spkmodVehicleIdToCode = spkmodVehicleIdToCode;
	window.spkmodVehicleCodeToId = spkmodVehicleCodeToId;
}

// ============================================================================
// 1. PERSISTENT SETTINGS & FAVORITES
// ============================================================================
function spkmodLoadVehicleFavorites() {
	const set = new Set();
	try {
		if (typeof window !== "undefined" && window.localStorage) {
			const raw = localStorage.getItem(SPKMOD_VEHICLE_STORAGE_KEYS.favorites);
			if (raw) {
				const arr = JSON.parse(raw);
				if (Array.isArray(arr)) {
					for (const id of arr) {
						if (typeof id === "string" && SPKMOD_VEHICLES_BY_ID.has(id.trim())) {
							set.add(id.trim());
						}
					}
				}
			}
		}
	} catch (_) {}
	return set;
}

function spkmodSaveVehicleFavorites(favSet) {
	try {
		if (typeof window !== "undefined" && window.localStorage) {
			localStorage.setItem(SPKMOD_VEHICLE_STORAGE_KEYS.favorites, JSON.stringify([...favSet]));
		}
	} catch (_) {}
}

function spkmodClampVehicleColorIdx(idx) {
	const n = Number(idx);
	if (!Number.isFinite(n)) return 0;
	return ((Math.floor(n) % SPKMOD_VEHICLE_COLORS.length) + SPKMOD_VEHICLE_COLORS.length) % SPKMOD_VEHICLE_COLORS.length;
}

window.spkmodVehicleSettings = {
	enabled: (typeof window !== "undefined" && window.localStorage)
		? localStorage.getItem(SPKMOD_VEHICLE_STORAGE_KEYS.enabled) !== "false"
		: (window.spkmodCarSystemEnabled !== false),
	equippedId: (typeof window !== "undefined" && window.localStorage && localStorage.getItem(SPKMOD_VEHICLE_STORAGE_KEYS.equipped)) || null,
	lastEquippedId: (typeof window !== "undefined" && window.localStorage && (localStorage.getItem(SPKMOD_VEHICLE_STORAGE_KEYS.lastEquipped) || localStorage.getItem(SPKMOD_VEHICLE_STORAGE_KEYS.equipped))) || null,
	colorIdx: (typeof window !== "undefined" && window.localStorage && localStorage.getItem(SPKMOD_VEHICLE_STORAGE_KEYS.color) != null)
		? spkmodClampVehicleColorIdx(localStorage.getItem(SPKMOD_VEHICLE_STORAGE_KEYS.color))
		: 0,
	showRemoteVehicles: (typeof window !== "undefined" && window.localStorage)
		? localStorage.getItem(SPKMOD_VEHICLE_STORAGE_KEYS.showRemote) !== "false"
		: true,
	shareInChat: (typeof window !== "undefined" && window.localStorage)
		? localStorage.getItem(SPKMOD_VEHICLE_STORAGE_KEYS.shareInChat) !== "false"
		: true,
	favorites: spkmodLoadVehicleFavorites(),
	unlockAllTest: (typeof window !== "undefined" && window.localStorage)
		? localStorage.getItem(SPKMOD_VEHICLE_STORAGE_KEYS.unlockAll) === "true"
		: false
};
window.spkmodCarSystemEnabled = window.spkmodVehicleSettings.enabled !== false;
window.BurgerCarColorIdx = window.spkmodVehicleSettings.colorIdx;

function spkmodMigrateSpeakovVehicleSelections() {
	const skins = window.spkmodSkinSettings;
	const vehicles = window.spkmodVehicleSettings;
	if (!skins || !vehicles) return;
	let favoritesChanged = false;
	for (const vehicle of SPKMOD_VEHICLE_CATALOG) {
		if (!vehicle.spec.modelAnimations) continue;
		const oldId = `costume_${vehicle.id}`;
		if (skins.favorites?.delete(oldId)) {
			vehicles.favorites.add(vehicle.id);
			favoritesChanged = true;
		}
		if (skins.equippedId !== oldId) continue;
		// Preserve an already equipped vehicle rather than replacing it during migration.
		if (!vehicles.equippedId) vehicles.equippedId = vehicle.id;
		if (!vehicles.lastEquippedId) vehicles.lastEquippedId = vehicle.id;
		skins.equippedId = null;
		try {
			localStorage.removeItem(SPKMOD_SKIN_STORAGE_KEYS.equipped);
			localStorage.setItem(SPKMOD_VEHICLE_STORAGE_KEYS.equipped, vehicles.equippedId);
			localStorage.setItem(SPKMOD_VEHICLE_STORAGE_KEYS.lastEquipped, vehicles.lastEquippedId);
		} catch (_) {}
	}
	if (favoritesChanged) {
		spkmodSaveSkinFavorites(skins.favorites);
		spkmodSaveVehicleFavorites(vehicles.favorites);
	}
}
spkmodMigrateSpeakovVehicleSelections();

function spkmodIsVehiclesSystemEnabled() {
	return window.spkmodVehicleSettings.enabled !== false && window.spkmodCarSystemEnabled !== false;
}

function spkmodIsVehicleChatSharingEnabled() {
	return spkmodIsVehiclesSystemEnabled() && window.spkmodVehicleSettings.shareInChat !== false;
}

function spkmodIsVehicleFavorite(vehicleId) {
	const favs = window.spkmodVehicleSettings?.favorites;
	return !!(favs && typeof favs.has === "function" && favs.has(vehicleId));
}

function spkmodToggleVehicleFavorite(vehicleId) {
	if (!vehicleId || !SPKMOD_VEHICLES_BY_ID.has(vehicleId)) return false;
	if (!(window.spkmodVehicleSettings.favorites instanceof Set)) {
		window.spkmodVehicleSettings.favorites = spkmodLoadVehicleFavorites();
	}
	const favs = window.spkmodVehicleSettings.favorites;
	const nowFav = !favs.has(vehicleId);
	if (nowFav) favs.add(vehicleId);
	else favs.delete(vehicleId);
	spkmodSaveVehicleFavorites(favs);
	return nowFav;
}

function spkmodGetVehiclePlayerLevel() {
	if (typeof gameState !== "undefined" && gameState?.myStat?.level) {
		return Number(gameState.myStat.level) || 1;
	}
	return 1;
}

function spkmodIsVehicleLegitimatelyUnlocked(vehicle) {
	if (!vehicle) return false;
	return spkmodGetVehiclePlayerLevel() >= (Number(vehicle.level) || 1);
}

function spkmodIsVehicleUnlocked(vehicle) {
	if (!vehicle) return false;
	if (window.spkmodVehicleSettings.unlockAllTest) return true;
	return spkmodGetVehiclePlayerLevel() >= (Number(vehicle.level) || 1);
}

function spkmodCheckVehicleRemoteLevelAllowed(requiredLevel, remoteLevel, senderName) {
	if (!requiredLevel || requiredLevel <= 1) return true;
	if (senderName && typeof spkmodIsVipUser === "function" && spkmodIsVipUser(senderName)) {
		return true;
	}
	const lvl = Number(remoteLevel);
	if (!isFinite(lvl) || lvl <= 0) return false;
	return lvl >= requiredLevel;
}

// ============================================================================
// 2. MULTI-LANGUAGE UI STRINGS (translations.json)
// ============================================================================
const SPKMOD_VEHICLE_UI_FALLBACK_EN = {
	vehiclesBtnTooltip: "Vehicles & Stealth Box Garage (Alt+V)",
	quickToggleOn: "{0} Vehicle ON",
	quickToggleOff: "{0} Vehicle OFF",
	quickToggleTooltip: "Quick Toggle {0} (Alt+X)",
	quickTogglePickTooltip: "Pick a vehicle in Garage (Alt+V / Alt+X)",
	modalTitle: "🚗 SpeakiMod+ Vehicles & Stealth Garage",
	myLevelLabel: "Your Level",
	unlockedLabel: "Unlocked",
	equippedLabel: "Active Vehicle",
	noneEquipped: "On Foot",
	paintColorLabel: "Paint Color",
	btnRandomColor: "🎲 Random",
	btnEquip: "Drive",
	btnEquipStealth: "Hide Inside",
	btnEquipped: "Active ✓",
	btnUnequip: "Exit Vehicle",
	btnLocked: "Locked (Lv.{0})",
	btnResync: "📡 Sync Map",
	btnHonk: "🎺 Horn / !? Emote (G)",
	searchPlaceholder: "Search vehicles by name, type, or level...",
	toggleRemote: "👁️ Show Others' Vehicles",
	toggleShareInChat: "📡 Share My Vehicle with Other Players",
	tabAll: "All",
	tabUnlocked: "Unlocked",
	tabFavorites: "⭐ Favorites",
	tabStreet: "🚗 Street",
	tabStealth: "📦 Stealth Boxes",
	tabFun: "🎠 Fun",
	tabAir: "🛸 Air & Sci-Fi",
	catStreet: "Street",
	catStealth: "Stealth Boxes",
	catFun: "Fun",
	catAir: "Air & Sci-Fi",
	tagStealthHide: "Hides Player",
	tagPaintable: "Paintable",
	tagStanding: "Surf Pose",
	milestoneBadge: "★ MILESTONE",
	favAddTooltip: "Add to Favorites",
	favRemoveTooltip: "Remove from Favorites",
	favEmptyHint: "No favorite vehicles yet! Click ☆ on any vehicle card to pin it here.",
	hypeTitle: "Keep leveling up to expand your garage!",
	hypeDesc: "{0} more vehicles await up to Lv.100! Reach Lv.{1} to unlock your next ride!",
	equippedToast: "🚗 Riding {0} (Lv.{1})! Press G for synced Horn & ! / ? Emote!",
	equippedBoxToast: "📦 Hidden inside {0}! Move to sneak-waddle, press G for synced ! / ? Alert!",
	unequippedToast: "🚶 Exited vehicle.",
	lockedToast: "🔒 Requires Level {0} to drive {1}!",
	unknownVehicleToast: "❌ Unknown vehicle: {0}",
	colorSetToast: "🎨 Vehicle paint set to: {0}",
	broadcastToast: "📡 Broadcasted active vehicle to nearby mod players!",
	shareDisabledToast: "📡 Vehicle sharing is OFF. Enable 'Share My Vehicle' in the Garage to sync.",
	systemDisabledToast: "🚗 Vehicles System is disabled. Enable it in Settings (under Pets).",
	systemEnabledToast: "🚗 Vehicles display & sync enabled.",
	testUnlockEnabledToast: "🔓 [Vehicles Test] All vehicles UNLOCKED for testing!",
	testUnlockDisabledToast: "🔒 [Vehicles Test] Normal vehicle level requirements restored."
};

function spkmodGetVehicleActiveLang() {
	if (typeof spkmodGetActiveLang === "function") return spkmodGetActiveLang();
	const raw = (typeof spkmodLang !== "undefined" && spkmodLang) ? spkmodLang : "en";
	if (typeof spkmodTranslations !== "undefined" && spkmodTranslations[raw]) return raw;
	if (raw === "zh") return "zh-CN";
	if (raw === "es") return "es-419";
	return raw || "en";
}

function spkmodGetVehicleUiText(key, ...args) {
	const lang = spkmodGetVehicleActiveLang();
	const tr = typeof spkmodTranslations !== "undefined" ? spkmodTranslations : null;
	let str = (tr && tr[lang] && tr[lang].vehicleUi && tr[lang].vehicleUi[key])
		|| (tr && tr.en && tr.en.vehicleUi && tr.en.vehicleUi[key])
		|| SPKMOD_VEHICLE_UI_FALLBACK_EN[key]
		|| key;
	args.forEach((a, i) => {
		str = str.split(`{${i}}`).join(a);
	});
	return str;
}
window.spkmodGetVehicleUiText = spkmodGetVehicleUiText;

function spkmodGetVehicleDisplayName(vehicle) {
	if (!vehicle) return "";
	const lang = spkmodGetVehicleActiveLang();
	const tr = typeof spkmodTranslations !== "undefined" ? spkmodTranslations : null;
	return (tr && tr[lang] && tr[lang].vehicleNames && tr[lang].vehicleNames[vehicle.id])
		|| (tr && tr.en && tr.en.vehicleNames && tr.en.vehicleNames[vehicle.id])
		|| vehicle.defaultName
		|| vehicle.id;
}

function spkmodGetVehicleColorName(colorObj) {
	if (!colorObj) return "";
	const lang = spkmodGetVehicleActiveLang();
	const tr = typeof spkmodTranslations !== "undefined" ? spkmodTranslations : null;
	return (tr && tr[lang] && tr[lang].vehicleColors && tr[lang].vehicleColors[colorObj.id])
		|| (tr && tr.en && tr.en.vehicleColors && tr.en.vehicleColors[colorObj.id])
		|| colorObj.defaultName
		|| colorObj.id;
}

// ============================================================================
// 3. SYNTHESIZED SOUND EFFECTS & MGS ALERT AUDIO (G KEY / JUMP PACKET SYNC)
// ============================================================================
let _spkmodVehicleAudioCtx = null;
const SPKMOD_VEHICLE_REMOTE_SFX_MIN_DIST = 8;
const SPKMOD_VEHICLE_REMOTE_SFX_MAX_DIST = 25;
const SPKMOD_VEHICLE_REMOTE_SFX_GAIN_CAP = 0.75;
const SPKMOD_VEHICLE_EMOTE_COOLDOWN_MS = 1100;
const SPKMOD_VEHICLE_SELF_ECHO_DEDUPE_MS = 1500;

function spkmodComputeRemoteVehicleAudioGain(container) {
	if (!container || !container.position) return 0;
	let dist = Infinity;
	try {
		if (typeof gameState !== "undefined" && typeof gameState?.remoteSoundDistance === "function") {
			dist = gameState.remoteSoundDistance(container.position);
		} else if (typeof gameState !== "undefined" && gameState?.playerContainer?.position) {
			const myPos = gameState.playerContainer.position;
			dist = Math.hypot((container.position.x || 0) - (myPos.x || 0), (container.position.z || 0) - (myPos.z || 0));
		}
	} catch (_) {
		return 0;
	}
	if (!Number.isFinite(dist) || dist >= SPKMOD_VEHICLE_REMOTE_SFX_MAX_DIST) return 0;
	const norm = Math.max(0, Math.min(1, (SPKMOD_VEHICLE_REMOTE_SFX_MAX_DIST - dist) / (SPKMOD_VEHICLE_REMOTE_SFX_MAX_DIST - SPKMOD_VEHICLE_REMOTE_SFX_MIN_DIST)));
	return norm * SPKMOD_VEHICLE_REMOTE_SFX_GAIN_CAP;
}

function spkmodGetVehicleAudioCtx() {
	try {
		const Ctx = window.AudioContext || window.webkitAudioContext;
		if (!Ctx) return null;
		if (!_spkmodVehicleAudioCtx) _spkmodVehicleAudioCtx = new Ctx();
		if (_spkmodVehicleAudioCtx.state === "suspended") {
			_spkmodVehicleAudioCtx.resume().catch(() => {});
		}
		return _spkmodVehicleAudioCtx;
	} catch (_) {
		return null;
	}
}

function spkmodGetVehicleSfxVol() {
	if (typeof window.spkmodGetEffectiveSfxVolume === "function") {
		return window.spkmodGetEffectiveSfxVolume();
	}
	if (typeof isGameMuted === "function" && isGameMuted()) return 0;
	return 0.5;
}

function spkmodPlaySynthTone(ctx, type, startFreq, endFreq, startAt, duration, vol) {
	const osc = ctx.createOscillator();
	const gain = ctx.createGain();
	osc.type = type;
	osc.frequency.setValueAtTime(Math.max(30, startFreq), startAt);
	if (endFreq !== startFreq) {
		osc.frequency.exponentialRampToValueAtTime(Math.max(30, endFreq), startAt + duration);
	}
	gain.gain.setValueAtTime(0.0001, startAt);
	gain.gain.linearRampToValueAtTime(vol, startAt + Math.min(0.018, duration * 0.2));
	gain.gain.exponentialRampToValueAtTime(0.0001, startAt + duration);
	osc.connect(gain);
	gain.connect(ctx.destination);
	osc.start(startAt);
	osc.stop(startAt + duration + 0.02);
}

function spkmodPlayVehicleSfx(vehicle, secondary = false, gainMultiplier = 1) {
	if (!vehicle) return;
	const gainScale = Number.isFinite(gainMultiplier) ? Math.max(0, Math.min(1, gainMultiplier)) : 1;
	if (gainScale <= 0.001) return;
	const vol = spkmodGetVehicleSfxVol();
	if (vol <= 0.001) return;

	if (vehicle.sfxType === "car_horn") {
		if (typeof spkmodPlayBurgerCarAudio === "function") {
			spkmodPlayBurgerCarAudio(
				secondary ? "/audio/sfx/burger_shop/carHornDouble.mp3" : "/audio/sfx/burger_shop/carHorn.mp3",
				gainScale
			);
			return;
		}
	}

	const ctx = spkmodGetVehicleAudioCtx();
	if (!ctx) return;
	const now = ctx.currentTime + 0.01;
	const v = Math.max(0.04, Math.min(0.28, vol * 0.32)) * gainScale;
	if (v <= 0.0015) return;

	try {
		switch (vehicle.sfxType) {
			case "mgs_alert":
				if (!secondary) {
					// Iconic dramatic stealth "!" alert brassy sting
					spkmodPlaySynthTone(ctx, "sawtooth", 880, 932, now, 0.14, v * 0.95);
					spkmodPlaySynthTone(ctx, "square", 1175, 1244, now, 0.14, v * 0.65);
					spkmodPlaySynthTone(ctx, "sawtooth", 1480, 1568, now + 0.05, 0.24, v * 0.90);
					spkmodPlaySynthTone(ctx, "triangle", 440, 392, now + 0.05, 0.26, v * 0.65);
				} else {
					// Curious "?" stealth guard notice chime
					spkmodPlaySynthTone(ctx, "sine", 520, 780, now, 0.15, v * 0.75);
					spkmodPlaySynthTone(ctx, "triangle", 780, 980, now + 0.12, 0.16, v * 0.55);
				}
				break;
			case "siren":
				spkmodPlaySynthTone(ctx, "sawtooth", 680, 1180, now, 0.22, v * 0.65);
				spkmodPlaySynthTone(ctx, "sawtooth", 1180, 680, now + 0.22, 0.22, v * 0.65);
				if (secondary) {
					spkmodPlaySynthTone(ctx, "sawtooth", 680, 1180, now + 0.44, 0.20, v * 0.6);
				}
				break;
			case "quack":
				spkmodPlaySynthTone(ctx, "sawtooth", 760, 480, now, 0.12, v * 0.7);
				if (secondary) spkmodPlaySynthTone(ctx, "sawtooth", 820, 500, now + 0.15, 0.12, v * 0.7);
				break;
			case "train":
				spkmodPlaySynthTone(ctx, "triangle", 392, 392, now, 0.36, v * 0.8);
				spkmodPlaySynthTone(ctx, "triangle", 494, 494, now, 0.36, v * 0.65);
				spkmodPlaySynthTone(ctx, "triangle", 587, 587, now, 0.36, v * 0.55);
				break;
			case "scifi":
				spkmodPlaySynthTone(ctx, "sine", secondary ? 920 : 420, secondary ? 320 : 1240, now, 0.28, v * 0.7);
				spkmodPlaySynthTone(ctx, "triangle", 280, 640, now + 0.06, 0.24, v * 0.45);
				break;
			case "magic":
				spkmodPlaySynthTone(ctx, "sine", 784, 1046, now, 0.16, v * 0.65);
				spkmodPlaySynthTone(ctx, "sine", 1046, 1568, now + 0.08, 0.24, v * 0.65);
				spkmodPlaySynthTone(ctx, "triangle", 1568, 2093, now + 0.15, 0.22, v * 0.45);
				break;
			case "cannon":
				spkmodPlaySynthTone(ctx, "sawtooth", 160, 42, now, 0.28, v * 1.1);
				spkmodPlaySynthTone(ctx, "square", 110, 35, now, 0.22, v * 0.8);
				break;
			case "boing":
				spkmodPlaySynthTone(ctx, "sine", 240, 620, now, 0.18, v * 0.75);
				spkmodPlaySynthTone(ctx, "sine", 620, 340, now + 0.15, 0.18, v * 0.6);
				break;
			case "bell":
				spkmodPlaySynthTone(ctx, "sine", 1320, 1320, now, 0.22, v * 0.7);
				spkmodPlaySynthTone(ctx, "sine", 1980, 1980, now + 0.06, 0.20, v * 0.55);
				break;
			case "turbo":
				spkmodPlaySynthTone(ctx, "sawtooth", 180, 560, now, 0.30, v * 0.7);
				break;
			case "vine_boom":
				// Deep dramatic sub-bass Moai vine boom!
				spkmodPlaySynthTone(ctx, "sine", 130, 34, now, 0.52, v * 1.4);
				spkmodPlaySynthTone(ctx, "triangle", 95, 28, now, 0.45, v * 1.1);
				break;
			case "flush":
				spkmodPlaySynthTone(ctx, "sawtooth", 440, 140, now, 0.45, v * 0.55);
				spkmodPlaySynthTone(ctx, "sine", 780, 220, now + 0.08, 0.40, v * 0.5);
				break;
			case "piano": {
				const notes = secondary ? [261.6, 311.1, 392.0, 523.3] : [261.6, 329.6, 392.0, 523.3];
				notes.forEach((f, idx) => spkmodPlaySynthTone(ctx, "triangle", f, f, now + idx * 0.045, 0.42, v * 0.65));
				break;
			}
			case "ice_cream": {
				const mel = [523, 659, 784, 659, 880];
				mel.forEach((f, idx) => spkmodPlaySynthTone(ctx, "sine", f, f, now + idx * 0.09, 0.12, v * 0.65));
				break;
			}
			case "ribbit":
				spkmodPlaySynthTone(ctx, "sawtooth", 210, 480, now, 0.11, v * 0.75);
				spkmodPlaySynthTone(ctx, "sawtooth", 230, 520, now + 0.14, 0.13, v * 0.75);
				break;
			case "uifi":
				// Cute mochi frog ribbit + sequential 1-2-3 Wi-Fi signal chime!
				spkmodPlaySynthTone(ctx, "triangle", 260, 540, now, 0.09, v * 0.75);
				spkmodPlaySynthTone(ctx, "sine", 660, 660, now + 0.09, 0.08, v * 0.55);
				spkmodPlaySynthTone(ctx, "sine", 880, 880, now + 0.17, 0.09, v * 0.60);
				if (!secondary) {
					spkmodPlaySynthTone(ctx, "sine", 1175, 1320, now + 0.25, 0.14, v * 0.68);
				} else {
					spkmodPlaySynthTone(ctx, "sine", 988, 784, now + 0.25, 0.14, v * 0.58);
				}
				break;
			case "jaws":
				spkmodPlaySynthTone(ctx, "sawtooth", 82, 82, now, 0.18, v * 0.95);
				spkmodPlaySynthTone(ctx, "sawtooth", 87, 87, now + 0.22, 0.22, v * 1.0);
				break;
			case "clang":
				spkmodPlaySynthTone(ctx, "square", 640, 290, now, 0.18, v * 0.75);
				spkmodPlaySynthTone(ctx, "triangle", 1180, 740, now, 0.24, v * 0.55);
				break;
			case "squeak":
				spkmodPlaySynthTone(ctx, "sine", 950, 1650, now, 0.10, v * 0.6);
				if (secondary) spkmodPlaySynthTone(ctx, "sine", 1450, 880, now + 0.11, 0.10, v * 0.6);
				break;
			case "heli":
				spkmodPlaySynthTone(ctx, "triangle", 140, 90, now, 0.10, v * 0.8);
				spkmodPlaySynthTone(ctx, "triangle", 140, 90, now + 0.12, 0.10, v * 0.8);
				spkmodPlaySynthTone(ctx, "triangle", 140, 90, now + 0.24, 0.10, v * 0.8);
				break;
			case "mech":
				spkmodPlaySynthTone(ctx, "sawtooth", 120, 48, now, 0.22, v * 1.0);
				spkmodPlaySynthTone(ctx, "sine", 880, 1320, now + 0.08, 0.16, v * 0.5);
				break;
			case "arcade": {
				const arp = secondary ? [988, 1319, 1568] : [523, 659, 784, 1046];
				arp.forEach((f, idx) => spkmodPlaySynthTone(ctx, "square", f, f, now + idx * 0.055, 0.075, v * 0.48));
				break;
			}
			case "chomp":
				spkmodPlaySynthTone(ctx, "sawtooth", 340, 110, now, 0.09, v * 0.72);
				spkmodPlaySynthTone(ctx, "sawtooth", 380, 120, now + 0.11, 0.09, v * 0.72);
				break;
			case "bark":
				spkmodPlaySynthTone(ctx, "sawtooth", 440, 260, now, 0.09, v * 0.75);
				if (secondary) spkmodPlaySynthTone(ctx, "sawtooth", 500, 280, now + 0.12, 0.10, v * 0.75);
				break;
			case "capy":
				spkmodPlaySynthTone(ctx, "sine", 392, 440, now, 0.14, v * 0.65);
				spkmodPlaySynthTone(ctx, "triangle", 587, 659, now + 0.10, 0.18, v * 0.55);
				break;
			case "gong":
				spkmodPlaySynthTone(ctx, "triangle", 196, 184, now, 0.58, v * 0.95);
				spkmodPlaySynthTone(ctx, "sine", 392, 370, now, 0.52, v * 0.65);
				spkmodPlaySynthTone(ctx, "sine", 587, 560, now + 0.03, 0.42, v * 0.42);
				break;
			case "propeller":
				for (let k = 0; k < 4; k++) {
					spkmodPlaySynthTone(ctx, "sawtooth", 110 + k * 14, 145 + k * 16, now + k * 0.07, 0.065, v * 0.65);
				}
				break;
			case "drift":
				spkmodPlaySynthTone(ctx, "sawtooth", 210, 620, now, 0.18, v * 0.75);
				spkmodPlaySynthTone(ctx, "triangle", 1320, 940, now + 0.14, 0.20, v * 0.45);
				break;
			case "vending":
				spkmodPlaySynthTone(ctx, "square", 1046, 1046, now, 0.06, v * 0.5);
				spkmodPlaySynthTone(ctx, "triangle", 180, 95, now + 0.10, 0.12, v * 0.85);
				spkmodPlaySynthTone(ctx, "triangle", 140, 75, now + 0.24, 0.10, v * 0.7);
				break;
			case "airhorn":
				spkmodPlaySynthTone(ctx, "sawtooth", 233, 233, now, 0.24, v * 0.8);
				spkmodPlaySynthTone(ctx, "sawtooth", 293.7, 293.7, now, 0.24, v * 0.65);
				if (secondary) {
					spkmodPlaySynthTone(ctx, "sawtooth", 233, 233, now + 0.28, 0.22, v * 0.8);
					spkmodPlaySynthTone(ctx, "sawtooth", 293.7, 293.7, now + 0.28, 0.22, v * 0.65);
				}
				break;
			case "scooter":
			default:
				spkmodPlaySynthTone(ctx, "square", 520, 540, now, 0.12, v * 0.55);
				if (secondary) spkmodPlaySynthTone(ctx, "square", 520, 540, now + 0.16, 0.12, v * 0.55);
				break;
		}
	} catch (_) {}
}
