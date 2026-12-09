# Bundled fonts (OFL)

Real geometric fonts for `scripts/outline-text.mjs` — wordmarks are
outlined from these, never hand-drawn as stick paths.

- `PlusJakartaSans-SemiBold.ttf` — Plus Jakarta Sans, weight 600.
  Default wordmark font.
- `SpaceGrotesk-Bold.ttf` — Space Grotesk, weight 700. Alternate.

Both are static instances (pinned with `fontTools varLib.instancer`
from the variable fonts in the google/fonts repository, SIL Open
Font License 1.1). Plus Jakarta Sans has its `GSUB` table removed:
opentype.js cannot parse one of its substitution lookups
(`substFormat: 2`), and wordmarks need no ligatures — GPOS kerning
is kept, so pairs like `AV` still kern (verified: AV narrower than
VV). Keep the files byte-identical; do not re-encode.
