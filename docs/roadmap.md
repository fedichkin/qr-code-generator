---
status: living
updated_at: "2026-12-17"
---

# Roadmap — qr-code-generator

> **A decomposition, not a promise.** Ідея, розкладена на інкрементні кроки: що таке кожен крок,
> звідки він узявся, який завбільшки — і в якому порядку та якими паралельними доріжками ми їх
> проходимо. **Без дат** (крім історії відвантажень), **без оцінок пріоритету** — порядок і є
> пріоритизацією. *Рішення* для кожного кроку живе в його специфікації `docs/features/<slug>/`, не тут.

## Destination

Мінімалістична сторінка в теплих пастельних тонах, де можна ввести текст чи посилання, наживо стилізувати QR (кольори, форма крапок, рамки й зіниці кутів), отримати м'яке попередження про ризик нечитабельності й завантажити робочий PNG або SVG — з тестами, CI та деплоєм на GitHub Pages.

## Steps

| # | Step | Source | Size | Status |
|---|---|---|:---:|---|
| 1 | Скелет проєкту — структура, тестова обв'язка, CI; збірка й порожній набір тестів проходять ([`_scaffold`](features/_scaffold/)) | `architecture-map.md` §Module inventory | S | spec'd |
| 2 | Живий QR з тексту / посилання — поле введення + прев'ю, що перемальовується при кожній зміні (квадратні модулі) ([`live-qr-preview`](features/live-qr-preview/)) | `idea-brief.md` §1 Raw idea, §7 Recommendation | M | shipped |
| 3 | Завантаження QR у SVG і PNG ([`download-qr`](features/download-qr/)) | `idea-brief.md` §1 Raw idea | S | shipped |
| 4 | Кольори QR — колір модулів і колір фону: зразки, довільний колір, «скинути» й «поміняти місцями»; однакові кольори не застосовуються ([`qr-colors`](features/qr-colors/)) | `idea-brief.md` §1 Raw idea, §8 Open questions | S | shipped |
| 5 | Форма крапок — квадрат, заокруглений квадрат і коло для всіх модулів поза кутовими очима; у наборі лише форми, підтверджені скануванням телефонами ([`dot-shape`](features/dot-shape/)) | `idea-brief.md` §1 Raw idea, §6 Risks | S | shipped |
| 6 | Кутові «очі» — форма рамки (квадрат, заокруглений квадрат, коло), форма зіниці (ті самі три) і колір зіниці («як колір модулів» або власний); зіниця ніколи не збігається з фоном; у наборі лише форми, підтверджені скануванням телефонами ([`eye-style`](features/eye-style/)) | `idea-brief.md` §1 Raw idea, §5 Out of scope | S | shipped |
| 7 | М'яке попередження про читабельність — контраст / інверсія для пар «модулі — фон» і «зіниця — фон», з причиною й підказкою; у всіх станах прев'ю; завантаження не блокує; поріг перевіряє сходинка сканувань телефонами перед ship ([`readability-warning`](features/readability-warning/)) | `idea-brief.md` §6 Risks | S | shipped |

## Not yet specified

Порожньо — кожен крок можна сформулювати вже зараз; незакриті питання — у `## Open decisions`.

## Out of scope

- Сервер, акаунти, історія QR-кодів — усе працює в браузері на статичному хостингу (бриф §5).
- Динамічні QR і аналітика — QR містить рівно те, що введено (бриф §5).
- Спеціальні формати (Wi‑Fi, vCard, email, SMS) — лише довільний текст або посилання (бриф §5).
- Градієнти й фонові зображення — лише суцільні кольори (бриф §5).
- Будь-які зображення в QR (логотип, картинки в кутах) — «вміст кутів» = лише форма й колір зіниці (бриф §5).

## Open decisions

| # | Question | Type | Owner | Blocks |
|---|---|:---:|:---:|:---:|
| D4 | Пріоритет мобільної версії (mobile-first / desktop-first / responsive) | grilling | human | 2 |
| D5 | Встановити дизайн-канон теплої пастельної палітри (`/sdd:design-system`) перед першою UI-фічею | task | human | 2 |
| D6 | Налаштувати GitHub remote для деплою на Pages | task | human | 1 |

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
```

## Execution path

| Wave | Steps | Zone per step (why parallel-safe) | Unlocks |
|:---:|---|---|---|
| 1 | 1 | увесь репозиторій (new) — скелет | 2 |
| 2 | 2 | `src/core/` (new) + `src/features/` введення й прев'ю (new) + `src/app/` (new) | 3, 4, 5, 6 |
| 3 | 3 ∥ 4 ∥ 5 ∥ 6 | 3: `src/features/export/` + `src/core/export/` (new) · 4: `src/features/colors/` + `src/core/colors/` (new) + оболонка `src/app/App.tsx` / `App.module.css` (іменовані області й sticky-прев'ю на телефоні, `qr-colors` ADR-0003 — кроки 5 і 6 додають свої налаштування в область `settings`) + `colorSpace: 'srgb'` у `src/features/download-qr/browserDownload.ts` · 5: `src/features/dot-shape/` (new) + `src/core/style` + `src/core/render` (dot-shape sad §5, R4) · 6: `src/features/eye-shape/` (new) + `src/shared/ui/ShapeOptions/` (перенесено з `dot-shape`) + `src/core/style` + `src/core/render` + `src/core/colors` + `src/features/colors/` (група «Pupil color») — теки не перетинаються; спільна точка лише підключення в `src/app/App.tsx` і тип стилю, який крок 2 закладає з усіма полями (дрібний передбачуваний конфлікт, прийнято) | 7 |
| 4 | 7 | `src/core/readability/` (new) + `src/features/readability-warning/` (new) + `src/core/preview` (`settledStyle`) + `src/features/colors/` (`interim`) + оболонка `src/app/App.tsx` / `App.module.css` (область `warning`) + `--actions-block-size` у `src/shared/styles/tokens.css` / `src/features/download-qr/DownloadActions.module.css` | — |

## Shipped

| Step | Shipped | Link |
|---|---|---|
| 2 · Живий QR з тексту / посилання (`live-qr-preview`) | 2026-12-06 | [changelog](features/live-qr-preview/changelog.md) · [PR #1](https://github.com/fedichkin/qr-code-generator/pull/1) |
| 3 · Завантаження QR у SVG і PNG (`download-qr`) | 2026-12-07 | [changelog](features/download-qr/changelog.md) · [PR #2](https://github.com/fedichkin/qr-code-generator/pull/2) |
| 4 · Кольори QR — модулі й фон (`qr-colors`) | 2026-12-08 | [changelog](features/qr-colors/changelog.md) · [PR #3](https://github.com/fedichkin/qr-code-generator/pull/3) |
| 5 · Форма крапок — квадрат, заокруглений квадрат, коло (`dot-shape`) | 2026-12-12 | [changelog](features/dot-shape/changelog.md) · [PR #4](https://github.com/fedichkin/qr-code-generator/pull/4) |
| 6 · Кутові очі — форма рамки, форма зіниці, колір зіниці (`eye-style`) | 2026-12-14 | [changelog](features/eye-style/changelog.md) · [PR #5](https://github.com/fedichkin/qr-code-generator/pull/5) |
| 7 · М'яке попередження про читабельність (`readability-warning`) | 2026-12-17 | [changelog](features/readability-warning/changelog.md) · [PR #6](https://github.com/fedichkin/qr-code-generator/pull/6) |
