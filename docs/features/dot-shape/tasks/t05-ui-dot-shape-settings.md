---
id: "T5"
title: "Зібрати `DotShapeSettings`: `<fieldset>` «Dot shape» з радіокнопками `DOT_SHAPES`, перевіркою `isDotShape` і позначкою вибраного"
layer: "ui"
deps: ["T4"]
blocks: ["T6", "T15", "T16", "T17"]
acs: ["AC-01", "AC-04", "AC-07"]
files_hint: ["src/features/dot-shape/DotShapeSettings.tsx", "src/features/dot-shape/DotShapeSettings.module.css", "src/features/dot-shape/DotShapeSettings.test.tsx", "src/features/dot-shape/index.ts", "src/shared/styles/tokens.test.ts", "docs/design-system.md"]
owner: "Fedichkin Denis"
estimate: "M"
context_budget: "M"
status: "done"
step: "COMMIT"
---

<!-- To the executing agent: work from what is inlined here. If a slice is insufficient, ambiguous,
or contradicts the code in front of you, open the named file for the full text and follow that.
Do not invent the missing part. -->

# T5 — Зібрати `DotShapeSettings`

## Place in the sequence

- **Blocked by:** T4 — `ShapeThumbnail` і `SHAPE_LABELS` · **Blocks:** T6 — підключення в `App`; T15, T16, T17 — follow-up з рев'ю 2026-12-12 · **Wave:** 3 — паралельно з T3 (інші файли).
- **Lane:** own lane.

## Why (user story)

> **As a** відвідувач
> **I want** обирати форму крапок дотиком, клавіатурою чи зі зчитувачем екрана й при цьому бачити прев'ю
> **So that** вибір форми працює на будь-якому пристрої
>
> — `spec.md §4, US-04, verbatim` · full text: [spec.md](../spec.md)

Задача дає саму групу перемикачів — межу довіри між значенням радіокнопки й `StyleSettings`.

## Inlined context

> `DotShapeSettings` отримує від `App` `style: StyleSettings` і `onStyleChange(style)`. (…) Значення перемикача проходить `isDotShape`, і лише тоді фіча викликає `onStyleChange({ ...style, dotShape })`. Локального стану фіча не має.
>
> — `sad.md §5, «Нова UI-фіча src/features/dot-shape», abridged` · full text: [sad.md](../sad.md)

**SCR-01, стани, які будує задача** (`screens.md §SCR-01`, abridged · [screens.md](../screens.md)):

> | default | Вибрано «Square» (`DEFAULT_STYLE.dotShape`): вибраний варіант має рамку 3px `--color-text` і «✓», інші два — рамку 1px `--color-swatch-border`. (…) Радіокнопки створює React після завантаження з контрольованим `checked` (…) |
> | success · shape-applied | (…) Значення перемикача проходить `isDotShape`, фіча викликає `onStyleChange({ ...style, dotShape })` (…) Позначка «✓» і рамка 3px переходять на нову форму; геометрія варіантів не змінюється (CLS = 0). (…) Мініатюри й межі варіантів не залежать від кольорів відвідувача. |
> | focus · keyboard | Фокус заходить у групу на вибрану форму, кільце фокуса (3px `--color-focus-ring`, відступ 2px) обводить картку варіанта. Зчитувач називає групу «Dot shape», назву форми й стан (…). Стрілка (…) переводить фокус на сусідню форму й одразу її обирає (…). Пробіл обирає форму у фокусі; на вже вибраній нічого не змінюється. |
> | ignored · out-of-set | Значення перемикача поза набором (…) не проходить `isDotShape`. Фіча мовчки його ігнорує: `onStyleChange` не викликається, (…) позначка лишається на ній (контрольований `checked`), нового пояснення немає, нічого не озвучується, сторінка не ламається. |
> | focus · touch (phone) | Ціль дотику — уся картка варіанта (радіокнопка розтягнута на картку), ≥ 44×44 CSS-пікселі (≈ 104×80 px на 360 px). |

