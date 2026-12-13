---
id: "T1"
title: "Розширити `EyeFrameShape` / `EyePupilShape` до трьох форм, додати `EYE_FRAME_SHAPES` / `EYE_PUPIL_SHAPES` / гарди й геометрію рамок і зіниць у `src/core/render/shapes.ts`"
layer: "domain"
deps: []
blocks: ["T2", "T7"]
acs: ["AC-02", "AC-10"]
files_hint: ["src/core/style/style.ts", "src/core/style/style.test.ts", "src/core/style/index.ts", "src/core/render/shapes.ts", "src/core/render/shapes.test.ts"]
owner: "Fedichkin Denis"
estimate: "M"
context_budget: "M"
status: "done"
step: "COMMIT"
---

<!-- To the executing agent: work from what is inlined here. If a slice is insufficient, ambiguous,
or contradicts the code in front of you, open the named file for the full text and follow that.
Do not invent the missing part. -->

# T1 — Розширити `EyeFrameShape` / `EyePupilShape` до трьох форм, додати `EYE_FRAME_SHAPES` / `EYE_PUPIL_SHAPES` / гарди й геометрію рамок і зіниць у `src/core/render/shapes.ts`

## Place in the sequence

- **Blocked by:** — · **Blocks:** T2 — Рендер: `shape-rendering="geometricPrecision"` лише на `<path>` неквадратних рамок і зіниць, юніт-матриця 9 поєднань, T7 — Нова фіча `src/features/eye-shape`: `EyeShapeSettings` («Corner eyes», дві групи `ShapeOptions`), `EyeThumbnail`, `labels.ts` · **Wave:** 1 — Перша хвиля: чисте ядро без залежностей. Зміна union-типу й гілки `switch` в `shapes.ts` — одна компіляційна одиниця (`assertNever` інакше червоний), тож вони в одній задачі (contract-task rule).
- **Lane:** `src/core/render/shapes.ts` — лише ця задача; T2 продовжує `src/core/render` після неї (залежність, не спільний файл).

## Why (user story)

> **As a** відвідувач
> **I want** окремо обрати форму рамки (квадрат, заокруглений квадрат або коло) і форму зіниці (квадрат, заокруглений квадрат або коло) кутових очей
> **So that** код має потрібний мені вигляд, і я одразу бачу це в прев'ю
>
> — `spec.md §4, US-01, verbatim` · full text: [spec.md](../spec.md)

> **As a** відвідувач
> **I want** щоб код із будь-яким запропонованим поєднанням форм очей сканувався камерою телефона
> **So that** мій стилізований код працює без власних перевірок
>
> — `spec.md §4, US-05, verbatim` · full text: [spec.md](../spec.md)

Задача дає ядру набір форм очей і їхню геометрію — одне джерело для сторінки й рендера.

## Inlined context

> **`src/core/style`** — `EyeFrameShape` і `EyePupilShape` дорівнюють `'square' | 'rounded' | 'circle'`. Додаються `EYE_FRAME_SHAPES`, `EYE_PUPIL_SHAPES` (порядок інтерфейсу, перша форма — стандартна) і гарди `isEyeFrameShape`, `isEyePupilShape`. `StyleSettings` і `DEFAULT_STYLE` за складом не змінюються.
>
> — `sad.md §5, «src/core/style», verbatim` · full text: [sad.md](../sad.md)

> **Набори форм очей і межа довіри.** `EYE_FRAME_SHAPES` і `EYE_PUPIL_SHAPES` = `['square', 'rounded', 'circle']`, перша — стандартна. `EyeShapeSettings` читає `value` перемикача й передає його далі лише після `isEyeFrameShape` / `isEyePupilShape`; будь-що інше мовчки ігнорується, без пояснення (spec §6.1). Форма, що не пройшла ручні сканування (AC-09), прибирається з union-типу, масиву, `shapes.ts` і `labels.ts` разом, і компілятор показує решту місць. Група, де лишився один варіант, не рендериться.
>
> — `sad.md §8, «Набори форм очей і межа довіри», verbatim` · full text: [sad.md](../sad.md)

> **Геометрія очей.** Одиниці — модуль; (0, 0) — лівий верхній кут ока 7×7. Рамка — кільце завтовшки 1 модуль. Квадратна рамка — як до кроку. Заокруглена рамка — зовнішній квадрат 7×7 з радіусом кута 1,75 і внутрішній 5×5 з радіусом 0,75. Кругла рамка — коло діаметром 7 і коло діаметром 5 з центром (3,5; 3,5). Внутрішній контур має протилежний напрям обходу, тож правило заливки nonzero лишає отвір. Зіниця займає 3×3 від (2, 2): квадрат; заокруглений квадрат із радіусом 0,75; коло діаметром 3. Дуги записано явними командами `a`. Геометрію, з якою зроблено ручні сканування, не можна змінити без повторних сканувань (AC-09); будь-яку зміну записують у spec §1 і changelog.
>
> — `sad.md §8, «Геометрія очей», verbatim` · full text: [sad.md](../sad.md)

> Рамка — кільце завтовшки 1 модуль у межах 7×7 модулів: квадратна, як досі; заокруглена із зовнішнім радіусом кута 1,75 модуля і внутрішнім 0,75 (0,25 сторони, як у заокругленої крапки); кругла із зовнішнім діаметром 7 і внутрішнім 5 модулів. Зіниця займає 3×3 модулі в центрі ока: квадрат; заокруглений квадрат із радіусом кута 0,75 модуля; коло діаметром 3 модулі.
>
> — `spec.md §1, «Підхід», geometry sentences, verbatim` · full text: [spec.md](../spec.md)

