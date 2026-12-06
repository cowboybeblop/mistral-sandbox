# Auto-évaluation : vérifier que la théorie est acquise

Utilisation : lire une question, répondre **sans regarder**, puis comparer. Si une réponse est fausse, relire la
section indiquée. Servir aussi de test de départ avant l'étape de pratique.

## VFX et auras
**1. Pourquoi une couche noire derrière une couche colorée ?**
Le brillant ne se lit que contre plus sombre ; la couche noire (fond, jumeau noir) donne la valeur. Sans elle,
l'effet est plat ou lavé. (vfx §3)

**2. Un effet est « boueux ». Premier réflexe ?**
Vérifier que la couche sombre n'est pas grise : elle doit être une encre saturée de la teinte de l'élément. (vfx §3)

**3. Un effet est « blanc et lavé ». Cause probable ?**
Un corps blanc large ou trop de couches additives superposées. Le blanc doit rester une forme fine (anneau, étoile
pointue) ; le cœur chaud vient d'une couche colorée très brillante. (vfx §3)

**4. Quel réglage fait un sprite plat (anneau, croissant) apparaître ?**
`Orientation = VelocityPerpendicular` avec un `Speed` minuscule (0,001) ; à Speed 0 il ne s'affiche pas. (vfx §5)

**5. Comment orienter une lance dessinée pointe en haut sur une traînée ?**
`VelocityParallel` avec `Rotation = -90` (le haut de l'image mène) ; à 0 elle vole de côté. (vfx §5)

**6. Pourquoi tirer un effet « une fois » avec des durées de vie différentes ?**
L'ordre de disparition des éléments crée la progression ; l'intensité ne fait que descendre. (vfx §6)

**7. Un finisher d'explosion « fait pop ». Pourquoi ?**
Il est maximal au flash puis ne fait que rétrécir. Les explosions réussies gardent des couches **corps** (croissants,
langues, bouffées) qui grossissent encore 0,25 à 1,35 s après le coup. (vfx §6)

**8. Différence de règles entre un impact et une aura ?**
Impact : comptes d'`Emit`, 20-80 particules en moins d'une seconde, monde. Aura : flux à 3-8/s par couche, ≈ 15
particules vivantes, Attachments sur le personnage, sommeil au loin, corps dégagé. (auras §1)

**9. Pourquoi un curseur d'intensité 0-1 plutôt que des couches par palier ?**
Une aura grandit au lieu d'empiler des couches ; coût et lisibilité restent maîtrisés. (auras §5)

**10. Pourquoi ne pas teindre le personnage avec une nappe ou une lumière proche ?**
Le propriétaire regarde son avatar en permanence ; une lumière proche teinte le corps ; le bord (`Highlight` en
contour) et les volutes autour suffisent. (auras §1, §4, §11)

**11. Une couronne, un sceau et de la fumée d'énergie : géométrie ou particules ?**
Couronne et sceau (silhouette signature nette) en géométrie ; fumée et énergie en particules. Jamais de fumée avec des
boules de Parts. (SKILL.md, arbitrage)

**12. Pourquoi des particules de 5/s sur la main ne se voient-elles pas ?**
Petites, elles restent cachées dans la main : taille ≥ 0,9, ZOffset 1, débit ≥ 15/s. (auras §11)

**13. Pourquoi un test aveugle a-t-il fait **baisser** la note en ajoutant de la grandeur ?**
Vortex + cercle de runes + fumée + anneaux ont enterré la silhouette (8,1 → 7,7). Particules ≠ limite : la limite est
l'écran. Chaque ajout doit en retirer un. (anim §10)

## Animation d'attaque
**14. Les trois phases d'une attaque ?**
Démarrage (anticipation), actif (frappe), récupération. Réactivité = démarrage + frappe ; engagement = durée totale.
(anim §1)

**15. Combien de frames pour l'anticipation et la frappe ?**
Anticipation 2-6 frames (léger) ou 6-15 (lourd) ; frappe 1-3 frames, à 30 i/s. (anim §3-4)

**16. Pourquoi des intermédiaires denses sur la frappe ?**
L'interpolation en espace articulaire coupe le coin d'un grand arc si les clés sont rares ; la référence échantillonne
toutes les 0,035-0,045 s sur la frappe. (anim §5)

**17. Pourquoi ne pas cuire le hit-stop dans le clip ?**
Un ratage aurait l'air d'un coup touché. Le hit-stop est ajouté à l'exécution sur les coups confirmés (30-60 ms léger,
80-150 ms lourd). (anim §8)

**18. Pourquoi le trail d'un coup large enroule un ruban autour du personnage ?**
Le bras balaie 150-350° ; les trails conviennent aux arcs de moins de ≈ 120°. Au-delà, dessiner un croissant. Et
`Trail:Clear()` avant d'activer. (anim §4)

**19. À quel moment le serveur applique-t-il un coup ?**
Au temps du marqueur `Hit` moins 0,06 s, d'après des temps stockés en données et vérifiés contre le clip. (anim §7)

**20. Quel est le piège de `AdjustSpeed` avec les marqueurs ?**
Les marqueurs arrivent plus tôt en temps réel : un coup à 0,30 s de clip avec vitesse 1,5 arrive à 0,20 s ; il faut
diviser par la vitesse. (anim §7)

**21. Que signifie le fichier `.rbxmx` d'un `KeyframeSequence` ?**
`Name`, `Loop`, `Priority` ; des `Keyframe` (temps) contenant un arbre de `Pose` qui reproduit la hiérarchie R15 avec
les `CFrame` = `Motor6D.Transform` ; des `KeyframeMarker` comme enfants des keyframes. (formats §1)

**22. Qui publie l'animation et pourquoi ne jamais inventer un identifiant ?**
L'utilisateur, depuis Studio (`Save to Roblox...`). Un identifiant inventé ne mène à rien : seul l'identifiant produit
par la publication est valable. (formats §4)

**23. Qu'est-ce qui différencie les trois horloges ?**
Temps de piste (corps, marqueurs), horloge murale (effets programmés), horloge serveur (dégâts). Un jeton d'annulation
est obligatoire pour les effets programmés. (anim §11)

**24. Que contiennent réellement les dépôts téléchargés pour l'anime ?**
Peu d'assets directs : les animations LihFolk sont des coups d'épée et de la locomotion, `Dataset/vfx` est réservé à
l'étude, il n'y a pas d'aura prête à importer. Le gain est dans les **méthodes**. (formats §10)

## Pour la pratique (questions que je dois me poser avant de construire)
- Quel est le rôle du moteur (base, ultime, aura) et d'où le joueur le regarde-t-il ?
- Quelle est l'identité en une phrase (forme, mouvement, rythme) ?
- Quelles sont mes cinq couleurs et où sont l'encre, le corps, le cœur ?
- Quelle couche est **la** couche d'escalade, et que supprime-t-elle ?
- Quels marqueurs placer, et quelles horloges pilotent chaque effet ?
- Qu'est-ce que je n'ai **pas** pu vérifier ?
