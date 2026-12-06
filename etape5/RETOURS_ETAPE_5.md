# Étape 5 — armes de base : l'épée (Duelliste) et les dagues (Lame courte)

Livré : `dist/etape5_armes.rbxlx` (sources dans `etape5/src`, aperçus de profil dans `etape5/apercus`).
Même registre que l'étape 4 : coups de base sobres et répétables ; ce qui change, c'est l'arme et la **mobilité** (jeu d'assassin).

## 1. Ce que j'ai retenu des captures (et de la demande)

- **Katarina** (une quinzaine de captures) : deux dagues, très bas sur ses appuis, trajets courts et serrés ; tours sur soi, dagues
  en croix ; traversée de la cible à grande vitesse (flèches bleues vers la dague plantée = le pas vers la dague) ; la dague se plante au sol
  et marque un cercle. → on joue en **fermant la distance dans chaque coup**, en **disparaissant**, en **tournant**.
- **Maître Yi (skins liés)** : à une main, coupes nettes en grands arcs lisibles, demi-pas, fente, traversée de la cible. → coups longs
  et propres, une lame de 5 studs, un trait fin. Le style peinture et ses effets sont volontairement écartés (demandé).
- Les deux gardent la règle de l'étape 4 : **une seule couleur d'accent** (turquoise pour l'épée, cramoisi pour les dagues), des traits
  fins (0,5 à 1,0 stud), des effets plus courts que 0,2 s.

## 2. Contenu

| | Épée (Duelliste) | Dagues (Lame courte) |
|---|---|---|
| Clic ×4 | Taille · Revers · Estoc · Tourbillon (fin) | Entaille · Contre-entaille · Croix · Pirouette (fin, 2 touches) |
| Q | Passe (traverse, réapparaît derrière) → Volée : Croix · Remontée · Fendoir | Pas de l'ombre (vers la dague, sinon derrière) → Rafale : Estoc D · Estoc G · Bond |
| E | Éventail (3 coupes) | Lancer (la dague se plante et reste 6 s) |
| F | Fente volante (estoc lancé de loin, +8 studs) | Lotus (2 tours, 6 touches autour) |
| Espace | Pas de côté → Riposte | Roulade → Contre (2 estocs) |

Durées (après phrasé) : coups de base épée 0,33 / 0,33 / 0,51 / 1,00 s ; dagues 0,25 / 0,25 / 0,39 / 0,84 s. Écarts mesurés entre touches
(clics rapprochés) : épée 0,27 · 0,37 · 0,70 ; dagues 0,27 · 0,35 · 0,45 · 0,27 ; Volée épée 0,27 · 0,67 ; Rafale dagues 0,25 · 0,25 · 0,72.

### Suites après le finisseur (ajout demandé : « après combo ×4, E continue le combo »)
Comme à l'étape 4 : juste après le 4e coup, E et F ouvrent chacun une suite de 3 coups (Q et Espace avaient déjà la leur).
- E = coups appuyés. Épée : coup de garde (court, collé) · taille lourde (armée loin) · lame montante (part de très bas, soulève la cible).
  Dagues : planté (de haut en bas) · planté gauche · croix montante (soulève la cible).
- F = contournement. Le héros glisse autour de la cible pendant l'armement (`orbit` en degrés dans `Kits.luau`), puis coupe : glissade · contre-pas
  (revers haut) · estoc de flanc (épée) ; glissade · contre-glissade · double estoc (dagues).
- Mécanisme : `canRoute()` (4e coup + fenêtre), `routes = { e = 12, f = 15 }` par arme, `routeNext` consommé par le clic suivant.
- Bug trouvé au passage : après une esquive de 10 studs, la riposte ne voyait plus la cible (portée de visée 12) et partait dans le vide ;
  la visée des ripostes passe à 18 et le rapprochement à 8 studs.

### Dagues : Espace vers la dague, et l'Éclipse (R)
- Espace avec une dague plantée = pas de l'ombre vers elle (même code que Q) ; sans dague, roulade comme avant. L'épée n'a pas de dague : rien de changé.
- R Éclipse : un seul clip de 2 s (`UL`) + trois marqueurs : `Hit..Hit3` (touches tout autour pendant la toupie montante), `Throw` (deux dagues dans les yeux,
  la seconde plaque la cible au sol), `Land` (poussière), `Recall` (grosse touche finale sur la cible couchée + les dagues reviennent aux mains, suivies en direct).
  Les dagues de la main sont cachées entre le lancer et le rappel. La cible reste au sol ~2 s : le rappel arrive pendant qu'elle est couchée.
- Retour de l'utilisateur : « pas assez de temps en l'air, trop proche de la cible (on ne voit pas lancer les dagues), ralentir le R ». Corrigé : 3,05 s au lieu de 2,0, montée à 4 studs, suspension
  d'environ 0,4 s avant le lancer et descente lente (~1,5 s en l'air au total), et `keepDistance` : pendant la montée le héros recule (ou avance) pour se trouver à 6,5-9 studs de la cible ;
  vol des dagues plus lent (0,16-0,34 s selon la distance), rappel en 0,3 s. Règle : une compétence en l'air a besoin d'une SUSPENSION et d'une DISTANCE de lecture.
- Question de lecture : « après un combo ×4 » : R marche à tout moment (comme le R de Katarina) et juste après le finisseur ; à restreindre à cette fenêtre si tu préfères.

