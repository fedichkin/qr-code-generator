---
id: T5
title: "Створити фічу `content-input`: багаторядкове поле й зарезервований live-слот пояснення"
layer: "ui"
deps: []
blocks: ["T7", "T14"]
acs: ["AC-05", "AC-09", "AC-10", "AC-11"]
files_hint: ["src/features/content-input/"]
owner: "Fedichkin Denis"
estimate: "M"
context_budget: "M"   # measured: 76 inlined lines
status: "done"
step: "COMMIT"
---

# T5 — Створити фічу `content-input`: багаторядкове поле й зарезервований live-слот пояснення

## Place in the sequence

- **Blocked by:** — · **Blocks:** T7 — Зібрати сторінку в `App`: `useReducer(editorReducer)`, демо-код, скидання на `pageshow`, розкладка · T14 — Оновити `docs/design-system.md`: демо-код замість текст-підказки, нові компоненти й токени в інвентарі · **Wave:** 1 — без залежностей: стартує одразу, паралельно з іншими задачами хвилі 1.
- **Lane:** own lane.

## Why (user story)

> **As a** відвідувач
> **I want** бачити поруч із полем, що текст не вміщується в QR-код, і що код у прев'ю застарів
> **So that** я скорочую текст і не плутаю старий код із новим
>
> — `spec.md §4, US-03, verbatim` · full text: [spec.md](../spec.md)

Задача показує пояснення «задовгий» у зарезервованому слоті під полем, не обрізає текст і озвучує пояснення ввічливо один раз на кожну появу. Екран SCR-01, стани `default`, `empty`, `success`, `error · stale`, `error · none`.

## Inlined context

> - `ContentInput` — props `value: string`, `error: 'too-long' | null`, `onChange(value: string)`. Рендерить багаторядкове поле (`autocomplete="off"`, `spellcheck={false}`, фіксована висота з внутрішнім скролом) і завжди присутній слот пояснення під ним.
>
> — `adr/0004-split-ui-into-content-input-and-qr-preview-features.md §Decision outcome, ADR-0004, abridged` · full text: [0004-split-ui-into-content-input-and-qr-preview-features.md](../adr/0004-split-ui-into-content-input-and-qr-preview-features.md)

> | Підпис поля (`<label>`) | «Text or link» | завжди |
> | Підказка поля (`placeholder`) | «Type or paste text or a link…» | порожнє поле |
> | Пояснення в слоті | «Text is too long for a QR code. Shorten it to update the code.» | `error · stale`, `error · none` |
>
> — `screens.md §SCR-01, Мікротекст, abridged` · full text: [screens.md](../screens.md)

> - Поле — `<textarea>` фіксованої висоти з внутрішнім скролом: Enter дає перенос рядка, а не
>   надсилання форми (AC-09). Атрибути: `autocomplete="off"`, `spellcheck={false}`,
>   `autoCorrect="off"`, `autoCapitalize="off"` (AC-10), `aria-describedby` → слот пояснення.
> - Слот пояснення — завжди присутній елемент з `aria-live="polite"` і зарезервованою висотою на два
>   рядки тексту `--font-size-sm`: `min-height: calc(2 * var(--line-height-base) * var(--font-size-sm) + 2 * var(--space-2))`.
>   Порожній слот не має фону й нічого не озвучує. Текст з'являється при переході в `too-long` і
>   очищається при виході, тож озвучується один раз на кожну появу, а не на кожну клавішу (AC-11,
>   Flow 5). Заповнений слот: фон `--color-error-bg`, текст `--color-error-text`, радіус `--radius-sm`.
>
> — `screens.md §SCR-01, Поведінка й доступність, abridged` · full text: [screens.md](../screens.md)

> - `< 48rem`: … Висота поля `calc(4 * var(--line-height-base) * var(--font-size-md) + 2 * var(--space-3))`.
> - `≥ 48rem`: … Висота поля `calc(6 * var(--line-height-base) * var(--font-size-md) + 2 * var(--space-3))`.
>
> — `screens.md §SCR-01, Розкладка, abridged` · full text: [screens.md](../screens.md)

> Поле має `aria-describedby` на слот і `aria-invalid="true"` при `too-long`.
>
> — `sad.md §8, Доступність, abridged` · full text: [sad.md](../sad.md)

**Reuses:** Focus ring (`src/shared/styles/global.css:37`), токени `tokens.css`. **New:** ContentInput — у `src/shared/ui/` немає жодного поля чи inline-помилки (`screens.md` §New components).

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

**Fallback:** insufficient or contradicted by the code → read the named file in full
([spec.md](../spec.md) · [sad.md](../sad.md) · [screens.md](../screens.md) · [data-model.md](../data-model.md) · [adr/](../adr/)) and follow it. Do not guess.

## Data delta

No DB changes.

## API contract

Internal — no API surface.

## Acceptance criteria

### AC-05 — error

