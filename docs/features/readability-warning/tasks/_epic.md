# Epic — readability-warning

> **Spec:** [spec.md](../spec.md) · **Design:** [sad.md](../sad.md) · **Screens:** [screens.md](../screens.md) · **API:** N/A — [api-sync-report.md](../contracts/api-sync-report.md) (зовнішнього інтерфейсу немає) · **Data model:** N/A (схема не змінюється) · **ADRs:** [adr/](../adr/)

## Goal

Відвідувач дізнається про ризиковий вибір кольорів у момент вибору: біля прев'ю, простими словами й з підказкою, що змінити, і при цьому вільно завантажує будь-який код (spec §2). Попередження спирається на поріг, перевірений сходинкою сканувань телефонами, не дає хибних тривог на вбудованих зразках, не зсуває розкладку й не засмічує зчитувач екрана.

## Scope

- **In:** новий модуль ядра `src/core/readability` (контраст WCAG, правило, поріг); `settledStyle` у редукторі `src/core/preview`; сигнал `interim` у фічі `colors`; нова фіча `src/features/readability-warning` (банер + прихована область оголошень); слот `warning` і розкладка в `src/app`; токен `--actions-block-size`; e2e `readability-*.spec.ts`; дані сходинки в `changelog.md`; синхронізація `docs/design-system.md` і `docs/roadmap.md`.
- **Out:** блокування ризикових кольорів чи завантаження; справжнє сканування коду на сторінці; попередження про форми, довжину вмісту чи розмір друку; автовиправлення кольорів; числовий бал читабельності (spec §3). Самі 18 сканувань сходинки, ручні перевірки VoiceOver / TalkBack, справжніх iOS / Android і 5 браузерів — ручний прогін власника перед `ship`, не задача `implement`.

## Task map

```mermaid
flowchart LR
    T1["T1 domain: контраст і поріг"]
    T2["T2 domain: правило"]
    T3["T3 domain: settledStyle"]
    T4["T4 ui: colors interim"]
    T5["T5 ui: банер"]
    T6["T6 ui: оголошення"]
    T7["T7 wiring: App"]
    T8["T8 ui: розкладка"]
    T9["T9 tests: e2e потоки"]
    T10["T10 tests: e2e завантаження"]
    T11["T11 tests: e2e розкладка й a11y"]
    T12["T12 tests: e2e приватність"]
    T13["T13 tests: e2e затримка"]
    T14["T14 docs: канон і роадмап"]
    T15["T15 docs: сходинка в changelog"]
    T16["T16 tests: F1"]
    T17["T17 tests: F4"]
    T18["T18 tests: F8"]
    T19["T19 ui: F6"]
    T20["T20 ui: F7"]
    T21["T21 tests: F2"]
    T22["T22 tests: F3"]
    T23["T23 docs: F5"]
    T24["T24 tests: R2-1"]
    T25["T25 tests: R2-2"]
    T26["T26 tests: R2-3"]
    T27["T27 docs: R2-4"]
    T1 --> T2
    T1 --> T15
    T2 --> T16
    T15 --> T16
    T7 --> T17
    T4 --> T18
    T9 --> T18
    T8 --> T19
    T11 --> T19
    T8 --> T20
    T11 --> T20
    T13 --> T21
    T13 --> T22
    T19 --> T22
    T15 --> T23
    T20 --> T24
    T19 --> T25
    T24 --> T25
    T13 --> T26
    T22 --> T26
    T19 --> T27
    T20 --> T27
    T2 --> T5
    T5 --> T6
    T2 --> T7
    T3 --> T7
    T4 --> T7
    T6 --> T7
    T7 --> T8
    T7 --> T9
    T7 --> T10
    T7 --> T12
    T7 --> T13
    T8 --> T11
    T8 --> T14
```

**Хвилі:** 1 — T1 ∥ T3 ∥ T4 · 2 — T2 ∥ T15 · 3 — T5 · 4 — T6 · 5 — T7 · 6 — T8 ∥ T9 ∥ T10 ∥ T12 ∥ T13 · 7 — T11 ∥ T14.
**Серіалізовані смуги (спільні `files_hint`):** `src/core/readability/index.ts` (T1 → T2); файли фічі `readability-warning` (T5 → T6 → T8); `src/app/App.module.css` (T7 → T8); `e2e/support/readability.ts` (T9–T13).

## Tasks

See [tracker.md](./tracker.md) for status. Machine contract: [tasks.json](../tasks.json).

