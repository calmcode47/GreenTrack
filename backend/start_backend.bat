@echo off
setlocal ENABLEDELAYEDEXPANSION

REM -----------------------------------------------------------------------------
REM start_backend.bat
REM Usage:
REM   start_backend.bat [dev|prod] [port] [app_module] [env_file]
REM Defaults:
REM   mode=dev, port=8000, host=0.0.0.0, app_module=main:app, env_file=.env
REM Notes:
REM   - Prefers 'uv run --env-file' for fast, reproducible runs with dotenv loading.
REM   - Falls back to 'uvicorn --env-file' (requires uvicorn[standard]) or 'py -m uvicorn'.
REM -----------------------------------------------------------------------------

set "MODE=%~1"
if "%MODE%"=="" set "MODE=dev"

set "PORT=%~2"
if "%PORT%"=="" set "PORT=8000"

set "APP_MODULE=%~3"
if "%APP_MODULE%"=="" set "APP_MODULE=main:app"

set "ENV_FILE=%~4"
if "%ENV_FILE%"=="" set "ENV_FILE=.env"

set "HOST=0.0.0.0"

REM Prepare flags for .env if present/explicit
set "ENV_FLAGS="
if exist "%ENV_FILE%" (
  set "ENV_FLAGS=--env-file %ENV_FILE%"
) else (
  echo Notice: ENV file "%ENV_FILE%" not found; continuing without dotenv.
)

REM In prod, size concurrency. Uvicorn honors WEB_CONCURRENCY if set.
if /I "%MODE%"=="prod" (
  if "%WEB_CONCURRENCY%"=="" (
    set "WEB_CONCURRENCY=%NUMBER_OF_PROCESSORS%"
    REM On very high CPU-count systems, NUMBER_OF_PROCESSORS may reflect a processor group.
    REM Consider setting WEB_CONCURRENCY explicitly on Windows Server with >64 logical CPUs.
  )
)

REM Prefer uv if available
where uv >NUL 2>&1
if %ERRORLEVEL%==0 (
  echo Starting with uv (mode=%MODE%, port=%PORT%)...
  if /I "%MODE%"=="dev" (
    uv run %ENV_FLAGS% -- uvicorn %APP_MODULE% --host %HOST% --port %PORT% --reload
  ) else (
    uv run %ENV_FLAGS% -- uvicorn %APP_MODULE% --host %HOST% --port %PORT%
  )
  goto :EOF
)

REM Fall back to uvicorn executable
where uvicorn >NUL 2>&1
if %ERRORLEVEL%==0 (
  echo Starting with uvicorn (mode=%MODE%, port=%PORT%)...
  if /I "%MODE%"=="dev" (
    uvicorn %APP_MODULE% --host %HOST% --port %PORT% --reload %ENV_FLAGS%
  ) else (
    uvicorn %APP_MODULE% --host %HOST% --port %PORT% %ENV_FLAGS%
  )
  goto :EOF
)

REM Last resort: py -m uvicorn (works when Scripts not on PATH)
where py >NUL 2>&1
if %ERRORLEVEL%==0 (
  echo Starting with Python module runner (mode=%MODE%, port=%PORT%)...
  if /I "%MODE%"=="dev" (
    py -m uvicorn %APP_MODULE% --host %HOST% --port %PORT% --reload %ENV_FLAGS%
  ) else (
    py -m uvicorn %APP_MODULE% --host %HOST% --port %PORT% %ENV_FLAGS%
  )
  goto :EOF
)

echo.
echo ERROR: Neither 'uv', 'uvicorn', nor 'py' was found on PATH.
echo Install uv (https://docs.astral.sh/uv/) or uvicorn[standard] (pip/uv) and try again.
echo.
exit /b 1
