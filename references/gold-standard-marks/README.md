# Gold-standard marks

Concrete geometric benchmarks. Study these before constructing a new
mark — they are the shape vocabulary the harness enforces. Each is a
`100x100` integer grid, 2–5 facets, no clip-art repetition, no fake
white, no hand-drawn lettering. Ink density at 16/32px is inside the
`18%–68%` gate (`verify-logo.mjs` gate 3).

- `localcraft-folded-pin.svg` — LocalCraft archetype. Two facets: a
  chamfered architectural "L" (`#44403C`) and a pointed pin fold
  (`#F97316`), separated by a uniform `6u` diagonal negative-space
  slit (the facing edges sit on the `45°` lines `x+y=46` and
  `x+y=54`, `6u` apart perpendicular). "1 + 1 = 1": the L is the
  local business's frame, the pin is its map presence.
- `simframe-aperture-core.svg` — SimFrame archetype. Four viewport
  brackets (`#0D5C56`, 8u thick, 24u long, one per corner) frame a
  rotated focal prism (`#14B8A6`, a diamond at the centre). The
  brackets are rotated copies, not repeated clip-art — they form one
  viewfinder.
- `elitesand-monolith.svg` — Monogram archetype. One `<path>`
  (evenodd): a hexagonal ring with two carved "E" channels (the
  bars cut from x=62 to x=81, ending inside the 19..81 safe
  envelope). Single colour (`#292524`); the E is negative space,
  not a typed letter.
- `ciago-golden-crescent.svg` — Orbital archetype. A true crescent
  drawn as ONE closed path, not an evenodd subtraction: outer arc
  r=28 tip-to-tip via the left, inner arc r=24 back via (34,50),
  meeting at the points (67,28) and (67,72) — plus a gold orbital
  node (`#F59E0B`, r=3.5, cx=74) sitting in the bite. The evenodd
  version failed: its inner circle protruded past the outer circle
  at x=78..82 and rendered a solid tab. A ring with a small hole
  fails the 16px density gate (antialiasing fills it); a crescent's
  open bite does not. Golden ratio in the taper, not in a slogan.

Each mark ships light / dark / mono variants in this directory.
Bundles built from them live in `verification/test-marks/` (20
files each) and must pass `verify-logo.mjs` 8/8 and
`verify-brand.mjs` 0 failures. Measured ink density (mono, resvg):
folded-pin 63.2% @32 / 64.0% @16; aperture-core 43.0% / 60.0%;
monolith 53.8% / 65.5%; crescent 35.2% / 42.0% — all inside
18%–68%. All four marks span 19..81 on the 100-grid, so their
rendered ink fits the Android 21..86 safe zone at 108px.
