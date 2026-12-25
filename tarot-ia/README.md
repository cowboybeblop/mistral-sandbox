# IA de tarot à quatre joueurs

Une IA qui a appris le tarot en ne connaissant que les règles, uniquement en jouant
contre elle-même (733 000 donnes, sans partie humaine), puis en apprenant d'un alpha-bêta
exact. En partie, elle devine les mains cachées et simule la suite de la donne.

## Jouer

Ouvrir `page/tarot.html` dans un navigateur (fichier autonome, à fabriquer ainsi) :

    cd entrainement && python publier.py modeles/final.pt modeles/eleve.pt modeles/devin.pt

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

## Résultats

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
