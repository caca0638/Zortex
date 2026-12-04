@echo off
setlocal
cd /d "%~dp0"
echo === ZORTEX STATIK KONTROL ===
python tools\check_syntax.py
if errorlevel 1 goto fail
echo.
echo === ZORTEX MIMARI BUTCE ===
python tools\arch_report.py
if errorlevel 1 goto fail
echo.
echo === ZORTEX UNIT TESTLER ===
node --test "tests/unit/*.test.mjs"
if errorlevel 1 goto fail
echo.
echo === ZORTEX SAVE SEMA PARITY ===
python tests\test_save_schema.py
if errorlevel 1 goto fail
echo.
echo === ZORTEX SMOKE TEST ===
python tests\smoke_test.py
if errorlevel 1 goto fail
echo.
echo Tum kontroller gecti.
pause
exit /b 0

:fail
echo.
echo Kontrol basarisiz.
pause
exit /b 1
