---
status: Living
tool: code               # figma | pencil | code — the single committed source of the design-tool choice (never sdd.local.md: that file is per-developer + gitignored)
figma_file: ""           # tool: figma → the Figma file URL/key the canon lives in; else ""
pen_file: ""             # tool: pencil → the .pen library path (e.g. docs/design/library.pen); else ""
updated_at: "2026-12-30"
---

# Design system — qr-code-generator

> **Дизайн-канон** проєкту. Його один раз створює `design-system`, а читають `ux-flows`,
> `screens`, `implement` і `review`. Файл закомічено, бо вибір інструмента й інвентар спільні
> для всієї команди, а не налаштування окремого розробника. Інвентарем **коду** лишається
> `docs/architecture-map.md` §Frontend / UI foundation. Цей файл описує **дизайнерський** бік:
> інструмент, платформу, токени, інвентар компонентів і спільні для всіх екранів правила.
> Якщо фундамент зміниться, онови канон через `/sdd:design-system`.
>
> **C3 у коді (з кроку 8, c3-redesign).** Візуальний канон — дизайн-система **C3**
> (`docs/v2.0/qr-design-system/`): теракотова шапка-герой, графітовий акцент, шрифти Onest /
> Unbounded, іконки Tabler. Крок 8 переніс у C3 усю сторінку, пастельної теми v1 у `src` більше
> немає. Рядки інвентаря з `file:line` — те, що є в коді; рядки без нього — ціль кроків 9–19.

## Platform posture

- **Posture:** responsive-both, база mobile-first. QR часто створюють на телефоні, щоб одразу ним поділитися, але на десктопі має бути видно прев'ю поруч із налаштуваннями. C3 це зберігає: макети `docs/v2.0/screens/Mobile *.png` (360px) і `Desktop *.png`.
- **Розкладка C3** (`docs/v2.0/qr-design-system/README.md` §Компонування):
  - Зверху суцільна шапка `hero`: заголовок-дія («Make a QR code»), підзаголовок, перемикач мови LanguageSwitch праворуч (на телефоні — під заголовком), ряд TypePills, картка вводу MainInput (або форма типу), рядок переповнення. Над шапкою за потреби — SuggestBar (крок 9).
  - `< 48rem`: одна колонка: картка вводу → картка прев'ю з діями завантаження й «Size for print» → «Pick a look» (сітка PresetTile) → акордеони (Colors, Shapes, Logo, Frame) → рядок про приватність. TypePills прокручуються горизонтально. Коли картка прев'ю виходить за верх екрана, зверху накладкою (не зсуває контент) з'являється StickyPreviewBar: жива мініатюра 76px + PNG; попередження про читабельність — одразу під нею (`docs/v2.0/screens/Mobile 6 …png`, `Mobile 7 …png`). Це заміна sticky-квадрата v1; мета qr-colors ADR-0003 і readability-warning ADR-0002 лишається (код видно під час налаштування, попередження поруч із ним).
  - `≥ 48rem`: під шапкою дві колонки в межах `content-max` (1080px): ліворуч картка прев'ю з DownloadActions, WarningPanel і «Size for print», праворуч «Pick a look» і акордеони. Обидві колонки заходять на шапку на `space-48` (−48px). StickyPreviewBar на десктопі немає.
  - Брейкпоінт C3-макети не фіксують — лишаємо `48rem` з v1.
- **У коді (крок 8)** — `src/app/App.tsx`, `src/app/App.module.css:53`:
  - Порядок DOM = порядок телефона: поле вмісту → картка прев'ю (код → дії → попередження) → «Pick a look» → акордеони → рядок про приватність. Попередження стоїть **під** діями, тож його поява не зсуває ні коду, ні дій (c3-redesign ADR-0002).
  - `< 48rem`: одна колонка; смужка прев'ю — накладка, `scroll-padding-top` тримає для неї й для попередження під нею місце. Поки фокус у полі hex-коду, смужки немає. Коли дії картки вище екрана, поява попередження не зсуває елемент, з яким працює відвідувач: його тримає `holdScrollAnchor` (`src/app/scroll-anchor.ts:49`); так само тримається натиснутий заголовок акордеона, а закороткій для цього сторінці помічник тимчасово додає місце внизу (`--scroll-anchor-room`). Поки дії картки видно, тримається сама картка. Смужка, яку ховало поле hex-коду, повертається лише після кінця натискання, щоб не перехопити дотик. Якщо вона закривала б останній торкнутий елемент, то чекає ще й наступної прокрутки чи зміни фокуса, навіть коли поле втратило фокус лише згодом. Над самим полем, з якого вийшли, вона не чекає. Нове попередження прокручує сторінку, лише коли справді закрило б елемент у роботі: той, що у фокусі, або останній торкнутий (Safari не дає фокуса від дотику й може лишити його в текстовому полі). Поки фокус у полі hex-коду, воно нічого не прокручує.
  - `≥ 48rem`: колонка картки `--preview-column` 340px, решта — налаштування.
  - Стилі пишемо mobile-first; значення `48rem` — літералом, бо CSS-змінні не працюють усередині media-запитів.

