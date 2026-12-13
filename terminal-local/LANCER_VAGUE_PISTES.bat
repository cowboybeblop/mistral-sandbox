@echo off
chcp 65001 >nul
title Vague de backtests : frais limites, horizons longs, plus de voisins
cd /d "%~dp0"

REM ====================================================================================
REM  Pistes testees : frais d ordres limites (0,02 %% par cote), timeframes 15m + 1h + 4h,
REM  80, 150 et 300 voisins, tactiques scalp et swing.
REM  CHEMIN DE TES ARCHIVES (facultatif), par exemple : set "ARCHIVES=D:\Trading\archives binance"
set "ARCHIVES="
set "COEURS=7"
set "FRAIS=0.02"
REM ====================================================================================

where node >nul 2>nul || (echo Node.js est requis : https://nodejs.org & pause & exit /b 1)
if defined ARCHIVES (
  echo 1/3 - Conversion de tes archives : %ARCHIVES%
  node study\importer_archives.js "%ARCHIVES%" donnees
)
echo 2/3 - Telechargement des marches manquants (une seule fois)...
if not exist donnees\BTCUSDT-15m.csv node study\telecharger.js BTCUSDT 15m 2020 2022-12 donnees
if not exist donnees\BTCUSDT-1h.csv node study\telecharger.js BTCUSDT 1h 2019 donnees
if not exist donnees\BTCUSDT-4h.csv node study\telecharger.js BTCUSDT 4h 2018 donnees
echo 3/3 - Vague de 1000 parametrages sur %COEURS% coeurs (compter 45 min a 1 h)...
node study\vague_backtest.js donnees 1000 %COEURS% 120000 --frais=%FRAIS% --k=80,150,300 --marches=15m,1h,4h --nom=PISTES
echo.
echo Rapport : docs\VAGUE_PISTES.md
start "" notepad docs\VAGUE_PISTES.md
pause
