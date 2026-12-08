---
name: svg-crafter
description: Write hand-crafted, coordinate-rounded, accessible SVG files: logo-light.svg, logo-dark.svg, logo-mono.svg, icon.svg, and favicon.svg.
---

# svg-crafter

## When to use
Third, after vector-architect has fixed the geometry.
## Inputs
The architect's blueprint, the palette tokens, and the
blueprints mirrored in `skills/svg-crafter/blueprints/`.
## Output
- `logo-light.svg` — dark mark on `#FAFAFA`, AA contrast.
- `logo-dark.svg` — light mark on `#111318`, AA contrast.
- `logo-mono.svg` — `currentColor` only, no hex, no rgb().
- `icon.svg` — 512x512 master, squircle, safe zone.
- `favicon.svg` — 64x64, adaptive `<style>` with
  `@media (prefers-color-scheme: dark)`.
- `master.svg` where a starter kit needs one.
## Rules
- Pure vector only: `<path>`, `<rect>`, `<circle>`,
  `<ellipse>`, `<polygon>`, `<line>`, `<defs>`,
  `<linearGradient>` (2 stops), `<clipPath>`, `<mask>`.
  Never `<image>`, `data:image/`, base64, `<foreignObject>`,
  `<script>`, or an external href.
- Coordinates rounded to 2 decimals. Size budgets:
  lockup under 15 KB, app icon under 6 KB, UI icon
  under 2 KB, favicon under 4 KB.
- Every standalone SVG: `xmlns`, `viewBox`, `role="img"`,
  first-child `<title>`. Decorative icons: `aria-hidden`.
- Same geometry across light / dark / mono. Only the
  fills change, and only as the blueprint names them.
- Run `bash scripts/lint-svg.sh <dir>` after writing.
  A failing lint is a failed craft, not a warning.
## Blueprints
Mirrored in `skills/svg-crafter/blueprints/` (18 files:
`ROUTER.md` + `00`–`16`), identical to `core/blueprints/`.
