# stop-gate.ps1 — agent turn-completion gate (Windows / PowerShell).
$fail = $false
$files = Get-ChildItem -Recurse -Filter *.svg -File -ErrorAction SilentlyContinue | Where-Object { $_.FullName -notmatch '\.git\' -and $_.FullName -notmatch 'node_modules' }
foreach ($f in $files) {
  & powershell -NoProfile -ExecutionPolicy Bypass -File "$PSScriptRoot\lint-svg.ps1" -Target $f.FullName -Blocking
  if ($LASTEXITCODE -ne 0) { $fail = $true }
}
$markDirs = $files | Where-Object { $_.Name -eq 'mark-light.svg' -or $_.Name -eq 'logo-light.svg' } | ForEach-Object { $_.DirectoryName } | Sort-Object -Unique
foreach ($d in $markDirs) {
  if (-not (Test-Path (Join-Path $d ".mark-only")) -and ((-not (Test-Path (Join-Path $d "lockup-horizontal-light.svg"))) -or (-not (Test-Path (Join-Path $d "lockup-horizontal-dark.svg"))))) {
    Write-Error "FAIL: $d has a mark/logo but no companion lockup-horizontal-light.svg and lockup-horizontal-dark.svg — generate the horizontal lockups (scripts/wordmark.py) or add a .mark-only marker file"; $fail = $true
  }
}
$dirs = $files | Where-Object { $_.Name -like 'logo-*.svg' } | ForEach-Object { $_.DirectoryName } | Sort-Object -Unique
foreach ($d in $dirs) {
  $have = @("logo-light.svg", "logo-dark.svg", "logo-mono.svg") | Where-Object { Test-Path (Join-Path $d $_) }
  if ($have.Count -gt 0 -and $have.Count -lt 3) { Write-Error "FAIL: brand kit in $d is missing a variant"; $fail = $true }
}
if ($fail) { Write-Error "stop-gate: FAILED"; exit 2 }
Write-Host "stop-gate: OK"
exit 0
