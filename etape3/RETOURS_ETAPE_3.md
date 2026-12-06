# Étape 3 — exercice avec modèle : le Calligraphe

Livrable : `dist/etape3_calligraphe.rbxlx` (Studio, puis **Play**). Sources : `etape3/src/*.luau`.
Aperçus : `etape3/apercus/`. Ce sont des **rendus approximatifs hors Roblox**, sans bloom, ombres ni textures, faits
par mon moteur de rendu de test. Ils montrent la composition et l'alignement, pas le rendu final.

## 1. Ce que j'ai lu dans les 26 images de référence
- **Le trait, pas la forme** : chaque coup laisse un coup de pinceau noir, épais au centre, effilé aux bouts. Sur
  les bords, des **filaments secs** se détachent du trait (on les voit nettement dans les croissants rouges et blancs).
- **La braise dans l'encre** : sur les coups forts, un cœur orange ou or court à l'intérieur du noir. L'encre sert
  de fond sombre et la braise de lumière : c'est la règle « valeur avant teinte » du skill, appliquée naturellement.
- **L'encre tombe** : taches, gouttes, éclaboussures au sol sous les cibles, avec des giclures allongées.
- **La grandeur** : les croissants font 2 à 3 fois la taille du personnage, les tourbillons l'entourent entièrement,
  le saut de l'animation de rappel est haut, avec les jambes repliées.
- **Les marques sur la cible** : de longues coupes verticales noires avec une ligne de lumière au centre.
- **Le cercle** : sceau doré hexagonal et anneau d'encre au sol pour l'ultime et le rappel ; un pinceau géant
  flotte à côté du personnage.
- **Le splash** : une bête d'encre (oiseau ou dragon) avec des volutes orange, et une silhouette basse, sabre
  traîné derrière.

J'ai repris ces **principes**, pas les assets ni la silhouette exacte : personnage original (casque à cornes,
visière de braise, cadre de calligraphe dans le dos, nodachi courbe au tranchant de braise, pinceau compagnon),
coups originaux, idéogramme 永 (« éternité », qui contient les huit traits fondamentaux), ensō, sceaux rouges.

## 2. Contenu
| Touche | Coup | Ce qui le rend « grand » |
|---|---|---|
| Clic ×5 | Fauchée · Revers · Tourbillon céleste · Percée du dragon · Chute céleste | arcs de lame de 9 studs de rayon, 275° pour la Fauchée, deux tours en l'air pour le Tourbillon (spirale), fente de 9 studs, salto à 9 studs avec boucle verticale complète puis écrasement |
| E | Frappe Alpha | 8 sauts (11 éveillé) tout autour de la cible et des voisines, silhouette d'encre mi-invisible, traînée entre chaque saut, anneau cyan d'apparition, chute finale de 13 studs |
| F | Trait unique | garde de dégainage, 30 studs en 0,12 s, un seul trait « 一 » géant, le monde se fige en noir et blanc, rengainage = coupes et flammes |
| R | Éveil | 1) genou à terre, couleurs retirées, encre qui monte en spirales ; 2) le pinceau peint 永 de 15 studs dans le ciel, trait après trait ; 3) l'idéogramme s'embrase, un dragon d'encre en sort, fait deux tours, plonge dans la lame ; colonne de braise de 46 studs, ensō de braise, sceau 醒 ; puis 25 s éveillé (liserés en braise, flammes sur la lame, traits plus larges et dorés, dragon sur les finishers) |
| G | Ensō | bond à 16 studs, cercle peint par la lame dans le ciel, plongée, ensō de 20 studs au sol, 10 coupes, sceau 円 |

Il n'y a plus d'auras, comme tu l'as demandé : l'éveil remplace tout le reste.

