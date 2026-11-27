@echo off
setlocal
echo ======================================================================
echo             DELTA ELITE 5.0 - STOP DEV LAB (PORT 3045)
echo ======================================================================
echo.
set PORT=3045

echo Zatrzymywanie procesow na porcie %PORT%...
set FOUND=0
for /f "tokens=5" %%a in ('netstat -ano ^| findstr ":%PORT% "') do (
    echo   Zabijanie procesu PID %%a...
    taskkill /PID %%a /F >nul 2>&1
    set FOUND=1
)

if "%FOUND%"=="1" (
    echo [SUKCES] Procesy na porcie %PORT% zostaly zatrzymane.
) else (
    echo [INFO] Brak aktywnych procesow na porcie %PORT%.
)
echo.
endlocal
