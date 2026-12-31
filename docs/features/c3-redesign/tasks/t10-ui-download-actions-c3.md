---
id: T10
title: "Надати `DownloadActions` вигляд C3 (PNG, потім SVG) і додати `BarPngAction`"
layer: "ui"
deps: ["T2", "T5", "T9"]
blocks: ["T15", "T17"]
acs: ["AC-07", "AC-12"]
files_hint: ["src/features/download-qr/", "e2e/a11y-layout.spec.ts", "e2e/live-preview.spec.ts", "e2e/download-states.spec.ts", "e2e/eye-style-a11y.spec.ts", "e2e/colors-a11y.spec.ts", "e2e/readability-a11y.spec.ts"]
owner: "Fedichkin Denis"
estimate: "M"
context_budget: "M"
status: "done"
step: "COMMIT"
---

# T10 — Надати `DownloadActions` вигляд C3 (PNG, потім SVG) і додати `BarPngAction`

## Place in the sequence

- **Blocked by:** T2 — Додати в тести v1 крок «відкрити акордеон» і стійкі до вигляду пошуки кнопок, T5 — Створити примітиви C3 `Button` та `Icon` у `src/shared/ui`, T9 — Винести стан завантаження з `DownloadActions` у хук `useDownloadController` · **Blocks:** T15 — Перебудувати оболонку `App`: картка прев'ю, дві колонки, «Pick a look», рядок про приватність, T17 — Підключити смужку прев'ю в `App`: слоти, повернення до картки, утримання якоря · **Wave:** 4. Після `Button` (T5) і контролера (T9). Її результат розставляють T15 і T17.
- **Lane:** спільні файли з T6 (`e2e/eye-style-a11y.spec.ts`) — серіалізуються.

## Why (user story)

> **As a** відвідувач
> **I want** щоб на телефоні, поки я гортаю налаштування, зверху лишалася смужка прев'ю з живою мініатюрою, дією PNG і попередженням під нею
> **So that** наслідок кожного дотику видно одразу, а завантажити можна, не гортаючи назад
>
> — `spec.md §4, US-03, verbatim` · full text: [spec.md](../spec.md)

Дії завантаження виглядають як у C3, а смужка отримує готову кнопку PNG із тим самим станом.

## Inlined context

> - `DownloadActions` (картка) отримує контролер: дві кнопки C3 (іконка й формат під підписом «Download», доступні назви «Download PNG» / «Download SVG»), рядок стану з `aria-describedby` і **єдину** приховану live-область, як у кроці 3.
>
> — `adr/0006-share-one-download-controller-between-card-and-preview-bar.md §Decision outcome, «DownloadActions», verbatim` · full text: [0006-share-one-download-controller-between-card-and-preview-bar.md](../adr/0006-share-one-download-controller-between-card-and-preview-bar.md)

> - `BarPngAction` (смужка) отримує той самий контролер: кнопка PNG з тим самим видимим підписом і текст стану під нею. Live-області немає, доступної назви не потрібно (смужка `aria-hidden`, ADR-0001).
>
> — `adr/0006-share-one-download-controller-between-card-and-preview-bar.md §Decision outcome, «BarPngAction», verbatim` · full text: [0006-share-one-download-controller-between-card-and-preview-bar.md](../adr/0006-share-one-download-controller-between-card-and-preview-bar.md)

> 2. **Порядок дій завантаження — PNG, потім SVG**, у розмітці, на екрані й для Tab (AC-02, AC-12).
> Очікуваний порядок у тестах v1 змінюється як вид 3 воріт, окремим комітом до коду.
>
> — `screens.md §Source «Рішення власника», 2 «Порядок дій завантаження», verbatim` · full text: [screens.md](../screens.md)

> - **DownloadActions** — підпис «Download» (13px/600, `--muted`, по центру), дві рівні кнопки `lg` 52px:
> PNG `primary`, SVG `outline`, іконка `download` 18px. Недоступна — `aria-disabled`, прозорість 0.45.
> Рядок стану — 14px, по центру, мінімум 42px (два рядки): причина й підтвердження `--muted`, помилка
> `--danger`.
>
> — `screens.md §SCR-01 «Вигляд», DownloadActions, verbatim` · full text: [screens.md](../screens.md)

