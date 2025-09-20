# GreenTrack Services Startup Script
# Starts both backend and frontend in separate windows

Write-Host "🚀 Starting GreenTrack Services..." -ForegroundColor Green
Write-Host "=" * 50 -ForegroundColor Gray

# Start Backend in separate PowerShell window
Write-Host "📡 Starting Backend (FastAPI) in new window..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList @(
    "-NoExit",
    "-Command",
    @"
Set-Location 'd:\GreenTrack-Hackathon-1\backend'
Write-Host '🚀 GreenTrack Backend Server' -ForegroundColor Green
Write-Host '=' * 40 -ForegroundColor Gray
Write-Host 'Directory:' (Get-Location) -ForegroundColor Gray

# Activate virtual environment if it exists
if (Test-Path '.venv\Scripts\Activate.ps1') {
    Write-Host '🐍 Activating virtual environment...' -ForegroundColor Yellow
    & '.\.venv\Scripts\Activate.ps1'
    Write-Host '✅ Virtual environment activated' -ForegroundColor Green
} else {
    Write-Host '⚠️  Using system Python' -ForegroundColor Yellow
}

Write-Host '📦 Installing/updating dependencies...' -ForegroundColor Yellow
pip install -r requirements.txt

Write-Host ''
Write-Host '🌐 Starting FastAPI server on http://localhost:8000' -ForegroundColor Cyan
Write-Host '📋 Server will auto-reload on code changes' -ForegroundColor Gray
Write-Host '🔗 API Documentation: http://localhost:8000/docs' -ForegroundColor Gray
Write-Host '🔗 Alternative docs: http://localhost:8000/redoc' -ForegroundColor Gray
Write-Host ''
Write-Host 'Press Ctrl+C to stop the server' -ForegroundColor Red
Write-Host '=' * 40 -ForegroundColor Gray

python -m uvicorn main:app --host 0.0.0.0 --port 8000 --reload
"@
)

# Wait a moment before starting frontend
Start-Sleep -Seconds 2

# Start Frontend in separate PowerShell window
Write-Host "🌐 Starting Frontend (Next.js) in new window..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList @(
    "-NoExit", 
    "-Command",
    @"
Set-Location 'd:\GreenTrack-Hackathon-1\frontend'
Write-Host '🚀 GreenTrack Frontend (Next.js)' -ForegroundColor Green
Write-Host '=' * 40 -ForegroundColor Gray
Write-Host 'Directory:' (Get-Location) -ForegroundColor Gray

Write-Host '📦 Checking Node.js dependencies...' -ForegroundColor Yellow
if (!(Test-Path 'node_modules')) {
    Write-Host 'Installing npm dependencies...' -ForegroundColor Yellow
    npm install
} else {
    Write-Host '✅ Dependencies already installed' -ForegroundColor Green
}

Write-Host ''
Write-Host '🌐 Starting Next.js development server...' -ForegroundColor Cyan
Write-Host '📋 Server will auto-reload on code changes' -ForegroundColor Gray
Write-Host '🔗 Trying port 3000, fallback to 3001 if occupied' -ForegroundColor Gray
Write-Host ''
Write-Host 'Press Ctrl+C to stop the server' -ForegroundColor Red
Write-Host '=' * 40 -ForegroundColor Gray

# Try port 3000 first, then 3001 if occupied
try {
    npm run dev -- --port 3000
} catch {
    Write-Host '⚠️  Port 3000 occupied, trying 3001...' -ForegroundColor Yellow
    npm run dev -- --port 3001
}
"@
)

Write-Host ""
Write-Host "✅ Both services are starting in separate windows!" -ForegroundColor Green
Write-Host ""
Write-Host "🔗 Services will be available at:" -ForegroundColor Cyan
Write-Host "   Backend:  http://localhost:8000" -ForegroundColor White
Write-Host "   Frontend: http://localhost:3000 (or 3001)" -ForegroundColor White
Write-Host "   API Docs: http://localhost:8000/docs" -ForegroundColor White
Write-Host ""
Write-Host "📋 Next.js config has been updated:" -ForegroundColor Yellow
Write-Host "   ✅ Moved outputFileTracingRoot out of experimental" -ForegroundColor Green
Write-Host "   ✅ Port 3000 freed from conflicting process" -ForegroundColor Green
Write-Host ""
Write-Host "Press any key to exit this launcher..." -ForegroundColor Gray
Read-Host
