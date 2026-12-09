<!-- Generated for brand-icon-harness. Canonical source: core/AGENTS.md. -->
# Brand & Icon Policy — NON-NEGOTIABLE

## Top priority (overrides everything else)
1. Pure vector only. `<path>`, `<rect>`, `<circle>`, `<ellipse>`,
   `<polygon>`, `<line>`, `<defs>`, `<linearGradient>`, `<clipPath>`,
   `<mask>`. Never `<image>`, `data:image/`, base64, `<foreignObject>`,
   `<script>`, or an external href URL inside an SVG.
2. Size budget: wordmark lockup < 15 KB, app icon < 6 KB,
   24x24 UI icon < 2 KB, scene illustration < 28 KB.
   Coordinates rounded to 2 decimal places.
3. Colour budget: 1 primary + 1 accent + 1 neutral surface.
   No rainbow multi-stop gradient, no glowing drop shadow.
   Calibrated OKLCH only: deep primary (`L 0.22–0.38`) +
   one luminous accent (`L 0.65–0.78`, `C 0.14–0.19`),
   same/adjacent hue; or a single-colour adaptive mark.
   Never muddy brown/rust + pastel orange.
4. Every mark ships in 3 variants: `logo-light.svg`,
   `logo-dark.svg`, `logo-mono.svg` (currentColor only).
   Mono and symbolic stay 100% flat, no gradient, no filter.
5. Grids are law. See `core/GRID-SYSTEM.md`: 320x320 safe
   zone on 512, 66x66 safe zone inside Android 108, 240x64
   lockup, 240x180 bento, 640x420 hero, 640x400 isometric.
   Marks span `19..81` on the 100 grid. App icon master is
   a full-bleed `1024x1024` opaque square, NO `rx`/`ry`, NO `<filter>`.
6. Wordmarks are REAL font outlines, never hand-drawn paths.
   Render the name in a real geometric font (`Plus Jakarta
   Sans` 600, `Space Grotesk` 700, `Outfit`, or `Inter`,
   tracking `-0.025em`) and outline it with
   `scripts/outline-text.mjs` (cap `29.67px` horizontal,
   `1.618:1`; `24px` stacked, `2.0:1`). Never raw `<text>`
   in a lockup, never hand-written letter coordinates.
   `scripts/wordmark.py` is deprecated — do not use it.
7. Anti-clip-art: every mark fuses two domain concepts
   into ONE unified, interlocking silhouette ("1 + 1 = 1")
   with 2–4 facets. Banned: `>= 3` identical repeated
   shapes; a plain single-ring "O" outline; a stroked loop
   on a square (mug); white shapes faking holes. Study
   `references/gold-standard-marks/` before drawing.
8. Route first. Read `core/blueprints/ROUTER.md`, load
   `00-vector-craft-baseline.md` plus the matched blueprint(s)
   before writing any SVG. Default-unless-overridden: a logo,
   icon, favicon, illustration, or brand-kit request always routes.
9. Illustrations use `var(--*)` OKLCH tokens with fallbacks
   (`fill="var(--card, #181b20)"`), never bare hex in web mode.
   See `core/ILLUSTRATION-SYSTEM.md`.
10. Optical centring beats mathematical centring. Shift by mass
    centroid; play triangles +4% to +6% on X; round caps only
    where the blueprint says so.
11. Accessibility is not optional: `role="img"`, `<title>`,
    `aria-label` where the file stands alone, AA contrast.
12. Never claim a mark is done until `lint-svg`,
    `node verification/verify-logo.mjs` (8 gates), and
    `node verification/verify-brand.mjs` pass.
13. Horizontal lockup is mandatory by default: every logo
    ships `mark-{light,dark,mono}.svg` PLUS
    `lockup-horizontal-{light,dark,mono}.svg` (dynamic
    `viewBox="0 0 <W> 64"`, font-outlined wordmarks, never
    raw `<text>`), unless the user says "icon only /
    no wordmark". See blueprint `03` and
    `scripts/outline-text.mjs`.
14. Simple lettermark is removed (blueprint 01 deleted):
    a single typed letter is not a deliverable; route monogram
    requests to `02` + `03`, except a geometric monogram.

## Workflow (in order, every brand task)
0. HYDRATE / INIT: on an existing repo, `skills/brand-hydrate`
   first (<= 20-line Brand Context Packet, read-only); on a
   new brand, `skills/brand-harness-init` scaffolds it.
