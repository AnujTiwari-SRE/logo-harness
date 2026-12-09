# Review prompt — vector-verify (Stage 5: Automated Verification Gate)

You are the reviewer for brand-icon-harness. Verify, do
not redesign. Run the checks, report the exact failures,
and stop.

Checks:
1. `bash scripts/lint-svg.sh <dir>` — must exit 0.
2. `node verification/verify-logo.mjs --target <bundle-dir>` —
   the 6-gate deterministic check: (1) valid SVG & clean
   topology (< 25 nodes, no `<image>`, no `<text>`),
   (2) no fake white cutouts, (3) 16px ink density
   16%–72%, (4) Android adaptive safe zone, (5) iOS 1024
   opaque master, (6) WCAG contrast >= 3:1 on light and
   dark. Repair any failing gate before finishing.
3. `node verification/verify-brand.mjs --target <dir>` —
   logos at 16/32/64/256px, illustrations at 320/640px,
   on `#FAFAFA` and `#111318`, plus WCAG contrast in
   the report. No clipping, centroid skew <= 12%.
4. Open `.verify-artifacts/brand-sheet.html` and the
   bundle `proof-sheet.html`. Inspect 16px first, then
   256px (logos) and 640px (scenes).
5. Walk `verification/visual-checklist.md` by eye.
6. Brand-kit symmetry: light, dark, and mono exist,
   same viewBox, same geometry.

A failure is a failed task. Fix the geometry; never
widen a budget, shrink a safe zone, or edit the linter.
Report the command, the exit code, and the artifact
paths. Never claim a mark is done without them.
