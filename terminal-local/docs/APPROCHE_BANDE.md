# Quand le prix arrive près de sa bande, la casse-t-il presque toujours ?

15/12/2026, `study/approche_bande.js`. Question : « j'ai l'impression que si BTC arrive à 5, 4, 3, 2 ou 1 % de sa bande 4h, il la casse tout le temps ».

**Mesure.** On regarde les moments où une clôture arrive à moins de X % de la bande (haute ou basse) alors que la précédente en était plus loin, et on compte la part des cas où une clôture passe ensuite au-delà de la bande. On compare avec n'importe quelle bougie dans la bande. On mesure aussi un trade « d'anticipation » : entrée à ce moment-là, sortie à la 1re clôture au-delà de la bande (gagné), à la 1re clôture de l'autre côté de la moyenne (raté) ou après 30 bougies, frais OKX 0,22 % aller-retour.

**Lecture d'une case** : nombre de cas · part qui cassent dans les N bougies (trois horizons) · part qui cassent avant de repasser la moyenne · trade d'anticipation net, moyenne (part de gagnants). Les lignes « n'importe quelle bougie », bande basse, du top 30 en 2020-2023 ont une moyenne de trade faussée par une anomalie de prix dans les données ; les parts de cassure ne sont pas touchées.

## Conclusion

- **Non, ce n'est pas « tout le temps ».** BTC 4h arrivé à moins de 1 % de sa bande haute la casse dans la journée (6 bougies) 18 à 34 % du temps selon la période, et dans les 5 jours (30 bougies) 29 à 53 % du temps. À moins de 2 % : 18 à 26 % dans la journée, 30 à 46 % en 5 jours. Bande basse, à moins de 1 % : 25 à 39 % dans la journée, 29 à 48 % en 5 jours. En 2026, c'est moins d'une fois sur trois.
- **Mais c'est 4 à 6 fois plus que d'habitude** : une bougie quelconque dans la bande ne mène à une cassure dans la journée que 4 à 7 % du temps.
- **La 4h n'a rien de spécial** : en 1h (260 × 2,9), BTC arrivé à moins de 1 % de sa bande la casse même un peu plus souvent (38 à 61 % en 5 jours). Pour les cryptos du top 30, à moins de 1 % : environ une fois sur deux.
- **Pas exploitable tel quel** : le trade d'anticipation est proche de zéro ou perdant après frais pour BTC, et changeant d'une période à l'autre pour le top 30. Quand la cassure ne vient pas, le prix retombe souvent vers la moyenne ; quand elle vient, le gain jusqu'à la cassure est petit. On retrouve le résultat de docs/CASSURE_LIVE.md : entrer avant la clôture de cassure n'aide pas.
- L'impression vient sans doute de ce que les cassures se remarquent plus que les ratés, et de ce que les bandes s'écartent quand le prix monte : la bande recule devant le prix.

## Résultats


### 4h, bandes 65 × 2.9

Chaque case : nombre de cas · part qui clôturent au-delà de la bande dans 6 b. / 12 b. / 30 b. · part qui cassent avant de repasser la moyenne · trade d'anticipation net (moyenne, gagnants).

### BTC

