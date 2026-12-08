---
id: "T2"
title: "Додати `applyColor` (код `same-colors`), `swapColors` і `resetColors` у `src/core/colors`"
layer: "domain"
deps: ["T1"]
blocks: ["T9"]
acs: ["AC-05", "AC-06", "AC-07"]
files_hint: ["src/core/colors/pair.ts", "src/core/colors/pair.test.ts", "src/core/colors/index.ts"]
owner: "Fedichkin Denis"
estimate: "S"
context_budget: "M"
status: "done"
step: "COMMIT"
---

<!-- To the executing agent: work from what is inlined here. If a slice is insufficient, ambiguous,
or contradicts the code in front of you, open the named file for the full text and follow that.
Do not invent the missing part. -->

# T2 — Додати `applyColor` (код `same-colors`), `swapColors` і `resetColors` у `src/core/colors`

## Place in the sequence

- **Blocked by:** T1 — модуль `src/core/colors` з `parseHexColor` · **Blocks:** T9 — стан `ColorSettings` · **Wave:** 2.
- **Lane:** ділить `src/core/colors/index.ts` з T1 і T3 — серіалізовано (T2 і T3 між собою в будь-якому порядку).

## Why (user story)

> **As a** відвідувач
> **I want** щоб сторінка не застосовувала однаковий колір модулів і колір фону й пояснювала чому
> **So that** я не завантажу файл, на якому коду не видно
>
> — `spec.md §4, US-03, verbatim` · full text: [spec.md](../spec.md)

Задача кладе інваріант «кольори не однакові» в одну чисту функцію і дає «скинути» й «поміняти місцями», що його не порушують; також US-04 і US-05.

## Inlined context

> | Інваріант «кольори не однакові» | `applyColor` повертає `same-colors`, якщо новий колір дорівнює другому кольору без урахування регістру. `swapColors` і `resetColors` інваріант не порушують за побудовою (застосовані кольори завжди різні; стандарт — `#000000` / `#ffffff`). |
> | Колір зіниці | `swapColors` і `resetColors` змінюють лише `moduleColor` і `backgroundColor`; `eyePupilColor` лишається `null` (зіниця малюється кольором модулів). Взаємодію з інваріантом визначить крок 6 (spec §8 OQ3). |
>
> — `sad.md §8, «Інваріант», «Колір зіниці», verbatim` · full text: [sad.md](../sad.md)

> `applyColor(style, target, color): Result<StyleSettings, CoreError>` (код `same-colors`, порівняння без урахування регістру); `swapColors(style)`; `resetColors(style)`
>
> — `adr/0001, Decision outcome «Межі», abridged` · full text: [adr/0001](../adr/0001-add-colors-feature-with-pure-core-colors-module.md)

> `styleChanged` приймає повний `StyleSettings`, тож редуктор не перевіряє інваріант сам: гарантія тримається на тому, що єдиний диспатчер — фіча, яка бере стиль лише з `applyColor` / `swapColors` / `resetColors`.
>
> — `adr/0001, Consequences / Negative, verbatim` · full text: [adr/0001](../adr/0001-add-colors-feature-with-pure-core-colors-module.md)

> `StyleSettings` (`src/core/style/style.ts`): `moduleColor: HexColor`, `backgroundColor: HexColor`, `dotShape`, `eyeFrameShape`, `eyePupilShape`, `eyePupilColor: HexColor | null`; `DEFAULT_STYLE` — `#000000` / `#ffffff`, `eyePupilColor: null`.
>
> — `src/core/style/style.ts, StyleSettings + DEFAULT_STYLE, abridged`

> **Hard rules:** `src/core` imports nothing from `react`, `react-dom`, `@/app`, `@/features`, `@/shared`. · Expected failures return `Result<T, CoreError>`, never throw.
>
> — `CLAUDE.md §Structure and dependency rule, §Error handling, abridged` · full text: [CLAUDE.md](../../../../CLAUDE.md)

