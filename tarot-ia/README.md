# IA de tarot à quatre joueurs

Une IA qui a appris le tarot en ne connaissant que les règles, uniquement en jouant
contre elle-même (733 000 donnes, sans partie humaine), puis renforcée par un
alpha-bêta exact sur les derniers plis.

## Jouer

Ouvrir `page/tarot.html` dans un navigateur (fichier autonome, à fabriquer ainsi) :

    cd entrainement && python publier.py modeles/final.pt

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
  qui a été joué, résout chacune à cartes ouvertes et fait la moyenne.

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

Essais sans effet ou nuisibles : juger les coups avec le critique sur des mains imaginées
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
    python match_alphatarot.py DOSSIER modeles/final.pt+6 IA_2
    python verifier.py modeles/final.pt               # moteur Rust contre PyTorch
