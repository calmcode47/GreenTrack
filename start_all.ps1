# start_all.ps1
# Usage:
#   .\start_all.ps1
# Notes:
#   - Starts both frontend and backend servers
#   - Windows-specific PowerShell script

$ErrorActionPreference = 'Stop'

Write-Host "Starting GreenTrack (Frontend + Backend)..." -ForegroundColor Cyan

# Get the script directory
$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path

# Start backend in a new window
Write-Host "Starting backend server..." -ForegroundColor Green
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location '$scriptDir\backend'; .\start_backend.ps1 -Mode dev -Port 8000"

# Start frontend in a new window
Write-Host "Starting frontend server..." -ForegroundColor Green
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location '$scriptDir\frontend'; npm run dev"

Write-Host ""
Write-Host "Both servers are starting in separate windows!" -ForegroundColor Yellow
Write-Host ""
Write-Host "📱 Local Access:" -ForegroundColor Cyan
Write-Host "- Frontend: http://localhost:3000"
Write-Host "- Backend: http://localhost:8000"
Write-Host "- API docs: http://localhost:8000/docs"
Write-Host ""
Write-Host "🌐 Network Access (from other devices):" -ForegroundColor Green
Write-Host "- Frontend: http://10.184.35.141:3000"
Write-Host "- Backend: http://10.184.35.141:8000"
Write-Host "- API docs: http://10.184.35.141:8000/docs"
Write-Host ""
Write-Host "Close the server windows when you're done." -ForegroundColor Yellow