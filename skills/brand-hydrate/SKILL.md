---
name: brand-hydrate
description: Stage 0 hydrate — fast read-only scan of an existing repo returning a <=20-line Brand Context Packet (including feeling words, concept sentence, archetype) before any brand edit.
---

# brand-hydrate

## Pipeline — Stage 0: hydrate
Stage 0 of the pipeline (0 hydrate, 1 brief, 2 concepts,
3 diverge/eliminate, 4 architect+craft, 5 export, 6 verify,
7 present). Hydrate establishes what already exists —
including the feeling/meaning record — before anyone draws.

## When to use
First, on any existing repo, before brief, concepts,
`vector-architect`, or any edit.
## How (read-only, 2–4 files plus the brand record)
1. Read `tokens.css` (or the theme CSS) for existing colours.
2. Read `public/favicon*`, `logo*.svg`, and `manifest.webmanifest`
   (or `site.webmanifest`) for existing viewBoxes and paths.
3. Read the brand record when present: `brand-brief.json`
   (feeling words, archetype, anti-traits, exclusions),
   `concepts.json` (concept sentences, elimination state),
   `scores.json` (appropriate/distinctive/simple + feeling
   scores), `authorship-trail.json` (decisions, letterform
   modifications, licence checks), `brand-spec.json`
   (responsive system, clear space, minimum sizes). Missing
   files are a gap to report, not a reason to invent a brief.
4. Note the app's Light/Dark surfaces and its icon sizes.
5. Note assets NOT to touch: published icons, manifests, and
   any file the repo's own docs mark as generated.
## Output — Brand Context Packet (<= 20 lines)
1. Existing colours (OKLCH or hex, with the file they came from).
2. Feeling words, concept sentence, and archetype from
   `brand-brief.json` / `concepts.json` — or "no brief on
   record: Stage 1 required before drawing".
3. Existing viewBoxes per logo / icon file.
4. File paths to update, in order.
5. Assets NOT to touch, with a one-line reason each.
6. Gaps: missing dark/mono/favicon variant; missing or stale
   brief/concepts/scores/trail/spec records.
## Rules
- Read-only. Never write, edit, delete, or run a build.
- Scan 2–4 files, not the whole repo. If a file is missing,
  say so in one line and move on.
- Hand the packet to the next stage (brief if no valid
  `brand-brief.json`, else concepts/architect as its state
  dictates) and stop. The packet is the input; it is not
  the work.
- Use `configs/agents/brand-hydrator.md` when a subagent
  does this scan for you.

Hydrate also reports generation path, letter customisations, distinctiveness composite and evolution/future-state records when present.
