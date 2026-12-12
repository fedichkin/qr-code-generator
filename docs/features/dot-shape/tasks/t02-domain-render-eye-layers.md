---
id: "T2"
title: "Рендер: шар крапок без модулів `finder`, рамки й зіниці очей цілими квадратними фігурами в окремих `<path>`"
layer: "domain"
deps: ["T1", "T7"]
blocks: ["T3"]
acs: ["AC-01", "AC-04"]
files_hint: ["src/core/render/render.ts", "src/core/render/shapes.ts", "src/core/render/shapes.test.ts", "src/core/render/render.test.ts"]
owner: "Fedichkin Denis"
estimate: "M"
context_budget: "M"
status: "done"
step: "COMMIT"
---

<!-- To the executing agent: work from what is inlined here. If a slice is insufficient, ambiguous,
or contradicts the code in front of you, open the named file for the full text and follow that.
Do not invent the missing part. -->

# T2 — Рендер: шар крапок без модулів `finder`, рамки й зіниці очей цілими квадратними фігурами в окремих `<path>`

## Place in the sequence

- **Blocked by:** T1 — набір форм і геометрія крапок, T7 — піксельний харнес і еталон квадрата · **Blocks:** T3 — згладжування неквадратних крапок · **Wave:** 2 — найбільша зміна рендера; еталон T7 має існувати до неї.
- **Lane:** `src/core/render/*` з T1 і T3 — серіалізовано.

## Why (user story)

> **As a** відвідувач
> **I want** обрати форму крапок: квадрат, заокруглений квадрат або коло
> **So that** код має потрібний мені вигляд, і я одразу бачу це в прев'ю
>
> — `spec.md §4, US-01, verbatim` · full text: [spec.md](../spec.md)

Задача робить так, що форма крапок малює все, крім кутових очей, а очі лишаються квадратами незалежно від форми.

## Inlined context

> - **Шар крапок** — темні модулі, для яких `types[y][x] !== 'finder'`, малюються формою `dotShape` (геометрія — `src/core/render/shapes.ts`, ADR-0001). Вирівнювальні квадратики — звичайні модулі, і їх малює форма крапок (глосарій, «кутове око»).
> - **Рамки** — для кожного з трьох кутів (`(0, 0)`, `(size − 7, 0)`, `(0, size − 7)` у координатах матриці, плюс поле тиші) одна фігура `eyeFrameShape`. Для `'square'` це зовнішній квадрат 7×7 і внутрішній 5×5 протилежного обходу, тож правило заливки `nonzero` лишає внутрішній квадрат порожнім без додаткового атрибута. Колір — `moduleColor`.
> - **Зіниці** — квадрат 3×3 у центрі кожного ока формою `eyePupilShape`. Колір — `eyePupilColor ?? moduleColor`. Окремий `<path>` зіниць є завжди, навіть з тим самим кольором.
> - **Порядок у розмітці:** фон, крапки, рамки, зіниці. Порожній шар не дає `<path>`.
> - **Узгодженість із матрицею:** юніт-тест для версій 1, 7 і 17 перевіряє, що множина темних модулів `finder` збігається з областю, яку покривають рамки й зіниці. Так фіксовані координати очей не розійдуться з адаптером `src/core/qr`.
> - **Квадрат піксель у піксель:** усі фігури очей і смуги квадратних крапок стоять на цілих координатах під `crispEdges`. Тож PNG для форми «квадрат» покриває ті самі пікселі, що й до кроку. Це перевіряє e2e: він порівнює PNG з еталоном, отриманим від рендера до кроку.
>
> — `adr/0002-…md §Decision outcome, «Правила», verbatim` · full text: [ADR-0002](../adr/0002-draw-corner-eyes-as-whole-figures-outside-dot-layer.md)

> Сигнатура `renderSvg(code, style, options)` не змінюється.
>
> — `sad.md §5, «src/core/render», abridged` · full text: [sad.md](../sad.md)

> | R6. Brownfield: юніт-тести `src/core/render/render.test.ts` порівнюють SVG-рядок, а розмітка квадрата змінюється (три `<path>`) | Low | Тести переписуються на перевірку шарів і областей; піксельну рівність квадрата тримає e2e-порівняння з еталоном (QG-1) |
>
> — `sad.md §11, R6, verbatim` · full text: [sad.md](../sad.md)

> Нині `renderSvg` відокремлює зіниці (`isPupil`) лише коли `eyePupilColor` відрізняється від `moduleColor`; `render.test.ts` має помічник `paintedCells(d)` для смуг і `encoded(content)` для справжніх кодів.
>
> — `src/core/render/render.ts:28-74`, `render.test.ts:15-33, abridged`

