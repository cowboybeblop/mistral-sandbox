# Étude des 1000 + 1000 mouvements — phase 1 : observation (2020-2023)

Protocole figé avant le premier lancement : `MOUVEMENTS_PROTOCOLE.md`. Script : `study/mouvements_1000.js`. Bougies 4h Binance spot, top 30 de chaque année, **2020-2023 seulement** (2024-2026 et les n° 31-100 restent cachés pour la validation).

## En bref

- **Ce qui précède un gros mouvement ressemble beaucoup à ce qui précède un faux départ.** Parmi les nouveaux plus bas de 20 bougies, 9,2 % sont le départ d'une hausse ≥ 8 ATR (6,9 % pour les baisses). Les meilleures combinaisons d'indicateurs visuels (poche dorée de Fibonacci + EMA 200 du bon côté, divergence RSI + balayage) ne montent ce taux qu'à 11-12 %. Les FVG, order blocks, niveaux de Fibonacci, pivots, profil de volume et chandeliers ont des « lifts » entre 0,8 et 1,5 : de l'information, mais très peu.
- **Le meilleur indice isolé est la mèche de rejet** (AUC 0,64), puis la position dans les bandes. Le contexte compte un peu : BTC au-dessus de son EMA 200 (lift 1,35), correction plutôt que chute (un recul de plus de 20 % sur 7 jours fait *baisser* la chance de départ).
- **Les mouvements démarrent lentement** : il faut en médiane 3-4 bougies pour faire 2 ATR (21 % du mouvement), et la cassure de structure arrive quand un tiers est déjà fait. Une bonne partie de l'amplitude vient d'une accélération tardive (voir les galeries).
- **Fins de mouvement** : extension médiane ≈ 2 × la jambe précédente, RSI ≈ 72, volume ≈ 2×, prix sur la bande. Mais c'est mesuré au sommet, donc en partie automatique (recul) : ce n'est pas encore un signal de sortie.
- **Bougies fortes (corps ≥ 3 ATR)** : en moyenne elles continuent (+1 ATR sur 30 bougies, t 5), surtout dans le sens de l'EMA 200 (+1,4) et quand elles ferment au plus fort (+1,7). Elles se retournent contre l'EMA 200 (−0,9), avec une mèche de reprise ≥ 30 % (−0,1) ou au-delà de 6 ATR (−0,4). 2022 est négatif (−0,6).
- **Test à l'aveugle : la lecture visuelle ne prédit rien.** Sur 40 graphiques coupés à la bougie candidate (20 vrais départs, 20 faux), un agent qui ne connaissait pas la suite a eu **17 bonnes réponses sur 40** (le hasard en donne 20), et 8 sur 21 quand il était sûr de lui. Ses indices (tendance de fond, balayage, confluence FVG/OB/Fibonacci) sont exactement ceux qu'un trader utiliserait.

Suite : `MOUVEMENTS_STRATEGIES.md` (règles tirées de ces observations, testées en backtest).

## 1. Les mouvements

ZigZag 4 ATR ; un mouvement = jambe d’au moins 8 ATR. Il y en a 1259 haussiers et 1045 baissiers sur 2020-2023 ; on en tire 1000 de chaque au hasard.

| | Haussiers | Baissiers |
|---|---|---|
| Amplitude médiane (ATR) | 11.9 | 11.0 |
| Amplitude médiane (%) | 40.8 % | 30.7 % |
| Amplitude 25 % / 75 % (ATR) | 9.5 / 17.3 | 9.2 / 13.7 |
| Durée médiane (bougies 4h) | 45 (7.5 j) | 44 (7.3 j) |
| Départ confirmé par le ZigZag après (bougies) | 12 | 11 |
| Part de l’amplitude déjà faite à la confirmation | 31 % | 35 % |

## 2. La bougie de départ, comparée aux faux départs et au hasard

*Faux départs* : bougies qui font un nouveau plus bas (pour une hausse) ou plus haut (pour une baisse) de 20 bougies, comme un vrai départ, mais sans mouvement ≥ 8 ATR qui part de là (± 2 bougies). *Hasard* : bougies quelconques, même crypto et même année. **Lift** = fréquence chez les départs / fréquence chez les faux départs (1 = aucune information ; > 1,5 commence à être intéressant). **AUC** : probabilité qu’un départ ait une valeur plus haute qu’un faux départ (0,5 = aucune information).

