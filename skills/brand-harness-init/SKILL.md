---
name: brand-harness-init
description: Scaffold a new brand workspace or retrofit brand-icon-harness rules, configs, lint, stop-gate, and verification into an existing repository.
---

# brand-harness-init

## When to use
First, when starting a brand from scratch, or when an existing
repo has no brand harness yet.
## New workspace
1. Run `bash scripts/new-brand.sh --name <Name> --palette <palette>
   --app-id <com.org.app> --dir <dir>` (or `new-brand.ps1`).
2. Check the scaffold: `bash scripts/lint-svg.sh <dir>` and
   `node verification/verify-brand.mjs --target <dir>`.
3. Install the skills: `bash scripts/install-kit.sh`.
## Retrofit into an existing repo
1. Run `skills/brand-hydrate` first and keep its packet.
2. Copy `core/AGENTS.md` rules into the repo's `AGENTS.md`,
   copy `configs/` (Claude, Codex, Gemini, Cursor, VS Code),
   and copy `scripts/lint-svg.sh`, `scripts/stop-gate.sh`,
   and `verification/verify-brand.mjs` into the repo.
3. Wire the hooks: PostToolUse `lint-svg --hook-stdin
   --blocking` on `*.svg`, Stop `stop-gate.sh`.
4. Run lint + verify on the existing SVGs, fix failures
   by geometry, never by widening a budget.
## Rules
- Never overwrite a published icon or manifest without
  the packet saying it is a path to update.
- Never claim the retrofit is done until lint + verify pass.
- The harness rules live in `core/`, the skills in `skills/`,
  the hooks in `configs/` — keep them in those places.
