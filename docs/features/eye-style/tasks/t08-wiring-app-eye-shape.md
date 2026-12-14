---
id: "T8"
title: "Підключити `EyeShapeSettings` в області `settings` `App` під `DotShapeSettings`"
layer: "wiring"
deps: ["T2", "T6", "T7"]
blocks: ["T10", "T11", "T12", "T13", "T14", "T15", "T16", "T18"]
acs: ["AC-01", "AC-11", "AC-14"]
files_hint: ["src/app/App.tsx", "src/app/App.test.tsx"]
owner: "Fedichkin Denis"
estimate: "S"
context_budget: "M"
status: "done"
step: "COMMIT"
---

<!-- To the executing agent: work from what is inlined here. If a slice is insufficient, ambiguous,
or contradicts the code in front of you, open the named file for the full text and follow that.
Do not invent the missing part. -->

# T8 — Підключити `EyeShapeSettings` в області `settings` `App` під `DotShapeSettings`

## Place in the sequence

- **Blocked by:** T2 — Рендер: `shape-rendering="geometricPrecision"` лише на `<path>` неквадратних рамок і зіниць, юніт-матриця 9 поєднань, T6 — `ColorSettings`: третя група «Pupil color», маршрутизація `pupil-background`, «дорівнює показаному», `act` на три чернетки, текст у `messages.ts`, T7 — Нова фіча `src/features/eye-shape`: `EyeShapeSettings` («Corner eyes», дві групи `ShapeOptions`), `EyeThumbnail`, `labels.ts` · **Blocks:** T10 — e2e: файли й прев'ю для 9 поєднань очей × 3 пари кольорів — контрольні точки, три/два значення `fill`, допуск суміші, квадратні очі піксель у піксель, T11 — e2e-декодер, параметризований 27 поєднаннями (рамка × зіниця × крапки): 504 байти з прев'ю телефона при DPR 2 і 3 і з обох файлів, T12 — e2e: потоки кольору зіниці (follow, власний, `pupil-background`, формат), Swap / Reset із зіницею, незавершений hex перед зміною форми, задовгий вміст, T13 — e2e: клавіатура (Tab, стрілки, пробіл), axe, телефонні в'юпорти 360×640 / 390×844, ціль дотику ≥ 44×44, CLS = 0; контраст токенів мініатюр, T14 — e2e: налаштування очей не пишуться в адресу / сховище / мережу, перезавантаження дає квадрати й «Same as module color», bfcache зберігає їх, 0 порушень CSP, T15 — e2e latency: ≤ 100 мс p95 від вибору форми рамки / зіниці / кольору зіниці до прев'ю на 504 байтах; latency-e2e кроків 2, 4, 5 з круглими очима й полем зіниці, T16 — Документи: реєстрація `ShapeOptions` / `EyeShapeSettings` / `EyeThumbnail` у `docs/design-system.md`, зона кроку 6 у `docs/roadmap.md` (R5), закрити питання `qr-colors/spec.md` §8 (R10) · **Wave:** 3 — Третя хвиля: збирає сторінку з T2, T6, T7. Блокує всі e2e-задачі T10–T15 і docs T16.
- **Lane:** own lane (`src/app/App.tsx`).

## Why (user story)

> **As a** відвідувач
> **I want** окремо обрати форму рамки (квадрат, заокруглений квадрат або коло) і форму зіниці (квадрат, заокруглений квадрат або коло) кутових очей
> **So that** код має потрібний мені вигляд, і я одразу бачу це в прев'ю
>
> — `spec.md §4, US-01, verbatim` · full text: [spec.md](../spec.md)

> **As a** відвідувач
> **I want** щоб сторінка ніде не зберігала й не передавала форми й колір зіниці
> **So that** після перезавантаження чи нового відкриття сторінки наступна людина на тому самому пристрої бачить стандартні очі
>
> — `spec.md §4, US-07, verbatim` · full text: [spec.md](../spec.md)

