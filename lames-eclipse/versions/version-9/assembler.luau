local fs = require("@lune/fs")
local luau = require("@lune/luau")
local proc = require("@lune/process")
local rbx = require("@lune/roblox")
local X = require("./commun")
local Instance, CFrame, V, RGB, Enum = rbx.Instance, rbx.CFrame, rbx.Vector3.new, rbx.Color3.fromRGB, rbx.Enum
local G, Decor = X.charger("EclipseTimeline.luau"), X.charger("Decor.luau")
local jeu = Instance.new("DataModel")
local W = jeu:GetService("Workspace")
local FORME = { Boule = "Ball", Cylindre = "Cylinder", Bloc = "Block" }
local function part(nom, forme, taille, cf, c, mat, parent, ombre)
	local p = Instance.new(forme == "Coin" and "WedgePart" or "Part")
	p.Name, p.Size, p.CFrame, p.Color, p.Anchored = nom, taille, cf, c, true
	p.Material, p.CastShadow = Enum.Material[mat], ombre ~= false
	if forme ~= "Coin" then p.Shape = Enum.PartType[FORME[forme]] end
	p.TopSurface, p.BottomSurface = Enum.SurfaceType.Smooth, Enum.SurfaceType.Smooth
	p.Parent = parent
	return p
end
local groupes, nb = {}, 0
local decor = Instance.new("Folder"); decor.Name, decor.Parent = "Decor", W
for _, d in Decor() do
	local g = groupes[d[1]]
	if not g then g = Instance.new("Folder"); g.Name, g.Parent = d[1], decor; groupes[d[1]] = g end
	local p = part(d[1], d[2], d[5], d[4], d[6], d[3], g, d[7])
	if d[1] == "Joints" or d[1] == "Mer" then p.CanCollide, p.CanTouch, p.CanQuery = false, false, false end
	nb += 1
end
for i, q in { { 120, 0, 1, 260 }, { -120, 0, 1, 260 }, { 0, 125, 240, 1 }, { 0, -125, 240, 1 } } do -- murs invisibles
	part("Limite" .. i, "Bloc", V(q[3], 60, q[4]), CFrame.new(q[1], 25, q[2]), RGB(255, 255, 255), "SmoothPlastic", W, false).Transparency = 1
end
local sp = Instance.new("SpawnLocation")
sp.Name, sp.Size, sp.CFrame, sp.Anchored, sp.Transparency, sp.CanCollide, sp.Neutral, sp.Parent = "Depart", V(6, 1, 6), CFrame.new(0, 0.5, G.PORTEE), true, 1, false, true, W
local cibles = Instance.new("Folder"); cibles.Name, cibles.Parent = "Cibles", W
for i, q in { V(-6, 0, 2.5), V(6, 0, -3) } do
	local m = Instance.new("Model"); m.Name = "Cible" .. i
	local base = CFrame.new(q) * CFrame.Angles(0, math.pi, 0)
	local haut = i == 1 and RGB(230, 230, 234) or RGB(63, 70, 88)
	local pied = part("Pied", "Bloc", V(0.2, 0.2, 0.2), base, haut, "SmoothPlastic", m, false)
	pied.Transparency, pied.CanCollide = 1, false
	local PEAU, PANT = RGB(232, 180, 140), RGB(66, 54, 52)
	for _, b in { { "Torse", V(2, 2, 1), V(0, 3, 0), haut }, { "Tete", V(1.2, 1.2, 1.2), V(0, 4.6, 0), PEAU }, { "Bandeau", V(1.28, 0.4, 1.28), V(0, 5, 0), i == 1 and RGB(51, 54, 63) or RGB(29, 31, 39) },
		{ "BrasG", V(0.95, 2, 0.95), V(-1.5, 3, 0), PEAU }, { "BrasD", V(0.95, 2, 0.95), V(1.5, 3, 0), PEAU }, { "JambeG", V(0.95, 2, 0.95), V(-0.5, 1, 0), PANT }, { "JambeD", V(0.95, 2, 0.95), V(0.5, 1, 0), PANT } } do
		local p = part(b[1], "Bloc", b[2], base * CFrame.new(b[3]), b[4], "SmoothPlastic", m)
		if b[1] == "Tete" then local f = Instance.new("Decal"); f.Texture, f.Face, f.Parent = "rbxasset://textures/face.png", Enum.NormalId.Front, p end
	end
	m.PrimaryPart = pied
	m.Parent = cibles
end
local L = jeu:GetService("Lighting")
L.ClockTime, L.GeographicLatitude, L.Brightness, L.Ambient, L.OutdoorAmbient, L.GlobalShadows = 14.2, 25, 2.4, RGB(120, 126, 146), RGB(138, 146, 170), true
L.EnvironmentDiffuseScale, L.EnvironmentSpecularScale = 0.3, 0.2
local atm = Instance.new("Atmosphere"); atm.Density, atm.Offset, atm.Color, atm.Decay, atm.Haze, atm.Parent = 0.22, 0.1, RGB(190, 212, 246), RGB(110, 140, 200), 0.6, L
local bloom = Instance.new("BloomEffect"); bloom.Intensity, bloom.Size, bloom.Threshold, bloom.Parent = 0.7, 26, 1.1, L
local R = Instance.new("Folder"); R.Name, R.Parent = "LamesEclipse", jeu:GetService("ReplicatedStorage")
local function code(classe, nom, fichier, parent)
	local s, src = Instance.new(classe), fs.readFile(fichier)
	luau.compile(src)
	assert(#src < 190000)
	s.Name, s.Source, s.Parent = nom, src, parent
end
code("ModuleScript", "EclipseTimeline", "EclipseTimeline.luau", R)
code("ModuleScript", "Images", "Images.luau", R)
code("ModuleScript", "Reglages", "Reglages.luau", R)
local pl = Instance.new("Folder"); pl.Name, pl.Parent = "Planches", R
for nom in G.PLANCHES do
	local txt = fs.readFile(`planches/{nom}.b64`)
	local f = Instance.new("Folder"); f.Name = nom
	local k, pas = 0, 180000
	for i = 1, #txt, pas do
		k += 1
		local s = Instance.new("StringValue"); s.Name, s.Value, s.Parent = tostring(k), txt:sub(i, i + pas - 1), f
	end
	f:SetAttribute("Bouts", k)
	f.Parent = pl
end
local SP = jeu:GetService("StarterPlayer")
local SPS = Instance.new("StarterPlayerScripts"); SPS.Parent = SP
code("LocalScript", "EclipseClient", "EclipseClient.client.luau", SPS)
fs.writeFile(proc.args[1], rbx.serializePlace(jeu, false))
local r = rbx.deserializePlace(fs.readFile(proc.args[1]))
local relu = r:GetService("ReplicatedStorage").LamesEclipse.Planches.griffeA
assert(relu:GetAttribute("Bouts") == #relu:GetChildren() and relu["1"].Value == fs.readFile("planches/griffeA.b64"):sub(1, 180000))
print("place relue :", #r:GetDescendants(), "instances ;", nb, "pieces de decor")
