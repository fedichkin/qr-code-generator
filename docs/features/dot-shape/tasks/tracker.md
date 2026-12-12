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

**Total:** 12 tasks, ~6 person-days (S ≈ 0,25–0,5 дня, M ≈ 0,5–1 день).
