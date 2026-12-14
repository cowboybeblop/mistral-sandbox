## En bref

- **La règle** : une cassure n'est prise que si le volume de la bougie de cassure dépasse k fois le volume moyen des 24 bougies précédentes. Le bot l'applique en 1h avec k = 2 (`AUTOCRITIQUE_1H.md`). Il ne l'applique pas en 4h.
- **1h : la règle tient, sur un plateau.** Avec un seuil de 1,5 à 2,5 ×, les résultats sont meilleurs que sans filtre sur les 4 ensembles. Sans filtre : +159 % / +24 % / +55 % / +11 %. Avec 2 × : +231 % / +27 % / +62 % / +24 %. Le seuil de 1,5 × fait aussi bien ou mieux sur 3 ensembles sur 4 (+246 % / +44 % / +55 % / +34 %). La différence avec 2 × reste dans le bruit, et toutes ces années ont déjà été vues : ce n'est pas une raison de changer. Plus le seuil monte, plus le R par trade augmente, mais il reste moins de trades : à 3 ×, le portefeuille baisse.
- **4h : le filtre ne tient pas.** Il améliore 2020-2025 (2 × : +0,58 R au lieu de +0,31 en 2020-2023), mais il dégrade nettement 2026 (+0,24 R au lieu de +0,58 ; portefeuille +13 % au lieu de +65 %). Ne pas l'utiliser en 4h, comme le fait déjà le bot.
- **Cryptos n° 31-100** : quel que soit le seuil, la cassure n'y a presque pas d'avantage (de −0,09 à +0,08 R par trade).
