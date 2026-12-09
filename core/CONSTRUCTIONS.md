# Construction library — how a mark is built

A mark is one pattern plus one story. The architect picks exactly
one pattern per concept from this file; the 3 concepts in a brand
task use 3 different patterns. Never two patterns in one mark.
If no pattern fits the story, the story is wrong — do not invent
a seventh pattern on the fly.

All numbers are on the 512 master, safe zone 320x320 at x=96 y=96
(see `core/GRID-SYSTEM.md`). Max 3 forms, max 3 colours per mark.
Every pattern must pass mono (currentColor only) and read at 16px.

## 16px first

Design the 16px silhouette before adding any detail. The filled
mass at 16px must read without colour; detail is added only for
32px and up. A mark whose 16px silhouette needs colour, a label,
or a stroke under 2px equivalent is redrawn, not patched.
Check it with `scripts/render-brand.sh` and look at the 16px PNG.

## 1. Echo (frame-in-frame)

One form repeated at a smaller scale, offset down-right, breaking
out of the first form's edge. Depth by overlap.
- Outer form fills the safe zone (for example a 208x320 phone).
- Inner form at 60-80% scale, offset so 20-40% of it sticks out
  past the outer form's right or bottom edge. Drawn first (behind).
- Max 2 forms. The breakout must cross exactly one edge.
- When to use: simulation, layering, "inside" stories.
- Failure: inner form fully inside reads as a hole; fully outside
  reads as two unrelated shapes; crossing two edges reads as a mess.

## 2. Container + action

A container (window, phone, card) plus one bold action glyph inside
it (play, caret, bolt, plus). The product's one verb, drawn.
- Container fills the safe-zone width (292-320 wide).
- Glyph 35-45% of the container's inner area, centred by mass;
  right-pointing glyphs shift +4% to +6% on X.
- Glyph never touches the container's inner edge (gap >= 12 on 512).
- When to use: the product does one verb (preview, run, play, send).
- Failure: glyph too small reads as decoration; glyph touching the
  edge fuses with the container; a thin container reads as a border,
  not a container.

## 3. Stacked echoes — RETIRED

The same form 3 times at decreasing size (1.0, 0.8, 0.6), staggered
tops, bottoms aligned, NO overlap (gaps >= 16 on 512).
- Total width 320; heights 256 / 272 / 288, bottoms at y=400.
- When to use: responsive, every-screen, scale stories.
- Failure: overlapping echoes fuse in mono; equal sizes read as a
  fence; 4 or more echoes read as a bar chart.
- RETIRED by the anti-clip-art upgrade: repeating one form 3x is
  clip-art stacking, banned by `verify-logo.mjs` gate 1 (no mark
  made of >= 3 identical shapes). Do not use this pattern for new
  marks. For an "every-screen / scale" story, use pattern 2
  (container + action) with one screen and one action facet, or
  pattern 5 (diagonal slice) with a single sliced form. The
  SimFrame round-1 concept C (three phones) and the LocalCraft
  round-1 concept C (three pins) are the rejected examples.

## 4. Negative-space carve

One solid form; the idea is the cut. The counter does the telling.
- Solid fills the safe zone; one counter cut (`fill-rule="evenodd"`
  or `<mask>`) whose shape is the story (a play triangle inside a
  phone, a bolt inside a circle).
- Cut >= 20% of the form's area, or it reads as a nick.
- Cut edges stay >= 28 away from the form's outer edge.
- When to use: the idea is a single strong image.
- Failure: cut too small is invisible at 16px; a cut touching the
  outer edge splits the form; two cuts read as a face.

## 5. Diagonal slice

One form cut by a 45-degree diagonal into two value steps
(primary / accent). The slice itself is the distinctive move.
- Slice is a straight diagonal across the form; the two halves
  meet exactly on the diagonal; the smaller half is 25-40% of
  the area; slice angle exactly 45 degrees (or 135).
- When to use: speed, split, before/after stories.
- Failure: a shallow slice reads as a shadow; equal halves read
  as two shapes; a slice off the grid looks accidental.

## 6. Tangent circles

Two circles overlapping at a tangent point, one diagonal cut at
45 degrees, one negative-space triangle. The original pattern.
- Circles r=160 and r=112 (or 112 and 80) on the construction
  grid; tangent point on a 45-degree diagonal; triangle cut
  at most 15% of the area.
- When to use: abstract tech marks with no object story.
- Failure: circles too equal read as a Venn diagram; a tangent
  point off the diagonal looks accidental; a triangle cut too
  big reads as a play button.