## Design tool

- **Tool:** code. `screens.md` кожної фічі містить текстові вайрфрейми в markdown. MCP для цього не потрібен, усе видно в git-diff, і для односторінкового застосунку цього вистачає.
- **Library location:** бібліотекою слугують компоненти в репозиторії: `src/shared/ui/<Primitive>/` для спільних примітивів і `src/features/<f>/` для частин сторінки. Окремого дизайн-файлу немає.
- **Візуальне джерело C3:** каталог `docs/v2.0/qr-design-system/` — `index.html` (уся система на одній сторінці, відкривається без інтернету), `README.md` (правила бренду), `components/<Name>/README.md` + `preview.html` (правила й приклад кожного компонента), `components/index.d.ts` (пропси). Макети екранів — `docs/v2.0/screens/*.png` (Desktop 1–5, Mobile 1–7, `C3 v2.0 · main component (empty start).png`). `screens.md` фічі v2.0 посилається на компонент C3 і на потрібний PNG як візуальний еталон, а сам стан описує markdown-вайрфреймом. C3 — **візуальний канон, який переносимо у наш стек, а не код для копіювання** (`docs/roadmap.md` §Decisions so far, `docs/idea-brief.md` §7): `components/bundle.js` (React 18 UMD, `window.QRDS`, `qrcode-generator`) і `bundle.css` у застосунок не імпортуються; компоненти пишемо заново як React + CSS Modules за правилами ADR-0003.

## Token source

Дизайн-джерело токенів — `docs/v2.0/qr-design-system/tokens.json` (той самий набір як CSS — `docs/v2.0/qr-design-system/tokens.css:1-95`). **Код читає тільки `src/shared/styles/tokens.css`** (CLAUDE.md §Styling), куди крок 8 переніс ці значення. Напрям один: C3 `tokens.json` → `src/shared/styles/tokens.css`; нове значення для v2.0 спершу з'являється в C3 (або фіксується тут як відхилення), а не навпаки. Кожне значення C3 має рівно одну змінну в `src`.

