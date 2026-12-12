---
name: illustration-crafter
description: Write theme-adaptive vector illustrations (hero, bento, empty-state, isometric, editorial, animated) with var(--*) OKLCH tokens and Light/Dark verification.
---

# illustration-crafter

## When to use
For any illustration request: hero scene, bento spot, empty state,
isometric diagram, editorial art, or animated micro-illustration.
## Inputs
The brief (`brand-brief.json` feeling profile when present),
`core/ILLUSTRATION-SYSTEM.md`, `references/feeling-meaning-identity.md`,
and the matched illustration blueprints (`17`–`22`) mirrored in
`skills/illustration-crafter/blueprints/`.

## Feeling / meaning lens
The mark is a signature — appropriate in feeling, one idea,
deliberately saying little. Illustration is where the identity
system carries the personality the mark cannot: warmth, humour,
craft, place, people. Judge every scene for appropriateness to
the brief's feeling profile (feeling words, archetype,
anti-traits): a technically clean scene that feels wrong for
the brand is a failed scene. Do not load illustration with
literal logo symbolism to compensate for a thin mark, and do
not contradict the mark's feeling (playful scenes under a
severe, premium mark read as two brands). See
`references/feeling-meaning-identity.md`.
## Output
- Hero `640x420`, bento `240x180`, empty-state `160x120`,
  isometric diagram `640x400`, editorial `480x360`,
  animated spot `240x180`, each under 28 KB (spots under 15 KB).
## Rules
- Read `core/ILLUSTRATION-SYSTEM.md` first, then the matched
  blueprint. Default-unless-overridden routing applies.
- Every fill and stroke uses a CSS custom property with a
  safe fallback, for example `fill="var(--card, #181b20)"`,
  `stroke="var(--border, #2e3440)"`,
  `fill="var(--primary, #3b82f6)"`. No bare hex on scene shapes.
- Stroke weights 1.75px–2px, linecap and linejoin round.
  Editorial geometric-line + layered-card craft only.
- Hard bans: hand-drawn blobs, unaligned perspective,
  floating confetti/sparkles, more than 12 gradient stops,
  `<image>`, base64, `<foreignObject>`, `<script>`.
- Animated illustrations: GPU-only `<style>` motion,
  `stroke-dashoffset` draw and pulse beacons, plus
  `@media (prefers-reduced-motion: reduce)` that shows
  the final static state with no motion.
- Verify legibility in both Light (`#FAFAFA`) and Dark
  (`#111318`) modes at 320px and 640px with
  `node verification/verify-brand.mjs --target <dir>`.
  A scene that only works on one theme is not finished.
## Blueprints
Mirrored in `skills/illustration-crafter/blueprints/` (28 files:
`ROUTER.md` + `00`–`26`), identical to `core/blueprints/`.
