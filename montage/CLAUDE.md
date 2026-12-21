# Montage vidéo — guide pour Claude

Tu montes des vidéos avec la CLI `node cli.js` (dans ce dossier). Chaque commande renvoie UN objet JSON
(`{"ok":true,...}` ou `{"ok":false,"error":"..."}` avec code de sortie 1). Les erreurs sont explicites : lis-les et corrige.
Le projet est un fichier `montage.json` (option `--project chemin.json`, défaut : `./montage.json` du dossier courant).
L'utilisateur peut avoir la fenêtre « Montage » ouverte sur le même projet : elle se met à jour toute seule
quand tu modifies le fichier. Chaque commande relit puis réécrit le fichier d'un coup : ne lance pas deux commandes en parallèle sur le même projet.

## Tu ne regardes pas une vidéo : tu regardes des images
- `sheet` : planche-contact (N images réparties sur toute la timeline, instants dans le JSON) -> lis le .jpg avec ton outil de lecture d'images.
- `snapshot --at 1.5,3` : images précises à ces instants (texte incrusté inclus, à l'échelle réelle). Pendant une transition l'image est le VRAI mélange
  (même calcul que l'export) : prends 2-3 instants dans la zone `[start, start+durée]` du clip entrant pour vérifier le mouvement. Les fondus noir (`fade`) ne sont visibles qu'à l'export.
Regarde TOUJOURS avant et après un changement important. Ne dis pas « c'est bien » sans avoir lu une image.

## Déroulé conseillé
1. `new --size 1920x1080 --fps 30` (une fois), puis `add <fichier.webm|mp4...>` : les `.webm` des captures Roblox sont convertis en mp4 propre
   dans `./media` (ça peut prendre du temps : mets un timeout large). Les vidéos de l'app de capture sont dans
   `Images\RobloxCapture\agents\<canal>\videos\`.
2. `info` : liste les clips (ids `c1`, `c2`…, début/fin sur la timeline, durée) et les textes.
3. `sheet` pour voir. Repère les passages à couper.
4. Couper : `split --at <s timeline>` (coupe le clip qui est à cet instant, crée un nouveau clip), `trim <id> --in <s> --out <s>`
   (secondes du FICHIER source), `remove <id>`, `move <id> --to <position 1-based>`.
5. Réglages : `speed <id> 0.25-8`, `volume <id> 0-4` (0 = muet), `output --size 1280x720 --fps 30`.
6. Transitions et fondus :
   - `transition <id> <type> [--duration 0.5]` : relie le clip PRÉCÉDENT à `<id>` (fondu enchaîné image + son). Les deux clips se **chevauchent** :
     la timeline raccourcit de la durée de la transition (3 s + 4 s avec 1 s de transition = 6 s) et les `start` de `info` en tiennent compte.
     `transition <id> none` revient à la coupe franche. `transitions` liste les ~26 types (fade, fadeblack, dissolve, wipeleft, slideleft, circleopen, pixelize…).
     Le 1er clip n'a pas de transition d'entrée. Si les clips sont trop courts, la durée est réduite automatiquement (`warning` dans la réponse,
     `transition_in.duration` < `requested` dans `info`) : ça n'échoue jamais.
   - `fade <id> --in 0.5 --out 1` : fondu depuis/vers le noir au début/fin du clip (image + son).
6bis. Texte : `text "Mon titre" --start 1 --end 4 [--x 40 --y 30 --size 64 --color yellow]`.
   x/y : nombre, ou `(w-text_w)/2`, `w-text_w-N`, `h-text_h-N`, `(h-text_h)/2`. Défaut : centré en bas. `untext <id>` pour retirer.
7. Vérifier (`sheet`/`snapshot`), puis `render sortie.mp4 [--quality draft|standard|high]` (H.264 + AAC). `draft` pour un essai rapide, `high` pour la version finale.
   Contrôle la durée annoncée dans le JSON.
8. Tu t'es trompé ? `undo` / `redo` (100 niveaux, partagés avec la fenêtre : si l'utilisateur annule dans la fenêtre, ton `undo` annule SA dernière action aussi).

## Pièges
- Après un `split`/`remove`/`move`, les débuts sur la timeline changent : relance `info` avant d'enchaîner avec des instants.
- Les ids ne sont jamais réutilisés (compteur partagé clips/textes).
- Pas de recadrage par clip ni de pistes multiples (volontairement simple). Pour recadrer la zone de jeu, c'est dans l'app de capture.
- Ne modifie pas `montage.json` à la main si la CLI sait faire la même chose.
