---
id: T10
title: "Покрити e2e усі переходи станів прев'ю на SCR-01"
layer: "tests"
deps: ["T7"]
blocks: []
acs: ["AC-01", "AC-02", "AC-03", "AC-04", "AC-05", "AC-05b", "AC-06", "AC-06b", "AC-06c"]
files_hint: ["e2e/live-preview.spec.ts"]
owner: "Fedichkin Denis"
estimate: "M"
context_budget: "M"   # measured: 90 inlined lines
status: "done"
step: "COMMIT"
---

# T10 — Покрити e2e усі переходи станів прев'ю на SCR-01

## Place in the sequence

- **Blocked by:** T7 — Зібрати сторінку в `App`: `useReducer(editorReducer)`, демо-код, скидання на `pageshow`, розкладка · **Blocks:** — · **Wave:** 5 — перевіряє зібрану сторінку на `vite preview`.
- **Lane:** own lane.

## Why (user story)

> **As a** відвідувач
> **I want** щоб прев'ю перемальовувалося при кожній зміні вмісту
> **So that** я одразу бачу QR-код без кнопки «згенерувати»
>
> — `spec.md §4, US-01, verbatim` · full text: [spec.md](../spec.md)

> **As a** відвідувач
> **I want** бачити поруч із полем, що текст не вміщується в QR-код, і що код у прев'ю застарів
> **So that** я скорочую текст і не плутаю старий код із новим
>
> — `spec.md §4, US-03, verbatim` · full text: [spec.md](../spec.md)

Задача перевіряє в справжньому Chromium на production-збірці, що кожна зміна вмісту дає правильний стан прев'ю в усіх станах SCR-01 (`default`, `empty`, `success`, `error · stale`, `error · none`).

## Inlined context

> | Смуга демо-коду | «Example» | `default`, `empty` |
> | Смуга застарілого коду | «Outdated» | `error · stale` |
> | Текст на місці коду | «No code» | `error · none` |
> | Пояснення в слоті | «Text is too long for a QR code. Shorten it to update the code.» | `error · stale`, `error · none` |
> | `aria-label` прев'ю (`role="img"`) | «QR code for your text» / «Example QR code» / «Outdated QR code» / «No QR code» | `current` / `demo` / `stale` / `none` |
>
> — `screens.md §SCR-01, Мікротекст, abridged` · full text: [screens.md](../screens.md)

Межа місткості — 2331 байт UTF-8; 2332 байти дають `too-long` (ADR-0002). Задовгий вміст для тестів: 2332 латинські символи.

Нерозпізнаваність демо-коду й застарілого коду камерою (частина AC-03, AC-05) перевіряє T13, а не ця задача.

> **Test level:**
>
> - Components: Testing Library, query by role/label, assert user-visible behaviour.
> - `e2e/*.spec.ts`: Playwright in Chromium against `vite preview` — for what jsdom cannot do
>   (canvas → PNG, file downloads).
>
> — `CLAUDE.md §Tests, test levels, verbatim` · full text: [CLAUDE.md](../../../../CLAUDE.md)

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

## Checklist

- [ ] Сценарій AC-03 → AC-01: відкриття, порожнє поле з placeholder, «Example QR code»; посимвольне введення посилання → після кожного символу «QR code for your text» і новий вміст `<svg>` — `e2e/live-preview.spec.ts`
- [ ] Сценарій AC-02: вставка, видалення символу, редагування середини → новий SVG; `boundingBox()` прев'ю незмінний — `e2e/live-preview.spec.ts`
- [ ] Сценарії AC-04, AC-05, AC-05b, AC-06, AC-06b, AC-06c за таблицею переходів — `e2e/live-preview.spec.ts`

## Edge cases

| Case | Behaviour |
|---|---|
| Вміст лише з пробілів і переносів | «Example QR code», слоту без тексту |
| Задовгий вміст | `inputValue()` має повну довжину (без обрізання) |
| Стерти після `stale`, потім вставити задовгий текст | «No QR code», а не «Outdated QR code» (AC-06c) |

## Definition of Done

- [ ] `e2e/live-preview.spec.ts` проходить у `pnpm test:e2e`; кожен AC з `acs` має щонайменше один `test(...)` з id AC у назві
- [ ] every Hard Rule inlined above still holds
- [ ] `pnpm typecheck`, `pnpm lint`, `pnpm format:check`, `pnpm test` clean (+ `pnpm test:e2e` for e2e/ui-wiring tasks)
