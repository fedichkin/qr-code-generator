---
status: Accepted
owner: "Fedichkin Denis"
reviewers: []
updated_at: "2026-12-05"
feature_size: "M"
ticket: ""
---

# 0004 — Розділити UI на фічі `content-input` і `qr-preview`, зі станом у `src/app`

- **Status:** Accepted
- **Date:** 2026-12-05
- **Deciders:** Fedichkin Denis (owner), Claude (design, сократичний прохід)

## Context

Це перша фіча, що наповнює `src/features/`. ADR-0003 проєкту забороняє фічі імпортувати іншу фічу: спільний стан піднімається в `src/app`. Кроки 3–6 роадмапа додадуть експорт і панель стилю, які читатимуть той самий стан (вміст, стан прев'ю, налаштування стилю). Нарізка цього кроку визначає, куди вони ляжуть і чи доведеться розрізати вже написане.

## Decision drivers

- Правило залежностей `app → features → shared/ui, core` (`docs/adr/0003-module-style-pure-core-feature-ui.md`).
- Кроки 3–6 потребують знати, чи код актуальний (AC-08 як контракт для кроку 3).
- Компонентні тести за роллю й лейблом для кожної частини окремо (`CLAUDE.md` §Tests).

## Considered options

1. **Дві фічі** — `src/features/content-input` (поле + слот пояснення) і `src/features/qr-preview` (прев'ю й назва стану); стан і проводка в `src/app/App.tsx`.
2. **Одна фіча `live-preview`, стан у `App`** — поле й прев'ю в одній папці `src/features/live-preview` з одним компонентом; стан так само в `src/app`.

## Decision outcome

**Chosen:** дві фічі. Поле й прев'ю мають різні props і різні причини змінюватися (кроки 4–6 чіпають прев'ю, а не поле), тож окремі фічі тестуються й розвиваються незалежно, а крок 3 додає `export` поруч. Контракти:

- `ContentInput` — props `value: string`, `error: 'too-long' | null`, `onChange(value: string)`. Рендерить багаторядкове поле (`autocomplete="off"`, `spellcheck={false}`, фіксована висота з внутрішнім скролом) і завжди присутній слот пояснення під ним.
- `QrPreview` — props `state: PreviewState['kind']` і `svg: string | null`. Рендерить SVG, приглушення й позначку для `demo` і `stale`, порожню область того ж розміру для `none` і текстову назву стану.
- Розкладка «поле над прев'ю на телефоні, поруч на ширшому екрані» живе в `src/app/App.module.css`.

## Consequences

**Positive**
- Крок 3 додає `src/features/export` поруч, не чіпаючи цих двох фіч.
- Кожна фіча тестується ізольовано за своїми props.

**Negative**
- Більше проводки в `App` (два набори props); `App` стає місцем, де сходяться всі фічі, і з кроками 3–6 росте.

**Neutral**
- Злиття двох фіч в одну пізніше — механічне переміщення файлів; стан при цьому лишається в `src/app`.

## Links

- Spec: [[../spec.md]] AC-01…AC-11
- UX flows: [[../ux-flows.md]] SCR-01
- SAD: [[../sad.md]] §5
- Related ADR: [[0005-model-preview-states-as-pure-core-reducer]], [[../../../adr/0003-module-style-pure-core-feature-ui]]
