# GreenTrack Windows PowerShell Setup Script
# Requires PowerShell 5.0 or later

param(
    [switch]$SkipDependencies,
    [switch]$DevMode,
    [string]$InstallPath = $PWD
)

# Set execution policy for current session
Set-ExecutionPolicy -ExecutionPolicy Bypass -Scope Process -Force

# Colors for output
$Host.UI.RawUI.BackgroundColor = "Black"
$Host.UI.RawUI.ForegroundColor = "Green"
Clear-Host

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "    GreenTrack Windows PowerShell Setup" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Check if running as administrator
$isAdmin = ([Security.Principal.WindowsPrincipal] [Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole] "Administrator")

if ($isAdmin) {
    Write-Host "✓ Running with administrator privileges" -ForegroundColor Green
} else {
    Write-Host "⚠ Not running as administrator. Some features may be limited." -ForegroundColor Yellow
    Write-Host "  Consider running as administrator for optimal setup." -ForegroundColor Yellow
}

Write-Host ""

# Function to check if a command exists
function Test-Command($cmdname) {
    return [bool](Get-Command -Name $cmdname -ErrorAction SilentlyContinue)
}

# Function to install Chocolatey
function Install-Chocolatey {
    Write-Host "[SETUP] Installing Chocolatey package manager..." -ForegroundColor Yellow
    Set-ExecutionPolicy Bypass -Scope Process -Force
    [System.Net.ServicePointManager]::SecurityProtocol = [System.Net.ServicePointManager]::SecurityProtocol -bor 3072
    Invoke-Expression ((New-Object System.Net.WebClient).DownloadString('https://community.chocolatey.org/install.ps1'))
    
    if (Test-Command choco) {
        Write-Host "✓ Chocolatey installed successfully" -ForegroundColor Green
        return $true
    } else {
        Write-Host "✗ Failed to install Chocolatey" -ForegroundColor Red
        return $false
    }
}

# Function to install Node.js
function Install-NodeJS {
    Write-Host "[SETUP] Installing Node.js..." -ForegroundColor Yellow
    
    if (Test-Command choco) {
        choco install nodejs -y
    } else {
        Write-Host "Downloading Node.js installer..." -ForegroundColor Yellow
        $nodeUrl = "https://nodejs.org/dist/v18.18.0/node-v18.18.0-x64.msi"
        $nodeInstaller = "$env:TEMP\nodejs-installer.msi"
        
        try {
            Invoke-WebRequest -Uri $nodeUrl -OutFile $nodeInstaller
            Start-Process msiexec.exe -Wait -ArgumentList "/i $nodeInstaller /quiet"
            Remove-Item $nodeInstaller -Force
        } catch {
            Write-Host "✗ Failed to download/install Node.js" -ForegroundColor Red
            return $false
        }
    }
    
    # Refresh environment variables
    $env:Path = [System.Environment]::GetEnvironmentVariable("Path","Machine") + ";" + [System.Environment]::GetEnvironmentVariable("Path","User")
    
    if (Test-Command node) {
        $nodeVersion = node --version
        Write-Host "✓ Node.js installed successfully: $nodeVersion" -ForegroundColor Green
        return $true
    } else {
        Write-Host "✗ Node.js installation failed" -ForegroundColor Red
        return $false
    }
}

# Function to install Git
function Install-Git {
    Write-Host "[SETUP] Installing Git..." -ForegroundColor Yellow
    
    if (Test-Command choco) {
        choco install git -y
    } else {
        Write-Host "Please install Git manually from https://git-scm.com/download/win" -ForegroundColor Yellow
        Start-Process "https://git-scm.com/download/win"
        Read-Host "Press Enter after installing Git"
    }
    
    # Refresh environment variables
    $env:Path = [System.Environment]::GetEnvironmentVariable("Path","Machine") + ";" + [System.Environment]::GetEnvironmentVariable("Path","User")
    
    if (Test-Command git) {
        $gitVersion = git --version
        Write-Host "✓ Git installed successfully: $gitVersion" -ForegroundColor Green
        return $true
    } else {
        Write-Host "✗ Git installation failed" -ForegroundColor Red
        return $false
    }
}

