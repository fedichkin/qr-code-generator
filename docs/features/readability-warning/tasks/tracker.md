# Tracker — readability-warning

> Status of every task in the epic. `implement` updates **Status** and **Step** after every
> subagent it runs (and commits them with the task), so this table shows where the run is right now.
> Status: `todo` · `in_progress` · `blocked` · `review` · `done`.
> Step: `SELECT` · `RED` · `GREEN` · `REFACTOR` · `GATE` · `REVIEW` · `COMMIT` (`—` before the task starts).
> A `blocked` row carries its reason in Step, e.g. `GATE — lint red after 3 retries`.

| # | Task | Layer | Owner | Estimate | Blocked by | Status | Step |
|---|---|---|---|---|---|---|---|
| T1 | Контраст WCAG, `READABILITY_THRESHOLD`, тест AC-10 | domain | Fedichkin Denis | S | — | done | COMMIT |
| T2 | Правило `assessReadability` | domain | Fedichkin Denis | M | T1 | done | COMMIT |
| T3 | `settledStyle` у редукторі `src/core/preview` | domain | Fedichkin Denis | S | — | done | COMMIT |
| T4 | `ColorSettings`: `interim` і завершений `change` | ui | Fedichkin Denis | S | — | done | COMMIT |
| T5 | Фіча `readability-warning`: `messages.ts` і банер | ui | Fedichkin Denis | M | T2 | done | COMMIT |
| T6 | `ReadabilityWarning`: прихована область оголошень | ui | Fedichkin Denis | M | T5 | done | COMMIT |
| T7 | `App`: проводка попередження | wiring | Fedichkin Denis | M | T2, T3, T4, T6 | done | COMMIT |
| T8 | Розкладка банера на телефоні й десктопі | ui | Fedichkin Denis | M | T7 | done | COMMIT |
| T9 | e2e: потоки попередження | tests | Fedichkin Denis | M | T7 | done | COMMIT |
| T10 | e2e: завантаження попри попередження | tests | Fedichkin Denis | S | T7 | done | COMMIT |
| T11 | e2e: розкладка, телефон і доступність | tests | Fedichkin Denis | M | T8 | done | COMMIT |
| T12 | e2e: приватність, bfcache і CSP | tests | Fedichkin Denis | S | T7 | done | COMMIT |
| T13 | e2e: затримка попередження | tests | Fedichkin Denis | M | T7 | done | COMMIT |
| T14 | Документи: дизайн-канон і зона кроку 7 в роадмапі | docs | Fedichkin Denis | S | T8 | done | COMMIT |
| T15 | Сходинка контрасту: кольори й бланк у changelog | docs | Fedichkin Denis | S | T1 | done | COMMIT |

**Total:** 15 tasks, ~7 person-days (S ≈ 0,3 дня, M ≈ 0,6 дня).
