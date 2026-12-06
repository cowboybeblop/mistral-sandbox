# Étape 2 — exercice original : atelier d'auras & de combos

Livrable : `dist/atelier_etape2.rbxlx` (à ouvrir dans Roblox Studio, puis **Play**). Tout est procédural : aucun asset à importer, aucun mesh, aucune image uploadée.
Sources lisibles : `src/*.luau` (les mêmes que dans le fichier). Générer le fichier : `python3 tools/build_rbxlx.py`.

## Ce qu'il y a dedans
- **6 auras persistantes** (Solaire, Éclipse, Foudre, Abysse, Sylve, Chronos), 3 couches pilotées par un seul curseur d'intensité (touches `[` `]`), sceaux en SurfaceGui, éveil mis en scène (touche R).
- **Combo en 5 coups** (clic) : direct, crochet, uppercut sauté, coup de pied tournant 360°, finisher. Chaque palier est plus grand, plus vif et visiblement différent (croissants, anneaux, fissures, débris, pilier de lumière au 5ᵉ coup). Tampon d'entrée + fenêtre `ComboWindow`.
- **Dash (E)**, **Rafale (F)**, **Ultime (G)** : charge, scène assombrie, bandes cinéma, rayon multi-couches de 130 studs, onde de choc, explosion finale. **Éveil (R)**.
- 4 mannequins d'entraînement (recul, envol, tournoiement, retour au poste) ; galerie des 6 auras sur piédestaux qui s'éveillent à tour de rôle.
- Rig et animations **faits maison** (R15 sans Humanoid, cinématique directe, poses en degrés, easings snap/smooth/launch/back/hold). Marqueurs `TrailOn / Hit / TrailOff / ComboWindow` : les effets suivent les marqueurs, pas un chronomètre.
- Touches : WASD/flèches (Z/Q aussi), Espace, 1–6 auras, clic droit + souris = caméra, molette = zoom. Ultime sur **G** (et pas Q) pour ne pas entrer en conflit avec le déplacement AZERTY.

## Ce que le skill a servi à appliquer
Palette fermée (~5 couleurs par aura) ; valeur avant teinte (encre sombre dessous, corps, cœur blanc **fin**) ; intensité qui ne fait que descendre ; aura = forme + mouvement + rythme ; flash plus grand que tout à t=0, le reste décalé de 30 ms et plus ; hit-stop 25–140 ms ; trails seulement sur arcs courts, croissant par pièce tournante portant un Trail ; escalade du combo ; éveil = événement.

## Constats pour la mise à jour du skill (honnêtes)
1. **Rien n'a été vu tourner dans Studio.** L'ordinateur était éteint et je n'avais pas Roblox. Je ne peux donc pas juger le rendu (taille réelle des effets, lisibilité, équilibre des couleurs, bloom). La validation est : (a) un simulateur d'API Roblox écrit pour l'occasion (`tools/mock_roblox.lua`, piloté par le dictionnaire officiel de l'API) qui refuse toute propriété/méthode inconnue, mauvais type, enum faux, NumberSequence/ColorSequence invalide ; (b) un scénario complet (`tools/run_sim.py` : déplacement, saut, 6 auras, combo ×5 avec tampon, dash, rafale, éveil, ultime) → **0 erreur, 0 propriété refusée** ; (c) des planches de poses rendues par le vrai code (`tools/render_poses.py`).
2. `luau-analyze` a été bloqué par le garde-fou de permission : non contourné. Le code est donc vérifié en Lua 5.4 (sous-ensemble commun avec Luau), pas par l'analyseur Luau.
3. Le simulateur a déjà attrapé de vrais bugs : `Size` à 0 en fin d'animation (Roblox le refuse), propriétés inexistantes, `Parent` sur objet détruit. À retenir : **ne jamais animer une taille jusqu'à 0**, plancher à ~0,03.
4. Les textures sont des `.dds` natives (`sparkles_main`, `smoke_main`, `fire_main`...) + `SquareParticle.png` : leur présence/rendu est à confirmer en Studio.
5. Les poses sont réglées à l'œil sur des planches rendues, pas sur le rig Roblox réel : probables retouches d'angles.

## À vérifier au premier lancement
- [ ] Le fichier s'ouvre, Play lance l'atelier sans erreur rouge dans Output.
- [ ] Les 6 auras sont lisibles et distinctes (forme, pas seulement couleur) ; pas de couche trop envahissante à intensité max.
- [ ] Combo ×5 : chaque coup est reconnaissable, le 5ᵉ écrase les autres ; les croissants (Trail) sont bien orientés (sens du balayage, hauteur).
- [ ] Sens des poses : poing avant au coup 1, uppercut vers le haut au 3, pied tournant au 4.
- [ ] Ultime : rayon aligné avec l'avant du héros, bandes et assombrissement qui reviennent à la normale.
- [ ] FPS pendant l'ultime et l'éveil de la galerie ; si ça rame, baisser `Rate` des émetteurs et le nombre d'anneaux.
- [ ] Les textures `.dds` s'affichent (sinon remplacer dans `Util.TEX`).
