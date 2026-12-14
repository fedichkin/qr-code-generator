# Epic — eye-style

> **Spec:** [spec.md](../spec.md) · **Design:** [sad.md](../sad.md) · **Screens:** [screens.md](../screens.md) · **UX flows:** [ux-flows.md](../ux-flows.md) · **ADRs:** [adr/](../adr/) · Data model / API: N/A (маршрут `quick`, схеми й зовнішнього контракту немає)

## Goal

Відвідувач окремо обирає форму рамки й форму зіниці трьох кутових очей (квадрат, заокруглений квадрат, коло — 9 поєднань) і колір зіниці («як колір модулів» або власний, ніколи не рівний фону); прев'ю й обидва завантажені файли несуть рівно ці очі, а код сканується (spec §2). «Поміняти місцями» й «скинути кольори» поводяться з зіницею передбачувано, а налаштування працюють наживо, з клавіатури й телефона та ніде не зберігаються.

## Scope

- **In:** `src/core/style` (набори форм очей), `src/core/render` (геометрія й згладжування очей), `src/core/colors` (третій колір і два інваріанти), `src/shared/ui/ShapeOptions` (новий примітив), `src/features/eye-shape` (нова фіча), `src/features/colors` (поле зіниці), `src/features/dot-shape` (перехід на `ShapeOptions`), `src/app/App.tsx`, `e2e/` (харнес очей і сценарії), документи канону й роадмапа.
- **Out:** окремий колір рамки, різні форми для різних очей, зображення / логотипи / градієнти й декоративні форми, попередження про форму чи колір очей (крок 7), запам'ятовування між відвідуваннями (spec §3).

## Task map

```mermaid
flowchart LR
    T1["T1 domain: набори й геометрія очей"]
    T2["T2 domain: згладжування шарів очей"]
    T3["T3 domain: ядро кольору зіниці"]
    T4["T4 ui: ShapeOptions"]
    T5["T5 ui: ColorField follow"]
    T6["T6 ui: ColorSettings зіниця"]
    T7["T7 ui: eye-shape"]
    T8["T8 wiring: App"]
    T9["T9 tests: харнес очей"]
    T10["T10 tests: файли й прев’ю"]
    T11["T11 tests: декодер 27"]
    T12["T12 tests: потоки зіниці"]
    T13["T13 tests: a11y й телефон"]
    T14["T14 tests: приватність"]
    T15["T15 tests: latency"]
    T16["T16 docs: документи"]
    T17["T17 docs: 6 із 27 (F2)"]
    T18["T18 tests: decode 21 поєднання (F3)"]
    T19["T19 tests: blank-hex зіниці (F4)"]
    T20["T20 tests: точні квадратні очі (F5)"]
    T21["T21 domain: коди помилок пари (F6)"]
    T1 --> T2
    T9 --> T2
    T3 --> T6
    T5 --> T6
    T1 --> T7
    T4 --> T7
    T2 --> T8
    T6 --> T8
    T7 --> T8
    T8 --> T10
    T9 --> T10
    T8 --> T11
    T9 --> T11
    T8 --> T12
    T8 --> T13
    T8 --> T14
    T8 --> T15
    T8 --> T16
    T8 --> T18
    T9 --> T18
    T6 --> T19
    T9 --> T20
    T3 --> T21
    T6 --> T21
```

Паралельні гілки першої хвилі: T1 (ядро форм), T3 (ядро кольорів), T4 (`ShapeOptions`), T5 (`ColorField`), T9 (харнес). T3 ↔ T6 — compile-coupled pair (спільний `ColorSettings.tsx`).

## Tasks

See [tracker.md](./tracker.md) for status. Machine contract: [tasks.json](../tasks.json).

