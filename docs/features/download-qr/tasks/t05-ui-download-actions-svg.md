---
id: T5
title: "Збудувати `DownloadActions`: кнопки, `aria-disabled`, рядок стану й завантаження SVG"
layer: "ui"
deps: ["T1", "T2", "T3", "T4"]
blocks: ["T6"]
acs: ["AC-01", "AC-04", "AC-07", "AC-08"]
files_hint: ["src/features/download-qr/DownloadActions.tsx", "src/features/download-qr/DownloadActions.module.css", "src/features/download-qr/DownloadActions.test.tsx", "src/features/download-qr/index.ts"]
owner: "Fedichkin Denis"
estimate: "M"
context_budget: "M"
status: "done"
step: "COMMIT"
---

# T5 — Збудувати `DownloadActions`: кнопки, `aria-disabled`, рядок стану й завантаження SVG

## Place in the sequence

- **Blocked by:** T1 — `exportScale` / `EXPORT_FILE_NAMES` · T2 — `renderSvg` з розміром · T3 — `statusMessage` · T4 — `saveBlob` / `rasterizePng` · **Blocks:** T6 — PNG-підготовка в `DownloadActions` · **Wave:** 2 — збирає всі чотири частини хвилі 1 в компонент.
- **Lane:** shares `src/features/download-qr/DownloadActions.tsx` (+ `.test.tsx`, `.module.css`) with T6 — serialized.

## Why (user story)

> **As a** відвідувач
> **I want** завантажувати з телефона, з клавіатури та зі зчитувачем екрана й розуміти, що файл передано на збереження
> **So that** результат доступний на будь-якому пристрої й будь-яким способом
>
> — `spec.md §4, US-05, verbatim` · full text: [spec.md](../spec.md)

Задача створює блок дій SCR-01 у станах `default`, `empty`, `ready`, `validation · too-long` і `success (SVG)`: обидві кнопки, недоступність через `aria-disabled`, рядок із причиною чи підтвердженням, одноразове озвучення й робочу кнопку «Download SVG». Кнопка «Download PNG» у цій задачі рендериться в усіх станах, але її обробник лишається порожнім до T6.

## Inlined context

> - **Нова UI-фіча `src/features/download-qr`.** Компонент `DownloadActions` (дві кнопки, рядок під ними, прихований live-регіон) + браузерний адаптер … Фіча отримує від `App` лише `preview: PreviewState` і `style: StyleSettings` і нічого не повертає вгору: результат дії — файл у браузері, а не зміна спільного стану.
>
> — `sad.md §5, Нова UI-фіча, abridged` · full text: [sad.md](../sad.md)

> **Critical flow 1: завантаження SVG** — `alt` прев'ю не показує актуальний код → нічого не відбувається й не озвучується, рядок показує причину; `else` готується PNG → нічого, другого файлу немає; `else` актуальний код → знімок `QrCode` і `StyleSettings` з поточних props → `exportScale` і `renderSvg` з розміром → `Blob` типу `image/svg+xml` → посилання з `download` і ім'ям `qr-code.svg` → рядок і live-регіон «SVG передано на збереження», озвучено один раз.
>
> — `sad.md §6, Critical flow 1, abridged` · full text: [sad.md](../sad.md)

> **SCR-01 states (this task):** `default` / `empty` — прев'ю `demo`, обидві кнопки `aria-disabled="true"`, рядок «Type some text first to download your code.»; `ready` — `current`, кнопки доступні, рядок порожній (висота зарезервована); `validation · too-long` — `stale` / `none`, `aria-disabled`, рядок «Shorten the text to download your code.»; `success` (SVG) — рядок і live-регіон «SVG download started.» рівно один раз, фокус на натиснутій кнопці; кожне натискання «Download SVG» поза підготовкою дає новий файл і нове озвучення. Components: NEW: DownloadActions; reuse: Focus ring (глобальний).
>
> — `screens.md §SCR-01, states default/empty/ready/validation · too-long/success, abridged` · full text: [screens.md](../screens.md)

> - Кнопки — нативні `<button type="button">`. Недоступна кнопка — `aria-disabled="true"`, **не** атрибут `disabled`: вона лишається в порядку Tab, отримує фокус, а обробник натискання нічого не робить (ні файлу, ні озвучення).
> - Обидві кнопки мають `aria-describedby` → id рядка стану, тож причину зчитувач читає разом із назвою, щойно кнопка отримує фокус (AC-08).
> - Рядок стану — видимий елемент **без** `aria-live`: поява причини не озвучується.
> - Результат дії озвучує окремий візуально прихований елемент `aria-live="polite"` `aria-atomic="true"`: перед новим повідомленням він очищується, тож повтор того самого тексту («SVG download started.» удруге) теж озвучується, рівно один раз. Озвучуються лише `success` і `error · png-failed`; причини й натискання недоступної кнопки — ні.
> - Фокус не переміщується в жодному стані.
>
> — `screens.md §SCR-01, Поведінка й доступність, abridged` · full text: [screens.md](../screens.md)