Attention au recul : le départ est, par construction, le point le plus bas de la jambe. Tout ce qui décrit « le prix est au plus bas » y est automatique ; seul l’écart avec les faux départs (qui sont aussi des plus bas) compte.

### Caractéristiques oui / non

| Caractéristique | Départs ↑ | Faux départs ↑ | Hasard ↑ | Lift ↑ | Départs ↓ | Faux ↓ | Hasard ↓ | Lift ↓ |
|---|---|---|---|---|---|---|---|---|
| Nouvel extrême de 20 bougies | 87 % | 100 % | 8 % | **0.87** | 93 % | 100 % | 10 % | **0.93** |
| Balayage du plus bas de 20 puis clôture au-dessus | 58 % | 53 % | 3 % | **1.09** | 62 % | 51 % | 5 % | **1.21** |
| Clôture hors de Bollinger 20 × 2 | 35 % | 47 % | 6 % | **0.74** | 37 % | 51 % | 7 % | **0.72** |
| Supertrend déjà dans le sens | 21 % | 17 % | 50 % | **1.25** | 17 % | 17 % | 51 % | **1.02** |
| Touche un FVG actif dans le sens | 46 % | 39 % | 23 % | **1.19** | 42 % | 36 % | 26 % | **1.18** |
| Touche un order block actif dans le sens | 20 % | 15 % | 6 % | **1.34** | 13 % | 10 % | 3 % | **1.21** |
| La bougie ferme un FVG dans le sens | 0 % | 0 % | 4 % | **—** | 0 % | 0 % | 4 % | **—** |
| Divergence RSI | 14 % | 10 % | 2 % | **1.33** | 19 % | 13 % | 3 % | **1.52** |
| Touche le pivot journalier S1 (R1) | 78 % | 81 % | 20 % | **0.97** | 78 % | 81 % | 21 % | **0.96** |
| BTC du bon côté de son EMA 200 | 46 % | 34 % | 50 % | **1.36** | 37 % | 28 % | 45 % | **1.33** |
| Week-end | 15 % | 20 % | 30 % | **0.76** | 29 % | 26 % | 30 % | **1.10** |

### Mesures continues (médianes et AUC départs contre faux départs)

| Mesure | Départs ↑ | Faux ↑ | Hasard ↑ | AUC ↑ | Départs ↓ | Faux ↓ | Hasard ↓ | AUC ↓ |
|---|---|---|---|---|---|---|---|---|
| Mèche de rejet (part de la bougie) | 0.48 | 0.34 | 0.26 | **0.64** | 0.44 | 0.32 | 0.24 | **0.64** |
| Corps dans le sens (ATR) | -0.27 | -0.54 | 0.01 | **0.60** | -0.26 | -0.52 | -0.05 | **0.59** |
| Recul des 20 dernières bougies (ATR) | 3.88 | 4.08 | 2.06 | **0.45** | 3.92 | 4.15 | 2.03 | **0.45** |
| Recul sur 7 jours (%) | 5.01 | 6.40 | -0.30 | **0.45** | 6.13 | 7.92 | -0.29 | **0.46** |
| RSI orienté (bas = survente) | 36.87 | 34.95 | 50.10 | **0.57** | 35.83 | 34.29 | 50.96 | **0.56** |
| Position dans Bollinger (0 = bande basse) | 0.06 | 0.01 | 0.51 | **0.61** | 0.05 | -0.01 | 0.52 | **0.60** |
| Largeur des bandes (centile 250) | 0.55 | 0.53 | 0.46 | **0.51** | 0.52 | 0.56 | 0.47 | **0.48** |
| Distance à l’EMA 200 (ATR, orientée) | -2.35 | -3.32 | -0.94 | **0.54** | -1.76 | -2.53 | 0.63 | **0.55** |
| Pente de l’EMA 200 sur 30 bougies (%) | -0.28 | -0.92 | -0.70 | **0.53** | 0.28 | -0.34 | 0.38 | **0.54** |
| ADX | 24.76 | 24.75 | 24.77 | **0.51** | 25.07 | 24.96 | 24.13 | **0.51** |
| Volume / moyenne 20 | 1.51 | 1.40 | 0.83 | **0.54** | 1.78 | 1.58 | 0.80 | **0.56** |
| Part agresseur dans le sens | 0.48 | 0.47 | 0.49 | **0.53** | 0.49 | 0.49 | 0.51 | **0.55** |
| Distance au FVG opposé le plus proche (ATR) | 1.67 | 1.94 | 1.37 | **0.44** | 1.72 | 2.00 | 1.44 | **0.44** |
| Retracement de la jambe précédente | 0.83 | 0.88 | 0.60 | **0.47** | 0.87 | 0.95 | 0.51 | **0.47** |
| Distance au POC 100 bougies (ATR) | 2.09 | 2.57 | 0.20 | **0.44** | 1.88 | 2.32 | -0.26 | **0.44** |
| BTC sur 7 jours dans le sens (%) | -1.81 | -2.35 | 0.57 | **0.54** | -3.33 | -3.72 | -0.72 | **0.53** |
| Heure UTC | 8.00 | 12.00 | 12.00 | **0.46** | 8.00 | 12.00 | 8.00 | **0.49** |