- **C3 колір** (`docs/v2.0/qr-design-system/tokens.css:2-44`, лише світла тема `[data-theme="light"]`): шапка `hero` `#b8461f`, текст на ній `on-ink`, підзаголовок `hero-sub`, переповнення `hero-alert`, межі невибраних контролів на шапці `hero-line`. Сторінка й картки `surface`, текст `ink` `#22252b`, другорядний `muted`, підписи `label`. Тонований рівень `surface-tint` (заголовки акордеонів, `soft`-кнопки), тепліший `chip` (HintPlate, кнопка очищення, підсвічений рядок). Межі: контроли `border`, картки й роздільники `line`. Головна дія й вибрані сегменти — `accent` (= `ink`); `hero` всередині білих карток — лише акцентні іконки. Стани: `danger`, `caution` (місткість 80–100%), `warning-bg` + `warning-ink`. Колір стану завжди дублюється текстом. `qr-*` (`qr-black` … `qr-sage`) — палітра для коду відвідувача, не для інтерфейсу: у `src` вона лишається даними ядра (`src/core/colors`), як і зразки v1. Контраст: текст ≥ 4.5:1 на своєму фоні без винятків (`hero-sub` у коді світліший, ніж у C3, — таблиця відхилень нижче); `border` (1.6:1) і `focus-halo` декоративні (`docs/v2.0/qr-design-system/README.md` §Доступність). Контраст пар C3 перевіряє `src/shared/styles/tokens.test.ts`.
- **C3 простір і форма** (`docs/v2.0/qr-design-system/tokens.css:46-79`): відступи `space-2` … `space-72` у px; висоти контролів 36 / 40 / 44 (мінімальна ціль дотику) / 52, рядок акордеона 58; свотч 34; іконки 18 / 16; радіуси ростуть із розміром — від `radius-xs` 6 до `radius-panel` 24 і `radius-pill`; `content-max` 1080px, `preview-max` 420px. Тіні лише в трьох місцях: картка вводу на шапці (`shadow-card`, у фокусі `shadow-card-focus`), картка прев'ю й StickyPreviewBar (`shadow-panel`), дропдаун (`shadow-popover`); решта розділяється межами `line` / `border`.
- **C3 типографіка** (`docs/v2.0/qr-design-system/tokens.css:80-95`): `Unbounded` 700 — лише заголовки (`display` 40px, `heading` 22px, `ribbon` 15px); `Onest` — весь інший текст (`body` 16, `input-lg` 18, `label` 14/600, `caption` 13, `badge` 11/700), обраний заради повної кирилиці; hex — `mono`. Шрифти **самохостяться** з `docs/v2.0/qr-design-system/fonts/*.woff2` (латиниця, latin-ext, кирилиця; SIL OFL), а не з Google Fonts, як пише README C3: жодних запитів до сторонніх серверів (`docs/v2.0/v2.0-spec.md` §0). У коді — `src/shared/styles/fonts.css` і `src/shared/styles/fonts/` (8 змінних файлів і тексти ліцензій OFL), preload латиниці — плагін `fontPreload` у `vite.config.ts` (крок 8, ADR-0003). Вага шрифтів у бюджеті 120 kB — відкрите питання D12 у `docs/roadmap.md`.
- **C3 іконки:** лише Tabler Icons, outline, `stroke-width` 2, 18px у кнопках, плашках і шевронах, 16px біля дрібного тексту й для «+», 15px для галочки зразка (README C3 дає шеврону 16px, але макет — 18px, і еталон — макет); у коді — `@tabler/icons-react` (`docs/v2.0/qr-design-system/assets/Icons/README.md:1`). Емодзі не використовуємо.
- **C3 рух:** лише тінь картки й поворот шеврона за 0.15s, вимикаються при `prefers-reduced-motion` (`docs/v2.0/qr-design-system/components/bundle.css`).

**Перенесено в код (крок 8, ADR-0004 `docs/features/c3-redesign/adr/0004-adopt-c3-token-names-verbatim-with-parity-and-raw-value-tests.md`).** Назви змінних — дослівно з C3. `src/shared/styles/tokens.css` має блок C3 (кожен токен `tokens.json`, крім палітри коду `qr-black` … `qr-sage`) і блок «App» із власними токенами застосунку (кожен із поясненням, чому його немає в C3). Відповідність C3 і контраст перевіряє `src/shared/styles/tokens.test.ts`, прямі значення в стилях і відсутність `--v1-*` — `src/shared/styles/raw-values.test.ts`.

**Відхилення від C3** (той самий список значень — масив `DEVIATIONS` у `src/shared/styles/tokens.test.ts`):

| Токен | C3 | У коді | Причина |
|---|---|---|---|
| `--hero-sub` | `#fde3d6` (4,36:1 на `--hero`) | `#ffe9df` (4,57:1) | spec кроку 8 §6 вимагає ≥ 4,5:1 для тексту |
| Обвідка фокуса на `--hero` | `--ink` (2,88:1) | `--focus-ring-on-hero` = `--on-ink` (5,34:1) | WCAG 1.4.11, ≥ 3:1 |

**Відхилення вигляду й поведінки** (таблиця рішень — `docs/features/c3-redesign/screens.md` «Відхилення від C3»; рядки, яких там немає, додано під час реалізації):

