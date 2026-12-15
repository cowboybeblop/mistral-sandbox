# Protéger les gros gains : un stop qui suit le prix une fois le trade bien gagnant

Protocole écrit le 15/12/2026, **avant** le lancement de `study/sorties_protection.js`.

## Question

Le 15/12 au matin, la 1h d'origine a 5 ventes ouvertes, de +2 à +5 R. La moyenne des bandes (la sortie normale) est encore loin au-dessus du prix, souvent même au-dessus du stop : si le prix remonte, ces trades peuvent finir au stop, à −1 R. Ne faudrait-il pas un « deuxième TP » qui suit le prix ?

Déjà testé (docs/SORTIES_EVOLUTIVES.md) : des stops suiveurs qui démarrent tôt (dès +1 ou +1,5 R) et le point mort dès +1 R. Ils font moins bien partout, parce qu'ils coupent trop tôt les gros gagnants. Ici on teste des protections qui ne s'activent **que sur les trades déjà très gagnants** (+2 ou +3 R), sur les quatre stratégies du bot, dont la 1h d'origine.

## Règles

- Mêmes entrées que le bot, frais OKX compris. Stratégies : 4h (65 × 2,9), 1h (260 × 2,9), 1h d'origine (65 × 2,9, sans limite de volume), 15 min (130 × 2,9).
- Le gain se mesure à la meilleure clôture depuis l'entrée, en R. Le stop est déplacé à la clôture, ne recule jamais, et sert à partir de la bougie suivante. La sortie à la moyenne et la durée maximale restent.
- Variantes fixées d'avance :
  - P1 : dès +2 R, stop remonté à +1 R ;
  - P2 : dès +3 R, stop remonté à +2 R ;
  - P3 : dès +2 R, stop suiveur à 3 ATR de la meilleure clôture ;
  - P4 : dès +3 R, stop suiveur à 2 ATR ;
  - P5 : dès +2 R, le stop ne rend jamais plus de la moitié du gain maximal.
- On compte aussi, avec le stop fixe, combien de trades ont atteint +2 R puis ont fini perdants.
- Périodes : 2020-2023, 2024-2025, 2026 (top 30), n° 31-100 de 2024 à 2026. Portefeuille 10 000 $, risque 0,75 %, 5 positions, levier 3.

## Critère, fixé d'avance

Pour chaque stratégie, une variante remplace le stop fixe seulement si elle fait **mieux en R par trade sur 2024-2025, 2026 et n° 31-100**, sans perdre plus de 0,05 R sur 2020-2023, et si son portefeuille n'est pas moins bon sur 2026 ni sur les n° 31-100. S'il y en a plusieurs, on prend la meilleure en R sur 2024-2025.

## Résultats

Lancé le 15/12/2026 (2 min 43). Chaque case : R moyen par trade · portefeuille (pire baisse).

### 4h (65 × 2,9)

Gains rendus avec le stop fixe :
- 2020-2023 : 174 trades sur 633 ont atteint +2 R ; 26 ont fini perdants (15 %) ; ces 174 trades rapportent en moyenne 3.01 R
- 2024-2025 : 84 trades sur 309 ont atteint +2 R ; 9 ont fini perdants (11 %) ; ces 84 trades rapportent en moyenne 2.98 R
- 2026 : 49 trades sur 138 ont atteint +2 R ; 3 ont fini perdants (6 %) ; ces 49 trades rapportent en moyenne 2.88 R
- n° 31-100 : 256 trades sur 988 ont atteint +2 R ; 40 ont fini perdants (16 %) ; ces 256 trades rapportent en moyenne 1.91 R

| Sortie | 2020-2023 | 2024-2025 | 2026 | n° 31-100 |
|---|---|---|---|---|
| A. Base (stop fixe) | +0.31 R · +168 % (18 %) | +0.34 R · +90 % (20 %) | +0.58 R · +65 % (7 %) | -0.04 R · +33 % (17 %) |
| P1. Dès +2 R : stop verrouillé à +1 R | +0.25 R · +125 % (15 %) | +0.32 R · +86 % (17 %) | +0.43 R · +44 % (6 %) | -0.04 R · +32 % (15 %) |
| P2. Dès +3 R : stop verrouillé à +2 R | +0.28 R · +141 % (17 %) | +0.35 R · +90 % (19 %) | +0.54 R · +59 % (7 %) | -0.02 R · +34 % (18 %) |
| P3. Dès +2 R : stop suiveur 3 ATR | +0.20 R · +87 % (16 %) | +0.28 R · +69 % (19 %) | +0.52 R · +54 % (7 %) | -0.02 R · +34 % (17 %) |
| P4. Dès +3 R : stop suiveur 2 ATR | +0.19 R · +82 % (16 %) | +0.24 R · +54 % (20 %) | +0.57 R · +68 % (7 %) | +0.05 R · +55 % (18 %) |
| P5. Dès +2 R : rendre au plus la moitié du gain max | +0.24 R · +115 % (15 %) | +0.34 R · +92 % (16 %) | +0.48 R · +51 % (6 %) | +0.01 R · +38 % (15 %) |

