---
id: T2
title: "Додати `uqr` і адаптер `encodeContent` з межею 2331 байт UTF-8 у `src/core/qr`"
layer: "domain"
deps: []
blocks: ["T3", "T4"]
acs: ["AC-04", "AC-05", "AC-09"]
files_hint: ["src/core/qr/", "package.json", "pnpm-lock.yaml"]
owner: "Fedichkin Denis"
estimate: "M"
context_budget: "M"   # measured: 66 inlined lines
status: "done"
step: "COMMIT"
---

# T2 — Додати `uqr` і адаптер `encodeContent` з межею 2331 байт UTF-8 у `src/core/qr`

## Place in the sequence

- **Blocked by:** — · **Blocks:** T3 — Реалізувати `renderSvg(code, style)` з полем тиші 4 модулі в `src/core/render` · T4 — Реалізувати `editorReducer` і стани `PreviewState` у `src/core/preview` · **Wave:** 1 — без залежностей: стартує одразу, паралельно з іншими задачами хвилі 1.
- **Lane:** shares `package.json`, `pnpm-lock.yaml` with T11, T13 — serialized.

## Why (user story)

> **As a** відвідувач
> **I want** кодувати кирилицю, емодзі й текст із пробілами рівно так, як я його ввів
> **So that** відсканований код повертає саме мій текст
>
> — `spec.md §4, US-04, verbatim` · full text: [spec.md](../spec.md)

Задача кодує вміст рівно так, як його тримає поле (байти UTF-8, без нормалізації й обрізання), і повертає `too-long` замість винятку, коли вміст не вміщується.

## Inlined context

> Адаптер `src/core/qr` — єдиний модуль, що імпортує `uqr`. Він передає бібліотеці вже готові байти (`number[]` з `TextEncoder`), а не рядок: для рядка `uqr` викликає `encodeURI`, який кидає `URIError` на «одиноких» сурогатах UTF-16.
>
> — `adr/0001-use-uqr-behind-matrix-adapter.md §Decision outcome, ADR-0001, abridged` · full text: [0001-use-uqr-behind-matrix-adapter.md](../adr/0001-use-uqr-behind-matrix-adapter.md)

> - Адаптер перетворює вміст на байти через `TextEncoder` і завжди передає бібліотеці байти, тож режим завжди байтовий, а межа визначена в байтах UTF-8. Числовий і алфавітно-цифровий режими не використовуються.
> - Версія — найменша, що вміщує дані (`minVersion: 1`, `maxVersion: 40`); маску бібліотека обирає автоматично.
> - Межа `MAX_CONTENT_BYTES = 2331` — константа ядра, і саме вона вирішує `too-long`: адаптер спершу порівнює довжину рядка в UTF-16-одиницях, потім кількість байтів UTF-8, і лише вміст у межах передає бібліотеці. Юніт-тест має два боки: (а) `uqr` кодує 2331 байт і кидає виняток на 2332 — константа вірна; (б) `encodeContent` повертає `ok` для 2331 байт і `too-long` для 2332 без виклику бібліотеки.
> - Рівень корекції не підвищується автоматично (`boostEcc: false`), щоб однаковий вміст давав однаковий код і межа була стабільною.
>
> — `adr/0002-encode-utf8-bytes-ecc-m-up-to-version-40.md §Decision outcome, ADR-0002, abridged` · full text: [0002-encode-utf8-bytes-ecc-m-up-to-version-40.md](../adr/0002-encode-utf8-bytes-ecc-m-up-to-version-40.md)

> | Порожність і кодування | `isBlankContent(content)` = `content.trim() === ''` (набір пробільних символів із глосарія). Кодується необрізаний вміст байтами UTF-8 через `TextEncoder`, без Unicode-нормалізації; `textarea.value` уже містить переноси як LF (AC-09). | `src/core/qr`, ADR-0002 |
>
> — `sad.md §8, Порожність і кодування, verbatim` · full text: [sad.md](../sad.md)

> │   ├── qr/          encodeContent(content) → Result<QrCode, CoreError>; MAX_CONTENT_BYTES; isBlankContent
> │   │                (єдиний імпорт uqr; TextEncoder → байти; помилка 'too-long')
> │   ├── render/      renderSvg(code, style) → string  (поле тиші 4 модулі; лише матриця + стиль)
>
> — `sad.md §5, Internal decomposition, core/qr + core/render, abridged` · full text: [sad.md](../sad.md)

> | Error handling | `Result<T, CoreError>`; єдиний код цього кроку — `too-long`. Порожній вміст — не помилка, а стан `demo` (AC-04). Англійський текст пояснення визначає `content-input` за кодом помилки; ядро тексту інтерфейсу не знає. | `src/core/result.ts`, ADR-0005 |
>
> — `sad.md §8, Error handling, verbatim` · full text: [sad.md](../sad.md)

> | `QrCode` (матриця + типи модулів від `uqr`) | `src/core/qr` | [ADR-0001](./adr/0001-use-uqr-behind-matrix-adapter.md), [ADR-0002](./adr/0002-encode-utf8-bytes-ecc-m-up-to-version-40.md) |
>
> — `data-model.md §ER diagram, структури в пам'яті, QrCode, verbatim` · full text: [data-model.md](../data-model.md)

> **Hard rules:**
>
> `src/core` imports nothing from `react`, `react-dom`, `@/app`, `@/features`, `@/shared` —
> enforced by `no-restricted-imports` in `eslint.config.js`.
>
> — `CLAUDE.md §Structure and dependency rule (ADR-0003), core boundary, verbatim` · full text: [CLAUDE.md](../../../../CLAUDE.md)

