# Gestion du risque élargie (valeurs hautes), depuis juillet 2024

Stratégie 65 × 2,9, BTC + top 30 de chaque année, 4h, frais OKX. Capital de départ 10 000 $ le 1er juillet 2024 → novembre 2026 (1202 signaux). Chaque case : résultat · pire baisse. « 1re / 2e moitié » : juillet 2024 → juin 2025 / juillet 2025 → novembre 2026, chacune repartant de 10 000 $. Script : `study/risque_2024_large.js`.

**Attention : en spot, il n’y a pas de levier.** Un levier au-delà de 1 demande du trading sur marge ou des contrats perpétuels (avec frais de financement et risque de liquidation, non comptés ici).


## En bref

- **La 1re année (juillet 2024 → juin 2025) est plate pour la stratégie, et c’est elle qui décide de tout.** Les réglages forts y perdent lourdement : −39 % à 1 % de risque avec 10 positions, −71 % à 2 %, −89 % à 3 %, −100 % à 5 %. La 2e année est ensuite excellente (+185 à +490 %), mais il faut avoir survécu.
- **Risque par trade :** au-delà de 2 %, on perd presque tout sur la période (3 % : −49 %, 4 % : −91 %, 5 % : −99 %). Entre 0,5 et 1 %, le résultat progresse.
- **Plus de positions (10 à 30)** fait monter un peu le résultat à petit risque, mais la pire baisse explose (50 à 78 %), car les cryptos chutent ensemble.
- **Le levier ne change rien au-delà de 3 à 5** : les stops font environ 6 %, donc les positions sont petites. Sur une mauvaise série, il ne fait que perdre plus vite.
- **Part fixe du portefeuille (5 à 100 %)** : nettement moins bonne que le risque par trade. À partir de 30 % par position, c’est la ruine.
- **Mise fixe en dollars** (même montant à chaque trade, même quand le capital baisse) : **c’est la plus dangereuse.** Elle ne réduit pas les positions après des pertes, d’où −100 % dès 2 000 $ par position avec 10 positions. Le « risque fixe en dollars » a le même défaut. Ces deux méthodes ne sont acceptables qu’avec de petits montants : 50 $ de risque, 5 positions, soit +39 % pour 17 % de baisse, l’équivalent de 0,5 % du capital de départ.

**Conclusion : les valeurs hautes ne paient pas.** Le meilleur compromis reste **0,75 à 1 % de risque par trade (en % du capital), 5 positions, levier 3.** On peut viser plus haut seulement après avoir vérifié en direct que la stratégie traverse bien une mauvaise période.

## Risque par trade × positions max (levier 10)

| | 5 pos. | 10 pos. | 15 pos. | 20 pos. | 30 pos. |
|---|---|---|---|---|---|
| 0,5 % | +37 % · baisse 18 % | +50 % · baisse 32 % | +78 % · baisse 40 % | +93 % · baisse 48 % | +78 % · baisse 52 % |
| 1 % | +67 % · baisse 33 % | +74 % · baisse 56 % | +115 % · baisse 66 % | +131 % · baisse 74 % | +93 % · baisse 78 % |
| 2 % | +86 % · baisse 56 % | +29 % · baisse 83 % | +37 % · baisse 90 % | +33 % · baisse 95 % | -6 % · baisse 96 % |
| 3 % | +51 % · baisse 72 % | -49 % · baisse 94 % | -66 % · baisse 98 % | -80 % · baisse 99 % | -86 % · baisse 99 % |
| 4 % | -5 % · baisse 82 % | -91 % · baisse 99 % | -98 % · baisse 100 % | -99 % · baisse 100 % | -100 % · baisse 100 % |
| 5 % | -53 % · baisse 93 % | -99 % · baisse 100 % | -100 % · baisse 100 % | -100 % · baisse 100 % | -100 % · baisse 100 % |

## Risque par trade × levier max (10 positions)

| | levier 3 | 5 | 10 | 20 | 50 |
|---|---|---|---|---|---|
| 0,5 % | +50 % · baisse 32 % | +50 % · baisse 32 % | +50 % · baisse 32 % | +50 % · baisse 32 % | +50 % · baisse 32 % |
| 1 % | +75 % · baisse 56 % | +74 % · baisse 56 % | +74 % · baisse 56 % | +74 % · baisse 56 % | +74 % · baisse 56 % |
| 2 % | -24 % · baisse 78 % | +22 % · baisse 83 % | +29 % · baisse 83 % | +29 % · baisse 83 % | +29 % · baisse 83 % |
| 3 % | -50 % · baisse 86 % | -67 % · baisse 94 % | -49 % · baisse 94 % | -50 % · baisse 94 % | -50 % · baisse 94 % |
| 4 % | -65 % · baisse 87 % | -80 % · baisse 96 % | -91 % · baisse 99 % | -89 % · baisse 99 % | -89 % · baisse 99 % |
| 5 % | -65 % · baisse 86 % | -93 % · baisse 99 % | -99 % · baisse 100 % | -99 % · baisse 100 % | -99 % · baisse 100 % |

## Part du portefeuille par position × positions max (levier 10)

