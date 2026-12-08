---
id: "T1"
title: "Створити модуль `src/core/colors` з `parseHexColor` (код `invalid-hex`)"
layer: "domain"
deps: []
blocks: ["T2", "T3", "T9"]
acs: ["AC-02", "AC-04"]
files_hint: ["src/core/colors/hex.ts", "src/core/colors/hex.test.ts", "src/core/colors/index.ts"]
owner: "Fedichkin Denis"
estimate: "S"
context_budget: "M"
status: "done"
step: "COMMIT"
---

<!-- To the executing agent: work from what is inlined here. If a slice is insufficient, ambiguous,
or contradicts the code in front of you, open the named file for the full text and follow that.
Do not invent the missing part. -->

# T1 — Створити модуль `src/core/colors` з `parseHexColor` (код `invalid-hex`)

## Place in the sequence

- **Blocked by:** — · **Blocks:** T2 — `applyColor` / `swapColors` / `resetColors`, T3 — зразки й `matchingSwatch`, T9 — стан `ColorSettings` · **Wave:** 1 — межа довіри, з якої починається весь крок.
- **Lane:** створює `src/core/colors/index.ts`, який далі доповнюють T2 і T3 — вони серіалізуються після цієї задачі.

## Why (user story)

> **As a** відвідувач
> **I want** обрати колір модулів зразком кольору або довільно, через системний вибір кольору чи hex-код
> **So that** код має мій колір, і я одразу бачу це в прев'ю
>
> — `spec.md §4, US-01, verbatim` · full text: [spec.md](../spec.md)

Задача дає єдиний шлях від тексту відвідувача (поле hex-коду, значення `<input type="color">`) до `HexColor`.

## Inlined context

> | Перевірка кольору й межа довіри | Будь-яке значення кольору (текст поля hex-коду, значення `<input type="color">`) проходить `parseHexColor`: відкидаються пробільні символи на початку й у кінці (той самий набір, що в `String.prototype.trim`); приймаються 3 або 6 hex-цифр зі знаком `#` чи без; результат — `HexColor` у записі `#rrggbb` малими літерами. Будь-що інше дає `invalid-hex`. `StyleSettings` створює лише `applyColor` / `swapColors` / `resetColors`, тож `renderSvg` отримує тільки `HexColor` (ADR-0006 кроку 2). Порожній текст після відкидання пробільних символів — не помилка: поле мовчки повертається до застосованого кольору (AC-02). |
>
> — `sad.md §8, «Перевірка кольору й межа довіри», verbatim` · full text: [sad.md](../sad.md)

> `src/core/colors`: `parseHexColor(text): Result<HexColor, CoreError>` (код `invalid-hex`; відкидає пробільні символи на початку й у кінці, приймає 3 або 6 hex-цифр зі знаком `#` чи без, повертає `#rrggbb` малими літерами)
>
> — `adr/0001, Decision outcome «Межі», abridged` · full text: [adr/0001](../adr/0001-add-colors-feature-with-pure-core-colors-module.md)

> Кольори мають брендований тип `HexColor` (лише `#rrggbb`, `isHexColor` у `src/core/style/style.ts`); `renderSvg` не перевіряє колір удруге, тип — єдиний захист (ADR-0006 кроку 2).
>
> — `sad.md §2, Technical, abridged` · full text: [sad.md](../sad.md)

> Ін'єкція через поле hex-коду в розмітку коду чи SVG-файл (вектор `devils-advocate`): у код потрапляє лише перевірений колір, а production-політика безпеки (ADR-0008 кроку 2) лишається без послаблень. Відповідь: «відхилити з поясненням».
>
> — `spec.md §6.1, Abuse cases, abridged` · full text: [spec.md](../spec.md)

