# HANDOFF — 24zdorovie.com (обновлено 10.12.2026)

## Где что
- Прод: https://24zdorovie.com, Cloudflare Pages. Репозиторий `main`, он же бэкап в GitHub.
- Деплой: `cd /Users/igorzagorodnyi/Sites/izn.health && npm run deploy > /tmp/izn-health-deploy.log 2>&1; echo $?` (одной строкой, без добавок).
- После сборки откатить `public/downloads/*.pdf` (`git checkout -- public/downloads`).
- План: `docs/WEEK-PLAN.md`; события: `docs/events.md`; ТЗ по контенту: `AGENTS.md`.

## Проверки
- `npx tsc --noEmit`, `npx vitest run`, `npm run lint`, `npm run build` — по коду возврата.
- Сборка заканчивается `scripts/check-placeholders.mjs`: заглушка в видимом тексте роняет её.
- `tests/content/snippets.test.ts`: title ≤66, description ≤200 (09.12 поправлено 8 заголовков и 31 описание; ещё ~130 описаний между 161 и 185 знаков — Google их обрезает сам, трогать по мере правок статей).
- `tests/content/sources.test.ts`: у каждого материала есть источники и дата.
- GitHub Actions нет: «CI» здесь — тесты и сборка перед деплоем.

## Состояние на 08.12
- Сайт собирается без заглушек (1309 страниц); 13 мёртвых источников заменены.
- Партнёрские метки подтверждены в кабинетах: Admitad (05.12), Indoleads p1 (08.12); Amazon ascsubtag виден в адресе клика.
- Платный PDF не делаем: бесплатный чек-лист не скачали ни разу с 08.11.

## Согласие (10.12)
- Consent Mode: `src/lib/consent.ts`. Общий default granted; denied для ЕЭЗ/UK/CH (32 кода, `CONSENT_REQUIRED_REGIONS`); GPC и отказ посетителя (`24zdorovie-consent=denied` в localStorage) — denied везде. Метрика не грузится в регионах и при отказе/GPC. Переключатель в футере (`PrivacyChoices.tsx`), событие `consent_choice`. Privacy RU/EN приведены. Тест `tests/lib/consent.test.ts`.
- «home workout no equipment»: 4 176 показов за 7 дней, 100% с ПК, 0 с мобильных, 107 стран (Пакистан 1 062, Бангладеш 435…), один запрос — похоже на автоматические проверки позиций. Title не менять; смотреть клики по другим запросам страницы.

## На потом
- Доступность: aria-live у результатов всех 30 калькуляторов сделан 10.12 (тест `tests/content/tools-a11y.test.ts`). Из задачи аудита остались «отложить AdSense» и «тяжёлые RU-статьи».
- Источники без года в названии у 13 материалов (в основном фактшиты NIH ODS) — дата есть на самой странице.
- Живость ссылок источников проверялась разово (08.12); cdc.gov и ods.od.nih.gov отвечают скриптам 403, это не поломка.
- Замеры по срокам — в плане.
