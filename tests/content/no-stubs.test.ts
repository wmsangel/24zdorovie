import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import matter from "gray-matter";
import { describe, expect, it } from "vitest";

// Правило сети от 08.12.2026: в прод не выходят заглушки, демо-данные и пометки
// «заменить до запуска». Проверяем видимый текст всех материалов (заголовки,
// описания, FAQ и тело страниц), чтобы сборка падала, а не пропускала.
function mdx(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return mdx(path);
    return path.endsWith(".mdx") ? [path] : [];
  });
}

const STUB_WORDS = [
  /lorem ipsum/i,
  /\bTODO\b/,
  /\bFIXME\b/,
  /\bTBD\b/,
  /coming soon/i,
  /скоро появится/i,
  /\(placeholder\)/i,
  /demo data/i,
  /демо-?данные/i,
  /sample data/i,
  /заменить до запуска/i,
  /replace before launch/i,
  /under construction/i,
];

const files = mdx("content");

describe("заглушки и демо-данные", () => {
  it("находит материалы", () => {
    expect(files.length).toBeGreaterThan(300);
  });

  it("в видимом тексте нет слов-заглушек", () => {
    const found: string[] = [];
    for (const file of files) {
      const { data, content } = matter(readFileSync(file, "utf8"));
      const visible = [
        data.title,
        data.description,
        data.lede,
        ...(Array.isArray(data.faq) ? data.faq.flatMap((f: { q?: string; a?: string }) => [f.q, f.a]) : []),
        content,
      ]
        .filter((x): x is string => typeof x === "string")
        .join("\n");
      for (const re of STUB_WORDS) {
        if (re.test(visible)) found.push(`${file}: ${re}`);
      }
    }
    expect(found).toEqual([]);
  });

  it("страница не содержит пустых разделов (заголовок без текста до следующего заголовка)", () => {
    const empty: string[] = [];
    for (const file of files) {
      const body = matter(readFileSync(file, "utf8")).content;
      const lines = body.split("\n");
      for (let i = 0; i < lines.length; i++) {
        const level = /^(#{2,3}) /.exec(lines[i])?.[1].length;
        if (!level) continue;
        let j = i + 1;
        while (j < lines.length && lines[j].trim() === "") j++;
        // Подзаголовок сразу под заголовком — нормально; пусто, если дальше конец
        // файла или заголовок того же или более высокого уровня.
        const next = j < lines.length ? /^(#{1,3}) /.exec(lines[j])?.[1].length : undefined;
        if (j >= lines.length || (next !== undefined && next <= level)) {
          empty.push(`${file}: ${lines[i]}`);
        }
      }
    }
    expect(empty).toEqual([]);
  });
});
