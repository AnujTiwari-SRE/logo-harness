---
name: asset-exporter
description: Run export-icons to rasterise PNG sizes (16–1024), generate favicon.ico, and emit site.webmanifest plus Linux .desktop icon paths.
---

# asset-exporter

## Drawing-with-Thought pipeline — Stage 4: Multi-Scale Proof Sheet Generation
This skill is Stage 4 of the 5-stage pipeline (see
`skills/README.md`). Every bundle ships a proof sheet;
no mark is handed over on coordinates alone.

## When to use
Fourth, after svg-crafter passes lint.
## Inputs
A lint-passing directory of SVGs (usually a starter kit
or a `new-brand` scaffold), and the target sizes.
## 2026 bundle (mandatory, 20 files)
- Build the full bundle with `node scripts/export-icon-bundle.mjs
  --mark <mark.svg> --mono <mark-mono.svg> --mark-dark <mark-dark.svg>
  --name <Brand> --bg <token> --out <dir>`:
  `mark.svg`, `mark-mono.svg`, `mark-dark.svg`,
  `lockup-horizontal.svg`, `lockup-horizontal-dark.svg`,
  `lockup-horizontal-mono.svg`, `lockup-stacked.svg`,
  `lockup-stacked-dark.svg`, `lockup-stacked-mono.svg`,
  `favicon.svg` (+ 16/32 PNGs), `android-foreground.svg`,
  `android-background.svg`, `android-monochrome.svg`,
  `icon-master.svg`, `ios-appstore-1024.png`, `mark-64.png`,
  `mark-256.png`, and `proof-sheet.html`.
- Lockups are built by shelling out to
  `scripts/outline-text.mjs` (real font outlines, never
  hand-drawn paths). `icon-master.svg` is a full-bleed
  `1024x1024` opaque square (`rx="0"`, zero `<filter>`),
  with the mark in the 62% safe zone; the mark variant is
  chosen by CONTRAST against the background (whichever
  variant's primary contrasts more wins — a luminance
  threshold fails on medium-teal backgrounds). The
  `ios-appstore-1024.png` is rendered FROM
  `icon-master.svg`, never from the bare mark.
- The proof sheet shows the mark at `16x16`, `32x32`,
  `64x64`, `256x256` on light, dark, and 1-bit monochrome
  surfaces, horizontally flipped, inside the Android
  adaptive circle/squircle mask (`66x66dp` safe zone
  overlay), in horizontal + stacked lockups, and the iOS
  app-store PNG.
## Output
- `favicon-16x16.png`, `favicon-32x32.png`
- `apple-touch-icon.png` (180x180, solid backing)
- `icon-192.png`, `icon-512.png`, `icon-1024.png`
- `favicon.ico` (16 + 32, where a rasteriser supports it)
- `site.webmanifest` (icons 192 / 512, maskable + any)
- Linux `.desktop` icon name and hicolor install paths
## Rules
- Run `bash scripts/export-icons.sh <dir>` on macOS/Linux,
  or `powershell -File scripts/export-icons.ps1 -Target <dir>`
  on Windows. The script detects resvg, inkscape,
  rsvg-convert, magick, or a Node / Playwright fallback,
  in that order. Do not hand-rasterise with a new tool.
- Never export from a file that failed lint. Never upscale
  a 16px render to make a 512px file.
- The manifest `theme_color` and `background_color` come
  from the palette file, not from a guess.
- Verify the exported PNGs exist and are non-empty before
  handing off to vector-verify.

## v2 update
- After rasterising, run `scripts/package-app-icons.sh`
  (or `.ps1`) to build the full platform bundle: web,
  linux, apple, android, windows, and extensions folders
  from `icon-master.svg` and `logo-mono.svg`.
- `scripts/export-icons.sh` now also calls the SVG
  optimiser where available. PNG exports still need a
  rasteriser (resvg, inkscape, rsvg-convert, or magick).

## Lockup (mandatory by default)
- Export crisp @4x (256px height, proportional width,
  transparent background) PNGs: `lockup-horizontal-light.png`
  and `lockup-horizontal-dark.png` into `dist/brand/`
  whenever the lockup SVGs are present.
