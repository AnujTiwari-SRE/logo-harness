---
name: asset-exporter
description: Run export-icons to rasterise PNG sizes (16–1024), generate favicon.ico, and emit site.webmanifest plus Linux .desktop icon paths.
---

# asset-exporter

## When to use
Fourth, after svg-crafter passes lint.
## Inputs
A lint-passing directory of SVGs (usually a starter kit
or a `new-brand` scaffold), and the target sizes.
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
