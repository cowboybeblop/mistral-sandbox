-- tester.luau — lune run tester.luau <dossier> [début] [fin] : ouvre ArmuresCent_Test.rbxl et exécute les VRAIS modules
-- (ArmureVoie + CentArmures) sur des mannequins, à chaque niveau. Collision, lumière et rendu ne sont pas testés ici.
local fs, roblox, serde, luau, process = require("@lune/fs"), require("@lune/roblox"), require("@lune/serde"), require("@lune/luau"), require("@lune/process")
local D, I0, I1 = process.args[1], tonumber(process.args[2] or "1"), tonumber(process.args[3] or "100")
local jeu = roblox.deserializePlace(fs.readFile(D .. "/ArmuresCent_Test.rbxl"))
local att = serde.decode("json", fs.readFile(D .. "/attendus.json"))
local Instance, Vector3, CFrame = roblox.Instance, roblox.Vector3, roblox.CFrame
local tags, image = {}, nil
local faux = {
	CollectionService = { AddTag = function(_, i, t) tags[t] = tags[t] or {}; table.insert(tags[t], i) end, GetTagged = function(_, t) return tags[t] or {} end },
	RunService = { RenderStepped = { Connect = function(_, f) image = f; return {} end } },
}
local proxy = setmetatable({}, { __index = function(_, k)
	if k == "GetService" then
		return function(_, n) return faux[n] or jeu:GetService(n) end
	end
	return jeu[k]
end })
local cache = {}
local env
local function requerir(m)
	if not cache[m.Name] then
		local e = setmetatable({ script = setmetatable({}, { __index = function(_, k)
			return if k == "WaitForChild" then function(_, n) return m:FindFirstChild(n) end else m[k]
		end }) }, { __index = _G })
		for k, v in env do
			e[k] = v
		end
		cache[m.Name] = luau.load(luau.compile(m.Source), { debugName = m.Name, environment = e })()
	end
	return cache[m.Name]
end
env = setmetatable({ game = proxy, workspace = {}, os = { clock = function() return att.T end }, Instance = Instance, Vector3 = Vector3, CFrame = CFrame,
	Color3 = roblox.Color3, Vector2 = roblox.Vector2, ColorSequence = roblox.ColorSequence, NumberSequence = roblox.NumberSequence,
	NumberSequenceKeypoint = roblox.NumberSequenceKeypoint, NumberRange = roblox.NumberRange, Enum = roblox.Enum, require = requerir,
	typeof = function(x) return typeof(x) end }, { __index = _G })
local RS = jeu:GetService("ReplicatedStorage")
-- WaitForChild n'existe pas dans Lune : ReplicatedStorage simulé pour les modules
faux.ReplicatedStorage = setmetatable({}, { __index = function(_, k)
	if k == "WaitForChild" or k == "FindFirstChild" then
		return function(_, n) return RS:FindFirstChild(n) end
	end
	return RS[k]
end })
local CA, AV = requerir(RS:FindFirstChild("CentArmures")), requerir(RS:FindFirstChild("ArmureVoie"))
AV.demarrerAnimations()

local err, essais = 0, 0
local function ok(cond, ...)
	essais += 1
	if not cond then
		err += 1
		if err < 25 then
			print("ÉCHEC", ...)
		end
	end
end
local function mannequin(g, k)
	local m = Instance.new("Model")
	for _, o in g:GetChildren() do
		if o:IsA("BasePart") then
			local p = Instance.new("Part")
			p.Name, p.CFrame, p.Transparency = o.Name, o.CFrame, 0
			p.Size = if k then o.Size * Vector3.new(1.1, 1.15, 1) else o.Size
			p.Parent = m
		end
	end
	-- une coiffure, pour vérifier qu'elle disparaît sous un casque et revient ensuite
	local a = Instance.new("Accessory")
	local h = Instance.new("Part")
	h.Name, h.Transparency = "Handle", 0
	local at = Instance.new("Attachment")
	at.Name = "HairAttachment"
	at.Parent, h.Parent, a.Parent = h, a, m
	m.Parent = jeu:GetService("Workspace")
	return m, h
end
local function monde(p, m)
	local cf, cur = CFrame.identity, p
	for _ = 1, 12 do
		local w = cur:FindFirstChild("ArmureWeld")
		if not (w and w.Part0) then
			return nil
		end
		cf, cur = w.C0 * cf, w.Part0
		if cur.Parent == m then
			return cur.CFrame * cf, cur
		end
	end
	return nil
end
local function pieces(m)
	local t = {}
	for _, p in m:FindFirstChild("ArmureVoie"):GetChildren() do
		if p:IsA("BasePart") then
			table.insert(t, p)
		end
	end
	return t
end
local function f255(x) return math.floor(x * 255 + 0.5) end

