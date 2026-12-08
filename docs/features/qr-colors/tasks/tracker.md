# Tracker — qr-colors

> Status of every task in the epic. `implement` updates **Status** and **Step** after every
> subagent it runs (and commits them with the task), so this table shows where the run is right now.
> Status: `todo` · `in_progress` · `blocked` · `review` · `done`.
> Step: `SELECT` · `RED` · `GREEN` · `REFACTOR` · `GATE` · `REVIEW` · `COMMIT` (`—` before the task starts).
> A `blocked` row carries its reason in Step, e.g. `GATE — lint red after 3 retries`.

| # | Task | Layer | Owner | Estimate | Blocked by | Status | Step |
|---|---|---|---|---|---|---|---|
| T1 | `parseHexColor` у `src/core/colors` | domain | Fedichkin Denis | S | — | done | COMMIT |
| T2 | `applyColor`, `swapColors`, `resetColors` | domain | Fedichkin Denis | S | T1 | done | COMMIT |
| T3 | Зразки й `matchingSwatch` | domain | Fedichkin Denis | S | T1, T5 | done | COMMIT |
| T4 | PNG canvas у sRGB | infra | Fedichkin Denis | S | — | done | COMMIT |
| T5 | Токен `--color-swatch-border` | ui | Fedichkin Denis | S | — | done | COMMIT |
| T6 | Оболонка з областями й sticky-прев'ю | ui | Fedichkin Denis | M | — | done | COMMIT |
| T7 | Хук `useCommitOnOutsidePointer` | ui | Fedichkin Denis | S | — | done | COMMIT |
| T8 | `ColorField` | ui | Fedichkin Denis | M | T3, T5, T7 | done | COMMIT |
| T9 | `ColorSettings`: застосування й пояснення | ui | Fedichkin Denis | M | T1, T2, T8 | done | COMMIT |
| T10 | «Reset colors» і «Swap colors» | ui | Fedichkin Denis | S | T9 | done | COMMIT |
| T11 | Підключити `ColorSettings` в `App` | wiring | Fedichkin Denis | S | T6, T10 | done | COMMIT |
| T12 | Харнес: модулі за відомими кольорами | tests | Fedichkin Denis | S | — | done | COMMIT |
| T13 | e2e: точні кольори у файлах | tests | Fedichkin Denis | M | T4, T11, T12 | done | COMMIT |
| T14 | e2e: завершення введення й вибір кольору | tests | Fedichkin Denis | M | T11 | done | COMMIT |
| T15 | e2e: телефон, клавіатура, axe, CLS | tests | Fedichkin Denis | M | T11 | done | COMMIT |
| T16 | e2e: приватність і CSP | tests | Fedichkin Denis | S | T11 | done | COMMIT |
| T17 | e2e: затримка | tests | Fedichkin Denis | M | T11 | done | COMMIT |
| T18 | Канон: ColorSettings, ColorField, App shell | docs | Fedichkin Denis | S | T11 | done | COMMIT |

**Total:** 18 tasks, ~10 person-days (S ≈ 0.4, M ≈ 0.8).
