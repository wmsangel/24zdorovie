/**
 * Сетевые помощники автопостинга Telegram: диагностика и безопасный повтор.
 *
 * Зачем. launchd запускает скрипт сразу после пробуждения Mac, пока Wi-Fi/DNS ещё
 * не поднялись, и fetch падает с «fetch failed». Сама причина лежит в `error.cause`
 * (например ENOTFOUND, EAI_AGAIN, ECONNREFUSED), но раньше печаталось только
 * message — причина скрывалась.
 *
 * Повтор только там, где ТОЧНО известно, что запрос до Telegram не дошёл
 * (DNS не разрешился, соединение не установилось). Всё неоднозначное — обрыв
 * после отправки, таймаут ответа, ECONNRESET — не повторяем: запрос мог дойти, и
 * повтор дал бы дубль поста в канале.
 */

/** Коды ошибок, при которых запрос гарантированно не был отправлен: нет DNS или соединения. */
export const NOT_SENT_CODES = new Set([
  "ENOTFOUND",
  "EAI_AGAIN",
  "ECONNREFUSED",
  "ENETUNREACH",
  "EHOSTUNREACH",
  "ENETDOWN",
  "EADDRNOTAVAIL",
  "UND_ERR_CONNECT_TIMEOUT", // соединение не установлено за таймаут
]);

/** Код первичной причины сбоя fetch (включая вложенные AggregateError). */
export function causeCodes(error) {
  const codes = [];
  const seen = new Set();
  const walk = (e) => {
    if (!e || typeof e !== "object" || seen.has(e)) return;
    seen.add(e);
    if (e.code) codes.push(String(e.code));
    if (Array.isArray(e.errors)) e.errors.forEach(walk);
    walk(e.cause);
  };
  walk(error);
  return codes;
}

/**
 * Первичные ошибки без обёрток. Node при нескольких адресах (IPv4 + IPv6) кидает
 * AggregateError с кодом первой из них и без syscall — судить надо по вложенным.
 */
function leafErrors(error) {
  const leaves = [];
  const seen = new Set();
  const walk = (e) => {
    if (!e || typeof e !== "object" || seen.has(e)) return;
    seen.add(e);
    if (Array.isArray(e.errors) && e.errors.length) return e.errors.forEach(walk);
    if (e.cause) walk(e.cause);
    if (e.code) leaves.push(e);
  };
  walk(error);
  return leaves;
}

/** ETIMEDOUT безопасен только на этапе connect: таймаут чтения значит, что запрос уже ушёл. */
const neverSent = (e) =>
  NOT_SENT_CODES.has(String(e.code)) || (e.code === "ETIMEDOUT" && e.syscall === "connect");

/** Запрос точно не дошёл до сервера: каждая первичная ошибка случилась до отправки. */
export function isNotSent(error) {
  const leaves = leafErrors(error);
  return leaves.length > 0 && leaves.every(neverSent);
}

/** Убираем токен бота из любого текста (в т.ч. из URL в сообщении ошибки). */
export function redact(text, token) {
  let out = String(text ?? "");
  if (token) out = out.split(token).join("<token>");
  return out.replace(/bot\d{6,}:[A-Za-z0-9_-]{20,}/g, "bot<token>");
}

/** Одна строка для лога: message + коды и текст причины, без токена. */
export function describeError(error, token) {
  const parts = [error?.message ?? String(error)];
  const codes = causeCodes(error);
  if (codes.length) parts.push(`code=${[...new Set(codes)].join(",")}`);
  const cause = error?.cause;
  if (cause) parts.push(`cause=${cause.message ?? String(cause)}`);
  return redact(parts.join(" | "), token);
}

/** Паузы между попытками, мс: суммарно около 5 минут — хватает, чтобы Mac поднял сеть. */
export const DEFAULT_DELAYS_MS = [10_000, 20_000, 40_000, 60_000, 90_000, 120_000];

/**
 * fetch с повтором только при «запрос не дошёл». Любая другая ошибка пробрасывается
 * сразу (с описанием причины в `error.message`), HTTP-ответы не повторяются здесь.
 */
export async function fetchWithRetry(url, init, opts = {}) {
  const {
    fetchImpl = fetch,
    sleep = (ms) => new Promise((r) => setTimeout(r, ms)),
    delays = DEFAULT_DELAYS_MS,
    token,
    log = console.log,
  } = opts;
  for (let attempt = 0; ; attempt++) {
    try {
      return await fetchImpl(url, init);
    } catch (error) {
      const notSent = isNotSent(error);
      const info = describeError(error, token);
      if (!notSent || attempt >= delays.length) {
        const reason = notSent ? "попытки исчерпаны" : "неясно, дошёл ли запрос — повтор не делаем, чтобы не было дубля";
        const e = new Error(`[tg] сеть: ${info} (${reason})`);
        throw e;
      }
      const wait = delays[attempt];
      log(`[tg] запрос не дошёл (${info}); повтор ${attempt + 1}/${delays.length} через ${Math.round(wait / 1000)} с`);
      await sleep(wait);
    }
  }
}
