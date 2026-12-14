---
id: "T34"
title: "SAD QG-1 «How verify»: модель і версію ОС телефонів не записують, як у правці spec §6 (рев'ю R7-1)"
layer: "docs"
deps: ["T29"]
blocks: []
acs: ["AC-09"]
files_hint: ["docs/features/eye-style/sad.md"]
owner: "Fedichkin Denis"
estimate: "XS"
context_budget: "S"
status: "todo"
step: "SELECT"
---

# T34 — SAD QG-1 «How verify»: модель і версію ОС телефонів не записують, як у правці spec §6 (рев'ю R7-1)

## Origin

Follow-up задача з рев'ю `docs/features/eye-style/_review/review-2026-12-14.md`, раунд 7 (рішення власника — Fix now).

## Definition of Done

У `docs/features/eye-style/sad.md` пункт QG-1 «How verify» про ручні сканування більше не каже, що модель і версію ОС телефона записують у changelog; натомість: «модель і версію ОС не записують (spec §6, рішення власника 2026-12-14)». `pnpm format:check` чистий.
