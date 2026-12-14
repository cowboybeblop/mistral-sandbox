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

Lancé le 14/12/2026. Chaque case : R moyen par trade (t hebdo) · trades · portefeuille (pire baisse), puis pour les modes concernés les trades rattrapés et les « fausses cassures » (entrée en direct sur une bougie qui s'est refermée dans la bande). Le mode « clôture (bot) » recalculé sur les bougies 5 min regroupées redonne à peu près les chiffres habituels (4h 2020-2023 : +0,29 R au lieu de +0,31 R, quelques cryptos ayant moins d'historique en 5 min).

### 4h (65 × 2.9)

| Mode | 2020-2023 | 2024-2025 | n° 31-100 (2024-2026) |
|---|---|---|---|
| clôture (bot) | +0.29 R (t 1.7) · 609 · +144 % (17 %) | +0.35 R (t 1.5) · 307 · +91 % (19 %) | -0.03 R (t -0.4) · 916 · +25 % (18 %) |
| clôture + rattrapage 4 b. | +0.19 R (t 1.1) · 948 · +105 % (25 %) · rattrapés 340 à +0.00 R | +0.29 R (t 1.4) · 465 · +116 % (25 %) · rattrapés 158 à +0.19 R | +0.01 R (t 0.1) · 1363 · +3 % (24 %) · rattrapés 447 à +0.11 R |
| direct | +0.11 R (t 0.9) · 1636 · +143 % (31 %) · fausses cassures 728 (44 %) à -0.40 R | +0.15 R (t 0.8) · 803 · +81 % (28 %) · fausses cassures 357 (44 %) à -0.20 R | -0.04 R (t -0.4) · 2389 · -54 % (56 %) · fausses cassures 1107 (46 %) à -0.38 R |
| direct + rattrapage 4 b. | +0.12 R (t 0.9) · 2178 · +103 % (33 %) · rattrapés 544 à +0.13 R · fausses cassures 879 (40 %) à -0.45 R | +0.12 R (t 0.7) · 1027 · +55 % (36 %) · rattrapés 224 à +0.01 R · fausses cassures 416 (41 %) à -0.26 R | -0.04 R (t -0.4) · 3109 · -63 % (65 %) · rattrapés 720 à -0.04 R · fausses cassures 1305 (42 %) à -0.46 R |

### 1h (260 × 2.9)

| Mode | 2020-2023 | 2024-2025 | n° 31-100 (2024-2026) |
|---|---|---|---|
| clôture (bot) | +0.57 R (t 2.4) · 349 · +245 % (15 %) | +0.21 R (t 0.8) · 178 · +22 % (16 %) | +0.11 R (t 0.8) · 633 · +37 % (24 %) |
| clôture + rattrapage 4 b. | +0.37 R (t 2.1) · 618 · +222 % (22 %) · rattrapés 270 à +0.11 R | +0.20 R (t 0.9) · 303 · +31 % (18 %) · rattrapés 125 à +0.17 R | +0.11 R (t 1.0) · 1051 · +88 % (23 %) · rattrapés 418 à +0.11 R |
| direct | +0.27 R (t 2.0) · 682 · +200 % (16 %) · fausses cassures 159 (23 %) à -0.24 R | +0.18 R (t 0.9) · 378 · +28 % (23 %) · fausses cassures 105 (28 %) à -0.10 R | -0.01 R (t -0.1) · 1298 · +6 % (28 %) · fausses cassures 319 (25 %) à -0.44 R |
| direct + rattrapage 4 b. | +0.20 R (t 1.6) · 1126 · +207 % (21 %) · rattrapés 445 à +0.08 R · fausses cassures 175 (16 %) à -0.30 R | +0.21 R (t 1.0) · 567 · +44 % (21 %) · rattrapés 189 à +0.27 R · fausses cassures 112 (20 %) à -0.01 R | -0.01 R (t -0.1) · 1997 · -38 % (41 %) · rattrapés 699 à +0.00 R · fausses cassures 373 (19 %) à -0.42 R |

### 15m (130 × 2.9)

| Mode | 2020-2023 | 2024-2025 | n° 31-100 (2024-2026) |
|---|---|---|---|
| clôture (bot) | -0.04 R (t -1.1) · 4536 · +18 % (48 %) | -0.02 R (t -0.2) · 2671 · -52 % (52 %) | -0.08 R (t -1.9) · 7357 · -77 % (77 %) |
| clôture + rattrapage 4 b. | -0.04 R (t -1.1) · 7883 · +4 % (55 %) · rattrapés 3461 à -0.04 R | -0.04 R (t -0.7) · 4135 · -55 % (56 %) · rattrapés 1497 à -0.09 R | -0.08 R (t -2.0) · 11960 · -78 % (79 %) · rattrapés 4721 à -0.08 R |
| direct | -0.05 R (t -1.4) · 5853 · -1 % (53 %) · fausses cassures 787 (13 %) à -0.33 R | -0.04 R (t -0.6) · 3471 · -45 % (45 %) · fausses cassures 427 (12 %) à -0.27 R | -0.06 R (t -1.4) · 9561 · -82 % (83 %) · fausses cassures 1203 (13 %) à -0.36 R |
| direct + rattrapage 4 b. | -0.04 R (t -1.3) · 10166 · -3 % (55 %) · rattrapés 4477 à -0.04 R · fausses cassures 893 (9 %) à -0.32 R | -0.05 R (t -0.9) · 5363 · -50 % (53 %) · rattrapés 1960 à -0.09 R · fausses cassures 475 (9 %) à -0.31 R | -0.08 R (t -1.9) · 15626 · -84 % (84 %) · rattrapés 6276 à -0.12 R · fausses cassures 1405 (9 %) à -0.39 R |

## Verdict

**Aucun mode ne remplace l'entrée à la clôture, sur aucune unité de temps. Le bot ne change pas.**

- **Entrer en direct est nettement moins bon qu'attendre la clôture.** En 4h, le direct prend 2,7 fois plus de trades, mais 44 % d'entre eux sont de fausses cassures : la bougie dépasse le seuil en cours de route puis se referme dans la bande. Elles perdent −0,20 à −0,40 R chacune. Le R par trade tombe de +0,29 à +0,11 R (2020-2023) et de +0,35 à +0,15 R (2024-2025). Sur les n° 31-100, le portefeuille passe de +25 % à −54 %. En 1h, même chose en moins fort (23-28 % de fausses cassures). **Attendre la clôture est en soi un filtre qui rapporte.**
- **Le rattrapage n'est pas meilleur en direct.** Les trades rattrapés font +0,13 / +0,01 / −0,04 R en 4h, +0,08 / +0,27 / +0,00 R en 1h, −0,04 / −0,09 / −0,12 R en 15 min. C'est du même ordre qu'à la clôture (docs/CASSURE_RETARDEE.md) : faible en 4h et 1h, perdant en 15 min.
- **15 min** : les quatre modes perdent partout. Le direct y fait moins de fausses cassures (13 %) parce que la bougie est courte, mais il ne rend pas le 15 min gagnant.