**Fallback:** insufficient or contradicted by the code → read the named file in full
([spec.md](../spec.md) · [sad.md](../sad.md) · [adr/](../adr/)) and follow it. Do not guess.

## Data delta

No DB changes.

## API contract

Internal — no API surface.

## Acceptance criteria

### AC-01 — happy path

> **Given** прев'ю показує актуальний код квадратними крапками в будь-яких кольорах
> **When** відвідувач обирає форму крапок «коло» або «заокруглений квадрат»
> **Then** кожен темний модуль поза трьома кутовими очима одразу малюється обраною фігурою на всю клітинку модуля (коло діаметром у сторону модуля; заокруглений квадрат із радіусом кута 0,25 сторони модуля), окремою для кожного модуля, без злиття із сусідніми, а кутові очі (рамка й зіниця) лишаються квадратами. Кольори, поле тиші й розмір коду не змінюються, а обрану форму позначено як вибрану. Демо-код і застарілий код (стани прев'ю кроку 2) теж малюються обраною формою й лишаються приглушеними, тож форму можна підібрати ще до введення тексту. Повернення до форми «квадрат» дає рівно той вигляд коду, що був до цього кроку: ті самі темні модулі, кольори й розмір, а PNG піксель у піксель збігається з PNG до цього кроку (чіткі краї, суворе правило кроку 4); текст SVG-розмітки може відрізнятися
>
> — `spec.md §5, AC-01, verbatim` · full text: [spec.md](../spec.md)

### AC-04 — domain invariant

> **Given** відвідувач увів будь-який вміст, що вміщується в QR-код
> **When** він обирає будь-яку форму набору
> **Then** закодований вміст і те, які модулі темні, не змінюються (інваріант «форма крапок не змінює ні вміст, ні те, які модулі темні», глосарій): код із будь-якою формою має ту саму матрицю модулів, що й квадратний, а три кутові очі (рамка 7×7 і зіниця 3×3 модулі) лишаються суцільними квадратами. Інших форм, крім форм набору (квадрат і неквадратні форми, що пройшли AC-05), сторінка не пропонує
>
> — `spec.md §5, AC-04, verbatim` · full text: [spec.md](../spec.md)

## Checklist

- [ ] Геометрія рамки (`eyeFrameShape`: 7×7 і 5×5 протилежного обходу) і зіниці (`eyePupilShape`: 3×3) через `switch` з `assertNever` — `src/core/render/shapes.ts`, `shapes.test.ts`
- [ ] `renderSvg`: фон → крапки (темні модулі поза `finder`, форма `dotShape`) → рамки (`moduleColor`) → зіниці (`eyePupilColor ?? moduleColor`, завжди окремий `<path>`); порожній шар без `<path>` — `src/core/render/render.ts`
- [ ] Переписати `render.test.ts` з порівняння рядка на перевірку шарів: множина клітинок кожного шару, порядок шарів, кольори `fill`, корінь з `crispEdges`, `viewBox` і `width`/`height` як раніше — `src/core/render/render.test.ts`
- [ ] Тест інваріанта: для `encoded(...)` версій 1, 7, 17 і кожної форми набору — об'єднання клітинок крапок, рамок і зіниць = множина темних модулів матриці; темні `finder` = область рамок ∪ зіниць — `render.test.ts`
- [ ] Прогнати e2e-еталон T7 (`pnpm build && pnpm test:e2e square-reference download colors-download`) — квадрат піксель у піксель

## Edge cases

| Case | Behaviour |
|---|---|
| `eyePupilColor === null` | зіниці малюються `moduleColor`, але окремим `<path>`; значень `fill` для модулів однаково одне |
| Форма `circle` | крапки — кола, рамки й зіниці — квадрати під `crispEdges` |
| Вирівнювальний квадратик (`alignment`) | малюється формою крапок, не як око |
| Модуль `finder`, світлий (кільце між рамкою й зіницею) | не зафарбовано: `nonzero` лишає 5×5 порожнім, зіниця 3×3 у центрі |

## Definition of Done

- [ ] `render.test.ts` і `shapes.test.ts` зелені, включно з інваріантом для версій 1, 7, 17 × кожна форма
- [ ] e2e T7 (еталон квадрата й файл ↔ прев'ю) зелені після `pnpm build`
- [ ] every Hard Rule inlined above still holds (сигнатура `renderSvg` без змін, у розмітці лише числа й `#rrggbb`)
- [ ] `pnpm typecheck`, `pnpm lint`, `pnpm format:check` clean
