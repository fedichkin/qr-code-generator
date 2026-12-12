---
id: "T3"
title: "Рендер: `shape-rendering=\"geometricPrecision\"` лише на `<path>` неквадратних крапок, корінь лишає `crispEdges`"
layer: "domain"
deps: ["T2"]
blocks: ["T8", "T9", "T12"]
acs: ["AC-01", "AC-03"]
files_hint: ["src/core/render/render.ts", "src/core/render/render.test.ts"]
owner: "Fedichkin Denis"
estimate: "S"
context_budget: "M"
status: "done"
step: "COMMIT"
---

<!-- To the executing agent: work from what is inlined here. If a slice is insufficient, ambiguous,
or contradicts the code in front of you, open the named file for the full text and follow that.
Do not invent the missing part. -->

# T3 — Рендер: `shape-rendering="geometricPrecision"` лише на `<path>` неквадратних крапок, корінь лишає `crispEdges`

## Place in the sequence

- **Blocked by:** T2 — шари очей у рендері · **Blocks:** T8 — точність файлів, T9 — декодування, T12 — latency · **Wave:** 3 — завершує ядро; e2e-задачі хвилі 5 перевіряють уже згладжений рендер.
- **Lane:** `src/core/render/*` з T1 і T2 — серіалізовано.

## Why (user story)

> **As a** відвідувач
> **I want** щоб обидва завантажені файли несли рівно обрану форму крапок
> **So that** файл збігається з тим, що я бачу в прев'ю
>
> — `spec.md §4, US-02, verbatim` · full text: [spec.md](../spec.md)

Задача дає колам і заокругленим квадратам згладжені краї в прев'ю й обох файлах з однієї розмітки, а квадрат і очі лишає чіткими.

## Inlined context

> Корінь `<svg>` лишає `crispEdges`. Шар крапок форми «коло» чи «заокруглений квадрат» отримує `shape-rendering="geometricPrecision"`. Прев'ю, SVG і PNG будуються з тієї самої розмітки, а `download-qr` не змінюється. Квадрат і очі піксельно ті самі, що до кроку. Фігури не виходять за свою клітинку, тож центр кожного модуля точно має свій колір (AC-03, QG-1).
>
> — `sad.md §4, вибір 3, abridged` · full text: [sad.md](../sad.md)

> - Атрибут `shape-rendering` — presentation-атрибут SVG, а не `style=`, тож production-CSP не зачеплено (ADR-0008 кроку 2).
> - **Квадрат** лишає горизонтальні смуги без атрибута, тож його `<path>` успадковує `crispEdges`.
> - **Вартість розмітки** (…) заокруглений квадрат — 403 KB і ≈ 21 мс p95 при бюджеті 100 мс. (…) Якщо e2e покаже перевищення, заокруглений квадрат переходить на компактніший запис: квадрат 0,5×0,5 із заливкою й обведенням ширини 0,5 з `stroke-linejoin="round"` (83 KB у тому самому замірі). Фігура при цьому та сама.
>
> — `adr/0003-…md §Decision outcome, «Правила», abridged` · full text: [ADR-0003](../adr/0003-anti-alias-only-non-square-dot-path-via-shape-rendering.md)

> | Шари розмітки | Фон, крапки (модулі поза `finder`, форма `dotShape`), рамки очей (`eyeFrameShape`), зіниці (`eyePupilShape`, колір `eyePupilColor ?? moduleColor`). Корінь має `crispEdges`; `geometricPrecision` отримує лише `<path>` неквадратних крапок. Порожній шар не дає `<path>`. |
>
> — `sad.md §8, «Шари розмітки», verbatim` · full text: [sad.md](../sad.md)

> **Hard rule:** SVG: атрибути `fill` мають рівно два значення — `moduleColor` і `backgroundColor` (зіниці без власного кольору малюються `moduleColor`).
>
> — `sad.md §8, «Точність кольорів у файлах», abridged` · full text: [sad.md](../sad.md)

