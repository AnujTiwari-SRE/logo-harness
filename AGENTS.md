<!-- Generated for brand-icon-harness. Canonical source: core/AGENTS.md. -->
# Brand & Icon Policy — NON-NEGOTIABLE

## First principle
A logo must convey the feeling, the meaning, and the brand identity.
Optimise for felt appropriateness + one clear metaphor + distinctiveness
+ simplicity (Haviv), not literal illustration or geometric cleverness.
A logo identifies; the wider system carries personality. Method:
`references/feeling-meaning-identity.md` + `references/wordmark-system.md`.

## Top priority (overrides everything else)
1. No drawing before the brief validates. `brand-brief.json` (schema:
   `references/brand-brief.schema.json`) must pass
   `scripts/validate-brief.mjs`: positioning, audience + anxieties,
   competitors, 3–5 defined values, personality spectra + anti-traits,
   archetype, exactly 3 feeling words, feeling profile, metaphor
   candidates, exclusions, generationPath, wordmarkControls,
   colourRole, evolution. Vague briefs are rejected.
2. Wordmark-first default, combination second; lettermark/emblem only
   under their conditions; symbol-only gated on >=80% measured
   recognition, else future state. Search the name first
   (`scripts/name-analysis.mjs`). Concept before geometry: noun list +
   mind-map; every candidate
   is two nouns / one metaphor with a one-sentence rationale. No concept
   sentence, no candidate. Diverge 50–100 rough marks across metaphor
   families, cut to ~15 in pure black-and-white, then 3 systems, then 1
   (`scripts/concept-ledger.mjs`). Never present near-identical variants.
3. Pure vector only: `<path>`, `<rect>`, `<circle>`, `<ellipse>`,
   `<polygon>`, `<line>`, `<defs>`, `<linearGradient>`, `<clipPath>`,
   `<mask>`. Never `<image>`, `data:image/`, base64, `<foreignObject>`,
   `<script>`, external hrefs. SVG paint attributes are hex, never `oklch()`.
4. Size budget: lockup < 15 KB, app icon < 6 KB, 24x24 icon < 2 KB, scene
   < 28 KB. Coordinates rounded to 2 decimal places.
5. Colour budget: 1 primary + 1 accent + 1 neutral. No rainbow gradient,
   no glowing drop shadow. OKLCH tokens: deep primary (`L 0.22–0.38`) +
   luminous accent (`L 0.65–0.78`, `C 0.14–0.19`), same/adjacent hue; or
   single-colour adaptive. Never muddy brown/rust + pastel orange.
6. Every mark ships light / dark / mono (`currentColor` only) / reversed,
   in a responsive family: primary, stacked, wordmark-only, icon-only,
   favicon-simplified (thicker strokes, fewer details; design small
   first). Mono/symbolic stay 100% flat, no gradient, no filter.
7. Grids are law (`core/GRID-SYSTEM.md`). Marks span `19..81` on the 100
   grid. Icon master: full-bleed `1024x1024` opaque square, NO `rx`/`ry`,
   NO `<filter>`, plus dark / tinted / mono icon variants.
8. Construction discipline: few repeated radii/stroke widths on shared axes, tangent joins, boolean-unioned single paths, anchors on
   intersections. Grid fitted AFTER the concept sketch. Golden-ratio
   justification theatre forbidden — report actual measured ratios.
9. Optical pass mandatory: overshoot round/pointed 1–3%, thin horizontals ~6–10%, optical centring (incircle for triangles), counters wider than
   stroke width, taper/ink-trap tight joins in the small-size variant,
   manual optical kerning. Numbers: `references/construction-and-optical-craft.md`.
10. Wordmarks are REAL font outlines, never hand-drawn, never shipped as
    typed: modify 1–2 letters (ranked menu in wordmark-system.md §2),
    outline via `scripts/outline-text.mjs --customise`, font-typing
    distance > 0, licence checked, trail-logged. Derive the compact
    symbol from a wordmark letter. `scripts/wordmark.py` is deprecated.
11. Anti-clip-art + anti-cliché: one unified silhouette, 2–4 facets, one idea only. Banned: `>= 3` identical repeated shapes; plain single-ring
    "O"; stroked loop on a square (mug); white fake holes; bare category
    clichés (leaf, swoosh, mountain, coffee cup, pin, checkmark) without
    an ownable combination. Negative-space second readings: sought, scored.
12. Distinctiveness is scored, not hoped for: composite 0–100
    (`scripts/score-distinctiveness.mjs`: font distance, silhouette,
    memory-draw, legibility, category contrast, system) + screening vs
    corpus/competitors, then human knockout search (WIPO/USPTO/EUIPO)
    — external, never faked, never claim trademark clearance.
13. Evolution-safe: ban gradient/shadow/bevel/thin-stripe/swoosh-wrap/ product-literal cores. Flat skeleton + one cue surviving mono/16px/
    embroidery; 10-year simplification path + future state at export.
