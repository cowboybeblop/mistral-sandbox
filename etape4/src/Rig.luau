-- Rig : le Cogneur (bagarreur à poings nus) et les mannequins. Personnage R15 « bloc » construit par script,
-- FK maison + IK à deux segments pour les POINGS. Pièces ancrées, sans soudure : tout est posé par CFrame (BulkMoveTo).
-- Formule Roblox : Part1 = Part0 * C0 * Transform * C1^-1.
--
-- Bras du Cogneur : on ne donne pas des angles, on donne OÙ VA LE POING.
--   RF / LF = { x, y, z, coude } dans le repère de la racine (HumanoidRootPart : X droite, Y haut, -Z avant ;
--   y = 0 à la taille, les épaules sont vers y = 1,5). « coude » = angle du pôle autour de l'axe épaule -> poing :
--   0 = coude vers le bas (direct, garde), 90 = coude à l'extérieur (crochet), 180 = coude en haut, -90 = rentré.
-- Le repère de la racine ne tourne pas avec le buste : un direct à (0, 1.8, -3.5) part droit devant même quand
-- les hanches pivotent. Si l'épaule est trop loin, le bras se tend et le poing s'arrête au bout du bras (pas de triche).
local Util = require(script.Parent.Util)
local N = Util.N
local V3 = Vector3.new
local C = Color3.fromRGB

local Rig = {}
Rig.__index = Rig

Rig.PARTS = {
  { "HumanoidRootPart", V3(2, 2, 1), "hidden" },
  { "LowerTorso", V3(2.1, 0.5, 1.1), "belt" },
  { "UpperTorso", V3(2.3, 1.8, 1.15), "chest" },
  { "Head", V3(1.15, 1.25, 1.15), "skin" },
  { "RightUpperArm", V3(1.1, 1.3, 1.1), "arm" },
  { "RightLowerArm", V3(1.0, 1.2, 1.0), "arm" },
  { "RightHand", V3(1.05, 0.55, 1.05), "glove" },
  { "LeftUpperArm", V3(1.1, 1.3, 1.1), "arm" },
  { "LeftLowerArm", V3(1.0, 1.2, 1.0), "arm" },
  { "LeftHand", V3(1.05, 0.55, 1.05), "glove" },
  { "RightUpperLeg", V3(1.15, 1.3, 1.15), "pants" },
  { "RightLowerLeg", V3(1.05, 1.2, 1.05), "pants" },
  { "RightFoot", V3(1.05, 0.35, 1.4), "boots" },
  { "LeftUpperLeg", V3(1.15, 1.3, 1.15), "pants" },
  { "LeftLowerLeg", V3(1.05, 1.2, 1.05), "pants" },
  { "LeftFoot", V3(1.05, 0.35, 1.4), "boots" },
}

Rig.JOINTS = {
  { "Root", "HumanoidRootPart", "LowerTorso", V3(0, -0.25, 0), V3(0, 0, 0) },
  { "Waist", "LowerTorso", "UpperTorso", V3(0, 0.25, 0), V3(0, -0.9, 0) },
  { "Neck", "UpperTorso", "Head", V3(0, 0.9, 0), V3(0, -0.62, 0) },
  { "RightShoulder", "UpperTorso", "RightUpperArm", V3(1.68, 0.6, 0), V3(0, 0.5, 0) },
  { "RightElbow", "RightUpperArm", "RightLowerArm", V3(0, -0.6, 0), V3(0, 0.6, 0) },
  { "RightWrist", "RightLowerArm", "RightHand", V3(0, -0.6, 0), V3(0, 0.25, 0) },
  { "LeftShoulder", "UpperTorso", "LeftUpperArm", V3(-1.68, 0.6, 0), V3(0, 0.5, 0) },
  { "LeftElbow", "LeftUpperArm", "LeftLowerArm", V3(0, -0.6, 0), V3(0, 0.6, 0) },
  { "LeftWrist", "LeftLowerArm", "LeftHand", V3(0, -0.6, 0), V3(0, 0.25, 0) },
  { "RightHip", "LowerTorso", "RightUpperLeg", V3(0.55, -0.25, 0), V3(0, 0.65, 0) },
  { "RightKnee", "RightUpperLeg", "RightLowerLeg", V3(0, -0.65, 0), V3(0, 0.6, 0) },
  { "RightAnkle", "RightLowerLeg", "RightFoot", V3(0, -0.6, 0), V3(0, 0.18, 0.18) },
  { "LeftHip", "LowerTorso", "LeftUpperLeg", V3(-0.55, -0.25, 0), V3(0, 0.65, 0) },
  { "LeftKnee", "LeftUpperLeg", "LeftLowerLeg", V3(0, -0.65, 0), V3(0, 0.6, 0) },
  { "LeftAnkle", "LeftLowerLeg", "LeftFoot", V3(0, -0.6, 0), V3(0, 0.18, 0.18) },
}

