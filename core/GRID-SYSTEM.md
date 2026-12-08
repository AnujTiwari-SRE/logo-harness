# Grid System — Exact ViewBox, Squircle, Safe-Zone & Optical Math

## 1. Canonical viewBoxes (use exactly these)
| Canvas | viewBox | Live area | Notes |
| --- | --- | --- | --- |
| UI icon | `0 0 24 24` | 20x20 (`x=2 y=2 w=20 h=20`) | stroke-width 1.75 |
| Favicon / compact emblem | `0 0 64 64` | 52x52 (`x=6 y=6 w=52 h=52`) | detail gap >= 3px |
| Master app icon | `0 0 512 512` | glyph safe zone 320x320 | see section 2 |
| Horizontal lockup | `0 0 <W> 64` | emblem 48x48 + wordmark, dynamic W | see section 4 |
| Android adaptive | `0 0 108 108` | circular safe zone 66x66 | see section 3 |
| Social avatar | `0 0 400 400` | circle-crop safe zone 320x320 | centre 200,200 |
| OpenGraph card | `0 0 1200 630` | lockup safe zone 1080x510 | 60px margin all round |

## 2. Master app icon — 512x512 squircle math
- Backing squircle: `<rect x="32" y="32" width="448" height="448" rx="100" />`.
  That is 87.5% of the canvas on each side, corner radius 100px,
  which is 22.3% of the 448px backing edge — the squircle ratio
  that reads as an app icon, not a rounded square.
- Full-bleed export before OS masking: `x=0 y=0 w=512 h=512 rx=114`.
  114 / 512 = 22.3%, the same ratio at full bleed.
- Inner glyph safe zone: 320x320 centred, `x=96 y=96` to
  `x=416 y=416`. 320 / 512 = 62.5% of the canvas; the glyph
  occupies 68%–72% of the safe zone at most, so the visible
  glyph is 218–230px wide on the 512 canvas.
- Minimum stroke on the 512 canvas: 28px (5.5% of canvas).
  A stroke thinner than 28px at 512 becomes under 2px at 32px
  and vanishes. Scale strokes, do not keep absolute values.
- Rim highlight: a flat 8px–12px top-lit band at 12% white,
  clipped to the squircle by the same `<clipPath>`. No blur.
- Depth shadow: a flat offset shape at 12% black, offset
  `y=+10px`, clipped to the squircle. No filter, no blur.

## 3. Android adaptive icon — 108x108 layers
- Foreground and background are separate 108x108 SVG layers.
- Circular safe zone: 66x66 centred at `54,54`, i.e. the circle
  of diameter 66px (`r=33`) that every launcher shape guarantees.
- Foreground glyph must fit inside that 66px circle; nothing
  essential may sit in the 21px ring between r=33 and r=54.
- Background is a flat colour or a two-stop linear gradient
  at 135deg. It fills the whole 108x108 layer, edge to edge.
- Parallax: launcher motion shifts layers by up to 4px; keep
  the glyph 4px inside the safe circle on every side.

## 4. Horizontal lockup — fixed 64px height, dynamic width
- Reference height is fixed: `viewBox="0 0 <W> 64"`.
- Outer padding: `padX = 16` on both sides.
- Left emblem slot: 48x48 at `x=16 y=8` (8px top/bottom
  breathing room inside the 64px height).
- Optical emblem-to-wordmark gap: `gap = 14`, so the wordmark
  always starts at `x=78` (`16 + 48 + 14`).
- Wordmark typography: ~26px cap height (cap top `y=19`,
  baseline `y=45`), ~20px x-height for lowercase names
  (lowercase top `y=25`), `font-weight: 700` (Bold) geometric
  sans proportions, tight display tracking `-0.025em`,
  optical vertical centring on the emblem centreline `y=32`.
- Every letterform, hyphen, and punctuation mark is pure
  `<path>` vector geometry, stroke-width `~3.4px` on the 64px
  height, coordinates rounded to 2 decimal places (0.01).
  Clean circular dots on `i`/`j`, balanced `-` hyphen at the
  x-height midline (`y=16` in glyph space), rounded or crisp
  geometric terminals matching the emblem's corner radius.
  Never raw `<text>` in a lockup.
