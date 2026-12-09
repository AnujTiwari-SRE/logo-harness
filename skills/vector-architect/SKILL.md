---
name: vector-architect
description: Select blueprints from ROUTER.md and define exact viewBox, safe-zone coordinates, primitive shapes, and optical offsets before writing SVG XML.
---

# vector-architect

## Drawing-with-Thought pipeline — Stage 2: Grid & Optical Blueprint
This skill is Stage 2 of the 5-stage pipeline (see
`skills/README.md`). Read `references/vector-geometry-and-optical-rules.md`
before fixing any coordinate.

## When to use
Second, after brand-brief, before any SVG is written.
## Inputs
The brief (<= 15 lines), `core/blueprints/ROUTER.md`,
`core/GRID-SYSTEM.md`, and the chosen palette file.
## Grid & optical rules (mandatory)
- Integer grid only: master `viewBox="0 0 100 100"` or
  `0 0 512 512`, coordinates on `4u` / `8u` / `16u`
  multiples, golden-ratio proportions `1 : 1.618`.
- Circles / ovals overshoot flat edges by `1.5%–2%`;
  pointed / triangular marks shift `3%–5%` toward the apex.
- Minimum negative-space gap between shapes is `>= 1.25x`
  the primary stroke width, so edges never merge at 16px.
## Output (a <= 20-line blueprint)
1. Blueprints loaded: `00` plus each matched blueprint.
2. viewBox per file: 512 master, 64 favicon, 24 UI icon,
   240x64 lockup, 108 Android layers where needed.
3. Safe zone per canvas: 320x320 at x=96 y=96 on 512;
   66x66 circle on Android 108; 52x52 on 64; 20x20 on 24.
4. Primitives: the exact `<path>` / `<rect>` / `<circle>`
   shapes, with coordinates, before XML is written.
5. Optical offsets: centroid shift, triangle shift
   (+4% to +6% on X), round-form shift (+1% up).
6. Colour assignment: primary / accent / neutral per shape.
## Rules
- Read ROUTER.md first. Default-unless-overridden: a logo,
  icon, favicon, or brand-kit request always routes to `00`
  plus the matched blueprint(s).
- No SVG XML in this step. If you are writing `<svg>`, you
  have skipped ahead. Fix the geometry on paper first.
- Every shape must fit its safe zone on paper. A shape
  outside the safe zone is redrawn here, not later.
- The plan covers all 3 concepts: each must fill the safe
  zone, pass mono, and read at 16px. The picked concept
  alone goes to craft; the other two stay as concepts.
- Pick ONE construction pattern per concept from
  `core/CONSTRUCTIONS.md`; the 3 concepts use 3 different
  patterns. Design the 16px silhouette first — the filled
  mass must read at 16px without colour — then add detail
  for larger sizes.

## v2 update
- Fix the G2 squircle path for app-icon backings (never `rx`),
  the 320x320 safe zone, and rim-light layering for
  `icon-master.svg`. Mono and symbolic stay 100% flat.
- Wordmarks are custom geometric `<path>` letterforms only:
  terminal bars take the full stem, crossbars ~88% of
  vertical stems, round bowls overshoot ~2%, kerning fixed
  per pair. Never raw `<text>`.
- Illustrations: fix the canvas (640x420 hero, 240x180 bento,
  160x120 empty-state, 640x400 isometric) and the `var(--*)`
  token wiring before any SVG XML.

## Lockup (mandatory by default)
- The architecture plan must specify the exact
  `wordmarkAdvanceWidth` and the computed `viewBox="0 0 <W> 64"`
  for the horizontal lockup before any SVG XML is written.
  `W = 94 + wordmarkAdvanceWidth`, rounded to the nearest
  integer. Get the numbers from `scripts/wordmark.py`.

## Wordmark (research-grounded)
- The plan must name the overshoot values (~2% round,
  ~3% pointed), the kerning pairs from `scripts/wordmark.py`
  (`KERN`), the terminal-bar-full-stem / 88% crossbar
  ratio, and whether the lockup needs the `--small` master
  (shown under ~120px).