### Catégories (répartition et lift contre les faux départs)

**Nuage Ichimoku**

| Valeur | Départs ↑ | Faux ↑ | Lift ↑ | Départs ↓ | Faux ↓ | Lift ↓ |
|---|---|---|---|---|---|---|
| au-delà, côté du mouvement | 15 % | 11 % | **1.36** | 13 % | 12 % | **1.07** |
| de l’autre côté | 73 % | 78 % | **0.94** | 69 % | 74 % | **0.93** |
| dedans | 12 % | 11 % | **1.04** | 18 % | 13 % | **1.34** |

**Zone de Fibonacci**

| Valeur | Départs ↑ | Faux ↑ | Lift ↑ | Départs ↓ | Faux ↓ | Lift ↓ |
|---|---|---|---|---|---|---|
| 0,382-0,618 | 20 % | 16 % | **1.21** | 21 % | 18 % | **1.20** |
| 0,618-0,786 (poche dorée) | 22 % | 18 % | **1.21** | 13 % | 12 % | **1.12** |
| 0,786-1 | 23 % | 19 % | **1.19** | 14 % | 13 % | **1.04** |
| < 0,382 | 3 % | 6 % | **0.47** | 9 % | 11 % | **0.87** |
| > 1 (sous le départ) | 33 % | 41 % | **0.80** | 42 % | 46 % | **0.91** |

**Profil de volume (100 bougies)**

| Valeur | Départs ↑ | Faux ↑ | Lift ↑ | Départs ↓ | Faux ↓ | Lift ↓ |
|---|---|---|---|---|---|---|
| au-dessus de la zone de valeur | 3 % | 2 % | **1.79** | 5 % | 3 % | **1.36** |
| dans la zone de valeur | 48 % | 42 % | **1.16** | 53 % | 47 % | **1.13** |
| sous la zone de valeur | 49 % | 57 % | **0.86** | 43 % | 50 % | **0.86** |

**Chandelier**

| Valeur | Départs ↑ | Faux ↑ | Lift ↑ | Départs ↓ | Faux ↓ | Lift ↓ |
|---|---|---|---|---|---|---|
| aucune | 61 % | 71 % | **0.86** | 66 % | 71 % | **0.93** |
| figure baissière | 0 % | 0 % | **—** | 21 % | 14 % | **1.51** |
| figure contraire | 14 % | 15 % | **0.92** | 13 % | 15 % | **0.87** |
| figure haussière | 25 % | 14 % | **1.79** | 0 % | 0 % | **—** |

### Combien de nouveaux extrêmes de 20 bougies deviennent un départ ?

Parmi les 20864 nouveaux plus bas de 20 bougies, **9.2 %** sont (à ± 2 bougies) le départ d’une hausse ≥ 8 ATR ; parmi les 25473 nouveaux plus hauts, **6.9 %** le départ d’une baisse ≥ 8 ATR. Un signal de retournement doit faire nettement mieux que ces taux de base.

