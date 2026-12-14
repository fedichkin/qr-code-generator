---
status: Draft
owner: "Fedichkin Denis"
reviewers: ["Tech Lead", "Security Lead"]
updated_at: "2026-12-13"
feature_size: "S"
target_surfaces: [web-frontend]
---

# Software Architecture Document — eye-style

## 1. Introduction and goals

**Intent.** Відвідувач окремо обирає форму рамки й форму зіниці трьох кутових очей. Кожна з них — квадрат (за замовчуванням), заокруглений квадрат або коло, тож доступно 9 поєднань. Відвідувач також задає колір зіниці: «як колір модулів» (за замовчуванням) або власний (spec §1, §2). Колір зіниці ніколи не збігається з кольором фону, а «поміняти місцями» й «скинути кольори» дають передбачуваний результат. Вибір одразу перемальовує прев'ю в будь-якому його стані, а обидва завантажені файли несуть ті самі очі. У наборі лише форми, підтверджені ручними скануваннями, тож попередження про форму немає.

Архітектурно крок 6 робить таке:

- додає UI-фічу форм очей;
- виносить групу варіантів форм у `src/shared/ui`;
- розширює типи форм очей у `src/core/style` і геометрію в `src/core/render`;
- робить колір зіниці третім кольором фічі `colors`. Ядро `src/core/colors` перевіряє обидва блокуючі інваріанти.

Шов для рамок і зіниць уже заклав крок 5: очі — цілі фігури поза шаром крапок (dot-shape ADR-0002).

**Top-3 quality goals (1-liners; full scenarios in §10):**

1. **Код сканується й несе рівно обрані очі.** Очі не змінюють ні вмісту, ні матриці модулів. Кожне око лишається в тих самих 7×7 модулях із тим самим центром, а рамку й зіницю всюди розділяє смуга кольору фону. Прев'ю й обидва файли мають 0 розбіжностей у кожному з 9 поєднань. Квадратні рамка й зіниця за будь-якої форми крапок дають PNG піксель у піксель як до кроку. Кожна неквадратна форма в наборі має успішні ручні сканування (AC-01, AC-02, AC-08…AC-10, spec §6).
2. **Колір зіниці узгоджений із кольорами кроку 4.** Колір зіниці, рівний кольору фону, не застосовується, а пояснення з'являється біля поля, яке змінювали. Порушення обох інваріантів показує лише пояснення кроку 4. «Поміняти місцями» лишає власну зіницю, якщо вона не збіглася б із новим фоном, а «скинути кольори» скидає й зіницю. Колір зіниці потрапляє в розмітку лише через ту саму точку перевірки, що й кольори кроку 4 (AC-03…AC-07, spec §6.1).
3. **Наживо, доступно й приватно.** Від вибору форми рамки, форми зіниці чи кольору зіниці до оновленого прев'ю минає ≤ 100 мс p95 на найдовшому вмісті, а цілі «наживо» кроків 2, 4 і 5 тримаються з круглими очима. Форми утворюють дві групи радіокнопок, axe знаходить 0 порушень serious/critical, а налаштування очей ніде не зберігаються й не передаються (AC-11…AC-14, spec §6).

Порядок є пріоритетом: коли два рішення конфліктують, виграє ціль, що стоїть вище.

**Stakeholders.**

| Role | Interest | Sign-off owner? |
|---|---|---|
| відвідувач | Обирає форми очей і колір зіниці з десктопа, телефона, клавіатури чи зчитувача екрана; завантажує код і очікує, що він сканується | No |
| Власник проєкту (Fedichkin Denis) | Портфоліо-проєкт; критерій успіху брифу §7 — стилізований код, що сканується, за одну сесію. Проводить 12 ручних сканувань (плюс по 4 на кожне поєднання, яке не декодує CI) — умову ship (spec §6 «Сканування телефонами») — і приймає фічу на `ship` | Yes |
| Tech Lead | Затверджує SAD; стежить за спільними з кроками 4 і 5 модулями `src/core/colors`, `src/core/render`, `src/features/colors`, `src/features/dot-shape` | Yes |
| Security Lead | Підтверджує вердикт spec §6.1 «security review N/A». Колір зіниці йде в розмітку лише через `parseHexColor` і `applyColor`, як кольори кроку 4. Форми — закритий набір значень | Yes |

<!-- Decision overrides (¶4) — populated by the critic resolution loop, empty otherwise. -->

## 2. Constraints

**Technical.**
- TypeScript ~6.0 (strict), рантайм — браузер; Node.js 24 лише для інструментів (`docs/adr/0001-stack-react-typescript-vite.md`).
- React 19, Vite 8, Vitest 5 + jsdom, Playwright 1.65 (Chromium) з `@axe-core/playwright`, `jsqr` і `pngjs` (`package.json`). Нових runtime-залежностей крок не додає.
- SVG — єдине джерело правди. Прев'ю вставляє рядок `renderSvg(code, style)` inline, SVG-файл — той самий рядок, а PNG — його растеризація через `<canvas>` (`docs/adr/0002-qr-rendering-own-svg-renderer.md`, ADR-0006 кроку 2, ADR-0003 кроку 3).
- Рендер малює чотири шари: фон, крапки (модулі поза `finder`), рамки й зіниці очей цілими фігурами (dot-shape ADR-0002). Корінь `<svg>` має `crispEdges`, а `geometricPrecision` отримує лише `<path>` неквадратних крапок (dot-shape ADR-0003). `eyeFrame` і `eyePupil` у `src/core/render/shapes.ts` уміють лише квадрат і закінчуються `assertNever`.
- `StyleSettings` — плоский запис (ADR-0007 кроку 2). Поля `eyeFrameShape`, `eyePupilShape` і `eyePupilColor: HexColor | null` уже є (`null` = «як колір модулів»), а `EyeFrameShape` і `EyePupilShape` поки дорівнюють `'square'` (`src/core/style/style.ts`). Редуктор `styleChanged` замінює стиль цілком, а `reset` після відновлення з кешу «назад/вперед» стиль зберігає (`src/core/preview/preview.ts`).
- `src/core/colors/pair.ts` перевіряє лише інваріант «колір модулів ≠ колір фону». `swapColors` міняє лише модулі й фон, `resetColors` лишає `eyePupilColor`. `ColorSettings.act` диспатчить зміну, лише коли змінився колір модулів чи фону (`src/features/colors/ColorSettings.tsx`).
- `src/shared/ui` порожній; група варіантів форм із мініатюрами живе у фічі `dot-shape` (accepted debt кроку 5: «переїде, коли знадобиться кроку 6»).
- Чисте ядро `src/core` без React і DOM + UI-фічі `src/features/*`, фічі не імпортують одна одну; межу перевіряє ESLint `no-restricted-imports` (`docs/adr/0003-module-style-pure-core-feature-ui.md`).
- Production-CSP з ADR-0008 кроку 2 не послаблюється: колір і `shape-rendering` ідуть лише в presentation-атрибути SVG, не в `style=`.
- Межа місткості — версії 1–17, найдовший вміст — 504 байти (ADR-0009 кроку 2). Бюджет початкового JS ≤ 120 kB gzip у `pnpm build`. Vite `base: '/qr-code-generator/'`.

**Organisational.**
- Один розробник, він же власник проєкту. Дедлайну немає (`docs/idea-brief.md` §4); розмір S (`.size`), маршрут `quick` (`.route`).
- Зона кроку в `docs/roadmap.md` §Execution path — `src/features/eye-style/` + `src/core/eyes/` (new). Фактична зона ширша (§5, ADR-0001, ADR-0002), тож рядок роадмапа оновлюється (§11 R5).
- Ручні сканування телефонами — умова ship, їх виконує власник (spec §6, §7).

**Conventions.**
- `CLAUDE.md` і `docs/architecture-map.md` §Conventions (мапа застаріла, §11 R12).
- Очікувані збої повертаються як `Result<T, CoreError>` з `src/core/result.ts`, без винятків. Текст для сторінки береться з `code`, а `CoreError.message` не показується (`src/features/colors/messages.ts`).
- Тести поруч із кодом (`*.test.ts(x)`). PNG і завантаження перевіряються лише Playwright, не в jsdom.
- Стилі — CSS Modules + змінні з `src/shared/styles/tokens.css`. Мініатюри малюються кольорами інтерфейсу з токенів, а не кольорами відвідувача (AC-12). Імпорти через `@/`; код, тести й коміти англійською; мова інтерфейсу англійська.
- Компонент може жити в `src/shared/ui` лише тоді, коли його потребують ≥ 2 фічі (`CLAUDE.md` §Structure).

