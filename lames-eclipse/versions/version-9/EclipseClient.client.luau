--!nocheck
-- LAMES D'ECLIPSE, prototype local. Touche V ou bouton a l'ecran ; X = ralenti.
-- Tout se passe chez le joueur : ni degats, ni validation serveur pour l'instant.
local Players = game:GetService("Players")
local RunService = game:GetService("RunService")
local UserInputService = game:GetService("UserInputService")
local AssetService = game:GetService("AssetService")
local Lighting = game:GetService("Lighting")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local Workspace = game:GetService("Workspace")

local dossierAttaque = ReplicatedStorage:WaitForChild("LamesEclipse")
local Eclipse = require(dossierAttaque:WaitForChild("EclipseTimeline"))
local Images = require(dossierAttaque:WaitForChild("Images"))
local Reglages = require(dossierAttaque:WaitForChild("Reglages"))
local donnees = dossierAttaque:WaitForChild("Planches")
local joueur = Players.LocalPlayer
local cibles = Workspace:WaitForChild("Cibles")
local vitesse, enCours, pret = 1, nil, 0

---------------------------------------------------------------- Interface
local ecran = Instance.new("ScreenGui")
ecran.Name, ecran.ResetOnSpawn, ecran.IgnoreGuiInset, ecran.DisplayOrder = "EclipseEcran", false, true, 5
ecran.Parent = joueur:WaitForChild("PlayerGui")
local bouton = Instance.new("TextButton")
bouton.AnchorPoint, bouton.Position, bouton.Size = Vector2.new(0.5, 1), UDim2.new(0.5, 0, 1, -18), UDim2.fromOffset(230, 44)
bouton.BackgroundColor3, bouton.BackgroundTransparency, bouton.Text, bouton.AutoButtonColor = Color3.fromRGB(24, 6, 36), 0.25, "", true
bouton.Parent = ecran
local coin = Instance.new("UICorner"); coin.CornerRadius, coin.Parent = UDim.new(0, 8), bouton
local bord = Instance.new("UIStroke"); bord.Color, bord.Thickness, bord.Parent = Color3.fromRGB(255, 90, 205), 2, bouton
local jauge = Instance.new("Frame")
jauge.BackgroundColor3, jauge.BackgroundTransparency, jauge.BorderSizePixel, jauge.Size, jauge.Parent = Color3.fromRGB(150, 50, 190), 0.45, 0, UDim2.fromScale(1, 1), bouton
local coin2 = coin:Clone(); coin2.Parent = jauge
local texte = Instance.new("TextLabel")
texte.BackgroundTransparency, texte.Size, texte.Font, texte.TextSize, texte.TextColor3, texte.ZIndex = 1, UDim2.fromScale(1, 1), Enum.Font.GothamBold, 18, Color3.new(1, 1, 1), 2
texte.Text, texte.Parent = "Chargement...", bouton
---------------------------------------------------------------- Images
local contenus, attente = {}, {}
local gardees = {} -- references aux EditableImage
local function poser(label, nom)
	attente[nom] = attente[nom] or {}
	table.insert(attente[nom], label)
end
local function charger(nom)
	local id = Reglages.Images[nom]
	if id and id ~= 0 then return Content.fromUri("rbxassetid://" .. id) end
	local d = Eclipse.PLANCHES[nom]
	local l, h = d[1] * d[3], d[2] * d[4]
	local bouts, src = {}, donnees:WaitForChild(nom)
	for i = 1, src:GetAttribute("Bouts") do bouts[i] = src:WaitForChild(tostring(i)).Value end
	local pixels = Images.decoder(table.concat(bouts), l, h)
	for _ = 1, 5 do
		local ok, image = pcall(function() return AssetService:CreateEditableImage({ Size = Vector2.new(l, h) }) end)
		if ok and image then
			image:WritePixelsBuffer(Vector2.zero, Vector2.new(l, h), pixels)
			gardees[nom] = image
			return Content.fromObject(image)
		end
		task.wait(0.5)
	end
	warn("[Eclipse] image non creee :", nom, "- memoire pleine, ou API Mesh / Image non autorisee dans les reglages du jeu.")
	return nil
end

---------------------------------------------------------------- Plans et cailloux reutilises
local dossier = Instance.new("Folder")
dossier.Name, dossier.Parent = "EclipseEffets", Workspace
local LOIN = CFrame.new(0, -400, 0)
local function piece()
	local p = Instance.new("Part")
	p.Anchored, p.CanCollide, p.CanQuery, p.CanTouch, p.CastShadow = true, false, false, false, false
	p.TopSurface, p.BottomSurface, p.CFrame = Enum.SurfaceType.Smooth, Enum.SurfaceType.Smooth, LOIN
	p.Parent = dossier
	return p
