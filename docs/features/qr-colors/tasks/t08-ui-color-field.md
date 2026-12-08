---
id: "T8"
title: "Компонент `ColorField`: група зразків, системний вибір кольору, поле hex-коду, слот пояснення"
layer: "ui"
deps: ["T3", "T5", "T7"]
blocks: ["T9"]
acs: ["AC-01", "AC-04", "AC-09", "AC-10"]
files_hint: ["src/features/colors/ColorField.tsx", "src/features/colors/ColorField.module.css", "src/features/colors/ColorField.test.tsx", "src/features/colors/messages.ts"]
owner: "Fedichkin Denis"
estimate: "M"
context_budget: "M"
status: "done"
step: "COMMIT"
---

<!-- To the executing agent: work from what is inlined here. If a slice is insufficient, ambiguous,
or contradicts the code in front of you, open the named file for the full text and follow that.
Do not invent the missing part. -->

# T8 — Компонент `ColorField`: група зразків, системний вибір кольору, поле hex-коду, слот пояснення

## Place in the sequence

- **Blocked by:** T3 — зразки й `matchingSwatch`, T5 — токен `--color-swatch-border`, T7 — хук `useCommitOnOutsidePointer` · **Blocks:** T9 — стан `ColorSettings` · **Wave:** 3.
- **Lane:** own lane. `ColorField` — **контрольований** і без власного стану кольору: незастосований текст і пояснення тримає `ColorSettings` (T9), бо пояснення про однакові кольори належить парі.

## Why (user story)

> **As a** відвідувач
> **I want** обирати кольори дотиком, клавіатурою чи зі зчитувачем екрана й при цьому бачити прев'ю
> **So that** вибір кольору працює на будь-якому пристрої
>
> — `spec.md §4, US-07, verbatim` · full text: [spec.md](../spec.md)

Задача будує одну групу кольору SCR-01 у всіх станах поля; також US-01 і US-02 (той самий компонент для модулів і фону).

## Inlined context

> | Доступність | Зразки кожного кольору — нативні `<input type="radio">` в `<fieldset>` з `<legend>` («Module color» / «Background color»): Tab, стрілки й пробіл працюють за стандартом групи радіокнопок (AC-10). Підпис зразка — назва й hex-код. Вибраний зразок позначено ще й формою (позначка всередині), а не лише кольором. Зразок, що збігся б з іншим кольором, отримує фокус, але `checked` лишається на застосованому. Слот пояснення під кожним полем — `aria-live="polite"`, поле зв'язане з ним через `aria-describedby` і має `aria-invalid` при поясненні про формат; кожне пояснення озвучується один раз. |
> | Поле hex-коду | Контрольований `<input type="text">` з `autocomplete="off"`, `autocapitalize="off"`, `autocorrect="off"`, `spellcheck={false}`, `inputmode="text"`, шрифтом ≥ 16px (iOS не масштабує сторінку при фокусі, AC-09). Перевірка — після завершення введення: Enter, `blur` або `pointerdown` поза полем (ADR-0002); під час набору пояснення немає. |
> | Системний вибір кольору | Нативний `<input type="color">`. React `onChange` слухає подію `input` (перетягування), а подію завершення `change` фіча слухає окремо через `addEventListener` на ref (React її не розрізняє). На `input` збіг пропускається мовчки, на `change` — пояснення (AC-05). |
> | Відображення кольору зразка | Колір зразка задається CSS-змінною через prop `style` React (CSSOM, якого CSP не блокує), а не атрибутом `style=` у розмітці; значення — лише константа ядра. |
> | Стабільність розкладки | Слоти пояснень мають зарезервовану висоту на два рядки `--font-size-sm`, як у `ContentInput`. |
>
> — `sad.md §8, рядки «Доступність», «Поле hex-коду», «Системний вибір кольору», «Відображення кольору зразка», «Стабільність», abridged` · full text: [sad.md](../sad.md)

> | R5. Контрольований `<input type="color">` під час перетягування: React повертає DOM-значення до prop після пропущеного збігу, і нативна панель може смикатися | Low | `tasks` обирає форму: значення поля синхронізується через ref, поки панель відкрита |
>
> — `sad.md §11, R5, abridged` · full text: [sad.md](../sad.md)

