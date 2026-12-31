---
id: T16
title: "Поставити кольори й форми в акордеони «Colors» і «Shapes» з живими підсумками"
layer: "wiring"
deps: ["T2", "T6", "T7", "T13", "T15"]
blocks: ["T17"]
acs: ["AC-03", "AC-04"]
files_hint: ["src/app/App.tsx", "src/app/App.module.css", "src/app/App.test.tsx", "src/features/colors/ColorSettings.tsx", "src/features/colors/ColorSettings.test.tsx", "e2e/support/accordion.ts", "e2e/accordions.spec.ts", "e2e/a11y-layout.spec.ts", "e2e/live-preview.spec.ts"]
owner: "Fedichkin Denis"
estimate: "M"
context_budget: "M"
status: "done"
step: "COMMIT"
---

# T16 — Поставити кольори й форми в акордеони «Colors» і «Shapes» з живими підсумками

## Place in the sequence

- **Blocked by:** T2 — Додати в тести v1 крок «відкрити акордеон» і стійкі до вигляду пошуки кнопок, T6 — Перевести `ShapeOptions`, `DotShapeSettings` і `EyeShapeSettings` на пілюлі C3 і нові рівні заголовків, T7 — Надати `ColorSettings` вигляд SwatchPicker C3 і віддати дані підсумку «Colors», T13 — Створити `Accordion` і `holdScrollAnchor` у `src/app`, T15 — Перебудувати оболонку `App`: картка прев'ю, дві колонки, «Pick a look», рядок про приватність · **Blocks:** T17 — Підключити смужку прев'ю в `App`: слоти, повернення до картки, утримання якоря · **Wave:** 6. Після оболонки T15 і готових панелей. Наступна в тому самому `App.tsx` — T17.
- **Lane:** own lane (перетини файлів з іншими задачами вже впорядковано через `deps`).

## Why (user story)

> **As a** відвідувач
> **I want** щоб кольори й форми були в акордеонах «Colors» і «Shapes» з підсумком поточного вибору
> **So that** налаштування компактні, а поточний стиль видно без розгортання
>
> — `spec.md §4, US-02, verbatim` · full text: [spec.md](../spec.md)

Налаштування стають компактними, а поточний стиль видно в заголовках.

## Inlined context

> - Стан — `openId: 'colors' | 'shapes' | null` у `App` (`useState`, початково `'colors'`). Натискання закритого пункту відкриває його й закриває інший, натискання відкритого згортає його, і тоді закриті обидва. Стан ніде не зберігається (AC-14).
>
> — `adr/0007-keep-collapsed-accordion-panels-mounted-under-native-button-headers.md §Decision outcome, «Стан», verbatim` · full text: [0007-keep-collapsed-accordion-panels-mounted-under-native-button-headers.md](../adr/0007-keep-collapsed-accordion-panels-mounted-under-native-button-headers.md)

> - Перед зміною `openId` `App` викликає `holdScrollAnchor` з натиснутою кнопкою як якорем (ADR-0002).
>
> — `adr/0007-keep-collapsed-accordion-panels-mounted-under-native-button-headers.md §Decision outcome, «Перед зміною openId», verbatim` · full text: [0007-keep-collapsed-accordion-panels-mounted-under-native-button-headers.md](../adr/0007-keep-collapsed-accordion-panels-mounted-under-native-button-headers.md)

> - Рівні заголовків усередині панелей задають пропси фіч: `ColorSettings` не має власного заголовка; `DotShapeSettings` — рівень 4; `EyeShapeSettings` — «Corner eyes» рівня 4 з групами рівня 5.
>
> — `adr/0007-keep-collapsed-accordion-panels-mounted-under-native-button-headers.md §Decision outcome, «Рівні заголовків», verbatim` · full text: [0007-keep-collapsed-accordion-panels-mounted-under-native-button-headers.md](../adr/0007-keep-collapsed-accordion-panels-mounted-under-native-button-headers.md)

> **Hard rule:**
>
> | Стабільність розкладки під час взаємодії | 0 CSS-пікселів зсуву коду в прев'ю й дій завантаження при появі й зникненні смужки прев'ю, попередження й пояснень біля полів; натиснутий заголовок акордеона зсувається на екрані ≤ 1 CSS-піксель (AC-03); CLS під час взаємодії = 0, як у v1 | e2e: межі елементів до й після зміни + спостерігач зсувів розкладки |
>
> — `spec.md §6, «Стабільність розкладки під час взаємодії», verbatim` · full text: [spec.md](../spec.md)