end
local plans, billes, blocs = {}, {}, {}
do
	local etat, n = Eclipse.etat(0, CFrame.new(), Vector3.zero, Vector3.new(0, 5, 50))
	for i = 1, n do
		local nom = etat[i].feuille
		local d = Eclipse.PLANCHES[nom]
		local p = piece()
		p.Transparency, p.Size = 1, Vector3.new(1, 1, 0.05)
		local gui = Instance.new("SurfaceGui")
		gui.Face, gui.SizingMode, gui.CanvasSize = Enum.NormalId.Front, Enum.SurfaceGuiSizingMode.FixedSize, Vector2.new(d[3], d[4])
		gui.LightInfluence, gui.Enabled, gui.Adornee, gui.Parent = 0, false, p, p
		local f = Instance.new("Frame")
		f.Size, f.BackgroundTransparency, f.ClipsDescendants, f.Parent = UDim2.fromScale(1, 1), 1, true, gui
		local im = Instance.new("ImageLabel")
		im.BackgroundTransparency, im.Size, im.Parent = 1, UDim2.fromOffset(d[1] * d[3], d[2] * d[4]), f
		poser(im, nom)
		plans[i] = { piece = p, gui = gui, image = im, d = d, vu = false }
	end
	local _, nb = Eclipse.billes(0, CFrame.new(), Vector3.zero)
	local modele = Eclipse.billes(0, CFrame.new(), Vector3.zero)
	for i = 1, nb do -- aiguilles : bloc + SpecialMesh sphere, donc une boule qu'on peut etirer
		local p, m = piece(), Instance.new("SpecialMesh")
		m.MeshType, m.Parent = Enum.MeshType.Sphere, p
		p.Color, p.Material = Eclipse.COULEURS[modele[i].couleur], modele[i].couleur == 4 and Enum.Material.SmoothPlastic or Enum.Material.Neon
		billes[i] = { piece = p, vu = false }
	end
	local _, nc = Eclipse.blocs(0, CFrame.new())
	for i = 1, nc do
		local p = piece()
		p.CastShadow = true
		blocs[i] = { piece = p, vu = false }
	end
end
-- nom, barre de vie et chiffres de degats au-dessus des cibles
local affiches = {}
for _, m in cibles:GetChildren() do
	local a = { chiffres = {} }
	local g = Instance.new("BillboardGui")
	g.Name, g.ResetOnSpawn, g.Size, g.StudsOffsetWorldSpace, g.LightInfluence, g.MaxDistance = "Vie", false, UDim2.fromScale(6, 1.2), Vector3.new(0, 6.6, 0), 0, 220
	g.Adornee, g.Parent = m.PrimaryPart, ecran.Parent
	local nom = Instance.new("TextLabel")
	nom.BackgroundTransparency, nom.Size, nom.Font, nom.TextScaled, nom.TextColor3, nom.TextStrokeTransparency = 1, UDim2.fromScale(1, 0.6), Enum.Font.GothamBold, true, Color3.new(1, 1, 1), 0.3
	nom.Text, nom.Parent = "Pirate [Lv. 20]", g
	local fond = Instance.new("Frame")
	fond.BackgroundColor3, fond.BorderSizePixel, fond.Position, fond.Size, fond.Parent = Color3.fromRGB(21, 18, 28), 0, UDim2.fromScale(0.08, 0.66), UDim2.fromScale(0.84, 0.3), g
	local vie = Instance.new("Frame")
	vie.BackgroundColor3, vie.BorderSizePixel, vie.Size, vie.Parent = Color3.fromRGB(88, 212, 106), 0, UDim2.fromScale(1, 1), fond
	a.vie, a.gui = vie, g
	for k = 1, Eclipse.CHIFFRES do
		local b = Instance.new("BillboardGui")
		b.Name, b.ResetOnSpawn, b.LightInfluence, b.AlwaysOnTop, b.Enabled, b.Adornee, b.Parent = "Degats", false, 0, true, false, m.PrimaryPart, ecran.Parent
		local l = Instance.new("TextLabel")
		l.BackgroundTransparency, l.Size, l.Font, l.TextScaled, l.Parent = 1, UDim2.fromScale(1, 1), Enum.Font.GothamBlack, true, b
		l.TextColor3 = k == Eclipse.CHIFFRES and Color3.fromRGB(210, 52, 52) or Color3.new(1, 1, 1)
		a.chiffres[k] = { gui = b, texte = l }
	end
	affiches[m] = a
end
local ancre = piece()
ancre.Transparency = 1
local lumiere = Instance.new("PointLight")
lumiere.Color, lumiere.Range, lumiere.Brightness, lumiere.Shadows, lumiere.Parent = Eclipse.LUEUR, 60, 0, false, ancre

