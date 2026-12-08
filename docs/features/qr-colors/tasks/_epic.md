# Epic — qr-colors

> **Spec:** [spec.md](../spec.md) · **Design:** [sad.md](../sad.md) · **Screens:** [screens.md](../screens.md) · **Data model:** N/A — змін схеми немає (`sad.md` §6 «Flags») · **API:** N/A — зовнішнього інтерфейсу немає ([api-sync-report.md](../contracts/api-sync-report.md)) · **ADRs:** [adr/](../adr/)

## Goal

Відвідувач за одну сесію отримує код у власних кольорах: обирає колір модулів і колір фону зразком, системним вибором кольору чи hex-кодом, скидає й міняє їх місцями, а прев'ю й обидва завантажені файли несуть рівно застосовану пару (spec §2). Пара з однаковими кольорами ніколи не застосовується, на телефоні прев'ю лишається видимим, а вибір працює з клавіатури й зі зчитувачем екрана. Крок 7 отримує готову пару «колір модулів — колір фону».

## Scope

- **In:** новий чистий модуль `src/core/colors` (розбір hex-коду, інваріант, скидання, обмін, зразки); нова фіча `src/features/colors` (`ColorField`, `ColorSettings`, хук `useCommitOnOutsidePointer`, `messages.ts`); оболонка `src/app` (іменовані області, sticky-прев'ю на телефоні, підключення `ColorSettings`); точкова зміна `colorSpace: 'srgb'` у `download-qr`; токен `--color-swatch-border`; e2e-харнес і нові e2e; реєстрація компонентів у каноні.
- **Out:** градієнти, прозорість і зображення в коді; попередження про низький контраст чи інверсію (крок 7); окремий колір зіниць чи рамок очей (крок 6); запам'ятовування кольорів між відвідуваннями, збережені набори, посилання з кольорами; зміна кольорів інтерфейсу сторінки (spec §3).

## Task map

```mermaid
flowchart LR
    T1["T1 domain: parseHexColor"]
    T2["T2 domain: applyColor, swap, reset"]
    T3["T3 domain: swatches"]
    T4["T4 infra: PNG canvas sRGB"]
    T5["T5 ui: swatch border token"]
    T6["T6 ui: App shell areas, sticky preview"]
    T7["T7 ui: commit on outside pointerdown"]
    T8["T8 ui: ColorField"]
    T9["T9 ui: ColorSettings apply"]
    T10["T10 ui: Reset and Swap"]
    T11["T11 wiring: App + ColorSettings"]
    T12["T12 tests: known-colour matrix"]
    T13["T13 tests: exact file colours"]
    T14["T14 tests: commit + picker"]
    T15["T15 tests: phone, keyboard, a11y"]
    T16["T16 tests: privacy + CSP"]
    T17["T17 tests: latency"]
    T18["T18 docs: register components"]

    T1 --> T2
    T1 --> T3
    T5 --> T3
    T3 --> T8
    T5 --> T8
    T7 --> T8
    T1 --> T9
    T2 --> T9
    T8 --> T9
    T9 --> T10
    T6 --> T11
    T10 --> T11
    T4 --> T13
    T11 --> T13
    T12 --> T13
    T11 --> T14
    T11 --> T15
    T11 --> T16
    T11 --> T17
    T11 --> T18
```

**Хвилі (паралельні гілки):**

| Wave | Tasks | Чому разом |
|---|---|---|
| 1 | T1, T4, T5, T6, T7, T12 | без залежностей: ядро, canvas, токен, оболонка, хук, тестовий харнес |
| 2 | T2, T3 | після модуля ядра T1 (і токен-хелпера T5 для T3); серіалізовані між собою через `src/core/colors/index.ts` |
| 3 | T8 | `ColorField` на зразках, токені й хуку |
| 4 | T9 | стан `ColorSettings` на ядрі й `ColorField` |
| 5 | T10 | дії в тому самому компоненті |
| 6 | T11 | кольори на сторінці (після оболонки T6) |
| 7 | T13, T14, T15, T16, T17, T18 | незалежні e2e-файли й документ |

**Лейни (серіалізуються через спільні файли):** T1 → T2 / T3 (`src/core/colors/index.ts`) · T9 → T10 (`ColorSettings.*`) · T6 → T11 (`src/app/App.tsx`, `App.test.tsx`). Compile-coupled пар немає: спільний тип `StyleSettings` не змінюється.

## Tasks

See [tracker.md](./tracker.md) for status. Machine contract: [tasks.json](../tasks.json).

| # | Task | Layer | Blocked by | DoD (short) |
|---|---|---|---|---|
| T1 | [`parseHexColor` у `src/core/colors`](./t01-core-parse-hex-color.md) | domain | — | юніт-тести всіх записів AC-02/AC-04 й ін'єкцій |
| T2 | [`applyColor`, `swapColors`, `resetColors`](./t02-core-apply-swap-reset.md) | domain | T1 | `same-colors` без регістру; swap/reset не порушують інваріант |
| T3 | [Зразки й `matchingSwatch`](./t03-core-swatches.md) | domain | T1, T5 | контраст ≥ 4.5:1, збіг лише у своїй групі |
| T4 | [PNG canvas у sRGB](./t04-infra-png-srgb.md) | infra | — | `getContext('2d', { colorSpace: 'srgb' })` |
| T5 | [Токен `--color-swatch-border`](./t05-ui-swatch-border-token.md) | ui | — | ≥ 3:1 до трьох поверхонь, тест |
| T6 | [Оболонка з областями й sticky-прев'ю](./t06-ui-app-shell-sticky-preview.md) | ui | — | порядок DOM; e2e кроків 2–3 зелені |
| T7 | [Хук `useCommitOnOutsidePointer`](./t07-ui-commit-on-outside-pointer.md) | ui | — | `onCommit` до `click`, слухач знімається |
| T8 | [`ColorField`](./t08-ui-color-field.md) | ui | T3, T5, T7 | група радіо, поле, слот, атрибути |
| T9 | [`ColorSettings`: застосування й пояснення](./t09-ui-color-settings-apply.md) | ui | T1, T2, T8 | правило одного слота, ніколи однакові кольори |
| T10 | [«Reset colors» і «Swap colors»](./t10-ui-reset-swap-actions.md) | ui | T9 | спершу застосувати, потім дія |
| T11 | [Підключити `ColorSettings` в `App`](./t11-wiring-app-color-settings.md) | wiring | T6, T10 | прев'ю й файли в кольорах; bfcache |
| T12 | [Харнес: модулі за відомими кольорами](./t12-tests-e2e-known-colour-matrix.md) | tests | — | без порогу 128 |
| T13 | [e2e: точні кольори у файлах](./t13-tests-e2e-exact-file-colours.md) | tests | T4, T11, T12 | 2 кольори в SVG, 0 сторонніх пікселів PNG, 3 пари |
| T14 | [e2e: завершення введення й вибір кольору](./t14-tests-e2e-commit-and-picker.md) | tests | T11 | PNG з набраним кольором; `input` мовчить, `change` пояснює |
| T15 | [e2e: телефон, клавіатура, axe, CLS](./t15-tests-e2e-phone-keyboard-a11y.md) | tests | T11 | прев'ю у в'юпорті; AC-10; CLS = 0 |
| T16 | [e2e: приватність і CSP](./t16-tests-e2e-privacy-csp.md) | tests | T11 | 0 запитів, 0 порушень CSP, reload → стандарт |
| T17 | [e2e: затримка](./t17-tests-e2e-colour-latency.md) | tests | T11 | p95 ≤ 100 мс, 0 довгих задач |
| T18 | [Канон: ColorSettings, ColorField, App shell](./t18-docs-register-components.md) | docs | T11 | рядки інвентаря з `file:line` |

**AC coverage:** AC-01 — T3, T8, T9, T11, T17 · AC-02 — T1, T7, T9, T14, T17 · AC-03 — T9, T11 · AC-04 — T1, T8, T9 · AC-05 — T2, T9, T14 · AC-06 — T2, T10 · AC-07 — T2, T10 · AC-08 — T4, T7, T11, T12, T13 · AC-09 — T6, T8, T15, T18 · AC-10 — T5, T8, T15, T18 · AC-11 — T11, T16.

## Risks / Hard rules

- **Межа довіри (spec §6.1, ADR-0001):** у `StyleSettings`, а отже в SVG-розмітку, потрапляє лише `HexColor` з `parseHexColor`; `onStyleChange` отримує стиль тільки з `applyColor` / `swapColors` / `resetColors`. Security review цього шляху — на `sdd:review` (sad R4).
- **Залежності модулів (CLAUDE.md, ADR-0003 проєкту):** `src/core` без React і `@/shared` / `@/features` / `@/app`; фіча `colors` не імпортує `download-qr` — завершення введення до завантаження йде через `pointerdown` у capture-фазі (ADR-0002), а не через зв'язок між фічами.
- **CSP (ADR-0008 кроку 2):** без послаблень; колір зразка — лише через CSSOM (prop `style` React), жодних `style=`-атрибутів.
- **Стилі:** лише токени з `tokens.css`; кольори QR — константи ядра, не токени.
- **CLS = 0** і **≤ 120 kB gzip** початкового JS — не регресувати (`pnpm build`).
- **Поза автотестами (перед `ship`, sad R1–R3, R5, R8):** ручне сканування 8 файлів (інверсія й пастель × SVG і PNG × iOS і Android) із записом у changelog; сирі пікселі файлів із 5 браузерів; sticky-прев'ю поруч з екранною клавіатурою на iOS і Android; нативний вибір кольору в 5 браузерах; Safari на macOS з «Press Tab to highlight each item»; мовлення зчитувача екрана.