| Елемент | C3 | У коді | Причина |
|---|---|---|---|
| Приглушений код | завжди сірий | кольори відвідувача, `--opacity-dimmed` 0.35 | поведінка кроку 4 |
| Висота стрічки | ~40px | 40 % квадрата | код не має скануватися |
| Поле вмісту | росте 64→240px, без підпису | фіксована висота, видимий підпис | 0 зсуву; AC-12 |
| Попередження в картці | над діями | під діями | c3-redesign ADR-0002 |
| Межі зразків і пілюль | `--border` | `--border-dashed` | ≥ 3:1 |
| Допоміжна частина мініатюри форми | `--border` | `--muted` | ≥ 3:1 |
| Ціль дотику зразка | 34px, проміжок 6px | 44px впритул, кружечок 34px: проміжок 10px, відступ від краю 5px | перевірка v1 |
| Група зіниці «як модулі» | прозорість 0.35 | без приглушення | у v1 вона робоча |
| Поле hex | 14px, 36px | 16px, 44px | iOS не масштабує сторінку; ціль дотику |
| Крок між рядками «Colors» на десктопі | 56px | ≈ 64px | під рядком зарезервовано місце на пояснення, 0 зсуву |
| Порядок «Reset colors» / «Swap colors» | Swap, Reset | Reset, Swap | порядок Tab v1 |
| Назви груп | «Modules», «Background», «Eye pupils», «Dots», «Eye frame», «Eye pupil» | тексти v1: «Module color» … «Pupil shape» | рішення власника, AC-12 |
| Іконка рядка про приватність | 15px | `--icon-sm` 16px | без нового токена |
| Смужка прев'ю | 97px, підзаголовок | 105px (117px на екрані, вужчому за 360px), рядок стану | AC-07 |
| Групи вибору | `role="radiogroup"`, `aria-pressed` | нативні радіокнопки | D9: поведінка v1 |
| Картка прев'ю на десктопі | ≈ 320px | `--preview-column` 340px | за 320px код на 504 байти не розпізнає тест декодування v1 |
| Код у картці на телефоні | на всю ширину квадрата | не ширший за `--preview-code-phone` 229px | за більшого розміру jsQR не читає частину форм, які читав у v1 |

## Component inventory

Спільні примітиви — Button, Icon і ShapeOptions у `src/shared/ui/`. `screens.md` спершу бере компоненти з цієї таблиці, а для нового пише `NEW: <name>` і пояснює, чому жоден наявний не підходить. Після цього `implement` додає новий компонент сюди з `file:line`. У `src/shared/ui/` компонент переїжджає лише тоді, коли він потрібен ≥2 фічам (ADR-0003).

Перша таблиця — компоненти C3: рядок, чий компонент уже в коді, починає колонку «Notes» словами **«У коді»** і `file:line`; решта — ціль свого кроку. Друга — частини коду, яким у C3 немає окремого компонента.

### Компоненти C3

Джерело кожного рядка — `docs/v2.0/qr-design-system/components/<Name>/README.md` (правила) + `preview.html` (живий приклад); пропси — `docs/v2.0/qr-design-system/components/index.d.ts`. Імена C3 — дизайн-імена; ім'я в коді може лишитися v1 (наприклад, `QrPreview`).