**Fallback:** insufficient or contradicted by the code → read the named file in full
([spec.md](../spec.md) · [sad.md](../sad.md) · [adr/](../adr/)) and follow it. Do not guess.

## Data delta

No DB changes.

## API contract

Internal — no API surface.

## Acceptance criteria

### AC-05 — domain invariant

> **Given** колір модулів «#2a1e16», колір фону білий
> **When** відвідувач обирає для фону той самий колір будь-яким способом: зразком, системним вибором кольору або hex-кодом в іншому записі, як-от «#2A1E16»
> **Then** вибір не застосовується (інваріант «колір модулів завжди відрізняється від кольору фону»): біля поля з'являється пояснення, що колір модулів і колір фону мають відрізнятися, а прев'ю й обидва завантажені файли зберігають попередню пару кольорів. Це пояснення належить парі кольорів: воно зникає за будь-якої успішної зміни будь-якого з двох кольорів (зокрема «скинути кольори» й «поміняти місцями»), а відхилений колір після цього сам не застосовується. Якщо збіг виникає мимохідь під час перетягування в системному виборі кольору, прев'ю пропускає цей проміжний колір мовчки, а пояснення з'являється лише тоді, коли відвідувач завершив вибір саме на ньому, тобто підтвердив або закрив системний вибір кольору (момент завершення визначає браузер). Так само для кольору модулів, що збігся б із кольором фону. Після відмови зразки й системний вибір кольору показують застосований колір: позначка лишається на зразку, що відповідає застосованому кольору (або жоден не позначено), а системний вибір кольору повертається до застосованого кольору. Лише текст, який відвідувач сам набрав у полі hex-коду, лишається в полі для виправлення, як в AC-04
>
> — `spec.md §5, AC-05, verbatim` · full text: [spec.md](../spec.md)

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

- [ ] `src/core/colors/pair.ts`: `type ColorTarget = 'module' | 'background'`; `applyColor(style, target, color: HexColor)` — порівнює з другим кольором через `toLowerCase()`; збіг → `err({ code: 'same-colors', … })`, інакше `ok({ ...style, [field]: color })`.
- [ ] `swapColors(style)` — міняє `moduleColor` і `backgroundColor`, решта полів без змін.
- [ ] `resetColors(style)` — `moduleColor` / `backgroundColor` з `DEFAULT_STYLE`, решта полів (форми, `eyePupilColor`) без змін.
- [ ] Експорт коду `same-colors` (константа або тип) і всього нового в `src/core/colors/index.ts`.
- [ ] `src/core/colors/pair.test.ts`: випадки з Edge cases; вхідний `style` не мутується (`Object.freeze` у тесті).

## Edge cases

| Case | Behaviour |
|---|---|
| фон ← `#2a1e16`, модулі `#2a1e16` | `err` `same-colors`, стиль не створено |
| фон ← «#2A1E16» як `HexColor` у верхньому регістрі (тип допускає `/i`) | `err` `same-colors` — порівняння без регістру |
| модулі ← колір, що дорівнює фону | `err` `same-colors` (дзеркально) |
| модулі ← той самий колір, що вже застосований | `ok` з тими самими значеннями |
| `swapColors` двічі | повертає початкову пару |
| `resetColors` на вже стандартній парі | `ok`-подібний результат з `#000000` / `#ffffff`; без помилки |
| `eyePupilColor` після swap / reset | лишається таким, як був (`null`) |

## Definition of Done

- [ ] `pnpm test src/core/colors/pair.test.ts` проходить: усі рядки Edge cases
- [ ] `swapColors` / `resetColors` не повертають `Result` з помилкою — інваріант тримається за побудовою (тест: swap будь-якої різної пари дає різну пару)
- [ ] every Hard Rule inlined above still holds
- [ ] lint + vet clean (`pnpm lint`, `pnpm typecheck`)