Задача робить вибір очей видимим на сторінці й доводить його до прев'ю та файлів через наявний prop `style`.

## Inlined context

> **`App`** рендерить `<EyeShapeSettings style={style} onStyleChange={…} />` в області `settings` під `DotShapeSettings` і диспатчить наявну `styleChanged`. `editorReducer` і `App.module.css` не змінюються.
>
> — `sad.md §5, «`App`** рендерить», verbatim` · full text: [sad.md](../sad.md)

> **Розкладка й телефон.** Порядок блоків в області `settings`: Colors (модулі, фон, зіниця) → Dot shape → Eye shape. На `< 48rem` область прокручується під sticky-прев'ю (qr-colors ADR-0003), тож код видно повністю під час дотиків (AC-13). Варіанти мають фіксований розмір, а слот пояснення зіниці резервує місце, як у кроці 4, — CLS = 0.
>
> — `sad.md §8, «Розкладка й телефон», verbatim` · full text: [sad.md](../sad.md)

> **Приватність і сховище.** Налаштування очей не пишуться ні в адресу сторінки, ні в `localStorage` / `sessionStorage` / cookies; мережевих запитів немає. Радіокнопки форм і зразків створює React після завантаження з контрольованим `checked`. Системний вибір кольору після кожного рендера показує застосований колір. Тож після нового завантаження вибрано квадрати й «як колір модулів», а не відновлені браузером значення. Після відновлення з кешу «назад/вперед» `reset` зберігає `style` з очима (AC-14).
>
> — `sad.md §8, «Приватність і сховище», verbatim` · full text: [sad.md](../sad.md)

> **SCR-01 `error · too-long`.** Вміст більше не вміщується в QR-код: прев'ю показує застарілий код або «немає коду», а під полем введення стоїть пояснення кроку 2 «Text is too long for a QR code. Shorten it to update the code.». Відвідувач змінює форму рамки, форму зіниці чи колір зіниці. Застарілий код перемальовується новими очима й лишається приглушеним під смугою «Outdated». «Немає коду» («No code» на `--color-surface-muted`) не змінюється. Пояснення кроку 2 лишається, нового немає: блок «Corner eyes» і слот «Pupil color» не показують тексту про вміст. Дії завантаження лишаються недоступними з причиною під кнопками (крок 3, `unavailable · stale` / `none`). Нова форма чи колір позначені вибраними. Щойно вміст знову вміщується, актуальний код з'являється з обраними очима (→ `success · shape-applied`). AC-11; Flow 1 (`alt` застарілий код / `else` немає коду); ux-flows US-01 (вузли ST, NO), US-02 (вузол CU) *Components:* ContentInput, QrPreview, DownloadActions, ColorField, NEW: EyeShapeSettings, NEW: ShapeOptions, NEW: EyeThumbnail.
>
> — `screens.md SCR-01, state «error · too-long», verbatim (table cells joined)` · full text: [screens.md](../screens.md)

> `App.tsx:57-67`: `<div className={styles.settings}>` містить `ColorSettings` і `DotShapeSettings`, обидві з `onStyleChange={(next) => dispatch({ type: 'styleChanged', style: next })}`. `editorReducer` і `App.module.css` не змінюються.
>
> — `src/app/App.tsx`, abridged · full text: the file itself

**Fallback:** insufficient or contradicted by the code → read the named file in full
([spec.md](../spec.md) · [sad.md](../sad.md) · [screens.md](../screens.md) · [adr/](../adr/)) and follow it. Do not guess.

## Data delta

No DB changes.

## API contract

Internal — no API surface.

## Acceptance criteria

### AC-01 — happy path

