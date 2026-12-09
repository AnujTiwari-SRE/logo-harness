# Visual checklist — human eye checks

Run `node verification/verify-brand.mjs --target <dir>` first,
then open `.verify-artifacts/brand-sheet.html` and walk this list.

## Concept scorecard — score each concept before the kit is built
Score 0 (fails), 1 (works), 2 (strong) on each:
- Distinctive: could you pick it out of a row of ten devtool marks?
- Simple: could you draw it from memory after seeing it once?
- 16px silhouette: does the filled mass read at 16px, no colour?
- Mono integrity: does it read as the same mark in currentColor only?
- Story: does the construction say what the product does?
Keep: total 6 or higher. Drop or redraw: total 5 or lower.
Pick: the highest total; on a tie, the highest 16px score wins.
Report the five numbers per concept — never a bare "looks good".

## 16px (the real test)
- [ ] The mark is one recognisable silhouette, no colour needed.
- [ ] No fused shapes, no vanished strokes, no closed counters.
- [ ] The favicon reads in a browser tab, light and dark.

## 32px
- [ ] One value step separates the forms.
- [ ] The glyph is centred by eye, not just by bounding box.

## 64px
- [ ] Counters are open, gaps are visible, strokes are even.
- [ ] Light and dark variants both read on their surfaces.

## 256px
- [ ] Full detail is crisp: no faceting, no hairline, no blur.
- [ ] Rim highlight (where the blueprint allows it) is flat,
      8–12px, top-lit, with no glow.
- [ ] The mono variant, in black on white and white on black,
      reads as the same mark.

## Every size, both canvases
- [ ] Nothing is clipped by a squircle, circle, or card edge.
- [ ] Centroid skew is at or under 12% (see brand-report.json).
- [ ] File sizes: lockup under 15 KB, app icon under 6 KB,
      UI icon under 2 KB, favicon under 4 KB.
- [ ] If anything fails, fix the geometry — never widen a
      budget, shrink a safe zone, or edit the linter.
