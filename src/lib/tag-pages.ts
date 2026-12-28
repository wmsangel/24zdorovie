// Собственное содержимое тег-страниц: content/tags/{locale}/*.mdx (только frontmatter).
// Нет файла — тег-страница остаётся простым списком карточек.
import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import type { Locale } from "@/config/site";

export type TagPage = {
  tag: string;
  title: string;
  description: string;
  updated: string;
  intro: string;
  groups: { title: string; items: { href: string; note: string }[] }[];
  findings: { q: string; a: string; url: string }[];
  related: string[];
  sources: { title: string; url: string }[];
};

export function getTagPage(locale: Locale, tag: string): TagPage | undefined {
  const dir = path.join(process.cwd(), "content", "tags", locale);
  if (!fs.existsSync(dir)) return undefined;
  return fs
    .readdirSync(dir)
    .map((f) => matter(fs.readFileSync(path.join(dir, f), "utf8")).data as TagPage)
    .find((p) => p.tag === tag.toLowerCase());
}
