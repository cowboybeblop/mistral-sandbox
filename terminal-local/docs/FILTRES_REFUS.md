# Les cassures refusées par un seul filtre : de bons trades ratés ?

Protocole écrit le 14/12/2026, **avant** le lancement de `study/filtres_refus.js`.

## Question

Capture du site (14/12, 17h08) : MIRA (volume × 6,9), AAVE (volume × 7,4) et NEAR (volume × 1,2) sont « déjà hors de la bande » sans trade. Leur 1re clôture hors bande a été refusée par un filtre, alors que le prix a bien continué. Impression : quand la clôture part trop loin de la bande, le bot ne déclenche pas, et ce seraient de bons trades.

Pour MIRA et AAVE, le refus vient très probablement de l'anti-épuisement (volume > 4 × la moyenne des 20 dernières bougies). Pour NEAR, du volume minimum (× 2), déjà retesté (docs/VOLUME_RETEST.md).

Déjà connu (docs/REFUSEES.md, 2020-2023) : les cassures refusées pour épuisement gagnent en moyenne dans leur sens (+0,19 R en 4h, +0,20 R en 1h), mais moins que les cassures acceptées (+0,31 R en 4h). L'anti-épuisement avait été choisi sur l'ancien système (docs/AUTOCRITIQUE_CASSURES.md). On le revérifie ici sur les réglages actuels, partie par partie, avec 2026 et les n° 31-100.

## Règles

- On enlève **un seul** filtre (ou une seule partie de filtre), tous les autres restent. Les trades ajoutés sont donc exactement les cassures refusées **par ce seul filtre**.
- Filtres testés :
  - l'anti-épuisement entier, puis chacune de ses 3 parties : bougie > 2,5 ATR, volume > 4 × la moyenne 20, mèche contre le trade > 30 % ;
  - la cassure franche (0,3 ATR au-delà de la bande 20 × 2) ;
  - les 2 parties de la vraie cassure : la bande cassée s'écarte, le prix à moins de 10 ATR de l'EMA 200.
- Les filtres sont recodés à l'identique du moteur. Contrôle : la ligne « bot » doit redonner les chiffres habituels (4h 2020-2023 : +0,31 R, 633 trades, +168 %).
- Stratégies du bot : 4h 65 × 2,9 ; 1h 260 × 2,9 ; 15 min 130 × 2,9. Mêmes stops et sorties. Frais OKX 0,1 % par côté + glissement. Portefeuille 10 000 $, risque 0,75 %, 5 positions, levier 3, wallet saver 10 %.
- Périodes : 2020-2023, 2024-2025, 2026 (top 30), n° 31-100 de 2024 à 2026.

## Critère, fixé d'avance

Enlever un filtre est retenu pour une unité de temps seulement si :

1. les trades qu'il refusait ont un R moyen **positif** sur 2024-2025, 2026 **et** n° 31-100 ;
2. le portefeuille sans ce filtre est **meilleur** sur ces trois périodes ;
3. le R moyen de l'ensemble ne baisse pas de plus de 0,03 R sur ces trois périodes.

S'il y en a plusieurs, on prend celui dont les trades ajoutés font le meilleur R sur 2020-2023. Pour le 15 min, il faut en plus que le résultat devienne positif. Avec 7 filtres et 3 unités de temps, un succès isolé peut être du hasard : il faudra le dire.

## Résultats

Lancé le 14/12/2026 (3 min 33). Contrôle réussi : la ligne « bot » redonne +0,31 R, 633 trades et +168 % en 4h sur 2020-2023. Chaque case : **ensemble** R · trades · portefeuille (pire baisse) ; puis **refusés par ce seul filtre** : R moyen (t hebdo) · nombre · part de gagnants. Un trade peut être refusé par plusieurs parties à la fois : c'est pourquoi « sans anti-épuisement » ajoute plus de trades que ses trois parties prises une à une.

### R moyen des cassures refusées par ce seul filtre

| Filtre enlevé | 4h : 20-23 · 24-25 · 2026 · 31-100 | 1h : 20-23 · 24-25 · 2026 · 31-100 | 15 min : 20-23 · 24-25 · 2026 · 31-100 |
|---|---|---|---|
| Anti-épuisement entier | +0.22 · +0.11 · +0.38 · +0.01 | +0.19 · +0.20 · +0.12 · **-0.05** | -0.03 · -0.02 · -0.04 · -0.07 |
| Bougie > 2,5 ATR | +0.46 · +0.01 · **-0.20** · -0.04 | +0.13 · +0.25 · +0.25 · +0.11 | +0.03 · -0.05 · +0.01 · -0.05 |
| Volume > 4 × | +0.12 · -0.08 · +1.00 · -0.07 (17 · 10 · 7 · 60 trades) | +0.49 · +0.01 · +0.84 · **-0.11** (35 · 23 · 16 · 117) | -0.03 · -0.03 · -0.04 · -0.06 |
| Mèche > 30 % | +0.12 · **-0.17** · +0.25 · +0.32 | -0.16 · +1.28 · **-0.75** · -0.20 | -0.04 · -0.03 · -0.11 · -0.09 |
| Cassure pas franche | -0.20 · +0.07 · **-0.24** · +0.11 | -0.28 · +0.92 · +0.20 · +0.03 | +0.08 · -0.03 · -0.18 · -0.06 |
| Bande qui se resserre | -0.08 · **-0.58** · +0.87 · -0.13 | -0.01 · -0.04 · +1.38 · -0.30 | +0.06 · -0.11 · -0.24 · -0.09 |
| Trop loin de l'EMA 200 | +0.54 · **-0.79** · +0.23 · +0.15 (31 · 10 · 2 · 38) | +0.40 · -0.49 · -1.24 · +0.02 (9 · 4 · 1 · 29) | +0.34 · -0.06 · -0.66 · -0.22 |

