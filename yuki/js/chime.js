// ========================================================================
// 雪の降る放課後、残された鍵 — chime.js
// 音を鳴らす。音声ファイルは置かず、Web Audio でその場で作る。
// （当日、会場の通信が細くても鳴る。容量も食はない。）
//
// 音はどれも短い。長い音は、謎を解いている最中の邪魔になる。
// ========================================================================

import { soundOn } from "./store.js";

let ac = null;

// AudioContext は「利用者が触れたあと」でないと始まらない決まりがある。
// 画面のどこかが触られた最初の一回で起こす。
function ctx() {
  if (!ac) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ac = new AC();
  }
  if (ac.state === "suspended") ac.resume();
  return ac;
}

document.addEventListener("pointerdown", () => { if (soundOn()) ctx(); }, { once: true });

function tone(freq, t0, dur, gain = 0.12, type = "sine", detune = 0) {
  const a = ctx();
  if (!a) return;
  const o = a.createOscillator();
  const g = a.createGain();
  o.type = type;
  o.frequency.value = freq;
  o.detune.value = detune;
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(gain, t0 + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g).connect(a.destination);
  o.start(t0);
  o.stop(t0 + dur + 0.05);
}

function noise(t0, dur, gain = 0.05, freq = 1400) {
  const a = ctx();
  if (!a) return;
  const len = Math.floor(a.sampleRate * dur);
  const buf = a.createBuffer(1, len, a.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = a.createBufferSource();
  src.buffer = buf;
  const f = a.createBiquadFilter();
  f.type = "bandpass";
  f.frequency.value = freq;
  const g = a.createGain();
  g.gain.value = gain;
  src.connect(f).connect(g).connect(a.destination);
  src.start(t0);
}

/** 正解。雪の粒が硝子に当たるような、細い二音 */
export function chime() {
  if (!soundOn()) return;
  const a = ctx(); if (!a) return;
  const t = a.currentTime;
  tone(1318.5, t, 1.1, 0.09);            // ミ
  tone(1975.5, t + 0.06, 1.3, 0.055);    // シ
  tone(2637, t + 0.12, 1.0, 0.03, "triangle");
}

/** 誤答。低く、短く。責める音にはしない */
export function thud() {
  if (!soundOn()) return;
  const a = ctx(); if (!a) return;
  const t = a.currentTime;
  tone(174, t, 0.22, 0.08, "sine");
  tone(131, t + 0.02, 0.3, 0.05, "sine");
}

/** 鍵が挿さる。金物の当たる小さな音 */
export function clack() {
  if (!soundOn()) return;
  const a = ctx(); if (!a) return;
  const t = a.currentTime;
  noise(t, 0.09, 0.05, 2600);
  tone(880, t, 0.12, 0.05, "triangle");
}

/** 開錠。鍵が回り、蓋が浮く */
export function unlock() {
  if (!soundOn()) return;
  const a = ctx(); if (!a) return;
  const t = a.currentTime;
  noise(t, 0.14, 0.06, 1800);
  [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
    tone(f, t + 0.1 + i * 0.11, 1.6 - i * 0.15, 0.085 - i * 0.008);
  });
  tone(1567.98, t + 0.62, 2.4, 0.035, "triangle");
}
