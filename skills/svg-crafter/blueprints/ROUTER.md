# ROUTER — Default-Unless-Overridden Auto-Router

## The rule
**Default-Unless-Overridden:** whenever a user requests a logo,
icon, favicon, or brand kit without specifying low-level
geometry, the agent automatically loads
`00-vector-craft-baseline.md` plus the matched mark/icon
blueprint(s) below, before writing any SVG. The user overrides
this only by naming a different blueprint, a different viewBox,
or a different palette in plain words. Silence is not an
override. A vague request is a routed request.

## How to route (in order)
1. Read the request. Extract: kind of mark, brand name,
   palette hint, OS / web targets, sizes needed.
2. Load `00-vector-craft-baseline.md` — always, every time.
3. Match the kind to a blueprint in the table below. Load
   every blueprint that matches; a request can match two.
4. Load the palette file in `core/palettes/` (default:
   `cobalt-systems` when the user names none).
5. Follow `skills/vector-architect` to fix viewBox, safe
   zone, primitives, and optical offsets — before SVG XML.
6. Craft, export, verify. Lint + `verify-brand.mjs` pass,
   or the task is not finished.

## Routing table
| User asks for | Load (after 00) |
| --- | --- |
| logo, brand mark, monogram, initials, lettermark | 01 |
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

## Defaults when the user says nothing
- Palette: `cobalt-systems` (`oklch(0.55 0.18 260)`).
- Variants: light, dark, mono — always all three.
- Master viewBox: `0 0 512 512`; favicon `0 0 64 64`;
  UI icon `0 0 24 24`; lockup `0 0 240 64`.
- Safe zone: 320x320 at `x=96 y=96` on 512.
- Deliverables: `logo-light.svg`, `logo-dark.svg`,
  `logo-mono.svg`, `icon.svg`, `favicon.svg`,
  plus PNG exports and `site.webmanifest` where asked.

## What never routes away
The Pure Vector Law, the size budgets, the 3-variant rule,
the safe zones, and the lint + verify gates in
`core/AGENTS.md` and `core/DESIGN.md` are never overridden
by routing. A blueprint can narrow a rule; it cannot cancel
the constitution. If two blueprints conflict, the more
specific one wins on geometry, and `00` wins on budgets.
