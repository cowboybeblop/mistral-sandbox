-- Rig : le Duelliste (épée), la Lame courte (dagues) et les mannequins. Personnage R15 « bloc » construit par script,
-- FK maison + IK à deux segments pour les MAINS. Pièces ancrées, sans soudure : tout est posé par CFrame (BulkMoveTo).
-- Formule Roblox : Part1 = Part0 * C0 * Transform * C1^-1.
--
-- Bras : on ne donne pas des angles, on donne OÙ VA LA MAIN, et POUR UNE ARME OÙ VA LA POINTE.
--   RF / LF = { x, y, z, coude } dans le repère de la racine (HumanoidRootPart : X droite, Y haut, -Z avant ;
--   y = 0 à la taille, les épaules sont vers y = 1,5). « coude » = angle du pôle autour de l'axe épaule -> main :
--   0 = coude vers le bas, 90 = coude à l'extérieur, 180 = coude en haut, -90 = rentré.
--   RB / LB = { dx, dy, dz, roulis } : direction de la LAME dans le même repère (le poignet s'oriente tout seul),
--   roulis en degrés autour de la lame (0 = tranchant à plat vers l'avant). Sans RB, la main prolonge l'avant-bras.
-- Le repère de la racine ne tourne pas avec le buste : une estocade à (0, 1.5, -2) part droit devant même quand
-- les hanches pivotent. Si l'épaule est trop loin, le bras se tend et la main s'arrête au bout du bras (pas de triche).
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

-- palettes fermées. Duelliste : indigo, acier, crème, UN accent turquoise. Lame courte : noir, acier, UN accent cramoisi.
Rig.COL = {
  skin = C(214, 164, 122), skinD = C(176, 126, 90), dark = C(28, 24, 32), wrap = C(222, 208, 182), cream = C(234, 224, 198), cream2 = C(204, 192, 164),
  -- duelliste
  hair = C(34, 30, 46), hair2 = C(66, 58, 90), indigo = C(48, 60, 116), indigo2 = C(32, 40, 84), teal = C(70, 206, 204), teal2 = C(40, 140, 146),
  steel = C(206, 214, 226), steel2 = C(126, 138, 156), leather = C(70, 50, 44),
  -- lame courte
  red = C(176, 28, 44), red2 = C(112, 16, 30), suit = C(40, 38, 48), suit2 = C(24, 22, 30), crim = C(214, 40, 62),
}
local K = Rig.COL

local STYLES = {
  epee = { skin = K.skin, chest = K.indigo, arm = K.skin, glove = K.wrap, belt = K.cream, pants = K.indigo2, boots = K.leather, hidden = C(255, 255, 255) },
  dague = { skin = K.skin, chest = K.suit, arm = K.suit, glove = K.suit2, belt = K.crim, pants = K.suit, boots = K.suit2, hidden = C(255, 255, 255) },
  dummy = { skin = C(176, 150, 104), chest = C(150, 124, 82), arm = C(150, 124, 82), pants = C(130, 106, 70), belt = C(130, 106, 70), boots = C(96, 78, 54), glove = C(160, 134, 90), hidden = C(255, 255, 255) },
}
-- longueurs du bras (épaule -> coude, coude -> centre de la main) ; avec une arme, l'IK vise le POIGNET (1,2) et le poignet oriente la lame
Rig.L1, Rig.L2, Rig.L2W = 1.1, 1.45, 1.2
Rig.KNUCKLE = CFrame.new(0, -0.32, 0)
-- armes : distance (dans le repère de la main, vers -Y) de la garde et de la pointe. Le repère de la main : -Y = direction de la lame.
Rig.WEAPON = {
  epee = { R = { guard = 0.62, tip = 5.1 } },
  dague = { R = { guard = 0.36, tip = 2.15 }, L = { guard = 0.36, tip = 2.15 } },
}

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
  ---------------------------------------------------------------- armes : une lame en blocs (garde, lame, gouttière, pointe)
  local function wadd(name, parent, size, off, color, mat, flags)
    flags = flags or {}
    flags.weapon = (parent == "RightHand") and 1 or -1
    return add(name, parent, size, off, color, mat, flags)
  end
  local function sword(hand)
    wadd("Pommeau", hand, V3(0.28, 0.24, 0.28), CFrame.new(0, 0.5, 0), K.teal2, nil, { trim = true })
    wadd("Poignee", hand, V3(0.2, 1.05, 0.2), CFrame.new(0, 0, 0), K.leather)
    wadd("PoigneeLien", hand, V3(0.24, 0.12, 0.24), CFrame.new(0, 0.12, 0), K.teal, nil, { trim = true })
    wadd("Garde", hand, V3(1.06, 0.14, 0.36), CFrame.new(0, -0.58, 0), K.steel2)
    wadd("GardeBloc", hand, V3(0.36, 0.2, 0.42), CFrame.new(0, -0.6, 0), K.steel)
    wadd("Lame", hand, V3(0.09, 3.8, 0.46), CFrame.new(0, -0.7 - 1.9, 0), K.steel, nil, { blade = true })
    wadd("LameGouttiere", hand, V3(0.11, 3.3, 0.1), CFrame.new(0, -0.7 - 1.75, 0), K.steel2)
    wadd("LamePointe", hand, V3(0.07, 0.62, 0.26), CFrame.new(0, -0.7 - 3.8 - 0.28, 0), K.steel, nil, { blade = true })
  end
  local function dagger(hand)
    wadd("DPommeau", hand, V3(0.24, 0.16, 0.24), CFrame.new(0, 0.36, 0), K.crim, nil, { trim = true })
    wadd("DPoignee", hand, V3(0.19, 0.66, 0.19), CFrame.new(0, 0.02, 0), K.suit2)
    wadd("DGarde", hand, V3(0.62, 0.1, 0.22), CFrame.new(0, -0.36, 0), K.steel2)
    wadd("DLame", hand, V3(0.07, 1.1, 0.32), CFrame.new(0, -0.4 - 0.55, 0), K.steel, nil, { blade = true })
    local th = math.rad(26)
    wadd("DLamePointe", hand, V3(0.06, 0.72, 0.26), CFrame.new(0, -1.5 - 0.36 * math.cos(th), -0.36 * math.sin(th)) * CFrame.Angles(th, 0, 0), K.steel, nil, { blade = true })
  end
  if kind == "epee" then
    ---------------------------------------------------------------- le Duelliste : cheveux sombres noués, bandeau turquoise, gilet indigo, obi crème
    add("Cheveux", "Head", V3(1.26, 0.56, 1.24), CFrame.new(0, 0.46, 0.06), K.hair)
    add("Frange", "Head", V3(1.22, 0.2, 0.3), CFrame.new(0, 0.4, -0.56) * CFrame.Angles(math.rad(14), 0, 0), K.hair)
    add("Meche", "Head", V3(0.3, 0.55, 0.3), CFrame.new(-0.42, 0.18, -0.55) * CFrame.Angles(0, 0, math.rad(8)), K.hair2)
    add("Chignon", "Head", V3(0.52, 0.5, 0.52), CFrame.new(0, 0.98, 0.3), K.hair)
    add("Bandeau", "Head", V3(1.3, 0.17, 1.3), CFrame.new(0, 0.28, 0.02), K.teal, nil, { trim = true })
    add("Sourcils", "Head", V3(0.9, 0.1, 0.08), CFrame.new(0, 0.15, -0.6), K.hair)
    add("Yeux", "Head", V3(0.78, 0.1, 0.06), CFrame.new(0, 0.02, -0.59), K.dark)
    chain("Queue", "Head", CFrame.new(0, 0.85, 0.45), V3(0, 0.25, 1), 6, 0.5, 0.5, 0.4, { K.hair, K.hair, K.hair, K.hair2, K.hair2, K.hair2 }, { stiff = 0.12, grav = 70, damp = 0.2 })
    chain("BandeauQ", "Head", CFrame.new(0, 0.28, 0.66), V3(0, -0.6, 1), 3, 0.42, 0.26, 0.06, { K.teal, K.teal, K.teal2 }, { stiff = 0.1, grav = 50, damp = 0.18 })
    -- gilet : revers crème en V, col, dos indigo foncé
    add("ManteauDos", "UpperTorso", V3(2.4, 1.84, 0.2), CFrame.new(0, -0.02, 0.62), K.indigo2)
    add("Col", "UpperTorso", V3(1.6, 0.4, 1.3), CFrame.new(0, 0.9, 0.04), K.indigo2)
    for _, s in ipairs({ 1, -1 }) do
      local tag = s > 0 and "D" or "G"
      add("Revers" .. tag, "UpperTorso", V3(0.46, 1.5, 0.12), CFrame.new(0.42 * s, 0.1, -0.61) * CFrame.Angles(0, 0, math.rad(-14 * s)), K.cream)
      add("ReversBord" .. tag, "UpperTorso", V3(0.07, 1.5, 0.14), CFrame.new(0.62 * s, 0.1, -0.62) * CFrame.Angles(0, 0, math.rad(-14 * s)), K.teal, nil, { trim = true })
      add("Flanc" .. tag, "UpperTorso", V3(0.2, 1.8, 1.2), CFrame.new(1.1 * s, -0.02, 0.04), K.indigo2)
      local fore = s > 0 and "RightLowerArm" or "LeftLowerArm"
      add("Bracelet" .. tag, fore, V3(1.08, 0.74, 1.08), CFrame.new(0, -0.22, 0), K.cream)
      add("BraceletLien" .. tag, fore, V3(1.12, 0.08, 1.12), CFrame.new(0, -0.58, 0), K.teal, nil, { trim = true })
      local arm = s > 0 and "RightUpperArm" or "LeftUpperArm"
      add("Manche" .. tag, arm, V3(1.2, 0.7, 1.2), CFrame.new(0, 0.3, 0), K.indigo)
      local shin = s > 0 and "RightLowerLeg" or "LeftLowerLeg"
      add("Hakama" .. tag, shin, V3(1.3, 0.95, 1.3), CFrame.new(0, 0, 0), K.indigo2)
      add("Cheville" .. tag, shin, V3(1.1, 0.28, 1.1), CFrame.new(0, -0.5, 0), K.cream)
      local thigh = s > 0 and "RightUpperLeg" or "LeftUpperLeg"
      add("Cuisse" .. tag, thigh, V3(1.28, 1.0, 1.28), CFrame.new(0, 0.05, 0), K.indigo2)
    end
    add("EpauliereHaut", "RightUpperArm", V3(1.56, 0.5, 1.5), CFrame.new(0.06, 0.48, 0), K.steel)
    add("EpauliereBord", "RightUpperArm", V3(1.62, 0.09, 1.56), CFrame.new(0.06, 0.2, 0), K.teal, nil, { trim = true })
    add("Obi", "LowerTorso", V3(2.26, 0.5, 1.26), CFrame.new(0, 0.02, 0), K.cream)
    add("ObiLien", "LowerTorso", V3(2.32, 0.1, 1.32), CFrame.new(0, -0.18, 0), K.teal, nil, { trim = true })
    add("ObiNoeud", "LowerTorso", V3(0.5, 0.4, 0.2), CFrame.new(0.5, 0.02, -0.68), K.teal2)
    local SH = CFrame.new(-1.22, -0.05, 1.2) * CFrame.Angles(math.rad(-22), math.rad(-8), 0)
    add("Fourreau", "LowerTorso", V3(0.24, 0.24, 3.4), SH, K.dark)
    add("FourreauBout", "LowerTorso", V3(0.27, 0.27, 0.5), SH * CFrame.new(0, 0, 1.6), K.teal2, nil, { trim = true })
    chain("PanArriere", "LowerTorso", CFrame.new(0, 0.05, 0.68), V3(0, -1, 0.16), 4, 0.72, 2.0, 0.12, { K.indigo2, K.indigo2, K.indigo2, K.indigo }, { stiff = 0.17 })
    chain("PanD", "LowerTorso", CFrame.new(1.0, 0.0, -0.3), V3(0.15, -1, -0.1), 4, 0.62, 0.5, 0.08, { K.cream, K.cream, K.cream, K.teal }, { axis = "z", stiff = 0.15 })
    sword("RightHand")
    return L, chains
  end
  ---------------------------------------------------------------- la Lame courte : longue chevelure rouge, combinaison noire, acier et cramoisi
  add("Cheveux", "Head", V3(1.42, 0.95, 1.2), CFrame.new(0, 0.42, 0.22), K.red)
  add("CheveuxHaut", "Head", V3(1.3, 0.4, 1.06), CFrame.new(0, 0.72, -0.04) * CFrame.Angles(math.rad(-12), 0, 0), K.red)
  add("Frange", "Head", V3(0.75, 0.62, 0.34), CFrame.new(0.32, 0.5, -0.56) * CFrame.Angles(math.rad(10), 0, math.rad(-14)), K.red2)
  add("FavoriD", "Head", V3(0.22, 1.2, 0.7), CFrame.new(0.62, -0.08, 0.1), K.red)
  add("FavoriG", "Head", V3(0.22, 1.2, 0.7), CFrame.new(-0.62, -0.08, 0.1), K.red)
  add("Cicatrice", "Head", V3(0.07, 0.62, 0.05), CFrame.new(-0.28, 0.12, -0.6) * CFrame.Angles(0, 0, math.rad(12)), K.crim, nil, { trim = true })
  add("Sourcils", "Head", V3(0.92, 0.1, 0.08), CFrame.new(0, 0.2, -0.6), K.red2)
  add("Yeux", "Head", V3(0.78, 0.1, 0.06), CFrame.new(0, 0.04, -0.59), K.dark)
  chain("Queue", "Head", CFrame.new(0, 0.4, 0.78), V3(0, -0.5, 1), 8, 0.52, 0.8, 0.46, { K.red, K.red, K.red, K.red, K.red2, K.red2, K.red2, K.red2 }, { stiff = 0.1, grav = 60, damp = 0.2 })
  add("Col", "UpperTorso", V3(2.4, 0.5, 1.3), CFrame.new(0, 0.86, 0.06), K.suit2)
  add("Corset", "UpperTorso", V3(1.9, 0.56, 0.1), CFrame.new(0, -0.55, -0.6), K.crim, nil, { trim = true })
  add("VesteDos", "UpperTorso", V3(2.4, 1.2, 0.2), CFrame.new(0, 0.25, 0.62), K.suit2)
  for _, s in ipairs({ 1, -1 }) do
    local tag = s > 0 and "D" or "G"
    add("Lisere" .. tag, "UpperTorso", V3(0.08, 1.55, 0.06), CFrame.new(0.46 * s, 0.15, -0.6), K.crim, nil, { trim = true })
    add("Flanc" .. tag, "UpperTorso", V3(0.2, 1.8, 1.2), CFrame.new(1.1 * s, -0.02, 0.04), K.suit2)
    local fore = s > 0 and "RightLowerArm" or "LeftLowerArm"
    add("Brassard" .. tag, fore, V3(1.1, 0.78, 1.1), CFrame.new(0, -0.2, 0), K.steel2)
    add("BrassardLien" .. tag, fore, V3(1.14, 0.08, 1.14), CFrame.new(0, -0.6, 0), K.crim, nil, { trim = true })
    local arm = s > 0 and "RightUpperArm" or "LeftUpperArm"
    add("Epaule" .. tag, arm, V3(1.3, 0.34, 1.3), CFrame.new(0, 0.4, 0), K.steel2)
    local shin = s > 0 and "RightLowerLeg" or "LeftLowerLeg"
    add("Jambiere" .. tag, shin, V3(1.1, 0.9, 1.1), CFrame.new(0, -0.12, 0), K.steel2)
    add("JambiereLien" .. tag, shin, V3(1.14, 0.08, 1.14), CFrame.new(0, 0.3, 0), K.crim, nil, { trim = true })
    local thigh = s > 0 and "RightUpperLeg" or "LeftUpperLeg"
    add("Genouillere" .. tag, thigh, V3(1.2, 0.3, 1.2), CFrame.new(0, -0.5, 0), K.steel2)
  end
  add("Ceinture", "LowerTorso", V3(2.24, 0.46, 1.24), CFrame.new(0, 0.02, 0), K.suit2)
  add("Boucle", "LowerTorso", V3(0.5, 0.36, 0.1), CFrame.new(0, 0.02, -0.66), K.crim, nil, { trim = true })
  add("Pochette", "LowerTorso", V3(0.5, 0.5, 0.36), CFrame.new(-1.2, -0.05, 0.1), K.leather or K.suit)
  chain("PanArriere", "LowerTorso", CFrame.new(0, 0.05, 0.68), V3(0, -1, 0.16), 3, 0.62, 2.0, 0.1, { K.suit2, K.suit2, K.red2 }, { stiff = 0.17 })
  chain("Echarpe", "UpperTorso", CFrame.new(0.7, 0.78, 0.62), V3(0.1, -0.4, 1), 4, 0.46, 0.5, 0.08, { K.crim, K.crim, K.red2, K.red2 }, { stiff = 0.1, grav = 50, damp = 0.18 })
  dagger("RightHand")
  dagger("LeftHand")
  return L, chains
end

------------------------------------------------------------------ construction
function Rig.build(opts)
  local self = setmetatable({}, Rig)
  local kind = opts.kind or "epee"
  local style = STYLES[kind] or STYLES.epee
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
  self.baseTr = {}
  for _, p in ipairs(self.partList) do self.baseTr[p] = p.Transparency end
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
local function solveReach(S, P, pole, L2)
  local L1 = Rig.L1
  L2 = L2 or Rig.L2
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

local SIDES = { RightShoulder = { "RF", 1, "RB" }, LeftShoulder = { "LF", -1, "LB" } }
local WRISTS = { RightWrist = { "RB", 1 }, LeftWrist = { "LB", -1 } }

-- repère de la main pour une lame dirigée vers d (repère racine) : -Y de la main = direction de la lame, roulis autour d'elle
local function handFrame(d, roll)
  local Y = -d
  local ref = (math.abs(d.Y) > 0.92) and V3(0, 0, -1) or V3(0, 1, 0)
  local X = ref:Cross(Y)
  X = X.Unit
  local Z = X:Cross(Y)
  local cf = CFrame.fromMatrix(V3(0, 0, 0), X, Y, Z)
  if roll and roll ~= 0 then cf = CFrame.fromAxisAngle(Y, math.rad(roll)) * cf end
  return cf
end
local function bladeDir(B)
  local d = V3(B[1] or 0, B[2] or 0, B[3] or -1)
  if d.Magnitude < 1e-4 then d = V3(0, 0, -1) end
  return d.Unit
end

-- calcule les CFrames de toutes les pièces dans le repère du personnage (avant plantage au sol)
function Rig:solve(pose)
  local world = {}
  local rp = pose.RootPos
  local rootLocal = CFrame.new(0, 3, 0)
  if rp then rootLocal = rootLocal * CFrame.new(rp[1] or 0, rp[2] or 0, rp[3] or 0) end
  world.HumanoidRootPart = rootLocal
  local elbow, wristT = {}, {}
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
      local L2
      local Bv = pose[sd[3]]
      if Bv then
        -- arme : on vise le POIGNET (la main fait 0,25 de plus dans la direction de la lame), puis le poignet oriente la lame
        local d = bladeDir(Bv)
        local Rd = handFrame(d, Bv[4])
        wristT[sd[2]] = Rd
        P = ut:PointToObjectSpace(rootLocal * (V3(F[1], F[2], F[3]) - d * 0.25))
        uW = (rootLocal * (V3(F[1], F[2], F[3]) - d * 0.25) - (ut * j.c0).Position)
        uW = uW.Magnitude > 1e-4 and uW.Unit or V3(0, -1, 0)
        poleW = rootLocal:VectorToWorldSpace(poleDir(sd[2], F[4] or 0, rootLocal:VectorToObjectSpace(uW)))
        L2 = Rig.L2W
      end
      local rs, re = solveReach(S, P, ut:VectorToObjectSpace(poleW), L2)
      t = rs
      elbow[sd[2]] = re
    elseif n == "RightElbow" and elbow[1] then t = elbow[1]
    elseif n == "LeftElbow" and elbow[-1] then t = elbow[-1]
    elseif WRISTS[n] and wristT[WRISTS[n][2]] then
      local cfp = world[j.parent] * j.c0
      local R0 = CFrame.fromMatrix(V3(0, 0, 0), cfp.RightVector, cfp.UpVector, -cfp.LookVector)
      t = R0:Inverse() * wristT[WRISTS[n][2]]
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
-- lame : garde et pointe dans le repère du personnage (pose donnée, sans rien bouger). side : 1 droite, -1 gauche
function Rig:bladeFor(world, shift, liftExtra, side)
  local w = Rig.WEAPON[self.kind]
  local def = w and (side > 0 and w.R or w.L) or { guard = 0.3, tip = 1.5 }
  local hand = side > 0 and world.RightHand or world.LeftHand
  local base = CFrame.new(0, shift + liftExtra, 0) * hand
  return (base * CFrame.new(0, -def.guard, 0)).Position, (base * CFrame.new(0, -def.tip, 0)).Position
end
function Rig:bladeWorld(side)
  local w = Rig.WEAPON[self.kind]
  local def = w and (side > 0 and w.R or w.L) or { guard = 0.3, tip = 1.5 }
  if not self.world then return self.cf.Position, self.cf.Position end
  local hand = side > 0 and self.world.RightHand or self.world.LeftHand
  local base = self.base * hand
  return (base * CFrame.new(0, -def.guard, 0)).Position, (base * CFrame.new(0, -def.tip, 0)).Position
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

-- montre / cache l'arme d'une main (la dague lancée n'est plus dans la main)
function Rig:setWeapon(side, visible)
  for _, a in ipairs(self.acc) do
    if a.weapon == side then a.part.Transparency = visible and 0 or 1 end
  end
end

-- transparence globale (0 = visible, 1 = invisible) : le pas de l'ombre fait disparaître le héros
function Rig:setAlpha(a)
  for _, p in ipairs(self.partList) do
    local b = self.baseTr[p]
    if b < 1 then p.Transparency = b + (1 - b) * a end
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
