-- World : arène-papier au crépuscule. Le sol est un grand rouleau de papier de riz : l'encre des coups s'y lit
-- (noir sur clair = valeur avant teinte). Montagnes en lavis autour, bambous, lanternes, cadre d'ensō peint au sol.
-- Étalonnage piloté : normal, encre (désaturé), figé (iaido), éveil (sursaturé).
local Util = require(script.Parent.Util)
local N = Util.N
local V3 = Vector3.new
local C = Color3.fromRGB

local World = {}
World.RADIUS = 96
local lighting = game:GetService("Lighting")
local fx = {}

local GRADES = {
  normal = { Saturation = 0.1, Contrast = 0.08, Brightness = 0, TintColor = C(255, 250, 242) },
  ink = { Saturation = -0.85, Contrast = 0.28, Brightness = -0.04, TintColor = C(255, 240, 222) },
  freeze = { Saturation = -1, Contrast = 0.4, Brightness = 0.02, TintColor = C(255, 232, 214) },
  awaken = { Saturation = 0.45, Contrast = 0.18, Brightness = 0.04, TintColor = C(255, 226, 196) },
}

function World.grade(mode, dur)
  local g = GRADES[mode] or GRADES.normal
  if fx.cc then Util.tween(fx.cc, dur or 0.5, g) end
end

function World.bloomPulse(peak, dur)
  if not fx.bloom then return end
  fx.bloom.Intensity = peak
  Util.tween(fx.bloom, dur, { Intensity = 0.55 }, Enum.EasingStyle.Quad, Enum.EasingDirection.Out)
end

local function lightingSetup()
  lighting.ClockTime = 17.6
  lighting.GeographicLatitude = 30
  lighting.Brightness = 2.2
  lighting.Ambient = C(96, 86, 92)
  lighting.OutdoorAmbient = C(140, 120, 120)
  lighting.EnvironmentDiffuseScale = 0.5
  lighting.EnvironmentSpecularScale = 0.3
  lighting.GlobalShadows = true
  lighting.ExposureCompensation = 0.15
  for _, c in ipairs(lighting:GetChildren()) do
    if c:IsA("PostEffect") or c:IsA("Atmosphere") or c:IsA("Sky") then c:Destroy() end
  end
  fx.atmo = N("Atmosphere", { Density = 0.36, Offset = 0.1, Color = C(240, 200, 170), Decay = C(150, 110, 120), Glare = 0.4, Haze = 1.8 }, lighting)
  fx.bloom = N("BloomEffect", { Intensity = 0.55, Size = 30, Threshold = 0.95 }, lighting)
  fx.cc = N("ColorCorrectionEffect", GRADES.normal, lighting)
  fx.rays = N("SunRaysEffect", { Intensity = 0.06, Spread = 0.6 }, lighting)
  fx.dof = N("DepthOfFieldEffect", { FarIntensity = 0.25, FocusDistance = 60, InFocusRadius = 80, NearIntensity = 0 }, lighting)
end

-- montagne en lavis : bloc tourné de 45° à demi enterré (arête vers le haut), couleur qui pâlit avec la distance
local function mountain(root, pos, h, col, rng)
  local look = CFrame.lookAt(pos, V3(0, pos.Y, 0))
  local sz = h * 1.414
  local p = Util.part({ Size = V3(h * rng:NextNumber(1.4, 2.2), sz, sz), CFrame = look * CFrame.Angles(math.pi / 4, 0, 0),
    Color = col, Material = Enum.Material.SmoothPlastic }, root)
  p.CastShadow = false
  return p
end