-- palette fermée : peau chaude, crinière magenta, manteau bordeaux, pantalon crème, or des poings (le seul « éclat »)
Rig.COL = {
  skin = C(206, 150, 112), skinD = C(170, 112, 80), mane = C(132, 36, 76), mane2 = C(86, 24, 60), coat = C(86, 30, 40), coat2 = C(58, 20, 28),
  gold = C(232, 178, 64), gold2 = C(255, 216, 120), pants = C(232, 226, 212), pants2 = C(200, 192, 176), belt = C(58, 40, 32),
  boots = C(66, 46, 36), wrap = C(222, 208, 182), dark = C(30, 22, 26),
}
local K = Rig.COL

local STYLES = {
  brawler = { skin = K.skin, chest = K.skin, arm = K.skin, glove = K.skin, belt = K.belt, pants = K.pants, boots = K.boots, hidden = C(255, 255, 255) },
  dummy = { skin = C(176, 150, 104), chest = C(150, 124, 82), arm = C(150, 124, 82), pants = C(130, 106, 70), belt = C(130, 106, 70), boots = C(96, 78, 54), glove = C(160, 134, 90), hidden = C(255, 255, 255) },
}
-- longueurs du bras (épaule -> coude, coude -> centre du poing) et point d'impact (jointures) dans le repère de la main
Rig.L1, Rig.L2 = 1.1, 1.45
Rig.KNUCKLE = CFrame.new(0, -0.32, 0)

