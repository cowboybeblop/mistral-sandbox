-- Rig : personnage R15 « bloc » construit par script, FK maison + IK des bras pour le sabre.
-- Les pièces sont ancrées, sans soudure : tout est posé par CFrame (workspace:BulkMoveTo).
-- Formule Roblox : Part1 = Part0 * C0 * Transform * C1^-1.
--
-- Bras pilotés par direction (repère du haut du torse : X droite, Y haut, -Z avant) :
--   RA = { az, el, faz, fel, baz, bel } : bras, avant-bras, LAME (az 0 = avant, +90 = gauche, el +90 = haut)
--   LA = { az, el, faz, fel, g }        : bras gauche libre ; g (0..1) = main gauche posée sur la poignée
-- Les angles se lisent comme une boussole : interpoler az de -150 à +80 fait balayer la lame devant le corps.
local Util = require(script.Parent.Util)
local N = Util.N
local V3 = Vector3.new
local C = Color3.fromRGB

local Rig = {}
Rig.__index = Rig

Rig.PARTS = {
  { "HumanoidRootPart", V3(2, 2, 1), "hidden" },
  { "LowerTorso", V3(2, 0.4, 1), "pants" },
  { "UpperTorso", V3(2, 1.6, 1), "coat" },
  { "Head", V3(1.2, 1.2, 1.2), "skin" },
  { "RightUpperArm", V3(1, 1.2, 1), "coat" },
  { "RightLowerArm", V3(1, 1.1, 1), "coat" },
  { "RightHand", V3(1, 0.4, 1), "glove" },
  { "LeftUpperArm", V3(1, 1.2, 1), "coat" },
  { "LeftLowerArm", V3(1, 1.1, 1), "coat" },
  { "LeftHand", V3(1, 0.4, 1), "glove" },
  { "RightUpperLeg", V3(1, 1.2, 1), "pants" },
  { "RightLowerLeg", V3(1, 1.1, 1), "pants" },
  { "RightFoot", V3(1, 0.3, 1.3), "boots" },
  { "LeftUpperLeg", V3(1, 1.2, 1), "pants" },
  { "LeftLowerLeg", V3(1, 1.1, 1), "pants" },
  { "LeftFoot", V3(1, 0.3, 1.3), "boots" },
}

Rig.JOINTS = {
  { "Root", "HumanoidRootPart", "LowerTorso", V3(0, -0.2, 0), V3(0, 0, 0) },
  { "Waist", "LowerTorso", "UpperTorso", V3(0, 0.2, 0), V3(0, -0.8, 0) },
  { "Neck", "UpperTorso", "Head", V3(0, 0.8, 0), V3(0, -0.6, 0) },
  { "RightShoulder", "UpperTorso", "RightUpperArm", V3(1.5, 0.65, 0), V3(0, 0.45, 0) },
  { "RightElbow", "RightUpperArm", "RightLowerArm", V3(0, -0.55, 0), V3(0, 0.55, 0) },
  { "RightWrist", "RightLowerArm", "RightHand", V3(0, -0.55, 0), V3(0, 0.2, 0) },
  { "LeftShoulder", "UpperTorso", "LeftUpperArm", V3(-1.5, 0.65, 0), V3(0, 0.45, 0) },
  { "LeftElbow", "LeftUpperArm", "LeftLowerArm", V3(0, -0.55, 0), V3(0, 0.55, 0) },
  { "LeftWrist", "LeftLowerArm", "LeftHand", V3(0, -0.55, 0), V3(0, 0.2, 0) },
  { "RightHip", "LowerTorso", "RightUpperLeg", V3(0.5, -0.2, 0), V3(0, 0.6, 0) },
  { "RightKnee", "RightUpperLeg", "RightLowerLeg", V3(0, -0.6, 0), V3(0, 0.55, 0) },
  { "RightAnkle", "RightLowerLeg", "RightFoot", V3(0, -0.55, 0), V3(0, 0.15, 0.15) },
  { "LeftHip", "LowerTorso", "LeftUpperLeg", V3(-0.5, -0.2, 0), V3(0, 0.6, 0) },
  { "LeftKnee", "LeftUpperLeg", "LeftLowerLeg", V3(0, -0.6, 0), V3(0, 0.55, 0) },
  { "LeftAnkle", "LeftLowerLeg", "LeftFoot", V3(0, -0.55, 0), V3(0, 0.15, 0.15) },
}