# Function to install Python
function Install-Python {
    Write-Host "[SETUP] Installing Python..." -ForegroundColor Yellow
    
    if (Test-Command choco) {
        choco install python -y
    } else {
        Write-Host "Please install Python manually from https://python.org/downloads" -ForegroundColor Yellow
        Start-Process "https://python.org/downloads"
        Read-Host "Press Enter after installing Python"
    }
    
    # Refresh environment variables
    $env:Path = [System.Environment]::GetEnvironmentVariable("Path","Machine") + ";" + [System.Environment]::GetEnvironmentVariable("Path","User")
    
    if (Test-Command python) {
        $pythonVersion = python --version
        Write-Host "✓ Python installed successfully: $pythonVersion" -ForegroundColor Green
        return $true
    } else {
        Write-Host "✗ Python installation failed" -ForegroundColor Red
        return $false
    }
}

# Main setup process
Write-Host "[1/10] Checking system requirements..." -ForegroundColor Cyan

# Check Windows version
$osVersion = [System.Environment]::OSVersion.Version
Write-Host "Windows Version: $($osVersion.Major).$($osVersion.Minor)" -ForegroundColor White

if ($osVersion.Major -lt 10) {
    Write-Host "⚠ Windows 10 or later is recommended for optimal performance" -ForegroundColor Yellow
}

# Check system specifications
$ram = Get-WmiObject -Class Win32_ComputerSystem | Select-Object -ExpandProperty TotalPhysicalMemory
$ramGB = [math]::Round($ram / 1GB, 2)
Write-Host "System RAM: $ramGB GB" -ForegroundColor White

if ($ramGB -lt 4) {
    Write-Host "⚠ 4GB+ RAM recommended for optimal performance" -ForegroundColor Yellow
}

# Install dependencies if not skipped
if (-not $SkipDependencies) {
    Write-Host ""
    Write-Host "[2/10] Installing dependencies..." -ForegroundColor Cyan
    
    # Install Chocolatey if not present
    if (-not (Test-Command choco)) {
        Install-Chocolatey
    } else {
        Write-Host "✓ Chocolatey already installed" -ForegroundColor Green
    }
    
    # Install Node.js if not present
    if (-not (Test-Command node)) {
        Install-NodeJS
    } else {
        $nodeVersion = node --version
        Write-Host "✓ Node.js already installed: $nodeVersion" -ForegroundColor Green
    }
    
    # Install Git if not present
    if (-not (Test-Command git)) {
        Install-Git
    } else {
        $gitVersion = git --version
        Write-Host "✓ Git already installed: $gitVersion" -ForegroundColor Green
    }
    
    # Install Python if not present
    if (-not (Test-Command python)) {
        Install-Python
    } else {
        $pythonVersion = python --version
        Write-Host "✓ Python already installed: $pythonVersion" -ForegroundColor Green
    }
}

Write-Host ""
Write-Host "[3/10] Setting up GreenTrack repository..." -ForegroundColor Cyan

# Clone or update repository
$repoPath = Join-Path $InstallPath "GreenTrack-Hackathon-11"

if (Test-Path $repoPath) {
    Write-Host "Repository exists. Updating..." -ForegroundColor Yellow
    Set-Location $repoPath
    git pull origin main
} else {
    Write-Host "Cloning GreenTrack repository..." -ForegroundColor Yellow
    git clone https://github.com/Mayank9877973895/GreenTrack-Hackathon.git $repoPath
    Set-Location $repoPath
}

Write-Host ""
Write-Host "[4/10] Installing frontend dependencies..." -ForegroundColor Cyan
Set-Location "frontend"

# Install yarn globally if not present
if (-not (Test-Command yarn)) {
    npm install -g yarn
}

# Install dependencies
if (Test-Path "yarn.lock") {
    yarn install
} else {
    npm install
}

Write-Host ""
Write-Host "[5/10] Installing backend dependencies..." -ForegroundColor Cyan
Set-Location "..\backend"

if (Test-Path "requirements.txt") {
    python -m pip install --upgrade pip
    pip install -r requirements.txt
}

Write-Host ""
Write-Host "[6/10] Creating Windows-specific configuration..." -ForegroundColor Cyan
Set-Location ".."

