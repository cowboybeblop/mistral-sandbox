--!nonstrict
-- VitrineCent (ServerScriptService) : vitrine tournante des 100 armures et essai sur son personnage (menu : touche N).
-- Une seule collection est exposée à la fois (10 mannequins) + une armure à ses 5 niveaux : 100 mannequins d'un coup
-- feraient plus de 75 000 pièces affichées.
local Players = game:GetService("Players")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local CA = require(ReplicatedStorage:WaitForChild("CentArmures"))

local remote = Instance.new("RemoteEvent")
remote.Name = "EssayerCent"
remote.Parent = ReplicatedStorage

local dossier = Instance.new("Folder")
dossier.Name = "VitrineCent"
dossier.Parent = workspace

local function bloc(nom: string, taille: Vector3, cf: CFrame, couleur: Color3, mat: Enum.Material): Part
	local p = Instance.new("Part")
	p.Name, p.Anchored, p.Size, p.CFrame, p.Color, p.Material = nom, true, taille, cf, couleur, mat
	p.TopSurface, p.BottomSurface = Enum.SurfaceType.Smooth, Enum.SurfaceType.Smooth
	p.Parent = dossier
	return p
end

-- texte sur la face avant (−Z, vers le point d'apparition)
local function texte(p: BasePart, y: number, h: number, couleur: Color3, police: Enum.Font): TextLabel
	local g = p:FindFirstChildOfClass("SurfaceGui")
	if not g then
		g = Instance.new("SurfaceGui")
		g.Face, g.SizingMode, g.PixelsPerStud = Enum.NormalId.Front, Enum.SurfaceGuiSizingMode.PixelsPerStud, 50
		g.Parent = p
	end
	local t = Instance.new("TextLabel")
	t.Position, t.Size, t.BackgroundTransparency = UDim2.fromScale(0.02, y), UDim2.fromScale(0.96, h), 1
	t.TextScaled, t.TextColor3, t.Font, t.Text = true, couleur, police, ""
	t.Parent = g
	return t
end

local OR, CLAIR = Color3.fromRGB(255, 220, 150), Color3.fromRGB(200, 208, 224)
local titreA = texte(bloc("Titre", Vector3.new(26, 2.6, 0.4), CFrame.new(0, 13, 42), Color3.fromRGB(26, 24, 32), Enum.Material.SmoothPlastic), 0, 1, OR, Enum.Font.GothamBlack)
local titreB = texte(bloc("Titre", Vector3.new(26, 2.6, 0.4), CFrame.new(46, 11, 36), Color3.fromRGB(26, 24, 32), Enum.Material.SmoothPlastic), 0, 1, OR, Enum.Font.GothamBlack)

-- un seul mannequin est demandé à Roblox, les autres sont des copies
local modeleMannequin: Model? = nil
local function mannequin(): Model
	if not modeleMannequin then
		local d = Instance.new("HumanoidDescription")
		d.BodyTypeScale, d.ProportionScale = 0, 0
		local peau = Color3.fromRGB(232, 226, 214)
		d.HeadColor, d.TorsoColor, d.LeftArmColor, d.RightArmColor, d.LeftLegColor, d.RightLegColor = peau, peau, peau, peau, peau, peau
		local ok, m = pcall(function()
			return Players:CreateHumanoidModelFromDescription(d, Enum.HumanoidRigType.R15)
		end)
		if ok and m then
			local a = m:FindFirstChild("Animate")
			if a then
				a:Destroy()
			end
			local h = m:FindFirstChildOfClass("Humanoid")
			if h then
				h.DisplayDistanceType = Enum.HumanoidDisplayDistanceType.None
			end
			local hrp = m:FindFirstChild("HumanoidRootPart")
			if hrp then
				hrp.Anchored = true
			end
			modeleMannequin = m
		else -- avatar indisponible (hors ligne) : les os d'un gabarit, en blocs
			warn("[VitrineCent] avatar par défaut indisponible, mannequins en blocs :", m)
			local g = game:GetService("ServerStorage").ArmuresCent:FindFirstChildWhichIsA("Model")
			local b = Instance.new("Model")
			for _, os in g:GetChildren() do
				if os:IsA("BasePart") then
					local p = Instance.new("Part")
					p.Name, p.Size, p.CFrame, p.Anchored, p.Color = os.Name, os.Size, os.CFrame, true, peau
					p.Parent = b
				end
			end
			b.PrimaryPart = b:FindFirstChild("UpperTorso") :: BasePart
			modeleMannequin = b
		end
	end
	return (modeleMannequin :: Model):Clone()
end

-- socle + mannequin tourné vers le point d'apparition
local function emplacement(x: number, z: number, h: number)
	local socle = bloc("Socle", Vector3.new(5, h, 5), CFrame.new(x, h / 2, z), Color3.fromRGB(40, 38, 46), Enum.Material.Slate)
	bloc("SocleLisere", Vector3.new(5, 0.08, 0.1), CFrame.new(x, h, z - 2.5), Color3.fromRGB(255, 190, 110), Enum.Material.Neon)
	local nom, idee = texte(socle, 0.02, 0.5, OR, Enum.Font.GothamBold), texte(socle, 0.54, 0.44, CLAIR, Enum.Font.Gotham)
	local m = mannequin()
	m.Parent = dossier
	m:PivotTo(CFrame.new(x, 10, z))
	local cf, taille = m:GetBoundingBox()
	m:PivotTo(m:GetPivot() + Vector3.new(0, h + 0.02 - (cf.Position.Y - taille.Y / 2), 0))
	return { m = m, nom = nom, idee = idee }
end

local expo, prog = {}, {}
for i = 1, 10 do -- deux rangées de cinq, celle du fond surélevée
	local fond = i > 5
	expo[i] = emplacement(-20 + ((i - 1) % 5) * 10, if fond then 36 else 25, if fond then 4 else 1.4)
end
for L = 1, 5 do
	prog[L] = emplacement(32 + (L - 1) * 7, 28, 1.4)
end

-- état de la vitrine : les demandes qui arrivent pendant un changement remplacent la précédente
local vCol, vNiv, tourA, tourB = CA.COLLECTIONS[1], 5, 0, 0
local function exposer()
	tourA += 1
	local moi, col, niv = tourA, vCol, vNiv
	titreA.Text = string.format("%s — niveau %d", col.titre, niv)
	for i, a in col.armures do
		if tourA ~= moi then
			return
		end
		expo[i].nom.Text, expo[i].idee.Text = a.nom, a.idee
		CA.apply(expo[i].m, col.id, a.id, niv)
		task.wait()
	end
end
local function progression(col, a)
	tourB += 1
	local moi = tourB
	titreB.Text = a.nom .. " — niveaux 1 à 5"
	for L = 1, 5 do
		if tourB ~= moi then
			return
		end
		prog[L].nom.Text = "Niveau " .. L
		prog[L].idee.Text = ({ "cuir", "fer brut", "couleurs", "or et emblème", "lumières et effets" })[L]
		CA.apply(prog[L].m, col.id, a.id, L)
		task.wait()
	end
end

-- ---------- essai sur soi ----------
local choix: { [Player]: any } = {}
local dernier: { [Player]: number } = {}
local function appliquer(j: Player)
	local c, d = j.Character, choix[j]
	if not (c and d) then
		return
	end
	local hum = c:FindFirstChildOfClass("Humanoid")
	if hum and hum.RigType ~= Enum.HumanoidRigType.R15 then
		warn("[VitrineCent] les armures demandent un avatar R15 (Paramètres du jeu > Avatar)")
		return
	end
	CA.apply(c, d.collection, d.id, d.niveau, { casque = d.casque })
end

remote.OnServerEvent:Connect(function(j: Player, d)
	if typeof(d) ~= "table" then
		return
	end
	local t = os.clock()
	if t - (dernier[j] or 0) < 0.1 then -- anti-rafale
		return
	end
	dernier[j] = t
	local niv = math.clamp(math.floor(if typeof(d.niveau) == "number" and d.niveau == d.niveau then d.niveau else 5), 1, 5)
	local a, col = CA.trouver(d.collection, d.id)
	if d.type == "essayer" and a then
		choix[j] = { collection = col.id, id = a.id, niveau = niv, casque = d.casque ~= false }
		appliquer(j)
	elseif d.type == "retirer" then
		choix[j] = nil
		if j.Character then
			CA.clear(j.Character)
		end
	elseif d.type == "progression" and a then
		progression(col, a)
	elseif d.type == "vitrine" then
		for _, c in CA.COLLECTIONS do
			if c.id == d.collection then
				vCol, vNiv = c, niv
				exposer()
				break
			end
		end
	end
end)

-- une armure prise dans l'ancien menu (touche M) remplace celle-ci
task.spawn(function()
	local ancien = ReplicatedStorage:WaitForChild("EssayerArmure", 10)
	if ancien then
		(ancien :: RemoteEvent).OnServerEvent:Connect(function(j)
			choix[j] = nil
		end)
	end
end)

local function suivre(j: Player)
	j.CharacterAdded:Connect(function(c)
		c:WaitForChild("UpperTorso", 10)
		task.wait(0.8) -- après le script de l'ancienne vitrine
		appliquer(j)
	end)
end
Players.PlayerAdded:Connect(suivre)
for _, j in Players:GetPlayers() do
	suivre(j)
end
Players.PlayerRemoving:Connect(function(j)
	choix[j], dernier[j] = nil, nil
end)

task.spawn(exposer)
task.spawn(progression, vCol, vCol.armures[1])
