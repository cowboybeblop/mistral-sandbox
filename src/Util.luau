-- Util : boîte à outils commune (création d'instances, courbes, tweens, boucle d'effets).
-- Sous-ensemble Lua/Luau commun (testé par tools/mock_roblox.lua) : pas de += ni de continue.
local RunService = game:GetService("RunService")
local TweenService = game:GetService("TweenService")
local Debris = game:GetService("Debris")

local Util = {}
Util.failures = {}   -- propriétés refusées (consignées, jamais fatales)
Util.errors = {}     -- erreurs d'effets rattrapées

local rng = Random.new(20261205)

------------------------------------------------------------------ maths
function Util.rand(a, b) return rng:NextNumber(a, b) end
function Util.randInt(a, b) return rng:NextInteger(a, b) end
function Util.pick(t) return t[rng:NextInteger(1, #t)] end
function Util.chance(p) return rng:NextNumber(0, 1) < p end
function Util.clamp01(x) return math.clamp(x, 0, 1) end
function Util.lerp(a, b, t) return a + (b - a) * t end
function Util.rad(d) return d * math.pi / 180 end
function Util.deg(r) return r * 180 / math.pi end
function Util.smooth(x) x = math.clamp(x, 0, 1) return x * x * (3 - 2 * x) end
function Util.outQuad(x) return 1 - (1 - x) * (1 - x) end
function Util.outCubic(x) return 1 - (1 - x) ^ 3 end
function Util.outQuart(x) return 1 - (1 - x) ^ 4 end
function Util.outExpo(x) if x >= 1 then return 1 end return 1 - 2 ^ (-10 * x) end
function Util.inQuad(x) return x * x end
function Util.inCubic(x) return x * x * x end
function Util.inOutSine(x) return -(math.cos(math.pi * x) - 1) / 2 end
function Util.outBack(x) local c1 = 1.70158 local c3 = c1 + 1 return 1 + c3 * (x - 1) ^ 3 + c1 * (x - 1) ^ 2 end
-- fondu d'une transparence de base selon l'intensité s (référence SIX : F(base,s) = 1-(1-base)*s)
function Util.fade(base, s) return 1 - (1 - base) * s end
function Util.lerpColor(a, b, t) return a:Lerp(b, t) end

-- NumberSequence depuis {{t,v},...} ; ColorSequence depuis {{t,Color3},...}
function Util.nsq(points)
  local kp = {}
  for i, p in ipairs(points) do kp[i] = NumberSequenceKeypoint.new(p[1], p[2]) end
  return NumberSequence.new(kp)
end
function Util.csq(points)
  local kp = {}
  for i, p in ipairs(points) do kp[i] = ColorSequenceKeypoint.new(p[1], p[2]) end
  return ColorSequence.new(kp)
end
function Util.csq2(a, b) return ColorSequence.new(a, b) end

------------------------------------------------------------------ création
-- N(classe, propriétés, parent) : un refus de propriété est consigné, pas fatal
function Util.N(class, props, parent)
  local inst = Instance.new(class)
  if props then
    for k, v in pairs(props) do
      local ok, err = pcall(function() inst[k] = v end)
      if not ok then
        Util.failures[#Util.failures + 1] = class .. "." .. tostring(k) .. " : " .. tostring(err)
      end
    end
  end
  if parent then inst.Parent = parent end
  return inst
end
local N = Util.N

function Util.fxRoot()
  local r = workspace:FindFirstChild("FX")
  if not r then r = N("Folder", { Name = "FX" }, workspace) end
  return r
end

-- Part d'effet : ancrée, sans collision, sans requête, sans ombre
function Util.part(props, parent)
  local p = Instance.new("Part")
  p.Anchored = true
  p.CanCollide = false
  p.CanQuery = false
  p.CanTouch = false
  p.CastShadow = false
  p.Material = Enum.Material.Neon
  p.Size = Vector3.new(1, 1, 1)
  if props then
    for k, v in pairs(props) do
      local ok, err = pcall(function() p[k] = v end)
      if not ok then Util.failures[#Util.failures + 1] = "Part." .. tostring(k) .. " : " .. tostring(err) end
    end
  end
  p.Parent = parent or Util.fxRoot()
  return p
end

function Util.ball(cf, size, color, transp, parent)
  return Util.part({ Shape = Enum.PartType.Ball, Size = Vector3.new(size, size, size), CFrame = cf, Color = color, Transparency = transp or 0 }, parent)
end

-- porte-émetteur invisible (les formes Sphere/Cylinder veulent une BasePart)
function Util.host(cf, size, parent)
  return Util.part({ Transparency = 1, Size = Vector3.new(size or 0.2, size or 0.2, size or 0.2), CFrame = cf, Material = Enum.Material.SmoothPlastic }, parent)
end

-- textures intégrées à Studio (bouche-trous, voir auras.md §11)
Util.TEX = {
  spark = "rbxasset://textures/particles/sparkles_main.dds",
  smoke = "rbxasset://textures/particles/smoke_main.dds",
  fire = "rbxasset://textures/particles/fire_main.dds",
  glow = "rbxasset://textures/particles/explosion01_core_main.dds",
  ring = "rbxasset://textures/particles/explosion01_shockwave_main.dds",
  implode = "rbxasset://textures/particles/explosion01_implosion_main.dds",
  vortex = "rbxasset://textures/particles/forcefield_vortex_main.dds",
  square = "rbxasset://textures/particles/SquareParticle.png",
}

-- ParticleEmitter avec des valeurs de départ raisonnables (flux continu)
function Util.emitter(parent, props)
  local e = Instance.new("ParticleEmitter")
  e.Texture = Util.TEX.spark
  e.LightEmission = 1
  e.LightInfluence = 0
  e.Rate = 10
  e.Lifetime = NumberRange.new(0.6, 1.0)
  e.Speed = NumberRange.new(2, 4)
  e.SpreadAngle = Vector2.new(30, 30)
  e.Size = Util.nsq({ { 0, 0.3 }, { 0.3, 0.6 }, { 1, 0 } })
  e.Transparency = Util.nsq({ { 0, 1 }, { 0.15, 0.1 }, { 0.7, 0.4 }, { 1, 1 } })
  if props then
    for k, v in pairs(props) do
      local ok, err = pcall(function() e[k] = v end)
      if not ok then Util.failures[#Util.failures + 1] = "ParticleEmitter." .. tostring(k) .. " : " .. tostring(err) end
    end
  end
  e.Parent = parent
  return e
end

function Util.attachment(parent, pos)
  local a = Instance.new("Attachment")
  if pos then a.Position = pos end
  a.Parent = parent
  return a
end

function Util.light(parent, color, brightness, range)
  return N("PointLight", { Color = color, Brightness = brightness, Range = range, Shadows = false }, parent)
end

function Util.tween(inst, time, props, style, dir)
  local tw = TweenService:Create(inst, TweenInfo.new(time, style or Enum.EasingStyle.Quad, dir or Enum.EasingDirection.Out), props)
  tw:Play()
  return tw
end

function Util.debris(inst, t) Debris:AddItem(inst, t) return inst end
function Util.destroy(inst) if inst and inst.Parent then inst:Destroy() end end
function Util.later(t, fn) return task.delay(t, function() Util.safe(fn) end) end

-- exécute fn en rattrapant les erreurs : un effet qui plante ne tue jamais le jeu
function Util.safe(fn, ...)
  local ok, err = pcall(fn, ...)
  if not ok then
    Util.errors[#Util.errors + 1] = tostring(err)
    warn("[ComboKit] " .. tostring(err))
  end
  return ok
end

------------------------------------------------------------------ boucle d'effets
local updaters = {}
local connected = false
local function ensureLoop()
  if connected then return end
  connected = true
  RunService.RenderStepped:Connect(function(dt)
    local now = os.clock()
    for i = #updaters, 1, -1 do
      local u = updaters[i]
      if u then
        local ok, res = pcall(u.fn, dt, now)
        if not ok then
          Util.errors[#Util.errors + 1] = tostring(res)
          warn("[ComboKit] updater: " .. tostring(res))
          table.remove(updaters, i)
        elseif res == true then
          table.remove(updaters, i)
        end
      end
    end
  end)
end
-- every(fn) : fn(dt, now) est appelée à chaque image ; renvoyer true la retire
function Util.every(fn)
  ensureLoop()
  local u = { fn = fn }
  updaters[#updaters + 1] = u
  return u
end
function Util.stop(u)
  for i = #updaters, 1, -1 do if updaters[i] == u then table.remove(updaters, i) end end
end
-- over(durée, fn(alpha), fin) : alpha 0 -> 1 ; fn(1) est toujours appelée une fois
function Util.over(duration, fn, onDone, delay)
  local t = -(delay or 0)
  return Util.every(function(dt)
    t = t + dt
    if t < 0 then return false end
    local a = math.clamp(t / duration, 0, 1)
    fn(a)
    if a >= 1 then
      if onDone then onDone() end
      return true
    end
    return false
  end)
end
function Util.updaterCount() return #updaters end

------------------------------------------------------------------ anneaux et sceaux (SurfaceGui)
-- anneau plat : une Part invisible + SurfaceGui (Frame arrondi + UIStroke). Taille animée par Size.
function Util.ringGui(part, color, thickness, face, canvas)
  local sg = N("SurfaceGui", {
    Face = face or Enum.NormalId.Top, SizingMode = Enum.SurfaceGuiSizingMode.FixedSize,
    CanvasSize = Vector2.new(canvas or 512, canvas or 512), LightInfluence = 0, Brightness = 4, AlwaysOnTop = false,
  }, part)
  local f = N("Frame", { Size = UDim2.fromScale(0.94, 0.94), Position = UDim2.fromScale(0.5, 0.5), AnchorPoint = Vector2.new(0.5, 0.5), BackgroundTransparency = 1 }, sg)
  N("UICorner", { CornerRadius = UDim.new(0.5, 0) }, f)
  local st = N("UIStroke", { Color = color, Thickness = thickness, ApplyStrokeMode = Enum.ApplyStrokeMode.Border, Transparency = 0 }, f)
  return sg, f, st
end

-- onde de choc au sol : diamètre d0 -> d1, épaisseur t0 -> t1 px, fondu
function Util.shockRing(cf, d0, d1, dur, color, t0, t1, delay, tilt)
  local part = Util.part({ Transparency = 1, Material = Enum.Material.SmoothPlastic, Size = Vector3.new(d0, 0.1, d0), CFrame = cf * (tilt or CFrame.new()) })
  local sg, f, st = Util.ringGui(part, color, t0 or 24, nil, 512)
  Util.over(dur, function(a)
    local e = Util.outCubic(a)
    local d = Util.lerp(d0, d1, e)
    part.Size = Vector3.new(d, 0.1, d)
    st.Thickness = math.max(0.5, Util.lerp(t0 or 24, t1 or 2, a))
    st.Transparency = a * a
  end, function() part:Destroy() end, delay)
  return part
end

-- boule lumineuse qui rétrécit ou grossit (flash)
function Util.flash(cf, s0, s1, dur, color, delay)
  local b = Util.ball(cf, s0, color, 0)
  Util.over(dur, function(a)
    local s = Util.lerp(s0, s1, Util.outCubic(a))
    b.Size = Vector3.new(s, s, s)
    b.Transparency = Util.inQuad(a)
  end, function() b:Destroy() end, delay)
  return b
end

-- segment fin entre deux points (boîte néon orientée)
function Util.segment(a, b, thick, color, transp, parent)
  local d = b - a
  local len = d.Magnitude
  if len < 0.01 then return nil end
  return Util.part({ Size = Vector3.new(thick, thick, len), CFrame = CFrame.lookAt(a + d / 2, b), Color = color, Transparency = transp or 0 }, parent)
end

-- éclair : ligne brisée de segments néon, s'efface en `life` secondes
function Util.bolt(p0, p1, segs, jitter, thick, color, life, parent)
  local folder = N("Folder", { Name = "Bolt" }, parent or Util.fxRoot())
  local pts = { p0 }
  local d = p1 - p0
  for i = 1, segs - 1 do
    local base = p0 + d * (i / segs)
    pts[#pts + 1] = base + Vector3.new(Util.rand(-jitter, jitter), Util.rand(-jitter, jitter), Util.rand(-jitter, jitter))
  end
  pts[#pts + 1] = p1
  local made = {}
  for i = 1, #pts - 1 do
    local s = Util.segment(pts[i], pts[i + 1], thick, color, 0, folder)
    if s then made[#made + 1] = s end
  end
  Util.over(life, function(a)
    for _, s in ipairs(made) do s.Transparency = a * a end
  end, function() folder:Destroy() end)
  return folder
end

return Util
