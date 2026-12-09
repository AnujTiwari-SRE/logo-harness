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
- `icon-master.svg` — full-bleed `1024x1024` opaque square,
  `<rect>` with NO `rx`/`ry`, zero `<filter>`, mark inside
  the 62% safe zone. iOS/Android apply their own masks.
- `favicon.svg` — 64x64, adaptive `<style>` with
  `@media (prefers-color-scheme: dark)`.
- `master.svg` where a starter kit needs one.
## Anti-clip-art rules (mandatory, enforced by verify-logo gate 1)
- Every mark fuses two domain concepts into ONE unified,
  interlocking silhouette with 2–4 facets. Study
  `references/gold-standard-marks/` before drawing.
- Banned: `>= 3` identical repeated shapes; a plain
  single-stroke / single-hole rounded rectangle or circle
  with no cut, notch, overlap, or secondary facet; a stroked
  loop attached to a rounded square; white shapes faking
  holes (true booleans or interlocking facets only).
- App icons: NO pre-baked rounded corners, NO `<filter>`,
  NO `<feDropShadow>`, NO `<feGaussianBlur>` inside marks
  or app icons — crisp tonal facets or subtle linear
  gradients instead.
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
- Also write `icon-master.svg` (full-bleed `1024x1024`,
  opaque, NO `rx`, NO `<filter>`, NO drop shadow — the
  store masks it) and `og-card.svg` (1200x630). Paint
  attributes use hex, never `oklch()`: resvg cannot parse it.
- Negative-space counters use `fill-rule="evenodd"` or a
  `<mask>` cutout, never a background-colour paint-over.
  Evenodd subtraction must not protrude past the outer form:
  the crescent is drawn as ONE closed path (outer arc +
  inner arc), because an inner circle that sticks out past
  the outer circle renders a solid tab.
- Multi-scale simplification: 512px allows fine facets,
  64px removes hairlines under 2px, 16px is the bold
  primary silhouette only.

## Lockup (mandatory by default)
- Lockups are built by `scripts/export-icon-bundle.mjs`,
  which shells out to `scripts/outline-text.mjs` for real
  font-derived wordmark outlines (horizontal + stacked,
  light + dark). Never raw `<text>` in a lockup, never
  hand-drawn letter paths. `scripts/wordmark.py` is
  deprecated and must not be used for new lockups.

## Wordmark (real font outlines)
- Font: `Plus Jakarta Sans` 600 (bundled) or
  `Space Grotesk` 700, tracking `-0.025em`, cap
  `29.67px` on the 64px horizontal lockup (`1.618:1`),
  `24px` stacked (`2.0:1`). `outline-text.mjs` fails
  loudly if no font outliner is available — it never
  falls back to hand-drawn paths.
