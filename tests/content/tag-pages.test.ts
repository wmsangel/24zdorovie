import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { describe, expect, it } from "vitest";
import { REFERENCE } from "../../src/config/reference";
import { getTool } from "../../src/config/tools";

const ROOT = path.join(__dirname, "../..", "content");
const read = (file: string) => matter(fs.readFileSync(file, "utf8")).data;

const pages = ["ru", "en"].flatMap((locale) =>
  fs
    .readdirSync(path.join(ROOT, "tags", locale))
    .map((f) => ({ file: `${locale}/${f}`, locale, data: read(path.join(ROOT, "tags", locale, f)) })),
);

const tagsOf = (href: string): string[] | null => {
  const [, locale, category, slug] = href.split("/");
  const file = path.join(ROOT, locale, category, `${slug}.mdx`);
  return fs.existsSync(file) ? ((read(file).tags ?? []) as string[]).map((t) => t.toLowerCase()) : null;
};

describe.each(pages)("тег-страница $file", ({ locale, data }) => {
  const items = (data.groups as { items: { href: string; note: string }[] }[]).flatMap((g) => g.items);

  it("ведёт на существующие статьи с этим тегом, без повторов", () => {
    const bad = items.filter((i) => !i.href.startsWith(`/${locale}/`) || !tagsOf(i.href)?.includes(data.tag));
    expect(bad.map((i) => i.href)).toEqual([]);
    expect(new Set(items.map((i) => i.href)).size).toBe(items.length);
  });

  it("у каждого ответа есть источник из списка", () => {
    const urls = (data.sources as { url: string }[]).map((s) => s.url);
    expect((data.findings as { url: string }[]).filter((f) => !urls.includes(f.url))).toEqual([]);
    expect(data.findings.length).toBeGreaterThanOrEqual(3);
  });

  it("ссылки на инструменты и справочник живые, заголовки в пределах сниппета", () => {
    for (const href of data.related as string[]) {
      const [, l, section, slug] = href.split("/");
      expect(l).toBe(locale);
      expect(section === "tools" ? getTool(slug) : REFERENCE.find((r) => r.slug === slug), href).toBeTruthy();
    }
    expect(data.title.length).toBeLessThanOrEqual(60);
    expect(data.description.length).toBeGreaterThanOrEqual(120);
    expect(data.description.length).toBeLessThanOrEqual(165);
  });
});
