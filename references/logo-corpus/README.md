# Logo corpus — local distinctiveness screening

Seed corpus for `scripts/screen-distinctiveness.mjs`. It holds
silhouette hashes of **our own** gold-standard marks only — no
third-party trademark artwork is stored here, and none should be
added. Competitor marks are screened from a local directory you
supply at run time (`--competitors <dir>`), not committed.

## Why

Distinctiveness is checked, not hoped for. A mark that is a near-copy
of an existing silhouette, or a bare category cliché (the coffee cup,
the leaf, the swoosh), is not ownable: it will not be remembered as
*this* brand and may not be registrable. Screening happens before
finalising, while changing the mark is still cheap.

## Format (`corpus.json`)

```json
{
  "version": 1,
  "hashBits": 256,
  "grid": 16,
  "method": "…",
  "entries": [
    {
      "name": "simframe-aperture-core",
      "category": "devtool",
      "tags": ["aperture", "viewfinder", "diamond"],
      "hash": "fc3ffc3f… (64 hex chars)",
      "inkDensity": 0.1466,
      "aspect": 1,
      "source": "references/gold-standard-marks/simframe-aperture-core-mono.svg"
    }
  ]
}
```

- `hash` — 16×16 silhouette hash: the mono mark is rendered at 64px
  via resvg, the alpha mask is cropped to its ink bounding box (so
  padding/scale differences do not change the hash), then downsampled
  to 16×16 occupancy bits. A cell is `1` when its area-weighted alpha
  coverage is at least half. 256 bits, 64 hex chars, row-major.
  The square crop stretches aspect away, which is why `aspect`
  (ink bbox width/height) is stored alongside.
- `inkDensity` — mean alpha over the full 64×64 canvas.
- `name` / `category` / `tags` — free text; tags should name the
  shape vocabulary (and will often name a cliché the mark contains
  inside an ownable combination — that is the point of recording it).

Seed entries are the four marks in `references/gold-standard-marks/`
(mono variants). Pairwise Hamming distances between them are
72–174 bits, which is what calibrates the thresholds below.

## Screening a mark

```bash
node scripts/screen-distinctiveness.mjs --mark mark-mono.svg \
  [--competitors <dir-of-competitor-svgs>] \
  [--category <name>] [--concept "<concept sentence>"]
```

- Hamming distance ≤ 40/256 — **too close, knockout risk** (exit 1).
- ≤ 70/256 — **review** by eye before proceeding.
- \> 70/256 — clear *locally* (see the external search below).

Hash the bare mono mark, not an icon-master with a background: a
full-bleed square hashes as a full square. The script warns when a
mark covers >95% of the canvas.

## Adding a mark to the corpus

Only add marks we own (our gold standards, shipped brand marks) or
hashes computed locally from competitor files you are entitled to
inspect — never commit third-party artwork. To compute an entry:

```bash
node scripts/screen-distinctiveness.mjs --mark <mark-mono.svg> --emit-json
# -> { "hash": "…", "inkDensity": …, "aspect": … }
```

Then append `{name, category, tags, hash, inkDensity, aspect, source}`
to `entries` in `corpus.json`. Recompute the hash if the mark's
geometry changes; a stale hash silently stops screening.

## Category clichés

Bare stock shapes are not ownable. The screener's built-in cliché
list: leaf, swoosh, mountain, coffee-cup, house-roof, gear,
chat-bubble, pin, checkmark, hexagon, aperture, rocket, handshake,
globe, lightning. Cliché-prone categories and their usual traps:

| Category | Clichés to avoid as a bare mark |
|---|---|
| coffee / cafe / food | coffee-cup, leaf |
| eco / sustainability / outdoor | leaf, globe, mountain |
| fitness / sport | lightning, swoosh, mountain |
| tech / software / devtool / ai | hexagon, aperture, gear, lightning, rocket |
| real-estate / housing | house-roof, pin |
| chat / messaging / social | chat-bubble, handshake |
| delivery / logistics / travel | pin, rocket, swoosh, globe |
| finance / fintech / security | checkmark, hexagon, globe, lightning |
| health / community / education | leaf, checkmark, handshake, rocket |

A cliché inside an ownable combination is fine — two nouns fused
into one silhouette, a negative-space second reading, a custom
letterform. What fails is the concept sentence that is only the
cliché: "a leaf", "a swoosh". Pass `--concept "<sentence>"` for a
keyword check; a human still judges ownability, because the script
cannot see semantics.

## External knockout search — human, mandatory, not done by this script

Local screening compares against a handful of hashes. It is **not**
a trademark search and **never** establishes trademark clearance.
Before finalising any mark, a human runs the live knockout search:

1. **WIPO Global Brand Database** — name, sound-alike and image
   search across national/international registers:
   https://branddb.wipo.int
2. **USPTO Trademark Search** (formerly TESS) — US federal register,
   live marks, relevant Nice classes:
   https://www.uspto.gov/trademarks/search
3. **EUIPO eSearch plus** — EU trade marks:
   https://euipo.europa.eu/eSearch/
4. **Logobook** — shape/category archive; browse the shape family
   your mark belongs to and look for near-twins:
   https://logobook.com/
5. **Identity Designed** — identity case studies; check the category
   has not already converged on your idea:
   https://identitydesigned.com/

Search the name, phonetic variants, and the figurative shape, in the
territories and Nice classes the brand will actually trade in.
Record what was searched, where, and when in the authorship trail.
If a close mark exists in an overlapping class/territory, the mark
changes — that is the knockout search doing its job. For anything
beyond a first screen, get a professional availability opinion.
