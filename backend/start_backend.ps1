<# start_backend.ps1 — GreenBudget Backend launcher (Windows PowerShell 5+ / PowerShell 7+) #>

param(
  [string]$BindHost = "0.0.0.0",
  [int]$Port = 8000,
  [int]$Workers = 4,
  [ValidateSet("dev","prod")]
  [string]$Env = "dev"
)

$ErrorActionPreference = "Stop"

# Allow environment variables to override defaults (session-scoped)
if ($env:HOST)    { $BindHost = $env:HOST }
if ($env:PORT)    { $Port     = [int]$env:PORT }
if ($env:WORKERS) { $Workers  = [int]$env:WORKERS }
if ($env:ENV)     { $Env      = $env:ENV }

Write-Host ""
Write-Host "==========================================="
Write-Host " GreenBudget Backend Startup (PowerShell)"
Write-Host " HOST=$BindHost PORT=$Port ENV=$Env WORKERS=$Workers"
Write-Host "==========================================="
Write-Host ""

# Pick Python launcher
$Python = $null
if (Get-Command py -ErrorAction SilentlyContinue) { $Python = "py -3" }
elseif (Get-Command python -ErrorAction SilentlyContinue) { $Python = "python" }
else { throw "No Python launcher found (py or python)." }

# Create venv if missing
$venvPath = ".\.venv"
$activateScript = ".\.venv\Scripts\Activate.ps1"

if (-not (Test-Path $venvPath)) {
  Write-Host "[setup] Creating virtual environment .venv ..."
  & $Python -m venv .venv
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

# Export runtime env (session-scoped)
if (-not $env:SECRET_KEY) { $env:SECRET_KEY = "change-me-dev-secret" }
# Optional:
# $env:AI_INGEST_URL = "http://localhost:9000/ingest"
# $env:DB_FILE = "$PWD\data.db"

# Run server (use uvicorn if entrypoint available, else python -m uvicorn)
$runDev = { param($hostArg, $portArg)
  if (Get-Command uvicorn -ErrorAction SilentlyContinue) {
    uvicorn main:app --host $hostArg --port $portArg --reload
  } else {
    python -m uvicorn main:app --host $hostArg --port $portArg --reload
  }
}

$runProd = { param($hostArg, $portArg, $workersArg)
  if (Get-Command uvicorn -ErrorAction SilentlyContinue) {
    uvicorn main:app --host $hostArg --port $portArg --workers $workersArg
  } else {
    python -m uvicorn main:app --host $hostArg --port $portArg --workers $workersArg
  }
}

if ($Env -eq "dev") {
  Write-Host "[run] DEV mode: reload enabled at http://${BindHost}:$Port ..."
  & $runDev $BindHost $Port
}
else {
  Write-Host "[run] PROD mode: starting $Workers workers at http://${BindHost}:$Port ..."
  & $runProd $BindHost $Port $Workers
}
