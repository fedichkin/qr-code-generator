---
status: Draft
owner: "Fedichkin Denis"
reviewers: ["Tech Lead", "Security Lead"]
updated_at: "2026-12-08"
feature_size: "S"
target_surfaces: [web-frontend]
---

# Software Architecture Document — qr-colors

## 1. Introduction and goals

**Intent.** Відвідувач задає два суцільні непрозорі кольори коду — колір модулів і колір фону. Кожен обирається зразком кольору одним дотиком або довільно, через системний вибір кольору чи hex-код. Дві допоміжні дії: «скинути кольори» (чорне на білому) і «поміняти місцями». Налаштування, що зробило б обидва кольори однаковими, не застосовується, і відвідувач бачить пояснення (інваріант «колір модулів завжди відрізняється від кольору фону»). Прев'ю й обидва завантажені файли несуть рівно застосовані кольори (spec §1, §2). Архітектурно крок 4 додає одну UI-фічу й один чистий модуль ядра. Він уперше дає відвідувачеві змінювати `StyleSettings`, які крок 2 заклав з усіма полями (ADR-0007 кроку 2), і закриває рішення роадмапа D1.

**Top-3 quality goals (1-liners; full scenarios in §10):**

1. **Точні кольори без невидимого коду.** Прев'ю, SVG і PNG несуть рівно застосовану пару: SVG містить рівно два значення кольору, PNG — 0 пікселів поза ними. Пара з однаковими кольорами ніколи не застосовується, а в розмітку потрапляє лише колір, що пройшов сувору перевірку формату (AC-04, AC-05, AC-08, spec §6, §6.1).
2. **Наживо на будь-якому пристрої.** Від вибору зразка чи застосування hex-коду до оновленого прев'ю p95 ≤ 100 мс; під час перетягування в системному виборі кольору найновіший колір видно за ≤ 100 мс; на телефоні код у прев'ю лишається у видимій області під час вибору (AC-01, AC-02, AC-09, spec §6).
3. **Доступний і стабільний вибір.** Зразки — група радіокнопок для клавіатури й зчитувача екрана, 0 порушень serious/critical, межа зразка ≥ 3:1 до поверхні сторінки, CLS = 0 при появі й зникненні пояснень (AC-04, AC-10, spec §6).

Порядок є пріоритетом: коли два рішення конфліктують, виграє ціль, що стоїть вище.

- Decision override: покриття AC-06, AC-07, AC-09, AC-10 і AC-11 потоками §6 дописує стадія `sequences`, а не design — rationale: її N/A-умова («один актор і немає багатокрокового потоку») на маршруті `quick` не виконується (перетягування в системному виборі кольору, «спершу застосувати, потім дія»), тож `sequences` іде наступною стадією й дописує потоки в цей §6, як на кроці 3 (критик, F5, відхилено власником 2026-12-08).

**Stakeholders.**

| Role | Interest | Sign-off owner? |
|---|---|---|
| відвідувач | Задає колір модулів і колір фону з десктопа, телефона, клавіатури чи зчитувача екрана; завантажує код у цих кольорах | No |
| Власник проєкту (Fedichkin Denis) | Портфоліо-проєкт; критерій успіху брифу §7 — стилізований код, що сканується, за одну сесію; приймає фічу на `ship` і проводить ручне сканування для D3 | Yes |
| Tech Lead | Затверджує SAD | Yes |
| Security Lead | Обов'язковий security review (spec §6.1): шлях від поля hex-коду й системного вибору кольору до кольору в SVG-розмітці без обходу перевірки; відсутність сховища й мережевих запитів | Yes |

## 2. Constraints

**Technical.**
- TypeScript ~6.0 (strict), рантайм — браузер; Node.js 24 лише для інструментів (`docs/adr/0001-stack-react-typescript-vite.md`).
- React 19, Vite 8, Vitest + jsdom, Playwright (Chromium) з `@axe-core/playwright`, `jsqr` і `pngjs` (`package.json`). Нових runtime-залежностей цей крок не додає: системний вибір кольору — нативний `<input type="color">`.
- SVG — єдине джерело правди: прев'ю вставляє рядок `renderSvg(code, style)` inline, SVG-файл — той самий рядок, PNG — його растеризація через `<canvas>` (`docs/adr/0002-qr-rendering-own-svg-renderer.md`, ADR-0006 кроку 2). Рендер уже пише `moduleColor` і `backgroundColor` у атрибути `fill` (`src/core/render/render.ts`). Цей крок не відкриває рішення заново.
- Кольори мають брендований тип `HexColor` (лише `#rrggbb`, `isHexColor` у `src/core/style/style.ts`); `renderSvg` не перевіряє колір удруге, тип — єдиний захист (ADR-0006 кроку 2). `StyleSettings` — плоский запис (ADR-0007 кроку 2); дія редуктора `styleChanged` уже існує, але її ще ніхто не диспатчить (`src/core/preview/preview.ts`).
- Чисте ядро `src/core` без React і DOM + UI-фічі `src/features/*`, фічі не імпортують одна одну; межу перевіряє ESLint `no-restricted-imports` (`docs/adr/0003-module-style-pure-core-feature-ui.md`).
- Production-CSP з ADR-0008 кроку 2 не послаблюється: `default-src 'self'; connect-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'; img-src 'self' data: blob:` (`vite.config.ts`). `style-src` не задано, тож атрибути `style=` у розмітці заблоковані; властивості стилю через CSSOM (як їх ставить React) — ні.
- Межа місткості — версії 1–17, від 29 до 93 модулів у рядку разом із полем тиші (ADR-0009 кроку 2).
- Бюджет початкового JS ≤ 120 kB gzip, перевіряється в `pnpm build` (плагін `qr:initial-js-budget`).
- Vite `base: '/qr-code-generator/'`.

