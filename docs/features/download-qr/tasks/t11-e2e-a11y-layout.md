---
id: T11
title: "e2e: axe у чотирьох станах і під час підготовки PNG, CLS = 0 при зміні стану дій"
layer: "tests"
deps: ["T7"]
blocks: []
acs: ["AC-04", "AC-08"]
files_hint: ["e2e/download-a11y.spec.ts"]
owner: "Fedichkin Denis"
estimate: "S"
context_budget: "S"
status: "done"
step: "COMMIT"
---

# T11 — e2e: axe у чотирьох станах і під час підготовки PNG, CLS = 0 при зміні стану дій

## Place in the sequence

- **Blocked by:** T7 — Підключити `DownloadActions` в `App` · **Blocks:** — · **Wave:** 5, паралельно з T8 і T13.
- **Lane:** own lane — новий файл; page-wide перевірку AC-08 кроку 2 в `e2e/a11y-layout.spec.ts` уже переписав T7.

## Why (user story)

> **As a** відвідувач
> **I want** щоб завантаження було недоступне, поки в прев'ю демо-код, застарілий код чи «немає коду», і щоб сторінка пояснювала чому
> **So that** я ніколи не збережу код, який не кодує мій текст
>
> — `spec.md §4, US-03, verbatim` · full text: [spec.md](../spec.md)

Задача доводить, що недоступні дії лишаються доступними для допоміжних технологій і що зміна їхнього стану не зсуває сторінку.

## Inlined context

> | Доступність | 0 порушень рівня serious/critical | автоматична a11y-перевірка (axe) в e2e на чотирьох станах прев'ю з кнопками завантаження та під час підготовки PNG |
> | Стабільність розкладки | зсув розкладки (CLS) = 0 при зміні доступності кнопок і появі пояснень чи підтверджень біля них | e2e-сценарій |
>
> — `spec.md §6, NFR rows, verbatim` · full text: [spec.md](../spec.md)

> - Стабільність (CLS = 0, spec §6): кнопки завжди на своїх місцях і одного розміру в усіх станах, рядок має зарезервовану висоту; зміна стану змінює лише кольори й текст.
> - Недоступна кнопка (`aria-disabled="true"`): фон `--color-surface-muted`, текст `--color-text-muted` (≥ 4.5:1 на цьому фоні) …
>
> — `screens.md §SCR-01, Розкладка + Вигляд, abridged` · full text: [screens.md](../screens.md)

Наявний прецедент: `e2e/a11y-layout.spec.ts` — `AxeBuilder`, функція `reach(page, state)` для чотирьох станів і спостерігач `layout-shift` (рядок ~42). Повторно використати підхід, не змінюючи той файл.

**Fallback:** insufficient or contradicted by the code → read the named file in full
([spec.md](../spec.md) · [sad.md](../sad.md) · [screens.md](../screens.md)) and follow it. Do not guess.

## Data delta

No DB changes.

## API contract

Internal — no API surface.

## Acceptance criteria

### AC-04 — cross-context

> **Given** прев'ю показує демо-код, застарілий код або стан «немає коду» (стани кроку 2)
> **When** відвідувач шукає, як завантажити код
> **Then** обидві дії видимі на своїх місцях, але недоступні, а поруч пояснено причину: «спершу введіть текст» для демо-коду та «скоротіть текст» для застарілого коду й для стану «немає коду» (в обох текст задовгий). Тексти в лапках тут і в AC-08, AC-09 передають зміст; точні англійські тексти інтерфейсу визначає §8 (питання про дизайн-канон). Щойно прев'ю знову показує актуальний код, дії стають доступні, а розкладка сторінки не зсувається
>
> — `spec.md §5, AC-04, verbatim` · full text: [spec.md](../spec.md)

### AC-08 — happy path

> **Given** відвідувач користується лише клавіатурою або зчитувачем екрана
> **When** він клавішею Tab доходить до дій і запускає «завантажити PNG»
> **Then** фокус лишається на кнопці під час підготовки й після неї. Поки PNG готується, натискання на будь-яку з двох дій нічого не запускають і не створюють другого файлу; поза підготовкою кожне натискання «завантажити SVG» дає файл. Зчитувач ввічливо озвучує результат один раз — для SVG так само, як для PNG («PNG передано на збереження», «SVG передано на збереження» або причину помилки). У недоступному стані дії лишаються в порядку Tab; натискання недоступної дії мишею, Enter чи пробілом нічого не робить і нічого не озвучує, а причину недоступності зчитувач читає разом із назвою кнопки, щойно на неї потрапляє фокус
>
> — `spec.md §5, AC-08, verbatim` · full text: [spec.md](../spec.md)

## Checklist

- [ ] `e2e/download-a11y.spec.ts`:
  - axe (serious/critical = 0) у `demo`, `current`, `stale`, `none` з кнопками та в `preparing` (повільний `toBlob` через `addInitScript`), а також у `success` і `error · png-failed`;
  - AC-04: у `demo` / `stale` / `none` обидві кнопки `toBeVisible()`, `aria-disabled="true"`, `toHaveAccessibleDescription` = точний текст причини;
  - CLS = 0: `PerformanceObserver('layout-shift')` під час переходів `demo → current → stale → current`, `current → preparing → success`, `→ error · png-failed`; `boundingBox()` обох кнопок однаковий у кожному стані;
  - ширини 375 px і 1280 px.

## Edge cases

| Case | Behaviour |
|---|---|
| рядок переходить з порожнього на двохрядкову причину на 375 px | висота блоку не змінюється (зарезервовано 2 рядки) |
| кнопка змінює вигляд доступна ↔ недоступна | розмір той самий (рамка 1px в обох станах) |
| `preparing` без спінера | axe без порушень; кнопки `aria-disabled` |

## Definition of Done

- [ ] `pnpm test:e2e e2e/download-a11y.spec.ts` зелений: `axe: 0 serious/critical in <state>` для 7 станів, `AC-04: actions stay visible, aria-disabled and described in <state>`, `CLS = 0 while the actions change state` на двох ширинах
- [ ] lint + vet clean (`pnpm lint`, `pnpm typecheck`)