> - Блок — `<fieldset>` з `<legend>`, у якому стоїть `<h2>` «Dot shape». Окремого `<section>` з другим заголовком немає.
> - Варіанти — нативні `<input type="radio">` з одним `name` на групу. Радіокнопка візуально прихована (`opacity: 0`), але фокусна й розтягнута на всю картку (`position: absolute; inset: 0`), як у ColorField. Видима картка — її `<label>`: мініатюра (`aria-hidden="true"`) і назва, тож доступна назва радіокнопки — лише «Square» / «Rounded» / «Circle».
> - Кільце фокуса — `:focus-visible` на радіокнопці малює `outline` 3px `--color-focus-ring` з відступом 2px на картці (як `.radio:focus-visible + .swatch` у ColorField).
> - `<fieldset>` без рамки, полів і відступів, `min-width: 0`; `<legend>` з відступом знизу `--space-3`; `<h2>` — `--font-size-lg`, `--font-weight-bold`, `--line-height-tight`, `--color-text`, `margin: 0` (як «Colors»).
> - Рядок варіантів — `grid` з колонок `repeat(<кількість форм>, minmax(0, calc(2 * var(--space-8))))`, проміжок `--space-2`.
> - Картка — колонка по центру: мініатюра, назва, проміжок `--space-2`, відступи `--space-3`, фон `--color-surface`, рамка 1px solid `--color-swatch-border`, радіус `--radius-md`, `cursor: pointer`. Назва — `--font-size-sm`, `--font-weight-medium`, один рядок.
> - Вибраний: рамка візуально 3px solid `--color-text` і «✓» `--color-text` на кружечку `--color-surface` діаметром `--space-5` у правому верхньому куті (відступ `--space-1`), рамка 1px `--color-text`; геометрія картки не змінюється (напр. внутрішня тінь 2px поверх рамки 1px) — CLS = 0. Hover (`@media (hover: hover)`): рамка невибраного — `--color-text-muted`.
> - Тести шукають варіант так: `within(getByRole('group', { name: 'Dot shape' })).getByRole('radio', { name: 'Circle' })`.
>
> — `screens.md §SCR-01, «Поведінка й доступність», «Вигляд», «Мікротекст», abridged` · full text: [screens.md](../screens.md)

> **Hard rule:** межа й мініатюра кожного варіанта форми мають контраст ≥ 3:1 до поверхні сторінки (WCAG 1.4.11, axe цього не перевіряє) — юніт-перевірка контрасту токенів (`--color-swatch-border` і `--color-text` проти `--color-bg`, `--color-surface`, `--color-surface-muted`).
>
> — `spec.md §6, «Доступність»` + `sad.md §10, QG-3 How verify, abridged` · full text: [spec.md](../spec.md)

> Нині `tokens.test.ts` уже перевіряє `--color-swatch-border` проти трьох поверхонь (`contrastRatio` з `@/test/contrast`); `--color-text` ще ні.
>
> — `src/shared/styles/tokens.test.ts:18-26, abridged`

**Fallback:** insufficient or contradicted by the code → read the named file in full
([screens.md](../screens.md) · [sad.md](../sad.md) · [spec.md](../spec.md)) and follow it. Do not guess.

## Data delta

No DB changes.

## API contract

Internal — no API surface.

## Acceptance criteria

### AC-01 — happy path

> **Given** прев'ю показує актуальний код квадратними крапками в будь-яких кольорах
> **When** відвідувач обирає форму крапок «коло» або «заокруглений квадрат»
> **Then** (…) Кольори, поле тиші й розмір коду не змінюються, а обрану форму позначено як вибрану. (…)
>
> — `spec.md §5, AC-01, abridged (частина компонента: лише `dotShape` змінюється, позначка вибраного; рендер — T2/T3)` · full text: [spec.md](../spec.md)

