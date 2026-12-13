# Deux autres tours « à l’envers » : retest après épuisement, retournement après échec

Règles exactes et garde-fous : en-tête de `study/inverses_2_3.js`. Bougies 5 min, BTC + top 30 de chaque année, 2020 → nov. 2026, frais OKX.

## En bref

- **A, retest de la bande après une bougie d’épuisement** (l’inverse du filtre anti-épuisement) :
  - 4h : sans intérêt, autour de 0 R, positive 3 années sur 6 seulement ;
  - 1h : excellente sur 2020-2025 (+0,55 R par trade, positive 6 années sur 6, portefeuille avec le bot +1029 % au lieu de +291 %) ;
  - **mais elle s’effondre au test final 2026** : −0,26 R par trade, et le bot avec cette règle tombe à +15 % au lieu de +58 %. Le garde-fou 2026 a fait son travail. Cette règle marchait sur le passé, mais ne tient plus. **Rejetée.**
- **B, se retourner quand le trade du bot est stoppé** (l’inverse d’un trade perdant) : **perd presque chaque année**, en 4h (−0,26 à −0,31 R) comme en 1h. **Rejetée.**
- Ce que B apprend : après l’échec d’une cassure, que ce soit une fausse cassure ou un stop touché, le prix repart le plus souvent dans le sens de la cassure. On retrouve le même constat que pour la « re-cassure du piège » (`PIEGE_RECASSE.md`), la seule piste qui tient en 2026.

## 4h

| Entrée | Trades 2020-25 | Gagnants | Moyenne | 2020 | 2021 | 2022 | 2023 | 2024 | 2025 | Années > 0 | BTC + top 10 | n° 11-30 | Seule (portefeuille 2020-25) | Avec le bot actuel (2020-25) | Retenue ? |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Bot actuel (cassure, clôture) | 941 | 35 % | +0.32 | +0.42 | +0.20 | +0.28 | +0.34 | +0.13 | +0.54 | — | +0.37 | +0.29 | +301 % · baisse 17 % | — | — |
| A1 retest de la bande après une bougie d’épuisement (ordre 3 bougies) | 838 | 18 % | +0.00 | -0.18 | +0.34 | +0.18 | +0.03 | -0.09 | -0.30 | 3/6 | +0.05 | -0.02 | -23 % · baisse 35 % | +273 % · baisse 29 % | non |
| A2 retest (ordre 1 bougie) | 635 | 19 % | +0.09 | -0.17 | +0.38 | +0.52 | +0.12 | -0.08 | -0.18 | 3/6 | +0.16 | +0.06 | +0 % · baisse 29 % | +335 % · baisse 27 % | non |
| B1 retournement quand le bot est stoppé en ≤ 5 bougies | 205 | 42 % | -0.31 | -0.49 | -0.40 | -0.46 | -0.22 | +0.08 | -0.06 | 1/6 | -0.40 | -0.27 | -36 % · baisse 36 % | +238 % · baisse 17 % | non |
| B2 retournement après n’importe quel stop du bot | 466 | 49 % | -0.26 | -0.38 | -0.34 | -0.43 | -0.05 | -0.04 | -0.25 | 0/6 | -0.33 | -0.22 | -57 % · baisse 57 % | +158 % · baisse 23 % | non |

**Test final 2026 — 4h**

Aucune façon retenue : rien à tester en 2026.

## 1h

| Entrée | Trades 2020-25 | Gagnants | Moyenne | 2020 | 2021 | 2022 | 2023 | 2024 | 2025 | Années > 0 | BTC + top 10 | n° 11-30 | Seule (portefeuille 2020-25) | Avec le bot actuel (2020-25) | Retenue ? |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Bot actuel (cassure, clôture) | 531 | 35 % | +0.46 | +0.28 | +0.47 | +1.16 | +0.47 | +0.07 | +0.39 | — | +0.56 | +0.40 | +291 % · baisse 16 % | — | — |
| A1 retest de la bande après une bougie d’épuisement (ordre 3 bougies) | 940 | 25 % | +0.40 | +0.57 | +0.28 | -0.00 | +0.52 | +0.51 | +0.57 | 5/6 | +0.48 | +0.36 | +394 % · baisse 27 % | +853 % · baisse 23 % | **oui** |
| A2 retest (ordre 1 bougie) | 747 | 27 % | +0.55 | +0.80 | +0.34 | +0.05 | +0.64 | +0.74 | +0.80 | 6/6 | +0.58 | +0.54 | +534 % · baisse 24 % | +1029 % · baisse 22 % | **oui** |
| B1 retournement quand le bot est stoppé en ≤ 5 bougies | 30 | 57 % | -0.04 | -0.22 | -0.08 | -0.41 | +0.06 | -0.09 | +0.49 | 2/6 | +0.00 | -0.07 | -1 % · baisse 4 % | +282 % · baisse 15 % | non |
| B2 retournement après n’importe quel stop du bot | 264 | 53 % | -0.20 | -0.26 | -0.16 | -0.40 | -0.19 | -0.14 | -0.11 | 0/6 | -0.11 | -0.25 | -34 % · baisse 34 % | +186 % · baisse 18 % | non |

**Test final 2026 — 1h**

| Entrée | Trades 2026 | Gagnants | Moyenne | Seule (2026) | Bot actuel seul (2026) | Bot actuel + inverse (2026) | Bot actuel + inverse (2020 → nov. 2026) |
|---|---|---|---|---|---|---|---|
| A1 retest de la bande après une bougie d’épuisement (ordre 3 bougies) | 146 | 22 % | +0.05 | +2 % · baisse 28 % | +58 % · baisse 7 % | +36 % · baisse 19 % | +1072 % · baisse 23 % (seul : +470 % · baisse 16 %) |
| A2 retest (ordre 1 bougie) | 108 | 19 % | -0.26 | -20 % · baisse 26 % | +58 % · baisse 7 % | +15 % · baisse 21 % | +1144 % · baisse 22 % (seul : +470 % · baisse 16 %) |

