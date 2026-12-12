# Feeling, Meaning & Identity — reference

The strategy manual for `logo-harness`. Read it before
`skills/brand-brief` writes a brief and before any mark is
scored. It states *why* a mark feels right;
`references/vector-geometry-and-optical-rules.md` states the
numbers that build it. Source: research report
`how-real-logos-are-designed-20261212-1748` (2026-12-12, all
sources read via web index, none verified live in that
window — treat quotations marked secondary as such).

**Central requirement: "The logo should convey the feeling,
the meaning and the brand identity."** The professional
correction: do not load the mark with a literal explanation
of the business. Optimise for *felt appropriateness + one
clear metaphor + distinctiveness + simplicity*, then let
consistent use in a wider identity system fill it with
meaning over time.

## 1. Identify, don't sell

- **Haviv (Chermayeff & Geismar & Haviv):** a good logo is
  **appropriate, distinctive/memorable, and simple**.
  "Appropriate" is about *feeling*, not description:
  "Appropriate – logos should be appropriate in it's
  feeling. It doesn't need to say a whole lot."
  https://thefutur.com/content/the-3-rules-of-good-logo-design
  His Domestika transcript: "appropriate in form and
  concept… not expressive, because the logo cannot say very
  much. In fact, the less they say, the better… If it's in
  sport, maybe it's bold and dynamic."
  https://www.domestika.org/en/courses/1049-logo-design-from-concept-to-presentation/units/5030-defining-the-basic-principles-of-logo-design/lessons/15463-what-is-a-good-logo
- **Rand (1991, "Logos, Flags, and Escutcheons"):** "A logo
  is a flag, a signature, an escutcheon. A logo doesn't sell
  (directly), it identifies." Effectiveness =
  distinctiveness, visibility, useability, memorability,
  universality, durability, timelessness.
  https://www.paulrand.design/writing/articles/1991-logos-flags-and-escutcheons.html
- **Bierut:** identity as "a suit… that expresses the true
  character of the 'wearer'"; some companies need a uniform,
  others distinctive style; the best presentation "can't
  save an unsalvageable organization."
  https://www.legaltechdaily.com/2021/02/corporate-identity-and-design-to-define-a-brand-with-michael-bierut-pentagram/
  The "empty vessel awaiting the meaning that will be poured
  into it by history and experience" wording is a secondary
  quotation — corroborated in substance by Rand/Haviv, exact
  wording unverified.
  https://www.quora.com/What-is-an-urgent-logo-designer

**Harness rule:** score appropriateness of feeling and
ownability ("is this uniquely ours?") above literal
communicativeness ("does it picture what we sell?"). Colour,
type, imagery, voice, motion and applications carry most
personality; the mark is the signature that anchors them.
"Loading it with symbolism to make up for a thin system
doesn't work. It just makes the mark complicated and the
system still thin."
https://chelseastewart.com/blog/one-mark-cant-carry-everything

## 2. Strategy inputs, before any drawing

Establish these in `brand-brief.json` (schema:
`references/brand-brief.schema.json`, gate:
`scripts/validate-brief.mjs`). No brief pass = no drawing.

| Input | Form in the brief |
|---|---|
| Positioning | one sentence: for whom, category, difference |
| Audience | who they are + their anxieties |
| Competitors | ≥2 named, with their visual codes / unclaimed space noted |
| Values | 3–5, each defined behaviourally — never bare "quality/trust" |
| Personality | 4–6 spectra (`classicContemporary`, `playfulSerious`, `boldSubtle`, `technicalHuman`, `premiumAccessible`, `calmDynamic`), each −3..+3 |
| Anti-traits | 2–3 things the brand must *not* feel like |
| Archetype | one primary (+ at most one secondary), §3 |
| Feeling words | exactly 3 adjectives the viewer should feel |
| Feeling profile | target on the 6 semantic-differential axes, §5 |
| Metaphor candidates | ≥3 single-metaphor directions |
| Contexts | sizes/surfaces the mark must survive |
| Exclusions | banned clichés, colours, constructions |