**Regulatory / external.**
- Форми й колір очей — публічні дані; нічого не зберігається й не передається (spec §6.1, AC-14). Регуляторного контуру немає.
- Security review — N/A за spec §6.1: колір зіниці проходить ту саму сувору перевірку формату, що й кольори кроку 4, а форми — закритий набір значень. `review` перевіряє, що колір зіниці не оминає спільної точки перевірки.

## 3. Context and scope

Генератор QR — одна статична сторінка, що повністю працює в браузері відвідувача. Крок 6 додає до налаштувань стилю форми рамки й зіниці кутових очей і колір зіниці. Нових зовнішніх систем він не вводить. Межі довіри дві. Перша — значення перемикача форми стає типом `EyeFrameShape` чи `EyePupilShape` лише після перевірки на набір. Друга — текст hex-коду чи значення системного вибору кольору зіниці стає `HexColor` лише через `parseHexColor` і `applyColor`. Камера телефона — зовнішній учасник поза сторінкою: вона сканує прев'ю чи PNG на екрані, а ручні сканування власника перед ship визначають набір форм.

<!-- brownfield: HEAD cc3bec3 — src/core/{qr,render,preview,style,export,colors,result.ts}; фічі content-input, qr-preview, colors, dot-shape, download-qr; src/shared/ui порожній. App: useReducer(editorReducer), useMemo(renderSvg), області input/preview/settings/actions (qr-colors ADR-0003). renderSvg: фон, крапки без finder, рамки й зіниці цілими фігурами (eyeFrame/eyePupil лише 'square'), зіниці fill = eyePupilColor ?? moduleColor. pair.ts: applyColor/swapColors/resetColors ігнорують зіницю. ColorSettings: локальні чернетки й пояснення двох полів, act() диспатчить лише при зміні модулів чи фону. DotShapeSettings: група радіокнопок над DOT_SHAPES з isDotShape, ShapeThumbnail, SHAPE_LABELS. e2e: inCornerEye (download.ts) лише перевіряє, чи клітинка в межах ока 7×7, і лишається правильним; expectSolidEyes (dot-shape-download.spec) і перевірки рівності moduleMatrix на центрах модулів ока (download.spec, colors-download.spec, dot-shape-download.spec) вважають кожен темний модуль ока зафарбованим. architecture-map.md відображає 329e59e (до scaffold) — код прочитано напряму. -->

**External systems (in / out):**

| Actor or system | Type | Interaction |
|---|---|---|
| відвідувач | Person | Обирає форми рамки й зіниці та колір зіниці дотиком, мишею, клавіатурою чи зі зчитувачем екрана; завантажує код; наводить камеру на прев'ю чи файл |
| Системний вибір кольору | System (external) | Нативна панель ОС поверх сторінки для кольору зіниці, як для кольорів кроку 4; її значення проходить `parseHexColor` |
| Камера телефона (iOS / Android) | System (external) | Сканує прев'ю на телефоні чи PNG на екрані комп'ютера поза сторінкою; ручні сканування власника перед ship вирішують, які форми входять у набір (AC-09) |
| Менеджер завантажень браузера | System (external) | Отримує SVG- і PNG-файл з обраними очима (крок 3, без змін) |
| GitHub Pages | System (external) | Віддає статичну збірку `dist/` за HTTPS при відкритті; під час зміни очей сторінка до нього не звертається |
| Мережа, сховище браузера, адреса сторінки | — | Свідомо не використовуються для налаштувань очей: 0 мережевих запитів, жодного запису (spec §6, AC-14) |

**C4 Context (L1):**

```mermaid
C4Context
    title eye-style — System Context

    Person(visitor, "відвідувач", "Обирає форми очей і колір зіниці, завантажує код, сканує його телефоном")
    System(app, "Генератор QR", "Статична сторінка в браузері: поле вмісту, кольори з кольором зіниці, форма крапок, форми очей, прев'ю й дії завантаження")
    System_Ext(picker, "Системний вибір кольору", "Нативна панель ОС для вибору кольору")
    System_Ext(camera, "Камера телефона", "Штатна камера iOS чи Android, сканує прев'ю або PNG на екрані")
    System_Ext(downloads, "Менеджер завантажень браузера", "Зберігає SVG і PNG у сховище пристрою")
    System_Ext(pages, "GitHub Pages", "Статичний хостинг збірки dist/")

    Rel(pages, app, "Віддає збірку один раз при відкритті", "HTTPS")
    Rel(visitor, app, "Обирає форми очей і колір зіниці", "дотик, миша, клавіатура")
    Rel(app, picker, "Відкриває для кольору зіниці, отримує значення")
    Rel(app, downloads, "Передає файли з обраними очима", "blob-адреса, download")
    Rel(visitor, camera, "Наводить на прев'ю чи файл на екрані")
    Rel(camera, app, "Зчитує код з прев'ю на екрані", "оптично")
```

Контекст: відвідувач налаштовує очі на сторінці, яку один раз віддає GitHub Pages. Колір зіниці можна взяти й із системного вибору кольору ОС. Файли з обраними очима сторінка передає менеджеру завантажень браузера, як у кроці 3, без мережі. Камера телефона зчитує код оптично й зі сторінкою інакше не взаємодіє.

## 4. Solution strategy

**Target surface.** `[web-frontend]` — одна поверхня, статичний SPA у браузері відвідувача. Сервера немає (бриф §5), а `ux-flows.md` описує всі сім user stories на єдиному екрані SCR-01. Ядро не публікується, тож окремої поверхні для `src/core` немає.

**UI-architecture (web-frontend).** Клієнтський SPA на React + Vite без серверного рендерингу, успадкований з `docs/adr/0001-stack-react-typescript-vite.md`; нового ADR немає. Роутингу й стору стану не додається. Форми очей і колір зіниці живуть у `StyleSettings` редуктора `src/app/App.tsx` (ADR-0005 кроку 2) і доходять до прев'ю й `download-qr` через наявний prop `style`.

**Top strategic choices (the seeds for ADRs):**

1. **Нова фіча `eye-shape`, набори форм очей у `src/core/style`, спільна група варіантів у `src/shared/ui`** ([ADR-0001](./adr/0001-add-eye-shape-feature-and-extract-shape-options-to-shared-ui.md)). `EyeFrameShape` і `EyePupilShape` розширюються до `'square' | 'rounded' | 'circle'`. Поруч із `DOT_SHAPES` / `isDotShape` з'являються `EYE_FRAME_SHAPES` / `isEyeFrameShape` і `EYE_PUPIL_SHAPES` / `isEyePupilShape` — одне джерело набору для сторінки й рендера (сигнал 8 ux-flows). Група радіокнопок із мініатюрами переїжджає з `dot-shape` у `src/shared/ui/ShapeOptions`, і нею користуються обидві фічі. Група, де лишився тільки квадрат, не показується (AC-09).
2. **Колір зіниці — третій колір фічі `colors`, обидва інваріанти — у `src/core/colors`** ([ADR-0002](./adr/0002-keep-pupil-color-in-colors-feature-and-check-both-invariants-in-core.md)). `ColorTarget` отримує `'pupil'`. `applyColor` перевіряє спершу «модулі ≠ фон», потім «зіниця ≠ фон» і повертає новий код `pupil-background`. `swapColors` повертає зіницю до «як колір модулів», коли вона збіглася б із новим фоном, а `resetColors` скидає й зіницю. `ColorSettings` отримує третій `ColorField` із першим варіантом «як колір модулів». Чернетки, пояснення й дії «скинути» / «поміняти» лишаються в одному компоненті, як вимагають AC-04 і AC-07 (сигнали 4–7 ux-flows).
3. **Рамки й зіниці — цілі фігури з явних дуг, згладжування по шару** (inline, продовжує dot-shape ADR-0002 і ADR-0003). Геометрія — дослівно spec §1, у `src/core/render/shapes.ts`. `geometricPrecision` отримує `<path>` рамок, лише коли рамка неквадратна, і `<path>` зіниць, лише коли зіниця неквадратна. Корінь лишає `crispEdges`, тож квадратні рамка й зіниця за будь-якої форми крапок піксельно ті самі, що до кроку. Альтернативу «криві очі під `crispEdges`» відкинув spec §1 (рішення про згладжені краї), тож окремого ADR немає (сигнал 1–2 ux-flows).
4. **Оновлення синхронне** (inline). Очі додають шість фігур до розмітки, тож перерахунок лишається синхронним у `useMemo` (ADR-0003 кроку 2), без воркера. Бюджет 100 мс p95 тримає latency-e2e (QG-3).

