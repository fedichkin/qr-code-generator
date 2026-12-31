---
id: T15
title: "Перебудувати оболонку `App`: картка прев'ю, дві колонки, «Pick a look», рядок про приватність"
layer: "wiring"
deps: ["T8", "T10", "T11", "T12", "T14"]
blocks: ["T16"]
acs: ["AC-01", "AC-02"]
files_hint: ["src/app/App.tsx", "src/app/App.module.css", "src/app/App.test.tsx", "src/shared/styles/tokens.css", "src/shared/styles/tokens.test.ts", "src/features/readability-warning/", "e2e/readability-a11y.spec.ts", "e2e/colors-a11y.spec.ts", "e2e/dot-shape-a11y.spec.ts", "e2e/eye-style-a11y.spec.ts", "e2e/download-states.spec.ts"]
owner: "Fedichkin Denis"
estimate: "M"
context_budget: "M"
status: "done"
step: "COMMIT"
---

# T15 — Перебудувати оболонку `App`: картка прев'ю, дві колонки, «Pick a look», рядок про приватність

## Place in the sequence

- **Blocked by:** T8 — Побудувати шапку-герой із карткою поля MainInput, T10 — Надати `DownloadActions` вигляд C3 (PNG, потім SVG) і додати `BarPngAction`, T11 — Перевести `QrPreview` на вигляд C3 і додати `variant="thumbnail"`, T12 — Надати `ReadabilityWarning` вигляд WarningPanel і додати `WarningSummary`, T14 — Створити фічу `preview-bar` як оболонку зі слотами · **Blocks:** T16 — Поставити кольори й форми в акордеони «Colors» і «Shapes» з живими підсумками · **Wave:** 5. Після шапки й усіх частин картки. Sticky-квадрат зникає тут, а смужка з'являється в T17: ці задачі не можна віддавати на `main` окремо.
- **Lane:** спільні файли з T4 (`src/shared/styles/tokens.css`); T6 (`e2e/dot-shape-a11y.spec.ts`, `e2e/eye-style-a11y.spec.ts`) — серіалізуються.

## Why (user story)

> **As a** відвідувач
> **I want** бачити сторінку в каноні C3: шапку-герой, картки, власні шрифти, на телефоні й на десктопі
> **So that** сторінка виглядає завершеною й викликає довіру, щоб нею ділитися
>
> — `spec.md §4, US-01, verbatim` · full text: [spec.md](../spec.md)

Сторінка складається в розкладку C3 на телефоні й на десктопі.

## Inlined context

> - **`App`** — оболонка C3: шапка `hero` з `h1` «Make a QR code», підзаголовком і карткою поля вмісту; картка прев'ю — названа область «Preview» (`tabindex="-1"`) з квадратом, діями й слотом попередження (ADR-0002); секція «Pick a look» (`h2`) з акордеонами «Colors» і «Shapes» (`h3`); рядок про приватність. Порядок DOM = порядок телефона (AC-02, AC-13). На `≥ 48rem` — дві колонки в межах `--content-max`, що заходять на шапку на −48px; ліворуч картка, праворуч «Pick a look». `App` тримає стан відкритого акордеона, складає підсумки й слоти смужки, викликає `useDownloadController` і `holdScrollAnchor`. Області `warning` / `settings` / `actions` v1, `--actions-height` і вимір дій зникають.
>
> — `sad.md §5, «App», verbatim` · full text: [sad.md](../sad.md)

> - **Порядок у картці прев'ю:** квадрат прев'ю → дії завантаження (з рядком стану) → слот попередження. Порядок DOM той самий, тож зчитувач і Tab ідуть у видимому порядку (AC-02, AC-13). Слот без причин має нульову висоту.
>
> — `adr/0002-place-warning-below-download-actions-and-hold-scroll-anchor.md §Decision outcome, «Порядок у картці прев'ю», verbatim` · full text: [0002-place-warning-below-download-actions-and-hold-scroll-anchor.md](../adr/0002-place-warning-below-download-actions-and-hold-scroll-anchor.md)

> - **Десктоп (`≥ 48rem`):** картка — ліворуч, під нею в колонці нічого немає, тож зростання картки нічого не зсуває. Права колонка («Pick a look») від картки не залежить.
>
> — `adr/0002-place-warning-below-download-actions-and-hold-scroll-anchor.md §Decision outcome, «Десктоп», verbatim` · full text: [0002-place-warning-below-download-actions-and-hold-scroll-anchor.md](../adr/0002-place-warning-below-download-actions-and-hold-scroll-anchor.md)

