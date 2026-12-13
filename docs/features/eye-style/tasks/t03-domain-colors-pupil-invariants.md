---
id: "T3"
title: "`src/core/colors`: ціль `pupil`, код `pupil-background`, обидва інваріанти в `applyColor`, `followModuleColor`, правила зіниці в `swapColors` / `resetColors`, `PUPIL_SWATCHES`"
layer: "domain"
deps: []
blocks: ["T6", "T21"]
acs: ["AC-03", "AC-04", "AC-06", "AC-07"]
files_hint: ["src/core/colors/pair.ts", "src/core/colors/pair.test.ts", "src/core/colors/swatches.ts", "src/core/colors/swatches.test.ts", "src/core/colors/index.ts", "src/features/colors/ColorSettings.tsx"]
owner: "Fedichkin Denis"
estimate: "M"
context_budget: "M"
status: "done"
step: "COMMIT"
---

<!-- To the executing agent: work from what is inlined here. If a slice is insufficient, ambiguous,
or contradicts the code in front of you, open the named file for the full text and follow that.
Do not invent the missing part. -->

# T3 — `src/core/colors`: ціль `pupil`, код `pupil-background`, обидва інваріанти в `applyColor`, `followModuleColor`, правила зіниці в `swapColors` / `resetColors`, `PUPIL_SWATCHES`

## Place in the sequence

- **Blocked by:** — · **Blocks:** T6 — `ColorSettings`: третя група «Pupil color», маршрутизація `pupil-background`, «дорівнює показаному», `act` на три чернетки, текст у `messages.ts` · **Wave:** 1 — Перша хвиля. Розширення `ColorTarget` ламає компіляцію `ColorSettings.tsx` (`Fields = Record<ColorTarget, FieldState>`), тож T3 і T6 — **compile-coupled pair**: обидві мають `src/features/colors/ColorSettings.tsx` у `files_hint`, `implement` серіалізує їх і може закрити одним gate + комітом.
- **Lane:** compile-coupled з T6 (спільні `src/core/colors/pair.ts`, `src/features/colors/ColorSettings.tsx`).

## Why (user story)

> **As a** відвідувач
> **I want** задати зіницям власний колір зразком, системним вибором кольору чи hex-кодом або лишити «як колір модулів»
> **So that** очі виділяються, а колір зіниці ніколи не збігається з кольором фону
>
> — `spec.md §4, US-02, verbatim` · full text: [spec.md](../spec.md)

> **As a** відвідувач
> **I want** щоб «поміняти місцями» і «скинути кольори» поводилися з кольором зіниці передбачувано
> **So that** після цих дій я отримую очікуваний код без ручного виправлення зіниці
>
> — `spec.md §4, US-03, verbatim` · full text: [spec.md](../spec.md)

Задача дає ядру правила трьох кольорів: колір зіниці ніколи не дорівнює фону, а «поміняти місцями» й «скинути кольори» поводяться з ним передбачувано.

## Inlined context

> **`src/core/colors`** — `ColorTarget = 'module' | 'background' | 'pupil'`. `applyColor` перевіряє обидва інваріанти; новий код `PUPIL_BACKGROUND = 'pupil-background'`; `followModuleColor(style)` повертає зіницю до «як колір модулів». `swapColors` і `resetColors` отримують правила зіниці (AC-06, AC-07). У `swatches.ts` з'являється `PUPIL_SWATCHES` — п'ять зразків модулів без Black.
>
> — `sad.md §5, «src/core/colors», verbatim` · full text: [sad.md](../sad.md)

> **Три кольори й два інваріанти.** Колір входить у `StyleSettings` лише через `applyColor(style, target, color)` з `target ∈ {module, background, pupil}` або через `swapColors` / `resetColors` / `followModuleColor`. Для `background` спершу перевіряється «модулі ≠ фон» (`same-colors`), потім «власна зіниця ≠ фон» (`pupil-background`). Тож при порушенні обох повертається лише `same-colors` (AC-04). Для `pupil` перевіряється «зіниця ≠ фон». Порівняння нечутливе до регістру. `swapColors`: власна зіниця, рівна старому кольору модулів, стає `null`, інакше лишається. `resetColors`: модулі `#000000`, фон `#ffffff`, `eyePupilColor: null`, форми без змін.
>
> — `sad.md §8, «Три кольори й два інваріанти», verbatim` · full text: [sad.md](../sad.md)

> `ColorTarget = 'module' | 'background' | 'pupil'`. `applyColor(style, target, color)` для `background` повертає `same-colors`, коли колір дорівнює кольору модулів. Інакше вона повертає `pupil-background`, коли колір дорівнює власному кольору зіниці. Для `pupil` вона повертає `pupil-background`, коли колір дорівнює кольору фону. Порівняння нечутливе до регістру.
>
> — `adr/0002 §Decision outcome, «Деталі», verbatim` · full text: [ADR-0002](../adr/0002-keep-pupil-color-in-colors-feature-and-check-both-invariants-in-core.md)

