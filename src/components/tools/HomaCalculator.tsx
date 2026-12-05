"use client";

import { useState } from "react";
import type { Locale } from "@/config/site";
import {
  MGDL_PER_MMOL,
  PMOL_PER_MICROIU,
  type GlucoseUnit,
  type InsulinUnit,
  validate,
} from "@/lib/homa";

/**
 * Калькулятор HOMA-IR: глюкоза и инсулин натощак → индекс.
 * Формула и валидация — в src/lib/homa.ts. Пересчёт и оценка, не диагноз.
 */

const COPY = {
  ru: {
    glucose: "Глюкоза натощак",
    insulin: "Инсулин натощак",
    glucoseUnits: {
      mmol: "ммоль/л",
      mgdl: "мг/дл",
    } as Record<GlucoseUnit, string>,
    insulinUnits: {
      microiu: "мкЕД/мл (= мЕд/л)",
      pmol: "пмоль/л",
    } as Record<InsulinUnit, string>,
    result: "HOMA-IR",
    formula: "Формула",
    formulaLine: (g: string, i: string, v: string) =>
      `${g} ммоль/л × ${i} мкЕД/мл ÷ 22,5 = ${v}`,
    bands: {
      below: "Ниже типичного порога исследований: у метаболически здоровых взрослых индекс обычно около 1.",
      around:
        "Около порога, который в исследованиях часто берут в диапазоне примерно 2,0–3,0 — зависит от популяции и метода лаборатории.",
      above:
        "Выше типичного исследовательского порога. Это не диагноз: обсудите результат с врачом вместе с остальными анализами.",
    },
    caveat:
      "Универсального «нормального» порога нет: цифра зависит от лаборатории, возраста и этнической группы. Решает врач.",
    insulinNote:
      "1 мкЕД/мл = 6,945 пмоль/л (конвенция HOMA). У части лабораторий коэффициент 6,0 — сверьте бланк.",
    errors: {
      invalid: "Введите положительные числа глюкозы и инсулина.",
      glucose_range: "Глюкоза вне допустимого диапазона: 2–30 ммоль/л (36–540 мг/дл).",
      insulin_range: "Инсулин вне допустимого диапазона: 0,5–300 мкЕД/мл.",
    },
    fasting:
      "Пробы строго натощак (8–12 часов без еды). Не на фоне инсулина или препаратов, меняющих глюкозу, без согласования с врачом. При сахарном диабете и приёме инсулина HOMA-IR ненадёжен.",
    disclaimer: "Пересчёт и оценка, не диагноз. Не заменяет консультацию врача.",
  },
  en: {
    glucose: "Fasting glucose",
    insulin: "Fasting insulin",
    glucoseUnits: {
      mmol: "mmol/L",
      mgdl: "mg/dL",
    } as Record<GlucoseUnit, string>,
    insulinUnits: {
      microiu: "µIU/mL (= mU/L)",
      pmol: "pmol/L",
    } as Record<InsulinUnit, string>,
    result: "HOMA-IR",
    formula: "Formula",
    formulaLine: (g: string, i: string, v: string) =>
      `${g} mmol/L × ${i} µIU/mL ÷ 22.5 = ${v}`,
    bands: {
      below: "Below the typical research threshold: in metabolically healthy adults the index is usually around 1.",
      around:
        "Around the threshold studies often use (roughly 2.0–3.0) — it depends on the population and the lab method.",
      above:
        "Above the typical research threshold. This is not a diagnosis: discuss the result with a clinician alongside your other labs.",
    },
    caveat:
      "There is no universal 'normal' cut-off: the number depends on the lab, age and ethnicity. A clinician decides.",
    insulinNote:
      "1 µIU/mL = 6.945 pmol/L (HOMA convention). Some labs use 6.0 — check your report.",
    errors: {
      invalid: "Enter positive numbers for glucose and insulin.",
      glucose_range: "Glucose outside the allowed range: 2–30 mmol/L (36–540 mg/dL).",
      insulin_range: "Insulin outside the allowed range: 0.5–300 µIU/mL.",
    },
    fasting:
      "Samples must be strictly fasting (8–12 hours without food). Not while on insulin or glucose-altering drugs unless your clinician agrees. In diabetes treated with insulin, HOMA-IR is unreliable.",
    disclaimer: "A calculation and orientation, not a diagnosis. It does not replace medical advice.",
  },
} as const;

