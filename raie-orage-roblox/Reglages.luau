-- Pour publier le jeu : televerse les 7 PNG du dossier "planches", puis colle leurs numeros ici.
-- Tant qu'un numero vaut 0, l'image est fabriquee au lancement a partir des donnees de la place (EditableImage).
return {
	Images = { raie1 = 0, raie2 = 0, explosion = 0, colonne = 0, sol = 0, petits = 0, ecran = 0 },
	Recharge = 6, -- secondes, court pour tester
	Secousses = true,
	ImageImpact = true, -- mettre false pour les personnes sensibles aux flashs
}
