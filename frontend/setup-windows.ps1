# GreenTrack v2.0 - Windows PowerShell Setup Script
# Advanced setup with error handling and progress indicators

param(
    [switch]$SkipChecks = $false,
    [switch]$AutoInstall = $false
)

# Set colors for better UX
$Host.UI.RawUI.ForegroundColor = "Green"

function Write-Header {
    param($Title)
    Write-Host "`n" -NoNewline
    Write-Host "=" * 60 -ForegroundColor Cyan
    Write-Host "  $Title" -ForegroundColor Yellow
    Write-Host "=" * 60 -ForegroundColor Cyan
    Write-Host ""
}

function Write-Step {
    param($StepNumber, $Description)
    Write-Host "[$StepNumber] " -ForegroundColor Blue -NoNewline
    Write-Host $Description -ForegroundColor White
}

function Write-Success {
    param($Message)
    Write-Host "✅ " -ForegroundColor Green -NoNewline
    Write-Host $Message -ForegroundColor Green
}

function Write-Error {
    param($Message)
    Write-Host "❌ " -ForegroundColor Red -NoNewline
    Write-Host $Message -ForegroundColor Red
}

function Write-Warning {
    param($Message)
    Write-Host "⚠️  " -ForegroundColor Yellow -NoNewline
    Write-Host $Message -ForegroundColor Yellow
}

function Test-Command {
    param($Command)
    try {
        $null = Get-Command $Command -ErrorAction Stop
        return $true
    }
    catch {
        return $false
    }
}

function Show-Progress {
    param($Activity, $Status, $PercentComplete)
    Write-Progress -Activity $Activity -Status $Status -PercentComplete $PercentComplete
}

Write-Header "🌿 GreenTrack v2.0 - Windows Setup"

Write-Host "🚀 Welcome to the GreenTrack v2.0 setup wizard!"
Write-Host "This script will help you install and configure GreenTrack on Windows."
Write-Host ""
Write-Host "🎨 What you'll get:"
Write-Host "  • Interactive particle animations"
Write-Host "  • 60+ custom CSS animations"
Write-Host "  • AI-powered carbon tracking"
Write-Host "  • Beautiful responsive design"
Write-Host "  • Cross-platform compatibility"
Write-Host ""

if (-not $AutoInstall) {
    $continue = Read-Host "Continue with setup? (Y/n)"
    if ($continue -eq 'n' -or $continue -eq 'N') {
        Write-Host "Setup cancelled." -ForegroundColor Yellow
        exit 0
    }
}

Write-Header "🔍 System Requirements Check"

$issues = @()

# Check Node.js
Show-Progress -Activity "Checking requirements" -Status "Checking Node.js..." -PercentComplete 10
if (Test-Command "node") {
    $nodeVersion = & node --version
    Write-Success "Node.js found: $nodeVersion"
    
    # Check version (extract major version number)
    $majorVersion = [int]($nodeVersion -replace 'v(\d+)\..*', '$1')
    if ($majorVersion -ge 18) {
        Write-Success "Node.js version is compatible (18+)"
    } else {
        Write-Error "Node.js version is too old. Please install v18+"
        $issues += "Node.js version too old"
    }
} else {
    Write-Error "Node.js not found! Please install from https://nodejs.org/"
    $issues += "Node.js not found"
}

# Check npm
Show-Progress -Activity "Checking requirements" -Status "Checking npm..." -PercentComplete 25
if (Test-Command "npm") {
    $npmVersion = & npm --version
    Write-Success "npm found: $npmVersion"
} else {
    Write-Error "npm not found! Should come with Node.js"
    $issues += "npm not found"
}

# Check Python
Show-Progress -Activity "Checking requirements" -Status "Checking Python..." -PercentComplete 40
$pythonFound = $false
if (Test-Command "python") {
    $pythonVersion = & python --version
    Write-Success "Python found: $pythonVersion"
    $pythonFound = $true
} elseif (Test-Command "py") {
    $pythonVersion = & py --version
    Write-Success "Python found via launcher: $pythonVersion"
    $pythonFound = $true
} else {
    Write-Error "Python not found! Please install from https://python.org/"
    $issues += "Python not found"
}

# Check pip
Show-Progress -Activity "Checking requirements" -Status "Checking pip..." -PercentComplete 55
if ($pythonFound) {
    try {
        $pipVersion = & pip --version 2>$null
        if ($pipVersion) {
            Write-Success "pip found: $pipVersion"
        } else {
            $pipVersion = & py -m pip --version 2>$null
            Write-Success "pip found via launcher: $pipVersion"
        }
    } catch {
        Write-Error "pip not found! Should come with Python"
        $issues += "pip not found"
    }
}

# Check Git
Show-Progress -Activity "Checking requirements" -Status "Checking Git..." -PercentComplete 70
if (Test-Command "git") {
    $gitVersion = & git --version
    Write-Success "Git found: $gitVersion"
} else {
    Write-Warning "Git not found (optional for running, required for development)"
}

# Check project structure
Show-Progress -Activity "Checking requirements" -Status "Checking project structure..." -PercentComplete 85
if (Test-Path "frontend") {
    Write-Success "Frontend directory found"
} else {
    Write-Error "Frontend directory missing!"
    $issues += "Frontend directory missing"
}

if (Test-Path "backend") {
    Write-Success "Backend directory found"
} else {
    Write-Error "Backend directory missing!"
    $issues += "Backend directory missing"
}

if (Test-Path "frontend/package.json") {
    Write-Success "Frontend package.json found"
} else {
    Write-Error "Frontend package.json missing!"
    $issues += "Frontend package.json missing"
}

