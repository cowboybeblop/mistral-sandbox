# Reconnaître une fausse cassure au moment d’entrer

Suite de `ENTREE_INTRABOUGIE.md`. Règle testée : **on entre dès qu’une bougie 5 min clôture au-delà du seuil SEULEMENT si la condition est vraie ; sinon on attend la clôture comme le bot actuel.** Stratégies du bot (★ 4h et ★ 1h, tous les filtres), BTC + top 30 de chaque année, **2020 → novembre 2026**, bougies 5 min Binance (103 cryptos), frais OKX. Script : `study/fausses_cassures.js`.

**Garde-fous :** 7 hypothèses écrites avant les tests, seuils ronds jamais ajustés. Une règle est retenue seulement si, **comparée à l’entrée à la clôture**, le total de R est meilleur **au moins 5 années sur 6** (2020-2025) **et** pour les deux groupes (BTC + top 10, n° 11 à 30). **2026 = test final**, regardé une seule fois.

## En bref

**Aucune règle ne fait mieux que l’entrée à la clôture sur le test final 2026. On garde la clôture.**

- **4h : aucune des 7 règles n’est retenue.** Entrer tôt rapportait plus en 2020-2022, puis moins en 2023-2025 : les fausses cassures sont devenues plus fréquentes. Le meilleur tri est « dépassement ≥ 0,5 ATR ». Il élimine 85 % des fausses cassures (186 au lieu de 1186), mais aussi beaucoup de bonnes entrées, et ne fait mieux que 3 années sur 6.
- **1h : 3 règles passent la sélection.** Ce sont « moitié de l’heure écoulée », « BTC dans le même sens » et « bougie 5 min forte ». Mais elles passent surtout parce qu’entrer tôt, même sans condition, faisait déjà mieux que la clôture en 2020-2025 (+492 % contre +294 % pour le portefeuille, baisse 21 % contre 16 %). Comparées à « sans condition », elles ne font mieux que 3 années sur 6.
- **Test final 2026 (1h) :**
  - entrer tôt rapporte plus de R au total (+86 à +96 R contre +67 R) ;
  - mais le portefeuille fait au mieux autant : +57 % pour « moitié écoulée » contre +58 % à la clôture ;
  - et la pire baisse est plus forte : 10 à 16 % contre 7 %.
  Les trades en plus occupent les 5 places du portefeuille, avec une moyenne par trade presque divisée par deux.
- Les filtres simples (volume, BTC, force de la bougie 5 min, approche, pic de volume) ne reconnaissent pas une fausse cassure de façon fiable au moment d’entrer.

## Stratégie 4h

Total de R par année (2026 masqué pendant la sélection) :

| Règle | Trades 2020-25 | dont entrés tôt | dont fausses cassures | Moyenne | 2020 | 2021 | 2022 | 2023 | 2024 | 2025 | Années meilleures | BTC + top 10 | n° 11-30 | Portefeuille 2020-2025 | Retenue ? |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Entrée à la clôture (bot actuel) | 940 | 0 | 0 | +0.32 | +78 | +38 | +36 | +46 | +20 | +82 | — | +122 | +177 | +309 % · baisse 17 % | — |
| Entrée dès 5 min, sans condition | 2692 | 2646 | 1186 | +0.14 | +120 | +96 | +65 | -4 | +2 | +105 | 4/6 | +150 | +234 | +422 % · baisse 28 % | — |
| H1 dépassement ≥ 0,5 ATR | 1685 | 1141 | 186 | +0.19 | +80 | +41 | +30 | +8 | +69 | +94 | 4/6 | +112 | +210 | +287 % · baisse 30 % | non |
| H2 volume de la bougie déjà ≥ 1 bougie moyenne | 2413 | 2338 | 928 | +0.16 | +114 | +104 | +50 | +3 | +14 | +104 | 4/6 | +146 | +243 | +547 % · baisse 25 % | non |
| H3 moitié de la bougie écoulée | 2219 | 2169 | 830 | +0.18 | +139 | +93 | +59 | +14 | -4 | +93 | 4/6 | +168 | +226 | +404 % · baisse 26 % | non |
| H4 BTC dans le même sens | 2500 | 2389 | 1043 | +0.13 | +99 | +53 | +77 | +5 | +12 | +89 | 4/6 | +129 | +206 | +277 % · baisse 27 % | non |
| H5 bougie 5 min forte (clôture dans les 30 % de son extrême) | 2601 | 2542 | 1099 | +0.15 | +114 | +86 | +65 | -0 | +8 | +105 | 4/6 | +141 | +237 | +403 % · baisse 29 % | non |
| H6 pic de volume 5 min ≥ 3 × | 2022 | 1651 | 616 | +0.17 | +98 | +67 | +42 | +14 | +14 | +108 | 4/6 | +109 | +235 | +225 % · baisse 26 % | non |
| H7 approche : clôture précédente à moins de 1 ATR de la bande | 2249 | 1982 | 886 | +0.15 | +74 | +64 | +48 | +6 | +36 | +109 | 4/6 | +173 | +165 | +311 % · baisse 30 % | non |

