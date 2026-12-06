-- Main (LocalScript) : la cour d'entraînement de l'étape 4. Le Cogneur, quatre mannequins, interface de MMO.
-- Touches : WASD / ZQSD / flèches · clic = poings ×4 · Q (ou R) juste après l'uppercut = relance, le combo continue sur 5 coups
--           · E maintenu = coup chargé · F = fracas · Espace = esquive
-- Q sert aussi à aller à gauche en ZQSD : il ne déclenche la relance QUE pendant sa fenêtre (case Q allumée).
local RS = game:GetService("ReplicatedStorage")
local UIS = game:GetService("UserInputService")
local RunService = game:GetService("RunService")
local StarterGui = game:GetService("StarterGui")

local Kit = RS:WaitForChild("Cogneur")
local function req(n) return require(Kit:WaitForChild(n)) end
local Util = req("Util")
local Cam = req("Cam")
local World = req("World")
local UI = req("UI")
local Fx = req("Fx")
local Dummy = req("Dummy")
local Hero = req("Cogneur")
local V3 = Vector3.new

pcall(function() StarterGui:SetCoreGuiEnabled(Enum.CoreGuiType.All, false) end)

World.build()
UI.build()
Cam.init()
Cam.dist = 26
Cam.pitch = 0.42

-- mannequins : un seul devant (combo), une paire écartée (fracas : se placer entre les deux), un plus loin (rapprochement)
local dummies = {}
local spots = { V3(0, 0, 4), V3(-7, 0, -14), V3(7, 0, -14), V3(0, 0, -32) }
for i, p in ipairs(spots) do
  dummies[i] = Dummy.new("Mannequin" .. i, p, math.atan2(p.X, p.Z - 16))
end

local hero = Hero.new({ dummies = dummies, ui = UI, cam = Cam, world = World })
_G.Cogneur = hero -- accès depuis la barre de commande de Studio (réglages en direct)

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

UI.cb.action = function(name)
  if name == "attack" then hero:attack()
  elseif name == "charge" then hero:chargeStart() Util.later(0.6, function() hero:chargeRelease() end)
  elseif name == "relance" then hero:relance()
  elseif name == "clap" then hero:clap()
  elseif name == "dodge" then hero:dodge(moveVector()) end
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
    if kc == Enum.KeyCode.E then hero:chargeStart()
    elseif kc == Enum.KeyCode.F then hero:clap()
    elseif kc == Enum.KeyCode.Q or kc == Enum.KeyCode.R then hero:relance()
    elseif kc == Enum.KeyCode.Space then hero:dodge(moveVector()) end
  end
end)
UIS.InputEnded:Connect(function(input)
  if input.UserInputType == Enum.UserInputType.MouseButton2 then
    rmb = false
    pcall(function() UIS.MouseBehavior = Enum.MouseBehavior.Default end)
  elseif input.KeyCode == Enum.KeyCode.E then
    hero:chargeRelease()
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
