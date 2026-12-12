---
name: vector-architect
description: Stage 4 architecture — serve the locked concept sentence and feeling profile; select blueprints from ROUTER.md and define exact viewBox, safe-zone coordinates, primitive shapes, construction discipline, and optical offsets before writing SVG XML.
---

# vector-architect

## Pipeline — Stage 4 (architecture half): concept first, then geometry
This skill is the architecture half of Stage 4 of the pipeline
(Stage 0 hydrate, 1 brief, 2 concepts, 3 diverge/eliminate,
4 architect+craft, 5 export, 6 verify, 7 present; see
`skills/README.md`). It runs only after `brand-brief.json`
validates (`scripts/validate-brief.mjs`, schema
`references/brand-brief.schema.json`) and Stage 3 elimination
(`concepts.json`, `scripts/concept-ledger.mjs`) has locked one
concept. Read `references/feeling-meaning-identity.md`,
`references/construction-and-optical-craft.md`,
`references/grid-and-typography-rules.md`, and
`references/vector-geometry-and-optical-rules.md` before
fixing any coordinate. Study the four marks in
`references/gold-standard-marks/` first — they are the
shape vocabulary this harness enforces.

**Concept-first law.** Architecture serves the locked concept
sentence and the brief's feeling profile (feeling words,
archetype, anti-traits) — not geometry for its own sake. The
logo should convey the feeling, the meaning and the brand
identity as appropriate feeling plus one clear idea (Haviv:
appropriate / distinctive / simple; Rand: a logo identifies,
it does not sell). Every architectural choice — curvature vs
angularity, weight, openness, symmetry, density — is justified
against the feeling profile, or it is decoration and is cut.
No locked concept sentence = no architecture; send the work
back to Stage 2/3.

## When to use
Stage 4, after the brief validates and one concept is locked,
before any SVG is written. Blueprint routing (ROUTER.md) still
happens here — but routing to construction blueprints never
precedes a validated brief and a locked concept sentence.
## Inputs
`brand-brief.json` (feeling words, archetype, anti-traits,
exclusions), `concepts.json` (locked concept sentence, noun
pair / metaphor, elimination record), `core/blueprints/ROUTER.md`,
`core/GRID-SYSTEM.md`, and the chosen palette file.

## What Stage 3 hands over (do not re-diverge here)
Divergence and elimination already happened upstream: noun
list + mind-map + concept sentences (Stage 2), then Peters
elimination — 50–100 rough candidates across genuinely
different metaphor families → 15 black-and-white (no colour,
no type) → 3 developed systems → 1 locked concept
(`scripts/concept-ledger.mjs` gates the ledger). The architect
receives the ONE locked concept plus the two runner-up systems
for reference. Never present 12 near-identical stock-icon
variants, and never re-open divergence at Stage 4 to escape a
hard construction problem — if the locked concept cannot be
built cleanly, say so and return it to Stage 3 with evidence.
The 3 finalist systems are structurally distinct, never 3
variations of one clip-art shape; typical construction
families include architectural/monogram cut (single-path or
2-facet letterform carved with negative-space channels),
interlocking faceted ribbon/fold (chamfered planes, uniform
`4u–6u` diagonal slit), and eccentric orbital/aperture
(tapered crescent or brackets framing a focal core) — chosen
because the metaphor demands them, not as a fixed menu.

## Metaphor-family construction notes
- One metaphor, one idea. Architecture states which noun pair /
  metaphor the geometry encodes and which feeling words each
  form choice carries (curvature → warmth, angularity →
  competence, weight → boldness, openness/whitespace → calm,
  symmetry → stability, asymmetry/motion → dynamism).
- Appropriateness over literalness: a mark that pictures the
  product literally but feels wrong for the personality fails.
  Abstract the metaphor until it is a signature, not an
  illustration.
- Negative-space concepts: plan the second reading's geometry
  now (letter-pair / shape-pair gap, discoverability target:
  noticed on second look, impossible to unsee) — see
  `references/construction-and-optical-craft.md` §4.
- Category clichés (leaf, swoosh, mountain, coffee cup) are
  architectural defects unless the concept sentence earns them;
  distinctiveness is screened at Stage 6
  (`scripts/screen-distinctiveness.mjs`, `references/logo-corpus/`).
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

