# Animations d'attaque : anatomie, timing, marqueurs, VFX synchronisés

> **Mis à jour par la pratique** : voir `LESSONS.md` (prioritaire) et `methodes-eprouvees.md`. Notamment, la traînée et la touche sont calculées depuis le clip échantillonné (§5), le rythme s'écrit en phrases et l'arrêt sur image va par paliers (0,03 → 0,24 s, §9), et les effets n'ont jamais d'aplat (§10).

Sources : notes LihFolk `08 Animation` (« Combat Animation Craft », « Timing Spacing and Frame Charts »,
« Spec-Driven Move Authoring », « VFX Timing with Animation », « Hit Reactions Stagger and Hit-Stop »,
« Blade Grip and Wrist Limits »), `PIPELINE.md` et `CATALOG.csv` du pack d'animations LihFolk,
`character-animation.md` du skill adnvli (format d'animation par script), `roblox-animation` de nonlooped.
Étiquettes : (mesuré) (vérifié) (règle) (à vérifier).

## Table des matières
1. Anatomie d'une attaque
2. Tableau de frames
3. Anticipation sans latence
4. Frappe, smears et trails
5. Espacement (easing) et densité de clés
6. Poses, silhouette, bras et lame
7. Hit, marqueurs et serveur
8. Hit-stop
9. Récupération, annulation, combos
10. Escalade : combos, spins, finishers
11. VFX synchronisés sur l'animation
12. Dash, estoc, projectile, ultime
13. Limites physiques à respecter
14. Idées à valider pour le style anime

## 1. Anatomie d'une attaque
Vocabulaire des jeux de combat :

| Phase | Aussi appelée | Ce que fait l'animation | Ce que fait le gameplay |
|---|---|---|---|
| **Démarrage** | anticipation | montre ce qui arrive | pas de dégâts ; souvent interruptible |
| **Actif** | frappe, contact | l'arme traverse la zone de coup | les dégâts peuvent toucher |
| **Récupération** | suite du mouvement | retour à la garde | vulnérable ; annulable tard |

Deux nombres comptent : le **temps jusqu'au coup** (démarrage + frappe) = réactivité ; la **durée totale** (avant la
prochaine action) = engagement. Un combo a des ouvertures rapides et un finisher plus lent et plus gros ; le
démarrage long du finisher est accepté parce que le joueur a choisi de continuer.

Valeurs de référence LihFolk, en secondes jusqu'au coup / écart minimal entre attaques (mesuré, un jeu) :
épée 0,20 / 0,20 / 0,217 / 0,367 (finisher en fente), écart 0,42 ; katana 0,217 / 0,217 / 0,20 / 0,383, écart 0,42 ;
bâton 0,40 / 0,38 / 0,62, écart 0,6 ; lourd 0,42 / 0,38 / 0,74, écart 0,7.

## 2. Tableau de frames (à écrire avant les poses)
Animation à **30 images/s**. Marquer d'abord les frames de gameplay (coup, annulation, fin), puis les segments
rapides (frappe) et lents (montée de l'anticipation, retombée), puis où il faut plus d'intermédiaires.
Exemples du pack LihFolk (catalogue, durées en frames, marqueurs `Nom@frame`) :

| Clip | Frames | Marqueurs |
|---|---|---|
| SwordLight1 | 25 | TrailOn@7, Hit@10, TrailOff@13, ComboWindow@17 |
| SwordLight3 | 35 | TrailOn@11, Hit@14, TrailOff@17 |
| SwordHeavy | 53 | TrailOn@20, Hit@23, TrailOff@28, CanCancel@40 |
| SwordParry | 33 | ParryStart@2, BlockHold@6, ParryEnd@9, Deflect@14 |

Lecture : coup léger = **anticipation ≈ 7-10 frames, frappe ≈ 3 frames, récupération ≈ 12 frames** ; coup lourd =
anticipation ≈ 20 frames (0,67 s) et fenêtre d'annulation tardive. Le `TrailOn` précède le `Hit` de 3 frames.

## 3. Anticipation sans latence
- L'attaque du joueur doit réagir **dès la frame d'entrée** : frame 0-1, quelque chose bouge (épaule qui baisse,
  hanches qui commencent à tourner). Frames 1-5 : pose d'armement. Standard de référence : **2-6 frames** pour un
  coup léger, **6-15** pour un lourd. (mesuré)
- **Cacher l'anticipation dans le coup précédent** : en combo, la suite du coup N est l'armement du coup N+1 ; chaque
  coup démarre sur la pose que le précédent tient à son raccord et finit sur la pose de repos de la classe.
- **La direction du prochain coup doit être évidente** : lame armée du côté d'où elle viendra, torse tourné à
  l'opposé (≈ 24° de lacet de racine dans les coupes plates de la référence), poids sur le pied arrière.
- Une anticipation **plus longue que l'action** : règle de la checklist LihFolk (« anticipation longer than the
  action, and the action takes 2-4 frames for hits »).

