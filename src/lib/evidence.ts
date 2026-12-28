// Тип исследования и год берутся только из записи PubMed (src/data/pubmed.json),
// сами ничего не оцениваем: нет записи — нет метки.
import data from "../data/pubmed.json";

export type PubmedRecord = { author: string; title: string; year: number; types: string[] };
export type Kind = "meta" | "systematic" | "rct" | "guideline" | "review";

const RECORDS: Record<string, PubmedRecord> = data.records;
export const CHECKED = data.checked;

export function pubmedId(url: string): string | null {
  const m = url.match(/pubmed\.ncbi\.nlm\.nih\.gov\/(\d+)|\/(PMC\d+)/);
  return m ? (m[1] ?? m[2]) : null;
}

export function pubmedRecord(url: string): PubmedRecord | null {
  const id = pubmedId(url);
  return (id && RECORDS[id]) || null;
}

// По убыванию силы: у работы часто несколько типов, показываем один
const KINDS: [Kind, string[]][] = [
  ["meta", ["Meta-Analysis"]],
  ["systematic", ["Systematic Review"]],
  ["guideline", ["Practice Guideline", "Guideline"]],
  ["rct", ["Randomized Controlled Trial"]],
  ["review", ["Review"]],
];

export function kindOf(url: string): Kind | null {
  const types = pubmedRecord(url)?.types;
  return types ? (KINDS.find(([, names]) => names.some((n) => types.includes(n)))?.[0] ?? null) : null;
}

export const KIND_LABEL: Record<Kind, { ru: string; en: string }> = {
  meta: { ru: "метаанализ", en: "meta-analysis" },
  systematic: { ru: "систематический обзор", en: "systematic review" },
  guideline: { ru: "клинические рекомендации", en: "guideline" },
  rct: { ru: "РКИ", en: "randomised trial" },
  review: { ru: "обзор", en: "review" },
};

export function evidenceSummary(urls: string[]) {
  const records = urls.map(pubmedRecord).filter((r) => r !== null);
  if (!records.length) return null;
  const counts = KINDS.map(([kind]) => ({ kind, n: urls.filter((u) => kindOf(u) === kind).length }))
    .filter((c) => c.n > 0);
  const years = records.map((r) => r.year);
  return { found: records.length, total: urls.length, counts, from: Math.min(...years), to: Math.max(...years) };
}
