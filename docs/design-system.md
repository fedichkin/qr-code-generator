---
status: Living
tool: code               # figma | pencil | code — the single committed source of the design-tool choice (never sdd.local.md: that file is per-developer + gitignored)
figma_file: ""           # tool: figma → the Figma file URL/key the canon lives in; else ""
pen_file: ""             # tool: pencil → the .pen library path (e.g. docs/design/library.pen); else ""
updated_at: "2026-12-04"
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
  - `< 48rem` (телефон): одна колонка. Порядок: поле введення → прев'ю QR → налаштування стилю → кнопки завантаження.
  - `≥ 48rem` (планшет і десктоп): дві колонки. Ліворуч поле введення й налаштування, праворуч прев'ю й кнопки завантаження (прев'ю sticky, тобто лишається на екрані під час прокручування). Ширина контейнера обмежена `--content-max-width` (`src/shared/styles/tokens.css:70`).
  - Стилі пишемо mobile-first: базові правила для вузького екрана, ширший доповнюємо через `@media (min-width: 48rem)`. CSS-змінні не працюють усередині media-запитів, тому значення `48rem` записуємо літералом.

## Design tool

- **Tool:** code. `screens.md` кожної фічі містить текстові вайрфрейми в markdown. MCP для цього не потрібен, усе видно в git-diff, і для односторінкового застосунку цього вистачає.
- **Library location:** бібліотекою слугують компоненти в репозиторії: `src/shared/ui/<Primitive>/` для спільних примітивів і `src/features/<f>/` для частин сторінки. Окремого дизайн-файлу немає.

## Token source

Єдине джерело: `src/shared/styles/tokens.css` (CSS-змінні в `:root`). Компоненти беруть значення тільки через `var(--…)`, кольори напряму в `*.module.css` не пишуться (CLAUDE.md §Styling). Нове значення спершу додаємо в `tokens.css`. Якщо згодом з'явиться Figma чи Pencil, токени копіюватимуть туди з цього файлу, а не навпаки.

- **Colors:** тепла пастельна палітра, `src/shared/styles/tokens.css:7-32`. Поверхні: `--color-bg`, `--color-surface`, `--color-surface-muted`, `--color-border`. Текст: `--color-text`, `--color-text-muted`, `--color-text-on-accent`. Акценти: `--color-accent`, `--color-accent-strong` і пастелі peach, apricot, rose, butter, sage. Зворотний зв'язок: `--color-warning-*`, `--color-error-*`, `--color-focus-ring`. Кільце фокуса задано в `src/shared/styles/global.css:37`. Темної теми у v1 немає.
- **Spacing / sizing:** шкала з кроком 4px від `--space-1` до `--space-8`, `src/shared/styles/tokens.css:34-42`. Радіуси (`--radius-sm/md/lg/pill`) і тіні (`--shadow-sm/md`) задано в `src/shared/styles/tokens.css:59-67`, ширину контенту — у `src/shared/styles/tokens.css:69-70`.
- **Typography:** системний стек `--font-family-base`, моноширинний `--font-family-mono`, розміри від `--font-size-sm` до `--font-size-xxl`, накреслення regular/medium/bold і два значення line-height, `src/shared/styles/tokens.css:44-57`. Базові стилі `body` задано в `src/shared/styles/global.css:11-20`.

## Component inventory

Спільних примітивів поки немає, `src/shared/ui/` порожня (лише `.gitkeep`). Інвентар наповнюється з першими фічами: `screens.md` спершу бере компоненти з цієї таблиці, а для нового пише `NEW: <name>` і пояснює, чому жоден наявний не підходить. Після цього `implement` додає новий компонент сюди з `file:line`. У `src/shared/ui/` компонент переїжджає лише тоді, коли він потрібен ≥2 фічам (ADR-0003).

| Component | Source (`file:line` / node / URL) | States it supports | Notes |
|---|---|---|---|
| App shell (`App`) | `src/app/App.tsx:3`, стилі `src/app/App.module.css:1` | default | Каркас сторінки: `<main>` з `--content-max-width`, по центру, з відступами `--space-6`/`--space-4`. Сюди додається двоколонкова розкладка з §Platform posture. |
| Page title | `src/app/App.tsx:6`, стилі `src/app/App.module.css:7` | default | `h1` з `--font-size-xxl` і `--font-weight-bold`. |
| Focus ring | `src/shared/styles/global.css:37` | focus-visible | Глобальне кільце фокуса `--color-focus-ring` товщиною 2px. Компоненти не прибирають `outline`, хіба що замінюють його рівноцінним. |

## Interaction & writing conventions

- **Errors:** помилки показуються inline під своїм полем. Це `CoreError.message` з `Result` (`src/core/result.ts`) на фоні `--color-error-bg` з текстом `--color-error-text`; поле зв'язане з помилкою через `aria-describedby`. Тостів і модальних вікон немає.
- **Readability warning:** це окремий від помилки банер біля прев'ю (`--color-warning-bg` / `--color-warning-text`) з `role="status"`. Він **ніколи не блокує** завантаження.
- **Empty states:** коли поле порожнє, на місці прев'ю стоїть звичайний текст-підказка (`--color-text-muted`), а кнопки завантаження disabled. Ілюстрацій немає.
- **Loading:** окремого стану завантаження немає. Рендер синхронний і відбувається при кожній зміні, тому спінерів і скелетонів не буде. Якщо експорт PNG триває помітно довго, кнопка на цей час стає disabled.
- **Validation:** живо, під час введення (on input). Прев'ю й помилка оновлюються одразу, кнопки «Submit» немає. Помилка прив'язана до свого поля.
- **Microcopy tone:** коротко, дружньо й по суті, без технічного жаргону («Text is too long for a QR code», а не «Data overflow»). Мова інтерфейсу — англійська, як у наявному заголовку (`src/app/App.tsx:6`).
