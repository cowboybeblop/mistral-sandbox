-- World : arène nocturne, éclairage, post-traitement, piédestaux de la galerie d'auras.
local Util = require(script.Parent.Util)
local Seal = require(script.Parent.Seal)
local Aura = require(script.Parent.Aura)
local N = Util.N
local V3 = Vector3.new
local C = Color3.fromRGB

local World = {}
World.RADIUS = 96
World.GALLERY_RADIUS = 58
World.pedestals = {}

local lighting = game:GetService("Lighting")
local fx = {}

local function lightingSetup()
  lighting.ClockTime = 0
  lighting.Brightness = 1.6
  lighting.Ambient = C(52, 58, 96)
  lighting.OutdoorAmbient = C(64, 72, 112)
  lighting.GlobalShadows = true
  lighting.EnvironmentDiffuseScale = 0.6
  lighting.EnvironmentSpecularScale = 0.6
  lighting.ExposureCompensation = 0.1
  for _, c in ipairs(lighting:GetChildren()) do
    if c:IsA("PostEffect") or c:IsA("Atmosphere") or c:IsA("Sky") then c:Destroy() end
  end
  fx.atmo = N("Atmosphere", { Density = 0.3, Offset = 0.25, Color = C(70, 80, 140), Decay = C(20, 24, 56), Glare = 0, Haze = 1.4 }, lighting)
  fx.bloom = N("BloomEffect", { Intensity = 0.9, Size = 28, Threshold = 0.9 }, lighting)
  fx.cc = N("ColorCorrectionEffect", { Contrast = 0.12, Saturation = 0.18, Brightness = 0, TintColor = C(255, 255, 255) }, lighting)
  fx.dof = N("DepthOfFieldEffect", { FarIntensity = 0.2, FocusDistance = 55, InFocusRadius = 70, NearIntensity = 0 }, lighting)
  fx.rays = N("SunRaysEffect", { Intensity = 0.02, Spread = 0.5 }, lighting)
end

