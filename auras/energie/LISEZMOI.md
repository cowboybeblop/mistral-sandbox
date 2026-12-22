# Auras d'énergie

Dix-huit auras animées (six couleurs × trois variantes A sobre, B agressive, C sombre), rendues dans Chromium avec Three.js. Boucle prévue : 75 images à 30 images/s.

- `nuanceurs.js` : énergie, fumée, métal, matière spectrale, rubans, braises, sol, corps, image finale.
- `formes.js` : géométries (couronne, lame, marteau, maillon, anneau…), trajectoires, rythmes.
- `fiches.js` : les dix-huit auras. Une couche `flux` décrit où est l'énergie (`e`), son sens (`s`) et son cœur (`k`).
- `scene.js` : moteur (lumière linéaire, profondeur douce, bloom, distorsion de chaleur).
- `rendu.js` : `image`, `lot`, `video`, `boucle`, `liste` (mêmes options que le dossier parent).

Règle : le bruit défile d'un nombre entier de tours par boucle, sinon la fin ne rejoint pas le début.
