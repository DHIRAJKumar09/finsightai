$ErrorActionPreference = "Stop"

Push-Location (Split-Path -Parent $PSScriptRoot)

try {
    docker compose -f docker-compose.yml -f docker-compose.app.yml stop

    if ($LASTEXITCODE -ne 0) {
        throw "Failed to stop containers."
    }

    Write-Host "FinSight AI containers stopped successfully." -ForegroundColor Green
}
finally {
    Pop-Location
}
