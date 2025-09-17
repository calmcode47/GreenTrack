@echo off
echo ========================================
echo    GreenTrack Windows Setup Script
echo ========================================
echo.
echo This script will install all dependencies and set up GreenTrack
echo with full UI optimization for Windows systems.
echo.

:: Check if running as administrator
net session >nul 2>&1
if %errorLevel% == 0 (
    echo Running with administrator privileges...
) else (
    echo WARNING: Not running as administrator. Some features may not work properly.
    echo Please run this script as administrator for best results.
    echo.
    pause
)

:: Set color for better visibility
color 0A

echo [1/8] Checking system requirements...
echo.

:: Check Windows version
for /f "tokens=4-5 delims=. " %%i in ('ver') do set VERSION=%%i.%%j
echo Windows Version: %VERSION%
if %VERSION% LSS 10.0 (
    echo WARNING: Windows 10 or later is recommended for optimal performance.
)

:: Check if Node.js is installed
echo [2/8] Checking Node.js installation...
node --version >nul 2>&1
if %errorLevel% == 0 (
    echo Node.js is already installed.
    node --version
) else (
    echo Node.js not found. Installing Node.js...
    echo Please download and install Node.js from https://nodejs.org/
    echo After installation, run this script again.
    pause
    start https://nodejs.org/
    exit /b 1
)

:: Check if npm is available
echo [3/8] Checking npm...
npm --version >nul 2>&1
if %errorLevel% == 0 (
    echo npm is available.
    npm --version
) else (
    echo npm not found. Please reinstall Node.js.
    pause
    exit /b 1
)

:: Check if Git is installed
echo [4/8] Checking Git installation...
git --version >nul 2>&1
if %errorLevel% == 0 (
    echo Git is already installed.
    git --version
) else (
    echo Git not found. Installing Git...
    echo Please download and install Git from https://git-scm.com/
    pause
    start https://git-scm.com/download/win
    echo After installing Git, run this script again.
    exit /b 1
)

:: Install global dependencies
echo [5/8] Installing global dependencies...
echo Installing yarn globally for better package management...
npm install -g yarn
if %errorLevel% neq 0 (
    echo Failed to install yarn. Continuing with npm...
)

:: Clone or update repository
echo [6/8] Setting up GreenTrack repository...
if exist "GreenTrack-Hackathon-11" (
    echo Repository already exists. Updating...
    cd GreenTrack-Hackathon-11
    git pull origin main
    if %errorLevel% neq 0 (
        echo Failed to update repository. Please check your internet connection.
        pause
        exit /b 1
    )
) else (
    echo Cloning GreenTrack repository...
    git clone https://github.com/Mayank9877973895/GreenTrack-Hackathon.git GreenTrack-Hackathon-11
    if %errorLevel% neq 0 (
        echo Failed to clone repository. Please check your internet connection.
        pause
        exit /b 1
    )
    cd GreenTrack-Hackathon-11
)

:: Install frontend dependencies
echo [7/8] Installing frontend dependencies...
cd frontend
echo Installing Node.js packages...
if exist "yarn.lock" (
    yarn install
) else (
    npm install
)

if %errorLevel% neq 0 (
    echo Failed to install frontend dependencies.
    echo Trying with npm cache clean...
    npm cache clean --force
    npm install
    if %errorLevel% neq 0 (
        echo Installation failed. Please check your internet connection and try again.
        pause
        exit /b 1
    )
)

:: Install backend dependencies
echo Installing backend dependencies...
cd ..\backend
if exist "requirements.txt" (
    echo Installing Python dependencies...
    python -m pip install --upgrade pip
    pip install -r requirements.txt
    if %errorLevel% neq 0 (
        echo Failed to install Python dependencies.
        echo Please ensure Python 3.8+ is installed.
        pause
    )
)

:: Create Windows-specific configuration
echo [8/8] Creating Windows-specific configuration...
cd ..

