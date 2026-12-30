---
id: T12
title: "Надати `ReadabilityWarning` вигляд WarningPanel і додати `WarningSummary`"
layer: "ui"
deps: ["T3", "T5"]
blocks: ["T15", "T17"]
acs: ["AC-06"]
files_hint: ["src/features/readability-warning/messages.ts", "src/features/readability-warning/WarningSummary.tsx", "src/features/readability-warning/WarningSummary.module.css", "src/features/readability-warning/WarningSummary.test.tsx", "src/features/readability-warning/ReadabilityWarning.tsx", "src/features/readability-warning/ReadabilityWarning.module.css", "src/features/readability-warning/index.ts"]
owner: "Fedichkin Denis"
estimate: "S"
context_budget: "M"
status: "done"
step: "COMMIT"
---

# T12 — Надати `ReadabilityWarning` вигляд WarningPanel і додати `WarningSummary`

## Place in the sequence

- **Blocked by:** T3 — Перенести токени C3 у `tokens.css` і додати тест відповідності та сканер прямих значень, T5 — Створити примітиви C3 `Button` та `Icon` у `src/shared/ui` · **Blocks:** T15 — Перебудувати оболонку `App`: картка прев'ю, дві колонки, «Pick a look», рядок про приватність, T17 — Підключити смужку прев'ю в `App`: слоти, повернення до картки, утримання якоря · **Wave:** 4. Після токенів та `Icon`. Розташування банера й правила згортання змінює T15.
- **Lane:** own lane (перетини файлів з іншими задачами вже впорядковано через `deps`).

## Why (user story)

> **As a** відвідувач
> **I want** щоб на телефоні, поки я гортаю налаштування, зверху лишалася смужка прев'ю з живою мініатюрою, дією PNG і попередженням під нею
> **So that** наслідок кожного дотику видно одразу, а завантажити можна, не гортаючи назад
>
> — `spec.md §4, US-03, verbatim` · full text: [spec.md](../spec.md)

Смужка отримає коротке попередження, а картка — панель у кольорах C3.

## Inlined context

> `ReadabilityWarning` у вигляді C3 WarningPanel і з тією самою окремою live-областю (readability-warning ADR-0003). Новий експорт `WarningSummary` — перше речення першої причини й «+N» для смужки, без live-області.
>
> — `sad.md §5, «readability-warning», abridged` · full text: [sad.md](../sad.md)

> - **WarningPanel** — `--warning-bg` / `--warning-ink`, `--radius-xl`, без тіні й без іконки, заголовок
> 15px/700, пункти 14px. Без причин слот має нульову висоту й не додає проміжку.
>
> — `screens.md §SCR-01 «Вигляд», WarningPanel, verbatim` · full text: [screens.md](../screens.md)

> - **Попередження під смужкою** — плашка з відступом 8px від смужки й 12px від країв, `--warning-bg`,
> `--radius-lg`, 14px/600, іконка `alert-circle`, позначка «+N» пілюлею праворуч. Виміряно на 360px: 59px
> для двох рядків, 79px для трьох.
>
> — `screens.md §SCR-01 «Вигляд», Попередження під смужкою, verbatim` · full text: [screens.md](../screens.md)

| Причина | Перше речення |
|---|---|
| `module-contrast` | «Modules and background are close in brightness.» |
| `inversion` | «Light modules on a dark background aren't read by every scanner.» |
| `pupil-contrast` | «Pupils and background are close in brightness.» |
| `mixed-polarity`, зіниця світліша | «Pupils are lighter than the background, but modules are darker.» |
| `mixed-polarity`, зіниця темніша | «Pupils are darker than the background, but modules are lighter.» |

— `screens.md §SCR-01 «Мікротекст», таблиця «Перше речення причини», verbatim` · full text: [screens.md](../screens.md)

**Стани екрана SCR-01, які будує чи перевіряє задача:**

