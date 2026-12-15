# Corrélation avec BTC et régimes de marché

Protocole écrit le 15/12/2026, **avant** le lancement de `study/correlation_regimes.js`.

## Questions (demandées le 15/12/2026)

1. **Limiter les positions dans le même sens.** Le 15/12, la 1h d'origine avait 5 ventes ouvertes, toutes liées à BTC : en réalité un seul gros pari.
2. **Stop de la 1h à 1 ATR au lieu de 2** (piste de docs/LEVIER_TPSL.md).
3. **Changer les règles selon le régime du marché** (haussier, baissier, range) : entrée, objectif, durée.
4. **Quand BTC s'approche ou casse sa bande, trader partout sans garde-fou** dans le même sens (vers le bas comme vers le haut).
5. **Autres tests sur la corrélation.**

Déjà connu (docs/CORRELATION_BTC.md, ancien système 4h) : filtrer l'entrée selon BTC ou la corrélation donnait des résultats incohérents d'une période à l'autre ; anticiper un alt qui n'a pas encore suivi BTC ne marche pas.

## Définitions (connues à la clôture de la bougie d'entrée)

- **Régime de BTC**, bougies 4h : **haussier** si BTC est au-dessus de son EMA 200 et a pris plus de 5 % en 30 jours ; **baissier** si en dessous et a perdu plus de 5 % ; sinon **range**.
- **Bande de BTC** : bandes de Bollinger de BTC avec les mêmes réglages que la stratégie, dans la même unité de temps. « BTC a cassé sa bande » = au moins une clôture de BTC au-delà de la bande, dans le sens du trade, dans les 24 dernières heures. « BTC approche » = BTC à moins de 1 ATR de sa bande (ou au-delà), dans le sens du trade.
- **Corrélation** : corrélation des rendements de la crypto avec ceux de BTC sur 30 jours, même unité de temps.

## Tests fixés d'avance

Stratégies du bot : 4h (65 × 2,9), 1h (260 × 2,9), 1h d'origine (65 × 2,9, sans limite de volume). Le 15 min, perdant partout, n'est pas testé. Frais OKX compris. Portefeuille 10 000 $, risque 0,75 %, 5 positions, levier 3, wallet saver 10 %. Périodes : 2020-2023, 2024-2025, 2026 (top 30), n° 31-100 de 2024 à 2026.

- **A. Positions dans le même sens** : au plus 2, 3 ou 4 positions ouvertes dans le même sens (sur 5 au total).
- **B. Stop de la 1h** : 1 ATR et 1,5 ATR au lieu de 2 ATR.
- **C. Régimes** : d'abord le R moyen par régime et par sens (information). Puis quatre règles :
  - C1 : ne trader que dans le sens du régime (achats en haussier, ventes en baissier, les deux en range) ;
  - C2 : ne pas trader en range ;
  - C3 : en range, ajouter un objectif fixe à +2 R ;
  - C4 : dans le sens du régime, doubler la durée maximale.
- **D. BTC casse ou approche sa bande** :
  - D1 : ajouter aux trades du bot les cassures **sans aucun filtre** (ni cassure franche, ni tendance, ni anti-épuisement, ni vraie cassure, ni première cassure, ni volume) quand BTC a cassé sa bande dans le même sens dans les 24 h ;
  - D2 : idem quand BTC approche sa bande ;
  - D3 : « panier » : quand BTC clôture hors de sa bande pour la 1re fois, vendre (ou acheter) toutes les cryptos du top corrélées à plus de 0,6. Stop à 2 ATR, sortie du bot (retour à la moyenne, même durée maximale). Mesuré seul, puis ajouté au bot.
- **E. Corrélation** : R moyen par niveau de corrélation, selon que BTC est du même côté de sa moyenne ou non, et selon que BTC a cassé sa bande ou non (information). Puis trois filtres :
  - E1 : seulement les cryptos corrélées à moins de 0,75 ;
  - E2 : seulement si BTC est du même côté de sa moyenne ;
  - E3 : seulement si BTC a cassé sa bande dans le même sens.

## Critères, fixés d'avance