Testable goal statement: "Design a [type] for [brand] that
helps [audience] feel [3 adjectives] in [primary context],
while remaining [functional constraints]. Avoid
[exclusions]."
https://cursa.app/en/page/logo-design-foundations-defining-the-brand-before-drawing
Positioning template and values/personality method:
https://tatiajans.com/en/blog/how-to-build-a-brand/

**Vague-brief rejection:** "modern, cool, clean,
professional, quality, trust, innovative, sleek, minimal"
are empty words. They may appear only with a behavioural
definition attached; as bare feeling words or undefined
values they fail `validate-brief.mjs`. A brief that could
describe any company describes none.

## 3. Archetypes as vocabulary, not science

Mark & Pearson, *The Hero and the Outlaw* (2001), adapting
Jung — *not* Jung's own list of twelve. Enum (exact strings):
`Everyman`, `Lover`, `Jester`, `Innocent`, `Explorer`,
`Sage`, `Hero`, `Outlaw`, `Magician`, `Caregiver`,
`Creator`, `Ruler` — grouped by belonging, independence,
mastery, stability. Use one primary + at most one secondary
as a shared personality vocabulary/filter for tone, colour,
type weight and imagery; test against positioning and
customers. It is "a practical vocabulary… not a scientific
measurement."
https://www.sortlist.com/blog/12-archetypes/
https://alteryse.com/en/resources/brand-archetypes/

Do not confuse the brand archetype (this section) with the
six geometric *construction* archetypes in
`vector-geometry-and-optical-rules.md` §1. The first says
what the brand feels like; the second says how the mark is
built. Stage 4 picks the construction; Stage 1 locks the
brand archetype.

## 4. One metaphor, associations already in the viewer

Translate attributes into a *single* visual metaphor whose
associations already exist: tree = growth/stability, bridge
= connection, circle = unity/completeness, upward movement
= ambition/progress; encircling soft shapes = guardian/care,
sharp lines/firm type = sage/mentor, bold curves/motion =
pathfinder.
https://vectorseek.com/logo-design/the-art-of-creating-logos-through-visual-metaphors/
https://clay.global/blog/logo-design-theory
(Note: that page's "200–300 milliseconds" claim has no
primary citation there — practitioner assertion, not
established measurement.)

One idea only. A candidate with no one-sentence concept
("blue planet on green path") is not a candidate; a
candidate with three ideas is a list, not a mark.

## 5. Shape → feeling: evidence and form parameters

Circular logo shapes activate softness associations
(comfort, customer sensitivity, warmth/friendliness);
angular shapes activate hardness (competence, toughness,
durability, premiumness/distance) — Jiang et al., five
experiments, *Journal of Consumer Research*.
https://www.researchgate.net/publication/282431337_Does_Your_Company_Have_the_Right_Logo_How_and_Why_Circular-_and_Angular-Logo_Shapes_Influence_Brand_Attribute_Judgments
Corroborating shape–trait work:
https://pmc.ncbi.nlm.nih.gov/articles/PMC8514985/
https://www.trebuchet-magazine.com/curves-versus-angles/
Bouba/kiki: rounded = softer/friendlier, angular =
sharper/harsher.
https://www.adobe.com/express/learn/blog/logo-design-principles

`scripts/score-feeling.mjs` measures six form parameters
(each 0..1) from the mono raster at 128px plus the SVG's
command mix, and maps them onto the brief's feeling axes.
This is a *proxy*, calibrated to the direction of the
evidence above — not a perception measurement. Human/VLM
semantic-differential ratings (§6) remain the check.

