import { runInNewContext } from "node:vm";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ADS_IDLE_DELAY_MS, adsLoaderScript } from "../../src/lib/ads-loader";

type Handler = () => void;

function page() {
  const listeners = new Map<string, Set<Handler>>();
  const appended: { src: string }[] = [];
  const window = {
    addEventListener: (e: string, h: Handler) => {
      if (!listeners.has(e)) listeners.set(e, new Set());
      listeners.get(e)!.add(h);
    },
    removeEventListener: (e: string, h: Handler) => listeners.get(e)?.delete(h),
  };
  const document = {
    readyState: "loading",
    createElement: () => ({ src: "" }),
    head: { appendChild: (s: { src: string }) => appended.push(s) },
  };
  const fire = (e: string) => [...(listeners.get(e) ?? [])].forEach((h) => h());
  runInNewContext(adsLoaderScript("ca-pub-1"), { window, document, setTimeout, JSON });
  return { appended, fire };
}

describe("отложенная загрузка AdSense", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("до действия и до load скрипт не подключается", () => {
    const { appended } = page();
    vi.advanceTimersByTime(60_000);
    expect(appended).toHaveLength(0);
  });

  it("первое действие подключает скрипт один раз", () => {
    const { appended, fire } = page();
    fire("scroll");
    fire("pointerdown");
    fire("load");
    vi.advanceTimersByTime(ADS_IDLE_DELAY_MS + 5000);
    expect(appended).toHaveLength(1);
    expect(appended[0].src).toContain("adsbygoogle.js?client=ca-pub-1");
  });

  it("без действий — после load и паузы", () => {
    const { appended, fire } = page();
    fire("load");
    vi.advanceTimersByTime(ADS_IDLE_DELAY_MS - 1);
    expect(appended).toHaveLength(0);
    vi.advanceTimersByTime(1);
    expect(appended).toHaveLength(1);
  });
});