**Organisational.**
- Один розробник, він же власник проєкту. Дедлайну немає (`docs/idea-brief.md` §4); розмір S (`.size`), маршрут `quick` (`.route`).
- Зона кроку в `docs/roadmap.md` §Execution path: `src/features/colors/` + `src/core/colors/` (нові) + оболонка `src/app/App.tsx` / `App.module.css` (іменовані області й sticky-прев'ю на телефоні, ADR-0003) + `colorSpace: 'srgb'` у `src/features/download-qr/browserDownload.ts`. Спільні точки з кроками 5–6 — оболонка `src/app` і тип стилю.

**Conventions.**
- `CLAUDE.md` і `docs/architecture-map.md` §Conventions (мапа застаріла, див. §11).
- Очікувані збої повертаються як `Result<T, CoreError>` з `src/core/result.ts`, без винятків; пояснення показується inline біля поля, текст за `CoreError.code` бере фіча (`docs/design-system.md` §Interaction & writing conventions: Errors).
- Тести поруч із кодом (`*.test.ts(x)`); PNG і завантаження перевіряються лише Playwright, не в jsdom.
- Стилі — CSS Modules + змінні з `src/shared/styles/tokens.css`; кольори QR — дані експорту, а не тема інтерфейсу, тож живуть константами ядра (ADR-0007 кроку 2). Імпорти через `@/`; код, тести й коміти англійською; мова інтерфейсу англійська.
- Відхід від канону, вирішений у spec §1: hex-код перевіряється після завершення введення, а не на кожен символ. Канон `docs/design-system.md` §Validation оновлює цей крок.

**Regulatory / external.**
- Кольори — публічні дані; нічого не зберігається й не передається (spec §6.1, AC-11). Регуляторного контуру немає.
- Security review обов'язковий (spec §6.1): введення відвідувача вперше потрапляє в SVG-розмітку прев'ю й файлу.

## 3. Context and scope

Генератор QR — одна статична сторінка, що повністю працює в браузері відвідувача. Цей крок додає перше введення відвідувача, яке потрапляє в розмітку коду: колір із поля hex-коду чи системного вибору кольору. Межа довіри — перевірка формату в ядрі: до `StyleSettings`, а отже до SVG-розмітки прев'ю й файлу, доходить лише значення типу `HexColor`. Системний вибір кольору — панель браузера чи операційної системи, яка віддає сторінці колір подіями поля; сторінка не довіряє і цьому значенню без перевірки. Кольори не виходять за межі вкладки: ні в адресу сторінки, ні в сховище браузера, ні в мережу.

<!-- brownfield: HEAD 582be50 — src/core/{qr,render,preview,style,export,result.ts}; фічі content-input, qr-preview, download-qr; App з useReducer(editorReducer) і useMemo(renderSvg); дія styleChanged без диспатчера; bfcache-скидання зберігає style; production-CSP і бюджет JS у vite.config.ts; e2e-харнес визначає темний модуль порогом яскравості < 128. Елементів керування стилем ще немає. architecture-map.md відображає 329e59e (до scaffold) — прочитано explorer-агентом напряму з коду. -->

**External systems (in / out):**

| Actor or system | Type | Interaction |
|---|---|---|
| відвідувач | Person | Обирає зразки, перетягує в системному виборі кольору, набирає hex-код, натискає «скинути кольори» й «поміняти місцями» — дотиком, мишею, клавіатурою чи зі зчитувачем екрана |
| Системний вибір кольору (браузер / ОС) | System (external) | Панель поверх сторінки; надсилає події зміни кольору під час перетягування (до 30 за секунду) і подію завершення вибору; значення завжди проходить перевірку ядра |
| Менеджер завантажень браузера | System (external) | Отримує SVG- і PNG-файл з застосованими кольорами (крок 3, без змін) |
| GitHub Pages | System (external) | Віддає статичну збірку `dist/` за HTTPS при відкритті; під час зміни кольорів сторінка до нього не звертається |
| Мережа, сховище браузера, адреса сторінки | — | Свідомо не використовуються для кольорів: 0 мережевих запитів під час зміни кольорів, жодного запису (spec §6, AC-11) |

**C4 Context (L1):**

```mermaid
C4Context
    title qr-colors — System Context

    Person(visitor, "відвідувач", "Задає колір модулів і колір фону, завантажує код")
    System(app, "Генератор QR", "Статична сторінка в браузері: поле вмісту, кольори, прев'ю й дії завантаження")
    System_Ext(picker, "Системний вибір кольору", "Панель браузера чи ОС поверх сторінки")
    System_Ext(downloads, "Менеджер завантажень браузера", "Зберігає SVG і PNG у сховище пристрою")
    System_Ext(pages, "GitHub Pages", "Статичний хостинг збірки dist/")

    Rel(pages, app, "Віддає збірку один раз при відкритті", "HTTPS")
    Rel(visitor, app, "Обирає зразки, набирає hex-код, скидає й міняє кольори", "дотик, миша, клавіатура")
    Rel(visitor, picker, "Перетягує вибір і підтверджує", "панель ОС")
    Rel(picker, app, "Події зміни кольору й завершення вибору", "input, change")
    Rel(app, downloads, "Передає файли з застосованими кольорами", "blob-адреса, download")
```

Контекст: відвідувач працює зі сторінкою генератора, яку один раз віддає GitHub Pages. Колір він задає на сторінці або в системному виборі кольору, що надсилає сторінці події зміни. Завантажені файли з застосованими кольорами сторінка передає менеджеру завантажень браузера, як у кроці 3, без мережі.

## 4. Solution strategy

**Target surface.** `[web-frontend]` — одна поверхня, статичний SPA у браузері відвідувача. Сервера немає (бриф §5), а `ux-flows.md` описує всі вісім user stories на єдиному екрані SCR-01. Ядро не публікується, тож окремої поверхні для `src/core` немає.

**UI-architecture (web-frontend).** Клієнтський SPA на React + Vite без серверного рендерингу, успадкований з `docs/adr/0001-stack-react-typescript-vite.md`; нового ADR немає. Роутингу й стору стану не додається: один екран, застосована пара кольорів живе в `StyleSettings` редуктора `src/app/App.tsx` (ADR-0005 кроку 2), а незастосований текст і пояснення — локально у фічі (ADR-0001).

**Top strategic choices (the seeds for ADRs):**

1. **Правила кольорів у чистому ядрі, застосована пара — у `StyleSettings`** ([ADR-0001](./adr/0001-add-colors-feature-with-pure-core-colors-module.md)). Новий модуль `src/core/colors` розбирає hex-код (`invalid-hex`), перевіряє інваріант (`same-colors`), скидає й міняє кольори місцями та тримає набори зразків. Нова фіча `src/features/colors` диспатчить наявну `styleChanged` лише зі стилем, отриманим від цих функцій. Межа довіри (QG-1): до `StyleSettings`, а отже до SVG-розмітки прев'ю й файлів, доходить тільки `HexColor`, а пара з однаковими кольорами не застосовується жодним шляхом. Прев'ю й download-qr підхоплюють кольори через наявні props без змін.
2. **«Спершу застосувати, потім дія» — `blur` + `pointerdown` поза полем** ([ADR-0002](./adr/0002-commit-hex-draft-on-blur-and-outside-pointerdown.md)). Поки текст у полі hex-коду не застосовано, фіча слухає `pointerdown` на `document` у capture-фазі. Тож будь-який дотик поза полем, зокрема по «Download PNG» іншої фічі, спершу завершує введення, і оновлений `style` доходить до кнопок завантаження раніше за `click`. Це закриває Safari, де `blur` до `click` може не прийти (AC-02, AC-06–AC-08). Виняток — «скинути кольори» й «поміняти місцями»: вони завершують введення самі першим кроком `click`, а натискання на них, що не дало `click`, завершує введення одразу (ADR-0002, Правила).
3. **Sticky-прев'ю на телефоні** ([ADR-0003](./adr/0003-pin-preview-on-phone-with-sticky-shell-area.md)). Оболонка `App` переходить на `grid` з областями `input` / `preview` / `settings` / `actions`. На `< 48rem` квадрат прев'ю закріплюється вгорі, а налаштування стилю прокручуються під ним, тож AC-09 тримається й тоді, коли кроки 5–6 додадуть свої налаштування. Закриває розкладкову частину й оновлення канону зі spec §8 OQ2; точні англійські тексти пояснень і дій відкладено до `screens` (§11 R11).
4. **Синхронне оновлення прев'ю на кожну подію системного вибору кольору** (inline, без ADR). Кожна подія `input` нативного `<input type="color">` проходить `parseHexColor` → `applyColor` і, якщо колір відрізняється від другого, одразу диспатчить `styleChanged`. Рендер — один `<path>`, тож оновлення вкладається в бюджет spec §6. Мимохідний збіг на `input` пропускається мовчки, а пояснення з'являється лише на подію завершення `change` (AC-05). Якщо e2e при 4× сповільненні CPU покаже довгу задачу понад 100 мс, фіча переходить на злиття подій через `requestAnimationFrame` (останній колір за кадр). Рішення локальне для однієї фічі й легко змінюється.

Each tactical decision in later sections should trace to one of these seeds. Tactical decisions that *contradict* a strategic choice are red flags — surface them in §11.

## 5. Building block view

Стиль той самий — легка гексагональна архітектура з `docs/adr/0003-module-style-pure-core-feature-ui.md`: чисте ядро `src/core` у центрі, UI-фічі навколо, `src/app` збирає сторінку й тримає спільний стан. Цей крок додає одну фічу, один модуль ядра, змінює оболонку сторінки й робить одну точкову зміну в download-qr ([ADR-0001](./adr/0001-add-colors-feature-with-pure-core-colors-module.md), [ADR-0003](./adr/0003-pin-preview-on-phone-with-sticky-shell-area.md)):

- **Чистий модуль ядра `src/core/colors`.** `parseHexColor`, `applyColor`, `swapColors`, `resetColors`, набори `MODULE_SWATCHES` / `BACKGROUND_SWATCHES` і `matchingSwatch` (§8). Імпортує лише `../style` і `../result`; юніт-тести «вхід → вихід».
- **Нова UI-фіча `src/features/colors`.** `ColorSettings` отримує від `App` `style: StyleSettings` і `onStyleChange(style)` і рендерить дві групи кольору (`ColorField`: група радіокнопок зразків, `<input type="color">`, поле hex-коду, слот пояснення) та дві дії «скинути кольори» й «поміняти місцями». Тримає локальний стан: незастосований текст кожного поля, пояснення про формат кожного поля, пояснення про однакові кольори біля поля, де його спричинено. Слухач `pointerdown` (ADR-0002) — хук усередині фічі.
- **`App`** рендерить `<ColorSettings style={style} onStyleChange={(style) => dispatch({ type: 'styleChanged', style })} />` в області `settings`; `App.module.css` переходить на іменовані області з sticky-прев'ю на телефоні (ADR-0003). `editorReducer` не змінюється.
- **`download-qr`** — одна точкова зміна в `browserDownload.ts`: `getContext('2d', { colorSpace: 'srgb' })`, щоб пікселі PNG збігалися із застосованими кольорами в будь-якому браузері (spec §6 «Точність кольорів у файлах»). `DownloadActions` не змінюється: новий `style` приходить через наявний prop.
- **`qr-preview`, `content-input`, `src/core/render`, `src/core/style`** не змінюються: рендер уже пише `moduleColor` і `backgroundColor` у `fill`, а рамки й зіниці кутових очей малює кольором модулів, поки `eyePupilColor` дорівнює `null`.
- **`src/shared/styles/tokens.css`** отримує `--color-swatch-border` (§8).

**Internal decomposition:**

```
src/
├── core/
│   ├── colors/          parseHexColor, applyColor (same-colors), swapColors, resetColors,
│   │                    MODULE_SWATCHES, BACKGROUND_SWATCHES, matchingSwatch; colors.test.ts
│   ├── style/ render/ preview/ qr/ export/ result.ts   без змін
├── features/
│   ├── colors/          ColorSettings.tsx, ColorField.tsx (+ .module.css, .test.tsx), index.ts
│   │                    useCommitOnOutsidePointer.ts — ADR-0002; messages.ts — англійські тексти за кодом
│   ├── download-qr/     browserDownload.ts — canvas зі colorSpace 'srgb'; решта без змін
│   ├── content-input/   без змін
│   └── qr-preview/      без змін
├── shared/styles/       tokens.css + --color-swatch-border
└── app/
    ├── App.tsx          ColorSettings в області settings, диспатч styleChanged
    └── App.module.css   області input / preview / settings / actions, sticky-прев'ю на < 48rem
e2e/                     colors*.spec.ts (назви уточнить tasks); support/download.ts — розпізнавання
                         модулів за відомими кольорами замість порогу яскравості
```

**C4 Container (L2):**

```mermaid
C4Container
    title qr-colors — Containers

    Person(visitor, "відвідувач", "Задає кольори й завантажує код")

    Container_Boundary(tab, "Вкладка браузера") {
        Container(spa, "Сторінка генератора", "React 19 SPA, CSS Modules", "App з областями сторінки, фічі content-input, qr-preview, colors і download-qr")
        Container(core, "Ядро QR", "TypeScript, чисті функції", "Матриця, SVG-рендер, редуктор прев'ю, стиль, правила кольорів, правило розміру експорту")
        Container(uqr, "uqr", "npm-пакет", "Кодує байти в матрицю модулів")
    }

    System_Ext(picker, "Системний вибір кольору", "Панель браузера чи ОС")
    System_Ext(downloads, "Менеджер завантажень браузера", "Зберігає файл у сховище пристрою")
    System_Ext(pages, "GitHub Pages", "Статичний хостинг збірки dist/")

    Rel(pages, spa, "Віддає HTML, JS і CSS при відкритті", "HTTPS")
    Rel(visitor, spa, "Обирає зразки, набирає hex-код, скидає й міняє кольори", "дотик, миша, клавіатура")
    Rel(picker, spa, "Події зміни кольору й завершення вибору", "input, change")
    Rel(spa, core, "Розбирає hex-код, перевіряє інваріант, отримує SVG-рядок", "виклик функцій")
    Rel(core, uqr, "Передає байти UTF-8, отримує матрицю", "виклик функції")
    Rel(spa, downloads, "Передає Blob файлу з застосованими кольорами", "blob-адреса, download")
```

Контейнери: усе живе у вкладці браузера. Сторінка генератора з новою фічею `colors` отримує колір від відвідувача й від системного вибору кольору. Кожне значення вона передає ядру: ядро розбирає hex-код і перевіряє інваріант, а потім віддає SVG-рядок із застосованою парою, як і раніше беручи матрицю в `uqr`. Завантажені файли з тими самими кольорами сторінка передає менеджеру завантажень; з GitHub Pages вона спілкується лише при відкритті.

## 6. Runtime view

Учасники — з §5: відвідувач, фіча `colors` і фіча `download-qr` (обидві — частини «Сторінки генератора»), `App` (редуктор і `renderSvg`), «Ядро QR» і системний вибір кольору. Три потоки нижче засівають критичні шляхи; стадія `sequences` розгорне їх у повне покриття AC-01…AC-11.

**Critical flow 1: зразок або hex-код → інваріант → прев'ю (AC-01…AC-05)**

```mermaid
sequenceDiagram
    actor V as відвідувач
    participant C as colors
    participant Core as Ядро QR
    participant A as App
    alt торкається зразка кольору модулів
        V->>C: обирає зразок
        C->>Core: applyColor зі стилем, ціллю модулі й кольором зразка
    else набирає hex-код і завершує введення Enter чи переходом з поля
        V->>C: текст поля
        C->>Core: parseHexColor з текстом
        alt пробільні символи або порожньо
            Core-->>C: порожньо після відкидання пробільних символів
            C-->>V: поле мовчки повертається до застосованого кольору
        else хибний формат
            Core-->>C: помилка invalid-hex
            C-->>V: пояснення про формат під полем, текст лишається, прев'ю без змін
        else дійсний код
            Core-->>C: HexColor малими літерами
            C->>Core: applyColor зі стилем, ціллю модулі й кольором
        end
    end
    alt колір збігається з кольором фону
        Core-->>C: помилка same-colors
        C-->>V: пояснення про однакові кольори біля поля, зразки показують застосований колір
    else колір відрізняється
        Core-->>C: новий StyleSettings
        C->>A: onStyleChange з новим стилем
        A->>Core: renderSvg з кодом і новим стилем
        Core-->>A: SVG-рядок
        A-->>V: прев'ю, поле hex-коду й позначка зразка оновлені, пояснення зникли
    end
```

**Critical flow 2: перетягування в системному виборі кольору (AC-02, AC-05, spec §6)**

```mermaid
sequenceDiagram
    actor V as відвідувач
    participant P as Системний вибір кольору
    participant C as colors
    participant Core as Ядро QR
    participant A as App
    V->>P: перетягує вибір кольору фону
    loop до 30 подій input за секунду
        P->>C: подія input з кольором
        C->>Core: parseHexColor і applyColor
        alt колір збігається з кольором модулів
            Core-->>C: помилка same-colors
            Note over C: проміжний колір пропущено мовчки, пояснення немає
        else колір відрізняється
            Core-->>C: новий StyleSettings
            C->>A: onStyleChange
            A-->>V: прев'ю й поле hex-коду показують найновіший колір
        end
    end
    V->>P: підтверджує або закриває вибір
    P->>C: подія change з підсумковим кольором
    C->>Core: parseHexColor і applyColor
    alt підсумковий колір збігається з кольором модулів
        Core-->>C: помилка same-colors
        C-->>V: пояснення біля поля, системний вибір повертається до застосованого кольору
    else відрізняється
        Core-->>C: той самий застосований стиль
        C-->>V: без нового пояснення
    end
```

**Critical flow 3: незастосований hex-код і натискання «Download PNG» (AC-02, AC-08; ADR-0002)**

```mermaid
sequenceDiagram
    actor V as відвідувач
    participant C as colors
    participant Core as Ядро QR
    participant A as App
    participant DQ as download-qr
    V->>C: набирає ff6b35 у полі кольору модулів без Enter
    Note over C: поле брудне, слухач pointerdown на document активний
    V->>DQ: торкається Download PNG
    Note over V,DQ: pointerdown у capture-фазі приходить раніше за click навіть у Safari без blur
    C->>Core: parseHexColor і applyColor
    alt дійсний і відрізняється від кольору фону
        Core-->>C: новий StyleSettings
        C->>A: onStyleChange
        A->>DQ: новий style через props до click
    else хибний формат або same-colors
        Core-->>C: помилка
        C-->>V: пояснення біля поля, застосована пара без змін
    end
    V->>DQ: click
    DQ->>Core: renderSvg зі знімком застосованого стилю
    DQ-->>V: PNG передано на збереження з застосованою парою
```

**Critical flow 4:** «скинути кольори» й «поміняти місцями» (AC-06, AC-07) — той самий шлях, що Flow 1 після `commitDraft()`, з `resetColors` / `swapColors` замість `applyColor`; гілки відмови немає. Деталізує `sequences`.

Потоки 4–7 нижче додано стадією `sequences`. Учасники узагальнені: `user` — відвідувач, `ui` — сторінка генератора (фіча `colors`, `App`, прев'ю й `download-qr`), `service` — «Ядро QR» (`src/core/colors`, `renderSvg`), `external-system` — системні частини браузера. Сторінка нічого не зберігає, тому `data-store` у потоках немає, а кожна зміна стилю позначена нотаткою «persists nothing».

### Flow 4: «скинути кольори» і «поміняти місцями» (AC-06, AC-07)

```mermaid
sequenceDiagram
    autonumber
    actor U as user
    participant UI as ui
    participant S as service

    Note over U,S: Precondition - застосовані кольори модулів A і фону B різні, у полі hex-коду може лишатися незастосований текст із поясненням чи без (SCR-01)
    U->>UI: натискає «скинути кольори» або «поміняти місцями»
    Note over UI: click кнопки першим кроком завершує введення, pointerdown і blur на ній цього не роблять (ADR-0002)
    opt у полі є незастосований текст
        UI->>S: розібрати текст і застосувати колір до свого поля
        alt дійсний код, що відрізняється від другого кольору
            S-->>UI: новий стиль
            Note over UI,S: persists nothing - стиль лише в стані сторінки, він стає базою для дії
        else порожньо, хибний формат або same-colors
            S-->>UI: порожньо або помилка invalid-hex чи same-colors
            Note over UI: база - попередня застосована пара, текст і пояснення дія відкине
        end
    end
    alt «скинути кольори»
        UI->>S: скинути кольори
        S-->>UI: стиль з модулями #000000 і фоном #ffffff
        Note over UI,S: якщо кольори вже стандартні, стиль той самий
    else «поміняти місцями»
        UI->>S: поміняти кольори місцями
        S-->>UI: стиль з модулями кольору фону й фоном кольору модулів
        Note over UI,S: інваріант не порушується за побудовою, гілки відмови немає
    end
    Note over UI,S: persists nothing - новий стиль лише в стані сторінки
    UI->>S: намалювати код з новим стилем
    S-->>UI: SVG-рядок
    UI-->>U: прев'ю й обидва поля показують нову пару, незастосований текст і всі пояснення відкинуто
    Note over U,S: Postcondition - застосована пара різна, полів у стані пояснення немає, повторне «поміняти місцями» повертає A на B
```

### Flow 5: завантаження SVG і PNG у застосованих кольорах (AC-08)

```mermaid
sequenceDiagram
    autonumber
    actor U as user
    participant UI as ui
    participant S as service
    participant X as external-system

    Note over U,X: Precondition - застосовано модулі #2a1e16 і фон #fde8d7, прев'ю показує актуальний код (SCR-01)
    opt біля поля показано пояснення AC-04 чи AC-05
        Note over UI: незастосований текст живе лише в полі, знімок стилю бере тільки застосовану пару
    end
    U->>UI: натискає Download SVG
    UI->>S: намалювати код зі знімком застосованого стилю
    S-->>UI: SVG-рядок, де fill має рівно два значення кольору
    UI->>X: передає SVG-файл менеджеру завантажень
    U->>UI: натискає Download PNG
    UI->>S: намалювати код зі знімком застосованого стилю й розміром експорту
    S-->>UI: SVG-рядок
    UI->>UI: растеризує на canvas у просторі sRGB, без вбудованого колірного профілю
    UI->>X: передає PNG-файл менеджеру завантажень
    X-->>U: обидва файли збережено
    Note over UI,X: persists nothing на сторінці - файли зберігає лише менеджер завантажень
    Note over U,X: Postcondition - SVG містить лише #2a1e16 і #fde8d7, кожен піксель PNG дорівнює одному з них, поле тиші кольору фону, скан повертає вміст символ у символ
```

### Flow 6: вибір зразка з клавіатури чи зі зчитувачем екрана (AC-10)

```mermaid
sequenceDiagram
    autonumber
    actor U as user
    participant UI as ui
    participant S as service
    participant X as external-system

    Note over U,X: Precondition - відвідувач користується лише клавіатурою або зчитувачем екрана (external-system), прев'ю показує актуальний код (SCR-01)
    U->>UI: Tab до групи зразків кольору
    alt застосований колір збігається зі зразком цієї групи
        UI-->>U: фокус на вибраному зразку
    else жоден зразок групи не вибрано
        UI-->>U: фокус на першому зразку групи
    end
    UI->>X: назва групи, назва й hex-код зразка, стан вибору
    loop кожна стрілка на сусідній зразок або пробіл на зразку у фокусі
        U->>UI: обирає зразок у фокусі
        UI->>S: застосувати колір зразка до свого поля
        alt колір відрізняється від другого кольору
            S-->>UI: новий стиль
            Note over UI,S: persists nothing - стиль лише в стані сторінки
            UI->>S: намалювати код з новим стилем
            S-->>UI: SVG-рядок
            UI-->>U: прев'ю й поле hex-коду оновлено, зразок вибраний, пояснення зникли
            UI->>X: назва й стан вибраного зразка
        else колір збігається з другим кольором
            S-->>UI: помилка same-colors
            UI-->>U: фокус на зразку, вибраним лишається застосований, пояснення біля поля
            UI->>X: пояснення про однакові кольори озвучено один раз
        end
    end
    U->>UI: Tab далі
    UI-->>U: фокус на «скинути кольори», потім на «поміняти місцями»
    Note over U,X: Postcondition - застосована пара різна, кожен вибір видно в прев'ю й озвучено, фокус не губиться
```

### Flow 7: перезавантаження, нове відкриття й кеш «назад/вперед» (AC-11)

```mermaid
sequenceDiagram
    autonumber
    actor U as user
    participant UI as ui
    participant S as service
    participant X as external-system

    Note over U,X: Precondition - відвідувач застосував власні кольори, external-system - браузер з адресою сторінки, сховищем, мережею й кешем «назад/вперед»
    Note over UI,X: persists nothing - зміна кольору не пише в адресу, сховище чи cookies і не звертається до мережі
    alt перезавантаження, нове відкриття або нове завантаження після «назад/вперед»
        U->>X: перезавантажує або відкриває сторінку
        X->>UI: завантажує сторінку наново
        UI->>S: намалювати демо-код зі стандартним стилем
        S-->>UI: SVG-рядок
        UI-->>U: код чорний на білому, поля показують #000000 і #ffffff
    else браузер відновлює сторінку з кешу «назад/вперед»
        U->>X: «назад», потім «вперед»
        X->>UI: подія відновлення сторінки з кешу
        UI->>UI: скидання редуктора стирає вміст (крок 2), стиль лишається
        UI->>S: намалювати демо-код зі збереженим стилем
        S-->>UI: SVG-рядок
        UI-->>U: вміст стерто, код і поля показують застосовану пару, локальний стан полів як до переходу
    end
    Note over U,X: Postcondition - кольори ніде не збережені й не передані, нове завантаження сторінки завжди дає чорне на білому
```

### Coverage: user stories і AC → потоки

| User story | Потоки |
|---|---|
| US-01 Задати колір модулів | Flow 1, Flow 2, Flow 3 |
| US-02 Задати колір фону | Flow 1 і Flow 2 дзеркально (ціль — фон; Flow 2 намальовано саме для фону) |
| US-03 Не отримати невидимий код | Flow 1, Flow 2 (гілки same-colors), Flow 6 |
| US-04 Скинути кольори | Flow 4 |
| US-05 Поміняти кольори місцями | Flow 4 |
| US-06 Завантажити код у своїх кольорах | Flow 3, Flow 5 |
| US-07 Обирати колір з телефона й без миші | Flow 6; розкладкова частина — N/A нижче (AC-09) |
| US-08 Кольори не лишаються після мене | Flow 7 |

| AC | Де показано |
|---|---|
| AC-01 | Flow 1 — гілка «зразок» |
| AC-02 | Flow 1 — гілка hex-коду (порожньо, дійсний код), Flow 2 — перетягування, Flow 3 — завершення введення через `pointerdown` |
| AC-03 | Flow 1 дзеркально для цілі «фон», Flow 2 (фон) |
| AC-04 | Flow 1 — гілка `invalid-hex`, Flow 3 — гілка помилки |
| AC-05 | Flow 1 і Flow 2 — гілки `same-colors` (мовчки на `input`, пояснення на `change`), Flow 6 — озвучення один раз |
| AC-06 | Flow 4 — гілка «скинути кольори» |
| AC-07 | Flow 4 — гілка «поміняти місцями» |
| AC-08 | Flow 5, Flow 3 |
| AC-09 | N/A (non-runtime): розкладка — sticky-прев'ю в CSS оболонки (ADR-0003) і атрибути поля (§8), перевіряє e2e на телефонному в'юпорті |
| AC-10 | Flow 6 |
| AC-11 | Flow 7 |

**Flags for design / data-model:**

- Зчитувач екрана у Flow 6 зображено як `external-system`; у C4 §3/§5 його немає. Це лише допоміжна технологія браузера, тож нового контейнера не потрібно. Позначено для `design`, щоб вирішити, чи додати його в C4.
- Жоден потік не має persist-кроку: стан живе лише на сторінці, а файли зберігає менеджер завантажень браузера. Отже, змін схеми немає, і стадія `data-model` — N/A.
- ADR-кандидатів немає: синхронність потоків і завершення введення через `pointerdown` уже закриті §4 і ADR-0002.

## 7. Deployment view

<!-- N/A: reuses existing deployment unit, no infra change -->

Блок розгортання той самий, що в кроках 2–3: статична збірка `dist/` з `.github/workflows/ci.yml` (typecheck → lint → format:check → test → build → test:e2e), деплой на GitHub Pages у `/qr-code-generator/` з `main` (`docs/adr/0004-ci-github-actions-deploy-github-pages.md`). Production-CSP (ADR-0008 кроку 2) і бюджет початкового JS 120 kB gzip у `pnpm build` не змінюються; нових етапів CI немає — нові e2e-сценарії йдуть у наявний `pnpm test:e2e` проти production-збірки.

## 8. Crosscutting concepts

За замовчуванням фіча успадковує конвенції репо (`CLAUDE.md`, `docs/architecture-map.md` §Conventions) і рішення кроків 2–3. Нижче — як вони застосовуються до кольорів.

| Concept | Convention | Where defined |
|---|---|---|
| Перевірка кольору й межа довіри | Будь-яке значення кольору (текст поля hex-коду, значення `<input type="color">`) проходить `parseHexColor`: відкидаються пробільні символи на початку й у кінці (той самий набір, що в `String.prototype.trim`); приймаються 3 або 6 hex-цифр зі знаком `#` чи без; результат — `HexColor` у записі `#rrggbb` малими літерами. Будь-що інше дає `invalid-hex`. `StyleSettings` створює лише `applyColor` / `swapColors` / `resetColors`, тож `renderSvg` отримує тільки `HexColor` (ADR-0006 кроку 2). Порожній текст після відкидання пробільних символів — не помилка: поле мовчки повертається до застосованого кольору (AC-02). | `src/core/colors`; ADR-0001 |
| Інваріант «кольори не однакові» | `applyColor` повертає `same-colors`, якщо новий колір дорівнює другому кольору без урахування регістру. `swapColors` і `resetColors` інваріант не порушують за побудовою (застосовані кольори завжди різні; стандарт — `#000000` / `#ffffff`). | `src/core/colors`; CONTEXT (корінь) §Invariants |
| Error handling | `Result<T, CoreError>` з кодами `invalid-hex` і `same-colors`; винятків для очікуваних збоїв немає. Англійський текст за кодом бере фіча (`messages.ts`). Пояснення про формат належить тексту поля й зникає, щойно цей колір застосовано будь-яким способом. Пояснення про однакові кольори належить парі, стоїть біля поля, де його спричинено, і зникає за будь-якої успішної зміни будь-якого з двох кольорів (AC-04, AC-05). Точні тексти — `screens`. | `src/core/result.ts`; `src/features/colors` |
| Зразки кольору | По 6 на колір, перший — стандартний (закриває spec §8 OQ1). Колір модулів: Black `#000000`, Espresso `#2a1e16`, Burgundy `#7a1f2b`, Rust `#9a3b12`, Olive `#4a5a1c`, Plum `#4b2a4f`; кожен ≥ 6.98:1 з білим фоном. Колір фону: White `#ffffff`, Cream `#fff6dc`, Peach `#fde8d7`, Apricot `#fcd5b5`, Blush `#fbe1e1`, Sage `#e3eedb`; кожен ≥ 15.3:1 з чорними модулями. Тож будь-яка пара «зразок + стандарт» має контраст ≥ 4.5:1. Константи ядра, а не токени: кольори QR — дані експорту (ADR-0007 кроку 2). Позначку визначає `matchingSwatch` — збіг застосованого кольору зі зразками саме цієї групи. | `src/core/colors` |
| Відображення кольору зразка | Колір зразка задається CSS-змінною через prop `style` React (CSSOM, якого CSP не блокує), а не атрибутом `style=` у розмітці; значення — лише константа ядра. Межа кожного зразка — новий токен `--color-swatch-border: #8a7565` (≥ 3.77:1 до `--color-bg`, `--color-surface` і `--color-surface-muted`, WCAG 1.4.11). | `tokens.css`; `ColorField.module.css` |
| Доступність | Зразки кожного кольору — нативні `<input type="radio">` в `<fieldset>` з `<legend>` («Module color» / «Background color»): Tab, стрілки й пробіл працюють за стандартом групи радіокнопок (AC-10). Підпис зразка — назва й hex-код. Вибраний зразок позначено ще й формою (позначка всередині), а не лише кольором. Зразок, що збігся б з іншим кольором, отримує фокус, але `checked` лишається на застосованому. Слот пояснення під кожним полем — `aria-live="polite"`, поле зв'язане з ним через `aria-describedby` і має `aria-invalid` при поясненні про формат; кожне пояснення озвучується один раз. | тут; `docs/design-system.md` |
| Поле hex-коду | Контрольований `<input type="text">` з `autocomplete="off"`, `autocapitalize="off"`, `autocorrect="off"`, `spellcheck={false}`, `inputmode="text"`, шрифтом ≥ 16px (iOS не масштабує сторінку при фокусі, AC-09). Перевірка — після завершення введення: Enter, `blur` або `pointerdown` поза полем (ADR-0002); під час набору пояснення немає. Канон `docs/design-system.md` §Validation оновлено. | `src/features/colors`; ADR-0002 |
| Системний вибір кольору | Нативний `<input type="color">`. React `onChange` слухає подію `input` (перетягування), а подію завершення `change` фіча слухає окремо через `addEventListener` на ref (React її не розрізняє). На `input` збіг пропускається мовчки, на `change` — пояснення (AC-05). Оновлення синхронні (§4 вибір 4). | `ColorField.tsx` |
| Стабільність розкладки | Слоти пояснень мають зарезервовану висоту на два рядки `--font-size-sm`, як у `ContentInput`; дії «скинути кольори» й «поміняти місцями» завжди на своїх місцях; sticky-прев'ю не змінює потік документа (CLS = 0). | `ColorField.module.css`; `App.module.css` |
| Приватність і сховище | Кольори не пишуться ні в адресу сторінки, ні в `localStorage` / `sessionStorage` / cookies, ні в консоль; мережевих запитів немає. Поля створює JS після завантаження, тож браузер не відновлює їхні значення; після відновлення з кешу «назад/вперед» `reset` редуктора зберігає `style`, а локальний стан фічі лишається як був (AC-11). | `src/app/App.tsx`; spec §6.1 |
| Content-Security-Policy | Без змін і без послаблень (ADR-0008 кроку 2). Нових ресурсів, `style=`-атрибутів чи мережевих запитів немає. e2e проти production-збірки ловить порушення CSP у консолі й мережеві запити під час зміни кольорів. | ADR-0008 кроку 2 |
| Колірний простір PNG | Canvas растеризації створюється з `{ colorSpace: 'srgb' }`; PNG з `toBlob` не отримує вбудованого колірного профілю. e2e розпізнає модулі за відомими застосованими кольорами, а не порогом яскравості. | `src/features/download-qr/browserDownload.ts`; `e2e/support/download.ts` |
| Колір зіниці | `swapColors` і `resetColors` змінюють лише `moduleColor` і `backgroundColor`; `eyePupilColor` лишається `null` (зіниця малюється кольором модулів). Взаємодію з інваріантом визначить крок 6 (spec §8 OQ3). | `src/core/colors` |
| UI-примітиви | Група зразків і кнопки дій — локальні для фічі; у `src/shared/ui` переїдуть, коли знадобляться другій фічі (кроки 5–6 — вибір форми). Стилі — лише токени з `tokens.css`. | `CLAUDE.md` §Structure |
| Logging / ID strategy / Events / i18n | Logging — немає. ID — N/A, сутностей, що зберігаються, немає. Events — N/A: props вниз, колбеки вгору. Поки поле hex-коду «брудне», hook `useCommitOnOutsidePointer` слухає на `document` у capture-фазі `pointerdown`, `pointerup`, `pointercancel`, `click`, `keydown` і `contextmenu`; коли поле чисте, слухачів немає (ADR-0002). Інтерфейс лише англійською. | — |

## 9. Architecture decisions

| # | Title | Status | Section |
|---|---|---|---|
| [0001](./adr/0001-add-colors-feature-with-pure-core-colors-module.md) | Додати фічу `colors` і чистий модуль ядра `src/core/colors`, а застосовану пару тримати в `StyleSettings` | Accepted | §4, §5 |
| [0002](./adr/0002-commit-hex-draft-on-blur-and-outside-pointerdown.md) | Застосовувати незавершений hex-код на blur поля й на pointerdown поза полем | Accepted | §4 |
| [0003](./adr/0003-pin-preview-on-phone-with-sticky-shell-area.md) | Закріпити прев'ю на телефоні sticky-областю оболонки сторінки | Accepted | §4 |

ADR-файли лежать у `docs/features/qr-colors/adr/` (0001–0003). Рішення, на які спирається фіча без перегляду: проєктні `docs/adr/0001…0004` (зокрема 0002 — PNG як растеризація SVG), ADR-0005, 0006, 0007, 0008, 0009 кроку 2 (`docs/features/live-qr-preview/adr/`) і ADR-0001 кроку 3 (`docs/features/download-qr/adr/`).

## 10. Quality requirements

Кожна ціль із §1 розгорнута в сценарій. Цільові числа — дослівно зі spec §6.

**QG-1. Точні кольори без невидимого коду**
- **When:** відвідувач застосував колір модулів «#2a1e16» і колір фону «#fde8d7» і завантажує SVG і PNG (AC-08); вводить «#ff6b35ff», «orange», «rgb(255, 107, 53)», «#ff6b3» (AC-04); обирає для фону колір модулів будь-яким способом, зокрема «#2A1E16» (AC-05); прев'ю показує пари «стандартна», «пастельна», «інверсія».
- **Then:** SVG містить рівно два значення кольору — застосовані колір модулів і колір фону; 0 пікселів PNG поза цими двома кольорами (коли всі форми квадратні), поле тиші кольору фону. 0 розбіжних модулів між файлом і прев'ю для трьох пар: стандартна, пастельна (світле на світлому), інверсія. Хибний формат і однакові кольори не застосовуються: прев'ю й обидва файли зберігають останню застосовану пару. У розмітку не потрапляє жоден рядок, крім `#rrggbb`.
- **How verify:** юніт-тести `parseHexColor` (усі записи AC-02, AC-04, пробільні символи, ін'єкційні рядки на кшталт `#fff" onload="`) і `applyColor` / `swapColors` / `resetColors`. e2e-аналіз пікселів у Chromium (`pngjs`, сирі значення sRGB) і підрахунок значень кольору в SVG; модулі розпізнаються за відомими застосованими кольорами, а не за порогом яскравості «темніше за 128». Файли, завантажені вручну в кожному з 5 браузерів перед ship, проходять той самий аналіз сирих значень пікселів (не екранна піпетка). Security review (spec §6.1).

**QG-2. Наживо на будь-якому пристрої**
- **When:** відвідувач обирає зразок чи застосовує hex-код для вмісту за крок до межі місткості QR-коду; перетягує в системному виборі кольору; на телефоні торкається зразків, «скинути кольори» чи «поміняти місцями»; має незастосований код у полі й торкається дії завантаження.
- **Then:** час від вибору зразка чи застосування hex-коду до оновленого прев'ю ≤ 100 мс, p95. При 30 подіях зміни кольору за секунду прев'ю показує найновіший колір не пізніше ніж за 100 мс після його події (p95); останній колір перетягування показано завжди; жодна довга задача головного потоку не перевищує 100 мс при 4× сповільненні CPU. На в'юпортах 360×640 і 390×844 увесь код у прев'ю лишається у видимій області, поки фокус чи дотик на будь-якому зразку, «скинути кольори» чи «поміняти місцями». Файл несе код із поля, застосований до дії (ADR-0002).
- **How verify:** e2e у Chromium зі сповільненням CPU в 4× (імітація телефона середнього класу), 20 виборів; e2e із синтетичними подіями зміни кольору (Playwright не керує нативним вибором кольору) + PerformanceObserver для довгих задач; ручна перевірка в 5 браузерах. e2e з мобільними в'юпортами (перевірка, що прямокутник прев'ю в межах в'юпорта). Компонентний тест: `pointerdown` поза полем без `blur` → `onStyleChange` раніше за `click`. Ручна перевірка на справжніх iOS і Android перед ship.

**QG-3. Доступний і стабільний вибір**
- **When:** відвідувач із клавіатурою чи зчитувачем екрана переходить Tab до зразків, стрілками й пробілом обирає їх, отримує пояснення AC-04 / AC-05; натискає «скинути кольори» й «поміняти місцями».
- **Then:** 0 порушень рівня serious/critical; межа кожного зразка має контраст ≥ 3:1 до поверхні сторінки (WCAG 1.4.11). Зсув розкладки (CLS) = 0 при появі й зникненні пояснень біля кольорів, при «скинути кольори» й «поміняти місцями». 0 порушень політики безпеки сторінки й 0 мережевих запитів під час зміни кольорів. Початкове завантаження JS досі ≤ 120 kB gzip.
- **How verify:** автоматична a11y-перевірка (axe) в e2e; юніт-перевірка контрасту зразків і токенів поверхні (`--color-swatch-border` проти `--color-bg`, `--color-surface`, `--color-surface-muted`); компонентні тести групи радіокнопок (фокус на вибраному чи першому зразку, стрілка обирає, збіг — фокус без застосування); e2e-сценарій CLS; e2e проти production-збірки з перевіркою консолі й мережевого логу; розмір бандла в логах `pnpm build`. Озвучення зчитувачем — ручна перевірка (spec §7).

## 11. Risks and technical debt

| Risk / debt | Severity | Mitigation | Owner |
|---|---|---|---|
| R1. До кроку 7 «поміняти місцями» й пастельні зразки дають код, який частина сканерів не прочитає, без попередження (рішення власника, spec §1) | Medium | Ручне сканування — 8 результатів (4 файли × 2 камери: інверсія й пастель × SVG і PNG × камери iOS і Android) з записом у changelog перед `ship`; дані йдуть у пороги D3 кроку 7 | Fedichkin Denis |
| R2. Safari чи Firefox застосовує керування кольором до canvas або вбудовує колірний профіль у PNG, і пікселі відходять від застосованих кольорів (spec §6 «Точність кольорів у файлах») | Medium | `colorSpace: 'srgb'` у `browserDownload.ts`; аналіз сирих пікселів файлів із кожного з 5 браузерів перед `ship`; браузер, що не пройшов, фіксується в changelog | Fedichkin Denis |
| R3. Sticky-прев'ю на телефоні поруч з екранною клавіатурою перекриває поле hex-коду або стрибає при її появі (ADR-0003) | Medium | Прев'ю перестає бути sticky, поки фокус у текстовому полі (`:has`); ручна перевірка Safari на iOS і Chrome на Android перед `ship` | Fedichkin Denis |
| R4. Security review шляху «поле hex-коду / системний вибір → `HexColor` → SVG» ще не проведено (spec §6.1) | Medium | Провести review до `sdd:ship` (на `sdd:review` — окремий фокус): `parseHexColor`, `applyColor`, відсутність інших творців `StyleSettings`, CSP | Fedichkin Denis |
| R5. Контрольований `<input type="color">` під час перетягування: React повертає DOM-значення до prop після пропущеного збігу, і нативна панель може смикатися | Low | `tasks` обирає форму: значення поля синхронізується через ref, поки панель відкрита; ручна перевірка в 5 браузерах | Fedichkin Denis |
| R6. Brownfield: `moduleMatrix` в `e2e/support/download.ts` визначає темний модуль порогом яскравості < 128 і хибно впаде на інверсії (spec §6) | Low | Задачі цього кроку переводять класифікатор на відомі застосовані кольори; наявні e2e кроку 3 переходять на нього | Fedichkin Denis |
| R7. Brownfield: перехід оболонки на іменовані області (ADR-0003) змінює розкладку, яку перевіряють e2e кроків 2–3 (`a11y-layout.spec.ts`, CLS-сценарії) | Low | Задачі цього кроку переглядають ці перевірки; на `≥ 48rem` розкладка лишається тією самою | Fedichkin Denis |
| R8. Safari на macOS за замовчуванням не переходить Tab на радіокнопки (налаштування «Press Tab to highlight each item»), тож AC-10 може виглядати порушеним | Low | Ручна перевірка з увімкненим налаштуванням; результат — у changelog | Fedichkin Denis |
| R9. Колір зіниці кроку 6 і інваріант: після кроку 6 «поміняти місцями» на чорній зіниці дає зіницю кольору фону (spec §8 OQ3, D7) | Low | Інваріант цього кроку охоплює лише пару «колір модулів — колір фону»; spec кроку 6 вирішує решту — due before `sdd:specify eye-style` | Fedichkin Denis |
| R11. Точні англійські тексти пояснень (формат hex-коду, однакові кольори), назв груп, зразків і дій «скинути кольори» / «поміняти місцями» ще не визначено (решта spec §8 OQ2) | Low | Визначити в `screens` за тоном канону (Microcopy tone) — due before `sdd:screens` | Fedichkin Denis |
| R10. `docs/architecture-map.md` відображає 329e59e (до scaffold) і досі описує цільовий скелет | Low | `/sdd:survey` після мерджу цього кроку оновить мапу й зафіксує кроки 2–4 як прецеденти | Fedichkin Denis |

**Accepted debt (acceptable in v1, plan to fix later):**
- Група зразків і кнопки дій локальні для фічі; винесення в `src/shared/ui` — коли їх потребуватиме друга фіча.
- Правило «рівно два кольори у файлі» перевіряється лише для квадратних форм; кроки 5–6 переглядають його для інших форм (spec §6).
- Рантайм-телеметрії немає за рішенням про приватність; поведінка нативного вибору кольору й екранної клавіатури відома лише з ручного прогону перед `ship`.

## 12. Glossary

Канонічні терміни — з `CONTEXT.md` (кореневий, кроку 4 і кроку 2 `docs/features/live-qr-preview/CONTEXT.md`). Рядки з позначкою «нове» з'явилися під час design і ще не внесені в `CONTEXT.md`: кандидати для `/sdd:glossary qr-colors`.

| Term | Meaning |
|---|---|
| відвідувач | Будь-яка людина, що відкрила сторінку генератора; акаунтів немає (CONTEXT, корінь). |
| колір модулів | Суцільний непрозорий колір усіх темних модулів, разом із рамками й зіницями кутових очей, поки зіниця не має власного кольору; за замовчуванням чорний (CONTEXT, корінь). |
| колір фону | Суцільний непрозорий колір усього квадрата коду під модулями, разом із полем тиші; за замовчуванням білий (CONTEXT, корінь). |
| інваріант «кольори не однакові» | Колір модулів завжди відрізняється від кольору фону; налаштування, що зробило б їх однаковими, не застосовується (CONTEXT, корінь §Invariants). |
| зразок кольору | Готовий колір із короткого набору біля налаштування кольору, який відвідувач обирає одним дотиком (CONTEXT, крок 4). |
| модуль | Одна квадратна клітинка матриці QR-коду (CONTEXT, корінь). |
| поле тиші | Порожня смуга фону навколо коду шириною щонайменше 4 модулі (CONTEXT, корінь). |
| налаштування стилю | Усі параметри вигляду QR; у коді — `StyleSettings` (CONTEXT, корінь). |
| прев'ю | Область сторінки, що показує QR-код для поточного вмісту й налаштувань стилю (CONTEXT, корінь). |
| завантажений файл | SVG- або PNG-файл — точна копія актуального коду в прев'ю на момент натискання (CONTEXT, корінь). |
| актуальний код / демо-код / застарілий код | Стани прев'ю кроку 2: `current` / `demo` / `stale` (CONTEXT, крок 2). |
| довільний колір (нове) | Будь-який колір, заданий системним вибором кольору чи hex-кодом, а не зразком (з NOT-речення CONTEXT кроку 4). |
| застосований колір (нове) | Колір у `StyleSettings`, яким намальовано прев'ю й файли; NOT текст у полі hex-коду. |
| незастосований текст (нове) | Текст у полі hex-коду, що відрізняється від застосованого кольору: недописаний, хибного формату чи відхилений інваріантом. |
| завершення введення (нове) | Enter, `blur` поля hex-коду або `pointerdown` поза ним (ADR-0002); лише тоді текст перевіряється й застосовується. |
| системний вибір кольору (нове, технічний) | Нативна панель `<input type="color">` браузера чи ОС поверх сторінки; надсилає події `input` під час перетягування і `change` при завершенні. |
