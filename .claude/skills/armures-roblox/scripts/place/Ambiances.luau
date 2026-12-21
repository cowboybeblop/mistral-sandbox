--!nonstrict
-- Ambiances (ReplicatedStorage) : éclairages de la place de test des armures.
--   « Atelier »    : réglé pour ressembler aux aperçus hors Studio (soleil haut, à l'avant-gauche des mannequins,
--                    lumière neutre, reflets du ciel sur le métal, bloom léger sur le Neon).
--   « Crépuscule » : soleil bas et chaud.
--   « Nuit »       : presque noir, pour juger le Neon, les particules et les lumières.
-- Le serveur applique « Atelier » au lancement ; le menu (bouton Ambiance) change l'ambiance pour toi seul.
local Lighting = game:GetService("Lighting")

local M = {}
M.ORDRE = { "Atelier", "Crepuscule", "Nuit" }
M.NOMS = { Atelier = "Atelier", Crepuscule = "Crépuscule", Nuit = "Nuit" }

local function effet(classe: string, nom: string)
	local e = Lighting:FindFirstChild(nom)
	if not e then
		e = Instance.new(classe)
		e.Name = nom
		e.Parent = Lighting
	end
	return e
end

-- Les mannequins regardent vers +Z. Dans les aperçus, la lumière principale vient d'en haut, à l'avant et à la
-- gauche du personnage : ici la direction (6, 12, 9). On cherche l'heure et la latitude qui placent le soleil au
-- plus près de cette direction (le calcul exact du soleil dépend du moteur, d'où la recherche).
local soleilAtelier: { heure: number, latitude: number }? = nil
local function chercherSoleil(cible: Vector3)
	if soleilAtelier then
		return soleilAtelier
	end
	local heure0, lat0 = Lighting.ClockTime, Lighting.GeographicLatitude
	local meilleur, score = { heure = 14, latitude = 41.7 }, -2
	for lat = -80, 80, 5 do
		Lighting.GeographicLatitude = lat
		for h = 6, 18, 0.25 do
			Lighting.ClockTime = h
			local s = Lighting:GetSunDirection():Dot(cible)
			if s > score then
				score, meilleur = s, { heure = h, latitude = lat }
			end
		end
	end
	Lighting.ClockTime, Lighting.GeographicLatitude = heure0, lat0
	soleilAtelier = meilleur
	return meilleur
end

local REGLAGES = {
	Atelier = function()
		local s = chercherSoleil(Vector3.new(6, 12, 9).Unit)
		Lighting.GeographicLatitude = s.latitude
		Lighting.ClockTime = s.heure
		Lighting.Brightness = 3
		Lighting.Ambient = Color3.fromRGB(92, 94, 108)
		Lighting.OutdoorAmbient = Color3.fromRGB(140, 142, 156)
		Lighting.ColorShift_Top = Color3.fromRGB(0, 0, 0)
		Lighting.EnvironmentDiffuseScale = 1
		Lighting.EnvironmentSpecularScale = 1
		Lighting.ExposureCompensation = 0
		Lighting.ShadowSoftness = 0.25
		return { bloom = { 0.5, 24, 1.15 }, cc = { 0.06, 0.04, 0 } }
	end,
	Crepuscule = function()
		Lighting.GeographicLatitude = 41.7
		Lighting.ClockTime = 18.3
		Lighting.Brightness = 2
		Lighting.Ambient = Color3.fromRGB(70, 70, 92)
		Lighting.OutdoorAmbient = Color3.fromRGB(96, 96, 120)
		Lighting.EnvironmentDiffuseScale = 0.6
		Lighting.EnvironmentSpecularScale = 0.6
		Lighting.ExposureCompensation = 0
		Lighting.ShadowSoftness = 0.2
		return { bloom = { 0.7, 28, 0.95 }, cc = { 0.08, 0.06, 0 } }
	end,
	Nuit = function()
		Lighting.GeographicLatitude = 41.7
		Lighting.ClockTime = 0.5
		Lighting.Brightness = 1
		Lighting.Ambient = Color3.fromRGB(28, 28, 40)
		Lighting.OutdoorAmbient = Color3.fromRGB(40, 40, 58)
		Lighting.EnvironmentDiffuseScale = 0.4
		Lighting.EnvironmentSpecularScale = 0.8
		Lighting.ExposureCompensation = 0.3
		Lighting.ShadowSoftness = 0.2
		return { bloom = { 1, 30, 0.9 }, cc = { 0.1, 0.1, 0 } }
	end,
}

function M.appliquer(nom: string)
	local f = REGLAGES[nom] or REGLAGES.Atelier
	local r = f()
	local bloom = effet("BloomEffect", "BloomVitrine")
	bloom.Intensity, bloom.Size, bloom.Threshold = r.bloom[1], r.bloom[2], r.bloom[3]
	local cc = effet("ColorCorrectionEffect", "EtalonnageVitrine")
	cc.Contrast, cc.Saturation, cc.Brightness = r.cc[1], r.cc[2], r.cc[3]
	Lighting:SetAttribute("Ambiance", nom)
end

return M
