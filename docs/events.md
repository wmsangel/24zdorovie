# События сайта: словарь (на 05.12.2026)

Все события идут через `src/lib/track.ts`: сначала сетевой маячок (`iznTrack`, без куки), затем GA4 и Метрика. Без персональных данных, без значений полей ввода и без текста поиска.

| Событие | Откуда | Параметры | Когда |
|---|---|---|---|
| `tool_opened` | `tools/[tool]/page.tsx` (`TrackView`) | `tool` | открыта страница инструмента |
| `tool_used` | `components/ToolUsed.tsx` | `tool`, `action` (`input`/`click`) | первое действие в виджете, один раз на открытие |
| `tool_result` | `lib/use-tool-result.ts` (опросники), `components/ToolUsed.tsx` (калькуляторы) | `tool` | тест пройден (PHQ-9, GAD-7, выгорание, FINDRISC) или у калькулятора после действия человека в блоке результата есть число |
| `affiliate_click` | `data-track` у ProductCard, OfferBlock, AdSlot, AmazonPicks | `offer`, `network`, `placement` | настоящий клик по партнёрской ссылке |
| `go_hit` | `functions/_middleware.js` (серверный отчёт) | `outcome`, `network`, `item` | каждый заход на `/go/…`: `click`, `no-token`, `no-user-gesture`, `bot-ua`, `prefetch`, `unknown-id` |
| `outbound_click` | `TrackClicks.tsx`, подпись в подвале | `host` | внешняя ссылка без своей метки |
| `search` | `SearchClient.tsx` | `len`, `results`, `kind`, `locale` | поиск по сайту (текста запроса нет) |
| `download` | `DownloadChecklist` | `tool`, `format` | скачан чек-лист или таблица (`tool`: biological-age-calculator, blood-sugar-converter, home-workout-plan; до 26.11 назывался `file_download`) |
| `share` | `ShareBar.tsx` | `target`, `tool` | клик по кнопке «поделиться» или «копировать ссылку» |
| `house_ad_click` | `AdSlot.tsx` | `ad`, `placement` | клик по кросс-промо сети (только на главной) |
| `spotlight_click`, `internal_link` | `Spotlight`, `ReadAlso` | цель | переходы по внутренним блокам |
| `newsletter_submit` | `Newsletter.tsx` | `placement`, `locale` | отправлена форма подписки (поля не читаются) |
| `consent_choice` | `PrivacyChoices.tsx` | `state` (`granted`/`denied`) | посетитель переключил аналитику и рекламные cookies в футере (только маячок и GA4 по текущему согласию) |
| `support_fab`, `support_github`, `support_telegram` | виджет поддержки | — | открытие и клики виджета |
| `tg_promo_shown` | `TgSlideIn` | `placement` (slidein), `locale` | показана плашка Telegram (проба 19–31.12.2026, потом сама выключается) |
| `tg_promo_closed` | `TgSlideIn` | `placement`, `locale` | плашка закрыта крестиком |
| `cta_click` | `TgSlideIn` | `placement: tg_slidein`, `locale` | клик «Подписаться» в плашке |

## Правила
- Новый инструмент событий не добавляет: `tool_opened` даёт страница, `tool_used` — обёртка `ToolUsed`.
- `affiliate_click` шлётся только при настоящем (доверенном) нажатии: `TrackClicks.tsx` отменяет скриптовые клики по `a[data-go]`.
- Поиск по сайту в GA4 (Enhanced measurement «Site search») выключен во всех потоках сети — включать нельзя. Параметры `q`, `s`, `query`, `search` вырезаются из `page_location` и реферера (`Analytics.tsx`).
- Маячок не принимает запросы без User-Agent, поэтому серверный отчёт `go_hit` ставит `User-Agent: 24zdorovie-go/1.0`.