task.spawn(function()
	for i, nom in Eclipse.ORDRE do
		texte.Text = `Chargement {i}/{#Eclipse.ORDRE}`
		local c = charger(nom)
		if c then
			contenus[nom] = c
			for _, l in attente[nom] or {} do l.ImageContent = c end
		end
		task.wait()
	end
	for nom, autre in Eclipse.SECOURS do
		if not contenus[nom] and contenus[autre] then
			for _, l in attente[nom] or {} do l.ImageContent = contenus[autre] end
		end
	end
	joueur:SetAttribute("EclipsePrete", true)
end)

local couleurs = Instance.new("ColorCorrectionEffect")
couleurs.Name, couleurs.Enabled, couleurs.Parent = "EclipseCouleurs", false, Lighting

---------------------------------------------------------------- Lancement
local function viser(racine)
	local cam = Workspace.CurrentCamera
	local av = cam and cam.CFrame.LookVector or racine.CFrame.LookVector
	av = Vector3.new(av.X, 0, av.Z)
	av = av.Magnitude > 0.01 and av.Unit or Vector3.new(0, 0, -1)
	local params = RaycastParams.new()
	params.FilterType = Enum.RaycastFilterType.Exclude
	params.FilterDescendantsInstances = { racine.Parent, cibles, dossier }
	local point = racine.Position + av * Eclipse.PORTEE
	local r = Workspace:Raycast(point + Vector3.new(0, 30, 0), Vector3.new(0, -100, 0), params)
	local s = r and r.Position or Vector3.new(point.X, racine.Position.Y - 3, point.Z)
	return CFrame.lookAt(s, s + av), av, r
end

local function terminer()
	local c = enCours
	if not c then return end
	enCours = nil
	for _, q in plans do
		if q.vu then q.gui.Enabled, q.vu = false, false end
	end
	for _, liste in { billes, blocs } do
		for _, q in liste do
			if q.vu then q.piece.CFrame, q.vu = LOIN, false end
		end
	end
	lumiere.Brightness, couleurs.Enabled = 0, false
	for _, v in c.victimes do
		v.modele:PivotTo(v.depart)
		v.surbrillance:Destroy()
		local a = affiches[v.modele]
		a.vie.Size = UDim2.fromScale(1, 1)
		for _, q in a.chiffres do q.gui.Enabled = false end
	end
	if c.humanoide.Parent and not c.libre then c.humanoide.WalkSpeed, c.humanoide.AutoRotate = c.marche, true end
	Workspace.CurrentCamera.FieldOfView = c.fov
end

local function lancer()
	local perso = joueur.Character
	local racine = perso and perso:FindFirstChild("HumanoidRootPart")
	local hum = perso and perso:FindFirstChildOfClass("Humanoid")
	if enCours or not joueur:GetAttribute("EclipsePrete") or os.clock() < pret or not racine or not hum or hum.Health <= 0 then return end
	local sol, av, touchee = viser(racine)
	racine.CFrame = CFrame.lookAt(racine.Position, racine.Position + av)
	for _, q in blocs do -- les blocs prennent la matiere du sol vise
		q.piece.Material, q.piece.Color = touchee and touchee.Material or Enum.Material.Concrete, touchee and touchee.Instance.Color or Color3.fromRGB(150, 153, 160)
	end
	local victimes = {}
	for _, m in cibles:GetChildren() do
		local d = m:GetPivot()
		local p = sol:PointToObjectSpace(d.Position)
		p = Vector3.new(p.X, 0, p.Z)
		if p.Magnitude <= Eclipse.RAYON then
			local s = Instance.new("Highlight")
			s.FillColor, s.OutlineColor, s.FillTransparency, s.OutlineTransparency, s.Parent = Color3.new(1, 1, 1), Color3.new(1, 1, 1), 1, 1, m
			table.insert(victimes, { modele = m, depart = d, p0 = p, cote = p.X < 0 and -1 or 1, surbrillance = s })
		end
	end
	local moteurs = {}
	for _, m in perso:GetDescendants() do
		if m:IsA("Motor6D") then moteurs[m.Name] = m end
	end
	enCours = {
		t = 0, sol = sol, victimes = victimes, humanoide = hum, marche = hum.WalkSpeed, moteurs = moteurs,
		main = perso:FindFirstChild("RightHand") or perso:FindFirstChild("Right Arm") or racine, fov = Workspace.CurrentCamera.FieldOfView,
	}
	hum.WalkSpeed, hum.AutoRotate = 0, false
	pret = os.clock() + Reglages.Recharge / vitesse
end

---------------------------------------------------------------- Boucles
-- Poses : apres l'Animator, avant l'affichage. Sans effet sur un avatar R6.
RunService.PreSimulation:Connect(function()
	local c = enCours
	if not c or c.t > Eclipse.LIBRE + 0.3 then return end
	local k = 1 - math.clamp((c.t - Eclipse.LIBRE) / 0.3, 0, 1)
	for nom, cf in Eclipse.pose(c.t) do
		local m = c.moteurs[nom]
		if m and m.Parent then m.Transform = k < 1 and m.Transform:Lerp(cf, k) or cf end
	end
end)

