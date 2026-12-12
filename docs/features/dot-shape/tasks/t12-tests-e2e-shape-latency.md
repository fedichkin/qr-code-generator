---
id: "T12"
title: "e2e latency: ≤ 100 мс p95 від вибору форми до прев'ю на 504 байтах і цілі кроків 2 і 4 з формою «Circle» при 4× CPU"
layer: "tests"
deps: ["T3", "T6"]
blocks: []
acs: ["AC-01"]
files_hint: ["e2e/dot-shape-latency.spec.ts", "e2e/latency.spec.ts", "e2e/colors-latency.spec.ts"]
owner: "Fedichkin Denis"
estimate: "S"
context_budget: "S"
status: "done"
step: "COMMIT"
---

<!-- To the executing agent: work from what is inlined here. If a slice is insufficient, ambiguous,
or contradicts the code in front of you, open the named file for the full text and follow that.
Do not invent the missing part. -->

# T12 — e2e latency для форм крапок

## Place in the sequence

- **Blocked by:** T3 — згладжування (найважча розмітка), T6 — підключення в `App` · **Blocks:** — · **Wave:** 5.
- **Lane:** own lane (наявні latency-spec змінює лише ця задача).

## Why (user story)

> **As a** відвідувач
> **I want** обрати форму крапок: квадрат, заокруглений квадрат або коло
> **So that** код має потрібний мені вигляд, і я одразу бачу це в прев'ю
>
> — `spec.md §4, US-01, verbatim` · full text: [spec.md](../spec.md)

Задача вимірює «одразу» з AC-01 і доводить, що важча розмітка не ламає обіцянку «наживо».

## Inlined context

> | Час від вибору форми крапок до оновленого прев'ю, p95 | ≤ 100 мс для найдовшого вмісту, що вміщується в QR-код (504 байти) | e2e у Chromium зі сповільненням CPU в 4× (імітація телефона середнього класу), 20 виборів |
> | «Наживо» з неквадратною формою | цілі кроку 2 (набір тексту) і кроку 4 (≤ 100 мс від вибору кольору до прев'ю, p95; перетягування в системному виборі кольору) тримаються з формою «коло» на найдовшому вмісті; жодна довга задача головного потоку не перевищує 100 мс при 4× сповільненні CPU | наявні latency-e2e кроків 2 і 4, параметризовані формою крапок |
>
> — `spec.md §6, verbatim` · full text: [spec.md](../spec.md)

> | R3. Замір вартості розмітки (…) не растеризацію кадру; на слабкому телефоні заокруглений квадрат може вийти за 100 мс | Low | Latency-e2e при 4× сповільненні CPU (QG-2); при перевищенні — компактний запис заокругленого квадрата через обведення з `stroke-linejoin="round"` (ADR-0003) |
>
> — `sad.md §11, R3, abridged` · full text: [sad.md](../sad.md)

> Наявне: `e2e/latency.spec.ts` і `e2e/colors-latency.spec.ts` — serial, без ретраїв («a retry would hide a budget overrun»), 4× CPU через CDP, p95 від події до кадру.
>
> — `e2e/latency.spec.ts:31-35`, `e2e/colors-latency.spec.ts:40-45`, abridged

**Fallback:** insufficient or contradicted by the code → read the named file in full
([spec.md](../spec.md) · [sad.md](../sad.md)) and follow it. Do not guess.

## Data delta

No DB changes.

## API contract

Internal — no API surface.

## Acceptance criteria

### AC-01 — happy path

> **Given** прев'ю показує актуальний код квадратними крапками в будь-яких кольорах
> **When** відвідувач обирає форму крапок «коло» або «заокруглений квадрат»
> **Then** кожен темний модуль поза трьома кутовими очима одразу малюється обраною фігурою на всю клітинку модуля (…)
>
> — `spec.md §5, AC-01, abridged (лише «одразу»; повний текст — T8)` · full text: [spec.md](../spec.md)

## Checklist

- [ ] 20 виборів форм (по колу всіх `DOT_SHAPES`) на 504 байтах, 4× CPU: p95 ≤ 100 мс від кліку до кадру з новою розміткою — `e2e/dot-shape-latency.spec.ts`
- [ ] Параметризувати наявні тести набору тексту й кольорів формою `square` / `circle` — `e2e/latency.spec.ts`, `e2e/colors-latency.spec.ts`
- [ ] PerformanceObserver `longtask`: жодної > 100 мс під час серії виборів

## Edge cases

| Case | Behaviour |
|---|---|
| «Rounded» перевищує бюджет | тест червоний; не послаблювати, а підняти R3 (компактний запис — окреме рішення) |

## Definition of Done

- [ ] latency-spec зелені без ретраїв проти production-збірки
- [ ] `pnpm typecheck`, `pnpm lint`, `pnpm format:check` clean
