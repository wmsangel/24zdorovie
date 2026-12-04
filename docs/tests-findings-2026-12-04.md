# Findings from invariant /go tests — 04.12.2026

Ветка `cursor/invariant-tests`. Код сайта и контент не менялись. Новые файлы: `tests/functions/*.test.ts`, `tests/content/invariants.test.ts`.

## Итог прогона

| | До | После |
|--|----|-------|
| passed | 158 | **210** |
| skipped | 5 | **7** |
| files | 25 | **29** |

`tsc --noEmit`, `lint` — код 0.

Новых проверок: **~52** (go ≈34, gotoken-sync 5, partners 4, content ≈9 активных + 2 skip).

## Дефекты (контент не чинился)

### 1. Description вне 120–170 знаков — 51 статья

Тест: `it.skip("description length 120–170…")` + инвентарный `title ≤80; inventory…`.

**Как чинить:** укоротить `description` во frontmatter до 140–160, приоритет EN/RU с трафиком. Полный список даёт `npx vitest run tests/content/invariants.test.ts` после снятия `it.skip`.

### 2. Внутренние markdown-ссылки без `/` на конце — 18 шт.

Тест: `it.skip("internal /ru/ and /en/ markdown links…")`.

| Файл | Ссылка |
|------|--------|
| `content/en/fitness/muscle-soreness-doms.mdx` | `/en/fitness/stretching-and-mobility` |
| `content/ru/fitness/krepatura-posle-trenirovki.mdx` | `/ru/fitness/rastyazhka-i-mobilnost` |
| `content/tools/en/zone-2-heart-rate-calculator.mdx` | `/en/tools/heart-rate-zones-calculator` |
| `content/tools/ru/zone-2-heart-rate-calculator.mdx` | `/ru/tools/heart-rate-zones-calculator` |
| `content/pages/{en,ru}/{disclaimer,privacy,terms}.mdx` | `/…/advertising`, `/…/terms`, `/…/authors`, `/…/disclaimer` (14 вхождений) |

**Как чинить:** добавить завершающий `/` (сайт на `trailingSlash` → иначе 308).

### 3. Title >66 (предупреждение, не падение)

- `content/ru/fitness/skolko-raz-v-nedelyu-trenirovatsya.mdx` (67)
- `content/en/fitness/hiit-training.mdx` (68)
- `content/en/fitness/progressive-overload.mdx` (72)
- `content/en/supplements/ashwagandha.mdx` (68)

Все ≤80. Имеет смысл укоротить под сниппет с суффиксом « — 24zdorovie».

## /go

Дефектов денежного пути в матрице не найдено: свежий токен + клик → 302 Amazon/Admitad; отказы → 204 с корректным `go_hit.outcome`; legacy Safari и прочие маршруты middleware — ок. Соль/TTL клиента и edge совпадают.
