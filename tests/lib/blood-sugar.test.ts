import { describe, expect, it } from "vitest";
import { A1C_ROWS, eag, ifccToPercent, mgdlToMmol, mmolToMgdl, percentToIfcc } from "../../src/lib/blood-sugar";

describe("blood-sugar", () => {
  it("глюкоза: 5,5 ммоль/л ≈ 99 мг/дл и обратно", () => {
    expect(Math.round(mmolToMgdl(5.5))).toBe(99);
    expect(mgdlToMmol(100).toFixed(1)).toBe("5.5");
  });
  it("HbA1c: 6,5% ≈ 48 ммоль/моль; 39 ммоль/моль ≈ 5,7%", () => {
    expect(Math.round(percentToIfcc(6.5))).toBe(48);
    expect(ifccToPercent(39).toFixed(1)).toBe("5.7");
  });
  it("eAG по ADAG: 7% → 154 мг/дл (8,6 ммоль/л)", () => {
    const e = eag(7);
    expect(Math.round(e.mgdl)).toBe(154);
    expect(e.mmol.toFixed(1)).toBe("8.6");
  });
  it("ряд A1c — от 4,0 до 14,0 с шагом 0,5", () => {
    expect(A1C_ROWS[0]).toBe(4);
    expect(A1C_ROWS[A1C_ROWS.length - 1]).toBe(14);
  });
});
