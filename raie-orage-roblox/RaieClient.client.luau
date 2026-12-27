--!nocheck
-- RAIE D'ORAGE, prototype local. Touche V ou bouton a l'ecran ; X = ralenti.
-- Tout se passe chez le joueur : ni degats, ni validation serveur pour l'instant.
local Players = game:GetService("Players")
local RunService = game:GetService("RunService")
local UserInputService = game:GetService("UserInputService")
local AssetService = game:GetService("AssetService")
local Lighting = game:GetService("Lighting")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local Workspace = game:GetService("Workspace")

local dossierRaie = ReplicatedStorage:WaitForChild("RaieOrage")
local Raie = require(dossierRaie:WaitForChild("RaieTimeline"))
local Images = require(dossierRaie:WaitForChild("Images"))
local Reglages = require(dossierRaie:WaitForChild("Reglages"))
local donnees = dossierRaie:WaitForChild("Planches")
local joueur = Players.LocalPlayer
local cibles = Workspace:WaitForChild("Cibles")
local vitesse, enCours, pret = 1, nil, 0

---------------------------------------------------------------- Interface
local ecran = Instance.new("ScreenGui")
ecran.Name, ecran.ResetOnSpawn, ecran.IgnoreGuiInset, ecran.DisplayOrder = "RaieEcran", false, true, 5
ecran.Parent = joueur:WaitForChild("PlayerGui")
local bouton = Instance.new("TextButton")
bouton.AnchorPoint, bouton.Position, bouton.Size = Vector2.new(0.5, 1), UDim2.new(0.5, 0, 1, -18), UDim2.fromOffset(230, 44)
bouton.BackgroundColor3, bouton.BackgroundTransparency, bouton.Text, bouton.AutoButtonColor = Color3.fromRGB(13, 6, 40), 0.25, "", true
bouton.Parent = ecran
local coin = Instance.new("UICorner"); coin.CornerRadius, coin.Parent = UDim.new(0, 8), bouton
local bord = Instance.new("UIStroke"); bord.Color, bord.Thickness, bord.Parent = Color3.fromRGB(47, 208, 255), 2, bouton
local jauge = Instance.new("Frame")
jauge.BackgroundColor3, jauge.BackgroundTransparency, jauge.BorderSizePixel, jauge.Size, jauge.Parent = Color3.fromRGB(47, 120, 220), 0.45, 0, UDim2.fromScale(1, 1), bouton
local coin2 = coin:Clone(); coin2.Parent = jauge
local texte = Instance.new("TextLabel")
texte.BackgroundTransparency, texte.Size, texte.Font, texte.TextSize, texte.TextColor3, texte.ZIndex = 1, UDim2.fromScale(1, 1), Enum.Font.GothamBold, 18, Color3.new(1, 1, 1), 2
texte.Text, texte.Parent = "Chargement...", bouton
local cadre = Instance.new("Frame") -- lignes de vitesse et image d'impact
cadre.Size, cadre.BackgroundTransparency, cadre.ClipsDescendants, cadre.Visible, cadre.ZIndex, cadre.Parent = UDim2.fromScale(1, 1), 1, true, false, 0, ecran
local plein = Instance.new("ImageLabel")
plein.Size, plein.BackgroundTransparency, plein.Parent = UDim2.fromScale(1, 2), 1, cadre

---------------------------------------------------------------- Images
local contenus, attente = {}, {}
local gardees = {} -- references aux EditableImage
local function poser(label, nom)
	if contenus[nom] then label.ImageContent = contenus[nom] else attente[nom] = attente[nom] or {}; table.insert(attente[nom], label) end
end
local function charger(nom)
	local id = Reglages.Images[nom]
	if id and id ~= 0 then return Content.fromUri("rbxassetid://" .. id) end
	local d = Raie.PLANCHES[nom]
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
	warn("[Raie] image non creee :", nom, "- memoire pleine, ou API Mesh / Image non autorisee dans les reglages du jeu.")
	return nil
end

