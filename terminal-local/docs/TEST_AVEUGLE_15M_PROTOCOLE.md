# Test à l'aveugle : 100 touches de la bande basse coupées au moment du contact — protocole (figé avant de voir la moindre image)

Écrit le 14 décembre 2026, avant de générer les images. Suite de `TOUCHE_BASSE_15M.md` (série 1 : 100 images avec la suite, 103 080 touches chiffrées).

## La demande

Pour chaque image, coupée **au moment exact où le prix touche la bande basse** (pendant la bougie 15 min, pas à sa clôture), sans rien montrer de la suite :
1. annoncer un **scénario** : hausse, baisse ou médian ;
2. **placer un trade** (sens, entrée, stop, objectif), avec les hypothèses et le pourquoi écrits avant de voir la suite.

Décision **par la réflexion seulement** : aucun script ne calcule de signal ni ne propose de pari. Les scripts servent uniquement à fabriquer les images, à cacher puis révéler la suite, et à compter les points. Pour chaque pari, j'ai le droit de réutiliser toutes les images antérieures : les 100 de la série 1 avec leur suite, et les images de la série 2 déjà révélées.

## Les images

- **Période : 2024-2025** (jamais regardée dans ces études 15 min), top 30 de chaque année, premières touches (même définition que la série 1 : aucune touche sur les 10 bougies d'avant).
- **Moment du contact** : reconstitué en 1 minute. La bande basse est recalculée en direct avec la bougie en cours (19 clôtures précédentes + le prix du moment, comme TradingView l'affiche en temps réel). Le contact est la première minute où le prix atteint ce niveau. La dernière bougie est dessinée **provisoire** : ouverture, plus haut atteint jusque-là, plus bas = clôture = prix de contact, volume accumulé jusque-là.
- Tirage au hasard (graine 20261215) : 50 par année, au plus 3 par crypto. Les cas sont traités **dans l'ordre chronologique**.
- Mêmes indicateurs que la série 1, tous calculés à l'instant du contact : la bougie provisoire est incluse, rien après. Pour BTC, 1h et 4h, seule la dernière bougie close est utilisée.

## Le score du scénario (fixé d'avance, calibré sur 2020-2023)

Référence : le prix de contact P0. Unité : l'ATR 14 de la dernière bougie 15 min close. Horizon : **4 h** (240 minutes) après le contact, suivi en bougies 1 minute.
- **Hausse** : le prix atteint P0 + 2,5 ATR avant P0 − 2,5 ATR.
- **Baisse** : le prix atteint P0 − 2,5 ATR avant P0 + 2,5 ATR.
- **Médian** : ni l'un ni l'autre en 4 h.

Sur les touches 2020-2023 (bougies 15 min), cette définition donne 36 % de hausses, 34 % de baisses et 31 % de médians. **Le hasard vaut donc 33 %.** Le rapport donnera aussi la fréquence réelle des trois issues en 2024-2025, et le score de « toujours annoncer l'issue la plus fréquente ».

## Le trade

- Sens : achat ou vente (la vente est permise pour le test ; sur OKX spot, elle demanderait du margin ou des futures).
- Entrée : **au marché au prix de contact P0** ; ou **ordre limite** à un prix choisi, valable au plus 8 bougies (2 h), exécuté seulement si le prix **dépasse** le niveau.
- Stop et objectif en prix. Sortie au marché au bout de **8 h** si ni le stop ni l'objectif n'est touché. Si le stop et l'objectif sont touchés dans la même minute, le stop est compté.
- Frais OKX : au marché 0,10 % + glissement (0,01 % top 10, 0,03 % n° 11-30) ; ordre limite et objectif 0,08 % ; stop et sortie au bout de 8 h au marché.
- **Résultat en R** = gain net de frais ÷ risque initial (distance entrée-stop).

## Ce qui sera compté

1. **Scénario juste** : part de bons scénarios, à comparer à 33 % (intervalle binomial à 95 % donné ; avec 100 paris, il faut environ 43 % pour être au-dessus du hasard à 95 %).
2. **Trade gagnant** : R > 0 après frais. Résultat moyen et total en R.
3. **Scénario juste ET trade gagnant** (critère demandé), comparé à 33 %.
4. **Témoins pour le trade** :
   - le **même trade dans l'autre sens**, mêmes distances : si mes choix de sens ne valent rien, il fait aussi bien que moi ;
   - **toujours acheter** au contact, stop et objectif à 1,5 ATR, 8 h max.
5. Score par tranches de 25 paris, pour voir si l'apprentissage au fil des images améliore quelque chose.

## Déroulement et garde-fous

- Les suites sont calculées par le script de génération et rangées dans un fichier scellé que je n'ouvre pas.
- Les paris se font **par lots de 5** dans l'ordre chronologique, notés dans `TEST_AVEUGLE_15M_PARIS.md` (scénario, trade en prix, hypothèses). Ce n'est qu'ensuite qu'un script révèle les 5 suites (images avec la suite et le trade dessiné) et les compte. Le script de révélation refuse de révéler un lot dont les paris ne sont pas écrits. Les paris ne sont jamais modifiés après révélation.
- Les cas où la bougie 1 minute ne permet pas de reconstituer le contact sont remplacés par le tirage suivant, avant toute image.
- Utiliser 2024-2025 ici consomme 100 cas de la période de validation pour cette question visuelle. Les statistiques d'ensemble de 2024-2025 sur les touches restent intactes.
