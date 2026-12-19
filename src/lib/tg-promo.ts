/** Пробное окно плашки Telegram: деплой 19.12.2026 + 7 дней, дальше плашка выключена сама. */
export const TG_PROMO_UNTIL = "2026-12-26T23:59:59+06:00";

export function promoActive(now: number = Date.now()): boolean {
  return now < new Date(TG_PROMO_UNTIL).getTime();
}
