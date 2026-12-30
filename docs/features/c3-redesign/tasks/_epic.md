# Epic — c3-redesign

> **Spec:** [spec.md](../spec.md) · **Design:** [sad.md](../sad.md) · **Screens:** [screens.md](../screens.md) · **Data model:** N/A — схема не змінюється (`sad.md` §6 «Flags») · **API:** N/A — зовнішнього інтерфейсу немає ([api-sync-report.md](../contracts/api-sync-report.md)) · **ADRs:** [adr/](../adr/)

## Goal

Відвідувач на телефоні й на десктопі бачить сторінку в каноні C3 і не помічає жодної регресії: усе з v1 працює так само, а завантажені файли збігаються з файлами v1 (spec §2). Наступні кроки v2.0 будуються поверх одного набору токенів і спільних компонентів, без повторної стилізації.

## Scope

- **In:** `src/shared/styles` (токени, шрифти), `src/shared/ui` (`Button`, `Icon`, `ShapeOptions`), `src/app` (шапка, картка прев'ю, акордеони, утримання прокрутки), нова фіча `src/features/preview-bar`, вигляд C3 усіх наявних фіч, плагін `fontPreload`, e2e і `docs/design-system.md`.
- **Out:** нові функції та їхні заглушки, темна тема, код каталогу C3, зміна QR-коду, `src/core` і політики безпеки сторінки (spec §3, §6.1).

## Task map

```mermaid
flowchart LR
    T1["T1 tests: еталони v1"]
    T2["T2 tests: крок відкрити акордеон"]
    T3["T3 ui: токени C3"]
    T4["T4 infra: шрифти"]
    T5["T5 ui: Button, Icon"]
    T6["T6 ui: ShapeOptions"]
    T7["T7 ui: colors"]
    T8["T8 ui: шапка, MainInput"]
    T9["T9 ui: контролер завантаження"]
    T10["T10 ui: DownloadActions, BarPngAction"]
    T11["T11 ui: QrPreview"]
    T12["T12 ui: попередження"]
    T13["T13 ui: Accordion, якір"]
    T14["T14 ui: preview-bar"]
    T15["T15 wiring: оболонка C3"]
    T16["T16 wiring: акордеони в App"]
    T17["T17 wiring: смужка в App"]
    T18["T18 tests: e2e телефон"]
    T19["T19 tests: e2e сторінка"]
    T20["T20 ui: кінець токенів v1, канон"]

    T1 --> T3
    T3 --> T4
    T3 --> T5
    T2 --> T6
    T3 --> T6
    T3 --> T7
    T5 --> T7
    T2 --> T8
    T3 --> T8
    T1 --> T9
    T2 --> T10
    T5 --> T10
    T9 --> T10
    T3 --> T11
    T3 --> T12
    T5 --> T12
    T5 --> T13
    T3 --> T14
    T8 --> T15
    T10 --> T15
    T11 --> T15
    T12 --> T15
    T14 --> T15
    T2 --> T16
    T6 --> T16
    T7 --> T16
    T13 --> T16
    T15 --> T16
    T10 --> T17
    T11 --> T17
    T12 --> T17
    T13 --> T17
    T14 --> T17
    T16 --> T17
    T17 --> T18
    T4 --> T19
    T17 --> T19
    T4 --> T20
    T17 --> T20
```

**Хвилі:**

| Wave | Tasks |
|---|---|
| 1 | T1, T2 |
| 2 | T3, T9 |
| 3 | T4, T5, T6, T8, T11, T14 |
| 4 | T7, T10, T12, T13 |
| 5 | T15 |
| 6 | T16 |
| 7 | T17 |
| 8 | T18, T19, T20 |

**Спільні файли:** `src/app/App.tsx` змінюють по черзі T8 → T15 → T16 → T17. Задачі без прямої залежності, але зі спільними файлами, `implement` серіалізує: T1 і T2; T2 і T4; T4 і T15; T6 і T10; T6 і T15. Зміна типу `headingLevel` (`ShapeOptions` і дві фічі) складена в одну задачу T6, тому compile-coupled пар немає.

## Tasks

See [tracker.md](./tracker.md) for status. Machine contract: [tasks.json](../tasks.json).

| # | Task | Layer | Blocked by | DoD (short) |
|---|---|---|---|---|
| T1 | [Зняти еталонні SVG і PNG зі збірки v1 і додати e2e порівняння з ними](./t01-tests-e2e-v1-reference-files.md) | tests | — | `e2e/v1-reference.spec.ts` зелений на збірці v1 для SVG, PNG і розмітки прев'ю; фікстури `darwin/` і `linux/` — окремий коміт до коду кроку 8. |
| T2 | [Додати в тести v1 крок «відкрити акордеон» і стійкі до вигляду пошуки кнопок](./t02-tests-open-accordion-step.md) | tests | — | Увесь набір тестів v1 зелений на незміненому коді; у диффі лише крок «відкрити акордеон» і пошук елементів. |
| T3 | [Перенести токени C3 у `tokens.css` і додати тест відповідності та сканер прямих значень](./t03-ui-c3-tokens-and-guards.md) | ui | T1 | Тест відповідності `tokens.json` ↔ `tokens.css`, тест контрасту й сканер прямих значень зелені; e2e v1 без змін зелені. |
| T4 | [Підключити Onest і Unbounded із власної збірки з preload латиниці](./t04-infra-self-hosted-fonts.md) | infra | T3 | `e2e/fonts.spec.ts`: ≤ 100 kB шрифтів, кирилиця лише на вимогу, 0 сторонніх запитів; CSP-тести зелені. |
| T5 | [Створити примітиви C3 `Button` та `Icon` у `src/shared/ui`](./t05-ui-button-and-icon.md) | ui | T3 | Компонентні тести `Button` та `Icon` зелені; бюджет JS тримається. |
| T6 | [Перевести `ShapeOptions`, `DotShapeSettings` і `EyeShapeSettings` на пілюлі C3 і нові рівні заголовків](./t06-ui-shape-options-c3.md) | ui | T2, T3 | Групи форм мають рівні заголовків 4/4/5, пілюлі ≥ 44×44, назви форм експортовано; тести v1 зелені. |
| T7 | [Надати `ColorSettings` вигляд SwatchPicker C3 і віддати дані підсумку «Colors»](./t07-ui-colors-swatch-picker.md) | ui | T3, T5 | Тести `colors` v1 зелені без змін, тест підсумку покриває зразок, hex і «Same as module color». |
| T8 | [Побудувати шапку-герой із карткою поля MainInput](./t08-ui-hero-and-main-input.md) | ui | T2, T3 | Шапка з `h1` і підзаголовком дослівно, картка поля сталої висоти; тести `ContentInput` без змін зелені, axe чистий. |
| T9 | [Винести стан завантаження з `DownloadActions` у хук `useDownloadController`](./t09-ui-download-controller-hook.md) | ui | T1 | Усі тести `download-qr` кроку 3 зелені без змін; новий тест: два споживачі, один PNG, одне оголошення. |
| T10 | [Надати `DownloadActions` вигляд C3 (PNG, потім SVG) і додати `BarPngAction`](./t10-ui-download-actions-c3.md) | ui | T2, T5, T9 | PNG стоїть перед SVG, доступні назви v1 збережено; `BarPngAction` показує той самий стан без live-області. |
| T11 | [Перевести `QrPreview` на вигляд C3 і додати `variant="thumbnail"`](./t11-ui-qr-preview-card-and-thumbnail.md) | ui | T3 | `card` і `thumbnail` показують чотири стани; мініатюра без ролі й назви; демо й застарілий код не скануються. |
| T12 | [Надати `ReadabilityWarning` вигляд WarningPanel і додати `WarningSummary`](./t12-ui-warning-panel-and-summary.md) | ui | T3, T5 | `WarningSummary` дає повний текст для однієї причини й перше речення з «+N» для кількох; тести оголошень v1 без змін. |
| T13 | [Створити `Accordion` і `holdScrollAnchor` у `src/app`](./t13-ui-accordion-and-scroll-anchor.md) | ui | T5 | Компонентні тести `Accordion` (один відкритий, стан збережено, назва з підсумком) і юніт-тести `holdScrollAnchor` зелені. |
| T14 | [Створити фічу `preview-bar` як оболонку зі слотами](./t14-ui-preview-bar-shell.md) | ui | T3 | Компонентні тести смужки: поріг в обох напрямках, `aria-hidden`, `tabindex=-1`, `onShowPreview`, вимір висоти попередження. |
| T15 | [Перебудувати оболонку `App`: картка прев'ю, дві колонки, «Pick a look», рядок про приватність](./t15-wiring-c3-page-shell.md) | wiring | T8, T10, T11, T12, T14 | Порядок сторінки за AC-02, дві колонки від 48rem, 0 px зсуву коду й дій; кожну перевірку геометрії v1 замінено окремим комітом. |
| T16 | [Поставити кольори й форми в акордеони «Colors» і «Shapes» з живими підсумками](./t16-wiring-colors-shapes-accordions.md) | wiring | T2, T6, T7, T13, T15 | Один відкритий акордеон, живі підсумки, натиснутий заголовок зсувається ≤ 1px, «12345g» переживає згортання — `e2e/accordions.spec.ts`. |
| T17 | [Підключити смужку прев'ю в `App`: слоти, повернення до картки, утримання якоря](./t17-wiring-preview-bar-in-app.md) | wiring | T10, T11, T12, T13, T14, T16 | `e2e/preview-bar.spec.ts` на 360×640: поява за порогом, жива мініатюра, той самий PNG, повернення з фокусом на «Preview». |
| T18 | [Перевірити в e2e перекриття фокуса, оголошення й затримку зі смужкою прев'ю](./t18-tests-e2e-phone-bar-a11y-latency.md) | tests | T17 | Нові e2e: 0 перекритих елементів у фокусі, ≤ 1 оголошення за зміну, p95 ≤ 100 мс для мініатюри на 360×640. |
| T19 | [Перевірити в e2e сторінку C3: клавіатура, axe, приватність, CLS завантаження](./t19-tests-e2e-page-a11y-privacy-cls.md) | tests | T4, T17 | Нові e2e: порядок Tab і назви за AC-13, axe чистий, CLS завантаження ≤ 0,05, 0 сторонніх запитів і порушень CSP. |
| T20 | [Видалити перехідні токени v1 і звести `docs/design-system.md` до коду C3](./t20-ui-drop-v1-tokens-and-update-canon.md) | ui | T4, T17 | У `src` немає `--v1-*` (стереже тест), а компоненти C3 і відхилення записано в `docs/design-system.md` з `file:line`. |

**AC coverage:** AC-01 — T3, T8, T15, T19, T20 · AC-02 — T15, T19 · AC-03 — T2, T6, T7, T13, T16 · AC-04 — T13, T16 · AC-05 — T14, T17 · AC-06 — T12, T17, T18 · AC-07 — T9, T10, T17, T18 · AC-08 — T14, T17, T18 · AC-09 — T1 · AC-10 — T7, T18 · AC-11 — T11, T18 · AC-12 — T10, T11, T19 · AC-13 — T5, T6, T7, T13, T19 · AC-14 — T4, T19.

## Risks / Hard rules

- **Ворота «без регресій» (spec §1, §6).** Поведінкові перевірки v1 дослівні. Три дозволені види змін тестів ідуть окремим комітом до коду; коміт виду 3 називає AC. Доступність, оголошення, приватність, CSP і CLS не послаблюються.
- **Еталони v1 (AC-09)** комітяться в T1 до будь-якого коду кроку 8 і далі не змінюються. Потрібні обидва набори PNG, macOS і Linux.
- **T15 і T17 віддаються разом.** Після T15 sticky-квадрата вже немає, а смужки ще немає.
- **Токени (ADR-0004).** Назви `--space-2/4/6/8` і `--radius-sm/md/lg` у v1 і C3 збігаються, а значення різні. T3 переводить v1 на `--v1-*`, T20 видаляє цей блок.
- **Політика безпеки сторінки** не змінюється; шрифти лише з власної збірки (spec §6.1, ADR-0003).
- **Межі модулів (ADR-0003 проєкту, ADR-0005):** фіча не імпортує фічу, `src/core` не змінюється, слоти смужки складає `App`.
- **Стабільність (ADR-0002):** 0 px зсуву коду й дій завантаження, заголовок акордеона ≤ 1 px.
- **Поза автотестами, перед ship:** 5 браузерів, чекліст C3 (16 пунктів), мініатюра 76px, утримання якоря й екранна клавіатура на реальних iOS і Android (`sad.md` §11 R1, R2, R6).
