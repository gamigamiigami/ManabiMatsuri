// ========================================================================
// 雪の降る放課後、残された鍵 — motif.js
// 画面に出る絵は、写真を貼らずにここで SVG として組み立てる。
// 色は currentColor で受け取るので、置く側の CSS で色が決まる。
// ========================================================================

const TITLE_FONT = "'Shippori Mincho B1','Hiragino Mincho ProN','Yu Mincho',serif";

// 同じ id の <defs> が一枚の頁に並ぶと、後から描いた絵が先頭の定義を
// 参照してしまう。鍵は何本も並べるので、呼ぶたびに番号を振っておく。
let uid = 0;

/* ------------------------------------------------------------------ 鍵
   横向きの古い鍵。左に刻印を入れる円い頭、右に歯。
   bits は歯の高さ（1〜3）の三つ組。大謎で鍵穴と照合する形でもある。 */
export function keySvg(bits = [2, 2, 2], kana = "", opts = {}) {
  const { showKana = true } = opts;
  const gid = `kg${++uid}`;
  const teeth = bits
    .map((h, i) => {
      const hh = 5 + (h - 1) * 5.5;           // 1→5, 2→10.5, 3→16
      return `<rect x="${104 + i * 11}" y="26" width="6.4" height="${hh}" rx="1.6"/>`;
    })
    .join("");
  const w = Math.max(152, 104 + bits.length * 11 + 8);
  return `
<svg viewBox="0 0 ${w} 50" role="img" aria-hidden="true">
  <defs>
    <linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="currentColor" stop-opacity="1"/>
      <stop offset="1" stop-color="currentColor" stop-opacity=".72"/>
    </linearGradient>
  </defs>
  <g fill="url(#${gid})">
    <circle cx="26" cy="23" r="16"/>
    <rect x="38" y="19.6" width="${w - 54}" height="7" rx="2.6"/>
    <rect x="96" y="13" width="4.6" height="20" rx="1.7"/>
    ${teeth}
    <circle cx="26" cy="4.4" r="2.6"/>
    <circle cx="26" cy="41.6" r="2.6"/>
  </g>
  <circle cx="26" cy="23" r="16" fill="none" stroke="#fff" stroke-opacity=".28" stroke-width=".9"/>
  <circle cx="26" cy="23" r="11.4" fill="#16120a" fill-opacity=".34"/>
  ${showKana && kana
    ? `<text x="26" y="23.8" text-anchor="middle" dominant-baseline="middle"
             font-family="${TITLE_FONT}" font-size="15" fill="#100b04" fill-opacity=".85">${kana}</text>`
    : ""}
</svg>`;
}

/* --------------------------------------------------------------- 鍵穴
   箱の前板に彫られた歯型。ここは鍵の「差し込む側」をそのまま写す。

   ■ 直したこと
   　以前は円い頭と長い軸まで描いていたので、鍵穴なのに鍵の絵に見え、
   　しかも鍵の側にだけ襟（軸をまたぐ背の高い棒）があったため、
   　「鍵は棒が四本、鍵穴は三本」に見えていた。見くらべる遊びなのに
   　見くらべる二つの形が違う、という矛盾になっていた。
   　いまは襟と歯だけを、鍵と同じ寸法・同じ間隔で彫ってある。 */
export function keyholeSvg(bits = [2, 2, 2]) {
  const teeth = bits
    .map((h, i) => {
      const hh = 5 + (h - 1) * 5.5;        // keySvg の歯とまったく同じ高さ
      return `<rect x="${14 + i * 11}" y="20" width="6.4" height="${hh}" rx="1.6"/>`;
    })
    .join("");
  // 歯の本数に合わせて枠を広げる。三つ以外にしても外へはみ出さない。
  const w = 14 + bits.length * 11 + 4;
  return `
<svg viewBox="0 0 ${w} 42" role="img" aria-hidden="true">
  <g fill="currentColor">
    <rect x="0" y="13.4" width="${w - 6}" height="7" rx="2.4"/>
    <rect x="6" y="6.8" width="4.6" height="20" rx="1.7"/>
    ${teeth}
  </g>
</svg>`;
}