function fmt(n: number, digits = 2): string {
  return n.toLocaleString("en-US", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
}

export function HomaCalculator({ locale = "ru" }: { locale?: Locale }) {
  const c = COPY[locale] ?? COPY.ru;
  const [glucoseStr, setGlucoseStr] = useState("5");
  const [insulinStr, setInsulinStr] = useState("9");
  const [glucoseUnit, setGlucoseUnit] = useState<GlucoseUnit>("mmol");
  const [insulinUnit, setInsulinUnit] = useState<InsulinUnit>("microiu");

  const glucose = parseFloat(glucoseStr.replace(",", "."));
  const insulin = parseFloat(insulinStr.replace(",", "."));
  const r = validate(glucose, glucoseUnit, insulin, insulinUnit);

  return (
    <section
      data-accent="clay"
      className="not-prose my-10 overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--surface)]"
    >
      <div className="grid gap-5 p-5 md:grid-cols-2 md:p-7">
        <div>
          <label
            htmlFor="homa-glucose"
            className="block text-[0.78rem] font-bold uppercase tracking-[0.08em] text-[var(--ink-faint)]"
          >
            {c.glucose}
          </label>
          <div className="mt-2 grid grid-cols-[1fr_auto] gap-2">
            <input
              id="homa-glucose"
              type="number"
              inputMode="decimal"
              step="any"
              min={0}
              value={glucoseStr}
              onChange={(e) => setGlucoseStr(e.target.value)}
              className="w-full rounded-xl border border-[var(--line)] bg-[var(--paper)] px-3.5 py-2.5 font-display text-2xl font-semibold tabular-nums"
            />
            <select
              id="homa-glucose-unit"
              aria-label={c.glucose}
              value={glucoseUnit}
              onChange={(e) => setGlucoseUnit(e.target.value as GlucoseUnit)}
              className="rounded-xl border border-[var(--line)] bg-[var(--paper)] px-3 py-2.5 font-semibold"
            >
              {(Object.keys(c.glucoseUnits) as GlucoseUnit[]).map((u) => (
                <option key={u} value={u}>
                  {c.glucoseUnits[u]}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div>
          <label
            htmlFor="homa-insulin"
            className="block text-[0.78rem] font-bold uppercase tracking-[0.08em] text-[var(--ink-faint)]"
          >
            {c.insulin}
          </label>
          <div className="mt-2 grid grid-cols-[1fr_auto] gap-2">
            <input
              id="homa-insulin"
              type="number"
              inputMode="decimal"
              step="any"
              min={0}
              value={insulinStr}
              onChange={(e) => setInsulinStr(e.target.value)}
              className="w-full rounded-xl border border-[var(--line)] bg-[var(--paper)] px-3.5 py-2.5 font-display text-2xl font-semibold tabular-nums"
            />
            <select
              id="homa-insulin-unit"
              aria-label={c.insulin}
              value={insulinUnit}
              onChange={(e) => setInsulinUnit(e.target.value as InsulinUnit)}
              className="rounded-xl border border-[var(--line)] bg-[var(--paper)] px-3 py-2.5 font-semibold"
            >
              {(Object.keys(c.insulinUnits) as InsulinUnit[]).map((u) => (
                <option key={u} value={u}>
                  {c.insulinUnits[u]}
                </option>
              ))}
            </select>
          </div>
          <p className="mt-2 text-[0.8rem] leading-relaxed text-[var(--ink-faint)]">{c.insulinNote}</p>
        </div>
      </div>

      <div className="border-t border-[var(--line)] bg-[var(--accent-tint)] p-5 md:p-7" aria-live="polite">
        <p className="text-[0.78rem] font-bold uppercase tracking-[0.08em] text-[var(--ink-faint)]">
          {c.result}
        </p>
        {r.ok ? (
          <>
            <p className="mt-2 font-display text-[2.4rem] font-semibold leading-none tabular-nums text-[var(--accent)]">
              {fmt(r.value)}
            </p>
            <p className="mt-4 text-[0.9rem] leading-relaxed text-[var(--ink-soft)]">
              <span className="font-semibold text-[var(--ink)]">{c.formula}: </span>
              {c.formulaLine(fmt(r.glucoseMmol), fmt(r.insulinMicroIu), fmt(r.value))}
            </p>
            <p className="mt-3 max-w-2xl text-[0.95rem] leading-relaxed text-[var(--ink-soft)]">
              {c.bands[r.band]}
            </p>
            <p className="mt-2 max-w-2xl text-[0.9rem] leading-relaxed text-[var(--ink-soft)]">{c.caveat}</p>
          </>
        ) : (
          <p className="mt-2 text-[1.05rem] font-semibold text-[var(--ink)]">{c.errors[r.error]}</p>
        )}
        <p className="mt-5 text-[0.85rem] leading-relaxed text-[var(--ink-soft)]">{c.fasting}</p>
        <p className="mt-3 text-[0.8rem] leading-relaxed text-[var(--ink-faint)]">{c.disclaimer}</p>
        <p className="mt-2 text-[0.75rem] tabular-nums text-[var(--ink-faint)]">
          1 mmol/L ≈ {fmt(MGDL_PER_MMOL, 3)} mg/dL · 1 µIU/mL = {fmt(PMOL_PER_MICROIU, 3)} pmol/L
        </p>
      </div>
    </section>
  );
}