## 3. Méthodes qui ont servi (nouvelles par rapport à l'étape 4)

1. **La lame se dirige, elle ne s'oriente pas à la main.** Une pose donne `RF = {x, y, z, coude}` (où va la main) et
   `RB = {dx, dy, dz, roulis}` (où POINTE la lame, dans le repère de la racine). Le moteur vise le **poignet** (1,2 stud du coude : la main fait
   0,25 de plus dans le sens de la lame), puis tourne le poignet pour que la lame prenne la direction demandée. Un revers = roulis 180.
   Résultat : un arc se décrit par deux suites de nombres lisibles (azimut, élévation), comme une boussole.
2. **Helpers d'écriture** : `RH(azimut, rayon, hauteur, coude)` pour la main sur un cercle autour de la racine, `BD(azimut, élévation, roulis)`
   pour la lame. Une toupie = une boucle de poses tous les 45-55° (l'interpolation linéaire des directions suffit à cette finesse).
3. **Toupie** : la lame et la racine tournent ensemble ; la racine est cumulée (344 = -16 + 360) pour ne pas « dérouler » le tour. Les hanches
   gardent `ry = -racine` (pieds plantés).
4. **La traînée suit la POINTE, la touche utilise la LAME ENTIÈRE.** À chaque échantillon (60 Hz, 45 ou 30 Hz pour les tours) on garde le
   segment garde -> pointe ; une touche regarde tous les segments depuis la touche précédente. Plusieurs touches par clip (`Hit`, `Hit2`...) et
   plusieurs traits par clip (chaque `TrailOn` s'arrête au `TrailOff` suivant).
5. **Passe / pas de l'ombre** : un clip + trois marqueurs (`Blink`, `Hit`, `Appear`). Au `Blink` le héros devient transparent (`Rig:setAlpha`), une image
   rémanente et un ruban marquent le trajet ; la touche « de passage » frappe tout ce qui est près de la ligne départ -> arrivée ; à l'`Appear`
   la racine est posée derrière la cible, tournée vers elle, et le clip montre le corps encore tourné dans le sens de la course (Root -180 -> 0).
6. **Dague lancée** : projectile en deux pièces (arc + rotation), touche à l'arrivée, puis une dague plantée (pièces + onde pulsante) qui sert
   de destination au pas de l'ombre ; la dague de la main est cachée 0,42 s (`Rig:setWeapon`) pour ne pas en avoir deux.
7. **Touches « tout autour »** (lotus) : distance au héros, pas segments de lame (les lames tournent trop vite pour être suivies).
8. **Mobilité dans le coup** : `gapClose` allonge la poussée de racine jusqu'à 4 studs (8 pour la fente volante) ; chaque arme a son rayon
   de collision avec les mannequins (épée 4,0 : la lame de 5 studs ne traverse pas le corps ; dagues 3,0).
9. **Même contrôleur pour les deux armes** : `Lame.luau` ne contient aucune règle propre à une arme ; tout est dans `Kits.luau`
   (une ligne = un coup : portée, dégâts, réaction, arrêt sur image, sens de balayage, suite) et dans les clips.
10. **Phrasé** (retour de l'étape 4) : `pause` et `tempo` en fin de fichier de clips ; l'écriture « ta-ta … TAA … BOUM » est un commentaire par clip.

## 4. Vérifié hors Studio

- Simulateur d'API (Lua 5.4 + dictionnaire officiel de l'API) : jeu entier rejoué (5 coups de base, Q, E, F, esquive + riposte, Q sans cible, changement d'arme
  dans les deux sens) : **0 erreur, 0 propriété refusée**, ~1 100 instances au pic, retour à la base (pas de fuite d'effets).
- Détecteur de pièces détachées : 57 pièces (épée), 55 (dagues), **0 détachée** (il a trouvé le bout de fourreau à la première passe).
- Rendus de profil de chaque coup (`apercus/`) et planches de poses (vues 3/4, profil, dessus, avec la trajectoire de la pointe).
- Journal des touches : chaque coup touche à la bonne distance, y compris après la traversée.
- Un bug trouvé par ce journal : la touche de passage de la Passe ne trouvait personne (distance mesurée en hauteur) ; corrigé.

## 5. À vérifier dans Studio (rien n'a été vu dans le vrai rendu)

- Lisibilité des lames et de la traînée à pleine vitesse ; épaisseur des rubans (0,5-1,0 stud) ; lumière des Beams avec le bloom.
- Passe et pas de l'ombre : la disparition (transparence 1 d'une quarantaine de pièces) et l'image rémanente ; le retournement à l'apparition.
- Ralenti des finisseurs (`SLOW_T`, `SLOW_K` dans `Lame.luau`) ; arrêts sur image (`hs` dans `Kits.luau`) : sans le son, ils paraissent plus courts.
- Poses extrêmes à l'IK (roulis 180 du revers, Fendoir bras en l'air) : l'avant-bras peut tourner d'une façon peu naturelle.
- Q est une touche de déplacement en ZQSD : ici elle ne sert plus qu'à la compétence.

## 6. Limites connues

- Aucun son. Pas de Humanoid ni de vraies collisions (rig maison, pièces ancrées). L'image rémanente est le corps seul (sans accessoires).
- L'épée de la main gauche n'existe pas (main libre) ; les dagues n'ont pas de coup de pied.
- Réglages de l'étape 3 toujours reportés (Ensō en l'air, traits plus fins, Frappe Alpha).
