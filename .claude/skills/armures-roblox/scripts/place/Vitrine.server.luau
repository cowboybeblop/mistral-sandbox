--!nonstrict
-- Vitrine (ServerScriptService) : place de test générée par place_test.luau.
-- 1. Ambiance « Atelier » (lumière proche des aperçus hors Studio), voir le module Ambiances.
-- 2. Vitrine : un mannequin R15 par armure, sur un socle, espacé selon la taille de l'armure (les géantes ont une
--    estrade ronde). Si une armure a plusieurs niveaux, une allée montre aussi chacun de ses niveaux.
-- 3. RemoteEvent EssayerArmure : le menu (touche M) pose l'armure et le niveau choisis sur ton personnage ;
--    elle revient à chaque réapparition.
-- Les gabarits sont pris dans le dossier de ReplicatedStorage qui porte l'attribut « GabaritsArmures ».
local Players = game:GetService("Players")
local ReplicatedStorage = game:GetService("ReplicatedStorage")

local AP = require(ReplicatedStorage:WaitForChild("ArmurePose"))
require(ReplicatedStorage:WaitForChild("Ambiances")).appliquer("Atelier")

local gabarits: Folder
for _, d in ReplicatedStorage:GetChildren() do
	if d:IsA("Folder") and d:GetAttribute("GabaritsArmures") then
		gabarits = d
	end
end
assert(gabarits, "[Vitrine] aucun dossier de gabarits (attribut GabaritsArmures) dans ReplicatedStorage")

-- niveau le plus haut et largeur au sol d'un gabarit, lus dans les noms et les positions des pièces
local function infos(g: Model): (number, number)
	local niv, rayon = 1, 2
	local centre = (g:FindFirstChild("UpperTorso") or g:FindFirstChildWhichIsA("BasePart")).Position
	for _, os in g:GetChildren() do
		if os:IsA("BasePart") then
			for _, p in os:GetChildren() do
				if p:IsA("BasePart") then
					local n = tonumber(string.match(p.Name, "|(%d)%a"))
					if n and n > niv then
						niv = n
					end
					local d = p.Position - centre
					rayon = math.max(rayon, math.sqrt(d.X * d.X + d.Z * d.Z) + p.Size.Magnitude / 2)
				end
			end
		end
	end
	return niv, rayon
end

local liste = {}
for _, g in gabarits:GetChildren() do
	if g:IsA("Model") then
		local niv, rayon = infos(g)
		table.insert(liste, { gabarit = g, nom = g.Name, niveauMax = niv, rayon = rayon })
	end
