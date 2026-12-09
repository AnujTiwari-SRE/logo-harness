#!/usr/bin/env bash
# new-brand.sh — scaffold a brand asset workspace from starters/brand-kit-starter/.
# Usage: bash scripts/new-brand.sh --name Acme --palette cobalt-systems --app-id com.example.acme --dir ./acme-brand
set -euo pipefail
NAME="Brand"; PALETTE="cobalt-systems"; APP_ID=""; DIR=""
while [[ $# -gt 0 ]]; do
  case "$1" in
    --name) NAME="$2"; shift 2;;
    --palette) PALETTE="$2"; shift 2;;
    --app-id) APP_ID="$2"; shift 2;;
    --dir) DIR="$2"; shift 2;;
    *) echo "Unknown argument: $1" >&2; exit 1;;
  esac
done
if [[ -z "$DIR" ]]; then echo "--dir is required" >&2; exit 1; fi
if [[ -z "$APP_ID" ]]; then
  slug="$(printf '%s' "$NAME" | tr '[:upper:]' '[:lower:]' | tr -cd 'a-z0-9')"
  APP_ID="com.example.$slug"
fi
HARNESS="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
if [[ ! -f "$HARNESS/core/palettes/$PALETTE.json" ]]; then
  echo "Unknown palette: $PALETTE" >&2
  echo "Available: $(ls "$HARNESS/core/palettes/"*.json | xargs -n1 basename | sed 's/.json//' | tr '\n' ' ')" >&2
  exit 1
fi
mkdir -p "$DIR"
cp -r "$HARNESS/starters/brand-kit-starter/." "$DIR/"
cp -f "$HARNESS/core/palettes/$PALETTE.json" "$DIR/palette.json"
cp -f "$HARNESS/core/palettes/$PALETTE.css" "$DIR/palette.css"
# Wordmarks are geometric paths now, so there is no <text> to rebrand.
# Only the manifest name is branded.
if command -v sed >/dev/null 2>&1; then
  sed -i.bak "s/\"name\": \"Brand\"/\"name\": \"$NAME\"/" "$DIR/site.webmanifest" && rm -f "$DIR/site.webmanifest.bak"
fi
mkdir -p "$DIR/.agents/skills" "$DIR/.claude/skills"
cp -r "$HARNESS/skills/." "$DIR/.agents/skills/"
cp -r "$HARNESS/skills/." "$DIR/.claude/skills/"
cat > "$DIR/README.md" <<EOF
# $NAME — brand kit

Scaffolded by brand-icon-harness (8 skills installed in .agents/skills/ and .claude/skills/) (scripts/new-brand.sh).
Palette: $PALETTE (see palette.json / palette.css).
App ID: $APP_ID

Files: master.svg, icon-master.svg, logo-light.svg, logo-dark.svg, logo-mono.svg,
icon.svg, favicon.svg, og-card.svg, site.webmanifest, brand-sheet.html.
Platform bundle: dist/ (web, linux, apple, android, windows, extensions).

Verify: bash <harness>/scripts/lint-svg.sh . && node <harness>/verification/verify-brand.mjs --target .
EOF
# Generate the mandatory horizontal + stacked lockups for the name.
# scripts/outline-text.mjs renders the name in a real geometric font
# (Plus Jakarta Sans 600, bundled) and outlines the glyphs — never
# hand-drawn paths. scripts/wordmark.py is deprecated; do not call it.
# The starter mark is a 100x100 chevron + dot (19..81 safe envelope);
# replace mark-*.svg with the brand's own mark before shipping.
if command -v node >/dev/null 2>&1; then
  for v in light dark mono; do
    node "$HARNESS/scripts/outline-text.mjs" --lockup --mark "$DIR/mark-$v.svg" --name "$NAME" --variant "$v" --out "$DIR/lockup-horizontal-$v.svg"
    node "$HARNESS/scripts/outline-text.mjs" --lockup --stacked --mark "$DIR/mark-$v.svg" --name "$NAME" --variant "$v" --out "$DIR/lockup-stacked-$v.svg"
  done
  # Regenerate the full-bleed 1024 app icon master from the mark.
  node "$HARNESS/scripts/export-icon-bundle.mjs" --mark "$DIR/mark-light.svg" --mono "$DIR/mark-mono.svg" --mark-dark "$DIR/mark-dark.svg" --name "$NAME" --bg "#2563EB" --out "$DIR/bundle" >/dev/null
  cp -f "$DIR/bundle/icon-master.svg" "$DIR/icon-master.svg"
  cp -f "$DIR/bundle/ios-appstore-1024.png" "$DIR/ios-appstore-1024.png"
else
  echo "new-brand: node not found; keeping starter BRAND lockups" >&2
fi
bash "$HARNESS/scripts/package-app-icons.sh" --icon "$DIR/icon-master.svg" --mono "$DIR/logo-mono.svg" --name "$NAME" --app-id "$APP_ID" --out "$DIR/dist"
echo "new-brand: $NAME ($PALETTE, $APP_ID) scaffolded in $DIR"