function World.build()
  lightingSetup()
  local root = N("Folder", { Name = "Arene" }, workspace)
  -- sol : disque sombre (Cylinder : axe X -> on le couche)
  local floor = Util.part({ Shape = Enum.PartType.Cylinder, Size = V3(2, World.RADIUS * 2, World.RADIUS * 2), CFrame = CFrame.new(0, -1, 0) * CFrame.Angles(0, 0, math.pi / 2),
    Color = C(14, 16, 28), Material = Enum.Material.SmoothPlastic, Transparency = 0 }, root)
  floor.Name = "Sol"
  floor.CanCollide = true
  floor.CanQuery = true
  floor.Reflectance = 0.06
  -- grande rosace décorative, très discrète : orientation et échelle de l'arène
  local deco = Seal.build({ diameter = World.RADIUS * 2 - 4, colors = { C(60, 80, 160), C(40, 60, 130), C(90, 110, 200) }, canvas = 2048, brightness = 1.6, tr = 0.55, groups = {
    { spin = 0, elements = { { t = "ring", r = 0.495, w = 6, c = 1 }, { t = "ring", r = 0.48, w = 2, c = 2 }, { t = "ticks", n = 96, r0 = 0.46, r1 = 0.48, w = 3, c = 2 }, { t = "ring", r = 0.3, w = 3, c = 2 },
      { t = "poly", n = 12, m = 5, r = 0.46, w = 3, c = 2 }, { t = "ring", r = 0.12, w = 4, c = 3 } } },
  } }, root)
  deco.part.CFrame = CFrame.new(0, 0.04, 0)
  -- socle de combat au centre (là où le héros apparaît)
  local ring = Seal.build({ diameter = 16, colors = { C(255, 255, 255), C(120, 160, 255), C(255, 255, 255) }, canvas = 1024, brightness = 2.2, tr = 0.5, groups = {
    { spin = 0, elements = { { t = "ring", r = 0.49, w = 5, c = 1 }, { t = "ticks", n = 36, r0 = 0.44, r1 = 0.47, w = 3, c = 2 } } },
  } }, root)
  ring.part.CFrame = CFrame.new(0, 0.06, 14)
  -- mur de piliers : couleurs des six auras en alternance
  local order = Aura.ORDER
  for i = 1, 24 do
    local a = (i / 24) * math.pi * 2
    local id = order[(i - 1) % #order + 1]
    local col = Aura.INFO[id].p
    local r = World.RADIUS - 2
    local pos = V3(math.cos(a) * r, 0, math.sin(a) * r)
    local h = (i % 2 == 0) and 26 or 18
    local pil = Util.part({ Size = V3(4, h, 4), CFrame = CFrame.lookAt(pos + V3(0, h / 2, 0), V3(0, h / 2, 0)), Color = C(18, 20, 34), Material = Enum.Material.SmoothPlastic }, root)
    local cap = Util.part({ Size = V3(4.4, 0.6, 4.4), CFrame = CFrame.lookAt(pos + V3(0, h + 0.3, 0), V3(0, h + 0.3, 0)), Color = col }, root)
    local strip = Util.part({ Size = V3(0.5, h - 2, 0.3), CFrame = CFrame.lookAt(pos + V3(0, h / 2, 0) - (pos.Unit * 2.1), V3(0, h / 2, 0)), Color = col, Transparency = 0.25 }, root)
    Util.light(cap, col, 1.6, 26)
  end
  -- piédestaux de la galerie
  for i, id in ipairs(order) do
    local a = ((i - 1) / #order) * math.pi * 2 + math.pi / 6
    local pos = V3(math.cos(a) * World.GALLERY_RADIUS, 0, math.sin(a) * World.GALLERY_RADIUS)
    local info = Aura.INFO[id]
    local base = Util.part({ Shape = Enum.PartType.Cylinder, Size = V3(1.4, 9, 9), CFrame = CFrame.new(pos.X, 0.7, pos.Z) * CFrame.Angles(0, 0, math.pi / 2), Color = C(22, 24, 40), Material = Enum.Material.SmoothPlastic }, root)
    local rim = Util.part({ Transparency = 1, Material = Enum.Material.SmoothPlastic, Size = V3(8.6, 0.1, 8.6), CFrame = CFrame.new(pos.X, 1.42, pos.Z) }, root)
    Util.ringGui(rim, info.p, 14, Enum.NormalId.Top, 512)
    local plate = Util.part({ Transparency = 1, Material = Enum.Material.SmoothPlastic, Size = V3(10, 0.2, 10), CFrame = CFrame.new(pos.X, 11, pos.Z) }, root)
    local bb = N("BillboardGui", { Size = UDim2.fromOffset(360, 110), StudsOffset = V3(0, 0, 0), AlwaysOnTop = false, LightInfluence = 0, MaxDistance = 140, Brightness = 2 }, plate)
    N("TextLabel", { Size = UDim2.new(1, 0, 0.5, 0), BackgroundTransparency = 1, Text = info.name, TextColor3 = info.p, Font = Enum.Font.GothamBlack, TextSize = 38, TextStrokeTransparency = 0.5, TextStrokeColor3 = info.d }, bb)
    N("TextLabel", { Size = UDim2.new(1, 0, 0.5, 0), Position = UDim2.fromScale(0, 0.5), BackgroundTransparency = 1, Text = tostring(i) .. "  ·  touche " .. tostring(i), TextColor3 = C(210, 218, 240), Font = Enum.Font.GothamMedium, TextSize = 18, TextStrokeTransparency = 0.7 }, bb)
    World.pedestals[i] = { id = id, pos = pos, angle = a }
  end
  -- poussières d'étoiles : particules lentes sur toute l'arène
  local host = Util.host(CFrame.new(0, 30, 0), 1, root)
  host.Size = V3(190, 60, 190)
  Util.emitter(host, { Texture = Util.TEX.spark, Color = Util.csq2(C(160, 180, 255), C(255, 255, 255)), Shape = Enum.ParticleEmitterShape.Box, ShapeStyle = Enum.ParticleEmitterShapeStyle.Volume,
    Rate = 30, Lifetime = NumberRange.new(6, 10), Speed = NumberRange.new(0.2, 1.2), SpreadAngle = Vector2.new(180, 180), Size = Util.nsq({ { 0, 0.12 }, { 0.5, 0.22 }, { 1, 0.1 } }),
    Transparency = Util.nsq({ { 0, 1 }, { 0.2, 0.4 }, { 0.8, 0.5 }, { 1, 1 } }), LightEmission = 1 })
  return root
end

-- assombrit la scène pendant l'ultime (a = 0..1)
function World.darken(a, dur)
  local d = dur or 0.8
  Util.tween(lighting, d, { Brightness = Util.lerp(1.6, 0.35, a), ExposureCompensation = Util.lerp(0.1, -0.5, a) })
  if fx.cc then Util.tween(fx.cc, d, { Contrast = Util.lerp(0.12, 0.35, a), Saturation = Util.lerp(0.18, 0.4, a) }) end
  if fx.atmo then Util.tween(fx.atmo, d, { Density = Util.lerp(0.3, 0.45, a) }) end
end

function World.bloomPulse(peak, dur)
  if not fx.bloom then return end
  fx.bloom.Intensity = peak
  Util.tween(fx.bloom, dur, { Intensity = 0.9 }, Enum.EasingStyle.Quad, Enum.EasingDirection.Out)
end

return World