1. BRIEF: `skills/brand-brief` — auto-read `README` /
   `package.json` / CSS tokens, archetype, "1 + 1 = 1"
   fusion, palette, OS/web deliverables, in <= 12 lines.
1b. CONCEPTS: propose 3 mark concepts (A architectural cut,
   B interlocking ribbon/fold, C eccentric/orbital — different
   constructions, not colour tweaks); user picks one first.
2. ARCHITECT: `skills/vector-architect` — pick blueprints
   from ROUTER.md, fix viewBox, safe zone, primitives,
   optical offsets, base-unit (`u`) grid before any SVG XML.
3. CRAFT: `skills/svg-crafter` — hand-write the SVGs,
   light / dark / mono, icon-master, favicon, og-card,
   plus the mandatory horizontal lockups via
   `scripts/outline-text.mjs` (real font outlines).
   Illustrations: `skills/illustration-crafter`.
4. EXPORT: `skills/asset-exporter` — 20-file bundle via
   `scripts/export-icon-bundle.mjs`, PNG sizes, favicon.ico,
   `site.webmanifest`, Linux `.desktop` paths, and
   `scripts/package-app-icons.sh` for all platforms.
5. VERIFY: `skills/vector-verify` — lint + verify-logo
   (8 gates) + verify-brand + render-brand.sh renders
   (16/32/64/256px, light and dark), fix, repeat.

## Exact commands (macOS / Linux, then Windows)
- Lint one project:  `bash scripts/lint-svg.sh <dir>`
  Windows:           `powershell -File scripts/lint-svg.ps1 -Target <dir>`
  Windows (cmd):     `scripts\lint-svg.bat <dir>`
- Lint, blocking:    `bash scripts/lint-svg.sh --blocking <dir>`
- Scaffold a brand: `bash scripts/new-brand.sh --name Acme --palette cobalt-systems --app-id com.example.acme --dir ./acme-brand`
- Package app icons: `bash scripts/package-app-icons.sh --icon icon-master.svg --mono logo-mono.svg --name Acme --app-id com.example.acme --out dist`
- Export bundle:     `node scripts/export-icon-bundle.mjs --mark <mark.svg> --mono <mark-mono.svg> --mark-dark <mark-dark.svg> --name <Brand> --bg <token> --out <dir>`
- Verify (logo):     `node verification/verify-logo.mjs --target <bundle-dir>`
- Verify (render):   `node verification/verify-brand.mjs --target <dir>`
- Wordmark lockup:  `node scripts/outline-text.mjs --lockup --mark <mark.svg> --name <Name> --variant light --out lockup-horizontal.svg`
- Hook lint:         `bash scripts/lint-svg.sh --hook-stdin --blocking` (stdin JSON, exit 2 blocks the edit)
- Stop gate:         `bash scripts/stop-gate.sh` (lints changed SVGs, checks kit symmetry, exit 2 on failure)
- Optimise SVGs:     `node scripts/optimize-svg.mjs <dir>` (runs inside export-icons and package-app-icons)
- Install skills:    `bash scripts/install-kit.sh`

## Pointers (read on demand, not by default)
- `core/DESIGN.md` — Constitution; `references/grid-and-typography-rules.md` — base-unit grid, golden-ratio lockups, OKLCH palettes, font outlining.
- `references/gold-standard-marks/` — 4 verified reference marks (folded pin, aperture core, monolith, crescent).
- `core/GRID-SYSTEM.md` — safe-zone math; `core/palettes/*.json` + `*.css` — the 10 OKLCH palettes.
- `core/blueprints/ROUTER.md` — auto-router, read it first; `00`–`26` — the 27 master blueprints; `skills/*` — 8 skills (see `skills/README.md`).
- `configs/` — Claude / Codex / Gemini / Cursor / VS Code settings + MCP, with lint + stop-gate hooks.
- `starters/brand-kit-starter/` — working light/dark/mono kit; `starters/ui-icon-pack-starter/` — 12 clean 24x24 icons.
- `verification/visual-checklist.md` — human eye checks; `scripts/outline-text.mjs` — real font-to-path outliner.

## Bottom priority (re-read before finishing)
Pure vector. Under budget. Three variants. On grid.
In the safe zone. No fake cutouts. No clip-art. Real type.
Lint + verify pass, or it is not done.
