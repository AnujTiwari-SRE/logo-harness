# 00 — Universal Vector Craft Baseline

This blueprint is a complete master prompt for one kind of mark.
Load it through `core/blueprints/ROUTER.md` and follow it in
order. It is self-contained: viewBox, grid, palette, construction,
scale, accessibility, and bans are all specified here, so an agent
never has to guess a coordinate or invent a rule.

## 0. Feeling, meaning, identity — first, before geometry
The logo should convey the feeling, the meaning and the brand
identity. That means **appropriate in feeling** (Haviv), not
literal in description: appropriate / distinctive / simple, one
idea only, meaning accruing through consistent use in the wider
system (Rand: a logo identifies, it does not sell). No mark is
built before `brand-brief.json` validates
(`scripts/validate-brief.mjs`) and one concept sentence is
locked in `concepts.json` (`scripts/concept-ledger.mjs`).
Appropriateness is scored at Stage 6 (`scripts/score-feeling.mjs`;
appropriate/distinctive/simple each >= 6). Depth:
`references/feeling-meaning-identity.md` (doctrine) and
`references/construction-and-optical-craft.md` (construction +
optical numbers). This baseline summarises; those references
govern the detail.

- **One idea only.** If the concept sentence needs "and also",
  cut until one metaphor remains. A mark trying to say
  everything is complex, generic, and unmemorable.
- **Construction discipline (summary):** few repeated radii
  (2–3) and stroke/facet widths (1–2), shared axes/centres,
  tangent joins, boolean-unioned single paths, anchors on
  intersections. Grid fitted AFTER the concept sketch;
  report actual measured ratios — golden-ratio theatre
  (φ claims, retrofitted Fibonacci circles) is forbidden.
- **Optical numbers (summary):** overshoot round/pointed
  1–3% (A ~5%); thin horizontals 6–10%; triangle centring by
  incircle, shift toward apex ~5–8%; counters/apertures wider
  than stroke width (gap `>= 1.25x` stroke); taper/ink-traps
  in the small-size variant; reversed forms thicker (light
  spreads); manual optical kerning (equal felt space).
- **Timelessness markers (penalise, gate 10):** gradient
  meshes, geometric sans + leaf, swoosh, drop shadows,
  ultra-thin strokes. Prefer forms that would have worked
  30 years ago and at 16px today.
- **Reproduction minimums:** at 16px actual size the silhouette
  reads without colour/label; min stroke equivalent `>= 2px`
  at 16px, no counters under 4px at 16px (and every counter
  wider than its stroke), one-colour and reversed both pass,
  blur/squint leaves one clear silhouette. Gates 9–15
  (reproduction, timelessness, construction, brief/feeling,
  responsive system, wordmark distinctiveness, unintended
  readings/evolution) enforce this; 9–11 always block,
  12–15 are enforced under `--strict`.

## 1. Scope & Auto-Trigger Conditions
- Lockup companion (mandatory): on every logo or
  brand-identity prompt, `03-horizontal-wordmark-lockup.md`
  loads automatically alongside this baseline. The output
  is the responsive bundle from `export-icon-bundle.mjs`
  (mandatory core: `mark-{light,dark,mono}.svg` +
  `lockup-horizontal-{light,dark,mono}.svg`, plus stacked
  lockups, wordmark-only, compact symbol, icon variants,
  favicon pair, brand-spec, records) unless the user
  explicitly says \"icon only / no wordmark\".
- Trigger: Every logo, icon, favicon, or brand-kit request, always, before any other blueprint.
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
- App icon master (`icon-master.svg`): a full-bleed `1024x1024`
  opaque square — `<rect x="0" y="0" width="1024" height="1024">`
  with NO `rx`/`ry` and zero `<filter>`. iOS and Android apply
  their own masks; pre-rounded corners double-mask. The G2
  squircle backing path below is RETIRED for app masters and
  kept only as a historical reference — do not use it in new
  marks. The mark sits inside the 62% safe zone (`634x634` at
  `195,195` on the 1024 canvas).
- Canonical viewBox: viewBox="0 0 512 512" for marks, "0 0 24 24" for UI icons, "0 0 64 64" for favicons, "0 0 240 64" for lockups
- Grid: 512 canvas: glyph safe zone 320x320 at x=96 y=96; 24 canvas: 2px trim, 20x20 live area; 64 canvas: 6px margin, 52x52 live area.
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
- Full-bleed math (1024): background `<rect>` covers `0,0` to
  `1024,1024` with `rx="0"`; mark safe zone `634x634` at `195,195`.

