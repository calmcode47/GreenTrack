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
start "GreenTrack Backend" cmd /c "cd /d %~dp0backend && start_backend.bat dev 8001"

REM Start frontend in a new window
echo Starting frontend server...
start "GreenTrack Frontend" cmd /c "cd /d %~dp0frontend && npm run dev"

echo Both servers are starting in separate windows!
echo - Frontend: http://localhost:8000
echo - Backend: http://localhost:8001
echo - API docs: http://localhost:8001/docs
echo.
echo Close the server windows when you're done.