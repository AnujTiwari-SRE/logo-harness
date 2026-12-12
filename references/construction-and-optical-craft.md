# Construction & Optical Craft — reference

How a locked concept becomes a clean, ownable mark. Read with
`references/feeling-meaning-identity.md` (why the mark should feel
the way it does) before Stage 4 (`skills/vector-architect`,
`skills/svg-crafter`) and again at Stage 6
(`skills/vector-verify`). This file states construction and
optical numbers; `references/grid-and-typography-rules.md` and
`references/vector-geometry-and-optical-rules.md` keep the house
grid, span, palette, and export numbers. Where they disagree on
*process* (concept first, grid after, actual ratios), this file
wins; where they state hard geometry (marks span `19..81` on the
100 grid, full-bleed 1024 icon `rx=0` no `<filter>`, hex paints,
mono `currentColor`, real font outlines), those rules stand.

Central requirement: **the logo should convey the feeling, the
meaning and the brand identity** — as appropriate feeling plus one
clear idea, not as a literal picture of the business. Sagi Haviv:
a good logo is appropriate, distinctive/memorable, and simple, and
"appropriate" is about feeling, not description — "it doesn't need
to say a whole lot." https://thefutur.com/content/the-3-rules-of-good-logo-design
Paul Rand: "A logo doesn't sell (directly), it identifies."
https://www.paulrand.design/writing/articles/1991-logos-flags-and-escutcheons.html
Meaning accrues through consistent use in the wider identity
system; loading the mark with symbolism to compensate for a thin
system only makes it complicated. One idea only.

## 1. Construction discipline

Construction serves the locked concept sentence and the brief's
feeling profile (`brand-brief.json`, validated by
`scripts/validate-brief.mjs`; concepts in `concepts.json`, gated
by `scripts/concept-ledger.mjs`). Geometry for its own sake —
clever circles with no concept — is a defect, however tidy.

- **Few repeated radii and stroke widths.** Build from a small
  set: ideally 2–3 distinct radii and 1–2 stroke/facet widths,
  reused everywhere. A new radius or width must earn its place
  (a taper, an optical correction); a mark with six near-equal
  radii reads as accident, not design.
- **Shared axes.** Centres, baselines, cap lines, and diagonal
  axes are shared across forms. If two curves look concentric,
  they are concentric — same centre, stated in the plan.
- **Tangent joins.** Where forms meet, they meet tangentially or
  at a deliberate, stated angle (house diagonals `45°`, isometric
  `30°`/`90°`). A near-tangent kink is a drafting error.
- **Boolean-unioned single paths.** Touching shapes that share a
  fill are unioned into one clean path; counters are true
  subtractions (`fill-rule="evenodd"`, `<mask>`, `<clipPath>`, or
  a boolean difference via `scripts/boolean-compile.mjs`), never
  a white/background-coloured shape painted over a fill. Negative
  space is 100% transparent in light, dark, and mono.
- **Anchors on intersections.** Path anchors sit where forms
  intersect, where curvature changes, or at extrema — not sprinkled
  along a curve. Fewer anchors, each doing work; delete empty
  groups, invisible nodes, and zero-area paths before export.
- **Grid fitted AFTER the concept.** Professionals sketch by eye
  from the concept, then regularise. Distinguish three grids:
  a *base grid* (before; controls unit/stroke), a *construction
  grid* (after; checks curves and alignment), and a *clear-space
  grid* (delivery). A construction grid drawn over a finished
  logo proves nothing about intent — anyone can fit circles
  afterwards. https://brainy.ink/paper/logo-grid-construction
  In this harness the house grid (100-grid, marks span `19..81`,
  base-unit steps) is the regularisation target, applied once the
  concept sketch exists — it does not generate the concept.
