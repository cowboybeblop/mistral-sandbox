-- tester.luau (Lune) : exécute le VRAI module ArmurePose sur un mannequin, pour chaque gabarit et chaque niveau, et compare
-- aux nombres calculés par exporter.js. Aucun Studio nécessaire.
--   lune run tester.luau <Armures.rbxmx ou .rbxm> <Armures.attendus.json> [positions.json]
-- Avec un troisième argument, écrit aussi la position de chaque pièce, posée par le module sur un mannequin aux
-- proportions exactes et animée à l'instant T, pour la comparer à l'aperçu : node equivalence.js armures.json positions.json
local fs = require("@lune/fs")
local roblox = require("@lune/roblox")
local serde = require("@lune/serde")
local luau = require("@lune/luau")
local process = require("@lune/process")

local fichier, fichierAtt = process.args[1], process.args[2]
local racines = roblox.deserializeModel(fs.readFile(fichier))
local attendus = serde.decode("json", fs.readFile(fichierAtt))
local Instance, Vector3, CFrame = roblox.Instance, roblox.Vector3, roblox.CFrame

local jeu = Instance.new("DataModel")
local monde = jeu:GetService("Workspace")
local dossier, module
for _, r in racines do
	if r:IsA("ModuleScript") and r.Name == "ArmurePose" then module = r elseif r:IsA("Folder") then dossier = r end
end
assert(module and dossier, "le fichier doit contenir le dossier des gabarits et le ModuleScript ArmurePose")

-- services simulés : étiquettes et une image d'animation
local tags = {}
local T = 1.234
local faux = {
	CollectionService = { AddTag = function(_, inst, tag) tags[tag] = tags[tag] or {}; table.insert(tags[tag], inst) end, GetTagged = function(_, tag) return tags[tag] or {} end },
	RunService = { RenderStepped = { Connect = function(_, f) _G.__image = f; return {} end } },
}
local env = setmetatable({
	game = { GetService = function(_, nom) return faux[nom] or jeu:GetService(nom) end },
	workspace = { CurrentCamera = nil }, os = { clock = function() return T end },
	Instance = Instance, Vector3 = Vector3, CFrame = CFrame, Color3 = roblox.Color3, Vector2 = roblox.Vector2,
	ColorSequence = roblox.ColorSequence, NumberSequence = roblox.NumberSequence, NumberSequenceKeypoint = roblox.NumberSequenceKeypoint,
	NumberRange = roblox.NumberRange, Enum = roblox.Enum,
}, { __index = _G })
local AP = luau.load(luau.compile(module.Source), { debugName = "ArmurePose", environment = env })()
AP.demarrerAnimations()

