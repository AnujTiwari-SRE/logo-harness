# Vector Geometry & Optical Rules — reference

The construction manual for `logo-harness`. Read it before
`skills/vector-architect` plans a mark and before
`skills/svg-crafter` writes SVG. It states the numbers;
`core/CONSTRUCTIONS.md` states the six construction
patterns that use them. Where the two disagree, this file
wins on numbers and `CONSTRUCTIONS.md` wins on shape.

## 0. Ground rules (all marks)

- **Grid:** master `viewBox="0 0 512 512"` (harness
  canonical) or `viewBox="0 0 100 100"` (compact marks).
  Integer grid only: coordinates are multiples of `4u`,
  `8u`, or `16u` (`u` = 1 unit on a 100 grid, 5.12 units
  on a 512 grid). Golden-ratio proportions `1 : 1.618`
  for the mark's width-to-height steps and its internal
  divisions.
- **Safe zone:** `320x320` at `x=96 y=96` on 512;
  `62.5x62.5` at `18.75, 18.75` on 100. No essential shape
  crosses it. Lockup emblems scale the safe zone (not the
  whole canvas) into their box.
- **Optical compensations (mandatory):**
  - Circles / ovals overshoot flat edges by `1.5%–2%` of
    cap height (round overshoot ~2%, measured against
    Google / Stripe / Airbnb — see `core/WORDMARK-SYSTEM.md` §9).
  - Pointed / triangular marks shift `3%–5%` toward their
    apex (right-pointing forms `+4%` to `+6%` on X).
  - Minimum negative-space gap between shapes is `>= 1.25x`
    the primary stroke width, so edges never merge at 16px.
  - Round forms shift `+1%` up; asymmetric forms shift by mass.
- **True cutouts only:** never place a white (`#fff` /
  `white`) or background-coloured shape on top of a coloured
  shape to fake negative space. Use real boolean path
  operations (`scripts/boolean-compile.mjs`), a true SVG
  `<mask>`, `<clipPath>`, or `fill-rule="evenodd"`. A mark
  must stay genuinely transparent on dark, light, and
  textured surfaces. `verification/verify-logo.mjs` gate 2
  rejects fake white cutouts.
- **Strokes to outlines, text to paths:** convert all
  strokes to outlines (`stroke-to-path`) and every `<text>`
  element to vector paths in final production exports,
  then optimise with SVGO where available.
- **Paint:** SVG paint attributes use hex, never `oklch()`:
  resvg and most rasterisers cannot parse it. OKLCH lives
  in `core/palettes/*.json` only.

## 1. Six geometric mark archetypes & construction formulas

### 1.1 Geometric monogram
Letterforms built from primitives — never a typed letter.
Pick 1–2 initials; draw each from stems and diagonals on
the grid. Stem width `14u` on a 100 grid (`72` on 512);
diagonal cuts at exactly `45°`; inner gaps `>= 1.25x`
stem width; corner radius `0` (sharp) or `2u` (soft).
The two letters share one stem where possible (one
continuous path, fewer nodes). A simple typed lettermark
is still banned: if the mark is just a letter in a font,
route to `02` (abstract symbol) + `03` (wordmark) instead.

### 1.2 Negative-space cutout
One solid form; the idea is the counter. Solid fills the
safe zone; one counter cut (`fill-rule="evenodd"`,
`<mask>`, or a boolean difference) whose shape is the
story. Cut `>= 20%` of the form's area, or it reads as a
nick; cut edges stay `>= 28` (512) away from the form's
outer edge; one cut only — two cuts read as a face.
Stroke-to-gap: the counter's narrowest passage is
`>= 1.25x` the primary stroke. Ink density at 16px must
stay `16%–72%` (see §3 and `verify-logo.mjs` gate 3).

