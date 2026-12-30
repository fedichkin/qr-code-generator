---
id: T3
title: "Перенести токени C3 у `tokens.css` і додати тест відповідності та сканер прямих значень"
layer: "ui"
deps: ["T1"]
blocks: ["T4", "T5", "T6", "T7", "T8", "T11", "T12", "T14"]
acs: ["AC-01"]
files_hint: ["src/shared/styles/tokens.css", "src/shared/styles/tokens.test.ts", "src/shared/styles/raw-values.test.ts", "src/shared/styles/global.css", "src/**/*.module.css", "docs/design-system.md"]
owner: "Fedichkin Denis"
estimate: "M"
context_budget: "M"
status: "done"
step: "COMMIT"
---

# T3 — Перенести токени C3 у `tokens.css` і додати тест відповідності та сканер прямих значень

## Place in the sequence

- **Blocked by:** T1 — Зняти еталонні SVG і PNG зі збірки v1 і додати e2e порівняння з ними · **Blocks:** T4 — Підключити Onest і Unbounded із власної збірки з preload латиниці, T5 — Створити примітиви C3 `Button` та `Icon` у `src/shared/ui`, T6 — Перевести `ShapeOptions`, `DotShapeSettings` і `EyeShapeSettings` на пілюлі C3 і нові рівні заголовків, T7 — Надати `ColorSettings` вигляд SwatchPicker C3 і віддати дані підсумку «Colors», T8 — Побудувати шапку-герой із карткою поля MainInput, T11 — Перевести `QrPreview` на вигляд C3 і додати `variant="thumbnail"`, T12 — Надати `ReadabilityWarning` вигляд WarningPanel і додати `WarningSummary`, T14 — Створити фічу `preview-bar` як оболонку зі слотами · **Wave:** 2. Фундамент вигляду: чекає лише на еталони T1.
- **Lane:** own lane (перетини файлів з іншими задачами вже впорядковано через `deps`).

## Why (user story)

> **As a** відвідувач
> **I want** бачити сторінку в каноні C3: шапку-герой, картки, власні шрифти, на телефоні й на десктопі
> **So that** сторінка виглядає завершеною й викликає довіру, щоб нею ділитися
>
> — `spec.md §4, US-01, verbatim` · full text: [spec.md](../spec.md)

З'являється єдине джерело кольорів, відступів, радіусів і шрифтів, на якому стоять усі компоненти C3.

## Inlined context

