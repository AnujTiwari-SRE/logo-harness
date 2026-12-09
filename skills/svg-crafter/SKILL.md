---
name: svg-crafter
description: Write hand-crafted, coordinate-rounded, accessible SVG files: logo-light.svg, logo-dark.svg, logo-mono.svg, icon.svg, and favicon.svg.
---

# svg-crafter

## Drawing-with-Thought pipeline — Stage 3: Primitive Assembly & True Boolean Compilation
This skill is Stage 3 of the 5-stage pipeline (see
`skills/README.md`). Build from clean geometric primitives
(`<circle>`, `<rect>`, `<polygon>`, arc commands), never
freehand multi-node cubic Bezier guessing.

## When to use
Third, after vector-architect has fixed the geometry.
## Inputs
The architect's blueprint, the palette tokens, and the
blueprints mirrored in `skills/svg-crafter/blueprints/`.
## Boolean & outline rules (mandatory)
- **Ban fake background cutouts:** never place a white
  (`#fff` / `white`) or background-coloured shape on top
  of a coloured shape to fake negative space. Use real
  boolean path operations or a true `<mask>` / `<clipPath>`.
  Run `node scripts/boolean-compile.mjs --in <svg> --out
  <svg>` on every mark with a cutout before export.
- Convert all strokes to outlines (`stroke-to-path`) and
  every `<text>` element to vector paths in final
  production exports, then optimise with SVGO where
  available (`boolean-compile.mjs` does both when the
  tools exist and reports what it skipped).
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

## v2 update
- Also write `icon-master.svg` (G2 squircle, OKLCH surface
  gradient +4% to -3%, 1.5px rim from `#FFFFFF` (opacity
  `0.28`) to `#FFFFFF` (opacity `0`), glyph `feDropShadow
  dy="4" stdDeviation="6" flood-opacity="0.22"`) and
  `og-card.svg` (1200x630). Paint attributes use hex,
  never `oklch()`: resvg cannot parse it.
- Negative-space counters use `fill-rule="evenodd"` or a
  `<mask>` cutout, never a background-colour paint-over.
- Wordmarks are custom geometric `<path>` letterforms, never
  raw `<text>`. Multi-scale simplification: 512px allows rim
  bevels, 64px removes hairlines under 2px, 16px is the bold
  primary silhouette only.

## Lockup (mandatory by default)
- Generate all 3 horizontal lockup SVGs
  (`lockup-horizontal-light.svg`, `lockup-horizontal-dark.svg`,
  `lockup-horizontal-mono.svg`) using pure `<path>` wordmarks
  from `scripts/wordmark.py`, alongside the standalone mark.
  Never raw `<text>` in a lockup.

## Wordmark (research-grounded)
- Generate the small master lockups too
  (`lockup-horizontal-{light,dark}-small.svg`) via
  `wordmark.py --small` whenever the lockup will appear
  under ~120px wide (navbar, mobile header).
