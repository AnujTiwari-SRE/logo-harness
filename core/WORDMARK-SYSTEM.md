# Wordmark System — How Big Brands Do It, and What This Harness Enforces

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
therefore never ships a wordmark set in a retail font and never
uses live `<text>` — every letter is a custom geometric `<path>`
drawn by `scripts/wordmark.py`.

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
  overshoot cap height and baseline by **1.5% of cap height**
  (0.4 units on the 26px cap; 1–3% is the published range,
  Karow recommends 3% for `O`). Pointed letters (`A`, `V`,
  `W`, `Y`) overshoot by **~3%** (0.8 units; Karow: 5% for `A`).
  Flat letters (`H`, `E`, `T`, `I`) sit exactly on the lines.
  Never measure cap height from an `O`.
- **Stroke contrast.** Horizontal bars are **88% of vertical
  stems** (3.4px stem takes a 2.99px bar; 3.6px stem takes a
  3.17px bar). Thin strokes disappear faster than bold ones,
  so they also get extra air around them.
- **Round bearings.** Round letters take **tighter side
  bearings** than flat ones — a round shape next to a stem
  reads as a bigger gap than the same measured gap between
  two stems, because the curve pulls away from the line.
- **Spacing is judged by equal area, not equal gaps.** Set
  tracking first, then kern by eye until the areas between
  letters feel equal. A wordmark that reads as one unit at
  400% zoom and at 10% zoom is correctly spaced.
- **X-height governs small-size legibility.** This harness
  uses a large x-height (20px on a 26px cap, 77%): lowercase
  names stay readable at navbar size, where cap height alone
  would fail. Cap height governs impact; x-height governs
  reading comfort.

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

All pairs live in `scripts/wordmark.py` (`KERN`) and are applied
by the generator. A pair not in the table takes the default
tracking. Add a pair to the table with a reason; never nudge a
single wordmark by hand and leave the table stale.

## 5. Case strategy (a brand decision, not an accident)

| Case | Signals | Examples |
| --- | --- | --- |
| All lowercase | Approachable, modern, friendly | Google, Stripe, Airbnb, Uber |
| All caps | Authority, heritage, institutional | IBM, NASA, Vogue |
| Mixed case | Conventional readability | Most B2B / devtools |

The generator renders the name exactly as given, so the case is
chosen in the brief (`skills/brand-brief`), not in the SVG.
Lowercase is the default for consumer and devtool brands.

## 6. Two masters, not one drawing scaled everywhere

- **Standard master** (default): 64px reference height, tracking
  `-0.025em`, stem 3.4px. Used above ~120px wide.
- **Small master** (`--small`): tracking `0`, stem 3.6px, bars
  3.17px. Looser spacing and heavier hairlines, for lockups
  shown under ~120px wide (navbar, mobile header). Generated
  by `python3 scripts/wordmark.py --name <Name> --variant <v>
  --small --out lockup-horizontal-<v>-small.svg`.

## 7. Name length — when a wordmark stops working

A wordmark is strongest for short, distinctive names (Google,
FedEx, Visa, Sony — three syllables or fewer). Names beyond
roughly **10–12 characters** fight gravity in a lockup: the
wordmark becomes illegible in small square spaces. For a long
name, shorten the wordmark (an accepted abbreviation, if the
brand has one) or lean on the abstract symbol — never compress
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

## Sources

- webiano.digital — "Wordmark" (process, specifications, mistakes)
- logoheritage.com — "Famous Logo Fonts" (Google/Product Sans,
  Coca-Cola/Spencerian, IBM/City Medium, Netflix Sans, Cereal)
- ebaqdesign.com — "Best Tech Logos" (Stripe, Airbnb Bélo, Uber)
- claudeskills.info — "logo-design" (mark architectures, registers)
- brainy.ink — "Wordmark vs Lettermark Logos" (four decision signals)
- en.wikipedia.org — "Overshoot (typography)" (1–3%, Karow 3%/5%)
- university2u.com — "Letterforms and the history of type"
  (overshoot 1.5% worked example)
- logodesign.net — "Optical Adjustments in Logo Design"
- lettercrafted.com — "Text Logo Design" (kerning pairs, blur test)