> - **Картка прев'ю** — `--surface`, `--radius-panel`, `--shadow-panel`, відступи `--space-18`, проміжок
> `--space-14`, не ширша за `--preview-max`. Заходить на шапку на `--space-48`.
>
> — `screens.md §SCR-01 «Вигляд», Картка прев'ю, verbatim` · full text: [screens.md](../screens.md)

> - **Рядок про приватність** — `caption` 13px, `--muted`, іконка `lock`.
>
> — `screens.md §SCR-01 «Вигляд», Рядок про приватність, verbatim` · full text: [screens.md](../screens.md)

> **Hard rule:**
>
> Усі поведінкові перевірки тестів v1 лишаються дослівними. Змінювати тести дозволено трьома способами, і кожна зміна йде окремим комітом **до** коду, який її потребує: (1) крок «відкрити акордеон» перед дією в налаштуваннях стилю; (2) заміна перевірок розкладки, тобто лише геометрії й позицій (sticky-квадрат на телефоні, накладка попередження під ним, «дії завантаження внизу сторінки»), перевірками розкладки C3; (3) оновлення очікуваного значення там, де його прямо вимагає AC цього spec: текст заголовка сторінки й назви секцій (рішення «Тексти C3 дослівно»), рівні заголовків під акордеонами (AC-13), перелік кнопок разом із кнопками-заголовками акордеонів (смужка прев'ю до нього не додає нічого, AC-13), порядок елементів і переходів Tab (зокрема між акордеонами) там, де його вимагають AC-02, AC-03 і AC-13. … Перевірки доступності (axe), доступні назви й стани елементів, оголошення зчитувача, приватність, політика безпеки сторінки й стабільність розкладки ніколи не вважаються «розкладкою»: їх не видаляють і не послаблюють, навіть якщо вони лежать в одному файлі з перевірками геометрії.
>
> — `spec.md §1, «Ворота «без регресій»», abridged` · full text: [spec.md](../spec.md)

> **Hard rule:**
>
> | R4. Тести v1 на правила згортання попередження (`COLLAPSES_WARNING`, `useCollapseWarningWhileVisible`, `--warning-collapsed-height`), які скасовує ADR-0001, можуть бути просто видалені, що виглядатиме як послаблення воріт | Medium | Кожну таку перевірку замінює перевірка розкладки C3 (вид 2 воріт: попередження під смужкою не перекриває елемент у фокусі, AC-08) окремим комітом до коду; tasks і опис PR перелічують їх поіменно. Перевірки доступності й оголошень у тих самих файлах лишаються | Fedichkin Denis |
>
> — `sad.md §11, R4, verbatim` · full text: [sad.md](../sad.md)

**Стани екрана SCR-01, які будує чи перевіряє задача:**

| State | Trigger / condition | Components (from the inventory) | Source-ref |
|---|---|---|---|
| default · phone | `< 48rem`: відкриття, перезавантаження чи нове відкриття, зокрема іншою людиною. Поле порожнє, прев'ю — демо-код зі стрічкою «Example», PNG і SVG недоступні з причиною «Type some text first to download your code.», стиль за замовчуванням, «Colors» відкрито, «Shapes» згорнуто. Смужки прев'ю немає, поки квадрат хоч частково на екрані або ще нижче екрана. Слотів майбутніх кроків немає. AC-02, AC-03, AC-12, AC-14; Flow 3 (`else` телефон), Flow 9 (`alt`) | Hero shell, MainInput, QRPreview, DownloadActions, Accordion, SwatchPicker, Button, Icon | W1 |
| default · desktop | `≥ 48rem`: той самий вміст у двох колонках під шапкою. Смужки прев'ю немає ніколи. AC-01; Flow 3 (`alt` від 48rem) | ті самі, що в `default · phone` | W2 |

— `screens.md §SCR-01, states default · phone, default · desktop, verbatim` · full text: [screens.md](../screens.md)

**Стан коду на момент розбиття (`9e6d196`):**

- Вид 2 (геометрія), замінити: `e2e/colors-a11y.spec.ts:91, 118, 158`; `e2e/dot-shape-a11y.spec.ts:230, 244`; `e2e/eye-style-a11y.spec.ts:261, 274`; у `e2e/readability-a11y.spec.ts` — `:276` (код і банер разом на екрані), згорнутий список у `expectFocusedSwatchClear` (`:104-111`), «дії внизу сторінки» в `expectDownloadsClear` (`:121-134`) і запасний токен висоти у `:419`; `src/app/App.test.tsx:989-1047`; `collapse.test.tsx`; `ReadabilityWarning.test.tsx:220-377`; перевірка `--actions-block-size` у `tokens.test.ts`.
- Вид 3 (AC-02, AC-13), змінити порядок: `src/app/App.test.tsx:42-59, 410-421, 603-614, 782-798`; `e2e/dot-shape-a11y.spec.ts:51-53, 84-85`; `e2e/eye-style-a11y.spec.ts:97-98`; `e2e/colors-a11y.spec.ts:257-286`; `e2e/download-states.spec.ts:141-190`.
- Не чіпати змісту: `e2e/readability-a11y.spec.ts:135-136` (дерево доступності), `:164` (0 px зсуву), `:326` і `:395` (елемент у фокусі не перекрито), `:334` (hex-поле видно), `:356` (попередження доступне при фокусі в hex-полі), усі axe та оголошення.

**Fallback:** якщо зрізу бракує або він суперечить коду, відкрий названий файл повністю ([spec.md](../spec.md) · [sad.md](../sad.md) · [screens.md](../screens.md) · [adr/](../adr/)) і дій за ним. Не вигадуй.

## Data delta

No DB changes.

## API contract

Internal — no API surface.

## Acceptance criteria

Межа задачі: Акордеони з AC-01 і AC-02 додає T16, смужку — T17.

### AC-01 — happy path

> **Given** відвідувач відкрив сторінку на планшеті чи десктопі (двоколонкова розкладка)
> **When** сторінка завантажилася
> **Then** зверху — теракотова шапка-герой із заголовком «Make a QR code», підзаголовком «Paste a link or fill in a form, pick a look, download. Free, private, no sign-up.» і карткою поля вмісту. Під шапкою дві колонки: ліворуч картка прев'ю (прев'ю, місце попередження про читабельність, дії завантаження SVG і PNG), праворуч секція «Pick a look» з акордеонами «Colors» (відкритий) і «Shapes» і рядок «Runs in your browser. Nothing is uploaded.». Текст набрано шрифтом Onest, заголовки — Unbounded, кольори інтерфейсу — з канону C3. Перемикача мови, ряду типів вмісту, лічильника місця, плиток пресетів, акордеонів «Logo» і «Frame», блоку «Size for print», дій «Copy image» і «Share» немає ні на екрані, ні для зчитувача екрана. Смужки прев'ю на такому екрані немає
>
> — `spec.md §5, AC-01, verbatim` · full text: [spec.md](../spec.md)