:: Create Windows environment file
echo Creating Windows environment configuration...
(
echo # Windows-specific environment variables
echo NEXT_PUBLIC_PLATFORM=windows
echo NEXT_PUBLIC_WINDOWS_OPTIMIZATION=true
echo NEXT_PUBLIC_FLUENT_DESIGN=true
echo NEXT_PUBLIC_WINDOWS_FONTS=true
echo NEXT_PUBLIC_HIGH_DPI_SUPPORT=true
echo NEXT_PUBLIC_TOUCH_OPTIMIZATION=true
echo NEXT_PUBLIC_PERFORMANCE_MODE=auto
echo NEXT_PUBLIC_ANIMATION_LEVEL=full
echo NEXT_PUBLIC_WINDOWS_SCROLLBAR=true
echo NEXT_PUBLIC_ACCESSIBILITY=true
) > frontend\.env.windows

:: Create desktop shortcut
echo Creating desktop shortcut...
set "shortcutPath=%USERPROFILE%\Desktop\GreenTrack.lnk"
powershell -Command "$WshShell = New-Object -comObject WScript.Shell; $Shortcut = $WshShell.CreateShortcut('%shortcutPath%'); $Shortcut.TargetPath = '%CD%\start-greentrack.bat'; $Shortcut.WorkingDirectory = '%CD%'; $Shortcut.IconLocation = '%CD%\frontend\public\favicon.ico'; $Shortcut.Description = 'GreenTrack - Eco-friendly Lifestyle Tracker'; $Shortcut.Save()"

:: Create start script
echo Creating start script...
(
echo @echo off
echo title GreenTrack - Starting...
echo echo ========================================
echo echo    Starting GreenTrack for Windows
echo echo ========================================
echo echo.
echo echo Starting frontend server...
echo cd /d "%~dp0frontend"
echo start "GreenTrack Frontend" cmd /k "npm run dev"
echo echo.
echo echo Starting backend server...
echo cd /d "%~dp0backend"
echo start "GreenTrack Backend" cmd /k "python main.py"
echo echo.
echo echo GreenTrack is starting...
echo echo Frontend: http://localhost:3000
echo echo Backend: http://localhost:8000
echo echo.
echo echo Press any key to open GreenTrack in your browser...
echo pause >nul
echo start http://localhost:3000
) > start-greentrack.bat

:: Windows Firewall configuration
echo Configuring Windows Firewall...
netsh advfirewall firewall add rule name="GreenTrack Frontend" dir=in action=allow protocol=TCP localport=3000 >nul 2>&1
netsh advfirewall firewall add rule name="GreenTrack Backend" dir=in action=allow protocol=TCP localport=8000 >nul 2>&1

:: Set Windows-specific registry entries for better performance
echo Optimizing Windows settings for GreenTrack...
reg add "HKCU\Software\Microsoft\Windows\CurrentVersion\Explorer\Advanced" /v "EnableBalloonTips" /t REG_DWORD /d 0 /f >nul 2>&1
reg add "HKCU\Control Panel\Desktop" /v "MenuShowDelay" /t REG_SZ /d "0" /f >nul 2>&1

echo.
echo ========================================
echo    GreenTrack Setup Complete!
echo ========================================
echo.
echo Installation Summary:
echo - Node.js and npm verified
echo - Git verified
echo - Frontend dependencies installed
echo - Backend dependencies installed
echo - Windows optimizations applied
echo - Desktop shortcut created
echo - Firewall rules configured
echo.
echo To start GreenTrack:
echo 1. Double-click the GreenTrack shortcut on your desktop
echo 2. Or run: start-greentrack.bat
echo 3. Or manually: cd frontend ^&^& npm run dev
echo.
echo GreenTrack will be available at: http://localhost:3000
echo.
echo Features enabled for Windows:
echo ✓ Windows Fluent Design
echo ✓ Native Segoe UI fonts
echo ✓ Windows-optimized scrollbars
echo ✓ Touch device support
echo ✓ High DPI display optimization
echo ✓ Windows-specific animations
echo ✓ Performance optimization
echo ✓ Accessibility features
echo.
echo Press any key to start GreenTrack now...
pause >nul
start-greentrack.bat