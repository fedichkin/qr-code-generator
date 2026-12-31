# Tracker — c3-redesign

> Status of every task in the epic. `implement` updates **Status** and **Step** after every
> subagent it runs (and commits them with the task), so this table shows where the run is right now.
> Status: `todo` · `in_progress` · `blocked` · `review` · `done`.
> Step: `SELECT` · `RED` · `GREEN` · `REFACTOR` · `GATE` · `REVIEW` · `COMMIT` (`—` before the task starts).
> A `blocked` row carries its reason in Step, e.g. `GATE — lint red after 3 retries`.

| # | Task | Layer | Owner | Estimate | Blocked by | Status | Step |
|---|---|---|---|---|---|---|---|
| T1 | Зняти еталонні SVG і PNG зі збірки v1 і додати e2e порівняння з ними | tests | Fedichkin Denis | M | — | done | COMMIT |
| T2 | Додати в тести v1 крок «відкрити акордеон» і стійкі до вигляду пошуки кнопок | tests | Fedichkin Denis | M | — | done | COMMIT |
| T3 | Перенести токени C3 у `tokens.css` і додати тест відповідності та сканер прямих значень | ui | Fedichkin Denis | M | T1 | done | COMMIT |
| T4 | Підключити Onest і Unbounded із власної збірки з preload латиниці | infra | Fedichkin Denis | M | T3 | done | COMMIT |
| T5 | Створити примітиви C3 `Button` та `Icon` у `src/shared/ui` | ui | Fedichkin Denis | S | T3 | done | COMMIT |
| T6 | Перевести `ShapeOptions`, `DotShapeSettings` і `EyeShapeSettings` на пілюлі C3 і нові рівні заголовків | ui | Fedichkin Denis | M | T2, T3 | done | COMMIT |
| T7 | Надати `ColorSettings` вигляд SwatchPicker C3 і віддати дані підсумку «Colors» | ui | Fedichkin Denis | M | T3, T5 | done | COMMIT |
| T8 | Побудувати шапку-герой із карткою поля MainInput | ui | Fedichkin Denis | M | T2, T3 | done | COMMIT |
| T9 | Винести стан завантаження з `DownloadActions` у хук `useDownloadController` | ui | Fedichkin Denis | M | T1 | done | COMMIT |
| T10 | Надати `DownloadActions` вигляд C3 (PNG, потім SVG) і додати `BarPngAction` | ui | Fedichkin Denis | M | T2, T5, T9 | done | COMMIT |
| T11 | Перевести `QrPreview` на вигляд C3 і додати `variant="thumbnail"` | ui | Fedichkin Denis | S | T3 | done | COMMIT |
| T12 | Надати `ReadabilityWarning` вигляд WarningPanel і додати `WarningSummary` | ui | Fedichkin Denis | S | T3, T5 | done | COMMIT |
| T13 | Створити `Accordion` і `holdScrollAnchor` у `src/app` | ui | Fedichkin Denis | M | T5 | done | COMMIT |
| T14 | Створити фічу `preview-bar` як оболонку зі слотами | ui | Fedichkin Denis | M | T3 | done | COMMIT |
| T15 | Перебудувати оболонку `App`: картка прев'ю, дві колонки, «Pick a look», рядок про приватність | wiring | Fedichkin Denis | M | T8, T10, T11, T12, T14 | done | COMMIT |
| T16 | Поставити кольори й форми в акордеони «Colors» і «Shapes» з живими підсумками | wiring | Fedichkin Denis | M | T2, T6, T7, T13, T15 | done | COMMIT |
| T17 | Підключити смужку прев'ю в `App`: слоти, повернення до картки, утримання якоря | wiring | Fedichkin Denis | M | T10, T11, T12, T13, T14, T16 | done | COMMIT |
| T18 | Перевірити в e2e перекриття фокуса, оголошення й затримку зі смужкою прев'ю | tests | Fedichkin Denis | M | T17 | done | COMMIT |
| T19 | Перевірити в e2e сторінку C3: клавіатура, axe, приватність, CLS завантаження | tests | Fedichkin Denis | M | T4, T17 | done | COMMIT |
| T20 | Видалити перехідні токени v1 і звести `docs/design-system.md` до коду C3 | ui | Fedichkin Denis | S | T4, T17 | done | COMMIT |
| T21 | Утримати натиснутий заголовок акордеона на місці й показати попередження під смужкою на низькому екрані | ui | Fedichkin Denis | M | — | done | COMMIT |
| T22 | Не губити дотик, коли незастосований hex-код викликає попередження | ui | Fedichkin Denis | M | — | done | COMMIT |
| T23 | Привести панель «Colors» до макета: рядок на групу, кружечок «+», компактне поле hex | ui | Fedichkin Denis | M | T22 | done | COMMIT |
| T24 | Привести панель «Shapes» до макета: рядок на групу, мініатюра з п'яти крапок, без позначки на пілюлі | ui | Fedichkin Denis | S | T23 | done | COMMIT |
| T25 | Вирівняти оболонку сторінки за макетом: ширина 1080px, відступи шапки, рядок про приватність | ui | Fedichkin Denis | S | T21 | done | COMMIT |
| T26 | Розширити перевірку прямих значень на розмір, накреслення й інтерліньяж шрифту | tests | Fedichkin Denis | S | T23, T24, T25 | done | COMMIT |
| T27 | Закрити прогалини в тестах, знайдені рев'ю | tests | Fedichkin Denis | S | T21, T23, T24 | done | COMMIT |
| T28 | Оновити канон і повторити порівняння сторінки з макетом | ui | Fedichkin Denis | S | T23, T24, T25, T26, T27 | done | COMMIT |
| T29 | Утримати заголовок акордеона, коли під сторінкою вже є запас висоти, і прибирати цей запас після повторного відкриття | ui | Fedichkin Denis | S | — | done | COMMIT |
| T30 | Застосовувати набраний hex-код до натиснутої дії, не губити дотик і не зсувати натиснутий заголовок | ui | Fedichkin Denis | M | T29 | done | COMMIT |
| T31 | Не показувати смужку прев'ю під пальцем, поки не завершилося натискання | ui | Fedichkin Denis | S | T30 | done | COMMIT |
| T32 | Не накладати назву групи кольору на перший зразок при збільшених інтервалах тексту | ui | Fedichkin Denis | S | — | done | COMMIT |
| T33 | Навчити перевірку прямих значень бачити calc(), вкладені var() і власні змінні модулів | tests | Fedichkin Denis | S | T32 | done | COMMIT |
| T34 | Звести ADR-0002, sad.md, screens.md і design-system.md до коду | ui | Fedichkin Denis | S | T29, T30, T31, T32, T33 | done | COMMIT |
| T35 | Утримати код і дії, коли попередження зникає внизу сторінки, і рахувати запас від більшої висоти екрана | ui | Fedichkin Denis | M | — | done | COMMIT |
| T36 | Не повертати смужку прев'ю, поки вона закривала б елемент у фокусі | ui | Fedichkin Denis | M | — | done | COMMIT |
| T37 | Показати елемент у фокусі повністю, коли зміна кольору сама викликала попередження | ui | Fedichkin Denis | M | T35, T36 | done | COMMIT |
| T38 | Вмістити текст відмови в смужці на 320px з інтервалами WCAG 1.4.12 | ui | Fedichkin Denis | S | T37 | done | COMMIT |
| T39 | Навчити перевірку прямих значень читати оголошення після вкладеного блоку й не чіпати !important та env() | tests | Fedichkin Denis | S | — | done | COMMIT |
| T40 | Звести ADR-0002, sad.md, screens.md і design-system.md до коду після третього рев'ю | ui | Fedichkin Denis | S | T35, T36, T37, T38, T39 | done | COMMIT |
| T41 | Закріпити тестами, що сторінка не стрибає, поки смужка прев'ю чекає | tests | Fedichkin Denis | S | — | done | COMMIT |
| T42 | Не зсувати елемент, якого нове попередження не закриває | ui | Fedichkin Denis | S | T41 | done | COMMIT |
| T43 | Не закривати торкнутий елемент і там, де дотик не дає фокуса (Safari) | ui | Fedichkin Denis | M | T42 | done | COMMIT |
| T44 | Не додавати запас висоти, коли сторінка коротша за екран | ui | Fedichkin Denis | S | — | done | COMMIT |
| T45 | Показати очікування смужки прев'ю в screens.md і Flow 5 та звести документи до коду після четвертого рев'ю | ui | Fedichkin Denis | S | T41, T42, T43, T44 | done | COMMIT |
| T46 | Закріпити тестами, що дотик до смужки, набір у полі й давніший дотик не зсувають сторінку | tests | Fedichkin Denis | S | — | done | COMMIT |
| T47 | Не закривати торкнутий елемент, коли фокус лишається в текстовому полі | ui | Fedichkin Denis | M | T46 | done | COMMIT |
| T48 | Звести документи до коду після п'ятого рев'ю | ui | Fedichkin Denis | S | T46, T47 | done | COMMIT |
| T49 | Закріпити тестами дотик до поля hex, набір у ньому й вихід із нього | tests | Fedichkin Denis | S | — | done | COMMIT |
| T50 | Не зсувати сторінку, поки фокус у полі hex, і не закривати торкнутий елемент після виходу з нього | ui | Fedichkin Denis | M | T49 | done | COMMIT |
| T51 | Звести документи до коду після шостого рев'ю | ui | Fedichkin Denis | S | T49, T50 | done | COMMIT |
| T52 | Назвати в документах виняток для самого поля hex після сьомого рев'ю | ui | Fedichkin Denis | S | T51 | done | COMMIT |

**Total:** 52 tasks, up to ~40 person-days (S ≤ 0.5, M ≤ 1).
