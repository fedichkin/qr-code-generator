---
id: "T15"
title: "e2e: прев'ю видно на телефоні, клавіатура в групі зразків, axe і CLS"
layer: "tests"
deps: ["T11"]
blocks: []
acs: ["AC-09", "AC-10"]
files_hint: ["e2e/colors-a11y.spec.ts"]
owner: "Fedichkin Denis"
estimate: "M"
context_budget: "M"
status: "done"
step: "COMMIT"
---

<!-- To the executing agent: work from what is inlined here. If a slice is insufficient, ambiguous,
or contradicts the code in front of you, open the named file for the full text and follow that.
Do not invent the missing part. -->

# T15 — e2e: прев'ю видно на телефоні, клавіатура в групі зразків, axe і CLS

## Place in the sequence

- **Blocked by:** T11 — кольори на сторінці · **Blocks:** — · **Wave:** 7.
- **Lane:** own lane (новий файл).

## Why (user story)

> **As a** відвідувач
> **I want** обирати кольори дотиком, клавіатурою чи зі зчитувачем екрана й при цьому бачити прев'ю
> **So that** вибір кольору працює на будь-якому пристрої
>
> — `spec.md §4, US-07, verbatim` · full text: [spec.md](../spec.md)

Задача автоматизує телефонну, клавіатурну й розкладкову частини US-07.

## Inlined context

> | Телефон | на в'юпортах 360×640 і 390×844 увесь код у прев'ю лишається у видимій області, поки фокус чи дотик на будь-якому зразку, «скинути кольори» чи «поміняти місцями» (екранна клавіатура й системний вибір кольору не охоплюються, AC-09) | e2e з мобільними в'юпортами |
> | Стабільність розкладки | зсув розкладки (CLS) = 0 при появі й зникненні пояснень біля кольорів, при «скинути кольори» й «поміняти місцями» | e2e-сценарій |
> | Доступність | 0 порушень рівня serious/critical; межа кожного зразка має контраст ≥ 3:1 до поверхні сторінки (WCAG 1.4.11, axe цього не перевіряє) | автоматична a11y-перевірка (axe) в e2e + юніт-перевірка контрасту |
>
> — `spec.md §6, рядки «Телефон», «Стабільність розкладки», «Доступність», verbatim` · full text: [spec.md](../spec.md)

> Порядок Tab, як у DOM і візуальному порядку телефона: група «Module color» (зразки → «Pick module color» → «Hex code») → група «Background color» (так само) → «Reset colors» → «Swap colors» → далі DownloadActions. Доступна назва зразка «<Name> <hex>», напр. «Espresso #2a1e16».
>
> — `screens.md §SCR-01, Поведінка / Мікротекст, abridged` · full text: [screens.md](../screens.md)

> Наявні e2e-патерни: axe — `@axe-core/playwright` у `e2e/a11y-layout.spec.ts:54`; CLS — `e2e/a11y-layout.spec.ts:134-160` (PerformanceObserver `layout-shift`). Флоу 6: Tab на вибраний або перший зразок → стрілка обирає → прев'ю й поле оновлено; збіг → фокус на зразку, вибраним лишається застосований, пояснення.
>
> — `e2e/a11y-layout.spec.ts` + `sad.md §6, Flow 6, abridged`

**Fallback:** insufficient or contradicted by the code → read the named file in full
([spec.md](../spec.md) · [screens.md](../screens.md) · [sad.md](../sad.md)) and follow it. Do not guess.

## Data delta

No DB changes.

## API contract

Internal — no API surface.

## Acceptance criteria

### AC-09 — happy path

