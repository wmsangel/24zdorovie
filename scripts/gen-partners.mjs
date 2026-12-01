// Собирает functions/partners.json: id → партнёрский URL без меток (subid/p1).
// Источники: все MDX в content/ и src/config/offers.ts. Метку страницы добавляет
// /go в момент редиректа. Запускается в `npm run build` до next build.
import { readFileSync, writeFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

const RE = /https:\/\/(?:[a-z0-9]+\.(?:com|net)\/g\/|gettracker\.net\/)[^"'\s)<>]+/gi;
const SKIP_PARAMS = new Set(["subid", "p1"]);

function partnerId(href) {
  const u = new URL(href);
  const token = u.pathname.split("/").filter(Boolean).pop() ?? "";
  return `ad-${u.hostname.split(".")[0]}-${token.slice(0, 4)}`.toLowerCase();
}
function walk(dir, out = []) {
  for (const n of readdirSync(dir)) {
    const p = join(dir, n);
    statSync(p).isDirectory() ? walk(p, out) : p.endsWith(".mdx") && out.push(p);
  }
  return out;
}

const files = [...walk("content"), "src/config/offers.ts", "src/config/ads.ts"];
// Адреса, которых нет в исходниках как текста (баннер в MDX держит только id).
const EXTRA = ["https://gettracker.net/6aba953412a92"];
const map = {};
for (const f of [...files, null]) {
  const found = f ? (readFileSync(f, "utf8").match(RE) ?? []) : EXTRA;
  for (const raw of found) {
    const u = new URL(raw.replace(/&amp;/g, "&"));
    for (const k of [...u.searchParams.keys()]) if (SKIP_PARAMS.has(k)) u.searchParams.delete(k);
    const id = partnerId(u.toString());
    const url = u.toString();
    if (map[id] && map[id] !== url) {
      console.error(`gen-partners: коллизия id ${id}: ${map[id]} vs ${url}`);
      process.exit(1);
    }
    map[id] = url;
  }
}
const sorted = Object.fromEntries(Object.entries(map).sort(([a], [b]) => a.localeCompare(b)));
writeFileSync("functions/partners.json", JSON.stringify(sorted, null, 2) + "\n");
console.log(`gen-partners: ${Object.keys(sorted).length} ссылок → functions/partners.json`);
