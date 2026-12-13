---
id: "T13"
title: "e2e: клавіатура (Tab, стрілки, пробіл), axe, телефонні в'юпорти 360×640 / 390×844, ціль дотику ≥ 44×44, CLS = 0; контраст токенів мініатюр"
layer: "tests"
deps: ["T8"]
blocks: []
acs: ["AC-12", "AC-13"]
files_hint: ["e2e/eye-style-a11y.spec.ts", "src/shared/styles/tokens.test.ts"]
owner: "Fedichkin Denis"
estimate: "M"
context_budget: "M"
status: "done"
step: "COMMIT"
---

<!-- To the executing agent: work from what is inlined here. If a slice is insufficient, ambiguous,
or contradicts the code in front of you, open the named file for the full text and follow that.
Do not invent the missing part. -->

# T13 — e2e: клавіатура (Tab, стрілки, пробіл), axe, телефонні в'юпорти 360×640 / 390×844, ціль дотику ≥ 44×44, CLS = 0; контраст токенів мініатюр

## Place in the sequence

- **Blocked by:** T8 — Підключити `EyeShapeSettings` в області `settings` `App` під `DotShapeSettings` · **Blocks:** — · **Wave:** 4 — Четверта хвиля: після сторінки T8.
- **Lane:** own lane.

## Why (user story)

> **As a** відвідувач
> **I want** обирати форми й колір зіниці дотиком, клавіатурою чи зі зчитувачем екрана й при цьому бачити прев'ю
> **So that** налаштування очей працюють на будь-якому пристрої
>
> — `spec.md §4, US-06, verbatim` · full text: [spec.md](../spec.md)

Задача доводить, що налаштування очей працюють з клавіатури, зчитувача й телефона.

## Inlined context

> **SCR-01 `focus · keyboard`.** Відвідувач із клавіатурою чи зчитувачем екрана переходить Tab (зокрема з поля «Hex code» — тоді спершу `editing · hex-draft`). Порядок Tab такий: … «Pupil color» (одна зупинка на групу зразків) → системний вибір зіниці → «Hex code» зіниці → «Reset colors» → «Swap colors» → «Dot shape» → «Frame shape» → «Pupil shape» → «Download SVG». Фокус заходить у групу форм на вибрану форму, кільце фокуса (3px `--color-focus-ring`, відступ 2px) обводить картку. Зчитувач називає групу, назву форми й стан, напр. «Frame shape, group. Square, radio button, selected, 1 of 3». Перед першою групою він може назвати й область «Corner eyes». Стрілка вправо чи вниз (вліво чи вгору) переводить фокус на сусідню форму й одразу її обирає (з останньої — на першу), тож прев'ю оновлюється з кожним кроком (→ `success · shape-applied`). Пробіл обирає форму у фокусі; на вже вибраній нічого не змінюється. У «Pupil color» фокус заходить на позначений варіант: у режимі «як колір модулів» це «Same as module color», і зчитувач каже «Pupil color, group. Same as module color, radio button, selected, 1 of 6». Якщо позначеного немає (довільний власний колір), фокус заходить на перший варіант без вибору. Далі колір зіниці з клавіатури працює так само, як кольори кроку 4 (qr-colors `focus` / стрілки / пробіл). Сфокусований варіант не ховається під sticky-прев'ю на телефоні (наявний `scroll-padding-top` оболонки). Safari на macOS переходить Tab на радіокнопки лише з увімкненим «Press Tab to highlight each item» (dot-shape `sad.md` §11 R7). AC-12; Flow 1 (стрілка, пробіл); ux-flows US-06 (вузли F, SR, AR, SP, NX, CZ, OUT) *Components:* Focus ring, App shell, ColorField, NEW: EyeShapeSettings, NEW: ShapeOptions, NEW: EyeThumbnail.
>
> — `screens.md SCR-01, state «focus · keyboard», verbatim (table cells joined)` · full text: [screens.md](../screens.md)

> **SCR-01 `focus · touch (phone)`.** `< 48rem`, портретна орієнтація (Safari на iPhone, Chrome на Android), прев'ю показує актуальний код. Відвідувач прокручує до «Pupil color» чи «Corner eyes» і торкається варіантів форм, «Same as module color» чи зразків зіниці. Квадрат прев'ю sticky вгорі (`--preview-size-sm` + відступи `--space-2`, ≈ 240 px), налаштування прокручуються під ним. Тож на в'юпортах 360×640 і 390×844 увесь код видно повністю, поки дотик чи фокус на будь-якому з цих варіантів, і наслідок кожного дотику видно одразу. Ціль дотику ≥ 44×44 CSS-пікселі: картка форми ≈ 104×80 px на 360 px, зразок ≈ 48×48 px, картка «Same as module color» — на весь рядок, заввишки 48 px. Фокус у полі «Hex code» зіниці знімає sticky з прев'ю, як і в кроці 4 (qr-colors `focus · hex-field (phone)`); AC-13 цей час не охоплює. AC-13, spec §6 «Телефон»; `sad.md` §8 «Розкладка й телефон»; ux-flows US-06 (вузол PH) *Components:* App shell, QrPreview, ColorField, NEW: EyeShapeSettings, NEW: ShapeOptions, NEW: EyeThumbnail.
>
> — `screens.md SCR-01, state «focus · touch (phone)», verbatim (table cells joined)` · full text: [screens.md](../screens.md)

