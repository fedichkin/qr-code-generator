---
status: Living
tool: code               # figma | pencil | code — the single committed source of the design-tool choice (never sdd.local.md: that file is per-developer + gitignored)
figma_file: ""           # tool: figma → the Figma file URL/key the canon lives in; else ""
pen_file: ""             # tool: pencil → the .pen library path (e.g. docs/design/library.pen); else ""
updated_at: "2026-12-08"
---

# Design system — qr-code-generator

> **Дизайн-канон** проєкту. Його один раз створює `design-system`, а читають `ux-flows`,
> `screens`, `implement` і `review`. Файл закомічено, бо вибір інструмента й інвентар спільні
> для всієї команди, а не налаштування окремого розробника. Інвентарем **коду** лишається
> `docs/architecture-map.md` §Frontend / UI foundation. Цей файл описує **дизайнерський** бік:
> інструмент, платформу, токени, інвентар компонентів і спільні для всіх екранів правила.
> Якщо фундамент зміниться, онови канон через `/sdd:design-system`.

## Platform posture

- **Posture:** responsive-both, база mobile-first. QR часто створюють на телефоні, щоб одразу ним поділитися, але на десктопі має бути видно прев'ю поруч із налаштуваннями.
- **Breakpoints / device classes:**
  - `< 48rem` (телефон): одна колонка. Порядок: поле введення → прев'ю QR → налаштування стилю → кнопки завантаження. З кроку 4 квадрат прев'ю (без кнопок завантаження) sticky вгорі екрана на фоні `--color-bg`, тож налаштування стилю прокручуються під ним і наслідок кожного дотику видно одразу. Поки фокус у текстовому полі налаштувань (поле hex-коду), прев'ю перестає бути sticky, щоб не закривати поле над екранною клавіатурою. Оболонка має іменовані області `input` / `preview` / `settings` / `actions` (`docs/features/qr-colors/adr/0003-pin-preview-on-phone-with-sticky-shell-area.md`).
  - `≥ 48rem` (планшет і десктоп): дві колонки. Ліворуч поле введення й налаштування, праворуч прев'ю й кнопки завантаження (прев'ю sticky, тобто лишається на екрані під час прокручування). Ширина контейнера обмежена `--content-max-width` (`src/shared/styles/tokens.css:73`). Розкладку задає `src/app/App.module.css:15-40`.
  - Стилі пишемо mobile-first: базові правила для вузького екрана, ширший доповнюємо через `@media (min-width: 48rem)`. CSS-змінні не працюють усередині media-запитів, тому значення `48rem` записуємо літералом.

## Design tool

- **Tool:** code. `screens.md` кожної фічі містить текстові вайрфрейми в markdown. MCP для цього не потрібен, усе видно в git-diff, і для односторінкового застосунку цього вистачає.
- **Library location:** бібліотекою слугують компоненти в репозиторії: `src/shared/ui/<Primitive>/` для спільних примітивів і `src/features/<f>/` для частин сторінки. Окремого дизайн-файлу немає.

## Token source

Єдине джерело: `src/shared/styles/tokens.css` (CSS-змінні в `:root`). Компоненти беруть значення тільки через `var(--…)`, кольори напряму в `*.module.css` не пишуться (CLAUDE.md §Styling). Нове значення спершу додаємо в `tokens.css`. Якщо згодом з'явиться Figma чи Pencil, токени копіюватимуть туди з цього файлу, а не навпаки.

