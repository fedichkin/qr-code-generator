# Epic — download-qr

> **Spec:** [spec.md](../spec.md) · **Design:** [sad.md](../sad.md) · **Data model:** немає (змін схеми немає) · **API:** немає зовнішнього інтерфейсу ([api-sync-report.md](../contracts/api-sync-report.md)) · **Screens:** [screens.md](../screens.md) · **ADRs:** [adr/](../adr/)

## Goal

Відвідувач забирає свій актуальний код одним натисканням як SVG чи PNG — точну копію прев'ю з фіксованим нейтральним ім'ям, без мережі й без витоку вмісту (spec §2). Коли актуального коду немає, обидві дії видимі, але недоступні, а сторінка пояснює чому. Епік додає чистий модуль ядра `src/core/export`, розмір у `renderSvg` і фічу `download-qr`, тож кроки 4–7 потраплять у файли без змін цього кроку.

## Scope

- **In:** `src/core/export`, `src/core/render` (необов'язковий `options.size`), фіча `src/features/download-qr` (`statusMessage`, `browserDownload`, `DownloadActions`), проводка в `src/app`, перепис page-wide перевірки AC-08 кроку 2 у `e2e/a11y-layout.spec.ts`, нові e2e (файли, стани, приватність, a11y + CLS, затримка), оновлення `docs/design-system.md`.
- **Out:** вибір розміру PNG; прозорий фон, файл без поля тиші, інші формати; ім'я файлу з вмісту чи дати; буфер обміну, «Поділитися»; кольори, форми, попередження про читабельність (кроки 4–7) (spec §3). Змін схеми й API немає.

## Task map

```mermaid
flowchart LR
    T1["T1 domain: exportScale"]
    T2["T2 domain: renderSvg size"]
    T3["T3 ui: statusMessage"]
    T4["T4 infra: browserDownload"]
    T5["T5 ui: DownloadActions SVG"]
    T6["T6 ui: DownloadActions PNG"]
    T7["T7 wiring: App"]
    T8["T8 tests: files e2e"]
    T9["T9 tests: failure + keyboard"]
    T10["T10 tests: privacy"]
    T11["T11 tests: a11y + CLS"]
    T12["T12 tests: latency"]
    T13["T13 docs: design-system"]
    T1 --> T5
    T2 --> T5
    T3 --> T5
    T4 --> T5
    T5 --> T6
    T6 --> T7
    T7 --> T8
    T7 --> T11
    T7 --> T13
    T8 --> T9
    T8 --> T10
    T8 --> T12
```

**Хвилі:** 1 — T1, T2, T3, T4 (паралельно) · 2 — T5 · 3 — T6 · 4 — T7 · 5 — T8, T11, T13 · 6 — T9, T10, T12.
**Lane:** T5 і T6 змінюють `DownloadActions.tsx` → послідовно (і так пов'язані залежністю). T9, T10, T12 лише імпортують `e2e/support/download.ts`, який створює T8.

## Tasks

See [tracker.md](./tracker.md) for status. Machine contract: [tasks.json](../tasks.json).

| # | Task | Layer | Blocked by | DoD (short) |
|---|---|---|---|---|
| T1 | [`exportScale`, `EXPORT_MIN_SIDE`, `EXPORT_FILE_NAMES`](./t01-core-export-scale.md) | domain | — | 29 → 1044, 41 → 1025, 93 → 1116; імена фіксовані |
| T2 | [`renderSvg` з розміром у пікселях](./t02-core-render-size.md) | domain | — | точний рядок з `width`/`height`; без опцій — байт у байт як було |
| T3 | [`statusMessage` — пріоритет рядка](./t03-ui-status-message.md) | ui | — | 4 `kind` × 5 результатів; тексти дослівно з `screens.md` |
| T4 | [`saveBlob` і `rasterizePng` з межею 5 с](./t04-infra-browser-download.md) | infra | — | посилання з `download`, revoke через 40 с; `png-timeout` у jsdom |
| T5 | [`DownloadActions`: кнопки, `aria-disabled`, рядок, SVG](./t05-ui-download-actions-svg.md) | ui | T1, T2, T3, T4 | компонентні тести недоступності, SVG і одного озвучення |
| T6 | [`DownloadActions`: PNG зі знімком і токеном](./t06-ui-download-actions-png.md) | ui | T5 | подвійне натискання → один виклик; гонка `current → stale` |
| T7 | [Проводка `App` + перепис AC-08 кроку 2](./t07-wiring-app.md) | wiring | T6 | інтеграційні тести `App`; `a11y-layout.spec.ts` зелений |
| T8 | [e2e: файли = прев'ю, чіткість, декодування](./t08-e2e-download-files.md) | tests | T7 | 0 розбіжних модулів; 5 × 2 декодуються; гонка AC-05 |
| T9 | [e2e: збій PNG, клавіатура, озвучення](./t09-e2e-png-failure-keyboard.md) | tests | T8 | `png-failed` / `png-timeout` без файлу; один файл на подвійний Enter |
| T10 | [e2e: приватність](./t10-e2e-privacy.md) | tests | T8 | імена, `blob:`, байти файлів, 0 мережі, 0 CSP |
| T11 | [e2e: axe і CLS](./t11-e2e-a11y-layout.md) | tests | T7 | axe 0 serious/critical у 7 станах; CLS = 0 |
| T12 | [e2e: затримка](./t12-e2e-latency.md) | tests | T8 | p95 PNG ≤ 1 с, SVG ≤ 200 мс при 4× CPU |
| T13 | [Оновити дизайн-канон](./t13-docs-design-system.md) | docs | T7 | `DownloadActions` в інвентарі; `aria-disabled` замість `disabled` |

## Risks / Hard rules

- **Межа ядра:** `src/core` не імпортує `react`, `react-dom`, `@/app`, `@/features`, `@/shared`; фіча не імпортує іншу фічу; DOM (`Image`, `<canvas>`, `Blob`, `URL.createObjectURL`) — лише у фічі (`CLAUDE.md`, sad §2).
- **Очікувані збої — `Result`, не винятки:** `png-failed`, `png-timeout` (sad §8).
- **Файл = прев'ю:** обидва файли беруться з `renderSvg`; дія запускається лише при `kind === 'current'` зі знімком на момент натискання (sad §4 вибір 4, AC-05).
- **Приватність:** фіксовані імена, лише `blob:`-адреса, 0 мережевих запитів, CSP без послаблень (ADR-0001, ADR-0008 кроку 2, spec §6.1).
- **Недоступна дія — `aria-disabled`, не `disabled`;** результат озвучується рівно один раз (screens.md SCR-01).
- **Стилі лише через токени** `tokens.css`; CLS = 0 — зарезервовані місця для кнопок і рядка.
- **R1** (антиаліасинг PNG в окремих рушіях), **R2** (вбудовані браузери), **R3** (iOS Safari), **R6** (забруднений canvas у Safari) — ручний прогін 5 браузерів перед `ship`; червоний e2e T8/T12 — ескалація, а не послаблення порогу.
- **R8:** security review ADR-0001 до `sdd:ship`.
