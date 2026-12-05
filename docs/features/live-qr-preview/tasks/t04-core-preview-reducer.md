---
id: T4
title: "Реалізувати `editorReducer` і стани `PreviewState` у `src/core/preview`"
layer: "domain"
deps: ["T1", "T2"]
blocks: ["T6", "T7"]
acs: ["AC-04", "AC-05", "AC-05b", "AC-06", "AC-06b", "AC-06c", "AC-07"]
files_hint: ["src/core/preview/"]
owner: "Fedichkin Denis"
estimate: "M"
context_budget: "M"   # measured: 101 inlined lines
status: "done"
step: "COMMIT"
---

# T4 — Реалізувати `editorReducer` і стани `PreviewState` у `src/core/preview`

## Place in the sequence

- **Blocked by:** T1 — Додати `StyleSettings`, `HexColor` і `DEFAULT_STYLE` у `src/core/style` · T2 — Додати `uqr` і адаптер `encodeContent` з межею 2331 байт UTF-8 у `src/core/qr` · **Blocks:** T6 — Створити фічу `qr-preview`: чотири стани, смуга-приглушення й текстова назва стану · T7 — Зібрати сторінку в `App`: `useReducer(editorReducer)`, демо-код, скидання на `pageshow`, розкладка · **Wave:** 2 — потребує типів `HexColor`/`StyleSettings` (T1) і `QrCode`/`encodeContent` (T2).
- **Lane:** own lane.

## Why (user story)

> **As a** відвідувач
> **I want** бачити поруч із полем, що текст не вміщується в QR-код, і що код у прев'ю застарів
> **So that** я скорочую текст і не плутаю старий код із новим
>
> — `spec.md §4, US-03, verbatim` · full text: [spec.md](../spec.md)

Задача визначає всі переходи між станами прев'ю (`demo`, `current`, `stale`, `none`) однією чистою функцією, тож застарілий код і пояснення «задовгий» не можуть розійтися з полем.

## Inlined context

> ```ts
> type PreviewState =
>   | { kind: 'demo' }
>   | { kind: 'current'; code: QrCode }
>   | { kind: 'stale'; code: QrCode }   // останній актуальний код, вміст задовгий
>   | { kind: 'none' };                 // вміст задовгий, актуального коду не було
>
> interface EditorState { content: string; style: StyleSettings; preview: PreviewState }
>
> type EditorAction =
>   | { type: 'contentChanged'; content: string }
>   | { type: 'styleChanged'; style: StyleSettings }
>   | { type: 'reset' };
> ```
>
> `contentChanged` кодує новий вміст через `encodeContent`. Порожній вміст дає `demo`, успіх — `current`. Помилка `too-long` після `current` чи `stale` дає `stale` з тим самим останнім кодом, а після `demo` чи `none` — `none`. Пояснення «задовгий» — похідне значення (`preview.kind` дорівнює `stale` або `none`), а не окремий стан, тож не може розійтися з прев'ю. `reset` повертає початковий стан (порожній вміст, `demo`) і використовується для AC-10.
>
> — `adr/0005-model-preview-states-as-pure-core-reducer.md §Decision outcome, ADR-0005, verbatim` · full text: [0005-model-preview-states-as-pure-core-reducer.md](../adr/0005-model-preview-states-as-pure-core-reducer.md)

> Нове значення поля й новий стан прев'ю потрапляють в один React-коміт, тож AC-07 виконується за побудовою, без проміжного стану й гонок.
>
> — `adr/0003-compute-preview-synchronously-in-render.md §Decision outcome, ADR-0003, abridged` · full text: [0003-compute-preview-synchronously-in-render.md](../adr/0003-compute-preview-synchronously-in-render.md)

