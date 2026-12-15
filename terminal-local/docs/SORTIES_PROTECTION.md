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

(à remplir après le lancement)
