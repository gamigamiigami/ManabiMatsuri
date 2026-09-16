// ========================================================================
// 雪の降る放課後、残された鍵 — puzzles.js
//
// ★ 自分の謎に差し替えるときは、このファイルだけを書き換えればよい。
//   HTML も CSS も触らなくていいように作ってある。
//
// 一つの錠前（＝一問）の形：
//
//   {
//     id:      "I",              // 内部の名前。URL に出る（puzzle.html?q=I）
//     no:      "一",             // 画面に出す錠前の番号
//     title:   "ほどけたリボン",  // 錠前の題
//     lead:    "問題文",          // \n で改行できる
//     figure:  `<div>…</div>`,   // 図（HTML）。要らなければ空文字 "" にする
//     answer:  "りぼん",          // 答え（ひらがな）
//     accept:  ["リボン"],        // ほかに正解とみなす書き方（省略可）
//     length:  3,                // 答えのマスの数（answer の字数と合わせる）
//     keyKana: "り",             // 解くと手に入る鍵に刻まれる字
//     bits:    [3, 1, 2],        // 鍵の歯の形（大謎で鍵穴と合わせる。1〜3）
//     hints:   ["…", "…", "…"],  // ヒント。上から順に開く。三つでなくてもよい
//   }
//
// ■ 答え合わせについて
//   カタカナ・全角・空白・記号のゆれは js/store.js の normalize() が吸収する。
//   ソースを覗けば答えは読める作りなので、当日いきなり配るときは
//   「見ればわかる」前提で運用すること（README に逃げ道も書いてある）。
//
// ■ 鍵の歯（bits）について
//   大謎は「歯の形の合う鍵を、箱の鍵穴に挿す」遊び。
//   五本の鍵で形が重ならないようにすること（[3,1,2] と [1,3,2] は別物）。
// ========================================================================

// --- 図に使う小物 -------------------------------------------------------
// 五十音表。行（あ か さ …）と段（あ い う え お）の対応表を描く。
function gojuonTable() {
  const rows = [
    ["あ", "あ", "い", "う", "え", "お"],
    ["か", "か", "き", "く", "け", "こ"],
    ["さ", "さ", "し", "す", "せ", "そ"],
    ["た", "た", "ち", "つ", "て", "と"],
    ["な", "な", "に", "ぬ", "ね", "の"],
    ["は", "は", "ひ", "ふ", "へ", "ほ"],
    ["ま", "ま", "み", "む", "め", "も"],
    ["や", "や", "", "ゆ", "", "よ"],
    ["ら", "ら", "り", "る", "れ", "ろ"],
    ["わ", "わ", "", "を", "", "ん"],
  ];
  const head = '<tr><th></th><th>1</th><th>2</th><th>3</th><th>4</th><th>5</th></tr>';
  const body = rows
    .map((r, i) => `<tr><th>${i + 1}</th>${r.slice(1).map((c) => `<td>${c}</td>`).join("")}</tr>`)
    .join("");
  return `<table class="fig-gojuon"><tbody>${head}${body}</tbody></table>`;
}