-- mannequin : les os du gabarit, bras 15 % plus longs et torse 10 % plus large (éprouve la mise à l'échelle)
local function mannequin(g)
	local m = Instance.new("Model")
	for _, os in g:GetChildren() do
		if os:IsA("BasePart") then
			local p = Instance.new("Part")
			p.Name = os.Name
			local k = if string.find(os.Name, "Arm") then Vector3.new(1, 1.15, 1) elseif string.find(os.Name, "Torso") then Vector3.new(1.1, 1, 1) else Vector3.new(1, 1, 1)
			p.Size = os.Size * k
			p.CFrame = os.CFrame
			p.Parent = m
		end
	end
	m.Parent = monde
	return m
end

local erreurs, essais = 0, 0
local function echec(...) erreurs += 1; print("ÉCHEC", ...) end
local function surOs(m, p) return p and p.Parent == m end
local function remonte(m, r, n)
	if not (r and r.Name == "ArmureGroupe" and n < 12) then return false end
	local w = r:FindFirstChild("ArmureWeld")
	return w ~= nil and (surOs(m, w.Part0) or remonte(m, w.Part0, n + 1))
end

for _, g in dossier:GetChildren() do
	local att = attendus[g.Name]
	if not (g:IsA("Model") and att) then continue end
	local m = mannequin(g)
	local niveaux = {}
	for k in att.niveaux do table.insert(niveaux, tonumber(k)) end
	table.sort(niveaux)
	for i, L in niveaux do
		essais += 1
		tags = {}
		local n = AP.poser(m, g, { niveau = L })
		local d = m:FindFirstChild("ArmurePose")
		local pieces = {}
		for _, p in (d and d:GetChildren() or {}) do if p:IsA("BasePart") then table.insert(pieces, p) end end
		if n ~= att.niveaux[tostring(L)] or #pieces ~= n then
			echec(g.Name, "niveau", L, "posées", n, "attendues", att.niveaux[tostring(L)])
		end
		for _, p in pieces do
			local w = p:FindFirstChild("ArmureWeld")
			if not (w and w.Part1 == p and (surOs(m, w.Part0) or remonte(m, w.Part0, 0)) and not p.Anchored and not p.CanCollide) then
				echec(g.Name, "pièce mal soudée", p.Name)
				break
			end
		end
		-- au niveau le plus haut : effets, groupes animés, une image d'animation sans erreur
		if i == #niveaux then
			local nbP, nbL, nbT = 0, 0, 0
			for _, p in pieces do
				for _, e in p:GetChildren() do
					if e:IsA("ParticleEmitter") then nbP += 1 elseif e:IsA("PointLight") then nbL += 1 elseif e:IsA("Trail") then nbT += 1 end
				end
			end
			local nbA = #(tags.ArmureAnim or {})
			if nbP ~= att.particules or nbL ~= att.lumieres or nbT ~= att.trainees or nbA ~= att.animees then
				echec(g.Name, "effets", "particules", nbP, "/", att.particules, "lumières", nbL, "/", att.lumieres, "traînées", nbT, "/", att.trainees, "animées", nbA, "/", att.animees)
			end
			local ok, err = pcall(_G.__image)
			if not ok then echec(g.Name, "animation :", err) end
		end
	end
	AP.retirer(m)
	essais += 1
	for _, p in m:GetChildren() do
		if p:IsA("BasePart") and p.Transparency ~= 0 then echec(g.Name, "retrait : os encore caché", p.Name) break end
	end
	m:Destroy()
end
-- positions monde à l'instant T (repère : centre de UpperTorso), pour equivalence.js
if process.args[3] then
	local sortie = { t = T }
	for _, g in dossier:GetChildren() do
		if not (g:IsA("Model") and attendus[g.Name]) then continue end
		local m = Instance.new("Model")
		for _, os in g:GetChildren() do
			if os:IsA("BasePart") then
				local p = Instance.new("Part")
				p.Name, p.Size, p.CFrame = os.Name, os.Size, os.CFrame
				p.Parent = m
			end
		end
		m.Parent = monde
		tags = {}
		AP.poser(m, g)
		_G.__image()
		local function cadre(p)
			-- remonte la chaîne des soudures jusqu'à un os : monde = os * C0 * C1⁻¹ * ...
			local cf, cur = CFrame.identity, p
			for _ = 1, 16 do
				local w = cur:FindFirstChild("ArmureWeld")
				if not w then return nil end
				cf = w.C0 * w.C1:Inverse() * cf
				cur = w.Part0
				if cur.Parent == m then return cur.CFrame * cf end
			end
		end
		local ref = m.UpperTorso.CFrame.Position
		local liste = {}
		for _, p in m.ArmurePose:GetChildren() do
			if p:IsA("BasePart") and p:GetAttribute("AnimFlotte") == nil then
				local c = cadre(p)
				if c then
					local q = c.Position - ref
					table.insert(liste, { p.Name, q.X, q.Y, q.Z })
				end
			end
		end
		sortie[g.Name] = liste
		m:Destroy()
	end
	fs.writeFile(process.args[3], serde.encode("json", sortie))
	print("positions écrites :", process.args[3])
end
print(string.format("%d vérifications, %d erreur(s)", essais, erreurs))
if erreurs > 0 then process.exit(1) end