Each tactical decision in later sections should trace to one of these seeds. Tactical decisions that *contradict* a strategic choice are red flags — surface them in §11.

## 5. Building block view

Стиль той самий — легка гексагональна архітектура з `docs/adr/0003-module-style-pure-core-feature-ui.md`: чисте ядро `src/core` у центрі, UI-фічі навколо, `src/app` збирає сторінку й тримає спільний стан. Крок додає одну фічу й перший спільний UI-примітив, розширює типи й геометрію очей і переводить кольори на модель із трьох кольорів ([ADR-0001](./adr/0001-add-eye-shape-feature-and-extract-shape-options-to-shared-ui.md), [ADR-0002](./adr/0002-keep-pupil-color-in-colors-feature-and-check-both-invariants-in-core.md)):

- **`src/core/style`** — `EyeFrameShape` і `EyePupilShape` дорівнюють `'square' | 'rounded' | 'circle'`. Додаються `EYE_FRAME_SHAPES`, `EYE_PUPIL_SHAPES` (порядок інтерфейсу, перша форма — стандартна) і гарди `isEyeFrameShape`, `isEyePupilShape`. `StyleSettings` і `DEFAULT_STYLE` за складом не змінюються.
- **`src/core/render`** — `eyeFrame` і `eyePupil` у `shapes.ts` отримують гілки `rounded` і `circle` з геометрією spec §1 (§8 «Геометрія очей»). `renderSvg` додає `shape-rendering="geometricPrecision"` до `<path>` рамок чи зіниць неквадратної форми. Сигнатура `renderSvg(code, style, options)` не змінюється.
- **`src/core/colors`** — `ColorTarget = 'module' | 'background' | 'pupil'`. `applyColor` перевіряє обидва інваріанти; новий код `PUPIL_BACKGROUND = 'pupil-background'`; `followModuleColor(style)` повертає зіницю до «як колір модулів». `swapColors` і `resetColors` отримують правила зіниці (AC-06, AC-07). У `swatches.ts` з'являється `PUPIL_SWATCHES` — п'ять зразків модулів без Black.
- **`src/features/colors`** — `ColorSettings` має три поля (модулі, фон, зіниця) з тим самим локальним станом чернетки й пояснення. `act` завершує три чернетки й диспатчить, якщо змінився будь-який із трьох кольорів. `ColorField` отримує необов'язковий перший варіант групи зразків «як колір модулів» (`follow`). `messages.ts` отримує текст для `pupil-background`.
- **Нова UI-фіча `src/features/eye-shape`** — `EyeShapeSettings` отримує від `App` `style` і `onStyleChange(style)`. Вона рендерить дві групи `ShapeOptions`: «форма рамки» над `EYE_FRAME_SHAPES` і «форма зіниці» над `EYE_PUPIL_SHAPES`. Група з одним варіантом не рендериться. Значення проходить `isEyeFrameShape` / `isEyePupilShape`, і лише тоді фіча викликає `onStyleChange` зі зміненим одним полем. Також тут `EyeThumbnail` (статична мініатюра ока) і `labels.ts`. Локального стану фіча не має.
- **Новий примітив `src/shared/ui/ShapeOptions`** — `<fieldset>` із `<legend>` і нативними радіокнопками-картками: мініатюра, видима назва, позначка «✓». Його розмітку й стилі перенесено з `DotShapeSettings` без змін поведінки. Мініатюру й назви передає фіча.
- **`src/features/dot-shape`** — `DotShapeSettings` рендерить `ShapeOptions` замість власної розмітки; поведінка й тести не змінюються.
- **`App`** рендерить `<EyeShapeSettings style={style} onStyleChange={…} />` в області `settings` під `DotShapeSettings` і диспатчить наявну `styleChanged`. `editorReducer` і `App.module.css` не змінюються.
- **`download-qr`, `qr-preview`, `content-input`, `src/core/{qr,preview,export}`** не змінюються. Очі доходять до прев'ю й файлів через наявний prop `style`.
- **`e2e/support`** — розпізнавання очей за контрольними точками замість припущення про суцільне око, перевірка суміші для третього кольору, декодер, параметризований формами очей (§8 «Тестовий харнес»).

**Internal decomposition:**

```
src/
├── core/
│   ├── style/           EyeFrameShape, EyePupilShape = 'square' | 'rounded' | 'circle';
│   │                    EYE_FRAME_SHAPES, EYE_PUPIL_SHAPES, isEyeFrameShape, isEyePupilShape
│   ├── render/          shapes.ts — eyeFrame / eyePupil: rounded, circle
│   │                    render.ts — geometricPrecision на <path> неквадратних рамок і зіниць
│   ├── colors/          pair.ts — ColorTarget 'pupil', PUPIL_BACKGROUND, followModuleColor,
│   │                    правила зіниці в swapColors / resetColors; swatches.ts — PUPIL_SWATCHES
│   ├── qr/ preview/ export/ result.ts   без змін
├── shared/ui/
│   └── ShapeOptions/    ShapeOptions.tsx (+ .module.css, .test.tsx), index.ts — new
├── features/
│   ├── eye-shape/       EyeShapeSettings.tsx (+ .module.css, .test.tsx), EyeThumbnail.tsx,
│   │                    labels.ts, index.ts — new
│   ├── colors/          ColorSettings — третє поле й дії з зіницею; ColorField — варіант follow;
│   │                    messages.ts — pupil-background
│   ├── dot-shape/       DotShapeSettings на ShapeOptions
│   ├── download-qr/ content-input/ qr-preview/   без змін
├── shared/styles/       tokens.css — без нових токенів
└── app/
    └── App.tsx          EyeShapeSettings в області settings під DotShapeSettings
e2e/                     eye-style*.spec.ts (назви уточнить tasks); support/ — контрольні точки очей,
                         суміш із третім кольором, декодер за формами очей
```

**C4 Container (L2):**

```mermaid
C4Container
    title eye-style — Containers

    Person(visitor, "відвідувач", "Обирає форми очей і колір зіниці, завантажує код")

    Container_Boundary(tab, "Вкладка браузера") {
        Container(spa, "Сторінка генератора", "React 19 SPA, CSS Modules", "App з областями сторінки, фічі content-input, qr-preview, colors з кольором зіниці, dot-shape, eye-shape і download-qr, примітив ShapeOptions")
        Container(core, "Ядро QR", "TypeScript, чисті функції", "Матриця, стиль і набори форм, SVG-рендер крапок, рамок і зіниць, правила трьох кольорів з двома інваріантами, редуктор прев'ю, правило розміру експорту")
        Container(uqr, "uqr", "npm-пакет", "Кодує байти в матрицю модулів з типом кожного модуля")
    }

    System_Ext(picker, "Системний вибір кольору", "Нативна панель ОС")
    System_Ext(downloads, "Менеджер завантажень браузера", "Зберігає файл у сховище пристрою")
    System_Ext(pages, "GitHub Pages", "Статичний хостинг збірки dist/")

    Rel(pages, spa, "Віддає HTML, JS і CSS при відкритті", "HTTPS")
    Rel(visitor, spa, "Обирає форми очей і колір зіниці", "дотик, миша, клавіатура")
    Rel(spa, picker, "Відкриває для кольору зіниці")
    Rel(spa, core, "Перевіряє форму й колір, отримує SVG-рядок з обраними очима", "виклик функцій")
    Rel(core, uqr, "Передає байти UTF-8, отримує матрицю й типи модулів", "виклик функції")
    Rel(spa, downloads, "Передає Blob файлу з обраними очима", "blob-адреса, download")
```

Контейнери: усе живе у вкладці браузера. На сторінці генератора нова фіча `eye-shape` і третє поле фічі `colors` перевіряють обрану форму й колір зіниці в ядрі. Ядро віддає SVG-рядок з очима обраних форм і кольорів. Матрицю й типи модулів, як і раніше, воно бере в `uqr`. Колір зіниці можна взяти й із системного вибору кольору. Файли з тими самими очима сторінка передає менеджеру завантажень, а з GitHub Pages спілкується лише при відкритті.

## 6. Runtime view

Учасники — з §5: відвідувач, фічі `colors`, `eye-shape` і `download-qr` (частини «Сторінки генератора»), `App` (редуктор і `renderSvg`) та «Ядро QR». П'ять потоків нижче покривають усі AC, крім двох нерантаймових. Зміна форми синхронна й однокрокова. «Спершу завершити введення» і кеш «назад/вперед» — наявні механізми кроків 2 і 4.