> | From | Event | To |
> |---|---|---|
> | `default` / `empty` | вводить непорожній вміст, що вміщується | `success` |
> | `default` / `empty` | вставляє задовгий вміст | `error · none` |
> | `success` | будь-яка зміна, вміст вміщується | `success` (новий код) |
> | `success` | стирає все / лишає тільки пробільні символи | `empty` |
> | `success` | вміст перестає вміщуватися | `error · stale` |
> | `error · stale` / `error · none` | редагує, вміст і далі задовгий | той самий стан, пояснення не озвучується повторно |
> | `error · stale` / `error · none` | скорочує, вміст вміщується | `success` |
> | `error · stale` / `error · none` | стирає все | `empty` (останній актуальний код забуто) |
>
> — `screens.md §SCR-01, «Переходи між станами», abridged` · full text: [screens.md](../screens.md)

Відповідність станів екрана й моделі: `default`/`empty` = `demo`, `success` = `current`, `error · stale` = `stale`, `error · none` = `none` (`screens.md` §SCR-01, таблиця станів).

> **Hard rules:**
>
> `src/core` imports nothing from `react`, `react-dom`, `@/app`, `@/features`, `@/shared` —
> enforced by `no-restricted-imports` in `eslint.config.js`.
>
> — `CLAUDE.md §Structure and dependency rule (ADR-0003), core boundary, verbatim` · full text: [CLAUDE.md](../../../../CLAUDE.md)

> `core` functions do not throw for expected failures (empty input, data too large for a QR code).
> They return `Result<T, CoreError>` from `src/core/result.ts` (`ok(...)` / `err({ code, message })`).
>
> — `CLAUDE.md §Error handling, Result rule, verbatim` · full text: [CLAUDE.md](../../../../CLAUDE.md)

**Fallback:** insufficient or contradicted by the code → read the named file in full
([spec.md](../spec.md) · [sad.md](../sad.md) · [screens.md](../screens.md) · [data-model.md](../data-model.md) · [adr/](../adr/)) and follow it. Do not guess.

## Data delta

No DB changes.

## API contract

Internal — no API surface.

## Acceptance criteria

### AC-04 — happy path

> **Given** прев'ю показує актуальний код
> **When** відвідувач стирає весь вміст або лишає в полі тільки пробіли чи переноси рядка
> **Then** прев'ю повертається до демо-коду з позначкою «приклад», і жодного повідомлення про помилку немає
>
> — `spec.md §5, AC-04, verbatim` · full text: [spec.md](../spec.md)

### AC-05 — error

> **Given** прев'ю показує актуальний код
> **When** відвідувач дописує чи вставляє текст, і вміст перестає вміщуватися в QR-код
> **Then** під полем з'являється пояснення, що текст задовгий для QR-коду і його треба скоротити; прев'ю показує попередній код приглушеним із позначкою «застарілий» так, що камера телефона не розпізнає його з екрана; текст у полі не обрізається. Місце для пояснення під полем зарезервоване заздалегідь, тож його поява не зсуває ні прев'ю, ні решту сторінки.
>
> — `spec.md §5, AC-05, verbatim` · full text: [spec.md](../spec.md)

### AC-05b — error

> **Given** поле порожнє, а прев'ю показує демо-код
> **When** відвідувач одразу вставляє текст, що не вміщується в QR-код
> **Then** під полем з'являється пояснення, що текст задовгий для QR-коду, а прев'ю показує стан «немає коду» — без жодного QR-коду, бо актуального коду, який міг би застаріти, ще не було, а демо-код буває лише при порожньому вмісті
>
> — `spec.md §5, AC-05b, verbatim` · full text: [spec.md](../spec.md)

### AC-06 — happy path

> **Given** прев'ю показує застарілий код
> **When** відвідувач скорочує вміст так, що він знову вміщується в QR-код
> **Then** пояснення зникає, а прев'ю показує актуальний код нового вмісту без позначки
>
> — `spec.md §5, AC-06, verbatim` · full text: [spec.md](../spec.md)

### AC-06b — happy path

