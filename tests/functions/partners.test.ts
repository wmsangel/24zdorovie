import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { partnerId } from "../../src/lib/partner";

const ROOT = join(__dirname, "../..");
const PARTNERS = JSON.parse(
  readFileSync(join(ROOT, "functions/partners.json"), "utf8")
) as Record<string, string>;

describe("partners.json", () => {
  it("has no duplicate ids", () => {
    const ids = Object.keys(PARTNERS);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("every id matches partnerId(url)", () => {
    for (const [id, url] of Object.entries(PARTNERS)) {
      expect(partnerId(url)).toBe(id);
    }
  });

  it("every URL starts with https://", () => {
    for (const url of Object.values(PARTNERS)) {
      expect(url.startsWith("https://")).toBe(true);
    }
  });

  it("URLs do not embed subid= or p1=", () => {
    for (const [id, url] of Object.entries(PARTNERS)) {
      expect(url.includes("subid="), id).toBe(false);
      expect(url.includes("p1="), id).toBe(false);
    }
  });
});
