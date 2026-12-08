---
id: "T12"
title: "e2e-харнес: розпізнавати модулі за відомими кольорами замість порогу яскравості"
layer: "tests"
deps: []
blocks: ["T13"]
acs: ["AC-08"]
files_hint: ["e2e/support/download.ts", "e2e/download.spec.ts"]
owner: "Fedichkin Denis"
estimate: "S"
context_budget: "S"
status: "done"
step: "COMMIT"
---

<!-- To the executing agent: work from what is inlined here. If a slice is insufficient, ambiguous,
or contradicts the code in front of you, open the named file for the full text and follow that.
Do not invent the missing part. -->

# T12 — e2e-харнес: розпізнавати модулі за відомими кольорами замість порогу яскравості

## Place in the sequence

- **Blocked by:** — · **Blocks:** T13 — e2e: точні кольори у файлах · **Wave:** 1 — змінює лише тестовий харнес, на чорному й білому поводиться як раніше.
- **Lane:** own lane.

## Why (user story)

> **As a** відвідувач
> **I want** щоб обидва завантажені файли несли рівно обрані кольори
> **So that** файл збігається з тим, що я бачу в прев'ю
>
> — `spec.md §4, US-06, verbatim` · full text: [spec.md](../spec.md)

Задача готує харнес, що вміє порівнювати файл із прев'ю для інверсії й пастелі.

## Inlined context

> | Відповідність файлу прев'ю для нестандартних пар | 0 розбіжних модулів між файлом і прев'ю для трьох пар: стандартна, пастельна (світле на світлому), інверсія | e2e; модулі розпізнаються за відомими застосованими кольорами, а не за порогом яскравості «темніше за 128» (за ним наявний тестовий харнес хибно впав би на інверсії) |
>
> — `spec.md §6, «Відповідність файлу прев'ю», verbatim` · full text: [spec.md](../spec.md)

> | R6. Brownfield: `moduleMatrix` в `e2e/support/download.ts` визначає темний модуль порогом яскравості < 128 і хибно впаде на інверсії (spec §6) | Low | Задачі цього кроку переводять класифікатор на відомі застосовані кольори; наявні e2e кроку 3 переходять на нього |
>
> — `sad.md §11, R6, verbatim` · full text: [sad.md](../sad.md)

> Наявне: `moduleMatrix(bytes, modules): boolean[][]` бере піксель у центрі кожного модуля і повертає `luminance < 128`; викликається в `e2e/download.spec.ts:86` (`expect(moduleMatrix(bytes, preview.modules)).toEqual(preview.matrix)`). `pixelColours(bytes)` повертає множину `#rrggbbaa`.
>
> — `e2e/support/download.ts:66-92`, `e2e/download.spec.ts:85-86, abridged`

**Fallback:** insufficient or contradicted by the code → read the named file in full
([spec.md](../spec.md) · [sad.md](../sad.md)) and follow it. Do not guess.

## Data delta

No DB changes.

## API contract

Internal — no API surface.

## Acceptance criteria

### AC-08 — cross-context (фрагмент)

> SVG-файл містить саме ці два значення кольору, кожен піксель PNG-файлу, як він збережений у файлі (sRGB, без вбудованого колірного профілю), точно дорівнює одному з двох кольорів, а поле тиші в обох файлах має колір фону.
>
> — `spec.md §5, AC-08, abridged` · full text: [spec.md](../spec.md)

## Checklist

- [ ] `e2e/support/download.ts`: `moduleMatrix(bytes, modules, colours = { module: '#000000', background: '#ffffff' })` — піксель у центрі модуля класифікується як модуль, якщо він ближчий (евклідова відстань RGB) до `colours.module`, ніж до `colours.background`; порогу 128 більше немає. Коментар з посиланням на spec §6 / sad R6.
- [ ] `e2e/download.spec.ts`: виклики працюють без змін (значення за замовчуванням) — переконатися прогоном.

## Edge cases

| Case | Behaviour |
|---|---|
| інверсія (модулі `#ffffff`, фон `#000000`) | світлі пікселі — модулі |
| пастель (модулі світліші за 128) | модулі розпізнано за кольором, а не яскравістю |
| растеризація SVG через скриншот з легким згладжуванням у центрі модуля | найближчий із двох кольорів |

## Definition of Done

- [ ] `pnpm test:e2e e2e/download.spec.ts` зелений з новим класифікатором
- [ ] lint + vet clean (`pnpm lint`, `pnpm typecheck`)
