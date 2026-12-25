
$ErrorActionPreference = "Stop"

$root = Split-Path $PSScriptRoot -Parent

Set-Location $root

Write-Host "===================================" -ForegroundColor Cyan
Write-Host " FinSight AI - Developer Setup"
Write-Host "===================================" -ForegroundColor Cyan

# Step 1: Verify prerequisites
$tools = @(
    "git",
    "node",
    "npm.cmd",
    "pnpm.cmd",
    "java",
    "javac",
    "python",
    "docker"
)

foreach ($tool in $tools) {
    if (-not (Get-Command $tool -ErrorAction SilentlyContinue)) {
        throw "Required tool missing: $tool"
    }

    Write-Host "[OK] $tool" -ForegroundColor Green
}

# Step 2: Protect local environment credentials
git check-ignore .env

if ($LASTEXITCODE -ne 0) {
    throw ".env is not ignored by Git. Check .gitignore."
}

if (git ls-files -- .env) {
    throw ".env is tracked by Git. Review repository security."
}

# Step 3: Initialize environment variables
if (-not (Test-Path .env)) {

    $dbPassword = [guid]::NewGuid().ToString("N")
    $adminPassword = [guid]::NewGuid().ToString("N")

@"
POSTGRES_DB=finsight_db
POSTGRES_USER=finsight_user
POSTGRES_PASSWORD=$dbPassword

PGADMIN_DEFAULT_EMAIL=admin@finsight.example.com
PGADMIN_DEFAULT_PASSWORD=$adminPassword
"@ | Set-Content -Path .env -Encoding ascii

    Write-Host "Created local .env configuration." -ForegroundColor Green
}
else {
    Write-Host "Existing .env preserved." -ForegroundColor Green
}

# Step 4: Install React dependencies
Write-Host "Installing React dependencies..." -ForegroundColor Cyan

Set-Location "$root\apps\web"

if ((Test-Path "$root\pnpm-lock.yaml") -or (Test-Path "pnpm-lock.yaml")) {
    pnpm.cmd install --frozen-lockfile
}
else {
    pnpm.cmd install
}

if ($LASTEXITCODE -ne 0) {
    throw "React dependency installation failed."
}

# Step 5: Prepare Java backend
Write-Host "Preparing Spring Boot..." -ForegroundColor Cyan

Set-Location "$root\apps\core-service"

.\mvnw.cmd -B -DskipTests compile

if ($LASTEXITCODE -ne 0) {
    throw "Spring Boot compilation failed."
}

# Step 6: Prepare Python backend
Write-Host "Preparing Python FastAPI..." -ForegroundColor Cyan

Set-Location "$root\apps\ai-service"

if (-not (Test-Path ".venv\Scripts\python.exe")) {
    python -m venv .venv

    if ($LASTEXITCODE -ne 0) {
        throw "Python virtual environment creation failed."
    }
}

.\.venv\Scripts\python.exe -m pip install -r requirements.txt

if ($LASTEXITCODE -ne 0) {
    throw "Python dependency installation failed."
}

# Step 7: Validate Docker Compose
Set-Location $root

docker compose config --quiet

if ($LASTEXITCODE -ne 0) {
    throw "Docker Compose configuration is invalid."
}

Write-Host ""
Write-Host "===================================" -ForegroundColor Green
Write-Host " FinSight AI Setup Completed"
Write-Host "===================================" -ForegroundColor Green

Write-Host "Next: .\scripts\start-dev.ps1"
