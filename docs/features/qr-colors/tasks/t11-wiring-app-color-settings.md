---
id: "T11"
title: "Підключити `ColorSettings` в область `settings` `App` з диспатчем `styleChanged`"
layer: "wiring"
deps: ["T6", "T10"]
blocks: ["T13", "T14", "T15", "T16", "T17", "T18"]
acs: ["AC-01", "AC-03", "AC-08", "AC-11"]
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

# T11 — Підключити `ColorSettings` в область `settings` `App` з диспатчем `styleChanged`

## Place in the sequence

- **Blocked by:** T6 — оболонка з областями, T10 — дії `ColorSettings` · **Blocks:** T13–T18 (усі e2e і docs) · **Wave:** 6 — перша задача, після якої кольори видно на сторінці.
- **Lane:** ділить `src/app/App.tsx` і `App.test.tsx` з T6 — серіалізовано після T6.

## Why (user story)

> **As a** відвідувач
> **I want** щоб обидва завантажені файли несли рівно обрані кольори
> **So that** файл збігається з тим, що я бачу в прев'ю
>
> — `spec.md §4, US-06, verbatim` · full text: [spec.md](../spec.md)

Задача замикає ланцюг «вибір кольору → `StyleSettings` → прев'ю й обидві дії завантаження»; також US-01, US-02, US-08.

## Inlined context

> **`App`** рендерить `<ColorSettings style={style} onStyleChange={(style) => dispatch({ type: 'styleChanged', style })} />` в області `settings`; `App.module.css` переходить на іменовані області з sticky-прев'ю на телефоні (ADR-0003). `editorReducer` не змінюється.
> **`qr-preview`, `content-input`, `src/core/render`, `src/core/style`** не змінюються: рендер уже пише `moduleColor` і `backgroundColor` у `fill`, а рамки й зіниці кутових очей малює кольором модулів, поки `eyePupilColor` дорівнює `null`.
>
> — `sad.md §5, App / qr-preview…, verbatim` · full text: [sad.md](../sad.md)

> V торкається Download PNG; pointerdown у capture-фазі приходить раніше за click навіть у Safari без blur → parseHexColor і applyColor → дійсний і відрізняється від кольору фону: onStyleChange, новий style через props до click; хибний формат або same-colors: пояснення біля поля, застосована пара без змін → click → renderSvg зі знімком застосованого стилю.
>
> — `sad.md §6, Critical flow 3, abridged` · full text: [sad.md](../sad.md)

> | Приватність і сховище | Кольори не пишуться ні в адресу сторінки, ні в `localStorage` / `sessionStorage` / cookies, ні в консоль; мережевих запитів немає. Поля створює JS після завантаження, тож браузер не відновлює їхні значення; після відновлення з кешу «назад/вперед» `reset` редуктора зберігає `style`, а локальний стан фічі лишається як був (AC-11). |
>
> — `sad.md §8, «Приватність і сховище», verbatim` · full text: [sad.md](../sad.md)

> Наявний `App`: `useReducer(editorReducer)`, `const { preview, style } = state`, `useMemo(renderSvg(…, style))` для `current` / `stale` / `demo`; `pageshow` з `persisted` → `dispatch({ type: 'reset' })`. `App.test.tsx` має хелпер `firePageshow(persisted)` і мок `browserDownload`.
>
> — `src/app/App.tsx:14-39`, `src/app/App.test.tsx:23, abridged`

> **Hard rules:** `app → features → shared/ui, core`. · A feature never imports another feature; lift shared state into `src/app`. · Data flows down via props, events flow up via callbacks; no global store.
>
> — `CLAUDE.md §Structure and dependency rule, verbatim` · full text: [CLAUDE.md](../../../../CLAUDE.md)

**Fallback:** insufficient or contradicted by the code → read the named file in full
([sad.md](../sad.md) · [spec.md](../spec.md) · [adr/](../adr/)) and follow it. Do not guess.

## Data delta

No DB changes.

## API contract

Internal — no API surface.

## Acceptance criteria

### AC-01 — happy path

> **Given** прев'ю показує актуальний код чорними модулями на білому фоні
> **When** відвідувач обирає зразок кольору модулів, наприклад темно-коричневий
> **Then** модулі в прев'ю, разом із рамками й зіницями кутових очей, одразу стають цього кольору, а колір фону й поле тиші не змінюються. Обраний зразок позначено як вибраний, а поле hex-коду кольору модулів показує його код. Демо-код і застарілий код (стани прев'ю кроку 2) теж малюються обраними кольорами й лишаються приглушеними, тож кольори можна підібрати ще до введення тексту
>
> — `spec.md §5, AC-01, verbatim` · full text: [spec.md](../spec.md)

