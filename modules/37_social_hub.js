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
const spkmodSocialHub = (() => {
	const lsGet = (k, d = "") => { try { const v = localStorage.getItem(k); return v !== null ? v : d; } catch (_) { return d; } };
	const lsSet = (k, v) => { try { localStorage.setItem(k, String(v)); } catch (_) {} };
	const SOCIAL_I18N = {
		en: {
			socialBtnTooltip: "Social Hub & Emote Wheel (Alt+E)",
			socialTitle: "Social Hub",
			socialEmoteWheel: "Open Emote Wheel (Alt+E)",
			socialSyncDance: "Start Sync Dance",
			socialSyncJoin: "Join",
			socialSyncStarted: "{0} started Sync Dance!",
			socialGames: "Quick Minigames",
			socialRps: "RPS",
			socialDice: "Dice (1-6)",
			socialCoin: "Coin Flip",
			socialHeads: "Heads",
			socialTails: "Tails",
			socialRock: "Rock",
			socialPaper: "Paper",
			socialScissors: "Scissors",
			socialSlots: "Slots",
			socialBall8: "8-Ball",
			socialCard: "High Card",
			socialRoll100: "Roll 100",
			socialFortune: "Fortune",
			socialSpectate: "See nearby games",
			social8_0: "Yes, definitely!",
			social8_1: "Ask again later",
			social8_2: "Not likely...",
			social8_3: "Stars say YES",
			social8_4: "No way!",
			social8_5: "Most likely",
			social8_6: "Hard to tell",
			social8_7: "100%!",
			socialFort_0: "Terrible Luck",
			socialFort_1: "Bad Luck",
			socialFort_2: "Normal Luck",
			socialFort_3: "Good Luck",
			socialFort_4: "Great Blessing!",
			socialStatusLabel: "Status",
			socialStatusNone: "None",
			socialFwLabel: "FX Burst",
			socialDuelLabel: "1v1 Duel",
			socialDuelBtn: "Challenge",
			socialDuelAccept: "Accept",
			socialDuelChallenge: "{0} challenges to {1}!",
			socialDuelWin: "You won vs {0}!",
			socialDuelLose: "{0} won the duel!",
			socialDuelDraw: "Draw vs {0}!",
			socialDuelRanks: "Duel Rankings",
			socialDuelDisabledConcert: "Duels are disabled in the Concert Hall & Stage",
			socialChatBtn: "Chat Search (Alt+H)",
			socialChatTitle: "Chat History & Search",
			socialChatSearch: "Search messages...",
			socialChatAll: "All",
			socialChatMentions: "@Mentions",
			socialChatMine: "Mine",
			socialEventsTitle: "Live Events Hub",
			socialEventsAll: "All",
			socialEventsRecords: "Records",
			socialEventsAch: "Trophies",
			socialEventsDuels: "Duels",
			socialEventsGames: "Games",
			socialStickersLabel: "3D Reaction Stickers",
			socialHeldToyLabel: "Held Toy",
			socialToyNone: "None",
			socialToyGlowstick: "🔦 Glowstick",
			socialToyLollipop: "🍭 Lollipop",
			socialToyWand: "✨ Magic Wand",
			socialToyUmbrella: "☂️ Umbrella",
			socialToyMic: "🎤 Microphone",
			socialToySignboard: "📌 Signboard",
			socialPairedLabel: "Paired Emotes (Walk-up)",
			socialPairHighfive: "🙌 High-5",
			socialPairHug: "🤗 Hug",
			socialPairHeadpat: "👋 Pat",
			socialGroupToysLabel: "Group Toys & Pet Tricks",
			socialBallBtn: "⚽ Ball",
			socialBubbleBtn: "💧 Bubble",
			socialSnowballBtn: "❄️ Throw",
			socialGroupPhotoBtn: "📸 Photo",
			socialPetTrickBtn: "🐾 Trick",
			socialPetBackflip: "🐾 Backflip",
			socialPetSpin: "🌀 Spin",
			socialPetHearts: "💗 Hearts",
			socialPetBark: "💬 Bark",
			socialEventRecord: "NEW RECORD! {0} scored {1} ({2}%) on {3}",
			socialEventUnlocked: "{0} unlocked {1} ({2}/{3})",
			socialEventLookingDuel: "{0} is looking for a {1} duel!",
			socialEventWishNew: "{0} hung a wish at the Beastfolk Shrine!",
			socialEventWishEdit: "{0} updated their wish at the Beastfolk Shrine!",
			socialEventOmikuji: "{0} drew {1} — {2} at the Omikuji Shrine! ({3}/50)",
			socialEventsClear: "Clear",
			socialEventsEmpty: "No events yet.",
			socialClose: "Close"
		},
		ja: {
			socialBtnTooltip: "ソーシャル＆エモートホイール (Alt+E)",
			socialTitle: "ソーシャルハブ",
			socialEmoteWheel: "エモートホイール (Alt+E)",
			socialSyncDance: "シンクロダンス開始",
			socialSyncJoin: "参加",
			socialSyncStarted: "{0} がシンクロダンスを開始！",
			socialGames: "ミニゲーム",
			socialRps: "じゃんけん",
			socialDice: "サイコロ (1-6)",
			socialCoin: "コイントス",
			socialHeads: "表",
			socialTails: "裏",
			socialRock: "グー",
			socialPaper: "パー",
			socialScissors: "チョキ",
			socialSlots: "スロット",
			socialBall8: "マジック8",
			socialCard: "カード",
			socialRoll100: "100ダイス",
			socialFortune: "おみくじ",
			socialSpectate: "周囲のゲームを見る",
			social8_0: "間違いなくYES!",
			social8_1: "後でまた聞いて",
			social8_2: "微妙かも…",
			social8_3: "星はYESと言ってる",
			social8_4: "絶対ムリ！",
			social8_5: "たぶんYES",
			social8_6: "今はわからない",
			social8_7: "100%確定！",
			socialFort_0: "大凶",
			socialFort_1: "凶",
			socialFort_2: "中吉",
			socialFort_3: "吉",
			socialFort_4: "大吉！",
			socialStatusLabel: "ステータス",
			socialStatusNone: "なし",
			socialFwLabel: "エフェクト",
			socialDuelLabel: "1v1デュエル",
			socialDuelBtn: "挑戦",
			socialDuelAccept: "承諾",
			socialDuelChallenge: "{0} が {1} を挑んできた！",
			socialDuelWin: "{0} に勝利！",
			socialDuelLose: "{0} の勝利！",
			socialDuelDraw: "{0} と引き分け！",
			socialDuelRanks: "デュエル順位",
			socialDuelDisabledConcert: "コンサートホールとステージではデュエルできません",
			socialChatBtn: "チャット検索 (Alt+H)",
			socialChatTitle: "チャット履歴・検索",
			socialChatSearch: "メッセージを検索...",
			socialChatAll: "すべて",
			socialChatMentions: "@メンション",
			socialChatMine: "自分",
			socialEventsTitle: "ライブイベントハブ",
			socialEventsAll: "すべて",
			socialEventsRecords: "新記録",
			socialEventsAch: "実績",
			socialEventsDuels: "デュエル",
			socialEventsGames: "ゲーム",
			socialStickersLabel: "3Dリアクションスタンプ",
			socialHeldToyLabel: "手持ちトイ",
			socialToyNone: "なし",
			socialToyGlowstick: "🔦 ペンライト",
			socialToyLollipop: "🍭 ペロペロキャンディ",
			socialToyWand: "✨ 魔法の杖",
			socialToyUmbrella: "☂️ 傘",
			socialToyMic: "🎤 マイク",
			socialToySignboard: "📌 看板",
			socialPairedLabel: "ペアエモート (近づいて参加)",
			socialPairHighfive: "🙌 ハイタッチ",
			socialPairHug: "🤗 ハグ",
			socialPairHeadpat: "👋 なでなで",
			socialGroupToysLabel: "みんなでトイ & ペット芸",
			socialBallBtn: "⚽ ボール",
			socialBubbleBtn: "💧 シャボン玉",
			socialSnowballBtn: "❄️ 雪玉",
			socialGroupPhotoBtn: "📸 集合写真",
			socialPetTrickBtn: "🐾 芸",
			socialPetBackflip: "🐾 バク宙",
			socialPetSpin: "🌀 回転",
			socialPetHearts: "💗 ハート",
			socialPetBark: "💬 鳴く",
			socialEventRecord: "新記録！ {0} が {3} で {1} ({2}%) を達成",
			socialEventUnlocked: "{0} が {1} を解除 ({2}/{3})",
			socialEventLookingDuel: "{0} が {1} の相手を募集中！",
			socialEventWishNew: "{0} が獣人神社に願い事を掛けました！",
			socialEventWishEdit: "{0} が獣人神社の願い事を更新しました！",
			socialEventOmikuji: "{0} がおみくじで {1}「{2}」を引きました！（{3}/50）",
			socialEventsClear: "消去",
			socialEventsEmpty: "イベントはまだありません。",
			socialClose: "閉じる"
		},
		ko: {
			socialBtnTooltip: "소셜 & 이모트 휠 (Alt+E)",
			socialTitle: "소셜 허브",
			socialEmoteWheel: "이모트 휠 열기 (Alt+E)",
			socialSyncDance: "싱크 댄스 시작",
			socialSyncJoin: "참여",
			socialSyncStarted: "{0} 님이 싱크 댄스를 시작했어요!",
			socialGames: "미니게임",
			socialRps: "가위바위보",
			socialDice: "주사위 (1-6)",
			socialCoin: "동전 던지기",
			socialHeads: "앞면",
			socialTails: "뒷면",
			socialRock: "바위",
			socialPaper: "보",
			socialScissors: "가위",
			socialSlots: "슬롯",
			socialBall8: "매직 8볼",
			socialCard: "카드 뽑기",
			socialRoll100: "주사위 100",
			socialFortune: "운세",
			socialSpectate: "주변 게임 보기",
			social8_0: "확실히 YES!",
			social8_1: "나중에 다시 물어봐",
			social8_2: "글쎄...",
			social8_3: "운명은 YES",
			social8_4: "절대 아니야!",
			social8_5: "아마도 YES",
			social8_6: "알 수 없어",
			social8_7: "100% 맞아!",
			socialFort_0: "대흉",
			socialFort_1: "흉",
			socialFort_2: "보통",
			socialFort_3: "길",
			socialFort_4: "대길!",
			socialStatusLabel: "상태",
			socialStatusNone: "없음",
			socialFwLabel: "이펙트",
			socialDuelLabel: "1v1 듀얼",
			socialDuelBtn: "도전",
			socialDuelAccept: "수락",
			socialDuelChallenge: "{0} 님의 {1} 도전!",
			socialDuelWin: "{0} 님에게 승리!",
			socialDuelLose: "{0} 님 승리!",
			socialDuelDraw: "{0} 님과 무승부!",
			socialDuelRanks: "듀얼 랭킹",
			socialDuelDisabledConcert: "콘서트홀과 무대에서는 듀얼이 비활성화됩니다",
			socialChatBtn: "채팅 검색 (Alt+H)",
			socialChatTitle: "채팅 기록 & 검색",
			socialChatSearch: "메시지 검색...",
			socialChatAll: "전체",
			socialChatMentions: "@멘션",
			socialChatMine: "내 글",
			socialEventsTitle: "실시간 이벤트 허브",
			socialEventsAll: "전체",
			socialEventsRecords: "신기록",
			socialEventsAch: "업적",
			socialEventsDuels: "듀얼",
			socialEventsGames: "게임",
			socialStickersLabel: "3D 리액션 스티커",
			socialHeldToyLabel: "들고 있는 소품",
			socialToyNone: "없음",
			socialToyGlowstick: "🔦 응원봉",
			socialToyLollipop: "🍭 막대사탕",
			socialToyWand: "✨ 마법 지팡이",
			socialToyUmbrella: "☂️ 우산",
			socialToyMic: "🎤 마이크",
			socialToySignboard: "📌 표지판",
			socialPairedLabel: "페어 감정표현 (다가가서 참여)",
			socialPairHighfive: "🙌 하이파이브",
			socialPairHug: "🤗 포옹",
			socialPairHeadpat: "👋 쓰담쓰담",
			socialGroupToysLabel: "단체 장난감 & 펫 개인기",
			socialBallBtn: "⚽ 공",
			socialBubbleBtn: "💧 비눗방울",
			socialSnowballBtn: "❄️ 눈던지기",
			socialGroupPhotoBtn: "📸 단체사진",
			socialPetTrickBtn: "🐾 개인기",
			socialPetBackflip: "🐾 백플립",
			socialPetSpin: "🌀 회전",
			socialPetHearts: "💗 하트",
			socialPetBark: "💬 짖기",
			socialEventRecord: "신기록! {0}님이 {3}에서 {1} ({2}%) 달성",
			socialEventUnlocked: "{0}님이 {1} 달성 ({2}/{3})",
			socialEventLookingDuel: "{0}님이 {1} 듀얼 상대를 찾고 있습니다!",
			socialEventWishNew: "{0}님이 수인 신사에 소원을 걸었습니다!",
			socialEventWishEdit: "{0}님이 수인 신사의 소원을 수정했습니다!",
			socialEventOmikuji: "{0}님이 오미쿠지에서 {1} 「{2}」을(를) 뽑았습니다! ({3}/50)",
			socialEventsClear: "지우기",
			socialEventsEmpty: "아직 이벤트가 없습니다.",
			socialClose: "닫기"
		},
		"zh-TW": {
			socialBtnTooltip: "社交與動作轉盤 (Alt+E)",
			socialTitle: "社交中心",
			socialEmoteWheel: "開啟動作轉盤 (Alt+E)",
			socialSyncDance: "發起同步熱舞",
			socialSyncJoin: "加入",
			socialSyncStarted: "{0} 發起了同步熱舞！",
			socialGames: "小遊戲",
			socialRps: "猜拳",
			socialDice: "骰子 (1-6)",
			socialCoin: "擲硬幣",
			socialHeads: "正面",
			socialTails: "反面",
			socialRock: "石頭",
			socialPaper: "布",
			socialScissors: "剪刀",
			socialSlots: "拉霸機",
			socialBall8: "神奇8號球",
			socialCard: "抽撲克牌",
			socialRoll100: "百面骰",
			socialFortune: "抽籤運勢",
			socialSpectate: "顯示附近小遊戲",
			social8_0: "絕對是！",
			social8_1: "晚點再問一次",
			social8_2: "不太可能…",
			social8_3: "星象說是！",
			social8_4: "想都別想！",
			social8_5: "很有可能",
			social8_6: "很難說",
			social8_7: "100%確定！",
			socialFort_0: "大凶",
			socialFort_1: "凶",
			socialFort_2: "平吉",
			socialFort_3: "吉",
			socialFort_4: "大吉！",
			socialStatusLabel: "狀態",
			socialStatusNone: "無",
			socialFwLabel: "特效",
			socialDuelLabel: "1v1 對決",
			socialDuelBtn: "發起挑戰",
			socialDuelAccept: "接受",
			socialDuelChallenge: "{0} 發起了 {1} 挑戰！",
			socialDuelWin: "你擊敗了 {0}！",
			socialDuelLose: "{0} 贏得了對決！",
			socialDuelDraw: "與 {0} 平手！",
			socialDuelRanks: "對決排行",
			socialDuelDisabledConcert: "音樂廳與舞台內停用決鬥",
			socialChatBtn: "聊天搜尋 (Alt+H)",
			socialChatTitle: "聊天紀錄與搜尋",
			socialChatSearch: "搜尋訊息...",
			socialChatAll: "全部",
			socialChatMentions: "@提及",
			socialChatMine: "我",
			socialEventsTitle: "即時動態中心",
			socialEventsAll: "全部",
			socialEventsRecords: "新紀錄",
			socialEventsAch: "成就",
			socialEventsDuels: "對決",
			socialEventsGames: "遊戲",
			socialStickersLabel: "3D 反應貼圖",
			socialHeldToyLabel: "手持玩具",
			socialToyNone: "無",
			socialToyGlowstick: "🔦 螢光棒",
			socialToyLollipop: "🍭 棒棒糖",
			socialToyWand: "✨ 魔法棒",
			socialToyUmbrella: "☂️ 雨傘",
			socialToyMic: "🎤 麥克風",
			socialToySignboard: "📌 看板",
			socialPairedLabel: "雙人動作 (靠近參加)",
			socialPairHighfive: "🙌 擊掌",
			socialPairHug: "🤗 擁抱",
			socialPairHeadpat: "👋 摸頭",
			socialGroupToysLabel: "團體玩具與寵物特技",
			socialBallBtn: "⚽ 球",
			socialBubbleBtn: "💧 泡泡",
			socialSnowballBtn: "❄️ 雪球",
			socialGroupPhotoBtn: "📸 合照",
			socialPetTrickBtn: "🐾 特技",
			socialPetBackflip: "🐾 後空翻",
			socialPetSpin: "🌀 旋轉",
			socialPetHearts: "💗 愛心",
			socialPetBark: "💬 叫聲",
			socialEventRecord: "新紀錄！{0} 在 {3} 獲得 {1} ({2}%)",
			socialEventUnlocked: "{0} 解鎖了 {1} ({2}/{3})",
			socialEventLookingDuel: "{0} 正在尋找 {1} 對決！",
			socialEventWishNew: "{0} 在獸人神社掛上了願望！",
			socialEventWishEdit: "{0} 更新了獸人神社的願望！",
			socialEventOmikuji: "{0} 在御神籤抽到了 {1}「{2}」！（{3}/50）",
			socialEventsClear: "清除",
			socialEventsEmpty: "尚無動態。",
			socialClose: "關閉"
		},
		"zh-CN": {
			socialBtnTooltip: "社交与动作转盘 (Alt+E)",
			socialTitle: "社交中心",
			socialEmoteWheel: "打开动作转盘 (Alt+E)",
			socialSyncDance: "发起同步热舞",
			socialSyncJoin: "加入",
			socialSyncStarted: "{0} 发起了同步热舞！",
			socialGames: "小游戏",
			socialRps: "猜拳",
			socialDice: "骰子 (1-6)",
			socialCoin: "抛硬币",
			socialHeads: "正面",
			socialTails: "反面",
			socialRock: "石头",
			socialPaper: "布",
			socialScissors: "剪刀",
			socialSlots: "老虎机",
			socialBall8: "神奇8号球",
			socialCard: "抽扑克牌",
			socialRoll100: "百面骰",
			socialFortune: "抽签运势",
			socialSpectate: "显示附近小游戏",
			social8_0: "绝对是！",
			social8_1: "晚点再问一次",
			social8_2: "不太可能…",
			social8_3: "星象说是！",
			social8_4: "想都别想！",
			social8_5: "很有可能",
			social8_6: "很难说",
			social8_7: "100%确定！",
			socialFort_0: "大凶",
			socialFort_1: "凶",
			socialFort_2: "平吉",
			socialFort_3: "吉",
			socialFort_4: "大吉！",
			socialStatusLabel: "状态",
			socialStatusNone: "无",
			socialFwLabel: "特效",
			socialDuelLabel: "1v1 对决",
			socialDuelBtn: "发起挑战",
			socialDuelAccept: "接受",
			socialDuelChallenge: "{0} 发起了 {1} 挑战！",
			socialDuelWin: "你击败了 {0}！",
			socialDuelLose: "{0} 赢得了对决！",
			socialDuelDraw: "与 {0} 平局！",
			socialDuelRanks: "对决排行",
			socialDuelDisabledConcert: "音乐厅与舞台内禁用决斗",
			socialChatBtn: "聊天搜索 (Alt+H)",
			socialChatTitle: "聊天记录与搜索",
			socialChatSearch: "搜索消息...",
			socialChatAll: "全部",
			socialChatMentions: "@提及",
			socialChatMine: "我",
			socialEventsTitle: "实时动态中心",
			socialEventsAll: "全部",
			socialEventsRecords: "新纪录",
			socialEventsAch: "成就",
			socialEventsDuels: "对决",
			socialEventsGames: "游戏",
			socialStickersLabel: "3D 反应贴图",
			socialHeldToyLabel: "手持玩具",
			socialToyNone: "无",
			socialToyGlowstick: "🔦 荧光棒",
			socialToyLollipop: "🍭 棒棒糖",
			socialToyWand: "✨ 魔法棒",
			socialToyUmbrella: "☂️ 雨伞",
			socialToyMic: "🎤 麦克风",
			socialToySignboard: "📌 看板",
			socialPairedLabel: "双人动作 (靠近参加)",
			socialPairHighfive: "🙌 击掌",
			socialPairHug: "🤗 拥抱",
			socialPairHeadpat: "👋 摸头",
			socialGroupToysLabel: "团体玩具与宠物特技",
			socialBallBtn: "⚽ 球",
			socialBubbleBtn: "💧 泡泡",
			socialSnowballBtn: "❄️ 雪球",
			socialGroupPhotoBtn: "📸 合照",
			socialPetTrickBtn: "🐾 特技",
			socialPetBackflip: "🐾 后空翻",
			socialPetSpin: "🌀 旋转",
			socialPetHearts: "💗 爱心",
			socialPetBark: "💬 叫声",
			socialEventRecord: "新纪录！{0} 在 {3} 获得 {1} ({2}%)",
			socialEventUnlocked: "{0} 解锁了 {1} ({2}/{3})",
			socialEventLookingDuel: "{0} 正在寻找 {1} 对决！",
			socialEventWishNew: "{0} 在兽人神社挂上了愿望！",
			socialEventWishEdit: "{0} 更新了兽人神社的愿望！",
			socialEventOmikuji: "{0} 在御神签抽到了 {1}「{2}」！（{3}/50）",
			socialEventsClear: "清除",
			socialEventsEmpty: "暂无动态。",
			socialClose: "关闭"
		},
		"es-419": {
			socialBtnTooltip: "Social y Rueda de Emotes (Alt+E)",
			socialTitle: "Centro Social",
			socialEmoteWheel: "Rueda de Emotes (Alt+E)",
			socialSyncDance: "Iniciar Sync Dance",
			socialSyncJoin: "Unirse",
			socialSyncStarted: "¡{0} inició Sync Dance!",
			socialGames: "Minijuegos rápidos",
			socialRps: "PPT",
			socialDice: "Dado (1-6)",
			socialCoin: "Moneda",
			socialHeads: "Cara",
			socialTails: "Cruz",
			socialRock: "Piedra",
			socialPaper: "Papel",
			socialScissors: "Tijera",
			socialSlots: "Tragamonedas",
			socialBall8: "Bola 8",
			socialCard: "Carta Alta",
			socialRoll100: "Dado 100",
			socialFortune: "Fortuna",
			socialSpectate: "Ver juegos cercanos",
			social8_0: "¡Sí, seguro!",
			social8_1: "Pregunta luego",
			social8_2: "Poco probable...",
			social8_3: "Las estrellas dicen SÍ",
			social8_4: "¡Ni de broma!",
			social8_5: "Muy probable",
			social8_6: "Difícil saberlo",
			social8_7: "¡100%!",
			socialFort_0: "Mala suerte total",
			socialFort_1: "Mala suerte",
			socialFort_2: "Suerte normal",
			socialFort_3: "Buena suerte",
			socialFort_4: "¡Gran bendición!",
			socialStatusLabel: "Estado",
			socialStatusNone: "Ninguno",
			socialFwLabel: "Efectos",
			socialDuelLabel: "Duelo 1v1",
			socialDuelBtn: "Retar",
			socialDuelAccept: "Aceptar",
			socialDuelChallenge: "¡{0} reta a {1}!",
			socialDuelWin: "¡Ganaste vs {0}!",
			socialDuelLose: "¡{0} ganó el duelo!",
			socialDuelDraw: "¡Empate vs {0}!",
			socialDuelRanks: "Ranking de Duelos",
			socialDuelDisabledConcert: "Los duelos están desactivados en el salón de conciertos y el escenario",
			socialChatBtn: "Buscar Chat (Alt+H)",
			socialChatTitle: "Historial y Búsqueda",
			socialChatSearch: "Buscar mensajes...",
			socialChatAll: "Todo",
			socialChatMentions: "@Menciones",
			socialChatMine: "Míos",
			socialEventsTitle: "Centro de Eventos en Vivo",
			socialEventsAll: "Todo",
			socialEventsRecords: "Récords",
			socialEventsAch: "Logros",
			socialEventsDuels: "Duelos",
			socialEventsGames: "Juegos",
			socialStickersLabel: "Stickers 3D",
			socialHeldToyLabel: "Juguete",
			socialToyNone: "Ninguno",
			socialToyGlowstick: "🔦 Varita luz",
			socialToyLollipop: "🍭 Paleta",
			socialToyWand: "✨ Varita mágica",
			socialToyUmbrella: "☂️ Paraguas",
			socialToyMic: "🎤 Micrófono",
			socialToySignboard: "📌 Cartel",
			socialPairedLabel: "Emotes en pareja",
			socialPairHighfive: "🙌 Chocar 5",
			socialPairHug: "🤗 Abrazo",
			socialPairHeadpat: "👋 Caricia",
			socialGroupToysLabel: "Juguetes y trucos mascota",
			socialBallBtn: "⚽ Pelota",
			socialBubbleBtn: "💧 Burbuja",
			socialSnowballBtn: "❄️ Nieve",
			socialGroupPhotoBtn: "📸 Foto",
			socialPetTrickBtn: "🐾 Truco",
			socialPetBackflip: "🐾 Voltereta",
			socialPetSpin: "🌀 Giro",
			socialPetHearts: "💗 Corazones",
			socialPetBark: "💬 Ladrar",
			socialEventRecord: "¡RÉCORD! {0} logró {1} ({2}%) en {3}",
			socialEventUnlocked: "{0} desbloqueó {1} ({2}/{3})",
			socialEventLookingDuel: "¡{0} busca duelo de {1}!",
			socialEventWishNew: "¡{0} colgó un deseo en el Santuario Beastfolk!",
			socialEventWishEdit: "¡{0} actualizó su deseo en el Santuario Beastfolk!",
			socialEventOmikuji: "¡{0} sacó {1} — {2} en el Santuario Omikuji! ({3}/50)",
			socialEventsClear: "Limpiar",
			socialEventsEmpty: "Aún no hay eventos.",
			socialClose: "Cerrar"
		}
	};

	function tSoc(key, ...args) {
		const lang = (typeof spkmodLang === "string" && spkmodLang) ? spkmodLang : "en";
		const tr = (typeof spkmodTranslations !== "undefined" && spkmodTranslations) ? spkmodTranslations : {};
		let str = (tr[lang] && tr[lang][key])
			|| (SOCIAL_I18N[lang] && SOCIAL_I18N[lang][key])
			|| (tr.en && tr.en[key])
			|| (SOCIAL_I18N.en && SOCIAL_I18N.en[key])
			|| key;
		args.forEach((a, i) => { str = str.split(`{${i}}`).join(a); });
		return str;
	}

	const sessionId = (typeof spkmodMusicJam !== "undefined" && spkmodMusicJam?.state?.sessionId)
		? spkmodMusicJam.state.sessionId
		: Math.random().toString(36).slice(2, 12);

	function getMyInfo() {
		const gs = typeof gameState !== "undefined" ? gameState : window.gameState;
		const username = (gs && gs.myPlayerName) ? String(gs.myPlayerName).trim() : (localStorage.getItem("spkmod-last-player-name") || "Player");
		const playerId = (gs && gs.myPlayerId) ? String(gs.myPlayerId).trim() : (localStorage.getItem("spkmod-last-player-id") || "");
		const level = (gs && gs.myStat && gs.myStat.level) ? Math.max(1, parseInt(gs.myStat.level, 10) || 1) : 1;
		const channel = typeof window.spkmodGetCurrentChannel === "function"
			? window.spkmodGetCurrentChannel(gs)
			: Math.max(1, Math.min(99, parseInt(gs?.getCurrentChannel?.() ?? gs?.currentChannel ?? gs?.channel ?? gs?.requestedChannel ?? 1, 10) || 1));
		const zone = Math.max(0, Math.min(9999, parseInt(gs?.zoneId ?? 1, 10) || 1));
		return { username, playerId, level, channel, zone };
	}

	function escapeSocHtml(str) {
		return String(str || "")
			.replace(/&/g, "&amp;")
			.replace(/</g, "&lt;")
			.replace(/>/g, "&gt;")
			.replace(/"/g, "&quot;")
			.replace(/'/g, "&#39;");
	}

	function formatSocRichHtml(str) {
		const esc = escapeSocHtml(str);
		if (typeof parseCustomEmojisToHtml === "function") {
			return parseCustomEmojisToHtml(esc);
		}
		return esc;
	}

	async function translateAnnouncementPreserveEmojis(rawText) {
		if (typeof lunTranslateEnabled === "undefined" || !lunTranslateEnabled) return null;
		if (typeof lunTranslateTarget !== "string" || !lunTranslateTarget) return null;
		const srcText = String(rawText || "").trim();
		if (!srcText) return null;
		const emojiTokens = srcText.match(/:[a-zA-Z0-9_+-]{1,32}:/g) || [];
		const plainText = srcText.replace(/:[a-zA-Z0-9_+-]{1,32}:/g, " ").replace(/\s{2,}/g, " ").trim();
		if (!plainText || plainText.length < 2) return null;
		const guess = (typeof guessSourceLang === "function") ? guessSourceLang(plainText) : "auto";
		if (guess && guess !== "auto" && guess.toLowerCase() === lunTranslateTarget.toLowerCase()) return null;
		let translated = null;
		try {
			if (typeof translateChatText === "function") {
				translated = await translateChatText(plainText, guess, lunTranslateTarget);
			}
		} catch (_) {}
		if (!translated) {
			try {
				if (typeof translateTextToLang === "function") {
					const alt = await translateTextToLang(plainText, lunTranslateTarget);
					if (alt && alt.trim() && alt.trim() !== plainText) translated = alt.trim();
				}
			} catch (_) {}
		}
		if (!translated) return null;
		return emojiTokens.length ? `${translated} ${emojiTokens.join(" ")}` : translated;
	}

	function clearAdminSecretCache() {
		try { localStorage.removeItem("spkmod-admin-secret"); } catch (_) {}
	}

	async function getAdminSecretForSocial(forcePrompt = false) {
		let adminSecret = "";
		if (!forcePrompt) {
			try { adminSecret = localStorage.getItem("spkmod-admin-secret") || ""; } catch (_) {}
			if (adminSecret) return adminSecret;
		}
		if (typeof spkmodPrompt === "function") {
			const entered = await spkmodPrompt({
				title: "🔑 Staff Admin Secret Required",
				label: "Enter the Staff Admin Secret Key:",
				placeholder: "Admin secret...",
				isPassword: true
			});
			if (!entered || !entered.trim()) return "";
			adminSecret = entered.trim();
			try { localStorage.setItem("spkmod-admin-secret", adminSecret); } catch (_) {}
			return adminSecret;
		}
		return "";
	}

	async function broadcastSocial(kind, value, extra = null) {
		const isAdminAction = kind === "announce" || kind === "stage_clear";
		const info = getMyInfo();
		if (!info.username || info.username === "Anonymous" || (!isAdminAction && info.level < 3)) {
			return { ok: false, error: "Level 3+ or login required." };
		}
		const baseUrl = typeof SPKMOD_SERVER_URL === "string" ? SPKMOD_SERVER_URL : "";
		if (!baseUrl) return { ok: false, error: "Server unavailable." };
		const safeFetch = window.spkmodSafeFetch || window.fetch;
		const maxLen = kind === "announce" ? 180 : 32;
		const socialPayload = { kind, value: String(value ?? "").slice(0, maxLen) };
		if (extra && typeof extra === "object") Object.assign(socialPayload, extra);
		const headers = { "Content-Type": "application/json" };
		const bodyPayload = {
			username: info.username,
			playerId: info.playerId,
			sessionId,
			level: info.level,
			channel: info.channel,
			zone: info.zone,
			social: socialPayload
		};
		if (isAdminAction) {
			const adminSecret = await getAdminSecretForSocial();
			if (!adminSecret) return { ok: false, error: "Admin secret cancelled." };
			headers["Authorization"] = `Bearer ${adminSecret}`;
			bodyPayload.adminSecret = adminSecret;
		}
		try {
			const res = await safeFetch(`${baseUrl}/api/jam/play`, {
				method: "POST",
				headers,
				body: JSON.stringify(bodyPayload)
			});
			if (isAdminAction && res && res.status === 403) {
				try { localStorage.removeItem("spkmod-admin-secret"); } catch (_) {}
				console.warn("[SpeakiMod Social] Admin action rejected (403); cleared saved admin secret.");
				return { ok: false, status: 403, error: "Invalid admin secret (key cleared)." };
			}
			if (!res || !res.ok) {
				let errMsg = `HTTP ${res?.status || 0}`;
				try {
					const data = await res.json();
					if (data?.error) errMsg = data.error;
				} catch (_) {}
				return { ok: false, status: res?.status || 0, error: errMsg };
			}
			return { ok: true, status: res.status };
		} catch (e) {
			return { ok: false, error: e?.message || "Network error." };
		}
	}

	const STATUS_OPTS = [
		["", "—"],
		["afk", "☕ AFK"],
		["sleeping", "💤 Sleeping"],
		["lfp", "⚔️ LFP"],
		["photo", "📸 Photo"],
		["music", "🎧 Music"],
		["chill", "✨ Chill"],
		["busy", "🔴 Busy"]
	];
	let myStatus = (() => {
		try {
			const s = localStorage.getItem("spkmod-social-status") || "";
			return STATUS_OPTS.some(o => o[0] === s) ? s : "";
		} catch (_) { return ""; }
	})();
	window.spkmodMyStatus = myStatus;
	function setMyStatus(val) {
		if (!STATUS_OPTS.some(o => o[0] === val)) val = "";
		myStatus = val;
		window.spkmodMyStatus = myStatus;
		try { localStorage.setItem("spkmod-social-status", myStatus); } catch (_) {}
		window.dispatchEvent(new CustomEvent("spkmod-status-changed", { detail: { status: myStatus } }));
		broadcastSocial("status", myStatus);
	}

	// --- Synced 3D Fireworks / Confetti / Sakura / Hearts ---
	const FW_PALETTES = {
		firework: [0xfbbf24, 0xf472b6, 0x38bdf8, 0x4ade80, 0xf87171, 0xc084fc],
		confetti: [0xf43f5e, 0xfacc15, 0x22d3ee, 0xa855f7, 0x34d399, 0xfb923c],
		sakura: [0xfbcfe8, 0xf9a8d4, 0xfda4af, 0xfff1f2],
		hearts: [0xf43f5e, 0xec4899, 0xfb7185, 0xf9a8d4]
	};
	const FW_SHOW_STYLES = [
		// 1-3: Classic Golden & Champagne New Year
		{ shape: "chrysanthemum", colors: [0xfde047, 0xfbbf24, 0xffffff], tex: "spark", innerTex: "star", size: 1.15, grav: 1.5, drag: 0.24, strobe: false, sound: "classic" },
		{ shape: "willow", colors: [0xfef08a, 0xf59e0b, 0xd97706], tex: "spark", innerTex: "diamond", size: 1.35, grav: 2.35, drag: 0.30, strobe: true, sound: "sizzle_willow" },
		{ shape: "brocade_crown", colors: [0xffedd5, 0xfbbf24, 0xb45309], tex: "diamond", innerTex: "spark", size: 1.4, grav: 2.1, drag: 0.28, strobe: true, sound: "deep_taiko" },
		// 4-6: Ruby & Festive Red/Gold
		{ shape: "peony", colors: [0xef4444, 0xfacc15, 0xffffff], tex: "spark", innerTex: "star", size: 1.1, grav: 1.3, drag: 0.22, strobe: false, sound: "rapid_salvo" },
		{ shape: "double_shell", colors: [0xf43f5e, 0xfde047, 0xffedd5], tex: "star", innerTex: "diamond", size: 1.3, grav: 1.55, drag: 0.25, strobe: true, sound: "double_boom" },
		{ shape: "crossette", colors: [0xf87171, 0xfbbf24, 0xfff1f2], tex: "diamond", innerTex: "spark", size: 1.25, grav: 1.6, drag: 0.24, strobe: true, sound: "crossette_pop" },
		// 7-9: Cyber Neon & Synthwave
		{ shape: "ring", colors: [0x22d3ee, 0xf472b6, 0xffffff], tex: "diamond", innerTex: "ring", size: 1.15, grav: 0.9, drag: 0.20, strobe: false, sound: "laser_zinger" },
		{ shape: "double_ring", colors: [0x38bdf8, 0xe879f9, 0xa855f7], tex: "ring", innerTex: "star", size: 1.28, grav: 0.95, drag: 0.21, strobe: true, sound: "double_boom" },
		{ shape: "spiral", colors: [0x06b6d4, 0xf0abfc, 0xfde047], tex: "star", innerTex: "spark", size: 1.2, grav: 1.05, drag: 0.22, strobe: true, sound: "sparkle_fanfare" },
		// 10-12: Sakura & Rose Gold
		{ shape: "heart", colors: [0xf472b6, 0xfda4af, 0xfff1f2], tex: "heart", innerTex: "petal", size: 1.18, grav: 0.85, drag: 0.19, strobe: false, sound: "chime_sparkle" },
		{ shape: "peony", colors: [0xfbcfe8, 0xf9a8d4, 0xfbbf24], tex: "petal", innerTex: "spark", size: 1.05, grav: 1.1, drag: 0.22, strobe: true, sound: "strobe_buzz" },
		{ shape: "chrysanthemum", colors: [0xfb7185, 0xfed7aa, 0xffffff], tex: "spark", innerTex: "heart", size: 1.22, grav: 1.4, drag: 0.25, strobe: true, sound: "sizzle_willow" },
		// 13-15: Aurora & Emerald Dragon
		{ shape: "willow", colors: [0x4ade80, 0x2dd4bf, 0xa7f3d0], tex: "spark", innerTex: "diamond", size: 1.32, grav: 2.2, drag: 0.30, strobe: true, sound: "sizzle_willow" },
		{ shape: "palm", colors: [0x10b981, 0xfde047, 0xffffff], tex: "spark", innerTex: "star", size: 1.38, grav: 2.45, drag: 0.29, strobe: false, sound: "deep_taiko" },
		{ shape: "spiral", colors: [0x34d399, 0x38bdf8, 0xc084fc], tex: "diamond", innerTex: "spark", size: 1.18, grav: 1.1, drag: 0.22, strobe: true, sound: "laser_zinger" },
		// 16-18: Ice Crystal & Frost
		{ shape: "star", colors: [0xe0f2fe, 0x38bdf8, 0xffffff], tex: "star", innerTex: "diamond", size: 1.24, grav: 0.88, drag: 0.20, strobe: true, sound: "sparkle_fanfare" },
		{ shape: "crossette", colors: [0xbae6fd, 0x818cf8, 0xffffff], tex: "diamond", innerTex: "ring", size: 1.16, grav: 1.35, drag: 0.23, strobe: true, sound: "crossette_pop" },
		{ shape: "ring", colors: [0x7dd3fc, 0xc7d2fe, 0xffffff], tex: "ring", innerTex: "star", size: 1.05, grav: 0.8, drag: 0.18, strobe: false, sound: "whistle_scream" },
		// 19-21: Solar Flare & Sunset
		{ shape: "palm", colors: [0xfb923c, 0xfde047, 0xef4444], tex: "spark", innerTex: "spark", size: 1.48, grav: 2.4, drag: 0.28, strobe: false, sound: "thunder" },
		{ shape: "double_shell", colors: [0xf97316, 0xfacc15, 0xf43f5e], tex: "spark", innerTex: "star", size: 1.34, grav: 1.65, drag: 0.26, strobe: true, sound: "rapid_salvo" },
		{ shape: "peony", colors: [0xfdba74, 0xf472b6, 0xfef08a], tex: "diamond", innerTex: "spark", size: 0.96, grav: 1.25, drag: 0.22, strobe: false, sound: "crackle" },
		// 22-24: Royal Violet & Midnight Galaxy
		{ shape: "brocade_crown", colors: [0xc084fc, 0xfde047, 0xffffff], tex: "star", innerTex: "diamond", size: 1.42, grav: 1.95, drag: 0.27, strobe: true, sound: "deep_taiko" },
		{ shape: "double_ring", colors: [0xa855f7, 0x6366f1, 0x38bdf8], tex: "ring", innerTex: "diamond", size: 1.2, grav: 0.95, drag: 0.20, strobe: true, sound: "laser_zinger" },
		{ shape: "chrysanthemum", colors: [0xe879f9, 0x818cf8, 0xfdf4ff], tex: "diamond", innerTex: "star", size: 1.12, grav: 1.45, drag: 0.24, strobe: true, sound: "strobe_buzz" },
		// 25-27: Rainbow Prism & Party Disco
		{ shape: "chrysanthemum", colors: [0xf43f5e, 0xfacc15, 0x4ade80, 0x38bdf8], tex: "star", innerTex: "spark", size: 1.45, grav: 1.4, drag: 0.23, strobe: true, sound: "rapid_salvo" },
		{ shape: "double_shell", colors: [0xf472b6, 0x38bdf8, 0xfde047, 0xa855f7], tex: "diamond", innerTex: "star", size: 1.52, grav: 1.55, drag: 0.25, strobe: true, sound: "mega_finale" },
		{ shape: "spiral", colors: [0xfb7185, 0xfbbf24, 0x2dd4bf, 0x818cf8], tex: "star", innerTex: "ring", size: 1.32, grav: 1.0, drag: 0.21, strobe: true, sound: "sparkle_fanfare" },
		// 28-30: Silver Glitter & Electric Blue
		{ shape: "willow", colors: [0xf8fafc, 0xcbd5e1, 0x60a5fa], tex: "diamond", innerTex: "spark", size: 1.36, grav: 2.3, drag: 0.32, strobe: true, sound: "strobe_buzz" },
		{ shape: "crossette", colors: [0x60a5fa, 0xffffff, 0x38bdf8], tex: "spark", innerTex: "diamond", size: 1.28, grav: 1.5, drag: 0.24, strobe: true, sound: "crossette_pop" },
		{ shape: "star", colors: [0xfef08a, 0x60a5fa, 0xffffff], tex: "star", innerTex: "spark", size: 1.3, grav: 0.92, drag: 0.19, strobe: true, sound: "whistle_scream" },
		// 31-33: Mini Poppers & Glittering Strobe
		{ shape: "peony", colors: [0xfef08a, 0x86efac, 0xffffff], tex: "diamond", innerTex: "star", size: 0.82, grav: 1.0, drag: 0.18, strobe: true, sound: "strobe_buzz" },
		{ shape: "heart", colors: [0xf43f5e, 0xfbbf24, 0xfbcfe8], tex: "heart", innerTex: "diamond", size: 1.34, grav: 0.82, drag: 0.18, strobe: true, sound: "sparkle_fanfare" },
		{ shape: "ring", colors: [0x4ade80, 0xfde047, 0xf472b6], tex: "star", innerTex: "ring", size: 1.22, grav: 0.92, drag: 0.20, strobe: false, sound: "rapid_salvo" },
		// 34-36: Grand Finale Mega Shells
		{ shape: "brocade_crown", colors: [0xfef08a, 0xf43f5e, 0x38bdf8, 0xffffff], tex: "diamond", innerTex: "star", size: 1.55, grav: 2.05, drag: 0.28, strobe: true, sound: "mega_finale" },
		{ shape: "palm", colors: [0xfde047, 0xf9a8d4, 0x67e8f9], tex: "spark", innerTex: "diamond", size: 1.5, grav: 2.5, drag: 0.30, strobe: true, sound: "mega_finale" },
		{ shape: "crossette", colors: [0xfacc15, 0xc084fc, 0x34d399, 0xffffff], tex: "star", innerTex: "diamond", size: 1.46, grav: 1.55, drag: 0.25, strobe: true, sound: "deep_taiko" },
		// 37-54: Fancy Next-Gen Multi-Stage Varieties
		{ shape: "saturn", colors: [0xfde047, 0x38bdf8, 0xffffff], tex: "diamond", innerTex: "ring", size: 1.48, grav: 0.92, drag: 0.21, strobe: true, sound: "sparkle_fanfare" },
		{ shape: "saturn", colors: [0xc084fc, 0xf472b6, 0xfef08a], tex: "star", innerTex: "diamond", size: 1.44, grav: 0.95, drag: 0.20, strobe: true, sound: "double_boom" },
		{ shape: "saturn", colors: [0x2dd4bf, 0x60a5fa, 0xffffff], tex: "snowflake", innerTex: "ring", size: 1.4, grav: 0.88, drag: 0.20, strobe: true, sound: "chime_sparkle" },
		{ shape: "butterfly", colors: [0xf472b6, 0x67e8f9, 0xfef08a], tex: "petal", innerTex: "spark", size: 1.42, grav: 0.78, drag: 0.19, strobe: true, sound: "chime_sparkle" },
		{ shape: "butterfly", colors: [0xa855f7, 0x38bdf8, 0xf43f5e], tex: "heart", innerTex: "star", size: 1.46, grav: 0.82, drag: 0.20, strobe: true, sound: "sparkle_fanfare" },
		{ shape: "butterfly", colors: [0xfacc15, 0xf472b6, 0x4ade80, 0x38bdf8], tex: "diamond", innerTex: "petal", size: 1.5, grav: 0.80, drag: 0.19, strobe: true, sound: "mega_finale" },
		{ shape: "helix", colors: [0x22d3ee, 0xf472b6, 0xffffff], tex: "spark", innerTex: "star", size: 1.38, grav: 0.95, drag: 0.21, strobe: true, sound: "laser_zinger" },
		{ shape: "helix", colors: [0xfde047, 0xa855f7, 0x34d399], tex: "note", innerTex: "diamond", size: 1.36, grav: 0.92, drag: 0.20, strobe: true, sound: "sparkle_fanfare" },
		{ shape: "galaxy", colors: [0x818cf8, 0xf0abfc, 0x38bdf8, 0xffffff], tex: "star", innerTex: "diamond", size: 1.54, grav: 0.75, drag: 0.19, strobe: true, sound: "mega_finale" },
		{ shape: "galaxy", colors: [0xf43f5e, 0xfacc15, 0x4ade80, 0x22d3ee], tex: "diamond", innerTex: "star", size: 1.56, grav: 0.78, drag: 0.20, strobe: true, sound: "mega_finale" },
		{ shape: "galaxy", colors: [0x10b981, 0x22d3ee, 0xfde047], tex: "snowflake", innerTex: "spark", size: 1.46, grav: 0.80, drag: 0.20, strobe: true, sound: "sparkle_fanfare" },
		{ shape: "flower", colors: [0xfbcfe8, 0xf472b6, 0xfde047], tex: "petal", innerTex: "heart", size: 1.34, grav: 0.96, drag: 0.21, strobe: false, sound: "chime_sparkle" },
		{ shape: "flower", colors: [0xfde047, 0xfb923c, 0xf43f5e], tex: "star", innerTex: "diamond", size: 1.38, grav: 1.05, drag: 0.22, strobe: true, sound: "rapid_salvo" },
		{ shape: "comet_fan", colors: [0x38bdf8, 0xfde047, 0xf472b6], tex: "spark", innerTex: "diamond", size: 1.45, grav: 1.75, drag: 0.24, strobe: true, sound: "laser_zinger" },
		{ shape: "cascade", colors: [0xfef08a, 0xfbbf24, 0xf59e0b, 0xffffff], tex: "spark", innerTex: "star", size: 1.52, grav: 2.65, drag: 0.34, strobe: true, sound: "sizzle_willow" },
		{ shape: "cascade", colors: [0xe0f2fe, 0x38bdf8, 0xc084fc, 0xf472b6], tex: "snowflake", innerTex: "diamond", size: 1.48, grav: 2.45, drag: 0.32, strobe: true, sound: "chime_sparkle" },
		{ shape: "mega_crackler", colors: [0xfde047, 0xf43f5e, 0x38bdf8, 0xffffff], tex: "diamond", innerTex: "star", size: 1.62, grav: 1.48, drag: 0.24, strobe: true, sound: "mega_finale" },
		{ shape: "double_ring", colors: [0xfef08a, 0xf472b6, 0x67e8f9], tex: "crescent", innerTex: "note", size: 1.42, grav: 0.90, drag: 0.20, strobe: true, sound: "chime_sparkle" },
		// 55-70: Exotic Aerial Showpieces
		{ shape: "phoenix", colors: [0xf97316, 0xfde047, 0xef4444, 0xffffff], tex: "spark", innerTex: "star", size: 1.65, grav: 0.95, drag: 0.21, strobe: true, sound: "mega_finale" },
		{ shape: "phoenix", colors: [0x22d3ee, 0xc084fc, 0xf472b6], tex: "diamond", innerTex: "lightning", size: 1.6, grav: 0.92, drag: 0.20, strobe: true, sound: "laser_zinger" },
		{ shape: "dna_tornado", colors: [0x38bdf8, 0xf472b6, 0xfde047], tex: "star", innerTex: "diamond", size: 1.5, grav: 0.72, drag: 0.19, strobe: true, sound: "sparkle_fanfare" },
		{ shape: "dna_tornado", colors: [0x4ade80, 0x22d3ee, 0xffffff], tex: "clover", innerTex: "spark", size: 1.46, grav: 0.74, drag: 0.20, strobe: true, sound: "chime_sparkle" },
		{ shape: "crown", colors: [0xfde047, 0xfbbf24, 0xffffff], tex: "crown", innerTex: "diamond", size: 1.52, grav: 0.88, drag: 0.20, strobe: true, sound: "deep_taiko" },
		{ shape: "crown", colors: [0xf472b6, 0xfde047, 0xc084fc], tex: "crown", innerTex: "star", size: 1.55, grav: 0.9, drag: 0.21, strobe: true, sound: "sparkle_fanfare" },
		{ shape: "heart_ring", colors: [0xf43f5e, 0xf9a8d4, 0xfde047], tex: "heart", innerTex: "cherry", size: 1.48, grav: 0.85, drag: 0.19, strobe: true, sound: "chime_sparkle" },
		{ shape: "heart_ring", colors: [0xfbcfe8, 0x38bdf8, 0xffffff], tex: "cherry", innerTex: "heart", size: 1.44, grav: 0.86, drag: 0.20, strobe: true, sound: "sparkle_fanfare" },
		{ shape: "firefly_swarm", colors: [0xfef08a, 0x86efac, 0x67e8f9], tex: "spark", innerTex: "star", size: 1.42, grav: 0.45, drag: 0.16, strobe: true, sound: "chime_sparkle" },
		{ shape: "firefly_swarm", colors: [0xf472b6, 0xfde047, 0xc084fc], tex: "note", innerTex: "spark", size: 1.46, grav: 0.48, drag: 0.16, strobe: true, sound: "strobe_buzz" },
		{ shape: "dragon_spiral", colors: [0xef4444, 0xfbbf24, 0xfde047], tex: "lightning", innerTex: "spark", size: 1.58, grav: 0.85, drag: 0.20, strobe: true, sound: "thunder" },
		{ shape: "dragon_spiral", colors: [0x10b981, 0x38bdf8, 0xa855f7], tex: "diamond", innerTex: "star", size: 1.56, grav: 0.82, drag: 0.20, strobe: true, sound: "mega_finale" },
		{ shape: "comet_fan", colors: [0xfde047, 0x38bdf8, 0xf43f5e], tex: "lightning", innerTex: "diamond", size: 1.54, grav: 1.65, drag: 0.24, strobe: true, sound: "rapid_salvo" },
		{ shape: "galaxy", colors: [0xf472b6, 0xfde047, 0x4ade80, 0x38bdf8], tex: "clover", innerTex: "star", size: 1.6, grav: 0.72, drag: 0.18, strobe: true, sound: "mega_finale" },
		{ shape: "cascade", colors: [0xfbcfe8, 0xf43f5e, 0xfde047, 0xffffff], tex: "cherry", innerTex: "petal", size: 1.58, grav: 2.55, drag: 0.33, strobe: true, sound: "sizzle_willow" },
		{ shape: "saturn", colors: [0xfbbf24, 0x60a5fa, 0xf472b6], tex: "crown", innerTex: "ring", size: 1.56, grav: 0.9, drag: 0.20, strobe: true, sound: "mega_finale" }
	];
	let lastFwStyleIdx = -1;
	const _fwTexCache = {};
	function getFwTexture(THREE, kind) {
		if (_fwTexCache[kind]) return _fwTexCache[kind];
		const c = document.createElement("canvas");
		c.width = 64; c.height = 64;
		const ctx = c.getContext("2d");
		ctx.clearRect(0, 0, 64, 64);
		if (kind === "spark") {
			const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 30);
			g.addColorStop(0, "rgba(255,255,255,1)");
			g.addColorStop(0.28, "rgba(255,255,255,0.92)");
			g.addColorStop(0.6, "rgba(255,255,255,0.32)");
			g.addColorStop(1, "rgba(255,255,255,0)");
			ctx.fillStyle = g;
			ctx.fillRect(0, 0, 64, 64);
		} else if (kind === "star") {
			ctx.save();
			ctx.translate(32, 32);
			ctx.fillStyle = "#ffffff";
			ctx.shadowColor = "#ffffff";
			ctx.shadowBlur = 8;
			ctx.beginPath();
			for (let i = 0; i < 10; i++) {
				const r = i % 2 === 0 ? 22 : 8;
				const a = (i * Math.PI) / 5 - Math.PI / 2;
				if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
				else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
			}
			ctx.closePath();
			ctx.fill();
			ctx.restore();
		} else if (kind === "petal") {
			ctx.save();
			ctx.translate(32, 32);
			ctx.fillStyle = "#ffffff";
			ctx.beginPath();
			ctx.moveTo(0, -24);
			ctx.bezierCurveTo(18, -22, 24, 4, 0, 24);
			ctx.bezierCurveTo(-24, 4, -18, -22, 0, -24);
			ctx.fill();
			ctx.fillStyle = "rgba(255,255,255,0.45)";
			ctx.beginPath();
			ctx.ellipse(0, -2, 8, 12, 0, 0, Math.PI * 2);
			ctx.fill();
			ctx.restore();
		} else if (kind === "heart") {
			ctx.save();
			ctx.translate(32, 34);
			ctx.shadowColor = "#ffffff";
			ctx.shadowBlur = 8;
			ctx.fillStyle = "#ffffff";
			ctx.beginPath();
			ctx.moveTo(0, 20);
			ctx.bezierCurveTo(-28, 2, -26, -24, 0, -10);
			ctx.bezierCurveTo(26, -24, 28, 2, 0, 20);
			ctx.closePath();
			ctx.fill();
			ctx.restore();
		} else if (kind === "diamond") {
			ctx.save();
			ctx.translate(32, 32);
			ctx.shadowColor = "#ffffff";
			ctx.shadowBlur = 10;
			ctx.fillStyle = "#ffffff";
			ctx.beginPath();
			for (let i = 0; i < 8; i++) {
				const r = i % 2 === 0 ? 25 : 5.5;
				const a = (i * Math.PI) / 4;
				if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
				else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
			}
			ctx.closePath();
			ctx.fill();
			ctx.restore();
		} else if (kind === "ring") {
			ctx.save();
			ctx.translate(32, 32);
			const g = ctx.createRadialGradient(0, 0, 10, 0, 0, 28);
			g.addColorStop(0, "rgba(255,255,255,0)");
			g.addColorStop(0.55, "rgba(255,255,255,0.25)");
			g.addColorStop(0.75, "rgba(255,255,255,1)");
			g.addColorStop(1, "rgba(255,255,255,0)");
			ctx.fillStyle = g;
			ctx.beginPath();
			ctx.arc(0, 0, 28, 0, Math.PI * 2);
			ctx.fill();
			ctx.restore();
		} else if (kind === "note") {
			ctx.save();
			ctx.translate(32, 34);
			ctx.shadowColor = "#ffffff";
			ctx.shadowBlur = 10;
			ctx.fillStyle = "#ffffff";
			ctx.font = "900 44px sans-serif";
			ctx.textAlign = "center";
			ctx.textBaseline = "middle";
			ctx.fillText("♪", 0, 0);
			ctx.restore();
		} else if (kind === "crescent") {
			ctx.save();
			ctx.translate(32, 32);
			ctx.shadowColor = "#ffffff";
			ctx.shadowBlur = 10;
			ctx.fillStyle = "#ffffff";
			ctx.beginPath();
			ctx.arc(0, 0, 20, 0.4, Math.PI * 2 - 0.4);
			ctx.arc(8, -2, 16, Math.PI * 2 - 0.7, 0.7, true);
			ctx.closePath();
			ctx.fill();
			ctx.restore();
		} else if (kind === "snowflake") {
			ctx.save();
			ctx.translate(32, 32);
			ctx.strokeStyle = "#ffffff";
			ctx.shadowColor = "#ffffff";
			ctx.shadowBlur = 8;
			ctx.lineWidth = 3.2;
			ctx.lineCap = "round";
			for (let i = 0; i < 6; i++) {
				ctx.save();
				ctx.rotate((i * Math.PI) / 3);
				ctx.beginPath();
				ctx.moveTo(0, 0);
				ctx.lineTo(0, -23);
				ctx.moveTo(0, -14);
				ctx.lineTo(-6, -19);
				ctx.moveTo(0, -14);
				ctx.lineTo(6, -19);
				ctx.stroke();
				ctx.restore();
			}
			ctx.restore();
		} else if (kind === "clover") {
			ctx.save();
			ctx.translate(32, 32);
			ctx.fillStyle = "#ffffff";
			ctx.shadowColor = "#ffffff";
			ctx.shadowBlur = 8;
			for (let i = 0; i < 4; i++) {
				ctx.save();
				ctx.rotate((i * Math.PI) / 2);
				ctx.beginPath();
				ctx.arc(0, -11, 10, 0, Math.PI * 2);
				ctx.fill();
				ctx.restore();
			}
			ctx.restore();
		} else if (kind === "crown") {
			ctx.save();
			ctx.translate(32, 34);
			ctx.fillStyle = "#ffffff";
			ctx.shadowColor = "#ffffff";
			ctx.shadowBlur = 10;
			ctx.beginPath();
			ctx.moveTo(-22, 12);
			ctx.lineTo(-24, -10);
			ctx.lineTo(-10, 0);
			ctx.lineTo(0, -18);
			ctx.lineTo(10, 0);
			ctx.lineTo(24, -10);
			ctx.lineTo(22, 12);
			ctx.closePath();
			ctx.fill();
			ctx.restore();
		} else if (kind === "lightning") {
			ctx.save();
			ctx.translate(32, 32);
			ctx.fillStyle = "#ffffff";
			ctx.shadowColor = "#ffffff";
			ctx.shadowBlur = 10;
			ctx.beginPath();
			ctx.moveTo(4, -26);
			ctx.lineTo(-12, 2);
			ctx.lineTo(2, 2);
			ctx.lineTo(-6, 26);
			ctx.lineTo(14, -4);
			ctx.lineTo(0, -4);
			ctx.closePath();
			ctx.fill();
			ctx.restore();
		} else if (kind === "cherry") {
			ctx.save();
			ctx.translate(32, 32);
			ctx.fillStyle = "#ffffff";
			ctx.shadowColor = "#ffffff";
			ctx.shadowBlur = 8;
			for (let i = 0; i < 5; i++) {
				ctx.save();
				ctx.rotate((i * Math.PI * 2) / 5);
				ctx.beginPath();
				ctx.ellipse(0, -13, 7, 11, 0, 0, Math.PI * 2);
				ctx.fill();
				ctx.restore();
			}
			ctx.restore();
		}
		const tex = new THREE.CanvasTexture(c);
		tex.needsUpdate = true;
		_fwTexCache[kind] = tex;
		return tex;
	}

	let _fwAudioCtx = null;
	function getFwAudioCtx() {
		try {
			if (!_fwAudioCtx) {
				const AC = window.AudioContext || window.webkitAudioContext;
				if (!AC) return null;
				_fwAudioCtx = new AC();
			}
			if (_fwAudioCtx.state === "suspended") _fwAudioCtx.resume().catch(() => {});
			return _fwAudioCtx;
		} catch (_) { return null; }
	}
	function playFwSound(kind, worldPos, soundStyle = "classic") {
		if (document.hidden || window.spkmodSocialFxEnabled === false) return;
		if (typeof isGameMuted === "function" && isGameMuted()) return;
		if (typeof lunIsMuted !== "undefined" && lunIsMuted) return;
		const sfxVol = typeof window.spkmodGetEffectiveSfxVolume === "function"
			? window.spkmodGetEffectiveSfxVolume()
			: 0.5;
		if (sfxVol <= 0.001) return;
		const gs = typeof gameState !== "undefined" ? gameState : window.gameState;
		const myPos = gs?.playerContainer?.position;
		let gainScale = 1;
		if (myPos && worldPos) {
			const dist = Math.hypot(worldPos.x - myPos.x, worldPos.z - myPos.z);
			if (dist >= 24) return;
			gainScale = dist <= 4 ? 1 : Math.pow(1 - (dist - 4) / 20, 2);
		}
		if (gainScale <= 0.01) return;
		const ac = getFwAudioCtx();
		if (!ac) return;
		const now = ac.currentTime;
		const master = ac.createGain();
		master.gain.setValueAtTime(0.42 * gainScale * sfxVol, now);
		master.connect(ac.destination);
		const playTone = (type, f0, f1, tOff, dur, vol) => {
			const o = ac.createOscillator();
			const g = ac.createGain();
			o.type = type;
			o.frequency.setValueAtTime(f0, now + tOff);
			if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), now + tOff + dur);
			g.gain.setValueAtTime(0.0001, now + tOff);
			g.gain.linearRampToValueAtTime(vol, now + tOff + 0.012);
			g.gain.exponentialRampToValueAtTime(0.0001, now + tOff + dur);
			o.connect(g); g.connect(master);
			o.start(now + tOff); o.stop(now + tOff + dur + 0.03);
		};
		const playNoise = (tOff, dur, filterType, freq, q, vol) => {
			const len = Math.max(1, Math.floor(ac.sampleRate * dur));
			const buf = ac.createBuffer(1, len, ac.sampleRate);
			const data = buf.getChannelData(0);
			for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
			const src = ac.createBufferSource();
			src.buffer = buf;
			const flt = ac.createBiquadFilter();
			flt.type = filterType;
			flt.frequency.setValueAtTime(freq, now + tOff);
			flt.Q.setValueAtTime(q, now + tOff);
			const g = ac.createGain();
			g.gain.setValueAtTime(vol, now + tOff);
			g.gain.exponentialRampToValueAtTime(0.0001, now + tOff + dur);
			src.connect(flt); flt.connect(g); g.connect(master);
			src.start(now + tOff); src.stop(now + tOff + dur + 0.02);
		};
		if (kind === "confetti") {
			playTone("triangle", 260, 65, 0, 0.14, 0.9);
			playNoise(0, 0.22, "highpass", 1800, 0.8, 0.45);
		} else if (kind === "sakura") {
			[1318, 1661, 1976, 2637].forEach((f, i) => playTone("sine", f, f, i * 0.08, 0.65, 0.28));
		} else if (kind === "hearts") {
			[523, 659, 784, 1046].forEach((f, i) => playTone(i % 2 ? "sine" : "triangle", f, f * 1.04, i * 0.075, 0.35, 0.32));
		} else {
			const pv = 0.9 + Math.random() * 0.2;
			if (soundStyle === "thunder") {
				playTone("sine", 360 * pv, 1180 * pv, 0, 0.52, 0.22);
				playTone("sine", 125 * pv, 28, 0.54, 0.78, 1.25);
				playNoise(0.54, 1.15, "lowpass", 420 * pv, 0.9, 0.9);
				playNoise(0.60, 0.85, "bandpass", 780 * pv, 1.1, 0.45);
			} else if (soundStyle === "crackle") {
				playTone("sine", 480 * pv, 1500 * pv, 0, 0.45, 0.22);
				playTone("sine", 160 * pv, 48, 0.50, 0.36, 0.72);
				playNoise(0.50, 0.35, "bandpass", 1200 * pv, 1.1, 0.45);
				for (let i = 0; i < 6; i++) {
					playNoise(0.66 + i * 0.11 + Math.random() * 0.05, 0.10, "highpass", 2200 + Math.random() * 1400, 1.4, 0.34);
				}
			} else if (soundStyle === "whistle_scream") {
				playTone("sine", 700 * pv, 2650 * pv, 0, 0.50, 0.20);
				playTone("triangle", 190 * pv, 45, 0.52, 0.34, 0.75);
				playNoise(0.52, 0.42, "bandpass", 1700 * pv, 2.0, 0.48);
			} else if (soundStyle === "chime_sparkle") {
				playTone("sine", 520 * pv, 1480 * pv, 0, 0.46, 0.16);
				playTone("sine", 150 * pv, 44, 0.50, 0.38, 0.62);
				playNoise(0.50, 0.45, "highpass", 2000 * pv, 1.0, 0.32);
				[1046, 1318, 1568, 2093, 2637].forEach((f, i) => playTone("sine", f * pv, f * pv * 1.01, 0.54 + i * 0.065, 0.55, 0.16));
			} else if (soundStyle === "double_boom") {
				playTone("sine", 400 * pv, 1300 * pv, 0, 0.48, 0.22);
				playTone("sine", 135 * pv, 36, 0.52, 0.48, 0.88);
				playNoise(0.52, 0.48, "bandpass", 880 * pv, 1.1, 0.58);
				playTone("sine", 110 * pv, 30, 0.94, 0.58, 1.05);
				playNoise(0.94, 0.68, "lowpass", 650 * pv, 0.9, 0.72);
			} else if (soundStyle === "crossette_pop") {
				playTone("sine", 440 * pv, 1400 * pv, 0, 0.48, 0.22);
				playTone("sine", 145 * pv, 42, 0.52, 0.42, 0.82);
				playNoise(0.52, 0.40, "bandpass", 1050 * pv, 1.2, 0.55);
				for (let i = 0; i < 4; i++) {
					const tPop = 1.02 + i * 0.09 + Math.random() * 0.04;
					playTone("triangle", 220 * pv, 72, tPop, 0.14, 0.42);
					playNoise(tPop, 0.18, "highpass", 1900 + i * 320, 1.2, 0.34);
				}
			} else if (soundStyle === "sizzle_willow") {
				playTone("sine", 380 * pv, 1120 * pv, 0, 0.50, 0.20);
				playTone("sine", 120 * pv, 36, 0.54, 0.62, 0.88);
				playNoise(0.54, 1.35, "bandpass", 1450 * pv, 0.7, 0.42);
				playNoise(0.75, 1.25, "highpass", 3100 * pv, 0.8, 0.22);
			} else if (soundStyle === "rapid_salvo") {
				playTone("sine", 500 * pv, 1450 * pv, 0, 0.44, 0.18);
				[0.50, 0.68, 0.88].forEach((tB, i) => {
					playTone("sine", (160 - i * 18) * pv, 38, tB, 0.34, 0.85);
					playNoise(tB, 0.32, "bandpass", (1100 + i * 260) * pv, 1.1, 0.55);
				});
			} else if (soundStyle === "laser_zinger") {
				playTone("sawtooth", 2400 * pv, 520 * pv, 0, 0.46, 0.12);
				playTone("sine", 180 * pv, 42, 0.50, 0.38, 0.82);
				playNoise(0.50, 0.45, "highpass", 2200 * pv, 1.2, 0.38);
				playTone("triangle", 1500 * pv, 600 * pv, 0.54, 0.26, 0.16);
			} else if (soundStyle === "deep_taiko") {
				playTone("sine", 320 * pv, 920 * pv, 0, 0.52, 0.18);
				playTone("sine", 95 * pv, 24, 0.54, 0.92, 1.35);
				playNoise(0.54, 1.25, "lowpass", 340 * pv, 0.8, 0.95);
				playTone("sine", 78 * pv, 22, 0.82, 0.72, 0.65);
			} else if (soundStyle === "sparkle_fanfare") {
				playTone("sine", 560 * pv, 1560 * pv, 0, 0.45, 0.16);
				playTone("sine", 140 * pv, 40, 0.50, 0.38, 0.68);
				playNoise(0.50, 0.48, "highpass", 2400 * pv, 0.9, 0.28);
				[1174, 1480, 1760, 2349, 2960].forEach((f, i) => playTone("triangle", f * pv, f * pv * 1.008, 0.52 + i * 0.055, 0.62, 0.14));
			} else if (soundStyle === "strobe_buzz") {
				playTone("sine", 460 * pv, 1420 * pv, 0, 0.46, 0.18);
				playTone("sine", 150 * pv, 42, 0.50, 0.40, 0.78);
				playNoise(0.50, 0.35, "bandpass", 1300 * pv, 1.0, 0.42);
				for (let i = 0; i < 8; i++) {
					playNoise(0.58 + i * 0.075, 0.05, "highpass", 2800 + (i % 3) * 650, 1.8, 0.28);
				}
			} else if (soundStyle === "mega_finale") {
				playTone("sine", 380 * pv, 1680 * pv, 0, 0.50, 0.22);
				playTone("sine", 115 * pv, 24, 0.52, 0.95, 1.4);
				playNoise(0.52, 1.3, "lowpass", 520 * pv, 0.9, 0.92);
				playTone("sine", 135 * pv, 30, 0.92, 0.68, 1.15);
				playNoise(0.92, 0.95, "bandpass", 1050 * pv, 1.0, 0.68);
				for (let i = 0; i < 5; i++) {
					playNoise(1.05 + i * 0.11, 0.11, "highpass", 2500 + Math.random() * 1400, 1.4, 0.30);
				}
			} else {
				// classic: rising whistle -> apex boom + crackle
				playTone("sine", 420 * pv, 1350 * pv, 0, 0.48, 0.24);
				playTone("sine", 140 * pv, 38, 0.52, 0.55, 0.95);
				playNoise(0.52, 0.65, "bandpass", 950 * pv, 1.2, 0.65);
				playNoise(0.72, 0.48, "highpass", 2400 * pv, 0.9, 0.28);
			}
		}
	}

	let activeFwBursts = 0;
	function spawnFireworkBurst(worldPos, kind = "firework") {
		if (window.spkmodSocialFxEnabled === false) return;
		if (!worldPos) return;
		if (kind === "volley") {
			const offsets = [[-1.6, 0.2], [0, -0.4], [1.6, 0.3]];
			offsets.forEach(([ox, oz], i) => {
				setTimeout(() => {
					spawnFireworkBurst({ x: worldPos.x + ox, y: worldPos.y, z: worldPos.z + oz }, "firework");
				}, i * 220);
			});
			return;
		}
		if (kind === "grand_finale") {
			const offsets = [[-3.4, 0.4, "phoenix"], [-1.7, -0.3, "saturn"], [0, -0.6, "crown"], [1.7, -0.2, "dragon_spiral"], [3.4, 0.4, "galaxy"]];
			offsets.forEach(([ox, oz, subKind], i) => {
				setTimeout(() => {
					spawnFireworkBurst({ x: worldPos.x + ox, y: worldPos.y, z: worldPos.z + oz }, subKind);
				}, i * 160);
			});
			return;
		}
		if (activeFwBursts >= 14) return;
		const gs = typeof gameState !== "undefined" ? gameState : window.gameState;
		const THREE = (typeof spkmodGetThreeIfReady === "function" ? spkmodGetThreeIfReady() : null) || window.THREE;
		if (!gs?.scene || !THREE) return;
		const isForcedShape = kind === "saturn" || kind === "butterfly" || kind === "galaxy" || kind === "mega_crackler" || kind === "phoenix" || kind === "crown" || kind === "dragon_spiral";
		if (kind !== "firework" && !isForcedShape && kind !== "fountain") playFwSound(kind, worldPos);
		const palette = FW_PALETTES[kind] || FW_PALETTES.firework;
		const col = new THREE.Color();
		const stageLift = typeof window.spkmodGetStageLiftForPos === "function" ? (window.spkmodGetStageLiftForPos(worldPos, false) || 0) : 0;
		const baseX = worldPos.x, baseY = worldPos.y + stageLift, baseZ = worldPos.z;
		activeFwBursts++;
		const done = () => { activeFwBursts = Math.max(0, activeFwBursts - 1); };
		const disposeObj = (obj) => {
			if (!obj) return;
			try {
				obj.removeFromParent();
				if (obj.geometry) obj.geometry.dispose();
				if (obj.material) obj.material.dispose();
			} catch (_) {}
		};

		if (kind === "fountain") {
			playFwSound("firework", worldPos, "sizzle_willow");
			const MAX_N = 140;
			const pos = new Float32Array(MAX_N * 3);
			const cols = new Float32Array(MAX_N * 3);
			const vels = [];
			const ages = new Float32Array(MAX_N);
			const lifeMax = new Float32Array(MAX_N);
			const fColors = [0xfef08a, 0xfbbf24, 0xf472b6, 0x38bdf8, 0xffffff];
			const respawn = (i) => {
				pos[i * 3] = baseX + (Math.random() - 0.5) * 0.25;
				pos[i * 3 + 1] = baseY + 0.15;
				pos[i * 3 + 2] = baseZ + (Math.random() - 0.5) * 0.25;
				const ang = Math.random() * Math.PI * 2;
				const spread = 0.6 + Math.random() * 1.45;
				vels[i] = [Math.cos(ang) * spread, 5.2 + Math.random() * 3.8, Math.sin(ang) * spread];
				ages[i] = 0;
				lifeMax[i] = 0.75 + Math.random() * 0.65;
				col.setHex(fColors[i % fColors.length]);
				cols[i * 3] = col.r; cols[i * 3 + 1] = col.g; cols[i * 3 + 2] = col.b;
			};
			for (let i = 0; i < MAX_N; i++) {
				respawn(i);
				ages[i] = Math.random() * 0.8;
			}
			const geo = new THREE.BufferGeometry();
			geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
			geo.setAttribute("color", new THREE.BufferAttribute(cols, 3));
			const pts = new THREE.Points(geo, new THREE.PointsMaterial({
				map: getFwTexture(THREE, "spark"), size: 0.36, vertexColors: true, transparent: true, opacity: 1, blending: THREE.AdditiveBlending, depthWrite: false
			}));
			gs.scene.add(pts);
			const DUR = 2600;
			const start = performance.now();
			let prev = start;
			const stepF = () => {
				const now = performance.now();
				const dt = Math.min(0.05, (now - prev) / 1000);
				prev = now;
				const elapsed = now - start;
				if (elapsed >= DUR) {
					disposeObj(pts);
					done();
					return;
				}
				const emit = elapsed < DUR - 700;
				for (let i = 0; i < MAX_N; i++) {
					ages[i] += dt;
					if (ages[i] >= lifeMax[i]) {
						if (emit) respawn(i);
						else { pos[i * 3 + 1] = -999; continue; }
					}
					vels[i][1] -= 9.2 * dt;
					pos[i * 3] += vels[i][0] * dt;
					pos[i * 3 + 1] += vels[i][1] * dt;
					pos[i * 3 + 2] += vels[i][2] * dt;
					if (pos[i * 3 + 1] < baseY) {
						pos[i * 3 + 1] = baseY;
						vels[i][1] *= -0.25;
						vels[i][0] *= 0.6;
						vels[i][2] *= 0.6;
					}
				}
				geo.attributes.position.needsUpdate = true;
				pts.material.opacity = emit ? 1 : Math.max(0, (DUR - elapsed) / 700);
				requestAnimationFrame(stepF);
			};
			requestAnimationFrame(stepF);
			return;
		}

		if (kind === "confetti") {
			const group = new THREE.Group();
			group.name = "spkmod_fw_confetti";
			const pieces = [];
			const geo = window.spkmod3dPool ? window.spkmod3dPool.plane(THREE, 0.16, 0.08) : new THREE.PlaneGeometry(0.16, 0.08);
			const onConcertStage = !!window.spkmodConcertStage?.isOnConcertStage?.(worldPos);
			const baseConfCount = onConcertStage ? 60 : 48;
			const count = window.spkmodIsPerfThrottled?.() ? Math.round(baseConfCount * 0.55) : baseConfCount;
			for (let i = 0; i < count; i++) {
				const mat = new THREE.MeshBasicMaterial({
					color: palette[i % palette.length],
					side: THREE.DoubleSide,
					transparent: true,
					opacity: 1,
					depthWrite: false
				});
				const m = new THREE.Mesh(geo, mat);
				m.position.set(baseX, baseY + (onConcertStage ? 1.25 : 1.2), baseZ + (onConcertStage ? -0.4 : 0));
				group.add(m);
				let vx, vy, vz;
				if (onConcertStage) {
					vx = (Math.random() - 0.5) * 6.8;
					vy = 3.1 + Math.random() * 3.1;
					vz = -(4.6 + Math.random() * 6.0);
				} else {
					const a = Math.random() * Math.PI * 2;
					const spd = 1.0 + Math.random() * 2.6;
					vx = Math.cos(a) * spd;
					vy = 2.8 + Math.random() * 2.8;
					vz = Math.sin(a) * spd;
				}
				pieces.push({
					mesh: m,
					vx,
					vy,
					vz,
					rx: (Math.random() - 0.5) * 9,
					ry: (Math.random() - 0.5) * 9,
					rz: (Math.random() - 0.5) * 9,
					phase: Math.random() * Math.PI * 2
				});
			}
			gs.scene.add(group);
			const start = performance.now();
			let prev = start;
			const DUR = onConcertStage ? 3200 : 2600;
			const dragBase = onConcertStage ? 0.56 : 0.32;
			const step = () => {
				const now = performance.now();
				const dt = Math.min(0.05, (now - prev) / 1000);
				prev = now;
				const t = (now - start) / DUR;
				if (t >= 1 || !group.parent) {
					try {
						group.removeFromParent();
						if (!geo?.userData?.__spkmodPooled) geo.dispose();
						for (const pc of pieces) pc.mesh.material.dispose();
					} catch (_) {}
					done();
					return;
				}
				const drag = Math.pow(dragBase, dt);
				const op = t > 0.7 ? Math.max(0, (1 - t) / 0.3) : 1;
				for (const pc of pieces) {
					pc.vx *= drag;
					pc.vz *= drag;
					pc.vy -= 2.9 * dt;
					if (pc.vy < -1.1) pc.vy = -1.1;
					const sway = Math.sin(t * 10 + pc.phase) * 0.75;
					pc.mesh.position.x += (pc.vx + sway * 0.45) * dt;
					pc.mesh.position.y += pc.vy * dt;
					pc.mesh.position.z += (pc.vz + Math.cos(t * 8 + pc.phase) * 0.35) * dt;
					pc.mesh.rotation.x += pc.rx * dt;
					pc.mesh.rotation.y += pc.ry * dt;
					pc.mesh.rotation.z += pc.rz * dt;
					pc.mesh.material.opacity = op;
				}
				requestAnimationFrame(step);
			};
			requestAnimationFrame(step);
			return;
		}

		if (kind === "sakura") {
			const group = new THREE.Group();
			group.name = "spkmod_fw_sakura";
			const tex = getFwTexture(THREE, "petal");
			const geo = new THREE.PlaneGeometry(0.18, 0.18);
			const petals = [];
			for (let i = 0; i < 44; i++) {
				const mat = new THREE.MeshBasicMaterial({
					map: tex,
					color: palette[i % palette.length],
					side: THREE.DoubleSide,
					transparent: true,
					opacity: 0.95,
					depthWrite: false
				});
				const m = new THREE.Mesh(geo, mat);
				const a = Math.random() * Math.PI * 2;
				const r = Math.random() * 1.8;
				m.position.set(baseX + Math.cos(a) * r, baseY + 2.0 + Math.random() * 2.2, baseZ + Math.sin(a) * r);
				m.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI);
				group.add(m);
				petals.push({
					mesh: m,
					ang: a,
					fall: 0.55 + Math.random() * 0.65,
					swirl: 0.5 + Math.random() * 0.9,
					rx: (Math.random() - 0.5) * 3.0,
					ry: (Math.random() - 0.5) * 3.0,
					rz: (Math.random() - 0.5) * 2.6,
					phase: Math.random() * Math.PI * 2
				});
			}
			gs.scene.add(group);
			const start = performance.now();
			let prev = start;
			const DUR = 3200;
			const step = () => {
				const now = performance.now();
				const dt = Math.min(0.05, (now - prev) / 1000);
				prev = now;
				const t = (now - start) / DUR;
				if (t >= 1 || !group.parent) {
					try {
						group.removeFromParent();
						geo.dispose();
						for (const pt of petals) pt.mesh.material.dispose();
					} catch (_) {}
					done();
					return;
				}
				const op = t < 0.12 ? t / 0.12 : (t > 0.72 ? Math.max(0, (1 - t) / 0.28) : 0.95);
				for (const pt of petals) {
					const wind = Math.sin(t * 5.2 + pt.phase) * pt.swirl;
					pt.mesh.position.x += (Math.cos(pt.ang) * 0.3 + wind * 0.65) * dt;
					pt.mesh.position.y -= pt.fall * dt;
					pt.mesh.position.z += (Math.sin(pt.ang) * 0.3 + Math.cos(t * 4.4 + pt.phase) * pt.swirl * 0.5) * dt;
					pt.mesh.rotation.x += pt.rx * dt;
					pt.mesh.rotation.y += pt.ry * dt;
					pt.mesh.rotation.z += pt.rz * dt;
					pt.mesh.material.opacity = op;
				}
				requestAnimationFrame(step);
			};
			requestAnimationFrame(step);
			return;
		}

		if (kind === "hearts") {
			const group = new THREE.Group();
			group.name = "spkmod_fw_hearts";
			const tex = getFwTexture(THREE, "heart");
			const hearts = [];
			for (let i = 0; i < 30; i++) {
				const mat = new THREE.SpriteMaterial({
					map: tex,
					color: palette[i % palette.length],
					transparent: true,
					opacity: 0,
					depthWrite: false
				});
				const sp = new THREE.Sprite(mat);
				const a = (i / 30) * Math.PI * 2 + Math.random() * 0.3;
				const baseR = 0.25 + Math.random() * 0.95;
				const sz = 0.26 + Math.random() * 0.24;
				sp.position.set(baseX + Math.cos(a) * baseR, baseY + 0.8 + Math.random() * 0.5, baseZ + Math.sin(a) * baseR);
				sp.scale.set(sz, sz, 1);
				group.add(sp);
				hearts.push({
					sp,
					ang: a,
					baseR,
					sz,
					rise: 1.0 + Math.random() * 0.9,
					spin: (Math.random() < 0.5 ? 1 : -1) * (1.2 + Math.random() * 1.1),
					phase: Math.random() * Math.PI * 2,
					delay: Math.random() * 0.22
				});
			}
			gs.scene.add(group);
			const start = performance.now();
			const DUR = 2500;
			const step = () => {
				const now = performance.now();
				const t = (now - start) / DUR;
				if (t >= 1 || !group.parent) {
					try {
						group.removeFromParent();
						for (const h of hearts) h.sp.material.dispose();
					} catch (_) {}
					done();
					return;
				}
				for (const h of hearts) {
					const lt = Math.max(0, Math.min(1, (t - h.delay) / (1 - h.delay)));
					if (lt <= 0) continue;
					const curA = h.ang + lt * h.spin * Math.PI * 0.8;
					const curR = h.baseR * (0.65 + lt * 0.95);
					h.sp.position.set(
						baseX + Math.cos(curA) * curR,
						baseY + 0.8 + lt * 3.6 * (h.rise / 1.45),
						baseZ + Math.sin(curA) * curR
					);
					const beat = 1 + Math.sin(lt * Math.PI * 8 + h.phase) * 0.14;
					const s = h.sz * beat * (lt < 0.15 ? lt / 0.15 : 1);
					h.sp.scale.set(s, s, 1);
					h.sp.material.opacity = lt < 0.12 ? lt / 0.12 : (lt > 0.65 ? Math.max(0, (1 - lt) / 0.35) : 0.95);
				}
				requestAnimationFrame(step);
			};
			requestAnimationFrame(step);
			return;
		}

		// Default: Randomized New Year's 2-phase firework (54 styles, 20 3D shapes, 9 textures, 8 sounds)
		let styleIdx = Math.floor(Math.random() * FW_SHOW_STYLES.length);
		if (isForcedShape) {
			const matches = [];
			for (let i = 0; i < FW_SHOW_STYLES.length; i++) {
				if (FW_SHOW_STYLES[i].shape === kind) matches.push(i);
			}
			if (matches.length) styleIdx = matches[Math.floor(Math.random() * matches.length)];
		} else if (FW_SHOW_STYLES.length > 1 && styleIdx === lastFwStyleIdx) {
			styleIdx = (styleIdx + 1 + Math.floor(Math.random() * (FW_SHOW_STYLES.length - 1))) % FW_SHOW_STYLES.length;
		}
		lastFwStyleIdx = styleIdx;
		const style = FW_SHOW_STYLES[styleIdx];
		playFwSound(kind, worldPos, style.sound);

		const sparkTex = getFwTexture(THREE, "spark");
		const outerTex = getFwTexture(THREE, style.tex || "spark");
		const innerTex = getFwTexture(THREE, style.innerTex || "star");
		const styleColors = style.colors && style.colors.length ? style.colors : palette;
		const sizeScale = (style.size || 1.15) * (1.15 + Math.random() * 0.35);
		const driftX = (Math.random() - 0.5) * 3.4;
		const driftZ = (Math.random() - 0.5) * 3.4;
		const apexX = baseX + driftX;
		const apexY = baseY + 8.2 + Math.random() * 4.8;
		const apexZ = baseZ + driftZ;

		const rocket = new THREE.Sprite(new THREE.SpriteMaterial({
			map: sparkTex, color: styleColors[0], transparent: true, opacity: 1, blending: THREE.AdditiveBlending, depthWrite: false
		}));
		rocket.scale.set(0.42 * Math.min(1.25, sizeScale), 0.42 * Math.min(1.25, sizeScale), 1);
		rocket.position.set(baseX, baseY + 0.8, baseZ);
		gs.scene.add(rocket);

		const MAX_TRAIL = 22;
		const trailPos = new Float32Array(MAX_TRAIL * 3);
		for (let i = 0; i < MAX_TRAIL; i++) {
			trailPos[i * 3] = baseX; trailPos[i * 3 + 1] = baseY + 0.8; trailPos[i * 3 + 2] = baseZ;
		}
		const trailGeo = new THREE.BufferGeometry();
		trailGeo.setAttribute("position", new THREE.BufferAttribute(trailPos, 3));
		const trailPts = new THREE.Points(trailGeo, new THREE.PointsMaterial({
			map: sparkTex, size: 0.28, color: styleColors[0], transparent: true, opacity: 0.88, blending: THREE.AdditiveBlending, depthWrite: false
		}));
		gs.scene.add(trailPts);

		const tiltYaw = Math.random() * Math.PI * 2;
		const tiltPitch = (Math.random() - 0.5) * 0.9;
		const tiltRoll = (Math.random() - 0.5) * 0.5;
		const cosY = Math.cos(tiltYaw), sinY = Math.sin(tiltYaw);
		const cosP = Math.cos(tiltPitch), sinP = Math.sin(tiltPitch);
		const cosR = Math.cos(tiltRoll), sinR = Math.sin(tiltRoll);
		const orientVec = (x, y, z) => {
			const x1 = x * cosR - y * sinR;
			const y1 = x * sinR + y * cosR;
			const y2 = y1 * cosP - z * sinP;
			const z2 = y1 * sinP + z * cosP;
			return [x1 * cosY + z2 * sinY, y2, -x1 * sinY + z2 * cosY];
		};

		const buildShapeVelocities = (shape, count, minSpd, maxSpd, scale) => {
			const vels = [];
			const randSpd = () => (minSpd + Math.random() * (maxSpd - minSpd)) * scale;
			if (shape === "ring") {
				for (let i = 0; i < count; i++) {
					const a = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.04;
					const spd = randSpd();
					vels.push(orientVec(Math.cos(a) * spd, Math.sin(a) * spd, (Math.random() - 0.5) * 0.35 * scale));
				}
			} else if (shape === "double_ring") {
				const half = Math.floor(count / 2);
				for (let i = 0; i < count; i++) {
					const isSecond = i >= half;
					const a = ((i % half) / half) * Math.PI * 2;
					const spd = randSpd() * (isSecond ? 0.78 : 1.0);
					vels.push(isSecond
						? orientVec(Math.cos(a) * spd, (Math.random() - 0.5) * 0.25 * scale, Math.sin(a) * spd)
						: orientVec(Math.cos(a) * spd, Math.sin(a) * spd, (Math.random() - 0.5) * 0.25 * scale));
				}
			} else if (shape === "star") {
				for (let i = 0; i < count; i++) {
					const f = (i / count) * 5;
					const seg = Math.floor(f);
					const t = f - seg;
					const a0 = (seg / 5) * Math.PI * 2 - Math.PI / 2;
					const a1 = ((seg + 0.5) / 5) * Math.PI * 2 - Math.PI / 2;
					const a2 = ((seg + 1) / 5) * Math.PI * 2 - Math.PI / 2;
					const p0x = Math.cos(a0), p0y = Math.sin(a0);
					const p1x = Math.cos(a1) * 0.42, p1y = Math.sin(a1) * 0.42;
					const p2x = Math.cos(a2), p2y = Math.sin(a2);
					const sx = t < 0.5 ? p0x + (p1x - p0x) * (t * 2) : p1x + (p2x - p1x) * ((t - 0.5) * 2);
					const sy = t < 0.5 ? p0y + (p1y - p0y) * (t * 2) : p1y + (p2y - p1y) * ((t - 0.5) * 2);
					const spd = maxSpd * scale * (0.94 + Math.random() * 0.12);
					vels.push(orientVec(sx * spd, sy * spd, (Math.random() - 0.5) * 0.3 * scale));
				}
			} else if (shape === "heart") {
				for (let i = 0; i < count; i++) {
					const t = (i / count) * Math.PI * 2;
					const hx = 16 * Math.pow(Math.sin(t), 3) / 16;
					const hy = (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 16;
					const spd = maxSpd * scale * (0.95 + Math.random() * 0.1);
					vels.push(orientVec(hx * spd, hy * spd, (Math.random() - 0.5) * 0.3 * scale));
				}
			} else if (shape === "palm") {
				const fronds = 6 + Math.floor(Math.random() * 3);
				for (let i = 0; i < count; i++) {
					const fIdx = i % fronds;
					const layer = Math.floor(i / fronds) / Math.max(1, Math.floor(count / fronds));
					const theta = (fIdx / fronds) * Math.PI * 2 + (Math.random() - 0.5) * 0.12;
					const elev = 0.38 + (Math.random() - 0.5) * 0.18;
					const spd = (minSpd + (maxSpd - minSpd) * (0.45 + layer * 0.65)) * scale;
					vels.push([Math.cos(theta) * Math.cos(elev) * spd, Math.sin(elev) * spd + 0.9 * scale, Math.sin(theta) * Math.cos(elev) * spd]);
				}
			} else if (shape === "spiral") {
				const arms = 2 + Math.floor(Math.random() * 2);
				for (let i = 0; i < count; i++) {
					const arm = i % arms;
					const k = Math.floor(i / arms) / Math.max(1, Math.floor(count / arms));
					const a = arm * (Math.PI * 2 / arms) + k * Math.PI * 2.8;
					const spd = (0.55 + k * 0.85) * maxSpd * scale;
					vels.push(orientVec(Math.cos(a) * spd, Math.sin(a) * spd, (k - 0.5) * 1.4 * scale));
				}
			} else if (shape === "crossette") {
				const beams = 6 + Math.floor(Math.random() * 3);
				for (let i = 0; i < count; i++) {
					const bIdx = i % beams;
					const theta = (bIdx / beams) * Math.PI * 2;
					const phi = bIdx % 2 === 0 ? 1.05 : 2.08;
					const spd = maxSpd * scale * (0.85 + Math.random() * 0.2);
					const j = 0.35 * scale;
					vels.push([
						Math.sin(phi) * Math.cos(theta) * spd + (Math.random() - 0.5) * j,
						Math.cos(phi) * spd + (Math.random() - 0.5) * j,
						Math.sin(phi) * Math.sin(theta) * spd + (Math.random() - 0.5) * j
					]);
				}
			} else if (shape === "brocade_crown") {
				for (let i = 0; i < count; i++) {
					const theta = Math.random() * Math.PI * 2;
					const phi = i % 3 === 0 ? (Math.PI * 0.5 + (Math.random() - 0.5) * 0.2) : Math.acos(Math.random() * 0.92);
					const spd = randSpd();
					vels.push([Math.sin(phi) * Math.cos(theta) * spd, Math.cos(phi) * spd + 0.35 * scale, Math.sin(phi) * Math.sin(theta) * spd]);
				}
			} else if (shape === "willow") {
				for (let i = 0; i < count; i++) {
					const theta = Math.random() * Math.PI * 2;
					const phi = Math.acos(2 * Math.random() - 1);
					const spd = randSpd() * 0.88;
					vels.push([Math.sin(phi) * Math.cos(theta) * spd, Math.cos(phi) * spd * 0.8 + 0.55 * scale, Math.sin(phi) * Math.sin(theta) * spd]);
				}
			} else if (shape === "saturn") {
				const coreCount = Math.floor(count * 0.42);
				for (let i = 0; i < coreCount; i++) {
					const theta = Math.random() * Math.PI * 2;
					const phi = Math.acos(2 * Math.random() - 1);
					const spd = maxSpd * scale * (0.42 + Math.random() * 0.14);
					vels.push([Math.sin(phi) * Math.cos(theta) * spd, Math.cos(phi) * spd, Math.sin(phi) * Math.sin(theta) * spd]);
				}
				const ringCount = count - coreCount;
				for (let i = 0; i < ringCount; i++) {
					const a = (i / ringCount) * Math.PI * 2;
					const spd = maxSpd * scale * (0.98 + (Math.random() - 0.5) * 0.14);
					vels.push(orientVec(Math.cos(a) * spd, (Math.random() - 0.5) * 0.18 * scale, Math.sin(a) * spd));
				}
			} else if (shape === "butterfly") {
				for (let i = 0; i < count; i++) {
					const t = (i / count) * Math.PI * 12;
					const r = (Math.exp(Math.cos(t)) - 2 * Math.cos(4 * t) + Math.pow(Math.sin(t / 12), 5)) * 0.34;
					const spd = maxSpd * scale * r * (0.92 + Math.random() * 0.16);
					vels.push(orientVec(Math.sin(t) * spd, Math.cos(t) * spd, (Math.random() - 0.5) * 0.35 * scale));
				}
			} else if (shape === "helix") {
				const half = Math.floor(count / 2);
				for (let i = 0; i < count; i++) {
					const strand = i >= half ? Math.PI : 0;
					const k = (i % half) / Math.max(1, half);
					const a = k * Math.PI * 4 + strand;
					const spd = maxSpd * scale * (0.55 + Math.abs(k - 0.5) * 0.9);
					vels.push(orientVec(Math.cos(a) * spd * 0.65, (k - 0.5) * 2.1 * maxSpd * scale * 0.55, Math.sin(a) * spd * 0.65));
				}
			} else if (shape === "galaxy") {
				const arms = 4;
				for (let i = 0; i < count; i++) {
					const arm = i % arms;
					const k = Math.floor(i / arms) / Math.max(1, Math.floor(count / arms));
					const a = arm * (Math.PI * 2 / arms) + k * Math.PI * 2.4;
					const rad = (0.2 + Math.pow(k, 0.8) * 1.15) * maxSpd * scale;
					vels.push(orientVec(Math.cos(a) * rad, (Math.random() - 0.5) * 0.32 * scale * (1 - k * 0.6), Math.sin(a) * rad));
				}
			} else if (shape === "flower") {
				for (let i = 0; i < count; i++) {
					const t = (i / count) * Math.PI * 2;
					const r = 0.38 + 0.68 * Math.abs(Math.cos(3 * t));
					const spd = maxSpd * scale * r * (0.94 + Math.random() * 0.12);
					vels.push(orientVec(Math.cos(t) * spd, Math.sin(t) * spd, (Math.random() - 0.5) * 0.25 * scale));
				}
			} else if (shape === "comet_fan") {
				const beams = 7;
				for (let i = 0; i < count; i++) {
					const b = i % beams;
					const layer = Math.floor(i / beams) / Math.max(1, Math.floor(count / beams));
					const ang = ((b / (beams - 1)) - 0.5) * 1.55;
					const spd = (0.55 + layer * 0.72) * maxSpd * scale;
					vels.push(orientVec(Math.sin(ang) * spd, Math.cos(ang) * spd * 0.95 + 0.6 * scale, (Math.random() - 0.5) * 0.4 * scale));
				}
			} else if (shape === "cascade") {
				for (let i = 0; i < count; i++) {
					const a = (i / count) * Math.PI * 2;
					const spd = maxSpd * scale * (0.55 + Math.random() * 0.45);
					vels.push([Math.cos(a) * spd * 1.15, (Math.random() * 0.55 + 0.2) * scale, Math.sin(a) * spd * 0.55]);
				}
			} else if (shape === "mega_crackler") {
				for (let i = 0; i < count; i++) {
					const theta = Math.random() * Math.PI * 2;
					const phi = Math.acos(2 * Math.random() - 1);
					const spd = maxSpd * scale * (0.65 + Math.random() * 0.5);
					vels.push([Math.sin(phi) * Math.cos(theta) * spd, Math.cos(phi) * spd, Math.sin(phi) * Math.sin(theta) * spd]);
				}
			} else if (shape === "phoenix") {
				for (let i = 0; i < count; i++) {
					const f = i / count;
					if (f < 0.72) {
						const side = i % 2 === 0 ? 1 : -1;
						const u = (f / 0.72);
						const wx = side * (0.25 + u * 1.15) * maxSpd * scale;
						const wy = (Math.sin(u * Math.PI) * 0.95 - 0.15 + (Math.random() - 0.5) * 0.16) * maxSpd * scale;
						vels.push(orientVec(wx, wy, (Math.random() - 0.5) * 0.35 * scale));
					} else {
						const u = (f - 0.72) / 0.28;
						vels.push(orientVec((Math.random() - 0.5) * 0.35 * maxSpd * scale, -(0.2 + u * 0.95) * maxSpd * scale, (Math.random() - 0.5) * 0.3 * scale));
					}
				}
			} else if (shape === "dna_tornado") {
				const half = Math.floor(count / 2);
				for (let i = 0; i < count; i++) {
					const k = (i % half) / Math.max(1, half);
					const ang = k * Math.PI * 5 + (i >= half ? Math.PI : 0);
					const r = (0.18 + k * 0.85) * maxSpd * scale;
					vels.push([Math.cos(ang) * r, (k - 0.35) * 1.45 * maxSpd * scale, Math.sin(ang) * r]);
				}
			} else if (shape === "crown") {
				for (let i = 0; i < count; i++) {
					const a = (i / count) * Math.PI * 2;
					const peak = Math.pow(Math.abs(Math.cos(a * 2.5)), 1.6);
					const r = maxSpd * scale * 0.85;
					const y = (peak * 0.65 - 0.1) * maxSpd * scale;
					vels.push(orientVec(Math.cos(a) * r, y, Math.sin(a) * r * 0.35));
				}
			} else if (shape === "heart_ring") {
				const half = Math.floor(count * 0.55);
				for (let i = 0; i < count; i++) {
					if (i < half) {
						const t = (i / half) * Math.PI * 2;
						const hx = 16 * Math.pow(Math.sin(t), 3) / 18;
						const hy = (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 18;
						vels.push(orientVec(hx * maxSpd * scale, hy * maxSpd * scale, (Math.random() - 0.5) * 0.2 * scale));
					} else {
						const a = ((i - half) / Math.max(1, count - half)) * Math.PI * 2;
						const spd = maxSpd * scale * 1.15;
						vels.push(orientVec(Math.cos(a) * spd, Math.sin(a) * spd, (Math.random() - 0.5) * 0.25 * scale));
					}
				}
			} else if (shape === "firefly_swarm") {
				for (let i = 0; i < count; i++) {
					const th = Math.random() * Math.PI * 2;
					const ph = Math.acos(2 * Math.random() - 1);
					const spd = maxSpd * scale * (0.25 + Math.random() * 0.95);
					vels.push([Math.sin(ph) * Math.cos(th) * spd, Math.cos(ph) * spd * 0.7 + 0.3 * scale, Math.sin(ph) * Math.sin(th) * spd]);
				}
			} else if (shape === "dragon_spiral") {
				for (let i = 0; i < count; i++) {
					const k = i / count;
					const a = k * Math.PI * 6;
					const r = (0.3 + Math.sin(k * Math.PI) * 0.85) * maxSpd * scale;
					vels.push(orientVec(Math.cos(a) * r, (k - 0.5) * 1.8 * maxSpd * scale, Math.sin(a) * r));
				}
			} else {
				// peony, chrysanthemum, double_shell
				for (let i = 0; i < count; i++) {
					const theta = Math.random() * Math.PI * 2;
					const phi = Math.acos(2 * Math.random() - 1);
					const spd = shape === "peony" ? (maxSpd * scale * (0.88 + Math.random() * 0.16)) : randSpd();
					vels.push([Math.sin(phi) * Math.cos(theta) * spd, Math.cos(phi) * spd, Math.sin(phi) * Math.sin(theta) * spd]);
				}
			}
			return vels;
		};

		let exploded = false;
		let extraTriggered = false;
		let outerPts = null, outerGeo = null, outerVels = null;
		let innerPts = null, innerGeo = null, innerVels = null;
		let extraPts = null, extraGeo = null, extraVels = null;
		let flashSp = null;
		let shockSp = null;
		const ROCKET_MS = 620;
		const BURST_MS = (style.shape === "willow" || style.shape === "brocade_crown" || style.shape === "cascade") ? 2750 : 2280;
		const TOTAL_MS = ROCKET_MS + BURST_MS;
		const start = performance.now();
		let prev = start;

		const mkShellAt = (ox, oy, oz, count, tex, vels, size, hexArr) => {
			const pos = new Float32Array(count * 3);
			const cols = new Float32Array(count * 3);
			for (let i = 0; i < count; i++) {
				pos[i * 3] = ox; pos[i * 3 + 1] = oy; pos[i * 3 + 2] = oz;
				col.setHex(hexArr[i % hexArr.length]);
				cols[i * 3] = col.r; cols[i * 3 + 1] = col.g; cols[i * 3 + 2] = col.b;
			}
			const g = new THREE.BufferGeometry();
			g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
			g.setAttribute("color", new THREE.BufferAttribute(cols, 3));
			const p = new THREE.Points(g, new THREE.PointsMaterial({
				map: tex, size, vertexColors: true, transparent: true, opacity: 1, blending: THREE.AdditiveBlending, depthWrite: false
			}));
			gs.scene.add(p);
			return { p, g, vels };
		};

		const step = () => {
			const now = performance.now();
			const dt = Math.min(0.05, (now - prev) / 1000);
			prev = now;
			const elapsed = now - start;
			if (elapsed >= TOTAL_MS) {
				disposeObj(rocket);
				disposeObj(trailPts);
				disposeObj(outerPts);
				disposeObj(innerPts);
				disposeObj(extraPts);
				disposeObj(flashSp);
				disposeObj(shockSp);
				done();
				return;
			}
			if (elapsed < ROCKET_MS) {
				const k = elapsed / ROCKET_MS;
				const eased = 1 - Math.pow(1 - k, 2.2);
				const cx = baseX + driftX * k + Math.sin(k * Math.PI * 5) * 0.08;
				const cy = baseY + 0.8 + (apexY - (baseY + 0.8)) * eased;
				const cz = baseZ + driftZ * k + Math.cos(k * Math.PI * 4) * 0.08;
				rocket.position.set(cx, cy, cz);
				const arr = trailGeo.attributes.position.array;
				for (let i = MAX_TRAIL - 1; i > 0; i--) {
					arr[i * 3] = arr[(i - 1) * 3];
					arr[i * 3 + 1] = arr[(i - 1) * 3 + 1];
					arr[i * 3 + 2] = arr[(i - 1) * 3 + 2];
				}
				arr[0] = cx; arr[1] = cy; arr[2] = cz;
				trailGeo.attributes.position.needsUpdate = true;
			} else {
				if (!exploded) {
					exploded = true;
					disposeObj(rocket);
					rocket.parent = null;
					trailPts.material.opacity = 0.45;
					flashSp = new THREE.Sprite(new THREE.SpriteMaterial({
						map: sparkTex, color: styleColors[0], transparent: true, opacity: 1, blending: THREE.AdditiveBlending, depthWrite: false
					}));
					flashSp.position.set(apexX, apexY, apexZ);
					flashSp.scale.set(2.9 * sizeScale, 2.9 * sizeScale, 1);
					gs.scene.add(flashSp);
					if (sizeScale >= 1.35 || style.shape === "saturn" || style.shape === "galaxy" || style.shape === "mega_crackler" || style.shape === "butterfly") {
						shockSp = new THREE.Sprite(new THREE.SpriteMaterial({
							map: getFwTexture(THREE, "ring"), color: styleColors[0], transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false
						}));
						shockSp.position.set(apexX, apexY, apexZ);
						shockSp.scale.set(1.4 * sizeScale, 1.4 * sizeScale, 1);
						gs.scene.add(shockSp);
					}

					const outerCount = (style.shape === "mega_crackler" || style.shape === "galaxy" || style.shape === "cascade") ? 120 : (style.shape === "palm" ? 96 : (style.shape === "willow" || style.shape === "brocade_crown" || style.shape === "saturn" || style.shape === "butterfly" ? 108 : 84));
					const innerCount = style.shape === "ring" || style.shape === "star" || style.shape === "heart" ? 38 : 52;
					const outerV = buildShapeVelocities(style.shape, outerCount, 3.2, 5.6, sizeScale);
					const outer = mkShellAt(apexX, apexY, apexZ, outerCount, outerTex, outerV, 0.46 * Math.min(1.45, sizeScale), styleColors);
					outerPts = outer.p; outerGeo = outer.g; outerVels = outer.vels;

					if (style.shape !== "double_shell") {
						const innerShape = style.shape === "double_ring" ? "peony" : (style.shape === "palm" ? "chrysanthemum" : "peony");
						const innerV = buildShapeVelocities(innerShape, innerCount, 1.5, 2.9, sizeScale);
						const innerPalette = [styleColors[styleColors.length > 1 ? 1 : 0], 0xfef08a, 0xffffff];
						const inner = mkShellAt(apexX, apexY, apexZ, innerCount, innerTex, innerV, 0.54 * Math.min(1.35, sizeScale), innerPalette);
						innerPts = inner.p; innerGeo = inner.g; innerVels = inner.vels;
					}
				}
				const bt = (elapsed - ROCKET_MS) / BURST_MS;
				if (!extraTriggered && (style.shape === "double_shell" && bt >= 0.24)) {
					extraTriggered = true;
					const innerV = buildShapeVelocities("chrysanthemum", 44, 1.6, 2.9, sizeScale);
					const innerPalette = [styleColors[styleColors.length > 1 ? 1 : 0], styleColors[styleColors.length - 1], 0xffffff];
					const ex = mkShellAt(apexX, apexY, apexZ, 44, innerTex, innerV, 0.46 * Math.min(1.25, sizeScale), innerPalette);
					extraPts = ex.p; extraGeo = ex.g; extraVels = ex.vels;
				} else if (!extraTriggered && (style.shape === "crossette" || style.shape === "mega_crackler") && bt >= (style.shape === "mega_crackler" ? 0.30 : 0.34) && outerGeo) {
					extraTriggered = true;
					const arrSrc = outerGeo.attributes.position.array;
					const seedCount = Math.min(style.shape === "mega_crackler" ? 10 : 8, Math.floor(arrSrc.length / 3));
					const perCluster = style.shape === "mega_crackler" ? 9 : 8;
					const exPos = new Float32Array(seedCount * perCluster * 3);
					const exCols = new Float32Array(seedCount * perCluster * 3);
					const exVels = [];
					for (let s = 0; s < seedCount; s++) {
						const si = Math.floor((s / seedCount) * (arrSrc.length / 3));
						const sx = arrSrc[si * 3], sy = arrSrc[si * 3 + 1], sz = arrSrc[si * 3 + 2];
						for (let j = 0; j < perCluster; j++) {
							const idx = s * perCluster + j;
							exPos[idx * 3] = sx; exPos[idx * 3 + 1] = sy; exPos[idx * 3 + 2] = sz;
							col.setHex(styleColors[(s + j) % styleColors.length]);
							exCols[idx * 3] = col.r; exCols[idx * 3 + 1] = col.g; exCols[idx * 3 + 2] = col.b;
							const th = Math.random() * Math.PI * 2;
							const ph = Math.acos(2 * Math.random() - 1);
							const sp = (1.1 + Math.random() * 1.55) * sizeScale;
							exVels.push([Math.sin(ph) * Math.cos(th) * sp, Math.cos(ph) * sp, Math.sin(ph) * Math.sin(th) * sp]);
						}
					}
					const g = new THREE.BufferGeometry();
					g.setAttribute("position", new THREE.BufferAttribute(exPos, 3));
					g.setAttribute("color", new THREE.BufferAttribute(exCols, 3));
					extraPts = new THREE.Points(g, new THREE.PointsMaterial({
						map: innerTex, size: 0.36 * Math.min(1.25, sizeScale), vertexColors: true, transparent: true, opacity: 1, blending: THREE.AdditiveBlending, depthWrite: false
					}));
					extraGeo = g; extraVels = exVels;
					gs.scene.add(extraPts);
				}
				if (trailPts.parent) trailPts.material.opacity = Math.max(0, 0.45 * (1 - bt * 2.5));
				if (flashSp && flashSp.parent) {
					const fk = Math.min(1, bt / 0.16);
					const fs = (2.2 + fk * 2.8) * sizeScale;
					flashSp.scale.set(fs, fs, 1);
					flashSp.material.opacity = Math.max(0, 1 - fk);
					if (fk >= 1) { disposeObj(flashSp); flashSp = null; }
				}
				if (shockSp && shockSp.parent) {
					const sk = Math.min(1, bt / 0.38);
					const ss = (1.4 + sk * 7.8) * sizeScale;
					shockSp.scale.set(ss, ss, 1);
					shockSp.material.opacity = Math.max(0, (1 - sk) * 0.72);
					if (sk >= 1) { disposeObj(shockSp); shockSp = null; }
				}
				const drag = Math.pow(style.drag || 0.24, dt);
				const updateShell = (pts, geo, vels, grav, twinkleBase, strobeMult = 1) => {
					if (!pts || !geo) return;
					const arr = geo.attributes.position.array;
					for (let i = 0; i < vels.length; i++) {
						vels[i][0] *= drag;
						vels[i][1] = vels[i][1] * drag - grav * dt;
						vels[i][2] *= drag;
						arr[i * 3] += vels[i][0] * dt;
						arr[i * 3 + 1] += vels[i][1] * dt;
						arr[i * 3 + 2] += vels[i][2] * dt;
					}
					geo.attributes.position.needsUpdate = true;
					const twinkle = (style.strobe && bt > 0.35)
						? (0.52 + 0.48 * Math.sin(elapsed * 0.065 * strobeMult + twinkleBase))
						: (bt > 0.55 ? (0.72 + 0.28 * Math.sin(elapsed * 0.04 + twinkleBase)) : 1);
					pts.material.opacity = Math.max(0, (1 - Math.pow(bt, 1.55)) * twinkle);
				};
				const gMain = style.grav || 1.5;
				updateShell(outerPts, outerGeo, outerVels, gMain, 0, 1);
				updateShell(innerPts, innerGeo, innerVels, gMain * 0.78, 1.7, 1.3);
				updateShell(extraPts, extraGeo, extraVels, gMain * 0.85, 3.1, 1.6);
			}
			requestAnimationFrame(step);
		};
		requestAnimationFrame(step);
	}

	// --- Live 1v1 Duels ---
	let activeDuel = null; // { duelId, game, oppName, oppId, myScore, oppScore, myMove, oppMove }
	let syncConcertDuelLockUi = null;
	function isPosInConcertHallOrStage(pos) {
		return !!(pos && (window.spkmodConcertStage?.isOnConcertStage?.(pos) || window.spkmodConcertStage?.isInConcertHallArea?.(pos)));
	}
	function isLocalInConcertHallOrStage() {
		const gs = typeof gameState !== "undefined" ? gameState : window.gameState;
		return !!(window.spkmodConcertStage?.isLocalInConcertHall?.() || isPosInConcertHallOrStage(gs?.playerContainer?.position));
	}
	const CARD_RANK_VAL = { "2": 2, "3": 3, "4": 4, "5": 5, "6": 6, "7": 7, "8": 8, "9": 9, "10": 10, J: 11, Q: 12, K: 13, A: 14, JOKER: 15 };
	function duelLabel(game) {
		return game === "rps" ? "✊ RPS Bo3" : game === "roll" ? "🎯 Roll 100" : "🃏 High Card";
	}
	function randomCardCode() {
		if (Math.random() < 0.04) return "JOKER";
		const ranks = ["2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K", "A"];
		const suits = ["S", "H", "D", "C"];
		return ranks[Math.floor(Math.random() * ranks.length)] + suits[Math.floor(Math.random() * suits.length)];
	}
	function cardNumeric(code) {
		if (code === "JOKER") return 15;
		return CARD_RANK_VAL[code.slice(0, -1)] || 0;
	}
	function showDuelToast(text, accent = "#fbbf24") {
		const el = document.createElement("div");
		el.textContent = text;
		el.style.cssText = `position:fixed;top:106px;left:50%;transform:translateX(-50%);z-index:2147483645;background:rgba(24,18,32,0.96);border:2px solid ${accent};border-radius:999px;padding:6px 16px;color:#fff;font-size:12.5px;font-weight:800;box-shadow:0 6px 20px rgba(0,0,0,0.65);pointer-events:none;`;
		document.body.appendChild(el);
		setTimeout(() => { el.style.opacity = "0"; el.style.transition = "opacity 0.5s"; }, 3200);
		setTimeout(() => el.remove(), 3800);
	}
	const duelBox = document.createElement("div");
	duelBox.id = "spkmod-duel-box";
	duelBox.style.cssText = "display:none;position:fixed;bottom:84px;left:50%;transform:translateX(-50%);z-index:2147483644;background:rgba(20,16,32,0.96);border:2px solid #fbbf24;border-radius:12px;padding:10px 14px;color:#fff;min-width:250px;box-shadow:0 8px 28px rgba(0,0,0,0.7);flex-direction:column;gap:8px;align-items:center;";
	document.body.appendChild(duelBox);

	// --- 3D Challenge Aura & Walk-Up Enter Button ---
	const pendingChallenges = new Map(); // duelId -> { duelId, game, fromName, fromId, expiresAt, aura, container, isMine }

	function createDuelAura(THREE) {
		const g = new THREE.Group();
		g.name = "spkmod_duel_aura";
		const ring1 = new THREE.Mesh(
			new THREE.RingGeometry(1.75, 2.05, 32),
			new THREE.MeshBasicMaterial({ color: 0xfbbf24, side: THREE.DoubleSide, transparent: true, opacity: 0.78, depthWrite: false })
		);
		ring1.rotation.x = -Math.PI / 2;
		ring1.position.y = 0.08;
		g.add(ring1);
		const ring2 = new THREE.Mesh(
			new THREE.RingGeometry(2.1, 2.22, 32),
			new THREE.MeshBasicMaterial({ color: 0xf43f5e, side: THREE.DoubleSide, transparent: true, opacity: 0.65, depthWrite: false })
		);
		ring2.rotation.x = -Math.PI / 2;
		ring2.position.y = 0.09;
		g.add(ring2);
		const wall = new THREE.Mesh(
			new THREE.CylinderGeometry(2.05, 2.05, 0.35, 32, 1, true),
			new THREE.MeshBasicMaterial({ color: 0xfbbf24, side: THREE.DoubleSide, transparent: true, opacity: 0.22, depthWrite: false })
		);
		wall.position.y = 0.18;
		g.add(wall);
		return g;
	}

	function disposeDuelAura(aura) {
		if (!aura) return;
		try {
			aura.removeFromParent();
			aura.traverse(o => {
				if (o.geometry) o.geometry.dispose();
				if (o.material) o.material.dispose();
			});
		} catch (_) {}
	}

	function removePendingChallenge(duelId) {
		const entry = pendingChallenges.get(duelId);
		if (!entry) return;
		disposeDuelAura(entry.aura);
		pendingChallenges.delete(duelId);
	}

	function findContainer(playerId, username, isMine = false) {
		const gs = typeof gameState !== "undefined" ? gameState : window.gameState;
		if (!gs) return null;
		if (isMine) return gs.playerContainer || null;
		const rpMap = gs.remotePlayers && gs.remotePlayers.remotePlayers;
		if (rpMap && typeof rpMap.get === "function") {
			if (playerId && rpMap.has(playerId)) return rpMap.get(playerId)?.container || null;
			if (username) {
				const needle = String(username).trim().toLowerCase();
				for (const rp of rpMap.values()) {
					const n = String(rp?.info?.name || rp?.name || "").trim().toLowerCase();
					if (n && n === needle) return rp?.container || null;
				}
			}
		}
		return null;
	}

	function registerPendingChallenge(duelId, game, fromName, fromId, isMine = false) {
		removePendingChallenge(duelId);
		const THREE = (typeof spkmodGetThreeIfReady === "function" ? spkmodGetThreeIfReady() : null) || window.THREE;
		const container = findContainer(fromId, fromName, isMine);
		let aura = null;
		if (THREE && container) {
			aura = createDuelAura(THREE);
			container.add(aura);
		}
		pendingChallenges.set(duelId, {
			duelId,
			game,
			fromName,
			fromId,
			expiresAt: Date.now() + 20000,
			aura,
			container,
			isMine
		});
	}

	const duelEnterBtn = document.createElement("button");
	duelEnterBtn.id = "spkmod-duel-enter-btn";
	duelEnterBtn.type = "button";
	duelEnterBtn.style.cssText = "display:none;position:fixed;bottom:136px;left:50%;transform:translateX(-50%);z-index:2147483645;background:linear-gradient(135deg,#b45309,#be123c);border:2px solid #fbbf24;color:#fff;border-radius:999px;padding:8px 18px;font-size:12.5px;font-weight:900;cursor:pointer;box-shadow:0 6px 24px rgba(0,0,0,0.7);";
	document.body.appendChild(duelEnterBtn);
	let nearbyDuelEntry = null;
	duelEnterBtn.onclick = () => {
		if (isLocalInConcertHallOrStage()) {
			duelEnterBtn.style.display = "none";
			nearbyDuelEntry = null;
			return;
		}
		if (!nearbyDuelEntry) return;
		const { duelId, game, fromName, fromId } = nearbyDuelEntry;
		removePendingChallenge(duelId);
		duelEnterBtn.style.display = "none";
		nearbyDuelEntry = null;
		activeDuel = { duelId, game, oppName: fromName, oppId: fromId, myScore: 0, oppScore: 0, myMove: null, oppMove: null };
		broadcastSocial("duel", "accept", { duelId, game, target: fromName });
		if (game === "rps") {
			renderDuelBox();
		} else {
			const mv = game === "roll" ? String(1 + Math.floor(Math.random() * 100)) : randomCardCode();
			activeDuel.myMove = mv;
			setTimeout(() => broadcastSocial("duel", "pick", { duelId, game, target: fromName, move: mv }), 550);
			resolveDuelIfReady();
		}
	};

	setInterval(() => {
		if (typeof document !== "undefined" && document.hidden) return;
		const now = Date.now();
		const gs = typeof gameState !== "undefined" ? gameState : window.gameState;
		const myPos = gs?.playerContainer?.position;
		const localInConcert = isLocalInConcertHallOrStage();
		if (typeof syncConcertDuelLockUi === "function") syncConcertDuelLockUi(localInConcert);
		if (localInConcert && activeDuel) {
			closeDuelBox();
		}
		const THREE = (typeof spkmodGetThreeIfReady === "function" ? spkmodGetThreeIfReady() : null) || window.THREE;
		let closest = null;
		let closestDist = 2.8;
		for (const [id, entry] of [...pendingChallenges]) {
			if (now >= entry.expiresAt) {
				removePendingChallenge(id);
				continue;
			}
			if (localInConcert && entry.isMine) {
				removePendingChallenge(id);
				continue;
			}
			if (entry.container?.position && isPosInConcertHallOrStage(entry.container.position)) {
				removePendingChallenge(id);
				continue;
			}
			// Reattach aura if container streamed in later
			if (!entry.aura && THREE) {
				const c = findContainer(entry.fromId, entry.fromName, entry.isMine);
				if (c) {
					entry.container = c;
					entry.aura = createDuelAura(THREE);
					c.add(entry.aura);
				}
			}
			// Pulse aura
			if (entry.aura && entry.aura.children[0]) {
				const s = 1 + Math.sin(now / 260) * 0.05;
				entry.aura.scale.set(s, 1, s);
			}
			if (!entry.isMine && myPos && entry.container && entry.container.position) {
				const d = Math.hypot(entry.container.position.x - myPos.x, entry.container.position.z - myPos.z);
				if (d < closestDist) {
					closestDist = d;
					closest = entry;
				}
			}
		}
		if (closest && !activeDuel && !localInConcert) {
			nearbyDuelEntry = closest;
			duelEnterBtn.textContent = `⚔️ Enter Duel vs ${closest.fromName} (${duelLabel(closest.game)})`;
			duelEnterBtn.style.display = "block";
		} else {
			nearbyDuelEntry = null;
			duelEnterBtn.style.display = "none";
		}
	}, 250);

	function closeDuelBox() {
		if (activeDuel && activeDuel.duelId) removePendingChallenge(activeDuel.duelId);
		activeDuel = null;
		duelBox.style.display = "none";
		duelBox.innerHTML = "";
	}
	function renderDuelBox() {
		if (!activeDuel || activeDuel.game !== "rps") { duelBox.style.display = "none"; return; }
		duelBox.style.display = "flex";
		duelBox.innerHTML = "";
		const hdr = document.createElement("div");
		hdr.style.cssText = "display:flex;width:100%;justify-content:space-between;align-items:center;font-weight:800;font-size:12px;color:#fde68a;gap:8px;";
		hdr.textContent = `⚔️ You ${activeDuel.myScore} - ${activeDuel.oppScore} ${activeDuel.oppName}`;
		const x = document.createElement("button");
		x.type = "button"; x.textContent = "✕";
		x.style.cssText = "background:none;border:none;color:#fca5a5;cursor:pointer;font-weight:900;";
		x.onclick = closeDuelBox;
		hdr.appendChild(x);
		const sub = document.createElement("div");
		sub.style.cssText = "font-size:10.5px;color:#cbd5e1;";
		sub.textContent = activeDuel.myMove ? `Picked: ${activeDuel.myMove} (waiting...)` : "Pick your move (First to 2)";
		const row = document.createElement("div");
		row.style.cssText = "display:flex;gap:6px;";
		for (const [m, lbl] of [["rock", "✊"], ["paper", "✋"], ["scissors", "✌️"]]) {
			const b = document.createElement("button");
			b.type = "button"; b.textContent = lbl;
			b.disabled = !!activeDuel.myMove;
			b.style.cssText = "background:#1e3a8a;border:1.5px solid #60a5fa;color:#fff;border-radius:8px;padding:6px 14px;font-size:18px;cursor:pointer;";
			b.onclick = () => {
				if (!activeDuel || activeDuel.myMove) return;
				activeDuel.myMove = m;
				broadcastSocial("duel", "pick", { duelId: activeDuel.duelId, game: "rps", target: activeDuel.oppName, move: m });
				renderDuelBox();
				resolveDuelIfReady();
			};
			row.appendChild(b);
		}
		duelBox.append(hdr, sub, row);
	}
	function resolveDuelIfReady() {
		if (!activeDuel || !activeDuel.myMove || !activeDuel.oppMove) return;
		const d = activeDuel;
		const myM = d.myMove, opM = d.oppMove;
		d.myMove = null; d.oppMove = null;
		if (d.game === "rps") {
			const map = { rock: "✊", paper: "✋", scissors: "✌️" };
			showOverheadBubble({ isLocal: true }, `${map[myM]}`, "#fde047");
			showOverheadBubble({ playerId: d.oppId, username: d.oppName }, `${d.oppName}: ${map[opM]}`, "#67e8f9");
			if (myM === opM) {
				showDuelToast(tSoc("socialDuelDraw", d.oppName), "#94a3b8");
			} else if ((myM === "rock" && opM === "scissors") || (myM === "paper" && opM === "rock") || (myM === "scissors" && opM === "paper")) {
				d.myScore++;
			} else {
				d.oppScore++;
			}
			if (d.myScore >= 2) {
				showDuelToast(tSoc("socialDuelWin", d.oppName), "#4ade80");
				submitDuelResult("win");
				window.spkmodUnlockAchievement?.("duelist");
				closeDuelBox();
				return;
			}
			if (d.oppScore >= 2) {
				showDuelToast(tSoc("socialDuelLose", d.oppName), "#f87171");
				submitDuelResult("loss");
				window.spkmodUnlockAchievement?.("duelist");
				closeDuelBox();
				return;
			}
			renderDuelBox();
		} else {
			let myV = 0, opV = 0, myLbl = "", opLbl = "";
			if (d.game === "roll") {
				myV = parseInt(myM, 10) || 0; opV = parseInt(opM, 10) || 0;
				myLbl = `🎯 ${myV}`; opLbl = `${d.oppName}: 🎯 ${opV}`;
			} else {
				myV = cardNumeric(myM); opV = cardNumeric(opM);
				myLbl = `🃏 ${formatCard(myM)}`; opLbl = `${d.oppName}: 🃏 ${formatCard(opM)}`;
			}
			showOverheadBubble({ isLocal: true }, myLbl, "#fde047");
			showOverheadBubble({ playerId: d.oppId, username: d.oppName }, opLbl, "#67e8f9");
			if (myV > opV) { showDuelToast(tSoc("socialDuelWin", d.oppName), "#4ade80"); submitDuelResult("win"); }
			else if (opV > myV) { showDuelToast(tSoc("socialDuelLose", d.oppName), "#f87171"); submitDuelResult("loss"); }
			else { showDuelToast(tSoc("socialDuelDraw", d.oppName), "#94a3b8"); submitDuelResult("draw"); }
			window.spkmodUnlockAchievement?.("duelist");
			closeDuelBox();
		}
	}

	function submitDuelResult(result) {
		if (result === "win") {
			try {
				const w = (parseInt(localStorage.getItem("spkmod-duel-wins") || "0", 10) || 0) + 1;
				localStorage.setItem("spkmod-duel-wins", String(w));
				if (w >= 5) window.spkmodUnlockAchievement?.("duel_win5");
				if (w >= 15) window.spkmodUnlockAchievement?.("duel_win15");
			} catch (_) {}
		}
		const info = getMyInfo();
		if (!info.username || info.username === "Anonymous" || info.level < 3) return;
		const baseUrl = typeof SPKMOD_SERVER_URL === "string" ? SPKMOD_SERVER_URL : "";
		if (!baseUrl) return;
		const safeFetch = window.spkmodSafeFetch || window.fetch;
		safeFetch(`${baseUrl}/api/social/rankings`, {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({
				type: "duel",
				result,
				username: info.username,
				playerId: info.playerId,
				level: info.level
			})
		}).catch(() => {});
	}

	const duelRanksModal = document.createElement("div");
	duelRanksModal.id = "spkmod-duel-ranks-modal";
	duelRanksModal.className = "hidden";
	duelRanksModal.style.cssText = "position:fixed;top:22%;left:50%;width:320px;max-width:94vw;color:#f8fafc;background:rgba(18,22,34,0.97);border:2px solid #fbbf24;border-radius:12px;padding:10px 12px;box-sizing:border-box;box-shadow:0 12px 32px rgba(0,0,0,0.8);display:flex;flex-direction:column;gap:6px;";
	duelRanksModal.addEventListener("wheel", e => e.stopPropagation(), { passive: true });
	const drHead = document.createElement("div");
	drHead.style.cssText = "display:flex;justify-content:space-between;align-items:center;cursor:move;user-select:none;";
	const drTitle = document.createElement("span");
	drTitle.style.cssText = "font-weight:800;font-size:13px;color:#fde68a;";
	drTitle.textContent = "🏆 " + tSoc("socialDuelRanks");
	const drClose = document.createElement("button");
	drClose.type = "button"; drClose.textContent = "✕";
	drClose.style.cssText = "background:#262b3d;border:1px solid #475569;color:#fff;border-radius:6px;padding:2px 7px;cursor:pointer;font-size:11px;";
	drClose.onclick = () => duelRanksModal.classList.add("hidden");
	drHead.append(drTitle, drClose);
	const drList = document.createElement("div");
	drList.style.cssText = "max-height:280px;overflow-y:auto;display:flex;flex-direction:column;gap:3px;font-size:11.5px;";
	duelRanksModal.append(drHead, drList);
	document.body.appendChild(duelRanksModal);
	setTimeout(() => { if (typeof makeDraggable === "function") makeDraggable(duelRanksModal, [drHead, drTitle]); }, 120);

	async function openDuelRankings() {
		duelRanksModal.classList.remove("hidden");
		if (typeof bringToFront === "function") bringToFront(duelRanksModal);
		if (!duelRanksModal.dataset.userDragged) {
			duelRanksModal.style.left = Math.max(12, Math.round((window.innerWidth - 320) / 2)) + "px";
			duelRanksModal.style.top = Math.max(60, Math.round(window.innerHeight * 0.22)) + "px";
		}
		drList.textContent = "⏳ Loading...";
		try {
			const baseUrl = typeof SPKMOD_SERVER_URL === "string" ? SPKMOD_SERVER_URL : "";
			const safeFetch = window.spkmodSafeFetch || window.fetch;
			const res = await safeFetch(`${baseUrl}/api/social/rankings?type=duels`, {}, 6000);
			const data = await res.json();
			drList.innerHTML = "";
			if (!data || !Array.isArray(data.entries) || data.entries.length === 0) {
				const emp = document.createElement("div");
				emp.style.cssText = "color:#64748b;text-align:center;padding:12px;";
				emp.textContent = "No duels recorded yet.";
				drList.appendChild(emp);
				return;
			}
			data.entries.slice(0, 15).forEach((e, i) => {
				const tot = (e.wins || 0) + (e.losses || 0) + (e.draws || 0);
				const wr = tot > 0 ? Math.round(((e.wins || 0) / tot) * 100) : 0;
				const row = document.createElement("div");
				row.style.cssText = "display:flex;justify-content:space-between;padding:4px 6px;border-radius:6px;background:rgba(255,255,255,0.04);";
				const left = document.createElement("span");
				left.textContent = `${i === 0 ? "🥇" : i === 1 ? "🥈" : i === 2 ? "🥉" : `#${i + 1}`} ${e.username}`;
				const right = document.createElement("span");
				right.style.cssText = "color:#fde68a;font-weight:700;";
				right.textContent = `${e.wins}W / ${e.losses}L (${wr}%)`;
				row.append(left, right);
				drList.appendChild(row);
			});
		} catch (_) {
			drList.textContent = "Failed to load rankings.";
		}
	}
	function showChallengeToast(fromName, fromId, duelId, game) {
		if (isLocalInConcertHallOrStage()) return;
		const old = document.getElementById("spkmod-duel-toast");
		if (old) old.remove();
		const toast = document.createElement("div");
		toast.id = "spkmod-duel-toast";
		toast.style.cssText = "position:fixed;top:102px;left:50%;transform:translateX(-50%);z-index:2147483645;display:flex;align-items:center;gap:8px;background:rgba(32,20,38,0.95);border:1.5px solid #fbbf24;border-radius:999px;padding:6px 12px;color:#fff;font-size:12px;font-weight:700;box-shadow:0 6px 20px rgba(0,0,0,0.6);";
		const msg = document.createElement("span");
		msg.textContent = "⚔️ " + tSoc("socialDuelChallenge", fromName, duelLabel(game));
		const accBtn = document.createElement("button");
		accBtn.type = "button"; accBtn.textContent = tSoc("socialDuelAccept");
		accBtn.style.cssText = "background:#d97706;color:#fff;border:none;border-radius:999px;padding:3px 10px;font-size:11px;font-weight:800;cursor:pointer;";
		accBtn.onclick = () => {
			if (isLocalInConcertHallOrStage()) {
				toast.remove();
				return;
			}
			activeDuel = { duelId, game, oppName: fromName, oppId: fromId, myScore: 0, oppScore: 0, myMove: null, oppMove: null };
			broadcastSocial("duel", "accept", { duelId, game, target: fromName });
			if (game === "rps") {
				renderDuelBox();
			} else {
				const mv = game === "roll" ? String(1 + Math.floor(Math.random() * 100)) : randomCardCode();
				activeDuel.myMove = mv;
				setTimeout(() => broadcastSocial("duel", "pick", { duelId, game, target: fromName, move: mv }), 550);
				resolveDuelIfReady();
			}
			toast.remove();
		};
		const xBtn = document.createElement("span");
		xBtn.textContent = "✕"; xBtn.style.cssText = "cursor:pointer;opacity:0.7;font-size:11px;padding:0 2px;";
		xBtn.onclick = () => toast.remove();
		toast.append(msg, accBtn, xBtn);
		document.body.appendChild(toast);
		setTimeout(() => { if (toast.isConnected) toast.remove(); }, 12000);
	}

	function findWorldPos(playerId, username) {
		const gs = typeof gameState !== "undefined" ? gameState : window.gameState;
		if (!gs) return null;
		const myInfo = getMyInfo();
		if ((!playerId || playerId === myInfo.playerId) && (!username || username === myInfo.username)) {
			return gs.playerContainer?.position || null;
		}
		const rpMap = gs.remotePlayers && gs.remotePlayers.remotePlayers;
		if (rpMap && typeof rpMap.get === "function") {
			if (playerId && rpMap.has(playerId)) return rpMap.get(playerId)?.container?.position || null;
			if (username) {
				const needle = String(username).trim().toLowerCase();
				for (const rp of rpMap.values()) {
					const n = String(rp?.info?.name || rp?.name || "").trim().toLowerCase();
					if (n && n === needle) return rp?.container?.position || null;
				}
			}
		}
		return null;
	}

	const SLOT_SYMS = ["🍒", "🍋", "🔔", "💎", "⭐", "🍀"];
	const SUIT_MAP = { S: "♠", H: "♥", D: "♦", C: "♣" };
	let spectateNearby = (() => {
		try { return localStorage.getItem("spkmod-social-spectate") !== "false"; } catch (_) { return true; }
	})();
	const playedGames = (() => {
		try {
			const arr = JSON.parse(localStorage.getItem("spkmod-social-played") || "[]");
			return new Set(Array.isArray(arr) ? arr : []);
		} catch (_) { return new Set(); }
	})();
	function recordPlayedGame(kind) {
		if (!kind || playedGames.has(kind)) return;
		playedGames.add(kind);
		try { localStorage.setItem("spkmod-social-played", JSON.stringify([...playedGames])); } catch (_) {}
		if (playedGames.size >= 5) window.spkmodUnlockAchievement?.("chatter");
	}

	function formatCard(code) {
		if (code === "JOKER") return "🃏 Joker";
		const suit = code.slice(-1);
		const rank = code.slice(0, -1);
		return `${rank}${SUIT_MAP[suit] || ""}`;
	}

	const activeOverheadBubbles = [];
	let overheadBubbleRaf = 0;
	const OVERHEAD_BUBBLE_VGAP = 10;

	function stepOverheadBubbles() {
		const gs = typeof gameState !== "undefined" ? gameState : window.gameState;
		const now = performance.now();
		for (let i = activeOverheadBubbles.length - 1; i >= 0; i--) {
			const item = activeOverheadBubbles[i];
			const elapsed = now - item.start;
			if (!item.el.isConnected || elapsed >= item.totalMs) {
				if (item.el.isConnected) item.el.remove();
				activeOverheadBubbles.splice(i, 1);
				continue;
			}
			if (!item.faded && elapsed >= item.fadeMs) {
				item.faded = true;
				item.el.style.opacity = "0";
			}
			const lift = Math.min(28, (elapsed / item.totalMs) * 28);
			const wp = item.resolvePos();
			if (wp && gs?.camera && typeof wp.clone === "function") {
				try {
					const v = wp.clone();
					v.y += 2.75;
					v.project(gs.camera);
					if (v.z >= -1 && v.z <= 1) {
						item.x = (v.x * 0.5 + 0.5) * window.innerWidth;
						item.y = (-v.y * 0.5 + 0.5) * window.innerHeight - lift;
						item.vis = true;
					} else {
						item.vis = false;
					}
				} catch (_) {
					item.vis = false;
				}
			} else {
				item.x = window.innerWidth / 2;
				item.y = window.innerHeight * 0.35 - lift;
				item.vis = true;
			}
		}

		const placed = [];
		for (const item of activeOverheadBubbles) {
			if (!item.vis) {
				item.el.style.visibility = "hidden";
				continue;
			}
			for (let iter = 0; iter < 10; iter++) {
				let moved = false;
				for (const p of placed) {
					if (
						Math.abs(item.x - p.x) < (item.w + p.w) * 0.5 + 8 &&
						item.y > p.y - p.h - OVERHEAD_BUBBLE_VGAP &&
						item.y - item.h < p.y + OVERHEAD_BUBBLE_VGAP
					) {
						item.y = p.y - p.h - OVERHEAD_BUBBLE_VGAP;
						moved = true;
						break;
					}
				}
				if (!moved) break;
			}
			item.y = Math.max(item.h + 8, item.y);
			item.el.style.left = `${item.x}px`;
			item.el.style.top = `${item.y}px`;
			item.el.style.visibility = "visible";
			placed.push(item);
		}

		if (activeOverheadBubbles.length > 0) {
			overheadBubbleRaf = requestAnimationFrame(stepOverheadBubbles);
		} else {
			overheadBubbleRaf = 0;
		}
	}

	function showOverheadBubble(target, text, accent = "#f494d4") {
		const gs = typeof gameState !== "undefined" ? gameState : window.gameState;
		const resolvePos = () => {
			if (!target) return null;
			if (typeof target.clone === "function") return target;
			if (target.isLocal) return gs?.playerContainer?.position || null;
			return findWorldPos(target.playerId, target.username);
		};
		const b = document.createElement("div");
		b.textContent = text;
		b.style.cssText = `position:fixed;left:${window.innerWidth / 2}px;top:${window.innerHeight * 0.35}px;transform:translate(-50%,-100%);visibility:hidden;background:rgba(24,18,28,0.94);color:#fff;border:2px solid ${accent};border-radius:999px;padding:4px 12px;font-size:13.5px;font-weight:800;white-space:nowrap;pointer-events:none;z-index:2147483640;box-shadow:0 4px 14px rgba(0,0,0,0.55);transition:opacity 0.5s ease;`;
		document.body.appendChild(b);

		const w = b.offsetWidth || 120;
		const h = b.offsetHeight || 30;
		activeOverheadBubbles.push({
			el: b,
			resolvePos,
			start: performance.now(),
			totalMs: 3200,
			fadeMs: 2600,
			faded: false,
			w,
			h,
			x: 0,
			y: 0,
			vis: false
		});
		if (!overheadBubbleRaf) overheadBubbleRaf = requestAnimationFrame(stepOverheadBubbles);
	}

	function triggerDance() {
		window.spkmodStopWinterEmote?.();
		window.spkmodStopSyncedEmote?.();
		const gs = typeof gameState !== "undefined" ? gameState : window.gameState;
		if (gs && typeof gs.sendEmoteNow === "function") {
			const danceId = (typeof Emotes !== "undefined" && Emotes.Dance !== undefined) ? Emotes.Dance : 1;
			gs.sendEmoteNow(danceId);
			return true;
		}
		if (typeof togglePetDance === "function") {
			togglePetDance();
			return true;
		}
		const btn = (typeof lunPanelElements !== "undefined" && lunPanelElements.danceBtn) || document.getElementById("spkmod-dance-btn");
		if (btn && typeof btn.click === "function") {
			btn.click();
			return true;
		}
		if (typeof toggleDance === "function") {
			toggleDance();
			return true;
		}
		return false;
	}

	function showSyncDanceToast(username) {
		const existing = document.getElementById("spkmod-syncdance-toast");
		if (existing) existing.remove();
		const toast = document.createElement("div");
		toast.id = "spkmod-syncdance-toast";
		toast.style.cssText = "position:fixed;top:64px;left:50%;transform:translateX(-50%);z-index:2147483645;display:flex;align-items:center;gap:8px;background:rgba(32,20,38,0.95);border:1.5px solid #f494d4;border-radius:999px;padding:6px 12px;color:#fff;font-size:12px;font-weight:700;box-shadow:0 6px 20px rgba(0,0,0,0.6);";
		const msg = document.createElement("span");
		msg.textContent = "💃 " + tSoc("socialSyncStarted", username || "Player");
		const joinBtn = document.createElement("button");
		joinBtn.type = "button";
		joinBtn.textContent = tSoc("socialSyncJoin");
		joinBtn.style.cssText = "background:#ec4899;color:#fff;border:none;border-radius:999px;padding:3px 10px;font-size:11px;font-weight:800;cursor:pointer;";
		joinBtn.onclick = () => {
			triggerDance();
			window.spkmodUnlockAchievement?.("social");
			toast.remove();
		};
		const xBtn = document.createElement("span");
		xBtn.textContent = "✕";
		xBtn.style.cssText = "cursor:pointer;opacity:0.7;font-size:11px;padding:0 2px;";
		xBtn.onclick = () => toast.remove();
		toast.append(msg, joinBtn, xBtn);
		document.body.appendChild(toast);
		setTimeout(() => { if (toast.isConnected) toast.remove(); }, 9000);
	}

	let gameCooldownUntil = 0;
	let gameCooldownTimer = null;
	const GAME_COOLDOWN_MS = 4000;
	function startGamesCooldown() {
		gameCooldownUntil = Date.now() + GAME_COOLDOWN_MS;
		if (gameCooldownTimer) clearInterval(gameCooldownTimer);
		const update = () => {
			const rem = Math.ceil((gameCooldownUntil - Date.now()) / 1000);
			const btns = typeof gamesRow !== "undefined" ? gamesRow.querySelectorAll("button") : [];
			if (rem <= 0) {
				clearInterval(gameCooldownTimer);
				gameCooldownTimer = null;
				if (typeof gamesLabel !== "undefined") gamesLabel.textContent = tSoc("socialGames");
				btns.forEach(b => { b.disabled = false; b.style.opacity = ""; b.style.cursor = "pointer"; });
				return;
			}
			if (typeof gamesLabel !== "undefined") gamesLabel.textContent = `${tSoc("socialGames")} (${rem}s)`;
			btns.forEach(b => { b.disabled = true; b.style.opacity = "0.5"; b.style.cursor = "not-allowed"; });
		};
		update();
		gameCooldownTimer = setInterval(update, 250);
	}

	function playMinigame(kind) {
		if (isLocalInConcertHallOrStage()) return;
		if (Date.now() < gameCooldownUntil) return;
		let label = "";
		let val = "";
		let accent = "#fde047";
		if (kind === "rps") {
			const opts = [["rock", "✊ " + tSoc("socialRock")], ["paper", "✋ " + tSoc("socialPaper")], ["scissors", "✌️ " + tSoc("socialScissors")]];
			const pick = opts[Math.floor(Math.random() * opts.length)];
			val = pick[0]; label = pick[1];
		} else if (kind === "dice") {
			const n = 1 + Math.floor(Math.random() * 6);
			val = String(n); label = `🎲 ${n}`;
		} else if (kind === "coin") {
			const isHeads = Math.random() < 0.5;
			val = isHeads ? "heads" : "tails";
			label = "💰 " + (isHeads ? tSoc("socialHeads") : tSoc("socialTails"));
		} else if (kind === "slots") {
			const a = Math.floor(Math.random() * 6);
			const b = Math.floor(Math.random() * 6);
			const c = Math.floor(Math.random() * 6);
			val = `${a}-${b}-${c}`;
			const syms = `${SLOT_SYMS[a]} ${SLOT_SYMS[b]} ${SLOT_SYMS[c]}`;
			if (a === b && b === c) {
				label = `🎰 JACKPOT! ${syms}`;
				accent = "#fbbf24";
				window.spkmodUnlockAchievement?.("jackpot");
			} else {
				label = `🎰 ${syms}`;
			}
		} else if (kind === "ball8") {
			const idx = Math.floor(Math.random() * 8);
			val = String(idx);
			label = `🎱 ${tSoc("social8_" + idx)}`;
			accent = "#a78bfa";
			window.spkmodUnlockAchievement?.("oracle");
		} else if (kind === "card") {
			if (Math.random() < 0.04) {
				val = "JOKER";
				accent = "#f472b6";
				window.spkmodUnlockAchievement?.("cardshark");
			} else {
				const ranks = ["2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K", "A"];
				const suits = ["S", "H", "D", "C"];
				const r = ranks[Math.floor(Math.random() * ranks.length)];
				const s = suits[Math.floor(Math.random() * suits.length)];
				val = r + s;
				if (r === "A" || r === "K") window.spkmodUnlockAchievement?.("cardshark");
				accent = (s === "H" || s === "D") ? "#fb7185" : "#e2e8f0";
			}
			label = `🃏 ${formatCard(val)}`;
		} else if (kind === "roll100") {
			const n = 1 + Math.floor(Math.random() * 100);
			val = String(n);
			label = `🎯 ${n}/100`;
			if (n >= 90 || n === 77) {
				accent = "#fbbf24";
				if (n >= 90) window.spkmodUnlockAchievement?.("jackpot");
			} else if (n === 1) {
				accent = "#ef4444";
			}
		} else if (kind === "fortune") {
			const idx = Math.floor(Math.random() * 5);
			val = String(idx);
			label = `🔮 ${tSoc("socialFort_" + idx)}`;
			accent = idx === 4 ? "#fbbf24" : idx === 0 ? "#f87171" : "#c084fc";
			window.spkmodUnlockAchievement?.("oracle");
		} else {
			return;
		}
		showOverheadBubble({ isLocal: true }, label, accent);
		broadcastSocial(kind, val);
		recordPlayedGame(kind);
		window.spkmodUnlockAchievement?.("lucky");
		startGamesCooldown();
	}

	window.addEventListener("spkmod-social-event", (e) => {
		const evt = e.detail;
		if (!evt || !evt.social || evt.sessionId === sessionId) return;
		const { kind, value } = evt.social;
		if (kind === "title" || kind === "profile" || kind === "status" || kind === "props") return;
		const name = evt.username || "Player";
		if (kind === "record") {
			const s = evt.social;
			pushEvent("record", "🏆", () => {
				const sName = window.spkmodMusicJam?.getSongLabel?.(s.songId) || s.songId;
				const diffKey = "jamDiff" + String(s.diff || "").charAt(0).toUpperCase() + String(s.diff || "").slice(1);
				const diffLbl = typeof tCustom === "function" ? tCustom(diffKey, s.diff) : s.diff;
				return tSoc("socialEventRecord", name, s.score, s.acc, `${sName} [${s.keys}K · ${diffLbl} · ${s.speed || 1}x]`);
			});
			return;
		}
		if (kind === "ach") {
			const s = evt.social;
			pushEvent("ach", s.icon || "🏅", () => tSoc("socialEventUnlocked", name, `${s.icon || "🏅"} ${window.spkmodLocalizeAchName?.(value) || window.spkmodLocalizeTitle?.(value) || value}`, s.count, s.total));
			return;
		}
		if (kind === "concert") {
			const members = Array.isArray(evt.social?.members)
				? evt.social.members.map(m => String(m || "").trim()).filter(Boolean).slice(0, 4)
				: (name ? [name] : []);
			const bandKey = String(name || members[0] || "").trim().toLowerCase();
			const nowTs = Date.now();
			if (bandKey && nowTs - (lastRemoteConcertAt.get(bandKey) || 0) < 600000) return;
			if (bandKey) lastRemoteConcertAt.set(bandKey, nowTs);
			pushEvent("concert", "🎸", () => formatConcertEventText(members));
			return;
		}
		if (kind === "wish") {
			pushEvent("shrine", "🙏", () => formatWishEventText(name, value === "edit", evt.social?.emoji || ""));
			return;
		}
		if (kind === "omikuji") {
			pushEvent("shrine", "🎋", () => formatOmikujiEventText(name, parseInt(value, 10) || 1, evt.social?.tier || "kichi", parseInt(evt.social?.collected, 10) || 1));
			return;
		}
		if (kind === "easter_egg") {
			const fc = parseInt(evt.social?.foundCount, 10) || 1;
			const tc = parseInt(evt.social?.totalCount, 10) || 100;
			pushEvent("egg", fc >= tc ? "🏆" : "🥚", () => formatEasterEggEventText(name, fc, tc));
			return;
		}
		if (kind === "title_grant") {
			if (evt.social?.announce !== false) {
				const target = String(evt.social?.targetUsername || "").trim();
				const icon = String(evt.social?.icon || "").trim();
				const label = String(evt.social?.label || value || "").trim();
				const disp = icon ? `${icon} ${label}` : label;
				if (target && label) {
					pushEvent("titleGrant", "👑", () => formatTitleGrantEventText(name || "Glas", disp, target));
				}
			}
			return;
		}
		if (kind === "title_revoke") return;
		if (kind === "announce") {
			const state = { text: value };
			const txtFn = () => tSoc("socialEventAnnounce", state.text);
			pushEvent("announce", "📣", txtFn);
			const bannerEl = showAnnouncementBanner(txtFn());
			translateAnnouncementPreserveEmojis(value).then((translated) => {
				if (!translated) return;
				state.text = translated;
				if (bannerEl && bannerEl.isConnected) {
					bannerEl.innerHTML = "📣 " + formatSocRichHtml(txtFn());
				}
				if (!eventsModal.classList.contains("hidden")) renderEventsFeed();
			});
			return;
		}
		if (kind === "stage_clear") {
			if (String(name || "").toLowerCase() !== "glas") return;
			const members = Array.isArray(evt.social?.members) ? evt.social.members : [];
			window.spkmodConcertStage?.handleStageClearCommand?.(value || "*", members);
			return;
		}
		if (kind === "syncDance") {
			const SYNC_DANCE_NEARBY_DIST = 14;
			const pos = findWorldPos(evt.playerId, name);
			const gs = typeof gameState !== "undefined" ? gameState : window.gameState;
			const myPos = gs?.playerContainer?.position;
			if (pos && myPos && Math.hypot(myPos.x - pos.x, myPos.z - pos.z) <= SYNC_DANCE_NEARBY_DIST) {
				showSyncDanceToast(name);
			}
			return;
		}
		if (kind === "firework") {
			const pos = findWorldPos(evt.playerId, name);
			if (pos) spawnFireworkBurst(pos, value);
			return;
		}
		if (kind === "duel") {
			const { duelId, game, move } = evt.social;
			if (value === "challenge") {
				const DUEL_NEARBY_DIST = 14;
				const pos = findWorldPos(evt.playerId, name);
				const gs = typeof gameState !== "undefined" ? gameState : window.gameState;
				const myPos = gs?.playerContainer?.position;
				if (!isLocalInConcertHallOrStage() && !isPosInConcertHallOrStage(pos) && pos && myPos && Math.hypot(myPos.x - pos.x, myPos.z - pos.z) <= DUEL_NEARBY_DIST) {
					registerPendingChallenge(duelId, game, name, evt.playerId || "", false);
					pushEvent("duel", "⚔️", () => tSoc("socialEventLookingDuel", name, duelLabel(game)));
				}
			} else if (value === "accept" && activeDuel && activeDuel.duelId === duelId && !activeDuel.oppName) {
				removePendingChallenge(duelId);
				activeDuel.oppName = name;
				activeDuel.oppId = evt.playerId || "";
				if (game === "rps") {
					renderDuelBox();
				} else {
					const mv = game === "roll" ? String(1 + Math.floor(Math.random() * 100)) : randomCardCode();
					activeDuel.myMove = mv;
					setTimeout(() => broadcastSocial("duel", "pick", { duelId, game, target: name, move: mv }), 550);
					resolveDuelIfReady();
				}
			} else if (value === "pick" && activeDuel && activeDuel.duelId === duelId) {
				if (!activeDuel.oppName) { activeDuel.oppName = name; activeDuel.oppId = evt.playerId || ""; }
				activeDuel.oppMove = move;
				resolveDuelIfReady();
			}
			return;
		}
		if (!spectateNearby) return;
		const target = { playerId: evt.playerId, username: name };
		if (kind === "rps") {
			const map = { rock: "✊ " + tSoc("socialRock"), paper: "✋ " + tSoc("socialPaper"), scissors: "✌️ " + tSoc("socialScissors") };
			if (map[value]) {
				showOverheadBubble(target, `${name}: ${map[value]}`, "#67e8f9");
			}
		} else if (kind === "dice") {
			showOverheadBubble(target, `${name}: 🎲 ${value}`, "#67e8f9");
		} else if (kind === "coin") {
			const face = value === "heads" ? tSoc("socialHeads") : tSoc("socialTails");
			showOverheadBubble(target, `${name}: 💰 ${face}`, "#67e8f9");
		} else if (kind === "slots") {
			const parts = String(value || "").split("-").map(n => parseInt(n, 10));
			if (parts.length === 3 && parts.every(n => n >= 0 && n < 6)) {
				const syms = `${SLOT_SYMS[parts[0]]} ${SLOT_SYMS[parts[1]]} ${SLOT_SYMS[parts[2]]}`;
				const jp = parts[0] === parts[1] && parts[1] === parts[2];
				showOverheadBubble(target, `${name}: 🎰 ${jp ? "JACKPOT! " : ""}${syms}`, jp ? "#fbbf24" : "#67e8f9");
			}
		} else if (kind === "ball8") {
			const idx = parseInt(value, 10);
			if (idx >= 0 && idx <= 7) {
				showOverheadBubble(target, `${name}: 🎱 ${tSoc("social8_" + idx)}`, "#a78bfa");
			}
		} else if (kind === "card") {
			showOverheadBubble(target, `${name}: 🃏 ${formatCard(String(value || ""))}`, "#67e8f9");
		} else if (kind === "roll100") {
			const n = parseInt(value, 10);
			const col = (n >= 90 || n === 77) ? "#fbbf24" : n === 1 ? "#ef4444" : "#67e8f9";
			showOverheadBubble(target, `${name}: 🎯 ${n}/100`, col);
		} else if (kind === "fortune") {
			const idx = parseInt(value, 10);
			if (idx >= 0 && idx <= 4) {
				showOverheadBubble(target, `${name}: 🔮 ${tSoc("socialFort_" + idx)}`, idx === 4 ? "#fbbf24" : "#c084fc");
			}
		}
	});

	// --- 5-Page Radial Emote Wheel (Full-Body + Synced + Classic + Extra + Dances) ---
	const tSocFmt = (k, fb) => (typeof tCustom === "function" ? tCustom(k, fb) : fb);
	const WHEEL_PAGES = [
		{
			nameKey: "socialWheelPageFullBody",
			name: "Full-Body",
			items: [
				{ label: "Wave", icon: "👋", syncedId: "wave" },
				{ label: "Clap", icon: "👏", syncedId: "clap" },
				{ label: "Flex", icon: "💪", syncedId: "flex" },
				{ label: "Tantrum", icon: "💢", syncedId: "tantrum" },
				{ label: "Swim", icon: "🏊", syncedId: "swim" },
				{ label: "Karate", icon: "🥋", syncedId: "karate" },
				{ label: "Conduct", icon: "🎼", syncedId: "conductor" },
				{ label: "Jacks", icon: "🤸", syncedId: "jumpingjacks" },
				{ label: "Crawl", icon: "🐛", syncedId: "crawl" }
			]
		},
		{
			nameKey: "socialWheelPageSynced",
			name: "Synced",
			items: [
				{ label: "Sit", icon: "🪑", syncedId: "sit" },
				{ label: "Wota", icon: "🎇", syncedId: "wota" },
				{ label: "Sleep", icon: "💤", syncedId: "sleep" },
				{ label: "Cheer", icon: "🎉", syncedId: "cheer" },
				{ label: "Panic", icon: "😱", syncedId: "panic" },
				{ label: "Levitate", icon: "🧘", syncedId: "levitate" },
				{ label: "Bow", icon: "🙇", syncedId: "bow" },
				{ label: "Spin", icon: "🌀", syncedId: "spin" },
				{ label: "Squash", icon: "🍮", syncedId: "squash" }
			]
		},
		{
			nameKey: "socialWheelPageClassic",
			name: "Classic",
			items: [
				{ label: "Dance", icon: "💃", key: "danceBtn" },
				{ label: "Faint", icon: "😵", key: "faintBtn" },
				{ label: "Hearts", icon: "💕", key: "heartsBtn" },
				{ label: "Situps", icon: "🏋️", key: "situpsBtn" },
				{ label: "Mop", icon: "🧹", key: "mopBtn" },
				{ label: "Spin", icon: "🌀", key: "spinBtn" },
				{ label: "Moonwalk", icon: "🌙", key: "moonwalkBtn" },
				{ label: "Ritual", icon: "✨", key: "ritualBtn" }
			]
		},
		{
			nameKey: "socialWheelPageExtra",
			name: "Extra",
			items: [
				{ label: "Guitar", icon: "🎸", syncedId: "airguitar" },
				{ label: "Salute", icon: "🫡", syncedId: "salute" },
				{ label: "Shrug", icon: "🤷", syncedId: "shrug" },
				{ label: "Disco", icon: "🕺", syncedId: "disco" },
				{ label: "Boxing", icon: "🥊", syncedId: "boxing" },
				{ label: "Smooth", icon: "🎩", syncedId: "smooth" },
				{ label: "Rock On", icon: "🤘", syncedId: "headbang" },
				{ label: "Twirl", icon: "🩰", syncedId: "ballet" }
			]
		},
		{
			nameKey: "socialWheelPageDances",
			name: "Dances",
			items: [
				{ label: "Disco", icon: "🕺", syncedId: "disco" },
				{ label: "Shuffle", icon: "👟", syncedId: "shuffle" },
				{ label: "Rave", icon: "🎆", syncedId: "rave" },
				{ label: "Caramell", icon: "🐱", syncedId: "caramelldansen" },
				{ label: "Robot", icon: "🤖", syncedId: "robot" },
				{ label: "Wota", icon: "🎇", syncedId: "wota" },
				{ label: "Twirl", icon: "🩰", syncedId: "ballet" },
				{ label: "Cheer", icon: "🎉", syncedId: "cheer" }
			]
		}
	];
	let wheelPageIdx = 0;

	const wheel = document.createElement("div");
	wheel.id = "spkmod-emote-wheel";
	wheel.className = "hidden";
	wheel.style.cssText = "position:fixed;inset:0;z-index:2147483642;display:none;flex-direction:column;gap:12px;align-items:center;justify-content:center;background:rgba(0,0,0,0.32);";

	const wheelTabs = document.createElement("div");
	wheelTabs.style.cssText = "display:inline-flex;gap:6px;background:rgba(18,20,32,0.92);border:1.5px solid rgba(244,148,212,0.55);border-radius:999px;padding:4px 6px;";
	wheelTabs.onclick = (e) => e.stopPropagation();

	const wheelRing = document.createElement("div");
	wheelRing.style.cssText = "position:relative;width:286px;height:286px;border-radius:50%;background:rgba(18,20,32,0.86);border:2px solid #f494d4;box-shadow:0 0 28px rgba(244,148,212,0.35);";

	const renderWheelPage = () => {
		wheelRing.innerHTML = "";
		[...wheelTabs.children].forEach((tabBtn, ti) => {
			const act = ti === wheelPageIdx;
			const wp = WHEEL_PAGES[ti];
			if (wp) tabBtn.textContent = tSocFmt(wp.nameKey, wp.name);
			tabBtn.style.background = act ? "#9d174d" : "#1e293b";
			tabBtn.style.borderColor = act ? "#f494d4" : "rgba(148,163,184,0.35)";
			tabBtn.style.color = act ? "#ffffff" : "#cbd5e1";
		});
		const page = WHEEL_PAGES[wheelPageIdx] || WHEEL_PAGES[0];
		page.items.forEach((item, i) => {
			const angle = (i / page.items.length) * Math.PI * 2 - Math.PI / 2;
			const rx = 143 + Math.cos(angle) * 100;
			const ry = 143 + Math.sin(angle) * 100;
			const b = document.createElement("button");
			b.type = "button";
			const dispLbl = item.syncedId
				? (window.spkmodGetSyncedEmoteLabel?.(item.syncedId) || item.label)
				: item.label;
			b.innerHTML = `<span style="font-size:20px;line-height:1;">${item.icon}</span><span style="font-size:9.5px;font-weight:700;">${dispLbl}</span>`;
			b.style.cssText = `position:absolute;left:${rx}px;top:${ry}px;transform:translate(-50%,-50%);width:66px;height:66px;border-radius:50%;background:#262b3d;border:1.5px solid rgba(244,148,212,0.5);color:#fff;cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;transition:transform 0.1s,background 0.15s;`;
			b.onmouseenter = () => { b.style.transform = "translate(-50%,-50%) scale(1.12)"; b.style.background = "#9d174d"; };
			b.onmouseleave = () => { b.style.transform = "translate(-50%,-50%) scale(1)"; b.style.background = "#262b3d"; };
			b.onclick = (e) => {
				e.stopPropagation();
				if (item.syncedId) {
					window.spkmodPlaySyncedEmote?.(item.syncedId);
				} else {
					const el = (typeof lunPanelElements !== "undefined" && lunPanelElements[item.key]) || null;
					if (el && typeof el.click === "function") el.click();
					else {
						const allBtns = document.querySelectorAll("#spkmod-hud .spkmod-panel-btn");
						for (const hb of allBtns) {
							if ((hb.textContent || "").trim().toLowerCase().includes(item.label.toLowerCase())) { hb.click(); break; }
						}
					}
				}
				toggleWheel(false);
			};
			wheelRing.appendChild(b);
		});
		const wheelCenter = document.createElement("button");
		wheelCenter.type = "button";
		wheelCenter.textContent = "⏹";
		wheelCenter.title = "Stop active emote & close";
		wheelCenter.style.cssText = "position:absolute;left:143px;top:143px;transform:translate(-50%,-50%);width:46px;height:46px;border-radius:50%;background:#1e293b;border:1.5px solid #94a3b8;color:#fff;font-size:15px;font-weight:900;cursor:pointer;";
		wheelCenter.onclick = (e) => {
			e.stopPropagation();
			window.spkmodStopSyncedEmote?.();
			toggleWheel(false);
		};
		wheelRing.appendChild(wheelCenter);
	};

	WHEEL_PAGES.forEach((p, idx) => {
		const tb = document.createElement("button");
		tb.type = "button";
		tb.textContent = p.name;
		tb.style.cssText = "border:1.5px solid rgba(148,163,184,0.35);border-radius:999px;padding:3px 12px;font-size:11px;font-weight:800;cursor:pointer;";
		tb.onclick = (e) => { e.stopPropagation(); wheelPageIdx = idx; renderWheelPage(); };
		wheelTabs.appendChild(tb);
	});
	renderWheelPage();

	wheel.addEventListener("wheel", (e) => {
		e.preventDefault();
		e.stopPropagation();
		wheelPageIdx = (wheelPageIdx + (e.deltaY > 0 ? 1 : -1) + WHEEL_PAGES.length) % WHEEL_PAGES.length;
		renderWheelPage();
	}, { passive: false });

	wheel.append(wheelTabs, wheelRing);
	wheel.onclick = () => toggleWheel(false);
	document.body.appendChild(wheel);

	function toggleWheel(force) {
		if (window.spkmodSocialHubEnabled === false && force !== false) return;
		const isHidden = wheel.classList.contains("hidden");
		const show = typeof force === "boolean" ? force : isHidden;
		wheel.classList.toggle("hidden", !show);
		wheel.style.display = show ? "flex" : "none";
	}

	window.addEventListener("keydown", (e) => {
		const k = (e.key || "").toLowerCase();
		if (e.altKey && (e.code === "KeyE" || k === "e")) {
			if (window.spkmodSocialHubEnabled === false) return;
			const tag = (e.target && e.target.tagName) ? e.target.tagName.toLowerCase() : "";
			if (tag === "input" || tag === "textarea" || tag === "select" || e.target?.isContentEditable) return;
			e.preventDefault();
			e.stopImmediatePropagation();
			if (!e.repeat) toggleWheel();
		} else if (e.altKey && (e.code === "KeyH" || k === "h")) {
			const tag = (e.target && e.target.tagName) ? e.target.tagName.toLowerCase() : "";
			if (tag === "input" || tag === "textarea" || tag === "select" || e.target?.isContentEditable) return;
			e.preventDefault();
			e.stopImmediatePropagation();
			if (!e.repeat) toggleChatHistory();
		} else if (e.key === "Escape" && !wheel.classList.contains("hidden")) {
			e.preventDefault();
			e.stopImmediatePropagation();
			toggleWheel(false);
		}
	}, true);

	// --- Enhanced Chat History & Search (Alt+H) ---
	const chatHistory = [];
	let chatFilter = "all";
	let chatObservedEl = null;
	let chatHistObserver = null;

	const chatModal = document.createElement("div");
	chatModal.id = "spkmod-chat-history-modal";
	chatModal.className = "hidden";
	chatModal.style.cssText = "position:fixed;top:16%;left:50%;width:420px;max-width:95vw;max-height:70vh;color:#f8fafc;background:rgba(16,18,30,0.96);border:2px solid #38bdf8;border-radius:12px;padding:10px 12px;box-sizing:border-box;box-shadow:0 12px 32px rgba(0,0,0,0.75);display:flex;flex-direction:column;gap:7px;";
	chatModal.addEventListener("wheel", e => e.stopPropagation(), { passive: true });
	const chHead = document.createElement("div");
	chHead.style.cssText = "display:flex;justify-content:space-between;align-items:center;cursor:move;user-select:none;";
	const chTitle = document.createElement("span");
	chTitle.style.cssText = "font-weight:800;font-size:13px;color:#7dd3fc;";
	chTitle.textContent = "🔎 " + tSoc("socialChatTitle");
	const chClose = document.createElement("button");
	chClose.type = "button"; chClose.textContent = "✕";
	chClose.style.cssText = "background:#1e293b;border:1px solid #475569;color:#fff;border-radius:6px;padding:2px 7px;cursor:pointer;font-size:11px;";
	chClose.onclick = () => toggleChatHistory(false);
	chHead.append(chTitle, chClose);

	const chSearch = document.createElement("input");
	chSearch.type = "text"; chSearch.placeholder = tSoc("socialChatSearch");
	chSearch.style.cssText = "width:100%;box-sizing:border-box;background:#0f172a;border:1px solid #334155;border-radius:6px;color:#fff;padding:5px 8px;font-size:11.5px;outline:none;";
	chSearch.onkeydown = e => e.stopPropagation();
	chSearch.oninput = () => renderChatHistory();

	const chKeywordsInput = document.createElement("input");
	chKeywordsInput.type = "text";
	chKeywordsInput.placeholder = tSocFmt("socialChatKeywordsPlaceholder", "🔔 Alert keywords (comma-separated, e.g. concert, raid, party)");
	chKeywordsInput.value = lsGet("spkmod-chat-keywords", "");
	chKeywordsInput.style.cssText = "width:100%;box-sizing:border-box;background:#0f172a;border:1px solid #475569;border-radius:6px;color:#fde68a;padding:4px 8px;font-size:10.5px;outline:none;";
	chKeywordsInput.onkeydown = e => e.stopPropagation();
	chKeywordsInput.oninput = () => lsSet("spkmod-chat-keywords", chKeywordsInput.value);
	let lastChatAlertAt = 0;
	const playChatAlertPing = (sender, text, matched) => {
		const now = Date.now();
		if (now - lastChatAlertAt < 3000) return;
		lastChatAlertAt = now;
		window.spkmodPlayUiTone?.([660, 880], 0.18, 0.05);
		const toast = document.createElement("div");
		toast.style.cssText = "position:fixed;top:64px;right:14px;z-index:2147483645;max-width:300px;background:rgba(15,23,42,0.95);border:1.5px solid #fbbf24;border-radius:10px;padding:7px 11px;color:#fef3c7;font-size:11px;font-weight:700;box-shadow:0 8px 24px rgba(0,0,0,0.65);pointer-events:none;";
		toast.textContent = `🔔 [${matched}] ${sender ? sender + ": " : ""}${String(text).slice(0, 80)}`;
		document.body.appendChild(toast);
		setTimeout(() => { toast.style.opacity = "0"; toast.style.transition = "opacity 0.35s"; }, 3200);
		setTimeout(() => toast.remove(), 3600);
	};

	const chFilters = document.createElement("div");
	chFilters.style.cssText = "display:flex;gap:5px;";
	const chFilterBtns = {};
	for (const [id, key] of [["all", "socialChatAll"], ["mentions", "socialChatMentions"], ["mine", "socialChatMine"]]) {
		const b = document.createElement("button");
		b.type = "button"; b.textContent = tSoc(key);
		b.style.cssText = "flex:1;background:#1e293b;border:1px solid #334155;color:#e2e8f0;border-radius:6px;padding:3px 6px;font-size:11px;font-weight:700;cursor:pointer;";
		b.onclick = () => { chatFilter = id; renderChatHistory(); };
		chFilterBtns[id] = b;
		chFilters.appendChild(b);
	}
	const chList = document.createElement("div");
	chList.style.cssText = "flex:1;min-height:160px;max-height:340px;overflow-y:auto;display:flex;flex-direction:column;gap:4px;font-size:11px;";
	chatModal.append(chHead, chSearch, chKeywordsInput, chFilters, chList);
	document.body.appendChild(chatModal);
	setTimeout(() => { if (typeof makeDraggable === "function") makeDraggable(chatModal, [chHead, chTitle]); }, 120);

	function renderChatHistory() {
		for (const [id, b] of Object.entries(chFilterBtns)) {
			b.style.background = id === chatFilter ? "#0369a1" : "#1e293b";
			b.style.borderColor = id === chatFilter ? "#38bdf8" : "#334155";
		}
		const q = chSearch.value.trim().toLowerCase();
		chList.innerHTML = "";
		let shown = 0;
		for (let i = chatHistory.length - 1; i >= 0 && shown < 150; i--) {
			const m = chatHistory[i];
			if (chatFilter === "mentions" && !m.isMention) continue;
			if (chatFilter === "mine" && !m.isMine) continue;
			if (q && !m.text.toLowerCase().includes(q) && !m.sender.toLowerCase().includes(q)) continue;
			shown++;
			const row = document.createElement("div");
			row.style.cssText = `display:flex;align-items:flex-start;gap:6px;padding:4px 6px;border-radius:6px;background:${(m.isMention || m.isAlert) ? "rgba(251,191,36,0.18)" : "rgba(255,255,255,0.04)"};border:1px solid ${(m.isMention || m.isAlert) ? "rgba(251,191,36,0.6)" : "transparent"};`;
			const txt = document.createElement("div");
			txt.style.cssText = "flex:1;word-break:break-word;line-height:1.3;";
			const tSpan = document.createElement("span");
			tSpan.style.cssText = "color:#64748b;font-size:10px;margin-right:4px;";
			tSpan.textContent = m.time;
			const sSpan = document.createElement("span");
			sSpan.style.cssText = "color:#7dd3fc;font-weight:700;margin-right:4px;";
			sSpan.textContent = m.sender ? (m.sender + ":") : "";
			const mSpan = document.createElement("span");
			mSpan.textContent = m.text;
			txt.append(tSpan, sSpan, mSpan);
			const cp = document.createElement("button");
			cp.type = "button"; cp.textContent = "📋"; cp.title = "Copy";
			cp.style.cssText = "background:none;border:none;color:#94a3b8;cursor:pointer;font-size:11px;padding:0 2px;";
			cp.onclick = () => { try { navigator.clipboard.writeText(m.sender ? `${m.sender}: ${m.text}` : m.text); } catch (_) {} };
			row.append(txt, cp);
			chList.appendChild(row);
		}
		if (!shown) {
			const emp = document.createElement("div");
			emp.style.cssText = "color:#64748b;text-align:center;padding:18px;";
			emp.textContent = "No matching messages.";
			chList.appendChild(emp);
		}
	}

	function toggleChatHistory(force) {
		const show = typeof force === "boolean" ? force : chatModal.classList.contains("hidden");
		chatModal.classList.toggle("hidden", !show);
		if (show) {
			renderChatHistory();
			if (typeof bringToFront === "function") bringToFront(chatModal);
			if (!chatModal.dataset.userDragged) {
				chatModal.style.left = Math.max(12, Math.round((window.innerWidth - 420) / 2)) + "px";
				chatModal.style.top = Math.max(50, Math.round(window.innerHeight * 0.16)) + "px";
			}
		}
	}

	const seenChatRows = new WeakSet();
	function recordChatNode(node, myName) {
		if (!node || node.nodeType !== 1) return false;
		const rowEl = node.classList?.contains("sr-chatbox__row") ? node : (node.closest?.(".sr-chatbox__row") || node);
		if (!rowEl || seenChatRows.has(rowEl)) return false;
		const bodyEl = rowEl.classList?.contains("sr-chatbox__body-text") ? rowEl : rowEl.querySelector?.(".sr-chatbox__body-text");
		const text = (bodyEl ? bodyEl.textContent : rowEl.textContent || "").trim();
		if (!text) return false;
		seenChatRows.add(rowEl);
		const senderEl = rowEl.querySelector?.(".sr-chatbox__sender, .sr-chatbox__name, strong");
		const sender = senderEl ? senderEl.textContent.replace(/^\[|\]$/g, "").replace(/[:：]\s*$/, "").trim() : "";
		const now = new Date();
		const time = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
		const isMine = !!(myName && sender && sender.toLowerCase() === myName);
		const isMention = !!(myName && !isMine && text.toLowerCase().includes(myName));
		let isAlert = false;
		let matchedKw = "";
		if (!isMine) {
			const kws = String(chKeywordsInput?.value || "").split(",").map(s => s.trim().toLowerCase()).filter(Boolean);
			const lowerTxt = text.toLowerCase();
			for (const kw of kws) {
				if (lowerTxt.includes(kw)) { isAlert = true; matchedKw = kw; break; }
			}
		}
		chatHistory.push({ time, sender, text, isMention, isAlert, isMine });
		if (chatHistory.length > 400) chatHistory.shift();
		if (isAlert || isMention) playChatAlertPing(sender, text, matchedKw || myName);
		return true;
	}

	function ensureChatSearchButton() {
		const box = document.querySelector(".sr-chatbox");
		if (!box) return;
		if (document.getElementById("spkmod-chat-search-btn")) return;
		const btn = document.createElement("button");
		btn.id = "spkmod-chat-search-btn";
		btn.type = "button";
		btn.textContent = "🔍";
		btn.title = tSoc("socialChatBtn");
		btn.style.cssText = "position:absolute;top:7px;right:36px;width:22px;height:22px;border-radius:50%;border:1px solid rgba(255,255,255,0.45);background:rgba(15,23,42,0.55);color:#e2e8f0;font-size:11px;line-height:1;display:flex;align-items:center;justify-content:center;cursor:pointer;z-index:20;padding:0;pointer-events:auto;user-select:none;transition:background 0.15s,border-color 0.15s;";
		btn.onmouseenter = () => { btn.style.background = "rgba(56,189,248,0.35)"; btn.style.borderColor = "#38bdf8"; };
		btn.onmouseleave = () => { btn.style.background = "rgba(15,23,42,0.55)"; btn.style.borderColor = "rgba(255,255,255,0.45)"; };
		btn.onmousedown = (e) => e.stopPropagation();
		btn.onclick = (e) => { e.preventDefault(); e.stopPropagation(); toggleChatHistory(); };
		box.appendChild(btn);
	}

	function ensureChatHistoryObserver() {
		ensureChatSearchButton();
		const el = document.querySelector(".sr-chatbox__log");
		if (!el || el === chatObservedEl) return;
		if (chatHistObserver) chatHistObserver.disconnect();
		chatObservedEl = el;
		const initMyName = (getMyInfo().username || "").toLowerCase();
		let initAdded = false;
		for (const ch of el.children) {
			if (recordChatNode(ch, initMyName)) initAdded = true;
		}
		if (initAdded && !chatModal.classList.contains("hidden")) renderChatHistory();
		chatHistObserver = new MutationObserver((muts) => {
			const myName = (getMyInfo().username || "").toLowerCase();
			let added = false;
			for (const mut of muts) {
				for (const node of mut.addedNodes) {
					if (recordChatNode(node, myName)) added = true;
				}
			}
			if (added && !chatModal.classList.contains("hidden")) renderChatHistory();
		});
		chatHistObserver.observe(el, { childList: true, subtree: true });
	}
	setInterval(() => { if (!document.hidden) ensureChatHistoryObserver(); }, 3000);
	ensureChatHistoryObserver();

	// --- Social Hub Modal ---
	const modal = document.createElement("div");
	modal.id = "spkmod-social-modal";
	modal.className = "hidden";
	modal.style.cssText = "position:fixed;top:14%;left:50%;width:330px;max-width:94vw;max-height:78vh;overflow-y:auto;color:#f8fafc;background:rgba(18,22,34,0.96);border:2px solid #f494d4;border-radius:12px;padding:10px 12px;box-sizing:border-box;box-shadow:0 12px 32px rgba(0,0,0,0.75);display:flex;flex-direction:column;gap:8px;user-select:none;";
	modal.addEventListener("wheel", e => e.stopPropagation(), { passive: true });

	const head = document.createElement("div");
	head.style.cssText = "display:flex;align-items:center;justify-content:space-between;cursor:move;";
	const titleEl = document.createElement("span");
	titleEl.style.cssText = "font-weight:800;font-size:13px;color:#fbcfe8;";
	titleEl.textContent = "🎲 " + tSoc("socialTitle");
	const closeBtn = document.createElement("button");
	closeBtn.type = "button";
	closeBtn.textContent = "✕";
	closeBtn.style.cssText = "background:#262b3d;border:1px solid #475569;color:#fff;border-radius:6px;padding:2px 7px;cursor:pointer;font-size:11px;";
	closeBtn.onclick = () => toggleModal(false);
	head.append(titleEl, closeBtn);

	const mkBtn = (label, bg, fn) => {
		const b = document.createElement("button");
		b.type = "button";
		b.textContent = label;
		b.style.cssText = `background:${bg};border:1px solid rgba(255,255,255,0.22);color:#fff;border-radius:8px;padding:7px 10px;font-size:12px;font-weight:700;cursor:pointer;width:100%;`;
		b.onclick = (e) => { e.stopPropagation(); fn(); };
		return b;
	};

	const wheelBtn = mkBtn("🎡 " + tSoc("socialEmoteWheel"), "#334155", () => { toggleModal(false); toggleWheel(true); });
	wheelBtn.id = "spkmod-soc-wheel";
	const syncBtn = mkBtn("💃 " + tSoc("socialSyncDance"), "#9d174d", () => {
		triggerDance();
		broadcastSocial("syncDance", "dance");
		showOverheadBubble({ isLocal: true }, "💃 Sync Dance!", "#f494d4");
		window.spkmodUnlockAchievement?.("social");
	});
	syncBtn.id = "spkmod-soc-dance";
	const gamesLabel = document.createElement("div");
	gamesLabel.style.cssText = "font-size:11px;font-weight:700;color:#cbd5e1;margin-top:2px;";
	gamesLabel.textContent = tSoc("socialGames");
	const gamesRow = document.createElement("div");
	gamesRow.style.cssText = "display:grid;grid-template-columns:1fr 1fr;gap:6px;";
	const rpsBtn = mkBtn("✊ " + tSoc("socialRps"), "#1e3a8a", () => playMinigame("rps"));
	rpsBtn.id = "spkmod-soc-rps";
	const diceBtn = mkBtn("🎲 " + tSoc("socialDice"), "#065f46", () => playMinigame("dice"));
	diceBtn.id = "spkmod-soc-dice";
	const coinBtn = mkBtn("💰 " + tSoc("socialCoin"), "#92400e", () => playMinigame("coin"));
	coinBtn.id = "spkmod-soc-coin";
	const slotsBtn = mkBtn("🎰 " + tSoc("socialSlots"), "#7e22ce", () => playMinigame("slots"));
	slotsBtn.id = "spkmod-soc-slots";
	const ball8Btn = mkBtn("🎱 " + tSoc("socialBall8"), "#312e81", () => playMinigame("ball8"));
	ball8Btn.id = "spkmod-soc-ball8";
	const cardBtn = mkBtn("🃏 " + tSoc("socialCard"), "#881337", () => playMinigame("card"));
	cardBtn.id = "spkmod-soc-card";
	const roll100Btn = mkBtn("🎯 " + tSoc("socialRoll100"), "#0f766e", () => playMinigame("roll100"));
	roll100Btn.id = "spkmod-soc-roll100";
	const fortuneBtn = mkBtn("🔮 " + tSoc("socialFortune"), "#581c87", () => playMinigame("fortune"));
	fortuneBtn.id = "spkmod-soc-fortune";
	gamesRow.append(rpsBtn, diceBtn, coinBtn, slotsBtn, ball8Btn, cardBtn, roll100Btn, fortuneBtn);

	const statusRow = document.createElement("label");
	statusRow.style.cssText = "display:flex;align-items:center;gap:6px;font-size:11px;font-weight:700;color:#cbd5e1;";
	const statusLbl = document.createElement("span");
	statusLbl.textContent = "💬 " + tSoc("socialStatusLabel") + ":";
	const statusSel = document.createElement("select");
	statusSel.style.cssText = "flex:1;background:#1e293b;border:1px solid #475569;color:#fff;border-radius:6px;padding:3px 6px;font-size:11px;";
	for (const [val, lbl] of STATUS_OPTS) {
		const o = document.createElement("option");
		o.value = val; o.textContent = lbl;
		statusSel.appendChild(o);
	}
	statusSel.value = myStatus;
	statusSel.onchange = () => setMyStatus(statusSel.value);
	statusRow.append(statusLbl, statusSel);

	function refreshStatusSelects() {
		const applyTo = (sel, usePlaceholder) => {
			if (!sel) return;
			for (const o of sel.options) {
				const val = o.value;
				if (val === "") {
					o.textContent = usePlaceholder ? ("💬 " + tSoc("socialStatusLabel")) : "—";
				} else {
					const fallback = STATUS_OPTS.find(x => x[0] === val)?.[1] || val;
					o.textContent = (typeof window.spkmodLocalizeStatus === "function" ? window.spkmodLocalizeStatus(val) : "") || fallback;
				}
			}
		};
		if (typeof statusSel !== "undefined") applyTo(statusSel, false);
		applyTo(document.getElementById("spkmod-hud-status-sel"), true);
	}
	function ensureHudStatusDropdown() {
		const card = document.querySelector(".sr-dock .sr-player-card") || document.querySelector(".sr-player-card");
		if (!card || card.querySelector("#spkmod-hud-status-sel")) return;
		if (getComputedStyle(card).position === "static") card.style.position = "relative";
		const sel = document.createElement("select");
		sel.id = "spkmod-hud-status-sel";
		sel.title = tSoc("socialStatusLabel");
		sel.style.cssText = "position:absolute;top:5px;right:10px;z-index:5;background:rgba(20,16,24,0.82);border:1px solid rgba(251,191,36,0.55);color:#fef08a;border-radius:999px;padding:1px 7px;font-size:11px;font-weight:800;cursor:pointer;outline:none;max-width:118px;";
		for (const [val, lbl] of STATUS_OPTS) {
			const o = document.createElement("option");
			o.value = val;
			o.textContent = val === "" ? ("💬 " + tSoc("socialStatusLabel")) : lbl;
			o.style.cssText = "background:#1e293b;color:#f8fafc;";
			sel.appendChild(o);
		}
		sel.value = myStatus;
		sel.addEventListener("pointerdown", (e) => e.stopPropagation());
		sel.addEventListener("mousedown", (e) => e.stopPropagation());
		sel.addEventListener("click", (e) => e.stopPropagation());
		sel.onchange = (e) => {
			e.stopPropagation();
			setMyStatus(sel.value);
			sel.blur();
		};
		card.appendChild(sel);
		refreshStatusSelects();
	}
	window.addEventListener("spkmod-status-changed", (e) => {
		const v = e?.detail?.status ?? myStatus;
		if (statusSel.value !== v) statusSel.value = v;
		const hudSel = document.getElementById("spkmod-hud-status-sel");
		if (hudSel && hudSel.value !== v) hudSel.value = v;
	});
	setTimeout(ensureHudStatusDropdown, 600);
	setInterval(() => { if (!document.hidden) ensureHudStatusDropdown(); }, 2500);

	const fwLabel = document.createElement("div");
	fwLabel.style.cssText = "font-size:11px;font-weight:700;color:#cbd5e1;";
	fwLabel.textContent = "🎆 " + tSoc("socialFwLabel");
	const fwRow = document.createElement("div");
	fwRow.style.cssText = "display:grid;grid-template-columns:repeat(5,1fr);gap:4px;";
	let fwCooldownUntil = 0;
	let fwCooldownTimer = null;
	const FW_COOLDOWN_MS = 4000;
	const fwBtns = [];
	const startFwCooldown = () => {
		fwCooldownUntil = Date.now() + FW_COOLDOWN_MS;
		if (fwCooldownTimer) clearInterval(fwCooldownTimer);
		const update = () => {
			const rem = Math.ceil((fwCooldownUntil - Date.now()) / 1000);
			if (rem <= 0) {
				clearInterval(fwCooldownTimer);
				fwCooldownTimer = null;
				for (const item of fwBtns) {
					item.btn.disabled = false;
					item.btn.style.opacity = "";
					item.btn.style.cursor = "pointer";
					item.btn.textContent = item.icon;
				}
				return;
			}
			for (const item of fwBtns) {
				item.btn.disabled = true;
				item.btn.style.opacity = "0.5";
				item.btn.style.cursor = "not-allowed";
				item.btn.textContent = `${rem}s`;
			}
		};
		update();
		fwCooldownTimer = setInterval(update, 250);
	};
	const launchSocialFirework = (fk) => {
		if (Date.now() < fwCooldownUntil) return;
		spawnFireworkBurst(findWorldPos(null, null), fk);
		broadcastSocial("firework", fk);
		window.spkmodUnlockAchievement?.("firestarter");
		startFwCooldown();
	};
	const FW_VARIETY_BTNS = [
		["firework", "🎆", "Random Fancy Firework"],
		["volley", "🎇", "3-Shell Volley Show"],
		["grand_finale", "👑", "5-Shell Grand Finale"],
		["fountain", "⛲", "Sparkling Fountain"],
		["phoenix", "🔥", "Phoenix Wings Shell"],
		["saturn", "🪐", "Saturn Ring Shell"],
		["butterfly", "🦋", "Butterfly Shell"],
		["galaxy", "🌌", "Spiral Galaxy Shell"],
		["crown", "♛", "Royal Crown Shell"],
		["dragon_spiral", "🐉", "Dragon Spiral Shell"],
		["mega_crackler", "💥", "Mega Crackler"],
		["confetti", "🎉", "Confetti Burst"]
	];
	fwRow.style.cssText = "display:grid;grid-template-columns:repeat(6,1fr);gap:4px;";
	for (const [fk, icon, tip] of FW_VARIETY_BTNS) {
		const fb = mkBtn(icon, "#3b273c", () => launchSocialFirework(fk));
		fb.id = "spkmod-soc-fw-" + fk;
		fb.title = tip;
		fwBtns.push({ btn: fb, icon });
		fwRow.appendChild(fb);
	}

	const stickerLabel = document.createElement("div");
	stickerLabel.style.cssText = "font-size:11px;font-weight:700;color:#cbd5e1;";
	stickerLabel.textContent = "💬 " + tSoc("socialStickersLabel");
	const stickerRow = document.createElement("div");
	stickerRow.style.cssText = "display:grid;grid-template-columns:repeat(5,1fr);gap:4px;";
	for (const [sIdx, stk] of ["❤️", "😂", "👏", "🔥", "❓", "⭐", "🎵", "✨", "😭", "💢"].entries()) {
		const sb = mkBtn(stk, "#1e293b", () => window.spkmodSendSticker?.(stk));
		sb.id = "spkmod-soc-stk-" + sIdx;
		sb.style.padding = "4px 2px";
		sb.style.fontSize = "13px";
		sb.title = stk;
		stickerRow.appendChild(sb);
	}

	const heldRow = document.createElement("div");
	heldRow.style.cssText = "display:flex;align-items:center;gap:6px;";
	const heldLbl = document.createElement("span");
	heldLbl.style.cssText = "font-size:11px;font-weight:700;color:#cbd5e1;white-space:nowrap;";
	heldLbl.textContent = "✨ " + tSoc("socialHeldToyLabel") + ":";
	const heldSel = document.createElement("select");
	heldSel.id = "spkmod-soc-held-toy";
	heldSel.style.cssText = "flex:1;background:#1e293b;border:1px solid #475569;color:#fff;border-radius:6px;padding:3px 6px;font-size:11px;";
	const HELD_TOY_OPTS = [
		["", "socialToyNone"], ["glowstick", "socialToyGlowstick"], ["lollipop", "socialToyLollipop"],
		["wand", "socialToyWand"], ["umbrella", "socialToyUmbrella"], ["mic", "socialToyMic"], ["signboard", "socialToySignboard"],
		["boba", "socialToyBoba"]
	];
	for (const [tid, tkey] of HELD_TOY_OPTS) {
		const o = document.createElement("option");
		const tr = tSoc(tkey);
		o.value = tid; o.textContent = (tr && tr !== tkey) ? tr : (tid === "boba" ? "🧋 Boba Cup" : tid);
		heldSel.appendChild(o);
	}
	try { heldSel.value = localStorage.getItem("spkmod-held-toy") || ""; } catch (_) {}
	heldSel.onchange = () => window.spkmodSetHeldToy?.(heldSel.value);
	heldRow.append(heldLbl, heldSel);

	const pairLabel = document.createElement("div");
	pairLabel.style.cssText = "font-size:11px;font-weight:700;color:#cbd5e1;";
	pairLabel.textContent = "🤝 " + tSoc("socialPairedLabel");
	const pairRow = document.createElement("div");
	pairRow.style.cssText = "display:grid;grid-template-columns:repeat(3,1fr);gap:4px;";
	const pairBtns = {};
	const PAIR_OPTS = [["highfive", "socialPairHighfive"], ["hug", "socialPairHug"], ["headpat", "socialPairHeadpat"]];
	for (const [pk, pkey] of PAIR_OPTS) {
		const pb = mkBtn(tSoc(pkey), "#4c1d4a", () => window.spkmodOfferPairedEmote?.(pk));
		pb.id = "spkmod-soc-pair-" + pk;
		pb.style.padding = "5px 4px";
		pb.style.fontSize = "11px";
		pairBtns[pk] = pb;
		pairRow.appendChild(pb);
	}

	const toyLabel = document.createElement("div");
	toyLabel.style.cssText = "font-size:11px;font-weight:700;color:#cbd5e1;";
	toyLabel.textContent = "⚽ " + tSoc("socialGroupToysLabel");
	const toyRow = document.createElement("div");
	toyRow.style.cssText = "display:grid;grid-template-columns:repeat(4,1fr);gap:4px;";
	const ballBtn = mkBtn(tSoc("socialBallBtn"), "#065f46", () => window.spkmodSpawnToyBall?.());
	ballBtn.id = "spkmod-soc-ball"; ballBtn.style.padding = "5px 2px"; ballBtn.style.fontSize = "10.5px";
	ballBtn.title = "Spawn kickable beach ball (Right-click to remove)";
	ballBtn.oncontextmenu = (ev) => { ev.preventDefault(); window.spkmodRemoveToyBall?.(); };
	const bubBtn = mkBtn(tSoc("socialBubbleBtn"), "#0e7490", () => window.spkmodThrowToy?.("bubble"));
	bubBtn.id = "spkmod-soc-bubble"; bubBtn.style.padding = "5px 2px"; bubBtn.style.fontSize = "10.5px";
	const snowBtn = mkBtn(tSoc("socialSnowballBtn"), "#1d4ed8", () => window.spkmodThrowToy?.("snowball"));
	snowBtn.id = "spkmod-soc-snowball"; snowBtn.style.padding = "5px 2px"; snowBtn.style.fontSize = "10.5px";
	const grpBtn = mkBtn(tSoc("socialGroupPhotoBtn"), "#854d0e", () => window.spkmodStartGroupPhoto?.());
	grpBtn.id = "spkmod-soc-grpphoto"; grpBtn.style.padding = "5px 2px"; grpBtn.style.fontSize = "10.5px";
	toyRow.append(ballBtn, bubBtn, snowBtn, grpBtn);

	const petRow = document.createElement("div");
	petRow.style.cssText = "display:flex;gap:6px;";
	const petSel = document.createElement("select");
	petSel.id = "spkmod-soc-pet-sel";
	petSel.style.cssText = "flex:1;background:#1e293b;border:1px solid #475569;color:#fff;border-radius:6px;padding:3px 6px;font-size:11px;";
	const PET_TRICK_OPTS = [["backflip", "socialPetBackflip"], ["spin", "socialPetSpin"], ["hearts", "socialPetHearts"], ["bark", "socialPetBark"]];
	for (const [pk, pkey] of PET_TRICK_OPTS) {
		const o = document.createElement("option");
		o.value = pk; o.textContent = tSoc(pkey);
		petSel.appendChild(o);
	}
	const petBtn = mkBtn(tSoc("socialPetTrickBtn"), "#6d28d9", () => window.spkmodTriggerPetTrick?.(petSel.value));
	petBtn.id = "spkmod-soc-pet-trick";
	petBtn.style.width = "auto";
	petBtn.style.padding = "5px 12px";
	petRow.append(petSel, petBtn);

	const duelHeaderEl = document.createElement("div");
	duelHeaderEl.style.cssText = "font-size:11px;font-weight:700;color:#cbd5e1;";
	duelHeaderEl.textContent = "⚔️ " + tSoc("socialDuelLabel");
	const duelRow = document.createElement("div");
	duelRow.style.cssText = "display:flex;gap:6px;";
	const duelSel = document.createElement("select");
	duelSel.style.cssText = "flex:1;background:#1e293b;border:1px solid #475569;color:#fff;border-radius:6px;padding:3px 6px;font-size:11px;";
	for (const [dg, dl] of [["rps", "✊ RPS Bo3"], ["roll", "🎯 Roll 100"], ["card", "🃏 High Card"]]) {
		const o = document.createElement("option");
		o.value = dg; o.textContent = dl;
		duelSel.appendChild(o);
	}
	const duelBtn = mkBtn("⚔️ " + tSoc("socialDuelBtn"), "#b45309", () => {
		if (isLocalInConcertHallOrStage()) {
			showDuelToast(tSoc("socialDuelDisabledConcert"), "#94a3b8");
			return;
		}
		const duelId = Math.random().toString(36).slice(2, 10);
		const game = duelSel.value;
		activeDuel = { duelId, game, oppName: "", oppId: "", myScore: 0, oppScore: 0, myMove: null, oppMove: null };
		registerPendingChallenge(duelId, game, getMyInfo().username, getMyInfo().playerId, true);
		broadcastSocial("duel", "challenge", { duelId, game });
		const challengerName = getMyInfo().username;
		pushEvent("duel", "⚔️", () => tSoc("socialEventLookingDuel", challengerName, duelLabel(game)));
		showDuelToast(`⚔️ Duel aura active! Wait for a player to enter.`, "#fbbf24");
	});
	duelBtn.id = "spkmod-soc-duel";
	duelBtn.style.width = "auto";
	duelBtn.style.padding = "5px 12px";
	const duelRanksBtn = mkBtn("🏆", "#78350f", () => void openDuelRankings());
	duelRanksBtn.id = "spkmod-soc-duel-ranks";
	duelRanksBtn.style.width = "auto";
	duelRanksBtn.style.padding = "5px 10px";
	duelRanksBtn.title = tSoc("socialDuelRanks");
	duelRow.append(duelSel, duelBtn, duelRanksBtn);
	syncConcertDuelLockUi = (locked = isLocalInConcertHallOrStage()) => {
		const on = !!locked;
		gamesLabel.style.display = on ? "none" : "";
		gamesRow.style.display = on ? "none" : "grid";
		duelHeaderEl.style.display = on ? "none" : "";
		duelRow.style.display = on ? "none" : "flex";
	};
	syncConcertDuelLockUi();

	const spectateRow = document.createElement("label");
	spectateRow.style.cssText = "display:flex;align-items:center;gap:6px;font-size:11px;color:#cbd5e1;cursor:pointer;margin-top:2px;";
	const spectateChk = document.createElement("input");
	spectateChk.type = "checkbox";
	spectateChk.checked = spectateNearby;
	spectateChk.onchange = () => {
		spectateNearby = !!spectateChk.checked;
		try { localStorage.setItem("spkmod-social-spectate", spectateNearby ? "true" : "false"); } catch (_) {}
	};
	const spectateLbl = document.createElement("span");
	spectateLbl.textContent = "👁️ " + tSoc("socialSpectate");
	spectateRow.append(spectateChk, spectateLbl);

	// --- Synced Lightstick Wave ---
	function broadcastLightstickWave(color, triggerWota = true) {
		const c = /^#[0-9a-fA-F]{6}$/.test(String(color || "")) ? String(color) : "#38bdf8";
		window.dispatchEvent(new CustomEvent("spkmod-lightstick-wave", { detail: { color: c, triggerWota: !!triggerWota } }));
		broadcastSocial("lightstick", c, { triggerWota: !!triggerWota });
	}
	const waveBtn = mkBtn(tSocFmt("socialLightstickWave", "🌈 Synced Lightstick Wave"), "#0f766e", () => {
		const cols = ["#f472b6", "#38bdf8", "#fde047", "#4ade80", "#c084fc"];
		const color = cols[Math.floor(Math.random() * cols.length)];
		broadcastLightstickWave(color, true);
		showOverheadBubble({ isLocal: true }, "🌈 Wave!", color);
	});
	waveBtn.id = "spkmod-soc-wave-btn";

	// --- Emote + FX Combos ---
	const COMBOS_KEY = "spkmod-social-combos";
	const BUILTIN_COMBOS = [
		{ nameKey: "socialComboEntrance", name: "🌟 Entrance", emote: "wave", fw: "saturn", sticker: "✨" },
		{ nameKey: "socialComboVictory", name: "🏆 Victory", emote: "cheer", fw: "grand_finale", sticker: "🔥" },
		{ nameKey: "socialComboParty", name: "💖 Party", emote: "wota", fw: "heart_ring", sticker: "❤️" }
	];
	const loadCombos = () => {
		try {
			const c = JSON.parse(lsGet(COMBOS_KEY, "[]") || "[]");
			return Array.isArray(c) ? [...BUILTIN_COMBOS, ...c] : [...BUILTIN_COMBOS];
		} catch (_) { return [...BUILTIN_COMBOS]; }
	};
	const comboDisplayName = (cb) => cb.nameKey ? tSocFmt(cb.nameKey, cb.name) : cb.name;
	const runCombo = (cb) => {
		if (!cb) return;
		if (cb.emote) window.spkmodPlaySyncedEmote?.(cb.emote);
		if (cb.fw) launchSocialFirework(cb.fw);
		if (cb.sticker) window.spkmodSendSticker?.(cb.sticker);
	};
	const comboLbl = document.createElement("div");
	comboLbl.style.cssText = "font-size:11px;font-weight:700;color:#cbd5e1;";
	comboLbl.textContent = tSocFmt("socialCombosLabel", "✨ Emote + FX Combos");
	const comboRow = document.createElement("div");
	comboRow.style.cssText = "display:flex;flex-wrap:wrap;gap:4px;";
	const renderComboRow = () => {
		comboRow.innerHTML = "";
		for (const cb of loadCombos()) {
			const b = mkBtn(comboDisplayName(cb), "#4c1d95", () => runCombo(cb));
			b.style.cssText = "flex:1 1 auto;background:#4c1d95;border:1px solid #c084fc;color:#fff;border-radius:6px;padding:4px 7px;font-size:10.5px;font-weight:700;cursor:pointer;";
			comboRow.appendChild(b);
		}
		const addB = mkBtn("➕", "#1e293b", () => {
			const name = (window.prompt(tSocFmt("socialComboPromptName", "Combo name (e.g. Encore):")) || "").trim();
			if (!name) return;
			const emote = (window.prompt(tSocFmt("socialComboPromptEmote", "Emote ID (wave, cheer, disco, salute, flex...):"), "wave") || "").trim();
			const fw = (window.prompt(tSocFmt("socialComboPromptFw", "Firework (firework, volley, grand_finale, saturn, phoenix...):"), "volley") || "").trim();
			const sticker = (window.prompt(tSocFmt("socialComboPromptSticker", "Sticker emoji:"), "⭐") || "").trim();
			let custom = [];
			try { custom = JSON.parse(lsGet(COMBOS_KEY, "[]") || "[]"); if (!Array.isArray(custom)) custom = []; } catch (_) { custom = []; }
			custom.push({ name, emote, fw, sticker });
			lsSet(COMBOS_KEY, JSON.stringify(custom));
			renderComboRow();
		});
		addB.title = tSocFmt("socialComboAddTip", "Save custom Emote + FX combo");
		addB.style.cssText = "background:#1e293b;border:1px solid #64748b;color:#fff;border-radius:6px;padding:4px 8px;font-size:10.5px;font-weight:800;cursor:pointer;";
		comboRow.appendChild(addB);
	};
	renderComboRow();

	// --- Wardrobe Outfit Loadouts ---
	const LOADOUT_KEY = "spkmod-wardrobe-loadouts";
	const loadOutfits = () => { try { return JSON.parse(lsGet(LOADOUT_KEY, "{}") || "{}") || {}; } catch (_) { return {}; } };
	const outfitLbl = document.createElement("div");
	outfitLbl.style.cssText = "font-size:11px;font-weight:700;color:#cbd5e1;";
	outfitLbl.textContent = tSocFmt("socialWardrobeLabel", "👗 Wardrobe Outfit Loadouts");
	const outfitRow = document.createElement("div");
	outfitRow.style.cssText = "display:flex;gap:4px;align-items:center;";
	const outfitSel = document.createElement("select");
	outfitSel.style.cssText = "flex:1;min-width:0;background:#1e293b;border:1px solid #475569;color:#fff;border-radius:6px;padding:3px 6px;font-size:11px;";
	const syncOutfitSel = () => {
		const cur = outfitSel.value;
		const map = loadOutfits();
		outfitSel.innerHTML = "";
		const names = Object.keys(map);
		if (!names.length) {
			const o = document.createElement("option"); o.value = ""; o.textContent = tSocFmt("socialWardrobeEmpty", "— No loadouts —");
			outfitSel.appendChild(o);
		} else {
			for (const n of names) {
				const o = document.createElement("option"); o.value = n; o.textContent = n;
				outfitSel.appendChild(o);
			}
			if (names.includes(cur)) outfitSel.value = cur;
		}
	};
	syncOutfitSel();
	window.addEventListener("spkmod-cloud-profile-hydrated", () => syncOutfitSel());
	const saveOutfitBtn = mkBtn("💾", "#1e3a8a", () => {
		const nm = (window.prompt(tSocFmt("socialWardrobePrompt", "Loadout name (saves Skin, Pet, Aura, Vehicle, Held Toy):")) || "").trim();
		if (!nm) return;
		const map = loadOutfits();
		map[nm] = {
			skin: window.spkmodSkinSettings?.equippedId || null,
			pet: window.spkmodPetSettings?.equippedId || null,
			vehicle: window.spkmodVehicleSettings?.equippedId || null,
			aura: (typeof spkmodAuraState !== "undefined" ? (spkmodAuraState?.tier || 0) : 0),
			toy: lsGet("spkmod-held-toy", "")
		};
		lsSet(LOADOUT_KEY, JSON.stringify(map));
		window.dispatchEvent(new CustomEvent("spkmod-cloud-data-changed"));
		syncOutfitSel(); outfitSel.value = nm;
	});
	saveOutfitBtn.title = tSocFmt("socialWardrobeSaveTip", "Save current outfit loadout");
	saveOutfitBtn.style.cssText = "width:auto;background:#1e3a8a;border:1px solid #60a5fa;color:#fff;border-radius:6px;padding:4px 8px;font-size:11px;cursor:pointer;";
	const applyOutfitBtn = mkBtn(tSocFmt("socialWardrobeApply", "Apply"), "#065f46", () => {
		const nm = outfitSel.value;
		const o = loadOutfits()[nm];
		if (!o) return;
		try { if (typeof spkmodEquipLocalSkin === "function") spkmodEquipLocalSkin(o.skin || null); } catch (_) {}
		try { if (typeof spkmodEquipLocalPet === "function") spkmodEquipLocalPet(o.pet || null); } catch (_) {}
		try { if (typeof spkmodEquipLocalVehicle === "function") spkmodEquipLocalVehicle(o.vehicle || null); } catch (_) {}
		try { if (typeof spkmodEquipAura === "function") spkmodEquipAura(Number(o.aura) || 0); } catch (_) {}
		try { window.spkmodSetHeldToy?.(o.toy || ""); } catch (_) {}
	});
	applyOutfitBtn.style.cssText = "width:auto;background:#065f46;border:1px solid #34d399;color:#fff;border-radius:6px;padding:4px 8px;font-size:11px;font-weight:700;cursor:pointer;";
	const delOutfitBtn = mkBtn("×", "#7f1d1d", () => {
		const nm = outfitSel.value;
		if (!nm) return;
		const map = loadOutfits(); delete map[nm];
		lsSet(LOADOUT_KEY, JSON.stringify(map));
		window.dispatchEvent(new CustomEvent("spkmod-cloud-data-changed"));
		syncOutfitSel();
	});
	delOutfitBtn.style.cssText = "width:auto;background:#7f1d1d;border:1px solid #ef4444;color:#fff;border-radius:6px;padding:4px 7px;font-size:11px;font-weight:900;cursor:pointer;";
	const randomizeOutfit = () => {
		const pick = (arr) => arr.length ? arr[Math.floor(Math.random() * arr.length)] : null;
		try {
			if (typeof SPKMOD_SKINS_BY_ID !== "undefined" && typeof spkmodIsSkinUnlocked === "function" && typeof spkmodEquipLocalSkin === "function") {
				const okSkins = [...SPKMOD_SKINS_BY_ID.values()].filter(s => spkmodIsSkinUnlocked(s)).map(s => s.id);
				const sId = pick(okSkins);
				if (sId) spkmodEquipLocalSkin(sId, true, true);
			}
		} catch (_) {}
		try {
			if (typeof SPKMOD_PETS_BY_ID !== "undefined" && typeof spkmodIsPetUnlocked === "function" && typeof spkmodEquipLocalPet === "function") {
				const okPets = [...SPKMOD_PETS_BY_ID.values()].filter(p => spkmodIsPetUnlocked(p)).map(p => p.id);
				const pId = pick(okPets);
				if (pId) spkmodEquipLocalPet(pId, true, true);
			}
		} catch (_) {}
		try {
			if (typeof SPKMOD_AURA_TIERS !== "undefined" && typeof spkmodAuraUnlocked === "function" && typeof spkmodEquipAura === "function") {
				const okAuras = SPKMOD_AURA_TIERS.filter(a => spkmodAuraUnlocked(a.id)).map(a => a.id);
				const aId = pick(okAuras);
				if (aId) spkmodEquipAura(aId);
			}
		} catch (_) {}
		try {
			if (typeof SPKMOD_VEHICLES_BY_ID !== "undefined" && typeof spkmodIsVehicleUnlocked === "function" && typeof spkmodEquipLocalVehicle === "function") {
				const okVeh = [...SPKMOD_VEHICLES_BY_ID.values()].filter(v => spkmodIsVehicleUnlocked(v)).map(v => v.id);
				const vId = pick(okVeh);
				if (vId) spkmodEquipLocalVehicle(vId, true, true);
			}
		} catch (_) {}
		try {
			const toyPick = pick(["", "glowstick", "lollipop", "wand", "umbrella", "mic", "signboard", "boba"]);
			window.spkmodSetHeldToy?.(toyPick || "");
		} catch (_) {}
		if (typeof chatLog === "function") chatLog(tSocFmt("socialWardrobeRandomDone", "🎲 Rolled a random unlocked outfit!"));
	};
	const randOutfitBtn = mkBtn("🎲", "#6d28d9", randomizeOutfit);
	randOutfitBtn.title = tSocFmt("socialWardrobeRandomTip", "Surprise Me! Roll random unlocked outfit/pet/aura/vehicle");
	randOutfitBtn.style.cssText = "width:auto;background:#6d28d9;border:1px solid #c084fc;color:#fff;border-radius:6px;padding:4px 8px;font-size:11px;cursor:pointer;";
	outfitRow.append(outfitSel, saveOutfitBtn, applyOutfitBtn, randOutfitBtn, delOutfitBtn);

	modal.append(head, statusRow, wheelBtn, syncBtn, waveBtn, gamesLabel, gamesRow, fwLabel, fwRow, comboLbl, comboRow, stickerLabel, stickerRow, heldRow, outfitLbl, outfitRow, pairLabel, pairRow, toyLabel, toyRow, petRow, duelHeaderEl, duelRow, spectateRow);
	document.body.appendChild(modal);

	setTimeout(() => {
		if (typeof makeDraggable === "function") makeDraggable(modal, [head, titleEl]);
	}, 100);

	function toggleModal(force) {
		if (window.spkmodSocialHubEnabled === false && force !== false) return;
		const show = typeof force === "boolean" ? force : modal.classList.contains("hidden");
		modal.classList.toggle("hidden", !show);
		if (show) {
			if (typeof bringToFront === "function") bringToFront(modal);
			if (!modal.dataset.userDragged) {
				modal.style.left = Math.max(12, Math.round((window.innerWidth - 320) / 2)) + "px";
				modal.style.top = Math.max(60, Math.round(window.innerHeight * 0.22)) + "px";
			}
		}
	}

	// --- Live Events Hub Modal ---
	const eventFeed = [];
	let eventsFilter = "all";
	let eventsUnread = 0;

	const eventsModal = document.createElement("div");
	eventsModal.id = "spkmod-events-modal";
	eventsModal.className = "hidden";
	eventsModal.style.cssText = "position:fixed;top:16%;left:50%;width:390px;max-width:95vw;max-height:72vh;z-index:2147483600;color:#f8fafc;background:rgba(18,16,28,0.97);border:2px solid #f472b6;border-radius:12px;padding:10px 12px;box-sizing:border-box;box-shadow:0 12px 32px rgba(0,0,0,0.8);display:flex;flex-direction:column;gap:7px;";
	eventsModal.addEventListener("wheel", e => e.stopPropagation(), { passive: true });
	const evHead = document.createElement("div");
	evHead.style.cssText = "display:flex;justify-content:space-between;align-items:center;cursor:move;user-select:none;gap:6px;";
	const evTitle = document.createElement("span");
	evTitle.style.cssText = "font-weight:800;font-size:13px;color:#fbcfe8;";
	evTitle.textContent = "📢 " + tSoc("socialEventsTitle");
	const evHeadRight = document.createElement("div");
	evHeadRight.style.cssText = "display:flex;gap:4px;";
	const evClear = document.createElement("button");
	evClear.type = "button"; evClear.textContent = tSoc("socialEventsClear");
	evClear.style.cssText = "background:#3f1d2e;border:1px solid #f472b6;color:#fbcfe8;border-radius:6px;padding:2px 7px;cursor:pointer;font-size:10.5px;font-weight:700;";
	evClear.onclick = () => { eventFeed.length = 0; renderEventsFeed(); };
	const evClose = document.createElement("button");
	evClose.type = "button"; evClose.textContent = "✕";
	evClose.style.cssText = "background:#262b3d;border:1px solid #475569;color:#fff;border-radius:6px;padding:2px 7px;cursor:pointer;font-size:11px;";
	evClose.onclick = () => toggleEventsModal(false);
	evHeadRight.append(evClear, evClose);
	evHead.append(evTitle, evHeadRight);

	const evFilters = document.createElement("div");
	evFilters.style.cssText = "display:flex;flex-wrap:wrap;gap:4px;";
	const evFilterBtns = {};
	for (const [id, key, ico] of [
		["all", "socialEventsAll", ""],
		["record", "socialEventsRecords", "🏆 "],
		["ach", "socialEventsAch", "🏅 "],
		["duel", "socialEventsDuels", "⚔️ "],
		["egg", "socialEventsEggs", "🥚 "]
	]) {
		const b = document.createElement("button");
		b.type = "button"; b.textContent = ico + (id === "egg" ? tSocFmt(key, "Eggs") : tSoc(key));
		b.style.cssText = "flex:1 1 auto;background:#1e293b;border:1px solid #334155;color:#e2e8f0;border-radius:6px;padding:3px 6px;font-size:10.5px;font-weight:700;cursor:pointer;";
		b.onclick = () => { eventsFilter = id; renderEventsFeed(); };
		evFilterBtns[id] = b;
		evFilters.appendChild(b);
	}
	const evList = document.createElement("div");
	evList.style.cssText = "flex:1;min-height:170px;max-height:360px;overflow-y:auto;display:flex;flex-direction:column;gap:4px;font-size:11px;";
	eventsModal.append(evHead, evFilters, evList);
	document.body.appendChild(eventsModal);
	setTimeout(() => { if (typeof makeDraggable === "function") makeDraggable(eventsModal, [evHead, evTitle]); }, 120);

	const EV_COLORS = {
		record: { bg: "rgba(251,191,36,0.16)", bd: "#fbbf24" },
		ach: { bg: "rgba(52,211,153,0.14)", bd: "#34d399" },
		duel: { bg: "rgba(244,63,94,0.14)", bd: "#fb7185" },
		games: { bg: "rgba(56,189,248,0.12)", bd: "#38bdf8" },
		concert: { bg: "rgba(236,72,153,0.22)", bd: "#f472b6" },
		announce: { bg: "rgba(250,204,21,0.22)", bd: "#fde047" },
		shrine: { bg: "rgba(251,146,60,0.16)", bd: "#fb923c" },
		egg: { bg: "rgba(251,191,36,0.18)", bd: "#fbbf24" },
		titleGrant: { bg: "rgba(192,132,252,0.20)", bd: "#c084fc" }
	};

	let lastConcertBroadcastAt = 0;
	const lastRemoteConcertAt = new Map();
	function showAnnouncementBanner(text) {
		if (!text) return null;
		const old = document.getElementById("spkmod-announce-banner");
		if (old) old.remove();
		const el = document.createElement("div");
		el.id = "spkmod-announce-banner";
		el.innerHTML = "📣 " + formatSocRichHtml(text);
		el.style.cssText = "position:fixed;top:68px;left:50%;transform:translateX(-50%);z-index:2147483645;max-width:90vw;padding:8px 18px;border-radius:14px;background:rgba(30,22,12,0.96);border:2px solid #fde047;color:#fef08a;font-size:13px;font-weight:900;line-height:1.35;white-space:normal;word-break:break-word;box-shadow:0 8px 26px rgba(0,0,0,0.72);cursor:pointer;text-align:center;";
		el.onclick = () => el.remove();
		document.body.appendChild(el);
		setTimeout(() => { if (el.isConnected) el.remove(); }, 7000);
		return el;
	}

	function formatConcertEventText(members) {
		const base = tSoc("socialEventBandMonatium");
		return Array.isArray(members) && members.length ? `${base} (${members.join(", ")})` : base;
	}

	const OMI_TIER_KANJI = {
		daikichi: "大吉", chukichi: "中吉", shokichi: "小吉", kichi: "吉",
		hankichi: "半吉", suekichi: "末吉", kyo: "凶", daikyo: "大凶"
	};

	function formatWishEventText(username, isEdit, emoji) {
		const who = String(username || "Player");
		const base = tSoc(isEdit ? "socialEventWishEdit" : "socialEventWishNew", who);
		const em = (typeof emoji === "string" && emoji.trim() && !/^:[a-zA-Z0-9_+-]{1,32}:$/.test(emoji.trim()))
			? ` ${emoji.trim()}`
			: "";
		return `${base}${em}`;
	}

	function formatOmikujiEventText(username, fortuneId, tier, collected) {
		const who = String(username || "Player");
		const tKey = String(tier || "kichi").toLowerCase();
		const kanji = OMI_TIER_KANJI[tKey] || "吉";
		const tierName = (typeof tCustom === "function") ? tCustom(`wbOmiTier_${tKey}`, tKey) : tKey;
		const tierDisplay = (tierName && tierName !== kanji) ? `${kanji} ${tierName}` : kanji;
		const lang = (typeof spkmodLang === "string" && spkmodLang) ? spkmodLang : "en";
		const tr = (typeof spkmodTranslations !== "undefined" && spkmodTranslations) ? spkmodTranslations : {};
		const fid = String(Math.max(1, Math.min(50, parseInt(fortuneId, 10) || 1)));
		const entry = tr[lang]?.wbOmikujiFortunes?.[fid] || tr.en?.wbOmikujiFortunes?.[fid];
		const titleDisplay = (Array.isArray(entry) && entry[0]) ? entry[0] : `#${fid}`;
		const colCount = Math.max(1, Math.min(50, parseInt(collected, 10) || 1));
		return tSoc("socialEventOmikuji", who, tierDisplay, titleDisplay, colCount);
	}

	function broadcastWishEvent(isEdit, emoji = "") {
		const me = getMyInfo();
		const cleanEmoji = (typeof emoji === "string") ? emoji.trim().slice(0, 32) : "";
		const mode = isEdit ? "edit" : "new";
		broadcastSocial("wish", mode, cleanEmoji ? { emoji: cleanEmoji } : null);
		pushEvent("shrine", "🙏", () => formatWishEventText(me.username || "Player", !!isEdit, cleanEmoji));
	}

	function formatEasterEggEventText(username, foundCount, totalCount) {
		const who = String(username || "Player").trim();
		const fc = Math.max(1, parseInt(foundCount, 10) || 1);
		const tc = Math.max(1, parseInt(totalCount, 10) || 100);
		if (fc >= tc) {
			const tpl = (typeof tCustom === "function") ? tCustom("socialEventEggAll", "🏆 {0} found ALL {1} hidden Easter Eggs!") : "🏆 {0} found ALL {1} hidden Easter Eggs!";
			return tpl.replace("{0}", who).replace("{1}", String(tc));
		}
		const tpl = (typeof tCustom === "function") ? tCustom("socialEventEggFound", "🥚 {0} found a hidden Easter Egg! ({1}/{2})") : "🥚 {0} found a hidden Easter Egg! ({1}/{2})";
		return tpl.replace("{0}", who).replace("{1}", String(fc)).replace("{2}", String(tc));
	}

	function formatTitleGrantEventText(granter, titleDisp, targetUsername) {
		const tpl = (typeof tCustom === "function") ? tCustom("socialEventTitleGrant", "✨ {0} bestowed « {1} » upon {2}!") : "✨ {0} bestowed « {1} » upon {2}!";
		return tpl.replace("{0}", String(granter || "Glas")).replace("{1}", String(titleDisp || "")).replace("{2}", String(targetUsername || ""));
	}

	function broadcastEasterEggEvent({ eggId, foundCount, totalCount = 100, zoneId = 0 } = {}) {
		const me = getMyInfo();
		const eid = String(eggId || "").trim().toLowerCase();
		if (!eid) return;
		const fc = Math.max(1, Math.min(100, parseInt(foundCount, 10) || 1));
		const tc = Math.max(1, Math.min(100, parseInt(totalCount, 10) || 100));
		broadcastSocial("easter_egg", eid, { eggId: eid, foundCount: fc, totalCount: tc, zoneId: parseInt(zoneId, 10) || 0 });
		pushEvent("egg", fc >= tc ? "🏆" : "🥚", () => formatEasterEggEventText(me.username || "Player", fc, tc));
	}

	function broadcastOmikujiEvent(fortuneId, tier, collected) {
		const me = getMyInfo();
		const fid = Math.max(1, Math.min(50, parseInt(fortuneId, 10) || 1));
		const tKey = OMI_TIER_KANJI[String(tier || "").toLowerCase()] ? String(tier).toLowerCase() : "kichi";
		const col = Math.max(1, Math.min(50, parseInt(collected, 10) || 1));
		broadcastSocial("omikuji", String(fid), { tier: tKey, collected: col });
		pushEvent("shrine", "🎋", () => formatOmikujiEventText(me.username || "Player", fid, tKey, col));
	}

	function broadcastConcertPlaying(membersOverride) {
		const now = Date.now();
		if (now - lastConcertBroadcastAt < 600000) return;
		lastConcertBroadcastAt = now;
		const rawMembers = Array.isArray(membersOverride)
			? membersOverride
			: (window.spkmodConcertStage?.getLocalPartyMemberNames?.() || []);
		const members = rawMembers
			.map(m => String(m || "").replace(/[\r\n\t]+/g, " ").trim().slice(0, 28))
			.filter(Boolean)
			.slice(0, 4);
		broadcastSocial("concert", "playing", members.length ? { members } : null);
		pushEvent("concert", "🎸", () => formatConcertEventText(members));
	}

	async function broadcastGlasAnnouncement(msg) {
		const gs = typeof gameState !== "undefined" ? gameState : window.gameState;
		const fallbackName = String(
			getMyInfo().username
			|| gs?.myPlayerName
			|| gs?.myStat?.name
			|| document.querySelector(".sr-player-card__name")?.innerText
			|| (typeof localStorage !== "undefined" ? localStorage.getItem("spkmod-last-player-name") : "")
			|| ""
		).trim();
		if (!fallbackName || fallbackName.toLowerCase() !== "glas") {
			return { ok: false, error: "Permission denied." };
		}
		const clean = String(msg || "").replace(/[\r\n\t]+/g, " ").trim().slice(0, 180);
		if (!clean) return { ok: false, error: "Empty message." };
		const result = await broadcastSocial("announce", clean);
		if (!result || !result.ok) {
			return { ok: false, error: result?.error || "Request failed." };
		}
		const txtFn = () => tSoc("socialEventAnnounce", clean);
		pushEvent("announce", "📣", txtFn);
		showAnnouncementBanner(txtFn());
		return { ok: true };
	}

	function broadcastGlasStageClear(target = "*") {
		const me = getMyInfo();
		if (!me.username || me.username.toLowerCase() !== "glas") return false;
		const cleanTarget = String(target || "*").replace(/[\r\n\t]+/g, " ").trim().slice(0, 32) || "*";
		const rawMembers = window.spkmodConcertStage?.getLocalPartyMemberNames?.() || [];
		const members = rawMembers
			.map(m => String(m || "").replace(/[\r\n\t]+/g, " ").trim().slice(0, 28))
			.filter(Boolean)
			.slice(0, 4);
		broadcastSocial("stage_clear", cleanTarget, { members });
		window.spkmodConcertStage?.onGlasStageClearIssued?.();
		return true;
	}

	function updateEventsBadge() {
		const btn = (typeof lunPanelElements !== "undefined" && lunPanelElements.eventsBtn) || document.getElementById("spkmod-events-btn");
		if (!btn) return;
		let badge = btn.querySelector(".spkmod-events-badge");
		if (eventsUnread <= 0) {
			if (badge) badge.remove();
			return;
		}
		if (!badge) {
			badge = document.createElement("span");
			badge.className = "spkmod-events-badge";
			badge.style.cssText = "position:absolute;top:-3px;right:-3px;min-width:14px;height:14px;padding:0 3px;border-radius:999px;background:#ec4899;color:#fff;font-size:9px;font-weight:900;line-height:14px;text-align:center;pointer-events:none;";
			btn.appendChild(badge);
		}
		badge.textContent = eventsUnread > 99 ? "99+" : String(eventsUnread);
	}

	function renderEventsFeed() {
		for (const [id, b] of Object.entries(evFilterBtns)) {
			b.style.background = id === eventsFilter ? "#9d174d" : "#1e293b";
			b.style.borderColor = id === eventsFilter ? "#f472b6" : "#334155";
		}
		evList.innerHTML = "";
		let shown = 0;
		for (let i = eventFeed.length - 1; i >= 0; i--) {
			const ev = eventFeed[i];
			if (eventsFilter === "all" && ev.cat === "egg") continue;
			if (eventsFilter !== "all" && ev.cat !== eventsFilter) continue;
			shown++;
			const c = EV_COLORS[ev.cat] || { bg: "rgba(255,255,255,0.05)", bd: "#475569" };
			const row = document.createElement("div");
			row.style.cssText = `display:flex;align-items:flex-start;gap:6px;padding:5px 7px;border-radius:7px;background:${c.bg};border:1px solid ${c.bd};word-break:break-word;line-height:1.3;`;
			const tSpan = document.createElement("span");
			tSpan.style.cssText = "color:#94a3b8;font-size:10px;flex-shrink:0;";
			tSpan.textContent = ev.time;
			const msgSpan = document.createElement("span");
			const displayText = typeof ev.render === "function" ? ev.render() : ev.text;
			msgSpan.innerHTML = formatSocRichHtml(`${ev.icon} ${displayText}${ev.count > 1 ? ` (×${ev.count})` : ""}`);
			row.append(tSpan, msgSpan);
			evList.appendChild(row);
		}
		if (!shown) {
			const emp = document.createElement("div");
			emp.style.cssText = "color:#64748b;text-align:center;padding:20px;";
			emp.textContent = tSoc("socialEventsEmpty");
			evList.appendChild(emp);
		}
	}

	function pushEvent(cat, icon, textOrFn) {
		const render = typeof textOrFn === "function" ? textOrFn : null;
		const txt = render ? String(render() || "") : String(textOrFn || "");
		if (!txt) return;
		const ts = Date.now();
		const now = new Date(ts);
		const time = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
		const c = cat || "games";
		const last = eventFeed[eventFeed.length - 1];
		if (last && last.cat === c && last.text === txt && (ts - (last.ts || 0)) < 30000) {
			last.count = (last.count || 1) + 1;
			last.time = time;
			last.ts = ts;
			if (!eventsModal.classList.contains("hidden")) renderEventsFeed();
			return;
		}
		eventFeed.push({ cat: c, icon: icon || "📢", text: txt, render, time, ts, count: 1 });
		if (eventFeed.length > 120) eventFeed.shift();
		if (eventsModal.classList.contains("hidden")) {
			if (window.spkmodLiveEventsEnabled !== false && c !== "games" && c !== "duel" && c !== "egg") {
				eventsUnread = Math.min(999, eventsUnread + 1);
				updateEventsBadge();
			}
		} else {
			renderEventsFeed();
		}
	}
	window.spkmodPushEvent = pushEvent;

	function toggleEventsModal(force) {
		if (window.spkmodLiveEventsEnabled === false && force !== false) return;
		const show = typeof force === "boolean" ? force : eventsModal.classList.contains("hidden");
		eventsModal.classList.toggle("hidden", !show);
		if (show) {
			eventsUnread = 0;
			updateEventsBadge();
			renderEventsFeed();
			if (typeof bringToFront === "function") bringToFront(eventsModal);
			if (!eventsModal.dataset.userDragged) {
				eventsModal.style.left = Math.max(12, Math.round((window.innerWidth - 390) / 2)) + "px";
				eventsModal.style.top = Math.max(50, Math.round(window.innerHeight * 0.16)) + "px";
			}
		}
	}

	function updateI18n() {
		titleEl.textContent = "🎲 " + tSoc("socialTitle");
		wheelBtn.textContent = "🎡 " + tSoc("socialEmoteWheel");
		syncBtn.textContent = "💃 " + tSoc("socialSyncDance");
		waveBtn.textContent = tSocFmt("socialLightstickWave", "🌈 Synced Lightstick Wave");
		comboLbl.textContent = tSocFmt("socialCombosLabel", "✨ Emote + FX Combos");
		renderComboRow();
		outfitLbl.textContent = tSocFmt("socialWardrobeLabel", "👗 Wardrobe Outfit Loadouts");
		syncOutfitSel();
		saveOutfitBtn.title = tSocFmt("socialWardrobeSaveTip", "Save current outfit loadout");
		applyOutfitBtn.textContent = tSocFmt("socialWardrobeApply", "Apply");
		randOutfitBtn.title = tSocFmt("socialWardrobeRandomTip", "Surprise Me! Roll random unlocked outfit/pet/aura/vehicle");
		chKeywordsInput.placeholder = tSocFmt("socialChatKeywordsPlaceholder", "🔔 Alert keywords (comma-separated, e.g. concert, raid, party)");
		renderWheelPage();
		if (typeof syncQuickBarI18n === "function") syncQuickBarI18n();
		if (typeof cmdInput !== "undefined" && cmdInput) cmdInput.placeholder = tSocFmt("cmdPalettePlaceholder", "⌘ Type an emote, firework, panel, preset, or action...");
		if (typeof cmdHint !== "undefined" && cmdHint) cmdHint.textContent = tSocFmt("cmdPaletteHint", "↑↓ Navigate · Enter Run · Esc Close");
		gamesLabel.textContent = tSoc("socialGames");
		rpsBtn.textContent = "✊ " + tSoc("socialRps");
		diceBtn.textContent = "🎲 " + tSoc("socialDice");
		coinBtn.textContent = "💰 " + tSoc("socialCoin");
		slotsBtn.textContent = "🎰 " + tSoc("socialSlots");
		ball8Btn.textContent = "🎱 " + tSoc("socialBall8");
		cardBtn.textContent = "🃏 " + tSoc("socialCard");
		roll100Btn.textContent = "🎯 " + tSoc("socialRoll100");
		fortuneBtn.textContent = "🔮 " + tSoc("socialFortune");
		spectateLbl.textContent = "👁️ " + tSoc("socialSpectate");
		statusLbl.textContent = "💬 " + tSoc("socialStatusLabel") + ":";
		refreshStatusSelects();
		fwLabel.textContent = "🎆 " + tSoc("socialFwLabel");
		stickerLabel.textContent = "💬 " + tSoc("socialStickersLabel");
		heldLbl.textContent = "✨ " + tSoc("socialHeldToyLabel") + ":";
		HELD_TOY_OPTS.forEach(([, tkey], i) => { if (heldSel.options[i]) heldSel.options[i].textContent = tSoc(tkey); });
		pairLabel.textContent = "🤝 " + tSoc("socialPairedLabel");
		for (const [pk, pkey] of PAIR_OPTS) { if (pairBtns[pk]) pairBtns[pk].textContent = tSoc(pkey); }
		toyLabel.textContent = "⚽ " + tSoc("socialGroupToysLabel");
		ballBtn.textContent = tSoc("socialBallBtn");
		bubBtn.textContent = tSoc("socialBubbleBtn");
		snowBtn.textContent = tSoc("socialSnowballBtn");
		grpBtn.textContent = tSoc("socialGroupPhotoBtn");
		PET_TRICK_OPTS.forEach(([, pkey], i) => { if (petSel.options[i]) petSel.options[i].textContent = tSoc(pkey); });
		petBtn.textContent = tSoc("socialPetTrickBtn");
		duelHeaderEl.textContent = "⚔️ " + tSoc("socialDuelLabel");
		duelBtn.textContent = "⚔️ " + tSoc("socialDuelBtn");
		duelRanksBtn.title = tSoc("socialDuelRanks");
		drTitle.textContent = "🏆 " + tSoc("socialDuelRanks");
		if (typeof syncConcertDuelLockUi === "function") syncConcertDuelLockUi();
		const injectedChatSearchBtn = document.getElementById("spkmod-chat-search-btn");
		if (injectedChatSearchBtn) injectedChatSearchBtn.title = tSoc("socialChatBtn");
		chTitle.textContent = "🔎 " + tSoc("socialChatTitle");
		chSearch.placeholder = tSoc("socialChatSearch");
		chFilterBtns.all.textContent = tSoc("socialChatAll");
		chFilterBtns.mentions.textContent = tSoc("socialChatMentions");
		chFilterBtns.mine.textContent = tSoc("socialChatMine");
		evTitle.textContent = "📢 " + tSoc("socialEventsTitle");
		evClear.textContent = tSoc("socialEventsClear");
		evFilterBtns.all.textContent = tSoc("socialEventsAll");
		evFilterBtns.record.textContent = "🏆 " + tSoc("socialEventsRecords");
		evFilterBtns.ach.textContent = "🏅 " + tSoc("socialEventsAch");
		evFilterBtns.duel.textContent = "⚔️ " + tSoc("socialEventsDuels");
		if (evFilterBtns.egg) evFilterBtns.egg.textContent = "🥚 " + tSocFmt("socialEventsEggs", "Eggs");
		if (evFilterBtns.games) evFilterBtns.games.textContent = "🎲 " + tSoc("socialEventsGames");
		if (!eventsModal.classList.contains("hidden")) renderEventsFeed();
		if (typeof lunPanelElements !== "undefined" && lunPanelElements.socialBtn) {
			if (typeof setSpkmodRichTooltip === "function") setSpkmodRichTooltip(lunPanelElements.socialBtn, "🎲 " + tSoc("socialBtnTooltip"));
			else lunPanelElements.socialBtn.title = tSoc("socialBtnTooltip");
		}
		if (typeof lunPanelElements !== "undefined" && lunPanelElements.eventsBtn) {
			if (typeof setSpkmodRichTooltip === "function") setSpkmodRichTooltip(lunPanelElements.eventsBtn, "📢 " + tSoc("socialEventsTitle"));
			else lunPanelElements.eventsBtn.title = tSoc("socialEventsTitle");
		}
	}
	if (typeof spkmodI18nRenderers !== "undefined") spkmodI18nRenderers.push(updateI18n);

	window.spkmodSetSocialHubEnabled = (enabled) => {
		const on = !!enabled;
		window.spkmodSocialHubEnabled = on;
		try { localStorage.setItem("spkmod-social-hub-enabled", on ? "true" : "false"); } catch (_) {}
		if (typeof lunPanelElements !== "undefined" && lunPanelElements.socialHubToggleInput) {
			lunPanelElements.socialHubToggleInput.checked = on;
		}
		const socialBtn = (typeof lunPanelElements !== "undefined" && lunPanelElements.socialBtn) || document.getElementById("spkmod-social-btn");
		if (socialBtn) socialBtn.classList.toggle("hidden", !on);
		if (!on) {
			toggleModal(false);
			toggleWheel(false);
			const sdToast = document.getElementById("spkmod-syncdance-toast");
			if (sdToast) sdToast.remove();
			if (duelEnterBtn) duelEnterBtn.style.display = "none";
		}
	};

	window.spkmodSetLiveEventsEnabled = (enabled) => {
		const on = !!enabled;
		window.spkmodLiveEventsEnabled = on;
		try { localStorage.setItem("spkmod-live-events-enabled", on ? "true" : "false"); } catch (_) {}
		if (typeof lunPanelElements !== "undefined" && lunPanelElements.liveEventsToggleInput) {
			lunPanelElements.liveEventsToggleInput.checked = on;
		}
		const eventsBtn = (typeof lunPanelElements !== "undefined" && lunPanelElements.eventsBtn) || document.getElementById("spkmod-events-btn");
		if (eventsBtn) eventsBtn.classList.toggle("hidden", !on);
		if (!on) {
			toggleEventsModal(false);
			eventsUnread = 0;
			updateEventsBadge();
		}
	};

	if (window.spkmodSocialHubEnabled === false) {
		const socialBtn = (typeof lunPanelElements !== "undefined" && lunPanelElements.socialBtn) || document.getElementById("spkmod-social-btn");
		if (socialBtn) socialBtn.classList.add("hidden");
	}
	if (window.spkmodLiveEventsEnabled === false) {
		const eventsBtn = (typeof lunPanelElements !== "undefined" && lunPanelElements.eventsBtn) || document.getElementById("spkmod-events-btn");
		if (eventsBtn) eventsBtn.classList.add("hidden");
	}

	// --- Compact Draggable Floating Social Quick Bar ---
	const QUICKBAR_POS_KEY = "spkmod-social-quickbar-pos";
	const QUICKBAR_COLLAPSE_KEY = "spkmod-social-quickbar-collapsed";
	const QUICKBAR_ON_KEY = "spkmod-social-quickbar-enabled";
	window.spkmodSocialQuickBarEnabled = lsGet(QUICKBAR_ON_KEY, "true") !== "false";

	if (!document.getElementById("spkmod-social-quickbar-style")) {
		const qbs = document.createElement("style");
		qbs.id = "spkmod-social-quickbar-style";
		qbs.textContent = `
			#spkmod-social-quickbar {
				position: fixed;
				bottom: 98px;
				left: 50%;
				transform: translateX(-50%);
				z-index: 5;
				display: flex;
				align-items: center;
				gap: 3px;
				padding: 3px 5px;
				border-radius: 10px;
				background: rgba(18, 22, 34, 0.90);
				border: 1.5px solid rgba(244, 148, 212, 0.55);
				box-shadow: 0 6px 20px rgba(0,0,0,0.58);
				backdrop-filter: blur(6px);
				user-select: none;
				touch-action: none;
			}
			#spkmod-social-quickbar .spk-qb-handle {
				cursor: grab;
				color: rgba(203,213,225,0.72);
				font-size: 11px;
				padding: 0 3px;
				letter-spacing: -1px;
				line-height: 24px;
			}
			#spkmod-social-quickbar .spk-qb-handle:active { cursor: grabbing; }
			#spkmod-social-quickbar .spk-qb-btn {
				width: 26px;
				height: 26px;
				padding: 0;
				border-radius: 7px;
				border: 1px solid rgba(148,163,184,0.32);
				background: rgba(30,41,59,0.88);
				color: #f8fafc;
				font-size: 13px;
				line-height: 1;
				display: inline-flex;
				align-items: center;
				justify-content: center;
				cursor: pointer;
				transition: transform 0.08s, border-color 0.1s, background 0.1s;
			}
			#spkmod-social-quickbar .spk-qb-btn:hover {
				background: rgba(68, 42, 74, 0.92);
				border-color: #f494d4;
				transform: translateY(-1px);
			}
			#spkmod-social-quickbar .spk-qb-sep {
				width: 1px;
				height: 18px;
				background: rgba(255,255,255,0.16);
				margin: 0 2px;
			}
			#spkmod-social-quickbar .spk-qb-body {
				display: inline-flex;
				align-items: center;
				gap: 3px;
			}
			#spkmod-social-quickbar.is-collapsed .spk-qb-body { display: none; }
			#spkmod-social-quickbar.is-vertical {
				flex-direction: column;
			}
			#spkmod-social-quickbar.is-vertical .spk-qb-body {
				flex-direction: column;
			}
			#spkmod-social-quickbar.is-vertical .spk-qb-sep {
				width: 18px;
				height: 1px;
				margin: 2px 0;
			}
			body.sr-hud-hidden #spkmod-social-quickbar,
			body.sr-hud-hidden .spk-qb-popover {
				display: none !important;
			}
			.spk-qb-popover {
				position: fixed;
				z-index: 6;
				display: none;
				flex-wrap: wrap;
				gap: 4px;
				max-width: 280px;
				max-height: 220px;
				overflow-y: auto;
				overscroll-behavior: contain;
				padding: 6px;
				border-radius: 9px;
				background: rgba(18, 22, 34, 0.96);
				border: 1.5px solid #f494d4;
				box-shadow: 0 10px 26px rgba(0,0,0,0.75);
			}
			.spk-qb-popover button {
				background: #1e293b;
				border: 1px solid #475569;
				color: #f8fafc;
				border-radius: 6px;
				padding: 4px 7px;
				font-size: 12px;
				font-weight: 700;
				cursor: pointer;
			}
			.spk-qb-popover button:hover {
				background: #3b273c;
				border-color: #f494d4;
			}
		`;
		document.head.appendChild(qbs);
	}

	const quickBar = document.createElement("div");
	quickBar.id = "spkmod-social-quickbar";
	if (lsGet(QUICKBAR_COLLAPSE_KEY, "false") === "true") quickBar.classList.add("is-collapsed");
	quickBar.style.display = window.spkmodSocialQuickBarEnabled ? "flex" : "none";

	const applySavedQuickBarPos = () => {
		try {
			const saved = JSON.parse(lsGet(QUICKBAR_POS_KEY, "null"));
			if (saved && Number.isFinite(saved.left) && Number.isFinite(saved.top)) {
				quickBar.style.transform = "none";
				quickBar.style.bottom = "auto";
				quickBar.style.left = Math.max(4, Math.min(window.innerWidth - 60, saved.left)) + "px";
				quickBar.style.top = Math.max(4, Math.min(window.innerHeight - 36, saved.top)) + "px";
				return;
			}
		} catch (_) {}
		quickBar.style.transform = "translateX(-50%)";
		quickBar.style.left = "50%";
		quickBar.style.top = "auto";
		quickBar.style.bottom = "98px";
	};
	applySavedQuickBarPos();

	const qbHandle = document.createElement("span");
	qbHandle.className = "spk-qb-handle";
	qbHandle.textContent = "⋮⋮";
	if (typeof window.setSpkmodRichTooltip === "function") window.setSpkmodRichTooltip(qbHandle, "Drag Social Quick Bar (double-click to reset)");
	else qbHandle.title = "Drag Social Quick Bar (double-click to reset)";

	let qbDrag = false, qbStartX = 0, qbStartY = 0, qbOrigL = 0, qbOrigT = 0;
	qbHandle.addEventListener("pointerdown", (e) => {
		if (window.spkmodUiLocked) return;
		if (e.button !== 0 && e.pointerType === "mouse") return;
		const r = quickBar.getBoundingClientRect();
		quickBar.style.transform = "none";
		quickBar.style.bottom = "auto";
		quickBar.style.left = `${r.left}px`;
		quickBar.style.top = `${r.top}px`;
		qbDrag = true; qbStartX = e.clientX; qbStartY = e.clientY; qbOrigL = r.left; qbOrigT = r.top;
		try { qbHandle.setPointerCapture(e.pointerId); } catch (_) {}
		e.stopPropagation();
	});
	qbHandle.addEventListener("pointermove", (e) => {
		if (!qbDrag) return;
		const r = quickBar.getBoundingClientRect();
		const L = Math.max(4, Math.min(window.innerWidth - r.width - 4, qbOrigL + (e.clientX - qbStartX)));
		const T = Math.max(4, Math.min(window.innerHeight - r.height - 4, qbOrigT + (e.clientY - qbStartY)));
		quickBar.style.left = `${Math.round(L)}px`;
		quickBar.style.top = `${Math.round(T)}px`;
		e.stopPropagation();
	});
	const endQbDrag = (e) => {
		if (!qbDrag) return;
		qbDrag = false;
		try { qbHandle.releasePointerCapture(e.pointerId); } catch (_) {}
		const r = quickBar.getBoundingClientRect();
		lsSet(QUICKBAR_POS_KEY, JSON.stringify({ left: Math.round(r.left), top: Math.round(r.top) }));
	};
	qbHandle.addEventListener("pointerup", endQbDrag);
	qbHandle.addEventListener("pointercancel", endQbDrag);
	qbHandle.addEventListener("dblclick", (e) => {
		e.stopPropagation();
		try { localStorage.removeItem(QUICKBAR_POS_KEY); } catch (_) {}
		applySavedQuickBarPos();
	});

	const qbPopover = document.createElement("div");
	qbPopover.className = "spk-qb-popover";
	qbPopover.addEventListener("wheel", (e) => e.stopPropagation(), { passive: true });
	quickBar.addEventListener("wheel", (e) => e.stopPropagation(), { passive: true });
	document.body.appendChild(qbPopover);
	let qbPopoverOwner = "";
	const closeQbPopover = () => { qbPopover.style.display = "none"; qbPopoverOwner = ""; };
	const openQbPopover = (anchorBtn, owner, items) => {
		if (qbPopoverOwner === owner && qbPopover.style.display !== "none") {
			closeQbPopover();
			return;
		}
		qbPopover.innerHTML = "";
		for (const [label, fn] of items) {
			const b = document.createElement("button");
			b.type = "button";
			b.textContent = label;
			b.onclick = (e) => { e.stopPropagation(); fn(); closeQbPopover(); };
			qbPopover.appendChild(b);
		}
		qbPopover.style.display = "flex";
		qbPopoverOwner = owner;
		const ar = anchorBtn.getBoundingClientRect();
		const pr = qbPopover.getBoundingClientRect();
		const left = Math.max(6, Math.min(window.innerWidth - pr.width - 6, ar.left + ar.width * 0.5 - pr.width * 0.5));
		const top = ar.top > pr.height + 14 ? ar.top - pr.height - 6 : Math.min(window.innerHeight - pr.height - 6, ar.bottom + 6);
		qbPopover.style.left = `${Math.round(left)}px`;
		qbPopover.style.top = `${Math.round(top)}px`;
	};
	document.addEventListener("pointerdown", (e) => {
		if (qbPopover.style.display === "none") return;
		if (qbPopover.contains(e.target) || quickBar.contains(e.target)) return;
		closeQbPopover();
	});

	const syncQuickBarLayer = () => {
		const dock = document.querySelector(".sr-dock");
		let baseZ = 5;
		if (dock) {
			const dockZ = parseInt(getComputedStyle(dock).zIndex, 10);
			if (Number.isFinite(dockZ) && dockZ >= 3) {
				baseZ = Math.max(2, Math.min(dockZ - 1, 25));
			}
		}
		const app = document.getElementById("app") || document.body;
		const dialogs = app ? app.querySelectorAll('.sr-dialog, .sr-modal, .sr-panel--open, [role="dialog"], [class*="npc" i][class*="dialog" i], [class*="dialogue" i]') : [];
		let hideForDialog = false;
		for (const el of dialogs) {
			if (el.offsetParent === null) continue;
			const rect = el.getBoundingClientRect();
			if (rect.width <= 0 || rect.height <= 0) continue;
			const dlgZ = parseInt(getComputedStyle(el).zIndex, 10);
			if (!Number.isFinite(dlgZ) || dlgZ <= 2) {
				hideForDialog = true;
				break;
			}
			baseZ = Math.min(baseZ, dlgZ - 1);
		}
		if (hideForDialog) {
			quickBar.style.visibility = "hidden";
			quickBar.style.pointerEvents = "none";
			closeQbPopover();
		} else {
			quickBar.style.visibility = "";
			quickBar.style.pointerEvents = "";
			quickBar.style.zIndex = String(baseZ);
			qbPopover.style.zIndex = String(baseZ + 1);
		}
	};
	setTimeout(syncQuickBarLayer, 600);
	setInterval(() => {
		if (!document.hidden && window.spkmodSocialQuickBarEnabled) syncQuickBarLayer();
	}, 400);

	const setQbTip = (el, text) => {
		if (!el) return;
		if (typeof window.setSpkmodRichTooltip === "function") window.setSpkmodRichTooltip(el, text || "");
		else el.title = text || "";
	};
	const mkQbBtn = (icon, tip, onClick) => {
		const b = document.createElement("button");
		b.type = "button";
		b.className = "spk-qb-btn";
		b.textContent = icon;
		setQbTip(b, tip);
		b.onclick = (e) => { e.stopPropagation(); onClick(b); };
		return b;
	};
	const mkQbSep = () => {
		const s = document.createElement("span");
		s.className = "spk-qb-sep";
		return s;
	};

	const qbBody = document.createElement("div");
	qbBody.className = "spk-qb-body";
	const QUICKBAR_VERT_KEY = "spkmod-social-quickbar-vertical";
	const QUICKBAR_HIDDEN_KEY = "spkmod-social-quickbar-hidden-secs";
	let qbVertical = lsGet(QUICKBAR_VERT_KEY, "false") === "true";
	let qbHiddenSecs = new Set();
	try {
		const rawH = JSON.parse(lsGet(QUICKBAR_HIDDEN_KEY, "[]") || "[]");
		if (Array.isArray(rawH)) qbHiddenSecs = new Set(rawH.filter(Boolean));
	} catch (_) {}
	if (qbVertical) quickBar.classList.add("is-vertical");
	const tagSec = (el, sec) => { el.dataset.qbSec = sec; return el; };
	const applyQbLayout = () => {
		quickBar.classList.toggle("is-vertical", qbVertical);
		qbBody.querySelectorAll("[data-qb-sec]").forEach(el => {
			el.style.display = qbHiddenSecs.has(el.dataset.qbSec) ? "none" : "";
		});
	};

	const qbFwRefs = [];
	for (const [fk, icon, tipKey, tipFb] of [
		["firework", "🎆", "socialFwTipFirework", "Random Fancy Firework"],
		["volley", "🎇", "socialFwTipVolley", "3-Shell Volley Show"],
		["grand_finale", "👑", "socialFwTipFinale", "5-Shell Grand Finale"],
		["fountain", "⛲", "socialFwTipFountain", "Sparkling Ground Fountain"],
		["confetti", "🎉", "socialFwTipConfetti", "Confetti Burst"]
	]) {
		const fb = mkQbBtn(icon, tSocFmt(tipKey, tipFb), () => launchSocialFirework(fk));
		fwBtns.push({ btn: fb, icon });
		qbFwRefs.push([fb, tipKey, tipFb]);
		qbBody.appendChild(tagSec(fb, "fw"));
	}
	qbBody.appendChild(tagSec(mkQbSep(), "em"));
	for (const [eid, icon, tip] of [
		["wave", "👋", "Wave (Full-Body)"],
		["clap", "👏", "Clap (Full-Body)"],
		["sit", "🪑", "Sit Emote"],
		["wota", "🎇", "Wota Dance"]
	]) {
		qbBody.appendChild(tagSec(mkQbBtn(icon, tip, () => window.spkmodPlaySyncedEmote?.(eid)), "em"));
	}
	const qbTipRefs = [];
	const regQbTip = (btn, key, fb) => { qbTipRefs.push([btn, key, fb]); setQbTip(btn, tSocFmt(key, fb)); return btn; };
	qbBody.appendChild(tagSec(regQbTip(mkQbBtn("💃", "All Emotes", (b) => {
		const list = Array.isArray(window.spkmodSyncedEmotesList) ? window.spkmodSyncedEmotesList : [];
		const items = [["⏹ " + tSocFmt("socialQbStopEmote", "Stop Emote"), () => window.spkmodStopSyncedEmote?.()]];
		for (const em of list) {
			const lbl = typeof window.spkmodGetSyncedEmoteLabel === "function" ? window.spkmodGetSyncedEmoteLabel(em.id) : em.label;
			items.push([`${em.icon} ${lbl}`, () => window.spkmodPlaySyncedEmote?.(em.id)]);
		}
		openQbPopover(b, "all_emotes", items);
	}), "socialQbAllEmotes", "All Emotes"), "em"));
	qbBody.appendChild(tagSec(regQbTip(mkQbBtn("🎡", "Open Emote Wheel (Alt+E)", () => toggleWheel(true)), "socialQbWheel", "Open Emote Wheel (Alt+E)"), "em"));
	qbBody.appendChild(tagSec(regQbTip(mkQbBtn("⏹", "Stop Emote", () => window.spkmodStopSyncedEmote?.()), "socialQbStopEmote", "Stop Emote"), "em"));
	qbBody.appendChild(tagSec(mkQbSep(), "soc"));
	qbBody.appendChild(tagSec(regQbTip(mkQbBtn("💬", "Quick Stickers", (b) => openQbPopover(b, "stickers",
		["❤️", "😂", "👏", "🔥", "⭐", "🎵", "✨", "😭"].map(s => [s, () => window.spkmodSendSticker?.(s)])
	)), "socialQbStickers", "Quick Stickers"), "soc"));
	qbBody.appendChild(tagSec(regQbTip(mkQbBtn("🙌", "Paired Emotes", (b) => openQbPopover(b, "paired", [
		["🙌 " + tSoc("socialPairHighfive"), () => window.spkmodOfferPairedEmote?.("highfive")],
		["🤗 " + tSoc("socialPairHug"), () => window.spkmodOfferPairedEmote?.("hug")],
		["👋 " + tSoc("socialPairHeadpat"), () => window.spkmodOfferPairedEmote?.("headpat")]
	])), "socialQbPaired", "Paired Emotes"), "soc"));
	qbBody.appendChild(tagSec(regQbTip(mkQbBtn("🎭", "Held Toy", (b) => openQbPopover(b, "toys", [
		["✖ " + tSoc("socialToyNone"), () => window.spkmodSetHeldToy?.("")],
		[tSoc("socialToyGlowstick"), () => window.spkmodSetHeldToy?.("glowstick")],
		[tSoc("socialToyLollipop"), () => window.spkmodSetHeldToy?.("lollipop")],
		[tSoc("socialToyWand"), () => window.spkmodSetHeldToy?.("wand")],
		[tSoc("socialToyUmbrella"), () => window.spkmodSetHeldToy?.("umbrella")],
		[tSoc("socialToyMic"), () => window.spkmodSetHeldToy?.("mic")],
		[tSoc("socialToySignboard"), () => window.spkmodSetHeldToy?.("signboard")],
		[tSocFmt("socialToyBoba", "🧋 Boba Cup"), () => window.spkmodSetHeldToy?.("boba")]
	])), "socialQbHeldToy", "Held Toy"), "soc"));
	qbBody.appendChild(tagSec(regQbTip(mkQbBtn("✨", "Emote + FX Combos", (b) => openQbPopover(b, "combos",
		loadCombos().map(cb => [comboDisplayName(cb), () => runCombo(cb)])
	)), "socialQbCombos", "Emote + FX Combos"), "soc"));
	qbBody.appendChild(tagSec(regQbTip(mkQbBtn("🌈", "Mini-Toys & Lightstick Wave", (b) => openQbPopover(b, "minitoys", [
		["🎲 " + tSoc("socialDice"), () => playMinigame("dice")],
		["💰 " + tSoc("socialCoin"), () => playMinigame("coin")],
		["✊ " + tSoc("socialRps"), () => playMinigame("rps")],
		[tSocFmt("socialLightstickWave", "🌈 Synced Lightstick Wave"), () => {
			broadcastLightstickWave("#38bdf8", true);
		}]
	])), "socialQbMiniToys", "Mini-Toys & Lightstick Wave"), "soc"));
	const qbFpsBtn = mkQbBtn("🚀", tSocFmt(window.spkmodCrowdFpsBoost ? "socialQbFpsOn" : "socialQbFpsOff", window.spkmodCrowdFpsBoost ? "Crowd / FPS Boost: ON (click to disable)" : "Crowd / FPS Boost: OFF (click to enable)"), () => {
		window.spkmodSetCrowdFpsBoost?.(!window.spkmodCrowdFpsBoost);
	});
	qbFpsBtn.id = "spkmod-qb-fps-btn";
	if (window.spkmodCrowdFpsBoost) {
		qbFpsBtn.style.background = "#854d0e";
		qbFpsBtn.style.borderColor = "#fde047";
	}
	qbBody.appendChild(tagSec(qbFpsBtn, "util"));
	let qbBallActive = false;
	qbBody.appendChild(tagSec(regQbTip(mkQbBtn("⚽", "Toggle Soccer Ball", () => {
		qbBallActive = !qbBallActive;
		if (qbBallActive) window.spkmodSpawnToyBall?.();
		else window.spkmodRemoveToyBall?.();
	}), "socialQbBall", "Toggle Soccer Ball"), "util"));
	qbBody.appendChild(tagSec(regQbTip(mkQbBtn("📻", "Radio / Music Player", () => window.toggleMusicPlayer?.()), "socialQbRadio", "Radio / Music Player"), "util"));
	qbBody.appendChild(tagSec(regQbTip(mkQbBtn("🏕️", "3D Props", () => window.spkmodTogglePropsModal?.()), "socialQbProps", "3D Props"), "util"));
	qbBody.appendChild(tagSec(regQbTip(mkQbBtn("🎲", "Open Social Hub", () => toggleModal()), "socialQbHub", "Open Social Hub"), "util"));
	applyQbLayout();
	function syncQuickBarI18n() {
		for (const [btn, key, fb] of qbTipRefs) setQbTip(btn, tSocFmt(key, fb));
		for (const [btn, key, fb] of qbFwRefs) setQbTip(btn, tSocFmt(key, fb));
		setQbTip(qbFpsBtn, tSocFmt(window.spkmodCrowdFpsBoost ? "socialQbFpsOn" : "socialQbFpsOff", window.spkmodCrowdFpsBoost ? "Crowd / FPS Boost: ON (click to disable)" : "Crowd / FPS Boost: OFF (click to enable)"));
		if (typeof syncQbCollapse === "function") syncQbCollapse();
	}

	const qbCollapseBtn = document.createElement("button");
	qbCollapseBtn.type = "button";
	qbCollapseBtn.className = "spk-qb-btn";
	qbCollapseBtn.style.cssText = "width:20px;font-size:12px;";
	function syncQbCollapse() {
		const collapsed = quickBar.classList.contains("is-collapsed");
		qbCollapseBtn.textContent = collapsed ? "›" : "‹";
		setQbTip(qbCollapseBtn, collapsed
			? tSocFmt("socialQbExpand", "Expand Social Quick Bar")
			: tSocFmt("socialQbCollapse", "Collapse Social Quick Bar"));
	};
	syncQbCollapse();
	qbCollapseBtn.onclick = (e) => {
		e.stopPropagation();
		closeQbPopover();
		quickBar.classList.toggle("is-collapsed");
		lsSet(QUICKBAR_COLLAPSE_KEY, quickBar.classList.contains("is-collapsed") ? "true" : "false");
		syncQbCollapse();
	};

	const qbCustBtn = regQbTip(mkQbBtn("⚙", "Customize Quick Bar", (b) => {
		const toggleSec = (sec) => {
			if (qbHiddenSecs.has(sec)) qbHiddenSecs.delete(sec);
			else qbHiddenSecs.add(sec);
			lsSet(QUICKBAR_HIDDEN_KEY, JSON.stringify([...qbHiddenSecs]));
			applyQbLayout();
		};
		const secMark = (sec) => qbHiddenSecs.has(sec) ? "☐ " : "☑ ";
		openQbPopover(b, "customize", [
			[qbVertical ? tSocFmt("socialQbHorizontal", "↔ Horizontal Layout") : tSocFmt("socialQbVertical", "↕ Vertical Layout"), () => {
				qbVertical = !qbVertical;
				lsSet(QUICKBAR_VERT_KEY, qbVertical ? "true" : "false");
				applyQbLayout();
			}],
			[secMark("fw") + tSocFmt("socialQbSecFw", "🎆 Fireworks"), () => toggleSec("fw")],
			[secMark("em") + tSocFmt("socialQbSecEm", "💃 Emotes"), () => toggleSec("em")],
			[secMark("soc") + tSocFmt("socialQbSecSoc", "🎭 Social Toys"), () => toggleSec("soc")],
			[secMark("util") + tSocFmt("socialQbSecUtil", "🏕️ Props & Tools"), () => toggleSec("util")]
		]);
	}), "socialQbCustomize", "Customize Quick Bar");
	qbCustBtn.style.cssText = "width:22px;font-size:11px;";

	quickBar.append(qbHandle, qbBody, qbCustBtn, qbCollapseBtn);
	document.body.appendChild(quickBar);

	// --- Smart AFK Auto-Sit (60s) ---
	const AUTO_AFK_SIT_KEY = "spkmod-auto-afk-sit";
	window.spkmodAutoAfkSitEnabled = lsGet(AUTO_AFK_SIT_KEY, "false") === "true";
	let afkLastActiveAt = Date.now();
	let afkLastPos = null;
	let afkAutoActive = false;
	let afkPrevStatus = null;
	const markAfkActive = () => {
		afkLastActiveAt = Date.now();
		if (afkAutoActive) {
			afkAutoActive = false;
			window.spkmodStopSyncedEmote?.();
			if (afkPrevStatus !== null) {
				setMyStatus(afkPrevStatus);
				afkPrevStatus = null;
			}
		}
	};
	window.addEventListener("keydown", markAfkActive, true);
	window.addEventListener("pointerdown", markAfkActive, true);
	window.spkmodSetAutoAfkSit = (on) => {
		window.spkmodAutoAfkSitEnabled = !!on;
		lsSet(AUTO_AFK_SIT_KEY, on ? "true" : "false");
		if (!on && afkAutoActive) markAfkActive();
		const chk = document.getElementById("spkmod-auto-afk-sit-chk");
		if (chk) chk.checked = !!on;
	};
	setInterval(() => {
		if (document.hidden || !window.spkmodAutoAfkSitEnabled) return;
		const gs = typeof gameState !== "undefined" ? gameState : window.gameState;
		const p = gs?.playerContainer?.position;
		if (p) {
			if (afkLastPos && Math.hypot(p.x - afkLastPos.x, p.z - afkLastPos.z) > 0.08) {
				markAfkActive();
			}
			afkLastPos = { x: p.x, z: p.z };
		}
		if (!afkAutoActive && Date.now() - afkLastActiveAt >= 60000) {
			afkAutoActive = true;
			afkPrevStatus = myStatus;
			setMyStatus("afk");
			window.spkmodPlaySyncedEmote?.("sit");
		}
	}, 2000);

	// --- Quick Command Palette (Alt+K) ---
	const cmdOverlay = document.createElement("div");
	cmdOverlay.id = "spkmod-cmd-palette";
	cmdOverlay.style.cssText = "display:none;position:fixed;inset:0;z-index:2147483644;background:rgba(0,0,0,0.45);align-items:flex-start;justify-content:center;padding-top:14vh;";
	const cmdBox = document.createElement("div");
	cmdBox.style.cssText = "width:min(480px,92vw);max-height:66vh;display:flex;flex-direction:column;background:rgba(15,23,42,0.97);border:2px solid #f472b6;border-radius:14px;padding:10px;box-shadow:0 18px 48px rgba(0,0,0,0.8);color:#f8fafc;gap:6px;";
	const cmdInput = document.createElement("input");
	cmdInput.type = "search";
	cmdInput.placeholder = tSocFmt("cmdPalettePlaceholder", "⌘ Type an emote, firework, panel, preset, or action...");
	cmdInput.style.cssText = "width:100%;box-sizing:border-box;background:#0f172a;border:1px solid #475569;border-radius:8px;color:#fff;padding:8px 10px;font-size:13px;outline:none;";
	const cmdList = document.createElement("div");
	cmdList.style.cssText = "flex:1;min-height:80px;max-height:360px;overflow-y:auto;display:flex;flex-direction:column;gap:3px;";
	const cmdHint = document.createElement("div");
	cmdHint.style.cssText = "font-size:10px;color:#94a3b8;text-align:right;";
	cmdHint.textContent = tSocFmt("cmdPaletteHint", "↑↓ Navigate · Enter Run · Esc Close");
	cmdBox.append(cmdInput, cmdList, cmdHint);
	cmdBox.addEventListener("wheel", (e) => e.stopPropagation(), { passive: true });
	cmdList.addEventListener("wheel", (e) => e.stopPropagation(), { passive: true });
	cmdOverlay.appendChild(cmdBox);
	document.body.appendChild(cmdOverlay);

	let cmdItems = [];
	let cmdSelIdx = 0;
	const gatherCmdItems = () => {
		const out = [];
		const add = (label, cat, run) => out.push({ label, cat, run });
		// Panels
		add("🎲 " + tSoc("socialTitle"), "Panel", () => toggleModal(true));
		add("🎡 " + tSoc("socialEmoteWheel"), "Panel", () => toggleWheel(true));
		add("🔎 " + tSoc("socialChatTitle"), "Panel", () => toggleChatHistory(true));
		add("🎹 " + (tCustom?.("jamTitle", "Music Jam") || "Music Jam"), "Panel", () => window.spkmodToggleMusicJamModal?.());
		add("🎼 " + (tCustom?.("jamRhythm", "Rhythm Mode") || "Rhythm Mode"), "Panel", () => window.spkmodToggleRhythmModal?.());
		add("🏕️ " + (tCustom?.("profPropsTitle", "Props") || "Props"), "Panel", () => window.spkmodTogglePropsModal?.());
		add("📸 " + (tCustom?.("photoTitle", "Photo Mode") || "Photo Mode"), "Panel", () => window.spkmodTogglePhotoWeatherModal?.());
		add("✨ " + (tCustom?.("auraBrowserTitle", "Auras") || "Auras"), "Panel", () => window.spkmodToggleAurasModal?.());
		add("⌨️ " + tSocFmt("keybindsTitle", "Hotkeys & Conflicts"), "Panel", () => window.spkmodOpenKeybindsViewer?.());
		// Utilities
		add("🚀 " + tSocFmt("crowdFpsBoostLabel", "Crowd / FPS Boost"), "Util", () => window.spkmodSetCrowdFpsBoost?.(!window.spkmodCrowdFpsBoost));
		add("🔒 " + tSocFmt("uiLockLabel", "Lock Draggable Windows"), "Util", () => window.spkmodSetUiLocked?.(!window.spkmodUiLocked));
		add(tSocFmt("uiResetPosBtn", "🔄 Reset Positions"), "Util", () => window.spkmodResetAllWindowPositions?.());
		add("🎲 " + tSocFmt("socialWardrobeRandomTip", "Surprise Me Outfit"), "Util", randomizeOutfit);
		add(tSocFmt("settingsExportBtn", "📤 Export Settings"), "Util", () => window.spkmodExportSettingsJson?.());
		// Emotes
		for (const em of (window.spkmodSyncedEmotesList || [])) {
			const lbl = window.spkmodGetSyncedEmoteLabel?.(em.id) || em.label;
			add(`${em.icon} ${lbl}`, "Emote", () => window.spkmodPlaySyncedEmote?.(em.id));
		}
		// Fireworks
		for (const [fk, icon, tip] of FW_VARIETY_BTNS) {
			add(`${icon} ${tip}`, "Firework", () => launchSocialFirework(fk));
		}
		// Combos
		for (const cb of loadCombos()) {
			add(comboDisplayName(cb), "Combo", () => runCombo(cb));
		}
		// Wardrobe Loadouts
		for (const nm of Object.keys(loadOutfits())) {
			add(`👗 ${nm}`, "Loadout", () => { outfitSel.value = nm; applyOutfitBtn.click(); });
		}
		return out;
	};
	const renderCmdList = () => {
		const q = cmdInput.value.trim().toLowerCase();
		cmdItems = gatherCmdItems().filter(it => !q || it.label.toLowerCase().includes(q) || it.cat.toLowerCase().includes(q));
		if (cmdSelIdx >= cmdItems.length) cmdSelIdx = Math.max(0, cmdItems.length - 1);
		cmdList.innerHTML = "";
		if (!cmdItems.length) {
			const emp = document.createElement("div");
			emp.style.cssText = "padding:18px;text-align:center;color:#94a3b8;font-size:12px;";
			emp.textContent = tSocFmt("cmdPaletteEmpty", "No matching commands");
			cmdList.appendChild(emp);
			return;
		}
		cmdItems.slice(0, 40).forEach((it, idx) => {
			const row = document.createElement("button");
			row.type = "button";
			const sel = idx === cmdSelIdx;
			row.style.cssText = `display:flex;justify-content:space-between;align-items:center;width:100%;text-align:left;padding:6px 10px;border-radius:7px;border:1px solid ${sel ? "#f472b6" : "transparent"};background:${sel ? "rgba(157,23,77,0.45)" : "rgba(30,41,59,0.55)"};color:#f8fafc;font-size:12px;cursor:pointer;`;
			const lblSpan = document.createElement("span");
			lblSpan.textContent = it.label;
			const catSpan = document.createElement("span");
			catSpan.style.cssText = "font-size:10px;color:#94a3b8;";
			catSpan.textContent = it.cat;
			row.append(lblSpan, catSpan);
			row.onmouseenter = () => { cmdSelIdx = idx; renderCmdList(); };
			row.onclick = () => { toggleCmdPalette(false); it.run(); };
			cmdList.appendChild(row);
		});
	};
	const toggleCmdPalette = (force) => {
		const show = typeof force === "boolean" ? force : cmdOverlay.style.display === "none";
		cmdOverlay.style.display = show ? "flex" : "none";
		if (show) {
			cmdInput.value = "";
			cmdSelIdx = 0;
			renderCmdList();
			setTimeout(() => cmdInput.focus(), 20);
		}
	};
	cmdOverlay.onclick = (e) => { if (e.target === cmdOverlay) toggleCmdPalette(false); };
	cmdInput.oninput = () => { cmdSelIdx = 0; renderCmdList(); };
	cmdInput.onkeydown = (e) => {
		e.stopPropagation();
		if (e.key === "Escape") { e.preventDefault(); toggleCmdPalette(false); }
		else if (e.key === "ArrowDown") { e.preventDefault(); cmdSelIdx = Math.min(Math.max(0, cmdItems.length - 1), cmdSelIdx + 1); renderCmdList(); }
		else if (e.key === "ArrowUp") { e.preventDefault(); cmdSelIdx = Math.max(0, cmdSelIdx - 1); renderCmdList(); }
		else if (e.key === "Enter" && cmdItems[cmdSelIdx]) { e.preventDefault(); const fn = cmdItems[cmdSelIdx].run; toggleCmdPalette(false); fn(); }
	};
	window.addEventListener("keydown", (e) => {
		if (e.altKey && (e.code === "KeyK" || (e.key || "").toLowerCase() === "k") && !e.repeat) {
			const tag = (e.target && e.target.tagName) ? e.target.tagName.toLowerCase() : "";
			if (tag === "input" || tag === "textarea" || tag === "select" || e.target?.isContentEditable) return;
			e.preventDefault(); e.stopImmediatePropagation();
			toggleCmdPalette();
		}
	}, true);
	window.spkmodToggleCmdPalette = toggleCmdPalette;

	window.spkmodSetSocialQuickBarEnabled = (enabled) => {
		const on = !!enabled;
		window.spkmodSocialQuickBarEnabled = on;
		lsSet(QUICKBAR_ON_KEY, on ? "true" : "false");
		quickBar.style.display = on ? "flex" : "none";
		if (!on) closeQbPopover();
		if (typeof lunPanelElements !== "undefined" && lunPanelElements.socialQuickBarToggleInput) {
			lunPanelElements.socialQuickBarToggleInput.checked = on;
		}
	};
	window.spkmodToggleSocialQuickBar = () => window.spkmodSetSocialQuickBarEnabled(!window.spkmodSocialQuickBarEnabled);

	window.spkmodToggleSocialHubModal = toggleModal;
	window.spkmodToggleEmoteWheel = toggleWheel;
	window.spkmodToggleChatHistory = toggleChatHistory;
	window.spkmodToggleEventsModal = toggleEventsModal;
	const broadcastStageFx = (fx, extra = null) => { if (fx) broadcastSocial("stagefx", fx, extra); };
	const broadcastVillageFx = (fx, extra = null) => { if (fx) broadcastSocial("villagefx", fx, extra); };
	return { toggleModal, toggleWheel, toggleChatHistory, toggleEventsModal, pushEvent, playMinigame, spawnFireworkBurst, setMyStatus, broadcastConcertPlaying, broadcastGlasAnnouncement, broadcastGlasStageClear, broadcastStageFx, broadcastVillageFx, broadcastLightstickWave, broadcastWishEvent, broadcastOmikujiEvent, broadcastEasterEggEvent, getAdminSecret: getAdminSecretForSocial, clearAdminSecretCache };
})();
window.spkmodSocialHub = spkmodSocialHub;