| State | Trigger / condition | Components (from the inventory) | Source-ref |
|---|---|---|---|
| warning · one-reason | Застосовані кольори дають одну причину: у картці під діями з'являється панель із заголовком і причиною. Код і дії не зсуваються. Завантаження не блокується. Spec §6; ADR-0002; Flow 5 | WarningPanel | W7 |
| warning · several-reasons | 2–4 причини, кожна окремим пунктом у порядку кроку 7. Не більше одного ввічливого оголошення за завершену зміну, лише з картки. AC-06; Critical flow 1 | WarningPanel | W7 |
| bar · with-risks (phone) | Смужку видно й є причини. Одна причина — її повний текст без позначки. Дві й більше — перше речення першої причини й «+N». Причин не стало — попередження під смужкою зникає в тому самому оновленні, смужка лишається. AC-06; Critical flow 1, Flow 5 | StickyPreviewBar, WarningPanel, Icon | W8d |

— `screens.md §SCR-01, states warning · one-reason, warning · several-reasons, bar · with-risks (phone), verbatim` · full text: [screens.md](../screens.md)

**Стан коду на момент розбиття (`9e6d196`):**

- Повні тексти — у `src/features/readability-warning/messages.ts` (`TEXT`, `reasonText`). Перше речення має братися з того самого джерела, без другої копії рядків.
- Live-область `ReadabilityWarning` пишеться імперативно; її код не чіпай.

**Fallback:** якщо зрізу бракує або він суперечить коду, відкрий названий файл повністю ([spec.md](../spec.md) · [sad.md](../sad.md) · [screens.md](../screens.md) · [adr/](../adr/)) і дій за ним. Не вигадуй.

## Data delta

No DB changes.

## API contract

Internal — no API surface.

## Acceptance criteria

Межа задачі: Тут перше речення й «+N»; дотик, фокус і місце під смужкою додають T14 і T17.

### AC-06 — cross-context

> **Given** відвідувач на телефоні застосував кольори, для яких попередження про читабельність називає дві причини (інверсія модулів і низький контраст зіниці, правило кроку 7), і смужку прев'ю видно
> **When** він дивиться під смужку, торкається попередження, а потім змінює колір так, що причин стає одна
> **Then** одразу під смужкою висить попередження: перше речення першої причини повністю й позначка «+1» для решти. Дотик до попередження прокручує до картки прев'ю, де видно повне попередження з усіма причинами, а фокус переходить на картку прев'ю, як в AC-05. Коли причина лишилася одна, під смужкою видно її повний текст без позначки «+N»; коли причин не лишилося, попередження під смужкою зникає в тому самому оновленні, а смужка лишається (підтвердження «No readability risks now.» у смужці не з'являється). Зчитувач екрана, як і в кроці 7, чує не більше одного ввічливого оголошення за завершену зміну, і з одного місця: попередження в смужці не оголошується вдруге й не перериває зчитувач терміновим оголошенням, зокрема під час перетягування в системному виборі кольору. Попередження й далі ніколи не блокує завантаження
>
> — `spec.md §5, AC-06, verbatim` · full text: [spec.md](../spec.md)

## Checklist

- [x] Розділити тексти на речення й підказку так, щоб `reasonText` повертав той самий рядок, що у v1.
- [x] `WarningSummary`: 0 причин — нічого; 1 — повний текст; 2–4 — перше речення й «+N».
- [x] Кольори, радіус і шрифти WarningPanel для банера; `position` поки як у v1.
- [x] Прибрати `--v1-*` з модулів фічі.

## Edge cases

| Case | Behaviour |
|---|---|
| Одна причина | повний текст із підказкою, без «+N» |
| Чотири причини | перше речення першої й «+3» |
| Причин немає | порожньо, без «No readability risks now.» |
| Перетягування в системному виборі | підсумок іде за поточним стилем, оголошень немає |

## Definition of Done

- [x] `ReadabilityWarning.test.tsx` зелений без змін
- [x] Тест `WarningSummary` на 0, 1, 2 і 4 причини та всі перші речення дослівно
- [x] У `WarningSummary` немає live-області
- [x] Кожен Hard rule вище й далі виконується
- [x] `pnpm typecheck`, `pnpm lint`, `pnpm format:check` чисті
