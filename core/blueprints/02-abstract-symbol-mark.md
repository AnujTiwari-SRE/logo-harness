# 02 — Abstract Symbol Mark

This blueprint is a complete master prompt for one kind of mark.
Load it through `core/blueprints/ROUTER.md` and follow it in
order. It is self-contained: viewBox, grid, palette, construction,
scale, accessibility, and bans are all specified here, so an agent
never has to guess a coordinate or invent a rule.

## 1. Scope & Auto-Trigger Conditions
- Trigger: User asks for an abstract SaaS / tech emblem, a symbol, or a mark with no letters.
- This blueprint applies whenever the trigger matches, even if
  the user did not name the blueprint or the geometry.
- It applies to the master SVG, the favicon, the lockup, and
  every export derived from them, unless a later blueprint
  for the same mark explicitly narrows it.
- It does not apply to a different kind of mark. If the user
  asks for two kinds (for example a symbol mark and an app icon),
  load both blueprints and keep their viewBoxes separate.
- When in doubt, load this blueprint and `00-vector-craft-baseline.md`
  together. The baseline always wins on a conflict.
- Output of this blueprint: the SVG files named in section 6,
  plus a verification run. No output is finished without it.

## 2. ViewBox, Grid Math & Safe-Zone Coordinates
- App icon master: full-bleed `1024x1024` opaque square,
  `rx=0`, zero `<filter>`; the OS applies its own mask. The G2
  squircle backing is retired for app masters — do not
  pre-round corners.
- Canonical viewBox: viewBox="0 0 512 512" master; viewBox="0 0 64 64" favicon.
- Grid: 512: safe zone 320x320 at x=96 y=96. Construction
  circles (e.g. r=160, r=112, r=80 centred at 256,256) are a
  regularisation aid fitted AFTER the concept sketch — report
  the actual radii/ratios built; golden-ratio justification is
  forbidden (`references/construction-and-optical-craft.md` §1).
  Tangent points at 45-degree diagonals.
- Safe-zone rule: no essential shape crosses the safe-zone edge.
  Measure with `getBBox()` in `verification/verify-brand.mjs`;
  a shape whose bounding box leaves the safe zone is clipped
  by an OS mask and must be moved, not argued with.
- Centroid rule: centre by mass centroid (see `core/GRID-SYSTEM.md`
  section 5). Right-pointing forms shift +4% to +6% on X;
  round forms shift +1% up; asymmetric forms shift by mass.
- Coordinate precision: round every coordinate to 2 decimal
  places. Snap to the grid named above (8px on 512, 2px on 64,
  0.5px on 24). A coordinate off the grid is a defect.
- Marks span `19..81` on the 100 grid (rendered ink fits
  Android `21..86`); no pre-baked corner radius on masters.

## 3. Color Palette & Light / Dark / Mono Variant Rules
- No rim-light, drop shadow, glow, or `<filter>` in marks or
  app icons (gate 7 / gate 10 timelessness). Depth comes from
  crisp tonal facets or one subtle 2-stop linear gradient that
  survives as flats. `logo-mono.svg` stays 100% flat
  `currentColor`. SVG paints are hex; OKLCH lives in palettes.
- Palette: Primary for the main form, accent for one secondary form only, neutral for backing. Max 3 colours. Mono: the whole symbol in currentColor, negative space does the separating.
- Tokens live in `core/palettes/*.json` and `*.css` as OKLCH;
  SVG paint attributes use the token's hex equivalent, never
  `oklch()` and never a guessed hex.
- Light variant (`logo-light.svg`): mark calibrated for
  `#FAFAFA` / `#FFFFFF`, AA contrast (4.5:1 text, 3:1 mark).
- Dark variant (`logo-dark.svg`): mark calibrated for
  `#0F1115` / `#181B20`, AA contrast on the dark surface.
- Mono variant (`logo-mono.svg`): `fill="currentColor"` /
  `stroke="currentColor"` only. No hex, no `rgb()`, no OKLCH
  literal. The mono file must pass the lint mono rule.
- Maximum 3 colours per mark: 1 primary + 1 accent + 1
  neutral / backing surface. A gradient, where allowed,
  is linear, 2 stops, 135deg, and must survive as 2 flats.

## 4. Geometric Construction & Path Craft
- v2 refinement — negative-space carve: internal counters use
  `fill-rule="evenodd"` or a `<mask>` cutout, never a background-colour
  paint-over, so counters stay crisp at 16px and invert in mono.
  Companion wordmarks are real font outlines with 1–3 letters
  custom-modified (blueprint `03`), never raw `<text>`.
- Construction: Pick ONE pattern from `core/CONSTRUCTIONS.md` —
  echo, container+action, negative-space carve, diagonal slice,
  or tangent circles (stacked echoes retired). One pattern per
  mark, never two, chosen because the metaphor demands it.
  Few repeated radii/widths, shared axes, tangent joins,
  boolean-unioned single paths, anchors on intersections.
- Primitives allowed: `<path>`, `<rect>`, `<circle>`,
  `<ellipse>`, `<polygon>`, `<line>`, `<defs>`,
  `<linearGradient>` (2 stops), `<clipPath>`, `<mask>`.
- One `<path>` per continuous shape. Merge shapes that
  share a fill and touch. Delete empty groups, invisible
  nodes, and zero-area paths before export.
