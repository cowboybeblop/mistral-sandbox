# Mouvements — phase 2 : règles botables — sélection (2020-2023)

Protocole et règles figés avant ce lancement : `MOUVEMENTS_PROTOCOLE.md`. Script : `study/mouvements_strategies.js`. Bougies 4h, frais OKX 0,1 % par côté + glissement, entrée à la clôture, stop suiveur sur 10 bougies (sauf mention), 60 bougies max. Portefeuille : 10 000 $, risque 0,75 %, 5 positions, levier 3.

## En bref

- 4 règles tirées de la phase 1 (`MOUVEMENTS_1000.md`), avec 3 réglages voisins chacune (16 essais), figées dans `MOUVEMENTS_PROTOCOLE.md` avant ce lancement.
- **Premier jugement, critères d'origine : aucune règle retenue.** (Après correction d'un écart du code au protocole : le stop suiveur ne regardait que les bougies après l'entrée.)
- Deux critères étaient mal construits. Le **jumeau au hasard** regardait l'avenir : décalé avant le signal, il « attrapait » la bougie forte de R1. Le critère « positif sans les 5 % meilleurs » était aussi plus strict que pour le bot : la cassure de Bollinger elle-même fait −0,14 R sans ses 5 % meilleurs trades. Ces deux critères ont été corrigés et annoncés avant de rejuger (repêchage).
- **Repêchage : un seul réglage passe, R1 « bougie forte dans la tendance » avec le stop au bas de la bougie** : 390 trades, +0,19 R (t 2,9), jumeau au hasard +0,01 R, 7 semestres positifs sur 8, pire baisse 9 %, MAR 1,08. Il recoupe très peu la cassure de Bollinger (3 % de trades en commun).
- Les rejets d'extrême (R2) perdent nettement (−0,1 R, t −3). Les rebonds sur FVG / OB / Fibonacci dans la tendance (R4) ne font pas mieux que le hasard (+0,01 R sur 7 800 trades). Le rejet d'extrême dans la tendance (R3) est légèrement positif (+0,12 à +0,16 R), mais pas significatif.
- Suite : validation 2024-2025 de R1 avec stop au bas de la bougie, une seule fois (`MOUVEMENTS_VALIDATION.md`).

## Top 30, 2020-2023 (71 cryptos)

