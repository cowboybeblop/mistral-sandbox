# Retest de la règle de première cassure

Script : `study/premiere_cassure_retest.js`. Une cassure n’est prise que si le prix n’a pas déjà **clôturé** au-delà de la même bande dans les N bougies précédentes (les mèches ne comptent pas). **Version nette** : seule une clôture à au moins 0,3 ATR au-delà de la bande bloque ; une clôture qui la dépasse à peine ne bloque plus. Stratégies du bot, tous les autres filtres identiques, frais OKX, portefeuille 10 000 $, risque 0,75 %, 5 positions, levier 3. Cellule : R moyen par trade · trades · portefeuille (pire baisse).

## En bref

- **La règle ne compte que les clôtures**, jamais les mèches. Sur SAPIEN 4h (14/12/2026), le blocage venait d'une clôture qui dépassait de peu la bande, sur la bougie juste avant la dernière.
- **15 min : aucun réglage ne rend la stratégie rentable.** Avec ou sans blocage, avec 25 à 200 bougies, ou avec la version nette, le R moyen reste entre −0,15 et 0,00 sur tous les ensembles. La durée du blocage ne change presque rien : 50 bougies (l'actuel) est parmi les moins mauvais.
- **4h et 1h : la version « nette » fait moins bien que la règle actuelle.** C'est la version où une clôture qui dépasse à peine la bande ne bloque plus.
  - **1h** : 2024-2025 +0,12 R au lieu de +0,24 ; 2026 +0,66 au lieu de +0,73 ; n° 31-100 +0,04 au lieu de +0,07.
  - **4h** : elle aide sur 2020-2023 (+238 % au lieu de +168 %), est égale en 2026, mais fait moins bien en 2024-2025 (+76 % au lieu de +90 %) et sur les n° 31-100 (+13 % au lieu de +33 %).
- **Conclusion** : même une petite clôture au-delà de la bande compte comme une première cassure. La règle actuelle est la bonne, rien à changer.

## 15m

| Règle | Top 30, 2020-2023 | Top 30, 2024-2025 | Top 30, 2026 | N° 31-100, 2024-2026 |
|---|---|---|---|---|
| aucun blocage | -0.04 · 4536 · +21 % (48 %) | -0.02 · 2671 · -51 % (52 %) | -0.09 · 991 · -37 % (51 %) | -0.08 · 7357 · -77 % (77 %) |
| 25 bougies | -0.02 · 3740 · +36 % (41 %) | -0.03 · 2309 · -45 % (46 %) | -0.09 · 818 · -36 % (51 %) | -0.08 · 6195 · -80 % (80 %) |
| **50 bougies (actuel)** | -0.01 · 3433 · +40 % (38 %) | -0.01 · 2150 · -36 % (38 %) | -0.10 · 769 · -37 % (51 %) | -0.08 · 5773 · -81 % (81 %) |
| 100 bougies | -0.02 · 3142 · +6 % (37 %) | -0.03 · 1959 · -38 % (39 %) | -0.09 · 705 · -29 % (45 %) | -0.08 · 5305 · -81 % (81 %) |
| 200 bougies | -0.02 · 2290 · -16 % (49 %) | -0.00 · 1511 · -17 % (30 %) | -0.15 · 531 · -37 % (48 %) | -0.08 · 4164 · -73 % (73 %) |
| 50 bougies, version nette | -0.02 · 3765 · +40 % (45 %) | -0.00 · 2336 · -43 % (44 %) | -0.10 · 839 · -41 % (54 %) | -0.08 · 6303 · -79 % (79 %) |

## 1h

| Règle | Top 30, 2020-2023 | Top 30, 2024-2025 | Top 30, 2026 | N° 31-100, 2024-2026 |
|---|---|---|---|---|
| **100 bougies (actuel)** | +0.55 · 348 · +231 % (16 %) | +0.24 · 181 · +27 % (17 %) | +0.73 · 93 · +62 % (6 %) | +0.07 · 653 · +24 % (26 %) |
| 100 bougies, version nette | +0.50 · 397 · +235 % (16 %) | +0.12 · 203 · +12 % (20 %) | +0.66 · 100 · +58 % (7 %) | +0.04 · 710 · +13 % (31 %) |

## 4h

| Règle | Top 30, 2020-2023 | Top 30, 2024-2025 | Top 30, 2026 | N° 31-100, 2024-2026 |
|---|---|---|---|---|
| **25 bougies (actuel)** | +0.31 · 633 · +168 % (18 %) | +0.34 · 309 · +90 % (20 %) | +0.58 · 138 · +65 % (7 %) | -0.04 · 988 · +33 % (17 %) |
| 25 bougies, version nette | +0.31 · 706 · +238 % (18 %) | +0.25 · 336 · +76 % (22 %) | +0.58 · 149 · +65 % (7 %) | -0.07 · 1060 · +13 % (20 %) |