- **Règles qui changent les trades** (B, C1-C4, E1-E3) : retenue pour une stratégie seulement si elle fait **mieux en R par trade sur 2024-2025, 2026 et n° 31-100**, sans perdre plus de 0,05 R sur 2020-2023, et si son portefeuille n'est pas moins bon sur 2026 ni sur les n° 31-100.
- **Ajouts de trades** (D1, D2, D3 ajouté au bot) : les trades ajoutés doivent avoir un R moyen **positif** sur 2024-2025, 2026 et n° 31-100, et le portefeuille avec eux doit être **meilleur** sur ces trois périodes.
- **Limite de sens** (A) : la pire baisse doit être **plus faible** sur 2024-2025, 2026 et n° 31-100, et le rapport résultat / pire baisse meilleur sur au moins 2 de ces 3 périodes.
- Contrôle : les sorties recalculées doivent être identiques à celles du moteur pour la ligne « bot ».
- Environ 50 essais au total : un succès isolé et de justesse peut être dû au hasard, il faudra le dire.

## Résultats

Lancé le 15/12/2026 (environ 1 minute). Régime haussier, baissier ou range de BTC au moment de l'entrée ; « même sens » = du côté du trade.

### ### 4h (65 × 2,9)

Contrôle : sorties recalculées identiques au moteur pour 633/633, 309/309, 138/138, 988/988 trades.

Chaque case : R moyen par trade · trades · portefeuille (pire baisse).

| A. Positions dans le même sens (portefeuille) | 2020-2023 | 2024-2025 | 2026 | n° 31-100 |
|---|---|---|---|---|
| bot (5 positions, sans limite de sens) | +0.31 R · 633 · +168 % (18 %) | +0.34 R · 309 · +90 % (20 %) | +0.58 R · 138 · +65 % (7 %) | -0.04 R · 988 · +33 % (17 %) |
| au plus 2 dans le même sens | +0.31 R · 633 · +119 % (15 %) | +0.34 R · 309 · +64 % (12 %) | +0.58 R · 138 · +32 % (5 %) | -0.04 R · 988 · +12 % (14 %) |
| au plus 3 dans le même sens | +0.31 R · 633 · +127 % (18 %) | +0.34 R · 309 · +96 % (14 %) | +0.58 R · 138 · +45 % (5 %) | -0.04 R · 988 · +9 % (16 %) |
| au plus 4 dans le même sens | +0.31 R · 633 · +162 % (18 %) | +0.34 R · 309 · +94 % (18 %) | +0.58 R · 138 · +48 % (6 %) | -0.04 R · 988 · +20 % (14 %) |

| C. Régime de BTC : R moyen (trades) par régime et par sens | 2020-2023 | 2024-2025 | 2026 | n° 31-100 |
|---|---|---|---|---|
| BTC haussier, achats | +0.22 R (294) | +0.57 R (91) | +1.12 R (43) | +0.11 R (334) |
| BTC haussier, ventes | -0.46 R (42) | -0.46 R (29) | +0.80 R (8) | -0.24 R (96) |
| BTC range, achats | +1.08 R (74) | +0.89 R (67) | +0.31 R (24) | -0.12 R (148) |
| BTC range, ventes | +0.33 R (68) | +0.16 R (53) | -0.08 R (33) | +0.02 R (205) |
| BTC baissier, achats | -0.61 R (18) | +1.80 R (9) | -0.77 R (7) | -0.40 R (28) |
| BTC baissier, ventes | +0.41 R (137) | -0.31 R (60) | +1.14 R (23) | -0.19 R (177) |

| C. Règles selon le régime | 2020-2023 | 2024-2025 | 2026 | n° 31-100 |
|---|---|---|---|---|
| bot | +0.31 R · 633 · +168 % (18 %) | +0.34 R · 309 · +90 % (20 %) | +0.58 R · 138 · +65 % (7 %) | -0.04 R · 988 · +33 % (17 %) |
| C1. Seulement dans le sens du régime (range : les deux) | +0.39 R · 573 · +220 % (15 %) | +0.37 R · 271 · +80 % (18 %) | +0.64 R · 123 · +62 % (8 %) | -0.01 R · 864 · +42 % (16 %) |
| C2. Pas de trade en range | +0.19 R · 491 · +55 % (28 %) | +0.19 R · 189 · +28 % (12 %) | +0.93 R · 81 · +70 % (5 %) | -0.05 R · 635 · +2 % (20 %) |
| C3. En range : objectif fixe à +2 R | +0.19 R · 633 · +73 % (23 %) | +0.20 R · 309 · +56 % (13 %) | +0.58 R · 138 · +72 % (7 %) | -0.01 R · 988 · +33 % (16 %) |
| C4. Dans le sens du régime : durée max × 2 | +0.36 R · 633 · +280 % (20 %) | +0.36 R · 309 · +103 % (17 %) | +0.40 R · 138 · +46 % (7 %) | -0.05 R · 988 · +26 % (20 %) |

