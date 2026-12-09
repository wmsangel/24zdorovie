import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import matter from "gray-matter";
import { describe, expect, it } from "vitest";

// Сниппет в выдаче: заголовок обрезается около 60–66 знаков, описание около 160.
// Заголовки держим в 66, описания не длиннее 200 (часть старых ещё между 161 и 200).
function mdx(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return mdx(path);
    return path.endsWith(".mdx") ? [path] : [];
  });
}
const metas = mdx("content").map((file) => ({
  file,
  ...(matter(readFileSync(file, "utf8")).data as { title?: string; description?: string }),
}));

describe("длина сниппетов", () => {
  it("заголовки не длиннее 66 знаков", () => {
    expect(metas.filter((m) => String(m.title ?? "").length > 66).map((m) => m.file)).toEqual([]);
  });
  it("описания не длиннее 200 знаков", () => {
    expect(metas.filter((m) => String(m.description ?? "").length > 200).map((m) => m.file)).toEqual([]);
  });
});
