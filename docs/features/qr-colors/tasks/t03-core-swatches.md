---
id: "T3"
title: "Додати набори зразків `MODULE_SWATCHES` / `BACKGROUND_SWATCHES` і `matchingSwatch` у `src/core/colors`"
layer: "domain"
deps: ["T1", "T5"]
blocks: ["T8"]
acs: ["AC-01", "AC-02"]
files_hint: ["src/core/colors/swatches.ts", "src/core/colors/swatches.test.ts", "src/core/colors/index.ts"]
owner: "Fedichkin Denis"
estimate: "S"
context_budget: "M"
status: "done"
step: "COMMIT"
---

<!-- To the executing agent: work from what is inlined here. If a slice is insufficient, ambiguous,
or contradicts the code in front of you, open the named file for the full text and follow that.
Do not invent the missing part. -->

# T3 — Додати набори зразків `MODULE_SWATCHES` / `BACKGROUND_SWATCHES` і `matchingSwatch` у `src/core/colors`

## Place in the sequence

- **Blocked by:** T1 — модуль `src/core/colors`, T5 — токен межі зразка й тестовий хелпер контрасту `src/test/contrast.ts` · **Blocks:** T8 — `ColorField` · **Wave:** 2.
- **Lane:** ділить `src/core/colors/index.ts` з T1 і T2 — серіалізовано.

## Why (user story)

> **As a** відвідувач
> **I want** обрати колір модулів зразком кольору або довільно, через системний вибір кольору чи hex-код
> **So that** код має мій колір, і я одразу бачу це в прев'ю
>
> — `spec.md §4, US-01, verbatim` · full text: [spec.md](../spec.md)

Задача дає готові зразки обох груп і правило позначки: який зразок вибраний для застосованого кольору.

## Inlined context

> | Зразки кольору | По 6 на колір, перший — стандартний (закриває spec §8 OQ1). Колір модулів: Black `#000000`, Espresso `#2a1e16`, Burgundy `#7a1f2b`, Rust `#9a3b12`, Olive `#4a5a1c`, Plum `#4b2a4f`; кожен ≥ 6.98:1 з білим фоном. Колір фону: White `#ffffff`, Cream `#fff6dc`, Peach `#fde8d7`, Apricot `#fcd5b5`, Blush `#fbe1e1`, Sage `#e3eedb`; кожен ≥ 15.3:1 з чорними модулями. Тож будь-яка пара «зразок + стандарт» має контраст ≥ 4.5:1. Константи ядра, а не токени: кольори QR — дані експорту (ADR-0007 кроку 2). Позначку визначає `matchingSwatch` — збіг застосованого кольору зі зразками саме цієї групи. |
>
> — `sad.md §8, «Зразки кольору», verbatim` · full text: [sad.md](../sad.md)

> `MODULE_SWATCHES`, `BACKGROUND_SWATCHES` (`{ name, color }`, перший — стандартний); `matchingSwatch(swatches, color)`.
>
> — `adr/0001, Decision outcome «Межі», abridged` · full text: [adr/0001](../adr/0001-add-colors-feature-with-pure-core-colors-module.md)

> | Доступна назва зразка | «<Name> <hex>», напр. «Espresso #2a1e16» | … |
>
> — `screens.md §SCR-01, Мікротекст, abridged` · full text: [screens.md](../screens.md)

> **Hard rules:** `src/core` imports nothing from `react`, `react-dom`, `@/app`, `@/features`, `@/shared`. · QR colors are export data, not the UI theme — core constants, not `tokens.css` (`src/core/style/style.ts` header, ADR-0007 кроку 2).
>
> — `CLAUDE.md §Structure and dependency rule, abridged` · full text: [CLAUDE.md](../../../../CLAUDE.md)

**Fallback:** insufficient or contradicted by the code → read the named file in full
([spec.md](../spec.md) · [sad.md](../sad.md) · [screens.md](../screens.md)) and follow it. Do not guess.

## Data delta

No DB changes.

## API contract

Internal — no API surface.

## Acceptance criteria

### AC-01 — happy path

> **Given** прев'ю показує актуальний код чорними модулями на білому фоні
> **When** відвідувач обирає зразок кольору модулів, наприклад темно-коричневий
> **Then** модулі в прев'ю, разом із рамками й зіницями кутових очей, одразу стають цього кольору, а колір фону й поле тиші не змінюються. Обраний зразок позначено як вибраний, а поле hex-коду кольору модулів показує його код. Демо-код і застарілий код (стани прев'ю кроку 2) теж малюються обраними кольорами й лишаються приглушеними, тож кольори можна підібрати ще до введення тексту
>
> — `spec.md §5, AC-01, verbatim` · full text: [spec.md](../spec.md)

### AC-02 — happy path (фрагмент про позначку)

> Якщо довільний колір збігається з одним зі зразків, цей зразок позначено як вибраний; інакше жоден зразок не позначено. Це правило діє після будь-якої дії, що змінює колір (зразок, системний вибір, hex-код, «скинути кольори», «поміняти місцями»): позначку в групі зразків кожного кольору завжди визначає збіг застосованого кольору зі зразками саме цієї групи.
>
> — `spec.md §5, AC-02, abridged` · full text: [spec.md](../spec.md)

## Checklist

- [ ] `src/core/colors/swatches.ts`: `interface Swatch { readonly name: string; readonly color: HexColor }`; `MODULE_SWATCHES`, `BACKGROUND_SWATCHES` — заморожені масиви в порядку з sad §8; кольори проходять `isHexColor` при створенні (як `hex()` у `style.ts`).
- [ ] `matchingSwatch(swatches, color): Swatch | null` — збіг без урахування регістру.
- [ ] Реекспорт у `src/core/colors/index.ts`.
- [ ] `src/core/colors/swatches.test.ts`: перший зразок кожної групи дорівнює `DEFAULT_STYLE`; кожен зразок модулів ≥ 4.5:1 з `#ffffff`, кожен зразок фону ≥ 4.5:1 з `#000000` (хелпер `contrastRatio` з `@/test/contrast`, T5); назви унікальні; випадки `matchingSwatch` з Edge cases.

## Edge cases

| Case | Behaviour |
|---|---|
| `matchingSwatch(MODULE_SWATCHES, '#2a1e16')` | Espresso |
| `matchingSwatch(MODULE_SWATCHES, '#ff6b35')` (довільний) | `null` — жоден не позначено |
| `matchingSwatch(MODULE_SWATCHES, '#fde8d7')` (після swap модулі стали Peach) | `null` — збіг шукається лише в своїй групі |
| колір у верхньому регістрі | збіг знайдено |

## Definition of Done

- [ ] `pnpm test src/core/colors/swatches.test.ts` проходить, включно з перевіркою контрасту ≥ 4.5:1 кожної пари «зразок + стандарт»
- [ ] every Hard Rule inlined above still holds
- [ ] lint + vet clean (`pnpm lint`, `pnpm typecheck`)
