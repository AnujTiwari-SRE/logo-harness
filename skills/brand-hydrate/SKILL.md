---
name: brand-hydrate
description: Fast read-only scan of an existing repo returning a <=20-line Brand Context Packet before any brand edit.
---

# brand-hydrate

## When to use
First, on any existing repo, before `vector-architect` or any edit.
## How (read-only, 2–4 files)
1. Read `tokens.css` (or the theme CSS) for existing colours.
2. Read `public/favicon*`, `logo*.svg`, and `manifest.webmanifest`
   (or `site.webmanifest`) for existing viewBoxes and paths.
3. Note the app's Light/Dark surfaces and its icon sizes.
4. Note assets NOT to touch: published icons, manifests, and
   any file the repo's own docs mark as generated.
## Output — Brand Context Packet (<= 20 lines)
1. Existing colours (OKLCH or hex, with the file they came from).
2. Existing viewBoxes per logo / icon file.
3. File paths to update, in order.
4. Assets NOT to touch, with a one-line reason each.
5. Gaps: missing dark variant, missing mono, missing favicon.
## Rules
- Read-only. Never write, edit, delete, or run a build.
- Scan 2–4 files, not the whole repo. If a file is missing,
  say so in one line and move on.
- Hand the packet to `vector-architect` and stop. The packet
  is the input; it is not the work.
- Use `configs/agents/brand-hydrator.md` when a subagent
  does this scan for you.
