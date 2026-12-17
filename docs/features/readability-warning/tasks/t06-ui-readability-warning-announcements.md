---
id: "T6"
title: "`ReadabilityWarning`: прихована ввічлива область оголошень — пише повний текст чи «No readability risks now.» лише коли набір `settledReasons` (вид + бік) відрізняється від останнього озвученого"
layer: "ui"
deps: ["T5"]
blocks: ["T7"]
acs: ["AC-09", "AC-12"]
files_hint: ["src/features/readability-warning/ReadabilityWarning.tsx", "src/features/readability-warning/ReadabilityWarning.module.css", "src/features/readability-warning/ReadabilityWarning.test.tsx", "src/features/readability-warning/messages.ts"]
owner: "Fedichkin Denis"
estimate: "M"
context_budget: "M"
status: "done"
step: "COMMIT"
---

# T6 — `ReadabilityWarning`: оголошення лише для завершеного стилю

## Place in the sequence

- **Blocked by:** T5 — видимий банер і `messages.ts` · **Blocks:** T7 — проводка в `App` · **Wave:** 4 — розширює компонент T5.
- **Lane:** спільні файли фічі з T5 і T8 — серіалізовано (T5 → T6 → T8).

## Why (user story)

> **As a** відвідувач
> **I want** щоб вбудовані зразки кольору не викликали попередження, розкладка не стрибала, зчитувач екрана не озвучував кожен проміжний стан, а на телефоні попередження було видно разом із прев'ю
> **So that** попередження допомагає, а не заважає налаштовувати код на будь-якому пристрої
>
> — `spec.md §4, US-05, verbatim` · full text: [spec.md](../spec.md)

Задача дає зчитувачу екрана не більше одного ввічливого оголошення за завершену зміну.

## Inlined context

> 2. **Прихована область оголошень** — `<div>` візуально прихований (як `.live` у `download-qr`), `aria-live="polite"`, `aria-atomic="true"`. Вона є в DOM завжди, з першого рендера, порожня. Текст у неї пишеться лише тоді, коли набір `settledReasons` (від `settledStyle`; вид + бік) відрізняється від останнього озвученого. Початковий озвучений набір — порожній (ADR-0003, таблиця «Оголошення» нижче).
>
> — `screens.md SCR-01, «Прихована область оголошень», verbatim` · full text: [screens.md](../screens.md)

> | Оголошення появи чи зміни (прихована область) | заголовок + «. » + тексти всіх актуальних причин через пробіл, у порядку банера; напр. «Some scanners may not read this code. Modules and background are close in brightness. Darken the modules, lighten the background or reset colors.» | `aria-live="polite"`, один раз за зміну набору |
> | Оголошення зникнення (прихована область) | «No readability risks now.» | `aria-live="polite"`, коли набір став порожнім після непорожнього озвученого |
>
> — `screens.md SCR-01, «Мікротекст», рядки оголошень, verbatim` · full text: [screens.md](../screens.md)

> | # | Подія | `reasons` (банер) | `settledReasons` | Оголошення | `last` після |
> |---|---|---|---|---|---|
> | 1 | Відкриття сторінки, чорне на білому | `[]` | `[]` | — | `[]` |
> | 2 | Перетягування модулів: світлий → темний → світлий (`interim`) | змінюються наживо | `[]` | — | `[]` |
> | 3 | `change` у кінці перетягування на темному кольорі (без причин) | `[]` | `[]` | — (набір = `last`) | `[]` |
> | 4 | «Swap colors» | `[inversion]` | `[inversion]` | повний текст банера | `[inversion]` |
> | 5 | Зміна вмісту → демо-код → застарілий → актуальний | `[inversion]` | `[inversion]` | — | `[inversion]` |
> | 6 | Зразок фону з тим самим набором | `[inversion]` | `[inversion]` | — | `[inversion]` |
> | 7 | Власна зіниця «#7a1f2b» | `[inversion, pupil-contrast/lighter]` | те саме | повний текст (обидві причини) | те саме |
> | 8 | Відновлення з bfcache (`reset`) | те саме | те саме | — | те саме |
> | 9 | «Reset colors» | `[]` | `[]` | «No readability risks now.» | `[]` |
> | 10 | Перетягування фону через поріг кілька разів і `change` на кольорі з `module-contrast/darker` | наживо | `[module-contrast/darker]` лише після `change` | повний текст, **один** раз | `[module-contrast/darker]` |
>
> — `screens.md SCR-01, «Оголошення» (таблиця для компонентного тесту AC-09), verbatim` · full text: [screens.md](../screens.md)

> `src/features/readability-warning`: видимий банер без `role="status"` і `aria-live`; окрема візуально прихована область `aria-live="polite"` `aria-atomic="true"` (як у `download-qr`) пише текст, лише коли набір `settledReasons` (видів і боків) відрізняється від останнього озвученого; початковий набір — порожній.
>
> — `adr/0003 §Decision outcome, «Деталі», verbatim` · full text: [ADR-0003](../adr/0003-announce-warning-from-settled-style-in-separate-live-region.md)

> Прихована область — окремий `<div>` у тій самій фічі, візуально прихований класом `.live`, як у DownloadActions (не імпортується, а повторюється: ADR-0003 проєкту забороняє фіча → фіча). Вона є в DOM з першого рендера, щоб зчитувач зареєстрував live-область до першого оголошення.
>
> — `screens.md SCR-01, «Поведінка й доступність», verbatim` · full text: [screens.md](../screens.md)

