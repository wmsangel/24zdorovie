// Падает сборка, если появилась новая слабая страница (меньше 150 слов своего текста).
// Замер — scripts/thin_pages.py (копия из izn.project.stats). Известные слабые тег-страницы
// перечислены в scripts/thin-baseline.txt: по ним ждём решения владельца, список только убывает.
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const report = path.join(os.tmpdir(), "24zdorovie-thin.json");
try {
  execFileSync("python3", ["scripts/thin_pages.py", "--dist", "out", "--json", report], {
    stdio: "ignore",
  });
} catch (error) {
  // код 1 — просто есть слабые страницы, разбираем ниже
  if (error.status !== 1) throw error;
}

const [{ all_weak: weak, checked }] = JSON.parse(fs.readFileSync(report, "utf8"));
const baseline = new Set(
  fs.readFileSync("scripts/thin-baseline.txt", "utf8").split("\n").filter(Boolean),
);
// файлы подтверждения прав поисковиков — не страницы
const service = /^\/(google[0-9a-f]+|yandex_[0-9a-f]+)\.html$/;
const fresh = weak.filter(([, url]) => !service.test(url) && !baseline.has(url));

if (fresh.length) {
  console.error(`✗ слабые страницы (меньше 150 слов своего текста): ${fresh.length}`);
  for (const [words, url] of fresh) console.error(`  ${words} слов  ${url}`);
  process.exit(1);
}
console.log(`✓ свой текст: проверено ${checked}, новых слабых 0 (в базовом списке ${baseline.size})`);
