# IA de tarot à quatre joueurs

Une IA qui a appris le tarot en ne connaissant que les règles, uniquement en jouant
contre elle-même (733 000 donnes, sans partie humaine), puis en apprenant d'un alpha-bêta
exact. En partie, elle devine les mains cachées et simule la suite de la donne.

## Jouer

Ouvrir `page/tarot.html` dans un navigateur (fichier autonome, à fabriquer ainsi) :

    cd entrainement
    python publier.py modeles/final.pt modeles/eleve18.pt modeles/devin.pt modeles/v4.pt modeles/fr2.bin modeles/annonces.pt modeles/champion.bin

L'onglet « Choisir les cartes », ouvert au départ, sert à refaire une vraie partie : on donne sa main au
bot, puis on pose la carte qu'on veut pour chacun des trois autres, sans avoir à connaître leur jeu.
Le chien se choisit après les enchères, même si toutes les cartes sont distribuées : une carte prise à un
joueur est remplacée dans sa main. Quand le bot prend, il propose son écart, qu'on peut changer ; celui des
autres et les poignées se saisissent si on les connaît. Une carte n'est
refusée que si elle est déjà située, ou si le joueur a montré qu'il ne pouvait plus l'avoir. Toucher une
carte dans « Les plis » ramène à ce moment, même pour changer un coup du bot. À la fin, « Garder les quatre
mains » permet de confier la même donne à d'autres bots. Dans le moteur (`libre.rs`), les mains inconnues
sont prêtées et se réarrangent à chaque carte ; aucun bot ne les voit.

L'onglet « Banc d'essai » fait jouer les bots à 100 tables en parallèle : quatre mains ouvertes, réflexion
de chaque bot, parties rejouables coup par coup.

## Comment ça marche

- **`moteur/`** (Rust, sans dépendance) : règles, bots témoins, tirage des mains
  cachées, réseau, alpha-bêta. Le même code sert à l'entraînement et, compilé en
  WebAssembly, à la page.
- **Réseau** : un acteur (917 000 paramètres) qui ne voit que ce que voit le joueur, et
  un critique qui voit toutes les cartes, pour l'entraînement seulement. Les quatre
  couleurs partagent les mêmes poids.
- **Apprentissage** (`entrainement/entrainer.py`) : PPO pour le jeu de la carte, le
  critique jugeant tous les coups possibles ; enchères apprises en prédisant les points
  que rapporte chaque contrat.
- **Alpha-bêta** (`moteur/src/solveur.rs`) : imagine 20 répartitions compatibles avec ce
  qui a été joué, résout chacune à cartes ouvertes et fait la moyenne. Limite : il croit que
  tout le monde voit toutes les cartes.
- **Élève** (`exercices.py`, `eleve.py`) : l'instinct des 9 derniers plis, formé sur
  5,4 millions de positions corrigées par l'alpha-bêta. Le corrigé voit les vraies mains,
  l'élève non : il apprend le meilleur coup en moyenne.
- **Devin** (`devin.py`) : estime qui tient chaque carte cachée ; il oriente le tirage des
  répartitions.
- **Simulation** (`recherche.rs`, `penser.py`), ce que joue la page : 30 répartitions, chaque
  coup joué dans chacune, puis la donne finie à l'instinct. Chacun n'y voit que sa propre
  main. L'instinct n'est contredit que si l'écart dépasse une erreur type.

- **Boucle** (`boucle.py`) : chaque coup possible est joué dans la vraie donne, finie ensuite à
  l'instinct ; un nouvel élève, qui ne voit que sa main, en apprend la moyenne sur les 18 plis
  (`modeles/eleve18.pt`, celui de la page). Et on recommence avec lui.

## Résultats

### Banc d'essai

Six bots, quatre par table, le même code que la page (`moteur/src/bin/banc.rs`). Trois sont des
modèles reçus, portés en Rust et comparés à leur code d'origine :

- **FR 2** et **V4** dérivent de notre premier instinct ;
- **Champion R3** (deux couches de 512, codage `tarot_mini_v2`) a appris cartes ouvertes : son entrée
  contient les quatre mains. Il joue ici sur 30 répartitions imaginées et l'on garde la moyenne de ses
  avis. Il ne choisit que des cartes ; enchères et écart lui sont prêtés par le Prof. Mêmes entrées
  que son encodeur sur 19 193 positions, 5 choix différents (poids arrondis sur 16 bits).

« Le Prof » : premier instinct et alpha-bêta sur 6 plis.

Les quatre IA entre elles, notre IA réfléchissant sur 12 plis ; 390 donnes, chacune jouée quatre
fois en tournant les places :

