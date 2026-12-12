# ROUTER — Default-Unless-Overridden Auto-Router

## The law
**Default-Unless-Overridden:** whenever a user requests a logo,
icon, favicon, illustration, or brand kit — or a platform icon
bundle — without specifying low-level geometry, the agent
automatically loads `00-vector-craft-baseline.md` plus the
matched blueprint(s) below, before writing any SVG. The user
overrides this only by naming a different blueprint, a
different viewBox, or a different palette in plain words.
Silence is not an override. A vague request is a routed request.
This law covers logos, app icons, illustrations, and platform
bundles alike. No request leaves the router unrouted.
**Mandatory lockup companion:** `03-horizontal-wordmark-lockup.md`
is an automatic companion blueprint on EVERY logo or
brand-identity prompt, alongside the matched blueprint(s) —
the deliverable is always the 6-file bundle
(`mark-{light,dark,mono}.svg` +
`lockup-horizontal-{light,dark,mono}.svg`) unless the user
explicitly says "icon only / no wordmark".

## Brief/concept stages come first (logo / identity requests)
Routing now starts with meaning, not geometry. For any logo or
brand-identity request, the pipeline runs in order: Stage 0
hydrate (`skills/brand-hydrate`), Stage 1 brief
(`brand-brief.json`, schema `references/brand-brief.schema.json`,
gate `scripts/validate-brief.mjs`), Stage 2 concepts (noun list
+ mind-map + concept sentences in `concepts.json`, schema
`references/concepts.schema.json`), Stage 3 diverge/eliminate
(Peters 50–100 rough → 15 black-and-white → 3 systems → 1,
gate `scripts/concept-ledger.mjs`), Stage 4 architect+craft,
Stage 5 export (responsive system), Stage 6 verify
(verify-logo gates 1–15 + `scripts/score-feeling.mjs` +
`scripts/screen-distinctiveness.mjs`), Stage 7 present
(`scripts/present-brand.mjs`, Rand/Haviv order: problem →
criteria → idea → mark → system).
**No routing to construction blueprints before the brief
validates and one concept sentence is locked.** The logo should
convey the feeling, the meaning and the brand identity —
appropriate feeling plus one idea (`references/feeling-meaning-identity.md`),
built with construction discipline and optical craft
(`references/construction-and-optical-craft.md`). Pure
illustration/UI-icon requests with an existing validated brief
on record route directly; with no brief on record, Stage 1
still runs first, briefly.

## How to route (in order)
1. Read the request. Extract: kind of mark or scene, brand name,
   palette hint, OS / web targets, sizes needed, platforms.
2. Hydrate / brief / concepts / eliminate (above) for logo and
   identity work. Confirm `brand-brief.json` validates and a
   concept sentence is locked in `concepts.json`.
3. Load `00-vector-craft-baseline.md` — always, every time.
4. Match the kind to a blueprint in the table below. Load
   every blueprint that matches; a request can match two.
5. Load the palette file in `core/palettes/` (default:
   `cobalt-systems` when the user names none).
6. Follow `skills/vector-architect` (Stage 4 architecture) to
   fix viewBox, safe zone, primitives, and optical offsets —
   before SVG XML. Illustrations go through
   `skills/illustration-crafter` with `core/ILLUSTRATION-SYSTEM.md`.
7. Craft (`skills/svg-crafter`), export the responsive system,
   verify (Stage 6: lint + verify-logo gates 1–15 `--strict` +
   `scripts/score-feeling.mjs` + `scripts/screen-distinctiveness.mjs`
   against `references/logo-corpus/` + `verify-brand.mjs`), then
   present (`scripts/present-brand.mjs`). Decisions and
   letterform modifications are logged in `authorship-trail.json`
   via `scripts/authorship-trail.mjs`; scores land in
   `scores.json`, system spec in `brand-spec.json`. Pass, or the
   task is not finished.