RunService:BindToRenderStep("LamesEclipse", Enum.RenderPriority.Camera.Value + 1, function(dt)
	if joueur:GetAttribute("EclipsePrete") then
		local reste = math.max(pret - os.clock(), 0)
		jauge.Size = UDim2.fromScale(1 - math.clamp(reste * vitesse / Reglages.Recharge, 0, 1), 1)
		texte.Text = "V   Lames d'Eclipse" .. (vitesse < 1 and "  (ralenti)" or "")
	end
	local c = enCours
	if not c then return end
	c.t += math.min(dt, 1 / 15) * vitesse
	local t, cam = c.t, Workspace.CurrentCamera
	if t >= Eclipse.DUREE or not c.main.Parent then terminer() return end
	local etat, n = Eclipse.etat(t, c.sol, c.main.Position, cam.CFrame.Position, c.etat)
	c.etat = etat
	for i = 1, n do
		local e, q = etat[i], plans[i]
		if e.visible then
			q.piece.Size, q.piece.CFrame = Vector3.new(e.l, e.h, 0.05), e.cf
			if q.cellule ~= e.cellule then
				q.cellule = e.cellule
				q.image.Position = UDim2.fromOffset(-((e.cellule - 1) % q.d[1]) * q.d[3], -((e.cellule - 1) // q.d[1]) * q.d[4])
			end
			q.image.ImageTransparency, q.gui.Brightness = e.transp, e.eclat
			if q.teinte ~= e.teinte then q.teinte, q.image.ImageColor3 = e.teinte, Eclipse.TEINTES[e.teinte] end
			if not q.vu then q.gui.Enabled, q.vu = true, true end
		elseif q.vu then
			q.gui.Enabled, q.vu = false, false
		end
	end
	c.billes = Eclipse.billes(t, c.sol, c.main.Position, c.billes)
	c.blocs = Eclipse.blocs(t, c.sol, c.blocs)
	for liste, voulu in { [billes] = c.billes, [blocs] = c.blocs } do
		for i, q in liste do
			local e = voulu[i]
			if e.visible then
				q.piece.Size, q.piece.CFrame, q.vu = e.taille, e.cf, true
			elseif q.vu then
				q.piece.CFrame, q.vu = LOIN, false
			end
		end
	end
	for i, v in c.victimes do
		local d, bascule, tour, blanc = Eclipse.cible(v.p0, v.cote, t)
		v.modele:PivotTo(Eclipse.placer(c.sol, d, bascule, tour, v.depart.Rotation))
		v.surbrillance.FillTransparency, v.surbrillance.OutlineTransparency = 1 - blanc, 1 - blanc
		local a = affiches[v.modele]
		a.vie.Size = UDim2.fromScale(Eclipse.vie(t), 1)
		for k, q in a.chiffres do
			local txt, dec, taille, transp = Eclipse.chiffre(t, k, i)
			q.gui.Enabled = txt ~= nil
			if txt then
				q.gui.Size, q.gui.StudsOffsetWorldSpace = UDim2.fromScale(4 * taille, 1.5 * taille), dec + Vector3.new(0, 5, 0)
				q.texte.Text, q.texte.TextTransparency, q.texte.TextStrokeTransparency = txt, transp, 0.2 + 0.8 * transp
			end
		end
	end
	local pos, force = Eclipse.lumiere(t)
	ancre.CFrame, lumiere.Brightness = c.sol * CFrame.new(pos), 3.5 * force
	local lum, contraste, satur, teinte = Eclipse.correction(t)
	if not Reglages.ImageImpact then lum, contraste, satur = math.max(lum, -0.08), math.min(contraste, 0.3), math.max(satur, 0) end
	couleurs.Enabled, couleurs.Brightness, couleurs.Contrast, couleurs.Saturation, couleurs.TintColor = true, lum, contraste, satur, teinte
	if not c.libre and t > Eclipse.LIBRE then
		c.libre = true
		c.humanoide.WalkSpeed, c.humanoide.AutoRotate = c.marche, true
	end
	local dec, roulis, fov = Eclipse.camera(t)
	if Reglages.Secousses then cam.CFrame *= CFrame.new(dec) * CFrame.Angles(0, 0, roulis) end
	cam.FieldOfView = c.fov + fov
end)

joueur.CharacterRemoving:Connect(terminer)
bouton.Activated:Connect(lancer)
UserInputService.InputBegan:Connect(function(e, pris)
	if pris then return end
	if e.KeyCode == Enum.KeyCode.V then lancer() elseif e.KeyCode == Enum.KeyCode.X and not enCours then vitesse = vitesse == 1 and 0.3 or 1 end
end)
