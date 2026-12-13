# Test des hypothèses « entrée pendant la bougie » en portefeuille

Hypothèses venues de `AUTOCRITIQUE_ENTREE_LIVE.md`. Script : `study/test_hypotheses_entree_live.js` (protocole, règles et seuils écrits dans son en-tête **avant** le premier lancement).

**Sélection :** BTC + top 30 de chaque année, **2020-2025**, bougies 5 min Binance, frais OKX. Portefeuille 10 000 $, risque 0,75 %, 5 positions, levier 3, wallet saver 10 %. Une règle est retenue si, comparée au bot actuel, **tout** est vrai : C1 portefeuille meilleur · C2 pire baisse au plus +5 points · C3 total de R meilleur ≥ 5 années sur 6 · C4 ≥ 9 semestres sur 12 positifs · C5 aucune crypto > 30 % du total · C6 moyenne sans les 5 % meilleurs trades ≥ celle du bot · C7 BTC + top 10 et n° 11-30 positifs.

**Test final :** les règles retenues, sur les cryptos **n° 31 à 100** (jamais utilisées pour ce sujet), 2020-2025 puis 2026.

## En bref

**Aucune règle ne passe le test final. On garde l’entrée à la clôture.**

- **Sélection (top 30, 2020-2025).** La règle « fraîcheur du mouvement » (H1 : entrer tôt seulement si la crypto a fait ≤ 5 % sur 7 jours dans le sens du trade) améliore nettement l’entrée anticipée.
  - **1h :** H1 fait +580 % (baisse 18 %) contre +261 % (baisse 15 %) pour le bot, mieux 6 années sur 6, avec tous les garde-fous verts. H1', H3 et H4 sont aussi retenues.
  - **4h :** H1 fait +487 % contre +309 %, mais avec une pire baisse de 25 % contre 18 % : refusée. Seule H3 (H1 + stop plus large) est retenue, de justesse (baisse 23 %).
