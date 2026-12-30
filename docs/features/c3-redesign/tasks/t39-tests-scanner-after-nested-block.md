---
id: T39
title: "Навчити перевірку прямих значень читати оголошення після вкладеного блоку й не чіпати !important та env()"
layer: "tests"
deps: []
blocks: ["T40"]
acs: ["AC-01"]
files_hint: ["src/test/raw-values.ts", "src/shared/styles/raw-values.test.ts"]
owner: "Fedichkin Denis"
estimate: "S"
context_budget: "M"
status: "done"
step: "COMMIT"
---

# T39 — Навчити перевірку прямих значень читати оголошення після вкладеного блоку й не чіпати !important та env()

## Place in the sequence

- **Blocked by:** — · **Blocks:** T40 — Звести ADR-0002, sad.md, screens.md і design-system.md до коду після третього рев'ю

## Why (user story)

> **As a** відвідувач
> **I want** бачити сторінку в каноні C3: шапку-герой, картки, власні шрифти, на телефоні й на десктопі
> **So that** сторінка виглядає завершеною й викликає довіру, щоб нею ділитися
>
> — `spec.md §4, US-01, verbatim` · full text: [spec.md](../spec.md)

Знахідка H6 рев'ю, раунд 3: [review-2026-12-30-round-3.md](../_review/review-2026-12-30-round-3.md).

## Inlined context

- **Пропускає:** `.a { &:hover { color: var(--ink); } padding: 12px; }` і `.a { @media (width > 1px) { gap: 0; } color: #fff; }` — вираз шукає оголошення лише після `{` або `;`, не після `}`. Також `calc(12 * 1px)`.
- **Хибно ловить:** `padding: var(--space-8) !important`, `margin: 0 !important`, `padding: env(safe-area-inset-top)`.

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

- [x] RED: приклади з контексту в `raw-values.test.ts`.
- [x] Код сканера; якщо він знайде щось у стилях, винести в токени.

## Edge cases

| Case | Behaviour |
|---|---|
| `env()` із запасним значенням | запасне значення перевіряється, як у `var()` |

## Definition of Done

- [x] Приклади з контексту є в тесті й дають очікуваний результат; у стилях компонентів прямих значень немає.
- [x] Ворота «без регресій» (spec §1): жодної поведінкової перевірки v1 не послаблено
- [x] `pnpm typecheck`, `pnpm lint`, `pnpm format:check` чисті
