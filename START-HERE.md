# START-HERE — logo-harness

A logo must convey the feeling, the meaning, and the brand
identity. This harness is feeling-first and wordmark-first:
the name identifies, one controlled deviation is remembered,
and symbol-only is earned at >= 80% measured recognition —
the famous-company standard, enforced by gates.

## Read this first (10 minutes)
1. `core/AGENTS.md` — the whole policy, 120 lines.
2. `references/feeling-meaning-identity.md` — why a mark
   feels right: strategy inputs, archetypes, metaphor,
   shape → feeling evidence.
3. `references/wordmark-system.md` — the famous-company
   rulebook: generation paths, one-deviation menu, feeling
   controls, distinctiveness composite.
4. `core/blueprints/ROUTER.md` — how a request picks
   blueprints. Brief/concept stages come before construction.

## Your first task (15 minutes)
Each command below is a documented invocation from this
repository; the purpose is stated before it. Run them from
the repository root.

Install the 8 skills into your agent's skills directory:
```bash
bash scripts/install-kit.sh
```

Scaffold a brand workspace (brief + concepts + authorship
trail skeletons, starter kit, chosen palette):
```bash
bash scripts/new-brand.sh --name Acme --palette cobalt-systems --app-id com.example.acme --dir ./acme-brand
```

Validate the starter's filled example brief (the model to
copy; it passes 22/22):
```bash
node scripts/validate-brief.mjs starters/brand-kit-starter/brand-brief.json
```
The scaffolded `acme-brand/brand-brief.json` is a skeleton
that intentionally fails this check until you fill it with
real positioning, exactly 3 feeling words, anti-traits, and
metaphor candidates. No drawing before the brief validates —
that is rule 1, not a suggestion.

Lint the scaffolded SVGs:
```bash
bash scripts/lint-svg.sh ./acme-brand
```

Run the 15-gate verifier on a reference bundle to see a
passing report:
```bash
node verification/verify-logo.mjs --target verification/test-marks/localcraft-folded-pin/bundle
```
Gates 12–15 skip on that pre-upgrade bundle; add `--strict`
to see them enforced as failures. A bundle built by the
current pipeline carries the records those gates need.

Look at 16px first, always. If the mark reads at 16px, the
geometry is sound. If it only reads at 256px, simplify.

## The pipeline, in order
0. **brand-hydrate / brand-harness-init** — read-only scan
   of an existing brand, or scaffold a new one (brief +
   concepts + trail).
1. **brand-brief** — fill `brand-brief.json`; validator
   must pass. Feeling before form.
2. **Concepts** — name analysis first (exploitable letter
   pairs, generation path), then noun list + mind-map →
   noun pairs / one metaphor + one-sentence rationale.
   No concept sentence, no candidate.
3. **Diverge/eliminate** — 50–100 rough marks across
   metaphor families → ~15 in pure black-and-white → 3
   systems → 1, scored on appropriateness, distinctiveness,
   simplicity, feeling match.
4. **vector-architect + svg-crafter** — construction
   discipline (few repeated radii, tangent joins, grid
   fitted after the concept), optical pass, wordmark as real
   font outlines with 1–2 customised letters, compact symbol
   derived from a wordmark letter, favicon designed small
   first. **illustration-crafter** covers theme-adaptive
   scenes alongside this stage.
5. **asset-exporter** — responsive bundle via
   `export-icon-bundle.mjs` (lockups, wordmark-only, compact
   symbol, icon variants, favicon pair, brand-spec,
   construction diagram, future-state/evolution, records),
   platform bundles via `package-app-icons`.
6. **vector-verify** — lint + 15 gates (`--strict` for
   logo/identity) + verify-brand + feeling score +
   distinctiveness screening + renders at 16/32/64/256px,
   light and dark. Fix, repeat.
7. **Present** — `present-brand.mjs`: problem → criteria →
   idea → mark → system, in real contexts, with the concept
   sentence and feeling profile. Every decision logged in
   `authorship-trail.json`.

## Where things live
- Policy: `core/AGENTS.md`. Method:
  `references/feeling-meaning-identity.md` +
  `references/wordmark-system.md`. Numbers:
  `references/construction-and-optical-craft.md`,
  `core/GRID-SYSTEM.md`.
- Palettes: `core/palettes/` — 10 OKLCH palettes;
  `cobalt-systems` is a good first palette.
- Starters: `starters/brand-kit-starter/` is a complete kit
  whose example brief and concepts pass the gates. Copy its
  shapes before inventing new ones.
- Reference marks: `references/gold-standard-marks/` (folded
  pin, aperture core, monolith, crescent), each with a
  verified bundle under `verification/test-marks/`.
- Icons: `starters/ui-icon-pack-starter/` shows the 24x24,
  stroke-width 1.75 house style. Match it exactly.
- Illustrations: `starters/illustration-pack-starter/` —
  theme-adaptive scenes via `var(--*)` tokens.

## What good looks like
A mark that feels like the brand (feeling match >= 60,
appropriate/distinctive/simple each >= 6/10), is one
silhouette at 16px and the same silhouette at 512px, reads
in one colour and reversed, carries one controlled deviation
anyone can remember, scores >= 55 on distinctiveness with
font-typing distance > 0, ships as a responsive family with
clear-space and minimum sizes, has a 10-year simplification
path, and passes lint + 15 gates with no warnings.

## Platform packaging and hooks
Package platform icon bundles (web, Linux, Apple, Android,
Windows, browser extensions, social/store banners):
```bash
bash scripts/package-app-icons.sh --icon starters/brand-kit-starter/icon-master.svg --mono starters/brand-kit-starter/logo-mono.svg --name Acme --app-id com.example.acme --out ./dist
```

Optional editor hooks (review the settings file before
copying it into your own configuration): copy
`configs/claude-settings.json` to `.claude/settings.json`
for SVG linting on every edit and a stop-gate at turn end.
The lint script's hook mode exits 2 to block a bad edit;
the stop-gate script checks changed SVGs and brand-kit
symmetry:
```bash
bash scripts/lint-svg.sh --hook-stdin --blocking
bash scripts/stop-gate.sh
```

Optimise SVGs in a directory (strips metadata, comments,
and empty groups; rounds decimals to 2 places; also runs
inside the exporters):
```bash
node scripts/optimize-svg.mjs <dir>
```

Framework wiring guides live in `core/integrations/`
(web/PWA, React/Vite/Next.js/TanStack, Vue/Svelte/Astro,
Electron/Tauri/Linux, Expo/React Native/Android/iOS).
`verification/agent-matrix.md` lists setup and pass criteria
per agent. Blueprints run `00`, `02`–`26`: illustrations
are `17`–`22`, app archetypes are `23`–`26`.
