# Passation : attaque « Lames d'éclipse », style Blox Fruits

État au 27 décembre 2026. Branche `claude/determined-thompson-9sxyjb`, dossier `lames-eclipse/`.

## 1. Ce que veut l'utilisateur

- Une attaque Roblox **originale**, dans le style de Blox Fruits, avec « plein d'images / raies de lumière différentes, pas une seule image qui se répète ».
- La boucle : un agent juge (Sonnet, effort élevé) étudie une centaine de vraies attaques, puis compare la mienne à une vraie qu'il n'a jamais vue. On améliore jusqu'à ce qu'il dise « les deux viennent du jeu » ou « seulement la tienne ».
- Un seul juge ne suffit pas : **5 juges neufs, 5 vraies attaques différentes** par version. Règle que je me suis fixée : gagner au moins 3 duels sur 5.
- Chaque juge donne une note aux deux attaques et explique **pourquoi** il a choisi, point par point.
- **Garder chaque version** (vidéo + sources) et l'envoyer : l'utilisateur veut aussi donner son avis.
- Il n'a pas accès à Studio en ce moment : il regarde des vidéos. Réponses en français simple et court.

## 2. Où on en est

**Aucune version n'est validée.** 17 duels joués, 0 gagné.

| Version | Duels gagnés | Ma note | À retenir |
|---|---|---|---|
| 1 à 7 | 0 sur 7 | 7 à 8 | trop de familles d'effets, formes géométriques, puis arcs tous rayés pareil |
| 8 | 0 sur 5 | 6,5 à 7,5 | arcs lisses et identiques, encre trop régulière, pas de fumée |
| 9 | 0 sur 5 | 7 à 7,5 | toutes les images refaites ; mieux dessinée, mais même griffe recopiée partout |

- Détail : `versions/NOTES_DES_JUGES.md` et `outils/historique_des_essais.txt`.
- L'avis de l'utilisateur sur les versions 1 à 9 n'est **pas encore connu** : le lui demander.
- Les vraies attaques ont presque toujours 8 à 9,5. Un juge en a pris deux vraies pour des fausses : un juge peut se tromper.

## 3. Ce que les 5 juges reprochent à la version 9

Par ordre d'importance :

1. **La même griffe revient partout**, seulement tournée et agrandie. Il faut 4 à 6 dessins vraiment différents, un par moment de l'attaque.
2. **L'intérieur des traits est trop propre** : aplat noir + un filet au milieu, toujours de la même largeur. Dans le jeu, il y a des stries de 3 ou 4 tons, des trous et des bords effilochés.
3. **L'explosion est un éventail de lames toutes pareilles**. Il faut une grande forme dominante, un cœur clair, puis de petits éclats. Retirer environ un tiers des lames.
4. **L'explosion reste trop longtemps presque figée.** Pic très bref, puis tout casse. Le dessin doit changer à chaque image.
5. **Fumée grise floue** : elle jure avec le reste. La dessiner en volutes à bords nets, noires ou violettes, ou l'enlever.
6. **Blocs trop serrés et trop réguliers** : tailles inégales, matière du sol, quelques-uns projetés en l'air.
7. **Les cibles ne réagissent pas assez** : elles doivent être vraiment projetées.
8. Arcs roses trop parfaits : moins nombreux, cassés, d'épaisseur variable.
9. Ajouter braises, étincelles, lignes de vitesse, et une petite couleur d'accent (or ou bleu électrique).
10. **Enlever le nom « Pirate [Lv. 20] »** : quatre juges disent, de mémoire, que ce niveau est faux dans le jeu (non vérifié). Mettre un nom neutre ou rien.

**Ce qui marche, à garder** : palette noir / magenta / blanc, étoile blanche au départ, montée en trois coups, écran assombri à l'impact, tache d'encre, cratère de dalles avec fissures noires, fin en lambeaux noirs et roses.

**Piège déjà vécu** : corriger un reproche à fond crée le reproche inverse. Version 8 = trop de rayures ; version 9 = plus aucune rayure. Viser entre les deux.

