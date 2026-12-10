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

## Telegram-автопостинг (10.12)
- В логе 54 `fetch failed`, дат в старом логе нет, поэтому по дням пропуски не восстановить. По счётчику: опубликовано в логе ru 201, en 197 — 4 запуска, где русский пост вышел, а английский нет. Разрывов в message_id нет (дубли от «запрос дошёл, ответ потерян» не видны).
- Теперь лог с метками времени и причиной (`error.cause`), повтор только при «не дошёл»; описание в `docs/TELEGRAM.md`. Проверить через несколько дней: `grep "code=" tg-daily.log`.

## Аудит по дельте и партнёрки (10.12)

- Замер сниппетов 26.11 (GSC, 1–7.12 против базы): leaky-gut 451→18 показов (поз. 4,1→15,8; база была разовым всплеском до 28.11, ~2/день), home-workout 862→4250 (поз. 6,2, 0 кликов, боты — в ignore_queries), insulin-resistance 44→28 (поз. 20,7), coronary-calcium 54→43 (поз. 25,7), AMD 159→155 (поз. 45,7). Кликов 0 везде, оценить вариант нельзя — сниппеты не менять, смотреть замер CTR 23.12.
- Обход sitemap (564 URL): все 200, schema и один h1 везде; «тонкие» только tag-страницы (списки статей). Внешние ссылки: мёртвая одна (Flickr-фото обложки kak-uderzhat-ves / keeping-weight-off) — атрибуция CC BY теперь на профиль автора; остальные 401/403/412/429 — защита сайтов от ботов.
- Партнёрки: Admitad API 11 активных, 5 declined, размещённых-приостановленных нет. Клик-проход по ссылкам: BABOR, happylook, Smartlife, Velodrive, DoctorSlon, СберЗдоровье, Beautiful People, iHerb, Польза, WAU (wauglobal.com) — ведут на сайт рекламодателя с admitad_uid; Amazon tag=24zdorovie-20 жив. Crocs (Indoleads gettracker) отдаёт 204 без цели — баннер в en/fitness/plantar-fasciitis снят; вернуть, когда Indoleads подтвердит оффер.

## На потом
- Доступность: aria-live у результатов всех 30 калькуляторов сделан 10.12 (тест `tests/content/tools-a11y.test.ts`). Из задачи аудита остались «отложить AdSense» и «тяжёлые RU-статьи».
- Источники без года в названии у 13 материалов (в основном фактшиты NIH ODS) — дата есть на самой странице.
- Живость ссылок источников проверялась разово (08.12); cdc.gov и ods.od.nih.gov отвечают скриптам 403, это не поломка.
- Замеры по срокам — в плане.
