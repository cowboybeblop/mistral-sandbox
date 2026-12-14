# Règle « suivre la 4h » sur les touches de la bande basse en 15 min — résultat

Protocole figé avant le premier calcul : `REGLE_4H_15M_PROTOCOLE.md`. Script : `study/regle_4h_15m.js`. Bougies 5 min Binance, top 30 de chaque année, premières touches, entrée au marché au prix de contact, stop et objectif ±2,5 ATR, 24 h, frais OKX.

## En bref

- **La règle est rejetée.** Sur 82 507 touches en 2020-2023, suivre la 4h donne le bon sens **50 % du temps**, exactement comme pile ou face. Après frais, le résultat est de **−0,17 R** par trade (pile ou face : −0,18 R). Même chose en 2024-2025 : 37 282 touches, −0,16 R, 50 % de bons sens. 0 semestre positif sur 12.
- **La perte, ce sont les frais.** Tous les témoins perdent autant (−0,12 à −0,22 R), quel que soit le sens choisi : sans avantage de direction, un aller-retour coûte environ 0,17 R pour un trade de ±2,5 ATR. Avec une cible plus proche (±1,5 ATR), les frais pèsent plus et la perte double (−0,30 R).
- **Les variantes ne changent rien** : la 1h au lieu de la 4h, ou l'EMA 50 au lieu de l'EMA 200, donnent −0,15 à −0,17 R.
- **Les 33 sur 60 du test à l'aveugle étaient du hasard.** C'est le schéma déjà vu avec les purges éclair : une impression tirée de quelques dizaines de cas disparaît sur des dizaines de milliers.
- Un détail sans valeur pratique : « toujours vendre » perd un peu moins que « toujours acheter » (2022, 2024, 2025). C'est la tendance baissière de ces années, et ça reste perdant (−0,12 R).

## Sélection 2020-2023

| Groupe | Trades | Gagnants | R moyen | t hebdo |
|---|---|---|---|---|
| **Règle : suivre la 4h (EMA 200)** | 82507 | 50 % | **-0.17** | -16.32 |
| — dont achats (4h au-dessus) | 38738 | 50 % | **-0.17** | -12.19 |
| — dont ventes (4h en dessous) | 43769 | 51 % | **-0.17** | -10.24 |
| Témoin : pile ou face | 82507 | 50 % | **-0.18** | -29.14 |
| Témoin : toujours acheter | 82507 | 49 % | **-0.19** | -16.05 |
| Témoin : toujours vendre | 82507 | 50 % | **-0.16** | -13.75 |
| Témoin : règle inversée | 82507 | 50 % | **-0.18** | -18.47 |
| Variante : sens de la 1h (EMA 200) | 82459 | 50 % | **-0.17** | -15.55 |
| Variante : 4h EMA 50 | 82507 | 50 % | **-0.17** | -15.75 |
| Variante : stop et objectif ±1,5 ATR | 82507 | 50 % | **-0.30** | -25.14 |

Bon sens annoncé (objectif touché avant le stop) : 50 % ; stop d'abord : 49 % ; sortie à 24 h : 1 %.

## Validation 2024-2025 (sans les 200 cas des tests à l'aveugle)

| Groupe | Trades | Gagnants | R moyen | t hebdo |
|---|---|---|---|---|
| **Règle : suivre la 4h (EMA 200)** | 37282 | 50 % | **-0.16** | -10.99 |
| — dont achats (4h au-dessus) | 14903 | 47 % | **-0.21** | -8.90 |
| — dont ventes (4h en dessous) | 22379 | 52 % | **-0.12** | -5.12 |
| Témoin : pile ou face | 37282 | 50 % | **-0.18** | -23.96 |
| Témoin : toujours acheter | 37282 | 48 % | **-0.22** | -11.02 |
| Témoin : toujours vendre | 37282 | 52 % | **-0.12** | -6.29 |
| Témoin : règle inversée | 37282 | 50 % | **-0.18** | -12.14 |
| Variante : sens de la 1h (EMA 200) | 37282 | 51 % | **-0.15** | -10.99 |
| Variante : 4h EMA 50 | 37282 | 51 % | **-0.15** | -10.90 |
| Variante : stop et objectif ±1,5 ATR | 37282 | 50 % | **-0.28** | -21.05 |

Bon sens annoncé (objectif touché avant le stop) : 50 % ; stop d'abord : 49 % ; sortie à 24 h : 0 %.

## Année par année (règle, 2020-2025)

| Année | Trades | R moyen | Achats | Ventes | Toujours acheter | Toujours vendre |
|---|---|---|---|---|---|---|
| 2020 | 20702 | -0.17 | -0.16 | -0.18 | -0.17 | -0.18 |
| 2021 | 20497 | -0.11 | -0.11 | -0.11 | -0.12 | -0.11 |
| 2022 | 20518 | -0.14 | -0.18 | -0.12 | -0.22 | -0.12 |
| 2023 | 20790 | -0.27 | -0.24 | -0.29 | -0.26 | -0.24 |
| 2024 | 19118 | -0.17 | -0.21 | -0.13 | -0.21 | -0.11 |
| 2025 | 18164 | -0.15 | -0.22 | -0.11 | -0.23 | -0.12 |

Semestres positifs : **0 sur 12**. Total 2020-2025 : -20007 R.

## Critères du protocole

| Critère | Résultat |
|---|---|
| Sélection : R > 0 et t hebdo ≥ 2 | **non** |
| Sélection : ≥ 0,1 R de mieux que « toujours acheter » et « toujours vendre » | **non** |
| Sélection : achats et ventes positifs séparément | **non** |
| Sélection : ≥ 300 trades | oui |
| Validation : R > 0 et t hebdo ≥ 2 | **non** |
| ≥ 9 semestres positifs sur 12 | **non** |
| Aucune crypto > 30 % du gain | **non** |

**Verdict : la règle est rejetée.**
