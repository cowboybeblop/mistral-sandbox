-- Execute le vrai EclipseClient avec des services factices : attrape les erreurs d'execution, pas les differences de rendu.
local fs = require("@lune/fs")
local luau = require("@lune/luau")
local rbx = require("@lune/roblox")
local X = require("./commun")
local CFrame, Vector3, Color3 = rbx.CFrame, rbx.Vector3, rbx.Color3
local G = X.charger("EclipseTimeline.luau")
local Images = luau.load(luau.compile(fs.readFile("Images.luau")), { injectGlobals = true })()
local Reglages = luau.load(luau.compile(fs.readFile("Reglages.luau")))()
local horloge = 100
local function signal() local s = { f = {} }; function s:Connect(f) table.insert(self.f, f) end; function s:tirer(...) for _, f in self.f do f(...) end end; return s end
local M = {}; M.__index = M
local function objet(c, t) t = t or {}; t.ClassName, t.enfants, t.attr = c, t.enfants or {}, t.attr or {}; return setmetatable(t, M) end
function M:FindFirstChild(n) for _, e in self.enfants do if e.Name == n then return e end end end
function M:WaitForChild(n) return assert(self:FindFirstChild(n), n) end
function M:FindFirstChildOfClass(n) for _, e in self.enfants do if e.ClassName == n then return e end end end
function M:GetChildren() return self.enfants end
M.GetDescendants = M.GetChildren
function M:IsA(n) return self.ClassName == n end
function M:GetPivot() return self.CFrame end
function M:PivotTo(c) self.CFrame = c end
function M:Clone() return objet(self.ClassName) end
function M:Destroy() end
function M:GetAttribute(n) return self.attr[n] end
function M:SetAttribute(n, v) self.attr[n] = v end
local function essai(nomEssai, avecCible, imagesOk, r6)
	local function corps(n, p) return objet("Part", { Name = n, Position = p, CFrame = CFrame.new(p) }) end
	local racine, main = corps("HumanoidRootPart", Vector3.new(0, 3, 32)), corps(r6 and "Right Arm" or "RightHand", Vector3.new(1.5, 2, 32))
	local hum = objet("Humanoid", { Health = 100, WalkSpeed = 16, AutoRotate = true })
	local perso = objet("Model", { enfants = { racine, main, hum } })
	for _, e in { racine, main, hum } do e.Parent = perso end
	if not r6 then for _, n in { "Root", "Waist", "Neck", "RightShoulder", "RightElbow", "LeftKnee", "LeftAnkle" } do table.insert(perso.enfants, objet("Motor6D", { Name = n, Parent = perso, Transform = CFrame.new() })) end end
	local depart = CFrame.new(avecCible and -3 or 60, 0, 1)
	local cible = objet("Model", { CFrame = depart })
	local rendu, sim, entree, clics = nil, signal(), signal(), {}
	local cam = { CFrame = CFrame.lookAt(Vector3.new(4, 9, 50), Vector3.new(4, 8, 0)), FieldOfView = 70 }
	local W = objet("Workspace", { enfants = { objet("Folder", { Name = "Cibles", enfants = { cible } }) }, CurrentCamera = cam })
	function W:Raycast(o) return { Position = Vector3.new(o.X, 0, o.Z), Material = rbx.Enum.Material.Concrete, Instance = { Color = Color3.new(0.5, 0.5, 0.5) } } end
	local pl = objet("Folder", { Name = "Planches" })
	for nom in G.PLANCHES do
		local txt, f, k = fs.readFile(`planches/{nom}.b64`), objet("Folder", { Name = nom }), 0
		for i = 1, #txt, 180000 do k += 1; table.insert(f.enfants, objet("StringValue", { Name = tostring(k), Value = txt:sub(i, i + 179999) })) end
		f.attr.Bouts = k; table.insert(pl.enfants, f)
	end
	local mods, n1 = {}, 0
	local function module(n, v) local o = objet("ModuleScript", { Name = n }); mods[o] = v; return o end
	local joueur = objet("Player", { Character = perso, CharacterRemoving = signal(), enfants = { objet("PlayerGui", { Name = "PlayerGui" }) } })
	local L = { Ambient = Color3.new(0.4, 0.4, 0.6), OutdoorAmbient = Color3.new(0.5, 0.5, 0.7), Brightness = 1.5 }
	local services = {
		Players = { LocalPlayer = joueur }, Workspace = W, Lighting = L, UserInputService = { InputBegan = entree },
		RunService = { PreSimulation = sim, BindToRenderStep = function(_, _, _, f) rendu = f end },
		AssetService = { CreateEditableImage = function(_, o) n1 += 1; if not imagesOk or (imagesOk == 6 and n1 > 6) then if imagesOk then return nil end; error("budget") end; return { WritePixelsBuffer = function(_, _, t, b) assert(buffer.len(b) == t.X * t.Y * 4) end } end },
		ReplicatedStorage = objet("RS", { enfants = { objet("Folder", { Name = "LamesEclipse", enfants = { module("EclipseTimeline", G), module("Images", Images), module("Reglages", Reglages), pl } }) } }),
	}
	local guis, bulles, vus, alertes, corr = {}, {}, 0, 0, nil
	local env = { CFrame = CFrame, Vector3 = Vector3, Vector2 = rbx.Vector2, Color3 = Color3, UDim = rbx.UDim, UDim2 = rbx.UDim2, Enum = setmetatable({}, { __index = function(_, k) if k == "SurfaceGuiSizingMode" then return { FixedSize = 1 } end; return rbx.Enum[k] end }),
		game = { GetService = function(_, n) return assert(services[n], n) end }, warn = function() alertes += 1 end,
		Content = { fromObject = function(o) return { o } end, fromUri = function(u) return { u } end },
		Instance = { new = function(c) local o = objet(c); if c == "SurfaceGui" then table.insert(guis, o) elseif c == "BillboardGui" then table.insert(bulles, o) elseif c == "ColorCorrectionEffect" then corr = o elseif c == "TextButton" then o.Activated = signal(); clics.b = o end; return o end },
		RaycastParams = { new = function() return {} end }, task = { spawn = function(f) f() end, wait = function() end },
		require = function(m) return assert(mods[m]) end, os = { clock = function() return horloge end } }
	luau.load(luau.compile(fs.readFile("EclipseClient.client.luau")), { environment = env, injectGlobals = true })()
	local maxi = 0
	for tour = 1, 3 do
		if tour == 2 then clics.b.Activated:tirer() elseif tour == 1 then entree:tirer({ KeyCode = rbx.Enum.KeyCode.V }, false) else entree:tirer({ KeyCode = rbx.Enum.KeyCode.X }, false); entree:tirer({ KeyCode = rbx.Enum.KeyCode.V }, false) end
		assert(hum.WalkSpeed == 0, "attaque non lancee")
		for _ = 1, tour == 3 and 60 * 25 or 60 * 7 do
			horloge += 1 / 60
			cam.CFrame = CFrame.lookAt(Vector3.new(4, 9, 50), Vector3.new(4, 8, 0))
			sim:tirer(1 / 60); rendu(1 / 60)
			local n = 0; for _, g in guis do if g.Enabled then n += 1 end end; maxi = math.max(maxi, n); for _, g in bulles do if g.Name == "Degats" and g.Enabled then vus += 1 end end
		end
		assert(hum.WalkSpeed == 16 and hum.AutoRotate, "joueur pas libere")
		assert((cible.CFrame.Position - depart.Position).Magnitude < 1e-3, "cible pas revenue")
		assert(cam.FieldOfView == 70 and corr.Enabled == false, "camera ou lumiere pas remise")
		for _, g in guis do assert(not g.Enabled, "image restee visible") end
		for _, g in bulles do assert(g.Name ~= "Degats" or not g.Enabled, "chiffre reste visible") end
	end
	local vides = 0
	for _, g in guis do if not g.enfants[1] then vides += 1 end end
	print(nomEssai, "OK | plans", #guis, "| visibles au plus", maxi, "| alertes", alertes, "| chiffres vus", vus > 0)
end
essai("touche ", true, true)
essai("sans cible", false, true)
essai("memoire 6 planches", true, 6)
essai("R6     ", true, true, true)
essai("sans images", true, false)
