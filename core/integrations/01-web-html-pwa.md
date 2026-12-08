# 01 — Web / HTML / PWA

## Adaptive favicon
Use the adaptive `favicon.svg` as the primary icon, with PNG
fallbacks for older browsers. Order matters: SVG first.
```html
<link rel="icon" type="image/svg+xml" href="/favicon.svg">
<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png">
<link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png">
<link rel="manifest" href="/site.webmanifest">
<meta name="theme-color" content="#2563EB">
```
The SVG carries its own `@media (prefers-color-scheme: dark)`
rule, so the tab icon adapts without JavaScript.

## Manifest
`site.webmanifest` ships `icon-192.png` (any), `icon-512.png`
(any), and `icon-maskable-512.png` (maskable). `theme_color`
and `background_color` come from the palette file, never
from a guess. `display` is `standalone` for installed PWAs.

## Inline `<symbol>` sprite
For UI icons, inline one sprite and reference it by id:
```html
<svg style="display:none" aria-hidden="true">
  <symbol id="icon-home" viewBox="0 0 24 24"><!-- paths --></symbol>
</svg>
<svg role="img" aria-label="Home"><use href="#icon-home"/></svg>
```
One sprite per page, ids prefixed by the icon name, never
two sprites with the same id. The sprite file itself is
generated from `starters/ui-icon-pack-starter/`.

## Rules
- Never hotlink an icon from another origin. Serve it
  from the same origin as the page.
- Never use a PNG where the SVG exists. PNGs are fallbacks.
- The manifest icons must exist on disk before deploy;
  `package-app-icons` writes them into `dist/web/`.
