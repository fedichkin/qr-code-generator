---
id: "T10"
title: "e2e `readability-download.spec.ts`: SVG і PNG завантажуються з видимим попередженням без підтвердження, файли — точна копія прев'ю без тексту чи позначки попередження, банер після завантаження той самий (AC-04)"
layer: "tests"
deps: ["T7"]
blocks: []
acs: ["AC-04"]
files_hint: ["e2e/readability-download.spec.ts", "e2e/support/readability.ts"]
owner: "Fedichkin Denis"
estimate: "S"
context_budget: "S"
status: "done"
step: "COMMIT"
---

# T10 — e2e: завантаження попри попередження

## Place in the sequence

- **Blocked by:** T7 — попередження на сторінці · **Blocks:** — · **Wave:** 6 — паралельно з T8, T9, T12, T13.
- **Lane:** `e2e/support/readability.ts` спільний з T9, T11–T13 — серіалізовано через спільний файл.

## Why (user story)

> **As a** відвідувач
> **I want** вільно завантажувати код як SVG чи PNG, навіть коли видно попередження
> **So that** останнє слово щодо вигляду мого коду лишається за мною, а файл точно збігається з прев'ю
>
> — `spec.md §4, US-03, verbatim` · full text: [spec.md](../spec.md)

Задача доводить у браузері, що попередження не блокує завантаження й не потрапляє у файли.

## Inlined context

> | success · downloaded | Прев'ю показує актуальний код у кольорах із попередженням (напр. з AC-01 чи AC-02). Відвідувач натискає «Download SVG» чи «Download PNG». […] Дії й рядок стану — DownloadActions кроку 3 без змін (`loading · preparing`, `success`, `error · png-failed`), без підтвердження. Файл — точна копія коду в прев'ю за правилами кроків 3–6, без тексту попередження й будь-якої позначки про нього. Банер після завантаження той самий. |
>
> — `screens.md SCR-01, state success · downloaded, abridged` · full text: [screens.md](../screens.md)

> - e2e завантаження з попередженням: порівняння файлів із файлами тих самих кольорів кроку 4, пошук тексту попередження в SVG; […]
>
> — `sad.md §10, QG-3 «How verify», abridged` · full text: [sad.md](../sad.md)

> Нині: `e2e/colors-download.spec.ts` перевіряє, що обидва файли несуть рівно застосовану пару й збігаються з прев'ю (0 модулів відмінностей); помічники завантаження й декодування — `e2e/support/download.ts`, `e2e/support/decode.ts`.
>
> — `e2e/colors-download.spec.ts`, `e2e/support/`, abridged · full text: the file itself

**Fallback:** insufficient or contradicted by the code → read the named file in full
([spec.md](../spec.md) · [sad.md](../sad.md) · [screens.md](../screens.md)) and follow it. Do not guess.

## Data delta

No DB changes.

## API contract

Internal — no API surface.

## Acceptance criteria

### AC-04 (US-03) — cross-context

> **Given** прев'ю показує актуальний код у кольорах, для яких видно попередження (наприклад, з AC-01 чи AC-02)
> **When** відвідувач завантажує код як SVG і як PNG (дії кроку 3)
> **Then** обидва завантаження працюють так само, як без попередження: без додаткового підтвердження, з тими самими станами дій кроку 3. Кожен файл — точна копія коду в прев'ю за правилами кроків 3–6 і не містить ні тексту попередження, ні будь-якої позначки про нього. Попередження після завантаження лишається таким самим
>
> — `spec.md §5, AC-04, verbatim` · full text: [spec.md](../spec.md)

## Checklist

- [ ] `e2e/readability-download.spec.ts` — для кольорів AC-01 і AC-02: «Download SVG» і «Download PNG» стартують завантаження одразу (без діалогу), рядок стану — як у кроці 3.
- [ ] Там само: SVG не містить «Some scanners», жодного тексту причин і жодних нових атрибутів; файли збігаються з прев'ю (0 модулів відмінностей, як у `colors-download.spec.ts`) і з файлами тих самих кольорів без попередження.
- [ ] Там само: після завантаження текст і кількість пунктів банера ті самі.
- [ ] `e2e/support/readability.ts` — перевикористати помічники T9 (додати, якщо T9 ще не створив).

## Edge cases

| Case | Behaviour |
|---|---|
| Незавершений дійсний hex-код у полі під час натиску «Download» | спершу застосовується, банер оновлюється, файл — у нових кольорах (крок 4) |
| Інверсія (білі модулі на чорному) | файл білий на чорному, без позначки попередження |

## Definition of Done

- [ ] `pnpm test:e2e -- readability-download` проходить; `colors-download.spec.ts` і `download*.spec.ts` зелені.
- [ ] every Hard Rule inlined above still holds
- [ ] lint + vet clean
