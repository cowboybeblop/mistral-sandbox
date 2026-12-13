@echo off
chcp 65001 >nul
title Terminal local
cd /d "%~dp0"
where node >nul 2>nul || (echo Node.js est requis. Installez-le depuis https://nodejs.org puis relancez ce fichier. & pause & exit /b 1)
start "Serveur du terminal (ne pas fermer)" cmd /k node "%~dp0serveur.js" 8000
timeout /t 2 /nobreak >nul
start "" http://localhost:8000/index.html
echo Le terminal s'ouvre dans votre navigateur. Pour l'arreter, fermez la fenetre Serveur du terminal.
timeout /t 5 >nul
