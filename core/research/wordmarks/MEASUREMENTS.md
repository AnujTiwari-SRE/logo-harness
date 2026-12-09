# Wordmark measurements — real wordmarks vs the harness

Measured 9 Dec 2026, after the wordmark research was criticised for
quoting rules of thumb (1.5% overshoot, 88% bars, kerning pairs) without
measuring anything. This file is the correction: every harness number
below traces to a file in this directory, measured with
`scripts/measure-wordmark.py`. Re-run it with
`python3 scripts/measure-wordmark.py` (add `--explore` to see the
letter boxes, `--json` for machine-readable output).

## Sources

All four files are public-domain text logos from Wikimedia Commons,
downloaded 9 Dec 2026 exactly as served and kept byte-identical as
measurement references. They are trademarks of their owners and are
**not** brand assets — they are never linted, never shipped in a kit,
and never rendered as output (see `core/research/.research-only`).

| File | Brand | Commons file | Downloaded from |
| --- | --- | --- | --- |
| `google-2015-logo.svg` | Google | `Google 2015 logo.svg` (272×92, 1,906 B) | `upload.wikimedia.org/wikipedia/commons/2/2f/Google_2015_logo.svg` |
| `netflix-2015-logo.svg` | Netflix | `Netflix 2015 logo.svg` (1,024×277, 1,118 B) | `upload.wikimedia.org/wikipedia/commons/0/08/Netflix_2015_logo.svg` |
| `stripe-2016-logo.svg` | Stripe | `Stripe Logo, revised 2016.svg` (468×222, 1,876 B) | `upload.wikimedia.org/wikipedia/commons/b/ba/Stripe_Logo%2C_revised_2016.svg` |
| `airbnb-belo-logo.svg` | Airbnb | `Airbnb Logo Bélo.svg` (320×100, 3,485 B) | `upload.wikimedia.org/wikipedia/commons/6/69/Airbnb_Logo_B%C3%A9lo.svg` |

MD5 (of the files as stored here): Google `e99543bb86794e15928d03e9b41bb3c8`,
Netflix `6dbba458959d4ce1edd2f5b3ab3ae13b`, Stripe
`53269da079232d35ffe9faea4b34df64`, Airbnb
`2a1a6c94fd154fff6afe235cf73ecbba`.

## Method

`scripts/measure-wordmark.py` parses each SVG's path data (M/L/H/V/C/
S/Q/T/A, absolute and relative, plus `<rect>`, `<polygon>`, `<circle>`,
`<ellipse>` — Stripe draws its `i` as a `<rect>` stem and a `<polygon>`
dot), samples curves, and splits the outlines into letters left to
right. A letter's counter or dot is a subpath inside the letter's
x-range, so subpaths merge into the current letter until one starts at
or beyond the letter's right edge. Values are reported as % of cap
height (flat-top letters: `l`, `E`/`T`/`F`/`I`, `i` stem) or, for
lowercase-only words, % of x-height. Overshoot is the round letter's
extent past the flat reference line; stem width is the bbox width of a
pure stem (`l`, `i`, `I`); bar thickness is the distance between the
horizontal straight edges of a bar; gaps are the white space between
adjacent letter bboxes.

The harness's own lockups are stroked centerlines, so they are measured
the same way after expanding each letter's bbox by half the stroke
(1.7 units) — the visual extent. Two letters are reported as
overlapping only when their sampled centerlines come closer than the
stroke width (3.4 units); a negative bbox gap alone is not an overlap
when the strokes face each other at different heights (e.g. `s` next
to `t`).

## Google — `Google` (Product Sans, 2015)

Cap height 65.0 (`l`, y 3.00–68.00). Baseline 68.00.

| Quantity | Measured | Harness (before) |
| --- | --- | --- |
| x-height | 41.64 = **64.1% of cap** | 20/26 = 76.9% |
| Round overshoot, bottom (`o`) | **2.09% of cap** | 1.5% |
| Round overshoot, top (`e`) | **2.11% of cap** | 1.5% |
| Round overshoot, `G` top / bottom | 3.89% / 2.08% of cap | 1.5% |
| Stem width (`l`) | **14.62% of cap** | 3.4/26 = 13.1% |
| `G` bar thickness vs stem | 9.4 / 9.5 = **98.9%** | 88% |
| `g` descender | 32.66% of cap | 6/26 = 23.1% |
| Pair gaps (% of cap) | Go 5.82, oo 5.38, og 5.35, gl 8.85*, le 6.29 | — |
| Letter widths (% of cap) | G 103.3, o 68.5, g 65.4, l 14.6, e 62.9 | — |