> Нині `.live` у `src/features/download-qr/DownloadActions.module.css:62-70`: `position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); clip-path: inset(50%); white-space: nowrap;`.
>
> — `src/features/download-qr/DownloadActions.module.css`, verbatim · full text: the file itself

**Fallback:** insufficient or contradicted by the code → read the named file in full
([spec.md](../spec.md) · [sad.md](../sad.md) · [screens.md](../screens.md) · [adr/](../adr/)) and follow it. Do not guess.

## Data delta

No DB changes.

## API contract

Internal — no API surface.

## Acceptance criteria

### AC-09 (US-05) — happy path

> **Given** відвідувач користується зчитувачем екрана або дивиться на прев'ю, змінюючи кольори
> **When** він перетягує вибір у системному виборі кольору так, що контраст кілька разів перетинає поріг, а потім завершує вибір (підтверджує чи закриває системний вибір кольору — момент завершення визначає браузер, як в AC-05 кроку 4); або застосовує кольори, які змінюють чи не змінюють набір причин
> **Then** видиме попередження оновлюється разом із прев'ю, але зчитувач екрана озвучує його не частіше, ніж один раз за завершену зміну: під час перетягування — нічого, а після завершення вибору — лише підсумковий стан; після застосування — лише коли з'явилося попередження, змінився набір причин або попередження зникло (про зникнення — коротко, що ризику більше немає). Новий стан завжди порівнюється з останнім озвученим (або початковим «попередження немає»): перетягування, що почалося й закінчилося без попередження, нічого не озвучує, хоч би скільки разів воно перетинало поріг. Зміна кольору, яка лишає той самий набір причин, нічого не озвучує. Оголошення ввічливе — дочікується паузи й не перериває мовлення зчитувача, як пояснення кроку 4, — і містить увесь актуальний текст попередження, а не лише додану чи прибрану причину. Поява, зміна й зникнення попередження з будь-якою кількістю причин від 1 до 4 не зсувають ні код у прев'ю, ні дії завантаження. Попередження не забирає фокус і не створює зупинки клавіатури: його текст читається зчитувачем, але Tab його не відвідує
>
> — `spec.md §5, AC-09, verbatim` · full text: [spec.md](../spec.md)

### AC-12 (US-06) — authorization

> **Given** відвідувач застосував кольори з AC-02 (видно попередження про інверсію)
> **When** він перезавантажує сторінку або відкриває її знову, зокрема інша людина на тому самому пристрої
> **Then** кольори знову чорне на білому, і попередження немає: сторінка не зберігає ні кольорів, ні факту попередження ні в адресі сторінки, ні в сховищі браузера, а перевірка правила не звертається до мережі. Акаунтів немає, тож попередження однакове для будь-якого відвідувача, і жоден відвідувач не може його вимкнути чи отримати інше правило. Якщо після «назад» чи «вперед» браузер відновлює сторінку з кешу «назад/вперед», кольори лишаються, як у кроці 4, а попередження відповідає саме цим кольорам; таке відновлене попередження зчитувач не озвучує, але його текст доступний під час навігації сторінкою
>
> — `spec.md §5, AC-12, verbatim` · full text: [spec.md](../spec.md)

Ця задача покриває озвучування: порівняння з останнім озвученим набором і відсутність оголошення, коли `settledReasons` не змінилися (bfcache, стани прев'ю).

## Checklist

- [ ] `src/features/readability-warning/messages.ts` — `announcement(reasons)`: заголовок + «. » + тексти причин через пробіл; `NO_RISKS_ANNOUNCEMENT = 'No readability risks now.'`; ключ набору (вид + бік) для порівняння.
- [ ] `src/features/readability-warning/ReadabilityWarning.tsx` — новий пропс `settledReasons`; прихована `<div className={styles.live} aria-live="polite" aria-atomic="true">` рендериться завжди (також за 0 причин); `useRef` останнього озвученого ключа (спочатку порожній); у `useEffect` на зміну ключа `settledReasons`: відрізняється → записати текст (повний чи «No readability risks now.») і оновити ref; той самий → нічого. Видимий банер і далі від `reasons`.
- [ ] `src/features/readability-warning/ReadabilityWarning.module.css` — клас `.live` (копія з `download-qr`, без імпорту).
- [ ] `src/features/readability-warning/ReadabilityWarning.test.tsx` — прогнати таблицю «Оголошення» (рядки 1–10) через `rerender` з парами `reasons` / `settledReasons`; рахувати записи в область (`MutationObserver` чи знімок `textContent` після кожного кроку); перевірити: 0 записів у рядках 1–3, 5, 6, 8; повний текст у 4, 7, 10; «No readability risks now.» у 9; область є в DOM з першого рендера й порожня.

## Edge cases

| Case | Behaviour |
|---|---|
| Перший рендер із непорожніми `settledReasons` (не буває на старті, але можливо в тестах) | оголошення, бо початковий озвучений набір порожній |
| `settledReasons` новий масив, але той самий набір видів і боків | оголошення немає |
| Той самий вид, інший бік (`module-contrast/darker` → `/lighter`) | набір змінився — оголошення з повним текстом |
| `reasons` змінюються (перетягування), `settledReasons` ні | банер оновлюється, оголошення немає |
| Набір став порожнім, а останній озвучений теж порожній | оголошення немає |

## Definition of Done

- [ ] `ReadabilityWarning.test.tsx` проходить: кількість і текст оголошень збігаються з таблицею «Оголошення» в усіх 10 рядках; тести T5 зелені.
- [ ] Прихована область є в DOM з першого рендера; банер і далі без `aria-live` / `role="status"`.
- [ ] every Hard Rule inlined above still holds
- [ ] lint + vet clean
