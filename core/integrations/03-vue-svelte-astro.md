# 03 — Vue / Svelte / Astro

## Vue — token-reactive SVG wrapper
```vue
<template>
  <img :src="src" :alt="label" class="brand-illustration" />
</template>
<script setup lang="ts">
defineProps<{ src: string; label: string }>();
</script>
```
For logos, import the SVG as a component with
`vite-svg-loader` and switch light/dark with a `v-if`
on the theme store. The illustration's `var(--*)`
tokens react to the theme automatically.

## Svelte — token-reactive SVG wrapper
```svelte
<script lang="ts">
  export let src: string;
  export let label: string;
</script>
<img {src} alt={label} class="brand-illustration" />
```
Svelte's reactivity is not needed for the illustration
itself: the CSS variables do the work. Keep the wrapper
thin and let the tokens adapt.

## Astro — token-reactive SVG wrapper
```astro
---
const { src, label } = Astro.props;
---
<img src={src} alt={label} class="brand-illustration" />
```
In Astro, put logos in `public/` for the manifest and
favicons, and illustrations in `src/assets/` with
`import` so Astro can fingerprint them at build time.

## Rules
- One wrapper per framework, in the app's components
  folder, not one wrapper per illustration.
- Never inline a 28 KB hero SVG into every page; use
  `<img>` with a static import so it can be cached.
- Never hardcode a hex colour in the wrapper; the
  illustration tokens carry the theme.
