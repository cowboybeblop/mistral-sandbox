# Classement des trades selon leur sortie

17/12/2026, `study/classement_sorties.js`. Exploration descriptive (pas de protocole de sélection). Tous les trades des 4 stratégies du site, top 30, de 2020 à novembre 2026, frais OKX au comptant. Chaque trade est comparé à son **meilleur gain possible** : le meilleur prix atteint avant le stop, dans la durée maximale (docs/TP_PARFAIT.md), frais déduits.

Familles, attribuées dans cet ordre :
1. **Jamais en gain** : le meilleur prix ne couvre même pas les frais.
2. **Petit gain puis stop** : le trade a gagné moins de 1 R, puis le stop a été touché.
3. **Gros gain rendu jusqu'au stop** : le trade a gagné au moins 1 R, puis le stop a été touché (« TP trop haut »).
4. **Sorti trop tôt** : après la sortie du bot, le prix a encore avancé d'au moins 1 R dans le sens du trade (jusqu'à 2 fois la durée maximale depuis l'entrée).
5. **Gain en partie rendu** : sortie à moins de 50 % du meilleur gain.
6. **Bien capté** : sortie à au moins 50 % du meilleur gain.

« Objectif fixe en R » : borne haute d'un TP fixe à x R (le trade sort à x R s'il l'atteint avant le stop, sinon comme le bot ; l'ordre dans une même bougie est ignoré, donc c'est optimiste).


## 4h — 1080 trades (top 30, 2020 → novembre 2026)

| Famille | Part des trades | R moyen du bot | Meilleur gain moyen (R) | Somme des R du bot | Ce que le TP parfait aurait donné (somme des R) |
|---|---|---|---|---|---|
| 1. Jamais en gain | 7 % | -1.05 | -0.04 | -76 | -3 |
| 2. Petit gain (< 1 R) puis stop | 35 % | -1.05 | 0.37 | -397 | 140 |
| 3. Gros gain (≥ 1 R) rendu jusqu'au stop | 14 % | -1.05 | 1.84 | -156 | 272 |
| 4. Sorti trop tôt (le prix a continué ≥ 1 R) | 26 % | 2.62 | 4.60 | 725 | 1275 |
| 5. Gain en partie rendu (< 50 % du meilleur) | 11 % | 0.44 | 2.40 | 52 | 288 |
| 6. Bien capté (≥ 50 % du meilleur) | 8 % | 2.76 | 3.85 | 229 | 320 |

Meilleur gain atteint (avant le stop, frais déduits) : ≥ 0,5 R 68 % · ≥ 1 R 54 % · ≥ 2 R 34 % · ≥ 3 R 21 % · ≥ 5 R 10 %. Il est atteint en médiane après 7 bougies (durée max 40).

Objectif fixe en R (le trade sort à x R s'il l'atteint avant le stop, sinon comme le bot) : 0,5 R → 0.01 R · 1 R → 0.10 R · 1,5 R → 0.12 R · 2 R → 0.18 R · 3 R → 0.21 R · 5 R → 0.28 R (bot : 0.35 R).

Ce qui distingue les familles au moment de l'entrée (moyennes) :

| Mesure à l'entrée | 1. Jamais en gain | 2. Petit gain  | 3. Gros gain  | 4. Sorti trop tôt  | 5. Gain en partie rendu  | 6. Bien capté  |
|---|---|---|---|---|---|---|
| achat | 69 % | 58 % | 70 % | 59 % | 43 % | 46 % |
| BTC haussier | 64 % | 47 % | 53 % | 46 % | 38 % | 36 % |
| taille bougie de cassure (ATR) | 1,70 | 1,81 | 1,70 | 1,83 | 1,99 | 1,94 |
| distance à l'EMA 200 (ATR) | 4,59 | 4,59 | 4,38 | 4,29 | 4,91 | 5,58 |
| volume / moyenne 20 | 1,97 | 2,08 | 2,05 | 2,05 | 2,24 | 2,29 |
| largeur des bandes (rang sur 250) | 0,31 | 0,31 | 0,24 | 0,27 | 0,31 | 0,30 |
| distance du stop (%) | 6,07 | 7,11 | 5,80 | 6,47 | 8,54 | 7,21 |
| rang de la crypto | 15,53 | 14,84 | 14,66 | 15,74 | 14,60 | 14,47 |

## 1h — 622 trades (top 30, 2020 → novembre 2026)

| Famille | Part des trades | R moyen du bot | Meilleur gain moyen (R) | Somme des R du bot | Ce que le TP parfait aurait donné (somme des R) |
|---|---|---|---|---|---|
| 1. Jamais en gain | 5 % | -1.05 | -0.03 | -29 | -1 |
| 2. Petit gain (< 1 R) puis stop | 36 % | -1.05 | 0.38 | -231 | 83 |
| 3. Gros gain (≥ 1 R) rendu jusqu'au stop | 15 % | -1.05 | 1.82 | -96 | 168 |
| 4. Sorti trop tôt (le prix a continué ≥ 1 R) | 25 % | 3.08 | 5.12 | 483 | 803 |
| 5. Gain en partie rendu (< 50 % du meilleur) | 12 % | 0.38 | 2.48 | 27 | 179 |
| 6. Bien capté (≥ 50 % du meilleur) | 8 % | 2.85 | 3.78 | 148 | 197 |

