# API de construction (kit.js, communs.js, formes.js, chaines.js)

## Sommaire
1. Repères et os
2. Classe `Armure`
3. Formes paramétriques
4. Pièces toutes faites (`communs.js`)
5. Formes organiques (`formes.js`)
6. Chaînes articulées (`chaines.js`)
7. Pièges fréquents

## 1. Repères et os

`OS` (kit.js) donne pour chaque os R15 sa taille et la position de son centre par rapport au HumanoidRootPart, sur un
avatar aux proportions classiques. `HRP_SOL` = 3.006 : hauteur du HumanoidRootPart au-dessus du sol.

| Os | taille (X, Y, Z) | centre |
|---|---|---|
| Head | 1.16 × 1.18 × 1.16 | (0, 1.59, 0) |
| UpperTorso | 1.94 × 1.70 × 1.00 | (0, 0.20, 0) |
| LowerTorso | 1.99 × 0.40 × 1.00 | (0, -0.80, 0) — le sol est à y = -2.2 dans son repère |
| Right/LeftUpperArm | 1.0 × 1.24 × 1.0 | (±1.5, 0.37, 0) |
| Right/LeftLowerArm | 1.0 × 1.12 × 1.0 | (±1.5, -0.22, 0) |
| Right/LeftHand | 0.98 × 0.32 × 1.03 | (±1.5, -0.85, 0) |
| Right/LeftUpperLeg | 0.99 × 1.36 × 0.97 | (±0.5, -1.42, 0) |
| Right/LeftLowerLeg | 0.99 × 1.30 × 0.97 | (±0.5, -2.20, 0) |
| Right/LeftFoot | 1.01 × 0.31 × 1.0 | (±0.5, -2.85, 0) |

Axes : X à droite du personnage (`Right…` est en +X), Y en haut, **-Z vers l'avant**.
Repère : `F(position, [rx, ry, rz])` (degrés, ordre de `CFrame.Angles`), `compose(a, b)` = a * b, `ang(rx, ry, rz)`.

Le module adapte l'armure à chaque avatar : chaque pièce est mise à l'échelle selon le rapport entre la taille de l'os
du personnage et celle du gabarit, axe par axe. Un avatar aux bras plus longs garde donc une armure ajustée.

**Où accrocher** : les grands éléments qui doivent rester stables (ailes, cape, auréole, ce qui tourne autour du corps)
vont sur `UpperTorso` ou `LowerTorso`. Sur un bras ou une jambe, ils suivent les animations de marche et peuvent
traverser le corps.

## 2. Classe `Armure`

```js
const A = new Armure('Nom affiché');
A.sur('UpperTorso');                  // os courant (et repère de départ facultatif : A.sur(os, F(...)))
A.piece(nom, forme, [x, y, z], F(pos, rot), style)   // forme : 'block' | 'wedge' | 'ball' | 'cyl'
A.bloc(nom, taille, pos, rot, style)  // raccourcis
A.coin(nom, taille, pos, rot, style)
A.boule(nom, diametre, pos, style)
A.cyl(nom, longueur, diametre, pos, rot, style)      // axe du cylindre = X local ; rot l'oriente
A.n                                    // nombre de pièces (utile pour miroir)
A.miroir(debut, cotesSeulement)        // recopie en miroir X les pièces ajoutées depuis `debut`
A.effets('~rG:0.5~pEtoile')            // effets ajoutés à toutes les pièces suivantes ; A.effets() pour arrêter
A.pivot('G', F(pos, rot))              // pivot d'un groupe animé (l'axe Z du repère = axe de rotation)
A.articulation('G', parent, F(...), amp, freq, phase)  // renvoie le jeton ~j à poser avec A.effets
```

Style : `{ col: [r, g, b], mat: M.Metal, tr: 0.3, role: 'p', niv: 2 }`. `M` donne les matériaux Roblox (Plastic,
Smooth, Neon, Wood, Marble, Slate, Metal, Foil, Fabric, Glass, ForceField…). `role` et `niv` sont facultatifs.

`miroir(debut, true)` : les pièces des os `Right…` sont recopiées sur les os `Left…`, avec leurs pivots. Les pièces des
os centraux ne sont pas recopiées. Avec `false`, les pièces des os centraux sont aussi recopiées de l'autre côté du
même os. Les pivots de groupes centraux ne sont pas dupliqués : construire alors chaque côté à la main, avec des noms
de groupes distincts (`AD`, `AG`).

## 3. Formes paramétriques

- `A.coque(nom, f, S, us, vs, epaisseur, styleFn, opts)` : surface `S(u, v) -> [x, y, z]` pavée de plaques orientées ;
  `styleFn(i, j, ni, nj)` choisit le style de chaque cellule (ou `null` pour la sauter). Options : `recouvre`
  (chevauchement, 1.06 par défaut) et `finesse` (redécoupage des cellules courbes ; 1 pour le couper).
- `A.tube(nom, f, rx, rz, y0, y1, nu, nv, epaisseur, styleFn, opts)` : tube super-elliptique autour de Y. `rx` et `rz`
  peuvent être des fonctions de la hauteur. Options : `e` (2 = ellipse, 3 à 4 = carré arrondi) et `a0`/`a1` (secteur
  en degrés, 270 = devant).
- `A.anneau(nom, f, w, d, h, t, chanfrein, style, { sauf })` : anneau octogonal (cols, ceintures).
- `A.arc(nom, f, R, a0, a1, n, t, L, style)` : arc de segments autour de l'axe Z de `f`.
- `A.segment(nom, a, b, largeur, epaisseur, style, normale, forme)` : barre entre deux points (`'cyl'` pour un os, une
  branche, un manche).
