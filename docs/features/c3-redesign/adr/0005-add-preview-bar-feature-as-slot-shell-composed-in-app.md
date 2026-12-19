---
status: Accepted
owner: "Fedichkin Denis"
reviewers: []
updated_at: "2026-12-19"
feature_size: "M"
ticket: ""
---

# 0005 — Додати фічу смужки прев'ю як оболонку зі слотами, яку складає App

- **Status:** Accepted
- **Date:** 2026-12-19
- **Deciders:** Fedichkin Denis (owner), Claude (design)

## Context

Смужка прев'ю (ADR-0001) показує вміст трьох наявних фіч: мініатюру коду (`qr-preview`), дію PNG (`download-qr`) і коротке попередження (`readability-warning`). Правило репозиторію забороняє фічі імпортувати іншу фічу, і ESLint це перевіряє (`docs/adr/0003-module-style-pure-core-feature-ui.md`). Крок 10 додасть у смужку лічильник місця, а наступні кроки можуть додати й інше.

## Decision drivers

- `docs/adr/0003-module-style-pure-core-feature-ui.md`: `app → features → shared/ui, core`; фіча не імпортує фічу.
- Spec AC-05…AC-07, AC-13: смужка має власну поведінку (поріг появи, накладка, доступність, повернення до картки), яку треба перевіряти окремо.
- Крок 10 (`docs/roadmap.md`): лічильник місця в смужці.

## Considered options

1. **Нова фіча-оболонка зі слотами** — `src/features/preview-bar` з розкладкою, спостереженням за квадратом і доступністю; вміст приходить слотами `ReactNode`, які `App` бере з експортів фіч.
2. **Смужка прямо в оболонці `App`** — розмітка, стилі й `IntersectionObserver` у `src/app`.
3. **Смужка всередині фічі `qr-preview`** — одна фіча володіє і карткою, і смужкою; PNG і попередження приходять слотами.

## Decision outcome

**Chosen:** варіант 1. Межу модулів не порушено, поведінку смужки тестує її власний компонентний тест, а крок 10 додасть слот, не чіпаючи інших фіч. Варіант 2 роздуває оболонку, яка в кроці 8 і так стає більшою, і змішує розкладку сторінки з поведінкою смужки. Варіант 3 дає фічі прев'ю другу причину змінюватися (розкладка телефона й прокрутка).

Правила:

- `PreviewBar` отримує `target` (ref на квадрат прев'ю в картці), слоти `thumbnail`, `action`, `warning` і колбек `onShowPreview`. Назву «Your code» рендерить сама смужка.
- Смужка не імпортує нічого з інших фіч і з `src/core`. Вона відповідає за поріг появи, накладку, `aria-hidden`, `tabindex="-1"` для інтерактивного вмісту слотів, вимір висоти слоту попередження (змінна CSS через CSSOM) і дотик до мініатюри чи попередження (виклик `onShowPreview`).
- Слоти дають фічі: `QrPreview variant="thumbnail"` (`qr-preview`), `BarPngAction` (`download-qr`, ADR-0006), `WarningSummary` (`readability-warning`). Кожен з них не має live-областей і доступних назв, бо живе в прихованому від зчитувача контейнері.
- `App` складає слоти й реалізує `onShowPreview`: прокручує до картки прев'ю й фокусує її (ADR-0001).

## Consequences

**Positive**
- Межа «фіча не імпортує фічу» лишається, і ESLint її далі перевіряє.
- Смужку можна тестувати окремо з фіктивними слотами, зокрема поріг появи й `aria-hidden`.
- Кроку 10 досить додати слот лічильника.

**Negative**
- `App` росте: складання слотів і колбек повернення до картки.
- Три фічі отримують нові експорти лише для смужки (`variant="thumbnail"`, `BarPngAction`, `WarningSummary`).

**Neutral**
- Перенесення смужки в `App` пізніше — механічне злиття двох файлів.

## Links

- Spec: [[../spec.md]] — US-03; AC-05…AC-07, AC-13
- SAD: [[../sad.md]] §5, §6
- Related ADR: [[0001-replace-phone-sticky-preview-with-overlay-preview-bar]], [[0006-share-one-download-controller-between-card-and-preview-bar]]; [[../../../adr/0003-module-style-pure-core-feature-ui]]
