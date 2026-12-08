@echo off
REM lint-svg.bat — brand-icon-harness SVG linter (Windows cmd wrapper).
REM Delegates to the PowerShell linter so the rules stay in one place.
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0lint-svg.ps1" -Target "%~1"
if "%~1"=="" powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0lint-svg.ps1" -Target "."
exit /b %ERRORLEVEL%
