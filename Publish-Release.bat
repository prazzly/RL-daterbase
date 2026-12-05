@echo off
setlocal EnableDelayedExpansion
rem Publish-Release.bat - publish a new KingMod client build into the database.
rem
rem Usage:
rem   Publish-Release.bat --version 2026.12.05.0001 --zip C:\build\KingMod.zip ^
rem       --setup C:\build\KingMod-Setup.exe --notes-file C:\build\notes.md
rem
rem Anything you pass is forwarded straight to tools\publish-release.mjs.

cd /d "%~dp0"

where node >nul 2>&1
if errorlevel 1 (
    echo [error] Node.js is not on PATH. Install Node 18 or newer.
    exit /b 1
)

rem Cloudflare WARP and similar tools export a machine-wide proxy that breaks
rem Node's fetch during a publish. Clear them for this process only.
set "HTTP_PROXY="
set "HTTPS_PROXY="
set "ALL_PROXY="
set "http_proxy="
set "https_proxy="
set "all_proxy="

if "%~1"=="" (
    echo Usage: Publish-Release.bat --version YYYY.MM.DD.NNNN --zip ^<file^> [--setup ^<file^>] [--notes ^<text^> ^| --notes-file ^<file^>]
    echo.
    echo Run with --dry-run to preview the manifest without writing anything.
    exit /b 1
)

node "tools\publish-release.mjs" %*
if errorlevel 1 (
    echo.
    echo [error] publish failed. Nothing was committed.
    exit /b 1
)

echo.
echo [ok] release published to releases\ and CHANGELOG.md updated.
echo      Commit and push with:  Publish.bat "Release ^<version^>"
exit /b 0
