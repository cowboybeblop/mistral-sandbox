# Double trade Bollinger « bien placé »

Bandes 20 × 2,5. Frais 0,05 % par côté. Marchés : BTCUSDT-4h, ETHUSDT-4h, BTCUSDT-1h, ETHUSDT-1h. Placement choisi sur la calibration (avant juillet 2024), jugé après. Gains en R = ATR à l’entrée. Script : `study/bollinger_double.js`.

## 1. La continuation jusqu’au sommet (calibration)

| Marché | Épisodes | Ampleur jusqu’au sommet : médiane / moyenne (%) | idem (ATR) | 25 % / 75 % des cas (ATR) | Sommet au bout de (bougies) : médiane / moyenne | Au sommet : RSI | Volume / moyenne | Mèche côté sommet | Retour à la moyenne après le sommet (% du mouvement) |
|---|---|---|---|---|---|---|---|---|---|
| BTCUSDT-4h | 337 | 3.52 % / 6.20 % | 2.24 / 3.91 | 0.99 / 4.37 | 6 / 9.8 | 68 | 1.86 | 0.42 | 118 % |
| ETHUSDT-4h | 322 | 4.38 % / 8.19 % | 2.04 / 3.90 | 1.03 / 5.14 | 5 / 9.3 | 69 | 1.91 | 0.42 | 138 % |
| BTCUSDT-1h | 1227 | 1.53 % / 2.74 % | 1.96 / 3.48 | 0.90 / 3.96 | 5 / 8.3 | 67 | 2.11 | 0.43 | 136 % |
| ETHUSDT-1h | 1192 | 1.92 % / 3.47 % | 1.99 / 3.38 | 0.91 / 4.18 | 5 / 8.7 | 68 | 2.20 | 0.44 | 135 % |

## 2. Placement du trade retour cherché sur la calibration (1728 placements essayés)

Continuation seule — calibration : **+0.43 R** par épisode (t 6.0, 3078 épisodes) · hors échantillon : **+0.17 R** (t 1.5, 1302 épisodes).

| Rang | Placement | Déclenché | Trade retour seul (calibration) | Double trade (calibration) | Écart vs continuation (calibration) | Double trade (hors échantillon) | Écart vs continuation (hors échantillon) | Trade retour seul (hors éch.) |
|---|---|---|---|---|---|---|---|---|
| 1 | ampleur ≥ 0 ATR, volume ≥ 2×, mèche ≥ 0.5, RSI ≥ 60, bougie opposée, objectif retracement 38.2 % | 11 % | -0.04 R (t -1.6) | +0.37 R | -0.06 R (t -2.3) | +0.17 R | -0.01 R (t -0.2) | -0.04 R (t -0.9) |
| 2 | ampleur ≥ 0 ATR, volume ≥ 2×, mèche ≥ 0.5, RSI ≥ 60, bougie opposée, objectif retracement 50 % | 11 % | -0.05 R (t -1.5) | +0.37 R | -0.06 R (t -2.3) | +0.16 R | -0.01 R (t -0.4) | -0.11 R (t -1.6) |
| 3 | ampleur ≥ 2 ATR, volume ≥ 2.5×, mèche ≥ 0, RSI ≥ 0, bougie opposée, objectif retracement 38.2 % | 10 % | -0.05 R (t -1.2) | +0.35 R | -0.08 R (t -2.9) | +0.17 R | -0.01 R (t -0.3) | -0.02 R (t -0.4) |
| 4 | ampleur ≥ 0 ATR, volume ≥ 2×, mèche ≥ 0.5, RSI ≥ 0, bougie opposée, objectif retracement 50 % | 13 % | -0.03 R (t -1.2) | +0.35 R | -0.08 R (t -2.6) | +0.15 R | -0.03 R (t -0.7) | -0.09 R (t -1.6) |
| 5 | ampleur ≥ 0 ATR, volume ≥ 2×, mèche ≥ 0.5, RSI ≥ 0, bougie opposée, objectif retracement 38.2 % | 13 % | -0.03 R (t -1.5) | +0.35 R | -0.08 R (t -2.6) | +0.15 R | -0.02 R (t -0.6) | -0.03 R (t -0.9) |
| 6 | ampleur ≥ 2 ATR, volume ≥ 2.5×, mèche ≥ 0, RSI ≥ 0, bougie opposée, objectif retracement 50 % | 10 % | -0.07 R (t -1.5) | +0.35 R | -0.08 R (t -2.9) | +0.16 R | -0.01 R (t -0.5) | -0.09 R (t -1.1) |
| 7 | ampleur ≥ 1 ATR, volume ≥ 2×, mèche ≥ 0.5, RSI ≥ 0, bougie opposée, objectif retracement 50 % | 11 % | -0.04 R (t -1.2) | +0.34 R | -0.08 R (t -2.8) | +0.17 R | -0.01 R (t -0.2) | -0.10 R (t -1.6) |
| 8 | ampleur ≥ 1 ATR, volume ≥ 2×, mèche ≥ 0.5, RSI ≥ 0, bougie opposée, objectif retracement 38.2 % | 11 % | -0.04 R (t -1.5) | +0.34 R | -0.08 R (t -2.9) | +0.17 R | -0.00 R (t -0.0) | -0.04 R (t -0.9) |
| 9 | ampleur ≥ 3 ATR, volume ≥ 1.5×, mèche ≥ 0.5, RSI ≥ 0, bougie opposée, objectif retracement 38.2 % | 10 % | -0.09 R (t -2.0) | +0.34 R | -0.09 R (t -3.2) | +0.12 R | -0.06 R (t -1.5) | -0.09 R (t -1.3) |
| 10 | ampleur ≥ 0 ATR, volume ≥ 1.5×, mèche ≥ 0.5, RSI ≥ 70, bougie opposée, objectif retracement 38.2 % | 10 % | -0.10 R (t -2.2) | +0.34 R | -0.09 R (t -3.5) | +0.07 R | -0.10 R (t -2.4) | -0.05 R (t -0.7) |

Sur la calibration, **0** placements sur 1314 (déclenchés au moins une fois sur 10) font mieux que la continuation seule ; **0** ont un trade retour gagnant en moyenne.

### Le meilleur placement de la calibration, marché par marché (hors échantillon)

| Marché | Continuation seule | Double trade | Écart |
|---|---|---|---|
| BTCUSDT-4h | +0.38 R (t 0.8) | +0.40 R (t 0.9) | +0.03 R (t 0.6) |
| ETHUSDT-4h | +0.61 R (t 1.4) | +0.63 R (t 1.5) | +0.01 R (t 0.3) |
| BTCUSDT-1h | +0.05 R (t 0.3) | +0.04 R (t 0.2) | -0.02 R (t -0.3) |
| ETHUSDT-1h | +0.13 R (t 0.8) | +0.12 R (t 0.8) | -0.01 R (t -0.2) |
