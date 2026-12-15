# TP suiveur à 0,5 % après 5 % de gain

Protocole écrit le 15/12/2026, **avant** le lancement de `study/tp_suiveur.js`.

## Question

Éviter qu'un trade qui a gagné au moins 5 % ne se retourne : dès que le meilleur prix depuis l'entrée est à +5 % (ou −5 % pour une vente), sortir dès que le prix revient à 0,5 % de ce meilleur prix.

## Règles

- **T1** (la demande) : activation quand le meilleur prix atteint +5 % ; sortie au prix du TP suiveur (0,5 % sous le meilleur prix pour un achat, au-dessus pour une vente), ou à l'ouverture si le prix a sauté au-delà. Le stop d'origine, la sortie à la moyenne et la durée maximale restent.
- Le meilleur prix est le plus haut des bougies (le plus bas pour une vente). Le nouveau plus haut d'une bougie ne compte qu'à partir de la bougie suivante, car on ne sait pas s'il est venu avant ou après le plus bas de la même bougie.
- **T2** (pour information) : même activation, suiveur à 2 %.
- Testé sur les 4 stratégies du bot (5 positions), et sur « bot + D1 sans garde-fou, positions illimitées, levier ×3 » en 4h et en 1h (docs/SANS_GARDE_FOU.md). Frais OKX compris, risque 0,75 %. Périodes : 2020-2023, 2024-2025, 2026, n° 31-100.

## Critère, fixé d'avance

- **Bot actuel** : T1 retenu pour une stratégie seulement s'il fait mieux en R par trade sur 2024-2025, 2026 et n° 31-100, sans perdre plus de 0,05 R sur 2020-2023, et si le portefeuille n'est pas moins bon sur 2026 ni sur les n° 31-100.
- **Sans garde-fou, positions illimitées** : T1 le rendrait acceptable seulement si la pire baisse ne dépasse 30 % sur aucune période **et** si le portefeuille fait mieux que le bot actuel (5 positions, sans T1) sur 2024-2025, 2026 et n° 31-100.

## Résultats

Lancé le 15/12/2026 (2 min 23). Chaque case : R moyen par trade · portefeuille (pire baisse).

### 4h (65 × 2,9)

Part des trades du bot sortis par le TP suiveur T1 : 2020-2023 59 %, 2024-2025 59 %, 2026 59 %, n° 31-100 57 %.

| Bot actuel (5 positions) | 2020-2023 | 2024-2025 | 2026 | n° 31-100 |
|---|---|---|---|---|
| bot (sans TP suiveur) | +0.31 R · +168 % (baisse 18 %) | +0.34 R · +90 % (baisse 20 %) | +0.58 R · +65 % (baisse 7 %) | -0.04 R · +33 % (baisse 17 %) |
| T1. Dès +5 %, TP suiveur à 0,5 % du meilleur prix | +0.05 R · +20 % (baisse 11 %) | +0.19 R · +48 % (baisse 5 %) | +0.27 R · +30 % (baisse 5 %) | +0.02 R · +22 % (baisse 13 %) |
| T2 (information). Dès +5 %, suiveur à 2 % | +0.05 R · +20 % (baisse 11 %) | +0.22 R · +49 % (baisse 5 %) | +0.27 R · +29 % (baisse 5 %) | +0.02 R · +18 % (baisse 13 %) |

| Bot + D1 sans garde-fou, positions illimitées, levier ×3 | 2020-2023 | 2024-2025 | 2026 | n° 31-100 |
|---|---|---|---|---|
| bot (sans TP suiveur) | +0.26 R · +299 % (baisse 19 %) | +0.43 R · +147 % (baisse 45 %) | +0.74 R · +164 % (baisse 10 %) | +0.01 R · -38 % (baisse 64 %) |
| T1. Dès +5 %, TP suiveur à 0,5 % du meilleur prix | +0.05 R · +36 % (baisse 16 %) | +0.19 R · +79 % (baisse 12 %) | +0.20 R · +37 % (baisse 10 %) | +0.01 R · -20 % (baisse 37 %) |
| T2 (information). Dès +5 %, suiveur à 2 % | +0.05 R · +37 % (baisse 16 %) | +0.23 R · +102 % (baisse 12 %) | +0.24 R · +44 % (baisse 11 %) | +0.02 R · -22 % (baisse 38 %) |