| Distance à la bande | 2020-2023 | 2024-2025 | 2026 |
|---|---|---|---|
| **bande haut**, n'importe quelle bougie dans la bande | 4569 · 6 % / 10 % / 18 % · 15 % · +0.46 % (39 %) | 2261 · 6 % / 10 % / 20 % · 14 % · +0.05 % (38 %) | 845 · 7 % / 12 % / 19 % · 14 % · -0.34 % (33 %) |
| bande haut, arrivée à moins de 5 % | 195 · 9 % / 12 % / 24 % · 19 % · +0.21 % (38 %) | 109 · 4 % / 7 % / 24 % · 14 % · -0.51 % (31 %) | 32 · 6 % / 13 % / 22 % · 13 % · -0.18 % (31 %) |
| bande haut, arrivée à moins de 4 % | 180 · 11 % / 15 % / 26 % · 22 % · +0.09 % (41 %) | 86 · 10 % / 19 % / 33 % · 28 % · +0.61 % (47 %) | 45 · 2 % / 16 % / 22 % · 11 % · -0.73 % (27 %) |
| bande haut, arrivée à moins de 3 % | 167 · 17 % / 23 % / 37 % · 32 % · +0.66 % (46 %) | 94 · 14 % / 26 % / 37 % · 30 % · +0.13 % (40 %) | 42 · 12 % / 24 % / 26 % · 26 % · +0.35 % (45 %) |
| bande haut, arrivée à moins de 2 % | 134 · 24 % / 33 % / 46 % · 40 % · +1.02 % (56 %) | 81 · 26 % / 37 % / 44 % · 38 % · +0.25 % (52 %) | 33 · 18 % / 24 % / 30 % · 30 % · -0.22 % (45 %) |
| bande haut, arrivée à moins de 1 % | 66 · 32 % / 42 % / 53 % · 53 % · +0.38 % (62 %) | 32 · 34 % / 44 % / 47 % · 44 % · -0.15 % (66 %) | 17 · 18 % / 29 % / 29 % · 29 % · -1.06 % (35 %) |
| bande haut, arrivée à moins de 0,5 % | 32 · 28 % / 38 % / 44 % · 44 % · -0.70 % (50 %) | 19 · 58 % / 63 % / 63 % · 58 % · -0.12 % (74 %) | 8 · 13 % / 50 % / 50 % · 50 % · -0.16 % (50 %) |
| **bande bas**, n'importe quelle bougie dans la bande | 3912 · 4 % / 7 % / 12 % · 8 % · -0.79 % (30 %) | 1981 · 6 % / 9 % / 19 % · 16 % · -0.26 % (34 %) | 1101 · 5 % / 8 % / 17 % · 13 % · +0.13 % (36 %) |
| bande bas, arrivée à moins de 5 % | 175 · 6 % / 12 % / 17 % · 12 % · -0.40 % (32 %) | 104 · 4 % / 7 % / 21 % · 20 % · +0.35 % (41 %) | 37 · 3 % / 5 % / 14 % · 8 % · -0.98 % (22 %) |
| bande bas, arrivée à moins de 4 % | 165 · 10 % / 18 % / 22 % · 18 % · -0.35 % (39 %) | 101 · 7 % / 10 % / 23 % · 20 % · +0.06 % (38 %) | 52 · 6 % / 17 % / 27 % · 21 % · +0.23 % (38 %) |
| bande bas, arrivée à moins de 3 % | 161 · 15 % / 20 % / 22 % · 19 % · -0.51 % (40 %) | 84 · 13 % / 19 % / 27 % · 27 % · -0.46 % (38 %) | 63 · 5 % / 13 % / 21 % · 19 % · -0.29 % (40 %) |
| bande bas, arrivée à moins de 2 % | 110 · 22 % / 24 % / 25 % · 24 % · -0.29 % (37 %) | 70 · 23 % / 31 % / 44 % · 39 % · -0.06 % (46 %) | 49 · 18 % / 20 % / 27 % · 24 % · +0.04 % (43 %) |
| bande bas, arrivée à moins de 1 % | 51 · 25 % / 27 % / 29 % · 29 % · -0.37 % (39 %) | 33 · 39 % / 42 % / 48 % · 48 % · -0.43 % (58 %) | 20 · 30 % / 30 % / 30 % · 30 % · +0.61 % (70 %) |
| bande bas, arrivée à moins de 0,5 % | 23 · 26 % / 26 % / 30 % · 30 % · +0.21 % (43 %) | 17 · 47 % / 47 % / 53 % · 53 % · -1.26 % (59 %) | 10 · 50 % / 50 % / 50 % · 50 % · +0.73 % (80 %) |

### top 30 (hors BTC)

