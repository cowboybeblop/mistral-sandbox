--!nonstrict
-- MenuCent (StarterPlayerScripts) : menu des 100 armures. Touche N ou bouton « 100 armures ».
local Players = game:GetService("Players")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local UserInputService = game:GetService("UserInputService")
local CA = require(ReplicatedStorage:WaitForChild("CentArmures"))
local remote = ReplicatedStorage:WaitForChild("EssayerCent")
local ancien = ReplicatedStorage:WaitForChild("EssayerArmure", 10)
local joueur = Players.LocalPlayer
local BLANC, NOIR, OR = Color3.new(1, 1, 1), Color3.new(0, 0, 0), Color3.fromRGB(255, 220, 150)

local gui = Instance.new("ScreenGui")
gui.Name, gui.ResetOnSpawn = "MenuCent", false
gui.Parent = joueur:WaitForChild("PlayerGui")

local function bouton(parent: Instance, texte: string, taille: UDim2, couleur: Color3, action: () -> ()): TextButton
	local b = Instance.new("TextButton")
	b.Size, b.BackgroundColor3, b.TextColor3, b.Font, b.TextSize, b.Text = taille, couleur, BLANC, Enum.Font.GothamBold, 13, texte
	b.TextTruncate = Enum.TextTruncate.AtEnd
	b.Parent = parent
	Instance.new("UICorner").Parent = b
	b.Activated:Connect(action)
	return b
end
local function rangee(parent: Instance, h: number, ordre: number): Frame
	local f = Instance.new("Frame")
	f.Size, f.BackgroundTransparency, f.LayoutOrder = UDim2.new(1, 0, 0, h), 1, ordre
	f.Parent = parent
	local l = Instance.new("UIListLayout")
	l.FillDirection, l.Padding, l.VerticalAlignment, l.SortOrder = Enum.FillDirection.Horizontal, UDim.new(0, 4), Enum.VerticalAlignment.Center, Enum.SortOrder.LayoutOrder
	l.Parent = f
	return f
end
local function etiquette(parent: Instance, texte: string, taille: UDim2, couleur: Color3, corps: number): TextLabel
	local t = Instance.new("TextLabel")
	t.Size, t.BackgroundTransparency, t.Text, t.TextColor3, t.Font, t.TextSize = taille, 1, texte, couleur, Enum.Font.GothamBold, corps
	t.TextXAlignment, t.TextTruncate = Enum.TextXAlignment.Left, Enum.TextTruncate.AtEnd
	t.Parent = parent
	return t
end

local panneau = Instance.new("Frame")
panneau.AnchorPoint, panneau.Position, panneau.Size = Vector2.new(1, 0), UDim2.new(1, -12, 0, 104), UDim2.new(0, 372, 1, -120)
panneau.BackgroundColor3, panneau.BackgroundTransparency = Color3.fromRGB(20, 19, 26), 0.08
panneau.Parent = gui
Instance.new("UICorner").Parent = panneau
local bascule = bouton(gui, "100 armures (N)", UDim2.fromOffset(150, 36), Color3.fromRGB(30, 28, 36), function()
	panneau.Visible = not panneau.Visible
end)
bascule.AnchorPoint, bascule.Position, bascule.TextColor3 = Vector2.new(1, 0), UDim2.new(1, -12, 0, 60), OR
UserInputService.InputBegan:Connect(function(e, traite)
	if not traite and e.KeyCode == Enum.KeyCode.N then
		panneau.Visible = not panneau.Visible
	end
end)

local liste = Instance.new("ScrollingFrame")
liste.Size, liste.Position, liste.BackgroundTransparency, liste.BorderSizePixel = UDim2.new(1, -16, 1, -16), UDim2.fromOffset(8, 8), 1, 0
liste.ScrollBarThickness, liste.AutomaticCanvasSize, liste.CanvasSize = 6, Enum.AutomaticSize.Y, UDim2.new()
liste.Parent = panneau
local pile = Instance.new("UIListLayout")
pile.Padding, pile.SortOrder = UDim.new(0, 5), Enum.SortOrder.LayoutOrder
pile.Parent = liste
local marge = Instance.new("UIPadding")
marge.PaddingRight = UDim.new(0, 10)
marge.Parent = liste

