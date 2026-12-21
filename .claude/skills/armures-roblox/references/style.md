# Ce qui rend une armure convaincante

Ces leçons viennent d'un vrai projet, où une quarantaine d'armures ont été construites et corrigées jusqu'au rendu dans
Studio.

## Silhouette d'abord
- Regarder d'abord la planche en petit : on doit reconnaître l'idée en une seconde (ailes en M, éventail de queues,
  arc de cobra, trombe). Si la silhouette est confuse, les détails n'y changeront rien.
- Une forme vivante a une **ossature** (os, nervure, colonne) et un **revêtement** posé dessus. Pour les ailes :
  bras, avant-bras et main ; dix grandes plumes courbes sur la main, des plumes plus larges sur l'avant-bras ; des
  couvertures en rangs qui recouvrent les bases. Le web aide (anatomie, références historiques).
- Les grands éléments doivent garder une courbe : élévation qui monte puis retombe, bout qui revient. Des éléments
  droits et rayonnants font « araignée » ou « rambarde ».
- Plumes, fourrure, écailles : des lames posées en tuiles, qui se chevauchent dans la direction du flux. Empiler des
  boules donne une chenille ; empiler des cylindres donne un foret.

## Couleur et matière
- Une palette de trois ou quatre couleurs : une dominante, un métal (or, argent, bronze), une couleur sombre, et une
  lumière Neon utilisée avec parcimonie (liserés, yeux, cœur, bouts). Trop de Neon éblouit, et le bloom fond le reste.
- Contraste : un plastron uni a besoin d'un liseré, d'une gravure ou d'un emblème. Une armure toute sombre se perd
  dans une ambiance sombre : teinter les grandes masses (par exemple, chaque cou d'hydre de la couleur de sa tête).
- Varier les cellules d'une coque (une sur trois plus claire, la rangée du haut en métal) : c'est bon marché et ça
  donne du relief.

## Différences entre l'aperçu et Studio (déjà vécues)
- **Fabric** est très sombre et granuleux dans Studio : l'exporteur le remplace par SmoothPlastic.
- **Une grande surface Neon** (dessus de socle, disque de halo) devient un aplat éblouissant : préférer un anneau ou des
  bords.
- **Glass ou plastique lisse au sol** (flaques, marais) font un reflet blanc sous certains angles : utiliser Slate.
- **ForceField** est animé et plus transparent dans Studio que dans l'aperçu. Il convient aux spectres, à l'eau, à la
  lumière solide, mais il faut le vérifier dans Studio.
- **Neon noir** donne un noir absolu, qui ne reçoit aucune lumière : idéal pour un astre noir ou un vide.
- L'éclairage compte beaucoup : un rendu neutre et assez lumineux (soleil haut, lumière d'ambiance claire, éclairage
  Future) ressemble à l'aperçu. Un crépuscule orange trompe sur les couleurs.
- Les mannequins créés depuis une `HumanoidDescription` vide sont noirs : leur donner des couleurs de peau.

## Corps et collisions
- Une sous-couche partout : sinon, les jours entre les plaques laissent voir le corps (masqué par le module), ou le
  fond.
- Ce qui tourne ou se balance ne doit pas traverser le corps : rayons d'orbite au-delà des bras (au moins 2,6 studs de
  l'axe pour un anneau au niveau de la taille), amplitudes modestes. Le contrôleur le mesure.
- Ce qui descend (plumes au bas du battement, queue, trombe) ne doit pas passer sous le sol : remonter la racine ou
  réduire l'amplitude.

## Budget
- Une armure collée au corps : 500 à 1 500 pièces ; une armure géante : jusqu'à environ 3 000.
- Effets : 1 à 2 lumières, moins de 10 émetteurs, quelques traînées.
- Les mouvements par groupe sont presque gratuits : une racine pour mille pièces. `~t`, `~s` et `~c` coûtent une mise à
  jour par pièce et par image : les réserver à quelques dizaines de pièces.

## Originalité
Pour un personnage, une armure ou un pouvoir protégé (anime, film, jeu), faire une création originale dans le même
esprit, avec un nom, une forme et des couleurs propres. Les mythes et le folklore anciens sont libres, et souvent plus
riches. Roblox retire les créations qui copient une licence connue.
