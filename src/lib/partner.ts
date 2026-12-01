/**
 * Партнёрские ссылки Admitad/Indoleads под click-time токеном (вариант B').
 * В HTML такой ссылки нет: ProductCard/OfferBlock берут из полного адреса только
 * id (`ad-<хост>-<4 знака токена>`), а сам адрес лежит в functions/partners.json,
 * который собирает scripts/gen-partners.mjs. Алгоритм id продублирован в скрипте —
 * менять синхронно (проверка: node scripts/test-gotoken.mjs).
 */
const PARTNER_RE = /^https:\/\/(?:[a-z0-9]+\.(?:com|net)\/g\/|gettracker\.net\/)/i;

export function partnerId(href: string): string | null {
  if (!PARTNER_RE.test(href)) return null;
  let u: URL;
  try {
    u = new URL(href);
  } catch {
    return null;
  }
  const token = u.pathname.split("/").filter(Boolean).pop() ?? "";
  return `ad-${u.hostname.split(".")[0]}-${token.slice(0, 4)}`.toLowerCase();
}