- `<defs>` hygiene: every `id` is referenced, prefixed by
  the file stem, and defined once. No duplicate ids across
  files that will be inlined together.
- Stroke rules: linecap and linejoin as the blueprint
  states; on 512 the minimum stroke is 28px, on 64 it is
  3px, on 24 it is 1.75px. Strokes scale with the canvas.

## 5. Multi-Scale Legibility (16px–512px) & Optical Adjustments
- v2 refinement — multi-scale simplification: 512px allows secondary accents; 64px removes hairlines under 2px; 16px
  simplifies to the bold primary silhouette only, `>= 2px` stroke
  equivalent, no counters under 4px, no accents, no text.
- Scale rule: 16px: the outer silhouette only; inner tangent detail drops below 32px. 32px: two forms separate. 256px: tangent point is exact. 512px: all arcs are smooth, no faceting.
- Size table the verifier renders: 16px, 32px, 64px, 256px,
  on light `#FAFAFA` and dark `#111318` canvases.
- At 16px the mark is a silhouette. If it needs colour or
  a label to read at 16px, simplify the geometry.
- 16px first: design the 16px silhouette before adding any
  detail. The filled mass at 16px must read without colour;
  detail is added only for 32px and up. A mark whose 16px
  silhouette needs colour or a label is redrawn, not patched.
- At 32px one value step must separate the forms.
- At 64px counters are open and gaps are visible.
- At 256px and 512px the full detail is crisp, with no
  faceting, no hairline, and no fused shapes.
- Optical adjustments are re-checked at 32px and 256px.
  A shift that helps at 256px and hurts at 32px is removed.

## 6. Accessibility, SVG Attributes & Export Targets
- Accessibility: role="img", <title> naming the symbol, aria-label describing the form in one line. AA contrast on both surfaces.
- Root attributes on every standalone SVG: `xmlns`,
  `viewBox`, `role="img"`, a first-child `<title>`.
- Decorative UI icons use `aria-hidden="true"` instead
  of a title. Standalone logos always carry a title.
- Export targets: SVG masters first; PNG at 16, 32, 48,
  64, 128, 180, 192, 512, 1024 via `scripts/export-icons.sh`
  (or `.ps1` on Windows); `favicon.ico` (16+32);
  `site.webmanifest` for the PWA bundle where applicable.
- File budgets: lockup under 15 KB, app icon under 6 KB,
  UI icon under 2 KB, favicon under 4 KB.

## 7. Explicit Anti-Patterns & Linter Verification
- Bans: Never a glowing brain, circuit tree, swoosh globe, handshake, or puzzle piece. Never more than 3 forms. Never a curve that is not on the grid.
- Linter: `bash scripts/lint-svg.sh <dir>` must pass with
  exit 0. It bans `<image>`, `data:image/`, base64,
  `<foreignObject>`, `<script>`, files over budget, a
  missing viewBox, and hardcoded colours in mono files.
- Verifier: `node verification/verify-brand.mjs --target <dir>`
  must pass: no clipping, centroid skew at or under 12%,
  and a readable 16px render on both canvases.
- If lint or verification fails, fix the geometry. Do not
  widen a budget, shrink a safe zone, or edit the linter
  to make a bad mark pass.

## 8. Metaphor, noun-combination & negative-space mode
- **Metaphor families first.** This blueprint builds the locked
  concept from Stage 2/3 (`concepts.json`): concepts are
  combinations of two nouns from the brand noun list (nouns
  only — person/place/thing, no adjectives) or one metaphor
  with a one-sentence rationale. Overlap, negative space,
  rhythm, twist, and flow are the combination moves. No concept
  sentence = no symbol; return to Stage 2.
- **Appropriateness over literalness.** The symbol conveys the
  feeling, meaning and brand identity as appropriate feeling
  (Haviv), not as a literal picture of the product. Abstract
  until it is a signature: tree→growth, bridge→connection,
  circle→unity are starting associations, not finished marks.
  Form carries feeling measurably — curvature/corner radius →
  warmth, angularity → competence, weight → boldness, openness
  → calm, symmetry → stability (`references/feeling-meaning-identity.md`).
- **Negative-space mode.** Deliberately search shape-pair (and,
  with the wordmark, letter-pair) negative space for a second
  reading tied to meaning (FedEx arrow, Toblerone bear, LSO
  conductor). Discoverability: noticed on second look,
  impossible to unsee; score it in `scores.json`. True
  transparency only. `references/construction-and-optical-craft.md` §4.
- **Distinctiveness / cliché avoidance.** Banned as defaults:
  leaf, swoosh (incl. swoosh globe), mountain peak, coffee cup,
  glowing brain, circuit tree, handshake, puzzle piece — the
  stock-icon set every generator ships. A cliché survives only
  if the concept sentence earns it and
  `scripts/screen-distinctiveness.mjs` (against
  `references/logo-corpus/` + competitors) shows the specific
  combination is ownable. Prefer an ownable noun combination
  over a single generic icon, every time.

## Wordmark-first gate
An abstract symbol is not the default. Wordmark-first, combination
second; symbol-only requires >=80% measured recognition or it ships
as future state with a pairing plan. Search the name for exploitable
pairs/initial symbol before inventing abstraction
(`scripts/name-analysis.mjs`, `references/wordmark-system.md`).
Generic devices (infinity/hexagon/swoosh/lone X) are penalised in
distinctiveness scoring.
