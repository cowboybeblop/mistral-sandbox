# Compression puis cassure des bandes de Bollinger : quelle continuation ?

Archives Binance spot, 32 séries (ADAUSDT, ANKRUSDT, BNBUSDT, BTCUSDT, CELRUSDT, COTIUSDT, CTSIUSDT, DENTUSDT, ETHUSDT, HOTUSDT, IOSTUSDT, OGNUSDT, ONEUSDT, SKLUSDT, SOLUSDT, XRPUSDT). Petites cryptos (moins de 50 M$ par jour) : frais 0,1 % par côté ; grosses : 0,05 %. Script : `study/bollinger_compression_cassure.js`.

Chaque 1re clôture hors des bandes 20 × 2 est une cassure, classée selon l’étroitesse des bandes juste avant (rang de la largeur parmi les 250 dernières bougies). **1 R** = distance entre l’entrée (clôture de la cassure) et le stop initial (autre côté de la bougie de cassure + 0,5 ATR). « Avant le stop » : on mesure jusqu’où le prix est allé dans le sens de la cassure tant que le stop n’a pas été touché (50 bougies max).


## En bref

1. **En général, non : une compression suivie d’une cassure ne donne pas une continuation énorme.** Mesuré en pourcentage, le prix va même *moins* loin après une cassure de bandes serrées : environ 3,5 % avant le stop en médiane, contre 5,6 % pour une cassure de bandes larges (grosses cryptos 4h). Les très gros départs comme celui de ta capture existent, mais ils sont rares. Sur les grosses cryptos 4h, 3,7 % des cassures de bandes très serrées atteignent 10 R avant le stop, contre 2,4 % pour les cassures ordinaires. Comme le stop est plus serré, le même mouvement vaut un peu plus de R. C’est le seul avantage mécanique.
2. **Les gros départs ne viennent souvent pas juste après la compression « officielle ».** Sur les 16 plus fortes hausses des petites cryptos (+60 % en 5 bougies), le rang de la largeur juste avant le départ allait de 1 % à 100 %. Plusieurs sont précédées d’une fausse cassure dans l’autre sens. C’est le cas de COTI 4h le 27/07/2026 (+72 %) : compression détectée 66 bougies avant, fausse cassure vers le bas 4 bougies plus tard, puis nouvelle compression à 0 % (bougies −41 à −37) jamais signalée. L’ancienne liste ne gardait qu’un événement par compression et attendait que les bandes s’élargissent au-dessus de leur médiane avant d’en signaler une autre. Le logiciel propose maintenant aussi la liste de **chaque cassure faite pendant une compression**.
3. **La seule piste qui tient : les longues compressions sur les grosses cryptos en 4h.** On prend les cassures dont les bandes étaient sous le rang 20 % depuis au moins 20 bougies. Avec sortie à la moyenne, elles font +0,42 R avant juillet 2024 et +0,98 R après (t 2,8 et 3,0). En laissant courir : +0,61 puis +0,76 R. Le résultat reste positif avec 10 ou 30 bougies de durée minimale et sur 5 cryptos sur 6 (pas XRP). L’effet vient surtout des cassures **vers le haut** (+1,04 R) ; vers le bas, c’est presque nul (+0,10 R). Il reste peu de cas (111 après juillet 2024) et on a fait plusieurs essais : c’est une piste à confirmer, pas une certitude.
4. **Petites cryptos : rien.** En 4h, c’est à peu près nul ; en 1h, ça perd toujours (frais de 0,1 % par côté). « Laisser courir » sur les longues compressions en 4h est un peu positif (+0,2 à +0,3 R) mais jamais nettement après juillet 2024.
5. **Laisser courir ou sortir à la moyenne ?** Sur les grosses 4h en compression, laisser courir (stop suiveur 3 ATR) rapporte plus avant 2024 et autant après. Ailleurs, la différence est faible. L’objectif fixe de 3 R fait moins bien presque partout.

## Grosses cryptos, 4h

