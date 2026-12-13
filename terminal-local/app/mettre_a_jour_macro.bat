@echo off
cd /d "%~dp0"
set /p CLE=Colle ta cle FRED puis Entree : 
node sync_macro.js %CLE%
pause