### 1h (260 × 2,9)

Part des trades du bot sortis par le TP suiveur T1 : 2020-2023 64 %, 2024-2025 62 %, 2026 60 %, n° 31-100 57 %.

| Bot actuel (5 positions) | 2020-2023 | 2024-2025 | 2026 | n° 31-100 |
|---|---|---|---|---|
| bot (sans TP suiveur) | +0.55 R · +231 % (baisse 16 %) | +0.24 R · +27 % (baisse 17 %) | +0.73 R · +62 % (baisse 6 %) | +0.07 R · +24 % (baisse 26 %) |
| T1. Dès +5 %, TP suiveur à 0,5 % du meilleur prix | +0.15 R · +43 % (baisse 13 %) | +0.15 R · +21 % (baisse 6 %) | +0.27 R · +19 % (baisse 6 %) | +0.00 R · -1 % (baisse 17 %) |
| T2 (information). Dès +5 %, suiveur à 2 % | +0.12 R · +34 % (baisse 14 %) | +0.17 R · +23 % (baisse 6 %) | +0.30 R · +22 % (baisse 6 %) | +0.01 R · +2 % (baisse 18 %) |

| Bot + D1 sans garde-fou, positions illimitées, levier ×3 | 2020-2023 | 2024-2025 | 2026 | n° 31-100 |
|---|---|---|---|---|
| bot (sans TP suiveur) | +0.36 R · +542 % (baisse 29 %) | +0.30 R · +65 % (baisse 47 %) | +0.53 R · +113 % (baisse 17 %) | +0.07 R · -17 % (baisse 58 %) |
| T1. Dès +5 %, TP suiveur à 0,5 % du meilleur prix | +0.06 R · +33 % (baisse 26 %) | +0.12 R · +44 % (baisse 13 %) | +0.13 R · +24 % (baisse 17 %) | +0.03 R · -5 % (baisse 31 %) |
| T2 (information). Dès +5 %, suiveur à 2 % | +0.05 R · +28 % (baisse 26 %) | +0.12 R · +43 % (baisse 14 %) | +0.18 R · +30 % (baisse 17 %) | +0.03 R · -18 % (baisse 33 %) |

### 1h expérimentale (65 × 2,9, sans la règle BTC)

Part des trades du bot sortis par le TP suiveur T1 : 2020-2023 37 %, 2024-2025 33 %, 2026 29 %, n° 31-100 38 %.

| Bot actuel (5 positions) | 2020-2023 | 2024-2025 | 2026 | n° 31-100 |
|---|---|---|---|---|
| bot (sans TP suiveur) | +0.09 R · +101 % (baisse 35 %) | +0.00 R · -26 % (baisse 42 %) | -0.06 R · +1 % (baisse 36 %) | +0.10 R · -18 % (baisse 49 %) |
| T1. Dès +5 %, TP suiveur à 0,5 % du meilleur prix | +0.02 R · +20 % (baisse 37 %) | -0.04 R · -41 % (baisse 43 %) | -0.03 R · +16 % (baisse 27 %) | +0.02 R · -28 % (baisse 44 %) |
| T2 (information). Dès +5 %, suiveur à 2 % | +0.01 R · +2 % (baisse 41 %) | -0.05 R · -44 % (baisse 45 %) | -0.03 R · +10 % (baisse 28 %) | +0.03 R · -28 % (baisse 47 %) |

### 15 min (130 × 2,9)

