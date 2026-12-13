# Étude des mouvements en 15 minutes — phase 1 : observation (2020-2023)

Protocole figé avant le premier lancement : `M15_PROTOCOLE.md`. Script : `study/m15_observation.js`. Bougies 15 min (agrégées des archives 5 min Binance spot), top 30 de chaque année, **2020-2023 seulement**, 71 cryptos. Vagues : réglages du terminal (ZigZag 3 ATR, tolérance 10 %).

**Coût d’un aller-retour au marché** (frais OKX 0,1 % par côté + glissement) : médiane **0.37 ATR 15 min**. Tout avantage plus petit est mangé par les frais.

## En bref

- **En 15 minutes, presque rien ne distingue un vrai départ d'un faux.** Parmi les nouveaux plus bas de 20 bougies, 8,9 % lancent une hausse ≥ 8 ATR (8,4 % pour les baisses). Les FVG, order blocks, Fibonacci, pivots, VWAP, profil de volume, Ichimoku, séances et contexte 1h / 4h ont des lifts de 0,8 à 1,2. Les deux indices les moins mauvais sont les mêmes qu'en 4h : la mèche de rejet (AUC 0,64) et une figure de chandelier dans le sens (lift 1,6-1,8).
- **Les frais pèsent lourd** : un aller-retour coûte 0,37 ATR 15 min en médiane. Les bougies fortes « continuent » en moyenne de +0,07 ATR, ce qui donne **−0,31 ATR après frais**. Un seul sous-groupe reste positif après frais : la bougie forte **dans la tendance 15 min ET 4h**, qui casse le plus haut de 20 et clôture au plus fort (+0,56 ATR, net +0,19, t 5,0, 3 344 cas). Le contexte 4h est le filtre le plus net de toute l'étude (+0,34 contre −0,22).
- **Vagues** : aucun motif confirmé ne bat son placebo de façon nette une fois les frais comptés. Le WXY semblait excellent (+0,94 ATR, t 8,8), mais c'était un **regard vers l'avenir du détecteur du terminal**. Une fois corrigé, il fait +0,11 ATR.
- **Focus ABCD** : avec les réglages du terminal, presque toute suite de 4 pivots est un « ABCD » (29 000 en 4 ans). Confirmé, il ne fait pas mieux que son placebo en 15 min (+0,05 ATR d'écart) ni en 4h (−0,09) ; en 1h, l'écart est de +0,26 (t 1,9). **Joué « à l'avance », avec un ordre limite sur D, il perd nettement** (−0,27 R en 15 min, −0,19 en 1h, −0,25 en 4h), **exactement comme un placebo où D est placé à une distance tirée au hasard.** Le rapport AB = CD n'a rien de spécial : placer D plus loin (1,25-1,6 × AB) perd un peu moins.
- **Triangles** : leur sortie ne fait pas mieux que le placebo en 15 min (+0,05), et le signe change d'une unité à l'autre (1h −0,55, 4h +0,68 sur 312 cas). C'est du bruit.

Chaque « moment » suit la boucle du protocole : hypothèse → mesure → témoin → critique → contre-épreuve → verdict. Les mesures sont dans les tableaux ; la critique et le verdict sont en fin de section.

## Moment 1 — les mouvements

ZigZag 4 ATR ; un mouvement = jambe ≥ 8 ATR (ATR 15 min). 19151 haussiers et 20006 baissiers en 2020-2023 ; tirage de 1000 de chaque.

| | Haussiers | Baissiers |
|---|---|---|
| Amplitude médiane (ATR / %) | 11.0 / 8.3 % | 10.8 / 7.1 % |
| Durée médiane (bougies 15 min) | 45 (11.3 h) | 39 (9.8 h) |
| Amplitude en multiples du coût aller-retour | 30 | 30 |

Parmi les 355774 nouveaux plus bas de 20 bougies, **8.9 %** sont (± 2 bougies) le départ d’une hausse ≥ 8 ATR ; parmi les 407092 nouveaux plus hauts, **8.4 %** le départ d’une baisse.

### Caractéristiques oui / non (lift = départs / faux départs)

| Caractéristique | Départs ↑ | Faux ↑ | Hasard ↑ | Lift ↑ | Départs ↓ | Faux ↓ | Hasard ↓ | Lift ↓ |
|---|---|---|---|---|---|---|---|---|
| Nouvel extrême de 20 bougies | 90 % | 100 % | 9 % | **0.90** | 90 % | 100 % | 9 % | **0.90** |
| Balayage du plus bas de 20 puis clôture au-dessus | 50 % | 48 % | 4 % | **1.04** | 53 % | 47 % | 4 % | **1.12** |
| Clôture hors de Bollinger 20 × 2 | 41 % | 49 % | 6 % | **0.84** | 38 % | 46 % | 5 % | **0.82** |
| Supertrend déjà dans le sens | 14 % | 16 % | 49 % | **0.89** | 19 % | 18 % | 51 % | **1.02** |
| Touche un FVG actif dans le sens | 47 % | 43 % | 28 % | **1.09** | 42 % | 40 % | 26 % | **1.06** |
| Touche un order block actif dans le sens | 16 % | 14 % | 6 % | **1.19** | 15 % | 12 % | 5 % | **1.22** |
| Divergence RSI | 14 % | 11 % | 3 % | **1.32** | 15 % | 12 % | 3 % | **1.27** |
| Touche le pivot journalier S1 (R1) | 25 % | 26 % | 13 % | **0.96** | 27 % | 27 % | 13 % | **0.98** |
| BTC 15 min du bon côté de son EMA 200 | 38 % | 35 % | 53 % | **1.09** | 36 % | 32 % | 47 % | **1.11** |
| 1h du bon côté de l’EMA 200 | 43 % | 39 % | 47 % | **1.10** | 47 % | 44 % | 50 % | **1.07** |
| 4h du bon côté de l’EMA 200 | 46 % | 43 % | 43 % | **1.06** | 57 % | 51 % | 53 % | **1.12** |
| Week-end | 31 % | 27 % | 29 % | **1.12** | 32 % | 27 % | 29 % | **1.15** |

### Mesures continues (médianes ; AUC départs contre faux départs)

| Mesure | Départs ↑ | Faux ↑ | Hasard ↑ | AUC ↑ | Départs ↓ | Faux ↓ | Hasard ↓ | AUC ↓ |
|---|---|---|---|---|---|---|---|---|
| Mèche de rejet (part de la bougie) | 0.44 | 0.31 | 0.22 | **0.64** | 0.40 | 0.28 | 0.20 | **0.63** |
| Corps dans le sens (ATR) | -0.34 | -0.55 | 0.00 | **0.57** | -0.28 | -0.49 | 0.00 | **0.59** |
| Recul des 20 dernières bougies (ATR) | 4.06 | 4.07 | 1.99 | **0.50** | 4.08 | 4.26 | 2.18 | **0.47** |
| Recul sur 24 h (%) | 1.12 | 1.54 | 0.09 | **0.47** | 1.26 | 1.52 | 0.11 | **0.48** |
| RSI orienté (bas = survente) | 36.42 | 35.84 | 50.28 | **0.53** | 37.17 | 35.66 | 50.09 | **0.56** |
| Position dans Bollinger (0 = bande basse) | 0.04 | 0.01 | 0.51 | **0.56** | 0.06 | 0.01 | 0.50 | **0.58** |
| Largeur des bandes (centile) | 0.49 | 0.45 | 0.46 | **0.54** | 0.50 | 0.46 | 0.47 | **0.52** |
| Distance à l’EMA 200 (ATR, orientée) | -1.89 | -2.49 | -0.16 | **0.54** | -2.08 | -2.43 | -0.05 | **0.53** |
| ADX | 24.42 | 23.69 | 22.68 | **0.52** | 23.13 | 23.35 | 22.75 | **0.50** |
| Volume / moyenne 20 | 1.84 | 1.62 | 0.80 | **0.55** | 1.72 | 1.53 | 0.80 | **0.55** |
| Part agresseur dans le sens | 0.46 | 0.45 | 0.50 | **0.52** | 0.47 | 0.46 | 0.50 | **0.53** |
| Retracement de la jambe précédente | 0.86 | 0.87 | 0.57 | **0.50** | 0.89 | 0.92 | 0.59 | **0.49** |
| Distance au VWAP du jour (ATR, orientée) | -1.79 | -1.96 | -0.01 | **0.54** | -1.60 | -2.00 | 0.06 | **0.58** |
| Position dans Bollinger 1h | 0.26 | 0.25 | 0.50 | **0.51** | 0.26 | 0.24 | 0.50 | **0.51** |
| Position dans Bollinger 4h | 0.49 | 0.45 | 0.47 | **0.53** | 0.49 | 0.46 | 0.49 | **0.52** |
| BTC sur 24 h dans le sens (%) | -0.41 | -0.50 | 0.05 | **0.51** | -0.54 | -0.55 | -0.11 | **0.50** |

### Catégories (part et lift contre les faux départs)

**Séance**

| Valeur | Départs ↑ | Faux ↑ | Lift ↑ | Départs ↓ | Faux ↓ | Lift ↓ |
|---|---|---|---|---|---|---|
| Asie (0-8h UTC) | 36 % | 33 % | **1.07** | 35 % | 34 % | **1.02** |
| Europe (8-13h) | 20 % | 22 % | **0.94** | 24 % | 22 % | **1.10** |
| soir (21-24h) | 11 % | 11 % | **1.01** | 12 % | 13 % | **0.91** |
| États-Unis (13-21h) | 33 % | 34 % | **0.97** | 29 % | 31 % | **0.95** |

**Nuage Ichimoku**

| Valeur | Départs ↑ | Faux ↑ | Lift ↑ | Départs ↓ | Faux ↓ | Lift ↓ |
|---|---|---|---|---|---|---|
| au-delà, côté du mouvement | 12 % | 11 % | **1.05** | 14 % | 10 % | **1.36** |
| de l’autre côté | 72 % | 75 % | **0.96** | 74 % | 77 % | **0.96** |
| dedans | 17 % | 14 % | **1.18** | 12 % | 13 % | **0.94** |

**Zone de Fibonacci**

| Valeur | Départs ↑ | Faux ↑ | Lift ↑ | Départs ↓ | Faux ↓ | Lift ↓ |
|---|---|---|---|---|---|---|
| 0,382-0,618 | 20 % | 19 % | **1.07** | 19 % | 17 % | **1.10** |
| 0,618-0,786 (poche dorée) | 16 % | 15 % | **1.11** | 15 % | 15 % | **1.03** |
| 0,786-1 | 19 % | 18 % | **1.04** | 20 % | 16 % | **1.23** |
| < 0,382 | 6 % | 9 % | **0.70** | 6 % | 8 % | **0.77** |
| > 1 | 39 % | 40 % | **0.97** | 40 % | 44 % | **0.91** |

**Profil de volume (100 bougies)**

| Valeur | Départs ↑ | Faux ↑ | Lift ↑ | Départs ↓ | Faux ↓ | Lift ↓ |
|---|---|---|---|---|---|---|
| au-dessus de la zone de valeur | 2 % | 1 % | **1.80** | 3 % | 2 % | **1.35** |
| dans la zone de valeur | 45 % | 44 % | **1.03** | 55 % | 50 % | **1.09** |
| sous la zone de valeur | 53 % | 55 % | **0.97** | 42 % | 47 % | **0.89** |

**Chandelier**

| Valeur | Départs ↑ | Faux ↑ | Lift ↑ | Départs ↓ | Faux ↓ | Lift ↓ |
|---|---|---|---|---|---|---|
| aucune | 66 % | 72 % | **0.91** | 67 % | 72 % | **0.92** |
| figure contraire | 11 % | 14 % | **0.81** | 9 % | 14 % | **0.65** |
| figure dans le sens | 23 % | 14 % | **1.63** | 24 % | 14 % | **1.77** |

**Motif de vague confirmé dans les 8 bougies (sens du mouvement)**

| Valeur | Départs ↑ | Faux ↑ | Lift ↑ | Départs ↓ | Faux ↓ | Lift ↓ |
|---|---|---|---|---|---|---|
| ABC | 2 % | 1 % | **2.09** | 2 % | 1 % | **2.35** |
| ABCD | 1 % | 0 % | **1.28** | 0 % | 0 % | **0.70** |
| Butterfly | 0 % | 0 % | **—** | 0 % | 0 % | **0.00** |
| Crab | 0 % | 0 % | **—** | 0 % | 0 % | **0.00** |
| IMP | 0 % | 0 % | **0.43** | 0 % | 0 % | **1.21** |
| TRI | 1 % | 1 % | **1.25** | 1 % | 1 % | **0.99** |
| WXY | 0 % | 0 % | **1.28** | 0 % | 0 % | **0.88** |
| aucune | 96 % | 97 % | **0.99** | 97 % | 97 % | **0.99** |

### Boucle d'évaluation — moment 1

- **Hypothèse** : comme en 4h, certains indicateurs visuels (FVG, OB, Fibonacci, pivots, VWAP, profil de volume, contexte 1h / 4h) annoncent les départs de mouvement en 15 min.
- **Mesure et témoin** : 1000 + 1000 départs contre des faux départs (mêmes nouveaux extrêmes de 20 bougies, sans mouvement) et des bougies au hasard.
- **Critique** : un départ est par construction un extrême, donc tout ce qui dit « le prix est au plus bas » y est automatique (RSI, bandes, balayage). Seul l'écart avec les faux départs compte. Les lifts sont calculés sur 1000 cas : un lift de 1,1 n'est pas distinguable de 1.
- **Contre-épreuve** : les deux indices qui ressortent (mèche de rejet, figure de chandelier) ressortaient déjà en 4h, sur d'autres données : c'est cohérent. Mais en 4h, la règle de retournement construite dessus (R2) a perdu −0,10 R.
- **Verdict** : rien d'utilisable seul. Le chandelier dans le sens et le contexte 4h sont gardés pour une règle de retournement (P1), avec peu d'espoir à cause des frais.

## Moment 2 — bougies fortes (corps ≥ 3 ATR)

18571 bougies en 2020-2023 (0.42 par crypto et par jour) ; corps médian 2.31 %. Mesures en ATR, dans le sens de la bougie. **Net** = +64 bougies moins le coût d’un aller-retour (en ATR).

| Groupe | Nombre | +1 | +4 | +16 | +64 | t (+64) | Net +64 | Meilleur gain sur 64 (méd.) | Pire recul (méd.) |
|---|---|---|---|---|---|---|---|---|---|
| Toutes | 18571 | 0.01 | -0.04 | -0.04 | 0.07 | 1.6 | **-0.31** | 3.4 | 3.5 |
| Haussières | 9321 | 0.03 | 0.01 | -0.02 | 0.24 | 3.4 | **-0.15** | 3.7 | 3.7 |
| Baissières | 9250 | -0.01 | -0.09 | -0.07 | -0.10 | -1.6 | **-0.48** | 3.1 | 3.2 |
| Corps 3-4 ATR | 11071 | -0.01 | -0.02 | 0.00 | 0.10 | 1.6 | **-0.30** | 3.4 | 3.5 |
| Corps 4-6 ATR | 5322 | 0.04 | -0.00 | -0.00 | 0.16 | 1.9 | **-0.22** | 3.4 | 3.5 |
| Corps ≥ 6 ATR | 2178 | 0.04 | -0.20 | -0.38 | -0.25 | -1.8 | **-0.57** | 3.2 | 3.5 |
| Casse le plus haut (bas) de 20 | 16740 | 0.01 | -0.04 | -0.06 | 0.11 | 2.3 | **-0.27** | 3.4 | 3.5 |
| Ne casse pas | 1831 | -0.03 | 0.01 | 0.09 | -0.27 | -1.8 | **-0.68** | 3.1 | 3.1 |
| Clôture au plus fort (mèche < 10 %) | 7471 | 0.02 | -0.01 | -0.01 | 0.19 | 2.4 | **-0.21** | 3.7 | 3.7 |
| Mèche de reprise ≥ 30 % | 3384 | -0.11 | -0.13 | -0.10 | -0.31 | -3.2 | **-0.67** | 2.7 | 3.0 |
| Volume ≥ 4× | 14827 | 0.01 | -0.04 | -0.04 | 0.11 | 2.0 | **-0.27** | 3.4 | 3.5 |
| Volume < 2× | 503 | -0.16 | -0.26 | -0.35 | -0.40 | -1.3 | **-0.93** | 3.6 | 3.8 |
| Du bon côté de l’EMA 200 (15 min) | 16296 | 0.01 | -0.05 | -0.03 | 0.14 | 2.7 | **-0.25** | 3.4 | 3.5 |
| Contre l’EMA 200 (15 min) | 2275 | 0.03 | 0.05 | -0.15 | -0.36 | -3.0 | **-0.75** | 3.0 | 3.2 |
| 4h du bon côté de l’EMA 200 | 9546 | 0.04 | 0.03 | 0.08 | 0.34 | 5.2 | **-0.05** | 3.6 | 3.5 |
| 4h contre | 8517 | -0.02 | -0.11 | -0.17 | -0.22 | -3.2 | **-0.61** | 3.1 | 3.4 |
| Séance Asie (0-8h) | 5756 | 0.05 | -0.04 | -0.03 | -0.20 | -2.5 | **-0.60** | 3.3 | 3.6 |
| Séance États-Unis (13-21h) | 6483 | -0.02 | -0.06 | -0.13 | 0.13 | 1.8 | **-0.25** | 3.2 | 3.3 |
| Dans la tendance 15 min ET 4h, casse, clôture au plus fort | 3344 | 0.05 | 0.10 | 0.07 | 0.56 | 5.0 | **0.19** | 4.1 | 3.7 |
| Contre la tendance 15 min ET 4h | 1640 | -0.01 | 0.05 | -0.23 | -0.40 | -3.0 | **-0.79** | 3.0 | 3.1 |
| *Témoin : bougies ordinaires* | 8165 | -0.00 | -0.01 | 0.03 | 0.01 | 0.1 | **-0.42** | 3.3 | 3.4 |

Par année (toutes, +64, ATR) : 2020 : -0.04 (5508) · 2021 : 0.02 (3325) · 2022 : 0.33 (4724) · 2023 : -0.00 (5014).

### Boucle d'évaluation — moment 2

- **Hypothèse** : les bougies fortes 15 min continuent, surtout dans la tendance.
- **Mesure** : +0,07 ATR en moyenne à +64 bougies, −0,31 ATR après frais. Dans la tendance 15 min ET 4h, avec cassure et clôture au plus fort : +0,56 ATR, net +0,19 (t 5,0).
- **Critique** : (1) c'est le meilleur sous-groupe parmi une vingtaine regardés, donc un essai multiple ; (2) la mesure à +64 bougies n'est pas un trade, puisqu'il n'y a ni stop ni sortie ; (3) l'année 2022 pèse beaucoup (+0,33 en moyenne contre environ 0 pour les autres années) ; (4) en 4h, la règle de bougie forte a réussi la sélection puis échoué en validation.
- **Contre-épreuve** : le filtre 4h agit dans le bon sens sur toutes les mesures (+0,34 contre −0,22), ce n'est pas un seul chiffre isolé ; et la bougie forte contre la double tendance fait −0,40 (symétrique).
- **Verdict** : **à tester en phase 2 (règle T1)**, avec un vrai stop et une vraie sortie.

## Moment 3 — motifs de vagues confirmés (15 min)

À la bougie qui confirme le dernier pivot du motif, mouvement dans le sens annoncé (ABC et WXY : reprise de la tendance après la correction ; ABCD et harmoniques : retournement en D ; impulsion : correction après la 5e vague ; triangle : sens de la tendance d’avant). **Placebo** : fenêtres de pivots de même longueur et de même structure qui ne respectent pas les rapports du motif.

| Motif | Nombre | +4 | +16 | +64 | t (+64) | Placebo +64 | Écart | Net +64 (moins le coût) |
|---|---|---|---|---|---|---|---|---|
| ABC | 29534 | -0.00 | 0.06 | 0.06 | 1.5 | 0.02 (46824) | **0.04** | -0.31 |
| ABCD | 29319 | -0.04 | 0.04 | 0.07 | 2.0 | 0.03 (21416) | **0.05** | -0.29 |
| Gartley | 1547 | -0.09 | 0.04 | 0.14 | 0.9 | -0.05 (27754) | **0.19** | -0.22 |
| Bat | 735 | -0.01 | 0.18 | 0.33 | 1.5 | -0.05 (27754) | **0.38** | -0.04 |
| Butterfly | 1417 | -0.05 | -0.04 | -0.15 | -0.9 | -0.05 (27754) | **-0.11** | -0.52 |
| Crab | 421 | -0.10 | 0.02 | -0.09 | -0.3 | -0.05 (27754) | **-0.04** | -0.45 |
| WXY | 5571 | -0.05 | 0.04 | 0.11 | 1.2 | -0.02 (52724) | **0.12** | -0.26 |
| WXYXZ | 1136 | -0.08 | -0.06 | 0.14 | 0.8 | -0.02 (52724) | **0.16** | -0.22 |
| Impulsion 1-5 | 11558 | -0.01 | -0.05 | 0.10 | 1.1 | 0.01 (43292) | **0.09** | -0.27 |
| Triangle ABCDE | 4289 | 0.01 | -0.12 | -0.09 | -0.8 | 0.01 (53334) | **-0.10** | -0.46 |

### Boucle d'évaluation — moment 3

- **Hypothèse** : les motifs de vagues du terminal annoncent la suite (reprise de tendance après ABC / WXY, retournement en D pour ABCD et harmoniques, correction après une impulsion, sortie de triangle).
- **Mesure et placebo** : mouvement à +4 / +16 / +64 bougies dans le sens annoncé, contre des fenêtres de pivots de même structure qui ne respectent pas les rapports.
- **Critique** : (1) **regard vers l'avenir trouvé et corrigé** dans `detectWXY` (`app/zones_calc.js`) : l'étiquette WXY n'était posée que si les 4 pivots suivants ne formaient pas une triple correction, donc seulement quand on savait déjà que la correction était finie. Résultat avant correction : +0,94 ATR (t 8,8) ; après : +0,11 (t 1,2). Le détecteur du terminal a été corrigé ensuite (il rend toujours la double correction dès que Y est confirmé, et la triple en plus) ; le test `tests/vagues_causalite.js` vérifie que plus aucun détecteur de vagues ne dépend des pivots suivants. (2) Les écarts restants sont plus petits que les frais (0,37 ATR). (3) Le Bat (+0,38 d'écart) est le meilleur de 4 harmoniques sur 735 cas, t 1,5 : typiquement un faux positif.
- **Verdict** : rien. Aucun motif ne paie les frais.

