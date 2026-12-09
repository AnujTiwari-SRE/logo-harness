#!/usr/bin/env bash
# install-resvg.sh — install the resvg SVG rasteriser (linebender/resvg)
# into ~/.local/bin, so the harness can render exact PNGs and the agent
# can see its own marks. Pinned to a known-good release; bump RESVG_VER
# deliberately, never to "latest" in an unattended run.
# Usage: bash scripts/install-resvg.sh
set -euo pipefail
RESVG_VER="${RESVG_VER:-0.51.0}"
ARCH="$(uname -m)"
case "$ARCH" in
  x86_64) ASSET="resvg-linux-x86_64.tar.gz" ;;
  aarch64|arm64) ASSET="resvg-linux-aarch64.tar.gz" ;;
  *) echo "install-resvg: unsupported arch $ARCH" >&2; exit 1 ;;
esac
DEST="${HOME}/.local/bin"
mkdir -p "$DEST" "$(mktemp -d)"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT
URL="https://github.com/linebender/resvg/releases/download/v${RESVG_VER}/${ASSET}"
echo "install-resvg: downloading ${URL}"
curl -sSL --max-time 120 -o "$TMP/resvg.tar.gz" "$URL"
tar xzf "$TMP/resvg.tar.gz" -C "$TMP"
install -m 0755 "$TMP/resvg" "$DEST/resvg"
"$DEST/resvg" --version
echo "install-resvg: installed to $DEST/resvg"
echo "Note: export scripts pick it up even when ~/.local/bin is not on PATH."
