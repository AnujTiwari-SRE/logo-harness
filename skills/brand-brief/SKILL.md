---
name: brand-brief
description: Stage 1-3 of the logo pipeline — lock a feeling-first brand brief (brand-brief.json, validated, vague briefs rejected), build noun list + mind-map + concept sentences (concepts.json), then diverge 50-100 candidates and eliminate 15 B&W to 3 systems to 1. No brief pass, no drawing.
---

# brand-brief

## Pipeline — Stages 1, 2, 3: Brief, Concepts, Diverge/Eliminate
This skill owns Stages 1–3 of the 8-stage pipeline
(0 hydrate, 1 brief, 2 concepts, 3 diverge/eliminate,
4 architect+craft, 5 export, 6 verify, 7 present; see
`skills/README.md`). First principle: **the logo must convey
the feeling, the meaning and the brand identity** — felt
appropriateness + one clear metaphor + distinctiveness +
simplicity (Haviv), not literal illustration. Method and
evidence: `references/feeling-meaning-identity.md`. Read it
before writing a brief.

**No brief pass = no drawing.** No geometry, no SVG, no
palette-picking-as-progress until `brand-brief.json` passes
`scripts/validate-brief.mjs`.

## When to use
First, on every brand task, after Stage 0 hydrate
(`skills/brand-hydrate` on an existing repo,
`skills/brand-harness-init` scaffolds a new brand).
## Inputs
The user's words, any existing logo, the brand name, and the
places the mark must live (web, iOS, Android, Linux, print).
## Step 0 — Auto-context discovery (before ideation)
If inside a project directory, read `README.md`,
`package.json`, and `tokens.css` / global CSS first and
extract: brand name, domain purpose, existing corner-radius
style, and OKLCH brand tokens. The mark must align with
the product's own colours and corners, not with a generic
palette. Record the source file for every value you take.
Auto-context informs the brief; it never substitutes for it.

## Stage 1 — Brief: `brand-brief.json`
Fill every field of `references/brand-brief.schema.json`:

1. `name`, `story` (concrete: where it came from, why it
   exists), `positioning` — exactly one sentence: for whom,
   which category, what difference.
2. `audience` — `who` plus `anxieties[]`: what they worry
   about that the brand must not aggravate.
3. `competitors[]` — at least 2 named; note their visual
   codes and the unclaimed space. A mark is distinctive
   against a line-up, not in a vacuum.
