# Cassure du bot : entrée à la clôture ou en direct, avec ou sans rattrapage

Protocole écrit le 14/12/2026, **avant** le lancement de `study/cassure_live.js`.

## Question

docs/CASSURE_RETARDEE.md a montré qu'en entrant **à la clôture**, rattraper une 1re cassure ratée (entrer sur une bougie suivante) est mauvais en 15 min et en 1h, et faible en 4h. Qu'en est-il **en direct**, si l'on entre dès que le prix franchit le seuil pendant la bougie, sans attendre sa clôture ?

## Règles

Données : bougies 5 min de Binance, regroupées en 15 min, 1h et 4h. Les quatre modes sont calculés sur les mêmes bougies.

1. **Clôture (bot)** : la règle actuelle, avec le moteur du bot. Seule la 1re clôture hors de la bande compte.
2. **Clôture + rattrapage** : comme docs/CASSURE_RETARDEE.md, jusqu'à 4 bougies après la sortie de la bande.
3. **Direct** : toutes les 5 minutes, on recalcule la bougie en cours avec le prix du moment comme clôture provisoire. Ce calcul porte sur les bandes, la bande 20 × 2, l'EMA 200, la taille, la mèche et le volume de la bougie jusque-là. L'ATR est celui de la bougie précédente. On entre au 1er prix qui passe **tous** les filtres du bot (cassure franche, tendance, vraie cassure, anti-épuisement, volume, première cassure), **si la bougie précédente a clôturé dans la bande**. Stop : de l'autre côté de la bougie jusque-là, à la même distance en ATR que le bot. Si la bougie se referme ensuite dans la bande, la position reste ouverte : c'est le risque du direct (« fausse cassure », compté à part).
4. **Direct + rattrapage** : comme 3, mais une bougie suivante peut encore donner l'entrée en direct, jusqu'à 4 bougies après une 1re clôture hors bande sans entrée.

Pour les quatre modes : une seule entrée par sortie de bande et une seule position à la fois par crypto. Sorties du bot : stop touché, ou clôture de l'autre côté de la moyenne, ou durée max. Le stop est aussi surveillé sur le reste de la bougie d'entrée en direct. Mêmes réglages que le bot : 4h 65 × 2,9 ; 1h 260 × 2,9 ; 15 min 130 × 2,9. Frais OKX 0,1 % par côté + glissement. Portefeuille 10 000 $, risque 0,75 %, 5 positions, levier 3.

Périodes : 2020-2023 et 2024-2025 (top 30), n° 31-100 de 2024 à 2026. Il n'y a pas de bougies 5 min du top 30 pour 2026.

Limite : le bot actuel passe toutes les 15 minutes. Le direct « toutes les 5 minutes » est donc un peu plus rapide que ce qu'il pourrait faire.

## Critère, fixé d'avance

Pour chaque unité de temps, un mode remplace « clôture (bot) » seulement s'il fait **mieux en R par trade et en portefeuille sur 2024-2025 et sur les n° 31-100**, sans perdre plus de 0,05 R sur 2020-2023. S'il y en a plusieurs, on prend le meilleur R sur 2024-2025. Pour le 15 min, il faut en plus que le résultat devienne positif.

## Résultats

(à remplir après le lancement)
