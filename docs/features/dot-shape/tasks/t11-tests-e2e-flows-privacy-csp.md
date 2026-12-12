---
id: "T11"
title: "e2e: незавершений hex-код перед зміною форми, застарілий код / «немає коду», перезавантаження, bfcache, сховище, мережа й CSP"
layer: "tests"
deps: ["T6"]
blocks: []
acs: ["AC-02", "AC-06", "AC-09"]
files_hint: ["e2e/dot-shape-flows.spec.ts", "e2e/dot-shape-privacy.spec.ts"]
owner: "Fedichkin Denis"
estimate: "M"
context_budget: "M"
status: "done"
step: "COMMIT"
---

<!-- To the executing agent: work from what is inlined here. If a slice is insufficient, ambiguous,
or contradicts the code in front of you, open the named file for the full text and follow that.
Do not invent the missing part. -->

# T11 — e2e: потоки, приватність і CSP

## Place in the sequence

- **Blocked by:** T6 — `DotShapeSettings` у `App` · **Blocks:** — · **Wave:** 5.
- **Lane:** own lane.

## Why (user story)

> **As a** відвідувач
> **I want** щоб сторінка ніде не зберігала й не передавала обрану форму крапок
> **So that** після перезавантаження чи нового відкриття сторінки наступна людина на тому самому пристрої бачить стандартний вигляд коду
>
> — `spec.md §4, US-05, verbatim` · full text: [spec.md](../spec.md)

Задача перевіряє, що форма співіснує з кольорами й станами прев'ю і ніде не лишається після відвідувача.

## Inlined context

**SCR-01, стани** (`screens.md §SCR-01`, abridged · [screens.md](../screens.md)):

> | error · too-long | (…) Застарілий код перемальовується новою формою й лишається приглушеним під смугою «Outdated»; «немає коду» («No code» на `--color-surface-muted`) не змінюється. Пояснення кроку 2 лишається, нового пояснення немає (…). Дії завантаження лишаються недоступними (…). |
> | editing · hex-draft | (…) `pointerdown` у capture-фазі на `document` (дотик, клік) або `blur` (Tab), qr-colors ADR-0002. Дійсний код (…) застосовується (…), і лише потім змінюється форма. Недійсний код лишається в полі з поясненням «Enter 3 or 6 hex digits, with or without #, like #ff6633.» (…), колір не змінюється, а форма однаково застосовується. |
> | restored · bfcache | (…) Вміст стерто (…), а форма й кольори лишаються: демо-код намальовано збереженою формою в застосованих кольорах (…). Форма не пишеться ні в адресу, ні в `localStorage` / `sessionStorage` / cookies, ні в мережу. |

> | Робота під production-політикою безпеки | 0 порушень політики безпеки сторінки й 0 мережевих запитів під час зміни форми | e2e проти production-збірки |
>
> — `spec.md §6, verbatim` · full text: [spec.md](../spec.md)

> Прецеденти: `e2e/colors-flows.spec.ts` (hex-чернетка + дотик), `e2e/colors-bfcache.spec.ts` (bfcache і нове завантаження), `e2e/colors-privacy.spec.ts` і `e2e/csp.spec.ts` (сховище, адреса, мережевий лог, консоль CSP).
>
> — `e2e/colors-*.spec.ts`, `e2e/csp.spec.ts`, abridged

**Fallback:** insufficient or contradicted by the code → read the named file in full
([spec.md](../spec.md) · [screens.md](../screens.md) · [sad.md](../sad.md)) and follow it. Do not guess.

## Data delta

No DB changes.

## API contract

Internal — no API surface.

## Acceptance criteria

### AC-02 — happy path

> **Given** відвідувач обрав форму «коло» й власні кольори
> **When** він натискає «скинути кольори» чи «поміняти місцями» або змінює колір будь-яким способом (кроку 4)
> **Then** форма крапок лишається колом; і навпаки, зміна форми не змінює кольорів. Вибір форми, як і будь-який перехід з поля hex-коду, спершу завершує введення кольору (AC-02 кроку 4): дійсний код застосовується до того, як зміниться форма, а недійсний лишається в полі з поясненням про формат
>
> — `spec.md §5, AC-02, verbatim` · full text: [spec.md](../spec.md)

### AC-06 — error

> **Given** відвідувач обрав форму «коло», а вміст більше не вміщується в QR-код: прев'ю показує застарілий код або «немає коду» з поясненням кроку 2
> **When** він змінює форму крапок
> **Then** пояснення кроку 2 лишається, а нового пояснення немає. Застарілий код, якщо він є, перемальовується новою формою й лишається приглушеним, а дії завантаження лишаються недоступними, як у кроці 3. Щойно вміст знову вміщується, актуальний код з'являється в обраній формі
>
> — `spec.md §5, AC-06, verbatim` · full text: [spec.md](../spec.md)

### AC-09 — authorization

> **Given** відвідувач обрав форму «коло»
> **When** він перезавантажує сторінку або відкриває її знову, зокрема інша людина на тому самому пристрої
> **Then** код знову має квадратні крапки: сторінка не зберігає форму ні в адресі сторінки, ні в сховищі браузера, а зміна форми не звертається до мережі. Якщо після «назад» чи «вперед» браузер відновлює сторінку з кешу «назад/вперед», вміст стирається (крок 2), а форма, як і кольори, лишається: вона не є приватними даними. Якщо браузер завантажує сторінку наново, вибраним позначено квадрат, а не значення, яке браузер міг відновити в групі перемикачів. Окремого механізму, що зберігає форму для цих кнопок, немає
>
> — `spec.md §5, AC-09, verbatim` · full text: [spec.md](../spec.md)

## Checklist

- [ ] AC-02: «Circle» + власні кольори → «Reset colors», «Swap colors», зразок, hex — форма лишається; зміна форми не змінює кольорів; hex-чернетка + `tap` / `click` / Tab на «Circle» — дійсний код застосовано до зміни форми, недійсний лишається з поясненням — `e2e/dot-shape-flows.spec.ts`
- [ ] AC-06: занадто довгий вміст → «Circle»: застарілий код у колах, приглушений, пояснення кроку 2 одне, дії недоступні; «немає коду» без змін; скорочення вмісту → актуальний код у колах
- [ ] AC-09: «Circle» → перезавантаження / нове відкриття / нове завантаження після «Назад» → вибрано «Square», квадратні крапки; bfcache → вміст стерто, «Circle» і кольори лишаються; адреса, `localStorage`, `sessionStorage`, cookies без форми — `e2e/dot-shape-privacy.spec.ts`
- [ ] 0 мережевих запитів і 0 порушень CSP у консолі під час зміни форм проти production-збірки

## Edge cases

| Case | Behaviour |
|---|---|
| Hex-код, рівний другому кольору | `same-colors` у полі, форма однаково застосовується |
| Браузер намагається відновити `checked` після нового завантаження | вибрано «Square» (React створює радіокнопки з контрольованим `checked`) |

## Definition of Done

- [ ] `e2e/dot-shape-flows.spec.ts` і `e2e/dot-shape-privacy.spec.ts` зелені проти production-збірки
- [ ] `pnpm typecheck`, `pnpm lint`, `pnpm format:check` clean
