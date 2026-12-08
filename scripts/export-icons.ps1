# export-icons.ps1 — rasterise SVGs to PNG sizes + site.webmanifest (Windows).
param([string]$Target = "starters/brand-kit-starter")
$src = Join-Path $Target "icon.svg"
if (-not (Test-Path $src)) { $src = Join-Path $Target "master.svg" }
if (-not (Test-Path $src)) { Write-Error "No icon.svg or master.svg in $Target"; exit 1 }
if (Get-Command node -ErrorAction SilentlyContinue) { $opt = Join-Path (Split-Path -Parent $MyInvocation.MyCommand.Path) "optimize-svg.mjs"; if (Test-Path $opt) { & node $opt $Target } }
$raster = $null
foreach ($tool in @("resvg", "inkscape", "rsvg-convert", "magick")) {
  if (Get-Command $tool -ErrorAction SilentlyContinue) { $raster = $tool; break }
}
if (-not $raster) { Write-Host "export-icons: no rasteriser found (resvg, inkscape, rsvg-convert, magick). No PNGs written."; exit 0 }
Write-Host "export-icons: using $raster"
foreach ($size in @(16, 32, 180, 192, 512, 1024)) {
  $out = Join-Path $Target "icon-$size.png"
  if ($size -eq 16) { $out = Join-Path $Target "favicon-16x16.png" }
  if ($size -eq 32) { $out = Join-Path $Target "favicon-32x32.png" }
  if ($size -eq 180) { $out = Join-Path $Target "apple-touch-icon.png" }
  switch ($raster) {
    "resvg" { & resvg -w $size -h $size $src $out }
    "inkscape" { & inkscape -w $size -h $size $src -o $out }
    "rsvg-convert" { & rsvg-convert -w $size -h $size $src -o $out }
    "magick" { & magick $src -resize "${size}x${size}" $out }
  }
}
if ((Test-Path (Join-Path $Target "lockup-horizontal-light.svg")) -or (Test-Path (Join-Path $Target "lockup-horizontal-dark.svg"))) {
  New-Item -ItemType Directory -Force -Path (Join-Path $Target "dist/brand") | Out-Null
  foreach ($v in @("light", "dark")) {
    $lock = Join-Path $Target "lockup-horizontal-$v.svg"
    $out = Join-Path $Target "dist/brand/lockup-horizontal-$v.png"
    if (Test-Path $lock) {
      switch ($raster) {
        "resvg" { & resvg -h 256 $lock $out }
        "inkscape" { & inkscape -h 256 $lock -o $out }
        "rsvg-convert" { & rsvg-convert -h 256 $lock -o $out }
        "magick" { & magick $lock -resize x256 $out }
      }
    }
  }
  Write-Host "export-icons: lockup PNGs written to $Target/dist/brand/"
}
Write-Host "export-icons: wrote PNGs to $Target"
