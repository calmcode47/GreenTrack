# start_backend.ps1
# Usage:
#   ./start_backend.ps1 -Mode dev -Port 8000 -AppModule 'main:app' -EnvFile '.env'
#   ./start_backend.ps1 -Mode prod -Port 8000
# Notes:
#   - Prefers `uv run --env-file` for fast runs with dotenv loading.
#   - Falls back to `uvicorn --env-file` (uvicorn[standard]) or `py/python -m uvicorn`.
#   - Dev: --reload. Prod: no reload, sets WEB_CONCURRENCY if unset from logical CPU count.

[CmdletBinding()]
param(
  [ValidateSet('dev','prod')]
  [string] $Mode = 'dev',
  [int]    $Port = 8000,
  [string] $AppModule = 'main:app',
  [string] $EnvFile = '.env',
  [string] $BindHost = '0.0.0.0'   # renamed from $Host to avoid automatic variable collision
)

$ErrorActionPreference = 'Stop'

# Prepare dotenv flags if file exists
$envFlags = @()
if (Test-Path -LiteralPath $EnvFile) {
  $envFlags = @('--env-file', $EnvFile)
} else {
  Write-Host "Notice: ENV file '$EnvFile' not found; continuing without dotenv." -ForegroundColor Yellow
}

# In prod, set WEB_CONCURRENCY if absent (Uvicorn reads this)
if ($Mode -eq 'prod' -and -not $env:WEB_CONCURRENCY) {
  try {
    $logical = (Get-CimInstance Win32_ComputerSystem).NumberOfLogicalProcessors
    if (-not $logical) { $logical = [int]($env:NUMBER_OF_PROCESSORS) }
    if (-not $logical -or $logical -lt 1) { $logical = 1 }
    $env:WEB_CONCURRENCY = [string]$logical
  } catch {
    $env:WEB_CONCURRENCY = '1'
  }
}

# Build base uvicorn args
$uvicornArgs = @($AppModule, '--host', $BindHost, '--port', "$Port")
if ($Mode -eq 'dev') { $uvicornArgs += '--reload' }
# Append env-file flags to uvicorn when not using uv
$uvicornArgsWithEnv = $uvicornArgs + $envFlags

function Invoke-Cmd($exe, $cmdArgs) {
  Write-Host "Starting: $exe $($cmdArgs -join ' ')" -ForegroundColor Cyan
  & $exe @cmdArgs
  return $LASTEXITCODE
}

# 1) Prefer uv
if (Get-Command uv -ErrorAction SilentlyContinue) {
  # uv: pass --env-file to uv; run uvicorn without --env-file (subprocess inherits env)
  $uvArgs = @('run') + $envFlags + @('--', 'uvicorn') + $uvicornArgs
  $code = Invoke-Cmd 'uv' $uvArgs
  exit $code
}

# 2) Fallback: uvicorn executable (supports --env-file with uvicorn[standard])
if (Get-Command uvicorn -ErrorAction SilentlyContinue) {
  $code = Invoke-Cmd 'uvicorn' $uvicornArgsWithEnv
  exit $code
}

# 3) Last resort: Python module invocations
if (Get-Command py -ErrorAction SilentlyContinue) {
  $pyArgs = @('-m', 'uvicorn') + $uvicornArgsWithEnv
  $code = Invoke-Cmd 'py' $pyArgs
  exit $code
}
if (Get-Command python -ErrorAction SilentlyContinue) {
  $pyArgs = @('-m', 'uvicorn') + $uvicornArgsWithEnv
  $code = Invoke-Cmd 'python' $pyArgs
  exit $code
}

Write-Error "Neither 'uv', 'uvicorn', 'py', nor 'python' was found on PATH. Install uv (docs.astral.sh/uv) or uvicorn[standard] and try again."
exit 1
