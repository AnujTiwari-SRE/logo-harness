# logo-harness

Clean, lightweight, mathematically gridded SVG logos,
favicons, OS application icons, and theme-adaptive vector
illustrations — for any AI coding agent. No monograms: a single
letter is not a deliverable; the harness builds an abstract
symbol plus a full custom wordmark instead.

AI-generated logos usually fail in predictable ways: bloated
base64 raster images inside `.svg` wrappers, hairline strokes
that vanish at 16px, shapes clipped by iOS / Android / Linux
squircle masks, and glowing gradients that collapse in print
or dark mode. This harness locks agents into pure geometric
SVG math, G2 continuous-curvature squircles, safe-zone grids,
3-variant output bundles (light, dark, monochrome), auto-routed
design blueprints, theme-adaptive illustrations, and automated
multi-size verification — on Linux, macOS, and Windows.
It mirrors the architecture of `frontend-ui-harness`.

## The promise
- Pure vector SVGs, under 15 KB for a lockup, under 6 KB for
  an app icon, under 2 KB for a 24x24 UI icon, under 28 KB
  for a scene illustration.
- Every logo ships as 6 synchronised files: standalone
  `mark-{light,dark,mono}.svg` plus mandatory horizontal
  `lockup-horizontal-{light,dark,mono}.svg` — emblem left,
  geometric `<path>` wordmark right, dynamic `viewBox`
  (`0 0 <W> 64`, `W = 94 + wordmarkAdvanceWidth`) so any name,
  from `Wexra` to `frontend-ui-harness`, never clips.
  `logo-{light,dark,mono}.svg` are kept for compatibility.
  Plus `icon-master.svg` with G2 squircle + rim-light depth.
- Wordmarks are custom geometric `<path>` letterforms, never
  raw `<text>`, so logos never shift across OSes.
- Illustrations adapt Light/Dark automatically via
  `var(--*)` OKLCH tokens with safe fallbacks.
- 10 calibrated OKLCH palettes, max 3 colours per mark.
- 26 auto-routed blueprints + a router that loads them for
  you. You ask for a logo, an icon, or a scene; the harness
  picks the geometry.
- One command packages complete icon bundles for web, Linux,
  Apple, Android, Windows, and browser extensions — plus
  social / store promo banners (`og-image-1200x630.svg`,
  `repo-social-1280x640.svg`, `store-feature-1024x500.svg`).
- Lint + Playwright verification at 16 / 32 / 64 / 256px
  (logos) and 320 / 640px (illustrations) on light `#FAFAFA`
  and dark `#111318` canvases, with WCAG 2.1 contrast scores
  in the report (>= 3.0:1 for graphics, >= 4.5:1 for lockups).
- Automatic stop-gates: a PostToolUse hook lints every edited
  SVG and blocks the edit on failure; a Stop hook re-lints
  changed SVGs and checks brand-kit symmetry.
- `configs/` for Claude Code, Codex, Gemini, Cursor, and
  VS Code, with Playwright MCP; framework wiring guides in
  `core/integrations/` for web, React, Vue/Svelte/Astro,
  desktop, and mobile.

## Quick start
```bash
git clone <this-repo> logo-harness
cd logo-harness
bash scripts/install-kit.sh          # installs the 8 skills
bash scripts/new-brand.sh --name Acme --palette cobalt-systems --app-id com.example.acme --dir ./acme-brand
bash scripts/lint-svg.sh ./acme-brand
node verification/verify-brand.mjs --target ./acme-brand
```
Windows (PowerShell): use `scripts/install-kit.ps1`,
`scripts/new-brand.ps1`, `scripts/lint-svg.ps1`,
`scripts/package-app-icons.ps1`. Windows (cmd): `scripts/lint-svg.bat`.

## Layout
- `core/AGENTS.md` — the policy. Read it first.
- `core/DESIGN.md` — Brand & Vector Craft Constitution.
- `core/GRID-SYSTEM.md` — G2 squircle, viewBox, safe-zone math.
- `core/ILLUSTRATION-SYSTEM.md` — theme-adaptive scenes.
- `core/palettes/` — 10 OKLCH palettes (`.json` + `.css`).
- `core/blueprints/` — `ROUTER.md` + 26 blueprints (`00`, `02`–`26`). Blueprint `01` (monogram) was removed — a single letter is not a deliverable.
- `core/integrations/` — web, React, Vue/Svelte/Astro,
  desktop, mobile wiring guides.
- `core/prompts/` — architect, crafter, and review prompts.
- `configs/` — multi-agent settings, MCP, and hook templates.
- `skills/` — brand-harness-init, brand-hydrate, brand-brief,
  vector-architect, svg-crafter, illustration-crafter,
  asset-exporter, vector-verify.
- `starters/brand-kit-starter/` — working light/dark/mono kit.
- `starters/ui-icon-pack-starter/` — 12 clean 24x24 icons.
- `starters/illustration-pack-starter/` — 4 theme-adaptive scenes.
- `scripts/` — new-brand, install-kit, lint-svg, stop-gate,
  optimize-svg, export-icons, package-app-icons, wordmark
  (geometric `<path>` wordmark generator for lockups).
- `verification/` — `verify-brand.mjs`, `playwright.config.ts`,
  `agent-matrix.md`, visual checklist.

## Workflow
1. `brand-harness-init` — scaffold a brand, or retrofit the
   harness into an existing repo.
2. `brand-hydrate` — read-only scan, <= 20-line Brand Context
   Packet, before any edit.
3. `brand-brief` — archetype, palette, deliverables (<= 15 lines).
4. `vector-architect` — pick blueprints, fix viewBox and safe zone.
5. `svg-crafter` — hand-write light / dark / mono, icon-master.
   `illustration-crafter` — theme-adaptive scenes.
6. `asset-exporter` — PNG sizes, favicon.ico, site.webmanifest,
   platform bundles via `package-app-icons`.
7. `vector-verify` — lint + render check at every scale,
   plus WCAG contrast.

## Rules that never bend
Pure vector. Under budget. Three variants. On grid.
In the safe zone. Lint + verify pass, or it is not done.
See `START-HERE.md` for the first task, and `core/AGENTS.md`
for the full policy.

## License
MIT — see `LICENSE`. Copyright (c) 2026 Anuj Kumar Tiwari.
