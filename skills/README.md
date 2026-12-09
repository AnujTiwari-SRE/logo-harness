# Skills — brand-icon-harness

Eight skills, in pipeline order. Each `SKILL.md` carries YAML
frontmatter (`name`, `description`) so Claude Code, Codex,
Cursor, Gemini, Windsurf, Zed, and Muse can discover it.

## Drawing-with-Thought pipeline (mandatory, in order)
1. **brand-brief** — Stage 1: Auto-Context & Brand Brief
   (<= 12 lines: auto-read `README`/`package.json`/CSS
   tokens first, then name & personality, one of the six
   archetypes, the "1 + 1 = 1" conceptual fusion, calibrated
   OKLCH palette, deliverable bundle).
2. **vector-architect** — Stage 2: 3-Concept Divergence
   (A architectural/monogram cut, B interlocking faceted
   ribbon/fold with a 4u–6u diagonal slit, C eccentric /
   golden-ratio orbital mark) → Stage 3: Base-Unit Grid
   Refinement (integer/`1.618` multiples of one base unit
   `u`, 45° miters, eccentric taper, overshoot 1.5%–2%).
   Anti-clip-art bans: never repeat >= 3 identical shapes,
   never a plain single-ring outline, never a stroked loop
   on a square, never fake white holes.
3. **svg-crafter** — Stage 3: Primitive Assembly & True Boolean
   Compilation (2–4 facets, primitives only, no fake white
   cutouts, `scripts/boolean-compile.mjs`, stroke-to-path;
   wordmarks are real font outlines via
   `scripts/outline-text.mjs`, never hand-drawn paths).
4. **asset-exporter** — Stage 4: Multi-Scale Proof Sheet
   Generation (`scripts/export-icon-bundle.mjs`: 20-file
   2026 bundle incl. full-bleed `icon-master.svg` (1024,
   rx=0, zero `<filter>`) + `proof-sheet.html` at
   16/32/64/256, light/dark/mono, flip, Android mask,
   lockups).
5. **vector-verify** — Stage 5: Automated Verification Gate
   (`node verification/verify-logo.mjs`: 8 gates — topology
   + anti-clip-art, no fake white, ink 18%–68% at 16/32px,
   Android safe zone, iOS opaque, per-variant contrast
   >= 3:1, full-bleed icon, real font outlines; then
   `verify-brand.mjs`; nothing is done until both pass).
`brand-hydrate` runs first (read-only scan) and
`brand-harness-init` scaffolds; `illustration-crafter`
covers theme-adaptive scenes alongside Stage 3.

1. **brand-harness-init** — scaffold a new brand workspace
   or retrofit the harness into an existing repo.
2. **brand-hydrate** — fast read-only scan returning a
   <= 20-line Brand Context Packet before any edit.
3. **brand-brief** — extract archetype, palette, deliverables.
4. **vector-architect** — pick blueprints, fix viewBox and
   safe zone, define primitives and optical offsets.
5. **svg-crafter** — hand-write light / dark / mono SVGs,
   `icon-master.svg`, favicon, `og-card.svg`.
6. **illustration-crafter** — theme-adaptive hero, bento,
   empty-state, isometric, editorial, and animated scenes.
7. **asset-exporter** — rasterise PNGs (including @4x lockup
   PNGs at 256px height into `dist/brand/`), build favicon.ico,
   `site.webmanifest`, and platform bundles.
8. **vector-verify** — lint + 8-gate `verify-logo.mjs` +
   Playwright render verification at 16/32/64/256px (logos)
   and 320/640px (illustrations), plus WCAG contrast scores
   in the report.

Install with `bash scripts/install-kit.sh` (or
`scripts/install-kit.ps1` on Windows). It copies all eight
skills, including blueprints mirrored in
`svg-crafter/blueprints/` and `illustration-crafter/blueprints/`
(28 files each: `ROUTER.md` + `00`–`26`), into
`~/.agents/skills/` and `~/.claude/skills/`.

Read `core/blueprints/ROUTER.md` before any skill runs:
the router decides which blueprints load, and `00` loads
on every logo / icon / favicon / illustration / brand-kit
request. Default-unless-overridden, always.
