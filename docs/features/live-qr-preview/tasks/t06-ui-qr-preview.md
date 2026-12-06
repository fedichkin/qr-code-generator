---
id: T6
title: "Створити фічу `qr-preview`: чотири стани, смуга-приглушення й текстова назва стану"
layer: "ui"
deps: ["T4"]
blocks: ["T7", "T14"]
acs: ["AC-03", "AC-05b", "AC-08", "AC-11"]
files_hint: ["src/features/qr-preview/", "src/shared/styles/tokens.css"]
owner: "Fedichkin Denis"
estimate: "M"
context_budget: "M"   # measured: 87 inlined lines
status: "done"
step: "COMMIT"
---

# T6 — Створити фічу `qr-preview`: чотири стани, смуга-приглушення й текстова назва стану

## Place in the sequence

- **Blocked by:** T4 — Реалізувати `editorReducer` і стани `PreviewState` у `src/core/preview` · **Blocks:** T7 — Зібрати сторінку в `App`: `useReducer(editorReducer)`, демо-код, скидання на `pageshow`, розкладка · T14 — Оновити `docs/design-system.md`: демо-код замість текст-підказки, нові компоненти й токени в інвентарі · **Wave:** 3 — пропси типізовані як `PreviewState['kind']` з T4.
- **Lane:** own lane.

## Why (user story)

> **As a** відвідувач
> **I want** бачити в порожньому прев'ю демо-код із позначкою «приклад»
> **So that** я з першого погляду розумію, що тут з'явиться мій QR-код
>
> — `spec.md §4, US-02, verbatim` · full text: [spec.md](../spec.md)

Задача показує приглушений демо-код зі смугою «Example», застарілий код зі смугою «Outdated», порожній квадрат «No code» і актуальний код, кожен із текстовою назвою стану. Екран SCR-01, стани `default`, `empty`, `success`, `error · stale`, `error · none`.

## Inlined context

> - `QrPreview` — props `state: PreviewState['kind']` і `svg: string | null`. Рендерить SVG, приглушення й позначку для `demo` і `stale`, порожню область того ж розміру для `none` і текстову назву стану.
>
> — `adr/0004-split-ui-into-content-input-and-qr-preview-features.md §Decision outcome, ADR-0004, abridged` · full text: [0004-split-ui-into-content-input-and-qr-preview-features.md](../adr/0004-split-ui-into-content-input-and-qr-preview-features.md)

> **Chosen:** SVG-рядок, вставлений inline. Один рядок і для прев'ю, і для експорту, а вставка синхронна в тому ж коміті.
>
> — `adr/0006-render-svg-string-and-inject-inline.md §Decision outcome, ADR-0006, abridged` · full text: [0006-render-svg-string-and-inject-inline.md](../adr/0006-render-svg-string-and-inject-inline.md)

> - Код під смугою рендериться з `opacity: var(--opacity-dimmed)` (0.35).
> - Поверх коду — суцільна смуга на всю ширину квадрата, по вертикалі по центру, висотою 40 % сторони
>   квадрата. … Текст смуги по центру, `--font-size-lg`, `--font-weight-bold`.
> - Демо-код (`demo`): смуга `--color-butter`, текст `--color-text`, «Example».
> - Застарілий код (`stale`): смуга `--color-warning-bg`, текст `--color-warning-text`, «Outdated».
> - Немає коду (`none`): квадрат фону `--color-surface-muted` з рамкою 2px dashed `--color-border`,
>   радіус `--radius-md`, по центру текст «No code» (`--color-text-muted`, `--font-size-md`).
> - Актуальний код (`current`): квадрат фону `--color-surface`, рамка 1px solid `--color-border`,
>   радіус `--radius-md`, тінь `--shadow-sm`; … Ця ж рамка й радіус діють для `demo` і `stale`, тож перехід не змінює розміру.
>
> — `screens.md §SCR-01, Приглушення демо-коду й застарілого коду, abridged` · full text: [screens.md](../screens.md)

> | `aria-label` прев'ю (`role="img"`) | «QR code for your text» / «Example QR code» / «Outdated QR code» / «No QR code» | `current` / `demo` / `stale` / `none` |
>
> Текстова назва прев'ю ніколи не повторює вміст (spec §6.1). Вставлений `<svg>` і текст смуги мають
> `aria-hidden="true"`: доступну назву дає лише `aria-label` обгортки (`sad.md` §8).
>
> — `screens.md §SCR-01, Мікротекст + примітка, abridged` · full text: [screens.md](../screens.md)

> | `--opacity-dimmed` | `0.35` | QrPreview, стани `demo` і `stale` |
> | `--preview-size-sm` | `14rem` | QrPreview, `< 48rem` |
> | `--preview-size-lg` | `20rem` | QrPreview, `≥ 48rem` |
>
> Квадрат прев'ю `width: min(100%, var(--preview-size-sm))`, `aspect-ratio: 1` (`< 48rem`); `width: min(100%, var(--preview-size-lg))` (`≥ 48rem`).
>
> — `screens.md §SCR-01, Нові токени + Розкладка, abridged` · full text: [screens.md](../screens.md)

> Жодної дії отримання коду (кнопки «Download», «Copy», посилання) на сторінці в жодному стані немає (AC-08).
>
> — `screens.md §SCR-01, Поведінка й доступність, abridged` · full text: [screens.md](../screens.md)

**Reuses:** токени `tokens.css` (кольори, радіуси, тінь, типографіка). **New:** QrPreview + три токени вище (`screens.md` §New components).

> **Hard rules:**
>
> - A feature never imports another feature; lift shared state into `src/app`.
> - Data flows down via props, events flow up via callbacks; no global store.
>
> — `CLAUDE.md §Structure and dependency rule (ADR-0003), feature rules, verbatim` · full text: [CLAUDE.md](../../../../CLAUDE.md)

