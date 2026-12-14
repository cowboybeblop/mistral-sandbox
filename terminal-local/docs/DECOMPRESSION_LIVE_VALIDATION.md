# Décompression avec entrée en direct pendant la bougie — validation 2024-2025

Protocole figé avant le premier lancement : `DECOMPRESSION_LIVE_PROTOCOLE.md`. Script : `study/decompression_live.js`. Règle D-tendance (décompression après ≥ 20 bougies de compression, sens de l’EMA 200, laisser courir), simulée sur bougies 5 min. **Direct** = entrée dès que la bougie en cours remplit les conditions ; **clôture** = entrée à la clôture de la bougie signal (référence). Frais OKX.


## En bref

- **Direct 4h passe la validation de justesse** : +0,08 R par trade (2024 +0,16, 2025 +0,01), portefeuille +17 %, pire baisse 10 %. À la clôture, sur les mêmes données : +0,07 R.

## Validation 2024-2025, top 30

| Version | Trades | Gagnants | R net | R brut | t hebdo | Avance médiane sur la clôture | Portefeuille | Pire baisse | MAR | R par année | Verdict |
|---|---|---|---|---|---|---|---|---|---|---|---|
| direct 4h | 281 | 39 % | **+0.08** | +0.12 | 0.8 | 235 min | +17 % | 10 % | 0.80 | 24 +0.16 · 25 +0.01 | **passe** |
| clôture 4h | 255 | 41 % | **+0.07** | +0.11 | 0.8 | — | +14 % | 9 % | 0.78 | 24 +0.13 · 25 +0.01 | référence |
