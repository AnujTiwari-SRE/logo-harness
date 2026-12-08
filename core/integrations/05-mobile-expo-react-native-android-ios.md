# 05 — Mobile / Expo / React Native / Android / iOS

## Expo — `app.json` adaptive icon + splash
```json
{
  "expo": {
    "icon": "./assets/icon-1024.png",
    "splash": { "image": "./assets/splash.png", "backgroundColor": "#2563EB" },
    "android": {
      "adaptiveIcon": {
        "foregroundImage": "./assets/adaptive-foreground.png",
        "backgroundColor": "#2563EB"
      }
    },
    "ios": { "icon": "./assets/icon-1024.png" }
  }
}
```
Use the packaged PNGs from `dist/`; the adaptive
foreground comes from `dist/android/mipmap-anydpi-v26/`
and must fit the 66x66 circular safe zone.

## Xcode — `AppIcon.appiconset`
Drop `dist/apple/AppIcon.appiconset/` into the Xcode
asset catalog. `Contents.json` already lists 16–1024px
at 1x/2x. Never rename a PNG in the set without
updating `Contents.json` to match.

## Android — `mipmap-anydpi-v26`
Copy `dist/android/mipmap-anydpi-v26/ic_launcher.xml`,
`ic_launcher_foreground.xml`, and
`ic_launcher_background.xml` into
`android/app/src/main/res/mipmap-anydpi-v26/`, and
the `mipmap-mdpi` … `mipmap-xxxhdpi` PNGs into
their matching folders. The foreground glyph must
stay inside the 66px circle (r=33 at 54,54).

## Rules
- Never use a transparent apple-touch icon. The
  180px icon has a solid backing.
- Never put essential art outside the Android
  66px safe circle; launchers crop it.
