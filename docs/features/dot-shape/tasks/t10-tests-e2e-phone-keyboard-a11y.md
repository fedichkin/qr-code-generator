---
id: "T10"
title: "e2e: клавіатура (Tab, стрілки, пробіл), axe, телефонні в'юпорти, ціль дотику ≥ 44×44 і CLS = 0 при зміні форми"
layer: "tests"
deps: ["T6"]
blocks: []
acs: ["AC-07", "AC-08"]
files_hint: ["e2e/dot-shape-a11y.spec.ts"]
owner: "Fedichkin Denis"
estimate: "M"
context_budget: "M"
status: "done"
step: "COMMIT"
---

<!-- To the executing agent: work from what is inlined here. If a slice is insufficient, ambiguous,
or contradicts the code in front of you, open the named file for the full text and follow that.
Do not invent the missing part. -->

# T10 — e2e: клавіатура, axe, телефонні в'юпорти, ціль дотику й CLS

## Place in the sequence

- **Blocked by:** T6 — `DotShapeSettings` у `App` · **Blocks:** — · **Wave:** 5.
- **Lane:** own lane.

## Why (user story)

> **As a** відвідувач
> **I want** обирати форму крапок дотиком, клавіатурою чи зі зчитувачем екрана й при цьому бачити прев'ю
> **So that** вибір форми працює на будь-якому пристрої
>
> — `spec.md §4, US-04, verbatim` · full text: [spec.md](../spec.md)

Задача перевіряє в Chromium те, чого jsdom не вміє: нативну навігацію стрілками, розкладку телефона й зсув розкладки.

## Inlined context

> | Телефон | на в'юпортах 360×640 і 390×844 увесь код у прев'ю лишається у видимій області, поки фокус чи дотик на будь-якому варіанті форми; ціль дотику кожного варіанта ≥ 44×44 CSS-пікселі | e2e з мобільними в'юпортами |
> | Стабільність розкладки | зсув розкладки (CLS) = 0 при зміні форми крапок | e2e-сценарій |
> | Доступність | 0 порушень рівня serious/critical; межа й мініатюра кожного варіанта форми мають контраст ≥ 3:1 до поверхні сторінки (WCAG 1.4.11, axe цього не перевіряє) | автоматична a11y-перевірка (axe) в e2e + юніт-перевірка контрасту токенів |
>
> — `spec.md §6, verbatim` · full text: [spec.md](../spec.md)

**SCR-01, стани** (`screens.md §SCR-01`, abridged · [screens.md](../screens.md)):

> | focus · keyboard | Фокус заходить у групу на вибрану форму (…). Стрілка вправо чи вниз (вліво чи вгору) переводить фокус на сусідню форму й одразу її обирає (з останньої — на першу), тож прев'ю оновлюється з кожним кроком (…). Пробіл обирає форму у фокусі (…). Наступний Tab виводить фокус із групи до «Download SVG» (Shift+Tab — назад до «Swap colors»). Сфокусована картка не ховається під sticky-прев'ю на телефоні (наявний `scroll-padding-top` оболонки). |
> | focus · touch (phone) | `< 48rem`, портретна орієнтація (…). Квадрат прев'ю sticky вгорі (…), блок «Dot shape» прокручується під ним, тож на в'юпортах 360×640 і 390×844 увесь код видно повністю, поки дотик чи фокус на будь-якому варіанті. (…) Ціль дотику — уся картка варіанта (…), ≥ 44×44 CSS-пікселі (≈ 104×80 px на 360 px). |

> Прецеденти: `e2e/colors-a11y.spec.ts` і `e2e/a11y-layout.spec.ts` (axe через `@axe-core/playwright`, мобільні в'юпорти, прямокутник прев'ю в межах в'юпорта, CLS через PerformanceObserver).
>
> — `e2e/colors-a11y.spec.ts`, `e2e/a11y-layout.spec.ts`, abridged

**Fallback:** insufficient or contradicted by the code → read the named file in full
([spec.md](../spec.md) · [screens.md](../screens.md)) and follow it. Do not guess.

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

### AC-08 — happy path

> **Given** відвідувач відкрив сторінку на телефоні (Safari на iPhone або Chrome на Android) у портретній орієнтації і бачить актуальний код
> **When** він торкається форм крапок
> **Then** код у прев'ю видно на екрані повністю, не гортаючи сторінку, тож наслідок кожного дотику видно одразу
>
> — `spec.md §5, AC-08, verbatim` · full text: [spec.md](../spec.md)

## Checklist

- [ ] Клавіатура: Tab з «Swap colors» фокусує вибрану форму; стрілка вправо обирає «Rounded» і прев'ю змінюється; з останньої — на першу; пробіл на вибраній — без змін; Tab далі — «Download SVG» — `e2e/dot-shape-a11y.spec.ts`
- [ ] Доступні назви: група «Dot shape», радіокнопки «Square» / «Rounded» / «Circle», `checked` на вибраній; мініатюри не мають доступної назви
- [ ] Мініатюри й межі не змінюють обчисленого кольору після зміни кольорів відвідувача
- [ ] axe: 0 serious/critical з групою форм у кожному стані (default, «Circle», фокус)
- [ ] 360×640 і 390×844: прямокутник прев'ю в межах в'юпорта, поки фокус чи дотик (`tap`) на кожному варіанті; картка кожного варіанта ≥ 44×44
- [ ] CLS = 0 при зміні форми (PerformanceObserver `layout-shift`)

## Edge cases

| Case | Behaviour |
|---|---|
| Фокус на картці на телефоні | картка не схована під sticky-прев'ю (`scroll-padding-top`) |
| Набір із двох форм (AC-05) | ті самі перевірки для кожної форми `DOT_SHAPES` |
| Озвучення справжнім зчитувачем, iOS/Android | ручна перевірка перед ship (spec §7), не в цій задачі |

## Definition of Done

- [ ] `e2e/dot-shape-a11y.spec.ts` зелений проти production-збірки
- [ ] `pnpm typecheck`, `pnpm lint`, `pnpm format:check` clean
