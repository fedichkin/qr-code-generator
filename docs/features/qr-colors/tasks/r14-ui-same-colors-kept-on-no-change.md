---
id: "R14"
title: "Повторний вибір позначеного зразка не прибирає `same-colors` у другому полі"
layer: "ui"
deps: ["R11"]
acs: ["AC-05"]
files_hint: ["src/features/colors/ColorSettings.tsx", "src/features/colors/ColorSettings.test.tsx"]
source: "_review/review-2026-12-08-r2.md R-G5"
owner: "Fedichkin Denis"
estimate: "S"
status: "done"
step: "COMMIT"
---

# R14 — Повторний вибір позначеного зразка не прибирає `same-colors` у другому полі

Follow-up task from the review: the problem, the location and the agreed fix are in
[`_review/review-2026-12-08-r2.md` §R-G5](../_review/review-2026-12-08-r2.md). Acceptance criteria: AC-05 in [spec.md](../spec.md) §5.

## Definition of Done

- [ ] `SAME_COLORS` в іншому полі зникає лише за справжньої зміни кольору; компонентний тест.
- [ ] `pnpm test`, `pnpm lint`, `pnpm typecheck`, `pnpm format:check` clean; affected e2e specs green
