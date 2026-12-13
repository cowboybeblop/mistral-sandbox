# Stratégie 15 min expérimentale du bot fictif — optimisation et vérification

Script : `study/m15_bot_optim.js`. Même moteur que les stratégies 4h et 1h du bot (cassure de Bollinger, `app/strat_engine.js`), appliqué aux bougies 15 min, avec les mêmes filtres. Frais OKX 0,1 % par côté + glissement ; portefeuille du bot (10 000 $, risque 0,75 %, 5 positions, levier 3). **t hebdo** = t des sommes de R par semaine.


## En bref

- **Aucun des 54 réglages 15 min ne gagne, frais compris, sur 2020-2023.** Leur R moyen va de −0,07 à +0,01 R. Aucun ne remplit la règle de choix fixée d'avance (positif, au moins 300 trades, voisins positifs). Le réglage le moins mauvais (130 × 2,9, stop 2 ATR, volume ≥ 2×) a été pris par défaut : −0,01 R par trade. Son portefeuille finit à +40 %, mais uniquement grâce à l'enchaînement des trades, avec une pire baisse de 38 %.
- **Vérifié une seule fois, il perd : −36 % sur 2024-2025 et −37 % en 2026** (pire baisse 51 %).
- Cela confirme toutes les études 15 min précédentes : un aller-retour coûte environ 0,37 ATR 15 min, et la cassure de Bollinger ne rapporte pas assez par trade pour le payer.
- **Décision : la stratégie n'est pas ajoutée au bot fictif telle quelle.** Le bot et le tableau de bord savent gérer l'unité 15 min ; il suffirait d'une ligne dans `live/config.json` si l'on veut quand même la suivre en direct, comme « perdante attendue ».

## Choix sur 2020-2023 (top 30) — 54 réglages

Règle de choix fixée avant le lancement : meilleur MAR parmi les réglages positifs, avec au moins 300 trades, dont les deux voisins de multiplicateur sont positifs (plateau). 0 réglage(s) remplissent ces conditions.

