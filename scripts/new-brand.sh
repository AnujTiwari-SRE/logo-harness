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
# Feeling-first scaffolding: brief + concepts + authorship trail.
# The brief skeleton intentionally FAILS validate-brief.mjs until a
# human/agent fills it with real positioning, feeling words, and
# anti-traits — no drawing before the brief validates (AGENTS rule 1).
cat > "$DIR/brand-brief.json" <<EOF
{
  "name": "$NAME",
  "story": "TODO: one or two sentences — why this brand exists",
  "positioning": "TODO: for [audience], $NAME is the [category] that [difference]",
  "audience": { "who": "TODO", "anxieties": ["TODO"] },
  "competitors": ["TODO", "TODO"],
  "values": [
    { "value": "TODO", "definedAs": "TODO: observable behaviour, not a slogan" },
    { "value": "TODO", "definedAs": "TODO" },
    { "value": "TODO", "definedAs": "TODO" }
  ],
  "personalitySpectra": { "playfulSerious": 0, "boldSubtle": 0, "technicalHuman": 0, "calmDynamic": 0 },
  "antiTraits": ["TODO", "TODO"],
  "archetype": { "primary": "Creator" },
  "feelingWords": ["TODO", "TODO", "TODO"],
  "feelingProfile": { "warmCold": 0, "friendlySerious": 0, "boldSubtle": 0, "calmDynamic": 0, "stablePlayful": 0, "premiumAccessible": 0 },
  "metaphorCandidates": ["TODO", "TODO", "TODO"],
  "contexts": ["app icon", "favicon 16px", "web header"],
  "exclusions": ["TODO: forms/colours/cliches that are off-limits"],
  "generationPath": "wordmark-first",
  "wordmarkControls": { "case": "title", "trackingEm": -0.025, "weight": "semibold", "construction": "geometric" },
  "customisations": ["TODO: 1-2 letter customisations, e.g. tilt:4:-8"],
  "colourRole": "symbol-colour-neutral-wordmark",
  "evolution": { "equityCue": "TODO: the one cue that survives simplification",
    "simplificationPath": ["remove container/detail, keep symbol + wordmark", "drop wordmark only after measured recognition >=80%"] }
}
EOF
cat > "$DIR/concepts.json" <<EOF
{
  "nounList": [],
  "mindMap": {},
  "candidates": [],
  "elimination": { "shortlist15": [], "systems3": [], "final": null, "rounds": [] }
}
EOF
if [[ -f "$HARNESS/scripts/name-analysis.mjs" ]] && command -v node >/dev/null 2>&1; then
  node "$HARNESS/scripts/name-analysis.mjs" --name "$NAME" --out "$DIR/name-analysis.json" >/dev/null || true
fi
if [[ -f "$HARNESS/scripts/authorship-trail.mjs" ]] && command -v node >/dev/null 2>&1; then
  node "$HARNESS/scripts/authorship-trail.mjs" init --brand "$NAME" --out "$DIR/authorship-trail.json" >/dev/null || true
fi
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

Files: brand-brief.json, concepts.json, name-analysis.json, authorship-trail.json (fill the
brief first — it must pass validate-brief.mjs before any drawing),
master.svg, icon-master.svg, logo-light.svg, logo-dark.svg, logo-mono.svg,
icon.svg, favicon.svg, og-card.svg, site.webmanifest, brand-sheet.html.
Platform bundle: dist/ (web, linux, apple, android, windows, extensions).

Pipeline: brief -> name analysis -> concepts (noun pairs + concept sentences) -> diverge
50-100 / eliminate to 15 B&W / 3 systems / 1 -> architect + craft ->
export responsive bundle -> verify (15 gates + feeling score) -> present.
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
