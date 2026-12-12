# Wordmark System — How Big Brands Do It, and What This Harness Enforces

> **Current law lives in `references/wordmark-system.md`**
> (famous-company research, 12 Dec 2026): wordmark-first
> default, symbol-only gated on >= 80% measured recognition,
> 1–2 letter customisations on real font outlines
> (`scripts/outline-text.mjs`), font-typing distance > 0.
> `scripts/wordmark.py` is deprecated — its hand-drawn stick
> letters fail verify-logo gate 8. This file is kept for its
> measured letterform data (section 3, section 9); where it
> prescribes the old generator, the reference above wins.

A wordmark (logotype) is the brand name rendered in distinctive
typography, with no separate pictorial symbol. The name itself is
the asset: every exposure reinforces it. That is why the wordmark
gets the strictest rules in this harness.

## 1. What the big brands actually do

Three kinds of logotype exist, and the biggest brands mix two of
them — a drawn wordmark for the logo, and a custom or licensed
family for everything else:

- **Lettering** — letters drawn once, for one specific word.
  Coca-Cola is Spencerian hand lettering, not a typeface; there
  is no matching lowercase `q` because nobody ever needed one.
- **Licensed font** — a retail typeface, sometimes adjusted.
  Microsoft and eBay ship retail fonts. IBM started on City
  Medium (1956) and Paul Rand redrew the letters so far that
  calling the logo "City Medium" is only half right.
- **Custom (proprietary) typeface** — a full alphabet built for
  one company and not sold to the public. Google drew Product
  Sans in-house for the 2015 wordmark (after Baskerville, then
  Catull) and later expanded it into Google Sans. Airbnb built
  Cereal; Netflix built Netflix Sans; Uber built its own face
  for the 2018 black wordmark. Stripe's bold lowercase purple
  wordmark is the whole identity — the colour became the brand.

The pattern: **a strong wordmark is rarely just a font with the
name typed out.** It is drawn or heavily modified lettering, with
adjusted spacing, custom details, and optical corrections that
make it ownable, legible, and consistent. An unmodified popular
typeface produces a mark that looks generic, is hard to register
as a trademark, and is easy for anyone to imitate. This harness
therefore never ships a wordmark typed in a retail font and never
uses live `<text>` — every letter is a real font outline
(`scripts/outline-text.mjs`, bundled OFL fonts) with 1–2 letters
custom-modified, measured by font-typing distance.

Exception, measured: Airbnb's 2014 wordmark is a version of
Circular — a licensed font, not drawn lettering — so the rule above
is a harness choice, not a universal law. See
`core/research/wordmarks/MEASUREMENTS.md`.

## 2. The five-step process (every wordmark, every time)

1. **Explore type directions.** Set the name in dozens of
   typefaces to find promising structures. This harness fixes
   one direction — Bold geometric sans — and the generator is
   the sketchbook for it.
2. **Draw custom letterforms.** Adjust stroke contrast,
   terminals, and proportions for the exact word. One signature
   detail (a cut, a ligature, a terminal shape) is added once
   and repeated at most twice — the best tricks are felt, not
   seen.
3. **Kern every letter pair manually.** Default font spacing is
   designed for running text, not for one fixed word. Track
   first (`-0.025em` here), then kern the pairs in section 4.
4. **Apply optical corrections.** Round and pointed letters
   overshoot; horizontal bars are thinner; round letters take
   tighter bearings. Numbers are in section 3.
5. **Test at extreme sizes.** From ~16px on screen to large
   signage, in single colour, reversed, and low-resolution.
   Small sizes get a separate master (section 6), not a scaled
   copy of the big one.

## 3. Optical corrections — the numbers

- **Overshoot.** A curve touches a line at one point, so a
  circle drawn exactly to the height of an `H` looks smaller.
  Round letters (`O`, `C`, `G`, `S`, `o`, `e`, `a`, `0`, `8`)
  overshoot cap height and baseline by **~2% of cap height**
  (0.5 units on the 26px cap; measured: Google 2.09–2.11%,
  Stripe ~2.0% of x-height, Airbnb ~2.5% of x-height — see
  `core/research/wordmarks/MEASUREMENTS.md`). Pointed letters
  (`A`, `V`, `W`, `X`, `Y`) overshoot by **~3%** (0.8 units;
  Karow: 5% for `A` — still unverified, no pointed cap letter
  could be measured cleanly). Flat letters (`H`, `E`, `T`, `I`)
  sit exactly on the lines. Never measure cap height from an `O`.
- **Stroke contrast.** Terminal bars (the top bar of `T`/`7`,
  the arms of `E`/`F`, the `G` spur) carry the **full stem**;
  crossbars (`A`, `E`/`F`/`H` middle bars, `e`, `t`, `f`) are
  **88% of vertical stems** (3.4px stem takes a 2.99px
  crossbar; 3.6px stem takes a 3.17px crossbar). Measured:
  terminal bars ~100% of stems (Google `G` 99%, Netflix `E`
  102%), crossbars 73–85% (Stripe `t` 85%, `e` 73%). Thin
  strokes disappear faster than bold ones, so they also get
  extra air around them.
- **Round bearings.** Round letters take **tighter side
  bearings** than flat ones — a round shape next to a stem
  reads as a bigger gap than the same measured gap between
  two stems, because the curve pulls away from the line.
  Measured: round–round gaps run ~0.9% of cap tighter than
  flat gaps (Google `oo` 5.38% vs `le` 6.29%), so the generator
  tightens round letters by 0.25 units.
- **Advances must cover the stroke.** Every glyph's advance
  covers its visual width (centreline width + stroke) plus
  ~0.7 units of visual side bearing per side. The old advances
  did not — the shipped `BRAND` starter's letters overlapped
  by up to 2.05 units. Measure the gap, don't assume it.
