"use client";

import { useState } from "react";
import type { Locale } from "@/config/site";
import {
  A1C_ROWS,
  GLUCOSE_MGDL_ROWS,
  GLUCOSE_MMOL_ROWS,
  eag,
  ifccToPercent,
  mgdlToMmol,
  mmolToMgdl,
  percentToIfcc,
} from "@/lib/blood-sugar";
import { round } from "@/lib/blood-units";

/**
 * Конвертер сахара крови: глюкоза ммоль/л ↔ мг/дл, HbA1c % ↔ ммоль/моль + eAG.
 * Только пересчёт единиц, без оценки «норма / не норма»: границы зависят от лаборатории.
 * Формулы и источники — src/lib/blood-sugar.ts. Таблица и файлы — BloodSugarChart.
 */

const COPY = {
  ru: {
    glucose: "Глюкоза крови",
    a1c: "Гликированный гемоглобин (HbA1c)",
    mmol: "ммоль/л",
    mgdl: "мг/дл",
    pct: "HbA1c, %",
    ifcc: "ммоль/моль",
    eagTitle: "Средняя глюкоза за ~3 месяца (eAG)",
    eagNote: "Оценка по формуле ADAG: средний сахар, которому соответствует HbA1c.",
    disclaimer:
      "Пересчёт единиц — арифметика, а не оценка результата. Границы нормы зависят от лаборатории, возраста и ситуации; сверяйтесь с бланком и врачом.",
    tableTitle: "Таблица пересчёта",
    g1: "Глюкоза: ммоль/л → мг/дл",
    g2: "Глюкоза: мг/дл → ммоль/л",
    a1cTable: "HbA1c и средняя глюкоза (eAG)",
    dlTitle: "Скачать таблицу",
    dlSub: "Одна страница с глюкозой и страница с HbA1c, чтобы положить рядом с глюкометром или показать врачу.",
    pdf: "PDF (2 страницы)",
    pngG: "PNG: глюкоза",
    pngA: "PNG: HbA1c",
  },
  en: {
    glucose: "Blood glucose",
    a1c: "HbA1c (glycated haemoglobin)",
    mmol: "mmol/L",
    mgdl: "mg/dL",
    pct: "HbA1c, %",
    ifcc: "mmol/mol",
    eagTitle: "Estimated average glucose (~3 months)",
    eagNote: "From the ADAG equation: the average glucose your HbA1c corresponds to.",
    disclaimer:
      "Unit conversion is arithmetic, not an interpretation of a result. Reference ranges vary by lab, age and situation; compare with your lab report and ask your clinician.",
    tableTitle: "Conversion chart",
    g1: "Glucose: mmol/L → mg/dL",
    g2: "Glucose: mg/dL → mmol/L",
    a1cTable: "HbA1c and estimated average glucose (eAG)",
    dlTitle: "Download the chart",
    dlSub: "One page of glucose values and one of HbA1c, to keep next to your meter or show your clinician.",
    pdf: "PDF (2 pages)",
    pngG: "PNG: glucose",
    pngA: "PNG: HbA1c",
  },
} as const;

const num = (s: string) => parseFloat(s.replace(",", "."));
const fmt = (n: number, d: number) => (Number.isFinite(n) ? round(n, d).toFixed(d) : "");
const fmtL = (n: number, d: number, locale: Locale) =>
  locale === "ru" ? fmt(n, d).replace(".", ",") : fmt(n, d);

const INPUT =
  "mt-2 w-full rounded-xl border border-[var(--line)] bg-[var(--paper)] px-3.5 py-2.5 font-display text-2xl font-semibold tabular-nums";
const LABEL = "block text-[0.78rem] font-bold uppercase tracking-[0.08em] text-[var(--ink-faint)]";

