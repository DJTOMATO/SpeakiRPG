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
// Default fallback portals and raids (offline / boot fallback)
const DEFAULT_PORTALS = {
 "1": {
  "2": {
   "portalId": 1,
   "requiredQuestCode": null,
   "pos": {
    "x": 95,
    "z": 50
   }
  }
 },
 "2": {
  "1": {
   "portalId": 2,
   "requiredQuestCode": null,
   "pos": {
    "x": 105,
    "z": 50
   }
  },
  "3": {
   "portalId": 7,
   "requiredQuestCode": null,
   "pos": {
    "x": 196,
    "z": 100
   }
  },
  "101": {
   "portalId": 19,
   "requiredQuestCode": "MQ_BOSS_WORLDTREE",
   "pos": {
    "x": 150,
    "z": 195
   }
  },
  "201": {
   "portalId": 37,
   "requiredQuestCode": "MQ2_CORE3",
   "pos": {
    "x": 150,
    "z": 5
   }
  },
  "301": {
   "portalId": 71,
   "requiredQuestCode": "MQ3_THUNDER3",
   "pos": {
    "x": 190,
    "z": 5
   }
  }
 },
 "3": {
  "4": {
   "portalId": 3,
   "requiredQuestCode": null,
   "pos": {
    "x": 296,
    "z": 120
   }
  },
  "2": {
   "portalId": 8,
   "requiredQuestCode": null,
   "pos": {
    "x": 204,
    "z": 100
   }
  }
 },
 "4": {
  "3": {
   "portalId": 4,
   "requiredQuestCode": null,
   "pos": {
    "x": 306,
    "z": 120
   }
  },
  "5": {
   "portalId": 9,
   "requiredQuestCode": null,
   "pos": {
    "x": 426,
    "z": 100
   }
  }
 },
 "5": {
  "6": {
   "portalId": 5,
   "requiredQuestCode": null,
   "pos": {
    "x": 554,
    "z": 100
   }
  },
  "4": {
   "portalId": 10,
   "requiredQuestCode": null,
   "pos": {
    "x": 434,
    "z": 100
   }
  }
 },
 "6": {
  "5": {
   "portalId": 6,
   "requiredQuestCode": null,
   "pos": {
    "x": 580,
    "z": 100
   }
  },
  "7": {
   "portalId": 11,
   "requiredQuestCode": null,
   "pos": {
    "x": 656,
    "z": 100
   }
  }
 },
 "7": {
  "6": {
   "portalId": 12,
   "requiredQuestCode": null,
   "pos": {
    "x": 664,
    "z": 100
   }
  },
  "8": {
   "portalId": 13,
   "requiredQuestCode": null,
   "pos": {
    "x": 756,
    "z": 100
   }
  }
 },
 "8": {
  "7": {
   "portalId": 14,
   "requiredQuestCode": null,
   "pos": {
    "x": 764,
    "z": 100
   }
  },
  "9": {
   "portalId": 15,
   "requiredQuestCode": null,
   "pos": {
    "x": 956,
    "z": 100
   }
  }
 },
 "9": {
  "8": {
   "portalId": 16,
   "requiredQuestCode": null,
   "pos": {
    "x": 964,
    "z": 100
   }
  },
  "10": {
   "portalId": 17,
   "requiredQuestCode": null,
   "pos": {
    "x": 1136,
    "z": 100
   }
  }
 },
 "10": {
  "9": {
   "portalId": 18,
   "requiredQuestCode": null,
   "pos": {
    "x": 1144,
    "z": 100
   }
  }
 },
 "101": {
  "2": {
   "portalId": 20,
   "requiredQuestCode": null,
   "pos": {
    "x": 150,
    "z": 205
   }
  },
  "102": {
   "portalId": 21,
   "requiredQuestCode": null,
   "pos": {
    "x": 295,
    "z": 300
   }
  }
 },
 "102": {
  "101": {
   "portalId": 22,
   "requiredQuestCode": null,
   "pos": {
    "x": 352.5,
    "z": 300
   }
  },
  "103": {
   "portalId": 23,
   "requiredQuestCode": null,
   "pos": {
    "x": 447.5,
    "z": 300
   }
  }
 },
 "103": {
  "102": {
   "portalId": 24,
   "requiredQuestCode": null,
   "pos": {
    "x": 552.5,
    "z": 300
   }
  },
  "104": {
   "portalId": 25,
   "requiredQuestCode": null,
   "pos": {
    "x": 647.5,
    "z": 250
   }
  }
 },
 "104": {
  "103": {
   "portalId": 26,
   "requiredQuestCode": "MQ_BOSS_WORLDTREE",
   "pos": {
    "x": 716.25,
    "z": 250
   }
  },
  "105": {
   "portalId": 27,
   "requiredQuestCode": "MQ_BOSS_WORLDTREE",
   "pos": {
    "x": 783.75,
    "z": 250
   }
  }
 },
 "105": {
  "104": {
   "portalId": 28,
   "requiredQuestCode": null,
   "pos": {
    "x": 852.5,
    "z": 250
   }
  },
  "106": {
   "portalId": 29,
   "requiredQuestCode": null,
   "pos": {
    "x": 947.5,
    "z": 300
   }
  }
 },
 "106": {
  "105": {
   "portalId": 30,
   "requiredQuestCode": null,
   "pos": {
    "x": 1052.5,
    "z": 300
   }
  },
  "107": {
   "portalId": 31,
   "requiredQuestCode": null,
   "pos": {
    "x": 1147.5,
    "z": 300
   }
  }
 },
 "107": {
  "106": {
   "portalId": 32,
   "requiredQuestCode": null,
   "pos": {
    "x": 1252.5,
    "z": 300
   }
  },
  "108": {
   "portalId": 33,
   "requiredQuestCode": null,
   "pos": {
    "x": 1347.5,
    "z": 300
   }
  }
 },
 "108": {
  "107": {
   "portalId": 34,
   "requiredQuestCode": null,
   "pos": {
    "x": 1405,
    "z": 300
   }
  }
 },
 "201": {
  "2": {
   "portalId": 38,
   "requiredQuestCode": null,
   "pos": {
    "x": 180,
    "z": -5
   }
  },
  "202": {
   "portalId": 39,
   "requiredQuestCode": null,
   "pos": {
    "x": 180,
    "z": -155
   }
  }
 },
 "202": {
  "201": {
   "portalId": 40,
   "requiredQuestCode": null,
   "pos": {
    "x": 345,
    "z": -100
   }
  },
  "203": {
   "portalId": 41,
   "requiredQuestCode": null,
   "pos": {
    "x": 455,
    "z": -100
   }
  }
 },
 "203": {
  "202": {
   "portalId": 42,
   "requiredQuestCode": null,
   "pos": {
    "x": 525,
    "z": -60
   }
  },
  "204": {
   "portalId": 43,
   "requiredQuestCode": null,
   "pos": {
    "x": 675,
    "z": -60
   }
  }
 },
 "204": {
  "203": {
   "portalId": 44,
   "requiredQuestCode": "MQ2_CORE3",
   "pos": {
    "x": 730,
    "z": -50
   }
  },
  "205": {
   "portalId": 45,
   "requiredQuestCode": "MQ2_CORE3",
   "pos": {
    "x": 770,
    "z": -50
   }
  }
 },
 "205": {
  "204": {
   "portalId": 46,
   "requiredQuestCode": null,
   "pos": {
    "x": 845,
    "z": -100
   }
  },
  "206": {
   "portalId": 47,
   "requiredQuestCode": null,
   "pos": {
    "x": 955,
    "z": -100
   }
  }
 },
 "206": {
  "205": {
   "portalId": 48,
   "requiredQuestCode": null,
   "pos": {
    "x": 1045,
    "z": -100
   }
  },
  "207": {
   "portalId": 49,
   "requiredQuestCode": null,
   "pos": {
    "x": 1155,
    "z": -100
   }
  }
 },
 "207": {
  "206": {
   "portalId": 50,
   "requiredQuestCode": null,
   "pos": {
    "x": 1245,
    "z": -100
   }
  },
  "208": {
   "portalId": 51,
   "requiredQuestCode": null,
   "pos": {
    "x": 1355,
    "z": -100
   }
  }
 },
 "208": {
  "207": {
   "portalId": 52,
   "requiredQuestCode": null,
   "pos": {
    "x": 1445,
    "z": -100
   }
  },
  "209": {
   "portalId": 53,
   "requiredQuestCode": null,
   "pos": {
    "x": 1555,
    "z": -100
   }
  }
 },
 "209": {
  "208": {
   "portalId": 54,
   "requiredQuestCode": null,
   "pos": {
    "x": 1625,
    "z": -60
   }
  }
 },
 "301": {
  "302": {
   "portalId": 55,
   "requiredQuestCode": null,
   "pos": {
    "x": 134,
    "z": -830
   }
  },
  "2": {
   "portalId": 72,
   "requiredQuestCode": null,
   "pos": {
    "x": 8,
    "z": -834
   }
  }
 },
 "302": {
  "301": {
   "portalId": 56,
   "requiredQuestCode": null,
   "pos": {
    "x": 226,
    "z": -830
   }
  },
  "303": {
   "portalId": 57,
   "requiredQuestCode": null,
   "pos": {
    "x": 314,
    "z": -850
   }
  }
 },
 "303": {
  "302": {
   "portalId": 58,
   "requiredQuestCode": null,
   "pos": {
    "x": 406,
    "z": -850
   }
  },
  "304": {
   "portalId": 59,
   "requiredQuestCode": null,
   "pos": {
    "x": 544,
    "z": -820
   }
  }
 },
 "304": {
  "303": {
   "portalId": 60,
   "requiredQuestCode": null,
   "pos": {
    "x": 626,
    "z": -820
   }
  },
  "305": {
   "portalId": 61,
   "requiredQuestCode": null,
   "pos": {
    "x": 684,
    "z": -820
   }
  }
 },
 "305": {
  "304": {
   "portalId": 62,
   "requiredQuestCode": null,
   "pos": {
    "x": 736,
    "z": -820
   }
  },
  "306": {
   "portalId": 63,
   "requiredQuestCode": null,
   "pos": {
    "x": 884,
    "z": -850
   }
  }
 },
 "306": {
  "305": {
   "portalId": 64,
   "requiredQuestCode": null,
   "pos": {
    "x": 936,
    "z": -850
   }
  },
  "307": {
   "portalId": 65,
   "requiredQuestCode": null,
   "pos": {
    "x": 1064,
    "z": -850
   }
  }
 },
 "307": {
  "306": {
   "portalId": 66,
   "requiredQuestCode": null,
   "pos": {
    "x": 1156,
    "z": -850
   }
  },
  "308": {
   "portalId": 67,
   "requiredQuestCode": null,
   "pos": {
    "x": 1304,
    "z": -860
   }
  }
 },
 "308": {
  "307": {
   "portalId": 68,
   "requiredQuestCode": null,
   "pos": {
    "x": 1356,
    "z": -860
   }
  },
  "309": {
   "portalId": 69,
   "requiredQuestCode": null,
   "pos": {
    "x": 1474,
    "z": -860
   }
  }
 },
 "309": {
  "308": {
   "portalId": 70,
   "requiredQuestCode": null,
   "pos": {
    "x": 1556,
    "z": -860
   }
  }
 }
};

