---
name: vector-verify
description: Stage 6 verify — run lint-svg, verify-logo gates 1–15 (--strict for logo/identity), score-feeling, and screen-distinctiveness, plus verify-brand, inspecting rendered 16px–256px previews on light and dark.
---

# vector-verify

## Pipeline — Stage 6: verification gate (feeling, reproduction, distinctiveness)
This skill is Stage 6 (0 hydrate, 1 brief, 2 concepts,
3 diverge/eliminate, 4 architect+craft, 5 export, 6 verify,
7 present; see `skills/README.md`). Nothing is done until
this gate passes; a failure is a failed task, not a note.
Geometry passing is necessary, not sufficient: the mark must
also convey the feeling, meaning and brand identity in the
brief — appropriate, distinctive, simple (Haviv).

## When to use
Stage 6, on every brand task, and again after every fix,
before Stage 7 presentation (`scripts/present-brand.mjs`).
## Inputs
A directory of SVGs (usually after asset-exporter) plus
`brand-brief.json`, `concepts.json`, `scores.json`,
`authorship-trail.json`, and `brand-spec.json` when present.
## Steps (mandatory, in order)
1. `bash scripts/lint-svg.sh <dir>` — must exit 0.
   Windows: `powershell -File scripts/lint-svg.ps1 -Target <dir>`.
2. `node verification/verify-logo.mjs --target <bundle-dir> --strict` —
   the 15-gate deterministic check. Gates 1–8 (existing):
   (1) valid SVG & clean
   topology + anti-clip-art (no >= 3 identical shapes, no
   blank single-ring "O", < 40 nodes), (2) no fake white
   cutouts, (3) ink density 18%–68% at 32/16px, (4) Android
   adaptive safe zone 21..86, (5) iOS 1024 opaque master
   (corners alpha 255), (6) per-variant WCAG contrast
   >= 3:1 (light primary on #FAFAFA, dark primary on
   #111318), (7) full-bleed icon-master (1024, rx=0, zero
   `<filter>`), (8) real font outlines in lockups (filled
   glyphs with counter holes, no `<text>`, no stick letters).
   Gates 9–15 (new): (9) reproduction — silhouette, blur/squint,
   16/32px actual size, one-colour, reversed, upside-down/mirror,
   busy-background; min stroke/counter widths at 16px;
   (10) timelessness — trend markers penalised (gradient meshes,
   geometric sans + leaf, swoosh, drop shadows, ultra-thin
   strokes); (11) construction — few repeated radii/widths,
   shared axes, tangent joins, boolean-unioned single paths,
   anchors on intersections, actual ratios reported, no
   golden-ratio claims; (12) brief/feeling/appropriateness —
   brief validates (`scripts/validate-brief.mjs`), concept
   sentence locked, feeling scores meet the rubric below,
   1–3 letterform modifications recorded; (13) responsive
   system — primary/stacked/wordmark/icon/favicon-simplified/
   mono/reversed/dark variants present, clear-space unit and
   minimum sizes in `brand-spec.json`; (14) wordmark
   distinctiveness — composite >= 55, font-typing distance
   > 0 and <= 0.18, 1–2 customisations recorded;
   (15) unintended readings + evolution — flip/rotate/crop
   checks, colour-blind contrast >= 2.5:1, equity cue +
   >= 2 simplification steps, `future-state.svg` present.
   **`--strict` semantics:** gates 9–11 always block. Gates
   12–15 need the records (`brand-brief.json`, `scores.json`,
   `brand-spec.json`, `distinctiveness.json`,
   `evolution.json`): on pre-upgrade bundles without them
   they report SKIP; with `--strict` a skipped gate counts
   as a failure. Non-strict mode is for legacy audits and
   icon-only work, never the shipping verdict for a
   logo/identity.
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
5. `node scripts/score-feeling.mjs` — score the finalist
   against the brief's feeling profile (semantic-differential
   polarity vs intended feeling words; anti-traits penalised)
   and write results to `scores.json`. Rubric, each 0–10:
   **appropriate >= 6, distinctive >= 6, simple >= 6** (Haviv).
   Any leg under 6 fails Stage 6 however clean the geometry;
   a literal-but-wrong-feeling mark fails appropriateness.
6. `node scripts/screen-distinctiveness.mjs` — similarity
   screening against `references/logo-corpus/`, the competitor
   set in the brief, and category clichés (leaf, swoosh,
   mountain, coffee cup). A near-match is a redesign order,
   not a note.
7. **External knockout search (human step).** Before finalising,
   a human runs a trademark knockout search (WIPO Global Brand
   Database, USPTO, and the brand's home register). This skill
   never claims trademark clearance: screening + knockout
   search reduce risk, they do not clear a mark. Record that
   the search was requested/performed in `authorship-trail.json`
   (`scripts/authorship-trail.mjs`); if it has not been done,
   say so plainly in the report.
8. Walk `verification/visual-checklist.md` by eye — doodle-from-
   memory (5s exposure, redraw), squint/blur silhouette,
   silhouette-only, shrink to 32px then 16px actual size,
   one-colour and reversed, upside-down/mirror, swap-the-name,
   competitor line-up at equal height, busy-background and
   distance, mockup in context — and score the concepts on its
   scorecard (drop under 6).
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
  6; report the numbers per concept (appropriate / distinctive /
  simple plus checklist scores, in `scores.json`). No mark
  ships on a bare "looks good".
- **"Done" means:** lint exit 0; verify-logo gates 1–15 pass
  under `--strict`; verify-brand + renders inspected by eye at
  16px first, light and dark; `scripts/score-feeling.mjs`
  rubric met (>= 6 / >= 6 / >= 6); `scripts/screen-distinctiveness.mjs`
  run with no unresolved near-match; knockout-search status
  stated honestly (never "cleared"); visual checklist walked.
  Anything less is "in progress", reported as such.

## v2 update
- Verify logos/icons at 16/32/64/256px (actual-size 16/32 light+dark) AND illustrations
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

## Gates 14–15 + distinctiveness composite
Gate 14: distinctiveness.json composite >=55/100 and font-typing
distance >0 (typed-font output fails; >0.18 global distortion fails).
Gate 15: evolution.json equity cue + >=2 simplification steps,
future-state + compact symbol present, colour-blind contrast.
Run `scripts/score-distinctiveness.mjs` (font distance 30, silhouette
20, memory-draw 15, legibility 15, category contrast 10, system 10;
flip/rotate/crop + colour-blind unintended-reading checks; OCR only
if tesseract exists locally, otherwise documented proxy). Anatomical
resemblance review stays human. See `references/wordmark-system.md`.
