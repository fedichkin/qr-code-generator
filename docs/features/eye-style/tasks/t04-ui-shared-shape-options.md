---
id: "T4"
title: "Винести групу радіокнопок-карток із `DotShapeSettings` у `src/shared/ui/ShapeOptions` з необов'язковим `headingLevel`"
layer: "ui"
deps: []
blocks: ["T7"]
acs: ["AC-12"]
files_hint: ["src/shared/ui/ShapeOptions/ShapeOptions.tsx", "src/shared/ui/ShapeOptions/ShapeOptions.module.css", "src/shared/ui/ShapeOptions/ShapeOptions.test.tsx", "src/shared/ui/ShapeOptions/index.ts", "src/features/dot-shape/DotShapeSettings.tsx", "src/features/dot-shape/DotShapeSettings.module.css"]
owner: "Fedichkin Denis"
estimate: "S"
context_budget: "M"
status: "done"
step: "COMMIT"
---

<!-- To the executing agent: work from what is inlined here. If a slice is insufficient, ambiguous,
or contradicts the code in front of you, open the named file for the full text and follow that.
Do not invent the missing part. -->

# T4 — Винести групу радіокнопок-карток із `DotShapeSettings` у `src/shared/ui/ShapeOptions` з необов'язковим `headingLevel`

## Place in the sequence

- **Blocked by:** — · **Blocks:** T7 — Нова фіча `src/features/eye-shape`: `EyeShapeSettings` («Corner eyes», дві групи `ShapeOptions`), `EyeThumbnail`, `labels.ts` · **Wave:** 1 — Перша хвиля: рефакторинг відвантаженої фічі окремою задачею до `eye-shape` (SAD R4). Блокує T7.
- **Lane:** own lane (`src/shared/ui/ShapeOptions/*`, `src/features/dot-shape/DotShapeSettings.*`).

## Why (user story)

> **As a** відвідувач
> **I want** обирати форми й колір зіниці дотиком, клавіатурою чи зі зчитувачем екрана й при цьому бачити прев'ю
> **So that** налаштування очей працюють на будь-якому пристрої
>
> — `spec.md §4, US-06, verbatim` · full text: [spec.md](../spec.md)

Задача дає обом фічам форм одну групу варіантів зі стандартною поведінкою радіокнопок.

## Inlined context

> **Новий примітив `src/shared/ui/ShapeOptions`** — `<fieldset>` із `<legend>` і нативними радіокнопками-картками: мініатюра, видима назва, позначка «✓». Його розмітку й стилі перенесено з `DotShapeSettings` без змін поведінки. Мініатюру й назви передає фіча.
>
> — `sad.md §5, «src/shared/ui/ShapeOptions», verbatim` · full text: [sad.md](../sad.md)

> **`src/features/dot-shape`** — `DotShapeSettings` рендерить `ShapeOptions` замість власної розмітки; поведінка й тести не змінюються.
>
> — `sad.md §5, «src/features/dot-shape», verbatim` · full text: [sad.md](../sad.md)

> `ShapeOptions` отримує легенду, ім'я групи, список значень, вибране значення, мініатюру й назву для кожного значення та колбек вибору. Він рендерить `<fieldset>` із нативними радіокнопками-картками. Розмітку й стилі перенесено з `DotShapeSettings` без змін поведінки.
>
> — `adr/0001 §Decision outcome, «Деталі», verbatim` · full text: [ADR-0001](../adr/0001-add-eye-shape-feature-and-extract-shape-options-to-shared-ui.md)

> **UI-примітиви.** `ShapeOptions` — перший примітив у `src/shared/ui` (≥ 2 фічі: `dot-shape`, `eye-shape`). Мініатюри й назви лишаються у фічах. `ColorField` лишається у фічі `colors`: інші фічі його не потребують.
>
> — `sad.md §8, «UI-примітиви», verbatim` · full text: [sad.md](../sad.md)

> R4. Перенесення групи варіантів у `src/shared/ui/ShapeOptions` змінює вже відвантажену фічу `dot-shape` і може зламати її поведінку чи a11y — *Mitigation:* Перенесення — окрема задача до `eye-shape`: розмітку й стилі перенесено без змін, наявні `DotShapeSettings.test.tsx` і e2e `dot-shape-*.spec.ts` мають лишатися зеленими без правок (ADR-0001)
>
> — `sad.md §11, R4, verbatim (table cells joined)` · full text: [sad.md](../sad.md)

