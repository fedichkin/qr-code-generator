---
id: T20
title: "Видалити перехідні токени v1 і звести `docs/design-system.md` до коду C3"
layer: "ui"
deps: ["T4", "T17"]
blocks: []
acs: ["AC-01"]
files_hint: ["src/shared/styles/tokens.css", "src/shared/styles/tokens.test.ts", "src/shared/styles/global.css", "docs/design-system.md"]
owner: "Fedichkin Denis"
estimate: "S"
context_budget: "M"
status: "done"
step: "COMMIT"
---

# T20 — Видалити перехідні токени v1 і звести `docs/design-system.md` до коду C3

## Place in the sequence

- **Blocked by:** T4 — Підключити Onest і Unbounded із власної збірки з preload латиниці, T17 — Підключити смужку прев'ю в `App`: слоти, повернення до картки, утримання якоря · **Blocks:** — · **Wave:** 8. Після останньої зміни стилів у T17. Паралельна з T18 і T19.
- **Lane:** own lane (перетини файлів з іншими задачами вже впорядковано через `deps`).

## Why (user story)

> **As a** відвідувач
> **I want** бачити сторінку в каноні C3: шапку-герой, картки, власні шрифти, на телефоні й на десктопі
> **So that** сторінка виглядає завершеною й викликає довіру, щоб нею ділитися
>
> — `spec.md §4, US-01, verbatim` · full text: [spec.md](../spec.md)

Кроки 9–19 починають з одного набору токенів і точного інвентаря компонентів.

## Inlined context

> **Hard rule:**
>
> | Токени | кожне значення C3 має рівно одну змінну в `src/shared/styles/tokens.css`; 0 кольорів, шрифтів, відступів і радіусів, заданих у стилях компонентів напряму, а не через змінну | юніт-перевірка відповідності `tokens.json` C3 і `tokens.css` + перевірка стилів компонентів на прямі значення в CI |
>
> — `spec.md §6, «Токени», verbatim` · full text: [spec.md](../spec.md)

> Токени v1 видаляються, а стилі всіх фіч переходять на нові назви в кроці 8.
>
> — `adr/0004-adopt-c3-token-names-verbatim-with-parity-and-raw-value-tests.md §Decision outcome, «Склад tokens.css», abridged` · full text: [0004-adopt-c3-token-names-verbatim-with-parity-and-raw-value-tests.md](../adr/0004-adopt-c3-token-names-verbatim-with-parity-and-raw-value-tests.md)

| Елемент | C3 | Крок 8 | Причина |
|---|---|---|---|
| Приглушений код | завжди сірий | кольори відвідувача, 0.35 | поведінка кроку 4 |
| Висота стрічки | ~40px | 40 % квадрата | код не має скануватися |
| Поле вмісту | росте 64→240px, без підпису | фіксована висота, видимий підпис | 0 зсуву; AC-12 |
| Попередження в картці | над діями | під діями | ADR-0002 |
| Межі зразків і пілюль | `--border` | `--border-dashed` | ≥ 3:1 |
| Допоміжна частина мініатюри форми | `--border` | `--muted` | ≥ 3:1 |
| Ціль дотику зразка | 34px | 44px, кружечок 34px | перевірка v1 |
| Група зіниці «як модулі» | прозорість 0.35 | без приглушення | у v1 вона робоча |
| Поле hex | 14px, 36px | 16px, 44px | iOS не масштабує сторінку; ціль дотику |
| Смужка прев'ю | 97px, підзаголовок | 105px, рядок стану | AC-07 |
| Підзаголовок шапки, обвідка на шапці | `--hero-sub` 4,36:1, `--ink` | ≥ 4,5:1, `--on-ink` | `sad.md` §8 |

— `screens.md §Відхилення від C3, таблиця відхилень, verbatim` · full text: [screens.md](../screens.md)

> None — усі стани складаються з наявного інвентаря (таблиця «C3 (ціль)» у `docs/design-system.md`).
> `BarPngAction`, `WarningSummary` і `QrPreview` з `variant="thumbnail"` — частини StickyPreviewBar,
> DownloadActions, WarningPanel і QRPreview, а не окремі компоненти. Після перенесення в код `implement`
> оновлює рядки цих компонентів в інвентарі з `file:line`.
>
> — `screens.md §New components, інвентар, verbatim` · full text: [screens.md](../screens.md)

**Стан коду на момент розбиття (`9e6d196`):**

- Компонентних `role="radiogroup"` / `aria-pressed` з README C3 у застосунку немає: D9 закрито, канон має це записати.

**Fallback:** якщо зрізу бракує або він суперечить коду, відкрий названий файл повністю ([spec.md](../spec.md) · [sad.md](../sad.md) · [screens.md](../screens.md) · [adr/](../adr/)) і дій за ним. Не вигадуй.

## Data delta

No DB changes.

## API contract

Internal — no API surface.

## Acceptance criteria

Межа задачі: Тут остання умова «кольори інтерфейсу — з канону C3»: значень v1 у стилях не лишається.

### AC-01 — happy path

> **Given** відвідувач відкрив сторінку на планшеті чи десктопі (двоколонкова розкладка)
> **When** сторінка завантажилася
> **Then** зверху — теракотова шапка-герой із заголовком «Make a QR code», підзаголовком «Paste a link or fill in a form, pick a look, download. Free, private, no sign-up.» і карткою поля вмісту. Під шапкою дві колонки: ліворуч картка прев'ю (прев'ю, місце попередження про читабельність, дії завантаження SVG і PNG), праворуч секція «Pick a look» з акордеонами «Colors» (відкритий) і «Shapes» і рядок «Runs in your browser. Nothing is uploaded.». Текст набрано шрифтом Onest, заголовки — Unbounded, кольори інтерфейсу — з канону C3. Перемикача мови, ряду типів вмісту, лічильника місця, плиток пресетів, акордеонів «Logo» і «Frame», блоку «Size for print», дій «Copy image» і «Share» немає ні на екрані, ні для зчитувача екрана. Смужки прев'ю на такому екрані немає
>
> — `spec.md §5, AC-01, verbatim` · full text: [spec.md](../spec.md)

## Checklist

- [x] Тест: у `src/**/*.css` немає `--v1-`. Потім прибрати блок і залишки.
- [x] `docs/design-system.md`: рядки інвентаря C3 з `file:line`, таблиця відхилень, закрите D9, розкладка C3 як поточна.
- [x] Підготувати для опису PR зведений перелік змінених тестів за видами 1–3 з тіл комітів T2, T6, T8, T10, T15 і T16.

## Edge cases

| Case | Behaviour |
|---|---|
| Токен «app» більше ніхто не використовує | видалити разом із коментарем |
| Рядок інвентаря без коду (кроки 9–19) | лишається позначеним як ціль |

## Definition of Done

- [x] У `src` немає `--v1-*`, тест це стереже
- [x] `tokens.test.ts` і `raw-values.test.ts` зелені, повний `pnpm test:e2e` зелений
- [x] Кожен компонент кроку 8 має `file:line` у каноні
- [x] Кожен Hard rule вище й далі виконується
- [x] `pnpm typecheck`, `pnpm lint`, `pnpm format:check` чисті
