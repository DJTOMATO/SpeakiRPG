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
	const PROF_I18N = {
		en: {
			profileBtnTooltip: "Speaki Card & Achievements",
			profTitle: "Profile · Trophies",
			profTabCard: "👤 Card",
			profTabProps: "🏕️ Props",
			profTabAch: "🏆 Trophies",
			profBioPlaceholder: "Write a short bio...",
			profTitleLabel: "Title",
			profClearProp: "Clear Prop",
			profSignPlaceholder: "Sign text (max 16)",
			profAchUnlocked: "Achievement Unlocked!",
			profThemeLabel: "Card Theme",
			profTitleColorLabel: "Title Style",
			profAvatarLabel: "Avatar",
			profShowOverhead: "Show title above head",
			profUndoProp: "Undo",
			profTabOutfits: "👗 Outfits",
			profPropsSync: "Show others' props",
			profSave: "Save",
			profApply: "Apply",
			profNearbyCards: "Nearby Mod Cards (Right-Click player)",
			profPropsTitle: "Placeable 3D Props",
			profPropTooClose: "Too close to another prop!",
			profSlot: "Slot",
			profEmpty: "Empty",
			profAchAll: "All",
			profAchDone: "Unlocked",
			profAchLocked: "Locked",
			theme_darknet: "DarkNet", theme_gold: "Royal Gold", theme_cyber: "Cyber", theme_sakura: "Sakura", theme_midnight: "Midnight", theme_emerald: "Emerald",
			tcol_pink: "Pink", tcol_gold: "Gold", tcol_cyan: "Cyan", tcol_emerald: "Emerald", tcol_purple: "Purple", tcol_crimson: "Crimson", tcol_rainbow: "Rainbow", tcol_glitch: "Glitch",
			prop_campfire: "🔥 Campfire", prop_chair: "🪑 Chair", prop_picnic: "🧺 Picnic Table", prop_sign: "📌 Signpost", prop_tent: "⛺ Cozy Tent",
			prop_sakura: "🌸 Sakura Tree", prop_lantern: "🏮 Paper Lantern", prop_bench: "🛋️ Park Bench", prop_arcade: "🕹️ DarkNet Arcade", prop_stage: "🎤 Mini Stage",
			prop_snowman: "⛄ Mini Snowman", prop_cake: "🎂 Party Cake", prop_fountain: "⛲ Fountain", prop_torii: "⛩️ Torii Gate", prop_vending: "🥤 Vending Machine",
			prop_parasol: "⛱️ Beach Parasol", prop_crystal: "💎 Giant Crystal", prop_mailbox: "📮 Cute Mailbox", prop_piano: "🎹 Mini Piano", prop_balloon: "🎈 Balloons",
			prop_kotatsu: "🍵 Kotatsu", prop_neon_heart: "💖 Neon Heart", prop_telescope: "🔭 Telescope", prop_plush_pile: "🧸 Plush Stack", prop_ramen_stand: "🍜 Ramen Stall", prop_swing: "🎠 Swing Set",
			prop_xmas_tree: "🎄 Christmas Tree", prop_gift_pile: "🎁 Gift Pile", prop_dj_booth: "🎧 DJ Booth", prop_bookshelf: "📚 Bookshelf", prop_hammock: "🌴 Hammock", prop_street_lamp: "💡 Street Lamp",
			prop_hot_spring: "♨️ Hot Spring", prop_gacha_machine: "🎰 Gacha Machine", prop_coffee_cart: "☕ Coffee Cart", prop_photo_booth: "📷 Photo Booth", prop_cherry_arch: "🌸 Flower Arch", prop_cat_tree: "🐱 Cat Tower", prop_fireworks_crate: "🎇 Fireworks Box", prop_moon_chair: "🌙 Moon Seat",
			prop_ice_cream_cart: "🍦 Ice Cream Cart", prop_shrine_bell: "🔔 Shrine Bell", prop_gaming_desk: "🖥️ Gaming Setup", prop_campfire_pot: "🍲 Soup Cauldron", prop_jukebox: "📻 Retro Jukebox", prop_bamboo_grove: "🎋 Bamboo Grove", prop_ferris_mini: "🎡 Mini Ferris", prop_treasure_chest: "👑 Treasure Chest", prop_picnic_blanket: "🍓 Picnic Mat", prop_neon_arch: "🌈 Rainbow Arch",
			prop_mini_castle: "🏰 Mini Castle", prop_flower_bed: "🌷 Flower Bed", prop_sushi_bar: "🍣 Sushi Bar", prop_neon_sign: "⚡ Neon Sign", prop_giant_donut: "🍩 Giant Donut", prop_harp_stand: "🎻 Golden Harp", prop_drink_cooler: "🥤 Drink Cooler", prop_wizard_table: "🔮 Alchemy Desk", prop_skate_ramp: "🛹 Mini Ramp", prop_toy_rocket: "🚀 Toy Rocket",
			profPropsSearch: "🔍 Search props...", profPropsNoMatch: "No matching props."
		},
		ja: {
			profileBtnTooltip: "プロフィール・実績",
			profTitle: "カード・実績",
			profTabCard: "👤 カード",
			profTabProps: "🏕️ 小道具",
			profTabAch: "🏆 実績",
			profBioPlaceholder: "自己紹介を書こう...",
			profTitleLabel: "称号",
			profClearProp: "小道具を全消去",
			profSignPlaceholder: "看板テキスト(16文字)",
			profAchUnlocked: "実績解除！",
			profThemeLabel: "テーマ",
			profTitleColorLabel: "称号スタイル",
			profAvatarLabel: "アイコン",
			profShowOverhead: "頭上に称号を表示",
			profUndoProp: "戻す",
			profTabOutfits: "👗 衣装",
			profPropsSync: "他人の小道具を表示",
			profSave: "保存",
			profApply: "適用",
			profNearbyCards: "近くのカード (右クリック)",
			profPropsTitle: "配置できる3D小道具",
			profPropTooClose: "他の小道具と近すぎます！",
			profSlot: "スロット",
			profEmpty: "空き",
			profAchAll: "すべて",
			profAchDone: "達成済",
			profAchLocked: "未達成",
			theme_darknet: "DarkNet", theme_gold: "ロイヤルゴールド", theme_cyber: "サイバー", theme_sakura: "桜", theme_midnight: "ミッドナイト", theme_emerald: "エメラルド",
			tcol_pink: "ピンク", tcol_gold: "ゴールド", tcol_cyan: "シアン", tcol_emerald: "エメラルド", tcol_purple: "パープル", tcol_crimson: "クリムゾン", tcol_rainbow: "レインボー", tcol_glitch: "グリッチ",
			prop_campfire: "🔥 焚き火", prop_chair: "🪑 椅子", prop_picnic: "🧺 ピクニック机", prop_sign: "📌 看板", prop_tent: "⛺ テント",
			prop_sakura: "🌸 桜の木", prop_lantern: "🏮 提灯", prop_bench: "🛋️ ベンチ", prop_arcade: "🕹️ アーケード", prop_stage: "🎤 ミニステージ",
			prop_snowman: "⛄ 雪だるま", prop_cake: "🎂 ケーキ", prop_fountain: "⛲ 噴水", prop_torii: "⛩️ 鳥居", prop_vending: "🥤 自販機",
			prop_parasol: "⛱️ パラソル", prop_crystal: "💎 巨大結晶", prop_mailbox: "📮 ポスト", prop_piano: "🎹 ミニピアノ", prop_balloon: "🎈 風船",
			prop_kotatsu: "🍵 こたつ", prop_neon_heart: "💖 ネオンハート", prop_telescope: "🔭 望遠鏡", prop_plush_pile: "🧸 ぬいぐるみ山", prop_ramen_stand: "🍜 ラーメン屋台", prop_swing: "🎠 ブランコ",
			prop_xmas_tree: "🎄 クリスマスツリー", prop_gift_pile: "🎁 プレゼントの山", prop_dj_booth: "🎧 DJブース", prop_bookshelf: "📚 本棚", prop_hammock: "🌴 ハンモック", prop_street_lamp: "💡 街灯",
			prop_hot_spring: "♨️ 露天風呂", prop_gacha_machine: "🎰 ガチャマシーン", prop_coffee_cart: "☕ コーヒー屋台", prop_photo_booth: "📷 プリクラ", prop_cherry_arch: "🌸 花のアーチ", prop_cat_tree: "🐱 キャットタワー", prop_fireworks_crate: "🎇 花火箱", prop_moon_chair: "🌙 三日月チェア",
			prop_ice_cream_cart: "🍦 アイス屋台", prop_shrine_bell: "🔔 賽銭箱・鈴", prop_gaming_desk: "🖥️ ゲーミング机", prop_campfire_pot: "🍲 焚き火鍋", prop_jukebox: "📻 ジュークボックス", prop_bamboo_grove: "🎋 竹林", prop_ferris_mini: "🎡 ミニ観覧車", prop_treasure_chest: "👑 宝箱", prop_picnic_blanket: "🍓 ピクニックシート", prop_neon_arch: "🌈 虹のアーチ",
			prop_mini_castle: "🏰 ミニお城", prop_flower_bed: "🌷 花壇", prop_sushi_bar: "🍣 寿司カウンター", prop_neon_sign: "⚡ ネオン看板", prop_giant_donut: "🍩 巨大ドーナツ", prop_harp_stand: "🎻 黄金ハープ", prop_drink_cooler: "🥤 クーラーボックス", prop_wizard_table: "🔮 錬金術デスク", prop_skate_ramp: "🛹 ミニランプ", prop_toy_rocket: "🚀 ミニロケット",
			profPropsSearch: "🔍 小道具を検索...", profPropsNoMatch: "一致する小道具がありません。"
		},
		ko: {
			profileBtnTooltip: "프로필 · 업적",
			profTitle: "카드 · 업적",
			profTabCard: "👤 카드",
			profTabProps: "🏕️ 소품",
			profTabAch: "🏆 업적",
			profBioPlaceholder: "짧은 소개를 입력하세요...",
			profTitleLabel: "칭호",
			profClearProp: "모두 제거",
			profSignPlaceholder: "표지판 텍스트(16자)",
			profAchUnlocked: "업적 달성!",
			profThemeLabel: "카드 테마",
			profTitleColorLabel: "칭호 스타일",
			profAvatarLabel: "아바타",
			profShowOverhead: "머리 위에 칭호 표시",
			profUndoProp: "실행 취소",
			profTabOutfits: "👗 코디",
			profPropsSync: "다른 유저 소품 보기",
			profSave: "저장",
			profApply: "적용",
			profNearbyCards: "주변 카드 (우클릭)",
			profPropsTitle: "배치형 3D 소품",
			profPropTooClose: "다른 소품과 너무 가깝습니다!",
			profSlot: "슬롯",
			profEmpty: "비어있음",
			profAchAll: "전체",
			profAchDone: "달성",
			profAchLocked: "미달성",
			theme_darknet: "DarkNet", theme_gold: "로얄 골드", theme_cyber: "사이버", theme_sakura: "벚꽃", theme_midnight: "미드나잇", theme_emerald: "에메랄드",
			tcol_pink: "핑크", tcol_gold: "골드", tcol_cyan: "시안", tcol_emerald: "에메랄드", tcol_purple: "퍼플", tcol_crimson: "크림슨", tcol_rainbow: "레인보우", tcol_glitch: "글리치",
			prop_campfire: "🔥 모닥불", prop_chair: "🪑 의자", prop_picnic: "🧺 피크닉 테이블", prop_sign: "📌 표지판", prop_tent: "⛺ 텐트",
			prop_sakura: "🌸 벚꽃나무", prop_lantern: "🏮 종이 등불", prop_bench: "🛋️ 벤치", prop_arcade: "🕹️ 오락기", prop_stage: "🎤 미니 무대",
			prop_snowman: "⛄ 미니 눈사람", prop_cake: "🎂 파티 케이크", prop_fountain: "⛲ 분수대", prop_torii: "⛩️ 도리이", prop_vending: "🥤 자판기",
			prop_parasol: "⛱️ 파라솔", prop_crystal: "💎 거대 수정", prop_mailbox: "📮 우체통", prop_piano: "🎹 미니 피아노", prop_balloon: "🎈 풍선",
			prop_kotatsu: "🍵 코타츠", prop_neon_heart: "💖 네온 하트", prop_telescope: "🔭 망원경", prop_plush_pile: "🧸 인형 더미", prop_ramen_stand: "🍜 라멘 포장마차", prop_swing: "🎠 그네",
			prop_xmas_tree: "🎄 크리스마스 트리", prop_gift_pile: "🎁 선물 더미", prop_dj_booth: "🎧 DJ 부스", prop_bookshelf: "📚 책장", prop_hammock: "🌴 해먹", prop_street_lamp: "💡 가로등",
			prop_hot_spring: "♨️ 노천 온천", prop_gacha_machine: "🎰 가챠 머신", prop_coffee_cart: "☕ 커피 카트", prop_photo_booth: "📷 포토부스", prop_cherry_arch: "🌸 꽃 아치", prop_cat_tree: "🐱 캣타워", prop_fireworks_crate: "🎇 폭죽 상자", prop_moon_chair: "🌙 초승달 의자",
			prop_ice_cream_cart: "🍦 아이스크림 카트", prop_shrine_bell: "🔔 신사 종", prop_gaming_desk: "🖥️ 게이밍 책상", prop_campfire_pot: "🍲 캠핑 가마솥", prop_jukebox: "📻 주크박스", prop_bamboo_grove: "🎋 대나무 숲", prop_ferris_mini: "🎡 미니 관람차", prop_treasure_chest: "👑 보물 상자", prop_picnic_blanket: "🍓 피크닉 매트", prop_neon_arch: "🌈 무지개 아치",
			prop_mini_castle: "🏰 미니 성", prop_flower_bed: "🌷 화단", prop_sushi_bar: "🍣 초밥 바", prop_neon_sign: "⚡ 네온 사인", prop_giant_donut: "🍩 거대 도넛", prop_harp_stand: "🎻 황금 하프", prop_drink_cooler: "🥤 아이스박스", prop_wizard_table: "🔮 연금술 책상", prop_skate_ramp: "🛹 미니 램프", prop_toy_rocket: "🚀 미니 로켓",
			profPropsSearch: "🔍 소품 검색...", profPropsNoMatch: "일치하는 소품이 없습니다."
		},
		"zh-TW": {
			profileBtnTooltip: "名片 · 成就",
			profTitle: "名片 · 成就",
			profTabCard: "👤 名片",
			profTabProps: "🏕️ 擺飾",
			profTabAch: "🏆 成就",
			profBioPlaceholder: "輸入簡短自我介紹...",
			profTitleLabel: "稱號",
			profClearProp: "全部移除",
			profSignPlaceholder: "告示牌文字(16字)",
			profAchUnlocked: "成就解鎖！",
			profThemeLabel: "名片主題",
			profTitleColorLabel: "稱號樣式",
			profAvatarLabel: "頭像",
			profShowOverhead: "頭頂顯示稱號",
			profUndoProp: "復原",
			profTabOutfits: "👗 穿搭",
			profPropsSync: "顯示其他玩家擺飾",
			profSave: "儲存",
			profApply: "套用",
			profNearbyCards: "附近名片 (右鍵點擊玩家)",
			profPropsTitle: "可放置 3D 擺飾",
			profPropTooClose: "離其他擺飾太近了！",
			profSlot: "欄位",
			profEmpty: "空白",
			profAchAll: "全部",
			profAchDone: "已解鎖",
			profAchLocked: "未解鎖",
			theme_darknet: "DarkNet", theme_gold: "皇家金", theme_cyber: "賽博", theme_sakura: "櫻花", theme_midnight: "午夜", theme_emerald: "翡翠",
			tcol_pink: "粉紅", tcol_gold: "金色", tcol_cyan: "青色", tcol_emerald: "翡翠", tcol_purple: "紫色", tcol_crimson: "緋紅", tcol_rainbow: "彩虹", tcol_glitch: "故障風",
			prop_campfire: "🔥 營火", prop_chair: "🪑 椅子", prop_picnic: "🧺 野餐桌", prop_sign: "📌 告示牌", prop_tent: "⛺ 帳篷",
			prop_sakura: "🌸 櫻花樹", prop_lantern: "🏮 燈籠", prop_bench: "🛋️ 長椅", prop_arcade: "🕹️ 街機", prop_stage: "🎤 迷你舞台",
			prop_snowman: "⛄ 雪人", prop_cake: "🎂 派對蛋糕", prop_fountain: "⛲ 噴水池", prop_torii: "⛩️ 鳥居", prop_vending: "🥤 販賣機",
			prop_parasol: "⛱️ 遮陽傘", prop_crystal: "💎 巨型水晶", prop_mailbox: "📮 郵筒", prop_piano: "🎹 迷你鋼琴", prop_balloon: "🎈 氣球",
			prop_kotatsu: "🍵 暖桌", prop_neon_heart: "💖 霓虹愛心", prop_telescope: "🔭 望遠鏡", prop_plush_pile: "🧸 玩偶堆", prop_ramen_stand: "🍜 拉麵攤", prop_swing: "🎠 鞦韆",
			prop_xmas_tree: "🎄 聖誕樹", prop_gift_pile: "🎁 禮物堆", prop_dj_booth: "🎧 DJ台", prop_bookshelf: "📚 書架", prop_hammock: "🌴 吊床", prop_street_lamp: "💡 路燈",
			prop_hot_spring: "♨️ 露天溫泉", prop_gacha_machine: "🎰 扭蛋機", prop_coffee_cart: "☕ 咖啡餐車", prop_photo_booth: "📷 拍貼機", prop_cherry_arch: "🌸 花朵拱門", prop_cat_tree: "🐱 貓跳台", prop_fireworks_crate: "🎇 煙火箱", prop_moon_chair: "🌙 新月座椅",
			prop_ice_cream_cart: "🍦 冰淇淋車", prop_shrine_bell: "🔔 神社搖鈴", prop_gaming_desk: "🖥️ 電競桌", prop_campfire_pot: "🍲 營火燉鍋", prop_jukebox: "📻 復古點唱機", prop_bamboo_grove: "🎋 竹林", prop_ferris_mini: "🎡 迷你摩天輪", prop_treasure_chest: "👑 寶箱", prop_picnic_blanket: "🍓 野餐墊", prop_neon_arch: "🌈 彩虹拱門",
			prop_mini_castle: "🏰 迷你城堡", prop_flower_bed: "🌷 花圃", prop_sushi_bar: "🍣 壽司吧", prop_neon_sign: "⚡ 霓虹立牌", prop_giant_donut: "🍩 巨型甜甜圈", prop_harp_stand: "🎻 黃金豎琴", prop_drink_cooler: "🥤 冰桶", prop_wizard_table: "🔮 煉金術桌", prop_skate_ramp: "🛹 滑板坡道", prop_toy_rocket: "🚀 迷你火箭",
			profPropsSearch: "🔍 搜尋道具...", profPropsNoMatch: "沒有符合的道具。"
		},
		"zh-CN": {
			profileBtnTooltip: "名片 · 成就",
			profTitle: "名片 · 成就",
			profTabCard: "👤 名片",
			profTabProps: "🏕️ 摆饰",
			profTabAch: "🏆 成就",
			profBioPlaceholder: "输入简短自我介绍...",
			profTitleLabel: "称号",
			profClearProp: "全部移除",
			profSignPlaceholder: "告示牌文字(16字)",
			profAchUnlocked: "成就解锁！",
			profThemeLabel: "名片主题",
			profTitleColorLabel: "称号样式",
			profAvatarLabel: "头像",
			profShowOverhead: "头顶显示称号",
			profUndoProp: "撤销",
			profTabOutfits: "👗 穿搭",
			profPropsSync: "显示其他玩家摆饰",
			profSave: "保存",
			profApply: "应用",
			profNearbyCards: "附近名片 (右键点击玩家)",
			profPropsTitle: "可放置 3D 摆饰",
			profPropTooClose: "离其他摆饰太近了！",
			profSlot: "栏位",
			profEmpty: "空白",
			profAchAll: "全部",
			profAchDone: "已解锁",
			profAchLocked: "未解锁",
			theme_darknet: "DarkNet", theme_gold: "皇家金", theme_cyber: "赛博", theme_sakura: "樱花", theme_midnight: "午夜", theme_emerald: "翡翠",
			tcol_pink: "粉红", tcol_gold: "金色", tcol_cyan: "青色", tcol_emerald: "翡翠", tcol_purple: "紫色", tcol_crimson: "绯红", tcol_rainbow: "彩虹", tcol_glitch: "故障风",
			prop_campfire: "🔥 营火", prop_chair: "🪑 椅子", prop_picnic: "🧺 野餐桌", prop_sign: "📌 告示牌", prop_tent: "⛺ 帐篷",
			prop_sakura: "🌸 樱花树", prop_lantern: "🏮 灯笼", prop_bench: "🛋️ 长椅", prop_arcade: "🕹️ 街机", prop_stage: "🎤 迷你舞台",
			prop_snowman: "⛄ 雪人", prop_cake: "🎂 派对蛋糕", prop_fountain: "⛲ 喷水池", prop_torii: "⛩️ 鸟居", prop_vending: "🥤 贩卖机",
			prop_parasol: "⛱️ 遮阳伞", prop_crystal: "💎 巨型水晶", prop_mailbox: "📮 邮筒", prop_piano: "🎹 迷你钢琴", prop_balloon: "🎈 气球",
			prop_kotatsu: "🍵 暖桌", prop_neon_heart: "💖 霓虹爱心", prop_telescope: "🔭 望远镜", prop_plush_pile: "🧸 玩偶堆", prop_ramen_stand: "🍜 拉面摊", prop_swing: "🎠 秋千",
			prop_xmas_tree: "🎄 圣诞树", prop_gift_pile: "🎁 礼物堆", prop_dj_booth: "🎧 DJ台", prop_bookshelf: "📚 书架", prop_hammock: "🌴 吊床", prop_street_lamp: "💡 路灯",
			prop_hot_spring: "♨️ 露天温泉", prop_gacha_machine: "🎰 扭蛋机", prop_coffee_cart: "☕ 咖啡餐车", prop_photo_booth: "📷 大头贴机", prop_cherry_arch: "🌸 花朵拱门", prop_cat_tree: "🐱 猫爬架", prop_fireworks_crate: "🎇 烟花箱", prop_moon_chair: "🌙 新月座椅",
			prop_ice_cream_cart: "🍦 冰淇淋车", prop_shrine_bell: "🔔 神社摇铃", prop_gaming_desk: "🖥️ 电竞桌", prop_campfire_pot: "🍲 营火炖锅", prop_jukebox: "📻 复古点唱机", prop_bamboo_grove: "🎋 竹林", prop_ferris_mini: "🎡 迷你摩天轮", prop_treasure_chest: "👑 宝箱", prop_picnic_blanket: "🍓 野餐垫", prop_neon_arch: "🌈 彩虹拱门",
			prop_mini_castle: "🏰 迷你城堡", prop_flower_bed: "🌷 花圃", prop_sushi_bar: "🍣 寿司吧", prop_neon_sign: "⚡ 霓虹立牌", prop_giant_donut: "🍩 巨型甜甜圈", prop_harp_stand: "🎻 黄金竖琴", prop_drink_cooler: "🥤 冰桶", prop_wizard_table: "🔮 炼金术桌", prop_skate_ramp: "🛹 滑板坡道", prop_toy_rocket: "🚀 迷你火箭",
			profPropsSearch: "🔍 搜索道具...", profPropsNoMatch: "没有匹配的道具。"
		},
		"es-419": {
			profileBtnTooltip: "Tarjeta y Logros",
			profTitle: "Tarjeta · Logros",
			profTabCard: "👤 Tarjeta",
			profTabProps: "🏕️ Props",
			profTabAch: "🏆 Logros",
			profBioPlaceholder: "Escribe una bio corta...",
			profTitleLabel: "Título",
			profClearProp: "Quitar todo",
			profSignPlaceholder: "Texto cartel (máx 16)",
			profAchUnlocked: "¡Logro desbloqueado!",
			profThemeLabel: "Tema",
			profTitleColorLabel: "Estilo título",
			profAvatarLabel: "Avatar",
			profShowOverhead: "Mostrar título sobre cabeza",
			profUndoProp: "Deshacer",
			profTabOutfits: "👗 Outfits",
			profPropsSync: "Ver props de otros",
			profSave: "Guardar",
			profApply: "Aplicar",
			profNearbyCards: "Tarjetas cercanas (Clic derecho)",
			profPropsTitle: "Props 3D Colocables",
			profPropTooClose: "¡Demasiado cerca de otro prop!",
			profSlot: "Espacio",
			profEmpty: "Vacío",
			profAchAll: "Todos",
			profAchDone: "Logrados",
			profAchLocked: "Bloqueados",
			theme_darknet: "DarkNet", theme_gold: "Oro Real", theme_cyber: "Cyber", theme_sakura: "Sakura", theme_midnight: "Medianoche", theme_emerald: "Esmeralda",
			tcol_pink: "Rosa", tcol_gold: "Oro", tcol_cyan: "Cian", tcol_emerald: "Esmeralda", tcol_purple: "Púrpura", tcol_crimson: "Carmesí", tcol_rainbow: "Arcoíris", tcol_glitch: "Glitch",
			prop_campfire: "🔥 Fogata", prop_chair: "🪑 Silla", prop_picnic: "🧺 Mesa Picnic", prop_sign: "📌 Cartel", prop_tent: "⛺ Carpa",
			prop_sakura: "🌸 Árbol Sakura", prop_lantern: "🏮 Farol", prop_bench: "🛋️ Banca", prop_arcade: "🕹️ Arcade", prop_stage: "🎤 Mini Escenario",
			prop_snowman: "⛄ Muñeco de Nieve", prop_cake: "🎂 Pastel", prop_fountain: "⛲ Fuente", prop_torii: "⛩️ Torii", prop_vending: "🥤 Expendedora",
			prop_parasol: "⛱️ Parasol", prop_crystal: "💎 Cristal", prop_mailbox: "📮 Buzón", prop_piano: "🎹 Mini Piano", prop_balloon: "🎈 Globos",
			prop_kotatsu: "🍵 Kotatsu", prop_neon_heart: "💖 Corazón Neón", prop_telescope: "🔭 Telescopio", prop_plush_pile: "🧸 Pila Peluches", prop_ramen_stand: "🍜 Puesto Ramen", prop_swing: "🎠 Columpio",
			prop_xmas_tree: "🎄 Árbol Navideño", prop_gift_pile: "🎁 Regalos", prop_dj_booth: "🎧 Cabina DJ", prop_bookshelf: "📚 Librero", prop_hammock: "🌴 Hamaca", prop_street_lamp: "💡 Farola",
			prop_hot_spring: "♨️ Aguas Termales", prop_gacha_machine: "🎰 Máquina Gacha", prop_coffee_cart: "☕ Carrito Café", prop_photo_booth: "📷 Cabina Foto", prop_cherry_arch: "🌸 Arco Floral", prop_cat_tree: "🐱 Torre Gato", prop_fireworks_crate: "🎇 Caja Fuegos", prop_moon_chair: "🌙 Silla Luna",
			prop_ice_cream_cart: "🍦 Carrito Helados", prop_shrine_bell: "🔔 Campana Templo", prop_gaming_desk: "🖥️ Setup Gamer", prop_campfire_pot: "🍲 Caldero Fuego", prop_jukebox: "📻 Rockola Retro", prop_bamboo_grove: "🎋 Bosque Bambú", prop_ferris_mini: "🎡 Mini Rueda", prop_treasure_chest: "👑 Cofre Tesoro", prop_picnic_blanket: "🍓 Mantel Picnic", prop_neon_arch: "🌈 Arcoíris",
			prop_mini_castle: "🏰 Mini Castillo", prop_flower_bed: "🌷 Macetero", prop_sushi_bar: "🍣 Barra Sushi", prop_neon_sign: "⚡ Letrero Neón", prop_giant_donut: "🍩 Dona Gigante", prop_harp_stand: "🎻 Arpa Dorada", prop_drink_cooler: "🥤 Hielera", prop_wizard_table: "🔮 Mesa Alquimia", prop_skate_ramp: "🛹 Rampa Skate", prop_toy_rocket: "🚀 Mini Cohete",
			profPropsSearch: "🔍 Buscar props...", profPropsNoMatch: "No hay props coincidentes."
		}
	};

	function tPr(key) {
		const lang = (typeof spkmodLang === "string" && spkmodLang) ? spkmodLang : "en";
		const tr = (typeof spkmodTranslations !== "undefined" && spkmodTranslations) ? spkmodTranslations : {};
		return (tr[lang] && tr[lang][key])
			|| (PROF_I18N[lang] && PROF_I18N[lang][key])
			|| (tr.en && tr.en[key])
			|| (PROF_I18N.en && PROF_I18N.en[key])
			|| key;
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
		{ id: "collector80", icon: "👑", name: "Speaki Legend", desc: "Unlock 80 achievements", title: "Speaki Legend" }
	];

	function getSpecialTitles(playerName) {
		const out = [];
		const lower = String(playerName || "").trim().toLowerCase();
		if (lower === "glas") {
			out.push({ icon: "🛠️", title: "Mod Dev" });
		}
		if (typeof window.spkmodIsVipUser === "function" && window.spkmodIsVipUser(playerName)) {
			out.push({ icon: "👑", title: "VIP" });
		}
		return out;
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

	const STATUS_I18N = {
		en: { afk: "☕ AFK", sleeping: "💤 Sleeping", lfp: "⚔️ LFP", photo: "📸 Photo", music: "🎧 Music", chill: "✨ Chill", busy: "🔴 Busy" },
		ja: { afk: "☕ 離席中", sleeping: "💤 睡眠中", lfp: "⚔️ PT募集", photo: "📸 撮影中", music: "🎧 音楽中", chill: "✨ まったり", busy: "🔴 取り込み中" },
		ko: { afk: "☕ 자리비움", sleeping: "💤 수면 중", lfp: "⚔️ 파티구함", photo: "📸 촬영 중", music: "🎧 음악 감상", chill: "✨ 휴식 중", busy: "🔴 바쁨" },
		"zh-TW": { afk: "☕ 暫離", sleeping: "💤 睡覺中", lfp: "⚔️ 徵隊友", photo: "📸 拍照中", music: "🎧 聽音樂", chill: "✨ 放鬆中", busy: "🔴 忙碌中" },
		"zh-CN": { afk: "☕ 暂离", sleeping: "💤 睡觉中", lfp: "⚔️ 找队友", photo: "📸 拍照中", music: "🎧 听音乐", chill: "✨ 放松中", busy: "🔴 忙碌中" },
		"es-419": { afk: "☕ AFK", sleeping: "💤 Durmiendo", lfp: "⚔️ Buscando PT", photo: "📸 Foto", music: "🎧 Música", chill: "✨ Relax", busy: "🔴 Ocupado" }
	};

	const TITLE_I18N = {
		"Mod Developer": { ja: "Mod開発者", ko: "모드 개발자", "zh-TW": "模組開發者", "zh-CN": "模组开发者", "es-419": "Desarrollador" },
		"VIP": { ja: "VIP", ko: "VIP", "zh-TW": "VIP", "zh-CN": "VIP", "es-419": "VIP" },
		"DarkNet Regular": { ja: "ダークネット常連", ko: "다크넷 단골", "zh-TW": "暗網常客", "zh-CN": "暗网常客", "es-419": "Habitual DarkNet" },
		"Street Musician": { ja: "路上ミュージシャン", ko: "거리의 악사", "zh-TW": "街頭樂手", "zh-CN": "街头乐手", "es-419": "Músico Callejero" },
		"Maestro": { ja: "マエストロ", ko: "마에스트로", "zh-TW": "音樂大師", "zh-CN": "音乐大师", "es-419": "Maestro" },
		"Trickcal Fan": { ja: "トリッカルファン", ko: "트릭컬 팬", "zh-TW": "嘟嘟臉粉", "zh-CN": "嘟嘟脸粉", "es-419": "Fan de Trickcal" },
		"Photographer": { ja: "カメラマン", ko: "사진가", "zh-TW": "攝影師", "zh-CN": "摄影师", "es-419": "Fotógrafo" },
		"Sky Weaver": { ja: "天候の魔導士", ko: "날씨 술사", "zh-TW": "司天法師", "zh-CN": "司天法师", "es-419": "Tejecielos" },
		"Lucky Roller": { ja: "幸運のダイサー", ko: "행운의 주사위", "zh-TW": "幸運骰手", "zh-CN": "幸运骰手", "es-419": "Suerte Suprema" },
		"High Roller": { ja: "ハイローラー", ko: "하이 롤러", "zh-TW": "賭神", "zh-CN": "赌神", "es-419": "Gran Apostador" },
		"Oracle": { ja: "預言者", ko: "신탁자", "zh-TW": "先知", "zh-CN": "先知", "es-419": "Oráculo" },
		"Card Shark": { ja: "カードシャーク", ko: "카드 타짜", "zh-TW": "撲克高手", "zh-CN": "扑克高手", "es-419": "As de Cartas" },
		"Life of the Party": { ja: "盛り上げ役", ko: "분위기 메이커", "zh-TW": "派對焦點", "zh-CN": "派对焦点", "es-419": "Alma de la Fiesta" },
		"Camp Builder": { ja: "キャンプビルダー", ko: "캠프 건축가", "zh-TW": "營地建造者", "zh-CN": "营地建造者", "es-419": "Constructor" },
		"Raid Fighter": { ja: "レイドファイター", ko: "레이드 전사", "zh-TW": "團隊戰士", "zh-CN": "团队战士", "es-419": "Guerrero de Raid" },
		"Social Butterfly": { ja: "社交家", ko: "사교왕", "zh-TW": "社交達人", "zh-CN": "社交达人", "es-419": "Alma Social" },
		"Stylist": { ja: "スタイリスト", ko: "스타일리스트", "zh-TW": "造型師", "zh-CN": "造型师", "es-419": "Estilista" },
		"Trendsetter": { ja: "流行の先駆け", ko: "트렌드세터", "zh-TW": "時尚指標", "zh-CN": "时尚指标", "es-419": "Icono de Moda" },
		"Speedster": { ja: "スピードスター", ko: "스피드스터", "zh-TW": "極速狂飆", "zh-CN": "极速狂飙", "es-419": "Velocista" },
		"Pet Tamer": { ja: "ペットテイマー", ko: "펫 조련사", "zh-TW": "馴寵師", "zh-CN": "驯宠师", "es-419": "Domador" },
		"Radiant": { ja: "輝きし者", ko: "찬란한 자", "zh-TW": "耀眼光芒", "zh-CN": "耀眼光芒", "es-419": "Radiante" },
		"DarkNet Agent": { ja: "ダークネット工作員", ko: "다크넷 요원", "zh-TW": "暗網特務", "zh-CN": "暗网特工", "es-419": "Agente DarkNet" },
		"Night Owl": { ja: "夜ふかし", ko: "올빼미", "zh-TW": "夜貓子", "zh-CN": "夜猫子", "es-419": "Búho Nocturno" },
		"Hatchling": { ja: "ひよっこ", ko: "병아리", "zh-TW": "小雛鳥", "zh-CN": "小雏鸟", "es-419": "Novato" },
		"Rookie": { ja: "ルーキー", ko: "루키", "zh-TW": "菜鳥", "zh-CN": "菜鸟", "es-419": "Principiante" },
		"Pathfinder": { ja: "開拓者", ko: "개척자", "zh-TW": "開拓者", "zh-CN": "开拓者", "es-419": "Explorador" },
		"Adventurer": { ja: "冒険者", ko: "모험가", "zh-TW": "冒險家", "zh-CN": "冒险家", "es-419": "Aventurero" },
		"Vanguard": { ja: "先鋒", ko: "선봉대", "zh-TW": "先鋒", "zh-CN": "先锋", "es-419": "Vanguardia" },
		"Monatium Hero": { ja: "モナティアムの英雄", ko: "모나티엄의 영웅", "zh-TW": "莫納提亞姆英雄", "zh-CN": "莫纳提亚姆英雄", "es-419": "Héroe de Monatium" },
		"Arcane Master": { ja: "秘術師", ko: "비전 대가", "zh-TW": "秘法大師", "zh-CN": "秘法大师", "es-419": "Maestro Arcano" },
		"Elite": { ja: "エリート", ko: "엘리트", "zh-TW": "菁英", "zh-CN": "精英", "es-419": "Élite" },
		"Astral Knight": { ja: "星界騎士", ko: "성계 기사", "zh-TW": "星界騎士", "zh-CN": "星界骑士", "es-419": "Caballero Astral" },
		"Sovereign": { ja: "覇者", ko: "지배자", "zh-TW": "君王", "zh-CN": "君王", "es-419": "Soberano" },
		"Collector": { ja: "コレクター", ko: "수집가", "zh-TW": "收藏家", "zh-CN": "收藏家", "es-419": "Coleccionista" },
		"Grand Collector": { ja: "大コレクター", ko: "대수집가", "zh-TW": "大收藏家", "zh-CN": "大收藏家", "es-419": "Gran Coleccionista" },
		"Completionist": { ja: "コンプリート", ko: "완벽 수집가", "zh-TW": "完美主義", "zh-CN": "完美主义", "es-419": "Completista" },
		"Legend": { ja: "レジェンド", ko: "전설", "zh-TW": "傳說", "zh-CN": "传说", "es-419": "Leyenda" },
		"Grandmaster": { ja: "グランドマスター", ko: "그랜드마스터", "zh-TW": "宗師", "zh-CN": "宗师", "es-419": "Gran Maestro" },
		"Novice Hunter": { ja: "新米ハンター", ko: "초보 사냥꾼", "zh-TW": "新手獵人", "zh-CN": "新手猎人", "es-419": "Cazador Novato" },
		"Skirmisher": { ja: "遊撃兵", ko: "척후병", "zh-TW": "游擊兵", "zh-CN": "游击兵", "es-419": "Escaramuzador" },
		"Tracker": { ja: "追跡者", ko: "추적자", "zh-TW": "追蹤者", "zh-CN": "追踪者", "es-419": "Rastreador" },
		"Monster Hunter": { ja: "モンスターハンター", ko: "몬스터 헌터", "zh-TW": "魔物獵人", "zh-CN": "魔物猎人", "es-419": "Cazamonstruos" },
		"Centurion": { ja: "百人隊長", ko: "백인대장", "zh-TW": "百夫長", "zh-CN": "百夫长", "es-419": "Centurión" },
		"Slayer": { ja: "スレイヤー", ko: "슬레이어", "zh-TW": "斬殺者", "zh-CN": "斩杀者", "es-419": "Exterminador" },
		"Vanquisher": { ja: "征服者", ko: "정복자", "zh-TW": "征服者", "zh-CN": "征服者", "es-419": "Vencedor" },
		"Monster Bane": { ja: "魔の天敵", ko: "마물의 천적", "zh-TW": "魔物剋星", "zh-CN": "魔物克星", "es-419": "Azote de Monstruos" },
		"Apex Predator": { ja: "頂点捕食者", ko: "최상위 포식자", "zh-TW": "頂級掠食者", "zh-CN": "顶级掠食者", "es-419": "Depredador Alfa" },
		"Living Calamity": { ja: "生ける災厄", ko: "살아있는 재앙", "zh-TW": "行走天災", "zh-CN": "行走天灾", "es-419": "Calamidad Viva" },
		"Heavy Hitter": { ja: "剛腕", ko: "강타자", "zh-TW": "重擊手", "zh-CN": "重击手", "es-419": "Golpe Fuerte" },
		"Destroyer": { ja: "破壊神", ko: "파괴자", "zh-TW": "破壞者", "zh-CN": "破坏者", "es-419": "Destructor" },
		"World Breaker": { ja: "世界を砕く者", ko: "세계 파괴자", "zh-TW": "碎界者", "zh-CN": "碎界者", "es-419": "Rompemundos" },
		"Guardian": { ja: "守護者", ko: "수호자", "zh-TW": "守護者", "zh-CN": "守护者", "es-419": "Guardián" },
		"Merchant": { ja: "商人", ko: "상인", "zh-TW": "商人", "zh-CN": "商人", "es-419": "Mercader" },
		"Tycoon": { ja: "大富豪", ko: "재벌", "zh-TW": "大亨", "zh-CN": "大亨", "es-419": "Magnate" },
		"Millionaire": { ja: "億万長者", ko: "백만장자", "zh-TW": "百萬富翁", "zh-CN": "百万富翁", "es-419": "Millonario" },
		"Wanderer": { ja: "放浪者", ko: "방랑자", "zh-TW": "流浪者", "zh-CN": "流浪者", "es-419": "Errante" },
		"World Explorer": { ja: "世界探索者", ko: "세계 탐험가", "zh-TW": "世界探險家", "zh-CN": "世界探险家", "es-419": "Explorador Mundial" },
		"Duelist": { ja: "決闘者", ko: "결투가", "zh-TW": "決鬥者", "zh-CN": "决斗者", "es-419": "Duelista" },
		"Champion": { ja: "チャンピオン", ko: "챔피언", "zh-TW": "冠軍", "zh-CN": "冠军", "es-419": "Campeón" },
		"Duel Overlord": { ja: "決闘覇王", ko: "결투 패왕", "zh-TW": "決鬥霸主", "zh-CN": "决斗霸主", "es-419": "Señor del Duelo" },
		"Rhythm Star": { ja: "リズムスター", ko: "리듬 스타", "zh-TW": "節奏之星", "zh-CN": "节奏之星", "es-419": "Estrella del Ritmo" },
		"Five-Key Pro": { ja: "5鍵プロ", ko: "5키 프로", "zh-TW": "五鍵高手", "zh-CN": "五键高手", "es-419": "Pro de 5 Teclas" },
		"Virtuoso": { ja: "超絶技巧", ko: "비르투오소", "zh-TW": "演奏大師", "zh-CN": "演奏大师", "es-419": "Virtuoso" },
		"Perfectionist": { ja: "完璧主義者", ko: "완벽주의자", "zh-TW": "零失誤大師", "zh-CN": "零失误大师", "es-419": "Perfeccionista" },
		"Architect": { ja: "建築家", ko: "건축가", "zh-TW": "建築師", "zh-CN": "建筑师", "es-419": "Arquitecto" },
		"Fashionista": { ja: "ファッショニスタ", ko: "패셔니스타", "zh-TW": "時尚達人", "zh-CN": "时尚达人", "es-419": "Fashionista" },
		"Early Bird": { ja: "早起き鳥", ko: "아침형 인간", "zh-TW": "早起鳥", "zh-CN": "早起鸟", "es-419": "Madrugador" },
		"Storyteller": { ja: "語り部", ko: "이야기꾼", "zh-TW": "說書人", "zh-CN": "说书人", "es-419": "Narrador" },
		"Trendy": { ja: "トレンド", ko: "트렌디", "zh-TW": "潮流先鋒", "zh-CN": "潮流先锋", "es-419": "A la Moda" },
		"Inspector": { ja: "観察者", ko: "감시자", "zh-TW": "觀察家", "zh-CN": "观察家", "es-419": "Inspector" },
		"Party Starter": { ja: "パーティーメーカー", ko: "파티 스타터", "zh-TW": "派對啟動者", "zh-CN": "派对启动者", "es-419": "Rey de la Fiesta" },
		"Veteran": { ja: "ベテラン", ko: "베테랑", "zh-TW": "資深玩家", "zh-CN": "资深玩家", "es-419": "Veterano" },
		"Movie Goer": { ja: "映画ファン", ko: "영화 관객", "zh-TW": "影迷", "zh-CN": "影迷", "es-419": "Cinéfilo Novato" },
		"Popcorn Fan": { ja: "ポップコーン党", ko: "팝콘 매니아", "zh-TW": "爆米花達人", "zh-CN": "爆米花达人", "es-419": "Fan de Palomitas" },
		"Cinephile": { ja: "シネフィル", ko: "시네필", "zh-TW": "電影狂", "zh-CN": "电影狂", "es-419": "Cinéfilo" },
		"Film Critic": { ja: "映画評論家", ko: "영화 평론가", "zh-TW": "影評人", "zh-CN": "影评人", "es-419": "Crítico de Cine" },
		"Binge Watcher": { ja: "イッキ見マスター", ko: "정주행 마스터", "zh-TW": "追劇狂魔", "zh-CN": "追剧狂魔", "es-419": "Maratonero de Cine" },
		"Projectionist": { ja: "映写技師", ko: "영사 기사", "zh-TW": "放映師", "zh-CN": "放映师", "es-419": "Proyeccionista" },
		"Director": { ja: "映画監督", ko: "영화 감독", "zh-TW": "導演", "zh-CN": "导演", "es-419": "Director" },
		"Cinema Monarch": { ja: "映画界の覇王", ko: "시네마 군주", "zh-TW": "影城之王", "zh-CN": "影城之王", "es-419": "Monarca del Cine" },
		"Radio Fan": { ja: "ラジオリスナー", ko: "라디오 애청자", "zh-TW": "廣播迷", "zh-CN": "广播迷", "es-419": "Oyente de Radio" },
		"Audiophile": { ja: "オーディオ愛好家", ko: "오디오파일", "zh-TW": "發燒友", "zh-CN": "发烧友", "es-419": "Audiófilo" },
		"DJ Regular": { ja: "常連DJ", ko: "단골 DJ", "zh-TW": "DJ 常客", "zh-CN": "DJ 常客", "es-419": "DJ Habitual" },
		"Sound Master": { ja: "サウンドマスター", ko: "사운드 마스터", "zh-TW": "音律大師", "zh-CN": "音律大师", "es-419": "Maestro del Sonido" },
		"Radio Regular": { ja: "ラジオ常連", ko: "라디오 단골", "zh-TW": "電台常客", "zh-CN": "电台常客", "es-419": "Habitual de Radio" },
		"Sound Engineer": { ja: "音響技師", ko: "음향 엔지니어", "zh-TW": "音效工程師", "zh-CN": "音效工程师", "es-419": "Ingeniero de Audio" },
		"Broadcast Host": { ja: "パーソナリティ", ko: "라디오 DJ", "zh-TW": "廣播主持", "zh-CN": "广播主持", "es-419": "Locutor" },
		"Music Deity": { ja: "音楽神", ko: "음악의 신", "zh-TW": "音樂之神", "zh-CN": "音乐之神", "es-419": "Deidad Musical" },
		"Jam Veteran": { ja: "ジャム常連", ko: "잼 베테랑", "zh-TW": "合奏老手", "zh-CN": "合奏老手", "es-419": "Veterano del Jam" },
		"Band Legend": { ja: "伝説のバンド", ko: "전설의 밴드", "zh-TW": "傳奇樂手", "zh-CN": "传奇乐手", "es-419": "Leyenda de Banda" },
		"Dedicated": { ja: "熱心なプレイヤー", ko: "열정 플레이어", "zh-TW": "忠實玩家", "zh-CN": "忠实玩家", "es-419": "Dedicado" },
		"Marathoner": { ja: "マラソン勢", ko: "마라토너", "zh-TW": "馬拉松玩家", "zh-CN": "马拉松玩家", "es-419": "Maratonista" },
		"Mythic": { ja: "神話級", ko: "신화급", "zh-TW": "神話", "zh-CN": "神话", "es-419": "Mítico" },
		"Speaki Legend": { ja: "スピーキーの伝説", ko: "스피키 전설", "zh-TW": "史皮基傳說", "zh-CN": "史皮基传说", "es-419": "Leyenda Speaki" }
	};

	function localizeStatus(statusKey) {
		if (!statusKey || !STATUS_BADGES[statusKey]) return "";
		const lang = (typeof spkmodLang === "string" && spkmodLang) ? spkmodLang : "en";
		return (STATUS_I18N[lang] && STATUS_I18N[lang][statusKey]) || STATUS_BADGES[statusKey];
	}
	function localizeTitle(rawTitle) {
		const clean = rawTitle ? String(rawTitle).trim() : "";
		if (!clean) return "";
		const lang = (typeof spkmodLang === "string" && spkmodLang) ? spkmodLang : "en";
		if (lang === "en") return clean;
		return (TITLE_I18N[clean] && TITLE_I18N[clean][lang]) || clean;
	}
	window.spkmodLocalizeStatus = localizeStatus;
	window.spkmodLocalizeTitle = localizeTitle;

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

	const remoteTitles = new Map(); // key -> { playerId, username, level, title, color, status, theme, avatar, bio, achCount }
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
	function checkPassiveAchievements() {
		ensureStandingQuestsLoaded();
		const nowMs = Date.now();
		const deltaSec = Math.max(0, Math.min(30, Math.round((nowMs - lastPassiveTickAt) / 1000)));
		lastPassiveTickAt = nowMs;
		const bgmSrc = typeof spkmodBgmSuppressSources !== "undefined" ? spkmodBgmSuppressSources : null;
		if (deltaSec > 0 && bgmSrc?.cinema) {
			const cSec = (parseInt(lsGet("spkmod-cinema-watch-sec", "0"), 10) || 0) + deltaSec;
			lsSet("spkmod-cinema-watch-sec", String(cSec));
			if (cSec >= 300) unlockAchievement("cinema_5m");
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
	}

	function unlockAchievement(id) {
		if (!id || unlocked.has(id)) return false;
		const ach = ACHIEVEMENTS.find(a => a.id === id);
		if (!ach) return false;
		unlocked.add(id);
		saveAchievements();
		showAchToast(ach);
		const broadcastAch = (aObj) => {
			try {
				const ctx = getRoomCtx();
				const label = `${ctx.username || "Player"} unlocked ${aObj.icon} ${aObj.name} (${unlocked.size}/${ACHIEVEMENTS.length})`;
				window.spkmodPushEvent?.("ach", aObj.icon, label);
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
		broadcastAch(ach);
		for (const [minCount, cid, delay] of [[5, "collector", 400], [10, "collector10", 650], [20, "collector20", 900], [35, "collector35", 1150], [50, "collector50", 1400], [65, "collector65", 1650], [80, "collector80", 1900]]) {
			if (id !== cid && unlocked.size >= minCount && !unlocked.has(cid)) {
				const cAch = ACHIEVEMENTS.find(a => a.id === cid);
				if (cAch) {
					unlocked.add(cid);
					saveAchievements();
					setTimeout(() => { showAchToast(cAch); broadcastAch(cAch); }, delay);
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

	function createTitleSprite(THREE, title, colorKey, statusKey = "", yOffset = 2.55) {
		const style = TITLE_COLORS[colorKey] || TITLE_COLORS.pink;
		const canvas = document.createElement("canvas");
		canvas.width = 512;
		canvas.height = 96;
		const ctx = canvas.getContext("2d");
		ctx.clearRect(0, 0, 512, 96);

		const sBadge = statusKey ? localizeStatus(statusKey) : "";
		const locTitle = title ? localizeTitle(title) : "";
		const tText = locTitle ? `« ${String(locTitle).slice(0, 22)} »` : "";
		const text = (sBadge && tText) ? `${sBadge} · ${tText}` : (tText || sBadge);
		ctx.font = "900 30px sans-serif";
		const metrics = ctx.measureText(text);
		const padX = 28;
		const pillW = Math.min(496, Math.max(160, Math.ceil(metrics.width + padX * 2)));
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

		ctx.textAlign = "center";
		ctx.textBaseline = "middle";
		if (style.glitch && tText) {
			ctx.fillStyle = "#ec4899";
			ctx.fillText(text, 256 - 2, 48);
			ctx.fillStyle = "#22d3ee";
			ctx.fillText(text, 256 + 2, 48);
			ctx.fillStyle = "#ffffff";
			ctx.fillText(text, 256, 48);
		} else if (style.rainbow && tText) {
			const grad = ctx.createLinearGradient(px + 20, 0, px + pillW - 20, 0);
			grad.addColorStop(0, "#fda4af");
			grad.addColorStop(0.25, "#fde68a");
			grad.addColorStop(0.5, "#6ee7b7");
			grad.addColorStop(0.75, "#7dd3fc");
			grad.addColorStop(1, "#d8b4fe");
			ctx.fillStyle = grad;
			ctx.fillText(text, 256, 48);
		} else if (Array.isArray(style.grad) && style.grad.length >= 2 && tText) {
			if (style.glow) {
				ctx.shadowColor = style.glow;
				ctx.shadowBlur = 12;
			}
			const grad = ctx.createLinearGradient(px + 20, 0, px + pillW - 20, 0);
			style.grad.forEach((c, i) => grad.addColorStop(i / (style.grad.length - 1), c));
			ctx.fillStyle = grad;
			ctx.fillText(text, 256, 48);
		} else {
			ctx.shadowColor = style.glow || "rgba(0,0,0,0.9)";
			ctx.shadowBlur = style.glow ? 12 : 6;
			ctx.fillStyle = (!tText && sBadge) ? "#fef08a" : style.fg;
			ctx.fillText(text, 256, 48);
		}

		const tex = new THREE.CanvasTexture(canvas);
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
		const clean = title ? String(title).trim().slice(0, 28) : "";
		const cleanStatus = (statusKey && STATUS_BADGES[statusKey]) ? statusKey : "";
		if (!clean && !cleanStatus) {
			if (existing) {
				disposeSprite(existing.sprite);
				attachedSprites.delete(container);
			}
			return;
		}
		const lang = (typeof spkmodLang === "string" && spkmodLang) ? spkmodLang : "en";
		const sig = `${lang}:${colorKey}:${cleanStatus}:${clean}`;
		if (existing && existing.sig === sig && existing.sprite.parent === container) {
			existing.sprite.position.y = yOffset;
			existing.sprite.visible = true;
			return;
		}
		if (existing) disposeSprite(existing.sprite);
		const sprite = createTitleSprite(THREE, clean, colorKey, cleanStatus, yOffset);
		container.add(sprite);
		attachedSprites.set(container, { sprite, sig });
	}

	function syncOverheadTitles() {
		if (window.spkmodSocialFxEnabled === false) {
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
		if (rpMap && typeof rpMap.forEach === "function" && remoteTitles.size > 0) {
			rpMap.forEach((rp, key) => {
				const container = rp && rp.container;
				if (!container) return;
				const pid = String(rp.info?.id || rp.id || key || "").trim();
				const uname = String(rp.info?.name || rp.name || "").trim().toLowerCase();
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

	function getRoomCtx() {
		const gs = typeof gameState !== "undefined" ? gameState : window.gameState;
		const username = (gs && gs.myPlayerName) ? String(gs.myPlayerName).trim() : (lsGet("spkmod-last-player-name", ""));
		const playerId = (gs && gs.myPlayerId) ? String(gs.myPlayerId).trim() : (lsGet("spkmod-last-player-id", ""));
		const level = (gs && gs.myStat && gs.myStat.level) ? Math.max(1, parseInt(gs.myStat.level, 10) || 1) : 1;
		const channel = Math.max(1, Math.min(99, parseInt(gs?.currentChannel ?? gs?.channel ?? gs?.requestedChannel ?? 1, 10) || 1));
		const zone = Math.max(0, Math.min(9999, parseInt(gs?.zoneId ?? 1, 10) || 1));
		const baseUrl = typeof SPKMOD_SERVER_URL === "string" ? SPKMOD_SERVER_URL : "";
		const sessionId = (typeof spkmodMusicJam !== "undefined" && spkmodMusicJam?.state?.sessionId)
			? spkmodMusicJam.state.sessionId
			: "prof";
		return { username, playerId, level, channel, zone, baseUrl, sessionId };
	}

	function broadcastMyProfile() {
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
		}
	}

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
		const stBadge = prof.status && STATUS_BADGES[prof.status] ? `<span style="font-size:10px;background:rgba(0,0,0,0.45);padding:1px 6px;border-radius:999px;color:#fef08a;margin-left:4px;">${localizeStatus(prof.status)}</span>` : "";
		const dispTitle = prof.title ? localizeTitle(prof.title) : "";
		info.innerHTML = `<div style="font-weight:900;font-size:14px;color:${th.name};">${esc(prof.username)} <span style="font-size:11px;color:#fde68a;">Lv.${prof.level || "?"}</span></div><div style="font-size:11px;${titleStyle}">${dispTitle ? `« ${esc(dispTitle)} »` : (prof.isVanilla ? "Vanilla Player" : "SpeakiMod+ Player")}${stBadge}</div>`;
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

	function detectRemoteModUser(rp, pid, uname) {
		const pidStr = String(pid || "").trim();
		const unameL = String(uname || "").trim().toLowerCase();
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
			if (typeof _spkmodRemoteSkinStates !== "undefined" && _spkmodRemoteSkinStates && typeof _spkmodRemoteSkinStates.values === "function") {
				for (const st of _spkmodRemoteSkinStates.values()) {
					if (!st) continue;
					const matchPid = pidStr && String(st.playerId || "").trim() === pidStr;
					const matchName = unameL && String(st.playerName || "").trim().toLowerCase() === unameL;
					if ((matchPid || matchName) && (st.skinId || (st.widthId && st.widthId !== "normal"))) return true;
				}
			}
		} catch (_) {}
		if ((pidStr && remoteProps.has(pidStr)) || (unameL && remoteProps.has(unameL))) return true;
		try {
			const rpJam = typeof spkmodMusicJam !== "undefined" && spkmodMusicJam?.state?.recentPlayers;
			if (rpJam && typeof rpJam.values === "function") {
				for (const p of rpJam.values()) {
					if (!p) continue;
					if ((pidStr && String(p.playerId || "").trim() === pidStr) || (unameL && String(p.name || "").trim().toLowerCase() === unameL)) return true;
				}
			}
		} catch (_) {}
		return false;
	}

	function tryInspectAt(clientX, clientY) {
		const gs = typeof gameState !== "undefined" ? gameState : window.gameState;
		const rpMap = gs && gs.remotePlayers && gs.remotePlayers.remotePlayers;
		if (!rpMap || !gs.camera) return false;
		let best = null, bestDist = 52;
		rpMap.forEach((rp, key) => {
			const pos = rp && rp.container && rp.container.position;
			if (!pos || typeof pos.clone !== "function") return;
			try {
				const v = pos.clone();
				v.y += 1.0;
				v.project(gs.camera);
				if (v.z < -1 || v.z > 1) return;
				const sx = (v.x * 0.5 + 0.5) * window.innerWidth;
				const sy = (-v.y * 0.5 + 0.5) * window.innerHeight;
				const d = Math.hypot(sx - clientX, sy - clientY);
				if (d < bestDist) {
					bestDist = d;
					best = { rp, key };
				}
			} catch (_) {}
		});
		if (!best) return false;
		const pid = String(best.rp.info?.id || best.rp.id || best.key || "").trim();
		const uname = String(best.rp.info?.name || best.rp.name || "Player").trim();
		const lv = best.rp.info?.level || best.rp.level || "?";
		let prof = pid ? remoteTitles.get(pid) : null;
		if (!prof) {
			for (const v of remoteTitles.values()) {
				if (v.username && v.username.toLowerCase() === uname.toLowerCase()) { prof = v; break; }
			}
		}
		const isMod = !!prof || detectRemoteModUser(best.rp, pid, uname);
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

	window.addEventListener("spkmod-jam-hello", (e) => {
		const d = e.detail;
		remoteTitles.clear();
		clearAllRemoteProps();
		if (d && Array.isArray(d.titles)) {
			for (const t of d.titles) {
				if (!t) continue;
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
				const k = String(entry.playerId || (entry.username || "").toLowerCase()).trim();
				if (k) applyRemoteProps(k, entry.props);
			}
		}
		syncOverheadTitles();
		if ((showOverheadTitle && selectedTitle) || window.spkmodMyStatus || bioText) {
			setTimeout(broadcastMyProfile, 600);
		}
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
		const { kind } = evt.social;
		if (kind === "profile" || kind === "title") {
			const prev = remoteTitles.get(k) || { playerId: evt.playerId || "", username: evt.username || "", level: 1, title: "", color: "pink", status: "", theme: "darknet", avatar: CARD_AVATARS[0], bio: "", achCount: 0 };
			const next = {
				...prev,
				playerId: evt.playerId || prev.playerId,
				username: evt.username || prev.username,
				level: evt.social.level || prev.level,
				title: (kind === "title" ? String(evt.social.value || "") : String(evt.social.title ?? evt.social.value ?? prev.title)).trim().slice(0, 28),
				color: evt.social.color || prev.color,
				status: kind === "profile" && evt.social.status !== undefined ? String(evt.social.status) : prev.status,
				theme: evt.social.theme || prev.theme,
				avatar: evt.social.avatar || prev.avatar,
				bio: kind === "profile" && evt.social.bio !== undefined ? String(evt.social.bio) : prev.bio,
				achCount: evt.social.achCount !== undefined ? Number(evt.social.achCount) : prev.achCount
			};
			if (next.title || next.status || next.bio) remoteTitles.set(k, next);
			else remoteTitles.delete(k);
			syncOverheadTitles();
		} else if (kind === "status") {
			const prev = remoteTitles.get(k) || { playerId: evt.playerId || "", username: evt.username || "", level: 1, title: "", color: "pink", status: "", theme: "darknet", avatar: CARD_AVATARS[0], bio: "", achCount: 0 };
			prev.status = String(evt.social.value || "");
			if (prev.title || prev.status || prev.bio) remoteTitles.set(k, prev);
			else remoteTitles.delete(k);
			syncOverheadTitles();
		} else if (kind === "props") {
			applyRemoteProps(k, evt.social.props || []);
		}
	});

	setInterval(syncOverheadTitles, 1200);
	setInterval(checkPassiveAchievements, 15000);

	// --- Placeable 3D Props ---
	function disposePropGroup(group) {
		if (!group) return;
		try {
			group.removeFromParent();
			group.traverse(o => {
				if (o.geometry) o.geometry.dispose();
				if (o.material) {
					const mats = Array.isArray(o.material) ? o.material : [o.material];
					for (const m of mats) {
						if (m.map) m.map.dispose();
						m.dispose();
					}
				}
			});
		} catch (_) {}
	}

	function clearProp() {
		while (activeProps.length > 0) {
			disposePropGroup(activeProps.pop().group);
		}
		activePropZone = null;
		broadcastMyProps();
		if (typeof renderPropsModal === "function" && propsModal && !propsModal.classList.contains("hidden")) renderPropsModal();
	}

	function undoProp() {
		if (activeProps.length === 0) return;
		disposePropGroup(activeProps.pop().group);
		if (activeProps.length === 0) activePropZone = null;
		broadcastMyProps();
		if (typeof renderPropsModal === "function" && propsModal && !propsModal.classList.contains("hidden")) renderPropsModal();
	}

	function buildPropGroup(THREE, kind, signText = "") {
		const group = new THREE.Group();
		group.name = "spkmod_temp_prop";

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
			const body = new THREE.Mesh(new THREE.ConeGeometry(1.15, 1.35, 4), fabric);
			body.position.y = 0.675;
			body.rotation.y = Math.PI / 4;
			group.add(body);
			const peakCap = new THREE.Mesh(
				new THREE.ConeGeometry(0.28, 0.3, 4),
				new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.7 })
			);
			peakCap.position.y = 1.22;
			peakCap.rotation.y = Math.PI / 4;
			group.add(peakCap);
			const finial = new THREE.Mesh(
				new THREE.SphereGeometry(0.07, 8, 8),
				new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.8 })
			);
			finial.position.y = 1.38;
			group.add(finial);
			const flap = new THREE.Mesh(
				new THREE.BoxGeometry(0.5, 0.62, 0.06),
				new THREE.MeshBasicMaterial({ color: 0x111827 })
			);
			flap.position.set(0, 0.31, 0.66);
			group.add(flap);
			const lamp = new THREE.Mesh(
				new THREE.SphereGeometry(0.1, 8, 8),
				new THREE.MeshBasicMaterial({ color: 0xfde047 })
			);
			lamp.position.set(0, 0.72, 0.72);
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
			micPole.position.set(0, 1.05, 0.25);
			group.add(micPole);
			const micHead = new THREE.Mesh(
				new THREE.SphereGeometry(0.08, 10, 8),
				new THREE.MeshStandardMaterial({ color: 0x374151, roughness: 0.4, metalness: 0.5 })
			);
			micHead.position.set(0, 1.66, 0.25);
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
			const trunkMat = new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.85 });
			const leafMat = new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.7, side: THREE.DoubleSide });
			for (const px of [-1.05, 1.05]) {
				const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.1, 1.9, 8), trunkMat);
				trunk.position.set(px, 0.95, 0);
				group.add(trunk);
				for (let i = 0; i < 5; i++) {
					const a = (i / 5) * Math.PI * 2;
					const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.7, 4), leafMat);
					leaf.position.set(px + Math.cos(a) * 0.3, 1.88, Math.sin(a) * 0.3);
					leaf.rotation.z = -Math.cos(a) * 1.2;
					leaf.rotation.x = Math.sin(a) * 1.2;
					group.add(leaf);
				}
			}
			const ropeMat = new THREE.MeshBasicMaterial({ color: 0xe7e5e4 });
			for (const sx of [-1, 1]) {
				const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.5, 5), ropeMat);
				rope.position.set(sx * 0.86, 0.98, 0);
				rope.rotation.z = sx * 0.9;
				group.add(rope);
			}
			const cloth = new THREE.Mesh(
				new THREE.CylinderGeometry(0.34, 0.34, 1.36, 16, 1, true, Math.PI * 0.15, Math.PI * 0.7),
				new THREE.MeshStandardMaterial({ color: 0xf9a8d4, roughness: 0.85, side: THREE.DoubleSide })
			);
			cloth.rotation.z = Math.PI / 2;
			cloth.rotation.y = Math.PI;
			cloth.position.set(0, 1.0, 0);
			group.add(cloth);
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
				const arc = new THREE.Mesh(new THREE.TorusGeometry(1.38 - i * 0.085, 0.048, 8, 28, Math.PI), new THREE.MeshBasicMaterial({ color: col }));
				arc.position.y = 0.28;
				group.add(arc);
			});
			const cloudMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9 });
			for (const side of [-1.18, 1.18]) {
				for (const [ox, oy, oz, r] of [[0, 0.22, 0, 0.28], [-0.22, 0.16, 0.08, 0.2], [0.22, 0.18, -0.06, 0.22]]) {
					const puff = new THREE.Mesh(new THREE.SphereGeometry(r, 10, 8), cloudMat);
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
			const face = new THREE.Mesh(new THREE.PlaneGeometry(1.08, 0.48), new THREE.MeshBasicMaterial({ map: nTex, side: THREE.DoubleSide }));
			face.position.set(0, 1.24, 0.055);
			group.add(face);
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
		}
		return group;
	}

	function showPropWarnToast(msg) {
		const t = document.createElement("div");
		t.textContent = "⚠️ " + msg;
		t.style.cssText = "position:fixed;bottom:140px;left:50%;transform:translateX(-50%);z-index:2147483646;background:rgba(127,29,29,0.95);border:1.5px solid #ef4444;border-radius:999px;padding:6px 14px;color:#fff;font-size:12px;font-weight:800;pointer-events:none;box-shadow:0 6px 20px rgba(0,0,0,0.6);";
		document.body.appendChild(t);
		setTimeout(() => { t.style.opacity = "0"; t.style.transition = "opacity 0.4s"; }, 1800);
		setTimeout(() => t.remove(), 2250);
	}

	function spawnProp(kind, signText = "") {
		if (window.spkmodPropsSystemEnabled === false) return;
		const gs = typeof gameState !== "undefined" ? gameState : window.gameState;
		const THREE = (typeof spkmodGetThreeIfReady === "function" ? spkmodGetThreeIfReady() : null) || window.THREE;
		if (!gs?.scene || !gs?.playerContainer || !THREE) return;
		const p = gs.playerContainer.position;
		const yaw = gs.playerContainer.rotation?.y || 0;
		const dist = (kind === "tent" || kind === "sakura" || kind === "stage" || kind === "fountain" || kind === "torii" || kind === "parasol") ? 2.0 : 1.55;
		const px = Math.round((p.x + Math.sin(yaw) * dist) * 100) / 100;
		const py = Math.round(p.y * 100) / 100;
		const pz = Math.round((p.z + Math.cos(yaw) * dist) * 100) / 100;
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
		const pyaw = Math.round((yaw + Math.PI) * 100) / 100;
		group.position.set(px, py, pz);
		group.rotation.y = pyaw;
		gs.scene.add(group);
		activeProps.push({ group, kind, x: px, y: py, z: pz, yaw: pyaw, sign: String(signText || "").slice(0, 16), placedAt: Date.now() });
		activePropZone = gs.zoneId;
		lastPropKeepaliveAt = Date.now();
		broadcastMyProps();
		unlockAchievement("builder");
		if (activeProps.length >= MAX_PROPS) unlockAchievement("camp_master");
		if (typeof renderPropsModal === "function" && propsModal && !propsModal.classList.contains("hidden")) renderPropsModal();
	}

	setInterval(() => {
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
			meta.innerHTML = `<div style="font-weight:900;font-size:14px;color:${th.name};">${String(pName).replace(/[<>&]/g, "")} <span style="font-size:11px;color:#fde68a;">Lv.${pLv}</span></div><div style="font-size:11px;${titleTextStyle}">${dispSelTitle ? ("« " + dispSelTitle.replace(/[<>&]/g, "") + " »") : "SpeakiMod+ Player"}</div>`;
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
				o.value = st.title; o.textContent = `${st.icon} ${localizeTitle(st.title)}`;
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
				if (bioText.trim().length > 0) unlockAchievement("bio_writer");
				if (bioBroadcastTimer) clearTimeout(bioBroadcastTimer);
				bioBroadcastTimer = setTimeout(broadcastMyProfile, 1200);
			};
			bioInput.onkeydown = e => e.stopPropagation();

			card.append(top, titleRow, styleGrid, ohRow, bioInput);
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
				const row = document.createElement("div");
				row.style.cssText = `display:flex;align-items:center;gap:8px;padding:6px 8px;border-radius:8px;background:${done ? "rgba(251,191,36,0.16)" : "rgba(255,255,255,0.04)"};border:1px solid ${done ? "#fbbf24" : "#3f3342"};opacity:${done ? "1" : "0.65"};`;
				row.innerHTML = `<span style="font-size:18px;">${a.icon}</span><div style="flex:1;"><div style="font-weight:700;font-size:11.5px;color:${done ? "#fde68a" : "#e2e8f0"};">${a.name}</div><div style="font-size:10px;color:#cbd5e1;">${a.desc}</div></div><span style="font-size:12px;">${done ? "✅" : "🔒"}</span>`;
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
	propsModal.style.cssText = "position:fixed;top:20%;left:50%;width:360px;height:420px;min-width:290px;min-height:260px;max-width:92vw;max-height:85vh;resize:both;overflow:hidden;z-index:2147483600;color:#f8fafc;background:rgba(20,28,28,0.96);border:2px solid #34d399;border-radius:12px;padding:10px 12px;box-sizing:border-box;box-shadow:0 12px 32px rgba(0,0,0,0.75);display:flex;flex-direction:column;gap:8px;user-select:none;";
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
	const saveFavProps = () => lsSet("spkmod-prop-favorites", JSON.stringify([...favProps]));
	let propSearchQuery = "";
	let propFavOnly = false;

	function renderPropsModal() {
		pBody.innerHTML = "";
		const countRow = document.createElement("div");
		countRow.style.cssText = "display:flex;justify-content:space-between;align-items:center;font-size:10.5px;font-weight:700;color:#fde68a;";
		const cntSpan = document.createElement("span");
		cntSpan.textContent = `🏕️ ${activeProps.length} / ${MAX_PROPS}`;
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
		countRow.append(cntSpan, syncLbl);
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
		grid.style.cssText = "flex:1;min-height:0;overflow-y:auto;display:grid;grid-template-columns:repeat(auto-fill,minmax(145px,1fr));align-content:start;gap:6px;padding-right:2px;";
		const PROP_IDS = ["campfire", "chair", "picnic", "sign", "tent", "sakura", "lantern", "bench", "arcade", "stage", "snowman", "cake", "fountain", "torii", "vending", "parasol", "crystal", "mailbox", "piano", "balloon", "kotatsu", "neon_heart", "telescope", "plush_pile", "ramen_stand", "swing", "xmas_tree", "gift_pile", "dj_booth", "bookshelf", "hammock", "street_lamp", "hot_spring", "gacha_machine", "coffee_cart", "photo_booth", "cherry_arch", "cat_tree", "fireworks_crate", "moon_chair", "ice_cream_cart", "shrine_bell", "gaming_desk", "campfire_pot", "jukebox", "bamboo_grove", "ferris_mini", "treasure_chest", "picnic_blanket", "neon_arch", "mini_castle", "flower_bed", "sushi_bar", "neon_sign", "giant_donut", "harp_stand", "drink_cooler", "wizard_table", "skate_ramp", "toy_rocket"];

		const renderGrid = () => {
			grid.innerHTML = "";
			const q = propSearchQuery.trim().toLowerCase();
			const filtered = PROP_IDS.filter(id => {
				if (propFavOnly && !favProps.has(id)) return false;
				if (!q) return true;
				const label = String(tPr("prop_" + id) || "").toLowerCase();
				return label.includes(q) || id.replace(/_/g, " ").includes(q);
			});
			filtered.sort((a, b) => (favProps.has(b) ? 1 : 0) - (favProps.has(a) ? 1 : 0));
			if (filtered.length === 0) {
				const empty = document.createElement("div");
				empty.style.cssText = "grid-column:1/-1;color:#94a3b8;font-size:11px;text-align:center;padding:18px 8px;";
				empty.textContent = tPr("profPropsNoMatch");
				grid.appendChild(empty);
				return;
			}
			for (const id of filtered) {
				const isFav = favProps.has(id);
				const b = document.createElement("button");
				b.id = "spkmod-prop-" + id;
				b.type = "button";
				b.style.cssText = isFav
					? "display:flex;align-items:center;justify-content:space-between;gap:4px;background:#1e3a34;border:1px solid #fbbf24;color:#fff;border-radius:8px;padding:6px 7px;font-size:11px;font-weight:700;cursor:pointer;text-align:left;"
					: "display:flex;align-items:center;justify-content:space-between;gap:4px;background:#1e3a34;border:1px solid #34d399;color:#fff;border-radius:8px;padding:6px 7px;font-size:11px;font-weight:700;cursor:pointer;text-align:left;";
				const lbl = document.createElement("span");
				lbl.style.cssText = "flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;";
				lbl.textContent = tPr("prop_" + id);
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
				b.onclick = () => spawnProp(id, lastSignText);
				grid.appendChild(b);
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
		pBody.append(countRow, signInput, filterRow, grid, actions);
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

	window.spkmodRefreshOverheadTitles = syncOverheadTitles;
	window.spkmodSetPropsSystemEnabled = (enabled) => {
		const on = !!enabled;
		window.spkmodPropsSystemEnabled = on;
		try { localStorage.setItem("spkmod-props-system-enabled", on ? "true" : "false"); } catch (_) {}
		if (typeof lunPanelElements !== "undefined") {
			if (lunPanelElements.propsSystemToggleInput) lunPanelElements.propsSystemToggleInput.checked = on;
			if (lunPanelElements.propsBtn) lunPanelElements.propsBtn.classList.toggle("hidden", !on);
		}
		if (!on) {
			if (propsModal) propsModal.classList.add("hidden");
			while (activeProps.length > 0) disposePropGroup(activeProps.pop().group);
			activePropZone = null;
			clearAllRemoteProps();
		}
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
