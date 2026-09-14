// Chromium の実行ファイルを探す。置き場所は環境によって変わるので、
// ここで見つけたものを各スクリプトが使う。
import { existsSync, readdirSync } from "node:fs";
import path from "node:path";

const ROOTS = ["/opt/pw-browsers", process.env.PLAYWRIGHT_BROWSERS_PATH].filter(Boolean);
const LEAVES = ["chrome-linux/chrome", "chrome-linux/headless_shell"];

export function findChrome() {
  for (const root of ROOTS) {
    if (!existsSync(root)) continue;
    let dirs = [];
    try { dirs = readdirSync(root).sort().reverse(); } catch { continue; }
    for (const leaf of LEAVES) {
      for (const d of dirs) {
        const p = path.join(root, d, leaf);
        if (existsSync(p)) return p;
      }
    }
    for (const d of dirs) {
      const p = path.join(root, d);
      if (d === "chromium" && existsSync(p)) return p;
    }
  }
  return null;
}

export function chromeLaunchOptions() {
  const executablePath = findChrome();
  return executablePath ? { executablePath } : {};
}
