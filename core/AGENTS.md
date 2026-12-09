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
4. Every mark ships in 3 variants: `logo-light.svg`,
   `logo-dark.svg`, `logo-mono.svg` (currentColor only).
   Mono and symbolic stay 100% flat, no gradient, no filter.
5. Grids are law. See `core/GRID-SYSTEM.md`: G2 squircle
   path (not `rx`) on 512, 320x320 safe zone, 66x66 safe
   zone inside Android 108, 240x64 lockup, 240x180 bento,
   640x420 hero, 640x400 isometric.
6. Wordmarks are custom geometric `<path>` letterforms.
   Never raw `<text>` in a lockup. Terminal bars take the
   full stem, crossbars ~88%, round bowls overshoot ~2%.
7. Route first. Read `core/blueprints/ROUTER.md`, load
   `00-vector-craft-baseline.md` plus the matched blueprint(s)
   before writing any SVG. Default-unless-overridden: a logo,
   icon, favicon, illustration, or brand-kit request always routes.
8. Illustrations use `var(--*)` OKLCH tokens with fallbacks
   (`fill="var(--card, #181b20)"`), never bare hex in web mode.
   See `core/ILLUSTRATION-SYSTEM.md`.
9. Optical centring beats mathematical centring. Shift by mass
   centroid; play triangles +4% to +6% on X; round caps only
   where the blueprint says so.
10. Accessibility is not optional: `role="img"`, `<title>`,
    `aria-label` where the file stands alone, AA contrast.
11. Never claim a mark is done until `lint-svg`,
    `node verification/verify-logo.mjs` (6 gates), and
    `node verification/verify-brand.mjs` pass.
12. Horizontal lockup is mandatory by default: every logo
    ships `mark-{light,dark,mono}.svg` PLUS
    `lockup-horizontal-{light,dark,mono}.svg` (dynamic
    `viewBox="0 0 <W> 64"`, pure `<path>` wordmarks, never
    raw `<text>`), unless the user says "icon only /
    no wordmark". See blueprint `03` and `scripts/wordmark.py`.
13. Simple lettermark is removed (blueprint 01 deleted):
    a single typed letter is not a deliverable; route monogram
    requests to `02` + `03`, except a geometric monogram.
14. Wordmark craft follows `core/WORDMARK-SYSTEM.md`:
    drawn lettering (never a typed font), overshoot ~2%
    round / ~3% pointed, terminal bars full stem and
    crossbars 88%, kerning pairs in `scripts/wordmark.py`,
    plus a `--small` master for lockups under ~120px wide.

## Workflow (in order, every brand task)
0. HYDRATE / INIT: on an existing repo, `skills/brand-hydrate`
   first (<= 20-line Brand Context Packet, read-only); on a
   new brand, `skills/brand-harness-init` scaffolds it.
1. BRIEF: `skills/brand-brief` — archetype, palette, OS/web
   deliverables, 3-variant requirement, in <= 15 lines.
1b. CONCEPTS: propose 3 mark concepts (different constructions); user picks one first.
2. ARCHITECT: `skills/vector-architect` — pick blueprints
   from ROUTER.md, fix viewBox, safe zone, primitives,
   optical offsets before any SVG XML.
3. CRAFT: `skills/svg-crafter` — hand-write the SVGs,
   light / dark / mono, icon-master, favicon, og-card,
   plus the mandatory horizontal lockups via
   `scripts/wordmark.py` (dynamic viewBox, pure paths).
   Illustrations: `skills/illustration-crafter`.
4. EXPORT: `skills/asset-exporter` — PNG sizes, favicon.ico,
   `site.webmanifest`, Linux `.desktop` paths, and
   `scripts/package-app-icons.sh` for all platforms.
5. VERIFY: `skills/vector-verify` — lint + verify-logo
   (6 gates) + render-brand.sh renders (16/32/64/256px,
   light and dark), fix, repeat.

## Exact commands (macOS / Linux, then Windows)
- Lint one project:  `bash scripts/lint-svg.sh <dir>`
  Windows:           `powershell -File scripts/lint-svg.ps1 -Target <dir>`
  Windows (cmd):     `scripts\lint-svg.bat <dir>`
- Lint, blocking:    `bash scripts/lint-svg.sh --blocking <dir>`
- Scaffold a brand: `bash scripts/new-brand.sh --name Acme --palette cobalt-systems --app-id com.example.acme --dir ./acme-brand`
  Windows:           `powershell -File scripts/new-brand.ps1 -Name Acme -Palette cobalt-systems -AppId com.example.acme -Dir ./acme-brand`
- Package app icons: `bash scripts/package-app-icons.sh --icon icon-master.svg --mono logo-mono.svg --name Acme --app-id com.example.acme --out dist`
  Windows:           `powershell -File scripts/package-app-icons.ps1 -Icon icon-master.svg -Mono logo-mono.svg -Name Acme -AppId com.example.acme -Out dist`
- Export PNGs:       `bash scripts/export-icons.sh <dir>`
  Windows:           `powershell -File scripts/export-icons.ps1 -Target <dir>`
- Verify (render):   `node verification/verify-brand.mjs --target <dir>`
- Wordmark lockup:  `python3 scripts/wordmark.py --name <Name> --variant light --out lockup-horizontal-light.svg`
- Hook lint:         `bash scripts/lint-svg.sh --hook-stdin --blocking` (stdin JSON, exit 2 blocks the edit)
- Stop gate:         `bash scripts/stop-gate.sh` (lints changed SVGs, checks kit symmetry, exit 2 on failure)
- Optimise SVGs:     `node scripts/optimize-svg.mjs <dir>` (runs inside export-icons and package-app-icons)
- Install skills:    `bash scripts/install-kit.sh`
  Windows:           `powershell -File scripts/install-kit.ps1`

## Pointers (read on demand, not by default)
- `core/DESIGN.md` — Brand & Vector Craft Constitution; `references/vector-geometry-and-optical-rules.md` — 6 archetypes, lockups, 2026 specs.
- `core/GRID-SYSTEM.md` — G2 squircle, safe-zone math.
- `core/ILLUSTRATION-SYSTEM.md` — theme-adaptive scenes.
- `core/palettes/*.json` + `*.css` — the 10 OKLCH palettes.
- `core/blueprints/ROUTER.md` — auto-router, read it first.
- `core/blueprints/00`–`26` — the 27 master blueprints.
- `skills/*` — brand-harness-init, brand-hydrate, brand-brief,
  vector-architect, svg-crafter, illustration-crafter,
  asset-exporter, vector-verify (8 skills).
- `configs/` — Claude / Codex / Gemini / Cursor / VS Code
  settings + MCP, with lint + stop-gate hooks.
- `core/integrations/` — web, React, Vue/Svelte/Astro,
  desktop, mobile wiring guides; `core/prompts/` — prompts.
- `verification/playwright.config.ts`, `agent-matrix.md` —
  cross-agent render setup and WCAG contrast criteria.
- `starters/brand-kit-starter/` — working light/dark/mono kit.
- `starters/ui-icon-pack-starter/` — 12 clean 24x24 icons.
- `starters/illustration-pack-starter/` — 4 theme-adaptive scenes.
- `verification/visual-checklist.md` — human eye checks.
- `scripts/wordmark.py` — geometric wordmark generator.
- `core/WORDMARK-SYSTEM.md` — wordmark research & rules.

## Bottom priority (re-read before finishing)
Pure vector. Under budget. Three variants. On grid.
In the safe zone. No fake cutouts. Lint + verify pass, or it is not done.
