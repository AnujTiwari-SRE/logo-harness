# Illustration System — Theme-Adaptive Vector Illustration Architecture

## 1. Purpose
Illustrations in this harness are editorial vector scenes, not
decorations. They adapt to Light and Dark mode automatically,
they are built from the same geometric discipline as the logos,
and they stay under 28 KB. A scene that only works on one theme,
or that needs a raster, is not finished.

## 2. Four canonical illustration canvases
| Canvas | viewBox | Use |
| --- | --- | --- |
| Hero scene | `0 0 640 420` | Layered architectural / product scene: focal subject, depth cards, subtle grid/dot backdrop, ambient light glow |
| Bento / feature spot | `0 0 240 180` | Compact interactive-looking UI/system vignette for feature grids and landing sections |
| Empty-state / onboarding spot | `0 0 160 120` | Quiet, low-contrast minimal scene with a single `--primary` focal accent; 403/404, empty inbox, onboarding |
| Isometric system diagram | `0 0 640 400` | 30-degree true isometric nodes, connection pipelines, data packets, crisp labels |

## 3. Dual-mode OKLCH token wiring (zero hardcoded hex in web mode)
- Every illustration styles fills and strokes via CSS custom
  properties with safe fallbacks, for example:
  `fill="var(--card, #181b20)"`, `stroke="var(--border, #2e3440)"`,
  `fill="var(--primary, #3b82f6)"`,
  `fill="var(--primary-subtle, #1e293b)"`,
  `stroke="var(--chart-1, #38bdf8)"`.
- The fallback is the dark-mode value, so an illustration that
  loads outside a themed app still reads on a dark surface.
- In a `frontend-ui-harness` app, the same file adapts when the
  theme toggles: no second file, no JavaScript, no re-export.
- Hardcoded hex is allowed only as the fallback inside a
  `var(--token, #hex)` expression. A bare `fill="#..."` on a
  scene shape is a defect, except in the starter's printed
  fallback notes.

## 4. Visual style discipline
- Favour clean editorial geometric-line + layered-card craft:
  the Linear / Stripe / Vercel / Notion editorial vector
  aesthetic. Straight edges, 30-degree isometric axes, aligned
  grids, one focal accent, generous negative space.
- Hard bans: messy hand-drawn organic blobs, unaligned
  perspective, floating generic confetti/sparkles, more than
  12 gradient stops in one file, more than 3 colours per scene
  plus neutrals, and any `<image>`, base64, `<foreignObject>`,
  or `<script>`.
- Stroke weights: 1.75px–2px on the illustration canvas,
  linecap round, linejoin round, same as the UI icon set.
- Every scene ships with a `<title>`, `role="img"`, and a
  one-line `aria-label`. Labels inside diagrams use `<text>`
  with a system font stack, 11px–13px, and must not overlap
  a pipeline or a node.

## 5. Composition rules per canvas
- Hero (640x420): focal subject at 320,210; depth cards at
  40% opacity steps behind it; dot backdrop on a 24px grid,
  dots 2px, 12% opacity; ambient glow as a 2-stop radial
  wash, never a blur filter on the subject.
- Bento (240x180): one vignette, one chart or UI card, one
  accent. The vignette must read at 120px wide in a grid.
- Empty-state (160x120): one focal shape, one `--primary`
  accent, everything else at 40%–60% opacity. Quiet wins.
- Isometric (640x400): 30-degree axes only, nodes on a
  64px isometric grid, pipelines as 2px strokes with 6px
  data packets (circles) on the line, labels 12px.

## 6. Size & verification
- Scene / isometric illustrations: under 28 KB (28,672 bytes).
- Spot illustrations: under 15 KB. Hero: under 28 KB.
- Verify at 320px and 640px on `#FAFAFA` and `#111318`
  with `node verification/verify-brand.mjs --target <dir>`.
  Check `getBBox()` clipping, centroid balance, and that
  every `var(--*)` token has a fallback.
