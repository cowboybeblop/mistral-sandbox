-- Rig : mannequin R15 « bloc » construit par script, avec FK maison.
-- Pourquoi une FK maison ? Les Parts sont ancrées et AUCUNE soudure n'existe : chaque pièce est posée
-- par CFrame (workspace:BulkMoveTo). Pas de physique, pas de Motor6D, déterminisme total.
-- La pose utilise exactement la formule de Roblox : Part1 = Part0 * C0 * Transform * C1^-1
-- avec Transform = Angles(rx,ry,rz) (en degrés dans les données) : mêmes valeurs qu'une pose KeyframeSequence.
local Util = require(script.Parent.Util)
local N = Util.N

local Rig = {}
Rig.__index = Rig

-- nom, taille (studs), type de couleur
Rig.PARTS = {
  { "HumanoidRootPart", Vector3.new(2, 2, 1), "hidden" },
  { "LowerTorso", Vector3.new(2, 0.4, 1), "pants" },
  { "UpperTorso", Vector3.new(2, 1.6, 1), "coat" },
  { "Head", Vector3.new(1.2, 1.2, 1.2), "skin" },
  { "RightUpperArm", Vector3.new(1, 1.2, 1), "coat" },
  { "RightLowerArm", Vector3.new(1, 1.1, 1), "coat" },
  { "RightHand", Vector3.new(1, 0.4, 1), "glove" },
  { "LeftUpperArm", Vector3.new(1, 1.2, 1), "coat" },
  { "LeftLowerArm", Vector3.new(1, 1.1, 1), "coat" },
  { "LeftHand", Vector3.new(1, 0.4, 1), "glove" },
  { "RightUpperLeg", Vector3.new(1, 1.2, 1), "pants" },
  { "RightLowerLeg", Vector3.new(1, 1.1, 1), "pants" },
  { "RightFoot", Vector3.new(1, 0.3, 1.3), "boots" },
  { "LeftUpperLeg", Vector3.new(1, 1.2, 1), "pants" },
  { "LeftLowerLeg", Vector3.new(1, 1.1, 1), "pants" },
  { "LeftFoot", Vector3.new(1, 0.3, 1.3), "boots" },
}

