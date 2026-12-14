---
id: "T35"
title: "README еталонів: `--grep` обов'язковий в обох командах workflow для `linux/`, крок 4 копіює лише файли цього коміту (рев'ю R7-2)"
layer: "docs"
deps: ["T32"]
blocks: []
acs: ["AC-01"]
files_hint: ["e2e/fixtures/square-reference/README.md"]
owner: "Fedichkin Denis"
estimate: "XS"
context_budget: "S"
status: "todo"
step: "SELECT"
---

# T35 — README еталонів: `--grep` обов'язковий в обох командах workflow для `linux/`, крок 4 копіює лише файли цього коміту (рев'ю R7-2)

## Origin

Follow-up задача з рев'ю `docs/features/eye-style/_review/review-2026-12-14.md`, раунд 7 (рішення власника — Fix now).

## Definition of Done

У `e2e/fixtures/square-reference/README.md` обидві команди тесту в YAML мають плейсхолдер `--grep "<pattern>"`, а текст задає шаблон для кожного коміту: `fe1df61` → `"Square dots"`, `dbfe072` → `"Rounded dots|Circle dots"`. Крок 4 копіює в `linux/` лише файли цього коміту. Шаблони відповідають назвам тестів (`playwright test --list`). `pnpm format:check` чистий.
