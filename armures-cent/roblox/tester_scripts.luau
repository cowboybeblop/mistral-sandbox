-- tester_scripts.luau — lune run tester_scripts.luau <dossier> : fait tourner les vrais scripts VitrineCent et MenuCent dans un
-- faux moteur (signaux, joueurs et services simulés ; propriétés et énumérations vérifiées par Lune), puis clique partout.
local fs, roblox, luau, process, task = require("@lune/fs"), require("@lune/roblox"), require("@lune/luau"), require("@lune/process"), require("@lune/task")
local jeu = roblox.deserializePlace(fs.readFile(process.args[1] .. "/ArmuresCent_Test.rbxl"))
local SIGNAUX = { Activated = 1, InputBegan = 1, OnServerEvent = 1, CharacterAdded = 1, PlayerAdded = 1, PlayerRemoving = 1 }
local signaux, W = {}, {}
local function id(i) return i:GetFullName() .. "#" .. tostring(i:GetAttribute("__id")) end
local compteur = 0
local emballer
local function deb(x) return if type(x) == "table" and rawget(x, "__i") then rawget(x, "__i") else x end
local function lst(t) local o = {} for k, v in t do o[k] = emballer(v) end return o end
emballer = function(x)
	if typeof(x) == "Instance" then return setmetatable({ __i = x }, W) end
	if type(x) == "table" and not getmetatable(x) and typeof(x[1]) == "Instance" then return lst(x) end
	return x
end
local function signal(cle)
	signaux[cle] = signaux[cle] or { f = {} }
	local s = signaux[cle]
	s.Connect = function(_, f) table.insert(s.f, f) return {} end
	s.tirer = function(...) for _, f in s.f do task.spawn(f, ...) end end
	return s
end
W.__eq = function(a, b) return rawget(a, "__i") == rawget(b, "__i") end
local remotes = {}
W.__index = function(t, k)
	local i = rawget(t, "__i")
	if k == "WaitForChild" then return function(_, n) return emballer(i:FindFirstChild(n)) end end
	if SIGNAUX[k] then return signal((i:GetAttribute("__id") or i.Name) .. k) end
	if k == "FireServer" then return function(_, d) signal((i:GetAttribute("__id") or i.Name) .. "OnServerEvent").tirer(remotes.joueur, d) end end
	if k == "PivotTo" or k == "GetPivot" or k == "GetBoundingBox" then
		return function(_, cf)
			local r = i:FindFirstChild("UpperTorso")
			if k == "GetPivot" then return r.CFrame elseif k == "GetBoundingBox" then return r.CFrame, roblox.Vector3.new(4, 6, 2) end
			local d = cf * r.CFrame:Inverse()
			for _, p in i:GetDescendants() do if p:IsA("BasePart") then p.CFrame = d * p.CFrame end end
		end
	end
	local v = i[k]
	if type(v) == "function" then return function(_, ...)
		local a = table.pack(...) for n = 1, a.n do a[n] = deb(a[n]) end
		return emballer(v(i, table.unpack(a, 1, a.n)))
	end end
	return emballer(v)
end
W.__newindex = function(t, k, v) rawget(t, "__i")[k] = deb(v) end
W.__iter = nil
local InstanceF = { new = function(c, p)
	local i = roblox.Instance.new(c)
	compteur += 1
	if c == "TextButton" or c == "RemoteEvent" then i:SetAttribute("__id", compteur) end
	if p then i.Parent = deb(p) end
	return emballer(i)
end }
local WS = jeu:GetService("Workspace")
local function perso()
	local g, m = jeu:GetService("ServerStorage").ArmuresCent:FindFirstChildWhichIsA("Model"), roblox.Instance.new("Model")
	for _, o in g:GetChildren() do if o:IsA("BasePart") then local p = roblox.Instance.new("Part") p.Name, p.Size, p.CFrame = o.Name, o.Size, o.CFrame p.Parent = m end end
	m.Parent = WS
	return m
end
local pg = roblox.Instance.new("Folder")
local vieux = roblox.Instance.new("ScreenGui") vieux.Name = "MenuArmures" vieux.Parent = pg
local vf = roblox.Instance.new("Frame") vf.Parent = vieux
local ancien = roblox.Instance.new("RemoteEvent") ancien.Name = "EssayerArmure" ancien.Parent = jeu:GetService("ReplicatedStorage")
local joueur = { Character = emballer(perso()), PlayerGui = emballer(pg), CharacterAdded = signal("CA"), WaitForChild = function() return emballer(pg) end }
remotes.joueur = joueur
local Pl = { LocalPlayer = joueur, PlayerAdded = signal("PA"), PlayerRemoving = signal("PR"), GetPlayers = function() return { joueur } end,
	CreateHumanoidModelFromDescription = function(_, d, r) assert(deb(d).ClassName == "HumanoidDescription" and r) error("hors ligne") end }
