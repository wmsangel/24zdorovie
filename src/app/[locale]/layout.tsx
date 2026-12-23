import type { Metadata, Viewport } from "next";
import Script from "next/script";
import { Manrope } from "next/font/google";
import { notFound } from "next/navigation";
import { Analytics } from "@/components/Analytics";
import { adsLoaderScript } from "@/lib/ads-loader";
import { consentInitScript } from "@/lib/consent";
import { TrackClicks } from "@/components/TrackClicks";
import { NewYearDecor } from "@/components/NewYearDecor";
import { NewYearBanner } from "@/components/NewYearBanner";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { SupportFab } from "@/components/SupportFab";
import { TgSlideIn } from "@/components/TgSlideIn";
import { JsonLd } from "@/components/JsonLd";
import { themeScript } from "@/components/ThemeToggle";
import { ADS } from "@/config/ads";
import { LOCALES, SITE, SITE_META, type Locale } from "@/config/site";
import { isLocale } from "@/lib/i18n";
import { absolute, organizationLd, websiteLd } from "@/lib/seo";
import "../globals.css";

const manrope = Manrope({
  subsets: ["latin", "cyrillic"],
  variable: "--font-manrope",
  display: "swap",
});

/**
 * Токены подтверждения прав в вебмастерах. Не секреты — они и так видны
 * в HTML каждой страницы; держим в коде, чтобы переживали переезд хостинга.
 *
 * Google: Search Console → Настройки (шестерёнка слева внизу) → Подтверждение
 * права собственности → «Тег HTML» → скопировать значение content="…",
 * без самого тега. Пустая строка = тег не выводится (сборка остаётся зелёной).
 *
 * Зачем дубль к файлу в /public: 16.09.2026 при переезде на Cloudflare Pages
 * файлы подтверждения ушли в 404 на неделю (Pages срезает «.html», и адрес
 * попадал под правило локали в functions/_middleware.js) — Яндекс успел снять
 * подтверждение. Мета-тег не зависит от роутинга статики.
 */
const GOOGLE_VERIFICATION = ""; // ← вставить токен из GSC
const YANDEX_VERIFICATION = "fe376f3b8b568699";

