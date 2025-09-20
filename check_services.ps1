# GreenTrack Services Status Checker
Write-Host "🔍 Checking GreenTrack Services Status..." -ForegroundColor Cyan
Write-Host "=" * 50 -ForegroundColor Gray

# Check Backend (FastAPI)
Write-Host "📡 Checking Backend (FastAPI) on http://localhost:8000..." -ForegroundColor Yellow
try {
    # Check API documentation accessibility
    try {
        $docsResponse = Invoke-RestMethod -Uri "http://localhost:8000/docs" -Method Get -TimeoutSec 5
        Write-Host "✅ API Documentation: Accessible" -ForegroundColor Green
    } catch {
        Write-Host "⚠️  API Documentation: Not accessible" -ForegroundColor Yellow
    }
    $backendResponse = Invoke-RestMethod -Uri "http://localhost:8000/ping" -Method Get -TimeoutSec 5
    Write-Host "✅ Backend is running!" -ForegroundColor Green
    Write-Host "   Response: $($backendResponse | ConvertTo-Json -Compress)" -ForegroundColor Gray
    
    # Check API docs
    try {
        $null = Invoke-WebRequest -Uri "http://localhost:8000/docs" -Method Get -TimeoutSec 5
        Write-Host "✅ API Documentation accessible at http://localhost:8000/docs" -ForegroundColor Green
    } catch {
        Write-Host "⚠️  API docs may not be ready yet" -ForegroundColor Yellow
    }
} catch {
    Write-Host "❌ Backend not accessible: $($_.Exception.Message)" -ForegroundColor Red
    Write-Host "   Make sure the backend is running on port 8000" -ForegroundColor Gray
}

Write-Host ""

# Check Frontend (Next.js)
Write-Host "🌐 Checking Frontend (Next.js) on http://localhost:3000..." -ForegroundColor Yellow
try {
    $frontendResponse = Invoke-WebRequest -Uri "http://localhost:3000" -Method Get -TimeoutSec 5
    if ($frontendResponse.StatusCode -eq 200) {
        Write-Host "✅ Frontend is running!" -ForegroundColor Green
        Write-Host "   Status: $($frontendResponse.StatusCode) $($frontendResponse.StatusDescription)" -ForegroundColor Gray
    }
} catch {
    Write-Host "⚠️  Frontend not accessible on port 3000, trying 3001..." -ForegroundColor Yellow
    try {
        $frontendResponse = Invoke-WebRequest -Uri "http://localhost:3001" -Method Get -TimeoutSec 5
        if ($frontendResponse.StatusCode -eq 200) {
            Write-Host "✅ Frontend is running on port 3001!" -ForegroundColor Green
            Write-Host "   Status: $($frontendResponse.StatusCode) $($frontendResponse.StatusDescription)" -ForegroundColor Gray
        }
    } catch {
        Write-Host "❌ Frontend not accessible on ports 3000 or 3001" -ForegroundColor Red
        Write-Host "   Error: $($_.Exception.Message)" -ForegroundColor Gray
    }
}

Write-Host ""

# Check ports
Write-Host "🔌 Checking port usage..." -ForegroundColor Yellow
$port8000 = netstat -ano | Select-String ":8000.*LISTENING"
$port3000 = netstat -ano | Select-String ":3000.*LISTENING"
$port3001 = netstat -ano | Select-String ":3001.*LISTENING"

if ($port8000) {
    Write-Host "✅ Port 8000 (Backend): In use" -ForegroundColor Green
} else {
    Write-Host "❌ Port 8000 (Backend): Not in use" -ForegroundColor Red
}

if ($port3000) {
    Write-Host "✅ Port 3000 (Frontend): In use" -ForegroundColor Green
} elseif ($port3001) {
    Write-Host "✅ Port 3001 (Frontend): In use" -ForegroundColor Green
} else {
    Write-Host "❌ Ports 3000/3001 (Frontend): Not in use" -ForegroundColor Red
}

Write-Host ""
Write-Host "🔗 Service URLs:" -ForegroundColor Cyan
Write-Host "   Backend API: http://localhost:8000" -ForegroundColor White
Write-Host "   API Docs: http://localhost:8000/docs" -ForegroundColor White
Write-Host "   Frontend: http://localhost:3000 (or 3001)" -ForegroundColor White

Write-Host ""
Write-Host "📋 Recent fixes applied:" -ForegroundColor Yellow
Write-Host "   ✅ Fixed asynccontextmanager import in main.py" -ForegroundColor Green
Write-Host "   ✅ Updated Next.js config (moved outputFileTracingRoot)" -ForegroundColor Green
Write-Host "   ✅ Freed port 3000 from conflicting process" -ForegroundColor Green
Write-Host "   ✅ Modern OTLP tracing configuration" -ForegroundColor Green

Write-Host ""
Write-Host "Press any key to exit..." -ForegroundColor Gray
$null = Read-Host
