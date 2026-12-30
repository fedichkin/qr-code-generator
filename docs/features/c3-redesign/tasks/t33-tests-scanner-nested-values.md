---
id: T33
title: "Навчити перевірку прямих значень бачити calc(), вкладені var() і власні змінні модулів"
layer: "tests"
deps: ["T32"]
blocks: ["T34"]
acs: ["AC-01"]
files_hint: ["src/test/raw-values.ts", "src/shared/styles/raw-values.test.ts", "src/shared/ui/ShapeOptions/ShapeOptions.module.css"]
owner: "Fedichkin Denis"
estimate: "S"
context_budget: "M"
status: "done"
step: "COMMIT"
---

# T33 — Навчити перевірку прямих значень бачити calc(), вкладені var() і власні змінні модулів

## Place in the sequence

- **Blocked by:** T32 — Не накладати назву групи кольору на перший зразок при збільшених інтервалах тексту · **Blocks:** T34 — Звести ADR-0002, sad.md, screens.md і design-system.md до коду й прибрати невживаний токен

## Why (user story)

> **As a** відвідувач
> **I want** бачити сторінку в каноні C3: шапку-герой, картки, власні шрифти, на телефоні й на десктопі
> **So that** сторінка виглядає завершеною й викликає довіру, щоб нею ділитися
>
> — `spec.md §4, US-01, verbatim` · full text: [spec.md](../spec.md)

Знахідка G6 рев'ю, раунд 2: [review-2026-12-30-round-2.md](../_review/review-2026-12-30-round-2.md).

## Inlined context

Зараз `rawValues` повертає порожній список для:

- `padding: calc(var(--space-8) + 12px)`;
- `padding: var(--a, var(--b, 12px))`;
- `--gap: 12px`, оголошеного в модулі компонента.

У `ShapeOptions.module.css` є `calc(var(--space-14) - 1px)`: це компенсація товщини межі, її треба дозволити явно.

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

- [x] RED: три приклади в `raw-values.test.ts`.
- [x] Сканер; дозвіл на компенсацію межі 1px з прикладом.

## Edge cases

| Case | Behaviour |
|---|---|
| `calc(2 * var(--space-16))` | дозволено: множник без одиниці |
| `var(--scroll-anchor-room, 0px)` | дозволено: нуль |

## Definition of Done

- [x] Сканер ловить три приклади з контексту, кожен є в тесті; у стилях компонентів прямих значень немає.
- [x] Ворота «без регресій» (spec §1): жодної поведінкової перевірки v1 не послаблено
- [x] `pnpm typecheck`, `pnpm lint`, `pnpm format:check` чисті
