---
id: "T13"
title: "e2e: SVG і PNG несуть рівно застосовану пару для стандартної, пастельної й інверсної пар"
layer: "tests"
deps: ["T4", "T11", "T12"]
blocks: []
acs: ["AC-08"]
files_hint: ["e2e/colors-download.spec.ts"]
owner: "Fedichkin Denis"
estimate: "M"
context_budget: "M"
status: "done"
step: "COMMIT"
---

<!-- To the executing agent: work from what is inlined here. If a slice is insufficient, ambiguous,
or contradicts the code in front of you, open the named file for the full text and follow that.
Do not invent the missing part. -->

# T13 — e2e: SVG і PNG несуть рівно застосовану пару для стандартної, пастельної й інверсної пар

## Place in the sequence

- **Blocked by:** T4 — canvas у sRGB, T11 — кольори на сторінці, T12 — класифікатор за відомими кольорами · **Blocks:** — · **Wave:** 7 — паралельно з T14–T18.
- **Lane:** own lane (новий файл).

## Why (user story)

> **As a** відвідувач
> **I want** щоб обидва завантажені файли несли рівно обрані кольори
> **So that** файл збігається з тим, що я бачу в прев'ю
>
> — `spec.md §4, US-06, verbatim` · full text: [spec.md](../spec.md)

Задача доводить у справжньому Chromium, що файли — точна копія прев'ю в будь-якій парі кольорів.

## Inlined context

> | Точність кольорів у файлах (коли всі форми — крапки, рамки й зіниці кутових очей — квадратні) | SVG містить рівно два значення кольору — застосовані колір модулів і колір фону; 0 пікселів PNG поза цими двома кольорами | порівнюються збережені у файлі значення пікселів (sRGB, без вбудованого колірного профілю), а не те, що показує екран: e2e-аналіз пікселів у Chromium + файли, завантажені вручну в кожному з 5 браузерів перед ship |
> | Відповідність файлу прев'ю для нестандартних пар | 0 розбіжних модулів між файлом і прев'ю для трьох пар: стандартна, пастельна (світле на світлому), інверсія | e2e; модулі розпізнаються за відомими застосованими кольорами, а не за порогом яскравості «темніше за 128» |
>
> — `spec.md §6, рядки «Точність кольорів», «Відповідність файлу прев'ю», abridged` · full text: [spec.md](../spec.md)

> **How verify:** e2e-аналіз пікселів у Chromium (`pngjs`, сирі значення sRGB) і підрахунок значень кольору в SVG; модулі розпізнаються за відомими застосованими кольорами, а не за порогом яскравості «темніше за 128».
>
> — `sad.md §10, QG-1, abridged` · full text: [sad.md](../sad.md)

> Харнес `e2e/support/download.ts`: `download(page, format)`, `pixelColours(bytes)` → `#rrggbbaa`, `moduleMatrix(bytes, modules, colours)` (T12), `previewMarkup(page)`, `svgMatrix(svg)`, `decodePng(bytes)`; `e2e/support/decode.ts` — сканування. Поле hex-коду в межах групи: `within(getByRole('group', { name: 'Module color' }))` / «Background color», підпис «Hex code».
>
> — `e2e/support/download.ts` + `screens.md §SCR-01, Мікротекст, abridged`

**Fallback:** insufficient or contradicted by the code → read the named file in full
([spec.md](../spec.md) · [sad.md](../sad.md) · [screens.md](../screens.md)) and follow it. Do not guess.

## Data delta

No DB changes.

## API contract

Internal — no API surface.

## Acceptance criteria

### AC-08 — cross-context

> **Given** відвідувач застосував колір модулів «#2a1e16» і колір фону «#fde8d7», а прев'ю показує актуальний код
> **When** він завантажує код як SVG і як PNG (дії кроку 3)
> **Then** обидва файли несуть рівно ці кольори: SVG-файл містить саме ці два значення кольору, кожен піксель PNG-файлу, як він збережений у файлі (sRGB, без вбудованого колірного профілю), точно дорівнює одному з двох кольорів, а поле тиші в обох файлах має колір фону. Скан кожного файлу повертає вміст символ у символ. Поки біля поля показано пояснення з AC-04 чи AC-05, файли несуть останню застосовану пару кольорів, тобто збігаються з прев'ю, а не з текстом у полі; дійсний код, набраний у полі, застосовується переходом з поля ще до завантаження (AC-02)
>
> — `spec.md §5, AC-08, verbatim` · full text: [spec.md](../spec.md)

## Checklist

- [ ] `e2e/colors-download.spec.ts`: хелпер «застосувати пару» через поля hex-коду (набрати + Enter) у межах груп.
- [ ] Тест AC-08: вміст «https://example.com», пара `#2a1e16` / `#fde8d7`; SVG — множина значень `fill` / кольорів = рівно `{#2a1e16, #fde8d7}`; PNG — `pixelColours` = рівно `{#2a1e16ff, #fde8d7ff}`; кутовий піксель (поле тиші) обох файлів = фон; скан кожного файлу = вміст.
- [ ] Параметризований тест трьох пар: стандартна (`#000000` / `#ffffff`), пастельна (наприклад модулі «#fbe1e1» на фоні «#fff6dc»), інверсія («Swap colors» зі стандартної) → `moduleMatrix(png, modules, colours)` дорівнює `svgMatrix(previewMarkup)`, 0 розбіжних модулів.
- [ ] Тест «пояснення біля поля»: у полі фону «orange» + Enter (пояснення формату), завантажити обидва файли → кольори = остання застосована пара.

## Edge cases

| Case | Behaviour |
|---|---|
| пастельна пара не сканується телефоном | e2e не вимагає скану пастелі/інверсії камерою — це ручний прогін перед ship (spec §6 «Ручне сканування»); `jsqr` на інверсії може не декодувати — тоді перевіряється лише матриця, а скан — для стандартної й AC-08-пари |
| у PNG з'явився третій колір (згладжування) | тест червоний — це дефект растеризації, не тесту |

## Definition of Done

- [ ] `pnpm test:e2e e2e/colors-download.spec.ts` зелений: AC-08-пара (SVG рівно 2 кольори, PNG 0 сторонніх пікселів, поле тиші = фон, скан = вміст), три пари з 0 розбіжних модулів, файли з поясненням біля поля = остання застосована пара
- [ ] lint + vet clean (`pnpm lint`, `pnpm typecheck`)
