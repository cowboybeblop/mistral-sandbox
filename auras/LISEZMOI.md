# Auras en textures 2D

Dix-huit auras animées autour d'un personnage, rendues hors de Roblox (Three.js dans Chromium). Chacune a cinq niveaux et boucle sans saut.

- `textures.js` : textures dessinées au canvas (sceaux, plumes, pétales, cartes, yeux…).
- `glsl.js` : textures animées par shader, à aplats et contours (flammes, éclairs, fumée, rubans…).
- `moteur.js` : place les textures : plans face caméra, sol, orbites, montées, rubans, échos.
- `ki.js` : six auras de combat simples, en flammes pointues autour du corps.
- `auras.js` : les douze grandes auras, une fiche chacune. `niv` indique à partir de quel niveau une couche apparaît.
- `rendu.js` : sorties en image ou en suite d'images.

```
export SKILL_ARMURES=<dossier dont node_modules contient three>  NODE_PATH=$(npm root -g)
node rendu.js liste
node rendu.js image sortie.png Dragon 5 0.3      # aura, niveau, instant de la boucle
node rendu.js video dossier Dragon,Givre 120     # JPG numérotés, à assembler avec ffmpeg
node rendu.js boucle Dragon,Givre                # vérifie que la fin rejoint le début
```

Pour ajouter une aura : une nouvelle fiche dans `auras.js`. Tout mouvement doit être périodique sur `ph` (0 à 1) ; un sceau qui tourne d'une fraction de tour doit avoir la symétrie `sym` correspondante.