| Component | Source (`file:line` / node / URL) | States it supports | Notes |
|---|---|---|---|
| Hero shell (C3) | `docs/v2.0/qr-design-system/README.md:39` §Компонування; `docs/v2.0/screens/C3 v2.0 · main component (empty start).png` | default, `phone · sticky-bar`, `desktop · two-column` | **У коді:** `src/app/App.tsx:26`, стилі `src/app/App.module.css:1`, розкладка `src/app/App.module.css:53`. Замінює App shell v1. Крок 8, замінює розкладку App shell (v1). Шапка `hero` з `display`-заголовком і підзаголовком; під нею дві колонки (заходять на шапку на −48px) або одна колонка на телефоні. Рядок про приватність унизу стилю (іконка `lock`, `caption`, `muted`). Порядок DOM = порядок телефона. |
| Button | `docs/v2.0/qr-design-system/components/Button/README.md:1`; `index.d.ts:3` | `primary`, `outline`, `soft`, `plain` × `lg` 52 / `md` 44 / `sm` 40; unavailable (`aria-disabled`, прозорість 0.45) | **У коді:** `src/shared/ui/Button/Button.tsx:16`. Крок 8 → `src/shared/ui` (потрібна ≥2 фічам: download-qr, colors). `primary` — одна на екран (PNG); `outline` — SVG; `soft` — Copy / Share; `plain` — Reset, Swap, Keep as text. Вимкнена — `aria-disabled`, не `disabled` (як у v1). |
| Icon | `docs/v2.0/qr-design-system/components/Icon/README.md:1`; `docs/v2.0/qr-design-system/assets/Icons/README.md:1` | default | **У коді:** `src/shared/ui/Icon/Icon.tsx:28`. Набір: `alert-circle`, `check`, `chevron-down`, `download`, `lock`, `plus`. Крок 8. У коді — `@tabler/icons-react`, `size` 18 / 16 / 15, `stroke` 2. Біля тексту — `aria-hidden`; без тексту — лише в кнопці з `aria-label`. |
| IconButton | `docs/v2.0/qr-design-system/components/IconButton/README.md:1` | `chip` 44px, `ghost` 36px (лише на `ink`) | Першою фічею, якій потрібна: очищення поля — нова функція, не крок 8; `ghost` — закриття SuggestBar (крок 9). `label` → `aria-label` обов'язковий. |
| MainInput | `docs/v2.0/qr-design-system/components/MainInput/README.md:1` | default, `focus` (гало `shadow-card-focus` на всій картці), with-hint, with-meter | **У коді:** `src/features/content-input/ContentInput.tsx:21`. Без HintPlate і CapacityMeter; висота фіксована. Крок 8, замінює вигляд ContentInput. Поле росте 64→240px, далі тонкий скрол. Слот пояснення v1 (`aria-live`, зарезервована висота) зберігається. HintPlate — крок 14, CapacityMeter — крок 10. |
| CapacityMeter | `docs/v2.0/qr-design-system/components/CapacityMeter/README.md:1` | `< 80%` (`accent`), `80–100%` (`caution`), `> 100%` (`danger`) | Крок 10 (лічильник заповненості). Колір дублюється текстом («Uses 3% of the available space»). |
| HintPlate | `docs/v2.0/qr-design-system/components/HintPlate/README.md:1` | default (питання + «Switch» `primary sm` + «Keep as text» `plain sm`) | Крок 14. Лише всередині MainInput, фон `chip`, іконка `alert-circle` кольору `hero`; 12px від поля. |
| TypePills | `docs/v2.0/qr-design-system/components/TypePills/README.md:1` | default, selected, `phone · scroll` | Крок 10 (Text or link, Wi-Fi), далі кроки 11–13 додають типи. Лише на `hero`; вибрана — білий фон, текст `hero`. Порядок: Text or link, Wi-Fi, Contact, Email, SMS, Phone, Messenger. |
| TextField | `docs/v2.0/qr-design-system/components/TextField/README.md:1` | default, required (` *`), `error` (межа й текст `danger` з прикладом), with-toggle (пароль), with-prefix | Крок 10 (Wi-Fi), далі 11–13. Сітка `.qr-grid` з колонками від 230px. |
| PhonePrefixPicker | `docs/v2.0/qr-design-system/components/PhonePrefixPicker/README.md:1` | closed, open, `search · results`, `search · empty` («No countries found»), highlighted | Крок 11. Власний дропдаун з пошуком замість нативного `select`; ↑/↓, Enter, Esc; назви країн з `Intl.DisplayNames` мовою інтерфейсу; `shadow-popover`, `radius-2xl`. |
| OptionButtons | `docs/v2.0/qr-design-system/components/OptionButtons/README.md:1` | default, selected (`accent`), with-note (`danger`, напр. WEP) | Крок 10 (захист Wi-Fi), 13 (месенджер), 17 (стиль рамки). |
| Segmented | `docs/v2.0/qr-design-system/components/Segmented/README.md:1` | default, selected (`accent` / `on-ink`) | Крок 15 (розмір і підкладка логотипа), 18 (одиниці, якість друку). ≤ 4–5 коротких варіантів. |
| Chip | `docs/v2.0/qr-design-system/components/Chip/README.md:1` | stateless, `toggle · selected` | Крок 17 (готові підписи рамки), 18 (пресети розміру). `sm` 36 / стандарт 38px. |
| Checkbox | `docs/v2.0/qr-design-system/components/Checkbox/README.md:1` | unchecked, checked, `strong` | Крок 16 («Transparent background»). Нативний, `accent-color: ink`. |
| SwatchPicker | `docs/v2.0/qr-design-system/components/SwatchPicker/README.md:1` | default, selected (кільце 2px `ink` + іконка `check`), `custom` (кружечок «+»), `validation · invalid-hex`, unavailable (0.35, зіниця «як модулі») | **У коді:** `src/features/colors/ColorField.tsx:74`, три поля й дії — `src/features/colors/ColorSettings.tsx:120`. Нативні радіокнопки; ціль дотику 44px. Крок 8, замінює вигляд ColorField. Поведінка v1 (перевірка hex після Enter / blur / дотику поза полем, слот пояснення, `follow`-кружечок зіниці) зберігається. Свотч 34px. |
| ShapeOption | `docs/v2.0/qr-design-system/components/ShapeOption/README.md:1` | default, selected (межа 2px `ink`) | **У коді:** `src/shared/ui/ShapeOptions/ShapeOptions.tsx:26`. `headingLevel` 4 або 5; нативні радіокнопки; допоміжна частина мініатюри — `--muted`. Крок 8, замінює вигляд ShapeOptions (`src/shared/ui`). Пілюлі з мініатюрою: активна частина `ink`, допоміжна `border`. |
| Accordion | `docs/v2.0/qr-design-system/components/Accordion/README.md:1` | collapsed, expanded (один відкритий, шеврон 180°), with-summary | **У коді:** `src/app/accordion/Accordion.tsx:28`, кружечки — `src/app/accordion/ColorDots.tsx:5`. В оболонці, а не в `src/shared/ui`. Заголовок — кнопка в `h3`, названа разом із підсумком словами; згорнута панель лишається змонтованою під `hidden` (c3-redesign ADR-0007). Крок 8 («Colors», «Shapes»); «Logo» — крок 15, «Frame» — крок 17. Заголовок 58px на `surface-tint`, підсумок праворуч (у «Colors» — три кружечки кольорів). |
| PresetTile / PresetGrid | `docs/v2.0/qr-design-system/components/PresetTile/README.md:1`; `index.d.ts:53` | default, selected (кільце 2px `ink`) | Крок 19 (fog F-11 — пресетів немає в специфікації, `docs/roadmap.md` §Not yet specified). Не входить у крок 8. |
| QRPreview | `docs/v2.0/qr-design-system/components/QRPreview/README.md:1` | `live`, `example`, `stale`, `none`; `transparent` (шахівниця); frame `below` / `above` / `badge` | **У коді:** `src/features/qr-preview/QrPreview.tsx:32`. `variant` `card` (зображення з назвою за станом) і `thumbnail` 76px без ролі й назви. Крок 8, замінює вигляд QrPreview (`current`→`live`, `demo`→`example`). Стрічка `ribbon` на `ink`; сірий код `qr-disabled`. `transparent` — крок 16, рамка — крок 17. |
| StickyPreviewBar | `docs/v2.0/qr-design-system/components/StickyPreviewBar/README.md:1`; `docs/v2.0/screens/Mobile 6 …png`, `Mobile 7 …png` | hidden, shown, `with-risks` (перше речення + «+N») | **У коді:** `src/features/preview-bar/PreviewBar.tsx:108`; слоти — `src/features/download-qr/BarPngAction.tsx:14`, `src/features/readability-warning/WarningSummary.tsx:16`. Лише для дотику: `aria-hidden`, поза порядком Tab, нічого не оголошує. Крок 8, лише `< 48rem`. Мініатюра 76px — та сама SVG, що й у прев'ю; тап по мініатюрі чи попередженню прокручує до прев'ю. Накладка з `shadow-panel`. |
| WarningPanel | `docs/v2.0/qr-design-system/components/WarningPanel/README.md:1` | hidden, `one-reason`, `several-reasons` | **У коді:** `src/features/readability-warning/ReadabilityWarning.tsx:24`. Останній елемент картки прев'ю, без згортання й вимірів висоти. Крок 8, замінює вигляд ReadabilityWarning; поведінка v1 (окрема live-область, без фокусу, не блокує) зберігається. Нові причини — кроки 15, 16, 18. |
| DownloadActions | `docs/v2.0/qr-design-system/components/DownloadActions/README.md:1` | ready, unavailable, `png-too-large`, with-status (мін. 42px) | **У коді:** `src/features/download-qr/DownloadActions.tsx:15`, стан — `src/features/download-qr/useDownloadController.ts:37`. Один контролер на картку й смужку (c3-redesign ADR-0006). Крок 8 (PNG `primary` + SVG `outline`, лише іконка й формат, повна назва в `aria-label`); Copy image / Share (`soft`) і `pngDisabled` — крок 18. |
| DropZone | `docs/v2.0/qr-design-system/components/DropZone/README.md:1` | default, `dragging` (межа `accent`), error (`danger` під зоною) | Крок 15. PNG, JPEG, WebP, SVG до 2 MB. |
| LanguageSwitch | `docs/v2.0/qr-design-system/components/LanguageSwitch/README.md:1` | `en`, `uk`, `es` (вибрана — білий фон, `aria-current`) | Крок 9. Лише на `hero`; назва мови її ж мовою. |
| SuggestBar | `docs/v2.0/qr-design-system/components/SuggestBar/README.md:1`; `docs/v2.0/screens/Mobile 1 …png` | shown, dismissed (до кінця сесії) | Крок 9. Темна смуга над шапкою, текст і кнопка мовою пропозиції з атрибутом `lang`. |