**Critical flow 1: вибір форми рамки чи зіниці, незавершений hex-код і прев'ю в будь-якому стані (AC-01, AC-02, AC-07, AC-10, AC-11, AC-12)**

```mermaid
sequenceDiagram
    actor V as відвідувач
    participant C as colors
    participant E as eye-shape
    participant A as App
    participant Core as Ядро QR
    opt у полі hex-коду будь-якого кольору, зокрема зіниці, лишився незавершений текст
        alt дотик чи клік по варіанту форми
            Note over C: pointerdown у capture-фазі приходить раніше за click (qr-colors ADR-0002)
        else Tab з поля hex-коду
            Note over C: blur поля завершує введення
        end
        C->>Core: parseHexColor і applyColor
        alt дійсний код без порушення інваріантів
            Core-->>C: новий StyleSettings
            C->>A: onStyleChange з новим кольором
        else недійсний код чи порушення інваріанта
            Core-->>C: помилка invalid-hex, same-colors чи pupil-background
            C-->>V: текст лишається в полі з поясненням, колір без змін
        end
    end
    V->>E: обирає рамку коло дотиком, кліком, стрілкою чи пробілом
    E->>Core: isEyeFrameShape зі значенням перемикача
    alt значення поза набором
        Core-->>E: false
        Note over E: мовчки ігнорує, очі лишаються в останній дійсній формі, нового пояснення немає
    else форма набору
        Core-->>E: true
        E->>A: onStyleChange зі стилем, де змінено лише eyeFrameShape
        A->>A: styleChanged у редукторі, зіниця, крапки, кольори й вміст без змін
        alt прев'ю показує актуальний, демо- чи застарілий код
            A->>Core: renderSvg з кодом і новим стилем
            Core-->>A: SVG - рамки кільцями d7 і d5 з geometricPrecision, зіниці й крапки як були
            A-->>V: прев'ю перемальовано, демо- і застарілий код приглушені, коло позначено вибраним
        else немає коду
            A-->>V: немає коду і пояснення кроку 2 без змін, коло позначено вибраним
        end
    end
```

Форма зіниці проходить той самий шлях через `isEyePupilShape` і поле `eyePupilShape`. Матрицю модулів `renderSvg` не змінює: очі малюються поверх тих самих клітинок `finder` (AC-10).

**Critical flow 2: колір зіниці — власний, відмова інваріанту й повернення до «як колір модулів» (AC-03, AC-04, AC-05)**

```mermaid
sequenceDiagram
    actor V as відвідувач
    participant C as colors
    participant A as App
    participant Core as Ядро QR
    Note over V,Core: зіниця як колір модулів, поле hex-коду й системний вибір зіниці показують колір модулів
    alt зразок кольору зіниці
        V->>C: обирає зразок
        C->>Core: applyColor з ціллю pupil
    else перетягування в системному виборі кольору
        V->>C: перетягує вибір, кожне значення застосовується наживо
        C->>Core: parseHexColor і applyColor з ціллю pupil
        Note over C: мимохідний збіг із фоном під час перетягування пропущено мовчки
    else hex-код і Enter чи вихід з поля
        V->>C: вводить текст і завершує введення
        C->>Core: parseHexColor
        alt не колір у прийнятому записі
            Core-->>C: помилка invalid-hex
            C-->>V: пояснення формату під полем, текст лишається, прев'ю без змін
        else дорівнює показаному кольору модулів
            Core-->>C: той самий колір
            Note over C: ядро не викликається далі, зіниця лишається як колір модулів
        else дійсний і відмінний від показаного
            Core-->>C: HexColor
            C->>Core: applyColor з ціллю pupil
        end
    end
    opt applyColor викликано
        alt колір дорівнює кольору фону
            Core-->>C: помилка pupil-background
            C-->>V: біля поля зіниці пояснення про зіницю й фон, кольори попередні
        else колір відрізняється від фону
            Core-->>C: стиль із власним eyePupilColor
            C->>A: onStyleChange
            A->>Core: renderSvg
            Core-->>A: SVG - зіниці власного кольору, рамки й крапки кольору модулів
            A-->>V: прев'ю перемальовано, зміна кольору модулів далі зіницю не змінює
        end
    end
    V->>C: задає фону колір, рівний власній зіниці
    C->>Core: applyColor з ціллю background
    alt цей колір дорівнює й кольору модулів
        Core-->>C: помилка same-colors
        C-->>V: біля поля фону лише пояснення кроку 4
    else лише зіниця збігається з фоном
        Core-->>C: помилка pupil-background
        C-->>V: біля поля фону пояснення про зіницю й фон
    end
    V->>C: обирає варіант як колір модулів
    C->>Core: followModuleColor
    Core-->>C: стиль з eyePupilColor null
    C->>A: onStyleChange, пояснення про зіницю зникає
```

**Critical flow 3: «поміняти місцями» й «скинути кольори» з кольором зіниці (AC-06, AC-07)**

```mermaid
sequenceDiagram
    actor V as відвідувач
    participant C as colors
    participant A as App
    participant Core as Ядро QR
    V->>C: натискає Swap colors чи Reset colors
    Note over C: кнопка позначена COMMITS_DRAFTS_ITSELF, тож act сам завершує чернетки
    C->>Core: завершує чернетки модулів, фону й зіниці по черзі через parseHexColor і applyColor
    Core-->>C: стиль із застосованими дійсними кодами
    alt Swap colors
        C->>Core: swapColors
        Note over Core: модулі й фон обмінено, власна зіниця, рівна старому кольору модулів, стає null, інакше лишається
    else Reset colors
        C->>Core: resetColors
        Note over Core: модулі чорні, фон білий, eyePupilColor null, форми без змін
    end
    Core-->>C: новий стиль
    C->>C: відкидає незастосований текст і всі пояснення біля трьох кольорів
    opt змінився хоча б один із трьох кольорів
        C->>A: onStyleChange
        A->>Core: renderSvg
        Core-->>A: SVG із новими кольорами
        A-->>V: прев'ю перемальовано, обмін ніколи не блокується через зіницю
    end
```

**Critical flow 4: завантаження SVG і PNG з обраними очима (AC-08)**

```mermaid
sequenceDiagram
    actor V as відвідувач
    participant DQ as download-qr
    participant Core as Ядро QR
    participant X as Менеджер завантажень браузера
    Note over V,X: модулі 2a1e16, фон fde8d7, зіниця c8553d, рамка коло, зіниця заокруглена, крапки коло
    V->>DQ: натискає Download SVG
    DQ->>Core: renderSvg зі знімком стилю й розміром експорту
    Core-->>DQ: SVG-рядок, fill має рівно три значення кольору
    DQ->>X: SVG-файл
    V->>DQ: натискає Download PNG
    DQ->>Core: renderSvg зі знімком стилю й розміром експорту
    Core-->>DQ: той самий SVG-рядок
    DQ->>DQ: drawImage 1 до 1 на canvas sRGB
    alt усі форми квадратні
        Note over DQ: усе під crispEdges, кожен піксель точно один із застосованих кольорів
    else є неквадратна форма
        Note over DQ: краї згладжені, суміш фону з модулями чи із зіницею в межах 2 одиниць на канал, контрольні точки очей точні
    end
    DQ->>X: PNG-файл
    X-->>V: обидва файли збережено, скан повертає вміст символ у символ
```

**Critical flow 5: перезавантаження, нове відкриття й кеш «назад/вперед» (AC-14)**

```mermaid
sequenceDiagram
    actor V as відвідувач
    participant B as Браузер
    participant A as App
    participant Core as Ядро QR
    Note over V,Core: обрано рамку коло, зіницю коло й власний колір зіниці, нічого не пишеться в адресу, сховище чи мережу
    alt перезавантаження, нове відкриття або нове завантаження після назад чи вперед
        V->>B: перезавантажує або відкриває сторінку
        B->>A: завантажує сторінку наново
        A->>Core: renderSvg демо-коду з DEFAULT_STYLE
        Core-->>A: SVG із квадратними очима кольору модулів
        A-->>V: вибрано квадрати й як колір модулів, керовані перемикачі не беруть відновлених браузером значень
    else браузер відновлює сторінку з кешу назад чи вперед
        V->>B: назад, потім вперед
        B->>A: pageshow з persisted
        A->>A: reset редуктора стирає вміст, стиль з очима лишається
        A->>Core: renderSvg демо-коду зі збереженим стилем
        Core-->>A: SVG із круглими очима й власною зіницею
        A-->>V: вміст стерто, налаштування очей лишаються
    end
```

