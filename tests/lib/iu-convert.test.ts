import { describe, expect, it } from "vitest";
import { convertIu } from "../../src/lib/iu-convert";

const close = (a: number, b: number) => expect(a).toBeCloseTo(b, 6);

describe("convertIu (NIH ODS factors)", () => {
  it("vitamin D: 1000 IU = 25 mcg = 0.025 mg", () => {
    const r = convertIu("d", 1000, "iu");
    close(r.mcg, 25);
    close(r.mg, 0.025);
  });
  it("vitamin D: 25 mcg = 1000 IU", () => close(convertIu("d", 25, "mcg").iu, 1000));
  it("vitamin A retinol: 5000 IU = 1500 mcg RAE", () => close(convertIu("a_retinol", 5000, "iu").mcg, 1500));
  it("vitamin A beta-carotene supplement: 5000 IU = 750 mcg RAE", () =>
    close(convertIu("a_bcarotene_supp", 5000, "iu").mcg, 750));
  it("vitamin A beta-carotene food: 5000 IU = 250 mcg RAE", () =>
    close(convertIu("a_bcarotene_food", 5000, "iu").mcg, 250));
  it("vitamin E natural: 400 IU = 268 mg", () => close(convertIu("e_natural", 400, "iu").mg, 268));
  it("vitamin E synthetic: 400 IU = 360 mg", () => close(convertIu("e_synthetic", 400, "iu").mg, 360));
  it("vitamin E: NIH upper limit 1000 mg = ~1500 IU natural, ~1100 IU synthetic", () => {
    expect(Math.round(convertIu("e_natural", 1000, "mg").iu / 100) * 100).toBe(1500);
    expect(Math.round(convertIu("e_synthetic", 1000, "mg").iu / 100) * 100).toBe(1100);
  });
  it("vitamin E: 100 mg back to IU", () => {
    close(convertIu("e_natural", 100, "mg").iu, 100 / 0.67);
    close(convertIu("e_synthetic", 100, "mg").iu, 100 / 0.9);
  });
  it("invalid input gives NaN", () => {
    expect(convertIu("d", -1, "iu").iu).toBeNaN();
    expect(convertIu("d", NaN, "mg").mcg).toBeNaN();
  });
});
