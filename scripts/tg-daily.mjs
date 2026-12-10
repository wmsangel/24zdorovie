/**
 * Ежедневная публикация статей в Telegram-каналы.
 *
 * По одному посту в день на локаль, в порядке от самой старой статьи к новой.
 * Что уже опубликовано, помнит .tg-state.json в корне проекта: состояние
 * хранится списком слагов, а не счётчиком, поэтому пропущенный день просто
 * сдвигает график и ничего не теряет.
 *
 * Запуск:
 *   node scripts/tg-daily.mjs --dry-run     — показать, что ушло бы, ничего не отправляя
 *   node scripts/tg-daily.mjs --status      — сколько опубликовано и что дальше в очереди
 *   node scripts/tg-daily.mjs               — отправить по одному посту в каждый канал
 *   node scripts/tg-daily.mjs --locale=ru   — только русский канал
 *   node scripts/tg-daily.mjs --count=3     — догнать отставание: три поста подряд
 *
 * Переменные окружения (можно положить в scripts/.tg.env):
 *   TG_BOT_TOKEN     — токен бота от @BotFather, общий для обоих каналов
 *   TG_BOT_TOKEN_RU  — необязательно: отдельный бот для русского канала
 *   TG_BOT_TOKEN_EN  — необязательно: отдельный бот для английского
 *   TG_CHANNEL_RU    — @username канала или числовой chat_id
 *   TG_CHANNEL_EN    — то же для английского канала
 */
import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { fetchWithRetry } from "./tg-net.mjs";

// Метка времени в каждой строке лога: по ней видно, в какой день и запуск что случилось.
for (const m of ["log", "error"]) {
  const orig = console[m].bind(console);
  console[m] = (...a) => orig(`${new Date().toISOString()}`, ...a);
}

const ROOT = process.cwd();
const CONTENT_DIR = path.join(ROOT, "content");
const STATE_FILE = path.join(ROOT, ".tg-state.json");
const ENV_FILE = path.join(ROOT, "scripts", ".tg.env");
const EVERGREEN_FILE = path.join(ROOT, "scripts", "tg-evergreen.json");
const SITE_URL = "https://24zdorovie.com";
const LOCALES = ["ru", "en"];
const MAX_HASHTAGS = 3;
/** Каждый EVERGREEN_EVERY-й пост в ленте — оригинальный (остальные — репосты статей).
 *  2 → чередование 1:1 (статья ↔ оригинал), то есть ровно один пост со статьёй в слот. */
const EVERGREEN_EVERY = 2;

// ---------------------------------------------------------------- аргументы

const args = process.argv.slice(2);
const hasFlag = (name) => args.includes(`--${name}`);
const getOpt = (name, fallback) => {
  const hit = args.find((a) => a.startsWith(`--${name}=`));
  return hit ? hit.slice(name.length + 3) : fallback;
};

const DRY_RUN = hasFlag("dry-run");
const STATUS_ONLY = hasFlag("status");
const ONLY_LOCALE = getOpt("locale", null);
const COUNT = Math.max(1, Number(getOpt("count", "1")) || 1);

// ---------------------------------------------------------------- окружение

/** Простой .env: KEY=VALUE построчно, # — комментарий. Реальные переменные окружения приоритетнее. */
function loadEnvFile() {
  if (!fs.existsSync(ENV_FILE)) return;
  for (const line of fs.readFileSync(ENV_FILE, "utf8").split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    const value = trimmed.slice(eq + 1).trim().replace(/^["']|["']$/g, "");
    if (!(key in process.env)) process.env[key] = value;
  }
}

/** Оригинальные вечнозелёные посты. Нет файла — фича просто не активна. */
function loadEvergreen() {
  if (!fs.existsSync(EVERGREEN_FILE)) return { ru: [], en: [] };
  let parsed;
  try {
    parsed = JSON.parse(fs.readFileSync(EVERGREEN_FILE, "utf8"));
  } catch {
    throw new Error(`[tg] tg-evergreen.json повреждён — почините формат: ${EVERGREEN_FILE}`);
  }
  const pick = (arr) =>
    (Array.isArray(arr) ? arr : []).filter((p) => p && p.id && p.title && p.body);
  return { ru: pick(parsed.ru), en: pick(parsed.en) };
}

// ---------------------------------------------------------------- рубрики

/**
 * Эмодзи и названия рубрик лежат в categories.ts, а этот скрипт — обычный .mjs
 * и импортировать TypeScript не умеет. Поэтому разбираем файл регуляркой и
 * падаем, если формат изменился: молча потерять рубрику хуже, чем упасть.
 */
function readCategories() {
  const src = fs.readFileSync(path.join(ROOT, "src", "config", "categories.ts"), "utf8");
  const re = /\{\s*slug:\s*"([a-z-]+)",[\s\S]*?emoji:\s*"([^"]+)",\s*name:\s*\{\s*ru:\s*"([^"]+)",\s*en:\s*"([^"]+)"\s*\}/g;

  const map = new Map();
  for (const [, slug, emoji, ru, en] of src.matchAll(re)) {
    map.set(slug, { emoji, ru, en });
  }
  if (map.size === 0) {
    throw new Error("[tg] не удалось разобрать src/config/categories.ts — проверьте формат файла");
  }
  return map;
}

// ---------------------------------------------------------------- контент

function walk(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return walk(full);
    return entry.name.endsWith(".mdx") ? [full] : [];
  });
}

