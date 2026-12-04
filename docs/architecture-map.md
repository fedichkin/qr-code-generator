---
status: current
mode: greenfield-bootstrap
updated_at: "2026-12-04"
reflects_commit: "329e59e"
language: "typescript"
build_cmd: "pnpm build"
test_cmd: "pnpm test"
lint_cmd: "pnpm lint"
migration_tool: ""
frontend: "react + css-modules"
---

# Architecture map — qr-code-generator

> **Цільовий фундамент** (`mode: greenfield-bootstrap`): що саме матеріалізує `/sdd:scaffold`,
> а не опис наявного коду. Створено `survey`; читають specify / design / data-model / implement.
> Після scaffold і перших фіч оновлюється через `survey`, коли репозиторій відійде від `reflects_commit`.
> Шляхи `src/…` і конфіги нижче — **цільові**: їх створить scaffold (`docs/features/_scaffold/tasks.json`).

## Stack

- Language / runtime: TypeScript (strict), рантайм — браузер; Node.js 24 LTS лише для інструментів (ADR-0001, `docs/adr/0001-stack-react-typescript-vite.md`)
- Frameworks: React + Vite (SPA, статична збірка в `dist/`); бібліотека матриці QR (`qrcode-generator` або `uqr` — обирає й додає перша фіча, що рендерить QR, у design) + власний SVG-рендер у `src/core` (ADR-0002, `docs/adr/0002-qr-rendering-own-svg-renderer.md`)
- Package manager: pnpm (версія зафіксована в `package.json` → `packageManager`)
- Build / test / lint (скрипти `package.json`):
  - `pnpm build` — `tsc -b && vite build` → `dist/`
  - `pnpm test` — `vitest run` (юніт `src/core` + компонентні тести в jsdom)
  - `pnpm test:e2e` — `playwright test` (Chromium, проти `vite preview`)
  - `pnpm lint` — `eslint .`
  - `pnpm typecheck` — `tsc -b --noEmit` (роль vet / статичного аналізу)
  - `pnpm format:check` — `prettier --check .`
- CI / доставка: GitHub Actions → GitHub Pages (ADR-0004, `docs/adr/0004-ci-github-actions-deploy-github-pages.md`)

## C4 — system as it is

Цільова базова лінія (сервера й сховища немає, все виконується в браузері).

```mermaid
C4Container
    title Цільові контейнери — qr-code-generator
    Person(user, "Користувач", "Вводить текст або посилання, налаштовує стиль, завантажує QR")
    System_Boundary(browser, "Браузер користувача") {
        Container(ui, "UI-фічі", "React + CSS Modules", "Поле введення, панель налаштувань, прев'ю, експорт")
        Container(core, "Ядро QR", "TypeScript, чисті функції", "Матриця, SVG-рендер форм, правило ризикованих налаштувань, підготовка експорту")
        Container(matrix, "Бібліотека матриці", "npm-пакет", "Кодує текст у матрицю модулів QR")
    }
    System_Ext(pages, "GitHub Pages", "Статичний хостинг збірки dist/")
    Rel(user, pages, "Відкриває сторінку", "HTTPS")
    Rel(user, ui, "Вводить дані й налаштування")
    Rel(ui, core, "Викликає рендер і перевірку при кожній зміні")
    Rel(core, matrix, "Отримує матрицю через адаптер")
```

## Module inventory

| Module | Path | Layers | Wired at | Responsibility |
|---|---|---|---|---|
| core | `src/core/` | domain (чисті функції, без React/DOM) | імпортується з `src/features/*` | кодування тексту в матрицю (адаптер бібліотеки), SVG-рендер форм крапок / рамок / зіниць, правило ризикованих налаштувань, підготовка SVG/PNG-експорту |
| features | `src/features/<feature>/` | ui (компоненти + хуки фічі + `*.module.css`) | `src/app/App.tsx` | частини сторінки: введення, налаштування, прев'ю, експорт |
| shared/ui | `src/shared/ui/` | ui-примітиви | імпортується з `src/features/*` | Button, Select, ColorPicker тощо — перевикористовувані примітиви |
| shared/styles | `src/shared/styles/` | дизайн-токени + глобальні стилі | `src/app/main.tsx` (глобальний імпорт) | CSS-змінні: кольори (теплі пастельні), відступи, типографіка, радіуси |
| app | `src/app/` | composition root | `index.html` → `src/app/main.tsx` | точка входу, збирає сторінку з фіч |
| e2e | `e2e/` | тести в справжньому браузері | `playwright.config.ts` | сценарії від введення до завантаження PNG/SVG |

Правило залежностей (ADR-0003, `docs/adr/0003-module-style-pure-core-feature-ui.md`):
`app → features → shared/ui, core`; `core` не імпортує нічого з `app`, `features`, `shared` чи `react`.
Фіча не імпортує іншу фічу напряму: спільний стан піднімається в `src/app`.

## Conventions (cited — the rules a new feature must match)