| Règle | Trades | Gagnants | R moyen | t | Hasard (jumeau) | Longs | Shorts | Semestres + | Sans top 5 % | Crypto n° 1 | Portefeuille | Pire baisse | MAR | Durée méd. | Verdict |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| R1 — Bougie forte dans la tendance | 396 | 33 % | **+0.23** | 2.0 | +0.10 | +0.02 (267) | +0.67 (129) | 5/8 | -0.15 | BTC 49 % | +46 % | 15 % | 0.68 | 8 | non : 5/8 semestres, une crypto > 30 %, plus fragile que le bot sans les 5 % meilleurs |
| R1 · corps ≥ 2,5 ATR | 740 | 30 % | **+0.31** | 2.9 | +0.21 | +0.09 (486) | +0.74 (254) | 5/8 | -0.16 | BTC 37 % | +85 % | 36 % | 0.46 | 7 | non : portefeuille, 5/8 semestres, une crypto > 30 %, plus fragile que le bot sans les 5 % meilleurs |
| R1 · stop au bas de la bougie | 390 | 43 % | **+0.19** | 2.9 | +0.01 | +0.14 (261) | +0.29 (129) | 7/8 | -0.02 | BTC 26 % | +47 % | 9 % | 1.08 | 18 | **retenue** |
| R1 · stop suiveur 20 bougies | 388 | 29 % | **+0.50** | 3.0 | +0.54 | +0.25 (261) | +1.01 (127) | 6/8 | -0.08 | BTC 34 % | +138 % | 22 % | 1.13 | 8 | non : pas 0,1 R au-dessus du hasard, une crypto > 30 % |
| R2 — Rejet d’extrême avec volume | 2445 | 30 % | **-0.10** | -3.0 | -0.07 | -0.01 (957) | -0.15 (1488) | 2/8 | -0.37 | GALA  | -50 % | 59 % | -0.27 | 11 | non : R ou t insuffisant, pas 0,1 R au-dessus du hasard, portefeuille, 2/8 semestres, plus fragile que le bot sans les 5 % meilleurs, longs ou shorts négatifs |
| R2 · mèche ≥ 40 % | 3126 | 29 % | **-0.08** | -2.9 | -0.06 | +0.04 (1219) | -0.16 (1907) | 2/8 | -0.36 | AVAX  | -62 % | 66 % | -0.33 | 9 | non : R ou t insuffisant, pas 0,1 R au-dessus du hasard, portefeuille, 2/8 semestres, plus fragile que le bot sans les 5 % meilleurs, longs ou shorts négatifs |
| R2 · volume ≥ 1,5× | 3978 | 29 % | **-0.09** | -3.0 | +0.04 | +0.06 (1669) | -0.19 (2309) | 1/8 | -0.39 | FIL  | -68 % | 72 % | -0.34 | 8 | non : R ou t insuffisant, pas 0,1 R au-dessus du hasard, portefeuille, 1/8 semestres, plus fragile que le bot sans les 5 % meilleurs, longs ou shorts négatifs |
| R2 · stop suiveur 20 bougies | 2316 | 25 % | **-0.09** | -2.5 | -0.06 | +0.08 (920) | -0.21 (1396) | 2/8 | -0.42 | AVAX  | -53 % | 68 % | -0.25 | 10 | non : R ou t insuffisant, pas 0,1 R au-dessus du hasard, portefeuille, 2/8 semestres, plus fragile que le bot sans les 5 % meilleurs, longs ou shorts négatifs |
| R3 — Rejet d’extrême dans la tendance | 752 | 34 % | **+0.12** | 1.7 | +0.11 | +0.29 (222) | +0.05 (530) | 6/8 | -0.23 | CHZ 19 % | +51 % | 21 % | 0.51 | 13 | non : R ou t insuffisant, pas 0,1 R au-dessus du hasard, plus fragile que le bot sans les 5 % meilleurs |
| R3 · sans condition de volume | 2770 | 29 % | **+0.15** | 3.0 | +0.04 | +0.27 (1173) | +0.07 (1597) | 5/8 | -0.32 | ADA 17 % | +239 % | 42 % | 0.85 | 7 | non : portefeuille, 5/8 semestres, plus fragile que le bot sans les 5 % meilleurs |
| R3 · stop suiveur 20 bougies | 734 | 31 % | **+0.16** | 1.9 | +0.12 | +0.32 (219) | +0.09 (515) | 6/8 | -0.24 | CHZ 17 % | +37 % | 20 % | 0.41 | 17 | non : R ou t insuffisant, pas 0,1 R au-dessus du hasard, plus fragile que le bot sans les 5 % meilleurs |
| R3 · + BTC du bon côté | 516 | 34 % | **+0.15** | 1.8 | +0.12 | +0.25 (179) | +0.10 (337) | 7/8 | -0.21 | CHZ 25 % | +57 % | 21 % | 0.58 | 13 | non : R ou t insuffisant, pas 0,1 R au-dessus du hasard, plus fragile que le bot sans les 5 % meilleurs |
| R4 — Rebond sur zone dans la tendance | 7801 | 26 % | **+0.01** | 0.5 | +0.02 | +0.09 (3822) | -0.06 (3979) | 4/8 | -0.37 | VET 87 % | +110 % | 39 % | 0.53 | 8 | non : R ou t insuffisant, pas 0,1 R au-dessus du hasard, portefeuille, 4/8 semestres, une crypto > 30 %, plus fragile que le bot sans les 5 % meilleurs, longs ou shorts négatifs |
| R4 · FVG/OB seulement | 6411 | 26 % | **+0.01** | 0.3 | +0.10 | +0.13 (3054) | -0.10 (3357) | 4/8 | -0.37 | BNB 154 % | +9 % | 45 % | 0.05 | 8 | non : R ou t insuffisant, pas 0,1 R au-dessus du hasard, portefeuille, 4/8 semestres, une crypto > 30 %, plus fragile que le bot sans les 5 % meilleurs, longs ou shorts négatifs |
| R4 · Fibonacci seulement | 3326 | 27 % | **+0.05** | 1.1 | +0.06 | +0.06 (1815) | +0.03 (1511) | 4/8 | -0.35 | VET 50 % | +44 % | 36 % | 0.26 | 8 | non : R ou t insuffisant, pas 0,1 R au-dessus du hasard, portefeuille, 4/8 semestres, une crypto > 30 %, plus fragile que le bot sans les 5 % meilleurs |
| R4 · stop suiveur 20 bougies | 6532 | 22 % | **+0.08** | 2.1 | +0.08 | +0.26 (3150) | -0.09 (3382) | 5/8 | -0.44 | LUNC 26 % | +348 % | 46 % | 0.98 | 9 | non : pas 0,1 R au-dessus du hasard, portefeuille, 5/8 semestres, plus fragile que le bot sans les 5 % meilleurs, longs ou shorts négatifs |

