---
id: T2
title: "Додати `renderSvg(code, style, options?)` з необов'язковим розміром у пікселях"
layer: "domain"
deps: []
blocks: ["T5"]
acs: ["AC-01"]
files_hint: ["src/core/render/"]
owner: "Fedichkin Denis"
estimate: "S"
context_budget: "S"
status: "done"
step: "COMMIT"
---

# T2 — Додати `renderSvg(code, style, options?)` з необов'язковим розміром у пікселях

## Place in the sequence

- **Blocked by:** — · **Blocks:** T5 — Збудувати `DownloadActions`: кнопки, `aria-disabled`, рядок стану й завантаження SVG · **Wave:** 1 — розширення наявного рендера без залежностей, паралельно з T1, T3, T4.
- **Lane:** own lane.

## Why (user story)

> **As a** відвідувач
> **I want** одним натисканням завантажити актуальний код як SVG
> **So that** я маю векторний файл для друку будь-якого розміру чи для макета
>
> — `spec.md §4, US-01, verbatim` · full text: [spec.md](../spec.md)

Задача дає SVG-файлу оголошений розмір у пікселях, щоб він відкривався окремо «у визначеному розмірі», не змінюючи розмітки, яку бачить прев'ю.

## Inlined context

> - SVG-файл — `renderSvg(code, style, { size: side })`: той самий `viewBox="0 0 n n"` і розмітка, плюс `width` і `height` у пікселях. Прев'ю викликає `renderSvg` без розміру й масштабується за `viewBox`, як і раніше.
>
> — `adr/0003-size-exports-to-smallest-integer-scale-side-of-at-least-1024-px.md §Decision outcome, ADR-0003, abridged` · full text: [ADR-0003](../adr/0003-size-exports-to-smallest-integer-scale-side-of-at-least-1024-px.md)

> - **Розширення `src/core/render`.** `renderSvg(code, style, options?)` отримує необов'язковий `options.size` — оголошений розмір у пікселях (`width`/`height`) для файлу; `viewBox` і розмітка не змінюються. Прев'ю, як і раніше, викликає `renderSvg` без розміру й масштабується за `viewBox` (ADR-0003).
>
> — `sad.md §5, Розширення src/core/render, verbatim` · full text: [sad.md](../sad.md)

> | Приватність файлу | Імена фіксовані (`EXPORT_FILE_NAMES` у ядрі). SVG-розмітка містить лише числа й кольори `#rrggbb` (ADR-0006 кроку 2); PNG з `canvas.toBlob` не має текстових метаданих. … |
>
> — `sad.md §8, Приватність файлу, abridged` · full text: [sad.md](../sad.md)

> **Hard rule:** `src/core` imports nothing from `react`, `react-dom`, `@/app`, `@/features`, `@/shared` —
> enforced by `no-restricted-imports` in `eslint.config.js`.
>
> — `CLAUDE.md §Structure and dependency rule (ADR-0003), core boundary, verbatim` · full text: [CLAUDE.md](../../../../CLAUDE.md)

**Fallback:** insufficient or contradicted by the code → read the named file in full
([spec.md](../spec.md) · [sad.md](../sad.md) · [adr/](../adr/)) and follow it. Do not guess.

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

## Checklist

- [ ] `src/core/render/render.ts`: сигнатура `renderSvg(code: QrCode, style: StyleSettings, options?: { readonly size?: number }): string`. Коли `options.size` задано — у відкривальному `<svg>` додаються `width="<size>" height="<size>"`; без нього рядок **байт у байт** такий самий, як зараз.
- [ ] `src/core/render/index.ts` — за потреби експортувати тип опцій (`RenderOptions`).
- [ ] `src/core/render/render.test.ts` — нові точні рядкові тести; наявні тести не змінюються.

## Edge cases

| Case | Behaviour |
|---|---|
| виклик без `options` (прев'ю, `App.tsx`) | рядок ідентичний поточному — наявні тести `render.test.ts` зелені без змін |
| `options = {}` | те саме, що без опцій |
| `options.size = 1044` | `width="1044" height="1044"`, `viewBox="0 0 29 29"` і `<rect>`/`<path>` без змін |
| вміст відвідувача | у сигнатуру не входить; розмітка несе лише числа й `#rrggbb` |

## Definition of Done

- [ ] `src/core/render/render.test.ts` проходить: точний SVG-рядок з `size` (наявність `width`/`height`, незмінні `viewBox` і `d`) і тест «без `options` рядок не змінився»
- [ ] `App.tsx` не змінюється й компілюється
- [ ] every Hard Rule inlined above still holds
- [ ] lint + vet clean (`pnpm lint`, `pnpm typecheck`)
