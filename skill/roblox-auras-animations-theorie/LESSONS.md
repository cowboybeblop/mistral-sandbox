# Leçons apprises (retours de l'utilisateur et constats en pratique)

**Ce fichier gagne sur tout le reste** quand il contredit une référence. À lire en premier dès qu'il contient une
entrée. Il est rempli pendant les étapes de pratique. Les méthodes qui ont marché sont détaillées dans
`references/methodes-eprouvees.md`.

Format d'une entrée :
`AAAA-MM-JJ · étape · sujet · ce qui s'est passé · règle à retenir · fichier de référence à corriger`

Contexte des étapes :
- **Étape 2** : atelier original d'auras et de combo à poings, noté **15/20**.
- **Étape 3** : sabreur inspiré de Maître Yi Calligraphe, noté **18/20**.
- **Étape 4** : coups de poing de base de MMO, inspirés de Sett au skin de base.
- **Étape 5** : épée de base (attaques des skins de Maître Yi, sans la peinture ni les effets) et dagues de base (Katarina) : jeu d'assassin, nerveux, très mobile.

Les étapes 2 à 5 ont été livrées en `.rbxlx` et validées **hors Studio** : simulateur d'API et rendus de contrôle,
sans le vrai rendu Roblox.

## Retours de l'utilisateur

- **2026-12-06 · étape 2 · grandeur** · « ça manque de grandeur ». Les coups duraient 0,5 à 1,2 s ; les arcs et les
  sauts étaient modestes.
  → **Règle** : pour un personnage « héroïque », les durées vont de 0,95 à 2,7 s, les sauts de 6 à 16 studs, la
  lame fait environ 7 studs et les arcs 2 à 3 fois la taille du personnage. Ça ne vaut **pas** pour les coups de
  base d'un MMO (voir étape 4).
  → `animation-attaques.md` §10.
- **2026-12-06 · étape 2 · effets** · « pas premium, des aplats de couleur sans motif ».
  → **Règle** : aucun effet en forme géométrique pleine. Chaque effet a un **motif** : trait de pinceau à couches
  (pression, lavis, poils secs, blanc volant, cœur), étoile de rayons inégaux, anneau brisé d'épaisseur
  irrégulière, lignes de vitesse.
  → `vfx-principes.md` §5 et §9.
- **2026-12-06 · étape 2 · alignement** · « certains mouvements ne sont pas bien alignés ». Les croissants posés à la
  main ne suivaient pas la lame.
  → **Règle** : la traînée et la touche sont **calculées depuis le mouvement échantillonné** (le pinceau suit la
  lame, la traînée suit les jointures).
  → `animation-attaques.md` §4 et §11.
- **2026-12-06 · étape 2 · éveil** · le système d'éveil a plu. À l'étape 3, l'utilisateur a demandé de le pousser :
  mise en scène en 3 phases, avec un état éveillé qui modifie tous les coups.
  → `auras.md` §8.
- **2026-12-06 · étape 3 · auras** · « pas besoin d'aura, on se concentre sur les animations ». L'éveil remplace
  l'aura permanente.
- **2026-12-06 · étape 3 · finesse** · « les traits sont un peu trop gras, essaye de les faire plus fins ».
  → **Règle** : un ruban de traînée fait 0,6 à 1,5 stud de large. Au-delà, il mange le personnage.
  → `vfx-principes.md` §9.
- **2026-12-06 · étape 3 · lisibilité** ·
  - « l'Ensō, le début en l'air fait une toupie, on ne voit pas comment il descend ».
  - « la Frappe Alpha peut-être pas assez compréhensible ».

  → **Règle** : une rotation en l'air doit avoir un **axe et une destination lisibles**. On montre où l'on va
  atterrir avant la descente. Une suite de téléportations a besoin d'un repère fixe (la cible au centre, un temps
  identique entre les sauts).
  → À reprendre avec Studio.
- **2026-12-06 · étape 3 · fluidité** · « ça manque un peu de fluidité ».
  → **Règle** : contre-rotation des hanches (pieds plantés), fondus de 0,05 à 0,1 s entre coups, et mouvement
  secondaire (queue, pans). Voir l'étape 4.
- **2026-12-06 · étape 4 · objectif** · « les attaques au poing de base au début d'un MMO ».
  → **Règle** : coups sobres, lisibles, répétables des centaines de fois. Le poids vient du **temps** (arrêt sur
  image, réaction de la cible, recul), pas de la taille des effets. Il y a une seule couleur d'accent.
- **2026-12-06 · étape 4 · longueur** · « le combo de base est un peu court ».
  → **Règle** : 4 coups de base, puis des **enchaînements** ouverts dans une courte fenêtre après le 4ᵉ coup
  (une touche par suite).
  → `animation-attaques.md` §9 et §10.
