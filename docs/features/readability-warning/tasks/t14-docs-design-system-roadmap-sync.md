---
id: "T14"
title: "Документи: зареєструвати `ReadabilityWarning` і токен `--actions-block-size` у `docs/design-system.md` (інвентар, App shell з областю `warning`), позначити компонент зареєстрованим у `screens.md`, звірити зону кроку 7 у `docs/roadmap.md` §Execution path (R8)"
layer: "docs"
deps: ["T8"]
blocks: []
acs: []
files_hint: ["docs/design-system.md", "docs/roadmap.md", "docs/features/readability-warning/screens.md"]
owner: "Fedichkin Denis"
estimate: "S"
context_budget: "S"
status: "done"
step: "COMMIT"
---

# T14 — Документи: дизайн-канон і зона кроку 7 в роадмапі

## Place in the sequence

- **Blocked by:** T8 — остаточна розкладка й токен · **Blocks:** — · **Wave:** 7 — описує вже збудоване.
- **Lane:** own lane.

## Why (user story)

> **As a** відвідувач
> **I want** щоб вбудовані зразки кольору не викликали попередження, розкладка не стрибала, зчитувач екрана не озвучував кожен проміжний стан, а на телефоні попередження було видно разом із прев'ю
> **So that** попередження допомагає, а не заважає налаштовувати код на будь-якому пристрої
>
> — `spec.md §4, US-05, verbatim` · full text: [spec.md](../spec.md)

Задача записує новий компонент, область і токен у канон, щоб наступні фічі будували розкладку з урахуванням банера.

## Inlined context

> | ReadabilityWarning (`src/features/readability-warning/ReadabilityWarning.tsx`) | В інвентарі немає банера, що не є live-областю й не прив'язаний до поля. […] Фіча, не примітив: потрібна одній фічі. | pending |
>
> — `screens.md §New components, abridged` · full text: [screens.md](../screens.md)

> **`src/shared/styles/tokens.css`** — новий токен `--actions-block-size` (стала висота блоку дій); `DownloadActions.module.css` резервує саме його. Кольори банера — наявні `--color-warning-*`.
>
> — `sad.md §5, «src/shared/styles/tokens.css», verbatim` · full text: [sad.md](../sad.md)

> | R8. Зона кроку 7 у `docs/roadmap.md` §Execution path може не збігатися з фактичною (`src/core/readability`, `src/features/readability-warning`, `src/core/preview`, `src/features/colors`, `src/app`) | Low | Звірити й оновити рядок хвилі 4 — due before `sdd:tasks readability-warning` | Fedichkin Denis |
>
> — `sad.md §11, R8, verbatim` · full text: [sad.md](../sad.md)

> Нині: `docs/roadmap.md:83` — `| 4 | 7 | \`src/core/readability/\` (new) + показ попередження біля прев'ю (new) | — |`; `docs/design-system.md` §Component inventory — рядок «App shell (`App`)» описує області `input` / `preview` / `settings` / `actions` без `warning`; §Interaction & writing conventions уже має абзац «Readability warning» (без `role="status"`, окрема область оголошень).
>
> — `docs/roadmap.md`, `docs/design-system.md`, abridged · full text: the file itself

> **Hard rule:** pipeline documents in `docs/` in Ukrainian. · An existing file's language wins over the setting […]; never retro-translate.
>
> — `CLAUDE.md §Language, verbatim` + `_shared/artifact-language.md §Precedence, abridged`

**Fallback:** insufficient or contradicted by the code → read the named file in full
([sad.md](../sad.md) · [screens.md](../screens.md)) and follow it. Do not guess.

## Data delta

No DB changes.

## API contract

Internal — no API surface.

## Acceptance criteria

Немає власних AC (`acs: []`): задача документує збудоване в T5–T8, а кожен AC spec §5 покривають T1–T13 і T15. Перевіряється структурно (DoD нижче).

## Checklist

- [ ] `docs/design-system.md` §Component inventory — новий рядок `ReadabilityWarning` (`src/features/readability-warning/ReadabilityWarning.tsx:N`, стани `default`, `warning · one-reason`, `warning · several-reasons`, `success · cleared`, `focus · hex-field (phone)`, `restored · bfcache`; примітки: банер не live-область, окрема прихована область оголошень, `--warning-height` через CSSOM).
- [ ] Там само: рядок «App shell» — область `warning` між `preview` і `settings`, накладка під sticky-прев'ю на `< 48rem`, слот під діями на `≥ 48rem` (ADR-0002); §Token source / токени — `--actions-block-size`.
- [ ] `docs/features/readability-warning/screens.md` §New components — `pending` → `yes (docs/design-system.md §Component inventory)`.
- [ ] `docs/roadmap.md` §Execution path, хвиля 4 — зона кроку 7: `src/core/readability/` (new) + `src/features/readability-warning/` (new) + `src/core/preview` (`settledStyle`) + `src/features/colors` (`interim`) + оболонка `src/app/App.tsx` / `App.module.css` (область `warning`) + `--actions-block-size` у `tokens.css` / `DownloadActions.module.css`.

## Edge cases

| Case | Behaviour |
|---|---|
| Номер рядка `ReadabilityWarning.tsx` змінився після T8 | посилатися на рядок оголошення компонента в остаточному коді |
| Статус кроку 7 у `docs/roadmap.md` | не змінювати — його веде `ship` |

## Definition of Done

- [ ] `docs/design-system.md` містить рядок `ReadabilityWarning`, область `warning` і токен `--actions-block-size`; `screens.md` більше не має `pending` у §New components; рядок хвилі 4 у `docs/roadmap.md` називає фактичну зону.
- [ ] `pnpm format:check` зелений для змінених markdown-файлів.
- [ ] every Hard Rule inlined above still holds
