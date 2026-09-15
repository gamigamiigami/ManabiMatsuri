#!/usr/bin/env node
// ============================================================================
// smoke.mjs — 表紙から結びまでを機械に一度歩かせて、壊れていないか確かめる
//
//   node yuki/tools/smoke.mjs [出力先]
//
// ・先に HTTP で配っておくこと（ES modules は file:// では読めない）
//     python3 -m http.server 8765
// ・各画面の写真を出力先に置く。見た目の確認にも使う。
// ============================================================================
// playwright は端末に入っている場所が環境で違う。順に当たって、
// 見つかったものを使う（ESM は NODE_PATH を見てくれないので手で探す）。
const { chromium } = await (async () => {
  const cands = [
    "playwright",
    "/opt/node22/lib/node_modules/playwright/index.mjs",
    "/usr/lib/node_modules/playwright/index.mjs",
  ];
  for (const c of cands) {
    try { return await import(c); } catch { /* 次を試す */ }
  }
  console.error("playwright が見つからない。`npm i -D playwright` で入れるか、置き場所を cands に足すこと。");
  process.exit(2);
})();
import { mkdirSync } from "node:fs";
import { chromeLaunchOptions } from "./chrome-path.mjs";

const BASE = process.env.BASE || "http://127.0.0.1:8765/yuki";
const OUT = process.argv[2] || "/tmp/yuki-shots";
mkdirSync(OUT, { recursive: true });

const problems = [];
const note = (m) => console.log("  " + m);

const browser = await chromium.launch({
  ...chromeLaunchOptions(),
  // 音の出ない機械では AudioContext の用意に何秒も持っていかれることがある
  args: ["--mute-audio", "--autoplay-policy=no-user-gesture-required"],
});
const page = await browser.newPage({
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 2,
});

page.on("console", (m) => {
  if (m.type() !== "error") return;
  // 取りに行けなかった資源の報せは、下の requestfailed 側で仕分ける。
  // ここで拾うと、書体が届かない環境で同じことを二度数えることになる。
  if (/Failed to load resource/i.test(m.text())) return;
  problems.push(`[console] ${m.text()}`);
});
page.on("pageerror", (e) => problems.push(`[pageerror] ${e.message}`));
page.on("requestfailed", (r) => {
  // 書体は外から取りに行く。会場の通信が細いときは落ちるが、
  // 落ちても控への明朝で出る作りなので、報せるだけにして止めない。
  const url = r.url();
  if (url.includes("fonts.g")) note(`書体が取れなかった: ${url.slice(0, 60)}…`);
  else problems.push(`[requestfailed] ${url} ${r.failure()?.errorText}`);
});

const shot = async (name) => {
  await page.waitForTimeout(700);
  await page.screenshot({ path: `${OUT}/${name}.png`, fullPage: true });
  note(`写真 ${name}.png`);
};

// 板（シート）が開いていたら閉じる
const shutSheet = async () => {
  if (await page.locator(".sheet-veil").count()) {
    await page.click(".sheet__close");
    await page.waitForTimeout(420);
  }
};

const answer = async (text) => {
  // 入力は板の中にある。まだ開いていなければ「こたえる」を押して呼び出す。
  if (!(await page.locator(".sheet-veil").count())) {
    await page.click("[data-answer], [data-say]");
    await page.waitForTimeout(400);
  }
  // かな盤ではなく、隠してある入力欄から入れる（機械に行段をたどらせない）。
  // 同じ板で二度呼ぶことがあるので、開いているときは押し直さない。
  const shut = await page.locator("[data-raw]").evaluate((el) => el.hidden);
  if (shut) await page.click("[data-raw-toggle]");
  await page.fill("[data-raw] input", text);
  await page.click("[data-raw-submit]");
  await page.waitForTimeout(400);
};

console.log(`▼ ${BASE}`);

// --- 表紙 -------------------------------------------------------------
await page.goto(`${BASE}/index.html`, { waitUntil: "networkidle" });
await page.evaluate(() => localStorage.clear());
await page.reload({ waitUntil: "networkidle" });
await shot("1-cover");
if (!(await page.locator(".title-line").first().isVisible())) problems.push("表紙に題字が出ない");

// --- 手紙 -------------------------------------------------------------
await page.click("text=はじめる");
await page.waitForURL("**/prologue.html");
await page.mouse.click(200, 400);           // 読み飛ばし
await shot("2-prologue");

// --- 錠前の間 ---------------------------------------------------------
await page.click("text=錠前の間へ");
await page.waitForURL("**/home.html");

// 初めて来た人には「あそびかた」が自分から開く。その姿も撮っておく。
if (!(await page.locator(".sheet-veil .steps").count())) {
  problems.push("初めての錠前の間で、あそびかたが開かない");
} else {
  await page.waitForTimeout(500);
  await page.screenshot({ path: `${OUT}/3a-howto.png` });
  note("写真 3a-howto.png");
}
await shutSheet();
await shot("3-home");
const lockCount = await page.locator(".lock").count();
if (lockCount !== 5) problems.push(`錠前が ${lockCount} 個しかない`);

