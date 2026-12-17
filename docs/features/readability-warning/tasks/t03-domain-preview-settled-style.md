---
id: "T3"
title: "`src/core/preview`: `EditorState.settledStyle`, `styleChanged { interim? }` оновлює `settledStyle` лише для завершеної зміни, `initialEditorState` / `reset` ставлять і зберігають його"
layer: "domain"
deps: []
blocks: ["T7"]
acs: ["AC-09", "AC-12"]
files_hint: ["src/core/preview/preview.ts", "src/core/preview/preview.test.ts", "src/core/preview/index.ts"]
owner: "Fedichkin Denis"
estimate: "S"
context_budget: "M"
status: "done"
step: "COMMIT"
---

# T3 — `src/core/preview`: завершений стиль `settledStyle`

## Place in the sequence

- **Blocked by:** — · **Blocks:** T7 — проводка в `App` · **Wave:** 1 — незалежна зміна редуктора; іде паралельно з T1 і T4.
- **Lane:** own lane.

## Why (user story)

> **As a** відвідувач
> **I want** щоб вбудовані зразки кольору не викликали попередження, розкладка не стрибала, зчитувач екрана не озвучував кожен проміжний стан, а на телефоні попередження було видно разом із прев'ю
> **So that** попередження допомагає, а не заважає налаштовувати код на будь-якому пристрої
>
> — `spec.md §4, US-05, verbatim` · full text: [spec.md](../spec.md)

Задача дає стану сторінки «завершений стиль», від якого рахується озвучування: перетягування його не змінює, а `reset` після кешу «назад/вперед» зберігає.

## Inlined context

> **`src/core/preview`** — `EditorState` отримує `settledStyle: StyleSettings`. Дія `styleChanged` отримує необов'язковий `interim: boolean`: завжди замінює `style`, а `settledStyle` — лише коли зміна не проміжна. `initialEditorState(style)` і `reset` ставлять `settledStyle = style`.
>
> — `sad.md §5, «src/core/preview», verbatim` · full text: [sad.md](../sad.md)

> `src/core/preview`: `EditorState.settledStyle`; `styleChanged { style, interim? }` завжди замінює `style`, а `settledStyle` — лише без `interim`; `initialEditorState` і `reset` ставлять `settledStyle = style`.
>
> — `adr/0003 §Decision outcome, «Деталі», verbatim` · full text: [ADR-0003](../adr/0003-announce-warning-from-settled-style-in-separate-live-region.md)

> Перехід між станами прев'ю й `reset` після кешу «назад/вперед» не змінюють `settledStyle`. Зміна форм оновлює `settledStyle`, але правило форм не бачить, тож набір `settledReasons` лишається тим самим.
>
> — `sad.md §8, «Озвучування», abridged` · full text: [sad.md](../sad.md)

> Юніт-тести `editorReducer`: `interim` не змінює `settledStyle`, завершена зміна змінює, `reset` зберігає.
>
> — `sad.md §10, QG-2 «How verify», verbatim` · full text: [sad.md](../sad.md)

> Нині `EditorState = { content, style, preview }`; `styleChanged` → `{ ...state, style: action.style }`; `reset` → `initialEditorState(state.style)`; `initialEditorState(style = DEFAULT_STYLE)` → `{ content: '', style, preview: DEMO }`. `App` викликає `initialEditorState()` і диспатчить `styleChanged` без `interim` з трьох фіч.
>
> — `src/core/preview/preview.ts`, `src/app/App.tsx`, abridged · full text: the file itself

> **Hard rule:** `src/core` imports nothing from `react`, `react-dom`, `@/app`, `@/features`, `@/shared`.
>
> — `CLAUDE.md §Structure and dependency rule, verbatim`

**Fallback:** insufficient or contradicted by the code → read the named file in full
([spec.md](../spec.md) · [sad.md](../sad.md) · [adr/](../adr/)) and follow it. Do not guess.

## Data delta

No DB changes.

## API contract

Internal — no API surface.

## Acceptance criteria

### AC-09 (US-05) — happy path