> SCR-01, стани поля: `default` (позначено Black / White, слот порожній) · `success · applied` (поле показує `#rrggbb`, позначено зразок за збігом або жоден) · `editing · draft` (нового пояснення й `aria-invalid` немає; уже показане лишається до завершення введення; слухач `pointerdown` активний) · `editing · picker-drag` · `validation · invalid-hex` (текст лишається, `aria-invalid="true"`, слот з поясненням) · `error · same-colors` (слот з поясненням, `aria-invalid` немає, `checked` на застосованому, фокус на обраному стрілкою зразку).
> Мікротекст: legend «Module color» / «Background color»; назва зразка «<Name> <hex>»; видимий `<label>` «Hex code»; `aria-label` вибору «Pick module color» / «Pick background color»; `invalid-hex` → «Enter 3 or 6 hex digits, with or without #, like #ff6633.»; `same-colors` → «Module and background colors must be different.» Тексти — `src/features/colors/messages.ts` за `CoreError.code`; `CoreError.message` на сторінці не показується.
> Вигляд: рядок зразків — `grid` з 6 колонок `minmax(0, var(--space-7))`, проміжок `--space-2`; кружок `aspect-ratio: 1`, `--radius-pill`, рамка 1px `--color-swatch-border`; вибраний — рамка 3px `--color-text` + «✓» `--color-text` на кружечку `--color-surface` ≈ 40 %. Радіокнопка візуально прихована, але фокусна; видимий кружок — її `<label>`. `<input type="color">` — `--space-7` квадрат, `--radius-sm`. Поле — висота `--space-7`, `--font-family-mono` `--font-size-md` (16 px), рамка `--color-border`, з `aria-invalid` — `--color-error-text` тієї ж товщини. Слот — `min-height: calc(2 * var(--line-height-base) * var(--font-size-sm) + 2 * var(--space-2))`; з поясненням — `--color-error-bg` / `--color-error-text`. Повторна однакова відмова поспіль озвучується знову (слот спершу очищується).
>
> — `screens.md §SCR-01, таблиця станів, Мікротекст, Поведінка, Вигляд, abridged` · full text: [screens.md](../screens.md)

> **Hard rules:** no hard-coded colors in components — only `tokens.css` variables (swatch fill is core data via a CSS variable). · Components: Testing Library, query by role/label. · A feature never imports another feature.
>
> — `CLAUDE.md §Styling, §Tests, §Structure, abridged` · full text: [CLAUDE.md](../../../../CLAUDE.md)

**Fallback:** insufficient or contradicted by the code → read the named file in full
([screens.md](../screens.md) · [sad.md](../sad.md) · [spec.md](../spec.md)) and follow it. Do not guess.

## Data delta

No DB changes.

## API contract

Internal — no API surface.

## Acceptance criteria

### AC-01 — happy path (фрагмент)

> Обраний зразок позначено як вибраний, а поле hex-коду кольору модулів показує його код.
>
> — `spec.md §5, AC-01, abridged` · full text: [spec.md](../spec.md)

### AC-04 — error

> **Given** відвідувач редагує поле hex-коду кольору модулів або кольору фону
> **When** він завершує введення значення, яке не є кольором у прийнятому записі: «#ff6b35ff» (з прозорістю), «orange», «rgb(255, 107, 53)», «#ff6b3» (п'ять цифр)
> **Then** під полем з'являється пояснення, що колір задається трьома або шістьма hex-цифрами, зі знаком «#» або без нього; введений текст лишається в полі для виправлення. Прев'ю й обидва завантажені файли зберігають останній застосований колір. Поки відвідувач ще набирає, недописане значення не вважається помилкою й пояснення не з'являється; пояснення про формат належить тексту поля й зникає, щойно цей колір застосовано будь-яким способом (дійсний hex-код, зразок, системний вибір кольору, «скинути кольори» чи «поміняти місцями») і поле показує застосований код, а розкладка сторінки не зсувається ні при появі, ні при зникненні пояснення
>
> — `spec.md §5, AC-04, verbatim` · full text: [spec.md](../spec.md)

### AC-09 — happy path (фрагмент про поле)

> Фокус на полі hex-коду не масштабує сторінку, а автовиправлення й автоматичні великі літери в цьому полі вимкнено
>
> — `spec.md §5, AC-09, abridged` · full text: [spec.md](../spec.md)

### AC-10 — happy path

