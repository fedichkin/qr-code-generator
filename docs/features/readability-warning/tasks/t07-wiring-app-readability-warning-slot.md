---
id: "T7"
title: "`App`: `reasons` / `settledReasons` у двох `useMemo` з `READABILITY_THRESHOLD`, слот `warning` між `preview` і `settings`, `ColorSettings` диспатчить `styleChanged` з `interim`; інтеграційні тести `App.test.tsx`"
layer: "wiring"
deps: ["T2", "T3", "T4", "T6"]
blocks: ["T8", "T9", "T10", "T12", "T13", "T17"]
acs: ["AC-01", "AC-05", "AC-06", "AC-07"]
files_hint: ["src/app/App.tsx", "src/app/App.module.css", "src/app/App.test.tsx"]
owner: "Fedichkin Denis"
estimate: "M"
context_budget: "M"
status: "done"
step: "COMMIT"
---

# T7 — `App`: проводка попередження

## Place in the sequence

- **Blocked by:** T2 — правило, T3 — `settledStyle` у редукторі, T4 — сигнал `interim` від `colors`, T6 — компонент із банером і областю оголошень · **Blocks:** T8 — розкладка, T9, T10, T12, T13 — e2e · **Wave:** 5 — точка збирання всіх гілок.
- **Lane:** спільний `src/app/App.module.css` з T8 — серіалізовано (T8 залежить від T7).

## Why (user story)

> **As a** відвідувач
> **I want** щоб біля прев'ю одразу з'являлося попередження про читабельність, коли обрані кольори мають низький контраст чи дають інверсію
> **So that** я дізнаюся про ризик до того, як роздам код, а не тоді, коли його не прочитає чужий телефон
>
> — `spec.md §4, US-01, verbatim` · full text: [spec.md](../spec.md)

Задача ставить попередження на сторінку: воно рахується від застосованих кольорів у тому самому рендері, що й прев'ю, і не залежить від стану прев'ю.

## Inlined context

> **`App`** — рахує `reasons` і `settledReasons` у двох `useMemo`, рендерить `<div className={styles.warning}><ReadabilityWarning … /></div>` між областями `preview` і `settings` і передає в `ColorSettings` колбек, що диспатчить `styleChanged` з `interim`. `App.module.css` отримує область `warning` (ADR-0002).
>
> — `sad.md §5, «App», verbatim` · full text: [sad.md](../sad.md)

> **Обчислення синхронне** (inline). Правило — кілька арифметичних дій над трьома кольорами, тож воно рахується в `useMemo` у тому самому рендері, що й прев'ю (ADR-0003 кроку 2), без воркера й без затримки.
>
> — `sad.md §4, вибір 4, abridged` · full text: [sad.md](../sad.md)

> DOM-порядок стає `input → preview → warning → settings → actions`; банер у DOM одразу після прев'ю, тож зчитувач читає його поруч із кодом.
>
> — `adr/0002 §Decision outcome, «Деталі», verbatim` · full text: [ADR-0002](../adr/0002-hang-warning-as-overlay-under-pinned-preview.md)

> Попередження залежить лише від застосованих кольорів (модулі, фон, зіниця). Від вмісту, стану прев'ю й форм воно не залежить. […] Вони не змінюються, а попередження їх не замінює й не перекриває, крім накладки на верх налаштувань на телефоні (ADR-0002).
>
> — `screens.md SCR-01, вступ, abridged` · full text: [screens.md](../screens.md)

> Нових кодів `CoreError` немає. […] Пояснення формату й блокуючих інваріантів кроків 4 і 6 лишаються біля полів, а пояснення кроку 2 — у прев'ю; попередження їх не замінює (AC-05…AC-07).
>
> — `sad.md §8, «Error handling», abridged` · full text: [sad.md](../sad.md)

> Нині `src/app/App.tsx`: `useReducer(editorReducer, …, () => initialEditorState())`; `svg` у `useMemo([preview, style])`; DOM `.editor` → `.input` / `.preview` / `.settings` (ColorSettings, DotShapeSettings, EyeShapeSettings з `onStyleChange={(next) => dispatch({ type: 'styleChanged', style: next })}`) / `.actions`; `pageshow` з `persisted` → `dispatch({ type: 'reset' })`.
>
> — `src/app/App.tsx`, abridged · full text: the file itself

> **Hard rule:** `app → features → shared/ui, core`. Data flows down via props, events flow up via callbacks; no global store. · Ні кольори, ні факт попередження не пишуться в адресу, `localStorage` / `sessionStorage` / cookies; правило не звертається до мережі.
>
> — `CLAUDE.md §Structure, verbatim` + `sad.md §8, «Приватність і CSP», abridged`

**Fallback:** insufficient or contradicted by the code → read the named file in full
([spec.md](../spec.md) · [sad.md](../sad.md) · [screens.md](../screens.md) · [adr/](../adr/)) and follow it. Do not guess.

## Data delta

No DB changes.

## API contract

Internal — no API surface.

## Acceptance criteria

### AC-01 (US-01) — happy path

> **Given** прев'ю показує актуальний код чорним на білому, а попередження немає
> **When** відвідувач застосовує колір модулів «#fbe1e1» і колір фону «#fff6dc» (контраст 1,15:1)
> **Then** кольори застосовуються, а в тому самому оновленні, що й прев'ю, біля прев'ю з'являється попередження про читабельність з однією причиною — «модулі й фон майже однакової яскравості, частина сканерів може не прочитати код» — і підказкою зробити модулі темнішими чи фон світлішим або скинути кольори. Будь-яка пара з контрастом нижче порогу дає ту саму причину, пара з контрастом не нижче порогу — ні. Щойно відвідувач застосовує кольори з контрастом не нижче порогу (наприклад, натискає «скинути кольори»), попередження одразу зникає
>
> — `spec.md §5, AC-01, verbatim` · full text: [spec.md](../spec.md)

