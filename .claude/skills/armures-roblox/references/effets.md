# Effets et animations

Les effets sont écrits à la fin du nom de chaque pièce, par exemple `Plume|2o~jPD:CD:0.13:1.05:-1.35~wAube`. Le module
les lit au moment de la pose. Dans le kit, on les règle avec `A.effets('…')` avant de créer les pièces concernées.

## Mouvements de groupe (une racine invisible animée par groupe)

| Jeton | Effet | Paramètres |
|---|---|---|
| `~r<g>:<v>` | rotation continue autour de l'axe Z du pivot `g` | v en rad/s (négatif = sens inverse) |
| `~o<g>:<a>:<f>` | balancement autour de l'axe Z du pivot | a en rad, f en rad/s |
| `~h<a>:<f>` | houle verticale | a en studs, f en rad/s |
| `~j<g>:<parent>:<a>:<f>:<phase>` | articulation : balancement autour du pivot `g`, en suivant le parent | `-` = l'os |

Les pièces qui ont exactement les mêmes jetons de mouvement sur le même os sont soudées à une petite pièce invisible
(« ArmureGroupe »). Seule cette racine est animée, ce qui garde des milliers de pièces fluides. Les articulations `~j`
forment une chaîne de racines soudées les unes aux autres.

Règles :
- Déclarer le pivot (`A.pivot` ou `A.articulation`) sur le même os que les pièces.
- Deux objets qui doivent bouger de façon indépendante ont besoin de jetons différents. Pour désynchroniser deux
  fantômes, changer la fréquence de houle (`~h0.4:0.7` et `~h0.4:0.8`).
- `~r` combiné à `~h` est permis (rotation puis houle). `~j` ne se combine qu'avec des effets propres à la pièce.
- Retard de phase dans une chaîne : de -0,5 à -0,7 rad par segment donne une vague naturelle. Amplitudes : 0,1 à 0,3 rad
  pour une épaule ou une base, et de moins en moins vers le bout.

## Effets propres à une pièce

| Jeton | Effet |
|---|---|
| `~f<a>` | flottement vertical, avec une phase propre à chaque pièce (pour des objets d'une seule pièce) |
| `~c<v>` | la teinte tourne dans le spectre (tours/s) |
| `~t<a>` | la transparence respire |
| `~s<a>` | la taille pulse |
| `~p<préréglage>` | particules : Poussiere, Luciole, Eclat, Brume, Vide, Cendre, Vent, Etoile, Tenebres, Ame, Braise, Eclair, Bulle, Plume, Rune |
| `~l<préréglage>` | PointLight de la couleur de la pièce : Chaude, Froide, Faible |
| `~w<préréglage>` | traînée (Trail) quand la pièce bouge : Aube, Renard, Tempete |

Pour ajouter un préréglage, l'ajouter à `PARTICULES`, `LUMIERES` ou `TRAINEES` dans `ArmurePose.luau`, et à
`PARTICULES` dans `apercu.js` pour l'aperçu (l'aperçu ne dessine pas les traînées).

## Côté jeu

Les particules, lumières et traînées sont créées par `poser` (sur le serveur, elles sont donc visibles de tous). Les
mouvements sont joués côté client par `ArmurePose.demarrerAnimations()`, à appeler une fois dans un LocalScript (celui
exporté sous le nom `ArmureAnimations`). Seules les pièces à moins de `ArmurePose.DISTANCE_ANIM` studs de la caméra
(160 par défaut) sont animées.

## Vérifier

- `node scripts/verifier.js armure.js` : signale les pièces animées dont le pivot n'est pas déclaré sur leur os (elles
  resteraient immobiles dans le jeu), `~f` sur des objets de plusieurs pièces, et un budget d'effets dépassé.
- `node scripts/controler.js armure.js <durée>` : prendre comme durée la période la plus longue (2π/f).
- L'aperçu et le module calculent les mêmes positions. Pour le prouver :
  `lune run scripts/tester.luau Armures.rbxmx Armures.attendus.json positions.json`, puis
  `node scripts/equivalence.js armures.json positions.json`. Le premier pose chaque armure avec le vrai module, sur un
  mannequin aux proportions exactes, et l'anime à l'instant T. Le second compare pièce par pièce avec `scene(A, T)`. Un
  écart de plus de 0.01 stud signale un mouvement mal traduit : un préréglage ajouté d'un seul côté, un module modifié
  ou un pivot mal déclaré.
