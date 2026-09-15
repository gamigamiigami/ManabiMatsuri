// ========================================================================
// 雪の降る放課後、残された鍵 — hints.js
// ヒントは、地の画面には「札」を一つ置くだけにして、中身は板の中で
// 一段ずつ開く。三つ分の見出しを最初から並べると、まだ読んでいない
// 問いよりヒントのほうが目につく画面になってしまう。
//
// 段差（前を開くまで次は開かない）は、板の中でも保つ。
// 開いた数は store に記録して、結びの画面で振り返る。
// ========================================================================

import * as store from "./store.js";
import { esc } from "./ui.js";
import { sheet } from "./modal.js";

const NAME = ["一", "二", "三", "四", "五", "六"];

export function mountHints(el, { id, hints = [] }) {
  if (!el) return;
  if (!hints.length) { el.remove(); return; }

  function paintCall() {
    const opened = store.hintsOpened(id);
    el.innerHTML = `
      <button type="button" class="call ${opened ? "call--amber" : ""}" data-open-hints>
        <span>${opened ? "ヒントを読み返す" : "ヒントをひらく"}</span>
        <span class="call__note">${opened} / ${hints.length}</span>
      </button>`;
  }

  function openSheet() {
    const body = document.createElement("div");
    const foot = document.createElement("div");

    function paintSheet() {
      const opened = store.hintsOpened(id);
      body.innerHTML = opened
        ? hints.slice(0, opened).map((h, i) => `
            <div class="hint-open">
              <span class="hint-no">Hint ${NAME[i]}</span>${esc(h)}
            </div>`).join("")
        : `<p class="text--soft center" style="padding:6px 0 2px">
             ここから先は手がかりになる。<br>一つ開くごとに、少しずつ近づく。
           </p>`;

      const left = hints.length - opened;
      foot.innerHTML = left > 0
        ? `<button type="button" class="btn ${opened ? "btn--snow" : "btn--lamp"}" data-more>
             ${opened ? "つぎのヒントをひらく" : "ヒント 一 をひらく"}
             <span class="call__note">あと ${left}</span>
           </button>`
        : `<p class="text--soft center">ヒントはここまで。</p>`;
    }

    paintSheet();
    const s = sheet({ title: "Hint", body, foot });

    foot.addEventListener("click", (e) => {
      if (!e.target.closest("[data-more]")) return;
      store.openHint(id, store.hintsOpened(id) + 1);
      paintSheet();
      paintCall();
    });
    return s;
  }

  el.addEventListener("click", (e) => {
    if (e.target.closest("[data-open-hints]")) openSheet();
  });
  paintCall();
}
