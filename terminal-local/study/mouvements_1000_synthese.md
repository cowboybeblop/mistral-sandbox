<!-- ENBREF -->
## En bref

- **Ce qui précède un gros mouvement ressemble beaucoup à ce qui précède un faux départ.** Parmi les nouveaux plus bas de 20 bougies, 9,2 % sont le départ d'une hausse ≥ 8 ATR (6,9 % pour les baisses). Les meilleures combinaisons d'indicateurs visuels (poche dorée de Fibonacci + EMA 200 du bon côté, divergence RSI + balayage) ne montent ce taux qu'à 11-12 %. Les FVG, order blocks, niveaux de Fibonacci, pivots, profil de volume et chandeliers ont des « lifts » entre 0,8 et 1,5 : de l'information, mais très peu.
- **Le meilleur indice isolé est la mèche de rejet** (AUC 0,64), puis la position dans les bandes. Le contexte compte un peu : BTC au-dessus de son EMA 200 (lift 1,35), correction plutôt que chute (un recul de plus de 20 % sur 7 jours fait *baisser* la chance de départ).
- **Les mouvements démarrent lentement** : il faut en médiane 3-4 bougies pour faire 2 ATR (21 % du mouvement), et la cassure de structure arrive quand un tiers est déjà fait. Une bonne partie de l'amplitude vient d'une accélération tardive (voir les galeries).
- **Fins de mouvement** : extension médiane ≈ 2 × la jambe précédente, RSI ≈ 72, volume ≈ 2×, prix sur la bande. Mais c'est mesuré au sommet, donc en partie automatique (recul) : ce n'est pas encore un signal de sortie.
- **Bougies fortes (corps ≥ 3 ATR)** : en moyenne elles continuent (+1 ATR sur 30 bougies, t 5), surtout dans le sens de l'EMA 200 (+1,4) et quand elles ferment au plus fort (+1,7). Elles se retournent contre l'EMA 200 (−0,9), avec une mèche de reprise ≥ 30 % (−0,1) ou au-delà de 6 ATR (−0,4). 2022 est négatif (−0,6).
- **Test à l'aveugle : la lecture visuelle ne prédit rien.** Sur 40 graphiques coupés à la bougie candidate (20 vrais départs, 20 faux), un agent qui ne connaissait pas la suite a eu **17 bonnes réponses sur 40** (le hasard en donne 20), et 8 sur 21 quand il était sûr de lui. Ses indices (tendance de fond, balayage, confluence FVG/OB/Fibonacci) sont exactement ceux qu'un trader utiliserait.

Suite : `MOUVEMENTS_STRATEGIES.md` (règles tirées de ces observations, testées en backtest).
<!-- /ENBREF -->

<!-- GALERIE -->
Ce que les galeries montrent (24 hausses, 24 baisses, 16 bougies fortes, 16 faux départs ; échantillons dans `galerie_mouvements/`) :

- **Hausses** : beaucoup partent d'une mèche de capitulation (LTC 2022-10, OP 2023-06, TRX 2021-04) ou d'un repli sur la poche 0,5-0,786 / un FVG de la jambe précédente près de l'EMA 200. Très souvent le prix range encore longtemps après le départ, puis une ou deux grosses bougies font l'essentiel du mouvement (SHIB 2022-03, FIL 2023-01, XRP 2023-03, ZIL 2021-01).
- **Baisses** : souvent un sommet plus bas sous une EMA 200 descendante, avec un pic à grande mèche haute et du volume dans une zone FVG baissière (AAVE 2021-09, LTC 2022-09, NEAR 2023-02), ou un retour sur l'EMA 50 avant une nouvelle jambe.
- **Faux départs** : visuellement identiques. On y voit les mêmes balayages, les mêmes replis sur l'EMA 50 et sur la zone de Fibonacci. Souvent, le mouvement attendu arrive quand même, mais 10 à 40 bougies plus tard (XLM 2020-03) : le bon côté, mais pas le bon moment.
- **Bougies fortes** : celles qui continuent sont dans la tendance et ferment au plus fort (BNB 2020-03, SAND 2022-01, LTC 2020-01). Celles qui se retournent sont contre l'EMA 200 (SAND 2023-08) ou sont des pics après une montée verticale (LINK 2021-11, FIL 2021-02).
<!-- /GALERIE -->

<!-- AVEUGLE -->
### Test à l'aveugle

40 graphiques coupés à la bougie candidate. Tous ont un balayage de l'extrême de 20 bougies et une clôture revenue au-delà, pour que la réponse ne soit pas triviale. 20 sont de vrais départs d'un mouvement ≥ 8 ATR, 20 n'en sont pas. Un agent les a lus sans connaître la suite (réponses dans `galerie_mouvements/aveugle_reponses.json`).

| | Résultat |
|---|---|
| Bonnes réponses | **17 / 40** (hasard : 20 ; probabilité d'en avoir au moins 17 par hasard : 87 %) |
| « OUI » justes | 8 / 19 |
| Réponses avec confiance ≥ 3 / 5 justes | 8 / 21 |
| Indices qu'il dit avoir utilisés | tendance de fond et EMA 200, balayage de liquidité avec volume, confluence FVG/OB + Fibonacci |

Conclusion : les indices visuels usuels ne distinguent pas un vrai départ d'un faux sur ce type de situation. Cela confirme les tableaux (lifts proches de 1) et l'autocritique Bollinger (AUC 0,45-0,58).
<!-- /AVEUGLE -->
