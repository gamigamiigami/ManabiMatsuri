#!/usr/bin/env node
// ============================================================================
// make-title-font.mjs — 題字だけの書体を作って同梱する
//
//   node yuki/tools/make-title-font.mjs
//
// ■ なぜ同梱するのか
//   題字はこのサイトの顔で、控えの明朝に落ちた瞬間に別物になる。
//   本文まで同梱すると日本語の書体は数 MB になってしまうので、
//   「題字に使う字だけ」を切り出して置く。十数 KB で済む。
//
// ■ 何を切り出すか
//   config.js の題字二行と、puzzles.js の大謎の答え（結びの画面で
//   同じ組み方をするため）。ここに無い字は、CDN の書体か、
//   端末の明朝に一字ずつ落ちる（字ごとに落ちるので、崩れはしない）。
//
//   ＝ 題字や大謎の答えを変えたら、これをもう一度走らせること。
//
// ■ 書体の扱い
//   Shippori Mincho B1 は SIL Open Font License 1.1。
//   同梱するので、fonts/OFL.txt を必ず一緒に置いておくこと。
// ============================================================================
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const here = path.dirname(fileURLToPath(import.meta.url));
const { CONFIG } = await import(path.join(here, "../js/config.js"));
const { FINAL } = await import(path.join(here, "../js/puzzles.js"));

const chars = [...new Set([
  ...CONFIG.SITE.title1,
  ...CONFIG.SITE.title2,
  ...FINAL.answer,
])].join("");

console.log(`切り出す字（${[...chars].length}）: ${chars}`);

const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 " +
           "(KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36";
const cssUrl = "https://fonts.googleapis.com/css2?family=Shippori+Mincho+B1:wght@700" +
               `&text=${encodeURIComponent(chars)}&display=swap`;

const css = await (await fetch(cssUrl, { headers: { "User-Agent": UA } })).text();
const m = css.match(/src:\s*url\(([^)]+)\)/);
if (!m) {
  console.error("書体の在り処が読み取れなかった。返ってきた CSS:\n" + css);
  process.exit(1);
}

const buf = Buffer.from(await (await fetch(m[1], { headers: { "User-Agent": UA } })).arrayBuffer());
const out = path.join(here, "../fonts/title.ttf");
writeFileSync(out, buf);
console.log(`書き出した: ${path.relative(process.cwd(), out)}（${(buf.length / 1024).toFixed(1)} KB）`);
console.log("woff2 に縮めるには: python3 yuki/tools/ttf2woff2.py");
