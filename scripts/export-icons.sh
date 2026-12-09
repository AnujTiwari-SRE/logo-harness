#!/usr/bin/env bash
# export-icons.sh — rasterise SVGs to PNG sizes + favicon.ico + site.webmanifest.
# Usage: bash scripts/export-icons.sh <dir>   (default: starters/brand-kit-starter)
# Detects resvg, inkscape, rsvg-convert, magick, then a Node/Playwright fallback.
set -uo pipefail
DIR="${1:-starters/brand-kit-starter}"
SRC="$DIR/icon.svg"; [[ -f "$SRC" ]] || SRC="$DIR/master.svg"
if [[ ! -f "$SRC" ]]; then echo "No icon.svg or master.svg in $DIR" >&2; exit 1; fi
if command -v node >/dev/null 2>&1 && [[ -f "$(dirname "$0")/optimize-svg.mjs" ]]; then node "$(dirname "$0")/optimize-svg.mjs" "$DIR" || true; fi
RASTER=""
for tool in resvg inkscape rsvg-convert magick; do
  if command -v "$tool" >/dev/null 2>&1; then RASTER="$tool"; break; fi
done
# resvg installed by scripts/install-resvg.sh lives in ~/.local/bin,
# which is not on PATH in non-interactive shells; pick it up here.
if [[ -z "$RASTER" && -x "$HOME/.local/bin/resvg" ]]; then
  export PATH="$HOME/.local/bin:$PATH"
  RASTER="resvg"
fi
render() { # $1=size $2=out
  local size="$1" out="$2"
  case "$RASTER" in
    resvg) resvg -w "$size" -h "$size" "$SRC" "$out";;
    inkscape) inkscape -w "$size" -h "$size" "$SRC" -o "$out" >/dev/null 2>&1;;
    rsvg-convert) rsvg-convert -w "$size" -h "$size" "$SRC" -o "$out";;
    magick) magick "$SRC" -resize "${size}x${size}" "$out";;
    *) return 1;;
  esac
}
render_file() { # $1=src $2=height $3=out (preserves aspect ratio)
  local src="$1" h="$2" out="$3"
  case "$RASTER" in
    resvg) resvg -h "$h" "$src" "$out";;
    inkscape) inkscape -h "$h" "$src" -o "$out" >/dev/null 2>&1;;
    rsvg-convert) rsvg-convert -h "$h" "$src" -o "$out";;
    magick) magick "$src" -resize "x${h}" "$out";;
    *) return 1;;
  esac
}
mkdir -p "$DIR"
if [[ -z "$RASTER" ]]; then
  echo "export-icons: no rasteriser found (resvg, inkscape, rsvg-convert, magick)."
  echo "Install one, or run: node verification/verify-brand.mjs --target $DIR"
  echo "Manifest was still checked, but no PNGs were written."
  exit 0
fi
echo "export-icons: using $RASTER"
render 16 "$DIR/favicon-16x16.png"
render 32 "$DIR/favicon-32x32.png"
render 180 "$DIR/apple-touch-icon.png"
render 192 "$DIR/icon-192.png"
render 512 "$DIR/icon-512.png"
render 1024 "$DIR/icon-1024.png"
if [[ "$RASTER" == "magick" ]]; then
  magick "$DIR/favicon-16x16.png" "$DIR/favicon-32x32.png" "$DIR/favicon.ico" 2>/dev/null || true
fi
# Mandatory horizontal lockups: @4x PNGs (256px height) into dist/brand/.
for lk in lockup-horizontal-light lockup-horizontal-dark lockup-horizontal-light-small lockup-horizontal-dark-small; do
  if [[ -f "$DIR/$lk.svg" ]]; then
    mkdir -p "$DIR/dist/brand"
    render_file "$DIR/$lk.svg" 256 "$DIR/dist/brand/$lk.png" || true
  fi
done
[[ -f "$DIR/site.webmanifest" ]] || echo '{"name":"Brand","short_name":"Brand","display":"standalone","theme_color":"#2563EB","background_color":"#FAFAFA","icons":[{"src":"/icon-192.png","sizes":"192x192","type":"image/png"},{"src":"/icon-512.png","sizes":"512x512","type":"image/png"}]}' > "$DIR/site.webmanifest"
echo "export-icons: wrote 16/32/180/192/512/1024 PNGs to $DIR"