> `followModuleColor(style)` → `eyePupilColor: null`; цей виклик ніколи не порушує інваріант.
>
> — `adr/0002 §Decision outcome, «Деталі», verbatim` · full text: [ADR-0002](../adr/0002-keep-pupil-color-in-colors-feature-and-check-both-invariants-in-core.md)

> `swapColors`: модулі й фон обмінюються. Власна зіниця, рівна старому кольору модулів, стає `null`, тож обмін ніколи не блокується. `resetColors`: чорне на білому й `eyePupilColor: null`, форми без змін.
>
> — `adr/0002 §Decision outcome, «Деталі», verbatim` · full text: [ADR-0002](../adr/0002-keep-pupil-color-in-colors-feature-and-check-both-invariants-in-core.md)

> `PUPIL_SWATCHES` — п'ять зразків модулів без Black (Espresso, Burgundy, Rust, Olive, Plum).
>
> — `adr/0002 §Decision outcome, «Деталі», verbatim` · full text: [ADR-0002](../adr/0002-keep-pupil-color-in-colors-feature-and-check-both-invariants-in-core.md)

> «Поміняти місцями» лишає власний колір зіниці, «скинути кольори» повертає й зіницю до «як колір модулів».
>
> — `spec.md §1, «Підхід», verbatim` · full text: [spec.md](../spec.md)

> Нині `applyColor` (`pair.ts:15-28`) порівнює лише з `OTHER[target]`, `resetColors` (`pair.ts:36-42`) лишає `eyePupilColor` («shapes and `eyePupilColor` stay as they were»), `MODULE_SWATCHES` (`swatches.ts`) — Black, Espresso #2a1e16, Burgundy #7a1f2b, Rust #9a3b12, Olive #4a5a1c, Plum #4b2a4f. `ColorSettings.tsx:34-39` типізує `Fields`, `TARGETS`, `COLOR` через `ColorTarget` — мінімально адаптувати тут лише так, щоб компіляція лишилась зеленою (повна третя група — T6).
>
> — `src/core/colors/pair.ts`, `swatches.ts`, `src/features/colors/ColorSettings.tsx`, abridged · full text: the file itself

**Fallback:** insufficient or contradicted by the code → read the named file in full
([spec.md](../spec.md) · [sad.md](../sad.md) · [screens.md](../screens.md) · [adr/](../adr/)) and follow it. Do not guess.

## Data delta

No DB changes.

## API contract

Internal — no API surface.

## Acceptance criteria

### AC-03 — happy path

> **Given** прев'ю показує актуальний код, а колір зіниці — «як колір модулів»
> **When** відвідувач задає зіниці власний колір: обирає зразок, перетягує вибір у системному виборі кольору або вводить hex-код і завершує введення так само, як для кольорів кроку 4 (AC-02 кроку 4)
> **Then** зіниці всіх трьох очей одразу стають цього кольору, а рамки, крапки, фон і поле тиші не змінюються. Поки зіниця має власний колір, зміна кольору модулів її не змінює, навіть якщо власний колір збігається з кольором модулів. Вибір «як колір модулів» повертає зіницям колір модулів, і далі вони знову змінюються разом із ним; цей стан позначено як вибраний. «Як колір модулів» — перший варіант тієї самої групи з одним вибором, що й зразки кольору зіниці: вибрано завжди рівно один варіант. Поки зіниця «як колір модулів», вибрано його, і жоден зразок не позначено, навіть коли колір модулів збігається зі зразком; поле hex-коду й системний вибір кольору зіниці показують поточний колір модулів (повний запис малими літерами) і змінюються разом із ним — так само після «скинути кольори», після повернення в AC-06 і після вибору «як колір модулів». Підтвердження в полі значення, що після нормалізації дорівнює показаному, нічого не змінює й лишає «як колір модулів»; власним колір зіниці стає від іншого значення, від зразка чи від вибору в системному виборі кольору. Поки зіниця має власний колір, позначку зразка й показ hex-коду визначають ті самі правила, що й для кольорів кроку 4. Набір зразків зіниці визначає design. Демо-код і застарілий код теж малюються обраним кольором зіниці
>
> — `spec.md §5, AC-03, verbatim` · full text: [spec.md](../spec.md)

### AC-04 — domain invariant

