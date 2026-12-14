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

(à remplir après le lancement)