const DEFAULT_RAIDS = [
	{
		"raidId": 1,
		"templateZoneId": 11,
		"altarZoneId": 3,
		"altarX": 290,
		"altarZ": 100,
		"bossMonsterId": 1093,
		"bossLevel": 10,
		"requiredLevel": 10,
		"name": "Sunbough Dragonscale Altar"
	},
	{
		"raidId": 2,
		"templateZoneId": 12,
		"altarZoneId": 6,
		"altarX": 645,
		"altarZ": 110,
		"bossMonsterId": 1097,
		"bossLevel": 28,
		"requiredLevel": 28,
		"name": "Ashen Sarcophagus Sanctum"
	},
	{
		"raidId": 3,
		"templateZoneId": 13,
		"altarZoneId": 9,
		"altarX": 1128,
		"altarZ": 138,
		"bossMonsterId": 1099,
		"bossLevel": 37,
		"requiredLevel": 37,
		"name": "Ember Flameheart Altar"
	},
	{
		"raidId": 4,
		"templateZoneId": 181,
		"altarZoneId": 103,
		"altarX": 645,
		"altarZ": 390,
		"bossMonsterId": 1198,
		"bossLevel": 50,
		"requiredLevel": 45,
		"name": "Hangar Sealed Altar"
	},
	{
		"raidId": 5,
		"templateZoneId": 182,
		"altarZoneId": 108,
		"altarX": 1590,
		"altarZ": 390,
		"bossMonsterId": 1200,
		"bossLevel": 60,
		"requiredLevel": 55,
		"name": "Core Sealed Altar"
	},
	{
		"raidId": 6,
		"templateZoneId": 281,
		"altarZoneId": 203,
		"altarX": 620,
		"altarZ": -100,
		"bossMonsterId": 1299,
		"bossLevel": 65,
		"requiredLevel": 65,
		"name": "Old Forest Sealed Altar"
	},
	{
		"raidId": 7,
		"templateZoneId": 282,
		"altarZoneId": 209,
		"altarX": 1760,
		"altarZ": -60,
		"bossMonsterId": 1300,
		"bossLevel": 75,
		"requiredLevel": 75,
		"name": "Earthshaker Sealed Altar"
	},
	{
		"raidId": 8,
		"templateZoneId": 283,
		"altarZoneId": 303,
		"altarX": 484,
		"altarZ": -868,
		"bossMonsterId": 1399,
		"bossLevel": 90,
		"requiredLevel": 85,
		"name": "Errand Lane Sealed Altar"
	},
	{
		"raidId": 9,
		"templateZoneId": 285,
		"altarZoneId": 309,
		"altarX": 1696,
		"altarZ": -794,
		"bossMonsterId": 1400,
		"bossLevel": 100,
		"requiredLevel": 95,
		"name": "Wither Root Dock Sealed Altar"
	},
	{
		"raidId": 10,
		"templateZoneId": 910,
		"altarZoneId": 306,
		"altarX": 1018,
		"altarZ": -806,
		"bossMonsterId": 1385,
		"bossLevel": 94,
		"requiredLevel": 1,
		"name": "Theater Backstage (Soggy Stage Curtain)"
	}
];

