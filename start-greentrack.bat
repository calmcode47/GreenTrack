@echo off
echo 🌱 Starting GreenTrack for Windows...
echo.

REM Check if Node.js is available
node --version >nul 2>&1
if errorlevel 1 (
    echo ❌ Node.js not found. Please install Node.js from https://nodejs.org/
    pause
    exit /b 1
)

REM Check if Python is available
python --version >nul 2>&1
if errorlevel 1 (
    echo ❌ Python not found. Please install Python from https://python.org/
    pause
    exit /b 1
)

echo ✅ System requirements satisfied
echo.

REM Start backend
echo 🚀 Starting backend server...
start "GreenTrack Backend" cmd /c "cd backend && python -m uvicorn main:app --reload --host 0.0.0.0 --port 8000"

REM Wait a moment for backend to start
timeout /t 3 /nobreak >nul

REM Start frontend
echo 🎨 Starting frontend server...
start "GreenTrack Frontend" cmd /c "cd frontend && npm run dev"

echo.
echo 🌍 GreenTrack is starting...
echo.
echo 📱 Access your app at:
echo   - Frontend: http://localhost:3000
echo   - Backend API: http://localhost:8000
echo   - API Documentation: http://localhost:8000/docs
echo.
echo Press any key to open the app in your default browser...
pause >nul
start http://localhost:3000