### AC-03 — happy path

> **Given** прев'ю показує актуальний код
> **When** відвідувач обирає зразок кольору фону або задає довільний колір фону так само, як в AC-02
> **Then** увесь квадрат коду разом із полем тиші одразу стає цього кольору, колір модулів не змінюється, а фон сторінки й рамка прев'ю лишаються такими, як були
>
> — `spec.md §5, AC-03, verbatim` · full text: [spec.md](../spec.md)

### AC-08 — cross-context

> **Given** відвідувач застосував колір модулів «#2a1e16» і колір фону «#fde8d7», а прев'ю показує актуальний код
> **When** він завантажує код як SVG і як PNG (дії кроку 3)
> **Then** обидва файли несуть рівно ці кольори: SVG-файл містить саме ці два значення кольору, кожен піксель PNG-файлу, як він збережений у файлі (sRGB, без вбудованого колірного профілю), точно дорівнює одному з двох кольорів, а поле тиші в обох файлах має колір фону. Скан кожного файлу повертає вміст символ у символ. Поки біля поля показано пояснення з AC-04 чи AC-05, файли несуть останню застосовану пару кольорів, тобто збігаються з прев'ю, а не з текстом у полі; дійсний код, набраний у полі, застосовується переходом з поля ще до завантаження (AC-02)
>
> — `spec.md §5, AC-08, verbatim` · full text: [spec.md](../spec.md)

### AC-11 — authorization

> **Given** відвідувач задав власні кольори
> **When** він перезавантажує сторінку або відкриває її знову, зокрема інша людина на тому самому пристрої
> **Then** код знову чорний на білому: сторінка не зберігає кольори ні в адресі сторінки, ні в сховищі браузера, а зміна кольору не звертається до мережі. Якщо після «назад» чи «вперед» браузер відновлює сторінку з кешу «назад/вперед», вміст стирається (крок 2), а кольори лишаються: кольори не є приватними даними, а вміст є. Якщо браузер завантажує сторінку наново, кольори стандартні, а поля показують застосовані кольори, а не значення, які браузер міг відновити в полях. Окремого механізму, що зберігає кольори для цих кнопок, немає
>
> — `spec.md §5, AC-11, verbatim` · full text: [spec.md](../spec.md)

## Checklist

- [ ] `src/app/App.tsx`: `import { ColorSettings } from '@/features/colors'`; в області `settings` (з T6) — `<ColorSettings style={style} onStyleChange={(next) => dispatch({ type: 'styleChanged', style: next })} />`. Редуктор, `useMemo(renderSvg)` і `pageshow` не змінюються.
- [ ] `src/app/App.test.tsx`: інтеграційні тести через реальний редуктор (див. DoD); `browserDownload` мокається, як у кроці 3.

## Edge cases

| Case | Behaviour |
|---|---|
| зразок обрано в стані `demo` (поле вмісту порожнє) | демо-код перефарбовано, лишається приглушеним |
| вміст задовгий (`stale`) | застарілий код перефарбовано, лишається приглушеним |
| `pageshow` з `persisted` | вміст стерто, `style` лишився; поля показують застосовані кольори |
| у полі «orange» + пояснення, клік «Download SVG» | файл несе останню застосовану пару |
| новий монтаж `App` (імітація перезавантаження) | `#000000` / `#ffffff` |

## Definition of Done

- [ ] `pnpm test src/app/App.test.tsx` проходить: (1) зразок Espresso → SVG прев'ю має `fill="#2a1e16"` для модулів, фон незмінний (AC-01), і те саме в стані `demo`; (2) зразок Peach → фон `#fde8d7`, модулі незмінні (AC-03); (3) вміст «https://example.com», у полі модулів набрано «#7a1f2b» без Enter, `pointerDown` + `click` на «Download SVG» без `blur` → змоканий `saveBlob` отримує SVG з `#7a1f2b` (AC-08, ADR-0002); (4) «orange» у полі + «Download SVG» → SVG з останньою застосованою парою (AC-08); (5) `firePageshow(true)` → вміст порожній, кольори й поля збережені (AC-11); (6) розмонтування й новий рендер → `#000000` / `#ffffff` (AC-11)
- [ ] every Hard Rule inlined above still holds
- [ ] lint + vet clean (`pnpm lint`, `pnpm typecheck`)
