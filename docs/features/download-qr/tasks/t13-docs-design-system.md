---
id: T13
title: "Зареєструвати `DownloadActions` у дизайн-каноні й замінити `disabled` на `aria-disabled` у конвенціях"
layer: "docs"
deps: ["T7"]
blocks: []
acs: ["AC-04", "AC-08"]
files_hint: ["docs/design-system.md", "docs/features/download-qr/screens.md", "docs/features/live-qr-preview/test-plan.md"]
owner: "Fedichkin Denis"
estimate: "S"
context_budget: "S"
status: "done"
step: "COMMIT"
---

# T13 — Зареєструвати `DownloadActions` у дизайн-каноні й замінити `disabled` на `aria-disabled` у конвенціях

## Place in the sequence

- **Blocked by:** T7 — Підключити `DownloadActions` в `App` (компонент у фінальній формі) · **Blocks:** — · **Wave:** 5, паралельно з T8 і T11.
- **Lane:** own lane.

## Why (user story)

> **As a** відвідувач
> **I want** щоб завантаження було недоступне, поки в прев'ю демо-код, застарілий код чи «немає коду», і щоб сторінка пояснювала чому
> **So that** я ніколи не збережу код, який не кодує мій текст
>
> — `spec.md §4, US-03, verbatim` · full text: [spec.md](../spec.md)

Задача прибирає розбіжність канону з фічею, щоб наступні кроки (4–7) будували недоступні дії так само.

## Inlined context

> - **Loading:** окремого стану завантаження немає. … Якщо експорт PNG триває помітно довго, кнопка на цей час стає disabled.
> - **Empty states:** … з кроку 3 кнопки завантаження в цих станах недоступні.
>
> — `docs/design-system.md §Interaction & writing conventions, Loading + Empty states, abridged` · full text: [design-system.md](../../../design-system.md)

> | DownloadActions (`src/features/download-qr/`) | … Під час реєстрації `implement` також оновлює канон §Interaction & writing conventions (Empty states, Loading): `aria-disabled` у порядку Tab + рядок під кнопками замість `disabled` (spec §8 OQ3, `sad.md` §11 R5). | pending |
>
> — `screens.md §New components, DownloadActions, abridged` · full text: [screens.md](../screens.md)

> | R4. … AC-08 у `docs/features/live-qr-preview/test-plan.md` і `screens.md` | Low | Задачі цього кроку переписують перевірку … |
>
> — `sad.md §11, R4, abridged` · full text: [sad.md](../sad.md)

**Fallback:** insufficient or contradicted by the code → read the named file in full
([sad.md](../sad.md) · [screens.md](../screens.md) · [design-system.md](../../../design-system.md)) and follow it. Do not guess.

## Data delta

No DB changes.

## API contract

Internal — no API surface.

## Acceptance criteria

### AC-04 — cross-context

> **Given** прев'ю показує демо-код, застарілий код або стан «немає коду» (стани кроку 2)
> **When** відвідувач шукає, як завантажити код
> **Then** обидві дії видимі на своїх місцях, але недоступні, а поруч пояснено причину: «спершу введіть текст» для демо-коду та «скоротіть текст» для застарілого коду й для стану «немає коду» (в обох текст задовгий). Тексти в лапках тут і в AC-08, AC-09 передають зміст; точні англійські тексти інтерфейсу визначає §8 (питання про дизайн-канон). Щойно прев'ю знову показує актуальний код, дії стають доступні, а розкладка сторінки не зсувається
>
> — `spec.md §5, AC-04, verbatim` · full text: [spec.md](../spec.md)

### AC-08 — happy path

> … У недоступному стані дії лишаються в порядку Tab; натискання недоступної дії мишею, Enter чи пробілом нічого не робить і нічого не озвучує, а причину недоступності зчитувач читає разом із назвою кнопки, щойно на неї потрапляє фокус
>
> — `spec.md §5, AC-08, abridged (the clause this task documents)` · full text: [spec.md](../spec.md)

## Checklist

- [ ] `docs/design-system.md` §Component inventory — рядок `DownloadActions` (`src/features/download-qr/`, локальна кнопка, переїде в `src/shared/ui`, коли знадобиться другій фічі).
- [ ] `docs/design-system.md` §Interaction & writing conventions: **Loading** — під час підготовки PNG обидві дії `aria-disabled`, фокус лишається, спінера немає; **Empty states** — дії завантаження в `demo` / `stale` / `none` видимі, `aria-disabled` у порядку Tab, причина в рядку під кнопками (`aria-describedby`). Слово «disabled» як атрибут прибрати.
- [ ] `docs/features/download-qr/screens.md` §New components — `pending` → `yes`.
- [ ] `docs/features/live-qr-preview/test-plan.md` — до рядків AC-08 додати примітку «з кроку 3 (download-qr) page-wide перевірка звужена до прев'ю; див. `e2e/a11y-layout.spec.ts`» (рядки не видаляти — історія кроку 2).
- [ ] `pnpm format` для змінених markdown.

## Edge cases

| Case | Behaviour |
|---|---|
| інші місця канону з «disabled» | лишити, якщо не стосуються дій завантаження; змінювати лише Loading і Empty states |

## Definition of Done

- [ ] `grep -n "disabled" docs/design-system.md` не знаходить правила «кнопка стає disabled» для дій завантаження; `DownloadActions` є в інвентарі; `screens.md` позначає компонент зареєстрованим
- [ ] `pnpm format:check` зелений