- **Colors:** тепла пастельна палітра, `src/shared/styles/tokens.css:7-32`. Поверхні: `--color-bg`, `--color-surface`, `--color-surface-muted`, `--color-border`. Текст: `--color-text`, `--color-text-muted`, `--color-text-on-accent`. `--color-text-muted` (`#6f5f53`) дає ≥ 4.5:1 і на `--color-surface-muted` (live-qr-preview: axe знайшов 4.49:1 у попереднього `#7a6a5e`). Акценти: `--color-accent`, `--color-accent-strong` і пастелі peach, apricot, rose, butter, sage. Зворотний зв'язок: `--color-warning-*`, `--color-error-*`, `--color-focus-ring`. Межа зразка кольору: `--color-swatch-border` (`#8a7565`, ≥ 3:1 до `--color-bg`, `--color-surface` і `--color-surface-muted`, WCAG 1.4.11; додає крок 4). Самі кольори зразків — константи ядра `src/core/colors`, а не токени: це дані експорту, а не тема інтерфейсу. Кільце фокуса задано в `src/shared/styles/global.css:37`. Темної теми у v1 немає.
- **Spacing / sizing:** шкала з кроком 4px від `--space-1` до `--space-8`, `src/shared/styles/tokens.css:34-42`. Радіуси (`--radius-sm/md/lg/pill`) і тіні (`--shadow-sm/md`) задано в `src/shared/styles/tokens.css:59-67`, ширину контенту й розміри квадрата прев'ю (`--preview-size-sm` 14rem для `< 48rem`, `--preview-size-lg` 20rem для `≥ 48rem`) — у `src/shared/styles/tokens.css:72-75`.
- **Effects:** `--opacity-dimmed` (0.35) приглушує демо-код і застарілий код під смугою, `src/shared/styles/tokens.css:69-70`.
- **Typography:** системний стек `--font-family-base`, моноширинний `--font-family-mono`, розміри від `--font-size-sm` до `--font-size-xxl`, накреслення regular/medium/bold і два значення line-height, `src/shared/styles/tokens.css:44-57`. Базові стилі `body` задано в `src/shared/styles/global.css:11-20`.

## Component inventory

Спільних примітивів поки немає, `src/shared/ui/` порожня (лише `.gitkeep`). Інвентар наповнюється з першими фічами: `screens.md` спершу бере компоненти з цієї таблиці, а для нового пише `NEW: <name>` і пояснює, чому жоден наявний не підходить. Після цього `implement` додає новий компонент сюди з `file:line`. У `src/shared/ui/` компонент переїжджає лише тоді, коли він потрібен ≥2 фічам (ADR-0003).

| Component | Source (`file:line` / node / URL) | States it supports | Notes |
|---|---|---|---|
| App shell (`App`) | `src/app/App.tsx:13`, стилі `src/app/App.module.css:1`, розкладка `src/app/App.module.css:15-40` | default | Каркас сторінки: `<main>` з `--content-max-width`, по центру, з відступами `--space-6`/`--space-4`. Тримає стан редактора (`useReducer(editorReducer)`). `< 48rem`: одна колонка, прев'ю по центру; `≥ 48rem`: `grid` з двох колонок (проміжок `--space-6`), прев'ю праворуч `position: sticky`. |
| Page title | `src/app/App.tsx:41`, стилі `src/app/App.module.css:7` | default | `h1` з `--font-size-xxl` і `--font-weight-bold`. |
| Focus ring | `src/shared/styles/global.css:37` | focus-visible | Глобальне кільце фокуса `--color-focus-ring` товщиною 2px. Компоненти не прибирають `outline`, хіба що замінюють його рівноцінним. |
| ContentInput | `src/features/content-input/ContentInput.tsx:21`, стилі `src/features/content-input/ContentInput.module.css:1` | default, invalid (`too-long`) | Фіча, не примітив (потрібна одній фічі). Підпис «Text or link», `<textarea>` фіксованої висоти (4 рядки `< 48rem`, 6 рядків `≥ 48rem`) з внутрішнім скролом; автозаповнення, перевірку правопису, автовиправлення й автокапіталізацію вимкнено. Під полем завжди присутній слот пояснення з `aria-live="polite"` і зарезервованою висотою на два рядки (`src/features/content-input/ContentInput.module.css:31`): порожній без фону, заповнений — `--color-error-bg` / `--color-error-text`; поле має `aria-describedby` на слот і `aria-invalid` при помилці. |
| QrPreview | `src/features/qr-preview/QrPreview.tsx:27`, стилі `src/features/qr-preview/QrPreview.module.css:2` | `current`, `demo`, `stale`, `none` | Фіча, не примітив. Фіксований квадрат `min(100%, --preview-size-sm/lg)` з `aspect-ratio: 1`, одна обгортка `role="img"` з `aria-label` за станом («QR code for your text» / «Example QR code» / «Outdated QR code» / «No QR code»). SVG з ядра вставляється inline з `aria-hidden`. `demo`/`stale`: код з `--opacity-dimmed` під смугою на 40 % висоти (`src/features/qr-preview/QrPreview.module.css:33`; `--color-butter` «Example» / `--color-warning-bg` «Outdated»), не сканується. `none`: «No code» на `--color-surface-muted` з пунктирною рамкою. |
| DownloadActions | `src/features/download-qr/DownloadActions.tsx:27`, стилі `src/features/download-qr/DownloadActions.module.css:1` | `ready` (`current`), unavailable (`demo`, `stale`, `none`), `preparing`, `success`, `error · png-failed` | Фіча, не примітив. Під прев'ю: дві нативні `<button type="button">` «Download SVG» / «Download PNG» у `grid` з двох рівних колонок (проміжок `--space-3`), радіус `--radius-pill`, рамка 1px в обох станах (розмір не змінюється). Доступна — `--color-accent` / `--color-text-on-accent`, hover `--color-accent-strong`; недоступна — `aria-disabled="true"` (не `disabled`), `--color-surface-muted` / `--color-text-muted`, рамка `--color-border`, `cursor: not-allowed`. Під кнопками рядок стану (`aria-describedby` обох кнопок) з висотою на два рядки `--font-size-sm`: причина — `--color-text-muted`, пояснення про невдалий PNG — `--color-error-bg` / `--color-error-text`, підтвердження — `--color-text`. Окремий візуально прихований live-регіон (`aria-live="polite"`, `aria-atomic`) озвучує результат дії один раз. Кнопка лишається локальною у фічі; у `src/shared/ui` переїде, коли знадобиться другій фічі. |

