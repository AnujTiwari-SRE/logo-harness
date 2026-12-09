---
name: brand-brief
description: Extract a brand brief for a logo, icon, favicon, or brand kit: archetype, palette, OS/web deliverables, and 3-variant requirements.
---

# brand-brief

## When to use
First, on every brand task, before any geometry or SVG.
## Inputs
The user's words, any existing logo, the brand name, and the
places the mark must live (web, iOS, Android, Linux, print).
## Output (<= 15 lines)
1. Brand name and one-line archetype (for example: fintech vault).
2. Palette: one file from `core/palettes/`, with its OKLCH primary.
3. Deliverables: light / dark / mono, icon, favicon, lockup, sizes.
4. OS targets: web, macOS/iOS, Android, Linux, or a subset.
5. Constraints: max 3 colours, size budgets, safe zones.
6. What the mark must read as at 16px, in one line.
## Rules
- Ask at most one question, and only if the palette or the
  deliverable list is genuinely undecided. Default palette
  is `cobalt-systems`; default deliverables are the full
  3-variant bundle plus icon and favicon.
- After the brief, always propose 3 mark concepts (different
  constructions, not colour tweaks); the user picks one
  before any kit is built. One concept per construction
  idea — never the same mark in 3 colours.
- Never invent a palette. Pick one of the 10 in
  `core/palettes/`. Never promise a 4th colour.
- Never promise a raster, a photo, or a gradient with more
  than 2 stops. Write the brief, hand it to vector-architect.

## v2 update
- The brief now also covers illustrations (hero, bento, empty-state,
  isometric, editorial, animated) and platform bundles (web, linux,
  apple, android, windows, extensions) via `package-app-icons`.
- Ask the app archetype too: devtools/CLI, cloud/SRE, desktop
  productivity, or mobile consumer SaaS (blueprints 23–26).
- Default palette is still `cobalt-systems`; default deliverables
  are the 3-variant bundle plus `icon-master.svg` and `og-card.svg`.

## Lockup (mandatory by default)
- Always list `lockup-horizontal-{light,dark,mono}.svg` and
  `lockup-horizontal-{light,dark}.png` in the default
  deliverables table, alongside `mark-{light,dark,mono}.svg`.
- Only omit the lockups when the user explicitly says
  "icon only / no wordmark".

## Wordmark (research-grounded)
- Case is a brand decision: lowercase = approachable
  (Google, Stripe, Airbnb), all caps = authority (IBM).
  Record the case in the brief; the generator renders the
  name exactly as given.
- Name length: names beyond ~10-12 characters get a
  shortened wordmark or lean on the symbol. Never initials
  (monogram is removed from this harness) and never a
  shrunken wordmark squeezed into a fixed width.