4. `values` — 3–5, each `{value, definedAs}` with a
   behavioural definition ("we answer support ourselves,
   same day"), never a bare noun.
5. `personalitySpectra` — 4–6 of `classicContemporary`,
   `playfulSerious`, `boldSubtle`, `technicalHuman`,
   `premiumAccessible`, `calmDynamic`, each −3..+3.
   Sign convention (+3 pole): contemporary, playful, bold,
   human, premium, dynamic — overlapping axes match the
   `feelingProfile` signs below.
6. `antiTraits` — 2–3 things the brand must *not* feel like
   (e.g. `playful`, `corporate`, `aggressive`, `cheap`,
   `cold`, `boring`). These are penalised at Stage 6 by
   `scripts/score-feeling.mjs`; choose them like you mean it.
7. `archetype` — `{primary, secondary?}` from the 12 brand
   archetypes: `Everyman`, `Lover`, `Jester`, `Innocent`,
   `Explorer`, `Sage`, `Hero`, `Outlaw`, `Magician`,
   `Caregiver`, `Creator`, `Ruler`. A personality
   vocabulary/filter, not science. Not the geometric
   construction archetype — Stage 4 picks that.
8. `feelingWords` — exactly 3 adjectives the viewer should
   feel. Testable goal: "helps [audience] feel [these 3] in
   [primary context]".
9. `feelingProfile` — target on the 6 semantic-differential
   axes, −3..+3: `warmCold` (warm +3), `friendlySerious`
   (friendly +3), `boldSubtle` (bold +3), `calmDynamic`
   (dynamic +3), `stablePlayful` (playful +3),
   `premiumAccessible` (premium +3). Consistent with the
   feeling words and anti-traits, or the brief contradicts
   itself.
10. `metaphorCandidates[]` — at least 3 single-metaphor
    directions whose associations already exist in viewers
    (tree = growth, bridge = connection, circle = unity).
11. `contexts[]` — sizes/surfaces the mark must survive
    (16px favicon, app icon, signage, embroidery…), and
    `exclusions[]` — banned clichés, colours, constructions,
    competitor lookalikes.

Also record in the brief file (extra fields are allowed):
palette (one file from `core/palettes/`, calibrated OKLCH —
deep primary `L 0.22–0.38` + luminous accent `L 0.65–0.78`,
`C 0.14–0.19`, same/adjacent hue; or single-colour adaptive;
never muddy brown/rust + pastel orange), deliverables
(light/dark/mono/reversed, responsive family, horizontal
lockups mandatory unless "icon only / no wordmark"), OS
targets, and wordmark case (lowercase = approachable,
all caps = authority; name as given, never initials as a
typed lettermark).

### Gate: validate, reject vague
```
node scripts/validate-brief.mjs brand-brief.json
```
Exit 0 = locked. Exit 1 = fix the brief, not the validator.
**Vague-brief rejection:** `modern`, `cool`, `clean`,
`professional`, `quality`, `trust`, `innovative`, `sleek`,
`minimal` are empty words — they fail as feeling words and
as undefined values. If the user offers only empty words,
ask what the viewer should feel instead, in concrete terms;
ask at most one question at a time, and only where the
answer is genuinely undecided. Defaults: palette
`cobalt-systems`, full responsive bundle.

Moodboard, if used, is a **feeling contract**: 3–5
adjectives + anti-keywords first, 60–100 references fast,
filter to ~9–15, 2–3 genuinely different directions,
annotated and approved before sketches. It settles what the
brand should feel like; it is not a preview of the logo.

## Stage 2 — Concepts: `concepts.json`
Schema: `references/concepts.schema.json`.

1. **Noun list (Peters):** `nounList[]` — nouns only
   (person/place/thing). No adjectives like "trust/trendy":
   every noun is drawable subject matter.
2. **Mind-map (Airey):** `mindMap` branches from the central
   brief words into associated words; highlight words that
   adapt to sketching. (Environment/science → DNA → personal
   → fingerprint is the shape of a good chain.)
3. **Candidates:** each is two nouns fused (`nouns: [a, b]`,
   the "1 + 1 = 1" combination — overlap, negative space,
   rhythm, twist, flow) or one `metaphor`, with:
   - `conceptSentence` — required, exactly one sentence,
     the idea in words ("blue planet on green path").
     **No concept sentence = no candidate.**
   - `metaphorFamily` — the family it belongs to.
   - `secondReading?` — optional negative-space reading tied
     to the essence (FedEx arrow), sought deliberately.
   - `literalness` 0–1 — 0 abstract identifier, 1 literal
     picture of the product. Above 0.7 the appropriateness
     score is adjusted down: identify, don't illustrate.
   One idea only. Three ideas is a list, not a mark.

## Stage 3 — Diverge, then eliminate (Peters funnel)
1. **Diverge 50–100** rough candidates across genuinely
   different metaphor families (≥3 families, ideally more).
   Quantity first; do not get stuck on one direction.
2. **Cut to ~15** (`elimination.shortlist15`) as pure
   black-and-white marks — no colour, no type. Colour and
   typography hide weak silhouettes.
3. **Develop 3 systems** (`elimination.systems3`, subset of
   the 15): mark in context, pattern, applications. The
   three must be genuinely different constructions and
   metaphors — **never present near-identical variants**
   (the ledger fails systems whose concept sentences overlap
   > 0.8 token-wise).
4. **Choose 1** (`elimination.final`, inside the 3). Score
   the cut on appropriateness / distinctiveness / simplicity
   and feeling match, not on personal taste; log every round
   in `elimination.rounds[]` (`stage`, `kept`, `cut`,
   `reason`) — the elimination record is part of the
   authorship trail.

### Gate: concept ledger
```
node scripts/concept-ledger.mjs concepts.json [--strict]
```
Fails below 15 candidates, on missing concept sentences,
fewer than 3 metaphor families, broken elimination
(shortlist > 15, systems not a subset, final outside the 3),
and near-duplicate systems. Warns below 50 candidates;
`--strict` makes that a fail. The user picks among the 3
systems before Stage 4 builds the kit — exploration belongs
in process, conviction in presentation.

## Rules
- Never invent a palette, a competitor, or a feeling the
  user did not give you. Record the source of every value.
- Never promise a raster, a photo, or a gradient with more
  than 2 stops.
- A candidate that pictures the product literally but feels
  wrong for the personality fails, however clean its
  geometry. Feeling is decided here, measured at Stage 6
  (`scripts/score-feeling.mjs` → `scores.json`), never
  retrofitted onto a finished drawing.
- Hand `brand-brief.json` + `concepts.json` to
  vector-architect (Stage 4) only after both gates pass.

## Wordmark (real font outlines, never hand-drawn)
- Case is a brand decision: lowercase = approachable
  (Google, Stripe, Airbnb), all caps = authority (IBM).
  Record the case in the brief; the generator renders the
  name exactly as given.
- Name length: names beyond ~10–12 characters get a
  shortened wordmark or lean on the symbol. Never initials
  as a typed lettermark; a geometric monogram built from
  primitives per `references/vector-geometry-and-optical-rules.md`
  §1.1 is a valid construction. Never a shrunken wordmark
  squeezed into a fixed width.
- Wordmarks are rendered from a real geometric font
  (`Plus Jakarta Sans` 600, `Space Grotesk` 700, `Outfit`,
  or `Inter`), modified in 1–3 letters at Stage 4, and
  outlined by `scripts/outline-text.mjs`. NEVER hand-write
  SVG `<path>` coordinates for a brand name.

## Wordmark system (famous-company lessons)
Read `references/wordmark-system.md`. Before concepts, run
`node scripts/name-analysis.mjs --name <Brand> --brief brand-brief.json`
and record `nameAnalysis` in concepts.json: search the name for
exploitable pairs (E/x arrow, A→Z, P-pin, initial symbol) before
inventing abstract symbols; never force negative space. Brief must
declare `generationPath` (wordmark-first default, combination second,
lettermark only >12–15 chars/initials spoken, emblem only badge
contexts, symbol-only only with >=80% recognition evidence — else it
is a future state with a pairing plan), `wordmarkControls`
(case/tracking/weight/construction as feeling controls; generate
contrasting options across axes), 1–2 `customisations`, `colourRole`
(symbol=feeling/colour/action, wordmark=identification; colour in one
place or unified), and `evolution` (equity cue + 10-year
simplification path). Candidates carry `path` + `customisations`.
