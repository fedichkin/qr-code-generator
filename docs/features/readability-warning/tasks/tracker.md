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
| T16 | Тест: сходинки нижче порогу попереджаються (рев'ю F1) | tests | Fedichkin Denis | XS | T2, T15 | done | COMMIT |
| T17 | Тести App: оголошення не змінюються (AC-05/06) (рев'ю F4) | tests | Fedichkin Denis | XS | T7 | done | COMMIT |
| T18 | `firePicker`: input → change, строгий тест (рев'ю F8) | tests | Fedichkin Denis | XS | T4, T9 | done | COMMIT |
| T19 | Телефон: scroll-padding при фокусі поля (рев'ю F6) | ui | Fedichkin Denis | S | T8, T11 | done | COMMIT |
| T20 | Десктоп: банер за виміряним низом дій (рев'ю F7) | ui | Fedichkin Denis | M | T8, T11 | done | COMMIT |
| T21 | e2e latency: кроки 2, 5, 6 з попередженням (рев'ю F2) | tests | Fedichkin Denis | S | T13 | done | COMMIT |
| T22 | e2e latency: телефонний в'юпорт (рев'ю F3) | tests | Fedichkin Denis | S | T13, T19 | done | COMMIT |
| T23 | Changelog: таблиці ручних перевірок (рев'ю F5) | docs | Fedichkin Denis | XS | T15 | done | COMMIT |
| T24 | e2e F7: передумова «блок дій виріс» (рев'ю R2-1) | tests | Fedichkin Denis | XS | T20 | done | COMMIT |
| T25 | e2e F6: Tab до поля hex-коду (рев'ю R2-2) | tests | Fedichkin Denis | XS | T19, T24 | done | COMMIT |
| T26 | e2e latency: точна пара «фон + модулі» (рев'ю R2-3) | tests | Fedichkin Denis | S | T13, T22 | done | COMMIT |
| T27 | Документи: scroll-padding у фокусі й `--actions-height` (рев'ю R2-4) | docs | Fedichkin Denis | XS | T19, T20 | done | COMMIT |
| T28 | Фіча вимірює згорнуту висоту банера (рев'ю R4-6) | ui | Fedichkin Denis | S | T19 | done | COMMIT |
| T29 | Телефон: банер згортається біля дій завантаження (рев'ю R4-3) | ui | Fedichkin Denis | S | T28 | done | COMMIT |
| T30 | e2e: згортання, дотик, Tab до зразка (рев'ю R4-1, R4-2) | tests | Fedichkin Denis | XS | T28, T29 | done | COMMIT |
| T31 | Документи: згорнутий банер і запас прокрутки (рев'ю R4-4, R4-5) | docs | Fedichkin Denis | XS | T28, T29 | done | COMMIT |
| T32 | e2e AC-11: повний банер у момент дотику (рев'ю R5-1) | tests | Fedichkin Denis | XS | T29, T30 | done | COMMIT |
| T33 | e2e AC-11: список причин замість висоти `li` (рев'ю R6-1) | tests | Fedichkin Denis | XS | T32 | done | COMMIT |

**Total:** 33 tasks (T16–T23 — follow-up з рев'ю 2026-12-17, T24–T27 — з раунду 2, T28–T31 — з раунду 4, T32 — з раунду 5, T33 — з раунду 6), ~11,8 person-days (S ≈ 0,3 дня, M ≈ 0,6 дня).