### Coverage: user stories і AC → потоки

| User story | Потоки |
|---|---|
| US-01 Обрати форму рамки й зіниці | Flow 1 |
| US-02 Задати колір зіниці | Flow 2 |
| US-03 Кольори кроку 4 узгоджені із зіницею | Flow 3 |
| US-04 Завантажити код з обраними очима | Flow 4 |
| US-05 Отримати код, що сканується | Flow 1 (матриця незмінна), Flow 4 (скан файлу); ручні сканування — N/A нижче (AC-09) |
| US-06 Налаштовувати очі з телефона й без миші | Flow 1 (стрілка, пробіл, дотик); розкладка — N/A нижче (AC-13) |
| US-07 Налаштування очей не лишаються після мене | Flow 5 |

| AC | Де показано |
|---|---|
| AC-01 | Flow 1 — гілка «актуальний, демо- чи застарілий код»; повернення до квадратів — той самий шлях з `'square'` |
| AC-02 | Flow 1 — стиль, де змінено лише одне поле форми; зміна кольорів форм не чіпає (Flow 2, 3) |
| AC-03 | Flow 2 — зразок, системний вибір, hex-код, «дорівнює показаному», повернення до «як колір модулів» |
| AC-04 | Flow 2 — `pupil-background` біля поля зіниці й поля фону, пріоритет `same-colors` |
| AC-05 | Flow 2 — гілка `invalid-hex` |
| AC-06 | Flow 3 — гілка Swap colors |
| AC-07 | Flow 3 — завершення трьох чернеток і Reset colors; Flow 1 — блок `opt` для зміни форми |
| AC-08 | Flow 4 |
| AC-09 | N/A (non-runtime): ручний прогін власника перед ship (spec §6 «Сканування телефонами»); у CI його замінює e2e-декодер (§10 QG-1) |
| AC-10 | Flow 1 — `renderSvg` не змінює матриці; гілка «поза набором»; набір — §8 «Набори форм очей» |
| AC-11 | Flow 1 — гілки «застарілий код» і «немає коду»; дії завантаження лишаються недоступними, як у кроці 3 |
| AC-12 | Flow 1 — стрілка й пробіл; семантика груп — §8 «Доступність» |
| AC-13 | N/A (non-runtime): розкладка — sticky-прев'ю оболонки (qr-colors ADR-0003), перевіряє e2e на телефонних в'юпортах (§10 QG-3) |
| AC-14 | Flow 5 |

## 7. Deployment view

<!-- N/A: reuses existing deployment unit, no infra change -->

Блок розгортання той самий, що в кроках 2–5: статична збірка `dist/` з `.github/workflows/ci.yml` (typecheck → lint → format:check → test → build → test:e2e), деплой на GitHub Pages у `/qr-code-generator/` з `main` (`docs/adr/0004-ci-github-actions-deploy-github-pages.md`). Production-CSP (ADR-0008 кроку 2) і бюджет початкового JS 120 kB gzip у `pnpm build` не змінюються. Нових етапів CI немає: матриця декодера й нові e2e-сценарії йдуть у наявний `pnpm test:e2e` проти production-збірки.

## 8. Crosscutting concepts

За замовчуванням фіча успадковує конвенції репо (`CLAUDE.md`, `docs/architecture-map.md` §Conventions) і рішення кроків 2–5. Нижче — як вони застосовуються до очей і кольору зіниці.

| Concept | Convention | Where defined |
|---|---|---|
| Набори форм очей і межа довіри | `EYE_FRAME_SHAPES` і `EYE_PUPIL_SHAPES` = `['square', 'rounded', 'circle']`, перша — стандартна. `EyeShapeSettings` читає `value` перемикача й передає його далі лише після `isEyeFrameShape` / `isEyePupilShape`; будь-що інше мовчки ігнорується, без пояснення (spec §6.1). Форма, що не пройшла ручні сканування (AC-09), прибирається з union-типу, масиву, `shapes.ts` і `labels.ts` разом, і компілятор показує решту місць. Група, де лишився один варіант, не рендериться. | `src/core/style`; ADR-0001 |
| Геометрія очей | Одиниці — модуль; (0, 0) — лівий верхній кут ока 7×7. Рамка — кільце завтовшки 1 модуль. Квадратна рамка — як до кроку. Заокруглена рамка — зовнішній квадрат 7×7 з радіусом кута 1,75 і внутрішній 5×5 з радіусом 0,75. Кругла рамка — коло діаметром 7 і коло діаметром 5 з центром (3,5; 3,5). Внутрішній контур має протилежний напрям обходу, тож правило заливки nonzero лишає отвір. Зіниця займає 3×3 від (2, 2): квадрат; заокруглений квадрат із радіусом 0,75; коло діаметром 3. Дуги записано явними командами `a`. Геометрію, з якою зроблено ручні сканування, не можна змінити без повторних сканувань (AC-09); будь-яку зміну записують у spec §1 і changelog. | `src/core/render/shapes.ts` |
| Шари розмітки й згладжування | Фон, крапки, рамки (`fill` = колір модулів), зіниці (`fill` = `eyePupilColor ?? moduleColor`). Корінь має `crispEdges`. `geometricPrecision` отримує `<path>` неквадратних крапок (dot-shape ADR-0003), `<path>` рамок, коли `eyeFrameShape ≠ 'square'`, і `<path>` зіниць, коли `eyePupilShape ≠ 'square'`. Квадратні рамка й зіниця за будь-якої форми крапок дають ту саму растеризацію, що до кроку (AC-01): шари очей не змінюються, а шар крапок той самий, що в кроці 5. | `src/core/render/render.ts` |
| Три кольори й два інваріанти | Колір входить у `StyleSettings` лише через `applyColor(style, target, color)` з `target ∈ {module, background, pupil}` або через `swapColors` / `resetColors` / `followModuleColor`. Для `background` спершу перевіряється «модулі ≠ фон» (`same-colors`), потім «власна зіниця ≠ фон» (`pupil-background`). Тож при порушенні обох повертається лише `same-colors` (AC-04). Для `pupil` перевіряється «зіниця ≠ фон». Порівняння нечутливе до регістру. `swapColors`: власна зіниця, рівна старому кольору модулів, стає `null`, інакше лишається. `resetColors`: модулі `#000000`, фон `#ffffff`, `eyePupilColor: null`, форми без змін. | `src/core/colors/pair.ts`; ADR-0002 |
| Поле кольору зіниці | Третій `ColorField` у `ColorSettings` («Pupil color»). Першим варіантом групи зразків іде «як колір модулів» (`follow`), за ним — `PUPIL_SWATCHES`: Espresso, Burgundy, Rust, Olive, Plum (кожен ≥ 4.5:1 на білому). Поки `eyePupilColor === null`, вибрано `follow`, жоден зразок не позначено, а hex-поле й системний вибір показують `moduleColor` і змінюються разом із ним. Набраний незастосований текст має пріоритет над показом, доки введення не завершено. Підтвердження набраного значення, що після нормалізації дорівнює показаному кольору модулів, нічого не змінює. Зразок чи системний вибір того самого кольору робить колір власним (AC-03). Поки зіниця має власний колір, позначка зразка й показ hex-коду працюють за правилами кроку 4. | `src/features/colors`; ADR-0002 |
| Пояснення біля кольорів | Один слот на поле, як у кроці 4. `ColorMessage = 'invalid-hex' \| 'same-colors' \| 'pupil-background'`. Пояснення з'являється біля поля, яке змінювали, — зокрема `pupil-background` біля поля фону. Пояснення `pupil-background` зникає за будь-якої успішної зміни застосованого (фактичного) кольору зіниці чи кольору фону. Сюди входять зміна кольору модулів у режимі «як колір модулів», Reset colors і Swap colors. Мимохідний збіг під час перетягування в системному виборі пропускається мовчки (`pickerInput`). Точні англійські тексти визначає `screens`. | `src/features/colors/messages.ts` |
| Завершення введення кольору (AC-07) | Поки будь-яке з трьох полів hex-коду «брудне», `useCommitOnOutsidePointer` слухає `pointerdown` на `document` у capture-фазі. Тож дотик до варіанта форми очей спершу застосовує дійсний код, а недійсний лишає з поясненням формату (qr-colors ADR-0002). Tab з поля завершує введення через `blur`. `act` (Reset / Swap) завершує всі три чернетки по черзі на одному базовому стилі, виконує дію й диспатчить, якщо змінився будь-який із `moduleColor`, `backgroundColor`, `eyePupilColor`. | qr-colors ADR-0002; ADR-0002 |
| Error handling | Новий код `CoreError` один — `pupil-background`. Вибір форми очікуваних збоїв не має: значення поза набором мовчки не застосовується. | `src/core/result.ts`, `src/core/colors` |
| Мініатюри форм очей | `EyeThumbnail` — статичний inline-SVG ока 7×7 (`viewBox="0 0 7 7"`) з тією самою геометрією, що в `shapes.ts`. Частину, яку обирає група, намальовано цією формою кольором `--color-text`. Друга частина квадратна й приглушена — `--color-text-muted`, ≥ 3:1 до поверхонь. Мініатюра не залежить від інших виборів і кольорів відвідувача (AC-12). Межа варіанта й позначка вибраного — від `ShapeOptions`: `--color-swatch-border`, рамка 3px `--color-text`, «✓». Нових токенів немає. | `src/features/eye-shape`; `tokens.css` |
| Доступність | `ShapeOptions` — нативні `<input type="radio">` (візуально приховані, фокусні) у `<fieldset>` з `<legend>`. Дві окремі групи: «Frame shape» і «Pupil shape». Tab заходить на вибрану форму, стрілки переходять на сусідню й одразу її обирають, пробіл обирає форму у фокусі (AC-12). Підпис варіанта — мініатюра (`aria-hidden`) і видима назва. Ціль дотику ≥ 44×44 CSS-пікселі. «Як колір модулів» — радіокнопка в групі зразків кольору зіниці, зчитувач називає її і стан «вибрано». Точні англійські тексти визначає `screens`. | `src/shared/ui/ShapeOptions`; `docs/design-system.md` |
| Розкладка й телефон | Порядок блоків в області `settings`: Colors (модулі, фон, зіниця) → Dot shape → Eye shape. На `< 48rem` область прокручується під sticky-прев'ю (qr-colors ADR-0003), тож код видно повністю під час дотиків (AC-13). Варіанти мають фіксований розмір, а слот пояснення зіниці резервує місце, як у кроці 4, — CLS = 0. | `App.module.css` без змін |
| Приватність і сховище | Налаштування очей не пишуться ні в адресу сторінки, ні в `localStorage` / `sessionStorage` / cookies; мережевих запитів немає. Радіокнопки форм і зразків створює React після завантаження з контрольованим `checked`. Системний вибір кольору після кожного рендера показує застосований колір. Тож після нового завантаження вибрано квадрати й «як колір модулів», а не відновлені браузером значення. Після відновлення з кешу «назад/вперед» `reset` зберігає `style` з очима (AC-14). | `src/app/App.tsx`; spec §6.1 |
| Content-Security-Policy | Без змін і без послаблень (ADR-0008 кроку 2). Колір зіниці — `#rrggbb` після `parseHexColor` у presentation-атрибуті `fill`. `shape-rendering` — presentation-атрибут, а не `style=`. e2e проти production-збірки ловить порушення CSP у консолі й мережеві запити під час зміни очей. | ADR-0008 кроку 2 |
| Тестовий харнес | `inCornerEye` лишається: він лише визначає, чи клітинка в межах ока 7×7, і на ньому стоїть `shapeProbe`. `expectSolidEyes` і перевірки рівності `moduleMatrix` на центрах модулів ока (`download.spec.ts`, `colors-download.spec.ts`, `dot-shape-download.spec.ts`), які вважають кожен темний модуль ока зафарбованим, замінюються: модулі ока виключаються з порівняння матриць, а очі перевіряються контрольними точками кожного ока зі spec §6 «Відповідність файлу прев'ю». Центр зіниці — колір зіниці. Середини сторін рамки — колір модулів. Смуга між рамкою й зіницею — колір фону. Кут (0,25; 0,25) і точка (0,75; 0,75) розрізняють форму рамки. Форму зіниці перевіряє порівняння файлу з прев'ю. Суміш у PNG: кожен піксель відхиляється не більше ніж на 2 одиниці на канал від ближчого з відрізків «фон — модулі» і «фон — зіниця». Декодер `e2e/support/decode.ts` параметризовано 27 поєднаннями форм. Поєднання, яке після ручних сканувань лишається очікуваним провалом, позначено `test.fail()` з посиланням на запис у changelog. | `e2e/support`; spec §6 |
| UI-примітиви | `ShapeOptions` — перший примітив у `src/shared/ui` (≥ 2 фічі: `dot-shape`, `eye-shape`). Мініатюри й назви лишаються у фічах. `ColorField` лишається у фічі `colors`: інші фічі його не потребують. | `CLAUDE.md` §Structure; ADR-0001 |
| Logging / ID strategy / Events / i18n | Logging — немає. ID — N/A, сутностей, що зберігаються, немає. Events — N/A: props вниз, колбеки вгору. Інтерфейс лише англійською. | — |