/** Очередь на публикацию: черновики отброшены, порядок — от самой старой статьи к новой. */
function readQueue(locale) {
  return walk(path.join(CONTENT_DIR, locale))
    .map((file) => {
      const { data, content } = matter(fs.readFileSync(file, "utf8"));
      if (data.draft) return null;
      const slug = path.basename(file, ".mdx");
      const category = path.basename(path.dirname(file));
      return {
        slug,
        category,
        locale,
        title: data.title ?? slug,
        description: data.description ?? "",
        // Первый абзац тела — по конвенции проекта это суть-ответ в 2–3 предложениях,
        // написанная так, чтобы читаться самостоятельно. Живее мета-описания.
        answer: firstParagraph(content),
        tags: Array.isArray(data.tags) ? data.tags : [],
        date: data.date ?? "1970-01-01",
        url: `${SITE_URL}/${locale}/${category}/${slug}/`,
      };
    })
    .filter(Boolean)
    .sort((a, b) => new Date(a.date) - new Date(b.date) || a.slug.localeCompare(b.slug));
}

// ---------------------------------------------------------------- состояние

function readState() {
  const empty = { posted: { ru: [], en: [] }, evergreenCount: { ru: 0, en: 0 } };
  if (!fs.existsSync(STATE_FILE)) return empty;
  try {
    const parsed = JSON.parse(fs.readFileSync(STATE_FILE, "utf8"));
    // Оригиналы цикличны, поэтому храним счётчик опубликованных, а не список id.
    // Мигрируем со старого поля evergreenPosted (список) на число, если оно встретилось.
    const count = (loc) =>
      typeof parsed.evergreenCount?.[loc] === "number"
        ? parsed.evergreenCount[loc]
        : (parsed.evergreenPosted?.[loc]?.length ?? 0);
    return {
      posted: { ru: parsed.posted?.ru ?? [], en: parsed.posted?.en ?? [] },
      evergreenCount: { ru: count("ru"), en: count("en") },
    };
  } catch {
    throw new Error(`[tg] .tg-state.json повреждён — почините или удалите файл: ${STATE_FILE}`);
  }
}

/** Пишем через временный файл: обрыв на середине не должен оставить битое состояние. */
function writeState(state) {
  const tmp = `${STATE_FILE}.tmp`;
  fs.writeFileSync(tmp, `${JSON.stringify({ ...state, updated: new Date().toISOString() }, null, 2)}\n`);
  fs.renameSync(tmp, STATE_FILE);
}

// ---------------------------------------------------------------- сообщение

const escapeHtml = (s) =>
  String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** Живой призыв к переходу под локаль. */
const CTA = {
  ru: "👉 Разбор целиком на сайте",
  en: "👉 Read the full article",
};

/** Максимальная длина тела поста, чтобы лента читалась, а не пугала простынёй. */
const BODY_MAX = 360;

/**
 * Первый абзац тела статьи. По конвенции проекта он и есть ответ на запрос,
 * поэтому годится как самостоятельный текст поста. Пропускаем фронтматтер уже
 * снят gray-matter'ом; здесь отбрасываем компоненты, заголовки, списки и таблицы,
 * берём первый прозаический абзац и чистим markdown/HTML.
 */