| Form parameter | Measured as | Pushes feeling toward |
|---|---|---|
| `curvature` | isoperimetric quotient 4πA/P² + arc/curve fraction of path commands | warm, friendly, playful |
| `angularity` | straight-segment fraction + corner/vertex density | serious, competent, premium, cold |
| `weight` | ink density inside the mark's bounding box | bold, present; low weight → subtle |
| `openness` | whitespace/counter ratio inside the bounding box | calm, premium, accessible; with low weight → subtle |
| `symmetry` | IoU of mask vs horizontally mirrored mask | stable, serious, calm |
| `dynamism` | diagonal boundary energy + centroid offset from centre | dynamic, playful, unstable |

Semantic-differential axes (7-point, −3..+3; the brief's
`feelingProfile` is the target, `scores.json` carries the
measured profile and `feelingMatch` 0–100):

| Axis | −3 pole | +3 pole | Main drivers |
|---|---|---|---|
| `warmCold` | cold | warm | curvature +, angularity − |
| `friendlySerious` | serious | friendly | curvature +, angularity −, openness + |
| `boldSubtle` | subtle | bold | weight +, openness − |
| `calmDynamic` | calm | dynamic | dynamism +, symmetry − |
| `stablePlayful` | stable | playful | dynamism +, symmetry −, curvature + |
| `premiumAccessible` | accessible | premium | angularity +, openness +, weight − |

Anti-traits are penalised when the measured profile sits at
the anti-trait pole (e.g. anti-trait "playful" with
`stablePlayful > +1.5`; "cold" with `warmCold < −1.5`;
"cheap" with `premiumAccessible < −1.5`; "corporate" with
serious + stable + cold; "aggressive" with bold + serious;
"boring" with calm + stable). Exact formulas live in
`scripts/score-feeling.mjs` — read them before quoting a
score.

**Appropriateness gate (Haviv), in `scores.json`:**
`appropriate` (feeling match, adjusted down when the
finalist is overly literal), `distinctive` (metaphor-family
uniqueness within `concepts.json` — true distinctiveness /
trademark screening is `scripts/screen-distinctiveness.mjs`,
not this proxy), `simple` (node count, ink density, facet
count), `oneIdea` + the concept sentence. A mark that
pictures the product literally but feels wrong fails here
even if it passes every geometry gate.

## 6. Methods: from feeling to form, and testing it

1. **Mind-mapping / word association (David Airey).**
   Central brief words branch into associated words;
   highlight words that adapt to sketching. Airey reports
   "at least two days" mapping. Example: environment/science
   → DNA → personal → fingerprint became a central concept
   for Ecometrica. (Free-chapter text via Scribd — copyright
   status of that upload not verified; cite for process
   description only, see §8.)
   https://www.scribd.com/document/292079912/Logo-Design-Love-Free-Chapter
2. **Brand noun list (Allan Peters).** Client + designer
   list *nouns only* (person/place/thing — no adjectives
   like "trust/trendy"); every noun is drawable subject
   matter; combine nouns (overlap, negative space, rhythm,
   twist, flow) into trademarkable combinations. This is
   the harness "1 + 1 = 1" fusion, made explicit.
   https://2outube.com/watch?v=62J_J4sdj_w
3. **Moodboard as feeling contract.** Define 3–5 adjectives
   (+ anti-keywords) first, collect 60–100 references fast,
   filter to ~9–15, build 2–3 genuinely different
   directions, annotate and get approval *before* logo
   sketches. A moodboard settles what the brand should
   *feel* like; it is not a preview of the logo.
   https://www.quarterreststudios.com/how-to-create-a-mood-board-for-branding-a-6-step-process-designers-actually-use/
   https://www.academyofcreativeeducation.com/how-to-create-a-brand-mood-board-a-6-step-process-designers-actually-use/
4. **Diverge, then eliminate (Peters).** 50–100 rough
   candidates across genuinely different metaphor families
   → ~15 in pure black-and-white (no colour, no type) → 3
   developed systems → 1. Never present near-identical
   variants. Recorded in `concepts.json`, gated by
   `scripts/concept-ledger.mjs`.
   https://2outube.com/watch?v=62J_J4sdj_w