| Bot | Points par donne | Prises réussies |
|---|---|---|
| Notre IA | +21,6 ± 3,9 | 84 % |
| V4 | +8,4 ± 3,9 | 76 % |
| FR 2 | −0,7 ± 3,9 | 68 % |
| Champion R3 | −29,3 ± 4,7 | 41 % |

Seul contre trois bots à règles, points par donne :

| Bot | Points | Donnes |
|---|---|---|
| V4 | +28,6 ± 1,3 | 4 000 |
| Le Prof | +28,5 ± 1,7 | 1 500 |
| Champion R3 | +7,0 ± 1,1 | 4 000 |
| Champion R3, voyant les vraies mains | +6,2 ± 1,1 | 4 000 |

### Face aux humains

La Fédération française de tarot publie, pour neuf donnes du Tournoi des Maîtres (2019 à 2025),
toutes les cartes jouées aux quatre tables par les seize premiers joueurs du classement. Les 36
parties se rejouent dans le moteur sans un coup illégal, et 35 scores sur 36 sont exacts (le
dernier, à un point de carte près). À chacun des 2 067 choix d'un humain, tous les bots jouent la
même position, avec les mêmes informations (`entrainement/maitres.py`, `moteur/src/bin/maitres.rs`).

Fin de partie (plis 8 à 18, 1 148 choix), jugée par l'alpha-bêta exact, cartes ouvertes. Points
perdus par carte jouée, en score d'un défenseur ; marges à 95 % tirées des neuf donnes :

| Joueur | Tous | Attaque | Défense | Écart avec les Maîtres |
|---|---|---|---|---|
| Les Maîtres | 1,34 | 2,17 | 1,03 | |
| Le Prof | 1,45 | 2,16 | 1,18 | +0,11 ± 0,48 |
| Notre IA (12 plis) | 1,50 | 2,87 | 0,99 | +0,16 ± 0,21 |
| V4 | 1,91 | 3,49 | 1,32 | +0,57 ± 0,55 |
| FR 2 | 2,36 | 5,31 | 1,25 | +1,02 ± 0,98 |
| Règles | 2,55 | 5,69 | 1,37 | +1,21 ± 0,62 |
| Champion R3 | 3,90 | 10,10 | 1,58 | +2,56 ± 1,33 |
| au hasard | 4,61 | 11,96 | 1,86 | |

Notre IA fait jeu égal en défense. En attaque elle perd plus que les Maîtres (+0,71 ± 0,62), mais cela
tient à peu de cartes : 4 fautes de plus de 100 points contre 3 sur 312 choix, et sans les 3 pires
écarts de chaque côté il reste +0,35. En début de partie, la donne étant finie de quatre façons par
nos bots, l'écart est de +0,78 ± 0,96, et de +0,59 ± 0,89 si elle réfléchit sur les 18 plis.

Limites : neuf donnes seulement, choisies par la Fédération parce qu'elles sont intéressantes ; un
juge qui voit toutes les cartes (il avantage un peu le Prof, qui calcule comme lui) ; enchères non
mesurées, le preneur étant imposé.

### Boucle

| Tour | Contre l'instinct de départ | Contre le tour précédent |
|---|---|---|
| 1 | +5,97 ± 0,65 | +5,06 ± 0,68 |
| 2 | +6,55 ± 0,69 | +1,82 ± 0,60 |
| 3 | +6,78 ± 0,67 | +0,12 ± 0,61 |
| 4 | +7,07 ± 0,70 | +0,62 ± 0,58 |
| 5 | +6,03 ± 0,67 | +0,98 ± 0,60 |

Plafond atteint au tour 3 : au banc d'essai, sur les mêmes donnes, le tour 5 ne fait pas mieux
que lui (+0,13 ± 0,70). Le tour 3 est donc resté. Un lot du tour 3 a été perdu sur un coup
illégal, jamais reproduit et resté inexpliqué.

### Première version : alpha-bêta

Même donne rejouée aux quatre places ; points par donne, intervalle à 95 %.

| Notre IA (alpha-bêta sur 6 plis), seule contre trois | Points | Donnes |
|---|---|---|
| hasard | +47,4 ± 4,1 | 500 |
| bot à règles | +29,4 ± 2,1 | 1000 |
| AlphaTarot `IA_2` | +25,4 ± 2,6 | 650 |
| Monte-Carlo, 50 mondes | +17,5 ± 3,6 | 300 |

AlphaTarot `IA_MCTS` (3 s par coup, sans carte graphique), seul contre trois copies de
notre IA : −37,3 ± 10,6 (78 donnes). Face à des humains : voir plus haut.

Ce que rapporte l'alpha-bêta face au réseau seul : +2,9 ± 0,8 sur 4 plis, +4,3 ± 1,0 sur
6 plis ; 8 plis ajoutent encore 2,0 ± 1,9 par rapport à 6.

