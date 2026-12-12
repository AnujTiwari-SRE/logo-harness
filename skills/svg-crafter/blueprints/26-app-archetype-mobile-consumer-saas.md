# 26 — App Archetype: Mobile Consumer / SaaS

This blueprint is a complete master prompt for one kind of mark or scene.
Load it through `core/blueprints/ROUTER.md` and follow it in order. It is
self-contained: viewBox, grid, palette, construction, scale, accessibility,
and bans are all specified here, so an agent never has to guess a coordinate
or invent a rule. It also carries the current refinements: full-bleed square icon
masters (OS applies its own mask, no pre-baked squircle or
rim-light), negative-space carving, real font-outline wordmarks
with 1–2 customised letters, and feeling-first brief/concept
stages before construction (see `core/AGENTS.md`).

## 1. Scope & Auto-Trigger Conditions
- Trigger: User asks for a mobile consumer app, iOS/Android SaaS, or warm approachable app icon.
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
- Canonical viewBox: viewBox="0 0 512 512" master; viewBox="0 0 108 108" Android adaptive layers; viewBox="0 0 64 64" favicon.
- Grid: 512: full-bleed square backing (OS mask applies), glyph safe zone 320x320 at x=96 y=96, glyph occupies 68%-72% of the safe zone. Android 108: circular safe zone 66x66, r=33, centred at 54,54.
- Safe-zone rule: no essential shape crosses the safe-zone edge.
  Measure with `getBBox()` in `verification/verify-brand.mjs`;
  a shape whose bounding box leaves the safe zone is clipped
  by an OS mask and must be moved, not argued with.
- Centroid rule: centre by mass centroid (see `core/GRID-SYSTEM.md`
  section 5). Right-pointing forms shift +4% to +6% on X;
  round forms shift +1% up; asymmetric forms shift by mass.
- Coordinate precision: round every coordinate to 2 decimal
  places. Snap to the grid named above (8px on 512, 2px on 64,
  0.5px on 24, 24px dot grid on hero scenes). A coordinate off
  the grid is a defect.
- Icon backing (current law): `icon-master.svg` is a full-bleed
  1024x1024 opaque square, `rx=0`, zero `<filter>`; the OS applies
  its own mask (verify-logo gate 7). The v2 pre-baked G2 squircle
  backing is retired — do not draw it. Glyph safe-zone math below
  still applies inside the square.
## 3. Color Palette & Light / Dark / Mono Variant Rules
- Palette: Warm primary, one soft accent, neutral backing. Light/dark/mono as in blueprint 00. The mark must feel approachable: round forms, ~2% overshoot, soft corners on the glyph (the backing stays a full-bleed square).
- Tokens live in `core/palettes/*.json` and `*.css`. Use the
  OKLCH token, for example `oklch(0.55 0.18 260)`, never a
  guessed hex. Hex equivalents in the JSON are for tools
  that cannot read OKLCH.
- Illustrations use `var(--*)` tokens with fallbacks, for
  example `fill="var(--card, #181b20)"` and
  `fill="var(--primary, #3b82f6)"`, so one file adapts to
  Light and Dark mode. Bare hex on a scene shape is a defect.
- Light variant (`logo-light.svg`): mark calibrated for
  `#FAFAFA` / `#FFFFFF`, AA contrast (4.5:1 text, 3:1 mark).
- Dark variant (`logo-dark.svg`): mark calibrated for
  `#0F1115` / `#181B20`, AA contrast on the dark surface.
- Mono variant (`logo-mono.svg`): `fill="currentColor"` /
  `stroke="currentColor"` only. No hex, no `rgb()`, no OKLCH
  literal. The mono file must pass the lint mono rule.
- Depth effects (current law): no rim-light, bevel, or drop shadow
  on the icon master or any logo variant — flat skeleton only
  (verify-logo gates 7 and 10). The v2 rim-light spec is retired.
  Mono stays 100% flat `currentColor`.
- Maximum 3 colours per mark: 1 primary + 1 accent + 1
  neutral / backing surface. A gradient, where allowed,
  is linear, 2 stops, 135deg, and must survive as 2 flats.

