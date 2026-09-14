// ========================================================================
// 雪の降る放課後、残された鍵 — hints.js
// 段差のついたヒント。前を開くまで次は開かない。
// 開いた数は store に記録して、結びの画面で振り返る。
// ========================================================================

import * as store from "./store.js";
import { esc } from "./ui.js";

const NAME = ["一", "二", "三", "四", "五", "六"];

export function mountHints(el, { id, hints = [] }) {
  if (!el) return;
  if (!hints.length) { el.remove(); return; }

  function paint() {
    const opened = store.hintsOpened(id);
    el.innerHTML = hints.map((h, i) => {
      const isOpen = i < opened;
      const canOpen = i === opened;
      return `
      <div class="hint ${isOpen ? "is-open" : ""}">
        <button type="button" class="hint__btn" data-hint="${i + 1}"
                ${isOpen || canOpen ? "" : "disabled"} aria-expanded="${isOpen}"
                style="${isOpen || canOpen ? "" : "opacity:.45"}">
          <span>ヒント ${NAME[i]}${isOpen ? "" : canOpen ? "　—　ひらく" : "　—　まだ開かない"}</span>
          <small>${isOpen ? "open" : canOpen ? "＋" : "・"}</small>
        </button>
        ${isOpen ? `<p class="hint__text">${esc(h)}</p>` : ""}
      </div>`;
    }).join("");
  }

  el.addEventListener("click", (e) => {
    const b = e.target.closest("[data-hint]");
    if (!b || b.disabled) return;
    const n = Number(b.dataset.hint);
    if (n <= store.hintsOpened(id)) return;   // 開いたものは閉じない
    store.openHint(id, n);
    paint();
  });

  paint();
}
