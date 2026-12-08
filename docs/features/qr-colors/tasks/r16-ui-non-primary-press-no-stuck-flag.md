---
id: "R16"
title: "Натискання на Reset/Swap без `click` не залишає «завислий» прапорець"
layer: "ui"
deps: ["R15"]
acs: ["AC-02", "AC-04"]
files_hint: ["src/features/colors/useCommitOnOutsidePointer.ts", "src/features/colors/useCommitOnOutsidePointer.test.ts", "src/features/colors/ColorSettings.test.tsx"]
source: "_review/review-2026-12-08-r3.md R3-G1"
owner: "Fedichkin Denis"
estimate: "S"
status: "done"
step: "COMMIT"
---

# R16 — Натискання на Reset/Swap без `click` не залишає «завислий» прапорець

Follow-up task from the review: the problem, the location and the agreed fix are in
[`_review/review-2026-12-08-r3.md` §R3-G1](../_review/review-2026-12-08-r3.md). Acceptance criteria: AC-02, AC-04 in [spec.md](../spec.md) §5.

## Definition of Done

- [ ] Завершення введення відкладається лише для натискання основною кнопкою (`event.button === 0`; jsdom за замовчуванням дає `isPrimary: false`, тож `isPrimary` не перевіряється); інша кнопка вказівника завершує введення одразу; `keydown` усередині поля лише скидає `pressed` і не завершує введення. Тести hook-а: `[MouseRight]` на Reset завершує введення; `pointerDown`+`pointerUp` на кнопці без `click`, потім `keyDown` у полі — `onCommit` не викликано. Компонентний тест: `#7a1` → натискання без `click` → «f» дає `#7a1f` без пояснення.
- [ ] `pnpm test`, `pnpm lint`, `pnpm typecheck`, `pnpm format:check` clean; affected e2e specs green
