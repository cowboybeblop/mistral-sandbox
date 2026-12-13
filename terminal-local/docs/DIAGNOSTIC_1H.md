# Pourquoi la stratégie perd en 1h ?

Mêmes réglages en 1h et en 4h (65 × 2,9 + cassure franche + anti-épuisement + vraie cassure, sortie à la moyenne ou 40 bougies), BTC + top 30 de chaque année, 2020-2026, frais OKX. Script : `study/diagnostic_1h.js`.

## En bref

**Il y a les deux problèmes : le sens est en partie bon mais les trades sont trop courts, et surtout la plupart des signaux 1h sont du bruit.**

1. **Le sens est en partie bon.** La même entrée gardée sans stop rapporte +0,13 R après 40 bougies (1,7 jour), +0,41 R après 160 (6,7 jours), +0,47 R après 13 jours. Les mouvements existent donc, mais ils mettent plusieurs jours à se faire. Sortir à 40 bougies 1h coupe le trade à 1,7 jour, alors qu’en 4h on le garde 6,7 jours.
2. **Le stop n’est pas le problème.** Il est touché aussi souvent qu’en 4h (60 % contre 57 %), après le même nombre de bougies. Le prix va aussi loin dans le bon sens, en R (+1,02 contre +1,19 en médiane).
3. **Le vrai problème : 92 % des signaux 1h tombent en dehors de tout trade 4h.** Ce sont des petites cassures de court terme que le 4h ne voit pas, et elles rapportent 0 en moyenne. Les rares signaux 1h qui tombent pendant une bonne cassure 4h sont excellents (+0,74 R), mais c’est seulement 4 % des trades, et on ne peut pas savoir à l’avance que la cassure 4h sera gagnante.

**En résumé :** en 1h, on prend beaucoup de faux départs de court terme, et les vrais mouvements sont coupés trop tôt. Allonger la durée (bandes 260, 160 bougies) récupère une partie du gain (docs/TEST_1H.md), mais le 4h fait la même chose avec moins de bruit et moins de frais. Piste possible plus tard : utiliser le 1h seulement pour mieux placer l’entrée d’un trade 4h déjà ouvert (stop plus serré).

## 1. Comment les trades finissent

| | Trades | Espérance | Sortis au stop | Sortis à 40 bougies | Durée médiane avant le stop | Stop médian | Plus loin avant le stop (médiane) | Vont à +2 R ou plus avant le stop |
|---|---|---|---|---|---|---|---|---|
| **1h** | 5217 | +0.02 R | 60 % | 34 % | 9 b. | 3.0 % | +1.02 R | 36 % |
| **4h** | 1187 | +0.28 R | 57 % | 38 % | 8 b. | 6.0 % | +1.19 R | 38 % |

## 2. Le signal est-il dans le bon sens ? (même entrée, gardée N bougies sans stop)

| 1h : gardé 40 b. (1,7 j) | 80 b. (3,3 j) | 160 b. (6,7 j) | 320 b. (13 j) |
|---|---|---|---|
| +0.13 R | +0.18 R | +0.41 R | +0.47 R |

| 4h : gardé 10 b. (1,7 j) | 20 b. (3,3 j) | 40 b. (6,7 j) | 80 b. (13 j) |
|---|---|---|---|
| +0.17 R | +0.27 R | +0.59 R | +0.64 R |

## 3. Les trades 1h pendant les bons mouvements 4h

| Trades 1h… | Part | Espérance 1h |
|---|---|---|
| pendant un trade 4h gagnant (même sens) | 4 % | +0.74 R |
| pendant un trade 4h perdant | 3 % | -0.47 R |
| hors de tout trade 4h | 92 % | -0.00 R |
