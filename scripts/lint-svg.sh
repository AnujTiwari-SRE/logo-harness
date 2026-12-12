#!/usr/bin/env bash
# lint-svg.sh — brand-icon-harness SVG linter.
# Usage: bash scripts/lint-svg.sh [--blocking] <dir> [<dir>...]
# Exit 0 = pass, 1 = fail, 2 = fail in --blocking mode.
set -uo pipefail
BLOCKING=0; HOOK_STDIN=0
while [[ $# -gt 0 ]]; do
  case "$1" in
    --blocking) BLOCKING=1; shift;;
    --hook-stdin) HOOK_STDIN=1; shift;;
    *) break;;
  esac
done
TARGETS=("$@")
if [[ ${#TARGETS[@]} -eq 0 ]]; then TARGETS=("."); fi
FAIL=0
fail() { echo "FAIL: $1" >&2; FAIL=1; }
# --hook-stdin: read a JSON tool payload from stdin, extract the edited
# .svg file path, skip non-SVG files with exit 0.
if [[ "$HOOK_STDIN" -eq 1 ]]; then
  payload="$(cat)"
  hook_file=""
  if command -v python3 >/dev/null 2>&1; then
    hook_file="$(printf '%s' "$payload" | python3 -c 'import json,sys; d=json.load(sys.stdin); print(d.get("tool_input",{}).get("file_path","") or d.get("file_path",""))' 2>/dev/null || true)"
  fi
  if [[ -z "$hook_file" ]]; then
    hook_file="$(printf '%s' "$payload" | grep -oE '"file_path"[[:space:]]*:[[:space:]]*"[^"]*"' | head -1 | sed -E 's/.*"file_path"[[:space:]]*:[[:space:]]*"([^"]*)".*/\1/')"
  fi
  if [[ -z "$hook_file" || "$hook_file" != *.svg ]]; then
    echo "lint-svg: hook-stdin skipped non-SVG file: ${hook_file:-<none>}"
    exit 0
  fi
  if [[ ! -f "$hook_file" ]]; then
    echo "lint-svg: hook-stdin file not found: $hook_file" >&2
    exit 0
  fi
  TARGETS=("$hook_file")
fi
while IFS= read -r -d '' f; do
  # Reference files (real brand wordmarks kept for measurement, not
  # harness output) live under a directory with a .research-only
  # marker; they are third-party artwork and are never linted.
  dir="$(dirname "$f")"
  skip=0
  while [[ "$dir" != "." && "$dir" != "/" ]]; do
    if [[ -f "$dir/.research-only" ]]; then skip=1; break; fi
    dir="$(dirname "$dir")"
  done
  if [[ "$skip" -eq 1 ]]; then continue; fi
  size=$(wc -c < "$f" | tr -d ' ')
  base="$(basename "$f")"
  # Budgets: 24x24 UI icons 4 KB, scene/isometric illustrations 28 KB, else 15 KB.
  if grep -q 'viewBox="0 0 24 24"' "$f"; then limit=4096;
  elif [[ "$base" == *illustration*.svg || "$base" == hero-*.svg || "$base" == isometric-*.svg ]]; then limit=28672;
  else limit=15360; fi
  if [[ "$size" -gt "$limit" ]]; then fail "$f is $size bytes, over the $limit byte budget"; fi
  if ! grep -q 'viewBox=' "$f"; then fail "$f has no viewBox attribute"; fi
  if ! grep -qiE '<title|aria-label=' "$f"; then fail "$f has no <title> or aria-label accessibility metadata"; fi
  if grep -qE '[0-9]\.[0-9]{5,}' "$f"; then fail "$f has path coordinates with more than 4 decimal places (round to 2)"; fi
  if grep -qiE '<image|data:image|base64' "$f"; then fail "$f embeds a raster image or base64 payload"; fi
  if grep -qiE '<foreignObject|<script' "$f"; then fail "$f contains <foreignObject> or <script>"; fi
  case "$base" in
    lockup-*.svg)
      if grep -qi '<text' "$f"; then fail "$f is a horizontal lockup but contains raw <text> (use pure <path> wordmarks)"; fi
      # Aspect >= 1.8 applies to HORIZONTAL lockups only. Stacked lockups
      # (lockup-stacked*.svg) are tall by design and are exempt.
      if [[ "$base" == lockup-horizontal-*.svg ]]; then
        vbw="$(grep -o 'viewBox="0 0 [0-9.]* [0-9.]*"' "$f" | head -1 | sed -E 's/viewBox="0 0 ([0-9.]*) ([0-9.]*)"/\1 \2/')"
        read -r lw lh <<< "$vbw"
        if [[ -n "$lw" && -n "$lh" ]] && awk -v w="$lw" -v h="$lh" 'BEGIN{exit !(w/h < 1.8)}'; then
          fail "$f horizontal lockup aspect ratio ${lw}/${lh} is below 1.8 (viewBox width must exceed height)"
        fi
      fi
      ;;
    icon-mono.svg)
      # Documented exemption: Android themed icon is light mark on
      # black by platform spec, not a currentColor mono variant.
      ;;
    *-mono.svg|*-mono-*.svg|*symbolic*.svg)
      if grep -qiE 'fill="#[0-9a-f]{3,8}"|fill="rgb\(|stroke="#[0-9a-f]{3,8}"|stroke="rgb\(|fill="oklch|stroke="oklch' "$f"; then
        fail "$f is a mono/symbolic variant but contains a hardcoded colour (use currentColor only)"
      fi
      ;;
  esac
done < <(find "${TARGETS[@]}" -type f -name '*.svg' -print0 2>/dev/null)
if [[ "$FAIL" -ne 0 ]]; then
  if [[ "$BLOCKING" -eq 1 ]]; then exit 2; else exit 1; fi
fi
echo "lint-svg: OK — all SVGs pass in ${TARGETS[*]}"
exit 0