| | 5 pos. | 10 pos. | 15 pos. | 20 pos. | 30 pos. |
|---|---|---|---|---|---|
| 5 % | +10 % · baisse 13 % | +4 % · baisse 24 % | +15 % · baisse 31 % | +12 % · baisse 42 % | -2 % · baisse 49 % |
| 10 % | +17 % · baisse 25 % | -0 % · baisse 43 % | +15 % · baisse 54 % | +3 % · baisse 68 % | -22 % · baisse 76 % |
| 20 % | +19 % · baisse 44 % | -27 % · baisse 70 % | -22 % · baisse 82 % | -44 % · baisse 91 % | -71 % · baisse 96 % |
| 30 % | +7 % · baisse 61 % | -59 % · baisse 86 % | -65 % · baisse 94 % | -82 % · baisse 98 % | -94 % · baisse 99 % |
| 50 % | -39 % · baisse 85 % | -94 % · baisse 99 % | -98 % · baisse 100 % | -100 % · baisse 100 % | -100 % · baisse 100 % |
| 100 % | -98 % · baisse 100 % | -100 % · baisse 100 % | -100 % · baisse 100 % | -100 % · baisse 100 % | -100 % · baisse 100 % |

## Mise fixe en dollars par position × positions max (levier 10)

| | 5 pos. | 10 pos. | 15 pos. | 20 pos. | 30 pos. |
|---|---|---|---|---|---|
| 500 $ | +12 % · baisse 13 % | +8 % · baisse 26 % | +23 % · baisse 35 % | +22 % · baisse 51 % | +10 % · baisse 65 % |
| 1 000 $ | +24 % · baisse 23 % | +17 % · baisse 51 % | +45 % · baisse 69 % | -12 % · baisse 99 % | -100 % · baisse 100 % |
| 2 000 $ | +47 % · baisse 38 % | -100 % · baisse 100 % | -100 % · baisse 100 % | -100 % · baisse 100 % | -100 % · baisse 100 % |
| 5 000 $ | +119 % · baisse 65 % | -100 % · baisse 100 % | -100 % · baisse 100 % | -100 % · baisse 100 % | -100 % · baisse 100 % |
| 10 000 $ | +237 % · baisse 85 % | -100 % · baisse 100 % | -100 % · baisse 100 % | -100 % · baisse 100 % | -100 % · baisse 100 % |
| 20 000 $ | -100 % · baisse 100 % | -100 % · baisse 100 % | -100 % · baisse 100 % | -100 % · baisse 100 % | -100 % · baisse 100 % |

## Risque fixe en dollars par trade × positions max (levier 10)

| | 5 pos. | 10 pos. | 15 pos. | 20 pos. | 30 pos. |
|---|---|---|---|---|---|
| 50 $ | +39 % · baisse 17 % | +56 % · baisse 36 % | +83 % · baisse 47 % | +97 % · baisse 60 % | +92 % · baisse 70 % |
| 100 $ | +77 % · baisse 31 % | +112 % · baisse 68 % | +89 % · baisse 90 % | -100 % · baisse 100 % | -100 % · baisse 100 % |
| 200 $ | +154 % · baisse 50 % | -100 % · baisse 100 % | -100 % · baisse 100 % | -100 % · baisse 100 % | -100 % · baisse 100 % |
| 300 $ | +231 % · baisse 64 % | -100 % · baisse 100 % | -100 % · baisse 101 % | -100 % · baisse 100 % | -100 % · baisse 100 % |
| 500 $ | +365 % · baisse 82 % | -100 % · baisse 101 % | -100 % · baisse 100 % | -100 % · baisse 100 % | -100 % · baisse 100 % |

## Les réglages forts sur les deux moitiés (avec et sans le filtre simple)

| Réglage | 1re moitié | 2e moitié | Avec filtre : 1re moitié | 2e moitié |
|---|---|---|---|---|
| risque 0,75 %, 5 pos., levier 3 (conseil actuel) | -2 % · baisse 26 % | +57 % · baisse 22 % | -11 % · baisse 23 % | +98 % · baisse 15 % |
| risque 1 %, 10 pos., levier 10 | -39 % · baisse 56 % | +185 % · baisse 35 % | -46 % · baisse 58 % | +284 % · baisse 26 % |
| risque 2 %, 10 pos., levier 10 | -71 % · baisse 83 % | +344 % · baisse 63 % | -76 % · baisse 84 % | +756 % · baisse 47 % |
| risque 3 %, 10 pos., levier 20 | -89 % · baisse 94 % | +362 % · baisse 80 % | -92 % · baisse 95 % | +1235 % · baisse 62 % |
| risque 5 %, 20 pos., levier 50 | -100 % · baisse 100 % | +492 % · baisse 97 % | -100 % · baisse 100 % | +4706 % · baisse 88 % |
| 20 % du capital par position, 5 pos., levier 10 | -8 % · baisse 44 % | +30 % · baisse 41 % | -3 % · baisse 36 % | +60 % · baisse 30 % |
| mise fixe 2 000 $, 10 pos., levier 10 | -100 % · baisse 100 % | +96 % · baisse 35 % | -100 % · baisse 100 % | +122 % · baisse 23 % |
| risque fixe 100 $, 10 pos., levier 10 | -36 % · baisse 68 % | +148 % · baisse 20 % | -50 % · baisse 78 % | +174 % · baisse 14 % |
