// ========================================================================
// 雪の降る放課後、残された鍵 — modal.js
// 下から立ち上がる一枚の板（シート）。
//
// ■ なぜ要るのか
//   一つの画面にボタンと説明を全部並べると、遊ぶ人は「どれを先に
//   見ればいいのか」をまず考えることになる。謎を考える前に、画面を
//   読む仕事が増えてしまう。
//   だから、その場で要るものだけを地の画面に置き、あとは「呼ばれたら
//   出てくる」側へ移した。開く順は、こちらが決める。
//
// ■ 決まりごと
//   ・開く前に触っていた場所へ、閉じたあと必ず戻す（焦点）。
//   ・Esc と、板の外を触ることで閉じられる。閉じられない板は作らない。
//   ・開いている間、後ろの画面は動かさない（背後が流れると位置を見失う）。
// ========================================================================

let openSheet = null;   // 同時に開けるのは一枚だけ

// 題名や文面には、謎データ（puzzles.js）から来た文字が入ることがある。
// & や < を含む題を付けた人の画面が壊れないよう、必ず通しておく。
const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

/**
 * @param {Object} o
 * @param {string} o.title      板の肩に出す短い題
 * @param {Node|string} o.body  中身
 * @param {Node|string} [o.foot] 下に据えるボタンなど
 * @param {Function} [o.onClose] 閉じたあとに呼ぶ
 * @returns {{close:Function, el:HTMLElement, body:HTMLElement, setFoot:Function}}
 */
export function sheet({ title = "", body = "", foot = null, onClose } = {}) {
  if (openSheet) openSheet.close({ silent: true });

  const opener = document.activeElement;
  const veil = document.createElement("div");
  veil.className = "sheet-veil";
  veil.innerHTML = `
    <div class="sheet" role="dialog" aria-modal="true" tabindex="-1" aria-label="${title.replace(/"/g, "")}">
      <div class="sheet__grip" aria-hidden="true"></div>
      <div class="sheet__head">
        <div class="sheet__title label">${esc(title)}</div>
        <button type="button" class="sheet__close" aria-label="閉じる">
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor"
               stroke-width="1.6" stroke-linecap="round"><line x1="5" y1="5" x2="19" y2="19"/><line x1="19" y1="5" x2="5" y2="19"/></svg>
        </button>
      </div>
      <div class="sheet__body"></div>
      <div class="sheet__foot" hidden></div>
    </div>`;

  const el = veil.querySelector(".sheet");
  const bodyEl = veil.querySelector(".sheet__body");
  const footEl = veil.querySelector(".sheet__foot");

  const put = (host, content) => {
    if (content == null) return;
    if (typeof content === "string") host.innerHTML = content;
    else { host.innerHTML = ""; host.appendChild(content); }
  };
  put(bodyEl, body);
  const setFoot = (content) => {
    put(footEl, content);
    footEl.hidden = !content;
  };
  setFoot(foot);

  // 後ろの画面を止める。閉じたら元の位置へ戻す。
  const scrollY = window.scrollY;
  const prevOverflow = document.body.style.overflow;
  document.body.style.overflow = "hidden";
  // 背後は触れない・読み上げない状態にする。Tab の閉じ込めだけに頼ると、
  // 焦点が外れた瞬間（中身を描き直したときなど）に裏側へ抜けてしまう。
  const behind = [...document.body.children].filter((n) => n !== veil && n.tagName !== "SCRIPT");
  behind.forEach((n) => { n.inert = true; n.setAttribute("aria-hidden", "true"); });

  function close({ silent = false } = {}) {
    if (openSheet !== handle) return;
    openSheet = null;
    veil.classList.remove("is-on");
    document.removeEventListener("keydown", onKey, true);
    document.body.style.overflow = prevOverflow;
    behind.forEach((n) => { n.inert = false; n.removeAttribute("aria-hidden"); });
    window.scrollTo(0, scrollY);
    setTimeout(() => veil.remove(), 300);
    if (opener && opener.focus) opener.focus({ preventScroll: true });
    if (!silent && onClose) onClose();
  }

  function onKey(e) {
    if (e.key === "Escape") { e.preventDefault(); close(); return; }
    if (e.key !== "Tab") return;
    // 焦点を板の中に閉じ込める。後ろのボタンへ逃げると、
    // 見えていないものを押すことになる。
    // 隠れているものを数に入れると、閉じ込めが破れる。
    // 答えの板は末尾に hidden の入力欄を抱えているので、
    // 「最後」がその見えないボタンになり、前へも後ろへも回れなくなっていた。
    const targets = [...el.querySelectorAll(
      'button:not([disabled]), a[href], input, select, textarea, [tabindex]:not([tabindex="-1"])')]
      .filter((t) => t.offsetParent !== null || t === document.activeElement);
    if (!targets.length) return;
    const first = targets[0], last = targets[targets.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }

  veil.addEventListener("click", (e) => { if (e.target === veil) close(); });
  veil.querySelector(".sheet__close").addEventListener("click", () => close());
  document.addEventListener("keydown", onKey, true);

  document.body.appendChild(veil);
  requestAnimationFrame(() => veil.classList.add("is-on"));
  // 焦点は、中身の先頭にある触れるものへ。無ければ板そのものへ置く。
  // 閉じる印に焦点を当てると、開いた瞬間に「閉じろ」と言われた画面に見える。
  //
  // 中身をあとから差し込む呼び出し（答えの板）があるので、次の描画まで待つ。
  // ここで待たないと、まだ空の body を見て毎回「無かった」ことになる。
  const settleFocus = () => {
    const firstInside = bodyEl.querySelector("button, a[href], input");
    (firstInside || el).focus({ preventScroll: true });
  };
  requestAnimationFrame(settleFocus);

  const handle = { close, el, body: bodyEl, setFoot };
  openSheet = handle;
  return handle;
}

/** 短い確かめ（消す・やり直すなど）。confirm() の代わり。 */
export function ask({ title = "確かめ", message, yes = "はい", no = "やめる", onYes }) {
  const box = document.createElement("div");
  box.innerHTML = `<p class="text" style="font-size:14.5px;line-height:2">${message}</p>`;  // 呼び出し側が <br> を入れる
  // 「やめる」を主ボタン、「やる」を控えめな戸にする。
  // このサイトは琥珀色＝押して進む、と教え続けてきたので、
  // 取り返しのつかない操作にその色を使うと、色だけで押されてしまう。
  const foot = document.createElement("div");
  foot.innerHTML = `
    <button type="button" class="btn btn--lamp" data-no>${esc(no)}</button>
    <button type="button" class="btn btn--undo" data-yes style="margin-top:10px">${esc(yes)}</button>`;
  const s = sheet({ title, body: box, foot });
  foot.querySelector("[data-yes]").addEventListener("click", () => { s.close({ silent: true }); onYes && onYes(); });
  foot.querySelector("[data-no]").addEventListener("click", () => s.close());
  return s;
}
