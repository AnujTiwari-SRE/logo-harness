# Grid & Typography Rules — reference

The construction numbers for the anti-clip-art pipeline. Read it
before `skills/vector-architect` plans a mark and before
`skills/svg-crafter` writes SVG. It states the numbers;
`references/vector-geometry-and-optical-rules.md` states the six
archetypes; `core/CONSTRUCTIONS.md` states the six construction
patterns. Where they disagree on numbers, this file wins.

## 1. Base-unit (`u`) construction

- **Grid:** every mark is drawn on a `100x100` integer grid.
  `u` = 1 unit on that grid. All thicknesses, gaps, corner
  radii, and offsets are integer multiples of `u` or
  golden-ratio multiples (`1.618u`, `2.618u`) of it. No
  fractional coordinates except where a golden-ratio multiple
  forces one (round to 2 decimals).
- **Standard steps:** `4u`, `6u`, `8u`, `12u`, `16u`. A mark
  uses at most three distinct step values (one primary
  thickness, one gap, one accent). Mixing `5u`, `7u`, `11u`
  in one mark is a sign the grid was not locked.
- **Span:** marks span `19..81` on the 100 grid. That is the
  envelope whose rendered ink fits the Android `21..86`
  safe zone at 108px (`verify-logo.mjs` gate 4). Geometry
  that touches `18` or `82` fails the gate after
  antialiasing — the aperture-core brackets and the
  monolith E bars were both pulled in from `18`/`84` for
  exactly this reason.
- **Facets:** 2–4 total facets per mark (a facet is one
  filled plane or one carved channel). 1–5 paths max.
  Fewer than 2 facets is a plain shape; more than 4 is
  clip-art. The four gold-standard marks use 2, 2, 1, and
  2 facets respectively.
- **45° miters:** diagonal cuts and folds are at exactly
  `45°` (or `30°`/`90°` for isometric prisms). A `43°` or
  `47°` cut is a drafting error, not a style choice.
- **Diagonal slit:** two interlocking facets are separated
  by a uniform `4u–6u` diagonal negative-space slit. The
  slit is transparent (a real gap between shapes), never a
  white stroke drawn over a fill.

## 2. Golden-ratio lockup proportions

- **Horizontal lockup:** mark height : wordmark cap-height
  = `1.618 : 1`. On the 64px lockup canvas the emblem is
  `48x48` at `(16, 8)`, the cap is `48 / 1.618 = 29.67px`,
  the gap is `0.35 x 48 = 16.8px`, and the wordmark starts
  at `x = 80.8`. Canvas width `W = ceil(80.8 + wordmark
  width + 16)`, height `64`.
- **Stacked lockup:** mark height : cap-height = `2.0 : 1`.
  Cap `24px`, emblem `48x48` centred at the top, wordmark
  centred below, baseline `y = 100`, canvas height `116`.
- **Tracking:** `-0.025em` on the wordmark (tight display
  type). Kerning comes from the font's GPOS table, not from
  hand-set pairs.
- **Clear space:** exclusion zone `0.5x` mark height on all
  sides of the mark and the lockup; nothing enters it.
- **Baseline:** the wordmark baseline sits on the mark's
  optical centre line, not its geometric centre; round
  letters overshoot the baseline by ~2%.

## 3. Optical taper & overshoot

- **Eccentric cutouts:** a tapered form is made by offsetting
  the inner circle/cutout from the outer form's centre. The
  gold-standard crescent offsets its inner circle `+8u` on
  X (centre `(58,50)` vs outer `(50,50)`), so the moon is
  thick on the left and tapers to points at `(67,28)` and
  `(67,72)`. The offset is `0.25–0.35x` the outer radius.
- **Overshoot:** round forms overshoot flat edges by
  `1.5%–2%` of cap height (measured ~2% on Google / Stripe /
  Airbnb wordmarks — see `core/WORDMARK-SYSTEM.md` §9).
  Pointed forms overshoot ~3%. A circle that sits exactly
  on the cap line reads short; a triangle that sits exactly
  on it reads tall.
- **Optical centring:** shift by mass centroid, not by
  bounding box. Right-pointing forms shift `+4%` to `+6%`
  on X; round forms shift `+1%` up. Verify at 16px, not
  at 256px — the small size is the truth.
- **16px-first:** a mark is designed at 16px and scaled up,
  never the reverse. If a detail disappears below 32px it
  is decoration, not structure — remove it.
