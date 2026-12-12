# Visual checklist — human eye checks

Run `node verification/verify-brand.mjs --target <dir>` first,
then open `.verify-artifacts/brand-sheet.html` and walk this list.

## Concept scorecard — score each concept before the kit is built
Score 0 (fails), 1 (works), 2 (strong) on each:
- Distinctive: could you pick it out of a row of ten devtool marks?
- Simple: could you draw it from memory after seeing it once?
- 16px silhouette: does the filled mass read at 16px, no colour?
- Mono integrity: does it read as the same mark in currentColor only?
- Story: does the construction say what the product does?
Keep: total 6 or higher. Drop or redraw: total 5 or lower.
Pick: the highest total; on a tie, the highest 16px score wins.
Report the five numbers per concept — never a bare "looks good".

## 16px (the real test)
- [ ] The mark is one recognisable silhouette, no colour needed.
- [ ] No fused shapes, no vanished strokes, no closed counters.
- [ ] The favicon reads in a browser tab, light and dark.

## 32px
- [ ] One value step separates the forms.
- [ ] The glyph is centred by eye, not just by bounding box.

## 64px
- [ ] Counters are open, gaps are visible, strokes are even.
- [ ] Light and dark variants both read on their surfaces.

## 256px
- [ ] Full detail is crisp: no faceting, no hairline, no blur.
- [ ] Rim highlight (where the blueprint allows it) is flat,
      8–12px, top-lit, with no glow.
- [ ] The mono variant, in black on white and white on black,
      reads as the same mark.

## Every size, both canvases
- [ ] Nothing is clipped by a squircle, circle, or card edge.
- [ ] Centroid skew is at or under 12% (see brand-report.json).
- [ ] File sizes: lockup under 15 KB, app icon under 6 KB,
      UI icon under 2 KB, favicon under 4 KB.
- [ ] If anything fails, fix the geometry — never widen a
      budget, shrink a safe zone, or edit the linter.

## Feeling read — does it convey the feeling, meaning, identity?
The mark's job is felt appropriateness + one clear metaphor +
distinctiveness + simplicity. It identifies; the system around it
(colour, type, imagery, voice) carries personality. Test the
feeling, not literal description.
- [ ] 5-second stranger test: show the mark (no name, no pitch) to
      someone who does not know the brand for 5 seconds. Ask what
      kind of company it is and how it feels. The 3 feeling words
      from `brand-brief.json` — or close synonyms — should come back
      unprompted. If they describe the picture ("it's a leaf") but
      not a feeling, the mark is illustrating, not identifying.
- [ ] Semantic-differential pairs: rate the mark 1–7 on bipolar
      pairs (playful↔serious, bold↔subtle, technical↔human,
      classic↔contemporary, premium↔budget, friendly↔distant —
      pick the pairs from the brief's personality spectra). Compare
      the profile against the brief's target profile and against
      competitors. A candidate whose profile sits on the anti-trait
      side fails, however clean the geometry.
- [ ] Anti-trait check: name the 2+ anti-traits from the brief out
      loud. Does anything in the mark read as one of them?
- [ ] One idea: state the concept sentence in one breath. If it
      needs "and also", it is two ideas — cut one.

## Appropriateness / distinctive / simple — scoring rubric
Score each 0–10 (Haviv's three tests). Gate 12 requires each ≥ 6
and `feelingMatch` ≥ 60 in `scores.json`; score honestly, the
numbers are recorded.
- Appropriate (feeling, not description): 0 = feels wrong for the
  personality (a bank that looks like a toy); 5 = neutral, could be
  anyone; 8 = the feeling lands before the name is read; 10 = the
  feeling is unmistakable and specific to this brand.
- Distinctive (ownable): 0 = stock icon, seen a hundred times;
  5 = category-typical with a twist; 8 = pickable out of a row of
  ten competitors at a glance; 10 = a silhouette nobody else could
  plausibly use.
- Simple (survives everywhere): 0 = illustration, dies below 64px;
  5 = readable at 32px, muddy at 16px; 8 = one silhouette at 16px,
  drawable from memory; 10 = a child could doodle it after one look.
- A literal picture of the product that feels wrong fails
  appropriateness even if it is distinctive and simple.

## Memory and silhouette
- [ ] Doodle-from-memory: 5-second exposure, hide it, draw it from
      memory. The doodle should keep the same silhouette and the
      same idea. If the doodle is a different mark, it is too
      complex or has no memorable hook.
- [ ] Silhouette-only: fill the mark solid black. One clear,
      recognisable shape — the same mark with colour and detail
      removed, not an anonymous blob.
- [ ] Blur / squint: blur it (or squint, or hold it at arm's
      length). One mass survives; nothing essential was carried by
      a hairline. (Gate 9 measures this: blur IoU ≥ 0.55.)
- [ ] Upside-down and mirror: flip both ways. Balance holds, and
      no unintended reading appears (a face, a letter, a rude
      shape). Asymmetry is allowed; accidental meaning is not.
      (Gate 9 reports mirror IoU as information, not a gate.)

## Reproduction stress (human pass over gate 9's numbers)
- [ ] 16px and 32px at actual size, light and dark tabs: strokes
      present, counters open, no fused shapes. If the favicon needs
      the simplified variant, that variant — not the full mark — is
      what ships at small sizes.
- [ ] One-colour: pure black on white and pure white on black
      (mono/reversed). Same mark, no meaning lost with colour.
- [ ] Reversed on the dark surface and on a busy background
      (photo, pattern, mid-grey): the shipped variant for that
      surface reads at a glance. If only one variant survives grey,
      that is the one that goes on busy backgrounds.
- [ ] Distance: across the room / small on a phone home screen
      among other app icons. Still itself.

## Distinctiveness in context
- [ ] Swap-the-name: put a competitor's name under the mark, and
      this name under a competitor's mark. If both still "work",
      the mark is generic — it is not carrying this identity.
- [ ] Competitor line-up: this mark in a row with the real
      competitors at equal height, all in black. Pickable in under
      two seconds? Does it fall into the category cliché (leaf,
      swoosh, mountain, coffee cup, pin, checkmark, hexagon)?
- [ ] Screening run: `scripts/screen-distinctiveness.mjs` against
      the corpus and competitor SVGs — no "too close" hits, every
      "review" hit looked at by eye. Then the external knockout
      search (WIPO / USPTO / EUIPO / Logobook) by a human; local
      screening is never trademark clearance.

## Timelessness — trend markers
Would this have worked 30 years ago? Will it work in 10? Flag and
remove:
- [ ] Gradient meshes, multi-stop gradients, gradient-as-identity.
- [ ] Drop shadows, glows, bevels, glass/frost effects.
- [ ] The swoosh: a lone sweeping curve saying nothing.
- [ ] Ultra-thin strokes and hairline detail that only exist on
      retina screens.
- [ ] Generic geometric sans wordmark + leaf/pin/hexagon icon —
      the template-generator uniform.
- [ ] This year's shape fad (blob, brutalist block, chrome 3D)
      worn without a concept reason.
(Gate 10 checks the measurable subset: gradients, filters,
ultra-thin strokes, lone swoosh path.)

## Unintended readings (human + automatic)
Automatic (score-distinctiveness / gate 15): flip/rotate/crop,
letter-confusion proxy (rn/m, I/l), 5-second-draw complexity,
colour-blind contrast, 16/32px legibility. Human, every time:
anatomical/profanity resemblance at first glance and after staring
(Airbnb lesson), competitor line-up, swap-the-name test.