| Bandes juste avant la cassure | Cassures | Stop initial (médiane) | Va le plus loin avant le stop (médiane) | Atteint 3 R | Atteint 5 R | Atteint 10 R | Mouvement médian avant le stop | Sortie à la moyenne : avant 2024-07 → après | Laisser courir : avant → après | Objectif 3 R : avant → après |
|---|---|---|---|---|---|---|---|---|---|---|
| ≤ 5 % (très serrées) | 1032 | 3.0 % | 1.18 R | 23.9 % | 12.0 % | 3.7 % | 3.5 % | +0.26 R (t 3.0) → +0.04 R (t 0.3) | +0.41 R (t 3.4) → +0.09 R (t 0.8) | +0.15 R (t 2.4) → +0.03 R (t 0.4) |
| 5 à 10 % | 540 | 3.3 % | 0.99 R | 24.1 % | 14.3 % | 4.4 % | 3.8 % | +0.27 R (t 2.1) → +0.30 R (t 1.7) | +0.56 R (t 3.2) → +0.10 R (t 0.8) | +0.14 R (t 1.5) → +0.09 R (t 0.7) |
| 10 à 20 % | 883 | 3.4 % | 0.91 R | 21.9 % | 9.6 % | 2.6 % | 3.4 % | +0.13 R (t 1.8) → -0.14 R (t -1.8) | +0.11 R (t 1.3) → -0.06 R (t -0.5) | +0.12 R (t 1.8) → -0.08 R (t -0.8) |
| 20 à 50 % | 1720 | 3.9 % | 1.02 R | 20.3 % | 11.0 % | 2.6 % | 4.1 % | +0.19 R (t 2.8) → +0.04 R (t 0.5) | +0.29 R (t 3.4) → -0.01 R (t -0.2) | +0.05 R (t 1.1) → +0.03 R (t 0.5) |
| > 50 % (bandes larges, témoin) | 1671 | 5.2 % | 0.93 R | 21.4 % | 10.5 % | 2.4 % | 5.6 % | +0.08 R (t 1.4) → +0.26 R (t 2.9) | +0.06 R (t 1.0) → +0.23 R (t 2.5) | +0.02 R (t 0.4) → +0.25 R (t 3.5) |
| Longue compression (≥ 20 bougies sous 20 %) | 383 | 2.8 % | 1.21 R | 29.0 % | 16.7 % | 5.2 % | 3.6 % | +0.42 R (t 2.8) → +0.98 R (t 3.0) | +0.61 R (t 3.2) → +0.76 R (t 2.6) | +0.19 R (t 1.8) → +0.43 R (t 2.4) |

## Petites cryptos, 4h

| Bandes juste avant la cassure | Cassures | Stop initial (médiane) | Va le plus loin avant le stop (médiane) | Atteint 3 R | Atteint 5 R | Atteint 10 R | Mouvement médian avant le stop | Sortie à la moyenne : avant 2024-07 → après | Laisser courir : avant → après | Objectif 3 R : avant → après |
|---|---|---|---|---|---|---|---|---|---|---|
| ≤ 5 % (très serrées) | 1338 | 4.1 % | 1.18 R | 24.5 % | 13.5 % | 4.3 % | 4.8 % | +0.01 R (t 0.2) → +0.13 R (t 1.6) | +0.05 R (t 0.7) → +0.12 R (t 1.3) | +0.07 R (t 1.3) → +0.19 R (t 2.3) |
| 5 à 10 % | 786 | 4.7 % | 1.01 R | 23.2 % | 12.0 % | 3.7 % | 4.9 % | +0.05 R (t 0.5) → -0.06 R (t -0.6) | +0.05 R (t 0.4) → -0.02 R (t -0.2) | +0.05 R (t 0.6) → +0.06 R (t 0.6) |
| 10 à 20 % | 1388 | 5.0 % | 0.99 R | 23.2 % | 12.0 % | 3.3 % | 5.0 % | +0.01 R (t 0.1) → -0.02 R (t -0.3) | +0.22 R (t 1.7) → -0.10 R (t -1.4) | +0.10 R (t 1.7) → +0.00 R (t 0.0) |
| 20 à 50 % | 2731 | 5.5 % | 0.91 R | 20.4 % | 9.9 % | 2.6 % | 5.2 % | -0.05 R (t -1.2) → -0.08 R (t -1.7) | -0.02 R (t -0.4) → -0.13 R (t -2.5) | -0.02 R (t -0.6) → -0.01 R (t -0.2) |
| > 50 % (bandes larges, témoin) | 2681 | 7.4 % | 0.89 R | 18.4 % | 8.2 % | 2.1 % | 7.4 % | -0.12 R (t -3.1) → -0.20 R (t -4.7) | -0.12 R (t -2.5) → -0.19 R (t -3.9) | -0.05 R (t -1.2) → -0.02 R (t -0.3) |
| Longue compression (≥ 20 bougies sous 20 %) | 540 | 3.9 % | 1.31 R | 23.3 % | 14.4 % | 5.9 % | 4.9 % | +0.05 R (t 0.5) → +0.06 R (t 0.6) | +0.32 R (t 1.9) → +0.11 R (t 0.8) | -0.01 R (t -0.1) → +0.24 R (t 1.6) |

## Grosses cryptos, 1h

