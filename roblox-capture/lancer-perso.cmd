@echo off
REM 2e instance independante (profil "perso") : ne touche pas a celle de Claude
cd /d "%~dp0"
npm start -- --profile=perso
