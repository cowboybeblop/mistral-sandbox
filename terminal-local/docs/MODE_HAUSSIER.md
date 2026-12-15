# Mode haussier : les meilleurs réglages pour un cycle haussier de BTC

Protocole écrit le 15/12/2026, **avant** le lancement de `study/mode_haussier.js`.

## Objectif

À la demande : trouver les réglages qui gagnent le plus **pendant un cycle haussier de BTC**, en prévision d'un cycle à partir de 2027. Ces réglages peuvent être moins bons en général : ils ne s'appliquent que quand BTC est en tendance haussière, détectée en direct (clôture 4h au-dessus de l'EMA 200 et plus de +5 % sur 30 jours, comme dans docs/REGLES_HAUSSIER.md). Le reste du temps, le bot garde ses règles.

## Grille (stratégies 4h et 1h du bot)

Quand BTC est haussier :
- ventes autorisées ou non ;
- risque des achats × 1, × 1,5 ou × 2 ;
- durée maximale des achats × 1 ou × 2 ;
- anti-épuisement des achats gardé ou enlevé ;
- règle de première cassure des achats gardée ou enlevée ;
- 5 ou 8 positions au plus (pour tout le portefeuille).

Cela fait 2 × 3 × 2 × 2 × 2 × 2 = 96 réglages par stratégie. Frais OKX compris, risque de base 0,75 %, levier 3.

## Jugement, fixé d'avance

- On ne juge que sur les **deux cycles haussiers de BTC** : janvier 2023 → septembre 2025, et octobre 2020 → mi-novembre 2021, top 30. Classement par la **moyenne géométrique** des deux portefeuilles, parmi les réglages dont la pire baisse ne dépasse pas 35 % sur aucun des deux cycles. Un réglage doit donc bien marcher sur les **deux** cycles, pas sur un seul.
- 2022 (baissier), 2026 et les n° 31-100 sont donnés pour information.
- Avec 96 réglages, le meilleur est en partie chanceux : on regarde surtout ce que les meilleurs ont en commun.

## Résultats

Lancé le 15/12/2026 (41 secondes).

### 4h (65 × 2.9)

Classement des 96 réglages par la moyenne géométrique des deux cycles haussiers (pire baisse ≤ 35 % sur les deux). Chaque case : portefeuille (pire baisse). Les trois dernières colonnes sont pour information.

| Rang | Mode haussier | Cycle haussier 2023-01 → 2025-09 | Cycle haussier 2020-10 → 2021-11 | 2022 (baissier) | 2026 | n° 31-100, 2024-01 → 2025-09 |
|---|---|---|---|---|---|---|
| réf. | bot actuel | +115 % (21 %) | +25 % (13 %) | +18 % (8 %) | +65 % (7 %) | +4 % (17 %) |
| 1 | pas de vente + achats × 1,5 + durée × 2 + sans anti-épuisement + 8 positions | +473 % (35 %) | +241 % (27 %) | -2 % (19 %) | +81 % (18 %) | -36 % (44 %) |
| 2 | pas de vente + achats × 2 + durée × 2 + sans 1re cassure | +250 % (35 %) | +351 % (22 %) | +5 % (19 %) | +62 % (14 %) | +5 % (33 %) |
| 3 | pas de vente + achats × 1,5 + durée × 2 + sans anti-épuisement + sans 1re cassure | +320 % (34 %) | +245 % (21 %) | +4 % (15 %) | +66 % (13 %) | -24 % (33 %) |
| 4 | pas de vente + achats × 2 + durée × 2 | +389 % (33 %) | +178 % (23 %) | +4 % (18 %) | +65 % (11 %) | +10 % (24 %) |
| 5 | pas de vente + achats × 2 + sans anti-épuisement | +496 % (33 %) | +120 % (26 %) | +1 % (21 %) | +108 % (14 %) | -5 % (40 %) |
| 6 | pas de vente + achats × 1,5 + durée × 2 + sans anti-épuisement | +348 % (30 %) | +153 % (20 %) | +0 % (16 %) | +70 % (11 %) | -20 % (31 %) |
| 7 | pas de vente + durée × 2 + sans anti-épuisement + 8 positions | +308 % (27 %) | +156 % (18 %) | +9 % (14 %) | +60 % (13 %) | -30 % (35 %) |
| 8 | pas de vente + achats × 1,5 + durée × 2 + sans 1re cassure | +197 % (29 %) | +240 % (16 %) | +10 % (14 %) | +51 % (11 %) | +5 % (23 %) |
| 9 | pas de vente + achats × 1,5 + sans anti-épuisement + 8 positions | +407 % (29 %) | +96 % (22 %) | +5 % (17 %) | +104 % (16 %) | -10 % (31 %) |
| 10 | pas de vente + achats × 2 + durée × 2 + 8 positions | +297 % (33 %) | +141 % (21 %) | +11 % (16 %) | +59 % (15 %) | +15 % (30 %) |

Rang du bot actuel : 68 sur 96.

### 1h (260 × 2.9)

Classement des 96 réglages par la moyenne géométrique des deux cycles haussiers (pire baisse ≤ 35 % sur les deux). Chaque case : portefeuille (pire baisse). Les trois dernières colonnes sont pour information.

| Rang | Mode haussier | Cycle haussier 2023-01 → 2025-09 | Cycle haussier 2020-10 → 2021-11 | 2022 (baissier) | 2026 | n° 31-100, 2024-01 → 2025-09 |
|---|---|---|---|---|---|---|
| réf. | bot actuel | +55 % (17 %) | +59 % (6 %) | +75 % (6 %) | +62 % (6 %) | -6 % (26 %) |
| 1 | pas de vente + achats × 1,5 + durée × 2 + sans anti-épuisement + 8 positions | +277 % (34 %) | +378 % (26 %) | +35 % (18 %) | +53 % (20 %) | -1 % (36 %) |
| 2 | pas de vente + achats × 2 + sans anti-épuisement + 8 positions | +382 % (33 %) | +202 % (26 %) | +44 % (20 %) | +120 % (22 %) | +3 % (39 %) |
| 3 | pas de vente + achats × 2 + sans anti-épuisement | +399 % (31 %) | +186 % (17 %) | +67 % (13 %) | +86 % (18 %) | -13 % (37 %) |
| 4 | pas de vente + achats × 1,5 + durée × 2 + sans anti-épuisement | +268 % (29 %) | +259 % (15 %) | +56 % (11 %) | +43 % (14 %) | -12 % (29 %) |
| 5 | achats × 2 + sans anti-épuisement + 8 positions | +337 % (35 %) | +196 % (26 %) | +47 % (19 %) | +122 % (22 %) | -11 % (41 %) |
| 6 | pas de vente + durée × 2 + sans anti-épuisement + sans 1re cassure + 8 positions | +146 % (33 %) | +322 % (21 %) | +43 % (13 %) | +33 % (14 %) | +23 % (27 %) |
| 7 | pas de vente + achats × 1,5 + sans anti-épuisement + 8 positions | +300 % (28 %) | +147 % (20 %) | +50 % (16 %) | +89 % (16 %) | +6 % (30 %) |
| 8 | pas de vente + durée × 2 + sans anti-épuisement + 8 positions | +203 % (26 %) | +221 % (18 %) | +46 % (13 %) | +41 % (13 %) | +4 % (25 %) |
| 9 | pas de vente + achats × 1,5 + sans anti-épuisement | +292 % (26 %) | +135 % (13 %) | +69 % (10 %) | +65 % (13 %) | -6 % (29 %) |
| 10 | durée × 2 + sans anti-épuisement + sans 1re cassure + 8 positions | +118 % (35 %) | +314 % (21 %) | +47 % (11 %) | +35 % (15 %) | +5 % (34 %) |

Rang du bot actuel : 74 sur 96.

## Ce qu'on retient

- **Le bot actuel est mal réglé pour un cycle haussier** : il est classé 68e sur 96 en 4h et 74e sur 96 en 1h, jugé sur les deux cycles.
- **Le même réglage arrive premier en 4h et en 1h** : quand BTC est haussier, **pas de vente, achats à risque × 1,5, durée maximale × 2, sans l'anti-épuisement, 8 positions**. 4h : +473 % au lieu de +115 % (2023-2025) et +241 % au lieu de +25 % (2020-2021). 1h : +277 % au lieu de +55 % et +378 % au lieu de +59 %. Pire baisse : 27 à 35 % au lieu de 6 à 21 %.
- **Ce que les meilleurs ont en commun** : pas de vente (dans les 10 premiers des deux stratégies, sauf 2 en 1h), sans l'anti-épuisement (les grosses bougies de cassure sont des départs, pas des fins, en marché haussier), un risque plus élevé sur les achats, et souvent la durée × 2.
- **Le prix à payer** : des baisses de 27 à 35 % pendant les cycles, et hors cycle, ces réglages font moins bien. 4h : 2022 −2 % au lieu de +18 %, n° 31-100 −36 % au lieu de +4 %. 1h : 2022 +35 % au lieu de +75 %. Ils ne s'appliquent pourtant que quand BTC est haussier : la perte vient des faux départs haussiers pendant les marchés baissiers.
- **Un réglage plus équilibré en 4h** (4e au classement) : pas de vente + achats × 2 + durée × 2, avec +389 % et +178 % sur les deux cycles, +4 % en 2022, +65 % en 2026, +10 % sur les n° 31-100, pire baisse 33 % au plus.
- Avec 96 réglages, le premier est en partie chanceux ; le fait qu'il soit le même en 4h et en 1h, et que les dix premiers se ressemblent, rend la direction crédible.

## Complément : le 15 min

Protocole ajouté le 15/12/2026, **avant** le lancement de `TFS=15m node study/mode_haussier.js`.

- Même grille et même jugement, sur la stratégie 15 min du bot (130 × 2,9, stop 2 ATR, 81 bougies au plus, volume ≥ 2 ×, sans règle de première cassure).
- Comme le 15 min n'a pas de règle de première cassure, ce réglage de la grille est remplacé par « volume minimum gardé ou enlevé » pour les achats en haussier.
- 2026 : bougies 15 min du top 30 téléchargées à part (depuis juin 2025).
- Rappel : le 15 min perd partout avec les réglages actuels, à cause des frais (docs/M15_GRILLE.md).

### Résultats 15 min (130 × 2.9)

Classement des 96 réglages par la moyenne géométrique des deux cycles haussiers (pire baisse ≤ 35 % sur les deux). Chaque case : portefeuille (pire baisse). Les trois dernières colonnes sont pour information.

| Rang | Mode haussier | Cycle haussier 2023-01 → 2025-09 | Cycle haussier 2020-10 → 2021-11 | 2022 (baissier) | 2026 | n° 31-100, 2024-01 → 2025-09 |
|---|---|---|---|---|---|---|
| réf. | bot actuel | -60 % (67 %) | +72 % (21 %) | -18 % (36 %) | -37 % (51 %) | -75 % (76 %) |
| 1 | pas de vente + achats × 2 + sans anti-épuisement + sans volume minimum | -50 % (64 %) | +273 % (35 %) | -42 % (54 %) | -47 % (54 %) | -73 % (73 %) |
| 2 | pas de vente + achats × 2 + sans anti-épuisement + sans volume minimum + 8 positions | -48 % (64 %) | +212 % (41 %) | -48 % (56 %) | -51 % (58 %) | -80 % (81 %) |
| 3 | achats × 2 + sans anti-épuisement + sans volume minimum | -58 % (69 %) | +286 % (31 %) | -48 % (56 %) | -41 % (49 %) | -79 % (79 %) |
| 4 | pas de vente + achats × 2 | -45 % (57 %) | +186 % (22 %) | -4 % (36 %) | -47 % (55 %) | -72 % (73 %) |
| 5 | pas de vente + achats × 2 + sans volume minimum | -43 % (59 %) | +169 % (26 %) | -17 % (38 %) | -51 % (57 %) | -77 % (79 %) |
| 6 | pas de vente + achats × 2 + sans volume minimum + 8 positions | -41 % (57 %) | +160 % (26 %) | -24 % (40 %) | -53 % (60 %) | -78 % (79 %) |
| 7 | pas de vente + achats × 1,5 + sans anti-épuisement + sans volume minimum | -52 % (64 %) | +201 % (28 %) | -35 % (49 %) | -42 % (50 %) | -70 % (71 %) |
| 8 | pas de vente + achats × 2 + durée × 2 + sans anti-épuisement + sans volume minimum | -53 % (70 %) | +200 % (41 %) | -45 % (53 %) | -51 % (58 %) | -82 % (82 %) |
| 9 | pas de vente + achats × 1,5 | -43 % (54 %) | +129 % (18 %) | -3 % (34 %) | -42 % (51 %) | -71 % (72 %) |
| 10 | achats × 2 + sans anti-épuisement + sans volume minimum + 8 positions | -56 % (68 %) | +184 % (34 %) | -54 % (61 %) | -47 % (55 %) | -83 % (83 %) |

Rang du bot actuel : 70 sur 96.

### Verdict 15 min

**Aucun mode haussier ne sauve le 15 min.** Aucun des 96 réglages ne garde sa pire baisse sous 35 % sur le cycle 2023-2025 : le classement se fait donc sans ce garde-fou.

- Sur le cycle **2020-2021**, le mode haussier multiplie les gains (jusqu'à +273 % au lieu de +72 %) : les mouvements étaient assez grands pour payer les frais.
- Sur le cycle **2023-2025**, tout perd quand même : de −41 % à −60 %, avec des pires baisses de 54 à 70 % (le bot actuel : −60 %). Les mouvements en 15 min y sont trop petits pour les frais, même en ne prenant que des achats en marché haussier.
- Hors cycle, c'est souvent pire que le bot actuel.
- Les meilleurs réglages ressemblent à ceux de la 4h et de la 1h (pas de vente, risque × 2, sans l'anti-épuisement), mais ici ça ne suffit pas : le problème du 15 min reste les frais (docs/M15_GRILLE.md, docs/INVERSION.md).

### 15 min sans frais (information)

Classement des 96 réglages par la moyenne géométrique des deux cycles haussiers (pire baisse ≤ 35 % sur les deux). Chaque case : portefeuille (pire baisse). Les trois dernières colonnes sont pour information.

| Rang | Mode haussier | Cycle haussier 2023-01 → 2025-09 | Cycle haussier 2020-10 → 2021-11 | 2022 (baissier) | 2026 | n° 31-100, 2024-01 → 2025-09 |
|---|---|---|---|---|---|---|
| réf. | bot actuel | +39 % (28 %) | +208 % (17 %) | +36 % (20 %) | +25 % (26 %) | -21 % (45 %) |
| 1 | pas de vente + achats × 2 + sans anti-épuisement + sans volume minimum | +63 % (35 %) | +929 % (32 %) | -3 % (44 %) | +23 % (25 %) | -34 % (55 %) |
| 2 | achats × 2 + sans anti-épuisement + sans volume minimum | +25 % (33 %) | +1088 % (28 %) | -13 % (46 %) | +43 % (23 %) | -47 % (59 %) |
| 3 | pas de vente + achats × 2 + sans volume minimum + 8 positions | +100 % (31 %) | +519 % (19 %) | +34 % (24 %) | -0 % (28 %) | -31 % (57 %) |
| 4 | achats × 2 + sans anti-épuisement + sans volume minimum + 8 positions | +24 % (35 %) | +892 % (31 %) | -19 % (44 %) | +31 % (27 %) | -65 % (69 %) |
| 5 | pas de vente + achats × 2 + sans volume minimum | +85 % (31 %) | +510 % (19 %) | +39 % (22 %) | +4 % (27 %) | -25 % (58 %) |
| 6 | pas de vente + achats × 1,5 + sans anti-épuisement + sans volume minimum | +62 % (34 %) | +590 % (25 %) | +8 % (37 %) | +31 % (22 %) | -21 % (49 %) |
| 7 | pas de vente + achats × 2 | +97 % (28 %) | +462 % (20 %) | +58 % (21 %) | +6 % (28 %) | -22 % (46 %) |
| 8 | pas de vente + achats × 1,5 + sans anti-épuisement + sans volume minimum + 8 positions | +53 % (30 %) | +583 % (32 %) | +1 % (39 %) | +17 % (29 %) | -53 % (60 %) |
| 9 | achats × 1,5 + sans anti-épuisement + sans volume minimum | +21 % (31 %) | +668 % (23 %) | -5 % (41 %) | +49 % (22 %) | -40 % (55 %) |
| 10 | pas de vente + achats × 2 + sans anti-épuisement + 8 positions | +41 % (30 %) | +555 % (35 %) | -7 % (42 %) | +40 % (29 %) | -53 % (58 %) |

Rang du bot actuel : 48 sur 96.

**Lecture.** Sans frais ni glissement (`SANS_FRAIS=1`, pour information seulement : impossible en réalité), la stratégie 15 min actuelle gagne : +39 % sur 2023-2025 (au lieu de −60 %), +208 % sur 2020-2021 (au lieu de +72 %), +25 % en 2026 (au lieu de −37 %). Les frais coûtent donc environ 100 points sur chaque cycle. Le mode haussier double ou triple encore les gains de 2020-2021 (jusqu'à +1 088 %) et monte jusqu'à +100 % sur 2023-2025 (pas de vente + achats × 2 + sans volume minimum + 8 positions). Même sans frais, les n° 31-100 restent perdants (−21 % pour le bot) et les pires baisses vont de 20 à 45 % : le 15 min est faible avant frais, et les frais le rendent perdant.
