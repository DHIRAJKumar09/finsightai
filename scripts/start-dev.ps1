$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot

function Start-FinSightService {
    param([string]$Directory, [int]$Port, [string]$Command)

    if ([Net.NetworkInformation.IPGlobalProperties]::GetIPGlobalProperties().GetActiveTcpListeners().Port -contains $Port) {
        Write-Warning "Port $Port is occupied. Skipping $Directory."
        return
    }

    $log = Join-Path $logDir $Directory
    $process = Start-Process powershell.exe -WindowStyle Hidden -PassThru -WorkingDirectory "$root\apps\$Directory" -ArgumentList '-NoProfile', '-Command', $Command -RedirectStandardOutput "$log.log" -RedirectStandardError "$log.err.log"
    Write-Host "Started $Directory (PowerShell PID $($process.Id)) on port $Port"
}

Push-Location $root
try {
    docker info --format '{{.ServerVersion}}'
    if ($LASTEXITCODE) { throw 'Start Docker Desktop and try again.' }
    docker compose up -d --wait
    if ($LASTEXITCODE) { throw 'Docker infrastructure failed to start.' }

    $logDir = Join-Path $env:TEMP 'FinSightAi'
    New-Item -ItemType Directory -Force -Path $logDir | Out-Null
    Write-Host "Logs in $logDir"
    Start-FinSightService web 5173 'pnpm.cmd run dev --strictPort'
    Start-FinSightService core-service 8080 '$env:SPRING_CONFIG_IMPORT = ''file:../../.env[.properties]''; & .\mvnw.cmd spring-boot:run'
    Start-FinSightService ai-service 8000 '.\.venv\Scripts\python.exe -m uvicorn app.main:app --reload --port 8000'
    Write-Host 'Once ready, open http://localhost:5173'
}
finally {
    Pop-Location
}