## Interaction & writing conventions

- **Errors:** помилки показуються inline під своїм полем. Текст бере фіча: вона перетворює `CoreError.code` з `Result` (`src/core/result.ts`) на свій текст UI (напр. `ERROR_TEXT` у `src/features/content-input/ContentInput.tsx`); `CoreError.message` — технічний опис для розробника, на сторінці він не показується. Помилка стоїть на фоні `--color-error-bg` з текстом `--color-error-text`; поле зв'язане з помилкою через `aria-describedby`. Тостів і модальних вікон немає.
- **Readability warning:** це окремий від помилки банер біля прев'ю (`--color-warning-bg` / `--color-warning-text`) з `role="status"`. Він **ніколи не блокує** завантаження.
- **Empty states:** коли поле порожнє (або містить лише пробільні символи), прев'ю показує приглушений демо-код, що кодує адресу самої сторінки, зі смугою «Example» (QrPreview, стан `demo`). Демо-код не сканується. Усередині прев'ю дій отримання коду немає (AC-08 фічі live-qr-preview). З кроку 3 дії завантаження (DownloadActions) у неактуальних станах (`demo`, `stale`, `none`) видимі на своїх місцях, але недоступні: `aria-disabled="true"`, лишаються в порядку Tab, натискання нічого не робить, а причина стоїть у рядку під кнопками й зчитується разом із назвою кнопки через `aria-describedby`. Ілюстрацій немає.
- **Loading:** окремого стану завантаження немає. Рендер синхронний і відбувається при кожній зміні, тому спінерів і скелетонів не буде. Під час підготовки PNG (до 5 с) обидві дії завантаження стають `aria-disabled`, фокус лишається на натиснутій кнопці, спінера й тексту «готується» немає; повторні натискання нічого не запускають.
- **Validation:** живо, під час введення (on input). Прев'ю й помилка оновлюються одразу, кнопки «Submit» немає. Помилка прив'язана до свого поля. **Виняток — поле hex-коду кольору (крок 4):** перевірка після завершення введення (Enter, перехід з поля чи дотик поза полем), бо недописаний код під час набору не є помилкою (`docs/features/qr-colors/spec.md` §1, `docs/features/qr-colors/adr/0002-commit-hex-draft-on-blur-and-outside-pointerdown.md`). Пояснення про формат зникає, щойно колір застосовано будь-яким способом.
- **Microcopy tone:** коротко, дружньо й по суті, без технічного жаргону («Text is too long for a QR code», а не «Data overflow»). Мова інтерфейсу — англійська, як у наявному заголовку (`src/app/App.tsx:41`); `index.html` має `lang="en"`.
