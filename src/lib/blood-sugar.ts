import { round } from "./blood-units";

/**
 * Пересчёт сахара крови: глюкоза ммоль/л ↔ мг/дл, HbA1c % (NGSP) ↔ ммоль/моль (IFCC),
 * средняя глюкоза eAG по ADAG. Числа совпадают с src/lib/blood-units.ts и
 * scripts/gen-blood-sugar-chart.mjs (печатная таблица считается там по тем же формулам).
 *
 * Источники: молярная масса глюкозы 180,16 г/моль (PubChem CID 5793) → 18,02;
 * NGSP IFCC master equation: % = 0,09148 × ммоль/моль + 2,152;
 * Nathan DM и др., ADAG, Diabetes Care 2008: eAG (мг/дл) = 28,7 × A1c − 46,7.
 */
export const GLUCOSE_FACTOR = 18.02;

export const mmolToMgdl = (mmol: number) => mmol * GLUCOSE_FACTOR;
export const mgdlToMmol = (mgdl: number) => mgdl / GLUCOSE_FACTOR;

/** HbA1c: IFCC ммоль/моль → NGSP % и обратно (формула из blood-units.ts) */
export const ifccToPercent = (ifcc: number) => ifcc / 10.929 + 2.15;
export const percentToIfcc = (pct: number) => (pct - 2.15) * 10.929;

export function eag(pct: number): { mgdl: number; mmol: number } {
  const mgdl = 28.7 * pct - 46.7;
  return { mgdl, mmol: mgdl / GLUCOSE_FACTOR };
}

/** Ряды печатной таблицы: те же, что в PDF/PNG */
export const GLUCOSE_MMOL_ROWS = Array.from({ length: 25 }, (_, i) => round(3 + i * 0.5, 1));
export const GLUCOSE_MGDL_ROWS = Array.from({ length: 25 }, (_, i) => 60 + i * 10);
export const A1C_ROWS = Array.from({ length: 21 }, (_, i) => round(4 + i * 0.5, 1));
