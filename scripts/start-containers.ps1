$ErrorActionPreference = "Stop"

Push-Location (Split-Path -Parent $PSScriptRoot)

try {
    docker info --format '{{.ServerVersion}}'

    if ($LASTEXITCODE -ne 0) {
        throw "Start Docker Desktop and try again."
    }

    docker compose -f docker-compose.yml -f docker-compose.app.yml up -d --build --wait --wait-timeout 180

    if ($LASTEXITCODE -ne 0) {
        throw "Container startup failed."
    }

    Write-Host "FinSight AI containers started successfully." -ForegroundColor Green

    Write-Host "Frontend: http://localhost:8081"
    Write-Host "Core API: http://localhost:8082"
    Write-Host "AI API: http://localhost:8001"
    Write-Host "pgAdmin: http://localhost:5050"
}
finally {
    Pop-Location
}
