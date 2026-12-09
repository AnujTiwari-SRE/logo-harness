# 03 — Horizontal Wordmark Lockup

This blueprint is a complete master prompt for one kind of mark.
Load it through `core/blueprints/ROUTER.md` and follow it in
order. It is self-contained: viewBox, grid, palette, construction,
scale, accessibility, and bans are all specified here, so an agent
never has to guess a coordinate or invent a rule. It also carries
the v2 refinements: G2 squircle geometry, rim-light depth where
allowed, negative-space carving, custom geometric wordmarks, and
multi-scale simplification.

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
  optical gap `14px`; wordmark starts at `x=78`.
- Exact width formula: `W = 16 + 48 + 14 + wordmarkAdvanceWidth
  + 16` (`94 + wordmarkAdvanceWidth`), rounded to the nearest
  integer. `scripts/wordmark.py` computes `W` from the rightmost
  wordmark path coordinate plus half the stroke width plus 16px.
- Wordmark typography: ~26px cap height (cap top `y=19`,
  baseline `y=45`), ~20px x-height (lowercase top `y=25`),
  Bold geometric sans proportions, tight display tracking
  `-0.025em`, optically centred on the emblem centreline `y=32`.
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
- G2 squircle (app icons): backing uses the cubic-Bezier
  superellipse path in `core/GRID-SYSTEM.md` section 8, never
  an `rx` arc. Full-bleed template starts `M 114 0 L 398 0
  C 462 0 512 50 512 114 ...` and closes at `114 0`.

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
- Rim-light depth (v2): rim-light and gradients belong to
  `icon-master.svg` only. Lockups stay flat, no gradient,
  no filter, no drop shadow.
- Negative-space carve (v2): counters inside the emblem use
  `fill-rule="evenodd"` or a `<mask>` cutout, never a
  background-colour paint-over, so the mark inverts cleanly
  in the mono variant.

## 4. Construction & Letterform Guide
- Every letterform, hyphen, and punctuation mark is pure
  `<path>` vector geometry. Never raw `<text>` in a lockup:
  fonts fail or shift across machines without local font files.
- Build wordmarks with `scripts/wordmark.py`, which holds the
  geometric letterform table (a-z, A-Z, 0-9, `-`, `.`, `_`,
  `/`, `:`, space) and computes the dynamic `viewBox` width.
  A name with an unsupported character fails loudly there;
  add the glyph to the table, never fall back to `<text>`.
- Why drawn, not typed: the big brands draw their wordmarks.
  Google drew Product Sans in-house (2015); Coca-Cola is
  Spencerian hand lettering; IBM redrew City Medium; Airbnb
  built Cereal and Netflix built Netflix Sans. An unmodified
  retail font is generic, hard to protect, and easy to imitate.
- Stem thickness `~3.4px` on the 64px height, stroke-linecap
  and linejoin round, fill none on wordmark paths. Terminal
  bars carry the full stem; crossbars are 88% of vertical
  stems (2.99px on a 3.4px stem; 3.17px on a 3.6px
  small-master stem).
- Overshoot: round letters (`O`, `C`, `G`, `S`, `o`, `e`, `a`)
  overshoot cap height and baseline by ~2% (0.5 units on the
  26px cap, measured — see `core/research/wordmarks/
  MEASUREMENTS.md`); pointed letters (`A`, `V`, `W`, `X`,
  `Y`) by ~3% (0.8 units). Flat letters sit exactly on the
  lines.
- Kerning: track first (`-0.025em`), then the fixed pairs in
  `scripts/wordmark.py` (`KERN`): `AV`/`VA` close by 2.0,
  `To`/`Ta` by 2.0, `Wa`/`We`/`Wo`/`Yo`/`Fo` by 1.5, `AT`/`VT`/
  `LT` by 1.0, `fi` by 1.5. Space by equal area, not equal gaps.
- Clean circular dots on `i`/`j` (2px radius circles, centred
  on the stem axis). Balanced `-` hyphen at the x-height
  midline. Rounded or crisp geometric terminals matching the
  emblem's corner radius — never a mix of both in one wordmark.
- One signature detail: add one ownable custom move (a cut, a
  ligature, a terminal shape) once, repeat it at most twice.
  The best tricks are felt, not seen.
- Case is a brand decision: lowercase reads approachable
  (Google, Stripe, Airbnb), all caps reads authoritative
  (IBM, NASA). Choose it in the brief; the generator renders
  the name exactly as given.
- Two masters: standard above ~120px wide; small
  (`wordmark.py --small`, tracking `0`, stem 3.6px) below it.
  Small sizes get looser spacing and heavier hairlines, never
  a scaled copy of the big drawing.
- Multi-scale simplification (v2): at 512px the lockup keeps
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
- Never an emblem in the lockup that differs from the
  standalone mark. One emblem, six files.
- Never claim the lockup is done without the `getBBox()`
  anti-clipping check passing in `verify-brand.mjs`.
