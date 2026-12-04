@echo off
title ZORTEX - Masaustu Kisayol Olusturucu
cd /d "%~dp0"
echo ======================================================
echo    ZORTEX: CYBER SURVIVOR - KISAYOL KURULUMU
echo ======================================================
echo.
echo [*] Masaustunuze oyun kisayolu ekleniyor...
powershell -NoProfile -ExecutionPolicy Bypass -Command "$WshShell = New-Object -comObject WScript.Shell; $Shortcut = $WshShell.CreateShortcut([System.IO.Path]::Combine([System.Environment]::GetFolderPath('Desktop'), 'ZORTEX - Cyber Survivor.lnk')); $Shortcut.TargetPath = [System.IO.Path]::Combine('%~dp0', 'ZORTEX_OYNA.bat'); $Shortcut.WorkingDirectory = '%~dp0'; $Shortcut.Description = 'ZORTEX: Cyber Survivor'; $Shortcut.Save()"
echo.
echo [OK] Basarili! Masaustunuzde 'ZORTEX - Cyber Survivor' kisayolu olusturuldu.
echo.
pause
