# brand-icon-harness

Clean, lightweight, mathematically gridded SVG logos, monograms,
favicons, and OS application icons — for any AI coding agent.

AI-generated logos usually fail in predictable ways: bloated
base64 raster images inside `.svg` wrappers, hairline strokes
that vanish at 16px, shapes clipped by iOS / Android / Linux
squircle masks, and glowing gradients that collapse in print
or dark mode. This harness locks agents into pure geometric
SVG math, safe-zone grids, 3-variant output bundles (light,
dark, monochrome), auto-routed design blueprints, and automated
multi-size (16px–512px) verification — on Linux, macOS, and
Windows. It mirrors the architecture of `frontend-ui-harness`.

## The promise
- Pure vector SVGs, under 15 KB for a lockup, under 6 KB for
  an app icon, under 2 KB for a 24x24 UI icon.
- Every mark ships as `logo-light.svg`, `logo-dark.svg`, and
  `logo-mono.svg` (`currentColor` only), same geometry.
- 10 calibrated OKLCH palettes, max 3 colours per mark.
- 17 auto-routed blueprints + a router that loads them for
  you. You ask for a logo; the harness picks the geometry.
- Lint + Playwright verification at 16 / 32 / 64 / 256px on
  light `#FAFAFA` and dark `#111318` canvases.

## Quick start
```bash
git clone <this-repo> brand-icon-harness
cd brand-icon-harness
bash scripts/install-kit.sh          # installs the 5 skills
bash scripts/new-brand.sh --name Acme --palette cobalt-systems --dir ./acme-brand
bash scripts/lint-svg.sh ./acme-brand
node verification/verify-brand.mjs --target ./acme-brand
```
Windows (PowerShell): use `scripts/install-kit.ps1`,
`scripts/new-brand.ps1`, `scripts/lint-svg.ps1`,
`scripts/export-icons.ps1`. Windows (cmd): `scripts/lint-svg.bat`.

## Layout
- `core/AGENTS.md` — the policy. Read it first.
- `core/DESIGN.md` — Brand & Vector Craft Constitution.
- `core/GRID-SYSTEM.md` — viewBox, squircle, safe-zone math.
- `core/palettes/` — 10 OKLCH palettes (`.json` + `.css`).
- `core/blueprints/` — `ROUTER.md` + 17 blueprints (`00`–`16`).
- `skills/` — brand-brief, vector-architect, svg-crafter,
  asset-exporter, vector-verify.
- `starters/brand-kit-starter/` — working light/dark/mono kit.
- `starters/ui-icon-pack-starter/` — 12 clean 24x24 icons.
- `scripts/` — new-brand, install-kit, lint-svg, export-icons.
- `verification/` — `verify-brand.mjs` + visual checklist.

## Workflow
1. `brand-brief` — archetype, palette, deliverables (<= 15 lines).
2. `vector-architect` — pick blueprints, fix viewBox and safe zone.
3. `svg-crafter` — hand-write light / dark / mono, icon, favicon.
4. `asset-exporter` — PNG sizes, favicon.ico, site.webmanifest.
5. `vector-verify` — lint + render check at every scale.

## Rules that never bend
Pure vector. Under budget. Three variants. On grid.
In the safe zone. Lint + verify pass, or it is not done.
See `START-HERE.md` for the first task, and `core/AGENTS.md`
for the full policy.

## License
MIT — see `LICENSE`. Copyright (c) 2026 Anuj Kumar Tiwari.