### Частини застосунку без окремого компонента C3

| Component | Source (`file:line`) | States it supports | Notes |
|---|---|---|---|
| Focus ring | `src/shared/styles/global.css:41` | focus-visible | 2px `--focus-ring`, на шапці `--focus-ring-on-hero`. Поле вмісту замість обвідки показує гало картки `--shadow-card-focus`. |
| DotShapeSettings | `src/features/dot-shape/DotShapeSettings.tsx:16` | default, `success · shape-applied`, `ignored · out-of-set` | ShapeOptions «Dot shape» рівня 4; назва форми для підсумку — `dotShapeName`. |
| EyeShapeSettings | `src/features/eye-shape/EyeShapeSettings.tsx:25` | default, `success · shape-applied`, `ignored · out-of-set` | Названа область «Corner eyes» (рівень 4) з групами «Frame shape» і «Pupil shape» (рівень 5); назви для підсумку — `eyeShapeNames`. |
| ShapeThumbnail | `src/features/dot-shape/ShapeThumbnail.tsx:44` | default | Декоративний SVG: п'ять крапок у полі 3×3, пропорції `src/core/render/shapes.ts`. |
| EyeThumbnail | `src/features/eye-shape/EyeThumbnail.tsx:15` | default | Ціле око; активна частина `--ink`, друга `--muted`. |

