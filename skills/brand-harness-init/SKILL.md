---
name: brand-harness-init
description: Scaffold a new brand workspace (including brand-brief.json, concepts.json, authorship-trail.json skeletons) or retrofit brand-icon-harness rules, configs, lint, stop-gate, and verification into an existing repository.
---

# brand-harness-init

## When to use
First, when starting a brand from scratch, or when an existing
repo has no brand harness yet.
## New workspace
1. Run `bash scripts/new-brand.sh --name <Name> --palette <palette>
   --app-id <com.org.app> --dir <dir>` (or `new-brand.ps1`).
2. Check the scaffold includes the brand record skeletons:
   - `brand-brief.json` — schema fields from
     `references/brand-brief.schema.json`: name/story,
     positioning sentence, audience + anxieties, competitors,
     3–5 defined values, 4–6 personality traits as spectra +
     anti-traits, primary archetype (+ at most one secondary),
     feeling words (3 adjectives the viewer should feel),
     meaning/metaphor candidates, contexts/sizes, exclusions.
   - `concepts.json` — schema `references/concepts.schema.json`:
     noun list, mind-map branches, concept sentences, and the
     elimination ledger (50–100 rough → 15 B&W → 3 systems → 1).
   - `authorship-trail.json` — initialised empty via
     `scripts/authorship-trail.mjs` (brief/concept/modification/
     selection decisions get logged as they happen).
   - `scores.json` and `brand-spec.json` placeholders for
     Stage 6 scores and the responsive-system spec.
3. Check the scaffold: `bash scripts/lint-svg.sh <dir>` and
   `node verification/verify-brand.mjs --target <dir>`.
4. Install the skills: `bash scripts/install-kit.sh`.
5. **Brief before drawing.** Fill `brand-brief.json` and run
   `node scripts/validate-brief.mjs` — the brief must validate
   (vague briefs like "modern and cool" are rejected/flagged)
   before any concept sketching or SVG work. No validated
   brief, no drawing.
## Retrofit into an existing repo
1. Run `skills/brand-hydrate` first and keep its packet.
2. Copy `core/AGENTS.md` rules into the repo's `AGENTS.md`,
   copy `configs/` (Claude, Codex, Gemini, Cursor, VS Code),
   and copy `scripts/lint-svg.sh`, `scripts/stop-gate.sh`,
   and `verification/verify-brand.mjs` into the repo.
3. Wire the hooks: PostToolUse `lint-svg --hook-stdin
   --blocking` on `*.svg`, Stop `stop-gate.sh`.
4. Run lint + verify on the existing SVGs, fix failures
   by geometry, never by widening a budget.
5. Add the brand record skeletons above if absent; an existing
   mark with no brief on record gets a Stage 1 brief written
   from evidence (README, site, existing identity) and flagged
   as reconstructed, never presented as the original intent.
## Rules
- Never overwrite a published icon or manifest without
  the packet saying it is a path to update.
- Never claim the retrofit is done until lint + verify pass.
- The harness rules live in `core/`, the skills in `skills/`,
  the hooks in `configs/` — keep them in those places.
- A scaffold without `brand-brief.json` / `concepts.json` /
  `authorship-trail.json` is incomplete, however clean the SVGs.

Scaffold also emits `name-analysis.json` (wordmark-first path + exploitable pairs) and brief wordmark fields (`generationPath`, `wordmarkControls`, `customisations`, `colourRole`, `evolution`).