------------------------------------------------------------------ accessoires et chaînes
local function accessories(kind)
  local L, chains = {}, {}
  local SP = Enum.Material.SmoothPlastic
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
    add("Paille", "UpperTorso", V3(2.5, 1.9, 1.3), CFrame.new(0, 0, 0), C(196, 168, 112), Enum.Material.Fabric, {})
    add("Corde", "UpperTorso", V3(2.56, 0.22, 1.36), CFrame.new(0, -0.35, 0), C(120, 84, 52), nil, {})
    add("Plastron", "UpperTorso", V3(1.7, 1.2, 0.16), CFrame.new(0, 0.1, -0.68), C(120, 76, 50), nil, {})
    add("Cible", "UpperTorso", V3(0.9, 0.9, 0.1), CFrame.new(0, 0.15, -0.78) * CFrame.Angles(0, 0, math.pi / 4), C(196, 32, 36), nil, {})
    add("CibleCentre", "UpperTorso", V3(0.38, 0.38, 0.12), CFrame.new(0, 0.15, -0.8) * CFrame.Angles(0, 0, math.pi / 4), C(245, 235, 210), nil, {})
    add("Chapeau", "Head", V3(2.6, 0.2, 2.6), CFrame.new(0, 0.66, 0), C(150, 120, 74), Enum.Material.Fabric, {})
    add("Calotte", "Head", V3(1.1, 0.5, 1.1), CFrame.new(0, 0.95, 0), C(150, 120, 74), Enum.Material.Fabric, {})
    return L, chains
  end
  ---------------------------------------------------------------- le Cogneur
  -- tête : crinière en masse (arrière et dessus), mèches, sourcils, yeux, mâchoire carrée
  add("Criniere", "Head", V3(1.5, 1.1, 1.05), CFrame.new(0, 0.4, 0.32), K.mane)
  add("CriniereHaut", "Head", V3(1.32, 0.42, 1.0), CFrame.new(0, 0.72, -0.12) * CFrame.Angles(math.rad(-14), 0, 0), K.mane)
  add("Meche", "Head", V3(0.5, 0.34, 0.72), CFrame.new(0.28, 0.7, -0.42) * CFrame.Angles(math.rad(-34), 0, math.rad(-12)), K.mane2)
  for _, s in ipairs({ 1, -1 }) do
    add("Favori" .. (s > 0 and "D" or "G"), "Head", V3(0.22, 0.85, 0.7), CFrame.new(0.6 * s, 0.0, 0.08), K.mane)
  end
  add("Sourcils", "Head", V3(0.92, 0.12, 0.08), CFrame.new(0, 0.2, -0.6), K.mane2)
  add("Yeux", "Head", V3(0.78, 0.1, 0.06), CFrame.new(0, 0.06, -0.59), K.dark)
  add("Machoire", "Head", V3(1.2, 0.32, 1.2), CFrame.new(0, -0.48, -0.01), K.skinD)
  add("Attache", "Head", V3(0.5, 0.36, 0.3), CFrame.new(0, 0.28, 0.86), K.gold, nil, { trim = true })
  chain("Queue", "Head", CFrame.new(0, 0.2, 0.95), V3(0, -0.8, 0.9), 6, 0.48, 0.62, 0.42, { K.mane, K.mane, K.mane, K.mane2, K.mane2, K.mane2 }, { stiff = 0.13, grav = 60, damp = 0.2 })
  -- buste nu : pectoraux et abdominaux dessinés par des plaques plus sombres
  add("Pecs", "UpperTorso", V3(1.86, 0.5, 0.08), CFrame.new(0, 0.32, -0.6), K.skinD)
  add("Sternum", "UpperTorso", V3(0.08, 1.1, 0.06), CFrame.new(0, -0.3, -0.62), K.skinD)
  for _, y in ipairs({ -0.12, -0.5 }) do add("Abdos", "UpperTorso", V3(0.9, 0.06, 0.06), CFrame.new(0, y, -0.62), K.skinD) end
  -- manteau ouvert : dos, col, revers, liserés or
  add("ManteauDos", "UpperTorso", V3(2.42, 1.86, 0.22), CFrame.new(0, -0.02, 0.62), K.coat)
  add("Col", "UpperTorso", V3(2.5, 0.5, 1.36), CFrame.new(0, 0.86, 0.1), K.coat2)
  add("ColOr", "UpperTorso", V3(2.56, 0.1, 1.42), CFrame.new(0, 0.66, 0.1), K.gold, nil, { trim = true })
  for _, s in ipairs({ 1, -1 }) do
    local tag = s > 0 and "D" or "G"
    add("Revers" .. tag, "UpperTorso", V3(0.42, 1.8, 0.14), CFrame.new(0.95 * s, -0.02, -0.6), K.coat)
    add("ReversOr" .. tag, "UpperTorso", V3(0.08, 1.8, 0.16), CFrame.new(0.72 * s, -0.02, -0.61), K.gold, nil, { trim = true })
    add("Flanc" .. tag, "UpperTorso", V3(0.2, 1.8, 1.2), CFrame.new(1.1 * s, -0.02, 0.04), K.coat)
    -- manches courtes du manteau, avant-bras bandés, poings d'or
    local arm = s > 0 and "RightUpperArm" or "LeftUpperArm"
    add("Manche" .. tag, arm, V3(1.24, 0.95, 1.24), CFrame.new(0, 0.2, 0), K.coat)
    add("MancheOr" .. tag, arm, V3(1.3, 0.12, 1.3), CFrame.new(0, -0.28, 0), K.gold, nil, { trim = true })
    local fore = s > 0 and "RightLowerArm" or "LeftLowerArm"
    add("Bandage" .. tag, fore, V3(1.06, 0.62, 1.06), CFrame.new(0, -0.26, 0), K.wrap)
    add("BandageLien" .. tag, fore, V3(1.1, 0.08, 1.1), CFrame.new(0, -0.08, 0), K.pants2)
    local hand = s > 0 and "RightHand" or "LeftHand"
    add("Poing" .. tag, hand, V3(1.12, 0.36, 1.12), CFrame.new(0, -0.08, 0), K.gold, nil, { trim = true })
    add("Jointures" .. tag, hand, V3(1.0, 0.16, 0.9), CFrame.new(0, -0.3, 0), K.gold2, nil, { knuckle = s })
    -- pantalon bouffant crème, bandes aux chevilles
    local shin = s > 0 and "RightLowerLeg" or "LeftLowerLeg"
    add("Bouffant" .. tag, shin, V3(1.2, 0.7, 1.2), CFrame.new(0, -0.05, 0), K.pants)
    add("Cheville" .. tag, shin, V3(1.1, 0.26, 1.1), CFrame.new(0, -0.48, 0), K.wrap)
    local thigh = s > 0 and "RightUpperLeg" or "LeftUpperLeg"
    add("Cuisse" .. tag, thigh, V3(1.24, 0.9, 1.24), CFrame.new(0, 0.05, 0), K.pants)
  end
  -- ceinture et boucle, pans du manteau, écharpe
  add("Ceinture", "LowerTorso", V3(2.24, 0.46, 1.24), CFrame.new(0, 0.02, 0), K.belt)
  add("Boucle", "LowerTorso", V3(0.56, 0.38, 0.1), CFrame.new(0, 0.02, -0.66), K.gold, nil, { trim = true })
  chain("PanArriere", "LowerTorso", CFrame.new(0, 0.05, 0.68), V3(0, -1, 0.16), 4, 0.72, 2.2, 0.12, { K.coat, K.coat, K.coat, K.coat2 }, { stiff = 0.17 })
  chain("PanD", "LowerTorso", CFrame.new(1.05, 0.05, 0.3), V3(0.15, -1, 0.1), 3, 0.7, 0.95, 0.12, { K.coat, K.coat, K.coat2 }, { axis = "z", stiff = 0.19 })
  chain("PanG", "LowerTorso", CFrame.new(-1.05, 0.05, 0.3), V3(-0.15, -1, 0.1), 3, 0.7, 0.95, 0.12, { K.coat, K.coat, K.coat2 }, { axis = "z", stiff = 0.19 })
  chain("Echarpe", "LowerTorso", CFrame.new(0.7, -0.05, -0.62), V3(0.1, -1, -0.15), 3, 0.42, 0.3, 0.08, { K.gold, K.coat2, K.coat2 }, { stiff = 0.14 })
  return L, chains
