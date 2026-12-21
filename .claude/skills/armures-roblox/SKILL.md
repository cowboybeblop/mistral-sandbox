---
name: armures-roblox
description: Concevoir hors de Roblox Studio des armures, tenues, ailes, auras ou équipements portés par un personnage R15, faits de Parts (blocs, coins, boules, cylindres), avec aperçu rendu en image ou en vidéo, export .rbxmx/.rbxm prêt à insérer, module Luau qui les pose sur n'importe quel avatar et tests automatiques sans Studio. Couvre aussi bien une armure simple de quelques dizaines de pièces que des pièces géantes animées (ailes qui battent, queues, cous, anneaux qui tournent, particules, lumières, traînées). Utiliser ce skill dès que l'on demande une armure, un costume, des ailes, des épaulières, une aura ou un « cosmétique » pour un jeu Roblox, même sans dire « skill » et même si Studio n'est pas disponible ; les niveaux d'amélioration sont possibles mais jamais obligatoires.
---

# Armures Roblox en pièces, conçues hors Studio

Ce skill fabrique une armure comme un programme : un fichier JavaScript décrit les pièces dans le repère des os R15,
un aperçu les rend dans un navigateur sans écran, un exporteur écrit un modèle Roblox, et un module Luau les soude au
personnage dans le jeu. On peut ainsi itérer vite (dessiner, regarder, corriger) sans ouvrir Studio, puis livrer un
fichier que l'on insère tel quel.

Rien n'est imposé sur le style ni sur la progression : une armure peut n'avoir qu'un seul état, ou des niveaux posés à
la main, ou un découpage automatique en cinquièmes. Choisir selon la demande, et ne pas ajouter de niveaux si personne
n'en a parlé.

## Ce que contient le skill

