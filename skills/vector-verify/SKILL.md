---
name: vector-verify
description: Run lint-svg and node verification/verify-logo.mjs (8-gate bundle check) plus verify-brand.mjs, inspecting rendered 16px–256px previews on light and dark backgrounds.
---

# vector-verify

## Drawing-with-Thought pipeline — Stage 5: Automated Verification Gate
This skill is Stage 5 of the 5-stage pipeline (see
`skills/README.md`). Nothing is done until this gate
passes; a failure is a failed task, not a note.

## When to use
Last, on every brand task, and again after every fix.
## Inputs
A directory of SVGs, usually after asset-exporter.
## Steps (mandatory, in order)
1. `bash scripts/lint-svg.sh <dir>` — must exit 0.
   Windows: `powershell -File scripts/lint-svg.ps1 -Target <dir>`.
2. `node verification/verify-logo.mjs --target <bundle-dir>` —
   the 8-gate deterministic check: (1) valid SVG & clean
   topology + anti-clip-art (no >= 3 identical shapes, no
   blank single-ring "O", < 40 nodes), (2) no fake white
   cutouts, (3) ink density 18%–68% at 32/16px, (4) Android
   adaptive safe zone 21..86, (5) iOS 1024 opaque master
   (corners alpha 255), (6) per-variant WCAG contrast
   >= 3:1 (light primary on #FAFAFA, dark primary on
   #111318), (7) full-bleed icon-master (1024, rx=0, zero
   `<filter>`), (8) real font outlines in lockups (filled
   glyphs with counter holes, no `<text>`, no stick letters).
   Repair any failing gate before finishing; never widen a
   budget or edit a checker to pass a weak mark. Three
   gates encode deliberate decisions: the node cap is 40
   (the 4-bracket aperture needs 28); contrast is checked
   per variant because a deep primary cannot reach 3:1 on
   dark; counter holes are found by raster flood-fill,
   because Plus Jakarta Sans `a`/`e` are single contours.
3. `node verification/verify-brand.mjs --target <dir>` —
   renders 16, 32, 64, 256px on `#FAFAFA` and `#111318`,
   checks `getBBox()` safe-zone bounds and centroid skew
   (limit 12%), writes `.verify-artifacts/brand-sheet.html`
   and `.verify-artifacts/brand-report.json`.
3b. `bash scripts/render-brand.sh <dir>` — renders every
   SVG to PNGs at 16/32/64/256 (resvg) and builds
   `.renders/review.html`. Open it and LOOK: the 16px
   silhouette first, then 256px detail, on light and dark.
4. Open the brand sheet. Inspect 16px first, then 256px.
5. Walk `verification/visual-checklist.md` by eye, and
   score the concepts on its scorecard (drop under 6).
## Rules
- A lint failure or a verification failure is a failed
  task, not a note. Fix the geometry; do not widen a
  budget, shrink a safe zone, or edit the linter.
- When Playwright is absent, the verifier falls back to
  a static audit and says so in the report. A fallback
  pass is not a render pass — say which one it was. The
  render pass is `scripts/render-brand.sh` (resvg); a
  static-fallback pass without renders is not a visual
  pass, and no mark ships on numbers alone.
- Report the exact command, the exit code, and the
  artifact paths. Never claim a mark is done without them.
- Score every concept on the `verification/visual-checklist.md`
  scorecard before the kit is built. Drop any concept under
  6; report the five numbers per concept. No mark ships on
  a bare "looks good".

## v2 update
- Verify logos/icons at 16/32/64/256px AND illustrations
  at 320/640px, on both `#FAFAFA` and `#111318`.
- Check the full-bleed icon-master (rx=0, zero `<filter>`),
  evenodd counters, real font outlines (no `<text>`), and
  `var(--*)` token fallbacks in illustrations. The G2
  squircle backing, rim-light, and `feDropShadow` are
  retired — they are banned in app masters by gate 7.
- A fallback (non-Playwright) pass is not a render pass.
  Say which one it was in the report.

## Lockup (mandatory by default)
- Audit the horizontal lockup in `verify-brand.mjs` on both
  light and dark canvases at 32px and 64px height: the
  rightmost wordmark path must not exceed `viewBox.width - 8`
  and left/right margins must balance within 10%. The
  lockup canvas width is set from the wordmark's INK width
  by `outline-text.mjs`, so the margins balance by
  construction; a failure means the outline step was skipped.

## Wordmark (real font outlines)
- Verify gate 8 in `verify-logo.mjs`: lockup wordmarks are
  filled font outlines with true counter holes (found by
  raster flood-fill). The old crossbar-88% / terminal-bar
  checks in `verify-brand.mjs` apply only to deprecated
  stroked wordmarks and are skipped for filled font outlines.
  `scripts/wordmark.py` output fails gate 8 and must not
  ship.
