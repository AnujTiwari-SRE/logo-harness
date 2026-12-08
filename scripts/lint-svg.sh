#!/usr/bin/env bash
# lint-svg.sh — brand-icon-harness SVG linter.
# Usage: bash scripts/lint-svg.sh [--blocking] <dir> [<dir>...]
# Exit 0 = pass, 1 = fail, 2 = fail in --blocking mode.
set -uo pipefail
BLOCKING=0
if [[ "${1:-}" == "--blocking" ]]; then BLOCKING=1; shift; fi
TARGETS=("$@")
if [[ ${#TARGETS[@]} -eq 0 ]]; then TARGETS=("."); fi
FAIL=0
fail() { echo "FAIL: $1" >&2; FAIL=1; }
while IFS= read -r -d '' f; do
  size=$(wc -c < "$f" | tr -d ' ')
  # 24x24 UI icons get a 4 KB budget, everything else 15 KB.
  if grep -q 'viewBox="0 0 24 24"' "$f"; then limit=4096; else limit=15360; fi
  if [[ "$size" -gt "$limit" ]]; then fail "$f is $size bytes, over the $limit byte budget"; fi
  if ! grep -q 'viewBox=' "$f"; then fail "$f has no viewBox attribute"; fi
  if grep -qiE '<image|data:image|base64' "$f"; then fail "$f embeds a raster image or base64 payload"; fi
  if grep -qiE '<foreignObject|<script' "$f"; then fail "$f contains <foreignObject> or <script>"; fi
  case "$(basename "$f")" in
    *mono*.svg)
      if grep -qiE 'fill="#[0-9a-f]{3,8}"|fill="rgb\(|stroke="#[0-9a-f]{3,8}"|stroke="rgb\(|fill="oklch|stroke="oklch' "$f"; then
        fail "$f is a mono variant but contains a hardcoded colour (use currentColor only)"
      fi
      ;;
  esac
done < <(find "${TARGETS[@]}" -type f -name '*.svg' -print0 2>/dev/null)
if [[ "$FAIL" -ne 0 ]]; then
  if [[ "$BLOCKING" -eq 1 ]]; then exit 2; else exit 1; fi
fi
echo "lint-svg: OK — all SVGs pass in ${TARGETS[*]}"
exit 0
