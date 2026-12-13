@echo off
chcp 65001 >nul
title Vague de backtests du bot (1m et 15m)
cd /d "%~dp0"
where node >nul 2>nul || (echo Node.js est requis : https://nodejs.org & pause & exit /b 1)
echo 1/2 - Telechargement des archives Binance 15m (2020-2022) et 1m (dec. 2020 - fev. 2021), une seule fois...
if not exist donnees\BTCUSDT-15m.csv node study\telecharger.js BTCUSDT 15m 2020 2022-12 donnees
if not exist donnees\BTCUSDT-1m.csv node study\telecharger.js BTCUSDT 1m 2020-12 2021-02 donnees
echo 2/2 - Vague de 1000 parametrages sur 7 coeurs...
node study\vague_backtest.js donnees 1000 7
echo.
echo Rapport : docs\VAGUE_BACKTEST.md
start "" notepad docs\VAGUE_BACKTEST.md
pause
