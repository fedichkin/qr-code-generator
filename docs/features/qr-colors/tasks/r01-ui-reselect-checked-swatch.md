---
id: "R1"
title: "Повторний вибір позначеного зразка прибирає набраний текст і пояснення"
layer: "ui"
deps: []
acs: ["AC-04"]
files_hint: ["src/features/colors/ColorField.tsx", "src/features/colors/ColorSettings.test.tsx"]
source: "_review/review-2026-12-08.md F1"
owner: "Fedichkin Denis"
estimate: "S"
status: "done"
step: "COMMIT"
---

# R1 — Повторний вибір позначеного зразка прибирає набраний текст і пояснення

Follow-up task from the review: the problem, the location and the agreed fix are in
[`_review/review-2026-12-08.md` §F1](../_review/review-2026-12-08.md). Acceptance criteria: AC-04 in [spec.md](../spec.md) §5.

## Definition of Done

- [ ] Компонентний тест «`orange` + Enter → клік по позначеному Black → поле `#000000`, слот порожній» проходить.
- [ ] `pnpm test`, `pnpm lint`, `pnpm typecheck`, `pnpm format:check` clean; affected e2e specs green
