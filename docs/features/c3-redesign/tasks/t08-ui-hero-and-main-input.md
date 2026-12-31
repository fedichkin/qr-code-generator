---
id: T8
title: "Побудувати шапку-герой із карткою поля MainInput"
layer: "ui"
deps: ["T2", "T3"]
blocks: ["T15"]
acs: ["AC-01"]
files_hint: ["src/app/App.tsx", "src/app/App.module.css", "src/app/App.test.tsx", "src/features/content-input/", "e2e/csp.spec.ts", "e2e/smoke.spec.ts"]
owner: "Fedichkin Denis"
estimate: "M"
context_budget: "M"
status: "done"
step: "COMMIT"
---

# T8 — Побудувати шапку-герой із карткою поля MainInput

## Place in the sequence

- **Blocked by:** T2 — Додати в тести v1 крок «відкрити акордеон» і стійкі до вигляду пошуки кнопок, T3 — Перенести токени C3 у `tokens.css` і додати тест відповідності та сканер прямих значень · **Blocks:** T15 — Перебудувати оболонку `App`: картка прев'ю, дві колонки, «Pick a look», рядок про приватність · **Wave:** 3. Перша зміна `App`; далі тим самим файлом ідуть T15, T16 і T17.
- **Lane:** own lane (перетини файлів з іншими задачами вже впорядковано через `deps`).

## Why (user story)

> **As a** відвідувач
> **I want** бачити сторінку в каноні C3: шапку-герой, картки, власні шрифти, на телефоні й на десктопі
> **So that** сторінка виглядає завершеною й викликає довіру, щоб нею ділитися
>
> — `spec.md §4, US-01, verbatim` · full text: [spec.md](../spec.md)

Відвідувач одразу бачить теракотову шапку з дією й полем вмісту.

## Inlined context

> Заголовок «Make a QR code», підзаголовок «Paste a link or fill in a form, pick a look, download. Free, private, no sign-up.», заголовок секції стилю «Pick a look», рядок про приватність «Runs in your browser. Nothing is uploaded.».
>
> — `spec.md §1, «Тексти C3 дослівно», abridged` · full text: [spec.md](../spec.md)

> - **Шапка** — суцільна `--hero` на всю ширину, вміст у межах `--content-max`. `h1` — `display`: 28px на
> телефоні, 40px на десктопі, `--on-ink`. Підзаголовок — `lead` 17px, `--hero-sub` зі значенням ≥ 4,5:1.
>
> — `screens.md §SCR-01 «Вигляд», Шапка, verbatim` · full text: [screens.md](../screens.md)

> - **MainInput** — картка `--surface`, `--radius-card`, `--shadow-card`. Підпис «Text or link» — `label`,
> колір `--label`. Поле — `input-lg` 18px без власної рамки, фіксована висота: 4 рядки на обох
> розкладках (на десктопі у v1 було 6, але в C3 поле йде на всю ширину контенту). У фокусі вся картка отримує
> `--shadow-card-focus`. Кнопки очищення й лічильника немає.
>
> — `screens.md §SCR-01 «Вигляд», MainInput, verbatim` · full text: [screens.md](../screens.md)

> - **Пояснення поля вмісту** — під карткою, на шапці: 15px/700, `--hero-alert` (4,68:1 на `--hero`), без
> власного фону. Місце на два рядки зарезервоване завжди.
>
> — `screens.md §SCR-01 «Вигляд», Пояснення поля вмісту, verbatim` · full text: [screens.md](../screens.md)

> **Hard rule:**
>
> | Стилі й токени | Значення вигляду — лише через змінні `src/shared/styles/tokens.css` з назвами C3; власні токени застосунку — в окремому блоці з причиною; відхилення від значень C3 (зокрема `--hero-sub` для ≥ 4.5:1) — у `docs/design-system.md`. Прямі кольори, шрифти, відступи й радіуси в `*.module.css` валять `raw-values.test.ts`. Змінні, які пише JS (висоти), мають префікс фічі й задаються лише через CSSOM | ADR-0004; CLAUDE.md §Styling |
>
> — `sad.md §8, «Стилі й токени», verbatim` · full text: [sad.md](../sad.md)

**Стани екрана SCR-01, які будує чи перевіряє задача:**