> **Given** відвідувач користується лише клавіатурою або зчитувачем екрана
> **When** він переходить до кольорів клавішею Tab і обирає зразки
> **Then** зразки кожного кольору утворюють одну групу перемикачів (стандартна поведінка групи радіокнопок): Tab заходить у групу на вибраний зразок, а якщо жоден зразок не вибрано (застосований колір не збігається з жодним зразком групи, AC-02) — на перший зразок групи; стрілки переходять на сусідній зразок і одразу його обирають, тож прев'ю оновлюється з кожним кроком; пробіл обирає зразок у фокусі. Зразок, що збігся б з іншим кольором, отримує фокус, але не застосовується, і з'являється пояснення з AC-05. Зчитувач називає групу («колір модулів» чи «колір фону»), назву й код кожного зразка та стан «вибрано». Вибраний зразок позначено не лише кольором, а й формою чи позначкою, а межа кожного зразка помітна на поверхні сторінки. Пояснення з AC-04 і AC-05 зчитувач ввічливо озвучує один раз; дії «скинути кольори» й «поміняти місцями» доступні з клавіатури в порядку Tab
>
> — `spec.md §5, AC-10, verbatim` · full text: [spec.md](../spec.md)

## Checklist

- [ ] `src/features/colors/messages.ts`: `colorMessage(code: 'invalid-hex' | 'same-colors'): string` — два тексти з мікротексту дослівно.
- [ ] `src/features/colors/ColorField.tsx` — контрольований компонент. Пропоновані props (уточнити разом із T9): `legend`, `pickerLabel`, `swatches: readonly Swatch[]`, `applied: HexColor`, `draft: string | null` (`null` → поле показує `applied`), `message: 'invalid-hex' | 'same-colors' | null`, `onSwatch(color)`, `onPickerInput(value)`, `onPickerChange(value)`, `onDraftChange(text)`, `onCommit()`.
- [ ] `<fieldset>` + `<legend>`; 6 `<input type="radio">` з одним `name` (`useId`), `checked` = збіг `matchingSwatch(swatches, applied)`; `onChange` → `onSwatch`. Доступна назва — «<Name> <hex>»; кружок — `<label>` з `style={{ '--swatch': color }}`.
- [ ] `<input type="color">` з `aria-label`: React `onChange` → `onPickerInput`; `change` — `addEventListener` на ref → `onPickerChange`. Значення синхронізується з `applied` через ref (R5) і повертається до `applied` після відхиленого `change`.
- [ ] `<label>` «Hex code» + `<input type="text">` з атрибутами з sad §8; `onChange` → `onDraftChange`; Enter → `onCommit`; `onBlur` → `onCommit`; `useCommitOnOutsidePointer(inputRef, draft !== null, onCommit)` (T7). `aria-describedby` → id слота; `aria-invalid="true"` лише при `message === 'invalid-hex'`.
- [ ] Слот `<p aria-live="polite">` завжди в DOM; текст з `messages.ts`.
- [ ] `src/features/colors/ColorField.module.css` за «Вигляд» (лише токени).
- [ ] `src/features/colors/ColorField.test.tsx`: поле шукати в межах групи — `within(getByRole('group', { name: 'Module color' }))`.

## Edge cases

| Case | Behaviour |
|---|---|
| `applied` не збігається з жодним зразком | жоден radio не `checked`; Tab заходить на перший зразок (нативна поведінка) |
| стрілка на зразок, який батько відхилив (`applied` не змінився) | фокус на новому зразку, `checked` лишається на застосованому |
| `draft` не `null`, `message` `null` (набір триває) | слот порожній, `aria-invalid` немає |
| `message: 'same-colors'` | текст пари в слоті, `aria-invalid` немає |
| Enter у полі | `onCommit` один раз; сторінка не відправляє форму |
| `blur` після Enter | повторний `onCommit` — ідемпотентність забезпечує T9 |
| `style=`-атрибут у розмітці | відсутній: колір зразка лише через CSSOM (CSP, sad §8) |

## Definition of Done

- [ ] `pnpm test src/features/colors/ColorField.test.tsx` проходить: (1) група з легендою, 6 радіо з назвами «Black #000000» …; (2) `checked` за `applied`, жоден — для довільного кольору; (3) клік і стрілка викликають `onSwatch` з кольором зразка; (4) атрибути поля hex-коду з sad §8 і шрифт через `--font-size-md`; (5) Enter, `blur` і `pointerdown` поза полем викликають `onCommit`; набір — лише `onDraftChange`; (6) `invalid-hex` → текст формату + `aria-invalid`, `same-colors` → текст пари без `aria-invalid`; слот завжди присутній з `aria-live="polite"`; (7) подія `change` на виборі кольору → `onPickerChange`, `input` → `onPickerInput`
- [ ] every Hard Rule inlined above still holds
- [ ] lint + vet clean (`pnpm lint`, `pnpm typecheck`)