---------------------------------------------------------------- Plans et cailloux reutilises
local dossier = Instance.new("Folder")
dossier.Name, dossier.Parent = "RaieEffets", Workspace
local LOIN = CFrame.new(0, -400, 0)
local function piece()
	local p = Instance.new("Part")
	p.Anchored, p.CanCollide, p.CanQuery, p.CanTouch, p.CastShadow = true, false, false, false, false
	p.TopSurface, p.BottomSurface, p.CFrame = Enum.SurfaceType.Smooth, Enum.SurfaceType.Smooth, LOIN
	p.Parent = dossier
	return p
end
local plans, cailloux = {}, {}
do
	local etat, n = Raie.etat(0, true, CFrame.new(), Vector3.zero, Vector3.new(0, 5, 50))
	for i = 1, n do
		local nom = etat[i].feuille
		local d = Raie.PLANCHES[nom]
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
	for i = 1, Raie.NB_CAILLOUX do
		local p = piece()
		p.Material, p.Color, p.Transparency = Enum.Material.Slate, i % 3 == 0 and Color3.fromRGB(184, 178, 230) or Color3.fromRGB(127, 121, 184), 0
		cailloux[i] = p
	end
end
local ancre = piece()
ancre.Transparency = 1
local lumiere = Instance.new("PointLight")
lumiere.Color, lumiere.Range, lumiere.Brightness, lumiere.Shadows, lumiere.Parent = Color3.fromRGB(90, 200, 255), 60, 0, false, ancre

task.spawn(function()
	poser(plein, "ecran")
	for i, nom in Raie.ORDRE do
		texte.Text = `Chargement {i}/{#Raie.ORDRE}`
		local c = charger(nom)
		if c then
			contenus[nom] = c
			for _, l in attente[nom] or {} do l.ImageContent = c end
		end
		task.wait()
	end
	joueur:SetAttribute("RaiePrete", true)
end)

---------------------------------------------------------------- Lancement
local ambiance = { Lighting.Ambient, Lighting.OutdoorAmbient, Lighting.Brightness }
local function viser(racine)
	local cam = Workspace.CurrentCamera
	local av = cam and cam.CFrame.LookVector or racine.CFrame.LookVector
	av = Vector3.new(av.X, 0, av.Z)
	av = av.Magnitude > 0.01 and av.Unit or Vector3.new(0, 0, -1)
	local params = RaycastParams.new()
	params.FilterType = Enum.RaycastFilterType.Exclude
	params.FilterDescendantsInstances = { racine.Parent, cibles, dossier }
	local point = racine.Position + av * Raie.PORTEE
	local r = Workspace:Raycast(point + Vector3.new(0, 30, 0), Vector3.new(0, -100, 0), params)
	local s = r and r.Position or Vector3.new(point.X, racine.Position.Y - 3, point.Z)
	return CFrame.lookAt(s, s + av), av
end

local function terminer()
	local c = enCours
	if not c then return end
	enCours = nil
	for _, q in plans do
		if q.vu then q.gui.Enabled, q.vu = false, false end
	end
	for _, p in cailloux do p.CFrame = LOIN end
	lumiere.Brightness, cadre.Visible = 0, false
	Lighting.Ambient, Lighting.OutdoorAmbient, Lighting.Brightness = ambiance[1], ambiance[2], ambiance[3]
	for _, v in c.victimes do
		v.modele:PivotTo(v.depart)
		v.surbrillance:Destroy()
	end
	if c.humanoide.Parent and not c.libre then c.humanoide.WalkSpeed, c.humanoide.AutoRotate = c.marche, true end
	Workspace.CurrentCamera.FieldOfView = c.fov
end

local function lancer()
	local perso = joueur.Character
	local racine = perso and perso:FindFirstChild("HumanoidRootPart")
	local hum = perso and perso:FindFirstChildOfClass("Humanoid")
	if enCours or not joueur:GetAttribute("RaiePrete") or os.clock() < pret or not racine or not hum or hum.Health <= 0 then return end
	local sol, av = viser(racine)
	racine.CFrame = CFrame.lookAt(racine.Position, racine.Position + av)
	local victimes = {}
	for _, m in cibles:GetChildren() do
		local d = m:GetPivot()
		local p = sol:PointToObjectSpace(d.Position)
		p = Vector3.new(p.X, 0, p.Z)
		if p.Magnitude <= Raie.RAYON then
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
		t = 0, sol = sol, touche = #victimes > 0, victimes = victimes, humanoide = hum, marche = hum.WalkSpeed, moteurs = moteurs,
		main = perso:FindFirstChild("RightHand") or perso:FindFirstChild("Right Arm") or racine, fov = Workspace.CurrentCamera.FieldOfView,
	}
	hum.WalkSpeed, hum.AutoRotate = 0, false
	pret = os.clock() + Reglages.Recharge / vitesse
