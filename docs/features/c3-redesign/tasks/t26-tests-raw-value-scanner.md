---
id: T26
title: "Розширити перевірку прямих значень на розмір, накреслення й інтерліньяж шрифту"
layer: "tests"
deps: ["T23", "T24", "T25"]
blocks: ["T28"]
acs: ["AC-01"]
files_hint: ["src/test/raw-values.ts", "src/shared/styles/raw-values.test.ts", "src/shared/styles/tokens.css", "src/features/download-qr/DownloadActions.module.css", "src/features/readability-warning/ReadabilityWarning.module.css"]
owner: "Fedichkin Denis"
estimate: "S"
context_budget: "M"
status: "done"
step: "COMMIT"
---

# T26 — Розширити перевірку прямих значень на розмір, накреслення й інтерліньяж шрифту

## Place in the sequence

- **Blocked by:** T23 — Привести панель «Colors» до макета: рядок на групу, кружечок «+», компактне поле hex, T24 — Привести панель «Shapes» до макета: рядок на групу, мініатюра з п'яти крапок, без позначки на пілюлі, T25 — Вирівняти оболонку сторінки за макетом: ширина 1080px, відступи шапки, рядок про приватність · **Blocks:** T28 — Оновити канон і повторити порівняння сторінки з макетом

## Why (user story)

> **As a** відвідувач
> **I want** бачити сторінку в каноні C3: шапку-герой, картки, власні шрифти, на телефоні й на десктопі
> **So that** сторінка виглядає завершеною й викликає довіру, щоб нею ділитися
>
> — `spec.md §4, US-01, verbatim` · full text: [spec.md](../spec.md)

Знахідка F4 рев'ю. Після T23–T25, щоб одразу перевірити й нові стилі. Рев'ю: [review-2026-12-30.md](../_review/review-2026-12-30.md).

## Inlined context

> | Токени | кожне значення C3 має рівно одну змінну в `src/shared/styles/tokens.css`; 0 кольорів, шрифтів, відступів і радіусів, заданих у стилях компонентів напряму, а не через змінну |
>
> — `spec.md §6, «Токени», abridged` · full text: [spec.md](../spec.md)

Зараз не ловляться: `font-size`, `font-weight`, `line-height`, `letter-spacing`, `scroll-padding*`, `scroll-margin*` і пряме запасне значення у `var(--x, 12px)`.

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

- [x] Приклади в тесті RED для кожної властивості.
- [x] Сканер; наявні прямі `font-weight` і `line-height` — у токени блоку «App» із поясненням.

## Edge cases

| Case | Behaviour |
|---|---|
| `var(--bar-warning-height, 0px)` | дозволено: нуль не є значенням дизайну |
| `line-height: 1` для іконок | через токен |

## Definition of Done

- [x] `rawValues` ловить усі властивості зі списку, кожна з прикладом у тесті; у стилях компонентів прямих значень немає.
- [x] Ворота «без регресій» (spec §1): жодної поведінкової перевірки v1 не послаблено
- [x] `pnpm typecheck`, `pnpm lint`, `pnpm format:check` чисті
