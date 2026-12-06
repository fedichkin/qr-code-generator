---
id: T7
title: "Зібрати сторінку в `App`: `useReducer(editorReducer)`, демо-код, скидання на `pageshow`, розкладка"
layer: "wiring"
deps: ["T3", "T4", "T5", "T6"]
blocks: ["T9", "T10", "T11", "T12", "T13", "T14"]
acs: ["AC-01", "AC-02", "AC-03", "AC-07", "AC-10"]
files_hint: ["src/app/", "index.html"]
owner: "Fedichkin Denis"
estimate: "M"
context_budget: "M"   # measured: 80 inlined lines
status: "done"
step: "COMMIT"
---

# T7 — Зібрати сторінку в `App`: `useReducer(editorReducer)`, демо-код, скидання на `pageshow`, розкладка

## Place in the sequence

- **Blocked by:** T3 — Реалізувати `renderSvg(code, style)` з полем тиші 4 модулі в `src/core/render` · T4 — Реалізувати `editorReducer` і стани `PreviewState` у `src/core/preview` · T5 — Створити фічу `content-input`: багаторядкове поле й зарезервований live-слот пояснення · T6 — Створити фічу `qr-preview`: чотири стани, смуга-приглушення й текстова назва стану · **Blocks:** T9 — Виміряти в e2e затримку введення p95 ≤ 100 мс при 4× сповільненні CPU і вставку 1 МБ ≤ 1 с · T10 — Покрити e2e усі переходи станів прев'ю на SCR-01 · T11 — Перевірити в e2e доступність чотирьох станів (axe), CLS = 0 і відсутність дій отримання коду · T12 — Перевірити в e2e, що вміст не залишає браузер: адреса, сховище, мережа, перезавантаження, «Назад/Вперед» · T13 — Декодувати в CI п'ять зразків актуального коду й переконатися, що демо-код і застарілий код не декодуються · T14 — Оновити `docs/design-system.md`: демо-код замість текст-підказки, нові компоненти й токени в інвентарі · **Wave:** 4 — збирає ядро й обидві фічі в одну сторінку.
- **Lane:** own lane.

## Why (user story)

> **As a** відвідувач
> **I want** щоб прев'ю перемальовувалося при кожній зміні вмісту
> **So that** я одразу бачу QR-код без кнопки «згенерувати»
>
> — `spec.md §4, US-01, verbatim` · full text: [spec.md](../spec.md)

> **As a** відвідувач
> **I want** щоб введений вміст ніде не зберігався й нікуди не надсилався
> **So that** я без побоювань кодую приватні посилання чи текст
>
> — `spec.md §4, US-05, verbatim` · full text: [spec.md](../spec.md)

Задача з'єднує поле й прев'ю одним диспатчем в одному React-коміті, показує демо-код при відкритті й скидає вміст після повернення «Назад/Вперед».

## Inlined context

> │   └── App.tsx          useReducer(editorReducer); useMemo(renderSvg); скидання на pageshow; розкладка
>
> — `sad.md §5, Internal decomposition, app, verbatim` · full text: [sad.md](../sad.md)

> **Chosen:** синхронно в рендері. Нове значення поля й новий стан прев'ю потрапляють в один React-коміт, тож AC-07 виконується за побудовою, без проміжного стану й гонок.
>
> — `adr/0003-compute-preview-synchronously-in-render.md §Decision outcome, ADR-0003, abridged` · full text: [0003-compute-preview-synchronously-in-render.md](../adr/0003-compute-preview-synchronously-in-render.md)

> | Демо-код | Кодує адресу самої сторінки `new URL(import.meta.env.BASE_URL, location.origin).href`; `App` кодує його один раз при завантаженні модуля (закриває spec §8 OQ1). | `src/app/App.tsx` |
>
> — `sad.md §8, Демо-код, verbatim` · full text: [sad.md](../sad.md)