/* --------------------------------------------------------------- 錠前
   一覧の右端に置く小さな印。開くと蔓が持ち上がる。 */
export function lockSvg(open = false) {
  return `
<svg viewBox="0 0 40 48" role="img" aria-hidden="true">
  <path d="${open ? "M11 22V14a9 9 0 0 1 17.4-3.2" : "M11 22v-8a9 9 0 0 1 18 0v8"}"
        fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round"/>
  <rect x="6" y="21" width="28" height="21" rx="3" fill="currentColor"/>
  <circle cx="20" cy="29.5" r="3.2" fill="#0b1016" fill-opacity=".62"/>
  <rect x="18.6" y="31" width="2.8" height="6" rx="1.4" fill="#0b1016" fill-opacity=".62"/>
</svg>`;
}

/* ----------------------------------------------------------------- 箱
   机の上の箱。窓は右上にあるので、光は右上から当たり、影は左下へ落ちる。
   開いた錠前の数だけ鍵穴に灯がともり、全部そろうと蓋が浮く。

   lidOpen を渡さなければ「全部そろったら開く」。大謎の画面では、
   言葉をかけるまで閉じたままにしたいので false を明示して使う。 */
export function boxSvg(open = 0, total = 5, opts = {}) {
  // open には本数（数）でも、どの穴が点くかの並び（真偽の配列）でも渡せる。
  // 並びで渡すのは、二番と三番を解いた人の箱が「左から二つ」点いて
  // しまわないようにするため。並べ替えが本番の謎なので、
  // ここで位置の嘘をつくと、並びに意味があるのか分からなくなる。
  const lits = Array.isArray(open)
    ? Array.from({ length: total }, (_, i) => !!open[i])
    : Array.from({ length: total }, (_, i) => i < open);
  const openCount = lits.filter(Boolean).length;
  const { lidOpen = openCount >= total } = opts;
  const holes = Array.from({ length: total }, (_, i) => {
    const lit = lits[i];
    const span = Math.min(34, 150 / Math.max(total - 1, 1));
    const x = 130 + (i - (total - 1) / 2) * span;
    return `
      <g transform="translate(${x} 130)">
        ${lit ? '<circle cx="0" cy="0" r="13" fill="#f0b273" fill-opacity=".22"/>' : ""}
        <circle cx="0" cy="-1" r="5.6" fill="#130d06"/>
        <path d="M-1.8 2 L1.8 2 L1 7.2 L-1 7.2 Z" fill="#130d06"/>
        <circle cx="0" cy="-1" r="6.4" fill="none" stroke="${lit ? "#e7c98a" : "#6a563f"}" stroke-width="1.2"/>
        <path d="M-2 2.4 L2 2.4 L1.2 7.6 L-1.2 7.6 Z" fill="none" stroke="${lit ? "#e7c98a" : "#6a563f"}" stroke-width="1.2"/>
      </g>`;
  }).join("");

  return `
<svg viewBox="0 0 260 200" role="img" aria-hidden="true">
  <defs>
    <linearGradient id="bx-wood" x1="0" y1="0" x2=".35" y2="1">
      <stop offset="0" stop-color="#7b5c3d"/><stop offset=".5" stop-color="#5a412a"/><stop offset="1" stop-color="#2e2115"/>
    </linearGradient>
    <linearGradient id="bx-lid" x1="0" y1="0" x2=".2" y2="1">
      <stop offset="0" stop-color="#8f6c47"/><stop offset="1" stop-color="#553d27"/>
    </linearGradient>
    <linearGradient id="bx-rib" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#5d1728"/><stop offset=".38" stop-color="#8e2436"/>
      <stop offset=".62" stop-color="#a8354c"/><stop offset="1" stop-color="#6b1b2e"/>
    </linearGradient>
    <linearGradient id="bx-rim" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#ffd9a0" stop-opacity=".55"/><stop offset="1" stop-color="#ffd9a0" stop-opacity="0"/>
    </linearGradient>
    <radialGradient id="bx-shadow" cx=".5" cy=".5" r=".5">
      <stop offset="0" stop-color="#000" stop-opacity=".55"/><stop offset="1" stop-color="#000" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="bx-spill" cx=".5" cy=".5" r=".5">
      <stop offset="0" stop-color="#ffd9a0" stop-opacity=".85"/><stop offset="1" stop-color="#ffd9a0" stop-opacity="0"/>
    </radialGradient>
  </defs>

  <!-- 机に落ちる影 -->
  <ellipse cx="126" cy="176" rx="110" ry="16" fill="url(#bx-shadow)"/>

  ${lidOpen ? '<ellipse cx="130" cy="86" rx="112" ry="30" fill="url(#bx-spill)"/>' : ""}

  <!-- 本体 -->
  <g>
    <rect x="42" y="86" width="176" height="80" rx="3" fill="url(#bx-wood)"/>
    <g stroke="#241a10" stroke-opacity=".3" stroke-width="1">
      <line x1="42" y1="104" x2="218" y2="104"/>
      <line x1="42" y1="146" x2="218" y2="146"/>
    </g>
    <!-- 窓からの当たり（右上） -->
    <rect x="42" y="86" width="176" height="10" fill="url(#bx-rim)"/>
    ${lidOpen ? '<rect x="44" y="86" width="172" height="3" fill="#ffd9a0" fill-opacity=".8"/>' : ""}
    <rect x="42" y="86" width="176" height="80" rx="3" fill="none" stroke="#1d150d" stroke-opacity=".8"/>
    ${holes}
  </g>

  <!-- 蓋。開くときは左へ少し滑らせて傾ける。
       縦のリボンも蓋ごと持ち上がるので、前板の鍵穴は隠れない。 -->
  <g transform="${lidOpen ? "translate(-9 -13) rotate(-5 130 76)" : ""}">
    <rect x="120" y="52" width="20" height="42" fill="url(#bx-rib)"/>
    <rect x="34" y="62" width="192" height="28" rx="3" fill="url(#bx-lid)"/>
    <rect x="34" y="62" width="192" height="6" fill="url(#bx-rim)"/>
    <rect x="34" y="62" width="192" height="28" rx="3" fill="none" stroke="#1d150d" stroke-opacity=".8"/>
    <!-- 蓋にかかる横のリボン -->
    <rect x="34" y="69" width="192" height="13" fill="url(#bx-rib)"/>
    <line x1="34" y1="82" x2="226" y2="82" stroke="#3d0f1c" stroke-opacity=".6" stroke-width="1.4"/>
    <!-- 結び目と輪 -->
    <g transform="translate(130 62)">
      <path d="M-3 0 C-26-16 -46-7 -39 6 C-33 17 -10 13 -3 1 Z" fill="url(#bx-rib)" stroke="#4a1322" stroke-opacity=".5"/>
      <path d="M3 0 C 26-16 46-7 39 6 C 33 17 10 13 3 1 Z" fill="url(#bx-rib)" stroke="#4a1322" stroke-opacity=".5"/>
      <path d="M-6 6 C-12 20 -18 26 -22 30" stroke="#8e2436" stroke-width="5" fill="none" stroke-linecap="round"/>
      <path d="M6 6 C 12 20 18 26 22 30" stroke="#8e2436" stroke-width="5" fill="none" stroke-linecap="round"/>
      <ellipse cx="0" cy="3" rx="7.5" ry="6.5" fill="#a8354c" stroke="#4a1322" stroke-opacity=".5"/>
    </g>
  </g>

</svg>`;
}

