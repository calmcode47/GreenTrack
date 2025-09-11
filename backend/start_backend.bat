@echo off
setlocal enabledelayedexpansion

REM ==========================================
REM GreenBudget Backend - Windows launcher
REM - Creates venv if missing and installs deps
REM - Initializes DB schema
REM - Runs Uvicorn (reload in dev, workers in prod)
REM ==========================================

REM -------- Config (override via environment) --------
if "%HOST%"=="" set HOST=0.0.0.0
if "%PORT%"=="" set PORT=8000
if "%WORKERS%"=="" set WORKERS=4
if "%ENV%"=="" set ENV=dev

REM Secrets and integration endpoints (set securely in real deployments)
if "%SECRET_KEY%"=="" set SECRET_KEY=change-me-dev-secret
REM Example: set AI_INGEST_URL=http://localhost:9000/ingest
REM Example: set DB_FILE=%CD%\data.db

echo.
echo ==========================================
echo  GreenBudget Backend Startup
echo  HOST=%HOST% PORT=%PORT% ENV=%ENV% WORKERS=%WORKERS%
echo ==========================================
echo.

REM -------- Pick Python launcher --------
where py >nul 2>nul
if %errorlevel%==0 (
  set "PY=py -3"
) else (
  set "PY=python"
)

REM -------- Create venv if needed --------
if not exist ".venv" (
  echo [setup] Creating virtual environment .venv ...
  %PY% -m venv .venv || goto :error
)

REM -------- Activate venv --------
call .venv\Scripts\activate || goto :error

REM -------- Install dependencies --------
echo [setup] Upgrading pip ...
python -m pip install --upgrade pip || goto :error

if exist requirements.txt (
  echo [deps] Installing from requirements.txt ...
  pip install -r requirements.txt || goto :error
) else (
  echo [deps] requirements.txt not found; installing minimal stack ...
  pip install "fastapi[standard]" "uvicorn[standard]" || goto :error
)

REM -------- Initialize database schema --------
echo [db] Initializing database (migrations if needed) ...
python -c "from db import init_db; init_db(); print('DB ready')" || goto :error

REM -------- Export runtime env --------
set SECRET_KEY=%SECRET_KEY%
REM Optional:
REM set AI_INGEST_URL=%AI_INGEST_URL%
REM set DB_FILE=%DB_FILE%

REM -------- Run server --------
if /I "%ENV%"=="dev" (
  echo [run] DEV mode: reload enabled at http://%HOST%:%PORT% ...
  uvicorn main:app --host %HOST% --port %PORT% --reload || goto :error
) else (
  echo [run] PROD mode: starting %WORKERS% workers at http://%HOST%:%PORT% ...
  uvicorn main:app --host %HOST% --port %PORT% --workers %WORKERS% || goto :error
)

goto :eof

:error
echo.
echo [ERROR] Startup failed with exit code %errorlevel%.
exit /b %errorlevel%