## 9. Architecture decisions

| # | Title | Status | Section |
|---|---|---|---|
| [0001](./adr/0001-add-eye-shape-feature-and-extract-shape-options-to-shared-ui.md) | Додати фічу `eye-shape` з наборами форм очей у `src/core/style` і винести групу варіантів форм у `src/shared/ui` | Accepted | §4, §5, §8 |
| [0002](./adr/0002-keep-pupil-color-in-colors-feature-and-check-both-invariants-in-core.md) | Тримати колір зіниці третім кольором фічі `colors` і перевіряти обидва інваріанти в `src/core/colors` | Accepted | §4, §5, §8 |

ADR-файли лежать у `docs/features/eye-style/adr/` (0001–0002). Рішення, на які спирається фіча без перегляду:

- проєктні `docs/adr/0001…0004`;
- ADR-0003, 0005, 0006, 0007, 0008, 0009 кроку 2 (`docs/features/live-qr-preview/adr/`);
- ADR-0003 кроку 3 (`docs/features/download-qr/adr/`);
- ADR-0001, 0002, 0003 кроку 4 (`docs/features/qr-colors/adr/`);
- ADR-0002 і 0003 кроку 5 (`docs/features/dot-shape/adr/`) — §4, вибір 3 продовжує їх inline.

## 10. Quality requirements

Кожна ціль із §1 розгорнута в сценарій. Цільові числа — дослівно зі spec §6.

**QG-1. Код сканується й несе рівно обрані очі**
- **When:** відвідувач обирає кожне з 9 поєднань форми рамки й форми зіниці для будь-якого вмісту, зокрема найдовшого, що вміщується в QR-код (504 байти). Він застосовує колір модулів «#2a1e16», колір фону «#fde8d7», власний колір зіниці «#c8553d», рамку «коло», зіницю «заокруглений квадрат», крапки «коло» і завантажує SVG і PNG (AC-08). Потім повертається до квадратної рамки й квадратної зіниці (AC-01). Прев'ю показує пари кольорів «стандартна», «пастельна», «інверсія».
- **Then:**
  - Код із будь-якими очима має ту саму матрицю модулів, що й код із квадратними очима. Кожне око лишається в тих самих 7×7 модулях із центром у тому самому модулі, рамку й зіницю розділяє смуга кольору фону, а поле тиші не зменшується (AC-10).
  - SVG містить рівно різні застосовані значення кольору: колір модулів, колір фону й колір зіниці — три значення. Їх два, коли колір зіниці збігається з кольором модулів (зокрема коли зіниця «як колір модулів»).
  - PNG, коли всі форми (крапок, рамки, зіниці) — квадрати: 0 пікселів поза застосованими кольорами.
  - PNG із квадратною рамкою й квадратною зіницею за будь-якої форми крапок: за тих самих вмісту, кольорів і форми крапок він піксель у піксель збігається з PNG до цього кроку (AC-01).
  - PNG в інших випадках: кожен піксель (де завгодно) відхиляється не більше ніж на 2 одиниці на канал (0–255) від відрізка між кольором фону й кольором модулів або між кольором фону й кольором зіниці. Центр кожного модуля поза очима й контрольні точки кожного ока точно дорівнюють своєму кольору.
  - 0 розбіжностей між файлом і прев'ю для кожного з 9 поєднань форм рамки й зіниці × 3 пари кольорів (стандартна, пастельна, інверсія), і з власним кольором зіниці, і з «як колір модулів». Контрольні точки (у модулях від лівого верхнього кута ока 7×7):
    - центр зіниці (3,5; 3,5) — колір зіниці;
    - середини сторін рамки (3,5; 0,5), (0,5; 3,5), (6,5; 3,5), (3,5; 6,5) — колір модулів;
    - смуга (3,5; 1,5), (1,5; 3,5), (5,5; 3,5), (3,5; 5,5) — колір фону;
    - кут рамки (0,25; 0,25) — колір модулів лише для квадратної рамки, інакше колір фону;
    - точка (0,75; 0,75) — колір фону лише для круглої рамки, інакше колір модулів.
  - Кожне з 27 поєднань (форма рамки × форма зіниці × форма крапок) × найдовший вміст декодується з прев'ю розміру телефона при щільності пікселів 2 і 3, а також з обох завантажених файлів.
  - Сканування телефонами: 12/12 розпізнано — 3 поєднання очей (заокруглена рамка + заокруглена зіниця, кругла + кругла, кругла рамка + квадратна зіниця) × (камера iOS, камера Android) × (прев'ю на телефоні, PNG на екрані комп'ютера). Умови: найдовший вміст, крапки «коло», чорне на білому. Кожне поєднання, яке не декодує CI-декодер, додає ще 4 сканування.
