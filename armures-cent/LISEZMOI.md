# Cent armures Roblox, niveaux 1 à 5

100 armures originales pour avatars R15, en 10 collections de 10 (liste : `roblox/Catalogue.luau`). Chacune existe en un seul
exemplaire dont les pièces portent leur niveau d'apparition ; le module filtre et recolore :

1 cuir · 2 fer brut, épaulières, casque · 3 couleurs et motifs · 4 or, emblème, cape ou grandes pièces · 5 lumières, particules, mouvements

## Installer dans un jeu

Le jeu doit déjà avoir le module `ArmureVoie` (ReplicatedStorage) et le LocalScript `ArmureAnimations`. Glisser `ArmuresCent.rbxm`
dans Studio, puis ranger `ArmuresCent` dans **ServerStorage** et `CentArmures` dans **ReplicatedStorage**. Côté serveur :

```lua
local CA = require(game.ReplicatedStorage.CentArmures)
CA.apply(personnage, "Mers", "TritonRoyal", 3)                      -- niveau 1 à 5
CA.apply(personnage, "Mers", "TritonRoyal", 5, { casque = false })  -- rien sur la tête
CA.clear(personnage)
```

Un casque cache les cheveux et chapeaux de l'avatar, qui reviennent au retrait.

## Fabriquer

- `forge.js` : assemble une armure à partir d'une fiche (palette, torse, épaules, bras, jambes, jupe, coiffe, emblème, cape) et de
  pièces propres au thème (`plus(g)`). `collections/*.js` : les fiches.
- `planche.js <collection> <sortie.png> [face|dos|niveaux] [ids]` : aperçu. `controle.js` : relecture. `exporter.js` : données.
- `roblox/construire.luau` : écrit `ArmuresCent.rbxm` et la place de test. `roblox/tester*.luau` : exécutent les vrais scripts.
- `tout.sh <place d'origine .rbxl> <sortie>` enchaîne tout.

Il faut Node, Lune, et le skill `armures-roblox` (variable `SKILL_ARMURES` = son dossier `scripts`). La place d'origine et
`ArmureVoie` appartiennent au jeu et ne sont pas dans ce dépôt.