/* ------------------------------------------------------------- 雪の結晶
   題字の飾りと、降る雪の粒以外の「置き結晶」に使う。
   arms は枝の本数。seed を変えると枝ぶりが少し変わる。 */
export function flakeSvg(seed = 0) {
  const arms = [];
  for (let i = 0; i < 6; i++) {
    const rot = i * 60;
    const b1 = 26 + (seed % 3) * 3;
    const b2 = 44 + ((seed + 1) % 3) * 3;
    arms.push(`
      <g transform="rotate(${rot})">
        <line x1="0" y1="0" x2="0" y2="-62"/>
        <line x1="0" y1="-${b1}" x2="-13" y2="-${b1 + 13}"/>
        <line x1="0" y1="-${b1}" x2="13" y2="-${b1 + 13}"/>
        <line x1="0" y1="-${b2}" x2="-9" y2="-${b2 + 9}"/>
        <line x1="0" y1="-${b2}" x2="9" y2="-${b2 + 9}"/>
        <circle cx="0" cy="-62" r="2.4" fill="currentColor" stroke="none"/>
      </g>`);
  }
  return `
<svg viewBox="-72 -72 144 144" role="img" aria-hidden="true">
  <g stroke="currentColor" stroke-width="3.4" stroke-linecap="round" fill="none">
    ${arms.join("")}
    <circle cx="0" cy="0" r="6" stroke-width="3"/>
  </g>
</svg>`;
}