> **Given** прев'ю в стані «немає коду»
> **When** відвідувач скорочує вміст так, що він знову вміщується в QR-код
> **Then** пояснення зникає, а прев'ю показує актуальний код нового вмісту без позначки
>
> — `spec.md §5, AC-06b, verbatim` · full text: [spec.md](../spec.md)

### AC-06c — edge

> **Given** прев'ю показує застарілий код або стан «немає коду», а під полем є пояснення
> **When** відвідувач стирає весь вміст
> **Then** пояснення зникає, прев'ю показує демо-код із позначкою «приклад», а останній актуальний код забувається: якщо після цього вставити задовгий текст, прев'ю покаже стан «немає коду» (як в AC-05b), а не старий код як застарілий
>
> — `spec.md §5, AC-06c, verbatim` · full text: [spec.md](../spec.md)

### AC-07 — domain invariant

> **Given** будь-який стан сторінки
> **When** вміст у полі змінюється
> **Then** прев'ю ніколи не показує неприглушений код без позначки, який кодує щось інше, ніж зараз у полі (інваріант «актуальний код відповідає полю»). Інваріант діє на кожному кадрі: стан прев'ю змінюється в тому ж кадрі, що й поле, без відкладеного оновлення. Якщо новий код ще рахується (наприклад, після вставки дуже великого тексту), попередній код на цей час уже приглушений і позначений. Бюджети з §6 і §6.1 (100 мс, 1 с) стосуються появи нового коду чи пояснення, а не вікна, у якому старий код можна показувати як актуальний.
>
> — `spec.md §5, AC-07, verbatim` · full text: [spec.md](../spec.md)

## Checklist

- [ ] Типи `PreviewState`, `EditorState`, `EditorAction` рівно як в ADR-0005 — `src/core/preview/preview.ts`
- [ ] `initialEditorState(style = DEFAULT_STYLE)`: `content: ''`, `preview: { kind: 'demo' }` — `src/core/preview/preview.ts`
- [ ] `editorReducer`: `contentChanged` → `isBlankContent` → `demo`; інакше `encodeContent` → `current` | `stale` (той самий `code`) | `none`; `styleChanged` змінює лише `style` (SVG App рахує з `code` + `style`, sad §5); `reset` → початковий стан зі збереженим `style` — `src/core/preview/preview.ts`
- [ ] Похідне `isTooLong(state)` = `preview.kind` є `stale` або `none` (ADR-0005) — `src/core/preview/preview.ts`
- [ ] Публічний експорт — `src/core/preview/index.ts`
- [ ] Юніт-тест на кожен рядок таблиці переходів + ланцюжок AC-06c (`current` → `stale` → стерти → задовга вставка → `none`) — `src/core/preview/preview.test.ts`

## Edge cases

| Case | Behaviour |
|---|---|
| `stale` + ще одна задовга зміна | `stale` з **тим самим** `code` (тотожність посилання), не перекодовується |
| `none` + ще одна задовга зміна | `none` |
| `stale` або `none` + порожній чи лише пробільний вміст | `demo`; останній актуальний код забуто (AC-06c) |
| `demo` + задовга вставка ≥ 1 МБ | `none`, `content` зберігає весь текст без обрізання |
| Будь-який стан + вміст `'  \n '` | `demo`, `isTooLong` → `false` (без помилки, AC-04) |
| `reset` з будь-якого стану | `content: ''`, `demo`; `style` не скидається |
| Редуктор викликано двічі з тим самим входом | структурно рівні результати; функція чиста (без `Date`, `Math.random`, DOM) |

## Definition of Done

- [ ] `src/core/preview/preview.test.ts` проходить: тест на кожен перехід із таблиці `screens.md` і на ланцюжок AC-06c
- [ ] `content` у стані завжди дорівнює `action.content` без змін (жодного обрізання)
- [ ] ESLint-межа ядра зелена
- [ ] every Hard Rule inlined above still holds
- [ ] `pnpm typecheck`, `pnpm lint`, `pnpm format:check`, `pnpm test` clean (+ `pnpm test:e2e` for e2e/ui-wiring tasks)
