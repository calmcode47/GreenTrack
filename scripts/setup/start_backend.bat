@echo off
title GreenTrack Backend Server
echo.
echo ========================================
echo   🚀 GreenTrack Backend Server
echo ========================================
echo.
cd /d "d:\GreenTrack-Hackathon-1\backend"
echo Current directory: %CD%
echo.

REM Check if virtual environment exists
if exist ".venv\Scripts\activate.bat" (
    echo 🐍 Activating Python virtual environment...
    call .venv\Scripts\activate.bat
    echo ✅ Virtual environment activated
) else (
    echo ⚠️  No virtual environment found, using system Python
)

echo.
echo 📦 Installing/updating dependencies...
pip install -r requirements.txt

echo.
echo 🌐 Starting FastAPI server on http://localhost:8000
echo 📋 Server will auto-reload on code changes
echo 🔗 API Documentation: http://localhost:8000/docs
echo.
echo Press Ctrl+C to stop the server
echo ========================================
echo.

python -m uvicorn main:app --host 0.0.0.0 --port 8000 --reload

pause
