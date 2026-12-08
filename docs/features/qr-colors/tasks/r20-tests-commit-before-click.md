---
id: "R20"
title: "Тести «натискання без `click`» перевіряють коміт до завершального `click`"
layer: "tests"
deps: ["R19"]
acs: ["AC-02", "AC-08"]
files_hint: ["src/features/colors/useCommitOnOutsidePointer.test.ts", "src/features/colors/ColorSettings.test.tsx"]
source: "_review/review-2026-12-08-r4.md R4-G2"
owner: "Fedichkin Denis"
estimate: "S"
status: "done"
step: "COMMIT"
---

# R20 — Тести «натискання без `click`» перевіряють коміт до завершального `click`

Follow-up task from the review: the problem, the location and the agreed fix are in
[`_review/review-2026-12-08-r4.md` §R4-G2](../_review/review-2026-12-08-r4.md). Acceptance criteria: AC-02, AC-08 in [spec.md](../spec.md) §5.

## Definition of Done

- [ ] У тестах hook-а для «відпущено поза кнопкою», «скасовано», «далі клавіша поза полем» `onCommit` перевіряється (`toHaveBeenCalledTimes(1)`) одразу після завершення натискання, до будь-якого іншого `click`; після `click` — що коміт не повторився. Компонентний тест «released outside» перевіряє застосування до `click`. Мутації «прибрати `missed()` у `keydown`» і «`up` → no-op» дають червоні тести.
- [ ] `pnpm test`, `pnpm lint`, `pnpm typecheck`, `pnpm format:check` clean; affected e2e specs green
