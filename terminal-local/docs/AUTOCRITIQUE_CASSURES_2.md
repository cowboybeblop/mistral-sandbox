# Deuxième boucle d’autocritique des cassures (100 réussis / 100 ratés)

Stratégie : 65 × 2,9 avec « cassure franche » + « anti-épuisement ». Trades regardés : juillet 2024 → décembre 2025. Règles testées filtre appliqué à l’entrée (comme le bot), BTC + top 30, frais OKX. Portefeuille : risque 0,75 %, 5 positions, levier 3, 10 000 $ au départ de chaque période. Script : `study/autocritique2_test.js`.

## Ce que montrent les 200 graphiques

- **Gagnants (100) :**
  - presque tous cassent un **range plat**, avec des bandes 65 × 2,9 horizontales ou déjà en train de s’ouvrir, et un prix proche de l’EMA 200 ;
  - ils arrivent souvent **en grappes** : beaucoup de cryptos cassent ensemble le même jour (3-4 juillet 2024, novembre 2024, 22-23 avril 2025, 9-10 juillet 2025, 10 et 30 octobre 2025) ;
  - presque tous sortent à la limite de 40 bougies.
- **Perdants (100) :** trois cas nouveaux.
  - **H6, fausse cassure par resserrement :** ce n’est pas le prix qui monte, c’est la bande qui descend vers lui, après un gros mouvement passé (P1-P4, P17, P19, P21, P22, P41, P53, P58, P74, P86, P88). Le stop tombe en 1 à 3 bougies.
  - **H7, trop loin de la tendance :** achats très au-dessus de l’EMA 200 après une longue montée, ventes très en dessous après une longue chute (P23, P25-P29, P38-P40, P64-P66, P75-P77, P81-P83).
  - **H8, grappes perdantes :** il y a aussi des grappes de perdants (10, 19 et 20 décembre 2024, 24 février 2025, 30 octobre 2025). Le « tout le marché casse ensemble » ne suffit donc pas.

## Ce qui tient sur les périodes non regardées

- **H6 tient, et H7 aussi s’il est assoupli à 10 ATR.** Ensemble, ils forment le filtre « vraie cassure » :
  - **par trade :** +0,25 → +0,27 R avant juillet 2024, +0,12 → +0,20 R sur la période regardée, +0,54 → +0,53 R en 2026 (stable) ;
  - **en portefeuille depuis juillet 2024 :** +119 % → **+140 %**, avec une pire baisse de 27 % → **24 %**.
- **H8, la grappe, ne tient pas :** elle aide en 2026 mais nuit sur la période regardée. Les cassures isolées font l’inverse. C’est le hasard du marché, pas une règle.
- **H9 (prix qui longeait déjà la bande) et H10 (BTC dans le même sens) sont incohérents.** Ils améliorent une période et en dégradent une autre, et réduisent le portefeuille.

**Adopté dans le logiciel :** case « vraie cassure », activée dans la stratégie ★ conseillée, avec « cassure franche » et « anti-épuisement ».

| Règle | Avant juillet 2024 (non regardé) | Juillet 2024 → déc. 2025 (regardé) | 2026 (non regardé) | Portefeuille juillet 2024 → nov. 2026 | Portefeuille 2026 |
|---|---|---|---|---|---|
| Base (cassure franche + anti-épuisement) | +0.25 <small>(t 2.8, 970)</small> | +0.12 <small>(t 0.9, 318)</small> | +0.54 <small>(t 3.1, 185)</small> | +119 % · baisse 27 % | +64 % · baisse 8 % |
| H6 : la bande 65 ne se resserre pas contre le trade (pente sur 5 b. ≥ 0) | +0.27 <small>(t 2.9, 917)</small> | +0.17 <small>(t 1.2, 295)</small> | +0.52 <small>(t 2.8, 163)</small> | +134 % · baisse 26 % | +64 % · baisse 7 % |
| H6 bis : la bande 65 s’écarte déjà dans le sens du trade (> 0,5 ATR sur 5 b.) | +0.26 <small>(t 2.8, 702)</small> | +0.08 <small>(t 0.6, 226)</small> | +0.57 <small>(t 2.7, 112)</small> | +80 % · baisse 21 % | +52 % · baisse 8 % |
| H7 : prix à moins de 6 ATR de l’EMA 200 | +0.16 <small>(t 1.4, 649)</small> | +0.27 <small>(t 1.4, 213)</small> | +0.45 <small>(t 2.3, 138)</small> | +112 % · baisse 20 % | +51 % · baisse 9 % |
| H7 bis : prix à moins de 10 ATR de l’EMA 200 | +0.25 <small>(t 2.7, 933)</small> | +0.15 <small>(t 1.1, 308)</small> | +0.54 <small>(t 3.1, 183)</small> | +126 % · baisse 25 % | +65 % · baisse 8 % |
| H8 : au moins 2 autres cryptos cassent dans le même sens (3 bougies) | +0.25 <small>(t 2.3, 684)</small> | -0.03 <small>(t -0.3, 240)</small> | +0.80 <small>(t 3.5, 114)</small> | +68 % · baisse 29 % | +63 % · baisse 7 % |
| H8 bis : au moins 5 autres cryptos cassent dans le même sens | +0.11 <small>(t 1.2, 416)</small> | +0.04 <small>(t 0.2, 170)</small> | +1.00 <small>(t 3.5, 84)</small> | +70 % · baisse 22 % | +51 % · baisse 6 % |
| H8 ter : cassure isolée (aucune autre crypto) | +0.24 <small>(t 1.2, 169)</small> | +0.83 <small>(t 1.5, 56)</small> | -0.01 <small>(t -0.0, 43)</small> | +33 % · baisse 10 % | -1 % · baisse 7 % |
| H9 : le prix ne longeait pas déjà la bande 20 × 2 (≤ 3 clôtures dehors sur 20 b.) | +0.29 <small>(t 2.3, 534)</small> | +0.22 <small>(t 1.1, 178)</small> | +0.35 <small>(t 1.8, 125)</small> | +55 % · baisse 27 % | +25 % · baisse 14 % |
| H10 : BTC du même côté de son EMA 200 | +0.32 <small>(t 3.2, 837)</small> | +0.08 <small>(t 0.6, 266)</small> | +0.66 <small>(t 3.2, 149)</small> | +81 % · baisse 23 % | +56 % · baisse 8 % |
| **H6 + H7 bis** | +0.27 <small>(t 2.8, 880)</small> | +0.20 <small>(t 1.4, 285)</small> | +0.53 <small>(t 2.8, 161)</small> | +140 % · baisse 24 % | +64 % · baisse 7 % |
