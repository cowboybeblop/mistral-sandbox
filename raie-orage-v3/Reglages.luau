-- Pour publier le jeu : televerse les 9 PNG du dossier "planches", puis colle leurs numeros ici.
-- Tant qu'un numero vaut 0, l'image est fabriquee au lancement a partir des donnees de la place (EditableImage).
return {
	Images = { bouffe1 = 0, bouffe2 = 0, langue = 0, eclats = 0, arcs = 0, eclairs = 0, sol = 0, petits = 0, raie = 0 },
	Recharge = 6, -- secondes, court pour tester
	Secousses = true,
	ImageImpact = true, -- flash noir contraste ; false pour les personnes sensibles
}
