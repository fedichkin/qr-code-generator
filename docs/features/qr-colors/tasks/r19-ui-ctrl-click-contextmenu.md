---
id: "R19"
title: "Ctrl+клік на Reset/Swap не залишає незастосований код"
layer: "ui"
deps: ["R18"]
acs: ["AC-02"]
files_hint: ["src/features/colors/useCommitOnOutsidePointer.ts", "src/features/colors/useCommitOnOutsidePointer.test.ts", "src/features/colors/ColorSettings.test.tsx", "docs/features/qr-colors/adr/0002-commit-hex-draft-on-blur-and-outside-pointerdown.md", "docs/features/qr-colors/sad.md"]
source: "_review/review-2026-12-08-r4.md R4-G1"
owner: "Fedichkin Denis"
estimate: "S"
status: "done"
step: "COMMIT"
---

# R19 — Ctrl+клік на Reset/Swap не залишає незастосований код

Follow-up task from the review: the problem, the location and the agreed fix are in
[`_review/review-2026-12-08-r4.md` §R4-G1](../_review/review-2026-12-08-r4.md). Acceptance criteria: AC-02 in [spec.md](../spec.md) §5.

## Definition of Done

- [ ] Hook слухає `contextmenu` у capture-фазі, поки поле «брудне» (симетричні add/remove): якщо фокус ще в полі — лише скидає `pressed`; якщо фокус пішов з поля — завершує введення. Тест hook-а: `pointerDown(own)` → фокус на кнопку → `contextMenu(own)` → `onCommit` один раз; `contextMenu` з фокусом у полі не викликає `onCommit`. Компонентний тест: `#7a1f2b` → основне натискання на Reset + `contextmenu` без `click` → застосовано `#7a1f2b`. ADR-0002, sad §8 і JSDoc перелічують `contextmenu` і не стверджують, що основне натискання завжди дає `click`.
- [ ] `pnpm test`, `pnpm lint`, `pnpm typecheck`, `pnpm format:check` clean; affected e2e specs green
