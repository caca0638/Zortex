@echo off
title ZORTEX: CYBER SURVIVOR
cd /d "%~dp0"

:: 1. Eger bilgisayarda Python kuruluysa app.py ile baslat
where python >nul 2>nul
if %ERRORLEVEL% equ 0 (
    echo [*] Python motoru tespit edildi. ZORTEX baslatiliyor...
    python app.py
    if %ERRORLEVEL% equ 0 exit /b 0
)

where py >nul 2>nul
if %ERRORLEVEL% equ 0 (
    echo [*] Python motoru tespit edildi. ZORTEX baslatiliyor...
    py app.py
    if %ERRORLEVEL% equ 0 exit /b 0
)

:: 2. Python yoksa: Microsoft Edge veya Chrome GPU Standalone Uygulama Modu
echo [*] Bagimsiz Masaustu Modu baslatiliyor...

set "EDGE="
if exist "%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe" set "EDGE=%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe"
if not defined EDGE if exist "%ProgramFiles%\Microsoft\Edge\Application\msedge.exe" set "EDGE=%ProgramFiles%\Microsoft\Edge\Application\msedge.exe"
if not defined EDGE if exist "%LocalAppData%\Microsoft\Edge\Application\msedge.exe" set "EDGE=%LocalAppData%\Microsoft\Edge\Application\msedge.exe"

set "CHROME="
if exist "%ProgramFiles%\Google\Chrome\Application\chrome.exe" set "CHROME=%ProgramFiles%\Google\Chrome\Application\chrome.exe"
if not defined CHROME if exist "%ProgramFiles(x86)%\Google\Chrome\Application\chrome.exe" set "CHROME=%ProgramFiles(x86)%\Google\Chrome\Application\chrome.exe"
if not defined CHROME if exist "%LocalAppData%\Google\Chrome\Application\chrome.exe" set "CHROME=%LocalAppData%\Google\Chrome\Application\chrome.exe"

set "HTML_FILE=%~dp0index.html"
set "PROFILE_DIR=%~dp0.zortex_profile"
set "GPU_FLAGS=--disable-web-security --allow-file-access-from-files --ignore-gpu-blocklist --enable-gpu-rasterization --enable-zero-copy --gpu-no-context-lost --window-size=1366,768 --start-maximized --disable-infobars --app-id=zortex_cyber_survivor --autoplay-policy=no-user-gesture-required --enable-gamepad-extensions --high-dpi-support=1"

if defined EDGE (
    start "" "%EDGE%" --app="file:///%HTML_FILE:\=/%" --user-data-dir="%PROFILE_DIR%" %GPU_FLAGS%
    exit /b 0
)

if defined CHROME (
    start "" "%CHROME%" --app="file:///%HTML_FILE:\=/%" --user-data-dir="%PROFILE_DIR%" %GPU_FLAGS%
    exit /b 0
)

:: 3. Son Secenek: Varsayilan Tarayici
start "" "file:///%HTML_FILE:\=/%"
exit /b 0
