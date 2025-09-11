<# 
  GreenBudget Backend - PowerShell Start Script
  - Activates venv if present (Activate.ps1)
  - Lets you override HOST/PORT via params or env
  - Runs Uvicorn with --reload for development
  - Prefers "python -m uvicorn", falls back to "py -m uvicorn" or "uvicorn"
  - Sets UTF-8 output encoding for clean logs (non-breaking)
#>

[CmdletBinding()]
param(
  [string] $HostAddress = $(if ($env:HOST) { $env:HOST } else { "127.0.0.1" }),
  [int]    $Port = $(if ($env:PORT) { [int]$env:PORT } else { 8000 }),
  [switch] $NoReload
)

# Move to the script directory
Set-Location -LiteralPath $PSScriptRoot

# Ensure UTF-8 output (helps with emoji / non-ASCII logs)
try {
  [Console]::OutputEncoding = [System.Text.UTF8Encoding]::UTF8
} catch { }

Write-Host "[GreenBudget] Host: $HostAddress  Port: $Port" -ForegroundColor Green

# Try to activate venv for PowerShell if present
$activate = Join-Path $PSScriptRoot "venv\Scripts\Activate.ps1"
if (Test-Path -LiteralPath $activate) {
  try {
    . $activate
    Write-Host "[GreenBudget] venv activated." -ForegroundColor Green
  } catch {
    Write-Warning "Could not activate venv (ExecutionPolicy?). If needed, run: Set-ExecutionPolicy -Scope CurrentUser RemoteSigned"
  }
} else {
  Write-Host "[GreenBudget] No venv found at venv\Scripts\Activate.ps1 (continuing without activation)."
}

# Build uvicorn command
$uvicornArgs = @("main:app", "--host", $HostAddress, "--port", $Port)
if (-not $NoReload) {
  $uvicornArgs += "--reload"
}

function Run-Uvicorn {
  param([string]$Launcher, [string[]]$Args)

  if ($Launcher -eq "python" -or $Launcher -eq "py") {
    $cmd = @("-m", "uvicorn") + $Args
    & $Launcher @cmd
  } else {
    & $Launcher @Args
  }
  return $LASTEXITCODE
}

# Prefer python, then py, then uvicorn (PATH)
$exit = $null
if (Get-Command python -ErrorAction SilentlyContinue) {
  Write-Host "[GreenBudget] Starting: python -m uvicorn $($uvicornArgs -join ' ')"
  $exit = Run-Uvicorn -Launcher "python" -Args $uvicornArgs
} elseif (Get-Command py -ErrorAction SilentlyContinue) {
  Write-Host "[GreenBudget] Starting: py -m uvicorn $($uvicornArgs -join ' ')"
  $exit = Run-Uvicorn -Launcher "py" -Args $uvicornArgs
} elseif (Get-Command uvicorn -ErrorAction SilentlyContinue) {
  Write-Host "[GreenBudget] Starting: uvicorn $($uvicornArgs -join ' ')"
  $exit = Run-Uvicorn -Launcher "uvicorn" -Args $uvicornArgs
} else {
  Write-Error "[GreenBudget] Could not find python, py, or uvicorn on PATH. Create venv and install requirements first."
  Write-Host  "Try: python -m venv venv; .\venv\Scripts\Activate.ps1; pip install -r requirements.txt" -ForegroundColor Yellow
  exit 1
}

exit $exit