end

------------------------------------------------------------------ construction
function Rig.build(opts)
  local self = setmetatable({}, Rig)
  local kind = opts.kind or "brawler"
  local style = STYLES[kind] or STYLES.brawler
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
        Material = Enum.Material.SmoothPlastic, Color = col, CastShadow = false }, self.model)
      self.partList[#self.partList + 1] = c.links[i]
    end
    self.chains[#self.chains + 1] = c
  end
  self.joints = {}
  for i, j in ipairs(Rig.JOINTS) do
    self.joints[i] = { name = j[1], parent = j[2], child = j[3], c0 = CFrame.new(j[4]), c1inv = CFrame.new(-j[5]) }
  end
  self.sleeping = false
  self:applyPose({}, true)
  self:resetChains()
  return self
end

------------------------------------------------------------------ IK des poings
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

-- IK à deux segments dans le repère du haut du torse : épaule S, cible P, direction du pôle (coude)
local function solveReach(S, P, pole)
  local L1, L2 = Rig.L1, Rig.L2
  local d = P - S
  local D = math.clamp(d.Magnitude, 0.45, L1 + L2 - 0.02)
  local u = d.Magnitude > 1e-4 and d.Unit or V3(0, -1, 0)
  local cosA = math.clamp((L1 * L1 + D * D - L2 * L2) / (2 * L1 * D), -1, 1)
  local sinA = math.sqrt(1 - cosA * cosA)
  local g = pole - u * pole:Dot(u)
  if g.Magnitude < 1e-3 then g = V3(0, -1, 0) - u * (-u.Y) end
  if g.Magnitude < 1e-3 then g = V3(0, 0, 1) - u * u.Z end
  g = g.Unit
  local a = u * cosA + g * sinA
  local E = S + a * L1
  local Pr = S + u * D
  local df = (Pr - E).Unit
  local rs = armFrame(a, df)
  local bend = math.acos(math.clamp(a:Dot(df), -1, 1))
  return rs, CFrame.Angles(bend, 0, 0)
end

-- pôle du coude (repère racine) : 0 = bas, 90 = extérieur, 180 = haut
local function poleDir(side, deg, u)
  local r = math.rad(deg)
  local down = V3(0, -1, 0)
  local out = V3(side, 0, 0)
  local h = down * math.cos(r) + out * math.sin(r)
  -- poing au-dessus de l'épaule (uppercut) : « bas » devient « vers l'arrière »
  if u and math.abs(u.Y) > 0.8 then h = h + V3(0, 0, 0.6) end
  return h
end

local function eul(t)
  if not t then return nil end
  return CFrame.Angles(math.rad(t[1] or 0), math.rad(t[2] or 0), math.rad(t[3] or 0))
end

local SIDES = { RightShoulder = { "RF", 1 }, LeftShoulder = { "LF", -1 } }

-- calcule les CFrames de toutes les pièces dans le repère du personnage (avant plantage au sol)
function Rig:solve(pose)
  local world = {}
  local rp = pose.RootPos
  local rootLocal = CFrame.new(0, 3, 0)
  if rp then rootLocal = rootLocal * CFrame.new(rp[1] or 0, rp[2] or 0, rp[3] or 0) end
  world.HumanoidRootPart = rootLocal
  local elbow = {}
  for _, j in ipairs(self.joints) do
    local t
    local n = j.name
    local sd = SIDES[n]
    if sd and pose[sd[1]] then
      local F = pose[sd[1]]
      local ut = world.UpperTorso
      local S = j.c0.Position
      local Pw = rootLocal * V3(F[1], F[2], F[3])
      local P = ut:PointToObjectSpace(Pw)
      local uW = (Pw - (ut * j.c0).Position)
      uW = uW.Magnitude > 1e-4 and uW.Unit or V3(0, -1, 0)
      local poleW = rootLocal:VectorToWorldSpace(poleDir(sd[2], F[4] or 0, rootLocal:VectorToObjectSpace(uW)))
      local rs, re = solveReach(S, P, ut:VectorToObjectSpace(poleW))
      t = rs
      elbow[sd[2]] = re
    elseif n == "RightElbow" and elbow[1] then t = elbow[1]
    elseif n == "LeftElbow" and elbow[-1] then t = elbow[-1]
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
      local ext = math.abs(c.RightVector.Y) * 0.52 + math.abs(c.UpVector.Y) * 0.175 + math.abs(c.LookVector.Y) * 0.7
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

-- jointures (point d'impact) dans le repère du personnage pour une pose donnée, sans rien bouger. side : 1 droite, -1 gauche
function Rig:fistFor(world, shift, liftExtra, side)
  local hand = side > 0 and world.RightHand or world.LeftHand
  return (CFrame.new(0, shift + liftExtra, 0) * hand * Rig.KNUCKLE).Position
end
-- pied (cou-de-pied / tibia bas) pour les coups de pied : même principe que les jointures
Rig.INSTEP = CFrame.new(0, 0.1, -0.2)
function Rig:footFor(world, shift, liftExtra, side)
  local foot = side > 0 and world.RightFoot or world.LeftFoot
  return (CFrame.new(0, shift + liftExtra, 0) * foot * Rig.INSTEP).Position
end
function Rig:footWorld(side)
  if not self.world then return self.cf.Position end
  local foot = side > 0 and self.world.RightFoot or self.world.LeftFoot
  return (self.base * foot * Rig.INSTEP).Position
end
function Rig:fistWorld(side)
  if not self.world then return self.cf.Position end
  local hand = side > 0 and self.world.RightHand or self.world.LeftHand
  return (self.base * hand * Rig.KNUCKLE).Position
end

------------------------------------------------------------------ chaînes (queue de crinière, pans du manteau, écharpe)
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

-- charge des jointures : k = 0 (or mat) -> 1 (or blanc chauffé, néon). side = 1, -1 ou nil (les deux)
function Rig:setKnuckles(k, side)
  for _, a in ipairs(self.acc) do
    if a.knuckle and (side == nil or a.knuckle == side) then
      if k <= 0.01 then
        a.part.Material = a.mat
        a.part.Color = a.color
      else
        a.part.Material = Enum.Material.Neon
        a.part.Color = K.gold:Lerp(C(255, 246, 214), math.clamp(k, 0, 1))
      end
    end
  end
end

-- flash bref de tout le personnage (prise de coup, esquive) via un Highlight
function Rig:highlight(color, dur, fill)
  if not self.hl then
    self.hl = N("Highlight", { Adornee = self.model, FillTransparency = 1, OutlineTransparency = 1, DepthMode = Enum.HighlightDepthMode.Occluded }, self.model)
  end
  self.hl.FillColor = color
  self.hl.OutlineColor = color
  self.hl.FillTransparency = fill or 0.4
  self.hl.OutlineTransparency = 0.2
  Util.tween(self.hl, dur, { FillTransparency = 1, OutlineTransparency = 1 })
end

-- image rémanente : copie du corps qui s'efface (esquive)
function Rig:ghost(color, life, transp0)
  local folder = N("Folder", { Name = "Ghost" }, Util.fxRoot())
  local parts = {}
  local t0 = transp0 or 0.5
  for _, def in ipairs(Rig.PARTS) do
    if def[1] ~= "HumanoidRootPart" then
      local src = self.parts[def[1]]
      parts[#parts + 1] = Util.part({ Size = src.Size * 1.02, CFrame = src.CFrame, Color = color, Transparency = t0, Material = Enum.Material.SmoothPlastic, CastShadow = false }, folder)
    end
  end
  Util.over(life, function(a)
    for _, p in ipairs(parts) do p.Transparency = Util.lerp(t0, 1, a) end
  end, function() folder:Destroy() end)
  return parts
end

function Rig:destroy()
  if self.model then self.model:Destroy() end
end

return Rig
