---
status: living
updated_at: "2026-12-31"
---

# Roadmap — qr-code-generator

> **A decomposition, not a promise.** Ідея, розкладена на інкрементні кроки: що таке кожен крок,
> звідки він узявся, який завбільшки — і в якому порядку та якими паралельними доріжками ми їх
> проходимо. **Без дат** (крім історії відвантажень), **без оцінок пріоритету** — порядок і є
> пріоритизацією. *Рішення* для кожного кроку живе в його специфікації `docs/features/<slug>/`, не тут.

## Destination

Сторінка в каноні C3 англійською, українською та іспанською, де людина прямо в браузері — без сервера, збереження й аналітики — створює код потрібного типу (текст, Wi-Fi, візитка, лист, SMS, дзвінок чи чат у месенджері), наживо стилізує його (кольори, форми, логотип, рамка з підписом, прозорий фон, пресети), бачить м'яке попередження про ризики читабельності й забирає робочий PNG чи SVG потрібного для друку розміру — завантаженням, копіюванням або «поділитися».

## Steps

| # | Step | Source | Size | Status |
|---|---|---|:---:|---|
| 1 | Скелет проєкту — структура, тестова обв'язка, CI; збірка й порожній набір тестів проходять ([`_scaffold`](features/_scaffold/)) | `architecture-map.md` §Module inventory | S | shipped |
| 2 | Живий QR з тексту / посилання — поле введення + прев'ю, що перемальовується при кожній зміні (квадратні модулі) ([`live-qr-preview`](features/live-qr-preview/)) | `idea-brief.md` §1 Raw idea, §7 Recommendation | M | shipped |
| 3 | Завантаження QR у SVG і PNG ([`download-qr`](features/download-qr/)) | `idea-brief.md` §1 Raw idea | S | shipped |
| 4 | Кольори QR — колір модулів і колір фону: зразки, довільний колір, «скинути» й «поміняти місцями»; однакові кольори не застосовуються ([`qr-colors`](features/qr-colors/)) | `idea-brief.md` §1 Raw idea, §8 Open questions | S | shipped |
| 5 | Форма крапок — квадрат, заокруглений квадрат і коло для всіх модулів поза кутовими очима; у наборі лише форми, підтверджені скануванням телефонами ([`dot-shape`](features/dot-shape/)) | `idea-brief.md` §1 Raw idea, §6 Risks | S | shipped |
| 6 | Кутові «очі» — форма рамки (квадрат, заокруглений квадрат, коло), форма зіниці (ті самі три) і колір зіниці («як колір модулів» або власний); зіниця ніколи не збігається з фоном; у наборі лише форми, підтверджені скануванням телефонами ([`eye-style`](features/eye-style/)) | `idea-brief.md` §1 Raw idea, §5 Out of scope | S | shipped |
| 7 | М'яке попередження про читабельність — контраст / інверсія для пар «модулі — фон» і «зіниця — фон», з причиною й підказкою; у всіх станах прев'ю; завантаження не блокує; поріг перевіряє сходинка сканувань телефонами перед ship ([`readability-warning`](features/readability-warning/)) | `idea-brief.md` §6 Risks | S | shipped |
| 8 | Редизайн C3 — наявна v1 у візуальному каноні C3: токени, власні шрифти Onest / Unbounded, hero, картка прев'ю, акордеони «Кольори» / «Форми», StickyPreviewBar на телефоні; без нових функцій ([`c3-redesign`](features/c3-redesign/)) | `idea-brief.md` §7 Recommendation; `v2.0/qr-design-system/README.md` §Компонування | M | shipped |
| 9 | Мови інтерфейсу en / uk / es — перемикач у шапці, адреси `/`, `/uk/`, `/es/` з власним `lang` і `hreflang`, ненав'язлива плашка-пропозиція, переклад усіх рядків v1; далі кожна фіча виходить трьома мовами | `v2.0/v2.0-spec.md` §F-10; `idea-brief.md` §7 Recommendation | M | idea |
| 10 | Перемикач типів вмісту і Wi-Fi — «Text or link» / «Wi-Fi», форма збирає службовий рядок, дані типів живуть у пам'яті, лічильник заповненості від зібраного рядка; Wi-Fi-код з'єднує телефони з мережею | `v2.0/v2.0-spec.md` §F-01, §F-02 | M | idea |
| 11 | Email, SMS, дзвінок + вибір префікса країни — три форми; пошуковий вибір коду країни з початковим значенням із мови браузера (без мережевих запитів), який далі перевикористовують візитка й месенджери | `v2.0/v2.0-spec.md` §F-04, §F-05 | M | idea |
| 12 | Візитка vCard 3.0 — поля контакту, порожні поля не потрапляють у рядок, екранування, підказка при заповненості > 80% | `v2.0/v2.0-spec.md` §F-03 | S | idea |
| 13 | Месенджери — WhatsApp, Telegram, Viber (за алфавітом, жоден не за замовчуванням), підказка для Viber | `v2.0/v2.0-spec.md` §F-05 | S | idea |
| 14 | Автовизначення типу — у «Text or link» підказка «Switch» / «Keep as text» для email, телефону, `WIFI:`, `BEGIN:VCARD`; тип ніколи не змінюється сам | `v2.0/v2.0-spec.md` §F-06 | S | idea |
| 15 | Логотип у центрі — завантаження локального файлу, розмір / підкладка / форма підкладки, рівень корекції H, менший ліміт даних, безпечна растеризація SVG, нова причина в попередженні | `v2.0/v2.0-spec.md` §F-07 | M | idea |
| 16 | Прозорий фон — перемикач у кольорах, шахова сітка в прев'ю, PNG з альфа-каналом і SVG без фону, постійне нагадування замість перевірок контрасту | `v2.0/v2.0-spec.md` §F-08 | S | idea |
| 17 | Рамка з підписом — None / Label below / Label above / Badge, готові підписи мовою інтерфейсу або свій до 30 символів, вбудований шрифт, контури тексту в SVG, тиха зона не зменшується | `v2.0/v2.0-spec.md` §F-08 | M | idea |
| 18 | Розмір для друку, копіювати, поділитися — одиниці px / mm / cm / in і DPI, `pHYs` у PNG і фізичні одиниці в SVG, межа 4096 px, попередження про малий друк; «Copy image» і «Share» лише там, де браузер їх підтримує | `v2.0/v2.0-spec.md` §F-09 | M | idea |
| 19 | Пресети стилю → see [Not yet specified](#not-yet-specified) | `idea-brief.md` §8 Open questions | fog | idea |

## Not yet specified

| Area | What we'd have to learn | Blocks | How it gets sharpened |
|---|---|:---:|---|
| Пресети стилю (F-11) | У специфікації v2.0 пресетів немає взагалі: невідомо, скільки плиток і які саме, що задає плитка (кольори, форми, рамку, логотип?), що стається з виділенням після ручної зміни, чи кожен пресет (зокрема темний з інверсією, екран Mobile 7) проходить поріг 3:1 і сканування телефонами | 19 | `/sdd:specify` пресетів після кроків 15–17, коли відомо, які параметри стилю взагалі існують; огляд плиток `PresetTile` у C3 |

## Out of scope

- Сервер, акаунти, історія QR-кодів; жодних localStorage і cookies — усе працює в браузері на статичному хостингу (бриф §5).
- Динамічні QR і аналітика, зокрема лічильники відвідувань без cookies — QR містить рівно те, що введено (бриф §5).
- Градієнти й фонові зображення — лише суцільні кольори (бриф §5).
- Мережеві запити до третіх сторін — шрифти з власної збірки, а не з Google Fonts; країна не визначається за IP (бриф §5).
- MeCard — лише vCard 3.0 (бриф §5; специфікація v2.0 «Прийняті рішення» 3).
- Каталанська мова — запланована на 4.0, поза v2.0 (бриф §5; специфікація §F-10).

## Open decisions

| # | Question | Type | Owner | Blocks |
|---|---|:---:|:---:|:---:|
| D11 | Як віддати `/qr-code-generator/uk/` і `/es/` на GitHub Pages (статичні `uk/index.html` / `es/index.html` з `lang`, `hreflang`, CSP-meta) і як e2e ловить 404 прямого відкриття | research | agent | 9 |
| D12 | Чи вміщаються шрифти, іконки Tabler, каталоги перекладів і контури тексту рамки в бюджет початкового JS 120 kB — заміряти після кроків 8 і 9 | research | agent | 17 |
| D13 | Частки логотипа Small / Medium / Large на рівні H, за яких коди скануються камерою iOS, Google Lens і стороннім сканером | prototype | human | 15 |
| D14 | Оновити CLAUDE.md §Constraints («no logos or images inside the QR code») разом із кроком логотипа | task | human | 15 |

## Decisions so far

- Клієнтський застосунок без сервера, стилізація зі м'яким попередженням замість блокування → [`docs/idea-brief.md` §7](idea-brief.md)
- Стек: React + TypeScript + Vite → [`ADR-0001`](adr/0001-stack-react-typescript-vite.md)
- Бібліотека матриці за адаптером + власний SVG-рендер → [`ADR-0002`](adr/0002-qr-rendering-own-svg-renderer.md)
- Чисте ядро `src/core` + UI-фічі `src/features/*`, спільний стан у `src/app` → [`ADR-0003`](adr/0003-module-style-pure-core-feature-ui.md)
- CI на GitHub Actions, деплой на GitHub Pages → [`ADR-0004`](adr/0004-ci-github-actions-deploy-github-pages.md)
- D1 закрито: відвідувач налаштовує і колір модулів, і колір фону; однакові кольори не застосовуються → [`qr-colors/spec.md`](features/qr-colors/spec.md) §1
- D2 для крапок закрито: квадрат, заокруглений квадрат, коло; кутові очі лишаються квадратами до кроку 6; пороги D3 крок 7 калібрує на найвимогливішій формі набору → [`dot-shape/spec.md`](features/dot-shape/spec.md) §1
- D2 для кутових очей і D7 закрито: рамка й зіниця — квадрат, заокруглений квадрат, коло, незалежно; колір зіниці «як колір модулів» або власний, зіниця ≠ фон (другий блокуючий інваріант); «поміняти місцями» лишає власний колір зіниці, «скинути кольори» скидає й зіницю → [`eye-style/spec.md`](features/eye-style/spec.md) §1
- D3 закрито: поріг контрасту 3:1 за сходинкою сканувань телефонами (обидві камери прочитали 1,5–4,5:1, поріг не нижче 3:1); інверсія попереджається завжди, і камери її стабільно не читають → [`readability-warning/changelog.md`](features/readability-warning/changelog.md) «Сходинка контрасту»
- Хвиля 3 іде чотирма паралельними доріжками; тип стилю з усіма полями закладає крок 2 → рішення власника в сесії `roadmap` (цей файл, §Execution path)
- D4–D6 закрито: posture responsive-both з базою mobile-first і канон встановлено, GitHub remote і деплой на Pages працюють → [`docs/design-system.md`](design-system.md) §Platform posture, [PR #1](https://github.com/fedichkin/qr-code-generator/pull/1)
- Destination v1 досягнуто (кроки 1–7 відвантажено); новий напрям v2.0 — реальні користувачі в Україні та Іспанії, принципи v1 лишаються → [`docs/idea-brief.md` §7](idea-brief.md)
- Зміна обсягу власником: спецформати (Wi-Fi, vCard, email, SMS) і логотип у QR вийшли з `Out of scope` і входять у v2.0 → [`docs/idea-brief.md` §5](idea-brief.md)
- Порядок: редизайн C3 → мови → фічі; C3 — візуальний канон, який переносимо в наш стек, а не код для копіювання → [`docs/idea-brief.md` §7](idea-brief.md), §6 журнал доказів (Q4, Q7, Q8)
- Пресети — окрема фіча F-11, не частина редизайну → [`docs/idea-brief.md` §6](idea-brief.md) журнал доказів (Q6)
- Склад кроків v2.0: F-01 приходить разом із Wi-Fi; вибір префікса країни — у кроці Email / SMS / дзвінок; F-08 розділено на «Прозорий фон» і «Рамку з підписом»; F-09 — один крок; хвилі v2.0 з двома паралельними доріжками (вміст і стиль) → рішення власника в сесії `roadmap` (цей файл, §Execution path)
- D8 закрито: канон `docs/design-system.md` отримав шар C3 (коміт `e12dddd`, 2026-12-19) → [`docs/design-system.md`](design-system.md)
- D9 закрито: групи вибору лишаються нативними радіокнопками, C3 — лише вигляд (ARIA-ролі груп і оголошень із каталогу C3 не переносяться); ворота «без регресій» — поведінкові перевірки v1 дослівні, три дозволені види змін тестів окремими комітами до коду → [`c3-redesign/spec.md`](features/c3-redesign/spec.md) §1
- D10 закрито: на телефоні смужка прев'ю замінює sticky-квадрат, qr-colors ADR-0003 замінено в цій частині → [`c3-redesign/adr/0001`](features/c3-redesign/adr/0001-replace-phone-sticky-preview-with-overlay-preview-bar.md); чи видно на мініатюрі 76px зміну форм, власник перевірив на телефоні й прийняв значення за замовчуванням → [`c3-redesign/changelog.md`](features/c3-redesign/changelog.md) «Ручні перевірки перед ship»

## Dependency graph

```mermaid
flowchart LR
  s1["1 · Скелет"] -->|модулі, тести, CI мають існувати| s2["2 · Живий QR"]
  s2 -->|експортує вже відрендерений SVG| s3["3 · SVG / PNG"]
  s2 -->|розширює рендер і стан стилю| s4["4 · Кольори"]
  s2 -->|розширює рендер модулів| s5["5 · Форма крапок"]
  s2 -->|розширює рендер кутів| s6["6 · Кутові очі"]
  s4 -->|правило контрасту читає кольори| s7["7 · Попередження"]
  s6 -->|колір зіниці — другий передній колір для контрасту| s7
  s5 -->|пороги D3 калібрують на найвимогливішій формі крапок| s7
  s7 -->|редизайн переносить усю v1, включно з попередженням під StickyPreviewBar| s8["8 · Редизайн C3"]
  s8 -->|перемикач мови в шапці C3; обидва кроки зачіпають розмітку кожної фічі| s9["9 · Мови en/uk/es"]
  s9 -->|кожна фіча v2 виходить трьома мовами| s10["10 · Перемикач типів + Wi-Fi"]
  s9 -->|нагадування й підписи — трьома мовами| s16["16 · Прозорий фон"]
  s9 -->|готові підписи рамки мовою інтерфейсу| s17["17 · Рамка з підписом"]
  s9 -->|підсумок розміру й статуси — трьома мовами| s18["18 · Друк / копіювати / поділитися"]
  s10 -->|форми типів підключаються до перемикача| s11["11 · Email / SMS / дзвінок + префікс"]
  s11 -->|телефони беруть вибір префікса країни| s12["12 · Візитка vCard"]
  s11 -->|телефони беруть вибір префікса країни| s13["13 · Месенджери"]
  s10 -->|«Switch» веде у форму Wi-Fi| s14["14 · Автовизначення типу"]
  s11 -->|«Switch» веде у форми Email і Phone з префіксом| s14
  s12 -->|«Switch» веде у форму Contact| s14
  s10 -->|на рівні H лічильник ємності перераховується| s15["15 · Логотип"]
```

## Execution path

| Wave | Steps | Zone per step (why parallel-safe) | Unlocks |
|:---:|---|---|---|
| 1 | 1 | увесь репозиторій (new) — скелет | 2 |
| 2 | 2 | `src/core/` (new) + `src/features/` введення й прев'ю (new) + `src/app/` (new) | 3, 4, 5, 6 |
| 3 | 3 ∥ 4 ∥ 5 ∥ 6 | 3: `src/features/export/` + `src/core/export/` (new) · 4: `src/features/colors/` + `src/core/colors/` (new) + оболонка `src/app/App.tsx` / `App.module.css` (іменовані області й sticky-прев'ю на телефоні, `qr-colors` ADR-0003 — кроки 5 і 6 додають свої налаштування в область `settings`) + `colorSpace: 'srgb'` у `src/features/download-qr/browserDownload.ts` · 5: `src/features/dot-shape/` (new) + `src/core/style` + `src/core/render` (dot-shape sad §5, R4) · 6: `src/features/eye-shape/` (new) + `src/shared/ui/ShapeOptions/` (перенесено з `dot-shape`) + `src/core/style` + `src/core/render` + `src/core/colors` + `src/features/colors/` (група «Pupil color») — теки не перетинаються; спільна точка лише підключення в `src/app/App.tsx` і тип стилю, який крок 2 закладає з усіма полями (дрібний передбачуваний конфлікт, прийнято) | 7 |
| 4 | 7 | `src/core/readability/` (new) + `src/features/readability-warning/` (new) + `src/core/preview` (`settledStyle`) + `src/features/colors/` (`interim`) + оболонка `src/app/App.tsx` / `App.module.css` (область `warning`) + `--actions-block-size` у `src/shared/styles/tokens.css` / `src/features/download-qr/DownloadActions.module.css` | 8 |
| 5 | 8 | увесь UI: `src/shared/styles/` (токени C3, шрифти) + `src/shared/ui/` + `src/app/` (оболонка) + `*.module.css` у кожній `src/features/*` — один крок на хвилю, бо зачіпає все | 9 |
| 6 | 9 | `src/shared/i18n/` (new) + каталоги перекладів (new) + `index.html` і мовні точки входу `uk/`, `es/` (new) + `vite.config.ts` + рядки в кожній `src/features/*` — один крок на хвилю, бо зачіпає все | 10, 16, 17, 18 |
| 7 | 10 ∥ 16 | 10: `src/features/content-input/` + `src/core/content/` (new) + ємність у `src/core/qr/` + стан типу в `src/app/` · 16: `src/features/colors/` + `src/core/colors/` + `src/core/readability/` + фон у `src/core/render/` і `src/core/export/` + шахова сітка в `src/features/qr-preview/` — доріжки вмісту й стилю не перетинаються | 11, 15 |
| 8 | 11 ∥ 15 | 11: форми в `src/features/content-input/` + `src/core/content/` + `src/shared/ui/PhonePrefixPicker/` (new) · 15: `src/features/logo/` (new) + рівень корекції в `src/core/qr/` + вирізи в `src/core/render/` + `<image>` у `src/core/export/` + причина в `src/core/readability/` — доріжки вмісту й стилю; підкладка логотипа враховує прозорий фон кроку 16, що вже відвантажено | 12, 13, 14 |
| 9 | 12 ∥ 13 ∥ 17 | 12: форма vCard у `src/features/content-input/` + `src/core/content/` · 13: форма месенджерів там само, окремі файли · 17: `src/features/frame/` (new) + рамка в `src/core/render/` + розмір у `src/core/export/` + вбудований шрифт і його контури (new) — 12 і 13 ділять лише реєстрацію типу в перемикачі (дрібний передбачуваний конфлікт, прийнято, як у хвилі 3) | 14 |
| 10 | 14 ∥ 18 | 14: підказка в `src/features/content-input/` + розпізнавання в `src/core/content/` · 18: `src/features/download-qr/` + `pHYs` і одиниці в `src/core/export/` + причина «малий друк» у `src/core/readability/` — доріжки вмісту й стилю | — |

## Shipped

| Step | Shipped | Link |
|---|---|---|
| 1 · Скелет проєкту (`_scaffold`) | 2026-12-04 | коміт `30665ed` (scaffold: materialize skeleton) |
| 2 · Живий QR з тексту / посилання (`live-qr-preview`) | 2026-12-06 | [changelog](features/live-qr-preview/changelog.md) · [PR #1](https://github.com/fedichkin/qr-code-generator/pull/1) |
| 3 · Завантаження QR у SVG і PNG (`download-qr`) | 2026-12-07 | [changelog](features/download-qr/changelog.md) · [PR #2](https://github.com/fedichkin/qr-code-generator/pull/2) |
| 4 · Кольори QR — модулі й фон (`qr-colors`) | 2026-12-08 | [changelog](features/qr-colors/changelog.md) · [PR #3](https://github.com/fedichkin/qr-code-generator/pull/3) |
| 5 · Форма крапок — квадрат, заокруглений квадрат, коло (`dot-shape`) | 2026-12-12 | [changelog](features/dot-shape/changelog.md) · [PR #4](https://github.com/fedichkin/qr-code-generator/pull/4) |
| 6 · Кутові очі — форма рамки, форма зіниці, колір зіниці (`eye-style`) | 2026-12-14 | [changelog](features/eye-style/changelog.md) · [PR #5](https://github.com/fedichkin/qr-code-generator/pull/5) |
| 7 · М'яке попередження про читабельність (`readability-warning`) | 2026-12-17 | [changelog](features/readability-warning/changelog.md) · [PR #6](https://github.com/fedichkin/qr-code-generator/pull/6) |
| 8 · Редизайн C3 (`c3-redesign`) | 2026-12-31 | [changelog](features/c3-redesign/changelog.md) · [PR #8](https://github.com/fedichkin/qr-code-generator/pull/8) |
