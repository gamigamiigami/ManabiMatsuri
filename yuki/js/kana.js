// ========================================================================
// 雪の降る放課後、残された鍵 — kana.js
// 答えを入れるところ。マス目と、行→段の二段がまへのかな盤。
//
// ■ なぜ独自の盤を出すか
//   遊ぶのは自分の端末とはかぎらない（家族の携帯、学校のタブレット）。
//   日本語の入力が入っていない、フリック入力に慣れていない、という
//   つまづきで謎が解けなくなるのは、いちばんもったいない。
//   画面の中に「あ か さ た な …」を出しておけば、それだけで入る。
//   もちろん、打ち慣れた人のために、ふつうの入力欄も隠してある。
//
// ■ 濁点・小書きの扱ひ
//   行段の組を増やさず、「直前に置いた字を変える」独立した鍵にした。
//   （が行・ぱ行・ゃゅょ を別の行として持つと、盤が倍の大きさになる）
// ========================================================================

const GYO = [
  { base: "あ", dan: ["あ", "い", "う", "え", "お"] },
  { base: "か", dan: ["か", "き", "く", "け", "こ"] },
  { base: "さ", dan: ["さ", "し", "す", "せ", "そ"] },
  { base: "た", dan: ["た", "ち", "つ", "て", "と"] },
  { base: "な", dan: ["な", "に", "ぬ", "ね", "の"] },
  { base: "は", dan: ["は", "ひ", "ふ", "へ", "ほ"] },
  { base: "ま", dan: ["ま", "み", "む", "め", "も"] },
  { base: "や", dan: ["や", "ゆ", "よ"] },
  { base: "ら", dan: ["ら", "り", "る", "れ", "ろ"] },
  { base: "わ", dan: ["わ", "を", "ん"] },
];

const DAKU = {
  か: "が", き: "ぎ", く: "ぐ", け: "げ", こ: "ご",
  さ: "ざ", し: "じ", す: "ず", せ: "ぜ", そ: "ぞ",
  た: "だ", ち: "ぢ", つ: "づ", て: "で", と: "ど",
  は: "ば", ひ: "び", ふ: "ぶ", へ: "べ", ほ: "ぼ",
};
const HANDAKU = { は: "ぱ", ひ: "ぴ", ふ: "ぷ", へ: "ぺ", ほ: "ぽ" };
const SMALL = {
  つ: "っ", や: "ゃ", ゆ: "ゅ", よ: "ょ",
  あ: "ぁ", い: "ぃ", う: "ぅ", え: "ぇ", お: "ぉ", わ: "ゎ",
};
const flip = (m) => Object.fromEntries(Object.entries(m).map(([k, v]) => [v, k]));
const DAKU_R = flip(DAKU), HANDAKU_R = flip(HANDAKU), SMALL_R = flip(SMALL);

// 「゛」を押したときの巡り：清音 → 濁音 → 半濁音 → 清音
function cycleMark(c) {
  if (DAKU[c]) return DAKU[c];
  if (DAKU_R[c]) return HANDAKU[DAKU_R[c]] || DAKU_R[c];
  if (HANDAKU_R[c]) return HANDAKU_R[c];
  return c;
}
function cycleSmall(c) {
  if (SMALL[c]) return SMALL[c];
  if (SMALL_R[c]) return SMALL_R[c];
  return c;
}

/**
 * 答え入力一式を組み立てる。
 *
 * @param {HTMLElement} host    差し込み先
 * @param {Object}   opts
 * @param {number}   opts.length        マスの数
 * @param {string}   opts.submitLabel   決定ボタンの文字
 * @param {Function} opts.onSubmit      答えの文字列を受け取る
 * @param {HTMLElement} [opts.footHost] 決定ボタン一式を別の場所へ移したいとき
 *        （シートの足元に据えて、かな盤を繰っても隠れないようにする）
 * @param {string}   [opts.initial]  打ちかけの続きから始めるとき
 * @param {Function} [opts.onChange] 一字入るたびに、いまの文字列を渡す（預け先用）
 * @param {Function} [opts.onFull]   全部埋まっているのに押されたとき
 * @returns {{value:Function, clear:Function, shake:Function}}
 */
