# Tracker — download-qr

> Status of every task in the epic. `implement` updates **Status** and **Step** after every
> subagent it runs (and commits them with the task), so this table shows where the run is right now.
> Status: `todo` · `in_progress` · `blocked` · `review` · `done`.
> Step: `SELECT` · `RED` · `GREEN` · `REFACTOR` · `GATE` · `REVIEW` · `COMMIT` (`—` before the task starts).
> A `blocked` row carries its reason in Step, e.g. `GATE — lint red after 3 retries`.

| # | Task | Layer | Owner | Estimate | Blocked by | Status | Step |
|---|---|---|---|---|---|---|---|
| T1 | `exportScale`, `EXPORT_MIN_SIDE`, `EXPORT_FILE_NAMES` у `src/core/export` | domain | Fedichkin Denis | S | — | done | COMMIT |
| T2 | `renderSvg(code, style, options?)` з розміром у пікселях | domain | Fedichkin Denis | S | — | done | COMMIT |
| T3 | Чиста функція `statusMessage` | ui | Fedichkin Denis | S | — | done | COMMIT |
| T4 | Браузерний адаптер `saveBlob` і `rasterizePng` | infra | Fedichkin Denis | M | — | done | COMMIT |
| T5 | `DownloadActions`: кнопки, `aria-disabled`, рядок, SVG | ui | Fedichkin Denis | M | T1, T2, T3, T4 | done | COMMIT |
| T6 | `DownloadActions`: підготовка PNG | ui | Fedichkin Denis | M | T5 | done | COMMIT |
| T7 | Проводка `App` + перепис AC-08 кроку 2 | wiring | Fedichkin Denis | S | T6 | done | COMMIT |
| T8 | e2e: файли = прев'ю, чіткість, декодування | tests | Fedichkin Denis | M | T7 | done | COMMIT |
| T9 | e2e: збій PNG, клавіатура, озвучення | tests | Fedichkin Denis | M | T8 | done | COMMIT |
| T10 | e2e: приватність | tests | Fedichkin Denis | S | T8 | done | COMMIT |
| T11 | e2e: axe і CLS | tests | Fedichkin Denis | S | T7 | done | COMMIT |
| T12 | e2e: затримка | tests | Fedichkin Denis | S | T8 | done | COMMIT |
| T13 | Оновити дизайн-канон | docs | Fedichkin Denis | S | T7 | done | COMMIT |
| T14 | e2e AC-05: керований PNG замість 1 с | tests | Fedichkin Denis | S | — | done | COMMIT |
| T15 | `downloadPng`: try/finally | ui | Fedichkin Denis | S | — | done | COMMIT |
| T16 | Перейменувати тест demo | tests | Fedichkin Denis | S | — | done | COMMIT |
| T17 | Узгодити документи кроку 2 і OQ3 | docs | Fedichkin Denis | S | — | done | COMMIT |
| T18 | Правило заміни ще не озвученого результату | ui | Fedichkin Denis | S | — | done | COMMIT |
| T19 | Примітка кроку 3 до пункту про фокус | docs | Fedichkin Denis | S | — | done | COMMIT |

**Total:** 19 tasks (T14–T17 — follow-ups з review-2026-12-07, T18–T19 — з його раунду 2), ~7 person-days (S ≈ 0.25–0.5 дня, M ≈ 0.5–1 день).
