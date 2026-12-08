# 04 — Desktop / Electron / Tauri / Linux

## Tauri — `tauri.conf.json` icon bundle
Point Tauri at the packaged bundle from
`scripts/package-app-icons.sh`:
```json
{
  "bundle": {
    "icon": [
      "dist/apple/AppIcon.appiconset/icon_512x512.png",
      "dist/windows/Square150x150Logo.png",
      "dist/linux/hicolor/512x512/apps/com.example.app.png"
    ]
  }
}
```
Tauri reads the PNGs at build time. Regenerate the
bundle after any icon change; never hand-edit a PNG.

## Electron — `build/icons`
Copy the packaged icons into `build/icons/`:
`icon.icns` (macOS, from the 1024 PNG), `icon.ico`
(Windows, multi-layer from `dist/windows/app.ico`),
and `icon.png` (Linux, 512 PNG). Electron Builder
picks them up by name; keep the names exact.

## Linux Freedesktop — hicolor + `.desktop`
Install from `dist/linux/`:
```bash
cp dist/linux/hicolor/scalable/apps/com.example.app.svg \
  /usr/share/icons/hicolor/scalable/apps/
cp dist/linux/hicolor/symbolic/apps/com.example.app-symbolic.svg \
  /usr/share/icons/hicolor/symbolic/apps/
cp dist/linux/com.example.app.desktop \
  /usr/share/applications/
gtk-update-icon-cache /usr/share/icons/hicolor
```
The symbolic icon is `currentColor` only, so it
adapts to light and dark GNOME/KDE themes.

## Rules
- The `.desktop` `Icon=` value is the app id, never
  a file path.
- Never ship a PNG as the scalable icon. The scalable
  icon is the SVG in `hicolor/scalable/apps/`.