export function mountAnswer(host, {
  length = 4, submitLabel = "こたえる", onSubmit, footHost,
  initial = "", onChange, onFull,
} = {}) {
  const chars = new Array(length).fill("");
  [...initial].slice(0, length).forEach((c, i) => { chars[i] = c; });
  // 続きから始めるときは、まだ埋まっていない最初のマスに立つ
  let cursor = Math.min(chars.findIndex((c) => !c) === -1 ? length - 1 : chars.findIndex((c) => !c), length - 1);
  let gyoOpen = -1;   // -1 なら行の盤、0以上ならその行の段の盤

  host.innerHTML = `
    <div class="answer">
      <div class="answer__cells" role="group" aria-label="答え" aria-live="polite">
        ${chars.map((_, i) => `<button type="button" class="cell" data-cell="${i}" aria-label="${i + 1}文字目 空"></button>`).join("")}
      </div>
      <div class="pad" data-pad-wrap>
        <div class="pad__head"><span data-pad-label>行をえらぶ</span></div>
        <div class="pad__grid" data-pad></div>
      </div>
      <button type="button" class="btn btn--lamp" data-submit style="margin-top:16px" disabled>${submitLabel}</button>
      <button type="button" class="answer__switch" data-raw-toggle>キーボードで打つ</button>
      <div class="answer__raw" hidden data-raw>
        <input type="text" inputmode="text" autocomplete="off" autocapitalize="off"
               spellcheck="false" placeholder="ひらがなで入力" aria-label="答え（キーボード入力）">
        <button type="button" class="btn btn--snow" style="width:auto;padding:11px 18px" data-raw-submit>入れる</button>
      </div>
    </div>`;

  const cellsEl = host.querySelector(".answer__cells");
  const padEl = host.querySelector("[data-pad]");
  const padLabel = host.querySelector("[data-pad-label]");
  const submitEl = host.querySelector("[data-submit]");
  const rawWrap = host.querySelector("[data-raw]");
  const rawInput = rawWrap.querySelector("input");

  /* ------------------------------------------------------------ 描き直し */
  function paintCells() {
    cellsEl.querySelectorAll(".cell").forEach((c, i) => {
      c.textContent = chars[i];
      c.classList.toggle("is-here", i === cursor);
      c.classList.toggle("is-filled", !!chars[i]);
      // aria-label は中身を置き換えてしまうので、入れた字を自分で足す。
      // 置きっぱなしだと、読み上げでは永久に「1文字目」としか聞こえない。
      c.setAttribute("aria-label", chars[i] ? `${i + 1}文字目 ${chars[i]}` : `${i + 1}文字目 空`);
    });
    const full = chars.every((c) => c);
    submitEl.disabled = !full;
  }

  function key(label, cls, handler, aria) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = `pad__key ${cls || ""}`;
    b.textContent = label;
    if (aria) b.setAttribute("aria-label", aria);
    b.addEventListener("click", handler);
    return b;
  }

  function paintPad() {
    padEl.innerHTML = "";
    if (gyoOpen < 0) {
      padLabel.textContent = "行をえらぶ";
      GYO.forEach((g, i) => padEl.appendChild(
        key(g.base, "", () => { gyoOpen = i; paintPad(); }, `${g.base}行`)));
      padEl.appendChild(key("゛゜", "pad__key--mark", () => {
        const i = lastFilled();
        if (i >= 0) { chars[i] = cycleMark(chars[i]); paintCells(); }
      }, "濁点・半濁点をつける"));
      padEl.appendChild(key("小", "pad__key--util", () => {
        const i = lastFilled();
        if (i >= 0) { chars[i] = cycleSmall(chars[i]); paintCells(); }
      }, "小さい字にする"));
      padEl.appendChild(key("ー", "", () => put("ー"), "長音"));
      padEl.appendChild(key("←", "pad__key--util pad__key--back", back, "一字消す"));
    } else {
      const g = GYO[gyoOpen];
      padLabel.innerHTML = `<b>${g.base}</b>行 &nbsp;<span>の段をえらぶ</span>`;
      g.dan.forEach((c) => padEl.appendChild(key(c, "", () => { put(c); gyoOpen = -1; paintPad(); })));
      for (let i = g.dan.length; i < 4; i++) padEl.appendChild(document.createElement("span"));
      padEl.appendChild(key("もどる", "pad__key--util", () => { gyoOpen = -1; paintPad(); }));
    }
  }

  const lastFilled = () => {
    for (let i = Math.min(cursor, length - 1); i >= 0; i--) if (chars[i]) return i;
    return -1;
  };

  function put(c) {
    // 全部埋まっているのに押されたとき、黙って最後のマスを書き換えない。
    // 打ち間違いに気づけないので、断ってから直してもらう。
    if (chars.every((x) => x) && chars[cursor]) {
      shakeCells();
      if (onFull) onFull();
      return;
    }
    if (cursor >= length) cursor = length - 1;
    chars[cursor] = c;
    if (cursor < length - 1) cursor++;
    paintCells();
    if (onChange) onChange(chars.join(""));
  }

  function back() {
    if (chars[cursor]) { chars[cursor] = ""; }
    else if (cursor > 0) { cursor--; chars[cursor] = ""; }
    paintCells();
    if (onChange) onChange(chars.join(""));
  }

  /* ---------------------------------------------------------------- 結線 */
  cellsEl.addEventListener("click", (e) => {
    const b = e.target.closest("[data-cell]");
    if (!b) return;
    cursor = Number(b.dataset.cell);
    paintCells();
  });

  submitEl.addEventListener("click", () => onSubmit && onSubmit(chars.join("")));

  // 入れ方は一度に一つだけ見せる。かな盤とキーボード入力を同時に出すと、
  // どちらで打てばよいのか分からなくなる（ボタンも二つ並ぶ）。
  const cellsWrap = host.querySelector(".answer__cells");
  const padWrap = host.querySelector("[data-pad-wrap]");
  host.querySelector("[data-raw-toggle]").addEventListener("click", (e) => {
    const toRaw = rawWrap.hidden;
    rawWrap.hidden = !toRaw;
    padWrap.hidden = toRaw;
    cellsWrap.hidden = toRaw;
    submitEl.hidden = toRaw;
    e.currentTarget.textContent = toRaw ? "かな盤にもどる" : "キーボードで打つ";
    if (toRaw) rawInput.focus();
  });
  const rawGo = () => {
    const v = rawInput.value.trim();
    if (v && onSubmit) onSubmit(v);
  };
  host.querySelector("[data-raw-submit]").addEventListener("click", rawGo);
  rawInput.addEventListener("keydown", (e) => { if (e.key === "Enter") rawGo(); });

  // 決定ボタンとキーボード入力は、頼まれたら別の場所へ移す。
  // かな盤は縦に長いので、板の中では足元に固定したい。
  if (footHost) {
    footHost.appendChild(submitEl);
    footHost.appendChild(host.querySelector("[data-raw-toggle]"));
    footHost.appendChild(rawWrap);
  }

  paintCells();
  paintPad();

  function shakeCells() {
    cellsEl.classList.remove("shake");
    void cellsEl.offsetWidth;            // 再生し直すために一度読む
    cellsEl.classList.add("shake");
  }

  return {
    value: () => chars.join(""),
    clear() {
      chars.fill(""); cursor = 0; rawInput.value = ""; paintCells();
      if (onChange) onChange("");
    },
    shake: shakeCells,
  };
}