| D. BTC casse ou approche sa bande : cassures sans garde-fou | 2020-2023 | 2024-2025 | 2026 | n° 31-100 |
|---|---|---|---|---|
| bot | +0.31 R · 633 · +168 % (18 %) | +0.34 R · 309 · +90 % (20 %) | +0.58 R · 138 · +65 % (7 %) | -0.04 R · 988 · +33 % (17 %) |
| D1. + cassures sans filtre si BTC a cassé sa bande dans le même sens (24 h) | +0.26 R · 1006 · +261 % (17 %) | +0.43 R · 490 · +178 % (22 %) | +0.74 R · 239 · +56 % (8 %) | +0.01 R · 1464 · +39 % (21 %) |
| D1, trades ajoutés seuls | +0.18 R · 373 · +61 % (13 %) | +0.60 R · 181 · +65 % (15 %) | +0.95 R · 101 · +34 % (7 %) | +0.12 R · 476 · +29 % (25 %) |
| D2. + cassures sans filtre si BTC est à moins de 1 ATR de sa bande | +0.28 R · 1195 · +259 % (20 %) | +0.32 R · 596 · +190 % (21 %) | +0.69 R · 298 · +39 % (11 %) | +0.05 R · 1779 · +44 % (19 %) |
| D2, trades ajoutés seuls | +0.24 R · 562 · +103 % (14 %) | +0.31 R · 287 · +68 % (13 %) | +0.78 R · 160 · +30 % (6 %) | +0.18 R · 791 · +78 % (18 %) |
| D3. Panier : toutes les cryptos corrélées quand BTC sort de sa bande (seul) | +0.36 R · 1708 · +194 % (17 %) | +0.32 R · 1086 · +18 % (22 %) | +0.45 R · 441 · +58 % (11 %) | +0.07 R · 2867 · +35 % (32 %) |
| D3 + bot (même portefeuille) | +0.34 R · 2341 · +338 % (20 %) | +0.32 R · 1395 · +84 % (31 %) | +0.48 R · 579 · +84 % (12 %) | +0.04 R · 3855 · +103 % (22 %) |

