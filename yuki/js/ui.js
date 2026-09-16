// ========================================================================
// 雪の降る放課後、残された鍵 — ui.js
// どの画面でも使う下ごしらえ（背景・雪・音の切り替え・画面遷移・報せ）。
// 各画面の HTML は、body に .stage を置いて boot() を呼ぶだけでよい。
// ========================================================================

import { startSnow } from "./snow.js";
import { soundOn, setSound } from "./store.js";
import { flakeSvg } from "./motif.js";

/** 小さな数を漢数字にする。画面の言葉で「5本」と出したくないため。
 *  十以上は素の数字に落とす（謎の数がそこまで増える作りではない）。 */
export function kansuji(n) {
  const K = ["零", "一", "二", "三", "四", "五", "六", "七", "八", "九", "十"];
  return K[n] !== undefined ? K[n] : String(n);
}

export const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

/** 背景（教室の絵・霜・雪）を敷き、共通の仕掛けを結ぶ */
export function boot({ dim = true } = {}) {
  if (dim) document.body.classList.add("dim");

  const bg = document.createElement("div");
  bg.className = "bg";
  const frost = document.createElement("div");
  frost.className = "frost";
  const canvas = document.createElement("canvas");
  canvas.className = "snow-canvas";
  canvas.setAttribute("aria-hidden", "true");
  document.body.prepend(bg, frost, canvas);
  startSnow(canvas);

  wireNav();
  wireSound();
}

/* ---------------------------------------------------------------- 画面遷移
   ぱっと切り替はると、雪の中を歩いている感じが切れる。
   一度暗くしてから移る。戻るボタンで戻ってきたときに白いままにならぬよう、
   pageshow で必ず明るさを戻しておく。 */
export function go(href) {
  document.body.classList.add("leaving");
  setTimeout(() => { location.href = href; }, 300);
}

function wireNav() {
  document.addEventListener("click", (e) => {
    const a = e.target.closest("[data-nav]");
    if (!a) return;
    const href = a.getAttribute("href") || a.dataset.nav;
    if (!href || href === "#") return;
    e.preventDefault();
    go(href);
  });
  window.addEventListener("pageshow", (e) => {
    document.body.classList.remove("leaving");
    // 戻るで帰ってきた画面は、ブラウザが丸ごと保存していたものかもしれない。
    // 錠前の一覧が「まだ解けていない」姿のまま残るので、その時だけ読み直す。
    if (e.persisted) location.reload();
  });
}

/* -------------------------------------------------------------------- 音 */
function wireSound() {
  const btns = document.querySelectorAll("[data-sound]");
  const paint = () => {
    const on = soundOn();
    btns.forEach((b) => {
      b.setAttribute("aria-pressed", String(on));
      b.setAttribute("aria-label", on ? "音を消す" : "音を鳴らす");
      b.innerHTML = on ? BELL_ON : BELL_OFF;
    });
  };
  btns.forEach((b) =>
    b.addEventListener("click", () => { setSound(!soundOn()); paint(); }));
  paint();
}

const BELL_ON = `<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><path d="M6 9a6 6 0 0 1 12 0c0 5 1.6 6.4 1.6 6.4H4.4S6 14 6 9Z"/><path d="M10 18.6a2.1 2.1 0 0 0 4 0"/></svg>`;
const BELL_OFF = `<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><path d="M6 9a6 6 0 0 1 12 0c0 5 1.6 6.4 1.6 6.4H4.4S6 14 6 9Z"/><path d="M10 18.6a2.1 2.1 0 0 0 4 0"/><line x1="4" y1="20" x2="20" y2="4"/></svg>`;

/* ------------------------------------------------------------------ 報せ */
export function notice(el, kind, html) {
  if (!el) return;
  el.className = `notice notice--${kind} is-on`;
  el.innerHTML = html;
}
export function hideNotice(el) {
  if (el) el.className = "notice";
}

/* -------------------------------------------------------------------- 幕
   錠前が開いた瞬間など、「一拍おきたい」ところで画面を覆う。
   word を置いて ms 待ち、then を呼ぶ。 */
export function veil(word, { ms = 1500, then } = {}) {
  const v = document.createElement("div");
  v.className = "veil";
  v.innerHTML = `<div><div class="veil__word">${esc(word)}</div></div>`;
  document.body.appendChild(v);
  requestAnimationFrame(() => v.classList.add("is-on"));
  setTimeout(() => { if (then) then(); }, ms);
  return v;
}

/** 題字のわきに置く雪の結晶 */
export function flake(size = 24, { seed = 0, cls = "" } = {}) {
  return `<span class="flake ${cls}" style="width:${size}px;display:inline-block">${flakeSvg(seed)}</span>`;
}

/** 画面のどこかで一度だけ、雪の粒を散らす（正解の合図） */
export function sparkle(target) {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const rect = target.getBoundingClientRect();
  const host = document.createElement("div");
  host.style.cssText = `position:fixed;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:25`;
  document.body.appendChild(host);
  for (let i = 0; i < 18; i++) {
    const d = document.createElement("i");
    const a = Math.random() * Math.PI * 2;
    const r = 40 + Math.random() * 120;
    d.style.cssText = `position:absolute;left:${rect.left + rect.width / 2}px;top:${rect.top + rect.height / 2}px;
      width:${2 + Math.random() * 3}px;height:${2 + Math.random() * 3}px;border-radius:50%;
      background:#eaf3fb;box-shadow:0 0 8px rgba(226,240,255,.9);opacity:.9;
      transition:transform ${700 + Math.random() * 600}ms cubic-bezier(.15,.7,.3,1), opacity 1s ease`;
    host.appendChild(d);
    requestAnimationFrame(() => {
      d.style.transform = `translate(${Math.cos(a) * r}px, ${Math.sin(a) * r + 40}px)`;
      d.style.opacity = "0";
    });
  }
  setTimeout(() => host.remove(), 1600);
}