### 1h (260 × 2,9)

Gains rendus avec le stop fixe :
- 2020-2023 : 118 trades sur 348 ont atteint +2 R ; 21 ont fini perdants (18 %) ; ces 118 trades rapportent en moyenne 3.15 R
- 2024-2025 : 52 trades sur 181 ont atteint +2 R ; 9 ont fini perdants (17 %) ; ces 52 trades rapportent en moyenne 2.86 R
- 2026 : 38 trades sur 93 ont atteint +2 R ; 6 ont fini perdants (16 %) ; ces 38 trades rapportent en moyenne 2.80 R
- n° 31-100 : 186 trades sur 653 ont atteint +2 R ; 28 ont fini perdants (15 %) ; ces 186 trades rapportent en moyenne 2.30 R

| Sortie | 2020-2023 | 2024-2025 | 2026 | n° 31-100 |
|---|---|---|---|---|
| A. Base (stop fixe) | +0.55 R · +231 % (16 %) | +0.24 R · +27 % (17 %) | +0.73 R · +62 % (6 %) | +0.07 R · +24 % (26 %) |
| P1. Dès +2 R : stop verrouillé à +1 R | +0.38 R · +126 % (15 %) | +0.15 R · +16 % (18 %) | +0.65 R · +55 % (5 %) | +0.04 R · +15 % (21 %) |
| P2. Dès +3 R : stop verrouillé à +2 R | +0.51 R · +199 % (12 %) | +0.25 R · +30 % (11 %) | +0.67 R · +56 % (6 %) | +0.08 R · +29 % (22 %) |
| P3. Dès +2 R : stop suiveur 3 ATR | +0.17 R · +50 % (14 %) | +0.10 R · +10 % (10 %) | +0.50 R · +40 % (7 %) | +0.13 R · +50 % (18 %) |
| P4. Dès +3 R : stop suiveur 2 ATR | +0.31 R · +101 % (12 %) | +0.15 R · +19 % (9 %) | +0.60 R · +49 % (6 %) | +0.12 R · +50 % (19 %) |
| P5. Dès +2 R : rendre au plus la moitié du gain max | +0.26 R · +77 % (14 %) | +0.19 R · +20 % (12 %) | +0.68 R · +57 % (5 %) | +0.01 R · +3 % (19 %) |

### 1h d'origine (65 × 2,9)

Gains rendus avec le stop fixe :
- 2020-2023 : 653 trades sur 2413 ont atteint +2 R ; 100 ont fini perdants (15 %) ; ces 653 trades rapportent en moyenne 2.56 R
- 2024-2025 : 355 trades sur 1469 ont atteint +2 R ; 52 ont fini perdants (15 %) ; ces 355 trades rapportent en moyenne 2.47 R
- 2026 : 149 trades sur 614 ont atteint +2 R ; 29 ont fini perdants (19 %) ; ces 149 trades rapportent en moyenne 2.29 R
- n° 31-100 : 1292 trades sur 4835 ont atteint +2 R ; 204 ont fini perdants (16 %) ; ces 1292 trades rapportent en moyenne 2.59 R

