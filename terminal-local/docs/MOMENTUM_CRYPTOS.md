# Momentum entre cryptos : une 2e stratégie pour mélanger au bot

Protocole, variantes et critères figés dans l’en-tête de `study/momentum_cryptos.js` avant le premier lancement. Chaque lundi, achat des cryptos du top 30 (de l’année, sans biais du survivant) qui ont le plus monté ; frais OKX à chaque rééquilibrage.

## En bref

**Échec net : à ne pas utiliser.**

- **2020-2023 (sélection) : spectaculaire.**
  - M2 (les 5 cryptos qui ont le plus monté sur 28 jours, seulement quand BTC est au-dessus de sa moyenne 50 jours) fait +2250 %, Sharpe 1,48.
  - Les variantes 14 et 56 jours font pareil.
  - Mélangé à 50/50 avec le bot 4h : Sharpe 1,68 contre 1,01 pour le bot seul.
  - Tous les critères sont remplis.
- **2024-2025 (test) : effondrement.**
  - M2 fait **−71 %**, avec une pire baisse de 80 %. Toutes les variantes perdent.
  - Le mélange avec le bot fait −17 %, alors que le bot seul fait +91 %.
- **Pourquoi :** 2020-2021 était une hausse générale des altcoins, où acheter ce qui monte marchait par construction. Depuis 2024, les cryptos qui ont le plus monté sur un mois (souvent des memecoins récents) retombent aussitôt. Le filtre BTC n’y change rien.
- **Leçon :** même une stratégie « classique » et simple, avec des réglages ronds et un contrôle de robustesse, peut tenir 4 ans puis s’effondrer. C’est exactement ce que la séparation sélection / test sert à attraper. Le test final 2026 n’a pas été lancé, comme prévu par le protocole.

## Sélection 2020-2023

| Série | Semaines | Rendement | Pire baisse | Sharpe | Corrélation avec le bot |
|---|---|---|---|---|---|
| BTC gardé | 208 | +475 % | 75 % | +1.01 | -0.05 |
| Bot 4h | 208 | +161 % | 18 % | +1.01 | — |
| M1 | 208 | +211 % | 95 % | +0.78 | +0.06 |
| M2 | 208 | +2250 % | 52 % | +1.48 | +0.11 |
| M3 | 208 | +47 % | 53 % | +0.45 | +0.03 |
| M2-14 | 208 | +1871 % | 67 % | +1.39 | +0.08 |
| M2-56 | 208 | +2345 % | 51 % | +1.48 | +0.06 |
| 50 % bot + 50 % M2 | 208 | +893 % | 28 % | +1.68 | +0.45 |

Critères de sélection : Sharpe M2 > 0 et > BTC gardé ; M2-14 et M2-56 > 0 ; mélange > bot seul → **remplis**.

## Test 2024-2025

| Série | Semaines | Rendement | Pire baisse | Sharpe | Corrélation avec le bot |
|---|---|---|---|---|---|
| BTC gardé | 104 | +108 % | 30 % | +1.03 | +0.16 |
| Bot 4h | 104 | +91 % | 19 % | +1.24 | — |
| M1 | 104 | -76 % | 78 % | -0.43 | +0.25 |
| M2 | 104 | -71 % | 80 % | -0.52 | +0.28 |
| M3 | 104 | -18 % | 41 % | -0.30 | +0.04 |
| M2-14 | 104 | -53 % | 80 % | -0.03 | +0.19 |
| M2-56 | 104 | -63 % | 74 % | -0.36 | +0.31 |
| 50 % bot + 50 % M2 | 104 | -17 % | 54 % | -0.01 | +0.58 |

Critère : Sharpe du mélange > bot seul et pire baisse du mélange ≤ bot seul → **échec**.

