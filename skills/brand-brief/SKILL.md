---
name: brand-brief
description: Extract a brand brief for a logo, icon, favicon, or brand kit: archetype, palette, OS/web deliverables, and 3-variant requirements.
---

# brand-brief

## Drawing-with-Thought pipeline — Stage 1: Auto-Context & Brand Brief
This skill is Stage 1 of the 5-stage pipeline (see
`skills/README.md`). Nothing after this stage starts until
the brief below is locked in <= 12 lines.

## When to use
First, on every brand task, before any geometry or SVG.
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
## Output (<= 12 lines)
1. Brand name and domain personality, in one line.
2. Mark archetype — exactly one of the six in
   `references/vector-geometry-and-optical-rules.md` §1:
   `geometric-monogram`, `negative-space-cutout`,
   `modular-grid`, `single-weight-line`, `isometric-prism`,
   or `emblem-badge`.
3. The "1 + 1 = 1" conceptual fusion, in one line: two
   concrete brand ideas merged into ONE unified,
   interlocking silhouette (e.g. "viewport brackets +
   focal prism = one viewfinder"). No fusion, no mark.
4. Palette: one file from `core/palettes/`, with its OKLCH
   primary + secondary tokens — calibrated: deep primary
   (`L 0.22–0.38`) + one luminous accent (`L 0.65–0.78`,
   `C 0.14–0.19`), same/adjacent hue; or a single-colour
   adaptive mark. Never muddy brown/rust + pastel orange.
5. Deliverables: brand lockups, web favicon, iOS `1024x1024`,
   Android `108x108dp` adaptive layers (foreground /
   background / monochrome), plus light / dark / mono.
6. OS targets: web, macOS/iOS, Android, Linux, or a subset.
7. Constraints: max 3 colours, size budgets, safe zones.
8. What the mark must read as at 16px, in one line.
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

## Wordmark (real font outlines, never hand-drawn)
- Case is a brand decision: lowercase = approachable
  (Google, Stripe, Airbnb), all caps = authority (IBM).
  Record the case in the brief; the generator renders the
  name exactly as given.
- Name length: names beyond ~10-12 characters get a
  shortened wordmark or lean on the symbol. Never initials
  as a typed lettermark (a simple monogram is removed from
  this harness); a geometric monogram built from primitives
  per `references/vector-geometry-and-optical-rules.md` §1.1
  is a valid archetype. Never a shrunken wordmark squeezed
  into a fixed width.
- Wordmarks are rendered from a real geometric font
  (`Plus Jakarta Sans` 600, `Space Grotesk` 700, `Outfit`,
  or `Inter`) and outlined by `scripts/outline-text.mjs`.
  NEVER hand-write SVG `<path>` coordinates for a brand
  name — hand-drawn stick letters are banned by
  `verify-logo.mjs` gate 8.
