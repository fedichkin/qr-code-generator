---
id: "T7"
title: "Хук `useCommitOnOutsidePointer`: завершувати введення на `pointerdown` поза полем"
layer: "ui"
deps: []
blocks: ["T8"]
acs: ["AC-02", "AC-08"]
files_hint: ["src/features/colors/useCommitOnOutsidePointer.ts", "src/features/colors/useCommitOnOutsidePointer.test.ts"]
owner: "Fedichkin Denis"
estimate: "S"
context_budget: "M"
status: "done"
step: "COMMIT"
---

<!-- To the executing agent: work from what is inlined here. If a slice is insufficient, ambiguous,
or contradicts the code in front of you, open the named file for the full text and follow that.
Do not invent the missing part. -->

# T7 — Хук `useCommitOnOutsidePointer`: завершувати введення на `pointerdown` поза полем

## Place in the sequence

- **Blocked by:** — · **Blocks:** T8 — `ColorField` (використовує хук для поля hex-коду) · **Wave:** 1.
- **Lane:** own lane.

## Why (user story)

> **As a** відвідувач
> **I want** щоб обидва завантажені файли несли рівно обрані кольори
> **So that** файл збігається з тим, що я бачу в прев'ю
>
> — `spec.md §4, US-06, verbatim` · full text: [spec.md](../spec.md)

Задача гарантує, що набраний, але не підтверджений код застосовується до `click` по будь-якій кнопці, зокрема в Safari, де `blur` до `click` може не прийти.

## Inlined context

> **Chosen:** варіант 1. `pointerdown` приходить раніше за `click` на всіх платформах. Застосування в його обробнику — дискретна подія React, тож оновлений `style` доходить до `DownloadActions` через props ще до `click`.
>
> Правила:
> - Слухач активний лише поки поле «брудне» (текст ≠ застосований колір у тому записі, який поле показує) і знімається при очищенні чи розмонтуванні.
> - `pointerdown` у самому полі hex-коду не завершує введення; дотик у порожнє місце сторінки завершує (це теж «перехід з поля»).
> - Клавіатура: до кнопки можна дійти лише через Tab, тобто через `blur`, тож окремої обробки не потрібно.
> - «Скинути кольори» й «поміняти місцями» всередині фічі додатково викликають той самий `commitDraft()` першим рядком обробника. Повторне завершення того самого тексту нічого не робить (ідемпотентно — повторний виклик не змінює результату).
>
> — `adr/0002, Decision outcome, abridged` · full text: [adr/0002](../adr/0002-commit-hex-draft-on-blur-and-outside-pointerdown.md)

> **Negative** — Глобальний слухач на `document` — місце, яке треба тестувати на зняття (розмонтування, очищення поля). jsdom не відтворює порядок фокуса Safari: компонентний тест імітує `pointerdown` + `click` без `blur`, а справжній iOS перевіряється вручну перед `ship`.
>
> — `adr/0002, Consequences, abridged` · full text: [adr/0002](../adr/0002-commit-hex-draft-on-blur-and-outside-pointerdown.md)

> Фіча слухає `pointerdown` на `document` у capture-фазі.
>
> — `sad.md §4, choice 2, abridged` · full text: [sad.md](../sad.md)

> **Hard rules:** A feature never imports another feature. · Data flows down via props, events flow up via callbacks; no global store. · Tests: Testing Library, assert user-visible behaviour.
>
> — `CLAUDE.md §Structure, §Tests, abridged` · full text: [CLAUDE.md](../../../../CLAUDE.md)

**Fallback:** insufficient or contradicted by the code → read the named file in full
([adr/0002](../adr/0002-commit-hex-draft-on-blur-and-outside-pointerdown.md) · [sad.md](../sad.md)) and follow it. Do not guess.

## Data delta

No DB changes.

## API contract

Internal — no API surface.

## Acceptance criteria

### AC-02 — happy path (фрагмент про завершення введення)

> Будь-який перехід з поля, зокрема натискання «скинути кольори», «поміняти місцями» чи дії завантаження, завершує введення: дійсний код застосовується до того, як виконається натиснута дія
>
> — `spec.md §5, AC-02, abridged` · full text: [spec.md](../spec.md)

### AC-08 — cross-context (фрагмент)

> Поки біля поля показано пояснення з AC-04 чи AC-05, файли несуть останню застосовану пару кольорів, тобто збігаються з прев'ю, а не з текстом у полі; дійсний код, набраний у полі, застосовується переходом з поля ще до завантаження (AC-02)
>
> — `spec.md §5, AC-08, abridged` · full text: [spec.md](../spec.md)

## Checklist

- [ ] `src/features/colors/useCommitOnOutsidePointer.ts`: `useCommitOnOutsidePointer(ref: RefObject<HTMLElement | null>, active: boolean, onCommit: () => void)`. Коли `active`, — `document.addEventListener('pointerdown', handler, { capture: true })`; `handler` викликає `onCommit()`, лише якщо `event.target` не всередині `ref.current`. Знімається, коли `active` стає `false`, і при розмонтуванні. Останній `onCommit` береться через ref, щоб не перевішувати слухач на кожен рендер.
- [ ] `src/features/colors/useCommitOnOutsidePointer.test.ts` (`renderHook`): випадки з Edge cases.

## Edge cases

| Case | Behaviour |
|---|---|
| `pointerdown` на кнопці поза полем, `active` | `onCommit` викликано один раз, раніше за `click` (тест: лічильник у `click`-обробнику бачить уже виклик) |
| `pointerdown` у самому полі | `onCommit` не викликано |
| `pointerdown` у порожнє місце сторінки (`document.body`) | `onCommit` викликано |
| `active = false` (поле чисте) | слухача немає, `onCommit` не викликано |
| розмонтування з `active = true` | слухач знято (подальший `pointerdown` не викликає `onCommit`) |
| `stopPropagation` у bubbling-обробнику кнопки | не заважає — слухач у capture-фазі на `document` |

## Definition of Done

- [ ] `pnpm test src/features/colors/useCommitOnOutsidePointer.test.ts` проходить: усі рядки Edge cases
- [ ] every Hard Rule inlined above still holds
- [ ] lint + vet clean (`pnpm lint`, `pnpm typecheck`)
