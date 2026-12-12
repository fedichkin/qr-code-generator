---
id: "T4"
title: "Додати `ShapeThumbnail` (inline-SVG фігури кольором токена) і мапу назв `SHAPE_LABELS` у `src/features/dot-shape`"
layer: "ui"
deps: ["T1"]
blocks: ["T5"]
acs: ["AC-07"]
files_hint: ["src/features/dot-shape/ShapeThumbnail.tsx", "src/features/dot-shape/ShapeThumbnail.module.css", "src/features/dot-shape/ShapeThumbnail.test.tsx", "src/features/dot-shape/labels.ts"]
owner: "Fedichkin Denis"
estimate: "S"
context_budget: "S"
status: "done"
step: "COMMIT"
---

<!-- To the executing agent: work from what is inlined here. If a slice is insufficient, ambiguous,
or contradicts the code in front of you, open the named file for the full text and follow that.
Do not invent the missing part. -->

# T4 — Додати `ShapeThumbnail` і мапу назв `SHAPE_LABELS` у `src/features/dot-shape`

## Place in the sequence

- **Blocked by:** T1 — `DotShape` з трьома формами · **Blocks:** T5 — `DotShapeSettings` · **Wave:** 2 — паралельно з T2 (інші файли).
- **Lane:** own lane.

## Why (user story)

> **As a** відвідувач
> **I want** обирати форму крапок дотиком, клавіатурою чи зі зчитувачем екрана й при цьому бачити прев'ю
> **So that** вибір форми працює на будь-якому пристрої
>
> — `spec.md §4, US-04, verbatim` · full text: [spec.md](../spec.md)

Задача дає мініатюру й видиму назву кожної форми, з яких T5 складає варіант групи.

## Inlined context

> ShapeThumbnail (`src/features/dot-shape/ShapeThumbnail.tsx`) — Мініатюра — статичний inline-SVG `viewBox="0 0 1 1"` з тією самою геометрією, що в `src/core/render/shapes.ts`, `fill: currentColor` з токена `--color-text`, `aria-hidden`; не залежить від кольорів відвідувача (AC-07, `sad.md` §8 «Мініатюри форм»).
>
> — `screens.md §New components, ShapeThumbnail, abridged` · full text: [screens.md](../screens.md)

> - Мініатюра — `--space-6` × `--space-6` (32 px; радіус кута «Rounded» ≈ 8 px, тож три фігури легко розрізнити), колір `--color-text` (≈ 12:1 до `--color-surface`). Кольори відвідувача мініатюра не використовує (AC-07).
> - Без `style=`-атрибутів (CSP, ADR-0008 кроку 2).
>
> — `screens.md §SCR-01, «Вигляд» і «Поведінка й доступність», abridged` · full text: [screens.md](../screens.md)

> | Назва варіанта `square` | «Square» · `rounded` | «Rounded» · `circle` | «Circle» |
> Назви задає одна мапа `DotShape → label` у фічі (напр. `SHAPE_LABELS` у `src/features/dot-shape/labels.ts`), щоб прибирання форми (AC-05) компілятор показав і тут.
>
> — `screens.md §SCR-01, «Мікротекст», abridged` · full text: [screens.md](../screens.md)

> **Hard rule:** Стилі — CSS Modules + змінні з `src/shared/styles/tokens.css`. Фіча не імпортує іншу фічу.
>
> — `sad.md §2, Conventions, abridged` · full text: [sad.md](../sad.md)

**Fallback:** insufficient or contradicted by the code → read the named file in full
([screens.md](../screens.md) · [sad.md](../sad.md)) and follow it. Do not guess.

## Data delta

No DB changes.

## API contract

Internal — no API surface.

## Acceptance criteria

### AC-07 — happy path

> **Given** відвідувач користується лише клавіатурою або зчитувачем екрана
> **When** він переходить до форм крапок клавішею Tab і обирає форму
> **Then** форми набору утворюють одну групу перемикачів (стандартна поведінка групи радіокнопок): Tab заходить у групу на вибрану форму, стрілки переходять на сусідню форму й одразу її обирають, тож прев'ю оновлюється з кожним кроком, а пробіл обирає форму у фокусі. Зчитувач називає групу («форма крапок»), назву кожної форми й стан «вибрано». Кожну форму показано мініатюрою її фігури з видимим підписом назви, тож форму не сплутати зі зразком кольору; вибрану форму позначено не лише кольором, а мініатюри й межа кожного варіанта помітні на поверхні сторінки. Мініатюри й межі малюються кольорами інтерфейсу з дизайн-токенів, а не кольорами, які обрав відвідувач, тож вони не змінюються зі зміною кольорів
>
> — `spec.md §5, AC-07, verbatim` · full text: [spec.md](../spec.md)

## Checklist

- [ ] `SHAPE_LABELS: Record<DotShape, string>` = `{ square: 'Square', rounded: 'Rounded', circle: 'Circle' }` — `src/features/dot-shape/labels.ts`
- [ ] `ShapeThumbnail({ shape })`: `<svg viewBox="0 0 1 1" aria-hidden="true">` з фігурою (квадрат на всю клітинку / радіус 0,25 / коло діаметром 1) через `switch` з `assertNever`; клас CSS Module з `fill: currentColor`, `color: var(--color-text)`, розмір `--space-6` — `ShapeThumbnail.tsx`, `.module.css`
- [ ] Тести: для кожної форми — `aria-hidden`, `viewBox`, правильний елемент фігури (напр. `circle r=0.5`, `rect rx=0.25`), жодного атрибута `style` і `fill` з кольором відвідувача — `ShapeThumbnail.test.tsx`

## Edge cases

| Case | Behaviour |
|---|---|
| Відвідувач змінив кольори | мініатюра не змінюється (колір лише з токена) |
| Форму прибрано з `DotShape` (AC-05) | `tsc` падає в `SHAPE_LABELS` і в `switch` мініатюри |

## Definition of Done

- [ ] `ShapeThumbnail.test.tsx` зелений для всіх форм `DOT_SHAPES`
- [ ] жодних хардкод-кольорів у CSS (лише токени)
- [ ] `pnpm typecheck`, `pnpm lint`, `pnpm format:check` clean