export const dynamicParams = false;

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fbfaf6" },
    { media: "(prefers-color-scheme: dark)", color: "#0e1512" },
  ],
  width: "device-width",
  initialScale: 1,
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const l: Locale = isLocale(locale) ? locale : "ru";
  const meta = SITE_META[l];

  return {
    metadataBase: new URL(SITE.url),
    title: {
      default: `${meta.title} — ${meta.tagline}`,
      template: `%s — ${meta.title}`,
    },
    description: meta.description,
    applicationName: meta.title,
    authors: [{ name: meta.title, url: SITE.url }],
    creator: meta.title,
    publisher: meta.title,
    formatDetection: { telephone: false },
    // Явный список: SVG (чёткая иконка для современных браузеров, из src/app/icon.svg)
    // плюс растровая favicon.ico — её ждёт фавикон-робот Яндекса, по одному SVG он
    // сообщал «файл favicon не найден». Задавать оба нужно здесь: как только
    // появляется icons в метадате, авто-ссылка на icon.svg из файла пропадает.
    icons: {
      icon: [
        { url: "/icon.svg", type: "image/svg+xml" },
        { url: "/favicon.ico", sizes: "16x16 32x32 48x48", type: "image/x-icon" },
      ],
      apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
    },
    alternates: {
      canonical: absolute(`/${l}`),
      languages: {
        ru: absolute("/ru"),
        en: absolute("/en"),
        "x-default": absolute("/ru"),
      },
      types: {
        "application/rss+xml": [
          { url: absolute(`/rss/${l}.xml`), title: `${meta.title} RSS` },
        ],
      },
    },
    robots: {
      index: true,
      follow: true,
      googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
    },
    // Оба вебмастера продублированы мета-тегом — файлы в /public как таковые
    // остаются, но одного их наличия мало (см. GOOGLE_VERIFICATION выше).
    // Проверка AdSense «Фрагмент кода» читает статический <head>: рядом с загрузчиком
    // нужна meta с ca-pub (ads.txt остаётся с pub- без «ca-»).
    other: ADS.adsense.client ? { "google-adsense-account": `ca-${ADS.adsense.client.replace(/^ca-/, "")}` } : {},
    verification: {
      yandex: YANDEX_VERIFICATION,
      ...(GOOGLE_VERIFICATION ? { google: GOOGLE_VERIFICATION } : {}),
    },
  };
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  return (
    <html lang={locale} suppressHydrationWarning className={manrope.variable}>
      <head>
        {/* Верификация площадки в Admitad (Mitgo) — партнёрская сеть под RU-стек */}
        <meta name="mitgo-verification" content="83d7d0af-bd2a-4e93-862e-c069dbf3c512" />
        {/*
          Ранний DNS-резолв сторонних доменов (реклама и аналитика грузятся
          после интерактива) — сокращает задержку их подключения и помогает
          Core Web Vitals. Шрифты self-hosted через next/font, им хинт не нужен.
        */}
        <link rel="dns-prefetch" href="https://pagead2.googlesyndication.com" />
        <link rel="dns-prefetch" href="https://www.googletagmanager.com" />
        <link rel="dns-prefetch" href="https://mc.yandex.ru" />
        {/*
          Ezoic удалён после отказа Incubator (нет смысла тащить мёртвые скрипты
          и их CMP на каждую страницу). Дисплей-путь теперь AdSense. Как одобрят —
          сюда встанет CMP Google «Privacy & messaging» (Funding Choices) для
          согласия GDPR/CCPA; отдельный CMP до показа рекламы не требуется.
        */}
        {/*
          Подтверждение сайта для AdSense: meta + public/ads.txt. Сам adsbygoogle.js
          грузится отложенно (скрипт в начале body, src/lib/ads-loader.ts).
        */}
        {ADS.adsense.enabled && ADS.adsense.client && (
          <meta name="google-adsense-account" content={ADS.adsense.client} />
        )}
      </head>
      <body className="min-h-screen antialiased">
        {/*
          Скрипт темы стоит первым в <body>, а не в <head>, намеренно.
          Загрузчик AdSense асинхронно дописывает в <head> собственные теги
          ещё до гидратации, порядок детей head смещается, и React начинает
          сопоставлять наш инлайн-скрипт с чужим узлом — это давало ошибку
          гидратации на каждой странице. Здесь позиционных соседей у него нет,
          а в <head> не осталось ни одного позиционного узла: <script async src>
          React сверяет по src, а не по месту в дереве.

          На вспышку темы перенос не влияет: скрипт синхронный и выполняется
          до того, как в DOM появится хоть что-то отрисовываемое.
        */}
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        {/*
          Consent Mode по умолчанию. В <body>, а не в <head>, по той же причине,
          что и скрипт темы: асинхронный adsbygoogle дописывает в <head> свои теги
          до гидратации и ломает сопоставление позиционных инлайн-скриптов (см.
          коммент к теме выше). Здесь скрипт выполняется при разборе <body> —
          раньше gtag('config') из <Analytics/> (конец body) и раньше, чем
          асинхронный adsbygoogle успеет загрузиться и исполниться.
          Глобально хранилище разрешено; для ЕЭЗ, Великобритании и Швейцарии
          (CONSENT_REQUIRED_REGIONS) — denied по region-параметру: реклама и
          аналитика работают там без cookies, поэтому баннер не нужен. GPC и
          отказ посетителя (переключатель в футере) уважаются везде: src/lib/consent.ts.
          Человекочитаемое описание — на странице privacy, держать синхронно.
        */}
        <script
          dangerouslySetInnerHTML={{
            __html: consentInitScript(),
          }}
        />
        {/* AdSense по первому действию или в простое — после Consent Mode выше. */}
        {ADS.adsense.enabled && ADS.adsense.client && (
          <script dangerouslySetInnerHTML={{ __html: adsLoaderScript(ADS.adsense.client) }} />
        )}
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-[var(--brand)] focus:px-4 focus:py-2 focus:text-white"
        >
          {locale === "ru" ? "К содержимому" : "Skip to content"}
        </a>
        <NewYearBanner locale={locale} />
        <Header locale={locale} />
        <main id="main">{children}</main>
        <Footer locale={locale} />
        <SupportFab locale={locale} />
        <TgSlideIn locale={locale} />
        <JsonLd data={[organizationLd(locale), websiteLd(locale)]} />
        <Analytics />
        {/*
          Сетевой маячок событий без куки (izn-beacon). Согласия не требует: без
          cookies, IP и идентификаторов. Приёмник b.izntools.com (не workers.dev —
          его режут адблоки); на не-боевых хостах Worker отвечает 403. Вызовы идут
          через src/lib/track.ts (window.iznTrack / очередь iznTrackQ).
        */}
        <Script id="izn-beacon" src="https://b.izntools.com/b.js" strategy="afterInteractive" />
        {/* Новогодний снег со снеговиком внизу экрана (владелец, 23.12.2026). Общий скрипт сети,
            сам выключается после 14.01.2027 — тогда эту строку убрать. Холст pointer-events:none,
            z-index 40; Telegram-плашка и мобильное меню подняты до 41. NewYearDecor (линия и
            снежинки сверху) не пересекается: он у верхнего края. */}
        <Script id="izn-snow" src="https://b.izntools.com/snow.js" strategy="afterInteractive" />
        <TrackClicks />
        <NewYearDecor />
      </body>
    </html>
  );
}
