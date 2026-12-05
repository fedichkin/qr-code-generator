---
status: Accepted
owner: "Fedichkin Denis"
reviewers: []
updated_at: "2026-12-05"
feature_size: "M"
ticket: ""
---

# 0005 — Моделювати стани прев'ю чистим редуктором у `src/core/preview`

- **Status:** Accepted
- **Date:** 2026-12-05
- **Deciders:** Fedichkin Denis (owner), Claude (design, сократичний прохід)

## Context

Прев'ю має чотири стани (демо-код, актуальний код, застарілий код, «немає коду»), і перехід між ними залежить від історії. Задовгий вміст після актуального коду дає застарілий код (AC-05), а після порожнього поля — «немає коду» (AC-05b). Стирання всього вмісту забуває останній актуальний код (AC-06c). На цих правилах тримаються інваріанти «актуальний код відповідає полю» (AC-07) і «лише актуальний код є результатом» (AC-08, контракт для кроку 3).

## Decision drivers

- QG-1 «вірність коду полю» (sad.md §1) — інваріанти мають бути перевірені швидкими тестами без DOM (`CLAUDE.md` §Tests).
- Оновлення вмісту й стану прев'ю одним кроком ([[0003-compute-preview-synchronously-in-render]]).
- Крок 3 має отримати однозначну ознаку «код актуальний» без доступу до внутрішнього стану іншої фічі ([[0004-split-ui-into-content-input-and-qr-preview-features]]).
- Два окремі `setState` мають оновитися узгоджено; логіка в `App.tsx` тестується лише компонентними тестами в jsdom.

## Considered options

1. **Чистий редуктор у ядрі** — `src/core/preview` визначає типи станів і функцію переходу; `App` використовує її через `useReducer`.
2. **Пара `useState` в `App`** — `App` тримає вміст і останній актуальний код двома `useState`, а логіка переходів живе в обробнику `onChange` у `App.tsx`, без редуктора в ядрі.

## Decision outcome

**Chosen:** чистий редуктор у ядрі.

```ts
type PreviewState =
  | { kind: 'demo' }
  | { kind: 'current'; code: QrCode }
  | { kind: 'stale'; code: QrCode }   // останній актуальний код, вміст задовгий
  | { kind: 'none' };                 // вміст задовгий, актуального коду не було

interface EditorState { content: string; style: StyleSettings; preview: PreviewState }

type EditorAction =
  | { type: 'contentChanged'; content: string }
  | { type: 'styleChanged'; style: StyleSettings }
  | { type: 'reset' };
```

`contentChanged` кодує новий вміст через `encodeContent`. Порожній вміст дає `demo`, успіх — `current`. Помилка `too-long` після `current` чи `stale` дає `stale` з тим самим останнім кодом, а після `demo` чи `none` — `none`. Пояснення «задовгий» — похідне значення (`preview.kind` дорівнює `stale` або `none`), а не окремий стан, тож не може розійтися з прев'ю. `reset` повертає початковий стан (порожній вміст, `demo`) і використовується для AC-10.

## Consequences

**Positive**
- Кожен перехід із `ux-flows.md` — юніт-тест «стан + дія → стан» без DOM.
- TypeScript не дає дістати код зі стану `none` чи `demo`; крок 3 перевіряє лише `preview.kind === 'current'`.
- Редуктор чистий, тож подвійний виклик у `StrictMode` безпечний.

**Negative**
- Більше церемоній (типи дій, диспатч), ніж два `useState`.
- Редуктор викликає кодування, тож дорогий шлях (кодування версії 40) виконується всередині диспатчу (бюджет — [[0003-compute-preview-synchronously-in-render]]).

**Neutral**
- Демо-код не зберігається в стані: це константа, яку `App` кодує один раз при завантаженні модуля.

## Links

- Spec: [[../spec.md]] AC-04, AC-05, AC-05b, AC-06, AC-06b, AC-06c, AC-07, AC-08
- UX flows: [[../ux-flows.md]] Flow US-01…US-03
- SAD: [[../sad.md]] §5, §6
- Related ADR: [[0003-compute-preview-synchronously-in-render]], [[0004-split-ui-into-content-input-and-qr-preview-features]]
