// ========================================================================
// 雪の降る放課後、残された鍵 — answer.js
// 「こたえる」を押したときに立ち上がる板。
//
// 謎の画面には、問いと図だけを置いておきたい。かな盤まで最初から
// 出しておくと、問題を読む前に画面の下半分が入力装置で埋まってしまう。
// 入力は、こたえようと思った人だけが呼び出せばよい。
// ========================================================================

import { sheet } from "./modal.js";
import { mountAnswer } from "./kana.js";
import { notice, hideNotice } from "./ui.js";

/**
 * @param {Object} o
 * @param {string} o.title       板の肩に出す題
 * @param {string} [o.lead]      入力の上に添える一行
 * @param {number} o.length      マスの数
 * @param {string} o.submitLabel 決定ボタンの文字
 * @param {Function} o.check     (value) => 真偽
 * @param {Function} o.onHit     合っていたとき（板は先に閉じる）
 * @param {Function} [o.onMiss]  違っていたとき（音や記録はここで）
 * @param {string} [o.missText]  違っていたときに板の中に出す文
 */
export function openAnswerSheet({
  title = "こたえる", lead = "", length = 4, submitLabel = "こたえる",
  check, onHit, onMiss, missText = "錠は動かない。もう一度だけ見直してみる。",
}) {
  const body = document.createElement("div");
  if (lead) {
    const p = document.createElement("p");
    p.className = "text--soft center";
    p.style.marginBottom = "14px";
    p.textContent = lead;
    body.appendChild(p);
  }
  const answerHost = document.createElement("div");
  body.appendChild(answerHost);

  const foot = document.createElement("div");
  const noticeEl = document.createElement("div");
  noticeEl.className = "notice";
  noticeEl.setAttribute("aria-live", "polite");
  noticeEl.style.marginBottom = "12px";
  foot.appendChild(noticeEl);

  const s = sheet({ title, body, foot });

  const pad = mountAnswer(answerHost, {
    length,
    submitLabel,
    footHost: foot,
    onSubmit(value) {
      if (check(value)) {
        s.close({ silent: true });
        onHit(value);
      } else {
        if (onMiss) onMiss();
        pad.shake();
        notice(noticeEl, "miss", missText);
      }
    },
  });

  return s;
}
