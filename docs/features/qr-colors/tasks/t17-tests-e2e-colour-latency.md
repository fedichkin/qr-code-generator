---
id: "T17"
title: "e2e: затримка оновлення прев'ю при виборі кольору й перетягуванні при 4× сповільненні CPU"
layer: "tests"
deps: ["T11"]
blocks: []
acs: ["AC-01", "AC-02"]
files_hint: ["e2e/colors-latency.spec.ts"]
owner: "Fedichkin Denis"
estimate: "M"
context_budget: "M"
status: "done"
step: "COMMIT"
---

<!-- To the executing agent: work from what is inlined here. If a slice is insufficient, ambiguous,
or contradicts the code in front of you, open the named file for the full text and follow that.
Do not invent the missing part. -->

# T17 — e2e: затримка оновлення прев'ю при виборі кольору й перетягуванні при 4× сповільненні CPU

## Place in the sequence

- **Blocked by:** T11 — кольори на сторінці · **Blocks:** — · **Wave:** 7.
- **Lane:** own lane. Назва файлу `*latency.spec.ts` автоматично кладе його в Playwright-проєкт `latency` (один воркер, без повторів, після паралельного набору).

## Why (user story)

> **As a** відвідувач
> **I want** обрати колір модулів зразком кольору або довільно, через системний вибір кольору чи hex-код
> **So that** код має мій колір, і я одразу бачу це в прев'ю
>
> — `spec.md §4, US-01, verbatim` · full text: [spec.md](../spec.md)

Задача вимірює «одразу» з AC-01 і «слідують за вибором» з AC-02.

## Inlined context

> | Час від вибору зразка чи застосування hex-коду до оновленого прев'ю, p95 | ≤ 100 мс для вмісту за крок до межі місткості QR-коду | e2e у Chromium зі сповільненням CPU в 4× (імітація телефона середнього класу), 20 виборів |
> | Перетягування в системному виборі кольору | при 30 подіях зміни кольору за секунду прев'ю показує найновіший колір не пізніше ніж за 100 мс після його події (p95); проміжні кольори, які вже замінив новіший, можна пропустити, але останній колір перетягування показано завжди; жодна довга задача головного потоку не перевищує 100 мс при 4× сповільненні CPU | e2e із синтетичними подіями зміни кольору (Playwright не керує нативним вибором кольору) + ручна перевірка в 5 браузерах |
>
> — `spec.md §6, рядки «Час…», «Перетягування», verbatim` · full text: [spec.md](../spec.md)

> Якщо e2e при 4× сповільненні CPU покаже довгу задачу понад 100 мс, фіча переходить на злиття подій через `requestAnimationFrame` (останній колір за кадр). Рішення локальне для однієї фічі й легко змінюється.
>
> — `sad.md §4, choice 4, abridged` · full text: [sad.md](../sad.md)

> Наявний патерн: `e2e/latency.spec.ts` — Event Timing API (`PerformanceEventTiming.duration` від `timeStamp` події до наступного кадру, найдовший запис на `interactionId`, відсутній запис = 16 мс, покриття ≥ 80 %), `Emulation.setCPUThrottlingRate` `rate: 4`, `MAX_CONTENT_BYTES` з `e2e/support/content.ts`; перший тест перевіряє `retries === 0`.
>
> — `e2e/latency.spec.ts:1-40, abridged`

**Fallback:** insufficient or contradicted by the code → read the named file in full
([spec.md](../spec.md) · [sad.md](../sad.md)) and follow it. Do not guess.

## Data delta

No DB changes.

## API contract

Internal — no API surface.

## Acceptance criteria

### AC-01 — happy path (фрагмент)

> **When** відвідувач обирає зразок кольору модулів, наприклад темно-коричневий
> **Then** модулі в прев'ю, разом із рамками й зіницями кутових очей, одразу стають цього кольору, а колір фону й поле тиші не змінюються.
>
> — `spec.md §5, AC-01, abridged` · full text: [spec.md](../spec.md)

### AC-02 — happy path (фрагмент)

> **Then** під час перетягування прев'ю й поле hex-коду слідують за вибором; введений код застосовується після завершення введення
>
> — `spec.md §5, AC-02, abridged` · full text: [spec.md](../spec.md)

## Checklist

- [ ] `e2e/colors-latency.spec.ts`: вміст за крок до межі місткості (`MAX_CONTENT_BYTES`), 4× CPU. 20 виборів зразків (клік, по черзі в обох групах) + hex «#7a1f2b» / Enter → p95 Event Timing ≤ 100 мс, з покриттям ≥ 80 % як у `latency.spec.ts`.
- [ ] Перетягування: у сторінці (`page.evaluate`) 60 синтетичних `input`-подій на виборі кольору модулів з інтервалом ~33 мс (30/с), кожна з новим кольором; `MutationObserver` на SVG прев'ю фіксує час появи кожного `fill`; p95 (поява − час події) ≤ 100 мс для показаних кольорів; останній колір показано; `PerformanceObserver('longtask')` — жодна задача > 100 мс.
- [ ] Тест `retries === 0`, як у наявних latency-файлах.

## Edge cases

| Case | Behaviour |
|---|---|
| довга задача > 100 мс при перетягуванні | тест червоний; виправлення — злиття подій через `requestAnimationFrame` у `src/features/colors` (sad §4 choice 4) окремою задачею-фіксом, не послаблення бюджету |
| проміжний колір пропущено | дозволено; перевіряється лише найновіший і останній |

## Definition of Done

- [ ] `pnpm test:e2e --project=latency e2e/colors-latency.spec.ts` зелений: p95 ≤ 100 мс для зразків і hex-коду, p95 ≤ 100 мс для найновішого кольору перетягування, останній колір показано, 0 довгих задач > 100 мс
- [ ] lint + vet clean (`pnpm lint`, `pnpm typecheck`)
