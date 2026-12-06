-- Main (LocalScript) : assemble l'atelier : monde, interface, caméra, héros, mannequins d'entraînement, galerie des six auras.
-- Touches : WASD/flèches (ZQSD selon le clavier) · Espace saut · 1-6 auras · clic = combo ×5 · E dash · F rafale · G ultime · R éveil · [ ] intensité
local RS = game:GetService("ReplicatedStorage")
local UIS = game:GetService("UserInputService")
local RunService = game:GetService("RunService")
local StarterGui = game:GetService("StarterGui")

local Kit = RS:WaitForChild("ComboKit")
local function req(n) return require(Kit:WaitForChild(n)) end
local Util = req("Util")
local Rig = req("Rig")
local Anim = req("Anim")
local Aura = req("Aura")
local Fx = req("Fx")
local Cam = req("Cam")
local World = req("World")
local UI = req("UI")
local Hero = req("Hero")
local Dummy = req("Dummy")
local V3 = Vector3.new

pcall(function() StarterGui:SetCoreGuiEnabled(Enum.CoreGuiType.All, false) end)

World.build()
UI.build()
Cam.init()
Fx.onShake = Cam.shake
Fx.onFov = Cam.punchFov
Fx.onFlash = UI.flash

-- mannequins d'entraînement : ils reculent, s'envolent, tournoient, puis reviennent à leur poste
local dummies = {}
local spots = { V3(-14, 0, -2), V3(14, 0, -2), V3(0, 0, -16), V3(0, 0, -36) }
for i, p in ipairs(spots) do
  local d = Dummy.new("Mannequin" .. i, p, math.atan2(-(0 - p.X), -(14 - p.Z)))
  dummies[i] = d
end

local hero = Hero.new({ dummies = dummies, ui = UI, cam = Cam, world = World })

UI.cb.aura = function(id) hero:setAura(id) end
UI.cb.action = function(name)
  if name == "attack" then hero:attack()
  elseif name == "dash" then hero:dash()
  elseif name == "barrage" then hero:barrage()
  elseif name == "ultimate" then hero:ultimate()
  elseif name == "awaken" then hero:awaken() end
end

-- galerie : six mannequins, chacun avec son aura au maximum, qui s'éveillent à tour de rôle
local gallery = {}
for i, ped in ipairs(World.pedestals) do
  local info = Aura.INFO[ped.id]
  local rig = Rig.build({ name = "Galerie_" .. ped.id, kind = "hero", accent = info.p, seed = 20 + i })
  rig:setTint(info.p) rig:setEyes(info.a) rig:setHair(info.d, false)
  local yaw = math.atan2(ped.pos.X, ped.pos.Z)  -- regarde vers le centre
  rig:setGround(V3(ped.pos.X, 1.42, ped.pos.Z), yaw)
  rig:applyPose(Anim.idlePose(0))
  local kit = Aura.new(rig, ped.id)
  kit:setTarget(0.85)
  local player = Anim.newPlayer(rig)
  gallery[i] = { rig = rig, kit = kit, player = player, pos = ped.pos, next = 3 + i * 1.7, sleeping = false, pal = info }
end

UI.setAura("solaire")
UI.setIntensity(hero.baseS)

------------------------------------------------------------------ entrées
local rmb = false
local function key(k) return UIS:IsKeyDown(k) end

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
    if kc == Enum.KeyCode.E then hero:dash()
    elseif kc == Enum.KeyCode.F then hero:barrage()
    elseif kc == Enum.KeyCode.G then hero:ultimate()
    elseif kc == Enum.KeyCode.R then hero:awaken()
    elseif kc == Enum.KeyCode.Space then hero:jump()
    elseif kc == Enum.KeyCode.LeftBracket then hero:setIntensity(hero.baseS - 0.08)
    elseif kc == Enum.KeyCode.RightBracket then hero:setIntensity(hero.baseS + 0.08)
    else
      local keys = { Enum.KeyCode.One, Enum.KeyCode.Two, Enum.KeyCode.Three, Enum.KeyCode.Four, Enum.KeyCode.Five, Enum.KeyCode.Six }
      for i, k in ipairs(keys) do
        if kc == k then hero:setAura(Aura.ORDER[i]) end
      end
    end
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

local function moveVector()
  local f, r = 0, 0
  if key(Enum.KeyCode.W) or key(Enum.KeyCode.Up) or key(Enum.KeyCode.Z) then f = f + 1 end
  if key(Enum.KeyCode.S) or key(Enum.KeyCode.Down) then f = f - 1 end
  if key(Enum.KeyCode.D) or key(Enum.KeyCode.Right) then r = r + 1 end
  if key(Enum.KeyCode.A) or key(Enum.KeyCode.Left) or key(Enum.KeyCode.Q) then r = r - 1 end
  local v = Cam.forward() * f + Cam.right() * r
  if v.Magnitude > 1 then v = v.Unit end
  return v
end

------------------------------------------------------------------ boucle
local t = 0
local statT, frames = 0, 0
RunService.RenderStepped:Connect(function(dt)
  dt = math.min(dt, 0.05)
  t = t + dt
  local camPos = Cam.position()
  hero:update(dt, t, moveVector(), camPos)
  for _, d in ipairs(dummies) do d:update(dt, t, hero.pos) end
  for i, g in ipairs(gallery) do
    local dist = (g.pos - hero.pos).Magnitude
    if g.sleeping and dist < 136 then g.sleeping = false g.rig:setSleep(false) g.kit:setSleep(false)
    elseif (not g.sleeping) and dist > 160 then g.sleeping = true g.rig:setSleep(true) g.kit:setSleep(true) end
    if not g.sleeping then
      g.t = (g.t or 0) + dt
      if t >= g.next then
        g.next = t + 10
        g.player:play("Awaken")
        Util.later(0.55, function()
          g.kit:burst(1.2)
          g.kit:setTarget(1)
          Util.later(4, function() g.kit:setTarget(0.85) end)
        end)
      end
      g.rig:applyPose(g.player:update(dt, Anim.idlePose(t + i)))
      g.kit:update(dt, t, camPos)
    end
  end
  Cam.update(dt, hero.pos + V3(0, 3, 0))
  UI.comboTick(dt)
  frames = frames + 1
  statT = statT + dt
  if statT >= 0.5 then
    UI.setStats(string.format("%d FPS · %d animations d'effets", math.floor(frames / statT + 0.5), Util.updaterCount()))
    frames, statT = 0, 0
  end
end)
