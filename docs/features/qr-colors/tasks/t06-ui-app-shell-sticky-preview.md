---
id: "T6"
title: "Перевести оболонку `App` на іменовані області й sticky-прев'ю на телефоні"
layer: "ui"
deps: []
blocks: ["T11"]
acs: ["AC-09"]
files_hint: ["src/app/App.tsx", "src/app/App.module.css", "src/app/App.test.tsx", "e2e/a11y-layout.spec.ts"]
owner: "Fedichkin Denis"
estimate: "M"
context_budget: "M"
status: "done"
step: "COMMIT"
---

<!-- To the executing agent: work from what is inlined here. If a slice is insufficient, ambiguous,
or contradicts the code in front of you, open the named file for the full text and follow that.
Do not invent the missing part. -->

# T6 — Перевести оболонку `App` на іменовані області й sticky-прев'ю на телефоні

## Place in the sequence

- **Blocked by:** — · **Blocks:** T11 — підключити `ColorSettings` в `App` · **Wave:** 1 — оболонка не залежить від фічі, область `settings` поки порожня.
- **Lane:** ділить `src/app/App.tsx`, `App.module.css`, `App.test.tsx` з T11 — серіалізовано.

## Why (user story)

> **As a** відвідувач
> **I want** обирати кольори дотиком, клавіатурою чи зі зчитувачем екрана й при цьому бачити прев'ю
> **So that** вибір кольору працює на будь-якому пристрої
>
> — `spec.md §4, US-07, verbatim` · full text: [spec.md](../spec.md)

Задача тримає квадрат прев'ю видимим на телефоні, поки налаштування стилю прокручуються під ним.

## Inlined context

> Правила:
> - Області: `input`, `preview`, `settings`, `actions`. На `< 48rem` — одна колонка в цьому порядку; на `≥ 48rem` — ліворуч `input` над `settings`, праворуч `preview` над `actions`, права колонка sticky, як зараз.
> - На `< 48rem` sticky лише квадрат прев'ю з невеликим відступом і фоном `--color-bg`, без кнопок завантаження, щоб займати менше висоти (~240 px із 640).
> - Поки фокус у текстовому полі (поле hex-коду), прев'ю на телефоні перестає бути sticky (`:has(input[type="text"]:focus)`), щоб над екранною клавіатурою не закривати саме поле; AC-09 цей стан не охоплює.
> - Порядок DOM збігається з візуальним порядком телефона, тож порядок Tab лишається логічним.
>
> — `adr/0003, Decision outcome «Правила», verbatim` · full text: [adr/0003](../adr/0003-pin-preview-on-phone-with-sticky-shell-area.md)

> - `< 48rem` (телефон): одна колонка `input` → `preview` → `settings` → `actions`. Лише квадрат прев'ю (`--preview-size-sm`, без кнопок завантаження) — `position: sticky; top: 0` на фоні `--color-bg` з відступом `--space-2` зверху й знизу, приблизно 240 px із 640. Блок «Colors» і дії завантаження прокручуються під ним. Поки фокус у полі hex-коду, sticky вимкнено.
> - `≥ 48rem` (планшет і десктоп): ліва колонка — `input` над `settings`; права колонка шириною `--preview-size-lg` — `preview` над `actions`, вся права колонка sticky, як у кроці 3. Проміжок між колонками `--space-6`, між `input` і `settings` — `--space-5`.
> - Стабільність (CLS = 0, spec §6): … sticky не змінює потоку документа.
>
> — `screens.md §SCR-01, Розкладка, abridged` · full text: [screens.md](../screens.md)

> | R7. Brownfield: перехід оболонки на іменовані області (ADR-0003) змінює розкладку, яку перевіряють e2e кроків 2–3 (`a11y-layout.spec.ts`, CLS-сценарії) | Low | Задачі цього кроку переглядають ці перевірки; на `≥ 48rem` розкладка лишається тією самою |
>
> — `sad.md §11, R7, verbatim` · full text: [sad.md](../sad.md)

