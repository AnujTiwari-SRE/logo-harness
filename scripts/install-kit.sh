#!/usr/bin/env bash
# install-kit.sh — install the 5 brand-icon-harness skills globally.
# Usage: bash scripts/install-kit.sh [--dir <harness-root>]
set -euo pipefail
HARNESS="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
while [[ $# -gt 0 ]]; do case "$1" in --dir) HARNESS="$2"; shift 2;; *) shift;; esac; done
for dest in "$HOME/.agents/skills" "$HOME/.claude/skills"; do
  mkdir -p "$dest"
  cp -r "$HARNESS/skills/." "$dest/"
done
echo "install-kit: 5 skills installed to ~/.agents/skills/ and ~/.claude/skills/"
echo "  brand-brief, vector-architect, svg-crafter, asset-exporter, vector-verify"
echo "  (svg-crafter/blueprints/ carries all 18 blueprint files.)"
