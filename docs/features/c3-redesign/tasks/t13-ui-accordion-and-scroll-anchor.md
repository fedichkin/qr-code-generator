---
id: T13
title: "Створити `Accordion` і `holdScrollAnchor` у `src/app`"
layer: "ui"
deps: ["T5"]
blocks: ["T16", "T17"]
acs: ["AC-03", "AC-04", "AC-13"]
files_hint: ["src/app/accordion/", "src/app/scroll-anchor.ts", "src/app/scroll-anchor.test.ts"]
owner: "Fedichkin Denis"
estimate: "M"
context_budget: "M"
status: "done"
step: "COMMIT"
---

# T13 — Створити `Accordion` і `holdScrollAnchor` у `src/app`

## Place in the sequence

- **Blocked by:** T5 — Створити примітиви C3 `Button` та `Icon` у `src/shared/ui` · **Blocks:** T16 — Поставити кольори й форми в акордеони «Colors» і «Shapes» з живими підсумками, T17 — Підключити смужку прев'ю в `App`: слоти, повернення до картки, утримання якоря · **Wave:** 4. Після `Icon` (шеврон). `App` не чіпає, тому паралельна з фічами.
- **Lane:** own lane (перетини файлів з іншими задачами вже впорядковано через `deps`).

## Why (user story)

> **As a** відвідувач
> **I want** щоб кольори й форми були в акордеонах «Colors» і «Shapes» з підсумком поточного вибору
> **So that** налаштування компактні, а поточний стиль видно без розгортання
>
> — `spec.md §4, US-02, verbatim` · full text: [spec.md](../spec.md)

З'являються акордеон із збереженим станом панелей і механізм, що тримає натиснуте місце на екрані.

## Inlined context

> - `Accordion` рендерить для кожного пункту `<hN><button type="button" aria-expanded aria-controls>`, де рівень `N` задає `App` (3 для «Colors» і «Shapes»). Доступна назва кнопки — назва пункту й словесний підсумок; видимий підсумок «Colors» — три кружечки (`aria-hidden`), а словами зчитувач чує назви зразків v1 чи hex власного кольору (AC-13). Шеврон — іконка `aria-hidden`, поворот вимикається при `prefers-reduced-motion`.
>
> — `adr/0007-keep-collapsed-accordion-panels-mounted-under-native-button-headers.md §Decision outcome, «Accordion рендерить», verbatim` · full text: [0007-keep-collapsed-accordion-panels-mounted-under-native-button-headers.md](../adr/0007-keep-collapsed-accordion-panels-mounted-under-native-button-headers.md)

> - Панель — `<div id role="region" aria-labelledby>`, згорнута має атрибут `hidden`, тож вона не видима, не у фокусі й не в дереві доступності. Проте React-дерево всередині лишається змонтованим зі своїм станом.
>
> — `adr/0007-keep-collapsed-accordion-panels-mounted-under-native-button-headers.md §Decision outcome, «Панель», verbatim` · full text: [0007-keep-collapsed-accordion-panels-mounted-under-native-button-headers.md](../adr/0007-keep-collapsed-accordion-panels-mounted-under-native-button-headers.md)

> - Стан — `openId: 'colors' | 'shapes' | null` у `App` (`useState`, початково `'colors'`). Натискання закритого пункту відкриває його й закриває інший, натискання відкритого згортає його, і тоді закриті обидва. Стан ніде не зберігається (AC-14).
>
> — `adr/0007-keep-collapsed-accordion-panels-mounted-under-native-button-headers.md §Decision outcome, «Стан», verbatim` · full text: [0007-keep-collapsed-accordion-panels-mounted-under-native-button-headers.md](../adr/0007-keep-collapsed-accordion-panels-mounted-under-native-button-headers.md)

