// ========================================================================
// 雪の降る放課後、残された鍵 — store.js
// 進みぐあいの保存と、答え合わせ。
// 保存先は端末の localStorage だけ。サーバーも通信も要らない。
// ========================================================================

import { CONFIG } from "./config.js";
import { PUZZLES, TOTAL } from "./puzzles.js";

const KEY = CONFIG.STORAGE_KEY;

const blank = () => ({
  solved: {},      // { "I": 1706... }  解いた時刻
  hints: {},       // { "I": 2 }        開いたヒントの数
  miss: 0,         // 誤答の回数（全部合わせて）
  placed: {},      // 大謎で挿さった鍵 { 鍵穴の番号: 錠前の id }
  startedAt: null,
  clearedAt: null,
  seenPrologue: false,
  seen: {},        // 一度きりの案内を見たかどうか（あそびかた・箱の前 など）
  sound: CONFIG.SOUND_DEFAULT,
});

// localStorage は「使えるのに書けない」ことがある（私用ウィンドウ、
// 空き容量なし、設定で拒否）。落ちると謎が進まなくなるので、
// 読み書きは必ず包み、駄目なときは画面の中だけで持つ。
let memory = null;

function read() {
  if (memory) return memory;
  try {
    const raw = localStorage.getItem(KEY);
    memory = raw ? { ...blank(), ...JSON.parse(raw) } : blank();
  } catch (e) {
    memory = blank();
  }
  return memory;
}

function write() {
  try {
    localStorage.setItem(KEY, JSON.stringify(memory));
  } catch (e) {
    /* 書けなくても遊びは続けられる。黙って端末の中だけで持つ */
  }
}

export function state() {
  return read();
}

export function reset() {
  memory = blank();
  write();
}

/* ------------------------------------------------------------ 進みぐあい
   時計は「最初の謎の画面に入ったとき」から回す。表紙を開いた時刻から
   数えると、一週間前にちょっと覗いただけの端末で「168時間」と出る。 */
export function begin() {
  const s = read();
  if (!s.startedAt) {
    s.startedAt = Date.now();
    write();
  }
}

export const isSolved = (id) => !!read().solved[id];
export const solvedCount = () => PUZZLES.filter((p) => isSolved(p.id)).length;
export const allSolved = () => solvedCount() >= TOTAL;
export const isCleared = () => !!read().clearedAt;

export function solve(id) {
  const s = read();
  if (!s.solved[id]) {
    s.solved[id] = Date.now();
    if (!s.startedAt) s.startedAt = Date.now();
    write();
  }
}

export function clear() {
  const s = read();
  if (!s.clearedAt) {
    s.clearedAt = Date.now();
    write();
  }
}

/* 一度きりの案内。同じ案内を毎回出されるのは、案内ではなく邪魔になる。 */
export const seen = (key) => !!read().seen[key];

export function markSeen(key) {
  const s = read();
  s.seen[key] = true;
  write();
}

export function markPrologue() {
  const s = read();
  s.seenPrologue = true;
  write();
}

/* ------------------------------------------------------------------ ヒント */
export const hintsOpened = (id) => read().hints[id] || 0;

export function openHint(id, n) {
  const s = read();
  s.hints[id] = Math.max(s.hints[id] || 0, n);
  write();
}

export const hintTotal = () =>
  Object.values(read().hints).reduce((a, b) => a + b, 0);

/* ------------------------------------------------------------------ 誤答 */
export function addMiss() {
  const s = read();
  s.miss += 1;
  write();
}
export const missCount = () => read().miss;

/* ------------------------------------------------- 大謎（挿さった鍵） */
export const placed = () => read().placed;

export function place(holeIndex, puzzleId) {
  const s = read();
  s.placed[holeIndex] = puzzleId;
  write();
}

export function unplace(holeIndex) {
  const s = read();
  delete s.placed[holeIndex];
  write();
}

/* -------------------------------------------------------------------- 音 */
export const soundOn = () => !!read().sound;

export function setSound(on) {
  const s = read();
  s.sound = !!on;
  write();
}

/* ---------------------------------------------------------------- 経過時間 */
export function elapsedMs() {
  const s = read();
  if (!s.startedAt) return 0;
  return (s.clearedAt || Date.now()) - s.startedAt;
}

export function elapsedText() {
  const ms = elapsedMs();
  const min = Math.floor(ms / 60000);
  if (min < 1) return "1分たらず";            // 0分 と出ると壊れて見える
  const h = Math.floor(min / 60);
  // 何時間も置いてから戻ってきた人に「168時間」と出しても意味がない。
  // 記録は余韻のためのものなので、長すぎるときは数を出さない。
  if (h >= 6) return "ゆっくり";
  return h > 0 ? `${h}時間${String(min % 60).padStart(2, "0")}分` : `${min}分`;
}

/* ======================================================================
   答え合わせ

   書き方のゆれは、こちらで吸収する。
   ・カタカナ → ひらがな
   ・全角の英数 → 半角
   ・空白と、区切りの記号 → 取り除く
   ・英字の大文字 → 小文字
   長音符「ー」だけは意味が変わる（コーヒー等）ので残す。
   ====================================================================== */
export function normalize(str) {
  return String(str || "")
    .normalize("NFKC")                                   // 全角英数・半角カナを揃える
    .replace(/[ァ-ヶ]/g, (c) =>                  // カタカナ → ひらがな
      String.fromCharCode(c.charCodeAt(0) - 0x60))
    .replace(/[\s　]/g, "")                          // 空白
    .replace(/[、。，．,.・･'"「」『』（）()\-—_]/g, "")   // 区切り
    .toLowerCase();
}

export function check(input, puzzle) {
  const got = normalize(input);
  if (!got) return false;
  const ok = [puzzle.answer, ...(puzzle.accept || [])].map(normalize);
  return ok.includes(got);
}
