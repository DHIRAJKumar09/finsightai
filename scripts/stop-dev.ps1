
$ErrorActionPreference = "Stop"

$root = Split-Path $PSScriptRoot -Parent

Set-Location $root

Write-Host "===================================" -ForegroundColor Cyan
Write-Host " Stopping FinSight AI Environment"
Write-Host "===================================" -ForegroundColor Cyan

# Check application ports
$ports = @(5173, 8080, 8000)

$activePorts = @(
    foreach ($port in $ports) {
        if (Get-NetTCPConnection `
            -LocalPort $port `
            -State Listen `
            -ErrorAction SilentlyContinue) {
            $port
        }
    }
)

if ($activePorts.Count -gt 0) {
    Write-Host "Active ports: $($activePorts -join ', ')" -ForegroundColor Yellow
    Write-Host "Stop the FinSight application servers using Ctrl+C."
    Write-Host "Then run this script again."
    return
}

# Stop Docker infrastructure
Write-Host "Stopping Docker containers..."

docker compose stop

if ($LASTEXITCODE -ne 0) {
    throw "Failed to stop Docker containers."
}

Write-Host "Infrastructure stopped." -ForegroundColor Green
Write-Host "Database data has been preserved."

docker compose ps -a
