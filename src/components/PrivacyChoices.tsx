"use client";

import { useSyncExternalStore } from "react";
import { CONSENT_KEY } from "@/lib/consent";
import { track } from "@/lib/track";
import type { Locale } from "@/config/site";

/**
 * Переключатель аналитики и рекламных cookies в футере: выбор можно менять в любой
 * момент. Хранится только в localStorage этого браузера. Сигнал GPC сильнее выбора:
 * при включённом GPC отказ действует всегда. В ЕЭЗ, Великобритании и Швейцарии
 * аналитика и реклама без cookies по умолчанию (см. privacy), переключатель там
 * лишь запоминает выбор.
 */
const EVT = "24zdorovie-consent-change";
const subscribe = (cb: () => void) => {
  window.addEventListener(EVT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(EVT, cb);
    window.removeEventListener("storage", cb);
  };
};
const readDenied = () => {
  try {
    return localStorage.getItem(CONSENT_KEY) === "denied";
  } catch {
    return false;
  }
};
const readGpc = () => (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl === true;
const noSubscribe = () => () => {};

export function PrivacyChoices({ locale }: { locale: Locale }) {
  // На сервере и при гидратации — значения по умолчанию, реальные подставляются после.
  const gpc = useSyncExternalStore(noSubscribe, readGpc, () => false);
  const denied = useSyncExternalStore(subscribe, readDenied, () => false);

  const off = gpc || denied;
  const ru = locale === "ru";

  function toggle() {
    const next = !denied;
    const v = next ? "denied" : "granted";
    try {
      if (next) localStorage.setItem(CONSENT_KEY, "denied");
      else localStorage.removeItem(CONSENT_KEY);
    } catch {
      /* выбор не сохранится, но на этой странице применим */
    }
    const w = window as unknown as { gtag?: (...a: unknown[]) => void };
    if (!gpc && w.gtag) {
      w.gtag("consent", "update", { ad_storage: v, ad_user_data: v, ad_personalization: v, analytics_storage: v });
    }
    window.dispatchEvent(new Event(EVT));
    track("consent_choice", { state: v, item: v });
  }

  return (
    <p className="flex flex-wrap items-center gap-x-3 gap-y-1">
      <span>
        {ru ? "Аналитика и реклама с cookies: " : "Analytics and ad cookies: "}
        <strong>{off ? (ru ? "выключены" : "off") : ru ? "включены" : "on"}</strong>
        {gpc ? (ru ? " (сигнал GPC браузера)" : " (browser GPC signal)") : ""}
      </span>
      {gpc ? null : (
        <button
          type="button"
          onClick={toggle}
          className="min-h-11 underline underline-offset-2 hover:text-[var(--ink)]"
        >
          {denied ? (ru ? "Включить" : "Turn on") : ru ? "Выключить" : "Turn off"}
        </button>
      )}
    </p>
  );
}
