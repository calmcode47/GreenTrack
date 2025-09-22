; GreenTrack Windows Installer Script (NSIS)
; This creates a professional Windows installer for GreenTrack

!define APPNAME "GreenTrack"
!define COMPANYNAME "GreenTrack Team"
!define DESCRIPTION "Eco-friendly Lifestyle & Carbon Footprint Tracker"
!define VERSIONMAJOR 1
!define VERSIONMINOR 0
!define VERSIONBUILD 0
!define HELPURL "https://github.com/Mayank9877973895/GreenTrack-Hackathon"
!define UPDATEURL "https://github.com/Mayank9877973895/GreenTrack-Hackathon/releases"
!define ABOUTURL "https://github.com/Mayank9877973895/GreenTrack-Hackathon"
!define INSTALLSIZE 500000 ; Estimate in KB

RequestExecutionLevel admin
InstallDir "$PROGRAMFILES64\${APPNAME}"
LicenseData "LICENSE"
Name "${APPNAME}"
Icon "frontend\public\favicon.ico"
outFile "GreenTrack-Windows-Installer.exe"

!include LogicLib.nsh
!include WinVer.nsh

page license
page directory
page instfiles

!macro VerifyUserIsAdmin
UserInfo::GetAccountType
pop $0
${If} $0 != "admin"
    messageBox mb_iconstop "Administrator rights required!"
    setErrorLevel 740
    quit
${EndIf}
!macroend

function .onInit
    setShellVarContext all
    !insertmacro VerifyUserIsAdmin
functionEnd

section "install"
    # Files for the install directory - to build the installer, these should be in the same directory as the install script (this file)
    setOutPath $INSTDIR
    
    # Program files
    file /r "frontend"
    file /r "backend"
    file "package.json"
    file "README.md"
    file "WINDOWS_SETUP_README.md"
    file "start-greentrack.bat"
    file "start-greentrack.ps1"
    file "windows-setup.bat"
    file "windows-setup.ps1"
    
    # Create start menu shortcuts
    createDirectory "$SMPROGRAMS\${APPNAME}"
    createShortCut "$SMPROGRAMS\${APPNAME}\${APPNAME}.lnk" "$INSTDIR\start-greentrack.bat" "" "$INSTDIR\frontend\public\favicon.ico"
    createShortCut "$SMPROGRAMS\${APPNAME}\Uninstall ${APPNAME}.lnk" "$INSTDIR\uninstall.exe" "" ""
    createShortCut "$SMPROGRAMS\${APPNAME}\${APPNAME} Documentation.lnk" "$INSTDIR\WINDOWS_SETUP_README.md" "" ""
    
    # Create desktop shortcut
    createShortCut "$DESKTOP\${APPNAME}.lnk" "$INSTDIR\start-greentrack.bat" "" "$INSTDIR\frontend\public\favicon.ico"
    
    # Registry information for add/remove programs
    WriteRegStr HKLM "Software\Microsoft\Windows\CurrentVersion\Uninstall\${APPNAME}" "DisplayName" "${APPNAME} - ${DESCRIPTION}"
    WriteRegStr HKLM "Software\Microsoft\Windows\CurrentVersion\Uninstall\${APPNAME}" "UninstallString" "$\"$INSTDIR\uninstall.exe$\""
    WriteRegStr HKLM "Software\Microsoft\Windows\CurrentVersion\Uninstall\${APPNAME}" "QuietUninstallString" "$\"$INSTDIR\uninstall.exe$\" /S"
    WriteRegStr HKLM "Software\Microsoft\Windows\CurrentVersion\Uninstall\${APPNAME}" "InstallLocation" "$\"$INSTDIR$\""
    WriteRegStr HKLM "Software\Microsoft\Windows\CurrentVersion\Uninstall\${APPNAME}" "DisplayIcon" "$\"$INSTDIR\frontend\public\favicon.ico$\""
    WriteRegStr HKLM "Software\Microsoft\Windows\CurrentVersion\Uninstall\${APPNAME}" "Publisher" "${COMPANYNAME}"
    WriteRegStr HKLM "Software\Microsoft\Windows\CurrentVersion\Uninstall\${APPNAME}" "HelpLink" "${HELPURL}"
    WriteRegStr HKLM "Software\Microsoft\Windows\CurrentVersion\Uninstall\${APPNAME}" "URLUpdateInfo" "${UPDATEURL}"
    WriteRegStr HKLM "Software\Microsoft\Windows\CurrentVersion\Uninstall\${APPNAME}" "URLInfoAbout" "${ABOUTURL}"
    WriteRegStr HKLM "Software\Microsoft\Windows\CurrentVersion\Uninstall\${APPNAME}" "DisplayVersion" "${VERSIONMAJOR}.${VERSIONMINOR}.${VERSIONBUILD}"
    WriteRegDWORD HKLM "Software\Microsoft\Windows\CurrentVersion\Uninstall\${APPNAME}" "VersionMajor" ${VERSIONMAJOR}
    WriteRegDWORD HKLM "Software\Microsoft\Windows\CurrentVersion\Uninstall\${APPNAME}" "VersionMinor" ${VERSIONMINOR}
    WriteRegDWORD HKLM "Software\Microsoft\Windows\CurrentVersion\Uninstall\${APPNAME}" "NoModify" 1
    WriteRegDWORD HKLM "Software\Microsoft\Windows\CurrentVersion\Uninstall\${APPNAME}" "NoRepair" 1
    WriteRegDWORD HKLM "Software\Microsoft\Windows\CurrentVersion\Uninstall\${APPNAME}" "EstimatedSize" ${INSTALLSIZE}
    
    # Configure Windows Firewall
    ExecWait 'netsh advfirewall firewall add rule name="GreenTrack Frontend" dir=in action=allow protocol=TCP localport=3000'
    ExecWait 'netsh advfirewall firewall add rule name="GreenTrack Backend" dir=in action=allow protocol=TCP localport=8000'
    
    # Create uninstaller
    writeUninstaller "$INSTDIR\uninstall.exe"
    
    # Install dependencies if needed
    MessageBox MB_YESNO "Would you like to install Node.js and other dependencies automatically?" IDNO skip_deps
    ExecWait '"$INSTDIR\windows-setup.bat"'
    skip_deps:
    