> **Given** прев'ю показує актуальний код
> **When** відвідувач дописує чи вставляє текст, і вміст перестає вміщуватися в QR-код
> **Then** під полем з'являється пояснення, що текст задовгий для QR-коду і його треба скоротити; прев'ю показує попередній код приглушеним із позначкою «застарілий» так, що камера телефона не розпізнає його з екрана; текст у полі не обрізається. Місце для пояснення під полем зарезервоване заздалегідь, тож його поява не зсуває ні прев'ю, ні решту сторінки.
>
> — `spec.md §5, AC-05, verbatim` · full text: [spec.md](../spec.md)

### AC-09 — domain invariant

> **Given** відвідувач увів «Привіт, світ 👋 » із пробілом у кінці
> **When** він сканує актуальний код звичайною камерою телефона
> **Then** він отримує рівно той самий текст, символ у символ: з кирилицею, емодзі та кінцевим пробілом (інваріант «рівно те, що ввели»). Поле введення багаторядкове: переноси рядків кодуються як LF, а текст іде в QR-код без Unicode-нормалізації, рівно таким, яким його тримає поле
>
> — `spec.md §5, AC-09, verbatim` · full text: [spec.md](../spec.md)

### AC-10 — authorization

> **Given** відвідувач увів вміст
> **When** він перезавантажує сторінку або інша людина відкриває її на своєму пристрої
> **Then** введеного вмісту ніде не видно: поле порожнє, прев'ю показує демо-код, а вміст не потрапив ні в адресу сторінки, ні в збережені дані браузера, ні за межі браузера. Це стосується й власних механізмів браузера: поле вимикає автозаповнення та перевірку правопису (щоб текст не потрапляв в історію підказок і в хмарну перевірку правопису), а після перезавантаження чи повернення на сторінку кнопками «Назад/Вперед» поле завжди порожнє
>
> — `spec.md §5, AC-10, verbatim` · full text: [spec.md](../spec.md)

### AC-11 — error

> **Given** відвідувач користується зчитувачем екрана
> **When** вміст стає задовгим або прев'ю змінює стан
> **Then** прев'ю має текстову назву поточного стану (актуальний код, приклад, застарілий або немає коду), а пояснення про задовгий текст озвучується ввічливо (не перериваючи поточного мовлення зчитувача) один раз на кожну появу, а не на кожну клавішу; якщо пояснення зникло й з'явилося знову, воно знову озвучується один раз. Зміни стану прев'ю самі по собі не озвучуються автоматично: їх видно з текстової назви прев'ю
>
> — `spec.md §5, AC-11, verbatim` · full text: [spec.md](../spec.md)

## Checklist

- [ ] Компонент `ContentInput({ value, error, onChange })`: `<label>` «Text or link», `<textarea>` з атрибутами з `screens.md`, `aria-describedby` на слот, `aria-invalid="true"` лише при `error === 'too-long'`, без `maxLength` — `src/features/content-input/ContentInput.tsx`
- [ ] Слот пояснення завжди в DOM з `aria-live="polite"`; текст лише при `'too-long'`, при `null` — порожній — `src/features/content-input/ContentInput.tsx`
- [ ] Стилі: фіксована висота поля (4 рядки `< 48rem`, 6 рядків `≥ 48rem`), внутрішній скрол, `resize: none`, зарезервований `min-height` слота, кольори заповненого слота — лише токени — `src/features/content-input/ContentInput.module.css`
- [ ] Експорт — `src/features/content-input/index.ts`
- [ ] Компонентні тести за роллю/підписом — `src/features/content-input/ContentInput.test.tsx`

## Edge cases

| Case | Behaviour |
|---|---|
| `error` лишається `'too-long'` між натисканнями | текст слота не змінюється й не перемонтовується, тож зчитувач не озвучує його повторно (AC-11) |
| `error`: `'too-long'` → `null` → `'too-long'` | слот очищається, потім знову заповнюється — нова поява озвучується один раз |
| Enter у полі | перенос рядка (`\n`), жодного submit |
| Вставка ≥ 1 МБ | `onChange` отримує весь текст; ні `maxLength`, ні обрізання |
| `error === null` | слот порожній, без фону, але висота зарезервована (CLS = 0) |

## Definition of Done

- [ ] `ContentInput.test.tsx` проходить: атрибути `autocomplete`/`spellcheck`/`autoCorrect`/`autoCapitalize`, `aria-invalid`, слот з `aria-live="polite"` присутній в обох станах, текст пояснення з'являється/зникає, `onChange` отримує значення з `\n`
- [ ] Компонент не імпортує інших фіч; у CSS немає жорстко заданих кольорів
- [ ] every Hard Rule inlined above still holds
- [ ] `pnpm typecheck`, `pnpm lint`, `pnpm format:check`, `pnpm test` clean (+ `pnpm test:e2e` for e2e/ui-wiring tasks)
