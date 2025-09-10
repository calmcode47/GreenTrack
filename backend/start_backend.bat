@echo off
echo Starting GreenTrack Backend Server...
cd /d "%~dp0"
py -m uvicorn main:app --reload --port 8000
pause