> **Given** відвідувач користується зчитувачем екрана або дивиться на прев'ю, змінюючи кольори
> **When** він перетягує вибір у системному виборі кольору так, що контраст кілька разів перетинає поріг, а потім завершує вибір (підтверджує чи закриває системний вибір кольору — момент завершення визначає браузер, як в AC-05 кроку 4); або застосовує кольори, які змінюють чи не змінюють набір причин
> **Then** видиме попередження оновлюється разом із прев'ю, але зчитувач екрана озвучує його не частіше, ніж один раз за завершену зміну: під час перетягування — нічого, а після завершення вибору — лише підсумковий стан; після застосування — лише коли з'явилося попередження, змінився набір причин або попередження зникло (про зникнення — коротко, що ризику більше немає). Новий стан завжди порівнюється з останнім озвученим (або початковим «попередження немає»): перетягування, що почалося й закінчилося без попередження, нічого не озвучує, хоч би скільки разів воно перетинало поріг. Зміна кольору, яка лишає той самий набір причин, нічого не озвучує. Оголошення ввічливе — дочікується паузи й не перериває мовлення зчитувача, як пояснення кроку 4, — і містить увесь актуальний текст попередження, а не лише додану чи прибрану причину. Поява, зміна й зникнення попередження з будь-якою кількістю причин від 1 до 4 не зсувають ні код у прев'ю, ні дії завантаження. Попередження не забирає фокус і не створює зупинки клавіатури: його текст читається зчитувачем, але Tab його не відвідує
>
> — `spec.md §5, AC-09, verbatim` · full text: [spec.md](../spec.md)

### AC-12 (US-06) — authorization

> **Given** відвідувач застосував кольори з AC-02 (видно попередження про інверсію)
> **When** він перезавантажує сторінку або відкриває її знову, зокрема інша людина на тому самому пристрої
> **Then** кольори знову чорне на білому, і попередження немає: сторінка не зберігає ні кольорів, ні факту попередження ні в адресі сторінки, ні в сховищі браузера, а перевірка правила не звертається до мережі. Акаунтів немає, тож попередження однакове для будь-якого відвідувача, і жоден відвідувач не може його вимкнути чи отримати інше правило. Якщо після «назад» чи «вперед» браузер відновлює сторінку з кешу «назад/вперед», кольори лишаються, як у кроці 4, а попередження відповідає саме цим кольорам; таке відновлене попередження зчитувач не озвучує, але його текст доступний під час навігації сторінкою
>
> — `spec.md §5, AC-12, verbatim` · full text: [spec.md](../spec.md)

Ця задача покриває частину «стан»: межа завершеної зміни (AC-09) і збереження `settledStyle` при `reset` (AC-12). Саме озвучування — T6.

## Checklist

- [ ] `src/core/preview/preview.ts` — `EditorState.settledStyle: StyleSettings`; `EditorAction` `styleChanged` отримує `interim?: boolean`; редуктор: `style` завжди, `settledStyle` лише коли `!action.interim`; `initialEditorState(style)` ставить `settledStyle: style`; `reset` → `initialEditorState(state.style)`, тобто `settledStyle = style` (як і зараз, стиль зберігається; після завершеної зміни `style === settledStyle`, тож завершений стиль не змінюється).
- [ ] `src/core/preview/index.ts` — експорт без змін, якщо типи вже реекспортовано.
- [ ] `src/core/preview/preview.test.ts` — `interim: true` змінює `style`, але не `settledStyle`; завершена зміна змінює обидва; послідовність `interim` → завершена з тим самим об'єктом `style` вирівнює `settledStyle` зі `style`; `contentChanged` не змінює `settledStyle`; після завершеної зміни `reset` лишає і `style`, і `settledStyle` тими самими; `initialEditorState()` має `settledStyle === style`.

## Edge cases

| Case | Behaviour |
|---|---|
| Кілька `interim` поспіль | `settledStyle` лишається стилем останньої завершеної зміни |
| Завершена зміна з тим самим об'єктом `style`, що вже в стані | `settledStyle` стає цим об'єктом; `style` не змінює посилання |
| `reset` під час «незавершеного» перетягування (`style ≠ settledStyle`) | `settledStyle = style` за `sad.md §5` (`reset` ставить `settledStyle = style`); `style` зберігається, як у кроці 2 |
| Зміна вмісту / стану прев'ю | `settledStyle` без змін |

## Definition of Done

- [ ] `preview.test.ts` проходить, зокрема нові випадки `interim` / завершена / `reset`; наявні тести редуктора зелені без правок.
- [ ] `pnpm typecheck` зелений: необов'язковий `interim` не ламає наявні виклики `styleChanged` у `App`.
- [ ] every Hard Rule inlined above still holds
- [ ] lint + vet clean
