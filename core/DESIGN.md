# Brand & Vector Craft Constitution — brand-icon-harness

## 1. Purpose
This file is the constitution. When a blueprint, a palette, or a
user request conflicts with it, this file wins. A logo that breaks
it is not a logo yet, however pretty it looks at 512px.

## 2. Pure Vector Law
Every logo and icon is built strictly from pure vector geometry:
`<path>`, `<rect>`, `<circle>`, `<ellipse>`, `<polygon>`, `<line>`,
`<defs>`, `<linearGradient>` (two stops only, see section 5),
`<clipPath>`, and `<mask>`.
Hard bans, enforced by `scripts/lint-svg.sh`:
- `<image>` in any form, `data:image/`, any base64 payload.
- `<foreignObject>`, `<script>`, `<iframe>`, external `href` URLs.
- Embedded fonts, embedded raster, linked raster, CSS `@import`.
- A `<text>` element is never used in a wordmark lockup. Wordmarks
  are real font outlines with 1–2 letters custom-modified (see
  section 10 and `references/wordmark-system.md`), so a logo never
  shifts or breaks on an OS without the installed font.
  `<text>` is allowed only for labels inside an isometric diagram
  or an illustration, where the blueprint names it.

## 3. File Size & Node Discipline
- Wordmark lockup: under 15 KB (15,360 bytes), target under 8 KB.
- Standalone app icon: under 6 KB, target under 4 KB.
- 24x24 UI icon: under 2 KB, target under 1 KB.
- Favicon: under 4 KB, target under 2 KB.
- Round every path coordinate to 2 decimal places (0.01 precision).
- No redundant wrapper `<g>` groups, no empty groups, no
  `transform` that only undoes another `transform`.
- Prefer one `<path>` per continuous shape. Merge shapes that
  share a fill and touch. Delete invisible, zero-area, and
  off-canvas nodes before export.
- `id` attributes only inside `<defs>` where referenced, and
  prefixed by the file stem, for example `id="brand-mark"`.

## 4. Colour Restraint — Maximum 3 Colours
Every mark uses at most 1 primary brand colour + 1 supporting
accent + 1 neutral / backing surface. That is the whole palette
for the mark; the wordmark may add the neutral text colour only.
- Never a rainbow multi-stop gradient. A gradient, when a
  blueprint explicitly allows it, is linear, two stops, one
  angle (135deg), and it must survive as two flat colours.
- Never a glowing drop-shadow filter, blur, or outer glow on a
  logo mark. Depth on a full-colour OS app icon comes from the
  rim-light spec in section 11, never from `filter: blur()` or
  `feGaussianBlur` on the mark itself.
- Every palette in `core/palettes/` is calibrated in OKLCH.
  Use the token, not a guessed hex: `oklch(0.55 0.18 260)` for
  Cobalt Systems primary, for example. Hex equivalents in the
  JSON files exist only for tools that cannot read OKLCH.

## 5. Mandatory Logo Deliverable — Responsive Bundle
Every logo ships as the responsive bundle from
`scripts/export-icon-bundle.mjs` (about 40 files with records
attached), same mark geometry, same wordmark geometry. The
mandatory core inside it:
**Standalone Emblem (3 variants):**
1. `mark-light.svg` — `viewBox="0 0 64 64"` (or `512 512`),
   full-colour emblem for light surfaces.
2. `mark-dark.svg` — same geometry, dark-calibrated emblem.
3. `mark-mono.svg` — single-colour silhouette, only
   `fill="currentColor"` / `stroke="currentColor"`.
**Horizontal Lockup (3 variants, mandatory by default):**
4. `lockup-horizontal-light.svg` — emblem left + full brand
   wordmark right, for white/light backgrounds. Deep ink
   wordmark `oklch(0.16 0.02 255)` / `#0F172A`, WCAG contrast
   >= 12:1 on white, paired with the full-colour emblem.
5. `lockup-horizontal-dark.svg` — same geometry, crisp
   off-white wordmark `oklch(0.96 0.005 250)` / `#F8FAFC`,
   WCAG contrast >= 12:1 on dark, paired with the
   dark-calibrated emblem.