Part des trades du bot sortis par le TP suiveur T1 : 2020-2023 30 %, 2024-2025 26 %, 2026 20 %, n° 31-100 27 %.

| Bot actuel (5 positions) | 2020-2023 | 2024-2025 | 2026 | n° 31-100 |
|---|---|---|---|---|
| bot (sans TP suiveur) | -0.04 R · +21 % (baisse 48 %) | -0.02 R · -51 % (baisse 52 %) | -0.09 R · -37 % (baisse 51 %) | -0.08 R · -77 % (baisse 77 %) |
| T1. Dès +5 %, TP suiveur à 0,5 % du meilleur prix | -0.02 R · +8 % (baisse 33 %) | -0.05 R · -50 % (baisse 54 %) | -0.06 R · -28 % (baisse 46 %) | -0.09 R · -69 % (baisse 70 %) |
| T2 (information). Dès +5 %, suiveur à 2 % | -0.04 R · -15 % (baisse 40 %) | -0.06 R · -53 % (baisse 55 %) | -0.06 R · -27 % (baisse 48 %) | -0.09 R · -72 % (baisse 74 %) |

## Verdict

**T1 ne passe ni sur le bot actuel, ni pour rendre acceptable la version sans garde-fou.**

- **Le TP suiveur se déclenche sur la majorité des trades** (57 à 64 % en 4h et 1h) : +5 % de gain arrive souvent, puisque le stop est à 5-7 % du prix. À 0,5 %, il sort à la première respiration du prix et coupe tous les gros gagnants.
- **Bot actuel** : les baisses fondent (4h 2024-2025 : 5 % au lieu de 20 %), mais le gain aussi : 4h 2026 +30 % au lieu de +65 %, 2020-2023 +20 % au lieu de +168 % ; 1h 2026 +19 % au lieu de +62 %. Le R par trade baisse sur presque toutes les périodes. Sur la 1h expérimentale et le 15 min, rien ne s'arrange.
- **Sans garde-fou, positions illimitées** : le TP suiveur fait bien tomber les baisses (4h 2024-2025 : 12 % au lieu de 45 % ; n° 31-100 : 37 % au lieu de 64 %), mais il reste au-dessus de 30 % sur les n° 31-100 et le résultat devient moins bon que le bot actuel (4h 2024-2025 : +79 % contre +90 % ; 1h 2026 : +24 % contre +62 %).
- Même conclusion que docs/SORTIES_EVOLUTIVES.md et docs/SORTIES_PROTECTION.md : le résultat du bot vient des quelques trades qui vont très loin ; toute sortie qui serre le prix de près les coupe.

## Complément : T3, dès +8 %, suiveur à 3 %

Protocole ajouté le 15/12/2026, **avant** le lancement de `VARIANTES=t3 node study/tp_suiveur.js`.

