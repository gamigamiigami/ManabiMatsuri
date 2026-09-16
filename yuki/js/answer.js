// ========================================================================
// 雪の降る放課後、残された鍵 — answer.js
// 「こたえる」を押したときに立ち上がる板。
//
// 謎の画面には、問いと図だけを置いておきたい。かな盤まで最初から
// 出しておくと、問題を読む前に画面の下半分が入力装置で埋まってしまう。
// 入力は、こたえようと思った人だけが呼び出せばよい。
//
// ■ ただし「隠す」と「取り上げる」は違う
//   板は画面の七割を覆うので、開くと問題の図が見えなくなる。図を見に
//   戻ろうとして板を閉じると、打ちかけの字まで消えていた。
//   ——五十音表を引きながら一字ずつ入れる人には、これは作業のやり直しになる。
//   そこで、図は板の中にも小さく連れてきて、打ちかけは呼び出し側に預ける。
// ========================================================================

import { sheet } from "./modal.js";
import { mountAnswer } from "./kana.js";
import { notice, hideNotice } from "./ui.js";

/**
 * @param {Object} o
 * @param {string} o.title       板の肩に出す題
 * @param {string} [o.lead]      入力の上に添える一行
 * @param {string} [o.figure]    問題の図（HTML）。板の中にも小さく連れてくる
 * @param {string} [o.initial]   打ちかけの続き
 * @param {Function} [o.onChange] 一字入るたびに呼ぶ（打ちかけの預け先）
 * @param {number} o.length      マスの数
 * @param {string} o.submitLabel 決定ボタンの文字
 * @param {Function} o.check     (value) => 真偽
 * @param {Function} o.onHit     合っていたとき（板は先に閉じる）
 * @param {Function} [o.onMiss]  違っていたとき（音や記録はここで）
 * @param {string} [o.missText]  違っていたときに板の中に出す文
 */
export function openAnswerSheet({
  title = "こたえる", lead = "", figure = "", length = 4, submitLabel = "こたえる",
  initial = "", onChange,
  check, onHit, onMiss, missText = "錠は動かない。字の並びを、もう一度見なおしてみよう。何度でも試せる。",
}) {
  const body = document.createElement("div");

  // 問題の図を、板の中にも連れてくる。畳んであるのは、
  // 図が大きいと肝心のかな盤が画面の下へ押し出されてしまうため。
  if (figure && figure.trim()) {
    const d = document.createElement("details");
    d.className = "answer__figure";
    d.open = true;
    d.innerHTML = `<summary>問題をもう一度見る</summary><div class="answer__figure-body">${figure}</div>`;
    body.appendChild(d);
  }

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

  // 連打で二度通さない。いまは音と幕が重なるだけだが、ここは
  // 「一度きり」の処理（記録の送信など）を足したくなる口でもある。
  let done = false;

  const pad = mountAnswer(answerHost, {
    length,
    submitLabel,
    footHost: foot,
    initial,
    onChange,
    onFull: () => notice(noticeEl, "tell", "もう全部埋まっている。直すときは、そのマスを押してから。"),
    onSubmit(value) {
      if (done) return;
      if (check(value)) {
        done = true;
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
