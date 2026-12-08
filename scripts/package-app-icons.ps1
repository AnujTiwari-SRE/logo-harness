# package-app-icons.ps1 — package a complete multi-platform icon bundle (Windows).
param([string]$Icon = "", [string]$Mono = "", [string]$Name = "Brand", [string]$AppId = "com.example.brand", [string]$Out = "dist")
if (-not $Icon -or -not (Test-Path $Icon)) { Write-Error "--Icon <icon-master.svg> is required and must exist"; exit 1 }
if (-not $Mono -or -not (Test-Path $Mono)) { Write-Error "--Mono <logo-mono.svg> is required and must exist"; exit 1 }
$dirs = @("$Out/web", "$Out/linux/hicolor/scalable/apps", "$Out/linux/hicolor/symbolic/apps",
  "$Out/linux/hicolor/48x48/apps", "$Out/linux/hicolor/128x128/apps", "$Out/linux/hicolor/256x256/apps", "$Out/linux/hicolor/512x512/apps",
  "$Out/apple/AppIcon.appiconset", "$Out/android/mipmap-anydpi-v26",
  "$Out/android/mipmap-mdpi", "$Out/android/mipmap-hdpi", "$Out/android/mipmap-xhdpi", "$Out/android/mipmap-xxhdpi", "$Out/android/mipmap-xxxhdpi",
  "$Out/windows", "$Out/extensions")
foreach ($d in $dirs) { New-Item -ItemType Directory -Force -Path $d | Out-Null }
Copy-Item $Icon -Destination "$Out/web/favicon.svg" -Force
Copy-Item $Icon -Destination "$Out/linux/hicolor/scalable/apps/$AppId.svg" -Force
Copy-Item $Mono -Destination "$Out/linux/hicolor/symbolic/apps/$AppId-symbolic.svg" -Force
@"
{
  "name": "$Name",
  "short_name": "$Name",
  "display": "standalone",
  "background_color": "#FAFAFA",
  "theme_color": "#2563EB",
  "icons": [
    { "src": "/icon-192.png", "sizes": "192x192", "type": "image/png", "purpose": "any" },
    { "src": "/icon-512.png", "sizes": "512x512", "type": "image/png", "purpose": "any" },
    { "src": "/icon-maskable-512.png", "sizes": "512x512", "type": "image/png", "purpose": "maskable" }
  ]
}
"@ | Set-Content "$Out/web/site.webmanifest"
@"
{
  "images": [
    {"size": "16x16", "idiom": "mac", "filename": "icon_16x16.png", "scale": "1x"},
    {"size": "32x32", "idiom": "mac", "filename": "icon_32x32.png", "scale": "1x"},
    {"size": "128x128", "idiom": "mac", "filename": "icon_128x128.png", "scale": "1x"},
    {"size": "256x256", "idiom": "mac", "filename": "icon_256x256.png", "scale": "1x"},
    {"size": "512x512", "idiom": "mac", "filename": "icon_512x512.png", "scale": "1x"},
    {"size": "1024x1024", "idiom": "mac", "filename": "icon_1024x1024.png", "scale": "1x"}
  ],
  "info": {"version": 1, "author": "brand-icon-harness"}
}
"@ | Set-Content "$Out/apple/AppIcon.appiconset/Contents.json"
@"
<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
  <background android:drawable="@color/ic_launcher_background"/>
  <foreground android:drawable="@drawable/ic_launcher_foreground"/>
</adaptive-icon>
"@ | Set-Content "$Out/android/mipmap-anydpi-v26/ic_launcher.xml"
@"
<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android" android:width="108dp" android:height="108dp" android:viewportWidth="108" android:viewportHeight="108">
  <path android:fillColor="#2563EB" android:pathData="M54,21 L87,87 L75,87 L54,45 L33,87 L21,87 Z"/>
</vector>
"@ | Set-Content "$Out/android/mipmap-anydpi-v26/ic_launcher_foreground.xml"
@"
<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android" android:width="108dp" android:height="108dp" android:viewportWidth="108" android:viewportHeight="108">
  <path android:fillColor="#2563EB" android:pathData="M0,0 H108 V108 H0 Z"/>
</vector>
"@ | Set-Content "$Out/android/mipmap-anydpi-v26/ic_launcher_background.xml"
@"
[Desktop Entry]
Type=Application
Name=$Name
Exec=$AppId
Icon=$AppId
Terminal=false
Categories=Utility;
"@ | Set-Content "$Out/linux/$AppId.desktop"
New-Item -ItemType Directory -Force -Path "$Out/social" | Out-Null
@"
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 630" role="img" aria-label="$Name OpenGraph image">
  <title>$Name OpenGraph image</title>
  <rect x="0" y="0" width="1200" height="630" fill="#FAFAFA"/>
  <polygon points="200,140 320,490 260,490 200,330 140,490 80,490" fill="#2563EB"/>
  <circle cx="200" cy="530" r="20" fill="#60A5FA"/>
  <text x="400" y="360" font-family="Arial, Helvetica, sans-serif" font-size="96" font-weight="700" fill="#111318">$Name</text>
</svg>
"@ | Set-Content "$Out/social/og-image-1200x630.svg"
@"
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 640" role="img" aria-label="$Name repository social image">
  <title>$Name repository social image</title>
  <rect x="0" y="0" width="1280" height="640" fill="#111318"/>
  <polygon points="220,150 340,500 280,500 220,340 160,500 100,500" fill="#60A5FA"/>
  <text x="420" y="360" font-family="Arial, Helvetica, sans-serif" font-size="96" font-weight="700" fill="#FAFAFA">$Name</text>
</svg>
"@ | Set-Content "$Out/social/repo-social-1280x640.svg"
@"
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 500" role="img" aria-label="$Name store feature image">
  <title>$Name store feature image</title>
  <rect x="0" y="0" width="1024" height="500" fill="#2563EB"/>
  <polygon points="180,110 290,390 240,390 180,250 120,390 70,390" fill="#FAFAFA"/>
  <text x="340" y="290" font-family="Arial, Helvetica, sans-serif" font-size="80" font-weight="700" fill="#FAFAFA">$Name</text>
</svg>
"@ | Set-Content "$Out/social/store-feature-1024x500.svg"
$lockDir = [System.IO.Path]::GetDirectoryName($Icon)
if ((Test-Path "$lockDir\lockup-horizontal-light.svg") -or (Test-Path "$lockDir\lockup-horizontal-dark.svg")) {
  New-Item -ItemType Directory -Force -Path "$Out/brand" | Out-Null
  foreach ($v in @("light", "dark")) {
    $lock = "$lockDir\lockup-horizontal-$v.svg"
    $out = "$Out/brand/lockup-horizontal-$v.png"
    if (Test-Path $lock) {
      if (Get-Command resvg -ErrorAction SilentlyContinue) { & resvg -h 256 $lock $out }
      elseif (Get-Command magick -ErrorAction SilentlyContinue) { & magick $lock -resize x256 $out }
      else { Write-Host "package-app-icons: no rasteriser; lockup PNGs skipped (SVGs are the source of truth)" }
    }
  }
}
Write-Host "package-app-icons: $Name ($AppId) packaged in $Out (PNGs need resvg/inkscape/magick; SVGs and manifests written)"
