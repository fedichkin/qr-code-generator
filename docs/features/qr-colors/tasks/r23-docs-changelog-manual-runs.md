---
id: "R23"
title: "Changelog фіксує ручний прогін у 5 браузерах і статус KPI"
layer: "docs"
deps: ["R21"]
acs: ["AC-08"]
files_hint: ["docs/features/qr-colors/changelog.md"]
source: "_review/review-2026-12-08-r5.md R5-G2"
owner: "Fedichkin Denis"
estimate: "S"
status: "done"
step: "COMMIT"
---

# R23 — Changelog фіксує ручний прогін у 5 браузерах і статус KPI

Follow-up task from the review: the problem, the location and the agreed fix are in
[`_review/review-2026-12-08-r5.md` §R5-G2](../_review/review-2026-12-08-r5.md). Acceptance criteria: AC-08 in [spec.md](../spec.md) §5.

## Definition of Done

- [ ] У «Відкладено на людину» `changelog.md` є прогін у 5 браузерах (Chrome і Firefox на десктопі, Safari macOS, Safari iOS, Chrome Android) з аналізом сирих пікселів ручних файлів, Safari macOS з «Press Tab to highlight each item» і sticky-прев'ю поруч з екранною клавіатурою; біля AC-08 — застереження «автоматично в Chromium; ручна частина в 5 браузерах — нижче»; є рядок статусу KPI: сканування 0/8, браузери 0/5 — не досягнуто на момент ship, відкладено на людину.
- [ ] `pnpm test`, `pnpm lint`, `pnpm typecheck`, `pnpm format:check` clean; affected e2e specs green
