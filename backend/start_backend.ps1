<#
.SYNOPSIS
  Start the GreenBudget backend on Windows PowerShell.

.DESCRIPTION
  - Creates/activates a Python virtualenv if missing
  - Installs dependencies from requirements.txt (or minimal stack fallback)
  - Initializes SQLite schema
  - Runs Uvicorn with reload (dev) or multiple workers (prod)

.PARAMETER Host
  Bind host (default 0.0.0.0)

.PARAMETER Port
  Listen port (default 8000)

.PARAMETER Workers
  Number of Uvicorn workers in prod (default 4)

.PARAMETER Env
  Environment: dev or prod (default dev)
#>

param(
  [string]$Host = $env:HOST -ne $null ? $env:HOST : "0.0.0.0",
  [int]$Port = $env:PORT -ne $null ? [int]$env:PORT : 8000,
  [int]$Workers = $env:WORKERS -ne $null ? [int]$env:WORKERS : 4,
  [ValidateSet("dev","prod")]
  [string]$Env = $env:ENV -ne $null ? $env:ENV : "dev"
)

$ErrorActionPreference = "Stop"

Write-Host ""
Write-Host "==========================================="
Write-Host " GreenBudget Backend Startup (PowerShell)"
Write-Host " HOST=$Host PORT=$Port ENV=$Env WORKERS=$Workers"
Write-Host "==========================================="
Write-Host ""

# Use project-local venv
$venvPath = ".\.venv"
$activateScript = ".\.venv\Scripts\Activate.ps1"

# Create venv if missing
if (-not (Test-Path $venvPath)) {
  Write-Host "[setup] Creating virtual environment .venv ..."
  py -3 -m venv .venv
}

# Activate venv (PowerShell uses Activate.ps1)
if (-not (Test-Path $activateScript)) {
  throw "Activate script not found: $activateScript"
}
. $activateScript

# Upgrade pip and install dependencies
Write-Host "[setup] Upgrading pip ..."
python -m pip install --upgrade pip

if (Test-Path ".\requirements.txt") {
  Write-Host "[deps] Installing from requirements.txt ..."
  pip install -r requirements.txt
}
else {
  Write-Host "[deps] requirements.txt not found; installing minimal stack ..."
  pip install "fastapi[standard]" "uvicorn[standard]"
}

# Initialize database schema (idempotent)
Write-Host "[db] Initializing database (migrations if needed) ..."
python -c "from db import init_db; init_db(); print('DB ready')"

# Export runtime env (session-scoped via $env:)
# Provide sensible defaults; override outside for production secrets
if (-not $env:SECRET_KEY) { $env:SECRET_KEY = "change-me-dev-secret" }
# Optional:
# $env:AI_INGEST_URL = "http://localhost:9000/ingest"
# $env:DB_FILE = "$PWD\data.db"

# Run server
if ($Env -eq "dev") {
  Write-Host "[run] DEV mode: reload enabled at http://$Host:$Port ..."
  uvicorn main:app --host $Host --port $Port --reload
}
else {
  Write-Host "[run] PROD mode: starting $Workers workers at http://$Host:$Port ..."
  uvicorn main:app --host $Host --port $Port --workers $Workers
}