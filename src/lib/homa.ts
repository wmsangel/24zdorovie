/**
 * Индекс HOMA-IR (Homeostasis Model Assessment of Insulin Resistance).
 *
 * Формула Matthews et al., Diabetologia 1985 (PMID 3899825):
 *   HOMA-IR = глюкоза (ммоль/л) × инсулин (мкЕД/мл) / 22,5
 *
 * Эквивалент в мг/дл (глюкоза): делим на 405, потому что 22,5 × 18 = 405
 * (клиническая конвенция 1 ммоль/л ≈ 18 мг/дл; молекулярно ≈ 18,02).
 *
 * Пересчёт инсулина: 1 мкЕД/мл = 1 мЕд/л = 6,945 пмоль/л
 * (Wallace TM, Levy JC, Matthews DR. Use and abuse of HOMA modeling.
 * Diabetes Care. 2004;27(6):1487-1495). Часть лабораторий использует 6,0 —
 * это нужно оговаривать в UI, но в расчёте по умолчанию 6,945.
 *
 * Дополнительно: Gutch M et al. Assessment of insulin sensitivity/resistance.
 * Indian J Endocrinol Metab. 2015;19(1):160-164.
 */

export type GlucoseUnit = "mmol" | "mgdl";
export type InsulinUnit = "microiu" | "pmol";

/** мг/дл в одном ммоль/л глюкозы (клиническая конвенция HOMA: 18) */
export const MGDL_PER_MMOL = 18;

/** пмоль/л в одной мкЕД/мл инсулина (конвенция HOMA) */
export const PMOL_PER_MICROIU = 6.945;

/** Знаменатель формулы при глюкозе в ммоль/л */
export const HOMA_DENOM_MMOL = 22.5;

/** Знаменатель при глюкозе в мг/дл (22,5 × 18 = 405) */
export const HOMA_DENOM_MGDL = HOMA_DENOM_MMOL * MGDL_PER_MMOL;

/** Допустимый диапазон глюкозы в ммоль/л */
export const GLUCOSE_MMOL_MIN = 2;
export const GLUCOSE_MMOL_MAX = 30;

/** Допустимый диапазон инсулина в мкЕД/мл */
export const INSULIN_MICROIU_MIN = 0.5;
export const INSULIN_MICROIU_MAX = 300;

export type HomaBand = "below" | "around" | "above";

export type HomaOk = {
  ok: true;
  value: number;
  glucoseMmol: number;
  insulinMicroIu: number;
  band: HomaBand;
};

export type HomaErr = {
  ok: false;
  error: "invalid" | "glucose_range" | "insulin_range";
};

export type HomaResult = HomaOk | HomaErr;

/** Глюкоза → ммоль/л. Невалидное значение даёт NaN. */
export function toMmolGlucose(value: number, unit: GlucoseUnit): number {
  if (!Number.isFinite(value)) return NaN;
  return unit === "mmol" ? value : value / MGDL_PER_MMOL;
}

/** Инсулин → мкЕД/мл (= мЕд/л). Невалидное значение даёт NaN. */
export function toMicroIuInsulin(value: number, unit: InsulinUnit): number {
  if (!Number.isFinite(value)) return NaN;
  return unit === "microiu" ? value : value / PMOL_PER_MICROIU;
}

/**
 * Чистый расчёт HOMA-IR из уже приведённых единиц.
 * Возвращает NaN при невалидном или неположительном вводе.
 */
export function homaIr(glucoseMmol: number, insulinMicroIu: number): number {
  if (
    !Number.isFinite(glucoseMmol) ||
    !Number.isFinite(insulinMicroIu) ||
    glucoseMmol <= 0 ||
    insulinMicroIu <= 0
  ) {
    return NaN;
  }
  return (glucoseMmol * insulinMicroIu) / HOMA_DENOM_MMOL;
}

/**
 * Мягкие уровни без жёсткого диагноза.
 * Исследования часто берут порог около 2,0–3,0; у метаболически здоровых
 * взрослых индекс обычно около 1. Здесь «around» — зона 2–3.
 */
export function homaBand(value: number): HomaBand {
  if (value < 2) return "below";
  if (value <= 3) return "around";
  return "above";
}

/**
 * Полная проверка ввода + расчёт.
 * Вне диапазона и мусорный ввод → ошибка, не число.
 */
export function validate(
  glucose: number,
  glucoseUnit: GlucoseUnit,
  insulin: number,
  insulinUnit: InsulinUnit
): HomaResult {
  const glucoseMmol = toMmolGlucose(glucose, glucoseUnit);
  const insulinMicroIu = toMicroIuInsulin(insulin, insulinUnit);

  if (
    !Number.isFinite(glucoseMmol) ||
    !Number.isFinite(insulinMicroIu) ||
    glucose <= 0 ||
    insulin <= 0
  ) {
    return { ok: false, error: "invalid" };
  }

  if (glucoseMmol < GLUCOSE_MMOL_MIN || glucoseMmol > GLUCOSE_MMOL_MAX) {
    return { ok: false, error: "glucose_range" };
  }

  if (insulinMicroIu < INSULIN_MICROIU_MIN || insulinMicroIu > INSULIN_MICROIU_MAX) {
    return { ok: false, error: "insulin_range" };
  }

  const value = homaIr(glucoseMmol, insulinMicroIu);
  if (!Number.isFinite(value)) {
    return { ok: false, error: "invalid" };
  }

  return {
    ok: true,
    value,
    glucoseMmol,
    insulinMicroIu,
    band: homaBand(value),
  };
}