local choisie, niveauVitrine, casque, porte = CA.COLLECTIONS[1], 5, true, nil :: any
local montrer: () -> ()

local function essayer(col, a, niveau: number)
	porte = { col = col, a = a, niveau = niveau }
	if ancien then
		(ancien :: RemoteEvent):FireServer({ type = "retirer" }) -- l'ancien menu oublie son armure
	end
	remote:FireServer({ type = "essayer", collection = col.id, id = a.id, niveau = niveau, casque = casque })
end
local function vitrine()
	remote:FireServer({ type = "vitrine", collection = choisie.id, niveau = niveauVitrine })
end

-- réglages
local r1 = rangee(liste, 30, 1)
local bCasque
bCasque = bouton(r1, "Casque : oui", UDim2.new(0.5, -2, 1, 0), Color3.fromRGB(64, 84, 120), function()
	casque = not casque
	bCasque.Text = if casque then "Casque : oui" else "Casque : non"
	if porte then
		essayer(porte.col, porte.a, porte.niveau)
	end
end)
bouton(r1, "Retirer l'armure", UDim2.new(0.5, -2, 1, 0), Color3.fromRGB(80, 70, 76), function()
	porte = nil
	remote:FireServer({ type = "retirer" })
end)
local r2 = rangee(liste, 30, 2)
etiquette(r2, "Niveau de la vitrine", UDim2.new(1, -172, 1, 0), OR, 13)
local bNiv = {}
for L = 1, 5 do
	bNiv[L] = bouton(r2, tostring(L), UDim2.fromOffset(30, 28), NOIR, function()
		niveauVitrine = L
		vitrine()
		montrer()
	end)
end

-- collections : deux colonnes
local bCol = {}
for i = 1, #CA.COLLECTIONS, 2 do
	local r = rangee(liste, 30, 2 + i)
	for k = i, math.min(i + 1, #CA.COLLECTIONS) do
		local c = CA.COLLECTIONS[k]
		bCol[c.id] = bouton(r, c.titre, UDim2.new(0.5, -2, 1, 0), NOIR, function()
			choisie = c
			vitrine()
			montrer()
		end)
	end
end

-- les dix armures de la collection choisie : nom (clic = voir ses 5 niveaux dans la vitrine) + niveaux 1 à 5 à porter
etiquette(rangee(liste, 24, 20), "Nom : voir ses 5 niveaux · 1 à 5 : la porter", UDim2.fromScale(1, 1), Color3.fromRGB(180, 186, 204), 12)
local lignes = {}
for i = 1, 10 do
	local r = rangee(liste, 32, 20 + i)
	local ligne = { niv = {} }
	ligne.nom = bouton(r, "", UDim2.new(1, -172, 1, 0), NOIR, function()
		remote:FireServer({ type = "progression", collection = choisie.id, id = choisie.armures[i].id })
	end)
	for L = 1, 5 do
		ligne.niv[L] = bouton(r, tostring(L), UDim2.fromOffset(30, 28), NOIR, function()
			essayer(choisie, choisie.armures[i], L)
		end)
	end
	lignes[i] = ligne
end

montrer = function()
	for _, c in CA.COLLECTIONS do
		bCol[c.id].BackgroundColor3 = c.couleur:Lerp(NOIR, if c == choisie then 0.35 else 0.75)
	end
	for L = 1, 5 do
		bNiv[L].BackgroundColor3 = if L == niveauVitrine then Color3.fromRGB(190, 140, 60) else Color3.fromRGB(56, 52, 64)
	end
	for i, a in choisie.armures do
		lignes[i].nom.Text = a.nom
		lignes[i].nom.BackgroundColor3 = choisie.couleur:Lerp(NOIR, 0.72)
		for L = 1, 5 do
			lignes[i].niv[L].BackgroundColor3 = choisie.couleur:Lerp(NOIR, 0.72 - L * 0.08)
		end
	end
end
montrer()

-- l'ancien menu (touche M) commence fermé pour laisser la place
task.spawn(function()
	local m = joueur.PlayerGui:WaitForChild("MenuArmures", 10)
	local f = m and m:FindFirstChildOfClass("Frame")
	if f then
		f.Visible = false
	end
end)