function firstParagraph(content) {
  const lines = String(content).split("\n");
  const para = [];
  const skipStart = /^(#|<|import\s|export\s|\||>|```|[-*]\s|\d+\.\s)/;

  for (const raw of lines) {
    const line = raw.trim();
    if (para.length === 0) {
      if (!line || skipStart.test(line)) continue;
      para.push(line);
    } else {
      if (!line || /^(#|<|```|\|)/.test(line)) break;
      para.push(line);
    }
  }

  return para
    .join(" ")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1") // [текст](ссылка) → текст
    .replace(/\*\*([^*]+)\*\*/g, "$1") // **жирный**
    .replace(/(^|[^*])\*([^*]+)\*/g, "$1$2") // *курсив*
    .replace(/`([^`]+)`/g, "$1") // `код`
    .replace(/<[^>]+>/g, "") // остатки html
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Обрезка до BODY_MAX по границе предложения: сначала пробуем закончить на
 * точке/!/?, иначе режем по последнему пробелу и ставим многоточие.
 */
function trimToSentence(text, max = BODY_MAX) {
  if (text.length <= max) return text;
  const slice = text.slice(0, max);
  const lastStop = Math.max(slice.lastIndexOf(". "), slice.lastIndexOf("! "), slice.lastIndexOf("? "));
  if (lastStop > max * 0.5) return slice.slice(0, lastStop + 1);
  const lastSpace = slice.lastIndexOf(" ");
  return `${slice.slice(0, lastSpace > 0 ? lastSpace : max).trimEnd()}…`;
}

/** Хештег не может содержать пробелы и дефисы — приводим тег к безопасному виду. */
const toHashtag = (tag) =>
  `#${String(tag).toLowerCase().replace(/[\s-]+/g, "_").replace(/[^\p{L}\p{N}_]/gu, "")}`;

function buildMessage(article, categories) {
  const category = categories.get(article.category);
  const heading = category
    ? `${category.emoji} ${category[article.locale]}`
    : article.category;

  const hashtags = article.tags
    .slice(0, MAX_HASHTAGS)
    .map(toHashtag)
    .filter((t) => t.length > 2)
    .join(" ");

  // Тело поста: живой первый абзац статьи; если извлечь не удалось — мета-описание.
  const rawBody = article.answer && article.answer.length > 40 ? article.answer : article.description;
  const body = trimToSentence(rawBody);
  const cta = CTA[article.locale] ?? CTA.ru;

  return [
    escapeHtml(heading),
    "",
    `<b>${escapeHtml(article.title)}</b>`,
    "",
    escapeHtml(body),
    hashtags ? `\n${hashtags}` : "",
    "",
    `${cta} → ${article.url}`,
  ]
    .filter((line, i, all) => !(line === "" && all[i - 1] === ""))
    .join("\n");
}

/** Оригинальный пост: заголовок + текст + хештеги + (если есть) ссылка на сайт. */
function buildEvergreenMessage(item, locale) {
  const hashtags = (Array.isArray(item.tags) ? item.tags : [])
    .slice(0, MAX_HASHTAGS)
    .map(toHashtag)
    .filter((t) => t.length > 2)
    .join(" ");

  const cta = item.cta ?? CTA[locale] ?? CTA.ru;
  const url = item.link ? `${SITE_URL}${item.link}` : "";

  return [
    `<b>${escapeHtml(item.title)}</b>`,
    "",
    escapeHtml(item.body),
    hashtags ? `\n${hashtags}` : "",
    url ? "" : null,
    url ? `${cta} → ${url}` : null,
  ]
    .filter((line) => line !== null)
    .filter((line, i, all) => !(line === "" && all[i - 1] === ""))
    .join("\n");
}

// ---------------------------------------------------------------- отправка

/**
 * Токен для локали: сначала персональный, потом общий.
 *
 * Одного бота хватает на оба канала — в канал он публикует от имени канала,
 * его собственное имя нигде не видно. Но если боты всё-таки заведены разные,
 * пусть работают: TG_BOT_TOKEN_RU / TG_BOT_TOKEN_EN перекрывают TG_BOT_TOKEN.
 */
function tokenFor(locale) {
  return process.env[`TG_BOT_TOKEN_${locale.toUpperCase()}`] || process.env.TG_BOT_TOKEN;
}

async function callTelegram(method, payload, token) {
  // Повтор с паузой — только если запрос точно не дошёл (DNS/соединение), иначе будет дубль.
  const res = await fetchWithRetry(
    `https://api.telegram.org/bot${token}/${method}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    },
    { token },
  );
  const body = await res.json();

  // Telegram просит подождать — единожды уступаем и повторяем
  if (!body.ok && body.error_code === 429) {
    const wait = (body.parameters?.retry_after ?? 5) + 1;
    console.log(`[tg] лимит частоты, пауза ${wait} с`);
    await new Promise((r) => setTimeout(r, wait * 1000));
    return callTelegram(method, payload, token);
  }
  if (!body.ok) {
    throw new Error(`[tg] ${method} → ${body.error_code}: ${body.description}`);
  }
  return body.result;
}

async function post(article, categories, channel, token) {
  const text = buildMessage(article, categories);

  if (DRY_RUN) {
    console.log(`\n--- ${article.locale.toUpperCase()} → ${channel} (черновой прогон) ---`);
    console.log(text);
    return;
  }

  const result = await callTelegram(
    "sendMessage",
    {
      chat_id: channel,
      text,
      parse_mode: "HTML",
      link_preview_options: {
        url: article.url,
        prefer_large_media: true,
        show_above_text: true,
      },
    },
    token,
  );
  console.log(`[tg] ${article.locale}: опубликовано «${article.title}» (message_id ${result.message_id})`);
}

async function postEvergreen(item, locale, channel, token) {
  const text = buildEvergreenMessage(item, locale);

  if (DRY_RUN) {
    console.log(`\n--- ${locale.toUpperCase()} → ${channel} · оригинал (черновой прогон) ---`);
    console.log(text);
    return;
  }

  const linkPreview = item.link
    ? { url: `${SITE_URL}${item.link}`, prefer_large_media: true, show_above_text: true }
    : { is_disabled: true };

  const result = await callTelegram(
    "sendMessage",
    { chat_id: channel, text, parse_mode: "HTML", link_preview_options: linkPreview },
    token,
  );
  console.log(`[tg] ${locale}: оригинал «${item.id}» (message_id ${result.message_id})`);
}

// ---------------------------------------------------------------- сценарий

async function main() {
  loadEnvFile();

  const categories = readCategories();
  const evergreen = loadEvergreen();
  const state = readState();
  const locales = ONLY_LOCALE ? [ONLY_LOCALE] : LOCALES;

  for (const locale of locales) {
    if (!LOCALES.includes(locale)) throw new Error(`[tg] неизвестная локаль: ${locale}`);

    const queue = readQueue(locale);
    const everList = evergreen[locale] ?? [];
    const posted = new Set(state.posted[locale]);
    let everCount = state.evergreenCount[locale]; // сколько оригиналов уже опубликовано (цикл по кругу)
    const pending = queue.filter((a) => !posted.has(a.slug));

    if (STATUS_ONLY) {
      console.log(
        `\n${locale.toUpperCase()}: статьи ${posted.size}/${queue.length} (в очереди ${pending.length}) · ` +
          `оригиналы: набор ${everList.length}, опубликовано ${everCount} (идут по кругу)`,
      );
      pending.slice(0, 3).forEach((a, i) => console.log(`  ${i + 1}. ${a.date}  ${a.title}`));
      if (pending.length === 0) console.log("  статьи в очереди кончились — идут только оригиналы");
      continue;
    }

    const channel = process.env[`TG_CHANNEL_${locale.toUpperCase()}`];
    if (!channel) {
      console.log(`[tg] ${locale}: канал не задан (TG_CHANNEL_${locale.toUpperCase()}), пропускаю`);
      continue;
    }
    const token = tokenFor(locale);
    if (!DRY_RUN && !token) {
      throw new Error(
        `[tg] не задан токен: нужен TG_BOT_TOKEN_${locale.toUpperCase()} либо общий TG_BOT_TOKEN`,
      );
    }
    if (pending.length === 0 && everList.length === 0) {
      console.log(`[tg] ${locale}: публиковать нечего — ни статей, ни оригиналов`);
      continue;
    }

    // Чередование: каждый EVERGREEN_EVERY-й пост общей ленты — оригинал (при =2 это 1:1).
    // Оригиналы цикличны (everCount % длины набора). Если статьи кончились — идут только
    // оригиналы; если оригиналов нет вовсе — только статьи.
    for (let n = 0; n < COUNT; n++) {
      const done = posted.size + everCount;
      const wantEver = done % EVERGREEN_EVERY === EVERGREEN_EVERY - 1;
      const nextArticle = queue.find((a) => !posted.has(a.slug));
      const nextEver = everList.length ? everList[everCount % everList.length] : null;

      let kind = null;
      if (wantEver && nextEver) kind = "ever";
      else if (nextArticle) kind = "article";
      else if (nextEver) kind = "ever";
      else {
        console.log(`[tg] ${locale}: очередь исчерпана`);
        break;
      }

      if (kind === "article") {
        await post(nextArticle, categories, channel, token);
        posted.add(nextArticle.slug);
        if (!DRY_RUN) {
          // Пишем состояние после каждого поста: падение на втором не отменит первый
          state.posted[locale].push(nextArticle.slug);
          writeState(state);
        }
      } else {
        await postEvergreen(nextEver, locale, channel, token);
        everCount += 1;
        if (!DRY_RUN) {
          state.evergreenCount[locale] = everCount;
          writeState(state);
        }
      }
    }
  }
}

main().catch((error) => {
  console.error(error.message ?? error);
  process.exit(1);
});
