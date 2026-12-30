---
id: T4
title: "Підключити Onest і Unbounded із власної збірки з preload латиниці"
layer: "infra"
deps: ["T3"]
blocks: ["T19", "T20"]
acs: ["AC-14"]
files_hint: ["src/shared/styles/fonts.css", "src/shared/styles/fonts/", "src/shared/styles/global.css", "src/shared/styles/tokens.css", "vite.config.ts", "e2e/fonts.spec.ts"]
owner: "Fedichkin Denis"
estimate: "M"
context_budget: "M"
status: "done"
step: "COMMIT"
---

# T4 — Підключити Onest і Unbounded із власної збірки з preload латиниці

## Place in the sequence

- **Blocked by:** T3 — Перенести токени C3 у `tokens.css` і додати тест відповідності та сканер прямих значень · **Blocks:** T19 — Перевірити в e2e сторінку C3: клавіатура, axe, приватність, CLS завантаження, T20 — Видалити перехідні токени v1 і звести `docs/design-system.md` до коду C3 · **Wave:** 3. Після T3, бо стеки шрифтів — токени. Паралельно з компонентами C3.
- **Lane:** спільні файли з T2 (`e2e/fonts.spec.ts`); T15 (`src/shared/styles/tokens.css`) — серіалізуються.

## Why (user story)

> **As a** відвідувач
> **I want** щоб сторінка нічого не зберігала й не зверталася до сторонніх сайтів, зокрема за шрифтами
> **So that** мій вміст і мій візит лишаються приватними
>
> — `spec.md §4, US-06, verbatim` · full text: [spec.md](../spec.md)

Сторінка отримує шрифти C3 без жодного звернення до сторонніх сайтів.

## Inlined context

> - **Файли.** 8 унікальних woff2 (Onest і Unbounded × latin, latin-ext, cyrillic, cyrillic-ext) копіюються в `src/shared/styles/fonts/` разом із файлом ліцензії OFL. Каталог `docs/v2.0/` лишається каноном і в збірку не потрапляє.
>
> — `adr/0003-self-host-c3-variable-fonts-via-vite-with-latin-preload.md §Decision outcome, «Файли», verbatim` · full text: [0003-self-host-c3-variable-fonts-via-vite-with-latin-preload.md](../adr/0003-self-host-c3-variable-fonts-via-vite-with-latin-preload.md)

> - **`@font-face`.** `src/shared/styles/fonts.css` (імпортується з `global.css`) має 8 блоків: `font-family: 'Onest'` з `font-weight: 400 700` і `'Unbounded'` з `font-weight: 600 700`, `unicode-range` кожного набору дослівно з `fonts.css` C3, `font-display: swap`. URL відносні, тож Vite додає хеш і базовий шлях `/qr-code-generator/`.
>
> — `adr/0003-self-host-c3-variable-fonts-via-vite-with-latin-preload.md §Decision outcome, «@font-face», verbatim` · full text: [0003-self-host-c3-variable-fonts-via-vite-with-latin-preload.md](../adr/0003-self-host-c3-variable-fonts-via-vite-with-latin-preload.md)