## Stage 4 — Construction discipline, then grid refinement
- **Construction discipline** (full rules:
  `references/construction-and-optical-craft.md` §1): few
  repeated radii (2–3) and stroke/facet widths (1–2), shared
  axes/centres, tangent joins or deliberate stated angles,
  boolean-unioned single paths, anchors on intersections /
  extrema / curvature changes only.
- **Grid fitted AFTER the concept.** Sketch the locked concept
  by eye first, then regularise onto the house grid: thicknesses,
  gaps, and corner radii locked to base-unit steps (`4u` / `6u` /
  `8u` / `12u` / `16u` on the 100 grid). Marks span `19..81` so
  rendered ink fits Android `21..86`. The grid checks the
  drawing; it does not generate it, and a grid fitted afterwards
  is never presented as proof of intent.
- **Actual-ratios reporting; golden-ratio theatre forbidden.**
  The plan reports measured radii, widths, overlaps, and
  proportions as built. Never claim φ governs the mark or fit
  Fibonacci circles over it (Apple/Twitter/Mastercard evidence:
  `references/construction-and-optical-craft.md` §1). House
  proportions using 1.618 (lockup below) are reported as the
  measured house ratio, nothing more.
- Optical taper: eccentric inner cutouts (offset `0.25–0.35x`
  the outer radius) and optical overshoot `1.5%–2%` on
  circular/pointed extremes. Minimum gap `>= 1.25x` the
  primary stroke width.
- 2–4 facets, 1–5 paths max, crisp `45°` miters or
  concentric radii. Design the 16px silhouette first — the
  filled mass must read at 16px without colour.
## Output (a <= 20-line blueprint)
1. Blueprints loaded: `00` plus each matched blueprint.
2. Locked concept sentence, feeling words, archetype, and how
   each form choice carries them; runner-up systems noted.
3. viewBox per file: 512 master, 64 favicon, 24 UI icon,
   240x64 lockup, 108 Android layers where needed.
4. Safe zone per canvas: 320x320 at x=96 y=96 on 512;
   66x66 circle on Android 108; 52x52 on 64; 20x20 on 24.
5. Primitives: the exact `<path>` / `<rect>` / `<circle>`
   shapes, with coordinates, before XML is written.
6. Optical offsets: centroid shift, triangle shift
   (+4% to +6% on X; incircle centring ~5–8%), round-form
   shift (+1% up), overshoot 1–3% (pointed ~5%).
7. Colour assignment: primary / accent / neutral per shape
   (hex paints in SVG; OKLCH lives in palette files only).
8. Construction record: distinct radii/widths used, shared
   axes, actual measured ratios — no golden-ratio claims.
## Rules
- Read ROUTER.md first. Default-unless-overridden: a logo,
  icon, favicon, or brand-kit request always routes to `00`
  plus the matched blueprint(s).
- No SVG XML in this step. If you are writing `<svg>`, you
  have skipped ahead. Fix the geometry on paper first.
- Every shape must fit its safe zone on paper. A shape
  outside the safe zone is redrawn here, not later.
- Pick ONE construction pattern for the locked concept from
  `core/CONSTRUCTIONS.md`, because the metaphor demands it.
  (Pattern 3 "stacked echoes" is retired: repeating one form
  3x is clip-art, banned by gate 1.)
- No architecture before the brief validates
  (`scripts/validate-brief.mjs`) and the concept sentence is
  locked in `concepts.json`. Geometry-first work is sent back.

## Lockup (mandatory by default)
- The architecture plan must specify the lockup ratios
  before any SVG XML is written: horizontal
  `mark height : cap-height = 1.618 : 1` as the measured house
  proportion (48px emblem,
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

## Wordmark customisation (plan it here, craft it in svg-crafter)
- The plan names which 1–3 letters will be modified (terminal
  cut, joined pair, negative-space interaction), why that
  modification carries the concept/feeling, and the font licence
  check result. An unmodified typed wordmark is copyable and
  is not a finished plan. Modifications are applied to real
  font outlines at craft time and recorded in
  `authorship-trail.json` (`scripts/authorship-trail.mjs`).
  See `references/construction-and-optical-craft.md` §3–§4.

## Generation path & lockup division
Architect the path the brief locked: wordmark-first default,
combination second, lettermark/emblem only under their conditions,
symbol-only gated on >=80% recognition (else future state). Lockup
division of labour: symbol = feeling/colour/action, wordmark =
identification; colour in one place or unified, never competing;
symbol-alone only where context supplies the name. Case/tracking/
weight/construction are feeling controls — architect contrasting
options across those axes. See `references/wordmark-system.md`.
