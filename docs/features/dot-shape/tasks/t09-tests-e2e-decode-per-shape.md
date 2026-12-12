---
id: "T9"
title: "e2e-декодер, параметризований формою: найдовший вміст із прев'ю телефона при DPR 2 і 3 та з обох файлів"
layer: "tests"
deps: ["T3", "T6"]
blocks: []
acs: ["AC-05"]
files_hint: ["e2e/dot-shape-decode.spec.ts"]
owner: "Fedichkin Denis"
estimate: "S"
context_budget: "S"
status: "done"
step: "COMMIT"
---

<!-- To the executing agent: work from what is inlined here. If a slice is insufficient, ambiguous,
or contradicts the code in front of you, open the named file for the full text and follow that.
Do not invent the missing part. -->

# T9 — e2e-декодер, параметризований формою

## Place in the sequence

- **Blocked by:** T3 — згладжування, T6 — підключення в `App` · **Blocks:** — · **Wave:** 5.
- **Lane:** own lane.

## Why (user story)

> **As a** відвідувач
> **I want** щоб код із будь-якою запропонованою формою крапок сканувався камерою телефона, а кутові очі лишалися впізнаваними
> **So that** мій стилізований код працює без власних перевірок
>
> — `spec.md §4, US-03, verbatim` · full text: [spec.md](../spec.md)

Задача — автоматичний тест AC-05 у CI; ручні сканування камерами лишаються умовою ship.

## Inlined context

> | Декодування в CI | кожна форма набору × найдовший вміст декодується з прев'ю розміру телефона при щільності пікселів 2 і 3, а також з обох завантажених файлів | e2e-декодер, параметризований формою крапок |
>
> — `spec.md §6, «Декодування в CI», verbatim` · full text: [spec.md](../spec.md)

> Автоматичним тестом AC-05 є e2e-декодер із §6 «Декодування в CI» (…); він замінює камеру лише в CI і не скасовує ручних сканувань як умови ship.
>
> — `spec.md §7, «Покриття AC автотестами», abridged` · full text: [spec.md](../spec.md)

> Наявне: `e2e/decode.spec.ts` — `MAX_LENGTH = 'ж'.repeat(MAX_CONTENT_BYTES / 2)`, `decodePreview` з `e2e/support/decode.ts`, знімки на 14rem-квадраті телефона при DPR 2 і 3; `decodePng` / `rasterizeSvg` у `e2e/support/download.ts`.
>
> — `e2e/decode.spec.ts:1-30`, abridged

**Fallback:** insufficient or contradicted by the code → read the named file in full
([spec.md](../spec.md) · [sad.md](../sad.md)) and follow it. Do not guess.

## Data delta

No DB changes.

## API contract

Internal — no API surface.

## Acceptance criteria

### AC-05 — happy path

> **Given** відвідувач увів найдовший вміст, що вміщується в QR-код (504 байти), і обрав форму «заокруглений квадрат» або «коло» з кольорами за замовчуванням (чорне на білому)
> **When** він наводить камеру iOS чи Android на прев'ю на телефоні або на завантажений PNG-файл, відкритий на екрані комп'ютера
> **Then** камера розпізнає вміст символ у символ. (…)
>
> — `spec.md §5, AC-05, abridged (лише критерій розпізнавання; повний текст про прибирання форм — T1)` · full text: [spec.md](../spec.md)

## Checklist

- [ ] Для кожної форми `DOT_SHAPES` × найдовший вміст (504 байти): `decodePreview` з прев'ю телефона при DPR 2 і 3 = вміст символ у символ (і байти) — `e2e/dot-shape-decode.spec.ts`
- [ ] Те саме для завантаженого PNG (`decodePng`) і SVG (`rasterizeSvg` → `decodePng`)

## Edge cases

| Case | Behaviour |
|---|---|
| Форма не декодується в CI | червоний тест — сигнал підкрутити геометрію (spec AC-05), а не послабити тест |

## Definition of Done

- [ ] `e2e/dot-shape-decode.spec.ts` зелений проти production-збірки
- [ ] `pnpm typecheck`, `pnpm lint`, `pnpm format:check` clean
