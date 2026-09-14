// ========================================================================
// 雪の降る放課後、残された鍵 — snow.js
// 画面に雪を降らせる。canvas 一枚に三層。
//
// ■ 気をつけたこと
// ・奥ほど小さく、暗く、遅い。手前の粒だけ少しぼかす。三層に分けると
//   平らな画面に奥行きが出る。
// ・風は時間でゆっくり向きを変える。全部が同じ方向に流れると紙吹雪に見える。
// ・見えていないとき（別のタブ）は止める。電池を食うだけなので。
// ・「動きを減らす」設定の端末では、降らせずに静かに置くだけにする。
// ========================================================================

import { CONFIG } from "./config.js";

export function startSnow(canvas) {
  const ctx = canvas.getContext("2d", { alpha: true });
  if (!ctx) return () => {};

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  let w = 0, h = 0, flakes = [], raf = 0, last = 0, t = 0;

  const LAYERS = [
    { r: [0.7, 1.4], v: [10, 20], a: [0.22, 0.4], blur: 0 },   // 奥
    { r: [1.4, 2.4], v: [20, 34], a: [0.4, 0.62], blur: 0 },   // 中
    { r: [2.4, 4.2], v: [34, 52], a: [0.5, 0.8], blur: 1.4 },  // 手前
  ];

  const rand = (a, b) => a + Math.random() * (b - a);

  function make(layerIndex, seeded) {
    const L = LAYERS[layerIndex];
    return {
      L: layerIndex,
      x: Math.random() * w,
      y: seeded ? Math.random() * h : -rand(10, 80),
      r: rand(L.r[0], L.r[1]),
      v: rand(L.v[0], L.v[1]) * (CONFIG.SNOW.speed || 1),
      a: rand(L.a[0], L.a[1]),
      // 横の揺れ。粒ごとに周期と振れ幅を変えておく
      phase: Math.random() * Math.PI * 2,
      swing: rand(6, 22),
      spin: rand(0.4, 1.1),
    };
  }

  function resize() {
    w = window.innerWidth;
    h = window.innerHeight;
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    canvas.style.width = w + "px";
    canvas.style.height = h + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // 画面が広いほど粒を増やす。基準は 430px 幅。
    const base = CONFIG.SNOW.count || 0;
    const n = Math.round(base * Math.min(2.2, Math.max(0.7, w / 430)));
    flakes = Array.from({ length: n }, (_, i) => make(i % 3, true));
  }

  function draw() {
    ctx.clearRect(0, 0, w, h);
    for (const f of flakes) {
      const blur = LAYERS[f.L].blur;
      ctx.save();
      ctx.globalAlpha = f.a;
      ctx.fillStyle = "#eaf3fb";
      if (blur) { ctx.shadowColor = "rgba(226,240,255,.9)"; ctx.shadowBlur = blur * 3; }
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  function step(now) {
    raf = requestAnimationFrame(step);
    if (!last) last = now;
    const dt = Math.min((now - last) / 1000, 0.05);  // タブ復帰時の飛びを抑える
    last = now;
    t += dt;

    // 風はゆっくり向きを変える（周期およそ 24 秒と 9 秒の重ね合わせ）
    const wind = Math.sin(t / 24) * 16 + Math.sin(t / 9 + 1.2) * 6;

    for (const f of flakes) {
      f.y += f.v * dt;
      f.x += (wind * (0.4 + f.L * 0.3) + Math.sin(t * f.spin + f.phase) * f.swing) * dt;
      if (f.y - f.r > h) { Object.assign(f, make(f.L, false)); }
      if (f.x < -20) f.x = w + 20;
      if (f.x > w + 20) f.x = -20;
    }
    draw();
  }

  function play() {
    if (!raf && !reduced) { last = 0; raf = requestAnimationFrame(step); }
  }
  function pause() {
    if (raf) { cancelAnimationFrame(raf); raf = 0; }
  }

  const onVisibility = () => (document.hidden ? pause() : play());
  const onResize = () => { resize(); if (reduced) draw(); };

  resize();
  if (reduced) draw(); else play();

  window.addEventListener("resize", onResize);
  document.addEventListener("visibilitychange", onVisibility);

  return function stop() {
    pause();
    window.removeEventListener("resize", onResize);
    document.removeEventListener("visibilitychange", onVisibility);
  };
}
