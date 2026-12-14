# Règle F4 « risque selon la prime » — test final (2026 et n° 31-100)

Protocole : `DERIVES_PROTOCOLE.md` (ajout du 14/12/2026). Script : `study/derives_taille.js`. Seuils figés sur 2022-2023 : primeZ orientée ≤ 0.212 → risque 1 % ; ≥ 0.809 → 0,5 % ; sinon 0,75 %. **Critère** : MAR meilleur que le bot, pire baisse au plus 2 points au-dessus. F3 (financement) est donnée pour comparaison.

## En bref

- **1h : F4 passe le test final à la lettre, sur les deux ensembles**, mais de peu :
  - **top 30 2026** : MAR 9,82 contre 9,66 (+67 % contre +62 %), pire baisse 7 % contre 6 % ;
  - **n° 31-100 2024-2026** : MAR 0,41 contre 0,29 (+30 % contre +24 %), pire baisse 22 % contre 26 %.
- **Mais le mécanisme ne se voit plus.** En 2026, les trades à prime haute font +0,57 R (11 trades seulement), comme ceux à prime basse (+0,62). Sur les n° 31-100, c'est même l'inverse : +0,20 R quand la prime est haute, +0,08 quand elle est basse. Le gain du portefeuille vient donc surtout du hasard de la taille des positions, pas d'un effet de la prime : sur ces deux ensembles, la règle passe sans que sa raison d'être tienne.
- **4h : jugée seulement pour information** (déjà rejetée en validation). Elle échoue encore : MAR 9,34 contre 9,71 en 2026, et 0,42 contre 0,60 sur les n° 31-100.
- **F3 reste la meilleure façon de mesurer la foule** : en 2026, MAR 10,73 en 4h et 9,59 en 1h. Elle n'est pas calculable sur les n° 31-100 (pas de fichier de financement pour ces cryptos).
- **Verdict** : F4 en 1h est « retenue de justesse », comme F3 en 4h l'avait été. Elle ne mérite au mieux qu'un suivi en direct fictif, à côté de « 1h foule ». Je ne recommande pas de l'adopter.

## Test final 2026, top 30

| Stratégie | Trades | Données de prime | R moyen : prime basse · milieu · haute | Bot (0,75 %) | F4 prime | F3 financement | Verdict F4 |
|---|---|---|---|---|---|---|---|
| 4h | 138 | 97 % | +0.69 (55) · +0.18 (46) · +0.94 (33) | +65 %, baisse 7 %, MAR 9.71 | **+63 %, baisse 7 %, MAR 9.34** | +75 %, baisse 7 %, MAR 10.73 | échoue |
| 1h | 93 | 100 % | +0.62 (34) · +0.84 (48) · +0.57 (11) | +62 %, baisse 6 %, MAR 9.66 | **+67 %, baisse 7 %, MAR 9.82** | +66 %, baisse 7 %, MAR 9.59 | **passe** |

## Test final n° 31-100, 2024-2026

| Stratégie | Trades | Données de prime | R moyen : prime basse · milieu · haute | Bot (0,75 %) | F4 prime | F3 financement | Verdict F4 |
|---|---|---|---|---|---|---|---|
| 4h | 988 | 96 % | -0.01 (347) · -0.04 (374) · -0.07 (229) | +33 %, baisse 17 %, MAR 0.60 | **+29 %, baisse 21 %, MAR 0.42** | — (financement indisponible) | échoue |
| 1h | 653 | 97 % | +0.08 (280) · +0.01 (237) · +0.20 (118) | +24 %, baisse 26 %, MAR 0.29 | **+30 %, baisse 22 %, MAR 0.41** | — (financement indisponible) | **passe** |