| Distance à la bande | 2020-2023 | 2024-2025 | 2026 |
|---|---|---|---|
| **bande haut**, n'importe quelle bougie dans la bande | 234948 · 8 % / 13 % / 24 % · 19 % · +0.83 % (37 %) | 80069 · 6 % / 10 % / 18 % · 13 % · -0.50 % (30 %) | 22398 · 8 % / 13 % / 21 % · 15 % · -0.56 % (29 %) |
| bande haut, arrivée à moins de 5 % | 11537 · 19 % / 27 % / 39 % · 34 % · +0.99 % (47 %) | 3598 · 16 % / 23 % / 31 % · 26 % · -0.51 % (41 %) | 1106 · 17 % / 25 % / 33 % · 26 % · -0.55 % (35 %) |
| bande haut, arrivée à moins de 4 % | 10071 · 23 % / 32 % / 43 % · 38 % · +1.01 % (50 %) | 3167 · 19 % / 26 % / 34 % · 30 % · -0.35 % (45 %) | 1059 · 20 % / 27 % / 37 % · 30 % · -0.39 % (39 %) |
| bande haut, arrivée à moins de 3 % | 8212 · 28 % / 36 % / 47 % · 43 % · +1.05 % (55 %) | 2545 · 24 % / 31 % / 37 % · 34 % · -0.19 % (49 %) | 960 · 24 % / 30 % / 39 % · 32 % · -0.68 % (40 %) |
| bande haut, arrivée à moins de 2 % | 5741 · 35 % / 42 % / 52 % · 49 % · +1.10 % (61 %) | 1757 · 30 % / 35 % / 41 % · 38 % · -0.32 % (55 %) | 747 · 30 % / 36 % / 45 % · 38 % · -0.55 % (46 %) |
| bande haut, arrivée à moins de 1 % | 2769 · 44 % / 50 % / 58 % · 56 % · +1.01 % (67 %) | 928 · 38 % / 43 % / 47 % · 45 % · -0.01 % (61 %) | 382 · 43 % / 47 % / 53 % · 50 % · -0.17 % (58 %) |
| bande haut, arrivée à moins de 0,5 % | 1325 · 45 % / 50 % / 59 % · 57 % · +0.64 % (67 %) | 442 · 45 % / 51 % / 54 % · 53 % · +0.45 % (67 %) | 196 · 46 % / 51 % / 53 % · 51 % · -0.28 % (61 %) |
| **bande bas**, n'importe quelle bougie dans la bande | 256891 · 5 % / 8 % / 16 % · 12 % · -52.24 % (36 %) | 106497 · 4 % / 7 % / 14 % · 11 % · -0.12 % (38 %) | 33974 · 4 % / 7 % / 14 % · 10 % · +0.18 % (40 %) |
| bande bas, arrivée à moins de 5 % | 8589 · 15 % / 20 % / 30 % · 26 % · +0.19 % (44 %) | 3245 · 18 % / 24 % / 32 % · 29 % · +0.56 % (48 %) | 1414 · 8 % / 14 % / 22 % · 17 % · +0.01 % (42 %) |
| bande bas, arrivée à moins de 4 % | 7330 · 18 % / 24 % / 34 % · 30 % · +0.23 % (46 %) | 2654 · 23 % / 28 % / 36 % · 33 % · +0.29 % (49 %) | 1295 · 11 % / 17 % / 24 % · 20 % · +0.14 % (45 %) |
| bande bas, arrivée à moins de 3 % | 5793 · 23 % / 29 % / 40 % · 36 % · +0.32 % (50 %) | 1945 · 29 % / 34 % / 40 % · 38 % · +0.41 % (54 %) | 994 · 15 % / 22 % / 28 % · 24 % · +0.16 % (50 %) |
| bande bas, arrivée à moins de 2 % | 3701 · 29 % / 36 % / 45 % · 42 % · +0.33 % (55 %) | 1215 · 35 % / 38 % / 45 % · 44 % · +0.75 % (60 %) | 687 · 22 % / 27 % / 32 % · 30 % · +0.42 % (54 %) |
| bande bas, arrivée à moins de 1 % | 1689 · 39 % / 45 % / 53 % · 51 % · +0.37 % (62 %) | 558 · 41 % / 44 % / 48 % · 47 % · +0.26 % (62 %) | 324 · 33 % / 39 % / 41 % · 40 % · +0.49 % (63 %) |
| bande bas, arrivée à moins de 0,5 % | 801 · 47 % / 52 % / 59 % · 57 % · +0.84 % (68 %) | 253 · 39 % / 42 % / 44 % · 43 % · +0.33 % (61 %) | 139 · 38 % / 44 % / 45 % · 44 % · +0.74 % (68 %) |