## 4. Frappe, smears et trails
- **La frappe est rapide** : 1 à 3 frames à 30 i/s. Vitesse de lame à l'impact mesurée 1 000-2 000 °/s ; les
  vitesses articulaires soutenues des bras sont plafonnées à 2 200-2 600 °/s **hors** frames actives (la frappe peut
  dépasser : territoire du smear). (mesuré)
- **Arriver à pleine vitesse, ralentir après le contact** (ne pas « entrer en douceur » dans le contact).
- **Smears sur un rig rigide** : un rig Roblox ne se déforme pas, donc le smear vient d'ailleurs :
  - **Trails** entre deux Attachments sur la lame, activés **seulement** pendant la frappe (marqueurs
    `TrailOn`/`TrailOff`) ;
  - **Mesh de smear** : croissant spawné le long de l'arc pendant 2-4 frames ;
  - **Images rémanentes** : quelques copies de l'arme qui s'estompent ;
  - **Écrasement du corps** : tronc comprimé dans la frappe, étendu au contact.
- **Trails seulement sur les arcs de moins de ≈ 120°.** Un bras qui balaie 150-350° autour du corps enroule un ruban
  autour du personnage même avec une fenêtre de 0,24 s : LihFolk a retiré les trails des coups de base et les a
  remplacés par des **croissants** dessinés. Avant d'activer un Trail, appeler `Trail:Clear()` sinon il se relie à
  l'endroit où la lame était à la dernière activation (traînée à travers le corps). (mesuré)
- Fenêtre de trail historique : allumé à `Hit - 0,12 s`, éteint 0,24 s plus tard ; aujourd'hui piloté par marqueurs.

## 5. Espacement (easing) et densité de clés
- Entre deux clés, l'Animator calcule `alpha = easing(u)` avec `u` de 0 à 1 sur le segment puis mélange les poses.
  L'easing **façonne le segment**, pas la pose.
