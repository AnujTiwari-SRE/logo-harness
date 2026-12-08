# Skills — brand-icon-harness

Eight skills, in pipeline order. Each `SKILL.md` carries YAML
frontmatter (`name`, `description`) so Claude Code, Codex,
Cursor, Gemini, Windsurf, Zed, and Muse can discover it.

1. **brand-harness-init** — scaffold a new brand workspace
   or retrofit the harness into an existing repo.
2. **brand-hydrate** — fast read-only scan returning a
   <= 20-line Brand Context Packet before any edit.
3. **brand-brief** — extract archetype, palette, deliverables.
4. **vector-architect** — pick blueprints, fix viewBox and
   safe zone, define primitives and optical offsets.
5. **svg-crafter** — hand-write light / dark / mono SVGs,
   `icon-master.svg`, favicon, `og-card.svg`.
6. **illustration-crafter** — theme-adaptive hero, bento,
   empty-state, isometric, editorial, and animated scenes.
7. **asset-exporter** — rasterise PNGs (including @4x lockup
   PNGs at 256px height into `dist/brand/`), build favicon.ico,
   `site.webmanifest`, and platform bundles.
8. **vector-verify** — lint + Playwright render verification
   at 16/32/64/256px (logos) and 320/640px (illustrations),
   plus WCAG contrast scores in the report.

Install with `bash scripts/install-kit.sh` (or
`scripts/install-kit.ps1` on Windows). It copies all eight
skills, including blueprints mirrored in
`svg-crafter/blueprints/` and `illustration-crafter/blueprints/`
(28 files each: `ROUTER.md` + `00`–`26`), into
`~/.agents/skills/` and `~/.claude/skills/`.

Read `core/blueprints/ROUTER.md` before any skill runs:
the router decides which blueprints load, and `00` loads
on every logo / icon / favicon / illustration / brand-kit
request. Default-unless-overridden, always.
