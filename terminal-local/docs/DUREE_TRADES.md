# Durée maximale des trades multipliée

16/12/2026, `study/duree_trades.js`. Stratégies du bot (top 30, puis n° 31-100), durée maximale × 1 à × 4 en 15 min et × 2 en 4h et en 1h, avec trois barèmes de frais (docs/FRAIS_NIVEAUX.md). Chaque case : R moyen par trade · portefeuille (pire baisse), risque 0,75 %, 5 positions, levier 3. Exploration : pas de protocole fixé d'avance.

### 15m, frais : comptant (actuel)

| Durée max | 2020-2023 | 2024-2025 | 2026 | n° 31-100 |
|---|---|---|---|---|
| × 1 (81 bougies) | -0.04 R · +21 % (48 %) | -0.02 R · -51 % (52 %) | -0.09 R · -37 % (51 %) | -0.08 R · -77 % (77 %) |
| × 2 (162 bougies) | -0.07 R · -14 % (61 %) | +0.02 R · -42 % (45 %) | -0.04 R · -35 % (60 %) | -0.05 R · -73 % (74 %) |
| × 3 (243 bougies) | -0.08 R · -17 % (61 %) | +0.01 R · -44 % (44 %) | -0.01 R · -31 % (55 %) | -0.07 R · -77 % (77 %) |
| × 4 (324 bougies) | -0.08 R · -20 % (59 %) | +0.01 R · -48 % (48 %) | -0.02 R · -32 % (57 %) | -0.08 R · -76 % (77 %) |

### 15m, frais : perpétuels, ordre au marché

| Durée max | 2020-2023 | 2024-2025 | 2026 | n° 31-100 |
|---|---|---|---|---|
| × 1 (81 bougies) | -0.00 R · +98 % (41 %) | +0.03 R · -28 % (35 %) | -0.04 R · -17 % (41 %) | -0.04 R · -69 % (70 %) |
| × 2 (162 bougies) | -0.03 R · +24 % (56 %) | +0.07 R · -15 % (31 %) | +0.02 R · -17 % (53 %) | -0.01 R · -64 % (67 %) |
| × 3 (243 bougies) | -0.04 R · +19 % (55 %) | +0.06 R · -16 % (33 %) | +0.05 R · -12 % (47 %) | -0.03 R · -69 % (70 %) |
| × 4 (324 bougies) | -0.04 R · +16 % (52 %) | +0.05 R · -22 % (34 %) | +0.04 R · -14 % (49 %) | -0.04 R · -69 % (69 %) |

### 15m, frais : perpétuels, ordre limite

| Durée max | 2020-2023 | 2024-2025 | 2026 | n° 31-100 |
|---|---|---|---|---|
| × 1 (81 bougies) | +0.04 R · +272 % (36 %) | +0.07 R · +13 % (27 %) | +0.02 R · +11 % (29 %) | +0.02 R · -39 % (50 %) |
| × 2 (162 bougies) | +0.01 R · +102 % (51 %) | +0.11 R · +30 % (28 %) | +0.07 R · +8 % (43 %) | +0.05 R · -30 % (53 %) |
| × 3 (243 bougies) | +0.00 R · +94 % (49 %) | +0.10 R · +30 % (28 %) | +0.10 R · +15 % (36 %) | +0.03 R · -41 % (57 %) |
| × 4 (324 bougies) | -0.00 R · +88 % (46 %) | +0.09 R · +20 % (28 %) | +0.09 R · +12 % (39 %) | +0.02 R · -42 % (57 %) |

15m — durée moyenne d'un trade et part des sorties à la durée maximale (2024-2025) : × 1 : 53 bougies, 40 % ; × 2 : 71 bougies, 11 % ; × 3 : 75 bougies, 2 % ; × 4 : 76 bougies, 0 %

### 4h, frais : comptant (actuel)

| Durée max | 2020-2023 | 2024-2025 | 2026 | n° 31-100 |
|---|---|---|---|---|
| × 1 (40 bougies) | +0.31 R · +168 % (18 %) | +0.34 R · +90 % (20 %) | +0.58 R · +65 % (7 %) | -0.04 R · +33 % (17 %) |
| × 2 (80 bougies) | +0.30 R · +210 % (21 %) | +0.36 R · +107 % (18 %) | +0.60 R · +71 % (7 %) | -0.03 R · +32 % (22 %) |

### 4h, frais : perpétuels, ordre au marché

