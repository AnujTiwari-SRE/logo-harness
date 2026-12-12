---
name: asset-exporter
description: Stage 5 responsive-system export (bundle, brand-spec, construction diagram) and Stage 7 presentation, plus authorship-trail duties. Use after craft, before verify; present after verify passes.
---

# asset-exporter

## Pipeline position
Stages: 0 hydrate, 1 brief, 2 concepts, 3 diverge/eliminate,
4 architect+craft, **5 export (this skill)**, 6 verify,
**7 present (this skill)**. The deliverable is a responsive
*system*, not one file: detail, colour and the wordmark are
removed as size shrinks. The logo should convey the feeling,
the meaning and the brand identity — so the bundle carries its
own rationale (brief/concepts/scores/trail) next to the artwork,
and the presentation argues feeling before geometry.

## Stage 5 — Export the responsive bundle
Build with the full input set whenever the earlier stages
produced them (they should have — no brief, no drawing):

```bash
node scripts/export-icon-bundle.mjs \
  --mark <mark.svg> --mono <mark-mono.svg> --mark-dark <mark-dark.svg> \
  --name <Brand> --bg <hex|oklch(...)> --out <dir> \
  --brief brand-brief.json --concepts concepts.json \
  --scores scores.json --trail authorship-trail.json \
  --favicon-mark <simplified-mark.svg>
```

Outputs — the original 20 (preserved verbatim; old verify gates
depend on them): `mark.svg`, `mark-mono.svg`, `mark-dark.svg`,
`lockup-horizontal.svg` (+`-dark`, `-mono`),
`lockup-stacked.svg` (+`-dark`, `-mono`), `favicon.svg`
(+ 16/32 PNGs), `android-foreground/background/monochrome.svg`,
`icon-master.svg`, `ios-appstore-1024.png`, `mark-64/256.png`,
`proof-sheet.html`, `bundle.json`.

Plus the responsive system (additive):
- `wordmark-only.svg` (+`-dark`, `-mono`) — outlined via
  `scripts/outline-text.mjs --text` (real font outlines, cap
  29.67; never hand-drawn, never raw `<text>`).
- `mark-reversed.svg` — light-on-dark: the dark variant's own
  fills when `--mark-dark` is given, else mono geometry in
  `#F8FAFC` (the on-dark white; pure `#FFFFFF` fills fail
  verify-logo gate 2, the fake-cutout ban).
- `icon-dark.svg`, `icon-tinted.svg` (iOS tinted: greyscale
  mark, luminance remapped into a visible band, on dark),
  `icon-mono.svg` (Android themed: light mark on black) — all
  full-bleed 1024×1024, `rx=0`, zero `<filter>`, mark in the
  same 62% safe zone as `icon-master.svg`. The phone may
  recolour the mark; the silhouette must survive it.
- `favicon-simplified.svg` — the small-size variant is
  *designed*, not scaled: thicker strokes, fewer details,
  designed at 16px first (Stage 4 owes it via `--favicon-mark`).
  **Owed-warning:** without `--favicon-mark` the exporter ships
  the mono geometry as an explicit fallback, prints a warning,
  and records `faviconSimplified: "fallback-copy"` in
  `bundle.json` + `brand-spec.json`. That is a debt, not a
  deliverable — never present a fallback-copy bundle as final.
- `brand-spec.json` — delivery rules derived from the measured
  mark (below).
- `construction-diagram.svg` — mark on the 100-grid with
  19..81 span guides, shared axes, clear-space box, circles at
  the measured radii. Generated from measurement; no text.
- `presentation.html` — Stage 7 page (below), generated during
  export so the bundle is presentable as-is.
- Copies of `brand-brief.json`, `concepts.json`, `scores.json`,
  `authorship-trail.json` when provided. `bundle.json` gains
  fields (`faviconSimplified`, `responsive`, `minSizes`,
  `inputs`, …) and loses none.

Lockups remain real font outlines (Plus Jakarta Sans SemiBold;
horizontal cap 29.67 = 1.618:1, stacked cap 24 = 2.0:1).
`icon-master.svg` is a full-bleed opaque square; the mark
variant is chosen by CONTRAST against the background (a
luminance threshold fails on medium-teal). `ios-appstore-1024.png`
is rendered FROM `icon-master.svg`, never from the bare mark.
The proof sheet shows 16/32/64/256px on light, dark and 1-bit
surfaces, flipped, in the Android mask, lockups, iOS master.

## brand-spec.json — derived, not declared
- `clearSpace.unit = 0.25 × mark ink height` (100-grid units,
  measured ink bbox, arcs/curves sampled); `basis` states the
  derivation. Keep that much empty space on all sides.
