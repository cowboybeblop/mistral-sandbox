# Ce que j'apprends au fil des paris (notes de travail, mises à jour après chaque lot)

Après le lot 4 (20 paris) : scénario juste 8/20 (40 %), trade gagnant 9/20, R moyen −0,10. Issues réelles : baisse 9, hausse 6, médian 5.

1. **Au contact, la bougie continue souvent plus bas** : l'achat témoin au contact (±1,5 ATR) a été stoppé 10 fois sur 10 au lot 1-2. Un achat limite à −1,2 / −1,3 ATR avec stop à −3 ATR a mieux marché (n° 11, 14). Il n'est pas exécuté si le prix repart tout de suite (n° 17).
2. **Chute éclair (≥ 1,5 ATR en moins de 10 minutes) → rachat** : SHIB n° 3, LINK n° 5, FIL n° 16 ont tous fini en hausse. Ne pas vendre ces purges.
3. **Compression (bandes très étroites) le week-end ou en tendance baissière → baisse** : MEME n° 4, MEME n° 13, RUNE n° 18 ; BNB n° 9 et FIL n° 8 ont aussi glissé ensuite.
4. **Digestion après un pic dans une tendance forte → médian** : DOT n° 2, JTO n° 6. Mais OP n° 7 a baissé.
5. **Trade et scénario n'ont pas le même horizon** (8 h contre 4 h) : un médian juste peut finir stoppé après 4 h (FIL n° 8). Une vente juste peut être stoppée par une mèche avant de descendre (RUNE n° 18) : stop trop serré à 1,5 ATR.
6. Je reconnais parfois une date marquante : je parie sur le graphique seul et je le signale (n° 20).

Après le lot 5 (25 paris) : scénario 10/25 (40 %), trade gagnant 12/25, R moyen −0,05 ; issues : baisse 11, hausse 7, médian 7.
- Leçon 2 confirmée : LINK n° 24 (−2,3 ATR en 5 minutes, dimanche, tendance baissière) → hausse. 4 cas sur 4. À la limite : MATIC n° 22 (corps −1,15 ATR en 6 minutes) → baisse. Le seuil semble être un corps ≥ ~1,8 ATR.
- Leçon 3 nuancée : BAKE n° 25 (compression du samedi, cassure avec volume) → médian. RUNE n° 18 → baisse, mais d'abord une mèche contre moi.
- La baisse est l'issue la plus fréquente (11/25 = 44 %) : « toujours baisse » ferait aussi bien que moi jusqu'ici.

Après le lot 9 (45 paris) : scénario 17/45 (38 %), trade gagnant 16/45, R moyen −0,22, le même trade à l'envers −0,03. Issues : baisse 20 (44 %), médian 15, hausse 10.
- **Changement de règle par défaut** : au contact pendant la bougie, la baisse domine (44 %). Mes paris « médian + achat limite » échouent (lots 8-9 : 0 sur 6). Désormais : **baisse par défaut**, vente au contact, stop +2 ATR, objectif −2,5 ATR. Exceptions : chute éclair (leçon 2) → hausse ; tendance haussière très forte avec bandes qui montent vers le prix → médian.
- Les achats limites plus bas ne sont souvent pas exécutés (n° 17, 27, 29, 30, 34, 38).

**Mi-parcours (50 paris)** : scénario 17/50 = 34 % (IC 95 % 22-48 %), soit le hasard. Trade gagnant 17/50, R moyen −0,28 (total −13,9 R) ; le même trade à l'envers fait −0,02, l'achat témoin −0,39. Issues : baisse 21, médian 16, hausse 13. Le lot 10, avec la règle « baisse par défaut », a fait 0/5 : les règles apprises sur une poignée de cas ne tiennent pas.

Procédure pour continuer (lots 11 à 20) : regarder `coupe_0NN.jpg`, ajouter 5 paris avec le petit script d'ajout (refuse d'écraser un pari), puis `node study/test_aveugle_reveal.js <lot> <fichier scellé> <dossier CSV 15m 2023-2025>`.

Après le lot 13 (65 paris) : scénario 22/65 = 34 %. Exception « médian quand la bande monte » abandonnée (1 sur 5). Chute éclair : 5 sur 6 ; l'échec (LINK n° 61) avait lieu pendant une chute de tout le marché (BTC touchait aussi). Règle précisée : purge éclair isolée (BTC calme) → hausse.
