# Test n° 2 (hausse / baisse) — notes de travail au fil des lots

Ce que je sais en commençant :
- Test n° 1 : ma lecture ne bat pas le hasard (34 %). La baisse était l'issue la plus fréquente (38 %).
- Purge éclair : rejetée comme trade. Elle donne pourtant un peu plus souvent une hausse (43 % contre 32 % en 3 issues).
- Les règles tirées de 3 à 5 cas ne tiennent pas : je m'interdis de changer de règle sur moins de 20 cas.

Trade par défaut : dans le sens du scénario, au marché au contact, stop 2 ATR, objectif 2,5 ATR (24 h max), sauf raison écrite.

Après le lot 2 (10 paris) : 6/10. Changement de trade, décidé avant le lot 3 : stop et objectif à ±2,5 ATR (au lieu de 2 / 2,5). Le trade gagne alors exactement quand le scénario est juste, aux frais près. Au n° 6, le scénario était juste mais le trade a été stoppé à 2 ATR.

Après le lot 4 (20 paris) : 10/20 (50 %) avec la règle de tendance. Issues : 14 hausses sur 20. Les « baisse » pariées en tendance baissière ont souvent remonté sur 24 h (n° 9, 11, 13, 14, 19, 20).
**Nouvelle règle (gardée au moins jusqu'au n° 40)** : hausse par défaut (sur 24 h, une touche de la bande basse se rachète le plus souvent) ; baisse seulement si le prix est à plus de 5 ATR sous l'EMA 200 **et** que BTC faiblit (touche sa bande basse, ou 24 h < −2 %).

Après le lot 8 (40 paris) : 17/40 (43 %). Issues : 21 hausses, 19 baisses, soit pile 50/50. La règle « hausse par défaut » (n° 21 à 40) a fait 9/20. Ni la tendance (lots 1-4 : 10/20) ni « hausse par défaut » ne battent 50 %.
**Règle pour les n° 41 à 60** (une seule, fixée maintenant) : suivre la 4h. Hausse si la 4h est au-dessus de son EMA 200, baisse sinon (contexte d'une échelle de temps au-dessus, comme le filtre EMA 200 du bot 4h).

Mi-parcours (50 paris) : 22/50 = 44 % (IC 29-58 %). Issues 24 hausses / 26 baisses. Règle 4h (n° 41-50) : 5/10.

Après le lot 12 (60 paris) : 28/60 (47 %). Règle 4h (n° 41-60) : 11/20 (55 %), la meilleure des trois règles, mais 20 cas ne prouvent rien. **Je la garde jusqu'au bout (n° 61-100)** : c'est la seule règle simple et calculable, et la garder 40 cas de plus la teste mieux qu'une nouvelle impression.
