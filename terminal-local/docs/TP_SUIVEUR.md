# TP suiveur à 0,5 % après 5 % de gain

Protocole écrit le 15/12/2026, **avant** le lancement de `study/tp_suiveur.js`.

## Question

Éviter qu'un trade qui a gagné au moins 5 % ne se retourne : dès que le meilleur prix depuis l'entrée est à +5 % (ou −5 % pour une vente), sortir dès que le prix revient à 0,5 % de ce meilleur prix.

## Règles

- **T1** (la demande) : activation quand le meilleur prix atteint +5 % ; sortie au prix du TP suiveur (0,5 % sous le meilleur prix pour un achat, au-dessus pour une vente), ou à l'ouverture si le prix a sauté au-delà. Le stop d'origine, la sortie à la moyenne et la durée maximale restent.
- Le meilleur prix est le plus haut des bougies (le plus bas pour une vente). Le nouveau plus haut d'une bougie ne compte qu'à partir de la bougie suivante, car on ne sait pas s'il est venu avant ou après le plus bas de la même bougie.
- **T2** (pour information) : même activation, suiveur à 2 %.
- Testé sur les 4 stratégies du bot (5 positions), et sur « bot + D1 sans garde-fou, positions illimitées, levier ×3 » en 4h et en 1h (docs/SANS_GARDE_FOU.md). Frais OKX compris, risque 0,75 %. Périodes : 2020-2023, 2024-2025, 2026, n° 31-100.

## Critère, fixé d'avance

- **Bot actuel** : T1 retenu pour une stratégie seulement s'il fait mieux en R par trade sur 2024-2025, 2026 et n° 31-100, sans perdre plus de 0,05 R sur 2020-2023, et si le portefeuille n'est pas moins bon sur 2026 ni sur les n° 31-100.
- **Sans garde-fou, positions illimitées** : T1 le rendrait acceptable seulement si la pire baisse ne dépasse 30 % sur aucune période **et** si le portefeuille fait mieux que le bot actuel (5 positions, sans T1) sur 2024-2025, 2026 et n° 31-100.

## Résultats

(à remplir après le lancement)