-- nom, parent, enfant, C0 (dans le parent), C1 (dans l'enfant). L'ordre est celui du calcul (parents d'abord).
Rig.JOINTS = {
  { "Root", "HumanoidRootPart", "LowerTorso", Vector3.new(0, -0.2, 0), Vector3.new(0, 0, 0) },
  { "Waist", "LowerTorso", "UpperTorso", Vector3.new(0, 0.2, 0), Vector3.new(0, -0.8, 0) },
  { "Neck", "UpperTorso", "Head", Vector3.new(0, 0.8, 0), Vector3.new(0, -0.6, 0) },
  { "RightShoulder", "UpperTorso", "RightUpperArm", Vector3.new(1.5, 0.65, 0), Vector3.new(0, 0.45, 0) },
  { "RightElbow", "RightUpperArm", "RightLowerArm", Vector3.new(0, -0.55, 0), Vector3.new(0, 0.55, 0) },
  { "RightWrist", "RightLowerArm", "RightHand", Vector3.new(0, -0.55, 0), Vector3.new(0, 0.2, 0) },
  { "LeftShoulder", "UpperTorso", "LeftUpperArm", Vector3.new(-1.5, 0.65, 0), Vector3.new(0, 0.45, 0) },
  { "LeftElbow", "LeftUpperArm", "LeftLowerArm", Vector3.new(0, -0.55, 0), Vector3.new(0, 0.55, 0) },
  { "LeftWrist", "LeftLowerArm", "LeftHand", Vector3.new(0, -0.55, 0), Vector3.new(0, 0.2, 0) },
  { "RightHip", "LowerTorso", "RightUpperLeg", Vector3.new(0.5, -0.2, 0), Vector3.new(0, 0.6, 0) },
  { "RightKnee", "RightUpperLeg", "RightLowerLeg", Vector3.new(0, -0.6, 0), Vector3.new(0, 0.55, 0) },
  { "RightAnkle", "RightLowerLeg", "RightFoot", Vector3.new(0, -0.55, 0), Vector3.new(0, 0.15, 0.15) },
  { "LeftHip", "LowerTorso", "LeftUpperLeg", Vector3.new(-0.5, -0.2, 0), Vector3.new(0, 0.6, 0) },
  { "LeftKnee", "LeftUpperLeg", "LeftLowerLeg", Vector3.new(0, -0.6, 0), Vector3.new(0, 0.55, 0) },
  { "LeftAnkle", "LeftLowerLeg", "LeftFoot", Vector3.new(0, -0.55, 0), Vector3.new(0, 0.15, 0.15) },
}
Rig.JOINT_NAMES = {}
for i, j in ipairs(Rig.JOINTS) do Rig.JOINT_NAMES[i] = j[1] end

local STYLES = {
  hero = { skin = Color3.fromRGB(236, 190, 160), coat = Color3.fromRGB(24, 26, 40), pants = Color3.fromRGB(18, 19, 28), boots = Color3.fromRGB(12, 12, 16), glove = Color3.fromRGB(16, 16, 22), plate = Color3.fromRGB(44, 48, 66), hair = Color3.fromRGB(16, 16, 24) },
  dummy = { skin = Color3.fromRGB(150, 140, 120), coat = Color3.fromRGB(96, 88, 76), pants = Color3.fromRGB(82, 76, 66), boots = Color3.fromRGB(60, 56, 50), glove = Color3.fromRGB(110, 100, 86), plate = Color3.fromRGB(70, 64, 56), hair = Color3.fromRGB(60, 56, 50) },
}
Rig.STYLES = STYLES

local function colorOf(style, key)
  local c = style[key]
  if c then return c end
  return Color3.new(0.5, 0.5, 0.5)
end

-- accessoires : {nom, partie parente, taille, décalage CFrame, couleur ou clé, matière, tint, hair, forme}
local function accessories(kind, seed)
  local L = {}
  local function add(name, parent, size, off, color, mat, flags)
    local a = { name = name, parent = parent, size = size, off = off, color = color, mat = mat or Enum.Material.SmoothPlastic }
    if flags then for k, v in pairs(flags) do a[k] = v end end
    L[#L + 1] = a
  end
  local NEON = Enum.Material.Neon
  if kind == "dummy" then
    add("Cible", "UpperTorso", Vector3.new(1.1, 1.1, 0.1), CFrame.new(0, 0.1, -0.56) * CFrame.Angles(0, 0, math.pi / 4), Color3.fromRGB(255, 60, 60), NEON, { tint = false })
    add("CibleCentre", "UpperTorso", Vector3.new(0.5, 0.5, 0.12), CFrame.new(0, 0.1, -0.58) * CFrame.Angles(0, 0, math.pi / 4), Color3.fromRGB(255, 255, 255), NEON, {})
    add("Bandeau", "Head", Vector3.new(1.26, 0.2, 1.26), CFrame.new(0, 0.2, 0), Color3.fromRGB(255, 80, 60), NEON, {})
    return L
  end
  -- héros / mannequins
  add("Plastron", "UpperTorso", Vector3.new(1.7, 1.15, 0.14), CFrame.new(0, 0.1, -0.56), "plate", nil, {})
  add("Emblème", "UpperTorso", Vector3.new(0.5, 0.5, 0.08), CFrame.new(0, 0.18, -0.65) * CFrame.Angles(0, 0, math.pi / 4), "accent", NEON, { tint = true })
  add("Ceinture", "LowerTorso", Vector3.new(2.1, 0.24, 1.1), CFrame.new(0, 0, 0), "plate", nil, {})
  add("Boucle", "LowerTorso", Vector3.new(0.34, 0.2, 0.1), CFrame.new(0, 0, -0.58), "accent", NEON, { tint = true })
  add("EpauletteD", "RightUpperArm", Vector3.new(1.18, 0.34, 1.18), CFrame.new(0, 0.5, 0), "plate", nil, {})
  add("EpauletteG", "LeftUpperArm", Vector3.new(1.18, 0.34, 1.18), CFrame.new(0, 0.5, 0), "plate", nil, {})
  add("BrassardD", "RightLowerArm", Vector3.new(1.08, 0.14, 1.08), CFrame.new(0, 0.05, 0), "accent", NEON, { tint = true })
  add("BrassardG", "LeftLowerArm", Vector3.new(1.08, 0.14, 1.08), CFrame.new(0, 0.05, 0), "accent", NEON, { tint = true })
  add("PoingD", "RightHand", Vector3.new(1.06, 0.12, 1.06), CFrame.new(0, 0.1, 0), "accent", NEON, { tint = true })
  add("PoingG", "LeftHand", Vector3.new(1.06, 0.12, 1.06), CFrame.new(0, 0.1, 0), "accent", NEON, { tint = true })
  add("GenouillereD", "RightLowerLeg", Vector3.new(1.06, 0.3, 1.06), CFrame.new(0, 0.5, 0), "plate", nil, {})
  add("GenouillereG", "LeftLowerLeg", Vector3.new(1.06, 0.3, 1.06), CFrame.new(0, 0.5, 0), "plate", nil, {})
  add("BotteD", "RightFoot", Vector3.new(1.02, 0.07, 1.34), CFrame.new(0, 0.08, 0), "accent", NEON, { tint = true })
  add("BotteG", "LeftFoot", Vector3.new(1.02, 0.07, 1.34), CFrame.new(0, 0.08, 0), "accent", NEON, { tint = true })
  add("OeilD", "Head", Vector3.new(0.3, 0.1, 0.06), CFrame.new(0.3, 0.1, -0.61), Color3.fromRGB(255, 255, 255), NEON, { eye = true })
  add("OeilG", "Head", Vector3.new(0.3, 0.1, 0.06), CFrame.new(-0.3, 0.1, -0.61), Color3.fromRGB(255, 255, 255), NEON, { eye = true })
  add("Bandeau", "Head", Vector3.new(1.26, 0.16, 1.26), CFrame.new(0, 0.32, 0), "accent", NEON, { tint = true })
  -- cheveux : pointes vers le haut et l'arrière (silhouette anime), graine propre à chaque mannequin
  local r = Random.new(seed or 1)
  local count = 7
  for i = 1, count do
    local ang = (i / count) * math.pi * 2 + r:NextNumber(-0.2, 0.2)
    local px, pz = math.cos(ang) * 0.42, math.sin(ang) * 0.42
    local len = r:NextNumber(1.0, 1.9)
    local dir = Vector3.new(px * 1.1, 1, 0.5 + pz * 0.9).Unit
    local base = Vector3.new(px, 0.6, pz)
    local right = dir:Cross(Vector3.new(0, 0, 1))
    if right.Magnitude < 0.01 then right = Vector3.new(1, 0, 0) end
    right = right.Unit
    local cf = CFrame.fromMatrix(base + dir * (len / 2), right, dir)
    add("Mèche" .. i, "Head", Vector3.new(0.5, len, 0.5), cf, "hair", nil, { hair = true })
  end
  add("MècheAvant", "Head", Vector3.new(0.5, 0.9, 0.3), CFrame.fromMatrix(Vector3.new(0.15, 0.78, -0.45), Vector3.new(1, 0, 0), Vector3.new(0.1, 1, -0.55).Unit), "hair", nil, { hair = true })
  return L
end

-- construit un mannequin. opts : name, kind ("hero" | "dummy"), accent (Color3), seed, parent
function Rig.build(opts)
  local self = setmetatable({}, Rig)
  local kind = opts.kind or "hero"
  local style = STYLES[kind] or STYLES.hero
  self.kind = kind
  self.name = opts.name or "Rig"
  self.style = style
  self.accent = opts.accent or Color3.fromRGB(255, 190, 60)
  self.cf = CFrame.new(0, 0, 0)
  self.lift = 0
  self.snap = true
  self.model = N("Model", { Name = self.name }, opts.parent or workspace)
  self.parts = {}
  self.partList = {}
  for _, def in ipairs(Rig.PARTS) do
    local key = def[3]
    local p = N("Part", {
      Name = def[1], Size = def[2], Anchored = true, CanCollide = false, CanQuery = false, CanTouch = false, CastShadow = (def[1] ~= "HumanoidRootPart"),
      Material = Enum.Material.SmoothPlastic, Color = (key == "hidden") and Color3.new(1, 1, 1) or colorOf(style, key),
      Transparency = (key == "hidden") and 1 or 0, TopSurface = Enum.SurfaceType.Smooth, BottomSurface = Enum.SurfaceType.Smooth,
    }, self.model)
    self.parts[def[1]] = p
    self.partList[#self.partList + 1] = p
  end
  self.model.PrimaryPart = self.parts.HumanoidRootPart
  self.acc = {}
  for _, a in ipairs(accessories(kind, opts.seed)) do
    local col = a.color
    if type(col) == "string" then
      if col == "accent" then col = self.accent else col = colorOf(style, col) end
    end
    local p = N("Part", {
      Name = a.name, Size = a.size, Anchored = true, CanCollide = false, CanQuery = false, CanTouch = false, CastShadow = false,
      Material = a.mat, Color = col, TopSurface = Enum.SurfaceType.Smooth, BottomSurface = Enum.SurfaceType.Smooth,
    }, self.model)
    a.part = p
    self.acc[#self.acc + 1] = a
    self.partList[#self.partList + 1] = p
  end
  -- précalcul des liaisons
  self.joints = {}
  for i, j in ipairs(Rig.JOINTS) do
    self.joints[i] = { name = j[1], parent = j[2], child = j[3], c0 = CFrame.new(j[4]), c1inv = CFrame.new(-j[5]) }
  end
  self.pose = nil
  self.sleeping = false
  self:applyPose({}, true)
  return self
end

local function eul(t)
  if not t then return nil end
  return CFrame.Angles(math.rad(t[1] or 0), math.rad(t[2] or 0), math.rad(t[3] or 0))
end

local moveList, moveCF = {}, {}
-- pose : table joint -> {rx, ry, rz} en degrés ; pose.RootPos = {x, y, z} (décalage local de la racine)
function Rig:applyPose(pose, force)
  if self.sleeping and not force then return end
  self.pose = pose
  local world = {}
  local rp = pose.RootPos
  local rootLocal = CFrame.new(0, 3, 0)
  if rp then rootLocal = rootLocal * CFrame.new(rp[1] or 0, rp[2] or 0, rp[3] or 0) end
  world.HumanoidRootPart = rootLocal
  for _, j in ipairs(self.joints) do
    local t = eul(pose[j.name])
    local cf = world[j.parent] * j.c0
    if t then cf = cf * t end
    world[j.child] = cf * j.c1inv
  end
  -- plantage au sol : le point le plus bas des deux pieds touche y = 0 (sauf en l'air)
  local shift = 0
  if self.snap then
    local lowest = 1e9
    for _, fn in ipairs({ "RightFoot", "LeftFoot" }) do
      local c = world[fn]
      local rx = c.RightVector
      local ux = c.UpVector
      local lz = -c.LookVector
      -- extension verticale de la boîte du pied (demi-tailles 0.5, 0.15, 0.65)
      local ext = math.abs(rx.Y) * 0.5 + math.abs(ux.Y) * 0.15 + math.abs(lz.Y) * 0.65
      local low = c.Y - ext
      if low < lowest then lowest = low end
    end
    shift = -lowest
  else
    shift = 0
  end
  local base = self.cf * CFrame.new(0, shift + self.lift, 0)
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
  if not ok then
    for i = 1, n do moveList[i].CFrame = moveCF[i] end
  end
  self.world = world
end

-- place le mannequin : position au sol + cap (yaw, radians)
function Rig:setGround(pos, yaw)
  self.cf = CFrame.new(pos) * CFrame.Angles(0, yaw or 0, 0)
end
function Rig:getPos() return self.cf.Position end
function Rig:getYaw()
  local lv = self.cf.LookVector
  return math.atan2(-lv.X, -lv.Z)
end
function Rig:root() return self.parts.HumanoidRootPart end
function Rig:partCF(name) return self.parts[name].CFrame end
function Rig:center() return (self.cf * CFrame.new(0, 3 + self.lift, 0)).Position end

function Rig:setTint(color)
  self.accent = color
  for _, a in ipairs(self.acc) do if a.tint then a.part.Color = color end end
end
function Rig:setEyes(color)
  for _, a in ipairs(self.acc) do if a.eye then a.part.Color = color end end
end
function Rig:setHair(color, neon)
  for _, a in ipairs(self.acc) do
    if a.hair then
      a.part.Color = color
      a.part.Material = neon and Enum.Material.Neon or Enum.Material.SmoothPlastic
    end
  end
end
function Rig:setSleep(flag) self.sleeping = flag end

-- afterimage : copie néon des 16 pièces principales qui s'efface
function Rig:ghost(color, life, transp0)
  local folder = N("Folder", { Name = "Ghost" }, Util.fxRoot())
  local parts = {}
  for _, def in ipairs(Rig.PARTS) do
    if def[1] ~= "HumanoidRootPart" then
      local src = self.parts[def[1]]
      parts[#parts + 1] = Util.part({ Size = src.Size * 1.03, CFrame = src.CFrame, Color = color, Transparency = transp0 or 0.35 }, folder)
    end
  end
  Util.over(life, function(a)
    for _, p in ipairs(parts) do p.Transparency = Util.lerp(transp0 or 0.35, 1, a) end
  end, function() folder:Destroy() end)
end

function Rig:destroy()
  if self.model then self.model:Destroy() end
end

return Rig
