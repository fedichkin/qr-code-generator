---
id: "T6"
title: "Підключити `DotShapeSettings` в області `settings` `App` під «Colors» і оновити зону кроку 5 у роадмапі"
layer: "wiring"
deps: ["T5"]
blocks: ["T8", "T9", "T10", "T11", "T12", "T13", "T14", "T17", "T18"]
acs: ["AC-01", "AC-02", "AC-03", "AC-06", "AC-08", "AC-09"]
files_hint: ["src/app/App.tsx", "src/app/App.module.css", "src/app/App.test.tsx", "docs/roadmap.md"]
owner: "Fedichkin Denis"
estimate: "S"
context_budget: "M"
status: "done"
step: "COMMIT"
---

<!-- To the executing agent: work from what is inlined here. If a slice is insufficient, ambiguous,
or contradicts the code in front of you, open the named file for the full text and follow that.
Do not invent the missing part. -->

# T6 — Підключити `DotShapeSettings` в `App` і оновити зону кроку 5 у роадмапі

## Place in the sequence

- **Blocked by:** T5 — `DotShapeSettings` · **Blocks:** T8, T9, T10, T11, T12 — e2e-сценарії; T13, T14, T17, T18 — follow-up з рев'ю 2026-12-12 · **Wave:** 4 — після неї форму можна обрати на сторінці.
- **Lane:** own lane.

## Why (user story)

> **As a** відвідувач
> **I want** обрати форму крапок: квадрат, заокруглений квадрат або коло
> **So that** код має потрібний мені вигляд, і я одразу бачу це в прев'ю
>
> — `spec.md §4, US-01, verbatim` · full text: [spec.md](../spec.md)

Задача з'єднує вибір форми з редуктором, тож прев'ю й обидва файли отримують форму через наявний prop `style`.

## Inlined context

> **`App`** рендерить `<DotShapeSettings style={style} onStyleChange={…} />` в області `settings` під `ColorSettings` і диспатчить наявну `styleChanged`. `editorReducer` (…) не змінюється (…). **`colors`, `download-qr`, `qr-preview`, `content-input`, `src/core/{qr,preview,export,colors}`** не змінюються. Нова форма доходить до прев'ю й файлів через наявний prop `style`, а незавершений hex-код застосовується наявним хуком `useCommitOnOutsidePointer` (qr-colors ADR-0002).
>
> — `sad.md §5, abridged` · full text: [sad.md](../sad.md)

> **Уточнення до `sad.md` §5** («`App.module.css` не змінюється»): (…) `.settings` отримує одне правило: `display: flex; flex-direction: column; gap: var(--space-6)`. Розкладка областей, sticky-поведінка й `scroll-padding-top` не змінюються.
>
> — `screens.md §Source, verbatim (abridged)` · full text: [screens.md](../screens.md)

> | Завершення введення кольору (AC-02) | Без змін у `colors`. Поки поле hex-коду «брудне», `useCommitOnOutsidePointer` слухає `pointerdown` на `document` у capture-фазі, тож дотик чи клік по варіанту форми спершу застосовує дійсний код. Tab із поля завершує введення через `blur`. (…) `DotShapeSettings` будує стиль зі свого prop `style`: дискретні події React застосовують оновлення до `click`, тож форма лягає поверх щойно застосованого кольору. |
> | Приватність і сховище | Форма не пишеться ні в адресу сторінки, ні в `localStorage` / `sessionStorage` / cookies; мережевих запитів немає. Радіокнопки створює React після завантаження з контрольованим `checked` (…). Після відновлення з кешу «назад/вперед» `reset` зберігає `style` разом із формою (AC-09). |
>
> — `sad.md §8, abridged` · full text: [sad.md](../sad.md)

> | R4. (…) Зону кроку 5 в `docs/roadmap.md` §Execution path оновити на `src/features/dot-shape/` + `src/core/style` + `src/core/render` — due before `sdd:tasks` |
>
> — `sad.md §11, R4, abridged` · full text: [sad.md](../sad.md)

> Нині: `<div className={styles.settings}><ColorSettings style={style} onStyleChange={(next) => dispatch({ type: 'styleChanged', style: next })} /></div>`; `.settings { grid-area: settings; min-width: 0; }`. Рядок роадмапа: «5: `src/features/dot-shape/` + `src/core/dots/` (new)».
>
> — `src/app/App.tsx:56-61`, `App.module.css:58-61`, `docs/roadmap.md:83`, abridged

**Fallback:** insufficient or contradicted by the code → read the named file in full
([spec.md](../spec.md) · [sad.md](../sad.md) · [screens.md](../screens.md)) and follow it. Do not guess.

## Data delta

No DB changes.

## API contract

Internal — no API surface.

## Acceptance criteria

### AC-01 — happy path

