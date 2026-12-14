# Les cassures refusées par un seul filtre : de bons trades ratés ?

Protocole écrit le 14/12/2026, **avant** le lancement de `study/filtres_refus.js`.

## Question

Capture du site (14/12, 17h08) : MIRA (volume × 6,9), AAVE (volume × 7,4) et NEAR (volume × 1,2) sont « déjà hors de la bande » sans trade. Leur 1re clôture hors bande a été refusée par un filtre, alors que le prix a bien continué. Impression : quand la clôture part trop loin de la bande, le bot ne déclenche pas, et ce seraient de bons trades.

Pour MIRA et AAVE, le refus vient très probablement de l'anti-épuisement (volume > 4 × la moyenne des 20 dernières bougies). Pour NEAR, du volume minimum (× 2), déjà retesté (docs/VOLUME_RETEST.md).

Déjà connu (docs/REFUSEES.md, 2020-2023) : les cassures refusées pour épuisement gagnent en moyenne dans leur sens (+0,19 R en 4h, +0,20 R en 1h), mais moins que les cassures acceptées (+0,31 R en 4h). L'anti-épuisement avait été choisi sur l'ancien système (docs/AUTOCRITIQUE_CASSURES.md). On le revérifie ici sur les réglages actuels, partie par partie, avec 2026 et les n° 31-100.

## Règles

- On enlève **un seul** filtre (ou une seule partie de filtre), tous les autres restent. Les trades ajoutés sont donc exactement les cassures refusées **par ce seul filtre**.
- Filtres testés :
  - l'anti-épuisement entier, puis chacune de ses 3 parties : bougie > 2,5 ATR, volume > 4 × la moyenne 20, mèche contre le trade > 30 % ;
  - la cassure franche (0,3 ATR au-delà de la bande 20 × 2) ;
  - les 2 parties de la vraie cassure : la bande cassée s'écarte, le prix à moins de 10 ATR de l'EMA 200.
- Les filtres sont recodés à l'identique du moteur. Contrôle : la ligne « bot » doit redonner les chiffres habituels (4h 2020-2023 : +0,31 R, 633 trades, +168 %).
- Stratégies du bot : 4h 65 × 2,9 ; 1h 260 × 2,9 ; 15 min 130 × 2,9. Mêmes stops et sorties. Frais OKX 0,1 % par côté + glissement. Portefeuille 10 000 $, risque 0,75 %, 5 positions, levier 3, wallet saver 10 %.
- Périodes : 2020-2023, 2024-2025, 2026 (top 30), n° 31-100 de 2024 à 2026.

## Critère, fixé d'avance

Enlever un filtre est retenu pour une unité de temps seulement si :

1. les trades qu'il refusait ont un R moyen **positif** sur 2024-2025, 2026 **et** n° 31-100 ;
2. le portefeuille sans ce filtre est **meilleur** sur ces trois périodes ;
3. le R moyen de l'ensemble ne baisse pas de plus de 0,03 R sur ces trois périodes.

S'il y en a plusieurs, on prend celui dont les trades ajoutés font le meilleur R sur 2020-2023. Pour le 15 min, il faut en plus que le résultat devienne positif. Avec 7 filtres et 3 unités de temps, un succès isolé peut être du hasard : il faudra le dire.

## Résultats

(à remplir après le lancement)