| Situation à la clôture | Candidats ↑ | Taux de départ ↑ | Candidats ↓ | Taux de départ ↓ |
|---|---|---|---|---|
| Tous les candidats | 20864 | 9.2 % | 25473 | 6.9 % |
| Balayage + reprise (clôture au-dessus du plus bas de 20) | 10922 | 9.6 % | 13222 | 7.0 % |
| Balayage + reprise + mèche de rejet ≥ 50 % | 5164 | 10.1 % | 5516 | 7.8 % |
| Touche un FVG actif dans le sens | 8229 | 9.7 % | 9109 | 7.9 % |
| Touche un order block actif | 3121 | 9.1 % | 2621 | 7.0 % |
| Poche dorée de Fibonacci (0,618-0,786) | 3661 | 10.6 % | 3151 | 7.0 % |
| Divergence RSI | 2092 | 10.4 % | 3273 | 8.0 % |
| Divergence RSI + balayage + reprise | 1642 | 11.3 % | 2526 | 9.0 % |
| Hors bande + volume ≥ 2× | 4110 | 9.8 % | 6161 | 7.5 % |
| Recul 7 jours ≥ 20 % | 2727 | 6.9 % | 5336 | 6.1 % |
| Recul 7 jours ≥ 20 % + balayage + reprise | 1015 | 6.5 % | 2302 | 6.4 % |
| Du bon côté de l’EMA 200 (correction dans une tendance) | 4511 | 9.7 % | 7454 | 8.0 % |
| Du bon côté de l’EMA 200 + balayage + reprise | 2829 | 9.8 % | 4431 | 7.6 % |
| Poche dorée + du bon côté de l’EMA 200 | 932 | 11.8 % | 1099 | 8.1 % |
| Poche dorée + balayage + reprise | 2052 | 10.7 % | 1686 | 7.5 % |
| FVG ou OB touché + balayage + reprise | 4745 | 10.2 % | 5022 | 7.6 % |
| Figure de chandelier dans le sens | 2996 | 10.7 % | 3382 | 7.5 % |
| Compression (largeur des bandes < 20e centile) | 4035 | 8.4 % | 4183 | 7.6 % |
| Sous la zone de valeur du profil de volume | 11719 | 9.3 % | 12984 | 6.5 % |

## 3. Comment les mouvements démarrent et finissent

**Démarrage** : première clôture à au moins 2 ATR du point de départ.

| | Haussiers | Baissiers |
|---|---|---|
| Bougies après le départ (médiane) | 4 | 3 |
| Part du mouvement déjà faite | 21 % | 23 % |
| Reste à faire (médiane, ATR) | 9.4 | 8.4 |
| Une bougie de corps ≥ 2 ATR dans le sens pendant le démarrage | 10 % | 14 % |
| Un FVG dans le sens créé pendant le démarrage | 20 % | 11 % |
| Un volume ≥ 2× la moyenne pendant le démarrage | 57 % | 60 % |
| Cassure de structure (clôture au-delà du dernier sommet fractal) pendant le mouvement | 99 % | 98 % |
| … bougies après le départ (médiane) | 12 | 11 |
| … part du mouvement déjà faite à la cassure | 33 % | 38 % |
| … reste à faire après la cassure (médiane, ATR) | 7.7 | 6.8 |

**Fin des mouvements** : au point d’arrivée (le plus haut d’une hausse, le plus bas d’une baisse), comparé à une bougie tirée au hasard au milieu du même mouvement.

| Mesure (médiane) | Fin ↑ | Milieu ↑ | AUC ↑ | Fin ↓ | Milieu ↓ | AUC ↓ |
|---|---|---|---|---|---|---|
| Taille / jambe précédente (extension de Fibonacci) | 2.03 | 0.74 | 0.83 | 1.91 | 0.76 | 0.87 |
| RSI orienté | 72.05 | 58.40 | 0.84 | 73.04 | 57.96 | 0.86 |
| Position dans Bollinger (1 = bande du sens) | 0.99 | 0.76 | 0.78 | 1.02 | 0.74 | 0.83 |
| Volume / moyenne 20 | 2.10 | 0.97 | 0.81 | 2.50 | 0.89 | 0.88 |
| Distance à l’EMA 200 (ATR) | 4.50 | 1.51 | 0.75 | 5.66 | 2.35 | 0.74 |
| Mèche côté sens (part de la bougie) | 0.45 | 0.25 | 0.73 | 0.49 | 0.28 | 0.76 |

