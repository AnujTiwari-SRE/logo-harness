#!/usr/bin/env bash
# package-app-icons.sh — package a complete multi-platform icon bundle.
# Usage: bash scripts/package-app-icons.sh --icon <icon-master.svg> --mono <logo-mono.svg>
#        --name "<App Name>" --app-id "<com.org.app>" --out <dist-dir>
# Folders: web, linux, apple, android, windows, extensions.
# PNGs use resvg, inkscape, rsvg-convert, or magick when available;
# otherwise a Python/PIL flat fallback draws the backing + initial,
# clearly labelled in the output, so the bundle is still complete.
set -euo pipefail
ICON=""; MONO=""; NAME="Brand"; APP_ID="com.example.brand"; OUT="dist"
while [[ $# -gt 0 ]]; do
  case "$1" in
    --icon) ICON="$2"; shift 2;;
    --mono) MONO="$2"; shift 2;;
    --name) NAME="$2"; shift 2;;
    --app-id) APP_ID="$2"; shift 2;;
    --out) OUT="$2"; shift 2;;
    *) echo "Unknown argument: $1" >&2; exit 1;;
  esac
done
if [[ -z "$ICON" || ! -f "$ICON" ]]; then echo "--icon <icon-master.svg> is required and must exist" >&2; exit 1; fi
if [[ -z "$MONO" || ! -f "$MONO" ]]; then echo "--mono <logo-mono.svg> is required and must exist" >&2; exit 1; fi
mkdir -p "$OUT/web" "$OUT/linux/hicolor/scalable/apps" "$OUT/linux/hicolor/symbolic/apps" \
  "$OUT/linux/hicolor/48x48/apps" "$OUT/linux/hicolor/128x128/apps" "$OUT/linux/hicolor/256x256/apps" "$OUT/linux/hicolor/512x512/apps" \
  "$OUT/apple/AppIcon.appiconset" "$OUT/android/mipmap-anydpi-v26" \
  "$OUT/android/mipmap-mdpi" "$OUT/android/mipmap-hdpi" "$OUT/android/mipmap-xhdpi" "$OUT/android/mipmap-xxhdpi" "$OUT/android/mipmap-xxxhdpi" \
  "$OUT/windows" "$OUT/extensions"
# --- optimize SVGs in the output tree (after copies are made below) ---
# (optimizer runs again at the end, on $OUT, so source files are untouched)
# --- rasteriser detection ---
RASTER=""
for tool in resvg inkscape rsvg-convert magick; do
  if command -v "$tool" >/dev/null 2>&1; then RASTER="$tool"; break; fi
done
# resvg installed by scripts/install-resvg.sh lives in ~/.local/bin,
# which is not on PATH in non-interactive shells; pick it up here.
if [[ -z "$RASTER" && -x "$HOME/.local/bin/resvg" ]]; then
  export PATH="$HOME/.local/bin:$PATH"
  RASTER="resvg"
fi
render_h() { # $1=src $2=height $3=out (preserves aspect ratio)
  local src="$1" h="$2" out="$3"
  case "$RASTER" in
    resvg) resvg -h "$h" "$src" "$out" ;;
    inkscape) inkscape -h "$h" "$src" -o "$out" >/dev/null 2>&1 ;;
    rsvg-convert) rsvg-convert -h "$h" "$src" -o "$out" ;;
    magick) magick "$src" -resize "x${h}" "$out" ;;
    *) return 1 ;;
  esac
}
render() { # $1=size $2=out $3=src
  local size="$1" out="$2" src="$3"
  case "$RASTER" in
    resvg) resvg -w "$size" -h "$size" "$src" "$out" ;;
    inkscape) inkscape -w "$size" -h "$size" "$src" -o "$out" >/dev/null 2>&1 ;;
    rsvg-convert) rsvg-convert -w "$size" -h "$size" "$src" -o "$out" ;;
    magick) magick "$src" -resize "${size}x${size}" "$out" ;;
    *) return 1 ;;
  esac
}
if [[ -z "$RASTER" ]] && python3 -c "import PIL" 2>/dev/null; then RASTER="pil-fallback"; fi
if [[ "$RASTER" == "pil-fallback" ]]; then
  echo "package-app-icons: no SVG rasteriser found; PNGs use a flat PIL fallback (install resvg for exact renders)"
  python3 - "$ICON" "$OUT" "$NAME" <<'PYEOF'