> | Приватність (AC-10) | Жодних `localStorage`, `sessionStorage`, IndexedDB, cookies і змін адреси (`history`, hash). Поле: `autocomplete="off"`, `spellcheck={false}`, `autoCorrect="off"`, `autoCapitalize="off"`. Поле створює React після завантаження, тож браузер не відновлює його вміст при перезавантаженні. Повернення «Назад/Вперед» зі збереженої копії сторінки (bfcache): обробник `pageshow` з `event.persisted === true` диспатчить `reset` (сигнал 2 з `ux-flows.md`). | тут; `src/app/App.tsx` |
>
> — `sad.md §8, Приватність (AC-10), verbatim` · full text: [sad.md](../sad.md)

> `index.html` отримує `lang="en"` (зараз `uk`, а мова інтерфейсу англійська).
>
> — `sad.md §8, Доступність, abridged` · full text: [sad.md](../sad.md)

> - `< 48rem` (телефон, компактна розкладка): одна колонка: Page title → підпис → поле (4 рядки) →
>   слот пояснення → прев'ю. Квадрат прев'ю … по центру.
> - `≥ 48rem` (планшет і десктоп): дві колонки (`grid`, проміжок `--space-6`). Page title над обома
>   колонками; ліворуч підпис, поле (6 рядків) і слот; праворуч прев'ю
>   `width: min(100%, var(--preview-size-lg))`, `position: sticky` з відступом `--space-6` згори.
>
> — `screens.md §SCR-01, Розкладка, abridged` · full text: [screens.md](../screens.md)

Похідні значення (ADR-0005, sad §5): `error = isTooLong(state) ? 'too-long' : null`; `svg` = `renderSvg(preview.code, style)` для `current`/`stale`, `renderSvg(demoCode, style)` для `demo`, `null` для `none` — у `useMemo`.

**Reuses:** App shell (`src/app/App.tsx:3`, `App.module.css:1`), Page title (`App.tsx:6`), ContentInput (T5), QrPreview (T6).

> **Hard rule:**
>
> - A feature never imports another feature; lift shared state into `src/app`.
> - Data flows down via props, events flow up via callbacks; no global store.
>
> — `CLAUDE.md §Structure and dependency rule (ADR-0003), feature rules, verbatim` · full text: [CLAUDE.md](../../../../CLAUDE.md)

**Fallback:** insufficient or contradicted by the code → read the named file in full
([spec.md](../spec.md) · [sad.md](../sad.md) · [screens.md](../screens.md) · [data-model.md](../data-model.md) · [adr/](../adr/)) and follow it. Do not guess.

## Data delta

No DB changes.

## API contract

Internal — no API surface.

## Acceptance criteria

### AC-01 — happy path

> **Given** поле порожнє, а прев'ю показує демо-код
> **When** відвідувач вводить посилання на свій сайт символ за символом
> **Then** після кожного символу прев'ю показує актуальний код саме для того, що зараз у полі, без кнопки, без перезавантаження сторінки й без позначки «приклад»
>
> — `spec.md §5, AC-01, verbatim` · full text: [spec.md](../spec.md)

### AC-02 — happy path

> **Given** прев'ю показує актуальний код
> **When** відвідувач вставляє текст, видаляє символ або редагує середину вмісту
> **Then** прев'ю одразу показує актуальний код нового вмісту, а область прев'ю не змінює свого розміру
>
> — `spec.md §5, AC-02, verbatim` · full text: [spec.md](../spec.md)

### AC-03 — happy path

> **Given** відвідувач щойно відкрив сторінку
> **When** він ще нічого не ввів
> **Then** поле порожнє й містить підказку, а прев'ю показує приглушений демо-код із позначкою «приклад»; приглушений демо-код не розпізнається камерою телефона з екрана
>
> — `spec.md §5, AC-03, verbatim` · full text: [spec.md](../spec.md)

### AC-07 — domain invariant

