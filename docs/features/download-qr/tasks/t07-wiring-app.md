---
id: T7
title: "Підключити `DownloadActions` в `App` під прев'ю й переписати page-wide перевірку AC-08 кроку 2"
layer: "wiring"
deps: ["T6"]
blocks: ["T8", "T11", "T13"]
acs: ["AC-04", "AC-07"]
files_hint: ["src/app/App.tsx", "src/app/App.module.css", "src/app/App.test.tsx", "e2e/a11y-layout.spec.ts"]
owner: "Fedichkin Denis"
estimate: "S"
context_budget: "M"
status: "done"
step: "COMMIT"
---

# T7 — Підключити `DownloadActions` в `App` під прев'ю й переписати page-wide перевірку AC-08 кроку 2

## Place in the sequence

- **Blocked by:** T6 — підготовка PNG у `DownloadActions` · **Blocks:** T8 — e2e: файли SVG і PNG, T11 — e2e: доступність і CLS, T13 — оновити дизайн-канон · **Wave:** 4 — перша задача, після якої дії видно на сторінці.
- **Lane:** own lane. Перевірку в `e2e/a11y-layout.spec.ts` переписано **тут**, а не в T11: без цього CI червоніє, щойно кнопки з'являються на сторінці (sad §11 R4).

## Why (user story)

> **As a** відвідувач
> **I want** щоб завантаження було недоступне, поки в прев'ю демо-код, застарілий код чи «немає коду», і щоб сторінка пояснювала чому
> **So that** я ніколи не збережу код, який не кодує мій текст
>
> — `spec.md §4, US-03, verbatim` · full text: [spec.md](../spec.md)

Задача ставить блок дій у колонку прев'ю з зарезервованим місцем, тож дії видимі на своїх місцях у кожному стані, а розкладка не зсувається.

## Inlined context

> - **`App`** додає `<DownloadActions preview={state.preview} style={state.style} />` біля прев'ю й резервує місце в розкладці (CLS = 0). Редуктор `editorReducer` не змінюється.
> - **`qr-preview` і `content-input` не змінюються.** Тест `QrPreview.test.tsx`, що прев'ю саме не має кнопок, лишається чинним; змінюється лише page-wide e2e-перевірка кроку 2 (§11 R4).
>
> — `sad.md §5, App / qr-preview і content-input, verbatim` · full text: [sad.md](../sad.md)

> - DownloadActions стоїть у тій самій колонці, що й прев'ю, одразу під ним (проміжок `--space-4`): обгортка `.preview` в `App.module.css` стає вертикальною колонкою з прев'ю зверху й діями знизу.
> - `< 48rem` (телефон): одна колонка: Page title → ContentInput → QrPreview → DownloadActions. Блок дій `width: min(100%, var(--preview-size-lg))` по центру; …
> - `≥ 48rem` (планшет і десктоп): права колонка шириною `--preview-size-lg`; прев'ю й DownloadActions sticky разом (вся колонка `.preview`), кнопки на всю ширину колонки, дві в ряд.
> - Стабільність (CLS = 0, spec §6): кнопки завжди на своїх місцях і одного розміру в усіх станах, рядок має зарезервовану висоту; зміна стану змінює лише кольори й текст.
>
> — `screens.md §SCR-01, Розкладка, abridged` · full text: [screens.md](../screens.md)

> | R4. Brownfield: e2e кроку 2 `e2e/a11y-layout.spec.ts:73-79` вимагає 0 кнопок і 0 `[download]` на всій сторінці в усіх станах … | Low | Задачі цього кроку переписують перевірку: дій отримання коду немає всередині прев'ю, а дії завантаження в неактуальних станах `aria-disabled` і не створюють файлу; `QrPreview.test.tsx` лишається |
>
> — `sad.md §11, R4, abridged` · full text: [sad.md](../sad.md)

> **Hard rules:** `app → features → shared/ui, core`. · A feature never imports another feature; lift shared state into `src/app`. · Data flows down via props, events flow up via callbacks; no global store.
>
> — `CLAUDE.md §Structure and dependency rule (ADR-0003), verbatim` · full text: [CLAUDE.md](../../../../CLAUDE.md)

**Fallback:** insufficient or contradicted by the code → read the named file in full
([spec.md](../spec.md) · [sad.md](../sad.md) · [screens.md](../screens.md) · [adr/](../adr/)) and follow it. Do not guess.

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

### AC-07 — happy path

> **Given** відвідувач відкрив сторінку в Safari на iPhone або в Chrome на Android і бачить актуальний код
> **When** він натискає «завантажити SVG» чи «завантажити PNG»
> **Then** телефон зберігає файл або показує системний діалог збереження, і збережений файл містить той самий код; сторінка поруч із кнопками коротко підтверджує, який файл передано на збереження
>
> — `spec.md §5, AC-07, verbatim` · full text: [spec.md](../spec.md)

## Checklist

- [ ] `src/app/App.tsx`: `import { DownloadActions } from '@/features/download-qr'`; у `.preview` після `<QrPreview …/>` — `<DownloadActions preview={preview} style={style} />`. Редуктор, `useMemo(renderSvg)` і `pageshow` не змінюються.
- [ ] `src/app/App.module.css`: `.preview` — `flex-direction: column; align-items: center; gap: var(--space-4)`; на `≥ 48rem` колонка sticky разом, як зараз.
- [ ] `src/app/App.test.tsx`: інтеграційні тести через реальний редуктор (див. DoD); `browserDownload` замокати.
- [ ] `e2e/a11y-layout.spec.ts`: тест `AC-08: the ${state} state offers no action to take the code` переписати так: усередині прев'ю (`getByRole('img')` і його обгортка) немає кнопок і посилань; на сторінці немає `[download]` і `a[href]`; кнопки «Download SVG» / «Download PNG» у `demo` / `stale` / `none` мають `aria-disabled="true"`. Назву тесту оновити, щоб вона описувала нову перевірку.

## Edge cases

| Case | Behaviour |
|---|---|
| перше відкриття (`demo`) | обидві кнопки видимі, `aria-disabled`, рядок «Type some text first to download your code.» |
| введення вмісту, що вміщується | кнопки доступні без перемонтування (той самий DOM-вузол кнопки) |
| `pageshow` з `persisted` | `reset` → `demo` → кнопки знову недоступні, рядок-причина |
| телефонна ширина (< 48rem) | порядок: заголовок → поле → прев'ю → дії |

## Definition of Done

- [ ] `src/app/App.test.tsx` проходить: (1) на старті обидві кнопки є й `aria-disabled="true"` з причиною «Type some text first…»; (2) після введення «https://example.com» кнопки доступні; (3) після вставки 505 байт — причина «Shorten the text…»; (4) клік «Download SVG» у `current` показує «SVG download started.» поруч із кнопками
- [ ] `pnpm test:e2e e2e/a11y-layout.spec.ts` зелений з переписаною перевіркою AC-08 кроку 2; `QrPreview.test.tsx` не змінювався
- [ ] every Hard Rule inlined above still holds
- [ ] lint + vet clean (`pnpm lint`, `pnpm typecheck`)
