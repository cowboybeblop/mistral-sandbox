--!nonstrict
-- CentArmures (ReplicatedStorage) : les 100 armures en 10 collections, niveaux 1 à 5. S'appuie sur le module ArmureVoie,
-- qui n'est pas modifié (pose, recoloration, animations).
--   local CA = require(game.ReplicatedStorage.CentArmures)            -- côté SERVEUR
--   CA.apply(personnage, "Mers", "TritonRoyal", 3)                    -- collection, armure, niveau 1 à 5 (5 par défaut)
--   CA.apply(personnage, "Mers", "TritonRoyal", 5, { casque = false }) -- sans rien sur la tête
--   CA.clear(personnage)
-- 1 cuir · 2 fer brut · 3 couleurs et motifs · 4 or, emblème, grandes pièces · 5 lumières, particules, mouvements
-- Les gabarits sont dans ServerStorage.ArmuresCent (les joueurs ne téléchargent que les armures portées).
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local ServerStorage = game:GetService("ServerStorage")
local AV = require(ReplicatedStorage:WaitForChild("ArmureVoie"))

local CA = {}
CA.NIVEAU_MAX = 5
CA.COLLECTIONS = require(script:WaitForChild("Catalogue"))

local parId = {}
for _, c in CA.COLLECTIONS do
	parId[c.id] = { collection = c, armures = {} }
	for _, a in c.armures do
		parId[c.id].armures[a.id] = a
	end
end

-- fiche d'une armure ({ id, nom, idee }) et sa collection, ou nil si elle n'existe pas
function CA.trouver(collection: any, id: any)
	local c = typeof(collection) == "string" and parId[collection]
	local a = c and typeof(id) == "string" and c.armures[id]
	if a then
		return a, c.collection
	end
	return nil, nil
end

local function gabarit(collection: string, id: string): Model?
	for _, lieu in { ServerStorage, ReplicatedStorage } do
		local dossier = lieu:FindFirstChild("ArmuresCent")
		local m = dossier and dossier:FindFirstChild("Armure_" .. collection .. "_" .. id)
		if m then
			return m
		end
	end
	return nil
end

-- cache cheveux et chapeaux sous un casque ; ArmureVoie.clear rend la transparence d'origine (attribut ArmureBaseTr)
local function cacherCoiffure(model: Model)
	for _, acc in model:GetChildren() do
		local h = acc:IsA("Accessory") and acc:FindFirstChild("Handle")
		if h and (h:FindFirstChild("HairAttachment") or h:FindFirstChild("HatAttachment")) then
			for _, d in acc:GetDescendants() do
				if d:IsA("BasePart") then
					if d:GetAttribute("ArmureBaseTr") == nil then
						d:SetAttribute("ArmureBaseTr", d.Transparency)
					end
					d.Transparency = 1
				end
			end
		end
	end
end

-- os du personnage auquel une pièce est soudée, en remontant ses groupes animés
local function osDe(piece: Instance, model: Model): Instance?
	local p = piece
	for _ = 1, 12 do
		local w = p:FindFirstChild("ArmureWeld")
		local p0 = w and (w :: Weld).Part0
		if not p0 or p0.Parent == model then
			return p0
		end
		p = p0
	end
	return nil
end

-- Pose l'armure ; renvoie le nombre de pièces posées (0 si l'armure est introuvable).
function CA.apply(model: Model, collection: string, id: string, niveau: number?, options: any?): number
	local g = CA.trouver(collection, id) and gabarit(collection, id)
	if not g then
		return 0
	end
	local L = math.clamp(math.floor(niveau or 5), 1, CA.NIVEAU_MAX)
	local n = AV.applyTemplate(model, g, L)
	local pose = model:FindFirstChild("ArmureVoie")
	if options and options.casque == false then
		local retirer = {}
		for _, d in if pose then pose:GetDescendants() else {} do
			if d:IsA("BasePart") then
				local os = osDe(d, model)
				if os and os.Name == "Head" then
					table.insert(retirer, d)
				end
			end
		end
		for _, d in retirer do
			if d.Name ~= "ArmureGroupe" then
				n -= 1
			end
			d:Destroy()
		end
	else
		local des = g:GetAttribute("CasqueNiveau") or 0
		if des > 0 and L >= des then
			cacherCoiffure(model)
		end
	end
	return n
end

function CA.clear(model: Model)
	AV.clear(model)
end

return CA