## 4. Remettre l'atelier en marche

```
git fetch origin claude/determined-thompson-9sxyjb && git checkout claude/determined-thompson-9sxyjb
bash lames-eclipse/outils/installer.sh <dossier de travail> 9
```

L'installateur copie la version 9, retélécharge 148 GIF du wiki (380 Mo), refabrique les 35 images d'entraînement et les images de l'attaque. Compter plusieurs minutes de plus si l'outil Lune doit être installé. Il a été testé ici dans un dossier vide, avec Lune, npm et les GIF déjà présents (5 GIF retéléchargés pour vérifier) : tout ressort identique.

Il faut : `ffmpeg`, `node` + Playwright, Python, Rust (`cargo`), et l'accès à `static.wikia.nocookie.net`.

Ensuite, dans le dossier de travail :

| Étape | Commande |
|---|---|
| Changer les dessins | `v4/planches.py`, puis `python3 planches.py <noms>` et `python3 encoder.py` |
| Changer le mouvement | `v4/EclipseTimeline.luau` |
| Voir 16 moments d'un coup | `cd v4 && bash pl.sh 0.1,0.2,…` → `g.jpg` |
| Tester | `lune run tester` et `lune run simuler_client` (dans `v4/`) |
| Fabriquer le GIF pour les juges | `cd v4 && bash test.sh v10` |
| Tirer 5 duels au sort | `cd ref && bash juger.sh v10 20` → essais e20 à e24 |
| Garder la version | `bash archiver.sh 10 <chemin du dossier lames-eclipse>` |

## 5. Lancer les juges

Cinq agents neufs en parallèle (type `general-purpose`, modèle `sonnet`, effort `high`), chacun avec un seul essai :

> Lis <dossier>/juge/consignes.md avec l'outil Read et suis ces consignes à la lettre, du début à la fin (les 35 images d'entraînement d'abord, toutes). Ton essai : eN, dans <dossier>/juge/essais/eN/ (A_suite.jpg, A_gros.jpg, B_suite.jpg, B_gros.jpg).

- Ne jamais leur dire laquelle est la mienne. La réponse est dans `ref/cles/cles.txt`.
- Un juge ne sert qu'une fois par version : il reconnaît mon style ensuite.
- Donner **tous** les résultats à l'utilisateur, même les mauvais.

## 6. Comment c'est construit

- `EclipseTimeline.luau` : toute l'attaque est une fonction du temps. Le jeu et l'aperçu vidéo lisent le même fichier.
- Les images sont calculées en Python, posées sur des plans dans Roblox. Une planche fait 1024 × 1024 au maximum.
- Le nombre d'objets et leur ordre doivent rester les mêmes à chaque instant (le testeur le vérifie).
- Moments actuels, en secondes : départ 0,20 ; coups à 0,36 / 0,46 / 0,55 ; impact 0,74 ; fin 2,5. Si on les change, recaler aussi `son.py`.

## 7. Quand une version gagne

1. Recaler le son, relancer les deux tests, fabriquer la place et la vidéo finale.
2. Écrire un `LISEZ_MOI.md` pour Studio, pousser sur la branche, envoyer la vidéo et le `.rbxl`.
3. Dire les limites (partie 8).

## 8. Limites à dire honnêtement

- La vidéo est un rendu simulé, pas une capture de Studio. La place n'a **jamais été ouverte dans Studio**.
- Pas de vrais dégâts ni de multijoueur. Le son n'est que dans la vidéo.
- Les juges sont des IA qui voient des images fixes, pas le mouvement.
- Depuis la version 5, le décor imite le genre de lieu des vraies vidéos, et la version 9 affiche des noms et des dégâts. Ça peut aider un juge sans que l'attaque soit meilleure.

## 9. Règles à respecter

- Aucune image ni fichier de Blox Fruits dans le dépôt : il est public. Les GIF restent dans le dossier de travail.
- Présenter l'attaque comme une création de fan, pas comme officielle.
- Pousser seulement sur la branche prévue, pas de pull request sans demande.
