# IA de tarot à quatre joueurs

Une IA qui a appris le tarot en ne connaissant que les règles, uniquement en jouant
contre elle-même (733 000 donnes, sans partie humaine), puis en apprenant d'un alpha-bêta
exact. En partie, elle devine les mains cachées et simule la suite de la donne.

## Jouer

Ouvrir `page/tarot.html` dans un navigateur (fichier autonome, à fabriquer ainsi) :

    cd entrainement
    python publier.py modeles/final.pt modeles/eleve18.pt modeles/devin.pt modeles/v4.pt modeles/fr2.bin

L'onglet « Banc d'essai » fait jouer les bots à 100 tables en parallèle : quatre mains
ouvertes, réflexion de chaque bot, parties rejouables coup par coup.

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

Cinq bots, quatre par table, le même code que la page (`moteur/src/bin/banc.rs`). FR 2 et V4 sont
deux bots reçus, dérivés de notre premier instinct ; FR 2 a été porté en Rust (3 234 décisions
comparées à son code d'origine, aucune différente). « Le Prof » : premier instinct et alpha-bêta
sur 6 plis. Points par donne ; 7 500 donnes, chacune jouée quatre fois.

| Bot | Points | Prises réussies | Sans le bot à règles |
|---|---|---|---|
| Notre IA, sans réfléchir (tour 3) | +12,75 ± 0,78 | 81 % | +8,6 ± 1,6 |
| Le Prof | +8,16 ± 0,79 | 76 % | +3,8 ± 1,7 |
| V4 | +3,14 ± 1,04 | 65 % | −5,2 ± 2,2 |
| FR 2 | +1,07 ± 0,98 | 63 % | −7,2 ± 2,0 |
| Règles | −25,11 ± 0,89 | 36 % | |

Duels, un seul contre trois, 2 500 donnes, avec le tour 5 :

| Seul | Contre trois | Points |
|---|---|---|
| Notre IA, sans réfléchir | FR 2 | +14,36 ± 1,40 |
| Notre IA, sans réfléchir | V4 | +8,02 ± 1,48 |
| Notre IA, sans réfléchir | Le Prof | +4,24 ± 1,05 |
| FR 2 | Notre IA | −15,35 ± 1,63 |
| V4 | Notre IA | −14,20 ± 1,75 |

Réfléchir sur 12 plis, sur les mêmes donnes : +1,50 ± 1,64 en tournoi (tour 3, 924 donnes),
+1,06 ± 2,08 contre FR 2 et +1,73 ± 1,95 contre V4 (tour 5). Toujours positif, jamais
significatif seul.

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
notre IA : −37,3 ± 10,6 (78 donnes). Niveau face à de bons joueurs humains : inconnu.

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

## Choix de règles

Quatre passes : donne nulle. Chelem non annonçable, mais compté 200 s'il est fait. Petit
sec : redonne. Poignée annoncée à son plus haut niveau. Excuse menée au dernier pli :
perdue, sauf chelem.

## Commandes

    cd moteur && cargo build --release && cargo test --release
    cd entrainement                                   # Python avec torch et numpy
    python entrainer.py --help                        # entraîner
    python arene.py modeles/final.pt+6 regles         # duel ; +6 = alpha-bêta sur 6 plis
    python penser.py --help                           # alpha-bêta, αμ ou simulation en duel
    python match_alphatarot.py DOSSIER modeles/final.pt+6 IA_2
    python verifier.py modeles/final.pt               # moteur Rust contre PyTorch
    python boucle.py DOSSIER                          # la boucle, reprend où elle en était
    python mesurer_banc.py                            # prépare et lit le banc (voir son en-tête)
    ../moteur/target/release/banc POIDS mixte 0 7500 7000000000000 15   # tournoi
    python exporter_fr2.py DOSSIER modeles/fr2.bin    # et verifier_fr2.py pour le comparer
