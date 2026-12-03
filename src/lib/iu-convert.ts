/**
 * Перевод международных единиц (МЕ) в массу для витаминов A, D и E.
 *
 * МЕ — не единица массы, а мера биологической активности, поэтому коэффициент
 * зависит от витамина И от химической формы. Все коэффициенты — из таблиц
 * перевода NIH Office of Dietary Supplements (fact sheets Vitamin A, D, E):
 *
 *  - витамин D: 1 мкг = 40 МЕ, то есть 1 МЕ = 0,025 мкг (D2 и D3 одинаково);
 *  - витамин A, ретинол и его эфиры (ретинилпальмитат/-ацетат): 1 МЕ = 0,3 мкг RAE;
 *  - витамин A, бета-каротин из добавок: 1 МЕ = 0,15 мкг RAE;
 *  - витамин A, бета-каротин из еды: 1 МЕ = 0,05 мкг RAE;
 *  - витамин E, натуральный (RRR-/d-альфа-токоферол): 1 МЕ = 0,67 мг;
 *  - витамин E, синтетический (all-rac-/dl-альфа-токоферол): 1 МЕ = 0,9 мг.
 *    Это масса самой формы, как на этикетке; в пересчёте на активный RRR-токоферол
 *    та же МЕ даёт 0,45 мг (мг α-токоферола), и именно поэтому верхний предел
 *    1000 мг у NIH равен 1500 МЕ натурального или 1100 МЕ синтетического.
 *
 * Масса считается в мкг: RAE для A, масса указанной формы для D и E.
 * Это пересчёт единиц, а не рекомендация по дозе.
 */
export type IuForm =
  | "d"
  | "a_retinol"
  | "a_bcarotene_supp"
  | "a_bcarotene_food"
  | "e_natural"
  | "e_synthetic";

/** мкг активного вещества в одной МЕ */
export const MCG_PER_IU: Record<IuForm, number> = {
  d: 0.025,
  a_retinol: 0.3,
  a_bcarotene_supp: 0.15,
  a_bcarotene_food: 0.05,
  e_natural: 670,
  e_synthetic: 900,
};

export const FORMS: IuForm[] = [
  "d",
  "a_retinol",
  "a_bcarotene_supp",
  "a_bcarotene_food",
  "e_natural",
  "e_synthetic",
];

export type IuUnit = "iu" | "mcg" | "mg";

export type IuResult = { iu: number; mcg: number; mg: number };

/** Вводится одно значение в одной единице — возвращаются все три. */
export function convertIu(form: IuForm, value: number, unit: IuUnit): IuResult {
  if (!Number.isFinite(value) || value < 0) return { iu: NaN, mcg: NaN, mg: NaN };
  const k = MCG_PER_IU[form];
  const mcg = unit === "mcg" ? value : unit === "mg" ? value * 1000 : value * k;
  return { iu: mcg / k, mcg, mg: mcg / 1000 };
}
