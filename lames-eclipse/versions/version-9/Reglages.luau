-- Pour publier le jeu : televerse les 11 PNG du dossier "planches", puis colle leurs numeros ici.
-- Tant qu'un numero vaut 0, l'image est fabriquee au lancement a partir des donnees de la place (EditableImage).
return {
	Images = { points = 0, griffeA = 0, griffeB = 0, griffeC = 0, eclat = 0, traits = 0, fumee = 0, sol = 0, lameB = 0, gerbes = 0, anneaux = 0 },
	Recharge = 6, -- secondes, court pour tester
	Secousses = true,
	ImageImpact = true, -- flash noir contraste ; false pour les personnes sensibles
}
