---
id: "T4"
title: "Растеризувати PNG на canvas із `colorSpace: 'srgb'` у `browserDownload.ts`"
layer: "infra"
deps: []
blocks: ["T13"]
acs: ["AC-08"]
files_hint: ["src/features/download-qr/browserDownload.ts", "src/features/download-qr/browserDownload.test.ts"]
owner: "Fedichkin Denis"
estimate: "S"
context_budget: "S"
status: "done"
step: "COMMIT"
---

<!-- To the executing agent: work from what is inlined here. If a slice is insufficient, ambiguous,
or contradicts the code in front of you, open the named file for the full text and follow that.
Do not invent the missing part. -->

# T4 — Растеризувати PNG на canvas із `colorSpace: 'srgb'` у `browserDownload.ts`

## Place in the sequence

- **Blocked by:** — · **Blocks:** T13 — e2e: точні кольори у файлах · **Wave:** 1 — незалежна точкова зміна, паралельна ядру.
- **Lane:** own lane.

## Why (user story)

> **As a** відвідувач
> **I want** щоб обидва завантажені файли несли рівно обрані кольори
> **So that** файл збігається з тим, що я бачу в прев'ю
>
> — `spec.md §4, US-06, verbatim` · full text: [spec.md](../spec.md)

Задача прибирає керування кольором canvas, через яке пікселі PNG могли б відійти від застосованих кольорів.

## Inlined context

> **`download-qr`** — одна точкова зміна в `browserDownload.ts`: `getContext('2d', { colorSpace: 'srgb' })`, щоб пікселі PNG збігалися із застосованими кольорами в будь-якому браузері (spec §6 «Точність кольорів у файлах»). `DownloadActions` не змінюється: новий `style` приходить через наявний prop.
>
> — `sad.md §5, download-qr, verbatim` · full text: [sad.md](../sad.md)

> | R2. Safari чи Firefox застосовує керування кольором до canvas або вбудовує колірний профіль у PNG, і пікселі відходять від застосованих кольорів | Medium | `colorSpace: 'srgb'` у `browserDownload.ts`; аналіз сирих пікселів файлів із кожного з 5 браузерів перед `ship` |
>
> — `sad.md §11, R2, abridged` · full text: [sad.md](../sad.md)

> Наявний код: `rasterizePng` у `src/features/download-qr/browserDownload.ts` створює canvas і викликає `canvas.getContext('2d')`; `null` → `PNG_FAILED`. Тест `browserDownload.test.ts` мокає `HTMLCanvasElement.prototype.getContext`.
>
> — `src/features/download-qr/browserDownload.ts:64, browserDownload.test.ts:78, abridged`

**Fallback:** insufficient or contradicted by the code → read the named file in full
([sad.md](../sad.md) · [spec.md](../spec.md)) and follow it. Do not guess.

## Data delta

No DB changes.

## API contract

Internal — no API surface.

## Acceptance criteria

### AC-08 — cross-context

> **Given** відвідувач застосував колір модулів «#2a1e16» і колір фону «#fde8d7», а прев'ю показує актуальний код
> **When** він завантажує код як SVG і як PNG (дії кроку 3)
> **Then** обидва файли несуть рівно ці кольори: SVG-файл містить саме ці два значення кольору, кожен піксель PNG-файлу, як він збережений у файлі (sRGB, без вбудованого колірного профілю), точно дорівнює одному з двох кольорів, а поле тиші в обох файлах має колір фону. Скан кожного файлу повертає вміст символ у символ. Поки біля поля показано пояснення з AC-04 чи AC-05, файли несуть останню застосовану пару кольорів, тобто збігаються з прев'ю, а не з текстом у полі; дійсний код, набраний у полі, застосовується переходом з поля ще до завантаження (AC-02)
>
> — `spec.md §5, AC-08, verbatim` · full text: [spec.md](../spec.md)

## Checklist

- [ ] `src/features/download-qr/browserDownload.ts`: `canvas.getContext('2d', { colorSpace: 'srgb' })`; коментар з посиланням на spec §6 / sad §11 R2.
- [ ] `src/features/download-qr/browserDownload.test.ts`: тест, що `getContext` викликано з `('2d', { colorSpace: 'srgb' })`.

## Edge cases

| Case | Behaviour |
|---|---|
| браузер не підтримує `colorSpace` у налаштуваннях контексту | ігнорує ключ і повертає звичайний 2D-контекст (sRGB за замовчуванням) — без помилки |
| `getContext` повертає `null` | як і раніше — `PNG_FAILED` |

## Definition of Done

- [ ] `pnpm test src/features/download-qr/browserDownload.test.ts` проходить з новим тестом на `colorSpace: 'srgb'`; наявні тести кроку 3 не змінені
- [ ] lint + vet clean (`pnpm lint`, `pnpm typecheck`)