> - Доступна кнопка: фон `--color-accent`, текст `--color-text-on-accent`, `--font-size-md`, `--font-weight-medium`, відступи `--space-3` по вертикалі й `--space-4` по горизонталі, радіус `--radius-pill`, рамка 1px solid transparent. Hover — фон `--color-accent-strong`.
> - Недоступна кнопка (`aria-disabled="true"`): фон `--color-surface-muted`, текст `--color-text-muted`, рамка 1px solid `--color-border`, `cursor: not-allowed`, без hover-ефекту. Розмір той самий, що в доступної.
> - Рядок стану: `--font-size-sm`, `--line-height-base`, відступи `--space-2`, радіус `--radius-sm`, `min-height: calc(2 * var(--line-height-base) * var(--font-size-sm) + 2 * var(--space-2))`.
> - Live-регіон: візуально прихований (позиція absolute, 1×1 px, `clip`/`clip-path`, `overflow: hidden`), не займає місця в розкладці.
> - дві кнопки в ряд (`grid`, дві рівні колонки, проміжок `--space-3`); рядок стану під ними на всю ширину блоку (відступ `--space-2`).
>
> — `screens.md §SCR-01, Вигляд + Розкладка, abridged` · full text: [screens.md](../screens.md)

> **Hard rules:** A feature never imports another feature; lift shared state into `src/app`. · Values only via CSS variables from `src/shared/styles/tokens.css` … — no hard-coded colors in components. No Tailwind, no CSS-in-JS.
>
> — `CLAUDE.md §Structure and dependency rule, §Styling, abridged` · full text: [CLAUDE.md](../../../../CLAUDE.md)

**Fallback:** insufficient or contradicted by the code → read the named file in full
([spec.md](../spec.md) · [sad.md](../sad.md) · [screens.md](../screens.md) · [adr/](../adr/)) and follow it. Do not guess.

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

### AC-08 — happy path

> **Given** відвідувач користується лише клавіатурою або зчитувачем екрана
> **When** він клавішею Tab доходить до дій і запускає «завантажити PNG»
> **Then** фокус лишається на кнопці під час підготовки й після неї. Поки PNG готується, натискання на будь-яку з двох дій нічого не запускають і не створюють другого файлу; поза підготовкою кожне натискання «завантажити SVG» дає файл. Зчитувач ввічливо озвучує результат один раз — для SVG так само, як для PNG («PNG передано на збереження», «SVG передано на збереження» або причину помилки). У недоступному стані дії лишаються в порядку Tab; натискання недоступної дії мишею, Enter чи пробілом нічого не робить і нічого не озвучує, а причину недоступності зчитувач читає разом із назвою кнопки, щойно на неї потрапляє фокус
>
> — `spec.md §5, AC-08, verbatim` · full text: [spec.md](../spec.md)

## Checklist

- [ ] `src/features/download-qr/DownloadActions.tsx`: props `{ preview: PreviewState; style: StyleSettings }`; локальний стан `result: DownloadResult | null` + ключ «для яких `preview`/`style` показано результат» (результат скидається, коли props змінились **після** його появи); `available = preview.kind === 'current'`.
- [ ] SVG-обробник: якщо недоступно (або `preparing` — поле стану введе T6) → `return` без побічних ефектів; інакше знімок `preview.code` + `style` → `exportScale` → `renderSvg(code, style, { size: side })` → `saveBlob(new Blob([svg], { type: 'image/svg+xml' }), EXPORT_FILE_NAMES.svg)` → `result = 'svg-sent'` → озвучення.
- [ ] Озвучення: live-регіон спершу очищується, потім отримує `announcement(result)` (наступний кадр / мікрозадача), щоб повтор тексту озвучувався.
- [ ] Розмітка: `<div>` з двома `<button type="button">` «Download SVG» / «Download PNG», `aria-disabled={!available || undefined}`, `aria-describedby={statusId}` (`useId`); рядок `<p id={statusId}>` з текстом `statusMessage(preview.kind, result)` і класом за `tone`; прихований `<div aria-live="polite" aria-atomic="true">`.
- [ ] `src/features/download-qr/DownloadActions.module.css` — лише токени з цитати «Вигляд»; однаковий розмір кнопок в обох станах.
- [ ] `src/features/download-qr/index.ts` — `export { DownloadActions } from './DownloadActions'`.
- [ ] `src/features/download-qr/DownloadActions.test.tsx` — Testing Library, `vi.mock('./browserDownload')`.

## Edge cases

| Case | Behaviour |
|---|---|
| `demo` / `stale` / `none`: клік, Enter, пробіл на будь-якій кнопці | `saveBlob` не викликано, live-регіон порожній, рядок показує причину |
| фокус на недоступній кнопці | кнопка фокусується (немає атрибута `disabled`), доступний опис = текст причини |
| два кліки «Download SVG» поспіль у `current` | два виклики `saveBlob`, два озвучення того самого тексту (регіон очищується між ними) |
| `success`, потім вміст змінився, код лишився `current` | рядок порожній (`ready`) |
| `success`, потім вміст став задовгим | рядок показує «Shorten the text…» |
| SVG-рядок, переданий у `Blob` | містить `width`/`height` = `side`, не містить вмісту поля |

## Definition of Done

- [ ] `src/features/download-qr/DownloadActions.test.tsx` проходить: (1) у `demo` / `stale` / `none` обидві кнопки мають `aria-disabled="true"`, не мають `disabled`, мають `aria-describedby`, доступний опис — точний текст причини; клік/Enter/пробіл не викликають `saveBlob` і не пишуть у live-регіон; (2) у `current` клік «Download SVG» викликає `saveBlob` з `Blob` типу `image/svg+xml` і `'qr-code.svg'`, рядок і live-регіон показують «SVG download started.», фокус лишається на кнопці; (3) повторний клік озвучує вдруге; (4) зміна `preview`/`style` після результату скидає рядок
- [ ] стилі лише через токени (`grep -E '#[0-9a-fA-F]{3,6}' DownloadActions.module.css` порожній)
- [ ] every Hard Rule inlined above still holds
- [ ] lint + vet clean (`pnpm lint`, `pnpm typecheck`)