| Bandes juste avant la cassure | Cassures | Stop initial (médiane) | Va le plus loin avant le stop (médiane) | Atteint 3 R | Atteint 5 R | Atteint 10 R | Mouvement médian avant le stop | Sortie à la moyenne : avant 2024-07 → après | Laisser courir : avant → après | Objectif 3 R : avant → après |
|---|---|---|---|---|---|---|---|---|---|---|
| ≤ 5 % (très serrées) | 3490 | 1.4 % | 1.03 R | 23.2 % | 11.9 % | 3.6 % | 1.4 % | +0.07 R (t 1.7) → -0.02 R (t -0.4) | +0.12 R (t 2.3) → +0.03 R (t 0.4) | +0.03 R (t 0.8) → -0.02 R (t -0.3) |
| 5 à 10 % | 1993 | 1.5 % | 1.03 R | 22.2 % | 11.5 % | 3.1 % | 1.6 % | +0.04 R (t 0.8) → -0.04 R (t -0.6) | +0.04 R (t 0.7) → -0.02 R (t -0.3) | +0.03 R (t 0.7) → -0.01 R (t -0.2) |
| 10 à 20 % | 3437 | 1.6 % | 0.98 R | 19.8 % | 10.2 % | 2.6 % | 1.6 % | +0.01 R (t 0.3) → +0.13 R (t 1.6) | +0.02 R (t 0.3) → +0.14 R (t 1.9) | -0.08 R (t -2.4) → +0.00 R (t 0.0) |
| 20 à 50 % | 7349 | 1.8 % | 0.95 R | 18.8 % | 9.0 % | 1.9 % | 1.8 % | -0.07 R (t -2.7) → +0.04 R (t 1.0) | -0.08 R (t -2.8) → +0.07 R (t 1.5) | -0.07 R (t -3.3) → +0.00 R (t 0.1) |
| > 50 % (bandes larges, témoin) | 6559 | 2.4 % | 0.92 R | 18.3 % | 8.6 % | 1.9 % | 2.4 % | -0.03 R (t -1.2) → +0.01 R (t 0.4) | -0.03 R (t -1.2) → +0.08 R (t 1.7) | -0.04 R (t -1.9) → +0.06 R (t 1.7) |
| Longue compression (≥ 20 bougies sous 20 %) | 1825 | 1.2 % | 1.07 R | 23.1 % | 12.2 % | 3.8 % | 1.4 % | +0.13 R (t 1.9) → +0.10 R (t 1.0) | +0.10 R (t 1.2) → +0.03 R (t 0.2) | +0.02 R (t 0.3) → -0.14 R (t -2.0) |

## Petites cryptos, 1h

| Bandes juste avant la cassure | Cassures | Stop initial (médiane) | Va le plus loin avant le stop (médiane) | Atteint 3 R | Atteint 5 R | Atteint 10 R | Mouvement médian avant le stop | Sortie à la moyenne : avant 2024-07 → après | Laisser courir : avant → après | Objectif 3 R : avant → après |
|---|---|---|---|---|---|---|---|---|---|---|
| ≤ 5 % (très serrées) | 5681 | 2.1 % | 1.00 R | 22.6 % | 10.5 % | 2.2 % | 2.2 % | -0.16 R (t -6.2) → -0.06 R (t -1.6) | -0.17 R (t -5.6) → -0.03 R (t -0.7) | -0.07 R (t -2.4) → +0.01 R (t 0.2) |
| 5 à 10 % | 3197 | 2.3 % | 0.91 R | 21.0 % | 9.2 % | 2.1 % | 2.2 % | -0.11 R (t -2.8) → -0.23 R (t -4.6) | -0.13 R (t -3.2) → -0.21 R (t -3.4) | -0.01 R (t -0.4) → -0.16 R (t -3.4) |
| 10 à 20 % | 5179 | 2.4 % | 0.98 R | 20.6 % | 9.8 % | 2.3 % | 2.5 % | -0.09 R (t -3.2) → -0.19 R (t -5.5) | -0.14 R (t -4.9) → -0.14 R (t -3.1) | -0.03 R (t -1.0) → -0.09 R (t -2.3) |
| 20 à 50 % | 11132 | 2.7 % | 0.92 R | 18.5 % | 8.6 % | 2.1 % | 2.6 % | -0.17 R (t -8.8) → -0.07 R (t -2.0) | -0.19 R (t -8.5) → -0.05 R (t -1.4) | -0.13 R (t -7.1) → -0.09 R (t -3.4) |
| > 50 % (bandes larges, témoin) | 10582 | 3.6 % | 0.89 R | 17.7 % | 8.1 % | 1.9 % | 3.4 % | -0.17 R (t -9.2) → -0.08 R (t -2.5) | -0.21 R (t -10.7) → -0.07 R (t -2.0) | -0.11 R (t -5.9) → -0.05 R (t -1.9) |
| Longue compression (≥ 20 bougies sous 20 %) | 2327 | 2.0 % | 0.98 R | 22.6 % | 9.9 % | 2.0 % | 2.0 % | -0.15 R (t -3.2) → -0.15 R (t -2.4) | -0.25 R (t -5.9) → -0.17 R (t -2.4) | -0.06 R (t -1.5) → -0.09 R (t -1.4) |

