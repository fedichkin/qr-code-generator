---
id: "T5"
title: "Нова фіча `readability-warning`: `messages.ts` (тексти за видом і боком) і видимий банер `ReadabilityWarning` — `<section>` з `<h2>` і списком причин, без live-області, фокусу й зупинки Tab"
layer: "ui"
deps: ["T2"]
blocks: ["T6"]
acs: ["AC-01", "AC-02", "AC-03"]
files_hint: ["src/features/readability-warning/messages.ts", "src/features/readability-warning/ReadabilityWarning.tsx", "src/features/readability-warning/ReadabilityWarning.module.css", "src/features/readability-warning/ReadabilityWarning.test.tsx", "src/features/readability-warning/index.ts"]
owner: "Fedichkin Denis"
estimate: "M"
context_budget: "M"
status: "done"
step: "COMMIT"
---

# T5 — Фіча `readability-warning`: тексти й видимий банер

## Place in the sequence

- **Blocked by:** T2 — тип `ReadabilityReason` · **Blocks:** T6 — прихована область оголошень · **Wave:** 3 — потребує типу причин з T2.
- **Lane:** спільні `ReadabilityWarning.tsx` / `.test.tsx` / `.module.css` з T6 і T8 — серіалізовано (T5 → T6 → T8).

## Why (user story)

> **As a** відвідувач
> **I want** щоб попередження називало кожну причину простими словами — модулі, зіниця чи інверсія — і підказувало, що змінити
> **So that** я виправляю саме той колір, що заважає, а не перефарбовую все навмання
>
> — `spec.md §4, US-02, verbatim` · full text: [spec.md](../spec.md)

Задача дає видимий банер: заголовок і по одному пункту на причину з підказкою, яка залежить від боку кольору.

## Inlined context

> 1. **Видимий банер** — `<section aria-labelledby>` з `<h2>` «Some scanners may not read this code» і списком причин (одна причина = один `<li>` з реченням причини й реченням підказки). Банер рендериться лише за ≥ 1 причини. Це звичайний текст: без `role="status"` і `aria-live`, без фокусу, без зупинки Tab, без кнопки «закрити». Причини йдуть у сталому порядку `module-contrast` → `inversion` → `pupil-contrast` → `mixed-polarity`, кожна один раз. Банер показує `reasons` від `style`, тобто оновлюється наживо, зокрема під час перетягування.
>
> — `screens.md SCR-01, «Видимий банер», verbatim` · full text: [screens.md](../screens.md)

> | Заголовок банера (`<h2>`, доступна назва `<section>`) | «Some scanners may not read this code» |
> | `module-contrast`, модулі темніші за фон (і однакова яскравість) | «Modules and background are close in brightness. Darken the modules, lighten the background or reset colors.» |
> | `module-contrast`, модулі світліші за фон | «Modules and background are close in brightness. Lighten the modules, darken the background or reset colors.» |
> | `inversion` | «Light modules on a dark background aren't read by every scanner. Swap colors or make the modules darker.» |
> | `pupil-contrast`, зіниця темніша за фон (і однакова яскравість) | «Pupils and background are close in brightness. Darken the pupils or choose Same as module color.» |
> | `pupil-contrast`, зіниця світліша за фон | «Pupils and background are close in brightness. Lighten the pupils or choose Same as module color.» |
> | `mixed-polarity`, зіниця світліша за фон | «Pupils are lighter than the background, but modules are darker. Make both darker or both lighter.» |
> | `mixed-polarity`, зіниця темніша за фон | «Pupils are darker than the background, but modules are lighter. Make both darker or both lighter.» |
>
> Тексти фіксовані: без чисел контрасту, hex-кодів і введеного відвідувачем. Усі живуть у `src/features/readability-warning/messages.ts` як `Record` за видом і боком, щоб новий вид причини компілятор показав і тут. Тести шукають так: `getByRole('region', { name: 'Some scanners may not read this code' })`, `within(region).getAllByRole('listitem')`
>
> — `screens.md SCR-01, «Мікротекст», abridged (колонка «Where» і рядки оголошень опущено — вони в T6)` · full text: [screens.md](../screens.md)