## Interaction & writing conventions

- **Errors:** помилки показуються inline під своїм полем. Текст бере фіча: вона перетворює `CoreError.code` з `Result` (`src/core/result.ts`) на свій текст UI (напр. `ERROR_TEXT` у `src/features/content-input/ContentInput.tsx`); `CoreError.message` — технічний опис для розробника, на сторінці він не показується. Помилка поля вмісту — `--hero-alert` на шапці, помилка кольору — `--danger` під полем; поле зв'язане з помилкою через `aria-describedby`. Тостів і модальних вікон немає.
- **Readability warning:** це окремий від помилки банер у картці прев'ю (`--warning-bg` / `--warning-ink`). Він **ніколи не блокує** завантаження, не має кнопки «закрити», не забирає фокус і не є зупинкою Tab. Банер — звичайний текст без `role="status"` і `aria-live`: зчитувач читає його під час навігації, а ввічливе оголошення (не частіше одного разу за завершену зміну) іде з окремої візуально прихованої області (`docs/features/readability-warning/adr/0003-announce-warning-from-settled-style-in-separate-live-region.md`). Місце: у картці прев'ю під діями завантаження, на телефоні ще й перше речення з «+N» під смужкою прев'ю; поява банера не зсуває ні коду, ні дій (`docs/features/c3-redesign/adr/0002-place-warning-below-download-actions-and-hold-scroll-anchor.md`). Тексти: заголовок «Some scanners may not read this code», далі по одному рядку на причину з підказкою — модулі й фон близькі за яскравістю, інверсія («Light modules on a dark background aren't read by every scanner»), зіниця й фон близькі за яскравістю, змішана полярність ока; про зникнення зчитувачу — «No readability risks now.» (повні тексти, скорочені до ≤ 3 рядків на причину, щоб 4 причини вміщувалися під прев'ю на 360×640, — `docs/features/readability-warning/screens.md` «Мікротекст»; вони замінюють тексти `sad.md` §8).
- **Empty states:** коли поле порожнє (або містить лише пробільні символи), прев'ю показує приглушений демо-код, що кодує адресу самої сторінки, зі смугою «Example» (QrPreview, стан `demo`). Демо-код не сканується. Усередині прев'ю дій отримання коду немає (AC-08 фічі live-qr-preview). З кроку 3 дії завантаження (DownloadActions) у неактуальних станах (`demo`, `stale`, `none`) видимі на своїх місцях, але недоступні: `aria-disabled="true"`, лишаються в порядку Tab, натискання нічого не робить, а причина стоїть у рядку під кнопками й зчитується разом із назвою кнопки через `aria-describedby`. Ілюстрацій немає.
- **Loading:** окремого стану завантаження немає. Рендер синхронний і відбувається при кожній зміні, тому спінерів і скелетонів не буде. Під час підготовки PNG (до 5 с) обидві дії завантаження стають `aria-disabled`, фокус лишається на натиснутій кнопці, спінера й тексту «готується» немає; повторні натискання нічого не запускають.
- **Validation:** живо, під час введення (on input). Прев'ю й помилка оновлюються одразу, кнопки «Submit» немає. Помилка прив'язана до свого поля. **Виняток — поле hex-коду кольору (крок 4):** перевірка після завершення введення (Enter, перехід з поля чи дотик поза полем), бо недописаний код під час набору не є помилкою (`docs/features/qr-colors/spec.md` §1, `docs/features/qr-colors/adr/0002-commit-hex-draft-on-blur-and-outside-pointerdown.md`). Пояснення про формат зникає, щойно колір застосовано будь-яким способом.
- **Microcopy tone:** коротко, дружньо й по суті, без технічного жаргону («Text is too long for a QR code», а не «Data overflow»). Мова інтерфейсу — англійська, як у наявному заголовку («Make a QR code»); `index.html` має `lang="en"`.

### Доповнення C3 з v2.0

Правила вище лишаються чинними; C3 додає або уточнює (`docs/v2.0/qr-design-system/README.md:3-57`):

- **Microcopy (C3):** просто, коротко, без знаків оклику й емодзі; українською — на «ви». Заголовок — дія («Make a QR code», «Pick a look»). Кнопка — дієслово з великої літери без крапки («Switch», «Keep as text», «Swap colors»). Помилка каже, що зробити, і дає приклад («Enter an email, for example name@example.com.»). Попередження називає проблему й виправлення. Статус — коротке завершене речення («PNG download started.»). Підписи для скрінрідера, статуси й помилки не містять введених даних (`docs/v2.0/v2.0-spec.md` §0).
- **Мови (з кроку 9):** кожен рядок має переклади en / uk / es (`docs/v2.0/v2.0-spec.md` §F-10). Закладаємо до +40% довжини для uk і es; елементи, що не повинні стрибати при зміні мови (кнопки PNG / SVG, рядок статусу), мають фіксовану висоту. Вайрфрейм у `screens.md` показує найдовший варіант рядка, якщо він переносить текст.
- **Фокус (C3):** обвідка 2px `ink` з відступом 2px; картка MainInput замість обвідки поля отримує гало `shadow-card-focus`. Вибраний стан — кільце 2px `ink` (свотч, плитка) або внутрішня обвідка (ShapeOption); геометрія не змінюється.
- **Колір стану** завжди дублюється текстом (CapacityMeter, OptionButtons-note, помилки).
- **Без нативного `select`:** довгі списки — власний дропдаун із пошуком (PhonePrefixPicker); короткі — Segmented / OptionButtons / Chip.
- **Ієрархія дій:** одна `primary` кнопка на екран (PNG); друга того ж рівня — `outline` (SVG); допоміжні — `soft` / `plain`.
- **ARIA-контракт груп (D9 закрито, c3-redesign spec §1):** групи вибору — нативні радіокнопки, як у v1 (ColorField, ShapeOptions). `role="radiogroup"`, `aria-checked` і `aria-pressed` з README C3 не переносимо: C3 дає лише вигляд.
