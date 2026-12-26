$ErrorActionPreference = "Stop"

Push-Location (Split-Path -Parent $PSScriptRoot)

$previous = @{
    WEB_BASE_URL = $env:WEB_BASE_URL
    CORE_API_URL = $env:CORE_API_URL
    AI_API_URL = $env:AI_API_URL
}

try {
    $env:WEB_BASE_URL = "http://127.0.0.1:8081"
    $env:CORE_API_URL = "http://127.0.0.1:8082"
    $env:AI_API_URL = "http://127.0.0.1:8001"

    Write-Host "Running containerized smoke tests..." -ForegroundColor Cyan

    pnpm.cmd --filter @finsight/e2e run test:smoke

    if ($LASTEXITCODE -ne 0) {
        throw "Playwright smoke tests failed."
    }

    Write-Host "All smoke tests passed." -ForegroundColor Green
}
finally {
    foreach ($name in $previous.Keys) {
        if ($null -eq $previous[$name]) {
            Remove-Item "Env:$name" -ErrorAction SilentlyContinue
        }
        else {
            Set-Item "Env:$name" $previous[$name]
        }
    }

    Pop-Location
}
