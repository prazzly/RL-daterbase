@echo off
setlocal EnableDelayedExpansion
rem Publish.bat - stage everything, commit, and push to edparkey-commits/RL-daterbase.
rem
rem Usage:
rem   Publish.bat                       (commit message = timestamp)
rem   Publish.bat "Release 2026.12.05.0001"
rem   Publish.bat "message" --no-verify (skip the checksum pass)
rem
rem If no GitHub credentials are cached yet, the first push asks for the
rem username and a personal access token with repo scope. Credential Manager
rem keeps it for every push after that.

cd /d "%~dp0"

rem --- locate git: PATH first, then the portable install from the setup ---
set "GIT="
where git >nul 2>&1 && set "GIT=git"
if not defined GIT (
    if exist "C:\Users\%USERNAME%\tools\mingit\cmd\git.exe" set "GIT=C:\Users\%USERNAME%\tools\mingit\cmd\git.exe"
)
if not defined GIT (
    if exist "C:\Users\chang\tools\mingit\cmd\git.exe" set "GIT=C:\Users\chang\tools\mingit\cmd\git.exe"
)
if not defined GIT (
    echo [error] git not found. Install Git for Windows or place MinGit at %%USERPROFILE%%\tools\mingit.
    exit /b 1
)

rem Cloudflare WARP exports a machine-wide proxy that stalls git over HTTPS.
set "HTTP_PROXY="
set "HTTPS_PROXY="
set "ALL_PROXY="
set "http_proxy="
set "https_proxy="
set "all_proxy="

rem --- args: message plus optional flags ---
set "MSG=%~1"
set "SKIP_VERIFY=0"
for %%A in (%*) do (
    if /i "%%~A"=="--no-verify" set "SKIP_VERIFY=1"
)
if /i "!MSG!"=="--no-verify" set "MSG="
if "!MSG!"=="" set "MSG=Database update !DATE! !TIME!"

rem --- always publish to the fork, never back to upstream ---
"%GIT%" remote set-url origin "https://github.com/edparkey-commits/RL-daterbase.git" >nul 2>&1
if errorlevel 1 (
    "%GIT%" remote add origin "https://github.com/edparkey-commits/RL-daterbase.git"
)

echo [1/4] staging changes
"%GIT%" add -A
if errorlevel 1 exit /b 1

"%GIT%" diff --cached --quiet
if not errorlevel 1 (
    echo [info] nothing to commit, working tree matches the last push.
    goto :push
)

echo [2/4] verifying checksums
if "!SKIP_VERIFY!"=="0" (
    where node >nul 2>&1
    if errorlevel 1 (
        echo [warn] node not on PATH, skipping verify
    ) else (
        node "tools\verify-database.mjs" --quick
        if errorlevel 1 (
            echo.
            echo [error] verify failed. Fix the reported files or rerun with --no-verify.
            exit /b 1
        )
    )
)

echo [3/4] committing
"%GIT%" commit -m "!MSG!"
if errorlevel 1 exit /b 1

:push
echo [4/4] pushing to edparkey-commits/RL-daterbase
"%GIT%" push -u origin main
if errorlevel 1 (
    echo.
    echo [error] push failed. If this is the first push, sign in with a
    echo         personal access token that has repo scope when prompted.
    exit /b 1
)

echo.
echo [ok] pushed. https://github.com/edparkey-commits/RL-daterbase
for /f %%H in ('"%GIT%" rev-parse --short HEAD') do echo      HEAD %%H
exit /b 0
