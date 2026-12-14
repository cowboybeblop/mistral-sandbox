# Décompression avec stop serré sur la bande médiane — test final

Protocole : `DECOMPRESSION_PROTOCOLE.md` (ajout du 14/12/2026, figé avant tout calcul). Script : `study/decompression_sl.js`. **M1** = stop initial sur la bande médiane puis stop suiveur 3 ATR ; **M2** = stop qui suit la bande médiane ; **D-tendance** = stop sur la bande opposée (référence). Bandes 20 × 2 ; longue compression = largeur dans les 20 % les plus serrées (250 dernières bougies) pendant 20 bougies ou plus. **D** = entrée au début de la décompression (la largeur augmente deux bougies de suite), dans le sens du mouvement ; **C** = entrée à la cassure qui suit la compression (référence). Frais OKX ; t hebdo = t des sommes de R par semaine.


## En bref

- **M1 4h échoue au test final.** Top 30 2026 : +0,29 R par trade mais portefeuille 0 % (pire baisse 27 %), parce que les pertes s'enchaînent avant les rares gros gains. N° 31-100 : 0,00 R, portefeuille −30 % (pire baisse 57 %).
- Le stop serré amplifie le résultat dans les deux sens : très bon en 2020-2023, fragile ensuite.

## Test final 2026, top 30

| Règle | Trades | Par semaine | Gagnants | R net | R brut | t hebdo | Stop médian | Portefeuille | Pire baisse | MAR | R par année | Verdict |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| M1 4h | 151 | 2.9 | 26 % | **+0.29** | +0.44 | 0.5 | 2.1 % | -0 % | 27 % | -0.00 | 26 +0.29 | échoue |

## Test final n° 31-100, 2024-2026

| Règle | Trades | Par semaine | Gagnants | R net | R brut | t hebdo | Stop médian | Portefeuille | Pire baisse | MAR | R par année | Verdict |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| M1 4h | 889 | 5.7 | 26 % | **-0.00** | +0.13 | -0.0 | 2.9 % | -30 % | 57 % | -0.20 | 24 +0.38 · 25 -0.11 · 26 -0.27 | échoue |
