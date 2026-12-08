#!/usr/bin/env bash
# install-kit.sh — install the 8 brand-icon-harness skills globally.
# Usage: bash scripts/install-kit.sh [--dir <harness-root>]
set -euo pipefail
HARNESS="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
while [[ $# -gt 0 ]]; do case "$1" in --dir) HARNESS="$2"; shift 2;; *) shift;; esac; done
for dest in "$HOME/.agents/skills" "$HOME/.claude/skills"; do
  mkdir -p "$dest"
  cp -r "$HARNESS/skills/." "$dest/"
done
echo "install-kit: 8 skills installed to ~/.agents/skills/ and ~/.claude/skills/"
echo "  brand-harness-init, brand-hydrate, brand-brief, vector-architect, svg-crafter, illustration-crafter, asset-exporter, vector-verify"
echo "  (svg-crafter/blueprints/ and illustration-crafter/blueprints/ each carry all 28 blueprint files.)"
