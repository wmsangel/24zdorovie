import { describe, expect, it } from "vitest";
import { TG_PROMO_UNTIL, promoActive } from "../../src/lib/tg-promo";

describe("плашка Telegram: пробное окно", () => {
  it("включена в день деплоя 19.12.2026", () => {
    expect(promoActive(new Date("2026-12-19T12:00:00+06:00").getTime())).toBe(true);
  });
  it("выключается сама после конца окна", () => {
    expect(promoActive(new Date(TG_PROMO_UNTIL).getTime() + 1000)).toBe(false);
    expect(promoActive(new Date("2027-02-01T00:00:00Z").getTime())).toBe(false);
  });
});
