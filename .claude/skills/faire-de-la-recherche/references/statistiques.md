# Statistiques pour décider

Tous les calculs ci-dessous se font avec `scripts/stats.py` (Python seul, rien à installer).

## Avant l'essai : quelle taille ?

Se demander quel gain vaudrait la peine, puis calculer la taille. Si elle est hors de portée, changer d'essai : mesurer le mécanisme, réunir plusieurs idées, ou renoncer. Un essai trop petit coûte cher et ne dit rien.

```
stats.py taille --effet 10                       # matchs : 8 054 parties pour voir 10 Elo
stats.py taille --effet 0.03 --base 0.40         # proportions : 4 231 cas par groupe
stats.py taille --effet 0.02 --ecart-type 0.15   # moyennes appariées : 442 mesures
```

Repère pour un match entre deux versions proches, avec 15 % de nulles : l'erreur type vaut environ 320 / √parties, soit 10 Elo à 1000 parties. L'intervalle à 95 % est environ deux fois plus large de chaque côté.

## Réduire le bruit sans payer plus

- **Apparier** : les deux versions sur les mêmes cas, et pour un jeu, chaque situation jouée deux fois en échangeant les camps. Analyser alors par paires (`match … --penta`), car les deux parties d'une paire ne sont pas indépendantes.
- **Regrouper** : des mesures issues du même plateau, du même client ou du même jour se ressemblent. Rééchantillonner les groupes et non les lignes (`apparie … --groupe`), sinon l'intervalle est trop étroit.
- **Choisir une mesure fixe** : compter des opérations plutôt que des secondes, si la machine est partagée.

## Pendant l'essai : quand regarder ?

Chaque regard est une occasion de se tromper (`regards --nombre 5` : 14 % de fausses alarmes au lieu de 5 %). Trois façons correctes :

1. **Taille fixe** : décider une seule fois, à la fin.
2. **Test séquentiel** (SPRT) : deux hypothèses et deux bornes fixées avant, arrêt automatique. Il économise beaucoup de parties, mais le gain affiché au moment de l'arrêt est gonflé (de 5 à 10 Elo dans notre cas). Pour connaître la taille du gain, refaire un essai à taille fixe.
3. **Regards prévus**, peu nombreux, avec un seuil plus dur que « zéro hors de l'intervalle ». Exemple : regards à 96, 192, 288 et 400 parties, arrêt si le bas de l'intervalle dépasse +20.

Ne pas arrêter un essai parce qu'il « a l'air » gagnant ou perdant. S'il faut vraiment libérer la machine, noter « arrêté sans règle, indécis ».

## Plusieurs idées à la fois : le plan « opposés »

Tester 7 réglages un par un demande 7 essais complets. Avec `stats.py plan`, 8 essais donnent les 7 effets, et **chaque partie sert aux sept**. Chaque camp joue l'exact opposé de l'autre, ce qui double le contraste.

```
stats.py plan
stats.py effets -14.5 -9.0 7.2 -32.7 -16.3 19.9 -19.9 60.3 --erreur 22.4
```

- Vérifier d'abord que chaque réglage seul change vraiment quelque chose.
- Le témoin (moyenne des huit) doit rester proche de zéro.
- Deux réglages liés se faussent l'un l'autre : les mettre dans la même colonne, ou dans deux plans.
- Les effets sortent d'une sélection : il faut un contrôle neuf ensuite.

## Après l'essai : le meilleur de plusieurs

`stats.py hasard --essais 7 --erreur 7.0` répond : +9,5 en moyenne, au-dessus de +17 une fois sur 20, **si aucun essai ne vaut rien**. Un meilleur résultat sous ces valeurs ne prouve rien.

La suite correcte :

1. choisir le ou les meilleurs ;
2. refaire un essai neuf, sur des cas neufs ;
3. décider **sur ce contrôle seul**. Le combiner avec l'essai de sélection réintroduit le biais.

`stats.py combine` ne sert donc qu'à réunir des mesures dont aucune n'a servi à choisir.

De même, si on découpe les données en 40 groupes à la recherche d'un motif, deux seront « significatifs » par hasard. Compter les découpages, corriger (Holm ou Bonferroni), et vérifier sur un second lot.

## Lire un résultat

| Ce qu'on voit | Ce qu'on peut dire |
|---|---|
| +85 [+41 ; +131] | meilleur, c'est sûr ; la taille du gain reste floue |
| +21 [+2 ; +41] | sans doute meilleur, de peu ; à confirmer |
| +6 [-10 ; +22], 1500 parties | indécis ; un gros gain est exclu, un petit reste possible |
| 0 [-35 ; +35], 320 parties | on n'a rien appris |
| +38 à mi-chemin | rien à annoncer ; attendre la fin |
