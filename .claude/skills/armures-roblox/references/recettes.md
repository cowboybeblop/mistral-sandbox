# Recettes : les grands éléments qui ont fonctionné

Chaque recette vient d'une armure réellement construite, regardée, corrigée et testée. Les valeurs sont dans le repère
de l'os (X à droite du personnage, Y en haut, -Z devant, +Z derrière), en studs et en degrés. Elles sont un point
de départ, pas une contrainte : adapter, puis regarder.

Sommaire : ailes · queues · cous et têtes · bras géants, colosses · trombes, anneaux, orbites · auréoles, halos,
astres · ronces, branches · spectres, robes, capes · capes, bannières · cercles magiques au sol · objets qui
flottent · ce qui a échoué.

## Ailes (oiseau, ange)

L'aile est **un membre articulé** (épaule, coude, poignet), pas un éventail. Ossature sur `UpperTorso` :

```js
const B = [s * 0.46, 0.8, 0.84];                          // racine, dans le dos (s = ±1)
const d1 = nrm([s * 0.6, 0.78, 0.22]), d2 = nrm([s * 0.86, 0.38, 0.32]), d3 = nrm([s * 0.86, -0.04, 0.44]);
const E = add(B, mul(d1, 2.7)), W = add(E, mul(d2, 3.6)), T = add(W, mul(d3, 3.0));   // coude, poignet, bout
const fE = A.articulation('E' + suf, '-', F(B), s * 0.19, 1.05, 0);
const fC = A.articulation('C' + suf, 'E' + suf, F(E), s * 0.16, 1.05, -0.7);
const fP = A.articulation('P' + suf, 'C' + suf, F(W), s * 0.13, 1.05, -1.35);
```

- **Os relevés en arc** : l'humérus monte fort, l'avant-bras s'ouvre, la main redescend vers l'extérieur. Des os
  horizontaux donnent une rambarde.
- **Plumes** avec `plume()` de `chaines.js`. Elles pendent des os, un peu vers l'avant (`corde = nrm([0, -1, -0.12])`),
  pour que le dessous de l'aile reçoive la lumière. Couche par couche, de dessous vers dessus :
  - rémiges primaires sur la main : 10, en éventail de la corde vers le bout, longueur `3.1 + 2.5·sin(π(0.1 + 0.75t))`,
    courbes (`courbe: ±(6 + 8t)`) ;
  - secondaires sur l'avant-bras : 14, longues de 3.7 à 4.5, en léger éventail ;
  - couvertures grandes, moyennes et petites : de plus en plus courtes, posées au-dessus (décalées en +Y et +Z) ;
  - alula : 3 plumes raides au poignet, pointées vers l'avant ;
  - sous-alaires : un rang clair sous l'avant-bras et la main. Sans lui, le dessous de l'aile est un trou noir.
- **Couleur** : alterner deux tons d'une plume à l'autre, et mettre une couleur vive seulement aux pointes.
- **Traînées** : `trainee` sur deux plumes par aile seulement. La boule qui la porte est créée au bout de la plume.
- **Mouvement** : amplitude 0.19 / 0.16 / 0.13 rad, retard de -0.7 rad par articulation, fréquence d'environ 1 rad/s. Le
  bout descend : vérifier au contrôleur que les primaires ne passent pas sous le sol (le bout frôle le sol à -0.06).
- Une seconde paire (ailes de lumière, Neon translucide) peut battre à contretemps (phase + π).

## Queues (renard, dragon, serpent)

- **Ossature par angles** (`parAngles`) : un azimut fixe par queue, et des élévations en S : `[-12, 10, 30, 50, 66, 78]`.
  La queue part vers l'arrière et un peu vers le bas, se relève, et le bout revient vers l'avant. Longueurs :
  `[0.8, 1.2, 1.35, 1.3, 1.15, 0.9]`, de 7 à 8 studs en tout pour une queue spectaculaire.
