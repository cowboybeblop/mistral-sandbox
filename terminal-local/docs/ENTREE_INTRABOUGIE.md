# Entrer pendant la bougie au lieu d’attendre sa clôture ?

Question : le bot entre à la **clôture** de la bougie qui casse la bande. Peut-on entrer **dès que le prix passe** la bande, ou après **5, 10, 30 minutes** au-delà ?

Variante « + sortie si non confirmé » : on entre tôt, mais si à la clôture la bougie ne donne pas le signal (revenue dans la bande ou un filtre refuse), on sort à la clôture.

Méthode : stratégies du bot (★ 4h et ★ 1h, tous les filtres), BTC + top 30 de chaque année, **juillet 2024 → novembre 2026**, bougies **5 minutes** Binance (58 cryptos), frais OKX. Toutes les 5 minutes, les bandes, l’ATR, l’EMA 200 et les filtres sont recalculés avec la bougie en cours, comme un bot en direct le verrait. « 5 min » = entrée à la première clôture 5 min au-delà du seuil ; « 10 min » = 2 clôtures 5 min de suite ; etc. Si le signal n’apparaît qu’à la clôture, on entre à la clôture. Gestion identique ensuite (le stop est vérifié dès la bougie d’entrée, en 5 min). Portefeuille : 10 000 $, risque 0,75 %, 5 positions, levier 3, wallet saver 10 %. Script : `study/entree_intrabougie.js`.

## En bref

**On garde l’entrée à la clôture.** Entrer plus tôt ne rapporte pas plus, et ça augmente la pire baisse.

- **Sur les vraies cassures, entrer tôt aide un peu.** En 4h, entrer dès la première clôture 5 min au-delà de la bande, c’est en moyenne 90 min plus tôt et un prix meilleur de 0,8 %. Sur ces trades-là, ça rapporte +0,22 R par trade.
- **Mais ça ajoute beaucoup de fausses cassures.** Le prix passe la bande puis revient dedans avant la clôture, ou bien la bougie finit trop grande ou avec une grosse mèche, et les filtres l’auraient refusée. En 4h « 5 min », on passe de 391 à 1059 trades, dont 447 revenus dans la bande à la clôture, qui perdent en moyenne −0,31 R.
- **Bilan sur le portefeuille :**
  - 4h : +138 % en entrant à la clôture, contre +77 % à 5 min et +114 % après 1 h au-delà.
  - 1h : +81 % à la clôture, contre +90 % à 10 min, mais avec une pire baisse de 23 % au lieu de 16 %, et une moyenne par trade plus faible. Ce n’est pas un vrai gain.
- **Sortir si la clôture ne confirme pas le signal ne sauve pas l’idée.** Ces sorties coûtent des frais, et le marché se rouvre à de nouvelles fausses entrées.
- **En 1h, le filtre volume (×2) n’est presque jamais rempli avant la fin de la bougie.** Les entrées anticipées ne gagnent que 6 à 11 min.

Les filtres (taille de bougie, mèche, volume, cassure franche) ont besoin de la bougie complète. C’est justement attendre la clôture qui les rend efficaces.

## Stratégie 4h

Contrôle : la variante « clôture » redonne 391 des 391 trades du moteur du logiciel (391 au total).

| Entrée | Trades | Gagnants | Moyenne par trade | dont 2024-2025 | dont 2026 | Entrées « fausses » (revenues dans la bande à la clôture) | leur moyenne | Portefeuille juil. 2024 → nov. 2026 |
|---|---|---|---|---|---|---|---|---|
| clôture | 391 | 41 % | **+0.40 R** | +0.30 | +0.58 | 0 (0 %) | — | **+138 %** · baisse 20 % |
| 5 min | 1059 | 33 % | **+0.17 R** | +0.08 | +0.31 | 447 (42 %) | -0.31 | **+77 %** · baisse 31 % |
| 10 min | 894 | 33 % | **+0.18 R** | +0.09 | +0.33 | 314 (35 %) | -0.40 | **+82 %** · baisse 27 % |
| 30 min | 621 | 37 % | **+0.25 R** | +0.20 | +0.32 | 106 (17 %) | -0.21 | **+98 %** · baisse 22 % |
| 1 h | 477 | 40 % | **+0.32 R** | +0.21 | +0.52 | 23 (5 %) | -0.29 | **+114 %** · baisse 21 % |
| 5 min + sortie si non confirmé | 1283 | 30 % | **+0.11 R** | +0.09 | +0.14 | 540 (42 %) | -0.45 | **+72 %** · baisse 34 % |
| 10 min + sortie si non confirmé | 1028 | 31 % | **+0.13 R** | +0.10 | +0.19 | 360 (35 %) | -0.45 | **+88 %** · baisse 29 % |
| 30 min + sortie si non confirmé | 656 | 34 % | **+0.22 R** | +0.17 | +0.30 | 117 (18 %) | -0.43 | **+113 %** · baisse 22 % |

**Sur les signaux communs** (le trade existe aussi en entrant à la clôture) : combien rapporte le fait d’entrer plus tôt ?