> **Given** будь-який стан сторінки
> **When** вміст у полі змінюється
> **Then** прев'ю ніколи не показує неприглушений код без позначки, який кодує щось інше, ніж зараз у полі (інваріант «актуальний код відповідає полю»). Інваріант діє на кожному кадрі: стан прев'ю змінюється в тому ж кадрі, що й поле, без відкладеного оновлення. Якщо новий код ще рахується (наприклад, після вставки дуже великого тексту), попередній код на цей час уже приглушений і позначений. Бюджети з §6 і §6.1 (100 мс, 1 с) стосуються появи нового коду чи пояснення, а не вікна, у якому старий код можна показувати як актуальний.
>
> — `spec.md §5, AC-07, verbatim` · full text: [spec.md](../spec.md)

### AC-10 — authorization

> **Given** відвідувач увів вміст
> **When** він перезавантажує сторінку або інша людина відкриває її на своєму пристрої
> **Then** введеного вмісту ніде не видно: поле порожнє, прев'ю показує демо-код, а вміст не потрапив ні в адресу сторінки, ні в збережені дані браузера, ні за межі браузера. Це стосується й власних механізмів браузера: поле вимикає автозаповнення та перевірку правопису (щоб текст не потрапляв в історію підказок і в хмарну перевірку правопису), а після перезавантаження чи повернення на сторінку кнопками «Назад/Вперед» поле завжди порожнє
>
> — `spec.md §5, AC-10, verbatim` · full text: [spec.md](../spec.md)

## Checklist

- [ ] Демо-код: `encodeContent(new URL(import.meta.env.BASE_URL, location.origin).href)` один раз на рівні модуля — `src/app/App.tsx`
- [ ] `useReducer(editorReducer, undefined, () => initialEditorState())`; `ContentInput` отримує `value`, похідний `error`, `onChange` → `dispatch({ type: 'contentChanged', content })`; `QrPreview` отримує `state.preview.kind` і `svg` з `useMemo` — `src/app/App.tsx`
- [ ] `useEffect`: слухач `pageshow`, що при `event.persisted === true` диспатчить `reset`; знімається при демонтажі — `src/app/App.tsx`
- [ ] Розкладка: одна колонка `< 48rem`, `grid` з двох колонок `≥ 48rem`, прев'ю `sticky` — `src/app/App.module.css`
- [ ] `<html lang="en">` — `index.html`
- [ ] Інтеграційні тести сторінки (введення, порожній вміст, задовга вставка, стирання, `pageshow`) поряд з наявним тестом заголовка — `src/app/App.test.tsx`

## Edge cases

| Case | Behaviour |
|---|---|
| `pageshow` з `persisted: false` (звичайне завантаження) | нічого не диспатчиться |
| `pageshow` з `persisted: true` | `reset`: поле порожнє, прев'ю `demo`, останній актуальний код забуто |
| Вміст лише з пробілів після актуального коду | демо-код «Example», слот порожній, `aria-invalid` відсутній (AC-04) |
| Зміна вмісту | один `dispatch`; жодного `useEffect`/`setTimeout`/`useDeferredValue` між полем і прев'ю (ADR-0003) |
| Будь-яка взаємодія | жодних викликів `localStorage`/`sessionStorage`/`history.*`/`location.hash` |

## Definition of Done

- [ ] `src/app/App.test.tsx` проходить: введення → `img` «QR code for your text» зі зміненим SVG після кожного символу; стирання → «Example QR code»; задовга вставка після коду → «Outdated QR code» + пояснення; штучна подія `pageshow` з `persisted: true` → порожнє поле й «Example QR code»
- [ ] Наявні `App.test.tsx` (заголовок) і `e2e/smoke.spec.ts` зелені; `index.html` має `lang="en"`
- [ ] Між полем і прев'ю немає відкладеного оновлення (ADR-0003)
- [ ] every Hard Rule inlined above still holds
- [ ] `pnpm typecheck`, `pnpm lint`, `pnpm format:check`, `pnpm test` clean (+ `pnpm test:e2e` for e2e/ui-wiring tasks)