- Styles : Linear, Constant, Cubic, CubicV2, Elastic, Bounce ; directions In, Out, InOut. Presets de la pipeline
  LihFolk : `smooth` (arrive doucement, repart doucement), `snap` (arrive à pleine vitesse et s'arrête net : impacts),
  `launch` (entre doucement dans l'anticipation, repart vite), `flat` (long coussin ou maintien mouvant), `hold`
  (constant). Pas de Linear sauf jambes IK et rotation de roulade.
- **L'easing d'une clé façonne le segment qui la quitte** (note LihFolk « Spec-Driven Move Authoring », *à vérifier*
  dans Studio : la source de `character-animation.md` dit seulement que « le plus proche s'applique »).
- **Intermédiaires denses sur la frappe** : la baker de référence échantillonnait les segments de frappe toutes les
  **0,035-0,045 s** au lieu de 0,1 s ; avec des clés rares, l'interpolation en espace articulaire coupe le coin d'un
  grand arc. (mesuré)
- **Un grand arc veut une clé au milieu** : un chop au-dessus de la tête qui finit bas de l'autre côté passerait à
  travers le corps par le chemin le plus court ; une rotation de 175° ou plus est refusée par l'outil de
  `character-animation.md`, qui insère des intermédiaires par le chemin court pour toute rotation de plus de 90°.
  Écrire les **poses clés**, pas l'arithmétique.
- **Chevauchement** (overlap) : décaler tête, bras, avant-bras et mains de 1 à 8 frames derrière le torse ; sur les
  boucles, en rebouclant. **Arcs** : les membres sont visés puis interpolés en rotations, donc les mains suivent des
  arcs. **Poids** : le bassin se déplace sur le pied d'appui ; les contacts sont au plus bas, avec une pose basse
  après l'impact.

## 6. Poses, silhouette, bras et lame
- **Lire en silhouette** de face, de trois quarts et de profil : c'est le test principal des clés. Vérifier sur une
  planche de poses.
- **Format de pose recommandé** (outil `animate.mjs`) : `aim: [droite, haut, avant]` pour épaules et hanches (direction
  de l'humérus ou de la cuisse, `[0,-1,0]` = bras pendant), `bendToward` (où plie le coude/genou), `bend: degrés`
  (coude/genou, 0 = tendu), `rotation: [x,y,z]` pour tronc, tête, poignets, chevilles, `position` pour la racine.
  Préférer `aim` et `bend` aux rotations d'Euler composées à la main : c'est là que les poses se trompent.
- **`aimAt`** place l'extrémité du membre à un point en studs depuis le centre du HumanoidRootPart : pieds au sol,
  main sur une garde. Deux clés consécutives avec le même point = **pied planté** (re-résolu toutes les 1/30 s).
  Pour un pas, donner un autre point au pied et le lever sur une clé intermédiaire.
- **Prise à deux mains** : `grip` place la main gauche sur la poignée à une distance de la main droite ; la poignée
  doit rester à portée du bras gauche (épaules larges en Roblox) : ramener la main droite vers le centre avant.
- **Prise de l'épée** : poignée roulée de +45° autour de son axe pour que le vrai tranchant mène les coupes avant
  (`Tool.Grip = CFrame.fromEulerAnglesYXZ(math.rad(30), math.rad(-45), 0)` dans le pack LihFolk). Un clip qui
  suppose un autre roulis doit déclarer `GRIP_ROLL`, et le code de jeu doit alors régler `Tool.Grip` pendant la piste.
- **Torsion du bras** : le contrôle LihFolk mesure `twist_max_deg_per_frame` (54 °/frame au pire sur la main de
  SwordLight1) et les inversions pendant la frappe (0 souhaité). Les poignets ont des limites : voir la note
  « Blade Grip and Wrist Limits » (*à relire en pratique*).
- **Hauteurs** : le sol est à 3,19 studs sous le centre du HumanoidRootPart en R15 (3 en R6) ; HipHeight 2,1924 ;
  une cheville R15 posée est à `up = -2,93`. Descente de racine : `y ≥ -1,0` à l'échelle 1. (mesuré)

## 7. Hit, marqueurs et serveur
- Le coup arrive sur **une frame précise et lisible** : lame à la cible, corps pleinement engagé. Placer un marqueur
  **`Hit`** sur cette frame (multi-coups : `Hit`, `Hit2`, ou un nom avec paramètre).
- **Les dégâts viennent des données, vérifiées contre les marqueurs** : le serveur applique le coup à
  `temps du marqueur - 0,06 s` et n'a jamais besoin de charger le clip. Effets et son (pic du craquement) se calent
  sur le même instant. (mesuré)
- **Maintien au contact** : 2-4 frames de vitesse quasi nulle au contact, puis 4-8 frames de retombée.
- **Écouter le marqueur** côté client : connecter `GetMarkerReachedSignal` **avant** `Play`, déconnecter à
  `Stopped`, fondu court `track:Play(0.05)` en combat, `Priority = Action4` pour les attaques.
- **Pièges** : double déclenchement si le clip complet et sa copie haut du corps jouent ensemble (écouter un seul) ;
  les marqueurs partent au temps de piste, pas au poids (un marqueur à 0,02 s part pendant le fondu) ; avec
  `AdjustSpeed(1,5)` un coup à 0,30 s de clip arrive à 0,20 s réel : **diviser par la vitesse**.
- **Marqueurs avec valeur** (commandes pour le code) : par exemple un nom + une chaîne de paramètres.

## 8. Hit-stop
Pause brève de l'attaquant et de la victime à l'impact : il donne du poids mieux que n'importe quelle pose.
- **À l'exécution, jamais cuit dans le clip** : un arrêt cuit fait ressembler les ratés à des coups touchés.
- **Court** : 30-60 ms pour un coup léger, 80-150 ms pour un lourd ou un finisher. Plus long = lag.
- **Les deux côtés** : geler la piste de l'attaquant et la réaction de la victime ; petit tremblement de caméra côté
  attaquant. Ne pas geler la physique ni les minuteries d'entrée, geler le visuel. (règle)
- Pause simple : `track:AdjustSpeed(0)` puis rétablir la vitesse mémorisée après `duration` ; **un seul rétablissement
  en attente par piste** (deux hit-stops empilés rétablissent la mauvaise vitesse).
- **Hit-stop de rattrapage** quand des VFX sont programmés sur l'horloge murale : ralentir à 0,12× pendant `d`, puis
  accélérer à 1,88× pendant `d` ; après `2d` la piste a rattrapé l'horloge et tous les effets pré-programmés restent
  alignés. Sans cela, l'épée arrive après ses étincelles dans les rafales. (mesuré)

## 9. Récupération, annulation, combos
- La récupération est **visuellement complète mais mécaniquement courte** : le joueur peut annuler vers une attaque,
  une esquive ou une parade avant la fin du clip. Marquer la **fenêtre d'annulation** dans le clip
  (`CancelOpen`, `CanCancel`, `ComboWindow`) ; le code la lit, le designer l'ajuste en déplaçant le marqueur.
- **Tampon d'entrée** : mémoriser l'entrée pendant le démarrage tardif et la phase active, l'exécuter à l'ouverture
  de la fenêtre. Sans tampon, le joueur a l'impression de perdre des entrées.
- **Mouvement pendant l'attaque** : facteur de vitesse 0,55, puis 0,6, puis 0,9 (plus de liberté a mieux marché).
- **Finir sur le repos de la classe** : une animation à un coup garde sa dernière pose puis s'efface en 0,3 s ;
  la dernière frame reste à moins de 75° par articulation de bras de l'idle. (mesuré)
- Idée de pack : plusieurs coups liés partagent leurs poses de raccord pour que la chaîne soit fluide.

## 10. Escalade : combos, spins, finishers
D'après deux séries d'évaluations à l'aveugle (3 relecteurs, médiane) d'une attaque à trois tours d'épée : v1 = VFX
8,1 ; v2.1 avec vortex + cercle de runes + fumée + anneaux en plus = **7,7** (9,2 / 7,7 / 7,7) car les tours 2-3
étaient encombrés et enterraient la silhouette.
- **Grandeur = changement, pas nombre.** Chaque temps est clairement plus que le précédent.
- **À chaque répétition** : rayon +15-30 %, plus brillant, plus rapide, visiblement différent (autre inclinaison,
  nouvelle couche : étincelles au 2e, fissures au 3e, teinte qui tire vers le blanc-chaud). Les couches tardives
  vivent moins longtemps pour que les anciennes soient parties.
- **L'animation escalade aussi** : tours accélérés (8, 7, 6 frames par tour) mieux qu'un métronome. Chaque contact a
  un claquement et un court maintien pour que les coups répétés se lisent séparément.
- **Le finisher paie la montée** : un seul arc avant, plus grand et plus brillant que tout spin, qui tombe **sur la
  frame de contact**, lame **haute** et tranchant en avant (lame basse ou pointée vers le bas = fin faible). Couches
  de support, peu nombreuses : croissant de choc qui avance, fissures au sol qui partent de l'impact, souffle de
  poussière bas et roulant (bouffées variées en taille, fondu rapide), rémanence (sceau ou vortex qui s'attarde
  quelques frames à basse luminosité), quelques braises. Puis **vider l'écran vite** : une longue traîne annule le
  punch.
- **Caméra en aperçu** : léger zoom avant pendant la montée, secousse courte et nette au finisher, recul ensuite.

## 11. VFX synchronisés sur l'animation
| Marqueur | Effet typique |
|---|---|
| `Hit` | étincelle à la pointe de la lame, son d'impact, hit-stop local, croissant de slash |
| `TrailOn` / `TrailOff` | activer / désactiver le trail pour la seule frappe |
| noms de temps (`Slash`, `Strike`, `Impact`, `Detonate`) | secousse, éclat, flash, VFX par palier de force |
| `FX_<nom>`, `Step*`, `Release` | effets ennemis, bruits de pas, départ de projectile |
| `Open`, marqueur de climax | temps de caméra des ultimes, VFX de charge et de climax |

**Trois horloges** : (1) temps de piste (corps, `GetMarkerReachedSignal`) : dérive avec vitesse, hit-stop, fondus ;
(2) horloge murale (`task.delay`, `os.clock`) : la référence ; (3) horloge serveur (`GetServerTimeNow`) : dégâts,
réactions ennemies. Règles : les effets **sur le corps** (trail, étincelle de pointe, lueur de main) suivent le temps
de piste via marqueurs ; les effets **programmés à l'avance** utilisent l'horloge murale ; les effets sur d'autres
entités suivent le serveur. Si on programme à partir de données : `délai = tempsMarqueur / vitesse - décalage`, et
**un jeton d'annulation est obligatoire** (sinon une attaque annulée tire encore ses étincelles).

**Squelette d'impact** (temps depuis le coup) : -0,15 s anticipation (lueur qui rétrécit de 1,5 R à 0), 0 flash,
+0,03 s étoiles d'impact (couleur + jumeau noir + copie blanche) et fond noir, +0,05 s traînées, anneau, fumée,
braises, lumière (PointLight 7-16, portée 7-15, s'éteint en 0,5 s). Détail : `vfx-principes.md` §6 et §9.

## 12. Dash, estoc, projectile, ultime
- **Estoc / fente** (recette `Lunge` de `character-animation.md`) : pieds en position large levés au passage puis
  plantés de l'armement à la fin, corps qui descend, tourne et s'élance ; `Hit` quand le bras et la lame sont tendus ;
  la récupération remonte à une garde sur les mêmes pieds plantés.
- **Dash** : flash d'une image à 155-444 studs/s avec Squash -0,5 couplé à un déplacement réel (≈ 15 studs en
  0,075 s) ; images rémanentes ; pour la roulade LihFolk : déplacer la racine d'environ 6 studs entre `RollStart`
  (frame 5) et `RollEnd` (frame 22), image d'invulnérabilité entre `IFrameStart` (7) et `IFrameEnd` (19).
- **Projectile** : le marqueur `Release` lance, la tête/rubans/particules se règlent comme dans `vfx-principes.md` §9.
- **Ultime** (notes « Cinematic Ultimates » et « Stance and Charge Moves », *à relire en pratique*) : il fige le
  lanceur, charge (convergence), utilise caméra et écran, laisse cratères. Escalade : un coup, une tenue, un coup
  1,6-1,8 fois plus grand environ 1,4 s plus tard avec un coup de caméra.
- **Tenue d'effet** : une aura tenue relie deux coups (« hit, hold, hit bigger »).

## 13. Limites physiques à respecter
- Vitesse d'épaule : l'outil de contrôle signale les dépassements au-delà de 2 500 °/s ; en dessous d'environ 0,08 s
  entre armement et coup, l'épaule dépasse cette vitesse (à justifier si c'est voulu). Arme seule : 7 200 °/s.
- Rotation de plus de 90° entre deux clés d'une articulation = intermédiaires insérés ; rotation de 175° ou plus
  refusée : mettre une clé au milieu.
- Joints R15 : Root, Waist, Neck, Left/RightShoulder, Elbow, Wrist, Hip, Knee, Ankle. Rest = pose en I (bras le long
  du corps). C0/C1 sont l'identité sur les RigAttachments par défaut, donc `Motor6D.Transform` = la pose dans les axes
  du parent. (mesuré, LihFolk)
- Une boucle répète sa première frame à la dernière : Roblox n'interpole pas dernière → première.
- Pas de mouvement de racine dans les clips (le HRP n'est jamais animé) : tout déplacement est fait par le code.

## 14. Idées à valider pour le style anime (ma synthèse, non testée)
Croisement des principes ci-dessus avec la liste des effets du pack ParticleFX (Rapid Punch Barrage, Teleport Strike,
Dash Wind Burst, Critical Hit, Perfect Parry, Anime Triple Slash, Rising Uppercut). **À tester avec tes retours.**
- **Rafale de poings** : alterner bras gauche et droit avec très peu d'anticipation et des contacts répétés ; hit-stop
  minuscule à chaque coup ; chaque coup un peu plus lisible que le précédent ; un `Hit` par coup (`Hit`, `Hit2`...).
- **Poses d'impact figées** (« impact frames ») : maintien de 2-4 frames au contact, flash d'une image, éventuellement
  inversion de valeur courte ; géré par le hit-stop et les VFX d'impact plutôt que cuit.
- **Coup montant** : anticipation basse (genoux, racine descendue sans dépasser `y ≥ -1`), poing qui monte en
  arc, saut léger ; croissant vertical et traînée de vent.
- **Teleport strike** : disparition avec flash d'implosion, déplacement de la racine par le code, réapparition avec
  anneau au sol de 1 à 19 studs en 0,14 s ; l'animation ne fait que poser le corps (frappe sur `Hit`).
- **Parade parfaite** : fenêtre très courte (`ParryStart` à `ParryEnd` en 7 frames dans le clip LihFolk),
  `Deflect` marque l'étincelle et l'anneau.