> - **Склад `tokens.css`.** Блок C3 — кожен токен `tokens.json` рівно однією змінною з назвою C3 і тим самим значенням (посилання, як `--accent: var(--ink)`, лишаються посиланнями). Палітра `qr-*` у `tokens.css` не потрапляє: це дані ядра (`src/core/colors`), а не тема інтерфейсу; її значення вже збігаються зі зразками v1 (spec §3), і це перевіряє окремий тест. Окремий блок «app» містить власні токени застосунку, яких немає в C3 (наприклад, межа зразка ≥ 3:1, приглушення демо-коду, висота смужки прев'ю), кожен із коментарем «чому не з C3». Токени v1 видаляються, а стилі всіх фіч переходять на нові назви в кроці 8.
>
> — `adr/0004-adopt-c3-token-names-verbatim-with-parity-and-raw-value-tests.md §Decision outcome, «Склад tokens.css», verbatim` · full text: [0004-adopt-c3-token-names-verbatim-with-parity-and-raw-value-tests.md](../adr/0004-adopt-c3-token-names-verbatim-with-parity-and-raw-value-tests.md)

> - **Відхилення від значень C3.** Значення, яке свідомо відрізняється від `tokens.json` (зокрема `--hero-sub` для контрасту ≥ 4.5:1 на `--hero`), записується в `docs/design-system.md` §Token source як відхилення, а тест відповідності читає список відхилень із одного масиву в тесті з посиланням на цей розділ.
>
> — `adr/0004-adopt-c3-token-names-verbatim-with-parity-and-raw-value-tests.md §Decision outcome, «Відхилення від значень C3», verbatim` · full text: [0004-adopt-c3-token-names-verbatim-with-parity-and-raw-value-tests.md](../adr/0004-adopt-c3-token-names-verbatim-with-parity-and-raw-value-tests.md)

> - **Тест відповідності** (`src/shared/styles/tokens.test.ts`): читає `tokens.json` C3 і `tokens.css` як текст і вимагає, щоб кожен токен C3 (крім `qr-*`) мав рівно одне оголошення з тим самим значенням або значенням зі списку відхилень. Перевірки контрасту переносяться на пари C3 (текст ≥ 4.5:1 на своєму фоні, межі зразка й мініатюр ≥ 3:1, обвідка фокуса ≥ 3:1 і на `--hero`, і на `--surface`).
>
> — `adr/0004-adopt-c3-token-names-verbatim-with-parity-and-raw-value-tests.md §Decision outcome, «Тест відповідності», verbatim` · full text: [0004-adopt-c3-token-names-verbatim-with-parity-and-raw-value-tests.md](../adr/0004-adopt-c3-token-names-verbatim-with-parity-and-raw-value-tests.md)

> - **Сканер прямих значень** (`src/shared/styles/raw-values.test.ts`): обходить `src/**/*.module.css` і `global.css` і падає на кольорах (`#…`, `rgb()`, `hsl()`, іменовані кольори) у будь-якій властивості, на `font-family` не через `var()`, а також на довжинах у `margin`, `padding`, `gap`, `inset`, `top`/`right`/`bottom`/`left` і `border-radius` не через `var()` чи `calc()` з `var()`. Дозволені `0`, `auto`, відсотки, `currentColor`, `transparent`, `inherit`. Ширини рамок і брейкпоінт `48rem` не є відступами чи радіусами, тож лишаються літералами (брейкпоінт — так вимагає `docs/design-system.md`).
>
> — `adr/0004-adopt-c3-token-names-verbatim-with-parity-and-raw-value-tests.md §Decision outcome, «Сканер прямих значень», verbatim` · full text: [0004-adopt-c3-token-names-verbatim-with-parity-and-raw-value-tests.md](../adr/0004-adopt-c3-token-names-verbatim-with-parity-and-raw-value-tests.md)

> **Hard rule:**
>
> Обвідка фокуса — 2px з відступом 2px: `--ink` на світлих поверхнях, `--on-ink` на `--hero` (`--ink` на `--hero` дає лише 2,88:1, `--on-ink` — 5,34:1); обидві пари ≥ 3:1 перевіряє `tokens.test.ts`.
>
> — `sad.md §8, «Доступність», abridged` · full text: [sad.md](../sad.md)

**Стан коду на момент розбиття (`9e6d196`):**

- **Назви v1 і C3 збігаються, а значення різні:** `--space-2` у v1 — 8px, у C3 — 2px; те саме з `--space-4`, `--space-6`, `--space-8`, `--radius-sm`, `--radius-md`, `--radius-lg`. Просто додати блок C3 не можна: зламаються відступи всіх фіч.
- `ColorField` записує колір зразка у власну змінну `--swatch` (перевіряє `src/features/colors/ColorField.test.tsx:80, 328`), а в C3 `--swatch` — розмір 34px. Розмір бери через псевдонім `--swatch-size: var(--swatch)`, оголошений у `:root`.
- Виміряно: `--hero-sub` `#fde3d6` дає 4,36:1 на `--hero`; `#ffe9df` дає 4,57:1.

**Fallback:** якщо зрізу бракує або він суперечить коду, відкрий названий файл повністю ([spec.md](../spec.md) · [sad.md](../sad.md) · [screens.md](../screens.md) · [adr/](../adr/)) і дій за ним. Не вигадуй.

## Data delta

No DB changes.

## API contract

Internal — no API surface.

## Acceptance criteria

### AC-01 — happy path

> **Given** відвідувач відкрив сторінку на планшеті чи десктопі (двоколонкова розкладка)
> **When** сторінка завантажилася
> **Then** зверху — теракотова шапка-герой із заголовком «Make a QR code», підзаголовком «Paste a link or fill in a form, pick a look, download. Free, private, no sign-up.» і карткою поля вмісту. Під шапкою дві колонки: ліворуч картка прев'ю (прев'ю, місце попередження про читабельність, дії завантаження SVG і PNG), праворуч секція «Pick a look» з акордеонами «Colors» (відкритий) і «Shapes» і рядок «Runs in your browser. Nothing is uploaded.». Текст набрано шрифтом Onest, заголовки — Unbounded, кольори інтерфейсу — з канону C3. Перемикача мови, ряду типів вмісту, лічильника місця, плиток пресетів, акордеонів «Logo» і «Frame», блоку «Size for print», дій «Copy image» і «Share» немає ні на екрані, ні для зчитувача екрана. Смужки прев'ю на такому екрані немає
>
> — `spec.md §5, AC-01, verbatim` · full text: [spec.md](../spec.md)

## Checklist

- [x] Механічно перейменувати змінні v1 на `--v1-*` у `tokens.css`, `global.css` і всіх `*.module.css` — перехідний блок, який видаляє T20. Саме перейменування вигляду не змінює.
- [x] Додати блок C3 (кожен токен `tokens.json`, крім `qr-*`) і блок «app»: `--hero-sub` ≥ 4,5:1, `--opacity-dimmed`, `--swatch-size`, `--line-height-tight` (його читає `e2e/dot-shape-a11y.spec.ts:155`), стилі тексту `--text-<назва>` як значення `font` для кожного рядка типографіки C3 (префікс потрібен, бо `--label` уже колір) — кожен із коментарем «чому не з C3».
- [x] Переписати `tokens.test.ts`: відповідність `tokens.json`, масив відхилень, пари контрасту C3 з тими самими порогами, збіг `qr-*` із `src/core/colors`.
- [x] Додати `raw-values.test.ts` з прикладами, що мають падати. Чинні порушення прибрати одразу.
- [x] Обвідка фокуса й `overflow-anchor: none` у `global.css`; відхилення записати в `docs/design-system.md` §Token source.

## Edge cases

| Case | Behaviour |
|---|---|
| Токен є в `tokens.json`, але не в `tokens.css` | тест відповідності називає пропущений токен |
| Токен оголошено двічі | тест падає |
| У `*.module.css` з'явився `#fff`, `12px` у `padding` чи `font-family: Arial` | сканер падає з файлом і рядком |
| `48rem` у media-запиті, `1px` у `border` | дозволено |

## Definition of Done

- [x] `tokens.test.ts` і `raw-values.test.ts` зелені, і кожен падає на своєму прикладі порушення
- [x] Пари тексту ≥ 4,5:1, зокрема `--hero-sub` на `--hero`; `--border-dashed` на `--surface` ≥ 3:1; обвідка фокуса ≥ 3:1 на `--hero` і `--surface`
- [x] `pnpm test:e2e` зелений без змін e2e
- [x] Кожен Hard rule вище й далі виконується
- [x] `pnpm typecheck`, `pnpm lint`, `pnpm format:check` чисті