| Entrée | Signaux communs | Entrée en moyenne plus tôt de | Prix d’entrée meilleur de | Stop plus serré ? | Moyenne par trade (variante) | Moyenne par trade (clôture) | Gain par trade (R) |
|---|---|---|---|---|---|---|---|
| 5 min | 325 | 90 min | 0.76 % | distance du stop × 0.87 | +0.59 | +0.37 | +0.22 |
| 10 min | 344 | 75 min | 0.56 % | distance du stop × 0.90 | +0.58 | +0.42 | +0.16 |
| 30 min | 375 | 41 min | 0.30 % | distance du stop × 0.96 | +0.46 | +0.40 | +0.06 |
| 1 h | 391 | 16 min | 0.10 % | distance du stop × 0.99 | +0.43 | +0.40 | +0.03 |
| 5 min + sortie si non confirmé | 391 | 92 min | 0.82 % | distance du stop × 0.86 | +0.68 | +0.40 | +0.28 |
| 10 min + sortie si non confirmé | 391 | 76 min | 0.60 % | distance du stop × 0.90 | +0.59 | +0.40 | +0.19 |
| 30 min + sortie si non confirmé | 391 | 40 min | 0.30 % | distance du stop × 0.96 | +0.47 | +0.40 | +0.07 |

## Stratégie 1h

Contrôle : la variante « clôture » redonne 234 des 234 trades du moteur du logiciel (234 au total).

| Entrée | Trades | Gagnants | Moyenne par trade | dont 2024-2025 | dont 2026 | Entrées « fausses » (revenues dans la bande à la clôture) | leur moyenne | Portefeuille juil. 2024 → nov. 2026 |
|---|---|---|---|---|---|---|---|---|
| clôture | 234 | 38 % | **+0.44 R** | +0.25 | +0.73 | 0 (0 %) | — | **+81 %** · baisse 16 % |
| 5 min | 595 | 34 % | **+0.21 R** | +0.10 | +0.39 | 158 (27 %) | -0.09 | **+56 %** · baisse 26 % |
| 10 min | 421 | 37 % | **+0.36 R** | +0.23 | +0.54 | 55 (13 %) | +0.39 | **+90 %** · baisse 23 % |
| 30 min | 236 | 39 % | **+0.46 R** | +0.29 | +0.73 | 0 (0 %) | — | **+85 %** · baisse 16 % |
| 5 min + sortie si non confirmé | 628 | 32 % | **+0.13 R** | +0.05 | +0.25 | 161 (26 %) | -0.28 | **+37 %** · baisse 24 % |
| 10 min + sortie si non confirmé | 428 | 34 % | **+0.21 R** | +0.10 | +0.39 | 55 (13 %) | -0.29 | **+57 %** · baisse 19 % |

**Sur les signaux communs** (le trade existe aussi en entrant à la clôture) : combien rapporte le fait d’entrer plus tôt ?

| Entrée | Signaux communs | Entrée en moyenne plus tôt de | Prix d’entrée meilleur de | Stop plus serré ? | Moyenne par trade (variante) | Moyenne par trade (clôture) | Gain par trade (R) |
|---|---|---|---|---|---|---|---|
| 5 min | 216 | 11 min | 0.17 % | distance du stop × 0.97 | +0.52 | +0.47 | +0.04 |
| 10 min | 228 | 6 min | 0.11 % | distance du stop × 0.98 | +0.47 | +0.45 | +0.02 |
| 30 min | 234 | 0 min | -0.00 % | distance du stop × 1.00 | +0.44 | +0.44 | +0.00 |
| 5 min + sortie si non confirmé | 234 | 11 min | 0.18 % | distance du stop × 0.97 | +0.48 | +0.44 | +0.05 |
| 10 min + sortie si non confirmé | 234 | 6 min | 0.11 % | distance du stop × 0.98 | +0.45 | +0.44 | +0.02 |

## Les trades en plus : bons ou mauvais ?

Stratégie 4h, entrée « 5 min ». Comparaison avec les 391 trades de l'entrée à la clôture.

| Groupe | Trades | Gagnants | Moyenne | Total |
|---|---|---|---|---|
| Entrée à la clôture (référence) | 391 | 41 % | +0,40 R | +157 R |
| Mêmes signaux, entrés plus tôt | 325 | 41 % | **+0,59 R** | +190 R |
| En plus : le prix dépasse encore la bande à la clôture, mais les filtres refusent la bougie (devenue trop grande, mèche ou volume) | 287 | 41 % | **+0,44 R** | +125 R |
| En plus : **fausses cassures**, revenues dans la bande à la clôture | 447 | 22 % | **−0,31 R** | −140 R |

En 1h (5 min), même découpage : 216 signaux communs (+0,52 R), 221 « refusés à la clôture » (+0,14 R), 158 fausses cassures (−0,09 R).

Conclusion : dans le volume en plus, il y a autant de bons trades que de mauvais. Les bons sont les cassures refusées à la clôture uniquement parce que la bougie a fini trop grande : entrer avant qu'elle grossisse est rentable. Les fausses cassures annulent ce gain. Elles sont un peu plus nombreuses que les bons trades et perdent presque autant qu'eux gagnent.

**Sortir à la clôture si le prix est revenu dans la bande ne règle pas le problème.** En 4h « 5 min », le portefeuille fait +88 % (baisse 26 %) contre +138 % à la clôture. La perte est surtout déjà faite à la clôture, et le marché se rouvre aussitôt à une nouvelle fausse entrée (1282 trades au lieu de 1059). Il faudrait pouvoir reconnaître une fausse cassure **au moment d'entrer**, avec ce qu'on sait à cet instant. C'est la piste suivante, à tester avec les garde-fous anti-apprentissage par cœur.