### AC-02 — happy path

> **Given** відвідувач відкрив сторінку на телефоні в портретній орієнтації (360×640)
> **When** сторінка завантажилася і він гортає її згори донизу
> **Then** усе стоїть в одну колонку в такому порядку: шапка з карткою поля вмісту → картка прев'ю з діями завантаження → «Pick a look» → акордеони «Colors» і «Shapes» → рядок про приватність. Порядок переходу фокуса клавішею Tab збігається з видимим порядком. Поки прев'ю (квадрат коду в картці) видно на екрані хоч частково, смужки прев'ю немає
>
> — `spec.md §5, AC-02, verbatim` · full text: [spec.md](../spec.md)

## Checklist

- [x] Коміт 1: заміни виду 2, у тілі — «стара перевірка → нова» поіменно. Коміт 2: зміни виду 3 з AC. Коміт 3: код.
- [x] Картка — область «Preview» з `tabindex="-1"`: квадрат → дії → попередження; один `useDownloadController` в `App`.
- [x] Сітка: одна колонка; від `48rem` дві в межах `--content-max`, колонки заходять на шапку на `--space-48`, заголовок «Pick a look» — нижче шапки.
- [x] Видалити sticky-правила, `collapse.ts`, `--actions-height`, `--actions-block-size`, `--warning-height`, `--warning-collapsed-height`.
- [x] Рядок про приватність з іконкою `lock`. Прибрати `--v1-*` з `App.module.css`.

## Edge cases

| Case | Behaviour |
|---|---|
| Чотири причини на десктопі | картка росте вниз, код і дії не зсуваються |
| Без причин | слот попередження нульової висоти |
| Ширина рівно 48rem | дві колонки |
| Слоти майбутніх кроків | їх немає ні на екрані, ні в дереві доступності |

## Definition of Done

- [x] `App.test.tsx`: порядок DOM поле → PNG → SVG → «Pick a look» → приватність, область «Preview»
- [x] 0 px зсуву коду й дій на 360×640 і 1280×800 (`e2e/readability-a11y.spec.ts:164`)
- [x] Кожну прибрану перевірку геометрії замінено, перелік у тілі коміту
- [x] Axe і оголошення зелені без змін
- [x] Кожен Hard rule вище й далі виконується
- [x] `pnpm typecheck`, `pnpm lint`, `pnpm format:check` чисті