## Moment 4 — focus ABCD (et triangles), en 15 min, 1h et 4h

### a. ABCD confirmé (D validé par le ZigZag) : suite dans le sens du retournement, contre le placebo

| Unité | ABCD | +4 | +16 | +64 (ATR de l’unité) | t | Placebo +64 | Écart |
|---|---|---|---|---|---|---|---|
| 15m | 29319 | -0.04 | 0.04 | 0.07 | 2.0 | 0.03 (85524) | **0.05** |
| 1h | 6919 | 0.03 | 0.14 | 0.14 | 1.9 | -0.12 (21401) | **0.26** |
| 4h | 1679 | -0.08 | -0.13 | -0.30 | -1.7 | -0.21 (5415) | **-0.09** |

### b. ABCD en devenir : ordre limite sur D (AB = CD) dès la confirmation de C

Conditions : BC entre 0,382 et 0,886 de AB ; ordre annulé si C est cassé ou après 2 × la durée de A à C. Stop à 1,272 × AB (0,272 × AB au-delà de D), objectif 0,618 de CD (rapport gain / risque ≈ 2,3), 64 bougies max. Frais : entrée et objectif en ordre limite (0,08 %), stop au marché (0,1 % + glissement). **Placebo de rapport** : même construction, mais D placé à un multiple de AB tiré au hasard entre 0,6 et 1,6 (hors 0,9-1,1), stop et objectif dans les mêmes proportions.

