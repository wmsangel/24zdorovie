import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { goSig, goUrl, GO_TOKEN_TTL_S } from "../../src/lib/gotoken";

const ROOT = join(__dirname, "../..");

function grab(src: string, re: RegExp): string | undefined {
  return (src.match(re) || [])[1];
}

function mwSig(salt: string, id: string, slug: string, q: string, t: string): string {
  const f = (str: string, seed: number) => {
    let h = seed >>> 0;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 0x01000193) >>> 0;
    }
    return h >>> 0;
  };
  const s = `${salt}|${id}|${slug}|${q}|${t}`;
  const r = s.split("").reverse().join("");
  return f(s, 0x811c9dc5).toString(36) + f(r, 0x9747b28c).toString(36);
}

describe("gotoken sync client ↔ middleware", () => {
  const ts = readFileSync(join(ROOT, "src/lib/gotoken.ts"), "utf8");
  const mw = readFileSync(join(ROOT, "functions/_middleware.js"), "utf8");
  const saltTs = grab(ts, /const SALT = "([^"]+)"/);
  const saltMw = grab(mw, /const GO_SALT = "([^"]+)"/);

  it("salt matches", () => {
    expect(saltTs).toBeTruthy();
    expect(saltTs).toBe(saltMw);
  });

  it("TTL is 900s on both sides", () => {
    expect(GO_TOKEN_TTL_S).toBe(900);
    expect(mw).toMatch(/const GO_TTL_S = 900/);
  });

  it("fnv constants present in both files", () => {
    for (const needle of ["0x811c9dc5", "0x9747b28c", "0x01000193", "${id}|${slug}|${q}|${t}"]) {
      expect(ts.includes(needle)).toBe(true);
      expect(mw.includes(needle)).toBe(true);
    }
  });

  it("client goSig matches middleware algorithm", () => {
    const id = "amazon-search";
    const slug = "en_x";
    const q = "kettlebell";
    const t = "abc";
    expect(goSig(id, slug, q, t)).toBe(mwSig(saltMw!, id, slug, q, t));
  });

  it("goUrl embeds signature accepted by middleware goSig", () => {
    const id = "amazon-B08N5WRWNW";
    const slug = "en_tools_bmi-calculator";
    const url = goUrl(id, slug, "", Date.now());
    const u = new URL(url, "https://24zdorovie.com");
    const t = u.searchParams.get("t")!;
    const k = u.searchParams.get("k")!;
    expect(k).toBe(goSig(id, slug, "", t));
    expect(k).toBe(mwSig(saltMw!, id, slug, "", t));
  });
});