5. **Semantic-differential testing.** Bipolar adjective
   pairs on 5- or 7-point scales; compare each candidate's
   mean polarity profile against the intended profile and
   competitors, rather than asking "which do you like?"
   https://surveymars.com/blog/how-do-you-properly-design-a-semantic-differential-scale-for-brand-perception/
   https://www.treadandbrake.com/semantic-differential-guide
   Complement with the 5-second stranger test, swap-the-name
   test, competitor line-up, and doodle-from-memory test.

## 7. Named examples

- **Conservation International (Haviv, 2010).** Strategy
  shifted from protecting pristine nature to protecting
  nature *for human well-being*; the illustrative
  monkey/rainforest mark became conceptually irrelevant.
  After dozens of concepts (human figures rejected as
  nonprofit cliché): a blue circle underlined in green —
  blue planet on a green path to sustainability, also
  readable as an abstract human form. "An effective mark
  can never express everything… its most important task is
  to be an effective identifier."
  https://www.printmag.com/branding-identity-design/a-new-look-and-new-goal-for-conservation-international/
  http://www.printmag.com/branding-identity-design/to-abstract-or-not-abstract/
  https://identitydesigned.com/conservation-international/
- **Airbnb Bélo (DesignStudio, 2014).** Year-long study,
  12+ countries interviewing hosts/guests, "absurd number of
  mood boards," repositioning from cheap rooms to "Belong
  Anywhere." One looping, hand-drawable symbol = person +
  location pin + heart + A. Feeling (welcome/trust between
  strangers) is carried jointly by warm coral, rounded
  type, photography and the draw-it-yourself system — not
  the loop alone.
  https://www.dezeen.com/2014/07/16/airbnb-rebrand-designstudio-logo-belo/
  https://www.fastcompany.com/3033130/w_1200
