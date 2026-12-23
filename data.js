// Kotoba Tower — game data
// detective: prompt = meaning, answer = expression, pool = all expressions
// bridge:    prompt = two concepts, answer = bridging word, pool = bridge words
// onomatopoeia: prompt = scene, answer = mimetic word, pool = all answers
(function (root) {
  root.GAME_DATA = {
    detective: [
      { text: "猿も木から落ちる", reading: "さるもきからおちる", meaning: "得意なことでも失敗することがある", category: "ことわざ", tags: ["失敗", "油断", "名人", "過ち"] },
      { text: "石の上にも三年", reading: "いしのうえにもさんねん", meaning: "辛抱強く続ければいつか成果が出る", category: "ことわざ", tags: ["忍耐", "継続", "努力", "我慢"] },
      { text: "七転び八起き", reading: "ななころびやおき", meaning: "何度失敗しても立ち上がる不屈の精神", category: "ことわざ", tags: ["復活", "根性", "失敗", "再起"] },
      { text: "花より団子", reading: "はなよりだんご", meaning: "見た目より実利を取ること", category: "ことわざ", tags: ["実利", "食べ物", "現実", "欲"] },
      { text: "井の中の蛙", reading: "いのなかのかわず", meaning: "狭い世界しか知らず視野が狭いこと", category: "ことわざ", tags: ["狭い", "無知", "世界", "視野"] },
      { text: "一石二鳥", reading: "いっせきにちょう", meaning: "一つの行動で二つの利益を得ること", category: "四字熟語", tags: ["効率", "利益", "同時", "得"] },
      { text: "一期一会", reading: "いちごいちえ", meaning: "一生に一度の出会いを大切にすること", category: "四字熟語", tags: ["出会い", "大切", "一度", "縁"] },
      { text: "温故知新", reading: "おんこちしん", meaning: "昔のことを学んで新しい知識を得ること", category: "四字熟語", tags: ["歴史", "学習", "新しい", "知識"] },
      { text: "自業自得", reading: "じごうじとく", meaning: "自分の行いの結果を自分で受けること", category: "四字熟語", tags: ["責任", "結果", "報い", "自分"] },
      { text: "千載一遇", reading: "せんざいいちぐう", meaning: "めったにない絶好の機会", category: "四字熟語", tags: ["機会", "チャンス", "珍しい", "好機"] },
      { text: "雨降って地固まる", reading: "あめふってじかたまる", meaning: "争いの後はかえって関係が良くなること", category: "ことわざ", tags: ["喧嘩", "仲直り", "関係", "雨"] },
      { text: "猫に小判", reading: "ねこにこばん", meaning: "価値の分からない者に貴重な物を与えても無駄なこと", category: "ことわざ", tags: ["無駄", "価値", "猫", "お金"] },
      { text: "急がば回れ", reading: "いそがばまわれ", meaning: "急ぐときほど安全な方法を選ぶべきこと", category: "ことわざ", tags: ["安全", "遠回り", "慎重", "急ぐ"] },
      { text: "灯台下暗し", reading: "とうだいもとくらし", meaning: "身近なことはかえって気づきにくいこと", category: "ことわざ", tags: ["近く", "気づかない", "盲点", "身近"] },
      { text: "起死回生", reading: "きしかいせい", meaning: "絶望的な状況から一気に立ち直ること", category: "四字熟語", tags: ["逆転", "復活", "絶望", "挽回"] },
      { text: "以心伝心", reading: "いしんでんしん", meaning: "言葉にしなくても心が通じ合うこと", category: "四字熟語", tags: ["心", "通じる", "言葉", "理解"] },
      { text: "五里霧中", reading: "ごりむちゅう", meaning: "手がかりがなく方針が立たないこと", category: "四字熟語", tags: ["迷う", "霧", "分からない", "混乱"] },
      { text: "二兎を追う者は一兎をも得ず", reading: "にとをおうものはいっとをもえず", meaning: "欲張るとどちらも失敗すること", category: "ことわざ", tags: ["欲張り", "失敗", "集中", "二つ"] },
      { text: "覆水盆に返らず", reading: "ふくすいぼんにかえらず", meaning: "一度してしまったことは取り返しがつかないこと", category: "ことわざ", tags: ["後悔", "取り返し", "過去", "水"] },
      { text: "明鏡止水", reading: "めいきょうしすい", meaning: "心が澄み切って落ち着いていること", category: "四字熟語", tags: ["心", "静か", "澄む", "落ち着く"] },
      { text: "電光石火", reading: "でんこうせっか", meaning: "非常に素早いこと", category: "四字熟語", tags: ["速い", "瞬間", "雷", "素早い"] },
      { text: "焼け石に水", reading: "やけいしにみず", meaning: "わずかな助けでは効果がほとんどないこと", category: "ことわざ", tags: ["無駄", "少し", "効果", "助け"] },
      { text: "風林火山", reading: "ふうりんかざん", meaning: "状況に応じて素早く、静かに、激しく、動じずに構えること", category: "四字熟語", tags: ["戦い", "風", "山", "構え"] },
      { text: "笑う門には福来る", reading: "わらうかどにはふくきたる", meaning: "明るく笑う家には幸せがやってくること", category: "ことわざ", tags: ["笑い", "幸せ", "福", "明るい"] }
    ],
    bridge: [
      { a: "海", b: "山", hint: "自然の両極をつなぐ言葉", keywords: ["川", "島", "大地", "空", "自然", "雨"], answer: "川" },
      { a: "夢", b: "現実", hint: "眠りと目覚めの間にあるもの", keywords: ["希望", "未来", "想像", "目標", "眠り", "願い"], answer: "希望" },
      { a: "子供", b: "老人", hint: "人生の両端をつなぐ存在", keywords: ["家族", "大人", "成長", "人生", "親", "青年"], answer: "家族" },
      { a: "火", b: "水", hint: "正反対の元素の仲介者", keywords: ["蒸気", "温泉", "料理", "湯気", "煙", "地球"], answer: "温泉" },
      { a: "過去", b: "未来", hint: "時間の流れの真ん中", keywords: ["今", "現在", "今日", "時間", "瞬間", "記憶"], answer: "現在" },
      { a: "笑い", b: "涙", hint: "感情の両極", keywords: ["感動", "感情", "心", "喜び", "悲しみ"], answer: "感動" },
      { a: "都会", b: "田舎", hint: "暮らしの二つの顔", keywords: ["町", "郊外", "生活", "家", "故郷", "電車"], answer: "郊外" },
      { a: "知識", b: "知恵", hint: "知ることと活かすことの間", keywords: ["経験", "学び", "判断", "勉強", "理解", "本"], answer: "経験" },
      { a: "昼", b: "夜", hint: "一日の境目", keywords: ["夕方", "朝", "黄昏", "空", "太陽"], answer: "夕方" },
      { a: "春", b: "秋", hint: "季節の巡り", keywords: ["夏", "冬", "季節", "花", "紅葉"], answer: "夏" },
      { a: "本", b: "映画", hint: "物語を楽しむ方法", keywords: ["物語", "読書", "画面", "登場人物", "想像"], answer: "物語" },
      { a: "雨", b: "虹", hint: "空の変化", keywords: ["空", "太陽", "雲", "天気", "光"], answer: "空" }
    ],
    onomatopoeia: [
      { scene: "大粒の雨が屋根を強く打ち続けている", answer: "ざあざあ", tags: ["雨", "強い", "水", "音"] },
      { scene: "星が夜空で小さく光っている", answer: "きらきら", tags: ["星", "光", "輝く", "夜"] },
      { scene: "心臓が高鳴って緊張している", answer: "どきどき", tags: ["心臓", "緊張", "不安", "鼓動"] },
      { scene: "柔らかい布団に包まれて眠い", answer: "ふかふか", tags: ["柔らかい", "布団", "眠い", "温かい"] },
      { scene: "お腹が空いて鳴っている", answer: "ぐうぐう", tags: ["空腹", "お腹", "鳴る", "食べたい"] },
      { scene: "雪の上を歩く足音", answer: "さくさく", tags: ["雪", "歩く", "足音", "冬"] },
      { scene: "笑いをこらえきれずに笑う", answer: "くすくす", tags: ["笑い", "小さい", "こらえる", "楽しい"] },
      { scene: "風が木の葉を揺らしている", answer: "さらさら", tags: ["風", "葉", "揺れる", "音"] },
      { scene: "小雨が静かに降り続いている", answer: "しとしと", tags: ["雨", "静か", "小雨", "湿る"] },
      { scene: "雷が遠くで鳴っている", answer: "ごろごろ", tags: ["雷", "音", "空", "嵐"] },
      { scene: "子犬が嬉しそうに跳ね回っている", answer: "ぴょんぴょん", tags: ["跳ねる", "犬", "嬉しい", "元気"] },
      { scene: "熱いお茶を少しずつ飲む", answer: "ふうふう", tags: ["熱い", "お茶", "吹く", "飲む"] },
      { scene: "大きな荷物を何とか運んでいる", answer: "えっちらおっちら", tags: ["重い", "運ぶ", "荷物", "大変"] },
      { scene: "川の水が勢いよく流れている", answer: "ざぶざぶ", tags: ["川", "水", "流れる", "音"] }
    ]
  };
})(typeof window !== "undefined" ? window : globalThis);