**Par année (R moyen, nombre de trades)**

| Règle | 2020 | 2021 | 2022 | 2023 |
|---|---|---|---|---|
| R1 — Bougie forte dans la tendance | +0.04 (103) | -0.02 (79) | +0.32 (91) | +0.50 (123) |
| R1 · corps ≥ 2,5 ATR | +0.06 (202) | -0.16 (163) | +0.75 (172) | +0.57 (203) |
| R1 · stop au bas de la bougie | +0.17 (99) | +0.20 (77) | +0.06 (91) | +0.30 (123) |
| R1 · stop suiveur 20 bougies | +0.12 (102) | -0.17 (78) | +0.62 (90) | +1.17 (118) |
| R2 — Rejet d’extrême avec volume | -0.14 (600) | -0.10 (537) | +0.02 (604) | -0.15 (704) |
| R2 · mèche ≥ 40 % | -0.19 (759) | -0.12 (701) | +0.15 (761) | -0.17 (905) |
| R2 · volume ≥ 1,5× | -0.18 (1013) | +0.02 (924) | -0.06 (963) | -0.12 (1078) |
| R2 · stop suiveur 20 bougies | -0.18 (561) | -0.10 (515) | +0.07 (568) | -0.16 (672) |
| R3 — Rejet d’extrême dans la tendance | +0.07 (179) | +0.18 (141) | +0.03 (216) | +0.22 (216) |
| R3 · sans condition de volume | +0.03 (691) | +0.43 (636) | +0.10 (743) | +0.09 (700) |
| R3 · stop suiveur 20 bougies | +0.02 (175) | +0.34 (140) | +0.05 (206) | +0.25 (213) |
| R3 · + BTC du bon côté | +0.18 (130) | +0.19 (93) | +0.00 (172) | +0.30 (121) |
| R4 — Rebond sur zone dans la tendance | -0.03 (2042) | +0.19 (1919) | -0.07 (1801) | -0.04 (2039) |
| R4 · FVG/OB seulement | +0.00 (1657) | +0.19 (1535) | -0.07 (1542) | -0.07 (1677) |
| R4 · Fibonacci seulement | -0.08 (968) | +0.24 (848) | +0.05 (641) | -0.00 (869) |
| R4 · stop suiveur 20 bougies | +0.01 (1685) | +0.35 (1559) | -0.13 (1559) | +0.10 (1729) |

**Information : la cassure de Bollinger 4h du bot sur la même période** : 633 trades, +0.31 R (t 2.6), sans les 5 % meilleurs -0.14 R, portefeuille +168 %, pire baisse 18 %.

