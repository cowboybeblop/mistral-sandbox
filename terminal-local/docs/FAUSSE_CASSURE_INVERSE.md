# L’inverse des fausses cassures : les trader dans l’autre sens

Idée : quand le prix passe la bande pendant la bougie (le bot aurait pu entrer, tous les filtres OK à cet instant) puis **revient dans la bande**, c’est un piège. On prend le **sens opposé**, vers la moyenne des bandes. Entrée possible **pendant la bougie** (F2, F3) : c’est ce qui donnerait plus de rythme. Bougies 5 min Binance, BTC + top 30 de chaque année, 2020 → novembre 2026, frais OKX. Script : `study/fausse_cassure_inverse.js`.

Réglages identiques partout : stop au-delà de l’extrême de la fausse cassure + 0,5 ATR ; sortie quand une clôture atteint la moyenne des bandes ; durée max 40 bougies (4h) / 160 (1h).

**Garde-fous :** 3 façons d’entrer écrites avant les tests, rien d’ajusté ensuite. Retenue si la moyenne par trade après frais est positive **au moins 5 années sur 6** (2020-2025) **et** pour les deux groupes. **2026 = test final**, regardé une seule fois.

## En bref

**Prendre la fausse cassure à l’envers perd, chaque année, en 4h comme en 1h** (−0,22 à −0,44 R par trade). Le stop, placé juste au-delà de l’extrême du piège, saute presque toujours : après une fausse cassure, le prix repasse le plus souvent au-delà de cet extrême. Ce constat a mené à l’étude suivante, `PIEGE_RECASSE.md`.

## 4h

| Entrée | Trades 2020-25 | Gagnants | Moyenne | 2020 | 2021 | 2022 | 2023 | 2024 | 2025 | Années > 0 | BTC + top 10 | n° 11-30 | Seule (portefeuille 2020-25) | Avec le bot actuel (2020-25) | Retenue ? |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Bot actuel (cassure, clôture) | 941 | 35 % | +0.32 | +0.42 | +0.20 | +0.28 | +0.34 | +0.13 | +0.54 | — | +0.37 | +0.29 | +301 % · baisse 17 % | — | — |
| F1 clôture revenue dans la bande | 1177 | 28 % | -0.22 | -0.33 | -0.22 | -0.29 | -0.07 | -0.10 | -0.33 | 0/6 | -0.28 | -0.20 | -81 % · baisse 81 % | -27 % · baisse 48 % | non |
| F2 retour : 1re clôture 5 min dans la bande | 1870 | 20 % | -0.26 | -0.32 | -0.28 | -0.38 | -0.03 | -0.20 | -0.36 | 0/6 | -0.33 | -0.23 | -86 % · baisse 86 % | -66 % · baisse 68 % | non |
| F3 retour : 2 clôtures 5 min de suite dans la bande | 1675 | 22 % | -0.24 | -0.32 | -0.24 | -0.39 | -0.04 | -0.19 | -0.28 | 0/6 | -0.32 | -0.20 | -85 % · baisse 85 % | -62 % · baisse 65 % | non |

**Test final 2026 — 4h**

Aucune façon retenue : rien à tester en 2026.

## 1h

| Entrée | Trades 2020-25 | Gagnants | Moyenne | 2020 | 2021 | 2022 | 2023 | 2024 | 2025 | Années > 0 | BTC + top 10 | n° 11-30 | Seule (portefeuille 2020-25) | Avec le bot actuel (2020-25) | Retenue ? |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Bot actuel (cassure, clôture) | 531 | 35 % | +0.46 | +0.28 | +0.47 | +1.16 | +0.47 | +0.07 | +0.39 | — | +0.56 | +0.40 | +291 % · baisse 16 % | — | — |
| F1 clôture revenue dans la bande | 339 | 18 % | -0.41 | -0.71 | -0.41 | -0.51 | -0.05 | -0.62 | -0.14 | 0/6 | -0.30 | -0.46 | -65 % · baisse 67 % | +57 % · baisse 29 % | non |
| F2 retour : 1re clôture 5 min dans la bande | 468 | 15 % | -0.44 | -0.64 | -0.48 | -0.64 | -0.26 | -0.55 | -0.09 | 0/6 | -0.46 | -0.43 | -78 % · baisse 80 % | +1 % · baisse 36 % | non |
| F3 retour : 2 clôtures 5 min de suite dans la bande | 311 | 17 % | -0.40 | -0.67 | -0.61 | -0.50 | -0.04 | -0.33 | -0.24 | 0/6 | -0.41 | -0.39 | -62 % · baisse 65 % | +62 % · baisse 27 % | non |

**Test final 2026 — 1h**

Aucune façon retenue : rien à tester en 2026.