| Réglage | Trades | Gagnants | R moyen | t hebdo | Portefeuille | Pire baisse | MAR | Plateau |
|---|---|---|---|---|---|---|---|---|
| 130 × 2.9, stop 2 ATR, volume ≥ 2× **(choisi)** | 3433 | 35 % | -0.01 | -0.3 | +40 % | 38 % | 0.23 | non |
| 130 × 3.3, stop 2 ATR, volume ≥ 2× | 2431 | 36 % | -0.02 | -0.5 | +27 % | 37 % | 0.17 | non |
| 260 × 2.5, stop 2 ATR, volume libre | 3005 | 28 % | -0.02 | -0.4 | +28 % | 44 % | 0.15 | non |
| 130 × 2.9, stop 1 ATR, volume ≥ 2× | 3437 | 29 % | -0.03 | -0.5 | +19 % | 47 % | 0.09 | non |
| 260 × 2.9, stop 2 ATR, volume ≥ 2× | 1628 | 30 % | +0.01 | 0.1 | +10 % | 43 % | 0.05 | non |
| 260 × 2.5, stop 2 ATR, volume ≥ 2× | 1979 | 30 % | -0.01 | -0.2 | +6 % | 49 % | 0.03 | non |
| 130 × 3.3, stop 2 ATR, volume libre | 3377 | 35 % | -0.03 | -0.6 | +5 % | 37 % | 0.03 | non |
| 130 × 2.5, stop 2 ATR, volume ≥ 2× | 4174 | 33 % | -0.03 | -0.9 | +4 % | 43 % | 0.03 | non |
| 130 × 2.5, stop 2 ATR, volume libre | 6426 | 33 % | -0.05 | -1.4 | -4 % | 60 % | -0.01 | non |
| 260 × 2.5, stop 1 ATR, volume libre | 3008 | 22 % | -0.04 | -0.6 | -9 % | 62 % | -0.04 | non |
| 130 × 2.9, stop 2 ATR, volume libre | 5092 | 34 % | -0.03 | -0.7 | -11 % | 61 % | -0.05 | non |
| 130 × 3.3, stop 1 ATR, volume ≥ 2× | 2435 | 30 % | -0.05 | -1.0 | -8 % | 39 % | -0.05 | non |
| 260 × 3.3, stop 2 ATR, volume libre | 1717 | 29 % | -0.03 | -0.4 | -11 % | 48 % | -0.06 | non |
| 260 × 3.3, stop 2 ATR, volume ≥ 2× | 1175 | 30 % | -0.02 | -0.3 | -12 % | 40 % | -0.08 | non |
| 260 × 2.5, stop 1 ATR, volume ≥ 2× | 1982 | 23 % | -0.04 | -0.5 | -22 % | 67 % | -0.09 | non |
| 260 × 2.9, stop 2 ATR, volume libre | 2431 | 28 % | -0.03 | -0.5 | -16 % | 47 % | -0.09 | non |
| 130 × 2.9, stop 1 ATR, volume libre | 5098 | 28 % | -0.05 | -1.1 | -23 % | 66 % | -0.09 | non |
| 130 × 2.9, stop 0.5 ATR, volume ≥ 2× | 3439 | 25 % | -0.07 | -1.2 | -20 % | 56 % | -0.09 | non |
| 260 × 2.9, stop 1 ATR, volume ≥ 2× | 1628 | 24 % | -0.03 | -0.4 | -17 % | 44 % | -0.11 | non |
| 130 × 3.3, stop 1 ATR, volume libre | 3381 | 29 % | -0.05 | -0.9 | -18 % | 45 % | -0.11 | non |
| 260 × 2.5, stop 0.5 ATR, volume ≥ 2× | 1982 | 19 % | -0.09 | -1.0 | -35 % | 71 % | -0.14 | non |
| 130 × 2.5, stop 1 ATR, volume ≥ 2× | 4182 | 27 % | -0.08 | -1.9 | -33 % | 59 % | -0.16 | non |
| 130 × 2.5, stop 0.5 ATR, volume ≥ 2× | 4184 | 23 % | -0.11 | -2.2 | -37 % | 64 % | -0.17 | non |
| 260 × 2.5, stop 0.5 ATR, volume libre | 3008 | 17 % | -0.13 | -1.6 | -45 % | 74 % | -0.19 | non |
| 260 × 2.9, stop 1 ATR, volume libre | 2431 | 22 % | -0.07 | -0.9 | -35 % | 50 % | -0.20 | non |
| 130 × 2.9, stop 0.5 ATR, volume libre | 5100 | 24 % | -0.09 | -1.6 | -51 % | 72 % | -0.23 | non |
| 130 × 3.3, stop 0.5 ATR, volume ≥ 2× | 2435 | 26 % | -0.09 | -1.4 | -41 % | 53 % | -0.24 | non |
| 130 × 2.5, stop 1 ATR, volume libre | 6448 | 26 % | -0.11 | -2.6 | -52 % | 68 % | -0.25 | non |
| 260 × 3.3, stop 1 ATR, volume ≥ 2× | 1175 | 22 % | -0.11 | -1.3 | -43 % | 51 % | -0.26 | non |
| 260 × 3.3, stop 1 ATR, volume libre | 1717 | 22 % | -0.11 | -1.3 | -50 % | 60 % | -0.26 | non |
| 260 × 2.9, stop 0.5 ATR, volume ≥ 2× | 1630 | 19 % | -0.10 | -1.1 | -49 % | 57 % | -0.27 | non |
| 65 × 2.9, stop 2 ATR, volume ≥ 2× | 6903 | 38 % | -0.07 | -2.7 | -48 % | 54 % | -0.28 | non |
| 130 × 2.5, stop 0.5 ATR, volume libre | 6452 | 22 % | -0.15 | -2.8 | -58 % | 69 % | -0.28 | non |
| 65 × 3.3, stop 1 ATR, volume ≥ 2× | 4608 | 33 % | -0.12 | -3.3 | -54 % | 60 % | -0.29 | non |
| 65 × 3.3, stop 2 ATR, volume ≥ 2× | 4605 | 38 % | -0.08 | -2.9 | -52 % | 56 % | -0.30 | non |
| 130 × 3.3, stop 0.5 ATR, volume libre | 3382 | 24 % | -0.09 | -1.5 | -58 % | 60 % | -0.32 | non |
| 65 × 3.3, stop 0.5 ATR, volume ≥ 2× | 4610 | 30 % | -0.15 | -3.7 | -59 % | 60 % | -0.33 | non |
| 65 × 2.9, stop 2 ATR, volume libre | 10142 | 37 % | -0.08 | -3.7 | -60 % | 62 % | -0.33 | non |
| 260 × 2.9, stop 0.5 ATR, volume libre | 2434 | 17 % | -0.15 | -1.7 | -68 % | 74 % | -0.33 | non |
| 65 × 2.9, stop 1 ATR, volume ≥ 2× | 6918 | 34 % | -0.10 | -3.2 | -59 % | 59 % | -0.34 | non |
| 260 × 3.3, stop 0.5 ATR, volume libre | 1717 | 17 % | -0.17 | -1.8 | -67 % | 71 % | -0.34 | non |
| 65 × 3.3, stop 2 ATR, volume libre | 6221 | 37 % | -0.09 | -3.3 | -63 % | 64 % | -0.35 | non |
| 260 × 3.3, stop 0.5 ATR, volume ≥ 2× | 1175 | 17 % | -0.19 | -2.0 | -66 % | 67 % | -0.35 | non |
| 65 × 2.9, stop 0.5 ATR, volume ≥ 2× | 6927 | 30 % | -0.15 | -4.1 | -65 % | 65 % | -0.35 | non |
| 65 × 2.5, stop 2 ATR, volume ≥ 2× | 8367 | 37 % | -0.07 | -2.9 | -65 % | 65 % | -0.36 | non |
| 65 × 3.3, stop 1 ATR, volume libre | 6225 | 33 % | -0.13 | -3.7 | -69 % | 69 % | -0.37 | non |
| 65 × 2.9, stop 1 ATR, volume libre | 10170 | 33 % | -0.13 | -4.2 | -70 % | 70 % | -0.37 | non |
| 65 × 2.5, stop 2 ATR, volume libre | 13233 | 36 % | -0.09 | -4.5 | -71 % | 71 % | -0.38 | non |
| 65 × 2.5, stop 1 ATR, volume ≥ 2× | 8381 | 33 % | -0.10 | -3.2 | -75 % | 75 % | -0.39 | non |
| 65 × 2.9, stop 0.5 ATR, volume libre | 10184 | 28 % | -0.18 | -5.2 | -76 % | 76 % | -0.40 | non |
| 65 × 3.3, stop 0.5 ATR, volume libre | 6227 | 29 % | -0.17 | -4.4 | -76 % | 76 % | -0.40 | non |
| 65 × 2.5, stop 0.5 ATR, volume ≥ 2× | 8403 | 29 % | -0.15 | -4.2 | -79 % | 79 % | -0.41 | non |
| 65 × 2.5, stop 1 ATR, volume libre | 13276 | 32 % | -0.13 | -5.0 | -80 % | 80 % | -0.42 | non |
| 65 × 2.5, stop 0.5 ATR, volume libre | 13313 | 27 % | -0.19 | -6.1 | -83 % | 83 % | -0.43 | non |

## Vérification du réglage choisi (130 × 2.9, stop 2 ATR, volume ≥ 2×), lancée une seule fois

| Période | Trades | Gagnants | R moyen | t hebdo | Portefeuille | Pire baisse | MAR | R moyen par année |
|---|---|---|---|---|---|---|---|---|
| Choix : 2020-2023 | 3433 | 35 % | -0.01 | -0.3 | +40 % | 38 % | 0.23 | 2020 +0.13 · 2021 -0.05 · 2022 -0.04 · 2023 -0.08 |
| 2024-2025 (top 30) | 2150 | 35 % | -0.01 | -0.2 | -36 % | 38 % | -0.53 | 2024 +0.00 · 2025 -0.03 |
| 2026 (top 30 2026) | 771 | 37 % | -0.10 | -1.4 | -37 % | 51 % | -0.77 | 2026 -0.10 |