> - Список причин — `<ul role="list">` (`role` повертає семантику списку у VoiceOver Safari, коли `list-style: none`).
> - Банер не має `role="status"`, `aria-live`, `tabindex`, кнопок і посилань. Поява банера не змінює `document.activeElement`.
> - Банер: фон `--color-warning-bg`, текст `--color-warning-text`, рамка 1px `--color-border`, `--radius-md`, тінь `--shadow-md` […], внутрішні відступи `--space-3`.
> - Заголовок `<h2>`: `--font-size-sm`, `--font-weight-bold`, `--line-height-base`, `margin: 0`, відступ знизу `--space-2`.
> - Причини: `--font-size-sm`, `--font-weight-regular`, `--line-height-base` (21 px), `list-style: none`, без відступу зліва, між пунктами `--space-2`.
> - Поява й зникнення без анімації […] (CLS = 0).
>
> — `screens.md SCR-01, «Поведінка й доступність», «Вигляд», abridged` · full text: [screens.md](../screens.md)

> Фіча `readability-warning` має лише тексти й розмітку; рішень про ризик вона не приймає.
>
> — `adr/0001 §Decision outcome, «Деталі», verbatim` · full text: [ADR-0001](../adr/0001-add-readability-warning-feature-with-pure-core-readability-module.md)

> **Hard rule:** Values only via CSS variables from `src/shared/styles/tokens.css` […] — no hard-coded colors in components. No Tailwind, no CSS-in-JS. · A feature never imports another feature. · Текст попередження складається із закритого набору причин і підказок і не містить введених відвідувачем значень.
>
> — `CLAUDE.md §Styling, §Structure, verbatim` + `spec.md §6.1, AuthZ/AuthN impact, verbatim`

**Fallback:** insufficient or contradicted by the code → read the named file in full
([spec.md](../spec.md) · [sad.md](../sad.md) · [screens.md](../screens.md) · [adr/](../adr/)) and follow it. Do not guess.

## Data delta

No DB changes.

## API contract

Internal — no API surface.

## Acceptance criteria

### AC-01 (US-01) — happy path

> **Given** прев'ю показує актуальний код чорним на білому, а попередження немає
> **When** відвідувач застосовує колір модулів «#fbe1e1» і колір фону «#fff6dc» (контраст 1,15:1)
> **Then** кольори застосовуються, а в тому самому оновленні, що й прев'ю, біля прев'ю з'являється попередження про читабельність з однією причиною — «модулі й фон майже однакової яскравості, частина сканерів може не прочитати код» — і підказкою зробити модулі темнішими чи фон світлішим або скинути кольори. Будь-яка пара з контрастом нижче порогу дає ту саму причину, пара з контрастом не нижче порогу — ні. Щойно відвідувач застосовує кольори з контрастом не нижче порогу (наприклад, натискає «скинути кольори»), попередження одразу зникає
>
> — `spec.md §5, AC-01, verbatim` · full text: [spec.md](../spec.md)

### AC-02 (US-01) — happy path

> **Given** колір модулів чорний, колір фону білий, зіниця «як колір модулів», попередження немає
> **When** відвідувач натискає «поміняти місцями»
> **Then** код стає білим на чорному (контраст 21:1), і з'являється попередження з однією причиною — інверсія: «світлі модулі на темному фоні читають не всі сканери» — з підказкою зробити модулі темнішими за фон, наприклад повторним «поміняти місцями». Інверсія попереджається за будь-якого контрасту. Окремої причини про зіницю немає, бо зіниця «як колір модулів» і має той самий колір, що й модулі. Повторне «поміняти місцями» прибирає попередження
>
> — `spec.md §5, AC-02, verbatim` · full text: [spec.md](../spec.md)

### AC-03 (US-02) — happy path

