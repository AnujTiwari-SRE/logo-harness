# 10 — Favicon & PWA Manifest Bundle

This blueprint is a complete master prompt for one kind of mark.
Load it through `core/blueprints/ROUTER.md` and follow it in
order. It is self-contained: viewBox, grid, palette, construction,
scale, accessibility, and bans are all specified here, so an agent
never has to guess a coordinate or invent a rule.

## 1. Scope & Auto-Trigger Conditions
- Trigger: User asks for a favicon, a PWA icon set, a manifest, or a browser tab icon.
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
  `rx=0`, zero `<filter>`; iOS/Android apply their own masks
  (~22.37% continuous corner on iOS). The G2 squircle backing
  is retired for app masters — never pre-round corners.
- Canonical viewBox: viewBox="0 0 64 64" favicon.svg; PNG exports 16, 32, 48, 180, 192, 512; manifest icons 192 and 512.
- Grid: 64: 6px margin, 52x52 live area, detail gap >= 3px, minimum stroke 3px, minimum counter 4x4px. The 16px render is the real test: the 64 drawing must survive a 4x downscale.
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
- Marks span `19..81` on the 100 grid; maskable icons keep
  essential geometry inside the centred safe zone so circle /
  squircle masks never clip the concept.

## 3. Color Palette & Light / Dark / Mono Variant Rules
- No rim-light, drop shadow, glow, or `<filter>` in favicons
  or app icons (gate 7; gate 10 timelessness). Flat forms,
  hex paints; mono/themed variants are `currentColor`
  silhouettes — the OS may recolour the mark (iOS dark/tinted,
  Android themed), so the one-colour silhouette must carry it.
- Palette: Adaptive favicon: <style> with @media (prefers-color-scheme: dark) swapping the mark fill from dark to light; light fill oklch(0.25 0 0), dark fill oklch(0.95 0 0). Mono rule applies to the favicon mark, not the style block.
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
  custom-modified (blueprint `03`), never raw `<text>`; at
  favicon size the wordmark is dropped, the symbol carries it.
- Construction: One <style> block, two rules (light default, dark media query), classed shapes (.mark, .bg), no <script>, no external CSS. Manifest: name, short_name, icons 192/512 maskable + any, theme_color, background_color, display standalone.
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
- Scale rule: 16px: the mark is one silhouette, no counters, no text. 32px: one value step. 180px (apple-touch): full mark on a solid backing, no transparency at the corners. 512px: manifest icon reads as an app icon.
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
- Accessibility: role="img", <title> with the site name, aria-label on the favicon file. Ship favicon.svg, favicon.ico (16+32), apple-touch-icon.png 180, icon-192.png, icon-512.png, site.webmanifest.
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
- Bans: Never a 64px drawing with detail under 3px, never a favicon without a dark media query, never a transparent apple-touch icon, never a manifest without maskable purpose.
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

## 8. Favicon-simplified variant & responsive family
- **Design small first.** The favicon is a redrawn simplified
  variant, not a scaled master: thicker strokes, fewer
  details/facets, counters/apertures wider than stroke width
  (gap `>= 1.25x` stroke; no counter under 4px at 16px, min
  stroke equivalent `>= 2px` at 16px), tapered/ink-trapped
  junctions, accents that vanish removed. One idea survives:
  the silhouette alone must still feel like the brand.
- **Test actual size, light + dark.** Render and inspect
  16x16 and 32x32 at actual size on light and dark (plus
  reversed/one-colour) before export; export 32/180/192/512
  PNG fallbacks, maskable Android layers, Apple 1024 master.
  A favicon judged only zoomed-in is unjudged.
- **Responsive family context.** The favicon is the smallest
  level of the responsive system (full lockup → primary →
  compact/stacked/wordmark → icon/monogram → favicon-
  simplified): progressively remove tagline, cut detail,
  thicken strokes, widen counters, reduce colour. Clear-space
  unit (derived from the mark) and minimum sizes are recorded
  in `brand-spec.json`.
- **Reproduction gates.** Stage 6 gate 9 (reproduction:
  16/32px, silhouette, blur, one-colour, reversed) and gate 13
  (responsive system completeness) under
  `verify-logo.mjs --strict` are blocking for this bundle;
  `scripts/score-feeling.mjs` confirms the simplified variant
  still matches the brief's feeling profile.

## Compact symbol & future state
Bundle includes compact-symbol (+dark/mono) derived from a wordmark
letter with optical weight increase, future-state.svg and
evolution.json. Symbol-alone only where context supplies the name or
recognition >=80% is measured.