### AC-05 (US-03) — domain invariant

> **Given** колір фону білий, колір модулів чорний
> **When** відвідувач застосовує колір модулів «#fefefe» (контраст 1,01:1), а потім пробує колір модулів «#ffffff»
> **Then** «#fefefe» застосовується, бо інваріант «попередження про читабельність ніколи не блокує завантаження й не змінює код» (глосарій) лишає відвідувачу свободу: прев'ю малює код у цих кольорах, видно попередження з причиною низького контрасту модулів, а дії завантаження доступні. «#ffffff» не застосовується через інваріант «колір модулів завжди відрізняється від кольору фону» з поясненням кроку 4; попередження й далі описує застосовані кольори («#fefefe» на білому) і не з'являється, не зникає й не змінюється від незастосованого кольору. Так само для кольору зіниці: її інваріант кроку 6 блокує, а попередження описує лише застосовані кольори
>
> — `spec.md §5, AC-05, verbatim` · full text: [spec.md](../spec.md)

### AC-06 (US-01) — error

> **Given** колір модулів чорний, колір фону білий, попередження немає, відвідувач редагує поле hex-коду кольору модулів
> **When** він набирає «fbe1e1», але ще не завершив введення, а потім завершує введення недійсним значенням «#fbe1»
> **Then** поки введення не завершене, попередження не з'являється: воно описує лише застосовані кольори. Після завершення введення недійсного значення під полем з'являється пояснення формату кроку 4 (AC-04 кроку 4), застосовані кольори й прев'ю не змінюються, і попередження теж немає. Помилка поля й попередження — різні повідомлення в різних місцях: помилка стоїть під полем, попередження — біля прев'ю
>
> — `spec.md §5, AC-06, verbatim` · full text: [spec.md](../spec.md)

### AC-07 (US-01) — cross-context

> **Given** відвідувач застосував кольори з AC-01 (видно попередження)
> **When** прев'ю переходить у стан «демо-код» (поле порожнє), «застарілий код» чи «немає коду» (вміст не вміщується) і назад в «актуальний код» (стани кроку 2)
> **Then** попередження видно в кожному стані з тим самим змістом; у станах застарілого коду й «немає коду» воно стоїть разом із поясненням кроку 2, і жодне з них не замінює іншого. Перехід між станами прев'ю не прибирає й не показує попередження наново, а зчитувач екрана не оголошує його повторно. Дії завантаження в неактуальних станах лишаються недоступними, як у кроці 3, а попередження цього не змінює
>
> — `spec.md §5, AC-07, verbatim` · full text: [spec.md](../spec.md)

## Checklist

- [ ] `src/app/App.tsx` — `const { preview, style, settledStyle } = state`; `reasons = useMemo(() => assessReadability(style, READABILITY_THRESHOLD), [style])`, `settledReasons = useMemo(() => assessReadability(settledStyle, READABILITY_THRESHOLD), [settledStyle])`.
- [ ] Там само: `<div className={styles.warning}><ReadabilityWarning reasons={reasons} settledReasons={settledReasons} /></div>` між `.preview` і `.settings`; оновити коментар про DOM-порядок.
- [ ] Там само: `ColorSettings` отримує `onStyleChange={(next, options) => dispatch({ type: 'styleChanged', style: next, interim: options?.interim })}`; `DotShapeSettings` / `EyeShapeSettings` без змін.
- [ ] `src/app/App.module.css` — область `warning` у сітці (`grid-template-areas` між `preview` і `settings`) без позиціювання; нульова висота без банера, щоб розкладка кроку 6 не змінилася. Позиціювання накладки — T8.
- [ ] `src/app/App.test.tsx` — AC-01: hex модулів «#fbe1e1» + зразок/hex фону «#fff6dc» → регіон «Some scanners may not read this code» з одним пунктом; «Reset colors» → регіону немає. AC-02 / AC-03(б) через «Swap colors». AC-05: «#fefefe» → попередження; «#ffffff» → пояснення кроку 4 біля поля, текст банера той самий. AC-06: незавершений «fbe1e1» → банера немає; «#fbe1» + blur → пояснення формату, банера немає. AC-07: порожнє поле → демо-код, задовгий вміст → stale / none з поясненням кроку 2, назад → банер той самий, область оголошень не отримала нового тексту.

## Edge cases

| Case | Behaviour |
|---|---|
| Зміна форм крапок чи очей | `settledStyle` змінюється, набір причин той самий — без оголошення |
| Відновлення з bfcache (`reset`) | банер відповідає збереженим кольорам, оголошення немає |
| Стан прев'ю `none` (немає коду) | банер видно поруч із поясненням кроку 2 |
| Колір, відхилений інваріантом | банер не змінюється |

## Definition of Done

- [ ] `App.test.tsx` проходить для AC-01, AC-05, AC-06, AC-07 (і поява/зникнення з AC-02); наявні тести `App` зелені.
- [ ] Без попередження DOM і розкладка ті самі, що в кроці 6 (наявні e2e розкладки кроків 4–6 зелені).
- [ ] every Hard Rule inlined above still holds
- [ ] lint + vet clean
