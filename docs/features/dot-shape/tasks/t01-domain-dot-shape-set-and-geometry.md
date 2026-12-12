---
id: "T1"
title: "Розширити `DotShape` до трьох форм, додати `DOT_SHAPES` / `isDotShape` і геометрію крапок у `src/core/render/shapes.ts`"
layer: "domain"
deps: []
blocks: ["T2", "T4"]
acs: ["AC-04", "AC-05"]
files_hint: ["src/core/style/style.ts", "src/core/style/style.test.ts", "src/core/style/index.ts", "src/core/render/shapes.ts", "src/core/render/shapes.test.ts", "src/core/render/render.ts"]
owner: "Fedichkin Denis"
estimate: "S"
context_budget: "M"
status: "done"
step: "COMMIT"
---

<!-- To the executing agent: work from what is inlined here. If a slice is insufficient, ambiguous,
or contradicts the code in front of you, open the named file for the full text and follow that.
Do not invent the missing part. -->

# T1 — Розширити `DotShape` до трьох форм, додати `DOT_SHAPES` / `isDotShape` і геометрію крапок у `src/core/render/shapes.ts`

## Place in the sequence

- **Blocked by:** — · **Blocks:** T2 — шари очей у рендері, T4 — `ShapeThumbnail` і назви форм · **Wave:** 1 — перша зміна ядра, від неї залежать рендер і UI.
- **Lane:** compile-coupled з рендером: розширення `DotShape` ламає `switch` з `assertNever` у `render.ts`, тож задача сама переводить його на `shapes.ts` (правило контрактної задачі). Ділить `src/core/render/*` з T2 і T3 — серіалізовано.

## Why (user story)

> **As a** відвідувач
> **I want** щоб код із будь-якою запропонованою формою крапок сканувався камерою телефона, а кутові очі лишалися впізнаваними
> **So that** мій стилізований код працює без власних перевірок
>
> — `spec.md §4, US-03, verbatim` · full text: [spec.md](../spec.md)

Задача заводить закритий набір форм (межу довіри) і геометрію фігур, яку прибрана форма (AC-05) видаляє з одного місця під контролем компілятора.

## Inlined context

> - `src/core/style`: `DotShape = 'square' | 'rounded' | 'circle'`; `DOT_SHAPES: readonly DotShape[]` у порядку інтерфейсу, перша — стандартна (`'square'`); `isDotShape(value: string): value is DotShape`. `DEFAULT_STYLE.dotShape` лишається `'square'`.
> - `src/core/render/shapes.ts`: геометрія одного темного модуля для кожної `DotShape` (квадрат — наявні горизонтальні смуги) і фігури очей з ADR-0002. Вибір через `switch` з `assertNever`, тож прибрана з `DotShape` форма дає помилку компіляції в кожному місці, яке її малює (AC-05).
>
> — `adr/0001-…md §Decision outcome, «Межі», abridged` · full text: [ADR-0001](../adr/0001-add-dot-shape-feature-and-keep-shape-geometry-in-render.md)

> | Геометрія фігур | Усе в одиницях модуля, у межах своєї клітинки. Квадрат — горизонтальні смуги, як до кроку. Коло — діаметр 1 модуль, центр у центрі клітинки. Заокруглений квадрат — уся клітинка з радіусом кута 0,25 модуля. Неквадратні фігури записано явними дугами, по одній підфігурі на темний модуль в одному `<path>`. Геометрію, з якою зроблено ручні сканування, не можна змінити без повторних сканувань (spec AC-05); будь-яку зміну записують у spec §1 і changelog. |
>
> — `sad.md §8, «Геометрія фігур», verbatim` · full text: [sad.md](../sad.md)

> `StyleSettings` з новою формою створює лише `DotShapeSettings`, тож `renderSvg` отримує тільки відому `DotShape`, а `assertNever` у геометрії лишається недосяжною перевіркою повноти. Форма, що не пройшла сканування (AC-05), прибирається з `DotShape`, `DOT_SHAPES` і `shapes.ts` разом.
>
> — `sad.md §8, «Набір форм і межа довіри», abridged` · full text: [sad.md](../sad.md)

> **Hard rule (abuse case):** Підміна значення форми поза набором (наприклад, через змінений стан сторінки): рендер приймає лише три відомі форми; будь-яке інше значення не потрапляє в розмітку.
>
> — `spec.md §6.1, Abuse cases, abridged` · full text: [spec.md](../spec.md)

> Нині: `export type DotShape = 'square';` (з коментарем «Step 5 will widen this union») поруч із `HexColor` / `isHexColor` у `style.ts`. У `render.ts` функція `run(shape: DotShape | EyePupilShape, x, y, width)` повертає `` `M${x} ${y}h${width}v1h-${width}z` `` у `switch` з `assertNever`, а `renderSvg` склеює темні модулі рядка в смуги й викликає `run`.
>
> — `src/core/style/style.ts:11-12`, `src/core/render/render.ts:14-26, abridged`