export function BloodSugarConverter({ locale = "ru" }: { locale?: Locale }) {
  const c = COPY[locale] ?? COPY.ru;

  const [mmol, setMmol] = useState("5.5");
  const [mgdl, setMgdl] = useState(fmt(mmolToMgdl(5.5), 0));
  const [pct, setPct] = useState("6.5");
  const [ifcc, setIfcc] = useState(fmt(percentToIfcc(6.5), 0));

  const onMmol = (v: string) => {
    setMmol(v);
    setMgdl(fmt(mmolToMgdl(num(v)), 0));
  };
  const onMgdl = (v: string) => {
    setMgdl(v);
    setMmol(fmt(mgdlToMmol(num(v)), 1));
  };
  const onPct = (v: string) => {
    setPct(v);
    setIfcc(fmt(percentToIfcc(num(v)), 0));
  };
  const onIfcc = (v: string) => {
    setIfcc(v);
    setPct(fmt(ifccToPercent(num(v)), 1));
  };

  const pctNum = num(pct);
  const e = Number.isFinite(pctNum) && pctNum > 0 ? eag(pctNum) : null;

  return (
    <section
      data-accent="clay"
      className="not-prose my-10 overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--surface)]"
    >
      <div className="grid gap-8 p-5 md:p-7">
        <div>
          <h2 className="m-0 font-display text-lg font-semibold">{c.glucose}</h2>
          <div className="mt-3 grid items-end gap-3 sm:grid-cols-[1fr_auto_1fr]">
            <div>
              <label htmlFor="bs-mmol" className={LABEL}>{c.mmol}</label>
              <input id="bs-mmol" type="number" inputMode="decimal" step={0.1} min={0} value={mmol}
                onChange={(ev) => onMmol(ev.target.value)} className={INPUT} />
            </div>
            <div aria-hidden="true" className="hidden pb-3 text-center text-2xl text-[var(--ink-faint)] sm:block">⇄</div>
            <div>
              <label htmlFor="bs-mgdl" className={LABEL}>{c.mgdl}</label>
              <input id="bs-mgdl" type="number" inputMode="decimal" step={1} min={0} value={mgdl}
                onChange={(ev) => onMgdl(ev.target.value)} className={INPUT} />
            </div>
          </div>
          <p className="mt-3 font-display text-[1.25rem] font-semibold text-[var(--accent)]" aria-live="polite">
            {mmol ? fmtL(num(mmol), 1, locale) : "—"} {c.mmol} = {mgdl || "—"} {c.mgdl}
          </p>
        </div>

        <div>
          <h2 className="m-0 font-display text-lg font-semibold">{c.a1c}</h2>
          <div className="mt-3 grid items-end gap-3 sm:grid-cols-[1fr_auto_1fr]">
            <div>
              <label htmlFor="bs-pct" className={LABEL}>{c.pct}</label>
              <input id="bs-pct" type="number" inputMode="decimal" step={0.1} min={0} value={pct}
                onChange={(ev) => onPct(ev.target.value)} className={INPUT} />
            </div>
            <div aria-hidden="true" className="hidden pb-3 text-center text-2xl text-[var(--ink-faint)] sm:block">⇄</div>
            <div>
              <label htmlFor="bs-ifcc" className={LABEL}>{c.ifcc}</label>
              <input id="bs-ifcc" type="number" inputMode="decimal" step={1} min={0} value={ifcc}
                onChange={(ev) => onIfcc(ev.target.value)} className={INPUT} />
            </div>
          </div>
          <div className="mt-3 rounded-xl border border-[var(--line)] bg-[var(--accent-tint)] p-4" aria-live="polite">
            <p className="m-0 font-semibold">{c.eagTitle}</p>
            <p className="m-0 mt-1 font-display text-[1.25rem] font-semibold tabular-nums text-[var(--accent)]">
              {e ? `${fmtL(e.mmol, 1, locale)} ${c.mmol} (${fmt(e.mgdl, 0)} ${c.mgdl})` : "—"}
            </p>
            <p className="m-0 mt-1 text-[0.9rem] text-[var(--ink-soft)]">{c.eagNote}</p>
          </div>
        </div>

        <p className="m-0 text-[0.8rem] leading-relaxed text-[var(--ink-faint)]">{c.disclaimer}</p>
      </div>
    </section>
  );
}

