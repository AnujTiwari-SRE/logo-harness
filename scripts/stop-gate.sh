#!/usr/bin/env bash
# stop-gate.sh — agent turn-completion gate (Stop hook).
# Locates modified or newly created .svg files in the working tree,
# runs lint-svg --blocking on each, verifies logo-light/dark/mono
# symmetry when a brand kit exists, exits 2 on failure.
set -uo pipefail
FAIL=0
FILES=""
if git rev-parse --is-inside-work-tree >/dev/null 2>&1; then
  FILES="$(git status --porcelain -- '*.svg' | awk '{print $NF}'; git diff --name-only -- '*.svg' 2>/dev/null || true)"
fi
if [[ -z "${FILES//[[:space:]]/}" ]]; then
  FILES="$(find . -path ./.git -prune -o -path ./node_modules -prune -o -type f -name '*.svg' -print 2>/dev/null)"
fi
SEEN=""
for f in $FILES; do
  [[ -f "$f" ]] || continue
  case " $SEEN " in *" $f "*) continue;; esac
  SEEN="$SEEN $f"
  if ! bash "$(dirname "$0")/lint-svg.sh" --blocking "$f"; then FAIL=1; fi
done
# Brand-kit symmetry: if any variant exists in a directory, all three must,
# with the same viewBox.
while IFS= read -r -d '' dir; do
  light="$dir/logo-light.svg"; dark="$dir/logo-dark.svg"; mono="$dir/logo-mono.svg"
  have=0; for v in "$light" "$dark" "$mono"; do [[ -f "$v" ]] && have=$((have+1)); done
  if [[ "$have" -gt 0 && "$have" -lt 3 ]]; then
    echo "FAIL: brand kit in $dir is missing a variant (need logo-light.svg, logo-dark.svg, logo-mono.svg)" >&2; FAIL=1
  fi
  if [[ "$have" -eq 3 ]]; then
    vb_light="$(grep -o 'viewBox="[^"]*"' "$light" | head -1)"
    vb_dark="$(grep -o 'viewBox="[^"]*"' "$dark" | head -1)"
    vb_mono="$(grep -o 'viewBox="[^"]*"' "$mono" | head -1)"
    if [[ "$vb_light" != "$vb_dark" || "$vb_light" != "$vb_mono" ]]; then
      echo "FAIL: brand kit in $dir has mismatched viewBoxes ($vb_light / $vb_dark / $vb_mono)" >&2; FAIL=1
    fi
  fi
done < <(find . -path ./.git -prune -o -type f -name 'logo-*.svg' -print 2>/dev/null | xargs -n1 dirname 2>/dev/null | sort -u)
if [[ "$FAIL" -ne 0 ]]; then echo "stop-gate: FAILED — fix the SVGs above before stopping" >&2; exit 2; fi
echo "stop-gate: OK"
exit 0
