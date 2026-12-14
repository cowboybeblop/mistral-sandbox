# Entrer quand les bandes commencent à se décompresser — sélection 2020-2023

Protocole figé avant le premier lancement : `DECOMPRESSION_PROTOCOLE.md`. Script : `study/decompression.js`. Bandes 20 × 2 ; longue compression = largeur dans les 20 % les plus serrées (250 dernières bougies) pendant 20 bougies ou plus. **D** = entrée au début de la décompression (la largeur augmente deux bougies de suite), dans le sens du mouvement ; **C** = entrée à la cassure qui suit la compression (référence). Frais OKX ; t hebdo = t des sommes de R par semaine.

## En bref

- **En 4h, entrer au début de la décompression marche bien sur 2020-2023**, mieux qu'attendre la cassure. La meilleure version (D-tendance) entre dès que les bandes s'écartent deux bougies de suite après au moins 20 bougies de compression, dans le sens du mouvement et de l'EMA 200, puis laisse courir avec un stop suiveur à 3 ATR. Elle fait **+0,34 R par trade** (t hebdo 2,9), chaque année positive, avec un portefeuille de +135 % et une pire baisse de 10 %, à environ 3 trades par semaine. Attendre la cassure (C-courir) fait +0,24 R avec une pire baisse de 31 %.
- **La longueur de la compression compte** : avec 10 bougies au lieu de 20, l'entrée en décompression tombe à +0,06 R.
- **En 1h, tout perd** une fois les frais payés (−0,07 à 0,00 R). Les bandes 20 × 2 en 1h ne couvrent que 20 heures : on retrouve le bruit de court terme.

## Sélection 2020-2023, top 30

| Règle | Trades | Par semaine | Gagnants | R net | R brut | t hebdo | Stop médian | Portefeuille | Pire baisse | MAR | R par année | Verdict |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| D-courir 4h | 820 | 3.9 | 39 % | **+0.23** | +0.27 | 2.3 | 6.9 % | +93 % | 16 % | 1.11 | 20 +0.07 · 21 +0.14 · 22 +0.24 · 23 +0.45 | non |
| D-moyenne 4h | 837 | 4.0 | 34 % | **+0.13** | +0.18 | 1.7 | 6.9 % | +38 % | 17 % | 0.49 | 20 +0.08 · 21 +0.04 · 22 +0.23 · 23 +0.16 | non |
| D-tendance 4h | 660 | 3.2 | 42 % | **+0.34** | +0.38 | 2.9 | 7.4 % | +135 % | 10 % | 2.28 | 20 +0.16 · 21 +0.33 · 22 +0.29 · 23 +0.56 | **retenue** |
| C-courir 4h | 820 | 3.9 | 34 % | **+0.24** | +0.32 | 1.9 | 3.8 % | +83 % | 31 % | 0.53 | 20 +0.11 · 21 +0.25 · 22 +0.18 · 23 +0.45 | non |
| D-courir 4h · 10 bougies | 2082 | 10.0 | 33 % | **+0.06** | +0.11 | 1.2 | 7.3 % | -7 % | 29 % | -0.06 | 20 -0.03 · 21 +0.08 · 22 +0.05 · 23 +0.16 | voisin |
| C-courir 4h · 10 bougies | 2031 | 9.7 | 32 % | **+0.12** | +0.19 | 1.3 | 4.2 % | +80 % | 28 % | 0.57 | 20 +0.04 · 21 +0.22 · 22 +0.09 · 23 +0.13 | voisin |
| D-courir 1h | 3436 | 16.5 | 32 % | **-0.05** | +0.04 | -1.2 | 3.2 % | -41 % | 50 % | -0.24 | 20 -0.02 · 21 -0.01 · 22 -0.05 · 23 -0.13 | non |
| D-moyenne 1h | 3487 | 16.7 | 28 % | **-0.05** | +0.05 | -1.6 | 3.2 % | -41 % | 52 % | -0.24 | 20 -0.04 · 21 +0.08 · 22 -0.09 · 23 -0.14 | non |
| D-tendance 1h | 2956 | 14.2 | 33 % | **-0.00** | +0.09 | -0.1 | 3.4 % | -14 % | 36 % | -0.10 | 20 -0.05 · 21 +0.11 · 22 -0.02 · 23 -0.05 | non |
| C-courir 1h | 3624 | 17.4 | 28 % | **-0.03** | +0.14 | -0.4 | 1.9 % | -14 % | 43 % | -0.09 | 20 +0.03 · 21 +0.08 · 22 -0.07 · 23 -0.15 | non |
| D-courir 1h · 10 bougies | 7913 | 37.9 | 32 % | **-0.07** | +0.02 | -2.3 | 3.5 % | -60 % | 68 % | -0.30 | 20 -0.07 · 21 -0.09 · 22 -0.01 · 23 -0.09 | voisin |
| C-courir 1h · 10 bougies | 8124 | 38.9 | 28 % | **-0.06** | +0.10 | -1.2 | 1.9 % | -4 % | 54 % | -0.02 | 20 -0.06 · 21 +0.03 · 22 -0.11 · 23 -0.10 | voisin |