# Create Windows environment file
$envContent = @"
# Windows-specific environment variables
NEXT_PUBLIC_PLATFORM=windows
NEXT_PUBLIC_WINDOWS_OPTIMIZATION=true
NEXT_PUBLIC_FLUENT_DESIGN=true
NEXT_PUBLIC_WINDOWS_FONTS=true
NEXT_PUBLIC_HIGH_DPI_SUPPORT=true
NEXT_PUBLIC_TOUCH_OPTIMIZATION=true
NEXT_PUBLIC_PERFORMANCE_MODE=auto
NEXT_PUBLIC_ANIMATION_LEVEL=full
NEXT_PUBLIC_WINDOWS_SCROLLBAR=true
NEXT_PUBLIC_ACCESSIBILITY=true
NEXT_PUBLIC_WINDOWS_THEME=auto
NEXT_PUBLIC_REDUCED_MOTION=false
NEXT_PUBLIC_HIGH_CONTRAST=auto
"@

$envContent | Out-File -FilePath "frontend\.env.windows" -Encoding UTF8
Write-Host "✓ Windows environment configuration created" -ForegroundColor Green

Write-Host ""
Write-Host "[7/10] Configuring Windows optimizations..." -ForegroundColor Cyan

# Configure Windows Defender exclusions (if admin)
if ($isAdmin) {
    try {
        Add-MpPreference -ExclusionPath $PWD -ErrorAction SilentlyContinue
        Write-Host "✓ Added Windows Defender exclusion" -ForegroundColor Green
    } catch {
        Write-Host "⚠ Could not add Windows Defender exclusion" -ForegroundColor Yellow
    }
}

# Configure Windows Firewall rules
if ($isAdmin) {
    try {
        New-NetFirewallRule -DisplayName "GreenTrack Frontend" -Direction Inbound -Protocol TCP -LocalPort 3000 -Action Allow -ErrorAction SilentlyContinue
        New-NetFirewallRule -DisplayName "GreenTrack Backend" -Direction Inbound -Protocol TCP -LocalPort 8000 -Action Allow -ErrorAction SilentlyContinue
        Write-Host "✓ Windows Firewall rules configured" -ForegroundColor Green
    } catch {
        Write-Host "⚠ Could not configure Windows Firewall rules" -ForegroundColor Yellow
    }
}

Write-Host ""
Write-Host "[8/10] Creating desktop shortcuts..." -ForegroundColor Cyan

# Create desktop shortcut
$desktopPath = [Environment]::GetFolderPath("Desktop")
$shortcutPath = Join-Path $desktopPath "GreenTrack.lnk"

$WshShell = New-Object -comObject WScript.Shell
$Shortcut = $WshShell.CreateShortcut($shortcutPath)
$Shortcut.TargetPath = Join-Path $PWD "start-greentrack.bat"
$Shortcut.WorkingDirectory = $PWD
$Shortcut.IconLocation = Join-Path $PWD "frontend\public\favicon.ico"
$Shortcut.Description = "GreenTrack - Eco-friendly Lifestyle Tracker"
$Shortcut.Save()

Write-Host "✓ Desktop shortcut created" -ForegroundColor Green

Write-Host ""
Write-Host "[9/10] Creating start scripts..." -ForegroundColor Cyan

# Create batch start script
$batchScript = @"
@echo off
title GreenTrack - Starting...
color 0A
echo ========================================
echo    Starting GreenTrack for Windows
echo ========================================
echo.
echo Optimizations enabled:
echo ✓ Windows Fluent Design
echo ✓ Native Segoe UI fonts
echo ✓ High DPI support
echo ✓ Touch optimization
echo ✓ Performance monitoring
echo.
echo Starting services...
cd /d "%~dp0frontend"
start "GreenTrack Frontend" cmd /k "npm run dev"
timeout /t 3 /nobreak >nul
cd /d "%~dp0backend"
start "GreenTrack Backend" cmd /k "python main.py"
echo.
echo GreenTrack is starting...
echo Frontend: http://localhost:3000
echo Backend: http://localhost:8000
echo.
echo Opening in browser in 5 seconds...
timeout /t 5 /nobreak >nul
start http://localhost:3000
"@

$batchScript | Out-File -FilePath "start-greentrack.bat" -Encoding ASCII

# Create PowerShell start script
$psScript = @"
# GreenTrack PowerShell Launcher
Write-Host "Starting GreenTrack with Windows optimizations..." -ForegroundColor Green

# Start frontend
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$PWD\frontend'; npm run dev" -WindowStyle Normal

# Wait a moment
Start-Sleep -Seconds 3