### 1h, bandes 260 × 2.9

Chaque case : nombre de cas · part qui clôturent au-delà de la bande dans 24 b. / 48 b. / 120 b. · part qui cassent avant de repasser la moyenne · trade d'anticipation net (moyenne, gagnants).

### BTC

| Distance à la bande | 2020-2023 | 2024-2025 | 2026 |
|---|---|---|---|
| **bande haut**, n'importe quelle bougie dans la bande | 18087 · 8 % / 13 % / 24 % · 19 % · -0.06 % (43 %) | 8996 · 7 % / 12 % / 24 % · 18 % · -0.12 % (43 %) | 3378 · 10 % / 16 % / 24 % · 15 % · -0.25 % (39 %) |
| bande haut, arrivée à moins de 5 % | 376 · 8 % / 11 % / 25 % · 19 % · -0.08 % (43 %) | 194 · 5 % / 13 % / 27 % · 18 % · -0.29 % (37 %) | 53 · 4 % / 9 % / 25 % · 6 % · -0.48 % (34 %) |
| bande haut, arrivée à moins de 4 % | 356 · 11 % / 15 % / 26 % · 21 % · -0.18 % (38 %) | 163 · 10 % / 15 % / 28 % · 23 % · -0.12 % (42 %) | 70 · 7 % / 13 % / 21 % · 7 % · -0.38 % (29 %) |
| bande haut, arrivée à moins de 3 % | 350 · 15 % / 23 % / 37 % · 30 % · -0.05 % (43 %) | 180 · 16 % / 26 % / 41 % · 37 % · +0.17 % (45 %) | 84 · 10 % / 27 % / 36 % · 26 % · -0.13 % (44 %) |
| bande haut, arrivée à moins de 2 % | 291 · 23 % / 31 % / 44 % · 40 % · +0.05 % (49 %) | 144 · 30 % / 38 % / 48 % · 42 % · -0.09 % (47 %) | 71 · 27 % / 32 % / 38 % · 35 % · -0.08 % (51 %) |
| bande haut, arrivée à moins de 1 % | 167 · 44 % / 54 % / 61 % · 60 % · +0.10 % (63 %) | 87 · 43 % / 49 % / 53 % · 51 % · -0.18 % (57 %) | 53 · 38 % / 38 % / 42 % · 38 % · -0.43 % (49 %) |
| bande haut, arrivée à moins de 0,5 % | 98 · 54 % / 62 % / 65 % · 65 % · +0.05 % (70 %) | 52 · 46 % / 50 % / 54 % · 50 % · -0.42 % (62 %) | 27 · 56 % / 63 % / 63 % · 63 % · +0.13 % (70 %) |
| **bande bas**, n'importe quelle bougie dans la bande | 15655 · 5 % / 9 % / 16 % · 9 % · -0.35 % (37 %) | 7886 · 8 % / 13 % / 24 % · 19 % · -0.31 % (38 %) | 4387 · 8 % / 12 % / 25 % · 15 % · -0.10 % (37 %) |
| bande bas, arrivée à moins de 5 % | 301 · 9 % / 13 % / 20 % · 11 % · -0.15 % (39 %) | 175 · 7 % / 12 % / 29 % · 26 % · -0.36 % (31 %) | 66 · 6 % / 8 % / 21 % · 8 % · -0.41 % (36 %) |
| bande bas, arrivée à moins de 4 % | 315 · 11 % / 17 % / 25 % · 17 % · -0.33 % (42 %) | 179 · 12 % / 17 % / 24 % · 22 % · -0.18 % (45 %) | 95 · 7 % / 16 % / 31 % · 16 % · -0.02 % (37 %) |
| bande bas, arrivée à moins de 3 % | 309 · 14 % / 21 % / 26 % · 20 % · -0.51 % (36 %) | 173 · 15 % / 21 % / 31 % · 26 % · -0.31 % (45 %) | 97 · 12 % / 21 % / 29 % · 22 % · -0.49 % (33 %) |
| bande bas, arrivée à moins de 2 % | 226 · 27 % / 31 % / 33 % · 31 % · -0.12 % (42 %) | 155 · 32 % / 42 % / 50 % · 43 % · -0.04 % (52 %) | 104 · 22 % / 28 % / 46 % · 36 % · -0.28 % (39 %) |
| bande bas, arrivée à moins de 1 % | 130 · 30 % / 32 % / 35 % · 35 % · -0.39 % (39 %) | 83 · 47 % / 57 % / 57 % · 55 % · -0.43 % (57 %) | 44 · 48 % / 48 % / 57 % · 55 % · +0.14 % (55 %) |
| bande bas, arrivée à moins de 0,5 % | 68 · 53 % / 54 % / 56 % · 56 % · -0.65 % (59 %) | 45 · 69 % / 73 % / 73 % · 73 % · -0.33 % (69 %) | 32 · 50 % / 50 % / 56 % · 56 % · -0.13 % (63 %) |

