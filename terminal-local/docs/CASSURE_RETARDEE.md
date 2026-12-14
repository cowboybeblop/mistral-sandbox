# Cassure retardée : entrer quand une bougie suivante devient franche

Protocole écrit le 14/12/2026, **avant** le lancement de `study/cassure_retardee.js`.

## Question

Exemple : TAO 15 min, le 14/12/2026. Plusieurs clôtures passent juste au-dessus de la bande 130 × 2,9 sans être franches : elles ne sont pas à 0,3 ATR au-dessus de la bande 20 × 2, donc refusées. La bougie de 14h30 clôture ensuite nettement au-dessus, mais ce n'est plus la **première** sortie de la bande : le bot ne la regarde pas. Faudrait-il l'accepter ?

## Règle testée

- Aujourd'hui, seule la 1re clôture hors de la bande peut donner un signal. Si elle est refusée par un filtre, rien jusqu'à ce que le prix revienne dans les bandes.
- Variante « jusqu'à W bougies » : si la 1re clôture hors bande est refusée, **chaque bougie suivante peut encore donner le signal**, à trois conditions. Toutes les clôtures depuis la sortie doivent être restées hors de la bande. La bougie doit être au plus W bougies après la sortie. La bougie doit passer **tous** les filtres du bot, sur elle-même (cassure franche, tendance EMA 200, anti-épuisement, vraie cassure, volume). La règle de première cassure se juge par rapport à la sortie de la bande, pas à la bougie retardée.
- Une seule entrée par sortie de bande. Si la 1re clôture est acceptée, rien ne change.
- W = 2, 4, 8, 16 bougies, fixés d'avance. Mêmes entrées, stops et sorties que le bot (4h 65 × 2,9 ; 1h 260 × 2,9 ; 15 min 130 × 2,9). Le stop se pose sur la bougie retardée, comme pour un signal normal.
- Frais OKX 0,1 % par côté + glissement. Portefeuille 10 000 $, risque 0,75 %, 5 positions, levier 3, wallet saver 10 %. Périodes : 2020-2023, 2024-2025, 2026 (top 30), n° 31-100 de 2024 à 2026.
- Contrôle : avec W = 0, le moteur redonne exactement les trades du bot (vérifié sur 15 cryptos en 4h : 381 trades identiques).

## Critère, fixé d'avance

Pour chaque unité de temps, un W est retenu seulement si :

1. **les trades ajoutés** ont un R moyen positif sur 2024-2025, sur 2026 **et** sur les n° 31-100 ;
2. le R moyen de l'ensemble ne baisse pas de plus de 0,02 R sur ces trois périodes ;
3. le portefeuille n'est pas moins bon en 2026 ni sur les n° 31-100.

Parmi les W qui passent, on prend celui dont les trades ajoutés font le meilleur R sur 2020-2023. Sinon on garde la règle actuelle. Pour le 15 min, on ne change l'onglet que si l'ensemble devient positif.

## Résultats

Lancé le 14/12/2026 (2 min 26). Chaque case : **ensemble** R moyen · trades · portefeuille (pire baisse) ; puis **trades ajoutés** par la règle : R moyen (t hebdo) · nombre · retard moyen en bougies. W = 16 donne les mêmes chiffres que W = 8 : les entrées retardées arrivent presque toujours 1 ou 2 bougies après la sortie de la bande.

### 4h (65 × 2,9)

| Règle | 2020-2023 | 2024-2025 | 2026 | n° 31-100 |
|---|---|---|---|---|
| **Base (1re clôture seulement)** | +0.31 R · 633 · +168 % (18 %) | +0.34 R · 309 · +90 % (20 %) | +0.58 R · 138 · +65 % (7 %) | -0.04 R · 988 · +33 % (17 %) |
| Jusqu'à 2 bougies | +0.23 R · 958 · +129 % (24 %) — ajoutés +0.09 (t 0.3) · 326 | +0.31 R · 457 · +117 % (24 %) — ajoutés +0.26 (t 0.7) · 148 | +0.68 R · 210 · +80 % (10 %) — ajoutés +0.89 (t 1.1) · 72 | -0.00 R · 1431 · +7 % (25 %) — ajoutés +0.09 (t 0.4) · 443 |
| Jusqu'à 4 bougies | +0.22 R · 992 · +141 % (25 %) — ajoutés +0.07 (t 0.3) · 360 | +0.29 R · 468 · +112 % (25 %) — ajoutés +0.19 (t 0.6) · 159 | +0.68 R · 220 · +83 % (11 %) — ajoutés +0.84 (t 1.2) · 82 | +0.01 R · 1468 · +17 % (24 %) — ajoutés +0.11 (t 0.5) · 480 |
| Jusqu'à 8 (et 16) bougies | +0.21 R · 1001 · +134 % (25 %) — ajoutés +0.04 (t 0.2) · 369 | +0.29 R · 469 · +110 % (25 %) — ajoutés +0.19 (t 0.5) · 160 | +0.67 R · 223 · +83 % (11 %) — ajoutés +0.83 (t 1.2) · 85 | +0.01 R · 1474 · +19 % (24 %) — ajoutés +0.12 (t 0.6) · 486 |

### 1h (260 × 2,9)

