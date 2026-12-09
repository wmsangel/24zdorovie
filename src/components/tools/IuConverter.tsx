"use client";

import { useState } from "react";
import type { Locale } from "@/config/site";
import { FORMS, MCG_PER_IU, convertIu, type IuForm, type IuUnit } from "@/lib/iu-convert";

/**
 * Конвертер МЕ ↔ мкг ↔ мг для витаминов A, D и E.
 *
 * МЕ — мера активности, а не массы, поэтому нужен выбор витамина и формы
 * (коэффициенты NIH ODS — в src/lib/iu-convert.ts). Вводится одно число и его
 * единица, пересчитываются остальные. Пересчёт единиц, а не рекомендация дозы.
 */

const COPY = {
  ru: {
    vitamin: "Витамин и форма",
    value: "Значение",
    unit: "Единица",
    result: "Результат",
    forms: {
      d: "Витамин D (D2 и D3)",
      a_retinol: "Витамин A: ретинол и его эфиры (пальмитат, ацетат)",
      a_bcarotene_supp: "Витамин A: бета-каротин из добавок",
      a_bcarotene_food: "Витамин A: бета-каротин из еды",
      e_natural: "Витамин E: натуральный (d-альфа-токоферол)",
      e_synthetic: "Витамин E: синтетический (dl-альфа-токоферол)",
    } as Record<IuForm, string>,
    units: { iu: "МЕ", mcg: "мкг", mg: "мг" } as Record<IuUnit, string>,
    unitsLong: { iu: "международные единицы (МЕ)", mcg: "микрограммы (мкг)", mg: "миллиграммы (мг)" } as Record<IuUnit, string>,
    factor: "Коэффициент",
    perIu: "в одной МЕ",
    raeNote: "Для витамина A масса — в мкг RAE (ретиноловых эквивалентов активности); для D и E — масса самой формы, как на этикетке.",
    disclaimer:
      "Это пересчёт единиц, а не рекомендация по дозе. Сколько принимать, решает врач по вашим анализам; у витаминов A и E есть верхние пределы безопасного потребления.",
  },
  en: {
    vitamin: "Vitamin and form",
    value: "Value",
    unit: "Unit",
    result: "Result",
    forms: {
      d: "Vitamin D (D2 and D3)",
      a_retinol: "Vitamin A: retinol and its esters (palmitate, acetate)",
      a_bcarotene_supp: "Vitamin A: beta-carotene from supplements",
      a_bcarotene_food: "Vitamin A: beta-carotene from food",
      e_natural: "Vitamin E: natural (d-alpha-tocopherol)",
      e_synthetic: "Vitamin E: synthetic (dl-alpha-tocopherol)",
    } as Record<IuForm, string>,
    units: { iu: "IU", mcg: "mcg", mg: "mg" } as Record<IuUnit, string>,
    unitsLong: { iu: "international units (IU)", mcg: "micrograms (mcg)", mg: "milligrams (mg)" } as Record<IuUnit, string>,
    factor: "Factor",
    perIu: "per 1 IU",
    raeNote: "For vitamin A the mass is in mcg RAE (retinol activity equivalents); for D and E it is the mass of the named form, as printed on the label.",
    disclaimer:
      "This is a unit conversion, not a dosing recommendation. How much to take is a decision for your doctor based on your tests; vitamins A and E have upper safe intake limits.",
  },
} as const;

function fmt(n: number): string {
  if (!Number.isFinite(n)) return "—";
  const digits = Math.abs(n) >= 100 ? 1 : 3;
  return Number(n.toFixed(digits)).toLocaleString("en-US", { maximumFractionDigits: digits });
}

export function IuConverter({ locale = "ru" }: { locale?: Locale }) {
  const c = COPY[locale] ?? COPY.ru;
  const [form, setForm] = useState<IuForm>("d");
  const [valueStr, setValueStr] = useState("1000");
  const [unit, setUnit] = useState<IuUnit>("iu");

  const n = parseFloat(valueStr.replace(",", "."));
  const r = convertIu(form, n, unit);
  const order: IuUnit[] = ["iu", "mcg", "mg"];
  const mcgPerIu = MCG_PER_IU[form];

  return (
    <section
      data-accent="amber"
      className="not-prose my-10 overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--surface)]"
    >
      <div className="grid gap-5 p-5 md:p-7">
        <div>
          <label
            htmlFor="iuc-form"
            className="block text-[0.78rem] font-bold uppercase tracking-[0.08em] text-[var(--ink-faint)]"
          >
            {c.vitamin}
          </label>
          <select
            id="iuc-form"
            value={form}
            onChange={(e) => setForm(e.target.value as IuForm)}
            className="mt-2 w-full rounded-xl border border-[var(--line)] bg-[var(--paper)] px-3.5 py-2.5 font-semibold"
          >
            {FORMS.map((f) => (
              <option key={f} value={f}>
                {c.forms[f]}
              </option>
            ))}
          </select>
        </div>
        <div className="grid items-end gap-3 sm:grid-cols-[1fr_auto]">
          <div>
            <label
              htmlFor="iuc-value"
              className="block text-[0.78rem] font-bold uppercase tracking-[0.08em] text-[var(--ink-faint)]"
            >
              {c.value}
            </label>
            <input
              id="iuc-value"
              type="number"
              inputMode="decimal"
              step="any"
              min={0}
              value={valueStr}
              onChange={(e) => setValueStr(e.target.value)}
              className="mt-2 w-full rounded-xl border border-[var(--line)] bg-[var(--paper)] px-3.5 py-2.5 font-display text-2xl font-semibold tabular-nums"
            />
          </div>
          <div>
            <label
              htmlFor="iuc-unit"
              className="block text-[0.78rem] font-bold uppercase tracking-[0.08em] text-[var(--ink-faint)]"
            >
              {c.unit}
            </label>
            <select
              id="iuc-unit"
              value={unit}
              onChange={(e) => setUnit(e.target.value as IuUnit)}
              className="mt-2 w-full rounded-xl border border-[var(--line)] bg-[var(--paper)] px-3.5 py-2.5 font-semibold"
            >
              {order.map((u) => (
                <option key={u} value={u}>
                  {c.unitsLong[u]}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="border-t border-[var(--line)] bg-[var(--accent-tint)] p-5 md:p-7" aria-live="polite">
        <p className="text-[0.78rem] font-bold uppercase tracking-[0.08em] text-[var(--ink-faint)]">{c.result}</p>
        <div className="mt-2 grid gap-2 sm:grid-cols-3">
          {order.map((u) => (
            <div
              key={u}
              className={`rounded-xl border border-[var(--line)] bg-[var(--surface)] px-4 py-3 ${u === unit ? "opacity-70" : ""}`}
            >
              <p className="font-display text-xl font-semibold tabular-nums text-[var(--accent)]">{fmt(r[u])}</p>
              <p className="text-[0.85rem] text-[var(--ink-soft)]">{c.unitsLong[u]}</p>
            </div>
          ))}
        </div>
        <p className="mt-4 text-[0.9rem] leading-relaxed text-[var(--ink-soft)]">
          {c.factor}: 1 {c.units.iu} = {fmt(mcgPerIu)} {c.units.mcg} ({c.perIu}). {c.raeNote}
        </p>
        <p className="mt-5 text-[0.8rem] leading-relaxed text-[var(--ink-faint)]">{c.disclaimer}</p>
      </div>
    </section>
  );
}