- **Test final (cryptos n° 31 à 100, jamais utilisées) : tout échoue.**
  - Les règles gagnent plus de R que le bot sur 2020-2025 (4h H3 : +98 R contre +23 R ; 1h H1' : +116 R contre +65 R).
  - Mais le portefeuille a une pire baisse bien plus forte : 43 à 47 % contre 35-36 %.
  - En 2026, le bot fait mieux : 4h +18 % contre −4 % pour H3 ; 1h +24 % contre +3 à +13 % pour les règles.
  - La plus proche est **H4 en 1h** (moitié tôt, moitié à la clôture) : +7 % contre +5 % sur 2020-2025 avec une baisse acceptable (40 % contre 36 %), mais +13 % contre +24 % en 2026.
- **Ce que ça apprend :**
  1. La règle H1 corrige bien l’entrée anticipée sans condition, qui perd partout hors du top 30 (2026 : −33 % en 4h, −27 % en 1h). Elle la ramène au niveau du bot, **pas au-dessus**.
  2. Plus de trades veut dire plus de places occupées et une pire baisse plus forte : c’est le même mur que dans `ENTREE_INTRABOUGIE.md`.
  3. **Le bot lui-même ne gagne presque rien sur les cryptos n° 31 à 100** : +0,01 R par trade en 4h, +0,05 R en 1h, baisse de 35 %. Son avantage est concentré sur le top 30. C’est un résultat à part entière, qui confirme qu’il faut garder le bot sur le top 30.
- **Limite :** le test final se fait sur un univers où même le bot n’a presque pas d’avantage, donc il discrimine mal. Le protocole était figé avant les tests, et la règle est la règle : aucune des hypothèses n’est validée.

**Ce qui reste à tenter, si on continue ce chantier :** la seule piste qui garde une petite chance est H4 en 1h (entrée en deux temps avec le filtre de fraîcheur), à suivre **en direct fictif**, dans son propre onglet, sans toucher au bot. Pas de nouvelle variante sur ces données : elles sont maintenant toutes utilisées.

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


## Test final : cryptos n° 31 à 100 (regardé une seule fois)

Règles retenues à la sélection, comparées au bot actuel et à l’entrée tôt sans condition, sur les cryptos n° 31 à 100 de chaque année. Groupes : n° 31-50 / n° 51-100.

### Stratégie 4h

| Règle | Trades 2020-25 | Moy. R | Total R | 2020 | 2021 | 2022 | 2023 | 2024 | 2025 | Semestres > 0 | Meilleure crypto | Sans 5 % meilleurs | n° 31-50 / 51-100 | Portefeuille 2020-2025 | Trades 2026 | Moy. R 2026 | Total R 2026 | Portefeuille 2026 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| **R0** Bot actuel (clôture) | 2056 | +0.01 | +23 | +33 | +9 | +46 | -6 | -20 | -38 | 6/12 | 98 % BANDUSDT | -0.29 | +15 / +8 | +9 % · baisse 35 % | 275 | +0.08 | +22 | +18 % · baisse 13 % |
| **R1** Entrée tôt sans condition | 5986 | +0.00 | +15 | +22 | +95 | +17 | -42 | -109 | +34 | 5/12 | 379 % DOGEUSDT | -0.35 | +43 / -28 | -17 % · baisse 42 % | 860 | -0.04 | -34 | -33 % · baisse 41 % |
| **H3** H1 + stop de l’entrée tôt plus large (≥ 2 ATR en 4h, 4 ATR en 1h) | 2902 | +0.03 | +98 | +86 | -22 | +90 | -60 | -9 | +14 | 4/12 | 23 % MANAUSDT | -0.26 | +56 / +42 | +20 % · baisse 47 % | 427 | +0.15 | +62 | -4 % · baisse 18 % |

### Stratégie 1h

| Règle | Trades 2020-25 | Moy. R | Total R | 2020 | 2021 | 2022 | 2023 | 2024 | 2025 | Semestres > 0 | Meilleure crypto | Sans 5 % meilleurs | n° 31-50 / 51-100 | Portefeuille 2020-2025 | Trades 2026 | Moy. R 2026 | Total R 2026 | Portefeuille 2026 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| **R0** Bot actuel (clôture) | 1186 | +0.05 | +65 | +0 | +12 | +39 | -5 | +1 | +18 | 5/12 | 34 % FETUSDT | -0.25 | +25 / +40 | +5 % · baisse 36 % | 202 | +0.16 | +32 | +24 % · baisse 17 % |
| **R1** Entrée tôt sans condition | 3031 | +0.04 | +109 | +48 | +96 | +60 | -48 | -39 | -7 | 6/12 | 44 % DOGEUSDT | -0.31 | +60 / +50 | -5 % · baisse 51 % | 493 | -0.08 | -39 | -27 % · baisse 35 % |
| **H1** Tôt si tendance 7 j ≤ 5 %, sinon clôture | 1501 | +0.05 | +81 | +16 | +23 | +45 | -27 | +12 | +11 | 6/12 | 40 % FETUSDT | -0.25 | +36 / +45 | +10 % · baisse 45 % | 262 | +0.05 | +12 | +3 % · baisse 23 % |
| **H1'** Tôt si tendance 7 j ≤ 10 %, sinon clôture | 2048 | +0.06 | +116 | +44 | +17 | +68 | -43 | +45 | -16 | 9/12 | 32 % FETUSDT | -0.26 | +69 / +47 | +36 % · baisse 43 % | 373 | +0.02 | +7 | -14 % · baisse 29 % |
| **H3** H1 + stop de l’entrée tôt plus large (≥ 2 ATR en 4h, 4 ATR en 1h) | 1500 | +0.05 | +75 | +10 | +22 | +50 | -29 | +10 | +12 | 6/12 | 43 % FETUSDT | -0.24 | +39 / +36 | +9 % · baisse 44 % | 262 | +0.04 | +10 | +4 % · baisse 24 % |
| **H4** H1 en deux temps (moitié tôt, moitié à la clôture si confirmé) | 1501 | +0.06 | +75 | +8 | +18 | +42 | -13 | +7 | +14 | 6/12 | 36 % FETUSDT | -0.25 | +33 / +43 | +7 % · baisse 40 % | 262 | +0.10 | +24 | +13 % · baisse 22 % |