> `EyeFrameShape` і `EyePupilShape` = `'square' | 'rounded' | 'circle'`. Масиви `EYE_FRAME_SHAPES` / `EYE_PUPIL_SHAPES` заморожені, перша форма — стандартна. Гарди `isEyeFrameShape` / `isEyePupilShape` — межа довіри для значення перемикача.
>
> — `adr/0001 §Decision outcome, «Деталі», verbatim` · full text: [ADR-0001](../adr/0001-add-eye-shape-feature-and-extract-shape-options-to-shared-ui.md)

> Нині `EyeFrameShape = 'square'` і `EyePupilShape = 'square'` (`style.ts:24-27`, коментар «Step 6 will widen this union»). `DOT_SHAPES` / `isDotShape` (`style.ts:15-23`) — зразок для нових масиву й гарда. `eyeFrame` / `eyePupil` (`shapes.ts:57-75`) мають лише гілку `square` і `assertNever`; квадратна рамка — `M${x} ${y}h7v7h-7zM${x + 1} ${y + 1}v5h5v-5z` (внутрішній контур протилежного обходу). Квадратні гілки не змінюються.
>
> — `src/core/style/style.ts`, `src/core/render/shapes.ts`, abridged · full text: the file itself

**Fallback:** insufficient or contradicted by the code → read the named file in full
([spec.md](../spec.md) · [sad.md](../sad.md) · [screens.md](../screens.md) · [adr/](../adr/)) and follow it. Do not guess.

## Data delta

No DB changes.

## API contract

Internal — no API surface.

## Acceptance criteria

### AC-02 — happy path

> **Given** відвідувач обрав форму рамки «коло»
> **When** він обирає форму зіниці «квадрат», «заокруглений квадрат» чи «коло»
> **Then** зіниця кожного з трьох очей одразу малюється обраною фігурою в межах центральних 3×3 модулів ока, а рамка лишається колом. Доступне будь-яке з 9 поєднань форми рамки й форми зіниці, і жодне поєднання не вимикає жодного варіанта. Зміна однієї з форм (рамки, зіниці чи крапок) не змінює двох інших і не змінює кольорів; зміна кольорів не змінює форм
>
> — `spec.md §5, AC-02, verbatim` · full text: [spec.md](../spec.md)

### AC-10 — domain invariant

> **Given** відвідувач увів будь-який вміст, що вміщується в QR-код
> **When** він обирає будь-яке поєднання форми рамки, форми зіниці й форми крапок і будь-який колір зіниці
> **Then** закодований вміст і матриця модулів не змінюються (інваріант «налаштування стилю не змінюють закодований вміст», глосарій): код із будь-якими очима має ту саму матрицю модулів, що й код із квадратними очима. Кожне кутове око лишається на своєму місці в межах тих самих 7×7 модулів із центром у тому самому модулі, рамку й зіницю всюди розділяє смуга кольору фону, а поле тиші не зменшується. Інших форм рамки чи зіниці, крім форм набору (квадрат і неквадратні форми, що пройшли AC-09), сторінка не пропонує
>
> — `spec.md §5, AC-10, verbatim` · full text: [spec.md](../spec.md)

## Checklist

- [ ] Розширити `EyeFrameShape` і `EyePupilShape` до `'square' | 'rounded' | 'circle'`; додати заморожені `EYE_FRAME_SHAPES`, `EYE_PUPIL_SHAPES` (перша — `square`) і гарди `isEyeFrameShape`, `isEyePupilShape` — `src/core/style/style.ts`
- [ ] Експортувати нові імена — `src/core/style/index.ts`
- [ ] Гілки `rounded` і `circle` в `eyeFrame` (кільце: зовнішній контур + внутрішній протилежного обходу, явні дуги `a`) і `eyePupil` (3×3 від (2, 2)) — `src/core/render/shapes.ts`; квадратні гілки без змін
- [ ] Юніт-тести гардів і масивів — `src/core/style/style.test.ts`
- [ ] Юніт-тести геометрії: точки всередині й поза кожною фігурою (point-in-path через розбір `d` або Path2D-еквівалент у тесті), смуга фону між рамкою й зіницею — `src/core/render/shapes.test.ts`

## Edge cases

| Case | Behaviour |
|---|---|
| Рядок поза набором (`'triangle'`, `''`, `'Circle'`, `circle" onload="`) | гард повертає `false` |
| Кругла рамка + квадратна зіниця | кут зіниці (2, 2) лежить поза колом діаметром 5 → смуга фону ≈ 0,38 модуля по діагоналі, але фігури не перетинаються |
| Квадратні рамка й зіниця | рядок `d` той самий, що до кроку (байт у байт) |

## Definition of Done

- [ ] Юніт-тести `isEyeFrameShape` / `isEyePupilShape` (набір, рядки поза набором, ін'єкційний рядок `circle" onload="`), `EYE_FRAME_SHAPES` / `EYE_PUPIL_SHAPES` і геометрії `eyeFrame` / `eyePupil` для кожної форми (точки всередині й поза фігурою) проходять; наявні `render.test.ts` і `shapes.test.ts` зелені.
- [ ] every Hard Rule inlined above still holds (чисте ядро без React/DOM, фіча не імпортує фічу, лише токени, без `style=`)
- [ ] `pnpm typecheck`, `pnpm lint`, `pnpm format:check`, `pnpm test` clean