> - **Preload.** Плагін `fontPreload` у `vite.config.ts` (у `transformIndexHtml` збірки) знаходить у бандлі хешовані імена `Onest-latin` і `Unbounded-latin` і додає в `<head>` `<link rel="preload" as="font" type="font/woff2" crossorigin>`. Інші набори не попередньо завантажуються й ідуть лише за `unicode-range` (кирилиця з'являється, коли відвідувач вводить кирилицю, AC-14).
>
> — `adr/0003-self-host-c3-variable-fonts-via-vite-with-latin-preload.md §Decision outcome, «Preload», verbatim` · full text: [0003-self-host-c3-variable-fonts-via-vite-with-latin-preload.md](../adr/0003-self-host-c3-variable-fonts-via-vite-with-latin-preload.md)

> - **Стек шрифтів.** Токени `--font-body` / `--font-display` (назви — ADR-0004) закінчуються системним стеком v1 як запасним. Якщо e2e CLS на 360×640 чи 1280×800 перевищить 0,05, додається запасний `@font-face` з `local()` системного шрифту й метриками `size-adjust` / `ascent-override` під Onest; рішення від цього не змінюється.
>
> — `adr/0003-self-host-c3-variable-fonts-via-vite-with-latin-preload.md §Decision outcome, «Стек шрифтів», verbatim` · full text: [0003-self-host-c3-variable-fonts-via-vite-with-latin-preload.md](../adr/0003-self-host-c3-variable-fonts-via-vite-with-latin-preload.md)

> **Hard rule:**
>
> | Шрифти | ≤ 100 kB шрифтів передано для англомовного інтерфейсу з порожнім полем; набори символів інших мов вантажаться лише тоді, коли такі символи є на сторінці; усі шрифти — з власного сайту | e2e: сума переданих байтів шрифтових файлів після завантаження сторінки |
>
> — `spec.md §6, «Шрифти», verbatim` · full text: [spec.md](../spec.md)

> **Hard rule:**
>
> - Production-CSP задає `vite.config.ts` (`CONTENT_SECURITY_POLICY`, meta лише в збірці, live-qr-preview ADR-0008): `default-src 'self'; connect-src 'none'; …`. `font-src` не задано, тож шрифти з власного сайту дозволені через `default-src 'self'`. Жодного inline `style=` у розмітці; змінні CSS задаються лише через CSSOM. Політика не змінюється (spec §6.1).
>
> — `sad.md §2, «Production-CSP», verbatim` · full text: [sad.md](../sad.md)

**Стан коду на момент розбиття (`9e6d196`):**

- Файли накреслень однієї родини й набору однакові байт у байт (перевірено md5): копіюй по одному, 8 файлів.
- Файлу ліцензії OFL у `docs/v2.0/qr-design-system/fonts/` немає. Візьми офіційні тексти OFL з репозиторіїв Onest і Unbounded разом із рядками copyright; не складай їх з пам'яті.

**Fallback:** якщо зрізу бракує або він суперечить коду, відкрий названий файл повністю ([spec.md](../spec.md) · [sad.md](../sad.md) · [screens.md](../screens.md) · [adr/](../adr/)) і дій за ним. Не вигадуй.

## Data delta

No DB changes.

## API contract

Internal — no API surface.

## Acceptance criteria

### AC-14 — authorization

> **Given** відвідувач ввів вміст кирилицею (наприклад, «Привіт, світ»), відкрив «Shapes» і змінив кольори й форми
> **When** він перезавантажує сторінку або відкриває її знову, зокрема інша людина на тому самому пристрої
> **Then** поле вмісту порожнє, налаштування стилю за замовчуванням, а відкрито знову «Colors»: сторінка не зберігає ні вмісту, ні налаштувань, ні стану акордеонів ні в адресі сторінки, ні в сховищі браузера. Від першого запиту сторінки до кінця сесії, зокрема коли на сторінці з'являються кириличні символи й підвантажується потрібний для них шрифт, сторінка не звертається до жодного іншого сайту, а політика безпеки сторінки не фіксує жодного порушення. Акаунтів немає, тож сторінка однакова для будь-якого відвідувача, і ніхто інший не бачить, що він вводив
>
> — `spec.md §5, AC-14, verbatim` · full text: [spec.md](../spec.md)

## Checklist

- [x] Скопіювати 8 woff2 у `src/shared/styles/fonts/`, додати тексти ліцензій.
- [x] Написати `fonts.css` (8 `@font-face`, `unicode-range` дослівно з `fonts.css` C3) і стеки з системним запасом v1; якщо `--font-body` відрізняється від C3 — додати до масиву відхилень.
- [x] Плагін `fontPreload` у `vite.config.ts`: два `<link rel="preload">`; якщо файл не знайдено, збірка падає зі зрозумілою помилкою.
- [x] `e2e/fonts.spec.ts`: сума байтів шрифтів ≤ 100 kB на порожньому полі, кирилиця вантажиться лише після вводу кирилиці, усі запити на власний сайт.

## Edge cases

| Case | Behaviour |
|---|---|
| Vite змінив назви ресурсів | `pnpm build` падає, а не пропускає preload мовчки |
| Введено «Привіт, світ» | приходить лише кириличний набір Onest з власного сайту |
| Шрифт не завантажився | текст видно системним стеком, політика безпеки не послаблюється |

## Definition of Done

- [x] `e2e/fonts.spec.ts` зелений: ≤ 100 kB, 0 запитів до інших сайтів, кирилиця на вимогу
- [x] У зібраному `index.html` рівно два preload шрифтів, а CSP-meta не змінено (`e2e/csp.spec.ts` зелений)
- [x] `pnpm build` у межах 120 kB JS
- [x] Кожен Hard rule вище й далі виконується
- [x] `pnpm typecheck`, `pnpm lint`, `pnpm format:check` чисті
