# Repli sur la moyenne après un rejet de la bande haute, en tendance haussière (15 min) — résultat

Protocole figé avant le premier calcul : `REPLI_MOYENNE_15M_PROTOCOLE.md`. Script : `study/repli_moyenne_15m.js`. Bougies 5 min Binance, top 30 de chaque année. Achat limite à la moyenne de Bollinger 20 × 2 ; règle principale : stop 1,5 ATR, objectif au plus haut du rejet, 8 h max, frais OKX (entrée et objectif en limite 0,08 %, stop au marché).

## En bref

- **La règle est rejetée.** Sur 74 392 replis en 2020-2023 : **−0,02 R avant frais** et **−0,24 R après**. Sur 34 452 replis en 2024-2025 : −0,03 R avant frais et −0,25 R après. 0 semestre positif sur 12.
- **Il n'y a pas d'avantage, même avant frais.** Le prix revient au plus haut du rejet dans 42 % des cas. C'est presque exactement ce qu'il faut pour équilibrer un stop à 1,5 ATR, sans rien de plus.
- **Le « rejet » n'apporte rien.** Le témoin « repli à la moyenne en tendance, sans rejet » fait −0,00 R avant frais (−0,22 après), et la règle sans filtre de tendance fait aussi −0,02. La mèche de rejet visible, la tendance 4h, les autres stops ou objectifs : rien ne passe au-dessus de zéro avant frais.
- **Le piège de l'ordre limite** : un achat posé sur la moyenne n'est exécuté que si le prix **passe sous** la moyenne, c'est-à-dire quand le repli continue. Les replis qui rebondissent pile dessus ne remplissent pas l'ordre.
- **Les frais coûtent environ 0,22 R par trade**, même avec l'entrée et l'objectif en ordre limite : un aller-retour d'environ 0,2 % représente 0,2 à 0,3 ATR en 15 min.

## Sélection 2020-2023

| Groupe | Trades | Objectif atteint | Gagnants | R avant frais | **R après frais** | t hebdo |
|---|---|---|---|---|---|---|
| **Règle : tendance + rejet de la bande haute + repli à la moyenne** | 74392 | 42 % | 44 % | -0.02 | **-0.24** | -24.14 |
| Témoin : repli à la moyenne en tendance, sans rejet | 50328 | 39 % | 42 % | -0.00 | **-0.22** | -20.63 |
| Témoin : même règle sans filtre de tendance | 130799 | 43 % | 45 % | -0.02 | **-0.24** | -23.94 |
| Variante : rejet visible (mèche haute ≥ 40 %) | 29818 | 42 % | 44 % | -0.02 | **-0.24** | -19.71 |
| Variante : + 4h au-dessus de son EMA 200 | 45564 | 41 % | 43 % | -0.03 | **-0.23** | -15.80 |
| Variante sortie : stop 1 ATR | 74392 | 34 % | 35 % | -0.02 | **-0.35** | -26.45 |
| Variante sortie : stop 2 ATR | 74392 | 47 % | 50 % | -0.02 | **-0.18** | -21.59 |
| Variante sortie : objectif 1 R | 74392 | 48 % | 49 % | -0.02 | **-0.23** | -26.12 |
| Variante sortie : objectif 2 R | 74392 | 29 % | 34 % | -0.01 | **-0.24** | -18.49 |
| Variante sortie : objectif bande haute | 74392 | 44 % | 45 % | -0.02 | **-0.24** | -24.58 |

## Validation 2024-2025

| Groupe | Trades | Objectif atteint | Gagnants | R avant frais | **R après frais** | t hebdo |
|---|---|---|---|---|---|---|
| **Règle : tendance + rejet de la bande haute + repli à la moyenne** | 34452 | 42 % | 44 % | -0.03 | **-0.25** | -18.35 |
| Témoin : repli à la moyenne en tendance, sans rejet | 23058 | 39 % | 42 % | -0.01 | **-0.23** | -14.74 |
| Témoin : même règle sans filtre de tendance | 64014 | 43 % | 45 % | -0.03 | **-0.25** | -18.57 |
| Variante : rejet visible (mèche haute ≥ 40 %) | 14145 | 42 % | 44 % | -0.04 | **-0.26** | -14.64 |
| Variante : + 4h au-dessus de son EMA 200 | 18890 | 42 % | 44 % | -0.02 | **-0.23** | -10.81 |
| Variante sortie : stop 1 ATR | 34452 | 34 % | 35 % | -0.03 | **-0.37** | -22.23 |
| Variante sortie : stop 2 ATR | 34452 | 48 % | 50 % | -0.02 | **-0.19** | -16.24 |
| Variante sortie : objectif 1 R | 34452 | 48 % | 49 % | -0.02 | **-0.24** | -20.61 |
| Variante sortie : objectif 2 R | 34452 | 29 % | 34 % | -0.02 | **-0.25** | -12.49 |
| Variante sortie : objectif bande haute | 34452 | 44 % | 45 % | -0.03 | **-0.25** | -18.77 |

## Année par année (règle principale)

| Année | Trades | R avant frais | R après frais | Témoin sans rejet |
|---|---|---|---|---|
| 2020 | 19904 | -0.02 | -0.23 | -0.22 |
| 2021 | 19082 | -0.02 | -0.17 | -0.15 |
| 2022 | 16737 | -0.00 | -0.22 | -0.21 |
| 2023 | 18669 | -0.03 | -0.33 | -0.32 |
| 2024 | 18188 | -0.03 | -0.23 | -0.21 |
| 2025 | 16264 | -0.02 | -0.26 | -0.26 |

Semestres positifs : **0 sur 12**. Total 2020-2025 : -26128 R sur 108844 trades.

## Critères du protocole

| Critère | Résultat |
|---|---|
| Sélection : R > 0 et t hebdo ≥ 2 | **non** |
| Sélection : ≥ 0,1 R de mieux que le témoin sans rejet | **non** |
| Sélection : ≥ 300 trades | oui |
| Validation : R > 0 et t hebdo ≥ 2 | **non** |
| ≥ 9 semestres positifs sur 12 | **non** |
| Aucune crypto > 30 % du gain | **non** |

**Verdict : la règle est rejetée.**
