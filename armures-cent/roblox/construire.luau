-- construire.luau — lune run construire.luau <dossier de exporter.js> <dossier roblox/> <place d'origine .rbxl> <sortie>
-- Écrit ArmuresCent.rbxm (à glisser dans un jeu qui a déjà ArmureVoie) et ArmuresCent_Test.rbxl (la place + les 100 armures).
local fs, roblox, serde, process = require("@lune/fs"), require("@lune/roblox"), require("@lune/serde"), require("@lune/process")
local D, R, ORIGINE, SORTIE = process.args[1], process.args[2], process.args[3], process.args[4]
local Instance, Vector3, CFrame, Color3, Enum = roblox.Instance, roblox.Vector3, roblox.CFrame, roblox.Color3, roblox.Enum
local cent = serde.decode("json", fs.readFile(D .. "/cent.json"))
local MAT = {}
for _, m in Enum.Material:GetEnumItems() do
	MAT[m.Value] = m
end
local function cf(p, r)
	return CFrame.new(p[1], p[2], p[3], r[1], r[2], r[3], r[4], r[5], r[6], r[7], r[8], r[9])
end
local function piece(classe, nom, taille, cadre, c, mat, tr, forme)
	local p = Instance.new(classe)
	p.Name, p.Size, p.CFrame, p.Color, p.Material, p.Transparency = nom, Vector3.new(table.unpack(taille)), cadre, Color3.fromRGB(table.unpack(c)), MAT[mat] or error("matière " .. mat), tr
	if classe == "Part" then
		p.Shape = forme
	end
	p.Anchored, p.CanCollide, p.CanQuery, p.CanTouch, p.Massless, p.CastShadow = true, false, false, false, true, mat ~= 288
	p.TopSurface, p.BottomSurface = Enum.SurfaceType.Smooth, Enum.SurfaceType.Smooth
	return p
end
local FORME = { ball = Enum.PartType.Ball, cyl = Enum.PartType.Cylinder }
local function dossierGabarits()
	local F = Instance.new("Folder")
	F.Name = "ArmuresCent"
	for k, a in cent.armures do
		local m = Instance.new("Model")
		m.Name = a.modele
		m:SetAttribute("CasqueNiveau", a.casque)
		local b = Instance.new("Folder")
		b.Name = "Brut"
		for nom, c in { Cuir = a.brut.cuir, Fer = a.brut.fer, Tissu = a.brut.tissu } do
			local v = Instance.new("Color3Value")
			v.Name, v.Value = nom, Color3.fromRGB(table.unpack(c))
			v.Parent = b
		end
		b.Parent = m
		local decal = CFrame.new(((k - 1) % 10) * 12, 0, ((k - 1) // 10) * 12)
		local os = {}
		for _, o in cent.os do
			local p = piece("Part", o.nom, o.taille, decal * CFrame.new(table.unpack(o.pos)), { 163, 162, 165 }, 256, 1, Enum.PartType.Block)
			p.Parent = m
			os[o.nom] = p
		end
		for _, v in a.pivots do
			local O = os[v.os]
			local P = O:FindFirstChild("Pivots")
			if not P then
				P = Instance.new("Folder")
				P.Name = "Pivots"
				P.Parent = O
			end
			local c = Instance.new("CFrameValue")
			c.Name, c.Value = v.g, O.CFrame * cf(v.p, v.r)
			c.Parent = P
		end
		for _, q in a.pieces do
			local O = os[q.os]
			piece(if q.f == "wedge" then "WedgePart" else "Part", q.n, q.t, O.CFrame * cf(q.p, q.r), q.c, q.m, q.a, FORME[q.f] or Enum.PartType.Block).Parent = O
		end
		m.Parent = F
	end
	return F
end
local function script(classe, nom, fichier)
	local s = Instance.new(classe)
	s.Name, s.Source = nom, fs.readFile(R .. "/" .. fichier)
	return s
end
local function module()
	local m = script("ModuleScript", "CentArmures", "CentArmures.luau")
	script("ModuleScript", "Catalogue", "Catalogue.luau").Parent = m
	return m
end
local gabarits = dossierGabarits()
fs.writeFile(SORTIE .. "/ArmuresCent.rbxm", roblox.serializeModel({ gabarits, module() }))

local jeu = roblox.deserializePlace(fs.readFile(ORIGINE))
gabarits.Parent = jeu:GetService("ServerStorage")
module().Parent = jeu:GetService("ReplicatedStorage")
script("Script", "VitrineCent", "VitrineCent.server.luau").Parent = jeu:GetService("ServerScriptService")
script("LocalScript", "MenuCent", "MenuCent.client.luau").Parent = jeu:GetService("StarterPlayer"):FindFirstChild("StarterPlayerScripts")
-- le point d'apparition regarde la nouvelle vitrine (+Z) ; l'ancienne est derrière
local a = jeu:GetService("Workspace"):FindFirstChild("Apparition")
a.CFrame = CFrame.new(a.CFrame.Position) * CFrame.Angles(0, math.pi, 0)
fs.writeFile(SORTIE .. "/ArmuresCent_Test.rbxl", roblox.serializePlace(jeu))
print("ok")