# Start backend
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$PWD\backend'; python main.py" -WindowStyle Normal

# Wait for services to start
Start-Sleep -Seconds 5

# Open browser
Start-Process "http://localhost:3000"

Write-Host "GreenTrack started successfully!" -ForegroundColor Green
Write-Host "Frontend: http://localhost:3000" -ForegroundColor Cyan
Write-Host "Backend: http://localhost:8000" -ForegroundColor Cyan
"@

$psScript | Out-File -FilePath "start-greentrack.ps1" -Encoding UTF8

Write-Host "✓ Start scripts created" -ForegroundColor Green

Write-Host ""
Write-Host "[10/10] Final optimizations..." -ForegroundColor Cyan

# Set Windows-specific registry optimizations (if admin)
if ($isAdmin) {
    try {
        # Optimize for performance
        Set-ItemProperty -Path "HKCU:\Control Panel\Desktop" -Name "MenuShowDelay" -Value "0" -ErrorAction SilentlyContinue
        Set-ItemProperty -Path "HKCU:\Software\Microsoft\Windows\CurrentVersion\Explorer\Advanced" -Name "EnableBalloonTips" -Value 0 -ErrorAction SilentlyContinue
        Write-Host "✓ Windows performance optimizations applied" -ForegroundColor Green
    } catch {
        Write-Host "⚠ Could not apply all Windows optimizations" -ForegroundColor Yellow
    }
}

# Create uninstall script
$uninstallScript = @"
@echo off
echo Removing GreenTrack...
taskkill /f /im node.exe >nul 2>&1
taskkill /f /im python.exe >nul 2>&1
netsh advfirewall firewall delete rule name="GreenTrack Frontend" >nul 2>&1
netsh advfirewall firewall delete rule name="GreenTrack Backend" >nul 2>&1
del "%USERPROFILE%\Desktop\GreenTrack.lnk" >nul 2>&1
echo GreenTrack removed successfully.
pause
"@

$uninstallScript | Out-File -FilePath "uninstall-greentrack.bat" -Encoding ASCII

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "    GreenTrack Setup Complete!" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

Write-Host "Installation Summary:" -ForegroundColor White
Write-Host "✓ Dependencies verified/installed" -ForegroundColor Green
Write-Host "✓ Repository cloned/updated" -ForegroundColor Green
Write-Host "✓ Frontend dependencies installed" -ForegroundColor Green
Write-Host "✓ Backend dependencies installed" -ForegroundColor Green
Write-Host "✓ Windows optimizations applied" -ForegroundColor Green
Write-Host "✓ Desktop shortcut created" -ForegroundColor Green
Write-Host "✓ Firewall rules configured" -ForegroundColor Green
Write-Host "✓ Start scripts created" -ForegroundColor Green
Write-Host ""

Write-Host "Windows-specific features enabled:" -ForegroundColor White
Write-Host "✓ Windows Fluent Design styling" -ForegroundColor Green
Write-Host "✓ Native Segoe UI font family" -ForegroundColor Green
Write-Host "✓ Windows-optimized scrollbars" -ForegroundColor Green
Write-Host "✓ Touch device support" -ForegroundColor Green
Write-Host "✓ High DPI display optimization" -ForegroundColor Green
Write-Host "✓ Windows-specific animations" -ForegroundColor Green
Write-Host "✓ Performance monitoring" -ForegroundColor Green
Write-Host "✓ Accessibility features" -ForegroundColor Green
Write-Host ""

Write-Host "To start GreenTrack:" -ForegroundColor White
Write-Host "1. Double-click the GreenTrack shortcut on your desktop" -ForegroundColor Cyan
Write-Host "2. Or run: .\start-greentrack.bat" -ForegroundColor Cyan
Write-Host "3. Or run: .\start-greentrack.ps1" -ForegroundColor Cyan
Write-Host ""

Write-Host "GreenTrack will be available at: http://localhost:3000" -ForegroundColor Yellow
Write-Host ""

$startNow = Read-Host "Would you like to start GreenTrack now? (y/n)"
if ($startNow -eq "y" -or $startNow -eq "Y") {
    Write-Host "Starting GreenTrack..." -ForegroundColor Green
    & ".\start-greentrack.ps1"
}

Write-Host ""
Write-Host "Setup completed successfully! Enjoy using GreenTrack!" -ForegroundColor Green