# START-HERE — brand-icon-harness

## Read this first (5 minutes)
1. `core/AGENTS.md` — the whole policy, under 120 lines.
2. `core/GRID-SYSTEM.md` — the grids you will draw on.
3. `core/blueprints/ROUTER.md` — how a request picks blueprints.

## Your first task (15 minutes)
Scaffold a brand kit, lint it, verify it:
```bash
bash scripts/new-brand.sh --name Acme --palette cobalt-systems --dir ./acme-brand
bash scripts/lint-svg.sh ./acme-brand
node verification/verify-brand.mjs --target ./acme-brand
open ./acme-brand/.verify-artifacts/brand-sheet.html
```
Open the sheet. Look at 16px first. If the mark reads at
16px, the geometry is sound. If it only reads at 256px,
go back to the blueprint and simplify.

## The five skills, in order
- **brand-brief** — what the brand is, in <= 15 lines.
- **vector-architect** — which blueprints, which viewBox,
  which safe zone, which primitives, which optical offsets.
- **svg-crafter** — writes the SVGs. Light, dark, mono.
- **asset-exporter** — rasterises PNGs, builds the manifest.
- **vector-verify** — lint + render, fix, repeat.

## Where things live
- Palettes: `core/palettes/cobalt-systems.json` is a good
  first palette. Read the JSON, use the OKLCH token.
- Starters: `starters/brand-kit-starter/` is a complete,
  passing kit. Copy its shapes before inventing new ones.
- Icons: `starters/ui-icon-pack-starter/` shows the 24x24,
  stroke-width 1.75 house style. Match it exactly.

## What good looks like
A mark that is one silhouette at 16px, the same silhouette
at 512px, readable in one colour, under budget, inside the
safe zone, and passing lint and verification with no warnings.

## v2 additions
- Illustrations: open `starters/illustration-pack-starter/illustrations-preview.html`
  and toggle Light/Dark. The same SVGs adapt via `var(--*)` tokens.
- App icon packaging: `bash scripts/package-app-icons.sh --icon starters/brand-kit-starter/icon-master.svg --mono starters/brand-kit-starter/logo-mono.svg --name Acme --app-id com.example.acme --out ./dist`
- Blueprints now run `00`–`26`: illustrations are `17`–`22`,
  app archetypes are `23`–`26` (devtools, cloud/SRE, desktop, mobile).

## Parity additions (configs, hooks, integrations)
- Hooks: copy `configs/claude-settings.json` to `.claude/settings.json`
  for automatic SVG linting on every edit and a stop-gate at turn end.
  `bash scripts/lint-svg.sh --hook-stdin --blocking` exits 2 to block
  a bad edit; `bash scripts/stop-gate.sh` checks changed SVGs and
  brand-kit symmetry.
- Optimiser: `node scripts/optimize-svg.mjs <dir>` strips metadata,
  comments, and empty groups and rounds decimals to 2 places. It
  runs automatically inside `export-icons` and `package-app-icons`.
- Integrations: `core/integrations/` wires the SVGs into web/PWA,
  React/Vite/Next.js/TanStack, Vue/Svelte/Astro, Electron/Tauri/
  Linux, and Expo/React Native/Android/iOS.
- Verification: `verification/verify-brand.mjs` now writes WCAG 2.1
  contrast scores into `.verify-artifacts/brand-report.json`
  (>= 3.0:1 graphics, >= 4.5:1 lockups). `verification/agent-matrix.md`
  lists setup and pass criteria for Claude Code, Codex, Cursor,
  Gemini, Windsurf, Zed, and Muse.
