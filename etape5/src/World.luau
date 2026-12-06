-- World : cour d'entraînement de village (zone de départ de MMO), en fin de matinée.
-- Arène de terre battue entourée de pierres, palissade, poteaux, caisses, arbres, collines au loin.
-- Le sol est clair et peu saturé : l'or des coups et les ombres des personnages s'y lisent (valeur avant teinte).
local Util = require(script.Parent.Util)
local N = Util.N
local V3 = Vector3.new
local C = Color3.fromRGB

local World = {}
World.RADIUS = 64
local lighting = game:GetService("Lighting")
local fx = {}

function World.bloomPulse(peak, dur)
  if not fx.bloom then return end
  fx.bloom.Intensity = peak
  Util.tween(fx.bloom, dur, { Intensity = 0.4 }, Enum.EasingStyle.Quad, Enum.EasingDirection.Out)
end

local function lightingSetup()
  lighting.ClockTime = 10.8
  lighting.GeographicLatitude = 35
  lighting.Brightness = 2.6
  lighting.Ambient = C(110, 104, 100)
  lighting.OutdoorAmbient = C(150, 140, 130)
  lighting.EnvironmentDiffuseScale = 0.6
  lighting.EnvironmentSpecularScale = 0.3
  lighting.GlobalShadows = true
  lighting.ExposureCompensation = 0.05
  for _, c in ipairs(lighting:GetChildren()) do
    if c:IsA("PostEffect") or c:IsA("Atmosphere") or c:IsA("Sky") then c:Destroy() end
  end
  fx.atmo = N("Atmosphere", { Density = 0.28, Offset = 0.15, Color = C(214, 222, 230), Decay = C(150, 160, 170), Glare = 0.2, Haze = 1.2 }, lighting)
  fx.bloom = N("BloomEffect", { Intensity = 0.4, Size = 24, Threshold = 0.96 }, lighting)
  fx.cc = N("ColorCorrectionEffect", { Saturation = 0.05, Contrast = 0.08, Brightness = 0, TintColor = C(255, 250, 240) }, lighting)
  fx.dof = N("DepthOfFieldEffect", { FarIntensity = 0.2, FocusDistance = 50, InFocusRadius = 70, NearIntensity = 0 }, lighting)
end

local function P(root, size, cf, color, mat, shape)
  local p = Util.part({ Size = size, CFrame = cf, Color = color, Material = mat or Enum.Material.SmoothPlastic }, root)
  if shape then p.Shape = shape end
  return p
end

local function tree(root, pos, rng)
  local h = rng:NextNumber(10, 16)
  P(root, V3(1.6, h, 1.6), CFrame.new(pos + V3(0, h / 2, 0)), C(96, 70, 50), Enum.Material.Wood)
  for i = 1, 3 do
    local s = rng:NextNumber(7, 11) - i
    P(root, V3(s, s * 0.8, s), CFrame.new(pos + V3(rng:NextNumber(-1.5, 1.5), h + i * 2.2 - 2, rng:NextNumber(-1.5, 1.5))) * CFrame.Angles(0, rng:NextNumber(0, 3), 0),
      C(84 + i * 8, 120 + i * 6, 62), Enum.Material.Grass)
  end
end

local function crate(root, pos, yaw, s)
  local cf = CFrame.new(pos + V3(0, s / 2, 0)) * CFrame.Angles(0, yaw, 0)
  P(root, V3(s, s, s), cf, C(156, 116, 74), Enum.Material.WoodPlanks)
  P(root, V3(s + 0.1, 0.25, s + 0.1), cf * CFrame.new(0, s / 2 - 0.15, 0), C(110, 80, 52), Enum.Material.Wood)
  P(root, V3(s + 0.1, 0.25, s + 0.1), cf * CFrame.new(0, -s / 2 + 0.15, 0), C(110, 80, 52), Enum.Material.Wood)
end

