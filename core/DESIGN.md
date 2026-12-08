# Brand & Vector Craft Constitution — brand-icon-harness

## 1. Purpose
This file is the constitution. When a blueprint, a palette, or a
user request conflicts with it, this file wins. A logo that breaks
it is not a logo yet, however pretty it looks at 512px.

## 2. Pure Vector Law
Every logo and icon is built strictly from pure vector geometry:
`<path>`, `<rect>`, `<circle>`, `<ellipse>`, `<polygon>`, `<line>`,
`<defs>`, `<linearGradient>` (two stops only, see section 5),
`<clipPath>`, and `<mask>`.
Hard bans, enforced by `scripts/lint-svg.sh`:
- `<image>` in any form, `data:image/`, any base64 payload.
- `<foreignObject>`, `<script>`, `<iframe>`, external `href` URLs.
- Embedded fonts, embedded raster, linked raster, CSS `@import`.
- A `<text>` element is allowed only in a wordmark lockup, with a
  named system font stack, never as the mark itself. The emblem
  must read without the wordmark.

## 3. File Size & Node Discipline
- Wordmark lockup: under 15 KB (15,360 bytes), target under 8 KB.
- Standalone app icon: under 6 KB, target under 4 KB.
- 24x24 UI icon: under 2 KB, target under 1 KB.
- Favicon: under 4 KB, target under 2 KB.
- Round every path coordinate to 2 decimal places (0.01 precision).
- No redundant wrapper `<g>` groups, no empty groups, no
  `transform` that only undoes another `transform`.
- Prefer one `<path>` per continuous shape. Merge shapes that
  share a fill and touch. Delete invisible, zero-area, and
  off-canvas nodes before export.
- `id` attributes only inside `<defs>` where referenced, and
  prefixed by the file stem, for example `id="brand-mark"`.

## 4. Colour Restraint — Maximum 3 Colours
Every mark uses at most 1 primary brand colour + 1 supporting
accent + 1 neutral / backing surface. That is the whole palette
for the mark; the wordmark may add the neutral text colour only.
- Never a rainbow multi-stop gradient. A gradient, when a
  blueprint explicitly allows it, is linear, two stops, one
  angle (135deg), and it must survive as two flat colours.
- Never a glowing drop-shadow filter, blur, or outer glow.
  Depth comes from a flat rim highlight and a flat value step,
  never from `filter: blur()` or `feGaussianBlur`.
- Every palette in `core/palettes/` is calibrated in OKLCH.
  Use the token, not a guessed hex: `oklch(0.55 0.18 260)` for
  Cobalt Systems primary, for example. Hex equivalents in the
  JSON files exist only for tools that cannot read OKLCH.

## 5. Mandatory 3-Variant Delivery
Every logo / brand mark ships as three synchronised SVG files,
same geometry, same viewBox, same safe zone:
1. `logo-light.svg` — calibrated for light surfaces `#FAFAFA`
   and `#FFFFFF`. Dark mark on light ground, AA contrast.
2. `logo-dark.svg` — calibrated for dark surfaces `#0F1115`
   and `#181B20`. Light mark on dark ground, AA contrast.
3. `logo-mono.svg` — single-colour silhouette using only
   `fill="currentColor"` / `stroke="currentColor"`. No hex, no
   `rgb()`, no OKLCH literal inside the file. This is the
   figure-ground test: if the mark does not read in one colour,
   the geometry is wrong, and colour is hiding it.
Geometry changes between variants are forbidden except for the
explicit light/dark value swaps a blueprint names. A variant
that re-draws the mark is a different logo.

## 6. Anti-Slop Iconography Ban
Ban generic AI clichés outright: glowing purple-cyan brains,
circuit-board tree bulbs, generic swooshes around globes,
handshakes, puzzle pieces, sparkles as a concept, and gradients
used as a personality. Favour clean geometric primitives,
negative-space cuts, architectural symmetry, tangent circles,
and a silhouette that is recognisable at 16px with no colour.
If the mark needs a label to explain what it is, redraw it.

## 7. Grids, Safe Zones & Optical Rules (summary)
Full math lives in `core/GRID-SYSTEM.md`. The short form:
- 24x24 UI icon: 2px outer trim, 20x20 live area, stroke 1.75.
- 64x64 favicon: 6px margin, 52x52 live area, detail gap >= 3px.
- 512x512 app icon: squircle `x=32 y=32 w=448 h=448 rx=100`,
  or full-bleed `512x512 rx=114`; glyph safe zone 320x320 at
  `x=96 y=96`; minimum stroke 28px on the 512 canvas.
- 240x64 lockup: 48x48 emblem at `x=8 y=8`, 14px optical gap,
  wordmark starts at `x=70`.
- Optical centring by mass centroid, not bounding box alone.

## 8. Accessibility
- `role="img"` on the root `<svg>`, a `<title>` as the first
  child, `aria-label` when the file stands alone.
- Decorative UI icons: `aria-hidden="true"`, no title needed.
- Light and dark variants must each reach WCAG AA (4.5:1 for
  text, 3:1 for the large mark) against their intended surface.
- The mono variant must pass the silhouette test: render it
  in black on white and white on black; both must read.

## 9. Verification Is Part of the Craft
No mark is finished until `lint-svg` passes and
`node verification/verify-brand.mjs` renders it at 16, 32, 64,
and 256px on `#FAFAFA` and `#111318` without clipping or a
centroid skew above 12%. See `verification/visual-checklist.md`.
