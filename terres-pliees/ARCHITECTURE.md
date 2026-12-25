# Terres Pliées — fiche technique commune

Jeu de survie et de construction en voxels, à la première personne, PC et mobile, dans le navigateur (WebGL2, Three.js vendu dans `lib/`).

## Univers
Le monde est une immense **feuille de papier**. Tout y est plié, découpé, encré. Depuis le **Grand Froissement**, la nuit fait surgir les **Froissés** (créatures de papier chiffonné).
La mécanique centrale est **le Pli** : avec une *Aiguille de pli* et une *paire de piquets*, le joueur choisit une ligne de pliure (le monde est quadrillé de plis tous les 16 blocs) et une largeur ; toute la bande de terrain située entre les deux lignes se replie et disparaît, les deux bords se touchent. On peut déplier à tout moment. Usages : franchir une mer ou un ravin, rapprocher deux lieux, bâtir à cheval sur deux terres, engloutir des ennemis ou un nid, révéler ce qui dort dans un pli ancien.

Identité : papier washi, origami à facettes, encre, cartonnage, sceaux vermillon, or. Jamais de musique comme thème. Aucun nom, visuel ou texte repris d'un jeu existant.

## Fichiers
- `js/data.js` : tables (blocs, objets, recettes, créatures, biomes), script classique -> `TP` global. **Référence des identifiants.**
- `js/core.js`, `js/worker.js` : génération et lumière (worker).
- `js/maille.js` : maillage des tronçons (`TP.mesh`), script classique partagé par la page et le worker.
- `js/sous-sol.js` : génération de tout ce qui est sous le sol de `over` (`TP.under`), script classique partagé avec le worker.
- `js/dessous.js` : le sous-sol côté joueur (`g.dessous`) : ambiance, dangers, charges, diapason, page du carnet.
- `js/papier.js` : tous les shaders (terrain, mer, créatures, relief lointain, ciel, nuages).
- `js/plis.js` : arêtes pliées des modèles, calculées au chargement (`aBar`).
- `outils/textures/` : matières peintes en Python ; `origami.py` repeint par-dessus `matieres.py`. `sousol.py` peint les matières à gros grain (32 × 32) et tout le sous-sol. `python3 construire.py` écrit `textures/`.
- `js/story.js` : histoire, PNJ, quêtes (module ES).
- `js/audio.js` : sons synthétisés (module ES).
- `models/*.glb` : modèles faits dans Blender (`outils/blender/*.py`).
- reste de `js/` : moteur, joueur, entités, interface.

