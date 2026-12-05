---
id: T9
title: "Виміряти в e2e затримку введення p95 ≤ 100 мс при 4× сповільненні CPU і вставку 1 МБ ≤ 1 с"
layer: "tests"
deps: ["T7"]
blocks: []
acs: ["AC-07"]
files_hint: ["e2e/latency.spec.ts"]
owner: "Fedichkin Denis"
estimate: "M"
context_budget: "M"   # measured: 41 inlined lines
status: "done"
step: "COMMIT"
---

# T9 — Виміряти в e2e затримку введення p95 ≤ 100 мс при 4× сповільненні CPU і вставку 1 МБ ≤ 1 с

## Place in the sequence

- **Blocked by:** T7 — Зібрати сторінку в `App`: `useReducer(editorReducer)`, демо-код, скидання на `pageshow`, розкладка · **Blocks:** — · **Wave:** 5 — перевіряє зібрану сторінку на `vite preview`. Запускати першою з e2e-задач хвилі 5: R2 вимагає виміряти затримку якомога раніше.
- **Lane:** own lane.

## Why (user story)

> **As a** відвідувач
> **I want** щоб прев'ю перемальовувалося при кожній зміні вмісту
> **So that** я одразу бачу QR-код без кнопки «згенерувати»
>
> — `spec.md §4, US-01, verbatim` · full text: [spec.md](../spec.md)

Задача доводить, що синхронне обчислення (ADR-0003) тримає «без помітної затримки» на телефоні середнього класу, і першою сигналізує, якщо ні (R2).

## Inlined context

> | Затримка від події введення до наступного відмальованого кадру з новим станом прев'ю, p95 | ≤ 100 мс для кожного з трьох розмірів вмісту окремо: ≈ 20 символів, ≈ 500 символів, вміст за крок до межі місткості QR-коду | e2e-вимір у Chromium зі сповільненням CPU в 4× (імітація телефона середнього класу), 50 натискань на кожен розмір |
>
> — `spec.md §6, NFR «Затримка», verbatim` · full text: [spec.md](../spec.md)

> Вставка дуже великого тексту (≥ 1 МБ): сторінка лишається чутливою. Пояснення «задовгий» з'являється не пізніше ніж за 1 с, текст у полі не обрізається, вкладка не зависає.
>
> — `spec.md §6.1, Abuse cases, вставка ≥ 1 МБ, verbatim` · full text: [spec.md](../spec.md)

> **Тригер перегляду:** якщо e2e-вимір зі spec §6 покаже p95 > 100 мс для вмісту за крок до межі, рішення переглядається на користь варіанта 2 з окремим ADR, що замінить це.
>
> — `adr/0003-compute-preview-synchronously-in-render.md §Decision outcome, ADR-0003, verbatim` · full text: [0003-compute-preview-synchronously-in-render.md](../adr/0003-compute-preview-synchronously-in-render.md)

> | R2. Синхронне кодування версії 40 перевищить 100 мс p95 при 4× сповільненні CPU | Medium | e2e-вимір затримки в першій UI-задачі, а не наприкінці; тригер перегляду ADR-0003 на користь `useDeferredValue` | Fedichkin Denis |
>
> — `sad.md §11, R2, verbatim` · full text: [sad.md](../sad.md)

Межа місткості — 2331 байт UTF-8 (`MAX_CONTENT_BYTES`, ADR-0002), тож «за крок до межі» = вміст, що після 50 натискань сягає 2331 байт.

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

### AC-07 — domain invariant

> **Given** будь-який стан сторінки
> **When** вміст у полі змінюється
> **Then** прев'ю ніколи не показує неприглушений код без позначки, який кодує щось інше, ніж зараз у полі (інваріант «актуальний код відповідає полю»). Інваріант діє на кожному кадрі: стан прев'ю змінюється в тому ж кадрі, що й поле, без відкладеного оновлення. Якщо новий код ще рахується (наприклад, після вставки дуже великого тексту), попередній код на цей час уже приглушений і позначений. Бюджети з §6 і §6.1 (100 мс, 1 с) стосуються появи нового коду чи пояснення, а не вікна, у якому старий код можна показувати як актуальний.
>
> — `spec.md §5, AC-07, verbatim` · full text: [spec.md](../spec.md)

## Checklist

- [ ] Сповільнення CPU 4× через CDP-сесію Chromium (`Emulation.setCPUThrottlingRate`, `rate: 4`) — `e2e/latency.spec.ts`
- [ ] Вимір «подія введення → наступний відмальований кадр»: у сторінці через Event Timing API (`PerformanceObserver`, `type: 'event'`) або `input`-мітка + `requestAnimationFrame`; обраний метод описати в коментарі тесту — `e2e/latency.spec.ts`
- [ ] Три сценарії по 50 натискань: заповнити поле до (розмір − 50) символів, ввести 50 символів, порахувати p95 окремо для ≈ 20, ≈ 500 і 2331 байт — `e2e/latency.spec.ts`
- [ ] Сценарій вставки ≥ 1 МБ: пояснення видно ≤ 1 с від вставки, довжина `inputValue()` дорівнює довжині вставленого — `e2e/latency.spec.ts`

## Edge cases

| Case | Behaviour |
|---|---|
| p95 > 100 мс на будь-якому розмірі | тест червоний; **не** послаблювати поріг і **не** переходити на `useDeferredValue` самостійно — зупинитись і ескалювати як тригер перегляду ADR-0003 |
| Сценарій «≈ 20 символів» коротший за 50 натискань | вимірювати 50 натискань як цикл «ввести символ / стерти символ» з базою ≈ 20 символів (spec §6 вимагає 50 натискань на розмір) |
| Вставка 1 МБ | пояснення ≤ 1 с; поле містить увесь текст; сторінка відповідає на наступне натискання |

## Definition of Done

- [ ] `e2e/latency.spec.ts` проходить у `pnpm test:e2e`: p95 ≤ 100 мс окремо для трьох розмірів при 4× CPU, вставка 1 МБ → пояснення ≤ 1 с без обрізання
- [ ] Виміряні p95 виводяться в лог тесту (для `ship` і перегляду ADR-0003)
- [ ] every Hard Rule inlined above still holds
- [ ] `pnpm typecheck`, `pnpm lint`, `pnpm format:check`, `pnpm test` clean (+ `pnpm test:e2e` for e2e/ui-wiring tasks)