## 4. Geometric Construction & Path Craft
- Construction: Warm approachable mark: a round form or a friendly geometric character with at most 12 paths, full-bleed flat backing, Android foreground glyph inside the 66px circle, background flat or 2-stop linear at 135deg.
- Negative-space carve: internal counters use
  `fill-rule="evenodd"` or a `<mask>` cutout, never a
  background-colour paint-over, so counters stay crisp at
  16px and invert cleanly in mono.
- Wordmarks use custom geometric `<path>` letterforms only,
  never raw `<text>`; terminal bars carry the full stem,
  crossbars are ~88% of vertical stems, and round bowls
  overshoot baseline and cap-height by ~2%. Optical kerning
  is fixed per pair in the blueprint.
- Primitives allowed: `<path>`, `<rect>`, `<circle>`,
  `<ellipse>`, `<polygon>`, `<line>`, `<defs>`,
  `<linearGradient>` (2 stops), `<clipPath>`, `<mask>`.
- One `<path>` per continuous shape. Merge shapes that
  share a fill and touch. Delete empty groups, invisible
  nodes, and zero-area paths before export.
- `<defs>` hygiene: every `id` is referenced, prefixed by
  the file stem, and defined once. No duplicate ids across
  files that will be inlined together.
- Stroke rules: 1.75px–2px on illustration canvases and
  24x24 icons, 28px minimum on 512, 3px on 64. Strokes
  scale with the canvas.

## 5. Multi-Scale Legibility (16px–512px) & Optical Adjustments
- Scale rule: 16px: the round silhouette reads. 32px: the glyph reads inside the circle. 512px: the warm form is smooth, no faceting.
- Multi-scale simplification: 512px allows secondary accents; 64px removes hairlines under 2px;
  16px simplifies to the bold primary silhouette only,
  `>= 2px` stroke equivalent, no counters under 4px.
- Illustrations are verified at 320px and 640px on light
  `#FAFAFA` and dark `#111318`; logos and icons at 16, 32,
  64, and 256px on both canvases.
- At 16px the mark is a silhouette. If it needs colour or
  a label to read at 16px, simplify the geometry.
- At 32px one value step must separate the forms.
- At 64px counters are open and gaps are visible.
- At 256px and 512px the full detail is crisp, with no
  faceting, no hairline, and no fused shapes.
- Optical adjustments are re-checked at 32px and 256px.
  A shift that helps at 256px and hurts at 32px is removed.

## 6. Accessibility, SVG Attributes & Export Targets
- Accessibility: role="img", <title> with the app name, aria-label in one line. Export via package-app-icons for Apple, Android, web, and extensions.
- Root attributes on every standalone SVG: `xmlns`,
  `viewBox`, `role="img"`, a first-child `<title>`.
- Decorative UI icons use `aria-hidden="true"` instead
  of a title. Standalone logos always carry a title.
- Export targets: SVG masters first; PNG at 16, 32, 48,
  64, 128, 180, 192, 512, 1024 via `scripts/export-icons.sh`
  (or `.ps1` on Windows); `favicon.ico` (16+32);
  `site.webmanifest` for the PWA bundle where applicable.
- Platform bundles: `scripts/package-app-icons.sh`
  (or `.ps1`) produces web, linux, apple, android,
  windows, and extensions folders from `icon-master.svg`
  and `logo-mono.svg`.
- File budgets: lockup under 15 KB, app icon under 6 KB,
  UI icon under 2 KB, favicon under 4 KB, scene or
  isometric illustration under 28 KB.

## 7. Explicit Anti-Patterns & Linter Verification
- Bans: Never a sharp aggressive glyph, never a gradient with more than 2 stops, never essential art outside the 66px Android circle, never a glyph outside the 320 safe zone.
- Linter: `bash scripts/lint-svg.sh <dir>` must pass with
  exit 0. It bans `<image>`, `data:image/`, base64,
  `<foreignObject>`, `<script>`, files over budget, a
  missing viewBox, and hardcoded colours in mono and
  symbolic files.
- Verifier: `node verification/verify-brand.mjs --target <dir>`
  must pass: no clipping, centroid skew at or under 12%,
  and a readable 16px render on both canvases, plus a
  readable 320px / 640px render for illustrations.
- If lint or verification fails, fix the geometry. Do not
  widen a budget, shrink a safe zone, or edit the linter
  to make a bad mark pass.