export const PUZZLES = [
  // ---------------------------------------------------------------- 錠前一
  {
    id: "I",
    no: "一",
    title: "ロッカーの名札",
    lead:
      "窓ぎわのロッカーに、名札が三枚ならんでいた。\n" +
      "雪の積もった字には、点々（゛）がつく。\n" +
      "○のついた字を、番号の順につなげよう。",
    figure: `
      <div class="fig">
        <div class="fig-cards">
          <div class="fig-card">
            <div class="fig-card__no">i</div>
            <div class="fig-card__word"><em>り</em>んご</div>
          </div>
          <div class="fig-card">
            <div class="fig-card__no">ii</div>
            <div class="fig-card__word"><em>ほ</em>うし</div>
            <span class="fig-card__snow">❄ ほ に雪</span>
          </div>
          <div class="fig-card">
            <div class="fig-card__no">iii</div>
            <div class="fig-card__word">みか<em>ん</em></div>
          </div>
        </div>
        <p class="fig-note">○ ＝ 使う字　　❄ ＝ 雪が積もった字</p>
      </div>`,
    answer: "りぼん",
    accept: ["リボン"],
    length: 3,
    keyKana: "り",
    bits: [3, 1, 2],
    hints: [
      "雪が積もると、字は重くなる。「゛」がつくということ。",
      "一枚目は「り」、三枚目は「ん」。残るは二枚目だけ。",
      "「ほ」に雪が積もれば「ぼ」。三つ並べて読んでみる。",
    ],
  },

  // ---------------------------------------------------------------- 錠前二
  {
    id: "II",
    no: "二",
    title: "ならんだ言葉",
    lead:
      "黒板の隅に、しりとりが書き残されている。\n" +
      "一つだけ、雪に消されて読めない。\n" +
      "そこに入るのは、教室にある四文字のもの。",
    figure: `
      <div class="fig">
        <div class="fig-chain">
          <div class="fig-chain__row">
            <span class="fig-chain__word">ほうそう</span>
            <span class="fig-chain__arrow">▶</span>
            <span class="fig-chain__word is-blank">？ ？ ？ ？</span>
          </div>
          <div class="fig-chain__row">
            <span class="fig-chain__arrow">▼</span>
          </div>
          <div class="fig-chain__row">
            <span class="fig-chain__word">きょうしつ</span>
            <span class="fig-chain__arrow">▶</span>
            <span class="fig-chain__word">つくえ</span>
            <span class="fig-chain__arrow">▶</span>
            <span class="fig-chain__word">えんぴつ</span>
          </div>
        </div>
      </div>`,
    answer: "うわばき",
    accept: ["ウワバキ", "上履き", "上ばき"],
    length: 4,
    keyKana: "う",
    bits: [1, 3, 2],
    hints: [
      "前の言葉の終わりの音ではじまり、次の言葉の頭の音で終わる。",
      "「う」ではじまって、「き」で終わる四文字。",
      "くつ箱に、名前を書いて並べてあるもの。",
    ],
  },

  // ---------------------------------------------------------------- 錠前三
  {
    id: "III",
    no: "三",
    title: "校庭の雪",
    lead:
      "校庭の雪に、四つのくぼみがついていた。\n" +
      "どれも二つの数を踏んでいる。\n" +
      "左の数が行、右の数が段。",
    figure: `
      <div class="fig">
        <div class="fig-codes">
          <div class="fig-code">1-1<small>i</small></div>
          <div class="fig-code">3-2<small>ii</small></div>
          <div class="fig-code">1-1<small>iii</small></div>
          <div class="fig-code">4-5<small>iv</small></div>
        </div>
        ${gojuonTable()}
        <p class="fig-note">たての数字 ＝ 行　　よこの数字 ＝ 段</p>
      </div>`,
    answer: "あしあと",
    accept: ["アシアト", "足あと", "足跡"],
    length: 4,
    keyKana: "あ",
    bits: [2, 3, 1],
    hints: [
      "表の左はしの数字が行、いちばん上の数字が段。交わるところを読む。",
      "1-1 は、あ行の一段目。つまり「あ」。",
      "3-2 は「し」、4-5 は「と」。一つめと三つめは同じ字。",
    ],
  },

  // ---------------------------------------------------------------- 錠前四
  {
    id: "IV",
    no: "四",
    title: "黒板の部品",
    lead:
      "音楽室の黒板に、ばらばらの部品が書かれていた。\n" +
      "組み立てると、二文字の言葉になる。\n" +
      "その読みを、ひらがなで書こう。",
    figure: `
      <div class="fig">
        <div class="fig-kanji">
          <span class="fig-kanji__part">人</span><span class="fig-kanji__op">＋</span>
          <span class="fig-kanji__part">一</span><span class="fig-kanji__op">＋</span>
          <span class="fig-kanji__part">口</span><span class="fig-kanji__op">＝</span>
          <span class="fig-kanji__out">？</span>
        </div>
        <div class="fig-kanji">
          <span class="fig-kanji__part">口</span><span class="fig-kanji__op">＋</span>
          <span class="fig-kanji__part">昌</span><span class="fig-kanji__op">＝</span>
          <span class="fig-kanji__out">？</span>
        </div>
        <p class="fig-note">上の字 ＋ 下の字 で、ひとつの言葉</p>
      </div>`,
    answer: "がっしょう",
    accept: ["ガッショウ", "合唱"],
    length: 5,
    keyKana: "が",
    bits: [3, 2, 1],
    hints: [
      "上の組は三つの部品で一字、下の組は二つの部品で一字になる。",
      "上は「合」。人と一を重ねて、下に口を置く。",
      "下は「唱」。二字そろえば、音楽室でするあれ。",
    ],
  },

  // ---------------------------------------------------------------- 錠前五
  {
    id: "V",
    no: "五",
    title: "落とし物の帳面",
    lead:
      "職員室の前に、落とし物の帳面が開いたままだった。\n" +
      "拾われた時刻の早い順に、頭の音をつなげよう。",
    figure: `
      <div class="fig">
        <div class="fig-list">
          <div class="fig-list__row"><span class="fig-list__time">16:30</span><span class="fig-list__item">いろえんぴつ</span></div>
          <div class="fig-list__row"><span class="fig-list__time">15:40</span><span class="fig-list__item">とうばんひょう</span></div>
          <div class="fig-list__row"><span class="fig-list__time">16:05</span><span class="fig-list__item">けしごむ</span></div>
        </div>
        <p class="fig-note">書かれている順と、拾われた順は、同じとはかぎらない</p>
      </div>`,
    answer: "とけい",
    accept: ["トケイ", "時計"],
    length: 3,
    keyKana: "と",
    bits: [1, 2, 3],
    hints: [
      "並んでいる順ではなく、時刻の早い順に読み直す。",
      "いちばん早いのは 15:40。頭の音は「と」。",
      "つぎは 16:05 の「け」。最後は 16:30 のもの。",
    ],
  },
];

// ========================================================================
// 大謎（箱そのもの）
//
//   order … 箱の鍵穴の並び。錠前の id を、左から挿さる順に書く。
//           ここに並べた鍵の keyKana を左から読んだものが、答えになるように作る。
//           いまは 三・一・四・五・二 ＝ あ・り・が・と・う。
// ========================================================================
export const FINAL = {
  title: "五つの鍵",
  lead:
    "箱の前板に、鍵穴が五つ。\n" +
    "歯の形の合う鍵を、それぞれの穴にさす。\n" +
    "並んだ刻印が、箱にかける言葉になる。",
  order: ["III", "I", "IV", "V", "II"],
  answer: "ありがとう",
  accept: ["アリガトウ", "ありがとお", "有難う"],
  length: 5,
  hints: [
    "鍵の歯の、高い低いの並びを見くらべる。鍵穴には同じ形が彫ってある。",
    "五本とも挿さると、刻印が左から順に読める。",
    "五文字の、言いそびれていた言葉。",
  ],
};

// 便利関数（画面側から使う）
export const byId = (id) => PUZZLES.find((p) => p.id === id) || null;
export const TOTAL = PUZZLES.length;