const DEFAULT_WORLD_ZONES = [{"zoneId": 1, "minX": 0, "maxX": 100, "minZ": 0, "maxZ": 100, "requiredQuestCode": null}, {"zoneId": 2, "minX": 100, "maxX": 200, "minZ": 0, "maxZ": 200, "requiredQuestCode": null}, {"zoneId": 3, "minX": 200, "maxX": 300, "minZ": 0, "maxZ": 200, "requiredQuestCode": null}, {"zoneId": 4, "minX": 300, "maxX": 430, "minZ": 60, "maxZ": 140, "requiredQuestCode": null}, {"zoneId": 5, "minX": 430, "maxX": 560, "minZ": 60, "maxZ": 140, "requiredQuestCode": null}, {"zoneId": 6, "minX": 560, "maxX": 660, "minZ": 0, "maxZ": 200, "requiredQuestCode": null}, {"zoneId": 7, "minX": 660, "maxX": 760, "minZ": 0, "maxZ": 200, "requiredQuestCode": null}, {"zoneId": 8, "minX": 760, "maxX": 960, "minZ": 0, "maxZ": 200, "requiredQuestCode": null}, {"zoneId": 9, "minX": 960, "maxX": 1140, "minZ": 40, "maxZ": 160, "requiredQuestCode": null}, {"zoneId": 10, "minX": 1140, "maxX": 1360, "minZ": 0, "maxZ": 200, "requiredQuestCode": null}, {"zoneId": 11, "minX": 2000, "maxX": 2040, "minZ": 0, "maxZ": 40, "requiredQuestCode": null}, {"zoneId": 12, "minX": 2100, "maxX": 2140, "minZ": 0, "maxZ": 40, "requiredQuestCode": null}, {"zoneId": 13, "minX": 2200, "maxX": 2240, "minZ": 0, "maxZ": 40, "requiredQuestCode": null}, {"zoneId": 101, "minX": 100, "maxX": 300, "minZ": 200, "maxZ": 400, "requiredQuestCode": null}, {"zoneId": 102, "minX": 350, "maxX": 450, "minZ": 200, "maxZ": 400, "requiredQuestCode": null}, {"zoneId": 103, "minX": 550, "maxX": 650, "minZ": 200, "maxZ": 400, "requiredQuestCode": null}, {"zoneId": 104, "minX": 712.5, "maxX": 787.5, "minZ": 212.5, "maxZ": 287.5, "requiredQuestCode": "MQ_BOSS_WORLDTREE"}, {"zoneId": 105, "minX": 850, "maxX": 950, "minZ": 200, "maxZ": 400, "requiredQuestCode": null}, {"zoneId": 106, "minX": 1050, "maxX": 1150, "minZ": 200, "maxZ": 400, "requiredQuestCode": null}, {"zoneId": 107, "minX": 1250, "maxX": 1350, "minZ": 200, "maxZ": 400, "requiredQuestCode": null}, {"zoneId": 108, "minX": 1400, "maxX": 1600, "minZ": 200, "maxZ": 400, "requiredQuestCode": null}, {"zoneId": 181, "minX": 2300, "maxX": 2340, "minZ": 0, "maxZ": 40, "requiredQuestCode": null}, {"zoneId": 182, "minX": 2400, "maxX": 2440, "minZ": 0, "maxZ": 40, "requiredQuestCode": null}, {"zoneId": 201, "minX": 120, "maxX": 280, "minZ": -160, "maxZ": 0, "requiredQuestCode": null}, {"zoneId": 202, "minX": 340, "maxX": 460, "minZ": -200, "maxZ": 0, "requiredQuestCode": null}, {"zoneId": 203, "minX": 520, "maxX": 680, "minZ": -160, "maxZ": 0, "requiredQuestCode": null}, {"zoneId": 204, "minX": 725, "maxX": 775, "minZ": -75, "maxZ": -25, "requiredQuestCode": "MQ2_CORE3"}, {"zoneId": 205, "minX": 840, "maxX": 960, "minZ": -200, "maxZ": 0, "requiredQuestCode": null}, {"zoneId": 206, "minX": 1040, "maxX": 1160, "minZ": -200, "maxZ": 0, "requiredQuestCode": null}, {"zoneId": 207, "minX": 1240, "maxX": 1360, "minZ": -200, "maxZ": 0, "requiredQuestCode": null}, {"zoneId": 208, "minX": 1440, "maxX": 1560, "minZ": -200, "maxZ": 0, "requiredQuestCode": null}, {"zoneId": 209, "minX": 1620, "maxX": 1780, "minZ": -160, "maxZ": 0, "requiredQuestCode": null}, {"zoneId": 281, "minX": 2500, "maxX": 2540, "minZ": 0, "maxZ": 40, "requiredQuestCode": null}, {"zoneId": 282, "minX": 2588, "maxX": 2652, "minZ": -12, "maxZ": 52, "requiredQuestCode": null}, {"zoneId": 900, "minX": 0, "maxX": 1200, "minZ": 0, "maxZ": 25, "requiredQuestCode": null}, {"zoneId": 901, "minX": 0, "maxX": 100, "minZ": 0, "maxZ": 100, "requiredQuestCode": null}, {"zoneId": 902, "minX": 0, "maxX": 50, "minZ": 0, "maxZ": 100, "requiredQuestCode": null}, {"zoneId": 903, "minX": 0, "maxX": 120, "minZ": 0, "maxZ": 90, "requiredQuestCode": null}, {"zoneId": 905, "minX": 0, "maxX": 40, "minZ": 0, "maxZ": 40, "requiredQuestCode": null}, {"zoneId": 910, "minX": 2700, "maxX": 2740, "minZ": 0, "maxZ": 30, "requiredQuestCode": null}, {"zoneId": 911, "minX": -2048, "maxX": 2048, "minZ": -2048, "maxZ": 2048, "requiredQuestCode": null}, {"zoneId": 301, "minX": 0, "maxX": 140, "minZ": -900, "maxZ": -760, "requiredQuestCode": null}, {"zoneId": 302, "minX": 220, "maxX": 320, "minZ": -940, "maxZ": -780, "requiredQuestCode": null}, {"zoneId": 303, "minX": 400, "maxX": 550, "minZ": -900, "maxZ": -780, "requiredQuestCode": null}, {"zoneId": 304, "minX": 620, "maxX": 690, "minZ": -855, "maxZ": -785, "requiredQuestCode": "MQ3_THUNDER3"}, {"zoneId": 305, "minX": 730, "maxX": 890, "minZ": -940, "maxZ": -780, "requiredQuestCode": null}, {"zoneId": 306, "minX": 930, "maxX": 1070, "minZ": -910, "maxZ": -780, "requiredQuestCode": null}, {"zoneId": 307, "minX": 1150, "maxX": 1310, "minZ": -900, "maxZ": -800, "requiredQuestCode": null}, {"zoneId": 308, "minX": 1350, "maxX": 1480, "minZ": -950, "maxZ": -800, "requiredQuestCode": null}, {"zoneId": 309, "minX": 1550, "maxX": 1710, "minZ": -940, "maxZ": -780, "requiredQuestCode": null}, {"zoneId": 909, "minX": 1.4, "maxX": 22.6, "minZ": 1.4, "maxZ": 12.6, "requiredQuestCode": null}, {"zoneId": 950, "minX": 3000, "maxX": 3100, "minZ": 0, "maxZ": 100, "requiredQuestCode": null}, {"zoneId": 283, "minX": 2800, "maxX": 2840, "minZ": 0, "maxZ": 40, "requiredQuestCode": null}, {"zoneId": 285, "minX": 2900, "maxX": 2940, "minZ": 0, "maxZ": 40, "requiredQuestCode": null}];