Meilleur gain atteint (avant le stop, frais déduits) : ≥ 0,5 R 70 % · ≥ 1 R 57 % · ≥ 2 R 37 % · ≥ 3 R 25 % · ≥ 5 R 11 %. Il est atteint en médiane après 26 bougies (durée max 160).

Objectif fixe en R (le trade sort à x R s'il l'atteint avant le stop, sinon comme le bot) : 0,5 R → 0.04 R · 1 R → 0.14 R · 1,5 R → 0.19 R · 2 R → 0.22 R · 3 R → 0.30 R · 5 R → 0.33 R (bot : 0.49 R).

Ce qui distingue les familles au moment de l'entrée (moyennes) :

| Mesure à l'entrée | 1. Jamais en gain | 2. Petit gain  | 3. Gros gain  | 4. Sorti trop tôt  | 5. Gain en partie rendu  | 6. Bien capté  |
|---|---|---|---|---|---|---|
| achat | 79 % | 59 % | 76 % | 75 % | 47 % | 48 % |
| BTC haussier | 54 % | 49 % | 46 % | 41 % | 38 % | 38 % |
| taille bougie de cassure (ATR) | 1,70 | 1,93 | 1,89 | 1,96 | 1,96 | 1,95 |
| distance à l'EMA 200 (ATR) | 6,50 | 6,27 | 6,48 | 6,02 | 6,09 | 6,26 |
| volume / moyenne 20 | 2,48 | 2,64 | 2,65 | 2,62 | 2,65 | 2,65 |
| largeur des bandes (rang sur 250) | 0,45 | 0,32 | 0,38 | 0,28 | 0,32 | 0,34 |
| distance du stop (%) | 6,18 | 7,40 | 6,42 | 5,60 | 7,81 | 7,59 |
| rang de la crypto | 15,68 | 16,51 | 15,50 | 15,39 | 14,86 | 14,62 |

## 1h expérimentale — 4496 trades (top 30, 2020 → novembre 2026)

| Famille | Part des trades | R moyen du bot | Meilleur gain moyen (R) | Somme des R du bot | Ce que le TP parfait aurait donné (somme des R) |
|---|---|---|---|---|---|
| 1. Jamais en gain | 10 % | -1.12 | -0.08 | -513 | -35 |
| 2. Petit gain (< 1 R) puis stop | 38 % | -1.09 | 0.39 | -1847 | 653 |
| 3. Gros gain (≥ 1 R) rendu jusqu'au stop | 11 % | -1.11 | 1.91 | -557 | 957 |
| 4. Sorti trop tôt (le prix a continué ≥ 1 R) | 26 % | 1.89 | 3.82 | 2214 | 4468 |
| 5. Gain en partie rendu (< 50 % du meilleur) | 9 % | 0.24 | 2.06 | 92 | 798 |
| 6. Bien capté (≥ 50 % du meilleur) | 6 % | 2.79 | 3.76 | 803 | 1082 |

Meilleur gain atteint (avant le stop, frais déduits) : ≥ 0,5 R 63 % · ≥ 1 R 47 % · ≥ 2 R 29 % · ≥ 3 R 19 % · ≥ 5 R 7 %. Il est atteint en médiane après 8 bougies (durée max 40).

Objectif fixe en R (le trade sort à x R s'il l'atteint avant le stop, sinon comme le bot) : 0,5 R → -0.08 R · 1 R → -0.07 R · 1,5 R → -0.03 R · 2 R → -0.01 R · 3 R → 0.02 R · 5 R → 0.03 R (bot : 0.04 R).

Ce qui distingue les familles au moment de l'entrée (moyennes) :

| Mesure à l'entrée | 1. Jamais en gain | 2. Petit gain  | 3. Gros gain  | 4. Sorti trop tôt  | 5. Gain en partie rendu  | 6. Bien capté  |
|---|---|---|---|---|---|---|
| achat | 55 % | 55 % | 62 % | 58 % | 43 % | 49 % |
| BTC haussier | 42 % | 43 % | 47 % | 38 % | 40 % | 40 % |
| taille bougie de cassure (ATR) | 1,67 | 1,77 | 1,66 | 1,84 | 1,93 | 1,86 |
| distance à l'EMA 200 (ATR) | 4,51 | 4,54 | 4,78 | 4,43 | 4,34 | 4,36 |
| volume / moyenne 20 | 2,20 | 2,35 | 2,17 | 2,43 | 2,55 | 2,45 |
| largeur des bandes (rang sur 250) | 0,29 | 0,30 | 0,28 | 0,27 | 0,29 | 0,28 |
| distance du stop (%) | 2,79 | 3,44 | 3,00 | 3,19 | 3,74 | 3,58 |
| rang de la crypto | 15,74 | 16,18 | 15,88 | 15,49 | 15,12 | 15,69 |

