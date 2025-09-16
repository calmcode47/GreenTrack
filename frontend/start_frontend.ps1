# start_frontend.ps1 - PowerShell Script for GreenTrack Advanced UI
# Usage: .\start_frontend.ps1 [dev|build|start|lint|clean]
# Compatible with Windows PowerShell 5.1+ and PowerShell Core 7+

param(
    [ValidateSet("dev", "build", "start", "lint", "clean")]
    [string]$Command = "dev",
    [switch]$Help
)

# Set error action preference
$ErrorActionPreference = "Stop"

# Display help
if ($Help) {
    Write-Host ""
    Write-Host "🌱 GreenTrack Advanced UI - PowerShell Script" -ForegroundColor Green
    Write-Host "=============================================="
    Write-Host ""
    Write-Host "Usage: .\start_frontend.ps1 [-Command] <command> [-Help]" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "Commands:" -ForegroundColor Cyan
    Write-Host "  dev    - Start development server with hot reload (default)" -ForegroundColor White
    Write-Host "  build  - Build production optimized bundle" -ForegroundColor White
    Write-Host "  start  - Start production server" -ForegroundColor White
    Write-Host "  lint   - Run ESLint code analysis" -ForegroundColor White
    Write-Host "  clean  - Clean build artifacts" -ForegroundColor White
    Write-Host ""
    Write-Host "Examples:" -ForegroundColor Cyan
    Write-Host "  .\start_frontend.ps1" -ForegroundColor Gray
    Write-Host "  .\start_frontend.ps1 dev" -ForegroundColor Gray
    Write-Host "  .\start_frontend.ps1 build" -ForegroundColor Gray
    Write-Host "  .\start_frontend.ps1 -Command start" -ForegroundColor Gray
    Write-Host ""
    exit 0
}

# Header
Write-Host ""
Write-Host "========================================" -ForegroundColor Green
Write-Host " 🌱 GreenTrack Advanced UI - Windows" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green
Write-Host ""

try {
    # Check Node.js installation
    Write-Host "🔍 Checking system requirements..." -ForegroundColor Yellow
    
    $nodeVersion = $null
    $npmVersion = $null
    
    try {
        $nodeVersion = & node --version
        Write-Host "✅ Node.js version: $nodeVersion" -ForegroundColor Green
    } catch {
        throw "Node.js is not installed or not in PATH. Please install from https://nodejs.org/"
    }
    
    try {
        $npmVersion = & npm --version
        Write-Host "✅ npm version: $npmVersion" -ForegroundColor Green
    } catch {
        throw "npm is not installed or not in PATH. Please reinstall Node.js with npm included."
    }
    
    Write-Host ""
    
    # Handle clean command
    if ($Command -eq "clean") {
        Write-Host "🧹 Cleaning build artifacts..." -ForegroundColor Yellow
        
        $foldersToClean = @(".next", "out", "build", "dist")
        foreach ($folder in $foldersToClean) {
            if (Test-Path $folder) {
                Remove-Item -Recurse -Force $folder
                Write-Host "  ✅ Removed $folder" -ForegroundColor Green
            }
        }
        
        Write-Host ""
        Write-Host "✅ Clean completed successfully!" -ForegroundColor Green
        Read-Host "Press Enter to continue"
        exit 0
    }
    
    # Validate package.json exists
    if (-not (Test-Path "package.json")) {
        throw "package.json not found. Make sure you're in the frontend directory."
    }
    
    # Display server information for dev command
    if ($Command -eq "dev") {
        Write-Host "🚀 Starting GreenTrack Advanced UI Development Server..." -ForegroundColor Cyan
        Write-Host ""
        Write-Host "🌐 Development server will be available at:" -ForegroundColor Yellow
        Write-Host "  • Local:   http://localhost:3000" -ForegroundColor White
        Write-Host "  • Network: http://0.0.0.0:3000" -ForegroundColor White
        Write-Host ""
        Write-Host "💡 Features enabled:" -ForegroundColor Yellow
        Write-Host "  • Hot reload" -ForegroundColor White
        Write-Host "  • Framer Motion animations" -ForegroundColor White
        Write-Host "  • Advanced UI components" -ForegroundColor White
        Write-Host "  • Cross-platform compatibility" -ForegroundColor White
        Write-Host ""
        Write-Host "💡 Press Ctrl+C to stop the server" -ForegroundColor Yellow
        Write-Host ""
    } else {
        Write-Host "🚀 Running: npm run $Command" -ForegroundColor Cyan
        Write-Host ""
    }
    
    # Execute npm command
    & npm run $Command
    
    if ($LASTEXITCODE -ne 0) {
        throw "npm run $Command failed with exit code $LASTEXITCODE"
    }
    
    Write-Host ""
    Write-Host "✅ Command completed successfully!" -ForegroundColor Green
    
    if ($Command -ne "dev") {
        Read-Host "Press Enter to continue"
    }
    
} catch {
    Write-Host ""
    Write-Host "❌ Error: $($_.Exception.Message)" -ForegroundColor Red
    Write-Host ""
    Write-Host "🔧 Troubleshooting:" -ForegroundColor Yellow
    Write-Host "  1. Ensure you're in the frontend directory" -ForegroundColor White
    Write-Host "  2. Run 'npm install' to install dependencies" -ForegroundColor White
    Write-Host "  3. Verify Node.js version >= 18.17.0" -ForegroundColor White
    Write-Host "  4. Check Windows execution policy: Get-ExecutionPolicy" -ForegroundColor White
    Write-Host "  5. If needed, run: Set-ExecutionPolicy RemoteSigned -Scope CurrentUser" -ForegroundColor White
    Write-Host ""
    Read-Host "Press Enter to continue"
    exit 1
}