Répartition de l’extension finale (< 1 · 1-1,272 · 1,272-1,618 · 1,618-2,618 · > 2,618) : hausses 12 % · 8 % · 13 % · 33 % · 34 % ; baisses 9 % · 11 % · 18 % · 40 % · 21 %.

## 4. Bougies à fort pourcentage (corps ≥ 3 ATR)

1062 bougies de corps ≥ 3 ATR en 2020-2023 (top 30), soit 8.8 par crypto et par an ; corps médian 9.0 %. Mesures en ATR (ATR de la bougie précédente), **dans le sens de la bougie** (positif = continuation, négatif = retour). Témoin : bougies ordinaires (corps < 3 ATR), même mesure dans le sens de leur corps.

| Groupe | Nombre | +1 bougie | +6 | +30 | +30 positif | t (+30) | Meilleur gain sur 30 (méd.) | Pire recul sur 30 (méd.) |
|---|---|---|---|---|---|---|---|---|
| Toutes | 1062 | -0.05 | -0.06 | 0.98 | 50 % | 5.0 | 3.3 | 2.9 |
| Haussières | 586 | 0.01 | 0.06 | 0.84 | 46 % | 3.0 | 4.2 | 3.6 |
| Baissières | 476 | -0.13 | -0.20 | 1.15 | 54 % | 4.3 | 2.6 | 2.3 |
| Corps 3-4 ATR | 712 | -0.02 | 0.08 | 1.02 | 51 % | 4.7 | 3.1 | 2.8 |
| Corps 4-6 ATR | 272 | -0.19 | -0.15 | 1.29 | 48 % | 3.2 | 3.5 | 3.1 |
| Corps ≥ 6 ATR | 78 | 0.09 | -0.96 | -0.42 | 37 % | -0.4 | 4.4 | 5.9 |
| Casse le plus haut (bas) de 20 | 956 | -0.04 | 0.03 | 1.11 | 50 % | 5.2 | 3.6 | 3.0 |
| Ne casse pas | 106 | -0.20 | -0.82 | -0.21 | 48 % | -0.5 | 1.8 | 2.6 |
| Laisse un FVG | 367 | -0.08 | 0.04 | 0.59 | 46 % | 1.9 | 3.3 | 2.9 |
| Pas de FVG | 695 | -0.04 | -0.11 | 1.19 | 51 % | 4.7 | 3.2 | 2.9 |
| Mèche de reprise ≥ 30 % | 300 | -0.13 | -0.51 | -0.09 | 40 % | -0.3 | 2.6 | 3.0 |
| Clôture au plus fort (mèche < 10 %) | 323 | 0.08 | 0.19 | 1.74 | 54 % | 4.2 | 4.2 | 3.1 |
| Volume ≥ 4× | 682 | -0.06 | -0.11 | 0.75 | 47 % | 2.9 | 3.3 | 3.1 |
| Volume < 2× | 37 | 0.13 | 0.74 | 2.54 | 68 % | 2.6 | 3.1 | 2.0 |
| Du bon côté de l’EMA 200 | 879 | -0.05 | 0.05 | 1.38 | 51 % | 6.2 | 3.6 | 2.9 |
| Contre l’EMA 200 | 183 | -0.05 | -0.55 | -0.93 | 40 % | -2.4 | 2.3 | 3.4 |
| Après +20 % sur 7 jours dans le sens | 138 | -0.15 | 0.46 | 1.59 | 53 % | 3.6 | 4.9 | 3.1 |
| Après un recul sur 7 jours (contre le sens) | 331 | -0.04 | -0.27 | 0.06 | 45 % | 0.2 | 2.6 | 2.8 |
| BTC dans le même sens | 902 | -0.01 | 0.05 | 1.11 | 51 % | 5.2 | 3.2 | 2.7 |
| BTC en sens inverse | 160 | -0.30 | -0.65 | 0.25 | 43 % | 0.5 | 4.1 | 4.3 |
| Hausse, casse le plus haut de 20, du bon côté de l’EMA 200 | 467 | 0.01 | 0.19 | 1.24 | 47 % | 3.8 | 4.4 | 3.5 |
| Baisse, casse le plus bas de 20, sous l’EMA 200 | 371 | -0.09 | -0.02 | 1.61 | 56 % | 5.1 | 2.9 | 2.2 |
| *Témoin : bougies ordinaires* | 2647 | 0.01 | -0.09 | -0.20 | 46 % | -2.3 | 2.0 | 2.3 |

