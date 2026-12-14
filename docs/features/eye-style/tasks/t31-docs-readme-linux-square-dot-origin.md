---
id: "T31"
title: "README еталонів: чотири Linux-файли квадратних крапок знято з `dbfe072` і прийнято, бо вони піксель у піксель збігаються з `darwin/`-еталонами з `fe1df61` (рев'ю R6-3)"
layer: "docs"
deps: []
blocks: []
acs: ["AC-01"]
files_hint: ["e2e/fixtures/square-reference/README.md"]
owner: "Fedichkin Denis"
estimate: "XS"
context_budget: "S"
status: "todo"
step: "SELECT"
---

# T31 — README еталонів: чотири Linux-файли квадратних крапок знято з `dbfe072` і прийнято, бо вони піксель у піксель збігаються з `darwin/`-еталонами з `fe1df61` (рев'ю R6-3)

## Origin

Follow-up задача з рев'ю `docs/features/eye-style/_review/review-2026-12-14.md`, раунд 6 (рішення власника — Fix now).

## Definition of Done

У `e2e/fixtures/square-reference/README.md` в описі `linux/` прямо сказано таке. `link-standard.png`, `link-warm.png`, `max-standard.png` і `max-warm.png` знято з `dbfe072`, тобто зі збірки після dot-shape, а не з `fe1df61`. Їх прийнято, бо їхні пікселі повністю збігаються з `darwin/`-еталонами з `fe1df61`, а квадрати не мають згладжених країв. Правило «never regenerate from a build that includes the step» лишається в силі. Еталони не змінено. `pnpm format:check` чистий.