local function bamboo(root, pos, rng)
  for i = 1, rng:NextInteger(4, 7) do
    local p = pos + V3(rng:NextNumber(-3, 3), 0, rng:NextNumber(-3, 3))
    local h = rng:NextNumber(18, 34)
    local segs = math.floor(h / 3)
    local lean = V3(rng:NextNumber(-0.06, 0.06), 1, rng:NextNumber(-0.06, 0.06)).Unit
    local col = C(70 + rng:NextInteger(0, 30), 110 + rng:NextInteger(0, 30), 60)
    for s = 0, segs - 1 do
      local c = p + lean * (s * 3 + 1.5)
      local seg = Util.part({ Shape = Enum.PartType.Cylinder, Size = V3(3, 0.7, 0.7), CFrame = CFrame.lookAt(c, c + lean) * CFrame.Angles(0, math.pi / 2, 0), Color = col, Material = Enum.Material.SmoothPlastic }, root)
      seg.CastShadow = true
      Util.part({ Shape = Enum.PartType.Cylinder, Size = V3(0.18, 0.82, 0.82), CFrame = CFrame.lookAt(p + lean * (s * 3 + 3), p + lean * (s * 3 + 4)) * CFrame.Angles(0, math.pi / 2, 0), Color = C(46, 74, 40), Material = Enum.Material.SmoothPlastic }, root)
    end
    for l = 1, 5 do
      local top = p + lean * (h - rng:NextNumber(0, 8))
      local d = V3(rng:NextNumber(-1, 1), rng:NextNumber(-0.4, 0.1), rng:NextNumber(-1, 1)).Unit
      Util.part({ Size = V3(0.12, 0.7, 3.2), CFrame = CFrame.lookAt(top + d * 1.6, top + d * 3.2), Color = C(84, 130, 64), Material = Enum.Material.SmoothPlastic }, root)
    end
  end
end

local function lantern(root, pos)
  local stone = C(150, 140, 128)
  Util.part({ Size = V3(2.4, 0.6, 2.4), CFrame = CFrame.new(pos + V3(0, 0.3, 0)), Color = stone, Material = Enum.Material.Slate }, root)
  Util.part({ Size = V3(0.9, 3.4, 0.9), CFrame = CFrame.new(pos + V3(0, 2.3, 0)), Color = stone, Material = Enum.Material.Slate }, root)
  Util.part({ Size = V3(2.2, 0.4, 2.2), CFrame = CFrame.new(pos + V3(0, 4.2, 0)), Color = stone, Material = Enum.Material.Slate }, root)
  local lamp = Util.part({ Size = V3(1.5, 1.4, 1.5), CFrame = CFrame.new(pos + V3(0, 5.1, 0)), Color = C(255, 196, 120), Material = Enum.Material.Neon }, root)
  Util.part({ Size = V3(2.8, 0.5, 2.8), CFrame = CFrame.new(pos + V3(0, 6.05, 0)), Color = stone, Material = Enum.Material.Slate }, root)
  Util.part({ Size = V3(0.7, 0.6, 0.7), CFrame = CFrame.new(pos + V3(0, 6.6, 0)), Color = stone, Material = Enum.Material.Slate }, root)
  Util.light(lamp, C(255, 170, 90), 2.2, 20)
end

