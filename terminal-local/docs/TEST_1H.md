# La stratégie actuelle en 1h

BTC + top 30 de chaque année (103 cryptos), bougies 1h 2020-2026, frais OKX. Portefeuille : 10 000 $ au départ de chaque période, risque 0,75 %, 5 positions, levier 3. Script : `study/test_1h.js`.

## En bref

- **Avec les mêmes réglages qu’en 4h, la stratégie ne marche pas en 1h** : environ 0 R par trade sur les trois périodes, −49 % en portefeuille depuis juillet 2024. Une bande 65 en 1h ne couvre que 2,7 jours, donc on attrape surtout du bruit.
- **En adaptant les réglages à la même durée** (bandes 260 × 2,9 et 160 bougies max, soit l’équivalent exact du 4h), on retrouve un peu de l’avantage : +0,28 / +0,08 / +0,19 R par trade, +29 % depuis juillet 2024. Mais c’est **moins bien qu’en 4h** (+0,27 / +0,20 / +0,53 R, +140 %), avec une pire baisse de 50 %. C’est le même signal vu de plus près, avec plus de bruit et plus de frais.
- Sans les filtres, ou avec l’ancien réglage 20 × 2,5, la 1h perd.

**Conclusion : on reste en 4h.** La 1h n’apporte rien de plus à cette stratégie.

| Variante | Avant juillet 2024 | Juillet 2024 → déc. 2025 | 2026 | Stop médian | Frais en R | Portefeuille juillet 2024 → nov. 2026 | Portefeuille 2026 |
|---|---|---|---|---|---|---|---|
| Mêmes réglages qu’en 4h : 65 × 2,9 + 3 filtres, 40 bougies (40 h) | +0.03 R <small>(t 0.9, 3304)</small> | +0.00 R <small>(t 0.0, 1213)</small> | -0.04 R <small>(t -0.5, 700)</small> | 3.0 % | 0.08 R | -49 % · baisse 68 % | -14 % · baisse 43 % |
| Équivalent en durée : 260 × 2,9 + 3 filtres, 160 bougies (= 40 bougies 4h) | +0.28 R <small>(t 2.1, 1111)</small> | +0.08 R <small>(t 0.5, 379)</small> | +0.19 R <small>(t 0.9, 215)</small> | 3.3 % | 0.07 R | +29 % · baisse 50 % | +30 % · baisse 22 % |
| 65 × 2,9 sans filtre | -0.01 R <small>(t -0.4, 9808)</small> | +0.10 R <small>(t 2.6, 3034)</small> | -0.10 R <small>(t -2.2, 2053)</small> | 3.2 % | 0.08 R | -66 % · baisse 77 % | -55 % · baisse 67 % |
| 20 × 2,5 sans filtre (d’origine) | -0.07 R <small>(t -7.2, 27186)</small> | -0.05 R <small>(t -3.2, 8623)</small> | -0.09 R <small>(t -3.8, 5565)</small> | 2.8 % | 0.09 R | -100 % · baisse 100 % | -92 % · baisse 94 % |
| 65 × 2,9 + 3 filtres, 80 bougies max | +0.05 R <small>(t 1.2, 3275)</small> | +0.05 R <small>(t 0.7, 1201)</small> | +0.04 R <small>(t 0.3, 692)</small> | 2.9 % | 0.08 R | -21 % · baisse 62 % | +2 % · baisse 45 % |

*Pour comparer, en 4h (docs/AUTOCRITIQUE_CASSURES_2.md) : +0,27 / +0,20 / +0,53 R par trade ; portefeuille juillet 2024 → novembre 2026 +140 %, 2026 +64 %.*
