# Mouvements — phase 2 : règles botables — validation (2024-2025)

Protocole et règles figés avant ce lancement : `MOUVEMENTS_PROTOCOLE.md`. Script : `study/mouvements_strategies.js`. Bougies 4h, frais OKX 0,1 % par côté + glissement, entrée à la clôture, stop suiveur sur 10 bougies (sauf mention), 60 bougies max. Portefeuille : 10 000 $, risque 0,75 %, 5 positions, levier 3.

## En bref

- **Échec.** R1 avec stop au bas de la bougie, retenu en sélection 2020-2023, fait **−0,04 R sur 183 trades** en 2024-2025 (2024 : −0,17 R, 2025 : +0,10 R). Le portefeuille finit à −2 % (pire baisse 16 %), contre +90 % pour la cassure de Bollinger du bot sur la même période.
- Les achats restent positifs (+0,30 R, 117 trades), mais les ventes s'effondrent (−0,63 R, 66 trades). En sélection, les ventes étaient les meilleures (+0,29 R). C'est le même renversement de régime que pour le momentum et la « fraîcheur ».
- D'après le protocole, on ne retouche pas la règle (pas de « R1 achats seulement » choisi sur ces données) et **on ne lance pas le test final** : 2026 et les cryptos n° 31-100 restent intacts pour une prochaine étude.

## Top 30, 2024-2025 (49 cryptos)

| Règle | Trades | Gagnants | R moyen | t | Hasard (jumeau) | Longs | Shorts | Semestres + | Sans top 5 % | Crypto n° 1 | Portefeuille | Pire baisse | MAR | Durée méd. | Verdict |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| R1 · stop au bas de la bougie | 183 | 32 % | **-0.04** | -0.3 | -0.00 | +0.30 (117) | -0.63 (66) | 2/4 | -0.35 | XLM  | -2 % | 16 % | -0.05 | 13 |  |

**Par année (R moyen, nombre de trades)**

| Règle | 2024 | 2025 |
|---|---|---|
| R1 · stop au bas de la bougie | -0.17 (93) | +0.10 (90) |

**Information : la cassure de Bollinger 4h du bot sur la même période** : 309 trades, +0.34 R (t 2.1), sans les 5 % meilleurs -0.14 R, portefeuille +90 %, pire baisse 20 %.

| Règle | Trades en commun avec le bot (± 2 bougies) | Portefeuille commun bot + règle (8 places) |
|---|---|---|
| *Bot seul, 8 places* | — | +86 %, pire baisse 25 % |
| R1 · stop au bas de la bougie | 2 % | +74 %, pire baisse 28 % |