> **Hard rule:**
>
> Усі поведінкові перевірки тестів v1 лишаються дослівними. Змінювати тести дозволено трьома способами, і кожна зміна йде окремим комітом **до** коду, який її потребує: (1) крок «відкрити акордеон» перед дією в налаштуваннях стилю; (2) заміна перевірок розкладки, тобто лише геометрії й позицій (sticky-квадрат на телефоні, накладка попередження під ним, «дії завантаження внизу сторінки»), перевірками розкладки C3; (3) оновлення очікуваного значення там, де його прямо вимагає AC цього spec: текст заголовка сторінки й назви секцій (рішення «Тексти C3 дослівно»), рівні заголовків під акордеонами (AC-13), перелік кнопок разом із кнопками-заголовками акордеонів (смужка прев'ю до нього не додає нічого, AC-13), порядок елементів і переходів Tab (зокрема між акордеонами) там, де його вимагають AC-02, AC-03 і AC-13. … Перевірки доступності (axe), доступні назви й стани елементів, оголошення зчитувача, приватність, політика безпеки сторінки й стабільність розкладки ніколи не вважаються «розкладкою»: їх не видаляють і не послаблюють, навіть якщо вони лежать в одному файлі з перевірками геометрії.
>
> — `spec.md §1, «Ворота «без регресій»», abridged` · full text: [spec.md](../spec.md)

**Стани екрана SCR-01, які будує чи перевіряє задача:**

| State | Trigger / condition | Components (from the inventory) | Source-ref |
|---|---|---|---|
| loading · preparing | Готується PNG (до 5 с): дії в картці й у смужці `aria-disabled`, повторне натискання нічого не запускає, фокус лишається на кнопці, рядок стану порожній. Спінера немає. Flow 7 (`opt`) | DownloadActions, Button | W6a |
| success · downloaded | Файл передано браузеру: «PNG download started.» чи «SVG download started.» у рядку стану картки, одне оголошення з картки. AC-07, AC-09; Flow 7 | DownloadActions | W6b |
| error · png-failed | PNG не створено або минуло 5 с: «Couldn't create the PNG. Try again or download the SVG.» кольором `--danger`, файлу немає, дії знову доступні. AC-07; Flow 7 (`else`) | DownloadActions | W6c |
| bar · unavailable (phone) | Смужку видно, код демо, застарілий чи його немає: мініатюра в тому самому стані, PNG недоступна, під нею та сама причина, що в картці. Дотик до PNG нічого не робить. AC-07, AC-11; Flow 6 (`opt`) | StickyPreviewBar, QRPreview, Button | W8b |
| bar · download-result (phone) | PNG натиснуто в смужці або в картці: під PNG у смужці той самий текст, що в рядку стану картки (зокрема помилка кольором `--danger`). Оголошення одне, з картки. Поки PNG готується, кнопка `aria-disabled`, текст порожній. AC-07; Critical flow 2, Flow 7 | StickyPreviewBar, DownloadActions | W8c |

— `screens.md §SCR-01, states loading · preparing, success · downloaded, error · png-failed, bar · unavailable (phone), bar · download-result (phone), verbatim` · full text: [screens.md](../screens.md)

**Стан коду на момент розбиття (`9e6d196`):**

- Порядок PNG → SVG змінює очікувані значення (вид 3, AC-12 і AC-02): `e2e/a11y-layout.spec.ts:84-89`, `e2e/live-preview.spec.ts:74-79`, `e2e/download-states.spec.ts:141-190`, `e2e/eye-style-a11y.spec.ts:97-98`, `e2e/colors-a11y.spec.ts:257-286`. Видимий текст кнопок стає «PNG» і «SVG», доступні назви лишаються.
- `e2e/readability-a11y.spec.ts:205-232` іде Tab до «Download PNG». Після зміни порядку зупинка має бути на останній кнопці, інакше цикл перевірить менше, ніж у v1.

**Fallback:** якщо зрізу бракує або він суперечить коду, відкрий названий файл повністю ([spec.md](../spec.md) · [sad.md](../sad.md) · [screens.md](../screens.md) · [adr/](../adr/)) і дій за ним. Не вигадуй.

## Data delta

No DB changes.

## API contract

Internal — no API surface.

## Acceptance criteria

Межа задачі: З AC-12 тут підпис і доступні назви кнопок, з AC-07 — кнопка для смужки без оголошень.

### AC-07 — cross-context

> **Given** відвідувач на телефоні бачить смужку прев'ю
> **When** він торкається дії PNG у смужці, коли прев'ю показує актуальний код, а потім очищає поле вмісту (демо-код) і торкається її знову
> **Then** для актуального коду смужка дає той самий завантажений файл, що й дія PNG у картці прев'ю (те саме фіксоване ім'я й той самий вміст файлу). Результат завантаження («почалося» чи помилка кроку 3) відвідувач бачить, не гортаючи назад до картки: той самий текст стоїть під дією PNG у смужці й зникає разом зі смужкою. Зчитувач чує результат один раз і лише з картки прев'ю, як у кроці 3; смужка нічого не оголошує. Для демо-коду, застарілого коду й «немає коду» дія PNG у смужці недоступна з тією самою причиною, що й дія в картці, як у кроці 3. Зчитувач екрана дії в смужці не чує й не плутає її з дією в картці: смужка прихована від зчитувача (AC-13), а причину недоступності він читає разом із назвою дії в картці, як у кроці 3
>
> — `spec.md §5, AC-07, verbatim` · full text: [spec.md](../spec.md)

