---
id: "R22"
title: "Роадмап не каже «shipped» раніше за гейт рев'ю"
layer: "docs"
deps: ["R21"]
acs: []
files_hint: ["docs/roadmap.md"]
source: "_review/review-2026-12-08-r5.md R5-G1"
owner: "Fedichkin Denis"
estimate: "S"
status: "done"
step: "COMMIT"
---

# R22 — Роадмап не каже «shipped» раніше за гейт рев'ю

Follow-up task from the review: the problem, the location and the agreed fix are in
[`_review/review-2026-12-08-r5.md` §R5-G1](../_review/review-2026-12-08-r5.md). Acceptance criteria: n/a (spec §7, KPI «Прохід SDD-пайплайном»).

## Definition of Done

- [ ] Крок 4 у `docs/roadmap.md` має статус `building`, рядка `4 · Кольори QR` у §Shipped немає; після `PASS` `/sdd:ship qr-colors` повертає його з посиланням на PR.
- [ ] `pnpm test`, `pnpm lint`, `pnpm typecheck`, `pnpm format:check` clean; affected e2e specs green
