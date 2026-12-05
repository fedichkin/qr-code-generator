---
id: T14
title: "Оновити `docs/design-system.md`: демо-код замість текст-підказки, нові компоненти й токени в інвентарі"
layer: "docs"
deps: ["T5", "T6", "T7"]
blocks: []
acs: ["AC-03"]
files_hint: ["docs/design-system.md", "docs/features/live-qr-preview/screens.md"]
owner: "Fedichkin Denis"
estimate: "S"
context_budget: "S"   # measured: 35 inlined lines
status: "done"
step: "COMMIT"
---

# T14 — Оновити `docs/design-system.md`: демо-код замість текст-підказки, нові компоненти й токени в інвентарі

## Place in the sequence

- **Blocked by:** T5 — Створити фічу `content-input`: багаторядкове поле й зарезервований live-слот пояснення · T6 — Створити фічу `qr-preview`: чотири стани, смуга-приглушення й текстова назва стану · T7 — Зібрати сторінку в `App`: `useReducer(editorReducer)`, демо-код, скидання на `pageshow`, розкладка · **Blocks:** — · **Wave:** 5 — чекає фактичних `file:line` з T5–T7.
- **Lane:** own lane.

## Why (user story)

> **As a** відвідувач
> **I want** бачити в порожньому прев'ю демо-код із позначкою «приклад»
> **So that** я з першого погляду розумію, що тут з'явиться мій QR-код
>
> — `spec.md §4, US-02, verbatim` · full text: [spec.md](../spec.md)

Задача приводить канон у відповідність до спеки: порожній стан — демо-код, а ContentInput, QrPreview і нові токени стають частиною інвентарю для кроків 3–7.

## Inlined context

> - **Empty states:** коли поле порожнє, на місці прев'ю стоїть звичайний текст-підказка (`--color-text-muted`), а кнопки завантаження disabled. Ілюстрацій немає.
>
> — `docs/design-system.md §Interaction & writing conventions, Empty states, verbatim` · full text: [design-system.md](../../../design-system.md)

> **Розбіжність із дизайн-каноном:** `docs/design-system.md` §Interaction & writing conventions → Empty states описує текст-підказку на місці прев'ю. Ця специфікація замінює її демо-кодом (рішення власника, 2026-12-05). Канон треба оновити, див. §8.
>
> — `spec.md §1, Розбіжність із дизайн-каноном, verbatim` · full text: [spec.md](../spec.md)

> Після цього `implement` додає новий компонент сюди з `file:line`. У `src/shared/ui/` компонент переїжджає лише тоді, коли він потрібен ≥2 фічам (ADR-0003).
>
> — `docs/design-system.md §Component inventory, правило інвентаря, abridged` · full text: [design-system.md](../../../design-system.md)

> | ContentInput (`src/features/content-input/`) | … Складається з підпису, багаторядкового поля фіксованої висоти й зарезервованого слота пояснення (`aria-live="polite"`). | pending |
> | QrPreview (`src/features/qr-preview/`) | … потрібні чотири стани (`current`, `demo`, `stale`, `none`) зі смугою-приглушенням, фіксованим квадратом і `role="img"` + `aria-label` (ADR-0004, ADR-0006). … | pending |
>
> — `screens.md §New components, ContentInput, QrPreview, abridged` · full text: [screens.md](../screens.md)

Нові токени: `--opacity-dimmed` 0.35, `--preview-size-sm` 14rem, `--preview-size-lg` 20rem (`screens.md` §SCR-01 «Нові токени», abridged). Документ українською, як решта `docs/`.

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

## Checklist

- [ ] §Interaction & writing conventions → Empty states: приглушений демо-код зі смугою «Example» (кодує адресу сторінки); дій отримання коду в неактуальних станах немає (AC-08) — `docs/design-system.md`
- [ ] §Component inventory: рядки ContentInput і QrPreview з `file:line`, станами й нотатками; App shell — двоколонкова розкладка з `file:line` у `App.module.css` — `docs/design-system.md`
- [ ] §Token source: згадати три нові токени — `docs/design-system.md`
- [ ] У `screens.md` §New components змінити `pending` на `yes` — `docs/features/live-qr-preview/screens.md`

## Edge cases

| Case | Behaviour |
|---|---|
| `file:line` після злиття T5–T7 змістився | брати рядки з фактичного коду на момент задачі, а не з цього файлу |
| Кнопки завантаження з §Platform posture | лишаються в каноні як майбутні (крок 3); не видаляти |

## Definition of Done

- [ ] `docs/design-system.md` описує демо-код у §Empty states і має рядки ContentInput та QrPreview з чинними `file:line`; `pnpm format:check` зелений
- [ ] `screens.md` §New components: обидва компоненти позначені як зареєстровані
- [ ] every Hard Rule inlined above still holds
- [ ] `pnpm typecheck`, `pnpm lint`, `pnpm format:check`, `pnpm test` clean (+ `pnpm test:e2e` for e2e/ui-wiring tasks)
