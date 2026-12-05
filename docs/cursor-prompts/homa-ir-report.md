# HOMA-IR calculator — отчёт

Ветка: `cursor/homa-ir` (от `main`). Пуш не выполнялся.

## Файлы

| Файл | Действие |
|------|----------|
| `src/lib/homa.ts` | создан |
| `tests/lib/homa.test.ts` | создан (24 проверки) |
| `src/components/tools/HomaCalculator.tsx` | создан |
| `src/components/tools/registry.tsx` | регистрация слага |
| `src/components/mdx/Mdx.tsx` | экспорт для MDX |
| `src/config/tools.ts` | запись инструмента |
| `content/tools/en/homa-ir-calculator.mdx` | посадочная EN |
| `content/tools/ru/homa-ir-calculator.mdx` | посадочная RU |
| `content/en/weight/insulin-resistance.mdx` | входящая ссылка |
| `content/ru/weight/insulinorezistentnost.mdx` | входящая ссылка |
| `docs/cursor-prompts/homa-ir-report.md` | этот отчёт |

## Тесты

- До: **158** passed | 5 skipped (25 файлов)
- После: **182** passed | 5 skipped (26 файлов)
- `tsc --noEmit`, `lint` (только прежние warnings), `build` — код возврата 0
- В `out/`: `<h1>`, lede, FAQ, JSON-LD `WebApplication` + `FAQPage`; страница в `sitemap.xml` и `izn-tools.json`
- SSR-дефолт 5 ммоль/л × 9 мкЕД/мл → **2.00**

## Источники (подтверждены)

1. Matthews DR et al. Diabetologia 1985; PMID [3899825](https://pubmed.ncbi.nlm.nih.gov/3899825/)
2. Wallace TM, Levy JC, Matthews DR. Diabetes Care 2004 — [Use and abuse of HOMA modeling](https://diabetesjournals.org/care/article/27/6/1487/22836/Use-and-Abuse-of-HOMA-Modeling)
3. Gutch M et al. Indian J Endocrinol Metab 2015 — [PMC4287763](https://pmc.ncbi.nlm.nih.gov/articles/PMC4287763/)

## Спорные / осторожные цифры

- **Пороги 2,0–3,0** для мягких зон UI — ориентир из обзорной литературы, не единый диагностический cut-off; в UI без формулировок «у вас ИР».
- **«Около 1» у здоровых** — типичная ориентировочная формулировка; не лабораторная норма.
- **Коэффициент инсулина 6,945 vs 6,0** — в расчёте 6,945 (конвенция HOMA / Wallace 2004); 6,0 оговорён в UI как вариант части лабораторий.
- **мг/дл ↔ ммоль/л = 18** (чтобы 22,5×18=405 ровно), а не 18,02 — клиническая конвенция формулы, не молекулярная точность.