if (Test-Path "backend/requirements.txt") {
    Write-Success "Backend requirements.txt found"
} else {
    Write-Error "Backend requirements.txt missing!"
    $issues += "Backend requirements.txt missing"
}

Show-Progress -Activity "Checking requirements" -Status "Complete" -PercentComplete 100
Start-Sleep 1
Write-Progress -Activity "Checking requirements" -Completed

if ($issues.Count -gt 0) {
    Write-Header "❌ Issues Found"
    Write-Host "The following issues need to be resolved:" -ForegroundColor Red
    foreach ($issue in $issues) {
        Write-Host "  • $issue" -ForegroundColor Red
    }
    
    Write-Host "`n🔧 Quick fixes:" -ForegroundColor Yellow
    Write-Host "  • Install Node.js: https://nodejs.org/ (choose LTS version)"
    Write-Host "  • Install Python: https://python.org/ (check 'Add to PATH')"
    Write-Host "  • Install Git: https://git-scm.com/"
    Write-Host ""
    Write-Host "After installing, restart PowerShell and run this script again."
    
    Read-Host "Press Enter to exit"
    exit 1
}

Write-Header "✅ All Requirements Met"

# Install dependencies
Write-Header "📦 Installing Dependencies"

# Frontend setup
Write-Step "1/4" "Installing frontend dependencies..."
Show-Progress -Activity "Installing dependencies" -Status "Frontend (npm install)..." -PercentComplete 10

Set-Location frontend
try {
    $npmOutput = & npm install 2>&1
    if ($LASTEXITCODE -eq 0) {
        Write-Success "Frontend dependencies installed successfully!"
    } else {
        Write-Error "Frontend dependency installation failed!"
        Write-Host $npmOutput -ForegroundColor Red
        throw "npm install failed"
    }
} catch {
    Write-Error "Failed to install frontend dependencies"
    Read-Host "Press Enter to exit"
    exit 1
}
Set-Location ..

Show-Progress -Activity "Installing dependencies" -Status "Backend setup..." -PercentComplete 40

# Backend setup
Write-Step "2/4" "Setting up Python backend..."
Set-Location backend

try {
    # Create virtual environment
    Write-Host "Creating Python virtual environment..." -ForegroundColor Cyan
    if (Test-Command "python") {
        & python -m venv venv
    } else {
        & py -m venv venv
    }
    
    if ($LASTEXITCODE -ne 0) {
        throw "Failed to create virtual environment"
    }
    
    Write-Success "Virtual environment created!"
    
    # Activate and install dependencies
    Write-Host "Installing Python dependencies..." -ForegroundColor Cyan
    & ./venv/Scripts/Activate.ps1
    & pip install -r requirements.txt
    
    if ($LASTEXITCODE -eq 0) {
        Write-Success "Backend dependencies installed successfully!"
    } else {
        throw "pip install failed"
    }
} catch {
    Write-Error "Failed to setup Python backend: $_"
    Set-Location ..
    Read-Host "Press Enter to exit"
    exit 1
}

Set-Location ..

Show-Progress -Activity "Installing dependencies" -Status "Verifying installation..." -PercentComplete 80

# Verification
Write-Step "3/4" "Verifying installation..."
$verificationPassed = $true

if (Test-Path "frontend/node_modules") {
    Write-Success "Frontend node_modules verified"
} else {
    Write-Error "Frontend node_modules missing"
    $verificationPassed = $false
}

if (Test-Path "backend/venv") {
    Write-Success "Backend virtual environment verified"
} else {
    Write-Error "Backend virtual environment missing"
    $verificationPassed = $false
}

Show-Progress -Activity "Installing dependencies" -Status "Complete" -PercentComplete 100
Start-Sleep 1
Write-Progress -Activity "Installing dependencies" -Completed

if (-not $verificationPassed) {
    Write-Header "❌ Verification Failed"
    Write-Host "Some installations were not completed successfully." -ForegroundColor Red
    Read-Host "Press Enter to exit"
    exit 1
}

Write-Header "🎉 Setup Complete!"

Write-Host "🚀 GreenTrack v2.0 is ready to run!" -ForegroundColor Green
Write-Host ""
Write-Host "📋 To start the application:" -ForegroundColor Yellow
Write-Host "  • Double-click: start_all.bat" -ForegroundColor White
Write-Host "  • Or run: ./start_all.ps1" -ForegroundColor White
Write-Host ""
Write-Host "🌐 Access points:" -ForegroundColor Yellow
Write-Host "  • Frontend: http://localhost:3000" -ForegroundColor White
Write-Host "  • Backend:  http://localhost:8000" -ForegroundColor White
Write-Host "  • API Docs: http://localhost:8000/docs" -ForegroundColor White
Write-Host ""
Write-Host "🎨 Experience these features:" -ForegroundColor Yellow
Write-Host "  • Interactive particle system that follows your mouse" -ForegroundColor White
Write-Host "  • 60+ smooth CSS animations throughout the interface" -ForegroundColor White
Write-Host "  • AI-powered carbon footprint recommendations" -ForegroundColor White
Write-Host "  • Gamified achievements and progress tracking" -ForegroundColor White
Write-Host "  • Beautiful responsive design on all devices" -ForegroundColor White

Write-Host ""
$runNow = Read-Host "🚀 Start GreenTrack now? (Y/n)"
if ($runNow -ne 'n' -and $runNow -ne 'N') {
    Write-Host ""
    Write-Host "🌟 Launching GreenTrack v2.0..." -ForegroundColor Green
    Start-Process -FilePath "start_all.bat" -NoNewWindow
} else {
    Write-Host ""
    Write-Host "👍 You can start GreenTrack anytime by running: start_all.bat" -ForegroundColor Green
}

Write-Host ""
Write-Host "Made with 💚 for our planet" -ForegroundColor Green