// --- 五つの謎 ---------------------------------------------------------
const { PUZZLES, FINAL } = await import("../js/puzzles.js");
let first = true;
for (const p of PUZZLES) {
  await page.goto(`${BASE}/puzzle.html?q=${p.id}`, { waitUntil: "networkidle" });
  if (first) { await shot("4-puzzle"); }

  // わざと一度まちがえて、報せが出ることを見る
  if (first) {
    await answer("ちがうこたえ");
    if (!(await page.locator(".sheet .notice--miss").isVisible())) problems.push("誤答の報せが板の中に出ない");
    await shot("5-puzzle-miss");
  }

  await answer(p.answer);
  await page.waitForTimeout(300);
  const ok = await page.locator(".reward__key").isVisible().catch(() => false);
  if (!ok) problems.push(`錠前${p.no}「${p.title}」が ${p.answer} で開かない`);

  if (first) {
    await shot("6-puzzle-open");
    // 解いた直後に「戻る」で一覧へ帰ったとき、錠前が閉じたまま見えないか。
    // ブラウザが画面を丸ごと保存して見せることがあるので、そこを踏む。
    await page.goBack();
    await page.waitForTimeout(900);
    const opened = await page.locator(".lock.is-open").count();
    if (opened < 1) problems.push("解いた直後に戻ると、錠前が閉じたままに見える");
    first = false;
  }
}

// --- ヒント（札 → 板 → 一段ずつ） -------------------------------------
await page.goto(`${BASE}/puzzle.html?q=II`, { waitUntil: "networkidle" });
await page.click("[data-open-hints]");
await page.waitForTimeout(400);
await page.click("[data-more]");
await page.waitForTimeout(400);
if ((await page.locator(".hint-open").count()) !== 1) problems.push("ヒントが一つずつ開かない");
await page.screenshot({ path: `${OUT}/4a-hint.png` });
note("写真 4a-hint.png");
await shutSheet();

// --- 大謎 -------------------------------------------------------------
await page.goto(`${BASE}/final.html`, { waitUntil: "networkidle" });

// 初めて箱の前に立つと、まず口上の板が出る
await page.waitForTimeout(400);
if (!(await page.locator(".sheet [data-begin]").count())) {
  problems.push("初めて箱の前に立ったとき、口上が出ない");
} else {
  await page.screenshot({ path: `${OUT}/6a-box-brief.png` });
  note("写真 6a-box-brief.png");
  await page.click("[data-begin]");
  await page.waitForTimeout(420);
}
await shot("7-final");

// 歯の合わない鍵を挿してみる（錠前一の鍵を、一つめの穴へ）
await page.click('[data-key="I"]');
await page.click('[data-hole="0"]');
if (!(await page.locator(".notice--miss").isVisible())) problems.push("合わない鍵が挿さってしまう");

// 正しい順に挿す
for (const [i, id] of FINAL.order.entries()) {
  await page.click(`[data-key="${id}"]`);
  await page.click(`[data-hole="${i}"]`);
  await page.waitForTimeout(120);
}
const filled = await page.locator(".hole.is-filled").count();
if (filled !== FINAL.order.length) problems.push(`鍵が ${filled} 本しか挿さらない`);
if (!(await page.locator("[data-say]").count())) problems.push("鍵がそろってもことばをかけられない");
await shot("8-final-filled");

await answer(FINAL.answer);
const t0 = Date.now();
// waitUntil:"commit" にしてあるのは、書体を外から取りに行けない環境だと
// load まで十数秒待たされて、進んでいるのに「進めない」と誤報するため。
await page.waitForURL("**/clear.html", { timeout: 12000, waitUntil: "commit" }).catch(() =>
  problems.push(`最後の答へで結びへ進めない（${Date.now() - t0}ms 待った。いまの居場所 ${page.url()}）`));

// --- 結び -------------------------------------------------------------
await page.waitForTimeout(5200);          // 結びの文が出そろうまで待つ
await shot("9-clear");

// --- 戻ってきたときの表紙 ---------------------------------------------
await page.goto(`${BASE}/index.html`, { waitUntil: "networkidle" });
await shot("10-cover-cleared");

// --- 表紙の「そのほか」（音・読み直し・記録の始末） --------------------
await page.click("[data-more]");
await page.waitForTimeout(450);
if (!(await page.locator(".sheet [data-sound-row]").count())) problems.push("表紙のそのほかに音の切り替えが無い");
await page.screenshot({ path: `${OUT}/10a-more.png` });
note("写真 10a-more.png");
await shutSheet();

// --- 広い画面 ---------------------------------------------------------
await page.setViewportSize({ width: 1280, height: 900 });
await page.goto(`${BASE}/index.html`, { waitUntil: "networkidle" });
await page.waitForTimeout(500);
await page.screenshot({ path: `${OUT}/11-cover-wide.png` });
note("写真 11-cover-wide.png");

// --- 横にはみ出していないか -------------------------------------------
await page.setViewportSize({ width: 360, height: 780 });
for (const u of ["index.html", "home.html", "puzzle.html?q=III", "final.html", "clear.html"]) {
  await page.goto(`${BASE}/${u}`, { waitUntil: "networkidle" });
  const over = await page.evaluate(() =>
    document.documentElement.scrollWidth - document.documentElement.clientWidth);
  if (over > 1) problems.push(`${u} が横に ${over}px はみ出す`);
}

await browser.close();

console.log("");
if (problems.length) {
  console.log("× 見つかった不具合");
  problems.forEach((p) => console.log("  - " + p));
  process.exit(1);
} else {
  console.log("○ 表紙から結びまで、通しで歩けた");
}
