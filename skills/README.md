# Skills — brand-icon-harness

Eight skills, in pipeline order. Each `SKILL.md` carries YAML
frontmatter (`name`, `description`) so Claude Code, Codex,
Cursor, Gemini, Windsurf, Zed, and Muse can discover it.

## First principle
A logo must convey the feeling, the meaning, and the brand
identity. Optimise for felt appropriateness + one clear
metaphor + distinctiveness + simplicity — not literal
illustration or geometric cleverness. Method and evidence:
`references/feeling-meaning-identity.md`.

## Feeling-first pipeline (mandatory, in order)
0. **brand-hydrate** — read-only scan; Brand Context Packet
   (<= 20 lines) including brief/concepts/scores/trail when
   present. `brand-harness-init` scaffolds a new brand with
   `brand-brief.json`, `concepts.json`, `authorship-trail.json`.
1. **brand-brief** — Stage 1 Brief: auto-read `README` /
   `package.json` / CSS tokens, fill `brand-brief.json`
   (positioning, audience + anxieties, competitors, defined
   values, personality spectra + anti-traits, archetype,
   exactly 3 feeling words, feeling profile, metaphor
   candidates, exclusions). `scripts/validate-brief.mjs`
   must pass — vague briefs are rejected. No brief, no drawing.
2. **brand-brief** (cont.) — Stage 2 Concepts: noun list +
   mind-map; candidates are two nouns / one metaphor, each
   with a one-sentence rationale. No concept sentence, no
   candidate. Negative-space second readings sought here.
3. **brand-brief** (cont.) — Stage 3 Diverge/Eliminate:
   50–100 rough marks across metaphor families → ~15 in pure
   black-and-white → 3 systems → 1, scored on
   appropriateness / distinctiveness / simplicity / feeling
   match. `scripts/concept-ledger.mjs` enforces the funnel;
   near-identical finalists are rejected.
4. **vector-architect + svg-crafter** — Stage 4 Architect +
   Craft: construction discipline (few radii/stroke widths,
   shared axes, tangent joins, grid fitted after concept,
   actual ratios reported — no golden-ratio theatre),
   mandatory optical pass (overshoot 1–3%, thin horizontals
   6–10%, counters > stroke width), custom letterforms
   (modify 1–3 letters, real font outlines, licence checked),
   favicon-simplified small-size variant, anti-clip-art and
   anti-cliché bans, timelessness filter.
5. **asset-exporter** — Stage 5 Export: responsive bundle via
   `scripts/export-icon-bundle.mjs` — lockups (horizontal +
   stacked, light/dark/mono), wordmark-only, mark
   light/dark/mono/reversed, favicon + favicon-simplified,
   Android layers, full-bleed `icon-master.svg` (1024, rx=0,
   zero `<filter>`) + dark/tinted/mono icon variants,
   `brand-spec.json` (clear-space unit, minimum sizes,
   measured ratios), construction diagram, proof sheet,
   brief/concepts/scores/trail copied into the bundle.
6. **vector-verify** — Stage 6 Verify: `lint-svg` +
   `node verification/verify-logo.mjs` (15 gates: 1–8
   topology/anti-clip-art, no fake white, ink 18%–68% at
   16/32px, Android safe zone, iOS opaque, per-variant
   contrast >= 3:1, full-bleed icon, real font outlines;
   9 reproduction, 10 timelessness, 11 construction,
   12 brief/feeling/appropriateness, 13 responsive system,
   14 wordmark distinctiveness, 15 unintended
   readings/evolution; `--strict` enforces 12–15) + `verify-brand.mjs` +
   `scripts/score-feeling.mjs` (match >= 60,
   appropriate/distinctive/simple each >= 6/10) +
   `scripts/screen-distinctiveness.mjs` + human knockout
   search (WIPO/USPTO — external, never faked).
7. **asset-exporter** (cont.) — Stage 7 Present:
   `scripts/present-brand.mjs` — problem → criteria → idea
   → mark → system, in real contexts, with concept sentence
   and feeling profile. Every decision logged in
   `authorship-trail.json`.

`illustration-crafter` covers theme-adaptive scenes alongside
Stage 4; illustration carries the personality a mark cannot.

## The eight skills
1. **brand-harness-init** — scaffold a new brand workspace
   (brief + concepts + trail skeletons) or retrofit the harness.
2. **brand-hydrate** — fast read-only scan, <= 20-line packet.
3. **brand-brief** — Stages 1–3: brief schema, concepts,
   divergence/elimination.
4. **vector-architect** — blueprints, viewBox, safe zone,
   construction discipline, optical offsets.
5. **svg-crafter** — hand-write light/dark/mono/reversed
   SVGs, optical pass, custom letterforms, icon-master,
   favicon-simplified, og-card.
6. **illustration-crafter** — hero, bento, empty-state,
   isometric, editorial, animated scenes.
7. **asset-exporter** — responsive bundle, PNGs, manifest,
   platform bundles, presentation.
8. **vector-verify** — lint + 15-gate verify-logo +
   verify-brand + feeling score + screening + renders at
   16/32/64/256px.

Install with `bash scripts/install-kit.sh` (or
`scripts/install-kit.ps1` on Windows). It copies all eight
skills, including blueprints mirrored in
`svg-crafter/blueprints/` and `illustration-crafter/blueprints/`
(28 files each: `ROUTER.md` + `00`–`26`), into
`~/.agents/skills/` and `~/.claude/skills/`.

Read `core/blueprints/ROUTER.md` before any skill runs:
brief and concept stages precede construction blueprints,
and `00` loads on every logo / icon / favicon / illustration
/ brand-kit request. Default-unless-overridden, always.

Wordmark system: wordmark-first default path, name analysis before
symbols, 1–2 letter customisations with font-typing distance,
distinctiveness composite, compact letter symbol, future-state
evolution path. Method: `references/wordmark-system.md`; scripts
`name-analysis.mjs`, `score-distinctiveness.mjs`.
