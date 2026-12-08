---
id: "T5"
title: "Додати токен `--color-swatch-border` і перевірку контрасту токенів поверхні"
layer: "ui"
deps: []
blocks: ["T3", "T8"]
acs: ["AC-10"]
files_hint: ["src/shared/styles/tokens.css", "src/shared/styles/tokens.test.ts", "src/test/contrast.ts"]
owner: "Fedichkin Denis"
estimate: "S"
context_budget: "M"
status: "done"
step: "COMMIT"
---

<!-- To the executing agent: work from what is inlined here. If a slice is insufficient, ambiguous,
or contradicts the code in front of you, open the named file for the full text and follow that.
Do not invent the missing part. -->

# T5 — Додати токен `--color-swatch-border` і перевірку контрасту токенів поверхні

## Place in the sequence

- **Blocked by:** — · **Blocks:** T3 — зразки (використовує `src/test/contrast.ts`), T8 — `ColorField` (використовує токен) · **Wave:** 1.
- **Lane:** own lane.

## Why (user story)

> **As a** відвідувач
> **I want** обирати кольори дотиком, клавіатурою чи зі зчитувачем екрана й при цьому бачити прев'ю
> **So that** вибір кольору працює на будь-якому пристрої
>
> — `spec.md §4, US-07, verbatim` · full text: [spec.md](../spec.md)

Задача робить межу кожного зразка помітною на будь-якій поверхні сторінки (WCAG 1.4.11) і закріплює це тестом.

## Inlined context

> Межа кожного зразка — новий токен `--color-swatch-border: #8a7565` (≥ 3.77:1 до `--color-bg`, `--color-surface` і `--color-surface-muted`, WCAG 1.4.11).
>
> — `sad.md §8, «Відображення кольору зразка», abridged` · full text: [sad.md](../sad.md)

> | Доступність | 0 порушень рівня serious/critical; межа кожного зразка має контраст ≥ 3:1 до поверхні сторінки (WCAG 1.4.11, axe цього не перевіряє) | автоматична a11y-перевірка (axe) в e2e + юніт-перевірка контрасту зразків і токенів поверхні |
>
> — `spec.md §6, «Доступність», verbatim` · full text: [spec.md](../spec.md)

> **How verify:** … юніт-перевірка контрасту зразків і токенів поверхні (`--color-swatch-border` проти `--color-bg`, `--color-surface`, `--color-surface-muted`)
>
> — `sad.md §10, QG-3, abridged` · full text: [sad.md](../sad.md)

> Поверхні в `tokens.css`: `--color-bg: #fdf8f3`, `--color-surface: #fffdfa`, `--color-surface-muted: #f7ede3`, `--color-border: #ead9c8`. Канон уже описує `--color-swatch-border` у §Colors («додає крок 4»).
>
> — `src/shared/styles/tokens.css:7-11` + `docs/design-system.md §Token source, abridged`

> **Hard rule:** Values only via CSS variables from `src/shared/styles/tokens.css` … no hard-coded colors in components.
>
> — `CLAUDE.md §Styling, abridged` · full text: [CLAUDE.md](../../../../CLAUDE.md)

**Fallback:** insufficient or contradicted by the code → read the named file in full
([spec.md](../spec.md) · [sad.md](../sad.md)) and follow it. Do not guess.

## Data delta

No DB changes.

## API contract

Internal — no API surface.

## Acceptance criteria

### AC-10 — happy path (фрагмент про межу зразка)

> Вибраний зразок позначено не лише кольором, а й формою чи позначкою, а межа кожного зразка помітна на поверхні сторінки.
>
> — `spec.md §5, AC-10, abridged` · full text: [spec.md](../spec.md)

## Checklist

- [ ] `src/shared/styles/tokens.css`: `--color-swatch-border: #8a7565;` у групі `color — surfaces` з коментарем «≥ 3:1 to bg / surface / surface-muted (WCAG 1.4.11)».
- [ ] `src/test/contrast.ts`: `contrastRatio(a: string, b: string): number` за формулою WCAG 2 (відносна яскравість sRGB). Лише для тестів.
- [ ] `src/shared/styles/tokens.test.ts`: читає `tokens.css` через `import css from './tokens.css?raw'`, витягає значення змінних і перевіряє `contrastRatio(swatch-border, X) ≥ 3` для `--color-bg`, `--color-surface`, `--color-surface-muted`; плюс самоперевірка хелпера (`#000` / `#fff` = 21).

## Edge cases

| Case | Behaviour |
|---|---|
| хтось змінить `--color-surface-muted` на темніший | `tokens.test.ts` червоніє з назвою токена й отриманим числом |
| `?raw` недоступний у Vitest | читати файл через `node:fs` у тесті (тест — не код ядра) |

## Definition of Done

- [ ] `pnpm test src/shared/styles/tokens.test.ts` проходить: три пари ≥ 3:1, самоперевірка хелпера = 21:1
- [ ] every Hard Rule inlined above still holds
- [ ] lint + vet clean (`pnpm lint`, `pnpm typecheck`)
