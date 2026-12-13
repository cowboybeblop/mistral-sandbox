# Mouvements — phase 2 : règles botables — test final (2026 et n° 31-100)

Protocole et règles figés avant ce lancement : `MOUVEMENTS_PROTOCOLE.md`. Script : `study/mouvements_strategies.js`. Bougies 4h, frais OKX 0,1 % par côté + glissement, entrée à la clôture, stop suiveur sur 10 bougies (sauf mention), 60 bougies max. Portefeuille : 10 000 $, risque 0,75 %, 5 positions, levier 3.

## En bref

- **Hypothèse jugée** : R1 en achats seulement, avec stop au bas de la bougie, pré-enregistrée (ajout 3 du protocole) après l'échec de la validation, où les achats étaient restés positifs. Elle est jugée une seule fois, sur des données jamais vues.
- **Échec sur les deux ensembles** : top 30 2026 : **−0,04 R** (77 trades, portefeuille 0 %, alors que la cassure de Bollinger fait +65 % sur la même période) ; cryptos n° 31-100 2024-2026 : **−0,01 R** (371 trades ; 2024 −0,23, 2025 −0,19, 2026 +0,24).
- Les +0,30 R des achats en validation n'étaient donc que du bruit ou un effet de période. On abandonne R1, sans retouche : l'étude des mouvements ne produit aucune stratégie.

## Top 30, 2026 (30 cryptos)

| Règle | Trades | Gagnants | R moyen | t | Hasard (jumeau) | Longs | Shorts | Semestres + | Sans top 5 % | Crypto n° 1 | Portefeuille | Pire baisse | MAR | Durée méd. | Verdict |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| R1 achats · stop au bas de la bougie | 77 | 26 % | **-0.04** | -0.3 | +0.05 | -0.04 (77) | +0.00 (0) | 1/2 | -0.28 | ZEC  | +0 % | 16 % | 0.00 | 13 |  |

**Par année (R moyen, nombre de trades)**

| Règle | 2026 |
|---|---|
| R1 achats · stop au bas de la bougie | -0.04 (77) |

**Information : la cassure de Bollinger 4h du bot sur la même période** : 138 trades, +0.58 R (t 2.8), sans les 5 % meilleurs +0.16 R, portefeuille +65 %, pire baisse 7 %.

| Règle | Trades en commun avec le bot (± 2 bougies) | Portefeuille commun bot + règle (8 places) |
|---|---|---|
| *Bot seul, 8 places* | — | +67 %, pire baisse 8 % |
| R1 achats · stop au bas de la bougie | 3 % | +56 %, pire baisse 11 % |

## N° 31-100, 2024-2026 (159 cryptos)

| Règle | Trades | Gagnants | R moyen | t | Hasard (jumeau) | Longs | Shorts | Semestres + | Sans top 5 % | Crypto n° 1 | Portefeuille | Pire baisse | MAR | Durée méd. | Verdict |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| R1 achats · stop au bas de la bougie | 371 | 31 % | **-0.01** | -0.2 | -0.05 | -0.01 (371) | +0.00 (0) | 2/6 | -0.28 | TON  | -2 % | 24 % | -0.02 | 14 |  |

**Par année (R moyen, nombre de trades)**

| Règle | 2024 | 2025 | 2026 |
|---|---|---|---|
| R1 achats · stop au bas de la bougie | -0.23 (120) | -0.19 (89) | +0.24 (162) |

**Information : la cassure de Bollinger 4h du bot sur la même période** : 988 trades, -0.04 R (t -0.8), sans les 5 % meilleurs -0.31 R, portefeuille +33 %, pire baisse 17 %.

| Règle | Trades en commun avec le bot (± 2 bougies) | Portefeuille commun bot + règle (8 places) |
|---|---|---|
| *Bot seul, 8 places* | — | +10 %, pire baisse 27 % |
| R1 achats · stop au bas de la bougie | 2 % | +1 %, pire baisse 25 % |
