# new-brand.ps1 — scaffold a brand asset workspace (Windows / PowerShell).
param([string]$Name = "Brand", [string]$Palette = "cobalt-systems", [string]$Dir = "")
if (-not $Dir) { Write-Error "--dir / -Dir is required"; exit 1 }
$Harness = Split-Path -Parent (Split-Path -Parent $MyInvocation.MyCommand.Path)
if (-not (Test-Path "$Harness\core\palettes\$Palette.json")) { Write-Error "Unknown palette: $Palette"; exit 1 }
New-Item -ItemType Directory -Force -Path $Dir | Out-Null
Copy-Item "$Harness\starters\brand-kit-starter\*" -Destination $Dir -Recurse -Force
Copy-Item "$Harness\core\palettes\$Palette.json" -Destination "$Dir\palette.json" -Force
Copy-Item "$Harness\core\palettes\$Palette.css" -Destination "$Dir\palette.css" -Force
$upper = $Name.ToUpper()
foreach ($f in @("logo-light.svg", "logo-dark.svg", "logo-mono.svg")) {
  (Get-Content "$Dir\$f" -Raw) -replace '>BRAND<', ">$upper<" | Set-Content "$Dir\$f" -NoNewline
}
New-Item -ItemType Directory -Force -Path "$Dir\.agents\skills", "$Dir\.claude\skills" | Out-Null
Copy-Item "$Harness\skills\*" -Destination "$Dir\.agents\skills" -Recurse -Force
Copy-Item "$Harness\skills\*" -Destination "$Dir\.claude\skills" -Recurse -Force
"# $Name — brand kit`nPalette: $Palette" | Set-Content "$Dir\README.md"
Write-Host "new-brand: $Name ($Palette) scaffolded in $Dir"
