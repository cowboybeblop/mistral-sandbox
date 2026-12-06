# Principes VFX : ce que font les artistes Roblox expérimentés

> **Mis à jour par la pratique** : voir `LESSONS.md` (prioritaire) et `methodes-eprouvees.md`. Notamment, la traînée et la touche sont calculées depuis le clip échantillonné (§5), le rythme s'écrit en phrases et l'arrêt sur image va par paliers (0,03 → 0,24 s, §9), et les effets n'ont jamais d'aplat (§10).

Synthèse de `roblox-vfx` (roclicks-skills et adnvli, `vfx-design.md` et `vfx-craft.md`), des notes LihFolk
« VFX Readability and Value », « Escalation and Grandeur Without Clutter », « Slash VFX Recipes » et du skill
`roblox-modeles-3d`. Étiquettes : (mesuré) (vérifié) (règle) (à vérifier).

## Table des matières
1. Partir du rôle de l'effet
2. Couleur
3. Valeur (clair sur foncé)
4. Luminosité et bloom
5. Couches et orientation
6. Timing : la courbe d'intensité
7. Mouvement et courbes
8. Textures et flipbooks
9. Projectiles, slashes, beams, trails
10. Budgets

## 1. Partir du rôle de l'effet
- **Nommer le coup avant de dessiner** : compétence fréquente, ultime, invocation, buff, ramassage, aura.
  Le rôle fixe l'échelle. Une compétence à 1 s de recharge est petite, d'une teinte, brève (impacts ≈ 1 s, nettoyés
  à 3 s). Un ultime est mis en scène : il fige le lanceur quelques secondes, charge, utilise caméra et écran,
  laisse cratères et traces. (mesuré)
- **Dimensionner pour l'endroit d'où le joueur regarde.** Un impact est loin, sur un sol clair, et s'étale à plat :
  il faut lui donner taille, luminosité et hauteur. Une charge, elle, est proche de la caméra, contre le corps
  sombre du lanceur, et va vers l'intérieur : elle se lit facilement. (mesuré)
  - Un impact parmi beaucoup (rafale) : ≈ 10-13 studs. Un projectile qui est toute la compétence : 70-360 studs.
    Une explosion finale : 40-275 studs. (mesuré)
  - Un éclat de glace de 13 studs était un point depuis la caméra du lanceur ; à 2,5 fois la taille avec des
    couches chaudes à Brightness 12-60, il se lisait comme une explosion. (vérifié)
- **Emprunter le rythme et la silhouette d'une référence, pas sa couleur.** Les pièces de fans étudiées restent
  reconnaissables parce qu'elles gardent les temps, la forme et l'échelle du coup original. (mesuré)
- **Décider la forme dominante.** Spirale plate au sol = attaque de zone ; colonne verticale = pilier ; cône
  frontal = souffle dirigé. Un impact qui reste plat n'est qu'une trace au sol depuis la caméra : lancer aussi
  quelque chose vers le haut (langues de flamme, cristaux, colonne de fumée, débris). (mesuré)

## 2. Couleur
- **Choisir la palette d'abord**, environ cinq couleurs, et n'ajouter rien d'extérieur. (mesuré)
- Constructions de palette courantes (mesuré) :
  - **Une teinte** pour les compétences élémentaires (eau `#7ba5ff`, soin `#40ff40`, feu `#ff3c22`). La valeur vient
    de Brightness, LightEmission et d'un arrêt sombre dans le dégradé.
  - **Deux teintes voisines** (≈ 45-50° d'écart) : couches jumelées, une par teinte (0,01 d'écart en ZOffset), ou
    dégradé qui traverse la seconde.
  - **Accent complémentaire** : environ 10 % des couches. Un vrai choc complémentaire se garde pour les impacts,
    avec une couche noire entre les deux.
- **Énergie saturée, matière désaturée.** Anneaux, flammes, rayons : saturés. Débris, poussière, fumée : gris ou peu
  saturés. Le contraste donne le poids. Toujours associer les deux.