| State | Trigger / condition | Components (from the inventory) | Source-ref |
|---|---|---|---|
| default · phone | `< 48rem`: відкриття, перезавантаження чи нове відкриття, зокрема іншою людиною. Поле порожнє, прев'ю — демо-код зі стрічкою «Example», PNG і SVG недоступні з причиною «Type some text first to download your code.», стиль за замовчуванням, «Colors» відкрито, «Shapes» згорнуто. Смужки прев'ю немає, поки квадрат хоч частково на екрані або ще нижче екрана. Слотів майбутніх кроків немає. AC-02, AC-03, AC-12, AC-14; Flow 3 (`else` телефон), Flow 9 (`alt`) | Hero shell, MainInput, QRPreview, DownloadActions, Accordion, SwatchPicker, Button, Icon | W1 |
| error · too-long, stale | Вміст не вміщується, а до того був актуальний код: у прев'ю застарілий код зі стрічкою «Outdated», під карткою поля пояснення «Text is too long…», PNG і SVG недоступні з причиною «Shorten the text to download your code.». AC-11; Flow 6 | MainInput, QRPreview, DownloadActions | W3 |

— `screens.md §SCR-01, states default · phone, error · too-long, stale, verbatim` · full text: [screens.md](../screens.md)

**Стан коду на момент розбиття (`9e6d196`):**

- Назва `h1` змінюється як вид 3 (AC-01, spec §1): `src/app/App.test.tsx:38`, `e2e/csp.spec.ts:30, 86` і `e2e/smoke.spec.ts:8` — останнього в переліку spec немає, додай його в опис PR.
- `<title>` сторінки spec не змінює: лишити «QR Code Generator».

**Fallback:** якщо зрізу бракує або він суперечить коду, відкрий названий файл повністю ([spec.md](../spec.md) · [sad.md](../sad.md) · [screens.md](../screens.md) · [adr/](../adr/)) і дій за ним. Не вигадуй.

## Data delta

No DB changes.

## API contract

Internal — no API surface.

## Acceptance criteria

Межа задачі: Тут шапка, тексти й картка поля; дві колонки й решту сторінки закривають T15 і T16.

### AC-01 — happy path

> **Given** відвідувач відкрив сторінку на планшеті чи десктопі (двоколонкова розкладка)
> **When** сторінка завантажилася
> **Then** зверху — теракотова шапка-герой із заголовком «Make a QR code», підзаголовком «Paste a link or fill in a form, pick a look, download. Free, private, no sign-up.» і карткою поля вмісту. Під шапкою дві колонки: ліворуч картка прев'ю (прев'ю, місце попередження про читабельність, дії завантаження SVG і PNG), праворуч секція «Pick a look» з акордеонами «Colors» (відкритий) і «Shapes» і рядок «Runs in your browser. Nothing is uploaded.». Текст набрано шрифтом Onest, заголовки — Unbounded, кольори інтерфейсу — з канону C3. Перемикача мови, ряду типів вмісту, лічильника місця, плиток пресетів, акордеонів «Logo» і «Frame», блоку «Size for print», дій «Copy image» і «Share» немає ні на екрані, ні для зчитувача екрана. Смужки прев'ю на такому екрані немає
>
> — `spec.md §5, AC-01, verbatim` · full text: [spec.md](../spec.md)

## Checklist

- [x] Окремий коміт тестів із новою назвою `h1`.
- [x] Шапка `--hero` на всю ширину, вміст у межах `--content-max`, `h1`, підзаголовок, обвідка фокуса `--on-ink`.
- [x] `ContentInput`: картка, видимий підпис, 4 рядки фіксованої висоти, гало `--shadow-card-focus`, пояснення `--hero-alert` під карткою із зарезервованим місцем.
- [x] Прибрати `--v1-*` з `ContentInput.module.css`.

## Edge cases

| Case | Behaviour |
|---|---|
| Задовгий вміст | пояснення з'являється без зсуву, `aria-live` і `aria-invalid` як у v1 |
| Багато рядків тексту | поле не росте, скрол усередині |
| Вузький екран | `h1` 28px, підзаголовок переноситься |

## Definition of Done

- [x] `ContentInput.test.tsx` зелений без змін
- [x] `App.test.tsx`: `h1` і підзаголовок дослівно зі spec
- [x] Axe без serious/critical, CLS-перевірки `e2e/a11y-layout.spec.ts` зелені
- [x] Кожен Hard rule вище й далі виконується
- [x] `pnpm typecheck`, `pnpm lint`, `pnpm format:check` чисті