## 3. Color Palette & Light / Dark / Mono Variant Rules
- App icon depth (2026): crisp tonal facets or a subtle 2-stop
  linear gradient instead of a drop shadow. NO `<filter>`, NO
  `<feDropShadow>`, NO `<feGaussianBlur>` inside marks or app
  icons (`verify-logo.mjs` gate 7). The v2 rim-light + drop
  shadow spec is RETIRED.
  `logo-mono.svg` and `symbolic.svg` stay 100% flat currentColor.
- Palette: Any of the 10 palettes in core/palettes/. Primary oklch(0.55 0.18 260) Cobalt as the default example; max 3 colours; mono variant currentColor only.
- Tokens live in `core/palettes/*.json` and `*.css` as OKLCH,
  for example `oklch(0.55 0.18 260)`. SVG paint attributes use
  the token's **hex** equivalent, never `oklch()` (resvg cannot
  parse it) and never a guessed hex.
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
  Wordmarks are real font outlines via `scripts/outline-text.mjs`
  with 1–3 letters custom-modified (terminal cut / joined pair /
  negative-space interaction, recorded in `authorship-trail.json`),
  never raw `<text>` and never hand-written letter paths; the
  font already carries round/pointed overshoot, crossbars read
  ~6–10% thinner than stems after the optical pass.
- Construction: Build only from <path>, <rect>, <circle>, <ellipse>, <polygon>, <line>, <defs>, <linearGradient> (2 stops), <clipPath>, <mask>. Round coordinates to 2 decimals. One <path> per continuous shape. Merge touching shapes that share a fill.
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
- Scale rule: 16px: silhouette only, no counters under 4px. 32px: one value step visible. 64px: counters open. 256px: full detail. 512px: full detail and value steps visible.
- Size table the verifier renders: 16px, 32px, 64px, 256px,
  on light `#FAFAFA` and dark `#111318` canvases.
- At 16px the mark is a silhouette. If it needs colour or
  a label to read at 16px, simplify the geometry.
- At 32px one value step must separate the forms.
- At 64px counters are open and gaps are visible.
- At 256px and 512px the full detail is crisp, with no
  faceting, no hairline, and no fused shapes.
- Optical adjustments are re-checked at 32px and 256px.
  A shift that helps at 256px and hurts at 32px is removed.

## 6. Accessibility, SVG Attributes & Export Targets
- Accessibility: role="img", first-child <title>, aria-label on standalone files, AA contrast on both surfaces, mono silhouette test black-on-white and white-on-black.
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
- Bans: Never <image>, data:image/, base64, <foreignObject>, <script>, external href, glowing blur, rainbow gradient, or a file over 15 KB. Never a fake white cutout (a white or background-coloured shape painted over a coloured shape to fake a hole) — use a real boolean, `<mask>`, `<clipPath>`, or `fill-rule="evenodd"`. Minimum negative-space gap `>= 1.25x` the primary stroke width. Root `viewBox` uses explicit integers.
- Linter: `bash scripts/lint-svg.sh <dir>` must pass with
  exit 0. It bans `<image>`, `data:image/`, base64,
  `<foreignObject>`, `<script>`, files over budget, a
  missing viewBox, and hardcoded colours in mono files.
- Verifier: `node verification/verify-logo.mjs --target <bundle-dir> --strict`
  must pass gates 1–15 (1–8: topology/anti-clip-art, no fake
  white, ink density, Android safe zone, iOS opaque, contrast
  >= 3:1, full-bleed master, real font outlines; 9 reproduction,
  10 timelessness, 11 construction, 12 brief/feeling/
  appropriateness, 13 responsive system), plus
  `scripts/score-feeling.mjs` (>= 6 appropriate/distinctive/
  simple) and `scripts/screen-distinctiveness.mjs`, and
  `node verification/verify-brand.mjs --target <dir>` must pass:
  no clipping, centroid skew at or under 12%, and a readable
  16px render on both canvases.
- If lint or verification fails, fix the geometry. Do not
  widen a budget, shrink a safe zone, or edit the linter
  to make a bad mark pass.

## Evolution-safe cores
Ban gradients/shadows/bevels/thin stripes/swoosh-wraps/product-literal
detail as identity (gate 10). Flat skeleton + one cue surviving
mono/16px/embroidery; design the 10-year simplification path at
generation (`references/wordmark-system.md` §8/§10).
