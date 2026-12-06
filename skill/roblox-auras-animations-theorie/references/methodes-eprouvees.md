# Méthodes éprouvées en pratique (étapes 2 à 4)

Ce qui a marché pendant les exercices, avec les chiffres utilisés. Les étapes 2 à 4 ont été validées **hors
Studio** : simulateur d'API, planches de poses, rendus de contrôle. Ce sont des méthodes testées dans ce cadre, pas
encore dans le moteur.
Étiquettes : (pratique) = utilisé et vérifié hors Studio ; (retour) = demandé ou validé par l'utilisateur.

## Table des matières
1. Travailler sans Studio : la boucle de contrôle
2. Rig et lecteur d'animation maison
3. Bras : directions pour une arme, IK vers un point pour un poing
4. Pieds plantés et fluidité
5. La traînée suit le mouvement (et la touche aussi)
6. Contact : portée, rapprochement, coups sans poing
7. La cible : réactions, ressort, états
8. Combos : chaîne de base, enchaînements, fenêtres
9. Rythme : écrire une phrase (pause, tempo, temps fort)
10. Effets : jamais d'aplat
11. Deux registres : héroïque (étape 3) et coups de base de MMO (étape 4)
12. Pièges rencontrés
13. Armes blanches (épée, dagues) : lame dirigée, traversée, jeu d'assassin

