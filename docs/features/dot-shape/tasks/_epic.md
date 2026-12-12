# Epic — dot-shape

> **Spec:** [spec.md](../spec.md) · **Design:** [sad.md](../sad.md) · **Screens:** [screens.md](../screens.md) · **UX flows:** [ux-flows.md](../ux-flows.md) · **ADRs:** [adr/](../adr/) · Data model / API — немає (маршрут `quick`, сховища й зовнішнього інтерфейсу немає).

## Goal

Відвідувач за одну сесію обирає форму крапок — квадрат, заокруглений квадрат або коло — і отримує прев'ю та обидва завантажені файли рівно в цій формі й обраних кольорах, а кутові очі лишаються квадратами до кроку 6 (spec §2). У наборі лишаються лише форми, що декодуються в CI і мають 4/4 ручних сканувань перед ship (spec AC-05).

## Scope

- **In:** `src/core/style` (набір форм і межа довіри), `src/core/render` (геометрія `shapes.ts`, шари очей, згладжування неквадратних крапок), нова фіча `src/features/dot-shape`, підключення в `src/app`, e2e-харнес і сценарії `e2e/`, зона кроку 5 у `docs/roadmap.md`.
- **Out:** форми рамки й зіниці очей (крок 6), з'єднані форми, ромби, дрібні точки, попередження про форму, різні форми для частин коду, запам'ятовування форми між відвідуваннями (spec §3). Ручні сканування телефонами й прогін у 5 браузерах — `ship`, не задачі.

## Task map

```mermaid
flowchart LR
    T1["T1 domain: DotShape + shapes.ts"] --> T2["T2 domain: eye layers"]
    T7["T7 tests: pixel harness + square reference"] --> T2
    T2 --> T3["T3 domain: geometricPrecision"]
    T1 --> T4["T4 ui: ShapeThumbnail + labels"]
    T4 --> T5["T5 ui: DotShapeSettings"]
    T5 --> T6["T6 wiring: App + roadmap"]
    T3 --> T8["T8 tests: file fidelity"]
    T6 --> T8
    T3 --> T9["T9 tests: decode per shape"]
    T6 --> T9
    T6 --> T10["T10 tests: keyboard, phone, a11y"]
    T6 --> T11["T11 tests: flows, privacy, CSP"]
    T3 --> T12["T12 tests: latency"]
    T6 --> T12
    T6 --> T13["T13 docs: review F1 trace"]
    T6 --> T14["T14 tests: review F2 status reset"]
    T5 --> T15["T15 ui: review F3 line-height"]
    T5 --> T16["T16 docs: review F4 design-system"]
    T5 --> T17["T17 docs: review R1 blocks + DAG"]
    T6 --> T17
    T6 --> T18["T18 docs: review R2 tasks.json fields"]
```

**Хвилі:** 1 — T1 ∥ T7 · 2 — T2 ∥ T4 · 3 — T3 ∥ T5 · 4 — T6 · 5 — T8 ∥ T9 ∥ T10 ∥ T11 ∥ T12.
**Follow-up з рев'ю 2026-12-12:** раунд 1 — T13 ∥ T14 ∥ T15 ∥ T16 · раунд 2 — T17 ∥ T18.
**Лейни:** T1 → T2 → T3 ділять `src/core/render/*` (T1 — compile-coupled: розширення `DotShape` ламає `switch` у `render.ts`, тож T1 сам переводить його на `shapes.ts`). T7 має бути змерджена до T2: еталон квадрата рендериться кодом до кроку.

## Tasks

See [tracker.md](./tracker.md) for status. Machine contract: [tasks.json](../tasks.json).

