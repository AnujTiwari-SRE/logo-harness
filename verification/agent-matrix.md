# Agent matrix — cross-agent setup & pass criteria

| Agent | Setup | Skills path | Hooks | Pass criteria |
| --- | --- | --- | --- | --- |
| Claude Code | Copy `configs/claude-settings.json` to `.claude/settings.json` | `~/.claude/skills/` via `scripts/install-kit.sh` | PostToolUse `lint-svg --hook-stdin --blocking` on `*.svg`; Stop `stop-gate.sh` | lint exit 0, verify exit 0, stop-gate exit 0 |
| Codex CLI | Copy `configs/codex-config.toml` to `~/.codex/config.toml` | `skills/` via config `paths` | PostToolUse lint (same command) | lint exit 0, verify exit 0 |
| Cursor | Copy `.cursor/rules/brand-harness.mdc`; `configs/cursor-mcp.json` for MCP | `~/.agents/skills/` via `scripts/install-kit.sh` | PostToolUse lint, Stop `stop-gate.sh` | lint exit 0, verify exit 0, stop-gate exit 0 |
| Gemini CLI | Copy `configs/gemini-settings.json` to `~/.gemini/settings.json` | `skills/` via settings | postToolUse lint, stop `stop-gate.sh` | lint exit 0, verify exit 0 |
| Windsurf | Copy `.windsurfrules` (synced from `core/AGENTS.md`) | `~/.agents/skills/` via `scripts/install-kit.sh` | PostToolUse lint | lint exit 0, verify exit 0 |
| Zed | Copy `.zed/rules.md` (synced from `core/AGENTS.md`) | `~/.agents/skills/` via `scripts/install-kit.sh` | PostToolUse lint | lint exit 0, verify exit 0 |
| Muse | `scripts/install-kit.sh` installs all 8 skills | `~/.agents/skills/` and `~/.claude/skills/` | `lint-svg --hook-stdin --blocking`, `stop-gate.sh` | lint exit 0, verify exit 0, stop-gate exit 0 |

## Pass criteria (all agents, all tasks)
- `bash scripts/lint-svg.sh <dir>` exits 0 (blocking mode exits 2 on failure).
- `node verification/verify-brand.mjs --target <dir>` exits 0.
- WCAG contrast in the report: dominant fills/strokes >= 3.0:1
  (non-text, WCAG 1.4.11); text lockups >= 4.5:1 on their
  intended background.
- No clipping, centroid skew <= 12%, every SVG has a viewBox,
  a `<title>` or `aria-label`, and mono/symbolic files use
  `currentColor` only.
- Playwright MCP (`configs/mcp.json`) is optional: when it is
  present, the verifier renders for real; when it is absent,
  the verifier runs its static fallback and says so.
