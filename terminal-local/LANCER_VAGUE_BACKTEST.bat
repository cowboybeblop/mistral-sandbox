@echo off
chcp 65001 >nul
title Vague de backtests du bot
cd /d "%~dp0"
where node >nul 2>nul || (echo Node.js est requis : https://nodejs.org & pause & exit /b 1)
echo 1/2 - Telechargement des archives Binance (une seule fois, quelques minutes)...
if not exist donnees\BTCUSDT-1h.csv node study\telecharger.js BTCUSDT 1h 2019 donnees
if not exist donnees\ETHUSDT-1h.csv node study\telecharger.js ETHUSDT 1h 2019 donnees
if not exist donnees\BTCUSDT-4h.csv node study\telecharger.js BTCUSDT 4h 2018 donnees
if not exist donnees\BTCUSDT-15m.csv node study\telecharger.js BTCUSDT 15m 2020 donnees
echo 2/2 - Vague de 1000 parametrages sur 7 coeurs...
node study\vague_backtest.js donnees 1000 7
echo.
echo Rapport : docs\VAGUE_BACKTEST_2021.md
start "" notepad docs\VAGUE_BACKTEST_2021.md
pause
