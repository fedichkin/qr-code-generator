---
status: Accepted
owner: "Fedichkin Denis"
reviewers: []
updated_at: "2026-12-12"
feature_size: "S"
ticket: ""
---

# 0001 — Додати фічу `dot-shape`, набір форм тримати в `src/core/style`, а геометрію фігур — у `src/core/render`

- **Status:** Accepted
- **Date:** 2026-12-12
- **Deciders:** Fedichkin Denis (owner), Claude (design)

## Context

Крок 5 дає відвідувачеві обирати форму крапок: квадрат, заокруглений квадрат або коло (spec §1, US-01). Поле `dotShape` уже є у `StyleSettings`, але `DotShape` поки дорівнює `'square'` (ADR-0007 кроку 2, `src/core/style/style.ts`). Роадмап відвів кроку зону `src/features/dot-shape/` + новий модуль `src/core/dots/` (`docs/roadmap.md` §Execution path). Рішення про очі й згладжування ([ADR-0002](./0002-draw-corner-eyes-as-whole-figures-outside-dot-layer.md), [ADR-0003](./0003-anti-alias-only-non-square-dot-path-via-shape-rendering.md)) і так ведуть крок у `src/core/render/`, тож треба вирішити, де житимуть набір форм, їхня перевірка, геометрія й група перемикачів. Той самий рендер змінюватиме крок 6.

## Decision drivers

- Spec §6.1 (abuse case): значення поза набором не потрапляє в розмітку й не застосовується; spec AC-04: сторінка пропонує лише форми набору.
- Spec AC-05: форму, що не пройшла сканування, прибирають і зі сторінки, і з набору форм, які вміє малювати рендер.
- SAD §2: чисте ядро без React; фічі не імпортують одна одну (`docs/adr/0003-module-style-pure-core-feature-ui.md`).
- SAD §2: крок 6 ділить із кроком 5 рендер і тип стилю.

## Considered options

1. **Нова фіча + ядро в `style` і `render`.** `src/features/dot-shape/` — група перемикачів. `DotShape`, `DOT_SHAPES` і `isDotShape` лежать у `src/core/style` поруч із `HexColor` / `isHexColor`, а геометрія фігур — у новому файлі `src/core/render/shapes.ts`. Окремого `src/core/dots` немає.
2. **Як у роадмапі: новий модуль `src/core/dots`** з набором, перевіркою й геометрією; `render` імпортує з нього малювання крапок.
3. **Розширити фічу `colors`** до загальної фічі «налаштування стилю» з групою форм поруч із групами кольору.

## Decision outcome

**Chosen:** варіант 1. Тип і його перевірка лежать там само, де `HexColor`. Уся геометрія фігур (крапки зараз, рамки й зіниці очей у кроці 6) зібрана в одному файлі модуля рендера, а вибір форми — окрема фіча, як кольори. Варіант 2 розрізає геометрію між `dots` і `render`, а `dots` залежав би від `style`, хоча `render` однаково змінюється (ADR-0002, ADR-0003). Варіант 3 змінює фічу кроку 4 і робить її спільним файлом для кроків 5 і 6.

Межі:
- `src/core/style`: `DotShape = 'square' | 'rounded' | 'circle'`; `DOT_SHAPES: readonly DotShape[]` у порядку інтерфейсу, перша — стандартна (`'square'`); `isDotShape(value: string): value is DotShape`. `DEFAULT_STYLE.dotShape` лишається `'square'`.
- `src/core/render/shapes.ts`: геометрія одного темного модуля для кожної `DotShape` (квадрат — наявні горизонтальні смуги) і фігури очей з ADR-0002. Вибір через `switch` з `assertNever`, тож прибрана з `DotShape` форма дає помилку компіляції в кожному місці, яке її малює (AC-05).
- `src/features/dot-shape/`: `DotShapeSettings` отримує від `App` `style` і `onStyleChange(style)` і рендерить `<fieldset>` + `<legend>` з нативними радіокнопками для кожної форми з `DOT_SHAPES`. Перед `onStyleChange({ ...style, dotShape })` фіча перевіряє значення перемикача через `isDotShape`; значення поза набором мовчки ігнорується (spec §6.1).
- `src/app/App.tsx`: рендерить `DotShapeSettings` в області `settings` під `ColorSettings` і диспатчить наявну `styleChanged`. `editorReducer` не змінюється.

## Consequences

**Positive**
- Нуль змін у редукторі, `qr-preview`, `download-qr` і `colors`: нова форма доходить до прев'ю й файлів через наявний prop `style`.
- Форма, що не пройшла сканування, прибирається одним рядком із `DotShape`, а компілятор показує решту місць (AC-05).
- Крок 6 додає форми очей у той самий `shapes.ts` і ті самі типи в `style`.

**Negative**
- Зона кроку відходить від роадмапа: замість `src/core/dots` — `src/core/style` і `src/core/render`. `docs/roadmap.md` §Execution path треба оновити.
- `src/core/render` стає спільним файлом кроків 5 і 6. Паралельна робота над ними дасть конфлікт мерджу (§11).
- Група перемикачів з мініатюрами поки локальна у фічі. Крок 6 потребуватиме такої самої групи для форм очей і тоді винесе її в `src/shared/ui`.

**Neutral**
- Перенести геометрію в окремий модуль пізніше — кілька годин: це чисті функції з юніт-тестами.

## Links

- Spec: [[../spec.md]] US-01, AC-04, AC-05, §6.1
- SAD: [[../sad.md]] §4, §5
- Related ADR: [[0002-draw-corner-eyes-as-whole-figures-outside-dot-layer]], [[0003-anti-alias-only-non-square-dot-path-via-shape-rendering]], [[../../live-qr-preview/adr/0007-keep-style-settings-as-flat-typed-record]], [[../../qr-colors/adr/0001-add-colors-feature-with-pure-core-colors-module]], [[../../../adr/0003-module-style-pure-core-feature-ui]]
