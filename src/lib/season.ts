/**
 * Новогодний сезон: показ с 10.12 по 10.01 (для русскоязычных страниц до 14.01).
 * Включается и выключается сам по дате — ручного снятия в январе нет.
 * Решение владельца 14–15.11.2026, сетевая задача «НГ-оформление».
 */
export function isNewYearSeason(now: Date, lang: string): boolean {
  const m = now.getMonth() + 1; // 1–12
  const d = now.getDate();
  if (m === 12) return d >= 10;
  if (m === 1) return d <= (lang === "ru" ? 14 : 10);
  return false;
}
