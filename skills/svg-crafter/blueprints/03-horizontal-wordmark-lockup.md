# 03 — Horizontal Wordmark Lockup

This blueprint is a complete master prompt for one kind of mark.
Load it through `core/blueprints/ROUTER.md` and follow it in
order. It is self-contained: viewBox, grid, palette, construction,
scale, accessibility, and bans are all specified here, so an agent
never has to guess a coordinate or invent a rule. Wordmarks are
real font outlines (never hand-drawn paths) via
`scripts/outline-text.mjs`; the hand-drawn geometric wordmark
generator (`scripts/wordmark.py`) is deprecated.

## 1. Scope & Auto-Trigger Conditions
- Trigger: user asks for a logo with a wordmark, a horizontal
  lockup, or emblem plus name.
- **Mandatory companion:** this blueprint loads automatically
  on EVERY logo or brand-identity prompt, alongside the
  matched blueprint and `00-vector-craft-baseline.md`, unless
  the user explicitly says "icon only / no wordmark".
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
- Output of this blueprint: the 6-file bundle named in
  section 6, plus a verification run. No output is finished
  without it.

## 2. ViewBox, Grid Math & Safe-Zone Coordinates
- Canonical viewBox: `viewBox="0 0 <W> 64"` — fixed 64px height,
  dynamic width. Never a fixed 240px width for a long name.
- Geometry: `padX = 16` both sides; emblem 48x48 at `x=16 y=8`;
  optical gap `16.8px` (`0.35 x 48`); wordmark starts at `x=80.8`.
- Exact width formula: `W = ceil(80.8 + wordmarkInkWidth + 16)`,
  where `wordmarkInkWidth` is the wordmark's INK right edge
  (not its advance — the last glyph's right side bearing is dead
  space). `scripts/outline-text.mjs` computes `W` from the ink
  width so left/right margins balance within 10% by construction.
- Wordmark typography: `29.67px` cap height (`48 / 1.618`, the
  measured house proportion — reported as an actual ratio, not
  a golden-ratio claim; cap top `y=17.2`, baseline `y=46.8`),
  real geometric font (`Plus Jakarta Sans` 600 or
  `Space Grotesk` 700), tight display tracking `-0.025em`,
  GPOS kerning as the starting point then manual optical
  kerning (below), optically centred on the emblem centreline
  `y=32`.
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
- App icon master: full-bleed `1024x1024` opaque square, NO
  `rx`/`ry`, NO `<filter>`. The G2 squircle backing is retired.

## 3. Color Palette & Light / Dark / Mono Variant Rules
- Palette: cobalt-systems by default; any palette in
  `core/palettes/` may be named instead.
- Light lockup (`lockup-horizontal-light.svg`): deep ink
  wordmark `oklch(0.16 0.02 255)` / `#0F172A`, WCAG contrast
  >= 12:1 on white, paired with the full-colour emblem.
- Dark lockup (`lockup-horizontal-dark.svg`): crisp off-white
  wordmark `oklch(0.96 0.005 250)` / `#F8FAFC`, WCAG contrast
  >= 12:1 on dark, paired with the dark-calibrated emblem.
- Mono lockup (`lockup-horizontal-mono.svg`): unified
  `fill="currentColor"` across emblem and wordmark paths,
  for single-colour print, headers, and watermarks.
- The emblem keeps its palette colours in light and dark;
  only the wordmark ink changes per variant, as named above.
- Flat lockups: no rim-light, gradient, filter, or drop
  shadow in lockups (or marks/icons). Tonal facets carry depth.
- Negative-space carve (v2): counters inside the emblem use
  `fill-rule="evenodd"` or a `<mask>` cutout, never a
  background-colour paint-over, so the mark inverts cleanly
  in the mono variant.

## 4. Construction & Letterform Guide
- Every letterform is a real font outline: pure `<path>`
  vector geometry converted from a real geometric font by
  `scripts/outline-text.mjs`. Never raw `<text>` in a lockup
  (fonts fail or shift across machines) and NEVER hand-written
  `<path>` coordinates for a brand name — hand-drawn stick
  letters are banned by `verify-logo.mjs` gate 8.
- Build wordmarks with `scripts/outline-text.mjs`, which
  renders the name in `Plus Jakarta Sans` 600 (bundled in
  `references/fonts/`) or `Space Grotesk` 700, `Outfit`, or
  `Inter`, then converts the glyphs to cubic Bezier outlines
  (one filled `evenodd` `<path>` per glyph, GPOS kerning kept,
  tracking `-0.025em`). Final lockups need zero installed
  fonts. If no font outliner is available, the script fails
  loudly — it never falls back to hand-drawn paths.
- Why outlined, not typed or drawn: a real font gives true
  typographic craft (true counters, optical overshoot, kerned
  pairs) that no hand-coded path table can match, and an
  outlined font needs no installed font at render time. The
  big brands draw/customise their wordmarks in-house; this
  harness starts from a real geometric font and customises
  1–3 letters on the outlines as the closest honest equivalent.
  `core/WORDMARK-SYSTEM.md` and `core/research/wordmarks/
  MEASUREMENTS.md` record the measured overshoot (~2% round,
  ~3% pointed) that the font already carries.
