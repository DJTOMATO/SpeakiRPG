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
const spkmodWerebeastVillage = (() => {
	"use strict";

	const WEREBEAST_ZONE_ID = 204;
	const GRACE_MARGIN_M = 1.2;

	// Exact building bounds (in Zone 204 coordinates)
	const AREA_BOUNDS = {
		onsen: [
			{ minX: 765, maxX: 775, minZ: -60, maxZ: -52 },
			{ minX: 771, maxX: 775, minZ: -69, maxZ: -60 }
		],
		tavern: [
			{ minX: 765, maxX: 775, minZ: -48, maxZ: -39 }
		],
		market: [
			{ minX: 725, maxX: 738, minZ: -48, maxZ: -39 }
		],
		shrine: [
			{ minX: 725, maxX: 734, minZ: -61, maxZ: -52 }
		],
		plaza: [
			{ minX: 745, maxX: 752, minZ: -52, maxZ: -45 }
		]
	};

	// Hot spring pool inner water bounds (triggers soaking depth & blocks emotes)
	const ONSEN_POOL_RECT = { minX: 767.4, maxX: 773.3, minZ: -58.3, maxZ: -53.7 };
	const ONSEN_WATER_Y = 0.56;
	const ONSEN_SOAK_DROP_Y = 0.42;

	// Solid AABB colliders matching walls, fences, counters, stalls, tables, benches, signs, and props
	// (Area 5 center spawn plaza stays 100% open with zero colliders)
	const SOLID_WALLS = [
		// Area 1 (Onsen): outer bamboo privacy fences ONLY (north alcove walkway X:771.5..774.4 is wide open!)
		{ minX: 774.65, maxX: 775.15, minZ: -69.0, maxZ: -52.0 }, // East fence
		{ minX: 771.0, maxX: 775.15, minZ: -69.1, maxZ: -68.6 },  // North alcove back fence
		{ minX: 770.9, maxX: 771.4, minZ: -69.0, maxZ: -60.2 },   // North alcove west fence
		{ minX: 765.35, maxX: 766.15, minZ: -57.15, maxZ: -54.85 }, // West deck bench

		// Area 2 (Tavern / Izakaya): back wall, counter, hearth, table, bench, sign, stove, barrels
		{ minX: 774.15, maxX: 774.65, minZ: -47.7, maxZ: -39.3 }, // East timber back wall
		{ minX: 770.3, maxX: 771.25, minZ: -46.2, maxZ: -40.8 },  // Serving counter
		{ minX: 766.75, maxX: 768.25, minZ: -47.25, maxZ: -45.75 }, // Hearth firepit
		{ minX: 766.55, maxX: 769.25, minZ: -41.7, maxZ: -40.1 }, // Dining table (scaled up)
		{ minX: 766.65, maxX: 769.15, minZ: -39.95, maxZ: -39.15 }, // Bench facing table
		{ minX: 765.25, maxX: 765.95, minZ: -40.75, maxZ: -39.85 }, // Izakaya sign board
		{ minX: 772.0, maxX: 773.3, minZ: -46.1, maxZ: -44.7 },   // Kettle stove
		{ minX: 772.0, maxX: 773.5, minZ: -41.9, maxZ: -40.0 },   // Barrels cluster

		// Area 3 (Winter Market Corner): ALL stalls, tables, chairs, crates, sparkler bucket, signs, lamp posts solid
		{ minX: 726.3, maxX: 728.5, minZ: -45.0, maxZ: -42.0 },   // Hotteok stall
		{ minX: 730.0, maxX: 733.0, minZ: -47.5, maxZ: -45.3 },   // Cake stall
		{ minX: 734.2, maxX: 737.0, minZ: -47.3, maxZ: -45.1 },   // Produce/goods stand
		{ minX: 731.3, maxX: 733.1, minZ: -43.1, maxZ: -41.3 },   // Parasol cafe table
		{ minX: 730.5, maxX: 731.3, minZ: -42.6, maxZ: -41.8 },   // Left cafe chair
		{ minX: 733.1, maxX: 733.9, minZ: -42.6, maxZ: -41.8 },   // Right cafe chair
		{ minX: 735.15, maxX: 736.05, minZ: -44.65, maxZ: -43.75 }, // Sparkler bucket
		{ minX: 736.1, maxX: 737.5, minZ: -42.9, maxZ: -41.5 },   // Gift box stack
		{ minX: 728.0, maxX: 729.2, minZ: -47.0, maxZ: -45.8 },   // Apple crate
		{ minX: 734.0, maxX: 735.0, minZ: -40.4, maxZ: -39.4 },   // Market sign board
		{ minX: 725.6, maxX: 726.5, minZ: -40.8, maxZ: -39.8 },   // Rustic barrel/crate NW
		{ minX: 736.6, maxX: 737.5, minZ: -40.8, maxZ: -39.8 },   // Rustic barrel/crate NE

		// Area 4 (Totem Shrine / Wishing Bell): wishing board, bell pedestal, totem poles, belfry posts
		{ minX: 725.8, maxX: 727.8, minZ: -54.7, maxZ: -53.3 },   // Wishing board (ema rack)
		{ minX: 725.8, maxX: 726.8, minZ: -60.0, maxZ: -59.0 },   // Left totem pole
		{ minX: 732.2, maxX: 733.2, minZ: -60.0, maxZ: -59.0 },   // Right totem pole
		{ minX: 728.85, maxX: 730.15, minZ: -57.15, maxZ: -55.85 }, // Bell stone pedestal
		{ minX: 727.7, maxX: 728.3, minZ: -58.3, maxZ: -57.7 },   // Belfry post NW
		{ minX: 730.7, maxX: 731.3, minZ: -58.3, maxZ: -57.7 },   // Belfry post NE
		{ minX: 727.7, maxX: 728.3, minZ: -55.3, maxZ: -54.7 },   // Belfry post SW
		{ minX: 730.7, maxX: 731.3, minZ: -55.3, maxZ: -54.7 }    // Belfry post SE
	];

	// Embedded multi-language fallbacks (syncs cleanly with translations.json)
	const WB_I18N = {
		en: {
			wbPromptOnsenPool: "♨️ Soak in Onsen [F]",
			wbPromptOnsenTea: "🍵 Grab Hot Onsen Tea [F]",
			wbPromptOnsenBench: "🪑 Sit on Bench [F]",
			wbPromptTavernCounter: "🍜 Order Warm Feast [F]",
			wbPromptTavernStools: "🪑 Sit at Izakaya [F]",
			wbPromptTavernHearth: "🔥 Warm Up by Hearth [F]",
			wbPromptMarketHotteok: "🥞 Grab Hotteok [F]",
			wbPromptMarketCake: "🍰 Grab Winter Cake [F]",
			wbPromptMarketGifts: "🎁 Grab Festive Toy [F]",
			wbPromptMarketSparkler: "🎇 Grab Hand Sparkler [F]",
			wbPromptShrineBell: "🔔 Ring Wishing Bell [F]",
			wbPromptShrineWish: "🙏 Make a Wish [F]",
			wbToastOnsenPool: "Warm hot-spring steam wraps around you!",
			wbToastOnsenTea: "Fresh hot onsen tea! Enjoy while soaking.",
			wbToastOnsenBench: "Relaxing on the cozy wooden bench!",
			wbToastTavernCounter: "Steaming izakaya feast served! Stay cozy.",
			wbToastTavernStools: "Taking a seat at the Werebeast Izakaya!",
			wbToastTavernHearth: "Glowing hearth embers chase away the chill!",
			wbToastMarketHotteok: "Warm sweet hotteok straight off the griddle!",
			wbToastMarketCake: "Frosted winter cake — sweet & sparkly!",
			wbToastMarketGifts: "Picked up a glowing festive market toy!",
			wbToastMarketSparkler: "Lit a crackling hand sparkler!",
			wbToastShrineBell: "DONG~! Blessings echo across the village!",
			wbToastLeaveArea: "Left the area — temporary item faded.",
			wbFortune1: "A cozy surprise awaits you in the snow! ✨",
			wbFortune2: "Great luck follows your next raid drop! 🍀",
			wbFortune3: "Warm tea and good friends are in your stars! 🍵",
			wbFortune4: "The Werebeast spirits bless your steps today! 🐺",
			wbFortune5: "A glowing lantern lights your path ahead! 🏮",
			wbFortune6: "Double joy, half the trouble today! ⭐",
			wbFortune7: "Look up at the winter sky — magic is near! 🌠"
		},
		ko: {
			wbPromptOnsenPool: "♨️ 온천에 몸 담그기 [F]",
			wbPromptOnsenTea: "🍵 따뜻한 온천차 받기 [F]",
			wbPromptOnsenBench: "🪑 벤치에 앉기 [F]",
			wbPromptTavernCounter: "🍜 따뜻한 요리 주문 [F]",
			wbPromptTavernStools: "🪑 이자카야에 앉기 [F]",
			wbPromptTavernHearth: "🔥 화롯불에 몸 녹이기 [F]",
			wbPromptMarketHotteok: "🥞 호떡 받기 [F]",
			wbPromptMarketCake: "🍰 겨울 케이크 받기 [F]",
			wbPromptMarketGifts: "🎁 축제 장난감 받기 [F]",
			wbPromptMarketSparkler: "🎇 손 불꽃놀이 들기 [F]",
			wbPromptShrineBell: "🔔 소원 종 울리기 [F]",
			wbPromptShrineWish: "🙏 소원 빌기 [F]",
			wbToastOnsenPool: "따뜻한 온천 김이 몸을 감쌉니다!",
			wbToastOnsenTea: "따끈한 온천차를 들었습니다!",
			wbToastOnsenBench: "포근한 나무 벤치에서 쉬어갑니다!",
			wbToastTavernCounter: "김이 모락모락 나는 이자카야 한 상!",
			wbToastTavernStools: "수인 이자카야 바에 앉았습니다!",
			wbToastTavernHearth: "따뜻한 화롯불이 추위를 녹여줍니다!",
			wbToastMarketHotteok: "갓 구운 달콤한 호떡을 들었습니다!",
			wbToastMarketCake: "달콤한 겨울 딸기 케이크!",
			wbToastMarketGifts: "반짝이는 축제 장난감을 받았습니다!",
			wbToastMarketSparkler: "타닥타닥 타오르는 손 불꽃놀이!",
			wbToastShrineBell: "댕~! 마을에 축복의 종소리가 울립니다!",
			wbToastLeaveArea: "구역을 벗어나 임시 아이템이 사라졌습니다.",
			wbFortune1: "눈 속에 포근한 행운이 기다리고 있어요! ✨",
			wbFortune2: "다음 레이드 드롭에 큰 행운이! 🍀",
			wbFortune3: "따뜻한 차와 좋은 친구가 함께할 거예요! 🍵",
			wbFortune4: "수인의 정령이 오늘 당신을 축복합니다! 🐺",
			wbFortune5: "등불이 앞길을 환하게 비춰줍니다! 🏮",
			wbFortune6: "기쁨은 두 배, 걱정은 절반인 하루! ⭐",
			wbFortune7: "겨울 밤하늘을 올려다보세요 — 마법이 가까워요! 🌠"
		},
		ja: {
			wbPromptOnsenPool: "♨️ 温泉に浸かる [F]",
			wbPromptOnsenTea: "🍵 温かい温泉茶をもらう [F]",
			wbPromptOnsenBench: "🪑 ベンチに座る [F]",
			wbPromptTavernCounter: "🍜 温かい料理を注文 [F]",
			wbPromptTavernStools: "🪑 居酒屋の席に座る [F]",
			wbPromptTavernHearth: "🔥 囲炉裏で温まる [F]",
			wbPromptMarketHotteok: "🥞 ホットクをもらう [F]",
			wbPromptMarketCake: "🍰 冬ケーキをもらう [F]",
			wbPromptMarketGifts: "🎁 お祭りトイをもらう [F]",
			wbPromptMarketSparkler: "🎇 線香花火を持つ [F]",
			wbPromptShrineBell: "🔔 願いの鐘を鳴らす [F]",
			wbPromptShrineWish: "🙏 願い事をする [F]",
			wbToastOnsenPool: "温かい湯気が体を包み込みます！",
			wbToastOnsenTea: "淹れたての温泉茶を手に入れました！",
			wbToastOnsenBench: "木のベンチでひと休み！",
			wbToastTavernCounter: "湯気たっぷりの居酒屋料理をどうぞ！",
			wbToastTavernStools: "獣人居酒屋のカウンターに座りました！",
			wbToastTavernHearth: "囲炉裏の暖かさで寒さも吹き飛びます！",
			wbToastMarketHotteok: "焼きたてアツアツのホットク！",
			wbToastMarketCake: "甘くてかわいい冬のショートケーキ！",
			wbToastMarketGifts: "光るお祭りトイをもらいました！",
			wbToastMarketSparkler: "パチパチ弾ける線香花火に火がつきました！",
			wbToastShrineBell: "ゴーン〜！村中に祝福の鐘が響きます！",
			wbToastLeaveArea: "エリアを離れたため、一時アイテムが消えました。",
			wbFortune1: "雪の中に素敵なサプライズが待っています！ ✨",
			wbFortune2: "次のレイドドロップに大吉の予感！ 🍀",
			wbFortune3: "温かいお茶と良い仲間に恵まれます！ 🍵",
			wbFortune4: "獣人の精霊があなたの歩みを祝福しています！ 🐺",
			wbFortune5: "提灯の灯りが進む道を照らしてくれます！ 🏮",
			wbFortune6: "喜びは二倍、悩みは半分の一日！ ⭐",
			wbFortune7: "冬の夜空を見上げてみて — 魔法がすぐそこに！ 🌠"
		},
		"zh-TW": {
			wbPromptOnsenPool: "♨️ 泡溫泉 [F]",
			wbPromptOnsenTea: "🍵 拿熱溫泉茶 [F]",
			wbPromptOnsenBench: "🪑 坐長椅 [F]",
			wbPromptTavernCounter: "🍜 點暖心料理 [F]",
			wbPromptTavernStools: "🪑 坐居酒屋吧台 [F]",
			wbPromptTavernHearth: "🔥 在爐火旁取暖 [F]",
			wbPromptMarketHotteok: "🥞 拿糖餅 [F]",
			wbPromptMarketCake: "🍰 拿冬季蛋糕 [F]",
			wbPromptMarketGifts: "🎁 拿節慶玩具 [F]",
			wbPromptMarketSparkler: "🎇 拿仙女棒 [F]",
			wbPromptShrineBell: "🔔 敲許願鐘 [F]",
			wbPromptShrineWish: "🙏 許願 [F]",
			wbToastOnsenPool: "溫暖的溫泉蒸氣包圍著你！",
			wbToastOnsenTea: "拿到熱騰騰的溫泉茶了！",
			wbToastOnsenBench: "在木長椅上放鬆休息！",
			wbToastTavernCounter: "熱騰騰的居酒屋大餐上桌了！",
			wbToastTavernStools: "坐在獸人居酒屋的吧台！",
			wbToastTavernHearth: "暖呼呼的爐火驅散了寒意！",
			wbToastMarketHotteok: "拿到剛煎好的甜甜糖餅！",
			wbToastMarketCake: "可愛又香甜的冬季草莓蛋糕！",
			wbToastMarketGifts: "拿到發光的節慶玩具！",
			wbToastMarketSparkler: "點燃了劈啪作響的仙女棒！",
			wbToastShrineBell: "噹～！祝福的鐘聲迴盪在村莊！",
			wbToastLeaveArea: "離開區域，臨時道具已消失。",
			wbFortune1: "雪地中正等著一個溫暖的驚喜！ ✨",
			wbFortune2: "下次團隊掉落會有超棒的好運！ 🍀",
			wbFortune3: "暖茶與好友正等著你！ 🍵",
			wbFortune4: "獸人精靈今天祝福著你的腳步！ 🐺",
			wbFortune5: "溫暖的燈籠照亮你前方的道路！ 🏮",
			wbFortune6: "今天快樂加倍、煩惱減半！ ⭐",
			wbFortune7: "抬頭看看冬夜星空——魔法就在身邊！ 🌠"
		},
		"zh-CN": {
			wbPromptOnsenPool: "♨️ 泡温泉 [F]",
			wbPromptOnsenTea: "🍵 拿热温泉茶 [F]",
			wbPromptOnsenBench: "🪑 坐长椅 [F]",
			wbPromptTavernCounter: "🍜 点暖心料理 [F]",
			wbPromptTavernStools: "🪑 坐居酒屋吧台 [F]",
			wbPromptTavernHearth: "🔥 在炉火旁取暖 [F]",
			wbPromptMarketHotteok: "🥞 拿糖饼 [F]",
			wbPromptMarketCake: "🍰 拿冬季蛋糕 [F]",
			wbPromptMarketGifts: "🎁 拿节庆玩具 [F]",
			wbPromptMarketSparkler: "🎇 拿仙女棒 [F]",
			wbPromptShrineBell: "🔔 敲许愿钟 [F]",
			wbPromptShrineWish: "🙏 许愿 [F]",
			wbToastOnsenPool: "温暖的温泉蒸汽包围着你！",
			wbToastOnsenTea: "拿到热腾腾的温泉茶了！",
			wbToastOnsenBench: "在木长椅上放松休息！",
			wbToastTavernCounter: "热腾腾的居酒屋大餐上桌了！",
			wbToastTavernStools: "坐在兽人居酒屋的吧台！",
			wbToastTavernHearth: "暖呼呼的炉火驱散了寒意！",
			wbToastMarketHotteok: "拿到刚煎好的甜甜糖饼！",
			wbToastMarketCake: "可爱又香甜的冬季草莓蛋糕！",
			wbToastMarketGifts: "拿到发光的节庆玩具！",
			wbToastMarketSparkler: "点燃了噼啪作响的仙女棒！",
			wbToastShrineBell: "当～！祝福的钟声回荡在村庄！",
			wbToastLeaveArea: "离开区域，临时道具已消失。",
			wbFortune1: "雪地中正等着一个温暖的惊喜！ ✨",
			wbFortune2: "下次团队掉落会有超棒的好运！ 🍀",
			wbFortune3: "暖茶与好友正等着你！ 🍵",
			wbFortune4: "兽人精灵今天祝福着你的脚步！ 🐺",
			wbFortune5: "温暖的灯笼照亮你前方的道路！ 🏮",
			wbFortune6: "今天快乐加倍、烦恼减半！ ⭐",
			wbFortune7: "抬头看看冬夜星空——魔法就在身边！ 🌠"
		},
		"es-419": {
			wbPromptOnsenPool: "♨️ Entrar al onsen [F]",
			wbPromptOnsenTea: "🍵 Tomar té caliente [F]",
			wbPromptOnsenBench: "🪑 Sentarse en el banco [F]",
			wbPromptTavernCounter: "🍜 Pedir plato caliente [F]",
			wbPromptTavernStools: "🪑 Sentarse en la barra [F]",
			wbPromptTavernHearth: "🔥 Calentarse junto al fuego [F]",
			wbPromptMarketHotteok: "🥞 Tomar hotteok [F]",
			wbPromptMarketCake: "🍰 Tomar pastel de invierno [F]",
			wbPromptMarketGifts: "🎁 Tomar juguete festivo [F]",
			wbPromptMarketSparkler: "🎇 Tomar bengala [F]",
			wbPromptShrineBell: "🔔 Tocar la campana [F]",
			wbPromptShrineWish: "🙏 Pedir un deseo [F]",
			wbToastOnsenPool: "¡El vapor cálido del onsen te envuelve!",
			wbToastOnsenTea: "¡Té caliente recién servido!",
			wbToastOnsenBench: "¡Descansando en el banco de madera!",
			wbToastTavernCounter: "¡Banquete caliente del izakaya servido!",
			wbToastTavernStools: "¡Descansando en la barra del izakaya!",
			wbToastTavernHearth: "¡El fuego ahuyenta el frío!",
			wbToastMarketHotteok: "¡Hotteok dulce recién hecho!",
			wbToastMarketCake: "¡Pastelito de fresa invernal!",
			wbToastMarketGifts: "¡Tomaste un juguete festivo brillante!",
			wbToastMarketSparkler: "¡Encendiste una bengala chispeante!",
			wbToastShrineBell: "¡DONG~! Bendiciones resuenan en la aldea!",
			wbToastLeaveArea: "Saliste del área — el objeto temporal desapareció.",
			wbFortune1: "¡Una cálida sorpresa te espera en la nieve! ✨",
			wbFortune2: "¡Mucha suerte en tu próximo botín de raid! 🍀",
			wbFortune3: "¡Té caliente y buenos amigos en tu camino! 🍵",
			wbFortune4: "¡Los espíritus bendicen tus pasos hoy! 🐺",
			wbFortune5: "¡Una linterna ilumina tu camino! 🏮",
			wbFortune6: "¡Doble alegría, mitad de problemas hoy! ⭐",
			wbFortune7: "¡Mira el cielo invernal — la magia está cerca! 🌠"
		}
	};

	function getActiveLang() {
		try {
			return (typeof spkmodLang !== "undefined" && spkmodLang)
				|| (typeof currentLanguage !== "undefined" && currentLanguage)
				|| localStorage.getItem("spkmod-lang")
				|| "en";
		} catch (_) {
			return "en";
		}
	}

	function tWb(key) {
		const lang = getActiveLang();
		const fb = (WB_I18N[lang] && WB_I18N[lang][key]) || WB_I18N.en[key] || key;
		try {
			if (typeof tCustom === "function") {
				const res = tCustom(key, fb);
				if (res && res !== key) return res;
			}
		} catch (_) {}
		return fb;
	}

	const FORTUNE_KEYS = ["wbFortune1", "wbFortune2", "wbFortune3", "wbFortune4", "wbFortune5", "wbFortune6", "wbFortune7"];

	const INTERACTABLES = [
		// Area 1: Onsen
		{
			id: "onsen_pool",
			areaId: "onsen",
			x: 770.3, y: 0, z: -56.0, radius: 3.1,
			promptKey: "wbPromptOnsenPool",
			toastKey: "wbToastOnsenPool",
			toy: "",
			sticker: "",
			tones: [392, 494, 587],
			emote: "",
			soak: true
		},
		{
			id: "onsen_tea",
			areaId: "onsen",
			x: 773.0, y: 0, z: -64.5, radius: 2.3,
			promptKey: "wbPromptOnsenTea",
			toastKey: "wbToastOnsenTea",
			toy: "boba",
			sticker: "",
			tones: [523, 659, 784],
			emote: ""
		},
		{
			id: "onsen_bench",
			areaId: "onsen",
			x: 766.25, y: 0, z: -56.0, radius: 1.9,
			promptKey: "wbPromptOnsenBench",
			toastKey: "wbToastOnsenBench",
			toy: "",
			sticker: "",
			tones: [440, 554],
			emote: "sit",
			snapPos: { x: 766.05, z: -56.0, yaw: Math.PI / 2 }
		},
		// Area 2: Tavern / Izakaya
		{
			id: "tavern_counter",
			areaId: "tavern",
			x: 769.8, y: 0, z: -43.5, radius: 2.5,
			promptKey: "wbPromptTavernCounter",
			toastKey: "wbToastTavernCounter",
			toy: "boba",
			sticker: "",
			tones: [587, 740, 880],
			emote: ""
		},
		{
			id: "tavern_stools",
			areaId: "tavern",
			x: 769.3, y: 0, z: -42.2, radius: 2.0,
			promptKey: "wbPromptTavernStools",
			toastKey: "wbToastTavernStools",
			toy: "",
			sticker: "",
			tones: [440, 554],
			emote: "sit",
			snapPos: { x: 769.4, z: -43.5, yaw: Math.PI / 2 }
		},
		{
			id: "tavern_hearth",
			areaId: "tavern",
			x: 767.5, y: 0, z: -45.2, radius: 2.2,
			promptKey: "wbPromptTavernHearth",
			toastKey: "wbToastTavernHearth",
			toy: "",
			sticker: "",
			tones: [330, 440, 523],
			emote: ""
		},
		// Area 3: Winter Market Corner
		{
			id: "market_hotteok",
			areaId: "market",
			x: 728.8, y: 0, z: -43.5, radius: 2.3,
			promptKey: "wbPromptMarketHotteok",
			toastKey: "wbToastMarketHotteok",
			toy: "hotteok",
			sticker: "",
			tones: [523, 659],
			emote: ""
		},
		{
			id: "market_cake",
			areaId: "market",
			x: 731.5, y: 0, z: -44.6, radius: 2.2,
			promptKey: "wbPromptMarketCake",
			toastKey: "wbToastMarketCake",
			toy: "winter_cake",
			sticker: "",
			tones: [659, 784, 988],
			emote: ""
		},
		{
			id: "market_gifts",
			areaId: "market",
			x: 735.5, y: 0, z: -44.6, radius: 2.0,
			promptKey: "wbPromptMarketGifts",
			toastKey: "wbToastMarketGifts",
			toy: "glowstick",
			sticker: "",
			tones: [587, 784, 1046],
			emote: ""
		},
		{
			id: "market_sparkler",
			areaId: "market",
			x: 735.6, y: 0, z: -43.4, radius: 2.0,
			promptKey: "wbPromptMarketSparkler",
			toastKey: "wbToastMarketSparkler",
			toy: "sparkler",
			sticker: "",
			tones: [784, 988, 1318],
			emote: ""
		},
		// Area 4: Werebeast Totem Shrine / Wishing Bell
		{
			id: "shrine_bell",
			areaId: "shrine",
			x: 729.5, y: 0, z: -56.5, radius: 2.7,
			promptKey: "wbPromptShrineBell",
			toastKey: "wbToastShrineBell",
			toy: "",
			sticker: "",
			emote: "",
			ringBurst: true,
			bellGong: true
		},
		{
			id: "shrine_wishing_board",
			areaId: "shrine",
			x: 727.4, y: 0, z: -53.2, radius: 2.2,
			promptKey: "wbPromptShrineWish",
			toastKey: "",
			toy: "wand",
			sticker: "",
			tones: [523, 659, 784, 1046],
			emote: "",
			fortune: true
		}
	];

	let villageGroup = null;
	let villageScene = null;
	let animRaf = 0;
	let promptEl = null;
	let activeInteractable = null;

	// Temporary per-building held-item state
	let activeBuildingBuff = null; // { areaId, heldToy }

	// Onsen soaking visual depth state
	let isSoakingInOnsen = false;
	const soakedVisualBaseY = new WeakMap();

	// Shrine bell pendulum swing state
	let shrineBellHolder = null;
	let shrineBellSwingAge = -1;

	// Ambient animated elements
	let onsenWaterMat = null;
	let onsenWaterMesh = null;
	let steamPuffs = [];
	let smokePuffs = [];
	let plazaSparkles = [];
	let hearthFlames = [];
	let bellRingBursts = [];
	let lastAmbientSpawn = 0;
	let lastLangSeen = "";

	const _glbCache = new Map();

	function getGs() {
		return typeof gameState !== "undefined" ? gameState : window.gameState;
	}

	function getThree() {
		return (typeof spkmodGetThreeIfReady === "function" ? spkmodGetThreeIfReady() : null) || window.THREE || null;
	}

	function isInWerebeastVillage() {
		const gs = getGs();
		return !!(gs && Number(gs.zoneId) === WEREBEAST_ZONE_ID && gs.scene);
	}

	function isPointInArea(x, z, areaId, margin = 0) {
		const rects = AREA_BOUNDS[areaId];
		if (!rects) return false;
		for (const r of rects) {
			if (x >= r.minX - margin && x <= r.maxX + margin && z >= r.minZ - margin && z <= r.maxZ + margin) {
				return true;
			}
		}
		return false;
	}

	function isInAnyBuilding(x, z) {
		return isPointInArea(x, z, "onsen", 0.3)
			|| isPointInArea(x, z, "tavern", 0.3)
			|| isPointInArea(x, z, "market", 0.3)
			|| isPointInArea(x, z, "shrine", 0.3);
	}

	function isInsideOnsenPool(x, z) {
		return x >= ONSEN_POOL_RECT.minX && x <= ONSEN_POOL_RECT.maxX
			&& z >= ONSEN_POOL_RECT.minZ && z <= ONSEN_POOL_RECT.maxZ;
	}

	function resolveWallCollisions(pos, playerRadius = 0.42) {
		if (!pos) return;
		for (const w of SOLID_WALLS) {
			const minX = w.minX - playerRadius;
			const maxX = w.maxX + playerRadius;
			const minZ = w.minZ - playerRadius;
			const maxZ = w.maxZ + playerRadius;
			if (pos.x > minX && pos.x < maxX && pos.z > minZ && pos.z < maxZ) {
				const dxLeft = pos.x - minX;
				const dxRight = maxX - pos.x;
				const dzTop = pos.z - minZ;
				const dzBottom = maxZ - pos.z;
				const m = Math.min(dxLeft, dxRight, dzTop, dzBottom);
				if (m === dxLeft) pos.x = minX;
				else if (m === dxRight) pos.x = maxX;
				else if (m === dzTop) pos.z = minZ;
				else pos.z = maxZ;
			}
		}
	}

	function getLocalVisual(gs) {
		const c = gs?.playerContainer;
		if (!c || !c.children) return null;
		return c.children.find(ch => ch && ch.visible !== false && !ch.userData?.__spkmodFx) || null;
	}

	function updateOnsenSoakVisual(gs, soaking) {
		const visual = getLocalVisual(gs);
		if (!visual) return;
		if (soaking) {
			if (!soakedVisualBaseY.has(visual)) soakedVisualBaseY.set(visual, visual.position.y);
			const baseY = soakedVisualBaseY.get(visual);
			const targetY = baseY - ONSEN_SOAK_DROP_Y;
			visual.position.y += (targetY - visual.position.y) * 0.22;
			// Block emotes while soaking in the hot spring
			try {
				if (typeof window.spkmodGetActiveSyncedEmote === "function" && window.spkmodGetActiveSyncedEmote()) {
					window.spkmodStopSyncedEmote?.();
				} else if (typeof window.spkmodStopSyncedEmote === "function" && !isSoakingInOnsen) {
					window.spkmodStopSyncedEmote();
				}
			} catch (_) {}
			isSoakingInOnsen = true;
		} else if (soakedVisualBaseY.has(visual)) {
			const baseY = soakedVisualBaseY.get(visual);
			visual.position.y += (baseY - visual.position.y) * 0.3;
			if (Math.abs(visual.position.y - baseY) < 0.01) {
				visual.position.y = baseY;
				soakedVisualBaseY.delete(visual);
			}
			isSoakingInOnsen = false;
		}
	}

	function playBellGongSound() {
		try {
			const AudioCtx = window.AudioContext || window.webkitAudioContext;
			if (!AudioCtx) return;
			const ctx = playBellGongSound._ctx || (playBellGongSound._ctx = new AudioCtx());
			if (ctx.state === "suspended") ctx.resume().catch(() => {});
			const now = ctx.currentTime;
			const master = ctx.createGain();
			master.gain.setValueAtTime(0.001, now);
			master.gain.exponentialRampToValueAtTime(0.32, now + 0.015);
			master.gain.exponentialRampToValueAtTime(0.0008, now + 2.8);
			master.connect(ctx.destination);
			const freqs = [
				{ f: 174.6, amp: 0.55, type: "sine", dur: 2.8 },
				{ f: 349.2, amp: 0.28, type: "triangle", dur: 2.2 },
				{ f: 523.8, amp: 0.16, type: "sine", dur: 1.6 },
				{ f: 698.4, amp: 0.10, type: "sine", dur: 1.2 },
				{ f: 261.0, amp: 0.18, type: "sine", dur: 2.4 }
			];
			for (const h of freqs) {
				const osc = ctx.createOscillator();
				const g = ctx.createGain();
				osc.type = h.type;
				osc.frequency.setValueAtTime(h.f, now);
				g.gain.setValueAtTime(h.amp, now);
				g.gain.exponentialRampToValueAtTime(0.0005, now + h.dur);
				osc.connect(g);
				g.connect(master);
				osc.start(now);
				osc.stop(now + h.dur + 0.05);
			}
		} catch (_) {}
	}

	function showToast(msg) {
		if (!msg || !document.body) return;
		const old = document.getElementById("spkmod-wb-toast");
		if (old) old.remove();
		const el = document.createElement("div");
		el.id = "spkmod-wb-toast";
		el.textContent = msg;
		el.style.cssText = "position:fixed;bottom:146px;left:50%;transform:translateX(-50%);z-index:2147483640;background:rgba(15,23,42,0.92);color:#fef3c7;border:1px solid #fbbf24;border-radius:10px;padding:7px 14px;font-size:12px;font-weight:700;box-shadow:0 6px 20px rgba(0,0,0,0.45);pointer-events:none;white-space:nowrap;";
		document.body.appendChild(el);
		setTimeout(() => el.remove(), 2600);
	}

	function ensurePromptEl() {
		if (promptEl && promptEl.isConnected) return promptEl;
		if (!document.body) return null;
		promptEl = document.createElement("button");
		promptEl.id = "spkmod-wb-prompt";
		promptEl.type = "button";
		promptEl.style.cssText = "position:fixed;bottom:108px;left:50%;transform:translateX(-50%);z-index:2147483635;display:none;align-items:center;gap:6px;background:rgba(15,23,42,0.92);color:#fde68a;border:1.5px solid #fbbf24;border-radius:999px;padding:6px 14px;font-size:12px;font-weight:800;box-shadow:0 6px 18px rgba(0,0,0,0.5);cursor:pointer;white-space:nowrap;";
		promptEl.onclick = (e) => {
			e.stopPropagation();
			if (activeInteractable) triggerInteractable(activeInteractable);
		};
		document.body.appendChild(promptEl);
		return promptEl;
	}

	function hidePrompt() {
		if (promptEl) promptEl.style.display = "none";
		activeInteractable = null;
	}

	async function loadGlb(url) {
		if (_glbCache.has(url)) return _glbCache.get(url);
		if (typeof spkmodLoadGlbScene !== "function") return null;
		const p = spkmodLoadGlbScene(url).then(gltf => gltf?.scene || null).catch(() => {
			_glbCache.delete(url);
			return null;
		});
		_glbCache.set(url, p);
		return p;
	}

	function attachGlb(THREE, parent, url, x, y, z, yaw = 0, scale = 1, onReady = null) {
		loadGlb(url).then(scene => {
			if (!scene || !villageGroup || (!parent.parent && parent !== villageGroup)) return;
			const cloned = scene.clone(true);
			cloned.traverse(node => {
				if (!node) return;
				node.visible = true;
				if (node.isMesh || node.isSkinnedMesh) {
					node.userData = Object.assign(node.userData || {}, { spkmodSharedGlb: true });
					if (node.isSkinnedMesh) node.frustumCulled = false;
				}
			});
			if (scale !== 1) cloned.scale.multiplyScalar(scale);
			if (typeof cloned.updateMatrixWorld === "function") cloned.updateMatrixWorld(true);
			const box = new THREE.Box3().setFromObject(cloned);
			if (!box.isEmpty()) {
				const c = new THREE.Vector3();
				box.getCenter(c);
				cloned.position.x -= c.x;
				cloned.position.z -= c.z;
				cloned.position.y -= box.min.y;
			}
			const holder = new THREE.Group();
			holder.position.set(x, y, z);
			holder.rotation.y = yaw;
			holder.add(cloned);
			parent.add(holder);
			if (typeof onReady === "function") onReady(holder, cloned, box);
		});
	}

	function addMesh(THREE, parent, geo, mat, x, y, z, rx = 0, ry = 0, rz = 0) {
		const m = new THREE.Mesh(geo, mat);
		m.position.set(x, y, z);
		if (rx || ry || rz) m.rotation.set(rx, ry, rz);
		parent.add(m);
		return m;
	}

	function addLanternPost(THREE, parent, x, z, h = 2.6, bulbColor = 0xffb74d) {
		const woodMat = new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.9 });
		const capMat = new THREE.MeshStandardMaterial({ color: 0x2f1e12, roughness: 0.85 });
		const glowMat = new THREE.MeshBasicMaterial({ color: bulbColor });
		addMesh(THREE, parent, new THREE.CylinderGeometry(0.06, 0.08, h, 8), woodMat, x, h * 0.5, z);
		addMesh(THREE, parent, new THREE.BoxGeometry(0.32, 0.08, 0.32), capMat, x, h + 0.04, z);
		addMesh(THREE, parent, new THREE.BoxGeometry(0.24, 0.34, 0.24), glowMat, x, h - 0.16, z);
		addMesh(THREE, parent, new THREE.ConeGeometry(0.28, 0.2, 4), capMat, x, h + 0.18, z, 0, Math.PI / 4, 0);
	}

	function addStringLights(THREE, parent, x1, y1, z1, x2, y2, z2, count = 7, colorHex = 0xfef08a) {
		const bulbMat = new THREE.MeshBasicMaterial({ color: colorHex });
		const ropeMat = new THREE.MeshBasicMaterial({ color: 0x3f2e21 });
		const sag = 0.42;
		for (let i = 0; i <= count; i++) {
			const t = i / count;
			const x = x1 + (x2 - x1) * t;
			const z = z1 + (z2 - z1) * t;
			const y = y1 + (y2 - y1) * t - Math.sin(t * Math.PI) * sag;
			if (i > 0 && i < count) {
				const c = i % 2 === 0 ? colorHex : (colorHex === 0xfef08a ? 0xfda4af : 0x7dd3fc);
				const bMat = i % 2 === 0 ? bulbMat : new THREE.MeshBasicMaterial({ color: c });
				addMesh(THREE, parent, new THREE.SphereGeometry(0.08, 8, 8), bMat, x, y, z);
			}
			if (i < count) {
				const tn = (i + 1) / count;
				const nx = x1 + (x2 - x1) * tn;
				const nz = z1 + (z2 - z1) * tn;
				const ny = y1 + (y2 - y1) * tn - Math.sin(tn * Math.PI) * sag;
				const seg = new THREE.Vector3(nx - x, ny - y, nz - z);
				const len = seg.length();
				const wire = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, len, 4), ropeMat);
				wire.position.set((x + nx) * 0.5, (y + ny) * 0.5, (z + nz) * 0.5);
				wire.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), seg.normalize());
				parent.add(wire);
			}
		}
	}

	function buildOnsenArea(THREE, root) {
		const g = new THREE.Group();
		g.name = "wb_area_onsen";
		root.add(g);

		const deckMat = new THREE.MeshStandardMaterial({ color: 0x8b5a2b, roughness: 0.85 });
		const bambooMat = new THREE.MeshStandardMaterial({ color: 0x8ea85a, roughness: 0.8 });
		const bambooDark = new THREE.MeshStandardMaterial({ color: 0x5c7337, roughness: 0.82 });
		const rockMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.92 });
		const snowMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.85 });

		// Wooden deck walkways (main + wide-open north alcove passage)
		addMesh(THREE, g, new THREE.BoxGeometry(10.0, 0.14, 8.0), deckMat, 770.0, 0.07, -56.0);
		addMesh(THREE, g, new THREE.BoxGeometry(4.0, 0.14, 9.2), deckMat, 773.0, 0.07, -64.4);

		// Glowing turquoise hot spring pool (raised slightly so sitting/soaking submerges body cleanly)
		onsenWaterMat = new THREE.MeshStandardMaterial({
			color: 0x38bdf8,
			emissive: 0x0ea5e9,
			emissiveIntensity: 0.52,
			roughness: 0.16,
			metalness: 0.08,
			transparent: true,
			opacity: 0.88
		});
		onsenWaterMesh = addMesh(THREE, g, new THREE.BoxGeometry(6.6, 0.44, 5.2), onsenWaterMat, 770.4, ONSEN_WATER_Y - 0.22, -56.0);

		// Stone rim around pool (leaving north-east deck X:771.5..774.4 open to walk into the alcove!)
		const rimCoords = [
			[767.0, -58.8, 0.56], [768.2, -59.0, 0.52], [769.5, -58.9, 0.58], [770.8, -58.9, 0.5],
			[773.9, -58.6, 0.58], [774.0, -57.2, 0.56], [774.1, -55.8, 0.6],
			[774.0, -54.4, 0.56], [773.6, -53.2, 0.55], [772.3, -52.9, 0.6], [770.9, -53.0, 0.54],
			[769.5, -52.9, 0.58], [768.1, -53.0, 0.54], [767.0, -53.3, 0.55]
		];
		for (const [rx, rz, rs] of rimCoords) {
			addMesh(THREE, g, new THREE.DodecahedronGeometry(rs, 0), rockMat, rx, 0.34, rz);
			addMesh(THREE, g, new THREE.SphereGeometry(rs * 0.62, 8, 6), snowMat, rx, 0.34 + rs * 0.52, rz);
		}

		// Clean rustic bamboo water spout (shishi-odoshi) mounted on the EAST pool rim (zero path blockage!)
		addMesh(THREE, g, new THREE.CylinderGeometry(0.08, 0.09, 1.35, 8), bambooDark, 774.35, 0.68, -56.0);
		addMesh(THREE, g, new THREE.CylinderGeometry(0.07, 0.07, 1.05, 8), bambooMat, 773.85, 1.18, -56.0, 0, 0, Math.PI / 2 + 0.14);
		addMesh(THREE, g, new THREE.CylinderGeometry(0.045, 0.06, 0.62, 8), new THREE.MeshBasicMaterial({ color: 0xbae6fd, transparent: true, opacity: 0.72 }), 773.32, 0.84, -56.0);
		addMesh(THREE, g, new THREE.RingGeometry(0.12, 0.28, 16), new THREE.MeshBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.75, side: THREE.DoubleSide }), 773.32, ONSEN_WATER_Y + 0.015, -56.0, -Math.PI / 2, 0, 0);

		// Bamboo privacy fence along outer edges only
		for (let z = -68.5; z <= -52.2; z += 0.48) {
			addMesh(THREE, g, new THREE.CylinderGeometry(0.11, 0.12, 2.2, 6), bambooMat, 774.85, 1.1, z);
		}
		for (let x = 771.2; x <= 774.8; x += 0.48) {
			addMesh(THREE, g, new THREE.CylinderGeometry(0.11, 0.12, 2.2, 6), bambooMat, x, 1.1, -68.85);
		}
		for (let z = -68.5; z <= -60.4; z += 0.48) {
			addMesh(THREE, g, new THREE.CylinderGeometry(0.11, 0.12, 2.0, 6), bambooMat, 771.15, 1.0, z);
		}

		// Warm lanterns
		addLanternPost(THREE, g, 765.6, -52.6, 2.4, 0xfdba74);
		addLanternPost(THREE, g, 765.6, -59.4, 2.4, 0xfdba74);
		addLanternPost(THREE, g, 771.8, -62.0, 2.2, 0xfef08a);
		addLanternPost(THREE, g, 774.2, -67.8, 2.2, 0xfef08a);
		addStringLights(THREE, g, 765.6, 2.4, -52.6, 765.6, 2.4, -59.4, 6, 0xfde68a);

		// Clear bench on the open west deck (no rock collision!) + scaled properly for sitting
		attachGlb(THREE, g, "/models/hide-seek/bench-winter.glb", 765.75, 0.14, -56.0, Math.PI / 2, 1.25);

		// Alcove tea station props (wide open walkway around them)
		attachGlb(THREE, g, "/models/hide-seek/cafe-table-round.glb", 773.0, 0.14, -64.5, 0, 1.05);
		attachGlb(THREE, g, "/models/hide-seek/stool.glb", 772.25, 0.14, -64.5, 0.4, 1.25);
		attachGlb(THREE, g, "/models/hide-seek/stool.glb", 773.75, 0.14, -64.5, -0.4, 1.25);
		attachGlb(THREE, g, "/models/hide-seek/planter-winter.glb", 773.8, 0.14, -67.4, 0, 0.95);
		attachGlb(THREE, g, "/models/hide-seek/blanket-chest.glb", 772.8, 0.14, -67.2, 0, 0.95);
		attachGlb(THREE, g, "/models/hide-seek/holly-bush-small.glb", 766.0, 0.14, -59.1, 0.5, 0.9);
		attachGlb(THREE, g, "/models/hide-seek/ice-swan.glb", 770.8, ONSEN_WATER_Y - 0.04, -55.8, -0.6, 0.72);
	}

	function decorateIzakayaBar(THREE, parent) {
		const topY = 0.88;
		const bowlMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5 });
		const brothMat = new THREE.MeshBasicMaterial({ color: 0xf59e0b });
		const noodleMat = new THREE.MeshBasicMaterial({ color: 0xfde68a });
		const narutoMat = new THREE.MeshBasicMaterial({ color: 0xfda4af });
		const chopMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.8 });
		const ceramicMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35 });
		const trayMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.85 });

		// 2 steaming ramen bowls along the counter
		for (const rz of [-44.6, -42.3]) {
			addMesh(THREE, parent, new THREE.CylinderGeometry(0.18, 0.11, 0.13, 12), bowlMat, 770.72, topY + 0.065, rz);
			addMesh(THREE, parent, new THREE.CylinderGeometry(0.16, 0.16, 0.02, 12), brothMat, 770.72, topY + 0.125, rz);
			addMesh(THREE, parent, new THREE.TorusGeometry(0.08, 0.022, 6, 12), noodleMat, 770.72, topY + 0.135, rz, Math.PI / 2, 0, 0);
			addMesh(THREE, parent, new THREE.CylinderGeometry(0.036, 0.036, 0.015, 8), narutoMat, 770.79, topY + 0.145, rz + 0.04);
			addMesh(THREE, parent, new THREE.CylinderGeometry(0.008, 0.008, 0.28, 5), chopMat, 770.64, topY + 0.15, rz + 0.08, 0, 0, Math.PI / 2 - 0.18);
		}
		// Sake carafe + 2 tiny cups
		addMesh(THREE, parent, new THREE.CylinderGeometry(0.035, 0.065, 0.19, 10), ceramicMat, 770.76, topY + 0.095, -43.5);
		addMesh(THREE, parent, new THREE.CylinderGeometry(0.04, 0.026, 0.055, 8), ceramicMat, 770.65, topY + 0.028, -43.32);
		addMesh(THREE, parent, new THREE.CylinderGeometry(0.04, 0.026, 0.055, 8), ceramicMat, 770.65, topY + 0.028, -43.68);
		// Wooden skewer / sushi tray
		addMesh(THREE, parent, new THREE.BoxGeometry(0.32, 0.03, 0.46), trayMat, 770.76, topY + 0.015, -41.45);
		const foodColors = [0xf97316, 0xfbbf24, 0xf43f5e];
		for (let i = 0; i < 3; i++) {
			addMesh(THREE, parent, new THREE.BoxGeometry(0.16, 0.055, 0.08), new THREE.MeshBasicMaterial({ color: foodColors[i] }), 770.76, topY + 0.055, -41.6 + i * 0.15);
		}
		// Warm mini tabletop lantern + wooden menu stand
		addMesh(THREE, parent, new THREE.CylinderGeometry(0.09, 0.09, 0.22, 10), new THREE.MeshBasicMaterial({ color: 0xfef08a }), 770.82, topY + 0.12, -45.55);
		addMesh(THREE, parent, new THREE.CylinderGeometry(0.105, 0.105, 0.03, 10), trayMat, 770.82, topY + 0.24, -45.55);
		addMesh(THREE, parent, new THREE.BoxGeometry(0.06, 0.26, 0.22), trayMat, 770.92, topY + 0.13, -44.0, 0, -0.2, 0.15);
	}

	function buildTavernArea(THREE, root) {
		const g = new THREE.Group();
		g.name = "wb_area_tavern";
		root.add(g);

		const floorMat = new THREE.MeshStandardMaterial({ color: 0x6b4423, roughness: 0.9 });
		const beamMat = new THREE.MeshStandardMaterial({ color: 0x452815, roughness: 0.9 });
		const roofMat = new THREE.MeshStandardMaterial({ color: 0x6c321c, roughness: 0.85 });
		const snowMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.85 });
		const counterMat = new THREE.MeshStandardMaterial({ color: 0x9a6432, roughness: 0.78 });
		const lanternRed = new THREE.MeshBasicMaterial({ color: 0xef4444 });

		// Timber platform
		addMesh(THREE, g, new THREE.BoxGeometry(10.0, 0.14, 9.0), floorMat, 770.0, 0.07, -43.5);

		// Taller corner timber posts (4.8m) so the camera fits cleanly under the roof!
		const posts = [[765.8, -47.4], [774.2, -47.4], [765.8, -39.6], [774.2, -39.6]];
		for (const [px, pz] of posts) {
			addMesh(THREE, g, new THREE.BoxGeometry(0.28, 4.8, 0.28), beamMat, px, 2.4, pz);
		}
		// Higher sloped snow-capped roof
		addMesh(THREE, g, new THREE.BoxGeometry(9.6, 0.22, 5.2), roofMat, 770.0, 5.25, -45.5, 0.22, 0, 0);
		addMesh(THREE, g, new THREE.BoxGeometry(9.6, 0.22, 5.2), roofMat, 770.0, 5.25, -41.5, -0.22, 0, 0);
		addMesh(THREE, g, new THREE.BoxGeometry(9.4, 0.14, 4.9), snowMat, 770.0, 5.42, -45.5, 0.22, 0, 0);
		addMesh(THREE, g, new THREE.BoxGeometry(9.4, 0.14, 4.9), snowMat, 770.0, 5.42, -41.5, -0.22, 0, 0);

		// East timber back wall only
		addMesh(THREE, g, new THREE.BoxGeometry(0.25, 4.5, 8.2), beamMat, 774.35, 2.32, -43.5);

		// Lower serving counter (height 0.72, top y=0.88) so sitting players' faces show clearly!
		addMesh(THREE, g, new THREE.BoxGeometry(0.92, 0.70, 5.2), counterMat, 770.76, 0.49, -43.5);
		addMesh(THREE, g, new THREE.BoxGeometry(1.12, 0.08, 5.38), new THREE.MeshStandardMaterial({ color: 0xb47942, roughness: 0.7 }), 770.76, 0.85, -43.5);
		decorateIzakayaBar(THREE, g);

		// Hanging red izakaya lanterns along front eave (higher for clear sightlines)
		for (let z = -46.8; z <= -40.2; z += 1.65) {
			addMesh(THREE, g, new THREE.SphereGeometry(0.22, 10, 8), lanternRed, 765.8, 3.85, z);
		}
		addStringLights(THREE, g, 765.8, 4.05, -47.4, 765.8, 4.05, -39.6, 8, 0xfde047);

		// Glowing hearth firepit
		addMesh(THREE, g, new THREE.CylinderGeometry(0.68, 0.78, 0.34, 8), new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.9 }), 767.5, 0.31, -46.5);
		const f1 = addMesh(THREE, g, new THREE.ConeGeometry(0.32, 0.75, 7), new THREE.MeshBasicMaterial({ color: 0xf97316 }), 767.5, 0.78, -46.5);
		const f2 = addMesh(THREE, g, new THREE.ConeGeometry(0.18, 0.48, 7), new THREE.MeshBasicMaterial({ color: 0xfef08a }), 767.5, 0.72, -46.5);
		hearthFlames.push(f1, f2);

		// GLB Tavern props (scaled up & bench flipped Math.PI to face the table!)
		attachGlb(THREE, g, "/models/hide-seek/city/chimney.glb", 773.8, 0.14, -46.6, 0, 0.95);
		attachGlb(THREE, g, "/models/hide-seek/kettle-stove.glb", 772.6, 0.14, -45.4, -Math.PI / 2, 1.05);
		attachGlb(THREE, g, "/models/hide-seek/firewood-rack.glb", 773.6, 0.14, -40.8, -Math.PI / 2, 1.0);
		attachGlb(THREE, g, "/models/hide-seek/barrel-winter.glb", 772.4, 0.14, -40.5, 0, 1.05);
		attachGlb(THREE, g, "/models/hide-seek/barrel-winter.glb", 772.9, 0.14, -41.4, 0.7, 0.95);
		attachGlb(THREE, g, "/models/hide-seek/dining-table-long.glb", 767.9, 0.14, -40.9, 0, 1.4);
		attachGlb(THREE, g, "/models/hide-seek/bench-winter.glb", 767.9, 0.14, -39.55, Math.PI, 1.3);
		attachGlb(THREE, g, "/models/hide-seek/stool.glb", 769.4, 0.14, -42.2, 0, 1.35);
		attachGlb(THREE, g, "/models/hide-seek/stool.glb", 769.4, 0.14, -43.5, 0, 1.35);
		attachGlb(THREE, g, "/models/hide-seek/stool.glb", 769.4, 0.14, -44.8, 0, 1.35);
		attachGlb(THREE, g, "/models/hide-seek/sign-board.glb", 765.6, 0.14, -40.3, -Math.PI / 2, 1.05);
	}

	function buildSparklerBucket(THREE, parent, x, y, z) {
		const bucketMat = new THREE.MeshStandardMaterial({ color: 0x6b4423, roughness: 0.88 });
		const bandMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.65 });
		const stickMat = new THREE.MeshBasicMaterial({ color: 0xdc2626 });
		const tipMat = new THREE.MeshBasicMaterial({ color: 0x94a3b8 });
		addMesh(THREE, parent, new THREE.CylinderGeometry(0.28, 0.22, 0.44, 10), bucketMat, x, y + 0.22, z);
		addMesh(THREE, parent, new THREE.TorusGeometry(0.26, 0.02, 6, 14), bandMat, x, y + 0.34, z, Math.PI / 2, 0, 0);
		addMesh(THREE, parent, new THREE.TorusGeometry(0.23, 0.02, 6, 14), bandMat, x, y + 0.12, z, Math.PI / 2, 0, 0);
		// Bundle of red hand sparklers sticking out
		for (let i = 0; i < 8; i++) {
			const ang = (i / 8) * Math.PI * 2;
			const rx = Math.cos(ang) * 0.09;
			const rz = Math.sin(ang) * 0.09;
			const st = addMesh(THREE, parent, new THREE.CylinderGeometry(0.012, 0.014, 0.56, 6), stickMat, x + rx, y + 0.52, z + rz, Math.sin(ang) * 0.18, 0, -Math.cos(ang) * 0.18);
			const tp = addMesh(THREE, parent, new THREE.SphereGeometry(0.024, 6, 6), tipMat, st.position.x + Math.cos(ang) * 0.05, y + 0.80, st.position.z + Math.sin(ang) * 0.05);
			tp.visible = true;
		}
		// Subtle warm glint over the bucket
		addMesh(THREE, parent, new THREE.SphereGeometry(0.05, 8, 8), new THREE.MeshBasicMaterial({ color: 0xfef08a }), x, y + 0.86, z);
	}

	function buildMarketArea(THREE, root) {
		const g = new THREE.Group();
		g.name = "wb_area_market";
		root.add(g);

		// Rustic snowy timber deck matching Werebeast Village style (no cold grey slab!)
		const deckMat = new THREE.MeshStandardMaterial({ color: 0x7c4f2b, roughness: 0.9 });
		const trimMat = new THREE.MeshStandardMaterial({ color: 0x452815, roughness: 0.9 });
		addMesh(THREE, g, new THREE.BoxGeometry(13.0, 0.08, 9.0), deckMat, 731.5, 0.04, -43.5);
		addMesh(THREE, g, new THREE.BoxGeometry(13.3, 0.1, 0.28), trimMat, 731.5, 0.05, -48.05);
		addMesh(THREE, g, new THREE.BoxGeometry(13.3, 0.1, 0.28), trimMat, 731.5, 0.05, -38.95);
		addMesh(THREE, g, new THREE.BoxGeometry(0.28, 0.1, 9.3), trimMat, 724.95, 0.05, -43.5);
		addMesh(THREE, g, new THREE.BoxGeometry(0.28, 0.1, 9.3), trimMat, 738.05, 0.05, -43.5);

		// 4 corner wooden lamp posts + warm crisscrossing string lights
		const corners = [[725.5, -47.5], [737.5, -47.5], [725.5, -39.5], [737.5, -39.5]];
		for (const [cx, cz] of corners) {
			addLanternPost(THREE, g, cx, cz, 3.6, 0xfef08a);
		}
		addStringLights(THREE, g, 725.5, 3.55, -47.5, 737.5, 3.55, -39.5, 11, 0xfef08a);
		addStringLights(THREE, g, 725.5, 3.55, -39.5, 737.5, 3.55, -47.5, 11, 0xfef08a);
		addStringLights(THREE, g, 725.5, 3.55, -47.5, 737.5, 3.55, -47.5, 10, 0xfdba74);
		addStringLights(THREE, g, 725.5, 3.55, -39.5, 737.5, 3.55, -39.5, 10, 0xfef08a);

		// 3 festive stalls in U-shape
		attachGlb(THREE, g, "/models/hide-seek/hotteok-stall.glb", 727.4, 0.08, -43.5, Math.PI / 2, 1.0);
		attachGlb(THREE, g, "/models/hide-seek/cake-stall.glb", 731.5, 0.08, -46.4, 0, 1.0);
		attachGlb(THREE, g, "/models/hide-seek/produce-stand.glb", 735.6, 0.08, -46.2, 0, 1.0);

		// Dedicated Sparkler Bucket right next to the goods stall (NOT the café table!)
		buildSparklerBucket(THREE, g, 735.6, 0.08, -44.2);

		// Center cafe seating + rustic village-matching props (removed clashing candy pillars & priest snowman)
		attachGlb(THREE, g, "/models/hide-seek/city/parasol-table.glb", 732.2, 0.08, -42.2, 0, 0.95);
		attachGlb(THREE, g, "/models/hide-seek/cafe-chair.glb", 730.9, 0.08, -42.2, Math.PI / 2, 1.15);
		attachGlb(THREE, g, "/models/hide-seek/cafe-chair.glb", 733.5, 0.08, -42.2, -Math.PI / 2, 1.15);
		attachGlb(THREE, g, "/models/hide-seek/gift-box-stack.glb", 736.8, 0.08, -42.2, -0.3, 1.0);
		attachGlb(THREE, g, "/models/hide-seek/apple-crate.glb", 728.6, 0.08, -46.4, 0.2, 1.0);
		attachGlb(THREE, g, "/models/hide-seek/barrel-winter.glb", 726.0, 0.08, -40.3, 0, 1.05);
		attachGlb(THREE, g, "/models/hide-seek/crate-winter.glb", 737.0, 0.08, -40.3, 0.2, 1.0);
		attachGlb(THREE, g, "/models/hide-seek/log-snow.glb", 726.0, 0.08, -46.5, 0.4, 0.9);
		attachGlb(THREE, g, "/models/hide-seek/sign-board.glb", 734.5, 0.08, -39.9, Math.PI / 4, 0.95);
	}

	function buildTotemPole(THREE, parent, x, z, eyeColor = 0xfbbf24) {
		const woodMat = new THREE.MeshStandardMaterial({ color: 0x6b4226, roughness: 0.88 });
		const darkMat = new THREE.MeshStandardMaterial({ color: 0x3b2314, roughness: 0.9 });
		const snowMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.85 });
		const eyeMat = new THREE.MeshBasicMaterial({ color: eyeColor });

		addMesh(THREE, parent, new THREE.CylinderGeometry(0.32, 0.38, 3.1, 8), woodMat, x, 1.55, z);
		addMesh(THREE, parent, new THREE.BoxGeometry(1.45, 0.16, 0.28), darkMat, x, 2.35, z);
		addMesh(THREE, parent, new THREE.SphereGeometry(0.08, 8, 8), eyeMat, x - 0.16, 2.6, z + 0.3);
		addMesh(THREE, parent, new THREE.SphereGeometry(0.08, 8, 8), eyeMat, x + 0.16, 2.6, z + 0.3);
		addMesh(THREE, parent, new THREE.ConeGeometry(0.45, 0.38, 8), snowMat, x, 3.25, z);
	}

	function buildShrineArea(THREE, root) {
		const g = new THREE.Group();
		g.name = "wb_area_shrine";
		root.add(g);

		// Rustic timber & dark timber trim matching Werebeast Village (no cold grey slab or crimson paint!)
		const deckMat = new THREE.MeshStandardMaterial({ color: 0x6b4423, roughness: 0.9 });
		const darkWood = new THREE.MeshStandardMaterial({ color: 0x452815, roughness: 0.88 });
		const midWood = new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.85 });
		const snowMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.85 });
		const goldMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.55, roughness: 0.35 });

		addMesh(THREE, g, new THREE.BoxGeometry(9.0, 0.08, 9.0), deckMat, 729.5, 0.04, -56.5);
		addMesh(THREE, g, new THREE.BoxGeometry(9.3, 0.1, 0.26), darkWood, 729.5, 0.05, -61.05);
		addMesh(THREE, g, new THREE.BoxGeometry(9.3, 0.1, 0.26), darkWood, 729.5, 0.05, -51.95);
		addMesh(THREE, g, new THREE.BoxGeometry(0.26, 0.1, 9.3), darkWood, 724.95, 0.05, -56.5);
		addMesh(THREE, g, new THREE.BoxGeometry(0.26, 0.1, 9.3), darkWood, 734.05, 0.05, -56.5);

		// Stone pedestal under the bell (solid collider)
		addMesh(THREE, g, new THREE.CylinderGeometry(0.65, 0.78, 0.28, 8), new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.9 }), 729.5, 0.18, -56.5);

		// Rustic carved timber belfry frame with tribal horn finials
		for (const [px, pz] of [[728.0, -58.0], [731.0, -58.0], [728.0, -55.0], [731.0, -55.0]]) {
			addMesh(THREE, g, new THREE.BoxGeometry(0.26, 3.6, 0.26), darkWood, px, 1.8, pz);
		}
		addMesh(THREE, g, new THREE.BoxGeometry(3.8, 0.28, 3.8), midWood, 729.5, 3.65, -56.5);
		addMesh(THREE, g, new THREE.ConeGeometry(3.0, 1.35, 4), midWood, 729.5, 4.4, -56.5, 0, Math.PI / 4, 0);
		addMesh(THREE, g, new THREE.ConeGeometry(2.65, 0.45, 4), snowMat, 729.5, 4.92, -56.5, 0, Math.PI / 4, 0);
		addMesh(THREE, g, new THREE.SphereGeometry(0.22, 10, 10), goldMat, 729.5, 5.2, -56.5);

		// Great Wishing Bell wrapped in a pivot at the crossbeam so it actually SWINGS when rung!
		shrineBellHolder = new THREE.Group();
		shrineBellHolder.position.set(729.5, 3.4, -56.5);
		g.add(shrineBellHolder);
		attachGlb(THREE, shrineBellHolder, "/models/hide-seek/great-bell.glb", 0, -2.95, 0, 0, 1.05);

		// Flanking Werebeast Totem Pillars
		buildTotemPole(THREE, g, 726.3, -59.5, 0xfbbf24);
		buildTotemPole(THREE, g, 732.7, -59.5, 0x38bdf8);

		// Wishing Board (Ema Rack) in matching dark timber
		addMesh(THREE, g, new THREE.BoxGeometry(2.2, 1.6, 0.16), darkWood, 726.8, 1.25, -54.0, 0, 0.5, 0);
		const emaColors = [0xfef08a, 0xfda4af, 0x7dd3fc, 0x86efac, 0xfdba74];
		for (let i = 0; i < 10; i++) {
			const row = Math.floor(i / 5);
			const col = i % 5;
			const lx = (col - 2) * 0.36;
			const ly = 1.5 - row * 0.45;
			const ema = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.3, 0.04), new THREE.MeshBasicMaterial({ color: emaColors[i % emaColors.length] }));
			ema.position.set(726.8 + Math.cos(0.5) * lx, ly, -54.0 - Math.sin(0.5) * lx + 0.1);
			ema.rotation.y = 0.5;
			g.add(ema);
		}

		// Warm shrine lanterns & festive props
		addLanternPost(THREE, g, 733.0, -53.2, 2.3, 0xfde68a);
		addLanternPost(THREE, g, 726.2, -53.0, 2.3, 0xfde68a);
		addLanternPost(THREE, g, 733.0, -59.8, 2.3, 0xfde68a);
		attachGlb(THREE, g, "/models/hide-seek/wreath-stand.glb", 732.4, 0.08, -54.6, -Math.PI / 2, 0.95);
		attachGlb(THREE, g, "/models/hide-seek/poinsettia-pot.glb", 727.8, 0.08, -53.0, 0, 1.0);
		attachGlb(THREE, g, "/models/hide-seek/poinsettia-pot.glb", 731.2, 0.08, -53.0, 0, 1.0);
	}

	function buildPlazaArea(THREE, root) {
		const g = new THREE.Group();
		g.name = "wb_area_plaza_open";
		root.add(g);

		const cx = 748.5;
		const cz = -48.5;

		// Flush compass medallion (NO walls, NO collision obstacles!)
		addMesh(THREE, g, new THREE.CylinderGeometry(2.9, 2.9, 0.03, 24), new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.9 }), cx, 0.015, cz);
		addMesh(THREE, g, new THREE.CylinderGeometry(2.1, 2.1, 0.035, 24), new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.85 }), cx, 0.018, cz);
		addMesh(THREE, g, new THREE.RingGeometry(1.1, 1.35, 24), new THREE.MeshBasicMaterial({ color: 0xfbbf24, side: THREE.DoubleSide }), cx, 0.04, cz, -Math.PI / 2, 0, 0);

		const corners = [[745.1, -51.9], [751.9, -51.9], [745.1, -45.1], [751.9, -45.1]];
		const postMat = new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.9 });
		for (const [px, pz] of corners) {
			addMesh(THREE, g, new THREE.CylinderGeometry(0.08, 0.1, 4.6, 8), postMat, px, 2.3, pz);
			addMesh(THREE, g, new THREE.SphereGeometry(0.16, 8, 8), new THREE.MeshBasicMaterial({ color: 0xfef08a }), px, 4.68, pz);
		}
		addStringLights(THREE, g, 745.1, 4.55, -51.9, 751.9, 4.55, -45.1, 10, 0xfef08a);
		addStringLights(THREE, g, 745.1, 4.55, -45.1, 751.9, 4.55, -51.9, 10, 0xfef08a);

		for (let i = 0; i < 16; i++) {
			const sp = new THREE.Mesh(
				new THREE.SphereGeometry(0.07, 6, 6),
				new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? 0xfef08a : 0xe0f2fe, transparent: true, opacity: 0.78 })
			);
			const base = {
				x: cx + (Math.random() - 0.5) * 6.0,
				y: 2.6 + Math.random() * 2.1,
				z: cz + (Math.random() - 0.5) * 6.0,
				phase: Math.random() * Math.PI * 2
			};
			sp.position.set(base.x, base.y, base.z);
			g.add(sp);
			plazaSparkles.push({ mesh: sp, ...base });
		}
	}

	function clearBuildingBuff(silent = false) {
		if (!activeBuildingBuff) return;
		const prev = activeBuildingBuff;
		activeBuildingBuff = null;
		if (prev.heldToy) {
			try { window.spkmodSetHeldToy?.(""); } catch (_) {}
		}
		if (!silent) {
			showToast(tWb("wbToastLeaveArea"));
		}
	}

	function triggerInteractable(def) {
		const gs = getGs();
		const THREE = getThree();
		if (!gs?.scene || !gs?.playerContainer || !THREE) return;

		clearBuildingBuff(true);

		if (def.snapPos) {
			gs.playerContainer.position.x = def.snapPos.x;
			gs.playerContainer.position.z = def.snapPos.z;
			if (def.snapPos.yaw !== undefined && gs.playerContainer.rotation) {
				gs.playerContainer.rotation.y = def.snapPos.yaw;
			}
		}
		if (def.soak) {
			gs.playerContainer.position.x = 770.2;
			gs.playerContainer.position.z = -56.0;
			try { window.spkmodStopSyncedEmote?.(); } catch (_) {}
		}
		if (def.toy) {
			try { window.spkmodSetHeldToy?.(def.toy); } catch (_) {}
		}
		if (def.emote && !def.soak) {
			try { window.spkmodPlaySyncedEmote?.(def.emote); } catch (_) {}
		}
		if (def.tones) {
			try { window.spkmodPlayUiTone?.(def.tones, 0.1, 0.06); } catch (_) {}
		}
		if (def.bellGong) {
			playBellGongSound();
			shrineBellSwingAge = 0;
		}
		if (def.ringBurst && villageGroup) {
			const ring = new THREE.Mesh(
				new THREE.TorusGeometry(0.5, 0.08, 8, 28),
				new THREE.MeshBasicMaterial({ color: 0xfde047, transparent: true, opacity: 0.9 })
			);
			ring.rotation.x = Math.PI / 2;
			ring.position.set(def.x, 1.1, def.z);
			villageGroup.add(ring);
			bellRingBursts.push({ mesh: ring, age: 0 });
		}

		activeBuildingBuff = {
			areaId: def.areaId,
			heldToy: def.toy || ""
		};

		const msg = def.fortune
			? tWb(FORTUNE_KEYS[Math.floor(Math.random() * FORTUNE_KEYS.length)])
			: tWb(def.toastKey);
		showToast(msg);
	}

	function disposeVillage() {
		clearBuildingBuff(true);
		window.spkmodSuppressLocalAura = false;
		const gs = getGs();
		if (gs) updateOnsenSoakVisual(gs, false);
		isSoakingInOnsen = false;
		hidePrompt();
		shrineBellHolder = null;
		shrineBellSwingAge = -1;
		steamPuffs = [];
		smokePuffs = [];
		plazaSparkles = [];
		hearthFlames = [];
		bellRingBursts = [];
		onsenWaterMat = null;
		onsenWaterMesh = null;
		if (villageGroup) {
			try {
				villageGroup.removeFromParent();
				const disposed = new Set();
				villageGroup.traverse(o => {
					if (o.userData?.spkmodSharedGlb) return;
					if (o.geometry && !o.geometry.userData?.__spkmodPooled && !disposed.has(o.geometry)) {
						disposed.add(o.geometry);
						o.geometry.dispose();
					}
					if (o.material) {
						const mats = Array.isArray(o.material) ? o.material : [o.material];
						for (const m of mats) {
							if (!m || m.userData?.__spkmodPooled || disposed.has(m)) continue;
							disposed.add(m);
							if (m.map && !m.map.userData?.__spkmodPooled) m.map.dispose();
							m.dispose();
						}
					}
				});
			} catch (_) {}
			villageGroup = null;
			villageScene = null;
		}
	}

	function ensureBuilt() {
		const gs = getGs();
		const THREE = getThree();
		if (!gs?.scene || !THREE) return false;
		if (villageGroup && villageScene === gs.scene) return true;
		disposeVillage();
		villageGroup = new THREE.Group();
		villageGroup.name = "spkmod_werebeast_village";
		villageScene = gs.scene;
		gs.scene.add(villageGroup);

		buildOnsenArea(THREE, villageGroup);
		buildTavernArea(THREE, villageGroup);
		buildMarketArea(THREE, villageGroup);
		buildShrineArea(THREE, villageGroup);
		buildPlazaArea(THREE, villageGroup);
		return true;
	}

	function spawnAmbientPuff(THREE, list, x, y, z, colorHex, size, maxLife) {
		if (!villageGroup || list.length > 18) return;
		const m = new THREE.Mesh(
			new THREE.SphereGeometry(size, 6, 6),
			new THREE.MeshBasicMaterial({ color: colorHex, transparent: true, opacity: 0.42 })
		);
		m.position.set(x + (Math.random() - 0.5) * 1.4, y, z + (Math.random() - 0.5) * 1.4);
		villageGroup.add(m);
		list.push({ mesh: m, age: 0, maxLife });
	}

	function tick(ts) {
		animRaf = requestAnimationFrame(tick);
		if (!isInWerebeastVillage()) {
			if (villageGroup || activeBuildingBuff || window.spkmodSuppressLocalAura) disposeVillage();
			return;
		}
		if (!ensureBuilt()) return;
		const gs = getGs();
		const THREE = getThree();
		const t = ts * 0.001;

		// Animate hot spring water shimmer
		if (onsenWaterMat) {
			onsenWaterMat.emissiveIntensity = 0.45 + Math.sin(t * 2.2) * 0.14;
		}
		// Animate tavern hearth flames
		hearthFlames.forEach((f, idx) => {
			f.scale.y = 0.9 + Math.sin(t * 11 + idx * 1.7) * 0.18;
			f.scale.x = 0.94 + Math.cos(t * 9 + idx) * 0.08;
		});
		// Animate plaza sparkles
		for (const sp of plazaSparkles) {
			sp.mesh.position.y = sp.y + Math.sin(t * 1.4 + sp.phase) * 0.35;
		}
		// Animate wishing bell pendulum swing
		if (shrineBellHolder && shrineBellSwingAge >= 0) {
			shrineBellSwingAge += 0.016;
			const damp = Math.exp(-shrineBellSwingAge * 1.15);
			shrineBellHolder.rotation.z = Math.sin(shrineBellSwingAge * 9.5) * 0.38 * damp;
			if (shrineBellSwingAge > 4.2) {
				shrineBellHolder.rotation.z = 0;
				shrineBellSwingAge = -1;
			}
		}
		// Spawn periodic onsen steam & tavern chimney smoke
		if (ts - lastAmbientSpawn > 520) {
			lastAmbientSpawn = ts;
			spawnAmbientPuff(THREE, steamPuffs, 770.4, ONSEN_WATER_Y + 0.12, -56.0, 0xe0f2fe, 0.34, 2.8);
			spawnAmbientPuff(THREE, smokePuffs, 773.8, 5.7, -46.6, 0xcbd5e1, 0.28, 3.2);
		}
		for (let i = steamPuffs.length - 1; i >= 0; i--) {
			const pf = steamPuffs[i];
			pf.age += 0.016;
			pf.mesh.position.y += 0.014;
			pf.mesh.scale.addScalar(0.006);
			pf.mesh.material.opacity = Math.max(0, 0.36 * (1 - pf.age / pf.maxLife));
			if (pf.age >= pf.maxLife) {
				pf.mesh.removeFromParent();
				pf.mesh.geometry.dispose();
				pf.mesh.material.dispose();
				steamPuffs.splice(i, 1);
			}
		}
		for (let i = smokePuffs.length - 1; i >= 0; i--) {
			const pf = smokePuffs[i];
			pf.age += 0.016;
			pf.mesh.position.y += 0.018;
			pf.mesh.position.x += 0.004;
			pf.mesh.scale.addScalar(0.008);
			pf.mesh.material.opacity = Math.max(0, 0.35 * (1 - pf.age / pf.maxLife));
			if (pf.age >= pf.maxLife) {
				pf.mesh.removeFromParent();
				pf.mesh.geometry.dispose();
				pf.mesh.material.dispose();
				smokePuffs.splice(i, 1);
			}
		}
		for (let i = bellRingBursts.length - 1; i >= 0; i--) {
			const b = bellRingBursts[i];
			b.age += 0.016;
			const s = 1 + b.age * 7.5;
			b.mesh.scale.set(s, s, 1);
			b.mesh.material.opacity = Math.max(0, 0.9 * (1 - b.age / 1.1));
			if (b.age >= 1.1) {
				b.mesh.removeFromParent();
				b.mesh.geometry.dispose();
				b.mesh.material.dispose();
				bellRingBursts.splice(i, 1);
			}
		}

		const p = gs.playerContainer?.position;
		if (p) {
			resolveWallCollisions(p);

			// Suppress player auras while inside any of the 4 Werebeast areas
			window.spkmodSuppressLocalAura = isInAnyBuilding(p.x, p.z);

			// Soaking underwater & blocking emotes inside the onsen pool
			updateOnsenSoakVisual(gs, isInsideOnsenPool(p.x, p.z));

			// Clear temporary held item when leaving that specific building
			if (activeBuildingBuff && !isPointInArea(p.x, p.z, activeBuildingBuff.areaId, GRACE_MARGIN_M)) {
				clearBuildingBuff(false);
			}

			// Find nearest interactable in range (localized live!)
			const curLang = getActiveLang();
			let best = null;
			let bestD = Infinity;
			for (const def of INTERACTABLES) {
				const d = Math.hypot(p.x - def.x, p.z - def.z);
				if (d <= def.radius && d < bestD) {
					bestD = d;
					best = def;
				}
			}
			if (best) {
				const changed = activeInteractable !== best || lastLangSeen !== curLang;
				activeInteractable = best;
				lastLangSeen = curLang;
				const el = ensurePromptEl();
				if (el) {
					if (changed) el.textContent = tWb(best.promptKey);
					el.style.display = "inline-flex";
				}
			} else {
				hidePrompt();
			}
		}
	}

	window.addEventListener("keydown", (e) => {
		if (e.code !== "KeyF" || e.repeat || e.ctrlKey || e.altKey || e.metaKey) return;
		const tag = document.activeElement?.tagName;
		if (tag === "INPUT" || tag === "TEXTAREA" || document.activeElement?.isContentEditable) return;
		if (!isInWerebeastVillage() || !activeInteractable) return;
		e.preventDefault();
		triggerInteractable(activeInteractable);
	});

	if (!animRaf) animRaf = requestAnimationFrame(tick);

	return {
		isInWerebeastVillage,
		clearBuildingBuff,
		disposeVillage,
		getActiveBuff: () => activeBuildingBuff ? { areaId: activeBuildingBuff.areaId, heldToy: activeBuildingBuff.heldToy } : null
	};
})();
