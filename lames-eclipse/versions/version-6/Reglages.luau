-- Pour publier le jeu : televerse les 13 PNG du dossier "planches", puis colle leurs numeros ici.
-- Tant qu'un numero vaut 0, l'image est fabriquee au lancement a partir des donnees de la place (EditableImage).
return {
	Images = { lameA = 0, lameB = 0, gerbes = 0, eclipse = 0, explosion = 0, flammes = 0, filaments = 0, traits = 0, points = 0, fumee = 0, sol = 0, anneaux = 0, eclairs = 0 },
	Recharge = 6, -- secondes, court pour tester
	Secousses = true,
	ImageImpact = true, -- flash noir contraste ; false pour les personnes sensibles
}