-- palette du Calligraphe : encre, marine, or, braise (le néon est plus profond que la palette)
Rig.COL = {
  ink = C(16, 14, 22), navy = C(28, 30, 48), navy2 = C(40, 42, 66), gold = C(206, 152, 58), gold2 = C(240, 196, 100),
  ember = C(255, 104, 16), emberHot = C(255, 170, 60), steel = C(46, 44, 54), sash = C(226, 104, 26), mask = C(70, 68, 80),
}
local K = Rig.COL

local STYLES = {
  calli = { skin = C(44, 40, 50), coat = K.navy, pants = C(22, 22, 32), boots = K.ink, glove = K.ink, hidden = C(255, 255, 255) },
  dummy = { skin = C(176, 150, 104), coat = C(150, 124, 82), pants = C(130, 106, 70), boots = C(96, 78, 54), glove = C(160, 134, 90), hidden = C(255, 255, 255) },
}

------------------------------------------------------------------ sabre (repère du sabre : -Z = lame, -Y = tranchant)
Rig.SWORD_GRIP = CFrame.new(0, -0.05, 0)
local BLADE = {}
local BLADE_PTS = {}
do
  local cf = CFrame.new(0, 0, -0.55)
  BLADE_PTS[1] = cf.Position
  for k = 0, 4 do
    BLADE[#BLADE + 1] = { cf = cf * CFrame.new(0, 0, -0.675), h = 0.58 - k * 0.05 }
    cf = cf * CFrame.new(0, 0, -1.35) * CFrame.Angles(math.rad(3.5), 0, 0)
    BLADE_PTS[#BLADE_PTS + 1] = cf.Position
  end
  Rig.TIP_CF = cf
  BLADE_PTS[#BLADE_PTS + 1] = (cf * CFrame.new(0, -0.12, -1.0)).Position
end
local bladeLen = {}
local totalLen = 0
for i = 2, #BLADE_PTS do
  bladeLen[i] = (BLADE_PTS[i] - BLADE_PTS[i - 1]).Magnitude
  totalLen = totalLen + bladeLen[i]
end
Rig.BLADE_LEN = totalLen
-- point de la lame à la fraction f (0 = garde, 1 = pointe), dans le repère du sabre
function Rig.bladeLocal(f)
  local d = math.clamp(f, 0, 1.2) * totalLen
  for i = 2, #BLADE_PTS do
    if d <= bladeLen[i] or i == #BLADE_PTS then
      local u = d / bladeLen[i]
      return BLADE_PTS[i - 1]:Lerp(BLADE_PTS[i], u)
    end
    d = d - bladeLen[i]
  end
  return BLADE_PTS[#BLADE_PTS]
end

------------------------------------------------------------------ accessoires et chaînes
local function accessories(kind)
  local L, chains = {}, {}
  local SP, NE = Enum.Material.SmoothPlastic, Enum.Material.Neon
  local function add(name, parent, size, off, color, mat, flags)
    local a = { name = name, parent = parent, size = size, off = off, color = color, mat = mat or SP }
    if flags then for k, v in pairs(flags) do a[k] = v end end
    L[#L + 1] = a
    return a
  end
  local function chain(name, parent, off, rest, n, len, w, th, colors, opts)
    local c = { name = name, parent = parent, off = off, rest = rest.Unit, n = n, len = len, w = w, th = th, colors = colors,
      stiff = 0.16, damp = 0.1, grav = 40, axis = "x" }
    if opts then for k, v in pairs(opts) do c[k] = v end end
    chains[#chains + 1] = c
  end
  if kind == "dummy" then
    add("Paille", "UpperTorso", V3(2.2, 1.7, 1.2), CFrame.new(0, 0, 0), C(196, 168, 112), Enum.Material.Fabric, {})
    add("Corde", "UpperTorso", V3(2.26, 0.22, 1.26), CFrame.new(0, -0.3, 0), C(120, 84, 52), nil, {})
    add("Cible", "UpperTorso", V3(1.0, 1.0, 0.1), CFrame.new(0, 0.15, -0.62) * CFrame.Angles(0, 0, math.pi / 4), C(196, 32, 36), nil, {})
    add("CibleCentre", "UpperTorso", V3(0.42, 0.42, 0.12), CFrame.new(0, 0.15, -0.64) * CFrame.Angles(0, 0, math.pi / 4), C(245, 235, 210), nil, {})
    add("Chapeau", "Head", V3(2.6, 0.2, 2.6), CFrame.new(0, 0.62, 0), C(150, 120, 74), Enum.Material.Fabric, {})
    add("Calotte", "Head", V3(1.1, 0.5, 1.1), CFrame.new(0, 0.9, 0), C(150, 120, 74), Enum.Material.Fabric, {})
    return L, chains
  end
  ---------------------------------------------------------------- Calligraphe
  -- tête : casque, visière de braise, masque, cornes, crête
  add("Casque", "Head", V3(1.36, 0.64, 1.36), CFrame.new(0, 0.36, 0.02), K.navy)
  add("CasqueBord", "Head", V3(1.42, 0.12, 1.42), CFrame.new(0, 0.06, 0.02), K.gold, nil, { trim = true })
  add("Crete", "Head", V3(0.18, 0.24, 1.3), CFrame.new(0, 0.72, 0), K.gold, nil, { trim = true })
  add("Visiere", "Head", V3(1.04, 0.16, 0.08), CFrame.new(0, -0.02, -0.63), K.ember, NE, { glow = true, eye = true })
  add("Masque", "Head", V3(1.02, 0.46, 0.1), CFrame.new(0, -0.34, -0.62), K.mask)
  add("MasqueFente", "Head", V3(0.06, 0.3, 0.04), CFrame.new(0, -0.32, -0.68), K.gold, nil, { trim = true })
  for _, s in ipairs({ 1, -1 }) do
    local cf = CFrame.new(0.5 * s, 0.5, -0.05)
    local dirs = { V3(0.9 * s, 0.9, 0.45), V3(0.45 * s, 1.0, 0.8), V3(0.1 * s, 0.7, 1.0) }
    local cols = { K.navy, K.gold, K.ember }
    local p = cf.Position
    for k = 1, 3 do
      local d = dirs[k].Unit
      local len = 0.75 - k * 0.1
      local th = 0.32 - k * 0.07
      local center = p + d * (len / 2)
      local right = d:Cross(V3(0, 0, 1))
      if right.Magnitude < 0.01 then right = V3(1, 0, 0) end
      add("Corne" .. (s > 0 and "D" or "G") .. k, "Head", V3(th, len + 0.12, th), CFrame.fromMatrix(center, right.Unit, d), cols[k], k == 3 and NE or SP, { glow = (k == 3), trim = (k == 2) })
      p = p + d * len
    end
  end
  add("Attache", "Head", V3(0.42, 0.28, 0.42), CFrame.new(0, 0.64, 0.5), K.gold, nil, { trim = true })
  chain("Natte", "Head", CFrame.new(0, 0.64, 0.56), V3(0, -0.55, 1), 5, 0.55, 0.34, 0.3, { K.ink, K.ink, K.ink, K.ink, K.ember }, { stiff = 0.12, grav = 34 })
  -- torse : plastron, col, épaulières, harnais du dos (cadre de calligraphe), ceinture
  add("Plastron", "UpperTorso", V3(1.6, 1.2, 0.1), CFrame.new(0, 0.05, -0.55), K.ink)
  add("TraitD", "UpperTorso", V3(0.12, 1.34, 0.06), CFrame.new(0.32, 0.05, -0.61) * CFrame.Angles(0, 0, math.rad(22)), K.gold, nil, { trim = true })
  add("TraitG", "UpperTorso", V3(0.12, 1.34, 0.06), CFrame.new(-0.32, 0.05, -0.61) * CFrame.Angles(0, 0, math.rad(-22)), K.gold, nil, { trim = true })
  add("Col", "UpperTorso", V3(1.3, 0.26, 1.12), CFrame.new(0, 0.84, 0), K.gold, nil, { trim = true })
  for _, s in ipairs({ 1, -1 }) do
    local arm = s > 0 and "RightUpperArm" or "LeftUpperArm"
    local tag = s > 0 and "D" or "G"
    add("Epauliere" .. tag, arm, V3(1.5, 0.3, 1.4), CFrame.new(0.12 * s, 0.56, 0) * CFrame.Angles(0, 0, -0.32 * s), K.ink)
    add("EpauliereOr" .. tag, arm, V3(1.56, 0.08, 1.46), CFrame.new(0.14 * s, 0.73, 0) * CFrame.Angles(0, 0, -0.32 * s), K.gold, nil, { trim = true })
    add("Epauliere2" .. tag, arm, V3(1.3, 0.26, 1.24), CFrame.new(0.2 * s, 0.3, 0) * CFrame.Angles(0, 0, -0.42 * s), K.navy2)
    local fore = s > 0 and "RightLowerArm" or "LeftLowerArm"
    add("Manchette" .. tag, fore, V3(1.36, 0.5, 1.36), CFrame.new(0, -0.3, 0), K.navy2)
    add("ManchetteOr" .. tag, fore, V3(1.42, 0.1, 1.42), CFrame.new(0, -0.56, 0), K.gold, nil, { trim = true })
    local shin = s > 0 and "RightLowerLeg" or "LeftLowerLeg"
    add("Genouillere" .. tag, shin, V3(1.08, 0.42, 0.2), CFrame.new(0, 0.42, -0.55), K.gold, nil, { trim = true })
    local foot = s > 0 and "RightFoot" or "LeftFoot"
    add("Semelle" .. tag, foot, V3(1.04, 0.08, 1.36), CFrame.new(0, -0.14, 0), K.ember, NE, { glow = true })
  end
  -- cadre de calligraphe dans le dos : entretoises collées au dos, montants, traverses, panneau, sceau
  for _, x in ipairs({ -0.6, 0.6 }) do add("Entretoise", "UpperTorso", V3(0.2, 0.2, 0.62), CFrame.new(x, 0.3, 0.76), K.gold) end
  for _, x in ipairs({ -1.0, 1.0 }) do add("Montant", "UpperTorso", V3(0.2, 3.4, 0.2), CFrame.new(x, 0.7, 1.06), K.ink) end
  for _, y in ipairs({ -0.9, 0.5, 2.3 }) do add("Traverse", "UpperTorso", V3(2.2, 0.2, 0.2), CFrame.new(0, y, 1.06), K.gold, nil, { trim = true }) end
  add("Rouleau", "UpperTorso", V3(1.8, 3.1, 0.08), CFrame.new(0, 0.7, 1.12), K.ink)
  add("SceauDos", "UpperTorso", V3(0.62, 0.62, 0.06), CFrame.new(0, 1.0, 1.18) * CFrame.Angles(0, 0, math.pi / 4), K.ember, NE, { glow = true })
  for _, x in ipairs({ -1.0, 1.0 }) do
    local b = add("Pommeau", "UpperTorso", V3(0.4, 0.4, 0.4), CFrame.new(x, 2.5, 1.06), K.gold, nil, { trim = true })
    b.shape = Enum.PartType.Ball
    chain("Gland", "UpperTorso", CFrame.new(x, 2.3, 1.2), V3(0, -1, 0.2), 3, 0.42, 0.16, 0.16, { K.ember, K.ember, K.ember })
  end
  -- ceinture d'écharpe et pans de robe
  add("Echarpe", "LowerTorso", V3(2.12, 0.36, 1.12), CFrame.new(0, 0.02, 0), K.sash)
  add("Noeud", "LowerTorso", V3(0.46, 0.46, 0.3), CFrame.new(-0.55, 0, -0.62), K.sash)
  chain("Ruban", "LowerTorso", CFrame.new(-0.55, -0.16, -0.66), V3(-0.1, -1, -0.2), 3, 0.5, 0.24, 0.06, { K.sash, K.sash, K.ember })
  chain("PanAvant", "LowerTorso", CFrame.new(0, -0.18, -0.46), V3(0, -1, -0.12), 3, 0.75, 1.5, 0.1, { K.navy2, K.navy2, K.gold }, { stiff = 0.22 })
  chain("PanArriere", "LowerTorso", CFrame.new(0, -0.18, 0.46), V3(0, -1, 0.18), 4, 0.8, 1.9, 0.1, { K.navy, K.navy, K.navy, K.gold }, { stiff = 0.18 })
  chain("PanD", "LowerTorso", CFrame.new(1.02, -0.18, 0), V3(0.2, -1, 0), 3, 0.7, 0.9, 0.1, { K.navy, K.navy, K.gold }, { axis = "z", stiff = 0.2 })
  chain("PanG", "LowerTorso", CFrame.new(-1.02, -0.18, 0), V3(-0.2, -1, 0), 3, 0.7, 0.9, 0.1, { K.navy, K.navy, K.gold }, { axis = "z", stiff = 0.2 })
  -- sabre : nodachi courbe, tranchant de braise, dos doré (pièces dans le repère de la main droite)
  local G = Rig.SWORD_GRIP
  add("Poignee", "RightHand", V3(0.3, 0.3, 2.3), G * CFrame.new(0, 0, 0.75), K.ink, nil, { sword = true })
  for _, z in ipairs({ 0.15, 0.75, 1.35 }) do add("Bague", "RightHand", V3(0.34, 0.34, 0.1), G * CFrame.new(0, 0, z), K.gold, nil, { sword = true, trim = true }) end
  add("PommeauSabre", "RightHand", V3(0.44, 0.44, 0.3), G * CFrame.new(0, 0, 1.95), K.gold, nil, { sword = true })
  add("PommeauBraise", "RightHand", V3(0.3, 0.3, 0.1), G * CFrame.new(0, 0, 2.13), K.ember, NE, { sword = true, glow = true })
  local garde = add("Garde", "RightHand", V3(0.2, 1.2, 1.2), G * CFrame.new(0, 0, -0.45) * CFrame.Angles(0, math.pi / 2, 0), K.gold, nil, { sword = true, trim = true })
  garde.shape = Enum.PartType.Cylinder
  for i, b in ipairs(BLADE) do
    add("Lame" .. i, "RightHand", V3(0.14, b.h, 1.42), G * b.cf, K.steel, nil, { sword = true, ghost = true, blade = i })
    add("Tranchant" .. i, "RightHand", V3(0.08, 0.12, 1.42), G * b.cf * CFrame.new(0, -b.h / 2 - 0.04, 0), K.ember, NE, { sword = true, glow = true, ghost = true, edge = true })
    add("Dos" .. i, "RightHand", V3(0.17, 0.07, 1.42), G * b.cf * CFrame.new(0, b.h / 2 + 0.02, 0), K.gold, nil, { sword = true, trim = true })
  end
  add("Pointe", "RightHand", V3(0.14, BLADE[#BLADE].h, 1.0), G * Rig.TIP_CF * CFrame.new(0, 0, -0.5), K.steel, nil, { sword = true, ghost = true, class = "WedgePart" })
  add("PointeBraise", "RightHand", V3(0.08, 0.12, 0.9), G * Rig.TIP_CF * CFrame.new(0, -BLADE[#BLADE].h / 2 - 0.04, -0.45), K.ember, NE, { sword = true, glow = true, edge = true })
  chain("GlandSabre", "RightHand", G * CFrame.new(0, 0, 2.2), V3(0, -1, 0.3), 3, 0.38, 0.14, 0.14, { K.ember, K.ember, K.gold }, { stiff = 0.1 })
  return L, chains
end

------------------------------------------------------------------ construction
function Rig.build(opts)
  local self = setmetatable({}, Rig)
  local kind = opts.kind or "calli"
  local style = STYLES[kind] or STYLES.calli
  self.kind = kind
  self.name = opts.name or "Rig"
  self.cf = CFrame.new()
  self.base = CFrame.new()
  self.lift = 0
  self.snap = true
  self.model = N("Model", { Name = self.name }, opts.parent or workspace)
  self.parts, self.partList = {}, {}
  for _, def in ipairs(Rig.PARTS) do
    local key = def[3]
    local p = N("Part", {
      Name = def[1], Size = def[2], Anchored = true, CanCollide = false, CanQuery = false, CanTouch = false, CastShadow = (key ~= "hidden"),
      Material = Enum.Material.SmoothPlastic, Color = style[key] or Color3.new(0.5, 0.5, 0.5), Transparency = (key == "hidden") and 1 or 0,
    }, self.model)
    self.parts[def[1]] = p
    self.partList[#self.partList + 1] = p
  end
  self.model.PrimaryPart = self.parts.HumanoidRootPart
  local accs, chains = accessories(kind)
  self.acc = {}
  for _, a in ipairs(accs) do
    local props = { Name = a.name, Size = a.size, Anchored = true, CanCollide = false, CanQuery = false, CanTouch = false, CastShadow = not a.glow, Material = a.mat, Color = a.color }
    if a.shape then props.Shape = a.shape end
    a.part = N(a.class or "Part", props, self.model)
    self.acc[#self.acc + 1] = a
    self.partList[#self.partList + 1] = a.part
  end
  self.chains = {}
  for _, c in ipairs(chains) do
    c.links, c.x, c.px = {}, {}, {}
    for i = 1, c.n do
      local w = c.w * (1 - 0.12 * (i - 1) / c.n)
      local col = c.colors[i] or c.colors[#c.colors]
      c.links[i] = N("Part", { Name = c.name .. i, Size = V3(w, c.len * 1.08, c.th), Anchored = true, CanCollide = false, CanQuery = false, CanTouch = false,
        Material = (col == K.ember) and Enum.Material.Neon or Enum.Material.SmoothPlastic, Color = col, CastShadow = false }, self.model)
      self.partList[#self.partList + 1] = c.links[i]
    end
    self.chains[#self.chains + 1] = c
  end
  self.joints = {}
  for i, j in ipairs(Rig.JOINTS) do
    self.joints[i] = { name = j[1], parent = j[2], child = j[3], c0 = CFrame.new(j[4]), c1inv = CFrame.new(-j[5]) }
  end
  self.sleeping = false
  self.awakened = false
  self:applyPose({}, true)
  self:resetChains()
  return self
end

------------------------------------------------------------------ IK des bras
local function dirOf(az, el)
  local a, e = math.rad(az), math.rad(el)
  return V3(-math.sin(a) * math.cos(e), math.sin(e), -math.cos(a) * math.cos(e))
end
Rig.dirOf = dirOf

-- rotation qui envoie (0,-1,0) sur a ; le coude plie vers f (axe -Z local)
local function armFrame(a, f)
  local fp = f - a * f:Dot(a)
  if fp.Magnitude < 1e-3 then
    local alt = (math.abs(a.Y) < 0.9) and V3(0, 1, 0) or V3(0, 0, -1)
    fp = alt - a * alt:Dot(a)
  end
  fp = fp.Unit
  local Y = -a
  local Z = -fp
  return CFrame.fromMatrix(V3(0, 0, 0), Y:Cross(Z), Y, Z)
end

local function minimalRot(u, v)
  local d = math.clamp(u:Dot(v), -1, 1)
  local axis = u:Cross(v)
  if axis.Magnitude < 1e-5 then
    if d > 0 then return CFrame.new() end
    return CFrame.Angles(math.pi, 0, 0)
  end
  return CFrame.fromAxisAngle(axis.Unit, math.acos(d))
end

local L1, L2 = 1.0, 1.3
local SHOULDER_L = V3(-1.5, 0.65, 0)

-- bras droit : renvoie les Transform épaule, coude, poignet
local function solveRight(RA)
  local a = dirOf(RA[1], RA[2])
  local f = dirOf(RA[3], RA[4])
  local b = dirOf(RA[5], RA[6])
  local rs = armFrame(a, f)
  local bend = math.acos(math.clamp(a:Dot(f), -1, 1))
  local re = CFrame.Angles(bend, 0, 0)
  local rf = rs * re
  local bl = rf:VectorToObjectSpace(b)
  local rw = minimalRot(V3(0, 0, -1), bl)
  return rs, re, rw
end

-- bras gauche : IK à deux segments vers un point du repère du torse (pôle du coude : bas, extérieur)
local function solveReach(target, pole)
  local S = SHOULDER_L
  local d = target - S
  local D = math.clamp(d.Magnitude, 0.35, L1 + L2 - 0.02)
  local u = d.Unit
  local cosA = math.clamp((L1 * L1 + D * D - L2 * L2) / (2 * L1 * D), -1, 1)
  local sinA = math.sqrt(1 - cosA * cosA)
  local g = pole - u * pole:Dot(u)
  if g.Magnitude < 1e-3 then g = V3(0, -1, 0) - u * (-u.Y) end
  g = g.Unit
  local a = u * cosA + g * sinA
  local E = S + a * L1
  local P = S + u * D
  local df = (P - E).Unit
  local rs = armFrame(a, df)
  local bend = math.acos(math.clamp(a:Dot(df), -1, 1))
  return rs, CFrame.Angles(bend, 0, 0)
end

local function eul(t)
  if not t then return nil end
  return CFrame.Angles(math.rad(t[1] or 0), math.rad(t[2] or 0), math.rad(t[3] or 0))
end

-- calcule les CFrames de toutes les pièces dans le repère du personnage (avant plantage au sol)
function Rig:solve(pose)
  local world = {}
  local rp = pose.RootPos
  local rootLocal = CFrame.new(0, 3, 0)
  if rp then rootLocal = rootLocal * CFrame.new(rp[1] or 0, rp[2] or 0, rp[3] or 0) end
  world.HumanoidRootPart = rootLocal
  local rs, re, rw
  if pose.RA then rs, re, rw = solveRight(pose.RA) end
  local ls, le
  for _, j in ipairs(self.joints) do
    local t
    local n = j.name
    if pose.RA and n == "RightShoulder" then t = rs
    elseif pose.RA and n == "RightElbow" then t = re
    elseif pose.RA and n == "RightWrist" then t = rw
    elseif pose.LA and n == "LeftShoulder" then
      local LA = pose.LA
      local g = LA[5] or 0
      local a = dirOf(LA[1], LA[2])
      local f = dirOf(LA[3], LA[4])
      if g > 0.001 and world.RightHand then
        local free = SHOULDER_L + a * L1 + f * L2
        local gripW = (world.RightHand * Rig.SWORD_GRIP * CFrame.new(0, 0, 0.95)).Position
        local grip = world.UpperTorso:PointToObjectSpace(gripW)
        ls, le = solveReach(free:Lerp(grip, g), V3(-0.6, -1, 0.4))
      else
        ls = armFrame(a, f)
        le = CFrame.Angles(math.acos(math.clamp(a:Dot(f), -1, 1)), 0, 0)
      end
      t = ls
    elseif pose.LA and n == "LeftElbow" then t = le
    else t = eul(pose[n]) end
    local cf = world[j.parent] * j.c0
    if t then cf = cf * t end
    world[j.child] = cf * j.c1inv
  end
  local shift = 0
  if self.snap then
    local lowest = 1e9
    for _, fn in ipairs({ "RightFoot", "LeftFoot" }) do
      local c = world[fn]
      local ext = math.abs(c.RightVector.Y) * 0.5 + math.abs(c.UpVector.Y) * 0.15 + math.abs(c.LookVector.Y) * 0.65
      local low = c.Y - ext
      if low < lowest then lowest = low end
    end
    shift = -lowest * (pose.Snap or 1)
  end
  return world, shift
end

local moveList, moveCF = {}, {}
function Rig:applyPose(pose, force)
  if self.sleeping and not force then return end
  local world, shift = self:solve(pose)
  local base = self.cf * CFrame.new(0, shift + self.lift + (pose.Lift or 0), 0)
  self.base = base
  self.world = world
  self.shift = shift
  local n = 0
  for _, def in ipairs(Rig.PARTS) do
    n = n + 1
    moveList[n] = self.parts[def[1]]
    moveCF[n] = base * world[def[1]]
  end
  for _, a in ipairs(self.acc) do
    n = n + 1
    moveList[n] = a.part
    moveCF[n] = base * world[a.parent] * a.off
  end
  for i = #moveList, n + 1, -1 do moveList[i] = nil moveCF[i] = nil end
  local ok = pcall(function() workspace:BulkMoveTo(moveList, moveCF, Enum.BulkMoveMode.FireCFrameChanged) end)
  if not ok then for i = 1, n do moveList[i].CFrame = moveCF[i] end end
end

-- point de lame (fraction f) dans le repère du personnage pour une pose donnée (sans rien bouger)
function Rig:bladeFor(world, shift, liftExtra, f)
  local off = CFrame.new(0, shift + liftExtra, 0) * world.RightHand * Rig.SWORD_GRIP
  return (off * CFrame.new(Rig.bladeLocal(f))).Position
end
function Rig:bladeWorld(f)
  if not self.world then return self.cf.Position end
  return (self.base * self.world.RightHand * Rig.SWORD_GRIP * CFrame.new(Rig.bladeLocal(f))).Position
end

------------------------------------------------------------------ chaînes (natte, pans de robe, glands)
function Rig:anchorCF(c)
  return self.base * self.world[c.parent] * c.off
end
function Rig:resetChains()
  if not self.world then return end
  for _, c in ipairs(self.chains) do
    local a = self:anchorCF(c)
    local d = a:VectorToWorldSpace(c.rest)
    for i = 1, c.n do
      c.x[i] = a.Position + d * (c.len * i)
      c.px[i] = c.x[i]
    end
  end
  self:updateChains(0)
end
local chainList, chainCF = {}, {}
function Rig:updateChains(dt)
  if self.sleeping or not self.world then return end
  local n = 0
  local g = V3(0, -1, 0)
  for _, c in ipairs(self.chains) do
    local a = self:anchorCF(c)
    local d = a:VectorToWorldSpace(c.rest)
    local prev = a.Position
    local side = (c.axis == "z") and a.LookVector or a.RightVector
    for i = 1, c.n do
      local x = c.x[i]
      local v = (x - c.px[i]) * (1 - c.damp)
      c.px[i] = x
      local target = prev + d * c.len
      x = x + v + g * (c.grav * dt * dt) + (target - x) * c.stiff
      local seg = x - prev
      if seg.Magnitude < 1e-4 then seg = d end
      x = prev + seg.Unit * c.len
      c.x[i] = x
      local Y = (prev - x).Unit
      local X = side - Y * side:Dot(Y)
      if X.Magnitude < 1e-3 then X = Y:Cross(V3(0, 0, 1)) end
      if X.Magnitude < 1e-3 then X = V3(1, 0, 0) end
      n = n + 1
      chainList[n] = c.links[i]
      chainCF[n] = CFrame.fromMatrix((prev + x) / 2, X.Unit, Y)
      prev = x
    end
  end
  for i = #chainList, n + 1, -1 do chainList[i] = nil chainCF[i] = nil end
  if n > 0 then
    local ok = pcall(function() workspace:BulkMoveTo(chainList, chainCF, Enum.BulkMoveMode.FireCFrameChanged) end)
    if not ok then for i = 1, n do chainList[i].CFrame = chainCF[i] end end
  end
end

------------------------------------------------------------------ apparence
function Rig:setGround(pos, yaw) self.cf = CFrame.new(pos) * CFrame.Angles(0, yaw or 0, 0) end
function Rig:getPos() return self.cf.Position end
function Rig:center() return (self.base * CFrame.new(0, 3, 0)).Position end
function Rig:partCF(name) return self.parts[name].CFrame end
function Rig:setSleep(flag) self.sleeping = flag end

-- « forme d'encre » : k = 0 normal, 1 = silhouette d'encre translucide (le néon reste allumé)
function Rig:setInk(k, color)
  color = color or K.ink
  if k > 0 and (self.inkK or 0) == 0 then
    self.orig = {}
    for _, p in ipairs(self.partList) do self.orig[p] = { p.Color, p.Transparency, p.Material } end
  end
  if not self.orig then return end
  for _, p in ipairs(self.partList) do
    local o = self.orig[p]
    if o[2] < 1 and o[3] ~= Enum.Material.Neon then
      p.Color = o[1]:Lerp(color, k)
      p.Transparency = o[2] + (0.45 - o[2]) * k
    end
  end
  self.inkK = k
end

-- éveil : liserés en braise, néon plus chaud, braises sur la lame, volutes d'encre
function Rig:setAwakened(on, pal)
  if self.awakened == on then return end
  self.awakened = on
  for _, a in ipairs(self.acc) do
    if a.trim then
      a.part.Color = on and K.emberHot or a.color
      a.part.Material = on and Enum.Material.Neon or a.mat
    elseif a.glow then
      a.part.Color = on and C(255, 200, 120) or a.color
    end
  end
  if on and not self.fx then
    self.fx = {}
    for _, a in ipairs(self.acc) do
      if a.blade and a.blade >= 2 then
        self.fx[#self.fx + 1] = Util.emitter(a.part, {
          Texture = Util.TEX.fire, Color = Util.csq({ { 0, C(255, 240, 200) }, { 0.3, K.emberHot }, { 1, K.ember } }), LightEmission = 1, Rate = 26,
          Lifetime = NumberRange.new(0.25, 0.5), Speed = NumberRange.new(1, 3), SpreadAngle = Vector2.new(20, 20), EmissionDirection = Enum.NormalId.Bottom,
          Size = Util.nsq({ { 0, 0.9 }, { 1, 0.1 } }), Transparency = Util.nsq({ { 0, 0.2 }, { 1, 1 } }), RotSpeed = NumberRange.new(-90, 90), Rotation = NumberRange.new(0, 360),
        })
        self.fx[#self.fx + 1] = Util.emitter(a.part, {
          Texture = Util.TEX.spark, Color = Util.csq2(K.emberHot, K.ember), LightEmission = 1, Rate = 10, Lifetime = NumberRange.new(0.5, 1.1),
          Speed = NumberRange.new(2, 6), Acceleration = V3(0, 8, 0), SpreadAngle = Vector2.new(60, 60), Size = Util.nsq({ { 0, 0.3 }, { 1, 0 } }),
        })
      end
    end
    self.fx[#self.fx + 1] = Util.emitter(self.parts.UpperTorso, {
      Texture = Util.TEX.smoke, Color = Util.csq2(C(20, 18, 26), C(50, 40, 50)), LightEmission = 0, LightInfluence = 0, Rate = 18,
      Lifetime = NumberRange.new(0.8, 1.4), Speed = NumberRange.new(1, 3), Acceleration = V3(0, 6, 0), SpreadAngle = Vector2.new(180, 180),
      Size = Util.nsq({ { 0, 0.6 }, { 1, 2.4 } }), Transparency = Util.nsq({ { 0, 0.55 }, { 0.6, 0.75 }, { 1, 1 } }), RotSpeed = NumberRange.new(-40, 40), Rotation = NumberRange.new(0, 360),
    })
  end
  if self.fx then for _, e in ipairs(self.fx) do e.Enabled = on end end
end

-- image rémanente : copie des pièces du corps et de la lame qui s'efface
function Rig:ghost(color, life, transp0, mat)
  local folder = N("Folder", { Name = "Ghost" }, Util.fxRoot())
  local parts = {}
  local t0 = transp0 or 0.35
  local function copy(src)
    parts[#parts + 1] = Util.part({ Size = src.Size * 1.02, CFrame = src.CFrame, Color = color, Transparency = t0, Material = mat or Enum.Material.Neon }, folder)
  end
  for _, def in ipairs(Rig.PARTS) do
    if def[1] ~= "HumanoidRootPart" then copy(self.parts[def[1]]) end
  end
  for _, a in ipairs(self.acc) do if a.ghost then copy(a.part) end end
  Util.over(life, function(a)
    for _, p in ipairs(parts) do p.Transparency = Util.lerp(t0, 1, a) end
  end, function() folder:Destroy() end)
  return parts
end

function Rig:destroy()
  if self.model then self.model:Destroy() end
end

return Rig