**Fallback:** insufficient or contradicted by the code → read the named file in full
([spec.md](../spec.md) · [sad.md](../sad.md) · [adr/](../adr/)) and follow it. Do not guess.

## Data delta

No DB changes.

## API contract

Internal — no API surface.

## Acceptance criteria

### AC-04 — domain invariant

> **Given** відвідувач увів будь-який вміст, що вміщується в QR-код
> **When** він обирає будь-яку форму набору
> **Then** закодований вміст і те, які модулі темні, не змінюються (інваріант «форма крапок не змінює ні вміст, ні те, які модулі темні», глосарій): код із будь-якою формою має ту саму матрицю модулів, що й квадратний, а три кутові очі (рамка 7×7 і зіниця 3×3 модулі) лишаються суцільними квадратами. Інших форм, крім форм набору (квадрат і неквадратні форми, що пройшли AC-05), сторінка не пропонує
>
> — `spec.md §5, AC-04, verbatim` · full text: [spec.md](../spec.md)

### AC-05 — happy path

> **Given** відвідувач увів найдовший вміст, що вміщується в QR-код (504 байти), і обрав форму «заокруглений квадрат» або «коло» з кольорами за замовчуванням (чорне на білому)
> **When** він наводить камеру iOS чи Android на прев'ю на телефоні або на завантажений PNG-файл, відкритий на екрані комп'ютера
> **Then** камера розпізнає вміст символ у символ. Форма, для якої хоча б одна з цих чотирьох комбінацій (камера iOS чи Android × прев'ю на телефоні чи PNG на екрані) не розпізналася, на момент ship на сторінці не пропонується (§1). Сканування дійсні лише для геометрії фігур, з якою їх зроблено (§1: коло на всю клітинку, радіус кута заокругленого квадрата 0,25 модуля); будь-яка зміна геометрії після сканувань вимагає повторити всі чотири комбінації для цієї форми. Форму з провалом можна один раз підкрутити (змінена геометрія записується в §1 і changelog) і просканувати наново; якщо й це не вдалося, форму прибирають і зі сторінки, і з набору форм, які вміє малювати рендер. Якщо пройшла одна неквадратна форма, група перемикачів має два варіанти (квадрат і ця форма); якщо не пройшла жодна, крок не відвантажується й повертається до `specify`
>
> — `spec.md §5, AC-05, verbatim` · full text: [spec.md](../spec.md)

Задача покриває з AC-05 лише частину коду: набір форм і геометрію, які прибираються разом. Самі сканування — ручний прогін перед ship, а в CI їх замінює T9.

## Checklist

- [ ] `DotShape = 'square' | 'rounded' | 'circle'`, `DOT_SHAPES` (порядок `square`, `rounded`, `circle`), `isDotShape(value: string): value is DotShape`; експорт з `index.ts` — `src/core/style/style.ts`, `index.ts`
- [ ] Юніт-тести `isDotShape` і `DOT_SHAPES`: усі форми набору; `''`, `'Square'`, `'diamond'`, ін'єкційний `'circle" onload="'` → `false`; `DOT_SHAPES[0] === DEFAULT_STYLE.dotShape` — `src/core/style/style.test.ts`
- [ ] Новий `shapes.ts`: геометрія темних модулів для кожної `DotShape` (`square` — та сама смуга `M x y h w v1 h-w z`; `circle` і `rounded` — по одній підфігурі з дуг `a` на модуль) через `switch` з `assertNever` — `src/core/render/shapes.ts`
- [ ] `render.ts` бере геометрію крапок із `shapes.ts`; вихід для `square` байт у байт той самий, наявний `render.test.ts` зелений без змін — `src/core/render/render.ts`
- [ ] Юніт-тести геометрії: коло — діаметр 1, центр `(x+0,5, y+0,5)`; заокруглений квадрат — уся клітинка, радіус кута 0,25; жодна точка підфігури не виходить за `[x, x+1] × [y, y+1]`; кількість підфігур = кількість темних модулів — `src/core/render/shapes.test.ts`

## Edge cases

| Case | Behaviour |
|---|---|
| Значення поза набором (`'diamond'`, ін'єкційний рядок) | `isDotShape` → `false`; тип не дає передати його в `renderSvg` |
| Форма прибрана з `DotShape` після провалу сканувань (AC-05) | `tsc` падає в кожному `switch` геометрії й у мапі назв (T4) — прибрати разом з `DOT_SHAPES` |
| Смуга з кількох темних модулів для `circle` / `rounded` | стільки ж окремих підфігур, без злиття (spec §1: «не зливається із сусідніми») |

## Definition of Done

- [ ] юніт-тести `isDotShape`, `DOT_SHAPES` і геометрії `shapes.ts` проходять; наявний `render.test.ts` зелений без змін (квадрат не змінився)
- [ ] `src/core` не імпортує React / DOM / `@/features` (ESLint `no-restricted-imports`)
- [ ] every Hard Rule inlined above still holds
- [ ] `pnpm typecheck`, `pnpm lint`, `pnpm format:check` clean