## 1. Travailler sans Studio : la boucle de contrôle
Quand l'ordinateur de l'utilisateur est éteint, on livre un `.rbxlx` fabriqué par script. On le contrôle par quatre
outils, dans cet ordre (pratique) :
1. **Simulateur d'API** : un faux Roblox piloté par le dictionnaire officiel de l'API. Il refuse toute propriété ou
   méthode inconnue, tout mauvais type ou tout enum faux. On y joue un **scénario complet** (déplacements, chaque
   coup, chaque enchaînement) et on exige **0 erreur et 0 propriété refusée**, ainsi qu'un nombre d'instances qui
   revient à la base (pas de fuite d'effets). Les valeurs par défaut du simulateur doivent elles-mêmes être
   vérifiées (exemple : `Part.Shape` = Block).
2. **Planches de poses** : le **vrai** code du rig, rendu en 3/4, de profil et de dessus, avec la trajectoire du
   point qui frappe (pointe de lame, jointures, pied) tracée entre `TrailOn` et `TrailOff`.
3. **Rendu de contrôle** : un mini-moteur redessine les pièces, les Beams et les taches au sol **depuis la caméra
   simulée**, avec une caméra **de profil**, perpendiculaire au coup. De dos, on ne voit pas l'impact.
4. **Journal des touches** : pour chaque coup, l'instant, la cible, la distance et les dégâts. On vérifie que
   chaque coup de chaque chaîne touche et on mesure les **écarts entre touches** (le rythme).

On ajoute un **détecteur de pièces détachées** (skill `roblox-modeles-3d`), porté en script : union de boîtes
orientées qui se touchent, à partir du torse.

## 2. Rig et lecteur d'animation maison
(pratique, étapes 2 à 4) Le personnage et les mannequins sont des pièces **ancrées**, sans soudure ni Humanoid,
posées chaque image par `workspace:BulkMoveTo`. La formule est celle de Roblox :
`Part1 = Part0 · C0 · Transform · C1⁻¹`.
- Une **pose** est une table : `Joint = {rx, ry, rz}` en degrés, plus des champs spéciaux (`RF`/`LF` pour les
  poings, `RootPos`, `Lift`, `Snap` pour le poids du plantage au sol).
- Un **clip** est fait de clés `{temps, easing du segment qui arrive, surcharges}`, de marqueurs `{t, nom}` et de
  poussées de racine `{t0, t1, distance}` exécutées par le code.
- **Interpolation** : brute à l'intérieur d'un clip (0 → -720 fait deux tours), au plus court chemin pour les fondus
  entre poses.
- **Secondaire** : chaînes verlet (raideur, amortissement, gravité) pour la queue de cheveux, les pans de manteau,
  l'écharpe. On les remet à zéro après une téléportation.

## 3. Bras : directions pour une arme, IK vers un point pour un poing
- **Arme tenue** (étape 3) : bras, avant-bras et lame sont décrits par (azimut, élévation) dans le repère du haut du
  torse. Les poses se lisent comme une boussole. Pour la prise à deux mains, l'IK place la main gauche sur la
  poignée. Avec `el > 90°`, la lame passe par-dessus la tête ; sinon l'interpolation passe par le côté. (pratique)
- **Poing** (étape 4) : on écrit `RF/LF = {x, y, z, coude}` dans le repère de la **racine** : X à droite, Y en
  haut, -Z vers l'avant ; épaules à y ≈ 1,5. Le coude est l'angle du pôle : 0 = bas, 90 = dehors, 180 = haut.
  Une IK à deux segments place le bras. Comme ce repère ne tourne pas avec le buste, un direct reste droit même
  quand le bassin pivote. Hors de portée, le bras se tend sans s'allonger. (pratique)
- **Crochet** : au contact, le buste est presque de face, poing devant l'épaule (pas devant le menton), coude à
  85-90°. (pratique)
- **Géométrie difficile** (jambe, geste composé) : **chercher les angles numériquement**, par une grille sur
  2 ou 3 angles, en minimisant la distance à la position voulue. À l'œil, le low kick frappait à 2,3 studs sur le
  côté. (pratique)

## 4. Pieds plantés et fluidité
- **Contre-rotation des hanches** dans tout clip qui pivote : `Hip.ry = -Root.ry`. Le bassin tourne et les pieds
  restent orientés (pratique ; réponse au « manque de fluidité », retour). Exception : les vrais tours sur soi.
- **Rotation complète** : la dernière clé garde la valeur cumulée (-378 et non -18 après un tour), sinon le
  personnage se déroule.
- **Fondus** de 0,05 à 0,1 s entre deux coups ; ils prennent le plus court chemin.

## 5. La traînée suit le mouvement (et la touche aussi)
(pratique ; réponse à « mouvements mal alignés », retour)
- Au marqueur `TrailOn`, on **échantillonne le clip à 60 Hz** avec la même FK et la même IK que le corps, jusqu'à
  `TrailOff`. On obtient le point qui frappe à chaque instant : pointe et milieu de lame, jointures, cou-de-pied.
- Ces points sont posés en Beams face caméra **au fil du clip**, à la racine courante. Les **mêmes segments**
  servent à la détection de touche (distance segment ↔ torse ou tête de la cible).
- Ce qui en découle :
  - un arc ne peut plus être décalé de l'animation ;
  - on peut dessiner des arcs de 275° et des spirales sans ruban qui traverse le corps (au-delà de la règle « pas
    de Trail au-delà de 120° ») ;
  - les Trails classiques, qui n'échantillonnent qu'une fois par image, deviennent inutiles.

## 6. Contact : portée, rapprochement, coups sans poing
- **Portée par coup** (`reach`) : jab 4,5 ; direct 4,6 ; crochet 3,4 ; uppercut 3,4 ; chargé 4,8 studs (distance
  racine ↔ centre de la cible). Le poing touche la surface sans la traverser. (pratique)
- **Rapprochement** : la poussée de racine du clip s'allonge d'au plus 4 studs pour atteindre la cible, puis
  s'arrête à la portée. On ajoute un ciblage doux (on se tourne vers la cible proche, sans verrou) et une collision
  simple avec les cibles. (pratique)
- **Coude, genou, coup de tête** : la traînée des jointures ne passe pas par la zone de contact. On fait une touche
  en **cône étroit** devant, avec le contact au membre qui frappe. (pratique)

## 7. La cible : réactions, ressort, états
- **Une réaction par type de coup** : tête projetée (jab, direct), torsion dans le sens du poing (crochet), plié en
  deux (ventre), envol (uppercut). (pratique)
- **Ressort amorti** : `a = k · e^(-5,5 t) · cos(9,5 t)`. La cible part, revient, dépasse un peu et se stabilise.
  C'est ce qui rend la frappe « satisfaisante ». (pratique)
- **États qui durent** :
  - **à terre** : chute sur le dos en 0,1 s, rebond, 1,5 s au sol, relevé en 0,5 s, genoux relevés ;
  - **à genou** : environ 1,3 s ;
  - **glissade** : recul avec poussière.

  Chaque fin de combo a son état, ce qui les distingue d'un coup d'œil : au sol, repoussée, sonnée, à genou. (retour)
- **Envol dosé** : vitesse d'environ 22. À 30, le coup suivant frappe dans le vide. Un coup qui doit toucher une
  cible encore en l'air la **ramène au sol**. (pratique)

## 8. Combos : chaîne de base, enchaînements, fenêtres
- **Base** : 4 coups qui alternent gauche et droite, avec un tampon d'entrée et une fenêtre `ComboWindow`. Il y a
  une réaction propre à chaque coup et un finisseur au 4ᵉ.
- **Enchaînements** (retour : « le combo est un peu court ») : juste après le 4ᵉ coup, une **fenêtre d'environ 1 s**
  s'ouvre, avec un rappel à l'écran. Une touche choisit la suite :
  - relance (Q) : 5 coups ;
  - éclat (E) : chargé express, puis 3 coups ;
  - étau (F) : fracas, puis 3 coups ;
  - fauche (Espace) : low kick, puis 3 coups.

  Hors de la fenêtre, chaque touche garde son rôle normal. Chaque suite a sa fin et sa réaction de cible propres.
- **Ouverture d'enchaînement** : le coup qui ouvre la suite ne doit pas repousser la cible hors de portée du coup
  suivant. Son recul passe de 24 à 5.

## 9. Rythme : écrire une phrase (pause, tempo, temps fort)
(retour : « trop rapide sur les moments forts, rythme monotone »)
- **Le défaut** : tous les coups avaient le même découpage, ce qui donne un métronome.
- **La méthode** : chaque combo est une **phrase**, avec des temps courts, une respiration puis **un** temps fort.
  On ne retouche pas les poses : on insère des temps morts et on change le tempo par clip.
  - `pause(clip, t, d)` : à l'instant t, la pose est tenue d secondes. Clés, marqueurs et poussées suivants sont
    décalés.
  - `tempo(clip, k)` : tout le clip joue k fois plus vite.
- **Phrases utilisées** (écarts entre touches mesurés dans le simulateur) :

  | Phrase | Écarts |
  |---|---|
  | base « ta-ta… TAAA » | 0,33 · 0,40 · 0,53 s |
  | relance « TAM · TAM · ta-tatata… BOUM » | 0,40 · 0,27 · 0,13 · 0,10 · 0,57 s |
  | étau « ta-ta… TOC » | 0,35 · 0,26 · 0,65 s |

- **Le temps fort** (finisseurs) :
  - tenue en haut de l'élan, 0,1 à 0,14 s ;
  - arrêt sur image **en paliers** : 0,03 jab, puis 0,05, puis 0,07, puis 0,20 à 0,24 s pour les finisseurs, soit
    7 à 8 fois un jab ;
  - zoom caméra ;
  - **0,25 s de ralenti** à 30 %, puis retour progressif. Seuls le héros et les cibles ralentissent ; la caméra et
    l'interface restent en temps réel ;
  - **fin de geste tenue** de 0,15 s. La fenêtre suivante ne s'ouvre qu'après ;
  - effets qui restent : poussière qui retombe en 1,2 s, onde au sol.

  Les coups courants gardent des effets brefs : c'est le contraste qui fait le poids.

## 10. Effets : jamais d'aplat
(retour, étape 2) Chaque effet a un motif :
- **Trait de pinceau** (étape 3), en Beams sur une chaîne de points, à plusieurs couches :
  - pression (appui, plein, délié) ;
  - lavis texturé autour ;
  - 2 ou 3 poils secs à trous ;
  - « blanc volant » (filets clairs dans l'encre) ;
  - cœur lumineux optionnel ;
  - largeur qui diminue avec l'âge ;
  - fin effilée.
- **Coups sobres** (étape 4), tous **plus courts que 0,2 s** sauf pour les finisseurs :
  - ruban fin de 0,6 à 1,5 stud : cœur clair, halo, filaments ;
  - **étoile** de 6 à 9 rayons inégaux ;
  - **anneau brisé** d'épaisseur irrégulière, avec des trous ;
  - **lignes de vitesse** parallèles au coup (3 à 6) ;
  - étincelles en rafale ;
  - poussière texturée ;
  - fissures en zigzag (seulement sur les plus gros coups).

  Il y a une seule couleur d'accent : l'or des poings.
- **Largeur** : les traits trop larges écrasent le personnage. Au-delà de 1,5 stud pour un coup courant, c'est
  trop gras (retour, étape 3).

## 11. Deux registres : héroïque (étape 3) et coups de base de MMO (étape 4)
| | Héroïque, compétence | Coup de base de MMO |
|---|---|---|
| Durée d'un coup | 0,95 à 2,7 s | 0,3 à 0,85 s (finisseur jusqu'à 1,1 s avec ses tenues) |
| Taille des effets | arcs 2 à 3 fois le personnage, sauts de 6 à 16 studs | ruban de 0,6 à 1,5 stud, effets < 0,2 s |
| D'où vient le poids | grandeur, couleurs, mise en scène, éveil | temps : arrêt, réaction, recul, rythme |
| Répétition | quelques fois par combat | des centaines de fois : rien ne doit lasser |

## 12. Pièges rencontrés
- `Size` à 0 refusée par Roblox : plancher à 0,03 environ.
- Les instances explosent avec les couches de traits : compter **couches × points** (premier jet à 12 600 ; cible
  inférieure à 8 000 pour l'héroïque et à 1 100 pour le sobre).
- Une caméra de contrôle derrière le personnage cache l'impact : se mettre de profil.
- Une fenêtre d'enchaînement ouverte sur Q entre en conflit avec le déplacement en AZERTY. La compétence ne se
  déclenche que dans sa fenêtre, avec une touche de secours (R).
- Un réglage écrit dans un outil de test doit être appliqué **après** l'initialisation du jeu, sinon le jeu
  l'écrase (caméra de rendu).
- Une caméra de rendu qui change de côté (le héros se retourne) doit **couper son lissage** : la moyenne de deux orientations
  opposées donne une vue vide (image blanche trompeuse, pas un bug du jeu).
- Mesurer une distance « à travers » avec des hauteurs différentes : la poitrine d'une cible est à 4 studs du sol, le trajet d'une
  traversée est au sol. **Aplatir** (y = 0) avant de comparer, sinon rien n'est touché.
- Un accessoire collé à la main pour un test peut flotter : lancer le détecteur de pièces détachées sur chaque personnage
  (il a trouvé un bout de fourreau mal placé dès la première passe).

## 13. Armes blanches (épée, dagues) : lame dirigée, traversée, jeu d'assassin
Mêmes bases que le poing (§2 à §10) ; ce qui s'ajoute, validé à l'étape 5 (épée de base de style Yi sans la peinture, dagues de base de style Katarina).
- **La lame se dirige.** Une pose donne la main `{x, y, z, coude}` ET la direction de la lame `{dx, dy, dz, roulis}` dans le repère de la racine.
  Le moteur vise le **poignet** (la main fait 0,25 de plus dans le sens de la lame : IK avec un avant-bras de 1,2 au lieu de 1,45), puis tourne le
  poignet. Pour écrire sans calculer : une main « sur un cercle » `RH(azimut, rayon, hauteur)` et une lame `BD(azimut, élévation, roulis)`.
  Un revers = roulis 180. Pas besoin de limiter le poignet pour un rig en blocs.
- **Une arc de lame = trois clés** (armement, contact, fin) ; une toupie = une clé tous les 45-55°, lame et racine tournent ensemble.
  La racine est cumulée (344 = -16 + 360) et les hanches gardent `ry = -racine`.
- **La traînée suit la POINTE ; la touche utilise la LAME ENTIÈRE** (segments garde -> pointe à chaque échantillon). Plusieurs touches
  (`Hit`, `Hit2`...) et plusieurs traits (chaque `TrailOn` s'arrête au `TrailOff` suivant) par clip.
- **Portée et collision par arme.** Épée de 5 studs : portée 5, rayon de collision 4 (la lame ne traverse pas le corps). Dagues de 2 studs :
  portée 3,6, collision 3. La mobilité d'un assassin = on **ferme la distance dans le coup** (poussée allongée jusqu'à 4 studs, 8 pour une
  fente lancée).
- **Traversée (Alpha Strike, pas de l'ombre)** : un clip avec trois marqueurs. `Blink` : héros transparent (une quarantaine de pièces),
  image rémanente, ruban sur le trajet ; une touche « de passage » frappe tout ce qui est près de la ligne départ -> arrivée ;
  `Appear` : racine derrière la cible, tournée vers elle, le corps encore tourné dans le sens de la course (Root -180 -> 0) puis un tour d'une coupe.
- **Dague lancée** : projectile (arc + rotation) qui touche puis se plante au sol, avec une onde pulsante ; elle sert de destination à la
  compétence de traversée. Cacher la dague de la main 0,4 s (sinon il y en a deux).
- **Tourbillon de dagues** : touches « tout autour » (distance au héros) plutôt que segments de lame, tous les 90°.
- **Reste du registre de base** : une seule couleur d'accent (turquoise pour l'épée, cramoisi pour les dagues), rubans de 0,5 à 1,0 stud, effets
  < 0,2 s. Une marque de coupe fine (un trait légèrement courbe qui traverse l'impact) remplace l'étoile pour un tranchant ; l'étoile reste pour l'estoc.
- **Rythme du jeu d'assassin** : plus serré que le poing (coups de base de 0,25 à 0,5 s, rafale de 0,20 s) mais toujours une phrase : le finisseur
  garde sa tenue et son arrêt sur image (0,16 à 0,24 s), seuls les coups intermédiaires sont courts (0,02 à 0,045 s).
- **Suites après le finisseur** : une fenêtre d'environ 1 s après le 4e coup ; chaque touche (Q, E, F, Espace) joue sa compétence PUIS fait pointer le clic suivant sur sa
  propre chaîne de 3 coups (`routes` par arme). Thèmes qui se distinguent bien : Q = traversée + volée rapide, E = coups plus appuyés, F = contournement (glissade autour de la cible),
  Espace = esquive + riposte. Hors de la fenêtre, la compétence reste utilisable seule.
- **Ultime en l'air** (toupie qui monte, lancer, rappel) : un seul clip long avec marqueurs (`Hit..`, `Throw`, `Land`, `Recall`), suspension avant le lancer, recul du héros à
  6,5-9 studs de la cible pendant la montée, dagues cachées entre le lancer et le rappel, rappel qui frappe la cible couchée (le sol la retient ~2 s).
- **Téléportation vers un objet posé** (dague plantée) : la même compétence que la traversée avec une destination différente ; on peut l'assigner à une 2e touche (Espace).