| Fichier | Rôle |
|---|---|
| `scripts/kit.js` | la bibliothèque : classe `Armure`, os R15, repères, formes paramétriques (coques, tubes, arcs, polylignes), symétrie, effets, pivots, articulations |
| `scripts/communs.js` | pièces toutes faites : torse (plastron, dossière), membres, gantelets, solerets, dômes, pointes, lames, engrenages, styles de couleur |
| `scripts/formes.js` | formes organiques : repères orientés, rameaux (branches), spectres, cercles |
| `scripts/chaines.js` | chaînes articulées (ailes, queues, cous, bras) |
| `scripts/apercu.js`, `render.js` | scène d'aperçu à l'instant t (mouvements, particules simulées, lumières) et rendu Three.js dans Chromium |
| `scripts/apercu_planche.js`, `animer.js` | planche 4 vues (PNG) et animation (MP4/GIF) |
| `scripts/controler.js` | contrôle sur un cycle d'animation : pièces qui entrent dans le corps, passage sous le sol, budget |
| `scripts/exporter.js` | export `.rbxmx` (gabarits + module + LocalScript d'animation) et fichier d'attendus pour les tests |
| `scripts/ArmurePose.luau` | le module du jeu : `poser`, `retirer`, `demarrerAnimations` |
| `scripts/tester.luau`, `binaire.luau` | test du vrai module avec Lune, conversion en `.rbxm` binaire |
| `scripts/progression.js` | découpage facultatif en niveaux 1 à 5 |
| `assets/exemples/` | une armure simple, une armure ailée animée, un `armures.json` d'export |

Les références, à lire au moment où l'on en a besoin :
- `references/kit-api.md` : toutes les fonctions de construction, avec leurs repères et leurs pièges ;
- `references/effets.md` : les effets écrits dans le nom des pièces et les règles pour que l'animation reste juste ;
- `references/style.md` : ce qui rend une armure convaincante, et les différences entre l'aperçu et Studio ;
- `references/pipeline.md` : installation, commandes, insertion dans Studio, tests ;
- `references/niveaux.md` : les façons (facultatives) de donner des niveaux à une armure.

## Démarche

1. **Comprendre la demande.** Identifier le thème, l'échelle (collée au corps, ou géante qui déborde), ce qui doit
   bouger, et si des niveaux sont voulus. S'il s'agit d'un personnage ou d'un costume protégé (manga, film, jeu),
   proposer une création originale dans le même esprit plutôt qu'une copie : nom, forme et couleurs propres. Les mythes
   et le folklore anciens sont libres d'usage. Pour une armure ambitieuse, chercher sur le web l'anatomie ou les
   références réelles du sujet (ailes d'oiseau, armures historiques, motifs traditionnels) : c'est ce qui fait la
   différence entre « des blocs » et « une armure ».

2. **Préparer l'outillage** (une fois par session) : voir `references/pipeline.md`. Il faut Node avec `three@0.160`,
   Playwright avec Chromium, et pour les tests Lune (compilable avec `cargo install lune`).

3. **Écrire l'armure** dans un fichier `armure_<nom>.js` qui exporte `construire()` et renvoie `{ A }`. Partir d'un
   exemple de `assets/exemples/`, garder les `require` vers les scripts du skill. Structure conseillée :
   - une palette `P` et des styles (`C.styles(P)` plus des styles propres) ;
   - `C.sousCouche` pour qu'on ne voie jamais le corps par les jours entre les plaques ;
   - le torse (`C.torse`), puis un côté des membres et des épaulières, puis `A.miroir(debut, true)` ;
   - les grands éléments (ailes, cape, queues…) et les effets, en dernier.

4. **Regarder** : `node scripts/apercu_planche.js armure.js apercu.png [t] [zoom]`, puis lire l'image. Corriger ce qui
   se lit mal et recommencer : c'est cette boucle qui fait la qualité. En général il faut deux à cinq tours ; noter à
   chaque tour ce qui ne va pas (silhouette, contraste, éblouissement, proportions).

5. **Contrôler** les armures animées : `node scripts/controler.js armure.js [durée du cycle]`. On vise 0 % de pièces
   animées dans le corps, et un point le plus bas supérieur ou égal à 0.

6. **Exporter et tester** : écrire un `armures.json`, lancer `node scripts/exporter.js armures.json`, puis
   `lune run scripts/tester.luau Armures.rbxmx Armures.attendus.json`. Le test exécute le vrai module sur un mannequin
   aux proportions modifiées : nombre de pièces par niveau, soudures, effets, une image d'animation, retrait. Finir par
   `lune run scripts/binaire.luau Armures.rbxmx Armures.rbxm` pour un fichier léger.

7. **Livrer** : le `.rbxm`, l'aperçu (et l'animation s'il y a du mouvement), et trois lignes pour l'installer
   (`references/pipeline.md`). Dire clairement ce qui a été vérifié (tests Lune, contrôle) et ce qui ne peut l'être
   sans Studio (rendu exact du Glass, du ForceField et du Neon, fluidité sur la machine du joueur).

## Échelle : de l'armure simple au colosse

- **Simple** (50 à 800 pièces) : torse, membres, épaulières, ceinture. Aucun effet. Une seule couleur métal avec un
  liseré suffit à faire « armure ».
- **Ornée** (800 à 1 500) : emblèmes, rivets, gravures en polylignes, capes, cornes, quelques pièces Neon.
- **Animée** : anneaux qui tournent (`~r`), éléments qui flottent (`~h`), particules (`~p`), lumière (`~l`).
  Garder les effets rares : 1 à 2 lumières et moins de 10 émetteurs par armure.
- **Géante** (1 500 à 3 000) : ailes, queues, cous, trombes, colosses qui débordent du personnage. Utiliser les chaînes
  articulées (`~j`) pour un vrai mouvement, et vérifier au contrôleur que rien ne traverse le corps ni le sol.
  Prévenir que ces armures gênent dans les couloirs et conviennent mieux à une vitrine, un hub ou un boss.

Au-delà d'environ 3 000 pièces par armure, préférer simplifier : un personnage par serveur n'est pas un problème, mais
vingt joueurs ainsi équipés, si.

## À retenir

- Repère : X à droite du personnage, Y vers le haut, **-Z vers l'avant**. Les rotations sont celles de
  `CFrame.Angles` (en degrés dans le kit). Les positions sont relatives au centre de l'os courant (`A.sur(os)`).
- Formes Roblox : une boule reste une sphère (taille minimale des trois axes) ; un cylindre a son axe sur X et une
  section ronde ; un coin (WedgePart) a sa pente vers l'avant-haut. L'aperçu applique les mêmes règles.
- Les surfaces courbes sont redécoupées automatiquement selon la courbure (`Armure.FINESSE`, 3 par défaut) : c'est ce
  qui donne des épaulières rondes au lieu de facettes.
- Matériaux qui trompent dans Studio : Fabric (sombre et granuleux, exporté en SmoothPlastic), grandes surfaces Neon
  (éblouissent), Glass ou plastique lisse en grandes plaques au sol (reflet blanc). Détails dans `references/style.md`.
- Pour une forme organique (plume, fourrure, écaille), poser des **lames qui se chevauchent comme des tuiles** le long
  d'une ossature, plutôt que d'empiler des boules ou des cylindres.