## Stratégie 1h

Total de R par année (2026 masqué pendant la sélection) :

| Règle | Trades 2020-25 | dont entrés tôt | dont fausses cassures | Moyenne | 2020 | 2021 | 2022 | 2023 | 2024 | 2025 | Années meilleures | BTC + top 10 | n° 11-30 | Portefeuille 2020-2025 | Retenue ? |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Entrée à la clôture (bot actuel) | 530 | 0 | 0 | +0.46 | +23 | +52 | +90 | +38 | +6 | +34 | — | +102 | +142 | +294 % · baisse 16 % | — |
| Entrée dès 5 min, sans condition | 1319 | 1160 | 339 | +0.26 | +49 | +50 | +104 | +89 | +10 | +41 | 5/6 | +167 | +176 | +492 % · baisse 21 % | — |
| H1 dépassement ≥ 0,5 ATR | 1001 | 670 | 88 | +0.26 | +16 | +58 | +82 | +66 | -0 | +40 | 3/6 | +132 | +130 | +286 % · baisse 24 % | non |
| H2 volume de la bougie déjà ≥ 1 bougie moyenne | 1319 | 1160 | 339 | +0.26 | +49 | +50 | +104 | +89 | +10 | +41 | 5/6 | +167 | +176 | +492 % · baisse 21 % | **oui** |
| H3 moitié de la bougie écoulée | 1183 | 1023 | 277 | +0.29 | +39 | +63 | +108 | +69 | +8 | +52 | 6/6 | +165 | +174 | +433 % · baisse 21 % | **oui** |
| H4 BTC dans le même sens | 1169 | 954 | 272 | +0.30 | +39 | +63 | +118 | +79 | +21 | +31 | 5/6 | +150 | +201 | +541 % · baisse 21 % | **oui** |
| H5 bougie 5 min forte (clôture dans les 30 % de son extrême) | 1166 | 930 | 251 | +0.28 | +26 | +61 | +97 | +90 | +16 | +37 | 6/6 | +155 | +171 | +457 % · baisse 20 % | **oui** |
| H6 pic de volume 5 min ≥ 3 × | 784 | 340 | 89 | +0.38 | +29 | +45 | +92 | +95 | +7 | +33 | 4/6 | +131 | +170 | +397 % · baisse 23 % | non |
| H7 approche : clôture précédente à moins de 1 ATR de la bande | 995 | 695 | 165 | +0.25 | +27 | +55 | +71 | +42 | -0 | +52 | 4/6 | +129 | +118 | +260 % · baisse 21 % | non |

## Test final 2026 (regardé une seule fois)

**4h** : aucune règle retenue, rien à tester en 2026. Pour mémoire, 2026 : clôture +80 R (+60 % · baisse 7 %) ; entrée dès 5 min sans condition +123 R (+54 % · baisse 23 %).

**1h** : H2 donne exactement les mêmes trades que « sans condition » (le filtre volume ×2 de la 1h l’impose déjà) : écartée.

**Stratégie 1h**

| Règle | Trades 2026 | Gagnants | Moyenne | Total R | Portefeuille 2026 | Portefeuille 2020 → nov. 2026 |
|---|---|---|---|---|---|---|
| Entrée à la clôture (bot actuel) | 93 | 46 % | +0.73 | +67 | +58 % · baisse 7 % | +475 % · baisse 16 % |
| Entrée dès 5 min, sans condition | 235 | 36 % | +0.39 | +92 | +48 % · baisse 16 % | +685 % · baisse 21 % |
| H3 moitié de la bougie écoulée | 213 | 38 % | +0.45 | +96 | +57 % · baisse 12 % | +646 % · baisse 21 % |
| H4 BTC dans le même sens | 217 | 37 % | +0.40 | +86 | +41 % · baisse 13 % | +725 % · baisse 21 % |
| H5 bougie 5 min forte (clôture dans les 30 % de son extrême) | 207 | 37 % | +0.45 | +92 | +50 % · baisse 16 % | +651 % · baisse 20 % |
| Combinaison : H3 + H4 + H5 | 172 | 40 % | +0.50 | +87 | +46 % · baisse 10 % | +633 % · baisse 20 % |

