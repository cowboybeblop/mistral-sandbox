-- Main (LocalScript) : la cour d'entraînement de l'étape 5. Deux armes de base : l'épée (Duelliste) et les dagues (Lame courte).
-- Touches : WASD / ZQSD / flèches · clic = coups ×4 · Q / E / F = compétences · Espace = esquive · 1 / 2 = changer d'arme
-- Q sert aussi à aller à gauche en ZQSD : la compétence Q se lance AUSSI (case Q allumée) ; pour aller à gauche, utiliser les flèches ou A.
local RS = game:GetService("ReplicatedStorage")
local UIS = game:GetService("UserInputService")
local RunService = game:GetService("RunService")
local StarterGui = game:GetService("StarterGui")

local Kit = RS:WaitForChild("Armes")
local function req(n) return require(Kit:WaitForChild(n)) end
local Util = req("Util")
local Cam = req("Cam")
local World = req("World")
local UI = req("UI")
local Fx = req("Fx")
local Dummy = req("Dummy")
local Kits = req("Kits")
local Hero = req("Lame")
local V3 = Vector3.new

pcall(function() StarterGui:SetCoreGuiEnabled(Enum.CoreGuiType.All, false) end)

World.build()
Cam.init()
Cam.dist = 26
Cam.pitch = 0.42

-- mannequins : un seul devant (combo), une paire écartée (tourbillon, lotus : se placer entre les deux), un plus loin (rapprochement)
local dummies = {}
local spots = { V3(0, 0, 4), V3(-7, 0, -14), V3(7, 0, -14), V3(0, 0, -32) }
for i, p in ipairs(spots) do
  dummies[i] = Dummy.new("Mannequin" .. i, p, math.atan2(p.X, p.Z - 16))
end

local hero
local function equip(id)
  local old = hero
  if old and old.kit.id == id then return end
  local pos, yaw
  if old then pos, yaw = old.pos, old.yaw old:destroy() end
  UI.build(Kits[id].ui)
  hero = Hero.new({ dummies = dummies, ui = UI, cam = Cam, world = World }, id)
  if pos then hero.pos, hero.yaw = pos, yaw end
  _G.Hero = hero -- accès depuis la barre de commande de Studio (réglages en direct)
end
equip("epee")

local function key(k) return UIS:IsKeyDown(k) end
local function moveVector()
  local f, r = 0, 0
  if key(Enum.KeyCode.W) or key(Enum.KeyCode.Z) or key(Enum.KeyCode.Up) then f = f + 1 end
  if key(Enum.KeyCode.S) or key(Enum.KeyCode.Down) then f = f - 1 end
  if key(Enum.KeyCode.D) or key(Enum.KeyCode.Right) then r = r + 1 end
  if key(Enum.KeyCode.A) or key(Enum.KeyCode.Left) then r = r - 1 end
  local v = Cam.forward() * f + Cam.right() * r
  if v.Magnitude > 1 then v = v.Unit end
  return v
end

UI.cb.action = function(name)
  if name == "attack" then hero:attack()
  elseif name == "dodge" then hero:dodge(moveVector())
  else hero:cast(name) end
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
    if kc == Enum.KeyCode.Q then hero:cast("q")
    elseif kc == Enum.KeyCode.E then hero:cast("e")
    elseif kc == Enum.KeyCode.F then hero:cast("f")
    elseif kc == Enum.KeyCode.R then hero:cast("r")
    elseif kc == Enum.KeyCode.Space then hero:dodge(moveVector())
    elseif kc == Enum.KeyCode.One then equip("epee")
    elseif kc == Enum.KeyCode.Two then equip("dague") end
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

local t, statT, frames = 0, 0, 0
RunService.RenderStepped:Connect(function(dt)
  dt = math.min(dt, 0.05)
  t = t + dt
  -- ralenti des finisseurs : le héros et les mannequins ralentissent, la caméra et l'interface restent en temps réel
  local gdt = dt * hero:timeScale(dt)
  hero:update(gdt, t, moveVector())
  for _, d in ipairs(dummies) do d:update(gdt, t, hero.pos, Fx) end
  Cam.update(dt, hero.pos + V3(0, 3, 0))
  UI.comboTick(dt)
  frames = frames + 1
  statT = statT + dt
  if statT >= 0.5 then
    UI.setStats(string.format("%d i/s · %d effets", math.floor(frames / statT + 0.5), Util.updaterCount()))
    frames, statT = 0, 0
  end
end)
