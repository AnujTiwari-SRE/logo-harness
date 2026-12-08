<!-- Generated for brand-icon-harness. Canonical source: core/AGENTS.md. -->
# Brand & Icon Policy — NON-NEGOTIABLE

## Top priority (overrides everything else)
1. Pure vector only. `<path>`, `<rect>`, `<circle>`, `<ellipse>`,
   `<polygon>`, `<line>`, `<defs>`, `<linearGradient>`, `<clipPath>`,
   `<mask>`. Never `<image>`, `data:image/`, base64, `<foreignObject>`,
   `<script>`, or an external href URL inside an SVG.
2. Size budget: wordmark lockup < 15 KB, app icon < 6 KB,
   24x24 UI icon < 2 KB. Coordinates rounded to 2 decimal places.
3. Colour budget: 1 primary + 1 accent + 1 neutral surface.
   No rainbow multi-stop gradient, no glowing drop shadow.
4. Every mark ships in 3 variants: `logo-light.svg`,
   `logo-dark.svg`, `logo-mono.svg` (currentColor only).
5. Grids are law. See `core/GRID-SYSTEM.md`: 24x24 UI icon,
   64x64 favicon, 512x512 app icon, 240x64 lockup, 320x320
   safe zone inside 512, 66x66 safe zone inside Android 108.
6. Route first. Read `core/blueprints/ROUTER.md`, load
   `00-vector-craft-baseline.md` plus the matched blueprint(s)
   before writing any SVG. Default-unless-overridden: a logo,
   icon, favicon, or brand-kit request always routes.
7. Optical centring beats mathematical centring. Shift by mass
   centroid; play triangles +4% to +6% on X; round caps only
   where the blueprint says so.
8. Accessibility is not optional: `role="img"`, `<title>`,
   `aria-label` where the file stands alone, AA contrast.
9. Never claim a mark is done until `lint-svg` and
   `node verification/verify-brand.mjs` pass, or the task
   is not finished.

## Workflow (in order, every brand task)
1. BRIEF: `skills/brand-brief` — archetype, palette, OS/web
   deliverables, 3-variant requirement, in <= 15 lines.
2. ARCHITECT: `skills/vector-architect` — pick blueprints
   from ROUTER.md, fix viewBox, safe zone, primitives,
   optical offsets before any SVG XML.
3. CRAFT: `skills/svg-crafter` — hand-write the SVGs,
   light / dark / mono, icon, favicon.
4. EXPORT: `skills/asset-exporter` — PNG sizes, favicon.ico,
   `site.webmanifest`, Linux `.desktop` paths.
5. VERIFY: `skills/vector-verify` — lint + Playwright
   16/32/64/256px light/dark sheet, fix, repeat.

## Exact commands (macOS / Linux, then Windows)
- Lint one project:  `bash scripts/lint-svg.sh <dir>`
  Windows:           `powershell -File scripts/lint-svg.ps1 -Target <dir>`
  Windows (cmd):     `scripts\lint-svg.bat <dir>`
- Lint, blocking:    `bash scripts/lint-svg.sh --blocking <dir>`
- Scaffold a brand: `bash scripts/new-brand.sh --name Acme --palette cobalt-systems --dir ./acme-brand`
  Windows:           `powershell -File scripts/new-brand.ps1 -Name Acme -Palette cobalt-systems -Dir ./acme-brand`
- Export PNGs:       `bash scripts/export-icons.sh <dir>`
  Windows:           `powershell -File scripts/export-icons.ps1 -Target <dir>`
- Verify (render):   `node verification/verify-brand.mjs --target <dir>`
- Install skills:    `bash scripts/install-kit.sh`
  Windows:           `powershell -File scripts/install-kit.ps1`

## Pointers (read on demand, not by default)
- `core/DESIGN.md` — Brand & Vector Craft Constitution.
- `core/GRID-SYSTEM.md` — viewBox, squircle, safe-zone math.
- `core/palettes/*.json` + `*.css` — the 10 OKLCH palettes.
- `core/blueprints/ROUTER.md` — auto-router, read it first.
- `core/blueprints/00`–`16` — the 17 master blueprints.
- `skills/*` — brand-brief, vector-architect, svg-crafter,
  asset-exporter, vector-verify.
- `starters/brand-kit-starter/` — working light/dark/mono kit.
- `starters/ui-icon-pack-starter/` — 12 clean 24x24 icons.
- `verification/visual-checklist.md` — human eye checks.

## Bottom priority (re-read before finishing)
Pure vector. Under budget. Three variants. On grid.
In the safe zone. Lint + verify pass, or it is not done.
