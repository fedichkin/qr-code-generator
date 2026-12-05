# Epic — live-qr-preview

> **Spec:** [spec.md](../spec.md) · **Design:** [sad.md](../sad.md) · **Data model:** [data-model.md](../data-model.md) (змін схеми немає) · **API:** немає зовнішнього інтерфейсу ([api-sync-report.md](../contracts/api-sync-report.md)) · **Screens:** [screens.md](../screens.md) · **ADRs:** [adr/](../adr/)

## Goal

Відвідувач вводить текст або посилання й у тому ж кадрі бачить актуальний QR-код без кнопки. Поки поле порожнє, прев'ю показує демо-код, а коли вміст задовгий — застарілий код або «немає коду» з поясненням під полем (spec §2). Епік закладає ядро (адаптер `uqr`, власний SVG-рендер, редуктор станів прев'ю, `StyleSettings`), на якому кроки 3–7 додадуть експорт, кольори, форми й попередження, не переписуючи цей крок.

## Scope

- **In:** `src/core/{style,qr,render,preview}`, фічі `src/features/content-input` і `src/features/qr-preview`, проводка в `src/app`, `index.html` (`lang="en"`), production-only CSP і перевірка бюджету JS у `vite.config.ts`, e2e-сценарії (стани, затримка, доступність і CLS, приватність, декодування), оновлення `docs/design-system.md`.
- **Out:** завантаження, кольори, форми крапок і очей, попередження про читабельність (кроки 3–7); вибір рівня корекції відвідувачем; спецформати й автовизначення типу вмісту; збереження вмісту між візитами (spec §3). Змін схеми й API немає.

## Task map

```mermaid
flowchart LR
    T1["T1 domain: StyleSettings"]
    T2["T2 domain: адаптер uqr"]
    T5["T5 ui: ContentInput"]
    T8["T8 infra: CSP + бюджет JS"]
    T3["T3 domain: renderSvg"]
    T4["T4 domain: editorReducer"]
    T6["T6 ui: QrPreview"]
    T7["T7 wiring: App"]
    T9["T9 tests: затримка"]
    T10["T10 tests: стани прев'ю"]
    T11["T11 tests: a11y + CLS"]
    T12["T12 tests: приватність"]
    T13["T13 tests: декодування"]
    T14["T14 docs: design-system"]
    T1 --> T3
    T2 --> T3
    T1 --> T4
    T2 --> T4
    T4 --> T6
    T3 --> T7
    T4 --> T7
    T5 --> T7
    T6 --> T7
    T7 --> T9
    T7 --> T10
    T7 --> T11
    T7 --> T12
    T8 --> T12
    T7 --> T13
    T5 --> T14
    T6 --> T14
    T7 --> T14
```

**Хвилі:** 1 — T1, T2, T5, T8 (паралельно) · 2 — T3, T4 · 3 — T6 · 4 — T7 · 5 — T9 (першою, R2), T10, T11, T12, T13, T14.
**Lane:** T2, T11, T13 змінюють `package.json` + `pnpm-lock.yaml` → `implement` виконує їх послідовно.

## Tasks

See [tracker.md](./tracker.md) for status. Machine contract: [tasks.json](../tasks.json).

| # | Task | Layer | Blocked by | DoD (short) |
|---|---|---|---|---|
| T1 | [Додати `StyleSettings`, `HexColor` і `DEFAULT_STYLE`](./t01-core-style-settings.md) | domain | — | `isHexColor` приймає лише `#rrggbb`; `DEFAULT_STYLE` за ADR-0007 |
| T2 | [Адаптер `encodeContent` з межею 2331 байт](./t02-core-qr-adapter.md) | domain | — | тест межі 2331/2332 з двох боків; `uqr` лише в `src/core/qr` |
| T3 | [`renderSvg(code, style)` з полем тиші](./t03-core-render-svg.md) | domain | T1, T2 | точний SVG-рядок; поле тиші ≥ 4 модулі; без `style=` |
| T4 | [`editorReducer` і `PreviewState`](./t04-core-preview-reducer.md) | domain | T1, T2 | тест на кожен перехід + ланцюжок AC-06c |
| T5 | [Фіча `content-input`](./t05-ui-content-input.md) | ui | — | атрибути приватності, `aria-invalid`, live-слот |
| T6 | [Фіча `qr-preview`](./t06-ui-qr-preview.md) | ui | T4 | `role=img` + назва для 4 станів; без дій отримання коду |
| T7 | [Проводка `App`](./t07-wiring-app.md) | wiring | T3, T4, T5, T6 | інтеграційні тести станів і `pageshow`; `lang="en"` |
| T8 | [CSP-meta + бюджет JS](./t08-infra-csp-and-bundle-budget.md) | infra | — | meta з політикою ADR-0008; build падає понад 120 kB |
| T9 | [e2e: затримка](./t09-e2e-latency.md) | tests | T7 | p95 ≤ 100 мс × 3 розміри при 4× CPU; 1 МБ ≤ 1 с |
| T10 | [e2e: стани прев'ю](./t10-e2e-preview-states.md) | tests | T7 | AC-01…AC-06c у Chromium |
| T11 | [e2e: a11y, CLS, без дій](./t11-e2e-a11y-layout.md) | tests | T7 | axe 0 serious/critical; CLS = 0; AC-08 |
| T12 | [e2e: приватність](./t12-e2e-privacy.md) | tests | T7, T8 | адреса, сховища, мережа, reload, «Назад» |
| T13 | [e2e: декодування](./t13-e2e-decode.md) | tests | T7 | 5/5 зразків; демо й застарілий не декодуються |
| T14 | [Оновити design-system](./t14-docs-design-system.md) | docs | T5, T6, T7 | демо-код у §Empty states; компоненти в інвентарі |

## Risks / Hard rules

- **Межа ядра:** `src/core` не імпортує `react`, `react-dom`, `@/app`, `@/features`, `@/shared`; фіча не імпортує іншу фічу (`CLAUDE.md`, ADR-0003 проєкту).
- **Очікувані помилки — `Result`, не винятки**; єдиний код цього кроку — `too-long` (sad §8).
- **Інваріант AC-07:** поле й прев'ю оновлюються одним диспатчем в одному коміті; жодного відкладеного оновлення (ADR-0003). Перевищення 100 мс p95 у T9 — тригер перегляду ADR-0003, а не самостійна зміна підходу (R2).
- **Вміст ніколи не потрапляє в розмітку, атрибути, `aria-label`, сховище, адресу чи мережу** (spec §6.1, ADR-0006, ADR-0008).
- **Стилі лише через токени `tokens.css`**, без жорстко заданих кольорів у компонентах (`CLAUDE.md` §Styling).
- **R1** (код версії 40 не сканується з екрана) і **R3** (приглушений код декодується) виявляє T13 — ескалювати, а не послаблювати тест.
- **R9:** GitHub remote ще не налаштований — деплой на Pages недосяжний до `ship` (spec §8).