> **Given** прев'ю показує актуальний код квадратними крапками в будь-яких кольорах
> **When** відвідувач обирає форму крапок «коло» або «заокруглений квадрат»
> **Then** кожен темний модуль поза трьома кутовими очима одразу малюється обраною фігурою на всю клітинку модуля (коло діаметром у сторону модуля; заокруглений квадрат із радіусом кута 0,25 сторони модуля), окремою для кожного модуля, без злиття із сусідніми, а кутові очі (рамка й зіниця) лишаються квадратами. Кольори, поле тиші й розмір коду не змінюються, а обрану форму позначено як вибрану. Демо-код і застарілий код (стани прев'ю кроку 2) теж малюються обраною формою й лишаються приглушеними, тож форму можна підібрати ще до введення тексту. Повернення до форми «квадрат» дає рівно той вигляд коду, що був до цього кроку: ті самі темні модулі, кольори й розмір, а PNG піксель у піксель збігається з PNG до цього кроку (чіткі краї, суворе правило кроку 4); текст SVG-розмітки може відрізнятися
>
> — `spec.md §5, AC-01, verbatim` · full text: [spec.md](../spec.md)

### AC-02 — happy path

> **Given** відвідувач обрав форму «коло» й власні кольори
> **When** він натискає «скинути кольори» чи «поміняти місцями» або змінює колір будь-яким способом (кроку 4)
> **Then** форма крапок лишається колом; і навпаки, зміна форми не змінює кольорів. Вибір форми, як і будь-який перехід з поля hex-коду, спершу завершує введення кольору (AC-02 кроку 4): дійсний код застосовується до того, як зміниться форма, а недійсний лишається в полі з поясненням про формат
>
> — `spec.md §5, AC-02, verbatim` · full text: [spec.md](../spec.md)

### AC-09 — authorization

> **Given** відвідувач обрав форму «коло»
> **When** він перезавантажує сторінку або відкриває її знову, зокрема інша людина на тому самому пристрої
> **Then** код знову має квадратні крапки: сторінка не зберігає форму ні в адресі сторінки, ні в сховищі браузера, а зміна форми не звертається до мережі. Якщо після «назад» чи «вперед» браузер відновлює сторінку з кешу «назад/вперед», вміст стирається (крок 2), а форма, як і кольори, лишається: вона не є приватними даними. Якщо браузер завантажує сторінку наново, вибраним позначено квадрат, а не значення, яке браузер міг відновити в групі перемикачів. Окремого механізму, що зберігає форму для цих кнопок, немає
>
> — `spec.md §5, AC-09, verbatim` · full text: [spec.md](../spec.md)

## Inherited ACs and screens states (review 2026-12-12, F1)

T6 не пише нового коду для AC-03, AC-06, AC-08: він лише передає `style` у наявні QrPreview,
DownloadActions і sticky-оболонку кроків 2–4, тож поведінка цих AC і станів screens.md успадкована.
Через UI їх доводять e2e-задачі, які блокує T6.

| AC / стан screens.md | Що дає T6 | Тест через UI |
|---|---|---|
| AC-03 · `success · downloaded` | `style` із формою доходить до DownloadActions → обидва файли | T8 `e2e/dot-shape-download.spec.ts` |
| AC-06 · `error · too-long` | `style` доходить до застарілого коду / «No code» прев'ю | T11 `e2e/dot-shape-flows.spec.ts`; `App.test.tsx` |
| AC-08 · `focus · touch (phone)` | блок «Dot shape» в області `settings` під sticky-прев'ю | T10 `e2e/dot-shape-a11y.spec.ts` |
| `empty · demo` (AC-01) | `style` доходить до демо-коду | `App.test.tsx`; T11 |
| `editing · hex-draft` (AC-02) | клік по формі після наявного `useCommitOnOutsidePointer` | `App.test.tsx`; T11 |
| `restored · bfcache` (AC-09) | `reset` редуктора зберігає `style` | `App.test.tsx`; T11 `e2e/dot-shape-bfcache.spec.ts` |

AC-05 (сканованість набору) не належить шару `ui`/`wiring`: його автоматично покриває T9
(`e2e/dot-shape-decode.spec.ts`), а ручні сканування телефонами — умова ship.

## Checklist

- [ ] `<DotShapeSettings style={style} onStyleChange={(next) => dispatch({ type: 'styleChanged', style: next })} />` після `ColorSettings` — `src/app/App.tsx`
- [ ] `.settings`: `display: flex; flex-direction: column; gap: var(--space-6)` — `src/app/App.module.css`
- [ ] Тести `App`: на старті вибрано «Square»; вибір «Circle» перемальовує демо- й актуальний код (у `<path>` крапок з'являються дуги, кольори ті самі); «Reset colors» / «Swap colors» / зразок кольору не змінюють форму; незавершений дійсний hex-код + клік по «Circle» → колір застосовано й форма змінена; недійсний → текст лишається з поясненням, форма змінена; редуктор `reset` зберігає `dotShape`; `localStorage` / `sessionStorage` / `location` не змінюються — `src/app/App.test.tsx`
- [ ] Оновити зону кроку 5: `src/features/dot-shape/` + `src/core/style` + `src/core/render` замість `src/core/dots/` (R4) — `docs/roadmap.md`

## Edge cases

| Case | Behaviour |
|---|---|
| Прев'ю `none` («немає коду») | форма позначена вибраною, «No code» без змін |
| Прев'ю `stale` | застарілий код у новій формі, приглушений (e2e — T11) |
| Hex-код, рівний другому кольору | `same-colors` у полі, форма однаково застосовується |
| Порядок Tab | … «Swap colors» → група «Dot shape» → «Download SVG» (DOM-порядок) |

## Definition of Done

- [ ] `App.test.tsx` зелений, наявні тести `App` і фіч не зачеплено
- [ ] `editorReducer` і фічі `colors` / `download-qr` / `qr-preview` не змінено
- [ ] AC-03/06/08 успадковані без нового коду й доведені через UI у T8 (AC-03), T10 (AC-08), T11 (AC-06) — див. «Inherited ACs and screens states»
- [ ] `docs/roadmap.md` показує нову зону кроку 5
- [ ] `pnpm typecheck`, `pnpm lint`, `pnpm format:check`, `pnpm build` clean (бюджет JS ≤ 120 kB gzip)
