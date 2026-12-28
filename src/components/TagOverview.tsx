import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { Sources } from "@/components/Sources";
import { REFERENCE } from "@/config/reference";
import type { Locale } from "@/config/site";
import { getTool } from "@/config/tools";
import type { Article } from "@/lib/content";
import { formatDate } from "@/lib/i18n";
import { faqLd } from "@/lib/seo";
import type { TagPage } from "@/lib/tag-pages";

const linkClass =
  "underline decoration-[var(--line)] underline-offset-2 transition-colors hover:decoration-[var(--brand)]";

function relatedName(href: string, locale: Locale): string | undefined {
  const [, , section, slug] = href.split("/");
  return section === "tools" ? getTool(slug)?.name[locale] : REFERENCE.find((r) => r.slug === slug)?.name[locale];
}

/** Собственная часть тег-страницы: статьи по группам, ответы с источниками, инструменты. */
export function TagOverview({
  page,
  articles,
  locale,
}: {
  page: TagPage;
  articles: Article[];
  locale: Locale;
}) {
  const ru = locale === "ru";
  const byUrl = new Map(articles.map((a) => [a.url, a]));
  const listed = new Set(page.groups.flatMap((g) => g.items.map((i) => i.href)));
  // Новая статья с этим тегом не должна пропасть, пока её не разложили по группам
  const rest = articles.filter((a) => !listed.has(a.url));
  const groups = rest.length
    ? [...page.groups, { title: ru ? "Ещё по теме" : "More on this", items: rest.map((a) => ({ href: a.url, note: a.description })) }]
    : page.groups;
  const number = (url: string) => page.sources.findIndex((s) => s.url === url) + 1;

  return (
    <div className="mt-10 max-w-3xl">
      {groups.map((group) => (
        <section key={group.title} className="mt-10 first:mt-0">
          <h2 className="font-display text-2xl font-semibold">{group.title}</h2>
          <ul className="mt-4 space-y-4">
            {group.items.map((item) => {
              const article = byUrl.get(item.href);
              return (
                article && (
                  <li key={item.href}>
                    <Link href={item.href} className={`font-semibold ${linkClass}`}>
                      {article.title}
                    </Link>
                    <p className="mt-1 text-[0.95rem] text-[var(--ink-soft)]">{item.note}</p>
                  </li>
                )
              );
            })}
          </ul>
        </section>
      ))}

      <section className="mt-12">
        <h2 className="font-display text-2xl font-semibold">
          {ru ? "Что показывают исследования" : "What the research shows"}
        </h2>
        <dl className="mt-4 space-y-5">
          {page.findings.map((f) => (
            <div key={f.q} className="rounded-2xl border border-[var(--line)] bg-[var(--surface-2)] px-4 py-4">
              <dt className="font-semibold">{f.q}</dt>
              <dd className="mt-2 text-[0.95rem] leading-relaxed text-[var(--ink-soft)]">
                {f.a}{" "}
                <a href={f.url} target="_blank" rel="noopener noreferrer nofollow" className={linkClass}>
                  [{number(f.url)}]
                </a>
              </dd>
            </div>
          ))}
        </dl>
      </section>

      {page.related.length > 0 && (
        <section className="mt-12">
          <h2 className="font-display text-2xl font-semibold">
            {ru ? "Калькуляторы и справочник" : "Calculators and reference"}
          </h2>
          <ul className="mt-4 flex flex-wrap gap-3">
            {page.related.map((href) => (
              <li key={href}>
                <Link href={href} className="inline-block rounded-full border border-[var(--line)] px-4 py-2 text-[0.95rem] hover:border-[var(--brand)]">
                  {relatedName(href, locale)}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <Sources items={page.sources} locale={locale} className="mt-12" />
      <p className="mt-4 text-[0.85rem] text-[var(--ink-faint)]">
        {ru ? "Подборка обновлена " : "Page updated "}
        {formatDate(page.updated, locale)}
        {ru
          ? ". Это справочная информация, а не медицинская консультация."
          : ". This is general information, not medical advice."}
      </p>
      <JsonLd data={[faqLd(page.findings)]} />
    </div>
  );
}
