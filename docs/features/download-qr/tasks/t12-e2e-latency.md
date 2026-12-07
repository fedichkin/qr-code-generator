---
id: T12
title: "e2e: p95 часу до передачі файлу — PNG ≤ 1 с, SVG ≤ 200 мс при 4× CPU"
layer: "tests"
deps: ["T8"]
blocks: []
acs: ["AC-01", "AC-02"]
files_hint: ["e2e/download-latency.spec.ts"]
owner: "Fedichkin Denis"
estimate: "S"
context_budget: "S"
status: "done"
step: "COMMIT"
---

# T12 — e2e: p95 часу до передачі файлу — PNG ≤ 1 с, SVG ≤ 200 мс при 4× CPU

## Place in the sequence

- **Blocked by:** T8 — e2e: файли SVG і PNG (хелпер `e2e/support/download.ts`) · **Blocks:** — · **Wave:** 6, паралельно з T9 і T10.
- **Lane:** own lane. Ім'я файлу `download-latency.spec.ts` підпадає під `testMatch: /latency\.spec\.ts/` у `playwright.config.ts`, тож тест іде в проєкті `latency` (один воркер, після паралельного набору, `retries: 0`) — конфіг не змінюється.

## Why (user story)

> **As a** відвідувач
> **I want** одним натисканням завантажити актуальний код як чіткий PNG великого розміру
> **So that** я вставляю його в документ, слайд чи повідомлення, де SVG не підтримується
>
> — `spec.md §4, US-02, verbatim` · full text: [spec.md](../spec.md)

Задача вимірює, що «одне натискання» справді швидке на телефоні середнього класу, для найважчого вмісту.

## Inlined context

> | Час від натискання «завантажити PNG» до передачі файлу на збереження, p95 | ≤ 1 с для вмісту за крок до межі місткості QR-коду | e2e у Chromium зі сповільненням CPU в 4× (імітація телефона середнього класу), 20 натискань |
> | Час від натискання «завантажити SVG» до передачі файлу на збереження, p95 | ≤ 200 мс для того самого вмісту | той самий e2e-сценарій |
>
> — `spec.md §6, NFR rows, verbatim` · full text: [spec.md](../spec.md)

> **Chosen:** варіант 1 — дефолт власника зі spec §8. Він виконує AC-02 з найменшою ціною для телефона (~1,2 млн пікселів): найкращий запас до межі 1 с і найменший ризик збою пам'яті.
>
> — `adr/0003-size-exports-to-smallest-integer-scale-side-of-at-least-1024-px.md §Decision outcome, ADR-0003, verbatim` · full text: [ADR-0003](../adr/0003-size-exports-to-smallest-integer-scale-side-of-at-least-1024-px.md)

Перевищення бюджету — сигнал переглянути рішення (поріг 1024 px у ADR-0003 чи растеризацію), а не послабити тест.

Наявний прецедент: `e2e/latency.spec.ts` — `Emulation.setCPUThrottlingRate { rate: 4 }` через CDP, тест «latency budgets get no retries».

**Fallback:** insufficient or contradicted by the code → read the named file in full
([spec.md](../spec.md) · [sad.md](../sad.md)) and follow it. Do not guess.

## Data delta

No DB changes.

## API contract

Internal — no API surface.

## Acceptance criteria

### AC-01 — happy path

> **Given** прев'ю показує актуальний код для «https://example.com»
> **When** відвідувач натискає «завантажити SVG»
> **Then** браузер зберігає файл із запропонованим ім'ям «qr-code.svg» (суфікс, який браузер сам додає до повторного файлу, як-от «qr-code (1).svg», допустимий) — точну копію коду в прев'ю: той самий код, поле тиші, фон і кольори. Файл відкривається окремо в переглядачі зображень у визначеному розмірі, а не крихітним чи розтягнутим, а скан його з екрана повертає «https://example.com»
>
> — `spec.md §5, AC-01, verbatim` · full text: [spec.md](../spec.md)

### AC-02 — happy path

> **Given** прев'ю показує актуальний код
> **When** відвідувач натискає «завантажити PNG»
> **Then** браузер зберігає «qr-code.png» — квадрат зі стороною щонайменше 1024 пікселі, де кожен модуль займає однакову цілу кількість пікселів, а коли всі форми (крапки, рамки й зіниці кутових очей) квадратні, межі чіткі, без розмитих проміжних відтінків (кроки 5 і 6 переглядають це правило для інших форм). Зображення збігається з прев'ю: той самий код, поле тиші, фон і кольори
>
> — `spec.md §5, AC-02, verbatim` · full text: [spec.md](../spec.md)

## Checklist

- [ ] `e2e/download-latency.spec.ts`: вміст 503 байти (за крок до межі `MAX_CONTENT_BYTES`); CPU 4×; 20 натискань «Download PNG» і 20 — «Download SVG»; час = від `performance.now()` перед кліком (у сторінці) до моменту виклику `HTMLAnchorElement.prototype.click` на посиланні з `download` (обгортка через `addInitScript`, записує мітку часу); p95 ≤ 1000 мс (PNG) і ≤ 200 мс (SVG).
- [ ] перевірка `test.info().project.retries === 0`, як у `e2e/latency.spec.ts`.

## Edge cases

| Case | Behaviour |
|---|---|
| перше натискання (холодний старт декодера зображень) | входить у вибірку — p95 його не ховає, але й не виключає |
| PNG перевищив бюджет | тест червоний; ескалація — перегляд ADR-0003, а не зміна бюджету |

## Definition of Done

- [ ] `pnpm test:e2e --project=latency` зелений: `PNG hand-off p95 ≤ 1 s at 4× CPU` і `SVG hand-off p95 ≤ 200 ms at 4× CPU`
- [ ] lint + vet clean (`pnpm lint`, `pnpm typecheck`)