| Unité | Ordres | Exécutés | R moyen (exécutés) | t | Objectif / stop / durée | Placebo : exécutés | Placebo R | Écart |
|---|---|---|---|---|---|---|---|---|
| 15m | 103292 | 40 % (41014) | **-0.27** | -36.4 | 27 % / 69 % / 4 % | 36 % | -0.28 | **0.01** |
| 1h | 25695 | 39 % (10140) | **-0.19** | -13.1 | 26 % / 70 % / 4 % | 36 % | -0.19 | **0.00** |
| 4h | 6473 | 42 % (2728) | **-0.25** | -9.3 | 23 % / 74 % / 4 % | 39 % | -0.21 | **-0.04** |

Par année (R moyen des ordres exécutés, 2020 · 2021 · 2022 · 2023) : 15m : -0.27 · -0.16 · -0.29 · -0.36 ; 1h : -0.18 · -0.15 · -0.24 · -0.19 ; 4h : -0.27 · -0.25 · -0.31 · -0.16.

**Le rapport AB = CD est-il spécial ?** R moyen des ordres exécutés selon le multiple de AB où D est placé (15 min ; 1,0 = ABCD classique) :

| Multiple de AB | 0.6-0.75 | 0.75-0.9 | 1.1-1.25 | 1.25-1.4 | 1.4-1.6 | 1,0 (ABCD) |
|---|---|---|---|---|---|---|
| R moyen (exécutés) | -0.34 (9789) | -0.33 (9040) | -0.25 (6378) | -0.19 (5320) | -0.19 (5626) | -0.27 (41014) |

