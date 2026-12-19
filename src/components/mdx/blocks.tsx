import { partnerId } from "@/lib/partner";
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";

/**
 * Блоки, доступные внутри MDX-статей.
 * Пример: <Callout type="warning" title="Осторожно">…</Callout>
 */

const CALLOUT_STYLES = {
  tip: { accent: "leaf", icon: "💡" },
  info: { accent: "ocean", icon: "ℹ️" },
  warning: { accent: "amber", icon: "⚠️" },
  danger: { accent: "berry", icon: "🚫" },
  science: { accent: "lavender", icon: "🔬" },
} as const;

export function Callout({
  type = "tip",
  title,
  children,
}: {
  type?: keyof typeof CALLOUT_STYLES;
  title?: string;
  children: ReactNode;
}) {
  const style = CALLOUT_STYLES[type] ?? CALLOUT_STYLES.tip;
  return (
    <aside
      data-accent={style.accent}
      className="not-prose my-8 rounded-2xl border border-[color-mix(in_oklab,var(--accent)_25%,var(--line))] bg-[var(--accent-tint)] p-5 md:p-6"
    >
      <div className="flex gap-3.5">
        <span aria-hidden="true" className="text-xl leading-none">
          {style.icon}
        </span>
        <div className="min-w-0">
          {title && <p className="font-display text-lg font-semibold">{title}</p>}
          <div className="mt-1 space-y-3 text-[0.98rem] leading-relaxed text-[var(--ink-soft)] [&_a]:font-semibold [&_a]:text-[var(--accent)] [&_a]:underline">
            {children}
          </div>
        </div>
      </div>
    </aside>
  );
}

