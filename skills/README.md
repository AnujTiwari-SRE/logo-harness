# Skills — brand-icon-harness

Five skills, in pipeline order. Each `SKILL.md` carries YAML
frontmatter (`name`, `description`) so Claude Code, Codex,
Cursor, Gemini, Windsurf, Zed, and Muse can discover it.

1. **brand-brief** — extract archetype, palette, deliverables.
2. **vector-architect** — pick blueprints, fix viewBox and
   safe zone, define primitives and optical offsets.
3. **svg-crafter** — hand-write light / dark / mono SVGs.
4. **asset-exporter** — rasterise PNGs, build favicon.ico
   and `site.webmanifest`.
5. **vector-verify** — lint + Playwright render verification.

Install with `bash scripts/install-kit.sh` (or
`scripts/install-kit.ps1` on Windows). It copies all five
skills, including `svg-crafter/blueprints/` (a mirror of
`core/blueprints/`), into `~/.agents/skills/` and
`~/.claude/skills/`.

Read `core/blueprints/ROUTER.md` before any skill runs:
the router decides which blueprints load, and `00` loads
on every logo / icon / favicon / brand-kit request.