Pour comparaison, les cassures acceptées par le bot font : 4h +0,31 · +0,34 · +0,58 · −0,04 ; 1h +0,55 · +0,24 · +0,73 · +0,07.

### Détail

#### 4h (65 × 2,9)

| Filtre enlevé | 2020-2023 | 2024-2025 | 2026 | n° 31-100 |
|---|---|---|---|---|
| **Aucun (bot)** | +0.31 R · 633 · +168 % (18 %) | +0.34 R · 309 · +90 % (20 %) | +0.58 R · 138 · +65 % (7 %) | -0.04 R · 988 · +33 % (17 %) |
| Anti-épuisement entier | +0.26 R · 1538 · +323 % (16 %) | +0.21 R · 693 · +161 % (20 %) | +0.47 R · 308 · +58 % (11 %) | -0.02 R · 2258 · -5 % (24 %) |
| Bougie > 2,5 ATR | +0.35 R · 918 · +393 % (16 %) | +0.27 R · 389 · +89 % (21 %) | +0.37 R · 190 · +52 % (9 %) | -0.04 R · 1252 · +46 % (17 %) |
| Volume > 4 × | +0.30 R · 650 · +170 % (17 %) | +0.32 R · 319 · +90 % (19 %) | +0.60 R · 145 · +69 % (7 %) | -0.05 R · 1048 · +34 % (17 %) |
| Mèche > 30 % | +0.27 R · 813 · +185 % (20 %) | +0.25 R · 370 · +88 % (25 %) | +0.53 R · 162 · +71 % (8 %) | +0.01 R · 1176 · +2 % (24 %) |
| Cassure pas franche | +0.23 R · 737 · +133 % (18 %) | +0.30 R · 359 · +109 % (20 %) | +0.45 R · 163 · +64 % (9 %) | -0.02 R · 1174 · +19 % (18 %) |
| Bande qui se resserre | +0.27 R · 697 · +144 % (19 %) | +0.26 R · 339 · +77 % (21 %) | +0.62 R · 162 · +71 % (7 %) | -0.05 R · 1090 · +13 % (22 %) |
| Trop loin de l'EMA 200 | +0.32 R · 664 · +173 % (18 %) | +0.30 R · 319 · +84 % (22 %) | +0.58 R · 140 · +67 % (7 %) | -0.04 R · 1026 · +18 % (17 %) |

#### 1h (260 × 2,9)

| Filtre enlevé | 2020-2023 | 2024-2025 | 2026 | n° 31-100 |
|---|---|---|---|---|
| **Aucun (bot)** | +0.55 R · 348 · +231 % (16 %) | +0.24 R · 181 · +27 % (17 %) | +0.73 R · 93 · +62 % (6 %) | +0.07 R · 653 · +24 % (26 %) |
| Anti-épuisement entier | +0.28 R · 1517 · +499 % (21 %) | +0.21 R · 634 · +51 % (18 %) | +0.28 R · 352 · +55 % (16 %) | -0.02 R · 2332 · -40 % (42 %) |
| Bougie > 2,5 ATR | +0.37 R · 602 · +260 % (24 %) | +0.24 R · 278 · +34 % (14 %) | +0.57 R · 138 · +63 % (8 %) | +0.08 R · 909 · +52 % (19 %) |
| Volume > 4 × | +0.54 R · 383 · +258 % (12 %) | +0.21 R · 204 · +25 % (19 %) | +0.74 R · 109 · +78 % (8 %) | +0.04 R · 770 · +22 % (24 %) |
| Mèche > 30 % | +0.34 R · 497 · +188 % (22 %) | +0.46 R · 231 · +70 % (21 %) | +0.34 R · 126 · +34 % (10 %) | +0.00 R · 873 · +8 % (22 %) |
| Cassure pas franche | +0.39 R · 434 · +175 % (21 %) | +0.39 R · 232 · +65 % (17 %) | +0.64 R · 111 · +65 % (10 %) | +0.06 R · 791 · +38 % (24 %) |
| Bande qui se resserre | +0.52 R · 365 · +230 % (15 %) | +0.22 R · 194 · +26 % (14 %) | +0.82 R · 108 · +75 % (8 %) | +0.05 R · 686 · +19 % (27 %) |
| Trop loin de l'EMA 200 | +0.55 R · 357 · +240 % (16 %) | +0.22 R · 185 · +25 % (18 %) | +0.70 R · 94 · +60 % (6 %) | +0.07 R · 682 · +35 % (26 %) |

