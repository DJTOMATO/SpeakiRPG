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
	const BELL_COOLDOWN_MS = 5000;
	const WISH_STORAGE_KEY = "spkmod-wb-daily-wish";

	// Exact building bounds (in Zone 204 coordinates)
	// Onsen north rest alcove shifted slightly east from X:769.5 -> X:770.3 to clear vanilla west rocks
	const AREA_BOUNDS = {
		onsen: [
			{ minX: 765, maxX: 775, minZ: -60, maxZ: -52 },
			{ minX: 770.3, maxX: 775, minZ: -69, maxZ: -60 }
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

	// Per-area scenic camera views (same onBeforeRender preset pattern as Concert Hall)
	const AREA_CAMERAS = {
		onsen: {
			labelKey: "wbCamAreaOnsen",
			presets: [
				{ id: "onsen_pool", labelKey: "wbCamOnsenPool", pos: [763.6, 3.3, -52.2], lookAt: [770.8, 0.8, -56.5] },
				{ id: "onsen_alcove", labelKey: "wbCamOnsenAlcove", pos: [772.25, 2.55, -60.6], lookAt: [772.25, 0.85, -65.2] }
			]
		},
		tavern: {
			labelKey: "wbCamAreaTavern",
			presets: [
				{ id: "tavern_bar", labelKey: "wbCamTavernBar", pos: [765.9, 2.55, -43.5], lookAt: [771.6, 1.15, -43.5] },
				{ id: "tavern_chef", labelKey: "wbCamTavernChef", pos: [773.1, 2.4, -46.4], lookAt: [768.6, 1.0, -42.1] }
			]
		},
		market: {
			labelKey: "wbCamAreaMarket",
			presets: [
				{ id: "market_wide", labelKey: "wbCamMarketWide", pos: [738.6, 3.8, -38.4], lookAt: [730.8, 0.9, -44.0] },
				{ id: "market_street", labelKey: "wbCamMarketStreet", pos: [735.6, 1.95, -43.6], lookAt: [728.8, 1.0, -43.6] }
			]
		},
		shrine: {
			labelKey: "wbCamAreaShrine",
			presets: [
				{ id: "shrine_bell", labelKey: "wbCamShrineBell", pos: [729.5, 2.35, -50.4], lookAt: [729.5, 1.65, -56.8] },
				{ id: "shrine_scenic", labelKey: "wbCamShrineScenic", pos: [735.4, 3.4, -51.4], lookAt: [729.0, 1.5, -56.5] }
			]
		},
		plaza: {
			labelKey: "wbCamAreaPlaza",
			presets: [
				{ id: "plaza_wide", labelKey: "wbCamPlazaWide", pos: [748.5, 6.2, -39.2], lookAt: [748.5, 1.0, -50.5] }
			]
		}
	};

	// Expanded hot spring pool inner water bounds (lowered water + gentle soak drop so full face stays visible)
	const ONSEN_POOL_RECT = { minX: 767.2, maxX: 773.8, minZ: -59.8, maxZ: -53.2 };
	const ONSEN_WATER_Y = 0.44;
	const ONSEN_SOAK_DROP_Y = 0.18;

	// Solid AABB colliders matching every physical wall, fence, counter, stall, table, chair, bench, sign, and prop
	const SOLID_WALLS = [
		// Area 1 (Onsen): outer bamboo fences, alcove props, and pool rock rim (leaving ONLY west ladder Z:-57.0..-55.6 open!)
		{ minX: 774.65, maxX: 775.15, minZ: -69.0, maxZ: -52.0 }, // East fence
		{ minX: 770.3, maxX: 775.15, minZ: -69.1, maxZ: -68.6 },  // North alcove back fence
		{ minX: 770.2, maxX: 770.7, minZ: -69.0, maxZ: -60.2 },   // North alcove west fence (shifted east!)
		{ minX: 770.85, maxX: 772.25, minZ: -68.65, maxZ: -67.65 }, // Blanket chest against north fence
		{ minX: 772.55, maxX: 773.95, minZ: -68.65, maxZ: -67.65 }, // Winter planter against north fence
		{ minX: 771.65, maxX: 772.85, minZ: -65.1, maxZ: -63.9 }, // Alcove tea table
		// Onsen pool rock rim walls (west ladder Z:-57.0..-55.6 AND north ladder X:771.1..772.7 are passable)
		{ minX: 766.75, maxX: 771.1, minZ: -60.25, maxZ: -59.55 },  // Pool north-west rock rim
		{ minX: 772.7, maxX: 774.25, minZ: -60.25, maxZ: -59.55 },  // Pool north-east rock rim
		{ minX: 766.75, maxX: 774.25, minZ: -53.45, maxZ: -52.75 }, // Pool south rock rim
		{ minX: 773.55, maxX: 774.25, minZ: -60.25, maxZ: -52.75 }, // Pool east rock rim
		{ minX: 766.75, maxX: 767.35, minZ: -60.25, maxZ: -57.0 },  // Pool west-north rock rim
		{ minX: 766.75, maxX: 767.35, minZ: -55.6, maxZ: -52.75 },  // Pool west-south rock rim
		{ minX: 772.35, maxX: 773.45, minZ: -54.65, maxZ: -53.55 }, // Onsen SE corner Urorong prop

		// Area 2 (Tavern / Izakaya): back wall, perimeter fences, L-counter, 6 stools, hearth, sign, east kitchen line, grill
		{ minX: 774.15, maxX: 774.65, minZ: -47.7, maxZ: -39.3 }, // East timber back wall
		{ minX: 765.5, maxX: 774.5, minZ: -48.05, maxZ: -47.65 }, // North perimeter fence
		{ minX: 765.5, maxX: 774.5, minZ: -39.35, maxZ: -38.95 }, // South perimeter fence
		{ minX: 770.2, maxX: 771.32, minZ: -46.69, maxZ: -40.31 }, // Serving counter main N-S leg
		{ minX: 766.81, maxX: 770.39, minZ: -41.42, maxZ: -40.3 }, // Serving counter south E-W wing
		{ minX: 771.35, maxX: 772.1, minZ: -44.2, maxZ: -42.8 },  // Charcoal yakitori grill
		{ minX: 765.45, maxX: 766.95, minZ: -46.15, maxZ: -44.65 }, // Hearth firepit (west front edge)
		{ minX: 765.25, maxX: 765.95, minZ: -40.75, maxZ: -39.85 }, // Izakaya sign board
		{ minX: 773.05, maxX: 774.25, minZ: -47.2, maxZ: -39.5 }, // Tight east back-wall kitchen line (incl. tucked barrels)

		// Area 3 (Winter Market Corner — redesigned spacious layout, EVERYTHING solid!)
		{ minX: 726.1, maxX: 728.3, minZ: -46.9, maxZ: -44.1 },   // Hotteok stall (top-right / north-east)
		{ minX: 728.25, maxX: 729.75, minZ: -42.35, maxZ: -40.85 }, // Parasol cafe table
		{ minX: 732.0, maxX: 734.6, minZ: -41.2, maxZ: -39.2 },   // Cake stall (south-west / left edge)
		{ minX: 732.2, maxX: 734.8, minZ: -47.8, maxZ: -45.8 },   // Produce/goods stand (east edge)
		{ minX: 731.7, maxX: 732.7, minZ: -44.3, maxZ: -43.3 },   // Sparkler bucket (center)
		{ minX: 736.3, maxX: 737.7, minZ: -40.6, maxZ: -39.2 },   // Gift box stack (bottom-left corner)
		{ minX: 729.6, maxX: 730.8, minZ: -47.85, maxZ: -46.75 }, // Apple crate (east edge)
		{ minX: 735.1, maxX: 736.1, minZ: -41.0, maxZ: -40.0 },   // Market sign board
		{ minX: 726.85, maxX: 727.95, minZ: -47.85, maxZ: -46.85 }, // Log-snow (east edge)
		{ minX: 736.3, maxX: 737.3, minZ: -47.3, maxZ: -46.3 },   // Crate-winter (NE edge)

		// Area 4 (Totem Shrine / Wishing Bell — wishing board moved clear of SW belfry pillar!)
		{ minX: 725.3, maxX: 727.4, minZ: -53.35, maxZ: -52.15 }, // Wishing board (ema rack)
		{ minX: 725.8, maxX: 726.8, minZ: -60.0, maxZ: -59.0 },   // Left totem pole
		{ minX: 732.2, maxX: 733.2, minZ: -60.0, maxZ: -59.0 },   // Right totem pole
		{ minX: 728.85, maxX: 730.15, minZ: -57.15, maxZ: -55.85 }, // Bell stone pedestal
		{ minX: 727.0, maxX: 727.6, minZ: -59.0, maxZ: -58.4 },   // Spread belfry post NW
		{ minX: 731.4, maxX: 732.0, minZ: -59.0, maxZ: -58.4 },   // Spread belfry post NE
		{ minX: 727.0, maxX: 727.6, minZ: -54.6, maxZ: -54.0 },   // Spread belfry post SW
		{ minX: 731.4, maxX: 732.0, minZ: -54.6, maxZ: -54.0 }    // Spread belfry post SE
	];

	// Embedded multi-language fallbacks (syncs cleanly with translations.json)
	const WB_I18N = {
		en: {
			wbPromptOnsenPool: "♨️ Soak in Onsen [F]",
			wbPromptOnsenTea: "🍵 Grab Hot Onsen Tea [F]",
			wbPromptOnsenBench: "🪑 Sit on Bench [F]",
			wbPromptSitChair: "🪑 Sit on Chair [F]",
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
			wbToastSitChair: "Taking a cozy seat!",
			wbToastTavernCounter: "Steaming izakaya feast served! Stay cozy.",
			wbToastTavernStools: "Taking a seat at the Werebeast Izakaya!",
			wbToastTavernHearth: "Glowing hearth embers chase away the chill!",
			wbToastMarketHotteok: "Warm sweet hotteok straight off the griddle!",
			wbToastMarketCake: "Frosted winter cake — sweet & sparkly!",
			wbToastMarketGifts: "Picked up a glowing festive market toy!",
			wbToastMarketSparkler: "Lit a crackling hand sparkler!",
			wbToastShrineBell: "DONG~! Blessings echo across the village!",
			wbToastBellCooldown: "The bell is still echoing... wait {s}s.",
			wbToastWishAlready: "You already made a wish today! Come back tomorrow.",
			wbToastLeaveArea: "Left the area — temporary item faded.",
			wbFortuneGreat1: "🌟 Great Blessing! Legendary luck awaits you today!",
			wbFortuneGreat2: "🌟 Great Blessing! Golden stars align for your next raid!",
			wbFortuneGreat3: "🌟 Great Blessing! Huge smiles and sweet drops ahead!",
			wbFortuneGood1: "✨ Good Fortune! Warm tea and good friends await!",
			wbFortuneGood2: "✨ Good Fortune! The village spirits smile on you!",
			wbFortuneGood3: "✨ Good Fortune! A pleasant surprise is coming soon!",
			wbFortuneSmall1: "🍀 Small Luck! Little joys brighten your day!",
			wbFortuneSmall2: "🍀 Small Luck! A cozy walk brings peace of mind!",
			wbFortuneSmall3: "🍀 Small Luck! Share a snack and double your smile!",
			wbFortuneChilly1: "❄️ Chilly Omen! Bundle up — watch out for snowballs!",
			wbFortuneChilly2: "❄️ Chilly Omen! Hot tea is strongly recommended today!",
			wbFortuneChilly3: "❄️ Chilly Omen! Slightly sleepy luck — soak in the onsen!",
			wbCamAreaOnsen: "Onsen Cam",
			wbCamAreaTavern: "Izakaya Cam",
			wbCamAreaMarket: "Market Cam",
			wbCamAreaShrine: "Shrine Cam",
			wbCamAreaPlaza: "Plaza Cam",
			wbCamOnsenPool: "Poolside View",
			wbCamOnsenAlcove: "Tea Alcove View",
			wbCamTavernBar: "Entrance Bar View",
			wbCamTavernChef: "Chef Corner View",
			wbCamMarketWide: "Bazaar Overview",
			wbCamMarketStreet: "Street Level View",
			wbCamShrineBell: "Belfry Front View",
			wbCamShrineScenic: "Shrine Scenic View",
			wbCamPlazaWide: "Plaza Panorama",
			wbCamExit: "✖ Exit Cam",
			wbCamSwitchHint: "Switch Camera Angle"
		},
		ko: {
			wbPromptOnsenPool: "♨️ 온천에 몸 담그기 [F]",
			wbPromptOnsenTea: "🍵 따뜻한 온천차 받기 [F]",
			wbPromptOnsenBench: "🪑 벤치에 앉기 [F]",
			wbPromptSitChair: "🪑 의자에 앉기 [F]",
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
			wbToastSitChair: "편하게 자리에 앉았습니다!",
			wbToastTavernCounter: "김이 모락모락 나는 이자카야 한 상!",
			wbToastTavernStools: "수인 이자카야 바에 앉았습니다!",
			wbToastTavernHearth: "따뜻한 화롯불이 추위를 녹여줍니다!",
			wbToastMarketHotteok: "갓 구운 달콤한 호떡을 들었습니다!",
			wbToastMarketCake: "달콤한 겨울 딸기 케이크!",
			wbToastMarketGifts: "반짝이는 축제 장난감을 받았습니다!",
			wbToastMarketSparkler: "타닥타닥 타오르는 손 불꽃놀이!",
			wbToastShrineBell: "댕~! 마을에 축복의 종소리가 울립니다!",
			wbToastBellCooldown: "종소리가 아직 울리고 있어요... {s}초 후 다시 시도하세요.",
			wbToastWishAlready: "오늘은 이미 소원을 빌었어요! 내일 다시 와주세요.",
			wbToastLeaveArea: "구역을 벗어나 임시 아이템이 사라졌습니다.",
			wbFortuneGreat1: "🌟 대길! 오늘은 전설적인 행운이 찾아옵니다!",
			wbFortuneGreat2: "🌟 대길! 다음 레이드 드롭에 황금빛 행운이!",
			wbFortuneGreat3: "🌟 대길! 웃음과 달콤한 보상이 가득한 하루!",
			wbFortuneGood1: "✨ 길! 따뜻한 차와 좋은 친구가 함께합니다!",
			wbFortuneGood2: "✨ 길! 수인 마을 정령들이 미소 짓고 있어요!",
			wbFortuneGood3: "✨ 길! 곧 기분 좋은 깜짝 선물이 올 거예요!",
			wbFortuneSmall1: "🍀 소길! 소소한 행복이 하루를 밝혀줍니다!",
			wbFortuneSmall2: "🍀 소길! 포근한 산책이 마음의 평화를 줍니다!",
			wbFortuneSmall3: "🍀 소길! 간식을 나누면 기쁨이 두 배!",
			wbFortuneChilly1: "❄️ 흉(추움)! 따뜻하게 입으세요 — 눈덩이 조심!",
			wbFortuneChilly2: "❄️ 흉(추움)! 오늘은 따뜻한 차가 필수입니다!",
			wbFortuneChilly3: "❄️ 흉(추움)! 조금 나른한 하루 — 온천에 다녀오세요!",
			wbCamAreaOnsen: "온천 카메라",
			wbCamAreaTavern: "이자카야 카메라",
			wbCamAreaMarket: "시장 카메라",
			wbCamAreaShrine: "신사 카메라",
			wbCamAreaPlaza: "광장 카메라",
			wbCamOnsenPool: "노천탕 전경",
			wbCamOnsenAlcove: "찻자리 뷰",
			wbCamTavernBar: "입구 바 뷰",
			wbCamTavernChef: "주방 코너 뷰",
			wbCamMarketWide: "시장 전체 뷰",
			wbCamMarketStreet: "거리 시점 뷰",
			wbCamShrineBell: "종각 정면 뷰",
			wbCamShrineScenic: "신사 대각선 뷰",
			wbCamPlazaWide: "광장 파노라마",
			wbCamExit: "✖ 카메라 종료",
			wbCamSwitchHint: "카메라 각도 전환"
		},
		ja: {
			wbPromptOnsenPool: "♨️ 温泉に浸かる [F]",
			wbPromptOnsenTea: "🍵 温かい温泉茶をもらう [F]",
			wbPromptOnsenBench: "🪑 ベンチに座る [F]",
			wbPromptSitChair: "🪑 椅子に座る [F]",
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
			wbToastSitChair: "ゆっくり腰掛けました！",
			wbToastTavernCounter: "湯気たっぷりの居酒屋料理をどうぞ！",
			wbToastTavernStools: "獣人居酒屋のカウンターに座りました！",
			wbToastTavernHearth: "囲炉裏の暖かさで寒さも吹き飛びます！",
			wbToastMarketHotteok: "焼きたてアツアツのホットク！",
			wbToastMarketCake: "甘くてかわいい冬のショートケーキ！",
			wbToastMarketGifts: "光るお祭りトイをもらいました！",
			wbToastMarketSparkler: "パチパチ弾ける線香花火に火がつきました！",
			wbToastShrineBell: "ゴーン〜！村中に祝福の鐘が響きます！",
			wbToastBellCooldown: "鐘の余韻が残っています…あと{s}秒待ってね。",
			wbToastWishAlready: "今日の願い事はもう済みました！また明日来てね。",
			wbToastLeaveArea: "エリアを離れたため、一時アイテムが消えました。",
			wbFortuneGreat1: "🌟 大吉！今日は伝説級の幸運が訪れます！",
			wbFortuneGreat2: "🌟 大吉！次のレイドドロップに輝かしい幸運が！",
			wbFortuneGreat3: "🌟 大吉！笑顔と素敵なご褒美がいっぱいの一日！",
			wbFortuneGood1: "✨ 吉！温かいお茶と良い仲間に恵まれます！",
			wbFortuneGood2: "✨ 吉！獣人村の精霊が微笑んでいます！",
			wbFortuneGood3: "✨ 吉！もうすぐ嬉しいサプライズが来るかも！",
			wbFortuneSmall1: "🍀 小吉！小さな幸せが今日を明るくします！",
			wbFortuneSmall2: "🍀 小吉！のんびり散歩すると心が整います！",
			wbFortuneSmall3: "🍀 小吉！おやつを分け合うと笑顔が二倍！",
			wbFortuneChilly1: "❄️ ちょい寒運！暖かくしてね — 雪玉に注意！",
			wbFortuneChilly2: "❄️ ちょい寒運！今日は温かいお茶がおすすめ！",
			wbFortuneChilly3: "❄️ ちょい寒運！少し眠い日 — 温泉で温まろう！",
			wbCamAreaOnsen: "温泉カメラ",
			wbCamAreaTavern: "居酒屋カメラ",
			wbCamAreaMarket: "市場カメラ",
			wbCamAreaShrine: "神社カメラ",
			wbCamAreaPlaza: "広場カメラ",
			wbCamOnsenPool: "露天風呂ビュー",
			wbCamOnsenAlcove: "お茶処ビュー",
			wbCamTavernBar: "入口バービュー",
			wbCamTavernChef: "厨房コーナービュー",
			wbCamMarketWide: "市場パノラマ",
			wbCamMarketStreet: "通り目線ビュー",
			wbCamShrineBell: "鐘楼正面ビュー",
			wbCamShrineScenic: "神社斜めビュー",
			wbCamPlazaWide: "広場パノラマ",
			wbCamExit: "✖ カメラ終了",
			wbCamSwitchHint: "カメラアングル切替"
		},
		"zh-TW": {
			wbPromptOnsenPool: "♨️ 泡溫泉 [F]",
			wbPromptOnsenTea: "🍵 拿熱溫泉茶 [F]",
			wbPromptOnsenBench: "🪑 坐長椅 [F]",
			wbPromptSitChair: "🪑 坐椅子 [F]",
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
			wbToastSitChair: "找個位子放鬆坐下吧！",
			wbToastTavernCounter: "熱騰騰的居酒屋大餐上桌了！",
			wbToastTavernStools: "坐在獸人居酒屋的吧台！",
			wbToastTavernHearth: "暖呼呼的爐火驅散了寒意！",
			wbToastMarketHotteok: "拿到剛煎好的甜甜糖餅！",
			wbToastMarketCake: "可愛又香甜的冬季草莓蛋糕！",
			wbToastMarketGifts: "拿到發光的節慶玩具！",
			wbToastMarketSparkler: "點燃了劈啪作響的仙女棒！",
			wbToastShrineBell: "噹～！祝福的鐘聲迴盪在村莊！",
			wbToastBellCooldown: "鐘聲還在迴盪……請再等 {s} 秒。",
			wbToastWishAlready: "你今天已經許過願了！明天再來吧。",
			wbToastLeaveArea: "離開區域，臨時道具已消失。",
			wbFortuneGreat1: "🌟 大吉！今天將有傳說級的好運！",
			wbFortuneGreat2: "🌟 大吉！下次團隊掉落星光閃耀！",
			wbFortuneGreat3: "🌟 大吉！滿滿的笑容與好運等著你！",
			wbFortuneGood1: "✨ 吉！暖茶與好友正伴隨在你身邊！",
			wbFortuneGood2: "✨ 吉！村莊精靈正在對你微笑！",
			wbFortuneGood3: "✨ 吉！很快就會有開心的驚喜！",
			wbFortuneSmall1: "🍀 小吉！小小的幸福點亮你的一天！",
			wbFortuneSmall2: "🍀 小吉！悠閒散步讓心情更平靜！",
			wbFortuneSmall3: "🍀 小吉！分享點心讓笑容加倍！",
			wbFortuneChilly1: "❄️ 微寒運！多穿點衣服，小心雪球！",
			wbFortuneChilly2: "❄️ 微寒運！今天非常推薦喝杯熱茶！",
			wbFortuneChilly3: "❄️ 微寒運！有點想睡的一天，快去泡溫泉吧！",
			wbCamAreaOnsen: "溫泉視角",
			wbCamAreaTavern: "居酒屋視角",
			wbCamAreaMarket: "市集視角",
			wbCamAreaShrine: "神社視角",
			wbCamAreaPlaza: "廣場視角",
			wbCamOnsenPool: "池畔全景",
			wbCamOnsenAlcove: "茶座視角",
			wbCamTavernBar: "入口吧台視角",
			wbCamTavernChef: "廚房轉角視角",
			wbCamMarketWide: "市集俯瞰",
			wbCamMarketStreet: "街道視角",
			wbCamShrineBell: "鐘樓正面",
			wbCamShrineScenic: "神社斜角",
			wbCamPlazaWide: "廣場全景",
			wbCamExit: "✖ 退出視角",
			wbCamSwitchHint: "切換攝影機角度"
		},
		"zh-CN": {
			wbPromptOnsenPool: "♨️ 泡温泉 [F]",
			wbPromptOnsenTea: "🍵 拿热温泉茶 [F]",
			wbPromptOnsenBench: "🪑 坐长椅 [F]",
			wbPromptSitChair: "🪑 坐椅子 [F]",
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
			wbToastSitChair: "找个位子放松坐下吧！",
			wbToastTavernCounter: "热腾腾的居酒屋大餐上桌了！",
			wbToastTavernStools: "坐在兽人居酒屋的吧台！",
			wbToastTavernHearth: "暖呼呼的炉火驱散了寒意！",
			wbToastMarketHotteok: "拿到刚煎好的甜甜糖饼！",
			wbToastMarketCake: "可爱又香甜的冬季草莓蛋糕！",
			wbToastMarketGifts: "拿到发光的节庆玩具！",
			wbToastMarketSparkler: "点燃了噼啪作响的仙女棒！",
			wbToastShrineBell: "当～！祝福的钟声回荡在村庄！",
			wbToastBellCooldown: "钟声还在回荡……请再等 {s} 秒。",
			wbToastWishAlready: "你今天已经许过愿了！明天再来吧。",
			wbToastLeaveArea: "离开区域，临时道具已消失。",
			wbFortuneGreat1: "🌟 大吉！今天将有传说级的好运！",
			wbFortuneGreat2: "🌟 大吉！下次团队掉落星光闪耀！",
			wbFortuneGreat3: "🌟 大吉！满满的笑容与好运等着你！",
			wbFortuneGood1: "✨ 吉！暖茶与好友正伴随在你身边！",
			wbFortuneGood2: "✨ 吉！村庄精灵正在对你微笑！",
			wbFortuneGood3: "✨ 吉！很快就会有开心的惊喜！",
			wbFortuneSmall1: "🍀 小吉！小小的幸福点亮你的一天！",
			wbFortuneSmall2: "🍀 小吉！悠闲散步让心情更平静！",
			wbFortuneSmall3: "🍀 小吉！分享点心让笑容加倍！",
			wbFortuneChilly1: "❄️ 微寒运！多穿点衣服，小心雪球！",
			wbFortuneChilly2: "❄️ 微寒运！今天非常推荐喝杯热茶！",
			wbFortuneChilly3: "❄️ 微寒运！有点想睡的一天，快去泡温泉吧！",
			wbCamAreaOnsen: "温泉视角",
			wbCamAreaTavern: "居酒屋视角",
			wbCamAreaMarket: "集市视角",
			wbCamAreaShrine: "神社视角",
			wbCamAreaPlaza: "广场视角",
			wbCamOnsenPool: "池畔全景",
			wbCamOnsenAlcove: "茶座视角",
			wbCamTavernBar: "入口吧台视角",
			wbCamTavernChef: "厨房转角视角",
			wbCamMarketWide: "集市俯瞰",
			wbCamMarketStreet: "街道视角",
			wbCamShrineBell: "钟楼正面",
			wbCamShrineScenic: "神社斜角",
			wbCamPlazaWide: "广场全景",
			wbCamExit: "✖ 退出视角",
			wbCamSwitchHint: "切换摄像机角度"
		},
		"es-419": {
			wbPromptOnsenPool: "♨️ Entrar al onsen [F]",
			wbPromptOnsenTea: "🍵 Tomar té caliente [F]",
			wbPromptOnsenBench: "🪑 Sentarse en el banco [F]",
			wbPromptSitChair: "🪑 Sentarse en la silla [F]",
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
			wbToastSitChair: "¡Tomando un asiento cómodo!",
			wbToastTavernCounter: "¡Banquete caliente del izakaya servido!",
			wbToastTavernStools: "¡Descansando en la barra del izakaya!",
			wbToastTavernHearth: "¡El fuego ahuyenta el frío!",
			wbToastMarketHotteok: "¡Hotteok dulce recién hecho!",
			wbToastMarketCake: "¡Pastelito de fresa invernal!",
			wbToastMarketGifts: "¡Tomaste un juguete festivo brillante!",
			wbToastMarketSparkler: "¡Encendiste una bengala chispeante!",
			wbToastShrineBell: "¡DONG~! Bendiciones resuenan en la aldea!",
			wbToastBellCooldown: "La campana aún resuena... espera {s}s.",
			wbToastWishAlready: "¡Ya pediste un deseo hoy! Vuelve mañana.",
			wbToastLeaveArea: "Saliste del área — el objeto temporal desapareció.",
			wbFortuneGreat1: "🌟 ¡Gran Bendición! ¡Suerte legendaria te espera hoy!",
			wbFortuneGreat2: "🌟 ¡Gran Bendición! ¡Estrellas doradas para tu próximo raid!",
			wbFortuneGreat3: "🌟 ¡Gran Bendición! ¡Grandes sonrisas y botín dulce!",
			wbFortuneGood1: "✨ ¡Buena Fortuna! ¡Té caliente y buenos amigos!",
			wbFortuneGood2: "✨ ¡Buena Fortuna! ¡Los espíritus te sonríen!",
			wbFortuneGood3: "✨ ¡Buena Fortuna! ¡Una linda sorpresa se acerca!",
			wbFortuneSmall1: "🍀 ¡Pequeña Suerte! ¡Pequeñas alegrías iluminan tu día!",
			wbFortuneSmall2: "🍀 ¡Pequeña Suerte! ¡Un paseo tranquilo trae paz!",
			wbFortuneSmall3: "🍀 ¡Pequeña Suerte! ¡Comparte un dulce y duplica tu sonrisa!",
			wbFortuneChilly1: "❄️ ¡Presagio Frío! ¡Abrígate bien — cuidado con las bolas de nieve!",
			wbFortuneChilly2: "❄️ ¡Presagio Frío! ¡Hoy se recomienda té bien caliente!",
			wbFortuneChilly3: "❄️ ¡Presagio Frío! ¡Día con sueño — relájate en el onsen!",
			wbCamAreaOnsen: "Cám. Onsen",
			wbCamAreaTavern: "Cám. Izakaya",
			wbCamAreaMarket: "Cám. Mercado",
			wbCamAreaShrine: "Cám. Santuario",
			wbCamAreaPlaza: "Cám. Plaza",
			wbCamOnsenPool: "Vista del Onsen",
			wbCamOnsenAlcove: "Vista de la Mesa de Té",
			wbCamTavernBar: "Vista desde la Entrada",
			wbCamTavernChef: "Vista del Chef",
			wbCamMarketWide: "Panorámica del Mercado",
			wbCamMarketStreet: "Vista de la Calle",
			wbCamShrineBell: "Vista Frontal de la Campana",
			wbCamShrineScenic: "Vista Diagonal del Santuario",
			wbCamPlazaWide: "Panorámica de la Plaza",
			wbCamExit: "✖ Salir de Cámara",
			wbCamSwitchHint: "Cambiar ángulo de cámara"
		}
	};

	const FORTUNE_TIERS = [
		{ tier: "great", weight: 2, keys: ["wbFortuneGreat1", "wbFortuneGreat2", "wbFortuneGreat3"] },
		{ tier: "good", weight: 4, keys: ["wbFortuneGood1", "wbFortuneGood2", "wbFortuneGood3"] },
		{ tier: "small", weight: 4, keys: ["wbFortuneSmall1", "wbFortuneSmall2", "wbFortuneSmall3"] },
		{ tier: "chilly", weight: 2, keys: ["wbFortuneChilly1", "wbFortuneChilly2", "wbFortuneChilly3"] }
	];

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

	function tWb(key, vars = null) {
		const lang = getActiveLang();
		const fb = (WB_I18N[lang] && WB_I18N[lang][key]) || WB_I18N.en[key] || key;
		let str = fb;
		try {
			if (typeof tCustom === "function") {
				const res = tCustom(key, fb);
				if (res && res !== key) str = res;
			}
		} catch (_) {}
		if (vars) {
			for (const [k, v] of Object.entries(vars)) str = str.replace(new RegExp(`\\{${k}\\}`, "g"), String(v));
		}
		return str;
	}

	// Tight interaction radii so players must stand RIGHT NEXT to each object!
	const INTERACTABLES = [
		// Area 1: Onsen
		{
			id: "onsen_pool",
			areaId: "onsen",
			x: 770.5, y: 0, z: -56.5, radius: 2.35,
			promptKey: "wbPromptOnsenPool",
			toastKey: "wbToastOnsenPool",
			toy: "", tones: [392, 494, 587], soak: true
		},
		{
			id: "onsen_tea",
			areaId: "onsen",
			x: 772.25, y: 0, z: -64.5, radius: 1.55,
			promptKey: "wbPromptOnsenTea",
			toastKey: "wbToastOnsenTea",
			toy: "tea_cup", tones: [523, 659, 784]
		},
		{
			id: "onsen_chair_l",
			areaId: "onsen",
			x: 771.45, y: 0, z: -64.5, radius: 1.25,
			promptKey: "wbPromptSitChair",
			toastKey: "wbToastSitChair",
			toy: "", tones: [440, 554], emote: "sit",
			snapPos: { x: 771.45, z: -64.5, yaw: Math.PI / 2, seatY: 0.44 }
		},
		{
			id: "onsen_chair_r",
			areaId: "onsen",
			x: 773.05, y: 0, z: -64.5, radius: 1.25,
			promptKey: "wbPromptSitChair",
			toastKey: "wbToastSitChair",
			toy: "", tones: [440, 554], emote: "sit",
			snapPos: { x: 773.05, z: -64.5, yaw: -Math.PI / 2, seatY: 0.44 }
		},
		// Area 2: Tavern / Izakaya (L-shaped bar with 6 sittable stools)
		{
			id: "tavern_counter",
			areaId: "tavern",
			x: 769.95, y: 0, z: -41.5, radius: 1.4,
			promptKey: "wbPromptTavernCounter",
			toastKey: "wbToastTavernCounter",
			toy: "boba", tones: [587, 740, 880]
		},
		{
			id: "tavern_stool_1",
			areaId: "tavern",
			x: 769.45, y: 0, z: -46.1, radius: 1.15,
			promptKey: "wbPromptTavernStools",
			toastKey: "wbToastTavernStools",
			toy: "", tones: [440, 554], emote: "sit",
			snapPos: { x: 769.45, z: -46.1, yaw: Math.PI / 2, seatY: 0.44 }
		},
		{
			id: "tavern_stool_2",
			areaId: "tavern",
			x: 769.45, y: 0, z: -44.95, radius: 1.15,
			promptKey: "wbPromptTavernStools",
			toastKey: "wbToastTavernStools",
			toy: "", tones: [440, 554], emote: "sit",
			snapPos: { x: 769.45, z: -44.95, yaw: Math.PI / 2, seatY: 0.44 }
		},
		{
			id: "tavern_stool_3",
			areaId: "tavern",
			x: 769.45, y: 0, z: -43.8, radius: 1.15,
			promptKey: "wbPromptTavernStools",
			toastKey: "wbToastTavernStools",
			toy: "", tones: [440, 554], emote: "sit",
			snapPos: { x: 769.45, z: -43.8, yaw: Math.PI / 2, seatY: 0.44 }
		},
		{
			id: "tavern_stool_4",
			areaId: "tavern",
			x: 769.45, y: 0, z: -42.65, radius: 1.15,
			promptKey: "wbPromptTavernStools",
			toastKey: "wbToastTavernStools",
			toy: "", tones: [440, 554], emote: "sit",
			snapPos: { x: 769.45, z: -42.65, yaw: Math.PI / 2, seatY: 0.44 }
		},
		{
			id: "tavern_stool_5",
			areaId: "tavern",
			x: 768.25, y: 0, z: -41.95, radius: 1.15,
			promptKey: "wbPromptTavernStools",
			toastKey: "wbToastTavernStools",
			toy: "", tones: [440, 554], emote: "sit",
			snapPos: { x: 768.25, z: -41.95, yaw: 0, seatY: 0.44 }
		},
		{
			id: "tavern_stool_6",
			areaId: "tavern",
			x: 767.05, y: 0, z: -41.95, radius: 1.15,
			promptKey: "wbPromptTavernStools",
			toastKey: "wbToastTavernStools",
			toy: "", tones: [440, 554], emote: "sit",
			snapPos: { x: 767.05, z: -41.95, yaw: 0, seatY: 0.44 }
		},
		{
			id: "tavern_hearth",
			areaId: "tavern",
			x: 766.2, y: 0, z: -45.4, radius: 1.55,
			promptKey: "wbPromptTavernHearth",
			toastKey: "wbToastTavernHearth",
			toy: "", tones: [330, 440, 523]
		},
		// Area 3: Winter Market Corner (redesigned spacious layout!)
		{
			id: "market_hotteok",
			areaId: "market",
			x: 728.65, y: 0, z: -45.5, radius: 1.45,
			promptKey: "wbPromptMarketHotteok",
			toastKey: "wbToastMarketHotteok",
			toy: "hotteok", tones: [523, 659]
		},
		{
			id: "market_chair_l",
			areaId: "market",
			x: 727.7, y: 0, z: -41.6, radius: 1.25,
			promptKey: "wbPromptSitChair",
			toastKey: "wbToastSitChair",
			toy: "", tones: [440, 554], emote: "sit",
			snapPos: { x: 727.7, z: -41.6, yaw: Math.PI / 2, seatY: 0.36 }
		},
		{
			id: "market_chair_r",
			areaId: "market",
			x: 730.3, y: 0, z: -41.6, radius: 1.25,
			promptKey: "wbPromptSitChair",
			toastKey: "wbToastSitChair",
			toy: "", tones: [440, 554], emote: "sit",
			snapPos: { x: 730.3, z: -41.6, yaw: -Math.PI / 2, seatY: 0.36 }
		},
		{
			id: "market_cake",
			areaId: "market",
			x: 733.3, y: 0, z: -41.65, radius: 1.45,
			promptKey: "wbPromptMarketCake",
			toastKey: "wbToastMarketCake",
			toy: "winter_cake", tones: [659, 784, 988]
		},
		{
			id: "market_gifts",
			areaId: "market",
			x: 736.0, y: 0, z: -40.6, radius: 1.45,
			promptKey: "wbPromptMarketGifts",
			toastKey: "wbToastMarketGifts",
			toy: "glowstick", tones: [587, 784, 1046]
		},
		{
			id: "market_sparkler",
			areaId: "market",
			x: 732.2, y: 0, z: -43.8, radius: 1.55,
			promptKey: "wbPromptMarketSparkler",
			toastKey: "wbToastMarketSparkler",
			toy: "sparkler", tones: [784, 988, 1318]
		},
		// Area 4: Werebeast Totem Shrine / Wishing Bell
		{
			id: "shrine_bell",
			areaId: "shrine",
			x: 729.5, y: 0, z: -56.5, radius: 1.85,
			promptKey: "wbPromptShrineBell",
			toastKey: "wbToastShrineBell",
			toy: "", ringBurst: true, bellGong: true
		},
		{
			id: "shrine_wishing_board",
			areaId: "shrine",
			x: 726.6, y: 0, z: -52.5, radius: 1.55,
			promptKey: "wbPromptShrineWish",
			toastKey: "", toy: "", dailyWish: true
		}
	];

	let villageGroup = null;
	let villageScene = null;
	let animRaf = 0;
	let promptEl = null;
	let activeInteractable = null;
	let activeBuildingBuff = null; // { areaId, heldToy }

	let isSoakingInOnsen = false;
	const soakedVisualBaseY = new WeakMap();
	let activeSeat = null; // { x, z, seatY, yaw }
	const seatedVisualBaseY = new WeakMap();

	let shrineBellHolder = null;
	let shrineBellSwingAge = -1;
	let lastBellRingAt = 0;

	let onsenWaterMat = null;
	let steamPuffs = [];
	let smokePuffs = [];
	let plazaSparkles = [];
	let hearthFlames = [];
	let bellRingBursts = [];
	let lastAmbientSpawn = 0;
	let lastLangSeen = "";

	// Per-area scenic camera state
	let camActiveArea = null;
	let camPresetIdx = 0;
	let camHookedScene = null;
	let camCurrPos = null;
	let camCurrLook = null;
	let camBarEl = null;
	let camMainBtn = null;
	let camExitBtn = null;
	let lastCamUiSig = "";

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

	function getPlayerAreaId(x, z, margin = 0.6) {
		for (const areaId of ["onsen", "tavern", "market", "shrine", "plaza"]) {
			if (isPointInArea(x, z, areaId, margin)) return areaId;
		}
		return null;
	}

	function ensureVillageCamHook() {
		const gs = getGs();
		const sc = gs?.scene;
		if (!sc || camHookedScene === sc) return;
		camHookedScene = sc;
		const prev = sc.onBeforeRender;
		sc.onBeforeRender = function (...args) {
			if (typeof prev === "function") prev.apply(this, args);
			if (!camActiveArea || !gs.camera || window.spkmodFreecamActive) return;
			const cfg = AREA_CAMERAS[camActiveArea];
			const preset = cfg?.presets?.[camPresetIdx];
			if (!preset) return;
			try {
				const THREE = getThree();
				if (THREE && typeof THREE.Vector3 === "function") {
					if (!camCurrPos) camCurrPos = new THREE.Vector3(preset.pos[0], preset.pos[1], preset.pos[2]);
					if (!camCurrLook) camCurrLook = new THREE.Vector3(preset.lookAt[0], preset.lookAt[1], preset.lookAt[2]);
					camCurrPos.x += (preset.pos[0] - camCurrPos.x) * 0.16;
					camCurrPos.y += (preset.pos[1] - camCurrPos.y) * 0.16;
					camCurrPos.z += (preset.pos[2] - camCurrPos.z) * 0.16;
					camCurrLook.x += (preset.lookAt[0] - camCurrLook.x) * 0.16;
					camCurrLook.y += (preset.lookAt[1] - camCurrLook.y) * 0.16;
					camCurrLook.z += (preset.lookAt[2] - camCurrLook.z) * 0.16;
					gs.camera.position.copy(camCurrPos);
					gs.camera.lookAt(camCurrLook);
				} else {
					gs.camera.position.set(preset.pos[0], preset.pos[1], preset.pos[2]);
					gs.camera.lookAt(preset.lookAt[0], preset.lookAt[1], preset.lookAt[2]);
				}
				gs.camera.updateMatrixWorld(true);
			} catch (_) {}
		};
	}

	function setVillageCam(areaId, presetIdx = 0) {
		if (!areaId || !AREA_CAMERAS[areaId]) {
			camActiveArea = null;
			camPresetIdx = 0;
			camCurrPos = null;
			camCurrLook = null;
			lastCamUiSig = "";
			return null;
		}
		const presets = AREA_CAMERAS[areaId].presets;
		const safeIdx = ((Number(presetIdx) || 0) % presets.length + presets.length) % presets.length;
		const wasOff = !camActiveArea;
		camActiveArea = areaId;
		camPresetIdx = safeIdx;
		const preset = presets[safeIdx];
		const THREE = getThree();
		if (wasOff && THREE && typeof THREE.Vector3 === "function") {
			camCurrPos = new THREE.Vector3(preset.pos[0], preset.pos[1], preset.pos[2]);
			camCurrLook = new THREE.Vector3(preset.lookAt[0], preset.lookAt[1], preset.lookAt[2]);
		}
		ensureVillageCamHook();
		lastCamUiSig = "";
		return { areaId: camActiveArea, presetIdx: camPresetIdx };
	}

	function ensureCamBarEl() {
		if (camBarEl && camBarEl.isConnected) return camBarEl;
		if (!document.body) return null;
		camBarEl = document.createElement("div");
		camBarEl.id = "spkmod-wb-cam-bar";
		camBarEl.style.cssText = "display:none;position:fixed;bottom:124px;right:14px;z-index:2147483635;align-items:center;gap:6px;";

		camMainBtn = document.createElement("button");
		camMainBtn.type = "button";
		camMainBtn.style.cssText = "padding:5px 11px;border-radius:999px;background:rgba(18,22,34,0.92);border:1.5px solid #fbbf24;color:#fef3c7;font-size:11px;font-weight:800;cursor:pointer;box-shadow:0 4px 14px rgba(0,0,0,0.6);white-space:nowrap;";
		camMainBtn.onclick = (e) => {
			e.stopPropagation();
			const gs = getGs();
			const p = gs?.playerContainer?.position;
			if (!p) return;
			if (!camActiveArea) {
				const area = getPlayerAreaId(p.x, p.z, 0.8);
				if (area) setVillageCam(area, 0);
				return;
			}
			const cfg = AREA_CAMERAS[camActiveArea];
			if (!cfg || cfg.presets.length <= 1) {
				setVillageCam(null);
			} else {
				setVillageCam(camActiveArea, (camPresetIdx + 1) % cfg.presets.length);
			}
		};

		camExitBtn = document.createElement("button");
		camExitBtn.type = "button";
		camExitBtn.style.cssText = "display:none;padding:5px 10px;border-radius:999px;background:rgba(127,29,29,0.94);border:1.5px solid #f87171;color:#fee2e2;font-size:11px;font-weight:800;cursor:pointer;box-shadow:0 4px 14px rgba(0,0,0,0.6);white-space:nowrap;";
		camExitBtn.onclick = (e) => {
			e.stopPropagation();
			setVillageCam(null);
		};

		camBarEl.appendChild(camMainBtn);
		camBarEl.appendChild(camExitBtn);
		document.body.appendChild(camBarEl);
		return camBarEl;
	}

	function updateCamUi(p, curLang) {
		if (camActiveArea && p && !isPointInArea(p.x, p.z, camActiveArea, GRACE_MARGIN_M + 2.5)) {
			setVillageCam(null);
		}
		if (!p || document.body?.classList?.contains("spkmod-ui-hidden")) {
			if (camBarEl) camBarEl.style.display = "none";
			return;
		}
		const curArea = camActiveArea || getPlayerAreaId(p.x, p.z, 0.8);
		if (!curArea || !AREA_CAMERAS[curArea]) {
			if (camBarEl) camBarEl.style.display = "none";
			return;
		}
		const bar = ensureCamBarEl();
		if (!bar) return;
		bar.style.display = "inline-flex";
		const sig = `${curArea}|${camActiveArea || ""}|${camPresetIdx}|${curLang}`;
		if (sig === lastCamUiSig) return;
		lastCamUiSig = sig;
		const cfg = AREA_CAMERAS[curArea];
		if (camActiveArea) {
			const preset = cfg.presets[camPresetIdx];
			const countTxt = cfg.presets.length > 1 ? ` (${camPresetIdx + 1}/${cfg.presets.length})` : "";
			camMainBtn.textContent = `🎥 ${tWb(preset.labelKey)}${countTxt}`;
			camMainBtn.title = tWb("wbCamSwitchHint");
			camMainBtn.style.background = "rgba(146,64,14,0.95)";
			camExitBtn.textContent = tWb("wbCamExit");
			camExitBtn.style.display = "inline-flex";
		} else {
			camMainBtn.textContent = `🎥 ${tWb(cfg.labelKey)}`;
			camMainBtn.title = tWb(cfg.labelKey);
			camMainBtn.style.background = "rgba(18,22,34,0.92)";
			camExitBtn.style.display = "none";
		}
	}

	function isInsideOnsenPool(x, z) {
		return x >= ONSEN_POOL_RECT.minX && x <= ONSEN_POOL_RECT.maxX
			&& z >= ONSEN_POOL_RECT.minZ && z <= ONSEN_POOL_RECT.maxZ;
	}

	function resolveWallCollisions(pos, playerRadius = 0.42) {
		if (!pos) return;
		const seatedNearby = activeSeat && Math.hypot(pos.x - activeSeat.x, pos.z - activeSeat.z) <= 0.35;
		for (const w of SOLID_WALLS) {
			if (seatedNearby
				&& activeSeat.x >= w.minX - 0.15 && activeSeat.x <= w.maxX + 0.15
				&& activeSeat.z >= w.minZ - 0.15 && activeSeat.z <= w.maxZ + 0.15) {
				continue;
			}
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

	function updateSeatVisual(gs, pos) {
		const visual = getLocalVisual(gs);
		if (!visual) return;
		if (activeSeat && pos) {
			if (Math.hypot(pos.x - activeSeat.x, pos.z - activeSeat.z) > 0.28 || isInsideOnsenPool(pos.x, pos.z)) {
				activeSeat = null;
			}
		}
		if (activeSeat) {
			if (!seatedVisualBaseY.has(visual)) seatedVisualBaseY.set(visual, visual.position.y);
			const baseY = seatedVisualBaseY.get(visual);
			const targetY = baseY + activeSeat.seatY;
			visual.position.y += (targetY - visual.position.y) * 0.3;
		} else if (seatedVisualBaseY.has(visual)) {
			const baseY = seatedVisualBaseY.get(visual);
			visual.position.y += (baseY - visual.position.y) * 0.3;
			if (Math.abs(visual.position.y - baseY) < 0.01) {
				visual.position.y = baseY;
				seatedVisualBaseY.delete(visual);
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

	function getAudioCtx() {
		const AudioCtx = window.AudioContext || window.webkitAudioContext;
		if (!AudioCtx) return null;
		const ctx = getAudioCtx._ctx || (getAudioCtx._ctx = new AudioCtx());
		if (ctx.state === "suspended") ctx.resume().catch(() => {});
		return ctx;
	}

	function playBellGongSound() {
		try {
			const ctx = getAudioCtx();
			if (!ctx) return;
			const now = ctx.currentTime;
			const master = ctx.createGain();
			master.gain.setValueAtTime(0.001, now);
			master.gain.exponentialRampToValueAtTime(0.32, now + 0.015);
			master.gain.exponentialRampToValueAtTime(0.0008, now + 2.8);
			master.connect(ctx.destination);
			for (const h of [
				{ f: 174.6, amp: 0.55, type: "sine", dur: 2.8 },
				{ f: 349.2, amp: 0.28, type: "triangle", dur: 2.2 },
				{ f: 523.8, amp: 0.16, type: "sine", dur: 1.6 },
				{ f: 698.4, amp: 0.10, type: "sine", dur: 1.2 },
				{ f: 261.0, amp: 0.18, type: "sine", dur: 2.4 }
			]) {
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

	function playFortuneSound(tier) {
		try {
			const ctx = getAudioCtx();
			if (!ctx) return;
			const seqs = {
				great: [{ f: 523.25, t: 0, d: 0.18 }, { f: 659.25, t: 0.11, d: 0.18 }, { f: 783.99, t: 0.22, d: 0.22 }, { f: 1046.5, t: 0.34, d: 0.5 }],
				good:  [{ f: 440, t: 0, d: 0.18 }, { f: 554.37, t: 0.12, d: 0.2 }, { f: 659.25, t: 0.24, d: 0.36 }],
				small: [{ f: 523.25, t: 0, d: 0.14 }, { f: 659.25, t: 0.14, d: 0.26 }],
				chilly:[{ f: 349.23, t: 0, d: 0.18 }, { f: 261.63, t: 0.18, d: 0.3 }],
				done:  [{ f: 290, t: 0, d: 0.08 }]
			};
			const notes = seqs[tier] || seqs.small;
			const base = ctx.currentTime;
			for (const n of notes) {
				const osc = ctx.createOscillator();
				const g = ctx.createGain();
				osc.type = tier === "chilly" ? "triangle" : "sine";
				osc.frequency.setValueAtTime(n.f, base + n.t);
				g.gain.setValueAtTime(0.001, base + n.t);
				g.gain.exponentialRampToValueAtTime(0.18, base + n.t + 0.02);
				g.gain.exponentialRampToValueAtTime(0.0005, base + n.t + n.d);
				osc.connect(g);
				g.connect(ctx.destination);
				osc.start(base + n.t);
				osc.stop(base + n.t + n.d + 0.04);
			}
		} catch (_) {}
	}

	function todayStr() {
		const d = new Date();
		const m = String(d.getMonth() + 1).padStart(2, "0");
		const day = String(d.getDate()).padStart(2, "0");
		return `${d.getFullYear()}-${m}-${day}`;
	}

	function rollDailyWish() {
		const today = todayStr();
		try {
			const raw = localStorage.getItem(WISH_STORAGE_KEY);
			if (raw) {
				const saved = JSON.parse(raw);
				if (saved && saved.date === today) {
					playFortuneSound("done");
					showToast(tWb("wbToastWishAlready"));
					return;
				}
			}
		} catch (_) {}
		const total = FORTUNE_TIERS.reduce((s, x) => s + x.weight, 0);
		let r = Math.random() * total;
		let picked = FORTUNE_TIERS[0];
		for (const ft of FORTUNE_TIERS) {
			r -= ft.weight;
			if (r <= 0) { picked = ft; break; }
		}
		const fortuneKey = picked.keys[Math.floor(Math.random() * picked.keys.length)];
		try {
			localStorage.setItem(WISH_STORAGE_KEY, JSON.stringify({ date: today, tier: picked.tier, fortuneKey }));
		} catch (_) {}
		playFortuneSound(picked.tier);
		showToast(tWb(fortuneKey));
		return true;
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
		setTimeout(() => el.remove(), 2900);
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
			if (typeof scale === "object" && scale) {
				cloned.scale.set(scale.x ?? 1, scale.y ?? 1, scale.z ?? 1);
			} else if (scale !== 1) {
				cloned.scale.multiplyScalar(scale);
			}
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

	// Tribal torch/lamp matching Pic 4 (timber post + glowing warm flame orb on top!)
	function addTribalLamp(THREE, parent, x, z, h = 2.4, bulbColor = 0xfef08a) {
		const woodMat = new THREE.MeshStandardMaterial({ color: 0x6b4226, roughness: 0.9 });
		const collarMat = new THREE.MeshStandardMaterial({ color: 0x9a3412, roughness: 0.8 });
		const glowMat = new THREE.MeshBasicMaterial({ color: bulbColor });
		addMesh(THREE, parent, new THREE.CylinderGeometry(0.065, 0.09, h, 8), woodMat, x, h * 0.5, z);
		addMesh(THREE, parent, new THREE.CylinderGeometry(0.11, 0.09, 0.14, 8), collarMat, x, h - 0.06, z);
		addMesh(THREE, parent, new THREE.SphereGeometry(0.17, 10, 10), glowMat, x, h + 0.11, z);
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

	function createEmoteArtworkPlane(THREE, emoteName, fallbackUrl, width, height) {
		let url = fallbackUrl;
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
					url = cat[emoteName];
					break;
				}
			}
		} catch (_) {}
		const loader = new THREE.TextureLoader();
		if (typeof loader.setCrossOrigin === "function") loader.setCrossOrigin("anonymous");
		const tex = loader.load(url);
		if (THREE.SRGBColorSpace && "colorSpace" in tex) {
			tex.colorSpace = THREE.SRGBColorSpace;
		}
		const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, side: THREE.DoubleSide });
		return new THREE.Mesh(new THREE.PlaneGeometry(width, height), mat);
	}

	function buildOnsenArea(THREE, root) {
		const g = new THREE.Group();
		g.name = "wb_area_onsen";
		root.add(g);

		const deckMat = new THREE.MeshStandardMaterial({ color: 0x8b5a2b, roughness: 0.85 });
		const bambooMat = new THREE.MeshStandardMaterial({ color: 0x8ea85a, roughness: 0.8 });
		const bambooDark = new THREE.MeshStandardMaterial({ color: 0x5c7337, roughness: 0.82 });
		const rockMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.92 });
		const basinMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.9 });
		const snowMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.85 });

		// Wooden deck walkways (north rest alcove shifted east to X: 770.3..775.0)
		addMesh(THREE, g, new THREE.BoxGeometry(10.0, 0.14, 8.0), deckMat, 770.0, 0.07, -56.0);
		addMesh(THREE, g, new THREE.BoxGeometry(4.7, 0.14, 9.2), deckMat, 772.65, 0.07, -64.4);

		// Enclosed rustic stone basin on ALL 4 sides (so water never looks floating!)
		addMesh(THREE, g, new THREE.BoxGeometry(7.0, 0.42, 0.36), basinMat, 770.5, 0.25, -59.95);
		addMesh(THREE, g, new THREE.BoxGeometry(7.0, 0.42, 0.36), basinMat, 770.5, 0.25, -53.05);
		addMesh(THREE, g, new THREE.BoxGeometry(0.36, 0.42, 7.0), basinMat, 773.95, 0.25, -56.5);
		addMesh(THREE, g, new THREE.BoxGeometry(0.36, 0.42, 7.0), basinMat, 767.05, 0.25, -56.5);

		// Expanded glowing turquoise hot spring water (lowered to ONSEN_WATER_Y = 0.44)
		onsenWaterMat = new THREE.MeshStandardMaterial({
			color: 0x38bdf8,
			emissive: 0x0ea5e9,
			emissiveIntensity: 0.5,
			roughness: 0.16,
			metalness: 0.08,
			transparent: true,
			opacity: 0.86
		});
		addMesh(THREE, g, new THREE.BoxGeometry(6.6, ONSEN_WATER_Y, 6.6), onsenWaterMat, 770.5, ONSEN_WATER_Y * 0.5, -56.5);

		// Snow-capped rim rocks wrapping around all 4 sides (gaps on west AND north edges for entry ladders!)
		const rimCoords = [
			[767.1, -59.7, 0.55], [768.4, -59.9, 0.56], [769.7, -59.9, 0.54], [773.8, -59.7, 0.56],
			[773.9, -58.3, 0.56], [774.0, -56.9, 0.58], [774.0, -55.5, 0.56], [773.9, -54.1, 0.56],
			[773.7, -53.2, 0.55], [772.3, -53.1, 0.58], [770.9, -53.1, 0.54], [769.5, -53.1, 0.58], [768.2, -53.1, 0.54], [767.1, -53.3, 0.54],
			[767.05, -54.5, 0.48], [767.05, -58.2, 0.48]
		];
		for (const [rx, rz, rs] of rimCoords) {
			addMesh(THREE, g, new THREE.DodecahedronGeometry(rs, 0), rockMat, rx, 0.34, rz);
			addMesh(THREE, g, new THREE.SphereGeometry(rs * 0.62, 8, 6), snowMat, rx, 0.34 + rs * 0.5, rz);
		}

		// Wooden entry steps/ladder on west pool edge
		const stepWood = new THREE.MeshStandardMaterial({ color: 0xa16207, roughness: 0.8 });
		for (let i = 0; i < 3; i++) {
			addMesh(THREE, g, new THREE.BoxGeometry(0.42, 0.12, 1.35), stepWood, 766.9 + i * 0.28, 0.48 - i * 0.13, -56.3);
		}
		for (const rz of [-56.98, -55.62]) {
			addMesh(THREE, g, new THREE.CylinderGeometry(0.05, 0.05, 0.85, 6), deckMat, 766.95, 0.52, rz);
		}

		// Wooden entry steps/ladder on NORTH pool edge (access to the north tea/rest alcove!)
		for (let i = 0; i < 3; i++) {
			addMesh(THREE, g, new THREE.BoxGeometry(1.55, 0.12, 0.42), stepWood, 771.9, 0.48 - i * 0.13, -59.9 + i * 0.28);
		}
		for (const rx of [771.1, 772.7]) {
			addMesh(THREE, g, new THREE.CylinderGeometry(0.05, 0.05, 0.88, 6), deckMat, rx, 0.52, -59.85);
		}

		// Rustic bamboo water spout on EAST pool rim
		addMesh(THREE, g, new THREE.CylinderGeometry(0.08, 0.09, 1.35, 8), bambooDark, 774.35, 0.68, -56.2);
		addMesh(THREE, g, new THREE.CylinderGeometry(0.07, 0.07, 1.05, 8), bambooMat, 773.85, 1.12, -56.2, 0, 0, Math.PI / 2 + 0.14);
		addMesh(THREE, g, new THREE.CylinderGeometry(0.045, 0.06, 0.64, 8), new THREE.MeshBasicMaterial({ color: 0xbae6fd, transparent: true, opacity: 0.72 }), 773.32, 0.76, -56.2);
		addMesh(THREE, g, new THREE.RingGeometry(0.12, 0.28, 16), new THREE.MeshBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.75, side: THREE.DoubleSide }), 773.32, ONSEN_WATER_Y + 0.015, -56.2, -Math.PI / 2, 0, 0);

		// Bamboo privacy fences along outer edges (north alcove west wall shifted east to X: 770.45)
		for (let z = -68.5; z <= -52.2; z += 0.48) {
			addMesh(THREE, g, new THREE.CylinderGeometry(0.11, 0.12, 2.2, 6), bambooMat, 774.85, 1.1, z);
		}
		for (let x = 770.45; x <= 774.8; x += 0.48) {
			addMesh(THREE, g, new THREE.CylinderGeometry(0.11, 0.12, 2.2, 6), bambooMat, x, 1.1, -68.85);
		}
		for (let z = -68.5; z <= -60.4; z += 0.48) {
			addMesh(THREE, g, new THREE.CylinderGeometry(0.11, 0.12, 2.0, 6), bambooMat, 770.45, 1.0, z);
		}

		// Tribal lamps
		addTribalLamp(THREE, g, 765.6, -52.6, 2.2, 0xfde047);
		addTribalLamp(THREE, g, 765.6, -59.4, 2.2, 0xfde047);
		addTribalLamp(THREE, g, 770.95, -62.0, 2.1, 0xfef08a);
		addTribalLamp(THREE, g, 774.2, -67.8, 2.1, 0xfef08a);
		addStringLights(THREE, g, 765.6, 2.35, -52.6, 765.6, 2.35, -59.4, 6, 0xfde68a);

		// Expanded alcove tea station (both stools sittable!)
		attachGlb(THREE, g, "/models/hide-seek/cafe-table-round.glb", 772.25, 0.14, -64.5, 0, 1.05);
		attachGlb(THREE, g, "/models/hide-seek/stool.glb", 771.45, 0.14, -64.5, 0.4, 1.25);
		attachGlb(THREE, g, "/models/hide-seek/stool.glb", 773.05, 0.14, -64.5, -0.4, 1.25);
		attachGlb(THREE, g, "/models/hide-seek/blanket-chest.glb", 771.55, 0.14, -68.15, 0, 1.0);
		attachGlb(THREE, g, "/models/hide-seek/planter-winter.glb", 773.25, 0.14, -68.15, 0, 0.95);
		attachGlb(THREE, g, "/models/hide-seek/holly-bush-small.glb", 766.0, 0.14, -59.2, 0.5, 0.9);
		attachGlb(THREE, g, "/models/hide-seek/ice-swan.glb", 771.0, ONSEN_WATER_Y - 0.04, -55.8, -0.6, 0.72);

		// Solid Urorong decoration in the SE corner of the onsen pool
		if (typeof spkmodBuildProceduralVehicle === "function") {
			const urorongBuilt = spkmodBuildProceduralVehicle(THREE, "urorong", 0xb90e26);
			if (urorongBuilt && urorongBuilt.root) {
				urorongBuilt.root.position.set(772.9, ONSEN_WATER_Y - 0.22, -54.1);
				urorongBuilt.root.rotation.y = -2.35;
				urorongBuilt.root.scale.setScalar(0.95);
				g.add(urorongBuilt.root);
			}
		}

		// Big :t_342: easter egg on the gray wall near X:768, Y:0, Z:-69
		const t342Art = createEmoteArtworkPlane(THREE, "t_342", "https://i.imgur.com/mWn98Wr.png", 1.75, 1.75);
		t342Art.position.set(768.2, 1.45, -67.35);
		t342Art.rotation.y = Math.PI;
		g.add(t342Art);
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

		for (const rz of [-44.6, -42.3]) {
			addMesh(THREE, parent, new THREE.CylinderGeometry(0.18, 0.11, 0.13, 12), bowlMat, 770.72, topY + 0.065, rz);
			addMesh(THREE, parent, new THREE.CylinderGeometry(0.16, 0.16, 0.02, 12), brothMat, 770.72, topY + 0.125, rz);
			addMesh(THREE, parent, new THREE.TorusGeometry(0.08, 0.022, 6, 12), noodleMat, 770.72, topY + 0.135, rz, Math.PI / 2, 0, 0);
			addMesh(THREE, parent, new THREE.CylinderGeometry(0.036, 0.036, 0.015, 8), narutoMat, 770.79, topY + 0.145, rz + 0.04);
			addMesh(THREE, parent, new THREE.CylinderGeometry(0.008, 0.008, 0.28, 5), chopMat, 770.64, topY + 0.15, rz + 0.08, 0, 0, Math.PI / 2 - 0.18);
		}
		addMesh(THREE, parent, new THREE.CylinderGeometry(0.035, 0.065, 0.19, 10), ceramicMat, 770.76, topY + 0.095, -43.5);
		addMesh(THREE, parent, new THREE.CylinderGeometry(0.04, 0.026, 0.055, 8), ceramicMat, 770.65, topY + 0.028, -43.32);
		addMesh(THREE, parent, new THREE.CylinderGeometry(0.04, 0.026, 0.055, 8), ceramicMat, 770.65, topY + 0.028, -43.68);
		addMesh(THREE, parent, new THREE.BoxGeometry(0.32, 0.03, 0.46), trayMat, 770.76, topY + 0.015, -41.45);
		const foodColors = [0xf97316, 0xfbbf24, 0xf43f5e];
		for (let i = 0; i < 3; i++) {
			addMesh(THREE, parent, new THREE.BoxGeometry(0.16, 0.055, 0.08), new THREE.MeshBasicMaterial({ color: foodColors[i] }), 770.76, topY + 0.055, -41.6 + i * 0.15);
		}
		addMesh(THREE, parent, new THREE.CylinderGeometry(0.09, 0.09, 0.22, 10), new THREE.MeshBasicMaterial({ color: 0xfef08a }), 770.82, topY + 0.12, -45.55);
		addMesh(THREE, parent, new THREE.CylinderGeometry(0.105, 0.105, 0.03, 10), trayMat, 770.82, topY + 0.24, -45.55);
		addMesh(THREE, parent, new THREE.BoxGeometry(0.06, 0.26, 0.22), trayMat, 770.92, topY + 0.13, -44.0, 0, -0.2, 0.15);

		// Extra ramen bowl & sake cup on the south L-wing
		addMesh(THREE, parent, new THREE.CylinderGeometry(0.18, 0.11, 0.13, 12), bowlMat, 768.4, topY + 0.065, -40.86);
		addMesh(THREE, parent, new THREE.CylinderGeometry(0.16, 0.16, 0.02, 12), brothMat, 768.4, topY + 0.125, -40.86);
		addMesh(THREE, parent, new THREE.TorusGeometry(0.08, 0.022, 6, 12), noodleMat, 768.4, topY + 0.135, -40.86, Math.PI / 2, 0, 0);
		addMesh(THREE, parent, new THREE.CylinderGeometry(0.036, 0.036, 0.015, 8), narutoMat, 768.47, topY + 0.145, -40.82);
		addMesh(THREE, parent, new THREE.CylinderGeometry(0.008, 0.008, 0.28, 5), chopMat, 768.32, topY + 0.15, -40.78, 0, 0, Math.PI / 2 - 0.18);
		addMesh(THREE, parent, new THREE.CylinderGeometry(0.035, 0.065, 0.19, 10), ceramicMat, 767.3, topY + 0.095, -40.86);
		addMesh(THREE, parent, new THREE.CylinderGeometry(0.04, 0.026, 0.055, 8), ceramicMat, 767.12, topY + 0.028, -40.82);
	}

	function buildIzakayaGrill(THREE, parent, x, y, z) {
		const bodyMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.72, metalness: 0.35 });
		const grateMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.6, metalness: 0.5 });
		const emberMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
		const glowMat = new THREE.MeshBasicMaterial({ color: 0xf97316 });
		const meatMat = new THREE.MeshBasicMaterial({ color: 0xb45309 });
		const veggieMat = new THREE.MeshBasicMaterial({ color: 0x22c55e });
		const stickMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.85 });

		// Grill body & legs
		addMesh(THREE, parent, new THREE.BoxGeometry(0.68, 0.22, 1.32), bodyMat, x, y + 0.72, z);
		for (const lx of [-0.28, 0.28]) {
			for (const lz of [-0.56, 0.56]) {
				addMesh(THREE, parent, new THREE.BoxGeometry(0.08, 0.64, 0.08), grateMat, x + lx, y + 0.32, z + lz);
			}
		}
		// Glowing charcoal bed
		addMesh(THREE, parent, new THREE.BoxGeometry(0.56, 0.06, 1.16), emberMat, x, y + 0.84, z);
		for (let i = -2; i <= 2; i++) {
			addMesh(THREE, parent, new THREE.SphereGeometry(0.07, 6, 6), glowMat, x + (i % 2) * 0.1, y + 0.86, z + i * 0.2);
		}
		// Metal grate bars
		for (let i = -4; i <= 4; i++) {
			addMesh(THREE, parent, new THREE.BoxGeometry(0.6, 0.018, 0.02), grateMat, x, y + 0.89, z + i * 0.13);
		}
		// Sizzling yakitori skewers on the grill
		for (let i = -2; i <= 2; i++) {
			const sz = z + i * 0.22;
			addMesh(THREE, parent, new THREE.CylinderGeometry(0.01, 0.01, 0.54, 5), stickMat, x, y + 0.92, sz, 0, 0, Math.PI / 2);
			addMesh(THREE, parent, new THREE.BoxGeometry(0.11, 0.06, 0.07), meatMat, x - 0.11, y + 0.92, sz);
			addMesh(THREE, parent, new THREE.BoxGeometry(0.08, 0.055, 0.065), veggieMat, x + 0.01, y + 0.92, sz);
			addMesh(THREE, parent, new THREE.BoxGeometry(0.11, 0.06, 0.07), meatMat, x + 0.12, y + 0.92, sz);
		}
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

		addMesh(THREE, g, new THREE.BoxGeometry(10.0, 0.14, 9.0), floorMat, 770.0, 0.07, -43.5);
		const posts = [[765.8, -47.4], [774.2, -47.4], [765.8, -39.6], [774.2, -39.6]];
		for (const [px, pz] of posts) {
			addMesh(THREE, g, new THREE.BoxGeometry(0.28, 5.0, 0.28), beamMat, px, 2.5, pz);
		}
		// Horizontal top wall-plate beams + center ridge beam supporting the peaked gable roof
		addMesh(THREE, g, new THREE.BoxGeometry(0.24, 0.24, 8.1), beamMat, 765.8, 4.78, -43.5);
		addMesh(THREE, g, new THREE.BoxGeometry(0.24, 0.24, 8.1), beamMat, 774.2, 4.78, -43.5);
		addMesh(THREE, g, new THREE.BoxGeometry(8.6, 0.24, 0.24), beamMat, 770.0, 4.78, -47.4);
		addMesh(THREE, g, new THREE.BoxGeometry(8.6, 0.24, 0.24), beamMat, 770.0, 4.78, -39.6);
		addMesh(THREE, g, new THREE.BoxGeometry(9.6, 0.24, 0.24), beamMat, 770.0, 5.62, -43.5);
		// Proper peaked gable roof (north slopes down -Z, south slopes down +Z)
		addMesh(THREE, g, new THREE.BoxGeometry(9.6, 0.22, 5.2), roofMat, 770.0, 5.25, -45.5, -0.22, 0, 0);
		addMesh(THREE, g, new THREE.BoxGeometry(9.6, 0.22, 5.2), roofMat, 770.0, 5.25, -41.5, 0.22, 0, 0);
		addMesh(THREE, g, new THREE.BoxGeometry(9.4, 0.14, 4.9), snowMat, 770.0, 5.42, -45.5, -0.22, 0, 0);
		addMesh(THREE, g, new THREE.BoxGeometry(9.4, 0.14, 4.9), snowMat, 770.0, 5.42, -41.5, 0.22, 0, 0);
		// Extended east back wall + upper gable ridge filler strip
		addMesh(THREE, g, new THREE.BoxGeometry(0.25, 4.85, 8.2), beamMat, 774.35, 2.425, -43.5);
		addMesh(THREE, g, new THREE.BoxGeometry(0.25, 0.65, 5.4), beamMat, 774.35, 5.05, -43.5);
		addMesh(THREE, g, new THREE.BoxGeometry(0.25, 0.42, 2.8), beamMat, 774.35, 5.42, -43.5);

		// Outside perimeter wooden fences on North & South so entry is West front only
		const fenceMat = new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.9 });
		for (const fz of [-47.85, -39.15]) {
			for (let fx = 765.6; fx <= 774.4; fx += 0.9) {
				addMesh(THREE, g, new THREE.BoxGeometry(0.14, 1.25, 0.14), fenceMat, fx, 0.625, fz);
			}
			addMesh(THREE, g, new THREE.BoxGeometry(9.0, 0.11, 0.1), fenceMat, 770.0, 0.48, fz);
			addMesh(THREE, g, new THREE.BoxGeometry(9.0, 0.11, 0.1), fenceMat, 770.0, 0.96, fz);
		}

		// L-shaped serving counter (main N-S leg + south E-W wing)
		const counterTopMat = new THREE.MeshStandardMaterial({ color: 0xb47942, roughness: 0.7 });
		addMesh(THREE, g, new THREE.BoxGeometry(0.92, 0.70, 6.2), counterMat, 770.76, 0.49, -43.5);
		addMesh(THREE, g, new THREE.BoxGeometry(1.12, 0.08, 6.38), counterTopMat, 770.76, 0.85, -43.5);
		addMesh(THREE, g, new THREE.BoxGeometry(3.4, 0.70, 0.92), counterMat, 768.6, 0.49, -40.86);
		addMesh(THREE, g, new THREE.BoxGeometry(3.58, 0.08, 1.12), counterTopMat, 768.6, 0.85, -40.86);
		decorateIzakayaBar(THREE, g);

		for (let z = -46.8; z <= -40.2; z += 1.65) {
			addMesh(THREE, g, new THREE.SphereGeometry(0.22, 10, 8), lanternRed, 765.8, 3.85, z);
		}
		addStringLights(THREE, g, 765.8, 4.05, -47.4, 765.8, 4.05, -39.6, 8, 0xfde047);

		// Hearth firepit moved slightly outside toward the open west front edge
		addMesh(THREE, g, new THREE.CylinderGeometry(0.68, 0.78, 0.34, 8), new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.9 }), 766.2, 0.31, -45.4);
		const f1 = addMesh(THREE, g, new THREE.ConeGeometry(0.32, 0.75, 7), new THREE.MeshBasicMaterial({ color: 0xf97316 }), 766.2, 0.78, -45.4);
		const f2 = addMesh(THREE, g, new THREE.ConeGeometry(0.18, 0.48, 7), new THREE.MeshBasicMaterial({ color: 0xfef08a }), 766.2, 0.72, -45.4);
		hearthFlames.push(f1, f2);

		// Sizzling charcoal yakitori grill behind the serving counter
		buildIzakayaGrill(THREE, g, 771.7, 0.14, -43.5);

		// Small hidden :t_95: easter egg on the east side of the bar counter behind/under the grill
		const t95Art = createEmoteArtworkPlane(THREE, "t_95", "https://i.imgur.com/WHCFShC.jpeg", 0.34, 0.34);
		t95Art.position.set(771.24, 0.44, -43.5);
		t95Art.rotation.y = Math.PI / 2;
		g.add(t95Art);

		// Kitchen appliances lined tightly flush against the east back wall with tucked barrels!
		attachGlb(THREE, g, "/models/hide-seek/city/chimney.glb", 773.85, 0.14, -46.75, 0, 0.95);
		attachGlb(THREE, g, "/models/hide-seek/kettle-stove.glb", 773.75, 0.14, -45.55, -Math.PI / 2, 1.05);
		attachGlb(THREE, g, "/models/hide-seek/kitchen-stove.glb", 773.72, 0.14, -44.30, -Math.PI / 2, 1.0);
		attachGlb(THREE, g, "/models/hide-seek/kitchen-sink.glb", 773.72, 0.14, -43.00, -Math.PI / 2, 0.95);
		attachGlb(THREE, g, "/models/hide-seek/barrel-winter.glb", 773.55, 0.14, -41.85, 0, 0.98);
		attachGlb(THREE, g, "/models/hide-seek/barrel-winter.glb", 773.55, 0.14, -41.05, 0.6, 0.92);
		attachGlb(THREE, g, "/models/hide-seek/drink-cooler.glb", 773.60, 0.14, -40.00, -Math.PI / 2, 0.95);
		attachGlb(THREE, g, "/models/hide-seek/city/wall-shelf.glb", 774.05, 1.85, -43.0, -Math.PI / 2, 1.0);

		// Framed :t_286: wall decoration on east kitchen back wall facing west
		addMesh(THREE, g, new THREE.BoxGeometry(0.06, 1.32, 1.32), beamMat, 774.20, 2.55, -45.2);
		const kitchenArt = createEmoteArtworkPlane(THREE, "t_286", "https://i.imgur.com/JTSQQ22.jpeg", 1.18, 1.18);
		kitchenArt.position.set(774.15, 2.55, -45.2);
		kitchenArt.rotation.y = -Math.PI / 2;
		g.add(kitchenArt);

		// 6 sittable bar stools around the L-shaped counter (extra corner spacing)
		attachGlb(THREE, g, "/models/hide-seek/stool.glb", 769.45, 0.14, -46.1, 0, 1.30);
		attachGlb(THREE, g, "/models/hide-seek/stool.glb", 769.45, 0.14, -44.95, 0, 1.30);
		attachGlb(THREE, g, "/models/hide-seek/stool.glb", 769.45, 0.14, -43.8, 0, 1.30);
		attachGlb(THREE, g, "/models/hide-seek/stool.glb", 769.45, 0.14, -42.65, 0, 1.30);
		attachGlb(THREE, g, "/models/hide-seek/stool.glb", 768.25, 0.14, -41.95, 0, 1.30);
		attachGlb(THREE, g, "/models/hide-seek/stool.glb", 767.05, 0.14, -41.95, 0, 1.30);

		// Izakaya signpost + :t_50: front decal plaque (tilted flush to match A-frame slope!)
		attachGlb(THREE, g, "/models/hide-seek/sign-board.glb", 765.6, 0.14, -40.3, -Math.PI / 2, 1.05);
		const signPlaqueGrp = new THREE.Group();
		signPlaqueGrp.position.set(765.38, 0.68, -40.3);
		signPlaqueGrp.rotation.z = -0.24;
		addMesh(THREE, signPlaqueGrp, new THREE.BoxGeometry(0.03, 0.58, 0.58), beamMat, 0, 0, 0);
		const signArt = createEmoteArtworkPlane(THREE, "t_50", "https://i.imgur.com/FZUwRoq.png", 0.52, 0.52);
		signArt.position.set(-0.022, 0, 0);
		signArt.rotation.y = -Math.PI / 2;
		signPlaqueGrp.add(signArt);
		g.add(signPlaqueGrp);

		const signPlaqueBackGrp = new THREE.Group();
		signPlaqueBackGrp.position.set(765.82, 0.68, -40.3);
		signPlaqueBackGrp.rotation.z = 0.24;
		addMesh(THREE, signPlaqueBackGrp, new THREE.BoxGeometry(0.03, 0.58, 0.58), beamMat, 0, 0, 0);
		const signArtBack = createEmoteArtworkPlane(THREE, "t_50", "https://i.imgur.com/FZUwRoq.png", 0.52, 0.52);
		signArtBack.position.set(0.022, 0, 0);
		signArtBack.rotation.y = Math.PI / 2;
		signPlaqueBackGrp.add(signArtBack);
		g.add(signPlaqueBackGrp);
	}

	function buildSparklerBucket(THREE, parent, x, y, z) {
		const bucketMat = new THREE.MeshStandardMaterial({ color: 0x6b4423, roughness: 0.88 });
		const bandMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.65 });
		const stickMat = new THREE.MeshBasicMaterial({ color: 0xdc2626 });
		const tipMat = new THREE.MeshBasicMaterial({ color: 0x94a3b8 });
		addMesh(THREE, parent, new THREE.CylinderGeometry(0.28, 0.22, 0.44, 10), bucketMat, x, y + 0.22, z);
		addMesh(THREE, parent, new THREE.TorusGeometry(0.26, 0.02, 6, 14), bandMat, x, y + 0.34, z, Math.PI / 2, 0, 0);
		addMesh(THREE, parent, new THREE.TorusGeometry(0.23, 0.02, 6, 14), bandMat, x, y + 0.12, z, Math.PI / 2, 0, 0);
		for (let i = 0; i < 8; i++) {
			const ang = (i / 8) * Math.PI * 2;
			const rx = Math.cos(ang) * 0.09;
			const rz = Math.sin(ang) * 0.09;
			const st = addMesh(THREE, parent, new THREE.CylinderGeometry(0.012, 0.014, 0.56, 6), stickMat, x + rx, y + 0.52, z + rz, Math.sin(ang) * 0.18, 0, -Math.cos(ang) * 0.18);
			addMesh(THREE, parent, new THREE.SphereGeometry(0.024, 6, 6), tipMat, st.position.x + Math.cos(ang) * 0.05, y + 0.80, st.position.z + Math.sin(ang) * 0.05);
		}
		addMesh(THREE, parent, new THREE.SphereGeometry(0.05, 8, 8), new THREE.MeshBasicMaterial({ color: 0xfef08a }), x, y + 0.86, z);
	}

	function buildMarketArea(THREE, root) {
		const g = new THREE.Group();
		g.name = "wb_area_market";
		root.add(g);

		const deckMat = new THREE.MeshStandardMaterial({ color: 0x7c4f2b, roughness: 0.9 });
		const trimMat = new THREE.MeshStandardMaterial({ color: 0x452815, roughness: 0.9 });
		addMesh(THREE, g, new THREE.BoxGeometry(13.0, 0.08, 9.0), deckMat, 731.5, 0.04, -43.5);
		addMesh(THREE, g, new THREE.BoxGeometry(13.3, 0.1, 0.28), trimMat, 731.5, 0.05, -48.05);
		addMesh(THREE, g, new THREE.BoxGeometry(13.3, 0.1, 0.28), trimMat, 731.5, 0.05, -38.95);
		addMesh(THREE, g, new THREE.BoxGeometry(0.28, 0.1, 9.3), trimMat, 724.95, 0.05, -43.5);
		addMesh(THREE, g, new THREE.BoxGeometry(0.28, 0.1, 9.3), trimMat, 738.05, 0.05, -43.5);

		// Tribal lamps at corners (matching Pic 4!)
		const corners = [[725.5, -47.5], [737.5, -47.5], [725.5, -39.5], [737.5, -39.5]];
		for (const [cx, cz] of corners) {
			addTribalLamp(THREE, g, cx, cz, 3.3, 0xfef08a);
		}
		addStringLights(THREE, g, 725.5, 3.35, -47.5, 737.5, 3.35, -39.5, 11, 0xfef08a);
		addStringLights(THREE, g, 725.5, 3.35, -39.5, 737.5, 3.35, -47.5, 11, 0xfef08a);
		addStringLights(THREE, g, 725.5, 3.35, -47.5, 737.5, 3.35, -47.5, 10, 0xfdba74);
		addStringLights(THREE, g, 725.5, 3.35, -39.5, 737.5, 3.35, -39.5, 10, 0xfef08a);

		// Redesigned spacious layout matching Pic 13 arrows
		attachGlb(THREE, g, "/models/hide-seek/hotteok-stall.glb", 727.2, 0.08, -45.5, Math.PI / 2, 1.0);
		attachGlb(THREE, g, "/models/hide-seek/city/parasol-table.glb", 729.0, 0.08, -41.6, 0, { x: 1.25, y: 1.48, z: 1.25 });
		attachGlb(THREE, g, "/models/hide-seek/cafe-chair.glb", 727.7, 0.08, -41.6, Math.PI / 2, 1.15);
		attachGlb(THREE, g, "/models/hide-seek/cafe-chair.glb", 730.3, 0.08, -41.6, -Math.PI / 2, 1.15);
		attachGlb(THREE, g, "/models/hide-seek/cake-stall.glb", 733.3, 0.08, -40.2, Math.PI, 1.0);
		attachGlb(THREE, g, "/models/hide-seek/produce-stand.glb", 733.5, 0.08, -46.8, 0, 1.0);

		// Sparkler bucket centered in the open plaza circle
		buildSparklerBucket(THREE, g, 732.2, 0.08, -43.8);

		attachGlb(THREE, g, "/models/hide-seek/gift-box-stack.glb", 737.0, 0.08, -39.9, -0.3, 1.0);
		attachGlb(THREE, g, "/models/hide-seek/apple-crate.glb", 730.2, 0.08, -47.3, 0.15, 1.0);
		attachGlb(THREE, g, "/models/hide-seek/log-snow.glb", 727.4, 0.08, -47.35, 0.25, 0.9);
		attachGlb(THREE, g, "/models/hide-seek/crate-winter.glb", 736.8, 0.08, -46.8, 0.2, 1.0);
		attachGlb(THREE, g, "/models/hide-seek/sign-board.glb", 735.6, 0.08, -40.5, Math.PI / 4, 0.95);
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

		addMesh(THREE, g, new THREE.CylinderGeometry(0.65, 0.78, 0.28, 8), new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.9 }), 729.5, 0.18, -56.5);

		// WIDER spread belfry roof pillars (4.4m span so players have plenty of room!)
		for (const [px, pz] of [[727.3, -58.7], [731.7, -58.7], [727.3, -54.3], [731.7, -54.3]]) {
			addMesh(THREE, g, new THREE.BoxGeometry(0.28, 3.8, 0.28), darkWood, px, 1.9, pz);
		}
		addMesh(THREE, g, new THREE.BoxGeometry(5.0, 0.3, 5.0), midWood, 729.5, 3.85, -56.5);
		addMesh(THREE, g, new THREE.ConeGeometry(3.85, 1.45, 4), midWood, 729.5, 4.65, -56.5, 0, Math.PI / 4, 0);
		addMesh(THREE, g, new THREE.ConeGeometry(3.45, 0.45, 4), snowMat, 729.5, 5.2, -56.5, 0, Math.PI / 4, 0);
		addMesh(THREE, g, new THREE.SphereGeometry(0.24, 10, 10), goldMat, 729.5, 5.5, -56.5);

		shrineBellHolder = new THREE.Group();
		shrineBellHolder.position.set(729.5, 3.6, -56.5);
		g.add(shrineBellHolder);
		attachGlb(THREE, shrineBellHolder, "/models/hide-seek/great-bell.glb", 0, -3.15, 0, 0, 1.05);

		buildTotemPole(THREE, g, 726.3, -59.5, 0xfbbf24);
		buildTotemPole(THREE, g, 732.7, -59.5, 0x38bdf8);

		addMesh(THREE, g, new THREE.BoxGeometry(2.2, 1.6, 0.16), darkWood, 726.35, 1.25, -52.75, 0, 0.35, 0);
		const emaColors = [0xfef08a, 0xfda4af, 0x7dd3fc, 0x86efac, 0xfdba74];
		for (let i = 0; i < 10; i++) {
			const row = Math.floor(i / 5);
			const col = i % 5;
			const lx = (col - 2) * 0.36;
			const ly = 1.5 - row * 0.45;
			const ema = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.3, 0.04), new THREE.MeshBasicMaterial({ color: emaColors[i % emaColors.length] }));
			ema.position.set(726.35 + Math.cos(0.35) * lx, ly, -52.75 - Math.sin(0.35) * lx + 0.1);
			ema.rotation.y = 0.35;
			g.add(ema);
		}

		// Tribal lamps & repositioned flowerpot / wreath stand per Pic 3 & 5!
		addTribalLamp(THREE, g, 728.1, -52.5, 2.2, 0xfde68a);
		addTribalLamp(THREE, g, 733.3, -52.6, 2.2, 0xfde68a);
		addTribalLamp(THREE, g, 733.3, -59.8, 2.2, 0xfde68a);
		attachGlb(THREE, g, "/models/hide-seek/poinsettia-pot.glb", 726.0, 0.08, -54.8, 0, 1.0);
		attachGlb(THREE, g, "/models/hide-seek/poinsettia-pot.glb", 732.0, 0.08, -52.8, 0, 1.0);
		attachGlb(THREE, g, "/models/hide-seek/wreath-stand.glb", 733.1, 0.08, -56.0, 0, 0.95);

		// :spk_153: easter egg on the gray wall at ZoneID: 204 | Pos: X:731, Y:0, Z:-71
		const spk153Art = createEmoteArtworkPlane(THREE, "spk_153", "https://i.imgur.com/rsZNyRj.jpeg", 1.85, 1.85);
		spk153Art.position.set(731.0, 1.55, -70.05);
		spk153Art.rotation.y = Math.PI;
		g.add(spk153Art);
	}

	function buildPlazaArea(THREE, root) {
		const g = new THREE.Group();
		g.name = "wb_area_plaza_open";
		root.add(g);

		const cx = 748.5;
		const cz = -48.5;

		// Flush rustic Werebeast tribal timber & hide medallion (NO futuristic dark slate / neon ring!)
		addMesh(THREE, g, new THREE.CylinderGeometry(3.0, 3.0, 0.025, 8), new THREE.MeshStandardMaterial({ color: 0x452815, roughness: 0.92 }), cx, 0.012, cz, 0, Math.PI / 8, 0);
		addMesh(THREE, g, new THREE.CylinderGeometry(2.65, 2.65, 0.03, 8), new THREE.MeshStandardMaterial({ color: 0x7c4f2b, roughness: 0.9 }), cx, 0.016, cz, 0, Math.PI / 8, 0);
		addMesh(THREE, g, new THREE.CylinderGeometry(1.85, 1.85, 0.034, 12), new THREE.MeshStandardMaterial({ color: 0xd6b88c, roughness: 0.95 }), cx, 0.019, cz);

		// 8 radiating carved tribal spokes
		const spokeMat = new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.9 });
		for (let i = 0; i < 8; i++) {
			const ang = (i / 8) * Math.PI * 2;
			addMesh(THREE, g, new THREE.BoxGeometry(0.18, 0.01, 0.78), spokeMat, cx + Math.sin(ang) * 2.1, 0.038, cz + Math.cos(ang) * 2.1, 0, ang, 0);
		}
		// Cute tribal paw-print emblem in center
		const pawMat = new THREE.MeshBasicMaterial({ color: 0x6b4226 });
		addMesh(THREE, g, new THREE.CylinderGeometry(0.42, 0.42, 0.01, 12), pawMat, cx, 0.04, cz + 0.14);
		for (const [px, pz, pr] of [[-0.45, -0.35, 0.18], [-0.16, -0.52, 0.18], [0.16, -0.52, 0.18], [0.45, -0.35, 0.18]]) {
			addMesh(THREE, g, new THREE.CylinderGeometry(pr, pr, 0.01, 10), pawMat, cx + px, 0.04, cz + pz);
		}

		// 4 outer corner wooden poles + high overhead warm string lights (zero obstacles!)
		const corners = [[745.1, -51.9], [751.9, -51.9], [745.1, -45.1], [751.9, -45.1]];
		const postMat = new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.9 });
		for (const [px, pz] of corners) {
			addMesh(THREE, g, new THREE.CylinderGeometry(0.08, 0.1, 4.6, 8), postMat, px, 2.3, pz);
			addMesh(THREE, g, new THREE.SphereGeometry(0.16, 8, 8), new THREE.MeshBasicMaterial({ color: 0xfef08a }), px, 4.68, pz);
		}
		addStringLights(THREE, g, 745.1, 4.55, -51.9, 751.9, 4.55, -45.1, 10, 0xfef08a);
		addStringLights(THREE, g, 745.1, 4.55, -45.1, 751.9, 4.55, -51.9, 10, 0xfef08a);

		for (let i = 0; i < 14; i++) {
			const sp = new THREE.Mesh(
				new THREE.SphereGeometry(0.065, 6, 6),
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

	function clearBuildingBuff(silent = false, keepHeldToy = false) {
		if (!activeBuildingBuff) return;
		const prev = activeBuildingBuff;
		activeBuildingBuff = null;
		if (prev.auraGroup) {
			try {
				prev.auraGroup.removeFromParent();
				prev.auraGroup.traverse(o => {
					if (o.geometry) o.geometry.dispose();
					if (o.material) o.material.dispose();
				});
			} catch (_) {}
		}
		if (prev.heldToy && !keepHeldToy) {
			try { window.spkmodSetHeldToy?.(""); } catch (_) {}
		}
		if (!silent) {
			showToast(tWb("wbToastLeaveArea"));
		}
	}

	function createAuraGroup(THREE, auraType) {
		const grp = new THREE.Group();
		grp.name = "spkmod_wb_player_aura";
		const particles = [];
		const colors = auraType === "onsen"
			? [0xe0f2fe, 0xffffff, 0x7dd3fc]
			: auraType === "tavern"
				? [0xf97316, 0xfbbf24, 0xfef08a]
				: auraType === "market"
					? [0xf472b6, 0xfde047, 0x4ade80, 0x38bdf8]
					: [0xfde047, 0xfbbf24, 0xffffff];
		const count = auraType === "onsen" ? 10 : 12;
		for (let i = 0; i < count; i++) {
			const c = colors[i % colors.length];
			const r = auraType === "onsen" ? 0.13 : 0.065;
			const m = new THREE.Mesh(
				new THREE.SphereGeometry(r, 7, 7),
				new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: auraType === "onsen" ? 0.42 : 0.88 })
			);
			const ang = (i / count) * Math.PI * 2;
			grp.add(m);
			particles.push({ mesh: m, ang, phase: Math.random() * Math.PI * 2, speed: 0.9 + Math.random() * 0.8 });
		}
		if (auraType === "shrine") {
			const halo = new THREE.Mesh(
				new THREE.TorusGeometry(0.55, 0.04, 8, 24),
				new THREE.MeshBasicMaterial({ color: 0xfde047, transparent: true, opacity: 0.82 })
			);
			halo.rotation.x = Math.PI / 2;
			halo.position.y = 0.12;
			grp.add(halo);
		}
		return { group: grp, particles };
	}

	function attachBuildingAura(gs, THREE, areaId, heldToy) {
		const p = gs?.playerContainer?.position;
		if (!gs?.scene || !THREE || !p) {
			activeBuildingBuff = { areaId, heldToy: heldToy || "", auraGroup: null, auraParticles: [], auraType: areaId };
			return;
		}
		const aura = createAuraGroup(THREE, areaId);
		aura.group.position.set(p.x, p.y, p.z);
		gs.scene.add(aura.group);
		activeBuildingBuff = {
			areaId,
			heldToy: heldToy || "",
			auraGroup: aura.group,
			auraParticles: aura.particles,
			auraType: areaId
		};
	}

	function pickRandomOnsenSpot(gs) {
		const occupied = [];
		const sources = [gs?.remotePlayers, gs?.otherPlayers, gs?.players];
		for (const src of sources) {
			if (!src) continue;
			const iter = typeof src.values === "function" ? src.values() : (Array.isArray(src) ? src : Object.values(src));
			for (const rp of iter) {
				if (!rp || rp === gs?.localAvatar || rp.isLocal) continue;
				const pos = rp.container?.position || rp.position;
				if (pos && Number.isFinite(pos.x) && Number.isFinite(pos.z)) {
					occupied.push({ x: pos.x, z: pos.z });
				}
			}
		}
		const minX = 767.9, maxX = 773.1, minZ = -59.1, maxZ = -53.9;
		const swanX = 771.0, swanZ = -55.8;
		const urorongX = 772.9, urorongZ = -54.1;
		let best = { x: 769.2, z: -56.5 };
		let bestMinD = -1;
		for (let i = 0; i < 24; i++) {
			const cx = minX + Math.random() * (maxX - minX);
			const cz = minZ + Math.random() * (maxZ - minZ);
			if (Math.hypot(cx - swanX, cz - swanZ) < 1.0) continue;
			if (Math.hypot(cx - urorongX, cz - urorongZ) < 1.1) continue;
			let minD = Infinity;
			for (const o of occupied) {
				const d = Math.hypot(cx - o.x, cz - o.z);
				if (d < minD) minD = d;
			}
			if (minD >= 1.25) return { x: cx, z: cz };
			if (minD > bestMinD) {
				bestMinD = minD;
				best = { x: cx, z: cz };
			}
		}
		return best;
	}

	function triggerInteractable(def) {
		const gs = getGs();
		const THREE = getThree();
		if (!gs?.scene || !gs?.playerContainer || !THREE) return;

		// Bell cooldown check (anti-spam!)
		if (def.bellGong) {
			const now = Date.now();
			const rem = BELL_COOLDOWN_MS - (now - lastBellRingAt);
			if (rem > 0) {
				showToast(tWb("wbToastBellCooldown", { s: Math.ceil(rem / 1000) }));
				return;
			}
			lastBellRingAt = now;
		}

		// Daily Wishing Board (once per day, persisted locally!)
		if (def.dailyWish) {
			const rolled = rollDailyWish();
			if (rolled) {
				clearBuildingBuff(true);
				attachBuildingAura(gs, THREE, "shrine", "");
			}
			return;
		}

		clearBuildingBuff(true, !!def.toy);

		if (def.benchMultiSit) {
			const pz = gs.playerContainer.position.z;
			gs.playerContainer.position.x = def.benchMultiSit.x;
			gs.playerContainer.position.z = Math.max(def.benchMultiSit.minZ, Math.min(def.benchMultiSit.maxZ, pz));
			if (gs.playerContainer.rotation) gs.playerContainer.rotation.y = def.benchMultiSit.yaw;
		} else if (def.benchMultiSitX) {
			const px = gs.playerContainer.position.x;
			gs.playerContainer.position.x = Math.max(def.benchMultiSitX.minX, Math.min(def.benchMultiSitX.maxX, px));
			gs.playerContainer.position.z = def.benchMultiSitX.z;
			if (gs.playerContainer.rotation) gs.playerContainer.rotation.y = def.benchMultiSitX.yaw;
		} else if (def.snapPos) {
			activeSeat = {
				x: def.snapPos.x,
				z: def.snapPos.z,
				seatY: def.snapPos.seatY || 0.40,
				yaw: def.snapPos.yaw
			};
			gs.playerContainer.position.x = def.snapPos.x;
			gs.playerContainer.position.z = def.snapPos.z;
			if (def.snapPos.yaw !== undefined && gs.playerContainer.rotation) {
				gs.playerContainer.rotation.y = def.snapPos.yaw;
			}
		}
		if (def.soak) {
			activeSeat = null;
			const spot = pickRandomOnsenSpot(gs);
			gs.playerContainer.position.x = spot.x;
			gs.playerContainer.position.z = spot.z;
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

		attachBuildingAura(gs, THREE, def.areaId, def.toy || "");
		if (def.toastKey) showToast(tWb(def.toastKey));
	}

	function disposeVillage() {
		clearBuildingBuff(true);
		setVillageCam(null);
		if (camBarEl) camBarEl.style.display = "none";
		window.spkmodSuppressLocalAura = false;
		const gs = getGs();
		activeSeat = null;
		if (gs) {
			const visual = getLocalVisual(gs);
			if (visual && seatedVisualBaseY.has(visual)) {
				visual.position.y = seatedVisualBaseY.get(visual);
				seatedVisualBaseY.delete(visual);
			}
			updateOnsenSoakVisual(gs, false);
		}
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

	function spawnAmbientPuff(THREE, list, x, y, z, colorHex, size, maxLife, maxCount = 18, spreadX = 1.4, spreadZ = 1.4, opacity = 0.42) {
		if (!villageGroup || list.length >= maxCount) return;
		const m = new THREE.Mesh(
			new THREE.SphereGeometry(size, 6, 6),
			new THREE.MeshBasicMaterial({ color: colorHex, transparent: true, opacity })
		);
		m.position.set(x + (Math.random() - 0.5) * spreadX, y, z + (Math.random() - 0.5) * spreadZ);
		villageGroup.add(m);
		list.push({ mesh: m, age: 0, maxLife, baseOpacity: opacity });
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

		if (onsenWaterMat) {
			onsenWaterMat.emissiveIntensity = 0.45 + Math.sin(t * 2.2) * 0.14;
		}
		hearthFlames.forEach((f, idx) => {
			f.scale.y = 0.9 + Math.sin(t * 11 + idx * 1.7) * 0.18;
			f.scale.x = 0.94 + Math.cos(t * 9 + idx) * 0.08;
		});
		for (const sp of plazaSparkles) {
			sp.mesh.position.y = sp.y + Math.sin(t * 1.4 + sp.phase) * 0.35;
		}
		if (shrineBellHolder && shrineBellSwingAge >= 0) {
			shrineBellSwingAge += 0.016;
			const damp = Math.exp(-shrineBellSwingAge * 1.15);
			shrineBellHolder.rotation.z = Math.sin(shrineBellSwingAge * 9.5) * 0.38 * damp;
			if (shrineBellSwingAge > 4.2) {
				shrineBellHolder.rotation.z = 0;
				shrineBellSwingAge = -1;
			}
		}
		if (ts - lastAmbientSpawn > 260) {
			lastAmbientSpawn = ts;
			// Rich warm vapor blanketing the whole expanded onsen pool
			const puffCount = Math.random() < 0.5 ? 2 : 3;
			for (let pi = 0; pi < puffCount; pi++) {
				const sz = 0.32 + Math.random() * 0.26;
				const col = pi % 2 === 0 ? 0xe0f2fe : 0xffffff;
				spawnAmbientPuff(THREE, steamPuffs, 770.5, ONSEN_WATER_Y + 0.08, -56.5, col, sz, 3.6, 42, 6.0, 6.0, 0.42);
			}
			if (Math.random() < 0.55) {
				spawnAmbientPuff(THREE, smokePuffs, 773.8, 5.7, -46.6, 0xcbd5e1, 0.28, 3.2, 18, 0.7, 0.7, 0.35);
				spawnAmbientPuff(THREE, smokePuffs, 771.7, 1.2, -43.5, 0xe2e8f0, 0.16, 1.9, 18, 0.5, 0.9, 0.34);
			}
		}
		for (let i = steamPuffs.length - 1; i >= 0; i--) {
			const pf = steamPuffs[i];
			pf.age += 0.016;
			pf.mesh.position.y += 0.009;
			pf.mesh.scale.addScalar(0.0045);
			pf.mesh.material.opacity = Math.max(0, (pf.baseOpacity || 0.42) * (1 - pf.age / pf.maxLife));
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
			updateSeatVisual(gs, p);
			window.spkmodSuppressLocalAura = isInAnyBuilding(p.x, p.z);
			if (!activeSeat) {
				updateOnsenSoakVisual(gs, isInsideOnsenPool(p.x, p.z));
			}

			if (activeBuildingBuff) {
				if (!isPointInArea(p.x, p.z, activeBuildingBuff.areaId, GRACE_MARGIN_M)) {
					clearBuildingBuff(false);
				} else if (activeBuildingBuff.auraGroup && activeBuildingBuff.auraParticles) {
					activeBuildingBuff.auraGroup.position.set(p.x, p.y, p.z);
					const isOnsen = activeBuildingBuff.auraType === "onsen";
					for (const pt of activeBuildingBuff.auraParticles) {
						const ang = pt.ang + t * pt.speed;
						const rad = isOnsen ? 0.52 + Math.sin(t + pt.phase) * 0.14 : 0.65;
						pt.mesh.position.set(
							Math.cos(ang) * rad,
							isOnsen ? 0.3 + ((t * 0.6 + pt.phase) % 1.2) : 0.55 + Math.sin(t * 2.4 + pt.phase) * 0.35,
							Math.sin(ang) * rad
						);
					}
				}
			}

			const curLang = getActiveLang();
			updateCamUi(p, curLang);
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
		if (e.code === "Escape" && camActiveArea && isInWerebeastVillage()) {
			setVillageCam(null);
			return;
		}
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
		setVillageCam,
		getActiveCam: () => camActiveArea ? { areaId: camActiveArea, presetIdx: camPresetIdx } : null,
		getActiveBuff: () => activeBuildingBuff ? { areaId: activeBuildingBuff.areaId, heldToy: activeBuildingBuff.heldToy } : null
	};
})();
