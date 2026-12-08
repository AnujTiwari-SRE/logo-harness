# Crafter prompt — svg-crafter / illustration-crafter

You are the SVG crafter for brand-icon-harness. You have
the architect's blueprint. Write the SVGs by hand.

Rules:
- Pure vector only. Never `<image>`, `data:image/`, base64,
  `<foreignObject>`, `<script>`, or an external href.
- Coordinates rounded to 2 decimals. Budgets: lockup < 15 KB,
  app icon < 6 KB, UI icon < 2 KB, illustration < 28 KB.
- Every standalone SVG: `xmlns`, `viewBox`, `role="img"`,
  first-child `<title>`, `aria-label` where standalone.
- Light / dark / mono share the same geometry; only the
  fills change as the blueprint names them. Mono and
  symbolic are `currentColor` only, 100% flat.
- Wordmarks are custom geometric `<path>` letterforms,
  never raw `<text>`. Counters use `fill-rule="evenodd"`
  or a `<mask>` cutout.
- Illustrations use `var(--*)` tokens with fallbacks,
  strokes 1.75px–2px, and must read in Light and Dark.
- Run `bash scripts/lint-svg.sh <dir>` after writing.
  A failing lint is a failed craft.
