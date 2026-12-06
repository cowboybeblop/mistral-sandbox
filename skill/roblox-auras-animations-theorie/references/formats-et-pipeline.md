# Formats de fichiers et pipeline d'import

Ce que j'ai **vérifié dans les fichiers** téléchargés (pack LihFolk, EasyVFX) est marqué (lu). Le reste vient de la
documentation des sources (à vérifier en pratique).

## Table des matières
1. `KeyframeSequence` en `.rbxmx` (lu)
2. Fichier JSON compagnon (lu)
3. Priorités et boucles
4. Du fichier à une animation jouable
5. Jouer et brancher les marqueurs
6. Format d'animation par script (adnvli)
7. ParticleEmitter : propriétés qui comptent
8. Construire des effets par données (Build, presets)
9. Assets d'EasyVFX
10. Ce que ces dépôts ne contiennent pas

## 1. `KeyframeSequence` en `.rbxmx` (lu sur SwordLight1.rbxmx)
Un `.rbxmx` est du XML. Racine `<roblox version="4">` contenant un `Item class="KeyframeSequence"` dont les
propriétés sont `Name`, `Loop` (bool) et `Priority` (token : **2 = Action**).
- Chaque `Item class="Keyframe"` porte `Time` (secondes, ≈ frame/30) et contient :
  - un arbre de **`Pose`** imbriqués qui reproduit la hiérarchie du rig R15 :
    ```
    HumanoidRootPart
      LowerTorso
        UpperTorso
          Head, RightUpperArm > RightLowerArm > RightHand, LeftUpperArm > LowerArm > Hand
        RightUpperLeg > RightLowerLeg > RightFoot, LeftUpperLeg > LowerLeg > Foot
    ```
  - zéro ou plusieurs **`KeyframeMarker`** (`Name`, et `Value` en chaîne).
- Chaque `Pose` a un `CFrame` (`CoordinateFrame` : X, Y, Z et matrice R00-R22), `EasingStyle`, `EasingDirection`
  (tokens), `Weight`. Dans le pack : **Weight 0 sur HumanoidRootPart, 1 sur les autres**, easing Linear, et **toutes les
  poses présentes dans chaque keyframe conservée** (15 poses).
- Le `CFrame` d'une pose est `Motor6D.Transform` : rotation et translation **dans les axes du parent**. Formule de
  vérification de la pipeline LihFolk : `Part1 = Part0 * C0 * Transform * C1⁻¹`.
- SwordLight1 contient 25 keyframes, un par frame (la pipeline réduit les frames par Ramer-Douglas-Peucker à 0,2° et
  0,003 stud, puis garde toutes les poses des frames conservées). Les marqueurs y sont portés par des keyframes
  placées aux bons temps : `TrailOn` 0,2333 s, `Hit` 0,3333 s, `TrailOff` 0,4333 s, `ComboWindow` 0,5667 s.
- Les `referent` (identifiants RBX...) sont aléatoires : deux exports identiques ne diffèrent que par eux.

Créer une séquence **en Luau** (à vérifier en pratique) : `Instance.new("KeyframeSequence")`, `Instance.new("Keyframe")`
(`Time`), `Instance.new("Pose")` (`Name`, `CFrame`, `EasingStyle`, `EasingDirection`, `Weight`), imbrication
`pose.Parent = parentPose`, `keyframe:AddPose(rootPose)`, `keyframe:AddMarker(marker)`, puis
`seq.Parent = ServerStorage`. Publier ensuite depuis Studio (`Save to Roblox...`).

## 2. Fichier JSON compagnon (lu)
`{name, fps, frames, length_s, loop, priority, markers: [{name, frame, time, value?}], root_motion, ...}` plus des
données de contrôle (`qa`, `qa_arm_twist` : torsion et inversions par articulation), `grip`, et
`hitstop_frames_recommended` (2 pour SwordLight1). **FBX ne porte pas les KeyframeMarkers** : réinjecter les
marqueurs depuis ce JSON (extrait Luau dans `PIPELINE.md` §3).