> **Hard rule:**
>
> Усі поведінкові перевірки тестів v1 лишаються дослівними. Змінювати тести дозволено трьома способами, і кожна зміна йде окремим комітом **до** коду, який її потребує: (1) крок «відкрити акордеон» перед дією в налаштуваннях стилю; (2) заміна перевірок розкладки, тобто лише геометрії й позицій (sticky-квадрат на телефоні, накладка попередження під ним, «дії завантаження внизу сторінки»), перевірками розкладки C3; (3) оновлення очікуваного значення там, де його прямо вимагає AC цього spec: текст заголовка сторінки й назви секцій (рішення «Тексти C3 дослівно»), рівні заголовків під акордеонами (AC-13), перелік кнопок разом із кнопками-заголовками акордеонів (смужка прев'ю до нього не додає нічого, AC-13), порядок елементів і переходів Tab (зокрема між акордеонами) там, де його вимагають AC-02, AC-03 і AC-13. … Перевірки доступності (axe), доступні назви й стани елементів, оголошення зчитувача, приватність, політика безпеки сторінки й стабільність розкладки ніколи не вважаються «розкладкою»: їх не видаляють і не послаблюють, навіть якщо вони лежать в одному файлі з перевірками геометрії.
>
> — `spec.md §1, «Ворота «без регресій»», abridged` · full text: [spec.md](../spec.md)

**Стани екрана SCR-01, які будує чи перевіряє задача:**

| State | Trigger / condition | Components (from the inventory) | Source-ref |
|---|---|---|---|
| accordion · shapes-open | Натиснуто «Shapes»: відкрито «Shapes», «Colors» згорнуто. Натиснутий заголовок зсувається на екрані ≤ 1px, фокус лишається на ньому. Панель «Colors» прихована, але змонтована: набраний hex і пояснення збережено. AC-03, AC-04, AC-13; Flow 4, Flow 8 | Accordion, ShapeOption, Icon | W4 |
| accordion · all-collapsed | Натиснуто заголовок відкритого акордеона: закриті обидва, підсумки видно. Spec §1 «Акордеони»; Flow 4 (`opt`) | Accordion | W4 (фрагмент) |
| success · style-applied | Застосовано колір чи форму зразком, hex-кодом, системним вибором, «Reset colors» чи «Swap colors». В одному оновленні змінюються прев'ю, підсумок у заголовку акордеона, мініатюра смужки й попередження. Рядок стану з попереднім результатом очищується, як у v1. AC-03, AC-05; Critical flow 1, Flow 4 | QRPreview, Accordion, SwatchPicker, ShapeOption | W2 («Colors»), W4 («Shapes») |

— `screens.md §SCR-01, states accordion · shapes-open, accordion · all-collapsed, success · style-applied, verbatim` · full text: [screens.md](../screens.md)

**Стан коду на момент розбиття (`9e6d196`):**

- Вид 3: рівень «Colors» 2 → 3 (AC-13) у `src/app/App.test.tsx:413` і `ColorSettings.test.tsx:112`; перелік кнопок із «Colors» і «Shapes» (AC-13) в `e2e/a11y-layout.spec.ts:84-89` і `e2e/live-preview.spec.ts:74-79`; зупинки Tab на заголовках у файлах з T15.
- Єдине зображення коду (`e2e/a11y-layout.spec.ts:102`) лишається.

**Fallback:** якщо зрізу бракує або він суперечить коду, відкрий названий файл повністю ([spec.md](../spec.md) · [sad.md](../sad.md) · [screens.md](../screens.md) · [adr/](../adr/)) і дій за ним. Не вигадуй.

## Data delta

No DB changes.

## API contract

Internal — no API surface.

## Acceptance criteria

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

## Checklist

- [x] Коміт тестів виду 3, потім код.
- [x] `openId` у `useState`, початково `'colors'`; ніде не зберігається.
- [x] Підсумки з експортів `colors`, `dot-shape`, `eye-shape` у тому самому рендері, що й прев'ю.
- [x] `holdScrollAnchor` на натиснутому заголовку в `useLayoutEffect`.
- [x] Прибрати `h2` «Colors» з `ColorSettings`; у помічнику T2 відсутній акордеон тепер помилка.
- [x] `e2e/accordions.spec.ts`: зсув заголовка ≤ 1px на 360×640, 390×844 і 1280×800, підсумки, збережений «12345g».

## Edge cases

| Case | Behaviour |
|---|---|
| «12345g» і згортання «Colors» | після відкриття той самий текст і пояснення |
| «Shapes» натиснуто внизу довгої сторінки | заголовок на місці, доки вистачає висоти сторінки |
| Повернення з bfcache | акордеони як були, вміст порожній (`sad.md` §6 Flags) |
| Перезавантаження | знову відкрито «Colors» |

## Definition of Done

- [x] `e2e/accordions.spec.ts` зелений на трьох в'юпортах
- [x] `App.test.tsx`: підсумки змінюються в одному оновленні з прев'ю
- [x] Усі e2e форм зелені з кроком «відкрити акордеон»
- [x] Кожен Hard rule вище й далі виконується
- [x] `pnpm typecheck`, `pnpm lint`, `pnpm format:check` чисті