| Règle | 2020-2023 | 2024-2025 | 2026 | n° 31-100 |
|---|---|---|---|---|
| **Base** | +0.55 R · 348 · +231 % (16 %) | +0.24 R · 181 · +27 % (17 %) | +0.73 R · 93 · +62 % (6 %) | +0.07 R · 653 · +24 % (26 %) |
| Jusqu'à 2 bougies | +0.36 R · 586 · +220 % (21 %) — ajoutés +0.07 (t 0.4) · 239 | +0.21 R · 288 · +48 % (16 %) — ajoutés +0.17 (t 0.7) · 107 | +0.26 R · 167 · +46 % (12 %) — ajoutés **-0.33** (t -1.3) · 74 | +0.08 R · 1025 · +54 % (21 %) — ajoutés +0.09 (t 0.6) · 372 |
| Jusqu'à 4 bougies | +0.36 R · 620 · +225 % (22 %) — ajoutés +0.12 (t 0.7) · 273 | +0.21 R · 306 · +36 % (19 %) — ajoutés +0.17 (t 0.7) · 125 | +0.28 R · 175 · +50 % (13 %) — ajoutés **-0.23** (t -0.9) · 82 | +0.09 R · 1082 · +79 % (22 %) — ajoutés +0.13 (t 0.9) · 429 |
| Jusqu'à 8 bougies | +0.36 R · 631 · +231 % (22 %) — ajoutés +0.13 (t 0.7) · 284 | +0.20 R · 308 · +34 % (20 %) — ajoutés +0.15 (t 0.7) · 127 | +0.25 R · 179 · +49 % (13 %) — ajoutés **-0.27** (t -1.1) · 86 | +0.09 R · 1101 · +69 % (22 %) — ajoutés +0.11 (t 0.8) · 448 |
| Jusqu'à 16 bougies | +0.36 R · 639 · +227 % (23 %) — ajoutés +0.12 (t 0.7) · 292 | +0.20 R · 308 · +34 % (20 %) — ajoutés +0.15 (t 0.7) · 127 | +0.24 R · 180 · +49 % (13 %) — ajoutés **-0.28** (t -1.2) · 87 | +0.08 R · 1104 · +68 % (22 %) — ajoutés +0.10 (t 0.8) · 451 |

### 15 min (130 × 2,9)

| Règle | 2020-2023 | 2024-2025 | 2026 | n° 31-100 |
|---|---|---|---|---|
| **Base** | -0.04 R · 4536 · +21 % (48 %) | -0.02 R · 2671 · -51 % (52 %) | -0.09 R · 991 · -37 % (51 %) | -0.08 R · 7357 · -77 % (77 %) |
| Jusqu'à 2 bougies | -0.04 R · 7417 · +10 % (51 %) — ajoutés -0.04 (t -0.8) · 2981 | -0.04 R · 3927 · -51 % (53 %) — ajoutés -0.10 (t -1.4) · 1284 | -0.10 R · 1623 · -31 % (47 %) — ajoutés -0.10 (t -1.0) · 647 | -0.08 R · 11203 · -79 % (79 %) — ajoutés -0.08 (t -1.5) · 3950 |
| Jusqu'à 4 bougies | -0.04 R · 7883 · +14 % (52 %) — ajoutés -0.04 (t -0.8) · 3461 | -0.04 R · 4135 · -55 % (56 %) — ajoutés -0.09 (t -1.3) · 1497 | -0.10 R · 1737 · -30 % (46 %) — ajoutés -0.11 (t -1.1) · 765 | -0.08 R · 11960 · -79 % (79 %) — ajoutés -0.08 (t -1.6) · 4721 |
| Jusqu'à 8 bougies | -0.04 R · 8017 · +18 % (51 %) — ajoutés -0.04 (t -0.9) · 3599 | -0.04 R · 4208 · -51 % (53 %) — ajoutés -0.08 (t -1.2) · 1572 | -0.09 R · 1759 · -26 % (45 %) — ajoutés -0.09 (t -0.8) · 788 | -0.09 R · 12180 · -79 % (79 %) — ajoutés -0.10 (t -1.9) · 4942 |
| Jusqu'à 16 bougies | -0.04 R · 8041 · +18 % (51 %) — ajoutés -0.04 (t -1.0) · 3623 | -0.04 R · 4215 · -51 % (54 %) — ajoutés -0.08 (t -1.2) · 1580 | -0.09 R · 1767 · -26 % (45 %) — ajoutés -0.09 (t -0.9) · 796 | -0.08 R · 12210 · -79 % (79 %) — ajoutés -0.09 (t -1.8) · 4973 |

## Verdict

**Aucune unité de temps ne passe le critère : on garde la règle actuelle (1re clôture hors bande seulement).**

- **15 min** : les entrées retardées perdent partout (−0,04 à −0,11 R par trade, sur 4 périodes). Pour TAO, ne pas entrer était le bon choix en moyenne.
- **1h** : les entrées retardées gagnent un peu en 2020-2025 et sur les n° 31-100, mais **perdent nettement en 2026** (−0,23 à −0,33 R). Critère 1 non rempli.
- **4h** : c'est le seul cas intéressant. Les entrées retardées sont positives sur les quatre périodes (critère 1 rempli), mais **plus faibles que les cassures normales** et jamais significatives (t hebdo de 0,2 à 1,2). Elles diluent le résultat : −0,03 à −0,05 R par trade sur 2024-2025 (critère 2 non rempli) et un portefeuille moins bon sur les n° 31-100 (+7 à +19 % au lieu de +33 %, critère 3 non rempli) et sur 2020-2023, avec une pire baisse qui passe de 18-20 % à 24-25 %. Elles améliorent le portefeuille en 2024-2025 et en 2026, mais pas assez régulièrement pour changer la règle.
- Les entrées retardées arrivent presque toujours 1 ou 2 bougies après la sortie de la bande : allonger la fenêtre au-delà de 4 bougies ne change rien.

À suivre éventuellement : le 4h « jusqu'à 2 bougies » pourrait faire l'objet d'un suivi fictif séparé (variante), sans toucher à la stratégie principale.
