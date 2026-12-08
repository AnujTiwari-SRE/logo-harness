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
