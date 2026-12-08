---
id: "T10"
title: "Дії «Reset colors» і «Swap colors» у `ColorSettings` зі «спершу застосувати, потім дія»"
layer: "ui"
deps: ["T9"]
blocks: ["T11"]
acs: ["AC-06", "AC-07"]
files_hint: ["src/features/colors/ColorSettings.tsx", "src/features/colors/ColorSettings.module.css", "src/features/colors/ColorSettings.test.tsx"]
owner: "Fedichkin Denis"
estimate: "S"
context_budget: "M"
status: "done"
step: "COMMIT"
---

<!-- To the executing agent: work from what is inlined here. If a slice is insufficient, ambiguous,
or contradicts the code in front of you, open the named file for the full text and follow that.
Do not invent the missing part. -->

# T10 — Дії «Reset colors» і «Swap colors» у `ColorSettings` зі «спершу застосувати, потім дія»

## Place in the sequence

- **Blocked by:** T9 — стан `ColorSettings` · **Blocks:** T11 — підключення в `App` · **Wave:** 5.
- **Lane:** ділить `ColorSettings.*` з T9 — серіалізовано.

## Why (user story)

> **As a** відвідувач
> **I want** одним дотиком повернути чорні модулі на білому фоні
> **So that** я швидко виходжу з невдалої комбінації
>
> — `spec.md §4, US-04, verbatim` · full text: [spec.md](../spec.md)

> **As a** відвідувач
> **I want** одним дотиком поміняти місцями колір модулів і колір фону
> **So that** я швидко пробую інверсію
>
> — `spec.md §4, US-05, verbatim` · full text: [spec.md](../spec.md)

Задача додає дві допоміжні дії під групами кольору.

## Inlined context

> **Critical flow 4:** «скинути кольори» й «поміняти місцями» (AC-06, AC-07) — той самий шлях, що Flow 1 після `commitDraft()`, з `resetColors` / `swapColors` замість `applyColor`; гілки відмови немає.
>
> — `sad.md §6, Critical flow 4, verbatim` · full text: [sad.md](../sad.md)

> opt у полі є незастосований текст: розібрати текст і застосувати колір до свого поля — дійсний код, що відрізняється від другого кольору → новий стиль стає базою для дії; порожньо, хибний формат або same-colors → база — попередня застосована пара, текст і пояснення дія відкине. Потім `resetColors` або `swapColors`; прев'ю й обидва поля показують нову пару, незастосований текст і всі пояснення відкинуто.
>
> — `sad.md §6, Flow 4, abridged` · full text: [sad.md](../sad.md)

> «Скинути кольори» й «поміняти місцями» всередині фічі додатково викликають той самий `commitDraft()` першим рядком обробника. Повторне завершення того самого тексту нічого не робить (ідемпотентно).
>
> — `adr/0002, Decision outcome «Правила», abridged` · full text: [adr/0002](../adr/0002-commit-hex-draft-on-blur-and-outside-pointerdown.md)

> `success · reset` / `success · swapped`: … Фокус лишається на кнопці. Окремого підтвердження чи озвучення немає: результат видно в прев'ю й полях. Розкладка не зсувається. «Reset colors» і «Swap colors» — нативні `<button type="button">`, завжди доступні. Вигляд: `grid` з двох рівних колонок, проміжок `--space-3`; фон `--color-surface`, текст `--color-text`, рамка 1px `--color-border`, радіус `--radius-pill`, `--font-size-md`, `--font-weight-medium`, відступи `--space-3` / `--space-4`; hover — `--color-surface-muted`. Між другою групою й рядком дій `--space-4`.
>
> — `screens.md §SCR-01, стани success · reset / swapped, Поведінка, Вигляд, abridged` · full text: [screens.md](../screens.md)

> **Hard rules:** стиль для `onStyleChange` — лише з `applyColor` / `swapColors` / `resetColors` (ADR-0001). · Values only via `tokens.css` variables. · A feature never imports another feature.
>
> — `adr/0001, Consequences` + `CLAUDE.md §Styling, §Structure, abridged`

