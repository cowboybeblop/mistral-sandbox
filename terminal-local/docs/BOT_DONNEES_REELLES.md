# Le moteur du bot sur données réelles (Binance spot)

Walk-forward du moteur (`bot_engine.js`, réglages par défaut : 40 voisins, politique optimisée sur la calibration puis jugée hors échantillon). Justesse du sens sur la période hors échantillon. Généré par `study/bot_reel.js`.

| Marché | Tactique | Frais / côté | Justesse aux 5 horizons (± IC 95 %) | 20 % les plus sûres (h1) | Hors échantillon | Contre le hasard | Validé |
|---|---|---|---|---|---|---|---|
| BTCUSDT-4h | swing (4, 8, 12, 20, 30 b.) | 0.02 % | 49.6 · 50.4 · 49.6 · 45.8 · 47.4 (± 2.3) | 53.3 % | 86 trades · -3.3 % · t -0.84 | 38 % | non |
| BTCUSDT-4h | swing (4, 8, 12, 20, 30 b.) | 0.05 % | 49.6 · 50.4 · 49.6 · 45.8 · 47.4 (± 2.3) | 53.3 % | 89 trades · 5.6 % · t 0.17 | 81 % | non |
| BTCUSDT-1h | swing (4, 8, 12, 20, 30 b.) | 0.02 % | 49.9 · 51.4 · 51.9 · 50.2 · 50.2 (± 2.1) | 53.2 % | 278 trades · -9.9 % · t -1.24 | 30 % | non |
| BTCUSDT-1h | swing (4, 8, 12, 20, 30 b.) | 0.05 % | 49.9 · 51.4 · 51.9 · 50.2 · 50.2 (± 2.1) | 53.2 % | 96 trades · -11.4 % · t -1.07 | 15 % | non |
| ETHUSDT-1h | swing (4, 8, 12, 20, 30 b.) | 0.02 % | 50.4 · 49.9 · 52.9 · 49.8 · 50.1 (± 2.1) | 50.6 % | 332 trades · -5.6 % · t 0.04 | 76 % | non |
| ETHUSDT-1h | swing (4, 8, 12, 20, 30 b.) | 0.05 % | 50.4 · 49.9 · 52.9 · 49.8 · 50.1 (± 2.1) | 50.6 % | 106 trades · -22.5 % · t -2.79 | 3 % | non |
| BTCUSDT-15m | swing (4, 8, 12, 20, 30 b.) | 0.02 % | 49.6 · 50.7 · 49.4 · 46.7 · 51.0 (± 2.1) | 48.7 % | 178 trades · -19.2 % · t -1.65 | 10 % | non |
| BTCUSDT-15m | swing (4, 8, 12, 20, 30 b.) | 0.05 % | 49.6 · 50.7 · 49.4 · 46.7 · 51.0 (± 2.1) | 48.7 % | 39 trades · -1.2 % · t 0.55 | 84 % | non |
| BTCUSDT-4h | scalp (1, 2, 3, 4, 5 b.) | 0.02 % | 50.6 · 50.0 · 51.4 · 49.5 · 51.6 (± 2.3) | 52.0 % | 449 trades · 17.0 % · t 0.26 | 80 % | non |
| BTCUSDT-4h | scalp (1, 2, 3, 4, 5 b.) | 0.05 % | 50.6 · 50.0 · 51.4 · 49.5 · 51.6 (± 2.3) | 52.0 % | 447 trades · -27.1 % · t -1.71 | 31 % | non |
| BTCUSDT-1h | scalp (1, 2, 3, 4, 5 b.) | 0.02 % | 50.9 · 49.8 · 50.1 · 49.7 · 51.9 (± 2.1) | 54.7 % | 438 trades · 0.2 % · t 0.11 | 87 % | non |
| BTCUSDT-1h | scalp (1, 2, 3, 4, 5 b.) | 0.05 % | 50.9 · 49.8 · 50.1 · 49.7 · 51.9 (± 2.1) | 54.7 % | 195 trades · -8.3 % · t -0.53 | 78 % | non |
| ETHUSDT-1h | scalp (1, 2, 3, 4, 5 b.) | 0.02 % | 51.4 · 51.2 · 49.5 · 50.3 · 52.2 (± 2.1) | 49.9 % | 58 trades · -5.9 % · t -1.55 | 8 % | non |
| ETHUSDT-1h | scalp (1, 2, 3, 4, 5 b.) | 0.05 % | 51.4 · 51.2 · 49.5 · 50.3 · 52.2 (± 2.1) | 49.9 % | 26 trades · -2.6 % · t -1.01 | 31 % | non |
| BTCUSDT-15m | scalp (1, 2, 3, 4, 5 b.) | 0.02 % | 49.8 · 49.2 · 48.9 · 50.0 · 50.1 (± 2.1) | 50.5 % | 57 trades · -10.9 % · t -1.92 | 12 % | non |
| BTCUSDT-15m | scalp (1, 2, 3, 4, 5 b.) | 0.05 % | 49.8 · 49.2 · 48.9 · 50.0 · 50.1 (± 2.1) | 50.5 % | 83 trades · -26.5 % · t -5.02 | 7 % | non |
| BTCUSDT-5m | scalp (1, 2, 3, 4, 5 b.) | 0.02 % | 49.8 · 49.9 · 50.9 · 52.0 · 50.0 (± 2.1) | 53.4 % | 33 trades · 1.8 % · t 1.85 | 96 % | non |
| BTCUSDT-5m | scalp (1, 2, 3, 4, 5 b.) | 0.05 % | 49.8 · 49.9 · 50.9 · 52.0 · 50.0 (± 2.1) | 53.4 % | 16 trades · -0.2 % · t 0.17 | 94 % | non |
