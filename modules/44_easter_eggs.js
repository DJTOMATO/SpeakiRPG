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
const spkmodEasterEggs = (() => {
	"use strict";

	const STORAGE_KEY = "spkmod-easter-eggs";
	const VALID_EGG_RE = /^(wt|mt|wb|gv)_(0[1-9]|1[0-9]|2[0-5])$/;
	const MAX_INTERACT_DIST = 7.0;
	const TOTAL_EGGS = 100;
	const PER_TOWN = 25;
	const HOVER_THROTTLE_MS = 90;

	const ZONE_WT = 1;
	const ZONE_MT = 104;
	const ZONE_WB = 204;
	const ZONE_GV = 304;

	const TOWN_PREFIX_BY_ZONE = {
		[ZONE_WT]: "wt",
		[ZONE_MT]: "mt",
		[ZONE_WB]: "wb",
		[ZONE_GV]: "gv"
	};

	const ZONE_BY_PREFIX = {
		wt: ZONE_WT,
		mt: ZONE_MT,
		wb: ZONE_WB,
		gv: ZONE_GV
	};

	// 81 unique unused PNG/JPEG emote artworks (36 from contact sheet + 45 extra)
	// Combined with the 19 existing eggs in Beastfolk (7) & Ghostfolk (12) = 100 unique eggs.
	//
	// Beastfolk new eggs (wb_08 .. wb_25 = 18 eggs) — exact procedural non-clipping placements
	const WB_EXTRA_EGGS = [
		{ id: "wb_08", emote: "beam",    url: "https://i.imgur.com/prgd47X.png",  x: 771.55, y: 0.38, z: -68.62, rotY: Math.PI,      size: 0.36 }, // Back of Onsen blanket chest
		{ id: "wb_09", emote: "smile",   url: "https://i.imgur.com/Cwen62T.png",  x: 773.25, y: 0.38, z: -68.62, rotY: Math.PI,      size: 0.36 }, // Back of Onsen winter planter
		{ id: "wb_10", emote: "SPK_13",  url: "https://i.imgur.com/Oe1Vc1e.png",  x: 772.25, y: 0.25, z: -64.50, rotY: 0,            size: 0.34 }, // Under Onsen alcove tea table
		{ id: "wb_11", emote: "SPK_21",  url: "https://i.imgur.com/t99EGUR.png",  x: 770.50, y: 0.32, z: -52.72, rotY: 0,            size: 0.36 }, // Outer south Onsen rock rim
		{ id: "wb_12", emote: "SPK_34",  url: "https://i.imgur.com/Dth9YXo.png",  x: 773.48, y: 0.42, z: -54.10, rotY: Math.PI / 2,  size: 0.34 }, // Behind Onsen Urorong prop
		{ id: "wb_13", emote: "SPK_49",  url: "https://i.imgur.com/5aO3YMg.png",  x: 769.80, y: 0.45, z: -48.08, rotY: Math.PI,      size: 0.36 }, // Outer north Izakaya fence
		{ id: "wb_14", emote: "SPK_61",  url: "https://i.imgur.com/IHVX34k.png",  x: 770.00, y: 0.45, z: -38.92, rotY: 0,            size: 0.36 }, // Outer south Izakaya fence
		{ id: "wb_15", emote: "t_118",   url: "https://i.imgur.com/bUYyxDa.png",  x: 766.20, y: 0.28, z: -46.18, rotY: Math.PI,      size: 0.34 }, // Under Izakaya hearth rim
		{ id: "wb_16", emote: "t_164",   url: "https://i.imgur.com/wCcFk8N.png",  x: 768.60, y: 0.32, z: -40.28, rotY: 0,            size: 0.34 }, // Tucked low on south face of Izakaya L-counter wing
		{ id: "wb_17", emote: "spk_98",  url: "https://i.imgur.com/30qxVIm.png",  x: 763.00, y: 0.26, z: -43.50, rotY: -Math.PI / 2, size: 0.34 }, // Under Izakaya porch table
		{ id: "wb_18", emote: "t_213",   url: "https://i.imgur.com/EWHw2hp.png",  x: 726.07, y: 0.55, z: -45.50, rotY: -Math.PI / 2, size: 0.38 }, // Back of Hotteok stall
		{ id: "wb_19", emote: "t_105",   url: "https://i.imgur.com/377Sq4f.jpeg", x: 733.30, y: 0.52, z: -39.17, rotY: 0,            size: 0.38 }, // Back of Cake stall
		{ id: "wb_20", emote: "t_158",   url: "https://i.imgur.com/t7E1Cpn.jpeg", x: 737.73, y: 0.36, z: -39.90, rotY: Math.PI / 2,  size: 0.34 }, // Behind Gift box stack
		{ id: "wb_21", emote: "t_252",   url: "https://i.imgur.com/aocfo7C.jpeg", x: 730.20, y: 0.34, z: -47.88, rotY: Math.PI,      size: 0.34 }, // Behind Market apple crate
		{ id: "wb_22", emote: "t_177",   url: "https://i.imgur.com/VItgPdR.png",  x: 737.33, y: 0.36, z: -46.80, rotY: Math.PI / 2,  size: 0.34 }, // Behind Market winter crate
		{ id: "wb_23", emote: "t_171",   url: "https://i.imgur.com/xosCNh0.png",  x: 735.80, y: 0.46, z: -53.38, rotY: Math.PI,      size: 0.36 }, // Back of Omikuji stand
		{ id: "wb_24", emote: "t_182",   url: "https://i.imgur.com/Sk7wjeZ.png",  x: 726.30, y: 0.65, z: -60.03, rotY: Math.PI,      size: 0.34 }, // Back of Left Totem pole
		{ id: "wb_25", emote: "t_94",    url: "https://i.imgur.com/fkmrcaL.png",  x: 732.70, y: 0.65, z: -60.03, rotY: Math.PI,      size: 0.34 }  // Back of Right Totem pole
	];

	// Ghostfolk extra & redistributed eggs (19 eggs: 1 fixed Wishing Board + 18 snapped across native village/marsh)
	// Combined with 6 embedded mod-area eggs in 43_ghost_village.js (Disco: 2, Pier: 2, Cafe: 2) = 25 unique eggs.
	const GV_EXTRA_EGGS = [
		// Moved out of Disco & Cafe onto native Ghost Swamp buildings/props
		{ id: "gv_02", emote: "t_141",   url: "https://i.imgur.com/oQBeDQk.png",  x: 627.70, y: 0.62, z: -848.30, dirX:  0.707, dirZ:  0.707, rotY: -2.356, snapMaxDist: 3.5, size: 0.36 }, // Back (NW) wall of 2F Ghost House
		{ id: "gv_03", emote: "t_296",   url: "https://i.imgur.com/2dAe64S.jpeg", x: 641.20, y: 0.62, z: -853.60, dirX:  0.343, dirZ:  0.939, rotY: -2.792, snapMaxDist: 3.5, size: 0.36 }, // Back (N) wall of North Ghost House
		{ id: "gv_05", emote: "t_224",   url: "https://i.imgur.com/Ld2NPXM.png",  x: 682.80, y: 0.62, z: -849.70, dirX: -0.813, dirZ:  0.582, rotY:  2.192, snapMaxDist: 3.5, size: 0.36 }, // Back (NE) wall of Mask Workshop
		{ id: "gv_06", emote: "t_449",   url: "https://i.imgur.com/J9kOIqa.jpeg", x: 655.00, y: 0.68, z: -851.60, dirX:  0.000, dirZ:  1.000, rotY:  Math.PI, snapMaxDist: 3.5, size: 0.36 }, // Back (N) base of Marsh Lantern Tower
		{ id: "gv_09", emote: "t_388",   url: "https://i.imgur.com/8XNkG5A.png",  x: 623.60, y: 0.50, z: -845.00, dirX:  1.000, dirZ:  0.000, rotY: -Math.PI / 2, snapMaxDist: 2.5, size: 0.36 }, // Outer west side of NW wood fence
		{ id: "gv_10", emote: "t_387",   url: "https://i.imgur.com/hfwvrbf.png",  x: 685.75, y: 0.48, z: -853.90, dirX: -0.781, dirZ:  0.625, rotY:  2.246, snapMaxDist: 3.0, size: 0.36 }, // Behind NE parcel pile
		// Native Ghost Swamp landmarks, bridges, arches, stilt houses & trees
		{ id: "gv_13", emote: "t_340",   url: "https://i.imgur.com/lTBsgXb.jpeg", x: 635.40, y: 0.55, z: -839.00, dirX:  1.000, dirZ:  0.000, rotY: -Math.PI / 2, snapMaxDist: 3.0, size: 0.36 }, // Outer west rail of West Mist Footbridge
		{ id: "gv_14", emote: "t_148",   url: "https://i.imgur.com/KUSTBuV.png",  x: 673.40, y: 0.55, z: -839.00, dirX: -1.000, dirZ:  0.000, rotY:  Math.PI / 2, snapMaxDist: 3.0, size: 0.36 }, // Outer east rail of East Mist Footbridge
		{ id: "gv_15", emote: "t_169",   url: "https://i.imgur.com/zRmTxkE.jpeg", x: 646.45, y: 0.72, z: -833.25, dirX:  0.479, dirZ:  0.878, rotY: -2.642, snapMaxDist: 2.5, size: 0.36 }, // Back of Village Notice Board
		{ id: "gv_16", emote: "t_10",    url: "https://i.imgur.com/PQLYDQT.png",  x: 662.45, y: 0.46, z: -833.45, dirX: -0.565, dirZ:  0.825, rotY:  2.542, snapMaxDist: 2.5, size: 0.34 }, // Back of North bench row
		{ id: "gv_17", emote: "t_113",   url: "https://i.imgur.com/iPdw2TH.png",  x: 640.00, y: 0.58, z: -816.20, dirX:  0.000, dirZ: -1.000, rotY:  0.000, snapMaxDist: 3.0, size: 0.36 }, // South outer base of Grand Arch
		{ id: "gv_18", emote: "t_51",    url: "https://i.imgur.com/91pUQBR.png",  x: 655.00, y: 0.55, z: -825.60, dirX:  0.000, dirZ: -1.000, rotY:  0.000, snapMaxDist: 3.5, size: 0.36 }, // South rim of Marsh Spring Fountain
		{ id: "gv_19", emote: "t_290",   url: "https://i.imgur.com/7IyPh7X.jpeg", x: 667.95, y: 0.58, z: -809.15, dirX: -0.985, dirZ:  0.170, rotY:  1.742, snapMaxDist: 2.8, size: 0.34 }, // Back/east side of Mail Stand
		{ id: "gv_20", emote: "t_235",   url: "https://i.imgur.com/i8IsIsC.png",  x: 640.00, y: 0.52, z: -795.60, dirX:  0.000, dirZ: -1.000, rotY:  0.000, snapMaxDist: 3.5, size: 0.36 }, // Outer south rim of Marsh Pier
		{ id: "gv_21", emote: "t_341",   url: "https://i.imgur.com/goKDN44.png",  x: 626.60, y: 0.62, z: -791.20, dirX:  0.793, dirZ: -0.609, rotY: -0.916, snapMaxDist: 3.8, size: 0.36 }, // Outer SW stilt/wall of West Stilt House
		{ id: "gv_22", emote: "t_310",   url: "https://i.imgur.com/cQRthWr.png",  x: 662.00, y: 0.62, z: -789.30, dirX:  0.000, dirZ: -1.000, rotY:  0.000, snapMaxDist: 3.8, size: 0.36 }, // Outer south stilt/wall of East Stilt House
		{ id: "gv_23", emote: "t_330",   url: "https://i.imgur.com/OIOyVG1.jpeg", x: 678.90, y: 0.62, z: -800.00, dirX: -1.000, dirZ:  0.000, rotY:  Math.PI / 2, snapMaxDist: 3.2, size: 0.36 }, // East back bark of Great Marsh Tree
		{ id: "gv_24", emote: "t_352",   url: "https://i.imgur.com/np2i80p.png",  x: 621.40, y: 0.58, z: -804.60, dirX:  0.707, dirZ:  0.707, rotY: -2.356, snapMaxDist: 3.0, size: 0.36 }, // SW back bark of Crooked Marsh Tree
		{ id: "gv_25", emote: "t_366",   url: "https://i.imgur.com/HIjEbBW.png",  x: 643.50, y: 0.85, z: -821.85, rotY: 0.25 + Math.PI, size: 0.36, fixed: true } // Back of Shoreline Wishing Board (mod prop)
	];

	// Monatium eggs (mt_01 .. mt_25 = 25 eggs, Zone 104, bounds 712.5..787.5, 212.5..287.5)
	// Zero eggs on or near Monatium Cinema (770, 279).
	// First 4 are fixed SpeakiMod prop spots; remaining 21 use tight local surface-snap (snapMaxDist)
	// with verified scanned fallback orientation (rotY) so all 25 eggs always load reliably.
	const MT_EGGS = [
		{ id: "mt_01", emote: "t_380",   url: "https://i.imgur.com/kTYsYe2.png",  x: 718.20, y: 0.90, z: 245.18, rotY: -0.35 + Math.PI, size: 0.36, fixed: true }, // Back of Monatium Wishing Board
		{ id: "mt_02", emote: "t_398",   url: "https://i.imgur.com/fW1qtsY.png",  x: 728.00, y: 0.58, z: 273.24, rotY: 0,               size: 0.38, fixed: true }, // Back of Concert Stage deck
		{ id: "mt_03", emote: "t_412",   url: "https://i.imgur.com/uSy3qp5.png",  x: 723.46, y: 0.45, z: 272.70, rotY: -Math.PI / 2,    size: 0.36, fixed: true }, // Under West Concert Stage side
		{ id: "mt_04", emote: "t_426",   url: "https://i.imgur.com/AZgy54z.png",  x: 732.54, y: 0.45, z: 272.70, rotY: Math.PI / 2,     size: 0.36, fixed: true }, // Under East Concert Stage side
		// 21 tight-snapped spots on real native Monatium structures (none near Cinema 770,279)
		{ id: "mt_05", emote: "t_439",   url: "https://i.imgur.com/Mmgw5by.jpeg", x: 746.00, y: 0.62, z: 264.55, dirX:  0.000, dirZ:  1.000, rotY:  Math.PI,     snapMaxDist: 2.8, size: 0.36 }, // Central Tower north wall (west half)
		{ id: "mt_06", emote: "cart",    url: "https://i.imgur.com/3xf6FUm.png",  x: 781.35, y: 0.62, z: 281.20, dirX: -0.707, dirZ: -0.707, rotY:  0.785,       snapMaxDist: 3.0, size: 0.36 }, // SE Tower outer east/SE wall (away from Cinema)
		{ id: "mt_07", emote: "hmf",     url: "https://i.imgur.com/dHVaQfU.png",  x: 718.60, y: 0.62, z: 218.60, dirX:  0.707, dirZ:  0.707, rotY: -2.356,       snapMaxDist: 3.0, size: 0.36 }, // NW Tower outer NW wall
		{ id: "mt_08", emote: "sp4",     url: "https://i.imgur.com/qF20Asi.png",  x: 714.60, y: 0.62, z: 232.30, dirX:  0.894, dirZ:  0.447, rotY: -2.034,       snapMaxDist: 3.0, size: 0.36 }, // W-N Building outer west wall
		{ id: "mt_09", emote: "spk_143", url: "https://i.imgur.com/GE7loZQ.jpeg", x: 714.60, y: 0.62, z: 267.70, dirX:  0.894, dirZ: -0.447, rotY: -1.107,       snapMaxDist: 3.0, size: 0.36 }, // W-S Building outer west wall
		{ id: "mt_10", emote: "SPK_23",  url: "https://i.imgur.com/y4npLel.png",  x: 718.60, y: 0.62, z: 281.40, dirX:  0.707, dirZ: -0.707, rotY: -0.785,       snapMaxDist: 3.0, size: 0.36 }, // SW Tower outer SW wall
		{ id: "mt_11", emote: "SPK_31",  url: "https://i.imgur.com/43ZFNTX.png",  x: 736.84, y: 0.56, z: 275.40, dirX:  0.000, dirZ: -1.000, rotY:  0.000,       snapMaxDist: 3.0, size: 0.36 }, // Ring Tree 157.5° south side
		{ id: "mt_12", emote: "SPK_43",  url: "https://i.imgur.com/UDtBR8Z.png",  x: 741.00, y: 0.42, z: 234.45, dirX:  0.000, dirZ:  1.000, rotY:  Math.PI,     snapMaxDist: 2.8, size: 0.34 }, // Fountain north rim
		{ id: "mt_13", emote: "SPK_54",  url: "https://i.imgur.com/zewUSsB.png",  x: 746.15, y: 0.42, z: 231.35, dirX: -0.707, dirZ:  0.707, rotY:  2.356,       snapMaxDist: 2.6, size: 0.34 }, // Bench 315° back face
		{ id: "mt_14", emote: "SPK_8",   url: "https://i.imgur.com/gjQRkBQ.png",  x: 781.40, y: 0.62, z: 218.60, dirX: -0.707, dirZ:  0.707, rotY:  2.356,       snapMaxDist: 3.0, size: 0.36 }, // NE Tower outer NE wall
		{ id: "mt_15", emote: "t_125",   url: "https://i.imgur.com/fIWul54.png",  x: 764.05, y: 0.56, z: 262.45, dirX: -0.707, dirZ:  0.707, rotY:  2.356,       snapMaxDist: 3.0, size: 0.36 }, // Ring Prop 337.5° outer NE side
		{ id: "mt_16", emote: "t_46",    url: "https://i.imgur.com/etWdzLn.png",  x: 785.40, y: 0.62, z: 232.30, dirX: -0.894, dirZ:  0.447, rotY:  2.034,       snapMaxDist: 3.0, size: 0.36 }, // E-N Building outer east wall
		{ id: "mt_17", emote: "spk_92",  url: "https://i.imgur.com/2GJVoOs.png",  x: 785.40, y: 0.62, z: 267.70, dirX: -0.894, dirZ: -0.447, rotY:  1.107,       snapMaxDist: 3.0, size: 0.36 }, // E-S Building outer east wall
		{ id: "mt_18", emote: "spk_149", url: "https://i.imgur.com/dcUy2Du.png",  x: 744.55, y: 0.56, z: 282.90, dirX:  0.000, dirZ: -1.000, rotY:  0.000,       snapMaxDist: 3.0, size: 0.36 }, // Ring Prop 112.5° south side
		{ id: "mt_19", emote: "t_135",   url: "https://i.imgur.com/ll2O12j.png",  x: 750.00, y: 0.62, z: 272.95, dirX:  0.000, dirZ: -1.000, rotY:  0.000,       snapMaxDist: 2.8, size: 0.36 }, // Central Tower south wall
		{ id: "mt_20", emote: "t_3",     url: "https://i.imgur.com/RASX2Hq.png",  x: 758.70, y: 0.62, z: 268.75, dirX: -1.000, dirZ:  0.000, rotY:  Math.PI / 2, snapMaxDist: 2.8, size: 0.36 }, // Central Tower east wall
		{ id: "mt_21", emote: "t_196",   url: "https://i.imgur.com/YDKLK9n.jpeg", x: 735.85, y: 0.42, z: 231.35, dirX:  0.707, dirZ:  0.707, rotY: -2.356,       snapMaxDist: 2.6, size: 0.34 }, // Bench 225° back face
		{ id: "mt_22", emote: "t_244",   url: "https://i.imgur.com/tLElgHo.png",  x: 735.85, y: 0.42, z: 241.65, dirX:  0.707, dirZ: -0.707, rotY: -0.785,       snapMaxDist: 2.6, size: 0.34 }, // Bench 135° back face
		{ id: "mt_23", emote: "t_256",   url: "https://i.imgur.com/n6qxZwj.png",  x: 746.15, y: 0.42, z: 241.65, dirX: -0.707, dirZ: -0.707, rotY:  0.785,       snapMaxDist: 2.6, size: 0.34 }, // Bench 45° back face
		{ id: "mt_24", emote: "t_269",   url: "https://i.imgur.com/dctnhGm.png",  x: 741.30, y: 0.62, z: 268.75, dirX:  1.000, dirZ:  0.000, rotY: -Math.PI / 2, snapMaxDist: 2.8, size: 0.36 }, // Central Tower west wall
		{ id: "mt_25", emote: "t_210",   url: "https://i.imgur.com/2xlyhsU.png",  x: 755.45, y: 0.56, z: 282.90, dirX:  0.000, dirZ: -1.000, rotY:  0.000,       snapMaxDist: 3.0, size: 0.36 }  // Ring Prop 67.5° south side
	];

	// World Tree eggs (wt_01 .. wt_25 = 25 eggs, Zone 1, bounds 0..100, 0..100)
	// Every egg is anchored directly against a real native structure/wall/fence/pillar/bark surface
	// using tight local surface-snapping (snapMaxDist) with verified fallback orientation (rotY).
	const WT_EGGS = [
		{ id: "wt_01", emote: "t_180",   url: "https://i.imgur.com/suVjb8G.jpeg", x: 40.40, y: 0.72, z: 50.00, dirX:  1.000, dirZ:  0.000, rotY: -Math.PI / 2, snapMaxDist: 3.5, size: 0.36 }, // World Tree trunk west bark
		{ id: "wt_02", emote: "t_6",     url: "https://i.imgur.com/b9DksAj.png",  x: 44.00, y: 0.58, z: 85.30, dirX:  0.000, dirZ: -1.000, rotY:  0.000,       snapMaxDist: 2.6, size: 0.36 }, // Back (south) wall of Town Hall (YVe)
		{ id: "wt_03", emote: "t_22",    url: "https://i.imgur.com/FTstarS.png",  x: 49.35, y: 0.52, z: 81.00, dirX: -1.000, dirZ:  0.000, rotY:  Math.PI / 2, snapMaxDist: 2.6, size: 0.36 }, // East side wall of Town Hall (YVe)
		{ id: "wt_04", emote: "t_149",   url: "https://i.imgur.com/sPai2dE.jpeg", x: 32.90, y: 0.50, z: 12.50, dirX:  1.000, dirZ:  0.000, rotY: -Math.PI / 2, snapMaxDist: 2.5, size: 0.36 }, // Outer west Pumpkin Patch fence
		{ id: "wt_05", emote: "t_107",   url: "https://i.imgur.com/0PbJDFz.png",  x: 44.00, y: 0.50, z:  5.90, dirX:  0.000, dirZ:  1.000, rotY:  Math.PI,     snapMaxDist: 2.5, size: 0.36 }, // Outer north Pumpkin Patch fence
		{ id: "wt_06", emote: "t_65",    url: "https://i.imgur.com/SCAHNR3.png",  x: 55.10, y: 0.50, z: 15.00, dirX: -1.000, dirZ:  0.000, rotY:  Math.PI / 2, snapMaxDist: 2.5, size: 0.36 }, // Outer east Pumpkin Patch fence
		{ id: "wt_07", emote: "spk_145", url: "https://i.imgur.com/EAIfmbW.jpeg", x: 72.00, y: 0.55, z:  3.35, dirX:  0.000, dirZ: -1.000, rotY:  0.000,       snapMaxDist: 3.0, size: 0.36 }, // North Town Wall behind Express Station
		{ id: "wt_08", emote: "t_25",    url: "https://i.imgur.com/f6v0iRX.png",  x: 67.00, y: 0.65, z: 23.45, dirX:  0.000, dirZ:  1.000, rotY:  Math.PI,     snapMaxDist: 2.6, size: 0.36 }, // Outer north back of Side Podium N wall
		{ id: "wt_09", emote: "t_127",   url: "https://i.imgur.com/IwtWMNE.png",  x: 81.00, y: 0.48, z: 23.45, dirX:  0.000, dirZ:  1.000, rotY:  Math.PI,     snapMaxDist: 2.6, size: 0.36 }, // Outer NE back of Side Podium N wall
		{ id: "wt_10", emote: "t_122",   url: "https://i.imgur.com/NJ1Skvi.jpeg", x: 90.30, y: 0.68, z: 33.50, dirX: -1.000, dirZ:  0.000, rotY:  Math.PI / 2, snapMaxDist: 2.6, size: 0.36 }, // Outer east back of East Podium wall
		{ id: "wt_11", emote: "t_93",    url: "https://i.imgur.com/jkCF4ub.png",  x: 74.00, y: 0.62, z: 43.55, dirX:  0.000, dirZ: -1.000, rotY:  0.000,       snapMaxDist: 2.6, size: 0.36 }, // Outer south back of Side Podium S wall
		{ id: "wt_12", emote: "t_226",   url: "https://i.imgur.com/RfK2wMy.png",  x: 94.50, y: 0.56, z: 63.20, dirX:  0.000, dirZ: -1.000, rotY:  0.000,       snapMaxDist: 2.6, size: 0.36 }, // Raid Station N outer back pillar (94.5)
		{ id: "wt_13", emote: "t_238",   url: "https://i.imgur.com/HRO69u7.png",  x: 80.50, y: 0.56, z: 64.80, dirX:  0.000, dirZ:  1.000, rotY:  Math.PI,     snapMaxDist: 2.6, size: 0.36 }, // Raid Station S outer back pillar (80.5)
		{ id: "wt_14", emote: "t_288",   url: "https://i.imgur.com/ArAt7Ln.jpeg", x: 66.15, y: 0.52, z: 66.20, dirX:  1.000, dirZ:  0.000, rotY: -Math.PI / 2, snapMaxDist: 2.6, size: 0.36 }, // Raid Station S outer west pillar (66.5)
		{ id: "wt_15", emote: "t_307",   url: "https://i.imgur.com/fIaRekF.png",  x: 58.25, y: 0.62, z: 74.65, dirX: -0.500, dirZ: -0.866, rotY:  0.524,       snapMaxDist: 2.8, size: 0.36 }, // Back (SE) of Hut 60°
		{ id: "wt_16", emote: "t_318",   url: "https://i.imgur.com/6tkFOCX.png",  x: 29.75, y: 0.62, z: 74.65, dirX:  0.500, dirZ: -0.866, rotY: -0.524,       snapMaxDist: 2.8, size: 0.36 }, // Back (SW) of Hut 120°
		{ id: "wt_17", emote: "t_343",   url: "https://i.imgur.com/iWCpIIN.png",  x: 18.30, y: 0.60, z: 82.10, dirX:  0.625, dirZ: -0.781, rotY: -0.675,       snapMaxDist: 3.0, size: 0.36 }, // Back (SW) of Stage/Train Spot (Zh)
		{ id: "wt_18", emote: "t_354",   url: "https://i.imgur.com/fErgMBH.png",  x: 10.05, y: 0.65, z: 50.00, dirX:  1.000, dirZ:  0.000, rotY: -Math.PI / 2, snapMaxDist: 3.2, size: 0.36 }, // West back wall of Round Tower ($Ve)
		{ id: "wt_19", emote: "t_364",   url: "https://i.imgur.com/sLohyvU.png",  x: 29.75, y: 0.62, z: 25.35, dirX:  0.500, dirZ:  0.866, rotY:  2.618,       snapMaxDist: 2.8, size: 0.36 }, // Back (NW) of Hut 240°
		{ id: "wt_20", emote: "t_375",   url: "https://i.imgur.com/U16Dqm3.png",  x: 58.25, y: 0.62, z: 25.35, dirX: -0.500, dirZ:  0.866, rotY: -2.618,       snapMaxDist: 2.8, size: 0.36 }, // Back (NE) of Hut 300°
		{ id: "wt_21", emote: "t_390",   url: "https://i.imgur.com/HaumZcX.png",  x: 44.00, y: 0.52, z: 36.05, dirX:  0.000, dirZ:  1.000, rotY:  Math.PI,     snapMaxDist: 2.5, size: 0.34 }, // Back (N) of Stall 270°
		{ id: "wt_22", emote: "t_401",   url: "https://i.imgur.com/xUa4CoC.png",  x: 31.95, y: 0.52, z: 57.00, dirX:  0.866, dirZ: -0.500, rotY: -1.047,       snapMaxDist: 2.5, size: 0.34 }, // Back (SW) of Stall 150°
		{ id: "wt_23", emote: "t_411",   url: "https://i.imgur.com/BXj6X17.png",  x: 56.05, y: 0.52, z: 57.00, dirX: -0.866, dirZ: -0.500, rotY:  1.047,       snapMaxDist: 2.5, size: 0.34 }, // Back (SE) of Stall 30°
		{ id: "wt_24", emote: "t_422",   url: "https://i.imgur.com/GSf6RZB.png",  x: 87.00, y: 0.48, z: 52.80, dirX:  0.000, dirZ: -1.000, rotY:  0.000,       snapMaxDist: 2.5, size: 0.36 }, // Outer south face of East Walkway fence
		{ id: "wt_25", emote: "t_433",   url: "https://i.imgur.com/t1PAcQp.png",  x: 31.95, y: 0.52, z: 43.00, dirX:  0.866, dirZ:  0.500, rotY: -2.094,       snapMaxDist: 2.5, size: 0.34 }  // Back (NW) of Stall 210°
	];

	function loadFoundSet() {
		try {
			const raw = localStorage.getItem(STORAGE_KEY);
			if (!raw) return new Set();
			const arr = JSON.parse(raw);
			if (!Array.isArray(arr)) return new Set();
			return new Set(arr.map(x => String(x || "").trim().toLowerCase()).filter(x => VALID_EGG_RE.test(x)));
		} catch (_) {
			return new Set();
		}
	}

	function saveFoundSet(set) {
		try {
			localStorage.setItem(STORAGE_KEY, JSON.stringify([...set].sort()));
		} catch (_) {}
	}

	let foundEggs = loadFoundSet();
	// zoneId -> Map<eggId, THREE.Mesh>
	const registeredMeshes = new Map();
	// zoneId -> { group, scene, builtAt, retried }
	const spawnedZoneGroups = new Map();
	const activeSparkles = [];
	let animRaf = 0;
	let lastHoverTs = 0;
	let hoveredCursorActive = false;
	let pointerDownPos = null;
	let listenersBound = false;
	let lastActiveZone = NaN;
	let cachedCanvas = null;
	let lastTaggedSyncTs = 0;

	function getGs() {
		return (typeof gameState !== "undefined" && gameState) ? gameState : (window.gameState || null);
	}

	function getThree() {
		return (typeof spkmodGetThreeIfReady === "function" ? spkmodGetThreeIfReady() : null)
			|| (typeof THREE !== "undefined" && THREE)
			|| window.THREE
			|| null;
	}

	function getCurZoneId() {
		const gs = getGs();
		if (!gs) return NaN;
		if (typeof gs.visualZoneId === "number" && !isNaN(gs.visualZoneId)) return gs.visualZoneId;
		if (gs.zoneId != null) return Number(gs.zoneId) % 10000;
		return NaN;
	}

	function tEgg(key, vars) {
		try {
			const lang = (typeof spkmodLang === "string" && spkmodLang)
				|| (typeof currentLanguage === "string" && currentLanguage)
				|| localStorage.getItem("spkmod-lang")
				|| "en";
			const tr = (typeof spkmodTranslations !== "undefined" && spkmodTranslations) ? spkmodTranslations : {};
			let s = (tr[lang] && tr[lang][key]) || (tr.en && tr.en[key]) || "";
			if (!s) {
				const fb = {
					eggFoundToast: "🥚 Easter Egg Found! ({n}/{total})",
					eggAlreadyFoundToast: "🥚 Already found! ({n}/{total})",
					eggTownWT: "World Tree",
					eggTownMT: "Monatium",
					eggTownWB: "Beastfolk Village",
					eggTownGV: "Ghostfolk Village"
				};
				s = fb[key] || key;
			}
			if (vars && typeof vars === "object") {
				for (const [k, v] of Object.entries(vars)) {
					s = s.replace(new RegExp("\\{" + k + "\\}", "g"), String(v));
				}
			}
			return s;
		} catch (_) {
			return key;
		}
	}

	function showEggToast(msg) {
		try {
			if (typeof window.spkmodShowToast === "function") {
				window.spkmodShowToast(msg, 3200);
				return;
			}
		} catch (_) {}
		let el = document.getElementById("spkmod-egg-toast");
		if (!el) {
			el = document.createElement("div");
			el.id = "spkmod-egg-toast";
			el.style.cssText = "position:fixed;bottom:118px;left:50%;transform:translateX(-50%);z-index:99990;background:rgba(24,18,34,0.92);color:#fef08a;border:1.5px solid #fbbf24;border-radius:999px;padding:8px 18px;font:800 13px/1.2 sans-serif;box-shadow:0 6px 22px rgba(0,0,0,0.45);pointer-events:none;transition:opacity 0.25s ease;opacity:0;";
			document.body.appendChild(el);
		}
		el.textContent = msg;
		el.style.opacity = "1";
		clearTimeout(el._hideTimer);
		el._hideTimer = setTimeout(() => { el.style.opacity = "0"; }, 2800);
	}

	function resolveEmoteUrl(emoteName, fallbackUrl) {
		try {
			const catalogs = [
				window.lunCustomEmojis,
				window.lunTrickcalEmojis,
				window.lunTrickcal2Emojis,
				window.lunTrickcal3Emojis,
				window.lunTrickcal4Emojis,
				window.lunTrickcal5Emojis
			];
			for (const cat of catalogs) {
				if (cat && typeof cat[emoteName] === "string" && cat[emoteName]) {
					return cat[emoteName];
				}
			}
		} catch (_) {}
		return fallbackUrl;
	}

	function createEggPlane(THREE, emoteName, fallbackUrl, size) {
		const url = resolveEmoteUrl(emoteName, fallbackUrl);
		const loader = new THREE.TextureLoader();
		if (typeof loader.setCrossOrigin === "function") loader.setCrossOrigin("anonymous");
		const tex = loader.load(url);
		if (THREE.SRGBColorSpace && "colorSpace" in tex) {
			tex.colorSpace = THREE.SRGBColorSpace;
		}
		const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, side: THREE.DoubleSide });
		return new THREE.Mesh(new THREE.PlaneGeometry(size, size), mat);
	}

	function registerMesh(eggId, mesh, zoneId) {
		const id = String(eggId || "").trim().toLowerCase();
		if (!VALID_EGG_RE.test(id) || !mesh) return;
		const z = Number(zoneId);
		if (!Number.isFinite(z)) return;
		mesh.userData = mesh.userData || {};
		mesh.userData.spkmodEasterEggId = id;
		mesh.userData.spkmodEasterEggZone = z;
		let map = registeredMeshes.get(z);
		if (!map) {
			map = new Map();
			registeredMeshes.set(z, map);
		}
		map.set(id, mesh);
	}

	function unregisterZone(zoneId) {
		const z = Number(zoneId);
		registeredMeshes.delete(z);
		disposeSpawnedZone(z);
	}

	function isObjectUnderModOrPlayer(obj, gs) {
		let cur = obj;
		while (cur) {
			if (cur === gs?.playerContainer) return true;
			const nm = String(cur.name || "");
			if (nm.startsWith("spkmod") || nm.startsWith("wb_area_") || nm.startsWith("gv_area_")) return true;
			if (cur.userData && (cur.userData.spkmodEasterEggId || cur.userData.spkmodSkipNametagClear || cur.userData.spkmodIsProp)) return true;
			cur = cur.parent;
		}
		const checkRootList = (roots) => {
			for (const root of roots) {
				let c = obj;
				while (c) {
					if (c === root) return true;
					c = c.parent;
				}
			}
			return false;
		};
		const otherRoots = [];
		if (gs?.otherPlayers && typeof gs.otherPlayers.forEach === "function") {
			gs.otherPlayers.forEach((op) => {
				const root = op?.container || op?.mesh || op;
				if (root) otherRoots.push(root);
			});
		}
		const rpMap = gs?.remotePlayers?.remotePlayers;
		if (rpMap && typeof rpMap.values === "function") {
			for (const rp of rpMap.values()) {
				const root = rp?.container || rp?.mesh || rp?.avatar?.root;
				if (root) otherRoots.push(root);
			}
		}
		if (otherRoots.length > 0 && checkRootList(otherRoots)) return true;
		return false;
	}

	function collectStaticOccluders(scene, gs, excludeMesh) {
		const list = [];
		const THREE = getThree();
		const defaultRaycast = THREE?.Mesh?.prototype?.raycast;
		const instancedRaycast = THREE?.InstancedMesh?.prototype?.raycast;
		if (!scene || typeof scene.traverse !== "function") return list;
		const otherRoots = [];
		if (gs?.otherPlayers && typeof gs.otherPlayers.forEach === "function") {
			gs.otherPlayers.forEach((op) => {
				const root = op?.container || op?.mesh || op;
				if (root) otherRoots.push(root);
			});
		}
		const rpMap = gs?.remotePlayers?.remotePlayers;
		if (rpMap && typeof rpMap.values === "function") {
			for (const rp of rpMap.values()) {
				const root = rp?.container || rp?.mesh || rp?.avatar?.root;
				if (root) otherRoots.push(root);
			}
		}
		scene.traverse((o) => {
			if (!o || !o.isMesh || o.isSkinnedMesh || !o.visible || o === excludeMesh) return;
			if (o.userData && o.userData.spkmodEasterEggId) return;
			if (o.isInstancedMesh) {
				if (instancedRaycast && o.raycast !== instancedRaycast) return;
			} else {
				if (defaultRaycast && o.raycast !== defaultRaycast) return;
			}
			if (o.material) {
				const mats = Array.isArray(o.material) ? o.material : [o.material];
				const skipMat = mats.every(m => !m || m.visible === false || m.opacity === 0 || (m.transparent && (m.opacity == null || m.opacity < 0.85)));
				if (skipMat) return;
			}
			// Skip local player container, other players & sprites/particles
			let cur = o;
			let skip = false;
			while (cur) {
				if (cur === gs?.playerContainer) { skip = true; break; }
				if (otherRoots.length > 0 && otherRoots.includes(cur)) { skip = true; break; }
				if (cur.userData && cur.userData.spkmodSkipNametagClear) { skip = true; break; }
				const nm = String(cur.name || "");
				if (nm === "spkmod_easter_egg_sparkles" || nm.startsWith("spkmod_ee_")) { skip = true; break; }
				cur = cur.parent;
			}
			if (skip) return;
			list.push(o);
		});
		return list;
	}

	function syncSceneTaggedEggs(zoneId, gs, THREE) {
		const prefix = TOWN_PREFIX_BY_ZONE[zoneId];
		if (!prefix || !gs?.scene || typeof gs.scene.traverse !== "function") return;
		const defaultRaycast = THREE?.Mesh?.prototype?.raycast;
		const map = registeredMeshes.get(zoneId) || new Map();
		registeredMeshes.set(zoneId, map);
		gs.scene.traverse((o) => {
			if (!o || !o.isMesh) return;
			const rawId = o.userData?.spkmodEasterEggId;
			if (!rawId) return;
			const id = String(rawId).trim().toLowerCase();
			if (!id.startsWith(prefix + "_") || !VALID_EGG_RE.test(id)) return;
			if (defaultRaycast && o.raycast !== defaultRaycast) {
				o.raycast = defaultRaycast;
			}
			if (map.get(id) !== o) {
				map.set(id, o);
			}
		});
	}

	function findGroundY(THREE, raycaster, occluders, x, z, fallbackY = 0) {
		raycaster.set(new THREE.Vector3(x, 8, z), new THREE.Vector3(0, -1, 0));
		raycaster.near = 0.01;
		raycaster.far = 16;
		const hits = raycaster.intersectObjects(occluders, false);
		if (hits.length > 0 && Number.isFinite(hits[0].point.y)) {
			const hy = hits[0].point.y;
			if (hy >= -2 && hy <= 3.5) return hy;
		}
		return fallbackY;
	}

	function findNearestVerticalSurface(THREE, raycaster, snapList, def, groundY, placedPositions, bounds) {
		if (!snapList || snapList.length === 0) return null;
		const prefDir = new THREE.Vector3(def.dirX || 0, 0, def.dirZ || -1);
		if (prefDir.lengthSq() < 1e-6) prefDir.set(0, 0, -1);
		else prefDir.normalize();

		const dirs = [];
		const isTightSnap = Number.isFinite(def.snapMaxDist) && def.snapMaxDist > 0;
		const tmpDir = new THREE.Vector3();
		if (isTightSnap) {
			const baseAng = Math.atan2(prefDir.z, prefDir.x);
			const offsets = [0, 0.21, -0.21, 0.44, -0.44, 0.78, -0.78];
			for (const off of offsets) {
				dirs.push(new THREE.Vector3(Math.cos(baseAng + off), 0, Math.sin(baseAng + off)));
			}
			for (let i = 0; i < 12; i++) {
				const ang = (i / 12) * Math.PI * 2;
				tmpDir.set(Math.cos(ang), 0, Math.sin(ang));
				dirs.push(tmpDir.clone());
			}
		} else {
			dirs.push(prefDir);
			const stepCount = 16;
			for (let i = 0; i < stepCount; i++) {
				const ang = (i / stepCount) * Math.PI * 2;
				dirs.push(new THREE.Vector3(Math.cos(ang), 0, Math.sin(ang)));
			}
		}

		const heights = isTightSnap
			? [Math.max(groundY + 0.38, def.y || (groundY + 0.60)), groundY + 0.58, groundY + 0.95, groundY + 1.32]
			: [groundY + 0.65, groundY + 1.15];
		const ranges = isTightSnap ? [def.snapMaxDist + 0.85] : [18.0, 36.0];
		const pullBack = isTightSnap ? 0.75 : 0;
		const tmpM4 = new THREE.Matrix4();
		const tmpInstM4 = new THREE.Matrix4();
		const tmpNormM3 = new THREE.Matrix3();
		const origin = new THREE.Vector3();

		for (const far of ranges) {
			let best = null;
			for (let dIdx = 0; dIdx < dirs.length; dIdx++) {
				const dir = dirs[dIdx];
				const isPref = dIdx === 0;
				const usePullBack = isTightSnap && dIdx < 7;
				for (const oy of heights) {
					origin.set(
						def.x - (usePullBack ? dir.x * pullBack : 0),
						oy,
						def.z - (usePullBack ? dir.z * pullBack : 0)
					);
					raycaster.set(origin, dir);
					raycaster.near = 0.05;
					raycaster.far = usePullBack ? far : (isTightSnap ? def.snapMaxDist : far);
					const hits = raycaster.intersectObjects(snapList, false);
					for (const hit of hits) {
						if (!hit || !hit.face || !hit.object) continue;
						const px = hit.point.x;
						const pz = hit.point.z;
						if (bounds && (px < bounds.minX || px > bounds.maxX || pz < bounds.minZ || pz > bounds.maxZ)) continue;
						const n = hit.face.normal.clone();
						if (hit.object.isInstancedMesh && hit.instanceId != null && typeof hit.object.getMatrixAt === "function") {
							hit.object.getMatrixAt(hit.instanceId, tmpInstM4);
							tmpM4.multiplyMatrices(hit.object.matrixWorld, tmpInstM4);
							tmpNormM3.getNormalMatrix(tmpM4);
						} else {
							tmpNormM3.getNormalMatrix(hit.object.matrixWorld);
						}
						n.applyMatrix3(tmpNormM3).normalize();
						if (Math.abs(n.y) >= 0.45) continue;
						if (n.dot(dir) > 0) n.negate();
						n.y = 0;
						if (n.lengthSq() < 0.01) n.copy(dir).negate();
						else n.normalize();
						const finalX = px + n.x * 0.035;
						const finalY = Math.max(groundY + 0.28, Math.min(groundY + 1.35, hit.point.y));
						const finalZ = pz + n.z * 0.035;
						let tooClose = false;
						for (const pos of placedPositions) {
							const dx = finalX - pos.x;
							const dz = finalZ - pos.z;
							if (dx * dx + dz * dz < 2.2 * 2.2) {
								tooClose = true;
								break;
							}
						}
						if (tooClose) continue;
						if (isPref && hit.distance <= (isTightSnap ? far : 6.0)) {
							return { x: finalX, y: finalY, z: finalZ, rotY: Math.atan2(n.x, n.z), dist: hit.distance };
						}
						if (!best || hit.distance < best.dist) {
							best = { x: finalX, y: finalY, z: finalZ, rotY: Math.atan2(n.x, n.z), dist: hit.distance };
						}
						break;
					}
				}
			}
			if (best) return best;
		}
		return null;
	}

	function disposeGroupResources(group) {
		if (!group) return;
		group.traverse((o) => {
			if (o.geometry && typeof o.geometry.dispose === "function") o.geometry.dispose();
			if (o.material) {
				const mats = Array.isArray(o.material) ? o.material : [o.material];
				for (const m of mats) {
					if (m.map && typeof m.map.dispose === "function") m.map.dispose();
					if (typeof m.dispose === "function") m.dispose();
				}
			}
		});
	}

	function disposeSpawnedZone(zoneId) {
		const rec = spawnedZoneGroups.get(zoneId);
		if (!rec) return;
		if (rec.group && rec.group.parent) rec.group.parent.remove(rec.group);
		disposeGroupResources(rec.group);
		// Remove only spawned meshes from registeredMeshes (keep externally registered ones if same scene? clear extra IDs)
		const map = registeredMeshes.get(zoneId);
		if (map && rec.spawnedIds) {
			for (const id of rec.spawnedIds) map.delete(id);
		}
		spawnedZoneGroups.delete(zoneId);
	}

	function buildSpawnedZone(zoneId, gs, THREE, retryCount = 0) {
		const scene = gs?.scene;
		if (!scene || !THREE) return;
		disposeSpawnedZone(zoneId);

		let defs = null;
		let useSnap = false;
		let bounds = null;
		if (zoneId === ZONE_WB) defs = WB_EXTRA_EGGS;
		else if (zoneId === ZONE_GV) { defs = GV_EXTRA_EGGS; useSnap = true; bounds = { minX: 620, maxX: 690, minZ: -855, maxZ: -785 }; }
		else if (zoneId === ZONE_MT) { defs = MT_EGGS; useSnap = true; bounds = { minX: 713, maxX: 787, minZ: 213, maxZ: 287 }; }
		else if (zoneId === ZONE_WT) { defs = WT_EGGS; useSnap = true; bounds = { minX: 2, maxX: 98, minZ: 2, maxZ: 98 }; }
		if (!defs) return;

		const group = new THREE.Group();
		group.name = "spkmod_ee_zone_" + zoneId;
		scene.add(group);

		const spawnedIds = [];
		const placedPositions = [];
		let snappedCount = 0;
		let targetSnapCount = 0;
		const raycaster = useSnap ? new THREE.Raycaster() : null;
		const occluders = useSnap ? collectStaticOccluders(scene, gs, null) : null;
		const snapList = useSnap ? occluders.filter(o => !isObjectUnderModOrPlayer(o, gs)) : null;

		for (const def of defs) {
			const mesh = createEggPlane(THREE, def.emote, def.url, def.size || 0.36);
			mesh.name = "spkmod_ee_" + def.id;

			if (!useSnap || def.fixed) {
				mesh.position.set(def.x, def.y, def.z);
				mesh.rotation.y = def.rotY || 0;
				placedPositions.push({ x: def.x, z: def.z });
			} else {
				targetSnapCount++;
				const groundY = findGroundY(THREE, raycaster, snapList, def.x, def.z, 0);
				const hit = findNearestVerticalSurface(THREE, raycaster, snapList, def, groundY, placedPositions, bounds);
				if (hit) {
					mesh.position.set(hit.x, hit.y, hit.z);
					mesh.rotation.y = hit.rotY;
					mesh.visible = true;
					placedPositions.push({ x: hit.x, z: hit.z });
					snappedCount++;
				} else if (retryCount >= 3 && Number.isFinite(def.rotY)) {
					// After GLB load retries, fall back to the verified scanned wall/prop anchor
					mesh.position.set(def.x, def.y, def.z);
					mesh.rotation.y = def.rotY;
					mesh.visible = true;
					placedPositions.push({ x: def.x, z: def.z });
				} else {
					// Keep hidden while waiting for town geometry to finish loading
					mesh.visible = false;
				}
			}

			group.add(mesh);
			registerMesh(def.id, mesh, zoneId);
			spawnedIds.push(def.id);
		}

		spawnedZoneGroups.set(zoneId, {
			group,
			scene,
			spawnedIds,
			builtAt: performance.now(),
			retryCount,
			useSnap,
			snappedCount,
			targetSnapCount
		});
	}

	function getEggCounts(set = foundEggs) {
		const counts = { total: set.size, wt: 0, mt: 0, wb: 0, gv: 0 };
		for (const id of set) {
			if (id.startsWith("wt_")) counts.wt++;
			else if (id.startsWith("mt_")) counts.mt++;
			else if (id.startsWith("wb_")) counts.wb++;
			else if (id.startsWith("gv_")) counts.gv++;
		}
		return counts;
	}

	function spawnDiscoverySparkles(worldPos) {
		const gs = getGs();
		const THREE = getThree();
		if (!gs?.scene || !THREE || !worldPos) return;
		const colors = [0xfef08a, 0xfbbf24, 0xf472b6, 0x38bdf8, 0xa7f3d0];
		const now = performance.now();
		for (let i = 0; i < 16; i++) {
			const ang = (i / 16) * Math.PI * 2 + Math.random() * 0.3;
			const spd = 1.0 + Math.random() * 1.4;
			const geo = new THREE.OctahedronGeometry(0.08 + Math.random() * 0.05, 0);
			const mat = new THREE.MeshBasicMaterial({ color: colors[i % colors.length], transparent: true, opacity: 1 });
			const mesh = new THREE.Mesh(geo, mat);
			mesh.name = "spkmod_easter_egg_sparkles";
			mesh.position.set(worldPos.x, worldPos.y, worldPos.z);
			gs.scene.add(mesh);
			activeSparkles.push({
				mesh,
				vx: Math.cos(ang) * spd,
				vy: 1.6 + Math.random() * 1.8,
				vz: Math.sin(ang) * spd,
				start: now,
				life: 900 + Math.random() * 350
			});
		}
	}

	function getCamera(gs) {
		return gs?.camera || gs?.cameraController?.camera || window.spkSnowmanScene?.camera || null;
	}

	function getGameCanvas(gs) {
		if (gs?.renderer?.domElement) return gs.renderer.domElement;
		if (window.spkSnowmanScene?.canvas) return window.spkSnowmanScene.canvas;
		const canvases = Array.from(document.querySelectorAll("canvas"));
		if (canvases.length === 0) return null;
		canvases.sort((a, b) => (b.clientWidth * b.clientHeight) - (a.clientWidth * a.clientHeight));
		return canvases[0];
	}

	function isFreecamOrPhotoActive() {
		return !!(window.spkmodFreecamActive === true || window.spkmodPhotoModeActive === true);
	}

	function pickVisibleEggAtPointer(clientX, clientY) {
		if (isFreecamOrPhotoActive()) return null;
		const gs = getGs();
		const THREE = getThree();
		const camera = getCamera(gs);
		if (!gs?.scene || !camera || !gs?.playerContainer || !THREE) return null;
		const zoneId = getCurZoneId();
		const eggMap = registeredMeshes.get(zoneId);
		if (!eggMap || eggMap.size === 0) return null;

		const canvas = getGameCanvas(gs);
		if (!canvas) return null;
		const rect = canvas.getBoundingClientRect();
		if (rect.width <= 0 || rect.height <= 0) return null;

		const pPos = gs.playerContainer.position;
		const camPos = new THREE.Vector3();
		camera.getWorldPosition(camPos);

		const candidates = [];
		const tmpPos = new THREE.Vector3();
		eggMap.forEach((mesh) => {
			if (!mesh || !mesh.visible || !mesh.parent) return;
			mesh.getWorldPosition(tmpPos);
			const dist = Math.hypot(pPos.x - tmpPos.x, pPos.z - tmpPos.z);
			if (dist <= MAX_INTERACT_DIST) {
				candidates.push(mesh);
			}
		});
		if (candidates.length === 0) return null;

		const ndc = new THREE.Vector2(
			((clientX - rect.left) / rect.width) * 2 - 1,
			-((clientY - rect.top) / rect.height) * 2 + 1
		);
		const raycaster = new THREE.Raycaster();
		raycaster.setFromCamera(ndc, camera);
		raycaster.near = 0.05;
		raycaster.far = 80;

		const hits = raycaster.intersectObjects(candidates, false);
		if (hits.length === 0) return null;

		const eggHit = hits[0];
		const eggMesh = eggHit.object;
		const eggDist = eggHit.distance;

		// Occlusion check: ensure no opaque wall/prop blocks line of sight between camera and egg
		const occluders = collectStaticOccluders(gs.scene, gs, eggMesh);
		if (occluders.length > 0) {
			const occHits = raycaster.intersectObjects(occluders, false);
			if (occHits.length > 0 && occHits[0].distance < eggDist - 0.28) {
				return null;
			}
		}

		const id = eggMesh.userData?.spkmodEasterEggId;
		if (!id) return null;
		return { id, mesh: eggMesh, point: eggHit.point.clone(), zoneId };
	}

	function collectEasterEgg(eggId, worldPos, zoneId) {
		const id = String(eggId || "").trim().toLowerCase();
		if (!VALID_EGG_RE.test(id)) return;
		if (foundEggs.has(id)) {
			showEggToast(tEgg("eggAlreadyFoundToast", { n: foundEggs.size, total: TOTAL_EGGS }));
			try { window.spkmodPlayUiTone?.([520, 620], 0.05, 0.05); } catch (_) {}
			return;
		}
		foundEggs.add(id);
		saveFoundSet(foundEggs);
		const count = foundEggs.size;
		spawnDiscoverySparkles(worldPos);
		try { window.spkmodPlayUiTone?.([587, 784, 1047, 1319], 0.08, 0.08); } catch (_) {}
		showEggToast(tEgg("eggFoundToast", { n: count, total: TOTAL_EGGS }));
		try {
			window.spkmodSocialHub?.broadcastEasterEggEvent?.({
				eggId: id,
				foundCount: count,
				totalCount: TOTAL_EGGS,
				zoneId: zoneId || ZONE_BY_PREFIX[id.slice(0, 2)] || getCurZoneId()
			});
		} catch (_) {}
		try { window.spkmodCheckEasterEggAchievements?.([...foundEggs]); } catch (_) {}
		try { window.spkmodScheduleProfileSync?.(); } catch (_) {}
	}

	function mergeFromProfile(arr) {
		if (!Array.isArray(arr) || arr.length === 0) return false;
		let changed = false;
		for (const raw of arr) {
			const id = String(raw || "").trim().toLowerCase();
			if (VALID_EGG_RE.test(id) && !foundEggs.has(id)) {
				foundEggs.add(id);
				changed = true;
			}
		}
		if (changed) {
			saveFoundSet(foundEggs);
			try { window.spkmodCheckEasterEggAchievements?.([...foundEggs]); } catch (_) {}
		}
		return changed;
	}

	function setCursorHover(active, canvas) {
		const el = canvas || cachedCanvas || getGameCanvas(getGs());
		if (!el) return;
		cachedCanvas = el;
		if (active && !hoveredCursorActive) {
			hoveredCursorActive = true;
			el.style.cursor = "pointer";
		} else if (!active && hoveredCursorActive) {
			hoveredCursorActive = false;
			if (el.style.cursor === "pointer") el.style.cursor = "";
		}
	}

	function isCanvasTarget(e) {
		const canvas = getGameCanvas(getGs());
		return !!(canvas && e.target === canvas);
	}

	function bindPointerListeners() {
		if (listenersBound) return;
		listenersBound = true;

		window.addEventListener("pointermove", (e) => {
			if (!isCanvasTarget(e)) {
				if (hoveredCursorActive) setCursorHover(false);
				return;
			}
			const now = performance.now();
			if (now - lastHoverTs < HOVER_THROTTLE_MS) return;
			lastHoverTs = now;
			const z = getCurZoneId();
			if (!TOWN_PREFIX_BY_ZONE[z]) {
				if (hoveredCursorActive) setCursorHover(false);
				return;
			}
			const hit = pickVisibleEggAtPointer(e.clientX, e.clientY);
			setCursorHover(!!hit, e.target);
		}, true);

		window.addEventListener("pointerdown", (e) => {
			if (e.button !== 0 || !isCanvasTarget(e)) {
				pointerDownPos = null;
				return;
			}
			pointerDownPos = { x: e.clientX, y: e.clientY };
		}, true);

		window.addEventListener("pointerup", (e) => {
			if (!pointerDownPos || e.button !== 0) {
				pointerDownPos = null;
				return;
			}
			const dx = e.clientX - pointerDownPos.x;
			const dy = e.clientY - pointerDownPos.y;
			pointerDownPos = null;
			if (Math.hypot(dx, dy) > 7) return;
			if (!isCanvasTarget(e)) return;
			const z = getCurZoneId();
			if (!TOWN_PREFIX_BY_ZONE[z]) return;
			const hit = pickVisibleEggAtPointer(e.clientX, e.clientY);
			if (hit) {
				collectEasterEgg(hit.id, hit.point, hit.zoneId);
			}
		}, true);
	}

	function tick(ts) {
		animRaf = requestAnimationFrame(tick);
		const gs = getGs();
		const THREE = getThree();
		const z = getCurZoneId();

		// Update discovery sparkles
		if (activeSparkles.length > 0) {
			const now = performance.now();
			for (let i = activeSparkles.length - 1; i >= 0; i--) {
				const s = activeSparkles[i];
				const age = now - s.start;
				if (age >= s.life) {
					if (s.mesh.parent) s.mesh.parent.remove(s.mesh);
					if (s.mesh.geometry) s.mesh.geometry.dispose();
					if (s.mesh.material) s.mesh.material.dispose();
					activeSparkles.splice(i, 1);
					continue;
				}
				const dt = 0.016;
				s.vy -= 4.6 * dt;
				s.mesh.position.x += s.vx * dt;
				s.mesh.position.y += s.vy * dt;
				s.mesh.position.z += s.vz * dt;
				s.mesh.rotation.x += 0.14;
				s.mesh.rotation.y += 0.18;
				s.mesh.material.opacity = Math.max(0, 1 - age / s.life);
			}
		}

		if (z !== lastActiveZone) {
			if (lastActiveZone && spawnedZoneGroups.has(lastActiveZone)) {
				disposeSpawnedZone(lastActiveZone);
			}
			if (hoveredCursorActive) setCursorHover(false);
			lastActiveZone = z;
		}

		if (!gs?.scene || !THREE || !TOWN_PREFIX_BY_ZONE[z]) return;

		const existing = spawnedZoneGroups.get(z);
		if (!existing || existing.scene !== gs.scene) {
			buildSpawnedZone(z, gs, THREE, 0);
		} else if (existing.useSnap && existing.snappedCount < existing.targetSnapCount) {
			const retryDelays = [1000, 2200, 3500];
			const rc = existing.retryCount || 0;
			if (rc < retryDelays.length && (performance.now() - existing.builtAt) > retryDelays[rc]) {
				buildSpawnedZone(z, gs, THREE, rc + 1);
			}
		}
		const nowPerf = performance.now();
		if ((registeredMeshes.get(z)?.size || 0) < PER_TOWN && (nowPerf - lastTaggedSyncTs) > 1000) {
			lastTaggedSyncTs = nowPerf;
			syncSceneTaggedEggs(z, gs, THREE);
		}
	}

	function init() {
		bindPointerListeners();
		if (!animRaf) animRaf = requestAnimationFrame(tick);
	}

	if (document.readyState === "loading") {
		document.addEventListener("DOMContentLoaded", init, { once: true });
	} else {
		init();
	}

	return {
		TOTAL_EGGS,
		PER_TOWN,
		registerMesh,
		unregisterZone,
		getFoundIds: () => [...foundEggs].sort(),
		getCounts: () => getEggCounts(foundEggs),
		mergeFromProfile,
		hasEgg: (id) => foundEggs.has(String(id || "").toLowerCase()),
		tEgg
	};
})();

window.spkmodEasterEggs = spkmodEasterEggs;
