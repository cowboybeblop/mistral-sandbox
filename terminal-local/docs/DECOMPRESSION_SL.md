# Décompression avec stop serré sur la bande médiane — sélection 2020-2023

Protocole : `DECOMPRESSION_PROTOCOLE.md` (ajout du 14/12/2026, figé avant tout calcul). Script : `study/decompression_sl.js`. **M1** = stop initial sur la bande médiane puis stop suiveur 3 ATR ; **M2** = stop qui suit la bande médiane ; **D-tendance** = stop sur la bande opposée (référence). Bandes 20 × 2 ; longue compression = largeur dans les 20 % les plus serrées (250 dernières bougies) pendant 20 bougies ou plus. **D** = entrée au début de la décompression (la largeur augmente deux bougies de suite), dans le sens du mouvement ; **C** = entrée à la cassure qui suit la compression (référence). Frais OKX ; t hebdo = t des sommes de R par semaine.


## En bref

- **4h : le stop serré sur la bande médiane (M1, puis stop suiveur à 3 ATR) gagne beaucoup plus en 2020-2023** : portefeuille +421 % contre +135 % avec le stop sur la bande opposée, chaque année positive. Mais la pire baisse monte à 29 % (contre 10 %). Le stop médian est de 2,9 % au lieu de 7,4 %. Les R ne se comparent pas directement (l'unité est le stop) : c'est le portefeuille qui compte.
- **M2** (le stop suit la bande médiane) fait moins bien : +166 %, pire baisse 25 %.
- **1h et 15 min : le stop serré fait perdre davantage**, car les frais pèsent beaucoup plus quand le stop est étroit (15 min : −0,48 R par trade).

## Sélection 2020-2023, top 30

| Règle | Trades | Par semaine | Gagnants | R net | R brut | t hebdo | Stop médian | Portefeuille | Pire baisse | MAR | R par année | Verdict |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| D-tendance 4h | 660 | 3.2 | 42 % | **+0.34** | +0.38 | 2.9 | 7.4 % | +135 % | 10 % | 2.28 | 20 +0.16 · 21 +0.33 · 22 +0.29 · 23 +0.56 | non |
| M1 4h | 669 | 3.2 | 31 % | **+0.71** | +0.84 | 2.5 | 2.9 % | +421 % | 29 % | 1.74 | 20 +0.84 · 21 +0.72 · 22 +0.49 · 23 +0.85 | **retenue** |
| M2 4h | 678 | 3.2 | 32 % | **+0.43** | +0.55 | 2.0 | 3.0 % | +166 % | 25 % | 1.12 | 20 +0.71 · 21 +0.16 · 22 +0.30 · 23 +0.61 | non |
| D-tendance 1h | 2956 | 14.2 | 33 % | **-0.00** | +0.09 | -0.1 | 3.4 % | -14 % | 36 % | -0.10 | 20 -0.05 · 21 +0.11 · 22 -0.02 · 23 -0.05 | non |
| M1 1h | 2978 | 14.3 | 25 % | **-0.03** | +0.24 | -0.3 | 1.3 % | -44 % | 61 % | -0.22 | 20 -0.08 · 21 +0.34 · 22 -0.17 · 23 -0.19 | non |
| M2 1h | 3004 | 14.4 | 26 % | **-0.06** | +0.22 | -0.6 | 1.3 % | -21 % | 56 % | -0.10 | 20 -0.09 · 21 +0.40 · 22 -0.22 · 23 -0.31 | non |
| D-tendance 15m | 11315 | 54.2 | 28 % | **-0.15** | +0.03 | -6.0 | 1.7 % | -65 % | 68 % | -0.34 | 20 -0.10 · 21 -0.09 · 22 -0.15 · 23 -0.27 | non |
| M1 15m | 11414 | 54.7 | 20 % | **-0.48** | +0.05 | -8.9 | 0.7 % | -81 % | 81 % | -0.42 | 20 -0.42 · 21 -0.27 · 22 -0.53 · 23 -0.74 | non |
| M2 15m | 11518 | 55.2 | 20 % | **-0.48** | +0.05 | -9.9 | 0.7 % | -85 % | 85 % | -0.44 | 20 -0.43 · 21 -0.25 · 22 -0.49 · 23 -0.78 | non |