function World.build()
  lightingSetup()
  local root = N("Folder", { Name = "Arene" }, workspace)
  local rng = Random.new(7)
  -- sol : papier de riz, bord brûlé
  local floor = Util.part({ Shape = Enum.PartType.Cylinder, Size = V3(2, World.RADIUS * 2, World.RADIUS * 2), CFrame = CFrame.new(0, -1, 0) * CFrame.Angles(0, 0, math.pi / 2),
    Color = C(236, 224, 198), Material = Enum.Material.SmoothPlastic }, root)
  floor.Name = "Papier"
  floor.CanCollide = true
  floor.CanQuery = true
  floor.CastShadow = false
  local rim = Util.part({ Shape = Enum.PartType.Cylinder, Size = V3(1.9, World.RADIUS * 2 + 10, World.RADIUS * 2 + 10), CFrame = CFrame.new(0, -1.1, 0) * CFrame.Angles(0, 0, math.pi / 2),
    Color = C(70, 46, 36), Material = Enum.Material.SmoothPlastic }, root)
  rim.CastShadow = false
  local ground = Util.part({ Size = V3(1200, 2, 1200), CFrame = CFrame.new(0, -2.2, 0), Color = C(198, 178, 150), Material = Enum.Material.SmoothPlastic }, root)
  ground.CastShadow = false
  -- grand ensō peint au sol (bord de l'arène) : taches qui se chevauchent le long du cercle = trait brossé, pas un anneau net
  local deco = Util.part({ Transparency = 1, Size = V3(170, 0.05, 170), CFrame = CFrame.new(0, 0.02, 0), Material = Enum.Material.SmoothPlastic }, root)
  local sg = N("SurfaceGui", { Face = Enum.NormalId.Top, CanvasSize = Vector2.new(2048, 2048), LightInfluence = 1 }, deco)
  local steps = 220
  for i = 0, steps do
    local u = i / steps
    local a = 0.6 + u * math.pi * 2 * 0.88
    local press = (u < 0.06) and (0.5 + u * 8) or ((u > 0.8) and math.max(0.15, 1 - (u - 0.8) * 4) or 1)
    local r = 0.47 + 0.006 * math.sin(u * 40)
    local s = (0.016 + rng:NextNumber(0, 0.008)) * press
    local f = N("Frame", { AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.fromScale(0.5 + math.cos(a) * r, 0.5 + math.sin(a) * r), Size = UDim2.fromScale(s, s * rng:NextNumber(0.6, 1)),
      Rotation = math.deg(a), BackgroundColor3 = C(24, 20, 28), BackgroundTransparency = 0.08 + (1 - press) * 0.3, BorderSizePixel = 0 }, sg)
    N("UICorner", { CornerRadius = UDim.new(0.5, 0) }, f)
  end
  -- sceau de l'atelier, rouge, à l'entrée
  local seal = N("Frame", { AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.fromScale(0.5, 0.86), Size = UDim2.fromScale(0.05, 0.05), Rotation = 4, BackgroundColor3 = C(190, 28, 32), BorderSizePixel = 0 }, sg)
  N("UICorner", { CornerRadius = UDim.new(0.08, 0) }, seal)
  N("TextLabel", { Size = UDim2.fromScale(1, 1), BackgroundTransparency = 1, Text = "書", TextScaled = true, Font = Enum.Font.SourceSansBold, TextColor3 = C(244, 234, 210) }, seal)
  -- montagnes en lavis (3 plans)
  local layers = { { 230, C(90, 84, 102), 40, 70 }, { 320, C(140, 128, 140), 60, 110 }, { 430, C(190, 170, 168), 80, 150 } }
  for _, L in ipairs(layers) do
    for i = 1, 16 do
      local a = (i / 16) * math.pi * 2 + rng:NextNumber(-0.15, 0.15)
      local pos = V3(math.cos(a) * L[1], -2, math.sin(a) * L[1])
      local h = rng:NextNumber(L[3], L[4])
      mountain(root, pos, h, L[2], rng)
    end
  end
  -- bambous et lanternes au bord
  for i = 1, 10 do
    local a = (i / 10) * math.pi * 2 + 0.3
    bamboo(root, V3(math.cos(a) * (World.RADIUS + 6), 0, math.sin(a) * (World.RADIUS + 6)), rng)
  end
  for i = 1, 8 do
    local a = (i / 8) * math.pi * 2
    lantern(root, V3(math.cos(a) * (World.RADIUS - 6), 0, math.sin(a) * (World.RADIUS - 6)))
  end
  -- pétales et poussière dorée dans l'air
  local host = Util.host(CFrame.new(0, 24, 0), 1, root)
  host.Size = V3(180, 40, 180)
  Util.emitter(host, { Texture = Util.TEX.spark, Color = Util.csq2(C(255, 220, 160), C(255, 180, 120)), Shape = Enum.ParticleEmitterShape.Box, ShapeStyle = Enum.ParticleEmitterShapeStyle.Volume,
    Rate = 26, Lifetime = NumberRange.new(6, 10), Speed = NumberRange.new(0.3, 1.2), SpreadAngle = Vector2.new(180, 180), Size = Util.nsq({ { 0, 0.1 }, { 0.5, 0.22 }, { 1, 0.1 } }),
    Transparency = Util.nsq({ { 0, 1 }, { 0.2, 0.3 }, { 0.8, 0.5 }, { 1, 1 } }), LightEmission = 0.6 })
  return root
end

return World
