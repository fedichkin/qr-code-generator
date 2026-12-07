---
id: T8
title: "e2e: завантажені SVG і PNG збігаються з прев'ю, чіткі й декодуються (5 зразків × 2 формати, гонка AC-05)"
layer: "tests"
deps: ["T7"]
blocks: ["T9", "T10", "T12"]
acs: ["AC-01", "AC-02", "AC-05", "AC-07"]
files_hint: ["e2e/download.spec.ts", "e2e/support/download.ts"]
owner: "Fedichkin Denis"
estimate: "M"
context_budget: "M"
status: "done"
step: "COMMIT"
---

# T8 — e2e: завантажені SVG і PNG збігаються з прев'ю, чіткі й декодуються

## Place in the sequence

- **Blocked by:** T7 — Підключити `DownloadActions` в `App` · **Blocks:** T9 — e2e: збій PNG і клавіатура, T10 — e2e: приватність, T12 — e2e: затримка (усі використовують хелпер `e2e/support/download.ts`) · **Wave:** 5.
- **Lane:** own lane; створює `e2e/support/download.ts`, який T9, T10, T12 лише імпортують.

## Why (user story)

> **As a** відвідувач
> **I want** одним натисканням завантажити актуальний код як SVG
> **So that** я маю векторний файл для друку будь-якого розміру чи для макета
>
> — `spec.md §4, US-01, verbatim` · full text: [spec.md](../spec.md)

Задача доводить у справжньому Chromium головну обіцянку кроку — «файл = прев'ю» — для обох форматів, усіх п'яти зразків і гонки зі зміною вмісту.

## Inlined context

> | Чіткість PNG (коли всі форми … квадратні …) | сторона ≥ 1024 px; кожен модуль — однакова ціла кількість пікселів; 0 пікселів проміжних відтінків, лише кольори стилю | e2e-аналіз пікселів завантаженого файлу |
> | Відповідність файлу прев'ю | 0 розбіжних модулів між завантаженим файлом і кодом у прев'ю на момент натискання, для SVG і PNG | e2e: декодування матриці з файлу й порівняння з прев'ю |
> | Читабельність завантажених файлів | 5/5 зразків (латинське посилання, кирилиця, емодзі, кінцевий пробіл, вміст максимальної довжини) × 2 формати декодуються у вхід символ у символ | автоматичне декодування файлів у CI + ручне сканування … |
>
> — `spec.md §6, NFR rows, abridged` · full text: [spec.md](../spec.md)

> - **How verify:** e2e у Chromium проти production-збірки: перехоплення завантаження Playwright, декодування матриці з файлу (`jsqr`; PNG через `pngjs`, SVG через растеризацію в тесті) й порівняння з матрицею прев'ю на момент натискання; аналіз пікселів PNG (сторона, масштаб, набір кольорів); e2e гонки «натиснув PNG → змінив вміст» з перевіркою декодованого тексту.
>
> — `sad.md §10, QG-1, abridged` · full text: [sad.md](../sad.md)

> Пікселів на модуль = ⌈1024 / n⌉, сторона = масштаб × n: 1025–1116 px. SVG оголошує той самий розмір у `width`/`height`.
>
> — `adr/0003-size-exports-to-smallest-integer-scale-side-of-at-least-1024-px.md §Considered options + §Decision outcome, ADR-0003, abridged` · full text: [ADR-0003](../adr/0003-size-exports-to-smallest-integer-scale-side-of-at-least-1024-px.md)

> **Hard rules:** `e2e/*.spec.ts`: Playwright in Chromium against `vite preview` — for what jsdom cannot do (canvas → PNG, file downloads). · Code, tests, test names and commit messages in English.
>
> — `CLAUDE.md §Tests, §Language, abridged` · full text: [CLAUDE.md](../../../../CLAUDE.md)

Наявні хелпери: `e2e/support/content.ts` (`MAX_CONTENT_BYTES = 504`, `appendAsPaste`), `e2e/support/decode.ts` (`jsqr` + `pngjs`, `decodePreview`).

**Fallback:** insufficient or contradicted by the code → read the named file in full
([spec.md](../spec.md) · [sad.md](../sad.md) · [screens.md](../screens.md) · [adr/](../adr/)) and follow it. Do not guess.

## Data delta

No DB changes.

## API contract

Internal — no API surface.

## Acceptance criteria

### AC-01 — happy path

> **Given** прев'ю показує актуальний код для «https://example.com»
> **When** відвідувач натискає «завантажити SVG»
> **Then** браузер зберігає файл із запропонованим ім'ям «qr-code.svg» (суфікс, який браузер сам додає до повторного файлу, як-от «qr-code (1).svg», допустимий) — точну копію коду в прев'ю: той самий код, поле тиші, фон і кольори. Файл відкривається окремо в переглядачі зображень у визначеному розмірі, а не крихітним чи розтягнутим, а скан його з екрана повертає «https://example.com»
>
> — `spec.md §5, AC-01, verbatim` · full text: [spec.md](../spec.md)

