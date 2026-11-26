[CmdletBinding()]
param(
    [ValidateSet("start", "stop", "reset", "status")]
    [string]$Action = "start"
)

$ErrorActionPreference = "Stop"
$WorkspaceRoot = (Get-Item $PSScriptRoot).Parent.FullName
Set-Location $WorkspaceRoot

function Show-Header {
    Write-Host "==============================================================================" -ForegroundColor DarkCyan
    Write-Host "               DELTA 2028 — ISOLATED LOCAL DEV LAB CONTROLLER                " -ForegroundColor Cyan
    Write-Host "==============================================================================" -ForegroundColor DarkCyan
}

function Check-DockerEngine {
    Write-Host "[1/4] Sprawdzanie stanu silnika Docker..." -ForegroundColor Yellow
    try {
        $dockerInfo = docker info 2>&1
        if ($LASTEXITCODE -ne 0) {
            throw "Docker Engine nie odpowiada. Uruchom Docker Desktop i spróbuj ponownie."
        }
        Write-Host "  -> Docker Desktop działa prawidłowo." -ForegroundColor Green
    }
    catch {
        Write-Host "  [BŁĄD KRYTYCZNY] $($_.Exception.Message)" -ForegroundColor Red
        exit 1
    }
}

function Start-DevLab {
    Show-Header
    Check-DockerEngine

    Write-Host "[2/4] Weryfikacja i uruchamianie lokalnego stosu Supabase..." -ForegroundColor Yellow
    $status = npx --no-install supabase status --workdir dev-lab-workspace 2>&1
    if ($LASTEXITCODE -ne 0 -or $status -match "is not running") {
        Write-Host "  -> Uruchamianie kontenerów Supabase (Postgres, Auth, Storage, Studio)..." -ForegroundColor Cyan
        npx --no-install supabase start --workdir dev-lab-workspace
    } else {
        Write-Host "  -> Stos Supabase już działa w dev-lab-workspace." -ForegroundColor Green
    }

    Write-Host "[3/4] Weryfikacja portów i przygotowanie środowiska..." -ForegroundColor Yellow
    $env:NEXT_PUBLIC_SUPABASE_URL = "http://127.0.0.1:54321"
    $env:NEXT_PUBLIC_SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6ImFub24iLCJleHAiOjE5ODM4MTI5OTZ9.CRXP1A7WOeoJeXxjNni43kdQwgnWNReilDMblYTn_I0"
    $env:NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = $env:NEXT_PUBLIC_SUPABASE_ANON_KEY
    $env:SUPABASE_SERVICE_ROLE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImV4cCI6MTk4MzgxMjk5Nn0.EGIM96RAZx35lJzdJsyH-qQwv8Hdp7fsn3W0YpN81IU"
    $env:DELTA_ENVIRONMENT = "dev_lab"

    Write-Host "  -> API Gateway:      http://127.0.0.1:54321" -ForegroundColor Gray
    Write-Host "  -> Supabase Studio:  http://127.0.0.1:54323" -ForegroundColor Gray
    Write-Host "  -> QA Selector:      http://localhost:3005/qa/accounts" -ForegroundColor Gray
    Write-Host "  -> DELTA Dashboard:  http://localhost:3005" -ForegroundColor Gray

    Write-Host "[4/4] Otwieranie przeglądarki i start serwera aplikacji..." -ForegroundColor Yellow
    Start-Process "http://localhost:3005/qa/accounts"

    Write-Host "Uruchamianie Next.js na porcie 3005 (naciśnij Ctrl+C aby zatrzymać)..." -ForegroundColor Green
    npm run dev -- -p 3005
}

function Stop-DevLab {
    Show-Header
    Write-Host "Zatrzymywanie kontenerów DELTA DEV LAB..." -ForegroundColor Yellow
    npx --no-install supabase stop --workdir dev-lab-workspace
    Write-Host "Usługi Supabase zostały zatrzymane. Dane w wolumenie zostały zachowane." -ForegroundColor Green
}

function Reset-DevLab {
    Show-Header
    Check-DockerEngine

    Write-Host "UWAGA! OSTRZEŻENIE O RESETOWANIU BAZY QA!" -ForegroundColor Red
    Write-Host "Ta operacja przywróci czysty schemat i dane syntetyczne (seed.sql)." -ForegroundColor Yellow
    Write-Host "Lokalizacja projektu: $WorkspaceRoot\dev-lab-workspace" -ForegroundColor Gray
    Write-Host "Cel bazy: 127.0.0.1:54322 (delta-local-dev-lab)" -ForegroundColor Gray
    Write-Host ""
    
    $confirm = Read-Host "Wpisz 'TAK' aby potwierdzić zresetowanie bazy DEV LAB"
    if ($confirm -ne "TAK") {
        Write-Host "Operacja anulowana przez użytkownika." -ForegroundColor Cyan
        exit 0
    }

    Write-Host "Wykonywanie kontrolowanego resetu bazy..." -ForegroundColor Magenta
    npx --no-install supabase db reset --workdir dev-lab-workspace --yes
    Write-Host "Reset zakończony pomyślnie. Dane syntetyczne QA zostały odtworzone." -ForegroundColor Green
}

switch ($Action) {
    "start" { Start-DevLab }
    "stop"  { Stop-DevLab }
    "reset" { Reset-DevLab }
}