- **Minimum gap:** the narrowest negative-space passage is
  `>= 1.25x` the primary stroke width, so edges never merge
  at 16px. A `6u` slit next to an `8u` facet is too tight;
  a `6u` slit next to a `4u` facet is fine.

## 4. OKLCH palette discipline (calibrated, not flat)

Two legal palette shapes. Nothing else.

- **A. High-contrast monochromatic + tonal accent.** Deep
  primary (`L: 0.22–0.38`, any hue) paired with ONE luminous
  high-chroma accent facet (`L: 0.65–0.78`, `C: 0.14–0.19`)
  in the same or an adjacent hue family. The accent is one
  facet only — never half the mark. Examples in the
  gold-standard set: aperture-core deep teal `#0D5C56`
  + luminous teal `#14B8A6`; folded-pin stone `#44403C`
  + orange `#F97316`.
- **B. Single-colour adaptive mark.** `currentColor` only, or
  high-contrast dark ink on light (`L <= 0.25`) and crisp
  off-white on dark (`L >= 0.95`). No accent facet. The
  monolith (`#292524` / `#FAFAFA`) is the reference.
- **Per-variant contrast:** the light variant's primary must
  reach `>= 3:1` on `#FAFAFA` and the dark variant's primary
  `>= 3:1` on `#111318`. A deep primary (`L 0.22–0.38`)
  cannot reach 3:1 on a dark surface, so the dark variant
  carries its own luminous primary — one colour cannot serve
  both surfaces. `verify-logo.mjs` gate 6 checks each
  variant on its own surface.
- **Banned pairings:** never pair muddy brown/rust with
  pastel orange (the terracotta-craft `#C2410C` +
  `#FB923C` pairing that shipped in the first LocalCraft
  concepts). Never pair two mid-lightness colours with no
  dark anchor — the mark must have a dark mass or it
  dissolves on light surfaces.
- **Paint:** SVG paint attributes use hex, never `oklch()`.
  resvg and most rasterisers cannot parse it. OKLCH lives
  in `core/palettes/*.json` and `palette.css` only.

## 5. Typography — real fonts, outlined

- **Fonts:** geometric/grotesk only — `Plus Jakarta Sans`
  (weight `600`), `Space Grotesk` (`700`), `Outfit`,
  `Inter` (`600`/`700`). Bundled in `references/fonts/`
  (OFL 1.1): `PlusJakartaSans-SemiBold.ttf`,
  `SpaceGrotesk-Bold.ttf`. Never a serif, never a
  hand-drawn path.
- **Outlining:** `scripts/outline-text.mjs` converts the
  brand name to real cubic Bezier glyph outlines (one
  filled `evenodd` `<path>` per glyph, GPOS kerning kept,
  tracking `-0.025em`). Final lockups contain zero
  `<text>` and zero installed-font dependency. If neither
  the bundled font nor Inkscape is available, the script
  fails loudly — it never falls back to hand-drawn paths.
- **Counter check:** `verify-logo.mjs` gate 8 rasterises
  each wordmark glyph and flood-fills its bbox; a glyph
  encloses a counter only if an unfilled region survives
  the flood. Stick letters (open strokes, no counters)
  fail immediately. Note: in Plus Jakarta Sans, `a` and
  `e` are single contours — a subpath count finds zero
  holes in them, so the gate samples the raster, not the
  path structure.
- **Wordmark colours:** light `#0F172A`, dark `#F8FAFC`,
  mono `currentColor`. Never a brand colour in the
  wordmark — the mark carries the colour, the type carries
  the name.

## 6. App icon — full-bleed 2026 master

- `icon-master.svg` is a full-bleed `1024x1024` opaque
  square: `<rect x="0" y="0" width="1024" height="1024">`
  with **no `rx`/`ry`**, zero `<filter>`, zero
  `<feDropShadow>`, zero `<feGaussianBlur>`. iOS and Android
  apply their own masks; pre-rounded corners double-mask.
- The mark sits inside the `62%` optical safe zone
  (`634x634` at `195,195`). The mark variant is chosen by
  CONTRAST against the background: whichever variant's
  primary contrasts more with the bg wins. A luminance
  threshold is wrong — a medium-teal bg (`#0D9488`, L 0.23)
  is "light" by threshold but identical to the light mark's
  primary, so the light mark vanishes into it and only the
  accent shows. (Found on the SimFrame icon: the first
  build showed only the diamond.)
- `ios-appstore-1024.png` is rendered FROM
  `icon-master.svg` (never from the bare mark). All four
  corner pixels must have alpha `255`
  (`verify-logo.mjs` gates 5 and 7).
