# Outillage, commandes, installation dans Studio

## Installer (une fois)

Dans le dossier `scripts/` du skill (ou dans un dossier de travail où l'on copie les scripts) :
```bash
npm install three@0.160.0 playwright
```
Chromium : si Playwright est déjà installé avec son navigateur (souvent le cas dans les environnements cloud), ne pas
le réinstaller. Sinon : `npx playwright install chromium`. `render.js` lance Chromium sans écran (SwiftShader).

Lune, pour les tests sans Studio : installer depuis les releases GitHub, ou compiler avec `cargo install lune --locked`
(environ 5 minutes ; utile quand les téléchargements GitHub sont bloqués). `luau-compile` (releases de luau-lang/luau)
vérifie la syntaxe du module et des scripts de la place. ffmpeg sert aux vidéos et Pillow (`pip install pillow`) à
`mesure_image.py` (tous deux facultatifs).

Si les armures sont écrites dans un autre dossier, adapter les `require` vers `scripts/` ou lancer Node avec
`NODE_PATH` pointé sur ce dossier.

## Commandes

```bash
node scripts/verifier.js armure.js                                         # relecture : pivots, formes, éblouissement, budget
node scripts/apercu_planche.js armure.js apercu.png [t=0.6] [zoom=1] [niveau]
python3 scripts/mesure_image.py apercu.png                                 # brûlé, noir, contraste (Pillow)
node scripts/animer.js armure.js sortie [durée=6] [images=72] [zoom=1]
node scripts/controler.js armure.js [durée du cycle=6]
node scripts/planche_progression.js armure.js progression.png [cinquiemes]  # tous les niveaux côte à côte
node scripts/exporter.js armures.json                                      # relit aussi chaque armure (verifier.js)
lune run scripts/tester.luau Armures.rbxmx Armures.attendus.json positions.json
node scripts/equivalence.js armures.json positions.json                    # le jeu calcule-t-il les mêmes positions ?
lune run scripts/binaire.luau Armures.rbxmx Armures.rbxm
cd scripts && lune run place_test.luau ../Armures.rbxm ../VitrineArmures.rbxl   # place de test prête à jouer
```
Zoom de caméra : 1 pour une armure collée au corps, 1,8 à 3 pour des ailes ou des queues, 3 à 4 pour un colosse.
Après chaque rendu, ouvrir l'image et la regarder vraiment.

`armures.json` :
```json
{ "sortie": "Armures.rbxmx", "dossier": "Armures",
  "armures": [ { "nom": "Armure_Paladin", "fichier": "./armure_paladin.js" },
               { "nom": "Armure_Ailes", "fichier": "./armure_ailes.js", "progression": "cinquiemes" } ] }
```

## Dans Studio

1. Clic droit sur ReplicatedStorage > « Insert from File… », puis choisir `Armures.rbxm`. On obtient le dossier des
   gabarits, le ModuleScript `ArmurePose` et le LocalScript `ArmureAnimations`.
2. Laisser le dossier et le module dans ReplicatedStorage. Déplacer `ArmureAnimations` dans
   StarterPlayer > StarterPlayerScripts.
3. Dans un Script serveur :
```lua
local RS = game:GetService("ReplicatedStorage")
local ArmurePose = require(RS.ArmurePose)
game.Players.PlayerAdded:Connect(function(joueur)
	joueur.CharacterAdded:Connect(function(perso)
		perso:WaitForChild("UpperTorso")
		ArmurePose.poser(perso, RS.Armures.Armure_Paladin)                 -- armure complète
		-- ArmurePose.poser(perso, RS.Armures.Armure_Ailes, { niveau = 3 }) -- seulement les pièces de niveau <= 3
	end)
end)
```
L'avatar doit être en **R15**. La tête n'est jamais masquée. Les parties du corps et accessoires des os couverts sont
masqués, et `ArmurePose.retirer(perso)` les rend.

## Place de test

`place_test.luau` fabrique une place `.rbxl` complète à partir du fichier exporté (sources dans `scripts/place/`) :
- un sol en Slate, un point d'apparition et l'éclairage Future ;
- trois ambiances : Atelier (proche des aperçus), Crépuscule et Nuit (pour juger le Neon) ;
- une vitrine : un mannequin par armure, espacé selon la taille de l'armure, sur une estrade ronde pour les géantes,
  plus une allée par armure à plusieurs niveaux ;
- un menu d'essayage (touche M) avec un bouton par niveau. Le serveur valide le nom et le niveau envoyés.

On ouvre la place dans Studio, ou on la publie, puis on lance Play : il n'y a rien à ranger. Les mannequins viennent
de `Players:CreateHumanoidModelFromDescription` : description aux couleurs claires (une description vide donne un
mannequin noir), BodyTypeScale et ProportionScale à 0, et des mannequins en blocs gris en secours. Le dossier des
gabarits est repéré par son attribut `GabaritsArmures`.

Ce qui est vérifié hors Studio : le module (tester.luau) et la compilation des scripts de la place (`luau-compile`).
La vitrine et le menu ne s'exécutent que dans Studio : demander une capture à l'utilisateur.