> Тому **уточнення до `sad.md` §5** («розмітку й стилі `ShapeOptions`  перенесено з `DotShapeSettings` без змін поведінки»): `ShapeOptions` отримує необов'язковий prop  рівня заголовка легенди (`headingLevel: 2 | 3`, за замовчуванням `2`). `DotShapeSettings` його не  передає, тож його розмітка, поведінка й тести не змінюються (`sad.md` §11 R4). Це деталь розмітки,  а не архітектурне рішення.
>
> — `screens.md §Source, «Рішення власника щодо розмітки блоку очей», verbatim` · full text: [screens.md](../screens.md)

> Розмітка до перенесення — `DotShapeSettings.tsx:17-62`: `<fieldset className={styles.root}><legend><h2>Dot shape</h2></legend>`, `useId()` як `name`, на кожну форму `<input type="radio" value checked onChange>` + `<label>` з мініатюрою, назвою й `<span data-check aria-hidden>✓</span>`; стилі — `DotShapeSettings.module.css` (98 рядків). Токени лише з `src/shared/styles/tokens.css`.
>
> — `src/features/dot-shape/DotShapeSettings.tsx`, abridged · full text: the file itself

**Fallback:** insufficient or contradicted by the code → read the named file in full
([spec.md](../spec.md) · [sad.md](../sad.md) · [screens.md](../screens.md) · [adr/](../adr/)) and follow it. Do not guess.

## Data delta

No DB changes.

## API contract

Internal — no API surface.

## Acceptance criteria

### AC-12 — happy path

> **Given** відвідувач користується лише клавіатурою або зчитувачем екрана
> **When** він переходить до налаштувань кутових очей клавішею Tab і обирає форми та колір зіниці
> **Then** форми рамки й форми зіниці утворюють дві окремі групи перемикачів (стандартна поведінка групи радіокнопок, як у форми крапок кроку 5): Tab заходить у групу на вибрану форму, стрілки переходять на сусідню форму й одразу її обирають, тож прев'ю оновлюється з кожним кроком, а пробіл обирає форму у фокусі. Зчитувач називає групу («форма рамки», «форма зіниці»), назву кожної форми й стан «вибрано». Кожну форму показано статичною мініатюрою ока з видимим підписом назви: частину ока, яку обирає група (рамку чи зіницю), намальовано цією формою й виділено, друга частина квадратна й приглушена, і мініатюра не залежить від інших виборів; вибрану форму позначено не лише кольором, а мініатюри й межа кожного варіанта помітні на поверхні сторінки й намальовані кольорами інтерфейсу з дизайн-токенів, а не кольорами, які обрав відвідувач. Колір зіниці працює з клавіатури й зчитувача екрана так само, як кольори кроку 4, а варіант «як колір модулів» досяжний із клавіатури як частина групи зразків кольору зіниці (AC-03), і зчитувач називає його й стан «вибрано»
>
> — `spec.md §5, AC-12, verbatim` · full text: [spec.md](../spec.md)

## Checklist

- [ ] `ShapeOptions<T extends string>`: props `legend`, `headingLevel?: 2 | 3` (за замовчуванням 2), `values`, `selected`, `renderThumbnail(value)`, `label(value)`, `onChoose(value: string)` (сире значення — гард лишається у фічі) — `src/shared/ui/ShapeOptions/ShapeOptions.tsx`
- [ ] Перенести стилі без змін — `ShapeOptions.module.css`; `index.ts`
- [ ] `DotShapeSettings` рендерить `ShapeOptions`, гард `isDotShape` лишається в ньому — `src/features/dot-shape/DotShapeSettings.tsx`; прибрати перенесені стилі з `.module.css`
- [ ] Компонентні тести примітива — `ShapeOptions.test.tsx`

## Edge cases

| Case | Behaviour |
|---|---|
| `headingLevel` не передано | легенда з `<h2>` — розмітка `DotShapeSettings` байт у байт як до кроку |
| Повторний вибір уже вибраного | `onChoose` не має змінювати стиль (фіча відсікає `value === selected`) |
| Два варіанти в групі | колонки тієї самої ширини (`repeat(<кількість>, …)`) |

## Definition of Done

- [ ] Компонентні тести `ShapeOptions` (легенда з `h2`/`h3`, фокус на вибраній, стрілка обирає, «✓» лише на вибраній) проходять, а наявні `DotShapeSettings.test.tsx` і e2e `dot-shape-*.spec.ts` зелені без правок.
- [ ] every Hard Rule inlined above still holds (чисте ядро без React/DOM, фіча не імпортує фічу, лише токени, без `style=`)
- [ ] `pnpm typecheck`, `pnpm lint`, `pnpm format:check`, `pnpm test` clean