| Règle | Trades en commun avec le bot (± 2 bougies) | Portefeuille commun bot + règle (8 places) |
|---|---|---|
| *Bot seul, 8 places* | — | +175 %, pire baisse 18 % |
| R1 — Bougie forte dans la tendance | 3 % | +245 %, pire baisse 24 % |
| R1 · corps ≥ 2,5 ATR | 5 % | +329 %, pire baisse 30 % |
| R1 · stop au bas de la bougie | 3 % | +241 %, pire baisse 21 % |
| R1 · stop suiveur 20 bougies | 3 % | +403 %, pire baisse 25 % |
| R2 — Rejet d’extrême avec volume | 0 % | +21 %, pire baisse 46 % |
| R2 · mèche ≥ 40 % | 0 % | -11 %, pire baisse 49 % |
| R2 · volume ≥ 1,5× | 0 % | -30 %, pire baisse 59 % |
| R2 · stop suiveur 20 bougies | 0 % | +31 %, pire baisse 47 % |
| R3 — Rejet d’extrême dans la tendance | 0 % | +238 %, pire baisse 20 % |
| R3 · sans condition de volume | 0 % | +433 %, pire baisse 39 % |
| R3 · stop suiveur 20 bougies | 0 % | +275 %, pire baisse 23 % |
| R3 · + BTC du bon côté | 0 % | +234 %, pire baisse 19 % |
| R4 — Rebond sur zone dans la tendance | 0 % | +141 %, pire baisse 49 % |
| R4 · FVG/OB seulement | 0 % | +63 %, pire baisse 50 % |
| R4 · Fibonacci seulement | 0 % | +117 %, pire baisse 47 % |
| R4 · stop suiveur 20 bougies | 0 % | +673 %, pire baisse 53 % |

## Annexe : premier jugement avec les critères d’origine (jumeau décalé de 10 à 50 bougies, « positif sans les 5 % meilleurs »)