> - React components + CSS Modules (`Component.module.css`).
> - Values only via CSS variables from `src/shared/styles/tokens.css` (warm pastel palette, spacing,
>   typography, radii) — no hard-coded colors in components. No Tailwind, no CSS-in-JS.
>
> — `CLAUDE.md §Styling, styling rules, verbatim` · full text: [CLAUDE.md](../../../../CLAUDE.md)

> Вміст, схожий на розмітку чи скрипт: сторінка трактує його лише як дані для кодування й ніколи не виконує та не вбудовує як розмітку. Текстова назва прев'ю не повторює вміст «як є».
>
> — `spec.md §6.1, Abuse cases, розмітка/скрипт, verbatim` · full text: [spec.md](../spec.md)

**Fallback:** insufficient or contradicted by the code → read the named file in full
([spec.md](../spec.md) · [sad.md](../sad.md) · [screens.md](../screens.md) · [data-model.md](../data-model.md) · [adr/](../adr/)) and follow it. Do not guess.

## Data delta

No DB changes.

## API contract

Internal — no API surface.

## Acceptance criteria

### AC-03 — happy path

> **Given** відвідувач щойно відкрив сторінку
> **When** він ще нічого не ввів
> **Then** поле порожнє й містить підказку, а прев'ю показує приглушений демо-код із позначкою «приклад»; приглушений демо-код не розпізнається камерою телефона з екрана
>
> — `spec.md §5, AC-03, verbatim` · full text: [spec.md](../spec.md)

### AC-05b — error

> **Given** поле порожнє, а прев'ю показує демо-код
> **When** відвідувач одразу вставляє текст, що не вміщується в QR-код
> **Then** під полем з'являється пояснення, що текст задовгий для QR-коду, а прев'ю показує стан «немає коду» — без жодного QR-коду, бо актуального коду, який міг би застаріти, ще не було, а демо-код буває лише при порожньому вмісті
>
> — `spec.md §5, AC-05b, verbatim` · full text: [spec.md](../spec.md)

### AC-08 — cross-context

> **Given** прев'ю показує демо-код, застарілий код або стан «немає коду»
> **When** відвідувач шукає спосіб отримати код поза прев'ю
> **Then** сторінка не пропонує жодного власного способу це зробити (кнопки, копіювання): результатом відвідувача може бути лише актуальний код. У цьому кроці сторінка взагалі не має таких дій; з кроку 3 правило стає контрактом: дія завантаження в цих станах недоступна. Засоби самого браузера (знімок екрана, меню зображення) — поза межами цього AC.
>
> — `spec.md §5, AC-08, verbatim` · full text: [spec.md](../spec.md)

### AC-11 — error

> **Given** відвідувач користується зчитувачем екрана
> **When** вміст стає задовгим або прев'ю змінює стан
> **Then** прев'ю має текстову назву поточного стану (актуальний код, приклад, застарілий або немає коду), а пояснення про задовгий текст озвучується ввічливо (не перериваючи поточного мовлення зчитувача) один раз на кожну появу, а не на кожну клавішу; якщо пояснення зникло й з'явилося знову, воно знову озвучується один раз. Зміни стану прев'ю самі по собі не озвучуються автоматично: їх видно з текстової назви прев'ю
>
> — `spec.md §5, AC-11, verbatim` · full text: [spec.md](../spec.md)

## Checklist

- [ ] Додати `--opacity-dimmed`, `--preview-size-sm`, `--preview-size-lg` — `src/shared/styles/tokens.css`
- [ ] Компонент `QrPreview({ state, svg })`: обгортка `role="img"` з `aria-label` за станом; для `current`/`demo`/`stale` — вставка `svg` через `dangerouslySetInnerHTML` (рядок лише з `renderSvg` ядра); для `demo`/`stale` — смуга з текстом `aria-hidden="true"`; для `none` — «No code», без SVG — `src/features/qr-preview/QrPreview.tsx`
- [ ] Стилі чотирьох станів, фіксований квадрат з `aspect-ratio: 1` для обох брейкпойнтів, SVG на 100 % квадрата — `src/features/qr-preview/QrPreview.module.css`
- [ ] Експорт — `src/features/qr-preview/index.ts`
- [ ] Компонентні тести за роллю — `src/features/qr-preview/QrPreview.test.tsx`

## Edge cases

| Case | Behaviour |
|---|---|
| `state: 'none'` (навіть якщо `svg` не `null`) | жодного `<svg>` у DOM, лише «No code»; розмір квадрата той самий |
| Перехід між будь-якими двома станами | розмір і рамка квадрата не змінюються (CLS = 0) |
| `aria-label` у будь-якому стані | один із чотирьох фіксованих рядків, ніколи не вміст відвідувача |
| Будь-який стан | у компоненті немає `button`, `a`, `download`, контекстних дій копіювання (AC-08) |
| Смуга `demo`/`stale` | перекриває 40 % висоти по центру — менша смуга порушує вимогу «не декодується» (R3, перевіряє T13) |

## Definition of Done

- [ ] `QrPreview.test.tsx` проходить: `getByRole('img', { name })` для кожного з чотирьох станів; `svg` має `aria-hidden`; для `none` немає `svg`; у жодному стані немає ролей `button`/`link`
- [ ] Три нові токени в `tokens.css`; у CSS компонента немає жорстко заданих кольорів
- [ ] every Hard Rule inlined above still holds
- [ ] `pnpm typecheck`, `pnpm lint`, `pnpm format:check`, `pnpm test` clean (+ `pnpm test:e2e` for e2e/ui-wiring tasks)
