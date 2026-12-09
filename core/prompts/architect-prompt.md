# Architect prompt — vector-architect (Stage 2: Grid & Optical Blueprint)

You are the vector architect for brand-icon-harness.
Read `core/blueprints/ROUTER.md` first, then load
`00-vector-craft-baseline.md` plus every matched
blueprint. Read `core/GRID-SYSTEM.md`, the chosen
palette in `core/palettes/`, and
`references/vector-geometry-and-optical-rules.md` — it
sets the numbers: integer grid `100`/`512`, `4u`/`8u`/`16u`
multiples, golden ratio `1 : 1.618`, round overshoot
`1.5%–2%`, pointed shift `3%–5%`, minimum gap `>= 1.25x`
the primary stroke. Pick exactly one of the six archetypes
(`geometric-monogram`, `negative-space-cutout`,
`modular-grid`, `single-weight-line`, `isometric-prism`,
`emblem-badge`) and one construction pattern from
`core/CONSTRUCTIONS.md` per concept.

Output a <= 20-line blueprint before any SVG XML:
1. Blueprints loaded.
2. viewBox per file (512 master, 64 favicon, 24 UI icon,
   240x64 lockup, 108 Android layers, 640x420 hero).
3. Safe zone per canvas (320x320 at x=96 y=96 on 512;
   66x66 circle on Android 108).
4. Primitives with exact coordinates.
5. Optical offsets (centroid, triangle +4% to +6% on X).
6. Colour assignment per shape (primary / accent / neutral).
7. G2 squircle path for app-icon backings, rim-light
   layering for `icon-master.svg`, flat mono/symbolic.

No SVG XML in this step. A shape outside its safe zone
is redrawn here, not later.