Par année (toutes les bougies fortes, +30 bougies, ATR) : 2020 : 0.92 (260) · 2021 : 1.04 (202) · 2022 : -0.57 (215) · 2023 : 1.85 (385).

## 5. Galeries

Pages générées (hors dépôt ; 5 échantillons en JPEG dans `galerie_mouvements/`) : hausses_1.html, hausses_2.html, hausses_3.html, baisses_1.html, baisses_2.html, baisses_3.html, faux_departs_1.html, faux_departs_2.html, bougies_fortes_1.html, bougies_fortes_2.html, aveugle_1.html, aveugle_2.html, aveugle_3.html, aveugle_4.html, aveugle_5.html.

Ce que les galeries montrent (24 hausses, 24 baisses, 16 bougies fortes, 16 faux départs ; échantillons dans `galerie_mouvements/`) :

- **Hausses** : beaucoup partent d'une mèche de capitulation (LTC 2022-10, OP 2023-06, TRX 2021-04) ou d'un repli sur la poche 0,5-0,786 / un FVG de la jambe précédente près de l'EMA 200. Très souvent le prix range encore longtemps après le départ, puis une ou deux grosses bougies font l'essentiel du mouvement (SHIB 2022-03, FIL 2023-01, XRP 2023-03, ZIL 2021-01).
- **Baisses** : souvent un sommet plus bas sous une EMA 200 descendante, avec un pic à grande mèche haute et du volume dans une zone FVG baissière (AAVE 2021-09, LTC 2022-09, NEAR 2023-02), ou un retour sur l'EMA 50 avant une nouvelle jambe.
- **Faux départs** : visuellement identiques. On y voit les mêmes balayages, les mêmes replis sur l'EMA 50 et sur la zone de Fibonacci. Souvent, le mouvement attendu arrive quand même, mais 10 à 40 bougies plus tard (XLM 2020-03) : le bon côté, mais pas le bon moment.
- **Bougies fortes** : celles qui continuent sont dans la tendance et ferment au plus fort (BNB 2020-03, SAND 2022-01, LTC 2020-01). Celles qui se retournent sont contre l'EMA 200 (SAND 2023-08) ou sont des pics après une montée verticale (LINK 2021-11, FIL 2021-02).

### Test à l'aveugle

40 graphiques coupés à la bougie candidate. Tous ont un balayage de l'extrême de 20 bougies et une clôture revenue au-delà, pour que la réponse ne soit pas triviale. 20 sont de vrais départs d'un mouvement ≥ 8 ATR, 20 n'en sont pas. Un agent les a lus sans connaître la suite (réponses dans `galerie_mouvements/aveugle_reponses.json`).

| | Résultat |
|---|---|
| Bonnes réponses | **17 / 40** (hasard : 20 ; probabilité d'en avoir au moins 17 par hasard : 87 %) |
| « OUI » justes | 8 / 19 |
| Réponses avec confiance ≥ 3 / 5 justes | 8 / 21 |
| Indices qu'il dit avoir utilisés | tendance de fond et EMA 200, balayage de liquidité avec volume, confluence FVG/OB + Fibonacci |

Conclusion : les indices visuels usuels ne distinguent pas un vrai départ d'un faux sur ce type de situation. Cela confirme les tableaux (lifts proches de 1) et l'autocritique Bollinger (AUC 0,45-0,58).
