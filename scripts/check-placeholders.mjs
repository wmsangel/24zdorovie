// Сборка падает, если в видимом тексте, title или meta любой страницы осталась заглушка
// (правило владельца 08.12.2026: никаких демо-данных и placeholder-текстов).
// «sample» и «estimate» сами по себе не ловим: это обычные слова медицинского текста.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const OUT = process.argv[2] ?? "out";
export const STUB =
  /placeholder|lorem ipsum|\bTODO\b|\bFIXME\b|\bTBD\b|coming soon|\b(?:demo|sample|dummy) data\b|example\.(?:com|org)|partner\.example|XXXX|демо[- ]данн|\bзаглушк[аи]\b|скоро появ|страница в разработке/i;

function visibleText(html) {
  const meta = [...html.matchAll(/<meta[^>]+content="([^"]*)"/gi)].map((m) => m[1]);
  const body = html
    .replace(/<(script|style|template)\b[\s\S]*?<\/\1>/gi, " ")
    .replace(/<[^>]+>/g, " ");
  return `${body} ${meta.join(" ")}`;
}

const files = [];
(function walk(dir) {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) walk(path);
    else if (path.endsWith(".html")) files.push(path);
  }
})(OUT);

const bad = [];
for (const file of files) {
  const text = visibleText(readFileSync(file, "utf8"));
  const hit = text.match(STUB);
  if (hit) bad.push(`${file}: «${text.slice(Math.max(0, hit.index - 50), hit.index + 50).replace(/\s+/g, " ")}»`);
}

if (files.length < 100) {
  console.error(`check-placeholders: в ${OUT}/ всего ${files.length} страниц — проверять нечего`);
  process.exit(1);
}
if (bad.length) {
  console.error(`check-placeholders: заглушки на ${bad.length} страницах\n${bad.slice(0, 20).join("\n")}`);
  process.exit(1);
}
console.log(`check-placeholders: ${files.length} страниц, заглушек нет`);