### d. Triangles ABCDE : sortie du triangle après E

Première clôture au-delà du dernier haut ou du dernier bas du motif (dans les 64 bougies) ; mesure dans le sens de la sortie. Placebo : 6 pivots alternés non contractants, même règle de sortie.

| Unité | Triangles | Sortie dans le sens de la tendance d’avant | +4 | +16 | +64 | Placebo +64 | Écart |
|---|---|---|---|---|---|---|---|
| 15m | 4180 | 28 % | 0.02 | 0.14 | 0.10 | 0.06 (26988) | **0.05** |
| 1h | 1130 | 30 % | 0.12 | 0.15 | -0.36 | 0.19 (6524) | **-0.55** |
| 4h | 312 | 27 % | 0.13 | 0.95 | 1.81 | 1.13 (1560) | **0.68** |

### Boucle d'évaluation — moment 4 (focus ABCD et triangles)

- **Hypothèse** : l'ABCD annonce un retournement en D, d'autant plus sur les unités longues ; et le niveau D (AB = CD) est un bon endroit pour un ordre limite.
- **Mesures** : (a) confirmé : 15 min +0,05 d'écart avec le placebo, 1h +0,26 (t 1,9), 4h −0,09 ; (b) en devenir, ordre limite en D : −0,27 / −0,19 / −0,25 R, avec 69-74 % de stops, comme le placebo de rapport (écart 0,00 à 0,01) ; plus D est loin, moins on perd (−0,34 R à 0,6-0,75 × AB, −0,19 R à 1,4-1,6 × AB), sans que 1,0 se distingue.
- **Critique** : (1) avec une tolérance de 10 % et deux définitions acceptées (CD = AB, ou CD = 1,272-1,618 × BC), le détecteur reconnaît un ABCD dans environ 40 % des suites de 4 pivots : le motif n'est pas sélectif. (2) Le stop à 0,272 × AB est serré : un dépassement normal de D le touche. Un stop plus large réduirait le taux de stops, mais aussi le R gagné. (3) L'écart 1h n'est pas confirmé en 4h, ce qui ressemble à du bruit. (4) L'ordre limite « attrape » surtout les mouvements qui continuent (sélection adverse) : le prix ne dépasse D que s'il pousse fort.
- **Contre-épreuve** : le placebo de rapport, construit exactement comme l'ABCD mais avec un D tiré au hasard, fait la même chose. Le motif n'apporte rien au-delà de la distance parcourue.
- **Verdict** : l'ABCD en lui-même n'a pas d'avantage. On garde deux tests ciblés pour la phase 2, parce que c'est le focus demandé et que l'idée a un sens : l'ABCD comme **fin d'une correction contre la tendance 4h**, confirmé (A1) ou en ordre limite (A2). Triangles : rien.

