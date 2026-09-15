// 題字だけを大きく撮る。組み方を詰めるときに使う。
//   node yuki/tools/title-shot.mjs [出力先]
const { chromium } = await (async () => {
  for (const c of ["playwright", "/opt/node22/lib/node_modules/playwright/index.mjs"]) {
    try { return await import(c); } catch { /* 次 */ }
  }
  console.error("playwright が見つからない"); process.exit(2);
})();
import { chromeLaunchOptions } from "./chrome-path.mjs";
const OUT = process.argv[2] || "/tmp/yuki-title.png";
const browser = await chromium.launch(chromeLaunchOptions());
const page = await browser.newPage({ viewport: { width: 390, height: 500 }, deviceScaleFactor: 3 });
await page.goto((process.env.BASE || "http://127.0.0.1:8765/yuki") + "/index.html", { waitUntil: "networkidle" });
await page.waitForTimeout(900);
await page.locator("#title").screenshot({ path: OUT });
console.log("撮った:", OUT);
await browser.close();