- Kerning starts from the font's GPOS table, then is finished
  by manual optical kerning: equal *felt* negative space per
  pair (round-to-round tighter, flat-to-round looser), checked
  at 64px and 32px lockup heights. Tracking `-0.025em`. Space
  by equal area, not equal gaps. Record pair adjustments in
  `authorship-trail.json` (`scripts/authorship-trail.mjs`).
- **Custom letterform requirement.** Modify 1–3 letters so the
  name is ownable — terminal cut, joined pair, or
  negative-space interaction — tied to the locked concept
  sentence and feeling profile. Apply modifications to the
  outlined glyphs (boolean cut/join on filled paths); never
  hand-write letter paths, never raw `<text>`. Check the font
  licence permits logo use + outline modification (bundled
  fonts are OFL 1.1) and record font/weight/licence/each
  modification in `authorship-trail.json`. An unmodified typed
  wordmark is copyable — anyone can nearly reproduce it — and
  is not a finished lockup (Stage 6 gate 12).
- **Negative-space letter-pair search.** Before locking the
  wordmark, search every adjacent letter pair (both cases) for
  a hidden second reading tied to meaning (FedEx E–x arrow);
  adjust spacing/terminals to sharpen a real find. Score
  discoverability (second look, impossible to unsee) in
  `scores.json`. `references/construction-and-optical-craft.md` §3–§4.
- Case is a brand decision: lowercase reads approachable
  (Google, Stripe, Airbnb), all caps reads authoritative
  (IBM, NASA). Choose it in the brief; the generator renders
  the name exactly as given.
- Multi-scale simplification: at 512px the lockup keeps
  full detail; at 64px hairlines under 2px are removed; at
  16px the lockup is not used — the standalone mark is.

## 5. Scale, Export & Accessibility
- Sizes: verify the lockup at 32px height (navbar scale) and
  64px height (hero/header scale) on both light and dark.
- PNG exports: `@4x` (256px height, proportional width,
  transparent background) `lockup-horizontal-light.png` and
  `lockup-horizontal-dark.png` in `dist/brand/`.
- File size: each lockup SVG under 15 KB, target under 8 KB.
- Accessibility: every lockup SVG carries `role="img"`,
  a first-child `<title>`, and an `aria-label` naming the
  brand and the variant. Wordmark ink contrast >= 12:1 on
  its intended background (checked by `verify-brand.mjs`).
- Anti-clipping verification: via `getBBox()`, the rightmost
  wordmark path must not exceed `viewBox.width - 8`, and
  left/right margins must balance within 10%. A long name
  that clips is a width bug — recompute `W`, never shrink
  the wordmark to fit a fixed width.

## 6. Deliverables & File Naming
- `mark-light.svg`, `mark-dark.svg`, `mark-mono.svg`
  (`viewBox="0 0 64 64"` or `512 512`).
- `lockup-horizontal-light.svg`, `lockup-horizontal-dark.svg`,
  `lockup-horizontal-mono.svg` (`viewBox="0 0 <W> 64"`).
- `lockup-horizontal-light.png`, `lockup-horizontal-dark.png`
  (@4x, 256px height, transparent, in `dist/brand/`).
- The 6 SVG files are the mandatory default. The legacy
  `logo-light.svg` / `logo-dark.svg` / `logo-mono.svg` files
  are kept for compatibility and do not replace them.
- Every file is verified by `scripts/lint-svg.sh` and
  `node verification/verify-brand.mjs --target <dir>` before
  the task is finished.

## 7. Bans & Failure Modes
- Never raw `<text>` in a lockup SVG. `lint-svg.sh` rejects it.
- Never a fixed 240px viewBox width for a name longer than
  the starter "BRAND". Compute `W` per name.
- Never shrink, squish, or letter-space a wordmark to fit a
  fixed width. Recompute the width instead.
- Never a wordmark in a different weight, tracking, or
  geometry than the one in section 4 for the same brand.
- Never hand-drawn `<path>` letterforms for a brand name.
  `scripts/wordmark.py` output fails `verify-logo.mjs`
  gate 8 (no counter holes) and must not ship.
- Never an emblem in the lockup that differs from the
  standalone mark. One emblem, six files.
- Never claim the lockup is done without the `getBBox()`
  anti-clipping check passing in `verify-brand.mjs`.

## 8. Wordmark System (famous-company lessons)
Wordmark-first is the default generation path; combination second;
lettermark only >12–15 chars/initials spoken; emblem only badge
contexts; symbol-only gated on >=80% measured recognition, else a
labelled future state with pairing plan. Search the name first
(`scripts/name-analysis.mjs`). Customise 1–2 letters from the ranked
menu in `references/wordmark-system.md` §2 via
`outline-text.mjs --customise`; reject typed-font output by
font-typing distance (`scripts/score-distinctiveness.mjs`, gate 14).
Case/tracking/weight/construction are feeling controls — generate
contrasting options. Derive the compact symbol from a wordmark
letter. Lockup division: symbol=feeling/colour/action,
wordmark=identification; colour in one place or unified.
