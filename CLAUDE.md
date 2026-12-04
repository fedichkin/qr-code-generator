# CLAUDE.md — qr-code-generator

Browser-only QR code generator: type text or a link, style the code (dot shapes, frames, eye
shapes, solid colors), download it as SVG or PNG. No server, no storage, no accounts.

The source of truth for architecture is `docs/architecture-map.md`; decisions live in
`docs/adr/0001…0004`. This file summarises the conventions a change must follow.

## Stack

- TypeScript (strict) + React + Vite SPA, static build in `dist/` — ADR-0001
  (`docs/adr/0001-stack-react-typescript-vite.md`)
- QR matrix from a library behind one adapter in `src/core`; SVG rendering is our own — ADR-0002
  (`docs/adr/0002-qr-rendering-own-svg-renderer.md`)
- pnpm (version pinned in `package.json` → `packageManager`); Node.js 24 for tooling only
- TypeScript is pinned to `~6.0` until typescript-eslint supports TypeScript 7
- CI: GitHub Actions → GitHub Pages — ADR-0004 (`docs/adr/0004-ci-github-actions-deploy-github-pages.md`)

## Commands

| Purpose               | Command                             |
| --------------------- | ----------------------------------- |
| Dev server            | `pnpm dev`                          |
| Build (`dist/`)       | `pnpm build`                        |
| Unit + component test | `pnpm test`                         |
| End-to-end (Chromium) | `pnpm test:e2e`                     |
| Lint                  | `pnpm lint`                         |
| Typecheck (vet)       | `pnpm typecheck`                    |
| Format check / fix    | `pnpm format:check` / `pnpm format` |

CI (`.github/workflows/ci.yml`) runs: typecheck → lint → format:check → test → build → test:e2e,
then deploys `dist/` to GitHub Pages on `main`.

## Structure and dependency rule (ADR-0003)

```
src/
  app/            composition root: main.tsx, App.tsx — holds shared state (text + QR settings)
  core/           pure TypeScript functions: matrix adapter, SVG render, readability rule, export
  features/<f>/   page parts: component + *.module.css + *.test.tsx, exported from index.ts
  shared/ui/      reusable primitives (only when ≥2 features need them)
  shared/styles/  tokens.css (design tokens) + global.css
e2e/              Playwright scenarios
```

- `app → features → shared/ui, core`.
- `src/core` imports nothing from `react`, `react-dom`, `@/app`, `@/features`, `@/shared` —
  enforced by `no-restricted-imports` in `eslint.config.js`.
- A feature never imports another feature; lift shared state into `src/app`.
- Data flows down via props, events flow up via callbacks; no global store.
- Imports use the `@/` alias for `src/`.

## Error handling

`core` functions do not throw for expected failures (empty input, data too large for a QR code).
They return `Result<T, CoreError>` from `src/core/result.ts` (`ok(...)` / `err({ code, message })`).
The UI shows errors inline next to the field. A readability warning is a separate value, not an
error — it never blocks download.

## Tests

- Co-located `*.test.ts(x)`, run by Vitest (`vitest.config.ts`, jsdom, setup in `src/test/setup.ts`).
- `src/core`: unit tests, input → output (including the SVG string).
- Components: Testing Library, query by role/label, assert user-visible behaviour.
- `e2e/*.spec.ts`: Playwright in Chromium against `vite preview` — for what jsdom cannot do
  (canvas → PNG, file downloads).

## Styling

- React components + CSS Modules (`Component.module.css`).
- Values only via CSS variables from `src/shared/styles/tokens.css` (warm pastel palette, spacing,
  typography, radii) — no hard-coded colors in components. No Tailwind, no CSS-in-JS.

## Constraints

- Vite `base` is `/qr-code-generator/` (GitHub Pages subpath); keep asset paths relative to it.
- v1 limits: solid colors only — no gradients, logos or images inside the QR code.
- PNG export uses canvas and is verified only in Playwright, not in jsdom.

## Language

Code, tests, test names and commit messages in English; pipeline documents in `docs/` in Ukrainian.
