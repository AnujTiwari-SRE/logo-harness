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
Write-Host "export-icons: wrote PNGs to $Target"
