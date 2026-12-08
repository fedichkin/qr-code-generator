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
| R1 | Повторний вибір позначеного зразка прибирає набраний текст і пояснення (F1) | ui | Fedichkin Denis | S | — | done | COMMIT |
| R2 | Явний Enter застосовує дійсний, але раніше відхилений код (F2) | ui | Fedichkin Denis | S | R1 | done | COMMIT |
| R3 | `pointerdown` на «Reset colors» / «Swap colors» не показує пояснення (F3) | ui | Fedichkin Denis | S | R2 | done | COMMIT |
| R4 | e2e: PNG під поясненням AC-05 несе останню застосовану пару (F4) | tests | Fedichkin Denis | S | — | done | COMMIT |
| R5 | e2e: PNG без вбудованого колірного профілю (F5) | tests | Fedichkin Denis | S | — | done | COMMIT |
| R6 | e2e: стан `focus · hex-field (phone)` (F6) | tests | Fedichkin Denis | S | — | done | COMMIT |
| R7 | e2e: шлях bfcache в AC-11 виконується (F7) | tests | Fedichkin Denis | S | — | done | COMMIT |
| R8 | «Reset colors» на незміненій парі не стирає рядок стану завантаження (F8) | ui | Fedichkin Denis | S | R3 | done | COMMIT |
| R9 | На телефоні sticky-прев'ю не закриває елемент у фокусі (F9) | tests | Fedichkin Denis | S | R6 | done | COMMIT |
| R10 | Дотик по Reset/Swap не показує пояснення (R-G1) | ui | Fedichkin Denis | S | R9 | done | COMMIT |
| R11 | Клік у проміжок блоку дій або відпускання поза кнопкою застосовує набраний код (R-G2) | ui | Fedichkin Denis | S | R10 | done | COMMIT |
| R12 | e2e: Назад без bfcache показує стандартні кольори (R-G3) | tests | Fedichkin Denis | S | — | done | COMMIT |
| R13 | Канон описує, як Reset/Swap завершують введення (R-G4) | docs | Fedichkin Denis | S | R11 | done | COMMIT |
| R14 | Повторний вибір позначеного зразка не прибирає `same-colors` у другому полі (R-G5) | ui | Fedichkin Denis | S | R11 | done | COMMIT |
| R15 | e2e bfcache чекає саме на відновлення (R-G6) | tests | Fedichkin Denis | S | R12 | done | COMMIT |
| R16 | Натискання на Reset/Swap без `click` не залишає «завислий» прапорець (R3-G1) | ui | Fedichkin Denis | S | R15 | done | COMMIT |
| R17 | Тести дотику на Reset/Swap перевіряють, що дія відбулася (R3-G2) | tests | Fedichkin Denis | S | R16 | done | COMMIT |
| R18 | sad §8 і JSDoc hook-а описують остаточний механізм (R3-G3) | docs | Fedichkin Denis | S | R16 | done | COMMIT |
| R19 | Ctrl+клік на Reset/Swap не залишає незастосований код (R4-G1) | ui | Fedichkin Denis | S | R18 | done | COMMIT |
| R20 | Тести «натискання без `click`» перевіряють коміт до завершального `click` (R4-G2) | tests | Fedichkin Denis | S | R19 | done | COMMIT |
| R21 | Тести дотику на Reset доводять, що скидання відбулося (R4-G3) | tests | Fedichkin Denis | S | R19 | done | COMMIT |
| R22 | Роадмап не каже «shipped» раніше за гейт рев'ю (R5-G1) | docs | Fedichkin Denis | S | R21 | done | COMMIT |
| R23 | Changelog фіксує ручний прогін у 5 браузерах і статус KPI (R5-G2) | docs | Fedichkin Denis | S | R21 | done | COMMIT |

**Total:** 41 tasks (18 + 9 review follow-ups R1–R9 + 6 from round 2, R10–R15 + 3 from round 3, R16–R18 + 3 from round 4, R19–R21 + 2 from round 5, R22–R23), ~19 person-days (S ≈ 0.4, M ≈ 0.8).
