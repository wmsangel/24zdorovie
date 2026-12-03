"use client";

import { useSyncExternalStore } from "react";
import { isNewYearSeason } from "@/lib/season";

/**
 * Лёгкое новогоднее оформление: тонкая праздничная линия сверху и медленный
 * снег (14 снежинок на CSS). Появляется только в сезон (src/lib/season.ts) и
 * только после монтирования — на сервере и в статическом HTML его нет, значит,
 * нет ни CLS, ни расхождения гидратации. Фиксированный слой с pointer-events:none
 * не перекрывает клики. При prefers-reduced-motion снег не рисуется.
 * Предпросмотр вне сезона: добавьте к адресу ?ny=preview.
 */
const FLAKES = Array.from({ length: 14 }, (_, i) => ({
  left: (i * 7.3 + 3) % 96,
  size: 6 + ((i * 5) % 7),
  dur: 11 + ((i * 3) % 9),
  delay: -((i * 2.3) % 12),
}));

// Состояние читается из браузера (дата, язык, предпочтение анимации); на сервере
// всегда "off", поэтому статический HTML чист. Строка примитивна — снимок стабилен.
const subscribe = () => () => {};
function snapshot(): "off" | "snow" | "still" {
  const preview = new URLSearchParams(location.search).get("ny") === "preview";
  if (!preview && !isNewYearSeason(new Date(), document.documentElement.lang)) return "off";
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "still" : "snow";
}

export function NewYearDecor() {
  const mode = useSyncExternalStore(subscribe, snapshot, () => "off" as const);
  const on = mode !== "off";
  const still = mode === "still";

  if (!on) return null;
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-x-0 top-0 z-[60] overflow-x-clip">
      <div
        className="h-[3px] w-full"
        style={{ background: "repeating-linear-gradient(90deg,#c0392b 0 18px,#f4f1e8 18px 24px,#2e7d4f 24px 42px,#f4f1e8 42px 48px)" }}
      />
      {!still && (
        <div className="relative h-0">
          {FLAKES.map((f, i) => (
            <span
              key={i}
              className="ny-flake absolute top-0 rounded-full bg-white/80"
              style={{
                left: `${f.left}%`,
                width: f.size,
                height: f.size,
                animation: `ny-fall ${f.dur}s linear ${f.delay}s infinite`,
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}