D3, solidité (trades d'un même panier regroupés) : 2020-2023 : 90 événements, 44 gagnants, R moyen par événement +0.50 (t 2.8), t hebdo 1.8 ; 2024-2025 : 53 événements, 17 gagnants, R moyen par événement +0.30 (t 1.2), t hebdo 1.1 ; 2026 : 24 événements, 11 gagnants, R moyen par événement +0.69 (t 1.5), t hebdo 0.9 ; n° 31-100 : 77 événements, 30 gagnants, R moyen par événement +0.20 (t 1.1), t hebdo 0.4.

| E. Corrélation avec BTC : R moyen (trades) | 2020-2023 | 2024-2025 | 2026 | n° 31-100 |
|---|---|---|---|---|
| corrélation < 0,5 | +0.13 R (111) | -0.57 R (46) | +1.46 R (29) | -0.35 R (255) |
| 0,5 à 0,75 | +0.38 R (327) | +0.52 R (153) | +0.26 R (62) | +0.09 R (591) |
| > 0,75 | +0.28 R (195) | +0.46 R (110) | +0.46 R (47) | -0.04 R (142) |
| BTC du même côté de sa moyenne | +0.32 R (566) | +0.38 R (291) | +0.53 R (115) | -0.04 R (872) |
| BTC de l'autre côté de sa moyenne | +0.17 R (67) | -0.40 R (18) | +0.81 R (23) | -0.11 R (116) |
| BTC a cassé sa bande dans le même sens (24 h) | +0.68 R (141) | +0.62 R (108) | +0.98 R (46) | +0.05 R (257) |
| BTC n'a pas cassé | +0.20 R (492) | +0.19 R (201) | +0.38 R (92) | -0.08 R (731) |

| E. Règles de corrélation | 2020-2023 | 2024-2025 | 2026 | n° 31-100 |
|---|---|---|---|---|
| bot | +0.31 R · 633 · +168 % (18 %) | +0.34 R · 309 · +90 % (20 %) | +0.58 R · 138 · +65 % (7 %) | -0.04 R · 988 · +33 % (17 %) |
| E1. Seulement corrélation < 0,75 | +0.32 R · 438 · +140 % (13 %) | +0.27 R · 199 · +49 % (16 %) | +0.64 R · 91 · +44 % (7 %) | -0.05 R · 846 · +17 % (20 %) |
| E2. Seulement si BTC est du même côté de sa moyenne | +0.32 R · 566 · +149 % (16 %) | +0.38 R · 291 · +100 % (19 %) | +0.53 R · 115 · +52 % (6 %) | -0.04 R · 872 · +52 % (21 %) |
| E3. Seulement si BTC a cassé sa bande dans le même sens (24 h) | +0.68 R · 141 · +56 % (15 %) | +0.62 R · 108 · +51 % (10 %) | +0.98 R · 46 · +35 % (5 %) | +0.05 R · 257 · +6 % (27 %) |

### 1h (260 × 2,9)

Contrôle : sorties recalculées identiques au moteur pour 348/348, 181/181, 93/93, 653/653 trades.

Chaque case : R moyen par trade · trades · portefeuille (pire baisse).

| A. Positions dans le même sens (portefeuille) | 2020-2023 | 2024-2025 | 2026 | n° 31-100 |
|---|---|---|---|---|
| bot (5 positions, sans limite de sens) | +0.55 R · 348 · +231 % (16 %) | +0.24 R · 181 · +27 % (17 %) | +0.73 R · 93 · +62 % (6 %) | +0.07 R · 653 · +24 % (26 %) |
| au plus 2 dans le même sens | +0.55 R · 348 · +148 % (12 %) | +0.24 R · 181 · +25 % (9 %) | +0.73 R · 93 · +39 % (5 %) | +0.07 R · 653 · +40 % (13 %) |
| au plus 3 dans le même sens | +0.55 R · 348 · +225 % (15 %) | +0.24 R · 181 · +28 % (14 %) | +0.73 R · 93 · +60 % (6 %) | +0.07 R · 653 · +30 % (17 %) |
| au plus 4 dans le même sens | +0.55 R · 348 · +231 % (16 %) | +0.24 R · 181 · +26 % (16 %) | +0.73 R · 93 · +63 % (6 %) | +0.07 R · 653 · +23 % (22 %) |

| B. Stop de la 1h | 2020-2023 | 2024-2025 | 2026 | n° 31-100 |
|---|---|---|---|---|
| 2 ATR (bot) | +0.55 R · 348 · +231 % (16 %) | +0.24 R · 181 · +27 % (17 %) | +0.73 R · 93 · +62 % (6 %) | +0.07 R · 653 · +24 % (26 %) |
| 1,5 ATR | +0.57 R · 348 · +227 % (19 %) | +0.29 R · 181 · +33 % (14 %) | +0.59 R · 94 · +48 % (8 %) | +0.06 R · 653 · +24 % (30 %) |
| 1 ATR | +0.62 R · 348 · +250 % (22 %) | +0.43 R · 181 · +53 % (14 %) | +0.53 R · 94 · +40 % (10 %) | +0.09 R · 653 · +31 % (32 %) |

| C. Régime de BTC : R moyen (trades) par régime et par sens | 2020-2023 | 2024-2025 | 2026 | n° 31-100 |
|---|---|---|---|---|
| BTC haussier, achats | +0.52 R (155) | +0.06 R (48) | +1.84 R (26) | +0.27 R (168) |
| BTC haussier, ventes | -0.36 R (27) | -0.55 R (18) | +0.34 R (4) | -0.37 R (57) |
| BTC range, achats | +1.89 R (45) | +1.15 R (44) | +0.13 R (23) | +0.13 R (140) |
| BTC range, ventes | +0.33 R (35) | +0.50 R (32) | +0.68 R (16) | +0.22 R (136) |
| BTC baissier, achats | +0.08 R (33) | -0.22 R (14) | -0.68 R (10) | -0.02 R (45) |
| BTC baissier, ventes | +0.40 R (53) | -0.54 R (25) | +0.80 R (14) | -0.23 R (107) |

| C. Règles selon le régime | 2020-2023 | 2024-2025 | 2026 | n° 31-100 |
|---|---|---|---|---|
| bot | +0.55 R · 348 · +231 % (16 %) | +0.24 R · 181 · +27 % (17 %) | +0.73 R · 93 · +62 % (6 %) | +0.07 R · 653 · +24 % (26 %) |
| C1. Seulement dans le sens du régime (range : les deux) | +0.69 R · 288 · +244 % (13 %) | +0.37 R · 149 · +38 % (14 %) | +0.92 R · 79 · +68 % (7 %) | +0.12 R · 551 · +24 % (21 %) |
| C2. Pas de trade en range | +0.36 R · 268 · +88 % (18 %) | -0.23 R · 105 · -16 % (20 %) | +0.99 R · 54 · +46 % (7 %) | -0.00 R · 377 · -4 % (32 %) |
| C3. En range : objectif fixe à +2 R | +0.37 R · 348 · +132 % (15 %) | +0.05 R · 181 · +4 % (12 %) | +0.71 R · 93 · +61 % (6 %) | +0.07 R · 653 · +4 % (25 %) |
| C4. Dans le sens du régime : durée max × 2 | +0.58 R · 348 · +257 % (15 %) | +0.27 R · 181 · +30 % (13 %) | +0.60 R · 93 · +50 % (9 %) | +0.07 R · 653 · +15 % (24 %) |

| D. BTC casse ou approche sa bande : cassures sans garde-fou | 2020-2023 | 2024-2025 | 2026 | n° 31-100 |
|---|---|---|---|---|
| bot | +0.55 R · 348 · +231 % (16 %) | +0.24 R · 181 · +27 % (17 %) | +0.73 R · 93 · +62 % (6 %) | +0.07 R · 653 · +24 % (26 %) |
| D1. + cassures sans filtre si BTC a cassé sa bande dans le même sens (24 h) | +0.36 R · 1014 · +476 % (21 %) | +0.30 R · 489 · +25 % (20 %) | +0.53 R · 257 · +72 % (10 %) | +0.07 R · 1551 · +41 % (23 %) |
| D1, trades ajoutés seuls | +0.27 R · 666 · +139 % (16 %) | +0.34 R · 308 · +62 % (15 %) | +0.42 R · 164 · +27 % (10 %) | +0.07 R · 898 · +38 % (18 %) |
| D2. + cassures sans filtre si BTC est à moins de 1 ATR de sa bande | +0.35 R · 1088 · +518 % (23 %) | +0.19 R · 556 · +8 % (21 %) | +0.66 R · 282 · +60 % (9 %) | +0.11 R · 1693 · +58 % (22 %) |
| D2, trades ajoutés seuls | +0.25 R · 740 · +151 % (21 %) | +0.17 R · 375 · +37 % (21 %) | +0.62 R · 189 · +33 % (12 %) | +0.13 R · 1040 · +49 % (20 %) |
| D3. Panier : toutes les cryptos corrélées quand BTC sort de sa bande (seul) | +0.29 R · 3306 · +771 % (24 %) | +0.63 R · 2293 · +82 % (25 %) | +0.30 R · 947 · +26 % (24 %) | +0.30 R · 6135 · +53 % (37 %) |
| D3 + bot (même portefeuille) | +0.31 R · 3654 · +1782 % (28 %) | +0.60 R · 2474 · +94 % (25 %) | +0.34 R · 1040 · +90 % (22 %) | +0.27 R · 6788 · +75 % (26 %) |

D3, solidité (trades d'un même panier regroupés) : 2020-2023 : 182 événements, 64 gagnants, R moyen par événement +0.40 (t 2.4), t hebdo 1.1 ; 2024-2025 : 110 événements, 34 gagnants, R moyen par événement +0.54 (t 2.1), t hebdo 1.6 ; 2026 : 49 événements, 13 gagnants, R moyen par événement +0.56 (t 1.3), t hebdo 0.5 ; n° 31-100 : 159 événements, 55 gagnants, R moyen par événement +0.32 (t 1.9), t hebdo 1.1.

| E. Corrélation avec BTC : R moyen (trades) | 2020-2023 | 2024-2025 | 2026 | n° 31-100 |
|---|---|---|---|---|
| corrélation < 0,5 | +0.20 R (50) | -0.58 R (13) | +1.37 R (18) | +0.14 R (134) |
| 0,5 à 0,75 | +0.57 R (198) | +0.13 R (119) | +0.58 R (43) | +0.06 R (416) |
| > 0,75 | +0.69 R (100) | +0.71 R (49) | +0.56 R (32) | +0.04 R (103) |
| BTC du même côté de sa moyenne | +0.64 R (311) | +0.26 R (158) | +0.88 R (83) | +0.13 R (556) |
| BTC de l'autre côté de sa moyenne | -0.16 R (37) | +0.10 R (23) | -0.53 R (10) | -0.24 R (97) |
| BTC a cassé sa bande dans le même sens (24 h) | +0.55 R (65) | +0.45 R (49) | +1.30 R (30) | +0.49 R (166) |
| BTC n'a pas cassé | +0.55 R (283) | +0.16 R (132) | +0.45 R (63) | -0.07 R (487) |

| E. Règles de corrélation | 2020-2023 | 2024-2025 | 2026 | n° 31-100 |
|---|---|---|---|---|
| bot | +0.55 R · 348 · +231 % (16 %) | +0.24 R · 181 · +27 % (17 %) | +0.73 R · 93 · +62 % (6 %) | +0.07 R · 653 · +24 % (26 %) |
| E1. Seulement corrélation < 0,75 | +0.49 R · 248 · +110 % (16 %) | +0.06 R · 132 · +4 % (14 %) | +0.81 R · 61 · +41 % (4 %) | +0.08 R · 550 · +19 % (26 %) |
| E2. Seulement si BTC est du même côté de sa moyenne | +0.64 R · 311 · +243 % (15 %) | +0.26 R · 158 · +25 % (19 %) | +0.88 R · 83 · +67 % (5 %) | +0.13 R · 556 · +36 % (29 %) |
| E3. Seulement si BTC a cassé sa bande dans le même sens (24 h) | +0.55 R · 65 · +27 % (7 %) | +0.45 R · 49 · +17 % (7 %) | +1.30 R · 30 · +33 % (2 %) | +0.49 R · 166 · +40 % (12 %) |

### 1h d'origine (65 × 2,9)

Contrôle : sorties recalculées identiques au moteur pour 2413/2413, 1469/1469, 614/614, 4835/4835 trades.

Chaque case : R moyen par trade · trades · portefeuille (pire baisse).

| A. Positions dans le même sens (portefeuille) | 2020-2023 | 2024-2025 | 2026 | n° 31-100 |
|---|---|---|---|---|
| bot (5 positions, sans limite de sens) | +0.09 R · 2413 · +101 % (35 %) | +0.00 R · 1469 · -26 % (42 %) | -0.06 R · 614 · +1 % (36 %) | +0.10 R · 4835 · -18 % (49 %) |
| au plus 2 dans le même sens | +0.09 R · 2413 · +56 % (22 %) | +0.00 R · 1469 · -8 % (22 %) | -0.06 R · 614 · +7 % (17 %) | +0.10 R · 4835 · -9 % (29 %) |
| au plus 3 dans le même sens | +0.09 R · 2413 · +68 % (29 %) | +0.00 R · 1469 · -19 % (32 %) | -0.06 R · 614 · +5 % (24 %) | +0.10 R · 4835 · -20 % (39 %) |
| au plus 4 dans le même sens | +0.09 R · 2413 · +87 % (31 %) | +0.00 R · 1469 · -19 % (37 %) | -0.06 R · 614 · +6 % (29 %) | +0.10 R · 4835 · -25 % (47 %) |

| C. Régime de BTC : R moyen (trades) par régime et par sens | 2020-2023 | 2024-2025 | 2026 | n° 31-100 |
|---|---|---|---|---|
| BTC haussier, achats | +0.01 R (818) | +0.10 R (320) | +0.02 R (133) | +0.28 R (1070) |
| BTC haussier, ventes | -0.31 R (333) | -0.07 R (193) | -0.07 R (58) | +0.11 R (630) |
| BTC range, achats | +0.22 R (332) | -0.03 R (293) | +0.15 R (149) | +0.11 R (960) |
| BTC range, ventes | +0.11 R (370) | -0.00 R (270) | -0.41 R (91) | +0.10 R (925) |
| BTC baissier, achats | +0.04 R (238) | +0.25 R (128) | -0.27 R (71) | +0.02 R (391) |
| BTC baissier, ventes | +0.61 R (322) | -0.14 R (265) | -0.02 R (112) | -0.09 R (859) |

| C. Règles selon le régime | 2020-2023 | 2024-2025 | 2026 | n° 31-100 |
|---|---|---|---|---|
| bot | +0.09 R · 2413 · +101 % (35 %) | +0.00 R · 1469 · -26 % (42 %) | -0.06 R · 614 · +1 % (36 %) | +0.10 R · 4835 · -18 % (49 %) |
| C1. Seulement dans le sens du régime (range : les deux) | +0.17 R · 1842 · +170 % (31 %) | -0.01 R · 1148 · -16 % (48 %) | -0.03 R · 485 · +3 % (35 %) | +0.11 R · 3814 · -8 % (38 %) |
| C2. Pas de trade en range | +0.07 R · 1711 · +53 % (45 %) | +0.01 R · 906 · -17 % (36 %) | -0.06 R · 374 · +8 % (17 %) | +0.10 R · 2950 · -34 % (47 %) |
| C3. En range : objectif fixe à +2 R | +0.07 R · 2413 · +78 % (32 %) | -0.02 R · 1469 · -28 % (37 %) | -0.12 R · 614 · -7 % (25 %) | +0.02 R · 4835 · -44 % (53 %) |
| C4. Dans le sens du régime : durée max × 2 | +0.14 R · 2413 · +213 % (36 %) | -0.01 R · 1469 · -31 % (41 %) | -0.06 R · 614 · +1 % (35 %) | +0.08 R · 4835 · -29 % (49 %) |

| D. BTC casse ou approche sa bande : cassures sans garde-fou | 2020-2023 | 2024-2025 | 2026 | n° 31-100 |
|---|---|---|---|---|
| bot | +0.09 R · 2413 · +101 % (35 %) | +0.00 R · 1469 · -26 % (42 %) | -0.06 R · 614 · +1 % (36 %) | +0.10 R · 4835 · -18 % (49 %) |
| D1. + cassures sans filtre si BTC a cassé sa bande dans le même sens (24 h) | +0.05 R · 4998 · +216 % (29 %) | -0.01 R · 2587 · -38 % (40 %) | -0.03 R · 1199 · +1 % (31 %) | +0.03 R · 7946 · -20 % (40 %) |
| D1, trades ajoutés seuls | +0.01 R · 2585 · +56 % (29 %) | -0.02 R · 1118 · -27 % (41 %) | +0.01 R · 585 · -20 % (38 %) | -0.09 R · 3111 · -51 % (57 %) |
| D2. + cassures sans filtre si BTC est à moins de 1 ATR de sa bande | +0.06 R · 5366 · +194 % (27 %) | +0.07 R · 2837 · -14 % (31 %) | -0.09 R · 1323 · -3 % (25 %) | +0.03 R · 8550 · -26 % (46 %) |
| D2, trades ajoutés seuls | +0.03 R · 2953 · +59 % (34 %) | +0.14 R · 1368 · +37 % (23 %) | -0.11 R · 709 · -32 % (35 %) | -0.06 R · 3715 · -59 % (61 %) |
| D3. Panier : toutes les cryptos corrélées quand BTC sort de sa bande (seul) | +0.01 R · 9458 · +296 % (34 %) | -0.08 R · 5157 · -5 % (47 %) | -0.17 R · 1872 · -9 % (41 %) | -0.19 R · 12655 · -68 % (73 %) |
| D3 + bot (même portefeuille) | +0.02 R · 11871 · +547 % (30 %) | -0.06 R · 6626 · -35 % (53 %) | -0.15 R · 2486 · -4 % (40 %) | -0.11 R · 17490 · -17 % (38 %) |

D3, solidité (trades d'un même panier regroupés) : 2020-2023 : 482 événements, 165 gagnants, R moyen par événement +0.03 (t 0.5), t hebdo 0.1 ; 2024-2025 : 253 événements, 83 gagnants, R moyen par événement -0.07 (t -1.0), t hebdo -0.8 ; 2026 : 101 événements, 24 gagnants, R moyen par événement -0.04 (t -0.2), t hebdo -1.1 ; n° 31-100 : 354 événements, 105 gagnants, R moyen par événement -0.14 (t -2.3), t hebdo -2.6.

| E. Corrélation avec BTC : R moyen (trades) | 2020-2023 | 2024-2025 | 2026 | n° 31-100 |
|---|---|---|---|---|
| corrélation < 0,5 | -0.01 R (379) | +0.09 R (137) | -0.18 R (128) | +0.04 R (1087) |
| 0,5 à 0,75 | +0.06 R (1312) | -0.03 R (905) | -0.07 R (275) | +0.13 R (3054) |
| > 0,75 | +0.21 R (712) | +0.04 R (425) | +0.02 R (211) | +0.08 R (691) |
| BTC du même côté de sa moyenne | +0.10 R (2135) | +0.01 R (1332) | -0.04 R (528) | +0.13 R (4209) |
| BTC de l'autre côté de sa moyenne | +0.01 R (278) | -0.07 R (137) | -0.20 R (86) | -0.10 R (626) |
| BTC a cassé sa bande dans le même sens (24 h) | -0.03 R (932) | -0.12 R (588) | -0.02 R (200) | -0.09 R (1489) |
| BTC n'a pas cassé | +0.17 R (1481) | +0.09 R (881) | -0.08 R (414) | +0.19 R (3346) |

| E. Règles de corrélation | 2020-2023 | 2024-2025 | 2026 | n° 31-100 |
|---|---|---|---|---|
| bot | +0.09 R · 2413 · +101 % (35 %) | +0.00 R · 1469 · -26 % (42 %) | -0.06 R · 614 · +1 % (36 %) | +0.10 R · 4835 · -18 % (49 %) |
| E1. Seulement corrélation < 0,75 | +0.05 R · 1691 · +34 % (43 %) | -0.01 R · 1042 · -15 % (35 %) | -0.10 R · 403 · -28 % (45 %) | +0.10 R · 4141 · -32 % (52 %) |
| E2. Seulement si BTC est du même côté de sa moyenne | +0.10 R · 2135 · +86 % (35 %) | +0.01 R · 1332 · -11 % (33 %) | -0.04 R · 528 · +7 % (36 %) | +0.13 R · 4209 · +31 % (41 %) |
| E3. Seulement si BTC a cassé sa bande dans le même sens (24 h) | -0.03 R · 932 · +5 % (32 %) | -0.12 R · 588 · -14 % (31 %) | -0.02 R · 200 · +12 % (24 %) | -0.09 R · 1489 · -44 % (66 %) |

## Verdict (critères fixés d'avance)

| Test | 4h | 1h | 1h d'origine |
|---|---|---|---|
| A. Au plus 2 positions dans le même sens | non (le résultat baisse plus que la baisse) | **passe** : pire baisse divisée par 2 environ (9 % au lieu de 17 % en 2024-2025, 13 % au lieu de 26 % sur les n° 31-100), mais gain 2026 réduit (+39 % au lieu de +62 %) | **passe** : pire baisse 17-29 % au lieu de 36-49 % (au plus 3 passe aussi, moins bien) |
| B. Stop 1h à 1 ou 1,5 ATR | — | non (moins bien en 2026) | — |
| C1. Seulement dans le sens du régime de BTC | non, de justesse (portefeuille 2026 : +62 % au lieu de +65 %, tout le reste mieux) | **passe** : +0,37 / +0,92 / +0,12 R au lieu de +0,24 / +0,73 / +0,07 R | non |
| C2, C3, C4 (pas de range, objectif en range, durée × 2) | non | non | non |
| D1, D2. Cassures sans garde-fou quand BTC casse ou approche sa bande | non : trades ajoutés gagnants (+0,12 à +0,95 R), mais portefeuille 2026 moins bon (les places sont prises par des trades plus faibles) | non (portefeuille 2024-2025 moins bon) | non (trades ajoutés perdants) |
| D3. Panier quand BTC sort de sa bande | non (portefeuille 2024-2025 moins bon) | **passe** : +0,30 à +0,63 R par trade sur les 4 périodes ; avec le bot, +94 % au lieu de +27 % (2024-2025), +90 % au lieu de +62 % (2026), +75 % au lieu de +24 % (n° 31-100) | non (perdant) |
| E1. Corrélation < 0,75 seulement | non | non | non |
| E2. Seulement si BTC est du même côté de sa moyenne | non | **passe** : +0,26 / +0,88 / +0,13 R au lieu de +0,24 / +0,73 / +0,07 R | **passe** : +0,01 / −0,04 / +0,13 R au lieu de +0,00 / −0,06 / +0,10 R ; portefeuille 2026 +7 % au lieu de +1 %, n° 31-100 +31 % au lieu de −18 % |
| E3. Seulement si BTC a cassé sa bande | non (trop peu de trades) | non | non |

### Ce qu'il faut en retenir

- **Le fil conducteur : trader avec BTC, pas contre lui.** Sur les trois stratégies, les ventes quand BTC est haussier perdent presque toujours (−0,07 à −0,55 R), et les cassures quand BTC est de l'autre côté de sa moyenne font nettement moins bien. Les règles C1 et E2, qui écartent ces trades, passent sur la 1h (et E2 sur la 1h d'origine). Sur la 4h, C1 rate le critère de justesse.
- **Limiter les positions dans le même sens réduit beaucoup les baisses** sur la 1h et la 1h d'origine, au prix d'un gain plus faible dans les bonnes périodes. C'est une règle de prudence plus qu'une amélioration du gain.
- **Le panier D3 (1h) est prometteur mais fragile.** Ses trades vont par paquets (un événement BTC = jusqu'à une vingtaine de trades dans le même sens) : compté par événement, il reste positif sur les 4 périodes (+0,32 à +0,56 R), mais avec peu d'événements (49 en 2026, dont 13 gagnants) et une solidité faible (t par événement 1,3 à 2,4 ; t hebdomadaire 0,5 à 1,6). À suivre en direct fictif avant d'y croire.
- **« Trader partout sans garde-fou » quand BTC casse** : les cassures sans filtre sont gagnantes sur la 4h et la 1h dans ce cas, mais elles prennent les places de trades meilleurs : le portefeuille ne s'améliore pas partout.
- Environ 50 essais : 6 réussites, dont plusieurs liées entre elles (C1 et E2 disent presque la même chose). Les combinaisons (par exemple C1 + au plus 2 dans le même sens) n'ont pas été testées.
