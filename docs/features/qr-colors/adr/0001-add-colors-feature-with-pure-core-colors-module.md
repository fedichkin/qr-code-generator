---
status: Accepted
owner: "Fedichkin Denis"
reviewers: []
updated_at: "2026-12-08"
feature_size: "S"
ticket: ""
---

# 0001 — Додати фічу `colors` і чистий модуль ядра `src/core/colors`, а застосовану пару тримати в `StyleSettings`

- **Status:** Accepted
- **Date:** 2026-12-08
- **Deciders:** Fedichkin Denis (owner, через реєстр припущень), Claude (design)

## Context

Крок 4 уперше дає відвідувачеві змінювати `StyleSettings`. Потрібні три різні речі. Перша — чисті правила: розбір hex-коду, інваріант «колір модулів завжди відрізняється від кольору фону», «скинути кольори», «поміняти місцями», набори зразків і збіг кольору зі зразком. Друга — спільний застосований стан, який читають прев'ю й обидва завантаження. Третя — UI-стан, що живе лише біля полів: незастосований текст у полі hex-коду, пояснення про формат (належить тексту поля) і пояснення про однакові кольори (належить парі) (spec AC-02, AC-04, AC-05; `ux-flows.md` сигнал 2). Дія редуктора `styleChanged` уже існує, але її ніхто не диспатчить (`src/core/preview/preview.ts`).

## Decision drivers

- `docs/adr/0003-module-style-pure-core-feature-ui.md`: чисте ядро без React, фічі не імпортують одна одну, спільний стан у `src/app`.
- `CLAUDE.md` §Error handling: очікувані збої (хибний формат, однакові кольори) — `Result<T, CoreError>`, не винятки.
- SAD §1 QG-1: у розмітку потрапляє лише `HexColor`, а пара з однаковими кольорами не застосовується ніколи.
- Зона кроку в `docs/roadmap.md` §Execution path: `src/features/colors/` + `src/core/colors/`; кроки 6–7 читатимуть ті самі правила кольорів.

## Considered options

1. **Фіча `colors` + чистий `src/core/colors`; застосована пара в `StyleSettings` через наявну `styleChanged`; незастосований текст і пояснення — локальний стан фічі.** Редуктор не змінюється.
2. **Нові дії редуктора** (`colorApplied`, `colorsSwapped`, `colorsReset`), а незастосований текст і пояснення — у `EditorState` поруч із вмістом.
3. **Усе у фічі** — розбір hex-коду, інваріант і зразки живуть у `src/features/colors` без модуля ядра.

## Decision outcome

**Chosen:** варіант 1. Правила кольорів тестуються юніт-тестами «вхід → вихід» і доступні крокам 6–7 без імпорту фічі; інваріант перевіряється в одній чистій функції, тож жоден шлях UI (зразок, системний вибір, hex-код, клавіатура) не обходить його. Незастосований текст і пояснення потрібні лише полям кольору, тому не роздувають `EditorState`, а прев'ю й завантаження бачать тільки застосовану пару. Варіант 2 переносить у спільний стан дані, які читає одна фіча, і змінює редуктор кроку 2. Варіант 3 ховає інваріант у компоненті й ламає `no-restricted-imports`-межу для кроків 6–7.

Межі:
- `src/core/colors`: `parseHexColor(text): Result<HexColor, CoreError>` (код `invalid-hex`; відкидає пробільні символи на початку й у кінці, приймає 3 або 6 hex-цифр зі знаком `#` чи без, повертає `#rrggbb` малими літерами); `applyColor(style, target, color): Result<StyleSettings, CoreError>` (код `same-colors`, порівняння без урахування регістру); `swapColors(style)`; `resetColors(style)`; `MODULE_SWATCHES`, `BACKGROUND_SWATCHES` (`{ name, color }`, перший — стандартний); `matchingSwatch(swatches, color)`.
- `src/features/colors`: `ColorSettings` (дві групи кольору, «скинути кольори», «поміняти місцями») отримує `style` і `onStyleChange(style)`; локальний стан — незастосований текст і пояснення.
- `src/app/App.tsx`: рендерить `ColorSettings` в області налаштувань стилю й диспатчить `styleChanged`. `editorReducer` не змінюється.

## Consequences

**Positive**
- Нуль змін у редукторі, `qr-preview` і `content-input`; download-qr отримує нові кольори через наявний prop `style`.
- Інваріант і розбір hex-коду — у ядрі, поруч із `HexColor`; security review перевіряє одну функцію на межі довіри.
- Кроки 6–7 імпортують правила з `@/core/colors`.

**Negative**
- Логіка «незастосований текст vs застосований колір» живе в компоненті фічі; її покривають компонентні тести, а не юніт-тести ядра.
- `styleChanged` приймає повний `StyleSettings`, тож редуктор не перевіряє інваріант сам: гарантія тримається на тому, що єдиний диспатчер — фіча, яка бере стиль лише з `applyColor` / `swapColors` / `resetColors`.

**Neutral**
- Перенесення незастосованого тексту в редуктор пізніше — кілька годин переписування фічі й тестів.

## Links

- Spec: [[../spec.md]] AC-01…AC-07, §6.1
- SAD: [[../sad.md]] §4, §5
- Related ADR: [[0002-commit-hex-draft-on-blur-and-outside-pointerdown]], [[../../live-qr-preview/adr/0007-keep-style-settings-as-flat-typed-record]], [[../../live-qr-preview/adr/0006-render-svg-string-and-inject-inline]], [[../../../adr/0003-module-style-pure-core-feature-ui]]
