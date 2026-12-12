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
```

**Хвилі:** 1 — T1 ∥ T7 · 2 — T2 ∥ T4 · 3 — T3 ∥ T5 · 4 — T6 · 5 — T8 ∥ T9 ∥ T10 ∥ T11 ∥ T12.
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

## Risks / Hard rules

- `src/core` без React / DOM / `@/features`; фіча не імпортує іншу фічу (ADR-0003 проєкту, ESLint).
- До розмітки доходить лише форма закритого набору; значення поза набором мовчки ігнорується, без пояснення (spec §6.1).
- Квадрат — PNG піксель у піксель як до кроку; SVG — рівно два значення `fill` (spec §6, ADR-0002, ADR-0003).
- Production-CSP не послаблюється: лише presentation-атрибути, жодного `style=` (ADR-0008 кроку 2).
- Бюджет початкового JS ≤ 120 kB gzip.
- Геометрію після ручних сканувань не змінювати без повторних сканувань (spec AC-05, sad §8).
- R4: крок 6 (`eye-style`) починається після мерджу кроку 5 — спільні `src/core/render`, `src/core/style`, `App.tsx`.