### top 30 (hors BTC)

| Distance à la bande | 2020-2023 | 2024-2025 | 2026 |
|---|---|---|---|
| **bande haut**, n'importe quelle bougie dans la bande | 936395 · 12 % / 18 % / 32 % · 23 % · +0.17 % (43 %) | 318735 · 9 % / 15 % / 25 % · 17 % · -0.28 % (39 %) | 88431 · 11 % / 18 % / 28 % · 20 % · -0.32 % (36 %) |
| bande haut, arrivée à moins de 5 % | 24375 · 24 % / 33 % / 46 % · 38 % · +0.27 % (48 %) | 7523 · 19 % / 27 % / 37 % · 30 % · -0.35 % (43 %) | 2197 · 20 % / 29 % / 39 % · 29 % · -0.29 % (38 %) |
| bande haut, arrivée à moins de 4 % | 22086 · 30 % / 39 % / 51 % · 44 % · +0.27 % (50 %) | 6644 · 25 % / 33 % / 42 % · 36 % · -0.27 % (46 %) | 2048 · 25 % / 33 % / 44 % · 34 % · -0.20 % (43 %) |
| bande haut, arrivée à moins de 3 % | 18788 · 37 % / 46 % / 58 % · 52 % · +0.26 % (55 %) | 5575 · 31 % / 38 % / 47 % · 42 % · -0.23 % (51 %) | 2009 · 28 % / 36 % / 46 % · 38 % · -0.17 % (45 %) |
| bande haut, arrivée à moins de 2 % | 14340 · 47 % / 54 % / 64 % · 60 % · +0.21 % (60 %) | 4171 · 41 % / 47 % / 54 % · 51 % · -0.16 % (57 %) | 1583 · 40 % / 47 % / 55 % · 49 % · -0.04 % (53 %) |
| bande haut, arrivée à moins de 1 % | 8251 · 60 % / 66 % / 73 % · 70 % · +0.21 % (68 %) | 2452 · 56 % / 61 % / 65 % · 63 % · -0.11 % (66 %) | 967 · 54 % / 61 % / 67 % · 63 % · -0.08 % (64 %) |
| bande haut, arrivée à moins de 0,5 % | 4401 · 67 % / 71 % / 77 % · 76 % · +0.17 % (73 %) | 1445 · 64 % / 68 % / 72 % · 71 % · -0.05 % (71 %) | 539 · 62 % / 65 % / 71 % · 70 % · -0.18 % (69 %) |
| **bande bas**, n'importe quelle bougie dans la bande | 1026335 · 6 % / 11 % / 20 % · 15 % · -17.49 % (42 %) | 424626 · 6 % / 10 % / 19 % · 14 % · -0.17 % (44 %) | 134563 · 6 % / 10 % / 21 % · 14 % · -0.05 % (43 %) |
| bande bas, arrivée à moins de 5 % | 17541 · 18 % / 25 % / 36 % · 30 % · -0.02 % (44 %) | 6690 · 21 % / 27 % / 36 % · 32 % · +0.13 % (48 %) | 2815 · 11 % / 17 % / 28 % · 22 % · -0.35 % (39 %) |
| bande bas, arrivée à moins de 4 % | 15460 · 22 % / 29 % / 40 % · 34 % · +0.01 % (46 %) | 5573 · 27 % / 32 % / 41 % · 37 % · +0.11 % (51 %) | 2563 · 15 % / 22 % / 33 % · 26 % · -0.36 % (41 %) |
| bande bas, arrivée à moins de 3 % | 12706 · 29 % / 35 % / 45 % · 40 % · -0.03 % (48 %) | 4422 · 34 % / 39 % / 46 % · 43 % · +0.03 % (54 %) | 2078 · 21 % / 28 % / 39 % · 32 % · -0.24 % (43 %) |
| bande bas, arrivée à moins de 2 % | 8770 · 39 % / 45 % / 54 % · 50 % · -0.00 % (53 %) | 3070 · 45 % / 49 % / 55 % · 53 % · +0.08 % (61 %) | 1437 · 32 % / 37 % / 46 % · 43 % · -0.17 % (49 %) |
| bande bas, arrivée à moins de 1 % | 4703 · 52 % / 56 % / 62 % · 60 % · -0.08 % (61 %) | 1675 · 58 % / 60 % / 63 % · 63 % · -0.06 % (66 %) | 786 · 47 % / 51 % / 55 % · 54 % · -0.25 % (57 %) |
| bande bas, arrivée à moins de 0,5 % | 2566 · 60 % / 64 % / 68 % · 67 % · -0.07 % (66 %) | 955 · 65 % / 67 % / 70 % · 69 % · +0.07 % (71 %) | 426 · 56 % / 60 % / 63 % · 62 % · -0.27 % (63 %) |