- `minSizes`: `iconPx = clamp(ceil(16 × 3.5 / minStrokeU), 16, 64)`
  where `minStrokeU` is the thinnest explicit stroke-width, or
  for filled constructions the thinnest facet estimated as
  2·area/perimeter. `iconMm = iconPx × 25.4/96`;
  `lockupPx = max(70, iconPx × 3)`; `lockupMm` likewise. The
  formula and the measured `minStrokeU` are recorded in the file.
- `measuredRatios`: `markSpan`, `radii[]`, `strokeWidths[]`
  (arc-radii + stroke census of `mark.svg`, 100-grid units).
  Report actual ratios — golden-ratio justification theatre is
  forbidden; the grid is fitted after the drawing.
- `responsive`: `faviconSimplified` (`provided`|`fallback-copy`)
  + the variant file list. `feelingProfileTarget` and
  `conceptSentence` are carried through when brief/scores have them.

## Stage 7 — Present (after Stage 6 verify passes)
```bash
node scripts/present-brand.mjs --bundle <dir> [--out <presentation.html>]
```
Self-contained HTML (bundle SVGs inlined, no external resources,
no `<img>` to files) in Rand/Haviv order — conviction and
rationale, not a grid of options:
1. **Problem** — positioning/audience from `brand-brief.json`
   (explicit placeholder naming the debt if the brief is missing).
2. **Criteria** — feeling words, feeling profile target vs
   measured (from `scores.json`), archetype, anti-traits.
3. **Idea** — the one concept sentence. No sentence, no candidate.
4. **Mark** — light/dark/mono/reversed + appropriateness scores
   (appropriate/distinctive/simple/one-idea).
5. **System** — responsive family, favicon-simplified at actual
   16/32px, app-icon appearances, clear space, minimum sizes.
6. **Contexts** — app-icon grid among generic neighbours, avatar
   circle crop, signage bar, busy background, competitor line-up
   (placeholder tiles until real competitor marks are swapped in
   at equal height — say so, never fake a line-up).

Never invent rationale to fill a placeholder: a missing brief,
score or concept sentence is shown as still owed.

## Authorship-trail duties
The trail is the evidence that human creative choices made this
mark ownable. Keep it honest and current:
```bash
node scripts/authorship-trail.mjs init --brand <Name> --out authorship-trail.json
node scripts/authorship-trail.mjs add --file authorship-trail.json \
  --event <type> --detail <text> [--actor human|agent]
node scripts/authorship-trail.mjs show --file authorship-trail.json
```
- `init` at Stage 1 (brief); the file embeds the notice verbatim:
  unmodified AI/template output may be non-exclusive and hard to
  copyright/trademark; protection needs documented human creative
  choices; generic/shared elements are hard to register; run
  external knockout search (WIPO/USPTO) before finalising.
- Log as they happen: `brief-locked`, `concepts-generated`,
  `shortlist`, `selection`, `letterform-modification`,
  `screening`, `export`, `presentation` — with the real actor.
  Default actor is `agent`; pass `--actor human` only for choices
  a human actually made. Never backfill a human choice that did
  not happen.
- Pass `--trail` to the exporter so the bundle carries the record.
- The knockout search (WIPO/USPTO) is external and human-run:
  remind, never fake it, never claim trademark clearance.

## Platform packaging (unchanged duties)
- `bash scripts/export-icons.sh <dir>` (or `.ps1`) rasterises PNG
  sizes, favicon.ico, `site.webmanifest`, Linux `.desktop` paths;
  rasteriser order resvg, inkscape, rsvg-convert, magick, Node/
  Playwright fallback. Do not hand-rasterise with a new tool.
- `scripts/package-app-icons.sh` (or `.ps1`) builds the platform
  bundle (web, linux, apple, android, windows, extensions) from
  `icon-master.svg` + mono mark.
- Manifest `theme_color`/`background_color` come from the palette
  file, not a guess. Never export from a file that failed lint.
  Never upscale a 16px render to make a 512px file. Verify PNGs
  exist and are non-empty before handing off to vector-verify.
- Lockup PNGs @4x (256px height, transparent) into `dist/brand/`
  when lockup SVGs are present.

## Wordmark system export
Exporter emits compact-symbol (+dark/mono) derived from a wordmark
letter, future-state.svg + evolution.json (10-year simplification
path), and brand-spec `wordmarkSystem` + `evolution`. Pass
`--customisations` (or brief.customisations), `--distinctiveness`,
`--name-analysis` so the bundle carries its own evidence. No
customisations = typed-font warning, not a finished wordmark.
