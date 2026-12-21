-- place_test.luau (Lune) : fabrique une place de test complète (.rbxl) à partir du fichier exporté, sans Studio.
--   lune run place_test.luau <Armures.rbxmx ou .rbxm> <VitrineArmures.rbxl> [dossier scripts du skill]
-- Contenu : sol en Slate, point d'apparition, éclairage Future, le dossier des gabarits et ArmurePose dans
-- ReplicatedStorage, la vitrine (un mannequin par armure, allées de niveaux) dans ServerScriptService, le menu
-- d'essayage (touche M, un bouton par niveau) et les animations dans StarterPlayerScripts, trois ambiances.
-- On ouvre le .rbxl dans Studio (ou on le publie) et on lance Play : rien à ranger à la main.
local fs = require("@lune/fs")
local roblox = require("@lune/roblox")
local process = require("@lune/process")
local Instance, Vector3, CFrame, Color3, Enum = roblox.Instance, roblox.Vector3, roblox.CFrame, roblox.Color3, roblox.Enum

local entree, sortie = process.args[1], process.args[2]
assert(entree and sortie, "usage : lune run place_test.luau Armures.rbxm VitrineArmures.rbxl")
-- les sources de la place sont dans scripts/place : lancer depuis le dossier scripts du skill, ou donner ce dossier
-- en troisième argument
local function lire(nom: string): string
	for _, d in { process.args[3] or ".", ".", "scripts" } do
		local p = d .. "/place/" .. nom
		if fs.isFile(p) then
			return fs.readFile(p)
		end
	end
	error("introuvable : place/" .. nom .. " (lancer depuis le dossier scripts du skill)")
end

local jeu = Instance.new("DataModel")
local RS = jeu:GetService("ReplicatedStorage")
local monde = jeu:GetService("Workspace")

local dossier, module, animations
for _, r in roblox.deserializeModel(fs.readFile(entree)) do
	if r:IsA("Folder") then
		dossier = r
	elseif r:IsA("ModuleScript") and r.Name == "ArmurePose" then
		module = r
	elseif r:IsA("LocalScript") then
		animations = r
	end
end
assert(dossier and module, "le fichier doit contenir le dossier des gabarits et le ModuleScript ArmurePose")
dossier:SetAttribute("GabaritsArmures", true)
dossier.Parent = RS
module.Parent = RS

local function script(classe: string, nom: string, source: string, parent: Instance)
	local s = Instance.new(classe)
	s.Name = nom
	s.Source = source
	s.Parent = parent
	return s
end
script("ModuleScript", "Ambiances", lire("Ambiances.luau"), RS)
script("Script", "Vitrine", lire("Vitrine.server.luau"), jeu:GetService("ServerScriptService"))
local sps = jeu:GetService("StarterPlayer"):FindFirstChildOfClass("StarterPlayerScripts") or Instance.new("StarterPlayerScripts")
sps.Parent = jeu:GetService("StarterPlayer")
script("LocalScript", "Menu", lire("Menu.client.luau"), sps)
if animations then
	animations.Parent = sps
else
	script("LocalScript", "ArmureAnimations", 'require(game:GetService("ReplicatedStorage"):WaitForChild("ArmurePose")).demarrerAnimations()', sps)
end

-- sol sombre et mat (Slate : pas de reflet blanc), point d'apparition face à la vitrine (qui est vers -Z)
local sol = Instance.new("Part")
sol.Name = "Sol"
sol.Anchored = true
sol.Size = Vector3.new(400, 1, 400)
sol.CFrame = CFrame.new(0, -0.5, -80)
sol.Color = Color3.fromRGB(52, 50, 58)
sol.Material = Enum.Material.Slate
sol.TopSurface = Enum.SurfaceType.Smooth
sol.Parent = monde
local spawn = Instance.new("SpawnLocation")
spawn.Name = "Apparition"
spawn.Anchored = true
spawn.Size = Vector3.new(8, 0.4, 8)
spawn.CFrame = CFrame.new(0, 0.2, 10) * CFrame.Angles(0, math.pi, 0)
spawn.Color = Color3.fromRGB(60, 56, 66)
spawn.Material = Enum.Material.Slate
spawn.Parent = monde

-- éclairage proche des aperçus ; le script Vitrine règle ensuite le soleil (ambiance « Atelier »)
local L = jeu:GetService("Lighting")
pcall(function()
	L.Technology = Enum.Technology.Future
end)
L.Brightness = 3
L.ClockTime = 14
L.Ambient = Color3.fromRGB(92, 94, 108)
L.OutdoorAmbient = Color3.fromRGB(140, 142, 156)

fs.writeFile(sortie, roblox.serializePlace(jeu))
local n = 0
for _, g in dossier:GetChildren() do
	if g:IsA("Model") then
		n += 1
	end
end
print(string.format("ok %s : %d armure(s), %.2f Mo", sortie, n, #fs.readFile(sortie) / 1e6))
