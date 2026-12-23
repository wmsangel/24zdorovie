"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { SITE, type Locale } from "@/config/site";
import { track } from "@/lib/track";
import { promoActive } from "@/lib/tg-promo";

/**
 * Проба «плашка с приглашением в Telegram-канал» (решение владельца 15.12.2026).
 * Не попап: узкая выезжающая плашка снизу, не перекрывает контент целиком.
 *
 * Правила пробы:
 *  — появляется через 20 с на странице или после прокрутки на 50 %;
 *  — не показывается на страницах инструментов (человек считает);
 *  — после закрытия или перехода молчит 7 дней (localStorage);
 *  — сама выключается по дате TG_PROMO_UNTIL (src/lib/tg-promo.ts) (деплой 19.12 + 7 дней), без ручного снятия;
 *  — события tg_promo_shown / cta_click{placement:"tg_slidein"} / tg_promo_closed, без ПДн.
 * Итог пробы — задача в CRM на 27.12.2026: подписчики до/после, клики, закрытия.
 */
const STORAGE_KEY = "tg-promo-hidden-until";
const HIDE_DAYS = 7;
const DELAY_MS = 20_000;

const COPY = {
  ru: {
    title: "Мы в Telegram",
    text: "Калькуляторы, разборы и проверенные источники — коротко, без мифов.",
    cta: "Подписаться",
    close: "Закрыть",
  },
  en: {
    title: "We are on Telegram",
    text: "Calculators, explainers and cited sources — short, no myths.",
    cta: "Subscribe",
    close: "Close",
  },
} as const;

function hiddenNow(): boolean {
  try {
    const until = Number(window.localStorage.getItem(STORAGE_KEY) || 0);
    return until > Date.now();
  } catch {
    return false;
  }
}

function hideFor(days: number) {
  try {
    window.localStorage.setItem(STORAGE_KEY, String(Date.now() + days * 86_400_000));
  } catch {
    /* localStorage недоступен — просто не запоминаем */
  }
}

export function TgSlideIn({ locale }: { locale: Locale }) {
  const pathname = usePathname() || "";
  const [visible, setVisible] = useState(false);
  const eligible = promoActive() && !pathname.includes("/tools/");
  const t = COPY[locale];
  const href = locale === "ru" ? SITE.social.telegramRu : SITE.social.telegramEn;

  useEffect(() => {
    if (!eligible || hiddenNow()) return;
    let done = false;
    const show = () => {
      if (done || hiddenNow()) return;
      done = true;
      setVisible(true);
      track("tg_promo_shown", { placement: "slidein", locale });
    };
    const timer = window.setTimeout(show, DELAY_MS);
    const onScroll = () => {
      const h = document.documentElement;
      const max = h.scrollHeight - h.clientHeight;
      if (max > 0 && h.scrollTop / max >= 0.5) show();
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("scroll", onScroll);
    };
  }, [eligible, locale]);

  if (!eligible || !visible) return null;

  return (
    <aside
      aria-label={t.title}
      className="tg-slidein fixed bottom-20 left-4 right-4 z-[41] rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-4 shadow-lg sm:bottom-4 sm:right-auto sm:max-w-sm print:hidden"
    >
      <button
        type="button"
        onClick={() => {
          hideFor(HIDE_DAYS);
          track("tg_promo_closed", { placement: "slidein", locale });
          setVisible(false);
        }}
        aria-label={t.close}
        className="absolute right-1 top-1 inline-flex h-11 w-11 items-center justify-center rounded-full text-xl leading-none text-[var(--ink-faint)] hover:bg-[var(--brand-tint)]"
      >
        ×
      </button>
      <p className="m-0 pr-10 text-base font-semibold text-[var(--ink)]">{t.title}</p>
      <p className="mb-3 mt-1 pr-6 text-[0.92rem] text-[var(--ink-soft)]">{t.text}</p>
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => {
          hideFor(HIDE_DAYS);
          track("cta_click", { placement: "tg_slidein", locale });
        }}
        className="inline-flex items-center gap-2 rounded-xl bg-[var(--brand-strong)] px-5 py-2.5 font-semibold text-[var(--surface)] no-underline hover:opacity-90"
      >
        {t.cta}
      </a>
    </aside>
  );
}