- **Verizon (Bierut/Pentagram, 2015).** Goal stated as
  simplicity, honesty, joy, approachability in a confusing
  category; the V became a check mark ("universal symbol
  for getting things done"), with warmer colours and
  simpler type. Four-year-olds can draw hearts/smileys/
  peace signs — universally understood symbols.
  https://www.designweek.co.uk/issues/31-august-6-september-2015/us-telecoms-giant-verizon-rebrands-with-new-michael-bierut-logo/
- **FedEx (Lindon Leader, Landor, 1994).** Feeling/meaning
  (speed, precision) hidden in the negative-space arrow
  between E and x, found by staring at letter spacing and
  rebuilding letterforms (Univers/Futura hybrid) to sharpen
  it. The second reading is tied to the essence and
  discovered in the forms, not added decoration.
  https://webdesignerdepot.com/the-hidden-meaning-behind-really-good-logos/
- **Chase octagon / NBC peacock / Mobil / PBS (Chermayeff &
  Geismar).** Abstraction and reduction of existing equity;
  appropriateness first, distinctiveness second, simplicity
  last; identity manuals gave durability.
  https://www.thegraphicdesignschool.co/design-history/chermayeff-and-geismar/

## 8. Free books and references (legal status matters)

**Legally free / free-to-read:**

| Resource | Access |
|---|---|
| *NASA Graphics Standards Manual* (Danne & Blackburn, 1976) — public domain as publicly funded work | https://www.nasa.gov/image-article/nasa-graphics-standards-manual/ ; https://archive.org/stream/NASA_Graphics_Standards_Manual/nasa_graphics_manual_nhb_1430-2_jan_1976_djvu.txt |
| *Graphic Design and Print Production Fundamentals* (BCcampus open textbook) — CC BY 4.0 | https://repository.lib.bcit.ca/index.php/_flysystem/fedora/2025-05/repository_1371.pdf |
| Paul Rand articles incl. "Logos, Flags, and Escutcheons" (1991) — free to read, not stated public domain | https://www.paulrand.design/writing/articles/ |
| David Airey resources/blog, Logo Design Love site, Identity Designed (since 2010) | https://www.davidairey.com/resources |
| *Logo Design Love* (Airey) — Google Books / O'Reilly previews only; **not** legally free full text | https://books.google.com/books?id=LxxWFJzSgpIC&source=ttb ; https://www.oreilly.com/library/view/logo-design-love/9780321657251/ch1.html |
| Haviv Futur video (free); Domestika course is paid, transcript/preview lesson free | https://thefutur.com/content/the-3-rules-of-good-logo-design ; https://www.domestika.org/en/courses/1049-logo-design-from-concept-to-presentation/units/5030-defining-the-basic-principles-of-logo-design/lessons/15463-what-is-a-good-logo |

**Borrow-only / not legally free full text:** *Logo
Modernism* (Jens Müller, TASCHEN 2015) — Open Library
"currently unavailable."
https://openlibrary.org/books/OL27197376M/Logo_modernism
*Marks of Excellence* is by **Per Mollerup** (Phaidon, 1997,
rev. 2013) — one edition borrowable via Open Library,
others unavailable.
https://openlibrary.org/books/OL7830717M/Marks_of_Excellence
https://www.phaidon.com/en-eu/products/marks-of-excellence-the-history-and-taxonomy-of-trademarks
*Grid Systems* (Kimberly Elam) and *Universal Principles of
Design* (Lidwell et al.) appear as access-restricted
archive items.
https://archive.org/details/gridsystemsprinc0000elam
https://archive.org/details/shejidefazeunive0000lidw
*Thoughts on Design* (Rand, 1947) and *A Designer's Art*
(1985) remain in copyright.
https://www.paulrand.design/writing/books/thoughts-on-design-4th-edition.html

**Pirated/unverified — do not treat as legal:** community
"opensource" uploads on archive.org of in-copyright books
(e.g. Müller-Brockmann *Grid Systems in Graphic Design*:
https://archive.org/details/GridSystemsInGraphicDesignJosefMullerBrockmann ),
Kuwayama *Trademarks & Symbols* full text (1973, in
copyright:
https://archive.org/stream/trademarks-symbols-vol-2/trademarks-%26-symbols-vol-2_djvu.txt ),
Scribd full books. Internet Archive controlled digital
lending was held not fair use for many in-copyright books
in *Hachette v. Internet Archive* (2023, affirmed 2024);
borrow availability is title-by-title and shrinking.
https://eztoolset.com/why-the-internet-archive-ruling-threatens-the-future-of-americas-libraries-carefully-understood/

**Best free online references:** Logobook (searchable by
letter/shape/object/animal/category), Identity Designed
(case studies with process), BP&O (branding/packaging
critique), Logo Histories/LogoArchive, Brand New
(UnderConsideration), The Brand Identity, AIGA Design
Archives, archives.design, Canada Modern, WIPO Global
Brand Database + USPTO for trademark checking — curated at
https://www.davidairey.com/resources ; comparison at
https://stockio.com/blog/best-sites-for-logo-inspiration .
TM Research Archive is referenced in archive indexes but no
current canonical URL could be verified — treat as
unverified.

## 9. Where this sits in the pipeline

Stage 0 hydrate → **1 brief** (`brand-brief.json`, gated by
`validate-brief.mjs`) → **2 concepts** (noun list, mind-map,
concept sentences in `concepts.json`) → **3
diverge/eliminate** (50–100 → 15 B&W → 3 systems → 1, gated
by `concept-ledger.mjs`) → 4 architect+craft → 5 export →
6 verify (incl. `score-feeling.mjs` → `scores.json`) → 7
present. Feeling is decided at Stages 1–3, measured at
Stage 6, and never retrofitted onto a finished drawing.

## Wordmark feeling controls
Case/tracking/weight/construction are feeling parameters
(lowercase=friendlier, caps=authority — Xu et al. 2017; wide
tracking=premium/calm, tight=urgent/connected; geometric=system/play,
humanist=service/warmth, serif/script=heritage/craft).
`score-feeling.mjs` blends brief.wordmarkControls into the measured
profile. Full system: `references/wordmark-system.md`.