## Robustesse : durée de la compression avant la cassure

*Cassures dont les bandes étaient sous le rang 20 % depuis au moins d bougies. Sortie à la moyenne des bandes et « laisser courir » ; avant juillet 2024 → après (t, nombre).*

| Groupe | d ≥ 0 | d ≥ 10 | d ≥ 20 | d ≥ 30 | d ≥ 40 |
|---|---|---|---|---|---|
| grosses 4h, sortie moyenne | +0.22 (t 4.1, 1666) → +0.03 (t 0.4, 789) | +0.40 (t 4.3, 695) → +0.21 (t 1.6, 302) | +0.42 (t 2.8, 272) → +0.98 (t 3.0, 111) | +0.26 (t 1.4, 88) → +1.69 (t 2.8, 43) | +0.28 (t 0.8, 37) → +2.04 (t 1.9, 16) |
| grosses 4h, sortie courir | +0.33 (t 4.8, 1666) → +0.04 (t 0.5, 789) | +0.64 (t 5.1, 695) → +0.13 (t 0.9, 302) | +0.61 (t 3.2, 272) → +0.76 (t 2.6, 111) | +0.33 (t 1.2, 88) → +1.24 (t 2.6, 43) | +0.59 (t 1.1, 37) → +1.39 (t 1.9, 16) |
| petites 4h, sortie moyenne | +0.02 (t 0.5, 2277) → +0.02 (t 0.5, 1235) | +0.04 (t 0.6, 1005) → +0.14 (t 1.8, 508) | +0.05 (t 0.5, 394) → +0.06 (t 0.6, 146) | +0.27 (t 1.4, 149) → +0.05 (t 0.2, 51) | +0.29 (t 0.8, 56) → +0.18 (t 0.5, 24) |
| petites 4h, sortie courir | +0.12 (t 1.8, 2277) → -0.01 (t -0.1, 1235) | +0.22 (t 2.3, 1005) → +0.18 (t 1.9, 508) | +0.32 (t 1.9, 394) → +0.11 (t 0.8, 146) | +0.50 (t 1.5, 149) → +0.40 (t 1.3, 51) | +0.16 (t 0.5, 56) → +0.44 (t 1.1, 24) |
| grosses 1h, sortie moyenne | +0.04 (t 1.6, 5961) → +0.04 (t 0.8, 2959) | +0.10 (t 2.4, 2613) → +0.01 (t 0.2, 1294) | +0.13 (t 1.9, 1209) → +0.10 (t 1.0, 616) | +0.31 (t 3.1, 547) → +0.19 (t 1.0, 254) | +0.08 (t 0.6, 207) → +0.24 (t 0.8, 92) |
| grosses 1h, sortie courir | +0.07 (t 2.1, 5961) → +0.06 (t 1.4, 2959) | +0.12 (t 2.4, 2613) → +0.03 (t 0.4, 1294) | +0.10 (t 1.2, 1209) → +0.03 (t 0.2, 616) | +0.17 (t 1.6, 547) → +0.21 (t 1.0, 254) | -0.05 (t -0.3, 207) → +0.36 (t 1.0, 92) |
| petites 1h, sortie moyenne | -0.12 (t -7.1, 9031) → -0.15 (t -6.3, 5026) | -0.14 (t -5.1, 3907) → -0.11 (t -2.9, 2005) | -0.15 (t -3.2, 1609) → -0.15 (t -2.4, 718) | -0.10 (t -1.2, 641) → -0.12 (t -1.1, 277) | -0.25 (t -3.4, 236) → -0.25 (t -1.4, 83) |
| petites 1h, sortie courir | -0.15 (t -8.1, 9031) → -0.11 (t -3.9, 5026) | -0.18 (t -6.5, 3907) → -0.13 (t -3.0, 2005) | -0.25 (t -5.9, 1609) → -0.17 (t -2.4, 718) | -0.24 (t -4.1, 641) → -0.14 (t -1.0, 277) | -0.23 (t -2.8, 236) → -0.26 (t -1.5, 83) |

**Grosses cryptos 4h, longue compression (≥ 20 bougies), sortie à la moyenne, par crypto :** ADAUSDT +0.96 (t 1.8, 52) · BNBUSDT +0.22 (t 0.9, 65) · BTCUSDT +0.67 (t 2.1, 78) · ETHUSDT +0.86 (t 2.6, 71) · SOLUSDT +0.99 (t 2.0, 52) · XRPUSDT -0.10 (t -0.6, 65). **Par sens :** cassures vers le haut +1.04 (t 4.0, 196), vers le bas +0.10 (t 1.0, 187).
