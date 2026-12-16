---
status: Accepted
owner: "Fedichkin Denis"
reviewers: []
updated_at: "2026-12-16"
feature_size: "S"
ticket: ""
---

# 0001 — Додати фічу `readability-warning` з чистим модулем ядра `src/core/readability`

- **Status:** Accepted
- **Date:** 2026-12-16
- **Deciders:** Fedichkin Denis (owner), Claude (design)

## Context

Крок 7 додає попередження про читабельність: правило від трьох застосованих кольорів і порогу повертає впорядкований набір із чотирьох можливих причин, а банер біля прев'ю показує причини й підказки (spec §1, AC-01…AC-03). Правило мають перевіряти юніт-тести на прикладах, межі порогу й 216 комбінаціях зразків, а поріг сторінки має збігатися з порогом сходинки (spec §6 «Точність правила», AC-10).

Сьогодні блокуючі інваріанти кольорів живуть у `src/core/colors/pair.ts`, квадрат прев'ю — у фічі `qr-preview`, а відносна яскравість і контраст WCAG існують лише як тестовий помічник `src/test/contrast.ts`. Попередження не є помилкою: воно ніколи не блокує (`CLAUDE.md` §Error handling), тож не може бути `CoreError`.

## Decision drivers

- Spec §6 «Точність правила»: правило — юніт-тестована чиста функція з порогом як параметром.
- Spec AC-10, §7: одне значення порогу сторінки, яке тест звіряє з changelog.
- `docs/adr/0003-module-style-pure-core-feature-ui.md`: чисте ядро без React і DOM; фіча не імпортує іншу фічу; стан — у `src/app`.
- Spec AC-05: попередження описує лише застосовані кольори — тобто читає `StyleSettings`, а не чернетки полів.
- Сигнал 1 ux-flows: правило — окреме значення, а не `CoreError`.

## Considered options

1. **Новий модуль `src/core/readability` + нова фіча `src/features/readability-warning`** — ядро рахує яскравість, контраст і причини й тримає поріг; фіча показує банер; `App` рахує причини в `useMemo` від `style` і передає їх униз, як SVG.
2. **Розширити `src/core/colors` і `qr-preview`** — правило поруч із блокуючими інваріантами, банер усередині фічі прев'ю, яка тоді отримує й `style`.

## Decision outcome

**Chosen:** варіант 1. Він повторює шаблон кроків 4–6 (свій модуль ядра + своя фіча), тримає м'яке правило окремо від блокуючих інваріантів і не дає `qr-preview` другої відповідальності. Правило отримує поріг параметром, тож тести прикладів працюють за 4:1, а сторінка — з `READABILITY_THRESHOLD`.

Деталі:

- `src/core/readability`: `relativeLuminance`, `contrastRatio` (переїжджають із `src/test/contrast.ts`, той реекспортує), `assessReadability(style, threshold): readonly ReadabilityReason[]`, `READABILITY_THRESHOLD = 4`.
- `ReadabilityReason` — дискримінований union у сталому порядку: `module-contrast` і `pupil-contrast` несуть бік кольору відносно фону (`darker` / `lighter`; однакова яскравість — `darker`), `mixed-polarity` — бік зіниці, `inversion` — без полів.
- Фіча `readability-warning` має лише тексти й розмітку; рішень про ризик вона не приймає.

## Consequences

**Positive**
- Правило й межа порогу тестуються юніт-тестами без DOM; сходинка змінює одну константу.
- `src/core/colors` і `qr-preview` не змінюються; файли експорту не знають про попередження (AC-04).
- Контраст WCAG стає одним джерелом для правила й перевірки токенів.

**Negative**
- Ще один модуль ядра й ще одна фіча в `App` — більше проводки props.
- Тест AC-10 читає `changelog.md` з файлової системи — зв'язок юніт-тесту з документом.

**Neutral**
- Якщо згодом правило почне враховувати форми, воно читатиме ті самі `StyleSettings`; сигнатура не зміниться.

## Links

- Spec: [[../spec.md]] — US-01, US-02, US-04, US-05; AC-01…AC-05, AC-08, AC-10; §6 «Точність правила»
- SAD: [[../sad.md]] §4 (вибір 1), §5, §8 «Правило й поріг», «Тексти причин і підказок»
- Related ADR: [[0003-announce-warning-from-settled-style-in-separate-live-region]]; qr-colors [[../../qr-colors/adr/0001-add-colors-feature-with-pure-core-colors-module]]
