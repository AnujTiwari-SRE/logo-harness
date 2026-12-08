#!/usr/bin/env bash
# new-brand.sh — scaffold a brand asset workspace from starters/brand-kit-starter/.
# Usage: bash scripts/new-brand.sh --name Acme --palette cobalt-systems --dir ./acme-brand
set -euo pipefail
NAME="Brand"; PALETTE="cobalt-systems"; DIR=""
while [[ $# -gt 0 ]]; do
  case "$1" in
    --name) NAME="$2"; shift 2;;
    --palette) PALETTE="$2"; shift 2;;
    --dir) DIR="$2"; shift 2;;
    *) echo "Unknown argument: $1" >&2; exit 1;;
  esac
done
if [[ -z "$DIR" ]]; then echo "--dir is required" >&2; exit 1; fi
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
# Brand the lockups: replace the starter wordmark with the brand name.
if command -v sed >/dev/null 2>&1; then
  for f in "$DIR"/logo-light.svg "$DIR"/logo-dark.svg "$DIR"/logo-mono.svg; do
    sed -i.bak "s/>BRAND</>$(printf '%s' "$NAME" | tr 'a-z' 'A-Z')</" "$f" && rm -f "$f.bak"
  done
  sed -i.bak "s/\"name\": \"Brand\"/\"name\": \"$NAME\"/" "$DIR/site.webmanifest" && rm -f "$DIR/site.webmanifest.bak"
fi
# Install the 5 skills (including svg-crafter/blueprints) for every agent.
mkdir -p "$DIR/.agents/skills" "$DIR/.claude/skills"
cp -r "$HARNESS/skills/." "$DIR/.agents/skills/"
cp -r "$HARNESS/skills/." "$DIR/.claude/skills/"
cat > "$DIR/README.md" <<EOF
# $NAME — brand kit

Scaffolded by brand-icon-harness (scripts/new-brand.sh).
Palette: $PALETTE (see palette.json / palette.css).

Files: master.svg, logo-light.svg, logo-dark.svg, logo-mono.svg,
icon.svg, favicon.svg, site.webmanifest, brand-sheet.html.

Verify: bash <harness>/scripts/lint-svg.sh . && node <harness>/verification/verify-brand.mjs --target .
EOF
echo "new-brand: $NAME ($PALETTE) scaffolded in $DIR"
