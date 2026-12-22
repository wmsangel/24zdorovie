"use client";

import { useMemo, useState } from "react";
import type { Locale } from "@/config/site";
import { track } from "@/lib/track";
import {
  ANALYTES,
  estimatedAverageGlucose,
  getAnalyte,
  round,
  siToConv,
  convToSi,
} from "@/lib/blood-units";

/**
 * Конвертер единиц анализов крови: СИ ↔ традиционные (США).
 *
 * Два поля связаны в обе стороны — правка любого пересчитывает второе,
 * поэтому инструмент отвечает и на «ммоль/л → мг/дл», и на обратный запрос.
 * Рядом с результатом всегда стоит ориентир нормы в обеих единицах, но
 * без диагноза: пороги зависят от лаборатории, пола и риска.
 *
 * Коэффициенты и формулы — в src/lib/blood-units.ts.
 */

const COPY = {
  ru: {
    analyte: "Показатель",
    equals: "равно",
    refTitle: "Ориентир нормы",
    refRange: (lo: string, hi: string) => `${lo} – ${hi}`,
    refBelow: (v: string) => `ниже ${v}`,
    refAbove: (v: string) => `выше ${v}`,
    eagTitle: "Средняя глюкоза за ~3 месяца (eAG)",
    eagValue: (mgdl: string, mmol: string) => `${mmol} ммоль/л (${mgdl} мг/дл)`,
    eagNote: "Оценка по формуле ADAG — усреднённый сахар, которому соответствует ваш HbA1c.",
    refCaption:
      "Ориентир для взрослого, не диагноз: точные границы зависят от лаборатории, пола и возраста.",
    disclaimer:
      "Пересчёт единиц — арифметика и не заменяет интерпретацию врача. Нормы в разных лабораториях отличаются; сравнивайте результат с референсными значениями своего бланка.",
    modeOne: "Один показатель",
    modeMany: "Несколько показателей",
    manyHint: "Добавьте строки по числу показателей в бланке и выберите направление пересчёта.",
    dirSi: "СИ → традиционные (ммоль/л → мг/дл)",
    dirConv: "Традиционные → СИ (мг/дл → ммоль/л)",
    addRow: "Добавить показатель",
    removeRow: "Убрать строку",
    value: "Значение",
    result: "Результат",
    savePdf: "Сохранить как PDF / распечатать",
    pdfHint: "Откроется окно печати: выберите «Сохранить как PDF». Данные остаются на вашем устройстве.",
    printTitle: "Пересчёт единиц анализов",
    printDate: "Дата пересчёта",
    printSource: "Коэффициенты и источники — на странице калькулятора",
    printMarker: "Показатель",
    printFrom: "Было",
    printTo: "Стало",
  },
  en: {
    analyte: "Marker",
    equals: "equals",
    refTitle: "Reference range",
    refRange: (lo: string, hi: string) => `${lo} – ${hi}`,
    refBelow: (v: string) => `below ${v}`,
    refAbove: (v: string) => `above ${v}`,
    eagTitle: "Estimated average glucose (~3 months)",
    eagValue: (mgdl: string, mmol: string) => `${mmol} mmol/L (${mgdl} mg/dL)`,
    eagNote: "From the ADAG equation — the average glucose your HbA1c corresponds to.",
    refCaption:
      "An adult reference, not a diagnosis: exact cut-offs vary by lab, sex and age.",
    disclaimer:
      "Unit conversion is arithmetic and does not replace a clinician's reading. Lab reference ranges differ; compare your result with the reference values printed on your own report.",
    modeOne: "One marker",
    modeMany: "Several markers",
    manyHint: "Add one row per marker on your report and choose the direction of the conversion.",
    dirSi: "SI → conventional (mmol/L → mg/dL)",
    dirConv: "Conventional → SI (mg/dL → mmol/L)",
    addRow: "Add a marker",
    removeRow: "Remove row",
    value: "Value",
    result: "Result",
    savePdf: "Save as PDF / print",
    pdfHint: "The print dialog opens: choose “Save as PDF”. Your data stays on your device.",
    printTitle: "Lab unit conversion",
    printDate: "Converted on",
    printSource: "Factors and sources are on the converter page",
    printMarker: "Marker",
    printFrom: "Entered",
    printTo: "Converted",
  },
} as const;