### Simulation contre alpha-bêta

Tous avec l'élève et le devin, seuls contre trois. L'écart est mesuré sur les mêmes donnes.

| Méthode | Contre le réseau seul | Écart | Contre réseau + alpha-bêta | Écart |
|---|---|---|---|---|
| alpha-bêta, 6 plis | +4,81 ± 0,75 | | +2,04 ± 0,77 | |
| simulation, 9 plis | +6,94 ± 0,89 | +2,26 ± 0,88 | +2,73 ± 0,75 | +0,69 ± 0,91 |
| simulation, 12 plis | +7,16 ± 1,17 | +2,30 ± 1,29 | +4,15 ± 1,00 | +2,27 ± 1,19 |
| simulation, toute la donne | +8,64 ± 2,66 | +4,29 ± 2,68 | non mesuré | |
| simulation, 9 plis, sans devin | +4,90 ± 0,99 | +0,39 ± 1,06 | non mesuré | |

De 400 (toute la donne) à 2 800 donnes par ligne. Le devin vaut +1,71 ± 1,02 à la simulation. La version Rust de la page, à
9 plis : +5,82 ± 1,37 (800 donnes), compatible avec la version Python (écart −0,74 ± 1,36).

Autres mesures : élève seul sur 6 plis, sans calcul, +2,17 ± 0,37 ; alpha-bêta guidé par le
devin +0,55 ± 0,46 ; alpha-bêta à cartes ouvertes (triche, donc plafond) environ +6 à
6 plis, +8 à 8 plis, +10 à 9 plis.

Essais sans effet ou nuisibles : αμ (`solveur/alphamu.rs`), un plan commun aux mondes
indiscernables, +0,09 ± 0,15 sur 2 coups et +0,12 ± 0,17 sur 3, sur 6 plis ; l'ordre des
cartes jouées, lu par un Transformer, n'aide pas le devin ; un élève 3,5 fois plus gros ne
fait pas mieux ; juger les coups avec le critique sur des mains imaginées
(aucun gain mesurable) ; écarter de l'alpha-bêta les coups que le réseau croit
improbables (−2,7 ± 0,8).

Autres devins, jugés en points sur 2 000 positions (`juger_mondes.py`), écart avec le devin actuel :

| Mains imaginées par | Entre nos copies | Une place sur deux |
|---|---|---|
| tirage au hasard | +0,55 ± 2,78 | +0,23 ± 2,04 |
| devin réentraîné | −0,34 ± 2,44 | −0,52 ± 2,01 |
| ordre des cartes, « 1 contre 3 » | −0,69 ± 2,99 | −0,00 ± 2,51 |
| ordre des cartes, chacun pour soi | −1,17 ± 3,20 | −0,63 ± 2,35 |
| vraies mains (triche, plafond) | +33,07 ± 3,43 | +19,66 ± 2,81 |

Aucun ne se détache : ils devinent un peu mieux les cartes, sans gain mesurable en points. Le devin
actuel reste en place.

## Choix de règles

Quatre passes : donne nulle. Chelem non annonçable, mais compté 200 s'il est fait. Petit
sec : redonne. Poignée annoncée à son plus haut niveau. Excuse menée au dernier pli :
perdue, sauf chelem.

## Commandes

    cd moteur && cargo build --release && cargo test --release
    page/tests/tout.sh                                # tests de la page (Node et Playwright)
    cd entrainement                                   # Python : pip install -r requirements.txt
    python entrainer.py --help                        # entraîner
    python arene.py modeles/final.pt+6 regles         # duel ; +6 = alpha-bêta sur 6 plis
    python penser.py --help                           # alpha-bêta, αμ ou simulation en duel
    python match_alphatarot.py DOSSIER modeles/final.pt+6 IA_2
    python verifier.py modeles/final.pt               # moteur Rust contre PyTorch
    python boucle.py DOSSIER                          # la boucle, reprend où elle en était
    python mesurer_banc.py                            # prépare et lit le banc (voir son en-tête)
    ../moteur/target/release/banc POIDS 0125 12 390 7300000000000 40    # les quatre IA ; « mixte » : les six bots
    JOURNAL=p.jsonl ../moteur/target/release/banc ... && python journal.py p.jsonl p.txt   # parties en toutes lettres
    python controler_journal.py p.jsonl               # refait tous les comptes, sans le moteur
    python maitres.py --help                          # comparer aux humains du Tournoi des Maîtres
    python exporter_fr2.py DOSSIER modeles/fr2.bin    # et verifier_fr2.py pour le comparer
    python exporter_champion.py model.pt modeles/champion.bin   # et verifier_champion.py