> **Телефон** — на в'юпортах 360×640 і 390×844 увесь код у прев'ю лишається у видимій області, поки фокус чи дотик на будь-якому варіанті форми рамки, форми зіниці чи кольору зіниці; ціль дотику кожного варіанта ≥ 44×44 CSS-пікселі. *Measurement:* e2e з мобільними в'юпортами
>
> — `spec.md §6, «Телефон», verbatim (table cells joined)` · full text: [spec.md](../spec.md)

> **Стабільність розкладки** — зсув розкладки (CLS) = 0 при зміні налаштувань очей і при появі чи зникненні пояснень біля кольору зіниці. *Measurement:* e2e-сценарій
>
> — `spec.md §6, «Стабільність розкладки», verbatim (table cells joined)` · full text: [spec.md](../spec.md)

> **Доступність** — 0 порушень рівня serious/critical; межа й мініатюра кожного варіанта форми рамки й зіниці мають контраст ≥ 3:1 до поверхні сторінки (WCAG 1.4.11, axe цього не перевіряє). *Measurement:* автоматична a11y-перевірка (axe) в e2e + юніт-перевірка контрасту токенів
>
> — `spec.md §6, «Доступність», verbatim (table cells joined)` · full text: [spec.md](../spec.md)

**Fallback:** insufficient or contradicted by the code → read the named file in full
([spec.md](../spec.md) · [sad.md](../sad.md) · [screens.md](../screens.md) · [adr/](../adr/)) and follow it. Do not guess.

## Data delta

No DB changes.

## API contract

Internal — no API surface.

## Acceptance criteria

### AC-12 — happy path

> **Given** відвідувач користується лише клавіатурою або зчитувачем екрана
> **When** він переходить до налаштувань кутових очей клавішею Tab і обирає форми та колір зіниці
> **Then** форми рамки й форми зіниці утворюють дві окремі групи перемикачів (стандартна поведінка групи радіокнопок, як у форми крапок кроку 5): Tab заходить у групу на вибрану форму, стрілки переходять на сусідню форму й одразу її обирають, тож прев'ю оновлюється з кожним кроком, а пробіл обирає форму у фокусі. Зчитувач називає групу («форма рамки», «форма зіниці»), назву кожної форми й стан «вибрано». Кожну форму показано статичною мініатюрою ока з видимим підписом назви: частину ока, яку обирає група (рамку чи зіницю), намальовано цією формою й виділено, друга частина квадратна й приглушена, і мініатюра не залежить від інших виборів; вибрану форму позначено не лише кольором, а мініатюри й межа кожного варіанта помітні на поверхні сторінки й намальовані кольорами інтерфейсу з дизайн-токенів, а не кольорами, які обрав відвідувач. Колір зіниці працює з клавіатури й зчитувача екрана так само, як кольори кроку 4, а варіант «як колір модулів» досяжний із клавіатури як частина групи зразків кольору зіниці (AC-03), і зчитувач називає його й стан «вибрано»
>
> — `spec.md §5, AC-12, verbatim` · full text: [spec.md](../spec.md)

### AC-13 — happy path

> **Given** відвідувач відкрив сторінку на телефоні (Safari на iPhone або Chrome на Android) у портретній орієнтації і бачить актуальний код
> **When** він торкається форм рамки, форм зіниці чи зразків кольору зіниці
> **Then** код у прев'ю видно на екрані повністю, не гортаючи сторінку, тож наслідок кожного дотику видно одразу
>
> — `spec.md §5, AC-13, verbatim` · full text: [spec.md](../spec.md)

## Checklist

- [ ] Клавіатурний сценарій і порядок Tab, назви груп і станів — `e2e/eye-style-a11y.spec.ts`
- [ ] axe-перевірка сторінки з відкритими групами
- [ ] Мобільні в'юпорти: видимість коду в прев'ю, розміри цілей, CLS через PerformanceObserver
- [ ] Пари токенів мініатюр — `src/shared/styles/tokens.test.ts` (розширити, якщо пар ще немає)

## Edge cases

| Case | Behaviour |
|---|---|
| Стрілка з останньої форми | фокус і вибір на першій |
| Пробіл на вже вибраній | нічого не змінюється |

## Definition of Done

- [ ] `e2e/eye-style-a11y.spec.ts` проходить: Tab заходить на вибрану форму, стрілка обирає й оновлює прев'ю, групи названі «Frame shape» / «Pupil shape», «Same as module color» досяжна в групі «Pupil color», axe — 0 serious/critical, код у прев'ю повністю видимий під час фокуса чи дотику на кожному варіанті на обох в'юпортах, цілі ≥ 44×44, CLS = 0; `tokens.test.ts` підтверджує ≥ 3:1 для `--color-swatch-border`, `--color-text`, `--color-text-muted` до поверхонь.
- [ ] every Hard Rule inlined above still holds (чисте ядро без React/DOM, фіча не імпортує фічу, лише токени, без `style=`)
- [ ] `pnpm typecheck`, `pnpm lint`, `pnpm format:check`, `pnpm test` clean; `pnpm build` + `pnpm test:e2e` clean
