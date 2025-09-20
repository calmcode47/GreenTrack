@echo off
title GreenTrack Frontend Server
echo.
echo ========================================
echo   🚀 GreenTrack Frontend (Next.js)
echo ========================================
echo.
cd /d "d:\GreenTrack-Hackathon-1\frontend"
echo Current directory: %CD%
echo.

echo 📦 Checking Node.js dependencies...
if not exist "node_modules" (
    echo Installing npm dependencies...
    npm install
) else (
    echo ✅ Dependencies already installed
)

echo.
echo 🌐 Starting Next.js development server...
echo 📋 Server will auto-reload on code changes
echo 🔗 Trying port 3000, fallback to 3001 if occupied
echo.
echo Press Ctrl+C to stop the server
echo ========================================
echo.

REM Try port 3000 first, fallback to 3001
npm run dev -- --port 3000 || npm run dev -- --port 3001

pause