**Fallback:** insufficient or contradicted by the code → read the named file in full
([spec.md](../spec.md) · [sad.md](../sad.md) · [adr/](../adr/)) and follow it. Do not guess.

## Data delta

No DB changes.

## API contract

Internal — no API surface.

## Acceptance criteria

### AC-01 — happy path

> **Given** прев'ю показує актуальний код квадратними крапками в будь-яких кольорах
> **When** відвідувач обирає форму крапок «коло» або «заокруглений квадрат»
> **Then** кожен темний модуль поза трьома кутовими очима одразу малюється обраною фігурою на всю клітинку модуля (коло діаметром у сторону модуля; заокруглений квадрат із радіусом кута 0,25 сторони модуля), окремою для кожного модуля, без злиття із сусідніми, а кутові очі (рамка й зіниця) лишаються квадратами. Кольори, поле тиші й розмір коду не змінюються, а обрану форму позначено як вибрану. Демо-код і застарілий код (стани прев'ю кроку 2) теж малюються обраною формою й лишаються приглушеними, тож форму можна підібрати ще до введення тексту. Повернення до форми «квадрат» дає рівно той вигляд коду, що був до цього кроку: ті самі темні модулі, кольори й розмір, а PNG піксель у піксель збігається з PNG до цього кроку (чіткі краї, суворе правило кроку 4); текст SVG-розмітки може відрізнятися
>
> — `spec.md §5, AC-01, verbatim` · full text: [spec.md](../spec.md)

### AC-03 — cross-context

> **Given** відвідувач застосував колір модулів «#2a1e16», колір фону «#fde8d7» і форму «коло», а прев'ю показує актуальний код
> **When** він завантажує код як SVG і як PNG (дії кроку 3)
> **Then** обидва файли показують ту саму форму, що й прев'ю: ті самі модулі намальовано колами, а кутові очі — квадратами. SVG-файл містить рівно ці два значення кольору. Кожен піксель PNG-файлу, як він збережений у файлі (sRGB, без вбудованого колірного профілю), — один із двох кольорів або суміш між ними в межах допуску §6 «Точність кольорів у файлах», а центр кожного модуля (центральний піксель клітинки, або центральні 2×2 пікселі, якщо модуль має парну кількість пікселів) точно має колір модулів чи колір фону. Скан кожного файлу повертає вміст символ у символ. Для форми «квадрат» діє суворе правило кроку 4: кожен піксель PNG точно дорівнює одному з двох кольорів
>
> — `spec.md §5, AC-03, verbatim` · full text: [spec.md](../spec.md)

Юніт-рівень цієї задачі — розмітка (атрибути, два `fill`); пікселі PNG перевіряє T8.

## Checklist

- [ ] `<path>` крапок для `rounded` / `circle` отримує `shape-rendering="geometricPrecision"`; для `square`, рамок і зіниць — без атрибута; корінь — `crispEdges` — `src/core/render/render.ts`
- [ ] Юніт-тести для кожної форми набору: атрибут лише на шарі крапок неквадратних форм; рівно два різні значення `fill` (`moduleColor`, `backgroundColor`) при `eyePupilColor: null`; жодного `style=` — `src/core/render/render.test.ts`

## Edge cases

| Case | Behaviour |
|---|---|
| Форма `square` | розмітка без `geometricPrecision`; PNG — 0 пікселів поза двома кольорами (еталон T7) |
| Код без жодного темного модуля поза очима (теоретично) | шар крапок порожній — `<path>` немає, атрибута теж |
| Latency-e2e (T12) перевищує 100 мс | компактний запис заокругленого квадрата з ADR-0003 — окремим рішенням, не в цій задачі |

## Definition of Done

- [ ] юніт-тести атрибута й двох `fill` для кожної форми зелені
- [ ] e2e-еталон квадрата (T7) лишається зеленим після `pnpm build`
- [ ] every Hard Rule inlined above still holds (CSP: лише presentation-атрибути)
- [ ] `pnpm typecheck`, `pnpm lint`, `pnpm format:check` clean