### AC-02 — happy path

> **Given** прев'ю показує актуальний код
> **When** відвідувач натискає «завантажити PNG»
> **Then** браузер зберігає «qr-code.png» — квадрат зі стороною щонайменше 1024 пікселі, де кожен модуль займає однакову цілу кількість пікселів, а коли всі форми (крапки, рамки й зіниці кутових очей) квадратні, межі чіткі, без розмитих проміжних відтінків (кроки 5 і 6 переглядають це правило для інших форм). Зображення збігається з прев'ю: той самий код, поле тиші, фон і кольори
>
> — `spec.md §5, AC-02, verbatim` · full text: [spec.md](../spec.md)

### AC-05 — domain invariant

> **Given** прев'ю показує актуальний код для «Привіт 👋 » (з кінцевим пробілом)
> **When** відвідувач натискає «завантажити PNG» і, поки файл готується, дописує текст або робить його задовгим
> **Then** файл кодує рівно «Привіт 👋 » (інваріант «завантажений файл — копія актуального коду на момент натискання»). Дія завантаження запускається лише для коду, актуального на момент натискання: демо-код і код, що вже був застарілим на момент натискання, ніколи не зберігаються. Скан будь-якого завантаженого файлу повертає символ у символ вміст поля на момент натискання
>
> — `spec.md §5, AC-05, verbatim` · full text: [spec.md](../spec.md)

### AC-07 — happy path

> **Given** відвідувач відкрив сторінку в Safari на iPhone або в Chrome на Android і бачить актуальний код
> **When** він натискає «завантажити SVG» чи «завантажити PNG»
> **Then** телефон зберігає файл або показує системний діалог збереження, і збережений файл містить той самий код; сторінка поруч із кнопками коротко підтверджує, який файл передано на збереження
>
> — `spec.md §5, AC-07, verbatim` · full text: [spec.md](../spec.md)

## Checklist

- [ ] `e2e/support/download.ts`: `download(page, 'SVG' | 'PNG')` → `{ download, bytes: Buffer }` (`page.waitForEvent('download')` + клік); `decodePng(bytes)` (`pngjs` + `jsqr`); `rasterizeSvg(page, svgText)` → PNG-буфер (відкрити SVG як зображення на порожній сторінці в оголошеному розмірі й зняти скриншот); `moduleMatrix(png, pixelsPerModule)` — вибірка центрів модулів; `previewMarkup(page)` — `outerHTML` inline-SVG прев'ю до натискання.
- [ ] `e2e/download.spec.ts`:
  - AC-01: «https://example.com» → `suggestedFilename() === 'qr-code.svg'`; `width`/`height` = сторона за правилом ADR-0003 і рівні; `viewBox` і `<path d>` збігаються з SVG прев'ю; растеризований файл декодується в «https://example.com».
  - AC-02: PNG — `width === height ≥ 1024`, `side % n === 0`; множина кольорів пікселів ⊆ {`moduleColor`, `backgroundColor`} з `DEFAULT_STYLE`; матриця модулів = матриця прев'ю (0 розбіжностей).
  - 5 зразків × 2 формати: латинське посилання, кирилиця, емодзі, кінцевий пробіл, вміст рівно 504 байти — декодуються символ у символ.
  - AC-05: «Привіт 👋 » → `addInitScript` сповільнює `HTMLCanvasElement.prototype.toBlob` на ~1 с (менше за 5 с) → клік PNG → поки готується, дописати текст; окремий прогін — зробити задовгим → декодований PNG = «Привіт 👋 ».
  - AC-07 (автоматична частина): у `devices['Pixel 7']` контексті Chromium дотик (`tap`) на кожну кнопку дає файл і рядок «SVG download started.» / «PNG download started.»; збереження на реальних телефонах — ручне перед ship (spec §7).

## Edge cases

| Case | Behaviour |
|---|---|
| вміст рівно 504 байти (n = 93) | PNG 1116 × 1116, 12 px на модуль; декодується |
| кінцевий пробіл | декодований текст закінчується пробілом (порівняння `toBe`, без `trim`) |
| AC-05 — вміст став задовгим під час підготовки | PNG однаково зберігається й кодує «Привіт 👋 »; рядок — «Shorten the text…» |
| повторне SVG-завантаження | друга подія `download` з тим самим `suggestedFilename()` (суфікс додає вже браузер при збереженні) |

## Definition of Done

- [ ] `pnpm test:e2e e2e/download.spec.ts` зелений у проєкті `chromium` проти production-збірки: тести `AC-01 …`, `AC-02 …`, `decodes 5 samples × 2 formats`, `AC-05 …` (обидва варіанти гонки), `AC-07 …` (Pixel 7)
- [ ] жоден тест не послаблено: 0 розбіжних модулів, 0 проміжних відтінків; збій тут — ескалація (sad §11 R1), а не зміна порогу
- [ ] lint + vet clean (`pnpm lint`, `pnpm typecheck`)