### 1h, bandes 65 × 2.9

Chaque case : nombre de cas · part qui clôturent au-delà de la bande dans 6 b. / 24 b. / 48 b. · part qui cassent avant de repasser la moyenne · trade d'anticipation net (moyenne, gagnants).

### BTC

| Distance à la bande | 2020-2023 | 2024-2025 | 2026 |
|---|---|---|---|
| **bande haut**, n'importe quelle bougie dans la bande | 17797 · 6 % / 18 % / 31 % · 18 % · -0.18 % (34 %) | 9004 · 6 % / 17 % / 29 % · 16 % · -0.11 % (36 %) | 3684 · 6 % / 19 % / 30 % · 17 % · -0.33 % (31 %) |
| bande haut, arrivée à moins de 5 % | 402 · 3 % / 11 % / 22 % · 12 % · -0.31 % (32 %) | 127 · 2 % / 7 % / 14 % · 9 % · -0.44 % (34 %) | 36 · 0 % / 8 % / 19 % · 8 % · -0.50 % (25 %) |
| bande haut, arrivée à moins de 4 % | 495 · 4 % / 15 % / 29 % · 15 % · -0.05 % (35 %) | 195 · 2 % / 8 % / 15 % · 6 % · -0.46 % (28 %) | 74 · 4 % / 11 % / 16 % · 11 % · -0.34 % (23 %) |
| bande haut, arrivée à moins de 3 % | 692 · 7 % / 18 % / 30 % · 15 % · -0.31 % (33 %) | 283 · 1 % / 10 % / 24 % · 10 % · -0.26 % (30 %) | 96 · 3 % / 13 % / 16 % · 9 % · -0.48 % (25 %) |
| bande haut, arrivée à moins de 2 % | 736 · 12 % / 25 % / 35 % · 24 % · -0.16 % (36 %) | 414 · 7 % / 20 % / 34 % · 19 % · -0.10 % (33 %) | 159 · 7 % / 22 % / 36 % · 19 % · -0.18 % (36 %) |
| bande haut, arrivée à moins de 1 % | 545 · 24 % / 40 % / 49 % · 39 % · +0.03 % (48 %) | 342 · 20 % / 35 % / 47 % · 32 % · -0.10 % (42 %) | 160 · 18 % / 38 % / 45 % · 34 % · -0.08 % (48 %) |
| bande haut, arrivée à moins de 0,5 % | 313 · 30 % / 42 % / 50 % · 42 % · -0.07 % (50 %) | 178 · 34 % / 44 % / 52 % · 43 % · -0.36 % (49 %) | 101 · 27 % / 46 % / 50 % · 42 % · -0.32 % (49 %) |
| **bande bas**, n'importe quelle bougie dans la bande | 15924 · 6 % / 16 % / 27 % · 15 % · -0.33 % (30 %) | 7876 · 7 % / 17 % / 28 % · 17 % · -0.32 % (30 %) | 4079 · 6 % / 14 % / 21 % · 12 % · -0.05 % (33 %) |
| bande bas, arrivée à moins de 5 % | 361 · 4 % / 12 % / 22 % · 11 % · -0.68 % (24 %) | 104 · 2 % / 6 % / 13 % · 5 % · -1.09 % (15 %) | 41 · 2 % / 7 % / 20 % · 5 % · +0.11 % (32 %) |
| bande bas, arrivée à moins de 4 % | 462 · 5 % / 12 % / 20 % · 12 % · -0.69 % (27 %) | 171 · 3 % / 9 % / 19 % · 8 % · -0.54 % (25 %) | 67 · 1 % / 9 % / 15 % · 4 % · -0.42 % (24 %) |
| bande bas, arrivée à moins de 3 % | 578 · 7 % / 17 % / 25 % · 15 % · -0.51 % (27 %) | 253 · 6 % / 14 % / 28 % · 16 % · -0.27 % (30 %) | 117 · 4 % / 8 % / 15 % · 7 % · -0.26 % (29 %) |
| bande bas, arrivée à moins de 2 % | 673 · 10 % / 25 % / 34 % · 23 % · -0.23 % (34 %) | 384 · 9 % / 22 % / 35 % · 21 % · -0.19 % (33 %) | 185 · 5 % / 14 % / 23 % · 10 % · -0.33 % (31 %) |
| bande bas, arrivée à moins de 1 % | 508 · 22 % / 34 % / 42 % · 31 % · -0.39 % (39 %) | 314 · 24 % / 40 % / 46 % · 35 % · -0.35 % (43 %) | 150 · 13 % / 26 % / 32 % · 21 % · -0.15 % (37 %) |
| bande bas, arrivée à moins de 0,5 % | 288 · 36 % / 49 % / 55 % · 44 % · -0.21 % (49 %) | 172 · 31 % / 48 % / 55 % · 47 % · -0.10 % (54 %) | 92 · 34 % / 45 % / 48 % · 39 % · +0.12 % (51 %) |

