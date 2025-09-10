Write-Host "Starting GreenTrack Backend Server..." -ForegroundColor Green
Set-Location $PSScriptRoot
py -m uvicorn main:app --reload --port 8000