- **Spacing is judged by equal area, not equal gaps.** Set
  tracking first, then kern by eye until the areas between
  letters feel equal. A wordmark that reads as one unit at
  400% zoom and at 10% zoom is correctly spaced.
- **X-height governs small-size legibility.** This harness
  uses a large x-height (20px on a 26px cap, 77%): lowercase
  names stay readable at navbar size, where cap height alone
  would fail. Measured Google is 64.1% — the harness keeps
  77% as a deliberate choice, not a measurement. Cap height
  governs impact; x-height governs reading comfort.

## 4. Kerning pairs (fixed, never auto-kerned)

| Pair | Close by | Why |
| --- | --- | --- |
| `AV`, `VA`, `AW` | 2.0 / 2.0 / 1.5 | Pointed letters tuck under each other |
| `To`, `Ta`, `Te`, `Ty` | 2.0 / 2.0 / 1.5 / 1.5 | `T` overhangs round lowercase |
| `Wa`, `We`, `Wo`, `Yo`, `Fo` | 1.5 | Round lowercase tucks under the diagonal |
| `AT`, `VT`, `LT`, `LV`, `LW`, `LY` | 1.0 | Flat/pointed stems close the gap |
| `PA`, `Po`, `Pa`, `Ja`, `Jo` | 1.0 | Bowl leaves open space on the right |
| `fi`, `fl` | 1.5 / 1.0 | Ascenders interlock |
| `rn`, `rm` | 0.5 | `r` shoulder leaves a gap |

Pairs are kerned by hand on the outlined wordmark until the
white areas feel equal; the table above is the starting
reference. Never nudge a single wordmark by hand and leave
the reasoning unrecorded — log it in the authorship trail.

The table itself is unvalidated: none of the four measured
wordmarks contains any of these pairs, so what the measurements
support is the general tracking level and the round-tightening
direction, not the individual values. See
`core/research/wordmarks/MEASUREMENTS.md`.

## 5. Case strategy (a brand decision, not an accident)

| Case | Signals | Examples |
| --- | --- | --- |
| All lowercase | Approachable, modern, friendly | Google, Stripe, Airbnb, Uber |
| All caps | Authority, heritage, institutional | IBM, NASA, Vogue |
| Mixed case | Conventional readability | Most B2B / devtools |

Case is chosen in the brief (`wordmarkControls`, a feeling
control), not improvised in the SVG. Lowercase reads
friendlier; caps read as authority (Xu et al. 2017).

## 6. Two masters, not one drawing scaled everywhere

- **Standard master** (default): 64px reference height, tracking
  `-0.025em`, stem 3.4px. Used above ~120px wide.
- **Small-size variant**: looser spacing and heavier hairlines
  for lockups shown under ~120px wide, and a designed
  favicon-simplified mark (thicker strokes, fewer details) in
  the export bundle. Never one drawing scaled everywhere.

## 7. Name length — when a wordmark stops working

A wordmark is strongest for short, distinctive names (Google,
FedEx, Visa, Sony — three syllables or fewer). Names beyond
roughly **10–12 characters** fight gravity in a lockup: the
wordmark becomes illegible in small square spaces. For a long
name, shorten the wordmark (an accepted abbreviation, if the
brand has one) or lean on the compact letter symbol — never compress
the brand into initials, and never shrink the wordmark to fit
a fixed width. The dynamic `viewBox` width in `core/GRID-SYSTEM.md`
section 4 is what absorbs length, not the letters.

## 8. Guidelines spec (what a brand guide must state)

| Specification | Rule |
| --- | --- |
| Clear space | Height of the lowercase `o` on all sides |
| Minimum size | 120px wide on screen (standard master); 80px wide (small master); 24mm in print |
| Colour versions | Full colour, single colour, black, reversed white |
| File formats | Outlined vector SVG (never live text in a font) |
| Misuse | No stretching, outlines, shadows, retyping, or recolouring |

## 9. Measured against real wordmarks

The numbers in section 3 used to be quoted from articles. On
9 Dec 2026 they were measured against four real wordmark SVGs
(Google 2015, Netflix 2015, Stripe 2016, Airbnb Bélo) with
`scripts/measure-wordmark.py`, and the generator was corrected
where the measurements disagreed — overshoot 1.5% → ~2%,
terminal bars 88% → 100%, advances widened so the shipped
`BRAND` starter's letters stop overlapping, and eight lowercase
glyphs redrawn to reach the x-height. The full tables, the
Netflix anomaly, and what is still unvalidated are in
`core/research/wordmarks/MEASUREMENTS.md`.

## Sources

- `core/research/wordmarks/MEASUREMENTS.md` — Google / Stripe /
  Airbnb / Netflix wordmarks measured 9 Dec 2026 (sources and
  MD5s in the file)
- webiano.digital — "Wordmark" (process, specifications, mistakes)
- logoheritage.com — "Famous Logo Fonts" (Google/Product Sans,
  Coca-Cola/Spencerian, IBM/City Medium, Netflix Sans, Cereal)
- ebaqdesign.com — "Best Tech Logos" (Stripe, Airbnb Bélo, Uber)
- claudeskills.info — "logo-design" (mark architectures, registers)
- brainy.ink — "Wordmark vs Lettermark Logos" (four decision signals)
- en.wikipedia.org — "Overshoot (typography)" (1–3%, Karow 3%/5%)
- university2u.com — "Letterforms and the history of type"
  (overshoot worked example — the harness now uses the measured
  ~2%, see section 9)
- logodesign.net — "Optical Adjustments in Logo Design"
- lettercrafted.com — "Text Logo Design" (kerning pairs, blur test)
