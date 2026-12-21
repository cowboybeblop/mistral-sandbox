# La boucle de qualité

Une armure convaincante demande deux à cinq tours de « je regarde, je nomme ce qui ne va pas, je corrige ». Ce
document donne l'ordre des contrôles, les mesures, et un tableau symptôme → cause → correction.

## Un tour

1. `node scripts/verifier.js armure.js` : il faut zéro `[ERREUR]`. Lire les `[attention]` et décider.
2. `node scripts/apercu_planche.js armure.js apercu.png 0.6 <zoom>`, puis **regarder l'image** (outil Read).
   - Zoom : 1 pour une armure collée au corps, 2 pour des ailes ou des queues, 3 ou 4 pour un colosse.
   - Pour une armure animée, rendre aussi un autre instant (t = 2.1) : une pose peut être bonne et l'autre non.
3. **Dire à voix haute ce qui ne va pas**, dans cet ordre :
   - silhouette : reconnaît-on l'idée en petit ?
   - lisibilité : la face, le dos, le profil ;
   - proportions : par rapport au corps, et des éléments entre eux ;
   - matière et lumière : éblouissement, zones noires ;
   - détails : seulement à la fin.
   Une phrase par défaut, puis corriger le plus gros d'abord.
4. `python3 scripts/mesure_image.py apercu.png` : brûlé, noir, contraste. Les chiffres servent à comparer deux
   versions ; l'œil reste juge.
5. Pour une armure animée : `node scripts/controler.js armure.js <période la plus longue>`. Viser 0 % de pièces dans
   le corps et un point le plus bas supérieur ou égal à -0.05.
6. Pour une armure animée : `node scripts/animer.js` (vidéo courte), depuis l'avant de trois quarts. Une vidéo prise
   de dos cache l'essentiel.

S'arrêter quand une nouvelle passe ne trouve plus rien d'important, pas quand la liste est vide : il y a toujours un
détail.

## Repères chiffrés (mesure_image.py)

| Mesure | Bon | Problème au-delà |
|---|---|---|
| brûlé (pixels blancs de l'armure) | < 2 % | > 3 % : trop de Neon ou de surfaces claires face au soleil |
| noir (pixels presque noirs) | < 10 % | > 25 % : armure qui disparaîtra la nuit |
| contraste (écart-type de luminance) | 35 à 60 | < 25 plat ; > 70 criard |

Budget (verifier.js) :
- moins de 3 000 pièces ;
- moins de 10 émetteurs de particules ;
- 1 à 2 lumières ;
- quelques traînées seulement ;
- moins de 200 pièces avec `~c`, `~t` ou `~s`.

## Symptôme → cause → correction

| Ce qu'on voit | Cause probable | Correction |
|---|---|---|
| « des blocs », rien de vivant | pas d'ossature, des pièces posées à plat | une ossature (os, colonne, nervure) et un revêtement en tuiles |
| chenille, bonhomme de neige | boules empilées | lames en tuiles sur un noyau (`meches`) |
| foret, cône strié | cylindres de rayon décroissant | idem |
| araignée, rambarde | éléments droits et rayonnants | courbes par angles (`parAngles`), arc qui monte puis retombe |
| silhouette noire | grandes masses sombres | teinter les masses, éclaircir une couleur sur deux |
| aplat blanc éblouissant | grande surface Neon, disque plein | anneau, liseré, bords ; Neon en petites pièces |
| reflet blanc au sol | Glass ou plastique lisse au sol | Slate |
| corps visible entre les plaques | pas de sous-couche | `C.sousCouche` |
| l'armure couvre le visage | ornement ou arme devant la tête | déplacer sur les côtés, ou en diagonale |
| l'élément tourne dans les bras | rayon d'orbite trop petit | rayon de 2.6 ou plus, ou pivot plus haut |
| un objet se disloque en flottant | `~f` sur un objet de plusieurs pièces | `~h` |
| un élément ne bouge pas dans le jeu | pivot absent sur cet os | `verifier.js` le signale ; déclarer le pivot sur le même os |
| ovale devenu sphère, tube aplati devenu rond | boule ou cylindre non uniforme | blocs, ou empiler |
| trop de traînées, de particules | jeton posé sur un objet entier ou un motif répété | jeton sur une seule pièce |
| armure « à moitié chargée » à un niveau bas | coupe aveugle des pièces lointaines | revoir les niveaux (`references/niveaux.md`), `planche_progression.js` |
| belle dans l'aperçu, terne dans Studio | Fabric, ambiance orange, mannequin noir | voir `references/style.md` ; place de test avec l'ambiance Atelier |

## Prouver plutôt qu'affirmer

Dans la livraison, dire ce qui a été **vérifié**, avec les chiffres :
- les tests Lune : nombre de vérifications et d'erreurs ;
- l'équivalence entre le jeu et l'aperçu : écart maximal (`equivalence.js`) ;
- le contrôle du cycle d'animation : point le plus bas, collisions.

Dire aussi ce qui **ne peut l'être sans Studio** : le rendu exact de Glass, ForceField et Neon, et les performances
sur la machine du joueur.

Si l'utilisateur envoie des captures de Studio, les comparer à l'aperçu. Corriger d'abord les écarts de matière, puis
noter la leçon dans `style.md` si elle est nouvelle.
