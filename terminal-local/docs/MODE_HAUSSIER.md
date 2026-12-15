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

(à remplir après le lancement)
