# Raie d'Orage, version 3

Création originale de fan dans le style de Blox Fruits. Toutes les images sont calculées par `planches.py` ; aucun fichier de Blox Fruits n'est utilisé ni copié ici.

- `Raie_dOrage_v3.rbxl` : la place. Dans Studio, lance Play, puis touche **V** (ou le bouton). **X** : ralenti.
- `Raie_dOrage_v3_720p.mp4` : aperçu **simulé hors de Studio**, calculé avec le même `RaieTimeline.luau` que le jeu.
- `planches/*.png` : les 9 planches d'images.

## Ce que les vrais GIF d'attaques ont changé
Observé sur des GIF du wiki Blox Fruits (Kitsune C et V, Dragon X et C, T-Rex X, F et V, Tiger C et V, Mammoth V et X, Gravity X, Eagle C) :
- flammes sans contour : cœur blanc, couleur vive, beaucoup de noir déchiqueté ;
- aiguilles, croissants fins et traits verticaux par dizaines ;
- dalles soulevées, blocs de la matière du sol, fissures ;
- image d'impact : l'écran vire au noir très contrasté pendant environ 0,2 s (Dragon X) ;
- décor de jour simple, personnage petit à l'écran.

## À savoir
- La place n'a pas encore été ouverte dans Studio. Le script a été exécuté avec des services factices (`simuler_client.luau`).
- Jusqu'à 121 images, 87 aiguilles et 83 blocs à la fois : à tester sur téléphone.
- Les poses demandent un avatar R15. En R6, les effets marchent mais le corps ne bouge pas.
- Pas de dégâts, pas de validation serveur, les autres joueurs ne voient pas l'attaque, pas de son dans la place.
- Images fabriquées au lancement (`EditableImage`). Pour publier, téléverse les 9 PNG et colle leurs numéros dans `Reglages`.
- `Reglages` permet de couper les secousses et le flash noir.

## Refaire
Il faut Lune, Node (`three` 0.170 dans `node_modules`, Playwright), Python (`numpy`, `Pillow`, `lz4`) et ffmpeg.

    bash tout.sh
    python3 son.py
    node rendre.js f/jeu jeu 0 141
    node rendre.js f/cote cote 0 141
