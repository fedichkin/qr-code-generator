---
id: T3
title: "Реалізувати `renderSvg(code, style)` з полем тиші 4 модулі в `src/core/render`"
layer: "domain"
deps: ["T1", "T2"]
blocks: ["T7"]
acs: ["AC-09"]
files_hint: ["src/core/render/"]
owner: "Fedichkin Denis"
estimate: "S"
context_budget: "M"   # measured: 46 inlined lines
status: "done"
step: "COMMIT"
---

# T3 — Реалізувати `renderSvg(code, style)` з полем тиші 4 модулі в `src/core/render`

## Place in the sequence

- **Blocked by:** T1 — Додати `StyleSettings`, `HexColor` і `DEFAULT_STYLE` у `src/core/style` · T2 — Додати `uqr` і адаптер `encodeContent` з межею 2331 байт UTF-8 у `src/core/qr` · **Blocks:** T7 — Зібрати сторінку в `App`: `useReducer(editorReducer)`, демо-код, скидання на `pageshow`, розкладка · **Wave:** 2 — потребує типів `HexColor`/`StyleSettings` (T1) і `QrCode`/`encodeContent` (T2).
- **Lane:** own lane.

## Why (user story)

> **As a** відвідувач
> **I want** кодувати кирилицю, емодзі й текст із пробілами рівно так, як я його ввів
> **So that** відсканований код повертає саме мій текст
>
> — `spec.md §4, US-04, verbatim` · full text: [spec.md](../spec.md)

Задача перетворює матрицю на SVG, який камера телефона зчитує назад у рівно введений вміст, і нікуди не вбудовує сам вміст.

## Inlined context

> - `renderSvg` приймає лише `QrCode` (матриця модулів) і `StyleSettings` — вміст відвідувача в сигнатуру не входить, тож у розмітку потрапляють тільки числа й кольори.
> - Кольори мають брендований тип `HexColor` (рядок, що пройшов `isHexColor`: `#rrggbb`). Створити `StyleSettings` з довільним рядком у полі кольору не можна. Це важливо з кроку 4, коли кольори вводитиме відвідувач.
> - Вихід: `<svg xmlns viewBox="0 0 N N" shape-rendering="crispEdges">` з фоновим `<rect>` на всю площу (включно з полем тиші 4 модулі) і одним `<path>` на всі темні модулі. Вставлений `<svg>` має `aria-hidden="true"`, а текстову назву стану дає обгортка прев'ю.
>
> — `adr/0006-render-svg-string-and-inject-inline.md §Decision outcome, ADR-0006, verbatim` · full text: [0006-render-svg-string-and-inject-inline.md](../adr/0006-render-svg-string-and-inject-inline.md)

> | Поле тиші | ≥ 4 модулі з кожного боку коду | юніт-тест рендеру |
>
> — `spec.md §6, NFR «Поле тиші», verbatim` · full text: [spec.md](../spec.md)

> `default-src 'self'` забороняє інлайнові скрипти й стилі та сторонні джерела; Vite в production виносить CSS у файл, а SVG використовує атрибути представлення (`fill`), а не `style`.
>
> — `adr/0008-enforce-no-egress-csp-meta-in-production-build.md §Decision outcome, ADR-0008, abridged` · full text: [0008-enforce-no-egress-csp-meta-in-production-build.md](../adr/0008-enforce-no-egress-csp-meta-in-production-build.md)

>   readonly eyePupilColor: HexColor | null;   // null = як moduleColor
>
> Типи форм — об'єднання рядкових літералів, зараз лише `'square'`
>
> — `adr/0007-keep-style-settings-as-flat-typed-record.md §Decision outcome, ADR-0007, abridged` · full text: [0007-keep-style-settings-as-flat-typed-record.md](../adr/0007-keep-style-settings-as-flat-typed-record.md)

> **Hard rules:**
>
> `src/core` imports nothing from `react`, `react-dom`, `@/app`, `@/features`, `@/shared` —
> enforced by `no-restricted-imports` in `eslint.config.js`.
>
> — `CLAUDE.md §Structure and dependency rule (ADR-0003), core boundary, verbatim` · full text: [CLAUDE.md](../../../../CLAUDE.md)

> Вміст, схожий на розмітку чи скрипт: сторінка трактує його лише як дані для кодування й ніколи не виконує та не вбудовує як розмітку. Текстова назва прев'ю не повторює вміст «як є».
>
> — `spec.md §6.1, Abuse cases, розмітка/скрипт, verbatim` · full text: [spec.md](../spec.md)

**Fallback:** insufficient or contradicted by the code → read the named file in full
([spec.md](../spec.md) · [sad.md](../sad.md) · [screens.md](../screens.md) · [data-model.md](../data-model.md) · [adr/](../adr/)) and follow it. Do not guess.

## Data delta

No DB changes.

## API contract

Internal — no API surface.

## Acceptance criteria

### AC-09 — domain invariant

> **Given** відвідувач увів «Привіт, світ 👋 » із пробілом у кінці
> **When** він сканує актуальний код звичайною камерою телефона
> **Then** він отримує рівно той самий текст, символ у символ: з кирилицею, емодзі та кінцевим пробілом (інваріант «рівно те, що ввели»). Поле введення багаторядкове: переноси рядків кодуються як LF, а текст іде в QR-код без Unicode-нормалізації, рівно таким, яким його тримає поле
>
> — `spec.md §5, AC-09, verbatim` · full text: [spec.md](../spec.md)

## Checklist

- [ ] `renderSvg(code: QrCode, style: StyleSettings): string`: `viewBox="0 0 N N"`, де `N = code.size + 8`; фоновий `<rect>` кольору `backgroundColor`; один `<path>` темних модулів кольору `moduleColor`; `shape-rendering="crispEdges"`; `aria-hidden="true"` — `src/core/render/render.ts`
- [ ] Кольори лише в атрибутах `fill` (жодного `style=`); форми — вичерпний `switch` по `'square'`, щоб кроки 5–6 отримали помилку типів — `src/core/render/render.ts`
- [ ] Публічний експорт — `src/core/render/index.ts`
- [ ] Юніт-тести: точний SVG-рядок для маленької фіксованої матриці, поле тиші 4 модулі з кожного боку, детермінованість — `src/core/render/render.test.ts`

## Edge cases

| Case | Behaviour |
|---|---|
| Будь-яка версія 1–40 | `viewBox` = розмір матриці + 8; розмір на сторінці задає CSS, не SVG (без `width`/`height` у пікселях — sad §8 «Стабільність розкладки») |
| `eyePupilColor: null` | зіниці малюються кольором `moduleColor` (ADR-0007) |
| Той самий `code` і `style` двічі | той самий рядок, символ у символ |
| Будь-який вхід | у рядку немає `style=`, `<script`, `on*=` і жодного тексту вмісту — лише числа й `#rrggbb` |

## Definition of Done

- [ ] `src/core/render/render.test.ts` проходить, включно з перевіркою поля тиші ≥ 4 модулі з кожного боку (spec §6)
- [ ] Вихід містить лише атрибути представлення, без `style` (сумісно з CSP ADR-0008)
- [ ] every Hard Rule inlined above still holds
- [ ] `pnpm typecheck`, `pnpm lint`, `pnpm format:check`, `pnpm test` clean (+ `pnpm test:e2e` for e2e/ui-wiring tasks)
