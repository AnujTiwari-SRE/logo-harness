# 02 — React / Vite / Next.js / TanStack

## `<BrandMark />` dual-theme switcher
```tsx
import Light from "./logo-light.svg?react";
import Dark from "./logo-dark.svg?react";
export function BrandMark() {
  return (
    <span className="brand-mark">
      <span className="dark:hidden"><Light /></span>
      <span className="hidden dark:block"><Dark /></span>
    </span>
  );
}
```
With Vite, `?react` (via `vite-plugin-svgr`) turns an SVG
into a component. With Next.js, use a static import and
`<Image>` only for raster exports; SVGs stay as components.

## `<Illustration />` CSS-variable token binding
Illustrations already use `var(--card, #181b20)` and friends,
so they adapt when the app theme toggles. Bind them once:
```tsx
export function Illustration({ src, label }: { src: string; label: string }) {
  return <img src={src} alt={label} className="w-full h-auto" />;
}
```
Never re-colour an illustration in JS. The tokens do it.

## next/image / static import rules
- SVG logos: import as components, never through `next/image`.
- PNG exports (192/512/1024): use `next/image` with explicit
  `width` and `height`, and `priority` only for the hero.
- Never import a PNG where the SVG component exists.
- Keep SVGs in `public/` for the manifest and favicon, and
  in `src/assets/` for components. One source, two uses.

## Rules
- The theme switcher must render the same geometry in
  both themes; only the variant file changes.
- Run `lint-svg` on any SVG added to the repo, in CI.
