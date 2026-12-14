import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { goUrl } from "../../src/lib/gotoken";

type OnRequest = (ctx: {
  request: Request;
  next: () => Promise<Response> | Response;
  waitUntil: (p: Promise<unknown>) => void;
}) => Promise<Response>;

const ROOT = join(__dirname, "../..");
const PARTNERS = JSON.parse(
  readFileSync(join(ROOT, "functions/partners.json"), "utf8")
) as Record<string, string>;

const CHROME =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36";
const SAFARI_IOS15 =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 15_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/15.0 Mobile/15E148 Safari/604.1";
const GOOGLEBOT = "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)";
const CURL = "curl/8.0.0";

let onRequest: OnRequest;
const reports: { outcome: string; item: string }[] = [];
let lastFetchInit: RequestInit | null = null;

function clickHeaders(extra: Record<string, string> = {}): HeadersInit {
  return {
    "user-agent": CHROME,
    "sec-fetch-mode": "navigate",
    "sec-fetch-dest": "document",
    "sec-fetch-site": "same-origin",
    "sec-fetch-user": "?1",
    referer: "https://24zdorovie.com/en/tools/bmi-calculator/",
    ...extra,
  };
}

function goReq(pathAndQuery: string, headers?: HeadersInit) {
  return new Request(`https://24zdorovie.com${pathAndQuery}`, { headers });
}

async function call(
  pathAndQuery: string,
  headers?: HeadersInit,
  nextImpl: () => Response = () => new Response("next", { status: 200 })
) {
  const waited: Promise<unknown>[] = [];
  const res = await onRequest({
    request: goReq(pathAndQuery, headers),
    next: async () => nextImpl(),
    waitUntil: (p) => {
      waited.push(p);
    },
  });
  await Promise.all(waited);
  return res;
}

beforeAll(async () => {
  const raw = readFileSync(join(ROOT, "functions/_middleware.js"), "utf8");
  const patched = raw.replace(
    'import PARTNERS from "./partners.json";',
    `const PARTNERS = ${JSON.stringify(PARTNERS)};`
  );
  // Vitest/Vite не импортирует из /tmp — пишем рядом с тестом (runtime-only).
  const out = join(__dirname, "_middleware.runtime.mjs");
  writeFileSync(out, patched);
  ({ onRequest } = (await import(`${pathToFileURL(out).href}?t=${Date.now()}`)) as {
    onRequest: OnRequest;
  });
});

afterEach(() => {
  reports.length = 0;
  lastFetchInit = null;
  vi.unstubAllGlobals();
});

function stubFetch() {
  vi.stubGlobal(
    "fetch",
    vi.fn(async (_url: string, init?: RequestInit) => {
      lastFetchInit = init ?? null;
      try {
        const body = JSON.parse(String(init?.body ?? "{}")) as {
          e?: string;
          d?: { outcome?: string; item?: string };
        };
        if (body.e === "go_hit" && body.d) {
          reports.push({ outcome: body.d.outcome ?? "", item: body.d.item ?? "" });
        }
      } catch {
        /* ignore */
      }
      return new Response("ok", { status: 204 });
    })
  );
}

describe("/go amazon happy path", () => {
  it("fresh token + full click headers → 302 amazon ASIN with tag and ascsubtag", async () => {
    stubFetch();
    const slug = "en_tools_bmi-calculator";
    const id = "amazon-B08N5WRWNW";
    const url = goUrl(id, slug);
    const res = await call(url, clickHeaders());
    expect(res.status).toBe(302);
    const loc = res.headers.get("Location")!;
    expect(loc).toContain("https://www.amazon.com/dp/B08N5WRWNW");
    expect(loc).toContain("tag=24zdorovie-20");
    expect(loc).toContain(`ascsubtag=24zdorovie-${slug}`);
    expect(reports[0]?.outcome).toBe("click");
    const h = lastFetchInit?.headers as Record<string, string>;
    expect(h["User-Agent"]).toBe("24zdorovie-go/1.0");
    expect(h.Origin).toBe("https://24zdorovie.com");
  });

  it("amazon-search → 302 /s?k= with tag", async () => {
    stubFetch();
    const slug = "en_weight_insulin-resistance";
    const url = goUrl("amazon-search", slug, "kettlebell");
    const res = await call(url, clickHeaders());
    expect(res.status).toBe(302);
    const loc = res.headers.get("Location")!;
    expect(loc.startsWith("https://www.amazon.com/s?k=")).toBe(true);
    expect(loc).toContain("kettlebell");
    expect(loc).toContain("tag=24zdorovie-20");
    expect(loc).toContain(`ascsubtag=24zdorovie-${slug}`);
    expect(reports[0]?.outcome).toBe("click");
  });
});

