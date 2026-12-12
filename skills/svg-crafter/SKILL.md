---
name: svg-crafter
description: Stage 4 craft — write hand-crafted, coordinate-rounded, accessible SVG files (logo-light/dark/mono, icon, favicon) with the mandatory optical correction pass, custom letterform modification, and negative-space mode.
---

# svg-crafter

## Pipeline — Stage 4 (craft half): primitive assembly, true booleans, optical pass
This skill is the craft half of Stage 4 (0 hydrate, 1 brief,
2 concepts, 3 diverge/eliminate, 4 architect+craft, 5 export,
6 verify, 7 present; see `skills/README.md`). Build from clean
geometric primitives (`<circle>`, `<rect>`, `<polygon>`, arc
commands), never freehand multi-node cubic Bezier guessing.
Craft serves the locked concept sentence and feeling profile
in `brand-brief.json` / `concepts.json`; if the geometry stops
carrying the feeling, stop and return to the architect — do
not polish a wrong-feeling mark into a clean wrong mark.

## When to use
Stage 4, after vector-architect has fixed the geometry.
## Inputs
The architect's blueprint (concept sentence, feeling words,
actual ratios), the palette tokens, and the blueprints mirrored
in `skills/svg-crafter/blueprints/`. Read
`references/construction-and-optical-craft.md` and
`references/feeling-meaning-identity.md` before crafting.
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

## Optical correction pass (mandatory checklist, with numbers)
Run on every mark and wordmark before export; re-check at 32px
and 256px (a shift that helps at 256px and hurts at 32px is
removed). Full rationale: `references/construction-and-optical-craft.md` §2.
- [ ] Overshoot: round forms 1–3% beyond flat cap/baseline
      (O ~3%); pointed apexes ~5% (A). Identical overshoots
      across one mark.
- [ ] Horizontals thinned ~6–10% against vertical stems
      (crossbars, bars, rules read heavier than verticals).
- [ ] Triangle/play forms optically centred by incircle,
      shifted toward apex ~5–8% of width (house +4% to +6% X,
      confirmed by eye at 32px); round forms +1% up;
      asymmetric forms centred by mass centroid.
- [ ] Every counter/aperture wider than the primary stroke
      width (house minimum gap `>= 1.25x` stroke), so nothing
      fills in at ≤24px or in one colour.
- [ ] Tight junctions tapered / ink-trapped in the small-size
      variant (facet necks, v apex, k join, n crotch);
      subtle or absent in the master.
- [ ] Reversed/dark variant checked for light spread: thicker
      forms / wider counters where white-on-dark reads thin.
      Same silhouette, adjusted weight — never a different mark.
- [ ] Wordmark manually optically kerned: equal felt negative
      space per pair, GPOS as starting point only, checked at
      lockup and navbar sizes; adjustments recorded in
      `authorship-trail.json` (`scripts/authorship-trail.mjs`).

## Custom letterform modification (mandatory for wordmarks)
- Modify 1–3 letters so the name is ownable: terminal cut,
  joined pair, or negative-space interaction, tied to the
  concept sentence. One idea — not decoration on every letter.
- Apply the modification to the real font outlines from
  `scripts/outline-text.mjs` (boolean cut/join on filled glyph
  paths). Never hand-write letter paths, never raw `<text>`;
  counters stay true holes (gate 8).
- Check the font licence permits logo use + outline
  modification before shipping; record font, weight, licence,
  and each modification in `authorship-trail.json` via
  `scripts/authorship-trail.mjs`. An unmodified typed wordmark
  is copyable and is not finished.

## Negative-space mode (procedure + discoverability self-test)
- Search every adjacent letter pair (both cases) and every
  shape pair in the symbol for a hidden second reading;
  adjust spacing/terminals/overlap to sharpen it. The reading
  must tie to the brand's meaning (FedEx arrow = speed/
  precision; Toblerone bear = Bern; LSO conductor).
- Craft it as true transparency (boolean/evenodd/mask), never
  a paint-over. See `references/construction-and-optical-craft.md` §4.
- Discoverability self-test before export: show the mark
  without explanation — second reading noticed on second look
  (not instantly, not never), impossible to unsee once seen.
  Record the reading and score in `scores.json`; a reading
  nobody finds unaided is cut, not explained louder.

## Timelessness filter (self-check)
Penalise and remove unless the concept sentence earns them:
gradient meshes, geometric sans + leaf, swoosh, drop shadows
(banned in marks/icons outright — no `<filter>`), ultra-thin
strokes. The mark must survive as flats, in mono `currentColor`,
and at 16px. Record any kept trend marker + justification in
`scores.json` (Stage 6 gate 10 re-checks).

## Small-size simplified variant (craft it, don't just scale)
- Design small first: the favicon/small variant is a redrawn
  simplification — thicker strokes, fewer details/facets,
  counters/apertures wider than stroke width, tapered/ink-
  trapped junctions, no hairlines, no accents that vanish.
- Test at actual 16px and 32px, light and dark, before export.
  If the small variant needs colour or a label to read, redraw
  it bolder; never ship a scaled-down master as the favicon.

## Wordmark craft (wordmark-system.md)
Wordmark-first is the default path. Customise 1–2 letters only, from
the ranked menu (terminal cut, tilt 5–12°, shift, join, negative
space, arch, coarse stripes, colour split, square dot) via
`outline-text.mjs --customise`; typed-font output fails font-typing
distance. Derive the compact symbol from a wordmark letter
(`outline-text.mjs --compact`) with optical weight increase. Ban
evolution-unsafe cores: gradients/shadows/bevels/thin stripes/
swoosh-wraps/product-literal detail.