var spkmodConstants = (function() {
	try {
		if (typeof window !== "undefined" && window.localStorage) {
			const cached = localStorage.getItem("spkmod-constants-cache");
			if (cached) return JSON.parse(cached);
		}
	} catch (_) {}
	return { portals: DEFAULT_PORTALS, raids: DEFAULT_RAIDS, zones: DEFAULT_WORLD_ZONES };
})();

var Portals = spkmodConstants.portals || DEFAULT_PORTALS;
window.Portals = Portals;
const spkmodPortalPathCache = new Map();
window.spkmodRaids = spkmodConstants.raids || DEFAULT_RAIDS;
var WorldZones = spkmodConstants.zones || DEFAULT_WORLD_ZONES;
window.WorldZones = WorldZones;

(async function() {
	try {
		const res = await fetch("https://raw.githubusercontent.com/DJTOMATO/SpeakiRPG/main/assets/constants.json");
		if (res.ok) {
			const data = await res.json();
			if (data) {
				if (data.portals) {
					Portals = data.portals;
					window.Portals = Portals;
					spkmodPortalPathCache.clear();
				}
				if (data.raids) {
					window.spkmodRaids = data.raids;
				}
				if (data.zones && Array.isArray(data.zones)) {
					WorldZones = data.zones;
					window.WorldZones = WorldZones;
				}
				if (typeof window !== "undefined" && window.localStorage) {
					try {
						localStorage.setItem("spkmod-constants-cache", JSON.stringify(data));
					} catch (_) {}
				}
			}
		}
	} catch (e) {
		console.warn("[SpeakiMod+] Failed to load constants.json from GitHub:", e);
	}
})();

