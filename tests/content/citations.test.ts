import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { describe, expect, it } from "vitest";
import { pubmedId, pubmedRecord } from "../../src/lib/evidence";

// Защита от выдуманных и перепутанных ссылок: в 12.2026 нашлось около 70 PMID,
// ведущих на посторонние статьи. Новый источник: npm run pubmed:sync.
const ROOT = path.join(__dirname, "../..", "content");

const sources = fs
  .readdirSync(ROOT, { recursive: true })
  .map(String)
  .filter((f) => f.endsWith(".mdx"))
  .flatMap((file) =>
    ((matter(fs.readFileSync(path.join(ROOT, file), "utf8")).data.sources ?? []) as {
      title: string;
      url: string;
    }[]).map((s) => ({ file, ...s })),
  )
  .filter((s) => pubmedId(s.url));

const fold = (s: string) =>
  s.normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase().replace(/’/g, "'");
// Без конечной «s»: antidepressant и antidepressants — одно слово
const words = (s: string) => new Set((fold(s).match(/[a-z0-9]{4,}/g) ?? []).map((w) => w.replace(/s$/, "")));

/** Совпадает ли подпись источника с записью PubMed: по названию или по первому автору и году. */
function matches(title: string, record: NonNullable<ReturnType<typeof pubmedRecord>>) {
  const real = [...words(record.title)];
  const ours = words(title);
  const cover = real.filter((w) => ours.has(w)).length / (real.length || 1);
  if (cover >= 0.85) return true;
  const years = (title.match(/\b(19|20)\d\d\b/g) ?? []).map(Number);
  const byYear = !years.length || years.some((y) => Math.abs(y - record.year) <= 1);
  // Сокращённое название: часть нашей подписи почти целиком входит в настоящее
  const short = title.split(". ").some((part) => {
    const w = [...words(part)];
    return w.length >= 4 && w.filter((x) => real.includes(x)).length / w.length >= 0.75;
  });
  if (short && byYear) return true;
  const surname = fold(record.author).replace(/ [a-z]{1,4}$/, "");
  const byAuthor =
    surname.length > 1 && new RegExp(`(^|[^a-z])${surname.replace(/[()]/g, "\\$&")}([^a-z]|$)`).test(fold(title));
  return cover >= 0.2 && byAuthor && byYear;
}

// Записи, где PubMed называет автора и название иначе, чем принято цитировать
const MANUAL = new Set(["20669500"]); // IOM, Weight Gain During Pregnancy: книга без названия статьи

describe("ссылки на PubMed", () => {
  it("есть что проверять", () => {
    expect(sources.length).toBeGreaterThan(500);
  });

  it("у каждой ссылки есть сверенная запись", () => {
    const missing = sources.filter((s) => !pubmedRecord(s.url)).map((s) => `${s.file}: ${s.url}`);
    expect(missing).toEqual([]);
  });

  it("подпись источника совпадает с тем, что лежит по ссылке", () => {
    const wrong = sources
      .filter((s) => {
        const r = pubmedRecord(s.url);
        return r && !MANUAL.has(pubmedId(s.url)!) && !matches(s.title, r);
      })
      .map((s) => `${s.file}: ${s.url}\n  у нас: ${s.title}\n  там: ${pubmedRecord(s.url)!.title}`);
    expect(wrong).toEqual([]);
  });

  it("нет отозванных работ", () => {
    const retracted = sources.filter((s) => pubmedRecord(s.url)?.types.includes("Retracted Publication"));
    expect(retracted.map((s) => `${s.file}: ${s.url}`)).toEqual([]);
  });
});