## 15m expérimental — 8198 trades (top 30, 2020 → novembre 2026)

| Famille | Part des trades | R moyen du bot | Meilleur gain moyen (R) | Somme des R du bot | Ce que le TP parfait aurait donné (somme des R) |
|---|---|---|---|---|---|
| 1. Jamais en gain | 10 % | -1.11 | -0.07 | -918 | -62 |
| 2. Petit gain (< 1 R) puis stop | 28 % | -1.10 | 0.32 | -2563 | 755 |
| 3. Gros gain (≥ 1 R) rendu jusqu'au stop | 5 % | -1.12 | 1.58 | -423 | 599 |
| 4. Sorti trop tôt (le prix a continué ≥ 1 R) | 28 % | 1.03 | 2.47 | 2404 | 5743 |
| 5. Gain en partie rendu (< 50 % du meilleur) | 20 % | -0.16 | 1.30 | -254 | 2087 |
| 6. Bien capté (≥ 50 % du meilleur) | 9 % | 1.98 | 2.74 | 1441 | 1996 |

Meilleur gain atteint (avant le stop, frais déduits) : ≥ 0,5 R 62 % · ≥ 1 R 44 % · ≥ 2 R 22 % · ≥ 3 R 12 % · ≥ 5 R 4 %. Il est atteint en médiane après 22 bougies (durée max 81).

Objectif fixe en R (le trade sort à x R s'il l'atteint avant le stop, sinon comme le bot) : 0,5 R → -0.08 R · 1 R → -0.06 R · 1,5 R → -0.05 R · 2 R → -0.05 R · 3 R → -0.04 R · 5 R → -0.03 R (bot : -0.04 R).

Ce qui distingue les familles au moment de l'entrée (moyennes) :

| Mesure à l'entrée | 1. Jamais en gain | 2. Petit gain  | 3. Gros gain  | 4. Sorti trop tôt  | 5. Gain en partie rendu  | 6. Bien capté  |
|---|---|---|---|---|---|---|
| achat | 57 % | 55 % | 62 % | 54 % | 51 % | 58 % |
| BTC haussier | 46 % | 45 % | 47 % | 42 % | 42 % | 41 % |
| taille bougie de cassure (ATR) | 1,83 | 1,85 | 1,75 | 1,88 | 1,94 | 1,90 |
| distance à l'EMA 200 (ATR) | 5,39 | 5,74 | 5,84 | 5,33 | 5,27 | 5,25 |
| volume / moyenne 20 | 2,71 | 2,70 | 2,66 | 2,71 | 2,71 | 2,70 |
| largeur des bandes (rang sur 250) | 0,33 | 0,38 | 0,34 | 0,34 | 0,37 | 0,36 |
| distance du stop (%) | 2,61 | 3,35 | 2,97 | 3,06 | 3,84 | 3,15 |
| rang de la crypto | 15,34 | 15,36 | 15,49 | 15,17 | 15,21 | 14,94 |

## Ce qui ressort

- **La moitié des trades perd au stop, mais presque tous ont d'abord gagné un peu.** En 4h : 7 % ne sont jamais en gain, 35 % gagnent moins de 1 R puis touchent le stop, 14 % gagnent plus de 1 R (1,84 R en moyenne) puis touchent quand même le stop. Mêmes proportions sur les autres stratégies.
- **Tout le gain vient des trades « sortis trop tôt »** : un quart des trades, qui rapportent en moyenne +2,6 R en 4h (+3,1 R en 1h) alors que le prix a continué jusqu'à +4,6 R (+5,1 R). Ils pèsent à eux seuls environ 190 % du résultat de la 4h (725 R sur 377 R au total).
- **Un TP fixe ne ferait pas mieux, même dans le cas le plus optimiste** : en 4h, un objectif à 1, 2, 3 ou 5 R donnerait +0,10 à +0,28 R par trade, contre +0,35 R pour le bot ; en 1h, +0,14 à +0,33 R contre +0,49 R. Couper à un niveau fixe sauve les « gros gains rendus », mais coupe davantage les trades qui partent loin.
- **Le meilleur gain arrive tôt** : en médiane après 7 bougies sur 40 en 4h, 8 sur 40 en 1h expérimentale, 22 sur 81 en 15 min, 26 sur 160 en 1h.
- **À l'entrée, les familles se ressemblent.** Quelques tendances, faibles :
  - les achats et les trades pris quand BTC est haussier sont plus fréquents parmi les trades qui échouent (familles 1 et 3 : 69-79 % d'achats et jusqu'à 64 % de BTC haussier en 4h) que parmi les trades bien captés (43-48 % d'achats, 36-38 % de BTC haussier) : les ventes partent plus vite et plus franchement ;
  - les trades bien captés ou en partie rendus ont une bougie de cassure un peu plus grande (1,9-2,0 ATR contre 1,7) et un stop plus éloigné.
  Rien d'assez net pour trier les trades à l'entrée.
