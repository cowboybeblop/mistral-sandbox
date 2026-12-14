# Règle F4 « risque selon la prime » — validation 2024-2025

Protocole : `DERIVES_PROTOCOLE.md` (ajout du 14/12/2026). Script : `study/derives_taille.js`. Seuils figés sur 2022-2023 : primeZ orientée ≤ 0.212 → risque 1 % ; ≥ 0.809 → 0,5 % ; sinon 0,75 %. **Critère** : MAR meilleur que le bot, pire baisse au plus 2 points au-dessus. F3 (financement) est donnée pour comparaison.

## En bref

- **4h : F4 échoue.** Le rendement est un peu meilleur (+99 % contre +90 %), mais la pire baisse aussi (22 % contre 20 %), et le MAR baisse (1,83 contre 1,91). Les trades à prime haute font même +0,43 R : l'effet vu en 2022-2023 (+0,07 R) ne se retrouve pas.
- **1h : F4 passe.** MAR 0,87 contre 0,74, pire baisse 19 % contre 17 % (2 points autorisés). La gradation attendue est là : +0,36 R quand la prime est basse, +0,31 au milieu, −0,02 quand elle est haute.
- **F3 (le financement) fait mieux que F4 dans les deux cas** : MAR 2,35 en 4h, 1,14 en 1h. La prime n'apporte rien de plus que le financement, qu'on suit déjà en direct.

## Sélection 2022-2023 (information : les seuils en viennent)

| Stratégie | Trades | Données de prime | R moyen : prime basse · milieu · haute | Bot (0,75 %) | F4 prime | F3 financement | Verdict F4 |
|---|---|---|---|---|---|---|---|
| 4h | 261 | 90 % | +1.11 (78) · +0.06 (78) · +0.07 (79) | +56 %, baisse 20 %, MAR 1.23 | **+81 %, baisse 20 %, MAR 1.75** | +67 %, baisse 22 %, MAR 1.35 | information |
| 1h | 156 | 90 % | +1.50 (55) · +0.83 (40) · +0.39 (45) | +117 %, baisse 16 %, MAR 2.89 | **+141 %, baisse 17 %, MAR 3.23** | +132 %, baisse 18 %, MAR 2.88 | information |

## Validation 2024-2025, top 30

| Stratégie | Trades | Données de prime | R moyen : prime basse · milieu · haute | Bot (0,75 %) | F4 prime | F3 financement | Verdict F4 |
|---|---|---|---|---|---|---|---|
| 4h | 309 | 100 % | +0.57 (105) · -0.00 (101) · +0.43 (103) | +90 %, baisse 20 %, MAR 1.91 | **+99 %, baisse 22 %, MAR 1.83** | +109 %, baisse 19 %, MAR 2.35 | échoue |
| 1h | 181 | 100 % | +0.36 (77) · +0.31 (54) · -0.02 (50) | +27 %, baisse 17 %, MAR 0.74 | **+35 %, baisse 19 %, MAR 0.87** | +43 %, baisse 17 %, MAR 1.14 | **passe** |