6. `lockup-horizontal-mono.svg` — unified `fill="currentColor"`
   across emblem and wordmark paths, for single-colour print,
   headers, and watermarks.
Beyond the core, the bundle carries stacked lockups,
wordmark-only, compact symbol derived from a wordmark letter,
mark-reversed, favicon + favicon-simplified, Android layers,
full-bleed `icon-master.svg` + dark/tinted/mono icon variants,
`brand-spec.json`, construction diagram, proof sheet,
presentation page, `future-state.svg` + `evolution.json`, and
the brief/concepts/scores/authorship-trail records. Geometry
changes between variants are forbidden except for the explicit
light/dark value swaps a blueprint names and the designed
small-size simplification. A variant that re-draws the mark is
a different logo. The horizontal lockup is mandatory on every
logo or brand-identity prompt unless the user explicitly says
"icon only / no wordmark". Wordmark-first is the default
generation path; symbol-only is gated on >= 80% measured
recognition (`references/wordmark-system.md`).
The legacy `logo-light.svg` / `logo-dark.svg` / `logo-mono.svg`
240x64 files are kept for compatibility; the canonical lockup
is `lockup-horizontal-{light,dark,mono}.svg` with a dynamic
`viewBox="0 0 <W> 64"` (see `core/GRID-SYSTEM.md` section 4).

## 6. Anti-Slop Iconography Ban
Ban generic AI clichés outright: glowing purple-cyan brains,
circuit-board tree bulbs, generic swooshes around globes,
handshakes, puzzle pieces, sparkles as a concept, and gradients
used as a personality. Favour clean geometric primitives,
negative-space cuts, architectural symmetry, tangent circles,
and a silhouette that is recognisable at 16px with no colour.
If the mark needs a label to explain what it is, redraw it.

## 7. Grids, Safe Zones & Optical Rules (summary)
Full math lives in `core/GRID-SYSTEM.md`. The short form:
- 24x24 UI icon: 2px outer trim, 20x20 live area, stroke 1.75.
- 64x64 favicon: 6px margin, 52x52 live area, detail gap >= 3px.
- 512x512 app icon: squircle `x=32 y=32 w=448 h=448 rx=100`,
  or full-bleed `512x512 rx=114`; glyph safe zone 320x320 at
  `x=96 y=96`; minimum stroke 28px on the 512 canvas.
- 240x64 lockup: 48x48 emblem at `x=8 y=8`, 14px optical gap,
  wordmark starts at `x=70`.
- Optical centring by mass centroid, not bounding box alone.

## 8. Accessibility
- `role="img"` on the root `<svg>`, a `<title>` as the first
  child, `aria-label` when the file stands alone.
- Decorative UI icons: `aria-hidden="true"`, no title needed.
- Light and dark variants must each reach WCAG AA (4.5:1 for
  text, 3:1 for the large mark) against their intended surface.
- The mono variant must pass the silhouette test: render it
  in black on white and white on black; both must read.

## 9. Verification Is Part of the Craft
No mark is finished until `lint-svg` passes,
`node verification/verify-logo.mjs` passes its 15 gates
(`--strict` for logo/identity), feeling score and
distinctiveness clear their bars, and
`node verification/verify-brand.mjs` checks it at 16, 32, 64,
and 256px on `#FAFAFA` and `#111318` without clipping or a
centroid skew above 12%. See `verification/visual-checklist.md`.

## 10. Customised Font-Outline Wordmarks (Zero Raw `<text>` Fallback Bugs)
Full system: `references/wordmark-system.md` (famous-company
research: Google Product Sans, Coca-Cola Spencerian lettering,
IBM City Medium redrawn, Airbnb Cereal, Netflix Sans, Stripe
lowercase wordmark). Measured letterform data:
`core/WORDMARK-SYSTEM.md`.
- Wordmark lockups are real font outlines (bundled Plus Jakarta
  Sans SemiBold / Space Grotesk Bold, OFL) via
  `scripts/outline-text.mjs`, with 1–2 letters custom-modified
  and font-typing distance > 0. Never shipped as typed: an
  unmodified font is generic, hard to protect, easy to imitate.
  `scripts/wordmark.py` (hand-drawn stick letters) is deprecated
  and fails gate 8.