- **How verify:**
  - Юніт-тести `src/core`: `isEyeFrameShape` / `isEyePupilShape` (усі форми набору, рядки поза набором, ін'єкційні рядки на кшталт `circle" onload="`). `eyeFrame` / `eyePupil` для кожної форми (точки всередині й поза фігурою). `renderSvg` для 9 поєднань: рамки й зіниці на місці, `geometricPrecision` лише на неквадратних шарах, рівно три чи два значення `fill`, матриця незмінна (вибірка юніт-тесту — версії 1, 7 і 17: мінімальна, середня й максимальна з межі 1–17 ADR-0009 кроку 2; ціль — будь-який вміст).
  - e2e у Chromium. Аналіз сирих значень пікселів PNG (`pngjs`, sRGB): допуск суміші до двох відрізків, центри модулів, контрольні точки очей. Порівняння PNG із квадратними очима з еталонами рендера до кроку для кожної форми крапок (квадрат, заокруглений квадрат, коло). Порівняння файлу з прев'ю за контрольними точками (§8 «Тестовий харнес»). e2e-декодер (`jsqr`), параметризований 27 поєднаннями, з правилом «як камерою» кроку 5 (`e2e/support/decode.ts`).
  - Файли, завантажені вручну в кожному з 5 браузерів перед ship, проходять той самий аналіз.
  - Ручний прогін 12 сканувань (плюс по 4 на кожне поєднання, яке не декодує CI) власником перед ship. Результат по кожній комбінації записують у changelog; модель і версію ОС не записують (spec §6 «Сканування телефонами», рішення власника 2026-12-14).

**QG-2. Колір зіниці узгоджений із кольорами кроку 4**
- **When:** колір фону білий, а зіниця має власний колір «#c8553d»; відвідувач задає зіниці колір фону будь-яким способом (зокрема «#FFFFFF») або задає фону «#c8553d» (AC-04). Він вводить «orange», «#c8553dff», «#c855» у поле зіниці (AC-05). Він натискає «поміняти місцями», коли колір модулів чорний, фон білий, а зіниця «#c8553d» (AC-06). Він натискає «скинути кольори» з незастосованим текстом у полі зіниці (AC-07). Він підтверджує в полі зіниці показаний колір модулів у режимі «як колір модулів» (AC-03).
- **Then:** зіниця кольору фону не застосовується, пояснення про зіницю з'являється біля поля, яке змінювали. При порушенні обох інваріантів показується лише пояснення кроку 4. Недійсний формат дає те саме пояснення, що в кроці 4, а прев'ю й обидва файли зберігають останній застосований колір зіниці. Після обміну модулі й рамки білі, фон чорний, зіниця лишається «#c8553d». Власна зіниця, рівна попередньому кольору модулів, повертається до «як колір модулів» без пояснення. «Скинути кольори» дає чорні модулі й рамки, білий фон і зіницю «як колір модулів», форми не змінюються. Підтвердження показаного кольору модулів лишає «як колір модулів».
- **How verify:** юніт-тести `src/core/colors`: матриця `applyColor` (3 цілі × збіг із фоном, збіг з обома, без збігу), `swapColors` (зіниця `null`, власна, власна = старі модулі, подвійний обмін), `resetColors`, `followModuleColor`. Компонентні тести `ColorSettings` / `ColorField`: варіант `follow`, похідний показ, «дорівнює показаному», слот пояснення біля поля фону, `act` диспатчить при зміні лише зіниці. e2e потоків кольорів кроку 4, розширені полем зіниці. Перетягування в нативному системному виборі кольору — ручна перевірка (spec §7).

**QG-3. Наживо, доступно й приватно**
- **When:** відвідувач обирає форми рамки й зіниці та колір зіниці на найдовшому вмісті, що вміщується в QR-код (504 байти). Він набирає текст, змінює кольори й форму крапок з рамкою «коло», зіницею «коло» й крапками «коло». На телефоні він торкається варіантів форм і зразків зіниці. З клавіатури чи зчитувача екрана він переходить Tab до груп форм. Він перезавантажує сторінку чи повертається кнопками «Назад/Вперед». Значення перемикача форми підмінено поза набором.
- **Then:**
  - Час від вибору форми рамки, форми зіниці чи кольору зіниці до оновленого прев'ю ≤ 100 мс, p95. Цілі кроку 2 (набір тексту), кроку 4 (≤ 100 мс від вибору кольору до прев'ю, p95; перетягування в системному виборі кольору, зокрема кольору зіниці) і кроку 5 (≤ 100 мс від вибору форми крапок, p95) тримаються з рамкою «коло», зіницею «коло» й крапками «коло» на найдовшому вмісті. Жодна довга задача головного потоку не перевищує 100 мс при 4× сповільненні CPU.
  - На в'юпортах 360×640 і 390×844 увесь код у прев'ю лишається у видимій області, поки фокус чи дотик на будь-якому варіанті форми рамки, форми зіниці чи кольору зіниці; ціль дотику кожного варіанта ≥ 44×44 CSS-пікселі. Зсув розкладки (CLS) = 0 при зміні налаштувань очей і при появі чи зникненні пояснень біля кольору зіниці.
  - 0 порушень рівня serious/critical. Межа й мініатюра кожного варіанта форми рамки й зіниці мають контраст ≥ 3:1 до поверхні сторінки (WCAG 1.4.11).
  - 0 порушень політики безпеки сторінки й 0 мережевих запитів під час зміни налаштувань очей. Після перезавантаження очі квадратні, а зіниця «як колір модулів». Значення форми поза набором не застосовується. Початкове завантаження JS досі ≤ 120 kB gzip.
  - Вибір форм і кольору зіниці, прев'ю й обидва файли з обраними очима працюють у 5 браузерах: Chrome і Firefox на десктопі, Safari на macOS, Safari на iOS, Chrome на Android (ціль, а не умова ship).
- **How verify:**
  - e2e у Chromium зі сповільненням CPU в 4× (імітація телефона середнього класу), 20 виборів. Наявні latency-e2e кроків 2, 4 і 5, параметризовані формами очей; e2e перетягування кроку 4 параметризовано ще й полем кольору зіниці; PerformanceObserver для довгих задач.
  - e2e з мобільними в'юпортами й сценарій CLS.
  - Автоматична a11y-перевірка (axe) в e2e + юніт-перевірка контрасту токенів (`--color-swatch-border`, `--color-text`, `--color-text-muted` проти `--color-bg`, `--color-surface`, `--color-surface-muted`).
  - Компонентні тести `ShapeOptions` і `EyeShapeSettings`: фокус на вибраній формі, стрілка обирає, підмінене значення не викликає `onStyleChange`, група з одним варіантом не рендериться.
  - e2e перезавантаження й bfcache з перевіркою адреси, сховища й `checked`; e2e проти production-збірки з перевіркою консолі й мережевого логу; розмір бандла в логах `pnpm build`.
  - Ручна перевірка на справжніх iOS і Android, озвучення зчитувачем і прогін у 5 браузерах перед ship. Браузер, що не пройшов чи не перевірений, записується в changelog (spec §6 «Браузери», §7).

## 11. Risks and technical debt