## Routing table
| User asks for | Load (after 00) |
| --- | --- |
| logo, brand mark | 02 |
| abstract symbol, SaaS emblem, tech mark | 02 |
| wordmark, horizontal lockup, emblem + name | 03 |
| macOS app icon, iOS app icon, app icon, squircle | 04 |
| Android icon, adaptive icon, launcher icon | 05 |
| Linux icon, desktop icon, Freedesktop, GNOME/KDE | 06 |
| CLI, devtools, terminal, Rust, Go, infra badge | 07 |
| AI, agent, neural, intelligence mark | 08 |
| fintech, security, vault, shield, ledger | 09 |
| favicon, PWA, manifest, browser tab icon | 10 |
| UI icon set, icon family, interface icons | 11 |
| isometric, cube, cloud, container, infra badge | 12 |
| mascot, character mark, friendly emblem | 13 |
| social avatar, profile picture, OG card | 14 |
| watermark, stamp, stencil, merch, single-colour | 15 |
| redesign, clean up, fix, rebuild, slim down a logo | 16 |
| hero illustration, product scene, landing hero | 17 |
| bento, feature spot, landing vignette | 18 |
| empty state, onboarding, 403, 404, empty inbox | 19 |
| isometric diagram, cloud system, cluster, pipeline | 20 |
| editorial art, Bauhaus, Swiss geometry, auth art | 21 |
| animated illustration, micro-animation, draw-on | 22 |
| devtools, CLI, compiler, database, Rust/Go app icon | 23 |
| cloud, SRE, incident console, networking, containers | 24 |
| desktop OS, window manager, file explorer, editor | 25 |
| mobile consumer app, iOS/Android SaaS, warm mark | 26 |

## Removed: simple lettermark (blueprint 01 deleted) — geometric monogram allowed
A single typed letter or a set of initials is **not a deliverable**
in this harness. A simple lettermark is the weakest ownable mark:
it is generic, hard to protect, and says nothing about the brand
(a single letter cannot carry a name, a promise, or a story).
Requests for a monogram, initials, or a 1–2 character logo route
to `02` (abstract symbol) + `03` (full wordmark) instead — the
symbol does the compact work (favicon, avatar, app icon) and the
wordmark does the naming. If a name is long, shorten the wordmark
or lean on the symbol; never compress the brand into initials.
Exception: a **geometric monogram** — letterforms constructed
from primitives on the grid per
`references/vector-geometry-and-optical-rules.md` §1.1 — is a
valid archetype. It routes to `02` + the reference doc, never
to a font, and it must pass the same gates as any other mark.

## Defaults when the user says nothing
- Palette: `cobalt-systems` (`oklch(0.55 0.18 260)`).
- Variants: light, dark, mono — always all three.
- Master viewBox: `0 0 512 512`; favicon `0 0 64 64`;
  UI icon `0 0 24 24`; lockup `0 0 240 64`; hero `0 0 640 420`;
  bento `0 0 240 180`; empty-state `0 0 160 120`;
  isometric diagram `0 0 640 400`.
- Safe zone: 320x320 at `x=96 y=96` on 512; app icon master is
  full-bleed 1024x1024, `rx=0`, zero `<filter>` (OS masks it;
  the G2 squircle backing is retired for app masters).
- Deliverables: `mark-light.svg`, `mark-dark.svg`,
  `mark-mono.svg`, `lockup-horizontal-light.svg`,
  `lockup-horizontal-dark.svg`, `lockup-horizontal-mono.svg`,
  `icon-master.svg`, `icon.svg`, `favicon.svg`, `og-card.svg`,
  plus platform bundles from `scripts/package-app-icons.sh`
  where asked, and `lockup-horizontal-{light,dark}.png` @4x
  (256px height) in `dist/brand/`.

## What never routes away
The Pure Vector Law, the size budgets, the 3-variant rule,
the safe zones, the full-bleed `rx=0` no-filter app master,
the custom-letterform wordmark rule, the validated-brief +
locked-concept gate, and the lint + verify gates in `core/AGENTS.md` and
`core/DESIGN.md` are never overridden by routing. A blueprint
can narrow a rule; it cannot cancel the constitution. If two
blueprints conflict, the more specific one wins on geometry,
and `00` wins on budgets.

## New references & scripts (pointers)
- `references/feeling-meaning-identity.md` — feeling/meaning/
  identity doctrine (Haviv appropriate/distinctive/simple).
- `references/construction-and-optical-craft.md` — construction
  discipline, optical numbers, custom letterforms, negative
  space, timelessness markers.
- `references/brand-brief.schema.json` / `scripts/validate-brief.mjs`;
  `references/concepts.schema.json` / `scripts/concept-ledger.mjs`.
- `scripts/score-feeling.mjs`, `scripts/screen-distinctiveness.mjs`
  (+ `references/logo-corpus/`), `scripts/present-brand.mjs`,
  `scripts/authorship-trail.mjs`.

Wordmark routing: wordmark-first default; run
`scripts/name-analysis.mjs` before symbol blueprints; blueprint 03
loads on every logo request; `references/wordmark-system.md` is the
rulebook for path choice, customisations, lockup division,
distinctiveness composite and evolution path.