function fmt(n: number, decimals: number): string {
  if (!Number.isFinite(n)) return "—";
  return round(n, decimals).toLocaleString("en-US", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

type Row = { key: number; id: string; str: string };
const MAX_ROWS = 12;
const NEXT_KEY = { n: 3 };

function MultiConverter({ locale, c }: { locale: Locale; c: (typeof COPY)[Locale] }) {
  const [dir, setDir] = useState<"si" | "conv">("si");
  const [rows, setRows] = useState<Row[]>(() =>
    ANALYTES.slice(0, 3).map((a, i) => ({
      key: i,
      id: a.id,
      str: fmt(a.siDefault, a.siDecimals),
    }))
  );

  const computed = rows.map((r) => {
    const a = getAnalyte(r.id) ?? ANALYTES[0];
    const n = parseFloat(r.str.replace(",", "."));
    const ok = Number.isFinite(n) && n >= 0;
    const fromUnit = dir === "si" ? a.siUnit[locale] : a.convUnit[locale];
    const toUnit = dir === "si" ? a.convUnit[locale] : a.siUnit[locale];
    const out = ok
      ? dir === "si"
        ? fmt(siToConv(a, n), a.convDecimals)
        : fmt(convToSi(a, n), a.siDecimals)
      : "—";
    return { r, a, ok, fromUnit, toUnit, out };
  });

  function update(key: number, patch: Partial<Row>) {
    setRows((rs) => rs.map((r) => (r.key === key ? { ...r, ...patch } : r)));
  }
  function changeAnalyte(key: number, nextId: string) {
    const a = getAnalyte(nextId);
    if (!a) return;
    // Подставляем типичное значение в выбранной единице, чтобы поле не оставалось в чужом масштабе
    const start = dir === "si" ? fmt(a.siDefault, a.siDecimals) : fmt(siToConv(a, a.siDefault), a.convDecimals);
    update(key, { id: nextId, str: start });
  }
  function switchDir(next: "si" | "conv") {
    if (next === dir) return;
    // Переносим результат в поле ввода: человек видит ту же величину в другой единице
    setRows((rs) =>
      rs.map((r) => {
        const a = getAnalyte(r.id) ?? ANALYTES[0];
        const n = parseFloat(r.str.replace(",", "."));
        if (!Number.isFinite(n)) return r;
        return {
          ...r,
          str: next === "conv" ? fmt(siToConv(a, n), a.convDecimals) : fmt(convToSi(a, n), a.siDecimals),
        };
      })
    );
    setDir(next);
  }
  function addRow() {
    if (rows.length >= MAX_ROWS) return;
    const a = ANALYTES[0];
    setRows((rs) => [
      ...rs,
      {
        key: NEXT_KEY.n++,
        id: a.id,
        str: dir === "si" ? fmt(a.siDefault, a.siDecimals) : fmt(siToConv(a, a.siDefault), a.convDecimals),
      },
    ]);
  }
  function removeRow(key: number) {
    setRows((rs) => (rs.length > 1 ? rs.filter((r) => r.key !== key) : rs));
  }
  function savePdf() {
    track("print", { tool: "blood-test-unit-converter", format: "pdf", rows: rows.length });
    window.print();
  }

  const today = new Date().toLocaleDateString(locale === "ru" ? "ru-RU" : "en-GB");

  return (
    <>
      <div className="grid gap-5 p-5 md:p-7">
        <p className="text-[0.95rem] text-[var(--ink-soft)]">{c.manyHint}</p>
        <div role="radiogroup" className="flex flex-wrap gap-2">
          {(["si", "conv"] as const).map((d) => (
            <button
              key={d}
              type="button"
              role="radio"
              aria-checked={dir === d}
              onClick={() => switchDir(d)}
              className={`min-h-[2.75rem] rounded-xl border px-3.5 text-[0.9rem] font-semibold ${
                dir === d
                  ? "border-[var(--accent)] bg-[var(--accent-tint)] text-[var(--accent)]"
                  : "border-[var(--line)] bg-[var(--paper)] text-[var(--ink-soft)]"
              }`}
            >
              {d === "si" ? c.dirSi : c.dirConv}
            </button>
          ))}
        </div>

        <ul className="grid gap-3">
          {computed.map(({ r, a, fromUnit, toUnit, out }) => (
            <li
              key={r.key}
              className="grid items-end gap-2 sm:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_minmax(0,1fr)_auto]"
            >
              <div>
                <label
                  htmlFor={`bum-an-${r.key}`}
                  className="block text-[0.74rem] font-bold uppercase tracking-[0.08em] text-[var(--ink-faint)]"
                >
                  {c.analyte}
                </label>
                <select
                  id={`bum-an-${r.key}`}
                  value={r.id}
                  onChange={(e) => changeAnalyte(r.key, e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-[var(--line)] bg-[var(--paper)] px-3 py-2.5 font-semibold"
                >
                  {ANALYTES.map((x) => (
                    <option key={x.id} value={x.id}>
                      {x.name[locale]}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label
                  htmlFor={`bum-v-${r.key}`}
                  className="block text-[0.74rem] font-bold uppercase tracking-[0.08em] text-[var(--ink-faint)]"
                >
                  {c.value}, {fromUnit}
                </label>
                <input
                  id={`bum-v-${r.key}`}
                  type="number"
                  inputMode="decimal"
                  min={0}
                  step={dir === "si" ? a.siStep : 10 ** -a.convDecimals}
                  value={r.str}
                  onChange={(e) => update(r.key, { str: e.target.value })}
                  className="mt-1.5 w-full rounded-xl border border-[var(--line)] bg-[var(--paper)] px-3 py-2.5 font-display text-xl font-semibold tabular-nums"
                />
              </div>
              <div>
                <p className="block text-[0.74rem] font-bold uppercase tracking-[0.08em] text-[var(--ink-faint)]">
                  {c.result}
                </p>
                <p className="mt-1.5 min-h-[2.9rem] rounded-xl bg-[var(--accent-tint)] px-3 py-2.5 font-display text-xl font-semibold tabular-nums text-[var(--accent)]">
                  {out}{" "}
                  <span className="text-[0.8rem] font-semibold text-[var(--ink-soft)]">{toUnit}</span>
                </p>
              </div>
              <button
                type="button"
                onClick={() => removeRow(r.key)}
                disabled={rows.length < 2}
                aria-label={c.removeRow}
                className="min-h-[2.75rem] min-w-[2.75rem] rounded-xl border border-[var(--line)] text-[var(--ink-faint)] disabled:opacity-40"
              >
                ×
              </button>
            </li>
          ))}
        </ul>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={addRow}
            disabled={rows.length >= MAX_ROWS}
            className="min-h-[2.75rem] rounded-xl border border-[var(--line)] bg-[var(--paper)] px-4 font-semibold disabled:opacity-40"
          >
            + {c.addRow}
          </button>
          <button
            type="button"
            onClick={savePdf}
            className="min-h-[2.75rem] rounded-xl bg-[var(--brand-strong)] px-4 font-semibold text-[var(--surface)]"
          >
            {c.savePdf}
          </button>
        </div>
        <p className="text-[0.8rem] text-[var(--ink-faint)]">{c.pdfHint}</p>
      </div>

      <div className="border-t border-[var(--line)] bg-[var(--accent-tint)] p-5 md:p-7" aria-live="polite">
        <p className="sr-only">
          {computed.map((x) => `${x.a.name[locale]}: ${x.out} ${x.toUnit}`).join("; ")}
        </p>
        <p className="text-[0.8rem] leading-relaxed text-[var(--ink-faint)]">{c.disclaimer}</p>
      </div>

      {/* Только для печати: чистая таблица для PDF, без полей и кнопок */}
      <div className="bu-print" aria-hidden="true">
        <h2>{c.printTitle}</h2>
        <p>
          {c.printDate}: {today}
        </p>
        <table>
          <thead>
            <tr>
              <th>{c.printMarker}</th>
              <th>{c.printFrom}</th>
              <th>{c.printTo}</th>
            </tr>
          </thead>
          <tbody>
            {computed.map(({ r, a, fromUnit, toUnit, out }) => (
              <tr key={r.key}>
                <td>{a.name[locale]}</td>
                <td>
                  {r.str || "—"} {fromUnit}
                </td>
                <td>
                  {out} {toUnit}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <p>{c.disclaimer}</p>
        <p>
          {c.printSource}: 24zdorovie.com/{locale}/tools/blood-test-unit-converter
        </p>
      </div>
    </>
  );
}

export function BloodUnitConverter({ locale = "ru" }: { locale?: Locale }) {
  const c = COPY[locale] ?? COPY.ru;

  const [mode, setMode] = useState<"one" | "many">("one");
  const [id, setId] = useState(ANALYTES[0].id);
  const analyte = getAnalyte(id) ?? ANALYTES[0];

  // Источник истины — значение в СИ; храним строку ввода того поля, что правят.
  const [siStr, setSiStr] = useState(fmt(analyte.siDefault, analyte.siDecimals));
  const [convStr, setConvStr] = useState(
    fmt(siToConv(analyte, analyte.siDefault), analyte.convDecimals)
  );

  function selectAnalyte(nextId: string) {
    const a = getAnalyte(nextId);
    if (!a) return;
    setId(nextId);
    setSiStr(fmt(a.siDefault, a.siDecimals));
    setConvStr(fmt(siToConv(a, a.siDefault), a.convDecimals));
  }

  function onSi(value: string) {
    setSiStr(value);
    const n = parseFloat(value.replace(",", "."));
    setConvStr(Number.isFinite(n) ? fmt(siToConv(analyte, n), analyte.convDecimals) : "");
  }

  function onConv(value: string) {
    setConvStr(value);
    const n = parseFloat(value.replace(",", "."));
    setSiStr(Number.isFinite(n) ? fmt(convToSi(analyte, n), analyte.siDecimals) : "");
  }

  const siNum = parseFloat(siStr.replace(",", "."));

  const ref = useMemo(() => {
    if (!analyte.ref) return null;
    const { low, high } = analyte.ref;
    const si = (v: number) => `${fmt(v, analyte.siDecimals)} ${analyte.siUnit[locale]}`;
    const cv = (v: number) => `${fmt(siToConv(analyte, v), analyte.convDecimals)} ${analyte.convUnit[locale]}`;
    if (low != null && high != null) {
      return { siText: c.refRange(si(low), si(high)), convText: c.refRange(cv(low), cv(high)) };
    }
    if (high != null) return { siText: c.refBelow(si(high)), convText: c.refBelow(cv(high)) };
    if (low != null) return { siText: c.refAbove(si(low)), convText: c.refAbove(cv(low)) };
    return null;
  }, [analyte, locale, c]);

  const eag = useMemo(() => {
    if (analyte.id !== "hba1c" || !Number.isFinite(siNum)) return null;
    const percent = siToConv(analyte, siNum); // HbA1c в % (NGSP)
    const { mgdl, mmol } = estimatedAverageGlucose(percent);
    if (mgdl <= 0) return null;
    return { mgdl: fmt(mgdl, 0), mmol: fmt(mmol, 1) };
  }, [analyte, siNum]);

  return (
    <section
      data-accent="clay"
      className="not-prose my-10 overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--surface)]"
    >
      <div role="radiogroup" className="flex gap-2 border-b border-[var(--line)] p-3 md:px-7">
        {(["one", "many"] as const).map((m) => (
          <button
            key={m}
            type="button"
            role="radio"
            aria-checked={mode === m}
            onClick={() => setMode(m)}
            className={`min-h-[2.75rem] rounded-xl px-3.5 text-[0.92rem] font-semibold ${
              mode === m
                ? "bg-[var(--accent-tint)] text-[var(--accent)]"
                : "text-[var(--ink-soft)] hover:bg-[var(--surface-2)]"
            }`}
          >
            {m === "one" ? c.modeOne : c.modeMany}
          </button>
        ))}
      </div>
      {mode === "many" ? (
        <MultiConverter locale={locale} c={c} />
      ) : (
        <>
      <div className="grid gap-6 p-5 md:p-7">
        {/* Выбор показателя */}
        <div>
          <label
            htmlFor="bu-analyte"
            className="block text-[0.78rem] font-bold uppercase tracking-[0.08em] text-[var(--ink-faint)]"
          >
            {c.analyte}
          </label>
          <select
            id="bu-analyte"
            value={id}
            onChange={(e) => selectAnalyte(e.target.value)}
            className="mt-2 w-full rounded-xl border border-[var(--line)] bg-[var(--paper)] px-3.5 py-2.5 font-semibold"
          >
            {ANALYTES.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name[locale]}
              </option>
            ))}
          </select>
        </div>

        {/* Связанные поля */}
        <div className="grid items-end gap-3 sm:grid-cols-[1fr_auto_1fr]">
          <div>
            <label
              htmlFor="bu-si"
              className="block text-[0.78rem] font-bold uppercase tracking-[0.08em] text-[var(--ink-faint)]"
            >
              {analyte.siUnit[locale]}
            </label>
            <input
              id="bu-si"
              type="number"
              inputMode="decimal"
              step={analyte.siStep}
              min={0}
              value={siStr}
              onChange={(e) => onSi(e.target.value)}
              className="mt-2 w-full rounded-xl border border-[var(--line)] bg-[var(--paper)] px-3.5 py-2.5 font-display text-2xl font-semibold tabular-nums"
            />
          </div>

          <div
            aria-hidden="true"
            className="hidden pb-3 text-center text-2xl text-[var(--ink-faint)] sm:block"
          >
            ⇄
          </div>

          <div>
            <label
              htmlFor="bu-conv"
              className="block text-[0.78rem] font-bold uppercase tracking-[0.08em] text-[var(--ink-faint)]"
            >
              {analyte.convUnit[locale]}
            </label>
            <input
              id="bu-conv"
              type="number"
              inputMode="decimal"
              step={10 ** -analyte.convDecimals}
              min={0}
              value={convStr}
              onChange={(e) => onConv(e.target.value)}
              className="mt-2 w-full rounded-xl border border-[var(--line)] bg-[var(--paper)] px-3.5 py-2.5 font-display text-2xl font-semibold tabular-nums"
            />
          </div>
        </div>
      </div>

      {/* Результат и контекст */}
      <div className="border-t border-[var(--line)] bg-[var(--accent-tint)] p-5 md:p-7" aria-live="polite">
        <p className="font-display text-[1.35rem] font-semibold leading-snug text-[var(--accent)]">
          {siStr || "—"} {analyte.siUnit[locale]} {c.equals} {convStr || "—"}{" "}
          {analyte.convUnit[locale]}
        </p>

        {ref && (
          <div className="mt-5 rounded-xl border border-[color-mix(in_oklab,var(--accent)_30%,var(--line))] bg-[var(--surface)] p-4">
            <p className="font-semibold">🎯 {c.refTitle}</p>
            <p className="mt-1.5 text-[0.98rem] tabular-nums">
              {ref.siText} · {ref.convText}
            </p>
            {analyte.note && (
              <p className="mt-2 text-[0.92rem] leading-relaxed text-[var(--ink-soft)]">
                {analyte.note[locale]}
              </p>
            )}
            <p className="mt-2 text-[0.8rem] leading-relaxed text-[var(--ink-faint)]">
              {c.refCaption}
            </p>
          </div>
        )}

        {eag && (
          <div className="mt-4 rounded-xl border border-[var(--line)] bg-[var(--surface)] p-4">
            <p className="font-semibold">📈 {c.eagTitle}</p>
            <p className="mt-1.5 text-[0.98rem] font-semibold tabular-nums text-[var(--accent)]">
              {c.eagValue(eag.mgdl, eag.mmol)}
            </p>
            <p className="mt-2 text-[0.9rem] leading-relaxed text-[var(--ink-soft)]">{c.eagNote}</p>
          </div>
        )}

        <p className="mt-5 text-[0.8rem] leading-relaxed text-[var(--ink-faint)]">{c.disclaimer}</p>
      </div>
        </>
      )}
    </section>
  );
}