| # | Task | Layer | Blocked by | DoD (short) |
|---|---|---|---|---|
| T1 | Розширити `EyeFrameShape` / `EyePupilShape` до трьох форм, додати `EYE_FRAME_SHAPES` / `EYE_PUPIL_SHAPES` / гарди й геометрію рамок і зіниць у `src/core/render/shapes.ts` | domain | — | Юніт-тести `isEyeFrameShape` / `isEyePupilShape` (набір, рядки поза набором, ін'єкційний рядок `circle" onload="`), `EYE_FRAME_SHAPES` / `EYE_PUPIL_SHAPES` і ге |
| T2 | Рендер: `shape-rendering="geometricPrecision"` лише на `<path>` неквадратних рамок і зіниць, юніт-матриця 9 поєднань | domain | T1, T9 | Юніт-тести `renderSvg` для 9 поєднань × версії 1, 7, 17 проходять: рамки й зіниці на місці, `geometricPrecision` лише на неквадратних шарах очей, рівно три чи д |
| T3 | `src/core/colors`: ціль `pupil`, код `pupil-background`, обидва інваріанти в `applyColor`, `followModuleColor`, правила зіниці в `swapColors` / `resetColors`, `PUPIL_SWATCHES` | domain | — | Юніт-матриця `applyColor` (3 цілі × збіг із фоном, збіг з обома, без збігу, регістр), `swapColors` (зіниця `null`, власна, власна = старі модулі, подвійний обмі |
| T4 | Винести групу радіокнопок-карток із `DotShapeSettings` у `src/shared/ui/ShapeOptions` з необов'язковим `headingLevel` | ui | — | Компонентні тести `ShapeOptions` (легенда з `h2`/`h3`, фокус на вибраній, стрілка обирає, «✓» лише на вибраній) проходять, а наявні `DotShapeSettings.test.tsx`  |
| T5 | `ColorField`: необов'язковий перший варіант групи зразків «Same as module color» (`follow`) і похідний показ кольору модулів | ui | — | Компонентні тести `ColorField` проходять: з `follow` перша радіокнопка «Same as module color» у тій самій групі (один `name`), вибрана при `following`, жоден зр |
| T6 | `ColorSettings`: третя група «Pupil color», маршрутизація `pupil-background`, «дорівнює показаному», `act` на три чернетки, текст у `messages.ts` | ui | T3, T5 | Компонентні тести `ColorSettings` на кожен рядок AC-03…AC-07 проходять (follow, похідний показ, «дорівнює показаному», `pupil-background` біля поля зіниці й пол |
| T7 | Нова фіча `src/features/eye-shape`: `EyeShapeSettings` («Corner eyes», дві групи `ShapeOptions`), `EyeThumbnail`, `labels.ts` | ui | T1, T4 | Компонентні тести `EyeShapeSettings` / `EyeThumbnail` проходять: дві групи «Frame shape» / «Pupil shape» з `h3` у секції «Corner eyes», вибір викликає `onStyleC |
| T8 | Підключити `EyeShapeSettings` в області `settings` `App` під `DotShapeSettings` | wiring | T2, T6, T7 | Тести `App.test.tsx` проходять: блок «Corner eyes» стоїть після «Dot shape», вибір рамки «Circle» перемальовує прев'ю (актуальний, демо- й застарілий код) без з |
| T9 | e2e-харнес: контрольні точки очей, суміш із третім кольором, модулі ока поза порівнянням матриць, еталони квадратних очей для трьох форм крапок | tests | — | `e2e/eye-harness.spec.ts` перевіряє харнес на синтетичних растрах (квадратна / заокруглена / кругла рамка: кут (0,25 |
| T10 | e2e: файли й прев'ю для 9 поєднань очей × 3 пари кольорів — контрольні точки, три/два значення `fill`, допуск суміші, квадратні очі піксель у піксель | tests | T8, T9 | `e2e/eye-style-download.spec.ts` проходить у Chromium: приклад AC-08 (SVG — рівно три значення кольору, PNG у допуску ±2 до двох відрізків, контрольні точки точ |
| T11 | e2e-декодер, параметризований 27 поєднаннями (рамка × зіниця × крапки): 504 байти з прев'ю телефона при DPR 2 і 3 і з обох файлів | tests | T8, T9 | `e2e/eye-style-decode.spec.ts` декодує кожне з 27 поєднань × найдовший вміст із прев'ю 375×667 при DPR 2 і 3 і з обох файлів правилом «як камерою» `decodeLikeCa |
| T12 | e2e: потоки кольору зіниці (follow, власний, `pupil-background`, формат), Swap / Reset із зіницею, незавершений hex перед зміною форми, задовгий вміст | tests | T8 | `e2e/eye-style-flows.spec.ts` проходить у Chromium на кожен рядок AC-03…AC-07 і AC-11 через справжню сторінку (зразок, hex, Enter / blur / дотик по формі, Swap  |
| T13 | e2e: клавіатура (Tab, стрілки, пробіл), axe, телефонні в'юпорти 360×640 / 390×844, ціль дотику ≥ 44×44, CLS = 0; контраст токенів мініатюр | tests | T8 | `e2e/eye-style-a11y.spec.ts` проходить: Tab заходить на вибрану форму, стрілка обирає й оновлює прев'ю, групи названі «Frame shape» / «Pupil shape», «Same as mo |
| T14 | e2e: налаштування очей не пишуться в адресу / сховище / мережу, перезавантаження дає квадрати й «Same as module color», bfcache зберігає їх, 0 порушень CSP | tests | T8 | Обидві специфікації проходять проти production-збірки: після виборів адреса, `localStorage` / `sessionStorage` / cookies порожні, 0 мережевих запитів і 0 поруше |
| T15 | e2e latency: ≤ 100 мс p95 від вибору форми рамки / зіниці / кольору зіниці до прев'ю на 504 байтах; latency-e2e кроків 2, 4, 5 з круглими очима й полем зіниці | tests | T8 | `e2e/eye-style-latency.spec.ts` (20 виборів, 4× CPU) дає p95 ≤ 100 мс |
| T16 | Документи: реєстрація `ShapeOptions` / `EyeShapeSettings` / `EyeThumbnail` у `docs/design-system.md`, зона кроку 6 у `docs/roadmap.md` (R5), закрити питання `qr-colors/spec.md` §8 (R10) | docs | T8 | `docs/design-system.md` §Component inventory має рядки ShapeOptions, EyeShapeSettings, EyeThumbnail і оновлені ColorSettings, ColorField, DotShapeSettings, Shap |
| T17 | Виправити кількість поєднань, яких не декодує CI, з 5 на 6 у T11 і tracker.md (рев'ю F2) | docs | — | Step і текст блокування T11 та рядок T11 у `tracker.md` називають 6 із 27 поєднань (13 перевірок), як і таблиця в T11; код і тести не змінюються. |
| T18 | Закомітити `e2e/eye-style-decode.spec.ts` з 21 поєднанням, яке декодує CI, і виключити 6 відомих провалів із посиланням на T11 / F1 (рев'ю F3) | tests | T8, T9 | `e2e/eye-style-decode.spec.ts` декодує 504 байти (`ж` × 252) символ у символ для кожного з 21 поєднання рамка × зіниця × крапки, яке читає jsQR: прев'ю 375×6… |
| T19 | Компонентний тест стану `empty · blank-hex` поля зіниці (follow і власний колір) і посилання на 4 стани SCR-01 у T5 / T6 (рев'ю F4) | tests | T6 | `ColorSettings.test.tsx`: у режимі «Same as module color» і з власним кольором зіниці порожнє поле hex + Enter повертає показаний колір, `onStyleChange` не в… |
| T20 | Повернути точні перевірки квадратних очей у старих e2e-наборах і `tolerance = 0` за замовчуванням в `eyeProbe` (рев'ю F5) | tests | T9 | У `dot-shape-download`, `download`, `colors-download` (лише квадратні очі) знову діють попіксельна перевірка кожної клітинки очей 7×7 і `toEqual` повної матр… |
| T21 | Типізувати код помилки `applyColor` як `'same-colors' \| 'pupil-background'` і прибрати runtime-fallback у `ColorSettings` (рев'ю F6) | domain | T3, T6 | `applyColor` повертає `Result<StyleSettings, ColorPairError>`, де `code` — `typeof SAME_COLORS \| typeof PUPIL_BACKGROUND` (перевіряє `expectTypeOf` у `pair.t… |
| T22 | Прибрати зайві явні `, 0` у `eyeProbe` і повторну перевірку контрольних точок PNG в `e2e/eye-style-download.spec.ts` (рев'ю R2-1) | tests | T10, T20 | В `e2e/eye-style-download.spec.ts` немає явного аргументу `tolerance = 0` для `eyeProbe` (діє значення за замовчуванням), а перевірку «exact control p… |
| T23 | Вести `KNOWN_MISSES` за парою «поєднання × поверхня», щоб 5 зелених перевірок 6 поєднань запускались, і уточнити план `test.fail()` у spec §8 (рев'ю R2-2) | tests | T18 | `e2e/eye-style-decode.spec.ts` пропускає лише 13 перевірок із таблиці T11 (поєднання × `dpr2` / `dpr3` / `files`), решта 5 перевірок цих 6 поєднань за… |
| T24 | Виправити застарілі тексти про обсяг декодування: заголовок `e2e/eye-style-decode.spec.ts` і блок T11 (рев'ю R2-3) | docs | T23 | Заголовний коментар `e2e/eye-style-decode.spec.ts` каже, що набір перевіряє кожне поєднання, крім `KNOWN_MISSES`. Блок T11 каже, що набір закомічено в… |
| T25 | Розділити поверхню `files` на `png` і `svg` в `e2e/eye-style-decode.spec.ts`, щоб 2 зелені декодування PNG відомих провалів запускались (рев'ю R3-1) | tests | T23 | `KNOWN_MISSES` за таблицею T11 пропускає SVG для Square×Circle×Rounded і Square×Circle×Circle, тож PNG цих двох запускаються і зелені. Для Circle×Squa… |
| T26 | Створювати всі 108 тестів декодування і пропускати 14 відомих провалів через `test.skip(...)` усередині тесту, щоб звіт показував «14 skipped» (рев'ю R3-2) | tests | T25 | `e2e/eye-style-decode.spec.ts` створює тест для кожного поєднання × поверхні; перевірка з `KNOWN_MISSES` викликає `test.skip(true, …)` з причиною F1 /… |
| T27 | Позначити старі числа в блоці T11 («81 перевірка, 13 провалів, 69 зелених», «68 із 81») як стан до T25 з посиланням на примітку ¹ (рев'ю R4-1) | docs | T25 | У `docs/features/eye-style/tasks/t11-tests-e2e-decode-eye-combinations.md` числа 81 / 13 / 69 і 68 із 81 позначено як стан до T25 і має посилання на п… |
| T28 | Будувати цикли тестів декодування з тих самих мап поверхонь, що й `SURFACES`, щоб сторожова перевірка рахувала створені тести (рев'ю R4-2) | tests | T26 | `e2e/eye-style-decode.spec.ts`: цикли прев'ю й файлів ітерують мапи `PREVIEW_SURFACES` (`dpr2` → 2, `dpr3` → 3) і `FILE_SURFACES` (`png` → `PNG`, `svg… |
| T29 | Правка spec §6 «Сканування телефонами»: модель і версію ОС телефонів для цього кроку не записують (рішення власника 2026-12-14); changelog посилається на правку (рев'ю R6-1) | docs | T11 | У `docs/features/eye-style/spec.md` рядок §6 «Сканування телефонами» більше не вимагає записувати модель і версію ОС кожного телефона: власник вирішив… |
| T30 | Changelog: AC-01 «піксель у піксель … в тому самому браузері на тій самій ОС» замість «байт у байт», дата гейту 2026-12-14, посилання на fix-record і зелений CI-прогін 49262377058 (рев'ю R6-2) | docs | T29 | У `docs/features/eye-style/changelog.md` про `Square` × `Square` написано «піксель у піксель збігається з PNG збірки до кроку в тому самому браузері н… |
| T31 | README еталонів: чотири Linux-файли квадратних крапок знято з `dbfe072` і прийнято, бо вони піксель у піксель збігаються з `darwin/`-еталонами з `fe1df61` (рев'ю R6-3) | docs | — | У `e2e/fixtures/square-reference/README.md` в описі `linux/` прямо сказано таке. `link-standard.png`, `link-warm.png`, `max-standard.png` і `max-warm.… |
| T32 | README еталонів: процедура генерації `linux/` у CI тимчасовою гілкою з повним текстом workflow (рев'ю R6-4) | docs | T31 | У `e2e/fixtures/square-reference/README.md` є розділ про генерацію `linux/` у CI. Кроки: тимчасова гілка від коміту до кроку; скопіювати в неї поточні… |
| T33 | Оновити поле `step` у T11 відповідно до tracker: «COMMIT — phone scans 36/36 (AC-09); the 14 jsQR misses are `test.fail`» (рев'ю R6-5) | docs | T11 | У frontmatter `docs/features/eye-style/tasks/t11-tests-e2e-decode-eye-combinations.md` поле `step` дорівнює Step у рядку T11 файлу `tasks/tracker.md`.… |
| T34 | SAD QG-1 «How verify»: модель і версію ОС телефонів не записують, як у правці spec §6 (рев'ю R7-1) | docs | T29 | У `docs/features/eye-style/sad.md` пункт QG-1 «How verify» про ручні сканування більше не каже, що модель і версію ОС телефона записують у changelog; … |
| T35 | README еталонів: `--grep` обов'язковий в обох командах workflow для `linux/`, крок 4 копіює лише файли цього коміту (рев'ю R7-2) | docs | T32 | У `e2e/fixtures/square-reference/README.md` обидві команди тесту в YAML мають плейсхолдер `--grep "<pattern>"`, а текст задає шаблон для кожного коміт… |
| T36 | Changelog: причина червоного Linux-прогону — еталони AC-01 лише для macOS і надто сувора умова AC-13 «картка на екрані», а не «два надто суворі тести» (рев'ю R7-3) | docs | T30 | У `docs/features/eye-style/changelog.md` речення про попередній Linux-прогін каже: еталони AC-01 були зняті лише на macOS, а умова тесту AC-13 «картка… |

## Risks / Hard rules

- **Чисте ядро** — `src/core` не імпортує React, DOM, `@/app`, `@/features`, `@/shared` (ESLint `no-restricted-imports`); фіча не імпортує фічу; спільне — лише `src/shared/ui` (≥ 2 фічі) і `src/core` (`CLAUDE.md`, ADR-0003 проєкту).
- **Одна точка перевірки кольору** — колір зіниці потрапляє в `StyleSettings` лише через `parseHexColor` → `applyColor` / `swapColors` / `resetColors` / `followModuleColor` (spec §6.1, ADR-0002).
- **Межа довіри форм** — значення перемикача стає `EyeFrameShape` / `EyePupilShape` лише після гарда; інше мовчки ігнорується (spec §6.1, ADR-0001).
- **CSP без послаблень** — кольори й `shape-rendering` лише в presentation-атрибутах SVG, без `style=` (ADR-0008 кроку 2).
- **Квадратні очі піксель у піксель** — за будь-якої форми крапок PNG з квадратними рамкою й зіницею збігається з PNG до кроку (AC-01); еталони знімає T9 до T2.
- **Декодер не послаблюється** — поєднання, яке не декодується, іде на ручні сканування й рішення власника, а не на зміну `e2e/support/decode.ts` (spec §6, R2).
- **Умова ship поза задачами** — 12 ручних сканувань телефонами (AC-09) робить власник перед `ship`; форма з провалом прибирається з union-типу, масиву, `shapes.ts` і `labels.ts` разом (R1). Також перед ship: 5 браузерів (ціль), озвучення зчитувачем, нативне перетягування в системному виборі кольору.
- Геометрію spec §1 після сканувань не можна змінювати без повторних сканувань (AC-09).