- **Éventail** : de neuf queues à ±96° (pas de 24°) jusqu'à cinq queues à ±60°. Racine sur `LowerTorso`, à
  `[sin(az)·0.3, 0.1, 0.55]`.
- **Revêtement** avec `meches()` : un noyau caché, puis des couronnes de 6 mèches en coins effilés, décalées d'un
  demi-pas d'une couronne à l'autre et couchées vers le bout. Rayons : fins à la racine, ventre au milieu, pointe fine,
  par exemple `[0.16, 0.34, 0.5, 0.56, 0.48, 0.32, 0.08]`. **Pas de mèches sur le premier segment**, qui rentre dans le
  corps.
- **Bout** : une ou deux couronnes de couleur vive, puis une boule (feu follet). La lumière et les particules vont sur
  une seule queue ; une traînée, une queue sur deux.
- **Mouvement** : `chaineArticulee`, amplitude `0.1 + 0.025k`, fréquence de 1.2 à 1.34 selon la queue, phase
  `q·0.75 - k·0.55`. Les axes alternent, ce qui donne une ondulation en trois dimensions.
- Une queue qui balaie le sol (serpent) : axes verticaux seulement (`axe: () => [0, 1, 0]`), sinon elle traverse le
  sol.

## Cous et têtes (hydre, dragon, serpents)

- **Arc de cobra** : l'azimut tourne de l'arrière vers l'avant pendant que l'élévation passe de raide à tête baissée.
  Exemples par rangée (intérieure → extérieure) : azimuts 12→150, 40→128, 66→110 ; élévations `[82, 72, 52, 26, -10]`,
  `[68, 58, 38, 16, -10]`, `[50, 44, 28, 10, -10]`. Des cous droits et rayonnants font une **araignée**.
- Cou : cylindres de rayon décroissant (0.72 → 0.44), nœuds en boule, épines dorsales (sauf sur le premier segment),
  une gorge lumineuse dessous et des écailles sur les flancs.
- **Teinter les cous** de la couleur de leur tête (mélange de 22 à 30 % dans le gris sombre) : sinon, six cous sombres
  se perdent dans une ambiance sombre.
- **Tête** sur sa propre articulation (hochement), assez grande (facteur 1.5). Elle a :
  - un museau en coin pour un profil en pointe (pas un pavé) ;
  - des yeux Neon et des cornes vers l'arrière ;
  - une collerette en éventail.
- **Mâchoire** sur une articulation enfant de la tête, charnière au fond de la gueule, ouverte de 18° au repos,
  amplitude 0.16 à 1.7 rad/s.

## Bras géants, colosses

- **Buste** : torse en V (`tube` dont la largeur passe d'une taille fine à un thorax large), pivot du torse au bassin du
  colosse avec un balancement lent (0.08 rad à 0.5 rad/s).
- **Bras** : des cylindres épais, de 1.5 / 1.25 / 1.0 studs de diamètre pour un colosse de 15 studs. Des bras minces
  font un épouvantail. Chaque bras est une `chaineArticulee` dont le parent est le torse (`parent: 'G'`).
- **Arme** : la tenir loin de la tête, en diagonale et vers l'extérieur. Une épée au-dessus de la tête cache le visage
  sur la vue de face.
- **Ornements** : quelques grands papiers ou rubans sur les côtés. Un ornement surdimensionné devant le torse cache tout.

## Trombes, anneaux, orbites

- **Trombe** : 10 anneaux (`cercle`) empilés tous les 0.76 stud. Le rayon croît de 2.7 à 4.2 (au moins 2.6 pour
  passer au large des bras). Chaque anneau a son pivot et tourne dans un sens opposé à son voisin, de plus en plus
  lentement (`~rTk:±(1.6 - 0.08k)`). Pencher les anneaux de ±5°, et ajouter quelques traits de vent en spirale.
- **Premier anneau** à 0.5 stud au-dessus du sol au moins : sinon il passe dessous en s'inclinant.
- **Objets en orbite** (feux follets, gemmes) : un pivot au centre et `~r`. Le rayon doit dépasser les bras (2.6 ou
  plus à hauteur de taille). Une traînée par objet, posée sur une seule petite pièce, sinon les traînées se multiplient.

## Auréoles, halos, astres

- **Anneaux et rayons, pas de disques pleins** : un grand disque Neon fait un aplat éblouissant dans Studio. Pour un
  soleil, prendre un anneau Neon fin, des rayons en lames et un cœur plus petit.
- **Éclipse ou trou noir** : un disque de Neon noir (couleur ≤ 40), qui donne un noir absolu, entouré d'un anneau
  lumineux fin.
- **Auréole** derrière la tête : un pivot à `[0, 2.0, 0.6]` sur `UpperTorso`, un cercle tourné de 90° autour de X, et
  `~r` lent (0.3 à 0.6 rad/s).

## Ronces, branches, bois

- `rameau()` de `formes.js`. Les branches doivent être **plus épaisses et plus courtes** qu'on ne croit (largeur
  0.25 à 0.4, 4 ou 5 segments), avec **peu de brindilles**. Des branches fines et longues font des cheveux, ou une
  toile.
