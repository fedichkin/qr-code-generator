---
id: "T18"
title: "Зареєструвати `ColorSettings` і `ColorField` у дизайн-каноні й оновити рядок App shell"
layer: "docs"
deps: ["T11"]
blocks: []
acs: ["AC-09", "AC-10"]
files_hint: ["docs/design-system.md", "docs/features/qr-colors/screens.md"]
owner: "Fedichkin Denis"
estimate: "S"
context_budget: "S"
status: "done"
step: "COMMIT"
---

<!-- To the executing agent: work from what is inlined here. If a slice is insufficient, ambiguous,
or contradicts the code in front of you, open the named file for the full text and follow that.
Do not invent the missing part. -->

# T18 — Зареєструвати `ColorSettings` і `ColorField` у дизайн-каноні й оновити рядок App shell

## Place in the sequence

- **Blocked by:** T11 — компоненти на сторінці (потрібні реальні `file:line`) · **Blocks:** — · **Wave:** 7.
- **Lane:** own lane.

## Why (user story)

> **As a** відвідувач
> **I want** обирати кольори дотиком, клавіатурою чи зі зчитувачем екрана й при цьому бачити прев'ю
> **So that** вибір кольору працює на будь-якому пристрої
>
> — `spec.md §4, US-07, verbatim` · full text: [spec.md](../spec.md)

Задача фіксує нові компоненти й нову оболонку в каноні, щоб кроки 5–6 перевикористали їх, а не винайшли заново.

## Inlined context

> | ColorSettings (`src/features/colors/ColorSettings.tsx`) | … блок «Colors» (`h2`, дві ColorField, «Reset colors» і «Swap colors») отримує `style` і `onStyleChange` від `App` … | pending |
> | ColorField (`src/features/colors/ColorField.tsx`) | … Під час реєстрації `implement` додає в канон §Component inventory обидва рядки з `file:line` і новий токен `--color-swatch-border` (уже описаний у каноні §Colors). | pending |
>
> — `screens.md §New components, abridged` · full text: [screens.md](../screens.md)

> Канон уже оновлено design-стадією: §Platform posture (іменовані області, sticky-прев'ю на `< 48rem`), §Colors (`--color-swatch-border`), §Validation (виняток для поля hex-коду). Рядок «App shell» у §Component inventory досі описує стару розкладку (`App.module.css:15-40`, «`< 48rem`: одна колонка, прев'ю по центру»).
>
> — `docs/design-system.md §Platform posture, §Token source, §Component inventory:46, abridged`

**Fallback:** insufficient or contradicted by the code → read the named file in full
([screens.md](../screens.md) · [docs/design-system.md](../../../design-system.md)) and follow it. Do not guess.

## Data delta

No DB changes.

## API contract

Internal — no API surface.

## Acceptance criteria

### AC-09 — happy path (фрагмент)

> код у прев'ю видно на екрані повністю, не гортаючи сторінку, тож наслідок кожного дотику видно одразу
>
> — `spec.md §5, AC-09, abridged` · full text: [spec.md](../spec.md)

### AC-10 — happy path (фрагмент)

> зразки кожного кольору утворюють одну групу перемикачів (стандартна поведінка групи радіокнопок)
>
> — `spec.md §5, AC-10, abridged` · full text: [spec.md](../spec.md)

## Checklist

- [ ] `docs/design-system.md` §Component inventory: рядки ColorSettings і ColorField (файл:рядок, стани, опис українською в стилі сусідніх рядків); рядок App shell — іменовані області, sticky-квадрат на `< 48rem`, актуальні `file:line`.
- [ ] `docs/features/qr-colors/screens.md` §New components: колонка «Registered in design-system» — `pending` → `yes`.

## Edge cases

| Case | Behaviour |
|---|---|
| рядки `file:line` зсунулися після інших задач | брати з поточного коду на момент задачі |

## Definition of Done

- [ ] `docs/design-system.md` містить рядки ColorSettings і ColorField з дійсними `file:line`; рядок App shell описує нову сітку
- [ ] `screens.md` §New components — обидва `yes`
- [ ] `pnpm format:check` зелений