- Exact viewBox width formula: `W = 16 + 48 + 14 +
  wordmarkAdvanceWidth + 16` (`94 + wordmarkAdvanceWidth`),
  rounded to the nearest integer, so the right margin equals
  the left margin (`16px`) with zero clipping or excess
  trailing whitespace. In practice the generator
  (`scripts/wordmark.py`) computes `W` from the rightmost
  wordmark path coordinate plus half the stroke width plus
  16px, which is the same formula with the advance measured
  from real geometry instead of a font metric.
- Total SVG file size: `< 15 KB`. A lockup wider than the
  formula allows is a clipping bug, not a design choice.

## 5. Optical vs mathematical centring
- Centre by mass centroid, not by bounding box. Compute the
  centroid of the filled area; shift the group so the centroid
  sits at the canvas centre.
- Right-pointing play triangles: shift +4% to +6% right on X
  (for 512, +20 to +31px) because the eye reads the point.
- Upward triangles / chevrons: shift +2% up on Y.
- Round shapes: shift +1% up, because a circle reads low.
- Asymmetric letterforms (for example `J`, `L`, `r`): shift by
  visual mass, typically 2%–4% toward the heavier side.
- Verify every shift at 32px and at 256px; a shift that helps
  at 256px and hurts at 32px is removed.

## 6. Stroke & detail rules by scale
- 24x24: stroke-width 1.75, linecap round, linejoin round,
  corner radius 1.75px minimum, gap between parallel strokes
  >= 2px, no detail under 2px.
- 64x64: minimum detail gap 3px, minimum stroke 3px,
  minimum enclosed counter 4x4px.
- 512x512: minimum stroke 28px, minimum gap 14px between
  separate shapes, minimum counter 32x32px.
- Scaling rule: stroke-width scales with the canvas. A 1.75px
  stroke at 24 becomes 37.3px at 512 (1.75 x 512/24). Do not
  copy a 24px stroke value onto a 512 canvas.

## 7. Safe-zone checklist (every export)
- [ ] Glyph inside the safe zone at every size, verified by
  `getBBox()` in `verification/verify-brand.mjs`.
- [ ] Centroid skew <= 12% of canvas width on either axis.
- [ ] No shape within 6px of the 64 canvas edge, 32px of the
  512 canvas edge, 2px of the 24 canvas edge.
- [ ] Squircle corners never clip a glyph corner: glyph
  corners stay 24px inside the squircle corner arc.

## 8. G2 Continuous-Curvature Squircle (v2, replaces `rx` arcs)
- An `rx` rounded rectangle uses circular arcs, which meet the
  straight edge with a visible curvature jump. A G2 squircle
  uses cubic-Bezier superellipse segments, so curvature changes
  continuously and the icon renders with authentic smooth
  continuous curvature at ~22.3% optical corner radius.
- Full-bleed G2 squircle path template, `viewBox="0 0 512 512"`:
  `M 114 0 L 398 0 C 462 0 512 50 512 114 L 512 398 C 512 462 462 512
  398 512 L 114 512 C 50 512 0 462 0 398 L 0 114 C 0 50 50 0 114 0 Z`
  Control points sit 64px in from each corner on the straight
  edge and 50px out on the curve, which is the superellipse
  approximation that reads as a squircle, not a rounded square.
- Inset backing squircle, `x=32 y=32 w=448 h=448`, same ratio:
  `M 132 32 L 380 32 C 436 32 480 76 480 132 L 480 380 C 480 436
  436 480 380 480 L 132 480 C 76 480 32 436 32 380 L 32 132
  C 32 76 76 32 132 32 Z`
- Use the G2 path for every OS app icon backing. `rx` is kept
  only for small UI elements (cards, chips) inside illustrations,
  never for the icon backing itself.
- Clip the rim highlight and the glyph to the G2 squircle with
  one `<clipPath>` that references the same path data.

## 9. Detail budgets per scale (v2)
| Scale | Allowed detail | Removed at this scale |
| --- | --- | --- |
| 512px | rim bevel, secondary accent, 28px min stroke | nothing |
| 256px | full detail, rim highlight visible | hairlines under 4px |
| 64px | one value step, open counters | hairlines under 2px, secondary accents under 3px |
| 32px | silhouette + one cut | counters under 4px |
| 16px | bold primary silhouette only, >= 2px stroke equivalent | all counters under 4px, all accents, all text |