> **How verify:** юніт-тести `parseHexColor` (усі записи AC-02, AC-04, пробільні символи, ін'єкційні рядки на кшталт `#fff" onload="`)
>
> — `sad.md §10, QG-1, abridged` · full text: [sad.md](../sad.md)

> **Hard rules:** `src/core` imports nothing from `react`, `react-dom`, `@/app`, `@/features`, `@/shared`. · `core` functions do not throw for expected failures … They return `Result<T, CoreError>` from `src/core/result.ts` (`ok(...)` / `err({ code, message })`).
>
> — `CLAUDE.md §Structure and dependency rule, §Error handling, abridged` · full text: [CLAUDE.md](../../../../CLAUDE.md)

**Fallback:** insufficient or contradicted by the code → read the named file in full
([spec.md](../spec.md) · [sad.md](../sad.md) · [adr/](../adr/)) and follow it. Do not guess.

## Data delta

No DB changes.

## API contract

Internal — no API surface.

## Acceptance criteria

### AC-02 — happy path

> **Given** прев'ю показує актуальний код
> **When** відвідувач задає довільний колір модулів: перетягує вибір у системному виборі кольору або вводить у поле hex-коду «FF6B35» чи «#f63» і завершує введення (Enter або перехід з поля)
> **Then** під час перетягування прев'ю й поле hex-коду слідують за вибором; введений код застосовується після завершення введення, а поле показує повний запис малими літерами («#ff6b35», «#ff6633»). Пробільні символи на початку й у кінці введеного тексту (пробіли, табуляції, переноси рядка, як-от у вставленому « #ff6b35 ») відкидаються до перевірки формату; поле, порожнє чи лише з пробільних символів на момент завершення введення, мовчки повертається до застосованого кольору без пояснення. Якщо довільний колір збігається з одним зі зразків, цей зразок позначено як вибраний; інакше жоден зразок не позначено. Це правило діє після будь-якої дії, що змінює колір (зразок, системний вибір, hex-код, «скинути кольори», «поміняти місцями»): позначку в групі зразків кожного кольору завжди визначає збіг застосованого кольору зі зразками саме цієї групи. Будь-який перехід з поля, зокрема натискання «скинути кольори», «поміняти місцями» чи дії завантаження, завершує введення: дійсний код застосовується до того, як виконається натиснута дія
>
> — `spec.md §5, AC-02, verbatim` · full text: [spec.md](../spec.md)

### AC-04 — error

> **Given** відвідувач редагує поле hex-коду кольору модулів або кольору фону
> **When** він завершує введення значення, яке не є кольором у прийнятому записі: «#ff6b35ff» (з прозорістю), «orange», «rgb(255, 107, 53)», «#ff6b3» (п'ять цифр)
> **Then** під полем з'являється пояснення, що колір задається трьома або шістьма hex-цифрами, зі знаком «#» або без нього; введений текст лишається в полі для виправлення. Прев'ю й обидва завантажені файли зберігають останній застосований колір. Поки відвідувач ще набирає, недописане значення не вважається помилкою й пояснення не з'являється; пояснення про формат належить тексту поля й зникає, щойно цей колір застосовано будь-яким способом (дійсний hex-код, зразок, системний вибір кольору, «скинути кольори» чи «поміняти місцями») і поле показує застосований код, а розкладка сторінки не зсувається ні при появі, ні при зникненні пояснення
>
> — `spec.md §5, AC-04, verbatim` · full text: [spec.md](../spec.md)

## Checklist

- [ ] `src/core/colors/hex.ts`: `parseHexColor(text: string): Result<HexColor, CoreError>` — `text.trim()`, regex `^#?([0-9a-f]{3}|[0-9a-f]{6})$/i`, 3 цифри подвоюються, результат `toLowerCase()` з `#`; фінальна перевірка через `isHexColor` з `../style` (тип не кастується вручну). Помилка — `err({ code: 'invalid-hex', message: … })` англійською; текст для сторінки бере фіча (T8), не `message`.
- [ ] Експортувати константу коду (`INVALID_HEX = 'invalid-hex'`) або тип коду, щоб фіча не повторювала рядок.
- [ ] `src/core/colors/index.ts`: реекспорт `parseHexColor` і коду.
- [ ] `src/core/colors/hex.test.ts`: таблиця «вхід → вихід» з рядків Edge cases.

## Edge cases

| Case | Behaviour |
|---|---|
| «FF6B35», «#FF6B35», «ff6b35» | `ok('#ff6b35')` |
| «#f63», «F63» | `ok('#ff6633')` |
| « #ff6b35 », «\t#ff6b35\n», нерозривний пробіл по краях | `ok('#ff6b35')` (набір `String.prototype.trim`) |
| «#ff6b35ff», «orange», «rgb(255, 107, 53)», «#ff6b3», «##fff», «#ff 6b35» | `err` з кодом `invalid-hex` |
| ін'єкція: `#fff" onload="`, `#ffffff"/><script>`, `url(#x)` | `err` `invalid-hex`; жоден символ поза `[0-9a-f#]` не потрапляє в результат |
| повноширинні цифри (`＃ｆｆｆ`) | `err` `invalid-hex` |
| «», «   » (порожньо після `trim`) | `err` `invalid-hex` — тихе повернення поля до застосованого кольору робить фіча (T9), перевіряючи порожнечу до виклику; ядро порожнечу не вирізняє |

## Definition of Done

- [ ] `pnpm test src/core/colors/hex.test.ts` проходить: кожен рядок Edge cases — окремий випадок, зокрема всі записи з AC-02 і AC-04 та ін'єкційні рядки
- [ ] `parseHexColor` не кидає винятків на жодному рядку з таблиці
- [ ] `src/core/colors` не імпортує нічого, крім `../style` і `../result` (ESLint `no-restricted-imports` зелений)
- [ ] every Hard Rule inlined above still holds
- [ ] lint + vet clean (`pnpm lint`, `pnpm typecheck`)
