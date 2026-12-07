---
status: Accepted
owner: "Fedichkin Denis"
reviewers: []
updated_at: "2026-12-07"
feature_size: "S"
ticket: ""
---

# 0002 — Додати окрему фічу `download-qr` і чистий модуль ядра `src/core/export`

- **Status:** Accepted
- **Date:** 2026-12-07
- **Deciders:** Fedichkin Denis (owner, через реєстр припущень), Claude (design)

## Context

Дії завантаження потребують трьох речей: чистих правил (розмір файлу, імена, SVG з оголошеним розміром), браузерної роботи з DOM (`Image`, `<canvas>`, `Blob`, посилання з `download`) і UI (дві кнопки, рядок під ними, озвучення). Конвенція репо (`docs/adr/0003-module-style-pure-core-feature-ui.md`) забороняє ядру імпортувати React і шари `app`/`features`/`shared`, а фічам — одна одну. Крок 2 розділив UI на `content-input` і `qr-preview` (ADR-0004 кроку 2), а `QrPreview` отримує лише `kind` і SVG-рядок, без `QrCode` і `StyleSettings`. Треба вирішити, де живуть нові частини.

## Decision drivers

- `docs/adr/0003-module-style-pure-core-feature-ui.md`: чисте ядро, фічі не імпортують одна одну, стан у `src/app`.
- `CLAUDE.md` §Tests: ядро тестується юніт-тестами «вхід → вихід»; PNG і завантаження — лише в Playwright.
- SAD §1 QG-1: файл і прев'ю з одного рендера.
- Spec AC-04, AC-08, AC-09: стан дій (недоступна, готується PNG, повідомлення в рядку) — нова логіка, якої прев'ю не має.

## Considered options

1. **Окрема фіча `download-qr` + чистий `src/core/export`** — `DownloadActions` отримує від `App` `preview` і `style`; правила розміру й імена — у ядрі; DOM-адаптер — у фічі.
2. **Розширити фічу `qr-preview`** — кнопки й рядок живуть у `QrPreview`, який для цього починає отримувати `QrCode` і `StyleSettings`.

## Decision outcome

**Chosen:** варіант 1. Прев'ю лишається простим компонентом показу (чотири стани, без дій), а вся логіка дій ізольована в одній фічі з власними тестами. `QrPreview.test.tsx`, що прев'ю не має кнопок, лишається чинним. Варіант 2 змішав би показ і дію в одному компоненті й розширив його props на дані, потрібні лише для експорту. Чисті частини в `src/core/export` дають юніт-тести без DOM і будуть спільними для кроків 4–7.

Межі:
- `src/core/export`: `exportScale(code)`, `EXPORT_MIN_SIDE`, `EXPORT_FILE_NAMES`; `src/core/render`: `renderSvg(code, style, options?)` з необов'язковим розміром у пікселях (ADR-0003).
- `src/features/download-qr`: `DownloadActions`, `statusMessage` (пріоритет рядка), `browserDownload` (`rasterizePng`, `saveBlob`; ADR-0001).
- `src/app/App.tsx`: рендерить `DownloadActions` біля прев'ю й передає `state.preview` і `state.style`; редуктор не змінюється.

## Consequences

**Positive**
- Нуль змін у `qr-preview`, `content-input` і редукторі; ризик регресії кроку 2 мінімальний.
- Правило розміру й SVG з розміром тестуються юніт-тестами; DOM-частина мала й ізольована для e2e.
- Кроки 4–7 змінюють лише `StyleSettings` і рендер — файл підхоплює їх без змін цієї фічі.

**Negative**
- Ще одна фіча в `App`: розкладка має зарезервувати місце для кнопок і рядка (CLS = 0).
- Кнопка поки локальна для фічі; коли знадобиться другій фічі, її доведеться винести в `src/shared/ui`.

**Neutral**
- Переїзд дій у `qr-preview` пізніше — кілька годин перенесення компонента й тестів.

## Links

- Spec: [[../spec.md]] AC-04, AC-08, AC-09
- SAD: [[../sad.md]] §5
- Related ADR: [[0001-hand-files-to-browser-via-blob-url-and-download-link]], [[0003-size-exports-to-smallest-integer-scale-side-of-at-least-1024-px]], [[../../live-qr-preview/adr/0004-split-ui-into-content-input-and-qr-preview-features]], [[../../../adr/0003-module-style-pure-core-feature-ui]]