14. Route first: `core/blueprints/ROUTER.md`; brief/concept stages precede
    construction blueprints; blueprint `00` loads on every logo request.
15. Illustrations use `var(--*)` OKLCH tokens with fallbacks, never bare hex in web mode (`core/ILLUSTRATION-SYSTEM.md`). Accessibility:
    `role="img"`, `<title>`, `aria-label` standalone, AA contrast.
17. Not done until `lint-svg`, `verify-logo.mjs` (15 gates; `--strict`
    enforces brief/feeling + responsive), `verify-brand.mjs`, feeling
    score (`score-feeling.mjs`: match >= 60, appropriate/distinctive/
    simple each >= 6/10), distinctiveness >= 55, and screening pass.
18. Horizontal lockup mandatory by default (dynamic `viewBox="0 <W> 64"`,
    font-outlined) unless user says "icon only / no wordmark". A single
    typed letter is not a deliverable; monograms route to `02` + `03`.

## Workflow (in order, every brand task)
0. HYDRATE/INIT: `brand-hydrate` first (read-only; brief/concepts/scores/ trail included); new brand: `brand-harness-init` scaffolds brief +
   concepts + authorship trail.
1. BRIEF: `brand-brief` — auto-read `README`/`package.json`/CSS tokens,
   fill `brand-brief.json`, validator must pass. Feeling before form.
2. CONCEPTS: name analysis first (exploitable pairs, path), then noun
   list + mind-map → noun pairs / one metaphor + concept sentence.
3. DIVERGE/ELIMINATE: 50–100 rough → ~15 black-and-white → 3 systems → 1,
   scored appropriateness/distinctiveness/simplicity/feeling match.
4. ARCHITECT+CRAFT: `vector-architect` + `svg-crafter` — construction,
   optical pass, 1–2 customised letters, compact letter, favicon-small.
5. EXPORT: `asset-exporter` — responsive bundle via `export-icon-bundle.mjs` (lockups, wordmark-only, compact symbol,
   future-state/evolution, icon variants, `brand-spec.json`,
   construction diagram, brief/concepts/scores/trail copied in).
6. VERIFY: `vector-verify` — lint + 15 gates + verify-brand + feeling
   score + screening + renders 16/32/64/256px light/dark. Fix, repeat.
7. PRESENT: `present-brand.mjs` — problem → criteria → idea → mark → system, real contexts, concept sentence + feeling profile. Log every
   decision in `authorship-trail.json`; warn unmodified AI/template
   output may be non-exclusive and hard to protect.

## Exact commands (macOS/Linux; .ps1/.bat twins exist)
- Brief: `node scripts/validate-brief.mjs brand-brief.json`
- Concepts: `node scripts/concept-ledger.mjs concepts.json`; name first: `node scripts/name-analysis.mjs --name <Brand> --brief brand-brief.json`
- Feeling: `node scripts/score-feeling.mjs --mark mark.svg --brief brand-brief.json --out scores.json`
- Screening: `node scripts/screen-distinctiveness.mjs --mark mark.svg --competitors <dir>`
- Distinctiveness: `node scripts/score-distinctiveness.mjs --name <Brand> --wordmark wordmark-only.svg --mark mark.svg --bundle <dir> --out distinctiveness.json`
- Lint: `bash scripts/lint-svg.sh <dir>` (`--blocking` for hooks)
- Scaffold: `bash scripts/new-brand.sh --name Acme --palette cobalt-systems --app-id com.example.acme --dir ./acme-brand`
- Export: `node scripts/export-icon-bundle.mjs --mark <m.svg> --mono <mono.svg> --mark-dark <dark.svg> --name <Brand> --bg <hex> --brief brand-brief.json --scores scores.json --out <dir>`
- Verify: `node verification/verify-logo.mjs --target <bundle> [--strict]`; `node verification/verify-brand.mjs --target <dir>`
- Present: `node scripts/present-brand.mjs --bundle <dir>`; Trail: `node scripts/authorship-trail.mjs init|add|show`
- Lockup: `node scripts/outline-text.mjs --lockup --mark <m.svg> --name <Name> --variant light --out lockup-horizontal.svg`
- Stop gate: `bash scripts/stop-gate.sh`; install: `bash scripts/install-kit.sh`

## Pointers (read on demand)
- `references/feeling-meaning-identity.md`, `references/wordmark-system.md`, `references/construction-and-optical-craft.md`,
  `references/gold-standard-marks/`, `references/logo-corpus/`, `verification/visual-checklist.md`.
- `core/DESIGN.md`, `core/GRID-SYSTEM.md`, `core/palettes/`; blueprints `00`–`26` via `ROUTER.md`; 8 skills (`skills/README.md`).

## Bottom priority (re-read before finishing)
Feeling first. One idea. Concept sentence or no candidate. Pure vector. Responsive
family. On grid. Wordmark-first, customised. Lint + 15 gates + feeling pass, or not done.
