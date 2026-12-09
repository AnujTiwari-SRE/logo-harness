# lint-svg.ps1 — brand-icon-harness SVG linter (Windows / PowerShell).
param([string]$Target = ".", [switch]$Blocking, [switch]$HookStdin)
$fail = $false
if ($HookStdin) {
  $payload = [Console]::In.ReadToEnd()
  $m = [regex]::Match($payload, '"file_path"\s*:\s*"([^"]+)"')
  $hookFile = if ($m.Success) { $m.Groups[1].Value } else { "" }
  if (-not $hookFile -or $hookFile -notlike '*.svg') { Write-Host "lint-svg: hook-stdin skipped non-SVG file: $hookFile"; exit 0 }
  if (-not (Test-Path $hookFile)) { Write-Host "lint-svg: hook-stdin file not found: $hookFile"; exit 0 }
  $files = @(Get-Item $hookFile)
} else {
  $files = Get-ChildItem -Path $Target -Recurse -Filter *.svg -File -ErrorAction SilentlyContinue
}
foreach ($f in $files) {
  $text = Get-Content -Raw -Path $f.FullName
  $limit = if ($text -match 'viewBox="0 0 24 24"') { 4096 } elseif ($f.Name -like '*illustration*.svg' -or $f.Name -like 'hero-*.svg' -or $f.Name -like 'isometric-*.svg') { 28672 } else { 15360 }
  if ($f.Length -gt $limit) { Write-Error "FAIL: $($f.FullName) is $($f.Length) bytes, over the $limit byte budget"; $fail = $true }
  if ($text -notmatch 'viewBox=') { Write-Error "FAIL: $($f.FullName) has no viewBox attribute"; $fail = $true }
  if ($text -notmatch '(?i)<title|aria-label=') { Write-Error "FAIL: $($f.FullName) has no <title> or aria-label accessibility metadata"; $fail = $true }
  if ($text -match '[0-9]\.[0-9]{5,}') { Write-Error "FAIL: $($f.FullName) has path coordinates with more than 4 decimal places (round to 2)"; $fail = $true }
  if ($f.Name -like 'lockup-*.svg') {
    if ($text -match '(?i)<text') { Write-Error "FAIL: $($f.FullName) is a horizontal lockup but contains raw <text> (use pure <path> wordmarks)"; $fail = $true }
    # Aspect >= 1.8 applies to HORIZONTAL lockups only. Stacked lockups
    # (lockup-stacked*.svg) are tall by design and are exempt.
    if ($f.Name -like 'lockup-horizontal-*.svg' -and $text -match 'viewBox="0 0 ([0-9.]+) ([0-9.]+)"') {
      $lw = [double]$Matches[1]; $lh = [double]$Matches[2]
      if ($lw / $lh -lt 1.8) { Write-Error "FAIL: $($f.FullName) horizontal lockup aspect ratio is below 1.8"; $fail = $true }
    }
  }
  if ($text -match '(?i)<image|data:image|base64') { Write-Error "FAIL: $($f.FullName) embeds a raster image or base64 payload"; $fail = $true }
  if ($text -match '(?i)<foreignObject|<script') { Write-Error "FAIL: $($f.FullName) contains <foreignObject> or <script>"; $fail = $true }
  if (($f.Name -like '*-mono.svg' -or $f.Name -like '*-mono-*.svg' -or $f.Name -like '*symbolic*.svg') -and $text -match '(?i)fill="#[0-9a-f]{3,8}"|fill="rgb\(|stroke="#[0-9a-f]{3,8}"|stroke="rgb\(') {
    Write-Error "FAIL: $($f.FullName) is a mono/symbolic variant but contains a hardcoded colour"; $fail = $true
  }
}
if ($fail) { exit ($Blocking ? 2 : 1) }
Write-Host "lint-svg: OK — all SVGs pass in $Target"
exit 0
