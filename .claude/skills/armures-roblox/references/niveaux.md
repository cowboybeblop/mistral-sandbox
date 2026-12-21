# Niveaux (facultatifs)

Une armure n'a pas besoin de niveaux. Sans rien préciser, toutes ses pièces sont au niveau 1, et `poser` les pose
toutes. N'ajouter des niveaux que si on le demande, en choisissant l'une de ces trois façons, ou une autre.

## 1. Niveaux posés à la main (contrôle total)
Donner `niv: N` dans le style d'une pièce, ou régler `A.nivForce = N` le temps d'un groupe de pièces
(`A.nivForce = undefined` ensuite). Dans le jeu : `poser(perso, gabarit, { niveau = N })` ne pose que les pièces de
niveau <= N. Les niveaux vont de 1 à 9, et on peut en sauter.
Exemple de découpage lisible : 1 la base (sous-couche, plastron, membres), 2 les épaulières et le casque, 3 les liserés
et les rivets, 4 les emblèmes et la cape, 5 les lumières et les effets.

## 2. Cinquièmes automatiques (progression.js)
`"progression": "cinquiemes"` dans `armures.json` découpe l'armure en 5 niveaux d'environ un cinquième de pièces
chacun, du corps vers l'extérieur : le niveau 1 garde ce qui touche le corps, le niveau 5 ajoute ce qui est le plus loin
(bouts d'ailes, anneaux, fantômes). Un groupe animé apparaît en entier, au niveau de sa pièce la plus proche du corps :
une aile pousse ainsi segment par segment. C'est pratique pour donner d'un coup des niveaux à des armures déjà finies.

## 3. Recolorer selon le niveau
Le rôle d'une pièce (`role` dans le style, une lettre) est transmis à `options.teinte` :
```lua
ArmurePose.poser(perso, gabarit, { niveau = 2, teinte = function(piece, role, niveau)
	if niveau <= 2 and role == "p" then -- au niveau 2, les plaques sont en fer brut
		piece.Color = Color3.fromRGB(120, 118, 124)
		piece.Material = Enum.Material.Metal
	end
end })
```
Combinée aux niveaux posés à la main, cette fonction donne une progression du type cuir, fer, couleurs, or, lumières.
Sans `teinte`, les couleurs du gabarit sont gardées.

## Regarder
`node scripts/planche_progression.js armure.js progression.png [cinquiemes]` montre tous les niveaux côte à côte, du
plus bas (à gauche) au plus haut. Chaque niveau doit se lire comme une armure finie et différer du précédent à distance.
Si deux niveaux se ressemblent, ou si un niveau bas paraît « à moitié chargé » (une aile sans plumes, un cou sans tête),
déplacer des pièces : avec les cinquièmes, un élément animé apparaît en entier, mais un élément statique lointain peut
être coupé ; passer alors aux niveaux posés à la main pour cet élément.

## Tester
`exporter.js` écrit, pour chaque gabarit, le nombre de pièces attendu à chacun des niveaux présents.
`tester.luau` pose l'armure à chacun d'eux et compare.