> **Given** відвідувач застосував кольори з однієї з трьох ситуацій
> **When** прев'ю перемальовується з цими кольорами
> **Then** попередження називає рівно актуальні причини, кожну один раз:
> (а) модулі чорні, фон білий, власний колір зіниці «#fbe1e1» (контраст до фону 1,24:1) — лише причина «зіниця й фон майже однакової яскравості» з підказкою зробити зіницю темнішою або обрати «як колір модулів»; причини про модулі немає;
> (б) після «поміняти місцями» з власним кольором зіниці «#7a1f2b» модулі білі на чорному, а зіниця «#7a1f2b» на чорному (2,06:1) — дві причини: інверсія з підказкою з AC-02 і низький контраст зіниці з підказкою зробити зіницю світлішою або обрати «як колір модулів» (зіниця світліша за чорний фон, тож «темнішою» тут була б хибною порадою);
> (в) модулі чорні, фон «#777777» (4,69:1), власний колір зіниці білий (4,48:1) — лише причина «зіниця світліша за фон, а модулі темніші: кутові очі виглядають інакше, ніж решта коду» (змішана полярність ока) з підказкою зробити зіницю й модулі однаково темнішими чи світлішими за фон. Цей приклад — для стартового порогу 4:1: коли модулі й зіниця лежать по різні боки від фону, добуток їхніх контрастів не перевищує 21, тож за порогу вище приблизно 4,58:1 змішана полярність завжди йде разом із причиною низького контрасту модулів чи зіниці.
> Причин про зіницю немає, коли зіниця «як колір модулів» або її власний колір збігається з кольором модулів: тоді пара зіниці та сама, що й пара модулів
>
> — `spec.md §5, AC-03, verbatim` · full text: [spec.md](../spec.md)

Ця задача покриває текст і розмітку банера для цих причин; саме правило — T2, поява в тому самому оновленні з прев'ю — T7.

## Checklist

- [ ] `src/features/readability-warning/messages.ts` — `WARNING_TITLE`, `reasonText(reason: ReadabilityReason): string` через `Record` за видом і боком (вичерпний `switch` / `satisfies`, щоб новий вид причини ламав компіляцію); тексти дослівно з «Мікротексту».
- [ ] `src/features/readability-warning/ReadabilityWarning.tsx` — пропс `reasons: readonly ReadabilityReason[]`; за `reasons.length === 0` банера немає; інакше `<section aria-labelledby={id}>` + `<h2 id={id}>` + `<ul role="list">` з `<li>` на причину в отриманому порядку. Без `role="status"`, `aria-live`, `tabindex`, кнопок.
- [ ] `src/features/readability-warning/ReadabilityWarning.module.css` — вигляд банера лише з токенів (фон, текст, рамка, радіус, тінь, відступи, шрифт); без анімації. Розташування в розкладці — T8.
- [ ] `src/features/readability-warning/index.ts` — експорт `ReadabilityWarning`.
- [ ] `src/features/readability-warning/ReadabilityWarning.test.tsx` — `[]` → `queryByRole('region', …)` = null; кожен вид і бік → точний текст `<li>`; 4 причини → 4 пункти в порядку; банер без `aria-live` / `role="status"`, жодного елемента з `tabindex` чи кнопки; рендер не змінює `document.activeElement`.

## Edge cases

| Case | Behaviour |
|---|---|
| `reasons = []` | банера немає в DOM |
| `module-contrast` з боком `lighter` | «Lighten the modules, darken the background…» |
| `pupil-contrast/lighter` (AC-03 б) | «Lighten the pupils…», а не «Darken» |
| `mixed-polarity` з `pupilSide: 'darker'` | «Pupils are darker than the background, but modules are lighter…» |
| 4 причини | 4 `<li>` у порядку `module-contrast` → `inversion` → `pupil-contrast` → `mixed-polarity` |

## Definition of Done

- [ ] `ReadabilityWarning.test.tsx` проходить: точні тексти для всіх 8 комбінацій виду й боку, порядок, відсутність банера за 0 причин, жодної live-області, фокусу чи зупинки Tab у банері.
- [ ] Фіча не імпортує інших фіч; кольори й розміри — лише токени.
- [ ] every Hard Rule inlined above still holds
- [ ] lint + vet clean