> **Given** колір фону білий, а зіниця має власний колір «#c8553d»
> **When** відвідувач задає зіниці колір фону будь-яким способом (зокрема hex-кодом в іншому записі, як-от «#FFFFFF») або задає фону власний колір зіниці «#c8553d»
> **Then** вибір не застосовується (інваріант «колір зіниці завжди відрізняється від кольору фону», глосарій): біля поля, яке змінювали, з'являється пояснення, що колір зіниці й колір фону мають відрізнятися — саме про зіницю, а не про колір модулів, — а прев'ю й обидва завантажені файли зберігають попередні кольори. Решта правил пари кольорів — як в AC-05 кроку 4: пояснення зникає за будь-якої успішної зміни застосованого кольору зіниці чи кольору фону — зокрема коли зіниця «як колір модулів», а колір модулів змінився, і після «скинути кольори» чи «поміняти місцями», мимохідний збіг під час перетягування в системному виборі кольору прев'ю пропускає мовчки, після відмови зразки й системний вибір кольору показують застосований колір, і лише текст, набраний у полі hex-коду, лишається в полі для виправлення. Вибір «як колір модулів» ніколи не порушує цей інваріант, бо колір модулів завжди відрізняється від кольору фону. Якщо одна зміна порушує обидва інваріанти (власний колір зіниці збігається з кольором модулів, а фону задають цей колір), показується лише пояснення кроку 4 про пару «колір модулів — колір фону»; пояснення про зіницю з'являється лише тоді, коли порушено тільки інваріант зіниці
>
> — `spec.md §5, AC-04, verbatim` · full text: [spec.md](../spec.md)

### AC-06 — happy path

> **Given** колір модулів чорний, колір фону білий, а зіниця має власний колір «#c8553d»
> **When** відвідувач натискає «поміняти місцями»
> **Then** модулі й рамки очей стають білими, фон — чорним, а зіниця лишається «#c8553d». Якщо власний колір зіниці дорівнює попередньому кольору модулів, тобто після обміну збігся б із новим фоном, зіниця повертається до «як колір модулів» без пояснення; обмін ніколи не блокується через зіницю. Зіниця «як колір модулів» стає кольору нових модулів. Повторне натискання повертає модулі й фон; у випадку, коли зіниця повернулася до «як колір модулів», вигляд коду після двох обмінів той самий, що й до них, але зіниця далі слідує за кольором модулів
>
> — `spec.md §5, AC-06, verbatim` · full text: [spec.md](../spec.md)

### AC-07 — happy path

> **Given** відвідувач задав власні кольори модулів, фону й зіниці, а в полі hex-коду кольору зіниці може лишатися набраний незастосований текст
> **When** він натискає «скинути кольори» чи «поміняти місцями» або змінює будь-яку форму
> **Then** дійсний код, набраний у полі зіниці, натискання спершу застосовує як перехід з поля (AC-02 кроку 4), а потім виконує дію. «Скинути кольори» й «поміняти місцями» відкидають незастосований текст і всі пояснення біля кольорів, зокрема біля кольору зіниці, як в AC-06 і AC-07 кроку 4; зміна форми лише завершує введення, тож недійсний текст лишається в полі з поясненням про формат. «Скинути кольори» одразу робить модулі й рамки чорними, фон білим, а зіницю — «як колір модулів» (тобто чорною). Форми рамки, зіниці й крапок «скинути кольори» не змінює
>
> — `spec.md §5, AC-07, verbatim` · full text: [spec.md](../spec.md)

## Checklist

- [ ] `ColorTarget = 'module' | 'background' | 'pupil'`, `PUPIL_BACKGROUND = 'pupil-background'`; `applyColor`: `background` — спершу `same-colors`, потім `pupil-background` проти власної зіниці; `pupil` — `pupil-background` проти фону; регістронезалежно — `src/core/colors/pair.ts`
- [ ] `followModuleColor(style)` → `eyePupilColor: null`; `swapColors` — власна зіниця, рівна старому кольору модулів, стає `null`; `resetColors` — чорне на білому й `eyePupilColor: null`, форми без змін — `src/core/colors/pair.ts`
- [ ] `PUPIL_SWATCHES` (Espresso, Burgundy, Rust, Olive, Plum) — `src/core/colors/swatches.ts`; експорт — `src/core/colors/index.ts`
- [ ] Юніт-матриця — `pair.test.ts`, `swatches.test.ts`; наявний тест «resetColors лишає eyePupilColor» переписати під нове правило
- [ ] Мінімальна адаптація типів у `src/features/colors/ColorSettings.tsx`, щоб typecheck був зеленим до T6

## Edge cases

| Case | Behaviour |
|---|---|
| Фон = власна зіниця = модулі | `same-colors` (пріоритет кроку 4) |
| Зіниця `null`, фон = колір модулів | `same-colors`; інваріант зіниці не перевіряється |
| `pupil` = «#FFFFFF», фон «#ffffff» | `pupil-background` (регістр не важить) |
| Подвійний обмін, власна зіниця = старі модулі | після першого обміну `null`, після другого вигляд як до обмінів, зіниця слідує за модулями |

## Definition of Done

- [ ] Юніт-матриця `applyColor` (3 цілі × збіг із фоном, збіг з обома, без збігу, регістр), `swapColors` (зіниця `null`, власна, власна = старі модулі, подвійний обмін), `resetColors`, `followModuleColor` і `PUPIL_SWATCHES` проходить; `pnpm typecheck` зелений разом із T6 (compile-coupled pair).
- [ ] every Hard Rule inlined above still holds (чисте ядро без React/DOM, фіча не імпортує фічу, лише токени, без `style=`)
- [ ] `pnpm typecheck`, `pnpm lint`, `pnpm format:check`, `pnpm test` clean
