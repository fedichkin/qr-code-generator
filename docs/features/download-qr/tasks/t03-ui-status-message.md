---
id: T3
title: "Додати чисту функцію `statusMessage` з пріоритетом рядка під кнопками"
layer: "ui"
deps: []
blocks: ["T5"]
acs: ["AC-04", "AC-09"]
files_hint: ["src/features/download-qr/statusMessage.ts", "src/features/download-qr/statusMessage.test.ts"]
owner: "Fedichkin Denis"
estimate: "S"
context_budget: "M"
status: "done"
step: "COMMIT"
---

# T3 — Додати чисту функцію `statusMessage` з пріоритетом рядка під кнопками

## Place in the sequence

- **Blocked by:** — · **Blocks:** T5 — Збудувати `DownloadActions`: кнопки, `aria-disabled`, рядок стану й завантаження SVG · **Wave:** 1 — чиста функція без DOM, паралельно з T1, T2, T4.
- **Lane:** own lane (у `src/features/download-qr/` торкається лише `statusMessage.*`; `index.ts` створює T5).

## Why (user story)

> **As a** відвідувач
> **I want** щоб завантаження було недоступне, поки в прев'ю демо-код, застарілий код чи «немає коду», і щоб сторінка пояснювала чому
> **So that** я ніколи не збережу код, який не кодує мій текст
>
> — `spec.md §4, US-03, verbatim` · full text: [spec.md](../spec.md)

Задача визначає, яке одне повідомлення показує рядок під кнопками: причину недоступності, пояснення про невдалий PNG чи підтвердження — з точними англійськими текстами.

## Inlined context

> **Пріоритет рядка (одне повідомлення за раз, чиста функція `statusMessage`, AC-09):**
>
> 1. Прев'ю не `current` → причина недоступності (за `kind`: `demo` → «Type some text first…»,
>    `stale` / `none` → «Shorten the text…»).
> 2. Інакше останній результат `png-failed` / `png-timeout` → пояснення про невдалий PNG.
> 3. Інакше останній результат `svg-sent` / `png-sent` → підтвердження.
> 4. Інакше → порожньо.
>
> — `screens.md §SCR-01, Пріоритет рядка, abridged` · full text: [screens.md](../screens.md)

> | Element | Text | Where it appears |
> |---|---|---|
> | Причина: демо-код | «Type some text first to download your code.» | рядок, `default`, `empty` (і `loading · preparing`, якщо прев'ю стало `demo`) |
> | Причина: застарілий код / «немає коду» | «Shorten the text to download your code.» | рядок, `validation · too-long` (і `loading · preparing`, якщо прев'ю стало `stale` / `none`) |
> | Пояснення про невдалий PNG | «Couldn't create the PNG. Try again or download the SVG.» | рядок + live-регіон, `error · png-failed` |
> | Підтвердження SVG | «SVG download started.» | рядок + live-регіон, `success` |
> | Підтвердження PNG | «PNG download started.» | рядок + live-регіон, `success` |
>
> Жоден текст не містить вмісту поля (spec §6.1).
>
> — `screens.md §SCR-01, Мікротекст, abridged` · full text: [screens.md](../screens.md)

> - рядок стану: причина — текст `--color-text-muted`, без фону (це не помилка); пояснення про невдалий PNG — фон `--color-error-bg`, текст `--color-error-text` (канон §Errors); підтвердження — текст `--color-text`, без фону.
>
> — `screens.md §SCR-01, Вигляд, abridged` · full text: [screens.md](../screens.md)

> Стан прев'ю — значення `PreviewState.kind` (`demo` | `current` | `stale` | `none`, ADR-0005 кроку 2); стан дій — локальний у фічі (`idle` | `preparing`) разом з останнім результатом (`svg-sent` | `png-sent` | `png-failed` | немає).
>
> — `screens.md §SCR-01, опис екрана, abridged` · full text: [screens.md](../screens.md)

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

### AC-09 — edge case

> **Given** у рядку під кнопками можуть з'явитися причина недоступності (AC-04), пояснення про невдалий PNG (AC-03) і підтвердження (AC-07)
> **When** кілька з них стають доречними одночасно, наприклад відвідувач робить текст задовгим, поки готується PNG (AC-05)
> **Then** рядок показує одне повідомлення з пріоритетом «причина недоступності > пояснення про невдалий PNG > підтвердження»: поточний стан прев'ю важливіший за результат попередньої дії. Пояснення й підтвердження лишаються, доки відвідувач не змінить вміст чи налаштування стилю або знову не натисне дію; самі за часом вони не зникають. Зчитувач усе одно один раз озвучує результат дії (AC-08), навіть якщо рядок одразу показує причину недоступності
>
> — `spec.md §5, AC-09, verbatim` · full text: [spec.md](../spec.md)

## Checklist

- [ ] `src/features/download-qr/statusMessage.ts`: тип `DownloadResult = 'svg-sent' | 'png-sent' | 'png-failed' | 'png-timeout'`; тип `StatusMessage = { tone: 'reason' | 'error' | 'confirmation'; text: string }`; `statusMessage(kind: PreviewState['kind'], result: DownloadResult | null): StatusMessage | null` за пріоритетом 1–4; тексти — константи з таблиці мікротексту дослівно.
- [ ] Окремо експортувати `announcement(result: DownloadResult): string` — текст для live-регіону (той самий, що в рядку для `success` / `error`), бо озвучення не залежить від стану прев'ю (AC-09).
- [ ] `src/features/download-qr/statusMessage.test.ts` — таблична перевірка всіх комбінацій.

## Edge cases

| Case | Behaviour |
|---|---|
| `demo` + будь-який результат | `{ tone: 'reason', text: 'Type some text first to download your code.' }` |
| `stale` або `none` + будь-який результат | `{ tone: 'reason', text: 'Shorten the text to download your code.' }` |
| `current` + `png-failed` або `png-timeout` | `{ tone: 'error', text: "Couldn't create the PNG. Try again or download the SVG." }` — обидва коди дають той самий текст |
| `current` + `svg-sent` / `png-sent` | `confirmation`, «SVG download started.» / «PNG download started.» |
| `current` + `null` | `null` (рядок порожній, висота зарезервована компонентом) |
| `announcement(result)` при `stale` | все одно повертає текст результату — озвучення не пригнічується причиною |

## Definition of Done

- [ ] `src/features/download-qr/statusMessage.test.ts` проходить: 4 `kind` × 5 значень результату (включно з `null`) дають очікуване повідомлення; тексти збігаються з мікротекстом дослівно; жоден текст не залежить від вмісту
- [ ] файл не імпортує React (чиста функція), лише тип `PreviewState` з `@/core/preview`
- [ ] lint + vet clean (`pnpm lint`, `pnpm typecheck`)
