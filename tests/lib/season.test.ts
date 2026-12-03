import { describe, expect, it } from "vitest";
import { isNewYearSeason } from "../../src/lib/season";

const at = (s: string) => new Date(`${s}T12:00:00`);

describe("isNewYearSeason", () => {
  it("off before 10 Dec", () => {
    expect(isNewYearSeason(at("2026-12-09"), "en")).toBe(false);
    expect(isNewYearSeason(at("2026-11-30"), "ru")).toBe(false);
  });
  it("on from 10 Dec through the holidays", () => {
    expect(isNewYearSeason(at("2026-12-10"), "en")).toBe(true);
    expect(isNewYearSeason(at("2026-12-31"), "ru")).toBe(true);
    expect(isNewYearSeason(at("2027-01-05"), "en")).toBe(true);
  });
  it("EN ends 10 Jan, RU ends 14 Jan", () => {
    expect(isNewYearSeason(at("2027-01-10"), "en")).toBe(true);
    expect(isNewYearSeason(at("2027-01-11"), "en")).toBe(false);
    expect(isNewYearSeason(at("2027-01-14"), "ru")).toBe(true);
    expect(isNewYearSeason(at("2027-01-15"), "ru")).toBe(false);
  });
  it("off in summer", () => expect(isNewYearSeason(at("2027-07-01"), "ru")).toBe(false));
});