window.lunCompletedQuests = new Set();
try {
	const saved = localStorage.getItem('lunCompletedQuests');
	if (saved) {
		JSON.parse(saved).forEach(code => window.lunCompletedQuests.add(code));
	}
} catch(e) {}

window.__spkmodMergeCompletedQuests = function(data) {
    if (!Array.isArray(data)) return false;

    const completed = window.lunCompletedQuests;
    let changed = false;

    for (const quest of data) {
        if (!quest?.isCompleted || quest.code == null) continue;

        if (!completed.has(quest.code)) {
            completed.add(quest.code);
            changed = true;
        }
    }

    if (changed) {
        try {
            localStorage.setItem("lunCompletedQuests", JSON.stringify([...completed]));
        } catch (_) {}
    }

    return changed;
};

function spkmodCacheQuestRecord(quest, fallbackPeriod, orderIndex) {
    if (!quest?.questId) return null;

    const cache = window.__spkmodCachedQuests || (window.__spkmodCachedQuests = {});
    const id = String(quest.questId);
    const existing = cache[id];

    if (!existing) {
        if (!quest.period && fallbackPeriod) {
            quest.period = fallbackPeriod;
        }
        if (orderIndex !== undefined) {
            quest._orderIndex = orderIndex;
        }

        cache[id] = quest;
        if (typeof reconcileVirtualQuestPin === "function" && !id.startsWith("v_")) {
            reconcileVirtualQuestPin(quest);
        }

        return quest;
    }

    if (existing === quest) {
        if (!existing.period && fallbackPeriod) {
            existing.period = fallbackPeriod;
        }
        if (orderIndex !== undefined) {
            existing._orderIndex = orderIndex;
        }
        if (typeof reconcileVirtualQuestPin === "function" && !id.startsWith("v_")) {
            reconcileVirtualQuestPin(existing);
        }

        return existing;
    }

    for (const [key, value] of Object.entries(quest)) {
        if (value === undefined || existing[key] === value) continue;

        existing[key] = value;
    }

    if (!existing.period && fallbackPeriod) {
        existing.period = fallbackPeriod;
    }
    if (orderIndex !== undefined) {
        existing._orderIndex = orderIndex;
    }
    if (typeof reconcileVirtualQuestPin === "function" && !id.startsWith("v_")) {
        reconcileVirtualQuestPin(existing);
    }

    return existing;
}

