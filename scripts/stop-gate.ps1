# stop-gate.ps1 — agent turn-completion gate (Windows / PowerShell).
$fail = $false
$files = Get-ChildItem -Recurse -Filter *.svg -File -ErrorAction SilentlyContinue | Where-Object { $_.FullName -notmatch '\.git\' -and $_.FullName -notmatch 'node_modules' }
foreach ($f in $files) {
  & powershell -NoProfile -ExecutionPolicy Bypass -File "$PSScriptRoot\lint-svg.ps1" -Target $f.FullName -Blocking
  if ($LASTEXITCODE -ne 0) { $fail = $true }
}
$dirs = $files | Where-Object { $_.Name -like 'logo-*.svg' } | ForEach-Object { $_.DirectoryName } | Sort-Object -Unique
foreach ($d in $dirs) {
  $have = @("logo-light.svg", "logo-dark.svg", "logo-mono.svg") | Where-Object { Test-Path (Join-Path $d $_) }
  if ($have.Count -gt 0 -and $have.Count -lt 3) { Write-Error "FAIL: brand kit in $d is missing a variant"; $fail = $true }
}
if ($fail) { Write-Error "stop-gate: FAILED"; exit 2 }
Write-Host "stop-gate: OK"
exit 0