| # | Task | Layer | Blocked by | DoD (short) |
|---|---|---|---|---|
| T1 | [Контраст WCAG, `READABILITY_THRESHOLD`, тест AC-10](./t01-domain-readability-contrast-and-threshold.md) | domain | — | 21 / 1,15 / 5,09:1; поріг = changelog (без рядка — 4) |
| T2 | [Правило `assessReadability`](./t02-domain-readability-rule.md) | domain | T1 | приклади AC-01…AC-05, межа, 216 зразків → 0 |
| T3 | [`settledStyle` у редукторі](./t03-domain-preview-settled-style.md) | domain | — | `interim` не змінює `settledStyle` |
| T4 | [`colors`: `interim` і завершений `change`](./t04-ui-colors-interim-picker-changes.md) | ui | — | `change` з тим самим `style` для відхиленого кольору |
| T5 | [Банер і `messages.ts`](./t05-ui-readability-warning-banner.md) | ui | T2 | 8 текстів, порядок, без live / фокусу / Tab |
| T6 | [Прихована область оголошень](./t06-ui-readability-warning-announcements.md) | ui | T5 | таблиця «Оголошення» 1–10 |
| T7 | [Проводка в `App`](./t07-wiring-app-readability-warning-slot.md) | wiring | T2, T3, T4, T6 | `App.test.tsx` AC-01, AC-05…AC-07 |
| T8 | [Розкладка на телефоні й десктопі](./t08-ui-warning-layout-phone-desktop.md) | ui | T7 | `--warning-height`, контраст токенів ≥ 4.5:1 |
| T9 | [e2e: потоки](./t09-tests-e2e-readability-flows.md) | tests | T7 | AC-01…AC-03, AC-05…AC-07 у Chromium |
| T10 | [e2e: завантаження](./t10-tests-e2e-readability-download.md) | tests | T7 | файли без слідів попередження |
| T11 | [e2e: розкладка, телефон, a11y](./t11-tests-e2e-readability-layout-a11y-phone.md) | tests | T8 | 0 px зсуву, 360×640, axe |
| T12 | [e2e: приватність, bfcache, CSP](./t12-tests-e2e-readability-privacy-bfcache-csp.md) | tests | T7 | нічого не зберігається, 0 запитів |
| T13 | [e2e: затримка](./t13-tests-e2e-readability-latency.md) | tests | T7 | p95 ≤ 100 мс при 4× CPU |
| T14 | [Дизайн-канон і роадмап](./t14-docs-design-system-roadmap-sync.md) | docs | T8 | компонент, область, токен, зона R8 |
| T15 | [Сходинка контрасту в changelog](./t15-docs-contrast-ladder-changelog.md) | docs | T1 | 9 пар ±0,1, бланк 18 результатів |
| T16 | [Тест: сходинки нижче порогу попереджаються](./t16-tests-ladder-steps-warned.md) | tests | T2, T15 | рев'ю F1 |
| T17 | [Тести App: оголошення не змінюються (AC-05/06)](./t17-tests-app-announcements-unchanged.md) | tests | T7 | рев'ю F4 |
| T18 | [`firePicker`: input → change, строгий тест](./t18-tests-picker-input-then-change.md) | tests | T4, T9 | рев'ю F8 |
| T19 | [Телефон: scroll-padding при фокусі поля](./t19-ui-phone-hex-focus-scroll-padding.md) | ui | T8, T11 | рев'ю F6 |
| T20 | [Десктоп: банер за виміряним низом дій](./t20-ui-desktop-actions-warning-column.md) | ui | T8, T11 | рев'ю F7 |
| T21 | [e2e latency: кроки 2, 5, 6 з попередженням](./t21-tests-e2e-latency-steps-2-5-6-with-warning.md) | tests | T13 | рев'ю F2 |
| T22 | [e2e latency: телефонний в'юпорт](./t22-tests-e2e-latency-phone-viewport.md) | tests | T13, T19 | рев'ю F3 |
| T23 | [Changelog: таблиці ручних перевірок](./t23-docs-changelog-manual-checks.md) | docs | T15 | рев'ю F5 |
| T24 | [e2e F7: передумова «блок дій виріс»](./t24-tests-e2e-actions-grew-precondition.md) | tests | T20 | рев'ю R2-1 |
| T25 | [e2e F6: Tab до поля hex-коду](./t25-tests-e2e-hex-field-tab-focus.md) | tests | T19, T24 | рев'ю R2-2 |
| T26 | [e2e latency: точна пара «фон + модулі»](./t26-tests-e2e-latency-exact-colour-pair.md) | tests | T13, T22 | рев'ю R2-3 |
| T27 | [Документи: scroll-padding у фокусі й `--actions-height`](./t27-docs-sync-focus-padding-actions-height.md) | docs | T19, T20 | рев'ю R2-4 |

## Risks / Hard rules

- `src/core` не імпортує `react`, `react-dom`, `@/app`, `@/features`, `@/shared`; фіча не імпортує іншу фічу; дані вниз через props, події вгору через колбеки (`CLAUDE.md`, ADR-0003 проєкту).
- Попередження — значення, а не `CoreError`; ніколи не блокує завантаження й не змінює код; файли не містять його слідів (spec §1, AC-04, AC-05).
- Текст попередження — лише фіксовані рядки з `messages.ts`, без hex-кодів і введеного відвідувачем (spec §6.1).
- Ні кольори, ні факт попередження не пишуться в адресу, сховище чи мережу; CSP не послаблюється — змінна висоти банера лише через CSSOM (spec §6, AC-12; `sad.md §8`).
- 0 CSS-пікселів зсуву прев'ю й дій з 1–4 причинами; на 360×640 код і банер з 4 причинами видно повністю (spec §6; `screens.md` W3).
- R2: поріг зі сходинки вище ~4,58:1 змінює AC-03(в) — перерахувати приклади spec і тести сторінки до `ship`; поріг вище 5:1 → крок повертається до `specify` (`sad.md §11`).
- R4 / override `sad.md §1 ¶4`: hex-код, застосований Enter на телефоні, показує банер після виходу з поля.
- Умови `ship` поза `implement`: 18/18 сканувань сходинки й рядок `Threshold: N:1` у changelog, ручні VoiceOver / TalkBack, iOS / Android, 5 браузерів, низьке десктопне вікно 1366×768 (R5).
