# install-kit.ps1 — install the 5 brand-icon-harness skills globally (Windows).
$Harness = Split-Path -Parent (Split-Path -Parent $MyInvocation.MyCommand.Path)
foreach ($dest in @("$env:USERPROFILE\.agents\skills", "$env:USERPROFILE\.claude\skills")) {
  New-Item -ItemType Directory -Force -Path $dest | Out-Null
  Copy-Item "$Harness\skills\*" -Destination $dest -Recurse -Force
}
Write-Host "install-kit: 5 skills installed to ~/.agents/skills/ and ~/.claude/skills/"
