# Tracker — c3-redesign

> Status of every task in the epic. `implement` updates **Status** and **Step** after every
> subagent it runs (and commits them with the task), so this table shows where the run is right now.
> Status: `todo` · `in_progress` · `blocked` · `review` · `done`.
> Step: `SELECT` · `RED` · `GREEN` · `REFACTOR` · `GATE` · `REVIEW` · `COMMIT` (`—` before the task starts).
> A `blocked` row carries its reason in Step, e.g. `GATE — lint red after 3 retries`.

| # | Task | Layer | Owner | Estimate | Blocked by | Status | Step |
|---|---|---|---|---|---|---|---|
| T1 | Зняти еталонні SVG і PNG зі збірки v1 і додати e2e порівняння з ними | tests | Fedichkin Denis | M | — | done | COMMIT |
| T2 | Додати в тести v1 крок «відкрити акордеон» і стійкі до вигляду пошуки кнопок | tests | Fedichkin Denis | M | — | done | COMMIT |
| T3 | Перенести токени C3 у `tokens.css` і додати тест відповідності та сканер прямих значень | ui | Fedichkin Denis | M | T1 | done | COMMIT |
| T4 | Підключити Onest і Unbounded із власної збірки з preload латиниці | infra | Fedichkin Denis | M | T3 | done | COMMIT |
| T5 | Створити примітиви C3 `Button` та `Icon` у `src/shared/ui` | ui | Fedichkin Denis | S | T3 | done | COMMIT |
| T6 | Перевести `ShapeOptions`, `DotShapeSettings` і `EyeShapeSettings` на пілюлі C3 і нові рівні заголовків | ui | Fedichkin Denis | M | T2, T3 | done | COMMIT |
| T7 | Надати `ColorSettings` вигляд SwatchPicker C3 і віддати дані підсумку «Colors» | ui | Fedichkin Denis | M | T3, T5 | done | COMMIT |
| T8 | Побудувати шапку-герой із карткою поля MainInput | ui | Fedichkin Denis | M | T2, T3 | done | COMMIT |
| T9 | Винести стан завантаження з `DownloadActions` у хук `useDownloadController` | ui | Fedichkin Denis | M | T1 | done | COMMIT |
| T10 | Надати `DownloadActions` вигляд C3 (PNG, потім SVG) і додати `BarPngAction` | ui | Fedichkin Denis | M | T2, T5, T9 | done | COMMIT |
| T11 | Перевести `QrPreview` на вигляд C3 і додати `variant="thumbnail"` | ui | Fedichkin Denis | S | T3 | done | COMMIT |
| T12 | Надати `ReadabilityWarning` вигляд WarningPanel і додати `WarningSummary` | ui | Fedichkin Denis | S | T3, T5 | done | COMMIT |
| T13 | Створити `Accordion` і `holdScrollAnchor` у `src/app` | ui | Fedichkin Denis | M | T5 | done | COMMIT |
| T14 | Створити фічу `preview-bar` як оболонку зі слотами | ui | Fedichkin Denis | M | T3 | done | COMMIT |
| T15 | Перебудувати оболонку `App`: картка прев'ю, дві колонки, «Pick a look», рядок про приватність | wiring | Fedichkin Denis | M | T8, T10, T11, T12, T14 | done | COMMIT |
| T16 | Поставити кольори й форми в акордеони «Colors» і «Shapes» з живими підсумками | wiring | Fedichkin Denis | M | T2, T6, T7, T13, T15 | done | COMMIT |
| T17 | Підключити смужку прев'ю в `App`: слоти, повернення до картки, утримання якоря | wiring | Fedichkin Denis | M | T10, T11, T12, T13, T14, T16 | done | COMMIT |
| T18 | Перевірити в e2e перекриття фокуса, оголошення й затримку зі смужкою прев'ю | tests | Fedichkin Denis | M | T17 | done | COMMIT |
| T19 | Перевірити в e2e сторінку C3: клавіатура, axe, приватність, CLS завантаження | tests | Fedichkin Denis | M | T4, T17 | done | COMMIT |
| T20 | Видалити перехідні токени v1 і звести `docs/design-system.md` до коду C3 | ui | Fedichkin Denis | S | T4, T17 | done | COMMIT |

**Total:** 20 tasks, up to ~18 person-days (S ≤ 0.5, M ≤ 1).
