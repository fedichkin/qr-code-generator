---
id: T32
title: "Не накладати назву групи кольору на перший зразок при збільшених інтервалах тексту"
layer: "ui"
deps: []
blocks: ["T33", "T34"]
acs: ["AC-01"]
files_hint: ["src/features/colors/ColorField.module.css", "src/shared/ui/ShapeOptions/ShapeOptions.module.css", "e2e/colors-panel.spec.ts"]
owner: "Fedichkin Denis"
estimate: "S"
context_budget: "M"
status: "done"
step: "COMMIT"
---

# T32 — Не накладати назву групи кольору на перший зразок при збільшених інтервалах тексту

## Place in the sequence

- **Blocked by:** — · **Blocks:** T33 — Навчити перевірку прямих значень бачити calc(), вкладені var() і власні змінні модулів, T34 — Звести ADR-0002, sad.md, screens.md і design-system.md до коду й прибрати невживаний токен

## Why (user story)

> **As a** відвідувач
> **I want** бачити сторінку в каноні C3: шапку-герой, картки, власні шрифти, на телефоні й на десктопі
> **So that** сторінка виглядає завершеною й викликає довіру, щоб нею ділитися
>
> — `spec.md §4, US-01, verbatim` · full text: [spec.md](../spec.md)

Знахідка G5 рев'ю, раунд 2: [review-2026-12-30-round-2.md](../_review/review-2026-12-30-round-2.md).

## Inlined context

1280px, `letter-spacing: .12em`, `word-spacing: .16em`: правий край «Background color» — 633px, перший зразок починається на 617px. Назва стоїть абсолютно, з `white-space: nowrap`, у колонці 132px.

- **Напрям:** назва переноситься в межах своєї колонки й центрується по висоті `--control`. У групах «Shapes» накладання немає, але спосіб розкладки той самий, тож правило варто тримати однаковим.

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

- [x] RED: e2e зі збільшеними інтервалами на трьох ширинах.
- [x] Стилі.

## Edge cases

| Case | Behaviour |
|---|---|
| назва у два рядки | висота групи не змінюється |

## Definition of Done

- [x] На 1024, 1100 і 1280px з інтервалами WCAG 1.4.12 жодна назва групи не заходить на зразки; без них вигляд не змінюється.
- [x] Ворота «без регресій» (spec §1): жодної поведінкової перевірки v1 не послаблено
- [x] `pnpm typecheck`, `pnpm lint`, `pnpm format:check` чисті
