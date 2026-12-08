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
if (Get-Command python3 -ErrorAction SilentlyContinue) {
  foreach ($v in @("light", "dark", "mono")) {
    & python3 "$Harness\scripts\wordmark.py" --name $Name --variant $v --out "$Dir\lockup-horizontal-$v.svg"
    & python3 "$Harness\scripts\wordmark.py" --mark --variant $v --out "$Dir\mark-$v.svg"
  }
} else { Write-Host "new-brand: python3 not found; keeping starter BRAND lockups" }
powershell -NoProfile -ExecutionPolicy Bypass -File "$Harness\scripts\package-app-icons.ps1" -Icon "$Dir\icon-master.svg" -Mono "$Dir\logo-mono.svg" -Name $Name -AppId $AppId -Out "$Dir\dist"
Write-Host "new-brand: $Name ($Palette, $AppId) scaffolded in $Dir"
