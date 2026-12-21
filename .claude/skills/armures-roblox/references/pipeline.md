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
vérifie la syntaxe du module. ffmpeg sert aux vidéos (facultatif).

Si les armures sont écrites dans un autre dossier, adapter les `require` vers `scripts/` ou lancer Node avec
`NODE_PATH` pointé sur ce dossier.

## Commandes

```bash
node scripts/apercu_planche.js armure.js apercu.png [t=0.6] [zoom=1] [niveau]
node scripts/animer.js armure.js sortie [durée=6] [images=72] [zoom=1]
node scripts/controler.js armure.js [durée du cycle=6]
node scripts/exporter.js armures.json
lune run scripts/tester.luau Armures.rbxmx Armures.attendus.json
lune run scripts/binaire.luau Armures.rbxmx Armures.rbxm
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

Pour montrer plusieurs armures, une place `.rbxlx` peut être assemblée en XML : un sol, un point d'apparition, les
gabarits et le module dans ReplicatedStorage, et un Script qui crée des mannequins avec
`Players:CreateHumanoidModelFromDescription` (description aux couleurs claires, BodyTypeScale et ProportionScale à 0).
Chaque mannequin est posé sur un socle, puis reçoit son armure avec `poser`. On peut ajouter un menu d'essayage
(RemoteEvent dont le serveur valide le contenu) et un éclairage Future (Lighting.Technology = 4 dans le fichier).
La convertir ensuite en `.rbxl` binaire avec Lune (`roblox.deserializePlace` puis `serializePlace`).