| Risk / debt | Severity | Mitigation | Owner |
|---|---|---|---|
| R1. Неквадратна форма рамки чи зіниці не проходить ручних сканувань і випадає з набору; якщо не пройде жодна, крок не відвантажується (spec AC-09) | Medium | Ручний прогін 12 сканувань до `sdd:ship` із доскануванням винної форми за AC-09. Прибирання форми — з union-типу, масиву набору, `shapes.ts` і `labels.ts` (ADR-0001), компілятор показує решту місць. Група з одним варіантом ховається сама | Fedichkin Denis |
| R2. CI-декодер не читає одне з 24 поєднань поза ручною вибіркою (найімовірніше — круглі рамки з квадратною зіницею й квадратними чи заокругленими крапками) | Medium | Правило декодера не послаблюється (spec §6 «Декодування в CI»): поєднання додається до ручних сканувань, а після успіху лишається в матриці як `test.fail()` з посиланням на changelog | Fedichkin Denis |
| R3. Safari чи Firefox змішує кольори на кривих краях очей не в sRGB, і пікселі PNG виходять за допуск ±2 на канал, тепер і для пари «фон — зіниця» | Medium | Аналіз сирих пікселів PNG із кожного з 5 браузерів перед `ship`; браузер, що не пройшов, фіксується в changelog (не умова ship, spec §7). Інший спосіб згладжування — лише новим ADR через `/sdd:decide-adr` (надвибірку відхилила dot-shape ADR-0003) | Fedichkin Denis |
| R4. Перенесення групи варіантів у `src/shared/ui/ShapeOptions` змінює вже відвантажену фічу `dot-shape` і може зламати її поведінку чи a11y | Low | Перенесення — окрема задача до `eye-shape`: розмітку й стилі перенесено без змін, наявні `DotShapeSettings.test.tsx` і e2e `dot-shape-*.spec.ts` мають лишатися зеленими без правок (ADR-0001) | Fedichkin Denis |
| R5. Зона кроку 6 у `docs/roadmap.md` §Execution path (`src/features/eye-style/` + `src/core/eyes/`) не збігається з фактичною | Low | Оновити рядок хвилі 3 на `src/features/eye-shape/` + `src/shared/ui/ShapeOptions` + `src/core/{style,render,colors}` + `src/features/{colors,dot-shape}` — due before `sdd:tasks eye-style` | Fedichkin Denis |
| R6. Brownfield: `expectSolidEyes` у `dot-shape-download.spec.ts` і перевірки рівності `moduleMatrix` на центрах модулів ока в `download.spec.ts`, `colors-download.spec.ts`, `dot-shape-download.spec.ts` вважають кожен темний модуль ока зафарбованим і впадуть на круглій рамці | Low | Задачі кроку переводять ці перевірки на контрольні точки очей і виключають модулі ока з порівняння матриць (§8); `inCornerEye` лишається; наявні e2e переходять у тій самій задачі | Fedichkin Denis |
| R7. `ColorSettings` росте до трьох полів із перехресними правилами пояснень (слот біля поля фону для двох різних інваріантів, похідний показ зіниці) | Low | Правила кольорів — у чистих функціях `src/core/colors` з юніт-матрицею (QG-2). Компонент лише маршрутизує код помилки до поля; компонентні тести на кожен рядок AC-03…AC-07 | Fedichkin Denis |
| R8. Матриця декодера (27 поєднань × прев'ю при щільності 2 і 3 + 2 файли) подовжує `pnpm test:e2e` у CI | Low | Один параметризований spec із повторним використанням сторінки між поєднаннями; при помітному сповільненні — шардинг Playwright без зміни правила декодера | Fedichkin Denis |
| R9. Точні англійські тексти («Frame shape», «Pupil shape», «Pupil color», «Same as module», назви форм, текст `pupil-background`) ще не визначено (spec §5, примітка) | Low | Визначити в `screens` за тоном канону (Microcopy tone) — due before `sdd:screens eye-style` | Fedichkin Denis |
| R10. Spec кроку 4 лишає відкритим, що «скинути кольори» робить із зіницею (spec §8 питання 2) | Low | Відкрите питання в `qr-colors/spec.md` §8 позначається закритим із посиланням на spec цього кроку; поведінку реалізує ADR-0002 — due before `sdd:ship eye-style` | Fedichkin Denis |
| R11. Крок 7 має рахувати контраст і для пари «колір зіниці — колір фону» й калібрувати пороги D3 на найвимогливішому поєднанні очей (spec §8 питання 1) | Low | Правило кроку 7 читає `eyePupilColor ?? moduleColor` з `StyleSettings` — due before `sdd:specify readability-warning` | Fedichkin Denis |
| R12. `docs/architecture-map.md` відображає 329e59e (до scaffold) і досі описує цільовий скелет | Low | `/sdd:survey` після мерджу цього кроку оновить мапу й зафіксує кроки 2–6 як прецеденти | Fedichkin Denis |

**Accepted debt (acceptable in v1, plan to fix later):**
- `ColorField` лишається у фічі `colors`, хоча тепер має варіант `follow`; у `src/shared/ui` — лише коли знадобиться іншій фічі.
- Згладжування кривих країв залежить від браузера; допуск ±2 на канал автоматично перевіряється лише в Chromium, а в решті 4 браузерів — ручним аналізом файлів перед `ship`.
- Ручні сканування покривають 3 з 8 нестандартних поєднань очей; решту перевіряє лише CI-декодер (рішення власника, spec §1).

## 12. Glossary

Канонічні терміни — з `CONTEXT.md`: кореневого, кроку 2 (`docs/features/live-qr-preview/CONTEXT.md`) і кроку 4 (`docs/features/qr-colors/CONTEXT.md`). Рядки з позначкою «нове» з'явилися під час design і ще не внесені в `CONTEXT.md`: кандидати для `/sdd:glossary eye-style`.

| Term | Meaning |
|---|---|
| відвідувач | Будь-яка людина, що відкрила сторінку генератора; акаунтів немає (CONTEXT, корінь). |
| кутове око | Один із трьох орієнтирів 7×7 модулів у кутах коду: рамка (зовнішнє кільце) і зіниця 3×3. У матриці — модулі типу `finder` (CONTEXT, корінь). |
| форма рамки | Налаштування стилю: фігура рамки всіх трьох кутових очей, ціла, а не по модулях; за замовчуванням квадрат. У коді — `StyleSettings.eyeFrameShape` (CONTEXT, корінь). |
| форма зіниці | Налаштування стилю: фігура зіниці всіх трьох кутових очей у межах її 3×3 модулів, незалежно від форми рамки; за замовчуванням квадрат. У коді — `StyleSettings.eyePupilShape` (CONTEXT, корінь). |
| колір зіниці | Суцільний непрозорий колір зіниць усіх трьох очей; за замовчуванням «як колір модулів». У коді — `StyleSettings.eyePupilColor`, `null` = «як колір модулів» (CONTEXT, корінь). |
| колір модулів / колір фону | Суцільні непрозорі кольори коду; рамки очей завжди мають колір модулів (CONTEXT, корінь). |
| форма крапок | Налаштування стилю: фігура темних модулів поза кутовими очима (CONTEXT, корінь). |
| модуль | Одна квадратна клітинка матриці QR-коду (CONTEXT, корінь). |
| поле тиші | Порожня смуга фону навколо коду шириною щонайменше 4 модулі (CONTEXT, корінь). |
| налаштування стилю | Усі параметри вигляду QR; у коді — `StyleSettings` (CONTEXT, корінь). |
| прев'ю / завантажений файл | Область сторінки з кодом для поточного вмісту й стилю / SVG- чи PNG-копія актуального коду на момент натискання (CONTEXT, корінь). |
| актуальний код / демо-код / застарілий код / немає коду | Стани прев'ю кроку 2: `current` / `demo` / `stale` / `none` (CONTEXT, крок 2). |
| зразок кольору | Готовий колір із короткого набору біля налаштування кольору (CONTEXT, крок 4). |
| набір форм очей (нове) | Форми рамки й зіниці, які пропонує сторінка й уміє малювати рендер: квадрат і неквадратні форми з успішними ручними скануваннями; у коді — `EYE_FRAME_SHAPES` / `EYE_PUPIL_SHAPES`. |
| контрольні точки ока (нове) | Точки ока 7×7 зі spec §6 «Відповідність файлу прев'ю», що мають точно свій колір у файлі й прев'ю: центр зіниці, середини сторін рамки, смуга між рамкою й зіницею, кут рамки і точка (0,75; 0,75). |
| «як колір модулів» (нове, режим) | Стан кольору зіниці, у якому вона слідує за кольором модулів; у коді — `eyePupilColor === null`, в інтерфейсі — перший варіант групи зразків кольору зіниці. NOT власний колір, що випадково дорівнює кольору модулів (такий не змінюється разом із модулями). |
