# Prendre à l’envers les cassures que le bot refuse — sélection 2020-2023

Protocole figé avant le premier lancement : `REFUSEES_PROTOCOLE.md`. Script : `study/refusees.js`. **E** = cassures refusées pour épuisement ; **P** = refusées parce que ce n’est pas la première cassure. **À l’envers** : entrée opposée à la clôture de la bougie de cassure, stop 0,5 ATR au-delà de son extrême, sortie au retour sur la bande du milieu 20 (20 bougies max). **Dans le sens** (information) : ce que ces cassures auraient donné avec les sorties du bot. Frais OKX.

## En bref

- **Aucune des 4 règles n'est retenue : prendre à l'envers les cassures que le bot refuse perd nettement**, chaque année, en 4h comme en 1h : de −0,17 à −0,34 R par trade, portefeuilles de −39 % à −78 %. La validation et le test final ne sont donc pas lancés.
- **La perte ne vient pas des frais** : elle est déjà là **avant frais** (−0,03 à −0,19 R). Le prix ne revient pas vers la moyenne après ces cassures : il continue.
- **En moyenne, ces cassures refusées gagnent dans leur sens** (information seulement, avec les sorties du bot) : +0,19 R (épuisement, 4h), +0,20 R (épuisement, 1h), +0,14 R (pas la première, 4h), +0,30 R (pas la première, 1h), sur 2020-2023. C'est moins que les cassures que le bot accepte (4h : +0,31 R sur la même période), et c'est pour ça que les filtres améliorent le portefeuille : ils gardent les places pour les meilleures. Mais ce ne sont pas des pièges à jouer à l'envers.
- **Le cas TRUMP du 14/12** (cassure sur une bougie à volume × 11, retombée juste après) est l'exception visible, pas la règle. Sur 1 110 cassures 4h refusées pour épuisement en 2020-2023, le short n'a gagné qu'une fois sur trois (32 %), pour −0,24 R en moyenne.
- On retrouve le seul effet qui revient d'étude en étude : **après une cassure, même refusée, le prix repart le plus souvent dans le sens de la cassure**.

## Sélection 2020-2023, top 30

| Règle | Trades | Gagnants | R net | R brut | t hebdo | Portefeuille | Pire baisse | MAR | R par année | Dans le sens (info) : trades · R net | Verdict |
|---|---|---|---|---|---|---|---|---|---|---|---|
| E-4h à l’envers | 1110 | 32 % | **-0.24** | -0.16 | -3.8 | -78 % | 79 % | -0.40 | 20 -0.28 · 21 -0.16 · 22 -0.23 · 23 -0.27 | 1115 · +0.19 | non |
| E-1h à l’envers | 1526 | 34 % | **-0.17** | -0.03 | -2.5 | -74 % | 74 % | -0.38 | 20 +0.03 · 21 -0.13 · 22 -0.38 · 23 -0.23 | 1526 · +0.20 | non |
| P-4h à l’envers | 250 | 19 % | **-0.30** | -0.19 | -2.0 | -39 % | 42 % | -0.27 | 20 -0.55 · 21 -0.05 · 22 -0.42 · 23 -0.21 | 251 · +0.14 | non |
| P-1h à l’envers | 249 | 23 % | **-0.34** | -0.13 | -2.8 | -46 % | 52 % | -0.27 | 20 -0.23 · 21 -0.37 · 22 -0.64 · 23 -0.21 | 249 · +0.30 | non |
