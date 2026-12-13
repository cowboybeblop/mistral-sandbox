@echo off
setlocal
cd /d "%~dp0"
powershell.exe -NoLogo -NoProfile -ExecutionPolicy Bypass -File "%~dp0ouvrir_top100_1m.ps1" %*
set "RC=%ERRORLEVEL%"
if not "%RC%"=="0" (
  echo.
  echo Le lancement a rencontre une erreur. Consulte le message ci-dessus.
  pause
)
exit /b %RC%
