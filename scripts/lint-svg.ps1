# lint-svg.ps1 — brand-icon-harness SVG linter (Windows / PowerShell).
param([string]$Target = ".", [switch]$Blocking)
$fail = $false
$files = Get-ChildItem -Path $Target -Recurse -Filter *.svg -File -ErrorAction SilentlyContinue
foreach ($f in $files) {
  $text = Get-Content -Raw -Path $f.FullName
  $limit = if ($text -match 'viewBox="0 0 24 24"') { 4096 } else { 15360 }
  if ($f.Length -gt $limit) { Write-Error "FAIL: $($f.FullName) is $($f.Length) bytes, over the $limit byte budget"; $fail = $true }
  if ($text -notmatch 'viewBox=') { Write-Error "FAIL: $($f.FullName) has no viewBox attribute"; $fail = $true }
  if ($text -match '(?i)<image|data:image|base64') { Write-Error "FAIL: $($f.FullName) embeds a raster image or base64 payload"; $fail = $true }
  if ($text -match '(?i)<foreignObject|<script') { Write-Error "FAIL: $($f.FullName) contains <foreignObject> or <script>"; $fail = $true }
  if ($f.Name -like '*mono*.svg' -and $text -match '(?i)fill="#[0-9a-f]{3,8}"|fill="rgb\(|stroke="#[0-9a-f]{3,8}"|stroke="rgb\(') {
    Write-Error "FAIL: $($f.FullName) is a mono variant but contains a hardcoded colour"; $fail = $true
  }
}
if ($fail) { exit ($Blocking ? 2 : 1) }
Write-Host "lint-svg: OK — all SVGs pass in $Target"
exit 0
