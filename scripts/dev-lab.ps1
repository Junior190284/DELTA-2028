# DELTA DEV LAB - HELPER SCRIPTS

function Start-DeltaDevLab {
    [CmdletBinding()]
    param()
    Write-Host "[DELTA DEV LAB] Uruchamianie lokalnego stosu Supabase..." -ForegroundColor Cyan
    npx --no-install supabase start --workdir dev-lab-workspace
    Write-Host "[DELTA DEV LAB] Supabase Studio: http://127.0.0.1:54323" -ForegroundColor Green
    Write-Host "[DELTA DEV LAB] API Gateway:     http://127.0.0.1:54321" -ForegroundColor Green
    Write-Host "[DELTA DEV LAB] Local SMTP:      http://127.0.0.1:54324" -ForegroundColor Green
}

function Stop-DeltaDevLab {
    [CmdletBinding()]
    param()
    Write-Host "[DELTA DEV LAB] Zatrzymywanie lokalnego stosu Supabase..." -ForegroundColor Yellow
    npx --no-install supabase stop --workdir dev-lab-workspace
    Write-Host "[DELTA DEV LAB] Usługi zostały zatrzymane." -ForegroundColor Gray
}

function Reset-DeltaDevLab {
    [CmdletBinding()]
    param()
    Write-Host "[DELTA DEV LAB] Resetowanie bazy i ponowny seed danych QA..." -ForegroundColor Magenta
    npx --no-install supabase db reset --workdir dev-lab-workspace --yes
    Write-Host "[DELTA DEV LAB] Baza została zresetowana i zainicjowana." -ForegroundColor Green
}

function Run-DeltaDevLabApp {
    [CmdletBinding()]
    param([int]$Port = 3005)
    Write-Host "[DELTA DEV LAB] Uruchamianie aplikacji Next.js w trybie DEV LAB na porcie $Port..." -ForegroundColor Cyan
    $env:NEXT_PUBLIC_SUPABASE_URL = "http://127.0.0.1:54321"
    $env:NEXT_PUBLIC_SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6ImFub24iLCJleHAiOjE5ODM4MTI5OTZ9.CRXP1A7WOeoJeXxjNni43kdQwgnWNReilDMblYTn_I0"
    $env:DELTA_ENVIRONMENT = "dev_lab"
    npm run dev -- -p $Port
}
