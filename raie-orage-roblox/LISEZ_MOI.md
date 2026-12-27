# Raie d'Orage dans Roblox (prototype)

Création originale de fan, inspirée du style de Blox Fruits. Aucun fichier de Blox Fruits n'est utilisé et ce n'est pas une animation officielle.

- `Raie_dOrage.rbxl` : la place. Ouvre-la dans Studio, lance Play, puis touche **V** (ou le bouton à l'écran). **X** : ralenti.
- `Raie_dOrage_Roblox_480p.mp4` : aperçu **simulé hors de Studio**, calculé avec le même module `RaieTimeline.luau` que le jeu. Ce n'est pas une capture de Roblox.
- `planches/*.png` : les 7 planches d'images dessinées en 2D.

## À savoir
- La place n'a pas encore été ouverte dans Studio. Le script a été exécuté avec des services factices (`simuler_client.luau`).
- Les poses demandent un avatar R15. En R6, les effets marchent mais le corps ne bouge pas.
- Pas de dégâts, pas de validation serveur, pas de synchronisation entre joueurs, pas de son dans la place.
- Les images sont fabriquées au lancement (`EditableImage`). Pour publier le jeu, téléverse les 7 PNG et colle leurs numéros dans `ReplicatedStorage/RaieOrage/Reglages`.
- `Reglages` permet aussi de couper les secousses et l'image d'impact (flash).

## Refaire
Il faut Lune, Node (`three` 0.170 dans `node_modules`, Playwright), Python (`numpy`, `Pillow`, `lz4`) et ffmpeg.

    bash tout.sh                         # planches, tests, export, place
    lune run simuler_client              # essai du script du jeu
    python3 son.py                       # son
    node rendre.js f/jeu jeu 0 169       # images, caméra de jeu
    node rendre.js f/cine cine 0 169     # images, caméra cinématique