local serv = { Players = Pl, UserInputService = { InputBegan = signal("UIS") }, CollectionService = { AddTag = function() end, GetTagged = function() return {} end }, RunService = {} }
local game = setmetatable({}, { __index = function(_, k)
	if k == "GetService" then return function(_, n) return serv[n] or emballer(jeu:GetService(n)) end end
end })
local cache, horloge = {}, 0
local function charger(s)
	local e = setmetatable({ script = emballer(s), game = game, workspace = emballer(WS), Instance = InstanceF, Vector3 = roblox.Vector3, Vector2 = roblox.Vector2, CFrame = roblox.CFrame,
		Color3 = roblox.Color3, UDim = roblox.UDim, UDim2 = roblox.UDim2, Enum = roblox.Enum, ColorSequence = roblox.ColorSequence, NumberSequence = roblox.NumberSequence,
		NumberSequenceKeypoint = roblox.NumberSequenceKeypoint, NumberRange = roblox.NumberRange, task = task, warn = function() end,
		os = { clock = function() horloge += 1 return horloge end }, require = nil }, { __index = _G })
	e.require = function(m) local i = deb(m) cache[i.Name] = cache[i.Name] or charger(i) return cache[i.Name] end
	return luau.load(luau.compile(s.Source), { debugName = s.Name, environment = e })()
end
charger(jeu:GetService("ServerScriptService"):FindFirstChild("VitrineCent"))
task.wait(1.5)
local V = WS:FindFirstChild("VitrineCent")
local portes = {}
for _, m in V:GetChildren() do if m:GetAttribute("Armure") then table.insert(portes, m:GetAttribute("Armure") .. ":" .. m:GetAttribute("ArmureNiveau")) end end
print("vitrine :", #portes, "mannequins équipés")
assert(#portes == 15)
charger(jeu:GetService("StarterPlayer"):FindFirstChild("StarterPlayerScripts"):FindFirstChild("MenuCent"))
local gui = pg:FindFirstChild("MenuCent")
local function boutons(txt) local o = {} for _, b in gui:GetDescendants() do if b.ClassName == "TextButton" and (not txt or b.Text == txt) then table.insert(o, b) end end return o end
local function clic(b) signal(b:GetAttribute("__id") .. "Activated").tirer() end
local P = deb(joueur.Character)
print("menu :", #boutons(), "boutons ; ancien menu fermé :", not vf.Visible)
-- chaque collection, chaque armure : le niveau 3 puis vérifie ce que porte le joueur
local CA, bons = cache.CentArmures, 0
for _, c in CA.COLLECTIONS do
	clic(boutons(c.titre)[1])
	for _, a in c.armures do
		local b = boutons(a.nom)
		assert(#b == 1, a.nom)
		for _, x in b[1].Parent:GetChildren() do if x.ClassName == "TextButton" and x.Text == "3" then clic(x) end end
		if P:GetAttribute("Armure") == "Armure_" .. c.id .. "_" .. a.id and P:GetAttribute("ArmureNiveau") == 3 then bons += 1 end
	end
end
print("essayées par le menu :", bons, "/ 100") assert(bons == 100)
task.wait(1.5)
local n = 0 for _, m in V:GetChildren() do local a = m:GetAttribute("Armure") if a and string.find(a, "Armure_Tenebres_") then n += 1 end end
assert(n >= 10, "vitrine changée") print("vitrine sur la dernière collection :", n)
clic(boutons("Médecin de Peste")[1]) task.wait(0.6)
local niv = {} for _, m in V:GetChildren() do if m:GetAttribute("Armure") == "Armure_Tenebres_MedecinPeste" then table.insert(niv, m:GetAttribute("ArmureNiveau")) end end
table.sort(niv) print("progression :", table.concat(niv, " ")) assert(#niv == 6)
clic(boutons("Casque : oui")[1]) assert(#boutons("Casque : non") == 1 and P:GetAttribute("Armure") == "Armure_Tenebres_RoiMaudit")
joueur.CharacterAdded.tirer(joueur.Character) deb(joueur.Character):SetAttribute("Armure", nil) task.wait(1) assert(P:GetAttribute("Armure") == "Armure_Tenebres_RoiMaudit", "réapparition")
clic(boutons("Retirer l'armure")[1]) assert(P:FindFirstChild("ArmureVoie") == nil and P:GetAttribute("Armure") == nil)
-- demandes malveillantes
local r = jeu:GetService("ReplicatedStorage"):FindFirstChild("EssayerCent")
for _, d in { 5, "x", {}, { type = "essayer" }, { type = "essayer", collection = 3, id = {} }, { type = "vitrine", collection = "Rien", niveau = 0 / 0 }, { type = "progression", collection = "Mers", id = "x" }, { type = "essayer", collection = "Mers", id = "TritonRoyal", niveau = 1e9 } } do emballer(r):FireServer(d) end
assert(P:GetAttribute("ArmureNiveau") == 5) print("tout est bon")
process.exit(0)
