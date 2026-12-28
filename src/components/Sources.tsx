import { CHECKED, KIND_LABEL, evidenceSummary, kindOf } from "@/lib/evidence";
import type { Locale } from "@/config/site";
import { formatDate, t } from "@/lib/i18n";

/** Список источников с паспортом: что из них что за исследование, по данным PubMed. */
export function Sources({
  items,
  locale,
  className,
}: {
  items: { title: string; url: string }[];
  locale: Locale;
  className: string;
}) {
  const summary = evidenceSummary(items.map((s) => s.url));
  const ru = locale === "ru";

  return (
    <section className={className}>
      <h2 className="font-display text-2xl font-semibold">{t(locale, "sources_title")}</h2>
      {summary && (
        <p className="mt-3 rounded-2xl border border-[var(--line)] bg-[var(--surface-2)] px-4 py-3 text-[0.88rem] leading-relaxed text-[var(--ink-soft)]">
          {ru
            ? `В PubMed найдено ${summary.found} из ${summary.total} источников, годы публикации ${summary.from}–${summary.to}.`
            : `${summary.found} of ${summary.total} sources are indexed in PubMed, published ${summary.from}–${summary.to}.`}
          {summary.counts.length > 0 &&
            (ru ? " По типам: " : " By type: ") +
              summary.counts.map((c) => `${KIND_LABEL[c.kind][locale]} — ${c.n}`).join(", ") +
              "."}{" "}
          {ru
            ? `Названия, авторы и типы сверены с PubMed ${formatDate(CHECKED, locale)}`
            : `Titles, authors and study types checked against PubMed on ${formatDate(CHECKED, locale)}.`}
        </p>
      )}
      <ol className="mt-4 space-y-2 text-[0.92rem] text-[var(--ink-soft)]">
        {items.map((s, i) => {
          const kind = kindOf(s.url);
          return (
            <li key={i} className="flex gap-2">
              <span className="text-[var(--ink-faint)]">{i + 1}.</span>
              <span className="min-w-0">
                <a
                  href={s.url}
                  target="_blank"
                  rel="noopener noreferrer nofollow"
                  className="underline decoration-[var(--line)] underline-offset-2 transition-colors hover:decoration-[var(--brand)]"
                >
                  {s.title}
                </a>
                {kind && (
                  <span className="ml-2 inline-block rounded-full border border-[var(--line)] px-2 text-[0.75rem] whitespace-nowrap text-[var(--ink-faint)]">
                    {KIND_LABEL[kind][locale]}
                  </span>
                )}
              </span>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