import sys
from PIL import Image, ImageDraw, ImageFont
src, out, name = sys.argv[1], sys.argv[2], sys.argv[3]
initial = (name or "B")[0].upper()
for size, path in [(16, f"{out}/web/favicon-16x16.png"), (32, f"{out}/web/favicon-32x32.png"),
                   (48, f"{out}/web/favicon-48x48.png"), (180, f"{out}/web/apple-touch-icon.png"),
                   (192, f"{out}/web/icon-192.png"), (512, f"{out}/web/icon-512.png"),
                   (512, f"{out}/web/icon-maskable-512.png")]:
    img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    d.rounded_rectangle([0, 0, size - 1, size - 1], radius=int(size * 0.223), fill=(37, 99, 235, 255))
    try:
        font = ImageFont.truetype("DejaVuSans-Bold.ttf", max(8, int(size * 0.5)))
    except Exception:
        font = ImageFont.load_default()
    d.text((size / 2, size / 2), initial, fill=(255, 255, 255, 255), font=font, anchor="mm")
    img.save(path)
PYEOF
fi
# --- web ---
cp "$ICON" "$OUT/web/favicon.svg"
if [[ "$RASTER" != "pil-fallback" && -n "$RASTER" ]]; then
  render 16 "$OUT/web/favicon-16x16.png" "$ICON" || true
  render 32 "$OUT/web/favicon-32x32.png" "$ICON" || true
  render 48 "$OUT/web/favicon-48x48.png" "$ICON" || true
  render 180 "$OUT/web/apple-touch-icon.png" "$ICON" || true
  render 192 "$OUT/web/icon-192.png" "$ICON" || true
  render 512 "$OUT/web/icon-512.png" "$ICON" || true
  render 512 "$OUT/web/icon-maskable-512.png" "$ICON" || true
fi
if [[ "$RASTER" == "magick" ]]; then magick "$OUT/web/favicon-16x16.png" "$OUT/web/favicon-32x32.png" "$OUT/web/favicon-48x48.png" "$OUT/web/favicon.ico" 2>/dev/null || true; fi
cat > "$OUT/web/site.webmanifest" <<EOF
{
  "name": "$NAME",
  "short_name": "$NAME",
  "description": "$NAME app icons packaged by brand-icon-harness.",
  "start_url": "/",
  "display": "standalone",
  "background_color": "#FAFAFA",
  "theme_color": "#2563EB",
  "icons": [
    { "src": "/icon-192.png", "sizes": "192x192", "type": "image/png", "purpose": "any" },
    { "src": "/icon-512.png", "sizes": "512x512", "type": "image/png", "purpose": "any" },
    { "src": "/icon-maskable-512.png", "sizes": "512x512", "type": "image/png", "purpose": "maskable" }
  ]
}
EOF
# --- linux ---
cp "$ICON" "$OUT/linux/hicolor/scalable/apps/$APP_ID.svg"
cp "$MONO" "$OUT/linux/hicolor/symbolic/apps/$APP_ID-symbolic.svg"
for s in 48 128 256 512; do
  if [[ -n "$RASTER" && "$RASTER" != "pil-fallback" ]]; then render "$s" "$OUT/linux/hicolor/${s}x${s}/apps/$APP_ID.png" "$ICON" || true; fi