end
table.sort(liste, function(a, b)
	return a.rayon < b.rayon -- les petites devant, les géantes au fond
end)
-- le menu lit ces informations (NiveauMax d'abord, Pret ensuite)
for _, a in liste do
	a.gabarit:SetAttribute("NiveauMax", a.niveauMax)
end
gabarits:SetAttribute("Pret", true)

local vitrine = Instance.new("Folder")
vitrine.Name = "Vitrine"
vitrine.Parent = workspace

local function nomLisible(n: string): string
	return (string.gsub(string.gsub(n, "^Armure_", ""), "_", " "))
end

-- proportions classiques (BodyType et Proportion à 0) et peau claire : une description vide donne un mannequin noir
local function description(): HumanoidDescription
	local d = Instance.new("HumanoidDescription")
	d.BodyTypeScale, d.ProportionScale = 0, 0
	d.HeightScale, d.WidthScale, d.DepthScale, d.HeadScale = 1, 1, 1, 1
	local peau = Color3.fromRGB(232, 226, 214)
	d.HeadColor, d.TorsoColor = peau, peau
	d.LeftArmColor, d.RightArmColor, d.LeftLegColor, d.RightLegColor = peau, peau, peau, peau
	return d
end

-- mannequin de secours : les os du premier gabarit, en blocs gris
local function mannequinBlocs(): Model
	local m = Instance.new("Model")
	for _, os in liste[1].gabarit:GetChildren() do
		if os:IsA("BasePart") then
			local p = Instance.new("Part")
			p.Name = os.Name
			p.Size, p.CFrame = os.Size, os.CFrame
			p.Color = Color3.fromRGB(150, 150, 156)
			p.Transparency = if os.Name == "HumanoidRootPart" then 1 else 0
			p.Anchored = true
			p.Parent = m
		end
	end
	m.PrimaryPart = m:FindFirstChild("HumanoidRootPart")
	return m
end

local function mannequin(): Model
	local ok, m = pcall(function()
		return Players:CreateHumanoidModelFromDescription(description(), Enum.HumanoidRigType.R15)
	end)
	if ok and m then
		local hum = m:FindFirstChildOfClass("Humanoid")
		if hum then
			hum.DisplayDistanceType = Enum.HumanoidDisplayDistanceType.None
		end
		local anim = m:FindFirstChild("Animate")
		if anim then
			anim:Destroy()
		end
		return m
	end
	warn("[Vitrine] avatar par défaut indisponible, mannequins en blocs :", m)
	return mannequinBlocs()
end

local function texte(parent: Instance, t: string, pos: UDim2, taille: UDim2, couleur: Color3, police: Enum.Font)
	local l = Instance.new("TextLabel")
	l.Position, l.Size = pos, taille
	l.BackgroundTransparency = 1
	l.Text = t
	l.TextColor3 = couleur
	l.Font = police
	l.TextScaled = true
	l.Parent = parent
end

local function panneau(t: string, pos: Vector3)
	local p = Instance.new("Part")
	p.Name = "Panneau"
	p.Anchored = true
	p.Size = Vector3.new(18, 2.4, 0.4)
	p.CFrame = CFrame.new(pos)
	p.Color = Color3.fromRGB(28, 26, 34)
	p.Material = Enum.Material.SmoothPlastic
	p.Parent = vitrine
	local g = Instance.new("SurfaceGui")
	g.Face = Enum.NormalId.Back -- tourné vers le point d'apparition (+Z)
	g.SizingMode = Enum.SurfaceGuiSizingMode.PixelsPerStud
	g.PixelsPerStud = 40
	g.Parent = p
	texte(g, t, UDim2.new(), UDim2.fromScale(1, 1), Color3.fromRGB(255, 220, 150), Enum.Font.GothamBlack)
end

-- socle (dessus sombre, liseré lumineux sur les bords : un dessus tout en Neon éblouit) ou estrade ronde pour une géante
local function socle(x: number, z: number, rayon: number, titre: string, sousTitre: string)
	local geante = rayon > 7
	local s = Instance.new("Part")
	s.Name = "Socle"
	s.Anchored = true
	s.Material = Enum.Material.Slate -- jamais Glass ni plastique lisse au sol : reflet blanc
	s.Color = Color3.fromRGB(40, 38, 46)
	if geante then
		local d = math.min(2 * rayon + 2, 40)
		s.Shape = Enum.PartType.Cylinder
		s.Size = Vector3.new(0.5, d, d)
		s.CFrame = CFrame.new(x, 0.25, z) * CFrame.Angles(0, 0, math.rad(90))
		local bord = s:Clone()
		bord.Name = "SocleBord"
		bord.Size = Vector3.new(0.3, d + 0.6, d + 0.6)
		bord.CFrame = CFrame.new(x, 0.15, z) * CFrame.Angles(0, 0, math.rad(90))
		bord.Color = Color3.fromRGB(255, 200, 120)
		bord.Material = Enum.Material.Neon
		bord.Parent = vitrine
	else
		s.Size = Vector3.new(4.5, 1.2, 4.5)
		s.CFrame = CFrame.new(x, 0.6, z)
		for _, b in { { 0, 2.2, 4.5, 0.1 }, { 0, -2.2, 4.5, 0.1 }, { 2.2, 0, 0.1, 4.5 }, { -2.2, 0, 0.1, 4.5 } } do
			local l = Instance.new("Part")
			l.Name = "SocleLisere"
			l.Anchored = true
			l.Size = Vector3.new(b[3], 0.08, b[4])
			l.CFrame = CFrame.new(x + b[1], 1.22, z + b[2])
			l.Color = Color3.fromRGB(255, 190, 110)
			l.Material = Enum.Material.Neon
			l.Parent = vitrine
		end
	end
	s.Parent = vitrine
	-- plaque avec le nom, devant le socle
	local plaque = Instance.new("Part")
	plaque.Name = "Plaque"
	plaque.Anchored = true
	plaque.Size = Vector3.new(4.4, 1, 0.2)
	plaque.CFrame = CFrame.new(x, 0.5, z + (if geante then math.min(rayon + 1, 20) + 0.8 else 2.4))
	plaque.Color = Color3.fromRGB(30, 28, 36)
	plaque.Parent = vitrine
	local g = Instance.new("SurfaceGui")
	g.Face = Enum.NormalId.Back
	g.SizingMode = Enum.SurfaceGuiSizingMode.PixelsPerStud
	g.PixelsPerStud = 60
	g.Parent = plaque
	texte(g, titre, UDim2.new(), UDim2.fromScale(1, 0.6), Color3.fromRGB(245, 235, 210), Enum.Font.GothamBold)
	texte(g, sousTitre, UDim2.fromScale(0, 0.6), UDim2.fromScale(1, 0.4), Color3.fromRGB(190, 200, 220), Enum.Font.Gotham)
	return if geante then 0.5 else 1.26
end

local function exposer(x: number, z: number, a, niveau: number?)
	local sous = if niveau then "niveau " .. niveau .. " / " .. a.niveauMax elseif a.niveauMax > 1 then "niveau " .. a.niveauMax else ""
	local hauteur = socle(x, z, if niveau then 2 else a.rayon, nomLisible(a.nom), sous)
	local m = mannequin()
	m.Name = a.nom
	m.Parent = vitrine
	local hrp = m:FindFirstChild("HumanoidRootPart") :: BasePart
	if hrp then
		hrp.Anchored = true
	end
	m:PivotTo(CFrame.new(x, 10, z) * CFrame.Angles(0, math.pi, 0)) -- face au point d'apparition
	local cf, taille = m:GetBoundingBox()
	m:PivotTo(m:GetPivot() + Vector3.new(0, hauteur - (cf.Position.Y - taille.Y / 2), 0))
	local ok, n = pcall(AP.poser, m, a.gabarit, { niveau = niveau })
	if not ok then
		warn("[Vitrine]", a.nom, n)
	end
	task.wait() -- étale la construction sur plusieurs images
end

task.spawn(function()
	-- allée principale : toutes les armures au niveau le plus haut, rangées de 90 studs, espacées selon leur taille
	panneau("Armures", Vector3.new(0, 4, -9))
	local x, z, profondeur = -45, -16, 0
	for _, a in liste do
		local largeur = math.max(7, 2 * math.min(a.rayon, 20) + 3)
		if x + largeur > 45 and x > -45 then
			x, z, profondeur = -45, z - profondeur - 4, 0
		end
		local rz = math.max(largeur / 2, 4)
		exposer(x + largeur / 2, z - rz, a)
		x += largeur
		profondeur = math.max(profondeur, 2 * rz)
	end
	-- progressions : une allée par armure à plusieurs niveaux (quatre au plus)
	z -= profondeur + 14
	local nb = 0
	for _, a in liste do
		if a.niveauMax > 1 and nb < 4 then
			nb += 1
			panneau(nomLisible(a.nom) .. " — niveaux", Vector3.new(0, 4, z + 5))
			for n = 1, a.niveauMax do
				exposer((n - (a.niveauMax + 1) / 2) * math.max(7, 2 * math.min(a.rayon, 12) + 2), z, a, n)
			end
			z -= 2 * math.min(a.rayon, 12) + 12
		end
	end
	print("[Vitrine] prête :", #liste, "armure(s)")
end)

-- ---------- essayer une armure sur soi ----------
local remote = Instance.new("RemoteEvent")
remote.Name = "EssayerArmure"
remote.Parent = ReplicatedStorage

local choix: { [Player]: any } = {}

local function appliquer(joueur: Player)
	local c = joueur.Character
	local d = choix[joueur]
	if not (c and d) then
		return
	end
	local hum = c:FindFirstChildOfClass("Humanoid")
	if hum and hum.RigType ~= Enum.HumanoidRigType.R15 then
		warn("[Vitrine] les armures demandent un avatar R15 (Paramètres du jeu > Avatar)")
		return
	end
	if d.gabarit then
		AP.poser(c, d.gabarit, { niveau = d.niveau })
	else
		AP.retirer(c)
	end
end

-- on ne fait pas confiance au client : le nom doit être un gabarit connu et le niveau un entier dans les bornes
remote.OnServerEvent:Connect(function(joueur: Player, nom, niveau)
	local g = if typeof(nom) == "string" then gabarits:FindFirstChild(nom) else nil
	if g and g:IsA("Model") then
		local max = g:GetAttribute("NiveauMax") or 1
		choix[joueur] = { gabarit = g, niveau = math.clamp(math.floor(tonumber(niveau) or max), 1, max) }
	else
		choix[joueur] = {}
	end
	appliquer(joueur)
end)

Players.PlayerAdded:Connect(function(joueur)
	joueur.CharacterAdded:Connect(function(c)
		c:WaitForChild("UpperTorso", 10)
		task.wait(0.3)
		appliquer(joueur)
	end)
end)
Players.PlayerRemoving:Connect(function(joueur)
	choix[joueur] = nil
end)
