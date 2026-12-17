---
id: "T1"
title: "`src/core/readability`: `relativeLuminance` / `contrastRatio` за WCAG 2 (переїзд із `src/test/contrast.ts`), `READABILITY_THRESHOLD = 4` і тест AC-10 «поріг = рядок `Threshold: N:1` у changelog»"
layer: "domain"
deps: []
blocks: ["T2", "T15"]
acs: ["AC-10"]
files_hint: ["src/core/readability/contrast.ts", "src/core/readability/contrast.test.ts", "src/core/readability/threshold.ts", "src/core/readability/threshold.test.ts", "src/core/readability/index.ts", "src/test/contrast.ts"]
owner: "Fedichkin Denis"
estimate: "S"
context_budget: "M"
status: "done"
step: "COMMIT"
---

# T1 — `src/core/readability`: контраст WCAG, `READABILITY_THRESHOLD` і тест AC-10

## Place in the sequence

- **Blocked by:** — · **Blocks:** T2 — правило `assessReadability`, T15 — сходинка контрасту в changelog · **Wave:** 1 — стартова задача ядра, нічого не чекає; іде паралельно з T3 і T4.
- **Lane:** спільний `src/core/readability/index.ts` з T2 — серіалізовано (T2 і так залежить від T1).

## Why (user story)

> **As a** відвідувач
> **I want** щоб поріг попередження був перевірений скануванням штатними камерами телефонів на найвимогливіших формах і найдовшому вмісті
> **So that** відсутність попередження спирається на перевірку, хоч і не є гарантією, що код прочитає будь-який сканер
>
> — `spec.md §4, US-04, verbatim` · full text: [spec.md](../spec.md)

Задача дає ядру одне джерело контрасту WCAG і одну константу порогу сторінки, яку тест звіряє з порогом сходинки в changelog.

## Inlined context

> **Новий модуль `src/core/readability`** — `relativeLuminance(color)` і `contrastRatio(a, b)` за WCAG 2 (переїхали з `src/test/contrast.ts`, приймають `HexColor`). […] `READABILITY_THRESHOLD = 4` — одне значення порогу сторінки (§8 «Правило й поріг»). Модуль не імпортує нічого, крім `src/core/style`.
>
> **`src/test/contrast.ts`** — реекспортує `contrastRatio` з `@/core/readability`; `tokens.test.ts` не змінюється.
>
> — `sad.md §5, «Новий модуль src/core/readability», «src/test/contrast.ts», abridged` · full text: [sad.md](../sad.md)

> Контраст — WCAG 2: `(L1 + 0,05) / (L2 + 0,05)` від відносної яскравості з лінеаризацією sRGB, від 1:1 до 21:1. […] `READABILITY_THRESHOLD = 4` — одне значення сторінки; сходинка може змінити його лише в межах 3–5 (AC-10). Тест AC-10 читає рядок `Threshold: N:1` з `docs/features/readability-warning/changelog.md` і порівнює з константою; поки рядка немає, очікує 4.
>
> — `sad.md §8, «Правило й поріг», abridged` · full text: [sad.md](../sad.md)