### AC-04 — domain invariant

> **Given** відвідувач увів будь-який вміст, що вміщується в QR-код
> **When** він обирає будь-яку форму набору
> **Then** закодований вміст і те, які модулі темні, не змінюються (…). Інших форм, крім форм набору (квадрат і неквадратні форми, що пройшли AC-05), сторінка не пропонує
>
> — `spec.md §5, AC-04, abridged (частина компонента: група будується лише з `DOT_SHAPES`)` · full text: [spec.md](../spec.md)

### AC-07 — happy path

> **Given** відвідувач користується лише клавіатурою або зчитувачем екрана
> **When** він переходить до форм крапок клавішею Tab і обирає форму
> **Then** форми набору утворюють одну групу перемикачів (стандартна поведінка групи радіокнопок): Tab заходить у групу на вибрану форму, стрілки переходять на сусідню форму й одразу її обирають, тож прев'ю оновлюється з кожним кроком, а пробіл обирає форму у фокусі. Зчитувач називає групу («форма крапок»), назву кожної форми й стан «вибрано». Кожну форму показано мініатюрою її фігури з видимим підписом назви, тож форму не сплутати зі зразком кольору; вибрану форму позначено не лише кольором, а мініатюри й межа кожного варіанта помітні на поверхні сторінки. Мініатюри й межі малюються кольорами інтерфейсу з дизайн-токенів, а не кольорами, які обрав відвідувач, тож вони не змінюються зі зміною кольорів
>
> — `spec.md §5, AC-07, verbatim` · full text: [spec.md](../spec.md)

## Checklist

- [ ] `DotShapeSettings({ style, onStyleChange })`: `<fieldset>` + `<legend><h2>Dot shape</h2></legend>`, радіокнопка на кожну форму `DOT_SHAPES` (`value` = `DotShape`, спільний `name`, `checked` зі `style.dotShape`), `<label>` з `ShapeThumbnail` і `SHAPE_LABELS[shape]`, «✓» на вибраному; `onChange` → `isDotShape(value)` → `onStyleChange({ ...style, dotShape })` — `DotShapeSettings.tsx`, `index.ts`
- [ ] Стилі за «Вигляд» (лише токени, без `style=`) — `DotShapeSettings.module.css`
- [ ] Компонентні тести: група «Dot shape» з радіокнопками «Square», «Rounded», «Circle» у цьому порядку; `checked` відповідає `style.dotShape`; клік по «Circle» викликає `onStyleChange` зі стилем, де змінено лише `dotShape`; клік по вже вибраній — без зміни стилю; підмінене `value` (напр. `'diamond'` через `fireEvent.click` після зміни атрибута) не викликає `onStyleChange`, `checked` лишається; мініатюри `aria-hidden` — `DotShapeSettings.test.tsx`
- [ ] Контраст `--color-text` ≥ 3:1 проти `--color-bg`, `--color-surface`, `--color-surface-muted` — `src/shared/styles/tokens.test.ts`
- [ ] Зареєструвати `DotShapeSettings` і `ShapeThumbnail` з `file:line` у §Component inventory — `docs/design-system.md`

## Edge cases

| Case | Behaviour |
|---|---|
| Значення поза набором | `onStyleChange` не викликається, позначка на останній дійсній формі, жодного тексту |
| Пробіл на вже вибраній | нічого не змінюється |
| Набір звужено до двох форм (AC-05) | дві колонки тієї самої ширини, окремого стану немає |
| Стрілки в jsdom | нативна навігація стрілками в jsdom не емулюється — її перевіряє e2e T10 |

## Definition of Done

- [ ] `DotShapeSettings.test.tsx` і `tokens.test.ts` зелені
- [ ] фіча не імпортує іншу фічу; жодних хардкод-кольорів і `style=`
- [ ] every Hard Rule inlined above still holds
- [ ] `pnpm typecheck`, `pnpm lint`, `pnpm format:check` clean