## 3. Priorités et boucles
- Priorités de l'éditeur : Core, Idle, Movement, Action, Action2, Action3, Action4. Dans le code, les attaques jouent
  souvent à `Action4` (note LihFolk) ; le clip de référence est exporté à `Action` (2) et le code peut surcharger
  `track.Priority`.
- **30 images/s** dans l'éditeur. Une boucle **répète sa première frame à la dernière**.
- Pour remplacer une animation par défaut du script `Animate`, nommer la dernière keyframe `End` avant la
  publication. (PIPELINE.md)
- Un clip d'un coup garde sa dernière pose puis s'efface en ≈ 0,3 s : finir près du repos. (mesuré)

## 4. Du fichier à une animation jouable (voie recommandée par le pack LihFolk)
1. Dans Studio : clic droit sur **ServerStorage → Insert from File...** → choisir le `.rbxmx` : un `KeyframeSequence`
   apparaît.
2. Contrôle facultatif : **Avatar › Animation Editor** sur un **Rig Builder › R15 Block**, `⋯ › Load`, jouer.
3. **Publier** : clic droit sur la séquence → *Save to Roblox...* ou `⋯ › Publish to Roblox`. Groupe comme créateur
   pour un jeu de groupe. **Cette étape est faite par l'utilisateur** : aucun identifiant d'asset n'est créé ni
   inventé par la pipeline, et je ne dois jamais en inventer.
4. Copier l'identifiant dans un objet `Animation` (`rbxassetid://<id>`) et jouer avec `Humanoid.Animator:LoadAnimation`.
- Voie FBX (alternative) : Animation Editor → `⋯ › Import › From FBX Animation` ; régler priorité et boucle depuis
  le JSON, ajouter les marqueurs à la main. Réglages d'export Blender de la pipeline : échelle FBX Unit Scale 1,
  Forward -Z / Up Y (un perso qui regarde -Y dans Blender regarde +Z dans le FBX), Add Leaf Bones **off**, Bake on,
  Simplify 0, pas d'animation de racine.
- Open Cloud : l'API d'assets accepte `.rbxm/.rbxmx` pour les animations (20 Mo max, une ressource par appel) ; un
  outil communautaire indique qu'un cookie de session reste nécessaire. Tester un fichier avant de s'y fier ; si
  rejeté, re-sauvegarder depuis Studio en `.rbxm`. (à vérifier)
- **Permissions** : une animation publiée appartient à un compte ou un groupe, et ne se joue que dans les
  expériences autorisées (note LihFolk « Animation Asset Permissions and Groups »).

## 5. Jouer et brancher les marqueurs
```lua
local animator = humanoid:WaitForChild("Animator")
local track = animator:LoadAnimation(animation)
local conn = track:GetMarkerReachedSignal("Hit"):Connect(function(param) -- param = valeur du marqueur
	-- côté serveur : valider le coup ; côté client : étincelle, son, hit-stop
end)
track.Stopped:Once(function() conn:Disconnect() end)
track:Play(0.05)
```
Connecter **avant** `Play`. Vitesse de marche/course : `track:AdjustSpeed(WalkSpeed / vitesseNative)` (Walk 3,19
studs/s, Run 10,0 pour les clips LihFolk).

## 6. Format d'animation par script (adnvli, `animate.mjs`)
```
{ name, rig: "R15"|"R6", loop?, priority?, easing?, keyframes: [ { time, name?, easing?,
  joints: { <Joint>: pose }, markers? } ] }
```
- Première clé à 0 ; toute articulation clé quelque part doit l'être dans la première ; la dernière clé d'une boucle
  répète la première.
- Poses : `aim`, `bendToward`, `bend`, `rotation`, `position` (Root seulement), `aimAt`, `grip` (voir
  `animation-attaques.md` §6). Marqueurs : `{ time, joints: {}, markers: [{ name: "Hit", value: "light" }] }`.