> - Юніт-тести `src/core/readability`: `contrastRatio` проти відомих пар (чорне/біле 21:1, «#fbe1e1»/«#fff6dc» 1,15:1, Rust/Apricot 5,09:1); […]
> - Юніт-тест AC-10: `READABILITY_THRESHOLD` дорівнює рядку `Threshold: N:1` у changelog (до сходинки — 4) і лежить у межах 3–5.
>
> — `sad.md §10, QG-1 «How verify», abridged` · full text: [sad.md](../sad.md)

> Автоматичним тестом AC-10 є юніт-тест, що поріг правила на сторінці дорівнює порогу, записаному в changelog за результатами сходинки, разом із тестом межі порогу з §6 «Точність правила»; самі сканування він не замінює.
>
> — `spec.md §7, «Покриття AC автотестами», verbatim` · full text: [spec.md](../spec.md)

> **Chosen:** варіант 1. […] Правило отримує поріг параметром, тож тести прикладів працюють за 4:1, а сторінка — з `READABILITY_THRESHOLD`. · **Negative:** Тест AC-10 читає `changelog.md` з файлової системи — зв'язок юніт-тесту з документом.
>
> — `adr/0001 §Decision outcome + §Consequences, abridged` · full text: [ADR-0001](../adr/0001-add-readability-warning-feature-with-pure-core-readability-module.md)

> **Hard rule:** `src/core` imports nothing from `react`, `react-dom`, `@/app`, `@/features`, `@/shared` — enforced by `no-restricted-imports` in `eslint.config.js`. · Нових runtime-залежностей крок не додає.
>
> — `CLAUDE.md §Structure and dependency rule, verbatim` + `sad.md §2 Technical, verbatim`

> Нині `src/test/contrast.ts` — тестовий помічник `contrastRatio(a: string, b: string)` з приватною `luminance`, що кидає `Error` на не-hex рядок; `HexColor` — брендований `string` з `src/core/style/style.ts:9`.
>
> — `src/test/contrast.ts`, `src/core/style/style.ts`, abridged · full text: the file itself

**Fallback:** insufficient or contradicted by the code → read the named file in full
([spec.md](../spec.md) · [sad.md](../sad.md) · [adr/](../adr/)) and follow it. Do not guess.

## Data delta

No DB changes.

## API contract

Internal — no API surface.

## Acceptance criteria

### AC-10 (US-04) — happy path

> **Given** власник готує ship із найдовшим вмістом, що вміщується в код (504 байти), формою крапок «коло», рамкою «коло» й зіницею «квадрат» і такими кольорами: сходинка з 7 пар «темні модулі на світлому теплому фоні» з контрастом 1,5; 2; 2,5; 3; 3,5; 4 і 4,5:1 (кожна в межах ±0,1, точні кольори записуються в changelog), інверсія (білі модулі на чорному) і пастельна зіниця (чорні модулі на білому, власний колір зіниці з контрастом до фону 1,5:1 ±0,1)
> **When** він сканує завантажений PNG кожної з 9 пар, відкритий на екрані комп'ютера, штатною камерою iOS і штатною камерою Android
> **Then** усі 18 результатів записано в changelog, а поріг встановлено за ними: це найнижча сходинка, яку обидві камери прочитали разом з усіма вищими сходинками, плюс 0,5. Рахується номінальне число сходинки (1,5 … 4,5), а не фактичний контраст обраних кольорів у межах ±0,1, тож поріг завжди від 3:1 до 5:1. Поріг не опускається нижче 3:1, навіть якщо камери читають нижчий контраст. Якщо хоча б одна камера не прочитала сходинку 4,5:1, придатного порогу немає: крок не відвантажується й повертається до `specify`, бо поріг вище 5:1 попереджав би вбудовані зразки (AC-08). Будь-яка пара сходинки, яку не прочитала хоча б одна камера, з остаточним порогом попереджається. Результат інверсії й пастельної зіниці записується як дані; попередження для них лишається за будь-якого результату. Встановлений поріг і є порогом правила на сторінці
>
> — `spec.md §5, AC-10, verbatim` · full text: [spec.md](../spec.md)

Ця задача покриває автоматичну частину AC-10: константа порогу дорівнює порогу з changelog. Сканування робить власник перед ship.

## Checklist

- [ ] `src/core/readability/contrast.ts` — `relativeLuminance(color: HexColor): number` (лінеаризація sRGB, коефіцієнти 0.2126 / 0.7152 / 0.0722) і `contrastRatio(a: HexColor, b: HexColor): number` = `(max + 0.05) / (min + 0.05)`, без округлення; імпорт лише з `../style`.
- [ ] `src/core/readability/contrast.test.ts` — чорне/біле = 21, «#fbe1e1»/«#fff6dc» ≈ 1,15, Rust/Apricot (з `@/core/colors` swatches) ≈ 5,09 (до сотих), симетричність `contrastRatio(a, b) === contrastRatio(b, a)`, `#rgb` і `#rrggbb` дають те саме.
- [ ] `src/core/readability/threshold.ts` — `export const READABILITY_THRESHOLD = 4`.
- [ ] `src/core/readability/threshold.test.ts` — читає `docs/features/readability-warning/changelog.md` через `node:fs` (відсутній файл чи немає рядка `Threshold: N:1` → очікуване 4), порівнює з `READABILITY_THRESHOLD`, перевіряє `3 ≤ поріг ≤ 5`.
- [ ] `src/core/readability/index.ts` — публічний експорт `relativeLuminance`, `contrastRatio`, `READABILITY_THRESHOLD`.
- [ ] `src/test/contrast.ts` — замість власної реалізації реекспорт `contrastRatio` з `@/core/readability`. Якщо `tokens.test.ts` передає звичайні рядки, лишити тонку обгортку `(a: string, b: string)`, яка перевіряє формат і викликає ядро. `tokens.test.ts` не змінюється.

## Edge cases

| Case | Behaviour |
|---|---|
| Змішаний регістр hex («#FBE1E1» проти «#fbe1e1») | однаковий контраст |
| Два різні кольори з однаковою яскравістю | контраст 1:1 |
| Changelog ще не існує (до T15 і до сходинки) | тест AC-10 очікує 4 і проходить |
| Рядок `Threshold: 4.5:1` у changelog | тест очікує 4.5; константа має дорівнювати йому |
| Рядок із порогом поза 3–5 | тест падає (поріг поза межами AC-10) |

## Definition of Done

- [ ] `contrast.test.ts` і `threshold.test.ts` проходять; наявний `src/shared/styles/tokens.test.ts` зелений без правок.
- [ ] `src/core/readability` не імпортує нічого, крім `src/core/style` (lint `no-restricted-imports` зелений).
- [ ] every Hard Rule inlined above still holds
- [ ] lint + vet clean (`pnpm lint`, `pnpm typecheck`, `pnpm format:check`)