- **Golden-ratio theatre is forbidden.** Never justify a mark by
  claiming φ = 1.618 governs it, and never fit Fibonacci circles
  over a finished drawing as proof. **Report actual ratios**:
  the measured radii, widths, overlaps, and proportions of the
  mark as built (e.g. "radii 32 / 20 / 10, ratio 3.2 : 2 : 1;
  overlap 38% of diameter"). House proportions that happen to use
  1.618 (the horizontal lockup mark-height : cap-height) are
  reported as the measured house ratio they are, not as a law of
  beauty.

### Evidence, with numbers

- **Twitter bird (2012, Martin Grasser with Todd Waterbury /
  Angy Che).** "Crafted purely from three sets of overlapping
  circles" (Doug Bowman, Twitter). Measurement of the public
  vector: 13 circles in 3 sizes, radii 143 / 101 / 50.5 (ratios
  ~1 : 2 : 2.8), every curve on a circle within 0.5 units on a
  248-wide drawing; **none is golden ratio**. Sources disagree on
  circle count (13 measured vs 14/15 claimed); the transferable
  method is few repeated radii, shared axes, tangent joins, and
  readability at 16px. https://brainy.ink/paper/logo-grid-construction ;
  https://gridmakerpro.com/blog/famous-logos-shared-construction-grid/ ;
  reportedly 1,000+ variations explored:
  https://medium.com/design-bootcamp/logo-grid-system-how-professional-designers-build-logos-that-last-decades-9f2d42378364
- **Apple (Rob Janoff, 1977).** The golden-ratio/Fibonacci circle
  diagram is retrofitted. Janoff: "When I designed it I pretty
  much did it freehand"; Landor later made it more symmetrical
  and geometric. Measured large curves are mostly not circular
  arcs; fitted ratios range 1.53–1.73, meaningless against
  φ = 1.618. Janoff on mathematical readings: "they are all BS.
  It's a wonderful urban legend."
  https://gizmodo.com/does-the-apple-logo-really-adhere-to-the-golden-ratio-511410550 ;
  https://www.FastCompany.com/1672682/debunking-the-myth-of-apple-s-golden-ratio
- **Mastercard (1968; Pentagram 2016; wordmark dropped 2019
  after ~80% recognition without the name).** Two equal circles;
  the 2019 file has radius 309, centres 382 apart, overlap 236
  units — 38% of diameter, contradicting a weak source's "exactly
  one-third" claim; trust the measured file. Pentagram removed
  comb/stripes/shadow, kept the orange overlap, set the lowercase
  wordmark outside the symbol. Lesson: report the overlap you
  built, not the fraction that sounds designed.
  https://brainy.ink/paper/logo-grid-construction ;
  https://www.fastcompany.com/3061799/mastercard-gets-its-first-new-logo-in-20-years
- **Pepsi (Arnell, 2008)** is the cautionary tale: real
  circle-and-arc drafting wrapped in an untestable
  golden-ratio/geodynamo story. A construction drawing is not a
  causal explanation. https://rebrandlog.com/rebrand/pepsi-2008/

## 2. Optical correction pass (mandatory, with numbers)

Mathematical equality does not read as visual equality. Run this
pass on every mark and wordmark at Stage 4 craft, and re-check it
at 32px and 256px: a shift that helps at 256px and hurts at 32px
is removed. Sources: https://www.mocmallen.com/blog/optical-versus-mathematical ;
https://insightadv.it/en/blog/why-your-perfect-logo-looks-wonky-the-definitive-guide-to-optical-corrections

- **Overshoot 1–3%.** Round and pointed forms extend beyond flat
  cap-height/baseline so they read the same height: round forms
  ~1–3% (O ~3%), pointed apexes more — A ~5% (Karow, via
  Wikipedia summary; FontLab uses 6–20 units on 1000 upm). House
  wordmark fonts already carry ~2% round / ~3% pointed overshoot;
  mark geometry drawn in-house must add its own. Use identical
  overshoots across one mark to avoid small-size rounding drift.
- **Thin horizontals 6–10%.** Horizontal strokes read heavier
  than verticals of the same weight; thin horizontals (crossbars,
  bars, rules) by ~6–10% against the vertical stem so they read
  equal. (Practitioner source, weaker:
  https://x078.com/en/articles/monogram-and-emblem-design-geometric-construction-grids-2026/ )
- **Triangle optical centring ~5–8%.** Centre triangles and play
  buttons by the incircle centre, not the bounding-box centre:
  shift toward the apex by ~5–8% of width (house rule: right-
  pointing forms +4% to +6% on X, then confirm by eye at 32px).
  Round forms shift ~+1% up; asymmetric forms shift by mass
  centroid, never by bounding box.
- **Counters and apertures wider than stroke width.** Negative
  apertures/counters must exceed the primary stroke width to
  survive at ≤24px (house minimum gap `>= 1.25x` the primary
  stroke). A counter narrower than the stroke around it fills in
  at favicon size and in one-colour reproduction.
- **Taper and ink-traps for the small-size variant.** Tight
  junctions (n crotch, k join, v apex, facet necks) get tapered
  joins or ink-trap notches that pre-compensate ink spread/dot
  gain at small sizes — Matthew Carter's Bell Centennial (1978)
  for 6pt phone directories is the type precedent. On screen at
  large sizes visible traps are style, not function; keep them
  in the favicon/small variant, subtle or absent in the master.
  https://www.thetypefoundry.com/letters/what-is-a-type-ink-trap-and-when-should-you-use-one ;
  https://fontsinuse.com/tags/11538/ink-traps
- **Reversed needs thicker forms.** Light spreads: white-on-dark
  (reversed/mono-on-dark) reads thinner than the same geometry
  black-on-white. The reversed/dark variant may need slightly
  thicker strokes and wider counters than the light variant.
  Same silhouette, adjusted weight — never a different mark.
- **Manual optical kerning.** Wordmark kerning is optical: equal
  *felt* negative space between letter pairs, not equal measured
  gaps. Font GPOS kerning is the starting point; then kern pairs
  by eye (round-to-round tighter, flat-to-round looser) at
  lockup size and at navbar size, and record adjustments in
  `authorship-trail.json` via `scripts/authorship-trail.mjs`.

## 3. Custom letterforms (wordmarks)

Most good wordmarks are a licensed font plus manual optical
kerning plus a few redrawn letters; a full custom typeface is a
separate large project. An unmodified downloadable font typed
out as a wordmark is a logo anyone can nearly copy.
https://masuderrahaman.com/blog/custom-font-for-logo

- **Modify 1–3 letters.** Every shipped wordmark modifies one to
  three letters so the name itself is ownable: a terminal cut, a
  joined pair (ligature-like join between adjacent letters), or a
  negative-space interaction between letters (see §4). One idea,
  tied to the concept sentence — not decoration on every letter.
- **Start from real font outlines.** Modifications are applied to
  the outlined glyphs from `scripts/outline-text.mjs` (boolean
  cut/join on the filled paths), never hand-written letter paths
  and never raw `<text>`. The result stays pure vector, filled
  glyphs with true counter holes (verify-logo gate 8).
- **Font licence check.** Before modifying or shipping, check the
  font licence permits logo use and outline modification (the
  bundled Plus Jakarta Sans / Space Grotesk are OFL 1.1; any
  other font needs its licence read and recorded). Record font,
  weight, licence, and each letter modification in
  `authorship-trail.json` (`scripts/authorship-trail.mjs`).
- **Unmodified typed wordmark = copyable.** If no letter is
  modified, the wordmark is not finished: it fails the
  distinctiveness expectation at Stage 6 and must be flagged in
  `scores.json`, however clean the typesetting.

## 4. Negative-space construction mode

A deliberate construction mode, not a happy accident: search the
negative space for a second reading tied to the brand's meaning.

- **Search letter-pair and shape-pair negative space.** Stare at
  adjacent letter pairs in the name (every pair, both cases) and
  at shape pairs in the symbol; widen/tighten spacing, rebuild a
  terminal, or overlap forms to sharpen a shape hiding in the
  gap. The second reading is *discovered* in the forms, then
  crafted — not pasted on as decoration.
- **Second reading tied to meaning.** FedEx: the arrow between E
  and x (speed, precision), found by studying letter spacing and
  rebuilding letterforms (Univers/Futura hybrid) to sharpen it.
  https://webdesignerdepot.com/the-hidden-meaning-behind-really-good-logos/
  Toblerone: the bear inside the Matterhorn (Bern, "city of
  bears"). LSO (London Symphony Orchestra, The Partners): a
  conductor formed by the letterforms. Also Baskin-Robbins 31,
  Amazon A→Z smile. https://www.rd.com/list/secret-messages-company-logos/ ;
  https://speckyboy.com/logos-hidden-meaning/
- **Discoverability scoring.** Score the second reading: noticed
  on second look (not first — if it shouts, it is the first
  reading and probably a cliché; if nobody finds it unaided, it
  is not there), and impossible to unsee once noticed. Record
  the score and the reading in `concepts.json` / `scores.json`;
  a negative-space concept that fails discoverability is cut at
  Stage 3 elimination, not rescued with colour.
- **Construction honesty.** The negative shape is true
  transparency (boolean/evenodd/mask), wide enough to survive
  16px in the small variant or deliberately dropped there — a
  second reading that fills in at favicon size must not be the
  only thing carrying the concept.

## 5. Timelessness filter — trend markers to penalise

Ivan Chermayeff: a good trademark is "devoid of fashion or
trend." Penalise (Stage 3 scoring, Stage 6 gate 10) any mark
whose identity depends on a dated effect; prefer forms that
would have worked 30 years ago and at 16px today.

- **Gradient meshes** and multi-stop/rainbow gradients (house
  rule already: at most one subtle 2-stop linear gradient, and
  the mark must survive as flats; mono is always flat).
- **Geometric sans + leaf** (and its siblings: swoosh globe,
  mountain peak, coffee cup — the stock-icon clichés that appear
  in thousands of generator logos).
- **Swoosh** / orbit swoosh around a sphere or letter.
- **Drop shadows**, glows, bevels, rim-light (banned outright in
  marks and app icons: full-bleed 1024 master, `rx=0`, zero
  `<filter>`).
- **Ultra-thin strokes** that vanish at 16px, in one colour, or
  reversed — thinness as a fashion signal, not a feeling choice.

A trend marker is not automatically fatal if the concept sentence
demands it and the feeling profile justifies it — but the burden
of proof is on the marker, recorded in `scores.json`, and the
mark must still pass reproduction gates without the effect.

## 6. Where this is enforced

- Stage 1–3: `brand-brief.json` (`references/brand-brief.schema.json`,
  `scripts/validate-brief.mjs`), `concepts.json`
  (`references/concepts.schema.json`, `scripts/concept-ledger.mjs`)
  — noun list, mind-map, concept sentences, Peters elimination
  (50–100 rough → 15 black-and-white → 3 systems → 1).
- Stage 4: `skills/vector-architect` (architecture) and
  `skills/svg-crafter` (craft + optical pass) apply §§1–5.
- Stage 6: `verification/verify-logo.mjs` gates 1–15 (gate 9
  reproduction, 10 timelessness, 11 construction, 12
  brief/feeling/appropriateness, 13 responsive system),
  `scripts/score-feeling.mjs`, `scripts/screen-distinctiveness.mjs`
  against `references/logo-corpus/`.
- Stage 7: `scripts/present-brand.mjs` presents problem →
  criteria → idea → mark → system (Rand/Haviv order), with the
  actual ratios and concept sentence stated, never golden-ratio
  theatre.
