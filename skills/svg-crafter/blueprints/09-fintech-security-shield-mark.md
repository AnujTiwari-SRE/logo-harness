# 09 — Fintech Security Shield Mark

This blueprint is a complete master prompt for one kind of mark.
Load it through `core/blueprints/ROUTER.md` and follow it in
order. It is self-contained: viewBox, grid, palette, construction,
scale, accessibility, and bans are all specified here, so an agent
never has to guess a coordinate or invent a rule.

## 1. Scope & Auto-Trigger Conditions
- Trigger: User asks for a fintech, security, vault, shield, or ledger mark.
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
- Icon backing (current law): `icon-master.svg` is a full-bleed
  1024x1024 opaque square, `rx=0`, zero `<filter>`; the OS applies
  its own mask (verify-logo gate 7). The v2 pre-baked G2 squircle
  backing is retired — do not draw it. Glyph safe-zone math below
  still applies inside the square.
- Canonical viewBox: viewBox="0 0 512 512" master; viewBox="0 0 64 64" favicon; viewBox="0 0 240 64" lockup.
- Grid: 512: safe zone 320x320 at x=96 y=96. Shield geometry: top edge y=128, sides x=128 and x=384, point at 256,416, shield curve control points at 256,352. Keyway: circle r=32 at 256,256, slit 16px wide to y=320.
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
- OS mask math (512): the OS crops the full-bleed square with a
  continuous-corner mask (~22.3% corner ratio); keep essential glyph
  geometry inside the 320x320 safe zone so the mask never clips it.

## 3. Color Palette & Light / Dark / Mono Variant Rules
- Depth effects (current law): no rim-light, bevel, or drop shadow
  on the icon master or any logo variant — flat skeleton only
  (verify-logo gates 7 and 10). The v2 rim-light spec is retired.
  Mono stays 100% flat `currentColor`.
- Palette: Primary for the shield body, accent for the keyway or ledger line only, neutral for the backing. Light: dark shield on #FAFAFA. Dark: light shield on #111318. Mono: shield outline in currentColor, keyway as a cut.
- Tokens live in `core/palettes/*.json` and `*.css`. Use the
  OKLCH token, for example `oklch(0.55 0.18 260)`, never a
  guessed hex. Hex equivalents in the JSON are for tools
  that cannot read OKLCH.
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
  with 1–2 letters custom-modified (terminal cut / joined pair /
  negative-space interaction, recorded in `authorship-trail.json`),
  never raw `<text>` and never hand-written letter paths; the
  font already carries round/pointed overshoot, crossbars read
  ~6–10% thinner than stems after the optical pass.
- Construction: Shield from 4 arcs and 2 straight sides, all on the grid; keyway as a circle plus a rectangle slit; ledger lines as 3 horizontal bars 16px tall on 512, spacing 32px, right-aligned to the shield edge.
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
- Scale rule: 16px: shield silhouette only, keyway drops out. 32px: shield + keyway circle. 64px: slit reads. 512px: ledger lines are evenly spaced and aligned.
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
- Accessibility: role="img", <title> with the product name, aria-label="Shield mark". AA contrast; the shield must read in one colour for print and embossing.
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
- Bans: Never a padlock with a rainbow gradient, never a shield with a glow, never a keyway under 16px wide on 512, never ledger lines that are not aligned.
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