local rang, nbArmures, ecartMax = 0, 0, 0
for _, col in CA.COLLECTIONS do
	for _, a in col.armures do
		rang += 1
		if rang < I0 or rang > I1 then
			continue
		end
		nbArmures += 1
		local cle = "Armure_" .. col.id .. "_" .. a.id
		local A = att.armures[cle]
		local g = jeu:GetService("ServerStorage").ArmuresCent:FindFirstChild(cle)
		ok(A and g, cle, "gabarit absent")
		-- personnage aux proportions modifiées : nombre de pièces, soudures, couleurs, coiffure, à chaque niveau
		local m, cheveux = mannequin(g, true)
		for L = 1, 5 do
			tags = {}
			local n = CA.apply(m, col.id, a.id, L)
			local P = pieces(m)
			ok(n == A.niveaux[L] and #P == n, cle, L, "pièces", n, #P, A.niveaux[L])
			local bon, somme, clair = true, 0, 0
			for _, p in P do
				local cf = monde(p, m)
				bon = bon and cf ~= nil and not p.Anchored and not p.CanCollide and p.Massless
				somme += f255(p.Color.R) + f255(p.Color.G) + f255(p.Color.B)
			end
			ok(bon, cle, L, "soudure")
			ok(math.abs(somme - A.couleurs[L]) <= 3 * #P, cle, L, "couleurs", somme, A.couleurs[L])
			ok((cheveux.Transparency == 1) == (A.casque > 0 and L >= A.casque), cle, L, "coiffure")
			ok(m:GetAttribute("ArmureNiveau") == L, cle, L, "attribut")
		end
		-- effets du niveau 5
		local nP, nL = 0, 0
		for _, p in pieces(m) do
			for _, e in p:GetChildren() do
				if e:IsA("ParticleEmitter") then nP += 1 elseif e:IsA("PointLight") then nL += 1 end
			end
		end
		ok(nP == A.particules and nL == A.lumieres, cle, "effets", nP, A.particules, nL, A.lumieres)
		-- sans casque : il ne reste rien sur la tête, le reste est intact, la coiffure est visible
		local n = CA.apply(m, col.id, a.id, 5, { casque = false })
		local P, tete = pieces(m), 0
		for _, p in P do
			local _, os = monde(p, m)
			if not os or os.Name == "Head" then tete += 1 end
		end
		ok(n == A.niveaux[5] - A.tete[5] and #P == n and tete == 0 and cheveux.Transparency == 0, cle, "sans casque", n, #P, A.niveaux[5] - A.tete[5], tete)
		CA.clear(m)
		local net = m:FindFirstChild("ArmureVoie") == nil
		for _, p in m:GetChildren() do
			net = net and not (p:IsA("BasePart") and p.Transparency ~= 0)
		end
		ok(net and cheveux.Transparency == 0, cle, "retrait")
		m:Destroy()
		-- gabarit exact, animations jouées à l'instant T : mêmes positions que l'aperçu hors Studio
		m = mannequin(g, false)
		tags = {}
		CA.apply(m, col.id, a.id, 5)
		image()
		local O = m:FindFirstChild("UpperTorso").CFrame.Position
		local reels = {}
		for _, p in pieces(m) do
			local c = monde(p, m).Position
			local k = string.format("%d,%d,%d", math.floor((c.X - O.X) * 4), math.floor(c.Y * 4), math.floor((c.Z - O.Z) * 4))
			reels[k] = reels[k] or {}
			table.insert(reels[k], Vector3.new(c.X - O.X, c.Y, c.Z - O.Z))
		end
		local perdues = 0
		for _, c in A.centres do
			if typeof(c) == "table" then
				local v, best = Vector3.new(c[1], c[2], c[3]), 9
				for dx = -1, 1 do for dy = -1, 1 do for dz = -1, 1 do
					for _, r in reels[string.format("%d,%d,%d", math.floor(c[1] * 4) + dx, math.floor(c[2] * 4) + dy, math.floor(c[3] * 4) + dz)] or {} do
						best = math.min(best, (r - v).Magnitude)
					end
				end end end
				if best > 0.02 then perdues += 1 else ecartMax = math.max(ecartMax, best) end
			end
		end
		ok(perdues == 0, cle, "équivalence avec l'aperçu :", perdues, "pièces ailleurs")
		m:Destroy()
	end
end
-- demandes invalides
if I0 == 1 then
	local m = Instance.new("Model")
	ok(CA.apply(m, "Mers", "Inconnue", 3) == 0 and CA.apply(m, "Rien", "TritonRoyal", 3) == 0 and CA.trouver(nil, 5) == nil, "demande invalide")
end
print(string.format("%d armures, %d vérifications, %d erreur(s), écart maximal %.4f stud", nbArmures, essais, err, ecartMax))
if err > 0 then process.exit(1) end
