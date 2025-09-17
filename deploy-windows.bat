@echo off
echo ========================================
echo    GreenTrack Windows Deployment
echo ========================================
echo.

:: Set color for better visibility
color 0A

echo [1/5] Building production version...
cd frontend
call npm run build
if %errorLevel% neq 0 (
    echo Build failed!
    pause
    exit /b 1
)

echo [2/5] Creating Windows service...
cd ..
call npm install --prefix . node-windows
node windows-service.js --install

echo [3/5] Configuring Windows optimizations...
:: Configure Windows Firewall
netsh advfirewall firewall add rule name="GreenTrack Frontend" dir=in action=allow protocol=TCP localport=3000
netsh advfirewall firewall add rule name="GreenTrack Backend" dir=in action=allow protocol=TCP localport=8000

:: Windows performance optimizations
reg add "HKCU\Control Panel\Desktop" /v "MenuShowDelay" /t REG_SZ /d "0" /f
reg add "HKCU\Software\Microsoft\Windows\CurrentVersion\Explorer\Advanced" /v "EnableBalloonTips" /t REG_DWORD /d 0 /f

echo [4/5] Creating shortcuts...
:: Create desktop shortcut
powershell -Command "$WshShell = New-Object -comObject WScript.Shell; $Shortcut = $WshShell.CreateShortcut('%USERPROFILE%\Desktop\GreenTrack.lnk'); $Shortcut.TargetPath = '%CD%\start-greentrack.bat'; $Shortcut.WorkingDirectory = '%CD%'; $Shortcut.IconLocation = '%CD%\frontend\public\favicon.ico'; $Shortcut.Description = 'GreenTrack - Eco-friendly Lifestyle Tracker'; $Shortcut.Save()"

:: Create Start Menu shortcut
if not exist "%APPDATA%\Microsoft\Windows\Start Menu\Programs\GreenTrack" mkdir "%APPDATA%\Microsoft\Windows\Start Menu\Programs\GreenTrack"
powershell -Command "$WshShell = New-Object -comObject WScript.Shell; $Shortcut = $WshShell.CreateShortcut('%APPDATA%\Microsoft\Windows\Start Menu\Programs\GreenTrack\GreenTrack.lnk'); $Shortcut.TargetPath = '%CD%\start-greentrack.bat'; $Shortcut.WorkingDirectory = '%CD%'; $Shortcut.IconLocation = '%CD%\frontend\public\favicon.ico'; $Shortcut.Description = 'GreenTrack - Eco-friendly Lifestyle Tracker'; $Shortcut.Save()"

echo [5/5] Final configuration...
:: Create Windows environment file
(
echo # Windows Production Environment
echo NODE_ENV=production
echo NEXT_PUBLIC_PLATFORM=windows
echo NEXT_PUBLIC_WINDOWS_OPTIMIZATION=true
echo NEXT_PUBLIC_FLUENT_DESIGN=true
echo NEXT_PUBLIC_WINDOWS_FONTS=true
echo NEXT_PUBLIC_HIGH_DPI_SUPPORT=true
echo NEXT_PUBLIC_TOUCH_OPTIMIZATION=true
echo NEXT_PUBLIC_PERFORMANCE_MODE=auto
echo NEXT_PUBLIC_ANIMATION_LEVEL=full
echo NEXT_PUBLIC_WINDOWS_SCROLLBAR=true
echo NEXT_PUBLIC_ACCESSIBILITY=true
) > frontend\.env.production

echo.
echo ========================================
echo    Deployment Complete!
echo ========================================
echo.
echo GreenTrack has been deployed as a Windows service.
echo.
echo Features enabled:
echo ✓ Windows Fluent Design
echo ✓ Native Segoe UI fonts
echo ✓ Windows-optimized scrollbars
echo ✓ High DPI display support
echo ✓ Touch device optimization
echo ✓ Performance monitoring
echo ✓ Windows service integration
echo ✓ Desktop and Start Menu shortcuts
echo.
echo The service will start automatically on Windows boot.
echo Access GreenTrack at: http://localhost:3000
echo.
pause