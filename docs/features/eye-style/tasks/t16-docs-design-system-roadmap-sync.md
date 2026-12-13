---
id: "T16"
title: "Документи: реєстрація `ShapeOptions` / `EyeShapeSettings` / `EyeThumbnail` у `docs/design-system.md`, зона кроку 6 у `docs/roadmap.md` (R5), закрити питання `qr-colors/spec.md` §8 (R10)"
layer: "docs"
deps: ["T8"]
blocks: []
acs: []
files_hint: ["docs/design-system.md", "docs/roadmap.md", "docs/features/qr-colors/spec.md", "docs/features/eye-style/screens.md"]
owner: "Fedichkin Denis"
estimate: "S"
context_budget: "S"
status: "done"
step: "COMMIT"
---

<!-- To the executing agent: work from what is inlined here. If a slice is insufficient, ambiguous,
or contradicts the code in front of you, open the named file for the full text and follow that.
Do not invent the missing part. -->

# T16 — Документи: реєстрація `ShapeOptions` / `EyeShapeSettings` / `EyeThumbnail` у `docs/design-system.md`, зона кроку 6 у `docs/roadmap.md` (R5), закрити питання `qr-colors/spec.md` §8 (R10)

## Place in the sequence

- **Blocked by:** T8 — Підключити `EyeShapeSettings` в області `settings` `App` під `DotShapeSettings` · **Blocks:** — · **Wave:** 4 — Четверта хвиля: після сторінки T8 (рядки інвентаря посилаються на реальні файли й рядки).
- **Lane:** own lane (лише документи).

## Why (user story)

> **As a** відвідувач
> **I want** окремо обрати форму рамки (квадрат, заокруглений квадрат або коло) і форму зіниці (квадрат, заокруглений квадрат або коло) кутових очей
> **So that** код має потрібний мені вигляд, і я одразу бачу це в прев'ю
>
> — `spec.md §4, US-01, verbatim` · full text: [spec.md](../spec.md)

Задача тримає канон дизайну й роадмап у відповідності зі збудованим.

## Inlined context

> R5. Зона кроку 6 у `docs/roadmap.md` §Execution path (`src/features/eye-style/` + `src/core/eyes/`) не збігається з фактичною — *Mitigation:* Оновити рядок хвилі 3 на `src/features/eye-shape/` + `src/shared/ui/ShapeOptions` + `src/core/{style,render,colors}` + `src/features/{colors,dot-shape}` — due before `sdd:tasks eye-style`
>
> — `sad.md §11, R5, verbatim (table cells joined)` · full text: [sad.md](../sad.md)

> R10. Spec кроку 4 лишає відкритим, що «скинути кольори» робить із зіницею (spec §8 питання 2) — *Mitigation:* Відкрите питання в `qr-colors/spec.md` §8 позначається закритим із посиланням на spec цього кроку; поведінку реалізує ADR-0002 — due before `sdd:ship eye-style`
>
> — `sad.md §11, R10, verbatim (table cells joined)` · full text: [sad.md](../sad.md)

> ColorSettings і ColorField не нові: вони розширюються третьою групою «Pupil color», варіантом `follow` («Same as module color») і текстом `pupil-background`. `implement` оновлює їхні рядки в `docs/design-system.md` §Component inventory, як і рядок DotShapeSettings (тепер рендерить ShapeOptions), а ShapeThumbnail лишається у фічі `dot-shape`.
>
> — `screens.md §New components, verbatim` · full text: [screens.md](../screens.md)

**Fallback:** insufficient or contradicted by the code → read the named file in full
([spec.md](../spec.md) · [sad.md](../sad.md) · [screens.md](../screens.md) · [adr/](../adr/)) and follow it. Do not guess.

## Data delta

No DB changes.

## API contract

Internal — no API surface.

## Acceptance criteria

Задача документаційна й не задовольняє жодного AC напряму; її перевірка — DoD нижче.

> **Покриття AC автотестами** — baseline: 0%, target: 100% AC із §5 мають щонайменше один автоматичний тест на момент `review`.
>
> — `spec.md §7, KPI «Покриття AC автотестами», abridged` · full text: [spec.md](../spec.md)

## Checklist

- [ ] Рядки інвентаря компонентів — `docs/design-system.md`
- [ ] Колонка «Registered» — `docs/features/eye-style/screens.md`
- [ ] Рядок хвилі 3 (зона кроку 6) — `docs/roadmap.md`
- [ ] Позначити питання §8 закритим з посиланням — `docs/features/qr-colors/spec.md`

## Edge cases

| Case | Behaviour |
|---|---|
| Форма прибрана після сканувань | інвентар описує лише набір, що лишився |

## Definition of Done

- [ ] `docs/design-system.md` §Component inventory має рядки ShapeOptions, EyeShapeSettings, EyeThumbnail і оновлені ColorSettings, ColorField, DotShapeSettings, ShapeThumbnail; `screens.md` «New components» — `registered`; рядок хвилі 3 у `docs/roadmap.md` показує фактичну зону; питання §8 у `qr-colors/spec.md` закрите посиланням на `eye-style/spec.md`.
- [ ] every Hard Rule inlined above still holds (чисте ядро без React/DOM, фіча не імпортує фічу, лише токени, без `style=`)
- [ ] `pnpm typecheck`, `pnpm lint`, `pnpm format:check`, `pnpm test` clean