const origXhrOpen = XMLHttpRequest.prototype.open;
XMLHttpRequest.prototype.open = function(method, url) {
	this.addEventListener('load', function() {
		if (url && typeof url === 'string' && url.includes('/api/quests')) {
			try {
				const data = JSON.parse(this.responseText);
				window.__spkmodMergeCompletedQuests(data);
			} catch(e) {}
		}
	});
	origXhrOpen.apply(this, arguments);
};

const ZoneSequences = [1, 2, 5, 3, 6, 4, 7, 8, 9, 10];
const Waypoints = {
	3: [
		{
			x: 272,
			z: 106,
			crossed: false
		}
	]
};

function getSpkmodPortalPath(startZone, endZone) {
    if (startZone === endZone) return [];

    const key = `${startZone}>${endZone}`;

    if (spkmodPortalPathCache.has(key)) {
        return spkmodPortalPathCache.get(key);
    }

    const queue = [startZone];
    const visited = new Set([startZone]);
    const parents = new Map();

    let head = 0;
    let found = false;

    while (head < queue.length) {
        const current = queue[head++];

        if (current === endZone) {
            found = true;
            break;
        }

        const neighbors = Portals[current];

        if (!neighbors) continue;

        for (const rawNextZone of Object.keys(neighbors)) {
            const nextZone = parseInt(rawNextZone, 10);

            if (!Number.isFinite(nextZone) || visited.has(nextZone)) continue;

            visited.add(nextZone);
            parents.set(nextZone, current);
            queue.push(nextZone);
        }
    }

    if (!found) {
        spkmodPortalPathCache.set(key, null);
        return null;
    }

    const path = [];
    let current = endZone;

    while (current !== startZone) {
        if (!parents.has(current)) {
            spkmodPortalPathCache.set(key, null);
            return null;
        }

        path.push(current);
        current = parents.get(current);
    }

    path.reverse();

    spkmodPortalPathCache.set(key, path);

    return path;
}