| Sortie | 2020-2023 | 2024-2025 | 2026 | n° 31-100 |
|---|---|---|---|---|
| A. Base (stop fixe) | +0.09 R · +101 % (35 %) | +0.00 R · -26 % (42 %) | -0.06 R · +1 % (36 %) | +0.10 R · -18 % (49 %) |
| P1. Dès +2 R : stop verrouillé à +1 R | +0.08 R · +70 % (26 %) | -0.01 R · -37 % (47 %) | -0.03 R · +7 % (31 %) | +0.09 R · -11 % (43 %) |
| P2. Dès +3 R : stop verrouillé à +2 R | +0.08 R · +83 % (34 %) | +0.01 R · -25 % (43 %) | -0.06 R · +0 % (32 %) | +0.06 R · -27 % (48 %) |
| P3. Dès +2 R : stop suiveur 3 ATR | +0.09 R · +79 % (25 %) | -0.00 R · -31 % (48 %) | -0.01 R · +14 % (26 %) | +0.10 R · -6 % (45 %) |
| P4. Dès +3 R : stop suiveur 2 ATR | +0.07 R · +58 % (32 %) | -0.00 R · -25 % (41 %) | -0.02 R · +15 % (24 %) | +0.08 R · -25 % (48 %) |
| P5. Dès +2 R : rendre au plus la moitié du gain max | +0.07 R · +50 % (30 %) | +0.00 R · -27 % (42 %) | -0.04 R · +3 % (25 %) | +0.08 R · -12 % (42 %) |

### 15 min (130 × 2,9)

Gains rendus avec le stop fixe :
- 2020-2023 : 931 trades sur 4536 ont atteint +2 R ; 112 ont fini perdants (12 %) ; ces 931 trades rapportent en moyenne 2.19 R
- 2024-2025 : 534 trades sur 2671 ont atteint +2 R ; 59 ont fini perdants (11 %) ; ces 534 trades rapportent en moyenne 2.32 R
- 2026 : 177 trades sur 991 ont atteint +2 R ; 13 ont fini perdants (7 %) ; ces 177 trades rapportent en moyenne 2.09 R
- n° 31-100 : 1362 trades sur 7357 ont atteint +2 R ; 152 ont fini perdants (11 %) ; ces 1362 trades rapportent en moyenne 2.33 R

| Sortie | 2020-2023 | 2024-2025 | 2026 | n° 31-100 |
|---|---|---|---|---|
| A. Base (stop fixe) | -0.04 R · +21 % (48 %) | -0.02 R · -51 % (52 %) | -0.09 R · -37 % (51 %) | -0.08 R · -77 % (77 %) |
| P1. Dès +2 R : stop verrouillé à +1 R | -0.06 R · +1 % (43 %) | -0.02 R · -47 % (49 %) | -0.09 R · -36 % (50 %) | -0.08 R · -75 % (75 %) |
| P2. Dès +3 R : stop verrouillé à +2 R | -0.06 R · -12 % (50 %) | -0.02 R · -50 % (50 %) | -0.08 R · -34 % (48 %) | -0.09 R · -77 % (78 %) |
| P3. Dès +2 R : stop suiveur 3 ATR | -0.06 R · -12 % (41 %) | -0.02 R · -48 % (50 %) | -0.08 R · -36 % (52 %) | -0.09 R · -77 % (78 %) |
| P4. Dès +3 R : stop suiveur 2 ATR | -0.05 R · -17 % (46 %) | -0.04 R · -54 % (55 %) | -0.06 R · -30 % (50 %) | -0.09 R · -76 % (77 %) |
| P5. Dès +2 R : rendre au plus la moitié du gain max | -0.06 R · -6 % (44 %) | -0.01 R · -45 % (48 %) | -0.07 R · -34 % (49 %) | -0.09 R · -75 % (76 %) |

## Verdict

**Aucune protection ne remplit le critère, sur aucune des quatre stratégies : on garde le stop fixe.**

- **La crainte est réelle, mais rare.** Parmi les trades qui atteignent +2 R, seuls 6 à 19 % finissent perdants. Les autres continuent, et l'ensemble de ces trades rapporte en moyenne +2 à +3 R. Protéger coûte un peu sur chacun des nombreux trades qui auraient continué, pour sauver les rares qui se retournent.
- **Les meilleures protections sont celles qui s'activent tard** (P2 : dès +3 R, stop à +2 R). Elles font presque jeu égal avec le stop fixe, mais moins bien en 2026 sur la 4h (+0,54 contre +0,58 R) et la 1h (+0,67 contre +0,73 R).
- **1h d'origine** : les stops suiveurs (P3, P4) améliorent nettement 2026 (+14 et +15 % au lieu de +1 %, pire baisse 24-26 % au lieu de 36 %), mais pas 2024-2025 (−31 et −25 % au lieu de −26 %) ni les n° 31-100 de façon nette. Critère non rempli.
- **15 min** : tout reste perdant ; aucune protection ne change le résultat.