sectionEnd

# Uninstaller
function un.onInit
    SetShellVarContext all
    MessageBox MB_OKCANCEL "Permanently remove ${APPNAME} and all of its components?" IDOK next
        Abort
    next:
    !insertmacro VerifyUserIsAdmin
functionEnd

section "uninstall"
    # Stop any running processes
    ExecWait 'taskkill /f /im node.exe'
    ExecWait 'taskkill /f /im python.exe'
    
    # Remove firewall rules
    ExecWait 'netsh advfirewall firewall delete rule name="GreenTrack Frontend"'
    ExecWait 'netsh advfirewall firewall delete rule name="GreenTrack Backend"'
    
    # Remove Start Menu launcher
    delete "$SMPROGRAMS\${APPNAME}\${APPNAME}.lnk"
    delete "$SMPROGRAMS\${APPNAME}\Uninstall ${APPNAME}.lnk"
    delete "$SMPROGRAMS\${APPNAME}\${APPNAME} Documentation.lnk"
    rmDir "$SMPROGRAMS\${APPNAME}"
    
    # Remove desktop shortcut
    delete "$DESKTOP\${APPNAME}.lnk"
    
    # Remove files
    rmDir /r "$INSTDIR\frontend"
    rmDir /r "$INSTDIR\backend"
    delete "$INSTDIR\package.json"
    delete "$INSTDIR\README.md"
    delete "$INSTDIR\WINDOWS_SETUP_README.md"
    delete "$INSTDIR\start-greentrack.bat"
    delete "$INSTDIR\start-greentrack.ps1"
    delete "$INSTDIR\windows-setup.bat"
    delete "$INSTDIR\windows-setup.ps1"
    delete "$INSTDIR\uninstall.exe"
    
    # Try to remove the install directory - this will only happen if it is empty
    rmDir "$INSTDIR"
    
    # Remove uninstaller information from the registry
    DeleteRegKey HKLM "Software\Microsoft\Windows\CurrentVersion\Uninstall\${APPNAME}"
sectionEnd