## 3. Ce qui répond à tes critiques de l'étape 2
- **« Pas premium, des aplats »** : plus aucun effet n'est une forme géométrique pleine. Chaque effet est un
  **trait de pinceau** à plusieurs couches :
  - pression (appui, plein, délié) ;
  - lavis texturé autour (le papier boit l'encre) ;
  - poils secs sur les bords ;
  - **飛白, le « blanc volant »** : des filets de papier qui traversent l'encre là où le pinceau est sec ;
  - cœur de braise ;
  - queue qui s'amincit avec l'âge.
- **« Mouvements mal alignés »** : deux changements de méthode.
  - Les bras sont écrits **en directions** (bras, avant-bras, lame) et résolus par IK, au lieu d'angles d'Euler
    composés à la main. Le skill le recommande déjà (« préférer aim/bend aux Euler »).
  - **Le pinceau suit la lame** : au marqueur `TrailOn`, le clip est échantillonné à 60 Hz avec la même FK que le
    corps, et l'encre est posée exactement là où passe la lame. La détection de touche utilise les mêmes points.
    Un arc dessiné ne peut donc plus être décalé de l'animation.
- **« Manque de grandeur »** : clips de 0,95 à 2,7 s (l'étape 2 allait de 0,5 à 1,2 s), sauts de 6 à 16 studs,
  lame de 7,5 studs, traits de 2 à 5 studs de large, éveil cinématique d'environ 6,5 s.

## 4. Constats pour la mise à jour du skill
1. **Échantillonner le clip pour dessiner l'arc** (« le pinceau suit la lame ») règle l'alignement mieux que des
   croissants posés à la main ou que des Trails, qui n'échantillonnent qu'une fois par image. Cela contourne aussi
   la règle « pas de Trail au-delà de 120° » : on dessine des arcs de 275° et des spirales sans ruban qui traverse
   le corps. À ajouter au skill comme méthode.
2. **Bras par directions + IK** : les poses se lisent comme une boussole (az, el). Les arcs se prévoient
   (« direction de la lame dans le monde ≈ Root ry + Waist ry + az de la lame »). La prise à deux mains est un IK
   vers la poignée.
3. **`el` > 90°** pour passer la lame par-dessus la tête (armement d'un coup vertical) ; sinon l'interpolation
   passe par le côté.
4. **Root ry de -720** dans un clip : la dernière clé doit garder -720, sinon le personnage « déroule » deux tours.
   Les fondus entre poses prennent le plus court chemin, mais pas l'intérieur d'un clip.
5. **Coût** : un trait = Attachments + Beams (une paire par point et par couche). Le premier jet montait à
   12 600 instances. On est redescendu à environ 8 000 au pire (Ensō), avec moins de points, des taches simplifiées
   pour les gouttes et des anneaux à 28 points. Règle à retenir : **compter les couches × les points** avant de
   multiplier les anneaux.
6. **Simulateur** : il valait 0 propriété fausse **et** il a trouvé un défaut de valeur par défaut. Mon simulateur
   donnait `Shape = Ball` aux Parts neuves au lieu de `Block` ; c'est corrigé.
7. **Rendu de contrôle hors Studio** (`etape3/tools/frame.py`) : il redessine pièces, Beams et taches depuis la
   vraie caméra simulée. Il a montré tout de suite :
   - la Fauchée trop plate vue d'en haut, corrigée en diagonale ;
   - la caméra trop basse pour lire les croissants, passée de 18° à 29° ;
   - les anneaux d'impact trop réguliers (« aplats »), rendus moins nombreux, plus fins et irréguliers.

   C'est l'outil qui m'a le plus servi : à garder dans le skill pour toute session sans Studio.
8. **Détecteur de pièces détachées** (règle d'or du skill 3D) : il est porté en Python
   (`etape3/tools/detaches.py`). Les 83 pièces rigides du Calligraphe sont toutes reliées.

## 5. Ce qui n'a PAS pu être vérifié (honnête)
- Rien n'a tourné dans Studio : le bloom, la lumière, la lisibilité réelle et les images par seconde restent à
  juger.
- Les textures `.dds` intégrées (lavis, flammes) et les caractères chinois et japonais dans les TextLabels
  dépendent du rendu Roblox.
- Le sens exact des WedgePart (pointe du sabre, mèches du dragon) n'a pas pu être vérifié.

## 6. À vérifier au premier lancement
- [ ] Play sans erreur rouge dans Output.
- [ ] Le combo ×5 : chaque arc d'encre colle à la lame (c'est l'objectif principal de l'étape).
- [ ] La Frappe Alpha lisible : on doit comprendre qu'il se téléporte autour de la cible.
- [ ] L'éveil : 永 lisible dans le ciel (taille, caméra), le dragon reconnaissable, la colonne de braise pas trop
      longue.
- [ ] Les images par seconde pendant l'Ensō éveillé (le cas le plus lourd). Sinon, baisser `strands` et `spacing`
      dans `Ink.luau`.
- [ ] Les montagnes en lavis et le sol de papier : bonne ambiance, ou trop sombre ou trop clair ?
