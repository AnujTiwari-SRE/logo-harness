# Wordmark System — famous-company lessons

Source synthesis: deep research 2026-12-12 on Google, Microsoft,
Nvidia, IBM, FedEx, Coca-Cola, Netflix, Sony, Samsung, Airbnb,
Mastercard, Nike and peers. This file is the harness rulebook;
`references/feeling-meaning-identity.md` remains the feeling method.

## 1. Generation path priority

1. **Wordmark-first (default).** The name identifies; one controlled
   deviation is remembered. Best for short/distinctive/sayable names.
2. **Combination second.** Symbol + wordmark teaches the symbol while
   the name identifies; it may separate later.
3. **Lettermark** only when the name is >12–15 characters, multi-word,
   or initials are the spoken name (IBM, HP).
4. **Emblem** only for badge/product/stamp contexts seen large.
5. **Symbol-only is gated.** Disabled for a new brand unless measured
   recognition evidence is supplied (Mastercard dropped the name in
   select contexts in 2019 after >80% spontaneous recognition; Nike
   dropped NIKE in 1995, 24 years after the Swoosh). Without evidence,
   symbol-only is emitted only as a labelled **future state** with a
   pairing plan: pair symbol+name until recognition is measured.

`scripts/name-analysis.mjs` recommends the path from name length,
initials, badge contexts and recognition evidence; the brief records
`generationPath` and the validator enforces the symbol-only gate.

## 2. One deviation, ruthlessly repeated

Every wordmark candidate carries **1–2 letter customisations**; more
reads as a novelty font. Ranked menu (durability in evidence first):

1. Terminal cut / missing stroke (Samsung A crossbar, Adobe A).
2. Tilt one letter 5–12° (Google e, Dell E).
3. Baseline shift, small (Intel dropped e, historical).
4. Join / overlap / touch (eBay, FedEx kerning, f–t ligature).
5. Negative-space interaction (FedEx E/x arrow, Amazon a→z smile).
6. Arched baseline, shallow and symmetric (Netflix).
7. Striped/textured fill, pitch tied to cap-height (IBM 8 bars);
   thin stripes fail reproduction and gate 10.
8. Colour sequence / split, fixed and learnable (Google, eBay, FedEx).
9. Custom terminals/apertures, square i-dot (Intel 2020).

`scripts/outline-text.mjs --customise` implements tilt, shift, join,
arch, square-dot and colour-split on real glyph outlines.
`scripts/score-distinctiveness.mjs` measures **font-typing distance**:
candidate vs the name typed in the base font at the same size/weight
(raster IoU after bbox alignment). Near-zero = "just typed" = fail.
One/two-letter deviation is rewarded; global distortion is penalised.

## 3. Search the name before inventing a symbol

Before any abstract symbol, run name analysis
(`scripts/name-analysis.mjs`): exploitable pairs (E/x arrow, A→Z span,
P-pin descender, T/X technical letter), initial-letter symbol,
repeated letters, i/j dots, o counters, ascender/descender rhythm.
Never force negative space the letters do not support.

## 4. Feeling controls (labelled, contrasting)

Case / tracking / weight / construction are feeling parameters, not
taste. Generate contrasting options across axes, never near-identical
sans wordmarks:

- lowercase = friendlier/closer; caps = authority/strength
  (Xu, Chen & Liu, *Marketing Letters* 2017); title case = named entity.
- Wide tracking = premium/calm; tight = urgent/connected (and opens
  negative-space pairs). Kerning is optical: equal felt white.
- Bold = confident; light wordmark + colour symbol = calm name,
  energetic symbol.
- Geometric sans = system/play; humanist = service/warmth;
  serif/slab/script = heritage/craft (distinctive because tech
  defaulted to sans — Sony Clarendon logic).

Brief field `wordmarkControls {case, trackingEm, weight,
construction}`; `score-feeling.mjs` blends these into the measured
feeling profile.

## 5. Derive the square symbol from the wordmark

Google G, Netflix N, Adobe A, LinkedIn [in], Pinterest P: the compact
symbol is a letter of the wordmark, optically heavier at small sizes,
not an unrelated invention. Exporter emits `compact-symbol.svg`
(+dark/mono) derived from the customised initial/letter, plus the
full lockup system, monochrome, clear space and minimum sizes.

## 6. Lockup division of labour

- Symbol = feeling / colour / action. Wordmark = identification.
- Colour lives in one place (symbol colour + neutral wordmark:
  Microsoft, YouTube) or unified (Adobe 2020, LinkedIn 2019), never
  competing multicolour in both — unless the colour sequence *is*
  the wordmark (Google/eBay).
- Symbol-alone only where context supplies the name (app label,
  favicon, avatar, acceptance mark) or recognition is measured.
  Brief field `colourRole`; exporter records it in `brand-spec.json`.

## 7. Distinctiveness composite (0–100)

`scripts/score-distinctiveness.mjs`, wired as verify-logo gate 14:

| Component | Points |
|---|---|
| Font-typing distance | 30 |
| Silhouette uniqueness at 32/16px vs competitors + generic shapes | 20 |
| Memory-draw simplicity (nodes/strokes/symmetry, 5-second proxy) | 15 |
| Legibility (small-size ink survival, letter-confusion proxy) | 15 |
| Category contrast (case/colour/construction vs category defaults) | 10 |
| System flexibility (lockup/compact/mono variants pass) | 10 |

Uniqueness beats fame for new marks. Generic devices (infinity,
hexagon, swoosh, lone X) are penalised in silhouette/category scores.

## 8. Evolution-safe cores

Banned as identity: gradients, shadows, bevels, thin stripes,
swoosh-wraps, product-literal detail (gate 10). Flat skeleton + one
cue that survives monochrome, 16px and embroidery. Survivors simplify
*rendering* while protecting one cue (Google colours+tilted e, eBay
colours, Pinterest badge); failures simplify *identity* (Uber 2016,
X 2023).

## 9. Unintended readings + small-size tests

Automatic: flip/rotate/crop silhouette checks, letter-confusion proxy
(rn/m, I/l, O/0 — OCR only if genuinely available locally, never
faked), 5-second-draw complexity, colour-blind simulation
(protanopia/deuteranopia/tritanopia contrast), 16/32px legibility.
Verify-logo gate 15. Human anatomical/profanity review remains a
checklist step — a script cannot judge mockery.

## 10. Ten-year simplification path

At generation, show the future state: container removal, then
wordmark-drop (Mastercard two-step), keeping the one equity cue.
Exporter emits `future-state.svg` + `evolution.json`; presentation
shows it. Brief field `evolution {equityCue, simplificationPath[]}`.
