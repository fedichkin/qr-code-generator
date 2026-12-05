# Tracker — live-qr-preview

> Status of every task in the epic. `implement` updates **Status** and **Step** after every
> subagent it runs (and commits them with the task), so this table shows where the run is right now.
> Status: `todo` · `in_progress` · `blocked` · `review` · `done`.
> Step: `SELECT` · `RED` · `GREEN` · `REFACTOR` · `GATE` · `REVIEW` · `COMMIT` (`—` before the task starts).
> A `blocked` row carries its reason in Step, e.g. `GATE — lint red after 3 retries`.

| # | Task | Layer | Owner | Estimate | Blocked by | Status | Step |
|---|---|---|---|---|---|---|---|
| T1 | Додати `StyleSettings`, `HexColor` і `DEFAULT_STYLE` у `src/core/style` | domain | Fedichkin Denis | S | — | done | COMMIT |
| T2 | Додати `uqr` і адаптер `encodeContent` з межею 2331 байт UTF-8 у `src/core/qr` | domain | Fedichkin Denis | M | — | done | COMMIT |
| T3 | Реалізувати `renderSvg(code, style)` з полем тиші 4 модулі в `src/core/render` | domain | Fedichkin Denis | S | T1, T2 | done | COMMIT |
| T4 | Реалізувати `editorReducer` і стани `PreviewState` у `src/core/preview` | domain | Fedichkin Denis | M | T1, T2 | done | COMMIT |
| T5 | Створити фічу `content-input`: багаторядкове поле й зарезервований live-слот пояснення | ui | Fedichkin Denis | M | — | done | COMMIT |
| T6 | Створити фічу `qr-preview`: чотири стани, смуга-приглушення й текстова назва стану | ui | Fedichkin Denis | M | T4 | done | COMMIT |
| T7 | Зібрати сторінку в `App`: `useReducer(editorReducer)`, демо-код, скидання на `pageshow`, розкладка | wiring | Fedichkin Denis | M | T3, T4, T5, T6 | done | COMMIT |
| T8 | Додати в production-збірку CSP-meta без вихідних запитів і перевірку бюджету JS 120 kB gzip | infra | Fedichkin Denis | M | — | done | COMMIT |
| T9 | Виміряти в e2e затримку введення p95 ≤ 100 мс при 4× сповільненні CPU і вставку 1 МБ ≤ 1 с | tests | Fedichkin Denis | M | T7 | done | COMMIT |
| T10 | Покрити e2e усі переходи станів прев'ю на SCR-01 | tests | Fedichkin Denis | M | T7 | done | COMMIT |
| T11 | Перевірити в e2e доступність чотирьох станів (axe), CLS = 0 і відсутність дій отримання коду | tests | Fedichkin Denis | M | T7 | done | COMMIT |
| T12 | Перевірити в e2e, що вміст не залишає браузер: адреса, сховище, мережа, перезавантаження, «Назад/Вперед» | tests | Fedichkin Denis | S | T7, T8 | done | COMMIT |
| T13 | Декодувати в CI п'ять зразків актуального коду й переконатися, що демо-код і застарілий код не декодуються | tests | Fedichkin Denis | M | T7 | done | COMMIT |
| T14 | Оновити `docs/design-system.md`: демо-код замість текст-підказки, нові компоненти й токени в інвентарі | docs | Fedichkin Denis | S | T5, T6, T7 | done | COMMIT |
| T15 | Обмежити код версією 17 (504 байти UTF-8): новий ADR замість ADR-0002, прибрати `test.fail` R1 | domain | Fedichkin Denis | M | — | done | COMMIT |
| T16 | e2e-семплер кадрів для AC-07: жоден кадр не показує неприглушений код для іншого вмісту | tests | Fedichkin Denis | M | T15 | done | COMMIT |
| T17 | e2e AC-06/AC-06b: декодувати відновлений код і порівняти з вмістом поля | tests | Fedichkin Denis | S | T15 | done | COMMIT |
| T18 | e2e: вставка 1 МБ після актуального коду дає «Outdated QR code» за ≤ 1 с без обрізання тексту | tests | Fedichkin Denis | S | T15 | done | COMMIT |
| T19 | App-тест: вміст-розмітка (`<script>`, `<img onerror>`) не потрапляє в DOM прев'ю | tests | Fedichkin Denis | S | — | done | COMMIT |
| T20 | Ізолювати тести затримки в окремий проєкт Playwright (`workers: 1`) і вимагати реальних записів Event Timing | tests | Fedichkin Denis | M | T15, T18 | done | COMMIT |
| T21 | Позитивний контроль: недимований демо-код декодується, приглушений — ні | tests | Fedichkin Denis | S | T17 | done | COMMIT |
| T22 | Вимкнути поліфіл modulepreload Vite, що суперечить CSP `connect-src 'none'` | infra | Fedichkin Denis | S | — | done | COMMIT |
| T23 | Виправити в дизайн-каноні джерело тексту помилки: `CoreError.code` → текст фічі | docs | Fedichkin Denis | S | — | done | COMMIT |
| T24 | Відформатувати кореневий `CONTEXT.md` prettier, щоб CI-етап format:check був зеленим | docs | Fedichkin Denis | S | — | done | COMMIT |
| T25 | Звузити рядки test-plan AC-07 і AC-09 до фактичного покриття | docs | Fedichkin Denis | S | — | done | COMMIT |
| T26 | Поведінкова перевірка відсутності поліфіла modulepreload замість regex по бандлу | tests | Fedichkin Denis | S | — | done | COMMIT |
| T27 | `retries: 0` у проєкті Playwright `latency` | tests | Fedichkin Denis | S | — | done | COMMIT |
| T28 | Адаптер `encodeContent` перетворює виняток `uqr` на `err(TOO_LONG)` | domain | Fedichkin Denis | S | — | done | COMMIT |
| T29 | Спільні `MAX_CONTENT_BYTES`, `TOO_LONG`, `appendAsPaste` в `e2e/support/content.ts` | tests | Fedichkin Denis | S | — | done | COMMIT |

**Total:** 29 tasks — 14 from the breakdown + 10 review follow-ups (T15–T24, review-2026-12-05) + 5 (T25–T29, review-2026-12-05-2).