end

---------------------------------------------------------------- Boucles
-- Poses : apres l'Animator, avant l'affichage. Sans effet sur un avatar R6.
RunService.PreSimulation:Connect(function()
	local c = enCours
	if not c or c.t > Raie.LIBRE[c.touche] + 0.3 then return end
	local k = 1 - math.clamp((c.t - Raie.LIBRE[c.touche]) / 0.3, 0, 1)
	for nom, cf in Raie.pose(c.t, c.touche) do
		local m = c.moteurs[nom]
		if m and m.Parent then m.Transform = k < 1 and m.Transform:Lerp(cf, k) or cf end
	end
end)

RunService:BindToRenderStep("RaieOrage", Enum.RenderPriority.Camera.Value + 1, function(dt)
	if joueur:GetAttribute("RaiePrete") then
		local reste = math.max(pret - os.clock(), 0)
		jauge.Size = UDim2.fromScale(1 - math.clamp(reste * vitesse / Reglages.Recharge, 0, 1), 1)
		texte.Text = "V   Raie d'Orage" .. (vitesse < 1 and "  (ralenti)" or "")
	end
	local c = enCours
	if not c then return end
	c.t += math.min(dt, 1 / 15) * vitesse
	local t, cam = c.t, Workspace.CurrentCamera
	if t >= Raie.DUREE or not c.main.Parent then terminer() return end
	local etat, n = Raie.etat(t, c.touche, c.sol, c.main.Position, cam.CFrame.Position, c.etat)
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
			if not q.vu then q.gui.Enabled, q.vu = true, true end
		elseif q.vu then
			q.gui.Enabled, q.vu = false, false
		end
	end
	for i, p in cailloux do
		local cf, s = Raie.caillou(i, t, c.touche, c.sol)
		if cf then p.Size, p.CFrame = s, cf else p.CFrame = LOIN end
	end
	for _, v in c.victimes do
		local d, bascule, tour, blanc = Raie.cible(v.p0, v.cote, t, true)
		v.modele:PivotTo(Raie.placer(c.sol, d, bascule, tour, v.depart.Rotation))
		v.surbrillance.FillTransparency, v.surbrillance.OutlineTransparency = 1 - blanc, 1 - blanc
	end
	local pos, force = Raie.lumiere(t, c.touche)
	ancre.CFrame, lumiere.Brightness = c.sol * CFrame.new(pos), 3.5 * force
	local nuit = Raie.nuit(t, c.touche)
	Lighting.Ambient, Lighting.OutdoorAmbient = ambiance[1]:Lerp(Color3.new(), nuit), ambiance[2]:Lerp(Color3.new(), nuit)
	Lighting.Brightness = ambiance[3] * (1 - nuit)
	if not c.libre and t > Raie.LIBRE[c.touche] then
		c.libre = true
		c.humanoide.WalkSpeed, c.humanoide.AutoRotate = c.marche, true
	end
	local cel, tr = Raie.ecran(t, c.touche)
	if cel == 2 and not Reglages.ImageImpact then cel = nil end
	cadre.Visible = cel ~= nil
	if cel then plein.Position, plein.ImageTransparency = UDim2.fromScale(0, 1 - cel), tr end
	local dec, roulis, fov = Raie.camera(t, c.touche)
	if Reglages.Secousses then cam.CFrame *= CFrame.new(dec) * CFrame.Angles(0, 0, roulis) end
	cam.FieldOfView = c.fov + fov
end)

joueur.CharacterRemoving:Connect(terminer)
bouton.Activated:Connect(lancer)
UserInputService.InputBegan:Connect(function(e, pris)
	if pris then return end
	if e.KeyCode == Enum.KeyCode.V then lancer() elseif e.KeyCode == Enum.KeyCode.X and not enCours then vitesse = vitesse == 1 and 0.3 or 1 end
end)
