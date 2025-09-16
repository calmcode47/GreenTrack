@echo off
REM start_frontend.bat - Windows Batch Script for GreenTrack Advanced UI
REM Usage: start_frontend.bat [dev|build|start|lint]
REM Compatible with Windows 10/11, Command Prompt, and PowerShell

setlocal enabledelayedexpansion

echo.
echo ========================================
echo  🌱 GreenTrack Advanced UI - Windows
echo ========================================
echo.

set COMMAND=%1
if "%COMMAND%"=="" set COMMAND=dev

REM Check if Node.js is installed
where node >nul 2>nul
if %errorlevel% neq 0 (
    echo ❌ Error: Node.js is not installed or not in PATH
    echo Please install Node.js from https://nodejs.org/
    pause
    exit /b 1
)

REM Check if npm is installed
where npm >nul 2>nul
if %errorlevel% neq 0 (
    echo ❌ Error: npm is not installed or not in PATH
    echo Please reinstall Node.js with npm included
    pause
    exit /b 1
)

REM Display versions
echo 📦 Node.js version:
node --version
echo 📦 npm version:
npm --version
echo.

REM Validate command
if "%COMMAND%"=="dev" goto :run
if "%COMMAND%"=="build" goto :run
if "%COMMAND%"=="start" goto :run
if "%COMMAND%"=="lint" goto :run
if "%COMMAND%"=="clean" goto :clean

echo ❌ Error: Unknown command '%COMMAND%'
echo.
echo 📋 Available commands:
echo   dev    - Start development server with hot reload
echo   build  - Build production optimized bundle
echo   start  - Start production server
echo   lint   - Run ESLint code analysis
echo   clean  - Clean build artifacts
echo.
echo Usage: start_frontend.bat [command]
pause
exit /b 1

:clean
echo 🧹 Cleaning build artifacts...
if exist .next rmdir /s /q .next
if exist out rmdir /s /q out
if exist build rmdir /s /q build
echo ✅ Clean completed!
pause
exit /b 0

:run
echo 🚀 Starting GreenTrack Advanced UI...
echo 📋 Command: npm run %COMMAND%

if "%COMMAND%"=="dev" (
    echo.
    echo 🌐 Development server will be available at:
    echo   • Local:   http://localhost:3000
    echo   • Network: http://0.0.0.0:3000
    echo.
    echo 💡 Press Ctrl+C to stop the server
    echo.
)

npm run %COMMAND%

if errorlevel 1 (
    echo.
    echo ❌ Error: npm run %COMMAND% failed
    echo.
    echo 🔧 Troubleshooting:
    echo   1. Run 'npm install' to install dependencies
    echo   2. Check if all required dependencies are installed
    echo   3. Verify Node.js version ^>= 18.17.0
    echo.
    pause
    exit /b 1
)

echo.
echo ✅ Command completed successfully!
if "%COMMAND%" neq "dev" pause
exit /b 0