/** Блок «Коротко о главном» — хорошо заходит в сниппетах Google */
export function KeyPoints({ title, items }: { title?: string; items: string[] }) {
  return (
    <aside className="not-prose my-8 rounded-2xl border border-[var(--line)] bg-[var(--surface-2)] p-5 md:p-6">
      <p className="kicker">{title ?? "Коротко"}</p>
      <ul className="mt-3 space-y-2.5">
        {items.map((item, i) => (
          <li key={i} className="flex gap-2.5 text-[0.98rem] leading-relaxed">
            <svg viewBox="0 0 24 24" className="mt-1 h-4 w-4 shrink-0 text-[var(--brand)]" fill="none" aria-hidden="true">
              <path d="m5 12.5 4.5 4.5L19 7.5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </aside>
  );
}

/** Таблица сравнения / пищевой ценности с горизонтальным скроллом на мобильных */
export function DataTable({ head, rows, caption }: { head: string[]; rows: string[][]; caption?: string }) {
  return (
    <figure className="not-prose my-8">
      <div className="overflow-x-auto rounded-2xl border border-[var(--line)]">
        <table className="w-full border-collapse text-[0.92rem]">
          <thead>
            <tr>
              {head.map((h) => (
                <th
                  key={h}
                  className="whitespace-nowrap bg-[var(--surface-2)] px-4 py-3 text-left text-[0.75rem] font-bold uppercase tracking-[0.04em] text-[var(--ink-soft)]"
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => (
              <tr key={i} className="border-t border-[var(--line)]">
                {row.map((cell, j) => (
                  <td key={j} className="px-4 py-3 align-top">
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {caption && <figcaption className="mt-2 text-center text-sm text-[var(--ink-faint)]">{caption}</figcaption>}
    </figure>
  );
}

/** Партнёрский блок товара — монетизация внутри текста */
export function ProductCard({
  title,
  description,
  href,
  image,
  price,
  cta = "Посмотреть",
  note,
}: {
  title: string;
  description?: string;
  href: string;
  image?: string;
  price?: string;
  cta?: string;
  note?: string;
}) {
  // Amazon Associates требует явный дисклеймер рядом со ссылкой (на англ.).
  const isAmazon = /(^|\.)amazon\./i.test(href);
  // Amazon-ссылки ведём через внутренний редирект /go/amazon-<ASIN>; тег проекта
  // добавляется уже на редиректе (functions/_middleware.js). Боты, ходящие по
  // прямым ссылкам ?tag=, засоряли статистику Associates — /go/ закрыт в robots.txt.
  // Ссылку НЕ маскируем: CTA и дисклеймер про Amazon остаются как есть.
  const asin = isAmazon ? href.match(/\/dp\/([A-Za-z0-9]{10})(?:[/?]|$)/i)?.[1] : undefined;
  // Amazon — вариант B': в HTML только data-go, подписанный /go-адрес и метка
  // страницы вписывает TrackClicks при доверенном нажатии. Без ASIN (не /dp/)
  // ссылку не прячем — она остаётся обычной партнёрской.
  // Admitad/Indoleads — тоже B': адрес по id лежит только в functions/partners.json.
  const goId = asin ? `amazon-${asin}` : (partnerId(href) ?? undefined);
  const linkHref = goId ? "#" : href;
  // У ссылок через /go нет noreferrer: гейт сверяет источник по Sec-Fetch-Site.
  const linkRel = goId || isAmazon
    ? "sponsored nofollow noopener"
    : "sponsored noopener noreferrer";
  const disclosure =
    note ??
    (isAmazon
      ? "As an Amazon Associate, 24zdorovie earns from qualifying purchases."
      : "Ссылка партнёрская: цена для вас не меняется, мы получаем комиссию.");
  return (
    <aside className="not-prose group my-8 overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--surface)] shadow-[var(--shadow-soft)] transition-[box-shadow,border-color] duration-300 hover:border-[var(--brand)] hover:shadow-[var(--shadow-lift)]">
      <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center">
        {image && (
          <div className="relative h-28 w-28 shrink-0 self-center overflow-hidden rounded-xl border border-[var(--line)]">
            <Image src={image} alt={title} fill sizes="112px" className="object-cover" />
          </div>
        )}
        <div className="min-w-0 flex-1">
          <p className="font-display text-lg font-semibold">{title}</p>
          {description && (
            <p className="mt-1 text-[0.92rem] leading-relaxed text-[var(--ink-soft)]">{description}</p>
          )}
          {price && (
            <p className="mt-2.5">
              <span className="inline-block rounded-full bg-[var(--brand-tint)] px-3 py-1 text-[0.9rem] font-bold text-[var(--brand-strong)]">
                {price}
              </span>
            </p>
          )}
        </div>
        <a
          href={linkHref}
          data-go={goId}
          target="_blank"
          rel={linkRel}
          className="btn btn-primary shrink-0 self-start sm:self-center"
          data-track="affiliate_click"
          data-track-offer={title}
          data-track-placement="productcard"
        >
          {cta}
          <span
            aria-hidden="true"
            className="ml-1.5 inline-block transition-transform duration-300 group-hover:translate-x-0.5"
          >
            →
          </span>
        </a>
      </div>
      <p className="border-t border-[var(--line)] bg-[var(--surface-2)] px-5 py-2.5 text-[0.72rem] text-[var(--ink-faint)]">
        {disclosure}
      </p>
    </aside>
  );
}

/** Карточка рецепта: параметры и КБЖУ одним блоком */
export function RecipeFacts({
  time,
  servings,
  kcal,
  protein,
  fat,
  carbs,
}: {
  time?: number;
  servings?: number;
  kcal?: number;
  protein?: number;
  fat?: number;
  carbs?: number;
}) {
  const facts = [
    time && { label: "Время", value: `${time} мин` },
    servings && { label: "Порций", value: String(servings) },
    kcal && { label: "Ккал", value: String(kcal) },
    protein && { label: "Белки", value: `${protein} г` },
    fat && { label: "Жиры", value: `${fat} г` },
    carbs && { label: "Углеводы", value: `${carbs} г` },
  ].filter(Boolean) as { label: string; value: string }[];

  if (!facts.length) return null;

  return (
    <div className="not-prose my-8 grid grid-cols-3 gap-px overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--line)] sm:grid-cols-6">
      {facts.map((f) => (
        <div key={f.label} className="bg-[var(--surface)] px-3 py-4 text-center">
          <p className="font-display text-lg font-semibold">{f.value}</p>
          <p className="mt-0.5 text-[0.68rem] uppercase tracking-[0.08em] text-[var(--ink-faint)]">
            {f.label}
          </p>
        </div>
      ))}
    </div>
  );
}

export function Figure({ src, alt, caption }: { src: string; alt: string; caption?: string }) {
  return (
    <figure className="not-prose my-8">
      <div className="relative aspect-[16/9] overflow-hidden rounded-2xl border border-[var(--line)]">
        <Image src={src} alt={alt} fill sizes="(max-width: 768px) 100vw, 720px" className="object-cover" />
      </div>
      {caption && <figcaption className="mt-2 text-center text-sm text-[var(--ink-faint)]">{caption}</figcaption>}
    </figure>
  );
}

/** Внутренняя перелинковка — важна для SEO, поэтому вынесена в отдельный блок */
export function ReadAlso({ href, title }: { href: string; title: string }) {
  // Локаль берём из href: MDX-компоненту она не передаётся, а показывать в
  // EN-статьях русское «Читайте также» неправильно (портит E-E-A-T).
  const label = href.startsWith("/en/") ? "Read also: " : "Читайте также: ";
  return (
    <p className="not-prose my-6 rounded-xl border-l-[3px] border-[var(--brand)] bg-[var(--brand-tint)] px-4 py-3 text-[0.95rem]">
      <span className="font-semibold text-[var(--brand-strong)]">{label}</span>
      <Link
        href={href}
        className="underline underline-offset-2"
        data-track="internal_link"
        data-track-kind="readalso"
      >
        {title}
      </Link>
    </p>
  );
}

/**
 * Скачивание плана домашней тренировки (PDF и PNG, одна страница A4).
 * Событие `download{tool:"home-workout-plan", format}` — через глобальный TrackClicks.
 */
export function WorkoutPlanDownload({ where }: { where?: string }) {
  const link = (href: string, format: "pdf" | "png", label: string) => (
    <a
      href={href}
      download
      className="inline-flex items-center gap-2 rounded-xl bg-[var(--brand)] px-5 py-2.5 font-semibold text-white no-underline hover:opacity-90"
      data-track="download"
      data-track-tool="home-workout-plan"
      data-track-format={format}
      data-track-where={where ?? "article"}
      data-track-locale="en"
    >
      ⬇ {label}
    </a>
  );
  return (
    <div className="not-prose my-6 rounded-2xl border border-[var(--line)] bg-[var(--brand-tint)] p-5">
      <p className="m-0 text-base font-semibold text-[var(--brand-strong)]">Print the plan</p>
      <p className="mb-4 mt-1 text-[0.95rem] text-[var(--ink-soft)]">
        One A4 page: the seven exercises with sets, reps and rest, the weekly schedule and the rule for moving up. No email required.
      </p>
      <div className="flex flex-wrap gap-3">
        {link("/downloads/home-workout-plan-en.pdf", "pdf", "Download PDF")}
        {link("/downloads/home-workout-plan-en.png", "png", "Download image (PNG)")}
      </div>
    </div>
  );
}

/**
 * CTA скачивания бесплатного чек-листа (PDF). Без обязательной подписки по
 * email — для чистого замера спроса (готовность отдать почту мешает мерить
 * сам спрос). Клик шлёт событие `download{tool, format}` (сетевой стандарт,
 * до 26.11.2026 называлось `file_download`) через глобальный TrackClicks —
 * в GA4, Метрику и маячок. При замере спроса складывать оба имени.
 */
export function DownloadChecklist({
  locale = "ru",
  where,
}: {
  locale?: "ru" | "en";
  where?: string;
}) {
  const file = `biological-age-checklist-${locale}.pdf`;
  const t =
    locale === "en"
      ? {
          title: "Download the checklist (PDF)",
          sub: "The 8 habits that lower biological age — one page, with the “up to N years” figures from our calculator. No email required.",
          cta: "Download the checklist (PDF)",
        }
      : {
          title: "Скачать чек-лист (PDF)",
          sub: "8 привычек, которые снижают биологический возраст, — одной страницей, с цифрами «до N лет» из нашего калькулятора. Без подписки.",
          cta: "Скачать чек-лист (PDF)",
        };
  return (
    <div className="not-prose my-8 rounded-2xl border border-[var(--line)] bg-[var(--brand-tint)] p-5">
      <p className="m-0 text-base font-semibold text-[var(--brand-strong)]">{t.title}</p>
      <p className="mb-4 mt-1 text-[0.95rem] text-[var(--ink-soft)]">{t.sub}</p>
      <a
        href={`/downloads/${file}`}
        download
        className="inline-flex items-center gap-2 rounded-xl bg-[var(--brand)] px-5 py-2.5 font-semibold text-white no-underline hover:opacity-90"
        data-track="download"
        data-track-tool="biological-age-calculator"
        data-track-format="pdf"
        data-track-where={where ?? "article"}
        data-track-locale={locale}
      >
        ⬇ {t.cta}
      </a>
    </div>
  );
}

/**
 * Блок «чем усложнить»: несколько недорогих категорий с поиском на Amazon.
 * Ссылки ведут не на конкретный товар, а на поиск по запросу (data-go-q): так
 * мы не называем и не обещаем ничего про отдельную модель. Адреса в HTML нет —
 * подписанный /go-адрес вписывает TrackClicks при доверенном нажатии (B').
 */
export function AmazonPicks({
  title,
  items,
}: {
  title: string;
  items: { name: string; why: string; q: string }[];
}) {
  return (
    <aside className="not-prose my-8 rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-5 shadow-[var(--shadow-soft)]">
      <p className="font-display text-lg font-semibold">{title}</p>
      <ul className="mt-3 divide-y divide-[var(--line)]">
        {items.map((it) => (
          <li key={it.q} className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <p className="font-semibold">{it.name}</p>
              <p className="mt-0.5 text-[0.92rem] leading-relaxed text-[var(--ink-soft)]">{it.why}</p>
            </div>
            <a
              href="#"
              data-go="amazon-search"
              data-go-q={it.q}
              target="_blank"
              rel="sponsored nofollow noopener"
              className="btn btn-primary shrink-0 self-start sm:self-center"
              data-track="affiliate_click"
              data-track-offer={it.q}
              data-track-network="amazon"
              data-track-placement="amazonpicks"
            >
              Browse on Amazon
              <span aria-hidden="true" className="ml-1.5">→</span>
            </a>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-[0.8rem] text-[var(--ink-faint)]">
        As an Amazon Associate, 24zdorovie earns from qualifying purchases. Links open a search, not a specific product.
      </p>
    </aside>
  );
}
