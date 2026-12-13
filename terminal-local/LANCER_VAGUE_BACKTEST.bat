@echo off
chcp 65001 >nul
title Vague de backtests du bot
cd /d "%~dp0"

REM ====================================================================================
REM  CHEMIN DE TES ARCHIVES : mets-le entre le = et le guillemet de fin, par exemple
REM  set "ARCHIVES=D:\Trading\archives binance"
REM  (sous-dossiers compris : zip/csv de data.binance.vision et exports .json du terminal)
REM  Laisse vide pour telecharger BTC 15m (2020-2022) et 1m (dec. 2020 - fev. 2021).
set "ARCHIVES="
REM  Nombre de coeurs du processeur a utiliser :
set "COEURS=7"
REM ====================================================================================

where node >nul 2>nul || (echo Node.js est requis : https://nodejs.org & pause & exit /b 1)
if defined ARCHIVES (
  echo 1/2 - Conversion de tes archives : %ARCHIVES%
  if exist donnees rmdir /s /q donnees
  node study\importer_archives.js "%ARCHIVES%" donnees || (echo Aucune archive de bougies reconnue dans ce dossier. & pause & exit /b 1)
) else (
  echo 1/2 - Telechargement des archives Binance 15m et 1m, une seule fois...
  if not exist donnees\BTCUSDT-15m.csv node study\telecharger.js BTCUSDT 15m 2020 2022-12 donnees
  if not exist donnees\BTCUSDT-1m.csv node study\telecharger.js BTCUSDT 1m 2020-12 2021-02 donnees
)
echo 2/2 - Vague de 1000 parametrages sur %COEURS% coeurs...
node study\vague_backtest.js donnees 1000 %COEURS%
echo.
echo Rapport : docs\VAGUE_BACKTEST.md
start "" notepad docs\VAGUE_BACKTEST.md
pause