- **2026-12-06 · étape 4 · rythme** · « certains moments forts sont trop rapides, le rythme est monotone ». Tous les
  coups avaient le même découpage : un élan de 0,07 à 0,15 s, 0,3 à 0,45 s entre deux touches, et l'arrêt d'un
  finisseur ne valait que 2 à 3 fois celui d'un jab.
  → **Règle** : écrire chaque combo comme une **phrase** (des temps courts, une respiration, UN temps fort). Pour
  le finisseur :
  - une tenue en haut de l'élan ;
  - un arrêt de 7 à 8 fois celui d'un jab ;
  - un court ralenti ;
  - une fin de geste tenue ;
  - des effets qui restent.

  → `animation-attaques.md` §8 et §10.

- **2026-12-06 · étape 5 · armes** · « les attaques d'une épée de base et d'une dague de base, avec le gameplay assassin / nerveux / très mobile ;
  de Yi on reprend la façon d'attaquer, pas le style peinture ni les effets ».
  → **Règle** : le registre « de base » (une couleur d'accent, traits fins, effets < 0,2 s, poids = temps) s'applique aux armes. La mobilité vient du
  **mouvement dans le coup** (poussée allongée jusqu'à 4-8 studs), de la **traversée** de la cible et de touches qui enchaînent sans pause ;
  le finisseur garde malgré tout sa tenue et son arrêt sur image.
  → `methodes-eprouvees.md` §13.

- **2026-12-06 · étape 5 · suites et ultime** · « après combo ×4, E doit continuer le combo » ; « Espace vers la dague plantée » ; « un R comme celui de Katarina,
  en l'air : toupie, deux dagues dans les yeux, rappel avec la cible au sol » ; puis « pas assez de temps en l'air, trop proche de la cible (on ne voit pas lancer),
  ralentir le R ».
  → **Règles** : (1) si une touche avait une suite à l'étape précédente, elle doit en avoir une à la suivante : chaque touche ouvre SA suite après le finisseur ;
  (2) une compétence en l'air a besoin d'une **suspension** (≈ 0,4 s avant le geste clé) et d'une **distance de lecture** (le héros se place à 6,5-9 studs de la
  cible pendant la montée) : sinon on ne voit pas le geste ; (3) un ultime se joue 2,5 à 3 s, avec descente lente.
  → `methodes-eprouvees.md` §13.

## Constats en pratique (ce que j'ai vu, mesuré ou vérifié hors Studio)

- **Simulateur d'API** · Un faux Roblox piloté par le dictionnaire officiel de l'API refuse toute propriété
  inconnue, tout mauvais type ou tout enum faux.
  - Il a trouvé de vrais bugs : une `Size` à 0 (refusée par Roblox) et un `Parent` sur un objet détruit.
  - Il a aussi trouvé une erreur dans **sa propre** valeur par défaut : `Part.Shape` valait Ball au lieu de Block.

  → **Règle** : plancher de taille à 0,03 environ ; ne jamais animer une taille jusqu'à 0.
- **Le pinceau suit la lame** · Au marqueur `TrailOn`, on échantillonne le clip à 60 Hz avec la même FK que le
  corps. Les effets sont posés sur ces points, et la détection de touche utilise les mêmes segments.
  - Un arc ne peut plus être décalé de l'animation.
  - Ça permet des arcs de 275° et des spirales, au-delà de la limite « pas de Trail au-delà de 120° ».
- **Bras par directions, puis poings par IK** ·
  - Sabre : bras, avant-bras et lame décrits par (azimut, élévation). On lit les poses comme une boussole.
  - Poings : on donne **où va le poing** dans le repère de la **racine** (pas du torse), avec un angle de coude.
    Un direct reste droit même quand le bassin pivote de 50°.
- **Crochet** · Au contact, le buste doit être presque de face : si on tourne trop tôt, l'épaule recule et le poing
  n'atteint plus la cible. La planche de poses l'a montré au premier essai.
- **Portée par coup** · Une seule distance de contact fait traverser la cible aux coups longs et rater les coups
  courts. Chaque coup a sa portée (3,2 à 4,8 studs), et la poussée de racine s'allonge d'au plus 4 studs pour
  l'atteindre.
- **Coups sans poing** (coude, genou, coup de tête) · La traînée des jointures ne passe pas par la zone de contact.
  On fait une touche en cône étroit devant, avec le contact au membre qui frappe.
- **Angles difficiles** (low kick) · Le premier jet, réglé à l'œil, frappait à 2,3 studs sur le côté. Une
  recherche numérique sur (rotation du bassin, flexion, ouverture de la hanche) a placé le pied devant, à hauteur de
  cuisse.
  → **Règle** : pour une jambe ou un geste composé, **calculer** la position cible au lieu de tâtonner.
- **Rotation dans un clip** · Une racine qui fait -720° ou -360° doit **garder** cette valeur à la dernière clé,
  sinon le personnage « déroule » ses tours. Les fondus entre poses prennent le plus court chemin, mais pas
  l'intérieur d'un clip.
- **Ordre des réactions** · Une cible lancée trop haut (uppercut, vitesse 30) est encore en l'air au coup suivant,
  qui frappe alors dans le vide. Il faut doser l'envol, environ 22, ou faire que le coup suivant ramène la cible au
  sol.
- **Réaction de la cible** · Elle dépend du coup : tête projetée, torsion, plié en deux, envol, à terre, à genou.
  Un **ressort amorti** la fait dépasser puis revenir. C'est la moitié de la sensation de poids.
- **Budget** · Un trait coûte une paire Attachment + Beam par point et par couche. Un premier jet montait à
  12 600 instances. Il faut compter **couches × points** avant de multiplier les anneaux. Les coups de poing
  sobres tiennent sous 1 100 instances.
- **Caméra de contrôle** · Pour juger un coup hors Studio, la caméra doit être **de profil**, perpendiculaire au
  coup. De dos, le personnage cache l'impact.
- **Lame dirigée (étape 5)** · Décrire la pose par « où va la main » + « où pointe la lame » (azimut, élévation, roulis) rend les arcs d'épée
  lisibles comme une boussole ; le moteur vise le poignet puis le tourne. Une toupie demande une clé tous les 45-55° et une racine cumulée.
- **Touche de traversée** · Les distances « à travers » doivent être **aplaties** (hauteur 0) : la poitrine est à 4 studs du sol, le trajet est au sol.
  Le journal des touches l'a révélé (la touche de passage ne trouvait personne).
- **Caméra de contrôle qui change de côté** · Couper son lissage, sinon l'image est vide au moment du retournement.
- **Rayon de collision** · Par arme : 4,0 pour une lame de 5 studs, 3,0 pour des dagues. Sinon la lame traverse le corps de la cible.
- **Ripostes** · Après une esquive de 10 studs la riposte ne voyait plus la cible (portée de visée 12) : viser à 18 et autoriser un rapprochement de 8 studs.
- **Contournement** · Une suite « qui tourne autour de la cible » = une glissade en arc pendant l'armement (rayon qui tend vers la portée du coup), le héros restant face à la cible.
- **Touches** · En AZERTY, Q sert à aller à gauche. Une compétence sur Q ne se déclenche que dans sa fenêtre
  (case allumée), avec une touche de secours.

## Affirmations « à vérifier » à confirmer ou corriger

Toujours **non vues dans Studio**. Les étapes 2 à 4 ont été jouées dans un simulateur d'API, pas dans le moteur.
- [ ] L'easing d'une clé façonne le segment qui la **quitte** (note LihFolk). Mon moteur maison applique l'easing
      au segment qui **arrive** : il faudra confirmer la convention de Roblox avant d'exporter des
      KeyframeSequence.
- [ ] Un `KeyframeSequence` construit en Luau (poses imbriquées, `AddMarker`) : non utilisé. Les étapes 2 à 4 ont
      un rig et un lecteur maison (pièces ancrées, `BulkMoveTo`).
- [ ] Upload d'animation par Open Cloud depuis un `.rbxmx` : non testé.
- [ ] Hit-stop. La référence donnait 30-60 ms (léger) et 80-150 ms (lourd). L'étape 4 a dû aller plus loin pour
      l'utilisateur : **0,03 s pour un jab, puis 0,05, puis 0,07, et 0,20 à 0,24 s pour les finisseurs**, suivis de
      0,25 s de ralenti à 30 %. À juger à pleine vitesse.
- [ ] Seuils de bloom : non vérifiés.
- [ ] Recettes « style anime » de `auras.md` §12 et `animation-attaques.md` §14 : partiellement appliquées
      (étapes 2 et 3), pas confirmées en rendu réel.
- [ ] Les textures `.dds` intégrées (`sparkles_main`, `smoke_main`, `fire_main`) et les caractères CJK dans les
      `TextLabel` : rendu à confirmer.
- [ ] Étape 5 : lisibilité des lames et des rubans fins à pleine vitesse ; disparition / réapparition du pas de l'ombre (transparence globale) ;
      poses extrêmes de l'IK de lame (revers à roulis 180, Fendoir bras levé) ; poids des arrêts sur image sans son.
- [ ] Réglages reportés de l'étape 3, à faire avec Studio : Ensō (départ en l'air), traits plus fins, Frappe Alpha
      plus lisible.