\* The `gl` gap is measured from the `g` tail's rightmost point; the
bowl-to-`l` gap is larger. Round–round gaps (oo 5.38%) run ~0.9% of cap
tighter than flat–round gaps (le 6.29%) — the round-letter tightening
is real but about half the harness's old −0.5 units.

## Stripe — `stripe` (2016 wordmark, lowercase)

x-height 87.5 (`i` stem, y 69.3–156.8). No capitals exist in the word;
`t` ascends to 124.8% of x-height.

| Quantity | Measured | Harness (before) |
| --- | --- | --- |
| Round overshoot, top (`e`, `s`) | **1.94% of x-height** | 1.5% of cap |
| Round overshoot, bottom (`s`, `e`) | 2.06% / 1.94% of x-height | 1.5% of cap |
| Stem width (`i`) | **28.69% of x-height** | 3.4/20 = 17% of x-height |
| `t` crossbar vs stem | 21.3 / 25.1 = **84.9%** | 88% |
| `e` crossbar vs stem | 18.4 / 25.1 = **73.3%** | 88% |
| `p` descender | 33.14% of x-height | 6/20 = 30% of x-height |
| Pair gaps (% of x-height) | st 5.6, tr 9.03, ri 6.97, ip 10.63, pe 5.14 | — |
| Letter widths (% of x-height) | s 72.6, t 49.6, r 50.3, i 28.7, p 88.0, e 84.9 | — |

Note: the `i` dot is a slanted parallelogram (`<polygon>`), not a
circle — the diagonal-cut dot is part of the wordmark's character, not
a rendering error.

## Airbnb — `airbnb` (Bélo lockup, 2014)

The file holds the Bélo symbol plus the wordmark; group 0 (the symbol)
is excluded. x-height 37.7 (`i` stem, y 36.8–74.4). `b` ascends to
148.0% of x-height.

| Quantity | Measured | Harness (before) |
| --- | --- | --- |
| Round overshoot, top (`a`, `n` arch) | **2.65% of x-height** | 1.5% of cap |
| Round overshoot, bottom (`a`) | **2.39% of x-height** | 1.5% of cap |
| Stem width (`i`) | **25.46% of x-height** | 3.4/20 = 17% of x-height |
| Pair gaps (% of x-height) | ai 11.41, ir 11.41, rb 10.34, bn 10.61, nb 13.26 | — |
| Letter widths (% of x-height) | a 102.4, i 34.5, r 60.0, b 102.4, n 91.3 | — |

Airbnb's wordmark is a version of Circular (a licensed font, later
Cereal) — a real counter-example to the research claim that a strong
wordmark is "rarely a typed font". The harness keeps the
drawn-lettering rule for its own generator, but the claim in
`core/WORDMARK-SYSTEM.md` now records this exception instead of
pretending it does not exist.

## Netflix — `NETFLIX` (all caps) — anomalous, do not calibrate from it

Tops align exactly at y=0, but bottoms range 239.72 (`F`) to 276.74
(`N`, `X`) — a 13% spread, with each letter's bottom edge sloping.
This file has no single cap height or baseline, so no overshoot is
calibrated from it. Two candidate explanations (a curved baseline in
the original, or an imperfect extraction) could not be separated from
the file alone. Only within-letter ratios are used:

| Quantity | Measured | Harness (before) |
| --- | --- | --- |
| `E` top bar vs `I` stem | 43.24 / 42.43 = **101.9%** | 88% |
| Stem width (`I`) | 16.61% of `E` height | 3.4/26 = 13.1% of cap |
| Pair gaps (% of `E` height) | NE 16.4, ET 10.9, TF 10.9, FL 10.58, LI 14.29, IX 12.38 | — |

## What the measurements changed in the harness

All changes are in `scripts/wordmark.py` (plus `verification/
verify-brand.mjs` and the docs that state the numbers). Starter
lockups were regenerated and the gate re-run; see the commit message
for the full list.