| # | Task | Layer | Blocked by | DoD (short) |
|---|---|---|---|---|
| T1 | [`DotShape`, `DOT_SHAPES`, `isDotShape`, геометрія крапок](./t01-domain-dot-shape-set-and-geometry.md) | domain | — | юніт-тести набору й геометрії; квадрат байт у байт |
| T2 | [Шари крапок / рамок / зіниць](./t02-domain-render-eye-layers.md) | domain | T1, T7 | інваріант матриці для v1/7/17; еталон квадрата зелений |
| T3 | [`geometricPrecision` лише для неквадратних крапок](./t03-domain-anti-alias-non-square-dots.md) | domain | T2 | атрибут і два `fill` для кожної форми |
| T4 | [`ShapeThumbnail` і `SHAPE_LABELS`](./t04-ui-shape-thumbnail-and-labels.md) | ui | T1 | мініатюра `aria-hidden`, лише токени |
| T5 | [`DotShapeSettings`](./t05-ui-dot-shape-settings.md) | ui | T4 | група «Dot shape», `isDotShape`-межа, контраст токенів |
| T6 | [Підключення в `App` + зона в роадмапі](./t06-wiring-app-dot-shape-settings.md) | wiring | T5 | `App.test` для AC-01/02/09; бюджет JS |
| T7 | [Піксельний харнес і еталон квадрата](./t07-tests-e2e-pixel-module-harness.md) | tests | — | `svgMatrix` прибрано; еталон зелений |
| T8 | [Точність файлів для кожної форми](./t08-tests-e2e-file-fidelity-per-shape.md) | tests | T3, T6 | 0 розбіжних модулів, допуск ±2, центри |
| T9 | [Декодер для кожної форми](./t09-tests-e2e-decode-per-shape.md) | tests | T3, T6 | 504 байти декодуються з DPR 2/3 і файлів |
| T10 | [Клавіатура, телефон, a11y, CLS](./t10-tests-e2e-phone-keyboard-a11y.md) | tests | T6 | стрілки, axe 0, ≥ 44×44, CLS = 0 |
| T11 | [Потоки, приватність, CSP](./t11-tests-e2e-flows-privacy-csp.md) | tests | T6 | hex-чернетка, stale, bfcache, 0 запитів |
| T12 | [Latency форм](./t12-tests-e2e-shape-latency.md) | tests | T3, T6 | p95 ≤ 100 мс при 4× CPU |
| T13 | [Рев'ю F1: трасованість AC-03/05/06/08](./t13-docs-trace-gap-review-f1.md) | docs | T6 | AC-03/06/08 і стани в T6; AC-05 у tracker |
| T14 | [Рев'ю F2: тест скидання статусу при зміні форми](./t14-tests-download-status-reset-on-shape.md) | tests | T6 | `App.test` ловить втрату скидання |
| T15 | [Рев'ю F3: `--line-height-tight` у назві картки](./t15-ui-card-name-line-height.md) | ui | T5 | токен у `.name`; e2e міряє line-height |
| T16 | [Рев'ю F4: реєстрація в design-system](./t16-docs-design-system-registration.md) | docs | T5 | screens.md → design-system.md:54/55 |
| T17 | [Рев'ю R1: обернений `blocks` і DAG `_epic.md`](./t17-docs-blocks-inverse-review-r1.md) | docs | T5, T6 | `blocks` = обернення `deps`; T13–T18 у DAG |
| T18 | [Рев'ю R2: поля контракту `tasks.json` і `dod` T6](./t18-docs-tasks-json-contract-review-r2.md) | docs | T6 | лише поля контракту; `dod` T6 з AC-03/06/08 |

## Risks / Hard rules

- `src/core` без React / DOM / `@/features`; фіча не імпортує іншу фічу (ADR-0003 проєкту, ESLint).
- До розмітки доходить лише форма закритого набору; значення поза набором мовчки ігнорується, без пояснення (spec §6.1).
- Квадрат — PNG піксель у піксель як до кроку; SVG — рівно два значення `fill` (spec §6, ADR-0002, ADR-0003).
- Production-CSP не послаблюється: лише presentation-атрибути, жодного `style=` (ADR-0008 кроку 2).
- Бюджет початкового JS ≤ 120 kB gzip.
- Геометрію після ручних сканувань не змінювати без повторних сканувань (spec AC-05, sad §8).
- R4: крок 6 (`eye-style`) починається після мерджу кроку 5 — спільні `src/core/render`, `src/core/style`, `App.tsx`.