#### 15 min (130 × 2,9)

| Filtre enlevé | 2020-2023 | 2024-2025 | 2026 | n° 31-100 |
|---|---|---|---|---|
| **Aucun (bot)** | -0.04 R · 4536 · +21 % (48 %) | -0.02 R · 2671 · -51 % (52 %) | -0.09 R · 991 · -37 % (51 %) | -0.08 R · 7357 · -77 % (77 %) |
| Anti-épuisement entier | -0.03 R · 14256 · +21 % (40 %) | -0.02 R · 6341 · -43 % (50 %) | -0.05 R · 3027 · -40 % (56 %) | -0.07 R · 19531 · -73 % (74 %) |
| Bougie > 2,5 ATR | -0.02 R · 6380 · +3 % (43 %) | -0.02 R · 3254 · -51 % (54 %) | -0.07 R · 1307 · -42 % (56 %) | -0.08 R · 9134 · -74 % (75 %) |
| Volume > 4 × | -0.04 R · 5205 · +38 % (49 %) | -0.02 R · 3146 · -41 % (44 %) | -0.08 R · 1221 · -40 % (52 %) | -0.08 R · 9093 · -79 % (79 %) |
| Mèche > 30 % | -0.04 R · 5757 · +23 % (47 %) | -0.02 R · 3240 · -49 % (50 %) | -0.10 R · 1226 · -43 % (60 %) | -0.09 R · 8916 · -78 % (78 %) |
| Cassure pas franche | -0.01 R · 5887 · +51 % (47 %) | -0.02 R · 3375 · -44 % (45 %) | -0.12 R · 1337 · -46 % (60 %) | -0.08 R · 9809 · -82 % (82 %) |
| Bande qui se resserre | -0.03 R · 4764 · +33 % (50 %) | -0.02 R · 2832 · -53 % (53 %) | -0.10 R · 1067 · -39 % (53 %) | -0.08 R · 7830 · -76 % (77 %) |
| Trop loin de l'EMA 200 | -0.03 R · 4622 · +35 % (47 %) | -0.02 R · 2717 · -48 % (48 %) | -0.11 R · 1026 · -43 % (54 %) | -0.09 R · 7556 · -77 % (77 %) |

## Verdict

**Aucun filtre n'est à enlever d'après le critère fixé d'avance : le bot ne change pas.**

- **Ton impression est en partie juste : les cassures refusées partent souvent dans le bon sens.** En 4h et 1h, celles refusées par l'anti-épuisement gagnent en moyenne +0,1 à +0,4 R. Mais elles gagnent **moins** que les cassures acceptées, et pas sur toutes les périodes. Les ajouter fait plus de trades, plus faibles : le R par trade baisse, et le portefeuille s'améliore sur certaines périodes et se dégrade sur d'autres.
- **Volume extrême (> 4 ×), le cas de MIRA et AAVE** : peu de trades (10 à 60 par période en 4h, 16 à 117 en 1h), résultats en dents de scie. En 4h : +0,12 / −0,08 / +1,00 / −0,07 R ; en 1h : +0,49 / +0,01 / +0,84 / −0,11 R ; en 15 min, perdant partout. Ça ne passe pas.
- **Bougie > 2,5 ATR (« la clôture part trop loin »)** : en 4h, excellent en 2020-2023 (+0,46 R, t 3,1) puis nul en 2024-2025 et perdant en 2026 (−0,20 R). L'effet a fondu, comme les autres effets de prix (docs/DECOMPRESSION.md). **En 1h, c'est le cas le plus intéressant** : positif sur les quatre périodes (+0,13 / +0,25 / +0,25 / +0,11 R), portefeuille meilleur sur 2024-2025 (+34 % au lieu de +27 %), 2026 (+63 % au lieu de +62 %) et les n° 31-100 (+52 % au lieu de +24 %). Il échoue seulement sur la 3e condition : le R par trade de 2026 baisse de 0,16 R (de +0,73 à +0,57), par dilution. Comme c'est l'un des 21 essais, ce peut être du hasard.
- **Cassure pas franche en 1h** : aussi presque passé (portefeuilles meilleurs sur les trois périodes), mais R par trade de 2026 en baisse de 0,09 R, et perdant en 2020-2023 (−0,28 R).
- **15 min** : toutes les cassures refusées perdent, quel que soit le filtre. Les filtres ne sont pas la raison de l'échec du 15 min.

Piste possible, sans toucher au bot : suivre en direct fictif une variante **1h sans la limite « bougie > 2,5 ATR »**, pour voir si elle tient hors des données déjà regardées.