- Épines en coins sur l'extérieur des courbes, feuilles en lames rares et groupées.

## Spectres, robes, voiles

- `spectre()` de `formes.js`. La robe a des rangs de plus en plus transparents vers le bas, si bien que l'ourlet se
  dissout. La capuche est ronde, avec un visage sombre et deux yeux Neon.
- ForceField est convaincant pour le voile, mais il est plus transparent dans Studio : le vérifier sur place.
- Plusieurs spectres qui flottent : `~h` (houle de groupe), avec une fréquence différente par spectre, jamais `~f`
  (chaque pièce flotterait à sa façon et le spectre se disloquerait).

## Capes, bannières, tabards

- Une bande de 4 à 6 rangs de blocs, chaque rang un peu plus large et plus en arrière que le précédent. Accrocher la
  cape aux épaules, et la faire pendre derrière les jambes, sans les traverser.
- Bord en métal ou liseré, emblème au milieu. Un léger `~o` sur un pivot au col la fait vivre (0.05 rad).

## Cercles magiques et sceaux au sol

- Des anneaux et des polylignes posés à 0.05 stud au-dessus du sol, en Neon fin. Une partie peut tourner (`~r`).
- **Jamais de Glass ni de plastique lisse en grandes plaques au sol** (flaques, marais, miroirs) : reflet blanc. Prendre
  Slate sombre, et ajouter la brume en particules.

## Objets qui flottent

- Un objet d'une seule pièce : `~f` convient.
- Un objet de plusieurs pièces : `~h`, pour que toutes ses pièces montent et descendent ensemble.
- Pour désynchroniser plusieurs objets, changer légèrement la fréquence de `~h` de chacun.

## Ce qui a échoué (et la correction)

| Tentative | Résultat | Correction |
|---|---|---|
| Queue en boules empilées | bonhomme de neige, chenille | mèches en tuiles sur un noyau |
| Queue en cylindres de rayon décroissant | foret | mèches en tuiles |
| Queue de longues lames droites | pics de cristal | lames courtes, couchées le long de la queue, décalées d'un demi-pas |
| Cous droits qui rayonnent | araignée | arc de cobra par azimut et élévation |
| Cous gris foncé | silhouette noire, illisible | cous teintés de la couleur de leur tête |
| Plumes perpendiculaires au dos | éventail de règles | plumes qui pendent un peu vers l'avant, deux tronçons courbes |
| Grand ornement devant le torse | cache le personnage | ornements plus petits, sur les côtés |
| Épée au-dessus de la tête | cache la tête | épée tenue en diagonale, loin de la tête |
| Disque Neon plein | aplat éblouissant | anneau et rayons |
| Flaque en Glass | reflet blanc | Slate sombre |
| `~w` sur un objet entier | 18 traînées | `~w` sur une seule petite pièce au bout |
| Anneau de taille de rayon 2 | traverse les bras | rayon 2.6 ou plus |
