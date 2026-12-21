/** Пробное окно плашки Telegram: 19–31.12.2026 включительно (продлено 21.12), дальше плашка выключена сама. */
export const TG_PROMO_UNTIL = "2026-12-31T23:59:59+06:00";

export function promoActive(now: number = Date.now()): boolean {
  return now < new Date(TG_PROMO_UNTIL).getTime();
}
