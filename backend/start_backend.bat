@echo off
setlocal enabledelayedexpansion

REM ============================================
REM GreenBudget Backend - Windows Start Script
REM - Activates venv if found
REM - Allows HOST/PORT override (defaults: 127.0.0.1:8000)
REM - Uses Uvicorn autoreload for development
REM ============================================

REM Move to script directory
cd /d "%~dp0"

REM Defaults (override by setting env before running, e.g., set PORT=9000)
if "%HOST%"=="" set "HOST=127.0.0.1"
if "%PORT%"=="" set "PORT=8000"

echo.
echo [GreenBudget] Host: %HOST%  Port: %PORT%
echo.

REM Try to activate virtual environment if it exists (CMD)
if exist "venv\Scripts\activate.bat" (
    echo [GreenBudget] Activating venv (CMD)...
    call "venv\Scripts\activate.bat"
) else (
    REM PowerShell users should use activate.ps1; fallback to interpreter selection below
    echo [GreenBudget] No CMD venv activation found (venv\Scripts\activate.bat). Continuing...
)

REM Decide Python launcher and run Uvicorn
set UVICORN_CMD=uvicorn main:app --reload --host %HOST% --port %PORT%

REM If python from venv is active, python -m should work; otherwise use py launcher on Windows
where python >nul 2>nul
if %errorlevel%==0 (
    echo [GreenBudget] Starting with: python -m %UVICORN_CMD%
    python -m %UVICORN_CMD%
    goto :end
)

where py >nul 2>nul
if %errorlevel%==0 (
    echo [GreenBudget] Starting with: py -m %UVICORN_CMD%
    py -m %UVICORN_CMD%
    goto :end
)

where "C:\Windows\py.exe" >nul 2>nul
if %errorlevel%==0 (
    echo [GreenBudget] Starting with: C:\Windows\py.exe -m %UVICORN_CMD%
    "C:\Windows\py.exe" -m %UVICORN_CMD%
    goto :end
)

REM Final fallback: try uvicorn directly if on PATH
where uvicorn >nul 2>nul
if %errorlevel%==0 (
    echo [GreenBudget] Starting with: uvicorn main:app --reload --host %HOST% --port %PORT%
    uvicorn main:app --reload --host %HOST% --port %PORT%
    goto :end
)

echo [GreenBudget] ERROR: Could not find Python or Uvicorn on PATH. Ensure venv is created and dependencies are installed.
echo Try:
echo    python -m venv venv  ^&^&  call venv\Scripts\activate.bat  ^&^&  pip install -r requirements.txt
echo.

:end
echo.
pause
endlocal
