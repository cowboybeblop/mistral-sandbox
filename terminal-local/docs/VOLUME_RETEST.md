# Retest du filtre de volume (× la moyenne des 24 bougies précédentes)

Script : `study/volume_retest.js`. Stratégies du bot (4h : 65 × 2,9 ; 1h : 260 × 2,9) avec tous leurs autres filtres ; seul le seuil de volume change. Frais OKX. Portefeuille 10 000 $, risque 0,75 %, 5 positions, levier 3. Cellule : R moyen par trade · nombre de trades · portefeuille (pire baisse). **En gras** : le réglage actuel du bot.

## En bref

- **La règle** : une cassure n'est prise que si le volume de la bougie de cassure dépasse k fois le volume moyen des 24 bougies précédentes. Le bot l'applique en 1h avec k = 2 (`AUTOCRITIQUE_1H.md`). Il ne l'applique pas en 4h.
- **1h : la règle tient, sur un plateau.** Avec un seuil de 1,5 à 2,5 ×, les résultats sont meilleurs que sans filtre sur les 4 ensembles. Sans filtre : +159 % / +24 % / +55 % / +11 %. Avec 2 × : +231 % / +27 % / +62 % / +24 %. Le seuil de 1,5 × fait aussi bien ou mieux sur 3 ensembles sur 4 (+246 % / +44 % / +55 % / +34 %). La différence avec 2 × reste dans le bruit, et toutes ces années ont déjà été vues : ce n'est pas une raison de changer. Plus le seuil monte, plus le R par trade augmente, mais il reste moins de trades : à 3 ×, le portefeuille baisse.
- **4h : le filtre ne tient pas.** Il améliore 2020-2025 (2 × : +0,58 R au lieu de +0,31 en 2020-2023), mais il dégrade nettement 2026 (+0,24 R au lieu de +0,58 ; portefeuille +13 % au lieu de +65 %). Ne pas l'utiliser en 4h, comme le fait déjà le bot.
- **Cryptos n° 31-100** : quel que soit le seuil, la cassure n'y a presque pas d'avantage (de −0,09 à +0,08 R par trade).

## 1h

| Volume minimum | Top 30, 2020-2023 | Top 30, 2024-2025 | Top 30, 2026 | N° 31-100, 2024-2026 |
|---|---|---|---|---|
| aucun | +0.31 · 601 · +159 % (23 %) | +0.19 · 312 · +24 % (24 %) | +0.54 · 131 · +55 % (8 %) | +0.06 · 1075 · +11 % (23 %) |
| ≥ 1.5 × | +0.45 · 487 · +246 % (17 %) | +0.29 · 235 · +44 % (17 %) | +0.53 · 110 · +55 % (7 %) | +0.08 · 849 · +34 % (22 %) |
| **≥ 2 ×** (actuel) | +0.55 · 348 · +231 % (16 %) | +0.24 · 181 · +27 % (17 %) | +0.73 · 93 · +62 % (6 %) | +0.07 · 653 · +24 % (26 %) |
| ≥ 2.5 × | +0.58 · 220 · +118 % (18 %) | +0.15 · 119 · +10 % (19 %) | +0.79 · 71 · +48 % (6 %) | +0.05 · 467 · +9 % (19 %) |
| ≥ 3 × | +0.78 · 126 · +85 % (9 %) | +0.15 · 86 · +6 % (15 %) | +0.90 · 53 · +41 % (3 %) | +0.01 · 320 · -3 % (16 %) |

## 4h

