# Auras, boucliers, statuts, charges et éveils

Sources : skill `roblox-modeles-3d` (`references/auras-vfx.md`, auras SIX), note LihFolk « Auras, Shields and Status
Effects », « Escalation and Grandeur Without Clutter », preset `power_aura` d'EasyVFX (`src/Plugin/Shared/Presets.luau`),
`vfx-motion.md` (squelette d'orbe).

## Table des matières
1. Ce qu'est une aura, et en quoi elle diffère d'un coup
2. Méthode « petite puis grande » (référence SIX)
3. Identité : forme, mouvement, rythme
4. Recette d'aura persistante par particules (LihFolk)
5. Intensité : un curseur, pas un interrupteur
6. Accrocher à un personnage
7. Boucliers et statuts
8. Éveil et changement d'état
9. Anatomie d'un preset (EasyVFX)
10. Architecture de code d'un kit d'aura (référence SIX)
11. Pièges
12. Synthèse « aura de style anime » (à valider en pratique)

## 1. Une aura n'est pas un coup
Une aura reste sur le personnage des secondes ou des minutes. Elle suit donc d'autres règles qu'un impact :

| Règle | Coup ponctuel | Persistant (aura, bouclier, statut) |
|---|---|---|
| Émission | `Emit` par comptes | flux à bas `Rate`, 3-8 par seconde et par couche |
| Particules vivantes | 20-80 pendant moins d'une seconde | 10-20 aussi longtemps que ça dure |
| Placement | espace monde, au point d'impact | Attachments sur le personnage, adornments avec la racine pour `Adornee` |
| Distance | culling au-delà de ≈ 220 studs | **sommeil** au-delà de 160 studs, réveil en dessous de 136 |
| Lumière | une courte impulsion | aucune par défaut ; une seule, faible, au-dessus et derrière si demandée |
| Part d'écran | brève, peut être grande | petite et stable ; **le corps reste dégagé** |

Arithmétique : 15 particules par aura × 12 joueurs = 180 particules en permanence, soit un cinquième du plafond PC
de 900 avant toute attaque. Les couches persistantes doivent donc être bon marché. (règle, LihFolk)

Le personnage est regardé tout le temps par son propriétaire : l'aura ne doit **jamais le teindre ni le masquer**.

## 2. Méthode « petite puis grande » (référence SIX)
On dessine d'abord **en petit**, au contact du corps, là où le détail se soigne, puis on agrandit couche par couche,
en vérifiant chaque couche en capture.

1. **Couche 1, petite** : détails accrochés au corps (couronne au-dessus de la tête, cape, mains, brassards, halo).
   Gros plan à 5-7 studs, **de face ET de dos** (une cape se voit de dos).
2. **Couche 2, moyenne** : orbites et rythmes autour du corps, rayon ≈ 3 studs.
3. **Couche 3, grande** : sceau au sol (rayon 10-12) et forme géante au-dessus (9-12 studs), lumière ; « éveil » au
   changement d'état (onde au sol, forme qui descend en fondu).
4. **Galerie de mannequins** : toutes les variantes côte à côte ; chacune doit se reconnaître **de loin**.

Lisibilité de combat (référence SIX) : sceaux au sol très transparents (Transparency de base 0,45-0,7) ; un grand
élément vertical ne masque jamais le personnage (faisceaux qui s'effacent vers le haut, pas de plaques opaques) ; le
corps reste lisible sous l'aura (`Highlight` FillTransparency ≥ 0,86 dans SIX ; LihFolk va plus loin avec 1 et
n'utilise que le contour).

## 3. Identité : forme, mouvement, rythme
Une identité = **forme + mouvement + rythme**, pas seulement une couleur. Exemples de la référence SIX :
- majesté verticale et lente (couronne, soleil) ;
- orbites et hasard (pièces, cartes, roue) ;
- tremblement et convergence (halo brisé, glitch, particules aspirées) ;
- rythme de travail (briques qui s'empilent, marteau) ;
- fluidité et regard (rubans d'eau, œil qui suit la caméra) ;
- crans exacts (cadran, métronome, cube).

Respecter la direction artistique fournie (symboles imposés, « rien d'un autre jeu »). Emprunter le **rythme et la
silhouette** d'une référence, pas sa couleur (voir `vfx-principes.md` §1).

## 4. Recette d'aura persistante par particules (LihFolk, intensité 1, échelle 1)
| Couche | Chiffres | Rôle |
|---|---|---|
| Bord | `Highlight` sur le personnage, FillTransparency 1, OutlineTransparency 0,3, DepthMode Occluded, couleur de l'élément | la teinte sur la silhouette, rien sur le corps |
| Particules d'énergie | depuis un Attachment aux pieds, Rate 7, vie 1,1-1,6 s, vitesse 1,2-2,6 vers le haut (cône 70°), Acceleration +2,5 Y, taille 0 → 0,22 → 0 | énergie qui monte |
| Éclats sombres | Rate 3, vie 0,9-1,3 s, éclats carrés, LightEmission 0 | couche de valeur sombre |
| Anneau au sol | anneau de 2,55-2,8 studs qui « respire » à 2,4 rad/s sur un anneau plus sombre et plus large | ancre l'aura sur n'importe quel sol |
| Volutes en orbite | 2 Trails (vie 0,35) entre paires d'Attachments à rayon 2,1, sens opposés, 2,4-3,2 rad/s | mouvement **autour** du corps, pas en travers |
| Lumière | éteinte par défaut ; sinon Brightness 0,6, Range 8, à 3,5 studs en haut et 1,5 derrière | une lumière proche teinte le corps : option |

Environ 15 particules vivantes, 2 Trails, 2 adornments, 1 Highlight. Une couche à 5 par seconde sur la main reste
invisible : sur les mains, voir les pièges.

## 5. Intensité : un curseur, pas un interrupteur
Un nombre de 0 à 1 pilote le `Rate` des particules, l'`OutlineTransparency` du bord (1 à 0, 0,3 à 1),
la transparence de l'anneau et le tracé des volutes. On y projette les **paliers** (par exemple 1 charge = 0,4,
3 charges = 0,75, 5 charges = 1) : **une aura grandit au lieu d'accumuler des couches**. Même idée que la fonction
de fondu de la référence SIX : `F(base, s) = 1 - (1 - base) * s` pour les transparences, tailles × (0,3 + 0,7·s).

## 6. Accrocher à un personnage
- Un `Attachment` sur le `HumanoidRootPart` suit sans soudure, sans masse, sans drapeau `Massless`.
- Émetteurs, Trails et lumières se parentent à des Attachments ; anneaux et disques sont des adornments avec la
  racine pour `Adornee`. Les pieds sont à `-(root.Size.Y / 2 + Humanoid.HipHeight)` du centre de la racine en R15 ;
  -3 en R6.
- **Le nettoyage tient en une liste** : garder tout ce qu'on crée sur le personnage dans une table et tout détruire
  d'un coup (fin d'effet, personnage retiré).
- Des Parts néon soudées au torse sont la manière classique de teindre un personnage en vert : garder la lueur sur la
  silhouette (bord) et autour du corps (volutes, anneau).
- Effets **côté client**, dans un dossier de la caméra, rien au-delà de ≈ 140 studs (SIX) ; états répliqués en
  **attributs** pour que ceux qui rejoignent en cours de partie voient aussi.

## 7. Boucliers et statuts
- **Bulle** : `Ball` en matériau `ForceField` (animé, lumineux sur les bords), rayon 0,6 × la hauteur du personnage
  borné à 3-8 studs ; bord `Highlight` qui respire de 0,1 à 7,5 rad/s ; apparition en ease-out-back sur 0,22 s ;
  anchoré et déplacé sur la racine à chaque image, pas de soudure.
- **Ondulation d'impact** : anneau sur le plan tangent au point touché, rayon 0,2 → 1,8 et transparence 0 → 1 en
  0,35 s ; 10 étincelles vers l'extérieur ; 4 ondulations maximum, la plus ancienne retirée.
- **Rupture** : coque ×1,3 en 0,18 s en disparaissant ; 22 éclats et 12 étincelles ; anneau horizontal de R à
  2,2 R en 0,32 s ; lumière 2 → 0 en 0,25 s ; tout disparu 0,8 s après. Un bouclier qui expire s'efface sobrement en
  0,25 s : l'éclatement est réservé au bouclier vaincu.
- **Statuts** : une ou deux couches chacun pour que trois statuts à la fois restent lisibles.

| Statut | Visuel | Cadence |
|---|---|---|
| Brûlure | bord orange + braises depuis les pieds | 6/s, vie 0,8 s |
| Gel / ralenti | bord bleu glace + givre qui tombe ; **ralentir l'animation** en conséquence | 3/s |
| Poison | bulles vertes depuis la poitrine | 4/s |
| Étourdi | 3 petites étoiles en orbite au-dessus de la tête (rayon 0,9, 4 rad/s) | Trails ou 3 pièces |
| Régénération | pulsation douce à chaque tick : un anneau au sol + 3 particules | 1 par tick |
| Renforcé | l'aura de l'élément à intensité 0,4-1 | §4 |

Si deux statuts veulent le bord, le plus fort le prend et l'autre n'utilise que des particules (un `Highlight` par
système).

## 8. Éveil et changement d'état
- **L'éveil est un événement**, pas un état : onde au sol, forme qui descend en fondu, sceau qui s'allume. On passe
  d'une intensité à une autre par un instant mis en scène (anticipation → libération → retombée), puis on revient à
  un régime stable plus riche que le précédent.
- **Impulsions de niveau** (LihFolk) : *soin* = anneau qui s'étend de 1,2 à 4,5 studs en 0,55 s ; *buff* = anneau qui
  **implose** (4,5 → 1,1 en 0,32 s) puis pop et volées de traînées vers le haut ; *level-up* = deux anneaux aux pieds
  qui escaladent, anneau de balayage qui monte au-delà de la tête, pilier de lumière qui commence **au-dessus** de la
  tête. Implose-puis-pop se distingue de l'anneau sortant sans lire la couleur.
- **Escalade** : un seul élément d'environnement croissant par mouvement (vortex, sceau, fissures, aura qui monte le
  long du corps, ciel qui s'assombrit). Deux qui montent en même temps se concurrencent. C'est le premier à couper
  si la silhouette souffre. (mesuré)

## 9. Anatomie d'un preset (EasyVFX)
Un preset est une **table de données**, pas du code : `id`, `category`, `kind` (`loop`), `placement` (`ground`),
`area`, `defaults` (couleurs `color1`, `color2`, `trigger`, `interval`) et une liste de `layers` typées :
- `shape` (Lines, Ring, etc.) avec `attrs` (Count, Mode, Cone, Distance0/1, Length, Width, Duration, Stagger) ;
- `particles` (texture, rate, taille/transparence en clés, lifetime, speed, accel, lightEmission, forme) ;
- `light` (brightness, range, color).
Les couleurs y sont des **jetons de palette** (`"p"` primaire, `"s"` secondaire, `"w"` blanc), ce qui permet de
recolorer tout l'effet en changeant deux valeurs.
`power_aura` = 5 traînées montantes (cône 6°, distance 0 → 7, durée 0,5 s, décalage 0,2 s) + 25 particules/s de
lueur (taille 0,6 → 0, vie 0,5-0,9 s, accélération +14 en Y) + une lumière (2, portée 12) : **trois couches, un
programme minimal et recolorable**. À retenir : une aura bon marché tient dans une table de couches décrite par rôle.

## 10. Architecture de code d'un kit d'aura (référence SIX)
Un **kit** par aura (`newKit`) : `K.p` (pièce cachée par défaut dans un groupe de couche), `K.many`, `K.att`
(Attachment sur une partie du corps, suit l'animation), `K.wa` (Attachment libre sur une pièce hôte à CFrame
identité, `.Position` en coordonnées monde), `K.host` (pièce invisible porteuse d'émetteur), `K.emit(parent, props,
{débit1, débit2, débit3})`, `K.beam`, `K.trail`, `K.light`, `K.layer(nom, s)` (cache tout une seule fois quand s = 0),
`K.step` (fondus lissés s1/s2/s3 + éveil). Helpers de géométrie : `circle`, `ray`, `line`, `polygon`, `hexagram`,
`diamond` (4 WedgePart), `stepAngle` (rotation par crans amortis), `VERTICAL = CFrame.Angles(pi/2, 0, 0)`.
Qualité mobile : `Q(n)` réduit la géométrie de 40 % et les débits × QK. Mesure SIX : 60 i/s avec six auras pleines
(≈ 1 400 pièces) sur PC. Un effet qui flotte volontairement porte l'attribut `Flottant = true` (détecteur de pièces
détachées du skill `roblox-modeles-3d`).

## 11. Pièges
- **Néon** : il éclaircit tout, les palettes virent au jaune citron ou au blanc. Partir de teintes plus profondes
  (or (196,92,8)/(235,140,22), orange de forge (225,85,15), jade (25,150,90)).
- **Particules sur les mains** : petites, elles restent cachées DANS la main. Taille ≥ 0,9, ZOffset 1, débit ≥ 15/s ;
  5/s ne se voit pas.
- **Textures sans ressource externe** : `rbxasset://textures/particles/` → `fire_main`, `sparkles_main`,
  `smoke_main`, `forcefield_glow_main`, `forcefield_vortex_main`, `explosion01_shockwave_main` (onde),
  `explosion01_core_main`, `explosion01_implosion_main`, `fire_sparks_main` (braises), `SquareParticle.png`
  (confettis). Bouche-trous seulement.
- **Beam** : `FaceCamera = true` évite les problèmes d'orientation ; la courbure suit l'axe X des Attachments
  (CurveSize0 vers +X de l'Attachment0, CurveSize1 vers -X de l'Attachment1) → tourner l'Attachment pour courber
  vers l'arrière (cape). Sans texture = ruban en dégradé ; avec `fire_main` + `TextureSpeed` = flammes qui coulent.
- **Trail** sur une pièce ancrée déplacée par CFrame : marche. Éviter les retours brusques (trait à travers l'écran) :
  trajectoires continues, aller-retour en cosinus, pas de modulo.
- **ParticleEmitter Shape = Sphere + ShapeInOut = Inward** sur une pièce hôte de 16 studs = particules aspirées vers
  le personnage. Les formes Sphere/Cylinder ne s'affichent pas bien parentées à un Attachment : prendre une
  `BasePart` (peut être minuscule et invisible).
- **Matériau ForceField** = verre/miroir lumineux chatoyant, bien meilleur que Glass la nuit.
- **SurfaceGui** sur une pièce à Transparency 1 s'affiche quand même (cartes, pièces gravées). Glyphes : ✦ s'affiche
  en case vide ; ♠ ♥ ♦ ♣ et les chiffres s'affichent.
- **Mannequins de test** : `Players:CreateHumanoidModelFromDescription` donne des corps noirs en Play → régler les
  couleurs du HumanoidDescription. HumanoidRootPart ancré, pieds posés : y = HipHeight + RootPart.Size.Y/2.
- **Lumière de test** : ClockTime ≈ 18,4 avec Ambient/OutdoorAmbient (95,95,115) pour voir à la fois le corps et la
  lueur.
- **Lumières près du corps** : elles teintent le corps (vert, etc.) : option, jamais par défaut. (LihFolk)
- **Aura qui cache le personnage** : une grande nappe translucide autour du corps le délave. Utiliser bord et
  volutes. (LihFolk, SIX)

## 12. Synthèse « aura de style anime » (ma synthèse, à valider en pratique)
Ce qui suit n'est pas tiré d'une source unique : c'est ce que je déduis en croisant les principes ci-dessus avec la
liste des effets du pack ParticleFX (Power-Up Aura, Dark Anime Aura, Awakening Burst, Chakra Energy Charge) et les
presets EasyVFX. **À tester et corriger avec tes retours.**
- **Flammes d'aura** : traînées `VelocityParallel` qui montent le long du corps, avec `Squash`, en deux ou trois
  copies (cœur très brillant, corps coloré, fond sombre) : le « dégradé interne » de `vfx-principes.md` §3.
- **Cheveux et vêtements qui flottent** : relèvent de l'animation (secondary motion) et de l'accessoire, pas de
  l'aura ; à traiter côté animation (`animation-attaques.md`).
- **Éclairs d'énergie** autour du corps : Beams courts à segments nombreux, `TextureSpeed` élevé, vie brève ; accent
  d'une seconde teinte (≈ 10 % des couches).
- **Sol qui réagit** : sceau au sol transparent, poussière montante, petits débris qui s'élèvent ; rayon 10-12 studs.
- **Éveil** : anticipation (convergence 0,3-0,6 s, aura basse), flash d'une ou deux images, onde au sol, régime
  stable plus brillant. Voir §8.
- **Aura sombre** : inversion de valeur (cœur noir devant un halo blanc additif) ; une seule teinte d'accent ;
  jumeaux noir et blanc des mêmes particules (`vfx-motion.md`, `vfx-principes.md` §3).
