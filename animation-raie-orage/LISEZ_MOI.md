# Raie d'Orage : animation 2D

Attaque originale, dessinée par le code (`scene.js`), dans l'esprit des jeux de combat Roblox. Création de fan, sans lien avec un studio.

- `node rendre.js images 30 0 192` : calcule les images (Playwright et Chromium requis).
- `python3 son.py` : crée `son.wav` (numpy requis).
- `ffmpeg -framerate 30 -i images/%04d.jpg -i son.wav -vf scale=854:480 -pix_fmt yuv420p -shortest sortie.mp4`

Les moments clés se règlent dans la table `T` au début de `scene.js`, les couleurs dans `P` et `PAL`.
