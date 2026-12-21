--!nonstrict
-- Menu (StarterPlayerScripts) : essayer les armures sur son personnage. Touche M ou bouton « Armures ».
-- Une ligne par armure : son nom (niveau le plus haut), puis un bouton par niveau si elle en a plusieurs.
-- Bouton « Ambiance » : Atelier (comme les aperçus) → Crépuscule → Nuit, pour toi seul.
local Players = game:GetService("Players")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local UserInputService = game:GetService("UserInputService")
local Lighting = game:GetService("Lighting")

local remote = ReplicatedStorage:WaitForChild("EssayerArmure")
local Ambiances = require(ReplicatedStorage:WaitForChild("Ambiances"))
local joueur = Players.LocalPlayer

local gabarits: Folder
repeat
	for _, d in ReplicatedStorage:GetChildren() do
		if d:IsA("Folder") and d:GetAttribute("GabaritsArmures") and d:GetAttribute("Pret") then
			gabarits = d
		end
	end
	if not gabarits then
		task.wait(0.5)
	end
until gabarits

local gui = Instance.new("ScreenGui")
gui.Name = "MenuArmures"
gui.ResetOnSpawn = false
gui.Parent = joueur:WaitForChild("PlayerGui")

local function bouton(parent: Instance, texte: string, taille: UDim2, couleur: Color3, action: () -> ()): TextButton
	local b = Instance.new("TextButton")
	b.Size = taille
	b.BackgroundColor3 = couleur
	b.TextColor3 = Color3.fromRGB(255, 240, 215)
	b.Font = Enum.Font.GothamBold
	b.TextSize = 14
	b.TextTruncate = Enum.TextTruncate.AtEnd
	b.Text = texte
	b.Parent = parent
	Instance.new("UICorner").Parent = b
	b.Activated:Connect(action)
	return b
end

local SOMBRE = Color3.fromRGB(30, 28, 36)
local panneau = Instance.new("Frame")
panneau.Size = UDim2.new(0, 340, 1, -120)
panneau.Position = UDim2.fromOffset(12, 104)
panneau.BackgroundColor3 = Color3.fromRGB(20, 19, 26)
panneau.BackgroundTransparency = 0.1
panneau.Visible = false
panneau.Parent = gui
Instance.new("UICorner").Parent = panneau

local function basculer()
	panneau.Visible = not panneau.Visible
end
local bascule = bouton(gui, "Armures (M)", UDim2.fromOffset(130, 36), SOMBRE, basculer)
bascule.Position = UDim2.fromOffset(12, 60)

local ambiance
ambiance = bouton(gui, "", UDim2.fromOffset(190, 36), SOMBRE, function()
	local n = Lighting:GetAttribute("Ambiance") or "Atelier"
	local i = table.find(Ambiances.ORDRE, n) or 1
	Ambiances.appliquer(Ambiances.ORDRE[i % #Ambiances.ORDRE + 1])
end)
ambiance.Position = UDim2.fromOffset(150, 60)
local function texteAmbiance()
	local n = Lighting:GetAttribute("Ambiance") or "Atelier"
	ambiance.Text = "Ambiance : " .. (Ambiances.NOMS[n] or n)
end
texteAmbiance()
Lighting:GetAttributeChangedSignal("Ambiance"):Connect(texteAmbiance)

local liste = Instance.new("ScrollingFrame")
liste.Size = UDim2.new(1, -16, 1, -16)
liste.Position = UDim2.fromOffset(8, 8)
liste.BackgroundTransparency = 1
liste.ScrollBarThickness = 6
liste.AutomaticCanvasSize = Enum.AutomaticSize.Y
liste.CanvasSize = UDim2.new()
liste.Parent = panneau
local layout = Instance.new("UIListLayout")
layout.Padding = UDim.new(0, 6)
layout.SortOrder = Enum.SortOrder.Name
layout.Parent = liste

local function essayer(nom: string?, niveau: number?)
	remote:FireServer(nom, niveau)
end

local retirer = bouton(liste, "Retirer l'armure", UDim2.new(1, -10, 0, 30), Color3.fromRGB(70, 40, 44), function()
	essayer(nil)
end)
retirer.Name = "0"

local noms = {}
for _, g in gabarits:GetChildren() do
	if g:IsA("Model") then
		table.insert(noms, g.Name)
	end
end
table.sort(noms)
for i, nom in noms do
	local max = gabarits[nom]:GetAttribute("NiveauMax") or 1
	local ligne = Instance.new("Frame")
	ligne.Name = string.format("%03d", i)
	ligne.BackgroundTransparency = 1
	ligne.Size = UDim2.new(1, -10, 0, if max > 1 then 62 else 30)
	ligne.Parent = liste
	local titre = bouton(ligne, (string.gsub(string.gsub(nom, "^Armure_", ""), "_", " ")), UDim2.new(1, 0, 0, 30), Color3.fromRGB(60, 46, 30), function()
		essayer(nom, max)
	end)
	titre.TextXAlignment = Enum.TextXAlignment.Left
	if max > 1 then
		local l = math.min(44, math.floor(320 / max) - 4)
		for n = 1, max do
			local b = bouton(ligne, tostring(n), UDim2.fromOffset(l, 26), SOMBRE, function()
				essayer(nom, n)
			end)
			b.Position = UDim2.fromOffset((n - 1) * (l + 4), 34)
		end
	end
end

UserInputService.InputBegan:Connect(function(entree, traite)
	if not traite and entree.KeyCode == Enum.KeyCode.M then
		basculer()
	end
end)
