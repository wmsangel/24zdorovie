import type { Locale } from "@/config/site";
import { newYearScript } from "@/lib/newyear";

const COPY = {
  ru: {
    text: "Здорового 2027 года! Пусть сна хватает, а прогулки случаются почаще.",
    close: "Закрыть поздравление",
  },
  en: {
    text: "A healthy 2027 to you! May there be enough sleep and more walks outside.",
    close: "Close the greeting",
  },
} as const;

/**
 * Узкая полоса над шапкой, в потоке страницы. По умолчанию скрыта стилем
 * .ny-banner; показывает её скрипт из src/lib/newyear.ts в нужные даты.
 */
export function NewYearBanner({ locale }: { locale: Locale }) {
  const t = COPY[locale];
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: newYearScript() }} />
      <aside aria-label={t.text} className="ny-banner print:hidden">
        <span aria-hidden="true" className="ny-banner-star">✦</span>
        <p>{t.text}</p>
        <button type="button" data-newyear-close aria-label={t.close}>×</button>
      </aside>
    </>
  );
}
