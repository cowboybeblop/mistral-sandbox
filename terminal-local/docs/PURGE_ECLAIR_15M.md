# Purge éclair sur la bande basse en 15 min — résultat

Protocole figé avant le premier calcul : `PURGE_ECLAIR_15M_PROTOCOLE.md`. Script : `study/purge_eclair_15m.js`. Bougies 5 min Binance, top 30 de chaque année, premières touches avec prix de contact recalculé. Trade : achat limite à x* − 0,5 ATR, stop −2,5 ATR, objectif +2,5 ATR, 8 h, frais OKX.

## En bref

- **L'hypothèse est rejetée, nettement.**
  - Les purges éclair isolées (chute ≥ 1,7 ATR jusqu'à la bande basse en moins de 10 minutes, BTC calme) donnent **−0,15 R par trade** en 2020-2023 (2 807 trades, t hebdo −2,7) et **−0,20 R** en 2024-2025 (794 trades, t −2,8).
  - Seulement 2 semestres positifs sur 12.
  - Aucune variante (seuil 1,5 ou 2,0 ATR, fenêtre 5 ou 15 minutes) n'est positive.
- **Le signal existe, mais il ne rapporte rien.** Après une purge éclair, le scénario « hausse » sur 4 h arrive 43 % du temps, contre 32 % après une touche ordinaire. Le prix repart donc plus souvent vers le haut. Mais la baisse continue aussi souvent, et les frais et les sorties à 8 h effacent l'écart. Le trade fait à peine mieux que sur les autres touches (−0,15 contre −0,19 R) : c'est sous le seuil de +0,1 R fixé d'avance.
- **Les 9 cas vus à l'œil étaient de la chance**, l'erreur typique d'une galerie (leçons 2 et 11 du skill) : sur 3 448 cas, la « hausse » n'arrive que 43 % du temps.

## Sélection 2020-2023

| Groupe | Contacts | Trades exécutés | Gagnants | R moyen | t hebdo | Total R | Scénario « hausse » 4 h | Plus grosse part du gain |
|---|---|---|---|---|---|---|---|---|
| **Purge éclair, BTC calme (l'hypothèse)** | 3448 | 2807 | 46 % | **-0.15** | -2.70 | -414.9 | 43 % | — |
| Purge éclair, BTC touche aussi (témoin) | 546 | 443 | 42 % | **-0.23** | -2.51 | -102.4 | 43 % | — |
| Autres premières touches (témoin) | 78773 | 62585 | 41 % | **-0.19** | -13.99 | -11900.0 | 32 % | — |
| Variante : chute ≥ 1,5 ATR | 5080 | 4141 | 45 % | **-0.16** | -3.50 | -652.3 | 41 % | — |
| Variante : chute ≥ 2,0 ATR | 1963 | 1610 | 47 % | **-0.13** | -1.91 | -217.3 | 45 % | — |
| Variante : en 5 minutes | 1067 | 894 | 50 % | **-0.06** | -0.64 | -56.2 | 46 % | — |
| Variante : en 15 minutes | 7001 | 5728 | 44 % | **-0.17** | -5.02 | -997.7 | 40 % | — |

## Validation 2024-2025 (sans les 100 cas vus)

| Groupe | Contacts | Trades exécutés | Gagnants | R moyen | t hebdo | Total R | Scénario « hausse » 4 h | Plus grosse part du gain |
|---|---|---|---|---|---|---|---|---|
| **Purge éclair, BTC calme (l'hypothèse)** | 954 | 794 | 41 % | **-0.20** | -2.84 | -159.2 | 40 % | — |
| Purge éclair, BTC touche aussi (témoin) | 169 | 144 | 44 % | **-0.12** | -0.80 | -17.9 | 43 % | — |
| Autres premières touches (témoin) | 37596 | 30256 | 40 % | **-0.21** | -8.80 | -6324.9 | 32 % | — |
| Variante : chute ≥ 1,5 ATR | 1494 | 1232 | 38 % | **-0.27** | -4.87 | -333.8 | 37 % | — |
| Variante : chute ≥ 2,0 ATR | 504 | 428 | 42 % | **-0.17** | -1.79 | -74.7 | 43 % | — |
| Variante : en 5 minutes | 266 | 230 | 43 % | **-0.12** | -0.90 | -28.3 | 41 % | — |
| Variante : en 15 minutes | 2070 | 1740 | 39 % | **-0.25** | -4.61 | -437.4 | 37 % | — |

## Année par année et semestres (hypothèse, 2020-2025)

| Année | Trades | R moyen | Total R |
|---|---|---|---|
| 2020 | 841 | -0.09 | -73.9 |
| 2021 | 462 | +0.04 | 19.3 |
| 2022 | 824 | -0.35 | -289.3 |
| 2023 | 680 | -0.10 | -71.0 |
| 2024 | 363 | -0.08 | -29.3 |
| 2025 | 431 | -0.30 | -129.8 |

Semestres positifs : **2 sur 12**.

## Critères du protocole

| Critère | Résultat |
|---|---|
| Sélection : R > 0 et t hebdo ≥ 2 | **non** |
| Sélection : ≥ 0,1 R de mieux que les autres touches | **non** |
| Sélection : ≥ 200 trades exécutés | oui |
| Validation : R > 0 et t hebdo ≥ 2 | **non** |
| Aucune crypto > 30 % du gain (2020-2025) | **non** |
| ≥ 9 semestres positifs sur 12 | **non** |

**Verdict : l'hypothèse est rejetée.**
