---
id: "R9"
title: "На телефоні sticky-прев'ю не закриває елемент у фокусі"
layer: "tests"
deps: ["R6"]
acs: ["AC-10"]
files_hint: ["e2e/colors-a11y.spec.ts", "src/app/App.module.css"]
source: "_review/review-2026-12-08.md F9"
owner: "Fedichkin Denis"
estimate: "S"
status: "done"
step: "COMMIT"
---

# R9 — На телефоні sticky-прев'ю не закриває елемент у фокусі

Follow-up task from the review: the problem, the location and the agreed fix are in
[`_review/review-2026-12-08.md` §F9](../_review/review-2026-12-08.md). Acceptance criteria: AC-10 in [spec.md](../spec.md) §5.

## Definition of Done

- [ ] e2e Shift+Tab на 360×640: фокусований елемент не перетинається з `.preview`; за потреби `scroll-padding-top`.
- [ ] `pnpm test`, `pnpm lint`, `pnpm typecheck`, `pnpm format:check` clean; affected e2e specs green