### AC-12 — happy path

> **Given** відвідувач щойно відкрив сторінку з порожнім полем вмісту
> **When** він дивиться на прев'ю, а потім вводить у поле перший символ і далі друкує
> **Then** поки поле порожнє, прев'ю показує приглушений сірий демо-код зі стрічкою «Example», а дії завантаження недоступні з тією самою причиною, що у v1. Перший символ перетворює його на актуальний код у тому самому оновленні, і кожен наступний символ оновлює код наживо, без кнопки. На кнопках завантаження видно іконку й формат («PNG», «SVG») під підписом «Download», як у C3, а зчитувач називає їх, як у v1: «Download PNG» і «Download SVG». Усі інші тексти сторінки, крім чотирьох рядків C3 з §1 (заголовок, підзаголовок, «Pick a look», рядок про приватність), цього підпису й нових текстів, яких вимагають AC-03 і AC-05–AC-07 (назви акордеонів і їхні підсумки, назва смужки прев'ю «Your code», позначка «+N», назва області «Preview»), такі самі, як у v1
>
> — `spec.md §5, AC-12, verbatim` · full text: [spec.md](../spec.md)

## Checklist

- [x] Окремий коміт тестів з AC у повідомленні.
- [x] Підпис «Download», дві кнопки `lg` з іконкою й `aria-label` «Download PNG» / «Download SVG», рядок стану мінімум на два рядки, єдина live-область.
- [x] `BarPngAction`: приймає контролер, кнопка `primary` `md` «PNG» і текст стану; без live-області й без `aria-label`.
- [x] Прибрати `--v1-*` з модуля фічі.

## Edge cases

| Case | Behaviour |
|---|---|
| Дія недоступна | `aria-disabled`, причина читається через `aria-describedby` |
| Помилка PNG | текст `--danger` у картці й у смужці |
| PNG готується | обидві кнопки й кнопка смужки недоступні, рядок порожній |

## Definition of Done

- [x] `DownloadActions.test.tsx` зелений, змінено лише порядок кнопок, якщо його перевіряють
- [x] Тест `BarPngAction`: той самий текст, 0 live-областей
- [x] CLS = 0 у `e2e/download-a11y.spec.ts`
- [x] Кожен Hard rule вище й далі виконується
- [x] `pnpm typecheck`, `pnpm lint`, `pnpm format:check` чисті
