---
id: "R8"
title: "«Reset colors» на незміненій парі не стирає рядок стану завантаження"
layer: "ui"
deps: ["R3"]
acs: ["AC-06"]
files_hint: ["src/features/colors/ColorSettings.tsx", "src/features/colors/ColorSettings.test.tsx", "src/app/App.test.tsx"]
source: "_review/review-2026-12-08.md F8"
owner: "Fedichkin Denis"
estimate: "S"
status: "done"
step: "COMMIT"
---

# R8 — «Reset colors» на незміненій парі не стирає рядок стану завантаження

Follow-up task from the review: the problem, the location and the agreed fix are in
[`_review/review-2026-12-08.md` §F8](../_review/review-2026-12-08.md). Acceptance criteria: AC-06 in [spec.md](../spec.md) §5.

## Definition of Done

- [ ] `act` шле `onStyleChange` лише при зміні пари; тест рядка стану завантаження проходить.
- [ ] `pnpm test`, `pnpm lint`, `pnpm typecheck`, `pnpm format:check` clean; affected e2e specs green
