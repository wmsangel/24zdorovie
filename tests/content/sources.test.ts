import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import matter from "gray-matter";
import { describe, expect, it } from "vitest";

// Медицинский сайт: у каждой статьи, инструмента и карточки справочника есть
// источники и дата. Служебные страницы (content/pages) цифр не содержат.
function mdx(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return mdx(path);
    return path.endsWith(".mdx") ? [path] : [];
  });
}

const files = mdx("content").filter((f) => !f.startsWith(join("content", "pages")));

describe("источники и даты", () => {
  it("находит материалы", () => {
    expect(files.length).toBeGreaterThan(300);
  });

  it("у каждого материала есть источники с названием и https-ссылкой", () => {
    const bad = files.filter((file) => {
      const sources = matter(readFileSync(file, "utf8")).data.sources;
      return (
        !Array.isArray(sources) ||
        sources.length === 0 ||
        sources.some((s) => !s.title?.trim() || !/^https?:\/\//.test(s.url ?? ""))
      );
    });
    expect(bad).toEqual([]);
  });

  it("у каждого материала есть дата публикации или проверки", () => {
    const bad = files.filter((file) => {
      const { updated, date } = matter(readFileSync(file, "utf8")).data;
      return Number.isNaN(Date.parse(String(updated ?? date)));
    });
    expect(bad).toEqual([]);
  });

  it("нет известных мёртвых адресов источников (проверка 08.12.2026)", () => {
    const dead =
      /jcsm\.aasm\.org\/doi|who\.int\/publications\/i\/item\/(WHO-TRS|9241209356)|bda\.uk\.com\/resource\/leaky|vaccines\/schedules\/hcp\/imz|cold-versus-flu/;
    expect(files.filter((f) => dead.test(readFileSync(f, "utf8")))).toEqual([]);
  });
});
