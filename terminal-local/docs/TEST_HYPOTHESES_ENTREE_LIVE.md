# Test des hypothèses « entrée pendant la bougie » en portefeuille

Hypothèses venues de `AUTOCRITIQUE_ENTREE_LIVE.md`. Script : `study/test_hypotheses_entree_live.js` (protocole, règles et seuils écrits dans son en-tête **avant** le premier lancement).

**Sélection :** BTC + top 30 de chaque année, **2020-2025**, bougies 5 min Binance, frais OKX. Portefeuille 10 000 $, risque 0,75 %, 5 positions, levier 3, wallet saver 10 %. Une règle est retenue si, comparée au bot actuel, **tout** est vrai : C1 portefeuille meilleur · C2 pire baisse au plus +5 points · C3 total de R meilleur ≥ 5 années sur 6 · C4 ≥ 9 semestres sur 12 positifs · C5 aucune crypto > 30 % du total · C6 moyenne sans les 5 % meilleurs trades ≥ celle du bot · C7 BTC + top 10 et n° 11-30 positifs.

**Test final :** les règles retenues, sur les cryptos **n° 31 à 100** (jamais utilisées pour ce sujet), 2020-2025 puis 2026.

## Stratégie 4h — sélection 2020-2025

| Règle | Trades | dont tôt | Gagnants | Moy. R | Total R | 2020 | 2021 | 2022 | 2023 | 2024 | 2025 | Portefeuille | C1 | C2 | C3 | C4 semestres | C5 meilleure crypto | C6 sans 5 % meilleurs | C7 groupes | Retenue ? |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| **R0** Bot actuel (clôture) | 939 | 0 | 36 % | +0.32 | +299 | +78 | +35 | +36 | +45 | +22 | +84 | +309 % · baisse 18 % |  |  | — | 9/12 | 27 % DOGEUSDT | -0.13 | +122 / +177 | — |
| **R1** Entrée tôt sans condition | 2691 | 2644 | 30 % | +0.14 | +387 | +119 | +95 | +65 | -4 | +4 | +109 | +407 % · baisse 29 % |  ✓ |  ✗ | 4/6 ✗ | 7/12 ✗ | 19 % DOGEUSDT ✓ | -0.30 ✗ | +149 / +238 ✓ | — |
| **H1** Tôt si tendance 7 j ≤ 5 %, sinon clôture | 1383 | 695 | 35 % | +0.35 | +479 | +120 | +33 | +80 | +51 | +88 | +107 | +487 % · baisse 25 % |  ✓ |  ✗ | 5/6 ✓ | 10/12 ✓ | 18 % DOGEUSDT ✓ | -0.13 ✗ | +180 / +299 ✓ | non |
| **H1'** Tôt si tendance 7 j ≤ 10 %, sinon clôture | 1952 | 1541 | 32 % | +0.22 | +438 | +115 | +54 | +79 | +20 | +51 | +119 | +285 % · baisse 32 % |  ✗ |  ✗ | 5/6 ✓ | 9/12 ✓ | 17 % DOGEUSDT ✓ | -0.22 ✗ | +172 / +266 ✓ | non |
| **H1c** Tôt si tendance 7 j ≤ 0,5 en ATR, sinon clôture | 1842 | 1372 | 32 % | +0.22 | +414 | +99 | +28 | +78 | +34 | +59 | +117 | +280 % · baisse 27 % |  ✗ |  ✗ | 4/6 ✗ | 9/12 ✓ | 19 % DOGEUSDT ✓ | -0.23 ✗ | +151 / +263 ✓ | non |
| **H1b** Clôture seulement si tendance 7 j ≤ 5 % | 238 | 0 | 42 % | +0.93 | +220 | +41 | +5 | +44 | +34 | +55 | +42 | +195 % · baisse 12 % |  ✗ |  ✓ | 2/6 ✗ | 8/12 ✗ | 37 % DOGEUSDT ✗ | +0.22 ✓ | +99 / +121 ✓ | non |
| **H1+H1b** Tôt si tendance 7 j ≤ 5 %, rien sinon | 714 | 695 | 36 % | +0.54 | +387 | +77 | +3 | +81 | +40 | +124 | +63 | +353 % · baisse 19 % |  ✓ |  ✓ | 2/6 ✗ | 8/12 ✗ | 22 % DOGEUSDT ✓ | -0.03 ✓ | +153 / +234 ✓ | non |
| **H2** Tôt si volume déjà ≥ 1,5 bougie moyenne, sinon clôture | 2058 | 1842 | 32 % | +0.21 | +423 | +126 | +95 | +54 | +21 | +18 | +109 | +408 % · baisse 24 % |  ✓ |  ✗ | 4/6 ✗ | 7/12 ✗ | 17 % DOGEUSDT ✓ | -0.22 ✗ | +162 / +261 ✓ | non |
| **H1+H2** Tôt si tendance ≤ 5 % et volume ≥ 1,5, sinon clôture | 1226 | 476 | 35 % | +0.35 | +432 | +113 | +30 | +61 | +45 | +81 | +102 | +452 % · baisse 24 % |  ✓ |  ✗ | 4/6 ✗ | 9/12 ✓ | 19 % DOGEUSDT ✓ | -0.13 ✓ | +168 / +264 ✓ | non |
| **H3** H1 + stop de l’entrée tôt plus large (≥ 2 ATR en 4h, 4 ATR en 1h) | 1376 | 690 | 36 % | +0.34 | +461 | +120 | +34 | +78 | +51 | +74 | +104 | +506 % · baisse 23 % |  ✓ |  ✓ | 5/6 ✓ | 9/12 ✓ | 18 % DOGEUSDT ✓ | -0.12 ✓ | +174 / +287 ✓ | **oui** |
| **H4** H1 en deux temps (moitié tôt, moitié à la clôture si confirmé) | 1383 | 695 | 36 % | +0.33 | +375 | +93 | +35 | +62 | +52 | +40 | +94 | +279 % · baisse 20 % |  ✗ |  ✓ | 5/6 ✓ | 9/12 ✓ | 18 % DOGEUSDT ✓ | -0.13 ✗ | +134 / +241 ✓ | non |

