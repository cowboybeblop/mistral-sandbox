# Repli sur la moyenne après un rejet de la bande haute, version « tout en Bollinger » (15 min) — résultat

Protocole figé avant le premier calcul : `REPLI_BOLLINGER_15M_PROTOCOLE.md`. Script : `study/repli_bollinger_15m.js`. Tendance : clôture au-dessus de la moyenne de la Bollinger longue 1040 × 2,9 (~11 jours), qui monte sur 24 h. Bougies 5 min Binance, top 30 de chaque année. Achat limite à la moyenne de Bollinger 20 × 2 ; règle principale : stop 1,5 ATR, objectif au plus haut du rejet, 8 h max, frais OKX (entrée et objectif en limite 0,08 %, stop au marché).

## En bref

- **La version tout en Bollinger est rejetée elle aussi, et donne presque exactement le même résultat que la version EMA.** Sur 55 409 replis en 2020-2023 : −0,03 R avant frais, **−0,24 R après**. Sur 23 285 replis en 2024-2025 : −0,05 R avant frais, **−0,26 R après**. 0 semestre positif sur 12.
- **Changer l'indicateur de tendance ne change rien.** EMA 50/200, moyenne de la Bollinger longue (11 jours) ou moyenne 20 qui monte : tout reste entre −0,03 et 0 avant frais. Le problème n'est pas le filtre : c'est le repli sur la moyenne en 15 min, qui n'a pas d'avantage de départ.
- **Seule variante un peu différente** : acheter les replis dans les 24 h qui suivent une cassure de la bande haute longue (le signal du bot transposé en 15 min). Elle fait **−0,05 R avant frais en 2020-2023**, puis **+0,04 R avant frais en 2024-2025**, soit encore −0,12 R après frais. Le signe change d'une période à l'autre, comme l'aléa, et le résultat reste perdant après frais. Ce n'est pas une piste.

## Sélection 2020-2023

| Groupe | Trades | Objectif atteint | Gagnants | R avant frais | **R après frais** | t hebdo |
|---|---|---|---|---|---|---|
| **Règle : tendance Bollinger longue + rejet de la bande haute + repli à la moyenne** | 55409 | 42 % | 44 % | -0.03 | **-0.24** | -17.56 |
| Témoin : repli à la moyenne en tendance Bollinger, sans rejet | 40459 | 39 % | 42 % | -0.01 | **-0.21** | -16.62 |
| Témoin : même règle sans tendance | 130799 | 43 % | 45 % | -0.02 | **-0.24** | -23.94 |
| Variante : tendance = moyenne 20 qui monte | 112221 | 42 % | 44 % | -0.02 | **-0.25** | -24.02 |
| Variante : après une cassure de la bande haute longue (signal du bot) dans les 24 h | 12206 | 39 % | 42 % | -0.05 | **-0.21** | -11.74 |
| Variante sortie : stop 2 ATR | 55409 | 47 % | 50 % | -0.03 | **-0.18** | -16.49 |

## Validation 2024-2025

| Groupe | Trades | Objectif atteint | Gagnants | R avant frais | **R après frais** | t hebdo |
|---|---|---|---|---|---|---|
| **Règle : tendance Bollinger longue + rejet de la bande haute + repli à la moyenne** | 23285 | 42 % | 43 % | -0.05 | **-0.26** | -11.15 |
| Témoin : repli à la moyenne en tendance Bollinger, sans rejet | 16806 | 39 % | 41 % | -0.03 | **-0.25** | -10.85 |
| Témoin : même règle sans tendance | 64014 | 43 % | 45 % | -0.03 | **-0.25** | -18.57 |
| Variante : tendance = moyenne 20 qui monte | 54068 | 43 % | 44 % | -0.03 | **-0.25** | -18.18 |
| Variante : après une cassure de la bande haute longue (signal du bot) dans les 24 h | 4765 | 44 % | 47 % | +0.04 | **-0.12** | -4.41 |
| Variante sortie : stop 2 ATR | 23285 | 47 % | 49 % | -0.05 | **-0.21** | -10.75 |

## Année par année (règle principale)

| Année | Trades | R avant frais | R après frais | Témoin sans rejet |
|---|---|---|---|---|
| 2020 | 15907 | -0.02 | -0.23 | -0.20 |
| 2021 | 14904 | -0.02 | -0.17 | -0.15 |
| 2022 | 10546 | -0.03 | -0.24 | -0.21 |
| 2023 | 14052 | -0.05 | -0.31 | -0.30 |
| 2024 | 13034 | -0.05 | -0.25 | -0.21 |
| 2025 | 10251 | -0.04 | -0.28 | -0.29 |

Semestres positifs : **0 sur 12**. Total 2020-2025 : -19250 R sur 78694 trades.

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
