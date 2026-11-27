@echo off
setlocal
echo ======================================================================
echo             DELTA ELITE 5.0 - DEV LAB LAUNCHER (PORT 3045)
echo ======================================================================
echo.
cd /d "%~dp0\.."

set DELTA_ENVIRONMENT=dev_lab
set NEXT_PUBLIC_DELTA_ENVIRONMENT=dev_lab
set PORT=3045
set NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:54321
set NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6ImFub24iLCJleHAiOjE5ODM4MTI5OTZ9.CRXP1A7WOeoJeXxjNni43kdQwgnWNReilDMblYTn_I0
set NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6ImFub24iLCJleHAiOjE5ODM4MTI5OTZ9.CRXP1A7WOeoJeXxjNni43kdQwgnWNReilDMblYTn_I0
set SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImV4cCI6MTk4MzgxMjk5Nn0.EGIM96RAZx35lJzdJsyH-qQwv8Hdp7fsn3W0YpN81IU

echo [1/2] Sprawdzanie portu %PORT%...
for /f "tokens=5" %%a in ('netstat -ano ^| findstr ":%PORT% "') do (
    echo   Port %PORT% jest juz zajety przez proces PID %%a.
    echo   Uzyj scripts\stop_dev_lab.bat aby go zatrzymac.
    goto :start_browser
)

echo [2/2] Startowanie serwera Next.js DEV LAB na porcie %PORT%...
start "DELTA DEV LAB (Port 3045)" cmd /c "npx next dev -p %PORT% --webpack"

:start_browser
echo Oczekiwanie na uruchomienie serwera...
timeout /t 3 /nobreak >nul
echo Otwieranie przegladarki na selektorze kont QA...
start http://localhost:3045/qa/accounts
echo.
echo DEV LAB dziala na http://localhost:3045
echo Selektor kont QA: http://localhost:3045/qa/accounts
echo QA Career Engine: http://localhost:3045/qa/career-engine
echo.
endlocal