## Lieux (clé -> nom)
Monde principal `over` :
`start_shrine` Sanctuaire du Premier Pli (à ~50 m du départ, coffre avec l'Aiguille de pli et des piquets, au bord d'une entaille) · `origa` Origa, ville-village fortifiée des plaines (à ~200 m) · `watch_tower` Tour du Guetteur · `velin` Port-Vélin, ville portuaire sur pilotis avec phare · `drowned` Temple englouti (sous la mer, près de Port-Vélin) · `kirigami` Kirigami, grande cité d'or cachée dans un **pli ancien** (invisible tant que ce pli n'est pas ouvert avec l'Aiguille royale) · `arch_draft` Arche du Brouillon (dans Kirigami) · `arch_reverse` Arche de l'Envers (au sommet d'une montagne) · `midnight_grove` Clairière de Minuit · `giant_mine` Mine du Géant · `koi_pond` Étang de la Carpe dorée · 10 `crane_0`…`crane_9` grues cachées.
Sous la Feuille : `mine_camp` le camp du fond (Gaspard ; chevalement en surface, échelle, relais), `wax_heart` le puits noir (arène du Cœur de Cire, sol à y = 8).
Monde `draft` (le Brouillon : page blanche esquissée au crayon, gravité faible, failles gommées) : `draft_landing`, `draft_workshop` L'Atelier.
Monde `reverse` (l'Envers : dos de la Feuille, îles flottantes, encre lumineuse) : `rev_landing`, `rev_camp` Camp des Oubliés, `rev_heart` le Cœur froissé (arène finale).

Monde `library` (la Grande Bibliothèque, acte 6) : `lib_landing` le Seuil, `lib_hall` la Salle de lecture (Hulotte, Errata, Alinéa), `lib_atlas` l'Atlas, `lib_bindery` l'Atelier du Relieur (arène). On y entre par la porte-livre que le joueur pose lui-même avec `seal_library` (`game.openGate`, position dans `save.libGate`, coordonnées feuille).

Monde `theatre` (le Théâtre d'Ombres) : `th_landing` les Coulisses (la Souffleuse), `th_forest`, `th_moon`, `th_sea` (un autel et une réplique chacun), `th_stage` la grande scène (arène). On y entre par le rideau rouge posé avec `theatre_ticket` (position dans `save.thGate`, coordonnées feuille).

## Mise à jour « Les Bâtisseurs »

- `js/compagnons.js` (`g.pals`, `save.pals`) : renard, tortue-coffre, cerf de selle, grande grue. Un compagnon se plie en objet et se déplie en créature ; `g.p.ride` contient la monture.
- `js/bourg.js` (`g.bourg`, `save.bourg`) : bannière, maisons vérifiées par remplissage (`room`), habitants et métiers, commandes, rangs, attaques de nuit. Positions en coordonnées feuille.
- `js/nuits.js` (`g.nuits`, `save.nuits`) : la nuit est tirée une fois par jour (`soir()`), `fete` tous les 7 jours, `encre` à partir du jour 5. Le module teinte le ciel (`ciel`), gère les lanternes, le vœu et l'éventail (`souffle`).
- `js/suite.js` : personnages, quêtes, pages et textes ajoutés ; fusionnés par `story.js`, qui reste le seul point d'entrée.
- Étapes de quête ajoutées : `pal` {item, made?}, `ride` {item}, `dig`, `haut`, `bourg`, `folk` n, `order` n, `lvl` n, `raid` n, `metier` {job}, `gate`, `wish`, `tempete`, `tuer` n. Celles qui se lisent dans l'état du monde passent par `game.stateDone`.
- `game.lead()` : quand aucune quête n'est suivie, désigne le personnage qui lance la suite de l'histoire (boussole et encart).
- Une vieille sauvegarde n'a aucune de ces clés : chaque module crée la sienne à la première lecture.

## Mise à jour « Entracte »

- **Règle ombre et lumière** : un bloc porte `phase`. `phase: 1` (`shade`) n'existe que dans le noir, `phase: 2` (`glow`) que dans la lumière. Est éclairé ce qui reçoit une lumière de bloc ≥ `TP.LIT` (8) ou se trouve dans `world.halo` (lanterne du montreur). Collisions, visée et shader lisent la même règle ; ne pas la recopier ailleurs.
- `js/entracte.js` : `Scene` (projecteurs, duel contre l'Ombre, programme des rejeux), `Peche`, `Presse` (sceaux), `Album` et `Photo`. Instances : `g.scene`, `g.peche`, `g.presse`, `g.photo`.
- `js/entracte_histoire.js` : personnages, quêtes et textes ajoutés, fusionnés par `story.js`.
- **Sceaux** : rangés dans les décimales de la durabilité restante, `d = reste + sceau / 100`. Toujours passer par `TP.sealOf(d)` et `TP.wearOf(d)`. Une sauvegarde sans décimales n'a simplement pas de sceau.
- **Pêche** : table `TP.fish`, prises dans `save.fish` ({n, max}). États : `fly`, `wait`, `bite`, `fight`.
- **Album** : IndexedDB `terres-pliees-album`, 60 photos au plus, sur l'appareil seulement. L'enregistrement d'un fichier passe par la capacité `downloads` de l'artifact ; sans elle, le bouton n'apparaît pas.
- Événements de quête ajoutés : `fish`, `photo` (lieu ou nuit), `especes`, `scene`, `seal`, `altar`.
- La surface de `over` n'a pas bougé : c'est ce qui garde les anciens mondes intacts (pour le dessous, voir « Sous la Feuille »). Les nouvelles recettes vont à la fin de la liste.

## Mise à jour « Sous la Feuille »

- **Étages** : racines (y > 40), grandes salles (y 14 à 40), forges de cire (y < 17, lacs de `melt` à y = 6). La région des salles vient d'une cellule de 112 blocs (`gen.uCell`), tirée selon le biome du dessus. `gen.underAt(x, y, z)` prend des coordonnées **feuille**.
- **Anciennes parties** : `gen.old` contient les tronçons où le joueur a creusé ou bâti (et leurs voisins) ; ils gardent l'ancien sous-sol. La liste est faite une fois, puis rangée dans `save.vieux`. Les deux lieux nouveaux évitent ces tronçons.
- **Lumière colorée** : `TP.LC` donne la couleur de chaque bloc lumineux. Le maillage écrit `aLum` par sommet (128 = 1) et une grille de 5 × 5 nœuds par étage de quatre blocs, lue par `world.tint(x, y, z, v)` pour les créatures. Sans source colorée proche, la teinte chaude d'avant s'applique.
- **Minerais en relief** : `PEP` dans `maille.js`. La roche autour des pépites est celle du bloc voisin.
- **Tri des faces** : chaque maillage range l'enterré d'abord, l'éclairé par le ciel ensuite. `engine.render` dessine l'un, l'autre ou les deux (`caveView`, `caveR`).
- **Ambiance** : `dessous.ciel` règle brume, lumière propre et poussières ; `uSous` vaut 1 sous terre. Sons par région : `SOUS` et `MOODS.sous_*` dans `audio.js`.
- **Charges** : position en coordonnées feuille, refusées dans `cityZone`. `explose` épargne ce qui a `hard < 0` ou `use`.
- **Liquides** : `world.liquidAt` rend 1 eau, 2 encre, 3 cire. Cire et eau qui se touchent donnent de la pierre ou de la croûte.
- `save.under` : `reg` (région → jour), `ore` (minerai → nombre), `blast`. Étapes de quête ajoutées : `region` {n ou region}, `pot`, `ping`, `blast`.
- Blocs 207 à 244. Libres : 245 à 255.
- Style : couleurs franches, matières peintes à gros grain, ombres qui changent de teinte, lumières fortes. Les règles du papier ci-dessous restent valables ; seule la règle « pas de grain » s'assouplit pour les matières naturelles.

## Refonte papier (direction artistique)

Quatre règles, pour toute nouvelle matière ou forme : une matière est un aplat de papier fibreux ; une coupe montre l'âme claire de la feuille ; un pli casse la lumière d'un trait net ; deux feuilles superposées se font de l'ombre. Pas de grain réaliste (bois veiné, terre, feuillage peint).

- **Formes** : le sol, les roches et les feuillages sont des feuilles froissées (sommets déplacés, `KS` = arrondi, `KJ` = froissement). Un sommet qui touche un bloc construit reste sur la grille. Collisions et sélection restent cubiques (`TP.colBoxes`, `TP.selBoxes`). Au bord d'un tronçon, le déplacement ne dépend que des coordonnées locales, pour que les coutures du Pli restent fermées.
- **Toits** : escalier de tuiles = pan incliné (`pente`), cube de tuiles à l'angle = arêtier (`hip`), dalle de tuiles posée dessus = corne relevée (`corne`).
- **Plantes** : volumes pliés dans `PLANTE` ; toutes utilisent la matière `washi`, teintée par sommet.
- **Format des sommets** : `aPos.xyz` en 1/128 de bloc, `aPos.w` = couche + 256 × hasard ; `aDat.z` = face | arêtes coupées << 3 | diagonale << 7 ; `aDat.w` = vent + 4 × style (0 carton, 1 sol, 2 feuillage, 3 plante) ; `aCol.a` = 254 pour un losange plié.
- **Mer** : bandes découpées (`bandes`) et courbes de profondeur (`merCol`), sans reflet ni réfraction.
- **Ciel** : feuilles autour de l'astre, rangées de montagnes pliées (`rangee`), étoiles et nuages pendus à des fils.
- **Animations** : `engine.deplie(x, z)` relève les tronçons autour d'un point (livre animé) ; `emballe` et `froisse` jouent la pose et la casse. `engine.calme` les coupe si l'appareil demande moins de mouvement.
- Écran titre : flou de maquette (`post.dof`).
- Aucun identifiant de bloc ni format de sauvegarde n'a changé.

## Contrat `js/story.js`
```js
export const STORY = {
  npcs: { id: { name, role, model:'villager_a|villager_b|elder|guard', color:'#rrggbb', site:'origa', 
                idle:[ '…', … ],                      // phrases d'ambiance
                byAct:{ 2:['…'], 4:['…'] },           // phrases selon l'acte en cours (facultatif)
                trades:[ {give:{item:n}, get:{item:n}} ] } },  // marchands seulement
  quests: { id: { act:1..5 | 0 pour légende, legend:true?, title, summary, giver:'npcId'|null, after:['questId'] /* prérequis */, auto:true? /* démarre seule */,
                intro:[ {who:'npcId'|'narrateur', text} ], steps:[ step… ], outro:[ {who,text} ], rewards:{item:n} } },
  pages: [ {id, title, text} ],          // 12 feuillets trouvés dans les coffres des ruines
  tips: [ '…' ], deaths: { default:[…], crumpler:[…], fall:[…], drown:[…], hunger:[…], ink:[…], night:[…] },
  places: { siteKey: { name, line } },   // texte court affiché en arrivant
  biomes: { biomeKey: '…' }, prologue: [ '…' ], epilogue: [ '…' ]
};
```
Types d'étapes gérés par le moteur (`text` = consigne courte affichée au joueur, toujours obligatoire) :
`{type:'collect',item,n}` `{type:'craft',item,n}` `{type:'place',block,n}` `{type:'eat',n}` `{type:'talk',npc,lines:[{who,text}]}` `{type:'give',npc,item,n,lines:[…]}` `{type:'reach',site}` `{type:'kill',mob,n}` `{type:'fold',n}` `{type:'unfold',n}` `{type:'unfold_ancient'}` `{type:'night',n}` (survivre à n nuits) `{type:'sleep',n}` `{type:'dim',dim}` `{type:'altar',site}` `{type:'cranes',n}`.
`item` et `block` peuvent être un groupe (`#planks`, `#log`…). Chaque étape peut porter `site` pour afficher un repère sur la boussole.

## Contrat `js/audio.js`
```js
export class Sound {
  constructor();                 // ne crée PAS l'AudioContext
  unlock();                      // à appeler dans un geste utilisateur, sans effet si déjà fait
  setVolumes({master, sfx, amb, music});     // 0..1
  listener(x,y,z, yaw);          // position de la caméra, à chaque image
  sfx(name, {x,y,z, vol=1, pitch=1});  // position facultative ; atténuation + panoramique
  ambience({biome, night, cave, underwater, rain, height, dim, city, region}); // appelée ~4 fois/s, transitions douces
  mood(name);                    // fond très discret : 'title','day','night','city','boss','draft','reverse','none'
  suspend(); resume();
}
```
Noms de sons : `step_grass step_stone step_wood step_sand step_paper step_glass step_snow step_plant step_metal`, `dig_*` et `break_*` et `place_*` pour les mêmes matières, `jump land hurt eat pickup craft click open close door swing hit crit throw splash swim bubble torch furnace chest sleep levelup quest quest_done page discover fold_ready fold_start fold_end unfold crumple_idle crumple_hurt crumple_die spit scissor flap hare deer crane fox boar boss_roar boss_hit glide boat portal relay death night_fall dawn error`.

## Contrat des modèles
glTF 2.0 binaire, axe Y vers le haut, **la créature regarde vers +Z**, pieds à y=0, centrée en x/z, 1 unité = 1 bloc. Couleurs par sommet (`COLOR_0`), aucune texture, facettes nettes (style origami). Un seul maillage skinné par créature (armature, poids rigides), un seul matériau.
