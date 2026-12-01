import { partnerId } from "@/lib/partner";
import Image from "next/image";
import { AdSenseUnit } from "@/components/AdSenseUnit";
import {
  ADS,
  SLOTS,
  pickDirectBanner,
  pickHouseAd,
  type AdPlacement,
  type HouseAd,
} from "@/config/ads";
import type { Locale } from "@/config/site";
import { t } from "@/lib/i18n";

/**
 * Универсальное рекламное место.
 * Приоритет: прямой баннер → AdSense → плейсхолдер (только в dev).
 */
export function AdSlot({
  placement,
  locale,
  className = "",
  seed,
  houseOk = false,
}: {
  placement: AdPlacement;
  locale: Locale;
  className?: string;
  /** Ключ страницы (обычно слаг) — прокручивает домовые баннеры по сайту */
  seed?: string;
  /**
   * Кросс-промо сети (house-ad) показываем только там, где это разрешено явно —
   * на главной. Решение владельца 24.11.2026: сквозных ссылок на соседние сайты
   * в шаблоне всех страниц нет (риск схемы ссылок).
   */
  houseOk?: boolean;
}) {
  const spec = SLOTS[placement];
  const direct = pickDirectBanner(placement, locale);

  if (direct) {
    return (
      <aside
        className={`not-prose ${direct.mobileOnly ? "lg:hidden" : ""} ${className}`}
        aria-label={t(locale, "ad_label")}
      >
        <AdLabel locale={locale} />
        <a
          href={partnerId(direct.href) ? "#" : direct.href}
          data-go={partnerId(direct.href) ?? undefined}
          data-track={partnerId(direct.href) ? "affiliate_click" : undefined}
          data-track-offer={partnerId(direct.href) ? direct.id : undefined}
          data-track-network="admitad"
          data-track-placement={placement}
          rel={direct.sponsored ? "sponsored nofollow noopener" : "noopener"}
          target="_blank"
          style={{ maxWidth: direct.width }}
          className="mx-auto block overflow-hidden rounded-2xl border border-[var(--line)] shadow-[var(--shadow-soft)] transition-[box-shadow,border-color] duration-300 hover:border-[var(--brand)] hover:shadow-[var(--shadow-lift)]"
        >
          <Image
            src={direct.image}
            alt={direct.alt}
            width={direct.width}
            height={direct.height}
            className="h-auto w-full"
          />
        </a>
        {(direct.erid || direct.advertiser) && (
          <p className="mt-1 text-[0.62rem] leading-tight text-[var(--ink-faint)]">
            {[direct.advertiser, direct.erid && `erid: ${direct.erid}`]
              .filter(Boolean)
              .join(" · ")}
          </p>
        )}
      </aside>
    );
  }

  const house = houseOk ? pickHouseAd(placement, locale, seed) : undefined;
  if (house) {
    return (
      <aside className={`not-prose ${className}`} aria-label={t(locale, "ad_label")}>
        <AdLabel locale={locale} />
        <HouseAdCard ad={house} placement={placement} locale={locale} minHeight={spec.minHeight} />
      </aside>
    );
  }

  if (ADS.adsense.enabled && ADS.adsense.client && spec.adsense) {
    return (
      <aside className={`not-prose ${className}`} aria-label={t(locale, "ad_label")}>
        <AdLabel locale={locale} />
        <AdSenseUnit
          client={ADS.adsense.client}
          slot={spec.adsense}
          minHeight={spec.minHeight}
        />
      </aside>
    );
  }

  if (process.env.NODE_ENV === "development" && ADS.showPlaceholders) {
    return (
      <aside
        className={`not-prose grid place-items-center rounded-2xl border border-dashed border-[var(--line)] bg-[var(--surface-2)] text-center ${className}`}
        style={{ minHeight: spec.minHeight }}
        aria-hidden="true"
      >
        <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--ink-faint)]">
          {spec.label}
        </span>
      </aside>
    );
  }

  return null;
}

function houseHref(ad: HouseAd): string {
  const sep = ad.href.includes("?") ? "&" : "?";
  return `${ad.href}${sep}utm_source=24zdorovie&utm_medium=house&utm_campaign=cross-promo`;
}

function HouseAdCard({
  ad,
  placement,
  locale,
  minHeight,
}: {
  ad: HouseAd;
  placement: AdPlacement;
  locale: Locale;
  minHeight: number;
}) {
  const copy = ad.copy[locale]!;
  const vertical = placement === "sidebar";

  return (
    <a
      href={houseHref(ad)}
      rel="sponsored nofollow noopener"
      target="_blank"
      data-track="house_ad_click"
      data-track-ad={ad.id}
      data-track-placement={placement}
      style={{ minHeight, ["--ad-accent" as string]: ad.accent }}
      className={`group flex overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--surface)] shadow-[var(--shadow-soft)] transition-[box-shadow,border-color] duration-300 hover:border-[var(--ad-accent)] hover:shadow-[var(--shadow-lift)] ${
        vertical
          ? "flex-col items-center justify-center gap-4 p-6 text-center"
          : "flex-row items-center gap-4 p-4"
      }`}
    >
      <span
        aria-hidden="true"
        className={`grid shrink-0 place-items-center rounded-xl text-2xl ${
          vertical ? "size-16 text-3xl" : "size-12"
        }`}
        style={{
          backgroundColor: "color-mix(in srgb, var(--ad-accent) 14%, transparent)",
        }}
      >
        {ad.emoji}
      </span>

      <span className={`flex min-w-0 flex-col ${vertical ? "items-center gap-1.5" : "gap-0.5"}`}>
        <span className="text-base font-semibold text-[var(--ink)]">{copy.title}</span>
        <span className="text-sm leading-snug text-[var(--ink-soft)]">{copy.tagline}</span>
      </span>

      <span
        className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full px-3.5 py-1.5 text-sm font-semibold text-white transition-transform group-hover:translate-x-0.5 ${
          vertical ? "mt-1" : "ml-auto"
        }`}
        style={{ backgroundColor: "var(--ad-accent)" }}
      >
        {copy.cta}
        <span aria-hidden="true">→</span>
      </span>
    </a>
  );
}

function AdLabel({ locale }: { locale: Locale }) {
  return (
    <p className="mb-1.5 text-[0.65rem] font-semibold uppercase tracking-[0.14em] text-[var(--ink-faint)]">
      {t(locale, "ad_label")}
    </p>
  );
}
