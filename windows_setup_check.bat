@echo off
REM Windows Setup Check for GreenTrack v2.0
REM This script checks if all requirements are met for running GreenTrack

echo.
echo ================================================
echo   GreenTrack v2.0 - Windows Setup Diagnostic
echo ================================================
echo.

REM Check Node.js
echo [1/6] Checking Node.js...
where node >nul 2>&1
if %errorlevel%==0 (
    for /f "tokens=*" %%i in ('node --version') do set NODE_VERSION=%%i
    echo ✓ Node.js found: !NODE_VERSION!
    
    REM Check if version is 18+
    for /f "tokens=1 delims=v." %%a in ("!NODE_VERSION!") do (
        if %%a GEQ 18 (
            echo ✓ Node.js version is compatible
        ) else (
            echo ✗ Node.js version is too old. Please install v18+
            set ISSUES=1
        )
    )
) else (
    echo ✗ Node.js not found! Please install from https://nodejs.org/
    set ISSUES=1
)

REM Check npm
echo.
echo [2/6] Checking npm...
where npm >nul 2>&1
if %errorlevel%==0 (
    for /f "tokens=*" %%i in ('npm --version') do echo ✓ npm found: %%i
) else (
    echo ✗ npm not found! Should come with Node.js
    set ISSUES=1
)

REM Check Python
echo.
echo [3/6] Checking Python...
where python >nul 2>&1
if %errorlevel%==0 (
    for /f "tokens=*" %%i in ('python --version') do set PYTHON_VERSION=%%i
    echo ✓ Python found: !PYTHON_VERSION!
) else (
    where py >nul 2>&1
    if %errorlevel%==0 (
        for /f "tokens=*" %%i in ('py --version') do set PYTHON_VERSION=%%i
        echo ✓ Python found via launcher: !PYTHON_VERSION!
    ) else (
        echo ✗ Python not found! Please install from https://python.org/
        set ISSUES=1
    )
)

REM Check pip
echo.
echo [4/6] Checking pip...
pip --version >nul 2>&1
if %errorlevel%==0 (
    for /f "tokens=*" %%i in ('pip --version') do echo ✓ pip found: %%i
) else (
    py -m pip --version >nul 2>&1
    if %errorlevel%==0 (
        for /f "tokens=*" %%i in ('py -m pip --version') do echo ✓ pip found via launcher: %%i
    ) else (
        echo ✗ pip not found! Should come with Python
        set ISSUES=1
    )
)

REM Check Git
echo.
echo [5/6] Checking Git...
where git >nul 2>&1
if %errorlevel%==0 (
    for /f "tokens=*" %%i in ('git --version') do echo ✓ Git found: %%i
) else (
    echo ✗ Git not found! Please install from https://git-scm.com/
    set ISSUES=1
)

REM Check directory structure
echo.
echo [6/6] Checking project structure...
if exist "frontend" (
    echo ✓ Frontend directory found
) else (
    echo ✗ Frontend directory missing!
    set ISSUES=1
)

if exist "backend" (
    echo ✓ Backend directory found
) else (
    echo ✗ Backend directory missing!
    set ISSUES=1
)

if exist "frontend\package.json" (
    echo ✓ Frontend package.json found
) else (
    echo ✗ Frontend package.json missing!
    set ISSUES=1
)

if exist "backend\requirements.txt" (
    echo ✓ Backend requirements.txt found
) else (
    echo ✗ Backend requirements.txt missing!
    set ISSUES=1
)

echo.
echo ================================================
if "%ISSUES%"=="1" (
    echo   ❌ ISSUES FOUND - Please fix the above errors
    echo ================================================
    echo.
    echo 🔧 Quick Fix Commands:
    echo.
    echo Install Node.js: https://nodejs.org/ ^(choose LTS version^)
    echo Install Python:  https://python.org/ ^(check "Add to PATH"^)
    echo Install Git:     https://git-scm.com/
    echo.
    echo After installing, restart your command prompt and run this script again.
) else (
    echo   ✅ ALL CHECKS PASSED - Ready to run GreenTrack!
    echo ================================================
    echo.
    echo 🚀 Next steps:
    echo 1. cd frontend ^&^& npm install
    echo 2. cd ../backend ^&^& pip install -r requirements.txt
    echo 3. Run: start_all.bat
)

echo.
echo For more help, see: https://github.com/Mayank9877973895/GreenTrack-Hackathon
echo.
pause