**Fallback:** insufficient or contradicted by the code → read the named file in full
([sad.md](../sad.md) · [screens.md](../screens.md) · [adr/0002](../adr/0002-commit-hex-draft-on-blur-and-outside-pointerdown.md)) and follow it. Do not guess.

## Data delta

No DB changes.

## API contract

Internal — no API surface.

## Acceptance criteria

### AC-06 — happy path

> **Given** відвідувач задав будь-які кольори, а в одному з полів hex-коду лишився незастосований текст із поясненням (AC-04 чи AC-05)
> **When** він натискає «скинути кольори»
> **Then** модулі одразу стають чорними, фон білим, поля показують «#000000» і «#ffffff», а незастосований текст і всі пояснення біля кольорів відкидаються. Дійсний код, набраний у полі, натискання спершу застосовує як перехід з поля (AC-02), а потім скидає. Якщо кольори вже стандартні, самі кольори не змінюються, але незастосований текст і пояснення так само відкидаються, а поля показують «#000000» і «#ffffff»; нового пояснення натискання не показує
>
> — `spec.md §5, AC-06, verbatim` · full text: [spec.md](../spec.md)

### AC-07 — happy path

> **Given** колір модулів A і колір фону B застосовані, а в полі hex-коду може лишатися незастосований текст
> **When** відвідувач натискає «поміняти місцями»
> **Then** модулі одразу стають кольору B, а фон кольору A; незастосований текст і пояснення біля кольорів відкидаються. Дійсний код, набраний у полі, натискання спершу застосовує як перехід з поля (AC-02), і міняються місцями вже застосовані кольори, і поля показують нові застосовані кольори. Повторне натискання повертає A на B. Ця дія ніколи не створює однакових кольорів, бо застосовані кольори завжди різні (AC-05)
>
> — `spec.md §5, AC-07, verbatim` · full text: [spec.md](../spec.md)

## Checklist

- [ ] `src/features/colors/ColorSettings.tsx`: дві `<button type="button">` «Reset colors» і «Swap colors» після груп. Обробник: `const base = commitDrafts() ?? style` (новий стиль зі завершення, бо prop `style` у тому самому обробнику ще старий) → `onStyleChange(resetColors(base))` / `onStyleChange(swapColors(base))` → `draft = null` і `message = null` в обох полях.
- [ ] `src/features/colors/ColorSettings.module.css`: рядок дій за «Вигляд».
- [ ] `src/features/colors/ColorSettings.test.tsx`: випадки з Edge cases; `pointerdown` на кнопці без `blur`, потім `click` (імітація Safari, ADR-0002).

## Edge cases

| Case | Behaviour |
|---|---|
| у полі модулів набрано дійсний «#7a1f2b», клік «Swap colors» | спершу застосовано `#7a1f2b`, потім обмін: модулі = старий фон, фон = `#7a1f2b` |
| у полі фону «orange» + пояснення, «Reset colors» | `#000000` / `#ffffff`, «orange» і пояснення відкинуто |
| набраний код, що дорівнює другому кольору, потім «Swap colors» | завершення дає `same-colors`, база — попередня пара; обмін виконано, текст і пояснення відкинуто |
| кольори вже стандартні, «Reset colors» | пара та сама, поля «#000000» / «#ffffff», нового пояснення немає |
| «Swap colors» двічі | початкова пара |
| фокус після натискання | лишається на кнопці |
| Enter / пробіл на кнопці (клавіатура) | та сама поведінка; до кнопки дійшли через Tab — `blur` поля вже завершив введення |

## Definition of Done

- [ ] `pnpm test src/features/colors/ColorSettings.test.tsx` проходить: усі рядки Edge cases, зокрема `pointerdown` + `click` без `blur`
- [ ] every Hard Rule inlined above still holds
- [ ] lint + vet clean (`pnpm lint`, `pnpm typecheck`)
