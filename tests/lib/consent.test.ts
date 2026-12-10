import { describe, expect, it } from "vitest";
import { CONSENT_REQUIRED_REGIONS } from "../../src/config/site";
import { CONSENT_KEY, consentInitScript } from "../../src/lib/consent";

describe("согласие по регионам", () => {
  it("регионы: 27 стран ЕС + IS LI NO + GB + CH, без США/Канады/Австралии/России", () => {
    expect(CONSENT_REQUIRED_REGIONS).toHaveLength(32);
    for (const c of ["DE", "FR", "GB", "CH", "NO", "IS", "LI"]) expect(CONSENT_REQUIRED_REGIONS).toContain(c);
    for (const c of ["US", "CA", "AU", "RU", "KG"]) expect(CONSENT_REQUIRED_REGIONS).not.toContain(c);
  });

  it("скрипт: сначала общий default, затем региональный denied; GPC и сохранённый отказ читаются", () => {
    const s = consentInitScript();
    const first = s.indexOf("gtag('consent','default'");
    const second = s.indexOf("gtag('consent','default'", first + 1);
    expect(first).toBeGreaterThan(-1);
    expect(second).toBeGreaterThan(first);
    expect(s.slice(second)).toContain("region:[");
    expect(s.slice(second)).toContain("analytics_storage:'denied'");
    expect(s).toContain("navigator.globalPrivacyControl===true");
    expect(s).toContain(JSON.stringify(CONSENT_KEY));
  });
});
