// Сверка источников с PubMed: npm run pubmed:sync после добавления или правки sources.
// Пишет src/data/pubmed.json; тест tests/content/citations.test.ts работает по нему без сети.
import fs from "node:fs";
import path from "node:path";

const ROOT = path.join(import.meta.dirname, "..");
const files = fs
  .readdirSync(path.join(ROOT, "content"), { recursive: true })
  .filter((f) => String(f).endsWith(".mdx"));

const ids = { pubmed: new Set(), pmc: new Set() };
for (const f of files) {
  const text = fs.readFileSync(path.join(ROOT, "content", String(f)), "utf8");
  for (const [, id] of text.matchAll(/pubmed\.ncbi\.nlm\.nih\.gov\/(\d+)/g)) ids.pubmed.add(id);
  for (const [, id] of text.matchAll(/\/(PMC\d+)/g)) ids.pmc.add(id);
}

// E-utilities изредка отвечает 502 — повторяем
async function summary(db, id) {
  for (let attempt = 1; ; attempt++) {
    const res = await fetch("https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esummary.fcgi", {
      method: "POST",
      body: new URLSearchParams({ db, retmode: "json", id: id.join(",") }),
    });
    if (res.ok) return res.json();
    if (attempt === 5) throw new Error(`PubMed ${res.status}`);
    await new Promise((ok) => setTimeout(ok, 2000 * attempt));
  }
}

const records = {};
for (const db of ["pubmed", "pmc"]) {
  const list = [...ids[db]].map((id) => id.replace("PMC", "")).sort((a, b) => a - b);
  for (let i = 0; i < list.length; i += 150) {
    const { result } = await summary(db, list.slice(i, i + 150));
    for (const uid of result.uids ?? []) {
      const r = result[uid];
      if (r.error) continue;
      records[db === "pmc" ? `PMC${uid}` : uid] = {
        author: r.authors?.[0]?.name ?? "",
        // У книжных записей (NCBI Bookshelf) название лежит в booktitle
        title: r.title || r.booktitle || "",
        year: Number(String(r.pubdate).slice(0, 4)),
        types: r.pubtype ?? [],
      };
    }
    await new Promise((ok) => setTimeout(ok, 500));
  }
}

const checked = new Date().toISOString().slice(0, 10);
fs.writeFileSync(
  path.join(ROOT, "src/data/pubmed.json"),
  JSON.stringify({ checked, records }, null, 1) + "\n",
);
console.log(`Записей PubMed: ${Object.keys(records).length}, дата сверки ${checked}`);