Retenues en 4h : H3.

## Stratégie 1h — sélection 2020-2025

| Règle | Trades | dont tôt | Gagnants | Moy. R | Total R | 2020 | 2021 | 2022 | 2023 | 2024 | 2025 | Portefeuille | C1 | C2 | C3 | C4 semestres | C5 meilleure crypto | C6 sans 5 % meilleurs | C7 groupes | Retenue ? |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| **R0** Bot actuel (clôture) | 525 | 0 | 35 % | +0.44 | +231 | +23 | +45 | +86 | +39 | +1 | +36 | +261 % · baisse 15 % |  |  | — | 11/12 | 24 % DOGEUSDT | -0.08 | +99 / +132 | — |
| **R1** Entrée tôt sans condition | 1317 | 1160 | 33 % | +0.25 | +326 | +47 | +41 | +100 | +90 | +5 | +43 | +477 % · baisse 21 % |  ✓ |  ✗ | 5/6 ✓ | 10/12 ✓ | 15 % DOGEUSDT ✓ | -0.17 ✗ | +164 / +163 ✓ | — |
| **H1** Tôt si tendance 7 j ≤ 5 %, sinon clôture | 686 | 236 | 37 % | +0.52 | +358 | +41 | +51 | +101 | +92 | +35 | +37 | +580 % · baisse 18 % |  ✓ |  ✓ | 6/6 ✓ | 11/12 ✓ | 16 % DOGEUSDT ✓ | +0.02 ✓ | +161 / +197 ✓ | **oui** |
| **H1'** Tôt si tendance 7 j ≤ 10 %, sinon clôture | 937 | 593 | 36 % | +0.40 | +374 | +48 | +58 | +111 | +101 | +18 | +38 | +628 % · baisse 17 % |  ✓ |  ✓ | 6/6 ✓ | 11/12 ✓ | 14 % DOGEUSDT ✓ | -0.04 ✓ | +180 / +194 ✓ | **oui** |
| **H1c** Tôt si tendance 7 j ≤ 0,5 en ATR, sinon clôture | 921 | 586 | 36 % | +0.38 | +346 | +43 | +43 | +107 | +87 | +30 | +35 | +512 % · baisse 17 % |  ✓ |  ✓ | 4/6 ✗ | 11/12 ✓ | 16 % DOGEUSDT ✓ | -0.07 ✓ | +162 / +184 ✓ | non |
| **H1b** Clôture seulement si tendance 7 j ≤ 5 % | 101 | 0 | 42 % | +1.33 | +134 | +1 | +6 | +64 | +16 | +6 | +41 | +120 % · baisse 9 % |  ✗ |  ✓ | 2/6 ✗ | 8/12 ✗ | 45 % DOGEUSDT ✗ | +0.15 ✓ | +47 / +87 ✓ | non |
| **H1+H1b** Tôt si tendance 7 j ≤ 5 %, rien sinon | 267 | 236 | 42 % | +0.97 | +258 | +17 | +12 | +79 | +70 | +40 | +40 | +294 % · baisse 16 % |  ✓ |  ✓ | 3/6 ✗ | 10/12 ✓ | 24 % DOGEUSDT ✓ | +0.25 ✓ | +107 / +151 ✓ | non |
| **H2** Tôt si volume déjà ≥ 1,5 bougie moyenne, sinon clôture | 1317 | 1160 | 33 % | +0.25 | +326 | +47 | +41 | +100 | +90 | +5 | +43 | +477 % · baisse 21 % |  ✓ |  ✗ | 5/6 ✓ | 10/12 ✓ | 15 % DOGEUSDT ✓ | -0.17 ✗ | +164 / +163 ✓ | non |
| **H1+H2** Tôt si tendance ≤ 5 % et volume ≥ 1,5, sinon clôture | 686 | 236 | 37 % | +0.52 | +358 | +41 | +51 | +101 | +92 | +35 | +37 | +580 % · baisse 18 % |  ✓ |  ✓ | 6/6 ✓ | 11/12 ✓ | 16 % DOGEUSDT ✓ | +0.02 ✓ | +161 / +197 ✓ | **oui** |
| **H3** H1 + stop de l’entrée tôt plus large (≥ 2 ATR en 4h, 4 ATR en 1h) | 686 | 236 | 37 % | +0.49 | +337 | +40 | +52 | +93 | +88 | +29 | +35 | +523 % · baisse 17 % |  ✓ |  ✓ | 5/6 ✓ | 11/12 ✓ | 15 % DOGEUSDT ✓ | +0.00 ✓ | +152 / +185 ✓ | **oui** |
| **H4** H1 en deux temps (moitié tôt, moitié à la clôture si confirmé) | 686 | 236 | 37 % | +0.50 | +298 | +33 | +49 | +93 | +66 | +18 | +39 | +380 % · baisse 15 % |  ✓ |  ✓ | 6/6 ✓ | 11/12 ✓ | 19 % DOGEUSDT ✓ | -0.02 ✓ | +132 / +166 ✓ | **oui** |

Retenues en 1h : H1, H1', H1+H2, H3, H4.