> Наявна оболонка: `<main className={styles.app}>` → `h1` → `.editor` (`.input` з `ContentInput`; `.preview` з `QrPreview` і `.actions` з `DownloadActions`). `.preview` на `≥ 48rem` — `position: sticky; top: var(--space-6)`. Медіазапит пишеться літералом `48rem` (CSS-змінні в media не працюють).
>
> — `src/app/App.tsx:41-60`, `src/app/App.module.css` + `docs/design-system.md §Platform posture, abridged`

> **Hard rules:** `app → features → shared/ui, core`. · Values only via CSS variables from `tokens.css`. · `editorReducer` не змінюється (sad §5).
>
> — `CLAUDE.md §Structure, §Styling` + `sad.md §5, abridged`

**Fallback:** insufficient or contradicted by the code → read the named file in full
([adr/0003](../adr/0003-pin-preview-on-phone-with-sticky-shell-area.md) · [screens.md](../screens.md) · [sad.md](../sad.md)) and follow it. Do not guess.

## Data delta

No DB changes.

## API contract

Internal — no API surface.

## Acceptance criteria

### AC-09 — happy path

> **Given** відвідувач відкрив сторінку на телефоні (Safari на iPhone або Chrome на Android) у портретній орієнтації і бачить актуальний код
> **When** він обирає зразки кольору модулів і кольору фону
> **Then** код у прев'ю видно на екрані повністю, не гортаючи сторінку, тож наслідок кожного дотику видно одразу; те саме для «скинути кольори» й «поміняти місцями». Поки відкрито екранну клавіатуру для поля hex-коду чи системний вибір кольору (панелі операційної системи поверх сторінки), код може бути закритий: ця вимога їх не охоплює. Фокус на полі hex-коду не масштабує сторінку, а автовиправлення й автоматичні великі літери в цьому полі вимкнено
>
> — `spec.md §5, AC-09, verbatim` · full text: [spec.md](../spec.md)

## Checklist

- [ ] `src/app/App.tsx`: розмітка з чотирма обгортками в порядку DOM `input` → `preview` → `settings` → `actions` (`QrPreview` і `DownloadActions` тепер у різних областях); `settings` поки порожня (`<div className={styles.settings} />`), її наповнить T11. Логіка (`useReducer`, `useMemo(renderSvg)`, `pageshow`) не змінюється.
- [ ] `src/app/App.module.css`: mobile-first `grid` з `grid-template-areas`; на `< 48rem` `.preview` — `position: sticky; top: 0; background: var(--color-bg); padding-block: var(--space-2); z-index` над налаштуваннями; правило `.app:has(input[type="text"]:focus) .preview { position: static }` (або еквівалент на `.editor`); на `≥ 48rem` — дві колонки, права (`preview` + `actions`) sticky разом, як у кроці 3 (за потреби — обгортка правої колонки з `display: contents` на телефоні).
- [ ] `src/app/App.test.tsx`: тест порядку DOM (поле вмісту → прев'ю → область налаштувань → кнопки завантаження).
- [ ] `e2e/a11y-layout.spec.ts` і CLS-сценарії кроків 2–3: прогнати; оновити лише ті перевірки, що прив'язані до старої структури `.preview` + `.actions` (sad R7). Нових перевірок AC-09 тут не писати — їх робить T15.

## Edge cases

| Case | Behaviour |
|---|---|
| `< 48rem`, прокручування вниз | квадрат прев'ю лишається вгорі; кнопки завантаження прокручуються разом із налаштуваннями |
| `< 48rem`, фокус у `textarea` поля вмісту | `:has` вибирає лише `input[type="text"]` — прев'ю лишається sticky (поле вмісту стоїть над ним) |
| `≥ 48rem` | розкладка візуально та сама, що в кроці 3: прев'ю й дії праворуч, sticky разом |
| поява пояснення в `ContentInput` | CLS = 0, як і раніше |

## Definition of Done

- [ ] `pnpm test src/app/App.test.tsx` проходить з тестом порядку DOM; наявні тести `App` не послаблено
- [ ] `pnpm test:e2e e2e/a11y-layout.spec.ts e2e/download-a11y.spec.ts` зелений (axe і CLS кроків 2–3)
- [ ] every Hard Rule inlined above still holds
- [ ] lint + vet clean (`pnpm lint`, `pnpm typecheck`)