> `core` functions do not throw for expected failures (empty input, data too large for a QR code).
> They return `Result<T, CoreError>` from `src/core/result.ts` (`ok(...)` / `err({ code, message })`).
>
> — `CLAUDE.md §Error handling, Result rule, verbatim` · full text: [CLAUDE.md](../../../../CLAUDE.md)

**Fallback:** insufficient or contradicted by the code → read the named file in full
([spec.md](../spec.md) · [sad.md](../sad.md) · [screens.md](../screens.md) · [data-model.md](../data-model.md) · [adr/](../adr/)) and follow it. Do not guess.

## Data delta

No DB changes.

## API contract

Internal — no API surface.

## Acceptance criteria

### AC-04 — happy path

> **Given** прев'ю показує актуальний код
> **When** відвідувач стирає весь вміст або лишає в полі тільки пробіли чи переноси рядка
> **Then** прев'ю повертається до демо-коду з позначкою «приклад», і жодного повідомлення про помилку немає
>
> — `spec.md §5, AC-04, verbatim` · full text: [spec.md](../spec.md)

### AC-05 — error

> **Given** прев'ю показує актуальний код
> **When** відвідувач дописує чи вставляє текст, і вміст перестає вміщуватися в QR-код
> **Then** під полем з'являється пояснення, що текст задовгий для QR-коду і його треба скоротити; прев'ю показує попередній код приглушеним із позначкою «застарілий» так, що камера телефона не розпізнає його з екрана; текст у полі не обрізається. Місце для пояснення під полем зарезервоване заздалегідь, тож його поява не зсуває ні прев'ю, ні решту сторінки.
>
> — `spec.md §5, AC-05, verbatim` · full text: [spec.md](../spec.md)

### AC-09 — domain invariant

> **Given** відвідувач увів «Привіт, світ 👋 » із пробілом у кінці
> **When** він сканує актуальний код звичайною камерою телефона
> **Then** він отримує рівно той самий текст, символ у символ: з кирилицею, емодзі та кінцевим пробілом (інваріант «рівно те, що ввели»). Поле введення багаторядкове: переноси рядків кодуються як LF, а текст іде в QR-код без Unicode-нормалізації, рівно таким, яким його тримає поле
>
> — `spec.md §5, AC-09, verbatim` · full text: [spec.md](../spec.md)

## Checklist

- [ ] Додати runtime-залежність `uqr` (0.1.3, ADR-0001) — `package.json`, `pnpm-lock.yaml`
- [ ] Тип `QrCode` власного ядра (розмір, матриця модулів, типи модулів), щоб `uqr` не імпортував жоден інший модуль; поле тиші додає `renderSvg` (sad §5), тож адаптер просить матрицю без рамки — `src/core/qr/qr.ts`
- [ ] `MAX_CONTENT_BYTES = 2331` та `isBlankContent(content)` = `content.trim() === ''` — `src/core/qr/qr.ts`
- [ ] `encodeContent(content): Result<QrCode, CoreError>`: (1) `content.length > MAX_CONTENT_BYTES` → `err({ code: 'too-long', … })` без `TextEncoder`; (2) байти `TextEncoder` > межі → `too-long`; (3) інакше `uqr` з байтами, `ecc: 'M'`, `minVersion: 1`, `maxVersion: 40`, `boostEcc: false` — `src/core/qr/qr.ts`
- [ ] Публічний експорт — `src/core/qr/index.ts`
- [ ] Юніт-тести обох боків межі (ADR-0002 (а) і (б)), кирилиця/емодзі/кінцевий пробіл/LF без нормалізації, вставка ≥ 1 МБ — `src/core/qr/qr.test.ts`

## Edge cases

| Case | Behaviour |
|---|---|
| Вміст рівно 2331 байт UTF-8 | `ok(QrCode)` версії ≤ 40 |
| Вміст 2332 байти UTF-8 | `err` з `code: 'too-long'`, `uqr` не викликається (перевірити шпигуном/моком на межі адаптера) |
| Рядок ≤ 2331 UTF-16-одиниць, але > 2331 байт (кирилиця, емодзі) | `too-long` після підрахунку байтів |
| Вставка ≥ 1 МБ | `too-long` одразу за довжиною рядка, без `TextEncoder` і без `uqr` (spec §6.1: ≤ 1 с) |
| Одинокий сурогат `\uD800` | без винятку: `TextEncoder` дає байти U+FFFD, `uqr` отримує байти, не рядок (ADR-0001) |
| `«Привіт, світ 👋 »` з кінцевим пробілом, `a\nb` | байти кодуються як є: без `trim`, без `normalize()`, LF лишається LF |
| `'   \n\t'` | `isBlankContent` → `true`; рішення «демо-код» приймає редуктор (T4), а не адаптер |

## Definition of Done

- [ ] `src/core/qr/qr.test.ts` проходить, включно з двобічним тестом межі 2331/2332 (ADR-0002) і тестом «`uqr` не викликається для `too-long`»
- [ ] `uqr` імпортується лише в `src/core/qr/` (grep по `src/` порожній поза ним)
- [ ] `encodeContent` ніколи не кидає виняток на очікуваних входах (порожньо, задовго, сурогати)
- [ ] every Hard Rule inlined above still holds
- [ ] `pnpm typecheck`, `pnpm lint`, `pnpm format:check`, `pnpm test` clean (+ `pnpm test:e2e` for e2e/ui-wiring tasks)
