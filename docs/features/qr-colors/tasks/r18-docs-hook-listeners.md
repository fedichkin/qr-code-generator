---
id: "R18"
title: "sad §8 і JSDoc hook-а описують остаточний механізм"
layer: "docs"
deps: ["R16"]
acs: ["AC-06", "AC-07"]
files_hint: ["docs/features/qr-colors/sad.md", "src/features/colors/useCommitOnOutsidePointer.ts"]
source: "_review/review-2026-12-08-r3.md R3-G3"
owner: "Fedichkin Denis"
estimate: "S"
status: "done"
step: "COMMIT"
---

# R18 — sad §8 і JSDoc hook-а описують остаточний механізм

Follow-up task from the review: the problem, the location and the agreed fix are in
[`_review/review-2026-12-08-r3.md` §R3-G3](../_review/review-2026-12-08-r3.md). Acceptance criteria: AC-06, AC-07 in [spec.md](../spec.md) §5.

## Definition of Done

- [ ] `sad.md` §8 «Events» перелічує слухачі hook-а на `document` (capture, лише поки поле «брудне»); JSDoc `useCommitOnOutsidePointer` не каже, що `pointerdown` завершує введення перед Reset/Swap, і згадує правило основного натискання.
- [ ] `pnpm test`, `pnpm lint`, `pnpm typecheck`, `pnpm format:check` clean; affected e2e specs green