| Durée max | 2020-2023 | 2024-2025 | 2026 | n° 31-100 |
|---|---|---|---|---|
| × 1 (40 bougies) | +0.32 R · +186 % (17 %) | +0.36 R · +96 % (19 %) | +0.60 R · +68 % (7 %) | -0.03 R · +42 % (16 %) |
| × 2 (80 bougies) | +0.31 R · +229 % (20 %) | +0.38 R · +114 % (17 %) | +0.62 R · +74 % (6 %) | -0.02 R · +39 % (21 %) |

### 4h, frais : perpétuels, ordre limite

| Durée max | 2020-2023 | 2024-2025 | 2026 | n° 31-100 |
|---|---|---|---|---|
| × 1 (40 bougies) | +0.34 R · +206 % (16 %) | +0.38 R · +102 % (18 %) | +0.63 R · +72 % (6 %) | -0.00 R · +56 % (15 %) |
| × 2 (80 bougies) | +0.33 R · +250 % (19 %) | +0.40 R · +120 % (16 %) | +0.64 R · +77 % (6 %) | +0.01 R · +52 % (20 %) |

4h — durée moyenne d'un trade et part des sorties à la durée maximale (2024-2025) : × 1 : 25 bougies, 41 % ; × 2 : 34 bougies, 9 %

### 1h, frais : comptant (actuel)

| Durée max | 2020-2023 | 2024-2025 | 2026 | n° 31-100 |
|---|---|---|---|---|
| × 1 (160 bougies) | +0.55 R · +231 % (16 %) | +0.24 R · +27 % (17 %) | +0.73 R · +62 % (6 %) | +0.07 R · +24 % (26 %) |
| × 2 (320 bougies) | +0.49 R · +191 % (17 %) | +0.26 R · +25 % (14 %) | +0.70 R · +57 % (9 %) | +0.02 R · -8 % (33 %) |

### 1h, frais : perpétuels, ordre au marché

| Durée max | 2020-2023 | 2024-2025 | 2026 | n° 31-100 |
|---|---|---|---|---|
| × 1 (160 bougies) | +0.57 R · +245 % (15 %) | +0.26 R · +30 % (16 %) | +0.75 R · +64 % (6 %) | +0.09 R · +31 % (24 %) |
| × 2 (320 bougies) | +0.50 R · +203 % (16 %) | +0.28 R · +28 % (13 %) | +0.73 R · +60 % (9 %) | +0.04 R · -3 % (32 %) |

### 1h, frais : perpétuels, ordre limite

| Durée max | 2020-2023 | 2024-2025 | 2026 | n° 31-100 |
|---|---|---|---|---|
| × 1 (160 bougies) | +0.59 R · +261 % (14 %) | +0.27 R · +33 % (15 %) | +0.78 R · +67 % (6 %) | +0.12 R · +44 % (21 %) |
| × 2 (320 bougies) | +0.52 R · +216 % (16 %) | +0.30 R · +31 % (13 %) | +0.75 R · +62 % (8 %) | +0.07 R · +6 % (29 %) |

1h — durée moyenne d'un trade et part des sorties à la durée maximale (2024-2025) : × 1 : 89 bougies, 31 % ; × 2 : 114 bougies, 8 %

## Lecture

- **15 min** : doubler la durée améliore un peu le R par trade sur 2024-2025 et 2026 (au comptant : −0,02 → +0,02 R et −0,09 → −0,04 R), parce que 40 % des trades sortaient à la durée maximale (11 % avec × 2). Mais le portefeuille reste perdant au comptant (−42 % et −35 %), la pire baisse monte et 2020-2023 se dégrade (+21 % → −14 %). Au-delà de × 2, plus rien ne change : presque plus aucun trade n'atteint la limite. Avec des ordres limites sur perpétuels, × 2 ou × 3 donnent +30 % sur 2024-2025 (au lieu de +13 %), mais 2020-2023 baisse (+272 % → +102 %).
- **4h** : × 2 (80 bougies, environ 13 jours) fait un peu mieux sur trois périodes : +210 % au lieu de +168 % (2020-2023), +107 % au lieu de +90 % (2024-2025), +71 % au lieu de +65 % (2026), à peu près pareil sur les n° 31-100 (+32 % au lieu de +33 %), avec une pire baisse plus forte de 3 à 5 points (sauf en 2024-2025). Écart faible par trade (±0,02 R), à confirmer avant de changer le bot.
- **1h** : × 2 fait moins bien partout sauf 2024-2025.
