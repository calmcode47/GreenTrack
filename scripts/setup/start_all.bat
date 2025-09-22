@echo off
REM start_all.bat
REM Usage:
REM   start_all.bat
REM Notes:
REM   - Starts both frontend and backend servers
REM   - Windows-specific batch script

echo Starting GreenTrack (Frontend + Backend)...

REM Start backend in a new window
echo Starting backend server...
start "GreenTrack Backend" cmd /c "cd /d %~dp0../../backend && python -m uvicorn main:app --reload --host 0.0.0.0 --port 8000"

REM Start frontend in a new window
echo Starting frontend server...
start "GreenTrack Frontend" cmd /c "cd /d %~dp0../../frontend && npm run dev"

echo Both servers are starting in separate windows!
echo.
echo Local Access:
echo - Frontend: http://localhost:3000
echo - Backend: http://localhost:8000
echo - API docs: http://localhost:8000/docs
echo.
echo Network Access (from other devices):
echo - Frontend: http://10.184.35.141:3000
echo - Backend: http://10.184.35.141:8000
echo - API docs: http://10.184.35.141:8000/docs
echo.
echo Close the server windows when you're done.