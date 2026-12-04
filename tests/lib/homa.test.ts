import { describe, expect, it } from "vitest";
import {
  GLUCOSE_MMOL_MAX,
  GLUCOSE_MMOL_MIN,
  HOMA_DENOM_MGDL,
  INSULIN_MICROIU_MAX,
  INSULIN_MICROIU_MIN,
  MGDL_PER_MMOL,
  PMOL_PER_MICROIU,
  homaBand,
  homaIr,
  toMicroIuInsulin,
  toMmolGlucose,
  validate,
} from "../../src/lib/homa";

const close = (a: number, b: number) => expect(a).toBeCloseTo(b, 6);

describe("toMmolGlucose", () => {
  it("passes mmol/L through", () => close(toMmolGlucose(5, "mmol"), 5));
  it("converts mg/dL to mmol/L", () => close(toMmolGlucose(90, "mgdl"), 90 / MGDL_PER_MMOL));
  it("NaN input stays NaN", () => expect(toMmolGlucose(NaN, "mmol")).toBeNaN());
});

describe("toMicroIuInsulin", () => {
  it("passes µIU/mL through", () => close(toMicroIuInsulin(9, "microiu"), 9));
  it("converts pmol/L with 6.945 factor", () =>
    close(toMicroIuInsulin(9 * PMOL_PER_MICROIU, "pmol"), 9));
  it("NaN input stays NaN", () => expect(toMicroIuInsulin(NaN, "pmol")).toBeNaN());
});

describe("homaIr", () => {
  it("5.0 mmol/L × 9 µIU/mL / 22.5 = 2.0", () => close(homaIr(5, 9), 2));
  it("mg/dL path: 90 × 9 / 405 ≈ 2.0", () => {
    const mmol = toMmolGlucose(90, "mgdl");
    close(homaIr(mmol, 9), (90 * 9) / HOMA_DENOM_MGDL);
    close(homaIr(mmol, 9), 2);
  });
  it("zero glucose → NaN", () => expect(homaIr(0, 9)).toBeNaN());
  it("negative insulin → NaN", () => expect(homaIr(5, -1)).toBeNaN());
  it("NaN inputs → NaN", () => {
    expect(homaIr(NaN, 9)).toBeNaN();
    expect(homaIr(5, NaN)).toBeNaN();
  });
});

describe("homaBand", () => {
  it("below typical research threshold", () => expect(homaBand(1.2)).toBe("below"));
  it("around threshold band", () => {
    expect(homaBand(2)).toBe("around");
    expect(homaBand(3)).toBe("around");
  });
  it("above threshold band", () => expect(homaBand(3.1)).toBe("above"));
});

describe("validate", () => {
  it("accepts classic example in mmol + µIU", () => {
    const r = validate(5, "mmol", 9, "microiu");
    expect(r.ok).toBe(true);
    if (r.ok) {
      close(r.value, 2);
      expect(r.band).toBe("around");
    }
  });

  it("same result from mg/dL glucose", () => {
    const r = validate(90, "mgdl", 9, "microiu");
    expect(r.ok).toBe(true);
    if (r.ok) close(r.value, 2);
  });

  it("same result from pmol/L insulin", () => {
    const r = validate(5, "mmol", 9 * PMOL_PER_MICROIU, "pmol");
    expect(r.ok).toBe(true);
    if (r.ok) close(r.value, 2);
  });

  it("rejects glucose below range", () => {
    const r = validate(GLUCOSE_MMOL_MIN - 0.1, "mmol", 9, "microiu");
    expect(r).toEqual({ ok: false, error: "glucose_range" });
  });

  it("rejects glucose above range", () => {
    const r = validate(GLUCOSE_MMOL_MAX + 1, "mmol", 9, "microiu");
    expect(r).toEqual({ ok: false, error: "glucose_range" });
  });

  it("rejects insulin below range", () => {
    const r = validate(5, "mmol", INSULIN_MICROIU_MIN - 0.1, "microiu");
    expect(r).toEqual({ ok: false, error: "insulin_range" });
  });

  it("rejects insulin above range", () => {
    const r = validate(5, "mmol", INSULIN_MICROIU_MAX + 1, "microiu");
    expect(r).toEqual({ ok: false, error: "insulin_range" });
  });

  it("rejects NaN", () => {
    expect(validate(NaN, "mmol", 9, "microiu")).toEqual({ ok: false, error: "invalid" });
  });

  it("rejects negative and zero", () => {
    expect(validate(-5, "mmol", 9, "microiu")).toEqual({ ok: false, error: "invalid" });
    expect(validate(5, "mmol", 0, "microiu")).toEqual({ ok: false, error: "invalid" });
  });

  it("range bounds inclusive", () => {
    expect(validate(GLUCOSE_MMOL_MIN, "mmol", INSULIN_MICROIU_MIN, "microiu").ok).toBe(true);
    expect(validate(GLUCOSE_MMOL_MAX, "mmol", INSULIN_MICROIU_MAX, "microiu").ok).toBe(true);
  });
});
