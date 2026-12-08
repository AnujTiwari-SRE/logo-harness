# new-brand.ps1 — scaffold a brand asset workspace (Windows / PowerShell).
param([string]$Name = "Brand", [string]$Palette = "cobalt-systems", [string]$AppId = "", [string]$Dir = "")
if (-not $Dir) { Write-Error "--dir / -Dir is required"; exit 1 }
if (-not $AppId) { $AppId = "com.example." + ($Name.ToLower() -replace '[^a-z0-9]', '') }
$Harness = Split-Path -Parent (Split-Path -Parent $MyInvocation.MyCommand.Path)
if (-not (Test-Path "$Harness\core\palettes\$Palette.json")) { Write-Error "Unknown palette: $Palette"; exit 1 }
New-Item -ItemType Directory -Force -Path $Dir | Out-Null
Copy-Item "$Harness\starters\brand-kit-starter\*" -Destination $Dir -Recurse -Force
Copy-Item "$Harness\core\palettes\$Palette.json" -Destination "$Dir\palette.json" -Force
Copy-Item "$Harness\core\palettes\$Palette.css" -Destination "$Dir\palette.css" -Force
(Get-Content "$Dir\site.webmanifest" -Raw) -replace '"name": "Brand"', "`"name`": `"$Name`"" | Set-Content "$Dir\site.webmanifest" -NoNewline
New-Item -ItemType Directory -Force -Path "$Dir\.agents\skills", "$Dir\.claude\skills" | Out-Null
Copy-Item "$Harness\skills\*" -Destination "$Dir\.agents\skills" -Recurse -Force
Copy-Item "$Harness\skills\*" -Destination "$Dir\.claude\skills" -Recurse -Force
"# $Name — brand kit`nPalette: $Palette`nApp ID: $AppId" | Set-Content "$Dir\README.md"
powershell -NoProfile -ExecutionPolicy Bypass -File "$Harness\scripts\package-app-icons.ps1" -Icon "$Dir\icon-master.svg" -Mono "$Dir\logo-mono.svg" -Name $Name -AppId $AppId -Out "$Dir\dist"
Write-Host "new-brand: $Name ($Palette, $AppId) scaffolded in $Dir"
