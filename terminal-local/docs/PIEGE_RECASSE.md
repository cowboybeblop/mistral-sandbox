# Après un piège, entrer quand le prix repasse son extrême (ordre stop, pendant la bougie)

Voir l’en-tête du script `study/piege_recasse.js` pour la règle exacte. Idée née d’un constat sur 2020-2025 (`FAUSSE_CASSURE_INVERSE.md`) : seul le test 2026 est vraiment indépendant.

## En bref

- **Règle :** après un piège (le prix passe la bande pendant la bougie puis clôture revenu dedans), on pose un ordre stop sur l’extrême du piège. Si le prix le repasse, on entre **tout de suite, pendant la bougie**, dans le sens de la cassure.
- **4h :** « valable 1 bougie » donne +0,30 R par trade, presque autant que le bot. Avec le bot, le portefeuille 2020-2025 fait +554 % au lieu de +301 %, mais la pire baisse passe de 17 à 23 %. La règle est positive 4 années sur 6 seulement (2022 et 2023 négatives) : **non retenue**. Son résultat 2026 n’a pas été regardé, pour garder ce test intact.
- **1h :** « valable 3 bougies » est **retenue** (positive 5 années sur 6 et pour les deux groupes). Test final 2026 : 20 trades, +0,08 R par trade. Le bot avec cette règle fait **+64 % contre +58 %** pour le bot seul, avec la même pire baisse (7 %). Sur 2020 → nov. 2026 : +620 % contre +470 %, même baisse (16 %).
- **À retenir :** c’est un petit plus en 1h (environ 2 trades par mois en 2026), qui entre bien en dehors de la clôture. Le gain 2026 est faible, et l’idée est venue d’un constat fait sur 2020-2025 : à confirmer en direct avant d’y croire.

## 4h

| Entrée | Trades 2020-25 | Gagnants | Moyenne | 2020 | 2021 | 2022 | 2023 | 2024 | 2025 | Années > 0 | BTC + top 10 | n° 11-30 | Seule (portefeuille 2020-25) | Avec le bot actuel (2020-25) | Retenue ? |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Bot actuel (cassure, clôture) | 941 | 35 % | +0.32 | +0.42 | +0.20 | +0.28 | +0.34 | +0.13 | +0.54 | — | +0.37 | +0.29 | +301 % · baisse 17 % | — | — |
| G1 ordre sur l’extrême du piège, valable 1 bougie | 416 | 31 % | +0.30 | +0.60 | +0.01 | -0.06 | -0.48 | +1.04 | +0.52 | 4/6 | +0.66 | +0.15 | +85 % · baisse 30 % | +554 % · baisse 23 % | non |
| G2 ordre sur l’extrême du piège, valable 3 bougies | 609 | 30 % | +0.14 | +0.33 | -0.08 | -0.05 | -0.38 | +0.59 | +0.33 | 3/6 | +0.34 | +0.05 | +41 % · baisse 36 % | +498 % · baisse 26 % | non |

**Test final 2026 — 4h**

Aucune façon retenue : rien à tester en 2026.

## 1h

| Entrée | Trades 2020-25 | Gagnants | Moyenne | 2020 | 2021 | 2022 | 2023 | 2024 | 2025 | Années > 0 | BTC + top 10 | n° 11-30 | Seule (portefeuille 2020-25) | Avec le bot actuel (2020-25) | Retenue ? |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Bot actuel (cassure, clôture) | 531 | 35 % | +0.46 | +0.28 | +0.47 | +1.16 | +0.47 | +0.07 | +0.39 | — | +0.56 | +0.40 | +291 % · baisse 16 % | — | — |
| G1 ordre sur l’extrême du piège, valable 1 bougie | 94 | 37 % | +0.35 | +0.14 | -0.09 | -0.13 | +0.83 | +1.27 | +0.10 | 4/6 | -0.00 | +0.48 | +23 % · baisse 13 % | +374 % · baisse 16 % | non |
| G2 ordre sur l’extrême du piège, valable 3 bougies | 145 | 38 % | +0.27 | +0.26 | -0.17 | +0.08 | +0.57 | +0.66 | +0.06 | 5/6 | +0.16 | +0.31 | +27 % · baisse 12 % | +380 % · baisse 16 % | **oui** |

**Test final 2026 — 1h**

| Entrée | Trades 2026 | Gagnants | Moyenne | Seule (2026) | Bot actuel seul (2026) | Bot actuel + inverse (2026) | Bot actuel + inverse (2020 → nov. 2026) |
|---|---|---|---|---|---|---|---|
| G2 ordre sur l’extrême du piège, valable 3 bougies | 20 | 35 % | +0.08 | +1 % · baisse 5 % | +58 % · baisse 7 % | +64 % · baisse 7 % | +620 % · baisse 16 % (seul : +470 % · baisse 16 %) |

