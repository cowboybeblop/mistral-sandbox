-- Main (LocalScript) : l'atelier de l'étape 3. Monde-papier, interface, caméra, le Calligraphe, cinq mannequins de paille.
-- Touches : WASD / ZQSD / flèches · Espace · clic = sabre ×5 · E Frappe Alpha · F Trait unique · R Éveil · G Ensō
local RS = game:GetService("ReplicatedStorage")
local UIS = game:GetService("UserInputService")
local RunService = game:GetService("RunService")
local StarterGui = game:GetService("StarterGui")

local Kit = RS:WaitForChild("Calligraphe")
local function req(n) return require(Kit:WaitForChild(n)) end
local Util = req("Util")
local Cam = req("Cam")
local World = req("World")
local UI = req("UI")
local Dummy = req("Dummy")
local Hero = req("Calligraphe")
local V3 = Vector3.new

pcall(function() StarterGui:SetCoreGuiEnabled(Enum.CoreGuiType.All, false) end)

World.build()
UI.build()
Cam.init()

local dummies = {}
local spots = { V3(-12, 0, -4), V3(12, 0, -4), V3(0, 0, -12), V3(-22, 0, -26), V3(22, 0, -26) }
for i, p in ipairs(spots) do
  dummies[i] = Dummy.new("Mannequin" .. i, p, math.atan2(p.X, p.Z - 22))
end

local hero = Hero.new({ dummies = dummies, ui = UI, cam = Cam, world = World })
_G.Calligraphe = hero -- accès depuis la barre de commande de Studio (réglages en direct)

UI.cb.action = function(name)
  if name == "attack" then hero:attack()
  elseif name == "alpha" then hero:alpha()
  elseif name == "iai" then hero:iai()
  elseif name == "awaken" then hero:awaken()
  elseif name == "enso" then hero:enso() end
end

local rmb = false
UIS.InputBegan:Connect(function(input, processed)
  if input.UserInputType == Enum.UserInputType.MouseButton2 then
    rmb = true
    pcall(function() UIS.MouseBehavior = Enum.MouseBehavior.LockCurrentPosition end)
    return
  end
  if processed then return end
  if input.UserInputType == Enum.UserInputType.MouseButton1 or input.UserInputType == Enum.UserInputType.Touch then
    hero:attack()
  elseif input.UserInputType == Enum.UserInputType.Keyboard then
    local kc = input.KeyCode
    if kc == Enum.KeyCode.E then hero:alpha()
    elseif kc == Enum.KeyCode.F then hero:iai()
    elseif kc == Enum.KeyCode.R then hero:awaken()
    elseif kc == Enum.KeyCode.G then hero:enso()
    elseif kc == Enum.KeyCode.Space then hero:jump() end
  end
end)
UIS.InputEnded:Connect(function(input)
  if input.UserInputType == Enum.UserInputType.MouseButton2 then
    rmb = false
    pcall(function() UIS.MouseBehavior = Enum.MouseBehavior.Default end)
  end
end)
UIS.InputChanged:Connect(function(input)
  if input.UserInputType == Enum.UserInputType.MouseMovement and rmb then
    Cam.rotate(input.Delta.X, input.Delta.Y)
  elseif input.UserInputType == Enum.UserInputType.MouseWheel then
    Cam.zoom(input.Position.Z ~= 0 and input.Position.Z or input.Delta.Z)
  end
end)

local function key(k) return UIS:IsKeyDown(k) end
local function moveVector()
  local f, r = 0, 0
  if key(Enum.KeyCode.W) or key(Enum.KeyCode.Z) or key(Enum.KeyCode.Up) then f = f + 1 end
  if key(Enum.KeyCode.S) or key(Enum.KeyCode.Down) then f = f - 1 end
  if key(Enum.KeyCode.D) or key(Enum.KeyCode.Right) then r = r + 1 end
  if key(Enum.KeyCode.A) or key(Enum.KeyCode.Q) or key(Enum.KeyCode.Left) then r = r - 1 end
  local v = Cam.forward() * f + Cam.right() * r
  if v.Magnitude > 1 then v = v.Unit end
  return v
end

local t, statT, frames = 0, 0, 0
RunService.RenderStepped:Connect(function(dt)
  dt = math.min(dt, 0.05)
  t = t + dt
  hero:update(dt, t, moveVector(), Cam.position())
  for _, d in ipairs(dummies) do d:update(dt, t, hero.pos) end
  Cam.update(dt, hero.pos + V3(0, 3 + hero.h * 0.6, 0))
  UI.comboTick(dt)
  frames = frames + 1
  statT = statT + dt
  if statT >= 0.5 then
    UI.setStats(string.format("%d i/s · %d effets", math.floor(frames / statT + 0.5), Util.updaterCount()))
    frames, statT = 0, 0
  end
end)
