# logo-harness

A feeling-first logo, favicon, and app-icon design harness
for AI coding agents. A logo must convey the feeling, the
meaning, and the brand identity — so this harness optimises
for felt appropriateness + one clear metaphor +
distinctiveness + simplicity (Sagi Haviv), not literal
illustration or geometric cleverness. A logo identifies
(Paul Rand); the wider system carries personality.

The generation standard is the famous-company one: the name
identifies, one controlled deviation is remembered (Google's
tilted `e`, Samsung's crossbar-less `A`, FedEx's E/x arrow),
and symbol-only is earned, not chosen — Mastercard dropped
its name in select contexts in 2019 only after recognition
passed 80%. Wordmark-first is therefore the default path;
symbol-only is gated on measured recognition.

AI-generated logos usually fail in predictable ways: a stock
icon plus a typed wordmark, no brief, no concept, convergent
ideas, hairline strokes that vanish at 16px, gradients that
collapse in one colour, and marks nobody can own. This
harness counters each failure with a gate, on Linux, macOS,
and Windows. It mirrors the architecture of
`frontend-ui-harness`.

## The promise
- **No drawing before the brief validates.** `brand-brief.json`
  (positioning, audience + anxieties, competitors, defined
  values, personality spectra + anti-traits, archetype,
  exactly 3 feeling words, feeling profile, metaphor
  candidates, exclusions, generation path, wordmark controls,
  colour role, evolution path) must pass
  `scripts/validate-brief.mjs`. Vague briefs ("modern, cool,
  clean") are rejected.
- **Concept before geometry.** Name analysis first
  (`scripts/name-analysis.mjs` searches the name for
  exploitable letter pairs before any symbol is invented),
  then noun list + mind-map: every candidate is two nouns /
  one metaphor with a one-sentence rationale. No concept
  sentence, no candidate. Diverge 50–100 rough marks across
  metaphor families, cut to ~15 in pure black-and-white,
  then 3 systems, then 1 (Allan Peters' funnel, gated by
  `scripts/concept-ledger.mjs`).
- **Wordmarks are real font outlines, customised.** Bundled
  Plus Jakarta Sans SemiBold / Space Grotesk Bold (OFL),
  outlined with `scripts/outline-text.mjs`; 1–2 letters
  modified (terminal cut, tilt, join, negative space, square
  dot, arch, colour split). Typed-font output is measured
  and rejected by font-typing distance. Never raw `<text>`,
  never hand-drawn letter paths.
- **Feeling is scored.** `scripts/score-feeling.mjs` maps
  form parameters (curvature, angularity, weight, openness,
  symmetry, dynamism) plus case/tracking/weight/construction
  controls onto the brief's semantic-differential target.
  Shipping bar: feeling match >= 60 and
  appropriate/distinctive/simple each >= 6/10.
- **Distinctiveness is scored, not hoped for.** A 0–100
  composite (`scripts/score-distinctiveness.mjs`:
  font-typing distance, 16/32px silhouette uniqueness,
  memory-draw simplicity, legibility, category contrast,
  system flexibility; shipping bar >= 55), silhouette
  screening against a local corpus and competitors, then a
  human trademark knockout search (WIPO/USPTO/EUIPO) —
  external, never faked, never claimed as clearance.
- **Pure vector, under budget.** No `<image>`, embedded raster data,
  `<script>`, or external hrefs in SVGs; paint attributes
  are hex, never `oklch()`. Lockup < 15 KB, app icon < 6 KB,
  24x24 icon < 2 KB, scene < 28 KB. Marks span `19..81` on
  the 100 grid. 10 calibrated OKLCH palettes, max 3 colours
  per mark (1 primary + 1 accent + 1 neutral).
- **A responsive family, not one file.** The exporter emits
  a bundle of about 40 files with records attached: marks
  (light/dark/mono/reversed), horizontal + stacked lockups,
  wordmark-only, compact symbol derived from a wordmark
  letter, favicon + favicon-simplified (designed at 16px,
  not scaled), Android layers, full-bleed `icon-master.svg`
  (1024x1024 opaque square, `rx=0`, zero `<filter>` — the OS
  applies its own mask) + dark/tinted/mono icon variants,
  `brand-spec.json` (clear-space unit, minimum sizes,
  measured ratios), construction diagram, proof sheet,
  presentation page, `future-state.svg` + `evolution.json`
  (the 10-year simplification path), and the
  brief/concepts/scores/authorship-trail records. One
  command (`scripts/package-app-icons.sh`) also packages
  platform bundles for web, Linux, Apple, Android, Windows,
  and browser extensions, plus social/store banners.
- **15 verification gates.** `verification/verify-logo.mjs`:
  (1) topology/anti-clip-art, (2) no fake white, (3) ink
  density 18–68% at 16/32px, (4) Android safe zone, (5) iOS
  opaque master, (6) per-variant contrast >= 3:1, (7)
  full-bleed icon, (8) real font outlines, (9) reproduction
  (blur/squint, stroke/counter minimums at 16px, one-colour,
  reversed, busy background), (10) timelessness,
  (11) construction discipline, (12) brief/feeling,
  (13) responsive system, (14) wordmark distinctiveness,
  (15) unintended readings + evolution path. Gates 12–15
  skip on pre-upgrade bundles unless `--strict` enforces
  them. `verification/verify-brand.mjs` adds render checks
  at 16/32/64/256px on light `#FAFAFA` and dark `#111318`
  (Playwright when available, static audit fallback
  otherwise — it says which mode ran).
- **Anti-clip-art, anti-cliché.** One unified silhouette,
  2–4 facets, one idea only. Banned: >= 3 identical repeated
  shapes, plain single-ring "O", stroked loop on a square,
  white fake holes, bare category clichés (leaf, swoosh,
  mountain, coffee cup, pin, checkmark) without an ownable
  combination, and evolution-unsafe cores (gradients,
  shadows, bevels, thin stripes, swoosh-wraps).
- **Authorship trail.** Every decision is logged
  (`scripts/authorship-trail.mjs`); unmodified AI/template
  output may be non-exclusive and hard to protect, and the
  harness says so at export and presentation time.
- **26 auto-routed blueprints + router** (`00`, `02`–`26`;
  blueprint `01`, the single typed letter, was removed — a
  typed letter is not a deliverable). Brief/concept stages
  precede construction blueprints; blueprint `00` loads on
  every logo request.
- **Theme-adaptive illustrations** via `var(--*)` OKLCH
  tokens with safe fallbacks.
- **Hooks and configs.** A PostToolUse hook lints every
  edited SVG and blocks on failure; a Stop hook re-lints
  changed SVGs and checks brand-kit symmetry. `configs/`
  covers Claude Code, Codex, Gemini, Cursor, VS Code, and
  Windsurf/Zed/Muse entry files; `core/integrations/`
  wires output into web/PWA, React, Vue/Svelte/Astro,
  desktop, and mobile.

## Quick start
```bash
git clone <this-repo> logo-harness
cd logo-harness
bash scripts/install-kit.sh          # installs the 8 skills
bash scripts/new-brand.sh --name Acme --palette cobalt-systems --app-id com.example.acme --dir ./acme-brand
node scripts/validate-brief.mjs starters/brand-kit-starter/brand-brief.json
bash scripts/lint-svg.sh ./acme-brand
node verification/verify-logo.mjs --target verification/test-marks/localcraft-folded-pin/bundle
```
The scaffolded `acme-brand/brand-brief.json` is a skeleton
that intentionally fails validation until it is filled with
real positioning, feeling words, and anti-traits — no
drawing before the brief validates. The starter's filled
example brief above passes 22/22; use it as the model.
Windows (PowerShell): use `scripts/install-kit.ps1`,
`scripts/new-brand.ps1`, `scripts/lint-svg.ps1`,
`scripts/package-app-icons.ps1`. Windows (cmd):
`scripts/lint-svg.bat`.

## Layout
- `core/AGENTS.md` — the policy. Read it first.
- `references/feeling-meaning-identity.md` — the feeling
  method: strategy inputs, archetypes, metaphor, shape →
  feeling evidence, free books/references with legal status.
- `references/wordmark-system.md` — the famous-company
  rulebook: generation paths, one-deviation menu, feeling
  controls, lockup division of labour, distinctiveness
  composite, evolution-safe cores.
- `references/construction-and-optical-craft.md` —
  construction discipline and optical-correction numbers.
- `references/brand-brief.schema.json`,
  `references/concepts.schema.json` — the brief/concept
  contracts the gates enforce.
- `references/gold-standard-marks/` — 4 verified reference
  marks (folded pin, aperture core, monolith, crescent).
- `references/logo-corpus/` — silhouette hashes + cliché
  list for distinctiveness screening.
- `references/fonts/` — bundled Plus Jakarta Sans SemiBold
  and Space Grotesk Bold (OFL 1.1) for real font outlines.
- `core/DESIGN.md` — brand & vector craft constitution.
- `core/GRID-SYSTEM.md` — viewBox and safe-zone math.
- `core/ILLUSTRATION-SYSTEM.md` — theme-adaptive scenes.
- `core/palettes/` — 10 OKLCH palettes (`.json` + `.css`).
- `core/blueprints/` — `ROUTER.md` + 26 blueprints (`00`,
  `02`–`26`), mirrored into the svg-crafter and
  illustration-crafter skills.
- `core/integrations/` — web/PWA, React, Vue/Svelte/Astro,
  desktop, mobile wiring guides.
- `core/prompts/` — architect, crafter, and review prompts.
- `configs/` — multi-agent settings, MCP, and hook templates.
- `skills/` — 8 skills: brand-harness-init, brand-hydrate,
  brand-brief, vector-architect, svg-crafter,
  illustration-crafter, asset-exporter, vector-verify.
- `starters/brand-kit-starter/` — working kit with a filled
  example brief + concepts that pass the gates.
- `starters/ui-icon-pack-starter/` — 12 clean 24x24 icons.
- `starters/illustration-pack-starter/` — theme-adaptive scenes.
- `scripts/` — validate-brief, name-analysis,
  concept-ledger, score-feeling, screen-distinctiveness,
  score-distinctiveness, outline-text, export-icon-bundle,
  present-brand, authorship-trail, new-brand, install-kit,
  lint-svg, stop-gate, optimize-svg, package-app-icons.
  (`scripts/wordmark.py` is deprecated — stick letters fail
  gate 8; use `outline-text.mjs`.)
- `verification/` — `verify-logo.mjs` (15 gates),
  `verify-brand.mjs`, `test-marks/` reference bundles,
  visual checklist, agent matrix.

## Workflow
0. `brand-hydrate` — read-only scan (brief/concepts/scores/
   trail included), <= 20-line packet. New brand:
   `brand-harness-init` scaffolds brief + concepts + trail.
1. `brand-brief` — fill `brand-brief.json`; the validator
   must pass. Feeling before form.
2. Concepts — name analysis first, then noun list +
   mind-map → noun pairs / one metaphor + concept sentence.
3. Diverge/eliminate — 50–100 rough → ~15 black-and-white →
   3 systems → 1, scored on appropriateness,
   distinctiveness, simplicity, feeling match.
4. `vector-architect` + `svg-crafter` — construction
   discipline, optical pass, 1–2 customised letters, compact
   letter symbol, favicon designed small first.
   `illustration-crafter` — theme-adaptive scenes alongside.
5. `asset-exporter` — responsive bundle via
   `export-icon-bundle.mjs`, platform bundles via
   `package-app-icons`.
6. `vector-verify` — lint + 15 gates (`--strict` for
   logo/identity) + verify-brand + feeling score +
   screening + renders at 16/32/64/256px, light and dark.
7. Present — `present-brand.mjs`: problem → criteria →
   idea → mark → system, in real contexts, with the concept
   sentence and feeling profile. Decisions logged in the
   authorship trail.

## Rules that never bend
Feeling first. One idea. Concept sentence or no candidate.
Pure vector. Responsive family. On grid. Wordmark-first,
customised. Lint + 15 gates + feeling pass, or it is not
done. See `START-HERE.md` for the first task, and
`core/AGENTS.md` for the full policy.

## License
MIT — see `LICENSE`. Copyright (c) 2026 Anuj Kumar Tiwari.
