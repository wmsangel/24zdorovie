import { describe, expect, it } from "vitest";
import { NEWYEAR_FROM, NEWYEAR_UNTIL, newYearScript } from "../../src/lib/newyear";

function run(now: number, stored: string | null = null): boolean {
  let shown = false;
  const document = {
    documentElement: { setAttribute: () => (shown = true), removeAttribute: () => (shown = false) },
    addEventListener: () => {},
  };
  const localStorage = { getItem: () => stored, setItem: () => {} };
  new Function("document", "localStorage", "Date", newYearScript())(document, localStorage, { now: () => now });
  return shown;
}

describe("новогодний баннер: окно показа", () => {
  const from = Date.parse(NEWYEAR_FROM);
  const until = Date.parse(NEWYEAR_UNTIL);
  it("виден с 24.12 по 10.01", () => {
    expect(run(from)).toBe(true);
    expect(run(until)).toBe(true);
  });
  it("не виден до и после", () => {
    expect(run(from - 1000)).toBe(false);
    expect(run(until + 1000)).toBe(false);
  });
  it("после крестика не возвращается", () => {
    expect(run(from, "1")).toBe(false);
  });
});
