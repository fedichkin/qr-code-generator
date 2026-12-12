---
id: "T7"
title: "e2e-харнес: розпізнавати модулі SVG за пікселями, перевіряти фігуру й зберегти еталон квадратного PNG до кроку"
layer: "tests"
deps: []
blocks: ["T2"]
acs: ["AC-01"]
files_hint: ["e2e/support/download.ts", "e2e/download.spec.ts", "e2e/colors-download.spec.ts", "e2e/fixtures/square-reference/", "e2e/square-reference.spec.ts"]
owner: "Fedichkin Denis"
estimate: "M"
context_budget: "M"
status: "done"
step: "COMMIT"
---

<!-- To the executing agent: work from what is inlined here. If a slice is insufficient, ambiguous,
or contradicts the code in front of you, open the named file for the full text and follow that.
Do not invent the missing part. -->

# T7 — e2e-харнес: розпізнавати модулі SVG за пікселями, перевіряти фігуру й зберегти еталон квадратного PNG до кроку

## Place in the sequence

- **Blocked by:** — · **Blocks:** T2 — шари очей у рендері · **Wave:** 1 — **має бути змерджена до T2**: еталон рендериться наявним рендером, а `svgMatrix` не бачить рамок-фігур, які вводить T2.
- **Lane:** own lane (лише `e2e/`).

## Why (user story)

> **As a** відвідувач
> **I want** щоб обидва завантажені файли несли рівно обрану форму крапок
> **So that** файл збігається з тим, що я бачу в прев'ю
>
> — `spec.md §4, US-02, verbatim` · full text: [spec.md](../spec.md)

Задача дає харнес, що порівнює файл і прев'ю для будь-якої форми, і фіксує еталон «квадрат піксель у піксель як до кроку».

## Inlined context

> | Тестовий харнес | `svgMatrix` (розбирав лише квадратні смуги) замінено розпізнаванням за пікселями: SVG растеризується з цілою кількістю пікселів на модуль, а центр кожного модуля класифікується за відомими застосованими кольорами. Перевірка фігури бере кутові пікселі кожного темного модуля поза очима (колір фону для кола й заокругленого квадрата, колір модулів для квадрата) і пікселі посередині сторін (колір модулів). Еталон квадрата — рендер до кроку, збережений як фікстура e2e. |
>
> — `sad.md §8, «Тестовий харнес», verbatim` · full text: [sad.md](../sad.md)

> | R5. Brownfield: `svgMatrix` в `e2e/support/download.ts` розбирає лише квадратні смуги; на нього спираються e2e кроків 3–4 (`download.spec.ts`, `colors-download.spec.ts`), і після ADR-0002 він не побачить рамок очей | Low | Задачі цього кроку переводять харнес на розпізнавання модулів за пікселями (§8); наявні e2e переходять на нього в тій самій задачі |
>
> — `sad.md §11, R5, verbatim` · full text: [sad.md](../sad.md)

> **Квадрат піксель у піксель:** усі фігури очей і смуги квадратних крапок стоять на цілих координатах під `crispEdges`. Тож PNG для форми «квадрат» покриває ті самі пікселі, що й до кроку. Це перевіряє e2e: він порівнює PNG з еталоном, отриманим від рендера до кроку.
>
> — `adr/0002-…md §Decision outcome, «Правила», verbatim` · full text: [ADR-0002](../adr/0002-draw-corner-eyes-as-whole-figures-outside-dot-layer.md)

> Наявне в `e2e/support/download.ts`: `moduleMatrix(bytes, modules, colours)` — центр кожного модуля PNG, класифікований за ближчим (RGB-відстань) із застосованих кольорів; `rasterizeSvg(page, svg)` — скриншот SVG на окремій сторінці в оголошеному розмірі; `previewMarkup(page)`; `svgMatrix(svg)` — регулярка `M(\d+) (\d+)h(\d+)v1h-\d+z`. `svgMatrix` викликають `e2e/download.spec.ts:102,106,117,140` і `e2e/colors-download.spec.ts:98,102`.
>
> — `e2e/support/download.ts:66-161`, grep `svgMatrix`, abridged

> **Нагадування з досвіду репо:** локальний `pnpm test:e2e` перевикористовує запущений `vite preview` на :4173 — спершу `pnpm build`.
>
> — memory `e2e-stale-preview-server`, abridged

**Fallback:** insufficient or contradicted by the code → read the named file in full
([spec.md](../spec.md) · [sad.md](../sad.md) · [adr/](../adr/)) and follow it. Do not guess.

## Data delta

No DB changes.

## API contract

Internal — no API surface.

## Acceptance criteria

### AC-01 — happy path (частина «повернення до квадрата»)

> **Given** прев'ю показує актуальний код квадратними крапками в будь-яких кольорах
> **When** відвідувач обирає форму крапок «коло» або «заокруглений квадрат»
> **Then** … Повернення до форми «квадрат» дає рівно той вигляд коду, що був до цього кроку: ті самі темні модулі, кольори й розмір, а PNG піксель у піксель збігається з PNG до цього кроку (чіткі краї, суворе правило кроку 4); текст SVG-розмітки може відрізнятися
>
> — `spec.md §5, AC-01, abridged (лише речення про квадрат; повний текст — T8)` · full text: [spec.md](../spec.md)

## Checklist

- [ ] `svgModules(page, svg, colours)`: растеризує SVG з цілою кількістю пікселів на модуль (кількість модулів з `viewBox`) і повертає `{ modules, matrix }` через `moduleMatrix` — `e2e/support/download.ts`
- [ ] `shapeProbe(bytes, modules, colours, finderCells)` (або рівноцінне): для кожного темного модуля поза кутовими очима — колір кутових пікселів і пікселів посередині сторін, щоб T8 перевіряв «коло / заокруглений квадрат: кути — фон, середини сторін — модулі; квадрат: кути — модулі» — `e2e/support/download.ts`
- [ ] Перевести `download.spec.ts` і `colors-download.spec.ts` з `svgMatrix` на `svgModules`; прибрати `svgMatrix` — `e2e/*.spec.ts`
- [ ] Зберегти еталон: PNG, завантажені з **поточної** збірки (до T2) для фіксованих вмістів (щонайменше короткий лінк і 504 байти) × пар кольорів (стандартна, `#2a1e16` / `#fde8d7`), з README, як їх перегенерувати з коміту до кроку — `e2e/fixtures/square-reference/`
- [ ] Тест: PNG для форми «квадрат» збігається з еталоном піксель у піксель — `e2e/square-reference.spec.ts`

## Edge cases

| Case | Behaviour |
|---|---|
| Інверсія чи пастель | класифікація за відомими застосованими кольорами, не за яскравістю |
| Модулі версії 17 (93 у рядку разом із полем тиші) | ціла кількість пікселів на модуль, центр не на межі |
| Еталон зібрано не з коду до кроку | недійсний — генерувати до злиття T2, записати в README хеш коміту |

## Definition of Done

- [ ] `download.spec.ts`, `colors-download.spec.ts` і новий `square-reference.spec.ts` зелені на поточному рендері (після `pnpm build`)
- [ ] `svgMatrix` більше ніде не використовується
- [ ] фікстури еталона закомічено разом із тестом
- [ ] `pnpm typecheck`, `pnpm lint`, `pnpm format:check` clean