function World.build()
  lightingSetup()
  local root = N("Folder", { Name = "Cour" }, workspace)
  local rng = Random.new(11)
  -- herbe, puis disque de terre battue (le ring) et sa bordure de pierres
  local grass = P(root, V3(1200, 2, 1200), CFrame.new(0, -1.2, 0), C(110, 140, 78), Enum.Material.Grass)
  grass.CastShadow = false
  local dirt = P(root, V3(2, World.RADIUS * 2, World.RADIUS * 2), CFrame.new(0, -1, 0) * CFrame.Angles(0, 0, math.pi / 2), C(196, 170, 132), Enum.Material.Ground, Enum.PartType.Cylinder)
  dirt.Name = "Terre"
  dirt.CastShadow = false
  -- cercle d'entraînement tracé au sol (craie), interrompu par endroits
  local deco = P(root, V3(60, 0.05, 60), CFrame.new(0, 0.02, -4), C(255, 255, 255), nil)
  deco.Transparency = 1
  local sg = N("SurfaceGui", { Face = Enum.NormalId.Top, CanvasSize = Vector2.new(1024, 1024), LightInfluence = 1 }, deco)
  for i = 0, 90 do
    if i % 15 ~= 7 then
      local a = (i / 90) * math.pi * 2
      local f = N("Frame", { AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.fromScale(0.5 + math.cos(a) * 0.46, 0.5 + math.sin(a) * 0.46), Size = UDim2.fromScale(0.034, 0.008 + rng:NextNumber(0, 0.004)),
        Rotation = math.deg(a) + 90, BackgroundColor3 = C(236, 226, 206), BackgroundTransparency = 0.25 + rng:NextNumber(0, 0.25), BorderSizePixel = 0 }, sg)
      N("UICorner", { CornerRadius = UDim.new(0.5, 0) }, f)
    end
  end
  for i = 1, 48 do
    local a = (i / 48) * math.pi * 2 + rng:NextNumber(-0.03, 0.03)
    local r = World.RADIUS + rng:NextNumber(-0.5, 0.5)
    local s = rng:NextNumber(1.6, 2.6)
    P(root, V3(s * 1.3, s * 0.7, s), CFrame.new(math.cos(a) * r, s * 0.25, math.sin(a) * r) * CFrame.Angles(rng:NextNumber(-0.2, 0.2), -a, rng:NextNumber(-0.2, 0.2)),
      C(140 + rng:NextInteger(-12, 12), 136 + rng:NextInteger(-12, 12), 128), Enum.Material.Slate)
  end
  -- palissade de pieux autour, avec une ouverture
  for i = 1, 70 do
    local a = (i / 70) * math.pi * 2
    if math.abs(((a - math.pi / 2) + math.pi) % (math.pi * 2) - math.pi) > 0.16 then
      local r = World.RADIUS + 9
      local h = rng:NextNumber(5, 6.5)
      P(root, V3(1.2, h, 1.2), CFrame.new(math.cos(a) * r, h / 2, math.sin(a) * r) * CFrame.Angles(0, rng:NextNumber(0, 3), rng:NextNumber(-0.04, 0.04)), C(122, 92, 62), Enum.Material.Wood)
    end
  end
  for _, a in ipairs({ 0.3, 1.1, 2.0, 2.6, 3.6, 4.4, 5.3, 5.9 }) do
    tree(root, V3(math.cos(a) * (World.RADIUS + 22), 0, math.sin(a) * (World.RADIUS + 22)), rng)
  end
  -- caisses, râtelier, bannières au bord du ring
  crate(root, V3(-44, 0, 30), 0.3, 3)
  crate(root, V3(-41, 0, 32), 1.0, 2.4)
  crate(root, V3(46, 0, -28), 0.6, 3.2)
  for _, a in ipairs({ math.pi * 0.25, math.pi * 0.75, math.pi * 1.25, math.pi * 1.75 }) do
    local base = V3(math.cos(a) * (World.RADIUS + 3), 0, math.sin(a) * (World.RADIUS + 3))
    P(root, V3(0.8, 12, 0.8), CFrame.new(base + V3(0, 6, 0)), C(110, 80, 52), Enum.Material.Wood)
    P(root, V3(4, 0.4, 0.4), CFrame.new(base + V3(0, 11.5, 0)) * CFrame.Angles(0, -a + math.pi / 2, 0), C(110, 80, 52), Enum.Material.Wood)
    local flag = P(root, V3(3.4, 5, 0.12), CFrame.new(base + V3(0, 8.9, 0)) * CFrame.Angles(0, -a + math.pi / 2, 0), C(132, 36, 50), Enum.Material.Fabric)
    flag.CastShadow = false
    P(root, V3(1.2, 1.2, 0.14), CFrame.new(base + V3(0, 9.4, 0)) * CFrame.Angles(0, -a + math.pi / 2, math.pi / 4) * CFrame.new(0, 0, 0), C(222, 176, 82), nil)
  end
  -- collines au loin (trois plans qui pâlissent)
  local layers = { { 200, C(104, 132, 96), 30, 60 }, { 290, C(140, 160, 150), 50, 90 }, { 400, C(178, 192, 196), 70, 130 } }
  for _, L in ipairs(layers) do
    for i = 1, 14 do
      local a = (i / 14) * math.pi * 2 + rng:NextNumber(-0.15, 0.15)
      local pos = V3(math.cos(a) * L[1], -2, math.sin(a) * L[1])
      local h = rng:NextNumber(L[3], L[4])
      local look = CFrame.lookAt(pos, V3(0, pos.Y, 0))
      local p = P(root, V3(h * rng:NextNumber(1.6, 2.4), h * 1.1, h * 1.1), look * CFrame.Angles(math.pi / 4, 0, 0), L[2], nil)
      p.CastShadow = false
    end
  end
  return root
end

return World