### top 30 (hors BTC)

| Distance à la bande | 2020-2023 | 2024-2025 | 2026 |
|---|---|---|---|
| **bande haut**, n'importe quelle bougie dans la bande | 975068 · 6 % / 17 % / 28 % · 17 % · -0.04 % (33 %) | 354092 · 5 % / 15 % / 26 % · 15 % · -0.19 % (33 %) | 100307 · 6 % / 17 % / 27 % · 16 % · -0.23 % (29 %) |
| bande haut, arrivée à moins de 5 % | 43474 · 8 % / 21 % / 32 % · 20 % · +0.09 % (35 %) | 16957 · 7 % / 19 % / 29 % · 17 % · -0.24 % (32 %) | 3754 · 6 % / 18 % / 29 % · 17 % · -0.18 % (29 %) |
| bande haut, arrivée à moins de 4 % | 46539 · 10 % / 24 % / 34 % · 23 % · +0.04 % (37 %) | 18173 · 9 % / 22 % / 31 % · 20 % · -0.24 % (34 %) | 4403 · 8 % / 21 % / 31 % · 19 % · -0.14 % (31 %) |
| bande haut, arrivée à moins de 3 % | 46601 · 14 % / 28 % / 38 % · 27 % · +0.06 % (40 %) | 17101 · 13 % / 26 % / 35 % · 24 % · -0.25 % (38 %) | 4937 · 11 % / 23 % / 33 % · 21 % · -0.20 % (32 %) |
| bande haut, arrivée à moins de 2 % | 39834 · 19 % / 33 % / 42 % · 32 % · +0.00 % (44 %) | 13431 · 19 % / 31 % / 40 % · 31 % · -0.14 % (45 %) | 4550 · 16 % / 29 % / 38 % · 27 % · -0.15 % (37 %) |
| bande haut, arrivée à moins de 1 % | 22295 · 28 % / 41 % / 48 % · 41 % · -0.12 % (50 %) | 7130 · 30 % / 41 % / 48 % · 42 % · -0.03 % (55 %) | 2920 · 26 % / 41 % / 49 % · 38 % · -0.09 % (47 %) |
| bande haut, arrivée à moins de 0,5 % | 10786 · 36 % / 47 % / 53 % · 48 % · -0.13 % (57 %) | 3461 · 39 % / 49 % / 55 % · 50 % · +0.00 % (62 %) | 1471 · 36 % / 48 % / 54 % · 47 % · -0.13 % (53 %) |
| **bande bas**, n'importe quelle bougie dans la bande | 1010719 · 5 % / 14 % / 24 % · 14 % · -21.11 % (34 %) | 392727 · 5 % / 15 % / 25 % · 15 % · -0.22 % (36 %) | 124115 · 5 % / 15 % / 24 % · 15 % · -0.13 % (35 %) |
| bande bas, arrivée à moins de 5 % | 38506 · 6 % / 17 % / 27 % · 16 % · -0.46 % (32 %) | 16821 · 6 % / 18 % / 29 % · 17 % · -0.14 % (36 %) | 4002 · 3 % / 12 % / 22 % · 11 % · -0.14 % (33 %) |
| bande bas, arrivée à moins de 4 % | 40901 · 9 % / 21 % / 30 % · 19 % · -0.34 % (34 %) | 17946 · 9 % / 23 % / 33 % · 21 % · +0.01 % (39 %) | 4825 · 4 % / 15 % / 25 % · 14 % · -0.12 % (34 %) |
| bande bas, arrivée à moins de 3 % | 39845 · 12 % / 25 % / 35 % · 24 % · -0.30 % (37 %) | 17442 · 13 % / 28 % / 37 % · 27 % · +0.04 % (43 %) | 5340 · 7 % / 20 % / 30 % · 19 % · -0.11 % (36 %) |
| bande bas, arrivée à moins de 2 % | 33506 · 18 % / 32 % / 41 % · 30 % · -0.23 % (43 %) | 13527 · 21 % / 35 % / 42 % · 34 % · +0.10 % (49 %) | 5208 · 12 % / 28 % / 38 % · 25 % · -0.12 % (40 %) |
| bande bas, arrivée à moins de 1 % | 18437 · 28 % / 41 % / 48 % · 41 % · -0.21 % (51 %) | 7005 · 32 % / 45 % / 50 % · 45 % · +0.12 % (57 %) | 3034 · 24 % / 38 % / 46 % · 37 % · -0.17 % (49 %) |
| bande bas, arrivée à moins de 0,5 % | 8824 · 38 % / 49 % / 54 % · 49 % · -0.17 % (58 %) | 3418 · 39 % / 50 % / 54 % · 50 % · +0.08 % (62 %) | 1493 · 33 % / 44 % / 51 % · 44 % · -0.27 % (54 %) |