describe("/go partners.json ids", () => {
  for (const id of Object.keys(PARTNERS)) {
    it(`${id} → 302 with subid or p1`, async () => {
      stubFetch();
      const slug = "ru_tools_bmi-calculator";
      const url = goUrl(id, slug);
      const res = await call(url, clickHeaders({ referer: "https://24zdorovie.com/ru/tools/bmi-calculator/" }));
      expect(res.status).toBe(302);
      const loc = res.headers.get("Location")!;
      const base = PARTNERS[id];
      expect(loc.startsWith(base)).toBe(true);
      if (base.includes("gettracker.net")) {
        expect(loc).toContain(`p1=24zdorovie-${slug}`);
      } else {
        expect(loc).toContain(`subid=24zdorovie-${slug}`);
      }
      expect(reports[0]?.outcome).toBe("click");
    });
  }
});

describe("/go 204 outcomes", () => {
  it("bare /go without token → 204 no-token", async () => {
    stubFetch();
    const res = await call("/go/amazon-B08N5WRWNW", clickHeaders());
    expect(res.status).toBe(204);
    expect(reports[0]?.outcome).toBe("no-token");
  });

  it("expired token → 204 no-token", async () => {
    stubFetch();
    const old = Date.now() - 16 * 60 * 1000;
    const url = goUrl("amazon-B08N5WRWNW", "en_x", "", old);
    const res = await call(url, clickHeaders());
    expect(res.status).toBe(204);
    expect(reports[0]?.outcome).toBe("no-token");
  });

  it("tampered q → 204 no-token", async () => {
    stubFetch();
    const url = goUrl("amazon-search", "en_x", "ok");
    const bad = url.replace("q=ok", "q=hacked");
    const res = await call(bad, clickHeaders());
    expect(res.status).toBe(204);
    expect(reports[0]?.outcome).toBe("no-token");
  });

  it("tampered s → 204 no-token", async () => {
    stubFetch();
    const url = goUrl("amazon-B08N5WRWNW", "en_good");
    const bad = url.replace("s=en_good", "s=en_evil");
    const res = await call(bad, clickHeaders());
    expect(res.status).toBe(204);
    expect(reports[0]?.outcome).toBe("no-token");
  });

  it("unknown ad- id → 204 unknown-id", async () => {
    stubFetch();
    const url = goUrl("ad-zzzzz-dead", "en_x");
    const res = await call(url, clickHeaders());
    expect(res.status).toBe(204);
    expect(reports[0]?.outcome).toBe("unknown-id");
  });

  it("foreign amazon id shape still needs token; bad id path not matched uses next — unknown pattern via ad", async () => {
    stubFetch();
    // id not in partners and not amazon-* ASIN pattern of 10 chars — middleware regex requires amazon-[A-Za-z0-9]{10}
    const res = await call("/go/not-a-partner", clickHeaders());
    // falls through to locale rule → 301 /ru/go/not-a-partner
    expect([301, 200]).toContain(res.status);
  });

  it("without Sec-Fetch-User → 204 no-user-gesture", async () => {
    stubFetch();
    const url = goUrl("amazon-B08N5WRWNW", "en_x");
    const h = clickHeaders();
    delete (h as Record<string, string>)["sec-fetch-user"];
    const res = await call(url, h);
    expect(res.status).toBe(204);
    expect(reports[0]?.outcome).toBe("no-user-gesture");
  });

  it("curl UA → 204 bot-ua", async () => {
    stubFetch();
    const url = goUrl("amazon-B08N5WRWNW", "en_x");
    const res = await call(url, { ...clickHeaders(), "user-agent": CURL });
    expect(res.status).toBe(204);
    expect(reports[0]?.outcome).toBe("bot-ua");
  });

  it("Sec-Purpose prefetch → 204 prefetch", async () => {
    stubFetch();
    const url = goUrl("amazon-B08N5WRWNW", "en_x");
    const res = await call(url, clickHeaders({ "sec-purpose": "prefetch" }));
    expect(res.status).toBe(204);
    expect(reports[0]?.outcome).toBe("prefetch");
  });

  it("Sec-Fetch-Mode no-cors → 204 not-navigation", async () => {
    stubFetch();
    const url = goUrl("amazon-B08N5WRWNW", "en_x");
    const res = await call(url, clickHeaders({ "sec-fetch-mode": "no-cors" }));
    expect(res.status).toBe(204);
    expect(reports[0]?.outcome).toBe("not-navigation");
  });

  it("Chrome without Sec-Fetch-* → 204 ua-mismatch", async () => {
    stubFetch();
    const url = goUrl("amazon-B08N5WRWNW", "en_x");
    const res = await call(url, {
      "user-agent": CHROME,
      referer: "https://24zdorovie.com/en/",
    });
    expect(res.status).toBe(204);
    expect(reports[0]?.outcome).toBe("ua-mismatch");
  });

  it("Googlebot → 204 bot-ua", async () => {
    stubFetch();
    const url = goUrl("amazon-B08N5WRWNW", "en_x");
    const res = await call(url, { ...clickHeaders(), "user-agent": GOOGLEBOT });
    expect(res.status).toBe(204);
    expect(reports[0]?.outcome).toBe("bot-ua");
  });
});

