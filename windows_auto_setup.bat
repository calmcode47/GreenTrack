@echo off
setlocal enabledelayedexpansion

REM GreenTrack v2.0 - Automated Windows Setup
REM This script automatically installs dependencies and sets up the project

echo.
echo ================================================
echo   GreenTrack v2.0 - Automated Windows Setup
echo ================================================
echo.

echo 🚀 This script will automatically:
echo   • Install frontend dependencies (npm install)
echo   • Create Python virtual environment
echo   • Install backend dependencies (pip install)
echo   • Verify all installations
echo   • Provide instructions to run the project
echo.

set /p continue="Continue with automatic setup? (y/N): "
if /i not "%continue%"=="y" (
    echo Setup cancelled.
    pause
    exit /b 0
)

echo.
echo ================================================
echo   Step 1: Frontend Setup
echo ================================================

echo 📦 Installing frontend dependencies...
cd frontend

if not exist "package.json" (
    echo ❌ Error: package.json not found in frontend directory!
    echo Make sure you're running this from the project root.
    pause
    exit /b 1
)

echo Running: npm install
npm install
if %errorlevel% neq 0 (
    echo.
    echo ❌ Frontend dependency installation failed!
    echo Try running manually: cd frontend && npm install
    pause
    exit /b 1
)

echo ✅ Frontend dependencies installed successfully!
cd ..

echo.
echo ================================================
echo   Step 2: Backend Setup
echo ================================================

echo 🐍 Setting up Python backend...
cd backend

if not exist "requirements.txt" (
    echo ❌ Error: requirements.txt not found in backend directory!
    echo Make sure you're running this from the project root.
    pause
    exit /b 1
)

echo Creating Python virtual environment...
python -m venv venv
if %errorlevel% neq 0 (
    echo Trying with py launcher...
    py -m venv venv
    if %errorlevel% neq 0 (
        echo ❌ Failed to create virtual environment!
        echo Make sure Python is installed and accessible.
        pause
        exit /b 1
    )
)

echo Activating virtual environment...
call venv\Scripts\activate.bat

echo Installing Python dependencies...
pip install -r requirements.txt
if %errorlevel% neq 0 (
    echo ❌ Backend dependency installation failed!
    echo Try running manually: cd backend && pip install -r requirements.txt
    pause
    exit /b 1
)

echo ✅ Backend dependencies installed successfully!
cd ..

echo.
echo ================================================
echo   Step 3: Verification
echo ================================================

echo 🔍 Verifying installation...

REM Check frontend node_modules
if exist "frontend\node_modules" (
    echo ✅ Frontend node_modules found
) else (
    echo ❌ Frontend node_modules missing
    set VERIFICATION_FAILED=1
)

REM Check backend venv
if exist "backend\venv" (
    echo ✅ Backend virtual environment found
) else (
    echo ❌ Backend virtual environment missing
    set VERIFICATION_FAILED=1
)

echo.
if "%VERIFICATION_FAILED%"=="1" (
    echo ❌ Some installations failed. Please check the errors above.
    pause
    exit /b 1
) else (
    echo ✅ All installations completed successfully!
)

echo.
echo ================================================
echo   🎉 Setup Complete!
echo ================================================
echo.
echo 🚀 Ready to run GreenTrack v2.0!
echo.
echo 📋 To start the application:
echo.
echo   Method 1 (Recommended):
echo   • Double-click: start_all.bat
echo.
echo   Method 2 (Manual):
echo   • Open terminal 1: cd frontend ^&^& npm run dev
echo   • Open terminal 2: cd backend ^&^& venv\Scripts\activate ^&^& python main.py
echo.
echo 🌐 Access points:
echo   • Frontend: http://localhost:3000
echo   • Backend:  http://localhost:8000
echo   • API Docs: http://localhost:8000/docs
echo.
echo 🎨 Features to explore:
echo   • Interactive particle background
echo   • 60+ custom animations
echo   • AI-powered carbon recommendations
echo   • Gamified achievements system
echo   • Beautiful animated cards
echo.

set /p run_now="Start GreenTrack now? (y/N): "
if /i "%run_now%"=="y" (
    echo.
    echo 🚀 Launching GreenTrack v2.0...
    start_all.bat
) else (
    echo.
    echo 👍 You can start GreenTrack anytime by running: start_all.bat
    pause
)