- Le nom d'une keyframe n'est **pas** un marqueur (il ne déclenche que l'ancien `KeyframeReached`).
- L'outil lui-même (`animate.mjs`, Node) n'est pas utilisable ici sans les dépendances du dépôt ; seul son **format**
  et ses **recettes** (Wave, Idle, Walk, Run, Jump, Lunge, Slash) servent de référence pour la théorie.

## 7. ParticleEmitter : propriétés qui comptent
`Texture`, `Rate`, `Lifetime` (plage), `Speed` (plage), `SpreadAngle`, `Drag`, `Acceleration`, `Rotation`,
`RotSpeed`, `Size`, `Transparency`, `Color` (NumberSequence/ColorSequence), `Brightness`, `LightEmission`,
`LightInfluence`, `ZOffset`, `Squash`, `Orientation` (FacingCamera, VelocityParallel, VelocityPerpendicular,
FacingCameraWorldUp), `EmissionDirection`, `LockedToPart`, `TimeScale`, `Shape`/`ShapeStyle`/`ShapeInOut`/
`ShapePartial`, `FlipbookLayout`, `FlipbookMode` (Loop, OneShot, PingPong, Random), `FlipbookFramerate`,
`FlipbookStartRandom`, `FlipbookBlendFrames`. Détails et valeurs : `vfx-principes.md`.
- Un **burst** a `Rate = 0` et s'émet par `Emit(n)` (comptes) avec un décalage.
- **Module d'émission pilotée par attributs** (roclicks/adnvli `Emit.luau`) : chaque émetteur porte des attributs
  `EmitCount`, `EmitDelay`, `EmitDuration` ; `VFX.play(modèle, cframe)` clone et joue ; un identifiant de pause
  permet de geler (`freeze`), ralentir (`setTimeScale`) ou arrêter. Principe à retenir : **le timing de chaque couche
  est une donnée sur la couche**, pas du code.
- Rappel : Beam = `Segments`, `CurveSize0/1`, `TextureSpeed`, `TextureLength`, `FaceCamera`, `Width0/1` ;
  Trail = `Lifetime`, `MinLength`, `FaceCamera`, `WidthScale`.

## 8. Construire des effets par données
Deux formes de « données » rencontrées :
- **Étapes JSON** (roclicks `Build.luau`) : `{ "op": "create", "className": "ParticleEmitter", "name": ..., "parent":
  "$a", "properties": {...}, "attributes": {...} }`, avec séquences en clés `{time, value}`, plages `[min, max]`,
  énumérations par nom, liens par `$id`, un rapport de ce qui a échoué, un seul pas d'annulation.
- **Presets en tables Luau** (EasyVFX `Presets.luau`) : couches typées (`shape`, `particles`, `light`) avec jetons
  de palette, `kind`, `placement`, `area`, `defaults`. Un `Builder` transforme preset + réglages en instances, et met
  à jour **en place** (sans scintillement).
Les deux séparent **la description** (modifiable, comparable, partageable) **de la fabrication**.

## 9. Assets d'EasyVFX (lu)
- `build/EasyVFX.rbxmx` : le plugin prêt à installer.
- `pack/generated/` : textures PNG générées (`shape_*`, `strip_*`, `seq_*` pour des séquences numérotées, `flip_*` pour
  des flipbooks, `sheet_*`, `art_*`, `beam_*`, `source_*`).
- `pack/meshes/`, `pack/textures/`, `pack/cc0/`, `pack/EasyVFX_Pack.fbx`, listes `roblox-assets*.txt/json` (identifiants
  d'assets Roblox). **Vérifier les licences par dossier** avant tout usage dans un jeu (le dépôt est sous MIT, mais
  des assets tiers peuvent avoir d'autres conditions).
- Preset de référence pour les auras : `power_aura` (voir `auras.md` §9).

## 10. Ce que ces dépôts ne contiennent pas
- **Aucune aura ni animation d'attaque de style anime prête à importer.** Les 9 animations du pack LihFolk sont des
  coups d'épée et de la locomotion ; elles servent à **étudier la construction** (marqueurs, structure, QA).
- Le dossier `Dataset/vfx` du pack LihFolk est **réservé à l'étude** (licence), pas à l'usage en jeu.
- Pas de textures de VFX libres d'usage prêtes pour les auras, hors celles d'EasyVFX à vérifier.
