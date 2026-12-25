# Architecture de l'IA « instinct » (Tarot à 4)

Valable pour l'original et les v2, v3, v4 : seuls les nombres dans les poids changent.
Total : **917 419 paramètres**, stockés en float16 (1,7 Mo).

## Schéma

```
4 couleurs × 248 entrées 0/1          713 entrées 0/1 (atouts, enchères, score…)
        │ ec : 248→128                        │ eg : 713→256
        ▼                                     ▼
   c : 4 × 128  ──── maximum des 4 ────►   g : 256
        │                                     │
        │      ┌──────── bloc × 3 ────────┐   │
        │      │ g += g2(ReLU(g1[g, max c]))  │   g1 : 384→256, g2 : 256→256
        │      │ c += c2(ReLU(c1[c, g]))      │   c1 : 384→128, c2 : 128→128
        │      └──────────────────────────┘   │   (normalisation ng / nc avant chaque calcul)
        ▼                                     ▼
   nc puis sc : 128→14 par couleur       ng puis sg : 256→29
   56 notes : 1..10, V, C, D, R × 4      22 atouts + 5 enchères + 2 annonces
```

Les mêmes poids servent aux 4 couleurs : l'IA joue pareil à cœur et à pique.

| Partie | Paramètres |
|---|---|
| Lecture des couleurs `t.ec` | 31 872 |
| Lecture du reste `t.eg` | 182 784 |
| 3 blocs `t.blocs.0..2` | 3 × 230 912 |
| Normalisations finales `t.nc`, `t.ng` | 768 |
| Notes des cartes de couleur `sc` | 1 806 |
| Notes des atouts, enchères, annonces `sg` | 7 453 |

L'estimateur de score (712→384→384→384→1), qui voit les quatre mains, ne sert qu'à l'entraînement. Il n'est pas dans le fichier de poids.

## Entrées

Joueurs notés vus de celui qui joue : 0 = moi, 1 = le suivant, 2, 3.

**Seize plans de cartes**, présents pour chaque couleur (14 cases, positions `plan × 14`) et pour l'atout (22 cases, positions `plan × 22` : atouts 1 à 21 puis l'Excuse) :

| Plan | Contenu |
|---|---|
| 0 | ma main |
| 1 à 4 | cartes déjà jouées par les joueurs 0, 1, 2, 3 |
| 5 à 7 | carte posée dans le pli en cours par les joueurs 1, 2, 3 |
| 8 | chien (visible en petite et en garde) |
| 9 | écart (visible par le preneur) |
| 10 | cartes que je ne vois pas |
| 11 à 14 | cartes d'entame des joueurs 0, 1, 2, 3 |
| 15 | coups permis |

**Suite des entrées par couleur**

| Position | Contenu |
|---|---|
| 224–226 | le joueur 1, 2, 3 n'a plus de cette couleur |
| 227 | c'est la couleur demandée |
| 228–235 | nombre de cartes en main (0 à 7 et plus) |
| 236–242 | nombre de cartes inconnues, par paires |
| 243 | j'ai le roi (ou la carte maîtresse, l'exemple ne tranche pas) |
| 244–247 | couleur entamée 0, 1, 2, 3 fois et plus |

**Suite des entrées globales**

| Position | Contenu |
|---|---|
| 352–439 | 4 plans d'atouts non vus dans l'exemple, sans doute les poignées montrées *(incertain)* |
| 440–442 | le joueur 1, 2, 3 n'a plus d'atout |
| 443–508 | plus haut atout possible du joueur 1, 2, 3 |
| 509–527 | nombre d'atouts en main (0 à 18) |
| 528–550 | nombre d'atouts inconnus (0 à 22) |
| 551–555 | phase : enchères, écart, annonce, jeu |
| 556–560 | contrat : aucun, petite, garde, garde sans, garde contre |
| 561–564 | qui est le preneur |
| 565–569 | nombre de joueurs ayant parlé |
| 570–593 | enchère de chaque joueur (4 × 6 : pas parlé, passe, petite, garde, sans, contre) |
| 594–597 | qui a entamé le pli |
| 598–602 | qui gagne le pli pour l'instant |
| 603–606 | nombre de cartes dans le pli |
| 607–624 | numéro du pli |
| 625–643 | plis gagnés par mon camp *(ou par l'attaque, l'exemple ne tranche pas)* |
| 644–662 | points de mon camp, par tranches de 5 *(même réserve)* |
| 663–671 | Petit, 21, Excuse : à mon camp, à l'autre, pas encore vu |
| 672–677 | *non identifié* |
| 678–680 | mon rôle : défenseur, preneur, pas encore de preneur |
| 681–712 | *non identifié*, probablement poignées, chelem et Petit au bout |

## Ce qui est sûr et ce qui est déduit

- Tailles, noms et nombre de paramètres : lus dans le fichier.
- Entrées : déduites des poids et de l'unique position d'exemple, puis vérifiées en faisant jouer l'IA.
- ReLU, maximum des 4 couleurs, ordre des calculs : choisis parce que l'original joue le mieux ainsi. Des variantes
  (GELU, moyenne) étaient presque aussi bonnes. Les v2, v3 et v4 ont été entraînées avec ce branchement-ci. Si le programme
  d'origine est branché autrement, elles y perdront une partie de leur force.

## Décision

```
position ─► 1705 entrées 0/1 (4 × 248 + 713) ─► réseau ─► 85 notes ─► on raye ce qui est interdit ─► la meilleure note gagne
```

Aucune recherche ni simulation. `arbre.py` extrait des arbres qui imitent ces choix : ce sont des résumés, pas le fonctionnement réel.