> - **Телефон (`< 48rem`):** зростання чи зменшення слоту зсуває все нижче картки. Коли блок дій картки повністю поза екраном (видно смужку прев'ю), оболонка викликає помічник `holdScrollAnchor` (`src/app/scroll-anchor.ts`): перед зміною стилю він запам'ятовує верхній край елемента-якоря, тобто елемента, з яким щойно працював відвідувач (сфокусований чи торкнутий зразок, варіант, поле). Після оновлення DOM, у `useLayoutEffect` до відмальовування, помічник прокручує сторінку на різницю (`window.scrollBy`), тож якір лишається на тому самому місці екрана. Якщо якір вище за слот, різниця 0 і нічого не прокручується. Коли дії картки хоч частково на екрані, помічник появу чи зникнення попередження не компенсує: код і дії стоять на місці (0 CSS-пікселів у координатах вікна, spec §6), а якір нижче картки опускається на висоту попередження — і відвідувач бачить, що попередження з'явилося (критик SAD 2026-12-19, F1 — уточнення, рішення не змінено).
>
> — `adr/0002-place-warning-below-download-actions-and-hold-scroll-anchor.md §Decision outcome, «Телефон», verbatim` · full text: [0002-place-warning-below-download-actions-and-hold-scroll-anchor.md](../adr/0002-place-warning-below-download-actions-and-hold-scroll-anchor.md)

> - **Той самий помічник для акордеонів:** перед відкриттям чи закриттям акордеона якорем стає натиснутий заголовок, тож згортання «Colors» над ним не зсуває «Shapes» (AC-03, ≤ 1 CSS-піксель).
>
> — `adr/0002-place-warning-below-download-actions-and-hold-scroll-anchor.md §Decision outcome, «Той самий помічник для акордеонів», verbatim` · full text: [0002-place-warning-below-download-actions-and-hold-scroll-anchor.md](../adr/0002-place-warning-below-download-actions-and-hold-scroll-anchor.md)

> - **Accordion** — межа 1px `--line`, `--radius-accordion`; заголовок рівно `--row-accordion` 58px на
> `--surface-tint`, назва 17px/700, підсумок 14px `--muted`, шеврон 16px з поворотом 180° за 0.15s (без
> анімації при `prefers-reduced-motion`). «Rounded · Rounded · Rounded» на 360px займає два рядки, і
> висота заголовка не змінюється (виміряно). Кружечки підсумку — 20px, накладені на 6px.
>
> — `screens.md §SCR-01 «Вигляд», Accordion, verbatim` · full text: [screens.md](../screens.md)

**Стани екрана SCR-01, які будує чи перевіряє задача:**

| State | Trigger / condition | Components (from the inventory) | Source-ref |
|---|---|---|---|
| accordion · shapes-open | Натиснуто «Shapes»: відкрито «Shapes», «Colors» згорнуто. Натиснутий заголовок зсувається на екрані ≤ 1px, фокус лишається на ньому. Панель «Colors» прихована, але змонтована: набраний hex і пояснення збережено. AC-03, AC-04, AC-13; Flow 4, Flow 8 | Accordion, ShapeOption, Icon | W4 |
| accordion · all-collapsed | Натиснуто заголовок відкритого акордеона: закриті обидва, підсумки видно. Spec §1 «Акордеони»; Flow 4 (`opt`) | Accordion | W4 (фрагмент) |

— `screens.md §SCR-01, states accordion · shapes-open, accordion · all-collapsed, verbatim` · full text: [screens.md](../screens.md)

**Стан коду на момент розбиття (`9e6d196`):**

- `holdScrollAnchor` — механізм «запам'ятати верхній край → після оновлення DOM прокрутити на різницю». Умову «дії картки поза екраном» перевіряє `App` (T17), а не помічник.
- jsdom не рахує розкладку: у тестах підставляй `getBoundingClientRect` і `window.scrollBy`.

**Fallback:** якщо зрізу бракує або він суперечить коду, відкрий названий файл повністю ([spec.md](../spec.md) · [sad.md](../sad.md) · [screens.md](../screens.md) · [adr/](../adr/)) і дій за ним. Не вигадуй.

## Data delta

No DB changes.

## API contract

Internal — no API surface.

## Acceptance criteria

Межа задачі: Тут поведінка примітивів на тестовому вмісті; на сторінку їх ставлять T16 і T17.

### AC-03 — happy path

> **Given** відвідувач щойно відкрив сторінку
> **When** він дивиться на секцію «Pick a look», змінює колір модулів, а потім відкриває «Shapes» і змінює форму крапок
> **Then** спершу відкрито «Colors», а «Shapes» згорнуто. Справа в заголовку «Colors» — три кружечки: колір модулів, колір фону й колір зіниці («як колір модулів» показує колір модулів). Справа в заголовку «Shapes» — назви поточних форми крапок, форми рамки й форми зіниці («Square · Square · Square»). Кожен підсумок оновлюється з кожною застосованою зміною. Відкриття «Shapes» згортає «Colors», бо одночасно відкритий не більше ніж один акордеон, а натиснутий заголовок «Shapes» лишається на тому самому місці екрана й не виїжджає з-під пальця. Після перезавантаження сторінки знову відкрито «Colors»
>
> — `spec.md §5, AC-03, verbatim` · full text: [spec.md](../spec.md)

### AC-04 — error

> **Given** відкрито «Colors», а прев'ю показує актуальний код
> **When** відвідувач вводить у поле hex-коду кольору модулів «12345g» і натискає Enter чи виходить із поля, а потім згортає й знову відкриває «Colors»
> **Then** колір не застосовано: під полем стоїть пояснення формату кроку 4, а прев'ю й кружечки в підсумку «Colors» не змінилися. Після повторного відкриття «Colors» у полі те саме «12345g» і те саме пояснення, тобто згортання акордеона не губить ні набраного, ні пояснення
>
> — `spec.md §5, AC-04, verbatim` · full text: [spec.md](../spec.md)

### AC-13 — happy path

> **Given** відвідувач користується сторінкою лише з клавіатури або зі зчитувачем екрана, на десктопі й на телефоні
> **When** він проходить сторінку клавішею Tab від початку до кінця, рухається стрілками всередині груп кольору й форм і відкриває та закриває акордеони
> **Then** порядок фокуса збігається з порядком на телефоні з AC-02. Зразки кольору й варіанти форм — групи радіокнопок із підписом: стрілки змінюють вибір усередині групи, а Tab переходить до наступної групи (D9, як у v1). Заголовок акордеона — кнопка, яку зчитувач називає разом із підсумком і станом «розгорнуто» чи «згорнуто». Підсумок «Colors» зчитувач чує словами: назви вибраних зразків v1 у порядку модулі, фон, зіниця (наприклад, «Black, White, Same as module color»); власний колір — його hex-кодом, зіниця «як колір модулів» — підписом v1 «Same as module color». Структура заголовків: «Make a QR code» — заголовок рівня 1, «Pick a look» — рівня 2, кнопка кожного акордеона («Colors», «Shapes») стоїть у заголовку рівня 3. Усередині «Shapes» заголовок групи «Dot shape» має рівень 4, а названа область «Corner eyes» лишається із заголовком рівня 4 і заголовками рівня 5 «Frame shape» і «Pupil shape»; назви груп («Module color», «Background color», «Pupil color», «Dot shape», «Frame shape», «Pupil shape») такі самі, як у v1. Смужка прев'ю — лише для дотику: вона не потрапляє у фокус клавіатури й прихована від зчитувача екрана, а все, що в ній є (код, попередження, дія PNG), зчитувач і клавіатура отримують у картці прев'ю. Тому смужка не змінює ні порядку фокуса, ні переліку кнопок і зображень сторінки. Обвідку фокуса видно на кожному елементі, і на теракотовій шапці, і на світлих картках. Жоден елемент шапки не потрапляє у фокус двічі, а прихованих зчитувачем елементів у фокусі немає
>
> — `spec.md §5, AC-13, verbatim` · full text: [spec.md](../spec.md)

## Checklist

- [x] `Accordion`: пункти з `id`, назвою, видимим підсумком, словесним підсумком і вмістом; `openId`, `onToggle(id, button)`, `headingLevel`.
- [x] Доступна назва — назва пункту й словесний підсумок; видимі кружечки й шеврон `aria-hidden`.
- [x] Панель змонтована з `hidden`; заголовок `--row-accordion`; анімація шеврона вимкнена при `prefers-reduced-motion`.
- [x] `scroll-anchor.ts` і тести: зсув вгору, вниз, нуль, якір зник із DOM.

## Edge cases

| Case | Behaviour |
|---|---|
| Натиснуто відкритий пункт | закриті обидва |
| Поле в згорнутій панелі з набраним текстом | текст і пояснення збережено після відкриття |
| Довгий підсумок на 360px | два рядки, висота заголовка та сама |
| Якір уже видалено з DOM | нічого не прокручується, помилки немає |

## Definition of Done

- [x] Тести `Accordion`: `aria-expanded`, `aria-controls`, назва з підсумком, не більше одного відкритого, стан панелі збережено
- [x] Тести `holdScrollAnchor` зелені
- [x] Елементи згорнутої панелі не у фокусі
- [x] Кожен Hard rule вище й далі виконується
- [x] `pnpm typecheck`, `pnpm lint`, `pnpm format:check` чисті
