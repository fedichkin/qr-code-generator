---
id: T1
title: "Додати `StyleSettings`, `HexColor` і `DEFAULT_STYLE` у `src/core/style`"
layer: "domain"
deps: []
blocks: ["T3", "T4"]
acs: ["AC-01"]
files_hint: ["src/core/style/"]
owner: "Fedichkin Denis"
estimate: "S"
context_budget: "M"   # measured: 47 inlined lines
status: "done"
step: "COMMIT"
---

# T1 — Додати `StyleSettings`, `HexColor` і `DEFAULT_STYLE` у `src/core/style`

## Place in the sequence

- **Blocked by:** — · **Blocks:** T3 — Реалізувати `renderSvg(code, style)` з полем тиші 4 модулі в `src/core/render` · T4 — Реалізувати `editorReducer` і стани `PreviewState` у `src/core/preview` · **Wave:** 1 — без залежностей: стартує одразу, паралельно з іншими задачами хвилі 1.
- **Lane:** own lane.

## Why (user story)

> **As a** відвідувач
> **I want** щоб прев'ю перемальовувалося при кожній зміні вмісту
> **So that** я одразу бачу QR-код без кнопки «згенерувати»
>
> — `spec.md §4, US-01, verbatim` · full text: [spec.md](../spec.md)

Задача дає налаштування стилю за замовчуванням (квадратні модулі, темне на світлому), з якими рендериться кожен актуальний код, і закладає всі поля кроків 3–6 без UI.

## Inlined context

> ```ts
> interface StyleSettings {
>   readonly moduleColor: HexColor;            // DEFAULT '#000000'
>   readonly backgroundColor: HexColor;        // DEFAULT '#ffffff' — тимчасово, до рішення D1
>   readonly dotShape: DotShape;               // 'square' (крок 5 розширить)
>   readonly eyeFrameShape: EyeFrameShape;     // 'square' (крок 6 розширить)
>   readonly eyePupilShape: EyePupilShape;     // 'square' (крок 6 розширить)
>   readonly eyePupilColor: HexColor | null;   // null = як moduleColor
> }
> ```
>
> Типи форм — об'єднання рядкових літералів, зараз лише `'square'`; коли кроки 5–6 додадуть варіанти, TypeScript покаже кожен `switch`, де їх ще не оброблено. Кольори QR — це дані експорту, а не тема інтерфейсу, тому вони живуть константами ядра, а не в `tokens.css`.
>
> — `adr/0007-keep-style-settings-as-flat-typed-record.md §Decision outcome, ADR-0007, abridged` · full text: [0007-keep-style-settings-as-flat-typed-record.md](../adr/0007-keep-style-settings-as-flat-typed-record.md)

> Кольори мають брендований тип `HexColor` (рядок, що пройшов `isHexColor`: `#rrggbb`). Створити `StyleSettings` з довільним рядком у полі кольору не можна. Це важливо з кроку 4, коли кольори вводитиме відвідувач.
>
> — `adr/0006-render-svg-string-and-inject-inline.md §Decision outcome, ADR-0006, verbatim` · full text: [0006-render-svg-string-and-inject-inline.md](../adr/0006-render-svg-string-and-inject-inline.md)

> Тут прев'ю показує код лише з налаштуваннями стилю за замовчуванням: квадратні модулі, темне на світлому.
>
> — `spec.md §3, Non-goals, перший пункт, abridged` · full text: [spec.md](../spec.md)

> **Hard rule:**
>
> `src/core` imports nothing from `react`, `react-dom`, `@/app`, `@/features`, `@/shared` —
> enforced by `no-restricted-imports` in `eslint.config.js`.
>
> — `CLAUDE.md §Structure and dependency rule (ADR-0003), core boundary, verbatim` · full text: [CLAUDE.md](../../../../CLAUDE.md)

**Fallback:** insufficient or contradicted by the code → read the named file in full
([spec.md](../spec.md) · [sad.md](../sad.md) · [screens.md](../screens.md) · [data-model.md](../data-model.md) · [adr/](../adr/)) and follow it. Do not guess.

## Data delta

No DB changes.

## API contract

Internal — no API surface.

## Acceptance criteria

### AC-01 — happy path

> **Given** поле порожнє, а прев'ю показує демо-код
> **When** відвідувач вводить посилання на свій сайт символ за символом
> **Then** після кожного символу прев'ю показує актуальний код саме для того, що зараз у полі, без кнопки, без перезавантаження сторінки й без позначки «приклад»
>
> — `spec.md §5, AC-01, verbatim` · full text: [spec.md](../spec.md)

## Checklist

- [ ] Типи `HexColor` (брендований рядок), `DotShape`, `EyeFrameShape`, `EyePupilShape` (= `'square'`) та `StyleSettings` з `readonly`-полями — `src/core/style/style.ts`
- [ ] Type guard `isHexColor(value: string): value is HexColor` для формату `#rrggbb` — `src/core/style/style.ts`
- [ ] `DEFAULT_STYLE: StyleSettings` зі значеннями з ADR-0007 (`#000000`, `#ffffff`, `'square'` ×3, `eyePupilColor: null`) — `src/core/style/style.ts`
- [ ] Публічний експорт модуля — `src/core/style/index.ts`
- [ ] Юніт-тести: `isHexColor` і значення `DEFAULT_STYLE` — `src/core/style/style.test.ts`

## Edge cases

| Case | Behaviour |
|---|---|
| `isHexColor('#000000')`, `isHexColor('#ffffff')` | `true` |
| `#abc`, `red`, `rgb(0,0,0)`, `#0000000`, порожній рядок | `false` — інших форматів, крім `#rrggbb`, немає (ADR-0006) |
| Рядок з ін'єкцією: `#000000" onload="x`, `#000000;` | `false`: колір потрапляє в атрибут SVG (ADR-0006), тож лише суворий `#rrggbb` |
| Створення `StyleSettings` з літералом рядка замість `HexColor` | помилка `pnpm typecheck` (брендований тип) |
| `eyePupilColor: null` | дозволено; означає «як `moduleColor`» (трактує рендер, T3) |

## Definition of Done

- [ ] `src/core/style/style.test.ts` проходить: `isHexColor` приймає лише `#rrggbb`, відкидає рядки з ін'єкцією; `DEFAULT_STYLE` має значення з ADR-0007
- [ ] `src/core/style` не імпортує нічого з `react`, `@/app`, `@/features`, `@/shared` (ESLint зелений)
- [ ] every Hard Rule inlined above still holds
- [ ] `pnpm typecheck`, `pnpm lint`, `pnpm format:check`, `pnpm test` clean (+ `pnpm test:e2e` for e2e/ui-wiring tasks)
