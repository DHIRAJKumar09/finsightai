$ErrorActionPreference = "Stop"

Push-Location (Split-Path -Parent $PSScriptRoot)

try {
    docker compose -f docker-compose.yml -f docker-compose.app.yml logs --tail 100 web core-service ai-service

    if ($LASTEXITCODE -ne 0) {
        throw "Failed to retrieve application logs."
    }
}
finally {
    Pop-Location
}
