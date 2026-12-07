---
id: T1
title: "Додати `exportScale`, `EXPORT_MIN_SIDE` і `EXPORT_FILE_NAMES` у `src/core/export`"
layer: "domain"
deps: []
blocks: ["T5"]
acs: ["AC-02", "AC-06"]
files_hint: ["src/core/export/"]
owner: "Fedichkin Denis"
estimate: "S"
context_budget: "M"
status: "done"
step: "COMMIT"
---

# T1 — Додати `exportScale`, `EXPORT_MIN_SIDE` і `EXPORT_FILE_NAMES` у `src/core/export`

## Place in the sequence

- **Blocked by:** — · **Blocks:** T5 — Збудувати `DownloadActions`: кнопки, `aria-disabled`, рядок стану й завантаження SVG · **Wave:** 1 — чистий модуль ядра без залежностей, стартує паралельно з T2, T3, T4.
- **Lane:** own lane.

## Why (user story)

> **As a** відвідувач
> **I want** одним натисканням завантажити актуальний код як чіткий PNG великого розміру
> **So that** я вставляю його в документ, слайд чи повідомлення, де SVG не підтримується
>
> — `spec.md §4, US-02, verbatim` · full text: [spec.md](../spec.md)

Задача задає правило розміру файлу (ціла кількість пікселів на модуль, сторона ≥ 1024 px) і фіксовані нейтральні імена файлів, з яких фіча збирає обидва файли.

## Inlined context

> Правило в коді:
> - `exportScale(code)` у `src/core/export` повертає `{ modules: n, pixelsPerModule: ⌈1024 / n⌉, side: pixelsPerModule × n }`; `EXPORT_MIN_SIDE = 1024`.
>
> Код разом із полем тиші має n = розмір матриці + 8 модулів у рядку: від 29 (версія 1) до 93 (версія 17, межа ADR-0009 кроку 2).
>
> **Найменша сторона з цілим масштабом ≥ 1024 px** — пікселів на модуль = ⌈1024 / n⌉, сторона = масштаб × n: 1025–1116 px (наприклад, 1044 px для n = 29, 1025 px для n = 41, 1116 px для n = 93).
>
> — `adr/0003-size-exports-to-smallest-integer-scale-side-of-at-least-1024-px.md §Context, §Considered options, §Decision outcome, ADR-0003, abridged` · full text: [ADR-0003](../adr/0003-size-exports-to-smallest-integer-scale-side-of-at-least-1024-px.md)

> - `src/core/export`: `exportScale(code)`, `EXPORT_MIN_SIDE`, `EXPORT_FILE_NAMES`; `src/core/render`: `renderSvg(code, style, options?)` з необов'язковим розміром у пікселях (ADR-0003).
>
> — `adr/0002-add-download-qr-feature-with-pure-core-export-module.md §Decision outcome, ADR-0002, abridged` · full text: [ADR-0002](../adr/0002-add-download-qr-feature-with-pure-core-export-module.md)

> │   ├── export/          exportScale(code), EXPORT_MIN_SIDE = 1024, EXPORT_FILE_NAMES
> │   │                    (svg: 'qr-code.svg', png: 'qr-code.png'); чисті функції + export.test.ts
>
> — `sad.md §5, Internal decomposition, verbatim` · full text: [sad.md](../sad.md)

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

### AC-02 — happy path

> **Given** прев'ю показує актуальний код
> **When** відвідувач натискає «завантажити PNG»
> **Then** браузер зберігає «qr-code.png» — квадрат зі стороною щонайменше 1024 пікселі, де кожен модуль займає однакову цілу кількість пікселів, а коли всі форми (крапки, рамки й зіниці кутових очей) квадратні, межі чіткі, без розмитих проміжних відтінків (кроки 5 і 6 переглядають це правило для інших форм). Зображення збігається з прев'ю: той самий код, поле тиші, фон і кольори
>
> — `spec.md §5, AC-02, verbatim` · full text: [spec.md](../spec.md)

### AC-06 — authorization

> **Given** відвідувач увів приватне посилання й завантажив обидва файли
> **When** інша людина переглядає історію завантажень браузера, теку завантажень чи властивості файлів
> **Then** вона бачить лише імена «qr-code.svg» і «qr-code.png» (з можливим суфіксом браузера для повторних файлів): записи в історії є, але ні ім'я, ні будь-яка показана адреса, з якої завантажено файл, ні метадані файлу не містять вмісту чи даних, з яких його можна відновити (крім самого зображення коду). Під час завантаження сторінка не звертається до мережі
>
> — `spec.md §5, AC-06, verbatim` · full text: [spec.md](../spec.md)

## Checklist

- [ ] `src/core/export/export.ts`: `EXPORT_MIN_SIDE = 1024`; `EXPORT_FILE_NAMES = { svg: 'qr-code.svg', png: 'qr-code.png' } as const` (заморожений); `exportScale(code: QrCode): { modules; pixelsPerModule; side }`, де `modules = code.size + 2 * QUIET_ZONE` (імпорт `QUIET_ZONE` з `../render` — всередині ядра дозволено), `pixelsPerModule = Math.ceil(EXPORT_MIN_SIDE / modules)`, `side = pixelsPerModule * modules`.
- [ ] `src/core/export/index.ts` — публічний експорт трьох символів.
- [ ] `src/core/export/export.test.ts` — тести «вхід → число/рядок» (див. DoD).

## Edge cases

| Case | Behaviour |
|---|---|
| n = 29 (версія 1, матриця 21) | `pixelsPerModule = 36`, `side = 1044` |
| n = 41 (версія 4, матриця 33) | `pixelsPerModule = 25`, `side = 1025` |
| n = 93 (версія 17, матриця 85) | `pixelsPerModule = 12`, `side = 1116` |
| будь-яке n у 29…93 | `side ≥ 1024`, `side % modules === 0`, `side - modules < 1024` (найменша така сторона) |
| спроба змінити `EXPORT_FILE_NAMES` | об'єкт заморожений; імена не залежать від вмісту чи дати |

## Definition of Done

- [ ] `src/core/export/export.test.ts` проходить: три точки з таблиці (29 → 1044, 41 → 1025, 93 → 1116), властивість «найменша сторона ≥ 1024, кратна n» для всіх n у 29…93, `EXPORT_FILE_NAMES` дорівнює `{ svg: 'qr-code.svg', png: 'qr-code.png' }`
- [ ] модуль не імпортує нічого поза `src/core` (ESLint `no-restricted-imports` зелений)
- [ ] every Hard Rule inlined above still holds
- [ ] lint + vet clean (`pnpm lint`, `pnpm typecheck`)