| Règle | Trades | Gagnants | R moyen | t | Hasard (jumeau) | Longs | Shorts | Semestres + | Sans top 5 % | Crypto n° 1 | Portefeuille | Pire baisse | MAR | Durée méd. | Verdict |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| R1 — Bougie forte dans la tendance | 396 | 33 % | **+0.23** | 2.0 | +0.84 | +0.02 (267) | +0.67 (129) | 5/8 | -0.15 | BTC 49 % | +46 % | 15 % | 0.68 | 8 | non : pas 0,1 R au-dessus du hasard, 5/8 semestres, une crypto > 30 %, négatif sans les 5 % meilleurs |
| R1 · corps ≥ 2,5 ATR | 740 | 30 % | **+0.31** | 2.9 | +0.61 | +0.09 (486) | +0.74 (254) | 5/8 | -0.16 | BTC 37 % | +85 % | 36 % | 0.46 | 7 | non : pas 0,1 R au-dessus du hasard, portefeuille, 5/8 semestres, une crypto > 30 %, négatif sans les 5 % meilleurs |
| R1 · stop au bas de la bougie | 390 | 43 % | **+0.19** | 2.9 | +0.35 | +0.14 (261) | +0.29 (129) | 7/8 | -0.02 | BTC 26 % | +47 % | 9 % | 1.08 | 18 | non : pas 0,1 R au-dessus du hasard, négatif sans les 5 % meilleurs |
| R1 · stop suiveur 20 bougies | 388 | 29 % | **+0.50** | 3.0 | +1.39 | +0.25 (261) | +1.01 (127) | 6/8 | -0.08 | BTC 34 % | +138 % | 22 % | 1.13 | 8 | non : pas 0,1 R au-dessus du hasard, une crypto > 30 %, négatif sans les 5 % meilleurs |
| R2 — Rejet d’extrême avec volume | 2445 | 30 % | **-0.10** | -3.0 | -0.21 | -0.01 (957) | -0.15 (1488) | 2/8 | -0.37 | GALA  | -50 % | 59 % | -0.27 | 11 | non : R ou t insuffisant, portefeuille, 2/8 semestres, négatif sans les 5 % meilleurs, longs ou shorts négatifs |
| R2 · mèche ≥ 40 % | 3126 | 29 % | **-0.08** | -2.9 | -0.22 | +0.04 (1219) | -0.16 (1907) | 2/8 | -0.36 | AVAX  | -62 % | 66 % | -0.33 | 9 | non : R ou t insuffisant, portefeuille, 2/8 semestres, négatif sans les 5 % meilleurs, longs ou shorts négatifs |
| R2 · volume ≥ 1,5× | 3978 | 29 % | **-0.09** | -3.0 | -0.21 | +0.06 (1669) | -0.19 (2309) | 1/8 | -0.39 | FIL  | -68 % | 72 % | -0.34 | 8 | non : R ou t insuffisant, portefeuille, 1/8 semestres, négatif sans les 5 % meilleurs, longs ou shorts négatifs |
| R2 · stop suiveur 20 bougies | 2316 | 25 % | **-0.09** | -2.5 | -0.30 | +0.08 (920) | -0.21 (1396) | 2/8 | -0.42 | AVAX  | -53 % | 68 % | -0.25 | 10 | non : R ou t insuffisant, portefeuille, 2/8 semestres, négatif sans les 5 % meilleurs, longs ou shorts négatifs |
| R3 — Rejet d’extrême dans la tendance | 752 | 34 % | **+0.12** | 1.7 | -0.08 | +0.29 (222) | +0.05 (530) | 6/8 | -0.23 | CHZ 19 % | +51 % | 21 % | 0.51 | 13 | non : R ou t insuffisant, négatif sans les 5 % meilleurs |
| R3 · sans condition de volume | 2770 | 29 % | **+0.15** | 3.0 | +0.01 | +0.27 (1173) | +0.07 (1597) | 5/8 | -0.32 | ADA 17 % | +239 % | 42 % | 0.85 | 7 | non : portefeuille, 5/8 semestres, négatif sans les 5 % meilleurs |
| R3 · stop suiveur 20 bougies | 734 | 31 % | **+0.16** | 1.9 | -0.14 | +0.32 (219) | +0.09 (515) | 6/8 | -0.24 | CHZ 17 % | +37 % | 20 % | 0.41 | 17 | non : R ou t insuffisant, négatif sans les 5 % meilleurs |
| R3 · + BTC du bon côté | 516 | 34 % | **+0.15** | 1.8 | -0.02 | +0.25 (179) | +0.10 (337) | 7/8 | -0.21 | CHZ 25 % | +57 % | 21 % | 0.58 | 13 | non : R ou t insuffisant, négatif sans les 5 % meilleurs |
| R4 — Rebond sur zone dans la tendance | 7801 | 26 % | **+0.01** | 0.5 | +0.07 | +0.09 (3822) | -0.06 (3979) | 4/8 | -0.37 | VET 87 % | +110 % | 39 % | 0.53 | 8 | non : R ou t insuffisant, pas 0,1 R au-dessus du hasard, portefeuille, 4/8 semestres, une crypto > 30 %, négatif sans les 5 % meilleurs, longs ou shorts négatifs |
| R4 · FVG/OB seulement | 6411 | 26 % | **+0.01** | 0.3 | +0.13 | +0.13 (3054) | -0.10 (3357) | 4/8 | -0.37 | BNB 154 % | +9 % | 45 % | 0.05 | 8 | non : R ou t insuffisant, pas 0,1 R au-dessus du hasard, portefeuille, 4/8 semestres, une crypto > 30 %, négatif sans les 5 % meilleurs, longs ou shorts négatifs |
| R4 · Fibonacci seulement | 3326 | 27 % | **+0.05** | 1.1 | -0.11 | +0.06 (1815) | +0.03 (1511) | 4/8 | -0.35 | VET 50 % | +44 % | 36 % | 0.26 | 8 | non : R ou t insuffisant, portefeuille, 4/8 semestres, une crypto > 30 %, négatif sans les 5 % meilleurs |
| R4 · stop suiveur 20 bougies | 6532 | 22 % | **+0.08** | 2.1 | +0.13 | +0.26 (3150) | -0.09 (3382) | 5/8 | -0.44 | LUNC 26 % | +348 % | 46 % | 0.98 | 9 | non : pas 0,1 R au-dessus du hasard, portefeuille, 5/8 semestres, négatif sans les 5 % meilleurs, longs ou shorts négatifs |