## Moment 5 — galeries

Pages (hors dépôt ; échantillons en JPEG dans `galerie_m15/`) : m15_mouvements_1.html, m15_mouvements_2.html, m15_bougies_fortes_1.html, m15_abcd_1.html, m15_abcd_2.html, m15_triangles_1.html.

### Boucle d'évaluation — moment 5 (galeries)

- **ABCD** (`galerie_m15/m15_abcd_1.jpg`) : les « ABCD » trouvés sont surtout des zigzags ordinaires dans un range. Après D, le prix repart dans le sens du retournement à peu près une fois sur deux (ATOM +8,4 ATR, mais BNB −2,7 et APE −5,9). Visuellement, rien ne sépare les bons des mauvais.
- **Triangles** (`galerie_m15/m15_triangles_1.jpg`) : ce sont des ranges dont les sorties échouent aussi souvent qu'elles réussissent (ETH sortie baissière suivie d'une forte hausse, BCH sortie baissière suivie d'un rebond).
- **Mouvements et bougies fortes** : comme en 4h, beaucoup de mouvements naissent d'une mèche de capitulation, ou d'une bougie forte qui casse un range dans le sens de la tendance de fond.
- **Critique** : une galerie de 8-16 cas ne prouve rien (en 4h, le test à l'aveugle a donné 17/40). Elle sert seulement à vérifier que les détecteurs voient ce qu'on croit qu'ils voient.