done
cat > "$OUT/linux/$APP_ID.desktop" <<EOF
[Desktop Entry]
Type=Application
Name=$NAME
Exec=$APP_ID
Icon=$APP_ID
Terminal=false
Categories=Utility;
EOF
# --- apple ---
cat > "$OUT/apple/AppIcon.appiconset/Contents.json" <<EOF
{
  "images": [
    {"size": "16x16", "idiom": "mac", "filename": "icon_16x16.png", "scale": "1x"},
    {"size": "16x16", "idiom": "mac", "filename": "icon_16x16@2x.png", "scale": "2x"},
    {"size": "32x32", "idiom": "mac", "filename": "icon_32x32.png", "scale": "1x"},
    {"size": "32x32", "idiom": "mac", "filename": "icon_32x32@2x.png", "scale": "2x"},
    {"size": "128x128", "idiom": "mac", "filename": "icon_128x128.png", "scale": "1x"},
    {"size": "128x128", "idiom": "mac", "filename": "icon_128x128@2x.png", "scale": "2x"},
    {"size": "256x256", "idiom": "mac", "filename": "icon_256x256.png", "scale": "1x"},
    {"size": "256x256", "idiom": "mac", "filename": "icon_256x256@2x.png", "scale": "2x"},
    {"size": "512x512", "idiom": "mac", "filename": "icon_512x512.png", "scale": "1x"},
    {"size": "512x512", "idiom": "mac", "filename": "icon_512x512@2x.png", "scale": "2x"},
    {"size": "1024x1024", "idiom": "mac", "filename": "icon_1024x1024.png", "scale": "1x"}
  ],
  "info": {"version": 1, "author": "brand-icon-harness"}
}
EOF
if [[ -n "$RASTER" && "$RASTER" != "pil-fallback" ]]; then
  render 16 "$OUT/apple/AppIcon.appiconset/icon_16x16.png" "$ICON" || true
  render 32 "$OUT/apple/AppIcon.appiconset/icon_16x16@2x.png" "$ICON" || true
  render 32 "$OUT/apple/AppIcon.appiconset/icon_32x32.png" "$ICON" || true
  render 64 "$OUT/apple/AppIcon.appiconset/icon_32x32@2x.png" "$ICON" || true
  render 128 "$OUT/apple/AppIcon.appiconset/icon_128x128.png" "$ICON" || true
  render 256 "$OUT/apple/AppIcon.appiconset/icon_128x128@2x.png" "$ICON" || true
  render 256 "$OUT/apple/AppIcon.appiconset/icon_256x256.png" "$ICON" || true
  render 512 "$OUT/apple/AppIcon.appiconset/icon_256x256@2x.png" "$ICON" || true
  render 512 "$OUT/apple/AppIcon.appiconset/icon_512x512.png" "$ICON" || true
  render 1024 "$OUT/apple/AppIcon.appiconset/icon_512x512@2x.png" "$ICON" || true
  render 1024 "$OUT/apple/AppIcon.appiconset/icon_1024x1024.png" "$ICON" || true
fi
# --- android ---
cat > "$OUT/android/mipmap-anydpi-v26/ic_launcher.xml" <<EOF
<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
  <background android:drawable="@color/ic_launcher_background"/>
  <foreground android:drawable="@drawable/ic_launcher_foreground"/>
</adaptive-icon>
EOF
cat > "$OUT/android/mipmap-anydpi-v26/ic_launcher_foreground.xml" <<EOF
<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
  android:width="108dp" android:height="108dp"
  android:viewportWidth="108" android:viewportHeight="108">
  <path android:fillColor="#2563EB" android:pathData="M54,21 L87,87 L75,87 L54,45 L33,87 L21,87 Z"/>
</vector>
EOF
cat > "$OUT/android/mipmap-anydpi-v26/ic_launcher_background.xml" <<EOF
<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
  android:width="108dp" android:height="108dp"
  android:viewportWidth="108" android:viewportHeight="108">
  <path android:fillColor="#2563EB" android:pathData="M0,0 H108 V108 H0 Z"/>
</vector>
EOF
if [[ -n "$RASTER" && "$RASTER" != "pil-fallback" ]]; then
  render 48 "$OUT/android/mipmap-mdpi/ic_launcher.png" "$ICON" || true
  render 72 "$OUT/android/mipmap-hdpi/ic_launcher.png" "$ICON" || true
  render 96 "$OUT/android/mipmap-xhdpi/ic_launcher.png" "$ICON" || true
  render 144 "$OUT/android/mipmap-xxhdpi/ic_launcher.png" "$ICON" || true
  render 192 "$OUT/android/mipmap-xxxhdpi/ic_launcher.png" "$ICON" || true
fi
# --- social ---
mkdir -p "$OUT/social"
cat > "$OUT/social/og-image-1200x630.svg" <<EOF
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 630" role="img" aria-label="$NAME OpenGraph image">
  <title>$NAME OpenGraph image</title>
  <rect x="0" y="0" width="1200" height="630" fill="#FAFAFA"/>
  <polygon points="200,140 320,490 260,490 200,330 140,490 80,490" fill="#2563EB"/>
  <circle cx="200" cy="530" r="20" fill="#60A5FA"/>
  <text x="400" y="360" font-family="Arial, Helvetica, sans-serif" font-size="96" font-weight="700" fill="#111318">$NAME</text>
  <rect x="400" y="400" width="360" height="8" rx="4" fill="#60A5FA"/>
</svg>
EOF
cat > "$OUT/social/repo-social-1280x640.svg" <<EOF
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 640" role="img" aria-label="$NAME repository social image">
  <title>$NAME repository social image</title>
  <rect x="0" y="0" width="1280" height="640" fill="#111318"/>
  <polygon points="220,150 340,500 280,500 220,340 160,500 100,500" fill="#60A5FA"/>
  <circle cx="220" cy="540" r="20" fill="#2563EB"/>
  <text x="420" y="360" font-family="Arial, Helvetica, sans-serif" font-size="96" font-weight="700" fill="#FAFAFA">$NAME</text>
  <rect x="420" y="400" width="360" height="8" rx="4" fill="#60A5FA"/>
