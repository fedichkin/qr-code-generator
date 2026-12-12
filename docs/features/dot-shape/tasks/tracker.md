# Tracker — dot-shape

> Status of every task in the epic. `implement` updates **Status** and **Step** after every
> subagent it runs (and commits them with the task), so this table shows where the run is right now.
> Status: `todo` · `in_progress` · `blocked` · `review` · `done`.
> Step: `SELECT` · `RED` · `GREEN` · `REFACTOR` · `GATE` · `REVIEW` · `COMMIT` (`—` before the task starts).
> A `blocked` row carries its reason in Step, e.g. `GATE — lint red after 3 retries`.

| # | Task | Layer | Owner | Estimate | Blocked by | Status | Step |
|---|---|---|---|---|---|---|---|
| T1 | `DotShape`, `DOT_SHAPES`, `isDotShape`, геометрія крапок | domain | Fedichkin Denis | S | — | done | COMMIT |
| T2 | Шари крапок / рамок / зіниць | domain | Fedichkin Denis | M | T1, T7 | done | COMMIT |
| T3 | `geometricPrecision` для неквадратних крапок | domain | Fedichkin Denis | S | T2 | done | COMMIT |
| T4 | `ShapeThumbnail` і `SHAPE_LABELS` | ui | Fedichkin Denis | S | T1 | done | COMMIT |
| T5 | `DotShapeSettings` | ui | Fedichkin Denis | M | T4 | done | COMMIT |
| T6 | Підключення в `App` + зона в роадмапі | wiring | Fedichkin Denis | S | T5 | done | COMMIT |
| T7 | Піксельний харнес і еталон квадрата | tests | Fedichkin Denis | M | — | done | COMMIT |
| T8 | e2e: точність файлів для кожної форми | tests | Fedichkin Denis | M | T3, T6 | done | COMMIT |
| T9 | e2e: декодер для кожної форми | tests | Fedichkin Denis | S | T3, T6 | done | COMMIT |
| T10 | e2e: клавіатура, телефон, a11y, CLS | tests | Fedichkin Denis | M | T6 | done | COMMIT |
| T11 | e2e: потоки, приватність, CSP | tests | Fedichkin Denis | M | T6 | done | COMMIT |
| T12 | e2e: latency форм | tests | Fedichkin Denis | S | T3, T6 | done | COMMIT |
| T13 | Рев'ю F1: трасованість AC-03/05/06/08 | docs | Fedichkin Denis | XS | T6 | done | COMMIT |
| T14 | Рев'ю F2: тест скидання статусу при зміні форми | tests | Fedichkin Denis | XS | T6 | done | COMMIT |
| T15 | Рев'ю F3: `--line-height-tight` у назві картки | ui | Fedichkin Denis | XS | T5 | done | COMMIT |
| T16 | Рев'ю F4: реєстрація в design-system | docs | Fedichkin Denis | XS | T5 | done | COMMIT |
| T17 | Рев'ю R1: обернений `blocks` і DAG `_epic.md` | docs | Fedichkin Denis | XS | T5, T6 | done | COMMIT |
| T18 | Рев'ю R2: поля контракту `tasks.json` і `dod` T6 | docs | Fedichkin Denis | XS | T6 | done | COMMIT |

**Total:** 18 tasks (T13–T16 — follow-up з рев'ю 2026-12-12, раунд 1; T17–T18 — раунд 2), ~6,5 person-days (S ≈ 0,25–0,5 дня, M ≈ 0,5–1 день).

## Trace notes

- **AC-03, AC-06, AC-08** — успадковані без нового коду; заявлені в T6 (wiring), доведені через UI
  у T8, T11, T10 (рев'ю 2026-12-12, F1 → T13).
- **AC-05** — не має задачі шару `ui`/`wiring`: автоматично його покриває T9 (e2e-декодер для кожної
  форми), а 8 ручних сканувань телефонами — умова ship (spec §6).