- Optical stroke-width compensation: terminal bars carry the
  full stem; crossbars are 88% of vertical stems (3.4px stem
  takes a 2.99px crossbar; 3.6px stem takes a 3.17px crossbar).
  Round letters take tighter bearings (0.25 units).
- Overshoot: round letters (`O`, `C`, `G`, `S`, `o`, `e`, `a`)
  overshoot cap/baseline by ~2% (0.5 units on a 26px cap;
  measured — see `core/research/wordmarks/MEASUREMENTS.md`);
  pointed letters (`A`, `V`, `W`, `X`, `Y`) by ~3% (0.8 units).
  Flat letters sit exactly on the lines.
- Optical kerning: track first (brief `wordmarkControls`), then
  kern pairs by hand until the white areas feel equal. Spacing
  is judged by equal area, not equal gaps.
- Small sizes get a designed simplification (favicon-simplified:
  thicker strokes, fewer details), never one drawing scaled
  everywhere.
- Case is a brand decision (lowercase = approachable, all caps
  = authority), chosen in the brief, not in the SVG.
- Names beyond ~10–12 characters get a shortened wordmark or
  lean on the symbol — never initials, never a shrunken
  wordmark squeezed into a fixed width.

## 11. Tactile Rim-Light & Depth Spec — RETIRED
Current law: `icon-master.svg` is a full-bleed 1024x1024 opaque
square, `rx=0`, zero `<filter>`; the OS applies its own mask
(verify-logo gate 7). No rim-light, bevel, or drop shadow on
the icon master or any logo variant (gate 10). The v2 spec
below is kept as history only — do not apply it.

For full-colour OS launcher icons (`icon-master.svg`) only, layer:
1. A subtle vertical OKLCH surface gradient: `+4%` top lightness
   to `-3%` bottom lightness, two stops, 180deg, on the backing.
2. A `1.5px` top-lit specular rim highlight: a `linearGradient`
   from `#FFFFFF` (opacity `0.28`) to `#FFFFFF` (opacity `0`), clipped to
   the G2 squircle by the same `<clipPath>`.
   SVG paint attributes use hex, never `oklch()`: resvg and most
   rasterisers cannot parse it, so an `oklch()` stop renders
   as nothing. OKLCH lives in `core/palettes/*.json` only.
3. A crisp inner glyph with a subtle ambient drop shadow:
   `<filter>` with `feDropShadow dy="4" stdDeviation="6"
   flood-opacity="0.22"`, applied to the glyph group only.
- `logo-mono.svg` and `symbolic.svg` stay 100% flat
  `currentColor`: no gradient, no rim, no filter, no shadow.
- The rim and shadow are app-icon depth only. They never appear
  on a logo lockup, a favicon, or a UI icon.

## 12. Negative-Space Carve & Figure-Ground Tension
- Marks must use boolean path subtraction (`fill-rule="evenodd"`)
  or `<mask>` cutouts for internal counters, so a counter stays
  open and crisp at 16px and inverts cleanly in `logo-mono.svg`.
- A counter that is painted over with the background colour is
  not a cutout: it fails on a dark surface and in mono.
- Figure-ground tension: the mark must read as one silhouette
  at 16px, and the negative space must be at least as deliberate
  as the positive space. If removing the colour removes the
  mark, redraw the geometry.

## 13. Multi-Scale Optical Simplification (512px -> 64px -> 16px)
- 512px: subtle rim bevels and secondary geometric accents are
  allowed, inside the safe zone, at the blueprint's detail budget.
- 64px: remove every thin `< 2px` hairline and every accent under
  3px. The mark keeps one value step and open counters.
- 16px (`favicon-16`): simplify to the bold primary silhouette
  only, `>= 2px` stroke equivalent, no counters under 4px, no
  text, no secondary accent. Shapes must never blur into grey mud.
- Each scale is a deliberate drawing, not a mechanical downscale.
  The verifier renders 16, 32, 64, and 256px and checks all four.
