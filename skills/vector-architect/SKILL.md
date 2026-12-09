---
name: vector-architect
description: Select blueprints from ROUTER.md and define exact viewBox, safe-zone coordinates, primitive shapes, and optical offsets before writing SVG XML.
---

# vector-architect

## Drawing-with-Thought pipeline — Stages 2–3: Divergence, then Grid Refinement
This skill is Stages 2 and 3 of the 5-stage pipeline (see
`skills/README.md`). Read
`references/grid-and-typography-rules.md` and
`references/vector-geometry-and-optical-rules.md` before
fixing any coordinate. Study the four marks in
`references/gold-standard-marks/` first — they are the
shape vocabulary this harness enforces.

## When to use
Second, after brand-brief, before any SVG is written.
## Inputs
The brief (<= 12 lines), `core/blueprints/ROUTER.md`,
`core/GRID-SYSTEM.md`, and the chosen palette file.

## Stage 2 — 3-Concept Divergence (Explorer Pass)
Before refining one mark, sketch 3 STRUCTURALLY DISTINCT
archetypes on a `100x100` integer grid — never 3 variations
of one clip-art shape:
- **Concept A (Architectural / Monogram Cut):** single-path
  or 2-facet letterform carved with negative-space channels
  (the elitesand monolith: a hexagonal ring with carved "E"
  channels).
- **Concept B (Interlocking Faceted Ribbon / Fold):** two
  chamfered geometric planes separated by a uniform `4u–6u`
  diagonal negative-space slit (the localcraft folded pin:
  an architectural "L" + a pin fold).
- **Concept C (Eccentric / Golden-Ratio Orbital Mark):**
  tapered crescent or modular aperture brackets framing a
  focal core at `1 : 1.618` (the ciago golden crescent, the
  simframe aperture core).
Score each on `verification/visual-checklist.md` (keep >= 6).
The user picks one; the other two stay as concepts.
## Hard anti-clip-art bans (all stages)
- Never repeat `>= 3` identical shapes (no 3 pins, 3 bars,
  3 dots, 4 squares in a row).
- Never draw a plain uniform-stroke rounded rectangle/circle
  with no directional cut, chamfer, or secondary facet
  (a blank "O" outline is not a mark).
- Never attach a stroked loop to the side of a square
  (coffee-mug silhouette).
- Never fake holes with white (`#fff`) shapes on top of
  coloured shapes — true boolean geometry or non-overlapping
  interlocking facets only, so negative space is 100%
  transparent.

## Stage 3 — Base-Unit Grid Refinement (Executor Pass)
- Lock every thickness, gap, and corner radius to integer
  or golden-ratio (`1.618`) multiples of one base unit `u`
  (`4u` / `6u` / `8u` / `12u` / `16u` on the 100 grid).
  Marks span `19..81` so rendered ink fits Android `21..86`.
- Optical taper: eccentric inner cutouts (offset `0.25–0.35x`
  the outer radius) and optical overshoot `1.5%–2%` on
  circular/pointed extremes. Minimum gap `>= 1.25x` the
  primary stroke width.
- 2–4 facets, 1–5 paths max, crisp `45°` miters or
  concentric radii. Design the 16px silhouette first — the
  filled mass must read at 16px without colour.
## Output (a <= 20-line blueprint)
1. Blueprints loaded: `00` plus each matched blueprint.
2. The 3 concepts (A/B/C) with their scores, and the pick.
3. viewBox per file: 512 master, 64 favicon, 24 UI icon,
   240x64 lockup, 108 Android layers where needed.
4. Safe zone per canvas: 320x320 at x=96 y=96 on 512;
   66x66 circle on Android 108; 52x52 on 64; 20x20 on 24.
5. Primitives: the exact `<path>` / `<rect>` / `<circle>`
   shapes, with coordinates, before XML is written.
6. Optical offsets: centroid shift, triangle shift
   (+4% to +6% on X), round-form shift (+1% up).
7. Colour assignment: primary / accent / neutral per shape.
## Rules
- Read ROUTER.md first. Default-unless-overridden: a logo,
  icon, favicon, or brand-kit request always routes to `00`
  plus the matched blueprint(s).
- No SVG XML in this step. If you are writing `<svg>`, you
  have skipped ahead. Fix the geometry on paper first.
- Every shape must fit its safe zone on paper. A shape
  outside the safe zone is redrawn here, not later.
- Pick ONE construction pattern per concept from
  `core/CONSTRUCTIONS.md`; the 3 concepts use 3 different
  patterns. (Pattern 3 "stacked echoes" is retired: repeating
  one form 3x is clip-art, banned by gate 1.)

## Lockup (mandatory by default)
- The architecture plan must specify the lockup ratios
  before any SVG XML is written: horizontal
  `mark height : cap-height = 1.618 : 1` (48px emblem,
  29.67px cap, gap `0.35 x 48`), stacked `2.0 : 1`
  (24px cap). Canvas width comes from the wordmark's
  INK width via `scripts/outline-text.mjs`, not its advance.

## Wordmark (real font outlines)
- Wordmarks are rendered from a real geometric font
  (`Plus Jakarta Sans` 600, `Space Grotesk` 700, `Outfit`,
  or `Inter`, tracking `-0.025em`) and outlined by
  `scripts/outline-text.mjs`. NEVER hand-write letter paths.
  The plan names the font and weight; the script does the
  lettering. `scripts/wordmark.py` is deprecated and must
  not be used for new lockups.
