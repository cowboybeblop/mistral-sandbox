# Décompression avec entrée en direct pendant la bougie — test final (n° 31-100)

Protocole figé avant le premier lancement : `DECOMPRESSION_LIVE_PROTOCOLE.md`. Script : `study/decompression_live.js`. Règle D-tendance (décompression après ≥ 20 bougies de compression, sens de l’EMA 200, laisser courir), simulée sur bougies 5 min. **Direct** = entrée dès que la bougie en cours remplit les conditions ; **clôture** = entrée à la clôture de la bougie signal (référence). Frais OKX.


## En bref

- **Direct 4h échoue au test final** (cryptos n° 31-100, 2024-2026) : **0,00 R** par trade sur 873 trades (2024 +0,09, 2025 −0,08, 2026 +0,01). Le portefeuille finit à +22 % (pire baisse 17 %), mais sans avantage par trade. À la clôture, c'est la même chose (0,00 R).
- **Conclusion : entrer en direct n'apporte rien à la décompression.** Et la décompression elle-même ne garde plus d'avantage net hors de 2020-2023.

## Test final n° 31-100, 2024-2026

| Version | Trades | Gagnants | R net | R brut | t hebdo | Avance médiane sur la clôture | Portefeuille | Pire baisse | MAR | R par année | Verdict |
|---|---|---|---|---|---|---|---|---|---|---|---|
| direct 4h | 873 | 35 % | **-0.00** | +0.05 | -0.0 | 235 min | +22 % | 17 % | 0.42 | 24 +0.09 · 25 -0.08 · 26 +0.01 | échoue |
| clôture 4h | 790 | 37 % | **-0.00** | +0.04 | -0.0 | — | +32 % | 15 % | 0.63 | 24 +0.04 · 25 -0.04 · 26 -0.00 | référence |