- **Dégradés porteurs de valeur** : une couche peut passer de clair et chaud à saturé, puis sombre, puis presque noir.
  À LightEmission 0, la queue sombre se rend en formes pleines : on obtient les noirs sans couche noire séparée.
  Les dégradés de feu finissent en noir et peuvent commencer bleus ou violets sur 10-25 % de la vie.
- **Fumée près du feu** prend la couleur du feu là où il l'éclaire (gris, `#ff5500`, gris) ; un ton sombre plat
  ressemble à un découpage. Loin du feu : paires chaude et grise, éclairées par la scène (LightInfluence 0,35-2).
- **Les lumières suivent la palette** : un PointLight par teinte.

## 3. Valeur (clair sur foncé)
Le brillant ne se lit que contre plus sombre. Moyens relevés (mesuré) :
- **Couches noires** : 7 % des émetteurs dans la première étude, 10-35 % dans les pièces centrées sur la valeur.
  - **Fond** : derrière la couleur (ZOffset -1 à -3), 1,1 à 4,5 fois sa taille.
  - **Accents** : devant et plus petits (traits d'encre, pupille).
  - **Jumeaux noirs** : copie de l'émetteur colorée en noir (Color `#000000` ou Brightness 0-0,01), même texture,
    même courbe de taille, même vie. Pour une forme asymétrique (croissant, lame), les deux doivent **verrouiller
    Rotation sur une même valeur** et partager RotSpeed, sinon le noir devient un croissant à part. (vérifié)
- **Noir sans noir** : sprite blanc à Brightness 0-0,01 ; copie sombre de la même teinte à Brightness 0,05-0,6, un
  cran derrière une copie à Brightness 3-6, de vie un dixième à un cinquième plus longue (beaucoup plus longue : elle
  reste seule à l'écran) ; queue sombre d'un dégradé.
- **Copies empilées** pour un dégradé interne : trois copies d'une feuille de flamme à Brightness 5, 2 et 1, ZOffset
  0, -0,1, -0,2, chacune un peu plus large et longue en vie que celle du dessus.
- **Lueur qui refroidit** : une copie à LightEmission 1 qui meurt la première, une à 0 qui dure plus.
- **Le blanc est une forme fine, pas un remplissage** : anneaux, croissants, vents, étoiles pointues à Brightness
  1-2 (67 couches mesurées). Le cœur chaud vient d'une couche colorée très brillante. Trois lueurs superposées vont
  au blanc : un disque blanc plein est une tache qui cache les formes.
- **Pile de trois valeurs sur un impact** : couleur à z, son jumeau noir à z ou z + 0,25, blanc à z + 1, tous brefs.
- **Encre saturée, jamais grise** (blue-black, encre de l'élément) : une couche sombre grise rend l'effet boueux.
  (mesuré, LihFolk, tests aveugles)
- **Rendu du noir** (vérifié) : LightEmission 0 = encre pleine ; 0,55 = voile sombre léger ; 1 = invisible.

## 4. Luminosité et bloom
- `Brightness` multiplie `Color`. Médiane ≈ 9 dans la première étude, la plupart des couches à 3-10 dans la seconde ;
  la couche la plus chaude d'un impact tourne autour de 15 (médiane), parfois 50 et plus. (mesuré)
- **Lire le `BloomEffect` du lieu avant de choisir Brightness** : un seuil de 1 fait fleurir Brightness 5 ; un
  seuil de 2 (nouveau lieu par défaut) demande des valeurs plus hautes.
- Rendu d'une forme orange (vérifié) : LightEmission 0 + Brightness 5-25 = jaune-orangé chaud qui fleurit sur fond
  sombre, pâle sur fond clair ; LightEmission 1 sur fond clair = presque disparu ; LightEmission -1 à -3 = saturé et
  plein.
- **Formes cel dures** : LightEmission 0 ou négatif, Brightness 5-55. **Lueurs et halos** : LightEmission 1,
  Brightness 1-6, souvent moins de 1. **Cœur blanc-chaud** : une ou deux couches avant à Brightness 50-150, avec une
  forme (pointes, étoile, anneau), pendant 0,03-0,1 s. (mesuré)
- Un `Decal` avec Color3 au-dessus de 1 est surbrillant et fleurit (vérifié) ; 2-20 sur les décals de shockwave.
- **Néon sur Parts** : il éclaircit tout. Partir de teintes plus profondes que la palette finale (référence SIX).

## 5. Couches et orientation
- **Beaucoup de couches, un sprite chacune** : un coup d'épée étudié a 40-60 couches distinctes ; un petit orbe 17.
  EmitCount médian 1 ; 37 % des émetteurs à Speed ≈ 0 (sprites empilés et décalés dans le temps). Gros nombres
  (10-160) seulement pour l'éparpillement ; flux soutenus à Rate 15-2000. (mesuré)

| Orientation | Pour | Part |
|---|---|---|
| FacingCamera | bouffées, lueurs, éclats, étoiles d'impact | 40 % |
| VelocityPerpendicular | anneaux plats, sceaux, croissants dans un plan fixe, marques au sol | 34 % |
| VelocityParallel | traînées : étincelles, langues de flamme, lignes de vitesse, débris | 23 % |
| FacingCameraWorldUp | colonnes montantes, particules droites | 3 % |

- **Un sprite plat veut une direction** : `VelocityPerpendicular` avec Speed minuscule (0,001). À Speed 0 il ne
  s'affiche pas. (vérifié)
- **Traînées** : `VelocityParallel` + `Squash` + `Rotation` -90 pour que l'axe long du sprite suive le mouvement.
  À -90 le haut de l'image mène ; à 90 c'est le bas ; à 0 l'image est en travers (une volée de lances à 0 vole de
  côté). Suit la vitesse de la particule, pas celle de la pièce : à Speed 0 elle n'a pas de direction. (vérifié)
- Paires miroir : deux copies à Rotation -90 et +90 = ailes symétriques.
- `ZOffset` : ≈ ±1 pour un orbe de 10 studs, 0-3 pour un impact, des dizaines pour une énorme explosion.
- `LockedToPart = true` pour ce qui suit la source (aura, torche) ; désactivé pour ce qui est projeté.
- `LightInfluence = 0` garde une couche lumineuse à sa couleur ; la fumée se lit mieux éclairée (0,35-1).
- `Drag` = demi-vie de la vitesse en secondes. `Shape` (Box, Sphere, Cylinder, Disc) émet depuis le volume ou la
  surface de la **pièce parente** (sous un Attachment, l'émission est un point) ; `ShapeInOut = Inward` sur une
  sphère rassemble les particules (anticipation) ; `ShapePartial` creuse un disque en anneau.

## 6. Timing : la courbe d'intensité
- **Tirer une fois, faire mourir à des moments différents.** L'ordre de disparition crée le sentiment de progression.
- **L'intensité ne fait que descendre** : (1) énergie et vent, (2) éparpillement (débris, éclats), flash disparu,
  (3) résidu (poussière, lueur, dernière fumée). Rien de plus intense ensuite.
  - **Exception utile** : la luminosité baisse mais la *masse* d'une explosion peut encore grandir. Sept explosions
    sur neuf grossissaient 0,25 à 1,35 s après le coup. Un finisher maximal au flash puis rétrécissant fait « pop ».
    La masse vient de couches **corps** (croissants, langues, bouffées) qui survivent au flash ; éclats et étincelles
    sont des accents, pas de la masse. (mesuré)
- **Décaler cause et effet.** Rien ne part en même temps (mur, puis dragon 0,4 s après, puis coup, puis fissures, puis
  débris). Couches simultanées = bruit.
- **Anneau de choc** : disque néon fin et plat qui passe de petit à énorme en 0,2 s avec Transparency 0 → 1.

| Couche | Durée de vie (mesuré) |
|---|---|
| Flash, impact frames | 0,03-0,15 s |
| Croissants et slashes | 0,15-0,4 s |
| Corps d'une explosion | 0,35-1,2 s |
| Anneaux et débris | 0,4-1,4 s |
| Fumée et marques au sol | 1-3 s, brûlure jusqu'à 6 s |

- **Avant le coup** : anticipation 0,1-0,6 s (jusqu'à 1,35 s pour un gros coup) : énergie qui converge, particules à
  Speed négatif ou `Inward`, implosion (anneau pointu de 11 à 0 en 0,15-0,2 s), minuscule charge qui se libère dix
  fois plus grande.
- **Tirer le coup un peu tôt** (0,01-0,1 s avant l'arrivée) et accélérer dedans.
- **Le coup** : flash à 0, tout le reste à +0,03 s ou plus, par pas de 0,025-0,05 s. Le flash est la plus grande chose
  à l'écran ; son corps est une forme pointue pleine, la ligne fine n'est qu'un ajout (une étoile à quatre rayons
  seule devient deux faisceaux en V après rotation).
- **Après** : couches qui s'attardent plus lentes (TimeScale 0,6-0,95), +20 % de croissance sur 2 s ; combos =
  dupliquer l'impact et décaler les copies de 0,1-0,15 s ; second coup ≈ 1,4 s plus tard, 1,6-1,8 fois plus grand,
  avec un coup de caméra.
- **« Si vos effets paraissent longs, ils sont beaucoup trop longs. »** (LihFolk, VFX Design Playbook)

## 7. Mouvement et courbes
- **Jaillir puis s'arrêter** : Speed élevé avec fort Drag (45-75 à Drag 16 ; 25-60 à Drag 6 ; traînées à 1000-2000 sur
  0,1-0,2 s). Une dérive lente constante fait flottant. Débris : Acceleration -15 à -27.
- **Tailles qui claquent** : `0:0, 0.1:pic, 1:0` pour les débris ; un flash commence grand et rétrécit ; les anneaux
  grandissent en ease-out ; un `Squash` de 2 à 0 sur 2 % de la vie donne du claquant à un orbe.
- **Tenir puis claquer** : Transparency à 0 sur les 27-30 % premiers puis 0,8 vers 36 % ; pour les sprites tenus :
  1 → 0 en 20 % de la vie, tenu jusqu'à 80 %, puis retour à 1.
- Des clés de Transparency au-dessus de 1 font disparaître la particule avant la fin de sa vie ; une Transparency
  négative ne rend pas une texture douce pleine. (vérifié)
- **Effet glitch** : inverser Squash de +3 à -3 au milieu d'un flash court.

## 8. Textures et flipbooks
- Les textures intégrées `rbxasset://textures/particles/*` ne sont que des **bouche-trous** ; un effet fini a ses
  propres textures. Liste utilisable sans ressource externe : voir `auras.md` (Pièges).
- **Flipbook** : une feuille de frames jouée par particule. Dispositions courantes 4x4 (16 frames) et 8x8 (64) ;
  dimensions en puissance de deux ; **marges transparentes** entre frames à cause du mipmapping. `FlipbookMode`
  OneShot joue la feuille une fois sur la vie de la particule (ignore `FlipbookFramerate`) : caler `Lifetime` sur
  l'animation ; `Random` à débit bas ou nul donne de la variété organique ; `FlipbookBlendFrames` adoucit.
- **Précharger** les atlas : `ContentProvider:PreloadAsync`.
- **Sens des textures sur Trail et Beam** (vérifié) : l'axe vertical de l'image court le long du ruban, l'horizontal
  en travers ; sur un Trail le haut de l'image est à la tête et la gauche à `Attachment0`. Dessiner des **bandes
  verticales**. 58 trails sur 66 étudiés ont une texture : un Trail sans texture est une bande de couleur plate.
- Dessin procédural (numpy) et rendu Blender de flipbooks existent dans les sources (`vfxtex.py`, `vfxblender.py`) ;
  voir `sources-et-licences.md`.

## 9. Projectiles, slashes, beams, trails
- **Projectile = tête + rubans + particules perdues.** Tête : un sprite (`VelocityParallel`), effacé à l'impact
  (`Clear()`). Rubans : 2-3 Trails texturés sur ≈ 5 studs (net, doux bombé, tentacule court). Particules perdues :
  15-60/s avec gravité ou drag, non verrouillées. Un sprite avec un mince trail « flotte » au lieu d'être lancé.
- **Trajectoires** : courbes de Bézier à 2-3 points de contrôle 10-25 studs plus haut ; temps de vol propre à chaque
  projectile (0,65-1,5 s) pour que les coups tambourinent ; volées de 10-15 sources, une toutes les 0,1 s.
- **Tout ce qui bouge porte sa vitesse** : traînées derrière, anneaux de vent vers l'arrière (Speed négatif),
  poussée d'une image au lancement.
- **Slashes dessinés dans le temps** : un croissant plat (≈ 6,6 studs, 0,2-0,3 s) + ≈ 5 points invisibles le long de
  l'arc, chacun émettant des étincelles 0,04-0,05 s après le précédent : l'œil suit la lame.
- **Dashes et estocs** : flash d'une image (0,04 s) à 155-444 studs/s avec `Squash` -0,5 = traînée de mouvement,
  couplé à un vrai déplacement (≈ 15 studs en 0,075 s).
- **Beams tenus** : 2-3 Beams face caméra (largeur 5-12), chacun avec son `TextureLength` et `TextureSpeed` pour
  que les défilements ne s'alignent pas ; remplissage de traînées à Rate 500-2000 ; museau en couronne de beams
  courts ; tenue 3,5-5 s puis effondrement des largeurs en 0,5-1 s. Beam de lancement : largeur 40-200 → 0 en
  0,15-0,4 s avec bande transparente aux deux bouts. Au moins 20 `Segments` pour une courbe visible.
- **Trails d'arme** par paires : cœur chaud (Lifetime 0,04-0,15, Brightness 10-30) et volute large douce
  (Lifetime 0,15-0,4, LightEmission 0,55-0,75), toutes deux avec `WidthScale` décroissant jusqu'à 0. Activés
  seulement pendant le coup. Les trails conviennent aux arcs de moins de ≈ 120° ; au-delà, dessiner une forme
  (croissant). Voir `animation-attaques.md`.
- **Croissant sans mesh** : un Trail balayé par un modèle qui tourne (Spin 160°, Duration 0,14 s, Quart Out) ; un
  slash plat vu d'une caméra basse est presque invisible : vérifier à la hauteur de caméra réelle du jeu.
- **Orbe soutenu** (squelette) : toutes couches à Speed 0,001, `LockedToPart`, Rate 2-4, Lifetime 0,5-1,
  Transparency `0:1, 0.5:0, 1:1`, Rotation aléatoire. Échelle : cœur 1, anneaux ≈ 2, halo ≈ 3,5, fond noir ≈ 4,5.
  De l'avant vers l'arrière : lignes noires (+0,4), anneau dur (+0,3), pupille noire (+0,1), cœur (0), anneau
  externe (-1), halo (-1,05), fond noir (-1,1).
- **Squelette d'impact** : voir `animation-attaques.md` §VFX et la table dans les sources
  (`vfx-craft.md` §4) : anticipation -0,15 s, flash 0, étoiles +0,03 s, fond noir, traînées +0,05 s, anneau, fumée,
  braises, lumière.

## 10. Budgets
- Quelques centaines de particules par effet ; émission plafonnée près de 400/s (100 sur mobile) selon le guide
  du moteur. Le coût suit la surface d'écran couverte : de grandes couches transparentes superposées coûtent plus
  que beaucoup de petites. (règle)
- **Chaque émetteur est un appel de dessin** (pas de regroupement). Un coup étudié = 40-60 émetteurs pendant
  ≈ 1 s ; un effet permanent doit être bien plus maigre. Ne pas modifier les propriétés à chaque image. (mesuré)
- Pièces d'effet : ancrées, sans collision, ni requête, ni contact, ni ombres. La physique de débris est une cause
  fréquente de lag.
- Plafonds de particules de référence : 900 sur PC, 360 sur mobile (LihFolk). **Mais** la limite pratique est
  l'écran et la silhouette, pas le plafond : un effet à 150 particules a perdu des points par encombrement.
- Mettre en pool les effets qui se répètent (flashs de bouche, pas). Variante allégée selon `SavedQualityLevel`.