- **Module wiring / registration:** фіча експортує свій кореневий компонент з `src/features/<feature>/index.ts`; `src/app/App.tsx` компонує фічі й тримає спільний стан (текст + налаштування QR) — `docs/adr/0003-module-style-pure-core-feature-ui.md`
- **Межа модулів:** ESLint `no-restricted-imports` для `src/core/**` забороняє `react`, `react-dom` і `@/features|app|shared` — `eslint.config.js` (створить scaffold); рішення — `docs/adr/0003-module-style-pure-core-feature-ui.md`
- **Error handling:** функції `core` не кидають винятків для очікуваних помилок (порожній ввід, дані завеликі для QR) — повертають `Result<T, CoreError>` = `{ ok: true, value } | { ok: false, error: { code, message } }` з `src/core/result.ts`; UI показує помилку inline біля поля. Попередження про читабельність — окреме значення, а не помилка (бриф §6.1 — не блокує завантаження) — `docs/idea-brief.md`
- **IDs:** не застосовується — сутностей, що зберігаються, немає.
- **Persistence / DB access:** немає — стан живе в пам'яті сторінки (React state у `src/app`); сервера й сховища немає (бриф §5) — `docs/idea-brief.md`
- **Migrations:** не застосовується — бази даних немає (`migration_tool: ""`).
- **Tests:** поруч із кодом, `*.test.ts(x)`; `src/core` — юніт-тести Vitest (чисті функції, вхід → вихід, включно з SVG-рядком); компоненти — Vitest + Testing Library у jsdom (поведінка очима користувача, запити за роллю/лейблом); `e2e/*.spec.ts` — Playwright у Chromium для того, що jsdom не вміє (canvas → PNG, завантаження файлів) — `vitest.config.ts`, `playwright.config.ts` (створить scaffold)
- **Inter-module communication:** прямі виклики функцій; дані течуть вниз через props, події — вгору через колбеки; глобального стору немає — `docs/adr/0003-module-style-pure-core-feature-ui.md`
- **UI / styling:** React-компоненти + CSS Modules (`Component.module.css`), значення лише через CSS-змінні з `src/shared/styles/tokens.css`, без хардкоду кольорів у компонентах — див. §Frontend / UI foundation
- **Imports:** alias `@/` → `src/` (`tsconfig.json` + `vite.config.ts`)
- **Code / commits:** код, тести, імена тестів і commit-повідомлення англійською; документи пайплайну — українською.
- **CI:** один workflow `.github/workflows/ci.yml`: install → `pnpm typecheck` → `pnpm lint` → `pnpm format:check` → `pnpm test` → `pnpm build` → `pnpm test:e2e`; на `main` — деплой `dist/` на GitHub Pages — `docs/adr/0004-ci-github-actions-deploy-github-pages.md`

## Datastores

| Store | Engine | Accessed via | Notes |
|---|---|---|---|
| — | — | — | сховищ немає: без сервера, акаунтів та історії (бриф §5). Стан — у пам'яті сторінки |

## Frontend / UI foundation

- **Component library / design system:** власні примітиви в `src/shared/ui/`, без сторонніх UI-кітів; канон дизайну встановить `/sdd:design-system` перед першою UI-фічею
- **Design tokens:** CSS-змінні в `src/shared/styles/tokens.css` (кольори теплої пастельної палітри, відступи, типографіка, радіуси); єдине джерело для `/sdd:design-system`
- **Styling approach:** CSS Modules (`*.module.css`, вбудовано у Vite) + CSS-змінні; без Tailwind / CSS-in-JS
- **Shared primitives:** з'являться з першими фічами (Button, Select, ColorPicker, …) у `src/shared/ui/<Primitive>/`; нові фічі спершу перевикористовують наявні
- **State / data-fetching:** React local state + похідні значення (`useMemo`) у `src/app`; data-fetching немає
- **Closest UI precedent:** поки немає — перший екран після scaffold (`src/app/App.tsx` + перша фіча) стане прецедентом; оновити цей рядок через `survey`

## Where things live / closest precedents

- Нова логіка QR (форма крапки, рамки, зіниці, правило читабельності, експорт) → `src/core/<area>/` як чиста функція + `*.test.ts` поруч; підключається до UI лише через `src/features/*`.
- Нова частина сторінки → `src/features/<feature>/` (компонент + `*.module.css` + `*.test.tsx`), експорт з `index.ts`, підключення в `src/app/App.tsx`.
- Новий UI-примітив → `src/shared/ui/<Primitive>/`, лише якщо його потребують ≥2 фічі; інакше живе у фічі.
- Новий наскрізний сценарій користувача → `e2e/<scenario>.spec.ts`.
- Прецедентів фіч поки немає; першу реалізовану фічу зафіксує повторний `survey`.

## Constraints & known tech-debt

- **Без сервера** (бриф §5): жодного бекенду, API чи сховища; уся логіка в браузері.
- **GitHub Pages у підпапці**: Vite `base: '/qr-code-generator/'`; абсолютні шляхи до ресурсів ламаються без неї. Потрібен GitHub remote (зараз не налаштований).
- **Межі v1** (бриф §5): лише суцільні кольори, без градієнтів, логотипів і зображень у QR; «вміст кутів» = форма й колір зіниці.
- **PNG через canvas**: у jsdom не працює — експорт PNG перевіряється лише Playwright-тестами.
- **Читабельність** (бриф §6.1): попередження спирається на наближене правило (контраст / інверсія), а не на реальне сканування; пороги визначаться в specify/design.
- **Бібліотека матриці** за одним адаптером у `src/core` — заміна не повинна зачіпати рендер.

## Reconciliation with the authored architecture doc

Авторського архітектурного документа немає (ні `docs/architecture.md`, ні `ARCHITECTURE.md`, ні `CLAUDE.md`); ця мапа — поточне джерело правди. Узгоджено з `docs/idea-brief.md` (§5 межі, §6 ризики, §7 напрям) та ADR-0001…0004 у `docs/adr/`.