- `A.polyligne(nom, points, …)`, `A.courbe(nom, C(t), t0, t1, n, …)` : gravures, filigranes, liserés, lianes, éclairs.
- `A.chaine(nom, a, b, n, taille, style)`, `A.rivets(a, b, n, d, style)`, `A.rivetsArc(…)`.

## 4. Pièces toutes faites (`communs.js`)

- `C.styles(P)` : styles `sous`, `acier`, `plaque`, `lis`, `sombre`, `neon`, `gemme`, `cuir`, `tissu`, `doublure`.
  Palette attendue : `{ sous, acier, plaque, lis, sombre, neon, gemme, cuir?, tissu? }`.
- `C.sousCouche(A, st)` : une sous-couche par os, un peu plus étroite que l'os (ses angles ne percent pas les tubes).
- `C.torse(A, st, { plastron, dossiere, flanc, spalliere, front, ys, xs })` : demi-torse droit puis miroir ; renvoie
  `{ front(x, y), dos(x, y) }`, les surfaces du plastron et de la dossière, pour y poser des gravures et des emblèmes.
- `C.membres(A, st, { brassard, cubitiere, canon, cuissard, genou, greve, soleret, gantPlaque, manchette, gant })` :
  côté droit seulement, puis `A.miroir`.
- `C.dome(A, nom, centre, rx, ry, rz, azimuts, elevations, styleFn, { finesse, t })` : épaulières, casques.
- `C.pointe(A, nom, f, largeur, hauteur, epaisseur, style)` : pointe triangulaire vers +Y de `f`.
- `C.lame(A, nom, f, largeur, longueur, pointe, epaisseur, style)` : lame (plume, rayon, épine).
- `C.gantelet`, `C.soleret`, `C.engrenage`.

## 5. Formes organiques (`formes.js`)

- Vecteurs : `add`, `sub`, `mul`, `dot`, `crs`, `nrm`, `lerp`, `perp`.
- `cadreY(p, y, zRef)` : repère dont l'axe Y suit `y`, avec Z proche de `zRef` (pour orienter une lame ou une plume).
  `cadreZ(p, z)` : repère dont l'axe Z suit `z` (pour un pivot).
- `cercle(A, nom, f, R, n, largeur, epaisseur, style)` : anneau plein dans le plan XZ de `f`.
- `rameau(A, nom, opts)` : branche récursive effilée, avec nœuds, épines, veines et rejets.
- `spectre(A, nom, f, H, styles, opts)` : silhouette de fantôme encapuchonné de hauteur H.

## 6. Chaînes articulées (`chaines.js`)

- `chemin(p0, d0, longueurs, vers, courbure)` : points d'une courbe qui part de `p0` dans la direction `d0` et se courbe
  vers `vers`.
- `chaineArticulee(A, nom, points, { parent, amp(k), freq, phase(k), axe(k, t, lat) })` : crée une articulation par
  segment, chacune enfant de la précédente, et renvoie un jeton `~j` par segment. Poser ensuite chaque segment avec
  `A.effets(jetons[k])`. Les axes alternent par défaut : la vague passe dans les trois dimensions. Pour une queue au
  sol, forcer `axe: () => [0, 1, 0]`.
- `parAngles(base, az, el, longueurs, s = 1)` : ossature par angles. Chaque segment a un azimut (0 = vers l'arrière
  +Z, 90 = vers le côté, multiplié par `s`) et une élévation (0 = horizontal, 90 = vers le haut). `az` est un nombre ou
  une liste. C'est la manière fiable d'obtenir une queue en S ou un arc de cobra (valeurs dans `recettes.md`).
- `plume(A, nom, base, dir, L, w, style, { dos, ep, courbe, pointe, rachis, bord, trainee, lumiere })` : plume (vexille,
  pointe, rachis dessus et dessous). Avec `courbe` (en degrés), elle est en deux tronçons. `trainee` pose un `~w` sur
  une seule petite boule au bout.
- `meches(A, nom, points, jetons, rayons, { n, style(k, j), noyau, sautPremier, epais })` : revêtement en tuiles d'une
  chaîne (queue, crinière). Un noyau caché, puis des couronnes de mèches décalées d'un demi-pas, couchées vers le bout.
  Exemple complet : `assets/exemples/armure_organique.js`.

Exemple d'aile (os en trois segments, déjà dans `assets/exemples/armure_complexe.js`) :
```js
const fE = A.articulation('ED', '-', F(B), 0.2, 1.1, 0);        // épaule
const fC = A.articulation('CD', 'ED', F(E), 0.15, 1.1, -0.7);   // coude : suit l'épaule avec un retard
A.effets(fE); /* pièces du bras */  A.effets(fC); /* pièces de l'avant-bras */
```

## 7. Pièges fréquents

- Les noms de groupes (`~r`, `~o`, `~j`) ne contiennent que des lettres et des chiffres.
- `~f` (flottement) a une phase propre à chaque pièce : un objet fait de plusieurs pièces se disloque. Utiliser `~h`
  (houle) pour qu'elles bougent ensemble.
- Une seule pièce par émetteur ou lumière : poser `~p`, `~l` et `~w` sur une petite pièce dédiée, pas sur toutes les
  pièces d'un objet.
- La sous-couche d'un os est un bloc : si une plaque ronde est plus étroite que l'os, ses coins traversent.
- Taille minimale d'une pièce : 0,05 stud (le kit l'applique).