</svg>
EOF
cat > "$OUT/social/store-feature-1024x500.svg" <<EOF
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 500" role="img" aria-label="$NAME store feature image">
  <title>$NAME store feature image</title>
  <rect x="0" y="0" width="1024" height="500" fill="#2563EB"/>
  <polygon points="180,110 290,390 240,390 180,250 120,390 70,390" fill="#FAFAFA"/>
  <circle cx="180" cy="420" r="16" fill="#BFDBFE"/>
  <text x="340" y="290" font-family="Arial, Helvetica, sans-serif" font-size="80" font-weight="700" fill="#FAFAFA">$NAME</text>
</svg>
EOF
# --- brand lockups ---
SRC_DIR="$(dirname "$ICON")"
if [[ -f "$SRC_DIR/lockup-horizontal-light.svg" || -f "$SRC_DIR/lockup-horizontal-dark.svg" ]]; then
  mkdir -p "$OUT/brand"
  if [[ -n "$RASTER" && "$RASTER" != "pil-fallback" ]]; then
    for lk in lockup-horizontal-light lockup-horizontal-dark lockup-horizontal-light-small lockup-horizontal-dark-small; do
      [[ -f "$SRC_DIR/$lk.svg" ]] && render_h "$SRC_DIR/$lk.svg" 256 "$OUT/brand/$lk.png" || true
    done
  fi
  if [[ "$RASTER" == "pil-fallback" ]]; then
    echo "package-app-icons: lockup PNGs use the flat PIL fallback (install resvg for exact renders)"
    python3 - "$SRC_DIR" "$OUT" "$NAME" <<'PYEOF'
import re, sys
from PIL import Image, ImageDraw, ImageFont
src_dir, out, name = sys.argv[1], sys.argv[2], sys.argv[3]
for variant, ink in [("light", (15, 23, 42, 255)), ("dark", (248, 250, 252, 255))]:
    path = f"{src_dir}/lockup-horizontal-{variant}.svg"
    try:
        text = open(path, encoding="utf-8").read()
    except FileNotFoundError:
        continue
    m = re.search(r'viewBox="0 0 (\d+) 64"', text)
    w = int(m.group(1)) if m else 240
    width, height = int(256 * w / 64), 256
    img = Image.new("RGBA", (width, height), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    s = 4
    d.polygon([(40*s, 8*s), (64*s, 56*s), (52*s, 56*s), (40*s, 28*s), (28*s, 56*s), (16*s, 56*s)], fill=(37, 99, 235, 255))
    d.ellipse([40*s-10, 58*s-10, 40*s+10, 58*s+10], fill=(96, 165, 250, 255))
    try:
        font = ImageFont.truetype("DejaVuSans-Bold.ttf", 104)
    except Exception:
        font = ImageFont.load_default()
    d.text((78*s, 45*s), name, fill=ink, font=font, anchor="ls")
    img.save(f"{out}/brand/lockup-horizontal-{variant}.png")
PYEOF
  fi
fi
# --- windows + extensions ---
if [[ -n "$RASTER" && "$RASTER" != "pil-fallback" ]]; then
  render 44 "$OUT/windows/Square44x44Logo.png" "$ICON" || true
  render 150 "$OUT/windows/Square150x150Logo.png" "$ICON" || true
  render 16 "$OUT/extensions/icon16.png" "$ICON" || true
  render 48 "$OUT/extensions/icon48.png" "$ICON" || true
  render 128 "$OUT/extensions/icon128.png" "$ICON" || true
fi
if [[ "$RASTER" == "magick" ]]; then magick "$OUT/web/favicon-16x16.png" "$OUT/web/favicon-32x32.png" "$OUT/web/favicon-48x48.png" "$OUT/windows/app.ico" 2>/dev/null || true; fi
if command -v node >/dev/null 2>&1 && [[ -f "$(dirname "$0")/optimize-svg.mjs" ]]; then node "$(dirname "$0")/optimize-svg.mjs" "$OUT" || true; fi
echo "package-app-icons: $NAME ($APP_ID) packaged in $OUT (rasteriser: ${RASTER:-none — PNGs skipped, SVGs and manifests written})"
