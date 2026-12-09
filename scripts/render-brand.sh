#!/usr/bin/env bash
# render-brand.sh — SEE the mark before claiming it done.
# Renders every SVG in <dir> to PNGs (256 + 64, plus 32 + 16 for marks,
# logos, favicons, icons) and builds a contact sheet (review.html) that
# shows each render on light and dark backgrounds, so the agent and the
# user judge pixels, not coordinates.
# Usage: bash scripts/render-brand.sh <dir> [out-dir]
#   out-dir defaults to <dir>/.renders (ignored by git).
# Requires resvg — install with: bash scripts/install-resvg.sh
set -uo pipefail
DIR="${1:?usage: render-brand.sh <dir> [out-dir]}"
OUT="${2:-$DIR/.renders}"
if ! command -v resvg >/dev/null 2>&1; then
  if [[ -x "$HOME/.local/bin/resvg" ]]; then export PATH="$HOME/.local/bin:$PATH"; fi
fi
if ! command -v resvg >/dev/null 2>&1; then
  echo "render-brand: resvg not found. Install it first:" >&2
  echo "  bash scripts/install-resvg.sh" >&2
  exit 2
fi
mkdir -p "$OUT"
shopt -s nullglob
svgs=("$DIR"/*.svg)
[[ ${#svgs[@]} -gt 0 ]] || { echo "render-brand: no SVGs in $DIR" >&2; exit 1; }
echo "render-brand: using $(resvg --version)"
{
echo "<!doctype html><html><head><meta charset='utf-8'><title>Render review — $DIR</title>"
echo "<style>body{font-family:system-ui,sans-serif;margin:32px} .row{display:flex;gap:16px;align-items:center;margin:12px 0} .light{background:#FAFAFA;padding:12px} .dark{background:#111318;padding:12px} img{display:block} h2{margin:28px 0 4px}</style></head><body>"
echo "<h1>Render review — $DIR</h1><p>Every SVG at 256 / 64 / 32 / 16 px, on light and dark. Look before you ship.</p>"
for svg in "${svgs[@]}"; do
  base="$(basename "$svg" .svg)"
  echo "  $base"
  resvg -w 256 "$svg" "$OUT/$base-256.png"
  resvg -w 64 "$svg" "$OUT/$base-64.png"
  if [[ "$base" == mark-* || "$base" == logo-* || "$base" == favicon* || "$base" == icon* || "$base" == master* ]]; then
    resvg -w 32 "$svg" "$OUT/$base-32.png"
    resvg -w 16 "$svg" "$OUT/$base-16.png"
    sizes="256 64 32 16"
  else
    sizes="256 64"
  fi
  echo "<h2>$base</h2>"
  for bg in light dark; do
    echo "<div class='row $bg'>"
    for s in $sizes; do
      echo "<span><img src='$base-$s.png' width='$s' alt='$base $s px'><small style='color:#888'>${s}px</small></span>"
    done
    echo "</div>"
  done
done
echo "</body></html>"
} > "$OUT/review.html"
echo "render-brand: wrote ${#svgs[@]} SVGs x sizes to $OUT + review.html"
