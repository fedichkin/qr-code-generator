---
id: T9
title: "Винести стан завантаження з `DownloadActions` у хук `useDownloadController`"
layer: "ui"
deps: ["T1"]
blocks: ["T10"]
acs: ["AC-07"]
files_hint: ["src/features/download-qr/useDownloadController.ts", "src/features/download-qr/useDownloadController.test.tsx", "src/features/download-qr/DownloadActions.tsx", "src/features/download-qr/index.ts"]
owner: "Fedichkin Denis"
estimate: "M"
context_budget: "M"
status: "done"
step: "COMMIT"
---

# T9 — Винести стан завантаження з `DownloadActions` у хук `useDownloadController`

## Place in the sequence

- **Blocked by:** T1 — Зняти еталонні SVG і PNG зі збірки v1 і додати e2e порівняння з ними · **Blocks:** T10 — Надати `DownloadActions` вигляд C3 (PNG, потім SVG) і додати `BarPngAction` · **Wave:** 2. Чистий рефакторинг без зміни вигляду, тому не чекає токенів. Далі в тій самій фічі — T10.
- **Lane:** own lane (перетини файлів з іншими задачами вже впорядковано через `deps`).

## Why (user story)

> **As a** відвідувач
> **I want** щоб на телефоні, поки я гортаю налаштування, зверху лишалася смужка прев'ю з живою мініатюрою, дією PNG і попередженням під нею
> **So that** наслідок кожного дотику видно одразу, а завантажити можна, не гортаючи назад
>
> — `spec.md §4, US-03, verbatim` · full text: [spec.md](../spec.md)

Картка й смужка зможуть ділити один стан, один файл і одне оголошення.

## Inlined context

> - `useDownloadController(preview, style)` у `src/features/download-qr` повертає `{ available, reason, message, preparing, downloadSvg, downloadPng, liveRegionRef }`. Правила результату, покоління PNG, 5 с на PNG і тексти стану (`statusMessage.ts`) переїжджають без змін.
>
> — `adr/0006-share-one-download-controller-between-card-and-preview-bar.md §Decision outcome, «useDownloadController», verbatim` · full text: [0006-share-one-download-controller-between-card-and-preview-bar.md](../adr/0006-share-one-download-controller-between-card-and-preview-bar.md)

> **Hard rule:**
>
> - Наявні тести `DownloadActions` проходять без змін: компонент, викликаний без контролера, створює його сам. Нові тести покривають `BarPngAction` і спільний стан.
>
> — `adr/0006-share-one-download-controller-between-card-and-preview-bar.md §Decision outcome, «Наявні тести», verbatim` · full text: [0006-share-one-download-controller-between-card-and-preview-bar.md](../adr/0006-share-one-download-controller-between-card-and-preview-bar.md)

> **Hard rule:**
>
> | R3. Переїзд стану завантаження в `useDownloadController` (ADR-0006) ламає таймінг оголошення, прив'язку результату до `preview`/`style` чи захист від другого PNG | Medium | Тести `download-qr` кроку 3 проходять без змін; нові тести на `BarPngAction` і спільний стан; компонент без контролера створює його сам | Fedichkin Denis |
>
> — `sad.md §11, R3, verbatim` · full text: [sad.md](../sad.md)

**Стан коду на момент розбиття (`9e6d196`):**

- Стан зараз у `src/features/download-qr/DownloadActions.tsx`: `shown`, `preparing`, `generation`, `latest`, `announceTimer` (очищення, потім запис через 50 мс).
- Хук не можна викликати умовно: зроби обгортку без контролера окремим компонентом, а не `if` навколо хука.

**Fallback:** якщо зрізу бракує або він суперечить коду, відкрий названий файл повністю ([spec.md](../spec.md) · [sad.md](../sad.md) · [screens.md](../screens.md) · [adr/](../adr/)) і дій за ним. Не вигадуй.

## Data delta

No DB changes.

## API contract

Internal — no API surface.

## Acceptance criteria

Межа задачі: Тут спільний стан; кнопку смужки додає T10, а підключає T17.

### AC-07 — cross-context

> **Given** відвідувач на телефоні бачить смужку прев'ю
> **When** він торкається дії PNG у смужці, коли прев'ю показує актуальний код, а потім очищає поле вмісту (демо-код) і торкається її знову
> **Then** для актуального коду смужка дає той самий завантажений файл, що й дія PNG у картці прев'ю (те саме фіксоване ім'я й той самий вміст файлу). Результат завантаження («почалося» чи помилка кроку 3) відвідувач бачить, не гортаючи назад до картки: той самий текст стоїть під дією PNG у смужці й зникає разом зі смужкою. Зчитувач чує результат один раз і лише з картки прев'ю, як у кроці 3; смужка нічого не оголошує. Для демо-коду, застарілого коду й «немає коду» дія PNG у смужці недоступна з тією самою причиною, що й дія в картці, як у кроці 3. Зчитувач екрана дії в смужці не чує й не плутає її з дією в картці: смужка прихована від зчитувача (AC-13), а причину недоступності він читає разом із назвою дії в картці, як у кроці 3
>
> — `spec.md §5, AC-07, verbatim` · full text: [spec.md](../spec.md)

## Checklist

- [x] Перенести стан, ефекти, `announce`, `finish`, `downloadSvg`, `downloadPng` у хук без зміни порядку дій.
- [x] `DownloadActions` приймає необов'язковий `controller`; без нього створює власний.
- [x] Експортувати хук і тип контролера з `index.ts`.
- [x] Тест: два споживачі одного контролера — друге натискання під час підготовки не запускає другий PNG.

## Edge cases

| Case | Behaviour |
|---|---|
| PNG довше 5 с | пояснення `png-failed`, дії знову доступні |
| Компонент розмонтовано під час підготовки | результат відкинуто, таймер очищено |
| Вміст змінено під час підготовки | файл кодує вміст на момент натискання |
| Той самий результат двічі | оголошується двічі, по одному разу |

## Definition of Done

- [x] `DownloadActions.test.tsx`, `statusMessage.test.ts` і `browserDownload.test.ts` зелені без жодної зміни
- [x] Новий тест спільного стану зелений
- [x] `e2e/download*.spec.ts` зелені без змін
- [x] Кожен Hard rule вище й далі виконується
- [x] `pnpm typecheck`, `pnpm lint`, `pnpm format:check` чисті