| Volume minimum | Top 30, 2020-2023 | Top 30, 2024-2025 | Top 30, 2026 | N° 31-100, 2024-2026 |
|---|---|---|---|---|
| **aucun** (actuel) | +0.31 · 633 · +168 % (18 %) | +0.34 · 309 · +90 % (20 %) | +0.58 · 138 · +65 % (7 %) | -0.04 · 988 · +33 % (17 %) |
| ≥ 1.5 × | +0.35 · 498 · +190 % (17 %) | +0.46 · 251 · +87 % (21 %) | +0.41 · 119 · +34 % (6 %) | -0.01 · 785 · +32 % (20 %) |
| ≥ 2 × | +0.58 · 341 · +218 % (14 %) | +0.57 · 196 · +90 % (21 %) | +0.24 · 94 · +13 % (7 %) | +0.00 · 578 · +22 % (22 %) |
| ≥ 2.5 × | +0.45 · 207 · +77 % (12 %) | +0.60 · 136 · +65 % (21 %) | +0.14 · 64 · +5 % (6 %) | -0.09 · 395 · -11 % (26 %) |
| ≥ 3 × | +0.66 · 115 · +60 % (7 %) | +0.21 · 76 · +12 % (13 %) | +0.17 · 33 · +5 % (5 %) | -0.21 · 256 · -24 % (29 %) |

## Complément 14/12 : le volume en 15 min, et le blocage de première cassure en 4h

Script : `study/volume_15m_retest.js`. Réglage 15 min du site (130 × 2,9, stop 2 ATR, 81 bougies max, sans blocage de première cassure). Frais OKX compris. Portefeuille 10 000 $, risque 0,75 %, 5 positions, levier 3 ; entre parenthèses la pire baisse.

| 15 min, volume minimum | 2020-2023 | 2024-2025 | 2026 | n° 31-100 (2024-2026) |
|---|---|---|---|---|
| aucun | −0,05 R · 6853 tr · −33 % (62 %) | −0,03 R · 3765 tr · −58 % (60 %) | −0,13 R · 1528 tr · −59 % (65 %) | −0,07 R · 11753 tr · −83 % (83 %) |
| ≥ 1,5 × | −0,03 R · 5737 tr · +11 % (56 %) | −0,01 R · 3251 tr · −46 % (49 %) | −0,06 R · 1232 tr · −37 % (51 %) | −0,08 R · 9330 tr · −80 % (80 %) |
| ≥ 2 × (site) | −0,04 R · 4536 tr · +21 % (48 %) | −0,02 R · 2671 tr · −51 % (52 %) | −0,09 R · 991 tr · −37 % (51 %) | −0,08 R · 7357 tr · −77 % (77 %) |
| ≥ 2,5 × | −0,03 R · 3361 tr · −0 % (51 %) | +0,01 R · 1978 tr · −34 % (38 %) | −0,15 R · 725 tr · −51 % (60 %) | −0,08 R · 5464 tr · −76 % (76 %) |
| ≥ 3 × | −0,02 R · 2236 tr · −17 % (42 %) | −0,01 R · 1381 tr · −24 % (35 %) | −0,13 R · 529 tr · −38 % (51 %) | −0,08 R · 3745 tr · −51 % (58 %) |

Aucun seuil ne rend le 15 min gagnant. Le filtre de volume réduit surtout le nombre de trades, donc les pertes ; sans filtre c'est le pire. On garde 2 ×.

| 4h, blocage de première cassure | 2020-2023 | 2024-2025 | 2026 | n° 31-100 (2024-2026) |
|---|---|---|---|---|
| aucun blocage | +0,27 R · 806 tr · +243 % (19 %) | +0,22 R · 360 tr · +72 % (22 %) | +0,53 R · 161 tr · +67 % (6 %) | −0,08 R · 1150 tr · −2 % (22 %) |
| 25 bougies (site) | +0,31 R · 633 tr · +168 % (18 %) | +0,34 R · 309 tr · +90 % (20 %) | +0,58 R · 138 tr · +65 % (7 %) | −0,04 R · 988 tr · +33 % (17 %) |

En 4h il n'y a pas de règle de volume (le bot tourne sans). Le blocage de 25 bougies est meilleur par trade sur toutes les périodes, et en portefeuille sauf 2020-2023 : on le garde.