describe("/go legacy Safari iOS 15", () => {
  it("with own Referer and no Sec-Fetch-* → 302 click-legacy", async () => {
    stubFetch();
    const slug = "en_x";
    const url = goUrl("amazon-B08N5WRWNW", slug);
    const res = await call(url, {
      "user-agent": SAFARI_IOS15,
      referer: "https://24zdorovie.com/en/",
    });
    expect(res.status).toBe(302);
    expect(reports[0]?.outcome).toBe("click-legacy");
  });

  it("without Referer → 204 ua-mismatch", async () => {
    stubFetch();
    const url = goUrl("amazon-B08N5WRWNW", "en_x");
    const res = await call(url, { "user-agent": SAFARI_IOS15 });
    expect(res.status).toBe(204);
    expect(reports[0]?.outcome).toBe("ua-mismatch");
  });
});

describe("onRequest other routes", () => {
  it("/ → 302 locale", async () => {
    stubFetch();
    const res = await call("/", { "accept-language": "en-US,en;q=0.9" });
    expect(res.status).toBe(302);
    expect(res.headers.get("Location")).toBe("/en/");
  });

  it("/nutrition/x → 301 /ru/nutrition/x", async () => {
    stubFetch();
    const res = await call("/nutrition/x");
    expect(res.status).toBe(301);
    expect(res.headers.get("Location")).toBe("https://24zdorovie.com/ru/nutrition/x");
  });

  it("/rss → 301 /rss/ru.xml", async () => {
    stubFetch();
    const res = await call("/rss");
    expect(res.status).toBe(301);
    expect(res.headers.get("Location")).toContain("/rss/ru.xml");
  });

  it("/en/gut/leaky-gut/ → next()", async () => {
    stubFetch();
    const res = await call("/en/gut/leaky-gut/", clickHeaders(), () => new Response("ok-next", { status: 200 }));
    expect(res.status).toBe(200);
    expect(await res.text()).toBe("ok-next");
  });
});

describe("старые обложки .jpg → .webp", () => {
  it("нет файла (404) → 301 на .webp", async () => {
    const res = await call("/covers/chickpea-vegetable-stew.jpg", undefined, () => new Response("nf", { status: 404 }));
    expect(res.status).toBe(301);
    expect(res.headers.get("Location")).toBe("/covers/chickpea-vegetable-stew.webp");
  });
  it("файл есть → отдаётся как есть", async () => {
    const res = await call("/covers/a.jpg", undefined, () => new Response("img", { status: 200 }));
    expect(res.status).toBe(200);
  });
  it(".webp не трогаем", async () => {
    const res = await call("/covers/a.webp", undefined, () => new Response("nf", { status: 404 }));
    expect(res.status).toBe(404);
  });
});

// 14.12: WebKit не шлёт Sec-Fetch-User вовсе — живые клики с iPhone и Mac Safari получали 204.
describe("/go WebKit без Sec-Fetch-User", () => {
  const WEBKIT: Record<string, string> = {
    "Safari macOS": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4 Safari/605.1.15",
    "Safari iOS": "Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4 Mobile/15E148 Safari/604.1",
    "Chrome iOS": "Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/123.0 Mobile/15E148 Safari/604.1",
    "Firefox iPad": "Mozilla/5.0 (iPad; CPU OS 17_4 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) FxiOS/124.0 Mobile/15E148 Safari/605.1.15",
  };
  const headers = (ua: string, extra: Record<string, string> = {}) => {
    const h = clickHeaders({ "user-agent": ua, ...extra }) as Record<string, string>;
    delete h["sec-fetch-user"];
    return h;
  };

  for (const [name, ua] of Object.entries(WEBKIT)) {
    it(`${name}: same-origin и свежий токен → 302`, async () => {
      stubFetch();
      const res = await call(goUrl("amazon-B08N5WRWNW", "en_x"), headers(ua));
      expect(res.status).toBe(302);
      expect(reports[0]?.outcome).toBe("click");
    });
  }

  it("чужой сайт (cross-site, без своего Referer) → 204 no-referer", async () => {
    stubFetch();
    const res = await call(goUrl("amazon-B08N5WRWNW", "en_x"), headers(WEBKIT["Safari iOS"], { "sec-fetch-site": "cross-site", referer: "https://example.com/" }));
    expect(res.status).toBe(204);
    expect(reports[0]?.outcome).toBe("no-referer");
  });

  it("без токена → 204 no-token", async () => {
    stubFetch();
    const res = await call("/go/amazon-B08N5WRWNW?s=en_x", headers(WEBKIT["Safari iOS"]));
    expect(res.status).toBe(204);
    expect(reports[0]?.outcome).toBe("no-token");
  });
});