> **Given** відвідувач відкрив сторінку на телефоні (Safari на iPhone або Chrome на Android) у портретній орієнтації і бачить актуальний код
> **When** він обирає зразки кольору модулів і кольору фону
> **Then** код у прев'ю видно на екрані повністю, не гортаючи сторінку, тож наслідок кожного дотику видно одразу; те саме для «скинути кольори» й «поміняти місцями». Поки відкрито екранну клавіатуру для поля hex-коду чи системний вибір кольору (панелі операційної системи поверх сторінки), код може бути закритий: ця вимога їх не охоплює. Фокус на полі hex-коду не масштабує сторінку, а автовиправлення й автоматичні великі літери в цьому полі вимкнено
>
> — `spec.md §5, AC-09, verbatim` · full text: [spec.md](../spec.md)

### AC-10 — happy path

> **Given** відвідувач користується лише клавіатурою або зчитувачем екрана
> **When** він переходить до кольорів клавішею Tab і обирає зразки
> **Then** зразки кожного кольору утворюють одну групу перемикачів (стандартна поведінка групи радіокнопок): Tab заходить у групу на вибраний зразок, а якщо жоден зразок не вибрано (застосований колір не збігається з жодним зразком групи, AC-02) — на перший зразок групи; стрілки переходять на сусідній зразок і одразу його обирають, тож прев'ю оновлюється з кожним кроком; пробіл обирає зразок у фокусі. Зразок, що збігся б з іншим кольором, отримує фокус, але не застосовується, і з'являється пояснення з AC-05. Зчитувач називає групу («колір модулів» чи «колір фону»), назву й код кожного зразка та стан «вибрано». Вибраний зразок позначено не лише кольором, а й формою чи позначкою, а межа кожного зразка помітна на поверхні сторінки. Пояснення з AC-04 і AC-05 зчитувач ввічливо озвучує один раз; дії «скинути кольори» й «поміняти місцями» доступні з клавіатури в порядку Tab
>
> — `spec.md §5, AC-10, verbatim` · full text: [spec.md](../spec.md)

## Checklist

- [ ] `e2e/colors-a11y.spec.ts`, AC-09: для в'юпортів 360×640 і 390×844 (`hasTouch`) з вмістом — для кожного зразка обох груп, «Reset colors» і «Swap colors»: `scrollIntoViewIfNeeded` + `tap` → `boundingBox` прев'ю (`getByRole('img', { name: 'QR code for your text' })`) цілком у межах в'юпорта. Поле hex-коду: обчислений `font-size` ≥ 16px, атрибути `autocapitalize="off"`, `autocorrect="off"`, `spellcheck="false"`, `autocomplete="off"`.
- [ ] AC-10: Tab заходить у групу модулів на Black (вибраний); після hex «#ff6b35» — Tab заходить на перший зразок; `ArrowRight` → Espresso `checked`, прев'ю `fill="#2a1e16"`; `Space` обирає зразок у фокусі; модулі `#ffffff` + стрілка на White у групі фону → фокус на White, `checked` на застосованому, слот пари з `aria-live="polite"`; ролі й назви: `getByRole('radiogroup' | 'group', { name: 'Module color' })`, `getByRole('radio', { name: 'Espresso #2a1e16' })`; Tab далі доходить до «Reset colors», потім «Swap colors».
- [ ] axe: 0 serious/critical у станах `default`, `validation · invalid-hex`, `error · same-colors`.
- [ ] CLS = 0: поява й зникнення пояснення формату і пари, «Reset colors», «Swap colors».

## Edge cases

| Case | Behaviour |
|---|---|
| sticky-прев'ю перекриває зразок, по якому треба тапнути | тест скролить зразок у видиму область під sticky-квадратом; якщо тап неможливий — це дефект розкладки T6, не тесту |
| фокус у полі hex-коду на телефоні | AC-09 не вимагає видимості прев'ю — тест цей стан не перевіряє |
| мовлення зчитувача | вручну перед ship (spec §7); тут — лише ролі, назви й `aria-live` |

## Definition of Done

- [ ] `pnpm test:e2e e2e/colors-a11y.spec.ts` зелений: прев'ю в межах обох в'юпортів після кожного тапу, атрибути поля, клавіатурні сценарії AC-10, axe 0 serious/critical, CLS = 0
- [ ] lint + vet clean (`pnpm lint`, `pnpm typecheck`)