/* --------------------------------------------------------------- 唐草
   題字の下に敷く一本線。左右対称の渦を、中央から伸ばす。 */
export function flourishSvg() {
  const half = `
    <path d="M120 12
             C 103 3, 78 2, 60 9
             C 47 14, 40 22, 30 20
             C 20 18, 19 8, 28 6.4
             C 35 5.2, 38 11, 33.5 13.6" />
    <circle cx="120" cy="12" r="1.8" fill="currentColor" stroke="none"/>`;
  return `
<svg viewBox="0 0 240 26" role="img" aria-hidden="true">
  <g stroke="currentColor" stroke-width="1.25" fill="none" stroke-linecap="round">
    ${half}
    <g transform="translate(240 0) scale(-1 1)">${half}</g>
  </g>
</svg>`;
}

/* ------------------------------------------------------------- 封蝋
   手紙の肩に落とす蝋の印。中に雪の結晶。 */
export function sealSvg() {
  return `
<svg viewBox="0 0 60 60" role="img" aria-hidden="true">
  <path d="M30 2 C36 2 38 8 44 9 C50 10 54 7 56 12 C58 17 54 21 55 27
           C56 33 60 36 57 41 C54 46 48 45 44 49 C40 53 40 58 34 58
           C28 58 26 54 20 53 C14 52 9 55 6 50 C3 45 7 41 6 35
           C5 29 1 26 4 21 C7 16 13 17 17 13 C21 9 24 2 30 2 Z"
        fill="currentColor" opacity=".92"/>
  <g stroke="#2a0d16" stroke-opacity=".55" stroke-width="2" stroke-linecap="round" fill="none"
     transform="translate(30 30) scale(.28)">
    ${Array.from({ length: 6 }, (_, i) => `
      <g transform="rotate(${i * 60})">
        <line x1="0" y1="0" x2="0" y2="-58"/>
        <line x1="0" y1="-28" x2="-12" y2="-40"/>
        <line x1="0" y1="-28" x2="12" y2="-40"/>
      </g>`).join("")}
  </g>
</svg>`;
}

/* ------------------------------------------------- 表紙の区切りに置く鍵
   横に寝かせた細い鍵。罫線のあいだに挟む。 */
export function keyRuleSvg() {
  return `
<svg viewBox="0 0 120 26" role="img" aria-hidden="true">
  <g fill="currentColor">
    <circle cx="15" cy="13" r="9"/>
    <rect x="22" y="10.6" width="84" height="4.8" rx="2"/>
    <rect x="86" y="15" width="4.6" height="8" rx="1.6"/>
    <rect x="96" y="15" width="4.6" height="12" rx="1.6"/>
  </g>
  <circle cx="15" cy="13" r="4.4" fill="#0b1016" fill-opacity=".7"/>
</svg>`;
}