> **Given** прев'ю показує актуальний код із квадратними кутовими очима в будь-яких кольорах і з будь-якою формою крапок
> **When** відвідувач обирає форму рамки «заокруглений квадрат» або «коло»
> **Then** рамка кожного з трьох кутових очей одразу малюється обраною фігурою — цілим кільцем завтовшки 1 модуль у межах тих самих 7×7 модулів (геометрія §1), а зіниці, крапки, кольори, поле тиші й розмір коду не змінюються; обрану форму позначено як вибрану. Демо-код і застарілий код (стани прев'ю кроку 2) теж малюються обраною рамкою й лишаються приглушеними, тож очі можна підібрати ще до введення тексту. Повернення до квадратної рамки й квадратної зіниці дає рівно вигляд коду до цього кроку: за тих самих вмісту, кольорів і форми крапок PNG піксель у піксель збігається з PNG до цього кроку; текст SVG-розмітки може відрізнятися
>
> — `spec.md §5, AC-01, verbatim` · full text: [spec.md](../spec.md)

### AC-11 — error

> **Given** відвідувач обрав неквадратні очі, а вміст більше не вміщується в QR-код: прев'ю показує застарілий код або «немає коду» з поясненням кроку 2
> **When** він змінює форму рамки, форму зіниці чи колір зіниці
> **Then** пояснення кроку 2 лишається, а нового пояснення немає. Застарілий код, якщо він є, перемальовується новими очима й лишається приглушеним, а дії завантаження лишаються недоступними, як у кроці 3. Щойно вміст знову вміщується, актуальний код з'являється з обраними очима
>
> — `spec.md §5, AC-11, verbatim` · full text: [spec.md](../spec.md)

### AC-14 — authorization

> **Given** відвідувач обрав рамку «коло», зіницю «коло» й власний колір зіниці
> **When** він перезавантажує сторінку або відкриває її знову, зокрема інша людина на тому самому пристрої
> **Then** очі знову квадратні, а зіниця — «як колір модулів»: сторінка не зберігає налаштування очей ні в адресі сторінки, ні в сховищі браузера, а їх зміна не звертається до мережі. Якщо після «назад» чи «вперед» браузер відновлює сторінку з кешу «назад/вперед», вміст стирається (крок 2), а налаштування очей, як кольори й форма крапок, лишаються: вони не є приватними даними. Якщо браузер завантажує сторінку наново, вибраними позначено квадрати й «як колір модулів», а не значення, які браузер міг відновити в групах перемикачів чи полі кольору. Окремого механізму, що зберігає налаштування очей для цих кнопок, немає
>
> — `spec.md §5, AC-14, verbatim` · full text: [spec.md](../spec.md)

## Checklist

- [ ] Рендерити `<EyeShapeSettings style={style} onStyleChange={…} />` після `DotShapeSettings` — `src/app/App.tsx`
- [ ] Тести інтеграції: порядок блоків, перемальовування прев'ю в станах current / demo / stale, «немає коду» без змін, відсутність нового пояснення, дефолт після монтування — `src/app/App.test.tsx`

## Edge cases

| Case | Behaviour |
|---|---|
| Вміст задовгий, обрано «Circle» | застарілий код перемальовано й приглушено, пояснення кроку 2 одне, дії завантаження недоступні |
| Повторний монтаж (перезавантаження) | квадрати й «Same as module color» вибрано |

## Definition of Done

- [ ] Тести `App.test.tsx` проходять: блок «Corner eyes» стоїть після «Dot shape», вибір рамки «Circle» перемальовує прев'ю (актуальний, демо- й застарілий код) без зміни матриці й без нового пояснення при задовгому вмісті, а стиль за замовчуванням — квадрати й «Same as module color»; `pnpm build` тримає ≤ 120 kB gzip.
- [ ] every Hard Rule inlined above still holds (чисте ядро без React/DOM, фіча не імпортує фічу, лише токени, без `style=`)
- [ ] `pnpm typecheck`, `pnpm lint`, `pnpm format:check`, `pnpm test` clean; `pnpm build` + `pnpm test:e2e` clean