| Harness number | Before | After | Evidence |
| --- | --- | --- | --- |
| Round overshoot | 0.4 units (1.5% of cap) | **0.5 units (1.9% of cap)** | Google 2.09–2.11%, Stripe ~2.0% of x-height, Airbnb ~2.5% of x-height |
| Horizontal bars | 88% of stems, all bars | **Terminal bars 100%, crossbars 88%** | Google G bar 98.9%, Netflix E bar 101.9% vs Stripe t bar 84.9%, e bar 73.3% |
| Round-letter tightening | −0.5 units | **−0.25 units** | Google round–round gaps ~0.9% of cap tighter than flat gaps |
| Glyph advances | advance < visual width for most glyphs | **advance = centerline width + 4.8** (0.7 units visual side bearing) | Shipped `BRAND` starter letters overlapped by up to 2.05 units (B→R −1.54, R→A −2.05, A→N −0.05, N→D −0.05, measured in the starter file) |
| Lowercase stem tops (`i j u v w x y z`) | tops at local y=11, 5 units below the x-height | **tops at local y=6 (x-height)** | Real `i` spans the full x-height (Stripe, Airbnb); the harness `i` spanned 75% of it |
| `G` bowl | circle r=10.4, 2.6 units short of cap/baseline | **ellipse rx=10.4, ry=13.5, full cap height** | Real `G` is taller than cap (Google 68.88 vs 65); the harness `G` was 20.96 tall on a 26 cap |
| `e`/`c` curves | top peaked at local y≈8.0, bottom ≈24.0 | **top 5.58, bottom 26.42** | Bowl letters must reach the x-height lines like `o` (5.5–26.5) |
| `s`/`S` curves | `s` top 7.83, `S` top 2.45 | **`s` 5.4–26.5, `S` −0.43–26.6** | Same shortfall as `e`/`c`, measured the same way |
| `n`/`h` arches | `n` arch peaked at local y=4 (7.7% overshoot) | **spring at 12.5, peak 5.5** | Arch overshoot must match the round overshoot (0.5), not 2.0 |
| `r` arch spring | sprang from y=11, peaked ~7.1 | **springs from 9.5, peaks ~5.7** | Same 1.1-unit shortfall as the other lowercase tops |
| `X`/`x` | no overshoot (apexes exactly on the lines) | **−0.8/26.8 (caps), 5.5/26.5 (lowercase)** | `A`/`V`/`W`/`Y` already overshoot 0.8; `X`/`x` were the exception |
| Glyph centring | `S`, `s`, `3`, `8`, bowl letters lopsided in their advance | **shifted to centre the visual extent** | `S` followed by `a` overlapped by 1.15 units in a `Sassy` lockup (min centreline distance 2.66 < stroke 3.4) |
| `T` bar / `O` / `Q` / `0` | bars/ellipses started at x=0–1, overhanging the advance | **shifted right so the left visual bearing is +0.3** | `E`→`T` gap was −0.05 in a `NETFLIX` lockup |

After the corrections, nine test lockups (`Google`, `stripe`,
`NETFLIX`, `BRAND`, `airbnb`, `Sassy`, `Wexra`, `CoveStack`,
`frontend-ui-harness`) were re-measured: every pair's sampled
centreline distance exceeds the 3.4-unit stroke width (no overlaps),
visual gaps run 0.2–2.95 units, and round letters overshoot 0.5 units
past the cap/baseline lines.

## What was deliberately not changed

- **X-height 20/26 (77%).** Google measures 64.1% of cap. The
  harness keeps 77% as a deliberate small-size legibility choice, not
  as a measurement — it is now recorded as a choice, not a fact.
- **Stem weight 3.4/26 (13.1% of cap).** Measured stems are heavier
  (Google 14.6%, Netflix 16.6% of cap; Stripe 28.7%, Airbnb 25.5% of
  x-height). The harness stays lighter by design; the small master
  (3.6) is the heavier option.
- **Tracking −0.025em.** Real gaps are looser (Google 5.4–6.3% of
  cap; Airbnb 10–13% of x-height). The harness keeps tight tracking
  as its display style; the advance fix is what stops the overlap,
  not looser tracking.
- **Pointed overshoot ~3% (0.8 units).** No pointed cap letter could
  be measured cleanly (Netflix `X` sits in the anomalous file;
  Google has no pointed caps). Karow's 5% for `A` is still a
  second-hand citation, not a measurement. The 0.8 value is kept
  and flagged here as unmeasured.

## Still unvalidated

- The `KERN` pair table (`AV`, `To`, `Wa`, `Yo`, `Fo`, …). None of
  the four measured wordmarks contains any of those pairs, so the
  table is still untested — what the measurements validate is the
  general tracking level and the round-letter tightening direction,
  not the table itself.
- Pointed-letter overshoot (see above).
- The monogram ban: the research still routes around the tension
  that long names work better as lettermarks (HP, PwC). No new
  evidence was gathered on this; the ban stands as a product rule,
  not a measured conclusion.