/** Печатная таблица (статический HTML — читается и краулером) + кнопки скачивания */
export function BloodSugarChart({ locale = "ru" }: { locale?: Locale }) {
  const c = COPY[locale] ?? COPY.ru;
  const d = (n: number, k: number) => fmtL(n, k, locale);
  const th = "px-3 py-2 text-left text-[0.8rem] font-bold uppercase tracking-[0.06em] text-[var(--ink-faint)]";
  const td = "px-3 py-1.5 tabular-nums";
  const box = "overflow-x-auto rounded-xl border border-[var(--line)] bg-[var(--surface)]";
  const dl = (file: string, format: string, label: string) => (
    <a
      href={`/downloads/blood-sugar-chart-${file}`}
      download
      data-track="download"
      data-track-tool="blood-sugar-converter"
      data-track-format={format}
      data-track-locale={locale}
      className="inline-flex items-center gap-2 rounded-xl bg-[var(--brand)] px-4 py-2 font-semibold text-white no-underline hover:opacity-90"
    >
      ⬇ {label}
    </a>
  );

  return (
    <div className="not-prose my-8 grid gap-6">
      <div className="rounded-2xl border border-[var(--line)] bg-[var(--brand-tint)] p-5">
        <p className="m-0 text-base font-semibold text-[var(--brand-strong)]">{c.dlTitle}</p>
        <p className="mb-4 mt-1 text-[0.95rem] text-[var(--ink-soft)]">{c.dlSub}</p>
        <div className="flex flex-wrap gap-3">
          {dl(`${locale}.pdf`, "pdf", c.pdf)}
          {dl(`${locale}-glucose.png`, "png", c.pngG)}
          {dl(`${locale}-a1c.png`, "png", c.pngA)}
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <div className={box}>
          <table className="w-full border-collapse">
            <caption className="px-3 pt-3 text-left font-semibold">{c.g1}</caption>
            <thead><tr><th className={th}>{c.mmol}</th><th className={th}>{c.mgdl}</th></tr></thead>
            <tbody>
              {GLUCOSE_MMOL_ROWS.map((m) => (
                <tr key={m} className="border-t border-[var(--line)]">
                  <td className={`${td} font-semibold`}>{d(m, 1)}</td>
                  <td className={td}>{Math.round(mmolToMgdl(m))}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className={box}>
          <table className="w-full border-collapse">
            <caption className="px-3 pt-3 text-left font-semibold">{c.g2}</caption>
            <thead><tr><th className={th}>{c.mgdl}</th><th className={th}>{c.mmol}</th></tr></thead>
            <tbody>
              {GLUCOSE_MGDL_ROWS.map((g) => (
                <tr key={g} className="border-t border-[var(--line)]">
                  <td className={`${td} font-semibold`}>{g}</td>
                  <td className={td}>{d(mgdlToMmol(g), 1)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className={box}>
        <table className="w-full border-collapse">
          <caption className="px-3 pt-3 text-left font-semibold">{c.a1cTable}</caption>
          <thead>
            <tr>
              <th className={th}>{c.pct}</th>
              <th className={th}>{c.ifcc}</th>
              <th className={th}>eAG, {c.mgdl}</th>
              <th className={th}>eAG, {c.mmol}</th>
            </tr>
          </thead>
          <tbody>
            {A1C_ROWS.map((p) => {
              const g = eag(p);
              return (
                <tr key={p} className="border-t border-[var(--line)]">
                  <td className={`${td} font-semibold`}>{d(p, 1)}</td>
                  <td className={td}>{Math.round(percentToIfcc(p))}</td>
                  <td className={td}>{Math.round(g.mgdl)}</td>
                  <td className={td}>{d(g.mmol, 1)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