### 1.3 Modular grid
The mark is modules on a grid: `4u` / `8u` / `16u` cells
on the 100 grid (`20` / `41` / `82` on 512). Modules are
squares, quarter-circles, or half-circles; every module
edge sits on a grid line; corner-radius harmony: radii
are `0`, `0.5x` the module, or `1x` the module — never a
mixed radius on one mark. At most 3 module values
(1 primary + 1 accent + 1 neutral). The 16px silhouette
is the module mass, not the module joints.

### 1.4 Single-weight line mark
One stroke weight throughout: `8u` on a 100 grid (`41`
on 512, harness minimum `28` on 512 for marks). Round
linecaps and linejoins; no weight changes, no fills.
Minimum gap between strokes `>= 1.25x` the weight.
Convert the stroke to an outline in production
(`stroke-to-path`), so the weight survives every renderer.

### 1.5 Isometric prism
A 3D prism on `30°` isometric axes. Front face primary,
top face `+12%` lightness, side face `-12%` lightness
(three value steps, one hue). Edges on the `30°` / `90°`
axes only; face angles exactly `30°`, `90°`, `150°`.
The prism's footprint fits the safe zone; the top face
never exceeds `40%` of the total height. At 16px the
prism reads as one solid silhouette — the faces merge.

### 1.6 Emblem badge
A container (circle, shield, squircle) plus one inner
glyph. Container stroke `>= 8u` (100 grid); glyph is
`55%–65%` of the container's inner width, centred by
mass; glyph never touches the container (gap `>= 8u`).
Container and glyph share one hue family; the glyph may
take the accent. Badges are the only archetype allowed a
container stroke plus a filled glyph — max 3 forms.

## 2. Wordmark lockup & typography pairing rules

- **Golden-ratio lockup scaling:** horizontal lockups
  `mark height : wordmark cap-height = 1.618 : 1`;
  stacked lockups `2.0 : 1`. (`scripts/export-icon-bundle.mjs`
  builds bundle lockups at these ratios. Brand-kit lockups
  keep the measured geometry in `core/WORDMARK-SYSTEM.md`:
  48px emblem, 26px cap, tracking `-0.025em`.)
- **Optical kerning:** tight display type `-0.02em` to
  `-0.04em` tracking; kern pairs by hand (`AV`, `To`,
  `Wa`, `Yo` — see `scripts/wordmark.py` `KERN`); round
  letters take tighter side bearings than flat ones.
- **Baseline alignment:** wordmark baseline sits on the
  mark's optical centre line, not its geometric centre;
  round letters overshoot the baseline by ~2%.
- **Clear space:** exclusion zone `0.5x` mark height on
  all sides of the mark and the lockup; nothing enters it.

## 3. 2026 multi-platform export specifications

### 3.1 Web favicon (`favicon.svg`)
Square integer viewBox (`0 0 64 64`); embedded `<style>`
supporting `@media (prefers-color-scheme: dark)` (light
fill by default, dark fill inside the media query); max
8 path elements for a sub-2KB payload; plus `16x16` and
`32x32` PNG exports rendered from the light variant
(resvg cannot resolve CSS `var()` in fills, so PNGs are
rendered from a concrete-fill copy).

### 3.2 Android adaptive icon (`108x108dp`)
`108x108` canvas with separate `foreground.svg`,
`background.svg`, and `monochrome.svg`. All critical
logo geometry sits strictly inside the centred `66x66dp`
safe zone — `21dp` inset from each edge (`66 / 108` =
`61.1%`). Foreground is the mark scaled so its safe zone
maps onto the `66x66` box; background is a full-bleed
brand fill; monochrome is the mark in `currentColor` in
the same placement. `verify-logo.mjs` gate 4 measures the
rendered foreground bbox and fails it outside the zone.

### 3.3 iOS App Store master (`ios-appstore-1024.png`)
Exactly `1024x1024px`, full-bleed opaque RGB PNG: alpha
channel `255` on every pixel (`0` transparent pixels),
`0` pre-baked corner radius (the store masks it).
Rendered with an opaque brand background behind the
mark. `verify-logo.mjs` gate 5 checks size and alpha.