- **T3** : activation quand le meilleur prix atteint +8 % (−8 % pour une vente), puis sortie si le prix revient à 3 % du meilleur prix. Mêmes mécanismes que T1 (meilleur prix compté à partir de la bougie suivante, stop d'origine, sortie à la moyenne et durée maximale conservés).
- Testé sur les 4 stratégies du bot, et en 4h et 1h sur deux versions sans garde-fou avec positions illimitées et levier ×3 : **D1** (BTC a cassé sa bande dans les 24 h, comme au test T1) et **D2** (BTC à moins de 1 ATR de sa bande).
- Mêmes critères que T1, appliqués à T3.

### Résultats T3, lancé le 15/12/2026

Chaque case : R moyen par trade · portefeuille (pire baisse).

#### 4h (65 × 2,9)

Part des trades du bot sortis par le TP suiveur T3 : 2020-2023 48 %, 2024-2025 47 %, 2026 49 %, n° 31-100 46 %.

| Bot actuel (5 positions) | 2020-2023 | 2024-2025 | 2026 | n° 31-100 |
|---|---|---|---|---|
| bot (sans TP suiveur) | +0.31 R · +168 % (baisse 18 %) | +0.34 R · +90 % (baisse 20 %) | +0.58 R · +65 % (baisse 7 %) | -0.04 R · +33 % (baisse 17 %) |
| T3. Dès +8 %, TP suiveur à 3 % du meilleur prix | +0.10 R · +40 % (baisse 14 %) | +0.33 R · +76 % (baisse 7 %) | +0.27 R · +27 % (baisse 6 %) | +0.11 R · +56 % (baisse 15 %) |

| Bot + D1 (BTC a cassé sa bande) sans garde-fou, positions illimitées, levier ×3 | 2020-2023 | 2024-2025 | 2026 | n° 31-100 |
|---|---|---|---|---|
| bot (sans TP suiveur) | +0.26 R · +299 % (baisse 19 %) | +0.43 R · +147 % (baisse 45 %) | +0.74 R · +164 % (baisse 10 %) | +0.01 R · -38 % (baisse 64 %) |
| T3. Dès +8 %, TP suiveur à 3 % du meilleur prix | +0.09 R · +68 % (baisse 20 %) | +0.31 R · +151 % (baisse 14 %) | +0.34 R · +58 % (baisse 12 %) | +0.09 R · +4 % (baisse 39 %) |

| Bot + D2 (BTC à moins de 1 ATR de sa bande) sans garde-fou, positions illimitées, levier ×3 | 2020-2023 | 2024-2025 | 2026 | n° 31-100 |
|---|---|---|---|---|
| bot (sans TP suiveur) | +0.28 R · +389 % (baisse 26 %) | +0.32 R · +123 % (baisse 45 %) | +0.69 R · +192 % (baisse 13 %) | +0.05 R · +9 % (baisse 48 %) |
| T3. Dès +8 %, TP suiveur à 3 % du meilleur prix | +0.09 R · +74 % (baisse 27 %) | +0.31 R · +191 % (baisse 15 %) | +0.33 R · +71 % (baisse 16 %) | +0.13 R · +47 % (baisse 43 %) |

#### 1h (260 × 2,9)

Part des trades du bot sortis par le TP suiveur T3 : 2020-2023 51 %, 2024-2025 48 %, 2026 53 %, n° 31-100 44 %.

| Bot actuel (5 positions) | 2020-2023 | 2024-2025 | 2026 | n° 31-100 |
|---|---|---|---|---|
| bot (sans TP suiveur) | +0.55 R · +231 % (baisse 16 %) | +0.24 R · +27 % (baisse 17 %) | +0.73 R · +62 % (baisse 6 %) | +0.07 R · +24 % (baisse 26 %) |
| T3. Dès +8 %, TP suiveur à 3 % du meilleur prix | +0.22 R · +60 % (baisse 14 %) | +0.23 R · +32 % (baisse 8 %) | +0.48 R · +38 % (baisse 6 %) | +0.03 R · +2 % (baisse 23 %) |

| Bot + D1 (BTC a cassé sa bande) sans garde-fou, positions illimitées, levier ×3 | 2020-2023 | 2024-2025 | 2026 | n° 31-100 |
|---|---|---|---|---|
| bot (sans TP suiveur) | +0.36 R · +542 % (baisse 29 %) | +0.30 R · +65 % (baisse 47 %) | +0.53 R · +113 % (baisse 17 %) | +0.07 R · -17 % (baisse 58 %) |
| T3. Dès +8 %, TP suiveur à 3 % du meilleur prix | +0.14 R · +117 % (baisse 24 %) | +0.18 R · +59 % (baisse 15 %) | +0.32 R · +63 % (baisse 15 %) | +0.07 R · -20 % (baisse 42 %) |

| Bot + D2 (BTC à moins de 1 ATR de sa bande) sans garde-fou, positions illimitées, levier ×3 | 2020-2023 | 2024-2025 | 2026 | n° 31-100 |
|---|---|---|---|---|
| bot (sans TP suiveur) | +0.35 R · +530 % (baisse 33 %) | +0.19 R · +29 % (baisse 52 %) | +0.66 R · +142 % (baisse 16 %) | +0.11 R · +5 % (baisse 51 %) |
| T3. Dès +8 %, TP suiveur à 3 % du meilleur prix | +0.13 R · +107 % (baisse 28 %) | +0.14 R · +47 % (baisse 20 %) | +0.41 R · +90 % (baisse 17 %) | +0.10 R · -2 % (baisse 40 %) |

#### 1h expérimentale (65 × 2,9, sans la règle BTC)

Part des trades du bot sortis par le TP suiveur T3 : 2020-2023 23 %, 2024-2025 18 %, 2026 15 %, n° 31-100 22 %.

| Bot actuel (5 positions) | 2020-2023 | 2024-2025 | 2026 | n° 31-100 |
|---|---|---|---|---|
| bot (sans TP suiveur) | +0.09 R · +101 % (baisse 35 %) | +0.00 R · -26 % (baisse 42 %) | -0.06 R · +1 % (baisse 36 %) | +0.10 R · -18 % (baisse 49 %) |
| T3. Dès +8 %, TP suiveur à 3 % du meilleur prix | +0.05 R · +43 % (baisse 39 %) | -0.04 R · -40 % (baisse 47 %) | +0.00 R · +26 % (baisse 24 %) | +0.05 R · -28 % (baisse 51 %) |

#### 15 min (130 × 2,9)

Part des trades du bot sortis par le TP suiveur T3 : 2020-2023 16 %, 2024-2025 13 %, 2026 9 %, n° 31-100 14 %.

| Bot actuel (5 positions) | 2020-2023 | 2024-2025 | 2026 | n° 31-100 |
|---|---|---|---|---|
| bot (sans TP suiveur) | -0.04 R · +21 % (baisse 48 %) | -0.02 R · -51 % (baisse 52 %) | -0.09 R · -37 % (baisse 51 %) | -0.08 R · -77 % (baisse 77 %) |
| T3. Dès +8 %, TP suiveur à 3 % du meilleur prix | -0.02 R · +40 % (baisse 46 %) | -0.03 R · -51 % (baisse 53 %) | -0.04 R · -17 % (baisse 48 %) | -0.07 R · -68 % (baisse 70 %) |

### Verdict T3

**T3 ne passe pas non plus, mais il est nettement moins destructeur que T1, et une combinaison s'approche du but.**

- **Bot actuel** : T3 coupe moins de gagnants que T1, mais encore trop en 2026 (4h : +0,27 R et +27 % au lieu de +0,58 R et +65 % ; 1h : +38 % au lieu de +62 %). En 4h 2024-2025, il fait presque jeu égal (+0,33 R au lieu de +0,34 R) avec une baisse de 7 % au lieu de 20 %. Il améliore les n° 31-100 en 4h (+56 % au lieu de +33 %). Critère non rempli (2026).
- **Sans garde-fou + BTC proche de sa bande (D2) + T3, en 4h** : c'est le seul cas qui fait **mieux que le bot actuel sur les trois périodes récentes** : +191 % au lieu de +90 % (2024-2025), +71 % au lieu de +65 % (2026), +47 % au lieu de +33 % (n° 31-100). Mais la pire baisse atteint 43 % sur les n° 31-100 et 27 % en 2020-2023 : le garde-fou des 30 % fixé d'avance n'est pas respecté. Réduire le risque pour ramener la baisse sous 30 % réduirait le gain d'autant, et il ne battrait plus le bot.
- **Avec BTC qui a cassé (D1) + T3** : la baisse reste à 39 % (4h) et 42 % (1h) sur les n° 31-100, et le résultat 2026 est moins bon que le bot (4h : +58 % au lieu de +65 %).
- **1h, 1h expérimentale, 15 min** : rien ne s'améliore assez.
